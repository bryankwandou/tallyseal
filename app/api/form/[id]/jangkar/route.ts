import { NextResponse } from "next/server";
import { asalSah } from "@/lib/auth";
import { cobaUlang } from "@/lib/jangkar";
import { formMilik } from "@/lib/milik";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(_r: Request, { params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) return NextResponse.json({ kode: "tidak_ada" }, { status: 404 });
  if (!asalSah(true)) return NextResponse.json({ kode: "csrf" }, { status: 403 });
  return NextResponse.json(await cobaUlang(m.f.id, 8));
}
