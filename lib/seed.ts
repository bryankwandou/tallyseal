import "server-only";
import { sql } from "./db";
import { buatForm, terbitkan } from "./form";
import { templateSus } from "./template/sus";

export const SLUG_SUS = "sus-2361021";

/** Formulir SUS milik super-admin dibuat dari template (data), lalu diterbitkan. Hanya sekali seumur basis data:
 *  kalau pemiliknya sudah menghapusnya, formulir itu tidak dibuat ulang. */
export async function pastikanFormSus(superId: string) {
  const q = sql();
  const ada = await q`SELECT id FROM ts_form WHERE slug = ${SLUG_SUS}`;
  if (ada.length) {
    await q`INSERT INTO ts_meta (kunci, nilai) VALUES ('seed_sus', ${ada[0].id as string}) ON CONFLICT (kunci) DO NOTHING`;
    return ada[0].id as string;
  }
  const pernah = await q`SELECT 1 FROM ts_meta WHERE kunci = 'seed_sus'`;
  if (pernah.length) return null;
  const f = await buatForm(superId, templateSus(), SLUG_SUS);
  await terbitkan(f.id);
  await q`INSERT INTO ts_meta (kunci, nilai) VALUES ('seed_sus', ${f.id}) ON CONFLICT (kunci) DO NOTHING`;
  return f.id;
}

/** Formulir SUS dipindahkan ke akun peneliti (env SUS_PEMILIK) saat akun itu masuk. Jawaban dan rantai hash tidak disentuh. */
export async function klaimFormSus(u: { id: string; email: string }) {
  const tujuan = (process.env.SUS_PEMILIK || "").trim().toLowerCase();
  if (!tujuan || u.email.toLowerCase() !== tujuan) return;
  await sql()`UPDATE ts_form SET pemilik = ${u.id}, status = CASE WHEN status = 'dihapus' THEN 'aktif' ELSE status END
    WHERE slug = ${SLUG_SUS} AND pemilik <> ${u.id}`;
}
