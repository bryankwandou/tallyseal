// Mesin formulir yang dipakai bersama peramban dan server: logika lompat, validasi jawaban, dan skor.
import { KUNCI_SETUJU, LAIN, semuaItem, type Item, type Jawaban, type NilaiJawaban, type Rumus, type Skema } from "./skema";

export const KIRIM = "kirim";

// ── Logika lompat ───────────────────────────────────────────────────────────
/** Bagian berikutnya setelah bagian idx: indeks bagian, atau "kirim". Mengikuti aturan "buka bagian berdasarkan jawaban". */
export function bagianBerikut(s: Skema, idx: number, j: Jawaban): number | typeof KIRIM {
  const b = s.bagian[idx];
  let tujuan: string | undefined;
  for (const it of b.item) {
    if (!it.lompatAktif || (it.jenis !== "pilihan" && it.jenis !== "dropdown")) continue;
    const v = j[it.id];
    const o = typeof v === "string" ? it.opsi?.find((x) => x.id === v) : undefined;
    if (o?.lompat) tujuan = o.lompat;
  }
  if (!tujuan) tujuan = b.setelah || "";
  if (tujuan === KIRIM) return KIRIM;
  if (tujuan && tujuan !== "lanjut") {
    const i = s.bagian.findIndex((x) => x.id === tujuan);
    if (i >= 0) return i;
  }
  return idx + 1 < s.bagian.length ? idx + 1 : KIRIM;
}

/** Urutan bagian yang dilalui responden berdasarkan jawabannya. Kunjungan ulang dianggap selesai. */
export function jalur(s: Skema, j: Jawaban): number[] {
  const hasil: number[] = [];
  let i: number | typeof KIRIM = 0;
  while (i !== KIRIM && !hasil.includes(i) && i < s.bagian.length) {
    hasil.push(i);
    i = bagianBerikut(s, i, j);
  }
  return hasil;
}

// ── Validasi ────────────────────────────────────────────────────────────────
export type KodeGalat = "wajib" | "setuju" | "panjang_min" | "panjang_maks" | "pola" | "email" | "angka" | "min" | "maks" | "bulat" | "centang_min" | "centang_maks" | "tidak_sah" | "telepon" | "url";
export interface Galat { kode: KodeGalat; nilai?: number; pesan?: string }

const kosong = (v: unknown) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0) ||
  (typeof v === "object" && !Array.isArray(v) && Object.keys(v as object).length === 0);

export function rapikan(v: unknown, maks: number, bolehBaris = false): string {
  let s = typeof v === "string" ? v : typeof v === "number" ? String(v) : "";
  s = s.normalize("NFC").replace(/\r\n?/g, "\n");
  s = bolehBaris ? s.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ") : s.replace(/[\u0000-\u001f\u007f]/g, " ");
  return s.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, maks);
}

const MAKS_TEKS: Record<string, number> = { singkat: 500, paragraf: 5000, email: 254 };

/** Memeriksa dan merapikan satu jawaban. Mengembalikan nilai bersih (undefined bila kosong) atau galat. */
export function periksaItem(it: Item, v: unknown): { nilai?: NilaiJawaban; galat?: Galat } {
  const val = it.validasi || {};
  const g = (kode: KodeGalat, nilai?: number): { galat: Galat } => ({ galat: { kode, nilai, pesan: val.pesan } });
  if (it.jenis === "info") return {};
  if (kosong(v)) return it.wajib ? { galat: { kode: "wajib" } } : {};
  switch (it.jenis) {
    case "singkat": case "paragraf": case "email": {
      const s = rapikan(v, MAKS_TEKS[it.jenis], it.jenis === "paragraf");
      if (!s) return it.wajib ? { galat: { kode: "wajib" } } : {};
      if (it.jenis === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return g("email");
      if (val.minPanjang && s.length < val.minPanjang) return g("panjang_min", val.minPanjang);
      if (val.maksPanjang && s.length > val.maksPanjang) return g("panjang_maks", val.maksPanjang);
      if (val.pola) {
        let re: RegExp | null = null;
        try { re = new RegExp(`^(?:${val.pola.slice(0, 200)})$`, "u"); } catch { re = null; }
        if (re && !re.test(s)) return g("pola");
      }
      return { nilai: s };
    }
    case "angka": {
      const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
      if (!Number.isFinite(n)) return g("angka");
      if (val.bulat && !Number.isInteger(n)) return g("bulat");
      if (val.min !== undefined && n < val.min) return g("min", val.min);
      if (val.maks !== undefined && n > val.maks) return g("maks", val.maks);
      return { nilai: n };
    }
    case "telepon": {
      const s = rapikan(v, 30);
      if (!s) return it.wajib ? { galat: { kode: "wajib" } } : {};
      const digit = s.replace(/\D/g, "").length;
      if (!/^\+?[0-9 ().-]+$/.test(s) || digit < 6 || digit > 15) return g("telepon");
      return { nilai: s };
    }
    case "url": {
      let s = rapikan(v, 2000);
      if (!s) return it.wajib ? { galat: { kode: "wajib" } } : {};
      if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "https://" + s;
      try {
        const u = new URL(s);
        if ((u.protocol !== "https:" && u.protocol !== "http:") || !u.hostname.includes(".")) return g("url");
        return { nilai: u.href };
      } catch { return g("url"); }
    }
    case "peringkat": {
      // Jawaban = urutan lengkap semua opsi, dari peringkat pertama sampai terakhir.
      if (!Array.isArray(v)) return g("tidak_sah");
      const ids = (it.opsi || []).map((o) => o.id);
      const urut = v.map(String);
      if (urut.length !== ids.length || new Set(urut).size !== ids.length || !urut.every((x) => ids.includes(x))) return g("tidak_sah");
      return { nilai: urut };
    }
    case "tanggal": {
      const s = String(v);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s + "T00:00:00Z"))) return g("tidak_sah");
      return { nilai: s };
    }
    case "waktu": {
      const s = String(v);
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) return g("tidak_sah");
      return { nilai: s };
    }
    case "pilihan": case "dropdown": {
      const s = String(v);
      if (it.opsi?.some((o) => o.id === s)) return { nilai: s };
      if (it.jenis === "pilihan" && it.lainnya && s.startsWith(LAIN)) {
        const t = rapikan(s.slice(LAIN.length), 300);
        return t ? { nilai: LAIN + t } : it.wajib ? { galat: { kode: "wajib" } } : {};
      }
      return g("tidak_sah");
    }
    case "centang": {
      if (!Array.isArray(v)) return g("tidak_sah");
      const pilih: string[] = [];
      for (const x of v) {
        const s = String(x);
        if (it.opsi?.some((o) => o.id === s)) { if (!pilih.includes(s)) pilih.push(s); continue; }
        if (it.lainnya && s.startsWith(LAIN)) { const t = rapikan(s.slice(LAIN.length), 300); if (t) pilih.push(LAIN + t); continue; }
        return g("tidak_sah");
      }
      if (!pilih.length) return it.wajib ? { galat: { kode: "wajib" } } : {};
      if (val.minCentang && pilih.length < val.minCentang) return g("centang_min", val.minCentang);
      if (val.maksCentang && pilih.length > val.maksCentang) return g("centang_maks", val.maksCentang);
      return { nilai: pilih };
    }
    case "skala": {
      const n = Number(v);
      const sk = it.skala || { min: 1, maks: 5 };
      if (!Number.isInteger(n) || n < sk.min || n > sk.maks) return g("tidak_sah");
      return { nilai: n };
    }
    case "petak_pilihan": case "petak_centang": {
      if (typeof v !== "object" || Array.isArray(v) || v === null) return g("tidak_sah");
      const masuk = v as Record<string, unknown>;
      const hasil: Record<string, string | string[]> = {};
      for (const b of it.baris || []) {
        const x = masuk[b.id];
        if (it.jenis === "petak_pilihan") {
          if (typeof x === "string" && it.kolom?.some((k) => k.id === x)) hasil[b.id] = x;
        } else if (Array.isArray(x)) {
          const ok = x.map(String).filter((k, i, a) => it.kolom?.some((c) => c.id === k) && a.indexOf(k) === i);
          if (ok.length) hasil[b.id] = ok;
        }
      }
      if (it.wajib && Object.keys(hasil).length < (it.baris || []).length) return { galat: { kode: "wajib" } };
      return Object.keys(hasil).length ? { nilai: hasil } : {};
    }
  }
  return g("tidak_sah");
}

/** Memeriksa bagian tertentu saja (dipakai tombol Berikutnya di peramban). */
export function periksaBagian(s: Skema, idx: number, j: Jawaban): Record<string, Galat> {
  const galat: Record<string, Galat> = {};
  if (idx === 0 && s.persetujuan?.aktif && j[KUNCI_SETUJU] !== true) galat[KUNCI_SETUJU] = { kode: "setuju" };
  for (const it of s.bagian[idx]?.item || []) {
    const r = periksaItem(it, j[it.id]);
    if (r.galat) galat[it.id] = r.galat;
  }
  return galat;
}

export type HasilPeriksa =
  | { ok: true; jawaban: Jawaban; jalur: string[] }
  | { ok: false; galat: Record<string, Galat> };

/** Validasi lengkap di server: hitung jalur dari jawaban, periksa hanya bagian yang dilalui, buang jawaban di luar jalur. */
export function periksaSemua(s: Skema, masuk: unknown): HasilPeriksa {
  const j = (masuk && typeof masuk === "object" && !Array.isArray(masuk) ? masuk : {}) as Jawaban;
  const lewat = jalur(s, j);
  const galat: Record<string, Galat> = {};
  const bersih: Jawaban = {};
  if (s.persetujuan?.aktif) {
    if (j[KUNCI_SETUJU] !== true) galat[KUNCI_SETUJU] = { kode: "setuju" };
    else bersih[KUNCI_SETUJU] = true;
  }
  for (const i of lewat) {
    for (const it of s.bagian[i].item) {
      const r = periksaItem(it, j[it.id]);
      if (r.galat) galat[it.id] = r.galat;
      else if (r.nilai !== undefined) bersih[it.id] = r.nilai;
    }
  }
  if (Object.keys(galat).length) return { ok: false, galat };
  return { ok: true, jawaban: bersih, jalur: lewat.map((i) => s.bagian[i].id) };
}

// ── Skor ────────────────────────────────────────────────────────────────────
/** Nilai numerik satu rujukan item ("idItem" atau "idItem:idBaris"), sudah dibalik bila item terbalik. */
export function nilaiItem(s: Skema, ref: string, j: Jawaban): number | null {
  const [idItem, idBaris] = ref.split(":");
  const it = semuaItem(s).find((x) => x.id === idItem);
  if (!it) return null;
  const v = j[idItem];
  const terbalik = !!s.skor?.terbalik?.includes(ref);
  let n: number | null = null;
  let min = 0, maks = 0;
  if (it.jenis === "skala" && typeof v === "number") {
    n = v; min = it.skala?.min ?? 1; maks = it.skala?.maks ?? 5;
  } else if ((it.jenis === "pilihan" || it.jenis === "dropdown") && typeof v === "string") {
    const sk = (it.opsi || []).map((o) => o.skor).filter((x): x is number => typeof x === "number");
    const o = it.opsi?.find((x) => x.id === v);
    n = typeof o?.skor === "number" ? o.skor : null; min = Math.min(...sk); maks = Math.max(...sk);
  } else if (it.jenis === "centang" && Array.isArray(v)) {
    n = v.reduce((t, id) => t + (it.opsi?.find((o) => o.id === id)?.skor ?? 0), 0);
  } else if (it.jenis === "angka" && typeof v === "number") {
    n = v;
  } else if (it.jenis === "petak_pilihan" && idBaris && v && typeof v === "object" && !Array.isArray(v)) {
    const k = (v as Record<string, string>)[idBaris];
    const kol = it.kolom || [];
    const skorKol = (c: { skor?: number | null }, i: number) => (typeof c.skor === "number" ? c.skor : i + 1);
    const idx = kol.findIndex((c) => c.id === k);
    if (idx >= 0) { n = skorKol(kol[idx], idx); const all = kol.map(skorKol); min = Math.min(...all); maks = Math.max(...all); }
  }
  if (n === null) return null;
  return terbalik ? min + maks - n : n;
}

/** Menghitung satu rumus: agregat (nilai item + offsetItem), lalu dikali pengali dan ditambah offset. Null bila ada item kosong. */
export function hitungRumus(s: Skema, r: Rumus, j: Jawaban): number | null {
  if (!r.item.length) return null;
  const v: number[] = [];
  for (const ref of r.item) {
    const n = nilaiItem(s, ref, j);
    if (n === null) return null;
    v.push(n + (r.offsetItem || 0));
  }
  const jumlah = v.reduce((a, b) => a + b, 0);
  const dasar = r.agregat === "rerata" ? jumlah / v.length : jumlah;
  return Math.round((dasar * (r.pengali ?? 1) + (r.offset || 0)) * 10000) / 10000;
}

export interface HasilSkor { total: number | null; subskala: Record<string, number | null> }

export function hitungSkor(s: Skema, j: Jawaban): HasilSkor | null {
  if (!s.skor || (!s.skor.total && !s.skor.subskala?.length)) return null;
  const subskala: Record<string, number | null> = {};
  for (const r of s.skor.subskala || []) subskala[r.id] = hitungRumus(s, r, j);
  return { total: s.skor.total ? hitungRumus(s, s.skor.total, j) : null, subskala };
}
