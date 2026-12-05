import { notFound } from "next/navigation";
import { bahasaUi } from "@/lib/bahasa-ui";
import { formMilik } from "@/lib/milik";
import TabForm from "@/components/TabForm";

export const dynamic = "force-dynamic";

export default async function TataForm({ children, params }: { children: React.ReactNode; params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) notFound();
  const b = bahasaUi();
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const tab = [
    { href: `/dasbor/f/${m.f.id}/edit`, label: t("Questions", "Pertanyaan") },
    { href: `/dasbor/f/${m.f.id}/tanggapan`, label: t("Responses", "Tanggapan") },
    { href: `/dasbor/f/${m.f.id}/bagikan`, label: t("Share", "Bagikan") },
    { href: `/dasbor/f/${m.f.id}/pengaturan`, label: t("Settings", "Pengaturan") },
    { href: `/dasbor/f/${m.f.id}/verifikasi`, label: t("Verification", "Verifikasi") },
  ];
  return (
    <div>
      <div className="kepala-form">
        <div>
          <a href="/dasbor" className="redup kecil">{t("All forms", "Semua formulir")}</a>
          <h1 className="judul-halaman">{m.f.draf.judul || t("Untitled form", "Formulir tanpa judul")}</h1>
        </div>
        <div className="baris-tombol">
          {m.f.versi_terbit ? <a className="tombol-kedua" href={`/f/${m.f.slug}`} target="_blank" rel="noopener">{t("Open form", "Buka formulir")}</a> : null}
          <a className="tombol-kedua" href={`/v/${m.f.slug}`} target="_blank" rel="noopener">{t("Public verification", "Verifikasi publik")}</a>
        </div>
      </div>
      <TabForm tab={tab} />
      <div className="isi-tab">{children}</div>
    </div>
  );
}
