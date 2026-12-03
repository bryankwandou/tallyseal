import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { asalSah, buatSesi, catatCoba, dibatasi, hashSandi, ipHash, KUKI_SESI, normalEmail, opsiKuki } from "@/lib/auth";
import { catatCrash } from "@/lib/crash";
import { idBaru, siapkan, sql } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!asalSah(false)) return NextResponse.json({ kode: "asal" }, { status: 403 });
  try {
    await siapkan();
    const b = await request.json().catch(() => ({}));
    const email = normalEmail(String(b.email || ""));
    const nama = String(b.nama || "").trim().slice(0, 80);
    const sandi = String(b.sandi || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ kode: "email" }, { status: 400 });
    if (sandi.length < 10 || sandi.length > 200) return NextResponse.json({ kode: "sandi_pendek" }, { status: 400 });
    const kunci = ["daftar-ip:" + ipHash()];
    if (await dibatasi(kunci)) return NextResponse.json({ kode: "dibatasi" }, { status: 429 });
    if (process.env.ADMIN_USER && normalEmail(process.env.ADMIN_USER) === email) return NextResponse.json({ kode: "email_dipakai" }, { status: 409 });
    const id = idBaru("usr");
    const r = await sql()`INSERT INTO ts_pengguna (id, email, nama, sandi) VALUES (${id}, ${email}, ${nama}, ${hashSandi(sandi)}) ON CONFLICT (email) DO NOTHING RETURNING id`;
    if (!r.length) { await catatCoba(kunci, false); return NextResponse.json({ kode: "email_dipakai" }, { status: 409 }); }
    const s = await buatSesi(id);
    cookies().set(KUKI_SESI, s.nilai, opsiKuki(s.umur));
    return NextResponse.json({ ok: true });
  } catch (e) {
    const id = await catatCrash({ sumber: "server", rute: "/api/auth/daftar", galat: e });
    return NextResponse.json({ kode: "server", id_permintaan: id }, { status: 500 });
  }
}
