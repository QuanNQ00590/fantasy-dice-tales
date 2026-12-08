from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
svg = (ROOT / "assets" / "icon.svg").read_text(encoding="utf-8")

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 512, "height": 512})
    for size in (192, 512):
        page.set_viewport_size({"width": size, "height": size})
        page.set_content(
            "<style>html,body{margin:0;background:transparent}svg{width:100vw;height:100vh;display:block}</style>" + svg
        )
        page.screenshot(path=str(ROOT / "assets" / ("icon-%d.png" % size)), omit_background=True)

    page.set_viewport_size({"width": 512, "height": 512})
    page.set_content(
        "<style>html,body{margin:0;background:#061426}body{display:grid;place-items:center;width:512px;height:512px}"
        ".wrap{width:82%;height:82%}svg{width:100%;height:100%;display:block}</style>"
        '<div class="wrap">' + svg + "</div>"
    )
    page.screenshot(path=str(ROOT / "assets" / "icon-maskable-512.png"))
    browser.close()

print("icons generated")
