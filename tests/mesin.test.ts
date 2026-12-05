// Tes unit tanpa basis data: skor (SUS murni dari konfigurasi), logika lompat, validasi, kanonisasi, dan rantai hash.
import assert from "node:assert/strict";
import { hashRantai, HASH_AWAL, sha256 } from "../lib/hash";
import { kanonik } from "../lib/kanonik";
import { hitungSkor, jalur, periksaSemua, periksaItem } from "../lib/mesin";
import { normalisasiSkema } from "../lib/normalisasi";
import { verifikasiRantai, type BarisRantai } from "../lib/rantai";
import { templateIcvi, templateLikert } from "../lib/template";
import { templateSus } from "../lib/template/sus";
import type { Jawaban } from "../lib/skema";
import type { IsiTanggapan } from "../lib/rantai";
import { labelJawaban, statistik } from "../lib/ringkasan";
import { alihkanSah } from "../lib/alihkan";

let n = 0;
const uji = (nama: string, f: () => void) => { f(); n++; console.log("lulus", nama); };
const sus = templateSus();
const jawabSus = (s: number[]): Jawaban => ({
  __setuju: true, inisial: "AB", prodi: "TI / 7", rencana: "ya", tugas1: "ya", tugas2: "ya", tugas3: "tidak", syarat_pojk: "Direksi minimal 2 orang",
  ...Object.fromEntries(s.map((v, i) => [`s${i + 1}`, v])),
});
// Rumus SUS standar yang dihitung terpisah sebagai pembanding.
const susManual = (x: number[]) => x.reduce((t, v, i) => t + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5;

uji("SUS: semua 3 = 50", () => assert.equal(hitungSkor(sus, jawabSus(Array(10).fill(3)))!.total, 50));
uji("SUS: terbaik = 100", () => assert.equal(hitungSkor(sus, jawabSus([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]))!.total, 100));
uji("SUS: terburuk = 0", () => assert.equal(hitungSkor(sus, jawabSus([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]))!.total, 0));
uji("SUS: 200 jawaban acak sama dengan rumus standar", () => {
  for (let k = 0; k < 200; k++) {
    const x = Array.from({ length: 10 }, () => 1 + Math.floor(Math.random() * 5));
    assert.equal(hitungSkor(sus, jawabSus(x))!.total, susManual(x));
  }
});
uji("SUS: tidak lengkap = null", () => { const j = jawabSus(Array(10).fill(3)); delete j.s7; assert.equal(hitungSkor(sus, j)!.total, null); });
uji("Likert: rerata petak", () => {
  const s = templateLikert();
  const r = hitungSkor(s, { likert: { r1: "c5", r2: "c4", r3: "c3", r4: "c2", r5: "c1" } });
  assert.equal(r!.subskala.rerata, 3);
});
uji("Skor: item terbalik pada pilihan ganda memakai skor opsi", () => {
  const s = normalisasiSkema({ judul: "x", bagian: [{ id: "b", item: [{ id: "p", jenis: "pilihan", judul: "p", opsi: [{ id: "a", label: "a", skor: 0 }, { id: "b", label: "b", skor: 4 }] }] }],
    skor: { terbalik: ["p"], total: { id: "t", nama: "t", item: ["p"], agregat: "jumlah", pengali: 1 } } });
  assert.ok(s.ok);
  if (s.ok) assert.equal(hitungSkor(s.skema, { p: "b" })!.total, 0);
});

uji("Logika: 'Tidak' melompat ke bagian penutup lalu kirim", () => {
  const j = jawabSus(Array(10).fill(3)); j.rencana = "tidak";
  assert.deepEqual(jalur(sus, j).map((i) => sus.bagian[i].id), ["identitas", "tidak_memenuhi"]);
});
uji("Logika: 'Ya' melewati tiga bagian lalu kirim, bagian penutup tidak dilalui", () => {
  assert.deepEqual(jalur(sus, jawabSus(Array(10).fill(3))).map((i) => sus.bagian[i].id), ["identitas", "tugas", "pernyataan"]);
});
uji("Logika: putaran tidak membuat jalur tanpa akhir", () => {
  const s = normalisasiSkema({ judul: "x", bagian: [{ id: "a", setelah: "b", item: [] }, { id: "b", setelah: "a", item: [] }] });
  assert.ok(s.ok && jalur(s.skema, {}).length === 2);
});
uji("Validasi: penyaring 'Tidak' disimpan tanpa butir SUS, skor null", () => {
  const r = periksaSemua(sus, { __setuju: true, inisial: "X", prodi: "Y", rencana: "tidak", s1: 5 });
  assert.ok(r.ok);
  if (r.ok) { assert.equal(r.jawaban.s1, undefined, "jawaban di luar jalur dibuang"); assert.equal(hitungSkor(sus, r.jawaban)!.total, null); }
});
uji("Validasi: wajib, persetujuan, dan rentang skala", () => {
  const r = periksaSemua(sus, { inisial: "", rencana: "ya", s1: 9 });
  assert.ok(!r.ok);
  if (!r.ok) { assert.equal(r.galat.__setuju.kode, "setuju"); assert.equal(r.galat.inisial.kode, "wajib"); assert.equal(r.galat.s1.kode, "tidak_sah"); }
});
uji("Validasi: regex, panjang, angka, email, centang", () => {
  assert.equal(periksaItem({ id: "a", jenis: "singkat", judul: "", validasi: { pola: "[0-9]{7}" } }, "12ab").galat?.kode, "pola");
  assert.equal(periksaItem({ id: "a", jenis: "singkat", judul: "", validasi: { pola: "[0-9]{7}" } }, "2361021").nilai, "2361021");
  assert.equal(periksaItem({ id: "a", jenis: "paragraf", judul: "", validasi: { minPanjang: 5 } }, "abc").galat?.kode, "panjang_min");
  assert.equal(periksaItem({ id: "a", jenis: "angka", judul: "", validasi: { min: 1, maks: 10 } }, "11").galat?.kode, "maks");
  assert.equal(periksaItem({ id: "a", jenis: "email", judul: "" }, "bukan-email").galat?.kode, "email");
  assert.equal(periksaItem({ id: "a", jenis: "centang", judul: "", opsi: [{ id: "x", label: "x" }, { id: "y", label: "y" }], validasi: { maksCentang: 1 } }, ["x", "y"]).galat?.kode, "centang_maks");
  assert.equal(periksaItem({ id: "a", jenis: "pilihan", judul: "", opsi: [{ id: "x", label: "x" }] }, "z").galat?.kode, "tidak_sah");
  assert.equal(periksaItem({ id: "a", jenis: "pilihan", judul: "", lainnya: true, opsi: [{ id: "x", label: "x" }] }, "__lain:Kopi").nilai, "__lain:Kopi");
  assert.equal(periksaItem({ id: "a", jenis: "tanggal", judul: "" }, "2026-02-30x").galat?.kode, "tidak_sah");
});
uji("Template I-CVI dan Likert lolos normalisasi tanpa berubah", () => {
  for (const s of [sus, templateIcvi(), templateLikert()]) {
    const r = normalisasiSkema(s);
    assert.ok(r.ok);
    if (r.ok) assert.equal(kanonik(r.skema), kanonik(s));
  }
});

uji("Kanonik: urutan kunci tidak berpengaruh, NFC", () => {
  assert.equal(kanonik({ b: 1, a: { d: [1, "x"], c: null } }), '{"a":{"c":null,"d":[1,"x"]},"b":1}');
  assert.equal(kanonik({ x: "é" }), kanonik({ x: "é" }));
  assert.throws(() => kanonik({ x: NaN }));
});

function rantaiContoh(k: number): BarisRantai[] {
  let sebelum = HASH_AWAL;
  return Array.from({ length: k }, (_, i) => {
    const waktu = new Date(Date.UTC(2026, 11, 3, 1, 0, i)).toISOString();
    const isi = kanonik({ v: 1, id: `rsp_${i}`, form: "f", versi: 1, hash_skema: "a".repeat(64), waktu, uji: false, bahasa: "id", jalur: [], jawaban: { s1: i % 5 + 1 }, skor: null });
    const hIsi = sha256(isi);
    const b: BarisRantai = { id: `rsp_${i}`, urut: i + 1, waktu, uji: false, isi_kanonik: isi, hash_isi: hIsi, hash_sebelumnya: sebelum, hash_rantai: hashRantai(sebelum, hIsi), hash_skema: "a".repeat(64), versi: 1 };
    sebelum = b.hash_rantai;
    return b;
  });
}
uji("Rantai: utuh", () => assert.equal(verifikasiRantai("nyata", rantaiContoh(5)).status, "UTUH"));
uji("Rantai: isi diubah terdeteksi", () => {
  const r = rantaiContoh(5);
  r[2].isi_kanonik = r[2].isi_kanonik.replace('"s1":3', '"s1":5');
  const v = verifikasiRantai("nyata", r);
  assert.equal(v.status, "RUSAK");
  assert.ok(v.masalah.some((m) => m.urut === 3 && /hash isi/.test(m.alasan)));
});
uji("Rantai: isi dan hash isi diubah bersamaan tetap terdeteksi", () => {
  const r = rantaiContoh(5);
  r[1].isi_kanonik = r[1].isi_kanonik.replace('"s1":2', '"s1":4');
  r[1].hash_isi = sha256(r[1].isi_kanonik);
  assert.equal(verifikasiRantai("nyata", r).status, "RUSAK");
});
uji("Rantai: baris dihapus terdeteksi", () => { const r = rantaiContoh(5); r.splice(2, 1); assert.equal(verifikasiRantai("nyata", r).status, "RUSAK"); });
uji("Rantai: urutan ditukar terdeteksi", () => { const r = rantaiContoh(5); [r[1], r[2]] = [r[2], r[1]]; assert.equal(verifikasiRantai("nyata", r).status, "RUSAK"); });
uji("Rantai: waktu kolom diubah terdeteksi", () => { const r = rantaiContoh(3); r[0].waktu = new Date(0).toISOString(); assert.equal(verifikasiRantai("nyata", r).status, "RUSAK"); });

// ── Jenis pertanyaan tambahan dan NPS ─────────────────────────────────────
const opsi3 = [{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "c", label: "C" }];
uji("Telepon: format umum diterima, huruf dan terlalu pendek ditolak", () => {
  const it = { id: "hp", jenis: "telepon" as const, judul: "HP" };
  assert.equal(periksaItem(it, "+62 812-3456-7890").nilai, "+62 812-3456-7890");
  assert.equal(periksaItem(it, "(021) 555 0101").nilai, "(021) 555 0101");
  assert.equal(periksaItem(it, "12345").galat?.kode, "telepon");
  assert.equal(periksaItem(it, "0812abc4567").galat?.kode, "telepon");
});
uji("URL: tanpa skema dilengkapi https, skema lain ditolak", () => {
  const it = { id: "web", jenis: "url" as const, judul: "Web" };
  assert.equal(periksaItem(it, "contoh.com/halaman").nilai, "https://contoh.com/halaman");
  assert.equal(periksaItem(it, "http://contoh.co.id").nilai, "http://contoh.co.id/");
  assert.equal(periksaItem(it, "javascript:alert(1)").galat?.kode, "url");
  assert.equal(periksaItem(it, "localhost").galat?.kode, "url");
});
uji("Peringkat: urutan lengkap diterima, kurang, ganda, atau opsi asing ditolak", () => {
  const it = { id: "rk", jenis: "peringkat" as const, judul: "Urutkan", opsi: opsi3, wajib: true };
  assert.deepEqual(periksaItem(it, ["c", "a", "b"]).nilai, ["c", "a", "b"]);
  assert.equal(periksaItem(it, ["a", "b"]).galat?.kode, "tidak_sah");
  assert.equal(periksaItem(it, ["a", "a", "b"]).galat?.kode, "tidak_sah");
  assert.equal(periksaItem(it, ["a", "b", "x"]).galat?.kode, "tidak_sah");
  assert.equal(periksaItem(it, undefined).galat?.kode, "wajib");
});
uji("Normalisasi: jenis baru dipertahankan, peringkat tanpa Lainnya dan logika lompat", () => {
  const r = normalisasiSkema({ judul: "x", bagian: [{ id: "b1", item: [
    { id: "rk", jenis: "peringkat", judul: "R", opsi: opsi3, lainnya: true, lompatAktif: true },
    { id: "hp", jenis: "telepon", judul: "HP" }, { id: "web", jenis: "url", judul: "Web" },
  ] }] });
  assert.ok(r.ok);
  const it = r.ok ? r.skema.bagian[0].item : [];
  assert.deepEqual(it.map((x) => x.jenis), ["peringkat", "telepon", "url"]);
  assert.equal(it[0].opsi!.length, 3);
  assert.equal(it[0].lainnya, undefined);
  assert.equal(it[0].lompatAktif, undefined);
});
uji("NPS: 9-10 promotor, 0-6 detraktor, skor = selisih persentase", () => {
  const sk = { judul: "n", bahasa: "en" as const, bagian: [{ id: "b", item: [{ id: "nps", jenis: "skala" as const, judul: "NPS", skala: { min: 0, maks: 10 } }] }] };
  const isi = [10, 9, 9, 8, 7, 6, 3, 10, 0, 9].map((v) => ({ jawaban: { nps: v } })) as unknown as IsiTanggapan[];
  const st = statistik(sk, isi)[0];
  assert.deepEqual(st.nps, { skor: 20, promotor: 5, pasif: 2, detraktor: 3 });
});
uji("Ringkasan peringkat: rata-rata posisi dan jumlah peringkat pertama", () => {
  const sk = { judul: "r", bahasa: "en" as const, bagian: [{ id: "b", item: [{ id: "rk", jenis: "peringkat" as const, judul: "R", opsi: opsi3 }] }] };
  const isi = [["a", "b", "c"], ["a", "c", "b"], ["b", "a", "c"]].map((v) => ({ jawaban: { rk: v } })) as unknown as IsiTanggapan[];
  const p = statistik(sk, isi)[0].peringkat!;
  assert.equal(p[0].label, "A");
  assert.equal(p[0].pertama, 2);
  assert.ok(Math.abs(p[0].rerata - 4 / 3) < 1e-9);
  assert.equal(labelJawaban(sk.bagian[0].item[0], ["c", "a", "b"]), "1. C; 2. A; 3. B");
});
uji("Pengalihan: hanya https penuh", () => {
  assert.equal(alihkanSah("https://contoh.com/terima-kasih"), "https://contoh.com/terima-kasih");
  assert.equal(alihkanSah("http://contoh.com"), null);
  assert.equal(alihkanSah("javascript:alert(1)"), null);
  assert.equal(alihkanSah("https://localhost"), null);
  assert.equal(alihkanSah(""), null);
});

console.log(`\n${n} tes lulus`);
