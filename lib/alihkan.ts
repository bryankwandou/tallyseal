/** Alamat pengalihan setelah kirim hanya boleh https penuh, agar tidak bisa dipakai untuk javascript:, data:, atau alamat lokal. */
export function alihkanSah(v: unknown): string | null {
  if (typeof v !== "string" || !v.trim()) return null;
  try {
    const u = new URL(v.trim());
    return u.protocol === "https:" && u.hostname.includes(".") ? u.href.slice(0, 1000) : null;
  } catch {
    return null;
  }
}
