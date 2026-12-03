# Merekam video walkthrough produksi dengan Playwright (Chromium). Tidak mengirim tanggapan apa pun.
import os, shutil
from playwright.sync_api import sync_playwright
U="https://tallyseal.vercel.app"; OUT=os.path.dirname(os.path.abspath(__file__))
tmp=os.path.join(OUT,"_vid"); os.makedirs(tmp,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch()
    c=b.new_context(viewport={"width":1280,"height":760},record_video_dir=tmp,record_video_size={"width":1280,"height":760},color_scheme="light")
    pg=c.new_page()
    pg.goto(U+"/?lang=en",wait_until="networkidle"); pg.wait_for_timeout(1500)
    bx=pg.locator(".panggung-3d").bounding_box()
    for fx,fy in ((0.2,0.3),(0.85,0.2),(0.8,0.85),(0.5,0.5)): pg.mouse.move(bx["x"]+bx["width"]*fx,bx["y"]+bx["height"]*fy,steps=12); pg.wait_for_timeout(350)
    pg.screenshot(path=os.path.join(OUT,"bukti","01_landing_en.png"))
    pg.click(".tombol-bahasa"); pg.wait_for_timeout(900)
    pg.fill(".panel-bahasa input","indo"); pg.wait_for_timeout(900)
    pg.screenshot(path=os.path.join(OUT,"bukti","02_pemilih_bahasa.png"))
    pg.locator(".panel-bahasa li button").first.click(); pg.wait_for_load_state("networkidle"); pg.wait_for_timeout(1800)
    pg.screenshot(path=os.path.join(OUT,"bukti","03_landing_id.png"))
    pg.click('button.tombol-ikon'); pg.wait_for_timeout(1500)
    pg.screenshot(path=os.path.join(OUT,"bukti","04_landing_gelap.png"))
    for y in (700,1400): pg.mouse.wheel(0,700); pg.wait_for_timeout(900)
    # galeri jenis pertanyaan
    pg.locator("#coba").scroll_into_view_if_needed(); pg.wait_for_timeout(900)
    pg.locator(".skala-galeri label").nth(1).click(); pg.wait_for_timeout(900)
    pg.locator("#tab-ganda").click(); pg.wait_for_timeout(500); pg.locator(".opsi-galeri").nth(1).click(); pg.wait_for_timeout(900)
    pg.locator("#tab-petak").click(); pg.wait_for_timeout(500); pg.locator(".petak-galeri input").nth(2).click(); pg.wait_for_timeout(900)
    pg.screenshot(path=os.path.join(OUT,"bukti","08_galeri_pertanyaan.png"))
    # coba demo segel
    inp=pg.locator(".isian-demo").first
    if inp.count(): inp.scroll_into_view_if_needed(); inp.fill("jawaban diubah"); pg.wait_for_timeout(1500); pg.screenshot(path=os.path.join(OUT,"bukti","05_demo_segel_putus.png"))
    for sel in ("#banding","#teruji","#tanya"):
        pg.locator(sel).scroll_into_view_if_needed(); pg.wait_for_timeout(1100)
    pg.locator(".daftar-tanya summary").first.click(); pg.wait_for_timeout(900)
    pg.screenshot(path=os.path.join(OUT,"bukti","09_teruji_faq.png"))
    pg.click('button.tombol-ikon'); pg.wait_for_timeout(800)
    pg.goto(U+"/f/sus-2361021",wait_until="networkidle"); pg.wait_for_timeout(1500)
    pg.screenshot(path=os.path.join(OUT,"bukti","06_formulir_sus.png"))
    cb=pg.locator('input[type="checkbox"]').first
    if cb.count(): cb.check(); pg.wait_for_timeout(600)
    t=pg.locator('input.isian-garis').first
    if t.count(): t.fill("contoh"); pg.wait_for_timeout(600)
    pg.mouse.wheel(0,600); pg.wait_for_timeout(1200)
    pg.goto(U+"/v/sus-2361021",wait_until="networkidle"); pg.wait_for_timeout(2500)
    pg.screenshot(path=os.path.join(OUT,"bukti","07_halaman_pemeriksaan.png"))
    pg.mouse.wheel(0,600); pg.wait_for_timeout(1500)
    vid=pg.video.path(); c.close(); b.close()
shutil.move(vid, os.path.join(OUT,"walkthrough.webm")); shutil.rmtree(tmp,ignore_errors=True)
print("ok", os.path.getsize(os.path.join(OUT,"walkthrough.webm")))
