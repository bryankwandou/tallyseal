import { notFound } from "next/navigation";
import { tokenCsrf } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";
import { formMilik } from "@/lib/milik";
import { laporanVerifikasi } from "@/lib/verifikasi";
import TampilVerifikasi from "@/components/TampilVerifikasi";
import TombolAksi from "@/components/TombolAksi";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function TabVerifikasi({ params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) notFound();
  const b = bahasaUi();
  const r = await laporanVerifikasi(m.f.slug, { onchain: true });
  if (!r) notFound();
  return (
    <div className="lebar-isi">
      <div className="baris-tombol">
        <TombolAksi url={`/api/form/${m.f.id}/jangkar`} csrf={tokenCsrf()} label={b === "id" ? "Coba ulang jangkar yang menunggu" : "Retry pending anchors"} />
      </div>
      <TampilVerifikasi r={r} bahasa={b} apiUrl={`/api/f/${m.f.slug}/verifikasi?onchain=1`} />
    </div>
  );
}
