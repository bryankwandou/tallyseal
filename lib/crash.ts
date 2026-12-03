// Pencatat galat ke tabel ts_crash. Tidak pernah menyimpan isi jawaban responden atau rahasia.
import "server-only";
import { headers } from "next/headers";
import { idBaru, siapkan, sql } from "./db";

const bersihkan = (s: string) =>
  s.replace(/postgres(ql)?:\/\/[^\s"']+/gi, "postgres://[disembunyikan]")
    .replace(/(secret|token|password|sandi|key)=([^\s&"']+)/gi, "$1=[disembunyikan]")
    .replace(/\[(\s*\d{1,3}\s*,){31,}\s*\d{1,3}\s*\]/g, "[array disembunyikan]");

export async function catatCrash(o: { sumber: "server" | "klien"; rute?: string; galat?: unknown; pesan?: string; stack?: string; pengguna?: string | null }): Promise<string> {
  const id = idBaru("err");
  try {
    const e = o.galat as { message?: string; stack?: string } | undefined;
    const pesan = bersihkan(String(o.pesan || e?.message || o.galat || "galat tanpa pesan")).slice(0, 1000);
    const stack = bersihkan(String(o.stack || e?.stack || "")).slice(0, 6000);
    let ua = "", req = "";
    try { const h = headers(); ua = (h.get("user-agent") || "").slice(0, 300); req = h.get("x-vercel-id") || ""; } catch { /* di luar konteks permintaan */ }
    console.error(`[${id}] ${o.sumber} ${o.rute || ""}: ${pesan}`);
    await siapkan();
    await sql()`INSERT INTO ts_crash (id, sumber, rute, pesan, stack, ua, pengguna, id_permintaan)
      VALUES (${id}, ${o.sumber}, ${(o.rute || "").slice(0, 300)}, ${pesan}, ${stack}, ${ua}, ${o.pengguna || null}, ${req || id})`;
  } catch (e2) {
    console.error("gagal mencatat crash", String(e2).slice(0, 200));
  }
  return id;
}
