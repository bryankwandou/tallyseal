// Merapikan skema dari editor sebelum disimpan: hanya kolom yang dikenal, batas panjang, id unik.
import type { Bagian, Item, JenisItem, KonfigSkor, Rumus, Skema } from "./skema";

const JENIS: JenisItem[] = ["singkat", "paragraf", "pilihan", "centang", "dropdown", "skala", "petak_pilihan", "petak_centang", "tanggal", "waktu", "angka", "email", "info", "peringkat", "telepon", "url"];
const str = (v: unknown, n: number) => (typeof v === "string" ? v.normalize("NFC").slice(0, n) : "");
const id = (v: unknown) => str(v, 40).replace(/[^a-zA-Z0-9_-]/g, "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const angkaAtauNull = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export function normalisasiSkema(masuk: unknown): { ok: true; skema: Skema } | { ok: false; pesan: string } {
  if (!masuk || typeof masuk !== "object") return { ok: false, pesan: "skema kosong" };
  const s = masuk as Record<string, unknown>;
  const dipakai = new Set<string>();
  const unik = (x: string, awal: string) => {
    let v = x || awal + Math.random().toString(36).slice(2, 7);
    while (dipakai.has(v)) v = v + "_" + Math.random().toString(36).slice(2, 4);
    dipakai.add(v);
    return v;
  };
  const bagianMasuk = Array.isArray(s.bagian) ? s.bagian.slice(0, 50) : [];
  if (!bagianMasuk.length) return { ok: false, pesan: "minimal satu bagian" };
  const idBagian = new Set<string>();
  const bagian: Bagian[] = bagianMasuk.map((b: Record<string, unknown>) => {
    const bid = unik(id(b?.id), "b");
    idBagian.add(bid);
    const item: Item[] = (Array.isArray(b?.item) ? b.item.slice(0, 200) : []).map((x: Record<string, unknown>) => {
      const jenis = JENIS.includes(x?.jenis as JenisItem) ? (x.jenis as JenisItem) : "singkat";
      const it: Item = { id: unik(id(x?.id), "q"), jenis, judul: str(x?.judul, 1000) };
      if (x?.deskripsi) it.deskripsi = str(x.deskripsi, 5000);
      if (x?.wajib) it.wajib = true;
      if (["pilihan", "centang", "dropdown", "peringkat"].includes(jenis)) {
        const ids = new Set<string>();
        it.opsi = (Array.isArray(x?.opsi) ? x.opsi.slice(0, 100) : []).map((o: Record<string, unknown>, i: number) => {
          let oid = id(o?.id) || `o${i + 1}`;
          while (ids.has(oid)) oid += "x";
          ids.add(oid);
          const r: { id: string; label: string; skor?: number | null; lompat?: string } = { id: oid, label: str(o?.label, 500) };
          if (typeof o?.skor === "number") r.skor = angkaAtauNull(o.skor);
          if (o?.lompat) r.lompat = str(o.lompat, 40);
          return r;
        });
        if (!it.opsi!.length) it.opsi = [{ id: "o1", label: "Option 1" }];
        if (x?.lainnya && jenis !== "dropdown" && jenis !== "peringkat") it.lainnya = true;
        if (x?.acak) it.acak = true;
        if (x?.lompatAktif && (jenis === "pilihan" || jenis === "dropdown")) it.lompatAktif = true;
      }
      if (jenis === "skala") {
        const sk = (x?.skala || {}) as Record<string, unknown>;
        const min = num(sk.min) === 0 ? 0 : 1;
        const maks = Math.min(10, Math.max(2, Math.floor(num(sk.maks) ?? 5)));
        it.skala = { min, maks, labelMin: str(sk.labelMin, 100), labelMaks: str(sk.labelMaks, 100) };
        if (sk.bintang === true && min === 1) it.skala.bintang = true;
      }
      if (jenis === "petak_pilihan" || jenis === "petak_centang") {
        it.baris = (Array.isArray(x?.baris) ? x.baris.slice(0, 50) : []).map((r: Record<string, unknown>, i: number) => ({ id: id(r?.id) || `r${i + 1}`, label: str(r?.label, 500) }));
        it.kolom = (Array.isArray(x?.kolom) ? x.kolom.slice(0, 20) : []).map((c: Record<string, unknown>, i: number) => {
          const k: { id: string; label: string; skor?: number | null } = { id: id(c?.id) || `c${i + 1}`, label: str(c?.label, 200) };
          if (typeof c?.skor === "number") k.skor = angkaAtauNull(c.skor);
          return k;
        });
        if (!it.baris!.length) it.baris = [{ id: "r1", label: "Row 1" }];
        if (!it.kolom!.length) it.kolom = [{ id: "c1", label: "Column 1" }];
      }
      if (jenis === "info") { if (x?.tabel) it.tabel = true; if (x?.lipat) it.lipat = true; }
      if (x?.validasi && typeof x.validasi === "object") {
        const v = x.validasi as Record<string, unknown>;
        const val: Item["validasi"] = {};
        for (const k of ["minPanjang", "maksPanjang", "min", "maks", "minCentang", "maksCentang"] as const) if (num(v[k]) !== undefined) val[k] = num(v[k]);
        if (v.bulat) val.bulat = true;
        if (v.pola) val.pola = str(v.pola, 200);
        if (v.pesan) val.pesan = str(v.pesan, 300);
        if (Object.keys(val).length) it.validasi = val;
      }
      return it;
    });
    const r: Bagian = { id: bid, item };
    if (b?.judul) r.judul = str(b.judul, 500);
    if (b?.deskripsi) r.deskripsi = str(b.deskripsi, 5000);
    if (b?.setelah) r.setelah = str(b.setelah, 40);
    return r;
  });
  // Tujuan lompat yang tidak dikenal dibuang.
  const sah = (t?: string) => !t || t === "lanjut" || t === "kirim" || idBagian.has(t);
  for (const b of bagian) {
    if (!sah(b.setelah)) delete b.setelah;
    for (const it of b.item) for (const o of it.opsi || []) if (!sah(o.lompat)) delete o.lompat;
  }
  const skema: Skema = {
    judul: str(s.judul, 300) || "Untitled form",
    deskripsi: str(s.deskripsi, 10000),
    bahasa: s.bahasa === "id" ? "id" : "en",
    tema: { warna: /^#[0-9a-fA-F]{6}$/.test(str((s.tema as Record<string, unknown>)?.warna, 7)) ? str((s.tema as Record<string, unknown>).warna, 7) : "#1f5f8b" },
    bagian,
    konfirmasi: str(s.konfirmasi, 2000),
  };
  const gambar = str((s.tema as Record<string, unknown>)?.gambar, 500);
  if (/^https:\/\/[^\s"'<>]+$/.test(gambar)) skema.tema!.gambar = gambar;
  const p = s.persetujuan as Record<string, unknown> | undefined;
  skema.persetujuan = { aktif: !!p?.aktif, teks: str(p?.teks, 1000) };
  const sk = s.skor as Record<string, unknown> | undefined;
  if (sk && typeof sk === "object") {
    const rumus = (r: Record<string, unknown> | undefined): Rumus | undefined => {
      if (!r || !Array.isArray(r.item)) return undefined;
      return {
        id: id(r.id) || "skor", nama: str(r.nama, 200) || "Score", item: r.item.slice(0, 200).map((x) => str(x, 90)).filter(Boolean),
        agregat: r.agregat === "rerata" ? "rerata" : "jumlah", offsetItem: num(r.offsetItem) ?? 0, pengali: num(r.pengali) ?? 1, offset: num(r.offset) ?? 0,
      };
    };
    const k: KonfigSkor = {};
    if (Array.isArray(sk.terbalik)) k.terbalik = sk.terbalik.slice(0, 200).map((x) => str(x, 90)).filter(Boolean);
    const total = rumus(sk.total as Record<string, unknown>);
    if (total && total.item.length) k.total = total;
    if (Array.isArray(sk.subskala)) k.subskala = sk.subskala.slice(0, 20).map((r) => rumus(r as Record<string, unknown>)).filter((r): r is Rumus => !!r && r.item.length > 0);
    const pr = sk.proporsi as Record<string, unknown> | undefined;
    if (pr && Array.isArray(pr.item) && pr.item.length) k.proporsi = { nama: str(pr.nama, 200) || "Proportion", item: pr.item.slice(0, 200).map((x) => str(x, 90)), ambang: num(pr.ambang) ?? 3 };
    if (Object.keys(k).length) skema.skor = k;
  }
  return { ok: true, skema };
}
