from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = "http://127.0.0.1:8123/index.html"
SHOTS = ROOT / "qa"

errors = []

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
        s.dice.current = 40;
        s.coin = 1000;
        FDT.Store.setSelectedIsland('shoals');
        FDT.Store.setScreen('sea');
        FDT.UI.render();
    }""")
    page.click('[data-action="sail"]')
    page.wait_for_timeout(600)
    assert page.evaluate("FDT.Store.getState().run.boardId") == "shoals"

    scenes = 0
    rolls = 0
    for step in range(40):
        run = page.evaluate("FDT.Store.getState().run")
        if not run:
            break
        if page.locator("#sceneRoot .scene-card").count():
            scenes += 1
            if page.locator("#sceneRoot .boon-grid button").count():
                page.locator("#sceneRoot .boon-grid button").first.click()
                page.wait_for_timeout(400)
                continue
            if page.locator('#sceneRoot .scene-actions [data-action="scene:scout"]').count():
                page.click('#sceneRoot .scene-actions [data-action="scene:scout"]')
                page.wait_for_timeout(350)
                continue
            if page.locator('#sceneRoot .scene-actions [data-action="scene:press"]').count():
                page.click('#sceneRoot .scene-actions [data-action="scene:press"]')
                page.wait_for_timeout(450)
                continue
            if page.locator('#sceneRoot .scene-actions [data-action="scene:collect"]').count():
                page.click('#sceneRoot .scene-actions [data-action="scene:collect"]')
                page.wait_for_timeout(450)
                continue
            if page.locator('#sceneRoot .scene-actions [data-action="scene:leave"]').count():
                page.click('#sceneRoot .scene-actions [data-action="scene:leave"]')
                page.wait_for_timeout(350)
                continue
            if page.locator('#sceneRoot .scene-actions [data-action="scene:continue"]').count():
                page.click('#sceneRoot .scene-actions [data-action="scene:continue"]')
                page.wait_for_timeout(350)
                continue
            raise AssertionError("unknown scene action")
        if page.locator(".branch-panel").count():
            page.click('[data-action="lane:0"]')
            page.wait_for_timeout(300)
            continue
        btn = page.locator('[data-action="roll"]')
        if btn.count() and btn.first.is_enabled():
            rolls += 1
            before = page.evaluate("FDT.Store.getState().run.rolls")
            btn.first.click()
            page.wait_for_function(
                "(b) => { const s = FDT.Store.getState(); if (!s.run) return true; return s.run.rolls > b; }",
                arg=before,
                timeout=9000,
            )
            page.wait_for_timeout(300)
            if rolls == 3:
                page.screenshot(path=str(SHOTS / "p01-midrun.png"))
            continue
        break

    s = page.evaluate("FDT.Store.getState()")
    print("playthrough", {"rolls": rolls, "scenes": scenes, "islands": s["islands"], "run": bool(s["run"]), "dice": s["dice"]["current"]})
    assert s["run"] is None, "run did not finish"
    assert s["islands"]["shoals"]["clears"] >= 1, "island not cleared"
    assert s["islands"]["shoals"]["stars"] >= 1
    assert rolls >= 3
    assert scenes >= 1
    page.screenshot(path=str(SHOTS / "p02-after-run.png"))
    assert not errors, errors
    browser.close()

print("PLAYTHROUGH OK")
