import "server-only";
import { sql } from "./db";
import { buatForm, terbitkan } from "./form";
import { templateSus } from "./template/sus";

export const SLUG_SUS = "sus-2361021";

/** Formulir SUS milik super-admin dibuat dari template (data), lalu diterbitkan. Hanya sekali. */
export async function pastikanFormSus(superId: string) {
  const ada = await sql()`SELECT id FROM ts_form WHERE slug = ${SLUG_SUS}`;
  if (ada.length) return ada[0].id as string;
  const f = await buatForm(superId, templateSus(), SLUG_SUS);
  await terbitkan(f.id);
  return f.id;
}
