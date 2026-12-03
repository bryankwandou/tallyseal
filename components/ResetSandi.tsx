"use client";
import { useState } from "react";
export default function ResetSandi({ id, csrf, label }: { id: string; csrf: string; label: string }) {
  const [hasil, setHasil] = useState("");
  return (
    <span className="baris-tombol">
      <button type="button" className="tautan" onClick={async () => {
        const r = await fetch("/api/admin/pengguna", { method: "POST", headers: { "Content-Type": "application/json", "x-csrf": csrf }, body: JSON.stringify({ id }) });
        const j = await r.json().catch(() => ({}));
        setHasil(r.ok ? j.sandi_sementara : "Error");
      }}>{label}</button>
      {hasil && <code className="mono kecil">{hasil}</code>}
    </span>
  );
}
