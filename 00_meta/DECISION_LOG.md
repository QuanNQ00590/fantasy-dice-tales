---
doc_id: decision_log
version: 0.1.0
status: draft
owner: production
last_updated: 2026-04-27
---

# Decision Log

## Purpose

Track decisions that move an open question into an implementation-ready answer.

Use this log to prevent teams from implementing different interpretations of the same system.

## Status Keys

- `Open`: not decided
- `Decided`: approved and ready to implement
- `Changed`: previously decided, then revised

## Decision Table

| ID | Topic | Decision | Status | Owner | Date | Impacted Docs |
|---|---|---|---|---|---|---|
| D-001 | Board topology | Linear chapter board with limited branch nodes for prototype | Decided | Design | 2026-04-27 | `02_design/BOARD_MAP_SYSTEM.md`, `05_production/PROTOTYPE_SCOPE.md` |
| D-002 | Starter region | Greenvale is the first playable region for prototype and visual direction | Decided | Design / Art | 2026-04-27 | `02_design/BOARD_MAP_SYSTEM.md`, `02_design/ART_AUDIO_DIRECTION.md`, `05_production/PROTOTYPE_SCOPE.md` |
| D-003 | Prototype platform | Web prototype remains the primary validation reference for the board loop | Decided | Product / Engineering | 2026-04-27 | `07_prototype/web/README.md`, `05_production/PROTOTYPE_SCOPE.md` |

## Active Open Decisions To Close Before Full Team Execution

| ID | Topic | Needed From | Blocking Teams |
|---|---|---|---|
| D-004 | Branch choice rules | Design | Engineering, UX |
| D-005 | Dice influence model | Design / Product | Engineering, Economy |
| D-006 | Encounter resolution model | Design | Engineering, UX, Audio |
| D-007 | First upgrade sink | Product / Design | Engineering, Art, Analytics |

## Decisions Locked 2026-12-08 (GDD v1.0)

Các quyết định dưới đây thay thế các mục còn mở ở trên. Nguồn chi tiết: [`02_design/GDD.md`](../02_design/GDD.md).

| ID | Topic | Decision | Status | Owner | Date | Impacted Docs |
|---|---|---|---|---|---|---|
| D-008 | Source of truth | `02_design/GDD.md` v1.0 là nguồn sự thật duy nhất; các GDD/spec cũ chỉ còn giá trị lịch sử | Decided | Design | 2026-12-08 | `README.md`, `02_design/*` |
| D-009 | Setting | Bối cảnh biển/đảo (ocean/island) thay thế hoàn toàn Greenvale/land board | Decided | Product / Design | 2026-12-08 | `01_strategy/*`, `02_design/*` |
| D-010 | Board topology | Linear + 1–2 branch junction mỗi đảo; orthogonal adjacency; fog 3 node | Decided | Design | 2026-12-08 | `02_design/GDD.md` §5.2 |
| D-011 | Dice model | Dice là tài nguyên toàn cục: regen 1/10 phút, cap 20, cost 1/roll | Decided | Design / Economy | 2026-12-08 | `02_design/GDD.md` §5.1 |
| D-012 | Meta sink | Harbor 5 công trình là coin sink chính; cost ×1.55/level | Decided | Product / Design | 2026-12-08 | `02_design/GDD.md` §5.7 |
| D-013 | Encounter model | Choice-based, không HP combat; Scout/Charge/Bribe/Retreat + Strike/Guard/Press | Decided | Design | 2026-12-08 | `02_design/GDD.md` §5.4 |
| D-014 | Title | Working title `Fantasy Dice Tales`; display name `Tidebound Fortune` | Open | Product | 2026-12-08 | `README.md`, branding |
| D-015 | Asset policy | Cấm asset từ Atlantis Fortune/Mini Tales; bắt buộc first-party hoặc CC0 có credit | Decided | Art / Production | 2026-12-08 | `02_design/GDD.md` §9.4 |
