import "server-only";
import { daftarTanggapan, semuaVersi, verifikasiRantai, type BarisForm, type IsiTanggapan } from "./form";
import { sha256 } from "./hash";
import { sql } from "./db";
import { semuaItem, type Item } from "./skema";
import { labelJawaban } from "./ringkasan";

const sel = (v: unknown) => {
  const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n\r;]/.test(s) || /^[=+\-@\t]/.test(s) ? `"${(/^[=+\-@\t]/.test(s) ? "'" : "") + s.replace(/"/g, '""')}"` : s;
};

/** Ekspor deterministik (tanpa stempel waktu ekspor) agar checksum dapat dihitung ulang. */
export async function buatEkspor(f: BarisForm, format: "csv" | "json", denganUji: boolean): Promise<{ isi: string; nama: string; tipe: string; sha256: string; jumlah: number }> {
  const [baris, versi] = await Promise.all([daftarTanggapan(f.id, denganUji), semuaVersi(f.id)]);
  const sig = baris.length
    ? await sql()`SELECT DISTINCT ON (tanggapan_id) tanggapan_id, signature FROM ts_jangkar WHERE berhasil AND tanggapan_id = ANY(${baris.map((b) => b.id)}) ORDER BY tanggapan_id, nomor DESC`
    : [];
  const peta = new Map(sig.map((x) => [x.tanggapan_id as string, x.signature as string]));
  const nama = `tallyseal_${f.slug}${denganUji ? "_dengan-uji" : ""}.${format}`;
  if (format === "json") {
    const rantai = (["nyata", "uji"] as const).filter((r) => r === "nyata" || denganUji).map((r) => {
      const b = baris.filter((x) => x.rantai === r);
      const v = verifikasiRantai(r, b);
      return {
        nama: r, status: v.status, jumlah: v.jumlah, hash_terakhir: v.hash_terakhir,
        tanggapan: b.map((x) => ({ urut: x.urut, id: x.id, waktu: x.waktu, uji: x.uji, versi: x.versi, hash_skema: x.hash_skema, isi_kanonik: x.isi_kanonik, hash_isi: x.hash_isi, hash_sebelumnya: x.hash_sebelumnya, hash_rantai: x.hash_rantai, jangkar_devnet: peta.get(x.id) || null })),
      };
    });
    const isi = JSON.stringify({ formulir: { id: f.id, slug: f.slug }, versi: versi.map((v) => ({ versi: v.versi, hash_skema: v.hash_skema, skema_kanonik: v.skema_kanonik })), rantai }, null, 2);
    return { isi, nama, tipe: "application/json; charset=utf-8", sha256: sha256(isi), jumlah: baris.length };
  }
  // Kolom pertanyaan: gabungan semua versi, urut sesuai kemunculan.
  const kolom: Item[] = [];
  for (const v of versi) for (const it of semuaItem(v.skema)) if (it.jenis !== "info" && !kolom.some((k) => k.id === it.id)) kolom.push(it);
  const skorNama = Array.from(new Set(versi.flatMap((v) => [v.skema.skor?.total?.id, ...(v.skema.skor?.subskala || []).map((s) => s.id)]).filter(Boolean))) as string[];
  const kepala = ["rantai", "urut", "id", "waktu_server", "uji", "bahasa", "versi", ...kolom.map((k) => `${k.judul} [${k.id}]`), ...skorNama.map((s) => `skor:${s}`), "hash_isi", "hash_sebelumnya", "hash_rantai", "hash_skema", "jangkar_devnet", "isi_kanonik"];
  const peta2 = new Map(versi.map((v) => [v.versi, v.skema]));
  const barisCsv = baris.map((x) => {
    const isi = JSON.parse(x.isi_kanonik) as IsiTanggapan;
    const sk = peta2.get(x.versi);
    const items = sk ? semuaItem(sk) : [];
    return [x.rantai, x.urut, x.id, x.waktu, x.uji, isi.bahasa, x.versi,
      ...kolom.map((k) => { const it = items.find((i) => i.id === k.id) || k; return labelJawaban(it, isi.jawaban[k.id]); }),
      ...skorNama.map((s) => (isi.skor ? (s === sk?.skor?.total?.id ? isi.skor.total : isi.skor.subskala[s]) ?? "" : "")),
      x.hash_isi, x.hash_sebelumnya, x.hash_rantai, x.hash_skema, peta.get(x.id) || "", x.isi_kanonik].map(sel).join(",");
  });
  const isi = "﻿" + [kepala.map(sel).join(","), ...barisCsv].join("\r\n") + "\r\n";
  return { isi, nama, tipe: "text/csv; charset=utf-8", sha256: sha256(isi), jumlah: baris.length };
}
