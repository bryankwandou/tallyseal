"use client";
import { useEffect } from "react";
import { laporGalat } from "@/components/PenangkapGalat";

export default function Galat({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { laporGalat(`${error.message}${error.digest ? ` (digest ${error.digest})` : ""}`, error.stack); }, [error]);
  return (
    <main className="tengah">
      <div className="kartu kartu-auth">
        <h1>Something went wrong</h1>
        <p className="redup">The error has been logged. Your saved answers are not affected.</p>
        <button className="tombol-utama" onClick={reset}>Try again</button>
      </div>
    </main>
  );
}
