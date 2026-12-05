"use client";
import { useEffect } from "react";

/** Animasi halaman depan: bagian muncul saat digulir, tumpukan 3D dan layar produk miring mengikuti kursor.
 *  Tanpa JavaScript atau dengan prefers-reduced-motion, semua isi tetap tampil diam. */
export default function Gerak() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const akar = document.documentElement;
    // Yang sudah terlihat atau sudah terlewati saat skrip siap tidak pernah disembunyikan lagi
    // (pengunjung bisa sudah menggulir sebelum halaman selesai dimuat).
    const semua = Array.from(document.querySelectorAll("[data-rv]"));
    semua.forEach((x) => { if (x.getBoundingClientRect().top < innerHeight) x.classList.add("rv-tampil"); });
    akar.classList.add("rv-siap");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("rv-tampil"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    semua.forEach((x) => { if (!x.classList.contains("rv-tampil")) io.observe(x); });
    // Pengaman: bagian yang terlewati (misalnya lompat lewat tautan menu) tetap ditampilkan.
    let antre = 0;
    const susul = () => {
      antre = 0;
      document.querySelectorAll("[data-rv]:not(.rv-tampil)").forEach((x) => {
        if (x.getBoundingClientRect().top < innerHeight) { x.classList.add("rv-tampil"); io.unobserve(x); }
      });
    };
    const gulir = () => { if (!antre) antre = requestAnimationFrame(susul); };
    addEventListener("scroll", gulir, { passive: true });

    const p = document.querySelector<HTMLElement>(".panggung-3d");
    const halus = matchMedia("(pointer: fine)").matches;
    const gerak = (ev: PointerEvent) => {
      if (!p) return;
      const r = p.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width - 0.5;
      const y = (ev.clientY - r.top) / r.height - 0.5;
      p.style.setProperty("--mx", `${(x * 18).toFixed(2)}deg`);
      p.style.setProperty("--my", `${(-y * 14).toFixed(2)}deg`);
    };
    const lepas = () => { p?.style.setProperty("--mx", "0deg"); p?.style.setProperty("--my", "0deg"); };
    if (p && halus) { p.addEventListener("pointermove", gerak); p.addEventListener("pointerleave", lepas); }
    const bingkai = halus ? Array.from(document.querySelectorAll<HTMLElement>(".bingkai-layar, .miring-kursor")) : [];
    const miring = (ev: PointerEvent) => {
      const el = ev.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ly", `${(((ev.clientX - r.left) / r.width - 0.5) * 8).toFixed(2)}deg`);
      el.style.setProperty("--lx", `${(-((ev.clientY - r.top) / r.height - 0.5) * 6).toFixed(2)}deg`);
    };
    const datar = (ev: PointerEvent) => { const el = ev.currentTarget as HTMLElement; el.style.setProperty("--lx", "0deg"); el.style.setProperty("--ly", "0deg"); };
    bingkai.forEach((el) => { el.addEventListener("pointermove", miring); el.addEventListener("pointerleave", datar); });
    return () => {
      io.disconnect();
      removeEventListener("scroll", gulir);
      if (antre) cancelAnimationFrame(antre);
      akar.classList.remove("rv-siap");
      p?.removeEventListener("pointermove", gerak);
      p?.removeEventListener("pointerleave", lepas);
      bingkai.forEach((el) => { el.removeEventListener("pointermove", miring); el.removeEventListener("pointerleave", datar); });
    };
  }, []);
  return null;
}
