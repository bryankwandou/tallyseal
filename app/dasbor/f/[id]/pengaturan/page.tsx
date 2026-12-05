import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { tokenCsrf } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";
import { PENGATURAN_AWAL, versiForm } from "@/lib/form";
import { formMilik } from "@/lib/milik";
import { semuaItem } from "@/lib/skema";
import FormPengaturan from "@/components/FormPengaturan";

export const dynamic = "force-dynamic";

export default async function Pengaturan({ params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) notFound();
  const v = await versiForm(m.f.id, m.f.versi_terbit);
  const h = headers();
  const asal = `${h.get("x-forwarded-proto") || "https"}://${h.get("x-forwarded-host") || h.get("host")}`;
  const items = semuaItem(v?.skema || m.f.draf).filter((x) => ["singkat", "paragraf", "email", "telepon", "url", "angka", "pilihan", "dropdown", "skala", "tanggal", "waktu"].includes(x.jenis)).map((x) => ({ id: x.id, judul: x.judul }));
  return <FormPengaturan formId={m.f.id} csrf={tokenCsrf()} awal={{ ...PENGATURAN_AWAL, ...m.f.pengaturan }} slug={m.f.slug} bahasa={bahasaUi()} status={m.f.status} asal={asal} items={items} />;
}
