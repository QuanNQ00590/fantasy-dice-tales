---
doc_id: web_prototype_readme
version: 1.0.0
status: active
owner: prototype_design
last_updated: 2026-12-08
---

# Tidebound Fortune — Playable Build v1.0

Bản chơi được của **Fantasy Dice Tales**, chạy hoàn toàn local, không cần build và không có dependency runtime.

> Thiết kế: [`02_design/GDD.md`](../../02_design/GDD.md)  
> QA report: [`08_handoff/QA_REPORT_v1.0.md`](../../08_handoff/QA_REPORT_v1.0.md)  
> Playtest guide: [`08_handoff/PLAYTEST_GUIDE_v1.0.md`](../../08_handoff/PLAYTEST_GUIDE_v1.0.md)

## Chạy game

**Live demo:** <https://quannq00590.github.io/fantasy-dice-tales/>

Cách khuyến nghị (PWA + service worker + audio hoạt động đầy đủ):

```bash
cd 07_prototype/web
python -m http.server 8123
```

Mở `http://127.0.0.1:8123/`.

Cũng có thể mở trực tiếp `index.html` bằng trình duyệt. Save, game và audio vẫn chạy; chỉ service worker/offline là không đăng ký được trên `file://`.

## Điều khiển

- **Gieo xúc xắc:** nút lớn ở đáy expedition.
- **Chọn hướng:** khi tới ngã rẽ, chọn 1 trong 2 lối trước khi gieo.
- **Fixed dice:** mua trong shop hoặc nhận từ hướng dẫn, bấm “Fixed ×N” để chọn chính xác 1–6.
- **Scene:** chọn hành động (Scout / Charge / Bribe / Retreat hoặc Strike / Guard / Press).
- **Meta:** bottom nav **Biển / Cảng / Crew / Shop**; menu ☰ mở Collection, Season, Missions, Settings.
- **Bàn phím:** `Esc` đóng modal/scene; `Enter` kích hoạt nút đang focus.

## Hệ thống đã có

- 6 đảo / 2 chapter: Whispering Shoals (16 node), Coral Bazaar (18), Stormglass Reach (24), Sunken Archive (18), Ember Reef (24), Void Hollow (24).
- Board orthogonal, fog 3 node (nâng lên 4 bằng Hải đăng), 1–2 ngã rẽ/đảo.
- 13 loại ô: start, coin, dice, story, encounter, chest, shrine, shop, material, mystery, gate, finish, boon.
- Boon 1/3: chọn coin, tầm nhìn, charge, shop, dice, phụ tùng hoặc relic; bỏ qua được.
- Dice toàn cục: hồi 1 viên / 10 phút, cap 20, offline cap 12 giờ, fixed dice.
- Save/load `localStorage` (`fdt-save-v1`), export/import JSON, reset, migration.
- FTUE 14 bước có forced roll, spotlight, skip; tặng quà để nâng Hải đăng.
- Harbor 5 công trình, level 1–10, milestone, bonus thật, coin + part sink.
- Crew 9 người, 3 slot, unlock bằng relic/harbor, nâng cấp và equip.
- Bộ sưu tập 18 cổ vật / 6 bộ, set bonus +5% coin và +1 dice khi hoàn thành bộ.
- Shop 5 tab với cap/ngày, relic/part/fixed dice, skin tàu, gem pack mock IAP.
- Season 30 tier, free + premium, mission ngày, login 7 ngày.
- Modifier theo ngày, daily voyage ×1.5, 3 sao/đảo, captain rank.
- Combat FX, fast mode (rút animation), save analytics + crash log, export JSON.
- Art first-party SVG: biển, 6 đảo, 7 scene, 9 crew portrait, icon UI.
- PWA: manifest, icon PNG 192/512 + maskable, service worker cache app shell và asset cốt lõi, chơi offline sau lần tải đầu.
- Responsive 360–430 px, `dvh`, safe-area, reduced motion, focus state, aria label.
- Âm thanh procedural (Web Audio) + haptic.

## Test

```bash
# unit test engine + data integrity + economy
node --test tests/engine.test.js

# mô phỏng kinh tế
node scripts/balance-sim.js

# toàn bộ E2E (tự khởi động server nếu cần)
python test_prototype.py
```

E2E hiện có:

- `tests/browser_smoke.py` — FTUE, scene, harbor, save/reload, 360 px.
- `tests/feature_smoke.py` — branch, boon 1/3, hoàn thành đảo, đảo 2, fixed dice, shop, harbor, crew, daily, persistence.
- `tests/systems_smoke.py` — season claim, mission claim, gem pack, cosmetic, settings, export/import.
- `tests/playthrough_smoke.py` — chơi thật một đảo từ đầu đến cuối, xử lý mọi scene kể cả boon.
- `tests/offline_smoke.py` — service worker, manifest icon, reload offline.

Screenshot QA được ghi vào `tests/qa/` (git-ignored).

## Kiến trúc

```
07_prototype/web/
  index.html          shell + script order
  styles.css          theme, layout, animation, responsive
  manifest.webmanifest
  sw.js               app-shell cache
  js/data.js          islands, tiles, rewards, crew, harbor, season, shop
  js/engine.js        pure logic: dice, movement, fog, stars, encounter, economy
  js/audio.js         procedural SFX + BGM
  js/store.js         state, save/migrate, all game actions
  js/ui.js            screens, scenes, modals, tutorial, toasts
  js/main.js          boot, crash logging, service worker registration
  tests/              node unit + Playwright E2E
  scripts/            balance sim, PWA icon generator, SVG art generator
```

Nguyên tắc:

- `data.js` và `engine.js` không đọc DOM, có thể chạy trong Node.
- `store.js` là nơi duy nhất thay đổi state; UI chỉ đọc state và gọi action.
- Mọi thay đổi state đều đi qua `commit()` → save debounce + render.
- Nội dung đảo/ô/reward nằm trong data, không hardcode trong UI.

## Kết quả QA (2026-12-08)

| Hạng mục | Kết quả |
|---|---|
| Unit tests | 23/23 pass |
| Browser smoke | pass, 0 console error |
| Feature smoke | pass, 0 console error (gồm boon 1/3) |
| Systems smoke | pass, 0 console error |
| Playthrough | pass, 2–3 sao, mọi scene xử lý được |
| Offline PWA | pass, reload offline hiển thị game |
| Overflow 360 px | pass |
| Balance sim | coin/roll 217–255; refund 15–22%; relic 5–7/run |

## Giới hạn đã biết

- Art là SVG first-party ở mức vertical slice; chưa có illustration chi tiết cho harbor/creature, FX vẫn là CSS.
- Chưa có server authoritative; save local có thể bị sửa. IAP/ads là mock.
- UI tiếng Việt; chưa có bản EN đầy đủ.
- Chưa có CI pipeline; các lệnh test đã sẵn để đưa vào GitHub Actions.
- Nội dung dừng ở 6 đảo/2 chapter; chưa có event board, guild, leaderboard server.

## Việc tiếp theo

1. Đưa test vào CI + preview deploy.
2. Server save + receipt verification nếu làm IAP thật.
3. Chapter 3, event board, localization EN.
4. Art polish: harbor building, creature variants, animated FX.
5. Đóng gói Capacitor/PWA store build.
