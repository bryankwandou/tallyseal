// JSON kanonik: kunci objek diurutkan secara rekursif, tanpa spasi, string dinormalisasi NFC.
// Dipakai untuk isi tanggapan dan skema formulir sebelum di-hash, sehingga hasilnya sama di mana pun dihitung.

export function kanonik(v: unknown): string {
  return JSON.stringify(urutkan(v));
}

function urutkan(v: unknown): unknown {
  if (v === null || typeof v === "boolean") return v;
  if (typeof v === "number") {
    if (!Number.isFinite(v)) throw new Error("angka tidak hingga tidak boleh masuk isi kanonik");
    return Object.is(v, -0) ? 0 : v;
  }
  if (typeof v === "string") return v.normalize("NFC");
  if (Array.isArray(v)) return v.map((x) => (x === undefined ? null : urutkan(x)));
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    const hasil: Record<string, unknown> = {};
    for (const k of Object.keys(o).sort()) {
      if (o[k] === undefined) continue;
      hasil[k.normalize("NFC")] = urutkan(o[k]);
    }
    return hasil;
  }
  throw new Error("tipe tidak didukung dalam isi kanonik: " + typeof v);
}
