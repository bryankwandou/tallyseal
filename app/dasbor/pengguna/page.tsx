import { notFound } from "next/navigation";
import { penggunaSaatIni, tokenCsrf } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";
import { sql } from "@/lib/db";
import ResetSandi from "@/components/ResetSandi";
export const dynamic = "force-dynamic";
export default async function Pengguna() {
  const u = await penggunaSaatIni();
  if (!u || u.peran !== "super") notFound();
  const b = bahasaUi();
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const r = await sql()`SELECT p.id, p.email, p.nama, p.peran, p.dibuat, (SELECT count(*)::int FROM ts_form f WHERE f.pemilik = p.id) AS form FROM ts_pengguna p WHERE p.peran <> 'dihapus' ORDER BY p.dibuat`;
  const csrf = tokenCsrf();
  return (
    <div className="lebar-isi">
      <h1 className="judul-halaman">{t("Users", "Pengguna")}</h1>
      <p className="redup kecil">{t("Password reset by email is not available. Reset a password here and pass the temporary password to the user privately.", "Reset kata sandi lewat email belum tersedia. Reset di sini lalu berikan kata sandi sementara ke pengguna secara pribadi.")}</p>
      <div className="kartu tabel-gulir">
        <table className="tabel-data">
          <thead><tr><th>Email</th><th>{t("Name", "Nama")}</th><th>{t("Role", "Peran")}</th><th className="kanan">{t("Forms", "Formulir")}</th><th /></tr></thead>
          <tbody>{r.map((x) => <tr key={x.id as string}><td>{x.email as string}</td><td>{x.nama as string}</td><td>{x.peran as string}</td><td className="kanan tnum">{x.form as number}</td><td>{x.id !== u.id && <ResetSandi id={x.id as string} csrf={csrf} label={t("Reset password", "Reset kata sandi")} />}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
