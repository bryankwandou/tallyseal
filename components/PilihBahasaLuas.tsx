"use client";
import { useEffect, useMemo, useRef, useState } from "react";

// Kode bahasa yang didukung terjemahan otomatis di peramban. EN dan ID diterjemahkan manual.
const KODE = "af sq am ar hy as ay az bm eu be bn bho bs bg ca ceb ny zh-CN zh-TW co hr cs da dv doi nl eo et ee fil fi fr fy gl ka de el gn gu ht ha haw iw hi hmn hu is ig ilo ga it ja jw kn kk km rw gom ko kri ku ckb ky lo la lv ln lt lg lb mk mai mg ms ml mt mi mr mni-Mtei lus mn my ne no or om ps fa pl pt pa qu ro ru sm sa gd nso sr st sn sd si sk sl so es su sw sv tg ta tt te th ti ts tr tk ak uk ur ug uz vi cy xh yi yo zu ace ach af-ZA alz ban bbc bci bew bik bts btx bua ch chm cnh crh cv din dov dz fj fon fur gaa hil hrx iba jam kek kg kha kr ktu ltg lij li lmo luo mad mak min mwr ndc-ZW new nhe nus oc os pag pam pap rom rn sah scn sg shn szl tcy tet tiv tn to tpi tum tyv udm ve vec war wo yua zap".split(" ");

function bacaKuki(n: string) { return document.cookie.split("; ").find((x) => x.startsWith(n + "="))?.split("=")[1] || ""; }

export default function PilihBahasaLuas({ bahasa }: { bahasa: "en" | "id" }) {
  const [buka, setBuka] = useState(false);
  const [cari, setCari] = useState("");
  const [aktif, setAktif] = useState<string>(bahasa);
  const kotak = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const g = decodeURIComponent(bacaKuki("googtrans")).split("/")[2];
    if (g && g !== "en" && g !== "id") { setAktif(g); muatPenerjemah(); }
  }, []);
  useEffect(() => {
    const tutup = (e: MouseEvent) => { if (kotak.current && !kotak.current.contains(e.target as Node)) setBuka(false); };
    document.addEventListener("mousedown", tutup);
    return () => document.removeEventListener("mousedown", tutup);
  }, []);
  const daftar = useMemo(() => {
    let nama: Intl.DisplayNames | null = null;
    try { nama = new Intl.DisplayNames([bahasa], { type: "language" }); } catch { /* peramban lama */ }
    const sendiri = (k: string) => { try { return new Intl.DisplayNames([k], { type: "language" }).of(k) || k; } catch { return k; } };
    const semua = ["en", "id", ...KODE].map((k) => ({ k, n: (nama?.of(k) || k), s: sendiri(k) }));
    const unik = semua.filter((x, i) => semua.findIndex((y) => y.n === x.n) === i);
    const q = cari.toLowerCase();
    return unik.filter((x) => !q || x.n.toLowerCase().includes(q) || x.s.toLowerCase().includes(q) || x.k.includes(q));
  }, [bahasa, cari]);
  function pilih(k: string) {
    const host = location.hostname;
    if (k === "en" || k === "id") {
      document.cookie = `ts_lang=${k}; path=/; max-age=31536000; samesite=lax`;
      document.cookie = `googtrans=; path=/; max-age=0`;
      document.cookie = `googtrans=; path=/; domain=${host}; max-age=0`;
      const u = new URL(location.href); u.searchParams.delete("lang"); location.href = u.toString();
      return;
    }
    document.cookie = `googtrans=/auto/${k}; path=/; max-age=31536000`;
    location.reload();
  }
  const label = (() => { try { return new Intl.DisplayNames([aktif], { type: "language" }).of(aktif) || aktif; } catch { return aktif; } })();
  return (
    <div className="bahasa-luas" ref={kotak}>
      <button type="button" className="tombol-bahasa" aria-haspopup="listbox" aria-expanded={buka} onClick={() => setBuka(!buka)}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.9a15 15 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4a13 13 0 0 1 1.9 4h-3.8A13 13 0 0 1 12 4zM4.3 14a8 8 0 0 1 0-4h3.4a16 16 0 0 0 0 4H4.3zm.8 2h2.9a15 15 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zM8 8H5.1a8 8 0 0 1 4.3-3.6A15 15 0 0 0 8 8zm4 12a13 13 0 0 1-1.9-4h3.8A13 13 0 0 1 12 20zm2.3-6H9.7a14 14 0 0 1 0-4h4.6a14 14 0 0 1 0 4zm.3 5.6a15 15 0 0 0 1.4-3.6h2.9a8 8 0 0 1-4.3 3.6zm1.7-5.6a16 16 0 0 0 0-4h3.4a8 8 0 0 1 0 4h-3.4z" /></svg>
        <span className="notranslate">{label}</span>
      </button>
      {buka && (
        <div className="panel-bahasa" role="dialog" aria-label="Language">
          <input autoFocus value={cari} onChange={(e) => setCari(e.target.value)} placeholder={bahasa === "id" ? "Cari bahasa" : "Search languages"} aria-label={bahasa === "id" ? "Cari bahasa" : "Search languages"} />
          <ul role="listbox" className="notranslate">
            {daftar.map((x) => (
              <li key={x.k}><button type="button" role="option" aria-selected={x.k === aktif} onClick={() => pilih(x.k)}>{x.n}{x.s !== x.n ? <span className="redup"> · {x.s}</span> : null}</button></li>
            ))}
          </ul>
          <p className="redup kecil">{bahasa === "id" ? "Selain Inggris dan Indonesia, terjemahan dibuat otomatis." : "Languages other than English and Indonesian are machine-translated."}</p>
        </div>
      )}
      <div id="google_translate_element" hidden />
    </div>
  );
}

function muatPenerjemah() {
  if (document.getElementById("skrip-terjemah")) return;
  (window as unknown as Record<string, unknown>).googleTranslateElementInit = () => {
    const g = (window as unknown as { google: { translate: { TranslateElement: new (o: object, id: string) => unknown } } }).google;
    new g.translate.TranslateElement({ pageLanguage: "auto", autoDisplay: false }, "google_translate_element");
  };
  const s = document.createElement("script");
  s.id = "skrip-terjemah";
  s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  document.body.appendChild(s);
}
