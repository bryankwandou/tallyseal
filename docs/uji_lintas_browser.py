# Uji tampilan dan interaksi di Firefox dan WebKit (mesin Safari) terhadap produksi. Tidak mengirim tanggapan.
import os, sys, io, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
from playwright.sync_api import sync_playwright
U = "https://tallyseal.vercel.app"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bukti")
hasil = []
def cek(br, nama, ok, info=""):
    hasil.append({"browser": br, "uji": nama, "lulus": bool(ok), "info": info}); print(("LULUS" if ok else "GAGAL"), br, "|", nama, "|", info)
with sync_playwright() as p:
    for br in ["firefox", "webkit"]:
        # Firefox 157 di Windows ini crash di proses konten bersandbox; satu proses tanpa sandbox tetap mesin Gecko yang sama.
        b = p.firefox.launch(env={**os.environ, "MOZ_DISABLE_CONTENT_SANDBOX": "1", "MOZ_DISABLE_GPU_SANDBOX": "1"}, firefox_user_prefs={"fission.autostart": False, "dom.ipc.processCount": 1}) if br == "firefox" else getattr(p, br).launch()
        for vp, label in [({"width": 1280, "height": 800}, "desktop"), ({"width": 390, "height": 844}, "hp")]:
            c = b.new_context(viewport=vp); pg = c.new_page(); galat = []
            pg.on("pageerror", lambda e: galat.append(str(e)[:150]))
            r = pg.goto(U + "/?lang=id", wait_until="networkidle"); pg.wait_for_timeout(1200)
            cek(br, f"{label}: landing dimuat", r.status == 200, f"status {r.status}")
            lebar = pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            cek(br, f"{label}: tanpa gulir horizontal", lebar)
            cek(br, f"{label}: animasi 3D ada", pg.evaluate("getComputedStyle(document.querySelector('.tumpuk-3d')).transformStyle") == "preserve-3d")
            pg.screenshot(path=os.path.join(OUT, f"lintas_{br}_{label}_landing.png"))
            pg.click("button.tombol-ikon"); pg.wait_for_timeout(500)
            cek(br, f"{label}: toggle tema", pg.evaluate("document.documentElement.dataset.theme") in ("dark", "light"), pg.evaluate("document.documentElement.dataset.theme"))
            pg.click(".tombol-bahasa"); pg.wait_for_timeout(500)
            n = pg.locator(".panel-bahasa li").count()
            cek(br, f"{label}: pemilih bahasa", n >= 200, f"{n} bahasa")
            pg.keyboard.press("Escape"); pg.mouse.click(5, 400)
            r = pg.goto(U + "/f/sus-2361021", wait_until="networkidle"); pg.wait_for_timeout(1000)
            cek(br, f"{label}: formulir SUS dimuat", r.status == 200 and pg.locator("h1").count() > 0, f"status {r.status}")
            pg.locator('input[type="checkbox"]').first.check()
            cek(br, f"{label}: kotak persetujuan bisa dicentang", pg.locator('input[type="checkbox"]').first.is_checked())
            pg.locator("input.isian-garis").first.fill("uji")
            cek(br, f"{label}: isian teks bisa diketik", pg.locator("input.isian-garis").first.input_value() == "uji")
            pg.screenshot(path=os.path.join(OUT, f"lintas_{br}_{label}_formulir.png"))
            r = pg.goto(U + "/v/sus-2361021", wait_until="networkidle"); pg.wait_for_timeout(1500)
            cek(br, f"{label}: halaman pemeriksaan UTUH", r.status == 200 and "UTUH" in pg.content(), f"status {r.status}")
            cek(br, f"{label}: tanpa galat JavaScript", not galat, "; ".join(galat[:2]))
            c.close()
        b.close()
json.dump(hasil, open(os.path.join(OUT, "uji_lintas_browser.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
g = sum(not x["lulus"] for x in hasil); print(f"\n{len(hasil)-g}/{len(hasil)} lulus")
