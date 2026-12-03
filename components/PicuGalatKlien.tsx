"use client";
export default function PicuGalatKlien({ label }: { label: string }) {
  return <button type="button" className="tombol-kedua" onClick={() => { setTimeout(() => { throw new Error("Galat peramban uji yang sengaja dipicu dari halaman Crash log"); }, 0); setTimeout(() => location.reload(), 1500); }}>{label}</button>;
}
