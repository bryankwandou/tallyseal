"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { KIRIM, bagianBerikut, periksaBagian, type Galat } from "@/lib/mesin";
import { KUNCI_SETUJU, LAIN, type Item, type Jawaban, type NilaiJawaban, type Skema } from "@/lib/skema";
import { kamus, type Kamus } from "@/lib/i18n";

interface Bukti {
  id: string; urut: number; waktu: string; hash_isi: string; hash_rantai: string; rantai: string;
  jangkar?: { signature?: string | null; status: string } | null;
}

interface Props {
  skema: Skema;
  slug: string;
  bahasa: "en" | "id";
  uji?: boolean;
  pratinjau?: boolean;
  isiAwal?: Jawaban;
  hashSkema?: string;
  /** Sembunyikan baris jangkar blockchain dari bukti responden (jangkar tetap dicatat dan bisa diperiksa peneliti). */
  tanpaJangkar?: boolean;
  /** Alamat https tujuan setelah tanggapan tersimpan. */
  alihkan?: string | null;
}

const acakDenganBenih = <T,>(arr: T[], benih: number): T[] => {
  const a = arr.slice();
  let s = benih || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const kunciUuid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

function teksGalat(k: Kamus, g?: Galat): string {
  if (!g) return "";
  if (g.pesan && g.kode !== "wajib" && g.kode !== "setuju") return g.pesan;
  const f = k.galat[g.kode] as string | ((n: number) => string);
  return typeof f === "function" ? f(g.nilai ?? 0) : f;
}

export default function Formulir({ skema, slug, bahasa, uji = false, pratinjau = false, isiAwal, hashSkema = "", tanpaJangkar = false, alihkan = null }: Props) {
  const k = kamus(bahasa);
  const kunciDraf = `tallyseal:draf:${slug}:${hashSkema.slice(0, 12)}${uji ? ":uji" : ""}`;
  const [jawaban, setJawaban] = useState<Jawaban>(isiAwal || {});
  const [idx, setIdx] = useState(0);
  const [riwayat, setRiwayat] = useState<number[]>([]);
  const [galat, setGalat] = useState<Record<string, Galat>>({});
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState("");
  const [bukti, setBukti] = useState<Bukti | null>(null);
  const [kunci, setKunci] = useState("");
  const [dialog, setDialog] = useState(false);
  const [benih, setBenih] = useState(1);
  const [tersalin, setTersalin] = useState(false);
  const atas = useRef<HTMLDivElement>(null);
  const muat = useRef(false);

  // Muat draf dari localStorage satu kali.
  useEffect(() => {
    setBenih(Math.floor(Math.random() * 100000) + 1);
    if (pratinjau) { setKunci(kunciUuid()); muat.current = true; return; }
    try {
      const d = JSON.parse(localStorage.getItem(kunciDraf) || "null");
      if (d && typeof d === "object") {
        if (d.jawaban && !isiAwal) setJawaban(d.jawaban);
        if (Number.isInteger(d.idx) && d.idx < skema.bagian.length) setIdx(d.idx);
        if (Array.isArray(d.riwayat)) setRiwayat(d.riwayat.filter((x: unknown) => Number.isInteger(x)));
        if (typeof d.kunci === "string") setKunci(d.kunci);
        else setKunci(kunciUuid());
      } else setKunci(kunciUuid());
    } catch { setKunci(kunciUuid()); }
    muat.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!muat.current || pratinjau || bukti) return;
    try { localStorage.setItem(kunciDraf, JSON.stringify({ jawaban, idx, riwayat, kunci })); } catch { /* penyimpanan peramban tidak tersedia */ }
  }, [jawaban, idx, riwayat, kunci, kunciDraf, pratinjau, bukti]);

  // Pengalihan setelah kirim: tunggu sebentar agar responden sempat melihat bahwa jawabannya tersimpan.
  useEffect(() => {
    if (!bukti || !alihkan || pratinjau) return;
    const w = setTimeout(() => { location.href = alihkan; }, 4000);
    return () => clearTimeout(w);
  }, [bukti, alihkan, pratinjau]);

  const bagian = skema.bagian[idx];
  const berikut = useMemo(() => bagianBerikut(skema, idx, jawaban), [skema, idx, jawaban]);
  const terakhir = berikut === KIRIM;
  const totalHalaman = skema.bagian.length;

  function ubah(id: string, v: NilaiJawaban | undefined) {
    setJawaban((j) => {
      const n = { ...j };
      if (v === undefined || v === "" || (Array.isArray(v) && !v.length)) delete n[id];
      else n[id] = v;
      return n;
    });
    setGalat((g) => { if (!g[id]) return g; const n = { ...g }; delete n[id]; return n; });
    setPesan("");
  }

  function gulirKeGalat(g: Record<string, Galat>) {
    const urutan = [KUNCI_SETUJU, ...bagian.item.map((i) => i.id)];
    const pertama = urutan.find((id) => g[id]);
    if (!pertama) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(`q-${pertama}`);
      el?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      (el?.querySelector("input,textarea,select,button") as HTMLElement | null)?.focus({ preventScroll: true });
    });
  }

  function keAtas() {
    atas.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function lanjut() {
    const g = periksaBagian(skema, idx, jawaban);
    setGalat(g);
    if (Object.keys(g).length) return gulirKeGalat(g);
    if (berikut === KIRIM) return kirim();
    setRiwayat((r) => [...r, idx]);
    setIdx(berikut);
    keAtas();
  }

  function mundur() {
    setRiwayat((r) => {
      const n = r.slice();
      const p = n.pop();
      if (p !== undefined) setIdx(p);
      return n;
    });
    setGalat({});
    keAtas();
  }

  async function kirim() {
    if (pratinjau) { setPesan(k.pratinjau); return; }
    setSibuk(true);
    setPesan("");
    try {
      const r = await fetch(`/api/f/${encodeURIComponent(slug)}/kirim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jawaban, uji, bahasa, kunci }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (j.galat) {
          setGalat(j.galat);
          // Kembali ke bagian pertama yang punya galat.
          const i = skema.bagian.findIndex((b, bi) => (bi === 0 && j.galat[KUNCI_SETUJU]) || b.item.some((it) => j.galat[it.id]));
          if (i >= 0 && i !== idx) setIdx(i);
          setPesan(k.galat.wajib);
        } else setPesan((k.tutup as Record<string, string>)[j.kode] || j.pesan || k.kirimGagal);
        return;
      }
      setBukti(j);
      try { localStorage.removeItem(kunciDraf); } catch { /* abaikan */ }
      keAtas();
    } catch {
      setPesan(k.kirimGagal);
    } finally {
      setSibuk(false);
    }
  }

  function kosongkan() {
    setJawaban({});
    setGalat({});
    setIdx(0);
    setRiwayat([]);
    setDialog(false);
    setKunci(kunciUuid());
    try { localStorage.removeItem(kunciDraf); } catch { /* abaikan */ }
    keAtas();
  }

  function lagi() {
    setBukti(null);
    setJawaban({});
    setIdx(0);
    setRiwayat([]);
    setKunci(kunciUuid());
    keAtas();
  }

  const warna = skema.tema?.warna || "#1f5f8b";
  const gaya = { ["--tema" as string]: warna } as React.CSSProperties;

  const kartuJudul = (
    <header className="kartu kartu-judul">
      {skema.tema?.gambar && <img className="gambar-tema" src={skema.tema.gambar} alt="" />}
      <h1>{skema.judul}</h1>
      {skema.deskripsi && <Teks teks={skema.deskripsi} className="deskripsi-form" />}
      {!bukti && <p className="tanda-wajib"><span className="bintang" aria-hidden>*</span> {k.wajibTanda}</p>}
    </header>
  );

  if (bukti) {
    const tautanCek = `/v/${encodeURIComponent(slug)}?id=${encodeURIComponent(bukti.id)}&hash=${bukti.hash_isi}`;
    const waktu = new Date(bukti.waktu);
    const teksBukti = `${skema.judul}\n${k.idTanggapan}: ${bukti.id}\n${k.waktuServer}: ${bukti.waktu}\n${k.sidikJari}: ${bukti.hash_isi}\n${k.hashRantai}: ${bukti.hash_rantai}${!tanpaJangkar && bukti.jangkar?.signature ? `\nSolana devnet:${bukti.jangkar.signature}` : ""}`;
    return (
      <div className="halaman-form" style={gaya} ref={atas}>
        <div className="kolom-form">
          <section className="kartu kartu-judul muncul-kartu" aria-live="polite">
            <h1>{skema.judul}</h1>
            <p className="terekam">{skema.konfirmasi && skema.konfirmasi !== k.terekam ? skema.konfirmasi : k.terekam}</p>
            <svg className="centang-selesai" viewBox="0 0 52 52" aria-hidden><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
            {alihkan && !pratinjau && <p className="redup">{k.dialihkan(new URL(alihkan).hostname)} <a href={alihkan}>{k.lanjutSekarang}</a></p>}
            <details className="detail-bukti">
              <summary>{k.rincianBukti}</summary>
              <dl className="bukti">
              <dt>{k.idTanggapan}</dt><dd className="mono">{bukti.id}</dd>
              <dt>{k.waktuServer}</dt>
              <dd>{waktu.toLocaleString(bahasa === "id" ? "id-ID" : "en-GB", { dateStyle: "long", timeStyle: "medium", timeZone: "Asia/Makassar" })} WITA <span className="redup mono">({bukti.waktu})</span></dd>
              <dt>{k.nomorUrut}</dt><dd className="mono">{bukti.rantai === "uji" ? "uji · " : ""}#{bukti.urut}</dd>
              <dt>{k.sidikJari}</dt><dd className="mono pecah">{bukti.hash_isi}</dd>
              <dt>{k.hashRantai}</dt><dd className="mono pecah">{bukti.hash_rantai}</dd>
              {!tanpaJangkar && bukti.jangkar && bukti.jangkar.status !== "nonaktif" && (
                <>
                  <dt>{k.jangkar}</dt>
                  <dd>{bukti.jangkar.signature
                    ? <a href={`https://explorer.solana.com/tx/${bukti.jangkar.signature}?cluster=devnet`} target="_blank" rel="noopener noreferrer">{k.lihatExplorer}</a>
                    : k.jangkarMenunggu}</dd>
                </>
              )}
            </dl>
            <p className="redup">{k.simpanBukti}</p>
            <div className="baris-tombol">
              <button type="button" className="tombol-kedua" onClick={() => { navigator.clipboard?.writeText(teksBukti).then(() => { setTersalin(true); setTimeout(() => setTersalin(false), 1800); }).catch(() => {}); }}>{tersalin ? k.tersalin : k.salinBukti}</button>
              <a className="tombol-kedua" href={tautanCek}>{k.periksa}</a>
            </div>
            </details>
            <p><button type="button" className="tautan" onClick={lagi}>{k.kirimLagi}</button></p>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="halaman-form" style={gaya} ref={atas}>
      <div className="kolom-form">
        {pratinjau && <p className="catatan-pratinjau" role="status">{k.pratinjau}</p>}
        {uji && !pratinjau && <p className="catatan-pratinjau" role="status">{k.modeUji}</p>}
        {kartuJudul}
        {totalHalaman > 1 && (
          <div className="progres" role="progressbar" aria-label={k.halaman(riwayat.length + 1, totalHalaman)} aria-valuemin={1} aria-valuemax={totalHalaman} aria-valuenow={riwayat.length + 1}>
            <div className="progres-isi" style={{ width: `${Math.round(((riwayat.length + 1) / (riwayat.length + 1 + (terakhir ? 0 : 1))) * 100)}%` }} />
          </div>
        )}
        <form
          key={idx}
          className="muncul-kartu"
          noValidate
          onSubmit={(e) => { e.preventDefault(); lanjut(); }}
        >
          {idx === 0 && skema.persetujuan?.aktif && (
            <div id={`q-${KUNCI_SETUJU}`} className={`kartu pertanyaan${galat[KUNCI_SETUJU] ? " salah" : ""}`}>
              <label className="baris-centang">
                <input type="checkbox" checked={jawaban[KUNCI_SETUJU] === true} onChange={(e) => ubah(KUNCI_SETUJU, e.target.checked ? true : undefined)} aria-invalid={!!galat[KUNCI_SETUJU]} aria-describedby={galat[KUNCI_SETUJU] ? `g-${KUNCI_SETUJU}` : undefined} />
                <span>{skema.persetujuan.teks} <span className="bintang" aria-label="wajib">*</span></span>
              </label>
              <PesanGalat id={KUNCI_SETUJU} teks={teksGalat(k, galat[KUNCI_SETUJU])} />
            </div>
          )}
          {(bagian.judul || bagian.deskripsi) && idx > 0 && (
            <div className="kartu kartu-bagian">
              {bagian.judul && <h2>{bagian.judul}</h2>}
              {bagian.deskripsi && <Teks teks={bagian.deskripsi} />}
            </div>
          )}
          {idx === 0 && (bagian.judul || bagian.deskripsi) && (
            <div className="kartu kartu-bagian">
              {bagian.judul && <h2>{bagian.judul}</h2>}
              {bagian.deskripsi && <Teks teks={bagian.deskripsi} />}
            </div>
          )}
          {bagian.item.map((it) => (
            <Pertanyaan key={it.id} it={it} nilai={jawaban[it.id]} ubah={(v) => ubah(it.id, v)} galat={teksGalat(k, galat[it.id])} k={k} benih={benih} />
          ))}
          {pesan && <p className="pesan-galat-umum" role="alert">{pesan}</p>}
          <div className="navigasi">
            <div className="baris-tombol">
              {riwayat.length > 0 && <button type="button" className="tombol-kedua" onClick={mundur}>{k.kembali}</button>}
              <button type="submit" className="tombol-utama" disabled={sibuk}>{terakhir ? (sibuk ? k.mengirim : k.kirim) : k.berikutnya}</button>
            </div>
            {totalHalaman > 1 && <span className="redup kecil">{k.halaman(riwayat.length + 1, totalHalaman)}</span>}
            <button type="button" className="tautan" onClick={() => setDialog(true)}>{k.kosongkan}</button>
          </div>
        </form>
      </div>
      {dialog && (
        <div className="latar-dialog" role="presentation" onClick={() => setDialog(false)}>
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="judul-dialog" onClick={(e) => e.stopPropagation()}>
            <h2 id="judul-dialog">{k.kosongkanJudul}</h2>
            <p>{k.kosongkanIsi}</p>
            <div className="baris-tombol kanan">
              <button type="button" className="tautan" onClick={() => setDialog(false)} autoFocus>{k.batal}</button>
              <button type="button" className="tautan tegas" onClick={kosongkan}>{k.kosongkan}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PesanGalat({ id, teks }: { id: string; teks: string }) {
  if (!teks) return null;
  return (
    <p className="pesan-galat" id={`g-${id}`} role="alert">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path fill="currentColor" d="M11 15h2v2h-2zm0-8h2v6h-2zm1-5C6.47 2 2 6.5 2 12a10 10 0 1 0 10-10zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z" /></svg>
      {teks}
    </p>
  );
}

/** Teks multibaris. Baris "Label | Isi" ditampilkan sebagai tabel bila tabel = true. */
function Teks({ teks, className = "", tabel = false }: { teks: string; className?: string; tabel?: boolean }) {
  const baris = teks.split("\n");
  if (tabel) {
    const biasa = baris.filter((b) => !b.includes(" | "));
    const isi = baris.filter((b) => b.includes(" | ")).map((b) => b.split(" | "));
    return (
      <div className={className}>
        {biasa.filter(Boolean).map((b, i) => <p key={i}>{b}</p>)}
        <table className="tabel-info"><tbody>{isi.map(([a, b], i) => <tr key={i}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table>
      </div>
    );
  }
  return <div className={`teks ${className}`}>{baris.map((b, i) => (b ? <p key={i}>{b}</p> : <br key={i} />))}</div>;
}

function Pertanyaan({ it, nilai, ubah, galat, k, benih }: { it: Item; nilai: NilaiJawaban | undefined; ubah: (v: NilaiJawaban | undefined) => void; galat: string; k: Kamus; benih: number }) {
  const idJudul = `j-${it.id}`;
  const desc = galat ? `g-${it.id}` : undefined;
  const opsi = useMemo(() => (it.acak && it.opsi ? acakDenganBenih(it.opsi, benih) : it.opsi || []), [it.acak, it.opsi, benih]);

  if (it.jenis === "info") {
    return (
      <div className="kartu kartu-info" id={`q-${it.id}`}>
        {it.lipat ? (
          <details>
            <summary><span className="judul-q">{it.judul}</span></summary>
            {it.deskripsi && <Teks teks={it.deskripsi} tabel={it.tabel} />}
          </details>
        ) : (
          <>
            <h3 className="judul-q">{it.judul}</h3>
            {it.deskripsi && <Teks teks={it.deskripsi} tabel={it.tabel} />}
          </>
        )}
      </div>
    );
  }

  const kepala = (
    <>
      <div className="judul-q" id={idJudul}>{it.judul}{it.wajib && <span className="bintang" aria-label="wajib"> *</span>}</div>
      {it.deskripsi && <Teks teks={it.deskripsi} className="deskripsi-q" />}
    </>
  );

  let isi: React.ReactNode = null;
  const teksNilai = typeof nilai === "string" || typeof nilai === "number" ? String(nilai) : "";

  switch (it.jenis) {
    case "singkat": case "email": case "angka": case "tanggal": case "waktu": case "telepon": case "url": {
      const tipe = { singkat: "text", email: "email", angka: "text", tanggal: "date", waktu: "time", telepon: "tel", url: "text" }[it.jenis];
      isi = (
        <input
          className="isian-garis"
          type={tipe}
          inputMode={it.jenis === "angka" ? "decimal" : it.jenis === "url" ? "url" : undefined}
          autoComplete={it.jenis === "telepon" ? "tel" : it.jenis === "email" ? "email" : it.jenis === "url" ? "url" : undefined}
          value={teksNilai}
          maxLength={it.validasi?.maksPanjang || 500}
          placeholder={it.jenis === "tanggal" || it.jenis === "waktu" ? undefined : bahasaJawaban(k)}
          onChange={(e) => ubah(e.target.value)}
          aria-labelledby={idJudul}
          aria-invalid={!!galat}
          aria-describedby={desc}
          aria-required={it.wajib}
        />
      );
      break;
    }
    case "paragraf":
      isi = (
        <textarea
          className="isian-garis"
          rows={1}
          value={teksNilai}
          maxLength={it.validasi?.maksPanjang || 5000}
          placeholder={bahasaJawaban(k)}
          onChange={(e) => { ubah(e.target.value); e.target.style.height = "auto"; e.target.style.height = e.target.scrollHeight + "px"; }}
          aria-labelledby={idJudul}
          aria-invalid={!!galat}
          aria-describedby={desc}
          aria-required={it.wajib}
        />
      );
      break;
    case "pilihan": {
      const lain = typeof nilai === "string" && nilai.startsWith(LAIN);
      isi = (
        <div role="radiogroup" aria-labelledby={idJudul} aria-invalid={!!galat} aria-describedby={desc} aria-required={it.wajib} className="daftar-opsi">
          {opsi.map((o) => (
            <label key={o.id} className="opsi">
              <input type="radio" name={it.id} checked={nilai === o.id} onChange={() => ubah(o.id)} />
              <span>{o.label}</span>
            </label>
          ))}
          {it.lainnya && (
            <label className="opsi">
              <input type="radio" name={it.id} checked={lain} onChange={() => ubah(LAIN)} />
              <span>{k.lainnya}</span>
              <input className="isian-garis sempit" value={lain ? (nilai as string).slice(LAIN.length) : ""} onChange={(e) => ubah(LAIN + e.target.value)} aria-label={k.lainnya} />
            </label>
          )}
          {!it.wajib && typeof nilai === "string" && <button type="button" className="tautan kecil kanan-sendiri" onClick={() => ubah(undefined)}>{k.kosongkan.split(" ")[0]}</button>}
        </div>
      );
      break;
    }
    case "centang": {
      const pilih = Array.isArray(nilai) ? (nilai as string[]) : [];
      const lain = pilih.find((x) => x.startsWith(LAIN));
      const ganti = (id: string, on: boolean) => ubah(on ? [...pilih.filter((x) => x !== id), id] : pilih.filter((x) => x !== id));
      isi = (
        <div role="group" aria-labelledby={idJudul} aria-describedby={desc} className="daftar-opsi">
          {opsi.map((o) => (
            <label key={o.id} className="opsi">
              <input type="checkbox" checked={pilih.includes(o.id)} onChange={(e) => ganti(o.id, e.target.checked)} />
              <span>{o.label}</span>
            </label>
          ))}
          {it.lainnya && (
            <label className="opsi">
              <input type="checkbox" checked={lain !== undefined} onChange={(e) => ubah(e.target.checked ? [...pilih, LAIN] : pilih.filter((x) => !x.startsWith(LAIN)))} />
              <span>{k.lainnya}</span>
              <input className="isian-garis sempit" value={lain ? lain.slice(LAIN.length) : ""} onChange={(e) => ubah([...pilih.filter((x) => !x.startsWith(LAIN)), LAIN + e.target.value])} aria-label={k.lainnya} />
            </label>
          )}
        </div>
      );
      break;
    }
    case "dropdown":
      isi = (
        <select className="pilihan-turun" value={teksNilai} onChange={(e) => ubah(e.target.value || undefined)} aria-labelledby={idJudul} aria-invalid={!!galat} aria-describedby={desc} aria-required={it.wajib}>
          <option value="">{k.pilih}</option>
          {opsi.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      );
      break;
    case "skala": {
      const sk = it.skala || { min: 1, maks: 5 };
      const angka = Array.from({ length: sk.maks - sk.min + 1 }, (_, i) => sk.min + i);
      if (sk.bintang) {
        const pilih = typeof nilai === "number" ? nilai : 0;
        isi = (
          <div className="bintang" role="radiogroup" aria-labelledby={idJudul} aria-invalid={!!galat} aria-describedby={desc} aria-required={it.wajib}>
            {angka.map((n) => (
              <label key={n} className={n <= pilih ? "penuh" : ""}>
                <input type="radio" name={it.id} value={n} checked={nilai === n} onChange={() => ubah(n)} aria-label={`${n} / ${sk.maks}${n === sk.min && sk.labelMin ? ` (${sk.labelMin})` : n === sk.maks && sk.labelMaks ? ` (${sk.labelMaks})` : ""}`} />
                <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.1l-5.6 3 1.1-6.3L2.9 9.4l6.3-.9z" /></svg>
              </label>
            ))}
            {(sk.labelMin || sk.labelMaks) && <span className="label-bintang redup kecil">{pilih ? (pilih === sk.min ? sk.labelMin : pilih === sk.maks ? sk.labelMaks : "") : ""}</span>}
          </div>
        );
        break;
      }
      isi = (
        <div className="skala" role="radiogroup" aria-labelledby={idJudul} aria-invalid={!!galat} aria-describedby={desc} aria-required={it.wajib}>
          <span className="label-ujung kiri">{sk.labelMin}</span>
          <div className="skala-titik" style={{ gridTemplateColumns: `repeat(${angka.length}, minmax(0, 1fr))` }}>
            {angka.map((n) => (
              <label key={n} className="titik">
                <span className="angka">{n}</span>
                <input type="radio" name={it.id} value={n} checked={nilai === n} onChange={() => ubah(n)} aria-label={`${n}${n === sk.min && sk.labelMin ? ` (${sk.labelMin})` : n === sk.maks && sk.labelMaks ? ` (${sk.labelMaks})` : ""}`} />
              </label>
            ))}
          </div>
          <span className="label-ujung kanan">{sk.labelMaks}</span>
        </div>
      );
      break;
    }
    case "peringkat": {
      const dicatat = Array.isArray(nilai) && nilai.length === opsi.length;
      const urut = dicatat ? (nilai as string[]).map((x) => opsi.find((o) => o.id === x)).filter((o): o is NonNullable<typeof o> => !!o) : opsi;
      const pindah = (i: number, arah: -1 | 1) => {
        const a = urut.map((o) => o.id);
        const j = i + arah;
        if (j < 0 || j >= a.length) return;
        [a[i], a[j]] = [a[j], a[i]];
        ubah(a);
      };
      isi = (
        <div role="group" aria-labelledby={idJudul} aria-describedby={desc} className="peringkat">
          <ol>
            {urut.map((o, i) => (
              <li key={o.id} className="baris-peringkat">
                <span className="nomor-peringkat tnum" aria-hidden="true">{i + 1}</span>
                <span className="label-peringkat">{o.label}</span>
                <button type="button" className="tombol-ikon" onClick={() => pindah(i, -1)} disabled={i === 0} aria-label={`${k.naik}: ${o.label}`}>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 7l6 7H6z" /></svg>
                </button>
                <button type="button" className="tombol-ikon" onClick={() => pindah(i, 1)} disabled={i === urut.length - 1} aria-label={`${k.turun}: ${o.label}`}>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 17l-6-7h12z" /></svg>
                </button>
              </li>
            ))}
          </ol>
          {dicatat
            ? <p className="redup kecil" role="status">{k.urutanDipakai}</p>
            : <button type="button" className="tombol-kedua kecil" onClick={() => ubah(urut.map((o) => o.id))}>{k.pakaiUrutan}</button>}
        </div>
      );
      break;
    }
    case "petak_pilihan": case "petak_centang": {
      const v = (nilai && typeof nilai === "object" && !Array.isArray(nilai) ? nilai : {}) as Record<string, string | string[]>;
      const set = (b: string, kol: string, on: boolean) => {
        const n = { ...v };
        if (it.jenis === "petak_pilihan") n[b] = kol;
        else {
          const a = Array.isArray(n[b]) ? (n[b] as string[]) : [];
          n[b] = on ? [...a.filter((x) => x !== kol), kol] : a.filter((x) => x !== kol);
          if (!(n[b] as string[]).length) delete n[b];
        }
        ubah(Object.keys(n).length ? n : undefined);
      };
      isi = (
        <div className="petak-bungkus" role="group" aria-labelledby={idJudul} aria-describedby={desc}>
          <table className="petak">
            <thead><tr><td />{(it.kolom || []).map((c) => <th key={c.id} scope="col">{c.label}</th>)}</tr></thead>
            <tbody>
              {(it.baris || []).map((b) => (
                <tr key={b.id}>
                  <th scope="row">{b.label}</th>
                  {(it.kolom || []).map((c) => {
                    const on = it.jenis === "petak_pilihan" ? v[b.id] === c.id : Array.isArray(v[b.id]) && (v[b.id] as string[]).includes(c.id);
                    return (
                      <td key={c.id}>
                        <input type={it.jenis === "petak_pilihan" ? "radio" : "checkbox"} name={`${it.id}-${b.id}`} checked={on} onChange={(e) => set(b.id, c.id, e.target.checked)} aria-label={`${b.label}: ${c.label}`} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      break;
    }
  }

  return (
    <div className={`kartu pertanyaan${galat ? " salah" : ""}`} id={`q-${it.id}`}>
      {kepala}
      <div className="isi-q">{isi}</div>
      <PesanGalat id={it.id} teks={galat} />
    </div>
  );
}

const bahasaJawaban = (k: Kamus) => (k.kirim === "Kirim" ? "Jawaban Anda" : "Your answer");
