import { NextResponse } from "next/server";
import { asalSah } from "@/lib/auth";
import { catatCrash } from "@/lib/crash";
import { alihkanSah, aturStatus, buatForm, hapusForm, PENGATURAN_AWAL, simpanDraf, simpanPengaturan, terbitkan, type Pengaturan } from "@/lib/form";
import { formMilik } from "@/lib/milik";
import { normalisasiSkema } from "@/lib/normalisasi";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_r: Request, { params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) return NextResponse.json({ kode: "tidak_ada" }, { status: 404 });
  return NextResponse.json({ id: m.f.id, slug: m.f.slug, draf: m.f.draf, pengaturan: m.f.pengaturan, versi_terbit: m.f.versi_terbit, status: m.f.status });
}

/** Simpan draf. Badan: { skema }. Tidak mengubah versi terbit; tanggapan tetap memakai versi yang diterbitkan. */
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) return NextResponse.json({ kode: "tidak_ada" }, { status: 404 });
  if (!asalSah(true)) return NextResponse.json({ kode: "csrf" }, { status: 403 });
  const b = await request.json().catch(() => ({}));
  const s = normalisasiSkema(b.skema);
  if (!s.ok) return NextResponse.json({ kode: "skema", pesan: s.pesan }, { status: 400 });
  await simpanDraf(m.f.id, s.skema);
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) return NextResponse.json({ kode: "tidak_ada" }, { status: 404 });
  if (!asalSah(true)) return NextResponse.json({ kode: "csrf" }, { status: 403 });
  try {
    const b = await request.json().catch(() => ({}));
    const p: Pengaturan = { ...PENGATURAN_AWAL, ...m.f.pengaturan };
    switch (b.aksi) {
      case "terbitkan": {
        const s = normalisasiSkema(m.f.draf);
        if (!s.ok) return NextResponse.json({ kode: "skema", pesan: s.pesan }, { status: 400 });
        return NextResponse.json({ ok: true, ...(await terbitkan(m.f.id)) });
      }
      case "menerima":
        await simpanPengaturan(m.f.id, { ...p, menerima: !!b.nilai });
        return NextResponse.json({ ok: true });
      case "pengaturan": {
        const baru: Pengaturan = {
          menerima: !!b.pengaturan?.menerima,
          tutupPada: b.pengaturan?.tutupPada ? new Date(b.pengaturan.tutupPada).toISOString() : null,
          batas: Number(b.pengaturan?.batas) > 0 ? Math.floor(Number(b.pengaturan.batas)) : null,
          satuPerPerangkat: !!b.pengaturan?.satuPerPerangkat,
          bukaPada: b.pengaturan?.bukaPada && !Number.isNaN(Date.parse(b.pengaturan.bukaPada)) ? new Date(b.pengaturan.bukaPada).toISOString() : null,
          alihkan: alihkanSah(b.pengaturan?.alihkan),
        };
        if (b.pengaturan?.alihkan && !baru.alihkan) return NextResponse.json({ kode: "alihkan" }, { status: 400 });
        const g = await simpanPengaturan(m.f.id, baru, typeof b.slug === "string" ? b.slug : undefined);
        if (g) return NextResponse.json({ kode: g }, { status: 400 });
        return NextResponse.json({ ok: true });
      }
      case "arsip": await aturStatus(m.f.id, "arsip"); return NextResponse.json({ ok: true });
      case "pulihkan": await aturStatus(m.f.id, "aktif"); return NextResponse.json({ ok: true });
      case "hapus": return NextResponse.json({ ok: true, cara: await hapusForm(m.f.id) });
      case "duplikat": {
        const salin = { ...m.f.draf, judul: `${m.f.draf.judul} (copy)` };
        const f = await buatForm(m.u.id, salin);
        return NextResponse.json({ ok: true, id: f.id });
      }
    }
    return NextResponse.json({ kode: "aksi" }, { status: 400 });
  } catch (e) {
    const id = await catatCrash({ sumber: "server", rute: `/api/form/${params.id}`, galat: e, pengguna: m.u.id });
    return NextResponse.json({ kode: "server", id_permintaan: id }, { status: 500 });
  }
}
