import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { bahasaUi } from "@/lib/bahasa-ui";
import { formMilik } from "@/lib/milik";
import SalinTeks from "@/components/SalinTeks";

export const dynamic = "force-dynamic";

export default async function Bagikan({ params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) notFound();
  const b = bahasaUi();
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const h = headers();
  const asal = `${h.get("x-forwarded-proto") || "https"}://${h.get("x-forwarded-host") || h.get("host")}`;
  const url = `${asal}/f/${m.f.slug}`;
  const judul = m.f.draf.judul || "Form";
  if (!m.f.versi_terbit) {
    return (
      <div className="lebar-isi sempit-editor">
        <section className="kartu">
          <h2 className="judul-kartu">{t("Not published yet", "Belum diterbitkan")}</h2>
          <p className="redup">{t("Publish the form from the Questions tab first. The link, QR code and embed code appear here after that.", "Terbitkan formulir dari tab Pertanyaan terlebih dahulu. Tautan, kode QR, dan kode sematan akan muncul di sini setelahnya.")}</p>
          <a className="tombol-utama" href={`/dasbor/f/${m.f.id}/edit`}>{t("Go to Questions", "Ke Pertanyaan")}</a>
        </section>
      </div>
    );
  }
  const svg = await QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#1d1a17", light: "#ffffff" } });
  const png = await QRCode.toDataURL(url, { margin: 2, width: 720, errorCorrectionLevel: "M" });
  const sematan = `<iframe src="${url}?sematan=1" width="100%" height="900" style="border:0" title="${judul.replace(/"/g, "&quot;")}" loading="lazy"></iframe>`;
  const pesan = `${judul}\n${url}`;
  return (
    <div className="lebar-isi sempit-editor">
      <section className="kartu">
        <h2 className="judul-kartu">{t("Link", "Tautan")}</h2>
        <SalinTeks teks={url} label={t("Copy link", "Salin tautan")} tersalin={t("Copied", "Tersalin")} />
        <div className="baris-tombol bagikan-ke">
          <a className="tombol-kedua" href={`https://wa.me/?text=${encodeURIComponent(pesan)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a className="tombol-kedua" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(judul)}`} target="_blank" rel="noopener noreferrer">Telegram</a>
          <a className="tombol-kedua" href={`mailto:?subject=${encodeURIComponent(judul)}&body=${encodeURIComponent(pesan)}`}>Email</a>
          <a className="tombol-kedua" href={`https://x.com/intent/post?text=${encodeURIComponent(pesan)}`} target="_blank" rel="noopener noreferrer">X</a>
        </div>
      </section>
      <section className="kartu baris-qr">
        <div className="kotak-qr" role="img" aria-label={t("QR code for the form link", "Kode QR untuk tautan formulir")} dangerouslySetInnerHTML={{ __html: svg }} />
        <div>
          <h2 className="judul-kartu">{t("QR code", "Kode QR")}</h2>
          <p className="redup">{t("Print it on a poster or put it on your last presentation slide. Phones open the form straight from the camera.", "Cetak di poster atau taruh di slide presentasi terakhir. HP langsung membuka formulir dari kamera.")}</p>
          <a className="tombol-kedua" href={png} download={`${m.f.slug}-qr.png`}>{t("Download PNG", "Unduh PNG")}</a>
        </div>
      </section>
      <section className="kartu">
        <h2 className="judul-kartu">{t("Embed on a website", "Sematkan di situs web")}</h2>
        <p className="redup kecil">{t("Paste this into a blog post, Notion page or course site. The embedded form hides the top controls.", "Tempel di artikel blog, halaman Notion, atau situs kuliah. Formulir yang disematkan menyembunyikan kontrol di bagian atas.")}</p>
        <SalinTeks teks={sematan} label={t("Copy embed code", "Salin kode sematan")} tersalin={t("Copied", "Tersalin")} kode />
      </section>
    </div>
  );
}
