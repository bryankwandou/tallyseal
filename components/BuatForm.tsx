"use client";
import { useState } from "react";

export default function BuatForm({ csrf, template, bahasa }: { csrf: string; template: { id: string; nama: string; ket: string }[]; bahasa: "en" | "id" }) {
  const [sibuk, setSibuk] = useState("");
  async function buat(id: string) {
    setSibuk(id);
    const r = await fetch("/api/form", { method: "POST", headers: { "Content-Type": "application/json", "x-csrf": csrf }, body: JSON.stringify({ template: id }) });
    const j = await r.json().catch(() => ({}));
    setSibuk("");
    if (r.ok) location.href = `/dasbor/f/${j.id}/edit`;
    else alert(bahasa === "id" ? "Gagal membuat formulir." : "Could not create the form.");
  }
  return (
    <div className="grid-template">
      {template.map((t) => (
        <button key={t.id} type="button" className="kartu-template" onClick={() => buat(t.id)} disabled={!!sibuk}>
          <span className={`pratinjau-template t-${t.id}`} aria-hidden><i /><i /><i /></span>
          <strong>{sibuk === t.id ? "…" : t.nama}</strong>
          <span className="redup kecil">{t.ket}</span>
        </button>
      ))}
    </div>
  );
}
