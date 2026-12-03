"use client";
import { useEffect, useState } from "react";

/** Pemilih bahasa (EN/ID) dan tema (terang/gelap). Disimpan di kuki dan localStorage. */
export function PilihBahasa({ bahasa }: { bahasa: "en" | "id" }) {
  function ganti(b: "en" | "id") {
    document.cookie = `ts_lang=${b}; path=/; max-age=31536000; samesite=lax`;
    const u = new URL(location.href);
    u.searchParams.delete("lang");
    location.href = u.toString();
  }
  return (
    <div className="pilih-bahasa" role="group" aria-label="Language">
      <button type="button" aria-pressed={bahasa === "en"} onClick={() => ganti("en")}>EN</button>
      <button type="button" aria-pressed={bahasa === "id"} onClick={() => ganti("id")}>ID</button>
    </div>
  );
}

export function PilihTema({ label }: { label: string }) {
  const [gelap, setGelap] = useState<boolean | null>(null);
  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    setGelap(t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);
  function ganti() {
    const baru = !gelap;
    setGelap(baru);
    document.documentElement.dataset.theme = baru ? "dark" : "light";
    try { localStorage.setItem("tallyseal:tema", baru ? "dark" : "light"); } catch { /* abaikan */ }
  }
  return (
    <button type="button" className="tombol-ikon" onClick={ganti} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
        {gelap ? <path fill="currentColor" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5 1.5 3h-3zm0 20-1.5-3h3zM2 12l3-1.5v3zm20 0-3 1.5v-3zM4.9 4.9l3.2 1-2.1 2.1zm14.2 14.2-3.2-1 2.1-2.1zM4.9 19.1l1-3.2 2.1 2.1zM19.1 4.9l-1 3.2-2.1-2.1z" />
          : <path fill="currentColor" d="M20 15.3A8.5 8.5 0 0 1 8.7 4 8.5 8.5 0 1 0 20 15.3z" />}
      </svg>
    </button>
  );
}
