"use client";
import { useEffect, useRef, useState } from "react";

const hex = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join("");

type Jenis = "singkat" | "ganda" | "centang" | "skala" | "petak" | "tarik" | "tanggal";

/** Galeri jenis pertanyaan yang bisa langsung dicoba. Di samping jawaban tampil data yang akan disimpan dan sidik jarinya. */
export default function GaleriPertanyaan({ bahasa }: { bahasa: "en" | "id" }) {
  const t = (en: string, id: string) => (bahasa === "id" ? id : en);
  const jenis: { id: Jenis; nama: string }[] = [
    { id: "singkat", nama: t("Short answer", "Isian singkat") },
    { id: "ganda", nama: t("Multiple choice", "Pilihan ganda") },
    { id: "centang", nama: t("Checkboxes", "Kotak centang") },
    { id: "skala", nama: t("Linear scale", "Skala linear") },
    { id: "petak", nama: t("Grid", "Petak") },
    { id: "tarik", nama: t("Dropdown", "Daftar pilihan") },
    { id: "tanggal", nama: t("Date", "Tanggal") },
  ];
  const [aktif, setAktif] = useState<Jenis>("skala");
  const [nilai, setNilai] = useState<Record<Jenis, unknown>>({
    singkat: "", ganda: null, centang: [], skala: 4, petak: { a: 4, b: 2 }, tarik: "", tanggal: "",
  });
  const [hash, setHash] = useState("");
  const tab = useRef<(HTMLButtonElement | null)[]>([]);
  const set = (k: Jenis, v: unknown) => setNilai((n) => ({ ...n, [k]: v }));
  const disimpan = JSON.stringify({ [aktif]: nilai[aktif] });
  useEffect(() => {
    let batal = false;
    hex(disimpan).then((h) => { if (!batal) setHash(h); });
    return () => { batal = true; };
  }, [disimpan]);

  function kunciTab(e: React.KeyboardEvent, i: number) {
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? jenis.length - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const j = (n + jenis.length) % jenis.length;
    setAktif(jenis[j].id);
    tab.current[j]?.focus();
  }

  const opsi = [t("Lecture slides", "Slide kuliah"), t("Group chat", "Grup chat"), t("Campus website", "Situs kampus")];
  const petak = nilai.petak as Record<string, number>;
  const centang = nilai.centang as string[];
  return (
    <div className="galeri">
      <div className="tab-galeri" role="tablist" aria-label={t("Question types", "Jenis pertanyaan")}>
        {jenis.map((j, i) => (
          <button key={j.id} type="button" ref={(el) => { tab.current[i] = el; }} role="tab" id={`tab-${j.id}`} aria-selected={aktif === j.id} aria-controls="panel-galeri" tabIndex={aktif === j.id ? 0 : -1} onClick={() => setAktif(j.id)} onKeyDown={(e) => kunciTab(e, i)}>{j.nama}</button>
        ))}
      </div>
      <div className="isi-galeri">
        <div className="kartu soal-galeri" role="tabpanel" id="panel-galeri" aria-labelledby={`tab-${aktif}`} key={aktif}>
          {aktif === "singkat" && (<>
            <label className="tanya" htmlFor="g-singkat">{t("What is your study programme?", "Apa program studi Anda?")}</label>
            <input id="g-singkat" className="isian-galeri" placeholder={t("Your answer", "Jawaban Anda")} value={nilai.singkat as string} onChange={(e) => set("singkat", e.target.value)} maxLength={60} />
          </>)}
          {aktif === "ganda" && (<fieldset><legend className="tanya">{t("Where did you hear about this survey?", "Dari mana Anda tahu survei ini?")}</legend>
            {opsi.map((o) => <label key={o} className="opsi-galeri"><input type="radio" name="g-ganda" checked={nilai.ganda === o} onChange={() => set("ganda", o)} /> {o}</label>)}
          </fieldset>)}
          {aktif === "centang" && (<fieldset><legend className="tanya">{t("Which devices do you use for coursework?", "Perangkat apa yang Anda pakai untuk tugas?")}</legend>
            {[t("Phone", "HP"), "Laptop", "Tablet"].map((o) => (
              <label key={o} className="opsi-galeri"><input type="checkbox" checked={centang.includes(o)} onChange={(e) => set("centang", e.target.checked ? [...centang, o] : centang.filter((x) => x !== o))} /> {o}</label>
            ))}
          </fieldset>)}
          {aktif === "skala" && (<fieldset><legend className="tanya">{t("I found the system easy to use.", "Sistem ini mudah digunakan.")}</legend>
            <div className="skala-galeri">
              <span className="redup kecil">{t("Strongly disagree", "Sangat tidak setuju")}</span>
              {[1, 2, 3, 4, 5].map((n) => <label key={n} className={nilai.skala === n ? "pilih" : ""}><input type="radio" name="g-skala" className="sr" checked={nilai.skala === n} onChange={() => set("skala", n)} />{n}</label>)}
              <span className="redup kecil">{t("Strongly agree", "Sangat setuju")}</span>
            </div>
          </fieldset>)}
          {aktif === "petak" && (<fieldset><legend className="tanya">{t("Rate each part of the course.", "Nilai setiap bagian mata kuliah.")}</legend>
            <table className="petak-galeri">
              <thead><tr><td />{[1, 2, 3, 4, 5].map((n) => <th key={n} scope="col">{n}</th>)}</tr></thead>
              <tbody>{([["a", t("Lectures", "Kuliah")], ["b", t("Assignments", "Tugas")]] as const).map(([k, l]) => (
                <tr key={k}><th scope="row">{l}</th>{[1, 2, 3, 4, 5].map((n) => (
                  <td key={n}><input type="radio" name={`g-petak-${k}`} aria-label={`${l} ${n}`} checked={petak[k] === n} onChange={() => set("petak", { ...petak, [k]: n })} /></td>
                ))}</tr>
              ))}</tbody>
            </table>
          </fieldset>)}
          {aktif === "tarik" && (<>
            <label className="tanya" htmlFor="g-tarik">{t("Which semester are you in?", "Anda semester berapa?")}</label>
            <select id="g-tarik" className="isian-galeri" value={nilai.tarik as string} onChange={(e) => set("tarik", e.target.value)}>
              <option value="">{t("Choose", "Pilih")}</option>
              {["1-2", "3-4", "5-6", "7-8", "9+"].map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </>)}
          {aktif === "tanggal" && (<>
            <label className="tanya" htmlFor="g-tanggal">{t("When did you last fill in a survey?", "Kapan terakhir Anda mengisi survei?")}</label>
            <input id="g-tanggal" type="date" className="isian-galeri" value={nilai.tanggal as string} onChange={(e) => set("tanggal", e.target.value)} />
          </>)}
        </div>
        <div className="simpan-galeri">
          <p className="kecil redup">{t("What gets stored", "Yang disimpan")}</p>
          <pre className="mono">{disimpan}</pre>
          <p className="kecil redup">{t("Its fingerprint (SHA-256)", "Sidik jarinya (SHA-256)")}</p>
          <p className="mono sidik-galeri" aria-live="polite">{hash}</p>
          <p className="kecil redup">{t("Change the answer and the fingerprint changes completely. That is how a quiet edit gets caught.", "Ubah jawabannya, sidik jarinya ikut berubah total. Dengan cara itu perubahan diam-diam ketahuan.")}</p>
        </div>
      </div>
    </div>
  );
}
