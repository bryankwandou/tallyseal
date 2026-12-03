import "server-only";
import { cookies } from "next/headers";
import type { Bahasa } from "./i18n";

/** Bahasa antarmuka: ?lang= di alamat, lalu kuki ts_lang, lalu bahasa Inggris. */
export function bahasaUi(param?: string): Bahasa {
  if (param === "id" || param === "en") return param;
  const c = cookies().get("ts_lang")?.value;
  return c === "id" ? "id" : "en";
}
