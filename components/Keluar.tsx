"use client";
export default function Keluar({ label }: { label: string }) {
  return (
    <button type="button" className="tautan" onClick={async () => { await fetch("/api/auth/keluar", { method: "POST" }).catch(() => {}); location.href = "/masuk"; }}>{label}</button>
  );
}
