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
    pilih = sys.argv[2].split(",") if len(sys.argv) > 2 else ["chromium", "firefox", "webkit"]
    for nama_b, jenis in [("chromium", p.chromium), ("firefox", p.firefox), ("webkit", p.webkit)]:
        if nama_b not in pilih:
            continue
        b =jenis.launch(executable_path=os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright", "chromium_headless_shell-1228", "chrome-headless-shell-win64", "chrome-headless-shell.exe")) if nama_b == "chromium" else (
            # Firefox 157 di Windows ini crash di proses konten bersandbox; satu proses tanpa sandbox tetap mesin Gecko yang sama.
            jenis.launch(env={**os.environ, "MOZ_DISABLE_CONTENT_SANDBOX": "1", "MOZ_DISABLE_GPU_SANDBOX": "1"}, firefox_user_prefs={"fission.autostart": False, "dom.ipc.processCount": 1})
            if nama_b == "firefox" else jenis.launch())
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
            for sel in ["#produk", "#fitur", "#cara", "#video", "#template", "#banding", "#teruji", "#tanya", ".pita-fakta"]:
                cek(f"{tag}: ada {sel}", page.locator(sel).count() == 1)
            # Bersih: tanpa formulir demo dan tanpa tautan ke formulir milik orang lain
            cek(f"{tag}: tanpa formulir demo di halaman depan", page.locator("main form, main input, main textarea").count() == 0)
            cek(f"{tag}: tanpa tautan ke formulir orang lain", page.locator("a[href^='/f/'], a[href^='/v/']").count() == 0)
            # Layar produk: semua gambar termuat
            gambar = page.evaluate("Array.from(document.querySelectorAll('.galeri-layar img')).map(i => [i.getAttribute('src'), i.complete && i.naturalWidth > 0])")
            cek(f"{tag}: 4 layar produk termuat", len(gambar) == 4 and all(g[1] for g in gambar), str([g[0] for g in gambar if not g[1]]))
            cek(f"{tag}: tombol utama menuju pendaftaran", page.locator(".hero-landing a[href='/daftar'], a.tombol-utama.besar[href='/daftar']").count() >= 1)
            page.locator(".sampul-video").click()
            page.wait_for_timeout(500)
            cek(f"{tag}: tombol putar memasang video", page.locator("#video video").count() == 1)
            page.locator(".daftar-tanya summary").first.click()
            cek(f"{tag}: FAQ terbuka", page.locator(".daftar-tanya details").first.get_attribute("open") is not None)
            # Peraga segel 3D: membalik jawaban 2 menandai jawaban sesudahnya tidak cocok.
            segel = page.locator("#segel")
            segel.scroll_into_view_if_needed()
            page.wait_for_timeout(1200)
            cek(f"{tag}: peraga segel 4 kartu dalam ruang 3D", page.locator(".kartu-segel").count() == 4
                and page.evaluate("getComputedStyle(document.querySelector('.kartu-segel')).transformStyle") == "preserve-3d"
                and page.evaluate("getComputedStyle(document.querySelector('.kartu-segel')).opacity") == "1")
            segel.locator("button").click()
            page.wait_for_timeout(900)
            cek(f"{tag}: ubah jawaban 2 membalik kartunya dan memutus 2 kartu sesudahnya",
                page.locator(".kartu-segel.balik").count() == 1 and page.locator(".slot-segel.putus").count() == 2)
            if tag == "chromium_desktop":
                segel.screenshot(path=f"{OUT}/segel_3d_diubah.png")
            segel.locator("button").click()
            page.wait_for_timeout(900)
            cek(f"{tag}: kembalikan jawaban 2 memulihkan semua segel", page.locator(".slot-segel.putus").count() == 0)
            if tag == "chromium_desktop":
                segel.screenshot(path=f"{OUT}/segel_3d_utuh.png")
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
