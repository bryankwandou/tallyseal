import "server-only";
import { penggunaSaatIni, type Pengguna } from "./auth";
import { formById, type BarisForm } from "./form";

/** Formulir hanya bisa dibuka pemiliknya. Pengguna lain mendapat null (diperlakukan seperti tidak ada). */
export async function formMilik(id: string): Promise<{ u: Pengguna; f: BarisForm } | null> {
  const u = await penggunaSaatIni();
  if (!u) return null;
  const f = await formById(id);
  if (!f || f.pemilik !== u.id || f.status === "dihapus") return null;
  return { u, f };
}
