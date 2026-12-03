import type { Skema } from "../skema";
import { templateSus } from "./sus";

export function templateKosong(): Skema {
  return {
    judul: "Untitled form",
    deskripsi: "",
    bahasa: "en",
    tema: { warna: "#1f5f8b" },
    persetujuan: { aktif: false, teks: "" },
    bagian: [{ id: "b1", judul: "", item: [{ id: "q1", jenis: "singkat", judul: "Question", wajib: false }] }],
    konfirmasi: "Your response has been recorded.",
  };
}

const INDIKATOR = [
  ["D1a", "Penyaluran LPBBTI di wilayah sasaran tumbuh selama 2021 sampai 2025."],
  ["D1b", "Ukuran segmen penerima dana tersedia dalam data resmi."],
  ["D1c", "Ada pembeda yang jelas dari penyelenggara berizin."],
  ["D2a", "Sebanyak 5 blok inti BMC terisi tanpa saling bertentangan."],
  ["D2b", "Ada arus pendapatan berulang."],
  ["D2c", "Komponen biaya utama dapat ditutup oleh arus pendapatan."],
  ["D2d", "Rencana modal dan SDM memenuhi syarat aturan."],
  ["D3a", "Model usaha termasuk kegiatan yang diizinkan peraturan."],
  ["D3b", "Risiko gagal bayar memiliki rencana penanganan."],
  ["D3c", "Perlindungan data pengguna memiliki rencana penanganan."],
];

export function templateIcvi(): Skema {
  return {
    judul: "Validasi isi indikator oleh pakar (I-CVI)",
    deskripsi: "Nilai relevansi setiap indikator dengan skala 1 sampai 4: 1 = tidak relevan, 2 = kurang relevan, 3 = relevan, 4 = sangat relevan.",
    bahasa: "id",
    tema: { warna: "#3d5a40" },
    persetujuan: { aktif: false, teks: "" },
    bagian: [
      {
        id: "pakar", judul: "Identitas pakar",
        item: [
          { id: "nama", jenis: "singkat", judul: "Nama", wajib: true },
          { id: "jabatan", jenis: "singkat", judul: "Jabatan saat ini", wajib: true },
        ],
      },
      {
        id: "indikator", judul: "Relevansi indikator", setelah: "kirim",
        item: [
          ...INDIKATOR.map(([k, t]) => ({
            id: k.toLowerCase(), jenis: "skala" as const, judul: `${k}. ${t}`, wajib: true,
            skala: { min: 1, maks: 4, labelMin: "Tidak relevan", labelMaks: "Sangat relevan" },
          })),
          { id: "saran", jenis: "paragraf", judul: "Saran perbaikan indikator" },
        ],
      },
    ],
    skor: {
      subskala: [{ id: "rerata", nama: "Rerata relevansi", item: INDIKATOR.map(([k]) => k.toLowerCase()), agregat: "rerata", offsetItem: 0, pengali: 1, offset: 0 }],
      proporsi: { nama: "I-CVI (proporsi nilai 3 atau 4)", item: INDIKATOR.map(([k]) => k.toLowerCase()), ambang: 3 },
    },
    konfirmasi: "Terima kasih. Penilaian Anda sudah tersimpan.",
  };
}

export function templateLikert(): Skema {
  const pernyataan = ["Statement one", "Statement two", "Statement three", "Statement four", "Statement five"];
  return {
    judul: "Likert scale survey",
    deskripsi: "Rate how much you agree with each statement.",
    bahasa: "en",
    tema: { warna: "#6b4e16" },
    persetujuan: { aktif: true, teks: "I agree to take part in this survey voluntarily." },
    bagian: [{
      id: "b1", judul: "Statements", setelah: "kirim",
      item: [{
        id: "likert", jenis: "petak_pilihan", judul: "How much do you agree?", wajib: true,
        baris: pernyataan.map((p, i) => ({ id: `r${i + 1}`, label: p })),
        kolom: ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"].map((l, i) => ({ id: `c${i + 1}`, label: l, skor: i + 1 })),
      }],
    }],
    skor: { subskala: [{ id: "rerata", nama: "Mean agreement", item: pernyataan.map((_, i) => `likert:r${i + 1}`), agregat: "rerata", offsetItem: 0, pengali: 1, offset: 0 }] },
    konfirmasi: "Thank you. Your response has been recorded.",
  };
}

export const TEMPLATE: Record<string, { nama: string; buat: () => Skema }> = {
  kosong: { nama: "Blank form", buat: templateKosong },
  sus: { nama: "System Usability Scale (SUS)", buat: templateSus },
  icvi: { nama: "Expert validation (I-CVI)", buat: templateIcvi },
  likert: { nama: "Likert scale", buat: templateLikert },
};
