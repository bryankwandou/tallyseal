import { NextResponse } from "next/server";
import { asalSah, penggunaSaatIni } from "@/lib/auth";
import { catatCrash } from "@/lib/crash";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Menerima laporan galat dari peramban. Dibatasi ukuran dan asal; tidak menerima isi jawaban. */
export async function POST(request: Request) {
  if (!asalSah(false)) return NextResponse.json({ ok: false }, { status: 403 });
  const teks = (await request.text()).slice(0, 12000);
  let b: { pesan?: string; stack?: string; rute?: string } = {};
  try { b = JSON.parse(teks); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const r = await sql()`SELECT count(*)::int n FROM ts_crash WHERE sumber = 'klien' AND waktu > now() - interval '10 minutes'`.catch(() => [{ n: 0 }]);
  if ((r[0] as { n: number }).n > 300) return NextResponse.json({ ok: false }, { status: 429 });
  const u = await penggunaSaatIni().catch(() => null);
  const id = await catatCrash({ sumber: "klien", rute: String(b.rute || ""), pesan: String(b.pesan || ""), stack: String(b.stack || ""), pengguna: u?.id });
  return NextResponse.json({ ok: true, id });
}
