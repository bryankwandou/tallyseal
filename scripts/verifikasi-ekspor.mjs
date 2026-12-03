// Menghitung ulang rantai hash dari berkas ekspor JSON Tallyseal, terpisah dari server.
// Pakai: node scripts/verifikasi-ekspor.mjs <berkas.json>
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const sha = (s) => createHash("sha256").update(s).digest("hex");
const teks = readFileSync(process.argv[2], "utf8");
console.log("sha256 berkas:", sha(teks));
const d = JSON.parse(teks);
let rusak = false;
for (const r of d.rantai) {
  let prev = "0".repeat(64);
  r.tanggapan.forEach((t, i) => {
    const salah = [];
    if (t.urut !== i + 1) salah.push("urut");
    if (sha(t.isi_kanonik) !== t.hash_isi) salah.push("hash_isi");
    if (t.hash_sebelumnya !== prev) salah.push("sambungan");
    if (sha(t.hash_sebelumnya + t.hash_isi) !== t.hash_rantai) salah.push("hash_rantai");
    if (salah.length) { rusak = true; console.log(`  ${r.nama} #${t.urut}: ${salah.join(", ")}`); }
    prev = t.hash_rantai;
  });
  const ok = prev === r.hash_terakhir || r.tanggapan.length === 0;
  if (!ok) rusak = true;
  console.log(`${r.nama}: ${r.tanggapan.length} tanggapan, hash terakhir ${prev}, cocok dengan server: ${ok}`);
}
console.log("STATUS:", rusak ? "RUSAK" : "UTUH");
process.exit(rusak ? 1 : 0);
