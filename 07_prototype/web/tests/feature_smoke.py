from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent
URL = "http://127.0.0.1:8123/index.html"
SHOTS = ROOT / "qa"
SHOTS.mkdir(exist_ok=True)

errors = []


def click(page, selector, wait=300):
    loc = page.locator(selector).first
    loc.click(timeout=8000)
    page.wait_for_timeout(wait)


def st(page):
    return page.evaluate("FDT.Store.getState()")


def clear_scene(page):
    x = page.locator('#sceneRoot .scene-top [data-action]')
    if x.count():
        x.first.click()
        page.wait_for_timeout(400)


def do_roll(page):
    before = page.evaluate("FDT.Store.getState().run.rolls")
    page.locator('[data-action="roll"]').first.click()
    page.wait_for_function(
        "(b) => { const s = FDT.Store.getState(); if (!s.run) return true; return s.run.rolls > b; }",
        arg=before,
        timeout=9000,
    )
    page.wait_for_timeout(300)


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

    # skip tutorial and stock the account so we can test deep systems
    page.evaluate("FDT.Store.skipTutorial()")
    page.evaluate("""() => {
        const s = FDT.Store.getState();
        s.dice.current = 20;
        s.coin = 5000;
        s.relic = 20;
        s.fixed = 1;
        FDT.Store.setScreen('sea');
        FDT.UI.render();
    }""")
    page.wait_for_selector("#app .sea")

    # ---------- full island with branch ----------
    click(page, '[data-action="select-island:shoals"]', 200)
    click(page, '[data-action="sail"]', 500)
    assert st(page)["run"]["boardId"] == "shoals"
    assert len(page.evaluate("FDT.Store.boardFor(FDT.Store.getState().run).nodes")) == 16

    page.evaluate("""() => {
        const r = FDT.Store.getState().run;
        r.position = 7; r.lane = null;
        FDT.UI.render();
    }""")
    expect(page.locator(".branch-panel")).to_be_visible()
    click(page, '[data-action="lane:1"]', 300)
    assert st(page)["run"]["lane"] == 1, "branch lane not set"
    page.screenshot(path=str(SHOTS / "f01-branch.png"))

    # ---------- 1-of-3 boon choice ----------
    page.evaluate("""() => {
        const r = FDT.Store.getState().run;
        r.position = 9; r.lane = null;
        FDT.UI.render();
    }""")
    before_rolls = st(page)["run"]["rolls"]
    page.evaluate("document.querySelector('[data-action=\"fixed-open\"]').click()")
    page.wait_for_timeout(300)
    click(page, '[data-action="roll-fixed:1"]', 0)
    page.wait_for_function(
        "(b) => { const s = FDT.Store.getState(); return !s.run || s.run.rolls > b; }",
        arg=before_rolls,
        timeout=9000,
    )
    page.wait_for_timeout(400)
    assert page.locator("#sceneRoot .boon-grid button").count() == 3, "boon offers not rendered"
    page.screenshot(path=str(SHOTS / "f01b-boon.png"))
    page.locator("#sceneRoot .boon-grid button").first.click()
    page.wait_for_timeout(450)
    s = st(page)
    assert s["run"]["scene"]["kind"] == "result", "boon did not resolve into result"
    assert len(s["run"]["scene"].get("labels", [])) >= 1, "boon labels missing"
    click(page, '#sceneRoot .scene-actions [data-action="scene:continue"]', 350)

    # jump to the node before finish and complete the island
    page.evaluate("""() => {
        const r = FDT.Store.getState().run;
        r.position = 14; r.lane = null;
        FDT.UI.render();
    }""")
    do_roll(page)
    s = st(page)
    assert s["run"] and s["run"]["completed"] is True, "run not completed"
    assert s["run"]["stars"] >= 2, "unexpected stars: %s" % s["run"]["stars"]
    page.screenshot(path=str(SHOTS / "f02-finish.png"))
    click(page, '#sceneRoot .scene-actions [data-action="scene:collect"]', 500)
    s = st(page)
    assert s["run"] is None
    assert s["islands"]["shoals"]["clears"] >= 1
    assert s["islands"]["shoals"]["stars"] >= 2
    page.screenshot(path=str(SHOTS / "f03-sea-cleared.png"))

    # ---------- island 2 + fixed dice ----------
    page.evaluate("FDT.Store.getState().fixed = 1; FDT.UI.render()")
    click(page, '[data-action="select-island:bazaar"]', 200)
    click(page, '[data-action="sail"]', 500)
    assert st(page)["run"]["boardId"] == "bazaar"
    assert len(page.evaluate("FDT.Store.boardFor(FDT.Store.getState().run).nodes")) == 18

    click(page, '[data-action="fixed-open"]', 250)
    before_rolls = st(page)["run"]["rolls"]
    click(page, '[data-action="roll-fixed:3"]', 0)
    page.wait_for_function(
        "(b) => { const s = FDT.Store.getState(); return !s.run || s.run.rolls > b; }",
        arg=before_rolls,
        timeout=9000,
    )
    page.wait_for_timeout(300)
    s = st(page)
    assert s["run"]["lastRoll"] == 3, "fixed dice did not roll 3"
    assert s["fixed"] == 0, "fixed dice not consumed"
    page.screenshot(path=str(SHOTS / "f04-bazaar-fixed.png"))
    clear_scene(page)
    if page.locator('[data-action="run-exit"]').count():
        click(page, '[data-action="run-exit"]', 250)
        click(page, '[data-action="confirm-exit"]', 400)

    # ---------- shop ----------
    click(page, '[data-action="nav:shop"]', 350)
    dice_before = st(page)["dice"]["current"]
    coin_before = st(page)["coin"]
    click(page, '[data-action="shop-buy:dice2"]', 400)
    s = st(page)
    assert s["dice"]["current"] == dice_before + 2, "shop dice not granted"
    assert s["coin"] < coin_before, "shop did not charge coin"
    assert s["daily"]["shopBought"].get("dice2") == 1
    page.screenshot(path=str(SHOTS / "f05-shop.png"))

    # ---------- harbor ----------
    click(page, '[data-action="nav:harbor"]', 350)
    coin_before = st(page)["coin"]
    click(page, '[data-action="harbor-up:shipyard"]', 400)
    s = st(page)
    assert s["harbor"]["shipyard"] == 2, "shipyard not upgraded"
    assert s["coin"] < coin_before, "harbor upgrade did not charge coin"
    page.screenshot(path=str(SHOTS / "f06-harbor.png"))

    # ---------- crew unlock, upgrade, equip ----------
    click(page, '[data-action="nav:crew"]', 350)
    click(page, '[data-action="crew-unlock:sable"]', 400)
    s = st(page)
    assert s["crew"]["sable"]["owned"] is True, "sable not unlocked"
    assert s["relic"] == 5, "relic cost not applied: %s" % s["relic"]

    click(page, '[data-action="crew-up:sable"]', 400)
    s = st(page)
    assert s["crew"]["sable"]["level"] == 2, "sable not upgraded"

    click(page, '[data-action="crew-pick:0"]', 300)
    click(page, '[data-action="crew-equip:0:sable"]', 400)
    s = st(page)
    assert s["crewSlots"][0] == "sable", "sable not equipped"
    page.screenshot(path=str(SHOTS / "f07-crew.png"))

    # ---------- daily login ----------
    click(page, '[data-action="nav:sea"]', 350)
    click(page, '[data-action="menu"]', 250)
    click(page, '.sheet [data-action="modal:missions"]', 350)
    click(page, '[data-action="login-claim"]', 450)
    s = st(page)
    assert s["daily"]["loginClaimed"] is True, "daily login not claimed"
    assert s["login"]["streak"] >= 1
    page.screenshot(path=str(SHOTS / "f08-missions.png"))
    click(page, '.sheet-head [data-action="modal-close"]', 250)

    # ---------- persistence ----------
    click(page, '[data-action="nav:sea"]', 300)
    before = st(page)
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#app .sea", timeout=6000)
    after = st(page)
    assert after["tutorial"]["done"] is True
    assert after["harbor"]["shipyard"] == 2
    assert after["crew"]["sable"]["owned"] is True
    assert after["crew"]["sable"]["level"] == 2
    assert after["crewSlots"][0] == "sable"
    assert after["islands"]["shoals"]["stars"] == before["islands"]["shoals"]["stars"]
    assert after["daily"]["loginClaimed"] is True
    assert page.evaluate("!!localStorage.getItem('fdt-save-v1')") is True

    # ---------- small screen ----------
    page.set_viewport_size({"width": 360, "height": 800})
    page.wait_for_timeout(400)
    overflow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    assert overflow <= 1, "horizontal overflow: %s" % overflow
    page.screenshot(path=str(SHOTS / "f09-small.png"))

    print("FEATURE STATE:", {
        "stars": after["islands"],
        "harbor": after["harbor"],
        "crewSlots": after["crewSlots"],
        "sable": after["crew"]["sable"],
        "dice": after["dice"]["current"],
        "coin": after["coin"],
        "relic": after["relic"],
    })
    print("CONSOLE_ERRORS:", errors)
    assert not errors, "console/page errors: %s" % errors
    browser.close()

print("FEATURE SMOKE OK")
