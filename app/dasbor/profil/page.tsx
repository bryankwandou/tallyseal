import { penggunaSaatIni, tokenCsrf } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";
import FormProfil from "@/components/FormProfil";
export const dynamic = "force-dynamic";
export default async function Profil() {
  const u = (await penggunaSaatIni())!;
  const b = bahasaUi();
  return (
    <div className="lebar-isi sempit-editor">
      <h1 className="judul-halaman">{b === "id" ? "Profil" : "Profile"}</h1>
      <p className="redup">{u.email} · {u.peran === "super" ? "super-admin" : b === "id" ? "pengguna" : "user"}</p>
      <FormProfil nama={u.nama} csrf={tokenCsrf()} bahasa={b} bisaHapus={u.peran !== "super"} />
    </div>
  );
}
