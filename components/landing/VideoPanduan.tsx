"use client";
import { useState } from "react";

/** Video panduan baru dimuat setelah tombol putar ditekan, supaya halaman depan tetap ringan. */
export default function VideoPanduan({ label, gagal, unduh }: { label: string; gagal: string; unduh: string }) {
  const [putar, setPutar] = useState(false);
  if (!putar) {
    return (
      <button type="button" className="sampul-video" onClick={() => setPutar(true)} aria-label={label}>
        <img src="/walkthrough-poster.png" alt="" width={1280} height={760} loading="lazy" />
        <span className="tombol-putar" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
        </span>
        <span className="teks-putar">{label}</span>
      </button>
    );
  }
  return (
    <video controls autoPlay playsInline poster="/walkthrough-poster.png" width={1280} height={760}>
      <source src="/walkthrough.webm" type="video/webm" />
      {gagal} <a href="/walkthrough.webm">{unduh}</a>
    </video>
  );
}
