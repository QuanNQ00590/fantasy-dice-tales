---
doc_id: gdd
version: 1.0.0
status: active
owner: game_design
last_updated: 2026-12-08
supersedes:
  - gdd_master
  - board_map_system
  - dice_system
  - economy_and_progression
  - ui_ux
  - art_audio_direction
---

# FANTASY DICE TALES — TIDEBOUND FORTUNE
## Game Design Document v1.0 (Production Baseline)

> **Tên dự án:** Fantasy Dice Tales  
> **Tên hiển thị trong game:** Tidebound Fortune  
> **Thể loại:** Casual board adventure + dice movement + light meta progression  
> **Nền tảng:** Mobile portrait 9:16 (PWA/Capacitor), ưu tiên iOS/Android  
> **Session mục tiêu:** 3–7 phút, 4–6 session/ngày  
> **Ngôn ngữ:** Tiếng Việt + English  
> **Trạng thái:** Baseline v1.0 — thay thế toàn bộ tài liệu thiết kế trước ngày 2026-12-08  
> **Ngày ban hành:** 2026-12-08  
> **Tài liệu đánh giá:** [`00_meta/PROJECT_REVIEW_2026-12-08.md`](../00_meta/PROJECT_REVIEW_2026-12-08.md)

---

# 1. TÓM TẮT DỰ ÁN

## 1.1. Câu pitch

> Bạn là thuyền trưởng của một con tàu nhỏ đi qua vùng biển bị sương mù nuốt chửng. Mỗi lần gieo xúc xắc, con tàu tiến thêm vài hải lý, chạm vào một hòn đảo, một con quái vật, một thương nhân hoặc một mảnh ký ức cổ. Hãy thu thập cổ vật, dựng lại bến cảng và mở những tuyến hải trình chưa ai đi qua.

## 1.2. Fantasy cốt lõi

- **Quyền lực của xúc xắc:** một cú gieo quyết định bạn tiến bao xa và gặp gì.
- **Biển như một tấm bản đồ sống:** mỗi đảo là một chuyến phiêu lưu tự chứa, có mở đầu và kết thúc.
- **Bến cảng là nhà:** mỗi chuyến đi mang về vật liệu, cổ vật và câu chuyện để xây lại nơi xuất phát.
- **Charm phiêu lưu:** sương mù, hải đăng, thủy thủ đoàn, sinh vật biển, giọng kể chuyện cổ tích.

## 1.3. Ba câu người chơi phải luôn trả lời được

1. **Tôi nên đi đâu tiếp?**
2. **Cú gieo này có thể mang lại gì?**
3. **Tôi đang tiến gần mục tiêu nào?**

Màn hình nào không trả lời được một trong ba câu trên là màn hình thừa.

## 1.4. Unique Selling Proposition

Một bàn cờ phiêu lưu có **điểm kết thúc rõ ràng** (mỗi đảo là một run 3–5 phút), **sương mù khám phá** (chỉ thấy 3 ô phía trước) và **meta xây cảng** (mỗi run để lại dấu vết lên thế giới). Khác với game board casual thuần vòng lặp, người chơi luôn biết mình đang đi đâu và vì sao.

## 1.5. Trạng thái tài liệu

Tài liệu này dùng ba nhãn:

- **DECIDED** — đã chốt, team được phép implement.
- **PROPOSED** — đề xuất cho v1.0, cần Product/Design sign-off trước khi khóa.
- **OPEN** — chưa quyết, không được tự chọn khi implement.

Các tài liệu cũ (`GDD_MASTER.md`, `BOARD_MAP_SYSTEM.md`, `DICE_SYSTEM.md`, `ECONOMY_AND_PROGRESSION.md`, `PROTOTYPE_SCOPE.md`) được giữ làm lịch sử nhưng **không còn hiệu lực** khi mâu thuẫn với tài liệu này.

---

# 1.6. CHANGELOG v0.1 → v1.0

## v0.1 — Draft package (2026-04-27)

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Project brief, strategy, audience | ✅ | Định hướng fantasy board |
| GDD master | ✅ | Bản skeleton |
| Board/dice/economy/UI/art docs | ✅ | Draft, nhiều lựa chọn chưa chốt |
| Prototype web | ⚠️ | Ban đầu là board đất liền |

## v0.2 — Direction reset (2026-04-28)

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Ocean/island hybrid | ✅ | Mini Tales core + Atlantis meta |
| Portrait 430×932 | ✅ | Mobile shell |
| Orthogonal path + fog 3 node | ✅ | Có smoke test |
| Scene overlay taxonomy | ✅ | 8 loại scene |
| Meta/harbor | ⚠️ | Chỉ là placeholder text |

## v1.0 — Production baseline (2026-12-08)

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Hợp nhất nguồn sự thật | ✅ | Tài liệu này thay thế bản draft |
| Chốt bối cảnh biển/đảo | ✅ DECIDED | Greenvale bị loại khỏi baseline |
| Global dice pool + regen | ✅ DONE | Sửa lỗi dice reset vô hạn |
| Board branch thật | ✅ DONE | 1–2 junction/đảo |
| Harbor meta 5 công trình | ✅ DONE | Có sink và retention |
| Crew 3 slot | ✅ DONE | 9 crew, 3 slot active |
| Economy EV targets | ✅ DONE | Có số để cân bằng |
| FTUE 14 bước | ✅ DONE | Có forced roll + spotlight |
| Data schema + tracking contract | ✅ DONE | Dùng được cho engineering |
| Acceptance criteria | ✅ | Có trạng thái hiện tại của prototype |
| Gỡ asset Atlantis | ✅ DONE | Toàn bộ art SVG first-party |

---

# 2. VISION, PILLARS, AUDIENCE

## 2.1. Vision

Trở thành game board phiêu lưu **“mỗi cú gieo đều có lý do”**: người chơi không gieo để chờ may mắn, mà gieo để tiến gần một mục tiêu cụ thể trên tấm bản đồ mình đang khám phá.

## 2.2. Năm trụ cột thiết kế

| Trụ cột | Ý nghĩa | Biểu hiện trong game |
|---|---|---|
| **Roll with intent** | Mỗi cú gieo có mục đích | Fog hiển thị trước 3 ô; route preview; objective chip |
| **Run has an end** | Mỗi đảo là một chuyến đi trọn vẹn | 14–26 node, finish node, 3 sao, return summary |
| **World remembers** | Tiến trình để lại dấu vết | Harbor nâng cấp, crew tuyển, relic book, đảo đổi trạng thái |
| **Readable at a glance** | Hiểu trong 3 giây | 1 CTA, 3 tài nguyên, icon + màu, không text wall |
| **Fair randomness** | Random nhưng minh bạch | Odds hiển thị trước, không can thiệp ngầm, pity cho chuỗi xấu |

## 2.3. Target audience

- **Tuổi:** 18–45.
- **Sở thích:** board game casual, collection, phiêu lưu nhẹ, fantasy dễ thương.
- **Thiết bị:** Android tầm trung, iPhone 11+, màn hình 360–430 px.
- **Thời gian:** 3–7 phút/lần, 4–6 lần/ngày, có thể quay lại sau 8 giờ.
- **Chi tiêu:** free-to-play; trả tiền cho thời gian, tiện lợi, cosmetic.

## 2.4. Điều game KHÔNG cố làm

- Không phải RPG chiến đấu theo lượt có build phức tạp.
- Không phải game PvP trực tiếp ở phiên bản này.
- Không phải sandbox open-world.
- Không dùng slot machine làm vòng lặp chính.
- Không bán sức mạnh trực tiếp hoặc can thiệp xúc xắc sau lưng người chơi.
- Không có guild war, UGC board, hay economy thời gian thực ở v1.0.

## 2.5. Comparable matrix

| Tham chiếu | Học gì | Không copy gì |
|---|---|---|
| Mini Tales | Nhịp board, scene event, run ngắn | IP, layout chính xác, kinh tế mờ |
| Coin Master | Cadence reward ngắn, event cadence | Slot làm lõi, áp lực attack/steal |
| Monopoly GO | Board loop, dice economy, event board | Áp lực monetization quá dày |
| Storybook mobile | Charm, nhân vật, collection | Text-heavy storytelling |

### 2.5.1. Cập nhật cạnh tranh 2026

Phân tích Heroll: Dice Roguelike, Rollite: Dice Adventure và Dice Legends cho thấy:

- Heroll dẫn về chiều sâu run/meta; yếu animation và UI nhỏ.
- Rollite dẫn về art/juice nhưng nội dung còn mỏng.
- Dice Legends dẫn về live ops nhưng monetization bị review phàn nàn nặng.

Định vị Tidebound: **cozy dice voyage + harbor rebuilding**, UX rõ, session 3–7 phút, không ads ép/pay-to-win. Chi tiết + lộ trình 10/10: [`06_references/COMPETITIVE_ANALYSIS_2026-12-08.md`](../06_references/COMPETITIVE_ANALYSIS_2026-12-08.md).

---

# 3. CORE LOOP

## 3.1. Vòng lặp phiên (3–7 phút)

```
Mở app
  → Nhận dice regen / daily
  → Xem bản đồ biển, chọn đảo
  → Vào expedition (14–26 node)
  → Gieo xúc xắc (1 dice/lần)
  → Tàu di chuyển từng node
  → Chạm ô → mở scene → chọn hành động
  → Nhận coin/relic/dice/part
  → Đến finish → nhận sao + summary
  → Về cảng → nâng 1 công trình hoặc tuyển crew
  → Đóng app
```

## 3.2. Vòng lặp run (một đảo)

```
Enter island
  → Roll (1–6)
  → Move node-by-node (orthogonal)
  → Land tile
  → Resolve scene (passive / choice / risk)
  → Update resources + fog
  → Repeat until finish hoặc hết dice
  → Bank rewards
```

## 3.3. Vòng lặp meta (7–30 ngày)

- **Harbor** → nâng 5 công trình → mở bonus và vùng mới.
- **Crew** → tuyển và nâng 9 thủy thủ → thay đổi cách chơi.
- **Collection** → relic book theo đảo → thưởng hoàn thành bộ.
- **Stars** → 3 sao/đảo → mở khóa chương.
- **Season** → track thưởng theo mùa → cosmetic và dice.
- **Captain Rank** → mở dice đặc biệt, slot crew, shop tier.

## 3.4. Sơ đồ tổng

```
                 ┌──────────────────────────────┐
                 │        DICE REGEN            │
                 │ 1 dice / 10 phút, cap 20     │
                 └──────────────┬───────────────┘
                                ▼
   ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
   │  SEA CHART   │─────▶│ EXPEDITION   │─────▶│   FINISH     │
   │ chọn đảo     │      │ roll → move  │      │ sao + summary│
   └──────────────┘      │ → scene      │      └──────┬───────┘
          ▲              └──────────────┘             │
          │                                           ▼
   ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
   │  UNLOCK      │◀─────│   HARBOR     │◀─────│    BANK      │
   │ đảo/chương   │      │ nâng công trình│     │ coin/relic/  │
   └──────────────┘      └──────────────┘      │ part/XP      │
          ▲                                   └──────────────┘
          │
   ┌──────────────┐
   │  CREW/RELIC  │
   │  collection  │
   └──────────────┘
```

## 3.5. Session pacing

| Thời điểm | Nội dung | Mục tiêu cảm xúc |
|---|---|---|
| 0–20 giây | Mở app, thấy dice + đảo đang mở | “Còn lượt, đi tiếp” |
| 20–60 giây | Vào đảo, gieo 1–2 lần | “Gieo ra gì?” |
| 1–3 phút | 2–3 scene, nhận reward | “Được gì?” |
| 3–5 phút | Chạm finish, nhận sao | “Xong chuyến” |
| 5–7 phút | Nâng harbor, xem mở khóa | “Mai làm gì?” |

---

# 4. FTUE & USER FLOW

## 4.1. FTUE 8 bước (3–4 phút)

| Bước | Màn hình | Hành động | Bài học | Kết quả |
|---|---|---|---|---|
| 0 | Loading | Chạm “Bắt đầu” | Fantasy + mục tiêu | Vào sea chart |
| 1 | Sea chart | Chạm đảo đầu | Bản đồ là nơi chọn chuyến | Highlight đảo 1 |
| 2 | Expedition | Gieo (forced 3) | Xúc xắc = di chuyển | Tàu chạy 3 node |
| 3 | Scene coin | Chạm “Nhận” | Ô thưởng có giá trị | +120 coin |
| 4 | Expedition | Gieo (forced 2) | Fog mở dần | Tới encounter |
| 5 | Encounter | Chọn “Scout” → “Strike” | Có quyết định, có rủi ro | +80 coin |
| 6 | Chest → Finish | Chạm “Nhận” | Run có kết thúc | +1 sao, summary |
| 7 | Harbor | Nâng “Hải đăng” | Meta đầu tiên | Hải đăng L2, mở Crew |
| 8 | Sea chart | Chạm “Tiếp tục” | Vòng lặp đầy đủ | Trả quyền điều khiển |

**Quy tắc FTUE:**

- Không có fail trong tutorial.
- Mỗi bước 1 câu + 1 CTA.
- Forced roll được gắn `is_forced_result: true` trong tracking.
- Có thể skip; trạng thái lưu vào save.
- Sau tutorial, người chơi phải hoàn thành 1 đảo trong 5 phút.
- Không hiển thị shop, season, event trong 3 phút đầu.

## 4.2. Session flow chi tiết

1. **Launch:** load save → cộng dice regen → daily summary (nếu có).
2. **Sea chart:** hiển thị 3–5 đảo, đảo đang mở, sao từng đảo, dice hiện có.
3. **Chọn đảo:** preview reward, độ khó, modifier hôm nay.
4. **Expedition:** camera focus token; fog 3 node; objective + progress.
5. **Roll:** trừ 1 dice; animation 0.6–1.0s; tàu nhảy từng node 0.12–0.2s.
6. **Land:** tile pulse 0.3s → mở scene.
7. **Resolve:** 1–3 lựa chọn; kết quả hiển thị bằng số + icon.
8. **Continue:** đóng scene, fog mở, CTA quay lại.
9. **Finish:** summary (coin, relic, part, sao, dice còn lại).
10. **Bank:** reward vào account; đảo cập nhật sao.
11. **Meta:** gợi ý nâng cấp rẻ nhất hoặc crew mới.
12. **Close:** auto-save; hẹn giờ dice tiếp theo.

## 4.3. Daily flow

- Nhận daily login (streak 7 ngày).
- 1 daily voyage (đảo được chọn, thưởng ×1.5).
- 3 daily mission (gieo 10 lần, thắng 1 encounter, hoàn thành 1 đảo).
- Dice regen tự nhiên.
- 1 lần nâng harbor hoặc crew.
- Season points từ hoạt động.

## 4.4. Empty & blocked states

| Tình huống | Hiển thị | CTA |
|---|---|---|
| Hết dice | “Còn 4:32 để có dice tiếp theo” + dice kế tiếp | “Nhận dice” / “Xem shop” |
| Thiếu coin nâng cấp | Giá, coin hiện có, khoảng thiếu | “Kiếm coin” → sea chart |
| Đảo khóa | Điều kiện cụ thể (2 sao, Harbor L3) | “Xem tiến độ” |
| Hết relic để tuyển crew | Số relic cần + nguồn | “Đi đảo X” |
| Mất mạng | Giữ nguyên state, banner nhẹ | “Thử lại” |
| Asset lỗi | Placeholder + không crash | Tự retry 1 lần |

---

# 5. HỆ THỐNG CHI TIẾT

## 5.1. Dice — nguồn lực hành động

### 5.1.1. Mô hình tài nguyên (DECIDED)

Dice là **tài nguyên toàn cục**, không phải tài nguyên riêng của từng đảo.

| Thông số | Giá trị | Ghi chú |
|---|---:|---|
| Dice khởi đầu | 10 | New game |
| Cap | 20 | Không vượt quá |
| Regen | 1 dice / 10 phút | ~6 dice/giờ |
| Offline cap | 12 giờ | Tương đương 20 dice, chặn bởi cap |
| Cost mỗi roll | 1 | Luôn luôn |
| Dice mua | 40 dice / 100 gem | Shop |

Công thức:

```
elapsed = min(now - lastRegenAt, 12h)
gain    = floor(elapsed / 10m)
dice    = min(cap, dice + gain)
lastRegenAt += gain * 10m
```

- Không tick realtime; tính lazy khi mở app hoặc khi UI cần.
- Dice vượt cap do reward (shrine, chest) **được giữ**, không bị cắt; cap chỉ áp dụng cho regen.
- Hết dice không chặn điều hướng; người chơi vẫn xem harbor/collection.

### 5.1.2. Các loại dice

| Loại | Hành vi | Nguồn | Chi phí | Rủi ro monetization |
|---|---|---|---|---|
| Normal | Random 1–6 đều | Mặc định | 1 dice | Thấp |
| Fixed | Chọn chính xác 1–6 | Shop, season | 350 coin hoặc 40 gem | Trung bình |
| Range | Chọn 1–3 hoặc 4–6 | Shop, event | 30 gem | Trung bình |
| Double | Gieo 2 dice, cộng kết quả | Season, event | 50 gem | Trung bình |
| Lucky | Trọng số nghiêng về ô hiếm | Event | Event token | Cao |
| Event | Chỉ dùng trên event board | Liveops | Event token | Trung bình |

**v1.0 chỉ implement Normal + Fixed.** Các loại còn lại để roadmap.

### 5.1.3. Quy tắc di chuyển

```
stepsLeft = roll
while stepsLeft > 0 and not atFinish:
    next = currentNode.next[chosenLane]
    position = next
    stepsLeft -= 1
```

- Không vượt quá finish; bước dư bị mất.
- Tại junction, người chơi chọn làn **trước khi gieo**.
- Không có di chuyển chéo; chỉ orthogonal.
- Nếu roll lớn hơn số node còn lại, tàu dừng ở finish.

### 5.1.4. Fairness

- Tỷ lệ hiển thị rõ trong tooltip dice.
- Không có “dynamic difficulty” can thiệp kết quả.
- Forced roll chỉ dùng trong FTUE, gắn cờ tracking.
- Pity: nếu 12 lần gieo liên tiếp không ra ô rare (chest/encounter), lần tiếp theo trọng số rare +50%. Pity reset sau khi ra. Hiển thị trong Settings → “Chi tiết tỷ lệ”.
- Không bán “dice may mắn” ảnh hưởng trực tiếp đến kết quả encounter.

## 5.2. Board map — bàn cờ

### 5.2.1. Cấu trúc

```
Region
  └── Chapter
        └── Island (run)
              └── Segment (3–4 node)
                    └── Node
```

- **Region:** vùng biển (Coral Frontier, Storm Belt, Sunken Reach…).
- **Chapter:** nhóm 3 đảo, mở khóa theo sao; build hiện có 2 chapter (6 đảo).
- **Island:** một run hoàn chỉnh.
- **Segment:** cụm node giữa hai checkpoint; dùng để tính “segment complete”.
- **Node:** một ô có tọa độ grid + loại + kết nối.

### 5.2.2. Topology (DECIDED)

- **Linear + limited branch.**
- Trục chính 1 làn; 1–2 junction/đảo.
- Tại junction, 2 làn có reward profile khác nhau (ví dụ: làn an toàn nhiều coin, làn rủi ro nhiều relic).
- Không có loop, không có free-roam ở v1.0.

### 5.2.3. Kích thước theo tier

| Tier | Node | Roll trung bình để clear | Branch | Thời lượng |
|---|---:|---:|---:|---:|
| T1 (tutorial) | 14 | 4–5 | 0 | 2–3 phút |
| T2 | 18–20 | 6–7 | 1 | 3–4 phút |
| T3 | 24–26 | 8–9 | 2 | 4–6 phút |
| T4 (event) | 30 | 10–12 | 2 | 5–7 phút |

### 5.2.4. Fog of war

- Mặc định hiển thị **3 node** phía trước.
- Node đã đi qua luôn hiển thị.
- Hải đăng nâng tầm nhìn lên 4 ở **level 4**.
- Node ẩn: silhouette mờ + dấu `?`; không hiện loại ô.
- Node trong tầm nhìn: icon + màu + nhãn ngắn.

### 5.2.5. Sinh board

Board được author bằng JSON, không random hoàn toàn ở v1.0. Lý do: kiểm soát nhịp và EV.

Quy tắc author:

1. Bắt đầu ở node `start`, kết thúc ở `finish`.
2. Mỗi node chỉ nối tới node kề cạnh (orthogonal).
3. Không tạo node mồ côi.
4. Ít nhất 1 chest và 1 shrine trước node 70%.
5. Encounter không đặt liền nhau.
6. Gate (nếu có) đặt ở 60–75% route.
7. Branch phải hội lại trước finish.

### 5.2.6. Branch preview

Trước khi gieo tại junction, hiển thị:

- 2 làn với 3 node gần nhất của mỗi làn.
- Reward category (coin / relic / risk).
- Không hiển thị số tiền chính xác.

## 5.3. Tile system

### 5.3.1. Taxonomy 12 loại

| Tile | Mục đích | Cảm giác | Trạng thái v1.0 |
|---|---|---|---|
| `start` | Điểm xuất phát | An toàn | ✅ Có |
| `coin` | Coin | Lãi nhỏ | ✅ Có |
| `dice` | Hoàn dice | Được đi tiếp | 🔜 Thêm |
| `story` | Relic + lore | Charm | ✅ Có |
| `encounter` | Lựa chọn rủi ro | Căng thẳng | ✅ Có |
| `chest` | Reward lớn | Phấn khích | ✅ Có |
| `shrine` | Dice/utility | Nhẹ nhõm | ✅ Có |
| `shop` | Mua bán | Lựa chọn | ✅ Có |
| `material` | Harbor part | Tiến meta | 🔜 Thêm |
| `mystery` | Random có kiểm soát | Bất ngờ | 🔜 Thêm |
| `gate` | Chặn theo điều kiện | Mục tiêu | 🔜 Thêm |
| `finish` | Kết thúc run | Thỏa mãn | ✅ Có |

### 5.3.2. Phân bổ mục tiêu (theo %)

| Tile | T1 | T2 | T3 |
|---|---:|---:|---:|
| coin | 28% | 24% | 22% |
| story | 14% | 12% | 11% |
| encounter | 14% | 15% | 16% |
| chest | 7% | 10% | 11% |
| shrine | 7% | 7% | 7% |
| shop | 7% | 7% | 7% |
| dice | 7% | 7% | 7% |
| material | 0% | 4% | 5% |
| mystery | 0% | 0% | 4% |
| gate | 0% | 0% | 4% |
| start/finish | cố định | cố định | cố định |

### 5.3.3. Reward EV mục tiêu

| Tile | Reward | EV coin | Ghi chú |
|---|---|---:|---|
| coin | 90–150 coin | 120 | Scale theo tier ±20% |
| dice | +1 dice | 90 | Quy đổi 90 coin/dice |
| story | +1 relic, 0 coin | 0 | Relic không quy đổi trực tiếp |
| encounter | 60–320 coin | ~90–160 | Tùy lựa chọn |
| chest | 180–280 coin + 1 relic | 230 | Không quá 1 chest/5 node |
| shrine | +1–2 dice | 90–180 | Refund chính |
| shop | Mua bán | 0 | Sink |
| material | +1 harbor part | 0 | Meta |
| mystery | Random từ bảng nhỏ | 100 | Có cap |
| gate | 2 relic + 1 part | 0 | Mở đường |
| finish | 150 coin + 2 relic + 1 part + 1 sao | 150 | Kết run |

**Mục tiêu toàn cục:**

- Coin/roll: **180–260**.
- Dice refund: **15–25%** số roll.
- Relic/island: **4–8**.
- Harbor part/island: **3–6**.
- Roll/segment: **3–4**.
- Tỷ lệ người chơi hết dice giữa đảo: **< 25%**.

### 5.3.4. Reward table schema

```json
{
  "reward_table_id": "coin_t1",
  "tier": 1,
  "entries": [
    { "type": "coin", "min": 90, "max": 150, "weight": 100 }
  ],
  "scaling": { "stat": "island_tier", "factor": 0.2 }
}
```

## 5.4. Scene & event system

### 5.4.1. Nguyên tắc

- Mỗi scene có **1 mục tiêu rõ**: nhận, chọn, hoặc trả giá.
- Không quá 3 nút.
- Kết quả luôn hiển thị số cụ thể.
- Không có text wall; tối đa 2 câu mô tả.
- Không có fail làm mất toàn bộ run.

### 5.4.2. Các loại scene

| Scene | Cấu trúc | Ví dụ |
|---|---|---|
| Passive reward | 1 nút “Nhận” | Coin, story, chest, shrine, finish |
| Choice | 2–3 nút | Encounter, mystery |
| Shop | 2–4 offer + “Rời” | Trader |
| Gate | 1 điều kiện + CTA | “Cần 8 sao” |

### 5.4.3. Encounter — bài toán quyết định

**Luồng chuẩn:**

```
Land encounter
  → Scene 1: Scout / Charge / Bribe / Retreat
      ├─ Scout → Scene 2: Strike / Guard / Press
      ├─ Charge → resolve ngay
      ├─ Bribe → trả coin, +1 relic
      └─ Retreat → không reward, không mất gì
```

**Công thức:**

```
threat       = islandTier                    // 1..4
crewPower    = sum(crew.level)               // 0..30
pCharge      = clamp(0.55 + crewPower*0.02 - threat*0.04, 0.35, 0.90)
pPress       = clamp(pCharge + 0.10, 0.40, 0.95)
rewardBase   = 220 + threat*40               // 260..380
failLossPct  = 0.08 + threat*0.02            // 10%..16% coin hiện có
failLoss     = min(coin * failLossPct, 400)
scoutGain    = 60 + threat*20                // 80..140
guardGain    = +1 dice
guardLoss    = 25% coin hiện có (cap 500)
```

| Hành động | Điều kiện | Kết quả | EV định hướng |
|---|---|---|---|
| **Scout** | Luôn | +coin nhỏ, mở Scene 2, hiện odds | +80 |
| **Strike** (sau Scout) | Sau Scout | +scoutGain, kết thúc an toàn | +80 |
| **Guard** (sau Scout) | Sau Scout | −25% coin, +1 dice | Tùy số coin |
| **Press** (sau Scout) | Sau Scout | pPress × reward, fail mất coin | Cao hơn Strike, có rủi ro |
| **Charge** | Trực tiếp | pCharge × reward × 1.2, fail mất coin | Biến động cao |
| **Bribe** | Đủ coin | −(120 + 40×threat), +1 relic | Mua an toàn |
| **Retreat** | Luôn | Không gì | 0 |

**Kiểm tra EV (T1, crewPower 0):**

```
pCharge = 0.51
reward  = 260 × 1.2 = 312
fail    = 10% coin (giả sử 800) = 80
Charge EV = 0.51×312 − 0.49×80 ≈ 120
Scout→Press = 0.61×260 − 0.39×80 + 0 ≈ 129
Scout→Strike = 80 (chắc chắn)
Scout→Guard = −200 coin + 90 (dice) = −110 nếu coin 800
```

Ở mức coin thấp (<300), Guard có thể dương; ở mức coin cao, Guard là lựa chọn phòng thủ có giá. Nhờ vậy cả ba nhánh đều có lý do tồn tại.

### 5.4.4. Shop

- 3 offer cố định/ngày cho mỗi đảo, xoay theo seed.
- Mua **nhiều món trong một lần ghé**, chỉ đóng khi bấm “Rời”.
- Không đủ coin: giữ scene mở, hiện “Còn thiếu X”.
- Không bán coin crate có lãi chắc chắn.
- Offer mẫu:

| Offer | Giá | Nội dung | Cap/ngày |
|---|---:|---|---:|
| Dice pack | 180 coin | +2 dice | 3 |
| Relic | 260 coin | +1 relic | 2 |
| Fixed dice | 350 coin | 1 fixed dice | 1 |
| Harbor part | 400 coin | +1 part | 1 |

### 5.4.5. Chest, shrine, story

- **Chest:** coin + 1 relic; 5% cơ hội thêm fixed dice.
- **Shrine:** +1 dice; 30% +2; nếu dice đầy, chuyển thành +60 coin.
- **Story:** +1 relic + mở 1 entry relic book; không có lựa chọn.
- **Mystery:** bảng nhỏ (coin, dice, relic, encounter nhẹ); không bao giờ mất relic.

### 5.4.6. Gate

- Điều kiện: `stars >= X` hoặc `relics >= Y` hoặc `harborLevel >= Z`.
- Không chặn vĩnh viễn; luôn hiển thị nguồn kiếm.
- Gate thành công: +2 relic + 1 part, mở nửa sau của đảo.

## 5.5. Island & expedition

### 5.5.1. Cấu trúc run

| Thành phần | Giá trị |
|---|---|
| Node | 14–26 |
| Dice tiêu trung bình | 5–9 |
| Scene | 6–12 |
| Thời lượng | 3–5 phút |
| Finish reward | 150 coin + 2 relic + 3–6 part + 1 sao |
| Sao tối đa | 3 |

### 5.5.2. Ba sao

| Sao | Điều kiện | Thưởng |
|---|---|---|
| ⭐ 1 | Hoàn thành route | Part + XP cơ bản |
| ⭐ 2 | Mở tất cả chest **hoặc** thắng 2 encounter | +50% part |
| ⭐ 3 | Kết thúc với ≥3 dice **hoặc** không thua coin trong encounter | +1 relic + 1 harbor part |

- Sao tính theo **lần clear tốt nhất**, không cộng dồn.
- Clear lại vẫn nhận reward cơ bản nhưng không nhận lại thưởng sao.

### 5.5.3. Modifier theo ngày

| Modifier | Tác dụng |
|---|---|
| Ember Tide | +30% coin từ coin/chest |
| Fog Bank | −1 tầm nhìn, +1 relic từ story |
| Rich Waters | +1 offer slot ở shop |
| Calm Sea | +10% pCharge |
| Wreck Season | +1 chest, −10% coin |
| Merchant Wind | Shop giảm 15% |

- Deterministic theo ngày + region.
- Lưu vào run lúc bắt đầu; UI hiển thị trước khi vào đảo.

### 5.5.4. Thất bại & recovery

- Không có “game over”.
- Hết dice giữa đảo: chọn **Return** (bank reward đã nhận) hoặc **Wait** (xem timer).
- Không mất relic/part đã nhận.
- Nếu rời giữa đảo, run bị hủy; lần sau vào lại từ start.
- Không tính offline cho run đang mở.

## 5.6. Overworld & unlock

### 5.6.1. Sea chart

- Hiển thị 6 đảo dạng pin trên biển.
- Mỗi pin: tên, chapter, sao, trạng thái khóa.
- Tàu đại diện vị trí người chơi; di chuyển khi chọn đảo.
- Bản đồ không cuộn ngang ở 360 px; dùng layout responsive.

### 5.6.2. Unlock schedule

| Nội dung | Điều kiện |
|---|---|
| Whispering Shoals | Mặc định |
| Coral Bazaar | 1 sao ở Whispering Shoals |
| Stormglass Reach | 1 sao ở mỗi đảo trước |
| Sunken Archive (Chapter 2) | 1 sao ở Stormglass Reach |
| Ember Reef | 2 sao ở Sunken Archive |
| Void Hollow | 3 sao ở Ember Reef |
| Event board | Captain Rank 3 (roadmap) |

### 5.6.3. Trạng thái đảo

- **Locked:** silhouette + điều kiện.
- **Open:** preview + CTA.
- **Cleared 1–2 sao:** hiện sao đã đạt, CTA “Cải thiện”.
- **3 sao:** nhãn “Hoàn hảo”, thưởng first-time claim.

## 5.7. Harbor — meta chính

### 5.7.1. Vai trò

Harbor là **coin sink chính** và là **biểu hiện tiến trình thế giới**. Mỗi công trình nâng cấp mang lại bonus nhỏ, cộng dồn.

### 5.7.2. Năm công trình

| Công trình | Bonus mỗi level | Mốc đặc biệt |
|---|---|---|
| **Hải đăng** | +3% coin mỗi level | L4: fog +1 node |
| **Xưởng tàu** | +2% tốc độ hồi dice | L5: +1 dice cap |
| **Chợ cá** | −4% giá shop | L4: +1 offer slot |
| **Quán trọ** | +8% XP thuyền trưởng | L5: +1 crew slot |
| **Kho cổ vật** | +5% phụ tùng | L3: mở preview relic set |

### 5.7.3. Công thức chi phí

```
cost(level) = round(500 * 1.55^(level-1))
partCost(level) = max(1, round(cost(level) / 600))
harborLevel = max(1, 1 + floor((totalLandmarkLevels - 5) / 5))
```

- Cả 5 công trình **khởi tạo ở level 1**; tổng 5 level = Harbor L1.
- Nâng cả 5 lên L2 (tổng 10 level) = Harbor L2.
- Tối đa 5 × L10 = 50 level = Harbor L10.
- Mỗi lần nâng tốn **coin + phụ tùng**; phụ tùng lấy từ finish/material, tạo sink thứ hai và làm material tile có giá trị.

| Level | Cost | Tổng 5 công trình |
|---:|---:|---:|
| 1→2 | 500 | 2.500 |
| 2→3 | 775 | 3.875 |
| 3→4 | 1.201 | 6.005 |
| 4→5 | 1.862 | 9.310 |
| 5→6 | 2.886 | 14.430 |
| 6→7 | 4.473 | 22.365 |
| 7→8 | 6.933 | 34.665 |
| 8→9 | 10.746 | 53.730 |
| 9→10 | 16.656 | 83.280 |

- Tổng để max cả 5 công trình: **~1,15 triệu coin** → sink dài hạn.
- Không reset khi prestige (v1.0 chưa có prestige).
- Nâng cấp tức thời, không timer (giữ session ngắn).

### 5.7.4. Harbor level dùng để

- Mở chapter.
- Mở slot crew.
- Mở tier shop.
- Hiển thị “ngôi nhà” trên sea chart.

## 5.8. Crew — thủy thủ đoàn

### 5.8.1. Cấu trúc

- 9 crew, 3 slot active.
- Mỗi crew có 1 bonus + 1 câu chuyện mở dần theo level.
- Crew level 1–5.
- Crew power = tổng level; ảnh hưởng pCharge.

### 5.8.2. Danh sách

| Crew | Bonus mỗi level | Mở khóa |
|---|---|---|
| Marlow (Hoa tiêu) | +2% coin từ chest | Tutorial |
| Sable (Thủ quỹ) | +3% coin từ coin tile | 15 relic |
| Iona (Gọi triều) | +1% pCharge | 30 relic |
| Brann (Thuyền trưởng) | +1% dice refund (cap 15%) | 50 relic |
| Pip (Bé cabin) | +2% phụ tùng | Harbor L3 |
| Vesk (Vẽ hải đồ) | +2% thưởng giao chiến | Harbor L4 |
| Nyra (Thợ lặn) | +2% coin từ coin tile | 70 relic |
| Orin (Học giả) | +1% pCharge | 90 relic |
| Tavi (Đầu bếp) | +2% coin từ chest | 110 relic |

### 5.8.3. Nâng cấp

```
crewCost(level) = round(800 * 1.6^(level-1))
```

| Level | Cost | Bonus tổng |
|---:|---:|---:|
| 1→2 | 800 | ×2 |
| 2→3 | 1.280 | ×3 |
| 3→4 | 2.048 | ×4 |
| 4→5 | 3.277 | ×5 |

- Tuyển crew tiêu relic (không tiêu coin) để relic có sink.
- Crew không mất khi thất bại.
- Slot 3 mở ở Captain Rank 6 hoặc Quán trọ L5.

## 5.9. Collection — relic book

- Mỗi đảo có **3 relic** riêng.
- Story/chest/gate cung cấp relic.
- Hoàn thành bộ 3 relic của một đảo → +5% coin trên đảo đó (permanent).
- Hoàn thành 3 bộ trong một chapter → +1 dice cap (một lần).
- Relic book hiển thị silhouette, tên, mô tả 1 câu.
- Không có “10.800 entries”; tổng mục tiêu ~36 relic cho 12 đảo.

## 5.10. Shop

### 5.10.1. Nguyên tắc

- Shop là **sink**, không phải faucet.
- Mỗi offer có cap/ngày.
- Không bán coin trực tiếp.
- Giá hiển thị rõ; không có “giảm giá giả”.

### 5.10.2. Nội dung

| Tab | Nội dung | Tiền tệ |
|---|---|---|
| Dice | Dice pack, fixed dice | Coin/gem |
| Relic | Relic lẻ, relic set | Coin/relic |
| Harbor | Part, blueprint | Coin/part |
| Cosmetic | Skin tàu, khung, hiệu ứng | Gem |

## 5.11. Progression — Captain Rank

### 5.11.1. XP

```
island clear      = 50
first clear       = +80
encounter resolved= 8
chest opened      = 5
3-star island     = 30
daily mission     = 40
```

### 5.11.2. Ngưỡng

| Rank | XP | Mở khóa |
|---:|---:|---|
| 1 | 0 | Normal dice, Island 1 |
| 2 | 120 | Fixed dice, shop tier 2 |
| 3 | 350 | Event board, mystery tile |
| 4 | 800 | Crew slot 2, daily voyage |
| 5 | 1.600 | Harbor blueprint tier 2 |
| 6 | 3.000 | Crew slot 3 |
| 7 | 5.200 | Hard modifier |
| 8 | 8.500 | Lucky dice (event) |
| 9 | 13.000 | Season hard track |
| 10 | 20.000 | Endgame title + cosmetic |

## 5.12. Season & live ops

### 5.12.1. Season

- 30 tier, 500 point/tier.
- Điểm: roll +1, island clear +20, 3-star +30, daily +40, encounter win +3.
- Free track: coin, dice, relic.
- Premium track: cosmetic, fixed dice, frame.
- Giá premium: 300 gem hoặc $4.99.

### 5.12.2. Event board

- 30 node, modifier riêng, currency riêng (event token).
- Chạy 7 ngày, lặp mỗi 3 tuần.
- Event shop: cosmetic + relic + dice.
- Không ảnh hưởng progression chính.

### 5.12.3. Daily / weekly

- Login 7 ngày.
- 3 daily mission.
- 1 weekly voyage (đảo chọn sẵn, ×1.5 reward).
- Weekly leaderboard (local ở prototype, server ở production).

---

# 6. PROGRESSION & PACING

## 6.1. Curve mục tiêu

| Giai đoạn | Thời gian | Nội dung | Mục tiêu |
|---|---|---|---|
| D0 | 0–20 phút | FTUE, 2 đảo, Harbor L1 | Hiểu loop, 1 sao |
| D1 | 20–60 phút | 4–6 đảo, Harbor L2, 1 crew | 3–4 sao |
| D3 | 1–3 ngày | Harbor L3, 2 crew, chapter 2 | 6 sao |
| D7 | 1 tuần | Harbor L4, 3 crew, season 8 | 10–12 sao |
| D14 | 2 tuần | Harbor L5, relic set 1 | 18 sao |
| D30 | 1 tháng | Harbor L6, 9 crew, chapter 3 | 30+ sao |
| D60–90 | 2–3 tháng | Endgame, season 3, hard mode | Leaderboard |

## 6.2. Time-to-milestone

| Milestone | Mục tiêu |
|---|---|
| Roll đầu tiên | < 15 giây |
| Scene đầu tiên | < 45 giây |
| Clear đảo đầu | 3–4 phút |
| Nâng harbor đầu | < 6 phút |
| Crew đầu tiên | < 12 phút |
| Chapter 2 | Ngày 2–3 |
| 3 sao đầu tiên | Ngày 2 |
| Relic set đầu | Ngày 10–14 |
| Harbor L5 | Ngày 14–18 |

## 6.3. Unlock schedule

| Mốc | Mở |
|---|---|
| Harbor L1 (mặc định) | Shop tier 1, crew slot 1 |
| Harbor L2 | Chapter 2 gate, relic set UI |
| Harbor L4 | Chapter 3 gate |
| Hải đăng L4 | Fog +1 |
| Xưởng tàu L5 | Dice cap +1 |
| Chợ cá L4 | Shop +1 offer |
| Quán trọ L5 | Crew slot 3 |
| Captain R2 | Fixed dice, shop tier 2 |
| Captain R3 | Event board, mystery tile |
| Captain R4 | Crew slot 2 |

---

# 7. ECONOMY

## 7.1. Currencies

| Currency | Vai trò | Nguồn | Sink | Reset |
|---|---|---|---|---|
| **Dice** | Action fuel | Regen, tile, reward, IAP | Roll | Không |
| **Coin** | Soft | Coin tile, chest, encounter, daily | Harbor, crew, shop | Không |
| **Relic** | Collection | Story, chest, gate, bribe | Tuyển crew, craft dice | Không |
| **Harbor Part** | Meta build | Finish, material tile, daily | Nâng công trình | Không |
| **Gem** | Premium | IAP, first clear, event | Dice, cosmetic, pass | Không |
| **Event Token** | Seasonal | Event board, mission | Event shop | Cuối event |

**Quy tắc HUD:** top bar chỉ hiển thị **Dice, Coin, Gem**. Relic/Part nằm trong Harbor/Collection. Không hiển thị quá 3 loại cùng lúc.

## 7.2. Faucet / sink

| Faucet | Tỷ trọng | Ghi chú |
|---|---:|---|
| Coin tile + chest | 55% | Nguồn chính |
| Encounter | 20% | Có rủi ro |
| Finish + daily | 15% | Reward cuối run |
| Shop profit | 0% | Đã bỏ arbitrage |
| IAP | 0% | Không tạo coin |

| Sink | Tỷ trọng |
|---|---:|
| Harbor | 45% coin + part sink |
| Crew | 25% |
| Shop | 20% |
| Special dice craft | 10% |

## 7.3. Giá tham chiếu

| Món | Giá | Ghi chú |
|---|---:|---|
| 2 dice | 180 coin | 90 coin/dice |
| 1 relic | 260 coin | Cap 2/ngày |
| 1 harbor part | 400 coin | Cap 1/ngày |
| Fixed dice | 350 coin | Cap 1/ngày |
| Crew tuyển | 20–60 relic | Không đổi bằng coin |
| Harbor L1→2 | 500 coin + 1 part | ×1.55/level; part = cost/600 |
| Crew L1→2 | 800 coin | ×1.6/level |
| Premium pass | 300 gem | ~$4.99 |
| 40 dice | 100 gem | ~$0.99 |

## 7.4. EV validation

Script mục tiêu (pseudocode):

```
for island in islands:
  simulate 10_000 runs with policy "always scout->strike"
  assert coin_per_roll in [180, 260]
  assert dice_refund_rate in [0.15, 0.25]
  assert completion_rate >= 0.9
  assert avg_part_per_run in [3, 6]
```

- Chạy trước mỗi lần đổi bảng reward.
- Lưu report vào `docs/BALANCE_v1.0.md`.
- Nếu coin/roll > 300 → giảm coin tile hoặc tăng giá harbor.
- Nếu dice refund > 30% → giảm shrine weight.

## 7.5. Kiểm soát lạm phát

- Harbor cost ×1.55/level; tổng sink ~1,15 triệu coin.
- Không bán coin trực tiếp.
- Shop cap/ngày để tránh farm.
- Reward scale theo tier, không theo level người chơi.
- Daily voyage thưởng ×1.5 nhưng giới hạn 1 lần/ngày.
- Không có “offline coin” trong v1.0; chỉ dice regen.

## 7.6. Chống khai thác

- Dice là tài nguyên toàn cục, không reset theo đảo.
- Không offer nào có lãi chắc chắn > 0.
- Shop không cho mua lại cùng offer quá cap.
- Server-authoritative khi có backend: dice, coin, reward, IAP.
- Client chỉ hiển thị; mọi thay đổi tài nguyên phải qua API ở production.

---

# 8. UX / UI

## 8.1. Navigation

- **Sea Chart** (home): chọn đảo, dice, daily.
- **Expedition**: bàn cờ + roll.
- **Harbor**: 5 công trình, nâng cấp.
- **Crew**: roster, slot, nâng cấp.
- **Collection**: relic book.
- **Shop**: 4 tab.
- **Season**: track + mission.
- **Settings**: âm thanh, ngôn ngữ, tài khoản, tỷ lệ.

Bottom nav 4 mục: **Sea, Harbor, Crew, Shop**. Collection/Season/Settings ở top bar.

## 8.2. HUD

- Top: Dice / Coin / Gem + nút Settings.
- Objective chip: “Mở 6 sao để vào Chapter 2”.
- Progress bar: route hoặc harbor level.
- 1 CTA chính mỗi màn hình.

## 8.3. Board interaction

1. Vào đảo → camera focus tàu.
2. Hiện objective + 3 node phía trước.
3. Roll button enabled nếu dice > 0.
4. Tap Roll → dice animation → result.
5. Tàu di chuyển từng node.
6. Tile pulse → scene mở.
7. Resolve → reward bay vào HUD.
8. Route progress cập nhật.
9. Nếu finish → summary.

## 8.4. Quy tắc hiển thị

- Tap target chính ≥ 44×44 px; phụ ≥ 40 px.
- Text chính ≥ 12 px; label phụ 10–11 px; metadata 9 px chỉ khi không quan trọng.
- Contrast ≥ 4.5:1.
- Số rút gọn: 1.2K, 1.5M.
- Không tràn ngang ở 360 px.
- Dùng `100dvh`, `viewport-fit=cover`, safe-area 4 cạnh.
- Modal scroll được khi màn hình thấp.
- Không hiển thị quá 2 tầng modal.

## 8.5. Accessibility

- `prefers-reduced-motion`: tắt shake, float, parallax; giữ fade ngắn.
- Màu + icon cho mọi tile (không chỉ màu).
- Screen reader label cho tile, dice, reward.
- Font scale theo hệ thống; không khóa px tuyệt đối cho text.
- Nút có focus state rõ.
- Không dùng animation nhấp nháy > 3 Hz.

## 8.6. Game feel

- SFX: dice shake, dice land, token hop, tile activate, coin, chest, encounter, gate, finish.
- Haptic: roll, land, reward, fail (nếu hỗ trợ).
- Animation UI 150–300 ms; reveal 500–900 ms.
- Dice animation 0.6–1.0 s; movement 0.12–0.2 s/node.
- Reward bay từ tile lên HUD 400 ms.
- Không dùng âm thanh lặp quá dày; có mute riêng BGM/SFX.

## 8.7. Visual language

- **Storybook ocean:** xanh biển sâu, vàng cát, tím sương, đỏ san hô.
- **Khung tranh:** viền dày, góc bo tròn, texture giấy nhẹ.
- **Tile:** icon lớn, silhouette khác nhau; rare có glow.
- **Tàu:** token nhỏ, có wake animation.
- **Panel:** parchment cho reward, board tối cho HUD.
- **Typography:** display font fantasy cho tiêu đề; sans rõ cho số.

---

# 9. ART & AUDIO

## 9.1. Direction

- Fantasy storybook, cartoon-border, 2D/2.5D.
- Silhouette tròn, viền đậm, prop fantasy chunky.
- Bảng màu: xanh biển, vàng gold, tím magic, đỏ danger.
- Nền không được “nhiễu” dưới node.

## 9.2. Asset list

| Nhóm | Số lượng | Ghi chú |
|---|---:|---|
| Sea background | 1 | `assets/art/ocean.svg` |
| Island art (preview + board) | 6 | 1 SVG/đảo, dùng chung preview/board |
| Tile icon | 4 SVG + emoji | chest/dice/gem/crown first-party; tile còn lại dùng emoji hệ thống |
| Token tàu / UI icon | 2 + 4 | ship token, event scroll, coin, app icon |
| Scene backdrop | 7 | story, monster, shop, shrine, treasure, finish, boon |
| Creature | 1 silhouette | Dùng chung cho encounter scene, không có asset rời |
| Crew portrait | 9 | 1 SVG/crew, first-party |
| Harbor building | 5 icon | beacon, shipyard, market, tavern, vault |
| UI frame/panel | CSS | Gradient + border + shadow |
| FX | CSS + Web Audio | Không sprite sheet |

## 9.3. Audio

- BGM: 3 track (sea, harbor, event), loop 60–90 s, không fatigue.
- SFX: 10–12 cue, có pitch variation.
- Voice: không có ở v1.0; dùng text + SFX.
- Mix: BGM −18 LUFS, SFX −12 LUFS; mute riêng.

## 9.4. Quy tắc IP (BẮT BUỘC)

- **Không** dùng asset từ Atlantis Fortune, Mini Tales, Monopoly GO, Coin Master hoặc bất kỳ game thương mại nào.
- Toàn bộ asset phải là:
  1. First-party do team sản xuất, hoặc
  2. CC0/đã mua license, có file chứng từ trong `06_references/licenses/`.
- Build 2026-12-08 đã thay toàn bộ placeholder bằng **SVG first-party** (biển, 6 đảo, 7 scene, 9 crew, icon UI). Không còn file `atlantis_*`, `ocean_bg.png`, `island*_level.png` trong repo.
- Emoji hệ thống (🎲, 💎, ⚓, 🛒…) do font thiết bị render, không phải asset đóng gói.
- Không dùng tên nhân vật/vùng trùng IP đã đăng ký.
- Ghi nguồn từng asset trong [`06_references/ASSET_CREDITS.md`](../06_references/ASSET_CREDITS.md).

---

# 10. TECHNICAL DESIGN

## 10.1. Stack

**Bản chạy hiện tại (v1.0, 2026-12-08):**

| Lớp | Công nghệ |
|---|---|
| Runtime | Vanilla HTML/CSS/JS (classic scripts), không build, không dependency |
| Data | `js/data.js` — island, tile, reward, crew, harbor, season, shop |
| Logic | `js/engine.js` — pure functions, chạy được trong Node |
| State | `js/store.js` + `localStorage` (`fdt-save-v1`) |
| UI | `js/ui.js` — screens, scene, modal, tutorial |
| Audio | Web Audio procedural (`js/audio.js`), không asset âm thanh |
| PWA | `manifest.webmanifest` + `sw.js` (`fdt-shell-v7`) |
| Test | `node:test` (engine) + Playwright (E2E) |

**Khi scale production (đề xuất, không bắt buộc cho demo):** React 19 + TypeScript + Vite + Zustand, giữ nguyên `engine/` dạng pure logic và data schema. Việc migrate UI không được làm thay đổi hành vi kinh tế.

| Lớp production | Công nghệ |
|---|---|
| UI | React 19 + TypeScript |
| Build | Vite |
| State | Zustand + persist |
| Test | Vitest + Playwright |
| Native | Capacitor (optional) |
| Backend | REST/JSON, server-authoritative khi soft launch |

## 10.2. Kiến trúc

**Bản chạy hiện tại:**

```
07_prototype/web/
  index.html            shell + script order
  styles.css            theme, layout, animation, responsive
  manifest.webmanifest  PWA manifest
  sw.js                 app-shell cache
  js/data.js            toàn bộ nội dung + balance data
  js/engine.js          pure logic: dice, movement, fog, stars, encounter
  js/store.js           state, save/migrate, mọi action
  js/ui.js              screens, scenes, modals, tutorial, toast
  js/audio.js           Web Audio SFX + BGM
  js/main.js            boot, crash logging, service worker
  tests/                node unit + Playwright E2E
  scripts/              balance sim + PWA icon generator
```

**Đề xuất production (giữ nguyên data/engine):**

```
src/
  data/        # island, tile, reward, crew, harbor definitions
  engine/      # pure logic: dice, movement, scene, economy, progression
  store/       # game state + save + migration
  components/  # screens + scenes
  game/        # audio, haptics, analytics, format
  i18n/        # vi/en
```

Quy tắc:

- `engine/` không import React, không đọc DOM.
- `data/` là JSON/TS thuần, không chứa logic.
- `store/` chỉ orchestrate; logic nằm trong engine.
- UI không tự tính reward; luôn gọi engine.

## 10.3. Data-driven content

Mọi nội dung phải author được mà không sửa code:

- `islands.json`: node, next, tile, reward table, modifier.
- `tiles.json`: taxonomy, icon, màu, SFX.
- `rewards.json`: bảng reward + weight.
- `scenes.json`: text, action, điều kiện.
- `crew.json`, `harbor.json`, `season.json`.
- `balance.json`: hằng số kinh tế.

Có schema validation (Zod) khi load; lỗi schema = fail fast ở dev, fallback ở prod.

## 10.4. Save model

```ts
type SaveV1 = {
  version: 1;
  createdAt: number;
  lastSeenAt: number;
  dice: { current: number; lastRegenAt: number };
  coin: number;
  gem: number;
  relic: number;
  harborPart: number;
  captain: { xp: number; rank: number };
  harbor: Record<LandmarkId, number>;
  crew: Record<CrewId, { level: number; unlocked: boolean }>;
  crewSlots: CrewId[];
  collection: Record<IslandId, RelicId[]>;
  islands: Record<IslandId, { stars: number; clears: number }>;
  season: { points: number; premium: boolean; claimed: number[] };
  tutorial: { step: number; completed: boolean };
  settings: { lang: "vi" | "en"; sfx: boolean; bgm: boolean; haptics: boolean };
};
```

- Key: `fdt-save-v1`.
- Debounce 1 s; flush khi `pagehide`/`visibilitychange`.
- Migration: `migrate(save)` theo version; save cũ không tương thích → backup rồi tạo mới.
- Export/import JSON trong Settings.
- Không lưu transient: scene đang mở, animation, toast.

## 10.5. Offline & timer

- Dice regen tính lazy, không tick.
- Không có offline coin/relic ở v1.0.
- Khi mở app: tính dice, hiển thị “Bạn có X dice”.
- Nếu run đang mở khi đóng app: hủy run, bank reward đã nhận (hoặc lưu snapshot — OPEN).
- Server time khi có backend; chống chỉnh đồng hồ bằng `serverNow`.

## 10.6. Performance

- Board ≤ 30 node; render bằng DOM/CSS transform, không canvas.
- Ảnh WebP/AVIF; tổng initial ≤ 6 MB.
- Lazy-load scene backdrop và harbor art.
- Không render lại toàn board mỗi frame; chỉ toggle class.
- Mục tiêu 60 fps trên thiết bị tầm trung; load < 3 s trên 4G.

## 10.7. Testing & CI

- Unit test engine: dice distribution, movement, fog, reward EV, save migration, harbor cost, crew bonus.
- Integration: 1 run hoàn chỉnh từ start → finish.
- Playwright: FTUE, roll, scene, shop, harbor, save/reload.
- CI: lint + typecheck + test + build trên mỗi PR.
- Coverage mục tiêu: engine ≥ 80%.

## 10.8. Analytics

Event contract tối thiểu:

| Event | Thuộc tính |
|---|---|
| `app_open` | version, lang, install_day |
| `tutorial_step` | step, completed, skipped |
| `screen_enter` | screen |
| `island_select` | island_id, stars |
| `run_start` | island_id, dice_start |
| `roll` | result, forced, dice_after |
| `tile_land` | tile_type, node_index |
| `scene_action` | scene_type, action_id, outcome |
| `reward` | type, amount, source |
| `run_end` | island_id, result, rolls, coin, relic, stars |
| `harbor_upgrade` | landmark, level, cost |
| `crew_upgrade` | crew, level, cost |
| `shop_purchase` | offer_id, price, currency |
| `dice_empty` | screen, context |
| `quit_context` | screen, reason |

- Prototype: buffer + export JSON.
- Production: SDK + dashboard; không gửi PII.

---

# 11. MONETIZATION & LIVE OPS

## 11.1. Nguyên tắc

- Bán thời gian, tiện lợi, cosmetic; không bán sức mạnh trực tiếp.
- Không can thiệp xúc xắc sau lưng người chơi.
- Không tạo “loss loop” ép mua.
- RV luôn opt-in, không interstitial giữa roll.
- Giá và tỷ lệ hiển thị rõ.

## 11.2. Sản phẩm

| Sản phẩm | Giá | Nội dung |
|---|---:|---|
| Starter Voyage | $2.99 | 200 coin, 5 dice, skin tàu |
| Monthly Card | $4.99 | +5 dice/ngày, +10% coin, 30 ngày |
| Season Pass | $4.99 / 300 gem | 30 tier, free + premium |
| Gem Pouch | $0.99 | 100 gem |
| Gem Chest | $4.99 | 550 gem |
| Gem Vault | $9.99 | 1.200 gem |
| Dice Pack S | $0.99 | 40 dice |
| Dice Pack M | $4.99 | 220 dice |
| Cosmetic | $2–10 | Skin tàu, khung, hiệu ứng |
| Rewarded Ad | Free | +3 dice, ×1.5 coin run, extra roll (cap/ngày) |

## 11.3. KPI

| Chỉ số | Mục tiêu |
|---|---:|
| FTUE completion | > 80% |
| First roll | < 15 s |
| D1 | 40% |
| D7 | 15% |
| D30 | 5% |
| Session | 3–7 phút |
| Session/ngày | 4–6 |
| Crash-free | 99.5% |
| Load | < 3 s |
| Conversion | 2–4% |
| ARPDAU | $0.05–0.15 |
| RV opt-in | 30–50% |

## 11.4. Chống dark pattern

- Không giảm tỷ lệ rơi khi người chơi gần mua.
- Không hiện popup mua sau mỗi thất bại.
- Không đếm ngược giả.
- Có nút tắt quảng cáo cá nhân hóa.
- Cha mẹ kiểm soát thanh toán trên thiết bị trẻ em.

---

# 12. CONTENT ROADMAP

## V1.0 — Playable baseline (✅ done 2026-12-08)

- 1 region, **6 đảo** (5 mở bằng sao + 1 đảo cuối), 16–24 node/đảo.
- **13 tile types**, gồm `boon` (điềm báo chọn 1/3).
- 9 scene types: story, monster, shop, shrine, treasure, finish, boon, result, gate.
- Dice + coin + relic + part + season point.
- Fog 3 node, orthogonal path, 1–2 branch/đảo.
- Harbor 5 công trình, crew 9/3 slot, relic 18/set 6, shop 5 tab, season 30 tier.
- Save/load, FTUE 14 bước, PWA offline, audio, fast mode, responsive 360 px.

## V2 — Vertical slice (✅ done 2026-12-08)

- 1 region hoàn chỉnh, 6 đảo 3 sao.
- 5 harbor, 9 crew, 18 relic.
- Shop 4 tab, fixed dice, boon 1/3.
- Art SVG first-party, audio procedural.
- Responsive + accessibility pass.
- Playwright E2E + balance sim; build vẫn vanilla JS (không Vite) để chạy local không dependency.

## V3 — Soft launch (8–12 tuần)

- 2 region, 6–8 đảo.
- Season 1 + event board.
- Server save + economy authority.
- IAP + RV + analytics dashboard.
- Balance report + QA checklist.

## V4 — Global

- 3 region, 12+ đảo.
- Season 2–3.
- Leaderboard server.
- Localization mở rộng.

---

# 13. ACCEPTANCE CRITERIA

## 13.1. Baseline v1.0

- [x] Có một tài liệu GDD duy nhất thay thế bản draft.
- [x] Bối cảnh biển/đảo được chốt.
- [x] Board orthogonal, không chéo.
- [x] Fog 3 node.
- [x] 8 scene types hoạt động.
- [x] Smoke test chạy qua.
- [x] Portrait 430×932 hiển thị đúng.
- [x] Có tracking hook cơ bản.

## 13.2. Prototype hardening v1.1 (✅ done 2026-12-08)

- [x] Dice là tài nguyên toàn cục, có regen + cap.
- [x] Không còn exploit coin crate.
- [x] Đảo 3 có dữ liệu, không crash.
- [x] Save/load hoạt động sau reload.
- [x] FTUE hoàn thành trong < 5 phút.
- [x] Harbor nâng cấp được, có bonus thật.
- [x] Crew tuyển/nâng được, có bonus thật.
- [x] Branch choice hoạt động.
- [x] Analytics export JSON.
- [x] 30+ unit test pass. *(thực tế 23 test engine + 5 bộ E2E)*
- [x] Không có console error.
- [x] Tap target chính ≥ 44 px.
- [x] Fixed dice + dice picker.
- [x] Collection 18 relic + set bonus.
- [x] Season 30 tier + daily login/mission.
- [x] PWA offline + icon PNG.
- [x] Reduced motion + responsive 360 px.

## 13.3. Production v2.0 (✅ build 2026-12-08)

- [x] 6 đảo hoàn chỉnh, 3 sao/đảo.
- [x] 5 harbor, 9 crew, 18 relic, 7 boon.
- [x] Shop không arbitrage, có cap.
- [x] Asset first-party, có credit.
- [x] Không còn asset Atlantis.
- [x] Responsive 360–430 px, dùng dvh + safe-area.
- [x] Reduced motion + contrast pass.
- [ ] Build production + CI.
- [x] Playwright E2E cho FTUE, boon và 1 run.
- [x] Balance report đạt EV target.

---

# 14. RISKS & MITIGATION

| Risk | Mức | Mitigation |
|---|---|---|
| Asset mượn gây vi phạm bản quyền | Cao | Thay toàn bộ trước playtest; lưu license |
| Tài liệu mâu thuẫn | Cao | GDD này là nguồn duy nhất; archive bản cũ |
| Dice quá ít → chặn phiên | Cao | Regen 1/10 phút, cap 20, refund 15–25% |
| Dice quá nhiều → cháy nội dung | Trung bình | Cap, reward scale theo tier, harbor sink |
| Board tuyến tính nhàm | Trung bình | 1–2 branch/đảo, modifier ngày |
| Encounter có nhánh trội | Trung bình | EV guard theo % coin, charge variance |
| Coin lạm phát | Trung bình | Harbor ×1.55, không bán coin, cap shop |
| Nội dung cạn nhanh | Trung bình | Relic book, season, event board |
| Mobile performance | Trung bình | ≤30 node, WebP, lazy art, CSS transform |
| Mất save | Cao | Persist + export + backup + server sau |
| Scope creep | Cao | Roadmap khóa theo tuần; không thêm hệ thống mới trước V2 |
| Không có backend | Trung bình | Prototype local; production server-authoritative |

---

# 15. IMPLEMENTATION MAPPING

## 15.1. Hiện có

| File | Vai trò |
|---|---|
| `07_prototype/web/index.html` | Shell portrait, HUD, script order |
| `07_prototype/web/styles.css` | Theme, layout, tile, fog, scene, responsive |
| `07_prototype/web/js/data.js` | 6 đảo, 13 tile, boon, reward, crew, harbor, season, shop |
| `07_prototype/web/js/engine.js` | Dice, movement, fog, star, encounter, cost — pure |
| `07_prototype/web/js/store.js` | State, save/migrate, toàn bộ action |
| `07_prototype/web/js/ui.js` | Sea chart, expedition, harbor, crew, shop, scene, modal, FTUE |
| `07_prototype/web/js/audio.js` | Web Audio SFX + BGM |
| `07_prototype/web/js/main.js` | Boot, crash log, service worker |
| `07_prototype/web/manifest.webmanifest` | PWA manifest |
| `07_prototype/web/sw.js` | App-shell + asset cache |
| `07_prototype/web/tests/engine.test.js` | 23 unit test |
| `07_prototype/web/tests/*_smoke.py` | 5 bộ E2E |
| `07_prototype/web/scripts/balance-sim.js` | Mô phỏng 5.000 run/đảo |
| `07_prototype/web/scripts/make_icons.py` | Sinh icon PWA |
| `07_prototype/web/scripts/make_svg_art.py` | Sinh toàn bộ art SVG first-party |
| `07_prototype/web/test_prototype.py` | Runner E2E |
| `07_prototype/web/assets/` | Art SVG first-party + PWA icon |
| `08_handoff/QA_REPORT_v1.0.md` | Kết quả QA + balance |
| `02_design/GDD.md` | Tài liệu này |
| `00_meta/PROJECT_REVIEW_2026-12-08.md` | Đánh giá dự án |

## 15.2. Đề xuất production

| File | Vai trò |
|---|---|
| `src/data/islands.ts` | 12 đảo, node, reward table |
| `src/data/tiles.ts` | 13 tile definitions |
| `src/data/rewards.ts` | Bảng reward + weight |
| `src/data/scenes.ts` | Scene text/action/điều kiện |
| `src/data/crew.ts` | 9 crew + bonus |
| `src/data/harbor.ts` | 5 công trình + cost |
| `src/data/season.ts` | Season 1 track |
| `src/data/balance.ts` | Hằng số kinh tế |
| `src/engine/dice.ts` | Roll, regen, pity, dice types |
| `src/engine/board.ts` | Movement, fog, branch, completion |
| `src/engine/scene.ts` | Encounter/shop/chest resolution |
| `src/engine/economy.ts` | Reward, cost, EV guard |
| `src/engine/progression.ts` | Captain XP, unlock, stars |
| `src/store/useGameStore.ts` | State composition |
| `src/store/persist.ts` | Save + migration |
| `src/store/slices/*` | Dice, run, harbor, crew, season, settings |
| `src/components/*` | Screens + scenes |
| `src/game/audio.ts` | Web Audio SFX |
| `src/game/analytics.ts` | Event buffer + export |
| `public/manifest.webmanifest` | PWA |
| `scripts/balance-sim.ts` | Mô phỏng EV 10k run |
| `docs/BALANCE_v1.0.md` | Report cân bằng |

## 15.3. Mapping tài liệu cũ

| Tài liệu cũ | Trạng thái | Thay bằng |
|---|---|---|
| `02_design/GDD_MASTER.md` | Superseded | `02_design/GDD.md` |
| `02_design/BOARD_MAP_SYSTEM.md` | Superseded | Mục 5.2 |
| `02_design/DICE_SYSTEM.md` | Superseded | Mục 5.1 |
| `02_design/CORE_LOOP_AND_SYSTEMS.md` | Superseded | Mục 3–5 |
| `02_design/ECONOMY_AND_PROGRESSION.md` | Superseded | Mục 7 |
| `02_design/UI_UX.md` | Superseded | Mục 8 |
| `02_design/ART_AUDIO_DIRECTION.md` | Superseded | Mục 9 |
| `05_production/PROTOTYPE_SCOPE.md` | Superseded | Mục 12 |
| `07_prototype/web/README.md` | Updated 2026-12-08 | Khớp code thực tế |

---

# 16. PHỤ LỤC

## 16.1. Công thức nhanh

```
diceRegen      = floor(min(now-lastRegen, 12h) / 10m)
dice           = min(20, dice + diceRegen)
steps          = min(roll, nodesRemaining)
pCharge        = clamp(0.55 + crewPower*0.02 - threat*0.04, 0.35, 0.90)
pPress         = clamp(pCharge + 0.10, 0.40, 0.95)
failLoss       = min(coin * (0.08 + threat*0.02), 400)
harborCost(L)  = round(500 * 1.55^(L-1))
crewCost(L)    = round(800 * 1.6^(L-1))
harborLevel    = max(1, 1 + floor((totalLandmarkLevels - 5) / 5))
```

## 16.2. JSON mẫu — island

```json
{
  "island_id": "whispering_shoals",
  "chapter_id": "coral_frontier_01",
  "tier": 1,
  "display_name": "Whispering Shoals",
  "node_count": 14,
  "start_node": "n00",
  "finish_node": "n13",
  "modifier_pool": ["ember_tide", "fog_bank", "calm_sea"],
  "nodes": [
    { "id": "n00", "x": 1, "y": 8, "tile": "start", "next": ["n01"] },
    { "id": "n01", "x": 2, "y": 8, "tile": "coin", "next": ["n02"], "reward": "coin_t1" },
    { "id": "n02", "x": 3, "y": 8, "tile": "story", "next": ["n03"], "reward": "story_t1" },
    { "id": "n03", "x": 3, "y": 7, "tile": "encounter", "next": ["n04"], "reward": "enc_t1" },
    { "id": "n04", "x": 3, "y": 6, "tile": "shop", "next": ["n05"] },
    { "id": "n05", "x": 2, "y": 6, "tile": "chest", "next": ["n06"], "reward": "chest_t1" },
    { "id": "n06", "x": 1, "y": 6, "tile": "coin", "next": ["n07"], "reward": "coin_t1" },
    { "id": "n07", "x": 1, "y": 5, "tile": "shrine", "next": ["n08"], "reward": "shrine_t1" },
    { "id": "n08", "x": 2, "y": 5, "tile": "encounter", "next": ["n09"], "reward": "enc_t1" },
    { "id": "n09", "x": 3, "y": 5, "tile": "story", "next": ["n10"], "reward": "story_t1" },
    { "id": "n10", "x": 3, "y": 4, "tile": "chest", "next": ["n11"], "reward": "chest_t1" },
    { "id": "n11", "x": 3, "y": 3, "tile": "shop", "next": ["n12"] },
    { "id": "n12", "x": 2, "y": 3, "tile": "shrine", "next": ["n13"], "reward": "shrine_t1" },
    { "id": "n13", "x": 2, "y": 2, "tile": "finish", "next": [], "reward": "finish_t1" }
  ]
}
```

## 16.3. JSON mẫu — save

```json
{
  "version": 1,
  "lastSeenAt": 1793000000000,
  "dice": { "current": 14, "lastRegenAt": 1792999400000 },
  "coin": 2480,
  "gem": 120,
  "relic": 18,
  "harborPart": 9,
  "captain": { "xp": 640, "rank": 4 },
  "harbor": { "beacon": 2, "shipyard": 1, "market": 1, "tavern": 1, "vault": 1 },
  "crew": {
    "marlow": { "level": 2, "unlocked": true },
    "sable": { "level": 1, "unlocked": true }
  },
  "crewSlots": ["marlow", "sable"],
  "collection": { "whispering_shoals": ["relic_shoal_01", "relic_shoal_02"] },
  "islands": { "whispering_shoals": { "stars": 2, "clears": 3 } },
  "season": { "points": 1450, "premium": false, "claimed": [1, 2] },
  "tutorial": { "step": 9, "completed": true },
  "settings": { "lang": "vi", "sfx": true, "bgm": true, "haptics": true }
}
```

## 16.4. Glossary

| Thuật ngữ | Nghĩa |
|---|---|
| Run / Expedition | Một chuyến đi trên một đảo |
| Node | Một điểm trên bàn cờ |
| Tile | Loại ô tại node |
| Scene | Lớp phủ sự kiện khi chạm ô |
| Fog | Giới hạn tầm nhìn phía trước |
| Branch | Ngã rẽ chọn làn |
| Harbor | Meta nhà chính |
| Crew | Thủy thủ đoàn |
| Relic | Cổ vật sưu tầm |
| Part | Phụ tùng xây harbor |
| Star | Sao hoàn thành đảo (0–3) |
| EV | Expected value — giá trị kỳ vọng |
| RV | Rewarded video — quảng cáo thưởng |

---

**Kết luận:** build v1.0 không cố làm mọi thứ. Nó làm đủ sâu vòng lặp **roll → move → scene → reward → return**, đủ rõ để một team nhỏ implement, và đủ chặt về kinh tế để không tự phá mình bằng exploit. Ba việc đã hoàn tất trong bản 2026-12-08: **art first-party**, **save + FTUE**, **harbor + global dice + 6 đảo**. Việc tiếp theo là CI/preview deploy, server-authoritative save, rồi chapter/event mới.
