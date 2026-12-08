---
doc_id: handoff_index
version: 1.0.0
status: active
owner: product_design
last_updated: 2026-12-08
---

# Handoff Index

## Purpose

This folder is the role-based entry point for teams receiving the project package.

Use it when:

- sharing the project with engineering, art, UI, analytics, or production teams
- onboarding external partners who do not need to read every document in order
- clarifying which docs are source-of-truth versus supporting references

## Start Here

1. [Playable build](../07_prototype/web/README.md) — run, controls, systems, tests
2. [GDD v1.0](../02_design/GDD.md) — design source of truth
3. [QA & Release Report](../08_handoff/QA_REPORT_v1.0.md) — test evidence, balance, gaps
4. [Competitive Analysis 2026-12-08](../06_references/COMPETITIVE_ANALYSIS_2026-12-08.md) — Heroll / Rollite / Dice Legends benchmark
5. [APK Teardown 2026-12-08](../06_references/APK_TEARDOWN_2026-12-08.md) — SDK, permissions, monetization signals
6. [Decision Log](../00_meta/DECISION_LOG.md) — locked decisions
7. [Asset Credits & IP Status](../06_references/ASSET_CREDITS.md) — what must be replaced

## Source Of Truth Order

If documents appear to overlap, align to this order:

1. `02_design/GDD.md` — design, economy, UX, tech baseline
2. `07_prototype/web/README.md` — what the build actually contains
3. `08_handoff/QA_REPORT_v1.0.md` — verified results and known gaps
4. `00_meta/DECISION_LOG.md` — decisions and status
5. discipline-specific supporting docs
6. historical drafts (`GDD_MASTER.md`, `PROJECT_MANIFEST.md`, etc.) — context only

## Team Entry Points

- Product / Production: [PRODUCTION_TEAM_HANDOFF.md](PRODUCTION_TEAM_HANDOFF.md)
- Game Design: [DESIGN_TEAM_HANDOFF.md](DESIGN_TEAM_HANDOFF.md)
- Engineering / Prototype: [ENGINEERING_TEAM_HANDOFF.md](ENGINEERING_TEAM_HANDOFF.md)
- Art / Audio / UX: [ART_UX_TEAM_HANDOFF.md](ART_UX_TEAM_HANDOFF.md)
- Data / Analytics: [ANALYTICS_TEAM_HANDOFF.md](ANALYTICS_TEAM_HANDOFF.md)
- Delivery Control: [DELIVERY_CHECKLIST.md](DELIVERY_CHECKLIST.md)

## Current Project State

- Stage: **v1.0 playable build + P0 vertical slice**
- Build: 6 islands, 13 tiles, boon 1/3, harbor/crew/collection/season, save, PWA
- Tests: 23 unit tests + 5 E2E suites, all passing
- Goal: playtest the loop and prepare soft launch
- Not ready for: commercial launch (local save, mock IAP, VI-only UI, no CI)

## Package Boundaries

This package supports:

- concept and design alignment
- prototype/vertical-slice implementation
- discipline estimation
- dependency planning
- internal playtesting

This package does **not** lock:

- final content volume
- final monetization tuning
- live-ops calendar
- final asset list or server architecture
- store submission assets
