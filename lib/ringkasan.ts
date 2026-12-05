// Statistik tanggapan untuk tab Tanggapan: dihitung dari isi kanonik tiap tanggapan dan skema versinya.
import { LAIN, semuaItem, type Item, type Skema } from "./skema";
import type { IsiTanggapan } from "./rantai";

export interface StatItem {
  item: Item;
  jumlah: number;
  hitung?: { label: string; n: number }[];
  teks?: string[];
  rerata?: number | null;
  median?: number | null;
  petak?: { baris: string; hitung: { label: string; n: number }[] }[];
  /** Pertanyaan peringkat: rata-rata posisi tiap opsi (1 = paling atas), diurutkan dari yang terbaik. */
  peringkat?: { label: string; rerata: number; pertama: number }[];
  /** Skala 0 sampai 10: Net Promoter Score = % promotor (9-10) dikurangi % detraktor (0-6). */
  nps?: { skor: number; promotor: number; pasif: number; detraktor: number };
}

export const median = (a: number[]) => {
  if (!a.length) return null;
  const s = a.slice().sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export const rerata = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

export function labelJawaban(it: Item, v: unknown): string {
  if (v === undefined || v === null) return "";
  if (it.jenis === "pilihan" || it.jenis === "dropdown") {
    const s = String(v);
    return s.startsWith(LAIN) ? s.slice(LAIN.length) : it.opsi?.find((o) => o.id === s)?.label || s;
  }
  if (it.jenis === "peringkat" && Array.isArray(v)) return v.map((x, i) => `${i + 1}. ${it.opsi?.find((o) => o.id === x)?.label || x}`).join("; ");
  if (it.jenis === "centang" && Array.isArray(v)) return v.map((x) => labelJawaban({ ...it, jenis: "pilihan" }, x)).join("; ");
  if ((it.jenis === "petak_pilihan" || it.jenis === "petak_centang") && typeof v === "object") {
    const o = v as Record<string, string | string[]>;
    return (it.baris || []).filter((b) => o[b.id]).map((b) => {
      const k = o[b.id];
      const lab = (id: string) => it.kolom?.find((c) => c.id === id)?.label || id;
      return `${b.label}: ${Array.isArray(k) ? k.map(lab).join(", ") : lab(k)}`;
    }).join("; ");
  }
  return String(v);
}

export function statistik(skema: Skema, isi: IsiTanggapan[]): StatItem[] {
  return semuaItem(skema).filter((it) => it.jenis !== "info").map((it) => {
    const nilai = isi.map((x) => x.jawaban[it.id]).filter((v) => v !== undefined);
    const st: StatItem = { item: it, jumlah: nilai.length };
    if (it.jenis === "pilihan" || it.jenis === "dropdown" || it.jenis === "centang") {
      const datar = nilai.flatMap((v) => (Array.isArray(v) ? v : [v])).map(String);
      st.hitung = (it.opsi || []).map((o) => ({ label: o.label, n: datar.filter((x) => x === o.id).length }));
      const lain = datar.filter((x) => x.startsWith(LAIN));
      if (it.lainnya) st.hitung.push({ label: "Other / Lainnya", n: lain.length });
      if (lain.length) st.teks = lain.map((x) => x.slice(LAIN.length));
    } else if (it.jenis === "skala") {
      const sk = it.skala || { min: 1, maks: 5 };
      const n = nilai.map(Number);
      st.hitung = Array.from({ length: sk.maks - sk.min + 1 }, (_, i) => ({ label: String(sk.min + i), n: n.filter((x) => x === sk.min + i).length }));
      st.rerata = rerata(n); st.median = median(n);
      if (sk.min === 0 && sk.maks === 10 && !sk.bintang && n.length) {
        const promotor = n.filter((x) => x >= 9).length, detraktor = n.filter((x) => x <= 6).length;
        st.nps = { skor: Math.round(((promotor - detraktor) / n.length) * 100), promotor, pasif: n.length - promotor - detraktor, detraktor };
      }
    } else if (it.jenis === "peringkat") {
      const urutan = nilai.filter(Array.isArray) as string[][];
      st.peringkat = (it.opsi || []).map((o) => {
        const pos = urutan.map((u) => u.indexOf(o.id)).filter((i) => i >= 0);
        return { label: o.label, rerata: pos.length ? pos.reduce((a, b) => a + b + 1, 0) / pos.length : 0, pertama: pos.filter((i) => i === 0).length };
      }).sort((a, b) => a.rerata - b.rerata);
    } else if (it.jenis === "angka") {
      const n = nilai.map(Number);
      st.teks = n.map(String); st.rerata = rerata(n); st.median = median(n);
    } else if (it.jenis === "petak_pilihan" || it.jenis === "petak_centang") {
      st.petak = (it.baris || []).map((b) => ({
        baris: b.label,
        hitung: (it.kolom || []).map((c) => ({
          label: c.label,
          n: nilai.filter((v) => { const x = (v as Record<string, string | string[]>)[b.id]; return Array.isArray(x) ? x.includes(c.id) : x === c.id; }).length,
        })),
      }));
    } else {
      st.teks = nilai.map(String);
    }
    return st;
  });
}
