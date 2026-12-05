# Uji alur pembuat formulir di produksi lewat UI: daftar akun uji, buat dari template, ganti judul, terbitkan,
# buka tautan publik, ganti judul lagi dan terbitkan versi 2. Memakai akun uji-*@example.com.
# Pakai: python docs/uji_alur_pembuat.py [https://tallyseal.vercel.app]
import json, os, random, string, sys
from playwright.sync_api import sync_playwright

U = (sys.argv[1] if len(sys.argv) > 1 else "https://tallyseal.vercel.app").rstrip("/")
acak = "".join(random.choices(string.ascii_lowercase + string.digits, k=6))
hasil = []

def cek(nama, ok, info=""):
    hasil.append({"nama": nama, "lulus": bool(ok), "info": info})
    print(("LULUS " if ok else "GAGAL ") + nama + (f"  ({info})" if info else ""))

exe = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright", "chromium_headless_shell-1228", "chrome-headless-shell-win64", "chrome-headless-shell.exe")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe) if os.path.exists(exe) else p.chromium.launch()
    pg = b.new_page(viewport={"width": 1280, "height": 860})
    pg.goto(U + "/daftar", wait_until="networkidle")
    pg.fill('input[name="nama"]', "Uji Alur")
    pg.fill('input[name="email"]', f"uji-alur-{acak}@example.com")
    pg.fill('input[name="sandi"]', f"sandi-uji-{acak}-panjang")
    pg.locator('form button[type="submit"], form button').last.click()
    pg.wait_for_url("**/dasbor**", timeout=20000)
    cek("Daftar akun lalu masuk dasbor", "/dasbor" in pg.url, pg.url)
    cek("Dasbor akun baru kosong (bukan formulir orang lain)", pg.locator("table.tabel-data").count() == 0)

    pg.locator(".kartu-template").nth(1).click()  # template SUS
    pg.wait_for_url("**/edit", timeout=20000)
    cek("Template membuka editor formulir milik sendiri", pg.url.endswith("/edit"), pg.url)
    judul1 = f"Kuesioner uji {acak}"
    pg.fill(".isian-judul", judul1)
    pg.wait_for_selector("text=All changes saved", timeout=15000)
    pg.click("button:has-text('Publish')")
    pg.wait_for_selector(".catatan-pratinjau a", timeout=15000)
    tautan = pg.locator(".catatan-pratinjau a").get_attribute("href")
    cek("Terbitkan menghasilkan tautan publik sendiri", tautan and tautan.startswith("/f/") and "sus-2361021" not in tautan, tautan or "")

    pub = b.new_page()
    pub.goto(U + tautan, wait_until="networkidle")
    cek("Tautan publik menampilkan judul baru", judul1 in pub.content())

    judul2 = f"Kuesioner uji {acak} versi 2"
    pg.fill(".isian-judul", judul2)
    pg.wait_for_selector("text=All changes saved", timeout=15000)
    pg.click("button:has-text('Publish')")
    pg.wait_for_selector("text=version 2", timeout=15000)
    pub.reload(wait_until="networkidle")
    cek("Judul bisa diganti lagi dan terbit sebagai versi 2", judul2 in pub.content())

    pg.goto(U + "/dasbor", wait_until="networkidle")
    cek("Formulir baru muncul di daftar dasbor", pg.locator("table.tabel-data", has_text=judul2).count() == 1)

    # Bersihkan lewat fitur "Hapus akun": akun, sesi, dan formulirnya hilang dari produksi.
    pg.on("dialog", lambda d: d.accept())
    pg.goto(U + "/dasbor/profil", wait_until="networkidle")
    pg.fill('.zona-bahaya input[name="sandi"]', f"sandi-uji-{acak}-panjang")
    pg.click(".zona-bahaya .tombol-bahaya")
    pg.wait_for_url(U + "/", timeout=20000)
    pg.goto(U + "/dasbor", wait_until="networkidle")
    cek("Hapus akun lewat profil mengakhiri sesi", "/masuk" in pg.url, pg.url)
    pub.goto(U + tautan, wait_until="networkidle")
    cek("Tautan publik formulir ikut tidak tersedia", judul2 not in pub.content())
    b.close()

lulus = sum(h["lulus"] for h in hasil)
print(f"\n{lulus}/{len(hasil)} lulus")
os.makedirs("docs/bukti", exist_ok=True)
json.dump(hasil, open("docs/bukti/uji_alur_pembuat.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
sys.exit(0 if lulus == len(hasil) else 1)
