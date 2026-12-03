import { NextResponse } from "next/server";
import { asalSah, penggunaSaatIni } from "@/lib/auth";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Super-admin: { aksi: "selesai", id } menandai selesai; { aksi: "uji" } sengaja memicu galat server untuk menguji pencatatan. */
export async function POST(request: Request) {
  const u = await penggunaSaatIni();
  if (!u || u.peran !== "super") return NextResponse.json({ kode: "tidak_boleh" }, { status: 403 });
  if (!asalSah(true)) return NextResponse.json({ kode: "csrf" }, { status: 403 });
  const b = await request.json().catch(() => ({}));
  if (b.aksi === "selesai") { await sql()`UPDATE ts_crash SET selesai = ${b.nilai !== false} WHERE id = ${String(b.id)}`; return NextResponse.json({ ok: true }); }
  if (b.aksi === "uji") {
    const { catatCrash } = await import("@/lib/crash");
    try { throw new Error("Galat uji yang sengaja dipicu dari halaman Crash log"); }
    catch (e) { const id = await catatCrash({ sumber: "server", rute: "/api/admin/crash (uji)", galat: e, pengguna: u.id }); return NextResponse.json({ ok: true, id }); }
  }
  return NextResponse.json({ kode: "aksi" }, { status: 400 });
}
