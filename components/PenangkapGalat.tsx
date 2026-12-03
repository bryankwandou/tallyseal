"use client";
import { useEffect } from "react";

/** Mengirim galat peramban (window.onerror dan unhandledrejection) ke /api/crash. Isi jawaban tidak pernah ikut dikirim. */
export function laporGalat(pesan: string, stack?: string) {
  try {
    const body = JSON.stringify({ pesan: String(pesan).slice(0, 500), stack: String(stack || "").slice(0, 4000), rute: location.pathname });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/crash", new Blob([body], { type: "application/json" }));
    else fetch("/api/crash", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch { /* abaikan */ }
}

export default function PenangkapGalat() {
  useEffect(() => {
    let jumlah = 0;
    const galat = (e: ErrorEvent) => { if (jumlah++ < 5) laporGalat(e.message, e.error?.stack); };
    const tolak = (e: PromiseRejectionEvent) => { if (jumlah++ < 5) laporGalat("unhandledrejection: " + String(e.reason?.message || e.reason), e.reason?.stack); };
    window.addEventListener("error", galat);
    window.addEventListener("unhandledrejection", tolak);
    return () => { window.removeEventListener("error", galat); window.removeEventListener("unhandledrejection", tolak); };
  }, []);
  return null;
}
