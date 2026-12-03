import { NextResponse } from "next/server";
import { buatEkspor } from "@/lib/ekspor";
import { formMilik } from "@/lib/milik";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** ?format=csv|json, ?uji=1 menyertakan tanggapan uji, ?checksum=1 hanya mengembalikan SHA-256 berkas. */
export async function GET(request: Request, { params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) return NextResponse.json({ kode: "tidak_ada" }, { status: 404 });
  const u = new URL(request.url);
  const e = await buatEkspor(m.f, u.searchParams.get("format") === "csv" ? "csv" : "json", u.searchParams.get("uji") === "1");
  if (u.searchParams.get("checksum") === "1") return NextResponse.json({ berkas: e.nama, sha256: e.sha256, ukuran_byte: Buffer.byteLength(e.isi), jumlah: e.jumlah });
  return new Response(e.isi, { headers: { "Content-Type": e.tipe, "Content-Disposition": `attachment; filename="${e.nama}"`, "X-Checksum-SHA256": e.sha256, "Cache-Control": "no-store" } });
}
