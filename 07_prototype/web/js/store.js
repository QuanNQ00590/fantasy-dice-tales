/*
 * Fantasy Dice Tales — state store, save/load, actions.
 * Depends on FDT.Data + FDT.Engine. Browser only.
 */
(function (root) {
  "use strict";

  var D = root.FDT.Data;
  var E = root.FDT.Engine;
  var B = D.BAL;

  var state = null;
  var listeners = [];
  var saveTimer = null;
  var ANALYTICS_KEY = "fdt-analytics-v1";
  var CRASH_KEY = "fdt-crashes-v1";

  function now() { return Date.now(); }

  function storageGet(key) {
    try { return root.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { root.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }
  function storageRemove(key) {
    try { root.localStorage.removeItem(key); } catch (e) { /* noop */ }
  }

  function defaults(ts) {
    var crew = {};
    D.CREW.forEach(function (c) {
      crew[c.id] = { level: c.unlock.type === "free" ? 1 : 0, owned: c.unlock.type === "free" };
    });
    var islands = {};
    D.ISLANDS.forEach(function (i) {
      islands[i.id] = { stars: 0, clears: 0 };
    });
    var collection = {};
    D.ISLANDS.forEach(function (i) { collection[i.relicSet] = []; });

    return {
      version: B.version,
      createdAt: ts,
      lastSeenAt: ts,
      dice: { current: B.diceStart, lastRegenAt: ts },
      coin: 120,
      gem: 0,
      relic: 0,
      part: 0,
      fixed: 0,
      captainXp: 0,
      harbor: { beacon: 1, shipyard: 1, market: 1, tavern: 1, vault: 1 },
      crew: crew,
      crewSlots: ["marlow"],
      collection: collection,
      islands: islands,
      season: { points: 0, premium: false, freeClaimed: [], premClaimed: [] },
      daily: { date: "", loginClaimed: false, missions: { rolls: 0, wins: 0, clears: 0, claimed: [] }, shopBought: {} },
      login: { streak: 0, lastClaimDate: "" },
      tutorial: { step: 0, done: false, skipped: false, giftGiven: false },
      settings: { sfx: true, bgm: true, haptics: true, motion: true, fast: false },
      cosmetics: { ship: "ship_default", owned: ["ship_default"] },
      stats: { rolls: 0, islands: 0, encounters: 0, coinsEarned: 0 },
      run: null,
      ui: { selectedIsland: "shoals", screen: "sea" }
    };
  }

  function deepMerge(base, extra) {
    if (!extra || typeof extra !== "object") return base;
    Object.keys(extra).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      var ev = extra[k];
      if (ev && typeof ev === "object" && !Array.isArray(ev) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) {
        deepMerge(base[k], ev);
      } else if (ev !== undefined) {
        base[k] = ev;
      }
    });
    return base;
  }

  function migrate(raw) {
    var fresh = defaults(now());
    deepMerge(fresh, raw || {});
    fresh.version = B.version;
    D.ISLANDS.forEach(function (i) {
      if (!fresh.islands[i.id]) fresh.islands[i.id] = { stars: 0, clears: 0 };
      if (!fresh.collection[i.relicSet]) fresh.collection[i.relicSet] = [];
    });
    D.CREW.forEach(function (c) {
      if (!fresh.crew[c.id]) fresh.crew[c.id] = { level: 0, owned: false };
    });
    D.HARBOR.forEach(function (h) {
      if (!Number.isFinite(fresh.harbor[h.id]) || fresh.harbor[h.id] < 1) fresh.harbor[h.id] = 1;
    });
    if (!Array.isArray(fresh.crewSlots) || !fresh.crewSlots.length) fresh.crewSlots = ["marlow"];
    if (!Array.isArray(fresh.season.freeClaimed)) fresh.season.freeClaimed = [];
    if (!Array.isArray(fresh.season.premClaimed)) fresh.season.premClaimed = [];
    if (!fresh.daily.missions) fresh.daily.missions = { rolls: 0, wins: 0, clears: 0, claimed: [] };
    if (!Array.isArray(fresh.daily.missions.claimed)) fresh.daily.missions.claimed = [];
    if (!fresh.daily.shopBought) fresh.daily.shopBought = {};
    if (fresh.run) {
      var runBoard = fresh.run.tutorial
        ? D.TUTORIAL_ISLAND
        : D.ISLANDS.find(function (i) { return i.id === fresh.run.islandId; });
      if (!runBoard || !runBoard.nodes || !runBoard.nodes.length) {
        fresh.run = null;
      } else {
        var pos = Number(fresh.run.position);
        if (!Number.isFinite(pos)) pos = 0;
        pos = Math.max(0, Math.min(runBoard.nodes.length - 1, Math.floor(pos)));
        fresh.run.position = pos;
        fresh.run.tier = runBoard.tier;
        fresh.run.boardId = runBoard.id;
        fresh.run.islandId = fresh.run.islandId || runBoard.id;
        if (!Array.isArray(fresh.run.visited)) fresh.run.visited = [0];
        fresh.run.visited = fresh.run.visited.filter(function (n) { return !!runBoard.nodes[n]; });
        if (fresh.run.visited.indexOf(0) === -1) fresh.run.visited.unshift(0);
        if (fresh.run.scene && !fresh.run.scene.kind) fresh.run.scene = null;
        if (fresh.run.scene && fresh.run.scene.kind === "shop" && !Array.isArray(fresh.run.scene.offers)) fresh.run.scene = null;
        if (fresh.run.scene && fresh.run.scene.kind === "encounter" && !fresh.run.scene.params) fresh.run.scene = null;
        if (fresh.run.scene && fresh.run.scene.kind === "finish" && !fresh.run.scene.summary) fresh.run.scene = null;
        if (fresh.run.lane !== 0 && fresh.run.lane !== 1) fresh.run.lane = null;
        fresh.run.lastRoll = Math.max(1, Math.min(6, Number(fresh.run.lastRoll) || 1));
        fresh.run.rewards = deepMerge({ coin: 0, relic: 0, part: 0, dice: 0 }, fresh.run.rewards || {});
        fresh.run.bonuses = deepMerge({ coin: 0, vision: 0, charge: 0, shop: 0 }, fresh.run.bonuses || {});
        if (!Array.isArray(fresh.run.forced)) fresh.run.forced = [];
        if (!Array.isArray(fresh.run.log)) fresh.run.log = [];
        if (!fresh.run.modifier || typeof fresh.run.modifier !== "object") fresh.run.modifier = null;
      }
    }
    return fresh;
  }

  function ensureDaily(s) {
    var today = E.todayKey();
    if (!s.daily) {
      s.daily = { date: today, loginClaimed: false, missions: { rolls: 0, wins: 0, clears: 0, claimed: [] }, shopBought: {} };
    }
    if (s.daily.date !== today) {
      s.daily = {
        date: today,
        loginClaimed: false,
        missions: { rolls: 0, wins: 0, clears: 0, claimed: [] },
        shopBought: {}
      };
    }
    if (!s.daily.missions) s.daily.missions = { rolls: 0, wins: 0, clears: 0, claimed: [] };
    if (!Array.isArray(s.daily.missions.claimed)) s.daily.missions.claimed = [];
    if (!s.daily.shopBought) s.daily.shopBought = {};
    if (!s.login) s.login = { streak: 0, lastClaimDate: "" };
  }

  function applyRegen() {
    var r = E.regenDice(state.dice, now(), state.harbor);
    state.dice.current = r.current;
    state.dice.lastRegenAt = r.lastRegenAt;
    return r;
  }

  function persist(immediate) {
    if (!state) return;
    state.lastSeenAt = now();
    if (saveTimer) clearTimeout(saveTimer);
    var write = function () {
      storageSet(B.saveKey, JSON.stringify(state));
      saveTimer = null;
    };
    if (immediate) write();
    else saveTimer = setTimeout(write, 300);
  }

  function flush() {
    if (!state) return;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    state.lastSeenAt = now();
    storageSet(B.saveKey, JSON.stringify(state));
  }

  function emit() {
    for (var i = 0; i < listeners.length; i++) listeners[i](state);
  }

  function commit(immediate) {
    ensureDaily(state);
    persist(immediate);
    emit();
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (l) { return l !== fn; });
    };
  }

  function track(name, props) {
    try {
      var arr = JSON.parse(storageGet(ANALYTICS_KEY) || "[]");
      if (!Array.isArray(arr)) arr = [];
      var payload = { t: now(), name: name };
      if (props) Object.keys(props).forEach(function (k) { payload[k] = props[k]; });
      arr.push(payload);
      if (arr.length > 300) arr = arr.slice(arr.length - 300);
      storageSet(ANALYTICS_KEY, JSON.stringify(arr));
    } catch (e) { /* noop */ }
  }

  function readAnalytics() {
    try {
      var arr = JSON.parse(storageGet(ANALYTICS_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function clearAnalytics() { storageRemove(ANALYTICS_KEY); }

  function logCrash(message, stack) {
    try {
      var arr = JSON.parse(storageGet(CRASH_KEY) || "[]");
      if (!Array.isArray(arr)) arr = [];
      arr.push({ t: now(), message: String(message), stack: String(stack || "") });
      if (arr.length > 50) arr = arr.slice(arr.length - 50);
      storageSet(CRASH_KEY, JSON.stringify(arr));
    } catch (e) { /* noop */ }
  }

  function readCrashes() {
    try {
      var arr = JSON.parse(storageGet(CRASH_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  /* ------------------------------------------------------------------ */
  /* Economy helpers                                                     */
  /* ------------------------------------------------------------------ */

  function activeCrewBonus(key) {
    var total = 0;
    (state.crewSlots || []).forEach(function (id) {
      var c = state.crew[id];
      if (!c || !c.owned) return;
      var def = D.CREW.find(function (x) { return x.id === id; });
      if (def && def.bonusKey === key) total += def.perLevel * c.level;
    });
    return total;
  }

  function voyageIslandId() {
    var pool = D.ISLANDS.filter(function (i) { return E.islandUnlocked(state, i).ok; });
    if (!pool.length) pool = [D.ISLANDS[0]];
    var n = E.hashString(E.todayKey()) % pool.length;
    return pool[n].id;
  }

  function isVoyage(islandId) {
    return voyageIslandId() === islandId;
  }

  function relicSetComplete(relicSet) {
    var own = state.collection[relicSet] || [];
    var all = D.RELICS[relicSet] || [];
    return all.length > 0 && own.length >= all.length;
  }

  function coinMultiplier(source, run) {
    var mult = 1;
    mult *= 1 + 0.03 * state.harbor.beacon;
    if (source === "coin") mult += activeCrewBonus("coinTile");
    if (source === "chest") mult += activeCrewBonus("chestCoin");
    if (source === "encounter") mult += activeCrewBonus("encounter");
    if (run && relicSetComplete(run.islandId === "shoals" ? "shoals" : run.islandId === "bazaar" ? "bazaar" : "stormglass")) {
      mult += 0.05;
    }
    if (run && run.modifier && run.modifier.effect) {
      var fx = run.modifier.effect;
      if (source === "coin" || source === "chest") {
        if (fx.coin) mult += fx.coin;
        if (source === "chest" && fx.chest) mult += fx.chest;
      }
    }
    if (run && run.dailyVoyage) mult *= 1.5;
    if (run && run.bonuses && run.bonuses.coin) mult += run.bonuses.coin;
    return Math.max(0.1, mult);
  }

  function partMultiplier() {
    return 1 + 0.05 * state.harbor.vault + activeCrewBonus("part");
  }

  function addXp(amount, silent) {
    var mult = 1 + 0.08 * state.harbor.tavern;
    var gain = Math.max(1, Math.round(amount * mult));
    var before = E.rankForXp(state.captainXp);
    state.captainXp += gain;
    var after = E.rankForXp(state.captainXp);
    if (after > before) {
      state.gem += 5;
      track("rank_up", { rank: after });
      if (!silent && root.FDT && root.FDT.UI) root.FDT.UI.toast("Thăng cấp Thuyền trưởng R" + after + " — +5 đá", "🏅");
    }
    return { gain: gain, rankUp: after > before, rank: after };
  }

  function addSeason(points) {
    state.season.points += points;
    track("season_points", { amount: points, total: state.season.points });
  }

  function addRelic(islandId, run) {
    var island = D.ISLANDS.find(function (i) { return i.id === islandId; });
    if (!island) return null;
    var set = island.relicSet;
    var all = D.RELICS[set] || [];
    var own = state.collection[set] || [];
    var missing = all.filter(function (r) { return own.indexOf(r.id) === -1; });
    if (!missing.length) {
      var fallback = 80;
      state.coin += fallback;
      if (run) run.rewards.coin += fallback;
      return { id: null, name: "80 coin", fallback: true };
    }
    var relic = missing[Math.floor(Math.random() * missing.length)];
    state.collection[set] = own.concat([relic.id]);
    if (run) run.rewards.relic += 1;
    if (relicSetComplete(set)) {
      state.dice.current += 1;
      track("relic_set_complete", { set: set });
      if (root.FDT && root.FDT.UI) root.FDT.UI.toast("Hoàn thành bộ cổ vật! +5% coin, +1 dice", "🏆");
    }
    return relic;
  }

  function addRandomRelic() {
    var options = [];
    D.ISLANDS.forEach(function (island) {
      var all = D.RELICS[island.relicSet] || [];
      var own = state.collection[island.relicSet] || [];
      var missing = all.filter(function (r) { return own.indexOf(r.id) === -1; });
      if (missing.length) options.push({ island: island, relic: missing[Math.floor(Math.random() * missing.length)] });
    });
    if (!options.length) {
      state.coin += 80;
      return null;
    }
    var pick = options[Math.floor(Math.random() * options.length)];
    state.collection[pick.island.relicSet].push(pick.relic.id);
    if (relicSetComplete(pick.island.relicSet)) {
      state.dice.current += 1;
      if (root.FDT && root.FDT.UI) root.FDT.UI.toast("Hoàn thành bộ cổ vật! +1 dice", "🏆");
    }
    return pick.relic;
  }

  function grant(reward, run) {
    if (!reward) return [];
    var labels = [];
    if (reward.coin) {
      var amount = Math.round(reward.coin);
      state.coin += amount;
      state.stats.coinsEarned += amount;
      if (run) run.rewards.coin += amount;
      labels.push("+" + E.formatNum(amount) + " coin");
    }
    if (reward.dice) {
      state.dice.current += reward.dice;
      if (run) run.rewards.dice += reward.dice;
      labels.push("+" + reward.dice + " dice");
    }
    if (reward.fixed) {
      state.fixed += reward.fixed;
      labels.push("+" + reward.fixed + " fixed dice");
    }
    if (reward.part) {
      var part = Math.max(1, Math.round(reward.part * partMultiplier()));
      state.part += part;
      if (run) run.rewards.part += part;
      labels.push("+" + part + " phụ tùng");
    }
    if (reward.gem) {
      state.gem += reward.gem;
      labels.push("+" + reward.gem + " đá");
    }
    if (reward.relic) {
      for (var i = 0; i < reward.relic; i++) {
        var r = run ? addRelic(run.islandId, run) : addRandomRelic();
        if (r) labels.push("+" + (r.name || "80 coin"));
      }
    }
    if (reward.cosmetic) {
      if (state.cosmetics.owned.indexOf(reward.cosmetic) === -1) {
        state.cosmetics.owned.push(reward.cosmetic);
        labels.push("Skin mới");
      }
    }
    return labels;
  }

  function spendDice(n) {
    if (state.dice.current < n) return false;
    if (state.dice.current >= E.diceCap(state.harbor)) state.dice.lastRegenAt = now();
    state.dice.current -= n;
    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Run / board                                                         */
  /* ------------------------------------------------------------------ */

  function boardFor(run) {
    if (!run) return null;
    if (run.tutorial) return D.TUTORIAL_ISLAND;
    var island = D.ISLANDS.find(function (i) { return i.id === run.islandId; });
    return island || null;
  }

  function currentNode(run) {
    var board = boardFor(run);
    if (!board) return null;
    return board.nodes[run.position] || null;
  }

  function startRun(islandId) {
    ensureDaily(state);
    applyRegen();
    var island = D.ISLANDS.find(function (i) { return i.id === islandId; });
    if (!island) return { error: "Đảo không tồn tại" };
    var unlocked = E.islandUnlocked(state, island);
    if (!unlocked.ok) return { error: unlocked.reason };
    if (state.dice.current < 1) return { error: "Bạn cần ít nhất 1 dice để ra khơi" };

    var useTutorial = !state.tutorial.done && islandId === "shoals";
    var board = useTutorial ? D.TUTORIAL_ISLAND : island;
    var modifier = useTutorial ? null : E.modifierFor(E.todayKey(), islandId);

    state.run = {
      islandId: island.id,
      islandName: island.name,
      viName: island.viName,
      tier: island.tier,
      tutorial: useTutorial,
      boardId: board.id,
      position: 0,
      visited: [0],
      lane: null,
      diceStart: state.dice.current,
      diceSpent: 0,
      rewards: { coin: 0, relic: 0, part: 0, dice: 0 },
      chestsOpened: 0,
      encountersWon: 0,
      encounterLoss: false,
      rolls: 0,
      scene: null,
      completed: false,
      stars: 0,
      diceAtFinish: 0,
      lastRoll: 1,
      modifier: modifier,
      dailyVoyage: !useTutorial && isVoyage(islandId),
      forced: useTutorial ? [1, 1, 1, 1, 1] : [],
      bonuses: { coin: 0, vision: 0, charge: 0, shop: 0 },
      log: []
    };
    state.ui.screen = "expedition";
    track("run_start", { island: islandId, tutorial: useTutorial, dice: state.dice.current });
    tutorialOn("start");
    commit(true);
    return { ok: true, run: state.run };
  }

  function chooseLane(index) {
    if (!state.run) return;
    state.run.lane = index;
    track("branch_choose", { island: state.run.islandId, lane: index });
    commit();
  }

  function roll(fixedValue) {
    if (!state.run) return { error: "Chưa có chuyến đi" };
    if (state.run.scene) return { error: "Hãy xử lý sự kiện trước" };
    if (state.run.completed) return { error: "Chuyến đi đã kết thúc" };
    applyRegen();
    if (state.dice.current < 1) return { error: "Đã hết dice" };

    var run = state.run;
    var node = currentNode(run);
    if (!node) return { error: "Bàn cờ lỗi" };
    if (node.next.length > 1 && run.lane === null) return { error: "Hãy chọn hướng đi" };

    var value;
    if (run.tutorial && run.forced.length) {
      value = run.forced.shift();
    } else if (fixedValue && fixedValue >= 1 && fixedValue <= 6) {
      if (state.fixed < 1) return { error: "Không có fixed dice" };
      state.fixed -= 1;
      value = fixedValue;
    } else {
      value = E.rollValue(Math.random);
    }

    spendDice(1);
    run.diceSpent += 1;
    run.rolls += 1;
    run.lastRoll = value;
    state.stats.rolls += 1;
    state.daily.missions.rolls += 1;
    addSeason(1);

    var board = boardFor(run);
    var path = E.movePath(board, run.position, value, run.lane);
    path.forEach(function (idx) {
      run.position = idx;
      if (run.visited.indexOf(idx) === -1) run.visited.push(idx);
    });
    run.lane = null;

    track("roll", { island: run.islandId, value: value, position: run.position, tutorial: run.tutorial });
    tutorialOn("roll");
    landOnTile();
    commit();
    return { value: value, path: path, node: currentNode(run) };
  }

  function landOnTile() {
    var run = state.run;
    var node = currentNode(run);
    if (!node) return;
    run.log.push(node.name);

    if (node.type === "finish") {
      completeRun();
      return;
    }
    if (node.type === "encounter") {
      run.scene = makeEncounter(node);
      track("tile_land", { island: run.islandId, type: node.type, node: node.id });
      return;
    }
    if (node.type === "boon") {
      run.scene = makeBoon(node);
      track("tile_land", { island: run.islandId, type: node.type, node: node.id });
      return;
    }
    if (node.type === "shop") {
      run.scene = makeShop(node);
      track("tile_land", { island: run.islandId, type: node.type, node: node.id });
      return;
    }
    if (node.type === "start") {
      run.scene = null;
      return;
    }

    var scene = makePassive(node);
    run.scene = scene;
    track("tile_land", { island: run.islandId, type: node.type, node: node.id });
  }

  function makePassive(node) {
    var run = state.run;
    var tier = run.tier;
    var reward = {};
    var title = node.name;
    var text = "";
    var labels = [];

    if (node.type === "coin") {
      var base = E.randInt(Math.random, D.REWARDS.coin[tier][0], D.REWARDS.coin[tier][1]);
      reward.coin = Math.round(base * coinMultiplier("coin", run));
      text = "Cargo trôi dạt vào mạn tàu. Kéo lên trước khi thủy triều đổi chiều.";
    } else if (node.type === "chest") {
      var chest = E.randInt(Math.random, D.REWARDS.chest[tier][0], D.REWARDS.chest[tier][1]);
      reward.coin = Math.round(chest * coinMultiplier("chest", run));
      reward.relic = 1;
      run.chestsOpened += 1;
      text = "Khóa rỉ bung ra, bên trong là chỗ hàng mà hải tặc bỏ lại.";
    } else if (node.type === "story") {
      reward.relic = 1;
      reward.coin = Math.round(30 * coinMultiplier("coin", run));
      text = "Một mảnh ký ức của vùng biển này hiện lên qua lớp sương.";
    } else if (node.type === "shrine") {
      if (state.dice.current >= E.diceCap(state.harbor)) {
        reward.coin = Math.round(60 * coinMultiplier("coin", run));
        text = "Thủy triều dâng lên. Khoang tàu đã đầy dice, nên miếu đổi thành coin.";
      } else {
        var diceGain = E.randInt(Math.random, 1, tier >= 3 ? 2 : 1);
        if (activeCrewBonus("refund") > 0 && Math.random() < activeCrewBonus("refund")) diceGain += 1;
        reward.dice = diceGain;
        text = "Thủy triều dâng lên, mang theo hơi thở của biển cả.";
      }
    } else if (node.type === "dice") {
      reward.dice = tier >= 3 ? 2 : 1;
      if (activeCrewBonus("refund") > 0 && Math.random() < activeCrewBonus("refund")) reward.dice += 1;
      text = "Một luồng gió thuận đẩy con tàu đi tiếp.";
    } else if (node.type === "material") {
      reward.part = 1;
      text = "Phụ tùng còn dùng được, đủ để vá thêm một góc cảng.";
    } else if (node.type === "mystery") {
      var roll = Math.random();
      if (roll < 0.4) {
        reward.coin = Math.round(E.randInt(Math.random, D.REWARDS.mystery[tier][0], D.REWARDS.mystery[tier][1]) * coinMultiplier("coin", run));
      } else if (roll < 0.65) {
        reward.dice = 1;
      } else if (roll < 0.85) {
        reward.part = 1;
      } else {
        reward.relic = 1;
      }
      text = "Một hiện tượng lạ giữa biển sương. Có thể là quà, có thể là trò đùa.";
    } else if (node.type === "gate") {
      reward.part = 1;
      reward.coin = Math.round(120 * coinMultiplier("coin", run));
      text = "Cánh cổng đá mở ra khi con tàu chạm vào. Bên trong là dấu vết của người đi trước.";
    } else {
      text = "Một khoảng lặng hiếm hoi giữa chuyến đi.";
    }

    labels = grant(reward, run);
    return {
      kind: "passive",
      tile: node.type,
      title: title,
      text: text,
      reward: reward,
      labels: labels,
      nodeId: node.id,
      actions: [{ id: "collect", label: "Nhận", variant: "primary" }]
    };
  }

  function makeEncounter(node) {
    var run = state.run;
    var power = E.crewPower(state.crew, state.crewSlots);
    var chargeBonus = activeCrewBonus("charge") + ((run.modifier && run.modifier.effect.charge) || 0) + ((run.bonuses && run.bonuses.charge) || 0);
    var p = E.pCharge(run.tier, power, chargeBonus);
    var params = E.encounterParams(run.tier, power, chargeBonus);
    params.p = p;
    params.pPress = E.clamp(p + 0.1, 0.4, 0.95);
    return {
      kind: "encounter",
      stage: 1,
      nodeId: node.id,
      title: node.name,
      params: params,
      labels: []
    };
  }

  function makeBoon(node) {
    var pool = D.BOONS.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return {
      kind: "boon",
      nodeId: node.id,
      title: node.name,
      text: "Ba điềm báo hiện lên trên mặt nước. Chỉ được chọn một.",
      offers: pool.slice(0, 3).map(function (b) {
        return { id: b.id, name: b.name, icon: b.icon, desc: b.desc };
      }),
      labels: []
    };
  }

  function makeShop(node) {
    var run = state.run;
    var slotBonus = (run.modifier && run.modifier.effect.shopSlot) || 0;
    var count = 3 + slotBonus;
    var pool = D.SHOP_ITEMS.slice();
    var offers = [];
    for (var i = 0; i < count && pool.length; i++) {
      var idx = Math.floor(Math.random() * pool.length);
      var item = pool.splice(idx, 1)[0];
      var bought = state.daily.shopBought[item.id] || 0;
      var price = E.shopPrice(item.price, state.harbor, run.modifier);
      if (run.bonuses && run.bonuses.shop) price = Math.max(1, Math.round(price * (1 - run.bonuses.shop)));
      offers.push({
        id: item.id,
        name: item.name,
        icon: item.icon,
        desc: item.desc,
        price: price,
        effect: item.effect,
        bought: bought,
        cap: item.cap,
        capReached: bought >= item.cap
      });
    }
    return { kind: "shop", nodeId: node.id, title: node.name, offers: offers, labels: [] };
  }

  function encounterSceneResult(title, text, labels) {
    return {
      kind: "result",
      title: title,
      text: text,
      labels: labels || [],
      actions: [{ id: "continue", label: "Tiếp tục", variant: "primary" }]
    };
  }

  function resolveScene(actionId) {
    var run = state.run;
    if (!run || !run.scene) return { error: "Không có sự kiện" };
    var scene = run.scene;

    if (scene.kind === "passive" || scene.kind === "result") {
      run.scene = null;
      tutorialOn("collect");
      track("scene_resolve", { type: scene.kind, tile: scene.tile || scene.kind });
      commit();
      return { ok: true, closed: true };
    }

    if (scene.kind === "finish") {
      run.scene = null;
      tutorialOn("finish");
      if (!run.tutorial || state.tutorial.done) {
        // The run is banked; return to sea chart.
      }
      state.run = null;
      state.ui.screen = "sea";
      commit(true);
      return { ok: true, closed: true, finished: true };
    }

    if (scene.kind === "boon") {
      if (actionId === "skip") {
        run.scene = null;
        commit();
        return { ok: true, closed: true };
      }
      var boon = scene.offers.find(function (o) { return o.id === actionId; });
      if (!boon) return { error: "Điềm báo không tồn tại" };
      var applied = applyBoon(boon.id, run);
      run.scene = encounterSceneResult("Điềm báo", applied.text, applied.labels);
      track("boon_choose", { id: boon.id, island: run.islandId });
      commit();
      return { ok: true, labels: applied.labels };
    }

    if (scene.kind === "shop") {
      if (actionId === "leave") {
        run.scene = null;
        commit();
        return { ok: true, closed: true };
      }
      var offer = scene.offers.find(function (o) { return o.id === actionId; });
      if (!offer) return { error: "Món không tồn tại" };
      if (offer.capReached) return { error: "Món này đã hết lượt hôm nay" };
      if (state.coin < offer.price) return { error: "Không đủ coin" };
      state.coin -= offer.price;
      state.daily.shopBought[offer.id] = (state.daily.shopBought[offer.id] || 0) + 1;
      grant(offer.effect, run);
      offer.bought = state.daily.shopBought[offer.id];
      offer.capReached = offer.bought >= offer.cap;
      track("shop_buy", { id: offer.id, price: offer.price, island: run.islandId });
      commit();
      return { ok: true, bought: true, labels: fleetLabels(offer.effect) };
    }

    if (scene.kind === "encounter") {
      return resolveEncounter(scene, actionId);
    }

    return { error: "Loại sự kiện không hỗ trợ" };
  }

  function applyBoon(id, run) {
    var def = D.BOONS.find(function (b) { return b.id === id; });
    if (!def) return { text: "Điềm báo tan biến.", labels: [] };
    if (!run.bonuses) run.bonuses = { coin: 0, vision: 0, charge: 0, shop: 0 };
    var fx = def.effect || {};
    var labels = [];
    if (fx.coin) { run.bonuses.coin += fx.coin; labels.push("+" + Math.round(fx.coin * 100) + "% coin"); }
    if (fx.vision) { run.bonuses.vision += fx.vision; labels.push("+" + fx.vision + " tầm nhìn"); }
    if (fx.charge) { run.bonuses.charge += fx.charge; labels.push("+" + Math.round(fx.charge * 100) + "% Charge"); }
    if (fx.shop) { run.bonuses.shop = Math.min(0.3, run.bonuses.shop + fx.shop); labels.push("-" + Math.round(fx.shop * 100) + "% shop"); }
    if (fx.dice) {
      state.dice.current += fx.dice;
      run.rewards.dice += fx.dice;
      labels.push("+" + fx.dice + " dice");
    }
    if (fx.part) labels = labels.concat(grant({ part: fx.part }, run));
    if (fx.relic) {
      var relic = addRelic(run.islandId, run);
      if (relic) labels.push("+" + relic.name);
    }
    return { text: def.result, labels: labels };
  }

  function fleetLabels(effect) {
    var out = [];
    if (effect.coin) out.push("+" + effect.coin + " coin");
    if (effect.dice) out.push("+" + effect.dice + " dice");
    if (effect.fixed) out.push("+1 fixed dice");
    if (effect.relic) out.push("+1 cổ vật");
    if (effect.part) out.push("+1 phụ tùng");
    return out;
  }

  function resolveEncounter(scene, actionId) {
    var run = state.run;
    var p = scene.params;
    var mult = coinMultiplier("encounter", run);

    if (scene.stage === 1) {
      if (actionId === "scout") {
        var gain = Math.round(p.scoutGain * 0.5 * mult);
        state.coin += gain;
        run.rewards.coin += gain;
        scene.stage = 2;
        scene.labels = ["+" + gain + " coin"];
        tutorialOn("scout");
        track("encounter_action", { action: "scout", island: run.islandId });
        commit();
        return { ok: true, stage: 2 };
      }
      if (actionId === "charge") {
        var success = Math.random() < p.p;
        if (success) {
          var reward = Math.round(p.reward * 1.2 * mult);
          state.coin += reward;
          run.rewards.coin += reward;
          run.encountersWon += 1;
          state.daily.missions.wins += 1;
          state.stats.encounters += 1;
          addSeason(3);
          run.scene = encounterSceneResult("Cú đánh táo bạo", "Con tàu lao thẳng qua sóng và cướp được chiến lợi phẩm.", ["+" + reward + " coin"]);
          track("encounter_result", { result: "win", action: "charge" });
        } else {
          var loss = Math.min(Math.round(state.coin * p.failLossPct), 400);
          state.coin = Math.max(0, state.coin - loss);
          run.encounterLoss = true;
          run.scene = encounterSceneResult("Cú đánh hụt", "Sóng lớn hất con tàu sang mạn, một phần coin trôi mất.", ["-" + loss + " coin"]);
          track("encounter_result", { result: "fail", action: "charge" });
        }
        tutorialOn("encounter");
        commit();
        return { ok: true };
      }
      if (actionId === "bribe") {
        if (state.coin < p.bribe) return { error: "Không đủ coin để mua chuộc" };
        state.coin -= p.bribe;
        var relic = addRelic(run.islandId, run);
        var labels = ["-" + p.bribe + " coin"];
        if (relic) labels.push("+" + relic.name);
        run.encountersWon += 1;
        state.daily.missions.wins += 1;
        addSeason(3);
        run.scene = encounterSceneResult("Mua chuộc", "Kẻ chặn đường nhận coin và lùi vào sương.", labels);
        tutorialOn("encounter");
        track("encounter_result", { result: "bribe" });
        commit();
        return { ok: true };
      }
      if (actionId === "retreat") {
        run.scene = null;
        tutorialOn("encounter");
        track("encounter_result", { result: "retreat" });
        commit();
        return { ok: true, closed: true };
      }
    }

    if (scene.stage === 2) {
      if (actionId === "strike") {
        var strike = Math.round(p.scoutGain * mult);
        state.coin += strike;
        run.rewards.coin += strike;
        run.encountersWon += 1;
        state.daily.missions.wins += 1;
        state.stats.encounters += 1;
        addSeason(3);
        run.scene = encounterSceneResult("Đòn chắc chắn", "Con tàu nép vào mạn đá và lấy đi những gì có thể.", ["+" + strike + " coin"]);
        tutorialOn("encounter");
        track("encounter_result", { result: "strike" });
        commit();
        return { ok: true };
      }
      if (actionId === "guard") {
        var guardLoss = Math.min(Math.round(state.coin * p.guardLossPct), p.guardLossCap);
        state.coin = Math.max(0, state.coin - guardLoss);
        state.dice.current += 1;
        run.rewards.dice += 1;
        if (guardLoss > 0) run.encounterLoss = true;
        run.scene = encounterSceneResult("Thủ thế", "Con tàu chịu một cú va mạnh nhưng giữ được đà và nhặt thêm một dice.", ["-" + guardLoss + " coin", "+1 dice"]);
        tutorialOn("encounter");
        track("encounter_result", { result: "guard" });
        commit();
        return { ok: true };
      }
      if (actionId === "press") {
        var win = Math.random() < p.pPress;
        if (win) {
          var big = Math.round(p.reward * mult);
          state.coin += big;
          run.rewards.coin += big;
          run.encountersWon += 1;
          state.daily.missions.wins += 1;
          state.stats.encounters += 1;
          addSeason(3);
          run.scene = encounterSceneResult("Áp sát", "Con tàu xuyên qua đội hình địch và lấy trọn chiến lợi phẩm.", ["+" + big + " coin"]);
          track("encounter_result", { result: "win", action: "press" });
        } else {
          var loss2 = Math.min(Math.round(state.coin * p.failLossPct), 400);
          state.coin = Math.max(0, state.coin - loss2);
          run.encounterLoss = true;
          run.scene = encounterSceneResult("Bị phản đòn", "Kế hoạch đổ vỡ, con tàu rút lui với vài vết vỡ.", ["-" + loss2 + " coin"]);
          track("encounter_result", { result: "fail", action: "press" });
        }
        tutorialOn("encounter");
        commit();
        return { ok: true };
      }
    }

    return { error: "Hành động không hợp lệ" };
  }

  function completeRun() {
    var run = state.run;
    if (!run || run.completed) return;
    var board = boardFor(run);
    run.completed = true;
    run.diceAtFinish = state.dice.current;
    run.stars = run.tutorial ? 1 : E.computeStars(run, board);

    var island = D.ISLANDS.find(function (i) { return i.id === run.islandId; });
    var record = state.islands[run.islandId] || { stars: 0, clears: 0 };
    var first = record.clears === 0;
    record.clears += 1;
    record.stars = Math.max(record.stars, run.stars);
    state.islands[run.islandId] = record;

    var fin = D.REWARDS.finish[run.tier] || D.REWARDS.finish[1];
    var reward = {
      coin: Math.round(fin.coin * coinMultiplier("coin", run)),
      relic: run.tutorial ? 0 : fin.relic,
      part: fin.part
    };
    if (first) reward.gem = 2;
    var labels = grant(reward, run);

    if (run.stars === 3) {
      state.part += 2;
      labels.push("+2 phụ tùng (3 sao)");
    }

    var xpRes = addXp(50 + (first ? 80 : 0) + run.stars * 10, true);
    if (xpRes.rankUp) labels.push("Thăng hạng R" + xpRes.rank);
    addSeason(20 + run.stars * 10);
    state.daily.missions.clears += 1;
    state.stats.islands += 1;

    track("run_end", {
      island: run.islandId,
      stars: run.stars,
      rolls: run.rolls,
      coin: run.rewards.coin,
      tutorial: run.tutorial
    });

    run.scene = {
      kind: "finish",
      title: island ? island.name : run.islandName,
      text: first ? "Tuyến hải trình đầu tiên đã mở. Bến cảng đang chờ vật liệu." : "Chuyến đi hoàn tất. Bạn có thể quay lại để cải thiện số sao.",
      stars: run.stars,
      labels: labels,
      summary: {
        coin: run.rewards.coin,
        relic: run.rewards.relic,
        part: run.rewards.part,
        rolls: run.rolls,
        diceLeft: run.diceAtFinish
      },
      actions: [{ id: "collect", label: "Về cảng", variant: "primary" }]
    };
  }

  function abandonRun() {
    if (!state.run) return;
    track("run_abandon", { island: state.run.islandId, position: state.run.position });
    state.run = null;
    state.ui.screen = "sea";
    commit(true);
  }

  /* ------------------------------------------------------------------ */
  /* Tutorial                                                            */
  /* ------------------------------------------------------------------ */

  function tutorialOn(event) {
    if (!state.run || !state.run.tutorial) return;
    var t = state.tutorial;
    if (event === "start" && t.step <= 2) t.step = 3;
    if (event === "roll") {
      if (t.step === 3) t.step = 4;
      else if (t.step === 5) t.step = 6;
      else if (t.step === 7) t.step = 8;
      else if (t.step === 10) t.step = 11;
      else if (t.step === 12) t.step = 13;
    }
    if (event === "collect") {
      if (t.step === 4) t.step = 5;
      else if (t.step === 6) t.step = 7;
      else if (t.step === 11) t.step = 12;
    }
    if (event === "scout" && t.step === 8) t.step = 9;
    if (event === "encounter" && (t.step === 8 || t.step === 9)) t.step = 10;
    if (event === "finish" && t.step === 13) {
      t.step = 14;
      if (!t.giftGiven) {
        t.giftGiven = true;
        state.coin += 500;
        if (root.FDT && root.FDT.UI) root.FDT.UI.toast("Quà khởi đầu: +500 coin để nâng Hải đăng", "🎁");
      }
    }
  }

  function advanceTutorial() {
    var t = state.tutorial;
    if (t.done) return;
    if (t.step >= 14) return;
    if (t.step === 0) t.step = 1;
    commit();
  }

  function setTutorialStep(step) {
    state.tutorial.step = step;
    commit();
  }

  function skipTutorial() {
    state.tutorial.done = true;
    state.tutorial.skipped = true;
    state.tutorial.step = 99;
    if (state.run && state.run.tutorial) {
      state.run = null;
      state.ui.screen = "sea";
    }
    track("tutorial_skip", {});
    commit(true);
  }

  function completeTutorial() {
    if (state.tutorial.done) return;
    state.tutorial.done = true;
    state.tutorial.step = 99;
    state.fixed += 1;
    track("tutorial_complete", {});
    if (root.FDT && root.FDT.UI) root.FDT.UI.toast("Hướng dẫn hoàn tất — +1 fixed dice", "🎓");
    commit(true);
  }

  /* ------------------------------------------------------------------ */
  /* Harbor / crew                                                       */
  /* ------------------------------------------------------------------ */

  function upgradeHarbor(id) {
    var def = D.HARBOR.find(function (h) { return h.id === id; });
    if (!def) return { error: "Công trình không tồn tại" };
    var level = state.harbor[id] || 1;
    var cost = E.harborCost(level);
    var partCost = E.harborPartCost(level);
    if (state.coin < cost) return { error: "Cần " + cost + " coin" };
    if (state.part < partCost) return { error: "Cần " + partCost + " phụ tùng" };
    state.coin -= cost;
    state.part -= partCost;
    state.harbor[id] = level + 1;
    addXp(10);
    track("harbor_upgrade", { id: id, level: level + 1, cost: cost, parts: partCost });
    if (level + 1 === def.milestoneL) {
      if (root.FDT && root.FDT.UI) root.FDT.UI.toast(def.name + " đạt mốc: " + def.milestone, "🏗️");
    }
    if (state.tutorial.step === 14 && !state.tutorial.done && id === "beacon") {
      completeTutorial();
    } else {
      commit();
    }    return { ok: true, level: level + 1, cost: cost };
  }

  function crewSlotLimit() {
    return E.maxCrewSlots(E.rankForXp(state.captainXp), state.harbor);
  }

  function crewUnlock(id) {
    var def = D.CREW.find(function (c) { return c.id === id; });
    if (!def) return { error: "Crew không tồn tại" };
    var c = state.crew[id];
    if (c.owned) return { error: "Đã tuyển" };
    if (def.unlock.type === "relic") {
      if (state.relic < def.unlock.cost) return { error: "Cần " + def.unlock.cost + " relic" };
      state.relic -= def.unlock.cost;
    }
    if (def.unlock.type === "harbor") {
      if (E.harborLevel(state.harbor) < def.unlock.level) return { error: "Cần Harbor L" + def.unlock.level };
    }
    c.owned = true;
    c.level = Math.max(1, c.level);
    if (state.crewSlots.length < crewSlotLimit()) state.crewSlots.push(id);
    track("crew_unlock", { id: id });
    commit();
    return { ok: true };
  }

  function crewUpgrade(id) {
    var c = state.crew[id];
    if (!c || !c.owned) return { error: "Chưa tuyển" };
    if (c.level >= 5) return { error: "Đã đạt cấp tối đa" };
    var cost = E.crewCost(c.level);
    if (state.coin < cost) return { error: "Cần " + cost + " coin" };
    state.coin -= cost;
    c.level += 1;
    addXp(5);
    track("crew_upgrade", { id: id, level: c.level, cost: cost });
    commit();
    return { ok: true };
  }

  function setCrewSlot(index, id) {
    var limit = crewSlotLimit();
    if (index < 0 || index >= limit) return { error: "Slot chưa mở" };
    if (id && (!state.crew[id] || !state.crew[id].owned)) return { error: "Chưa tuyển crew này" };
    var slots = state.crewSlots.slice(0, limit);
    while (slots.length < limit) slots.push(null);
    if (id) {
      var existing = slots.indexOf(id);
      if (existing !== -1 && existing !== index) slots[existing] = null;
    }
    slots[index] = id || null;
    state.crewSlots = slots;
    track("crew_slot", { index: index, id: id || "" });
    commit();
    return { ok: true };
  }

  /* ------------------------------------------------------------------ */
  /* Shop / monetization                                                 */
  /* ------------------------------------------------------------------ */

  function shopItem(id) {
    return D.SHOP_ITEMS.find(function (i) { return i.id === id; });
  }

  function buyShopItem(id) {
    var item = shopItem(id);
    if (!item) return { error: "Món không tồn tại" };
    var bought = state.daily.shopBought[id] || 0;
    if (bought >= item.cap) return { error: "Đã hết lượt hôm nay" };
    var price = E.shopPrice(item.price, state.harbor, null);
    if (state.coin < price) return { error: "Cần " + price + " coin" };
    state.coin -= price;
    state.daily.shopBought[id] = bought + 1;
    var labels = grant(item.effect, null);
    track("shop_buy", { id: id, price: price });
    commit();
    return { ok: true, labels: labels };
  }

  function buyCosmetic(id) {
    var cos = D.COSMETICS.find(function (c) { return c.id === id; });
    if (!cos) return { error: "Không tồn tại" };
    if (state.cosmetics.owned.indexOf(id) !== -1) {
      state.cosmetics.ship = id;
      commit();
      return { ok: true, equipped: true };
    }
    if (state.gem < cos.price) return { error: "Cần " + cos.price + " đá" };
    state.gem -= cos.price;
    state.cosmetics.owned.push(id);
    state.cosmetics.ship = id;
    track("cosmetic_buy", { id: id, price: cos.price });
    commit();
    return { ok: true };
  }

  function buyGemPack(id) {
    var pack = D.GEM_PACKS.find(function (p) { return p.id === id; });
    if (!pack) return { error: "Gói không tồn tại" };
    state.gem += pack.gems;
    track("iap_mock", { id: id, gems: pack.gems });
    commit();
    return { ok: true, gems: pack.gems };
  }

  function unlockPremium() {
    if (state.season.premium) return { error: "Đã mở" };
    if (state.gem < B.premiumGems) return { error: "Cần " + B.premiumGems + " đá" };
    state.gem -= B.premiumGems;
    state.season.premium = true;
    track("premium_unlock", {});
    commit();
    return { ok: true };
  }

  /* ------------------------------------------------------------------ */
  /* Daily / season                                                      */
  /* ------------------------------------------------------------------ */

  function claimLogin() {
    ensureDaily(state);
    if (state.daily.loginClaimed) return { error: "Hôm nay đã nhận" };
    var today = E.todayKey();
    var diff = E.dayDiff(state.login.lastClaimDate, today);
    var streak;
    if (!state.login.lastClaimDate || diff > 1) streak = 1;
    else streak = (state.login.streak % 7) + 1;
    var reward = D.LOGIN_REWARDS[streak - 1] || D.LOGIN_REWARDS[0];
    var labels = grant(reward, null);
    state.login.streak = streak;
    state.login.lastClaimDate = today;
    state.daily.loginClaimed = true;
    addSeason(10);
    track("login_claim", { streak: streak });
    commit();
    return { ok: true, streak: streak, reward: labels };
  }

  function claimMission(id) {
    ensureDaily(state);
    var def = D.DAILY_MISSIONS.find(function (m) { return m.id === id; });
    if (!def) return { error: "Nhiệm vụ không tồn tại" };
    if (state.daily.missions.claimed.indexOf(id) !== -1) return { error: "Đã nhận" };
    if ((state.daily.missions[id] || 0) < def.target) return { error: "Chưa hoàn thành" };
    var labels = grant(def.reward, null);
    state.daily.missions.claimed.push(id);
    addSeason(15);
    track("mission_claim", { id: id });
    commit();
    return { ok: true, reward: labels };
  }

  function seasonTierReached() {
    return E.seasonTier(state.season.points);
  }

  function claimSeason(premium, tier) {
    var reached = seasonTierReached();
    if (tier > reached) return { error: "Chưa đạt mốc" };
    if (premium && !state.season.premium) return { error: "Chưa mở premium" };
    var arr = premium ? state.season.premClaimed : state.season.freeClaimed;
    if (arr.indexOf(tier) !== -1) return { error: "Đã nhận" };
    var reward = D.seasonReward(tier, premium);
    var labels = grant(reward, null);
    arr.push(tier);
    track("season_claim", { tier: tier, premium: premium });
    commit();
    return { ok: true, reward: labels };
  }

  function setShip(id) {
    if (state.cosmetics.owned.indexOf(id) === -1) return { error: "Chưa sở hữu" };
    state.cosmetics.ship = id;
    commit();
    return { ok: true };
  }

  /* ------------------------------------------------------------------ */
  /* Settings / save                                                     */
  /* ------------------------------------------------------------------ */

  function toggleSetting(key) {
    if (!(key in state.settings)) return;
    state.settings[key] = !state.settings[key];
    commit();
  }

  function exportSave() {
    return JSON.stringify(state, null, 2);
  }

  function importSave(json) {
    try {
      var raw = JSON.parse(json);
      if (!raw || typeof raw !== "object") return { error: "Dữ liệu không hợp lệ" };
      state = migrate(raw);
      ensureDaily(state);
      applyRegen();
      persist(true);
      emit();
      return { ok: true };
    } catch (e) {
      return { error: "Không đọc được save" };
    }
  }

  function resetGame() {
    state = defaults(now());
    storageRemove(B.saveKey);
    track("reset_game", {});
    persist(true);
    emit();
  }

  function tick() {
    if (!state) return;
    var before = state.dice.current;
    var r = E.regenDice(state.dice, now(), state.harbor);
    if (r.current !== before || r.gained > 0) {
      state.dice.current = r.current;
      state.dice.lastRegenAt = r.lastRegenAt;
      persist();
      emit();
    }
  }

  function init() {
    var raw = storageGet(B.saveKey);
    var parsed = null;
    if (raw) {
      try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
    }
    state = parsed ? migrate(parsed) : defaults(now());
    ensureDaily(state);
    applyRegen();
    if (raw && state.run && !state.run.scene && state.run.completed) state.run = null;
    if (state.run) state.ui.screen = "expedition";
    track("app_open", { tutorial: state.tutorial.done });
    persist(true);
    return state;
  }

  function getState() { return state; }

  function setSelectedIsland(id) {
    state.ui.selectedIsland = id;
    persist();
    emit();
  }

  function setScreen(screen) {
    state.ui.screen = screen;
    persist();
    emit();
  }

  root.FDT.Store = {
    init: init,
    getState: getState,
    subscribe: subscribe,
    tick: tick,
    startRun: startRun,
    roll: roll,
    chooseLane: chooseLane,
    resolveScene: resolveScene,
    abandonRun: abandonRun,
    upgradeHarbor: upgradeHarbor,
    crewUnlock: crewUnlock,
    crewUpgrade: crewUpgrade,
    setCrewSlot: setCrewSlot,
    crewSlotLimit: crewSlotLimit,
    buyShopItem: buyShopItem,
    buyCosmetic: buyCosmetic,
    buyGemPack: buyGemPack,
    unlockPremium: unlockPremium,
    claimLogin: claimLogin,
    claimMission: claimMission,
    claimSeason: claimSeason,
    seasonTierReached: seasonTierReached,
    setShip: setShip,
    toggleSetting: toggleSetting,
    exportSave: exportSave,
    importSave: importSave,
    resetGame: resetGame,
    setSelectedIsland: setSelectedIsland,
    setScreen: setScreen,
    advanceTutorial: advanceTutorial,
    setTutorialStep: setTutorialStep,
    skipTutorial: skipTutorial,
    completeTutorial: completeTutorial,
    voyageIslandId: voyageIslandId,
    isVoyage: isVoyage,
    coinMultiplier: coinMultiplier,
    partMultiplier: partMultiplier,
    boardFor: boardFor,
    currentNode: currentNode,
    readAnalytics: readAnalytics,
    clearAnalytics: clearAnalytics,
    exportAnalytics: function () { return JSON.stringify(readAnalytics(), null, 2); },
    readCrashes: readCrashes,
    track: track,
    logCrash: logCrash,
    flush: flush,
    _setStateForTest: function (s) { state = s; }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
