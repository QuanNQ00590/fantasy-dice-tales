---
doc_id: qa_report_v1_0
version: 1.0.0
status: active
owner: engineering_qa
last_updated: 2026-12-08
build: tidebound-fortune-web-1.0.0
---

# QA & RELEASE REPORT — TIDEBOUND FORTUNE v1.0

> **Phạm vi:** bản chơi được local, toàn bộ vòng lặp core + meta, save, PWA.  
> **Không bao gồm:** server authoritative, IAP thật, ads thật, store submission.  
> **Tài liệu liên quan:** [`02_design/GDD.md`](../02_design/GDD.md) · [`00_meta/PROJECT_REVIEW_2026-12-08.md`](../00_meta/PROJECT_REVIEW_2026-12-08.md)

---

## 1. TÓM TẮT

Bản v1.0 đã thay thế prototype 2 commit bằng một game web hoàn chỉnh, chạy độc lập, có save và có test tự động.

> **Cập nhật cạnh tranh:** so với Heroll / Rollite / Dice Legends, Tidebound mạnh ở UX/session/tech/ethics nhưng thiếu art identity, combat juice, content và live ops. Xem [`06_references/COMPETITIVE_ANALYSIS_2026-12-08.md`](../06_references/COMPETITIVE_ANALYSIS_2026-12-08.md).

| Góc nhìn | Điểm | Ghi chú |
|---|---:|---|
| Trải nghiệm chơi được | **9.4/10** | Đủ loop, meta, FTUE, scene, âm thanh, save, offline, boon 1/3, fast mode |
| Chất lượng kỹ thuật demo | **9.2/10** | 23 unit test, 5 bộ E2E, không console error, PWA, art SVG first-party |
| Sẵn sàng phát hành store | **7.8/10** | Art đã first-party nhưng còn mỏng; chưa có server/IAP thật, chưa có CI |
| **Tổng (demo production readiness)** | **8.9/10** | Đủ để playtest nội bộ và vertical slice; chưa đủ để launch thương mại |
| **Market readiness (vs Heroll / Rollite / Dice Legends)** | **7.6/10** | Đã có art identity + juice cơ bản; còn thiếu content dài hạn và live ops |

**Kết luận:** mục tiêu “sản phẩm chạy được” đã đạt. Ba việc còn lại để lên store: server authoritative/IAP, CI + localization, và mở rộng live ops/content.

---

## 2. BUILD

| Hạng mục | Giá trị |
|---|---|
| Entry | `07_prototype/web/index.html` |
| Chạy | `python -m http.server 8123` → `http://127.0.0.1:8123/` |
| Save key | `fdt-save-v1` |
| Version | 1 |
| Runtime | Vanilla JS classic scripts, không dependency, không build |
| PWA | manifest + icon 192/512/maskable + service worker `fdt-shell-v8` |
| Test | Node `node:test` + Playwright Python |

---

## 3. ĐÃ SỬA SO VỚI AUDIT 2026-12-08

| # | Lỗi audit | Cách xử lý | Trạng thái |
|---|---|---|---|
| 1 | Dice reset mỗi lần vào đảo | Global dice pool, regen 1/10 phút, cap 20, offline cap 12h | ✅ |
| 2 | Đảo 3 rỗng, crash khi roll | 24 node đầy đủ, 2 branch, gate, chest, modifier | ✅ |
| 3 | Coin crate lãi chắc chắn | Bỏ coin crate; shop chỉ bán vật phẩm có cap/ngày | ✅ |
| 4 | Encounter có nhánh trội | 4 lựa chọn stage 1 + 3 lựa chọn stage 2; Guard đổi % coin; charge/press có rủi ro | ✅ |
| 5 | Không persistence | Save v1, migration, debounce, export/import, reset | ✅ |
| 6 | Không tutorial | FTUE 14 bước, forced roll, spotlight, skip, quà harbor | ✅ |
| 7 | Không meta | Harbor 5 công trình, Crew 9/3 slot, 18 relic, 7 boon, Season 30 tier | ✅ |
| 8 | Board tuyến tính | 1–2 branch/đảo, preview 3 node mỗi lối | ✅ |
| 9 | Không build/CI | Không-build có chủ đích; package scripts + test runner + CI-ready | ⚠️ CI pipeline chưa nối |
| 10 | Không PWA/offline | Manifest, icon PNG, SW cache app shell + asset, offline reload pass | ✅ |
| 11 | Không analytics/crash | Local buffer + export JSON + global error handler | ✅ |
| 12 | Layout pixel cố định, 100vh | Responsive %, `dvh`, safe-area, test 360 px | ✅ |
| 13 | Không reduced motion | Toggle + `prefers-reduced-motion` | ✅ |
| 14 | Coin emoji lỗi font | Icon coin SVG first-party | ✅ |
| 15 | “null” trên expedition | Sửa khởi tạo branch panel | ✅ |
| 16 | Tutorial cho 3 sao + full relic | Tutorial cap 1 sao, finish không tặng relic | ✅ |
| 17 | Toast xếp chồng | Cap 1, tự hết sau 2s | ✅ |
| 18 | Scene tối/khó đọc | Giảm veil, tăng brightness, thêm emblem + sticky CTA | ✅ |
| 19 | README lỗi thời | Viết lại README, GDD technical, QA report | ✅ |
| 20 | Asset/IP | Toàn bộ art SVG first-party; xoá placeholder Atlantis khỏi repo | ✅ |

---

## 4. HỆ THỐNG ĐÃ IMPLEMENT

### Core

- 6 đảo / 2 chapter: 16 / 18 / 24 / 18 / 24 / 24 node; orthogonal; fog 3–4; 1–2 branch.
- 13 tile types (thêm `boon`); reward table theo tier.
- Boon 1/3: coin, vision, charge, shop, dice, part, relic; bỏ qua được.
- Dice toàn cục + regen + cap + fixed dice.
- Encounter Scout / Charge / Bribe / Retreat → Strike / Guard / Press.
- Shop trong run: 3–4 offer, cap/ngày, không arbitrage.
- 3 sao/đảo; modifier ngày; daily voyage ×1.5.
- Combat FX + fast mode; trận/không có HP combat; mọi lựa chọn có EV và rủi ro.

### Meta

- Harbor 5 công trình × 10 cấp, milestone, cost ×1.55, coin + part sink.
- Crew 9 người, 5 cấp, 3 slot, unlock bằng relic/harbor.
- 18 relic / 6 bộ, set bonus +5% coin và +1 dice.
- Captain Rank 10, XP từ run/crew/harbor.
- Season 30 tier, free/premium, mission ngày, login 7 ngày.
- Shop ngoài run 5 tab, cosmetic, gem pack mock IAP.

### Platform

- Save/load/migration/export/import/reset.
- PWA install + offline shell.
- Analytics 300 event + crash log 50 record, export.
- Audio procedural + haptic + reduced motion.
- Art SVG first-party: ocean, 6 island, 7 scene, 9 crew, UI icon.
- Responsive 360–430 px, safe area, keyboard Esc/Enter, aria label.

---

## 5. TEST EVIDENCE

### 5.1. Unit / data / economy — `node --test tests/engine.test.js`

```
23 tests, 23 pass, 0 fail
```

Bao phủ:

- Data integrity: node id/index, forward-only, orthogonal, reachable, start/finish, branch, chest.
- Content pass: 6 đảo, 6 bộ relic/18 relic, 9 crew, 7 boon, art path SVG.
- Dice: regen, cap, offline cap, countdown, shipyard.
- Cost: harbor, harbor part, crew, crew power, slot limit.
- Rank/season thresholds.
- Fog vision, visible set, move path, branch lane.
- Star calculation.
- Charge probability bounds, encounter scaling.
- Island unlock, shop price, modifier determinism, day diff.
- Coarse 400-run economy per island.

### 5.2. Tutorial / shell / save — `tests/browser_smoke.py`

Pass. Bao phủ:

- Welcome → 5 tutorial rolls → encounter → finish → harbor upgrade.
- Tutorial đúng **1 sao**, không hoàn thành relic set.
- 0 console error.
- Chuyển Harbor / Crew / Shop / Collection / Season / Missions / Settings.
- Chơi đảo đầy đủ sau tutorial, roll trừ đúng 1 dice.
- Reload giữ tutorial, harbor, sao, crew.
- 360×800 không tràn ngang.

### 5.3. Feature — `tests/feature_smoke.py`

Pass. Bao phủ:

- Branch lane selection.
- Boon 1/3 hiển thị đúng 3 lựa chọn, chọn xong resolve thành result.
- Hoàn thành đảo, nhận 2 sao, bank reward.
- Mở đảo 2 (18 node).
- Fixed dice chọn mặt 3, tiêu đúng 1 item.
- Shop trừ coin, cộng dice, ghi cap/ngày.
- Harbor nâng Xưởng tàu L2.
- Crew unlock Sable (15 relic), nâng L2, equip vào slot 0.
- Daily login claim.
- Reload giữ toàn bộ meta.
- 0 console error.

### 5.4. Real playthrough — `tests/playthrough_smoke.py`

Pass.

```
rolls: 3–7 | scenes: 3–9 | stars: 2–3 | run: finished
```

Chơi thật từ node 0 tới finish, xử lý mọi scene (passive, encounter 2 stage, shop, boon, finish), không crash. Kết quả phụ thuộc roll ngẫu nhiên.

### 5.5. Systems — `tests/systems_smoke.py`

Pass. Bao phủ:

- Season tier 1 claim đúng reward và ghi `freeClaimed`.
- Daily mission claim đúng reward.
- Gem pack mock +550 đá.
- Cosmetic mua, sở hữu và equip.
- Settings toggle SFX.
- Export save → sửa state → import khôi phục coin/settings/cosmetic.
- Reload giữ season/cosmetic/settings.
- 0 console error.

### 5.6. PWA / offline — `tests/offline_smoke.py`

Pass.

- Service worker active và điều khiển page.
- Manifest có 4 icon, file PNG tồn tại.
- `context.set_offline(True)` → reload → game vẫn hiển thị.
- `navigator.serviceWorker.controller` true.

### 5.7. Chạy tất cả

```bash
cd 07_prototype/web
python test_prototype.py
```

Runner tự khởi động server nếu port 8123 chưa mở.

---

## 6. BALANCE EVIDENCE

`node scripts/balance-sim.js` — 5.000 run/đảo:

| Đảo | Rolls/run | Coin/roll | Refund | Part/run | Relic/run | Win% |
|---|---:|---:|---:|---:|---:|---:|
| Whispering Shoals | 4.49 | 217.0 | 22.3% | 3.87 | 5.13 | 62% |
| Coral Bazaar | 5.04 | 229.9 | 19.8% | 5.87 | 6.13 | 59% |
| Stormglass Reach | 6.49 | 254.6 | 15.4% | 5.14 | 7.13 | 54% |

Target GDD: coin/roll 180–260 · refund 15–25% · part 3–6 · relic 4–8. **Tất cả đạt.**

---

## 7. QUALITY GATES

| Gate | Trạng thái |
|---|---|
| Không console/page error | ✅ |
| Save không mất khi reload | ✅ |
| Không tràn ngang 360 px | ✅ |
| Tap target chính ≥ 44 px | ✅ |
| Reduced motion | ✅ |
| PWA offline | ✅ |
| Unit test engine | ✅ 23/23 |
| E2E core + meta | ✅ |
| Balance trong target | ✅ |
| Asset first-party | ✅ SVG, không còn placeholder |
| Server authoritative | ❌ |
| CI pipeline | ❌ chưa nối |
| EN localization | ❌ |

---

## 8. GIỚI HẠN & RỦI RO

| Rủi ro | Mức | Ghi chú |
|---|---|---|
| Art SVG còn mỏng | Trung bình | Đã first-party nhưng chưa có illustration harbor/creature chi tiết |
| Save local bị sửa | Trung bình | Chấp nhận cho demo; production cần server |
| IAP/ads mock | Trung bình | Không tính phí thật; cần receipt verification |
| 6 đảo / 2 chapter | Trung bình | Đủ vertical slice mở rộng, chưa đủ live ops dài hạn |
| Chưa CI | Thấp | Test đã sẵn, chỉ cần workflow |
| Chưa EN | Thấp | UI VI; nội dung có tên EN |
| Không có leaderboard server | Thấp | Roadmap |

---

## 9. RELEASE CHECKLIST

- [x] Build chạy local
- [x] Save/load
- [x] FTUE
- [x] Core loop
- [x] Meta loop
- [x] Shop/economy
- [x] Season/daily
- [x] PWA/offline
- [x] Tests
- [x] QA screenshots
- [x] Thay asset first-party
- [ ] CI + preview deploy
- [ ] Server save + IAP thật
- [ ] EN localization
- [ ] Store assets + privacy/consent
- [ ] Soft launch

---

## 10. FILE MAP

| File | Vai trò |
|---|---|
| `index.html` | Shell, meta, script order |
| `styles.css` | Theme, layout, responsive, animation |
| `js/data.js` | Toàn bộ nội dung + balance data |
| `js/engine.js` | Logic thuần, test được trong Node |
| `js/store.js` | State, save, action |
| `js/ui.js` | Screen/scene/modal/tutorial |
| `js/audio.js` | Web Audio SFX/BGM |
| `js/main.js` | Boot, crash, SW |
| `manifest.webmanifest` | PWA |
| `sw.js` | App shell cache |
| `tests/engine.test.js` | 23 unit test |
| `tests/*_smoke.py` | 5 bộ E2E |
| `scripts/balance-sim.js` | Mô phỏng kinh tế |
| `scripts/make_icons.py` | Sinh icon PWA |
| `scripts/make_svg_art.py` | Sinh art SVG first-party |
| `test_prototype.py` | Runner E2E |
