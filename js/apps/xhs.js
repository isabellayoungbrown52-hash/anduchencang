/* =====================================================
   小红书：「种草任务」—— 在瀑布流里点中符合搜索词的笔记收藏
   亮度相关：白底页面非常亮（开深色模式会暗很多）；
            伪装成目标笔记的广告只有一个很淡的「广告」小字，亮度低时很难看清
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;

  const TOPICS = {
    旅行: { q: ['周末去哪玩', '小众旅行地'], e: ['🏝️', '🏔️', '🏯', '🗺️', '⛺'], bg: ['#a9cbff', '#d4ecff'],
      t: ['保姆级攻略｜周末两天一夜', '人少景美！这个小众古镇绝了', '学生党穷游攻略来了', '第一次看海就是这里', '露营装备清单分享'] },
    美食: { q: ['附近好吃的', '火锅推荐'], e: ['🍲', '🍰', '🍜', '🧋', '🍣'], bg: ['#ffd6b0', '#ff9f8f'],
      t: ['救命！这家火锅也太好吃了吧', '我宣布这是全城最好喝的奶茶', '人均 30 吃到撑', '食堂阿姨的隐藏菜单', '减脂期也能吃的甜品'] },
    穿搭: { q: ['组会穿搭', '通勤穿搭'], e: ['👗', '🧥', '👟', '👜'], bg: ['#fcc9ee', '#b2c6f2'],
      t: ['组会穿搭｜让导师眼前一亮', '一周通勤不重样', '小个子显高穿搭', '冬季叠穿公式', '白 T 的十种穿法'] },
    学习: { q: ['科研效率', '论文写作'], e: ['📚', '💻', '📝', '🧠'], bg: ['#dcfb8f', '#9fe8ab'],
      t: ['研究生必备的十个神器', '被导师夸了！我是这样做 PPT 的', '一周读完 20 篇论文的方法', '番茄钟学习法真的有用', '文献管理软件对比'] },
    宠物: { q: ['猫咪日常', '养狗经验'], e: ['🐱', '🐶', '🐹', '🐰'], bg: ['#ffeedd', '#fdbfa6'],
      t: ['新手养猫避坑指南', '我家狗子会自己开门了', '仓鼠的一天', '猫咪绝育前后对比', '宠物友好咖啡店'] },
    好物: { q: ['宿舍好物', '平价好物'], e: ['🛍️', '💡', '🎧', '🪴'], bg: ['#e6cdfd', '#9ccdfd'],
      t: ['宿舍改造｜三百块搞定', '平价好物合集第 8 弹', '这个台灯拯救了我的眼睛', '降噪耳机横评', '桌面绿植推荐'] },
  };
  const AD_T = { 旅行: '海岛五日游限时特惠', 美食: '新店开业全场五折', 穿搭: '品牌清仓三折起', 学习: '考研网课限时优惠', 宠物: '进口猫粮买一送一', 好物: '爆款台灯限时秒杀' };
  const TKEYS = Object.keys(TOPICS);
  const USERS = ['momo', '小鹿乱撞', '一只研究僧', '晚安喵', '干饭人', '是阿青呀', '橘子汽水'];
  const AVC = ['#ff8a80', '#82b1ff', '#ffd180', '#b9f6ca', '#ea80fc', '#80d8ff', '#ffab91'];

  let st = null, root = null, feed = null, cols = null, taskEl = null, searchEl = null;
  let U = 6, gap = 7, dragY = null, dragged = false;

  function newTask() {
    const tag = G.pick(TKEYS.filter((t) => !st.task || t !== st.task.tag));
    st.task = { tag, q: G.pick(TOPICS[tag].q), got: 0, need: 5 };
    renderTask();
  }
  function renderTask() {
    if (!taskEl) return;
    const T = st.task;
    searchEl.textContent = T.q;
    let seg = '';
    for (let i = 0; i < T.need; i++) seg += '<i' + (i < T.got ? ' class="on"' : '') + '></i>';
    taskEl.innerHTML = '<span class="xt-l">种草任务 · 收藏「<b>' + T.tag + '</b>」笔记</span><span class="xt-seg">' + seg + '</span>';
  }
  function makeCard() {
    const ad = G.chance(0.15);
    const topic = ad || G.chance(0.42) ? st.task.tag : G.pick(TKEYS);
    const T = TOPICS[topic];
    const user = ad ? '品牌官方' : G.pick(USERS);
    return {
      topic, ad, e: G.pick(T.e), title: ad ? AD_T[topic] : G.pick(T.t), bg: T.bg,
      user, avc: AVC[user.length % AVC.length], likes: G.ri(120, 52000), ratio: G.rand(0.9, 1.38),
      col: 0, y: 0, h: 0, coverH: 0, state: '', el: null,
    };
  }
  function cardEl(c) {
    const d = G.el('div', 'xhs-card' + (c.state ? ' ' + c.state : ''));
    d.style.left = c.col ? '50.8%' : '1.7%';
    d.style.top = c.y + 'px';
    if (c.h) d.style.height = c.h + 'px';
    d.innerHTML =
      '<div class="xhs-cover" style="height:' + c.coverH + 'px;--c1:' + c.bg[0] + ';--c2:' + c.bg[1] + '"><span>' + c.e + '</span></div>' +
      '<div class="xhs-title">' + c.title + '</div>' +
      '<div class="xhs-meta"><span class="xm-u"><i style="background:' + c.avc + '"></i>' + c.user + '</span>' +
      '<span class="xm-l"><svg class="ic"><use href="#i-heart-o"/></svg>' + G.fmtW(c.likes) + '</span></div>' +
      (c.ad ? '<span class="xhs-ad">广告</span>' : '');
    d.addEventListener('click', (e) => tap(c, d, e));
    c.el = d;
    return d;
  }
  function fill() {
    if (!feed) return;
    const viewH = feed.clientHeight, colW = feed.clientWidth * 0.475;
    let guard = 0;
    while (Math.min(st.colY[0], st.colY[1]) < st.scroll + viewH + 80 && guard++ < 12) {
      const c = makeCard();
      c.col = st.colY[0] <= st.colY[1] ? 0 : 1;
      c.y = st.colY[c.col];
      c.coverH = Math.round(colW * c.ratio);
      cols.appendChild(cardEl(c));
      c.h = c.el.offsetHeight;
      st.colY[c.col] += c.h + gap;
      st.cards.push(c);
    }
    st.cards = st.cards.filter((c) => {
      if (c.y + c.h < st.scroll - 40) { if (c.el) c.el.remove(); return false; }
      return true;
    });
  }
  function pop(kind, e) {
    if (!root) return;
    const r = root.getBoundingClientRect();
    const p = G.el('div', 'xhs-pop ' + kind, '<svg class="ic"><use href="#' + (kind === 'good' ? 'i-star' : 'i-x') + '"/></svg>');
    p.style.left = e.clientX - r.left + 'px';
    p.style.top = e.clientY - r.top + 'px';
    root.appendChild(p);
    setTimeout(() => p.remove(), 720);
  }
  function tap(c, d, e) {
    if (dragged || c.state || !G.phone.isVisible()) return;
    const T = st.task;
    if (c.ad) { c.state = 'bad'; st.combo = 0; G.addScore(-12, '点到广告了'); G.sfx.play('bad'); pop('bad', e); }
    else if (c.topic === T.tag) {
      c.state = 'got';
      st.combo = Math.min(5, st.combo + 1);
      T.got++;
      G.addScore(12 + st.combo * 3, '收藏');
      G.sfx.play('coin');
      pop('good', e);
      if (T.got >= T.need) {
        G.addScore(50, '种草完成');
        G.S.stats.xhsTasks++;
        G.toast('小红书：种草任务完成！换个搜索词继续', 'good');
        newTask();
      }
    } else { c.state = 'bad'; st.combo = 0; G.addScore(-8, '不是要找的'); G.sfx.play('bad'); pop('bad', e); }
    d.classList.add(c.state);
    renderTask();
  }

  G.phone.register({
    id: 'xhs', cls: 'xhs', name: '小红书', verb: '刷小红书', icon: '📕', badge: 9, light: true,
    tip: '按顶部「种草任务」点中对应主题的笔记收藏（滚轮翻页）。小心带淡淡「广告」字样的卡片！白底很亮，可以开深色模式',
    tipTouch: '按顶部「种草任务」点中对应主题的笔记收藏（上下拖动翻页）。小心带淡淡「广告」字样的卡片！白底很亮，可以开深色模式',
    reset() {
      st = { task: null, cards: [], colY: [0, 0], scroll: 0, combo: 0 };
      newTask();
    },
    lum() { return G.S.darkMode ? 0.22 : 0.92; },
    mount(r) {
      root = r;
      U = G.$('#phoneWrap').clientHeight / 100;
      gap = Math.round(U * 1.05);
      r.innerHTML =
        '<div class="xhs-head"><div class="xhs-tabs"><button class="xhs-back" aria-label="返回桌面" title="返回桌面"><svg class="ic"><use href="#i-back"/></svg></button><span>关注</span><span class="on">发现</span><span>附近</span><svg class="ic"><use href="#i-search"/></svg></div>' +
        '<div class="xhs-search"><svg class="ic"><use href="#i-search"/></svg><span></span></div><div class="xhs-task"></div></div>' +
        '<div class="xhs-feed"><div class="xhs-cols"></div></div>' +
        '<div class="xhs-nav"><span class="on">首页</span><span>购物</span><b><svg class="ic"><use href="#i-plus"/></svg></b><span>消息</span><span>我</span></div>';
      feed = r.querySelector('.xhs-feed');
      cols = r.querySelector('.xhs-cols');
      searchEl = r.querySelector('.xhs-search span');
      taskEl = r.querySelector('.xhs-task');
      r.querySelector('.xhs-back').addEventListener('click', () => { if (G.phone.isVisible()) G.phone.home(); });
      renderTask();
      if (!st.cards.length) st.colY = [gap, gap];
      st.cards.forEach((c) => cols.appendChild(cardEl(c)));
      fill();
      feed.addEventListener('wheel', (e) => { e.preventDefault(); st.scroll = Math.max(0, st.scroll + e.deltaY * 0.7); }, { passive: false });
      feed.addEventListener('pointerdown', (e) => { dragY = e.clientY; dragged = false; });
      feed.addEventListener('pointermove', (e) => {
        if (dragY == null) return;
        const d = dragY - e.clientY;
        if (Math.abs(d) > 6) dragged = true;
        if (dragged) { st.scroll = Math.max(0, st.scroll + d); dragY = e.clientY; }
      });
      const up = () => { dragY = null; setTimeout(() => (dragged = false), 0); };
      feed.addEventListener('pointerup', up);
      feed.addEventListener('pointerleave', up);
      feed.addEventListener('pointercancel', up);
    },
    unmount() { root = feed = cols = taskEl = searchEl = null; st.cards.forEach((c) => (c.el = null)); },
    update(dt, visible) {
      if (!cols) return;
      const ph = G.$('#phoneWrap').clientHeight;
      if (ph > 0) U = ph / 100;
      if (visible) {
        st.scroll += U * 2.4 * dt; // 手指慢慢往下刷
        G.addScore(0.6 * dt, false);
      }
      cols.style.transform = 'translateY(' + -st.scroll + 'px)';
      fill();
    },
    onKey(e) {
      if (e.key === 'ArrowDown' || e.key === 's') { st.scroll += U * 12; return true; }
      if (e.key === 'ArrowUp' || e.key === 'w') { st.scroll = Math.max(0, st.scroll - U * 12); return true; }
      return false;
    },
  });
})();
