"use client";
import { useEffect } from "react";

/** Animasi halaman depan: bagian muncul saat digulir dan tumpukan 3D miring mengikuti kursor.
 *  Tanpa JavaScript atau dengan prefers-reduced-motion, semua isi tetap tampil diam. */
export default function Gerak() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const akar = document.documentElement;
    akar.classList.add("rv-siap");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("rv-tampil"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    document.querySelectorAll("[data-rv]").forEach((x) => io.observe(x));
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
    return () => {
      io.disconnect();
      removeEventListener("scroll", gulir);
      if (antre) cancelAnimationFrame(antre);
      akar.classList.remove("rv-siap");
      p?.removeEventListener("pointermove", gerak);
      p?.removeEventListener("pointerleave", lepas);
    };
  }, []);
  return null;
}
