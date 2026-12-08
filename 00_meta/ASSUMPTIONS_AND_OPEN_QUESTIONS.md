# Assumptions And Open Questions

> ⚠️ **SUPERSEDED (2026-12-08):** các giả định/câu hỏi dưới đây đã được giải quyết trong [`02_design/GDD.md`](../02_design/GDD.md) và [`00_meta/DECISION_LOG.md`](DECISION_LOG.md).  
> Tài liệu này chỉ còn giá trị lịch sử; không dùng để implement.

## Current Assumptions

- Game is mobile-first portrait orientation unless later changed.
- Primary input is tap to roll and tap to resolve tile events.
- Dice rolls consume an energy-like resource or dice token.
- Board map is the main session surface.
- Fantasy theme replaces ocean/Atlantis theme.
- Art target is cartoon-border: bold outlines, readable silhouettes, bright fantasy colors.
- Prototype should focus on one map region and a limited tile set.

## Open Questions

| ID | Question | Impact | Owner | Status |
|---|---|---|---|---|
| OQ-001 | Is the board linear, branching, circular, or node-map based? | Core gameplay and UI | Design | Open |
| OQ-002 | Does the player choose path branches after landing on junctions? | Agency and strategy | Design | Open |
| OQ-003 | Are dice results pure random or can players influence them? | Fairness, monetization, skill | Design | Open |
| OQ-004 | What resource fuels rolls: energy, dice, tickets, or time regen? | Economy | Product/Design | Open |
| OQ-005 | Is combat instant resolution, choice-based, or collection-power based? | Scope | Design | Open |
| OQ-006 | What is the long-term meta: map chapters, kingdom rebuild, character collection, sticker book, landmarks? | Retention | Product | Open |
| OQ-007 | How much of Atlantis asset/data can be reused conceptually? | Production cost | Art/Design | Open |
| OQ-008 | What are D1/D3/D7 pacing targets? | Balance | Product | Open |

## Decisions Needed Before Prototype

- Board topology.
- Initial tile set.
- Dice resource model.
- First map theme.
- First reward set.
- Success/fail conditions for prototype.
