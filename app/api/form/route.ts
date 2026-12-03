import { NextResponse } from "next/server";
import { asalSah, penggunaSaatIni } from "@/lib/auth";
import { buatForm } from "@/lib/form";
import { TEMPLATE } from "@/lib/template";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const u = await penggunaSaatIni();
  if (!u) return NextResponse.json({ kode: "masuk" }, { status: 401 });
  if (!asalSah(true)) return NextResponse.json({ kode: "csrf" }, { status: 403 });
  const b = await request.json().catch(() => ({}));
  const tp = TEMPLATE[String(b.template || "kosong")] || TEMPLATE.kosong;
  const f = await buatForm(u.id, tp.buat());
  return NextResponse.json({ ok: true, id: f.id, slug: f.slug });
}
