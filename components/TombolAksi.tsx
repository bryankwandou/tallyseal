"use client";
import { useState } from "react";

export default function TombolAksi({ url, csrf, label, body, kelas = "tombol-kedua", muatUlang = true }: { url: string; csrf: string; label: string; body?: unknown; kelas?: string; muatUlang?: boolean }) {
  const [sibuk, setSibuk] = useState(false);
  const [hasil, setHasil] = useState("");
  return (
    <span className="baris-tombol">
      <button type="button" className={kelas} disabled={sibuk} onClick={async () => {
        setSibuk(true); setHasil("");
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-csrf": csrf }, body: JSON.stringify(body || {}) }).catch(() => null);
        const j = r ? await r.json().catch(() => ({})) : {};
        setSibuk(false);
        setHasil(r?.ok ? "OK" : `Error ${r?.status || ""}`);
        if (r?.ok && j?.id && typeof j.id === "string" && j.id.startsWith("frm_")) { location.href = `/dasbor/f/${j.id}/edit`; return; }
        if (r?.ok && muatUlang) setTimeout(() => location.reload(), 400);
      }}>{sibuk ? "…" : label}</button>
      {hasil && <span className="redup kecil" role="status">{hasil}</span>}
    </span>
  );
}
