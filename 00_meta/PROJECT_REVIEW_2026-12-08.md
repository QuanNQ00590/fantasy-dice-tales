---
doc_id: project_review_2026_12_08
version: 1.0.0
status: active
owner: design_review
last_updated: 2026-12-08
source_commit: 2a5a401
---

# ĐÁNH GIÁ DỰ ÁN — FANTASY DICE TALES

> **CẬP NHẬT SAU FIX (2026-12-08):** bản audit bên dưới ghi lại trạng thái **trước** khi sửa (điểm 4.3/10).  
> Sau khi triển khai v1.0 + P0 (art first-party, combat juice, boon, 6 đảo), các mục P0/P1 đã được xử lý; xem [`08_handoff/QA_REPORT_v1.0.md`](../08_handoff/QA_REPORT_v1.0.md).  
> Điểm hiện tại: **8.9/10 production readiness**, **9.4/10 trải nghiệm demo chơi được**.  
> So sánh thị trường với Heroll / Rollite / Dice Legends: xem [`06_references/COMPETITIVE_ANALYSIS_2026-12-08.md`](../06_references/COMPETITIVE_ANALYSIS_2026-12-08.md) — **~7.6/10 sẵn sàng thị trường, 8.5/10 tiềm năng niche**.

> **Ngày đánh giá:** 2026-12-08  
> **Commit:** `2a5a401` (main)  
> **Phạm vi:** toàn bộ repo — tài liệu, dữ liệu, prototype web, handoff  
> **Tài liệu GDD thay thế:** [`02_design/GDD.md`](../02_design/GDD.md)

---

## 1. TÓM TẮT ĐIỀU HÀNH

Repo hiện là **gói pre-production + một prototype web tĩnh**, không phải sản phẩm production. Dự án đã hội tụ về một hướng tương đối rõ: **board adventure mobile portrait**, lấy vòng lặp node/dice của *Mini Tales* làm lõi và lớp meta/UI của *Atlantis Fortune* làm vỏ. Prototype chạy được, dễ đọc, và đã chứng minh được vòng lặp `roll → move → land → scene → reward`.

Tuy nhiên, giữa **tài liệu cũ**, **tài liệu handoff mới** và **code thực tế** đang tồn tại ba phiên bản của cùng một dự án:

1. Tài liệu chiến lược/thiết kế: “Greenvale”, board đất liền, 30–50 node.
2. Tài liệu handoff: ocean/island hybrid, ship, portrait.
3. Prototype: 3 đảo, 14 node, 8 loại ô, thương hiệu “Tidebound Fortune”.

Prototype cũng còn **lỗi kinh tế có thể khai thác** (dice reset mỗi lần vào đảo, coin crate lãi chắc chắn), **thiếu persistence/tutorial/meta**, và **dùng asset của Atlantis Fortune** — rủi ro bản quyền nếu phát hành.

**Kết luận:** đủ tốt để làm vertical slice, **chưa đủ để coi là production baseline**. Điểm tổng: **4.3/10**.

---

## 2. ẢNH CHỤP DỰ ÁN

| Hạng mục | Giá trị |
|---|---|
| Tài liệu Markdown (tại commit) | 29 file, ~73 KB |
| Prototype | Vanilla HTML/CSS/JS, 883 dòng JS + 1.043 dòng CSS |
| Asset | 32 file PNG, ~9,5 MB |
| Build system | Không có (`package.json` không tồn tại) |
| Test | 1 smoke test Playwright (`test_prototype.py`) |
| Persistence | Không có |
| Analytics | Buffer in-memory, không export |
| License | Không có file `LICENSE` |
| Git history | 2 commit, 1 branch (`main`) |
| Nội dung chơi được | 2 đảo, đảo thứ 3 khóa và **rỗng dữ liệu** |

---

## 3. ĐIỂM SỐ THEO HẠNG MỤC

| Hạng mục | Điểm | Nhận xét ngắn |
|---|---:|---|
| Định hướng sản phẩm | 7/10 | Hướng rõ, có USP, có đối thủ tham chiếu |
| Tài liệu & nguồn sự thật | 4/10 | Mâu thuẫn giữa các tầng tài liệu, nhiều doc lỗi thời |
| Core loop | 7/10 | Dễ hiểu, đúng thể loại, thiếu agency |
| Prototype | 5/10 | Chạy được, code gọn, nhưng thiếu persistence/tutorial/balance |
| UX mobile | 6/10 | Portrait đúng, HUD rõ; layout dùng pixel cố định, thiếu responsive |
| Kinh tế | 2/10 | Chưa có sink, có arbitrage, dice không phải nguồn tài nguyên thật |
| Meta / retention | 3/10 | Mới là placeholder text, chưa có hệ thống |
| Kỹ thuật | 3/10 | Không build, không save, không CI, code monolith |
| Art / IP | 3/10 | Asset mượn, không có license, không có art direction riêng đã sản xuất |
| Production readiness | 3/10 | Thiếu gần như toàn bộ gate của chính dự án |

---

## 4. PHÂN TÍCH CHI TIẾT

### 4.1. Điều đang làm tốt

- **Vòng lặp cốt lõi rõ ràng.** `roll → move → land → scene → reward → progress` là mô hình đã được thị trường chứng minh, dễ dạy, dễ làm nội dung.
- **Quy tắc board rõ và có test.** Đường đi orthogonal, không chéo; smoke test kiểm tra từng cặp node liền kề bằng `dx + dy == 1`. Đây là thói quen tốt hiếm thấy ở prototype.
- **Sương mù 3 node** tạo tò mò và giới hạn khối lượng hiển thị — đúng hướng mobile.
- **Scene taxonomy tốt.** `start / coin / story / encounter / chest / shrine / shop / finish` đủ khác biệt để mở rộng thành nội dung.
- **HUD tối giản.** 3 tài nguyên (coin, dice, relic), một CTA chính, objective luôn hiện diện.
- **Code prototype dễ đọc.** 883 dòng, hàm thuần theo UI, có tracking hook, có `gameDebug` để test.
- **Handoff có tư duy hệ thống.** Có manifest, decision log, tracking plan, schema, readiness checklist — nền tảng tốt để chuẩn hóa.

### 4.2. Mâu thuẫn nguồn sự thật (P0)

| Chủ đề | Tài liệu cũ | Handoff 2026-04-28 | Prototype thực tế |
|---|---|---|---|
| Bối cảnh | Greenvale, rừng/đồng cỏ | Biển, đảo, tàu | Biển, đảo, tàu |
| Board | 30–50 node, chapter board | 14 node, island run | 14 node, 3 đảo |
| Di chuyển | Nhân vật đi bộ | Tàu | Tàu |
| Tên game | Fantasy Dice Tales | Fantasy Dice Tales | “Tidebound Fortune” |
| Tài nguyên | coin/gem/star/material/event_token | coin/dice/relic | coin/dice/relic |
| Trạng thái | “V0/V1 pre-production draft” | “direction reset hoàn tất” | playable demo |

Cụ thể:

- [`01_strategy/PROJECT_BRIEF.md`](../01_strategy/PROJECT_BRIEF.md) mô tả board đất liền, 3–7 phút/session.
- [`02_design/BOARD_MAP_SYSTEM.md`](../02_design/BOARD_MAP_SYSTEM.md) chốt “Linear Chapter Board + branch”, vùng Greenvale.
- [`00_meta/DECISION_LOG.md`](../00_meta/DECISION_LOG.md) ghi **D-002 “Greenvale là vùng đầu tiên”** — trái với prototype biển.
- [`08_handoff/PROJECT_STATUS_AND_NEXT_PLAN_2026-04-28.md`](../08_handoff/PROJECT_STATUS_AND_NEXT_PLAN_2026-04-28.md) nói rõ đã pivot sang biển/đảo.
- [`07_prototype/web/README.md`](../07_prototype/web/README.md) vẫn ghi **“36-node Greenvale board, herb, Moon Gate, Focus Dice”** — những thứ **không tồn tại** trong code.

Hệ quả: designer, art, engineer đọc ba tài liệu khác nhau sẽ làm ba game khác nhau. Đây là rủi ro cao nhất về mặt sản xuất, cao hơn mọi lỗi code.

### 4.3. Lỗi và rủi ro cụ thể

| # | Mức | Vấn đề | Bằng chứng | Tác động |
|---|---|---|---|---|
| 1 | **P0** | Asset mượn từ Atlantis Fortune, không có license | `assets/atlantis_*.png`, `ocean_bg.png`, `island*_level.png`; repo không có `LICENSE` | Không thể phát hành thương mại |
| 2 | **P0** | Ba nguồn sự thật mâu thuẫn | Mục 4.2 | Team hiểu sai yêu cầu |
| 3 | **P0** | Dice reset mỗi lần vào đảo | `startExpedition()` gán `state.dice = island.startDice` | Vào lại đảo = dice vô hạn; phá toàn bộ kinh tế và monetization |
| 4 | **P1** | Đảo 3 mở khóa nhưng rỗng → crash | `nodes: []`; `rollDice → moveAlongPath → currentNode().next` | Người chơi mở đảo 3 bị TypeError, mất phiên |
| 5 | **P1** | Coin crate lãi chắc chắn | Shop: giá 140, nhận 220 coin | Arbitrage; lựa chọn shop bị “giải” sẵn |
| 6 | **P1** | Encounter có nhánh trội | Charge coin EV ≈ 157; Scout→Strike = 230 chắc chắn; Guard đổi 20–70 coin lấy 1 dice (trị giá ~90) | Quyết định chiến thuật không thực sự tồn tại |
| 7 | **P1** | Không có persistence | Không có `localStorage` | Refresh = mất tiến trình; không thể test retention |
| 8 | **P1** | Không có tutorial | Không có flow FTUE | Người chơi mới không được dạy luật |
| 9 | **P1** | Không có meta thật | “Harbor Progress”, “Companions” chỉ là text tĩnh | Không có lý do quay lại sau khi clear đảo |
| 10 | **P1** | Board tuyến tính 100% | Mọi node `next` có đúng 1 phần tử (test cũng khẳng định) | “Bàn cờ” chỉ là progress bar được trang trí; không có agency |
| 11 | **P2** | Vị trí đảo dùng pixel cố định | `.island-pin:nth-of-type(1) { left:16px; top:144px }` | Lệch layout trên màn hình khác |
| 12 | **P2** | Không có media query, dùng `100vh` | `styles.css` không có `@media`; `min-height:100vh` | Lỗi thanh địa chỉ mobile; không hỗ trợ màn hình nhỏ |
| 13 | **P2** | Không tôn trọng reduced motion | Nhiều animation, không có `prefers-reduced-motion` | Lỗi accessibility |
| 14 | **P2** | Dữ liệu đảo bị lặp giữa HTML và JS | `index.html` hardcode 3 `.island-pin`; `ISLANDS` trong JS | Sửa một bên, bên kia lệch |
| 15 | **P2** | Global state bị mutate trực tiếp | `ISLANDS[2].locked = false` | Không serialize được, khó test, khó save |
| 16 | **P3** | Debug API lộ ra production | `window.gameDebug` | Gian lận/khó kiểm soát |
| 17 | **P3** | Không có build/CI/lint | Không `package.json` | Không có quality gate |
| 18 | **P3** | Shop đóng khi không đủ tiền | `apply()` return sớm nhưng `resolveOverlayAction` vẫn `closeScene()` | Người chơi bị đá ra ngoài, không mua được món khác |

### 4.4. Phân tích kinh tế

**a) Dice không phải tài nguyên thật.** Vì mỗi expedition cấp lại 8–10 dice, người chơi có thể: vào đảo → roll hết → về → vào lại. Dice trở thành “vô hạn miễn phí”, không tạo áp lực phiên, không có chỗ cho monetization hay regen.

**b) Không có sink.** Coin chỉ dùng cho shop trong run; relic chỉ để đếm; không có nâng cấp, không có meta. Sau khi clear đảo, coin không còn mục đích.

**c) Arbitrage.** `Coin Crate: 140 → 220` là +80 coin chắc chắn, tốt hơn mọi lựa chọn khác trong shop. Người chơi tối ưu sẽ luôn chọn nó.

**d) Encounter bị “giải”.**

```
Charge: 0.62 × 330 − 0.38 × 125 ≈ +157 coin  (+0.62 relic)
Scout → Strike: +230 coin, không rủi ro
Guard: −45 coin +1 dice (dice ~90 coin) ≈ +45 coin-equivalent
```

`Scout → Strike` trội hơn về coin, `Guard` chỉ hợp lý khi cạn dice. Bài toán quyết định gần như chỉ còn một đáp án đúng.

**e) Không có đo lường.** Tracking tồn tại nhưng không export, không có dashboard, không có định nghĩa EV mục tiêu. Không thể biết board có “lãi” quá hay không.

### 4.5. Kỹ thuật & vận hành

- Không có build pipeline, không bundle, không minify, không versioning asset.
- State là object toàn cục + `Set`, không serialize được; không có save schema.
- `index.html` và `game.js` cùng định nghĩa nội dung đảo → vi phạm single source of truth.
- Không có error boundary, không có fallback khi asset lỗi.
- Test duy nhất phụ thuộc Playwright cài ngoài, không pin version, không CI.
- Không có `.env`/config cho môi trường; không phân biệt dev/prod.
- 9,5 MB asset cho một prototype 2 đảo là quá nặng; chưa có WebP/AVIF, chưa lazy-load.

### 4.6. Điểm sáng cần giữ

1. Quy tắc **orthogonal adjacency** — giữ và mở rộng thành branch thật.
2. **Fog 3 node** — giữ, nâng cấp thành “Beacon +1 tầm nhìn”.
3. **Scene taxonomy 8 loại** — giữ, bổ sung `dice`, `material`, `mystery`, `gate`.
4. **HUD 3 tài nguyên + 1 CTA** — giữ.
5. **Tracking hook theo event** — giữ, chuẩn hóa thành event contract.
6. **Smoke test kiểm tra luật board** — giữ, mở rộng thành unit test cho engine.

---

## 5. MỨC ĐỘ SẴN SÀNG

Đối chiếu với chính [`05_production/IMPLEMENTATION_READINESS_CHECKLIST.md`](../05_production/IMPLEMENTATION_READINESS_CHECKLIST.md):

| Gate | Trạng thái thực tế | Ghi chú |
|---|---|---|
| Product direction | ✅ | Rõ, nhưng cần chốt tên và bối cảnh |
| Core loop | ✅ | Rõ ở mức prototype |
| Prototype scope | ⚠️ | Scope cũ (Greenvale) không khớp build |
| Board model | ❌ | Schema có, nhưng chưa có branch/gate thật |
| Dice model | ❌ | Chưa có regen, cap, kinh tế |
| Economy | ❌ | Chưa có sink, chưa có EV target |
| UX | ⚠️ | Có flow, thiếu responsive/accessibility |
| Art direction | ⚠️ | Có mô tả, asset đang mượn |
| Data schema | ⚠️ | Có bản nháp, chưa dùng trong code |
| Tracking | ⚠️ | Có plan, chưa có pipeline |
| Decision control | ❌ | D-002 trái thực tế, D-004…D-007 vẫn mở |

**Kết luận gate:** chưa đạt “Engineering Start Gate”. Có thể bắt đầu **vertical slice** nếu chốt lại tài liệu và sửa các lỗi P0/P1.

---

## 6. KẾ HOẠCH HÀNH ĐỘNG ƯU TIÊN

### P0 — Làm ngay (1–3 ngày)

| Việc | Chủ sở hữu | Kết quả |
|---|---|---|
| Chốt tên game + bối cảnh biển/đảo | Product | Một câu duy nhất trong mọi doc |
| Ban hành [`02_design/GDD.md`](../02_design/GDD.md) làm nguồn sự thật | Design | Các doc cũ bị đánh dấu superseded |
| Sửa README prototype (bỏ Greenvale/36 node) | Design | README khớp code |
| Gỡ toàn bộ asset Atlantis khỏi build phát hành | Art | Không còn rủi ro IP |
| Sửa dice reset + coin crate + đảo 3 rỗng | Engineering | Prototype không còn exploit/crash |

### P1 — Trong 2 tuần

| Việc | Kết quả |
|---|---|
| Persistence (`localStorage`, save v1, migration) | Giữ được tiến trình, đo retention |
| FTUE 8 bước có forced roll + highlight | Người mới hiểu game trong 3 phút |
| Meta tối thiểu: Harbor 3 công trình + 2 crew | Có lý do quay lại |
| Global dice pool + regen + cap | Kinh tế có điểm tựa |
| Board branch thật (1–2 junction/đảo) | Có agency |
| Analytics export JSON | Có dữ liệu để cân bằng |
| 30+ unit test cho engine | Không tái phát lỗi kinh tế |

### P2 — Trong 4–6 tuần

| Việc | Kết quả |
|---|---|
| Vertical slice 1 vùng, 3 đảo hoàn chỉnh | Demo có thể test với người ngoài |
| Art pass first-party | Bản sắc riêng, sạch IP |
| Build Vite + CI + preview deploy | Quality gate |
| Responsive thật (dvh, safe-area, media query) | Chạy đúng trên 360–430 px |
| Accessibility pass | Reduced motion, contrast, focus |

---

## 7. KẾT LUẬN

Dự án **không thiếu ý tưởng**, cũng **không thiếu prototype**. Dự án đang thiếu **một nguồn sự thật duy nhất** và **một lớp kinh tế/meta đủ để giữ người chơi**.

Ba việc tạo ra bước nhảy lớn nhất:

1. **Đóng băng hướng đi** trong một GDD duy nhất (đã thực hiện trong [`02_design/GDD.md`](../02_design/GDD.md)).
2. **Biến dice thành tài nguyên thật** và thêm sink meta (Harbor).
3. **Thay asset mượn bằng art first-party** trước khi có bất kỳ buổi playtest công khai nào.

Nếu làm đúng ba việc này, prototype hiện tại có thể tiến thẳng lên vertical slice mà không phải viết lại từ đầu. Nếu không, dự án sẽ tiếp tục sản xuất thêm tài liệu và thêm màn hình nhưng vẫn không có game.
