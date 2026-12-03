import { redirect } from "next/navigation";
import { penggunaSaatIni } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";
import { PilihBahasa, PilihTema } from "@/components/Kendali";
import Keluar from "@/components/Keluar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard", robots: { index: false } };

export default async function TataDasbor({ children }: { children: React.ReactNode }) {
  const u = await penggunaSaatIni();
  if (!u) redirect("/masuk");
  const b = bahasaUi();
  const t = (en: string, id: string) => (b === "id" ? id : en);
  return (
    <div className="dasbor">
      <header className="bilah-atas">
        <a href="/dasbor" className="merek"><img src="/logo.svg" alt="" width={26} height={26} /> <span translate="no" className="notranslate">Tallyseal</span></a>
        <nav className="nav-dasbor" aria-label={t("Dashboard", "Dasbor")}>
          <a href="/dasbor">{t("Forms", "Formulir")}</a>
          {u.peran === "super" && <a href="/dasbor/crash">{t("Crash log", "Crash log")}</a>}
          {u.peran === "super" && <a href="/dasbor/pengguna">{t("Users", "Pengguna")}</a>}
          <a href="/dasbor/profil">{t("Profile", "Profil")}</a>
        </nav>
        <div className="bilah-kanan">
          <PilihBahasa bahasa={b} />
          <PilihTema label={t("Switch theme", "Ganti tema")} />
          <span className="redup kecil sembunyi-hp">{u.email}</span>
          <Keluar label={t("Sign out", "Keluar")} />
        </div>
      </header>
      <main className="isi-dasbor">{children}</main>
    </div>
  );
}
