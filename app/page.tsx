import { bahasaUi } from "@/lib/bahasa-ui";
import { PilihBahasa, PilihTema } from "@/components/Kendali";
import Gerak from "@/components/landing/Gerak";
import VideoPanduan from "@/components/landing/VideoPanduan";
import RantaiSegel from "@/components/landing/RantaiSegel";

const REPO = "https://github.com/bryankwandou/tallyseal";

export default function Beranda({ searchParams }: { searchParams: { lang?: string } }) {
  const b = bahasaUi(searchParams.lang);
  const t = (en: string, id: string) => (b === "id" ? id : en);

  const langkah = [
    { j: t("Write your questions", "Tulis pertanyaan"), d: t("Pick a template or start blank. Sixteen question types, sections, skip logic and scoring are all in one editor that saves as you type.", "Pilih template atau mulai dari kosong. Enam belas jenis pertanyaan, bagian, logika lompat, dan skor ada dalam satu editor yang menyimpan otomatis.") },
    { j: t("Share one link", "Bagikan satu tautan"), d: t("Send it on WhatsApp, print the QR code, or embed the form on your site. Respondents need no account and no app.", "Kirim lewat WhatsApp, cetak kode QR, atau sematkan formulir di situs Anda. Responden tidak perlu akun maupun aplikasi.") },
    { j: t("Collect clean answers", "Kumpulkan jawaban rapi"), d: t("Every answer is locked the moment it arrives. Summaries, charts and scores update on their own.", "Setiap jawaban dikunci saat masuk. Ringkasan, grafik, dan skor diperbarui sendiri.") },
    { j: t("Hand over the data", "Serahkan datanya"), d: t("Download CSV or JSON for your report, and send the public check page to anyone who needs to trust the numbers.", "Unduh CSV atau JSON untuk laporan, lalu kirim halaman pemeriksaan publik kepada siapa pun yang perlu memercayai angkanya.") },
  ];

  const layar = [
    { src: "/layar/editor.png", j: t("Editor", "Editor"), d: t("Questions, sections and skip logic on one page. Changes save as you type.", "Pertanyaan, bagian, dan logika lompat dalam satu halaman. Perubahan tersimpan saat mengetik.") },
    { src: "/layar/formulir.png", j: t("What respondents see", "Yang dilihat responden"), d: t("A calm, readable form that works on any phone, in light or dark mode.", "Formulir tenang dan mudah dibaca di HP mana pun, mode terang atau gelap.") },
    { src: "/layar/ringkasan.png", j: t("Responses", "Tanggapan"), d: t("Summary charts, one-by-one view and a full table, with scores calculated for you.", "Grafik ringkasan, tampilan satu per satu, dan tabel lengkap, dengan skor yang dihitung otomatis.") },
    { src: "/layar/bagikan.png", j: t("Share", "Bagikan"), d: t("Copy the link, download a QR code, or paste the embed code.", "Salin tautan, unduh kode QR, atau tempel kode sematan.") },
  ];

  const fitur = [
    { j: t("16 question types", "16 jenis pertanyaan"), d: t("Short answer, paragraph, multiple choice, checkboxes, dropdown, linear scale, star rating, ranking, two kinds of grid, date, time, number, email, phone and website link.", "Jawaban singkat, paragraf, pilihan ganda, kotak centang, dropdown, skala linear, rating bintang, peringkat, dua jenis petak, tanggal, waktu, angka, email, telepon, dan tautan situs.") },    { j: t("Sections and skip logic", "Bagian dan logika lompat"), d: t("Send people to a different section based on an answer, or end the form early.", "Arahkan responden ke bagian lain berdasarkan jawabannya, atau akhiri formulir lebih awal.") },
    { j: t("Validation", "Validasi"), d: t("Required fields, length limits, number ranges, patterns, and a minimum or maximum number of ticks.", "Isian wajib, batas panjang, rentang angka, pola, serta jumlah centang minimal atau maksimal.") },
    { j: t("Scoring built in", "Skor bawaan"), d: t("Reverse-scored items, totals, subscales and agreement shares. SUS, I-CVI and Net Promoter Score work out of the box.", "Butir terbalik, total, subskala, dan proporsi persetujuan. SUS, I-CVI, dan Net Promoter Score langsung jalan.") },
    { j: t("Schedules and limits", "Jadwal dan batas"), d: t("Open and close on set dates, stop after a number of responses, allow one response per device, and send people to your own page afterwards.", "Buka dan tutup pada tanggal tertentu, berhenti setelah sejumlah tanggapan, satu tanggapan per perangkat, lalu arahkan responden ke halaman Anda sendiri.") },
    { j: t("Pre-filled links", "Tautan isian otomatis"), d: t("Build a link that opens the form with some answers already entered.", "Buat tautan yang membuka formulir dengan sebagian jawaban sudah terisi.") },
    { j: t("Share anywhere", "Bagikan ke mana saja"), d: t("Link, QR code, embed code, and one-tap sharing to WhatsApp, Telegram, email and X.", "Tautan, kode QR, kode sematan, dan bagikan sekali ketuk ke WhatsApp, Telegram, email, dan X.") },
    { j: t("Versions you can trust", "Versi yang bisa dipercaya"), d: t("Fixing a typo publishes a new version. Each answer remembers which version it was given against.", "Membetulkan salah ketik menerbitkan versi baru. Setiap jawaban mengingat versi yang dijawabnya.") },
    { j: t("Export", "Ekspor"), d: t("CSV that opens in Excel or SPSS, and JSON for scripts. Both carry a checksum.", "CSV yang terbuka di Excel atau SPSS, dan JSON untuk skrip. Keduanya disertai checksum.") },
    { j: t("Any language, any theme", "Bahasa dan tema apa pun"), d: t("English and Indonesian built in, 200+ more through translation, plus light and dark mode for you and your respondents.", "Bahasa Inggris dan Indonesia bawaan, 200+ lainnya lewat terjemahan, serta mode terang dan gelap untuk Anda dan responden.") },
    { j: t("Consent screen", "Layar persetujuan"), d: t("Ask for informed consent before the first question, as most ethics boards require.", "Minta persetujuan sebelum pertanyaan pertama, seperti yang diminta sebagian besar komisi etik.") },
    { j: t("No ads, no tracking", "Tanpa iklan, tanpa pelacakan"), d: t("Nothing is shown to your respondents except your questions. No ad scripts, no upsell banners.", "Responden hanya melihat pertanyaan Anda. Tanpa skrip iklan, tanpa spanduk penawaran.") },
  ];

  const template = [
    ["System Usability Scale", t("The standard 10 items, scored 0 to 100.", "10 butir standar, skor 0 sampai 100.")],
    [t("Customer feedback", "Umpan balik pelanggan"), t("Recommendation score, satisfaction, open comments.", "Skor rekomendasi, kepuasan, komentar terbuka.")],
    [t("Event registration", "Pendaftaran acara"), t("Name, email, session choice, dietary needs.", "Nama, email, pilihan sesi, kebutuhan makanan.")],
    [t("Course evaluation", "Evaluasi perkuliahan"), t("Agreement grid plus an overall rating.", "Petak persetujuan dan penilaian keseluruhan.")],
    [t("Expert validation (I-CVI)", "Validasi pakar (I-CVI)"), t("Items rated 1 to 4, I-CVI per item.", "Butir dinilai 1 sampai 4, I-CVI per butir.")],
    [t("Likert grid", "Petak Likert"), t("Agreement statements in one grid, with averages.", "Pernyataan setuju dalam satu petak, dengan rerata.")],
  ];

  const banding: [string, string, string][] = [
    [t("Respondents need an account", "Responden perlu akun"), t("Sometimes", "Kadang"), t("Never", "Tidak pernah")],
    [t("Ads or upgrade banners shown to respondents", "Iklan atau spanduk upgrade tampil ke responden"), t("On some free plans", "Di sebagian paket gratis"), t("None", "Tidak ada")],
    [t("Owner can change an answer later without a trace", "Pemilik bisa mengubah jawaban tanpa jejak"), t("Yes, in the spreadsheet", "Bisa, lewat spreadsheet"), t("No. Any change shows up", "Tidak. Setiap ubahan ketahuan")],
    [t("Someone else can check the data on their own", "Orang lain bisa memeriksa data sendiri"), t("No", "Tidak"), t("Yes, on a public check page", "Bisa, lewat halaman pemeriksaan publik")],
    [t("Respondent gets a receipt", "Responden mendapat bukti"), t("Sometimes an email copy", "Kadang salinan email"), t("Yes, a code they can look up", "Ya, kode yang bisa dicek")],
    [t("SUS and I-CVI scores", "Skor SUS dan I-CVI"), t("Calculate them yourself", "Dihitung sendiri"), t("Calculated for you", "Dihitung otomatis")],
  ];

  const bukti = [
    { n: "100", j: t("Lighthouse accessibility", "Aksesibilitas Lighthouse"), d: t("Landing page and form, light and dark.", "Halaman depan dan formulir, terang dan gelap."), href: `${REPO}/tree/main/docs/bukti` },
    { n: "3", j: t("Browser engines tested", "Mesin browser diuji"), d: t("Chromium, Firefox and WebKit, desktop and phone sizes.", "Chromium, Firefox, dan WebKit, ukuran desktop dan HP."), href: `${REPO}/blob/main/docs/uji_landing.py` },
    { n: "11/11", j: t("Access checks passed", "Uji hak akses lulus"), d: t("A second account cannot read, edit, export or delete your form.", "Akun lain tidak bisa membaca, mengubah, mengekspor, atau menghapus formulir Anda."), href: `${REPO}/blob/main/scripts/uji-akses-lintas-akun.mjs` },
    { n: "0", j: t("Ways to edit a stored answer", "Cara mengubah jawaban tersimpan"), d: t("The database refuses UPDATE, DELETE and TRUNCATE on answers.", "Basis data menolak UPDATE, DELETE, dan TRUNCATE pada jawaban."), href: `${REPO}/blob/main/lib/db.ts` },
  ];

  const tanya = [
    { q: t("Is it really free?", "Benarkah gratis?"), a: t("Yes. There is no paid plan, no response cap beyond the limits you set yourself, and no ads. The code is public on GitHub.", "Ya. Tidak ada paket berbayar, tidak ada batas tanggapan selain batas yang Anda atur sendiri, dan tidak ada iklan. Kodenya terbuka di GitHub.") },
    { q: t("Do my respondents need to sign up?", "Apakah responden perlu mendaftar?"), a: t("No. They open the link, answer and press Submit. Only you need an account, to build forms and read the answers.", "Tidak. Mereka membuka tautan, menjawab, lalu menekan Kirim. Hanya Anda yang perlu akun, untuk membuat formulir dan membaca jawaban.") },
    { q: t("What does \"locked\" mean in practice?", "Apa maksud \"dikunci\" dalam praktiknya?"), a: t("Each answer is stored with a short code computed from its content and from the answer before it. Changing or removing any answer later breaks the codes after it, and the public check page shows exactly where. A copy of the codes also goes to Solana devnet, a public test network, so the check does not rely on our database alone. No wallet or real money is involved.", "Setiap jawaban disimpan bersama kode pendek yang dihitung dari isinya dan dari jawaban sebelumnya. Jika satu jawaban diubah atau dihapus, kode sesudahnya tidak cocok lagi, dan halaman pemeriksaan publik menunjukkan letaknya. Salinan kode juga dikirim ke Solana devnet, jaringan uji publik, sehingga pemeriksaan tidak hanya bergantung pada basis data kami. Tidak perlu dompet dan tidak ada uang sungguhan.") },
    { q: t("Can I test my form before sharing it?", "Bisakah saya menguji formulir sebelum dibagikan?"), a: t("Yes. Use Preview in the editor. Answers sent from a test link are kept apart from real ones and left out of the counts and exports.", "Bisa. Pakai Pratinjau di editor. Jawaban dari tautan uji dipisahkan dari jawaban asli dan tidak ikut dihitung maupun diekspor.") },
    { q: t("Can I delete a form or my account?", "Bisakah saya menghapus formulir atau akun?"), a: t("Yes, both. A deleted form's link stops working at once. Locked answers cannot be erased from the record, so they are detached and hidden instead.", "Bisa, keduanya. Tautan formulir yang dihapus langsung berhenti bekerja. Jawaban yang sudah dikunci tidak bisa dihapus dari catatan, jadi jawaban itu dilepas dan disembunyikan.") },
    { q: t("What do you store about respondents?", "Apa yang disimpan tentang responden?"), a: t("Their answers, the time, a scrambled network address and device marker used only to limit repeat submissions, and the browser name. No name or email unless your form asks for it.", "Jawaban, waktu, alamat jaringan dan penanda perangkat yang sudah diacak untuk membatasi kiriman berulang, serta nama browser. Tidak ada nama atau email kecuali formulir Anda menanyakannya.") },
  ];

  return (
    <div className="landing">
      <Gerak />
      <header className="bilah-atas">
        <a href="/" className="merek"><img src="/logo.svg" alt="" width={28} height={28} /> <span translate="no" className="notranslate">Tallyseal</span></a>
        <nav className="nav-dasbor sembunyi-hp" aria-label="Main"><a href="#fitur">{t("Features", "Fitur")}</a><a href="#cara">{t("How it works", "Cara kerja")}</a><a href="#template">{t("Templates", "Template")}</a><a href="#tanya">FAQ</a></nav>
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
            <p className="sapa">{t("Free form builder. No ads.", "Pembuat formulir gratis. Tanpa iklan.")}</p>
            <h1>{t("Forms and questionnaires people actually finish, with answers nobody can quietly change.", "Formulir dan kuesioner yang enak diisi, dengan jawaban yang tidak bisa diubah diam-diam.")}</h1>
            <p className="hero-sub">{t("Everything you expect from a form builder: question types, skip logic, scoring, schedules, QR codes and exports. Every answer is locked when it arrives, so anyone can check your data later.", "Semua yang Anda harapkan dari pembuat formulir: jenis pertanyaan, logika lompat, skor, jadwal, kode QR, dan ekspor. Setiap jawaban dikunci saat masuk, sehingga siapa pun bisa memeriksa data Anda nanti.")}</p>
            <div className="baris-tombol">
              <a className="tombol-utama besar" href="/daftar">{t("Create a form", "Buat formulir")}</a>
              <a className="tombol-kedua besar" href="#video">{t("Watch the 1-minute tour", "Tonton tur 1 menit")}</a>
            </div>
            <p className="catatan-hero redup kecil">{t("Free account, no card. Your respondents never need one.", "Akun gratis, tanpa kartu. Responden tidak perlu akun.")}</p>
          </div>
          <div className="panggung-3d" aria-hidden="true">
            <div className="miring-3d">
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
          </div>
        </section>

        <section className="pita-fakta" aria-label={t("At a glance", "Sekilas")} data-rv>
          <div><b>0</b><span>{t("ads, ever", "iklan, selamanya")}</span></div>
          <div><b>16</b><span>{t("question types", "jenis pertanyaan")}</span></div>
          <div><b>7</b><span>{t("ready templates", "template siap pakai")}</span></div>
          <div><b>200+</b><span>{t("languages", "bahasa")}</span></div>
        </section>

        <section id="produk" className="bagian-landing">
          <p className="label-landing" data-rv>{t("The product", "Produknya")}</p>
          <h2 data-rv>{t("Four screens do all the work.", "Empat layar mengerjakan semuanya.")}</h2>
          <div className="galeri-layar">
            {layar.map((x, i) => (
              <figure key={x.src} className="layar" data-rv style={{ ["--i" as string]: i }}>
                <div className="bingkai-layar"><img src={x.src} alt={x.j} width={1280} height={800} loading="lazy" /></div>
                <figcaption><b>{x.j}</b> <span className="redup">{x.d}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="fitur" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Features", "Fitur")}</p>
          <h2 data-rv>{t("What you would look for in Google Forms, Microsoft Forms, Tally or Typeform, in one free tool.", "Yang biasa dicari di Google Forms, Microsoft Forms, Tally, atau Typeform, dalam satu alat gratis.")}</h2>
          <div className="grid-fitur-rapat">
            {fitur.map((x, i) => (
              <div key={x.j} className="sel-fitur" data-rv style={{ ["--i" as string]: i % 3 }}>
                <h3>{x.j}</h3><p className="redup">{x.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="cara" className="bagian-landing">
          <p className="label-landing" data-rv>{t("How it works", "Cara kerja")}</p>
          <h2 data-rv>{t("From blank page to clean data in four steps.", "Dari halaman kosong ke data rapi dalam empat langkah.")}</h2>
          <ol className="langkah">
            {langkah.map((x, i) => <li key={i} data-rv style={{ ["--i" as string]: i }}><span className="nomor-langkah">{i + 1}</span><h3>{x.j}</h3><p>{x.d}</p></li>)}
          </ol>
        </section>

        <section id="segel" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Locking", "Penguncian")}</p>
          <h2 data-rv>{t("Try changing an answer after the fact.", "Coba ubah jawaban setelah tersimpan.")}</h2>
          <div className="rantai-segel-bungkus" data-rv>
            <RantaiSegel b={b} />
          </div>
        </section>

        <section id="video" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Tour", "Tur")}</p>
          <h2 data-rv>{t("Watch a form go from template to first response.", "Lihat formulir dari template sampai tanggapan pertama.")}</h2>
          <div className="bingkai-video" data-rv>
            <VideoPanduan label={t("Play the tour (about a minute)", "Putar tur (sekitar semenit)")} gagal={t("Your browser cannot play this video.", "Browser Anda tidak dapat memutar video ini.")} unduh={t("Download it", "Unduh videonya")} />
          </div>
          <p className="redup kecil">{t("Recorded on the live site with a fresh account: sign up, pick a template, publish, answer on a phone-sized screen, read the summary, share.", "Direkam di situs langsung dengan akun baru: daftar, pilih template, terbitkan, isi di layar seukuran HP, baca ringkasan, bagikan.")}</p>
        </section>

        <section id="template" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Templates", "Template")}</p>
          <h2 data-rv>{t("Start from something that already works.", "Mulai dari yang sudah terbukti.")}</h2>
          <div className="grid-fitur">
            {template.map(([j, d]) => <div key={j} className="kartu kartu-angkat miring-kursor" data-rv><h3>{j}</h3><p className="redup">{d}</p></div>)}
          </div>
        </section>

        <section id="banding" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Compared", "Perbandingan")}</p>
          <h2 data-rv>{t("What changes compared with a typical online form.", "Apa bedanya dengan formulir online pada umumnya.")}</h2>
          <div className="tabel-gulir" data-rv>
            <table className="tabel-banding">
              <thead><tr><th scope="col"><span className="sr">{t("Feature", "Fitur")}</span></th><th scope="col">{t("Typical online form", "Formulir online umumnya")}</th><th scope="col" translate="no" className="notranslate">Tallyseal</th></tr></thead>
              <tbody>{banding.map(([a, c, d]) => <tr key={a}><th scope="row">{a}</th><td>{c}</td><td>{d}</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <section id="teruji" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Tested", "Teruji")}</p>
          <h2 data-rv>{t("Every claim on this page links to the test behind it.", "Setiap klaim di halaman ini bertaut ke uji di baliknya.")}</h2>
          <div className="grid-bukti">
            {bukti.map((x) => (
              <a key={x.j} className="kartu kartu-bukti miring-kursor" href={x.href} target="_blank" rel="noopener noreferrer" data-rv>
                <b className="tnum">{x.n}</b><h3>{x.j}</h3><p className="redup">{x.d}</p>
              </a>
            ))}
          </div>
        </section>

        <section id="tanya" className="bagian-landing">
          <p className="label-landing" data-rv>FAQ</p>
          <h2 data-rv>{t("Before you share your first link.", "Sebelum Anda membagikan tautan pertama.")}</h2>
          <div className="daftar-tanya">
            {tanya.map((x) => (
              <details key={x.q} className="kartu" data-rv><summary>{x.q}</summary><p className="redup">{x.a}</p></details>
            ))}
          </div>
        </section>

        <section className="bagian-landing ajakan" data-rv>
          <h2>{t("Make your first form in the next five minutes.", "Buat formulir pertama Anda dalam lima menit ke depan.")}</h2>
          <div className="baris-tombol"><a className="tombol-utama besar" href="/daftar">{t("Create a free account", "Buat akun gratis")}</a><a className="tombol-kedua besar" href="/masuk">{t("Sign in", "Masuk")}</a></div>
        </section>
      </main>
      <footer className="kaki">
        <span translate="no" className="notranslate">Tallyseal</span>
        <span className="redup kecil">{t("Free and ad-free. Public copies of answer codes use Solana devnet, a test network; no real money is involved.", "Gratis dan tanpa iklan. Salinan publik kode jawaban memakai Solana devnet, jaringan uji; tidak melibatkan uang sungguhan.")}</span>
        <a className="kecil" href={REPO}>GitHub</a>
      </footer>
    </div>
  );
}
