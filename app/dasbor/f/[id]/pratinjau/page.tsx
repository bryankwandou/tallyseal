import { notFound } from "next/navigation";
import Formulir from "@/components/Formulir";
import { formMilik } from "@/lib/milik";
import { normalisasiSkema } from "@/lib/normalisasi";

export const dynamic = "force-dynamic";

export default async function Pratinjau({ params }: { params: { id: string } }) {
  const m = await formMilik(params.id);
  if (!m) notFound();
  const s = normalisasiSkema(m.f.draf);
  if (!s.ok) return <p>{s.pesan}</p>;
  return <Formulir skema={s.skema} slug={m.f.slug} bahasa={s.skema.bahasa} pratinjau />;
}
