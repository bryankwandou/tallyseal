"use client";
import { useEffect, useState } from "react";

const hex = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join("");

/** Tiga tanggapan contoh dalam rantai. Ubah satu jawaban dan semua hash sesudahnya berubah. */
export default function DemoRantai({ bahasa }: { bahasa: "en" | "id" }) {
  const t = (en: string, id: string) => (bahasa === "id" ? id : en);
  const asli = ['{"q1":4,"q2":2}', '{"q1":5,"q2":1}', '{"q1":3,"q2":3}'];
  const [isi, setIsi] = useState(asli);
  const [hasil, setHasil] = useState<{ h: string; r: string; ok: boolean }[]>([]);
  const [rujukan, setRujukan] = useState<string[]>([]);
  useEffect(() => { (async () => { let p = "0".repeat(64); const r: string[] = []; for (const x of asli) { p = await hex(p + (await hex(x))); r.push(p); } setRujukan(r); })(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    let batal = false;
    (async () => {
      let p = "0".repeat(64);
      const out = [];
      for (let i = 0; i < isi.length; i++) { const h = await hex(isi[i]); p = await hex(p + h); out.push({ h, r: p, ok: !rujukan.length || p === rujukan[i] }); }
      if (!batal) setHasil(out);
    })();
    return () => { batal = true; };
  }, [isi, rujukan]);
  return (
    <div className="demo-rantai">
      {isi.map((x, i) => (
        <div key={i} className={`mata-rantai${hasil[i] && !hasil[i].ok ? " putus" : ""}`}>
          <div className="kepala-mata"><span className="mono kecil">#{i + 1}</span><span className="kecil">{hasil[i]?.ok === false ? t("does not match the anchor", "tidak cocok dengan jangkar") : t("matches the anchor", "cocok dengan jangkar")}</span></div>
          <label className="sr" htmlFor={`demo-${i}`}>{t("Response", "Tanggapan")} {i + 1}</label>
          <input id={`demo-${i}`} className="mono isian-demo" value={x} onChange={(e) => setIsi((a) => a.map((y, j) => (j === i ? e.target.value : y)))} spellCheck={false} />
          <div className="mono hash-demo"><span className="redup">hash</span> {hasil[i]?.h.slice(0, 24)}…</div>
          <div className="mono hash-demo"><span className="redup">chain</span> {hasil[i]?.r.slice(0, 24)}…</div>
        </div>
      ))}
      <button type="button" className="tautan" onClick={() => setIsi(asli)}>{t("Reset", "Kembalikan")}</button>
    </div>
  );
}
