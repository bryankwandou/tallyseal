import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { asalSah, ipHash } from "@/lib/auth";
import { catatCrash } from "@/lib/crash";
import { kirimTanggapan } from "@/lib/form";
import { hmac } from "@/lib/hash";
import { jangkarkan } from "@/lib/jangkar";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

/** Menyimpan satu tanggapan. Badan: { jawaban, uji?, bahasa?, kunci }. Skor dihitung di server dan tidak dikembalikan. */
export async function POST(request: Request, { params }: { params: { slug: string } }) {
  if (!asalSah(false)) return NextResponse.json({ kode: "asal" }, { status: 403 });
  let body: { jawaban?: unknown; uji?: unknown; bahasa?: unknown; kunci?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ kode: "json" }, { status: 400 }); }
  const raw = JSON.stringify(body);
  if (raw.length > 100_000) return NextResponse.json({ kode: "terlalu_besar" }, { status: 413 });
  // Perangkat dikenali dari kuki acak httpOnly (untuk pilihan "satu tanggapan per perangkat").
  let perangkat = cookies().get("ts_perangkat")?.value || "";
  const baru = !perangkat;
  if (baru) perangkat = crypto.randomUUID();
  try {
    const h = await kirimTanggapan({
      slug: params.slug,
      jawaban: body.jawaban,
      uji: body.uji === true,
      bahasa: String(body.bahasa || ""),
      kunciIdem: typeof body.kunci === "string" ? body.kunci : "",
      ipHash: ipHash(),
      perangkatHash: hmac(process.env.SESSION_SECRET || "tallyseal", "dev|" + perangkat).slice(0, 32),
      ua: headers().get("user-agent") || "",
    });
    if (!h.ok) return NextResponse.json({ kode: h.kode, galat: h.galat }, { status: h.status });
    const jangkar = await jangkarkan(h.id, 6000).catch(() => null);
    const res = NextResponse.json({ ...h, jangkar });
    if (baru) res.cookies.set("ts_perangkat", perangkat, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 400 * 24 * 3600, path: "/" });
    return res;
  } catch (e) {
    const id = await catatCrash({ sumber: "server", rute: `/api/f/${params.slug}/kirim`, galat: e });
    return NextResponse.json({ kode: "server", id_permintaan: id }, { status: 500 });
  }
}
