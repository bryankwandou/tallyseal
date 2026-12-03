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
