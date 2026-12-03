# Audit 100 aturan desain dan rekayasa: Tallyseal

Produksi: https://tallyseal.vercel.app · Diperiksa 3 Desember 2026 · Bukti gambar di `docs/bukti/`, video di `docs/walkthrough.webm`.

Status: **Ya** = terpenuhi dan sudah dicek; **Belum** = belum terpenuhi atau belum diuji (alasannya ditulis).

## A. Tata letak dan visual

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 1 | Satu ajakan utama per layar | Ya | Hero hanya punya "Isi kuesioner SUS" sebagai tombol utama (01) |
| 2 | Tombol kedua tampil lebih lemah daripada tombol utama | Ya | Tombol garis tepi vs tombol isi (01) |
| 3 | Tidak ada badge pil dengan titik status | Ya | Label pembuka berupa teks biasa "Untuk mahasiswa dan peneliti" |
| 4 | Tidak memakai gradien ungu-biru khas templat AI | Ya | Palet krem, hijau tua, dan terakota |
| 5 | Lebar baca teks paragraf dibatasi | Ya | `.hero-sub` maksimal 56ch |
| 6 | Jarak antarbagian konsisten | Ya | `.bagian-landing` padding 56px dan garis pemisah |
| 7 | Grid kolom turun rapi di layar sempit | Ya | 4 → 2 → 1 kolom (`@media` 900px dan 560px) |
| 8 | Tidak ada gulir horizontal di HP 390px | Ya | Tangkapan HP pada lebar 390px |
| 9 | Ilustrasi menjelaskan produk, bukan hiasan acak | Ya | Ilustrasi 3D berupa lembar kuesioner dan segel |
| 10 | Kartu memakai satu gaya radius dan bayangan | Ya | Token `--radius` dan `--bayang` |

## B. Tipografi

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 11 | Judul dan isi memakai pasangan huruf yang jelas berbeda | Ya | Literata (serif) untuk judul, Inter untuk isi |
| 12 | Ukuran judul responsif | Ya | `clamp(2.1rem, 5vw, 3.4rem)` |
| 13 | Isi minimal 16px | Ya | `body { font-size: 16px }` |
| 14 | Huruf dimuat tanpa kedip teks | Ya | `next/font` dengan `display: swap` |
| 15 | Angka tabel memakai lebar tetap | Ya | Kelas `.tnum` dan kolom hash memakai huruf mono |
| 16 | Hash panjang tidak merusak tata letak | Ya | `.pecah { word-break: break-all }` (07) |
| 17 | Tidak lebih dari tiga ukuran judul per halaman | Ya | h1, h2, dan h3 saja |
| 18 | Tinggi baris nyaman | Ya | `line-height: 1.5` |
| 19 | Huruf kapital hanya untuk status singkat | Ya | UTUH dan RUSAK saja |
| 20 | Tidak ada emoji di antarmuka | Ya | Semua ikon memakai SVG |

## C. Warna dan tema

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 21 | Ada mode terang dan gelap | Ya | Tombol tema di landing, formulir, verifikasi, dan dasbor (03, 04) |
| 22 | Mengikuti tema sistem bila belum memilih | Ya | `prefers-color-scheme` |
| 23 | Pilihan tema diingat dan tidak berkedip saat dimuat | Ya | localStorage dan skrip di `<head>` |
| 24 | Semua warna lewat token | Ya | Variabel `--latar`, `--teks`, `--aksen`, dan lain-lain |
| 25 | Teks tombol kontras di kedua tema | Ya | `--tombol-teks` putih di tema terang, gelap di tema gelap |
| 26 | Warna galat dan berhasil dibedakan dengan teks juga | Ya | Pesan galat dan status UTUH/RUSAK tertulis |
| 27 | Warna formulir mengikuti tema pemilik formulir | Ya | `--tema` per formulir |
| 28 | `theme-color` peramban sesuai tema | Ya | `viewport.themeColor` di layout |
| 29 | Tidak bergantung pada warna saja untuk status | Ya | Ikon dan teks status |
| 30 | Palet hangat dan tidak kriptografis | Ya | Krem, hijau, terakota (01) |

## D. Bahasa dan isi

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 31 | Bahasa Inggris sebagai bawaan | Ya | Tanpa kuki, landing tampil dalam bahasa Inggris (01) |
| 32 | Bahasa Indonesia diterjemahkan manual | Ya | Semua teks landing punya pasangan ID (03) |
| 33 | Lebih dari 200 bahasa tersedia | Ya | 206 bahasa di pemilih, bisa dicari (02) |
| 34 | Bahasa terjemahan mesin diberi tanda | Ya | Catatan di bawah daftar bahasa (02) |
| 35 | Judul hero menjelaskan manfaat dengan kata sehari-hari | Ya | "Kuesioner yang enak diisi…" |
| 36 | Istilah teknis tidak muncul di hero | Ya | Hash dan Solana dipindah ke bagian bawah |
| 37 | Perkiraan waktu mengisi disebut | Ya | "Sekitar 3 menit. 10 pernyataan…" |
| 38 | Pesan setelah mengirim memakai bahasa manusia | Ya | "Terima kasih, jawaban Anda sudah tersimpan." |
| 39 | Rincian teknis bukti disembunyikan secara bawaan | Ya | `<details>` "Bukti pengisian (untuk peneliti)" |
| 40 | Tidak ada klaim berlebihan atau janji yang tidak bisa dibuktikan | Ya | Kaki halaman menyebut devnet saja, tanpa uang sungguhan |

## E. Formulir responden

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 41 | Nyaman di HP tanpa zoom | Ya | Tangkapan HP 390px (06) |
| 42 | Tanda wajib dijelaskan di awal | Ya | "* Menunjukkan pertanyaan yang wajib diisi" |
| 43 | Galat ditampilkan di pertanyaan yang bermasalah | Ya | `.pertanyaan.salah` dan pesan per pertanyaan |
| 44 | Jawaban tidak hilang saat koneksi gagal | Ya | Draf di localStorage dan pesan "jawaban Anda masih ada" |
| 45 | Progres halaman terlihat | Ya | Bilah progres dan "Halaman 1 dari 4" |
| 46 | Target sentuh minimal 40px | Ya | Opsi `min-height: 40px`, titik skala 56px di HP |
| 47 | Skala 1–5 berlabel di kedua ujung | Ya | `.label-ujung` |
| 48 | Ada persetujuan sukarela sebelum mengisi | Ya | Kotak centang persetujuan di formulir SUS |
| 49 | Bisa mengosongkan formulir dengan konfirmasi | Ya | Dialog "Kosongkan formulir?" |
| 50 | Kiriman ganda dicegah | Ya | Kunci idempotensi per kiriman |

## F. Aksesibilitas

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 51 | Fokus papan ketik terlihat | Ya | `:focus-visible` outline 2px |
| 52 | Tombol ikon punya label | Ya | `aria-label` pada tombol tema dan bahasa |
| 53 | Ilustrasi dekoratif disembunyikan dari pembaca layar | Ya | `aria-hidden` pada panggung 3D |
| 54 | Gerak dikurangi bila diminta pengguna | Ya | `prefers-reduced-motion` mematikan animasi 3D |
| 55 | Atribut `lang` sesuai bahasa formulir | Ya | `<main lang={bahasa}>` |
| 56 | Status kirim diumumkan | Ya | `aria-live="polite"` pada kartu selesai |
| 57 | Navigasi punya label | Ya | `aria-label="Main"` |
| 58 | Daftar bahasa berperan listbox | Ya | `role="listbox"` dan `aria-selected` |
| 59 | Kontras teks redup memadai | Ya | `--teks-2` #5c5249 di atas krem |
| 60 | Audit pembaca layar penuh (NVDA/VoiceOver) | Belum | Pemeriksaan otomatis axe/Lighthouse: aksesibilitas 100 (landing dan formulir); uji dengan pembaca layar sungguhan belum dilakukan |

## G. Animasi

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 61 | Ada animasi 3D di landing | Ya | Tumpukan lembar dengan `perspective` dan `preserve-3d` |
| 62 | Animasi memakai transform, bukan properti tata letak | Ya | Hanya `transform` |
| 63 | Durasi animasi masuk di bawah 0,6 detik | Ya | Kartu muncul 0,38 s |
| 64 | Animasi tidak menghalangi isi | Ya | Animasi berjalan di samping teks |
| 65 | Umpan balik saat menekan tombol | Ya | `:active` turun 1px |
| 66 | Centang selesai digambar bertahap | Ya | Animasi garis SVG |
| 67 | Demo interaktif menunjukkan konsep | Ya | Mengubah jawaban memutus segel (05) |
| 68 | Grafik dasbor tumbuh halus | Ya | `tumbuh-h` dan `tumbuh-v` |
| 69 | Tidak ada animasi berkedip cepat | Ya | Siklus 12 detik |
| 70 | Animasi 3D hanya di landing, tidak di formulir | Ya | Formulir tetap polos |

## H. Keamanan dan privasi

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 71 | Akun lain tidak bisa membuka formulir orang lain | Ya | `scripts/uji-akses-lintas-akun.mjs`: 7/7 lulus di produksi |
| 72 | Perubahan data dilindungi token CSRF | Ya | Header `x-csrf` terikat sesi |
| 73 | Asal permintaan diperiksa | Ya | `asalSah()` mencocokkan Origin dengan host |
| 74 | Sandi di-hash | Ya | `hashSandi()` |
| 75 | Kuki sesi httpOnly, secure, sameSite | Ya | `opsiKuki()` |
| 76 | Pembatasan percobaan masuk dan daftar | Ya | `dibatasi()` per IP |
| 77 | Kunci rahasia tidak masuk repo | Ya | `.env*` dan `.vercel` di `.gitignore` |
| 78 | Kunci devnet tidak di repo | Ya | Disimpan di luar folder proyek |
| 79 | Hanya devnet, tanpa mainnet | Ya | Kaki halaman dan konfigurasi jangkar |
| 80 | Halaman formulir tidak diindeks mesin pencari | Ya | `robots: { index: false }` |

## I. Rekayasa dan mutu

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 81 | Build produksi lulus | Ya | `next build` lulus lokal dan di Vercel |
| 82 | Pemeriksaan tipe lulus | Ya | `tsc --noEmit` tanpa galat |
| 83 | Tes mesin skor ada | Ya | `tests/mesin.test.ts` |
| 84 | Verifikasi ekspor bisa dijalankan siapa pun | Ya | `scripts/verifikasi-ekspor.mjs` |
| 85 | Galat klien dan server dicatat | Ya | Crash log di dasbor |
| 86 | Halaman galat dan 404 ramah | Ya | `app/error.tsx`, `app/not-found.tsx` |
| 87 | Satu URL produksi | Ya | tallyseal.vercel.app |
| 88 | Struktur folder jelas (app, components, lib, scripts, docs) | Ya | Lihat repo |
| 89 | Program devnet diuji lokal sebelum deploy | Ya | LiteSVM |
| 90 | Data asli tidak tercemar uji | Ya | Rantai "uji" terpisah dari rantai "nyata" (07) |

## J. Pengujian lintas perangkat dan dokumentasi

| No | Aturan | Status | Bukti |
|---|---|---|---|
| 91 | Diuji di Chromium desktop | Ya | Tangkapan 01–07 |
| 92 | Diuji di lebar HP | Ya | 390×844 |
| 93 | Diuji di mode gelap | Ya | 04 |
| 94 | Diuji di Firefox | Ya | `docs/uji_lintas_browser.py`: desktop dan HP lulus, tangkapan `bukti/lintas_firefox_*` |
| 95 | Diuji di Safari/WebKit | Ya | Mesin WebKit (Playwright) desktop dan HP lulus, tangkapan `bukti/lintas_webkit_*`; total 40/40 lulus (`bukti/uji_lintas_browser.json`) |
| 96 | Skor Lighthouse diukur | Ya | Landing (versi 3 Des malam): kinerja 86, aksesibilitas 100, praktik terbaik 100, SEO 100. Formulir (terang/gelap): kinerja 98/92, aksesibilitas 100, praktik terbaik 100, SEO 60 karena formulir sengaja `noindex` |
| 97 | Video walkthrough | Ya | `docs/walkthrough.webm` (Playwright, produksi, 44 detik), juga diputar di landing bagian Walkthrough |
| 98 | Tangkapan layar bukti | Ya | `docs/bukti/01–09` dan `landing2_*` |
| 99 | README menjelaskan cara verifikasi | Ya | README repo |
| 100 | Laporan audit ini disimpan di repo | Ya | `docs/AUDIT-DESAIN-100.md` |

Hasil: 99 Ya, 1 Belum (nomor 60: uji dengan pembaca layar sungguhan).

## Pembaruan landing 3 Desember 2026 (malam)

Pembanding: splicecraft.vercel.app (12 bagian, video demo, alat interaktif, FAQ). Landing Tallyseal sebelumnya hanya 5 bagian. Yang ditambahkan, semuanya berisi data atau fungsi nyata:

| Bagian | Isi | Bukti |
|---|---|---|
| Angka langsung | Jumlah tanggapan asli dan uji, status rantai yang dihitung ulang tiap halaman dibuka, jumlah jangkar Solana devnet dengan tautan transaksi terakhir | `lib/statistik.ts` |
| Walkthrough | Video direkam ulang di produksi, dimuat setelah tombol putar ditekan | `components/landing/VideoPanduan.tsx` |
| Coba satu pertanyaan | 7 jenis pertanyaan yang bisa dijawab, data tersimpan dan sidik jari SHA-256 tampil langsung; tab bisa dipindah dengan panah | `components/landing/GaleriPertanyaan.tsx`, `bukti/08_galeri_pertanyaan.png` |
| Perbandingan | Formulir online biasa dibanding Tallyseal, 6 baris | `app/page.tsx` |
| Teruji | 4 hasil uji, masing-masing bertaut ke skrip atau berkas buktinya | `bukti/09_teruji_faq.png` |
| FAQ | 5 pertanyaan: dompet kripto, hapus tanggapan, ubah pertanyaan, data responden, biaya | `app/page.tsx` |
| Gerak | Bagian muncul saat digulir; tumpukan 3D miring mengikuti kursor; mati otomatis bila `prefers-reduced-motion` | `components/landing/Gerak.tsx` |
| Dasbor | Sapaan sesuai jam dan nama, ringkasan formulir aktif, yang menerima tanggapan, dan jumlah tanggapan | `app/dasbor/page.tsx` |

Uji otomatis landing: `docs/uji_landing.py`, Chromium, Firefox, dan WebKit, desktop dan HP: 109/109 lulus (`bukti/uji_landing_baru.json`). Uji lintas browser lama tetap 40/40, uji hak akses tetap 7/7.

Catatan teknis: elemen `<video>` membuat WebKit (Playwright, Windows) menunggu `document.fonts.ready` tanpa henti, sehingga tangkapan layar macet. Karena itu video baru dipasang setelah tombol putar ditekan.
