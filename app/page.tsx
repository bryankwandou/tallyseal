import { bahasaUi } from "@/lib/bahasa-ui";
import { PilihBahasa, PilihTema } from "@/components/Kendali";
import DemoRantai from "@/components/DemoRantai";
import { SLUG_SUS } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default function Beranda({ searchParams }: { searchParams: { lang?: string } }) {
  const b = bahasaUi(searchParams.lang);
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const langkah = [
    { j: t("Build the form", "Susun formulir"), d: t("Thirteen question types, sections, skip logic, and scoring rules set from the editor. Start blank or from a SUS, I-CVI, or Likert template.", "Tiga belas jenis pertanyaan, bagian, logika lompat, dan aturan skor diatur dari editor. Mulai dari kosong atau dari template SUS, I-CVI, atau Likert.") },
    { j: t("Collect responses", "Kumpulkan tanggapan"), d: t("Respondents get a plain, phone-friendly form. Each submission is stored with the server time and the exact schema version it answered.", "Responden mendapat formulir sederhana yang nyaman di HP. Setiap kiriman disimpan dengan waktu server dan versi skema yang dijawab.") },
    { j: t("Seal each one", "Segel setiap tanggapan"), d: t("The server hashes the canonical response, links it to the previous hash, and writes the hashes to Solana devnet.", "Server meng-hash tanggapan kanonik, mengaitkannya ke hash sebelumnya, lalu menulis hash itu ke Solana devnet.") },
    { j: t("Prove it later", "Buktikan kemudian"), d: t("Anyone can recompute the chain on the public verification page. Exports carry every hash plus a file checksum.", "Siapa pun dapat menghitung ulang rantai di halaman verifikasi publik. Ekspor memuat setiap hash dan checksum berkas.") },
  ];
  return (
    <div className="landing">
      <header className="bilah-atas">
        <a href="/" className="merek"><img src="/logo.svg" alt="" width={28} height={28} /> Tallyseal</a>
        <nav className="nav-dasbor sembunyi-hp" aria-label="Main"><a href="#cara">{t("How it works", "Cara kerja")}</a><a href="#bukti">{t("Verification", "Verifikasi")}</a><a href="#template">{t("Templates", "Template")}</a></nav>
        <div className="bilah-kanan">
          <PilihBahasa bahasa={b} />
          <PilihTema label={t("Switch theme", "Ganti tema")} />
          <a className="tautan" href="/masuk">{t("Sign in", "Masuk")}</a>
          <a className="tombol-utama" href="/daftar">{t("Create account", "Buat akun")}</a>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="hero-teks">
            <h1>{t("Research forms you can prove were not edited.", "Formulir penelitian yang terbukti tidak diubah.")}</h1>
            <p className="hero-sub">{t("Tallyseal works like the form builders you already know, with one addition: every response gets a SHA-256 fingerprint, joins a hash chain, and is anchored on Solana devnet. Reviewers can check your data without trusting you or the database.", "Tallyseal bekerja seperti pembuat formulir yang sudah Anda kenal, dengan satu tambahan: setiap tanggapan mendapat sidik jari SHA-256, masuk ke rantai hash, dan dijangkarkan di Solana devnet. Penguji dapat memeriksa data Anda tanpa harus percaya pada Anda atau pada basis datanya.")}</p>
            <div className="baris-tombol">
              <a className="tombol-utama besar" href={`/f/${SLUG_SUS}?lang=id`}>{t("Open the SUS questionnaire", "Buka kuesioner SUS")}</a>
              <a className="tombol-kedua besar" href={`/v/${SLUG_SUS}`}>{t("See its verification page", "Lihat halaman verifikasinya")}</a>
            </div>
          </div>
          <div className="hero-demo kartu">
            <p className="label-demo">{t("Try it: edit any response below.", "Coba: ubah salah satu tanggapan di bawah.")}</p>
            <DemoRantai bahasa={b} />
          </div>
        </section>
        <section id="cara" className="bagian-landing">
          <h2>{t("How it works", "Cara kerja")}</h2>
          <ol className="langkah">
            {langkah.map((x, i) => <li key={i} style={{ ["--i" as string]: i }}><span className="nomor-langkah mono">0{i + 1}</span><h3>{x.j}</h3><p>{x.d}</p></li>)}
          </ol>
        </section>
        <section id="bukti" className="bagian-landing dua-kolom">
          <div>
            <h2>{t("What the verification page checks", "Apa yang diperiksa halaman verifikasi")}</h2>
            <ul className="daftar-cek">
              <li>{t("The stored text of each response still hashes to its recorded fingerprint.", "Teks tersimpan setiap tanggapan masih menghasilkan sidik jari yang tercatat.")}</li>
              <li>{t("Each chain hash equals SHA-256 of the previous chain hash plus the response hash, with no gaps in the sequence.", "Setiap hash rantai sama dengan SHA-256 dari hash rantai sebelumnya ditambah hash tanggapan, tanpa nomor yang hilang.")}</li>
              <li>{t("The hashes written to Solana devnet match the database, signed by the form's anchor key.", "Hash yang ditulis ke Solana devnet sama dengan basis data, ditandatangani kunci jangkar formulir.")}</li>
              <li>{t("A respondent can paste their receipt ID and fingerprint to confirm their own answer is still there.", "Responden dapat menempel ID dan sidik jari dari buktinya untuk memastikan jawabannya masih ada.")}</li>
            </ul>
          </div>
          <div className="kartu kutipan">
            <p className="mono kecil redup">GET /api/f/{SLUG_SUS}/verifikasi</p>
            <pre className="mono kecil">{`{
  "status": "UTUH",
  "rantai": [{ "rantai": "nyata",
    "jumlah": 15,
    "hash_terakhir": "9f2c…" }],
  "onchain": [{ "status": "cocok" }]
}`}</pre>
          </div>
        </section>
        <section id="template" className="bagian-landing">
          <h2>{t("Templates for common instruments", "Template untuk instrumen umum")}</h2>
          <div className="grid-fitur">
            <div className="kartu"><h3>System Usability Scale</h3><p className="redup">{t("Ten items on a 1 to 5 scale. Odd items count x − 1, even items 5 − x, total × 2.5, all configured as data rather than code.", "Sepuluh butir skala 1 sampai 5. Butir ganjil x − 1, genap 5 − x, total × 2,5, semuanya diatur sebagai data, bukan kode.")}</p></div>
            <div className="kartu"><h3>I-CVI</h3><p className="redup">{t("Expert relevance ratings on a 1 to 4 scale, with the per-item proportion of 3 and 4 and the S-CVI average.", "Penilaian relevansi pakar skala 1 sampai 4, dengan proporsi nilai 3 dan 4 per item serta rerata S-CVI.")}</p></div>
            <div className="kartu"><h3>{t("Likert grid", "Petak Likert")}</h3><p className="redup">{t("Agreement statements in one grid, with subscale means.", "Pernyataan setuju dalam satu petak, dengan rerata subskala.")}</p></div>
            <div className="kartu"><h3>{t("Exports", "Ekspor")}</h3><p className="redup">{t("CSV and JSON with each response's hash, chain hash, schema version and devnet signature, plus a SHA-256 checksum of the file.", "CSV dan JSON berisi hash, hash rantai, versi skema, dan signature devnet tiap tanggapan, ditambah checksum SHA-256 berkas.")}</p></div>
          </div>
        </section>
        <section className="bagian-landing ajakan">
          <h2>{t("Start with a template and publish in minutes.", "Mulai dari template dan terbitkan dalam hitungan menit.")}</h2>
          <div className="baris-tombol"><a className="tombol-utama besar" href="/daftar">{t("Create a free account", "Buat akun gratis")}</a><a className="tombol-kedua besar" href="/masuk">{t("Sign in", "Masuk")}</a></div>
        </section>
      </main>
      <footer className="kaki">
        <span>Tallyseal</span>
        <span className="redup kecil">{t("Anchors use Solana devnet only. No mainnet transactions.", "Jangkar hanya memakai Solana devnet. Tidak ada transaksi mainnet.")}</span>
        <a className="kecil" href="https://github.com/bryankwandou/tallyseal">GitHub</a>
      </footer>
    </div>
  );
}
