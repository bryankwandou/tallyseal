import { notFound } from "next/navigation";
import { bahasaUi } from "@/lib/bahasa-ui";
import { laporanVerifikasi } from "@/lib/verifikasi";
import TampilVerifikasi from "@/components/TampilVerifikasi";
import { PilihBahasa, PilihTema } from "@/components/Kendali";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata = { title: "Verification" };

export default async function Verifikasi({ params, searchParams }: { params: { slug: string }; searchParams: { id?: string; hash?: string; lang?: string } }) {
  const r = await laporanVerifikasi(params.slug, { onchain: true, id: searchParams.id?.slice(0, 80), hash: searchParams.hash?.replace(/[^0-9a-fA-F]/g, "").slice(0, 64) });
  if (!r) notFound();
  const b = bahasaUi(searchParams.lang);
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const api = `/api/f/${params.slug}/verifikasi?onchain=1${searchParams.id ? `&id=${encodeURIComponent(searchParams.id)}&hash=${encodeURIComponent(searchParams.hash || "")}` : ""}`;
  return (
    <main className="halaman-publik">
      <header className="bilah-atas tipis">
        <a href="/" className="merek"><img src="/logo.svg" alt="" width={26} height={26} /> <span translate="no" className="notranslate">Tallyseal</span></a>
        <div className="bilah-kanan">
          <PilihBahasa bahasa={b} />
          <PilihTema label={t("Switch light or dark theme", "Ganti tema terang atau gelap")} />
        </div>
      </header>
      <div className="lebar-isi sempit">
        <p className="redup kecil">{t("Public verification", "Verifikasi publik")}</p>
        <h1 className="judul-halaman">{r.formulir.judul}</h1>
        <TampilVerifikasi r={r} bahasa={b} apiUrl={api} />
      </div>
    </main>
  );
}
