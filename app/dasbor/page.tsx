import { penggunaSaatIni, tokenCsrf } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";
import { daftarForm, PENGATURAN_AWAL } from "@/lib/form";
import { klaimFormSus, pastikanFormSus } from "@/lib/seed";
import BuatForm from "@/components/BuatForm";

export const dynamic = "force-dynamic";

export default async function Beranda({ searchParams }: { searchParams: { q?: string; urut?: string; status?: string } }) {
  const u = (await penggunaSaatIni())!;
  if (u.peran === "super") await pastikanFormSus(u.id);
  await klaimFormSus(u);
  const b = bahasaUi();
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const q = (searchParams.q || "").toLowerCase().trim();
  let daftar = await daftarForm(u.id);
  const terbuka = (f: (typeof daftar)[number]) => f.status !== "arsip" && !!f.versi_terbit && { ...PENGATURAN_AWAL, ...f.pengaturan }.menerima;
  const ringkas = { form: daftar.filter((f) => f.status !== "arsip").length, buka: daftar.filter(terbuka).length, tanggapan: daftar.reduce((a, f) => a + f.jumlah, 0) };
  const jam = Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Makassar" }));
  const salam = jam < 11 ? t("Good morning", "Selamat pagi") : jam < 15 ? t("Good afternoon", "Selamat siang") : jam < 19 ? t("Good afternoon", "Selamat sore") : t("Good evening", "Selamat malam");
  const nama = (u.nama || "").trim().split(/\s+/)[0];
  if (q) daftar = daftar.filter((f) => (f.judul || "").toLowerCase().includes(q) || f.slug.includes(q));
  const st = searchParams.status || "aktif";
  daftar = daftar.filter((f) => (st === "arsip" ? f.status === "arsip" : st === "semua" ? true : f.status !== "arsip"));
  if (searchParams.urut === "judul") daftar.sort((a, c) => (a.judul || "").localeCompare(c.judul || ""));
  if (searchParams.urut === "jumlah") daftar.sort((a, c) => c.jumlah - a.jumlah);
  const template = [
    { id: "kosong", nama: t("Blank form", "Formulir kosong"), ket: t("Start from one question.", "Mulai dari satu pertanyaan.") },
    { id: "sus", nama: "System Usability Scale", ket: t("The standard 10 items, scored 0 to 100.", "10 butir standar, skor 0 sampai 100.") },
    { id: "umpan", nama: t("Customer feedback", "Umpan balik pelanggan"), ket: t("Recommendation score, satisfaction, open comments.", "Skor rekomendasi, kepuasan, komentar terbuka.") },
    { id: "daftar", nama: t("Event registration", "Pendaftaran acara"), ket: t("Name, email, session choice, dietary needs.", "Nama, email, pilihan sesi, kebutuhan makanan.") },
    { id: "evaluasi", nama: t("Course evaluation", "Evaluasi perkuliahan"), ket: t("Agreement grid plus an overall rating.", "Petak persetujuan dan penilaian keseluruhan.") },
    { id: "icvi", nama: t("Expert validation (I-CVI)", "Validasi pakar (I-CVI)"), ket: t("Items rated 1 to 4, I-CVI per item.", "Butir dinilai 1 sampai 4, I-CVI per butir.") },
    { id: "likert", nama: t("Likert scale", "Skala Likert"), ket: t("Grid of agreement statements.", "Petak pernyataan setuju/tidak.") },
  ];
  return (
    <div className="lebar-isi">
      <section className="sapa-dasbor">
        <h1 className="judul-halaman">{salam}{nama ? `, ${nama}` : ""}.</h1>
        <p className="redup">{ringkas.tanggapan ? t(`Your forms have collected ${ringkas.tanggapan} responses so far. Every one of them is sealed.`, `Formulir Anda sudah mengumpulkan ${ringkas.tanggapan} tanggapan. Semuanya sudah disegel.`) : t("Pick a template below, share the link, and the first sealed response will show up here.", "Pilih template di bawah, bagikan tautannya, dan tanggapan bersegel pertama akan muncul di sini.")}</p>
        <div className="ringkas-dasbor">
          <div><b className="tnum">{ringkas.form}</b><span>{t("active forms", "formulir aktif")}</span></div>
          <div><b className="tnum">{ringkas.buka}</b><span>{t("accepting responses", "menerima tanggapan")}</span></div>
          <div><b className="tnum">{ringkas.tanggapan}</b><span>{t("real responses", "tanggapan asli")}</span></div>
        </div>
      </section>
      <section className="bagian-dasbor">
        <h2>{t("Start a new form", "Mulai formulir baru")}</h2>
        <BuatForm csrf={tokenCsrf()} template={template} bahasa={b} />
      </section>
      <section className="bagian-dasbor">
        <div className="kepala-daftar">
          <h2>{t("Your forms", "Formulir Anda")}</h2>
          <form className="saring" role="search">
            <input name="q" defaultValue={searchParams.q || ""} placeholder={t("Search forms", "Cari formulir")} aria-label={t("Search forms", "Cari formulir")} />
            <select name="urut" defaultValue={searchParams.urut || "diubah"} aria-label={t("Sort", "Urutkan")}>
              <option value="diubah">{t("Last edited", "Terakhir diubah")}</option>
              <option value="judul">{t("Title", "Judul")}</option>
              <option value="jumlah">{t("Responses", "Tanggapan")}</option>
            </select>
            <select name="status" defaultValue={st} aria-label="Status">
              <option value="aktif">{t("Active", "Aktif")}</option>
              <option value="arsip">{t("Archived", "Diarsipkan")}</option>
              <option value="semua">{t("All", "Semua")}</option>
            </select>
            <button className="tombol-kedua">{t("Apply", "Terapkan")}</button>
          </form>
        </div>
        {daftar.length === 0 ? <p className="redup">{t("No forms here yet.", "Belum ada formulir di sini.")}</p> : (
          <div className="tabel-gulir">
            <table className="tabel-data">
              <thead><tr><th>{t("Form", "Formulir")}</th><th>Status</th><th className="kanan">{t("Responses", "Tanggapan")}</th><th>{t("Last edited", "Terakhir diubah")}</th><th /></tr></thead>
              <tbody>
                {daftar.map((f) => (
                  <tr key={f.id}>
                    <td><a href={`/dasbor/f/${f.id}/tanggapan`} className="tautan-baris">{f.judul || t("Untitled form", "Formulir tanpa judul")}</a><div className="redup kecil mono">/f/{f.slug}</div></td>
                    <td>{f.status === "arsip" ? t("Archived", "Diarsipkan") : !f.versi_terbit ? t("Draft", "Draf") : terbuka(f) ? t("Accepting responses", "Menerima tanggapan") : t("Closed", "Ditutup")}</td>
                    <td className="kanan tnum">{f.jumlah}</td>
                    <td className="redup kecil">{new Date(f.diubah).toLocaleString(b === "id" ? "id-ID" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Makassar" })}</td>
                    <td className="kanan"><a href={`/dasbor/f/${f.id}/edit`}>{t("Edit", "Sunting")}</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
