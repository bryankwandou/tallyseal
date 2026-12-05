"use client";
import { useState } from "react";

export default function SalinTeks({ teks, label, tersalin, kode }: { teks: string; label: string; tersalin: string; kode?: boolean }) {
  const [ok, setOk] = useState(false);
  async function salin() {
    try { await navigator.clipboard.writeText(teks); } catch {
      const ta = document.createElement("textarea"); ta.value = teks; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    setOk(true); setTimeout(() => setOk(false), 1800);
  }
  return (
    <div className={`salin${kode ? " salin-kode" : ""}`}>
      {kode
        ? <textarea readOnly value={teks} rows={3} aria-label={label} onFocus={(e) => e.currentTarget.select()} />
        : <input readOnly value={teks} aria-label={label} onFocus={(e) => e.currentTarget.select()} />}
      <button type="button" className="tombol-utama" onClick={salin}>{ok ? tersalin : label}</button>
    </div>
  );
}
