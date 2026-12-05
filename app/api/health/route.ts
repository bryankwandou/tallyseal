import { NextResponse } from "next/server";
import { siapkan, sql } from "@/lib/db";
import { jangkarAktif, programId, pubOtoritas, rpc, saldo, GENESIS_DEVNET } from "@/lib/solana";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const hasil: Record<string, unknown> = { commit: process.env.FORM_COMMIT_SHA || "", waktu: new Date().toISOString() };
  const t0 = Date.now();
  try { await siapkan(); await sql()`SELECT 1`; hasil.db = { ok: true, ms: Date.now() - t0 }; }
  catch (e) { hasil.db = { ok: false, galat: String((e as Error).message).slice(0, 120) }; }
  try {
    const s = await sql()`SELECT p.peran, lower(p.email) = lower(${(process.env.SUS_PEMILIK || "").trim()}) AS milik_peneliti, f.status, f.versi_terbit FROM ts_form f JOIN ts_pengguna p ON p.id = f.pemilik WHERE f.slug = 'sus-2361021'`;
    hasil.form_sus = s.length ? { pemilik: s[0].milik_peneliti ? "akun peneliti" : s[0].peran === "super" ? "akun admin" : "akun lain", status: s[0].status, terbit: s[0].versi_terbit } : { ada: false };
  } catch { hasil.form_sus = { cek: "gagal" }; }
  const t1 = Date.now();
  try {
    const g = await rpc<string>("getGenesisHash", [], 5000);
    hasil.rpc = { ok: g === GENESIS_DEVNET, cluster: g === GENESIS_DEVNET ? "devnet" : "bukan devnet", ms: Date.now() - t1 };
    if (jangkarAktif()) hasil.otoritas = { alamat: pubOtoritas(), saldo_sol_devnet: await saldo(pubOtoritas()), program: programId() };
    else hasil.otoritas = { aktif: false };
  } catch (e) { hasil.rpc = { ok: false, galat: String((e as Error).message).slice(0, 120) }; }
  const ok = (hasil.db as { ok: boolean }).ok;
  return NextResponse.json({ status: ok ? "ok" : "gangguan", ...hasil }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
