import { notFound } from "next/navigation";
import { tokenCsrf } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";
import { versiForm } from "@/lib/form";
import { sha256 } from "@/lib/hash";
import { kanonik } from "@/lib/kanonik";
import { formMilik } from "@/lib/milik";
import Editor from "@/components/Editor";

export const dynamic = "force-dynamic";

export default async function Edit({ params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) notFound();
  const v = await versiForm(m.f.id, m.f.versi_terbit);
  const berubah = !v || sha256(kanonik(m.f.draf)) !== v.hash_skema;
  return <div className="lebar-isi sempit-editor"><Editor formId={m.f.id} awal={m.f.draf} csrf={tokenCsrf()} bahasa={bahasaUi()} adaPerubahan={berubah} slug={m.f.slug} terbit={!!m.f.versi_terbit} /></div>;
}
