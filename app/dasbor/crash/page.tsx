import { notFound } from "next/navigation";
import { penggunaSaatIni, tokenCsrf } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";
import { sql } from "@/lib/db";
import TombolAksi from "@/components/TombolAksi";
import PicuGalatKlien from "@/components/PicuGalatKlien";

export const dynamic = "force-dynamic";

export default async function Crash({ searchParams }: { searchParams: { sumber?: string; status?: string; q?: string } }) {
  const u = await penggunaSaatIni();
  if (!u || u.peran !== "super") notFound();
  const b = bahasaUi();
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const sumber = searchParams.sumber === "klien" || searchParams.sumber === "server" ? searchParams.sumber : "";
  const status = searchParams.status === "selesai" ? "selesai" : searchParams.status === "semua" ? "semua" : "terbuka";
  const q = (searchParams.q || "").slice(0, 100);
  const baris = await sql()`SELECT * FROM ts_crash WHERE (${sumber} = '' OR sumber = ${sumber})
    AND (${status} = 'semua' OR selesai = ${status === "selesai"}) AND (${q} = '' OR pesan ILIKE ${"%" + q + "%"} OR rute ILIKE ${"%" + q + "%"})
    ORDER BY waktu DESC LIMIT 200`;
  const csrf = tokenCsrf();
  return (
    <div className="lebar-isi">
      <h1 className="judul-halaman">Crash log</h1>
      <div className="bilah-alat">
        <form className="saring">
          <input name="q" defaultValue={q} placeholder={t("Search message or route", "Cari pesan atau rute")} />
          <select name="sumber" defaultValue={sumber}><option value="">{t("All sources", "Semua sumber")}</option><option value="server">Server</option><option value="klien">{t("Browser", "Peramban")}</option></select>
          <select name="status" defaultValue={status}><option value="terbuka">{t("Open", "Terbuka")}</option><option value="selesai">{t("Resolved", "Selesai")}</option><option value="semua">{t("All", "Semua")}</option></select>
          <button className="tombol-kedua">{t("Filter", "Saring")}</button>
        </form>
        <div className="baris-tombol">
          <TombolAksi url="/api/admin/crash" csrf={csrf} body={{ aksi: "uji" }} label={t("Trigger test server error", "Picu galat server uji")} />
          <PicuGalatKlien label={t("Trigger test browser error", "Picu galat peramban uji")} />
        </div>
      </div>
      {baris.length === 0 ? <div className="kartu"><p className="redup">{t("Nothing logged here.", "Tidak ada catatan.")}</p></div> : baris.map((x) => (
        <details className="kartu" key={x.id as string}>
          <summary className="ringkas-crash">
            <span className="mono kecil redup">{new Date(x.waktu as string).toLocaleString(b === "id" ? "id-ID" : "en-GB", { dateStyle: "short", timeStyle: "medium", timeZone: "Asia/Makassar" })}</span>
            <span className="kecil">{x.sumber === "klien" ? t("browser", "peramban") : "server"}{x.selesai ? ` · ${t("resolved", "selesai")}` : ""}</span>
            <strong>{x.pesan as string}</strong>
            <span className="mono kecil redup">{x.rute as string}</span>
          </summary>
          <dl className="bukti">
            <dt>ID</dt><dd className="mono">{x.id as string}</dd>
            <dt>{t("Request", "Permintaan")}</dt><dd className="mono pecah">{x.id_permintaan as string}</dd>
            <dt>User-agent</dt><dd className="kecil pecah">{x.ua as string}</dd>
            <dt>{t("User", "Pengguna")}</dt><dd className="mono">{(x.pengguna as string) || "–"}</dd>
          </dl>
          {x.stack ? <pre className="mono kecil tumpukan">{x.stack as string}</pre> : null}
          <TombolAksi url="/api/admin/crash" csrf={csrf} body={{ aksi: "selesai", id: x.id, nilai: !x.selesai }} label={x.selesai ? t("Reopen", "Buka lagi") : t("Mark resolved", "Tandai selesai")} />
        </details>
      ))}
    </div>
  );
}
