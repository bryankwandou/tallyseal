import { NextResponse } from "next/server";
import { asalSah, cocokSandi, hashSandi, penggunaSaatIni } from "@/lib/auth";
import { sql } from "@/lib/db";
import { hapusAkun } from "@/lib/form";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const u = await penggunaSaatIni();
  if (!u) return NextResponse.json({ kode: "masuk" }, { status: 401 });
  if (!asalSah(true)) return NextResponse.json({ kode: "csrf" }, { status: 403 });
  const b = await request.json().catch(() => ({}));
  if (typeof b.nama === "string") await sql()`UPDATE ts_pengguna SET nama = ${b.nama.trim().slice(0, 80)} WHERE id = ${u.id}`;
  if (typeof b.sandiBaru === "string" && b.sandiBaru) {
    if (b.sandiBaru.length < 10 || b.sandiBaru.length > 200) return NextResponse.json({ kode: "sandi_pendek" }, { status: 400 });
    const r = await sql()`SELECT sandi FROM ts_pengguna WHERE id = ${u.id}`;
    const lamaOk = cocokSandi(String(b.sandiLama || ""), r[0].sandi as string) || (u.peran === "super" && String(b.sandiLama || "") === process.env.ADMIN_PASS);
    if (!lamaOk) return NextResponse.json({ kode: "sandi_lama" }, { status: 400 });
    await sql()`UPDATE ts_pengguna SET sandi = ${hashSandi(b.sandiBaru)} WHERE id = ${u.id}`;
    await sql()`DELETE FROM ts_sesi WHERE pengguna = ${u.id} AND hash <> ''`;
  }
  return NextResponse.json({ ok: true });
}

/** Hapus akun sendiri. Badan: { sandi }. Akun super-admin tidak bisa dihapus dari sini. */
export async function DELETE(request: Request) {
  const u = await penggunaSaatIni();
  if (!u) return NextResponse.json({ kode: "masuk" }, { status: 401 });
  if (!asalSah(true)) return NextResponse.json({ kode: "csrf" }, { status: 403 });
  if (u.peran === "super") return NextResponse.json({ kode: "super" }, { status: 400 });
  const b = await request.json().catch(() => ({}));
  const r = await sql()`SELECT sandi FROM ts_pengguna WHERE id = ${u.id}`;
  if (!r.length || !cocokSandi(String(b.sandi || ""), r[0].sandi as string)) return NextResponse.json({ kode: "sandi_lama" }, { status: 400 });
  await hapusAkun(u.id);
  const res = NextResponse.json({ ok: true });
  res.cookies.set("ts_sesi", "", { path: "/", maxAge: 0 });
  return res;
}
