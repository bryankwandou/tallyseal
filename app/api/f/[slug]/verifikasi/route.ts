import { NextResponse } from "next/server";
import { catatCrash } from "@/lib/crash";
import { laporanVerifikasi } from "@/lib/verifikasi";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

/** Verifikasi publik: hitung ulang seluruh rantai. ?id=&hash= memeriksa satu tanggapan, ?onchain=1 mencocokkan dengan devnet. */
export async function GET(request: Request, { params }: { params: { slug: string } }) {
  const u = new URL(request.url);
  try {
    const r = await laporanVerifikasi(params.slug, {
      onchain: u.searchParams.get("onchain") === "1",
      id: (u.searchParams.get("id") || "").slice(0, 80) || undefined,
      hash: (u.searchParams.get("hash") || "").replace(/[^0-9a-fA-F]/g, "").slice(0, 64) || undefined,
    });
    if (!r) return NextResponse.json({ error: "formulir tidak ada" }, { status: 404 });
    return NextResponse.json(r, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const id = await catatCrash({ sumber: "server", rute: `/api/f/${params.slug}/verifikasi`, galat: e });
    return NextResponse.json({ error: "server", id_permintaan: id }, { status: 500 });
  }
}
