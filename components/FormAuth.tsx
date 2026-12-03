"use client";
import { useState } from "react";

export default function FormAuth({ mode, bahasa }: { mode: "masuk" | "daftar"; bahasa: "en" | "id" }) {
  const t = (en: string, id: string) => (bahasa === "id" ? id : en);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");
  const pesan: Record<string, string> = {
    salah: t("The email or password is incorrect.", "Email atau kata sandi salah."),
    dibatasi: t("Too many attempts. Wait 15 minutes and try again.", "Terlalu banyak percobaan. Tunggu 15 menit lalu coba lagi."),
    email: t("Enter a valid email address.", "Masukkan alamat email yang benar."),
    sandi_pendek: t("Use a password of at least 10 characters.", "Gunakan kata sandi minimal 10 karakter."),
    email_dipakai: t("An account with this email already exists.", "Akun dengan email ini sudah ada."),
  };
  async function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setSibuk(true); setGalat("");
    try {
      const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(d)) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setGalat(pesan[j.kode] || t("Something went wrong. Try again.", "Terjadi kesalahan. Coba lagi.")); return; }
      location.href = "/dasbor";
    } catch { setGalat(t("Connection failed. Try again.", "Koneksi gagal. Coba lagi.")); }
    finally { setSibuk(false); }
  }
  return (
    <form className="kartu kartu-auth" onSubmit={kirim}>
      <a href="/" className="merek"><img src="/logo.svg" alt="" width={28} height={28} /> <span translate="no" className="notranslate">Tallyseal</span></a>
      <h1>{mode === "masuk" ? t("Sign in", "Masuk") : t("Create an account", "Buat akun")}</h1>
      {mode === "daftar" && (
        <label className="medan">{t("Name", "Nama")}<input name="nama" autoComplete="name" maxLength={80} /></label>
      )}
      <label className="medan">Email<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
      <label className="medan">{t("Password", "Kata sandi")}
        <input name="sandi" type="password" autoComplete={mode === "masuk" ? "current-password" : "new-password"} required minLength={mode === "daftar" ? 10 : 1} maxLength={200} />
      </label>
      {mode === "daftar" && <p className="redup kecil">{t("At least 10 characters.", "Minimal 10 karakter.")}</p>}
      {galat && <p className="pesan-galat-umum" role="alert">{galat}</p>}
      <button className="tombol-utama lebar" disabled={sibuk}>{sibuk ? "…" : mode === "masuk" ? t("Sign in", "Masuk") : t("Create account", "Buat akun")}</button>
      <p className="redup kecil">
        {mode === "masuk"
          ? <>{t("No account yet?", "Belum punya akun?")} <a href="/daftar">{t("Create one", "Buat akun")}</a></>
          : <>{t("Already registered?", "Sudah punya akun?")} <a href="/masuk">{t("Sign in", "Masuk")}</a></>}
      </p>
      <p className="redup kecil">{t("Forgot your password? Ask the site owner to reset it; email reset is not available.", "Lupa kata sandi? Minta pemilik situs meresetnya; reset lewat email belum tersedia.")}</p>
    </form>
  );
}
