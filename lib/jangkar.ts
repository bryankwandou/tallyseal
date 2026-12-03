// Jangkar devnet per tanggapan. Kegagalan RPC tidak pernah menggagalkan penyimpanan: tanggapan tetap ada dan
// ditandai menunggu, lalu dicoba ulang saat kiriman berikutnya atau dari dashboard.
import "server-only";
import { sql } from "./db";
import { dataJangkar, jangkarAktif, kirimInstruksi } from "./solana";

export interface StatusJangkar { status: "terkirim" | "menunggu" | "nonaktif"; signature?: string | null; galat?: string }

export async function jangkarTerakhir(tanggapanId: string): Promise<StatusJangkar> {
  if (!jangkarAktif()) return { status: "nonaktif" };
  const r = await sql()`SELECT signature, berhasil, galat FROM ts_jangkar WHERE tanggapan_id = ${tanggapanId} ORDER BY berhasil DESC, nomor DESC LIMIT 1`;
  if (r.length && r[0].berhasil) return { status: "terkirim", signature: r[0].signature as string };
  return { status: "menunggu", galat: (r[0]?.galat as string) || undefined };
}

export async function jangkarkan(tanggapanId: string, waktuMs = 6000): Promise<StatusJangkar> {
  if (!jangkarAktif()) return { status: "nonaktif" };
  const ada = await jangkarTerakhir(tanggapanId);
  if (ada.status === "terkirim") return ada;
  const t = await sql()`SELECT urut, rantai, hash_isi, hash_rantai, hash_skema FROM ts_tanggapan WHERE id = ${tanggapanId}`;
  if (!t.length) return { status: "menunggu", galat: "tanggapan tidak ada" };
  const b = t[0];
  try {
    const sig = await Promise.race([
      kirimInstruksi(dataJangkar(b.urut as number, b.rantai as "nyata" | "uji", (b.hash_isi as string).trim(), (b.hash_rantai as string).trim(), (b.hash_skema as string).trim())),
      new Promise<never>((_, tolak) => setTimeout(() => tolak(new Error("batas waktu RPC")), waktuMs)),
    ]);
    await sql()`INSERT INTO ts_jangkar (tanggapan_id, signature, berhasil) VALUES (${tanggapanId}, ${sig}, true)`;
    return { status: "terkirim", signature: sig };
  } catch (e) {
    const galat = String((e as Error).message || e).slice(0, 300);
    await sql()`INSERT INTO ts_jangkar (tanggapan_id, berhasil, galat) VALUES (${tanggapanId}, false, ${galat})`;
    return { status: "menunggu", galat };
  }
}

/** Mencoba ulang tanggapan yang belum berjangkar (paling banyak `maks` baris). */
export async function cobaUlang(formId: string | null, maks = 5): Promise<{ dicoba: number; berhasil: number }> {
  if (!jangkarAktif()) return { dicoba: 0, berhasil: 0 };
  const r = await sql()`SELECT t.id FROM ts_tanggapan t
    WHERE (${formId}::text IS NULL OR t.form_id = ${formId}) AND NOT EXISTS (SELECT 1 FROM ts_jangkar j WHERE j.tanggapan_id = t.id AND j.berhasil)
    ORDER BY t.waktu LIMIT ${maks}`;
  let berhasil = 0;
  for (const x of r) if ((await jangkarkan(x.id as string, 6000)).status === "terkirim") berhasil++;
  return { dicoba: r.length, berhasil };
}
