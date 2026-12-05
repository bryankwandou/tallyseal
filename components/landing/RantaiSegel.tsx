"use client";
import { useState } from "react";

/** Peraga cara kerja segel: empat jawaban berurutan. Mengubah jawaban 2 membalik kartunya,
 *  dan setiap kartu sesudahnya tidak cocok lagi, persis seperti yang ditunjukkan halaman pemeriksaan. */
export default function RantaiSegel({ b }: { b: "en" | "id" }) {
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const [ubah, setUbah] = useState(false);
  const jawaban = [
    { n: 1, jam: "09:12", isi: t("Strongly agree", "Sangat setuju"), kode: "4f1a" },
    { n: 2, jam: "09:14", isi: t("Agree", "Setuju"), kode: "9c07", lain: t("Disagree", "Tidak setuju"), kodeLain: "e2b8" },
    { n: 3, jam: "09:20", isi: t("Neutral", "Netral"), kode: "31d5" },
    { n: 4, jam: "09:31", isi: t("Agree", "Setuju"), kode: "a86e" },
  ];
  return (
    <div className="rantai-segel">
      <ol className={`deret-segel${ubah ? " diubah" : ""}`} aria-label={t("Four stored answers", "Empat jawaban tersimpan")}>
        {jawaban.map((x, i) => {
          const putus = ubah && x.n > 2;
          return (
            <li key={x.n} className={`slot-segel${putus ? " putus" : ""}`} style={{ ["--i" as string]: i }}>
              <div className={`kartu-segel${ubah && x.lain ? " balik" : ""}`}>
                <div className="muka-segel depan">
                  <span className="redup kecil">{t("Answer", "Jawaban")} {x.n} · {x.jam}</span>
                  <b>{x.isi}</b>
                  <span className="kode-segel">{putus ? t("does not match", "tidak cocok") : `${t("seal", "segel")} ${x.kode}`}</span>
                </div>
                {x.lain && (
                  <div className="muka-segel belakang" aria-hidden={!ubah}>
                    <span className="redup kecil">{t("Answer", "Jawaban")} {x.n} · {t("edited later", "diubah belakangan")}</span>
                    <b>{x.lain}</b>
                    <span className="kode-segel">{t("seal", "segel")} {x.kodeLain}</span>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="baris-tombol">
        <button type="button" className="tombol-kedua" aria-pressed={ubah} onClick={() => setUbah(!ubah)}>
          {ubah ? t("Put answer 2 back", "Kembalikan jawaban 2") : t("Quietly change answer 2", "Ubah jawaban 2 diam-diam")}
        </button>
        <p className="redup kecil" role="status">
          {ubah
            ? t("Answers 3 and 4 no longer match, because each seal is made from the answer before it. The check page points straight at answer 2.", "Jawaban 3 dan 4 tidak cocok lagi, karena setiap segel dibuat dari jawaban sebelumnya. Halaman pemeriksaan langsung menunjuk jawaban 2.")
            : t("Each seal is made from the answer and the seal before it.", "Setiap segel dibuat dari jawaban itu dan segel sebelumnya.")}
        </p>
      </div>
    </div>
  );
}
