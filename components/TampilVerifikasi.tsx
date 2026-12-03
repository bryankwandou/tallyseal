import type { laporanVerifikasi } from "@/lib/verifikasi";

type Laporan = NonNullable<Awaited<ReturnType<typeof laporanVerifikasi>>>;

export default function TampilVerifikasi({ r, bahasa, apiUrl }: { r: Laporan; bahasa: "en" | "id"; apiUrl: string }) {
  const t = (en: string, id: string) => (bahasa === "id" ? id : en);
  const utuh = r.status === "UTUH";
  const label = (s: string) => ({ cocok: t("matches", "cocok"), tidak_cocok: t("does not match", "tidak cocok"), menunggu: t("waiting for anchor", "menunggu jangkar"), tidak_ditemukan: t("not found on devnet", "tidak ditemukan di devnet"), galat: t("RPC error", "galat RPC") } as Record<string, string>)[s] || s;
  return (
    <div className="kolom-verifikasi">
      <section className={`kartu status-rantai ${utuh ? "ok" : "rusak"}`}>
        <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden>
          {utuh ? <path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.9-4.9 1.4 1.4-6.3 6.3z" />
            : <path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />}
        </svg>
        <div>
          <p className="label-status">{utuh ? t("Intact", "Utuh") : t("Broken", "Rusak")} <span className="mono">({r.status})</span></p>
          <p className="redup kecil">{t("Every hash was recomputed from the stored responses at", "Semua hash dihitung ulang dari tanggapan tersimpan pada")} {new Date(r.diperiksa_pada).toLocaleString(bahasa === "id" ? "id-ID" : "en-GB", { dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Makassar" })} WITA.</p>
        </div>
      </section>
      {r.tanggapan && (
        <section className={`kartu ${r.tanggapan.ditemukan && r.tanggapan.cocok ? "status-ok" : "status-rusak"}`}>
          <h2 className="judul-kartu">{t("Single response check", "Pemeriksaan satu tanggapan")}</h2>
          {!r.tanggapan.ditemukan ? <p>{t("No response with this ID exists in this form.", "Tidak ada tanggapan dengan ID ini di formulir ini.")}</p> : (
            <p>
              {r.tanggapan.cocok ? t("The fingerprint matches the stored response", "Sidik jari cocok dengan tanggapan tersimpan") : t("The fingerprint does NOT match the stored response", "Sidik jari TIDAK cocok dengan tanggapan tersimpan")}
              {" "}(#{r.tanggapan.urut}, {r.tanggapan.rantai === "uji" ? t("test chain", "rantai uji") : t("live chain", "rantai nyata")}; {t("content hash", "hash isi")} {r.tanggapan.isi_utuh ? "OK" : t("changed", "berubah")}; {t("chain", "rantai")} {r.tanggapan.status_rantai}).
            </p>
          )}
        </section>
      )}
      <section className="kartu">
        <h2 className="judul-kartu">{t("Hash chains", "Rantai hash")}</h2>
        <div className="tabel-gulir">
          <table className="tabel-data">
            <thead><tr><th>{t("Chain", "Rantai")}</th><th>Status</th><th className="kanan">{t("Responses", "Tanggapan")}</th><th>{t("Last chain hash", "Hash rantai terakhir")}</th></tr></thead>
            <tbody>
              {r.rantai.map((c) => (
                <tr key={c.rantai}>
                  <td>{c.rantai === "uji" ? t("Test", "Uji") : t("Live", "Nyata")}</td>
                  <td><strong>{c.status}</strong></td>
                  <td className="kanan tnum">{c.jumlah}</td>
                  <td className="mono kecil pecah">{c.hash_terakhir}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {r.rantai.flatMap((c) => c.masalah).length > 0 && (
          <ul className="daftar-masalah">{r.rantai.flatMap((c) => c.masalah.map((m) => <li key={c.rantai + m.id + m.alasan}>{c.rantai} #{m.urut} <span className="mono">{m.id}</span>: {m.alasan}</li>))}</ul>
        )}
        <p className="redup kecil">{t("Each response stores SHA-256 of its canonical JSON. The chain hash is SHA-256(previous chain hash + response hash), so editing, deleting or reordering any stored row breaks every hash after it.", "Setiap tanggapan menyimpan SHA-256 dari JSON kanoniknya. Hash rantai = SHA-256(hash rantai sebelumnya + hash tanggapan), sehingga mengubah, menghapus, atau menukar baris mana pun merusak semua hash sesudahnya.")}</p>
      </section>
      {r.onchain && (
        <section className="kartu">
          <h2 className="judul-kartu">{t("Solana devnet anchors", "Jangkar Solana devnet")}</h2>
          {r.solana && <p className="redup kecil">Program <a className="mono" href={`https://explorer.solana.com/address/${r.solana.program}?cluster=devnet`} target="_blank" rel="noopener noreferrer">{r.solana.program}</a></p>}
          <div className="tabel-gulir">
            <table className="tabel-data">
              <thead><tr><th>{t("Chain", "Rantai")}</th><th>#</th><th>{t("Result", "Hasil")}</th><th>{t("Transaction", "Transaksi")}</th></tr></thead>
              <tbody>
                {r.onchain.map((o) => (
                  <tr key={o.id}>
                    <td>{o.rantai === "uji" ? t("Test", "Uji") : t("Live", "Nyata")}</td>
                    <td className="tnum">{o.urut}</td>
                    <td>{o.status === "cocok" ? <strong>{label(o.status)}</strong> : label(o.status)}{o.alasan ? <span className="redup kecil"> · {o.alasan}</span> : null}</td>
                    <td>{o.signature ? <a className="mono kecil" href={`https://explorer.solana.com/tx/${o.signature}?cluster=devnet`} target="_blank" rel="noopener noreferrer">{o.signature.slice(0, 16)}…</a> : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <p className="redup kecil">JSON: <a href={apiUrl}>{apiUrl}</a></p>
    </div>
  );
}
