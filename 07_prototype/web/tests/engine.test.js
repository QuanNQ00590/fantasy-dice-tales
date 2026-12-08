const test = require("node:test");
const assert = require("node:assert/strict");
const Data = require("../js/data.js");
const E = require("../js/engine.js");

const NOW = 1_800_000_000_000;

function defaultSave() {
  const islands = {};
  Data.ISLANDS.forEach((i) => { islands[i.id] = { stars: 0, clears: 0 }; });
  return { islands, harbor: { beacon: 1, shipyard: 1, market: 1, tavern: 1, vault: 1 } };
}

/* ---------------- data integrity ---------------- */

test("all islands have valid, orthogonal, forward-only paths", () => {
  const boards = Data.ISLANDS.concat([Data.TUTORIAL_ISLAND]);
  for (const board of boards) {
    assert.equal(board.nodes[0].type, "start", board.id + " must start at a start node");
    const finish = board.nodes[board.nodes.length - 1];
    assert.equal(finish.type, "finish", board.id + " must end at a finish node");
    assert.equal(finish.next.length, 0, board.id + " finish must be terminal");

    const seen = new Set();
    for (let i = 0; i < board.nodes.length; i++) {
      const n = board.nodes[i];
      assert.equal(n.id, i, board.id + " node ids must equal array index");
      const key = n.x + "," + n.y;
      if (key !== "1,0") {
        assert.ok(!seen.has(key), board.id + " duplicate coordinate " + key);
        seen.add(key);
      }
      for (const next of n.next) {
        assert.ok(board.nodes[next], board.id + " invalid next " + next);
        assert.ok(next > i, board.id + " next must move forward " + i + "->" + next);
        const t = board.nodes[next];
        assert.equal(Math.abs(t.x - n.x) + Math.abs(t.y - n.y), 1, board.id + " non-orthogonal " + i + "->" + next);
      }
    }

    const reachable = new Set([0]);
    const queue = [0];
    while (queue.length) {
      const idx = queue.shift();
      for (const next of board.nodes[idx].next) {
        if (!reachable.has(next)) { reachable.add(next); queue.push(next); }
      }
    }
    assert.equal(reachable.size, board.nodes.length, board.id + " has unreachable nodes");
  }
});

test("every island has at least one chest and one branch", () => {
  for (const island of Data.ISLANDS) {
    assert.ok(island.nodes.some((n) => n.type === "chest"), island.id + " needs a chest");
    assert.ok(island.nodes.some((n) => n.next.length > 1), island.id + " needs a branch");
  }
});

test("content pass has six islands, six relic sets, nine crew and boons", () => {
  assert.equal(Data.ISLANDS.length, 6);
  assert.equal(Object.keys(Data.RELICS).length, 6);
  assert.equal(Data.CREW.length, 9);
  assert.equal(Data.BOONS.length, 7);
  for (const island of Data.ISLANDS) {
    assert.ok(island.nodes.some((n) => n.type === "boon"), island.id + " needs a boon tile");
  }
});

test("crew portraits, island art and harbor icons are declared", () => {
  for (const c of Data.CREW) assert.ok(c.portrait && c.portrait.endsWith(".svg"), c.id + " portrait");
  for (const h of Data.HARBOR) assert.ok(h.art && h.art.endsWith(".svg"), h.id + " icon");
  for (const island of Data.ISLANDS) {
    assert.ok(island.preview.endsWith(".svg"), island.id + " preview art");
    assert.ok(island.boardBg.endsWith(".svg"), island.id + " board art");
  }
});

/* ---------------- dice ---------------- */

test("dice regen accumulates and is capped", () => {
  const r1 = E.regenDice({ current: 10, lastRegenAt: NOW - 25 * 60 * 1000 }, NOW, { shipyard: 1 });
  assert.equal(r1.gained, 2);
  assert.equal(r1.current, 12);
  assert.equal(r1.full, false);

  const r2 = E.regenDice({ current: 20, lastRegenAt: NOW - 60 * 60 * 1000 }, NOW, { shipyard: 1 });
  assert.equal(r2.current, 20);
  assert.equal(r2.full, true);
  assert.equal(r2.lastRegenAt, NOW);
});

test("offline regen is capped and respects room", () => {
  const r = E.regenDice({ current: 0, lastRegenAt: NOW - 48 * 60 * 60 * 1000 }, NOW, { shipyard: 1 });
  assert.equal(r.current, 20);
  assert.equal(r.gained, 20);
});

test("dice countdown returns time to next die", () => {
  const ms = E.diceCountdown({ current: 10, lastRegenAt: NOW - 4 * 60 * 1000 }, NOW, { shipyard: 1 });
  assert.ok(ms > 5 * 60 * 1000 && ms <= 6 * 60 * 1000, "got " + ms);
  assert.equal(E.diceCountdown({ current: 20, lastRegenAt: NOW }, NOW, { shipyard: 1 }), 0);
});

test("shipyard level 5 adds one cap and speeds regen", () => {
  assert.equal(E.diceCap({ shipyard: 1 }), 20);
  assert.equal(E.diceCap({ shipyard: 5 }), 21);
  assert.ok(E.regenMs({ shipyard: 5 }) < E.regenMs({ shipyard: 1 }));
});

/* ---------------- costs / progression ---------------- */

test("harbor cost and level curve", () => {
  assert.equal(E.harborCost(1), 500);
  assert.equal(E.harborCost(2), 775);
  assert.equal(E.harborCost(3), 1201);
  assert.equal(E.harborLevel({ beacon: 1, shipyard: 1, market: 1, tavern: 1, vault: 1 }), 1);
  assert.equal(E.harborLevel({ beacon: 2, shipyard: 2, market: 2, tavern: 2, vault: 2 }), 2);
});

test("harbor part cost scales and stays affordable", () => {
  assert.equal(E.harborPartCost(1), 1);
  assert.equal(E.harborPartCost(2), 1);
  assert.equal(E.harborPartCost(3), 2);
  assert.ok(E.harborPartCost(9) > E.harborPartCost(8));
  assert.ok(E.harborPartCost(9) >= 1);
});

test("crew cost, power and slot limits", () => {
  assert.equal(E.crewCost(1), 800);
  assert.equal(E.crewCost(2), 1280);
  const crew = { a: { owned: true, level: 2 }, b: { owned: true, level: 3 }, c: { owned: false, level: 4 } };
  assert.equal(E.crewPower(crew, ["a", "b", "c"]), 5);
  assert.equal(E.maxCrewSlots(1, { tavern: 1 }), 1);
  assert.equal(E.maxCrewSlots(4, { tavern: 1 }), 2);
  assert.equal(E.maxCrewSlots(6, { tavern: 1 }), 3);
  assert.equal(E.maxCrewSlots(1, { tavern: 5 }), 2);
});

test("rank and season thresholds", () => {
  assert.equal(E.rankForXp(0), 1);
  assert.equal(E.rankForXp(120), 2);
  assert.equal(E.rankForXp(119), 1);
  assert.equal(E.rankForXp(999999), 10);
  assert.equal(E.seasonTier(0), 0);
  assert.equal(E.seasonTier(499), 0);
  assert.equal(E.seasonTier(500), 1);
  assert.equal(E.seasonTier(999999), 30);
  const p = E.xpProgress(120);
  assert.equal(p.rank, 2);
  assert.equal(p.next, 350);
});

/* ---------------- movement / fog ---------------- */

test("fog vision is 3 by default and 4 at beacon 4", () => {
  assert.equal(E.fogVision({ beacon: 1 }), 3);
  assert.equal(E.fogVision({ beacon: 4 }), 4);
});

test("visibleSet follows branches up to vision", () => {
  const board = Data.ISLANDS[0];
  const vis = E.visibleSet(board, 0, 3);
  assert.ok(vis.has(0));
  assert.ok(vis.has(1));
  assert.ok(vis.has(2));
  assert.ok(vis.has(3));
  assert.ok(!vis.has(10));
});

test("movePath walks linearly and respects the chosen branch", () => {
  const board = Data.ISLANDS[0];
  const a = E.movePath(board, 7, 1, 0);
  const b = E.movePath(board, 7, 1, 1);
  assert.deepEqual(a, [8]);
  assert.deepEqual(b, [9]);

  const long = E.movePath(board, 0, 99, 0);
  assert.equal(long[long.length - 1], board.nodes.length - 1);
});

/* ---------------- stars ---------------- */

test("stars reward completion, chests/wins and dice retention", () => {
  const board = Data.ISLANDS[0];
  const base = { completed: true, chestsOpened: 0, encountersWon: 0, diceAtFinish: 0, encounterLoss: true };
  assert.equal(E.computeStars(base, board), 1);
  assert.equal(E.computeStars({ ...base, encountersWon: 2 }, board), 2);
  assert.equal(E.computeStars({ ...base, encountersWon: 2, diceAtFinish: 3 }, board), 3);
  assert.equal(E.computeStars({ ...base, completed: false }, board), 0);
});

/* ---------------- encounters ---------------- */

test("charge chance is bounded and rises with crew power", () => {
  const low = E.pCharge(3, 0, 0);
  const high = E.pCharge(3, 30, 0);
  assert.ok(low >= 0.35 && low <= 0.9);
  assert.ok(high > low);
  assert.ok(high <= 0.9);
});

test("encounter params scale with tier", () => {
  const t1 = E.encounterParams(1, 0, 0);
  const t3 = E.encounterParams(3, 0, 0);
  assert.ok(t3.reward > t1.reward);
  assert.ok(t3.failLossPct > t1.failLossPct);
  assert.ok(t3.bribe > t1.bribe);
});

/* ---------------- unlock / economy ---------------- */

test("island unlocks follow stars", () => {
  const save = defaultSave();
  assert.equal(E.islandUnlocked(save, Data.ISLANDS[0]).ok, true);
  assert.equal(E.islandUnlocked(save, Data.ISLANDS[1]).ok, false);
  save.islands.shoals.stars = 1;
  assert.equal(E.islandUnlocked(save, Data.ISLANDS[1]).ok, true);
  assert.equal(E.islandUnlocked(save, Data.ISLANDS[2]).ok, false);
  save.islands.bazaar.stars = 1;
  assert.equal(E.islandUnlocked(save, Data.ISLANDS[2]).ok, true);
});

test("shop price applies market discount and modifier", () => {
  assert.equal(E.shopPrice(180, { market: 1 }, null), 173);
  assert.equal(E.shopPrice(180, { market: 5 }, null), 144);
  assert.equal(E.shopPrice(200, { market: 1 }, { effect: { shopDiscount: 0.15 } }), 163);
});

test("daily modifier is deterministic", () => {
  const a = E.modifierFor("2026-12-08", "shoals");
  const b = E.modifierFor("2026-12-08", "shoals");
  assert.equal(a.id, b.id);
});

test("dayDiff handles date gaps", () => {
  assert.equal(E.dayDiff("2026-12-01", "2026-12-02"), 1);
  assert.equal(E.dayDiff("2026-12-01", "2026-12-08"), 7);
  assert.equal(E.dayDiff("", "2026-12-08"), 999);
});

/* ---------------- coarse balance simulation ---------------- */

function simulate(island, seed) {
  const rng = E.mulberry32(seed);
  let pos = 0;
  let rolls = 0;
  let coin = 0;
  let refunds = 0;
  let parts = 0;
  let relics = 0;
  const chestCount = island.nodes.filter((n) => n.type === "chest").length;
  const last = island.nodes.length - 1;

  while (pos !== last && rolls < 64) {
    const roll = E.randInt(rng, 1, 6);
    rolls += 1;
    const path = E.movePath(island, pos, roll, 0);
    for (const idx of path) {
      const tile = island.nodes[idx];
      if (tile.type === "coin") coin += (Data.REWARDS.coin[island.tier][0] + Data.REWARDS.coin[island.tier][1]) / 2;
      if (tile.type === "chest") { coin += (Data.REWARDS.chest[island.tier][0] + Data.REWARDS.chest[island.tier][1]) / 2; relics += 1; }
      if (tile.type === "story") relics += 1;
      if (tile.type === "shrine" || tile.type === "dice") refunds += 1;
      if (tile.type === "gate") { parts += 1; relics += 1; }
    }
    pos = path.length ? path[path.length - 1] : pos;
  }

  const fin = Data.REWARDS.finish[island.tier];
  coin += fin.coin;
  const actualRefunds = Math.min(refunds, rolls);
  return {
    rolls,
    coin,
    coinPerRoll: coin / Math.max(1, rolls),
    refundRate: actualRefunds / Math.max(1, rolls),
    parts: parts + fin.part,
    relics: relics + fin.relic,
    chestCount
  };
}

test("coarse economy stays inside v1.0 targets", () => {
  for (const island of Data.ISLANDS) {
    let total = { rolls: 0, coin: 0, refunds: 0, parts: 0, relics: 0 };
    const runs = 400;
    for (let i = 0; i < runs; i++) {
      const r = simulate(island, 1000 + i * 7 + island.chapter);
      total.rolls += r.rolls;
      total.coin += r.coin;
      total.refunds += r.refundRate * r.rolls;
      total.parts += r.parts;
      total.relics += r.relics;
    }
    const coinPerRoll = total.coin / total.rolls;
    const refundRate = total.refunds / total.rolls;
    assert.ok(total.rolls / runs >= 3 && total.rolls / runs <= 20, island.id + " rolls " + (total.rolls / runs));
    assert.ok(coinPerRoll >= 60 && coinPerRoll <= 600, island.id + " coin/roll " + coinPerRoll);
    assert.ok(refundRate >= 0 && refundRate <= 0.35, island.id + " refund " + refundRate);
    assert.ok(total.relics / runs >= 2, island.id + " relics/run " + (total.relics / runs));
  }
});
