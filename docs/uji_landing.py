# Uji halaman depan di Chromium, Firefox, dan WebKit (desktop dan HP).
# Pakai: PLAYWRIGHT_BROWSERS_PATH=E:/pw-browsers python docs/uji_landing.py docs/bukti
import json, os, sys
from playwright.sync_api import sync_playwright

URL = "https://tallyseal.vercel.app/"
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
hasil = []

def cek(nama, ok, info=""):
    hasil.append({"nama": nama, "lulus": bool(ok), "info": info})
    print(("LULUS " if ok else "GAGAL ") + nama + (f"  ({info})" if info else ""))

def gulir_habis(page):
    page.evaluate("""async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); }""")
    page.wait_for_timeout(1500)

with sync_playwright() as p:
    for nama_b, jenis in [("chromium", p.chromium), ("firefox", p.firefox), ("webkit", p.webkit)]:
        b = jenis.launch(executable_path=os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright", "chromium_headless_shell-1228", "chrome-headless-shell-win64", "chrome-headless-shell.exe")) if nama_b == "chromium" else jenis.launch()
        for ukuran, vp in [("desktop", {"width": 1366, "height": 860}), ("hp", {"width": 390, "height": 844})]:
            ctx = b.new_context(viewport=vp)
            page = ctx.new_page()
            galat = []
            page.on("pageerror", lambda e: galat.append(str(e)))
            page.on("console", lambda m: galat.append(m.text) if m.type == "error" else None)
            page.goto(URL, wait_until="networkidle")
            gulir_habis(page)
            tag = f"{nama_b}_{ukuran}"
            cek(f"{tag}: tanpa galat konsol", not galat, "; ".join(galat)[:200])
            lebar = page.evaluate("[document.documentElement.scrollWidth, window.innerWidth]")
            cek(f"{tag}: tidak bisa digulir ke samping", lebar[0] <= lebar[1], str(lebar))
            tersembunyi = page.evaluate("Array.from(document.querySelectorAll('[data-rv]')).filter(e => getComputedStyle(e).opacity !== '1').length")
            cek(f"{tag}: semua bagian tampil setelah digulir", tersembunyi == 0, f"{tersembunyi} masih tersembunyi")
            for sel in ["#cara", "#video", "#coba", "#bukti", "#banding", "#template", "#teruji", "#tanya", ".pita-angka"]:
                cek(f"{tag}: ada {sel}", page.locator(sel).count() == 1)
            # Galeri: ganti tab dan pastikan sidik jari berubah
            page.locator("#coba").scroll_into_view_if_needed()
            h1 = page.locator(".sidik-galeri").inner_text()
            page.locator(".skala-galeri label", has_text="2").click()
            page.wait_for_timeout(300)
            h2 = page.locator(".sidik-galeri").inner_text()
            cek(f"{tag}: skala mengubah sidik jari", h1 != h2 and len(h2) == 64, f"{h1[:8]} -> {h2[:8]}")
            page.locator("#tab-singkat").click()
            page.locator("#g-singkat").fill("Teknik Informatika")
            page.wait_for_timeout(300)
            cek(f"{tag}: isian singkat tersimpan", "Teknik Informatika" in page.locator(".simpan-galeri pre").inner_text())
            page.locator("#tab-singkat").focus()
            page.keyboard.press("ArrowRight")
            cek(f"{tag}: tab bisa dipindah dengan panah", page.locator("#tab-ganda").get_attribute("aria-selected") == "true")
            # Demo rantai: ubah jawaban kedua, rantai putus dari #2
            page.locator("#demo-1").fill('{"q1":1,"q2":1}')
            page.wait_for_timeout(400)
            cek(f"{tag}: demo memutus segel", page.locator(".mata-rantai.putus").count() == 2)
            page.locator(".sampul-video").click()
            page.wait_for_timeout(500)
            cek(f"{tag}: tombol putar memasang video", page.locator("#video video").count() == 1)
            page.locator(".daftar-tanya summary").first.click()
            cek(f"{tag}: FAQ terbuka", page.locator(".daftar-tanya details").first.get_attribute("open") is not None)
            page.goto(URL, wait_until="networkidle")
            gulir_habis(page)
            try:
                page.screenshot(path=f"{OUT}/landing2_{tag}.png", full_page=True, timeout=60000)
            except Exception as e:
                print("SCREENSHOT GAGAL", tag, str(e)[:80], page.evaluate("document.fonts.status"))
            if nama_b == "chromium" and ukuran == "desktop":
                page.emulate_media(color_scheme="dark")
                page.goto(URL + "?lang=id", wait_until="networkidle")
                gulir_habis(page)
                page.screenshot(path=f"{OUT}/landing2_chromium_desktop_gelap_id.png", full_page=True)
                # tilt
                box = page.locator(".panggung-3d").bounding_box()
                page.mouse.move(box["x"] + box["width"] * 0.9, box["y"] + box["height"] * 0.1)
                page.wait_for_timeout(200)
                mx = page.evaluate("getComputedStyle(document.querySelector('.panggung-3d')).getPropertyValue('--mx')")
                cek("chromium_desktop: tumpukan 3D miring mengikuti kursor", mx.strip() not in ("", "0deg"), mx)
            ctx.close()
        b.close()

lulus = sum(1 for h in hasil if h["lulus"])
print(f"\n{lulus}/{len(hasil)} lulus")
json.dump(hasil, open(f"{OUT}/uji_landing_baru.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
