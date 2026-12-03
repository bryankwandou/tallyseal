import { bahasaUi } from "@/lib/bahasa-ui";
import { PilihBahasa, PilihTema } from "@/components/Kendali";
import DemoRantai from "@/components/DemoRantai";
import { SLUG_SUS } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default function Beranda({ searchParams }: { searchParams: { lang?: string } }) {
  const b = bahasaUi(searchParams.lang);
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const langkah = [
    { j: t("Write your questions", "Tulis pertanyaan"), d: t("Short answers, multiple choice, rating scales, grids and sections. Or start from a ready SUS, I-CVI or Likert template.", "Isian singkat, pilihan ganda, skala, petak, dan bagian. Bisa juga mulai dari template SUS, I-CVI, atau Likert yang sudah jadi.") },
    { j: t("Share one link", "Bagikan satu tautan"), d: t("Respondents open it on their phone, answer, and press Submit. No account, no app to install.", "Responden membukanya di HP, menjawab, lalu menekan Kirim. Tanpa akun dan tanpa memasang aplikasi.") },
    { j: t("Answers are locked", "Jawaban terkunci"), d: t("Each answer gets a digital fingerprint and is linked to the one before it, so a quiet edit later would show up.", "Setiap jawaban diberi sidik jari digital dan dirangkai dengan jawaban sebelumnya, sehingga perubahan diam-diam akan ketahuan.") },
    { j: t("Show your examiner", "Tunjukkan ke penguji"), d: t("Send the check page. It recalculates everything in the open and says INTACT or BROKEN.", "Kirim halaman pemeriksaan. Halaman itu menghitung ulang semuanya secara terbuka dan menyatakan UTUH atau RUSAK.") },
  ];
  return (
    <div className="landing">
      <header className="bilah-atas">
        <a href="/" className="merek"><img src="/logo.svg" alt="" width={28} height={28} /> <span translate="no" className="notranslate">Tallyseal</span></a>
        <nav className="nav-dasbor sembunyi-hp" aria-label="Main"><a href="#cara">{t("How it works", "Cara kerja")}</a><a href="#bukti">{t("Checking", "Pemeriksaan")}</a><a href="#template">{t("Templates", "Template")}</a></nav>
        <div className="bilah-kanan">
          <PilihBahasa bahasa={b} />
          <PilihTema label={t("Switch light or dark theme", "Ganti tema terang atau gelap")} />
          <a className="tautan" href="/masuk">{t("Sign in", "Masuk")}</a>
          <a className="tombol-utama" href="/daftar">{t("Create account", "Buat akun")}</a>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="hero-teks">
            <p className="sapa">{t("For students and researchers", "Untuk mahasiswa dan peneliti")}</p>
            <h1>{t("Questionnaires people actually finish, with answers nobody can quietly change.", "Kuesioner yang enak diisi, dengan jawaban yang tidak bisa diubah diam-diam.")}</h1>
            <p className="hero-sub">{t("Make a form the way you already know, share the link, and collect answers. Every answer is sealed the moment it arrives, so your examiner can check the data for themselves.", "Buat formulir seperti biasa, bagikan tautannya, lalu kumpulkan jawaban. Setiap jawaban langsung disegel saat masuk, sehingga penguji bisa memeriksa sendiri keaslian datanya.")}</p>
            <div className="baris-tombol">
              <a className="tombol-utama besar" href={`/f/${SLUG_SUS}`}>{t("Fill in the SUS questionnaire", "Isi kuesioner SUS")}</a>
              <a className="tombol-kedua besar" href={`/v/${SLUG_SUS}`}>{t("Open the check page", "Buka halaman pemeriksaan")}</a>
            </div>
            <p className="catatan-hero redup kecil">{t("About 3 minutes. 10 statements, answered on a 1 to 5 scale.", "Sekitar 3 menit. 10 pernyataan, dijawab dengan skala 1 sampai 5.")}</p>
          </div>
          <div className="panggung-3d" aria-hidden="true">
            <div className="tumpuk-3d">
              <div className="lembar-3d l-belakang"><i /><i /><i /></div>
              <div className="lembar-3d l-tengah"><i /><i /><i /><i /></div>
              <div className="lembar-3d l-depan">
                <b className="judul-lembar" />
                <span className="baris-opsi"><em className="bulat" /><i /></span>
                <span className="baris-opsi"><em className="bulat penuh" /><i /></span>
                <span className="baris-opsi"><em className="bulat" /><i /></span>
                <span className="skala-mini">{[1, 2, 3, 4, 5].map((n) => <em key={n} className={n === 4 ? "pilih" : ""}>{n}</em>)}</span>
                <span className="segel-3d">
                  <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </div>
            </div>
          </div>
        </section>
        <section id="cara" className="bagian-landing">
          <h2>{t("How it works", "Cara kerja")}</h2>
          <ol className="langkah">
            {langkah.map((x, i) => <li key={i} style={{ ["--i" as string]: i }}><span className="nomor-langkah">{i + 1}</span><h3>{x.j}</h3><p>{x.d}</p></li>)}
          </ol>
        </section>
        <section id="bukti" className="bagian-landing dua-kolom">
          <div>
            <h2>{t("Try changing an answer", "Coba ubah satu jawaban")}</h2>
            <p className="redup">{t("Below are three sealed answers. Edit any of them and watch the seal break from that point on. The check page does the same calculation on your real data.", "Di samping ada tiga jawaban yang sudah disegel. Ubah salah satunya, lalu lihat segelnya putus mulai dari jawaban itu. Halaman pemeriksaan melakukan hitungan yang sama pada data asli Anda.")}</p>
            <ul className="daftar-cek">
              <li>{t("Each stored answer still matches its fingerprint.", "Setiap jawaban tersimpan masih cocok dengan sidik jarinya.")}</li>
              <li>{t("No answer is missing or moved in the sequence.", "Tidak ada jawaban yang hilang atau berpindah urutan.")}</li>
              <li>{t("A public copy of the fingerprints on Solana devnet agrees with the database.", "Salinan publik sidik jari di Solana devnet sama dengan basis data.")}</li>
              <li>{t("A respondent can confirm their own answer is still there.", "Responden dapat memastikan jawabannya sendiri masih ada.")}</li>
            </ul>
          </div>
          <div className="kartu">
            <DemoRantai bahasa={b} />
          </div>
        </section>
        <section id="template" className="bagian-landing">
          <h2>{t("Ready-made templates", "Template siap pakai")}</h2>
          <div className="grid-fitur">
            <div className="kartu"><h3>System Usability Scale</h3><p className="redup">{t("Ten statements on a 1 to 5 scale. The SUS score is calculated for you.", "Sepuluh pernyataan skala 1 sampai 5. Skor SUS dihitung otomatis.")}</p></div>
            <div className="kartu"><h3>I-CVI</h3><p className="redup">{t("Experts rate each item from 1 to 4; the item index and average are shown per item.", "Pakar menilai setiap butir dari 1 sampai 4; indeks butir dan reratanya tampil per butir.")}</p></div>
            <div className="kartu"><h3>{t("Likert grid", "Petak Likert")}</h3><p className="redup">{t("Agreement statements in one grid, with averages per group.", "Pernyataan setuju dalam satu petak, dengan rerata per kelompok.")}</p></div>
            <div className="kartu"><h3>{t("Excel-ready export", "Ekspor siap Excel")}</h3><p className="redup">{t("Download CSV or JSON for your thesis appendix, with the seal of every answer included.", "Unduh CSV atau JSON untuk lampiran skripsi, lengkap dengan segel setiap jawaban.")}</p></div>
          </div>
        </section>
        <section className="bagian-landing ajakan">
          <h2>{t("Start from a template and share it today.", "Mulai dari template dan bagikan hari ini.")}</h2>
          <div className="baris-tombol"><a className="tombol-utama besar" href="/daftar">{t("Create a free account", "Buat akun gratis")}</a><a className="tombol-kedua besar" href="/masuk">{t("Sign in", "Masuk")}</a></div>
        </section>
      </main>
      <footer className="kaki">
        <span translate="no" className="notranslate">Tallyseal</span>
        <span className="redup kecil">{t("Seals use Solana devnet only. No real money is involved.", "Segel hanya memakai Solana devnet. Tidak melibatkan uang sungguhan.")}</span>
        <a className="kecil" href="https://github.com/bryankwandou/tallyseal">GitHub</a>
      </footer>
    </div>
  );
}
