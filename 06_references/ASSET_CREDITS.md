---
doc_id: asset_credits
version: 1.1.0
status: active
owner: art_production
last_updated: 2026-12-08
---

# ASSET CREDITS & IP STATUS

> Mục đích: ghi rõ asset nào là first-party, asset nào do thiết bị render, và quy trình thay art.

## 1. First-party (an toàn để dùng)

Toàn bộ art đóng gói trong build hiện tại được sinh bằng [`07_prototype/web/scripts/make_svg_art.py`](../07_prototype/web/scripts/make_svg_art.py).

| Nhóm | File | Ghi chú |
|---|---|---|
| Nền biển | `assets/art/ocean.svg` | Gradient + sóng + đảo xa + la bàn |
| Đảo | `assets/art/island-{shoals,bazaar,stormglass,sunken,ember,void}.svg` | 1 file/đảo, dùng cho preview + board |
| Scene | `assets/art/scene-{story,monster,shop,shrine,treasure,finish,boon}.svg` | Backdrop cho scene card |
| Crew | `assets/art/crew-{marlow,sable,iona,brann,pip,vesk,nyra,orin,tavi}.svg` | 9 chân dung |
| Icon UI | `assets/art/icon-{chest,dice,gem,crown,ship,event}.svg`, `assets/coin.svg` | Node/scene icon |
| Icon công trình | `assets/art/icon-{beacon,shipyard,market,tavern,vault}.svg` | Harbor building |
| App/PWA | `assets/icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Sinh từ `icon.svg` bằng `scripts/make_icons.py` |
| Code, UI, text, nhân vật, tên vùng | Toàn bộ repo | Không dùng IP bên thứ ba |

## 2. Không đóng gói (device font)

Các emoji sau do font hệ thống của thiết bị render, không phải file asset:

`🎲 💎 ⚓ 🛒 🚢 🗼 🐟 🍲 🏛️ 🧭 💰 🌊 🎣 🗺️ 🐚 📚 🍲 🎴 ⚔️`

Nếu muốn đồng nhất tuyệt đối giữa Android/iOS/desktop, thay bằng SVG first-party ở giai đoạn art polish.

## 3. Placeholder đã xoá

Các file placeholder từ asset pack tham chiếu (Atlantis Fortune, Mini Tales, Crown Chase…) đã được **xoá khỏi repo** trong build 2026-12-08:

- `assets/atlantis_*.png`
- `assets/island1_*`, `assets/island2_*`, `assets/ocean_bg.*`, `assets/bg_board_crownchase.*`
- `assets/scene_*` / `scene_*.webp`, `assets/icon_*.png` (trừ PWA icon), `assets/fx_*`, `assets/ship_token.png`, `assets/node_tile.png`, `assets/bush.png`, `assets/rock.png`, `assets/tree.png`

Không còn tham chiếu tới các file này trong `js/`, `styles.css`, `sw.js`, `manifest.webmanifest`.

## 4. Quy trình thay art

1. Sửa `scripts/make_svg_art.py` hoặc thêm file first-party/CC0 vào `assets/art/`.
2. Cập nhật path trong `js/data.js` (`preview`, `boardBg`, `portrait`) hoặc `js/ui.js` (`ART`, `tileIcon`, `sceneEmblem`).
3. Thêm file mới vào `sw.js` (`SHELL`) và tăng `CACHE` version.
4. Chạy `python scripts/make_svg_art.py` nếu sửa generator.
5. Cập nhật bảng mục 1: tên file, tác giả, license, ngày.
6. Nếu asset không phải first-party, lưu license/chứng từ vào `06_references/licenses/`.
7. Kiểm tra lại không còn chuỗi `atlantis_` trong build phát hành.

## 5. Mapping thay asset

| Nhóm | Nơi khai báo |
|---|---|
| Preview/board background đảo | `js/data.js` (`preview`, `boardBg`) |
| Scene background | `js/ui.js` (`ART`) |
| Crew portrait | `js/data.js` (`portrait`) |
| Node/tile icon | `js/ui.js` (`tileIcon`, `sceneEmblem`) |
| Nền app/biển | `styles.css` (`body::after`, `.sea-map`) |
| PWA icon | `manifest.webmanifest`, `index.html` |
| Cache offline | `sw.js` (`SHELL`, tăng `CACHE`) |

Đổi path ở các điểm trên là đủ; không cần sửa logic.
