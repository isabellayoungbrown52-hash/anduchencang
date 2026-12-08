/* =====================================================
   phone.js —— 手机系统：亮度 / 自动亮度 / 电量 / 静音 / 外放 /
               通知 / 控制中心 / 桌面 / App 切换 / 老板键
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;
  const P = (G.phone = { apps: {}, order: [] });

  let els = null, cur = null, prevBeforeBoss = null, homeTimeEl = null;
  let spikeT = 0, notifT = 0, ccOpen = false, lowWarned = {}, lastVis = '', swallowClick = false, uiKey = '', badgeSeen = {};
  const tipsShown = {};

  /* ---------- App 图标：原创简笔图形 [背景, 图形] ---------- */
  const LOGO = {
    douyin: ['linear-gradient(150deg,#353845,#0a0a0e)',
      '<svg viewBox="0 0 48 48" stroke-width="3.2" stroke-linejoin="round"><path d="M18.5 13.5v21l17-10.5z" fill="#25f4ee" stroke="#25f4ee" transform="translate(-1.7 -1.3)"/>' +
      '<path d="M18.5 13.5v21l17-10.5z" fill="#fe2c55" stroke="#fe2c55" transform="translate(1.7 1.3)"/><path d="M18.5 13.5v21l17-10.5z" fill="#fff" stroke="#fff"/></svg>'],
    xhs: ['linear-gradient(150deg,#ff5a6e,#ff2442)',
      '<svg viewBox="0 0 48 48"><rect x="12.5" y="9.5" width="23" height="29" rx="5" fill="#fff"/><path d="M17.5 9.5v29" stroke="#ff2442" stroke-width="2" opacity=".3"/>' +
      '<path d="M26.5 31s-6-3.6-6-7.6c0-1.9 1.4-3.3 3.1-3.3 1.2 0 2.2.6 2.9 1.6.7-1 1.7-1.6 2.9-1.6 1.7 0 3.1 1.4 3.1 3.3 0 4-6 7.6-6 7.6z" fill="#ff2442"/></svg>'],
    map: ['linear-gradient(150deg,#4fd0ff,#1462ff)',
      '<svg viewBox="0 0 48 48"><path d="M10 33.5c6-1.5 9.5-6 14-6s8 3.8 14 2.2" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M24 37s-9.5-9.6-9.5-16.2a9.5 9.5 0 0 1 19 0C33.5 27.4 24 37 24 37z" fill="#fff"/><circle cx="24" cy="20.6" r="3.7" fill="#1d77ff"/></svg>'],
    live: ['linear-gradient(150deg,#ffb347,#ff4f7b)',
      '<svg viewBox="0 0 48 48"><path d="M19 9.5l5 5.5 5-5.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="10.5" y="15.5" width="27" height="21" rx="5.5" fill="#fff"/><path d="M21.2 21.2v9.6l8-4.8z" fill="#ff5f6d"/></svg>'],
    rts: ['linear-gradient(150deg,#e03b43,#6c1117)',
      '<svg viewBox="0 0 48 48"><path d="M24 8.5l12 4.6v9.4c0 7.7-5.1 13.4-12 16.3-6.9-2.9-12-8.6-12-16.3v-9.4z" fill="rgba(0,0,0,.2)" stroke="#ffe082" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M24 14.8l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" fill="#ffe082"/></svg>'],
    paper: ['linear-gradient(150deg,#f7f8fb,#d3d8e2)',
      '<svg viewBox="0 0 48 48"><path d="M15 8h13.5l8 8v23a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z" fill="#fff" stroke="#b9c0cc" stroke-width="1.6"/>' +
      '<path d="M28.5 8v8h8" fill="none" stroke="#b9c0cc" stroke-width="1.6"/><path d="M18 16h7M18 20.5h12" stroke="#c6ccd6" stroke-width="1.8" stroke-linecap="round"/>' +
      '<rect x="9" y="26" width="22.5" height="10" rx="2.6" fill="#e5383b"/><text x="20.25" y="33.6" font-size="7.4" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial,Helvetica,sans-serif">PDF</text></svg>'],
    msg: ['linear-gradient(180deg,#6be585,#1fb84a)', '<svg class="ic" style="color:#fff"><use href="#i-chat"/></svg>'],
    cam: ['linear-gradient(180deg,#eef0f3,#a7adb8)', '<svg class="ic" style="color:#2a2e36"><use href="#i-camera"/></svg>'],
    set: ['linear-gradient(180deg,#aeb3bc,#626772)', '<svg class="ic" style="color:#f4f5f7"><use href="#i-gear"/></svg>'],
  };
  const MSGS = ['课题组群：「今天谁带了零食？放我桌上了」', '舍友：「火锅订好位了，六点半」', '师姐：「组会后帮我看一下代码？」',
    '同门：「你 PPT 做完了吗？下周轮到你」', '课题组群：「3 号机又被占满了」'];

  P.register = function (app) { P.apps[app.id] = app; P.order.push(app.id); };

  /* ---------- DOM 与事件 ---------- */
  function dom() {
    const ids = ['game', 'phoneWrap', 'screenInner', 'appView', 'notif', 'notifTitle', 'notifText', 'cc', 'ccBri',
      'briBar', 'btnHide', 'btnBoss', 'btnMute', 'statusbar', 'homeBar', 'room'];
    els = {};
    ids.forEach((id) => (els[id] = document.getElementById(id)));

    els.statusbar.addEventListener('click', () => running() && toggleCC());
    els.homeBar.addEventListener('click', () => running() && cur && P.home());
    let hbY = null;
    els.homeBar.addEventListener('pointerdown', (e) => { hbY = e.clientY; });
    els.homeBar.addEventListener('pointerup', (e) => {
      if (hbY != null && hbY - e.clientY > 14 && running() && cur) P.home();
      hbY = null;
    });
    els.cc.querySelector('.cc-close').addEventListener('click', () => toggleCC(false));
    els.cc.addEventListener('click', (e) => { if (e.target === els.cc) toggleCC(false); });
    G.$$('.cc-t').forEach((b) => b.addEventListener('click', () => ccToggle(b.dataset.t)));
    els.btnHide.addEventListener('click', () => running() && P.toggleHide());
    els.btnBoss.addEventListener('click', () => running() && P.bossKey());
    els.btnMute.addEventListener('click', () => running() && P.toggleMute());
    drag(els.briBar, 'y');
    drag(els.ccBri, 'x');
    els.briBar.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (running()) P.nudgeBri(e.deltaY < 0 ? 0.05 : -0.05);
    }, { passive: false });

    // 手机收着的时候点它 = 掏出来（这一下不会点到 App 里）
    els.phoneWrap.addEventListener('pointerdown', (e) => {
      if (running() && !G.S.phoneUp) { swallowClick = true; e.stopPropagation(); e.preventDefault(); P.toggleHide(true); }
    }, true);
    els.phoneWrap.addEventListener('click', (e) => {
      if (swallowClick) { swallowClick = false; e.stopPropagation(); e.preventDefault(); }
    }, true);
    // 点会议室 = 抬头听讲（触屏上最顺手）
    els.room.addEventListener('click', () => { if (running() && G.S.phoneUp) P.toggleHide(false); });
  }
  const running = () => G.S && G.S.running && !G.S.paused && !G.S.quiz;

  function drag(el, axis) {
    const set = (e) => {
      const r = el.getBoundingClientRect();
      const v = axis === 'y' ? 1 - (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
      P.setBri(v, true);
    };
    el.addEventListener('pointerdown', (e) => {
      if (!running()) return;
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* 有的浏览器不支持 */ }
      el._drag = true;
      set(e);
    });
    el.addEventListener('pointermove', (e) => { if (el._drag) set(e); });
    el.addEventListener('pointerup', () => (el._drag = false));
    el.addEventListener('pointercancel', () => (el._drag = false));
  }

  /* ---------- 控制中心 ---------- */
  function toggleCC(open) {
    ccOpen = typeof open === 'boolean' ? open : !ccOpen;
    els.cc.classList.toggle('open', ccOpen);
    els.screenInner.classList.toggle('cc-open', ccOpen);
    if (ccOpen) refreshCC();
  }
  P.toggleCC = toggleCC;
  function refreshCC() {
    const S = G.S;
    G.$$('.cc-t').forEach((b) => { const t = b.dataset.t; if (t !== 'home') b.classList.toggle('on', !!S[t]); });
  }
  function ccToggle(t) {
    const S = G.S;
    if (!running()) return;
    G.sfx.play('click');
    if (t === 'home') { toggleCC(false); P.home(); return; }
    if (t === 'muted') { P.toggleMute(); refreshCC(); return; }
    S[t] = !S[t];
    const msg = {
      darkMode: S.darkMode ? '深色模式已开：白底 App 暗了很多' : '深色模式已关闭',
      autoBri: S.autoBri ? '自动亮度已开：会跟着灯光调，但掏手机时可能突然变亮' : '自动亮度已关闭',
      saver: S.saver ? '省电模式已开：亮度最高 50%，掉电变慢' : '省电模式已关闭',
      noFx: S.noFx ? '已屏蔽直播礼物特效' : '直播礼物特效已恢复',
    }[t];
    if (msg) G.toast(msg, 'info', 2000);
    if (t === 'darkMode') P.applyTheme();
    refreshCC();
  }

  /* ---------- 亮度 ---------- */
  P.setBri = function (v, manual) {
    const S = G.S;
    if (!S) return;
    if (manual && S.autoBri) { S.autoBri = false; refreshCC(); G.toast('已关闭自动亮度，改成手动调', 'info', 1500); }
    S.brightness = G.clamp(v, 0.05, 1);
  };
  P.nudgeBri = (d) => P.setBri(G.S.brightness + d, true);
  P.effBri = function () {
    const S = G.S;
    let b = spikeT > 0 ? 1 : S.brightness;
    if (S.saver) b = Math.min(b, 0.5);
    return b;
  };
  P.lum = function () {
    if (ccOpen) return 0.3;
    if (!cur) return G.S.darkMode ? 0.25 : 0.5;
    return cur.lum();
  };
  P.isVisible = () => !!(G.S && G.S.phoneUp && !G.S.dead);
  P.glow = () => (P.isVisible() ? P.effBri() * P.lum() : 0);
  P.curId = () => (cur ? cur.id : 'home');
  P.appVerb = (id) => (P.apps[id] ? P.apps[id].verb || P.apps[id].name : '玩手机');
  P.ccOpen = () => ccOpen;

  /* ---------- 动作 ---------- */
  P.toggleHide = function (force) {
    const S = G.S;
    if (!S || !S.running) return;
    const up = typeof force === 'boolean' ? force : !S.phoneUp;
    if (up === S.phoneUp) return;
    S.phoneUp = up;
    els.game.classList.toggle('lookup', !up);
    if (up && S.autoBri && !S.dead && G.chance(0.5)) {
      spikeT = 0.9;
      G.toast('自动亮度抽风：掏出手机的瞬间屏幕亮满了！', 'warn', 1800);
    }
    if (!up) toggleCC(false);
    G.sfx.play('swipe');
  };
  P.toggleMute = function () {
    const S = G.S;
    if (!S) return;
    S.muted = !S.muted;
    G.toast(S.muted ? '已静音，安心摸鱼' : '取消静音了……小心外放', S.muted ? 'good' : 'warn', 1500);
    G.sfx.play('click');
    refreshCC();
  };
  P.bossKey = function () {
    const S = G.S;
    if (!S || S.dead) return;
    toggleCC(false);
    if (cur && cur.id === 'paper') {
      const back = prevBeforeBoss;
      prevBeforeBoss = null;
      if (back) P.open(back); else P.home();
    } else {
      prevBeforeBoss = cur ? cur.id : null;
      P.open('paper');
    }
  };

  // 外放：没静音时，App 的声音全场都能听见
  P.noise = function (level, text) {
    const S = G.S;
    if (!S || !S.running || S.muted || S.dead || S.over) return false;
    S.stats.leaks++;
    G.sfx.play('leak');
    G.toast('外放了：' + text, 'danger', 2600);
    G.addSus(10 + level * 35);
    G.meeting.forceLook();
    return true;
  };
  P.notify = function (title, text) {
    const S = G.S;
    if (!S || S.dead) return;
    els.notifTitle.textContent = title;
    els.notifText.textContent = text;
    els.notif.classList.add('show');
    notifT = 3.2;
    P.noise(0.1, '「叮咚」消息提示音');
  };

  /* ---------- 桌面上的小功能 ---------- */
  function openMsg() {
    G.sfx.play('click');
    G.toast('信息 · ' + G.pick(MSGS), 'info', 2400);
  }
  function camera() {
    const S = G.S;
    if (!S.muted) { P.noise(0.4, '相机快门声「咔嚓」'); return; }
    G.sfx.play('click');
    G.addSus(4);
    if (G.meeting.photoNote()) return;
    G.toast('静音拍了一张 PPT，不过这页没什么重点', 'info', 2000);
  }

  /* ---------- App 切换 ---------- */
  P.open = function (id) {
    const app = P.apps[id];
    if (!app || G.S.dead || cur === app) return;
    if (cur && cur.unmount) cur.unmount();
    els.appView.innerHTML = '';
    homeTimeEl = null;
    cur = app;
    badgeSeen[id] = 1;
    const root = G.el('div', 'app opening ' + app.cls);
    els.appView.appendChild(root);
    app.mount(root);
    setTimeout(() => root.classList.remove('opening'), 360);
    P.applyTheme();
    G.sfx.play('click');
    const tip = (G.touch && app.tipTouch) || app.tip;
    if (tip && !tipsShown[id]) { tipsShown[id] = 1; G.toast(app.name + '：' + tip, 'info', 4200); }
  };
  function icon(key, name, badge, fn) {
    const L = LOGO[key];
    const b = G.el('button', 'ai');
    b.setAttribute('aria-label', name);
    b.title = name;
    b.innerHTML = '<span class="ai-ic" style="background:' + L[0] + '">' + L[1] + '</span><span class="ai-n">' + name + '</span>' +
      (badge ? '<em>' + badge + '</em>' : '');
    b.addEventListener('click', () => running() && fn());
    return b;
  }
  P.home = function () {
    if (cur && cur.unmount) cur.unmount();
    cur = null;
    els.appView.innerHTML = '';
    const h = G.el('div', 'app home');
    h.innerHTML =
      '<div class="hm-clock"><div class="hm-date">星期五 · 组会日</div><div class="hm-time"></div></div>' +
      '<div class="hm-widget"><div class="hw-day"><span>周五</span><b>3</b><small>项待办</small></div><div class="hw-list">' +
      '<div class="now" style="--c:#ff9f0a"><b>14:30</b>课题组周会</div>' +
      '<div class="go" data-open="map" style="--c:#4fd0ff"><b>重点</b>高德定旅游地方 ›</div>' +
      '<div class="go" data-open="rts" style="--c:#ff5a5f"><b>重点</b>看红警对战攻略 ›</div></div></div>' +
      '<div class="hm-grid"></div>' +
      '<div class="hm-tip">定旅游地 · 看红警攻略 · 点状态栏开控制中心</div>' +
      '<div class="hm-dock"></div>';
    h.querySelectorAll('.hw-list .go').forEach((el) => el.addEventListener('click', () => running() && P.open(el.dataset.open)));
    const grid = h.querySelector('.hm-grid'), dock = h.querySelector('.hm-dock');
    P.order.filter((id) => id !== 'paper').forEach((id) => {
      const a = P.apps[id];
      grid.appendChild(icon(id, a.name, badgeSeen[id] ? 0 : a.badge, () => P.open(id)));
    });
    dock.appendChild(icon('paper', '论文', 0, () => P.open('paper')));
    dock.appendChild(icon('msg', '信息', 0, openMsg));
    dock.appendChild(icon('cam', '相机', 0, camera));
    dock.appendChild(icon('set', '设置', 0, () => { G.sfx.play('click'); toggleCC(true); }));
    els.appView.appendChild(h);
    homeTimeEl = h.querySelector('.hm-time');
    homeTimeEl.textContent = G.meeting.clockStr();
    P.applyTheme();
  };
  P.applyTheme = function () {
    const dark = !!G.S.darkMode, root = els.appView.firstElementChild;
    if (root) root.classList.toggle('dark', dark);
    if (cur && cur.theme) cur.theme(dark);
    els.screenInner.classList.toggle('sb-dark', !!(cur && cur.light && !dark));
    els.screenInner.classList.toggle('dm', dark);
    els.screenInner.classList.toggle('in-app', !!cur);
  };
  P.onKey = function (e) {
    if (cur && cur.onKey && P.isVisible() && !ccOpen) return !!cur.onKey(e);
    return false;
  };

  function die() {
    const S = G.S;
    S.dead = true;
    S.battery = 0;
    els.game.classList.add('dead');
    toggleCC(false);
    G.toast('手机没电关机了……只能认真听组会了', 'danger', 3000);
    setTimeout(() => { if (G.S === S && !S.over) G.endGame('battery'); }, 2600);
  }

  /* ---------- 每帧 ---------- */
  P.reset = function () {
    if (!els) dom();
    spikeT = 0; notifT = 0; lowWarned = {}; prevBeforeBoss = null; lastVis = ''; uiKey = ''; badgeSeen = {};
    P.order.forEach((id) => P.apps[id].reset && P.apps[id].reset());
    els.game.classList.remove('dead');
    els.game.classList.add('lookup');
    els.notif.classList.remove('show');
    toggleCC(false);
    cur = null;
    P.home();
    refreshCC();
  };

  P.update = function (dt) {
    const S = G.S;
    if (S.autoBri) {
      const target = 0.15 + 0.6 * G.meeting.ambient; // 开灯约 75%，关灯约 21%，有延迟
      S.brightness += G.clamp(target - S.brightness, -0.25 * dt, 0.25 * dt);
    }
    if (spikeT > 0) spikeT -= dt;

    if (!S.dead) {
      let drain = (0.05 + 0.25 * P.effBri()) * (S.phoneUp ? 1 : 0.35) * (S.saver ? 0.75 : 1);
      if (cur && cur.heavy && S.phoneUp) drain *= 1.25;
      S.battery -= drain * dt;
      if (S.battery <= 20 && !lowWarned[20]) { lowWarned[20] = 1; G.toast('电量只剩 20%，控制中心里可以开省电模式', 'warn', 2600); }
      if (S.battery <= 10 && !lowWarned[10]) { lowWarned[10] = 1; G.toast('电量只剩 10% 了！', 'danger'); }
      if (S.battery <= 0) die();
    }

    if (cur && !S.dead) cur.update(dt, P.isVisible() && !ccOpen);

    const vis = S.dead ? '0' : (0.07 + 0.93 * Math.pow(P.effBri(), 0.85)).toFixed(3);
    if (vis !== lastVis) { lastVis = vis; els.phoneWrap.style.setProperty('--vis', vis); }
    if (notifT > 0) { notifT -= dt; if (notifT <= 0) els.notif.classList.remove('show'); }
    refreshUI();
  };

  function refreshUI() {
    const S = G.S, U = G.ui;
    const pct = Math.round(S.brightness * 100);
    const eff = Math.round(P.effBri() * 100);
    U.style('briFill', 'height', pct + '%');
    U.text('briVal', eff + '%');
    U.style('ccBriFill', 'width', pct + '%');
    U.text('ccBriVal', eff + '%');
    const clock = G.meeting.clockStr();
    U.text('sbTime', clock);
    if (homeTimeEl && homeTimeEl.textContent !== clock) homeTimeEl.textContent = clock;
    const bat = Math.max(0, Math.ceil(S.battery));
    U.style('sbBatFill', 'width', Math.max(6, bat) + '%');
    U.text('sbBatTxt', String(bat));
    U.text('btnHideTxt', S.phoneUp ? '抬头' : '低头玩');
    U.text('btnMuteTxt', S.muted ? '已静音' : '没静音');
    const key = [S.phoneUp, S.muted, !!(cur && cur.id === 'paper'), S.autoBri, S.battery < 20].join();
    if (key === uiKey) return;
    uiKey = key;
    els.btnHide.classList.toggle('up', S.phoneUp);
    els.btnMute.classList.toggle('alert', !S.muted);
    els.btnMute.classList.toggle('on', S.muted);
    els.btnBoss.classList.toggle('on', !!(cur && cur.id === 'paper'));
    els.briBar.classList.toggle('auto', S.autoBri);
    els.statusbar.classList.toggle('muted', S.muted);
    els.statusbar.classList.toggle('low', S.battery < 20);
  }
})();
