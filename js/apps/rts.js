/* =====================================================
   红警攻略：经典红警对战攻略、战术图解、兵种克制测验 + 附带「战术沙盘」实战演练
   亮度相关：图文攻略白底偏亮（开深色模式大幅变暗）；低亮度下「云玩家」误导标签难看清；
             点播「高能实况动图」会出现核弹/光棱白闪，屏幕瞬间拉满亮度
   声音相关：没静音时播高能实况或沙盘爆炸会外放经典红警语音/音效
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;

  /* ---------- 红警攻略题库 ---------- */
  const GUIDES = [
    {
      id: 'apoc', tag: '冰天雪地', side: '苏军', title: '苏军三矿速天启：前期矿车防骚扰',
      build: ['电厂', '兵营', '矿场', '战车厂', '雷达'],
      diag: 'ore',
      clip: '核弹/天启平推高能', leak: '红警攻略视频外放：「我方基地正在遭受攻击！」',
      pro: '重工贴近富矿口，维修厂紧挨矿场拆蜘蛛',
      bait: '前期别造矿车，直接攒钱憋核弹井',
      q: '对手开局双兵营爆恐怖机器人冲矿车，最稳反制是？',
      opts: ['围墙封口 + 维修厂拆蜘蛛', '纯造动员兵站桩硬刚', '直接卖掉主基地跑路'],
      ans: 0,
    },
    {
      id: 'prism', tag: '盟军组合', side: '盟军', title: '光棱 + 幻影推进：破解犀牛海强冲',
      build: ['矿场', '战车厂', '空指部', '实验室'],
      diag: 'prism',
      clip: '光棱连射清屏实况', leak: '红警攻略视频外放：「Prism tank in order！」',
      pro: '幻影贴树林前顶，光棱卡最大射程点射',
      bait: '光棱坦克血厚，直接冲进敌阵贴脸硬换',
      q: '光棱坦克推进时，为什么一定要配幻影或灰熊护航？',
      opts: ['光棱护甲脆，怕犀牛海贴脸强吃', '光棱不能攻击敌方建筑', '幻影能给光棱自动回血'],
      ans: 0,
    },
    {
      id: 'kirov', tag: '防空应急', side: '通用', title: '基洛夫空艇压境：30 秒防空救急指南',
      build: ['雷达', '防空炮×2', '多功能车 / 履带车'],
      diag: 'kirov',
      clip: '基洛夫编队空袭实况', leak: '红警攻略视频外放：「Kirov Reporting！（基洛夫报道！）」',
      pro: '多功能步兵车空车打空艇，比进大兵输出更高',
      bait: '多造几座光棱塔就能把基洛夫扫下来',
      q: '听到「Kirov Reporting」时，盟军最快应急防空是？',
      opts: ['多功能步兵车 + 火箭飞行兵', '爆十辆灰熊坦克齐射', '派谭雅冲到空艇下面点射'],
      ans: 0,
    },
    {
      id: 'oil', tag: '前期抢点', side: '通用', title: '中路抢油井：警犬 + 工程师双线开局',
      build: ['电厂', '兵营', '2警犬 + 2工程师'],
      diag: 'oil',
      clip: '抢占双油井细节实况', leak: '红警攻略视频外放：「建筑已被占领！」',
      pro: '警犬先探路咬对面工程师，再点油井占领',
      bait: '油井收益太低，不如在家多造两个电厂',
      q: '开局工程师抢中路油井，为什么必须先派警犬？',
      opts: ['咬掉敌方工程师并防对方警犬反杀', '警犬可以直接占领油井', '警犬能把油井拆掉换钱'],
      ans: 0,
    },
    {
      id: 'tanya', tag: '防偷家', side: '苏军', title: '防谭雅 / 超时空偷基地：防线摆位图',
      build: ['兵营', '警犬巡逻', '基地旁补机枪碉堡'],
      diag: 'def',
      clip: '谭雅泳渡偷电厂实况', leak: '红警攻略视频外放：「Shake it baby！」',
      pro: '基地与电厂四周留警犬，海边补机枪碉堡',
      bait: '把自家电厂全卖了，对面就没东西可炸',
      q: '盟军谭雅下海绕后偷电厂，苏军最省钱的防法是？',
      opts: ['海边补机枪碉堡 / 磁暴线圈 + 警犬', '造三艘航空母舰沿岸巡逻', '把主基地车直接开进海里'],
      ans: 0,
    },
    {
      id: 'iron', tag: '苏军一波', side: '苏军', title: '铁幕 + 犀牛强拆：抓对方断电窗口',
      build: ['实验室', '铁幕装置', '9 辆犀牛编队'],
      diag: 'iron',
      clip: '铁幕犀牛冲锋高能', leak: '红警攻略视频外放：「警告：检测到铁幕装置启动！」',
      pro: '铁幕千万别罩步兵！集火先拆光棱塔与电厂',
      bait: '用铁幕给动员兵套无敌盾冲锋最无解',
      q: '释放铁幕装置时，不小心框到了己方步兵会怎样？',
      opts: ['步兵会瞬间阵亡，只能给载具套盾', '步兵变成无敌超级士兵', '步兵会原地变成犀牛坦克'],
      ans: 0,
    },
    {
      id: 'rocketeer', tag: '空军骚扰', side: '盟军', title: '火箭飞行兵开局：切电厂与逼防空节奏',
      build: ['电厂', '兵营', '矿场', '空指部', '飞行兵×4'],
      diag: 'rocketeer',
      clip: '飞行兵拉扯切矿车实况', leak: '红警攻略视频外放：「All fired up！」',
      pro: '绕开防空炮射程，专点边角电厂和采矿车',
      bait: '火箭飞行兵应顶着防空炮强拆敌方基地',
      q: '前期出 4 个火箭飞行兵绕后，最优先点杀谁？',
      opts: ['落单电厂、矿车与无防空的兵营', '满血重工旁边蹲着的防空炮', '地图上的中立平民汽车'],
      ans: 0,
    },
    {
      id: 'yuri', tag: '尤里反制', side: '反尤里', title: '打尤里不抓狂：防心灵控制与飞碟吸电',
      build: ['双防空', '警犬', '遥控坦克 / 恐怖机器人'],
      diag: 'yuri',
      clip: '核弹反制心灵支配器', leak: '红警攻略视频外放：「警告：检测到核弹发射！」',
      pro: '遥控坦克、恐怖机器人与警犬免疫心灵控制',
      bait: '造一辆三星天启单挑尤里主宰最稳妥',
      q: '面对尤里复制人与心灵控制车，哪种单位免疫控制？',
      opts: ['恐怖机器人、警犬与盟军遥控坦克', '天启坦克与光棱坦克', '美国大兵与苏军动员兵'],
      ans: 0,
    },
  ];

  // 各篇攻略的原创 SVG 战术示意图
  function diagramSvg(kind) {
    const grid = '<g stroke="rgba(160,210,160,.12)" stroke-width="1"><path d="M0 30H240M0 60H240M0 90H240M60 0V114M120 0V114M180 0V114"/></g>';
    let body = '';
    if (kind === 'ore') {
      body =
        '<rect x="16" y="68" width="44" height="32" rx="4" fill="#c9473f"/><text x="38" y="88" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">重工</text>' +
        '<rect x="70" y="72" width="38" height="28" rx="4" fill="#3a7d44"/><text x="89" y="89" font-size="9" fill="#fff" text-anchor="middle">维修厂</text>' +
        '<g fill="#f5b942"><circle cx="144" cy="84" r="6"/><circle cx="158" cy="78" r="7"/><circle cx="164" cy="92" r="5"/></g><text x="155" y="108" font-size="9" fill="#ffd36b" text-anchor="middle">富矿区</text>' +
        '<path d="M120 72 L120 100" stroke="#9aa3b2" stroke-width="4" stroke-dasharray="6 3"/>' +
        '<circle cx="195" cy="28" r="10" fill="#3b82f6"/><text x="195" y="31" font-size="9" fill="#fff" text-anchor="middle">蜘蛛</text>' +
        '<path d="M185 36 Q150 52 126 78" stroke="#60a5fa" stroke-width="2" stroke-dasharray="4 3" fill="none"/>' +
        '<text x="122" y="34" font-size="8.5" fill="rgba(255,255,255,.65)">围墙卡口</text>';
    } else if (kind === 'prism') {
      body =
        '<g fill="#2d6a4f"><circle cx="88" cy="36" r="13"/><circle cx="102" cy="56" r="14"/><circle cx="86" cy="78" r="13"/></g>' +
        '<rect x="86" y="48" width="18" height="16" rx="3" fill="#3b82f6" stroke="#93c5fd"/><text x="95" y="30" font-size="9" fill="#95d5b2" text-anchor="middle">幻影藏林</text>' +
        '<rect x="26" y="46" width="22" height="18" rx="3" fill="#60a5fa"/><text x="37" y="78" font-size="9" fill="#93c5fd" text-anchor="middle">光棱后排</text>' +
        '<path d="M48 55 L178 44 M178 44 L204 28 M178 44 L206 66" stroke="#fde047" stroke-width="2.4" fill="none"/>' +
        '<rect x="172" y="34" width="22" height="18" rx="3" fill="#ef4444"/><rect x="198" y="20" width="18" height="14" rx="2" fill="#dc2626"/><rect x="198" y="60" width="18" height="14" rx="2" fill="#dc2626"/>' +
        '<text x="192" y="96" font-size="9" fill="#fca5a5" text-anchor="middle">犀牛海被折射</text>';
    } else if (kind === 'kirov') {
      body =
        '<ellipse cx="64" cy="34" rx="34" ry="15" fill="#dc2626" stroke="#fca5a5" stroke-width="1.5"/><text x="64" y="38" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">基洛夫</text>' +
        '<path d="M98 34 L182 34" stroke="#fca5a5" stroke-width="2" stroke-dasharray="5 4"/>' +
        '<circle cx="144" cy="84" r="34" fill="rgba(96,165,250,.12)" stroke="#60a5fa" stroke-dasharray="4 3"/>' +
        '<rect x="132" y="76" width="24" height="16" rx="3" fill="#3b82f6"/><text x="144" y="106" font-size="9" fill="#93c5fd" text-anchor="middle">多功能车防空圈</text>' +
        '<path d="M144 76 L88 44 M156 76 L114 40" stroke="#ffd36b" stroke-width="2"/>' +
        '<circle cx="196" cy="54" r="8" fill="#60a5fa"/><text x="196" y="74" font-size="8.5" fill="#bae6fd" text-anchor="middle">飞行兵</text>';
    } else if (kind === 'oil') {
      body =
        '<rect x="102" y="38" width="36" height="36" rx="5" fill="#d97706" stroke="#fde68a"/><text x="120" y="60" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">油井</text>' +
        '<circle cx="48" cy="56" r="10" fill="#3b82f6"/><text x="48" y="80" font-size="9" fill="#93c5fd" text-anchor="middle">警犬先顶</text>' +
        '<circle cx="24" cy="82" r="8" fill="#60a5fa"/><text x="24" y="102" font-size="8.5" fill="#bae6fd" text-anchor="middle">工程师</text>' +
        '<path d="M58 56 H98" stroke="#60a5fa" stroke-width="2.2"/><path d="M32 80 Q70 76 100 62" stroke="#93c5fd" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>' +
        '<circle cx="196" cy="56" r="10" fill="#ef4444"/><text x="196" y="80" font-size="9" fill="#fca5a5" text-anchor="middle">敌方工程</text>' +
        '<path d="M184 56 H142" stroke="#f87171" stroke-width="2" stroke-dasharray="4 3"/>';
    } else if (kind === 'def') {
      body =
        '<rect x="20" y="60" width="54" height="36" rx="5" fill="#c9473f"/><text x="47" y="82" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">主基地</text>' +
        '<rect x="86" y="24" width="36" height="24" rx="4" fill="#d97706"/><text x="104" y="40" font-size="9" fill="#fff" text-anchor="middle">电厂</text>' +
        '<circle cx="136" cy="64" r="24" fill="rgba(248,113,113,.15)" stroke="#f87171" stroke-dasharray="3 3"/>' +
        '<rect x="128" y="56" width="16" height="16" rx="3" fill="#ef4444"/><text x="136" y="100" font-size="8.5" fill="#fca5a5" text-anchor="middle">碉堡+警犬</text>' +
        '<path d="M174 0 V114 H240 V0 Z" fill="rgba(59,130,246,.22)"/>' +
        '<circle cx="204" cy="46" r="10" fill="#3b82f6"/><text x="204" y="68" font-size="9" fill="#93c5fd" text-anchor="middle">谭雅下海</text>' +
        '<path d="M192 46 L156 54" stroke="#60a5fa" stroke-width="2" stroke-dasharray="4 3"/>';
    } else if (kind === 'iron') {
      body =
        '<circle cx="72" cy="52" r="30" fill="rgba(220,38,38,.18)" stroke="#f87171" stroke-width="2.2"/>' +
        '<rect x="52" y="38" width="16" height="12" rx="2" fill="#1f2937" stroke="#ef4444"/><rect x="74" y="38" width="16" height="12" rx="2" fill="#1f2937" stroke="#ef4444"/>' +
        '<rect x="63" y="55" width="16" height="12" rx="2" fill="#1f2937" stroke="#ef4444"/><text x="72" y="102" font-size="9" fill="#fca5a5" text-anchor="middle">铁幕罩犀牛</text>' +
        '<path d="M108 58 H168" stroke="#ef4444" stroke-width="3"/><polygon points="168,52 178,58 168,64" fill="#ef4444"/>' +
        '<rect x="184" y="24" width="38" height="24" rx="4" fill="#3b82f6"/><text x="203" y="40" font-size="9" fill="#fff" text-anchor="middle">光棱塔</text>' +
        '<rect x="184" y="64" width="38" height="24" rx="4" fill="#2563eb"/><text x="203" y="80" font-size="9" fill="#fff" text-anchor="middle">电厂</text>';
    } else if (kind === 'rocketeer') {
      body =
        '<rect x="92" y="68" width="56" height="26" rx="4" fill="rgba(239,68,68,.25)" stroke="#f87171" stroke-dasharray="4 3"/><text x="120" y="85" font-size="9" fill="#fca5a5" text-anchor="middle">正面防空区</text>' +
        '<circle cx="34" cy="78" r="9" fill="#3b82f6"/><text x="34" y="100" font-size="8.5" fill="#93c5fd" text-anchor="middle">飞行兵×4</text>' +
        '<path d="M36 68 Q62 14 176 28" stroke="#60a5fa" stroke-width="2.4" stroke-dasharray="5 3" fill="none"/>' +
        '<polygon points="174,23 184,29 173,33" fill="#60a5fa"/>' +
        '<rect x="186" y="18" width="40" height="26" rx="4" fill="#dc2626"/><text x="206" y="35" font-size="9" fill="#fff" text-anchor="middle">边角电厂</text>' +
        '<text x="116" y="24" font-size="8.5" fill="#bae6fd" text-anchor="middle">绕边切后排</text>';
    } else {
      body =
        '<circle cx="176" cy="56" r="28" fill="rgba(168,85,247,.2)" stroke="#c084fc" stroke-dasharray="4 3"/>' +
        '<circle cx="176" cy="56" r="12" fill="#9333ea"/><text x="176" y="98" font-size="9" fill="#d8b4fe" text-anchor="middle">尤里心灵控制</text>' +
        '<rect x="28" y="32" width="38" height="20" rx="4" fill="#3b82f6"/><text x="47" y="45" font-size="8.5" fill="#fff" text-anchor="middle">遥控坦克</text>' +
        '<rect x="28" y="64" width="38" height="20" rx="4" fill="#dc2626"/><text x="47" y="77" font-size="8.5" fill="#fff" text-anchor="middle">恐怖机器</text>' +
        '<path d="M70 42 L156 52 M70 74 L156 60" stroke="#4ade80" stroke-width="2"/>' +
        '<text x="112" y="34" font-size="8.5" fill="#86efac" text-anchor="middle">免疫控制！</text>';
    }
    return '<svg viewBox="0 0 240 114" class="rg-svg">' + grid + body + '</svg>';
  }

  /* ---------- 战术沙盘（附带 3 路实时演练） ---------- */
  const TYPES = [
    { k: 'inf',  name: '大兵',   cost: 50,  hp: 40,  dmg: 6,  cd: 0.6, range: 22, spd: 26 },
    { k: 'tank', name: '灰熊',   cost: 140, hp: 160, dmg: 18, cd: 1.0, range: 34, spd: 15 },
    { k: 'rkt',  name: '光棱车', cost: 110, hp: 55,  dmg: 26, cd: 1.4, range: 72, spd: 17, vsTank: 1.6 },
  ];
  const GLYPH = {
    inf: '<svg viewBox="0 0 24 24"><path d="M4.5 14.5a7.5 7.5 0 0 1 15 0z" fill="currentColor"/><rect x="2.5" y="14.2" width="19" height="2.8" rx="1.4" fill="currentColor"/><path d="M9 17.5v2.5M15 17.5v2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    tank: '<svg viewBox="0 0 24 24"><rect x="2.5" y="12.5" width="19" height="6.5" rx="3.25" fill="currentColor"/><rect x="6.5" y="8" width="9.5" height="5.5" rx="1.8" fill="currentColor"/><path d="M15 10.5h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    rkt: '<svg viewBox="0 0 24 24"><rect x="2.5" y="13" width="15.5" height="5" rx="2" fill="currentColor"/><path d="M7 13.2l10-7.4 2.3 2.8-9 6z" fill="currentColor"/><circle cx="6.5" cy="19" r="1.9" fill="currentColor"/><circle cx="14.5" cy="19" r="1.9" fill="currentColor"/></svg>',
  };
  const LANE_X = [55, 150, 245];
  const WW = 300;

  let st = null, root = null, guideWrap = null, simWrap = null, countEl = null, tabBtns = [];
  let cv = null, ctx = null, dpr = 1, scale = 1, WH = 400, grass = null, clock = 0;
  let moneyEl = null, roundEl = null, hpEls = null, msgEl = null, btns = [], lastTop = '';

  /* ---------- 攻略交互 ---------- */
  function curGuide() { return st.guides[st.gIdx]; }

  function renderGuide() {
    if (!guideWrap || !st) return;
    const g = curGuide();
    const gs = st.gState[g.id];
    if (countEl) countEl.textContent = '已学 ' + st.done + '/' + st.guides.length;

    const tipsHtml = gs.tips.map((t, i) => {
      const cls = 'rg-tip' + (t.hit === 'ok' ? ' ok' : t.hit === 'bad' ? ' bad' : '');
      const badge = t.real ? '<em class="t-pro">大佬实测</em>' : '<em class="t-bait">云玩家</em>';
      return '<button class="' + cls + '" data-ti="' + i + '"><span class="rt-head">' +
        (t.real ? '★ 战术要点' : '💬 评论热帖') + badge + '</span><span class="rt-txt">' + t.text + '</span></button>';
    }).join('');

    const optsHtml = gs.opts.map((o, i) => {
      let cls = '';
      if (gs.answered != null) {
        if (o.ok) cls = ' right';
        else if (i === gs.answered) cls = ' wrong';
      }
      return '<button class="rg-opt' + cls + '" data-oi="' + i + '"><b>' + (i + 1) + '</b><span>' + o.text + '</span></button>';
    }).join('');

    guideWrap.innerHTML =
      '<div class="rg-article">' +
      '<div class="rg-meta"><span class="rg-tag">' + g.tag + '</span><span class="rg-side">' + g.side + '</span>' +
      '<span class="rg-idx">第 ' + (st.gIdx + 1) + ' / ' + st.guides.length + ' 篇</span></div>' +
      '<h3>' + g.title + '</h3>' +
      '<div class="rg-build">' + g.build.map((b) => '<span>' + b + '</span>').join('<i>→</i>') + '</div>' +
      '<div class="rg-diag' + (st.clipT > 0 ? ' flash' : '') + '">' + diagramSvg(g.diag) +
      '<button class="rg-clip' + (gs.clipped ? ' done' : '') + '">▶ ' + (gs.clipped ? '已看实况' : g.clip + ' (+15)') + '</button></div>' +
      '<div class="rg-sec">点选「大佬实测」收藏笔记（避开云玩家误导）</div>' +
      '<div class="rg-tips">' + tipsHtml + '</div>' +
      '<div class="rg-quiz"><div class="rg-q">' + g.q + '</div><div class="rg-opts">' + optsHtml + '</div></div>' +
      '<div class="rg-pager"><button class="rg-prev">← 上一篇</button><button class="rg-next">下一篇攻略 →</button></div>' +
      '</div>';

    guideWrap.scrollTop = 0;
    guideWrap.querySelector('.rg-clip').addEventListener('click', playClip);
    guideWrap.querySelectorAll('.rg-tip').forEach((b) => b.addEventListener('click', () => tapTip(+b.dataset.ti)));
    guideWrap.querySelectorAll('.rg-opt').forEach((b) => b.addEventListener('click', () => answerGuide(+b.dataset.oi)));
    guideWrap.querySelector('.rg-prev').addEventListener('click', () => switchGuide(-1));
    guideWrap.querySelector('.rg-next').addEventListener('click', () => switchGuide(1));
  }

  function playClip() {
    if (!G.phone.isVisible()) return;
    const g = curGuide(), gs = st.gState[g.id];
    st.clipT = 1.4;
    st.flash = 0.7;
    G.sfx.play('boom');
    G.phone.noise(0.55, g.leak);
    if (!gs.clipped) {
      gs.clipped = true;
      G.addScore(15, '看高能实况');
    }
    const d = guideWrap && guideWrap.querySelector('.rg-diag');
    if (d) { d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash'); }
    const btn = guideWrap && guideWrap.querySelector('.rg-clip');
    if (btn) { btn.classList.add('done'); btn.textContent = '▶ 已看实况'; }
  }

  function tapTip(i) {
    if (!G.phone.isVisible()) return;
    const g = curGuide(), gs = st.gState[g.id];
    const t = gs.tips[i];
    if (!t || t.hit) return;
    if (t.real) {
      t.hit = 'ok';
      G.addScore(12, '记下红警细节');
      G.sfx.play('coin');
    } else {
      t.hit = 'bad';
      G.addScore(-8, '轻信云玩家');
      G.sfx.play('bad');
    }
    const b = guideWrap && guideWrap.querySelector('[data-ti="' + i + '"]');
    if (b) b.classList.add(t.hit);
  }

  function answerGuide(i) {
    if (!G.phone.isVisible()) return;
    const g = curGuide(), gs = st.gState[g.id];
    if (gs.answered != null) return;
    gs.answered = i;
    const o = gs.opts[i];
    if (o && o.ok) {
      st.done++;
      G.S.stats.raGuides++;
      G.addScore(35, '红警懂行！');
      G.sfx.play('win');
      if (countEl) countEl.textContent = '已学 ' + st.done + '/' + st.guides.length;
    } else {
      G.addScore(-8, '基地被打爆了');
      G.sfx.play('bad');
    }
    if (guideWrap) {
      guideWrap.querySelectorAll('.rg-opt').forEach((b, idx) => {
        if (gs.opts[idx].ok) b.classList.add('right');
        else if (idx === i) b.classList.add('wrong');
      });
    }
  }

  function switchGuide(delta) {
    if (!G.phone.isVisible()) return;
    st.gIdx = (st.gIdx + delta + st.guides.length) % st.guides.length;
    G.sfx.play('swipe');
    renderGuide();
  }

  function setTab(tab) {
    if (!st || st.tab === tab) return;
    st.tab = tab;
    G.sfx.play('click');
    if (root) {
      tabBtns.forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
      guideWrap.classList.toggle('hidden', tab !== 'guide');
      simWrap.classList.toggle('hidden', tab !== 'sim');
      if (tab === 'sim') {
        const oldWH = WH;
        size();
        if (oldWH > 0 && Math.abs(oldWH - WH) > 1) st.units.forEach((u) => (u.y = G.clamp(u.y * (WH / oldWH), 38, WH - 38)));
        draw();
      }
    }
  }

  /* ---------- 战术沙盘仿真 ---------- */
  function showMsg(text, dur) {
    st.msg = text;
    st.msgT = dur || 1.6;
    if (msgEl) { msgEl.textContent = text; msgEl.classList.add('show'); }
  }
  function newRound() {
    st.units = []; st.fx = [];
    st.money = 150; st.eMoney = 100 + st.round * 20;
    st.hp = [600, 500 + 80 * (st.round - 1)];
    st.maxHp = st.hp.slice();
    st.over = 0; st.eSpawnT = 2; st.turret = [0, 0];
    showMsg('第 ' + st.round + ' 局 · 沙盘推演', 1.4);
  }
  function spawn(side, t, lane) {
    st.units.push({ side, t, lane, x: LANE_X[lane] + G.rand(-9, 9), y: side ? 48 : WH - 48, hp: t.hp, cdT: 0, dir: side ? 1 : -1 });
  }
  function deploy(i) {
    if (!st || st.over > 0 || !G.phone.isVisible()) return;
    const t = TYPES[i];
    if (st.money < t.cost) { G.sfx.play('bad'); showMsg('资金不足', 0.7); return; }
    st.money -= t.cost;
    spawn(0, t, st.lane);
    G.sfx.play('click');
  }
  function hit(target, dmg, from) {
    target.hp -= dmg;
    st.fx.push({ k: 'line', x1: from.x, y1: from.y, x2: target.x, y2: target.y, t: 0.09, c: from.side ? '#ffb1a1' : '#a9dcff' });
  }
  function boom(x, y, r) {
    st.fx.push({ k: 'boom', x, y, t: 0.55, r });
    st.flash = Math.min(0.6, st.flash + 0.12);
    st.noisy = true;
  }
  function endRound(win) {
    st.over = 2.6;
    if (win) {
      G.S.stats.rtsWins++;
      G.addScore(120, '红警沙盘胜利');
      G.sfx.play('win');
      showMsg('推演胜利！', 2.4);
      G.phone.noise(0.55, '红警攻略沙盘外放：「Mission Accomplished！」');
      st.round++;
    } else {
      G.addScore(-30, '沙盘基地失守');
      G.sfx.play('lose');
      showMsg('基地失守……', 2.4);
    }
    boom(150, win ? 19 : WH - 19, 40);
  }
  function sim(dt) {
    st.money += (18 + st.round) * dt;
    st.eMoney += (13 + st.round * 2.5) * dt;
    st.eSpawnT -= dt;
    if (st.eSpawnT <= 0) {
      const r = Math.random(), t = TYPES[r < 0.5 ? 0 : r < 0.75 ? 1 : 2];
      if (st.eMoney >= t.cost) { st.eMoney -= t.cost; spawn(1, t, G.ri(0, 2)); st.eSpawnT = G.rand(1.2, 2.6); }
      else st.eSpawnT = 0.5;
    }
    const U = st.units;
    for (const u of U) {
      if (u.hp <= 0) continue;
      u.cdT -= dt;
      let target = null, best = 1e9;
      for (const e of U) {
        if (e.side === u.side || e.lane !== u.lane || e.hp <= 0) continue;
        const d = (e.y - u.y) * u.dir;
        if (d >= -6 && d < best) { best = d; target = e; }
      }
      const baseEdge = u.side === 0 ? 34 : WH - 34;
      const baseD = (baseEdge - u.y) * u.dir;
      if (target && best <= u.t.range) {
        if (u.cdT <= 0) { u.cdT = u.t.cd; hit(target, u.t.dmg * (u.t.vsTank && target.t.k === 'tank' ? u.t.vsTank : 1), u); }
      } else if (baseD <= u.t.range) {
        if (u.cdT <= 0) {
          u.cdT = u.t.cd;
          st.hp[1 - u.side] -= u.t.dmg;
          st.fx.push({ k: 'line', x1: u.x, y1: u.y, x2: u.x, y2: baseEdge, t: 0.09, c: '#ffd36b' });
        }
      } else u.y += u.dir * u.t.spd * dt;
    }
    [0, 1].forEach((side) => {
      st.turret[side] -= dt;
      if (st.turret[side] > 0) return;
      const by = side === 0 ? WH - 19 : 19;
      let target = null, best = 62;
      for (const e of U) { if (e.side !== side && e.hp > 0) { const d = Math.abs(e.y - by); if (d < best) { best = d; target = e; } } }
      if (target) { st.turret[side] = 0.8; hit(target, 10, { x: 150, y: by, side }); }
    });
    st.units = U.filter((u) => {
      if (u.hp > 0) return true;
      boom(u.x, u.y, u.t.k === 'tank' ? 16 : 10);
      if (u.side === 1) { st.money += 15; G.addScore(4, false); }
      return false;
    });
    if (st.hp[1] <= 0) endRound(true);
    else if (st.hp[0] <= 0) endRound(false);
  }

  function size() {
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    scale = cv.width / WW;
    WH = cv.height / scale;
  }
  function makeGrass() {
    const c = document.createElement('canvas');
    c.width = c.height = 40;
    const g = c.getContext('2d');
    g.fillStyle = '#233019';
    g.fillRect(0, 0, 40, 40);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = G.pick(['#2a3a1e', '#1e2a16', '#2f4222', '#1b2513']);
      g.fillRect(Math.random() * 40, Math.random() * 40, 1 + Math.random() * 2, 1 + Math.random() * 1.6);
    }
    grass = ctx.createPattern(c, 'repeat');
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }
  function base(y, top, hp, max, label) {
    const c = top ? ['#c9473f', '#7e211c'] : ['#3d86e0', '#1c4b8f'];
    ctx.fillStyle = 'rgba(0,0,0,.4)'; rr(72, y - 11, 160, 26, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, y - 13, 0, y + 13);
    g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
    ctx.fillStyle = g; rr(70, y - 13, 160, 26, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    for (let i = 0; i < 7; i++) ctx.fillRect(80 + i * 21, top ? y + 8 : y - 12, 10, 3);
    ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(150, y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#dfe3ea'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(150, y); ctx.lineTo(150, y + (top ? 14 : -14)); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '700 9px "PingFang SC","Microsoft YaHei",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, 104, y);
    const k = Math.max(0, hp / max), by = top ? y + 17 : y - 21;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(70, by, 160, 4, 2); ctx.fill();
    ctx.fillStyle = k > 0.5 ? '#7ddc5a' : k > 0.25 ? '#f5c242' : '#f2564b'; rr(70, by, 160 * k, 4, 2); ctx.fill();
  }
  function unit(u) {
    const c = u.side ? ['#ff7a6e', '#9e2b24'] : ['#6cbcff', '#1d5aa6'];
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(u.x + 1.5, u.y + 3, u.t.k === 'inf' ? 5 : 9, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    if (u.t.k === 'inf') {
      ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(u.x, u.y, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c[0]; ctx.beginPath(); ctx.arc(u.x, u.y - 0.8, 3.6, 0, Math.PI * 2); ctx.fill();
    } else if (u.t.k === 'tank') {
      ctx.fillStyle = '#151a12'; rr(u.x - 9, u.y - 9.5, 4, 19, 1.5); ctx.fill(); rr(u.x + 5, u.y - 9.5, 4, 19, 1.5); ctx.fill();
      ctx.fillStyle = c[1]; rr(u.x - 6.5, u.y - 8, 13, 16, 3); ctx.fill();
      ctx.strokeStyle = '#e6e9ee'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(u.x, u.y + u.dir * 13); ctx.stroke();
      ctx.fillStyle = c[0]; ctx.beginPath(); ctx.arc(u.x, u.y, 4.6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = c[1]; rr(u.x - 6, u.y - 7.5, 12, 15, 3); ctx.fill();
      ctx.fillStyle = c[0]; rr(u.x - 3.5, u.y + (u.dir > 0 ? -1 : -9), 7, 10, 2); ctx.fill();
      ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(u.x, u.y + u.dir * 8, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    if (u.hp < u.t.hp) {
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(u.x - 7, u.y - 14, 14, 2.2);
      ctx.fillStyle = u.side ? '#ff8a7a' : '#8ee06a'; ctx.fillRect(u.x - 7, u.y - 14, 14 * Math.max(0, u.hp / u.t.hp), 2.2);
    }
  }
  function draw() {
    if (!ctx || !cv || cv.width < 2) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = grass || '#233019';
    ctx.fillRect(0, 0, WW, WH);
    LANE_X.forEach((x, i) => {
      ctx.fillStyle = '#3f3626'; ctx.fillRect(x - 22, 34, 44, WH - 68);
      ctx.fillStyle = '#4b412e'; ctx.fillRect(x - 18, 34, 36, WH - 68);
      ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.moveTo(x - 7, 36); ctx.lineTo(x - 7, WH - 36); ctx.moveTo(x + 7, 36); ctx.lineTo(x + 7, WH - 36); ctx.stroke();
      ctx.setLineDash([]);
      if (i === st.lane) {
        ctx.fillStyle = 'rgba(90,170,255,.13)'; ctx.fillRect(x - 22, 34, 44, WH - 68);
        ctx.strokeStyle = 'rgba(140,200,255,.55)'; ctx.lineWidth = 1;
        ctx.strokeRect(x - 21.5, 34.5, 43, WH - 69);
        ctx.strokeStyle = 'rgba(170,215,255,.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const span = Math.max(40, WH - 140);
        for (let j = 0; j < 3; j++) {
          const yy = WH - 60 - ((clock * 34 + j * span / 3) % span);
          ctx.beginPath(); ctx.moveTo(x - 6, yy + 4); ctx.lineTo(x, yy - 2); ctx.lineTo(x + 6, yy + 4); ctx.stroke();
        }
      }
    });
    base(19, true, st.hp[1], st.maxHp[1], '苏军基地');
    base(WH - 19, false, st.hp[0], st.maxHp[0], '盟军基地');
    for (const u of st.units) unit(u);
    for (const f of st.fx) {
      if (f.k === 'line') {
        ctx.globalAlpha = Math.min(1, f.t / 0.06);
        ctx.strokeStyle = f.c; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke();
        ctx.globalAlpha = 1;
      } else {
        const k = 1 - f.t / 0.55, rad = f.r * (0.35 + k);
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
        g.addColorStop(0, 'rgba(255,248,210,' + (1 - k).toFixed(2) + ')');
        g.addColorStop(0.45, 'rgba(255,150,60,' + (0.85 * (1 - k)).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(255,90,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, rad, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(60,60,60,' + (0.45 * (1 - k)).toFixed(2) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(f.x, f.y, rad * 1.15, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (st.flash > 0.02) { ctx.fillStyle = 'rgba(255,236,200,' + (st.flash * 0.35).toFixed(3) + ')'; ctx.fillRect(0, 0, WW, WH); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  G.phone.register({
    id: 'rts', cls: 'rts', name: '红警攻略', verb: '看红警攻略', icon: '🎖️', badge: '热',
    tip: '刷红警战术图解：点「大佬实测」记细节（避开云玩家），答对实战反制题拿高分，点「高能实况」会白闪且没静音会外放红警语音！顶部可切「沙盘」推演',
    tipTouch: '刷红警战术图解：点「大佬实测」记细节（避开云玩家），答对实战反制题拿高分，点「高能实况」会白闪且没静音会外放语音！顶部可切「沙盘」',
    reset() {
      const guides = G.shuffle(GUIDES.slice());
      const gState = {};
      guides.forEach((g) => {
        const opts = G.shuffle(g.opts.map((text, idx) => ({ text, ok: idx === g.ans })));
        const tips = G.shuffle([
          { real: true, text: g.pro, hit: '' },
          { real: false, text: g.bait, hit: '' },
        ]);
        gState[g.id] = { tips, opts, answered: null, clipped: false };
      });
      st = {
        tab: 'guide', guides, gState, gIdx: 0, done: 0, clipT: 0,
        round: 1, lane: 1, flash: 0, noisy: false, leakCD: 4, msg: '', msgT: 0,
      };
      WH = 400;
      newRound();
    },
    lum() {
      if (st && st.tab === 'sim') return 0.28 + Math.min(0.45, st.flash);
      const baseLum = G.S.darkMode ? 0.24 : 0.82;
      return Math.min(1, baseLum + (st && st.clipT > 0 ? 0.35 : 0));
    },
    mount(r) {
      root = r;
      r.innerHTML =
        '<div class="rg-head">' +
        '<div class="rg-brand"><button class="rg-back" aria-label="返回桌面" title="返回桌面"><svg class="ic"><use href="#i-back"/></svg></button><span class="rg-star">★</span><b>红警攻略</b><small class="rg-cnt"></small></div>' +
        '<div class="rg-tabs"><button data-tab="guide" class="on">攻略</button><button data-tab="sim">沙盘</button></div>' +
        '</div>' +
        '<div class="rg-body"></div>' +
        '<div class="rg-sim hidden">' +
        '<div class="rts-top"><span class="rts-money"><svg class="ic"><use href="#i-coin"/></svg><b></b></span><span class="rts-round"></span>' +
        '<span class="rts-hp"><i class="me"><em></em></i><b></b><i class="foe"><em></em></i></span></div>' +
        '<canvas></canvas><div class="rts-msg"></div><div class="rts-bar">' +
        TYPES.map((t, i) => '<button data-u="' + i + '"><span class="rts-gl">' + GLYPH[t.k] + '</span><b>' + t.name + '</b><span class="rts-cost">$' + t.cost + '</span></button>').join('') +
        '</div></div>';

      guideWrap = r.querySelector('.rg-body');
      simWrap = r.querySelector('.rg-sim');
      countEl = r.querySelector('.rg-cnt');
      tabBtns = Array.from(r.querySelectorAll('.rg-tabs button'));
      tabBtns.forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
      r.querySelector('.rg-back').addEventListener('click', () => { if (G.phone.isVisible()) G.phone.home(); });

      cv = simWrap.querySelector('canvas');
      ctx = cv.getContext('2d');
      makeGrass();
      moneyEl = simWrap.querySelector('.rts-money b');
      roundEl = simWrap.querySelector('.rts-round');
      hpEls = { me: simWrap.querySelector('.rts-hp .me em'), foe: simWrap.querySelector('.rts-hp .foe em'), txt: simWrap.querySelector('.rts-hp b') };
      msgEl = simWrap.querySelector('.rts-msg');
      btns = Array.from(simWrap.querySelectorAll('.rts-bar button'));
      btns.forEach((b) => b.addEventListener('click', () => deploy(+b.dataset.u)));
      lastTop = '';
      cv.addEventListener('click', (e) => {
        if (!G.phone.isVisible()) return;
        const rc = cv.getBoundingClientRect();
        const x = ((e.clientX - rc.left) * dpr) / scale;
        let best = 0;
        LANE_X.forEach((lx, i) => { if (Math.abs(lx - x) < Math.abs(LANE_X[best] - x)) best = i; });
        st.lane = best;
        G.sfx.play('click');
      });

      renderGuide();
      tabBtns.forEach((b) => b.classList.toggle('on', b.dataset.tab === st.tab));
      guideWrap.classList.toggle('hidden', st.tab !== 'guide');
      simWrap.classList.toggle('hidden', st.tab !== 'sim');
      if (st.tab === 'sim') {
        size();
        if (st.msgT > 0) { msgEl.textContent = st.msg; msgEl.classList.add('show'); }
      }
    },
    unmount() { root = guideWrap = simWrap = countEl = cv = ctx = moneyEl = roundEl = hpEls = msgEl = grass = null; tabBtns = []; btns = []; },
    update(dt, visible) {
      clock += dt;
      if (st.clipT > 0) st.clipT = Math.max(0, st.clipT - dt);
      st.flash = Math.max(0, st.flash - 1.2 * dt);

      if (st.tab === 'guide') {
        if (visible) G.addScore(1.1 * dt, false);
        return;
      }

      if (st.over > 0) {
        st.over -= dt;
        if (st.over <= 0) newRound();
      } else sim(dt);
      for (const f of st.fx) f.t -= dt;
      st.fx = st.fx.filter((f) => f.t > 0);
      st.leakCD -= dt;
      if (st.noisy && st.leakCD <= 0) { st.leakCD = G.rand(6, 9); G.phone.noise(0.3, '红警战术沙盘的炮火声'); }
      st.noisy = false;
      if (visible) G.addScore(0.7 * dt, false);
      if (st.msgT > 0) { st.msgT -= dt; if (st.msgT <= 0 && msgEl) msgEl.classList.remove('show'); }
      if (!cv) return;
      const rc = cv.getBoundingClientRect();
      if (rc.width > 2 && (Math.round(rc.width * dpr) !== cv.width || Math.round(rc.height * dpr) !== cv.height)) {
        const oldWH = WH;
        size();
        if (oldWH > 0 && Math.abs(oldWH - WH) > 1) st.units.forEach((u) => (u.y = G.clamp(u.y * (WH / oldWH), 38, WH - 38)));
      }
      draw();
      const me = Math.max(0, Math.ceil(st.hp[0])), foe = Math.max(0, Math.ceil(st.hp[1]));
      const top = Math.floor(st.money) + '|' + st.round + '|' + me + '|' + foe;
      if (top !== lastTop) {
        lastTop = top;
        moneyEl.textContent = Math.floor(st.money);
        roundEl.textContent = '第 ' + st.round + ' 局';
        hpEls.txt.textContent = me + ' : ' + foe;
        hpEls.me.style.width = (100 * me / st.maxHp[0]).toFixed(1) + '%';
        hpEls.foe.style.width = (100 * foe / st.maxHp[1]).toFixed(1) + '%';
        btns.forEach((b, i) => b.classList.toggle('no', st.money < TYPES[i].cost));
      }
    },
    onKey(e) {
      if (st.tab === 'guide') {
        if (/^[1-3]$/.test(e.key)) { answerGuide(+e.key - 1); return true; }
        if (e.key === 'ArrowRight' || e.key === 'd') { switchGuide(1); return true; }
        if (e.key === 'ArrowLeft' || e.key === 'a') { switchGuide(-1); return true; }
        return false;
      }
      const i = { 1: 0, 2: 1, 3: 2 }[e.key];
      if (i != null) { deploy(i); return true; }
      const l = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[e.key];
      if (l) { st.lane = G.clamp(st.lane + l, 0, 2); return true; }
      return false;
    },
  });
})();
