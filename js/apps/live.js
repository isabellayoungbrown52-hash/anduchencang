/* =====================================================
   直播：主播喊「扣 1」时快速点对应按钮、抢福袋、看弹幕
   亮度相关：补光灯直播间偏亮；礼物特效瞬间全屏高亮（可在直播间里屏蔽特效）
   声音相关：没静音时主播的声音、礼物音效、中奖播报都会外放
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;

  const HOSTS = [
    { name: '阿紫的宠粉专场', e: '💃', title: '今晚福利不断', c: ['#ffcf9f', '#e2607f', '#3b1740'] },
    { name: '唱歌的小鱼', e: '🧑‍🎤', title: '点歌台开放中', c: ['#b9d8ff', '#7a6ee6', '#1c1a4a'] },
    { name: '胖虎吃遍全城', e: '😋', title: '挑战十斤火锅', c: ['#ffe0a3', '#f08a4b', '#45200f'] },
    { name: '户外老张', e: '🧗', title: '夜爬泰山直播', c: ['#c3f0d8', '#3f9f8a', '#0f2b2b'] },
  ];
  const REQS = [['想要福袋的扣 1！', '1'], ['觉得好看的扣 2', '2'], ['这波操作，666 走一波！', '666'],
    ['新来的宝宝点点关注', '关注'], ['还想听的扣 1', '1'], ['要上链接的扣 2', '2']];
  const DM = ['主播好美', '666', '已下单', '上链接！', '前排', '组会摸鱼的举手', '这个价格可以', '主播看我',
    '哈哈哈哈', '求返场', '刚下班来了', '老板就在后面别回头', '点赞点赞', '福袋什么时候开'];
  const CHAT = ['来了来了', '主播晚上好', '这个多少钱', '已关注', '声音好好听', '再来一首', '刚刚没抢到'];
  const USERS = ['小透明', '夜猫子', '路过的研究僧', '干饭王', '今天不加班', '一颗柠檬'];
  const GIFTS = [['嘉年华', '🎡'], ['火箭', '🚀'], ['跑车', '🏎️'], ['城堡', '🏰']];
  const COLORS = ['#fff', '#fff', '#fff', '#a8dcff', '#ffc2e2', '#c4ffbd'];
  const LV = ['#7dd3fc', '#a78bfa', '#fbbf24', '#f472b6'];

  const DM_TRACKS = [6, 30, 54, 78];
  let st = null, root = null, sayEl = null, sayBar = null, dmEl = null, chatEl = null;
  let bagEl = null, bagTEl = null, bagBtn = null, fxEl = null, fxBtn = null, fxLabel = '';

  function addDm(text, color) {
    if (!dmEl) return;
    const s = G.el('span');
    s.textContent = text;
    s.style.color = color || G.pick(COLORS);
    s.style.top = DM_TRACKS[st.dmTrack++ % DM_TRACKS.length] + '%';
    s.style.animationDuration = G.rand(5.4, 6.8).toFixed(2) + 's';
    dmEl.appendChild(s);
    setTimeout(() => s.remove(), 7500);
  }
  function addChat(who, text, sys) {
    if (!chatEl) return;
    const d = G.el('div', sys ? 'sys' : '');
    if (!sys) {
      const lv = G.el('i'); lv.textContent = G.ri(3, 30); lv.style.background = G.pick(LV);
      d.appendChild(lv);
    }
    const b = G.el('b'); b.textContent = who;
    d.appendChild(b);
    d.appendChild(document.createTextNode(text));
    chatEl.appendChild(d);
    while (chatEl.children.length > 4) chatEl.firstChild.remove();
  }
  function renderSay() {
    if (!sayEl) return;
    if (st.req) { sayEl.querySelector('span').textContent = st.req.say; sayEl.classList.add('show'); }
    else sayEl.classList.remove('show');
  }
  function flash(btn, cls) {
    if (!btn) return;
    btn.classList.add(cls);
    setTimeout(() => btn.classList.remove(cls), 380);
  }
  function reply(r) {
    if (!G.phone.isVisible()) return;
    addDm('你：' + (r === '关注' ? '关注了主播' : r), '#ffd36b');
    const q = st.req;
    if (!q) { G.sfx.play('click'); return; }
    const btn = root && root.querySelector('[data-r="' + r + '"]');
    if (q.ans === r) {
      st.combo = Math.min(5, st.combo + 1);
      G.addScore(15 + st.combo * 3, '主播点名感谢');
      G.sfx.play('like');
      flash(btn, 'hit');
    } else {
      st.combo = 0;
      G.addScore(-5, '扣错了');
      G.sfx.play('bad');
      flash(btn, 'miss');
    }
    st.req = null;
    renderSay();
  }
  function playFx(icon, dur) {
    st.fxT = dur;
    if (!fxEl) return;
    fxEl.querySelector('b').textContent = icon;
    fxEl.classList.remove('on');
    void fxEl.offsetWidth;
    fxEl.classList.add('on');
  }
  function gift() {
    const g = G.pick(GIFTS);
    addChat(G.pick(USERS), ' 送出了 ' + g[0] + ' ' + g[1]);
    if (G.S.noFx) { addChat('系统', ' 礼物特效已屏蔽', true); return; }
    playFx(g[1], 1.8);
    if (G.chance(0.5)) G.phone.noise(0.35, '直播间礼物音效「' + g[0] + '」');
  }
  function showBag() {
    if (!bagEl) return;
    bagEl.classList.toggle('hidden', !st.bag);
    if (st.bag) { bagBtn.textContent = st.bag.joined ? '已参与' : '参与'; bagBtn.classList.toggle('done', st.bag.joined); }
  }
  function joinBag() {
    if (!st.bag || st.bag.joined || !G.phone.isVisible()) return;
    st.bag.joined = true;
    G.S.stats.bags++;
    G.sfx.play('click');
    showBag();
  }
  function endBag() {
    const b = st.bag;
    st.bag = null;
    showBag();
    if (!b.joined) return;
    if (G.chance(0.45)) {
      G.addScore(60, '福袋中奖');
      G.sfx.play('win');
      G.toast('直播：福袋中奖了！', 'good');
      playFx('🎉', 1.4);
      G.phone.noise(0.5, '直播间：「恭喜这位宝宝中奖！」');
    } else G.floatAtPhone('福袋没中…', '#c8c8c8');
  }

  G.phone.register({
    id: 'live', cls: 'live', name: '直播', verb: '看直播', icon: '📺', heavy: true,
    tip: '主播喊「扣 1 / 扣 2 / 666 / 点关注」时快点对应按钮（数字键 1-4），福袋出现点「参与」（5 键）。礼物特效会让屏幕突然很亮！',
    tipTouch: '主播喊「扣 1 / 扣 2 / 666 / 点关注」时快点下方对应按钮，福袋出现点「参与」。礼物特效会让屏幕突然很亮！',
    reset() {
      st = { host: G.pick(HOSTS), view: G.ri(3000, 90000), req: null, reqT: 4, combo: 0, bag: null, bagT: G.rand(12, 16),
        fxT: 0, giftT: G.rand(8, 12), voiceT: 3, dmT: 0, dmTrack: 0, chatT: 0 };
    },
    lum() { return st.fxT > 0 ? 1 : 0.62; },
    mount(r) {
      root = r;
      const h = st.host;
      r.style.setProperty('--l1', h.c[0]);
      r.style.setProperty('--l2', h.c[1]);
      r.style.setProperty('--l3', h.c[2]);
      r.innerHTML =
        '<div class="lv-bg"><i class="lv-ring"></i><i class="lv-bokeh"></i></div>' +
        '<div class="lv-streamer">' + h.e + '</div>' +
        '<div class="lv-top"><div class="lv-host"><i>' + h.e + '</i><div><b>' + h.name + '</b><span>' + h.title + '</span></div>' +
        '<button class="lv-follow">关注</button></div>' +
        '<div class="lv-view"><span class="lv-avs"><i></i><i></i><i></i></span>' + G.fmtW(st.view) + '</div>' +
        '<button class="lv-x" aria-label="退出直播"><svg class="ic"><use href="#i-x"/></svg></button></div>' +
        '<div class="lv-tags"><span class="lv-rank">小时榜 · 第 ' + G.ri(2, 9) + ' 名</span><button class="lv-fxbtn"></button></div>' +
        '<div class="lv-say"><svg class="ic"><use href="#i-headset"/></svg><span></span><i></i></div>' +
        '<div class="lv-dm"></div><div class="lv-chat"></div>' +
        '<div class="lv-bag hidden"><svg class="ic"><use href="#i-gift"/></svg><b>福袋</b><small><span class="lv-bag-t">6</span> 秒后开奖</small><button>参与</button></div>' +
        '<div class="lv-fx"><b></b></div>' +
        '<div class="lv-replies"><button data-r="1">扣 1</button><button data-r="2">扣 2</button><button data-r="666">666</button>' +
        '<button data-r="关注"><svg class="ic"><use href="#i-heart"/></svg>关注</button></div>';
      sayEl = r.querySelector('.lv-say');
      sayBar = sayEl.querySelector('i');
      dmEl = r.querySelector('.lv-dm');
      chatEl = r.querySelector('.lv-chat');
      bagEl = r.querySelector('.lv-bag');
      bagTEl = r.querySelector('.lv-bag-t');
      bagBtn = bagEl.querySelector('button');
      fxEl = r.querySelector('.lv-fx');
      fxBtn = r.querySelector('.lv-fxbtn');
      fxLabel = '';
      r.querySelectorAll('.lv-replies button').forEach((b) => b.addEventListener('click', () => reply(b.dataset.r)));
      r.querySelector('.lv-follow').addEventListener('click', () => reply('关注'));
      r.querySelector('.lv-x').addEventListener('click', () => { if (G.phone.isVisible()) G.phone.home(); });
      bagBtn.addEventListener('click', joinBag);
      fxBtn.addEventListener('click', () => {
        if (!G.phone.isVisible()) return;
        G.S.noFx = !G.S.noFx;
        G.toast(G.S.noFx ? '已屏蔽礼物特效' : '礼物特效已恢复', 'info', 1500);
      });
      renderSay();
      showBag();
      G.phone.noise(0.45, '直播间：「家人们晚上好！」');
    },
    unmount() { root = sayEl = sayBar = dmEl = chatEl = bagEl = bagTEl = bagBtn = fxEl = fxBtn = null; },
    update(dt, visible) {
      if (visible) G.addScore(1.5 * dt, false);
      st.reqT -= dt;
      if (st.reqT <= 0 && !st.req) { st.reqT = G.rand(6, 10); const q = G.pick(REQS); st.req = { say: q[0], ans: q[1], t: 0, lim: 3.5 }; renderSay(); }
      if (st.req) {
        st.req.t += dt;
        if (sayBar) sayBar.style.width = Math.max(0, 100 - (st.req.t / st.req.lim) * 100) + '%';
        if (st.req.t >= st.req.lim) { st.req = null; st.combo = 0; renderSay(); }
      }
      st.bagT -= dt;
      if (st.bagT <= 0 && !st.bag) {
        st.bagT = G.rand(15, 22);
        st.bag = { t: 0, lim: 6, joined: false };
        showBag();
        addChat('系统', ' 福袋来了！6 秒后开奖', true);
      }
      if (st.bag) {
        st.bag.t += dt;
        if (bagTEl) bagTEl.textContent = Math.max(0, Math.ceil(st.bag.lim - st.bag.t));
        if (st.bag.t >= st.bag.lim) endBag();
      }
      st.giftT -= dt;
      if (st.giftT <= 0) { st.giftT = G.rand(10, 18); gift(); }
      if (st.fxT > 0) st.fxT -= dt;
      st.voiceT -= dt;
      if (st.voiceT <= 0) { st.voiceT = G.rand(7, 11); G.phone.noise(0.3, '直播间主播的声音'); }
      st.dmT -= dt;
      if (st.dmT <= 0) { st.dmT = G.rand(0.65, 1.25); addDm(G.pick(DM)); }
      st.chatT -= dt;
      if (st.chatT <= 0) { st.chatT = G.rand(1.2, 2.2); addChat(G.pick(USERS), ' ' + G.pick(CHAT)); }
      const lbl = G.S.noFx ? '特效 · 已屏蔽' : '特效 · 开';
      if (fxBtn && lbl !== fxLabel) { fxLabel = lbl; fxBtn.textContent = lbl; fxBtn.classList.toggle('off', !!G.S.noFx); }
    },
    onKey(e) {
      const m = { 1: '1', 2: '2', 3: '666', 4: '关注' }[e.key];
      if (m) { reply(m); return true; }
      if (e.key === '5' || e.key === 'Enter') { joinBag(); return true; }
      return false;
    },
  });
})();
