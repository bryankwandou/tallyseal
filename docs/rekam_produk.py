# Merekam tur produk dan tangkapan layar landing dari produksi dengan Playwright (Chromium).
# Alur nyata: daftar akun uji, buat formulir dari template, terbitkan, bagikan, isi, lihat ringkasan.
# Di akhir akun uji dihapus lewat fitur "Hapus akun", jadi tidak ada formulir sisa di dasbor.
# Pakai: py -3.12 docs/rekam_produk.py [https://tallyseal.vercel.app]
import os, random, shutil, string, sys, json
from playwright.sync_api import sync_playwright

U = (sys.argv[1] if len(sys.argv) > 1 else "https://tallyseal.vercel.app").rstrip("/")
AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAYAR = os.path.join(AKAR, "public", "layar"); os.makedirs(LAYAR, exist_ok=True)
tmp = os.path.join(AKAR, "docs", "_vid"); os.makedirs(tmp, exist_ok=True)
acak = "".join(random.choices(string.ascii_lowercase + string.digits, k=6))
EMAIL, SANDI = f"uji-tur-{acak}@example.com", f"sandi-tur-{acak}-panjang"
W, H = 1280, 800

def jeda(pg, ms): pg.wait_for_timeout(ms)

# Email akun uji yang acak diganti alamat contoh di header sebelum memotret.
RAPI = r"""document.querySelectorAll('header *').forEach(e => { if (e.children.length === 0 && /@example\.com/.test(e.textContent)) e.textContent = 'rani@example.com'; })"""
def potret(pg, path, y=0):
    pg.evaluate(f"window.scrollTo(0, {y})"); jeda(pg, 500); pg.evaluate(RAPI); pg.screenshot(path=path)

with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={"width": W, "height": H}, record_video_dir=tmp, record_video_size={"width": W, "height": H}, color_scheme="light", locale="en-US")
    pg = c.new_page()
    pg.goto(U + "/?lang=en", wait_until="networkidle"); jeda(pg, 1800)
    pg.mouse.wheel(0, 500); jeda(pg, 900); pg.mouse.wheel(0, -500); jeda(pg, 500)

    # Daftar
    pg.goto(U + "/daftar", wait_until="networkidle"); jeda(pg, 500)
    pg.fill('input[name="nama"]', "Rani"); pg.fill('input[name="email"]', EMAIL); pg.fill('input[name="sandi"]', SANDI); jeda(pg, 400)
    pg.locator('form button[type="submit"], form button').last.click()
    pg.wait_for_url("**/dasbor**", timeout=20000); pg.wait_for_load_state("networkidle"); jeda(pg, 1500)

    # Buat dari template
    pg.locator(".kartu-template", has_text="Customer feedback").click()
    pg.wait_for_url("**/edit", timeout=20000); pg.wait_for_load_state("networkidle"); jeda(pg, 1000)
    pg.fill(".isian-judul", ""); pg.type(".isian-judul", "Reading room feedback", delay=45)
    try:
        bintang = pg.locator("label.baris-centang", has_text="Show as stars").locator("input:not([disabled])").first
        bintang.scroll_into_view_if_needed(); bintang.check(); jeda(pg, 700)
    except Exception as e:
        print("lewati bintang:", e)
    pg.wait_for_selector("text=All changes saved", timeout=15000)
    pg.reload(wait_until="networkidle"); jeda(pg, 1000)
    potret(pg, os.path.join(LAYAR, "editor.png"), 0)
    potret(pg, os.path.join(AKAR, "public", "walkthrough-poster.png"), 0)
    pg.mouse.wheel(0, 700); jeda(pg, 1200); pg.evaluate("window.scrollTo(0, 0)"); jeda(pg, 400)

    pg.click("button:has-text('Publish')")
    pg.wait_for_selector(".catatan-pratinjau a", timeout=15000); jeda(pg, 1200)
    tautan = pg.locator(".catatan-pratinjau a").get_attribute("href")
    slug = tautan.rstrip("/").split("/")[-1]
    id_form = pg.url.split("/dasbor/f/")[1].split("/")[0]

    # Bagikan
    pg.goto(U + f"/dasbor/f/{id_form}/bagikan", wait_until="networkidle"); jeda(pg, 1500)
    potret(pg, os.path.join(LAYAR, "bagikan.png"), 0)
    pg.mouse.wheel(0, 500); jeda(pg, 1000)

    # Isi sebagai responden
    pg.goto(U + tautan, wait_until="networkidle"); jeda(pg, 1200)
    pg.screenshot(path=os.path.join(LAYAR, "formulir.png"))
    pg.locator('input[name="nps"][value="9"]').check(force=True); jeda(pg, 500)
    pg.locator('input[name="puas"][value="4"]').check(force=True); jeda(pg, 500)
    pg.locator("label", has_text="Website").first.click(); jeda(pg, 400)
    pg.locator("textarea").first.fill("Longer opening hours on weekends, please."); jeda(pg, 600)
    pg.locator("button", has_text="Submit").last.click()
    pg.wait_for_selector("text=Thanks for the feedback", timeout=20000); jeda(pg, 1800)

    # Beberapa tanggapan lain lewat API publik yang sama dengan formulir
    contoh = [(10, 5, ["p1", "p2"], "Quiet and clean."), (8, 4, ["p1"], "More power sockets."), (6, 3, ["p3"], "Wi-Fi drops in the afternoon."),
              (9, 5, ["p2", "p4"], ""), (7, 4, ["p1", "p3"], "Chairs could be better."), (10, 5, ["p1"], "Great place to study."), (4, 2, ["p4"], "Too crowded at noon.")]
    for nps, puas, pakai, saran in contoh:
        j = {"nps": nps, "puas": puas, "pakai": pakai}
        if saran: j["perbaiki"] = saran
        r = pg.evaluate("""async ([slug, j]) => { const r = await fetch(`/api/f/${slug}/kirim`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jawaban: j, bahasa: 'en', kunci: crypto.randomUUID() }) }); return r.status; }""", [slug, j])
        if r != 200: print("kirim gagal", r)

    pg.goto(U + f"/dasbor/f/{id_form}/tanggapan", wait_until="networkidle"); jeda(pg, 2200)
    y = pg.evaluate("""(() => { const h = Array.from(document.querySelectorAll('h2, h3')).find(e => /Scores/.test(e.textContent)); return h ? Math.max(0, h.getBoundingClientRect().top + scrollY - 90) : 380; })()""")
    potret(pg, os.path.join(LAYAR, "ringkasan.png"), y)
    pg.mouse.wheel(0, 600); jeda(pg, 1500); pg.mouse.wheel(0, 600); jeda(pg, 1500)

    kuki = c.cookies()
    vid = pg.video.path(); c.close()

    # Hapus akun uji (di luar rekaman)
    c2 = b.new_context(); c2.add_cookies(kuki); p2 = c2.new_page()
    p2.on("dialog", lambda d: d.accept())
    p2.goto(U + "/dasbor/profil", wait_until="networkidle")
    p2.fill('.zona-bahaya input[name="sandi"]', SANDI); p2.click(".zona-bahaya .tombol-bahaya")
    p2.wait_for_url(U + "/", timeout=20000)
    p2.goto(U + "/dasbor", wait_until="networkidle")
    print("akun uji dihapus:", "/masuk" in p2.url, p2.url)
    b.close()

shutil.move(vid, os.path.join(AKAR, "public", "walkthrough.webm")); shutil.rmtree(tmp, ignore_errors=True)
print("ok", json.dumps({f: os.path.getsize(os.path.join(LAYAR, f)) for f in os.listdir(LAYAR)}), os.path.getsize(os.path.join(AKAR, "public", "walkthrough.webm")))
