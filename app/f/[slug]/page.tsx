import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { PilihBahasa, PilihTema } from "@/components/Kendali";
import Formulir from "@/components/Formulir";
import { alasanTutup, alihkanSah, formBySlug, versiForm } from "@/lib/form";
import { kamus } from "@/lib/i18n";
import { SLUG_SUS } from "@/lib/seed";
import { semuaItem, type Jawaban } from "@/lib/skema";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const f = await formBySlug(params.slug).catch(() => null);
  const v = f?.versi_terbit ? await versiForm(f.id, f.versi_terbit).catch(() => null) : null;
  // Pratinjau tautan (WhatsApp dan sejenisnya) memakai deskripsi formulir itu sendiri, bukan deskripsi produk.
  const ringkas = (v?.skema.deskripsi || "").split("\n").map((s) => s.trim()).find(Boolean) || v?.skema.judul || "Form";
  return { title: v?.skema.judul || "Form", description: ringkas.slice(0, 200), robots: { index: false } };
}

export default async function HalamanForm({ params, searchParams }: { params: { slug: string }; searchParams: Record<string, string | undefined> }) {
  const f = await formBySlug(params.slug);
  if (!f) notFound();
  const v = f.versi_terbit ? await versiForm(f.id, f.versi_terbit) : null;
  const tutup = await alasanTutup(f);
  const kuki = cookies().get("ts_lang")?.value;
  const bahasa = (searchParams.lang === "en" || searchParams.lang === "id" ? searchParams.lang : kuki === "en" || kuki === "id" ? kuki : v?.skema.bahasa || "en") as "en" | "id";
  const sematan = searchParams.sematan === "1";
  const kendali = sematan ? null : (
    <div className="kendali-form">
      <PilihBahasa bahasa={bahasa} />
      <PilihTema label={bahasa === "id" ? "Ganti tema terang atau gelap" : "Switch light or dark theme"} />
    </div>
  );
  if (!v || tutup) {
    const k = kamus(bahasa);
    return (
      <div className="halaman-form" style={{ ["--tema" as string]: v?.skema.tema?.warna || "#1f5f8b" }}>
        {kendali}
        <div className="kolom-form">
          <section className="kartu kartu-judul">
            <h1>{v?.skema.judul || "Form"}</h1>
            <p>{k.tutup[(tutup || "belum_terbit") as keyof typeof k.tutup]}</p>
          </section>
        </div>
      </div>
    );
  }
  // Tautan isian otomatis: ?isi.<idPertanyaan>=nilai
  const isiAwal: Jawaban = {};
  const items = semuaItem(v.skema);
  for (const [kunci, nilai] of Object.entries(searchParams)) {
    if (!kunci.startsWith("isi.") || nilai === undefined) continue;
    const it = items.find((x) => x.id === kunci.slice(4));
    if (!it) continue;
    if (it.jenis === "skala" || it.jenis === "angka") { const n = Number(nilai); if (Number.isFinite(n)) isiAwal[it.id] = n; }
    else if (it.jenis === "centang" || it.jenis === "peringkat") isiAwal[it.id] = nilai.split(",");
    else isiAwal[it.id] = nilai.slice(0, 500);
  }
  return (
    <main lang={bahasa} className="bungkus-form">
      {kendali}
      <Formulir skema={v.skema} slug={f.slug} bahasa={bahasa} uji={searchParams.uji === "1"} isiAwal={Object.keys(isiAwal).length ? isiAwal : undefined} hashSkema={v.hash_skema} tanpaJangkar={f.slug === SLUG_SUS} alihkan={sematan ? null : alihkanSah(f.pengaturan?.alihkan)} />
    </main>
  );
}
