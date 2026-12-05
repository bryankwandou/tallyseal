import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { asalSah, buatSesi, catatCoba, dibatasi, ipHash, KUKI_SESI, normalEmail, opsiKuki, periksaMasuk } from "@/lib/auth";
import { catatCrash } from "@/lib/crash";
import { klaimFormSus, pastikanFormSus } from "@/lib/seed";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!asalSah(false)) return NextResponse.json({ kode: "asal" }, { status: 403 });
  try {
    const b = await request.json().catch(() => ({}));
    const email = normalEmail(String(b.email || ""));
    const sandi = String(b.sandi || "").slice(0, 200);
    const kunci = ["em:" + email, "ip:" + ipHash()];
    if (await dibatasi(kunci)) return NextResponse.json({ kode: "dibatasi" }, { status: 429 });
    const u = email && sandi ? await periksaMasuk(email, sandi) : null;
    await catatCoba(kunci, !!u);
    if (!u) { await new Promise((r) => setTimeout(r, 600)); return NextResponse.json({ kode: "salah" }, { status: 401 }); }
    if (u.peran === "super") await pastikanFormSus(u.id);
    await klaimFormSus(u);
    const s = await buatSesi(u.id);
    cookies().set(KUKI_SESI, s.nilai, opsiKuki(s.umur));
    return NextResponse.json({ ok: true });
  } catch (e) {
    const id = await catatCrash({ sumber: "server", rute: "/api/auth/masuk", galat: e });
    return NextResponse.json({ kode: "server", id_permintaan: id }, { status: 500 });
  }
}
