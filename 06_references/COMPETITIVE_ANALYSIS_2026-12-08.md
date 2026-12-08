---
doc_id: competitive_analysis_2026_12_08
version: 1.0.0
status: active
owner: product_strategy
last_updated: 2026-12-08
---

# ĐÁNH GIÁ LẠI SẢN PHẨM & PHÂN TÍCH CẠNH TRANH

> **Sản phẩm:** Tidebound Fortune — Fantasy Dice Tales  
> **Build:** v1.0 playable (2026-12-08)  
> **Đối thủ so sánh:** Heroll: Dice Roguelike, Rollite: Dice Adventure, Dice Legends (package `com.seikami.royale.defense`)  
> **Nguồn:** Google Play, App Store, AppBrain, APKMirror, screenshot công khai, review người chơi.  
> **Phương pháp:** phân tích dữ liệu công khai + quan sát UI/UX + teardown metadata APK (manifest/SDK/DEX string), **không** copy asset/code.

---

## 1. TÓM TẮT ĐIỀU HÀNH

Sau khi so với 3 sản phẩm bạn nêu, bức tranh khá rõ:

- **Heroll** là đối thủ mạnh nhất về chiều sâu run + meta + nội dung. Đây là “board roguelike” đúng nghĩa, rating cao (App Store ~4.6, 81K+ rating), art pixel có bản sắc, gear/pet/mount/village, endless loops.
- **Rollite** là đối thủ gần nhất về **hình thức** (board + dice + art cartoon dễ thương + auto combat), nhưng mới soft-launch: ~1.6K download, 37 rating, 4.4, nội dung còn mỏng.
- **Dice Legends** thực chất là **dice tower-defense**, không phải board traversal. Nó mạnh về live ops/hero collection nhưng review phàn nàn nặng về ads/pay-to-win/balance. Đây là bài học về monetization, không phải đối thủ trực diện.

**Tidebound hiện tại:**
- Hơn đối thủ ở **UX mobile, độ rõ ràng, session 3–7 phút, save/offline/PWA, test tự động, monetization có đạo đức**.
- Sau P0 (2026-12-08) đã có **art SVG first-party, combat juice, fast mode, boon 1/3, 6 đảo**; gap còn lại là **độ sâu build, content dài hạn, live ops**.
- **Điểm demo: 9.4/10. Điểm sẵn sàng thị trường: ~7.6/10. Tiềm năng niche: 8.5/10.**

**Kết luận chiến lược:** Đừng cố đánh trực diện Heroll ở độ sâu roguelike, cũng đừng đua Rollite ở combat spectacle. Định vị Tidebound là **“cozy dice voyage + harbor rebuilding”** — bàn cờ phiêu lưu dễ đọc, mỗi run 3–7 phút, xây bến cảng, sưu tầm, không ép ads/pay-to-win. Đó là khoảng trống thị trường và cũng là thế mạnh sẵn có của build.

---

## 2. PHƯƠNG PHÁP & GIỚI HẠN

### 2.1. Đã làm

- Đọc store listing, mô tả, rating, review, screenshot công khai của 3 game.
- Đối chiếu 12 chiều: hook, core loop, meta, content, combat/juice, art, UI, session, monetization, live ops, tech, differentiation.
- Xem trực tiếp screenshot store để đánh giá bố cục, mật độ UI, ngôn ngữ hình ảnh.
- So với build Tidebound v1.0 và kết quả test/balance hiện có.

### 2.2. Đã làm thêm: teardown APK

Sau khi so sánh store/review, tôi đã tải bản mới nhất từ APKPure và teardown **không copy asset/code**:

- Heroll **2.0.3** (50.5 MB APK)
- Rollite **1.1.7** (82.9 MB APK)
- Dice Legends **2.6.0** (173.6 MB XAPK)

Kết quả chi tiết: [`APK_TEARDOWN_2026-12-08.md`](APK_TEARDOWN_2026-12-08.md).

Điểm đáng chú ý:

- Cả 3 dùng Unity; Heroll/Dice Legends có mediation stack rất nặng (ironSource, Pangle, AppLovin, Vungle, Fyber, InMobi…), Rollite chỉ AdMob + AppsFlyer.
- Dice Legends có 101 activity, 26 permission, 10 DEX; review ads/pay-to-win khớp với cấu trúc SDK.
- Rollite đặt minSdk 32 (Android 12L+) → giảm reach.
- Tidebound không có SDK bên thứ ba, không permission, PWA offline, ~0.35 MB asset load — lợi thế phân phối thật.

> Nguyên tắc: APK chỉ lưu tạm ngoài repo; không trích asset/code; báo cáo chỉ ở mức manifest/SDK/metadata.

> Lưu ý: package `com.seikami.royale.defense` hiển thị tên **Dice Legends** trên Google Play, dù mô tả tiếng Việt gọi là “Royale Defense”. Đây là game tower-defense, không phải board game.

---

## 3. CHÂN DUNG ĐỐI THỦ

### 3.1. Heroll: Dice Roguelike — 111%

| Hạng mục | Dữ liệu công khai |
|---|---|
| Thể loại | Board roguelike action RPG |
| Rating | App Store ~4.6 (81K+ rating); một tracker ghi 4.8/11.5K |
| Quy mô | 111% (Hàn Quốc), portfolio lớn; APK ~196 MB (v1.7.2), 76 ngôn ngữ |
| Monetization | F2P + IAP, có randomized items; khả năng có ads |
| Cập nhật | 2025–2026, có event raid/pet season |
| Art | Pixel art, fantasy tối, nhân vật nhỏ, nhiều icon |

**Core loop:** roll 2 dice → di chuyển trên board → tile event/combat → nhận gear → mỗi 10 vòng gặp boss → chết thì mất run, quay lại meta village/gear/pet.

**Điểm mạnh:**
- Hook cực rõ: “một roll đổi tất cả”.
- Build depth: gear, synergy, pet, mount, blessing.
- Meta dài: village rebuild, equipment, pet collection, endless loops.
- Content cadence + event.
- Rating cao, cộng đồng lớn.

**Điểm yếu (từ review):**
- Animation chậm/lặp, không có speed/skip → một review nói “không thể 5 sao vì animation”.
- Late-game balance nghiêng về “perfect run”; luck có thể phá run.
- UI/icon nhỏ, khó đọc trên mobile.
- Art “budget” so với mặt bằng casual.

**Bài học cho Tidebound:** gear/build synergy + boss milestone + pet/companion + endless loop sau khi hết chapter. Nhưng **đừng** copy độ phức tạp UI và animation chậm.

---

### 3.2. Rollite: Dice Adventure — FoxLab Global

| Hạng mục | Dữ liệu công khai |
|---|---|
| Thể loại | Action-roguelite board + auto combat |
| Rating | 4.40 / 37 rating |
| Quy mô | ~1.6K download, 170 download/30 ngày; APK 106.9 MB |
| Thời điểm | Ra mắt 12/2025, update 02/2026; chưa rank |
| Monetization | Free, contains ads; IAP chưa rõ |
| Art | Cartoon cute, màu pastel, nhân vật chibi, board dạng vòng |

**Core loop:** roll dice → di chuyển trên board vòng → nhận card/upgrade/equipment → auto combat theo wave → boss → “Angel’s Blessing or Devil’s Deal?” choice.

**Điểm mạnh:**
- Art/UX đẹp, dễ thương, khác biệt rõ với Heroll.
- Board vòng + dice ở giữa rất dễ đọc.
- Auto combat giảm friction; wave/boss tạo nhịp.
- Card/equipment reveal và lựa chọn angel/devil tạo “moment”.
- Session ngắn, phù hợp mobile.

**Điểm yếu:**
- Quá mới, ít người chơi, ít review → chưa chứng minh retention.
- Nội dung/meta còn mỏng; chưa thấy collection sâu.
- Ads; chưa rõ chiều sâu kinh tế.
- Board vòng lặp lại có thể nhàm nếu thiếu biến thể.

**Bài học cho Tidebound:** board phải đẹp và có “moment”; thêm **1-of-3 boon choice** sau encounter/checkpoint; boss/elite moment; angel/devil-style moral choice (ví dụ: cứu thủy thủ vs cướp hàng). Auto combat không cần copy, nhưng **combat spectacle** thì cần học.

---

### 3.3. Dice Legends — Seikami

| Hạng mục | Dữ liệu công khai |
|---|---|
| Thể loại | Dice tower-defense / hero defense |
| Rating | Play 4.6 / ~716 review; AppBrain 4.15 / 650 review |
| Quy mô | Play 10K+; AppBrain ước ~27K; 7+ |
| Monetization | Ads + IAP; daily login, battle pass, hero shards |
| Cập nhật | 06/2026 |
| Art | Cartoon dark/purple, hiệu ứng kỹ năng, damage number dày |

**Core loop:** chọn 3 hero → roll dice để kích hoạt basic/power/ultimate → auto defend wave → chọn 1/3 upgrade → meta hero shards/level/battle pass.

**Điểm mạnh:**
- RNG dice + auto combat dễ hiểu, nhịp nhanh.
- Hero collection 50+, shard/evolve, battle pass, event, daily.
- Hình ảnh kỹ năng bắt mắt, damage number tạo dopamine.
- Live ops tương đối đầy đủ.

**Điểm yếu (từ review):**
- “Ads everywhere”, “nothing but incentives to spend money”.
- Pay-to-win/nerf hero, balance tệ; review 1 sao vì giảm sức mạnh unit đã mua.
- Reward inconsistency, progression chậm.
- Không phải board game; khác category với Tidebound.

**Bài học cho Tidebound:** **tránh** ads dày, loot box, nerf thứ người chơi đã mua. Học cách làm battle pass/daily/event, nhưng giữ monetization “mua thời gian/cosmetic”, không bán sức mạnh.

---

## 4. SO SÁNH TRỰC TIẾP

### 4.1. Ma trận điểm (1–5)

| Tiêu chí | Heroll | Rollite | Dice Legends | Tidebound |
|---|---:|---:|---:|---:|
| Hook trong 1 câu | 5 | 4 | 4 | 4 |
| Độ sâu một run | 5 | 4 | 3 | 4 |
| Meta / collection | 5 | 3 | 4 | 4 |
| Lượng nội dung | 5 | 2 | 4 | 2 |
| Combat / juice | 4 | 5 | 4 | 2 |
| Bản sắc art | 4 | 5 | 3 | 2 |
| UI mobile / readability | 3 | 4 | 3 | 5 |
| Session 3–7 phút | 3 | 4 | 4 | 5 |
| Monetization ethics | 3 | 3 | 1 | 4 |
| Live ops | 4 | 2 | 5 | 2 |
| Tech polish (save/offline/test) | 4 | 3 | 3 | 5 |
| Khác biệt | 4 | 4 | 3 | 4 |

### 4.2. Đọc nhanh

- **Heroll** thắng ở chiều sâu và nội dung; yếu ở UX/animation.
- **Rollite** thắng ở art/juice; yếu ở quy mô/nội dung.
- **Dice Legends** thắng ở live ops; thua nặng ở monetization sentiment.
- **Tidebound** thắng ở UX/session/tech/ethics; thua ở art/juice/content/live ops.

### 4.3. Điểm mạnh của Tidebound nên giữ

1. **Đọc được trong 3 giây:** 1 CTA, 3 tài nguyên, board rõ, chữ/số rõ.
2. **Session có điểm kết thúc:** 3–7 phút/đảo, không kéo dài vô tận.
3. **Route agency:** fog + branch + fixed dice; Heroll/Rollite thiên về random/auto.
4. **Save/offline/PWA/test:** hiếm prototype nào có; là lợi thế vận hành.
5. **Monetization không ép:** không ads, không loot box; dễ xây niềm tin.
6. **Meta “xây nhà”:** harbor/crew/relic dễ hiểu hơn gear labyrinth của Heroll.

### 4.4. Điểm yếu cần đóng

| Khoảng cách | Đối thủ dẫn | Cách đóng |
|---|---|---|
| Art identity | Rollite, Heroll | Đã thay bằng SVG first-party; cần polish harbor/creature cho store screenshot |
| Combat/juice | Rollite, Dice Legends | Đã có hit flash/shake/reward burst/fast mode; cần boss intro |
| Nội dung | Heroll, Dice Legends | Đã có 6 đảo/9 crew/18 relic; cần event board + 12 crew |
| Build depth | Heroll | Crew synergy set, relic set effect, ship module |
| Live ops | Dice Legends | Weekly voyage/event, season 2, leaderboard |
| Monetization proof | Cả 3 | Telemetry + soft launch; bán dice/pass/cosmetic |

---

## 5. INSIGHT TỪ REVIEW NGƯỜI CHƠI

### 5.1. Heroll

- “Animation quá chậm, không có skip → không thể 5 sao.”
- “Late-game balance nghiêng về perfect run.”
- “Icon nhỏ, UI cần pass lại.”
- Khen: nhạc, core mechanic, build, pet.

**Hàm ý:** Tidebound nên có **speed/skip animation**, **UI chữ lớn**, và **tránh phụ thuộc perfect run**. Hiện tại đã có reduced motion; cần thêm “Tua nhanh scene” trong Settings.

### 5.2. Rollite

- Quá ít review để kết luận retention.
- Điểm mạnh được nhìn thấy: art, board vòng, auto combat, boss.

**Hàm ý:** đây là chuẩn “polish” mà Tidebound phải đạt trước khi so sánh. Art hiện tại là rào cản lớn nhất.

### 5.3. Dice Legends

- “Ads everywhere.”
- “Pay-to-win; nerf hero đã mua.”
- “Reward/balance không nhất quán.”
- Khen: visuals, mechanic, auto combat.

**Hàm ý:** Tidebound có thể định vị **“no forced ads, no pay-to-win”** như một USP. Đừng học monetization của họ; học cách làm event/battle pass nhưng bán **thời gian/cosmetic**.

---

## 6. ĐỊNH VỊ ĐỀ XUẤT

### 6.1. Positioning statement

> **Tidebound Fortune** là bàn cờ phiêu lưu biển nhẹ nhàng cho người chơi 25–45 thích board game, sưu tầm và xây dựng thế giới — mỗi run 3–7 phút, mỗi cú gieo có chủ đích, mỗi chuyến đi để lại dấu vết lên bến cảng. Không ads ép, không pay-to-win, không nghiền nát người chơi bằng grind.

### 6.2. Không nên làm

- Không thành “Heroll mini” (roguelike build sâu, gear labyrinth).
- Không thành “Rollite mini” (auto combat spectacle).
- Không thành “Dice Legends mini” (hero TD + ads).
- Không thêm PvP/guild khi core content còn 6 đảo.

### 6.3. Nên làm

- **Cozy exploration + harbor rebuilding** là lõi.
- **Collection**: crew, relic, ship skin, harbor landmark.
- **Weekly voyage**: đảo xoay tua, modifier, leaderboard nhẹ.
- **Moment**: boss/elite, chest reveal, harbor upgrade visual.
- **Ethical monetization**: dice pack, season pass, cosmetic, no ads.

---

## 7. LỘ TRÌNH ĐỂ ĐẠT 10/10

### 7.1. Định nghĩa 10/10

10/10 không phải một mốc code. Nó là 4 mốc:

| Mốc | Điểm | Điều kiện |
|---|---:|---|
| Demo chơi được | 9.4 | Đã đạt |
| Vertical slice | 9.2 | Đã đạt: art identity + juice + 6 đảo + boon |
| Soft launch | 8.5 | Server save + live ops + monetization thật |
| Global | 9.0 | Content cadence + UA + localization |

### 7.2. P0 — ✅ delivered 2026-12-08

| Việc | Impact | Effort | Kết quả |
|---|---|---|---|
| Art pass first-party | 5/5 | L | 34 SVG: biển, 6 đảo, 7 scene, 9 crew, 11 icon; xoá placeholder |
| Combat/juice pass | 5/5 | M | Damage/reward burst, screen shake, hit flash, fast mode; vẫn choice-based |
| 6 đảo hoàn chỉnh | 5/5 | L | Thêm Sunken Archive, Ember Reef, Void Hollow; 18 relic, 9 crew |
| Speed/skip scene | 4/5 | S | Fast mode + skip animation, giữ kết quả |
| 1-of-3 boon choice | 4/5 | S | 7 boon, bỏ qua được, hiển thị trong run summary |
| Telemetry + D1/D7 | 4/5 | S | Local buffer + export; chưa có pipeline server |

### 7.3. P1 — 4–6 tuần (để lên 9.5)

| Việc | Impact | Effort |
|---|---|---|
| Weekly voyage + modifier rotation | 4/5 | M |
| Leaderboard local/server | 3/5 | M |
| Crew synergy set + relic effect | 4/5 | M |
| Harbor visual evolution | 4/5 | M |
| Season 2 + event board | 4/5 | L |
| EN localization | 4/5 | M |

### 7.4. P2 — 8–12 tuần (soft launch)

| Việc | Impact | Effort |
|---|---|---|
| Server save + receipt IAP | 5/5 | L |
| Analytics pipeline + dashboard | 4/5 | M |
| Store assets + privacy/consent | 4/5 | M |
| UA creative + soft launch | 5/5 | L |
| Content cadence 1 đảo/2 tuần | 5/5 | L |

### 7.5. Thứ tự ưu tiên tuyệt đối

1. **Content + live ops** — art/juice P0 đã xong; 6 đảo vẫn chỉ là vertical slice mở rộng.
2. **Build depth** — crew synergy, relic effect, event board để tăng replayability.
3. **Server + monetization thật** — chỉ sau khi retention ổn.
4. **Localization + UA** — mở rộng reach sau soft launch.
5. **Art polish** — harbor/creature illustration và animated FX, không chặn playtest.

---

## 8. KINH TẾ & MONETIZATION

### 8.1. Học từ đối thủ

| Đối thủ | Làm tốt | Không nên copy |
|---|---|---|
| Heroll | IAP random item, event/pet season | Loot box, luck-heavy monetization |
| Rollite | Free + ads, soft launch | Ads dày khi chưa có retention |
| Dice Legends | Battle pass, daily, hero collection | Ads + pay-to-win + nerf |

### 8.2. Đề xuất cho Tidebound

- Bán **dice pack**, **season pass**, **cosmetic** (ship/harbor/frame), **harbor blueprint skin**.
- Không bán loot box; không bán “tăng tỉ lệ thắng” trực tiếp.
- Rewarded ad opt-in: +3 dice, x2 coin run, extra roll; cap/ngày.
- Season pass 2 track; premium bằng gem hoặc tiền.
- Bundle starter $2.99; monthly card $4.99.
- Mục tiêu: conversion 2–4%, ARPDAU $0.05–0.15, không phụ thuộc ads.

### 8.3. Chỉ số cần đo trước khi tăng monetization

- D1/D7/D30.
- Rolls/session, session length, sessions/day.
- Run completion, star distribution.
- Dice empty rate, quit at gate.
- Harbor upgrade completion.
- Ad opt-in (nếu bật).
- Conversion sau 7 ngày.

---

## 9. SO SÁNH CUỐI CÙNG

### 9.1. Bảng “nếu launch hôm nay”

| Sản phẩm | Điểm demo | Điểm thị trường | Vị thế |
|---|---:|---:|---|
| Heroll | 9.3 | 9.0 | Leader board roguelike |
| Rollite | 7.5 | 6.5 | Early, art đẹp, content mỏng |
| Dice Legends | 7.0 | 6.0 | Live ops tốt, monetization xấu |
| **Tidebound** | **9.4** | **7.6** | **UX/tech tốt; art + juice đã có, còn thiếu content dài hạn/live ops** |

### 9.2. Kết luận

- **Về code và trải nghiệm demo:** Tidebound đã ở mức “10/10 trong phạm vi demo chơi được”.
- **Về cạnh tranh thị trường:** Tidebound đang là một **vertical slice mở rộng rất tốt** nhưng chưa phải sản phẩm live. Khoảng cách đến Heroll giờ chủ yếu là **content dài hạn, build depth và live ops**, không còn là art placeholder.
- **Cơ hội:** thị trường dice board đang có Heroll (hardcore) và Rollite (action cute), nhưng chưa có sản phẩm **cozy, dễ đọc, xây harbor, không ads** đủ mạnh. Đó là cửa cho Tidebound.
- **Rủi ro lớn nhất:** mở rộng content/live ops trước khi có server save, analytics pipeline và nhịp phát hành ổn định; art SVG hiện đủ tốt cho playtest nhưng cần polish cho store screenshot.

**Một câu:** *Tidebound không cần mạnh hơn Heroll; nó cần khác Heroll đủ rõ, đẹp hơn mức “prototype” và giữ được nhịp content.*

---

## 10. NGUỒN THAM KHẢO

- Heroll: Google Play (`com.percent.aos.rollinghero`), App Store, APKMirror (v1.7.2, 195.64 MB), review tracker (4.8/11.5K), review tổng hợp.
- Rollite: Google Play (`com.foxlab.dice.adventure.hero.roll`), App Store, AppBrain (1.6K download, 4.40/37, 106.9 MB), FoxLab site.
- Dice Legends: Google Play (`com.seikami.royale.defense`), AppBrain (10K+/27K ước tính, 4.15/650), store screenshot, review.
- Screenshot công khai từ Google Play CDN; chỉ dùng để quan sát UI/UX, không đưa vào repo.
- Build Tidebound: `07_prototype/web`, QA report `08_handoff/QA_REPORT_v1.0.md`.
- APK teardown: [`APK_TEARDOWN_2026-12-08.md`](APK_TEARDOWN_2026-12-08.md).

> Dữ liệu store thay đổi theo thời gian; các con số trên là snapshot tại 2026-12-08.
