"use client";
import { useState } from "react";
export default function FormProfil({ nama, csrf, bahasa }: { nama: string; csrf: string; bahasa: "en" | "id" }) {
  const t = (en: string, id: string) => (bahasa === "id" ? id : en);
  const [pesan, setPesan] = useState("");
  async function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch("/api/auth/profil", { method: "POST", headers: { "Content-Type": "application/json", "x-csrf": csrf }, body: JSON.stringify(d) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && d.sandiBaru) { location.href = "/masuk"; return; }
    setPesan(r.ok ? t("Saved.", "Tersimpan.") : j.kode === "sandi_lama" ? t("Current password is wrong.", "Kata sandi lama salah.") : j.kode === "sandi_pendek" ? t("Use at least 10 characters.", "Minimal 10 karakter.") : t("Could not save.", "Gagal menyimpan."));
  }
  return (
    <form className="kartu kolom-pengaturan" onSubmit={kirim}>
      <label className="medan">{t("Name", "Nama")}<input name="nama" defaultValue={nama} maxLength={80} /></label>
      <label className="medan">{t("Current password", "Kata sandi lama")}<input name="sandiLama" type="password" autoComplete="current-password" /></label>
      <label className="medan">{t("New password (leave empty to keep)", "Kata sandi baru (kosongkan bila tidak diganti)")}<input name="sandiBaru" type="password" autoComplete="new-password" minLength={10} /></label>
      <div className="baris-tombol"><button className="tombol-utama">{t("Save", "Simpan")}</button>{pesan && <span role="status" className="redup">{pesan}</span>}</div>
    </form>
  );
}
