// Formulir, versi skema, tanggapan berantai hash, dan verifikasi. Hanya dipakai di server.
import "server-only";
import { bersihkanSisaUji, idBaru, siapkan as siapkanSkema, sql } from "./db";
import { HASH_AWAL, hashRantai, sha256 } from "./hash";
import { kanonik } from "./kanonik";
import { hitungSkor, periksaSemua, type Galat, type HasilSkor } from "./mesin";
import type { Skema } from "./skema";
import { verifikasiRantai, type HasilRantai, type IsiTanggapan } from "./rantai";
export { verifikasiRantai, type HasilRantai, type IsiTanggapan };

export interface Pengaturan {
  menerima: boolean;
  tutupPada?: string | null;
  batas?: number | null;
  satuPerPerangkat?: boolean;
  /** Formulir baru menerima tanggapan mulai waktu ini. */
  bukaPada?: string | null;
  /** Setelah kirim, responden dibawa ke alamat https ini (bukti tetap ditampilkan sebentar). */
  alihkan?: string | null;
}
export const PENGATURAN_AWAL: Pengaturan = { menerima: true, tutupPada: null, batas: null, satuPerPerangkat: false, bukaPada: null, alihkan: null };
export { alihkanSah } from "./alihkan";

export interface BarisForm {
  id: string; pemilik: string; slug: string; draf: Skema; pengaturan: Pengaturan; status: string;
  versi_terbit: number | null; dibuat: string; diubah: string;
}
export interface Versi { versi: number; skema: Skema; skema_kanonik: string; hash_skema: string }

export interface Tanggapan {
  id: string; form_id: string; rantai: "nyata" | "uji"; urut: number; waktu: string; uji: boolean; versi: number;
  hash_skema: string; isi_kanonik: string; hash_isi: string; hash_sebelumnya: string; hash_rantai: string;
  ip_hash: string | null; perangkat_hash: string | null; ua: string | null;
}


let bersih: Promise<void> | null = null;
/** Skema siap, lalu sisa akun uji lama dibersihkan sekali (dicatat di ts_meta). */
function siapkan(): Promise<void> {
  if (!bersih) bersih = siapkanSkema().then(() => bersihkanSisaUji(hapusAkun)).catch((e) => { bersih = null; throw e; });
  return bersih;
}

const slugBersih = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export async function buatForm(pemilik: string, skema: Skema, slug?: string): Promise<BarisForm> {
  await siapkan();
  const id = idBaru("frm");
  let s = slugBersih(slug || skema.judul) || "form";
  for (let i = 0; i < 5; i++) {
    const ada = await sql()`SELECT 1 FROM ts_form WHERE slug = ${s}`;
    if (!ada.length) break;
    s = `${slugBersih(slug || skema.judul) || "form"}-${Math.random().toString(36).slice(2, 6)}`;
  }
  await sql()`INSERT INTO ts_form (id, pemilik, slug, draf, pengaturan) VALUES (${id}, ${pemilik}, ${s}, ${JSON.stringify(skema)}::jsonb, ${JSON.stringify(PENGATURAN_AWAL)}::jsonb)`;
  return (await formById(id))!;
}

export async function formById(id: string): Promise<BarisForm | null> {
  await siapkan();
  const r = await sql()`SELECT * FROM ts_form WHERE id = ${id}`;
  return (r[0] as BarisForm) || null;
}

export async function formBySlug(slug: string): Promise<BarisForm | null> {
  await siapkan();
  const r = await sql()`SELECT * FROM ts_form WHERE slug = ${slug} AND status <> 'dihapus'`;
  return (r[0] as BarisForm) || null;
}

export async function daftarForm(pemilik: string) {
  await siapkan();
  return (await sql()`SELECT f.id, f.slug, f.status, f.versi_terbit, f.diubah, f.dibuat, f.pengaturan, f.draf->>'judul' AS judul,
      (SELECT count(*)::int FROM ts_tanggapan t WHERE t.form_id = f.id AND NOT t.uji) AS jumlah
    FROM ts_form f WHERE f.pemilik = ${pemilik} AND f.status <> 'dihapus' ORDER BY f.diubah DESC`) as {
    id: string; slug: string; status: string; versi_terbit: number | null; diubah: string; dibuat: string; pengaturan: Pengaturan; judul: string; jumlah: number;
  }[];
}

export async function simpanDraf(id: string, skema: Skema) {
  await sql()`UPDATE ts_form SET draf = ${JSON.stringify(skema)}::jsonb, diubah = now() WHERE id = ${id}`;
}

export async function simpanPengaturan(id: string, p: Pengaturan, slug?: string): Promise<string | null> {
  if (slug !== undefined) {
    const s = slugBersih(slug);
    if (!s) return "slug";
    const ada = await sql()`SELECT 1 FROM ts_form WHERE slug = ${s} AND id <> ${id}`;
    if (ada.length) return "slug_dipakai";
    await sql()`UPDATE ts_form SET slug = ${s} WHERE id = ${id}`;
  }
  await sql()`UPDATE ts_form SET pengaturan = ${JSON.stringify(p)}::jsonb, diubah = now() WHERE id = ${id}`;
  return null;
}

export async function aturStatus(id: string, status: "aktif" | "arsip") {
  await sql()`UPDATE ts_form SET status = ${status}, diubah = now() WHERE id = ${id}`;
}

/** Menghapus formulir. Formulir yang belum pernah diterbitkan dan belum punya tanggapan dihapus total.
 *  Formulir yang sudah punya versi atau tanggapan tidak bisa dihapus dari tabel bukti (append-only), jadi
 *  ditandai 'dihapus': tidak tampil di dasbor, tautan publiknya 404, dan alamatnya bebas dipakai lagi. */
export async function hapusForm(id: string): Promise<"total" | "disembunyikan"> {
  const ada = await sql()`SELECT (SELECT count(*)::int FROM ts_form_versi WHERE form_id = ${id}) v, (SELECT count(*)::int FROM ts_tanggapan WHERE form_id = ${id}) t`;
  if (!ada[0].v && !ada[0].t) {
    await sql()`DELETE FROM ts_form WHERE id = ${id}`;
    return "total";
  }
  await sql()`UPDATE ts_form SET status = 'dihapus', slug = ${"hapus-" + id}, diubah = now() WHERE id = ${id}`;
  return "disembunyikan";
}

/** Menghapus akun: semua formulirnya dihapus, sesi diakhiri, dan data pribadi akun dikosongkan. */
export async function hapusAkun(pengguna: string) {
  const f = await sql()`SELECT id FROM ts_form WHERE pemilik = ${pengguna} AND status <> 'dihapus'`;
  for (const x of f) await hapusForm(x.id as string);
  await sql()`DELETE FROM ts_sesi WHERE pengguna = ${pengguna}`;
  const sisa = await sql()`SELECT count(*)::int n FROM ts_form WHERE pemilik = ${pengguna}`;
  if (!sisa[0].n) await sql()`DELETE FROM ts_pengguna WHERE id = ${pengguna}`;
  else await sql()`UPDATE ts_pengguna SET email = ${"dihapus-" + pengguna + "@invalid"}, nama = '', sandi = '!', peran = 'dihapus' WHERE id = ${pengguna}`;
}

/** Menerbitkan draf. Versi baru dibuat hanya bila skema berubah, sehingga tanggapan lama tetap terikat ke versi aslinya. */
export async function terbitkan(id: string): Promise<{ versi: number; hash_skema: string; baru: boolean }> {
  const f = await formById(id);
  if (!f) throw new Error("form tidak ada");
  const k = kanonik(f.draf);
  const h = sha256(k);
  const akhir = await sql()`SELECT versi, hash_skema FROM ts_form_versi WHERE form_id = ${id} ORDER BY versi DESC LIMIT 1`;
  if (akhir.length && akhir[0].hash_skema === h) {
    await sql()`UPDATE ts_form SET versi_terbit = ${akhir[0].versi} WHERE id = ${id}`;
    return { versi: akhir[0].versi as number, hash_skema: h, baru: false };
  }
  const versi = (akhir.length ? (akhir[0].versi as number) : 0) + 1;
  await sql()`INSERT INTO ts_form_versi (form_id, versi, skema_kanonik, hash_skema) VALUES (${id}, ${versi}, ${k}, ${h})`;
  await sql()`UPDATE ts_form SET versi_terbit = ${versi}, diubah = now() WHERE id = ${id}`;
  return { versi, hash_skema: h, baru: true };
}

export async function versiForm(id: string, versi?: number | null): Promise<Versi | null> {
  const r = versi
    ? await sql()`SELECT versi, skema_kanonik, hash_skema FROM ts_form_versi WHERE form_id = ${id} AND versi = ${versi}`
    : await sql()`SELECT versi, skema_kanonik, hash_skema FROM ts_form_versi WHERE form_id = ${id} ORDER BY versi DESC LIMIT 1`;
  if (!r.length) return null;
  return { versi: r[0].versi as number, skema_kanonik: r[0].skema_kanonik as string, hash_skema: (r[0].hash_skema as string).trim(), skema: JSON.parse(r[0].skema_kanonik as string) };
}

export async function semuaVersi(id: string): Promise<Versi[]> {
  const r = await sql()`SELECT versi, skema_kanonik, hash_skema FROM ts_form_versi WHERE form_id = ${id} ORDER BY versi`;
  return r.map((x) => ({ versi: x.versi as number, skema_kanonik: x.skema_kanonik as string, hash_skema: (x.hash_skema as string).trim(), skema: JSON.parse(x.skema_kanonik as string) }));
}

/** Alasan formulir tidak menerima tanggapan, atau null bila terbuka. */
export async function alasanTutup(f: BarisForm): Promise<null | "tutup" | "jadwal" | "batas" | "arsip" | "belum_terbit" | "belum_buka"> {
  if (f.status === "arsip") return "arsip";
  if (!f.versi_terbit) return "belum_terbit";
  const p = { ...PENGATURAN_AWAL, ...f.pengaturan };
  if (!p.menerima) return "tutup";
  if (p.bukaPada && Date.parse(p.bukaPada) > Date.now()) return "belum_buka";
  if (p.tutupPada && Date.parse(p.tutupPada) <= Date.now()) return "jadwal";
  if (p.batas && p.batas > 0) {
    const r = await sql()`SELECT count(*)::int n FROM ts_tanggapan WHERE form_id = ${f.id} AND NOT uji`;
    if (r[0].n >= p.batas) return "batas";
  }
  return null;
}

export type HasilKirim =
  | { ok: true; ulang: boolean; id: string; urut: number; waktu: string; hash_isi: string; hash_rantai: string; hash_skema: string; versi: number; rantai: string }
  | { ok: false; status: number; kode: string; galat?: Record<string, Galat> };

export async function kirimTanggapan(o: {
  slug: string; jawaban: unknown; uji: boolean; bahasa: string; kunciIdem: string; ipHash: string; perangkatHash: string | null; ua: string;
}): Promise<HasilKirim> {
  const f = await formBySlug(o.slug);
  if (!f) return { ok: false, status: 404, kode: "tidak_ada" };
  const kunci = o.kunciIdem ? `${f.id}:${o.kunciIdem.slice(0, 80)}` : null;
  if (kunci) {
    const ada = await sql()`SELECT * FROM ts_tanggapan WHERE kunci_idem = ${kunci}`;
    if (ada.length) return hasilDari(ada[0] as Tanggapan, true);
  }
  const tutup = await alasanTutup(f);
  if (tutup) return { ok: false, status: 403, kode: tutup };
  const p = { ...PENGATURAN_AWAL, ...f.pengaturan };
  const batasIp = await sql()`SELECT count(*)::int n FROM ts_tanggapan WHERE form_id = ${f.id} AND ip_hash = ${o.ipHash} AND waktu > now() - interval '10 minutes'`;
  if (batasIp[0].n >= 40) return { ok: false, status: 429, kode: "terlalu_sering" };
  if (p.satuPerPerangkat && !o.uji && o.perangkatHash) {
    const r = await sql()`SELECT 1 FROM ts_tanggapan WHERE form_id = ${f.id} AND perangkat_hash = ${o.perangkatHash} AND NOT uji LIMIT 1`;
    if (r.length) return { ok: false, status: 409, kode: "sudah_mengisi" };
  }
  const v = await versiForm(f.id, f.versi_terbit);
  if (!v) return { ok: false, status: 403, kode: "belum_terbit" };
  const cek = periksaSemua(v.skema, o.jawaban);
  if (!cek.ok) return { ok: false, status: 400, kode: "galat", galat: cek.galat };

  const id = idBaru("rsp");
  const waktu = new Date().toISOString();
  const isi: IsiTanggapan = {
    v: 1, id, form: f.id, versi: v.versi, hash_skema: v.hash_skema, waktu, uji: o.uji,
    bahasa: o.bahasa === "en" ? "en" : "id", jalur: cek.jalur, jawaban: cek.jawaban, skor: hitungSkor(v.skema, cek.jawaban),
  };
  const isiK = kanonik(isi);
  const hIsi = sha256(isiK);
  const rantai = o.uji ? "uji" : "nyata";
  try {
    // Kunci advisory per formulir dan rantai: penambahan baris berurutan sehingga rantai tidak bercabang.
    const q = sql();
    const hasil = await q.transaction([
      q`SELECT pg_advisory_xact_lock(hashtext(${f.id + "|" + rantai}))`,
      q`INSERT INTO ts_tanggapan (id, form_id, rantai, urut, waktu, uji, versi, hash_skema, isi_kanonik, hash_isi, hash_sebelumnya, hash_rantai, kunci_idem, ip_hash, perangkat_hash, ua)
        SELECT ${id}, ${f.id}, ${rantai}, p.urut, ${waktu}, ${o.uji}, ${v.versi}, ${v.hash_skema}, ${isiK}, ${hIsi}, p.h,
               encode(sha256(convert_to(p.h || ${hIsi}, 'UTF8')), 'hex'), ${kunci}, ${o.ipHash}, ${o.perangkatHash}, ${o.ua.slice(0, 300)}
        FROM (SELECT COALESCE(MAX(urut), 0) + 1 AS urut,
                     COALESCE((SELECT hash_rantai FROM ts_tanggapan WHERE form_id = ${f.id} AND rantai = ${rantai} ORDER BY urut DESC LIMIT 1), ${HASH_AWAL}) AS h
              FROM ts_tanggapan WHERE form_id = ${f.id} AND rantai = ${rantai}) p
        RETURNING *`,
    ]);
    const baris = (hasil[1] as unknown as Tanggapan[])[0];
    if (hashRantai(baris.hash_sebelumnya, hIsi) !== baris.hash_rantai) console.error("hash rantai tidak cocok untuk", id);
    return hasilDari(baris, false);
  } catch (e) {
    if (kunci && /kunci_idem|duplicate key/.test(String(e))) {
      const ada = await sql()`SELECT * FROM ts_tanggapan WHERE kunci_idem = ${kunci}`;
      if (ada.length) return hasilDari(ada[0] as Tanggapan, true);
    }
    throw e;
  }
}

function hasilDari(t: Tanggapan, ulang: boolean): HasilKirim {
  return {
    ok: true, ulang, id: t.id, urut: t.urut, waktu: new Date(t.waktu).toISOString(), hash_isi: t.hash_isi.trim(),
    hash_rantai: t.hash_rantai.trim(), hash_skema: t.hash_skema.trim(), versi: t.versi, rantai: t.rantai,
  };
}

export async function daftarTanggapan(formId: string, denganUji: boolean): Promise<Tanggapan[]> {
  const r = await sql()`SELECT * FROM ts_tanggapan WHERE form_id = ${formId} AND (${denganUji}::boolean OR NOT uji) ORDER BY rantai, urut`;
  return (r as Tanggapan[]).map((t) => ({ ...t, hash_isi: t.hash_isi.trim(), hash_sebelumnya: t.hash_sebelumnya.trim(), hash_rantai: t.hash_rantai.trim(), hash_skema: t.hash_skema.trim(), waktu: new Date(t.waktu).toISOString() }));
}

export async function tanggapanById(id: string): Promise<Tanggapan | null> {
  const r = await sql()`SELECT * FROM ts_tanggapan WHERE id = ${id}`;
  return (r[0] as Tanggapan) || null;
}

export async function verifikasiForm(formId: string): Promise<HasilRantai[]> {
  const semua = await daftarTanggapan(formId, true);
  return (["nyata", "uji"] as const).map((r) => verifikasiRantai(r, semua.filter((t) => t.rantai === r)));
}

export function isiDari(t: Tanggapan): IsiTanggapan {
  return JSON.parse(t.isi_kanonik) as IsiTanggapan;
}
