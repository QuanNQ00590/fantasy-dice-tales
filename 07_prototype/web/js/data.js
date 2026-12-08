/*
 * Fantasy Dice Tales — game data
 * UMD so both the browser (window.FDT.Data) and node:test can load it.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.FDT = root.FDT || {};
    root.FDT.Data = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var BAL = {
    saveKey: "fdt-save-v1",
    version: 1,
    diceStart: 10,
    diceCap: 20,
    regenMs: 10 * 60 * 1000,
    offlineCapMs: 12 * 60 * 60 * 1000,
    fogBase: 3,
    fogMax: 4,
    harborBase: 500,
    harborScale: 1.55,
    crewBase: 800,
    crewScale: 1.6,
    premiumGems: 300,
    seasonTierPoints: 500,
    seasonTiers: 30,
    starDiceThreshold: 3,
    guardLossPct: 0.25,
    guardLossCap: 500,
    maxCrewSlots: 3,
    shopRefreshMs: 0
  };

  var TILES = {
    start: { label: "Bến xuất phát", icon: "🚢", color: "#5ab0ff" },
    coin: { label: "Kho báu", icon: "🪙", color: "#f5c451" },
    dice: { label: "Gió thuận", icon: "🎲", color: "#7ee0b0" },
    story: { label: "Ký ức biển", icon: "📜", color: "#a98bff" },
    encounter: { label: "Giao chiến", icon: "⚔️", color: "#ff7b72" },
    chest: { label: "Rương trôi", icon: "🎁", color: "#f0a35e" },
    shrine: { label: "Miếu thủy triều", icon: "⛩️", color: "#62d6d0" },
    shop: { label: "Thương nhân", icon: "🛒", color: "#8fd15a" },
    material: { label: "Phụ tùng", icon: "⚙️", color: "#c9a27a" },
    mystery: { label: "Bí ẩn", icon: "❓", color: "#b7c4d6" },
    gate: { label: "Cổng cổ", icon: "🚪", color: "#e0b0ff" },
    boon: { label: "Điềm báo", icon: "🎴", color: "#ffd166" },
    finish: { label: "Bến đích", icon: "🏁", color: "#ffd166" }
  };

  var REWARDS = {
    coin: { 1: [90, 150], 2: [110, 170], 3: [120, 180] },
    chest: { 1: [180, 280], 2: [220, 320], 3: [240, 340] },
    finish: {
      1: { coin: 150, relic: 2, part: 3 },
      2: { coin: 200, relic: 2, part: 3 },
      3: { coin: 220, relic: 2, part: 3 }
    },
    mystery: { 1: [80, 180], 2: [120, 240], 3: [180, 320] }
  };

  var RELICS = {
    shoals: [
      { id: "r_shoal_bell", name: "Chuông Đồng Chìm", desc: "Tiếng chuông báo bão của ngọn hải đăng cũ." },
      { id: "r_shoal_journal", name: "Nhật Ký Thủy Triều", desc: "Ghi chép của người giữ đèn cuối cùng." },
      { id: "r_shoal_lens", name: "Mảnh Thấu Kính", desc: "Một mảnh kính vỡ từ ngọn đèn biển." }
    ],
    bazaar: [
      { id: "r_bazaar_scale", name: "Cân San Hô", desc: "Chiếc cân của thương nhân công bằng nhất vùng." },
      { id: "r_bazaar_ledger", name: "Sổ Nợ Ngọc Trai", desc: "Mọi món nợ trên rạn san hô đều nằm ở đây." },
      { id: "r_bazaar_lantern", name: "Đèn Lồng Xanh", desc: "Thắp lên để dẫn đường qua chợ nổi." }
    ],
    stormglass: [
      { id: "r_storm_compass", name: "La Bàn Bão", desc: "Kim la bàn quay ngược khi sét đánh." },
      { id: "r_storm_mirror", name: "Mảnh Gương Sét", desc: "Phản chiếu bầu trời của một ngày chưa tới." },
      { id: "r_storm_key", name: "Chìa Khóa Tĩnh Lặng", desc: "Mở cánh cổng giữa tâm bão." }
    ],
    sunken: [
      { id: "r_sunken_tome", name: "Sách Rêu", desc: "Những trang giấy vẫn còn ẩm sau nhiều thế kỷ." },
      { id: "r_sunken_seal", name: "Ấn Đá", desc: "Con dấu của người giữ thư viện chìm." },
      { id: "r_sunken_lens", name: "Kính Sao", desc: "Một thấu kính nhìn xuyên qua nước." }
    ],
    ember: [
      { id: "r_ember_anvil", name: "Đe Lửa", desc: "Đe rèn không bao giờ nguội." },
      { id: "r_ember_core", name: "Lõi Dung Nham", desc: "Tim của một ngọn núi đã tắt." },
      { id: "r_ember_crown", name: "Vương Miện Tro", desc: "Vương miện của vị vua lò rèn cuối cùng." }
    ],
    void: [
      { id: "r_void_shard", name: "Mảnh Hư Không", desc: "Một mảnh của nơi không có ánh sáng." },
      { id: "r_void_eye", name: "Mắt Tĩnh", desc: "Nhìn vào sẽ thấy chính mình ở tương lai." },
      { id: "r_void_key", name: "Chìa Khóa Không", desc: "Mở cánh cửa không tồn tại." }
    ]
  };

  var ISLANDS = [
    {
      id: "shoals",
      chapter: 1,
      tier: 1,
      name: "Whispering Shoals",
      viName: "Bãi Cạn Thì Thầm",
      subtitle: "Xác tàu ven bờ",
      summary: "Dựng lại ngọn hải đăng đã tắt và mở tuyến hải trình đầu tiên qua làn sương.",
      reward: "Mảnh Hải Đăng",
      preview: "assets/art/island-shoals.svg",
      boardBg: "assets/art/island-shoals.svg",
      world: { x: 18, y: 24 },
      cols: 5,
      rows: 15,
      unlock: { type: "none", text: "Mở sẵn" },
      relicSet: "shoals",
      nodes: [
        { id: 0, x: 1, y: 11, type: "start", name: "Bến gãy", next: [1] },
        { id: 1, x: 2, y: 11, type: "coin", name: "Hòm gỗ dạt", next: [2] },
        { id: 2, x: 3, y: 11, type: "story", name: "Nhật ký triều", next: [3] },
        { id: 3, x: 3, y: 10, type: "encounter", name: "Cướp san hô", next: [4] },
        { id: 4, x: 3, y: 9, type: "shop", name: "Thương nhân lưu động", next: [5] },
        { id: 5, x: 2, y: 9, type: "chest", name: "Rương hàu", next: [6] },
        { id: 6, x: 1, y: 9, type: "coin", name: "Túi vỏ sò", next: [7] },
        { id: 7, x: 1, y: 8, type: "encounter", name: "Kẻ rình rạn", next: [8, 9] },
        { id: 8, x: 1, y: 7, type: "material", name: "Xác thuyền phụ tùng", next: [10] },
        { id: 9, x: 2, y: 8, type: "story", name: "Ký ức hải đăng", next: [10] },
        { id: 10, x: 2, y: 7, type: "boon", name: "Điềm báo triều", next: [11] },
        { id: 11, x: 3, y: 7, type: "shrine", name: "Miếu nước trăng", next: [12] },
        { id: 12, x: 3, y: 6, type: "encounter", name: "Bóng đen rạn đá", next: [13] },
        { id: 13, x: 3, y: 5, type: "chest", name: "Tủ tín hiệu", next: [14] },
        { id: 14, x: 4, y: 5, type: "shop", name: "Thợ vớt cảng", next: [15] },
        { id: 15, x: 4, y: 4, type: "finish", name: "Cột hải đăng", next: [] }
      ]
    },
    {
      id: "bazaar",
      chapter: 1,
      tier: 2,
      name: "Coral Bazaar",
      viName: "Chợ San Hô",
      subtitle: "Rạn thương mại",
      summary: "Len qua những con kênh nổi, đổi chác lấy hải đồ và sống sót sau những cú phục kích sau đèn lồng.",
      reward: "Bản Vẽ Chợ",
      preview: "assets/art/island-bazaar.svg",
      boardBg: "assets/art/island-bazaar.svg",
      world: { x: 70, y: 18 },
      cols: 5,
      rows: 15,
      unlock: { type: "stars", island: "shoals", count: 1, text: "Cần 1 sao ở Bãi Cạn" },
      relicSet: "bazaar",
      nodes: [
        { id: 0, x: 1, y: 12, type: "start", name: "Bến kênh", next: [1] },
        { id: 1, x: 2, y: 12, type: "coin", name: "Thuế chợ", next: [2] },
        { id: 2, x: 3, y: 12, type: "shop", name: "Môi giới ngọc trai", next: [3] },
        { id: 3, x: 3, y: 11, type: "story", name: "Sổ san hô", next: [4] },
        { id: 4, x: 3, y: 10, type: "encounter", name: "Kẻ đòi nợ", next: [5] },
        { id: 5, x: 2, y: 10, type: "chest", name: "Két giấu", next: [6] },
        { id: 6, x: 1, y: 10, type: "coin", name: "Phí đèn lồng", next: [7] },
        { id: 7, x: 1, y: 9, type: "shrine", name: "Bàn thờ dòng chảy", next: [8] },
        { id: 8, x: 2, y: 9, type: "encounter", name: "Sát thủ lươn", next: [9, 10] },
        { id: 9, x: 2, y: 8, type: "material", name: "Kho phụ tùng chìm", next: [11] },
        { id: 10, x: 3, y: 9, type: "story", name: "Tin đồn thương nhân", next: [11] },
        { id: 11, x: 3, y: 8, type: "chest", name: "Hòm chìm", next: [12] },
        { id: 12, x: 3, y: 7, type: "gate", name: "Cổng chợ", next: [13] },
        { id: 13, x: 4, y: 7, type: "boon", name: "Điềm báo chợ", next: [14] },
        { id: 14, x: 4, y: 6, type: "encounter", name: "Thủy thủ nổi loạn", next: [15] },
        { id: 15, x: 4, y: 5, type: "material", name: "Xưởng mộc trôi", next: [16] },
        { id: 16, x: 3, y: 5, type: "story", name: "Hải đồ rách", next: [17] },
        { id: 17, x: 3, y: 4, type: "finish", name: "Đại sàn giao dịch", next: [] }
      ]
    },
    {
      id: "stormglass",
      chapter: 1,
      tier: 3,
      name: "Stormglass Reach",
      viName: "Eo Kính Bão",
      subtitle: "Tuyến giông tố",
      summary: "Đi qua tâm bão, nơi mỗi cú gieo có thể đưa bạn tới kho báu hoặc thẳng vào ổ quái vật.",
      reward: "Chìa Khóa Bão",
      preview: "assets/art/island-stormglass.svg",
      boardBg: "assets/art/island-stormglass.svg",
      world: { x: 32, y: 40 },
      cols: 5,
      rows: 15,
      unlock: { type: "all-stars", islands: ["shoals", "bazaar"], count: 1, text: "Cần 1 sao ở hai đảo trước" },
      relicSet: "stormglass",
      nodes: [
        { id: 0, x: 1, y: 14, type: "start", name: "Bến bão", next: [1] },
        { id: 1, x: 2, y: 14, type: "coin", name: "Xác tàu", next: [2] },
        { id: 2, x: 3, y: 14, type: "story", name: "Mảnh kính", next: [3] },
        { id: 3, x: 3, y: 13, type: "encounter", name: "Thủy quái", next: [4] },
        { id: 4, x: 3, y: 12, type: "shop", name: "Kẻ buôn bão", next: [5] },
        { id: 5, x: 2, y: 12, type: "chest", name: "Rương sét", next: [6] },
        { id: 6, x: 1, y: 12, type: "coin", name: "Vàng chìm", next: [7] },
        { id: 7, x: 1, y: 11, type: "encounter", name: "Hải xà", next: [8, 9] },
        { id: 8, x: 1, y: 10, type: "mystery", name: "Mắt bão", next: [10] },
        { id: 9, x: 2, y: 11, type: "story", name: "Ký ức thủy thủ", next: [10] },
        { id: 10, x: 2, y: 10, type: "coin", name: "Két cướp", next: [11] },
        { id: 11, x: 3, y: 10, type: "shrine", name: "Miếu sấm", next: [12] },
        { id: 12, x: 3, y: 9, type: "encounter", name: "Bóng ma tàu", next: [13] },
        { id: 13, x: 4, y: 9, type: "chest", name: "Khoang tàu ma", next: [14] },
        { id: 14, x: 4, y: 8, type: "story", name: "La bàn gãy", next: [15, 16] },
        { id: 15, x: 4, y: 7, type: "shop", name: "Chợ bão", next: [17] },
        { id: 16, x: 3, y: 8, type: "material", name: "Gió xoáy", next: [17] },
        { id: 17, x: 3, y: 7, type: "boon", name: "Điềm báo bão", next: [18] },
        { id: 18, x: 3, y: 6, type: "gate", name: "Cổng tĩnh lặng", next: [19] },
        { id: 19, x: 4, y: 6, type: "encounter", name: "Chúa bão", next: [20] },
        { id: 20, x: 4, y: 5, type: "chest", name: "Hòm mắt bão", next: [21] },
        { id: 21, x: 3, y: 5, type: "material", name: "Đài tĩnh lặng", next: [22] },
        { id: 22, x: 2, y: 5, type: "shop", name: "Thương nhân cuối", next: [23] },
        { id: 23, x: 2, y: 4, type: "finish", name: "Tâm bão", next: [] }
      ]
    }
  ];

  // ------------------------------------------------------------------
  // Chapter 2 islands (content pass). Reuse validated 5x15 layouts,
  // change theme, tile mix, names, art and unlock chain.
  // ------------------------------------------------------------------
  function cloneNodes(base, names, overrides) {
    return base.map(function (n, i) {
      return {
        id: i,
        x: n.x,
        y: n.y,
        type: (overrides && overrides[i]) || n.type,
        name: names[i] || n.name,
        next: n.next.slice()
      };
    });
  }

  var BAZAAR_BASE = ISLANDS[1].nodes;
  var STORM_BASE = ISLANDS[2].nodes;

  ISLANDS.push({
    id: "sunken",
    chapter: 2,
    tier: 2,
    name: "Sunken Archive",
    viName: "Thư Viện Chìm",
    subtitle: "Di tích dưới triều",
    summary: "Lặn xuống thư viện của một nền văn minh đã biến mất, nơi sách vẫn thì thầm dưới lớp rêu.",
    reward: "Ấn Thư Viện",
    preview: "assets/art/island-sunken.svg",
    boardBg: "assets/art/island-sunken.svg",
    world: { x: 76, y: 48 },
    cols: 5,
    rows: 15,
    unlock: { type: "stars", island: "stormglass", count: 1, text: "Cần 1 sao ở Eo Kính Bão" },
    relicSet: "sunken",
    nodes: cloneNodes(BAZAAR_BASE, [
      "Bến rêu", "Sách trôi", "Cột đá", "Bóng nước", "Thư khố", "Ngọc hải đồ",
      "Bàn thờ", "Kẻ giữ ấn", "Hành lang", "Sách cấm", "Điềm báo cổ", "Ấn cổ",
      "Hộp mực", "Thủy triều", "Cửa đá", "Kẻ canh", "Kho lưu trữ", "Vòm sách"
    ], { 10: "boon", 16: "chest" })
  });

  ISLANDS.push({
    id: "ember",
    chapter: 2,
    tier: 3,
    name: "Ember Atoll",
    viName: "Đảo San Hô Lửa",
    subtitle: "Vành đai dung nham",
    summary: "Đi qua rạn san hô đen và lò rèn của những người thợ không bao giờ ngủ.",
    reward: "Lõi Lò Rèn",
    preview: "assets/art/island-ember.svg",
    boardBg: "assets/art/island-ember.svg",
    world: { x: 22, y: 66 },
    cols: 5,
    rows: 15,
    unlock: { type: "stars", island: "sunken", count: 2, text: "Cần 2 sao ở Thư Viện Chìm" },
    relicSet: "ember",
    nodes: cloneNodes(STORM_BASE, [
      "Bến than", "Xác tàu cháy", "Suối dung nham", "Thợ rèn lửa", "Chợ than", "Rương tro",
      "Vàng nóng", "Miếu lửa", "Rắn lửa", "Ký ức tro", "Két lửa", "Bàn thờ",
      "Bóng lửa", "Hầm lò", "Cầu dung nham", "Điềm báo lửa", "Rương đá", "Tàn tích",
      "Chợ đen", "Khoáng thạch", "Cổng lửa", "Chúa lò", "Hòm than", "Vực tro"
    ], { 15: "boon", 16: "chest" })
  });

  ISLANDS.push({
    id: "void",
    chapter: 2,
    tier: 3,
    name: "Voidbreak",
    viName: "Vực Hư Không",
    subtitle: "Rìa ánh sáng",
    summary: "Nơi biển kết thúc và bầu trời bắt đầu vỡ. Chỉ những con tàu dám đi vào mới thấy chìa khóa.",
    reward: "Chìa Khóa Không",
    preview: "assets/art/island-void.svg",
    boardBg: "assets/art/island-void.svg",
    world: { x: 64, y: 80 },
    cols: 5,
    rows: 15,
    unlock: { type: "stars", island: "ember", count: 3, text: "Cần 3 sao ở Đảo San Hô Lửa" },
    relicSet: "void",
    nodes: cloneNodes(STORM_BASE, [
      "Bến hư không", "Mảnh sao", "Ký ức vỡ", "Sóng tĩnh", "Chợ bóng", "Rương gương",
      "Tinh thể", "Miếu lặng", "Kẻ không mặt", "Thư viện trôi", "Két gương", "Cửa không",
      "Bóng tối", "Xác tàu lơ lửng", "Cầu ánh sáng", "Điềm báo không", "Rương hư không", "Tàn tích sao",
      "Chợ cuối", "Mảnh vỡ", "Cổng hư không", "Chúa vực", "Hòm gương", "Tâm hư không"
    ], { 16: "boon", 15: "story" })
  });

  var TUTORIAL_ISLAND = {
    id: "prologue",
    tier: 1,
    name: "Whispering Shoals",
    viName: "Bãi Cạn Thì Thầm",
    subtitle: "Chuyến mở đầu",
    summary: "Chuyến đi ngắn để làm quen với xúc xắc, sương mù và những cư dân đầu tiên.",
    reward: "Mảnh Hải Đăng",
    preview: "assets/art/island-shoals.svg",
    boardBg: "assets/art/island-shoals.svg",
    cols: 5,
    rows: 6,
    unlock: { type: "none", text: "Mở sẵn" },
    relicSet: "shoals",
    nodes: [
      { id: 0, x: 1, y: 4, type: "start", name: "Bến gãy", next: [1] },
      { id: 1, x: 2, y: 4, type: "coin", name: "Hòm gỗ dạt", next: [2] },
      { id: 2, x: 3, y: 4, type: "story", name: "Nhật ký triều", next: [3] },
      { id: 3, x: 3, y: 3, type: "encounter", name: "Cướp san hô", next: [4] },
      { id: 4, x: 3, y: 2, type: "chest", name: "Rương hàu", next: [5] },
      { id: 5, x: 2, y: 2, type: "finish", name: "Cột hải đăng", next: [] }
    ]
  };

  var CREW = [
    { id: "marlow", name: "Marlow", role: "Hoa tiêu", icon: "🧭", portrait: "assets/art/crew-marlow.svg", bonusKey: "chestCoin", perLevel: 0.02, bonus: "+2% coin từ rương", unlock: { type: "free" } },
    { id: "sable", name: "Sable", role: "Thủ quỹ", icon: "💰", portrait: "assets/art/crew-sable.svg", bonusKey: "coinTile", perLevel: 0.03, bonus: "+3% coin từ ô kho báu", unlock: { type: "relic", cost: 15 } },
    { id: "iona", name: "Iona", role: "Gọi triều", icon: "🌊", portrait: "assets/art/crew-iona.svg", bonusKey: "charge", perLevel: 0.01, bonus: "+1% tỉ lệ Charge", unlock: { type: "relic", cost: 30 } },
    { id: "brann", name: "Brann", role: "Thuyền trưởng", icon: "⚓", portrait: "assets/art/crew-brann.svg", bonusKey: "refund", perLevel: 0.01, bonus: "+1% hoàn dice (tối đa 15%)", unlock: { type: "relic", cost: 50 } },
    { id: "pip", name: "Pip", role: "Bé cabin", icon: "🎣", portrait: "assets/art/crew-pip.svg", bonusKey: "part", perLevel: 0.02, bonus: "+2% phụ tùng", unlock: { type: "harbor", level: 3 } },
    { id: "vesk", name: "Vesk", role: "Vẽ hải đồ", icon: "🗺️", portrait: "assets/art/crew-vesk.svg", bonusKey: "encounter", perLevel: 0.02, bonus: "+2% thưởng giao chiến", unlock: { type: "harbor", level: 4 } },
    { id: "nyra", name: "Nyra", role: "Thợ lặn", icon: "🐚", portrait: "assets/art/crew-nyra.svg", bonusKey: "coinTile", perLevel: 0.02, bonus: "+2% coin từ ô kho báu", unlock: { type: "relic", cost: 70 } },
    { id: "orin", name: "Orin", role: "Học giả", icon: "📚", portrait: "assets/art/crew-orin.svg", bonusKey: "charge", perLevel: 0.01, bonus: "+1% tỉ lệ Charge", unlock: { type: "relic", cost: 90 } },
    { id: "tavi", name: "Tavi", role: "Đầu bếp", icon: "🍲", portrait: "assets/art/crew-tavi.svg", bonusKey: "chestCoin", perLevel: 0.02, bonus: "+2% coin từ rương", unlock: { type: "relic", cost: 110 } }
  ];

  var BOONS = [
    { id: "coin", name: "Túi vàng", icon: "💰", desc: "+10% coin cho phần còn lại của chuyến đi", effect: { coin: 0.10 }, result: "+10% coin trong run" },
    { id: "vision", name: "Bản đồ cũ", icon: "🗺️", desc: "+1 tầm nhìn sương mù", effect: { vision: 1 }, result: "+1 tầm nhìn" },
    { id: "charge", name: "Lời thề", icon: "⚡", desc: "+8% tỉ lệ Charge", effect: { charge: 0.08 }, result: "+8% Charge" },
    { id: "shop", name: "Mặc cả", icon: "🏷️", desc: "Giảm 10% giá shop", effect: { shop: 0.10 }, result: "-10% giá shop" },
    { id: "dice", name: "Gió thuận", icon: "🎲", desc: "+1 dice ngay", effect: { dice: 1 }, result: "+1 dice" },
    { id: "part", name: "Hộp phụ tùng", icon: "⚙️", desc: "+1 phụ tùng", effect: { part: 1 }, result: "+1 phụ tùng" },
    { id: "relic", name: "Mảnh cổ vật", icon: "📜", desc: "+1 cổ vật của đảo", effect: { relic: 1 }, result: "+1 cổ vật" }
  ];

  var HARBOR = [
    { id: "beacon", name: "Hải đăng", icon: "🗼", art: "assets/art/icon-beacon.svg", effect: "coin", perLevel: 0.03, text: "+3% coin mỗi cấp", milestoneL: 4, milestone: "Tầm nhìn +1" },
    { id: "shipyard", name: "Xưởng tàu", icon: "⚓", art: "assets/art/icon-shipyard.svg", effect: "regen", perLevel: 0.02, text: "+2% tốc hồi dice mỗi cấp", milestoneL: 5, milestone: "Dice cap +1" },
    { id: "market", name: "Chợ cá", icon: "🐟", art: "assets/art/icon-market.svg", effect: "shop", perLevel: 0.04, text: "Giảm 4% giá shop mỗi cấp", milestoneL: 4, milestone: "+1 offer" },
    { id: "tavern", name: "Quán trọ", icon: "🍲", art: "assets/art/icon-tavern.svg", effect: "xp", perLevel: 0.08, text: "+8% XP thuyền trưởng mỗi cấp", milestoneL: 5, milestone: "+1 slot crew" },
    { id: "vault", name: "Kho cổ vật", icon: "🏛️", art: "assets/art/icon-vault.svg", effect: "part", perLevel: 0.05, text: "+5% phụ tùng mỗi cấp", milestoneL: 3, milestone: "Xem trước bộ sưu tập" }
  ];

  var MODIFIERS = [
    { id: "ember", name: "Thủy triều than", icon: "🔥", desc: "+30% coin từ kho báu và rương", effect: { coin: 0.3 } },
    { id: "fog", name: "Màn sương dày", icon: "🌫️", desc: "Tầm nhìn −1, +10% relic", effect: { vision: -1, relic: 1.1 } },
    { id: "calm", name: "Biển lặng", icon: "🌤️", desc: "+10% tỉ lệ Charge", effect: { charge: 0.1 } },
    { id: "rich", name: "Vùng nước giàu", icon: "💎", desc: "Shop có thêm 1 món", effect: { shopSlot: 1 } },
    { id: "wreck", name: "Mùa xác tàu", icon: "🎣", desc: "+30% coin từ rương, −10% coin thường", effect: { chest: 0.3, coin: -0.1 } },
    { id: "merchant", name: "Gió thương nhân", icon: "🧾", desc: "Giảm 15% giá shop", effect: { shopDiscount: 0.15 } }
  ];

  var SHOP_ITEMS = [
    { id: "dice2", tab: "dice", name: "Túi 2 xúc xắc", icon: "🎲", desc: "+2 dice", price: 180, currency: "coin", cap: 3, effect: { dice: 2 } },
    { id: "dice5", tab: "dice", name: "Hòm 5 xúc xắc", icon: "🎲", desc: "+5 dice", price: 420, currency: "coin", cap: 1, effect: { dice: 5 } },
    { id: "fixed1", tab: "dice", name: "Xúc xắc cố định", icon: "🎯", desc: "+1 fixed dice", price: 350, currency: "coin", cap: 1, effect: { fixed: 1 } },
    { id: "relic1", tab: "relic", name: "Cổ vật thất lạc", icon: "📜", desc: "+1 relic", price: 260, currency: "coin", cap: 2, effect: { relic: 1 } },
    { id: "relic3", tab: "relic", name: "Bộ 3 cổ vật", icon: "📜", desc: "+3 relic", price: 700, currency: "coin", cap: 1, effect: { relic: 3 } },
    { id: "part1", tab: "harbor", name: "Phụ tùng cảng", icon: "⚙️", desc: "+1 harbor part", price: 400, currency: "coin", cap: 3, effect: { part: 1 } },
    { id: "part3", tab: "harbor", name: "Thùng phụ tùng", icon: "⚙️", desc: "+3 harbor part", price: 1050, currency: "coin", cap: 1, effect: { part: 3 } }
  ];

  var COSMETICS = [
    { id: "ship_default", name: "Tàu Gỗ", icon: "🚢", price: 0, desc: "Con tàu khởi đầu." },
    { id: "ship_emerald", name: "Tàu Ngọc Lục", icon: "⛵", price: 120, desc: "Cánh buồm xanh ngọc." },
    { id: "ship_crimson", name: "Tàu San Hô", icon: "🛥️", price: 180, desc: "Thân tàu đỏ san hô." }
  ];

  var GEM_PACKS = [
    { id: "gem_s", name: "Túi Đá", gems: 100, price: "$0.99" },
    { id: "gem_m", name: "Rương Đá", gems: 550, price: "$4.99" },
    { id: "gem_l", name: "Kho Đá", gems: 1200, price: "$9.99" }
  ];

  var DAILY_MISSIONS = [
    { id: "rolls", name: "Gieo 8 lần", icon: "🎲", target: 8, reward: { coin: 80 } },
    { id: "wins", name: "Thắng 2 giao chiến", icon: "⚔️", target: 2, reward: { relic: 1 } },
    { id: "clears", name: "Hoàn thành 1 đảo", icon: "🏁", target: 1, reward: { part: 2, coin: 100 } }
  ];

  var LOGIN_REWARDS = [
    { day: 1, coin: 100 },
    { day: 2, coin: 140 },
    { day: 3, coin: 180, dice: 1 },
    { day: 4, coin: 220 },
    { day: 5, coin: 260, dice: 1 },
    { day: 6, coin: 320, relic: 1 },
    { day: 7, coin: 400, dice: 2, relic: 1 }
  ];

  var RANK_XP = [0, 120, 350, 800, 1600, 3000, 5200, 8500, 13000, 20000];

  function seasonReward(tier, premium) {
    var out = {};
    if (!premium) {
      out.coin = 120 + tier * 20;
      if (tier % 5 === 0) out.dice = 1;
      if (tier % 10 === 0) out.relic = 1;
    } else {
      out.gem = 10 + Math.floor(tier / 5) * 5;
      if (tier % 10 === 0) out.fixed = 1;
      if (tier === 30) out.cosmetic = "ship_crimson";
    }
    return out;
  }

  return {
    BAL: BAL,
    TILES: TILES,
    REWARDS: REWARDS,
    RELICS: RELICS,
    ISLANDS: ISLANDS,
    TUTORIAL_ISLAND: TUTORIAL_ISLAND,
    CREW: CREW,
    BOONS: BOONS,
    HARBOR: HARBOR,
    MODIFIERS: MODIFIERS,
    SHOP_ITEMS: SHOP_ITEMS,
    COSMETICS: COSMETICS,
    GEM_PACKS: GEM_PACKS,
    DAILY_MISSIONS: DAILY_MISSIONS,
    LOGIN_REWARDS: LOGIN_REWARDS,
    RANK_XP: RANK_XP,
    seasonReward: seasonReward
  };
});
