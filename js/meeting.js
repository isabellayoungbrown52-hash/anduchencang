/* =====================================================
   meeting.js —— 会议流程、PPT 重点、老板 AI、暴露检测、点名答题
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;

  /* ---------- 会议阶段 ----------
     at：占总时长的比例；light：环境光（1 全亮，0.1 全暗）；w：老板视线去向的权重 */
  const PHASES = [
    { at: 0.00, id: 'open',   name: '开场寒暄',    light: 1.0, who: '老板', w: { screen: 1,   left: 3, right: 3, you: 2,   phone: 3 } },
    { at: 0.07, id: 'talk1',  name: '师兄汇报',    light: 1.0, who: '师兄', w: { screen: 6,   left: 2, right: 2, you: 1.6, phone: 2 } },
    { at: 0.29, id: 'talk2',  name: '同门汇报',    light: 0.5, who: '同门', w: { screen: 5,   left: 2, right: 2, you: 2,   phone: 1.5 } },
    { at: 0.47, id: 'video',  name: '关灯放 Demo', light: 0.1, who: '视频', w: { screen: 8,   left: 1, right: 1, you: 1.6, phone: 0.5 } },
    { at: 0.59, id: 'review', name: '老板点评',    light: 1.0, who: '老板', w: { screen: 1.5, left: 3, right: 3, you: 3,   phone: 1 } },
    { at: 0.75, id: 'qa',     name: '自由提问',    light: 1.0, who: '老板', w: { screen: 1,   left: 3, right: 3, you: 4.5, phone: 0.5 }, qa: true },
    { at: 0.92, id: 'wrap',   name: '布置任务',    light: 1.0, who: '老板', w: { screen: 1.5, left: 2, right: 2, you: 2,   phone: 2 } },
  ];
  const PHASE_TOAST = {
    talk1: '师兄开始汇报了',
    talk2: '同门上台汇报，前排灯关了',
    video: '关灯放 Demo！黑暗里屏幕光特别显眼',
    review: '灯开了，老板开始点评',
    qa: '自由提问：老板要开始点名了！',
    wrap: '老板在布置任务，快散会了',
  };
  const LINES = {
    老板: ['我简单说两句啊', '这个工作还是要抓紧', '你们要多看看最新的论文', '我读博的时候一周跑三十组实验',
      '这个问题我们会后单独聊', '大家最近状态是不是有点松', '有没有人有问题？都说说', '这个 idea 其实很早就有人想过',
      '下周之前把结果发我邮箱', '数据一定要真实，这是底线', '组会是交流的机会，别光听'],
    师兄: ['我先汇报一下这周的进展', '这个 loss 曲线其实还挺 promising 的', '这里有个小 bug，我昨晚刚修好',
      '老师，这个我回去再跑一下', '可以看到在这个数据集上我们是最好的', '嗯……这页有点乱，我直接跳过', '消融实验还在跑，周四出结果'],
    同门: ['我这周主要读了三篇论文', '这个方法的 motivation 是……', '嗯，我觉得可能是数据的问题',
      '这个地方我还没完全想清楚', '效果暂时不太好，但还有提升空间', '我画了个框架图，大家看一下'],
    视频: ['（Demo 视频播放中……）', '（背景音乐响起）', '（视频卡了一下）', '（视频里的机器人摔了一跤）', '（全场安静地看着投影）'],
  };
  const DECK = {
    open: [{ t: '课题组周会', b: ['时间：周五 14:30', '议程：汇报 → Demo → 点评 → 提问', '请大家把手机调成静音'] }],
    talk1: [
      { t: '本周工作进展', b: ['1. 修复数据加载 bug', '2. 补充 baseline 实验', '3. 撰写方法部分'] },
      { t: '实验设置', b: ['batch size 64 · lr 3e-4', '训练 100 epoch', '三个随机种子取平均'] },
      { t: '下一步计划', b: ['完善消融实验', '投稿前组内预审', '整理代码开源'] }],
    talk2: [
      { t: '文献阅读汇报', b: ['论文 A：多模态对齐', '论文 B：高效微调', '论文 C：评测基准'] },
      { t: '方法框架', b: ['编码器 → 融合模块 → 解码器', '引入一致性约束', '（框架图待补）'] },
      { t: '遇到的问题', b: ['显存不够', '收敛很慢', '复现结果差 2 个点'] }],
    video: [{ t: '▶ Demo 视频', b: ['播放中……', '（请大家看投影）'], video: true }],
    review: [{ t: '老板点评', b: ['实验要做扎实', '写作要讲清楚贡献', '别只盯着刷点'] }],
    qa: [{ t: 'Q & A', b: ['有问题请提出', '（老板正在挨个看人）'] }],
    wrap: [{ t: '下周安排', b: ['每人周报按时交', '服务器排班表见群文件'] }],
  };
  const KEY_QUOTA = { talk1: 2, talk2: 2, review: 1, wrap: 1 };
  const KEYS = [
    { q: '刚才汇报里，baseline 的准确率是多少？', pre: 'Baseline 准确率：', num: true },
    { q: '下周组会轮到谁汇报？', pre: '下周组会汇报：', pool: ['小王', '小李', '小张', '小陈', '你'] },
    { q: '论文投稿 DDL 是哪天？', pre: '论文 DDL：', pool: ['12月15日', '12月20日', '12月28日', '1月5日'] },
    { q: '新数据集叫什么名字？', pre: '新数据集名称：', pool: ['MeetBench', 'FishSet-1K', 'LabQA-v2', 'GroupEval'] },
    { q: '哪台服务器不许再占满？', pre: '禁止占满：', post: ' 服务器', pool: ['1号机', '2号机', '3号机', '4号机'] },
    { q: '上次实验失败的原因是什么？', pre: '失败原因：', pool: ['学习率太大', '数据泄漏', '没固定随机种子', '标签写反了'] },
    { q: '以后周报里必须附上什么？', pre: '周报必须附：', pool: ['实验曲线', '代码链接', '阅读笔记', '下周计划'] },
    { q: '组会以后改到什么时间？', pre: '组会改到：', pool: ['周四下午', '周一早上', '周三晚上', '周六上午'] },
  ];
  const GENERIC = [
    { q: '你觉得这个方法还有什么问题？', ok: '可以再补一组消融实验', bad: ['啊？您是问我吗', '我觉得挺完美的', '刚才网不好没听清'] },
    { q: '你那边最近进展怎么样？', ok: '实验在跑了，周五前给您结果', bad: ['在刷……在刷新实验结果', '还没开始', '进展是指哪方面？'] },
    { q: '这个结果你怎么看？', ok: '趋势挺合理，可以再看看方差', bad: ['我看着挺好看的', '能再放一遍吗', '我在看手……看手册'] },
    { q: '这个 baseline 你复现过吗？', ok: '复现过，差了零点几个点', bad: ['复现了一半', 'baseline 是哪个来着', '复现了，比原文高十个点'] },
    { q: '你有什么问题要问吗？', ok: '想请教一下数据是怎么划分的', bad: ['没有没有', '散会几点？', '能借个充电宝吗'] },
  ];
  const CHATS = [
    ['课题组群', '师兄：今天老板心情一般，大家悠着点'], ['舍友', '晚上吃火锅吗？'],
    ['外卖', '您的奶茶已放在实验楼一楼'], ['课题组群', '@全体成员 组会别迟到'],
    ['同门', '你怎么还在玩手机 hhh'], ['妈妈', '最近学习累不累？记得按时吃饭'],
    ['快递', '您的快递已放入快递柜'], ['课题组群', '小李：谁把 3 号机占满了？'],
    ['日历', '提醒：周报今晚 23:59 截止'], ['同门', '待会散会一起去食堂？'],
  ];

  const ATT = { screen: 0.05, left: 0.3, right: 0.3, you: 1, phone: 0, turn: 0.35 };
  // 灵动岛上的老板动向：[文字, 样式]（样式：'' 安全 / neutral / warn / danger）
  const STATUS = {
    screen: ['老板在看 PPT', ''], left: ['老板在看左边', 'neutral'], right: ['老板在看右边', 'neutral'],
    turn: ['老板在转头…', 'warn'], you: ['老板正盯着你！', 'danger'], phone: ['老板在看手机', ''],
  };
  // 起身巡视路径（场景坐标）：[时间, x, y, 缩放]。先走到投影前，再沿左边过道走到你身后（画面外），
  // 4.6~7.4 秒在你身后，然后从右边绕回座位。x 为 null 的点会按当前画面宽度放到画面外
  const WALK_OUT = [[0, 800, 344, 1], [1.0, 800, 306, 1], [2.4, 430, 296, 0.97], [3.9, 110, 476, 1.6], [4.6, null, 826, 2.6]];
  const WALK_BACK = [[7.4, null, 826, 2.6], [8.1, 1490, 476, 1.6], [9.4, 1170, 296, 0.97], [10.4, 800, 306, 1], [10.9, 800, 344, 1]];
  const BEHIND_A = 4.95, HIDE_A = 4.6, LOOM_A = 4.4, BEHIND_B = 7.4, WALK_END = 10.9;

  let els = null;
  let phaseIdx, boss, kps, keyQueue, slide, subT, chatT, qaT, walkQueue, walkHinted, statusKey, statusCls, lastAmb, lastGlow, lastMin, bossFront;

  function dom() {
    if (els) return els;
    els = {
      game: G.$('#game'), boss: G.$('#boss'), gaze: G.$('#gaze'), vig: G.$('#vignette'), island: G.$('#island'), status: G.$('#bossStatus'),
      bubble: G.$('#bossBubble'), bubbleTxt: G.$('#bossBubbleTxt'), bubbleBg: G.$('#bossBubble .bb-bg'), bubbleSh: G.$('#bossBubble .bb-sh'),
      slide: G.$('#slide'), title: G.$('#slideTitle'), body: G.$('#slideBody'), page: G.$('#slidePage'), sub: G.$('#subtitle'),
      presenter: G.$('#presenter'), s4: G.$('#s4'), chair: G.$('#emptyChair'), hands: G.$('#bossHands'),
      people: G.$('#people'), table: G.$('#table'), desk: G.$('#people .mydesk'), looming: G.$('#looming'), loomTalk: G.$('#loomTalk'),
    };
    return els;
  }

  const M = (G.meeting = { phase: PHASES[0], ambient: 1 });

  /* ---------- 重点题库 ---------- */
  function buildKeys() {
    return G.shuffle(KEYS.slice()).slice(0, 6).map((k) => {
      let ans, decoys;
      if (k.num) {
        const v = G.rand(72, 94);
        ans = v.toFixed(1) + '%';
        const set = new Set([ans]);
        while (set.size < 4) set.add((v + G.pick([-1, 1]) * G.rand(1.5, 7)).toFixed(1) + '%');
        decoys = [...set].slice(1);
      } else {
        ans = G.pick(k.pool);
        decoys = G.shuffle(k.pool.filter((x) => x !== ans)).slice(0, 3);
      }
      return { q: k.q, ans, text: k.pre + ans + (k.post || ''), opts: G.shuffle([ans].concat(decoys)), shown: false, caught: false, look: 0 };
    });
  }

  /* ---------- 阶段 / PPT / 字幕 ---------- */
  function enterPhase(idx) {
    phaseIdx = idx;
    const p = (M.phase = PHASES[idx]);
    const end = idx + 1 < PHASES.length ? PHASES[idx + 1].at : 1;
    const len = (end - p.at) * G.S.dur;
    const n = Math.max(1, Math.floor(len / 7));
    const quota = Math.min(KEY_QUOTA[p.id] || 0, n);
    const pool = [...Array(n).keys()];
    if (n > 1) pool.shift(); // 第一页尽量不放重点
    slide = { i: -1, t: 0, n, keys: new Set(G.shuffle(pool).slice(0, quota)), key: null, keyEl: null, len: len / n };
    if (idx > 0 && PHASE_TOAST[p.id]) G.toast(PHASE_TOAST[p.id], p.id === 'video' || p.id === 'qa' ? 'warn' : 'info', 3000);
    const talking = p.id === 'talk1' || p.id === 'talk2';
    els.presenter.style.display = talking ? '' : 'none';
    els.slide.classList.toggle('talk', talking);
    subT = 0;
    if (p.qa) qaT = G.rand(5, 8);
  }

  function nextSlide() {
    const deck = DECK[M.phase.id];
    slide.i++;
    const d = deck[slide.i % deck.length];
    els.slide.classList.toggle('video', !!d.video);
    els.title.textContent = d.t;
    els.body.innerHTML = '';
    d.b.forEach((line) => { const e = G.el('div'); e.textContent = line; els.body.appendChild(e); });
    slide.key = null;
    if (slide.keys.has(slide.i) && keyQueue.length) {
      const k = keyQueue.shift();
      k.shown = true;
      slide.key = k;
      slide.keyEl = G.el('div', 'key');
      slide.keyEl.textContent = '重点：' + k.text;
      els.body.appendChild(slide.keyEl);
      if (G.S.phoneUp) G.toast('PPT 翻到重点页了，抬头看一眼能记笔记', 'info', 1800);
    }
    els.page.textContent = (slide.i % deck.length) + 1 + ' / ' + deck.length;
    slide.t = slide.len;
  }

  function updateTalk(dt) {
    const S = G.S;
    slide.t -= dt;
    if (slide.t <= 0) nextSlide();
    const k = slide.key;
    if (k && !k.caught && !S.phoneUp) {
      k.look += dt;
      if (k.look >= 1.2) gotNote('记下了：');
    }
    subT -= dt;
    if (subT <= 0) {
      subT = G.rand(3.2, 4.8);
      const who = M.phase.who;
      els.sub.innerHTML = '';
      const b = G.el('b'); b.textContent = who + '：';
      els.sub.appendChild(b);
      els.sub.appendChild(document.createTextNode(G.pick(LINES[who])));
    }
  }

  // 记下 PPT 重点（抬头看一秒，或者静音拍照）
  function gotNote(prefix) {
    const k = slide.key;
    if (!k || k.caught) return false;
    k.caught = true;
    G.S.stats.notes++;
    slide.keyEl.classList.add('got');
    G.sfx.play('good');
    G.toast(prefix + k.text, 'good');
    return true;
  }
  M.photoNote = () => !!(slide && slide.key && !slide.key.caught && gotNote('拍下了 PPT 重点：'));

  /* ---------- 老板 ---------- */
  function setStatus(text, cls) {
    if (statusKey === text && statusCls === cls) return;
    statusKey = text;
    statusCls = cls;
    els.status.textContent = text;
    els.island.className = cls || '';
  }
  function bubble(text, dur) {
    els.bubbleTxt.textContent = text;
    let w = 150;
    try { w = Math.ceil(els.bubbleTxt.getComputedTextLength()) + 36; } catch (e) { /* 还没渲染 */ }
    els.bubbleBg.setAttribute('width', w);
    els.bubbleSh.setAttribute('width', w);
    els.bubble.classList.add('show');
    boss.bubbleT = dur || 1.5;
  }
  function loomSay(text, dur, good) {
    els.loomTalk.textContent = text;
    els.loomTalk.classList.toggle('good', !!good);
    els.loomTalk.classList.add('show');
    boss.loomT = dur || 2;
  }
  function setBoss(st, dur) {
    boss.st = st; boss.t = dur; boss.dur0 = dur;
    els.boss.setAttribute('class', 'st-' + st);
    els.gaze.setAttribute('class', { left: 'g-left', right: 'g-right', turn: 'g-turn', you: 'g-you' }[st] || '');
    els.hands.classList.toggle('away', st === 'screen' || st === 'phone' || st === 'walk');
    els.vig.classList.toggle('turn', st === 'turn');
    els.vig.classList.toggle('you', st === 'you');
    let s = STATUS[st] || STATUS.screen;
    if (st === 'screen' && M.phase.id === 'video') s = ['老板在看 Demo', ''];
    setStatus(s[0], s[1]);
  }
  function startTurn(t) {
    boss.next = 'you';
    setBoss('turn', t);
    if (G.chance(0.45)) G.sfx.play('cough');
    if (G.chance(0.35)) {
      els.s4.classList.remove('kick');
      els.s4.getBoundingClientRect();
      els.s4.classList.add('kick');
      G.toast('同门在桌下踢了你一脚', 'warn', 1500);
    }
  }
  function chooseNext() {
    const w = Object.assign({}, M.phase.w);
    w.you *= G.D.agg * (boss.sinceYou < 4 ? 0.25 : 1);
    if (boss.st === 'phone') w.phone *= 0.3;
    let total = 0;
    for (const k in w) total += w[k];
    let r = Math.random() * total, pick = 'screen';
    for (const k in w) { r -= w[k]; if (r <= 0) { pick = k; break; } }
    if (pick === 'you') return startTurn(G.D.tele * G.rand(0.85, 1.2));
    setBoss(pick, pick === 'screen' ? G.rand(2.5, 6) : pick === 'phone' ? G.rand(3, 6) : G.rand(1.5, 3.2));
  }
  function updateBoss(dt) {
    boss.sinceYou += dt;
    if (boss.bubbleT > 0) { boss.bubbleT -= dt; if (boss.bubbleT <= 0) els.bubble.classList.remove('show'); }
    if (boss.loomT > 0) { boss.loomT -= dt; if (boss.loomT <= 0) els.loomTalk.classList.remove('show'); }
    if (boss.walk) return updateWalk(dt);
    if (boss.st === 'you') {
      boss.sinceYou = 0;
      if (!G.S.phoneUp) boss.t -= dt * 1.5; // 你抬头和他对视，他很快就移开视线
    }
    boss.t -= dt;
    if (boss.t > 0) return;
    if (boss.st === 'turn' && boss.next) {
      boss.next = null;
      return setBoss('you', G.rand(1.6, 3.2) * (M.phase.qa ? 1.3 : 1));
    }
    if (walkQueue.length && G.S.t >= walkQueue[0] && M.phase.id !== 'wrap') { walkQueue.shift(); return startWalk(); }
    chooseNext();
  }

  /* ---------- 起身巡视 ---------- */
  function lerpPath(path, t) {
    if (t <= path[0][0]) return path[0];
    for (let i = 1; i < path.length; i++) {
      if (t <= path[i][0]) {
        const a = path[i - 1], b = path[i], k = (t - a[0]) / (b[0] - a[0]);
        return [t, G.lerp(a[1], b[1], k), G.lerp(a[2], b[2], k), G.lerp(a[3], b[3], k)];
      }
    }
    return path[path.length - 1];
  }
  function placeBoss(p) {
    els.boss.setAttribute('transform', 'translate(' + p[1].toFixed(1) + ' ' + p[2].toFixed(1) + ') scale(' + p[3].toFixed(3) + ')');
  }
  // 走到桌子前面时要画在桌子和同学前面，坐回去时放回桌子后面
  function bossInFront(front) {
    if (bossFront === front) return;
    bossFront = front;
    els.people.insertBefore(els.boss, front ? els.desk : els.table);
  }
  function walkPath(path) {
    const v = G.scene.view();
    return path.map((p) => (p[1] == null ? [p[0], p[0] < 6 ? v.x0 - 330 : v.x1 + 330, p[2], p[3]] : p));
  }
  function startWalk() {
    boss.walk = { t: 0, caught: false, praised: false, grace: 0, stepT: 0, warned: false };
    walkHinted = false;
    setBoss('walk', 0);
    setStatus('老板站起来了…', 'warn');
    els.chair.style.display = '';
    els.vig.classList.remove('turn', 'you');
    G.toast('老板站起来了……', 'warn');
    G.sfx.play('step');
  }
  M.walkStage = function () {
    if (!boss || !boss.walk) return null;
    const t = boss.walk.t;
    return t < 1.0 ? 'stand' : t < BEHIND_A ? 'approach' : t < BEHIND_B ? 'behind' : 'return';
  };
  function checkBehind(dt) {
    const w = boss.walk, S = G.S;
    if (!G.phone.isVisible()) { w.grace = 0; return; }
    const id = G.phone.curId();
    if (id === 'paper') {
      if (!w.praised) {
        w.praised = true;
        S.stats.praised++;
        S.suspicion = Math.max(0, S.suspicion - 30);
        G.addScore(30, '认真看论文');
        loomSay('在看论文？不错。', 2.4, true);
        G.toast('老板：「嗯，在看论文，不错。」', 'good', 2600);
      }
      return;
    }
    w.grace += dt;
    if (w.grace < 0.35 || w.caught) return;
    w.caught = true;
    if (id === 'home') { G.addSus(25); loomSay('嗯？', 1.4); G.toast('老板瞄到你在看手机桌面……', 'warn'); return; }
    S.stats.caughtRed++;
    loomSay('这是在干嘛呢？', 2.2);
    S.suspicion = Math.max(S.suspicion, 60);
    G.strike('被老板抓了现行：在' + G.phone.appVerb(id));
  }
  function updateWalk(dt) {
    const w = boss.walk;
    w.t += dt;
    const t = w.t;
    const hidden = t >= HIDE_A && t < BEHIND_B;
    els.boss.style.visibility = hidden ? 'hidden' : '';
    els.looming.classList.toggle('on', t >= LOOM_A && t < BEHIND_B);
    if (!hidden) placeBoss(lerpPath(walkPath(t < BEHIND_B ? WALK_OUT : WALK_BACK), t));
    bossInFront(t >= 2.4 && t < 9.4);
    w.stepT -= dt;
    if (w.stepT <= 0 && t > 1 && t < WALK_END - 0.6) { w.stepT = 0.75; G.sfx.play('step'); }
    const stage = M.walkStage();
    if (stage === 'stand') setStatus('老板站起来了…', 'warn');
    else if (stage === 'approach') {
      setStatus('老板走过来了！', 'danger');
      els.vig.classList.add('turn');
      if (!w.warned) {
        w.warned = true;
        G.toast(G.touch ? '老板朝你走过来了！点「老板键」切到论文，或者收起手机' : '老板朝你走过来了！按 B 切到论文，或者按空格收起手机', 'danger', 2600);
      }
    } else if (stage === 'behind') {
      setStatus('老板就在你身后！', 'danger');
      els.vig.classList.remove('turn'); els.vig.classList.add('you');
      checkBehind(dt);
    } else {
      setStatus('老板往回走了', 'warn');
      els.vig.classList.remove('turn', 'you');
    }
    if (t >= WALK_END) {
      boss.walk = null;
      els.chair.style.display = 'none';
      els.boss.style.visibility = '';
      els.looming.classList.remove('on');
      placeBoss([0, 800, 344, 1]);
      bossInFront(false);
      setBoss('screen', G.rand(2, 4));
    }
  }

  /* ---------- 对外接口 ---------- */
  M.reset = function () {
    dom();
    const S = G.S;
    phaseIdx = -1; M.phase = PHASES[0]; M.ambient = 1; lastAmb = ''; lastGlow = ''; lastMin = -1; statusKey = ''; statusCls = null;
    kps = buildKeys(); keyQueue = kps.slice();
    boss = { st: 'screen', t: 3, dur0: 3, next: null, walk: null, bubbleT: 0, loomT: 0, sinceYou: 0 };
    slide = { i: -1, t: 0, n: 1, keys: new Set(), key: null, keyEl: null, len: 7 };
    subT = 0; chatT = G.rand(9, 13); qaT = 8; walkHinted = false;
    walkQueue = [];
    for (let i = 0; i < G.D.walks; i++) walkQueue.push(S.dur * (0.2 + ((i + 0.6) * 0.68) / G.D.walks + G.rand(-0.04, 0.04)));
    els.game.style.setProperty('--amb', '1');
    els.game.style.setProperty('--glow', '0');
    els.chair.style.display = 'none';
    els.boss.style.visibility = '';
    els.looming.classList.remove('on');
    els.loomTalk.classList.remove('show', 'good');
    bossFront = null;
    bossInFront(false);
    placeBoss([0, 800, 344, 1]);
    els.bubble.classList.remove('show');
    els.vig.className = '';
    els.slide.classList.remove('video', 'talk');
    els.title.textContent = '课题组周会';
    els.page.textContent = '';
    els.body.innerHTML = '';
    els.sub.textContent = '';
    G.$('#quiz').classList.add('hidden');
    setBoss('screen', 3);
  };

  M.update = function (dt) {
    const S = G.S, frac = S.t / S.dur;
    let idx = 0;
    for (let i = 0; i < PHASES.length; i++) if (frac >= PHASES[i].at) idx = i;
    if (idx !== phaseIdx) enterPhase(idx);

    M.ambient += G.clamp(M.phase.light - M.ambient, -1.2 * dt, 1.2 * dt);
    const a = M.ambient.toFixed(2);
    if (a !== lastAmb) { lastAmb = a; els.game.style.setProperty('--amb', a); }
    const min = M.minutes();
    if (min !== lastMin) { lastMin = min; G.scene.setClock(min); }

    updateTalk(dt);
    updateBoss(dt);

    chatT -= dt;
    if (chatT <= 0) { chatT = G.rand(14, 24); const c = G.pick(CHATS); G.phone.notify(c[0], c[1]); }
    if (walkQueue.length && !walkHinted && S.t > walkQueue[0] - 6) {
      walkHinted = true;
      if (G.chance(0.6)) G.phone.notify('同门', '老板好像要起来倒水了，小心！');
    }
    if (M.phase.qa && !boss.walk && boss.st !== 'turn') {
      qaT -= dt;
      if (qaT <= 0) {
        qaT = G.rand(10, 16) / G.D.agg;
        if (G.chance(0.45 * G.D.agg)) M.startQuiz('random');
        else {
          setBoss(G.pick(['left', 'right']), 2.5);
          bubble(G.pick(['小李，你说说？', '小王，你怎么看？', '小张，有问题吗？']), 2);
        }
      }
    }
  };

  M.ambientMult = () => G.lerp(2.0, 0.7, G.clamp((M.ambient - 0.1) / 0.9, 0, 1));

  M.attention = function () {
    if (!boss) return 0;
    if (boss.walk) { const s = M.walkStage(); return s === 'approach' ? 0.55 : s === 'behind' ? 0 : 0.3; }
    if (boss.st === 'turn') return G.lerp(0.5, 0.15, Math.max(0, boss.t) / (boss.dur0 || 1));
    return ATT[boss.st] || 0;
  };

  M.detect = function (dt) {
    const S = G.S;
    const vis = G.phone.isVisible();
    const glow = vis ? G.phone.glow() : 0;
    const amb = M.ambientMult();
    S.exposure = glow * amb;
    const att = M.attention();
    if (vis) {
      let exp = 0.12 + glow * amb;               // 低头本身也有一点可疑
      if (G.phone.curId() === 'paper') exp *= 0.5; // 看论文远看也像在学习
      const gain = att * exp * 48 * G.D.susMul;
      if (gain > 0.01) G.addSus(gain * dt);
      if (att < 0.1) S.suspicion = Math.max(0, S.suspicion - 1.5 * dt);
      if (boss.st === 'you' && G.phone.effBri() > 0.95) S.stats.glare += dt;
      if (M.phase.id === 'video') { S.stats.darkTime += dt; if (G.phone.effBri() > 0.25) S.stats.darkOk = false; }
    } else {
      S.suspicion = Math.max(0, S.suspicion - 9 * dt);
    }
    const ex = Math.min(1, S.exposure / 1.5);
    G.ui.style('exposeFill', 'height', Math.round(ex * 100) + '%');
    G.ui.text('exposeVal', !vis ? '藏好了' : ex < 0.2 ? '低' : ex < 0.45 ? '中' : ex < 0.7 ? '高' : '刺眼');
    const gv = ex.toFixed(2);
    if (gv !== lastGlow) { lastGlow = gv; els.game.style.setProperty('--glow', gv); }
  };

  M.forceLook = function () {
    if (!boss || boss.walk || boss.st === 'you') return;
    boss.next = 'you';
    setBoss('turn', 0.45);
    bubble('嗯？', 1.2);
  };

  /* ---------- 点名答题 ---------- */
  M.startQuiz = function (kind) {
    const S = G.S;
    if (!S || S.quiz || S.over) return;
    const shown = kps.filter((k) => k.shown);
    let qd;
    if (shown.length && (kind === 'sus' || G.chance(0.75))) {
      const k = shown[Math.max(0, shown.length - 1 - G.ri(0, 1))];
      qd = { q: k.q, opts: k.opts.slice(), ans: k.ans, noted: k.caught };
    } else {
      const g = G.pick(GENERIC);
      qd = { q: g.q, opts: G.shuffle([g.ok].concat(g.bad)), ans: g.ok, noted: false };
    }
    qd.kind = kind; qd.t = 0; qd.lim = 9; qd.done = false;
    S.quiz = qd;
    G.$('#quizWho').textContent = kind === 'sus' ? '老板注意你半天了，突然点名：' : '老板随机点名：';
    G.$('#quizQ').textContent = '「你来说说，' + qd.q + '」';
    const box = G.$('#quizOpts');
    box.innerHTML = '';
    qd.opts.forEach((o, i) => {
      const b = G.el('button', qd.noted && o === qd.ans ? 'noted' : '');
      const n = G.el('b'); n.textContent = i + 1;
      const t = G.el('span'); t.textContent = o;
      b.appendChild(n); b.appendChild(t);
      b.onclick = () => M.answerQuiz(i);
      box.appendChild(b);
    });
    G.$('#quizTimer').style.width = '100%';
    G.$('#quiz').classList.remove('hidden');
    G.sfx.play('warn');
    if (!boss.walk) setBoss('you', 99);
    bubble('你来说说？', 2);
  };
  M.updateQuiz = function (dt) {
    const qd = G.S.quiz;
    if (!qd || qd.done) return;
    qd.t += dt;
    G.$('#quizTimer').style.width = Math.max(0, 100 - (qd.t / qd.lim) * 100) + '%';
    if (qd.t >= qd.lim) M.answerQuiz(-1);
  };
  M.answerQuiz = function (i) {
    const S = G.S, qd = S.quiz;
    if (!qd || qd.done) return;
    qd.done = true;
    const ok = i >= 0 && qd.opts[i] === qd.ans;
    G.$$('#quizOpts button').forEach((b, j) => {
      if (qd.opts[j] === qd.ans) b.classList.add('right');
      else if (j === i) b.classList.add('wrong');
    });
    G.sfx.play(ok ? 'good' : 'bad');
    setTimeout(() => {
      if (G.S !== S) return;
      G.$('#quiz').classList.add('hidden');
      S.quiz = null;
      if (S.over) return;
      if (!boss.walk) setBoss('screen', G.rand(2.5, 4));
      if (ok) {
        S.stats.quizOk++;
        S.suspicion = Math.min(S.suspicion, 30);
        G.toast(G.pick(['老板点点头：「嗯，说得对。」', '蒙混过关！', '老板：「不错，有在听。」']), 'good');
        G.addScore(20, '临危不乱');
      } else {
        S.stats.quizBad++;
        S.suspicion = 50;
        G.strike(i < 0 ? '支支吾吾答不上来' : '答非所问，老板脸黑了');
      }
    }, 1000);
  };

  // 14:30 开始，开两小时（返回从 0 点起的分钟数）
  M.minutes = function () {
    const S = G.S;
    return S ? Math.floor(870 + (S.t / S.dur) * 120) : 870;
  };
  M.clockStr = function () {
    const m = M.minutes();
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  };
})();
