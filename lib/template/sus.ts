// Template SUS: teks disalin dari instrumen kertas Kuesioner_SUS_2361021.pdf halaman 1 sampai 3.
// Halaman 4 (rekap skor untuk peneliti) tidak dimuat. Skor SUS dihasilkan murni dari konfigurasi skor di bawah.
import type { Skema } from "../skema";

const PERNYATAAN = [
  "Saya berpikir akan sering menggunakan sistem ini.",
  "Saya merasa sistem ini rumit untuk digunakan.",
  "Saya merasa sistem ini mudah digunakan.",
  "Saya membutuhkan bantuan orang lain atau teknisi untuk dapat menggunakan sistem ini.",
  "Saya merasa fitur-fitur sistem ini terpadu dengan baik.",
  "Saya merasa ada banyak hal yang tidak konsisten pada sistem ini.",
  "Saya merasa kebanyakan orang akan cepat memahami cara menggunakan sistem ini.",
  "Saya merasa sistem ini membingungkan.",
  "Saya merasa percaya diri saat menggunakan sistem ini.",
  "Saya perlu mempelajari banyak hal sebelum dapat menggunakan sistem ini.",
];

const KARTU_IDE = [
  ["Nama ide", "PasarModal (fiktif)"],
  ["Ringkasan ide", "Platform pendanaan bersama yang mempertemukan pemberi dana dengan pedagang pasar tradisional untuk modal kerja harian dan mingguan."],
  ["Wilayah sasaran", "Kota Makassar, Sulawesi Selatan"],
  ["Segmen penerima dana", "Pedagang pasar tradisional (usaha mikro)"],
  ["Jenis pendanaan", "Produktif"],
  ["Tahap kesiapan", "Ide"],
  ["Saluran pemasaran", "Kunjungan langsung ke pasar bersama koperasi pedagang dan grup WhatsApp pedagang"],
  ["Calon pelanggan awal", "40 pedagang di dua pasar tradisional"],
  ["Bentuk badan hukum", "Perseroan terbatas"],
  ["Modal disetor", "Rp5.000.000.000"],
  ["Rencana SDM", "Satu direktur utama; belum ada direktur kedua; belum ada pejabat manajemen risiko"],
  ["Layanan", "Daring melalui aplikasi, dengan petugas lapangan di pasar"],
  ["Biaya utama", "Gaji petugas lapangan, server, pemasaran"],
  ["Rencana penanganan gagal bayar", "Penagihan oleh petugas lapangan dan kerja sama dengan koperasi pedagang"],
  ["Rencana perlindungan data", "Data disimpan terenkripsi dan hanya dapat diakses petugas berwenang"],
  ["Proyeksi pendapatan per bulan", "Rp60.000.000 (biaya layanan 3% dari dana tersalur)"],
  ["Proyeksi biaya per bulan", "Rp85.000.000"],
];

const yaTidak = () => [{ id: "ya", label: "Ya" }, { id: "tidak", label: "Tidak" }];

export function templateSus(): Skema {
  return {
    judul: "Kuesioner System Usability Scale (SUS)",
    deskripsi:
      "Uji Kemudahan Penggunaan Sistem Penilai Kelayakan Ide Fintech Lending\n\n" +
      "Kuesioner ini bagian dari penelitian tugas akhir Vincentius Bryan Kwandou (2361021), Teknik Informatika UAJM. " +
      "Jawaban hanya dipakai untuk menilai kemudahan penggunaan sistem, bukan untuk menilai Anda, dan identitas tidak akan dicantumkan dalam laporan.",
    bahasa: "id",
    tema: { warna: "#1f5f8b" },
    persetujuan: { aktif: true, teks: "Saya bersedia mengisi kuesioner ini secara sukarela dan jawaban saya dipakai untuk penelitian." },
    bagian: [
      {
        id: "identitas",
        judul: "A. Identitas responden",
        item: [
          { id: "inisial", jenis: "singkat", judul: "Inisial / NIM", wajib: true, validasi: { maksPanjang: 60 } },
          { id: "prodi", jenis: "singkat", judul: "Program studi / semester", wajib: true, validasi: { maksPanjang: 120 } },
          {
            id: "rencana", jenis: "pilihan", judul: "Pernah menyusun rencana usaha?", wajib: true, lompatAktif: true,
            deskripsi: 'Responden yang menjawab "Tidak" pada butir ketiga tidak melanjutkan pengisian (responden dipilih secara purposif, subbab 3.4 butir e).',
            opsi: [
              { id: "ya", label: "Ya", lompat: "lanjut" },
              { id: "tidak", label: "Tidak", lompat: "tidak_memenuhi" },
            ],
          },
          { id: "rencana_di", jenis: "singkat", judul: "Ya, dalam mata kuliah/lomba/usaha sendiri:", deskripsi: "Isi bila menjawab Ya.", validasi: { maksPanjang: 200 } },
        ],
      },
      {
        id: "tugas",
        judul: "B. Tiga tugas sebelum mengisi kuesioner",
        deskripsi: "Kerjakan ketiga tugas berikut memakai sistem. Alamat sistem dan kartu ide contoh diberikan peneliti saat pengujian.",
        item: [
          {
            id: "kartu_ide", jenis: "info", judul: "Kartu ide contoh (untuk tugas 1)", tabel: true, lipat: true,
            deskripsi: "Ide berikut adalah ide hipotetis, bukan perusahaan nyata. Salin isian ini ke formulir sistem.\n" + KARTU_IDE.map(([a, b]) => `${a} | ${b}`).join("\n"),
          },
          { id: "tugas1", jenis: "pilihan", judul: "Tugas 1. Isi formulir sistem dengan ide contoh pada kartu ide, lalu jalankan analisis. Selesai?", wajib: true, opsi: yaTidak() },
          { id: "tugas2", jenis: "pilihan", judul: "Tugas 2. Baca laporan kelayakan yang dihasilkan sistem sampai bagian kelas keputusan. Selesai?", wajib: true, opsi: yaTidak() },
          { id: "tugas3", jenis: "pilihan", judul: "Tugas 3. Temukan satu syarat POJK yang belum dipenuhi ide contoh, lalu tuliskan di bawah tabel ini. Selesai?", wajib: true, opsi: yaTidak() },
          { id: "syarat_pojk", jenis: "paragraf", judul: "Syarat POJK yang belum dipenuhi (tugas 3)", wajib: true, validasi: { maksPanjang: 1000 } },
        ],
      },
      {
        id: "pernyataan",
        judul: "C. Pernyataan",
        deskripsi: "Pilih satu angka untuk setiap pernyataan. Jawab sesuai kesan pertama Anda. Bila ragu, pilih angka 3.\n1 = sangat tidak setuju, 2 = tidak setuju, 3 = netral, 4 = setuju, 5 = sangat setuju",
        setelah: "kirim",
        item: [
          ...PERNYATAAN.map((p, i) => ({
            id: `s${i + 1}`, jenis: "skala" as const, judul: `${i + 1}. ${p}`, wajib: true,
            skala: { min: 1, maks: 5, labelMin: "Sangat tidak setuju", labelMaks: "Sangat setuju" },
          })),
          { id: "komentar", jenis: "paragraf", judul: "Komentar atau kesulitan yang Anda alami (boleh dikosongkan)", validasi: { maksPanjang: 2000 } },
        ],
      },
      {
        id: "tidak_memenuhi",
        judul: "Pengisian berhenti di sini",
        deskripsi: "Terima kasih atas kesediaan Anda. Kuesioner ini hanya untuk responden yang pernah menyusun rencana usaha, jadi Anda tidak perlu melanjutkan. Tekan Kirim untuk menutup formulir.",
        setelah: "kirim",
        item: [],
      },
    ],
    skor: {
      terbalik: ["s2", "s4", "s6", "s8", "s10"],
      total: { id: "sus", nama: "Skor SUS", item: PERNYATAAN.map((_, i) => `s${i + 1}`), agregat: "jumlah", offsetItem: -1, pengali: 2.5, offset: 0 },
    },
    konfirmasi: "Tanggapan Anda telah direkam. Terima kasih atas kesediaan Anda.",
  };
}
