# Uji fitur formulir tambahan di produksi: pertanyaan peringkat, telepon, tautan situs, NPS di ringkasan,
# pengaturan "buka pada" dan pengalihan setelah kirim. Memakai akun uji-*@example.com yang dihapus di akhir.
# Pakai: python docs/uji_fitur_baru.py [https://tallyseal.vercel.app]
import json, os, random, re, string, sys
from playwright.sync_api import sync_playwright

U = (sys.argv[1] if len(sys.argv) > 1 else "https://tallyseal.vercel.app").rstrip("/")
acak = "".join(random.choices(string.ascii_lowercase + string.digits, k=6))
sandi = f"sandi-uji-{acak}-panjang"
hasil = []

def cek(nama, ok, info=""):
    hasil.append({"nama": nama, "lulus": bool(ok), "info": info})
    print(("LULUS " if ok else "GAGAL ") + nama + (f"  ({info})" if info else ""))

SKEMA = {
    "judul": f"Uji fitur {acak}", "bahasa": "en", "tema": {"warna": "#2e6a4f"},
    "bagian": [{"id": "b1", "item": [
        {"id": "urut", "jenis": "peringkat", "judul": "Rank these features", "wajib": True,
         "opsi": [{"id": "a", "label": "Alpha"}, {"id": "b", "label": "Beta"}, {"id": "c", "label": "Gamma"}]},
        {"id": "hp", "jenis": "telepon", "judul": "Phone number", "wajib": True},
        {"id": "web", "jenis": "url", "judul": "Your website"},
        {"id": "nps", "jenis": "skala", "judul": "How likely are you to recommend us?", "wajib": True,
         "skala": {"min": 0, "maks": 10, "labelMin": "Not likely", "labelMaks": "Very likely"}},
    ]}],
}

exe = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright", "chromium_headless_shell-1228", "chrome-headless-shell-win64", "chrome-headless-shell.exe")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe) if os.path.exists(exe) else p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1280, "height": 860})
    pg = ctx.new_page()
    pg.goto(U + "/daftar", wait_until="networkidle")
    pg.fill('input[name="nama"]', "Uji Fitur")
    pg.fill('input[name="email"]', f"uji-fitur-{acak}@example.com")
    pg.fill('input[name="sandi"]', sandi)
    pg.locator("form button").last.click()
    pg.wait_for_url("**/dasbor**", timeout=20000)
    csrf = re.search(r'csrf[\\"]*:[\\"]*([0-9a-f]{40})', pg.content()).group(1)
    H = {"origin": U, "x-csrf": csrf, "content-type": "application/json"}
    api = lambda metode, jalur, data=None: ctx.request.fetch(U + jalur, method=metode, headers=H, data=json.dumps(data) if data is not None else None)
    try:
        r = api("POST", "/api/form", {"template": "kosong"})
        f = r.json(); fid, slug = f["id"], f["slug"]
        cek("Formulir kosong dibuat", r.ok, slug)
        r = api("PUT", f"/api/form/{fid}", {"skema": SKEMA})
        cek("Draf dengan peringkat, telepon, tautan situs, dan skala 0-10 disimpan", r.ok, str(r.status))
        r = api("POST", f"/api/form/{fid}", {"aksi": "terbitkan"})
        cek("Formulir diterbitkan", r.ok, str(r.status))
        r = api("POST", f"/api/form/{fid}", {"aksi": "pengaturan", "pengaturan": {"menerima": True, "alihkan": "javascript:alert(1)"}})
        cek("Pengalihan ke alamat bukan https ditolak", r.status == 400 and r.json().get("kode") == "alihkan", str(r.status))
        tujuan = U + "/?lang=en"
        r = api("POST", f"/api/form/{fid}", {"aksi": "pengaturan", "pengaturan": {"menerima": True, "alihkan": tujuan}})
        cek("Pengalihan https disimpan", r.ok, str(r.status))

        res = b.new_context(viewport={"width": 390, "height": 844}).new_page()
        res.goto(U + "/f/" + slug, wait_until="networkidle")
        baris = res.locator(".baris-peringkat")
        cek("Pertanyaan peringkat menampilkan 3 opsi bernomor", baris.count() == 3, str(baris.count()))
        res.click("button[aria-label='Move down: Alpha']")
        urutan = res.locator(".label-peringkat").all_inner_texts()
        cek("Tombol panah mengubah urutan", urutan == ["Beta", "Alpha", "Gamma"], ", ".join(urutan))
        cek("Input telepon memakai keyboard telepon", res.locator("#q-hp input").get_attribute("type") == "tel")
        res.fill("#q-hp input", "0812abc")
        res.click("#q-nps label:has-text('10')")
        res.click("button:has-text('Submit')")
        res.wait_for_selector("#q-hp .pesan-galat, #q-hp [id^='g-']", timeout=10000)
        cek("Nomor telepon tidak sah ditolak dengan pesan jelas", "phone number" in res.locator("#q-hp").inner_text().lower(), res.locator("#q-hp").inner_text()[-80:])
        res.fill("#q-hp input", "+62 812 3456 7890")
        res.fill("#q-web input", "example.com")
        res.click("button:has-text('Submit')")
        res.wait_for_selector(".terekam", timeout=20000)
        teks = res.locator(".kartu-judul").inner_text()
        cek("Halaman terima kasih memberi tahu pengalihan", "Taking you to tallyseal.vercel.app" in teks, teks[:120].replace("\n", " "))
        res.wait_for_url(tujuan + "*", timeout=15000)
        cek("Responden dialihkan ke alamat yang diatur", res.url.startswith(tujuan), res.url)

        pg.goto(U + f"/dasbor/f/{fid}/tanggapan", wait_until="networkidle")
        isi = pg.content()
        nps = pg.locator(".nps").inner_text() if pg.locator(".nps").count() else ""
        cek("Ringkasan menampilkan NPS", "NPS +100" in nps and "Promoters (9–10) 1" in nps, nps.replace("\n", " "))
        sel = pg.locator("table.tabel-data tbody tr").first.inner_text()
        cek("Ringkasan peringkat: Beta di urutan pertama", sel.startswith("Beta"), sel.replace("\t", " | "))
        pg.goto(U + f"/dasbor/f/{fid}/tanggapan?tampil=individual&i=1", wait_until="networkidle")
        ind = pg.content()
        cek("Tanggapan individual menyimpan telepon dan tautan yang dirapikan", "+62 812 3456 7890" in ind and "https://example.com/" in ind)

        r = api("POST", f"/api/form/{fid}", {"aksi": "pengaturan", "pengaturan": {"menerima": True, "bukaPada": "2099-01-01T00:00:00.000Z"}})
        res.goto(U + "/f/" + slug, wait_until="networkidle")
        cek("Formulir dengan jadwal buka di masa depan belum menerima tanggapan", r.ok and "not open yet" in res.content())
    finally:
        pg.on("dialog", lambda d: d.accept())
        pg.goto(U + "/dasbor/profil", wait_until="networkidle")
        pg.fill('.zona-bahaya input[name="sandi"]', sandi)
        pg.click(".zona-bahaya .tombol-bahaya")
        pg.wait_for_url(U + "/", timeout=20000)
        pg.goto(U + "/dasbor", wait_until="networkidle")
        cek("Akun uji dihapus lewat profil", "/masuk" in pg.url, pg.url)
        b.close()

lulus = sum(h["lulus"] for h in hasil)
print(f"\n{lulus}/{len(hasil)} lulus")
os.makedirs("docs/bukti", exist_ok=True)
json.dump(hasil, open("docs/bukti/uji_fitur_baru.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
sys.exit(0 if lulus == len(hasil) else 1)
