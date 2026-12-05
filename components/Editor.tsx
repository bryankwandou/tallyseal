"use client";

import { useEffect, useRef, useState } from "react";
import type { Bagian, Item, JenisItem, Rumus, Skema } from "@/lib/skema";

type T = (en: string, id: string) => string;

const JENIS: { id: JenisItem; en: string; idn: string }[] = [
  { id: "singkat", en: "Short answer", idn: "Jawaban singkat" },
  { id: "paragraf", en: "Paragraph", idn: "Paragraf" },
  { id: "pilihan", en: "Multiple choice", idn: "Pilihan ganda" },
  { id: "centang", en: "Checkboxes", idn: "Kotak centang" },
  { id: "dropdown", en: "Dropdown", idn: "Dropdown" },
  { id: "skala", en: "Linear scale", idn: "Skala linear" },
  { id: "petak_pilihan", en: "Multiple choice grid", idn: "Petak pilihan ganda" },
  { id: "petak_centang", en: "Checkbox grid", idn: "Petak kotak centang" },
  { id: "tanggal", en: "Date", idn: "Tanggal" },
  { id: "waktu", en: "Time", idn: "Waktu" },
  { id: "angka", en: "Number", idn: "Angka" },
  { id: "email", en: "Email", idn: "Email" },
  { id: "telepon", en: "Phone number", idn: "Nomor telepon" },
  { id: "url", en: "Website link", idn: "Tautan situs" },
  { id: "peringkat", en: "Ranking", idn: "Peringkat" },
  { id: "info", en: "Title and description", idn: "Judul dan deskripsi" },
];

const acak = (awal: string) => awal + Math.random().toString(36).slice(2, 7);

function itemBaru(jenis: JenisItem): Item {
  const it: Item = { id: acak("q"), jenis, judul: "" };
  if (["pilihan", "centang", "dropdown"].includes(jenis)) it.opsi = [{ id: "o1", label: "Option 1" }, { id: "o2", label: "Option 2" }];
  if (jenis === "peringkat") it.opsi = [{ id: "o1", label: "Option 1" }, { id: "o2", label: "Option 2" }, { id: "o3", label: "Option 3" }];
  if (jenis === "skala") it.skala = { min: 1, maks: 5, labelMin: "", labelMaks: "" };
  if (jenis === "petak_pilihan" || jenis === "petak_centang") { it.baris = [{ id: "r1", label: "Row 1" }]; it.kolom = [{ id: "c1", label: "Column 1" }, { id: "c2", label: "Column 2" }]; }
  return it;
}

export default function Editor({ formId, awal, csrf, bahasa, adaPerubahan, slug, terbit }: { formId: string; awal: Skema; csrf: string; bahasa: "en" | "id"; adaPerubahan: boolean; slug: string; terbit: boolean }) {
  const t: T = (en, id) => (bahasa === "id" ? id : en);
  const [s, setS] = useState<Skema>(awal);
  const [status, setStatus] = useState<"tersimpan" | "menyimpan" | "berubah" | "galat">("tersimpan");
  const [belumTerbit, setBelumTerbit] = useState(adaPerubahan || !terbit);
  const [pesan, setPesan] = useState("");
  const pertama = useRef(true);

  // Simpan otomatis 800 ms setelah perubahan terakhir.
  useEffect(() => {
    if (pertama.current) { pertama.current = false; return; }
    setStatus("berubah");
    const h = setTimeout(simpan, 800);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s]);

  async function simpan(): Promise<boolean> {
    setStatus("menyimpan");
    const r = await fetch(`/api/form/${formId}`, { method: "PUT", headers: { "Content-Type": "application/json", "x-csrf": csrf }, body: JSON.stringify({ skema: s }) }).catch(() => null);
    if (!r?.ok) { setStatus("galat"); return false; }
    setStatus("tersimpan");
    setBelumTerbit(true);
    return true;
  }

  async function terbitkan() {
    if (!(await simpan())) return;
    const r = await fetch(`/api/form/${formId}`, { method: "POST", headers: { "Content-Type": "application/json", "x-csrf": csrf }, body: JSON.stringify({ aksi: "terbitkan" }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setBelumTerbit(false); setPesan(j.baru ? t(`Published as version ${j.versi}.`, `Diterbitkan sebagai versi ${j.versi}.`) : t("No changes since the last version.", "Tidak ada perubahan sejak versi terakhir.")); }
    else setPesan(t("Publishing failed.", "Gagal menerbitkan."));
  }

  const ubahS = (f: (x: Skema) => Skema) => setS((x) => f(structuredClone(x)));
  const ubahBagian = (bi: number, f: (b: Bagian) => void) => ubahS((x) => { f(x.bagian[bi]); return x; });
  const ubahItem = (bi: number, ii: number, f: (it: Item) => void) => ubahS((x) => { f(x.bagian[bi].item[ii]); return x; });
  const pindah = <X,>(a: X[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; };
  const tujuan = [{ v: "", l: t("Continue to next section", "Lanjut ke bagian berikutnya") }, ...s.bagian.map((b, i) => ({ v: b.id, l: `${t("Go to section", "Ke bagian")} ${i + 1}${b.judul ? ` (${b.judul.slice(0, 30)})` : ""}` })), { v: "kirim", l: t("Submit form", "Kirim formulir") }];
  const semuaRef = s.bagian.flatMap((b) => b.item).flatMap((it) => (it.jenis === "petak_pilihan" ? (it.baris || []).map((r) => `${it.id}:${r.id}`) : ["skala", "pilihan", "dropdown", "centang", "angka"].includes(it.jenis) ? [it.id] : []));

  return (
    <div className="editor" style={{ ["--tema" as string]: s.tema?.warna || "#1f5f8b" }}>
      <div className="bilah-editor">
        <span className="redup kecil" role="status">
          {status === "menyimpan" ? t("Saving…", "Menyimpan…") : status === "berubah" ? t("Unsaved changes", "Belum tersimpan") : status === "galat" ? t("Save failed", "Gagal menyimpan") : t("All changes saved", "Semua perubahan tersimpan")}
          {belumTerbit ? ` · ${t("not published yet", "belum diterbitkan")}` : ""}
        </span>
        <div className="baris-tombol">
          <a className="tombol-kedua" href={`/dasbor/f/${formId}/pratinjau`} target="_blank" rel="noopener">{t("Preview", "Pratinjau")}</a>
          <button type="button" className="tombol-utama" onClick={terbitkan}>{t("Publish", "Terbitkan")}</button>
        </div>
      </div>
      {pesan && <p className="catatan-pratinjau" role="status">{pesan} {!belumTerbit && <a href={`/f/${slug}`} target="_blank" rel="noopener">/f/{slug}</a>}</p>}

      <section className="kartu kartu-judul">
        <input className="isian-judul" value={s.judul} onChange={(e) => ubahS((x) => ({ ...x, judul: e.target.value }))} placeholder={t("Form title", "Judul formulir")} aria-label={t("Form title", "Judul formulir")} />
        <textarea className="isian-garis" rows={3} value={s.deskripsi || ""} onChange={(e) => ubahS((x) => ({ ...x, deskripsi: e.target.value }))} placeholder={t("Form description", "Deskripsi formulir")} aria-label={t("Form description", "Deskripsi formulir")} style={{ overflow: "auto" }} />
        <div className="grid-pengaturan">
          <label className="medan">{t("Form language", "Bahasa formulir")}
            <select value={s.bahasa} onChange={(e) => ubahS((x) => ({ ...x, bahasa: e.target.value as "en" | "id" }))}><option value="en">English</option><option value="id">Bahasa Indonesia</option></select>
          </label>
          <label className="medan">{t("Theme colour", "Warna tema")}
            <input type="color" value={s.tema?.warna || "#1f5f8b"} onChange={(e) => ubahS((x) => ({ ...x, tema: { ...x.tema, warna: e.target.value } }))} />
          </label>
          <label className="medan">{t("Header image URL (https)", "URL gambar header (https)")}
            <input value={s.tema?.gambar || ""} onChange={(e) => ubahS((x) => ({ ...x, tema: { ...x.tema, gambar: e.target.value } }))} placeholder="https://" />
          </label>
        </div>
        <label className="baris-centang"><input type="checkbox" checked={!!s.persetujuan?.aktif} onChange={(e) => ubahS((x) => ({ ...x, persetujuan: { teks: x.persetujuan?.teks || "", aktif: e.target.checked } }))} /> <span>{t("Ask for consent before the first question", "Minta persetujuan sebelum pertanyaan pertama")}</span></label>
        {s.persetujuan?.aktif && <input className="isian-garis" value={s.persetujuan.teks} onChange={(e) => ubahS((x) => ({ ...x, persetujuan: { aktif: true, teks: e.target.value } }))} placeholder={t("Consent statement", "Pernyataan persetujuan")} />}
        <label className="medan">{t("Confirmation message", "Pesan konfirmasi")}<input value={s.konfirmasi || ""} onChange={(e) => ubahS((x) => ({ ...x, konfirmasi: e.target.value }))} /></label>
      </section>

      {s.bagian.map((b, bi) => (
        <div key={b.id} className="blok-bagian">
          <div className="label-bagian">{t("Section", "Bagian")} {bi + 1} / {s.bagian.length}</div>
          <section className="kartu kartu-bagian">
            <input className="isian-judul kecil" value={b.judul || ""} onChange={(e) => ubahBagian(bi, (x) => { x.judul = e.target.value; })} placeholder={t("Section title (optional)", "Judul bagian (opsional)")} aria-label={t("Section title", "Judul bagian")} />
            <textarea className="isian-garis" rows={2} value={b.deskripsi || ""} onChange={(e) => ubahBagian(bi, (x) => { x.deskripsi = e.target.value; })} placeholder={t("Description (optional)", "Deskripsi (opsional)")} style={{ overflow: "auto" }} />
            <div className="baris-tombol kecil">
              <button type="button" className="tautan" onClick={() => ubahS((x) => { pindah(x.bagian, bi, -1); return x; })} disabled={bi === 0}>{t("Move up", "Naik")}</button>
              <button type="button" className="tautan" onClick={() => ubahS((x) => { pindah(x.bagian, bi, 1); return x; })} disabled={bi === s.bagian.length - 1}>{t("Move down", "Turun")}</button>
              {s.bagian.length > 1 && <button type="button" className="tautan tegas" onClick={() => ubahS((x) => { x.bagian.splice(bi, 1); return x; })}>{t("Delete section", "Hapus bagian")}</button>}
            </div>
          </section>
          {b.item.map((it, ii) => (
            <EditorItem key={it.id} it={it} t={t} tujuan={tujuan}
              ubah={(f) => ubahItem(bi, ii, f)}
              naik={() => ubahBagian(bi, (x) => pindah(x.item, ii, -1))}
              turun={() => ubahBagian(bi, (x) => pindah(x.item, ii, 1))}
              hapus={() => ubahBagian(bi, (x) => { x.item.splice(ii, 1); })}
              gandakan={() => ubahBagian(bi, (x) => { x.item.splice(ii + 1, 0, { ...structuredClone(it), id: acak("q") }); })}
              ganti={(j) => ubahBagian(bi, (x) => { const baru = itemBaru(j); x.item[ii] = { ...baru, id: it.id, judul: it.judul, deskripsi: it.deskripsi, wajib: it.wajib, opsi: baru.opsi && it.opsi ? it.opsi : baru.opsi }; })}
            />
          ))}
          <div className="baris-tombol tambah">
            <select aria-label={t("Add question", "Tambah pertanyaan")} value="" onChange={(e) => { const j = e.target.value as JenisItem; if (j) ubahBagian(bi, (x) => { x.item.push(itemBaru(j)); }); }}>
              <option value="">{t("+ Add question", "+ Tambah pertanyaan")}</option>
              {JENIS.map((j) => <option key={j.id} value={j.id}>{bahasa === "id" ? j.idn : j.en}</option>)}
            </select>
            <label className="medan sebaris">{t("After this section", "Setelah bagian ini")}
              <select value={b.setelah || ""} onChange={(e) => ubahBagian(bi, (x) => { x.setelah = e.target.value || undefined; })}>
                {tujuan.filter((x) => x.v !== b.id).map((x) => <option key={x.v} value={x.v}>{x.l}</option>)}
              </select>
            </label>
          </div>
        </div>
      ))}
      <button type="button" className="tombol-kedua" onClick={() => ubahS((x) => { x.bagian.push({ id: acak("b"), judul: "", item: [] }); return x; })}>{t("+ Add section", "+ Tambah bagian")}</button>

      <EditorSkor s={s} t={t} refs={semuaRef} ubah={(f) => ubahS((x) => { x.skor = f(x.skor || {}); return x; })} />
    </div>
  );
}

function EditorItem({ it, t, tujuan, ubah, naik, turun, hapus, gandakan, ganti }: {
  it: Item; t: T; tujuan: { v: string; l: string }[]; ubah: (f: (it: Item) => void) => void; naik: () => void; turun: () => void; hapus: () => void; gandakan: () => void; ganti: (j: JenisItem) => void;
}) {
  const v = it.validasi || {};
  const setV = (k: keyof NonNullable<Item["validasi"]>, val: string) => ubah((x) => {
    x.validasi = { ...(x.validasi || {}) };
    if (val === "") delete (x.validasi as Record<string, unknown>)[k];
    else (x.validasi as Record<string, unknown>)[k] = k === "pola" || k === "pesan" ? val : Number(val);
  });
  return (
    <section className="kartu kartu-edit-item">
      <div className="kepala-item">
        <textarea className="isian-garis judul-item" rows={1} value={it.judul} onChange={(e) => ubah((x) => { x.judul = e.target.value; })} placeholder={it.jenis === "info" ? t("Title", "Judul") : t("Question", "Pertanyaan")} aria-label={t("Question", "Pertanyaan")} style={{ overflow: "auto" }} />
        <select value={it.jenis} onChange={(e) => ganti(e.target.value as JenisItem)} aria-label={t("Question type", "Jenis pertanyaan")}>
          {JENIS.map((j) => <option key={j.id} value={j.id}>{t(j.en, j.idn)}</option>)}
        </select>
      </div>
      <textarea className="isian-garis kecil" rows={1} value={it.deskripsi || ""} onChange={(e) => ubah((x) => { x.deskripsi = e.target.value; })} placeholder={t("Description (optional)", "Deskripsi (opsional)")} style={{ overflow: "auto" }} />

      {it.opsi && (
        <div className="daftar-edit-opsi">
          {it.opsi.map((o, oi) => (
            <div className="edit-opsi" key={oi}>
              <span className={`tanda-opsi ${it.jenis}`} aria-hidden />
              <input className="isian-garis" value={o.label} onChange={(e) => ubah((x) => { x.opsi![oi].label = e.target.value; })} aria-label={`${t("Option", "Opsi")} ${oi + 1}`} />
              {it.jenis !== "peringkat" && <input className="isian-skor" type="number" step="any" value={o.skor ?? ""} onChange={(e) => ubah((x) => { x.opsi![oi].skor = e.target.value === "" ? undefined : Number(e.target.value); })} placeholder={t("score", "skor")} aria-label={t("Score", "Skor")} />}
              {it.lompatAktif && (
                <select value={o.lompat || ""} onChange={(e) => ubah((x) => { x.opsi![oi].lompat = e.target.value || undefined; })} aria-label={t("Go to", "Lompat ke")}>
                  {tujuan.map((x) => <option key={x.v} value={x.v === "" ? "lanjut" : x.v}>{x.l}</option>)}
                </select>
              )}
              <button type="button" className="tombol-ikon" onClick={() => ubah((x) => { x.opsi!.splice(oi, 1); })} aria-label={t("Remove option", "Hapus opsi")} disabled={it.opsi!.length <= 1}>×</button>
            </div>
          ))}
          <div className="baris-tombol kecil">
            <button type="button" className="tautan" onClick={() => ubah((x) => { x.opsi!.push({ id: acak("o"), label: `${t("Option", "Opsi")} ${x.opsi!.length + 1}` }); })}>{t("Add option", "Tambah opsi")}</button>
            {it.jenis !== "dropdown" && it.jenis !== "peringkat" && <label className="baris-centang"><input type="checkbox" checked={!!it.lainnya} onChange={(e) => ubah((x) => { x.lainnya = e.target.checked || undefined; })} /> <span>{t('Add "Other"', 'Tambah "Lainnya"')}</span></label>}
            <label className="baris-centang"><input type="checkbox" checked={!!it.acak} onChange={(e) => ubah((x) => { x.acak = e.target.checked || undefined; })} /> <span>{t("Shuffle option order", "Acak urutan opsi")}</span></label>
            {(it.jenis === "pilihan" || it.jenis === "dropdown") && <label className="baris-centang"><input type="checkbox" checked={!!it.lompatAktif} onChange={(e) => ubah((x) => { x.lompatAktif = e.target.checked || undefined; })} /> <span>{t("Go to section based on answer", "Buka bagian berdasarkan jawaban")}</span></label>}
          </div>
        </div>
      )}

      {it.jenis === "skala" && it.skala && (
        <div className="grid-pengaturan">
          <label className="medan">{t("From", "Dari")}<select value={it.skala.min} onChange={(e) => ubah((x) => { x.skala!.min = Number(e.target.value); if (x.skala!.min !== 1) delete x.skala!.bintang; })}><option value={0}>0</option><option value={1}>1</option></select></label>
          <label className="medan">{t("To", "Sampai")}<select value={it.skala.maks} onChange={(e) => ubah((x) => { x.skala!.maks = Number(e.target.value); })}>{[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <label className="medan">{t("Left label", "Label kiri")}<input value={it.skala.labelMin || ""} onChange={(e) => ubah((x) => { x.skala!.labelMin = e.target.value; })} /></label>
          <label className="medan">{t("Right label", "Label kanan")}<input value={it.skala.labelMaks || ""} onChange={(e) => ubah((x) => { x.skala!.labelMaks = e.target.value; })} /></label>
          <label className="baris-centang"><input type="checkbox" checked={!!it.skala.bintang} disabled={it.skala.min !== 1} onChange={(e) => ubah((x) => { if (e.target.checked) x.skala!.bintang = true; else delete x.skala!.bintang; })} /> <span>{t("Show as stars (scale must start at 1)", "Tampilkan sebagai bintang (skala harus mulai dari 1)")}</span></label>
          <button type="button" className="tautan" onClick={() => ubah((x) => { x.skala = { min: 0, maks: 10, labelMin: t("Not at all likely", "Sangat tidak mungkin"), labelMaks: t("Extremely likely", "Sangat mungkin") }; })}>{t("Use Net Promoter Score (0 to 10, NPS shown in the summary)", "Pakai Net Promoter Score (0 sampai 10, NPS tampil di ringkasan)")}</button>
        </div>
      )}

      {(it.jenis === "petak_pilihan" || it.jenis === "petak_centang") && (
        <div className="grid-dua">
          <div>
            <p className="judul-kecil">{t("Rows", "Baris")}</p>
            {(it.baris || []).map((r, ri) => (
              <div className="edit-opsi" key={ri}>
                <input className="isian-garis" value={r.label} onChange={(e) => ubah((x) => { x.baris![ri].label = e.target.value; })} aria-label={`${t("Row", "Baris")} ${ri + 1}`} />
                <button type="button" className="tombol-ikon" onClick={() => ubah((x) => { x.baris!.splice(ri, 1); })} disabled={(it.baris || []).length <= 1} aria-label={t("Remove row", "Hapus baris")}>×</button>
              </div>
            ))}
            <button type="button" className="tautan" onClick={() => ubah((x) => { x.baris!.push({ id: acak("r"), label: `${t("Row", "Baris")} ${x.baris!.length + 1}` }); })}>{t("Add row", "Tambah baris")}</button>
          </div>
          <div>
            <p className="judul-kecil">{t("Columns", "Kolom")}</p>
            {(it.kolom || []).map((c, ci) => (
              <div className="edit-opsi" key={ci}>
                <input className="isian-garis" value={c.label} onChange={(e) => ubah((x) => { x.kolom![ci].label = e.target.value; })} aria-label={`${t("Column", "Kolom")} ${ci + 1}`} />
                <input className="isian-skor" type="number" step="any" value={c.skor ?? ""} onChange={(e) => ubah((x) => { x.kolom![ci].skor = e.target.value === "" ? undefined : Number(e.target.value); })} placeholder={t("score", "skor")} aria-label={t("Score", "Skor")} />
                <button type="button" className="tombol-ikon" onClick={() => ubah((x) => { x.kolom!.splice(ci, 1); })} disabled={(it.kolom || []).length <= 1} aria-label={t("Remove column", "Hapus kolom")}>×</button>
              </div>
            ))}
            <button type="button" className="tautan" onClick={() => ubah((x) => { x.kolom!.push({ id: acak("c"), label: `${t("Column", "Kolom")} ${x.kolom!.length + 1}` }); })}>{t("Add column", "Tambah kolom")}</button>
          </div>
        </div>
      )}

      {it.jenis === "info" && (
        <div className="baris-tombol kecil">
          <label className="baris-centang"><input type="checkbox" checked={!!it.tabel} onChange={(e) => ubah((x) => { x.tabel = e.target.checked || undefined; })} /> <span>{t('Show "Label | Value" lines as a table', 'Tampilkan baris "Label | Isi" sebagai tabel')}</span></label>
          <label className="baris-centang"><input type="checkbox" checked={!!it.lipat} onChange={(e) => ubah((x) => { x.lipat = e.target.checked || undefined; })} /> <span>{t("Collapsible", "Bisa dibuka/tutup")}</span></label>
        </div>
      )}

      {["singkat", "paragraf", "email", "angka", "centang"].includes(it.jenis) && (
        <details className="validasi">
          <summary>{t("Response validation", "Validasi jawaban")}</summary>
          <div className="grid-pengaturan">
            {(it.jenis === "singkat" || it.jenis === "paragraf") && <>
              <label className="medan">{t("Min length", "Panjang minimal")}<input type="number" value={v.minPanjang ?? ""} onChange={(e) => setV("minPanjang", e.target.value)} /></label>
              <label className="medan">{t("Max length", "Panjang maksimal")}<input type="number" value={v.maksPanjang ?? ""} onChange={(e) => setV("maksPanjang", e.target.value)} /></label>
              <label className="medan">{t("Pattern (regular expression)", "Pola (regex)")}<input value={v.pola ?? ""} onChange={(e) => setV("pola", e.target.value)} placeholder="[0-9]{7}" /></label>
            </>}
            {it.jenis === "angka" && <>
              <label className="medan">Min<input type="number" value={v.min ?? ""} onChange={(e) => setV("min", e.target.value)} /></label>
              <label className="medan">Max<input type="number" value={v.maks ?? ""} onChange={(e) => setV("maks", e.target.value)} /></label>
              <label className="baris-centang"><input type="checkbox" checked={!!v.bulat} onChange={(e) => ubah((x) => { x.validasi = { ...(x.validasi || {}), bulat: e.target.checked || undefined }; })} /> <span>{t("Whole number", "Bilangan bulat")}</span></label>
            </>}
            {it.jenis === "centang" && <>
              <label className="medan">{t("Select at least", "Pilih minimal")}<input type="number" value={v.minCentang ?? ""} onChange={(e) => setV("minCentang", e.target.value)} /></label>
              <label className="medan">{t("Select at most", "Pilih maksimal")}<input type="number" value={v.maksCentang ?? ""} onChange={(e) => setV("maksCentang", e.target.value)} /></label>
            </>}
            <label className="medan">{t("Custom error text", "Pesan galat sendiri")}<input value={v.pesan ?? ""} onChange={(e) => setV("pesan", e.target.value)} /></label>
          </div>
        </details>
      )}

      <div className="kaki-item">
        <span className="redup kecil mono" title={t("Question ID, used in scoring and prefill links", "ID pertanyaan, dipakai untuk skor dan tautan isian otomatis")}>{it.id}</span>
        <div className="baris-tombol">
          <button type="button" className="tautan" onClick={naik}>{t("Up", "Naik")}</button>
          <button type="button" className="tautan" onClick={turun}>{t("Down", "Turun")}</button>
          <button type="button" className="tautan" onClick={gandakan}>{t("Duplicate", "Gandakan")}</button>
          <button type="button" className="tautan tegas" onClick={hapus}>{t("Delete", "Hapus")}</button>
          {it.jenis !== "info" && <label className="sakelar kecil"><span>{t("Required", "Wajib")}</span><button type="button" role="switch" aria-checked={!!it.wajib} className="saklar" onClick={() => ubah((x) => { x.wajib = !x.wajib || undefined; })}><span /></button></label>}
        </div>
      </div>
    </section>
  );
}

function EditorRumus({ r, t, refs, ubah, hapus }: { r: Rumus; t: T; refs: string[]; ubah: (r: Rumus) => void; hapus?: () => void }) {
  return (
    <div className="kartu-rumus">
      <div className="grid-pengaturan">
        <label className="medan">{t("Name", "Nama")}<input value={r.nama} onChange={(e) => ubah({ ...r, nama: e.target.value })} /></label>
        <label className="medan">{t("Aggregate", "Agregat")}<select value={r.agregat} onChange={(e) => ubah({ ...r, agregat: e.target.value as "jumlah" | "rerata" })}><option value="jumlah">{t("Sum", "Jumlah")}</option><option value="rerata">{t("Mean", "Rerata")}</option></select></label>
        <label className="medan">{t("Add to each item", "Tambah ke tiap item")}<input type="number" step="any" value={r.offsetItem ?? 0} onChange={(e) => ubah({ ...r, offsetItem: Number(e.target.value) })} /></label>
        <label className="medan">{t("Multiplier", "Pengali")}<input type="number" step="any" value={r.pengali ?? 1} onChange={(e) => ubah({ ...r, pengali: Number(e.target.value) })} /></label>
        <label className="medan">{t("Offset", "Tambahan akhir")}<input type="number" step="any" value={r.offset ?? 0} onChange={(e) => ubah({ ...r, offset: Number(e.target.value) })} /></label>
      </div>
      <fieldset className="pilih-item">
        <legend className="kecil redup">{t("Items", "Item")}</legend>
        {refs.map((ref) => (
          <label key={ref} className="baris-centang kecil"><input type="checkbox" checked={r.item.includes(ref)} onChange={(e) => ubah({ ...r, item: e.target.checked ? [...r.item, ref] : r.item.filter((x) => x !== ref) })} /> <span className="mono">{ref}</span></label>
        ))}
      </fieldset>
      <p className="redup kecil">{t("Result = aggregate of (item value + per-item addition) × multiplier + offset. Reverse-coded items are flipped first (min + max − value).", "Hasil = agregat (nilai item + tambahan per item) × pengali + tambahan akhir. Item terbalik dibalik dulu (min + maks − nilai).")}</p>
      {hapus && <button type="button" className="tautan tegas" onClick={hapus}>{t("Remove", "Hapus")}</button>}
    </div>
  );
}

function EditorSkor({ s, t, refs, ubah }: { s: Skema; t: T; refs: string[]; ubah: (f: (k: NonNullable<Skema["skor"]>) => NonNullable<Skema["skor"]>) => void }) {
  const k = s.skor || {};
  return (
    <details className="kartu" open={!!s.skor?.total}>
      <summary className="judul-kartu">{t("Scoring", "Skor")}</summary>
      <p className="redup kecil">{t("Optional. Set option scores on each question, then define a total score and subscales here.", "Opsional. Atur skor opsi di tiap pertanyaan, lalu tentukan skor total dan subskala di sini.")}</p>
      <fieldset className="pilih-item">
        <legend className="kecil redup">{t("Reverse-coded items", "Item terbalik")}</legend>
        {refs.map((ref) => (
          <label key={ref} className="baris-centang kecil"><input type="checkbox" checked={!!k.terbalik?.includes(ref)} onChange={(e) => ubah((x) => ({ ...x, terbalik: e.target.checked ? [...(x.terbalik || []), ref] : (x.terbalik || []).filter((y) => y !== ref) }))} /> <span className="mono">{ref}</span></label>
        ))}
      </fieldset>
      <h3 className="judul-kecil">{t("Total score", "Skor total")}</h3>
      {k.total ? <EditorRumus r={k.total} t={t} refs={refs} ubah={(r) => ubah((x) => ({ ...x, total: r }))} hapus={() => ubah((x) => { const y = { ...x }; delete y.total; return y; })} />
        : <button type="button" className="tautan" onClick={() => ubah((x) => ({ ...x, total: { id: "total", nama: t("Total score", "Skor total"), item: [], agregat: "jumlah", offsetItem: 0, pengali: 1, offset: 0 } }))}>{t("Add total score", "Tambah skor total")}</button>}
      <h3 className="judul-kecil">{t("Subscales", "Subskala")}</h3>
      {(k.subskala || []).map((r, i) => (
        <EditorRumus key={i} r={r} t={t} refs={refs} ubah={(nr) => ubah((x) => ({ ...x, subskala: (x.subskala || []).map((y, j) => (j === i ? nr : y)) }))} hapus={() => ubah((x) => ({ ...x, subskala: (x.subskala || []).filter((_, j) => j !== i) }))} />
      ))}
      <button type="button" className="tautan" onClick={() => ubah((x) => ({ ...x, subskala: [...(x.subskala || []), { id: acak("sub"), nama: t("Subscale", "Subskala"), item: [], agregat: "rerata", offsetItem: 0, pengali: 1, offset: 0 }] }))}>{t("Add subscale", "Tambah subskala")}</button>
    </details>
  );
}
