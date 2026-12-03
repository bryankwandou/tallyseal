// Uji: akun B tidak boleh membuka, mengubah, atau mengekspor formulir milik akun A.
// Pakai: node scripts/uji-akses-lintas-akun.mjs [https://tallyseal.vercel.app]
const BASE = (process.argv[2] || "https://tallyseal.vercel.app").replace(/\/$/, "");
const acak = Math.random().toString(36).slice(2, 8);

async function daftar(label) {
  const r = await fetch(BASE + "/api/auth/daftar", {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({ email: `uji-${label}-${acak}@example.com`, nama: `Uji ${label}`, sandi: `sandi-uji-${acak}-panjang` }),
  });
  const kuki = (r.headers.getSetCookie?.() || []).map((c) => c.split(";")[0]).join("; ");
  if (!r.ok || !kuki) throw new Error(`daftar ${label} gagal: ${r.status} ${await r.text()}`);
  return kuki;
}
const panggil = (kuki, jalur, init = {}) => fetch(BASE + jalur, { redirect: "manual", ...init, headers: { origin: BASE, cookie: kuki, "content-type": "application/json", ...(init.headers || {}) } });

const hasil = [];
function cek(nama, lulus, info) { hasil.push({ nama, lulus, info }); console.log(`${lulus ? "LULUS" : "GAGAL"}  ${nama}  (${info})`); }

const A = await daftar("a");
const B = await daftar("b");
async function csrfDari(kuki) {
  const html = await (await panggil(kuki, "/dasbor")).text();
  const m = html.match(/csrf[\\"]*:[\\"]*([0-9a-f]{40})/);
  if (!m) throw new Error("token CSRF tidak ditemukan di /dasbor");
  return m[1];
}
const csrfA = await csrfDari(A);
const csrfB = await csrfDari(B);
const buat = await panggil(A, "/api/form", { method: "POST", headers: { "x-csrf": csrfA }, body: JSON.stringify({ template: "sus" }) });
const { id } = await buat.json();
cek("A membuat formulir", buat.ok && !!id, `status ${buat.status}, id ${id}`);

let r = await panggil(A, `/api/form/${id}`);
cek("A dapat membaca formulirnya sendiri", r.status === 200, `status ${r.status}`);
r = await panggil(B, `/api/form/${id}`);
cek("B tidak dapat membaca formulir A (API)", r.status === 404, `status ${r.status}`);
r = await panggil(B, `/api/form/${id}`, { method: "PUT", headers: { "x-csrf": csrfB }, body: JSON.stringify({ skema: { judul: "diretas", bagian: [] } }) });
cek("B tidak dapat mengubah formulir A", r.status === 404, `status ${r.status}`);
r = await panggil(B, `/api/form/${id}/ekspor?format=csv`);
cek("B tidak dapat mengekspor tanggapan A", r.status === 404 || r.status === 401 || r.status === 403, `status ${r.status}`);
r = await panggil(B, `/dasbor/f/${id}`);
cek("B tidak dapat membuka dasbor formulir A", r.status === 404 || (r.status >= 300 && r.status < 400), `status ${r.status}`);
r = await panggil("", `/api/form/${id}`);
cek("Tanpa login tidak dapat membaca formulir A", r.status === 404 || r.status === 401, `status ${r.status}`);

const gagal = hasil.filter((x) => !x.lulus).length;
console.log(`\n${hasil.length - gagal}/${hasil.length} lulus`);
process.exit(gagal ? 1 : 0);
