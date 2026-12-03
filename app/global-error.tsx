"use client";
import { useEffect } from "react";

export default function GalatGlobal({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    try { navigator.sendBeacon("/api/crash", new Blob([JSON.stringify({ pesan: error.message + (error.digest ? ` (digest ${error.digest})` : ""), stack: String(error.stack || "").slice(0, 4000), rute: location.pathname })], { type: "application/json" })); } catch { /* abaikan */ }
  }, [error]);
  return <html lang="en"><body style={{ fontFamily: "system-ui", padding: 24 }}><h1>Something went wrong</h1><p>The error has been logged.</p></body></html>;
}
