// Akses Postgres (Neon) dan migrasi skema. Hanya dipakai di server.
import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let _sql: NeonQueryFunction<false, false> | null = null;
export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diatur");
  // cache no-store: Next menyimpan hasil fetch secara default, sehingga kueri bisa mengembalikan data lama.
  if (!_sql) _sql = neon(url, { fetchOptions: { cache: "no-store" } });
  return _sql;
}

let siap: Promise<void> | null = null;
export function siapkan(): Promise<void> {
  if (!siap) siap = migrasi().catch((e) => { siap = null; throw e; });
  return siap;
}

async function migrasi() {
  const q = sql();
  await q`CREATE TABLE IF NOT EXISTS ts_pengguna (
    id text PRIMARY KEY, email text NOT NULL UNIQUE, nama text NOT NULL DEFAULT '', sandi text NOT NULL,
    peran text NOT NULL DEFAULT 'pengguna', dibuat timestamptz NOT NULL DEFAULT now())`;
  await q`CREATE TABLE IF NOT EXISTS ts_sesi (
    hash text PRIMARY KEY, pengguna text NOT NULL REFERENCES ts_pengguna(id) ON DELETE CASCADE,
    kedaluwarsa timestamptz NOT NULL, dibuat timestamptz NOT NULL DEFAULT now())`;
  await q`CREATE TABLE IF NOT EXISTS ts_masuk_coba (kunci text NOT NULL, berhasil boolean NOT NULL, waktu timestamptz NOT NULL DEFAULT now())`;
  await q`CREATE INDEX IF NOT EXISTS ts_masuk_coba_i ON ts_masuk_coba (kunci, waktu)`;
  await q`CREATE TABLE IF NOT EXISTS ts_form (
    id text PRIMARY KEY, pemilik text NOT NULL REFERENCES ts_pengguna(id), slug text NOT NULL UNIQUE,
    draf jsonb NOT NULL, pengaturan jsonb NOT NULL DEFAULT '{}'::jsonb, status text NOT NULL DEFAULT 'aktif',
    versi_terbit integer, dibuat timestamptz NOT NULL DEFAULT now(), diubah timestamptz NOT NULL DEFAULT now())`;
  await q`CREATE TABLE IF NOT EXISTS ts_form_versi (
    form_id text NOT NULL REFERENCES ts_form(id), versi integer NOT NULL, skema_kanonik text NOT NULL,
    hash_skema char(64) NOT NULL, dibuat timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (form_id, versi))`;
  await q`CREATE TABLE IF NOT EXISTS ts_tanggapan (
    id text PRIMARY KEY, form_id text NOT NULL REFERENCES ts_form(id), rantai text NOT NULL CHECK (rantai IN ('nyata','uji')),
    urut integer NOT NULL, waktu timestamptz NOT NULL, uji boolean NOT NULL, versi integer NOT NULL, hash_skema char(64) NOT NULL,
    isi_kanonik text NOT NULL, hash_isi char(64) NOT NULL, hash_sebelumnya char(64) NOT NULL, hash_rantai char(64) NOT NULL,
    kunci_idem text UNIQUE, ip_hash text, perangkat_hash text, ua text,
    UNIQUE (form_id, rantai, urut), UNIQUE (form_id, rantai, hash_sebelumnya))`;
  await q`CREATE INDEX IF NOT EXISTS ts_tanggapan_ip ON ts_tanggapan (form_id, ip_hash, waktu)`;
  await q`CREATE TABLE IF NOT EXISTS ts_jangkar (
    nomor bigserial PRIMARY KEY, tanggapan_id text NOT NULL REFERENCES ts_tanggapan(id), signature text,
    berhasil boolean NOT NULL, galat text, waktu timestamptz NOT NULL DEFAULT now())`;
  await q`CREATE INDEX IF NOT EXISTS ts_jangkar_t ON ts_jangkar (tanggapan_id)`;
  await q`CREATE TABLE IF NOT EXISTS ts_crash (
    id text PRIMARY KEY, waktu timestamptz NOT NULL DEFAULT now(), sumber text NOT NULL, rute text, pesan text NOT NULL,
    stack text, ua text, pengguna text, id_permintaan text, selesai boolean NOT NULL DEFAULT false)`;
  await q`CREATE TABLE IF NOT EXISTS ts_meta (kunci text PRIMARY KEY, nilai text, waktu timestamptz NOT NULL DEFAULT now())`;
  // Tabel bukti hanya boleh ditambah. Ubah dan hapus ditolak oleh basis data, bukan hanya oleh aplikasi.
  await q`CREATE OR REPLACE FUNCTION ts_tolak_ubah() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'tabel % hanya boleh ditambah (append-only)', TG_TABLE_NAME; END $$`;
  for (const t of ["ts_tanggapan", "ts_form_versi", "ts_jangkar"]) {
    await q(`DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = '${t}_append_only') THEN
        CREATE TRIGGER ${t}_append_only BEFORE UPDATE OR DELETE ON ${t} FOR EACH ROW EXECUTE FUNCTION ts_tolak_ubah();
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = '${t}_no_truncate') THEN
        CREATE TRIGGER ${t}_no_truncate BEFORE TRUNCATE ON ${t} FOR EACH STATEMENT EXECUTE FUNCTION ts_tolak_ubah();
      END IF;
    END $$`);
  }
}

/** Pembersihan sekali jalan: akun uji otomatis (uji-*@example.com) dan formulir uji yang dulu tertinggal di produksi. */
export async function bersihkanSisaUji(hapusAkun: (id: string) => Promise<void>) {
  const q = sql();
  // Paling banyak sekali sehari: akun uji otomatis (uji-*@example.com) yang berumur lebih dari satu jam dihapus.
  const kunci = "bersih_uji_" + new Date().toISOString().slice(0, 10);
  const klaim = await q`INSERT INTO ts_meta (kunci, nilai) VALUES (${kunci}, 'jalan') ON CONFLICT (kunci) DO NOTHING RETURNING kunci`;
  if (!klaim.length) return;
  const akun = await q`SELECT id FROM ts_pengguna WHERE email LIKE 'uji-%@example.com' AND peran NOT IN ('super', 'dihapus') AND dibuat < now() - interval '1 hour'`;
  for (const a of akun) await hapusAkun(a.id as string);
  await q`UPDATE ts_meta SET nilai = ${String(akun.length)}, waktu = now() WHERE kunci = ${kunci}`;
}

export const idBaru = (awal: string) =>
  awal + "_" + Date.now().toString(36) + crypto.getRandomValues(new Uint8Array(6)).reduce((s, b) => s + b.toString(16).padStart(2, "0"), "");
