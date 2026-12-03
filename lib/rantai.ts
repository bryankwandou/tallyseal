// Verifikasi rantai hash: fungsi murni, dipakai server, tes unit, dan skrip pemeriksa lokal.
import { HASH_AWAL, hashRantai, sha256 } from "./hash";
import type { HasilSkor } from "./mesin";
import type { Jawaban } from "./skema";

export interface IsiTanggapan {
  v: 1; id: string; form: string; versi: number; hash_skema: string; waktu: string; uji: boolean;
  bahasa: string; jalur: string[]; jawaban: Jawaban; skor: HasilSkor | null;
}

export interface BarisRantai { id: string; urut: number; waktu: string; uji: boolean; isi_kanonik: string; hash_isi: string; hash_sebelumnya: string; hash_rantai: string; hash_skema: string; versi: number }
// ── Verifikasi rantai ──────────────────────────────────────────────────────
export interface MasalahRantai { urut: number; id: string; alasan: string }
export interface HasilRantai { rantai: string; status: "UTUH" | "RUSAK"; jumlah: number; hash_terakhir: string; masalah: MasalahRantai[] }

/** Menghitung ulang satu rantai dari baris-barisnya (urut naik). Fungsi murni, juga dipakai tes dan skrip lokal. */
export function verifikasiRantai(nama: string, baris: BarisRantai[]): HasilRantai {
  const masalah: MasalahRantai[] = [];
  let sebelum = HASH_AWAL;
  baris.forEach((b, i) => {
    const salah = (alasan: string) => masalah.push({ urut: b.urut, id: b.id, alasan });
    if (b.urut !== i + 1) salah(`nomor urut ${b.urut}, seharusnya ${i + 1} (ada baris hilang atau tersisip)`);
    if (sha256(b.isi_kanonik) !== b.hash_isi) salah("hash isi tidak cocok dengan isi kanonik (isi diubah)");
    if (b.hash_sebelumnya !== sebelum) salah("hash sebelumnya tidak menyambung ke baris sebelumnya");
    if (hashRantai(b.hash_sebelumnya, b.hash_isi) !== b.hash_rantai) salah("hash rantai salah");
    try {
      const isi = JSON.parse(b.isi_kanonik) as IsiTanggapan;
      if (isi.id !== b.id) salah("id di kolom berbeda dengan id di isi");
      if (isi.waktu !== new Date(b.waktu).toISOString()) salah("waktu di kolom berbeda dengan waktu di isi");
      if (isi.uji !== b.uji) salah("penanda uji di kolom berbeda dengan isi");
      if (isi.hash_skema !== b.hash_skema || isi.versi !== b.versi) salah("versi skema di kolom berbeda dengan isi");
    } catch { salah("isi kanonik bukan JSON"); }
    sebelum = b.hash_rantai;
  });
  return { rantai: nama, status: masalah.length ? "RUSAK" : "UTUH", jumlah: baris.length, hash_terakhir: baris.length ? sebelum : HASH_AWAL, masalah };
}

