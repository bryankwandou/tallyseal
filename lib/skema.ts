// Skema formulir umum. Satu skema = satu versi formulir yang diterbitkan.
// Semua jenis pertanyaan, logika lompat, dan skor diatur lewat data ini, bukan lewat kode khusus formulir.

export type JenisItem =
  | "singkat" | "paragraf" | "pilihan" | "centang" | "dropdown" | "skala"
  | "petak_pilihan" | "petak_centang" | "tanggal" | "waktu" | "angka" | "email" | "info"
  | "peringkat" | "telepon" | "url";

export interface Opsi { id: string; label: string; skor?: number | null; lompat?: string }
export interface Baris { id: string; label: string }
export interface Kolom { id: string; label: string; skor?: number | null }

export interface Validasi {
  minPanjang?: number; maksPanjang?: number; pola?: string;
  min?: number; maks?: number; bulat?: boolean;
  minCentang?: number; maksCentang?: number;
  pesan?: string;
}

export interface Item {
  id: string;
  jenis: JenisItem;
  judul: string;
  deskripsi?: string;
  wajib?: boolean;
  opsi?: Opsi[];
  lainnya?: boolean;
  acak?: boolean;
  lompatAktif?: boolean;
  skala?: { min: number; maks: number; labelMin?: string; labelMaks?: string; bintang?: boolean };
  baris?: Baris[];
  kolom?: Kolom[];
  validasi?: Validasi;
  /** Untuk jenis info: baris "Label | Isi" ditampilkan sebagai tabel; lipat = bisa dibuka/tutup. */
  tabel?: boolean;
  lipat?: boolean;
}

export interface Bagian { id: string; judul?: string; deskripsi?: string; item: Item[]; setelah?: string }

export interface Rumus {
  id: string;
  nama: string;
  item: string[];
  agregat: "jumlah" | "rerata";
  offsetItem?: number;
  pengali?: number;
  offset?: number;
}

export interface KonfigSkor {
  terbalik?: string[];
  total?: Rumus;
  subskala?: Rumus[];
  /** Proporsi jawaban >= ambang per item di seluruh tanggapan (misalnya I-CVI). */
  proporsi?: { nama: string; item: string[]; ambang: number };
}

export interface Skema {
  judul: string;
  deskripsi?: string;
  bahasa: "id" | "en";
  tema?: { warna?: string; gambar?: string };
  persetujuan?: { aktif: boolean; teks: string };
  bagian: Bagian[];
  skor?: KonfigSkor;
  konfirmasi?: string;
}

export type NilaiJawaban = string | number | boolean | string[] | Record<string, string | string[]>;
export type Jawaban = Record<string, NilaiJawaban>;

export const LAIN = "__lain:";
export const KUNCI_SETUJU = "__setuju";

export function semuaItem(s: Skema): Item[] {
  return s.bagian.flatMap((b) => b.item);
}
