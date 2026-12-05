// Template untuk semua pengguna. Isinya umum dan berbahasa Inggris; pemilik formulir bisa menggantinya di editor.
// Instrumen penelitian pribadi (lib/template/sus.ts) tidak ditawarkan di sini, hanya dipakai untuk formulir milik pemilik situs.
import type { Item, Skema } from "../skema";

const SETUJU5 = { min: 1, maks: 5, labelMin: "Strongly disagree", labelMaks: "Strongly agree" };

export function templateKosong(): Skema {
  return {
    judul: "Untitled form",
    deskripsi: "",
    bahasa: "en",
    tema: { warna: "#2e6a4f" },
    persetujuan: { aktif: false, teks: "" },
    bagian: [{ id: "b1", judul: "", item: [{ id: "q1", jenis: "singkat", judul: "Question", wajib: false }] }],
    konfirmasi: "Your response has been recorded.",
  };
}

// System Usability Scale, Brooke (1996). Sepuluh pernyataan standar; skor 0 sampai 100.
const SUS = [
  "I think that I would like to use this system frequently.",
  "I found the system unnecessarily complex.",
  "I thought the system was easy to use.",
  "I think that I would need the support of a technical person to be able to use this system.",
  "I found the various functions in this system were well integrated.",
  "I thought there was too much inconsistency in this system.",
  "I would imagine that most people would learn to use this system very quickly.",
  "I found the system very cumbersome to use.",
  "I felt very confident using the system.",
  "I needed to learn a lot of things before I could get going with this system.",
];

export function templateSusStandar(): Skema {
  return {
    judul: "System Usability Scale",
    deskripsi: "Please answer right after using the system. Go with your first impression; if you are unsure, choose the middle point.",
    bahasa: "en",
    tema: { warna: "#1f5f8b" },
    persetujuan: { aktif: true, teks: "I agree to take part voluntarily and understand my answers are used for research only." },
    bagian: [
      {
        id: "profil", judul: "About you",
        item: [
          { id: "usia", jenis: "dropdown", judul: "Age group", wajib: true, opsi: ["Under 18", "18 to 24", "25 to 34", "35 to 44", "45 or older"].map((l, i) => ({ id: `u${i + 1}`, label: l })) },
          { id: "pengalaman", jenis: "pilihan", judul: "Have you used a similar system before?", wajib: true, opsi: [{ id: "ya", label: "Yes" }, { id: "tidak", label: "No" }] },
        ],
      },
      {
        id: "sus", judul: "Statements", deskripsi: "1 = strongly disagree, 5 = strongly agree", setelah: "kirim",
        item: [
          ...SUS.map((p, i): Item => ({ id: `s${i + 1}`, jenis: "skala", judul: `${i + 1}. ${p}`, wajib: true, skala: SETUJU5 })),
          { id: "komentar", jenis: "paragraf", judul: "Anything that made the system hard to use? (optional)", validasi: { maksPanjang: 2000 } },
        ],
      },
    ],
    skor: {
      terbalik: ["s2", "s4", "s6", "s8", "s10"],
      total: { id: "sus", nama: "SUS score", item: SUS.map((_, i) => `s${i + 1}`), agregat: "jumlah", offsetItem: -1, pengali: 2.5, offset: 0 },
    },
    konfirmasi: "Thank you. Your response has been recorded.",
  };
}

export function templateUmpanBalik(): Skema {
  return {
    judul: "Customer feedback",
    deskripsi: "Two minutes, five questions. Your answers go straight to the team.",
    bahasa: "en",
    tema: { warna: "#9a4a1f" },
    persetujuan: { aktif: false, teks: "" },
    bagian: [{
      id: "b1", judul: "", setelah: "kirim",
      item: [
        { id: "nps", jenis: "skala", judul: "How likely are you to recommend us to a friend or colleague?", wajib: true, skala: { min: 0, maks: 10, labelMin: "Not at all likely", labelMaks: "Extremely likely" } },
        { id: "puas", jenis: "skala", judul: "Overall, how satisfied are you?", wajib: true, skala: { min: 1, maks: 5, labelMin: "Very dissatisfied", labelMaks: "Very satisfied" } },
        { id: "pakai", jenis: "centang", judul: "Which parts do you use most?", lainnya: true, opsi: ["Website", "Mobile app", "Customer support", "Physical store"].map((l, i) => ({ id: `p${i + 1}`, label: l })) },
        { id: "perbaiki", jenis: "paragraf", judul: "What is one thing we should improve?", validasi: { maksPanjang: 2000 } },
        { id: "kontak", jenis: "email", judul: "Email, if you would like a reply (optional)" },
      ],
    }],
    skor: { subskala: [{ id: "nps", nama: "Recommendation (0 to 10)", item: ["nps"], agregat: "rerata", offsetItem: 0, pengali: 1, offset: 0 }] },
    konfirmasi: "Thanks for the feedback. We read every response.",
  };
}

export function templatePendaftaran(): Skema {
  return {
    judul: "Event registration",
    deskripsi: "Register below. We will email the details a few days before the event.",
    bahasa: "en",
    tema: { warna: "#5a3d8a" },
    persetujuan: { aktif: false, teks: "" },
    bagian: [{
      id: "b1", judul: "", setelah: "kirim",
      item: [
        { id: "nama", jenis: "singkat", judul: "Full name", wajib: true, validasi: { maksPanjang: 120 } },
        { id: "email", jenis: "email", judul: "Email", wajib: true },
        { id: "instansi", jenis: "singkat", judul: "School, campus or organisation" },
        { id: "sesi", jenis: "pilihan", judul: "Which session will you attend?", wajib: true, opsi: [{ id: "pagi", label: "Morning, 09:00 to 12:00" }, { id: "siang", label: "Afternoon, 13:00 to 16:00" }, { id: "daring", label: "Online only" }] },
        { id: "makan", jenis: "centang", judul: "Dietary needs", lainnya: true, opsi: [{ id: "veg", label: "Vegetarian" }, { id: "halal", label: "Halal" }, { id: "alergi", label: "Nut allergy" }] },
        { id: "tahu", jenis: "dropdown", judul: "How did you hear about this event?", opsi: ["Friend", "Instagram", "Campus notice board", "Email", "Other"].map((l, i) => ({ id: `t${i + 1}`, label: l })) },
      ],
    }],
    konfirmasi: "You are registered. Check your inbox a few days before the event.",
  };
}

export function templateEvaluasi(): Skema {
  const butir = ["The material was clear", "The pace was right", "The examples were useful", "I can apply what I learned"];
  return {
    judul: "Course evaluation",
    deskripsi: "Anonymous. Your answers help improve the next run of this course.",
    bahasa: "en",
    tema: { warna: "#2f5d62" },
    persetujuan: { aktif: false, teks: "" },
    bagian: [{
      id: "b1", judul: "", setelah: "kirim",
      item: [
        { id: "kelas", jenis: "dropdown", judul: "Class", wajib: true, opsi: ["Class A", "Class B", "Class C"].map((l, i) => ({ id: `k${i + 1}`, label: l })) },
        { id: "nilai", jenis: "petak_pilihan", judul: "How much do you agree?", wajib: true, baris: butir.map((l, i) => ({ id: `r${i + 1}`, label: l })), kolom: ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"].map((l, i) => ({ id: `c${i + 1}`, label: l, skor: i + 1 })) },
        { id: "keseluruhan", jenis: "skala", judul: "Overall rating of the course", wajib: true, skala: { min: 1, maks: 5, labelMin: "Poor", labelMaks: "Excellent" } },
        { id: "terbaik", jenis: "paragraf", judul: "What worked best?" },
        { id: "ubah", jenis: "paragraf", judul: "What should change next time?" },
      ],
    }],
    skor: { subskala: [{ id: "rerata", nama: "Mean agreement", item: butir.map((_, i) => `nilai:r${i + 1}`), agregat: "rerata", offsetItem: 0, pengali: 1, offset: 0 }] },
    konfirmasi: "Thank you. Your answers are anonymous.",
  };
}

export function templateIcvi(): Skema {
  const n = 5;
  return {
    judul: "Expert content validation (I-CVI)",
    deskripsi: "Rate how relevant each item is to what the instrument is meant to measure. 1 = not relevant, 2 = somewhat relevant, 3 = quite relevant, 4 = highly relevant.",
    bahasa: "en",
    tema: { warna: "#3d5a40" },
    persetujuan: { aktif: false, teks: "" },
    bagian: [
      { id: "pakar", judul: "About the expert", item: [
        { id: "nama", jenis: "singkat", judul: "Name", wajib: true },
        { id: "bidang", jenis: "singkat", judul: "Field of expertise", wajib: true },
        { id: "tahun", jenis: "angka", judul: "Years of experience in this field", validasi: { min: 0, maks: 60, bulat: true } },
      ] },
      { id: "butir", judul: "Item relevance", setelah: "kirim", item: [
        ...Array.from({ length: n }, (_, i): Item => ({ id: `i${i + 1}`, jenis: "skala", judul: `Item ${i + 1}: replace this with your item text`, wajib: true, skala: { min: 1, maks: 4, labelMin: "Not relevant", labelMaks: "Highly relevant" } })),
        { id: "saran", jenis: "paragraf", judul: "Suggestions for any item" },
      ] },
    ],
    skor: {
      subskala: [{ id: "rerata", nama: "Mean relevance", item: Array.from({ length: n }, (_, i) => `i${i + 1}`), agregat: "rerata", offsetItem: 0, pengali: 1, offset: 0 }],
      proporsi: { nama: "I-CVI (share of 3 or 4)", item: Array.from({ length: n }, (_, i) => `i${i + 1}`), ambang: 3 },
    },
    konfirmasi: "Thank you. Your ratings have been recorded.",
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
  sus: { nama: "System Usability Scale (SUS)", buat: templateSusStandar },
  umpan: { nama: "Customer feedback", buat: templateUmpanBalik },
  daftar: { nama: "Event registration", buat: templatePendaftaran },
  evaluasi: { nama: "Course evaluation", buat: templateEvaluasi },
  icvi: { nama: "Expert validation (I-CVI)", buat: templateIcvi },
  likert: { nama: "Likert scale", buat: templateLikert },
};
