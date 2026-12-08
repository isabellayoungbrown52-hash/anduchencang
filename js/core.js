/* =====================================================
   core.js —— 全局状态、工具函数、音效、提示、HUD、主循环、键盘
   ===================================================== */
(function () {
  'use strict';
  const G = (window.G = {});

  /* ---------- 工具 ---------- */
  G.$ = (s, r) => (r || document).querySelector(s);
  G.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  G.rand = (a, b) => a + Math.random() * (b - a);
  G.ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  G.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  G.chance = (p) => Math.random() < p;
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  G.el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  G.fmtW = (n) => (n >= 10000 ? (n / 10000).toFixed(1) + 'w' : String(Math.round(n)));
  // 触屏设备（手机 / 平板）：提示文字里不提键盘
  G.touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  /* ---------- 难度 ----------
     tele：老板转头看你之前的前摇秒数；susMul：怀疑值增长倍率；
     agg：老板看你的频率倍率；walks：起身巡视次数 */
  G.DIFF = {
    y1:     { key: 'y1',     name: '研一新生', dur: 150, battery: 60, tele: 1.4, susMul: 0.7, agg: 0.75, walks: 1 },
    master: { key: 'master', name: '研二硕士', dur: 180, battery: 45, tele: 1.0, susMul: 1.0, agg: 1.0,  walks: 2 },
    phd:    { key: 'phd',    name: '博士生',   dur: 210, battery: 35, tele: 0.7, susMul: 1.3, agg: 1.25, walks: 3 },
  };

  G.newState = function (dk) {
    const D = (G.D = G.DIFF[dk] || G.DIFF.master);
    G.S = {
      running: false, paused: false, over: false, quiz: null,
      t: 0, dur: D.dur,
      score: 0, suspicion: 0, strikes: 0,
      phoneUp: false,          // true = 低头玩手机；false = 抬头听讲
      muted: false,            // 开局故意没静音
      brightness: 0.6, autoBri: false, darkMode: false, saver: false, noFx: false,
      battery: D.battery, dead: false,
      exposure: 0,             // 亮度 × 画面明亮度 × 环境光，给 HUD 显示
      stats: {
        leaks: 0, quizOk: 0, quizBad: 0, caughtRed: 0, praised: 0, rtsWins: 0, raGuides: 0, maxSus: 0, notes: 0,
        likes: 0, bags: 0, arrivals: 0, xhsTasks: 0, glare: 0, darkOk: true, darkTime: 0,
      },
    };
    return G.S;
  };

  /* ---------- 音效（WebAudio 现场合成，不需要音频文件） ---------- */
  G.sfx = {
    ctx: null, on: true,
    init() {
      if (this.ctx) return;
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    },
    tone(freq, dur, type, vol, slide, delay) {
      const c = this.ctx; if (!c) return;
      const t = c.currentTime + (delay || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + dur + 0.03);
    },
    hiss(dur, vol, delay, hp) {
      const c = this.ctx; if (!c) return;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = c.createBufferSource(), g = c.createGain();
      s.buffer = buf; g.gain.value = vol || 0.2;
      let node = s;
      if (hp) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; s.connect(f); node = f; }
      node.connect(g); g.connect(c.destination);
      s.start(c.currentTime + (delay || 0));
    },
    play(n) {
      if (!this.on || !this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const T = this.tone.bind(this), H = this.hiss.bind(this);
      switch (n) {
        case 'click': T(900, 0.05, 'square', 0.04); break;
        case 'coin':  T(988, 0.08, 'square', 0.06); T(1319, 0.16, 'square', 0.06, 0, 0.07); break;
        case 'like':  T(660, 0.12, 'sine', 0.12, 330); break;
        case 'bad':   T(240, 0.22, 'sawtooth', 0.07, -90); break;
        case 'ding':  T(1568, 0.22, 'sine', 0.1); T(2093, 0.3, 'sine', 0.07, 0, 0.1); break;
        case 'cough': H(0.12, 0.35, 0, 500); H(0.16, 0.3, 0.2, 450); break;
        case 'step':  H(0.07, 0.3, 0, 150); H(0.07, 0.26, 0.38, 150); break;
        case 'alarm': T(880, 0.14, 'square', 0.09); T(660, 0.14, 'square', 0.09, 0, 0.17); T(880, 0.2, 'square', 0.09, 0, 0.34); break;
        case 'leak':  T(523, 0.12, 'sawtooth', 0.11); T(659, 0.12, 'sawtooth', 0.11, 0, 0.12); T(784, 0.28, 'sawtooth', 0.11, 0, 0.24); H(0.45, 0.1, 0, 900); break;
        case 'boom':  H(0.35, 0.28); T(95, 0.35, 'sine', 0.22, -50); break;
        case 'win':   [523, 659, 784, 1047].forEach((f, i) => T(f, 0.18, 'triangle', 0.11, 0, i * 0.1)); break;
        case 'lose':  [392, 330, 262].forEach((f, i) => T(f, 0.26, 'triangle', 0.11, 0, i * 0.15)); break;
        case 'swipe': H(0.08, 0.07, 0, 2500); break;
        case 'warn':  T(440, 0.25, 'triangle', 0.11, -60); break;
        case 'good':  T(784, 0.1, 'triangle', 0.1); T(1175, 0.18, 'triangle', 0.1, 0, 0.09); break;
      }
    },
  };

  /* ---------- 提示 / 飘字 ---------- */
  G.toast = function (text, type, dur) {
    const box = G.$('#toasts');
    const t = G.el('div', 'toast ' + (type || 'info'), text);
    box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, dur || 2300);
  };
  G.float = function (text, x, y, color) {
    const f = G.el('div', 'floater', text);
    f.style.left = x + 'px'; f.style.top = y + 'px'; f.style.color = color || '#ffd36b';
    G.$('#floaters').appendChild(f);
    setTimeout(() => f.remove(), 1150);
  };
  G.floatAtPhone = function (text, color) {
    const r = G.$('#phone').getBoundingClientRect();
    G.float(text, r.left + r.width * G.rand(0.3, 0.7), r.top + r.height * G.rand(0.22, 0.42), color);
  };

  /* ---------- 计分 / 怀疑值 / 警告 ---------- */
  G.addScore = function (n, label) {
    const S = G.S;
    if (!S || !S.running || S.dead || S.over) return;
    S.score = Math.max(0, S.score + n);
    if (Math.abs(n) >= 3 && label !== false) {
      G.floatAtPhone((n > 0 ? '+' : '') + Math.round(n) + (label ? ' ' + label : ''), n > 0 ? '#ffd36b' : '#ff6b6b');
    }
    if (n >= 10) { const e = G.$('#score'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
  };
  G.addSus = function (n) {
    const S = G.S;
    if (!S || !S.running || S.quiz || S.over || S.paused) return;
    S.suspicion = G.clamp(S.suspicion + n, 0, 100);
    if (S.suspicion > S.stats.maxSus) S.stats.maxSus = S.suspicion;
    if (S.suspicion >= 100) G.meeting.startQuiz('sus');
  };
  G.strike = function (reason) {
    const S = G.S;
    if (!S || S.over || S.strikes >= 3) return;
    S.strikes++;
    G.sfx.play('alarm');
    G.toast('警告 ' + S.strikes + '/3：' + reason, 'danger', 3200);
    const v = G.$('#vignette');
    v.classList.add('hit'); setTimeout(() => v.classList.remove('hit'), 600);
    if (S.strikes >= 3) { S.paused = true; setTimeout(() => { if (G.S === S && !S.over) G.endGame('caught'); }, 1100); }
  };

  /* ---------- HUD（数值变了才写 DOM） ---------- */
  const cache = {};
  G.ui = {
    text(id, v) { if (cache[id] === v) return; cache[id] = v; document.getElementById(id).textContent = v; },
    style(id, p, v) { const k = id + '.' + p; if (cache[k] === v) return; cache[k] = v; document.getElementById(id).style[p] = v; },
    reset() { for (const k in cache) delete cache[k]; },
  };
  let hudEls = null;
  G.hud = {
    update() {
      const S = G.S, M = G.meeting, U = G.ui;
      if (!hudEls) hudEls = { sus: G.$('#susCard'), light: G.$('#lightWrap'), bat: G.$('#batWrap') };
      U.text('score', String(Math.floor(S.score)));
      U.style('timeFill', 'width', Math.min(100, (S.t / S.dur) * 100).toFixed(1) + '%');
      U.text('phaseName', M.phase ? M.phase.name : '');
      U.text('clock', M.clockStr());
      const a = M.ambient, lv = a > 0.8 ? 0 : a > 0.3 ? 1 : 2;
      U.text('lightTag', ['灯全开', '前排灯关了', '全场关灯'][lv]);
      if (cache.light !== lv) {
        cache.light = lv;
        hudEls.light.classList.toggle('dim', lv === 1);
        hudEls.light.classList.toggle('dark', lv === 2);
      }
      U.text('notesTag', '笔记 ' + S.stats.notes);
      const sus = S.suspicion;
      U.style('susFill', 'width', sus.toFixed(1) + '%');
      U.style('susFill', 'background', sus < 40 ? '#3ddc97' : sus < 75 ? '#ffc04d' : '#ff4d5e');
      U.text('susTxt', sus < 15 ? '老板没注意你' : sus < 45 ? '老板好像瞄了你一眼' : sus < 75 ? '老板起疑了…' : '快被点名了！');
      const danger = sus >= 75;
      if (cache.danger !== danger) { cache.danger = danger; hudEls.sus.classList.toggle('danger', danger); }
      if (cache.strikes !== S.strikes) {
        cache.strikes = S.strikes;
        G.$$('#strikes i').forEach((d, i) => d.classList.toggle('on', i < S.strikes));
      }
      U.text('batTag', S.dead ? '没电了' : Math.ceil(S.battery) + '%');
      const low = S.dead || S.battery < 20;
      if (cache.low !== low) { cache.low = low; hudEls.bat.classList.toggle('low', low); }
    },
  };

  /* ---------- 主循环 ---------- */
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const S = G.S;
    if (!S || !S.running) return;
    // 手机横屏时会盖上「请竖屏」提示，这时点名倒计时也停下来
    if (S.quiz) { if (!G.held) G.meeting.updateQuiz(dt); return; }
    if (S.paused) return;
    S.t += dt;
    G.meeting.update(dt);
    G.phone.update(dt);
    G.meeting.detect(dt);
    G.hud.update();
    if (S.t >= S.dur && !S.over) G.endGame('done');
  }
  requestAnimationFrame(frame);

  /* ---------- 键盘 ---------- */
  document.addEventListener('keydown', (e) => {
    const S = G.S;
    if (!S || !S.running) return;
    // 防止空格/回车再触发一次刚点过的按钮
    if ((e.code === 'Space' || e.key === 'Enter') && document.activeElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }
    if (S.quiz) { if (/^[1-4]$/.test(e.key)) G.meeting.answerQuiz(+e.key - 1); return; }
    if (e.key === 'Escape') { G.togglePause(); return; }
    if (S.paused) return;
    const k = e.key.toLowerCase();
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) G.phone.toggleHide(); return; }
    if (k === 'b') { if (!e.repeat) G.phone.bossKey(); return; }
    if ((k === 'h' || e.key === 'Backspace') && G.phone.isVisible()) { e.preventDefault(); G.phone.home(); return; }
    if (k === 'm') { if (!e.repeat) G.phone.toggleMute(); return; }
    if (k === 'q') { G.phone.nudgeBri(-0.1); return; }
    if (k === 'e') { G.phone.nudgeBri(0.1); return; }
    if (G.phone.onKey(e)) e.preventDefault();
  });

  // 切到别的窗口自动暂停
  document.addEventListener('visibilitychange', () => {
    const S = G.S;
    if (document.hidden && S && S.running && !S.paused && !S.quiz) G.togglePause();
  });
  // 浏览器要求用户操作后才能出声
  const unlock = () => G.sfx.init();
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });
})();
