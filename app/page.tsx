import { bahasaUi } from "@/lib/bahasa-ui";
import { PilihBahasa, PilihTema } from "@/components/Kendali";
import DemoRantai from "@/components/DemoRantai";
import Gerak from "@/components/landing/Gerak";
import GaleriPertanyaan from "@/components/landing/GaleriPertanyaan";
import VideoPanduan from "@/components/landing/VideoPanduan";
import { SLUG_SUS } from "@/lib/seed";
import { statistikForm } from "@/lib/statistik";

export const dynamic = "force-dynamic";

const REPO = "https://github.com/bryankwandou/tallyseal";

export default async function Beranda({ searchParams }: { searchParams: { lang?: string } }) {
  const b = bahasaUi(searchParams.lang);
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const st = await statistikForm(SLUG_SUS);
  const tgl = (s: string) => new Date(s).toLocaleString(b === "id" ? "id-ID" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Makassar" });

  const langkah = [
    { j: t("Write your questions", "Tulis pertanyaan"), d: t("Short answers, multiple choice, rating scales, grids and sections. Or start from a ready SUS, I-CVI or Likert template.", "Isian singkat, pilihan ganda, skala, petak, dan bagian. Bisa juga mulai dari template SUS, I-CVI, atau Likert yang sudah jadi.") },
    { j: t("Share one link", "Bagikan satu tautan"), d: t("Respondents open it on their phone, answer, and press Submit. No account, no app to install.", "Responden membukanya di HP, menjawab, lalu menekan Kirim. Tanpa akun dan tanpa memasang aplikasi.") },
    { j: t("Answers are locked", "Jawaban terkunci"), d: t("Each answer gets a digital fingerprint and is linked to the one before it, so a quiet edit later would show up.", "Setiap jawaban diberi sidik jari digital dan dirangkai dengan jawaban sebelumnya, sehingga perubahan diam-diam akan ketahuan.") },
    { j: t("Show your examiner", "Tunjukkan ke penguji"), d: t("Send the check page. It recalculates everything in the open and says INTACT or BROKEN.", "Kirim halaman pemeriksaan. Halaman itu menghitung ulang semuanya secara terbuka dan menyatakan UTUH atau RUSAK.") },
  ];
  const banding: [string, string, string][] = [
    [t("Respondents need an account", "Responden perlu akun"), t("Often not", "Biasanya tidak"), t("No", "Tidak")],
    [t("The owner can edit answers later without a trace", "Pemilik bisa mengubah jawaban tanpa jejak"), t("Yes, in the spreadsheet", "Bisa, lewat spreadsheet"), t("No. Any edit breaks the seal", "Tidak. Setiap ubahan memutus segel")],
    [t("An examiner can check the data alone", "Penguji bisa memeriksa data sendiri"), t("No", "Tidak"), t("Yes, on a public check page", "Bisa, lewat halaman pemeriksaan publik")],
    [t("Respondent gets a receipt", "Responden mendapat bukti"), t("Sometimes an email copy", "Kadang salinan email"), t("Yes, with the answer's fingerprint", "Ya, berisi sidik jari jawaban")],
    [t("SUS score", "Skor SUS"), t("Calculate it yourself", "Dihitung sendiri"), t("Calculated for you", "Dihitung otomatis")],
    [t("Export for the appendix", "Ekspor untuk lampiran"), "CSV", t("CSV and JSON, with every seal", "CSV dan JSON, lengkap dengan segel")],
  ];
  const bukti = [
    { n: "100", j: t("Lighthouse accessibility score", "Skor aksesibilitas Lighthouse"), d: t("Landing page and questionnaire, light and dark theme.", "Halaman depan dan kuesioner, tema terang dan gelap."), href: `${REPO}/tree/main/docs/bukti` },
    { n: "40/40", j: t("Cross-browser checks passed", "Uji lintas browser lulus"), d: t("Firefox and WebKit, desktop and phone sizes, run automatically.", "Firefox dan WebKit, ukuran desktop dan HP, dijalankan otomatis."), href: `${REPO}/blob/main/docs/uji_lintas_browser.py` },
    { n: "7/7", j: t("Access checks passed", "Uji hak akses lulus"), d: t("A second account cannot read, edit or export someone else's form.", "Akun kedua tidak bisa membaca, mengubah, atau mengekspor formulir orang lain."), href: `${REPO}/blob/main/scripts/uji-akses-lintas-akun.mjs` },
    { n: "0", j: t("Ways to edit a stored answer", "Cara mengubah jawaban tersimpan"), d: t("The database itself refuses UPDATE, DELETE and TRUNCATE on the answer table.", "Basis data sendiri menolak UPDATE, DELETE, dan TRUNCATE pada tabel jawaban."), href: `${REPO}/blob/main/lib/db.ts` },
  ];
  const tanya = [
    { q: t("Do I or my respondents need a crypto wallet?", "Apakah saya atau responden perlu dompet kripto?"), a: t("No. Respondents only see a normal form. The fingerprints are copied to Solana devnet, a public test network, by the server. No real money is involved and nobody signs anything.", "Tidak. Responden hanya melihat formulir biasa. Sidik jari disalin ke Solana devnet, jaringan uji publik, oleh server. Tidak ada uang sungguhan dan tidak ada yang perlu menandatangani apa pun.") },
    { q: t("Can I delete a wrong or test response?", "Bisakah saya menghapus tanggapan yang salah atau uji coba?"), a: t("Not a real one: the database refuses edits and deletions. Submissions made through the test link go to a separate test chain, so they never mix with real data and are left out of the counts.", "Tanggapan asli tidak bisa: basis data menolak ubahan dan penghapusan. Kiriman lewat tautan uji masuk ke rantai uji yang terpisah, jadi tidak tercampur dengan data asli dan tidak ikut dihitung.") },
    { q: t("What if I fix a question after answers arrive?", "Bagaimana jika saya membetulkan pertanyaan setelah jawaban masuk?"), a: t("Publish a new version. Every answer records which version of the form it was given against, together with that version's fingerprint.", "Terbitkan versi baru. Setiap jawaban mencatat versi formulir yang dijawabnya, beserta sidik jari versi itu.") },
    { q: t("What do you store about respondents?", "Apa yang disimpan tentang responden?"), a: t("Their answers, the time, a hashed network address and device marker used only to limit repeat submissions, and the browser name. No name or email unless your form asks for it.", "Jawaban, waktu, alamat jaringan dan penanda perangkat yang sudah di-hash untuk membatasi kiriman berulang, serta nama browser. Tidak ada nama atau email kecuali formulir Anda menanyakannya.") },
    { q: t("Is it free?", "Apakah gratis?"), a: t("Yes. Tallyseal is a student research project with no paid plan. The code is public on GitHub.", "Ya. Tallyseal adalah proyek penelitian mahasiswa tanpa paket berbayar. Kodenya terbuka di GitHub.") },
  ];

  return (
    <div className="landing">
      <Gerak />
      <header className="bilah-atas">
        <a href="/" className="merek"><img src="/logo.svg" alt="" width={28} height={28} /> <span translate="no" className="notranslate">Tallyseal</span></a>
        <nav className="nav-dasbor sembunyi-hp" aria-label="Main"><a href="#cara">{t("How it works", "Cara kerja")}</a><a href="#coba">{t("Try it", "Coba")}</a><a href="#bukti">{t("Checking", "Pemeriksaan")}</a><a href="#tanya">FAQ</a></nav>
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
              <a className="tombol-utama besar" href="/daftar">{t("Create your own form", "Buat formulir sendiri")}</a>
              <a className="tombol-kedua besar" href={`/f/${SLUG_SUS}?uji=1`}>{t("Try a demo form", "Coba formulir demo")}</a>
            </div>
            <p className="catatan-hero redup kecil">{t("Free, no card. The demo is a 10-item SUS questionnaire; demo answers go to a separate test chain and are never counted.", "Gratis, tanpa kartu. Demo berupa kuesioner SUS 10 butir; jawaban demo masuk rantai uji terpisah dan tidak pernah dihitung.")} <a href={`/v/${SLUG_SUS}`}>{t("See its check page", "Lihat halaman pemeriksaannya")}</a></p>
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

        {st && (
          <section className="pita-angka" aria-label={t("Live numbers from the example SUS questionnaire", "Angka langsung dari kuesioner SUS contoh")} data-rv>
            <div><b className="tnum">{st.nyata}</b><span>{t("real responses on the example SUS form", "tanggapan asli di formulir SUS contoh")}</span></div>
            <div><b className="tnum">{st.uji}</b><span>{t("test responses, kept on a separate chain", "tanggapan uji, di rantai terpisah")}</span></div>
            <div><b className={st.status === "UTUH" ? "angka-utuh" : "angka-rusak"}>{st.status === "UTUH" ? t("INTACT", "UTUH") : t("BROKEN", "RUSAK")}</b><span>{t("chain status, recalculated for this page", "status rantai, dihitung ulang untuk halaman ini")}</span></div>
            <div><b className="tnum">{st.jangkar}</b><span>{st.signatureTerakhir
              ? <>{t("answers anchored on Solana devnet. Latest: ", "jawaban dijangkarkan di Solana devnet. Terakhir: ")}<a href={`https://explorer.solana.com/tx/${st.signatureTerakhir}?cluster=devnet`} target="_blank" rel="noopener noreferrer">{st.waktuTerakhir ? tgl(st.waktuTerakhir) : t("view", "lihat")}</a></>
              : t("answers anchored on Solana devnet", "jawaban dijangkarkan di Solana devnet")}</span></div>
          </section>
        )}

        <section id="cara" className="bagian-landing">
          <p className="label-landing" data-rv>{t("How it works", "Cara kerja")}</p>
          <h2 data-rv>{t("Four steps, and the last one is for your examiner.", "Empat langkah, dan langkah terakhir untuk penguji Anda.")}</h2>
          <ol className="langkah">
            {langkah.map((x, i) => <li key={i} data-rv style={{ ["--i" as string]: i }}><span className="nomor-langkah">{i + 1}</span><h3>{x.j}</h3><p>{x.d}</p></li>)}
          </ol>
        </section>

        <section id="video" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Walkthrough", "Panduan singkat")}</p>
          <h2 data-rv>{t("See it once from start to finish.", "Lihat sekali dari awal sampai akhir.")}</h2>
          <div className="bingkai-video" data-rv>
            <VideoPanduan label={t("Play the walkthrough (under a minute)", "Putar panduan (kurang dari semenit)")} gagal={t("Your browser cannot play this video.", "Browser Anda tidak dapat memutar video ini.")} unduh={t("Download it", "Unduh videonya")} />
          </div>
          <p className="redup kecil">{t("Recorded on the live site: landing page, language and theme switch, the SUS form, the receipt, and the check page.", "Direkam di situs langsung: halaman depan, ganti bahasa dan tema, formulir SUS, bukti pengisian, dan halaman pemeriksaan.")}</p>
        </section>

        <section id="coba" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Try a question", "Coba satu pertanyaan")}</p>
          <h2 data-rv>{t("Seven question types. Answer one and watch what gets sealed.", "Tujuh jenis pertanyaan. Jawab satu dan lihat apa yang disegel.")}</h2>
          <div data-rv><GaleriPertanyaan bahasa={b} /></div>
        </section>

        <section id="bukti" className="bagian-landing dua-kolom">
          <div data-rv>
            <p className="label-landing">{t("Checking", "Pemeriksaan")}</p>
            <h2>{t("Try changing an answer", "Coba ubah satu jawaban")}</h2>
            <p className="redup">{t("Here are three sealed answers. Edit any of them and watch the seal break from that point on. The check page does the same calculation on your real data.", "Di sini ada tiga jawaban yang sudah disegel. Ubah salah satunya, lalu lihat segelnya putus mulai dari jawaban itu. Halaman pemeriksaan melakukan hitungan yang sama pada data asli Anda.")}</p>
            <ul className="daftar-cek">
              <li>{t("Each stored answer still matches its fingerprint.", "Setiap jawaban tersimpan masih cocok dengan sidik jarinya.")}</li>
              <li>{t("No answer is missing or moved in the sequence.", "Tidak ada jawaban yang hilang atau berpindah urutan.")}</li>
              <li>{t("A public copy of the fingerprints on Solana devnet agrees with the database.", "Salinan publik sidik jari di Solana devnet sama dengan basis data.")}</li>
              <li>{t("A respondent can confirm their own answer is still there.", "Responden dapat memastikan jawabannya sendiri masih ada.")}</li>
            </ul>
          </div>
          <div className="kartu" data-rv>
            <DemoRantai bahasa={b} />
          </div>
        </section>

        <section id="banding" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Compared", "Perbandingan")}</p>
          <h2 data-rv>{t("What changes compared with an ordinary online form.", "Apa bedanya dengan formulir online biasa.")}</h2>
          <div className="tabel-gulir" data-rv>
            <table className="tabel-banding">
              <thead><tr><th scope="col"><span className="sr">{t("Feature", "Fitur")}</span></th><th scope="col">{t("Ordinary online form", "Formulir online biasa")}</th><th scope="col" translate="no" className="notranslate">Tallyseal</th></tr></thead>
              <tbody>{banding.map(([a, c, d]) => <tr key={a}><th scope="row">{a}</th><td>{c}</td><td>{d}</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <section id="template" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Templates", "Template")}</p>
          <h2 data-rv>{t("Start from the instrument your thesis already uses.", "Mulai dari instrumen yang sudah dipakai skripsi Anda.")}</h2>
          <div className="grid-fitur">
            <div className="kartu kartu-angkat" data-rv><h3>System Usability Scale</h3><p className="redup">{t("Ten statements on a 1 to 5 scale. The SUS score is calculated for you.", "Sepuluh pernyataan skala 1 sampai 5. Skor SUS dihitung otomatis.")}</p></div>
            <div className="kartu kartu-angkat" data-rv><h3>I-CVI</h3><p className="redup">{t("Experts rate each item from 1 to 4; the item index and average are shown per item.", "Pakar menilai setiap butir dari 1 sampai 4; indeks butir dan reratanya tampil per butir.")}</p></div>
            <div className="kartu kartu-angkat" data-rv><h3>{t("Likert grid", "Petak Likert")}</h3><p className="redup">{t("Agreement statements in one grid, with averages per group.", "Pernyataan setuju dalam satu petak, dengan rerata per kelompok.")}</p></div>
            <div className="kartu kartu-angkat" data-rv><h3>{t("Excel-ready export", "Ekspor siap Excel")}</h3><p className="redup">{t("Download CSV or JSON for your thesis appendix, with the seal of every answer included.", "Unduh CSV atau JSON untuk lampiran skripsi, lengkap dengan segel setiap jawaban.")}</p></div>
          </div>
        </section>

        <section id="teruji" className="bagian-landing">
          <p className="label-landing" data-rv>{t("Tested", "Teruji")}</p>
          <h2 data-rv>{t("Checked before you see it. Every result links to its test.", "Diperiksa sebelum Anda lihat. Setiap hasil bertaut ke ujinya.")}</h2>
          <div className="grid-bukti">
            {bukti.map((x) => (
              <a key={x.j} className="kartu kartu-bukti" href={x.href} target="_blank" rel="noopener noreferrer" data-rv>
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
          <h2>{t("Start from a template and share it today.", "Mulai dari template dan bagikan hari ini.")}</h2>
          <div className="baris-tombol"><a className="tombol-utama besar" href="/daftar">{t("Create a free account", "Buat akun gratis")}</a><a className="tombol-kedua besar" href="/masuk">{t("Sign in", "Masuk")}</a></div>
        </section>
      </main>
      <footer className="kaki">
        <span translate="no" className="notranslate">Tallyseal</span>
        <span className="redup kecil">{t("Seals use Solana devnet only. No real money is involved.", "Segel hanya memakai Solana devnet. Tidak melibatkan uang sungguhan.")}</span>
        <a className="kecil" href={REPO}>GitHub</a>
      </footer>
    </div>
  );
}
