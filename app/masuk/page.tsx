import { redirect } from "next/navigation";
import FormAuth from "@/components/FormAuth";
import { penggunaSaatIni } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function Halaman({ searchParams }: { searchParams: { lang?: string } }) {
  if (await penggunaSaatIni().catch(() => null)) redirect("/dasbor");
  return <main className="tengah"><FormAuth mode="masuk" bahasa={bahasaUi(searchParams.lang)} /></main>;
}
