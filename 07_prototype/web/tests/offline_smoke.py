from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = "http://127.0.0.1:8123/index.html"
SHOTS = ROOT / "qa"

with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 430, "height": 932})
    page = ctx.new_page()
    page.goto(URL, wait_until="domcontentloaded")
    page.wait_for_selector("#app .topbar")

    # service worker must activate and take control
    active = page.evaluate("navigator.serviceWorker.ready.then(r => !!r.active)")
    assert active, "service worker did not activate"
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#app .topbar")
    controlled = page.evaluate("!!navigator.serviceWorker.controller")
    assert controlled, "page is not controlled by the service worker"

    manifest = page.evaluate("fetch('manifest.webmanifest').then(r => r.json())")
    assert manifest["icons"] and len(manifest["icons"]) >= 3
    for icon in manifest["icons"]:
        if icon["src"].endswith(".png"):
            assert (ROOT.parent / icon["src"]).exists(), "missing icon " + icon["src"]

    ctx.set_offline(True)
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#app .topbar", timeout=8000)
    page.wait_for_timeout(700)
    assert page.evaluate("!!FDT.Store.getState()")
    assert page.locator("#app .brand h1").inner_text().startswith("Tidebound")
    page.screenshot(path=str(SHOTS / "o01-offline.png"))
    ctx.set_offline(False)

    print("OFFLINE OK", {"controlled": controlled, "icons": len(manifest["icons"])})
    browser.close()
