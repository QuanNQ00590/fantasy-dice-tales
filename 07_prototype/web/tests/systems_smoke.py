from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent
URL = "http://127.0.0.1:8123/index.html"
SHOTS = ROOT / "qa"

errors = []


def click(page, selector, wait=300):
    loc = page.locator(selector).first
    expect(loc).to_be_visible(timeout=6000)
    loc.click()
    page.wait_for_timeout(wait)


def st(page):
    return page.evaluate("FDT.Store.getState()")


with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 430, "height": 932}, device_scale_factor=2)
    page = ctx.new_page()
    page.on("console", lambda m: (errors.append(m.text) if m.type == "error" else None))
    page.on("pageerror", lambda e: errors.append("PAGEERROR: " + str(e)))

    page.goto(URL, wait_until="domcontentloaded")
    page.evaluate("localStorage.clear()")
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#app .sea")
    page.evaluate("FDT.Store.skipTutorial()")
    page.evaluate("""() => {
        const s = FDT.Store.getState();
        s.season.points = 500;
        s.coin = 1000;
        s.gem = 200;
        s.daily.missions.rolls = 8;
        s.daily.missions.wins = 2;
        FDT.Store.setScreen('sea');
        FDT.UI.render();
    }""")

    # ---------- season claim ----------
    click(page, '[data-action="menu"]', 250)
    click(page, '.sheet [data-action="modal:season"]', 350)
    coin_before = st(page)["coin"]
    click(page, '[data-action="season-claim:free:1"]', 400)
    s = st(page)
    assert 1 in s["season"]["freeClaimed"], "season tier 1 not claimed"
    assert s["coin"] == coin_before + 140, "season reward wrong: %s" % s["coin"]
    page.screenshot(path=str(SHOTS / "s01-season.png"))
    click(page, '.sheet-head [data-action="modal-close"]', 250)

    # ---------- mission claim ----------
    click(page, '[data-action="menu"]', 250)
    click(page, '.sheet [data-action="modal:missions"]', 350)
    coin_before = st(page)["coin"]
    click(page, '[data-action="mission-claim:rolls"]', 400)
    s = st(page)
    assert "rolls" in s["daily"]["missions"]["claimed"], "mission not claimed"
    assert s["coin"] == coin_before + 80, "mission reward wrong"
    page.screenshot(path=str(SHOTS / "s02-missions.png"))
    click(page, '.sheet-head [data-action="modal-close"]', 250)

    # ---------- gem pack + cosmetic ----------
    click(page, '[data-action="nav:shop"]', 350)
    click(page, '[data-action="shop-tab:gem"]', 300)
    gems_before = st(page)["gem"]
    click(page, '[data-action="gem-buy:gem_m"]', 400)
    s = st(page)
    assert s["gem"] == gems_before + 550, "gem pack not granted"
    page.screenshot(path=str(SHOTS / "s03-gems.png"))

    click(page, '[data-action="shop-tab:cosmetic"]', 300)
    gems_before = st(page)["gem"]
    click(page, '[data-action="cosmetic-buy:ship_emerald"]', 400)
    s = st(page)
    assert "ship_emerald" in s["cosmetics"]["owned"], "cosmetic not owned"
    assert s["cosmetics"]["ship"] == "ship_emerald", "cosmetic not equipped"
    assert s["gem"] == gems_before - 120, "cosmetic price wrong"
    page.screenshot(path=str(SHOTS / "s04-cosmetics.png"))

    # ---------- settings toggle ----------
    click(page, '[data-action="nav:sea"]', 300)
    click(page, '[data-action="menu"]', 250)
    click(page, '.sheet [data-action="modal:settings"]', 350)
    click(page, '[data-action="settings-toggle:sfx"]', 300)
    s = st(page)
    assert s["settings"]["sfx"] is False, "sfx toggle failed"
    page.screenshot(path=str(SHOTS / "s05-settings.png"))
    click(page, '.sheet-head [data-action="modal-close"]', 250)

    # ---------- export / import ----------
    snapshot = page.evaluate("FDT.Store.exportSave()")
    coin_snapshot = st(page)["coin"]
    page.evaluate("FDT.Store.getState().coin = 1; FDT.UI.render()")
    assert st(page)["coin"] == 1
    page.evaluate("(raw) => FDT.Store.importSave(raw)", snapshot)
    s = st(page)
    assert s["coin"] == coin_snapshot, "import did not restore coin"
    assert s["settings"]["sfx"] is False, "import did not restore settings"
    assert "ship_emerald" in s["cosmetics"]["owned"], "import did not restore cosmetic"

    # ---------- reload persistence ----------
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#app .sea", timeout=6000)
    s = st(page)
    assert s["season"]["freeClaimed"] == [1]
    assert "ship_emerald" in s["cosmetics"]["owned"]
    assert s["settings"]["sfx"] is False
    assert s["gem"] > 0

    print("SYSTEMS STATE:", {
        "coin": s["coin"],
        "gem": s["gem"],
        "season": s["season"],
        "missions": s["daily"]["missions"],
        "cosmetics": s["cosmetics"],
        "settings": s["settings"],
    })
    print("CONSOLE_ERRORS:", errors)
    assert not errors, errors
    browser.close()

print("SYSTEMS SMOKE OK")
