/* =====================================================
   main.js —— 开始界面、开局、暂停、结算、成就
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 本地打开时可能不可用 */ } },
  };
  let diff = store.get('adcc-diff', 'master');
  if (!G.DIFF[diff]) diff = 'master';
  const key = (k, touch) => (G.touch ? touch : k);

  const RANKS = [
    [400, '🙂', '认真听讲的好学生？', '整场组会你几乎没怎么摸鱼……老板很欣慰。'],
    [900, '🐟', '摸鱼见习生', '摸了一点点鱼，下次胆子可以再大一点。'],
    [1600, '🥷', '组会刺客', '老板的视线从你身上扫过无数次，却什么都没发现。'],
    [2600, '🐉', '摸鱼宗师', '亮度、静音、老板键运用自如，组会对你来说就是带薪休息。'],
    [Infinity, '👑', '暗度陈仓·传说', '明修栈道，暗度陈仓。你就是传说中的组会隐身大师。'],
  ];
  const ACH = [
    ['🕶️', '暗夜行者', '关灯放 Demo 时，亮度一直不超过 25%', (s) => s.darkOk && s.darkTime > 8],
    ['🔕', '静音达人', '摸鱼值过 300，且全场没有外放', (s, sc) => s.leaks === 0 && sc >= 300],
    ['📢', '社死现场', '外放 3 次以上', (s) => s.leaks >= 3],
    ['☀️', '亮瞎全场', '老板盯着你的时候开着满亮度', (s) => s.glare > 0.5],
    ['📝', '学霸人设', '记下 4 条以上 PPT 重点', (s) => s.notes >= 4],
    ['🎯', '对答如流', '答对 2 道以上点名题', (s) => s.quizOk >= 2],
    ['📄', '老板键大师', '老板巡视时，被夸在看论文', (s) => s.praised >= 1],
    ['🗺️', '旅游规划师', '在高德地图敲定 2 个旅游目的地', (s) => s.arrivals >= 2],
    ['🎖️', '红警战术家', '答对 2 篇红警攻略或在沙盘赢下一局', (s) => s.raGuides >= 2 || s.rtsWins >= 1],
    ['🧘', '心如止水', '摸鱼值过 500，且怀疑值从没超过 50', (s, sc) => s.maxSus <= 50 && sc >= 500],
  ];

  /* ---------- 开始界面 ---------- */
  G.$$('#diffBtns button').forEach((b) => {
    b.classList.toggle('on', b.dataset.d === diff);
    b.addEventListener('click', () => {
      diff = b.dataset.d;
      G.$$('#diffBtns button').forEach((x) => x.classList.toggle('on', x === b));
      G.sfx.init();
      G.sfx.play('click');
    });
  });
  G.$('#optSound').addEventListener('change', (e) => (G.sfx.on = e.target.checked));
  G.$('#btnStart').addEventListener('click', () => G.startGame(diff));
  G.$('#btnAgain').addEventListener('click', () => G.startGame(diff));
  G.$('#btnMenu').addEventListener('click', () => {
    G.$('#endScreen').classList.add('hidden');
    G.$('#startScreen').classList.remove('hidden');
  });
  G.$('#btnPause').addEventListener('click', () => G.togglePause());
  G.$('#btnResume').addEventListener('click', () => G.togglePause());
  G.$('#btnQuit').addEventListener('click', () => {
    G.$('#pauseScreen').classList.add('hidden');
    G.S.paused = false;
    G.endGame('quit');
  });
  // 点成就看解锁条件（触屏没有悬停）
  G.$('#endAch').addEventListener('click', (e) => {
    const a = e.target.closest('.ach');
    const tip = G.$('#achTip');
    if (a && tip) tip.textContent = a.dataset.n + '：' + a.dataset.c;
  });
  // 手机横过来时会盖上「请竖屏」提示，顺便暂停
  if (window.matchMedia) {
    const mq = window.matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)');
    const onRotate = () => {
      const S = G.S;
      G.held = mq.matches;
      if (mq.matches && S && S.running && !S.paused && !S.quiz) G.togglePause();
    };
    onRotate();
    if (mq.addEventListener) mq.addEventListener('change', onRotate); else if (mq.addListener) mq.addListener(onRotate);
  }

  /* ---------- 开局 ---------- */
  G.startGame = function (dk) {
    G.sfx.init();
    store.set('adcc-diff', dk);
    G.newState(dk);
    G.ui.reset();
    G.$('#toasts').innerHTML = '';
    G.$('#floaters').innerHTML = '';
    G.meeting.reset();
    G.phone.reset();
    ['#startScreen', '#endScreen', '#pauseScreen'].forEach((s) => G.$(s).classList.add('hidden'));
    const S = G.S;
    S.running = true;
    G.meeting.update(0);
    G.phone.update(0);
    G.hud.update();
    G.scene.layout();
    G.sfx.play('click');
    G.toast(key('组会开始了。按空格（或点一下手机）把手机掏出来', '组会开始了。点一下手机把它掏出来，点会议室就是抬头'), 'info', 3600);
    setTimeout(() => {
      if (G.S === S && S.running && !S.muted) G.toast(key('你的手机好像没静音……（按 M）', '你的手机好像没静音……点右边的静音按钮'), 'warn', 3400);
    }, 3400);
  };

  G.togglePause = function () {
    const S = G.S;
    if (!S || !S.running || S.quiz || S.over || S.strikes >= 3) return;
    S.paused = !S.paused;
    G.$('#pauseScreen').classList.toggle('hidden', !S.paused);
  };

  /* ---------- 结算 ---------- */
  function tipFor(S, reason) {
    const s = S.stats;
    if (reason === 'battery') return '亮度越高越耗电，控制中心里的省电模式可以多撑一会。';
    if (s.leaks >= 2) return key('开局先按 M 静音，外放是最大的破绽。', '开局先点静音按钮，外放是最大的破绽。');
    if (s.quizBad >= 1 && s.notes < 2) return 'PPT 出现「重点」时抬头看一秒，被点名时就能答上来。';
    if (!S.darkMode) return '控制中心里的深色模式能让高德地图、红警攻略、小红书和论文暗很多。';
    if (s.caughtRed >= 1) return key('听到脚步声就按 B 切到论文，或者按空格收起手机。', '听到脚步声就点老板键切到论文，或者点会议室收起手机。');
    return '关灯放 Demo 的时候记得把亮度调低。';
  }

  G.endGame = function (reason) {
    const S = G.S;
    if (!S || S.over) return;
    S.over = true;
    S.running = false;
    S.quiz = null;
    G.$('#quiz').classList.add('hidden');
    G.$('#pauseScreen').classList.add('hidden');
    G.$('#game').classList.add('lookup');
    G.$('#vignette').className = '';
    G.$('#looming').classList.remove('on');

    const sc = Math.floor(S.score);
    const rank = RANKS.find((r) => sc < r[0]);
    let emoji = rank[1], title = rank[2], sub = rank[3] + ' 散会！';
    if (reason === 'caught') { emoji = '😱'; title = '「会后来我办公室一趟」'; sub = '三次警告，老板终于忍不住了。'; }
    else if (reason === 'battery') { emoji = '🪫'; title = '被迫认真听讲'; sub = '手机没电关机了，剩下的组会你只能认真听讲。'; }
    else if (reason === 'quit') { emoji = '🏃'; title = '提前溜了'; sub = '借口出去接水，然后再也没回来。'; }
    if (reason !== 'done') sub += ' 评级：' + rank[2];

    const best = store.get('adcc-best', {});
    const isBest = sc > (best[G.D.key] || 0);
    if (isBest) { best[G.D.key] = sc; store.set('adcc-best', best); }

    G.$('#endEmoji').textContent = emoji;
    G.$('#endTitle').textContent = title;
    G.$('#endSub').textContent = sub;
    const s = S.stats;
    const stat = (k, v) => '<div class="stat"><b>' + v + '</b>' + k + '</div>';
    G.$('#endStats').innerHTML =
      stat('摸鱼值' + (isBest ? ' · 新纪录' : ''), sc) +
      stat(G.D.name + ' 最高', best[G.D.key] || sc) +
      stat('警告', S.strikes + ' / 3') +
      stat('最高怀疑值', Math.round(s.maxSus) + '%') +
      stat('外放次数', s.leaks) +
      stat('点名答对 / 答错', s.quizOk + ' / ' + s.quizBad) +
      stat('PPT 笔记', s.notes + ' 条') +
      stat('定旅游地 / 红警攻略', s.arrivals + ' / ' + s.raGuides) +
      stat('剩余电量', Math.max(0, Math.ceil(S.battery)) + '%');
    let got = 0;
    G.$('#endAch').innerHTML = ACH.map((a) => {
      const ok = a[3](s, sc);
      if (ok) got++;
      return '<span class="ach' + (ok ? '' : ' locked') + '" title="' + a[2] + '" data-n="' + a[1] + '" data-c="' + a[2] + '">' + a[0] + ' ' + a[1] + '</span>';
    }).join('') +
      '<div class="ach-foot">成就 ' + got + ' / ' + ACH.length + ' · ' + key('鼠标悬停或点击查看条件', '点成就查看条件') +
      '<div id="achTip"></div><div class="ach-hint">提示：' + tipFor(S, reason) + '</div></div>';
    G.$('#endScreen').classList.remove('hidden');
    G.$('#endScreen').scrollTop = 0;
    G.sfx.play(reason === 'done' ? 'win' : 'lose');
  };
})();
