import "server-only";
import { sql, siapkan } from "./db";
import { daftarTanggapan, formBySlug, verifikasiRantai } from "./form";

export interface Statistik {
  nyata: number;
  uji: number;
  status: "UTUH" | "RUSAK";
  jangkar: number;
  signatureTerakhir: string | null;
  waktuTerakhir: string | null;
}

/** Angka langsung dari basis data untuk satu formulir publik. Gagal diam-diam: halaman depan tetap tampil. */
export async function statistikForm(slug: string): Promise<Statistik | null> {
  try {
    await siapkan();
    const f = await formBySlug(slug);
    if (!f) return null;
    const semua = await daftarTanggapan(f.id, true);
    const hasil = (["nyata", "uji"] as const).map((r) => verifikasiRantai(r, semua.filter((t) => t.rantai === r)));
    const j = await sql()`SELECT count(DISTINCT j.tanggapan_id)::int AS n,
        (SELECT j2.signature FROM ts_jangkar j2 JOIN ts_tanggapan t2 ON t2.id = j2.tanggapan_id WHERE j2.berhasil AND t2.form_id = ${f.id} ORDER BY j2.nomor DESC LIMIT 1) AS sig,
        (SELECT j3.waktu FROM ts_jangkar j3 JOIN ts_tanggapan t3 ON t3.id = j3.tanggapan_id WHERE j3.berhasil AND t3.form_id = ${f.id} ORDER BY j3.nomor DESC LIMIT 1) AS waktu
      FROM ts_jangkar j JOIN ts_tanggapan t ON t.id = j.tanggapan_id WHERE j.berhasil AND t.form_id = ${f.id}`;
    return {
      nyata: semua.filter((t) => t.rantai === "nyata").length,
      uji: semua.filter((t) => t.rantai === "uji").length,
      status: hasil.every((h) => h.status === "UTUH") ? "UTUH" : "RUSAK",
      jangkar: (j[0]?.n as number) || 0,
      signatureTerakhir: (j[0]?.sig as string) || null,
      waktuTerakhir: j[0]?.waktu ? new Date(j[0].waktu as string).toISOString() : null,
    };
  } catch {
    return null;
  }
}
