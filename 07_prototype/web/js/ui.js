/*
 * Fantasy Dice Tales — UI layer.
 */
(function (root) {
  "use strict";

  var D = root.FDT.Data;
  var E = root.FDT.Engine;
  var S = root.FDT.Store;
  var A = root.FDT.Audio;
  var B = D.BAL;

  var screen = "sea";
  var modal = null;
  var busy = false;
  var lastRoll = 1;
  var toastSeq = 0;
  var tutorialTimer = null;
  var lastScreen = null;
  var lastModalType = null;
  var modalScroll = 0;

  var ART = {
    coin: "assets/coin.svg",
    story: "assets/art/scene-story.svg",
    chest: "assets/art/icon-chest.svg",
    shrine: "assets/art/scene-shrine.svg",
    shop: "assets/art/scene-shop.svg",
    boon: "assets/art/scene-boon.svg",
    encounter: "assets/art/scene-monster.svg",
    finish: "assets/art/scene-finish.svg",
    gate: "assets/art/scene-shrine.svg",
    material: "assets/art/scene-treasure.svg",
    mystery: "assets/art/scene-story.svg",
    dice: "assets/art/icon-dice.svg",
    start: "assets/art/icon-ship.svg"
  };

  var PIPS = {
    1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]
  };

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n) { return E.formatNum(n); }
  function clampi(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  function starsHtml(n, max) {
    var out = "";
    for (var i = 0; i < (max || 3); i++) out += '<span class="star ' + (i < n ? "on" : "off") + '">★</span>';
    return out;
  }

  function rewardChips(labels) {
    if (!labels || !labels.length) return "";
    return '<div class="chips">' + labels.map(function (l) {
      return '<span class="chip reward">' + esc(l) + '</span>';
    }).join("") + "</div>";
  }

  function tileOf(type) { return D.TILES[type] || { label: type, icon: "?", color: "#fff" }; }

  function coinIco(cls) {
    return '<img class="ico-img ' + (cls || "") + '" src="assets/coin.svg" alt="" aria-hidden="true">';
  }

  function tileIcon(type) {
    if (type === "start") return "⚓";
    var src = {
      coin: "assets/coin.svg",
      chest: "assets/art/icon-chest.svg",
      dice: "assets/art/icon-dice.svg",
      finish: "assets/art/icon-crown.svg"
    }[type];
    if (src) return '<img class="node-img" src="' + src + '" alt="" aria-hidden="true">';
    return tileOf(type).icon;
  }

  function sceneEmblem(sc) {
    if (sc.kind === "encounter") return "⚔️";
    if (sc.kind === "shop") return "🛒";
    if (sc.kind === "boon") return "🎴";
    if (sc.kind === "finish") return '<img src="assets/art/icon-crown.svg" alt="">';
    if (sc.kind === "result") return "⚔️";
    var src = {
      coin: "assets/coin.svg",
      chest: "assets/art/icon-chest.svg",
      story: "assets/art/icon-gem.svg",
      dice: "assets/art/icon-dice.svg"
    }[sc.tile];
    if (src) return '<img src="' + src + '" alt="">';
    return tileOf(sc.tile).icon;
  }

  /* ------------------------------------------------------------------ */
  /* Render core                                                         */
  /* ------------------------------------------------------------------ */

  function init() {
    S.init();
    var s = S.getState();
    if (s.tutorial.step === 14 && !s.tutorial.done) s.ui.screen = "harbor";
    screen = s.ui.screen || "sea";
    applySettings(s);
    bind();
    S.subscribe(function () { render(); });
    render();
    setInterval(function () { S.tick(); updateTimers(); }, 1000);
  }

  function applySettings(s) {
    document.body.classList.toggle("reduce-motion", !s.settings.motion);
    document.body.classList.toggle("fast-mode", !!s.settings.fast);
    A.setSfx(s.settings.sfx);
    A.setBgm(s.settings.bgm);
  }

  function render() {
    var s = S.getState();
    if (!s) return;
    var prevScreen = lastScreen;
    var scrollY = window.scrollY || 0;
    screen = s.ui.screen || "sea";
    document.body.classList.toggle("in-run", screen === "expedition");
    document.body.dataset.screen = screen;
    applySettings(s);
    var app = $("#app");
    if (!app) return;
    app.innerHTML =
      renderTop(s) +
      '<main id="screen" class="screen-wrap">' + renderScreen(s) + "</main>" +
      renderNav(s);
    if (prevScreen === screen) window.scrollTo(0, scrollY);
    else window.scrollTo(0, 0);
    lastScreen = screen;
    renderScene(s);
    renderModal(s);
    renderTutorial(s);
    var hasOverlay = !!modal || !!(s.run && s.run.scene) || (!s.tutorial.done && s.tutorial.step === 0);
    document.body.classList.toggle("locked", hasOverlay);
    updateTimers();
    syncNav();
  }

  function renderScreen(s) {
    if (screen === "expedition" && s.run) return viewExpedition(s);
    if (screen === "harbor") return viewHarbor(s);
    if (screen === "crew") return viewCrew(s);
    if (screen === "shop") return viewShop(s);
    return viewSea(s);
  }

  function renderTop(s) {
    var timer = "";
    if (s.dice.current < E.diceCap(s.harbor)) {
      timer = '<span class="res-timer" id="diceTimer">+1 ' + E.formatTime(E.diceCountdown(s.dice, Date.now(), s.harbor)) + "</span>";
    } else {
      timer = '<span class="res-timer full">đầy</span>';
    }
    var inRun = screen === "expedition";
    var resTag = inRun ? "div" : "button";
    var resAttr = inRun ? "" : ' data-action="nav:shop"';
    var menu = inRun ? "" : '<button class="icon-btn" data-action="menu" aria-label="Mở menu">☰</button>';
    return (
      '<header class="topbar">' +
        '<div class="brand">' +
          '<span class="brand-kicker">FANTASY DICE TALES</span>' +
          '<h1>Tidebound <em>Fortune</em></h1>' +
        "</div>" +
        menu +
      "</header>" +
      '<div class="resbar">' +
        "<" + resTag + ' class="res dice"' + resAttr + ' aria-label="Dice, mở shop">' +
          '<span class="res-ico">🎲</span>' +
          '<span class="res-main"><b>' + s.dice.current + '</b><small>dice</small></span>' +
          timer +
        "</" + resTag + ">" +
        "<" + resTag + ' class="res coin"' + resAttr + ' aria-label="Coin, mở shop">' +
          '<span class="res-ico">' + coinIco("lg") + '</span>' +
          '<span class="res-main"><b>' + fmt(s.coin) + '</b><small>coin</small></span>' +
        "</" + resTag + ">" +
        "<" + resTag + ' class="res gem"' + resAttr + ' aria-label="Đá, mở shop">' +
          '<span class="res-ico">💎</span>' +
          '<span class="res-main"><b>' + fmt(s.gem) + '</b><small>đá</small></span>' +
        "</" + resTag + ">" +
      "</div>"
    );
  }

  function renderNav(s) {
    var items = [
      { id: "sea", icon: "🧭", label: "Biển" },
      { id: "harbor", icon: "🏗️", label: "Cảng" },
      { id: "crew", icon: "🧑", label: "Crew" },
      { id: "shop", icon: "🛒", label: "Shop" }
    ];
    var unread = !s.daily.loginClaimed || D.DAILY_MISSIONS.some(function (m) {
      return s.daily.missions[m.id] >= m.target && s.daily.missions.claimed.indexOf(m.id) === -1;
    });
    return '<nav class="bottom-nav" aria-label="Điều hướng">' + items.map(function (i) {
      return '<button class="nav-btn ' + (screen === i.id ? "active" : "") + '" data-action="nav:' + i.id + '">' +
        '<span class="nav-ico">' + i.icon + "</span><span>" + i.label + "</span>" +
        (i.id === "sea" && unread ? '<i class="dot"></i>' : "") +
        "</button>";
    }).join("") + "</nav>";
  }

  function syncNav() {
    $$(".nav-btn").forEach(function (b) {
      var id = (b.getAttribute("data-action") || "").split(":")[1];
      b.classList.toggle("active", id === screen);
    });
  }

  function updateTimers() {
    var s = S.getState();
    if (!s) return;
    var el = document.getElementById("diceTimer");
    if (!el) return;
    if (s.dice.current >= E.diceCap(s.harbor)) {
      el.textContent = "đầy";
      el.classList.add("full");
    } else {
      el.textContent = "+1 " + E.formatTime(E.diceCountdown(s.dice, Date.now(), s.harbor));
      el.classList.remove("full");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Sea chart                                                           */
  /* ------------------------------------------------------------------ */

  function viewSea(s) {
    var selected = D.ISLANDS.find(function (i) { return i.id === s.ui.selectedIsland; }) || D.ISLANDS[0];
    var unlocked = E.islandUnlocked(s, selected);
    var totalStars = D.ISLANDS.reduce(function (n, i) { return n + ((s.islands[i.id] && s.islands[i.id].stars) || 0); }, 0);
    var goal = nextGoal(s, totalStars);
    var voyageId = S.voyageIslandId();
    var voyage = D.ISLANDS.find(function (i) { return i.id === voyageId; });
    var loginReady = !s.daily.loginClaimed;
    var missionReady = D.DAILY_MISSIONS.filter(function (m) {
      return s.daily.missions[m.id] >= m.target && s.daily.missions.claimed.indexOf(m.id) === -1;
    }).length;

    var pins = D.ISLANDS.map(function (island) {
      var rec = s.islands[island.id] || { stars: 0 };
      var isLocked = !E.islandUnlocked(s, island).ok;
      var isVoyage = island.id === voyageId;
      return (
        '<button class="island-pin ' + (island.id === selected.id ? "active " : "") + (isLocked ? "locked " : "") + '"' +
          ' style="left:' + island.world.x + "%;top:" + island.world.y + '%"' +
          ' data-action="select-island:' + island.id + '"' +
          (island.id === "shoals" ? ' data-tour="island-shoals"' : "") +
          ' aria-label="' + esc(island.name) + '">' +
          '<span class="pin-art" style="background-image:url(\'' + island.preview + '\')"></span>' +
          '<span class="pin-stars ' + ((rec.stars || 0) === 0 ? "zero" : "") + '"><i>★</i>' + (rec.stars || 0) + "/3</span>" +
          '<span class="pin-label">' + esc(island.viName) + "</span>" +
          (isVoyage ? '<span class="pin-badge">×1.5</span>' : "") +
          (isLocked ? '<span class="pin-lock">🔒</span>' : "") +
        "</button>"
      );
    }).join("");

    var poly = D.ISLANDS.map(function (i) { return i.world.x + "," + i.world.y; }).join(" ");

    var selRec = s.islands[selected.id] || { stars: 0, clears: 0 };
    var mod = E.modifierFor(E.todayKey(), selected.id);
    var relicProg = E.relicProgress(s, selected);
    var canSail = unlocked.ok && s.dice.current > 0;
    var ctaText = !unlocked.ok ? unlocked.reason : (s.dice.current < 1 ? "Cần 1 dice" : (s.tutorial.done ? "Ra khơi" : "Bắt đầu chuyến mở đầu"));

    return (
      '<section class="sea">' +
        '<div class="goal-card">' +
          '<div class="goal-copy"><span class="kicker">Mục tiêu hiện tại</span><h2>' + esc(goal.title) + "</h2>" +
          '<p>' + esc(goal.text) + "</p></div>" +
          '<div class="goal-ring"><b>' + goal.value + '</b><small>' + goal.unit + "</small></div>" +
        "</div>" +

        '<button class="daily-strip" data-action="modal:missions">' +
          '<span class="daily-ico">📅</span>' +
          '<span class="daily-main"><b>' + (loginReady ? "Quà đăng nhập đang chờ" : "Nhiệm vụ hôm nay") + "</b>" +
          "<small>" + (missionReady ? missionReady + " nhiệm vụ có thể nhận" : "Chuyến hải trình: " + esc(voyage.viName) + " ×1.5") + "</small></span>" +
          '<span class="chev">›</span>' +
        "</button>" +

        '<div class="sea-map">' +
          '<div class="sea-glow a"></div><div class="sea-glow b"></div>' +
          '<svg class="sea-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
            '<polyline points="' + poly + '" fill="none" stroke="rgba(245,196,81,.55)" stroke-width="1.6" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>' +
          "</svg>" +
          pins +
          '<span class="ship-token ship-' + esc(s.cosmetics.ship.replace("ship_", "")) + '" style="left:' + selected.world.x + "%;top:" + selected.world.y + '%">🚢</span>' +
          '<div class="map-caption">Quần đảo San Hô — Chương 1–2</div>' +
        "</div>" +

        '<div class="sea-action">' +
          '<div class="sea-action-copy"><span class="kicker">Đảo đang chọn</span><b>' + esc(selected.viName) + "</b>" +
            '<small>' + starsHtml(selRec.stars || 0) + " · " + mod.icon + " " + esc(mod.name) + "</small></div>" +
          '<button class="btn primary" data-action="sail" data-tour="sail" ' + (canSail ? "" : "disabled") + ">" + esc(ctaText) + "</button>" +
        "</div>" +

        '<article class="island-card">' +
          '<div class="island-art" style="background-image:url(\'' + selected.preview + '\')">' +
            '<div class="island-art-shade"></div>' +
            '<div class="island-art-top"><span class="chip glass">Chương ' + selected.chapter + "</span>" +
              (selected.id === voyageId ? '<span class="chip gold">Chuyến ×1.5</span>' : "") + "</div>" +
            '<div class="island-art-title"><span>' + esc(selected.name) + "</span><small>" + esc(selected.viName) + " · " + esc(selected.subtitle) + "</small></div>" +
          "</div>" +
          '<div class="island-body">' +
            '<div class="island-stats">' +
              '<div><span>Sao</span><b>' + starsHtml(selRec.stars || 0) + "</b></div>" +
              '<div><span>Cổ vật</span><b>' + relicProg.own + "/" + relicProg.total + "</b></div>" +
              '<div><span>Modifier</span><b class="mod">' + mod.icon + " " + esc(mod.name) + "</b></div>" +
            "</div>" +
            '<p class="island-summary">' + esc(selected.summary) + "</p>" +
            '<div class="island-reward"><span>Phần thưởng meta</span><b>' + esc(selected.reward) + "</b></div>" +
            (unlocked.ok ? "" : '<p class="hint">' + esc(unlocked.reason) + "</p>") +
          "</div>" +
        "</article>" +

        '<div class="quick-grid">' +
          '<button class="quick-card" data-action="nav:harbor"><span>🏗️</span><b>Harbor L' + E.harborLevel(s.harbor) + "</b><small>" + totalHarborLevels(s) + "/50 cấp công trình</small></button>" +
          '<button class="quick-card" data-action="nav:crew"><span>🧑</span><b>' + crewSummary(s) + "</b><small>" + E.crewPower(s.crew, s.crewSlots) + " crew power</small></button>" +
          '<button class="quick-card" data-action="modal:collection"><span>📚</span><b>' + relicTotal(s) + "/" + (D.ISLANDS.length * 3) + " cổ vật</b><small>Bộ sưu tập biển</small></button>" +
          '<button class="quick-card" data-action="modal:season"><span>🎫</span><b>Mùa 1 · T' + S.seasonTierReached() + "</b><small>" + fmt(s.season.points) + " điểm mùa</small></button>" +
        "</div>" +

        '<p class="footnote">Bản demo dùng asset tạm. Mọi hệ thống đã chạy local, có save tự động.</p>' +
      "</section>"
    );
  }

  function nextGoal(s, totalStars) {
    var locked = D.ISLANDS.find(function (i) { return !E.islandUnlocked(s, i).ok; });
    if (locked) {
      var u = locked.unlock || { type: "none" };
      var value = 0;
      var unit = "";
      if (u.type === "stars") {
        value = Math.min(u.count, ((s.islands[u.island] && s.islands[u.island].stars) || 0));
        unit = "/" + u.count + " sao";
      } else if (u.type === "all-stars") {
        value = (u.islands || []).filter(function (id) {
          return ((s.islands[id] && s.islands[id].stars) || 0) >= u.count;
        }).length;
        unit = "/" + (u.islands || []).length + " đảo";
      }
      return { title: "Mở " + locked.viName, text: u.text, value: value, unit: unit };
    }
    var maxStars = D.ISLANDS.length * 3;
    if (totalStars < maxStars) {
      return { title: "Chinh phục " + maxStars + " sao", text: "Cải thiện số sao bằng cách mở rương và giữ dice.", value: totalStars, unit: "/" + maxStars + " sao" };
    }
    var maxRelics = D.ISLANDS.length * 3;
    if (relicTotal(s) < maxRelics) {
      return { title: "Hoàn thiện bộ sưu tập", text: "Thu thập đủ " + maxRelics + " cổ vật của hai chương.", value: relicTotal(s), unit: "/" + maxRelics };
    }
    if (E.harborLevel(s.harbor) < 5) {
      return { title: "Nâng Harbor lên L5", text: "Nâng các công trình để mở khóa biển sâu.", value: Math.min(5, E.harborLevel(s.harbor)), unit: "/5 L" };
    }
    return { title: "Huyền thoại biển", text: "Mọi tuyến hải trình đã mở. Hãy chinh phục 3 sao mọi đảo.", value: maxStars, unit: "/" + maxStars + " sao" };
  }

  function totalHarborLevels(s) {
    return D.HARBOR.reduce(function (n, h) { return n + (s.harbor[h.id] || 1); }, 0);
  }
  function relicTotal(s) {
    var n = 0;
    D.ISLANDS.forEach(function (i) { n += (s.collection[i.relicSet] || []).length; });
    return n;
  }
  function crewSummary(s) {
    var owned = D.CREW.filter(function (c) { return s.crew[c.id] && s.crew[c.id].owned; }).length;
    return owned + "/" + D.CREW.length + " crew";
  }

  /* ------------------------------------------------------------------ */
  /* Expedition                                                          */
  /* ------------------------------------------------------------------ */

  function nodeBounds(nodes) {
    var xs = nodes.map(function (n) { return n.x; });
    var ys = nodes.map(function (n) { return n.y; });
    return { minX: Math.min.apply(null, xs), maxX: Math.max.apply(null, xs), minY: Math.min.apply(null, ys), maxY: Math.max.apply(null, ys) };
  }

  function nodePos(node, bounds) {
    var dx = bounds.maxX - bounds.minX || 1;
    var dy = bounds.maxY - bounds.minY || 1;
    return {
      x: 10 + ((node.x - bounds.minX) / dx) * 80,
      y: 8 + ((node.y - bounds.minY) / dy) * 84
    };
  }

  function viewExpedition(s) {
    var run = s.run;
    if (!run) return viewSea(s);
    var board = S.boardFor(run);
    var node = S.currentNode(run);
    var visited = new Set(run.visited || []);
    var vision = E.fogVision(s.harbor) + ((run.modifier && run.modifier.effect.vision) || 0) + ((run.bonuses && run.bonuses.vision) || 0);
    vision = Math.max(2, vision);
    var visible = E.visibleSet(board, run.position, vision);
    var bounds = nodeBounds(board.nodes);
    var pos = {};
    board.nodes.forEach(function (n) { pos[n.id] = nodePos(n, bounds); });

    var links = "";
    board.nodes.forEach(function (n) {
      (n.next || []).forEach(function (nextId) {
        var a = pos[n.id], b = pos[nextId];
        if (!a || !b) return;
        var seen = visited.has(n.id) && visited.has(nextId);
        var fog = !seen && !visible.has(nextId);
        links += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" class="link ' + (seen ? "seen " : "") + (fog ? "fog" : "") + '" vector-effect="non-scaling-stroke"/>';
      });
    });

    var tiles = board.nodes.map(function (n) {
      var p = pos[n.id];
      var t = tileOf(n.type);
      var isCurrent = n.id === run.position;
      var isVisited = visited.has(n.id);
      var isFog = !isVisited && !visible.has(n.id);
      var isNext = !isFog && !isCurrent && (node.next || []).indexOf(n.id) !== -1;
      return '<div class="node ' + (isCurrent ? "current " : "") + (isVisited ? "visited " : "") + (isFog ? "fog " : "") + (isNext ? "next " : "") + '"' +
        ' style="left:' + p.x + "%;top:" + p.y + "%;--tile:'" + t.color + '"' +
        ' data-node="' + n.id + '" aria-label="' + esc(isFog ? "Ô chưa khám phá" : t.label + ": " + n.name) + '">' +
        '<span class="node-icon">' + (isFog ? "?" : tileIcon(n.type)) + "</span>" +
        (isFog ? "" : '<span class="node-name">' + esc(n.name) + "</span>") +
        (isVisited && !isCurrent ? '<i class="node-check">✓</i>' : "") +
      "</div>";
    }).join("");

    var tokenP = pos[run.position];
    var branch = "";
    if (node && node.next && node.next.length > 1 && run.lane === null && !run.scene && !run.completed) {
      branch = '<div class="branch-panel"><div class="branch-head"><b>Chọn hải trình</b><span>Hai lối, hai phần thưởng khác nhau</span></div><div class="branch-grid">' +
        node.next.map(function (nextId, i) {
          var laneNodes = E.movePath(board, run.position, 3, i).map(function (id) { return board.nodes[id]; });
          return '<button class="branch-card" data-action="lane:' + i + '">' +
            '<span class="branch-tag">Lối ' + (i + 1) + "</span>" +
            '<div class="branch-path">' + laneNodes.map(function (n) {
              var t = tileOf(n.type);
              return '<span class="branch-node" style="--tile:' + t.color + '">' + tileIcon(n.type) + "</span>";
            }).join("") + "</div>" +
            '<small>' + laneNodes.map(function (n) { return esc(n.name); }).join(" → ") + "</small>" +
          "</button>";
        }).join("") + "</div></div>";
    }

    var canRoll = !run.scene && !run.completed && s.dice.current > 0 && !busy && !(node && node.next.length > 1 && run.lane === null);
    var rollLabel = busy ? "Đang gieo..." : (s.dice.current < 1 ? "Hết dice" : "Gieo xúc xắc");
    var progress = Math.round((run.position / Math.max(1, board.nodes.length - 1)) * 100);
    var mod = run.modifier;
    var capDice = E.diceCap(s.harbor);
    var diceLabel = s.dice.current > capDice ? String(s.dice.current) : s.dice.current + "/" + capDice;
    var diceFace = '<div id="diceFace" class="dice-face ' + (busy ? "rolling" : "") + '" aria-live="polite">' +
      Array.from({ length: 9 }).map(function (_, i) {
        return "<span" + ((PIPS[run.lastRoll || lastRoll] || []).indexOf(i) !== -1 || busy ? ' class="on"' : "") + "></span>";
      }).join("") + "</div>";

    return (
      '<section class="expedition">' +
        '<div class="run-head">' +
          '<button class="icon-btn" data-action="run-exit" aria-label="Rời chuyến đi">‹</button>' +
          '<div class="run-title"><span class="kicker">' + (run.tutorial ? "Chuyến mở đầu" : "Hải trình") + "</span>" +
            "<h2>" + esc(run.islandName) + "</h2><small>" + esc(run.viName || "") + "</small></div>" +
          '<div class="run-dice"><span>🎲</span><b>' + s.dice.current + "</b></div>" +
        "</div>" +

        '<div class="run-meta">' +
          '<div class="run-progress"><i style="width:' + progress + '%"></i></div>' +
          '<div class="run-pills">' +
            '<span class="chip">Ô ' + (run.position + 1) + "/" + board.nodes.length + "</span>" +
            '<span class="chip">' + fmt(run.rewards.coin) + " coin</span>" +
            '<span class="chip">' + (run.rewards.relic || 0) + " cổ vật</span>" +
            (mod ? '<span class="chip mod" title="' + esc(mod.desc) + '">' + mod.icon + " " + esc(mod.name) + "</span>" : "") +
          "</div>" +
        "</div>" +

        '<div class="board" id="board" style="background-image:linear-gradient(180deg,rgba(4,15,32,.18),rgba(4,15,32,.55)),url(\'' + board.boardBg + '\')">' +
          '<div class="board-vignette"></div>' +
          '<svg class="board-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + links + "</svg>" +
          tiles +
          '<div class="token" style="left:' + tokenP.x + "%;top:" + tokenP.y + '%" aria-label="Tàu của bạn">🚢</div>' +
          '<div class="board-badge">Tầm nhìn ' + vision + " ô</div>" +
        "</div>" +

        branch +
        (run.scene ? "" :
          '<div class="roll-dock">' +
            '<div class="dice-card">' + diceFace +
              '<div class="dice-info"><span>Dice</span><b>' + diceLabel + "</b>" +
              (s.fixed > 0 ? '<button class="mini-btn" data-tour="fixed" data-action="fixed-open">Fixed ×' + s.fixed + "</button>" : "") +
              "</div>" +
            "</div>" +
            '<button class="roll-btn" data-action="roll" data-tour="roll" ' + (canRoll ? "" : "disabled") + ">" +
              '<span>' + esc(rollLabel) + "</span><small>" + (run.lane !== null ? "Đã chọn hướng" : "1 dice / lần") + "</small>" +
            "</button>" +
          "</div>") +

        '<div class="run-log">' + (run.log || []).slice(-3).map(function (name) {
          return '<span class="log-chip">' + esc(name) + "</span>";
        }).join("") + "</div>" +
      "</section>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Harbor                                                              */
  /* ------------------------------------------------------------------ */

  function viewHarbor(s) {
    var lvl = E.harborLevel(s.harbor);
    return (
      '<section class="page">' +
        pageHead("Bến Cảng", "Xây lại nơi xuất phát", "🏗️") +
        '<div class="summary-band">' +
          '<div><span>Harbor</span><b>L' + lvl + "</b></div>" +
          '<div><span>Tổng cấp</span><b>' + totalHarborLevels(s) + "/50</b></div>" +
          '<div><span>Coin</span><b>' + fmt(s.coin) + "</b></div>" +
          '<div><span>Phụ tùng</span><b>' + fmt(s.part) + "</b></div>" +
        "</div>" +
        '<p class="page-lead">Mỗi cấp công trình cộng dồn bonus vĩnh viễn. Đây là nơi coin biến thành sức mạnh lâu dài.</p>' +
        '<div class="harbor-list">' + D.HARBOR.map(function (h) {
          var level = s.harbor[h.id] || 1;
          var maxed = level >= 10;
          var cost = E.harborCost(level);
          var partCost = E.harborPartCost(level);
          var affordable = s.coin >= cost && s.part >= partCost;
          return '<article class="harbor-card" ' + (h.id === "beacon" ? 'data-tour="harbor-beacon"' : "") + ">" +
            '<div class="harbor-icon"><img src="' + h.art + '" alt=""></div>' +
            '<div class="harbor-main">' +
              '<div class="harbor-title"><b>' + esc(h.name) + "</b><span>L" + level + "</span></div>" +
              '<div class="pips">' + Array.from({ length: 10 }).map(function (_, i) {
                return '<i class="' + (i < level ? "on" : "") + '"></i>';
              }).join("") + "</div>" +
              '<p>' + esc(h.text) + "</p>" +
              '<p class="milestone ' + (level >= h.milestoneL ? "done" : "") + '">Mốc L' + h.milestoneL + ": " + esc(h.milestone) + "</p>" +
            "</div>" +
            '<div class="harbor-buy">' +
              (maxed ? '<span class="maxed">Tối đa</span>' :
                '<span class="price">' + coinIco() + " " + fmt(cost) + "</span>" +
                '<span class="price part">⚙️ ' + partCost + "</span>" +
                '<button class="btn small ' + (affordable ? "primary" : "ghost") + '" data-action="harbor-up:' + h.id + '" ' + (affordable ? "" : "disabled") + ">Nâng</button>") +
            "</div>" +
          "</article>";
        }).join("") + "</div>" +
      "</section>"
    );
  }

  function pageHead(title, sub, icon) {
    return '<div class="page-head"><div class="page-ico">' + icon + '</div><div><span class="kicker">' + esc(sub) + "</span><h2>" + esc(title) + "</h2></div></div>";
  }

  /* ------------------------------------------------------------------ */
  /* Crew                                                                */
  /* ------------------------------------------------------------------ */

  function viewCrew(s) {
    var limit = S.crewSlotLimit();
    var power = E.crewPower(s.crew, s.crewSlots);
    var slots = Array.from({ length: 3 }).map(function (_, i) {
      if (i >= limit) {
        return '<button class="crew-slot locked" data-action="crew-locked:' + i + '">' +
          '<span class="slot-plus">🔒</span><b>Slot ' + (i + 1) + "</b><small>" + (i === 1 ? "Mở ở R4" : "R6 / Quán trọ L5") + "</small></button>";
      }
      var id = s.crewSlots[i];
      var c = id ? s.crew[id] : null;
      var def = id ? D.CREW.find(function (x) { return x.id === id; }) : null;
      return '<button class="crew-slot ' + (def ? "filled" : "") + '" data-action="crew-pick:' + i + '">' +
        (def ? '<img class="crew-portrait" src="' + def.portrait + '" alt=""><b>' + esc(def.name) + "</b><small>L" + c.level + "</small>" : '<span class="slot-plus">+</span><small>Trống</small>') +
      "</button>";
    }).join("");

    return (
      '<section class="page">' +
        pageHead("Thủy Thủ Đoàn", "Con người tạo nên hải trình", "🧑") +
        '<div class="summary-band">' +
          '<div><span>Crew power</span><b>' + power + "</b></div>" +
          '<div><span>Slot</span><b>' + s.crewSlots.filter(Boolean).length + "/" + limit + "</b></div>" +
          '<div><span>Relic</span><b>' + s.relic + "</b></div>" +
          '<div><span>Rank</span><b>R' + E.rankForXp(s.captainXp) + "</b></div>" +
        "</div>" +
        '<div class="crew-slots">' + slots + "</div>" +
        '<p class="page-lead">Chỉ crew đang xếp vào slot mới cộng bonus. Crew power làm tăng tỉ lệ Charge.</p>' +
        '<div class="crew-list">' + D.CREW.map(function (c) {
          var st = s.crew[c.id] || { level: 0, owned: false };
          var locked = !st.owned;
          var unlockText = c.unlock.type === "free" ? "Miễn phí" :
            c.unlock.type === "relic" ? c.unlock.cost + " relic" : "Harbor L" + c.unlock.level;
          var canUnlock = c.unlock.type === "free" || (c.unlock.type === "relic" && s.relic >= c.unlock.cost) || (c.unlock.type === "harbor" && E.harborLevel(s.harbor) >= c.unlock.level);
          var cost = E.crewCost(st.level);
          var inSlot = s.crewSlots.indexOf(c.id) !== -1;
          return '<article class="crew-card ' + (locked ? "locked" : "") + '">' +
            '<img class="crew-portrait lg" src="' + c.portrait + '" alt="">' +
            '<div class="crew-main"><div class="crew-title"><b>' + esc(c.name) + "</b><span>" + esc(c.role) + "</span></div>" +
              '<p>' + esc(c.bonus) + "</p>" +
              '<div class="crew-level">' + Array.from({ length: 5 }).map(function (_, i) {
                return '<i class="' + (i < st.level ? "on" : "") + '"></i>';
              }).join("") + (inSlot ? '<span class="chip tiny">Đang dùng</span>' : "") + "</div>" +
            "</div>" +
            '<div class="crew-actions">' +
              (locked ? '<span class="unlock">' + esc(unlockText) + "</span>" +
                '<button class="btn small ' + (canUnlock ? "primary" : "ghost") + '" data-action="crew-unlock:' + c.id + '" ' + (canUnlock ? "" : "disabled") + ">Tuyển</button>"
                : '<span class="price">' + coinIco() + " " + fmt(cost) + "</span>" +
                '<button class="btn small ' + (s.coin >= cost ? "primary" : "ghost") + '" data-action="crew-up:' + c.id + '" ' + (s.coin >= cost && st.level < 5 ? "" : "disabled") + ">" + (st.level >= 5 ? "Max" : "Nâng") + "</button>") +
            "</div>" +
          "</article>";
        }).join("") + "</div>" +
      "</section>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Shop                                                                */
  /* ------------------------------------------------------------------ */

  var shopTab = "dice";

  function viewShop(s) {
    var tabs = [
      { id: "dice", label: "Dice" },
      { id: "relic", label: "Cổ vật" },
      { id: "harbor", label: "Cảng" },
      { id: "cosmetic", label: "Skin" },
      { id: "gem", label: "Đá" }
    ];
    var body = "";

    if (shopTab === "gem") {
      body = '<div class="shop-grid">' + D.GEM_PACKS.map(function (p) {
        return '<article class="shop-card gem-pack"><span class="shop-ico">💎</span><b>' + esc(p.name) + "</b><small>" + p.gems + " đá</small>" +
          '<button class="btn small primary" data-action="gem-buy:' + p.id + '">' + p.price + "</button>" +
          '<span class="demo-tag">Mock IAP</span></article>';
      }).join("") + "</div>" +
      '<div class="premium-card">' +
        '<div><span class="kicker">Season Pass</span><h3>Mùa 1 — Tro Tàn</h3><p>30 tier, track premium, cosmetic độc quyền.</p></div>' +
        (s.season.premium ? '<span class="chip gold">Đã mở</span>' : '<button class="btn primary" data-action="premium-buy">Mở · ' + B.premiumGems + " đá</button>") +
      "</div>";
    } else if (shopTab === "cosmetic") {
      body = '<div class="shop-grid">' + D.COSMETICS.map(function (c) {
        var owned = s.cosmetics.owned.indexOf(c.id) !== -1;
        var active = s.cosmetics.ship === c.id;
        return '<article class="shop-card cosmetic ' + (active ? "active" : "") + '"><span class="shop-ico big">' + c.icon + "</span><b>" + esc(c.name) + "</b><small>" + esc(c.desc) + "</small>" +
          (active ? '<span class="chip gold">Đang dùng</span>' :
            owned ? '<button class="btn small" data-action="cosmetic-buy:' + c.id + '">Dùng</button>' :
              '<button class="btn small primary" data-action="cosmetic-buy:' + c.id + '">💎 ' + c.price + "</button>") +
        "</article>";
      }).join("") + "</div>";
    } else {
      var items = D.SHOP_ITEMS.filter(function (i) { return i.tab === shopTab; });
      body = '<div class="shop-grid">' + items.map(function (item) {
        var bought = s.daily.shopBought[item.id] || 0;
        var price = E.shopPrice(item.price, s.harbor, null);
        var capped = bought >= item.cap;
        var can = !capped && s.coin >= price;
        return '<article class="shop-card"><span class="shop-ico">' + item.icon + "</span><b>" + esc(item.name) + "</b><small>" + esc(item.desc) + "</small>" +
          '<div class="cap-row"><span class="price">' + coinIco() + " " + fmt(price) + "</span><span>" + bought + "/" + item.cap + " hôm nay</span></div>" +
          '<button class="btn small ' + (can ? "primary" : "ghost") + '" data-action="shop-buy:' + item.id + '" ' + (can ? "" : "disabled") + ">" + (capped ? "Hết lượt" : "Mua") + "</button>" +
        "</article>";
      }).join("") + "</div>";
    }

    return (
      '<section class="page">' +
        pageHead("Chợ Bến Cảng", "Mua bằng coin, không bán sức mạnh", "🛒") +
        '<div class="tabs">' + tabs.map(function (t) {
          return '<button class="tab ' + (shopTab === t.id ? "active" : "") + '" data-action="shop-tab:' + t.id + '">' + t.label + "</button>";
        }).join("") + "</div>" +
        body +
        '<p class="footnote">Gói đá và Season Pass là mô phỏng, không tính phí thật.</p>' +
      "</section>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Scene overlay                                                       */
  /* ------------------------------------------------------------------ */

  function renderScene(s) {
    var host = $("#sceneRoot");
    if (!host) return;
    var run = s.run;
    if (!run || !run.scene) {
      host.innerHTML = "";
      return;
    }
    var sc = run.scene;
    var art = ART[sc.tile] || ART[sc.kind] || ART.encounter;
    var label = sc.kind === "finish" ? "Bến đích" : sc.kind === "shop" ? "Thương nhân" : sc.kind === "encounter" ? "Giao chiến" : sc.kind === "result" ? "Kết quả" : sc.kind === "boon" ? "Điềm báo" : tileOf(sc.tile).label;
    var body = "";

    if (sc.kind === "finish") {
      body =
        '<div class="finish-stars">' + starsHtml(sc.stars || 0) + "</div>" +
        '<p class="scene-text">' + esc(sc.text) + "</p>" +
        '<div class="finish-summary">' +
          '<div><span>Coin</span><b>+' + fmt(sc.summary.coin) + "</b></div>" +
          '<div><span>Cổ vật</span><b>+' + sc.summary.relic + "</b></div>" +
          '<div><span>Phụ tùng</span><b>+' + sc.summary.part + "</b></div>" +
          '<div><span>Lượt gieo</span><b>' + sc.summary.rolls + "</b></div>" +
        "</div>" +
        rewardChips(sc.labels);
    } else if (sc.kind === "shop") {
      body = '<p class="scene-text">' + esc(sc.text || "Người bán mở một tấm vải dầu, bày ra vài món hữu ích.") + "</p>" +
        '<div class="shop-offers">' + sc.offers.map(function (o) {
          var can = !o.capReached && s.coin >= o.price;
          return '<article class="offer ' + (o.capReached ? "capped" : "") + '">' +
            '<span class="offer-ico">' + o.icon + "</span>" +
            '<div class="offer-main"><b>' + esc(o.name) + "</b><small>" + esc(o.desc) + "</small>" +
              '<span class="offer-cap">' + o.bought + "/" + o.cap + " hôm nay</span></div>" +
            '<button class="btn small ' + (can ? "primary" : "ghost") + '" data-action="scene:' + o.id + '" ' + (can ? "" : "disabled") + ">" +
              (o.capReached ? "Hết" : coinIco() + " " + fmt(o.price)) + "</button>" +
          "</article>";
        }).join("") + "</div>";
    } else if (sc.kind === "boon") {
      body = '<p class="scene-text">' + esc(sc.text) + "</p>" +
        '<div class="boon-grid">' + sc.offers.map(function (o) {
          return '<button class="boon-card" data-action="scene:' + o.id + '">' +
            '<span class="boon-ico">' + o.icon + "</span>" +
            '<span class="boon-main"><b>' + esc(o.name) + "</b><small>" + esc(o.desc) + "</small></span>" +
            '<i>Chọn</i></button>';
        }).join("") + "</div>";
    } else if (sc.kind === "encounter") {
      var p = sc.params;
      body = '<p class="scene-text">' + (sc.stage === 1
        ? "Một bóng đen chặn giữa làn nước. Scout để nắm tình hình, Charge để kết thúc nhanh, hoặc mua đường."
        : "Bạn đã thấy điểm yếu của nó. Đánh chắc, thủ thế hay áp sát?") + "</p>" +
        '<div class="odds"><span>Tỉ lệ thành công</span><b>' + Math.round((sc.stage === 1 ? p.p : p.pPress) * 100) + "%</b></div>" +
        rewardChips(sc.labels);
    } else {
      body = '<p class="scene-text">' + esc(sc.text) + "</p>" + rewardChips(sc.labels);
    }

    var actions = "";
    if (sc.kind === "encounter") {
      if (sc.stage === 1) {
        actions =
          '<button class="btn ghost" data-action="scene:retreat">Rút lui</button>' +
          '<button class="btn secondary" data-action="scene:bribe" data-tour="scene-bribe">Mua chuộc · ' + coinIco() + " " + sc.params.bribe + "</button>" +
          '<button class="btn secondary" data-action="scene:scout" data-tour="scene-scout">Scout · +' + Math.round(sc.params.scoutGain * 0.5) + " coin</button>" +
          '<button class="btn primary" data-action="scene:charge" data-tour="scene-charge">Charge · ' + Math.round(sc.params.p * 100) + "%</button>";
      } else {
        actions =
          '<button class="btn secondary" data-action="scene:guard">Guard · -25% coin, +1 dice</button>' +
          '<button class="btn secondary" data-action="scene:strike" data-tour="scene-strike">Strike · +' + Math.round(sc.params.scoutGain) + " coin</button>" +
          '<button class="btn primary" data-action="scene:press" data-tour="scene-press">Press · ' + Math.round(sc.params.pPress * 100) + "%</button>";
      }
    } else if (sc.kind === "shop") {
      actions = '<button class="btn ghost" data-action="scene:leave">Rời thương nhân</button>';
    } else if (sc.kind === "boon") {
      actions = '<button class="btn ghost" data-action="scene:skip">Bỏ qua điềm báo</button>';
    } else {
      var lbl = sc.kind === "finish" ? "Về cảng" : "Tiếp tục";
      actions = '<button class="btn primary big" data-action="scene:' + (sc.actions && sc.actions[0] ? sc.actions[0].id : "collect") + '" data-tour="scene-primary">' + lbl + "</button>";
    }

    var closeAction = sc.kind === "shop" ? "leave" : sc.kind === "encounter" ? "retreat" : sc.kind === "boon" ? "skip" : "collect";
    host.innerHTML =
      '<div class="scene-overlay" role="dialog" aria-modal="true">' +
        '<div class="scene-bg" style="background-image:url(\'' + art + "'),linear-gradient(160deg,#0b2a47,#071322)\"></div>" +
        '<div class="scene-veil"></div>' +
        '<div class="scene-card">' +
          '<div class="scene-top"><div class="scene-top-left"><span class="scene-emblem">' + sceneEmblem(sc) + '</span><span class="scene-label">' + esc(label) + "</span></div>" +
            '<button class="icon-btn" data-action="scene:' + closeAction + '" aria-label="Đóng">✕</button></div>' +
          (sc.kind !== "finish" ? '<h2 class="scene-title">' + esc(sc.title) + "</h2>" : '<h2 class="scene-title">' + esc(sc.title) + "</h2>") +
          body +
          '<div class="scene-actions">' + actions + "</div>" +
        "</div>" +
      "</div>";
  }

  /* ------------------------------------------------------------------ */
  /* Modals                                                              */
  /* ------------------------------------------------------------------ */

  function openModal(type, data) {
    modal = { type: type, data: data || {} };
    render();
    A.sfx("click");
  }
  function closeModal() {
    modal = null;
    render();
  }

  function renderModal(s) {
    var host = $("#modalRoot");
    if (!host) return;
    var oldBody = $(".sheet-body");
    if (modal && lastModalType === modal.type && oldBody) modalScroll = oldBody.scrollTop;
    else modalScroll = 0;

    if (!modal) { host.innerHTML = ""; lastModalType = null; return; }
    var title = "";
    var body = "";
    var t = modal.type;

    if (t === "menu") {
      title = "Menu";
      body = '<div class="menu-list">' +
        menuBtn("collection", "📚", "Bộ sưu tập", relicTotal(s) + "/" + (D.ISLANDS.length * 3) + " cổ vật") +
        menuBtn("season", "🎫", "Mùa 1 — Tro Tàn", "Tier " + S.seasonTierReached() + "/30") +
        menuBtn("missions", "📅", "Nhiệm vụ & quà ngày", s.daily.loginClaimed ? "Đã nhận quà" : "Quà đang chờ") +
        menuBtn("help", "❓", "Cách chơi", "Luật cơ bản trong 60 giây") +
        menuBtn("settings", "⚙️", "Cài đặt & dữ liệu", "Save, âm thanh, reset") +
        "</div>";
    } else if (t === "missions") {
      title = "Nhiệm vụ hôm nay";
      body = renderLogin(s) + renderMissions(s);
    } else if (t === "collection") {
      title = "Bộ sưu tập cổ vật";
      body = renderCollection(s, modal.data.island || "shoals");
    } else if (t === "season") {
      title = "Mùa 1 — Tro Tàn";
      body = renderSeason(s);
    } else if (t === "settings") {
      title = "Cài đặt & dữ liệu";
      body = renderSettings(s);
    } else if (t === "help") {
      title = "Cách chơi";
      body = renderHelp();
    } else if (t === "fixed") {
      title = "Chọn mặt xúc xắc";
      body = '<p class="page-lead">Dùng 1 fixed dice để chọn chính xác số bước (1–6).</p>' +
        '<div class="fixed-grid">' + [1, 2, 3, 4, 5, 6].map(function (n) {
          return '<button class="fixed-choice" data-action="roll-fixed:' + n + '">' + n + "</button>";
        }).join("") + "</div>";
    } else if (t === "crewPick") {
      title = "Chọn crew cho slot " + ((modal.data.slot || 0) + 1);
      body = '<div class="pick-list">' +
        '<button class="pick-row" data-action="crew-equip:' + modal.data.slot + ':none"><span>—</span><b>Bỏ trống</b></button>' +
        D.CREW.filter(function (c) { return s.crew[c.id] && s.crew[c.id].owned; }).map(function (c) {
          return '<button class="pick-row" data-action="crew-equip:' + modal.data.slot + ":" + c.id + '"><img class="crew-portrait" src="' + c.portrait + '" alt=""><b>' + esc(c.name) + "</b><small>L" + s.crew[c.id].level + " · " + esc(c.role) + "</small></button>";
        }).join("") + "</div>";
    } else if (t === "confirm") {
      title = modal.data.title || "Xác nhận";
      body = '<p class="page-lead">' + esc(modal.data.text || "") + "</p>" +
        '<div class="confirm-actions"><button class="btn ghost" data-action="modal-close">Huỷ</button>' +
        '<button class="btn danger" data-action="' + modal.data.action + '">' + esc(modal.data.ok || "Đồng ý") + "</button></div>";
    }

    host.innerHTML =
      '<div class="modal-backdrop" data-action="modal-close"></div>' +
      '<section class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
        '<header class="sheet-head"><h2>' + esc(title) + '</h2><button class="icon-btn" data-action="modal-close" aria-label="Đóng">✕</button></header>' +
        '<div class="sheet-body">' + body + "</div>" +
      "</section>";

    var newBody = $(".sheet-body");
    if (newBody) newBody.scrollTop = modalScroll;
    lastModalType = modal.type;
  }

  function menuBtn(id, icon, title, sub) {
    return '<button class="menu-row" data-action="modal:' + id + '"><span class="menu-ico">' + icon + '</span><span><b>' + esc(title) + "</b><small>" + esc(sub) + "</small></span><i>›</i></button>";
  }

  function renderLogin(s) {
    var streak = s.login.streak || 0;
    var claimable = !s.daily.loginClaimed;
    return '<div class="login-card">' +
      '<div class="login-head"><div><span class="kicker">Điểm danh</span><h3>Chuỗi ' + streak + "/7 ngày</h3></div>" +
      '<button class="btn small ' + (claimable ? "primary" : "ghost") + '" data-action="login-claim" ' + (claimable ? "" : "disabled") + ">" + (claimable ? "Nhận" : "Đã nhận") + "</button></div>" +
      '<div class="login-grid">' + D.LOGIN_REWARDS.map(function (r) {
        var on = r.day <= streak;
        return '<div class="login-day ' + (on ? "on" : "") + '"><span>Ngày ' + r.day + "</span><b>" +
          [r.coin ? coinIco("sm") + r.coin : "", r.dice ? "🎲" + r.dice : "", r.relic ? "📜" + r.relic : ""].filter(Boolean).join("<br>") +
          "</b></div>";
      }).join("") + "</div></div>";
  }

  function renderMissions(s) {
    return '<div class="mission-list">' + D.DAILY_MISSIONS.map(function (m) {
      var prog = Math.min(m.target, s.daily.missions[m.id] || 0);
      var claimed = s.daily.missions.claimed.indexOf(m.id) !== -1;
      var done = prog >= m.target;
      var rewards = [];
      if (m.reward.coin) rewards.push(coinIco("sm") + m.reward.coin);
      if (m.reward.relic) rewards.push("📜" + m.reward.relic);
      if (m.reward.part) rewards.push("⚙️" + m.reward.part);
      return '<article class="mission-card"><span class="mission-ico">' + m.icon + "</span>" +
        '<div class="mission-main"><b>' + esc(m.name) + "</b>" +
          '<div class="mini-progress"><i style="width:' + Math.round((prog / m.target) * 100) + '%"></i></div>' +
          '<small>' + prog + "/" + m.target + " · " + rewards.join(" ") + "</small></div>" +
        '<button class="btn small ' + (done && !claimed ? "primary" : "ghost") + '" data-action="mission-claim:' + m.id + '" ' + (done && !claimed ? "" : "disabled") + ">" + (claimed ? "Đã nhận" : "Nhận") + "</button>" +
      "</article>";
    }).join("") + "</div>";
  }

  function renderCollection(s, islandId) {
    var islands = D.ISLANDS;
    var island = islands.find(function (i) { return i.id === islandId; }) || islands[0];
    var all = D.RELICS[island.relicSet] || [];
    var own = s.collection[island.relicSet] || [];
    var complete = own.length >= all.length;
    return '<div class="tabs">' + islands.map(function (i) {
      return '<button class="tab ' + (i.id === island.id ? "active" : "") + '" data-action="collection-tab:' + i.id + '">' + esc(i.viName) + "</button>";
    }).join("") + "</div>" +
    '<div class="set-banner ' + (complete ? "complete" : "") + '"><div><span class="kicker">Bộ ' + esc(island.viName) + "</span><h3>" + own.length + "/" + all.length + " cổ vật</h3></div>" +
      '<span class="chip ' + (complete ? "gold" : "") + '">' + (complete ? "+5% coin đảo này" : "Chưa hoàn thành") + "</span></div>" +
    '<div class="relic-grid">' + all.map(function (r) {
      var found = own.indexOf(r.id) !== -1;
      return '<article class="relic-card ' + (found ? "found" : "") + '"><div class="relic-art">' + (found ? "📜" : "❔") + "</div>" +
        '<b>' + (found ? esc(r.name) : "Chưa khám phá") + "</b><small>" + (found ? esc(r.desc) : "Tìm trong story/chest của đảo.") + "</small></article>";
    }).join("") + "</div>";
  }

  function renderSeason(s) {
    var reached = S.seasonTierReached();
    var rows = "";
    for (var tier = 1; tier <= B.seasonTiers; tier++) {
      var free = D.seasonReward(tier, false);
      var prem = D.seasonReward(tier, true);
      var freeClaimed = s.season.freeClaimed.indexOf(tier) !== -1;
      var premClaimed = s.season.premClaimed.indexOf(tier) !== -1;
      var canFree = tier <= reached && !freeClaimed;
      var canPrem = tier <= reached && s.season.premium && !premClaimed;
      var freeLabel = freeClaimed ? "✓" : (tier > reached ? "—" : "Nhận");
      var premLabel = premClaimed ? "✓" : (!s.season.premium ? "Khóa" : (tier > reached ? "—" : "Nhận"));
      rows += '<div class="season-row ' + (tier <= reached ? "reached" : "") + '">' +
        '<span class="season-tier">' + tier + "</span>" +
        '<div class="season-reward">' + rewardText(free) + "</div>" +
        '<button class="claim-btn ' + (freeClaimed ? "done" : "") + '" data-action="season-claim:free:' + tier + '" ' + (canFree ? "" : "disabled") + ">" + freeLabel + "</button>" +
        '<div class="season-reward prem">' + rewardText(prem) + "</div>" +
        '<button class="claim-btn prem ' + (premClaimed ? "done" : "") + '" data-action="season-claim:prem:' + tier + '" ' + (canPrem ? "" : "disabled") + ">" + premLabel + "</button>" +
      "</div>";
    }
    return '<div class="season-head"><div><span class="kicker">Điểm mùa</span><h3>' + fmt(s.season.points) + " · Tier " + reached + "/30</h3></div>" +
      (s.season.premium ? '<span class="chip gold">Premium đã mở</span>' : '<button class="btn small primary" data-action="premium-buy">Mở Premium · ' + B.premiumGems + " đá</button>") + "</div>" +
      '<div class="season-labels"><span></span><span>Free</span><span></span><span>Premium</span><span></span></div>' +
      '<div class="season-list">' + rows + "</div>";
  }

  function rewardText(r) {
    var out = [];
    if (r.coin) out.push(coinIco("sm") + r.coin);
    if (r.dice) out.push("🎲" + r.dice);
    if (r.relic) out.push("📜" + r.relic);
    if (r.gem) out.push("💎" + r.gem);
    if (r.fixed) out.push("🎯" + r.fixed);
    if (r.cosmetic) out.push("🚢");
    return out.join(" ");
  }

  function renderSettings(s) {
    return '<div class="settings-list">' +
      toggleRow("sfx", "Hiệu ứng âm thanh", "Tiếng gieo, coin, rương", s.settings.sfx) +
      toggleRow("bgm", "Nhạc nền", "Nhạc biển nhẹ, có thể tắt", s.settings.bgm) +
      toggleRow("haptics", "Rung", "Phản hồi rung trên thiết bị hỗ trợ", s.settings.haptics) +
      toggleRow("motion", "Chuyển động", "Tắt để giảm animation", s.settings.motion) +
      toggleRow("fast", "Tua nhanh", "Bỏ chờ animation dice và combat", s.settings.fast) +
    "</div>" +
    '<div class="data-grid">' +
      '<button class="btn ghost" data-action="save-export">Xuất save</button>' +
      '<button class="btn ghost" data-action="save-import">Nhập save</button>' +
      '<button class="btn ghost" data-action="analytics-export">Xuất analytics</button>' +
      '<button class="btn ghost" data-action="analytics-clear">Xoá analytics</button>' +
      '<button class="btn ghost" data-action="crash-export">Xuất crash log</button>' +
      (root.__fdtInstall ? '<button class="btn primary" data-action="install-pwa">Cài game</button>' : '') +
    "</div>" +
    '<input type="file" id="importFile" accept="application/json" hidden>' +
    '<div class="danger-zone"><b>Vùng nguy hiểm</b><p>Reset sẽ xoá toàn bộ tiến trình local.</p>' +
      '<button class="btn danger" data-action="reset-open">Reset game</button></div>' +
    '<p class="footnote">Save key: ' + B.saveKey + " · " + s.stats.rolls + " lượt gieo · " + s.stats.islands + " chuyến hoàn thành.<br>Asset đang dùng là placeholder tạm, sẽ thay trước phát hành.</p>";
  }

  function toggleRow(key, title, sub, on) {
    return '<div class="toggle-row"><div><b>' + esc(title) + "</b><small>" + esc(sub) + "</small></div>" +
      '<button class="switch ' + (on ? "on" : "") + '" data-action="settings-toggle:' + key + '" aria-label="' + esc(title) + '"><i></i></button></div>';
  }

  function renderHelp() {
    return '<div class="help">' +
      '<h3>1. Gieo và di chuyển</h3><p>Mỗi lượt tốn 1 dice. Tàu đi đúng số bước trên xúc xắc, chỉ theo đường nối. Sương mù che 3 ô phía trước.</p>' +
      '<h3>2. Xử lý ô</h3><p>Coin, story, chest, shrine cho phần thưởng ngay. Encounter cho bạn chọn Scout / Charge / Bribe / Retreat.</p>' +
      '<h3>3. Hoàn thành đảo</h3><p>Đi đến ô đích để nhận sao. 1 sao: hoàn thành. 2 sao: mở hết rương hoặc thắng 2 trận. 3 sao: kết thúc với ≥3 dice hoặc không mất coin trong encounter.</p>' +
      '<h3>4. Meta</h3><p>Coin nâng Harbor, relic tuyển Crew, phụ tùng mở công trình. Dice hồi 1 viên mỗi 10 phút, tối đa 20.</p>' +
      '<h3>5. Mẹo</h3><p>Đừng tiêu hết dice trước khi tới đích. Scout trước khi Press nếu muốn an toàn. Fixed dice dùng để nhắm ô đích.</p>' +
      '<p class="footnote">Bản demo: IAP, season premium và analytics là mô phỏng local.</p>' +
    "</div>";
  }

  /* ------------------------------------------------------------------ */
  /* Tutorial                                                            */
  /* ------------------------------------------------------------------ */

  var TUT = {
    0: { text: "Chào mừng đến Tidebound Fortune. Bạn sẽ gieo xúc xắc để đưa con tàu qua ba hòn đảo, thu cổ vật và dựng lại bến cảng.", btn: "Bắt đầu" },
    1: { target: '[data-tour="island-shoals"]', text: "Chạm vào hòn đảo được khoanh sáng để chọn chuyến đi đầu tiên.", pos: "top" },
    2: { target: '[data-tour="sail"]', text: "Bấm Ra khơi. Chuyến mở đầu chỉ có 6 ô, đủ để học mọi thứ.", pos: "top" },
    3: { target: '[data-tour="roll"]', text: "Gieo xúc xắc. Mỗi lượt tốn 1 dice; tàu chỉ đi theo đường nối.", pos: "top" },
    4: { target: '[data-tour="scene-primary"]', text: "Bạn nhận được coin. Bấm Nhận/Tiếp tục để đi tiếp.", pos: "top" },
    5: { target: '[data-tour="roll"]', text: "Gieo tiếp. Ô tiếp theo là một mảnh ký ức — nơi lấy cổ vật.", pos: "top" },
    6: { target: '[data-tour="scene-primary"]', text: "Cổ vật đầu tiên đã vào bộ sưu tập. Tiếp tục nào.", pos: "top" },
    7: { target: '[data-tour="roll"]', text: "Gieo để chạm trán kẻ chặn đường.", pos: "top" },
    8: { target: '[data-tour="scene-scout"]', text: "Scout trước: bạn nhận coin nhỏ và mở lựa chọn an toàn hơn.", pos: "top" },
    9: { target: '[data-tour="scene-press"]', text: "Press để thắng lớn, hoặc Strike/Guard nếu muốn chắc. Hãy thử Press.", pos: "top" },
    10: { target: '[data-tour="roll"]', text: "Gieo tiếp để mở rương.", pos: "top" },
    11: { target: '[data-tour="scene-primary"]', text: "Rương cho coin và cổ vật. Nhận rồi đi tới đích.", pos: "top" },
    12: { target: '[data-tour="roll"]', text: "Lượt cuối của chuyến mở đầu. Gieo để tới hải đăng.", pos: "top" },
    13: { target: '[data-tour="scene-primary"]', text: "Bạn đã hoàn thành đảo đầu tiên. Bấm Về cảng.", pos: "top" },
    14: { target: '[data-tour="harbor-beacon"]', text: "Nâng Hải đăng lên L2 bằng quà khởi đầu. Đây là meta đầu tiên của bạn.", pos: "bottom" }
  };

  function renderTutorial(s) {
    var host = $("#tutorialRoot");
    if (!host) return;
    var t = s.tutorial;
    if (t.done) { host.innerHTML = ""; return; }
    var step = t.step;
    var def = TUT[step];
    if (!def) { host.innerHTML = ""; return; }

    if (step === 0) {
      host.innerHTML = '<div class="tut-welcome"><div class="tut-orb">🧭</div><span class="kicker">Chuyến mở đầu</span>' +
        "<h2>Biển đang chờ</h2><p>" + esc(def.text) + "</p>" +
        '<button class="btn primary big" data-action="tutorial-next">' + esc(def.btn) + "</button>" +
        '<button class="tut-skip" data-action="tutorial-skip">Bỏ qua hướng dẫn</button></div>';
      return;
    }

    var target = null;
    if (def.target) target = $(def.target);

    if (!target) {
      host.innerHTML = '<div class="tut-card fallback"><div class="tut-step">Bước ' + step + "/14</div><p>" + esc(def.text) + "</p>" +
        '<button class="tut-skip" data-action="tutorial-skip">Bỏ qua</button></div>';
      return;
    }

    var r = target.getBoundingClientRect();
    var pad = 6;
    var box = { left: r.left - pad, top: r.top - pad, width: r.width + pad * 2, height: r.height + pad * 2 };
    var cardW = Math.min(window.innerWidth - 28, 420);
    var cardLeft = clampi(box.left + box.width / 2 - cardW / 2, 12, window.innerWidth - cardW - 12);
    var sceneStep = step >= 4 && step <= 13;
    var cardTop = Math.min(205, Math.round(window.innerHeight * 0.22));
    var spot = sceneStep
      ? '<div class="tut-ring" style="left:' + box.left + "px;top:" + box.top + "px;width:" + box.width + "px;height:" + box.height + 'px"></div>'
      : '<div class="tut-spot" style="left:' + box.left + "px;top:" + box.top + "px;width:" + box.width + "px;height:" + box.height + 'px"></div>';

    host.innerHTML =
      spot +
      '<div class="tut-card" style="left:' + cardLeft + "px;top:" + cardTop + "px;width:" + cardW + 'px">' +
        '<div class="tut-step">Bước ' + step + "/14</div>" +
        "<p>" + esc(def.text) + "</p>" +
        '<button class="tut-skip" data-action="tutorial-skip">Bỏ qua</button>' +
      "</div>";
  }

  function positionTutorial() {
    var s = S.getState();
    if (!s || s.tutorial.done) return;
    renderTutorial(s);
  }

  /* ------------------------------------------------------------------ */
  /* Toasts / fx                                                         */
  /* ------------------------------------------------------------------ */

  function toast(message, icon) {
    var host = $("#toastRoot");
    if (!host) return;
    var existing = host.querySelectorAll(".toast");
    if (existing.length >= 1) {
      host.removeChild(existing[0]);
    }
    var id = "t" + (++toastSeq);
    var el = document.createElement("div");
    el.className = "toast";
    el.id = id;
    el.innerHTML = '<span>' + (icon || "✨") + "</span><b>" + esc(message) + "</b>";
    host.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
    }, 2000);
  }

  function spawnFloat(labels) {
    if (!labels || !labels.length) return;
    var host = $("#fxRoot");
    if (!host) return;
    labels.forEach(function (label, i) {
      var el = document.createElement("div");
      el.className = "float-reward";
      el.style.left = 50 + (i - (labels.length - 1) / 2) * 18 + "%";
      el.textContent = label;
      host.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1200);
    });
  }

  function haptic(ms) {
    var s = S.getState();
    if (!s || !s.settings.haptics) return;
    if (navigator.vibrate) navigator.vibrate(ms || 10);
  }

  function download(name, text) {
    try {
      var blob = new Blob([text], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 200);
    } catch (e) {
      toast("Không xuất được file", "⚠️");
    }
  }

  /* ------------------------------------------------------------------ */
  /* Actions                                                             */
  /* ------------------------------------------------------------------ */

  function bind() {
    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-action]");
      if (!el) return;
      var raw = el.getAttribute("data-action");
      var parts = raw.split(":");
      var cmd = parts.shift();
      var arg = parts.join(":");
      try {
        handle(cmd, arg, el, e);
      } catch (err) {
        console.error(err);
        S.logCrash(err.message, err.stack);
        toast("Có lỗi nhỏ, thử lại nhé", "⚠️");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (modal) closeModal();
        else if (S.getState().run && S.getState().run.scene) S.resolveScene("retreat");
      }
      if (e.key === "Enter" && !modal) {
        var btn = document.activeElement;
        if (btn && btn.tagName === "BUTTON") btn.click();
      }
    });

    document.addEventListener("change", function (e) {
      if (e.target && e.target.id === "importFile" && e.target.files && e.target.files[0]) {
        var reader = new FileReader();
        reader.onload = function () {
          var res = S.importSave(String(reader.result || ""));
          if (res.error) toast(res.error, "⚠️");
          else { toast("Đã nhập save", "✅"); closeModal(); }
        };
        reader.readAsText(e.target.files[0]);
      }
    });

    window.addEventListener("resize", positionTutorial);
    window.addEventListener("pagehide", function () { S.tick(); S.flush(); });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") { S.tick(); S.flush(); }
    });
  }

  function handle(cmd, arg, el, e) {
    var s = S.getState();
    A.resume();

    if (cmd !== "roll" && cmd !== "roll-fixed" && cmd !== "scene") A.sfx("click");

    if (cmd === "nav") {
      S.setScreen(arg);
      if (arg === "sea") S.setSelectedIsland(s.ui.selectedIsland || "shoals");
      return;
    }
    if (cmd === "menu") { openModal("menu"); return; }
    if (cmd === "modal") {
      if (arg === "settings") { openModal("settings"); return; }
      openModal(arg);
      return;
    }
    if (cmd === "modal-close") { closeModal(); return; }
    if (cmd === "select-island") {
      S.setSelectedIsland(arg);
      if (s.tutorial.step === 1) S.setTutorialStep(2);
      return;
    }
    if (cmd === "sail") {
      if (s.tutorial.step === 2) { /* startRun advances to 3 */ }
      var res = S.startRun(s.ui.selectedIsland || "shoals");
      if (res.error) { toast(res.error, "⚠️"); A.sfx("error"); }
      else { A.sfx("roll"); lastRoll = 1; }
      return;
    }
    if (cmd === "run-exit") {
      if (s.run && s.run.completed) { S.abandonRun(); return; }
      openModal("confirm", { title: "Rời chuyến đi?", text: "Bạn sẽ giữ phần thưởng đã nhận, nhưng chuyến đi hiện tại kết thúc.", action: "confirm-exit", ok: "Rời đi" });
      return;
    }
    if (cmd === "confirm-exit") { closeModal(); S.abandonRun(); return; }
    if (cmd === "lane") { S.chooseLane(Number(arg)); return; }
    if (cmd === "roll") { doRoll(null); return; }
    if (cmd === "fixed-open") { openModal("fixed"); return; }
    if (cmd === "roll-fixed") { closeModal(); doRoll(Number(arg)); return; }
    if (cmd === "scene") { doScene(arg); return; }
    if (cmd === "harbor-up") {
      var wasTutorial = s.tutorial.step === 14 && !s.tutorial.done;
      var up = S.upgradeHarbor(arg);
      if (up.error) { toast(up.error, "⚠️"); A.sfx("error"); }
      else {
        A.sfx("upgrade");
        if (!wasTutorial) toast(arg === "beacon" ? "Hải đăng nâng cấp" : "Công trình nâng cấp", "🏗️");
        if (wasTutorial && S.getState().tutorial.done) {
          S.setScreen("sea");
          toast("Bạn đã sẵn sàng cho hải trình đầy đủ", "🌊");
        }
      }
      return;
    }
    if (cmd === "crew-unlock") {
      var cu = S.crewUnlock(arg);
      if (cu.error) { toast(cu.error, "⚠️"); A.sfx("error"); }
      else { A.sfx("upgrade"); toast("Đã tuyển crew mới", "🧑"); }
      return;
    }
    if (cmd === "crew-up") {
      var cp = S.crewUpgrade(arg);
      if (cp.error) { toast(cp.error, "⚠️"); A.sfx("error"); }
      else { A.sfx("upgrade"); toast("Crew lên cấp", "⬆️"); }
      return;
    }
    if (cmd === "crew-pick") { openModal("crewPick", { slot: Number(arg) }); return; }
    if (cmd === "crew-locked") {
      toast(Number(arg) === 1 ? "Slot 2 mở ở Captain Rank 4" : "Slot 3 mở ở Captain Rank 6 hoặc Quán trọ L5", "🔒");
      return;
    }
    if (cmd === "crew-equip") {
      var bits = arg.split(":");
      var slot = Number(bits[0]);
      var id = bits[1] === "none" ? null : bits[1];
      var cs = S.setCrewSlot(slot, id);
      if (cs.error) toast(cs.error, "⚠️");
      closeModal();
      return;
    }
    if (cmd === "shop-tab") { shopTab = arg; render(); return; }
    if (cmd === "shop-buy") {
      var sb = S.buyShopItem(arg);
      if (sb.error) { toast(sb.error, "⚠️"); A.sfx("error"); }
      else { A.sfx("coin"); spawnFloat(sb.labels); toast("Đã mua", "🛒"); }
      return;
    }
    if (cmd === "gem-buy") {
      var gb = S.buyGemPack(arg);
      if (gb.error) toast(gb.error, "⚠️");
      else { A.sfx("coin"); toast("+" + gb.gems + " đá (mock IAP)", "💎"); }
      return;
    }
    if (cmd === "premium-buy") {
      var pb = S.unlockPremium();
      if (pb.error) {
        toast(pb.error + " — mua đá trong tab Đá", "💎");
        modal = null;
        shopTab = "gem";
        S.setScreen("shop");
      } else { A.sfx("upgrade"); toast("Đã mở Season Premium", "🎫"); }
      return;
    }
    if (cmd === "cosmetic-buy") {
      var cb = S.buyCosmetic(arg);
      if (cb.error) toast(cb.error, "⚠️");
      else { A.sfx("upgrade"); toast("Đã đổi skin tàu", "🚢"); }
      return;
    }
    if (cmd === "login-claim") {
      var lc = S.claimLogin();
      if (lc.error) toast(lc.error, "⚠️");
      else { A.sfx("coin"); spawnFloat(lc.reward); toast("Chuỗi " + lc.streak + "/7 ngày", "📅"); }
      return;
    }
    if (cmd === "mission-claim") {
      var mc = S.claimMission(arg);
      if (mc.error) toast(mc.error, "⚠️");
      else { A.sfx("coin"); spawnFloat(mc.reward); toast("Nhiệm vụ hoàn thành", "✅"); }
      return;
    }
    if (cmd === "season-claim") {
      var bits2 = arg.split(":");
      var prem = bits2[0] === "prem";
      var tier = Number(bits2[1]);
      var sc = S.claimSeason(prem, tier);
      if (sc.error) toast(sc.error, "⚠️");
      else { A.sfx("star"); spawnFloat(sc.reward); toast("Nhận thưởng mùa", "🎫"); }
      return;
    }
    if (cmd === "collection-tab") { modal.data.island = arg; render(); return; }
    if (cmd === "settings-toggle") {
      S.toggleSetting(arg);
      A.sfx("click");
      return;
    }
    if (cmd === "save-export") { download("fantasy-dice-tales-save.json", S.exportSave()); toast("Đã xuất save", "💾"); return; }
    if (cmd === "analytics-export") { download("fantasy-dice-tales-analytics.json", S.exportAnalytics()); toast("Đã xuất analytics", "📊"); return; }
    if (cmd === "analytics-clear") { S.clearAnalytics(); toast("Đã xoá analytics local", "🗑️"); return; }
    if (cmd === "install-pwa") {
      var prompt = root.__fdtInstall;
      if (prompt) {
        prompt.prompt();
        root.__fdtInstall = null;
        toast("Đã mở hộp thoại cài đặt", "📲");
        render();
      } else {
        toast("Dùng menu trình duyệt → Cài đặt / Thêm vào màn hình chính", "📲");
      }
      return;
    }
    if (cmd === "crash-export") { download("fantasy-dice-tales-crashes.json", JSON.stringify(S.readCrashes(), null, 2)); toast("Đã xuất crash log", "🧾"); return; }
    if (cmd === "save-import") { var inp = document.getElementById("importFile"); if (inp) inp.click(); return; }
    if (cmd === "reset-open") { openModal("confirm", { title: "Reset game?", text: "Toàn bộ coin, dice, harbor, crew và cổ vật sẽ bị xoá. Không thể hoàn tác.", action: "confirm-reset", ok: "Reset" }); return; }
    if (cmd === "confirm-reset") { closeModal(); S.resetGame(); toast("Đã reset game", "🗑️"); return; }
    if (cmd === "tutorial-next") { S.advanceTutorial(); return; }
    if (cmd === "tutorial-skip") { S.skipTutorial(); toast("Đã bỏ qua hướng dẫn", "⏭️"); return; }
  }

  function doRoll(fixed) {
    if (busy) return;
    var s = S.getState();
    if (!s.run) return;
    busy = true;
    document.body.classList.add("rolling");
    render();
    A.sfx("roll");
    var delay = s.settings.fast ? 120 : 520;
    setTimeout(function () {
      var res = S.roll(fixed);
      busy = false;
      document.body.classList.remove("rolling");
      if (res.error) {
        toast(res.error, "⚠️");
        A.sfx("error");
        render();
        return;
      }
      lastRoll = res.value;
      A.sfx("move");
      var node = res.node;
      if (node) {
        if (node.type === "coin" || node.type === "chest") A.sfx("coin");
        if (node.type === "finish") A.sfx("win");
        if (node.type === "encounter") A.sfx("land");
      }
      haptic(12);
      render();
    }, delay);
  }

  function playCombatFx(actionId, resultScene) {
    var s = S.getState();
    if (!s || !s.settings.motion || s.settings.fast) return;
    if (actionId === "scout" || actionId === "guard") return;
    var host = $("#fxRoot");
    if (!host) return;
    var label = resultScene && resultScene.labels && resultScene.labels[0] ? resultScene.labels[0] : "";
    var win = label.charAt(0) === "+" || actionId === "strike";
    var layer = document.createElement("div");
    layer.className = "combat-fx " + (win ? "win" : "lose");
    layer.innerHTML =
      '<span class="fx-ship">🚢</span>' +
      '<span class="fx-impact">' + (win ? "💥" : "💨") + "</span>" +
      (label ? '<span class="fx-dmg">' + esc(label) + "</span>" : "");
    host.appendChild(layer);
    document.body.classList.add("combat-shake");
    setTimeout(function () { layer.classList.add("out"); }, 520);
    setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      document.body.classList.remove("combat-shake");
    }, 950);
  }

  function doScene(actionId) {
    var s = S.getState();
    if (!s.run || !s.run.scene) return;
    var scene = s.run.scene;
    var res = S.resolveScene(actionId);
    if (res.error) {
      toast(res.error, "⚠️");
      A.sfx("error");
      render();
      return;
    }
    if (scene.kind === "passive" || scene.kind === "result" || scene.kind === "finish") {
      A.sfx(scene.tile === "chest" ? "chest" : scene.kind === "finish" ? "star" : "coin");
      spawnFloat(scene.labels);
      haptic(14);
    } else if (scene.kind === "encounter") {
      if (actionId === "charge" || actionId === "press") A.sfx("win");
      else if (actionId === "retreat") A.sfx("click");
      else A.sfx("coin");
    } else if (scene.kind === "shop") {
      if (actionId !== "leave" && res.bought) {
        A.sfx("coin");
        spawnFloat(res.labels);
      }
    } else if (scene.kind === "boon") {
      if (actionId !== "skip") {
        A.sfx("upgrade");
        spawnFloat(res.labels || []);
        haptic(14);
      }
    }

    var after = S.getState();
    if (scene.kind === "encounter" && ["charge", "press", "strike"].indexOf(actionId) !== -1) {
      playCombatFx(actionId, after.run && after.run.scene);
    }
    if (res.finished && after.tutorial.step === 14 && !after.tutorial.done) {
      S.setScreen("harbor");
      setTimeout(function () { toast("Nâng Hải đăng để hoàn tất hướng dẫn", "🗼"); }, 200);
    }
    render();
  }

  root.FDT.UI = {
    init: init,
    render: render,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
