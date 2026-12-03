import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { asalSah, hapusSesi, KUKI_SESI } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!asalSah(false)) return NextResponse.json({ kode: "asal" }, { status: 403 });
  await hapusSesi(cookies().get(KUKI_SESI)?.value || "").catch(() => {});
  cookies().delete(KUKI_SESI);
  return NextResponse.json({ ok: true });
}
