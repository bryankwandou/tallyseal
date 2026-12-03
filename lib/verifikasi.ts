import "server-only";
import { sql } from "./db";
import { daftarTanggapan, formBySlug, verifikasiRantai, type HasilRantai } from "./form";
import { sha256 } from "./hash";
import { bacaTransaksi, jangkarAktif, programId, pubOtoritas } from "./solana";

export interface CekOnchain { id: string; urut: number; rantai: string; signature: string | null; status: "cocok" | "tidak_cocok" | "menunggu" | "tidak_ditemukan" | "galat"; alasan?: string }

export async function laporanVerifikasi(slug: string, o: { onchain?: boolean; id?: string; hash?: string }) {
  const f = await formBySlug(slug);
  if (!f) return null;
  const semua = await daftarTanggapan(f.id, true);
  const rantai: HasilRantai[] = (["nyata", "uji"] as const).map((r) => verifikasiRantai(r, semua.filter((t) => t.rantai === r)));
  let satu: null | { ditemukan: boolean; cocok?: boolean; urut?: number; rantai?: string; waktu?: string; isi_utuh?: boolean; status_rantai?: string } = null;
  if (o.id) {
    const t = semua.find((x) => x.id === o.id);
    if (!t) satu = { ditemukan: false };
    else {
      const h = (o.hash || "").toLowerCase();
      satu = {
        ditemukan: true, cocok: h === t.hash_isi || h === t.hash_rantai, urut: t.urut, rantai: t.rantai, waktu: t.waktu,
        isi_utuh: sha256(t.isi_kanonik) === t.hash_isi, status_rantai: rantai.find((r) => r.rantai === t.rantai)?.status,
      };
    }
  }
  let onchain: CekOnchain[] | null = null;
  if (o.onchain && jangkarAktif()) {
    const sig = await sql()`SELECT DISTINCT ON (tanggapan_id) tanggapan_id, signature FROM ts_jangkar WHERE berhasil AND tanggapan_id = ANY(${semua.map((t) => t.id)}) ORDER BY tanggapan_id, nomor DESC`;
    const peta = new Map(sig.map((x) => [x.tanggapan_id as string, x.signature as string]));
    const daftar = semua.slice(-200);
    onchain = [];
    const otoritas = pubOtoritas();
    for (let i = 0; i < daftar.length; i += 5) {
      const potong = await Promise.all(daftar.slice(i, i + 5).map(async (t): Promise<CekOnchain> => {
        const s = peta.get(t.id) || null;
        const dasar = { id: t.id, urut: t.urut, rantai: t.rantai, signature: s };
        if (!s) return { ...dasar, status: "menunggu" };
        try {
          const tx = await bacaTransaksi(s);
          if (!tx.ada) return { ...dasar, status: "tidak_ditemukan" };
          const d = tx.data;
          const salah: string[] = [];
          if (tx.gagal) salah.push("transaksi gagal");
          if (tx.penandatangan !== otoritas) salah.push("penanda tangan bukan otoritas");
          if (!d) salah.push("data instruksi tidak terbaca");
          else {
            if (d.hash_isi !== t.hash_isi) salah.push("hash isi berbeda");
            if (d.hash_rantai !== t.hash_rantai) salah.push("hash rantai berbeda");
            if (d.hash_skema !== t.hash_skema) salah.push("hash skema berbeda");
            if (d.urut !== t.urut || d.rantai !== t.rantai) salah.push("nomor urut berbeda");
          }
          return { ...dasar, status: salah.length ? "tidak_cocok" : "cocok", alasan: salah.join("; ") || undefined };
        } catch (e) {
          return { ...dasar, status: "galat", alasan: String((e as Error).message).slice(0, 120) };
        }
      }));
      onchain.push(...potong);
    }
  }
  return {
    formulir: { slug: f.slug, judul: (f.draf as { judul?: string }).judul || "" },
    diperiksa_pada: new Date().toISOString(),
    status: rantai.every((r) => r.status === "UTUH") ? "UTUH" : "RUSAK",
    rantai: rantai.map((r) => ({ ...r, masalah: r.masalah.slice(0, 50) })),
    tanggapan: satu,
    onchain,
    solana: jangkarAktif() ? { cluster: "devnet", program: programId(), otoritas: pubOtoritas() } : null,
  };
}
