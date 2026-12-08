/* =====================================================
   高德地图：组会摸鱼定旅游地方 —— 选城市、查景点口碑、避开踩雷坑点、敲定行程
   亮度相关：白天模式画面亮，深色模式 = 夜间地图很暗；
             「实景图层」高亮展示人流热力与避雷提示，但画面很亮；
             低亮度下景点卡片里的「避雷 / 排队 / 闭馆」小字很难看清
   声音相关：没静音时选点、测算路线、确定目的地都会触发高德语音外放
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;

  const CITIES = [
    {
      name: '杭州西湖', sub: '水乡漫游 · 2天1晚', km: 860, theme: 'lake',
      pois: [
        { n: '断桥残雪', cat: '景点', e: '🌉', x: 0.56, y: 0.34, rate: '4.8', price: '免门票', note: '口碑：清晨人少 · 湖景绝美', trap: false },
        { n: '法喜寺', cat: '秘境', e: '🏯', x: 0.22, y: 0.50, rate: '4.9', price: '¥10', note: '口碑：山林清幽 · 斋饭好吃', trap: false },
        { n: '满觉陇茶室', cat: '美食', e: '🍵', x: 0.34, y: 0.72, rate: '4.8', price: '人均¥48', note: '口碑：本地人常去 · 桂花茶香', trap: false },
        { n: '河坊街网红摊', cat: '美食', e: '🍢', x: 0.79, y: 0.63, rate: '4.0', price: '人均¥85', note: '避雷：游客扎堆 · 又贵又排队', trap: true },
        { n: '雷峰塔观景台', cat: '景点', e: '🗼', x: 0.55, y: 0.68, rate: '4.5', price: '¥40', note: '提示：实时排队 110 分钟', trap: true },
      ],
    },
    {
      name: '大理洱海', sub: '环湖放空 · 3天2晚', km: 2140, theme: 'coastR',
      pois: [
        { n: '龙龛码头', cat: '景点', e: '🌅', x: 0.68, y: 0.60, rate: '4.9', price: '免门票', note: '口碑：日出绝美 · 骑行顺路', trap: false },
        { n: '喜洲古镇', cat: '秘境', e: '🌾', x: 0.48, y: 0.29, rate: '4.8', price: '免门票', note: '口碑：稻田咖啡 · 粑粑超香', trap: false },
        { n: '才村白族小馆', cat: '美食', e: '🍲', x: 0.30, y: 0.48, rate: '4.8', price: '人均¥55', note: '口碑：地道酸辣鱼 · 不踩雷', trap: false },
        { n: '网红天空之镜', cat: '打卡', e: '🪞', x: 0.80, y: 0.41, rate: '3.8', price: '¥88', note: '避雷：道具简陋 · 排队拍照', trap: true },
        { n: '古城主街酒吧', cat: '打卡', e: '🍹', x: 0.25, y: 0.68, rate: '3.9', price: '人均¥160', note: '提示：低消套路 · 极其吵闹', trap: true },
      ],
    },
    {
      name: '青岛海滨', sub: '吹海风 · 周末两日', km: 640, theme: 'coastB',
      pois: [
        { n: '小麦岛公园', cat: '景点', e: '🏝️', x: 0.78, y: 0.64, rate: '4.9', price: '免门票', note: '口碑：落日草坪 · 海风治愈', trap: false },
        { n: '大学路转角', cat: '秘境', e: '🧱', x: 0.34, y: 0.46, rate: '4.7', price: '免门票', note: '口碑：红墙老洋房 · 地铁直达', trap: false },
        { n: '营口路海鲜街', cat: '美食', e: '🦀', x: 0.50, y: 0.31, rate: '4.8', price: '人均¥65', note: '口碑：现买现加工 · 鲜啤管够', trap: false },
        { n: '栈桥游船码头', cat: '景点', e: '⛵', x: 0.24, y: 0.70, rate: '4.2', price: '¥120', note: '提示：今日大风 · 游船停航', trap: true },
        { n: '劈柴院小吃摊', cat: '美食', e: '🦑', x: 0.56, y: 0.54, rate: '3.9', price: '人均¥75', note: '避雷：多半成品 · 本地人不去', trap: true },
      ],
    },
    {
      name: '西安古城', sub: '碳水狂欢 · 2天1晚', km: 1080, theme: 'grid',
      pois: [
        { n: '城墙永宁门', cat: '景点', e: '🏯', x: 0.50, y: 0.56, rate: '4.9', price: '¥54', note: '口碑：傍晚骑行 · 长安夜景绝', trap: false },
        { n: '洒金桥早市', cat: '美食', e: '🍜', x: 0.30, y: 0.36, rate: '4.9', price: '人均¥25', note: '口碑：肉丸胡辣汤 · 本地私藏', trap: false },
        { n: '碑林博物馆', cat: '秘境', e: '📜', x: 0.68, y: 0.50, rate: '4.8', price: '¥65', note: '口碑：宝藏展馆 · 空调足不挤', trap: false },
        { n: '回民街主街', cat: '美食', e: '🍢', x: 0.44, y: 0.41, rate: '4.0', price: '人均¥90', note: '避雷：商业化重 · 价格虚高', trap: true },
        { n: '不夜城主舞台', cat: '景点', e: '🏮', x: 0.72, y: 0.73, rate: '4.4', price: '免门票', note: '提示：限流拥堵 · 寸步难行', trap: true },
      ],
    },
    {
      name: '成都慢游', sub: '火锅看熊猫 · 周末', km: 1520, theme: 'river',
      pois: [
        { n: '熊猫基地南门', cat: '景点', e: '🐼', x: 0.54, y: 0.32, rate: '4.9', price: '¥55', note: '口碑：早去不晒 · 顺路看花花', trap: false },
        { n: '玉林社区街区', cat: '秘境', e: '☕', x: 0.36, y: 0.68, rate: '4.8', price: '免门票', note: '口碑：社区小店 · 市井烟火气', trap: false },
        { n: '奎星楼老火锅', cat: '美食', e: '🍲', x: 0.30, y: 0.44, rate: '4.9', price: '人均¥72', note: '口碑：锅底醇厚 · 顺路不排队', trap: false },
        { n: '宽窄巷子采耳', cat: '打卡', e: '🏮', x: 0.49, y: 0.49, rate: '3.8', price: '¥158', note: '避雷：隐形消费 · 评论翻车', trap: true },
        { n: '春熙路网红茶', cat: '美食', e: '🧋', x: 0.74, y: 0.56, rate: '4.2', price: '¥38', note: '提示：前方 180 杯等待制作', trap: true },
      ],
    },
    {
      name: '厦门鼓浪屿', sub: '海岛吹风 · 2天1晚', km: 1320, theme: 'bay',
      pois: [
        { n: '黄厝海滩', cat: '景点', e: '🌊', x: 0.76, y: 0.66, rate: '4.9', price: '免门票', note: '口碑：人少沙细 · 橘子海日出', trap: false },
        { n: '沙坡尾西区', cat: '秘境', e: '🎨', x: 0.48, y: 0.54, rate: '4.8', price: '免门票', note: '口碑：复古渔港 · 宝藏小店多', trap: false },
        { n: '八市海鲜老店', cat: '美食', e: '🍤', x: 0.52, y: 0.33, rate: '4.9', price: '人均¥32', note: '口碑：现炸五香 · 老字号稳', trap: false },
        { n: '日光岩索道', cat: '景点', e: '🚠', x: 0.22, y: 0.56, rate: '4.4', price: '¥60', note: '提示：设备检修 · 今日关闭', trap: true },
        { n: '曾厝垵海鲜摊', cat: '美食', e: '🦞', x: 0.70, y: 0.43, rate: '3.7', price: '人均¥180', note: '避雷：称重套路 · 差评偏多', trap: true },
      ],
    },
    {
      name: '苏州平江', sub: '江南园林 · 周末一日', km: 790, theme: 'canal',
      pois: [
        { n: '艺圃茶馆', cat: '秘境', e: '🍵', x: 0.28, y: 0.44, rate: '4.9', price: '¥10', note: '口碑：小众园林 · 临水喝茶', trap: false },
        { n: '双塔市集', cat: '美食', e: '🥟', x: 0.54, y: 0.56, rate: '4.8', price: '人均¥35', note: '口碑：糖粥生煎 · 干净好逛', trap: false },
        { n: '金鸡湖步道', cat: '景点', e: '🌇', x: 0.80, y: 0.48, rate: '4.8', price: '免门票', note: '口碑：地铁直达 · 晚霞绝佳', trap: false },
        { n: '山塘高价游船', cat: '景点', e: '🚣', x: 0.34, y: 0.28, rate: '4.1', price: '¥130', note: '提示：排队 95 分钟 · 拥挤', trap: true },
        { n: '网红竹筒奶茶', cat: '美食', e: '🎋', x: 0.56, y: 0.34, rate: '3.8', price: '¥38', note: '避雷：高糖打卡 · 纯智商税', trap: true },
      ],
    },
    {
      name: '重庆山城', sub: '魔幻 8D · 2天1晚', km: 1460, theme: 'twoRivers',
      pois: [
        { n: '山城步道', cat: '景点', e: '🪜', x: 0.36, y: 0.62, rate: '4.9', price: '免门票', note: '口碑：悬崖江景 · 沿途好出片', trap: false },
        { n: '下浩里老街', cat: '秘境', e: '🏮', x: 0.74, y: 0.66, rate: '4.8', price: '免门票', note: '口碑：文艺静谧 · 俯瞰大桥', trap: false },
        { n: '防空洞老火锅', cat: '美食', e: '🌶️', x: 0.30, y: 0.38, rate: '4.9', price: '人均¥68', note: '口碑：地道老油 · 本地人常去', trap: false },
        { n: '洪崖洞捷径梯', cat: '打卡', e: '🌉', x: 0.66, y: 0.44, rate: '3.6', price: '¥40', note: '避雷：假快速路 · 依然堵死', trap: true },
        { n: '李子坝观景台', cat: '景点', e: '🚝', x: 0.50, y: 0.29, rate: '4.3', price: '免门票', note: '提示：人山人海 · 拥堵严重', trap: true },
      ],
    },
  ];

  const PAL = {
    day: {
      land: '#f3efe7', blk: '#e7e1d5', park: '#d3eac8', water: '#b8ddf6', road: '#ffffff',
      casing: '#d5cfc2', highway: '#ffd479', rail: '#9aa8bd', label: '#2c3442', lblBg: 'rgba(255,255,255,.92)',
    },
    night: {
      land: '#151b26', blk: '#1c2433', park: '#182c23', water: '#11263d', road: '#364156',
      casing: '#0e131c', highway: '#735b2a', rail: '#46546b', label: '#dfe6f2', lblBg: 'rgba(22,28,40,.9)',
    },
    sat: {
      land: '#2f4531', blk: '#3c523c', park: '#244d2a', water: '#1b4a6e', road: '#f2e8cf',
      casing: '#1e2c20', highway: '#ffbe47', rail: '#cfd8e3', label: '#ffffff', lblBg: 'rgba(14,20,28,.82)',
    },
  };

  let st = null, root = null, cv = null, ctx = null, dpr = 1, clock = 0;
  let headEl = null, sheetEl = null, satBtn = null, pinBoxes = [];

  function pickCity(excludeIdx) {
    const pool = CITIES.map((_, i) => i).filter((i) => i !== excludeIdx);
    const idx = G.pick(pool);
    const city = CITIES[idx];
    // 稍微错开顺序并随机分配位置偏移，保持可读不重叠
    st.cityIdx = idx;
    st.city = city;
    st.pois = city.pois.map((p, i) => Object.assign({ id: i }, p));
    st.sel = 0;
    st.picks = [];
    st.inspected = {};
    st.inspected[0] = 1;
    st.sat = false;
    st.doneFlash = 0;
    st.tripT = 0;
    renderHeader();
    renderSheet();
  }

  function renderHeader() {
    if (!headEl || !st) return;
    const c = st.city;
    headEl.innerHTML =
      '<div class="map-dest">' +
      '<button class="map-back" aria-label="返回桌面" title="返回桌面"><svg class="ic"><use href="#i-back"/></svg></button>' +
      '<i>🗺️</i>' +
      '<div><small>' + c.sub + '</small><b>' + c.name + '</b></div>' +
      '<span class="map-count' + (st.picks.length >= 2 ? ' ok' : '') + '">已定 ' + st.picks.length + '/2</span>' +
      '</div>' +
      '<div class="map-eta">点地图选 <b>2 个好去处</b> 敲定旅游地 · 避开排队/避雷坑点</div>';
    headEl.querySelector('.map-back').addEventListener('click', () => { if (G.phone.isVisible()) G.phone.home(); });
    if (satBtn) {
      satBtn.classList.toggle('on', st.sat);
      satBtn.textContent = st.sat ? '实景·亮' : '实景';
    }
  }

  function renderSheet() {
    if (!sheetEl || !st) return;
    const p = st.pois[st.sel];
    const picked = st.picks.includes(p.id);
    const ready = st.picks.length >= 2;
    const revealTrap = p.trap && st.sat;
    const noteCls = 'map-note' + (p.trap ? (revealTrap ? ' trap-hi' : ' trap-dim') : '');
    sheetEl.innerHTML =
      '<div class="ms-top">' +
      '<span class="ms-ic">' + p.e + '</span>' +
      '<div class="ms-info"><div class="ms-row"><b>' + p.n + '</b><span class="ms-cat">' + p.cat + '</span>' +
      '<span class="ms-rate">★' + p.rate + '</span></div>' +
      '<div class="' + noteCls + '">' + p.price + ' · ' + p.note + '</div></div>' +
      '</div>' +
      '<div class="ms-acts">' +
      '<button class="ms-pick' + (picked ? ' on' : '') + '">' + (picked ? '✓ 已加入行程' : '+ 加入行程') + '</button>' +
      '<button class="ms-go' + (ready ? ' ready' : '') + '">' + (ready ? '确定去这！' : '还需选 ' + (2 - st.picks.length) + ' 个') + '</button>' +
      '</div>';
    sheetEl.querySelector('.ms-pick').addEventListener('click', togglePick);
    sheetEl.querySelector('.ms-go').addEventListener('click', confirmTrip);
  }

  function selectPoi(idx) {
    if (!st || !G.phone.isVisible()) return;
    st.sel = ((idx % st.pois.length) + st.pois.length) % st.pois.length;
    if (!st.inspected[st.sel]) {
      st.inspected[st.sel] = 1;
      G.addScore(4, false);
    }
    G.sfx.play('click');
    renderSheet();
  }

  function togglePick() {
    if (!st || !G.phone.isVisible()) return;
    const id = st.pois[st.sel].id;
    const i = st.picks.indexOf(id);
    if (i >= 0) {
      st.picks.splice(i, 1);
      G.sfx.play('click');
    } else {
      if (st.picks.length >= 2) st.picks.shift();
      st.picks.push(id);
      G.sfx.play('coin');
      if (st.picks.length === 2 && G.chance(0.45)) {
        G.phone.noise(0.35, '高德地图：「正在为您测算景区路线，全程约 ' + st.city.km + ' 公里」');
      }
    }
    renderHeader();
    renderSheet();
  }

  function confirmTrip() {
    if (!st || !G.phone.isVisible()) return;
    if (st.picks.length < 2) {
      G.sfx.play('bad');
      G.floatAtPhone('再选 ' + (2 - st.picks.length) + ' 个景点', '#ffb547');
      return;
    }
    const chosen = st.picks.map((id) => st.pois[id]);
    const traps = chosen.filter((p) => p.trap);
    if (traps.length) {
      G.sfx.play('bad');
      G.addScore(-15, '旅游踩雷了');
      G.toast('高德地图：' + traps[0].n + '踩雷了（' + traps[0].note + '），调亮或开实景看清再选！', 'warn', 2800);
      // 自动取消踩雷点，方便玩家改选
      st.picks = st.picks.filter((id) => !st.pois[id].trap);
      renderHeader();
      renderSheet();
      return;
    }
    const speedBonus = Math.max(0, Math.round(18 - st.tripT * 0.9));
    const total = 55 + speedBonus;
    G.S.stats.arrivals++;
    G.addScore(total, '敲定' + st.city.name);
    G.sfx.play('win');
    G.toast('旅游地定好了：' + st.city.name + '（' + chosen.map((p) => p.n).join(' + ') + '）！', 'good', 2600);
    if (G.chance(0.65)) {
      G.phone.noise(0.45, '高德地图：「已收藏' + st.city.name + '行程，祝您旅途愉快！」');
    }
    st.doneFlash = 0.7;
    pickCity(st.cityIdx);
  }

  function size() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function drawTerrain(W, H, pal, theme) {
    ctx.fillStyle = pal.land;
    ctx.fillRect(0, 0, W, H);
    // 公园绿地背景块
    ctx.fillStyle = pal.park;
    rr(W * 0.05, H * 0.16, W * 0.36, H * 0.24, W * 0.06); ctx.fill();
    rr(W * 0.56, H * 0.56, W * 0.38, H * 0.26, W * 0.07); ctx.fill();
    // 城市街区质感
    ctx.fillStyle = pal.blk;
    for (let i = 0; i < 6; i++) {
      const bx = W * (0.08 + ((i * 29) % 72) / 100);
      const by = H * (0.24 + ((i * 19) % 52) / 100);
      rr(bx, by, W * 0.14, H * 0.06, W * 0.015); ctx.fill();
    }
    // 城市水系 / 海岸 / 湖泊特色
    ctx.fillStyle = pal.water;
    ctx.strokeStyle = pal.water;
    if (theme === 'lake') {
      ctx.beginPath(); ctx.ellipse(W * 0.44, H * 0.49, W * 0.23, H * 0.15, -0.15, 0, Math.PI * 2); ctx.fill();
    } else if (theme === 'coastR') {
      ctx.beginPath(); ctx.moveTo(W * 0.68, 0); ctx.quadraticCurveTo(W * 0.58, H * 0.48, W * 0.72, H); ctx.lineTo(W, H); ctx.lineTo(W, 0); ctx.closePath(); ctx.fill();
    } else if (theme === 'coastB') {
      ctx.beginPath(); ctx.moveTo(0, H * 0.74); ctx.quadraticCurveTo(W * 0.45, H * 0.63, W, H * 0.72); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    } else if (theme === 'bay') {
      ctx.beginPath(); ctx.moveTo(0, H * 0.38); ctx.quadraticCurveTo(W * 0.35, H * 0.46, W * 0.42, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = pal.park;
      ctx.beginPath(); ctx.ellipse(W * 0.2, H * 0.58, W * 0.14, H * 0.11, 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (theme === 'river' || theme === 'twoRivers') {
      ctx.lineWidth = W * 0.07; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-W * 0.05, H * 0.35); ctx.bezierCurveTo(W * 0.35, H * 0.42, W * 0.62, H * 0.56, W * 1.05, H * 0.46); ctx.stroke();
      if (theme === 'twoRivers') {
        ctx.beginPath(); ctx.moveTo(W * 0.15, H * 0.85); ctx.quadraticCurveTo(W * 0.54, H * 0.62, W * 0.64, H * 0.49); ctx.stroke();
      }
    } else if (theme === 'canal') {
      ctx.lineWidth = W * 0.032;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.42); ctx.lineTo(W, H * 0.42);
      ctx.moveTo(W * 0.45, 0); ctx.lineTo(W * 0.45, H);
      ctx.moveTo(W * 0.76, H * 0.28); ctx.ellipse(W * 0.84, H * 0.52, W * 0.16, H * 0.15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();
    } else if (theme === 'grid') {
      // 西安城墙方框
      ctx.strokeStyle = pal.highway; ctx.lineWidth = W * 0.02;
      rr(W * 0.24, H * 0.32, W * 0.52, H * 0.28, W * 0.02); ctx.stroke();
    }

    // 主干路网
    const drawRoads = () => {
      ctx.beginPath();
      ctx.moveTo(0, H * 0.36); ctx.quadraticCurveTo(W * 0.5, H * 0.31, W, H * 0.38);
      ctx.moveTo(0, H * 0.64); ctx.quadraticCurveTo(W * 0.5, H * 0.60, W, H * 0.68);
      ctx.moveTo(W * 0.30, H * 0.14); ctx.lineTo(W * 0.34, H * 0.86);
      ctx.moveTo(W * 0.67, H * 0.14); ctx.lineTo(W * 0.64, H * 0.86);
      ctx.stroke();
    };
    ctx.lineCap = 'round';
    ctx.strokeStyle = pal.casing; ctx.lineWidth = W * 0.032; drawRoads();
    ctx.strokeStyle = pal.road; ctx.lineWidth = W * 0.02; drawRoads();

    // 高铁虚线
    ctx.strokeStyle = pal.rail; ctx.lineWidth = W * 0.008; ctx.setLineDash([W * 0.025, W * 0.02]);
    ctx.beginPath(); ctx.moveTo(0, H * 0.22); ctx.quadraticCurveTo(W * 0.5, H * 0.19, W, H * 0.24); ctx.stroke();
    ctx.setLineDash([]);
  }

  function draw() {
    const W = cv.width, H = cv.height, dark = !!G.S.darkMode;
    const pal = st.sat ? PAL.sat : dark ? PAL.night : PAL.day;
    const u = W / 100;

    drawTerrain(W, H, pal, st.city.theme);

    // 坐标映射：避开顶部卡片和底部详情卡片
    const px = (p) => W * (0.09 + p.x * 0.82);
    const py = (p) => H * (0.24 + (p.y - 0.22) * 0.86);

    // 实景模式：高亮展示拥堵/坑点热力圈
    if (st.sat) {
      st.pois.forEach((p) => {
        const x = px(p), y = py(p);
        const rad = u * (p.trap ? 16 : 11);
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        if (p.trap) {
          g.addColorStop(0, 'rgba(255,75,65,.62)');
          g.addColorStop(0.55, 'rgba(255,160,40,.28)');
          g.addColorStop(1, 'rgba(255,75,65,0)');
        } else {
          g.addColorStop(0, 'rgba(48,220,140,.42)');
          g.addColorStop(1, 'rgba(48,220,140,0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      });
    }

    // 已加入行程之间的高德路线弧线
    if (st.picks.length === 2) {
      const a = st.pois[st.picks[0]], b = st.pois[st.picks[1]];
      const ax = px(a), ay = py(a), bx = px(b), by = py(b);
      const mx = (ax + bx) / 2, my = (ay + by) / 2 - u * 7;
      ctx.strokeStyle = 'rgba(22,119,255,.32)'; ctx.lineWidth = u * 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
      ctx.strokeStyle = '#1677ff'; ctx.lineWidth = u * 1.4;
      ctx.setLineDash([u * 2.4, u * 1.8]);
      ctx.lineDashOffset = -clock * u * 12;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
      ctx.setLineDash([]);
      // 距离时间气泡
      const mins = Math.max(8, Math.round(Math.hypot(a.x - b.x, a.y - b.y) * 45));
      const tag = '顺路 · 约 ' + mins + ' 分钟';
      ctx.font = '700 ' + Math.round(u * 3.6) + 'px "PingFang SC","Microsoft YaHei",sans-serif';
      const tw = ctx.measureText(tag).width + u * 3.6;
      const lx = mx, ly = (ay + by) / 2 - u * 3.8;
      ctx.fillStyle = '#1677ff';
      rr(lx - tw / 2, ly - u * 2.6, tw, u * 5.2, u * 2.6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tag, lx, ly + u * 0.1);
    }

    // 绘制所有景点 Pin（把选中的放最后画在最上层）
    pinBoxes = [];
    const order = st.pois.map((_, i) => i).sort((a, b) => (a === st.sel ? 1 : b === st.sel ? -1 : 0));
    order.forEach((i) => {
      const p = st.pois[i];
      const x = px(p), y = py(p);
      const isSel = i === st.sel;
      const isPick = st.picks.includes(p.id);
      const r = u * (isSel ? 5.6 : 4.5);
      pinBoxes.push({ i, x, y, r: u * 10 });

      // 选中脉动光环
      if (isSel) {
        const pulse = (clock % 1.4) / 1.4;
        ctx.fillStyle = 'rgba(22,119,255,' + (0.35 * (1 - pulse)).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, y, r * (1.2 + pulse * 1.3), 0, Math.PI * 2); ctx.fill();
      }
      // 影子
      ctx.fillStyle = 'rgba(0,0,0,.24)';
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.25, r * 0.9, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
      // 针头颜色：已选绿 / 选中蓝 / 实景坑点红 / 普通橙红
      const col = isPick ? '#19b866' : isSel ? '#1677ff' : (st.sat && p.trap) ? '#ff3b30' : '#ff6b4a';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x - r * 0.45, y - r * 1.0, x - r * 1.25, y - r * 1.3, x - r * 1.25, y - r * 2.15);
      ctx.arc(x, y - r * 2.15, r * 1.25, Math.PI, 0);
      ctx.bezierCurveTo(x + r * 1.25, y - r * 1.3, x + r * 0.45, y - r * 1.0, x, y);
      ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = u * 0.7; ctx.stroke();

      // 内部图标/对勾
      ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(r * 1.2) + 'px "PingFang SC","Segoe UI Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(isPick ? '✓' : p.e, x, y - r * 2.1);

      // 景点名称胶囊
      ctx.font = (isSel ? '700 ' : '600 ') + Math.round(u * 3.5) + 'px "PingFang SC","Microsoft YaHei",sans-serif';
      const tw = ctx.measureText(p.n).width + u * 2.8;
      const ly = y + u * 3.4;
      ctx.fillStyle = isSel ? '#1677ff' : pal.lblBg;
      rr(x - tw / 2, ly - u * 2.3, tw, u * 4.6, u * 2.3); ctx.fill();
      if (!isSel) { ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = u * 0.35; ctx.stroke(); }
      ctx.fillStyle = isSel ? '#fff' : pal.label;
      ctx.fillText(p.n, x, ly + u * 0.1);
    });

    if (st.doneFlash > 0) {
      ctx.fillStyle = 'rgba(61,220,151,' + (st.doneFlash * 0.25).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  G.phone.register({
    id: 'map', cls: 'map', name: '高德地图', verb: '在高德地图看旅游地', icon: '🗺️', badge: '游', light: true,
    tip: '点地图上的景点查看口碑，选 2 个好去处点「确定去这！」敲定旅游地。小心排队/避雷坑点——低亮度下小字很难看清，右上角可切「实景」查看热力',
    tipTouch: '点地图上的景点查看口碑，选 2 个好去处点「确定去这！」敲定旅游地。小心排队/避雷坑点——低亮度下小字很难看清，右上角可切「实景」查看热力',
    reset() {
      st = { cityIdx: -1, city: null, pois: [], sel: 0, picks: [], inspected: {}, sat: false, doneFlash: 0, tripT: 0 };
      pickCity(-1);
    },
    lum() {
      if (st && st.sat) return G.S.darkMode ? 0.56 : 0.94;
      return G.S.darkMode ? 0.22 : 0.8;
    },
    mount(r) {
      root = r;
      r.innerHTML =
        '<canvas></canvas>' +
        '<div class="map-card"></div>' +
        '<div class="map-tools">' +
        '<button class="map-tbtn map-sat">实景</button>' +
        '<button class="map-tbtn map-swap">换城市</button>' +
        '</div>' +
        '<div class="map-sheet"></div>';
      cv = r.querySelector('canvas');
      ctx = cv.getContext('2d');
      headEl = r.querySelector('.map-card');
      sheetEl = r.querySelector('.map-sheet');
      satBtn = r.querySelector('.map-sat');
      satBtn.addEventListener('click', () => {
        if (!G.phone.isVisible()) return;
        st.sat = !st.sat;
        G.sfx.play('click');
        G.toast(st.sat ? '实景图层已开：人流坑点一眼看清，但屏幕很亮！' : '已切回标准地图', 'info', 1800);
        renderHeader();
        renderSheet();
      });
      r.querySelector('.map-swap').addEventListener('click', () => {
        if (!G.phone.isVisible()) return;
        G.sfx.play('swipe');
        pickCity(st.cityIdx);
      });
      cv.addEventListener('click', (e) => {
        if (!G.phone.isVisible()) return;
        const rc = cv.getBoundingClientRect();
        const cx = (e.clientX - rc.left) * dpr, cy = (e.clientY - rc.top) * dpr;
        let best = -1, bestD = 1e9;
        for (const b of pinBoxes) {
          const d = Math.hypot(cx - b.x, cy - (b.y - b.r * 0.7));
          if (d < b.r * 1.9 && d < bestD) { bestD = d; best = b.i; }
        }
        if (best >= 0) selectPoi(best);
      });
      renderHeader();
      renderSheet();
      size();
      draw();
    },
    unmount() { root = cv = ctx = headEl = sheetEl = satBtn = null; pinBoxes = []; },
    update(dt, visible) {
      clock += dt;
      if (visible) {
        st.tripT += dt;
        G.addScore(1.2 * dt, false);
      }
      if (st.doneFlash > 0) st.doneFlash = Math.max(0, st.doneFlash - dt);
      if (!cv) return;
      const rc = cv.getBoundingClientRect();
      if (Math.round(rc.width * dpr) !== cv.width || Math.round(rc.height * dpr) !== cv.height) size();
      draw();
    },
    onKey(e) {
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'ArrowDown' || e.key === 's') { selectPoi(st.sel + 1); return true; }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'ArrowUp' || e.key === 'w') { selectPoi(st.sel - 1); return true; }
      if (/^[1-5]$/.test(e.key)) { selectPoi(+e.key - 1); return true; }
      if (e.key === 'Enter') {
        if (st.picks.length >= 2) confirmTrip(); else togglePick();
        return true;
      }
      return false;
    },
  });
})();
