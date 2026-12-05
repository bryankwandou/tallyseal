"use client";
import { useState } from "react";
export default function FormProfil({ nama, csrf, bahasa, bisaHapus }: { nama: string; csrf: string; bahasa: "en" | "id"; bisaHapus: boolean }) {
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
  const [pesanHapus, setPesanHapus] = useState("");
  async function hapus(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!confirm(t("Delete your account and all of your forms? This cannot be undone.", "Hapus akun dan semua formulir Anda? Tindakan ini tidak bisa dibatalkan."))) return;
    const sandi = String(new FormData(e.currentTarget).get("sandi") || "");
    const r = await fetch("/api/auth/profil", { method: "DELETE", headers: { "Content-Type": "application/json", "x-csrf": csrf }, body: JSON.stringify({ sandi }) });
    if (r.ok) { location.href = "/"; return; }
    setPesanHapus(t("Password is wrong.", "Kata sandi salah."));
  }
  return (
    <>
    <form className="kartu kolom-pengaturan" onSubmit={kirim}>
      <label className="medan">{t("Name", "Nama")}<input name="nama" defaultValue={nama} maxLength={80} /></label>
      <label className="medan">{t("Current password", "Kata sandi lama")}<input name="sandiLama" type="password" autoComplete="current-password" /></label>
      <label className="medan">{t("New password (leave empty to keep)", "Kata sandi baru (kosongkan bila tidak diganti)")}<input name="sandiBaru" type="password" autoComplete="new-password" minLength={10} /></label>
      <div className="baris-tombol"><button className="tombol-utama">{t("Save", "Simpan")}</button>{pesan && <span role="status" className="redup">{pesan}</span>}</div>
    </form>
    {bisaHapus && (
      <form className="kartu kolom-pengaturan zona-bahaya" onSubmit={hapus}>
        <h2 className="judul-kartu">{t("Delete account", "Hapus akun")}</h2>
        <p className="redup kecil">{t("Your forms are deleted and their links stop working. Sealed responses cannot be erased from the evidence log, but they are detached from your account and no longer shown.", "Formulir Anda dihapus dan tautannya berhenti bekerja. Tanggapan bersegel tidak bisa dihapus dari catatan bukti, tetapi dilepas dari akun Anda dan tidak ditampilkan lagi.")}</p>
        <label className="medan">{t("Password", "Kata sandi")}<input name="sandi" type="password" autoComplete="current-password" required /></label>
        <div className="baris-tombol"><button className="tombol-bahaya">{t("Delete my account", "Hapus akun saya")}</button>{pesanHapus && <span role="status" className="redup">{pesanHapus}</span>}</div>
      </form>
    )}
    </>
  );
}
