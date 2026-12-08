/*
 * Coarse balance report for the v1.0 economy.
 * Run: node scripts/balance-sim.js
 */
const Data = require("../js/data.js");
const E = require("../js/engine.js");

function simulate(island, runs, seedBase) {
  let rolls = 0;
  let coin = 0;
  let refunds = 0;
  let parts = 0;
  let relics = 0;
  let wins = 0;
  let losses = 0;
  let chests = 0;

  const last = island.nodes.length - 1;
  const chestCount = island.nodes.filter((n) => n.type === "chest").length;

  for (let r = 0; r < runs; r++) {
    const rng = E.mulberry32(seedBase + r * 131 + island.chapter);
    let pos = 0;
    let guard = 0;
    let runRolls = 0;
    while (pos !== last && guard < 64) {
      guard += 1;
      const roll = E.randInt(rng, 1, 6);
      runRolls += 1;
      const lane = island.nodes[pos].next.length > 1 ? (rng() < 0.5 ? 0 : 1) : 0;
      const path = E.movePath(island, pos, roll, lane);
      for (const idx of path) {
        const tile = island.nodes[idx];
        if (tile.type === "coin") coin += (Data.REWARDS.coin[island.tier][0] + Data.REWARDS.coin[island.tier][1]) / 2;
        if (tile.type === "chest") {
          coin += (Data.REWARDS.chest[island.tier][0] + Data.REWARDS.chest[island.tier][1]) / 2;
          relics += 1;
          chests += 1;
        }
        if (tile.type === "story") relics += 1;
        if (tile.type === "material") parts += 1;
        if (tile.type === "shrine" || tile.type === "dice") refunds += 1;
        if (tile.type === "gate") { parts += 1; }
        if (tile.type === "encounter") {
          const ep = E.encounterParams(island.tier, 6, 0);
          if (rng() < ep.p) { coin += ep.reward; wins += 1; }
          else {
            coin -= Math.min(coin * ep.failLossPct, 300);
            losses += 1;
          }
        }
      }
      pos = path.length ? path[path.length - 1] : pos;
    }
    rolls += runRolls;
    const fin = Data.REWARDS.finish[island.tier];
    coin += fin.coin;
    parts += fin.part;
    relics += fin.relic;
  }

  return {
    runs,
    rolls,
    rollsPerRun: rolls / runs,
    coin,
    coinPerRoll: coin / rolls,
    refundRate: Math.min(refunds, rolls) / rolls,
    partsPerRun: parts / runs,
    relicsPerRun: relics / runs,
    winRate: wins / Math.max(1, wins + losses),
    chestsPerRun: chests / runs,
    chestCount
  };
}

const harborLevel = 1;
console.log("Fantasy Dice Tales — balance sim v1.0");
console.log("harbor level:", harborLevel, "| dice cap:", E.diceCap({ shipyard: 1 }), "| regen:", E.regenMs({ shipyard: 1 }) / 1000, "s");
console.log("");
console.log("island            runs   rolls/run  coin/roll  refund  parts/run  relics/run  win%   chest/run");
for (const island of Data.ISLANDS) {
  const r = simulate(island, 5000, 42);
  console.log(
    island.id.padEnd(16),
    String(r.runs).padStart(6),
    r.rollsPerRun.toFixed(2).padStart(10),
    r.coinPerRoll.toFixed(1).padStart(10),
    (r.refundRate * 100).toFixed(1).padStart(7) + "%",
    r.partsPerRun.toFixed(2).padStart(9),
    r.relicsPerRun.toFixed(2).padStart(10),
    (r.winRate * 100).toFixed(0).padStart(5),
    r.chestsPerRun.toFixed(2).padStart(10) + "/" + r.chestCount
  );
}
console.log("");
console.log("Targets: coin/roll 180-260 | refund 15-25% | 3-6 part/run | 4-8 relic/run");
