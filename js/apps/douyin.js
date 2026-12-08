/* =====================================================
   抖音：上滑刷视频，按「今天想看」的口味看 / 点赞加分
   亮度相关：每条视频画面明亮度不同（雪景、爆闪很亮）
   声音相关：没静音时视频会外放，「声音巨大」的视频更要命
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;

  const NAMES = ['小橘子', '论文写不完', '干饭研究所', '实验室搬砖人', '今天也要早睡', '夜猫子', '咸鱼翻身中', '不想做实验'];
  const AVC = ['#ff7a59', '#5b8def', '#3cc29a', '#c46cf0', '#f2b33d', '#ef5b8a', '#4cb6d8', '#8b9bb4'];
  const VIDS = [
    { tag: '猫', e: ['🐱', '😺', '🐈'], cap: ['猫猫第一次见到黄瓜', '主子今天又拆家了', '橘猫的体重已经瞒不住了'], bg: ['#ffd29e', '#ff8f3f'], lum: 0.7 },
    { tag: '狗', e: ['🐶', '🐕', '🦮'], cap: ['狗狗听到「洗澡」两个字的反应', '柯基的屁屁你顶得住吗', '金毛：我不是故意的'], bg: ['#b5e66f', '#3f9a3a'], lum: 0.6 },
    { tag: '美食', e: ['🍜', '🍲', '🍢', '🧋'], cap: ['食堂隐藏菜单大公开', '一口爆汁的灌汤包', '深夜放毒：麻辣烫'], bg: ['#ffa06b', '#e8453c'], lum: 0.6 },
    { tag: '舞蹈', e: ['💃', '🕺'], cap: ['宿舍楼下学了一支舞', '这个卡点绝了', '三秒学会的手势舞'], bg: ['#9c4dff', '#3a0fb8'], lum: 0.35 },
    { tag: '游戏', e: ['🎮', '🕹️'], cap: ['一把极限翻盘', '新手教程都过不去', '这关我卡了三天'], bg: ['#30343f', '#12141a'], lum: 0.2 },
    { tag: '搞笑', e: ['🤣', '🙃', '🤡'], cap: ['导师说「我简单说两句」的时候', '论文被拒后的我', '实验跑了一晚上忘记保存'], bg: ['#ffe9a8', '#f5a800'], lum: 0.75 },
    { tag: '旅行', e: ['🏔️', '🏝️', '🌋'], cap: ['周末两天一夜爬山', '人少景美的小众海岛', '雪山日照金山'], bg: ['#b2d2ff', '#6aa8f0'], lum: 0.8 },
    { tag: '学习', e: ['📚', '🧠'], cap: ['三分钟看懂一篇论文', '科研画图配色技巧', 'LaTeX 排版小妙招'], bg: ['#f7f9fc', '#c2cfe3'], lum: 0.9 },
  ];
  const AD = { tag: '广告', ad: true, e: ['🛒', '💄', '📦'], cap: ['家人们这个价格真的不能再低了', '最后三单！手慢无', '点击下方链接领取'], bg: ['#ff2a5c', '#ffb199'], lum: 0.75 };
  const SPECIAL = [
    { tag: '旅行', e: ['❄️', '☃️'], cap: ['北方的第一场雪', '雪地里打滚的快乐'], bg: ['#ffffff', '#e3edf7'], lum: 1.0 },
    { tag: '舞蹈', e: ['⚡', '🎆'], cap: ['高能预警！灯光秀', '蹦迪现场'], bg: ['#ffffff', '#fff27a'], lum: 1.0, flash: true, loud: true },
    { tag: '搞笑', e: ['🔊', '📢'], cap: ['全网最洗脑的 BGM', '这段请把音量调大'], bg: ['#2fd0ff', '#0062ff'], lum: 0.6, loud: true },
  ];
  const TAGS = VIDS.map((v) => v.tag);

  let st = null, root = null, stage = null, curEl = null, progEl = null, comboEl = null, wantEl = null;
  let lastTap = 0, downY = null, wheelCD = 0, visNow = false, comboTxt = '';

  const pickWant = () => G.shuffle(TAGS.slice()).slice(0, 2);
  function makeVideo() {
    const r = Math.random();
    let tpl;
    if (r < 0.15) tpl = AD;
    else if (r < 0.27) tpl = G.pick(SPECIAL);
    else if (G.chance(0.45)) { const w = G.pick(st.want); tpl = VIDS.find((v) => v.tag === w); }
    else tpl = G.pick(VIDS);
    const user = tpl.ad ? '官方旗舰店' : G.pick(NAMES);
    return {
      tag: tpl.tag, ad: !!tpl.ad, loud: !!tpl.loud, flash: !!tpl.flash,
      e: G.pick(tpl.e), cap: G.pick(tpl.cap), bg: tpl.bg, lum: tpl.lum, dur: G.rand(6, 9),
      user, avc: AVC[user.length % AVC.length], likes: G.ri(800, 99000), an: G.ri(0, 2),
      cm: G.ri(20, 900), fav: G.ri(5, 300),
    };
  }
  function videoEl(v) {
    const d = G.el('div', 'dy-video' + (v.flash ? ' dy-flash' : ''));
    d.style.setProperty('--b1', v.bg[0]);
    d.style.setProperty('--b2', v.bg[1]);
    d.innerHTML =
      '<div class="dy-scene"><i class="dy-orb o1"></i><i class="dy-orb o2"></i><i class="dy-floor"></i><div class="dy-subj an' + v.an + '">' + v.e + '</div></div>' +
      '<div class="dy-chips">' + (v.loud ? '<span class="dy-chip loud"><svg class="ic"><use href="#i-speaker"/></svg>声音巨大</span>' : '') +
      (v.ad ? '<span class="dy-chip ad">广告</span>' : '') + '</div>' +
      '<div class="dy-cap"><b>@' + v.user + '</b><p>' + v.cap + (v.ad ? '' : ' <em>#' + v.tag + '</em>') + '</p>' +
      '<div class="dy-music"><svg class="ic"><use href="#i-music"/></svg><span>' + (v.ad ? '推广 · ' + v.user : v.user + ' 创作的原声') + '</span></div></div>' +
      '<div class="dy-side"><div class="dy-av" style="background:' + v.avc + '">' + v.user.slice(0, 1) + '<b>+</b></div>' +
      '<div class="dy-act dy-like"><svg class="ic"><use href="#i-heart"/></svg><span>' + G.fmtW(v.likes) + '</span></div>' +
      '<div class="dy-act"><svg class="ic"><use href="#i-comment"/></svg><span>' + v.cm + '</span></div>' +
      '<div class="dy-act"><svg class="ic"><use href="#i-star"/></svg><span>' + v.fav + '</span></div>' +
      '<div class="dy-act"><svg class="ic"><use href="#i-share"/></svg><span>分享</span></div>' +
      '<div class="dy-disc" style="--avc:' + v.avc + '"></div></div>';
    return d;
  }
  function show(animate) {
    const el = videoEl(st.v);
    if (animate && curEl) {
      const old = curEl;
      el.classList.add('below');
      stage.appendChild(el);
      void el.offsetWidth;
      el.classList.remove('below');
      old.classList.add('above');
      setTimeout(() => old.remove(), 340);
    } else {
      stage.innerHTML = '';
      stage.appendChild(el);
    }
    curEl = el;
  }
  function onStart(v) {
    if (v.loud) G.phone.noise(0.8, '抖音「' + v.cap + '」');
    else if (G.chance(0.45)) G.phone.noise(0.3, '抖音视频的背景音乐');
  }
  function renderWant() {
    if (wantEl) wantEl.innerHTML = '<span>今天想看</span>' + st.want.map((t) => '<b>' + t + '</b>').join('');
  }
  function next() {
    if (!st.v) return;
    if (st.v.ad && st.t < 1.5 && visNow) G.addScore(3, '划走广告');
    st.v = makeVideo();
    st.t = 0;
    st.liked = false;
    G.sfx.play('swipe');
    if (stage) show(true);
    onStart(st.v);
  }
  function like(e) {
    const v = st.v;
    if (!v || !root) return;
    const r = root.getBoundingClientRect();
    const h = G.el('div', 'dy-heart', '<svg class="ic"><use href="#i-heart"/></svg>');
    h.style.left = e.clientX - r.left + 'px';
    h.style.top = e.clientY - r.top + 'px';
    h.style.setProperty('--r', G.rand(-20, 20).toFixed(0) + 'deg');
    root.appendChild(h);
    setTimeout(() => h.remove(), 760);
    if (st.liked) return;
    st.liked = true;
    G.S.stats.likes++;
    const le = curEl && curEl.querySelector('.dy-like');
    if (le) le.classList.add('on');
    if (v.ad) { st.combo = 0; G.addScore(-10, '给广告点赞？'); G.sfx.play('bad'); }
    else if (st.want.includes(v.tag)) { st.combo = Math.min(5, st.combo + 1); G.addScore(10 + st.combo * 3, '点赞×' + st.combo); G.sfx.play('like'); }
    else { st.combo = 0; G.addScore(-5, '算法被带歪了'); G.sfx.play('bad'); }
  }

  G.phone.register({
    id: 'douyin', cls: 'dy', name: '抖音', verb: '刷抖音', icon: '🎵', badge: 3,
    tip: '滚轮 / ↑↓ 换视频；看顶部「今天想看」的视频加分，双击点赞拿连击，广告快划走',
    tipTouch: '上滑换视频；看顶部「今天想看」的视频加分，双击点赞拿连击，广告快划走',
    reset() { st = { v: null, t: 0, want: pickWant(), wantT: 40, combo: 0, liked: false }; },
    lum() { return !st.v ? 0.4 : st.v.flash ? 0.75 + Math.random() * 0.25 : st.v.lum; },
    mount(r) {
      root = r;
      r.innerHTML =
        '<div class="dy-top"><button class="dy-back" aria-label="返回桌面" title="返回桌面"><svg class="ic"><use href="#i-back"/></svg></button><span class="dy-tab">关注</span><span class="dy-tab on">推荐</span><svg class="ic dy-search"><use href="#i-search"/></svg></div>' +
        '<div class="dy-want"></div><div class="dy-combo"></div>' +
        '<div class="dy-hint">' + (G.touch ? '上滑换视频 · 双击点赞' : '滚轮 / ↑↓ 换视频 · 双击点赞') + '</div>' +
        '<div class="dy-prog"><i></i></div>' +
        '<div class="dy-nav"><span class="on">首页</span><span>朋友</span><b><svg class="ic"><use href="#i-plus"/></svg></b><span>消息</span><span>我</span></div>';
      stage = G.el('div', 'dy-stage');
      r.insertBefore(stage, r.firstChild);
      progEl = r.querySelector('.dy-prog i');
      comboEl = r.querySelector('.dy-combo');
      wantEl = r.querySelector('.dy-want');
      comboTxt = '';
      renderWant();
      if (!st.v) st.v = makeVideo();
      show(false);
      onStart(st.v);
      r.querySelector('.dy-back').addEventListener('click', (e) => { e.stopPropagation(); if (G.phone.isVisible()) G.phone.home(); });
      r.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (Math.abs(e.deltaY) > 6 && wheelCD <= 0) { wheelCD = 0.35; next(); }
      }, { passive: false });
      r.addEventListener('pointerdown', (e) => { if (e.target.closest('.dy-back')) return; downY = e.clientY; });
      r.addEventListener('pointerup', (e) => {
        if (e.target.closest('.dy-back')) { downY = null; return; }
        if (downY == null) return;
        const dy = downY - e.clientY;
        downY = null;
        if (dy > 36) { next(); return; }
        if (e.target.closest('.dy-like')) { like(e); lastTap = 0; return; }
        const now = performance.now();
        if (now - lastTap < 330) { like(e); lastTap = 0; } else lastTap = now;
      });
    },
    unmount() { root = stage = curEl = progEl = comboEl = wantEl = null; },
    update(dt, visible) {
      visNow = visible;
      if (wheelCD > 0) wheelCD -= dt;
      const v = st.v;
      if (!v) return;
      st.t += dt;
      const match = st.want.includes(v.tag);
      if (visible) G.addScore((v.ad ? -2 : match ? 3.5 : 1) * dt, false);
      if (st.t >= v.dur) next();
      st.wantT -= dt;
      if (st.wantT <= 0) {
        st.wantT = 40;
        st.want = pickWant();
        st.combo = 0;
        renderWant();
        if (visible) G.toast('抖音：你的口味变了，现在想看' + st.want.join('、'), 'info', 1800);
      }
      if (progEl) progEl.style.width = Math.min(100, (st.t / st.v.dur) * 100) + '%';
      const cv = st.v;
      const txt = cv.ad ? '广告 · 快划走' : cv && st.want.includes(cv.tag) ? '对口味' + (st.combo > 1 ? ' · 连击 ×' + st.combo : '') : '';
      if (comboEl && txt !== comboTxt) {
        comboTxt = txt;
        comboEl.textContent = txt;
        comboEl.className = 'dy-combo' + (txt ? (cv.ad ? ' ad' : ' ok') : '');
      }
    },
    onKey(e) {
      const k = e.key;
      if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'w' || k === 's') { next(); return true; }
      if (k === 'l' || k === 'Enter') {
        const r = root.getBoundingClientRect();
        like({ clientX: r.left + r.width / 2, clientY: r.top + r.height * 0.45 });
        return true;
      }
      return false;
    },
  });
})();
