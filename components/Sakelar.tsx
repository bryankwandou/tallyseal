"use client";
import { useState } from "react";

export default function Sakelar({ formId, csrf, awal, label, bahasa }: { formId: string; csrf: string; awal: boolean; label: string; bahasa: "en" | "id" }) {
  const [on, setOn] = useState(awal);
  const [sibuk, setSibuk] = useState(false);
  async function ganti() {
    setSibuk(true);
    const r = await fetch(`/api/form/${formId}`, { method: "POST", headers: { "Content-Type": "application/json", "x-csrf": csrf }, body: JSON.stringify({ aksi: "menerima", nilai: !on }) });
    setSibuk(false);
    if (r.ok) setOn(!on);
    else alert(bahasa === "id" ? "Gagal mengubah." : "Could not change it.");
  }
  return (
    <label className="sakelar">
      <span>{label}</span>
      <button type="button" role="switch" aria-checked={on} disabled={sibuk} onClick={ganti} className="saklar"><span /></button>
    </label>
  );
}
