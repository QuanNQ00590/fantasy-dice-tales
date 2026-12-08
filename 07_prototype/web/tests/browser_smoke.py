from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent
URL = "http://127.0.0.1:8123/index.html"
SHOTS = ROOT / "qa"
SHOTS.mkdir(exist_ok=True)

errors = []
logs = []


def scene_sel(action):
    return '#sceneRoot .scene-actions [data-action="scene:%s"]' % action


def click(page, selector, wait=260):
    loc = page.locator(selector).first
    expect(loc).to_be_visible(timeout=4000)
    loc.click()
    page.wait_for_timeout(wait)


def state(page):
    return page.evaluate("window.FDT.Store.getState()")


def roll(page, wait=300):
    before = page.evaluate("FDT.Store.getState().run ? FDT.Store.getState().run.rolls : -1")
    click(page, '[data-action="roll"]', 0)
    page.wait_for_function(
        "(b) => { const s = FDT.Store.getState(); if (!s.run) return true; return s.run.rolls > b; }",
        arg=before,
        timeout=9000,
    )
    page.wait_for_timeout(wait)


def clear_scene(page):
    x = page.locator('#sceneRoot .scene-top [data-action]')
    if x.count():
        x.first.click()
        page.wait_for_timeout(400)


with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 430, "height": 932}, device_scale_factor=2)
    page = ctx.new_page()
    page.on("console", lambda m: (errors.append(m.text) if m.type == "error" else logs.append(m.text)))
    page.on("pageerror", lambda e: errors.append("PAGEERROR: " + str(e)))

    page.goto(URL, wait_until="domcontentloaded")
    page.evaluate("try{localStorage.clear()}catch(e){}")
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#app .sea", timeout=6000)
    page.screenshot(path=str(SHOTS / "01-welcome.png"), full_page=False)

    # ---------- tutorial ----------
    click(page, '[data-action="tutorial-next"]', 200)
    page.screenshot(path=str(SHOTS / "02-sea-tutorial.png"))

    click(page, '[data-action="select-island:shoals"]', 200)
    click(page, '[data-action="sail"]', 500)
    page.screenshot(path=str(SHOTS / "03-expedition.png"))
    assert state(page)["run"]["boardId"] == "prologue", "tutorial board expected"

    roll(page)
    page.screenshot(path=str(SHOTS / "04-coin-scene.png"))
    click(page, scene_sel("collect"), 300)

    roll(page)
    click(page, scene_sel("collect"), 300)

    roll(page)
    page.screenshot(path=str(SHOTS / "05-encounter.png"))
    click(page, scene_sel("scout"), 300)
    page.screenshot(path=str(SHOTS / "06-encounter-stage2.png"))
    click(page, scene_sel("press"), 350)
    if page.locator(scene_sel("continue")).count():
        click(page, scene_sel("continue"), 300)

    roll(page)
    click(page, scene_sel("collect"), 300)

    roll(page)
    page.screenshot(path=str(SHOTS / "07-finish.png"))
    click(page, scene_sel("collect"), 500)
    page.screenshot(path=str(SHOTS / "08-harbor-tutorial.png"))

    s = state(page)
    assert s["tutorial"]["step"] == 14, "expected tutorial step 14, got %s" % s["tutorial"]["step"]
    click(page, '[data-action="harbor-up:beacon"]', 500)
    page.screenshot(path=str(SHOTS / "09-sea-after-tutorial.png"))

    s = state(page)
    assert s["tutorial"]["done"] is True, "tutorial not completed"
    assert s["islands"]["shoals"]["stars"] == 1, "tutorial should award exactly 1 star"
    assert len(s["collection"]["shoals"]) <= 2, "tutorial should not complete the relic set"
    assert s["harbor"]["beacon"] == 2, "beacon not upgraded"
    assert s["crew"]["marlow"]["owned"] is True, "marlow missing"

    # ---------- screens ----------
    click(page, '[data-action="nav:harbor"]', 300)
    page.screenshot(path=str(SHOTS / "10-harbor.png"))
    click(page, '[data-action="nav:crew"]', 300)
    page.screenshot(path=str(SHOTS / "11-crew.png"))
    click(page, '[data-action="nav:shop"]', 300)
    page.screenshot(path=str(SHOTS / "12-shop.png"))
    click(page, '[data-action="shop-tab:gem"]', 300)
    page.screenshot(path=str(SHOTS / "13-shop-gems.png"))

    click(page, '[data-action="menu"]', 300)
    page.screenshot(path=str(SHOTS / "14-menu.png"))
    click(page, '[data-action="modal:collection"]', 300)
    page.screenshot(path=str(SHOTS / "15-collection.png"))
    click(page, '.sheet-head [data-action="modal-close"]', 200)
    click(page, '[data-action="menu"]', 200)
    click(page, '[data-action="modal:season"]', 300)
    page.screenshot(path=str(SHOTS / "16-season.png"))
    click(page, '.sheet-head [data-action="modal-close"]', 200)
    click(page, '[data-action="menu"]', 200)
    click(page, '[data-action="modal:missions"]', 300)
    page.screenshot(path=str(SHOTS / "17-missions.png"))
    click(page, '.sheet-head [data-action="modal-close"]', 200)
    click(page, '[data-action="menu"]', 200)
    click(page, '[data-action="modal:settings"]', 300)
    page.screenshot(path=str(SHOTS / "18-settings.png"))
    click(page, '.sheet-head [data-action="modal-close"]', 200)

    # ---------- full island run ----------
    click(page, '[data-action="nav:sea"]', 300)
    click(page, '[data-action="select-island:shoals"]', 200)
    click(page, '[data-action="sail"]', 500)
    s = state(page)
    assert s["run"]["boardId"] == "shoals", "full island not used after tutorial"
    assert len(page.evaluate("window.FDT.Store.boardFor(window.FDT.Store.getState().run).nodes")) == 16
    page.screenshot(path=str(SHOTS / "19-full-island.png"))

    # roll once; a relic-set completion can refund +1 die, so assert the spend record
    page.evaluate("FDT.Store.getState().dice.lastRegenAt = Date.now()")
    dice_before = state(page)["dice"]["current"]
    roll(page)
    post = page.evaluate("({rolls: FDT.Store.getState().run.rolls, spent: FDT.Store.getState().run.diceSpent, dice: FDT.Store.getState().dice.current})")
    assert post["rolls"] == 1, "roll not recorded"
    assert post["spent"] == 1, "roll did not spend a die"
    assert post["dice"] <= dice_before, "dice should not increase without a refund"
    clear_scene(page)
    if page.locator('[data-action="run-exit"]').count():
        click(page, '[data-action="run-exit"]', 250)
        click(page, '[data-action="confirm-exit"]', 400)
    page.screenshot(path=str(SHOTS / "20-back-sea.png"))

    # ---------- persistence ----------
    before = state(page)
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#app .sea", timeout=6000)
    after = state(page)
    assert after["tutorial"]["done"] is True
    assert after["harbor"]["beacon"] == before["harbor"]["beacon"]
    assert after["islands"]["shoals"]["stars"] == before["islands"]["shoals"]["stars"]
    assert page.evaluate("!!localStorage.getItem('fdt-save-v1')") is True

    # ---------- small screen overflow ----------
    page.set_viewport_size({"width": 360, "height": 800})
    page.wait_for_timeout(400)
    overflow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    page.screenshot(path=str(SHOTS / "21-small.png"))
    assert overflow <= 1, "horizontal overflow: %s" % overflow

    # ---------- no runtime errors ----------
    print("STATE:", {
        "tutorial": after["tutorial"],
        "stars": after["islands"]["shoals"],
        "dice": after["dice"]["current"],
        "harbor": after["harbor"],
        "crew": after["crew"]["marlow"],
    })
    print("CONSOLE_ERRORS:", errors)
    assert not errors, "console/page errors: %s" % errors

    browser.close()

print("BROWSER SMOKE OK")
