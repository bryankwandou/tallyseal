import { notFound } from "next/navigation";
import { tokenCsrf } from "@/lib/auth";
import { bahasaUi } from "@/lib/bahasa-ui";
import { buatEkspor } from "@/lib/ekspor";
import { daftarTanggapan, semuaVersi, versiForm, type IsiTanggapan } from "@/lib/form";
import { formMilik } from "@/lib/milik";
import { labelJawaban, median, rerata, statistik } from "@/lib/ringkasan";
import { semuaItem, type Skema } from "@/lib/skema";
import Sakelar from "@/components/Sakelar";

export const dynamic = "force-dynamic";

const fmt = (n: number | null | undefined, b: string) => (n === null || n === undefined ? "–" : n.toLocaleString(b === "id" ? "id-ID" : "en-GB", { maximumFractionDigits: 2 }));

export default async function Tanggapan({ params, searchParams }: { params: { id: string }; searchParams: { tampil?: string; uji?: string; i?: string } }) {
  const m = await formMilik(params.id);
  if (!m) notFound();
  const b = bahasaUi();
  const t = (en: string, id: string) => (b === "id" ? id : en);
  const denganUji = searchParams.uji === "1";
  const tampil = ["individual", "tabel"].includes(searchParams.tampil || "") ? searchParams.tampil! : "ringkasan";
  const [baris, versi, akhir] = await Promise.all([daftarTanggapan(m.f.id, denganUji), semuaVersi(m.f.id), versiForm(m.f.id)]);
  const urut = baris.slice().sort((a, c) => a.waktu.localeCompare(c.waktu));
  const isi = urut.map((x) => JSON.parse(x.isi_kanonik) as IsiTanggapan);
  const skema: Skema = akhir?.skema || m.f.draf;
  const petaVersi = new Map(versi.map((v) => [v.versi, v.skema]));
  const menerima = m.f.pengaturan?.menerima !== false;
  const q = (o: Record<string, string>) => {
    const p = new URLSearchParams({ tampil, ...(denganUji ? { uji: "1" } : {}), ...o });
    return `?${p.toString()}`;
  };
  const [csv, json] = await Promise.all([buatEkspor(m.f, "csv", denganUji), buatEkspor(m.f, "json", denganUji)]);

  const total = isi.map((x) => x.skor?.total).filter((x): x is number => typeof x === "number");
  const subNama = skema.skor?.subskala || [];
  const prop = skema.skor?.proporsi;

  return (
    <div className="lebar-isi">
      <div className="kartu kepala-tanggapan">
        <div>
          <p className="angka-besar tnum">{baris.length}</p>
          <p className="redup">{t("responses", "tanggapan")}{denganUji ? t(" (including test)", " (termasuk uji)") : ""}</p>
        </div>
        <Sakelar formId={m.f.id} csrf={tokenCsrf()} awal={menerima} label={t("Accepting responses", "Menerima tanggapan")} bahasa={b} />
      </div>

      <div className="bilah-alat">
        <nav className="segmen" aria-label={t("View", "Tampilan")}>
          <a href={q({ tampil: "ringkasan" })} aria-current={tampil === "ringkasan" ? "page" : undefined}>{t("Summary", "Ringkasan")}</a>
          <a href={q({ tampil: "individual" })} aria-current={tampil === "individual" ? "page" : undefined}>{t("Individual", "Individual")}</a>
          <a href={q({ tampil: "tabel" })} aria-current={tampil === "tabel" ? "page" : undefined}>{t("Table", "Tabel")}</a>
        </nav>
        <a className="tautan" href={`?${new URLSearchParams({ tampil, ...(denganUji ? {} : { uji: "1" }) }).toString()}`}>
          {denganUji ? t("Hide test responses", "Sembunyikan tanggapan uji") : t("Include test responses", "Sertakan tanggapan uji")}
        </a>
      </div>

      <details className="kartu ekspor">
        <summary>{t("Export with hashes", "Ekspor beserta hash")}</summary>
        <ul className="daftar-ekspor">
          <li><a href={`/api/form/${m.f.id}/ekspor?format=csv${denganUji ? "&uji=1" : ""}`}>CSV</a> <span className="mono kecil pecah redup">SHA-256 {csv.sha256}</span></li>
          <li><a href={`/api/form/${m.f.id}/ekspor?format=json${denganUji ? "&uji=1" : ""}`}>JSON</a> <span className="mono kecil pecah redup">SHA-256 {json.sha256}</span></li>
        </ul>
        <p className="redup kecil">{t("Each file is generated the same way every time, so the checksum can be recomputed after download.", "Berkas selalu dibuat dengan cara yang sama, sehingga checksum bisa dihitung ulang setelah diunduh.")}</p>
      </details>

      {baris.length === 0 ? (
        <div className="kartu"><p className="redup">{t("No responses yet.", "Belum ada tanggapan.")}</p></div>
      ) : tampil === "ringkasan" ? (
        <>
          {(total.length > 0 || subNama.length > 0 || prop) && (
            <section className="kartu">
              <h2 className="judul-kartu">{t("Scores", "Skor")}</h2>
              <div className="grid-statistik">
                {skema.skor?.total && (
                  <>
                    <Stat label={`${skema.skor.total.nama}: ${t("mean", "rerata")}`} nilai={fmt(rerata(total), b)} />
                    <Stat label={t("Median", "Median")} nilai={fmt(median(total), b)} />
                    <Stat label="Min / max" nilai={total.length ? `${fmt(Math.min(...total), b)} / ${fmt(Math.max(...total), b)}` : "–"} />
                    <Stat label={t("Scored responses", "Tanggapan berskor")} nilai={String(total.length)} />
                  </>
                )}
                {subNama.map((s) => {
                  const v = isi.map((x) => x.skor?.subskala?.[s.id]).filter((x): x is number => typeof x === "number");
                  return <Stat key={s.id} label={`${s.nama}: ${t("mean", "rerata")}`} nilai={fmt(rerata(v), b)} />;
                })}
              </div>
              {skema.skor?.total && total.length > 0 && (
                <Batang data={histogram(total, 0, 100, 10)} label={t("Score distribution", "Sebaran skor")} />
              )}
              {prop && (
                <div className="tabel-gulir">
                  <h3 className="judul-kecil">{prop.nama}</h3>
                  <table className="tabel-data">
                    <thead><tr><th>Item</th><th className="kanan">N</th><th className="kanan">{`≥ ${prop.ambang}`}</th><th className="kanan">{t("Proportion", "Proporsi")}</th></tr></thead>
                    <tbody>
                      {prop.item.map((id) => {
                        const it = semuaItem(skema).find((x) => x.id === id);
                        const v = isi.map((x) => x.jawaban[id]).filter((x): x is number => typeof x === "number");
                        const n = v.filter((x) => x >= prop.ambang).length;
                        return <tr key={id}><td>{it?.judul || id}</td><td className="kanan tnum">{v.length}</td><td className="kanan tnum">{n}</td><td className="kanan tnum">{v.length ? fmt(n / v.length, b) : "–"}</td></tr>;
                      })}
                    </tbody>
                  </table>
                  <p className="redup kecil">{t("Mean of item proportions (S-CVI/Ave)", "Rerata proporsi item (S-CVI/Ave)")}: {fmt(rerata(prop.item.map((id) => { const v = isi.map((x) => x.jawaban[id]).filter((x): x is number => typeof x === "number"); return v.length ? v.filter((x) => x >= prop.ambang).length / v.length : 0; })), b)}</p>
                </div>
              )}
            </section>
          )}
          {statistik(skema, isi).map((st) => (
            <section className="kartu" key={st.item.id}>
              <h2 className="judul-kartu">{st.item.judul}</h2>
              <p className="redup kecil">{st.jumlah} {t("responses", "tanggapan")}{st.rerata != null ? ` · ${t("mean", "rerata")} ${fmt(st.rerata, b)} · median ${fmt(st.median, b)}` : ""}</p>
              {st.hitung && <Batang data={st.hitung} label={st.item.judul} vertikal={st.item.jenis === "skala"} />}
              {st.nps && (
                <p className="nps">
                  <strong className="tnum">NPS {st.nps.skor > 0 ? "+" : ""}{st.nps.skor}</strong>
                  <span className="redup kecil">{t("Promoters (9–10)", "Promotor (9–10)")} {st.nps.promotor} · {t("Passives (7–8)", "Pasif (7–8)")} {st.nps.pasif} · {t("Detractors (0–6)", "Detraktor (0–6)")} {st.nps.detraktor}</span>
                </p>
              )}
              {st.peringkat && (
                <table className="tabel-data">
                  <thead><tr><th>{t("Option", "Opsi")}</th><th className="kanan">{t("Average rank", "Rata-rata peringkat")}</th><th className="kanan">{t("Ranked first", "Di urutan pertama")}</th></tr></thead>
                  <tbody>{st.peringkat.map((p) => <tr key={p.label}><td>{p.label}</td><td className="kanan tnum">{p.rerata ? fmt(p.rerata, b) : "–"}</td><td className="kanan tnum">{p.pertama}</td></tr>)}</tbody>
                </table>
              )}
              {st.petak && st.petak.map((p) => <div key={p.baris}><h3 className="judul-kecil">{p.baris}</h3><Batang data={p.hitung} label={p.baris} /></div>)}
              {st.teks && st.teks.length > 0 && (
                <ul className="daftar-teks">{st.teks.slice(0, 200).map((x, i) => <li key={i}>{x}</li>)}</ul>
              )}
            </section>
          ))}
        </>
      ) : tampil === "individual" ? (
        (() => {
          const i = Math.min(Math.max(Number(searchParams.i) || 1, 1), urut.length);
          const x = urut[i - 1];
          const d = isi[i - 1];
          const sk = petaVersi.get(x.versi) || skema;
          return (
            <section className="kartu">
              <div className="nav-individual">
                <a className={`tombol-kedua${i <= 1 ? " mati" : ""}`} href={q({ tampil: "individual", i: String(i - 1) })} aria-disabled={i <= 1}>{t("Previous", "Sebelumnya")}</a>
                <span className="tnum">{i} / {urut.length}</span>
                <a className={`tombol-kedua${i >= urut.length ? " mati" : ""}`} href={q({ tampil: "individual", i: String(i + 1) })} aria-disabled={i >= urut.length}>{t("Next", "Berikutnya")}</a>
              </div>
              <dl className="bukti">
                <dt>ID</dt><dd className="mono">{x.id}</dd>
                <dt>{t("Server time", "Waktu server")}</dt><dd>{new Date(x.waktu).toLocaleString(b === "id" ? "id-ID" : "en-GB", { dateStyle: "long", timeStyle: "medium", timeZone: "Asia/Makassar" })} WITA</dd>
                <dt>{t("Chain", "Rantai")}</dt><dd>{x.uji ? t("test", "uji") : t("live", "nyata")} #{x.urut} · {t("schema version", "versi skema")} {x.versi}</dd>
                {d.skor?.total != null && <><dt>{sk.skor?.total?.nama || "Score"}</dt><dd className="tnum"><strong>{fmt(d.skor.total, b)}</strong></dd></>}
                <dt>SHA-256</dt><dd className="mono pecah kecil">{x.hash_isi}</dd>
              </dl>
              {semuaItem(sk).filter((it) => it.jenis !== "info").map((it) => (
                <div className="jawaban-individual" key={it.id}>
                  <p className="judul-q">{it.judul}</p>
                  <p className={d.jawaban[it.id] === undefined ? "redup" : ""}>{d.jawaban[it.id] === undefined ? t("No answer", "Tidak dijawab") : labelJawaban(it, d.jawaban[it.id])}</p>
                </div>
              ))}
            </section>
          );
        })()
      ) : (
        <div className="kartu tabel-gulir">
          <table className="tabel-data rapat">
            <thead>
              <tr>
                <th>#</th><th>{t("Server time", "Waktu server")}</th>
                {skema.skor?.total && <th className="kanan">{skema.skor.total.nama}</th>}
                {semuaItem(skema).filter((it) => it.jenis !== "info").map((it) => <th key={it.id} title={it.judul}>{it.judul.length > 40 ? it.judul.slice(0, 38) + "…" : it.judul}</th>)}
                <th>SHA-256</th>
              </tr>
            </thead>
            <tbody>
              {urut.map((x, n) => {
                const d = isi[n];
                const sk = petaVersi.get(x.versi) || skema;
                return (
                  <tr key={x.id}>
                    <td className="tnum">{x.uji ? "u" : ""}{x.urut}</td>
                    <td className="tnum nowrap">{new Date(x.waktu).toLocaleString(b === "id" ? "id-ID" : "en-GB", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Makassar" })}</td>
                    {skema.skor?.total && <td className="kanan tnum"><strong>{fmt(d.skor?.total, b)}</strong></td>}
                    {semuaItem(skema).filter((it) => it.jenis !== "info").map((it) => {
                      const ix = semuaItem(sk).find((y) => y.id === it.id) || it;
                      return <td key={it.id}>{labelJawaban(ix, d.jawaban[it.id])}</td>;
                    })}
                    <td className="mono kecil">{x.hash_isi.slice(0, 12)}…</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, nilai }: { label: string; nilai: string }) {
  return <div className="stat"><span className="redup kecil">{label}</span><strong className="tnum">{nilai}</strong></div>;
}

function histogram(v: number[], min: number, maks: number, lebar: number) {
  const out: { label: string; n: number }[] = [];
  for (let a = min; a < maks; a += lebar) out.push({ label: `${a}–${a + lebar}`, n: v.filter((x) => x >= a && (x < a + lebar || (a + lebar === maks && x <= maks))).length });
  return out;
}

/** Grafik batang satu seri: tanpa legenda, label nilai langsung, batang tumbuh saat tampil. */
function Batang({ data, label, vertikal = false }: { data: { label: string; n: number }[]; label: string; vertikal?: boolean }) {
  const maks = Math.max(1, ...data.map((d) => d.n));
  const total = data.reduce((a, d) => a + d.n, 0) || 1;
  if (vertikal) {
    return (
      <div className="kolom-grafik" role="img" aria-label={`${label}: ${data.map((d) => `${d.label} = ${d.n}`).join(", ")}`}>
        {data.map((d) => (
          <div className="kolom-batang" key={d.label} title={`${d.label}: ${d.n} (${Math.round((d.n / total) * 100)}%)`}>
            <span className="nilai-batang tnum">{d.n}</span>
            <span className="batang-v" style={{ ["--f" as string]: String(d.n / maks) }} />
            <span className="label-batang">{d.label}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grafik-h" role="img" aria-label={`${label}: ${data.map((d) => `${d.label} = ${d.n}`).join(", ")}`}>
      {data.map((d) => (
        <div className="baris-batang" key={d.label} title={`${d.label}: ${d.n} (${Math.round((d.n / total) * 100)}%)`}>
          <span className="label-batang">{d.label}</span>
          <span className="jalur-batang"><span className="batang-h" style={{ ["--w" as string]: `${(d.n / maks) * 100}%` }} /></span>
          <span className="nilai-batang tnum">{d.n} <span className="redup">({Math.round((d.n / total) * 100)}%)</span></span>
        </div>
      ))}
    </div>
  );
}
