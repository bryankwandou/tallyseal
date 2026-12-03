import { NextResponse } from "next/server";
import { asalSah, hashSandi, penggunaSaatIni } from "@/lib/auth";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Super-admin mereset sandi pengguna lain (pengganti reset lewat email). Sandi sementara dibuat acak dan ditampilkan sekali. */
export async function POST(request: Request) {
  const u = await penggunaSaatIni();
  if (!u || u.peran !== "super") return NextResponse.json({ kode: "tidak_boleh" }, { status: 403 });
  if (!asalSah(true)) return NextResponse.json({ kode: "csrf" }, { status: 403 });
  const b = await request.json().catch(() => ({}));
  const id = String(b.id || "");
  if (!id || id === u.id) return NextResponse.json({ kode: "id" }, { status: 400 });
  const sementara = Array.from(crypto.getRandomValues(new Uint8Array(12))).map((x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
  const r = await sql()`UPDATE ts_pengguna SET sandi = ${hashSandi(sementara)} WHERE id = ${id} RETURNING id`;
  if (!r.length) return NextResponse.json({ kode: "tidak_ada" }, { status: 404 });
  await sql()`DELETE FROM ts_sesi WHERE pengguna = ${id}`;
  return NextResponse.json({ ok: true, sandi_sementara: sementara });
}
