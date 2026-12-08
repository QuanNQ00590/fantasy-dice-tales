---
doc_id: apk_teardown_2026_12_08
version: 1.0.0
status: active
owner: product_strategy
last_updated: 2026-12-08
---

# APK TEARDOWN — HEROLL / ROLLITE / DICE LEGENDS

> **Mục đích:** kiểm tra cấu trúc kỹ thuật, SDK, monetization và dấu hiệu nội dung để bổ sung cho phân tích store/review.  
> **Nguồn APK:** APKPure, bản mới nhất tại 2026-12-08.  
> **Phạm vi:** manifest, DEX, native libs, asset metadata, permissions.  
> **Không** copy asset/code của họ vào repo; APK chỉ lưu tạm ngoài workspace.

## 1. BẢN ĐÃ TẢI

| Game | Package | Version | Min/Target SDK | APK/XAPK |
|---|---|---|---:|---:|
| Heroll: Dice Roguelike | `com.percent.aos.rollinghero` | **2.0.3** | 24 / 35 | 50.5 MB APK |
| Rollite: Dice Adventure | `com.foxlab.dice.adventure.hero.roll` | **1.1.7** | 32 / 36 | 82.9 MB APK |
| Dice Legends | `com.seikami.royale.defense` | **2.6.0** | 24 / 35 | 173.6 MB XAPK |

> Dice Legends XAPK gồm base APK (144.8 MB) + `config.arm64_v8a.apk`.

## 2. CẤU TRÚC BUILD

| Chỉ số | Heroll 2.0.3 | Rollite 1.1.7 | Dice Legends 2.6.0 |
|---|---:|---:|---:|
| DEX files | 13 | 1 | 10 |
| Activities | 79 | 10 | 101 |
| Services | 19 | 10 | 22 |
| Providers | 12 | 3 | 11 |
| Receivers | 16 | 13 | 17 |
| Permissions | 22 | 16 | 26 |
| Uncompressed size | 98.3 MB | 95.1 MB | 160.1 MB (base) |
| Asset buckets lớn | DEX ~90 MB, `assets/bin` 8.3 MB | `assets/bin` 44.8 MB, `assets/aa` 41.4 MB | `assets/aa` 46.6 MB, `assets/bin` 26.7 MB, DEX ~65 MB |

**Đọc nhanh:**

- Cả 3 đều là **Unity**; Heroll và Dice Legends dùng IL2CPP/Addressables, Rollite cũng Addressables.
- Dice Legends có **101 activity** và 10 DEX → SDK surface rất lớn.
- Heroll có 13 DEX nhưng base APK nhỏ (50 MB) → phần lớn code SDK/Java, asset split ra ngoài.
- Rollite chỉ 1 DEX, 10 activity → gọn hơn nhiều; 95 MB chủ yếu là asset Unity.
- Rollite đặt **minSdk 32** → chỉ chạy Android 12L+, giảm reach đáng kể.

## 3. SDK / MONETIZATION

### 3.1. Tín hiệu SDK (số lần xuất hiện chuỗi, không phải số module)

| Nhóm | Heroll | Rollite | Dice Legends |
|---|---:|---:|---:|
| ironSource | **14.589** | 1 | **6.164** |
| Pangle / ByteDance | **16.236** | 0 | **6.889** |
| AppLovin | **11.597** | 6 | **4.322** |
| Unity Ads | 3.648 | 4 | 2.073 |
| Vungle | 3.074 | 0 | 2.048 |
| Digital Turbine / Fyber | 5.293 | 1 | 2.046 |
| InMobi | 4.270 | 0 | 1.509 |
| AdMob / Google Ads | 2.277 | **728** | 1.272 |
| Chartboost | 35 | 1 | 2.169 |
| Meta Audience Network | 540 | 0 | 258 |
| Firebase | **20.730** | 209 | **6.738** |
| AppsFlyer | 1.794 | **769** | 879 |
| Adjust | 136 | 32 | 644 |
| Google Play Billing | 1.392 | **563** | 524 |
| Unity IAP | 0 | 10 | 52 |
| Crashlytics | 1.124 | 2 | 487 |
| Usercentrics / consent | 435 | **337** | 420 |
| Spine | 0 | **193** | 286 |

### 3.2. Đọc nhanh monetization

- **Heroll**: mediation stack cực nặng (ironSource, Pangle, AppLovin, Fyber, InMobi, Vungle, Unity Ads, AdMob). Không chỉ “game indie”; đây là monetization công nghiệp. Có IAP hints `bundle`, `gem`, `pass`, `subscription`, `sku`, `no_ads`, `vip`.
- **Dice Legends**: stack nặng tương đương + Chartboost + nhiều DEX. IAP hints `battlepass`, `monthlycard`, `starter`, `remove_ads`, `vip`, `subscription`, `diamond`. Khớp với review phàn nàn ads/pay-to-win.
- **Rollite**: chỉ **AdMob + AppsFlyer + Firebase + Billing**; không có mediation stack. IAP hints `starterpack`, `remove_ads`, `subscription`, `tier`. Đây là monetization nhẹ/soft-launch.

### 3.3. Permissions đáng chú ý

| Permission | Heroll | Rollite | Dice Legends |
|---|:---:|:---:|:---:|
| Billing | ✅ | ✅ | ✅ |
| AD_ID / AdServices | ✅ | ✅ | ✅ |
| POST_NOTIFICATIONS | ✅ | ✅ | ✅ |
| Location | ❌ | ❌ | ✅ coarse |
| Phone state | ❌ | ❌ | ✅ |
| External storage | ❌ | ❌ | ✅ read/write |
| Boot completed | ❌ | ❌ | ✅ |
| C2D messaging | ✅ | ❌ | ✅ |
| Exact alarm | ❌ | ✅ | ❌ |

Dice Legends là bên “xin” nhiều quyền nhất; Rollite sạch nhất.

## 4. DẤU HIỆU NỘI DUNG

Từ `global-metadata.dat` (Unity) — **chỉ là số chuỗi, không phải số level/hero thực**:

| Từ khóa | Heroll | Rollite | Dice Legends |
|---|---:|---:|---:|
| Chapter | — | 275 | 14 |
| Level | — | 522 | 560 |
| Hero | — | 380 | 316 |
| Skin | — | 58 | 125 |
| Shop | — | 177 | 145 |
| Ads | — | 178 | 375 |
| IAP | — | 121 | 44 |
| Starter | — | 22 | 1 |
| Monthly | — | 0 | 29 |
| Leaderboard | — | 168 | 8 |
| Arena | — | 81 | 0 |
| Pet | — | 0 | 2 |
| Relic | — | 0 | 0 |
| Season | — | 0 | 0 |
| Guild | — | 0 | 0 |

Heroll 2.0.3 base không chứa `global-metadata.dat` đọc được (asset split/encryption), nên không có bảng này.

**Hàm ý:**

- Rollite có dấu hiệu **chapter/level/hero/skin/leaderboard/arena** — không chỉ là prototype 3 đảo; họ đã có meta rộng hơn vẻ ngoài.
- Dice Legends có **level/hero/shop/skin/ads/montly/leaderboard**; không thấy chapter/season/guild/arena trong metadata → có thể là mode TD đơn giản + meta hero.
- Heroll nội dung nằm ngoài base; store nói 12 tower + pet/mount + event.

## 5. SO VỚI TIDEBOUND

| Khía cạnh | Heroll / Rollite / Dice Legends | Tidebound |
|---|---|---|
| Engine | Unity + IL2CPP/Addressables | Vanilla web, không engine |
| Install size | 50–174 MB | ~0.35 MB asset load + code |
| SDK/ad stack | Rất nặng (Heroll/Dice Legends) | **0 SDK bên thứ ba** |
| Permissions | 16–26 | Không cần (web/PWA) |
| Monetization | Ads + IAP + pass/subscription | Mock IAP, chưa ads |
| Privacy/consent | Cần Usercentrics/consent | Không thu thập dữ liệu |
| Content tooling | Unity Addressables | JSON/data.js |
| Reach | Rollite chặn API < 32 | Mọi browser hiện đại |
| Offline | Có thể (Unity) | **PWA offline** |

### Kết luận kỹ thuật

1. **Tidebound có lợi thế phân phối rất lớn**: nhẹ, không SDK, không permission, chạy web/PWA. Đây là điểm khác biệt thật, không chỉ marketing.
2. **Nếu thêm ads/analytics**, phải giữ nguyên tắc: opt-in rewarded, không mediation stack, không location/phone, có consent. Đừng học Heroll/Dice Legends.
3. **Nếu scale lên mobile native**, Unity/Addressables là chuẩn của đối thủ; nhưng PWA + Capacitor có thể đủ cho scope hiện tại.
4. **Rollite minSdk 32** là bài học: đừng chặn thiết bị cũ nếu muốn reach casual.
5. **Dice Legends 101 activity/26 permission** là ví dụ điển hình của “SDK bloat” — cần tránh nếu muốn app gọn và ít rủi ro privacy.

## 6. GIỚI HẠN CỦA PHÂN TÍCH

- APKPure trả base APK; một số native lib/asset có thể nằm trong split APK, nên “ABIs: []” không có nghĩa là game không có native code.
- Số lần xuất hiện chuỗi SDK là **tín hiệu**, không chứng minh SDK đang active; cần runtime traffic để xác nhận.
- `global-metadata.dat` có thể bị mã hóa/không đầy đủ; số Chapter/Level chỉ là tham khảo.
- Store data thay đổi theo thời gian; snapshot 2026-12-08.
- Không có asset/code nào của 3 game được đưa vào repo này.

## 7. NGUỒN

- APKPure: Heroll 2.0.3, Rollite 1.1.7, Dice Legends 2.6.0 (XAPK).
- androguard (manifest/permissions/DEX), Python zipfile (asset buckets), Unity global-metadata strings.
- Báo cáo cạnh tranh: [`COMPETITIVE_ANALYSIS_2026-12-08.md`](COMPETITIVE_ANALYSIS_2026-12-08.md).
