/*
 * Fantasy Dice Tales — pure game engine.
 * No DOM, no storage. Safe to unit-test in node.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./data.js"));
  } else {
    root.FDT = root.FDT || {};
    root.FDT.Engine = factory(root.FDT.Data);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (Data) {
  "use strict";

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function randInt(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function pick(rng, list) {
    return list[Math.floor(rng() * list.length)];
  }

  function rollValue(rng) {
    return randInt(rng || Math.random, 1, 6);
  }

  function hashString(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function diceCap(harbor) {
    return Data.BAL.diceCap + ((harbor && harbor.shipyard >= 5) ? 1 : 0);
  }

  function regenMs(harbor) {
    var lvl = (harbor && harbor.shipyard) || 1;
    return Data.BAL.regenMs / (1 + 0.02 * lvl);
  }

  function regenDice(dice, now, harbor) {
    var cap = diceCap(harbor);
    var step = regenMs(harbor);
    var current = Number.isFinite(dice.current) ? dice.current : 0;
    var last = Number.isFinite(dice.lastRegenAt) ? dice.lastRegenAt : now;
    var elapsed = Math.max(0, Math.min(now - last, Data.BAL.offlineCapMs));
    var gain = Math.floor(elapsed / step);
    var gained = 0;
    if (gain > 0) {
      var room = Math.max(0, cap - current);
      var applied = Math.min(gain, room);
      current += applied;
      gained = applied;
      last += applied * step;
      if (current >= cap) last = now;
    }
    return { current: current, lastRegenAt: last, gained: gained, full: current >= cap, cap: cap, step: step };
  }

  function diceCountdown(dice, now, harbor) {
    var cap = diceCap(harbor);
    if (dice.current >= cap) return 0;
    var step = regenMs(harbor);
    var elapsed = Math.max(0, now - (dice.lastRegenAt || now));
    return Math.max(0, step - (elapsed % step));
  }

  function harborLevel(harbor) {
    var total = 0;
    for (var k in harbor) {
      if (Object.prototype.hasOwnProperty.call(harbor, k)) total += harbor[k];
    }
    return Math.max(1, 1 + Math.floor((total - 5) / 5));
  }

  function harborCost(level) {
    return Math.round(Data.BAL.harborBase * Math.pow(Data.BAL.harborScale, level - 1));
  }

  function harborPartCost(level) {
    return Math.max(1, Math.round(harborCost(level) / 600));
  }

  function crewCost(level) {
    return Math.round(Data.BAL.crewBase * Math.pow(Data.BAL.crewScale, level - 1));
  }

  function crewPower(crew, slots) {
    var total = 0;
    (slots || []).forEach(function (id) {
      var c = crew[id];
      if (c && c.owned) total += c.level || 0;
    });
    return total;
  }

  function maxCrewSlots(rank, harbor) {
    var slots = 1;
    if (rank >= 4) slots += 1;
    if (rank >= 6 || (harbor && harbor.tavern >= 5)) slots += 1;
    return Math.min(Data.BAL.maxCrewSlots, slots);
  }

  function fogVision(harbor) {
    var base = Data.BAL.fogBase;
    if (harbor && harbor.beacon >= 4) base += 1;
    return Math.min(Data.BAL.fogMax, base);
  }

  function visibleSet(board, startIndex, vision) {
    var seen = new Set();
    var queue = [[startIndex, 0]];
    seen.add(startIndex);
    while (queue.length) {
      var item = queue.shift();
      var idx = item[0];
      var dist = item[1];
      if (dist >= vision) continue;
      var node = board.nodes[idx];
      if (!node) continue;
      (node.next || []).forEach(function (next) {
        if (!seen.has(next) && board.nodes[next]) {
          seen.add(next);
          queue.push([next, dist + 1]);
        }
      });
    }
    return seen;
  }

  function movePath(board, start, steps, lane) {
    var pos = start;
    var path = [];
    for (var i = 0; i < steps; i++) {
      var node = board.nodes[pos];
      if (!node || !node.next || !node.next.length) break;
      var next;
      if (node.next.length > 1) {
        var li = Math.min(Math.max(lane || 0, 0), node.next.length - 1);
        next = node.next[li];
      } else {
        next = node.next[0];
      }
      if (typeof next !== "number" || !board.nodes[next]) break;
      pos = next;
      path.push(pos);
      if (board.nodes[pos].type === "finish") break;
    }
    return path;
  }

  function computeStars(run, board) {
    if (!run || !run.completed) return 0;
    var stars = 1;
    var chests = (board.nodes || []).filter(function (n) { return n.type === "chest"; }).length;
    var allChests = chests === 0 || run.chestsOpened >= chests;
    var fights = run.encountersWon >= 2;
    if (allChests || fights) stars += 1;
    if (run.diceAtFinish >= Data.BAL.starDiceThreshold || !run.encounterLoss) stars += 1;
    return clamp(stars, 1, 3);
  }

  function pCharge(tier, power, bonus) {
    return clamp(0.55 + 0.02 * power - 0.04 * tier + (bonus || 0), 0.35, 0.9);
  }

  function encounterParams(tier, power, chargeBonus) {
    var p = pCharge(tier, power, chargeBonus);
    return {
      tier: tier,
      threat: tier,
      p: p,
      pPress: clamp(p + 0.1, 0.4, 0.95),
      reward: 160 + 25 * tier,
      failLossPct: 0.08 + 0.02 * tier,
      scoutGain: 60 + 20 * tier,
      bribe: 120 + 40 * tier,
      guardLossPct: Data.BAL.guardLossPct,
      guardLossCap: Data.BAL.guardLossCap
    };
  }

  function seasonTier(points) {
    return Math.min(Data.BAL.seasonTiers, Math.floor((points || 0) / Data.BAL.seasonTierPoints));
  }

  function rankForXp(xp) {
    var rank = 1;
    for (var i = 0; i < Data.RANK_XP.length; i++) {
      if (xp >= Data.RANK_XP[i]) rank = i + 1;
    }
    return rank;
  }

  function xpProgress(xp) {
    var rank = rankForXp(xp);
    var prev = Data.RANK_XP[rank - 1] || 0;
    var next = Data.RANK_XP[rank] || null;
    if (next === null) return { rank: rank, prev: prev, next: null, pct: 1 };
    return { rank: rank, prev: prev, next: next, pct: clamp((xp - prev) / (next - prev), 0, 1) };
  }

  function islandUnlocked(save, island) {
    if (!island) return { ok: false, reason: "Đảo không tồn tại" };
    var u = island.unlock || { type: "none" };
    if (u.type === "none") return { ok: true, reason: "" };
    if (u.type === "stars") {
      var stars = (save.islands[u.island] && save.islands[u.island].stars) || 0;
      return { ok: stars >= u.count, reason: u.text };
    }
    if (u.type === "all-stars") {
      var ok = (u.islands || []).every(function (id) {
        return ((save.islands[id] && save.islands[id].stars) || 0) >= u.count;
      });
      return { ok: ok, reason: u.text };
    }
    return { ok: true, reason: "" };
  }

  function shopPrice(base, harbor, modifier) {
    var discount = Math.min(0.2, 0.04 * ((harbor && harbor.market) || 1));
    var modDiscount = (modifier && modifier.effect && modifier.effect.shopDiscount) || 0;
    return Math.max(1, Math.round(base * (1 - discount) * (1 - modDiscount)));
  }

  function todayKey(date) {
    var d = date || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function parseDay(key) {
    var parts = String(key || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(function (n) { return !Number.isFinite(n); })) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function dayDiff(aKey, bKey) {
    var a = parseDay(aKey);
    var b = parseDay(bKey);
    if (!a || !b) return 999;
    return Math.round((b - a) / 86400000);
  }

  function modifierFor(dateKey, islandId) {
    var seed = hashString(dateKey + "|" + islandId);
    var idx = seed % Data.MODIFIERS.length;
    return Data.MODIFIERS[idx];
  }

  function formatNum(n) {
    var v = Math.round(n || 0);
    if (v >= 1000000) return (v / 1000000).toFixed(v >= 10000000 ? 0 : 1) + "M";
    if (v >= 1000) return (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "K";
    return String(v);
  }

  function formatTime(ms) {
    var total = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  function relicProgress(save, island) {
    var own = (save.collection && save.collection[island.relicSet]) || [];
    var all = Data.RELICS[island.relicSet] || [];
    return { own: own.length, total: all.length, complete: own.length >= all.length };
  }

  return {
    clamp: clamp,
    randInt: randInt,
    pick: pick,
    rollValue: rollValue,
    hashString: hashString,
    mulberry32: mulberry32,
    diceCap: diceCap,
    regenMs: regenMs,
    regenDice: regenDice,
    diceCountdown: diceCountdown,
    harborLevel: harborLevel,
    harborCost: harborCost,
    harborPartCost: harborPartCost,
    crewCost: crewCost,
    crewPower: crewPower,
    maxCrewSlots: maxCrewSlots,
    fogVision: fogVision,
    visibleSet: visibleSet,
    movePath: movePath,
    computeStars: computeStars,
    pCharge: pCharge,
    encounterParams: encounterParams,
    seasonTier: seasonTier,
    rankForXp: rankForXp,
    xpProgress: xpProgress,
    islandUnlocked: islandUnlocked,
    shopPrice: shopPrice,
    todayKey: todayKey,
    dayDiff: dayDiff,
    modifierFor: modifierFor,
    formatNum: formatNum,
    formatTime: formatTime,
    relicProgress: relicProgress
  };
});
