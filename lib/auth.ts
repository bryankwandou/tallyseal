// Akun dan sesi. Sandi di-hash dengan scrypt; sesi disimpan sebagai hash token di tabel ts_sesi.
import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { idBaru, siapkan, sql } from "./db";
import { hmac, sha256 } from "./hash";

export const KUKI_SESI = "ts_sesi";
const UMUR_DETIK = 14 * 24 * 3600;

export interface Pengguna { id: string; email: string; nama: string; peran: "super" | "pengguna" }

const rahasia = () => process.env.SESSION_SECRET || `${process.env.ADMIN_PASS || ""}|tallyseal`;

export function hashSandi(sandi: string): string {
  const garam = randomBytes(16);
  const h = scryptSync(sandi, garam, 32, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$${garam.toString("base64")}$${h.toString("base64")}`;
}

export function cocokSandi(sandi: string, simpan: string): boolean {
  const [alg, n, g, h] = simpan.split("$");
  if (alg !== "scrypt" || !g || !h) return false;
  const hasil = scryptSync(sandi, Buffer.from(g, "base64"), 32, { N: Number(n), r: 8, p: 1 });
  const harap = Buffer.from(h, "base64");
  return hasil.length === harap.length && timingSafeEqual(hasil, harap);
}

const sama = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export const normalEmail = (e: string) => e.trim().toLowerCase().slice(0, 254);

/** Akun super-admin dari ADMIN_USER/ADMIN_PASS. Dibuat saat pertama kali dibutuhkan. */
export async function pastikanSuper(): Promise<Pengguna | null> {
  const u = process.env.ADMIN_USER, p = process.env.ADMIN_PASS;
  if (!u || !p) return null;
  await siapkan();
  const email = normalEmail(u);
  const ada = await sql()`SELECT id, email, nama, peran FROM ts_pengguna WHERE email = ${email}`;
  if (ada.length) {
    if (ada[0].peran !== "super") await sql()`UPDATE ts_pengguna SET peran = 'super' WHERE id = ${ada[0].id}`;
    return { ...(ada[0] as Pengguna), peran: "super" };
  }
  const id = idBaru("usr");
  await sql()`INSERT INTO ts_pengguna (id, email, nama, sandi, peran) VALUES (${id}, ${email}, 'Owner', ${hashSandi(p)}, 'super')
    ON CONFLICT (email) DO NOTHING`;
  const r = await sql()`SELECT id, email, nama, peran FROM ts_pengguna WHERE email = ${email}`;
  return r[0] as Pengguna;
}

/** Membatasi percobaan masuk: 8 gagal per 15 menit per email, 30 per IP. */
export async function dibatasi(kunci: string[]): Promise<boolean> {
  await siapkan();
  for (const k of kunci) {
    const r = await sql()`SELECT count(*)::int n FROM ts_masuk_coba WHERE kunci = ${k} AND NOT berhasil AND waktu > now() - interval '15 minutes'`;
    if (r[0].n >= (k.startsWith("ip:") ? 30 : 8)) return true;
  }
  return false;
}
export async function catatCoba(kunci: string[], berhasil: boolean) {
  for (const k of kunci) await sql()`INSERT INTO ts_masuk_coba (kunci, berhasil) VALUES (${k}, ${berhasil})`;
}

export async function periksaMasuk(email: string, sandi: string): Promise<Pengguna | null> {
  await siapkan();
  const e = normalEmail(email);
  const u = process.env.ADMIN_USER, p = process.env.ADMIN_PASS;
  if (u && p && sama(e, normalEmail(u))) {
    if (!sama(sandi, p)) {
      // Akun super juga boleh memakai sandi yang ia ganti sendiri di halaman profil.
      const r = await sql()`SELECT sandi FROM ts_pengguna WHERE email = ${e}`;
      if (!r.length || !cocokSandi(sandi, r[0].sandi as string)) return null;
    }
    return pastikanSuper();
  }
  const r = await sql()`SELECT id, email, nama, peran, sandi FROM ts_pengguna WHERE email = ${e}`;
  if (!r.length) { hashSandi(sandi); return null; } // waktu respons dibuat mirip agar email tidak bisa ditebak
  if (!cocokSandi(sandi, r[0].sandi as string)) return null;
  const { sandi: _, ...pg } = r[0];
  return pg as Pengguna;
}

export async function buatSesi(penggunaId: string): Promise<{ nilai: string; umur: number }> {
  const token = randomBytes(32).toString("base64url");
  await sql()`INSERT INTO ts_sesi (hash, pengguna, kedaluwarsa) VALUES (${sha256(token)}, ${penggunaId}, now() + make_interval(secs => ${UMUR_DETIK}))`;
  return { nilai: token, umur: UMUR_DETIK };
}

export async function hapusSesi(token: string) {
  if (token) await sql()`DELETE FROM ts_sesi WHERE hash = ${sha256(token)}`;
}

export async function penggunaSaatIni(): Promise<Pengguna | null> {
  const token = cookies().get(KUKI_SESI)?.value;
  if (!token || !process.env.DATABASE_URL) return null;
  await siapkan();
  const r = await sql()`SELECT p.id, p.email, p.nama, p.peran FROM ts_sesi s JOIN ts_pengguna p ON p.id = s.pengguna
    WHERE s.hash = ${sha256(token)} AND s.kedaluwarsa > now()`;
  return (r[0] as Pengguna) || null;
}

/** Token CSRF terikat sesi: HMAC dari token sesi. Wajib dikirim di header x-csrf untuk setiap perubahan. */
export function tokenCsrf(): string {
  const token = cookies().get(KUKI_SESI)?.value || "";
  return token ? hmac(rahasia(), "csrf|" + token).slice(0, 40) : "";
}

/** Memeriksa asal permintaan dan token CSRF. Asal wajib sama dengan host. */
export function asalSah(perluCsrf: boolean): boolean {
  const h = headers();
  const asal = h.get("origin");
  const host = h.get("x-forwarded-host") || h.get("host");
  if (asal) {
    try { if (new URL(asal).host !== host) return false; } catch { return false; }
  } else if (h.get("sec-fetch-site") && h.get("sec-fetch-site") !== "same-origin") return false;
  if (!perluCsrf) return true;
  const t = tokenCsrf();
  return !!t && sama(h.get("x-csrf") || "", t);
}

export const opsiKuki = (umur: number) => ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, maxAge: umur, path: "/" });

export function ipHash(): string {
  const h = headers();
  const ip = (h.get("x-forwarded-for") || h.get("x-real-ip") || "").split(",")[0].trim();
  return hmac(process.env.IP_SALT || rahasia(), "ip|" + ip).slice(0, 32);
}
