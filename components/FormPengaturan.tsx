"use client";
import { useState } from "react";
import type { Pengaturan } from "@/lib/form";

/** ISO ke nilai input datetime-local di zona waktu peramban. */
const lokal = (iso?: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

export default function FormPengaturan({ formId, csrf, awal, slug, bahasa, status, asal, items }: { formId: string; csrf: string; awal: Pengaturan; slug: string; bahasa: "en" | "id"; status: string; asal: string; items: { id: string; judul: string }[] }) {
  const t = (en: string, id: string) => (bahasa === "id" ? id : en);
  const [p, setP] = useState<Pengaturan>(awal);
  const [s, setS] = useState(slug);
  const [pesan, setPesan] = useState("");
  const [isi, setIsi] = useState<Record<string, string>>({});
  const kirim = async (body: unknown) => {
    const r = await fetch(`/api/form/${formId}`, { method: "POST", headers: { "Content-Type": "application/json", "x-csrf": csrf }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, j };
  };
  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    const { ok, j } = await kirim({ aksi: "pengaturan", pengaturan: p, slug: s });
    setPesan(ok ? t("Settings saved.", "Pengaturan tersimpan.") : j.kode === "slug_dipakai" ? t("That URL is already taken.", "Alamat itu sudah dipakai.") : j.kode === "alihkan" ? t("The redirect address must start with https://", "Alamat pengalihan harus diawali https://") : t("Could not save.", "Gagal menyimpan."));
  }
  const prefill = `${asal}/f/${s}?` + new URLSearchParams(Object.fromEntries(Object.entries(isi).filter(([, v]) => v).map(([k, v]) => [`isi.${k}`, v]))).toString();
  return (
    <div className="lebar-isi sempit-editor">
      <form className="kartu" onSubmit={simpan}>
        <h2 className="judul-kartu">{t("Responses", "Tanggapan")}</h2>
        <div className="kolom-pengaturan">
          <label className="baris-centang"><input type="checkbox" checked={p.menerima} onChange={(e) => setP({ ...p, menerima: e.target.checked })} /> <span>{t("Accepting responses", "Menerima tanggapan")}</span></label>
          <label className="medan">{t("Open automatically at (empty = open now)", "Buka otomatis pada (kosong = langsung buka)")}
            <input type="datetime-local" value={lokal(p.bukaPada)} onChange={(e) => setP({ ...p, bukaPada: e.target.value ? new Date(e.target.value).toISOString() : null })} />
          </label>
          <label className="medan">{t("Close automatically at", "Tutup otomatis pada")}
            <input type="datetime-local" value={lokal(p.tutupPada)} onChange={(e) => setP({ ...p, tutupPada: e.target.value ? new Date(e.target.value).toISOString() : null })} />
          </label>
          <label className="medan">{t("Maximum number of responses (empty = no limit)", "Batas jumlah tanggapan (kosong = tanpa batas)")}
            <input type="number" min={1} value={p.batas ?? ""} onChange={(e) => setP({ ...p, batas: e.target.value ? Number(e.target.value) : null })} />
          </label>
          <label className="baris-centang"><input type="checkbox" checked={!!p.satuPerPerangkat} onChange={(e) => setP({ ...p, satuPerPerangkat: e.target.checked })} /> <span>{t("Limit to one response per device (uses a browser cookie, so it can be bypassed by clearing cookies)", "Batasi satu tanggapan per perangkat (memakai kuki peramban, jadi bisa dilewati dengan menghapus kuki)")}</span></label>
          <label className="medan">{t("After submitting, take respondents to (https address, optional)", "Setelah kirim, bawa responden ke (alamat https, opsional)")}
            <input type="url" inputMode="url" placeholder="https://" value={p.alihkan || ""} onChange={(e) => setP({ ...p, alihkan: e.target.value || null })} />
          </label>
          <label className="medan">{t("Form URL", "Alamat formulir")}
            <span className="isian-url"><span className="redup">/f/</span><input value={s} onChange={(e) => setS(e.target.value)} pattern="[a-z0-9-]+" /></span>
          </label>
        </div>
        <div className="baris-tombol"><button className="tombol-utama">{t("Save settings", "Simpan pengaturan")}</button>{pesan && <span role="status" className="redup">{pesan}</span>}</div>
      </form>
      <section className="kartu">
        <h2 className="judul-kartu">{t("Pre-filled link", "Tautan isian otomatis")}</h2>
        <p className="redup kecil">{t("Fill in any answers below to build a link that opens the form with those answers already entered.", "Isi jawaban di bawah untuk membuat tautan yang membuka formulir dengan jawaban itu sudah terisi.")}</p>
        <div className="grid-pengaturan">
          {items.map((it) => <label key={it.id} className="medan">{it.judul.slice(0, 60) || it.id}<input value={isi[it.id] || ""} onChange={(e) => setIsi({ ...isi, [it.id]: e.target.value })} /></label>)}
        </div>
        <p className="mono kecil pecah">{prefill}</p>
        <p className="redup kecil">{t("Append &uji=1 to mark responses from a link as test responses; they are kept out of the default summary and export.", "Tambahkan &uji=1 untuk menandai tanggapan dari tautan sebagai tanggapan uji; tanggapan itu tidak masuk ringkasan dan ekspor bawaan.")}</p>
      </section>
      <section className="kartu">
        <h2 className="judul-kartu">{t("Form", "Formulir")}</h2>
        <div className="baris-tombol">
          <button type="button" className="tombol-kedua" onClick={async () => { const { ok, j } = await kirim({ aksi: "duplikat" }); if (ok) location.href = `/dasbor/f/${j.id}/edit`; }}>{t("Duplicate", "Duplikat")}</button>
          {status === "arsip"
            ? <button type="button" className="tombol-kedua" onClick={async () => { await kirim({ aksi: "pulihkan" }); location.reload(); }}>{t("Restore from archive", "Pulihkan dari arsip")}</button>
            : <button type="button" className="tombol-kedua" onClick={async () => { await kirim({ aksi: "arsip" }); location.reload(); }}>{t("Archive", "Arsipkan")}</button>}
          <button type="button" className="tombol-bahaya" onClick={async () => {
            if (!confirm(t("Delete this form? Its link stops working. Sealed responses stay in the evidence log but are no longer shown.", "Hapus formulir ini? Tautannya berhenti bekerja. Tanggapan bersegel tetap ada di catatan bukti tetapi tidak ditampilkan lagi."))) return;
            const { ok } = await kirim({ aksi: "hapus" }); if (ok) location.href = "/dasbor";
          }}>{t("Delete form", "Hapus formulir")}</button>
        </div>
      </section>
    </div>
  );
}
