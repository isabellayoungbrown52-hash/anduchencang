/* =====================================================
   scene.js —— 会议室 SVG 插画 + 整体布局计算
   场景坐标系：会议室主体在 x 0~1600、y 0~640，四周继续延伸绘制，
   横屏 / 竖屏都由 layout() 算出 viewBox、手机尺寸和 PPT 的位置。
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;

  /* ---------- 人物与道具 ---------- */
  // 背对镜头坐着的同学（看向投影）
  function student(id, x, y, s, c, flip) {
    const k = flip ? -1 : 1;
    const tag = c.tag
      ? `<g transform="translate(0 -96) scale(${k} 1)"><rect x="-34" y="-17" width="68" height="31" rx="15.5" fill="rgba(8,10,18,.78)" stroke="rgba(255,255,255,.22)"/>
         <text x="0" y="5" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${c.tag}</text></g>` : '';
    return `<g transform="translate(${x} ${y}) scale(${s * k} ${s})"><g id="${id}" class="stu">
      <rect x="-56" y="-18" width="112" height="128" rx="28" fill="url(#gChair)"/>
      <rect x="-46" y="-13" width="92" height="7" rx="3.5" fill="#414a62"/>
      <path d="M-68 122 C-68 58 -48 31 0 28 C48 31 68 58 68 122 Z" fill="${c.shirt}"/>
      <path d="M-68 122 C-68 68 -56 45 -31 36 C-43 58 -47 88 -47 122 Z" fill="${c.shade}"/>
      <path d="M68 122 C68 80 62 58 50 46 C56 66 58 92 58 122 Z" fill="rgba(255,255,255,.07)"/>
      <rect x="-12" y="0" width="24" height="31" rx="8" fill="#c99670"/>
      <path d="M-22 30 C-12 43 12 43 22 30 C12 36 -12 36 -22 30 Z" fill="${c.shade}"/>
      <ellipse cx="-29" cy="-18" rx="6" ry="9.5" fill="#dca67e"/>
      <ellipse cx="29" cy="-18" rx="6" ry="9.5" fill="#dca67e"/>
      <path d="M-31 -20 C-33 -55 -15 -65 0 -65 C15 -65 33 -55 31 -20 C30 -1 17 9 0 10 C-17 9 -30 -1 -31 -20 Z" fill="${c.hair}"/>
      <path d="M-18 -54 C-6 -61 9 -61 19 -53" stroke="rgba(255,255,255,.14)" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${tag}
    </g></g>`;
  }
  // 桌上的笔记本电脑（看到的是屏幕背面）
  const laptop = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-36 0 L36 0 L30 -44 L-30 -44 Z" fill="#a3acbb"/><path d="M-30 -44 L30 -44 L31 -40 L-31 -40 Z" fill="#c4cbd6"/>
      <path d="M-38 0 L38 0 L42 7 L-42 7 Z" fill="#6c7485"/><circle cx="0" cy="-22" r="5" fill="#d3d8e0"/></g>`;
  const cup = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-11 -24 L11 -24 L9 0 L-9 0 Z" fill="#f2f2ee"/><path d="M11 -18 C19 -18 19 -6 10 -6" stroke="#f2f2ee" stroke-width="3.5" fill="none"/>
      <ellipse cx="0" cy="-24" rx="11" ry="3.5" fill="#6b4a33"/>
      <path class="steam" d="M-3 -32 C-8 -40 2 -44 -3 -54 M5 -32 C0 -40 10 -44 5 -54" stroke="rgba(255,255,255,.35)" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
  const bottle = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-40" width="14" height="40" rx="5" fill="rgba(160,210,255,.55)"/>
      <rect x="-5" y="-48" width="10" height="9" rx="2" fill="#2f7fd8"/><rect x="-7" y="-26" width="14" height="10" fill="rgba(255,255,255,.5)"/></g>`;

  // 正面坐着的老板。状态由 class 控制：st-screen（转身看投影）/ st-left / st-right / st-turn / st-you / st-phone / st-walk
  const BOSS = `<g id="boss" class="st-screen" transform="translate(800 344)"><g class="b-walkwrap">
    <g class="b-legs">
      <g class="lg1"><rect x="-34" y="104" width="30" height="104" rx="12" fill="#222a3d"/><path d="M-42 214 Q-42 202 -30 202 L-4 202 L-4 216 Z" fill="#0e1016"/></g>
      <g class="lg2"><rect x="4" y="104" width="30" height="104" rx="12" fill="#1d2435"/><path d="M42 214 Q42 202 30 202 L4 202 L4 216 Z" fill="#0e1016"/></g>
    </g>
    <g class="b-chair"><rect x="-84" y="-46" width="168" height="172" rx="32" fill="url(#gLeather)"/>
      <rect x="-70" y="-36" width="140" height="9" rx="4.5" fill="rgba(255,255,255,.08)"/></g>
    <rect x="-14" y="6" width="28" height="32" rx="10" fill="#d6a379"/>
    <g class="b-torso">
      <path d="M-98 132 C-98 66 -72 40 -27 33 L27 33 C72 40 98 66 98 132 Z" fill="#2d3a57"/>
      <path d="M-98 132 C-98 76 -86 52 -57 42 C-67 66 -71 98 -71 132 Z" fill="#232e47"/>
      <path d="M98 132 C98 90 92 64 76 50 C84 74 86 100 86 132 Z" fill="rgba(255,255,255,.06)"/>
      <path d="M-25 33 L0 86 L25 33 Z" fill="#eef1f6"/>
      <path d="M-8 34 L8 34 L6 47 L-6 47 Z" fill="#7a2330"/><path d="M-6 47 L6 47 L11 94 L0 106 L-11 94 Z" fill="#9b2d3b"/>
      <path d="M-27 33 L-6 84 L-35 61 L-46 42 Z" fill="#212c44"/><path d="M27 33 L6 84 L35 61 L46 42 Z" fill="#212c44"/>
    </g>
    <g class="b-head">
      <g class="b-face">
        <ellipse cx="-37" cy="-16" rx="8" ry="12.5" fill="#e3ae85"/><ellipse cx="37" cy="-16" rx="8" ry="12.5" fill="#d9a179"/>
        <path d="M-35 -30 C-35 -64 -19 -76 0 -76 C19 -76 35 -64 35 -30 L35 -8 C35 18 19 32 0 32 C-19 32 -35 18 -35 -8 Z" fill="#f0c49c"/>
        <path d="M18 -66 C32 -54 36 -36 35 -10 C35 14 22 28 6 31 C24 20 29 0 29 -22 C29 -42 26 -56 18 -66 Z" fill="#e0ad84"/>
        <path d="M-37 -24 C-39 -55 -28 -71 -12 -77 C-22 -66 -27 -50 -28 -28 Z" fill="#8d939c"/>
        <path d="M37 -24 C39 -55 28 -71 12 -77 C22 -66 27 -50 28 -28 Z" fill="#7f858e"/>
        <path d="M-15 -75 C-6 -81 8 -81 17 -75 C8 -77 -6 -77 -15 -75 Z" fill="#a9afb7"/>
        <ellipse cx="-9" cy="-61" rx="11" ry="5" fill="rgba(255,255,255,.2)"/>
        <path d="M-15 -50 Q0 -53 15 -50" stroke="#dba77e" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="-23" cy="2" rx="7" ry="4" fill="rgba(230,120,110,.18)"/><ellipse cx="23" cy="2" rx="7" ry="4" fill="rgba(230,120,110,.18)"/>
        <rect class="brow bl" x="-29" y="-41" width="20" height="5.5" rx="2.75" fill="#6d7179"/>
        <rect class="brow br" x="9" y="-41" width="20" height="5.5" rx="2.75" fill="#6d7179"/>
        <ellipse cx="-18" cy="-22" rx="6.5" ry="5" fill="#fff"/><ellipse cx="18" cy="-22" rx="6.5" ry="5" fill="#fff"/>
        <g class="pupils"><circle cx="-18" cy="-22" r="3.3" fill="#1b1b1f"/><circle cx="18" cy="-22" r="3.3" fill="#1b1b1f"/></g>
        <g class="glasses" stroke="#1d2027" stroke-width="3" fill="rgba(190,220,255,.16)">
          <rect x="-32" y="-31" width="27" height="19" rx="7"/><rect x="5" y="-31" width="27" height="19" rx="7"/>
          <path d="M-5 -23 L5 -23 M-32 -25 L-38 -27 M32 -25 L38 -27" fill="none"/></g>
        <g class="glint" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M-27 -28 L-21 -16"/><path d="M10 -28 L16 -16"/></g>
        <path d="M1 -16 C-2 -8 -4 -3 0 -1 C3 0 5 -2 4 -4" stroke="#c48a62" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path class="mouth-n" d="M-11 12 Q0 16 11 12" stroke="#8a4a3b" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path class="mouth-f" d="M-10 15 Q0 9 10 15" stroke="#8a4a3b" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      </g>
      <g class="b-back">
        <ellipse cx="-37" cy="-14" rx="7.5" ry="12" fill="#d29c74"/><ellipse cx="37" cy="-14" rx="7.5" ry="12" fill="#d29c74"/>
        <path d="M-36 -26 C-36 -64 -18 -79 0 -79 C18 -79 36 -64 36 -26 C36 6 20 30 0 32 C-20 30 -36 6 -36 -26 Z" fill="#878d96"/>
        <ellipse cx="0" cy="-60" rx="22" ry="15" fill="#e4b48a"/><ellipse cx="-6" cy="-64" rx="8" ry="4" fill="rgba(255,255,255,.25)"/>
      </g>
      <ellipse class="b-pglow" cx="0" cy="-2" rx="46" ry="40" fill="url(#gPhoneFace)"/>
    </g>
    <g class="b-chairf"><rect x="-86" y="-46" width="172" height="172" rx="32" fill="url(#gLeatherB)"/>
      <path d="M-66 -30 Q0 -40 66 -30" stroke="rgba(255,255,255,.08)" stroke-width="3" fill="none"/>
      <path d="M0 -40 V120" stroke="rgba(0,0,0,.28)" stroke-width="2.5"/>
      <path d="M-58 -18 V120 M58 -18 V120" stroke="rgba(0,0,0,.14)" stroke-width="2"/></g>
    <g class="b-phone">
      <path d="M-78 64 C-66 50 -44 44 -26 44" stroke="#2d3a57" stroke-width="20" fill="none" stroke-linecap="round"/>
      <path d="M78 64 C66 50 44 44 26 44" stroke="#283451" stroke-width="20" fill="none" stroke-linecap="round"/>
      <rect x="-15" y="24" width="30" height="40" rx="6" fill="#16181f" stroke="#3b4252" stroke-width="2"/><circle cx="-7" cy="31" r="3" fill="#2a2f3b"/>
      <ellipse cx="-19" cy="46" rx="9" ry="11" fill="#e8b48b"/><ellipse cx="19" cy="46" rx="9" ry="11" fill="#dda57d"/>
    </g>
  </g>
  <g id="bossBubble" transform="translate(52 -70)">
    <rect class="bb-sh" x="0" y="-19" width="150" height="46" rx="23" fill="rgba(0,0,0,.28)"/>
    <path d="M8 4 L-12 16 L22 12 Z" fill="#fff"/>
    <rect class="bb-bg" x="0" y="-23" width="150" height="46" rx="23" fill="#fff"/>
    <text id="bossBubbleTxt" x="18" y="7.5" font-size="21" font-weight="800" fill="#1b2230">嗯？</text>
  </g>
  </g>`;

  // 你面前的桌面：笔记本、笔、保温杯
  const MYDESK = `<g class="mydesk">
    <g transform="translate(430 870) rotate(-9)">
      <rect x="-126" y="-84" width="260" height="184" rx="10" fill="rgba(0,0,0,.35)"/>
      <rect x="-130" y="-92" width="260" height="184" rx="10" fill="#f3efe4"/>
      <g fill="#9aa3b2">${Array.from({ length: 11 }, (_, i) => `<circle cx="${-110 + i * 22}" cy="-92" r="5"/>`).join('')}</g>
      <path d="M-112 -52 H112 M-112 -22 H112 M-112 8 H112 M-112 38 H112 M-112 68 H112" stroke="#cfd8e6" stroke-width="2"/>
      <path d="M-100 -62 c10 -8 20 6 30 -2 s20 -6 30 2 M-100 -32 c14 -6 26 4 40 -1 M-100 -2 c12 -5 22 5 34 0 s16 -4 24 1" stroke="#33507e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <rect x="-104" y="24" width="96" height="11" rx="3" fill="#ffd96a" opacity=".75"/>
      <path d="M-100 56 c16 -6 30 4 46 -2" stroke="#c0392b" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    </g>
    <g transform="translate(620 900) rotate(24)"><rect x="-6" y="-92" width="12" height="160" rx="6" fill="#2f6fd6"/><rect x="-6" y="-92" width="12" height="34" rx="6" fill="#1d4fa3"/><path d="M-6 66 L0 90 L6 66 Z" fill="#cfd5df"/></g>
    <g transform="translate(1185 880)">
      <ellipse cx="0" cy="74" rx="62" ry="17" fill="rgba(0,0,0,.4)"/>
      <rect x="-46" y="-112" width="92" height="184" rx="22" fill="url(#gFlask)"/>
      <rect x="-49" y="-136" width="98" height="36" rx="12" fill="#30343e"/><rect x="-49" y="-136" width="98" height="8" rx="4" fill="#4a505d"/>
      <rect x="-31" y="-82" width="10" height="132" rx="5" fill="rgba(255,255,255,.2)"/>
    </g>
  </g>`;

  const SCENE = `
  <defs>
    <linearGradient id="gWall" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="420"><stop offset="0" stop-color="#303b5c"/><stop offset="1" stop-color="#1f2742"/></linearGradient>
    <linearGradient id="gFloor" gradientUnits="userSpaceOnUse" x1="0" y1="424" x2="0" y2="1100"><stop offset="0" stop-color="#1b2030"/><stop offset="1" stop-color="#0c0f17"/></linearGradient>
    <linearGradient id="gTable" gradientUnits="userSpaceOnUse" x1="0" y1="398" x2="0" y2="1150"><stop offset="0" stop-color="#86603f"/><stop offset=".4" stop-color="#5e412b"/><stop offset="1" stop-color="#2b1d13"/></linearGradient>
    <linearGradient id="gSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="gChair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3346"/><stop offset="1" stop-color="#151925"/></linearGradient>
    <linearGradient id="gLeather" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3a34"/><stop offset="1" stop-color="#1e1715"/></linearGradient>
    <linearGradient id="gLeatherB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43342e"/><stop offset="1" stop-color="#1a1311"/></linearGradient>
    <linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4d0" stop-opacity="0"/><stop offset="1" stop-color="#fff4d0" stop-opacity=".42"/></linearGradient>
    <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b5fa8"/><stop offset=".6" stop-color="#e0897a"/><stop offset="1" stop-color="#f7c07c"/></linearGradient>
    <linearGradient id="gRay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".2"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></linearGradient>
    <linearGradient id="gFlask" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6f7b8f"/><stop offset=".35" stop-color="#aab4c4"/><stop offset="1" stop-color="#4c5566"/></linearGradient>
    <linearGradient id="gGaze" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="760"><stop offset="0" stop-color="#ffd36b" stop-opacity=".5"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></linearGradient>
    <linearGradient id="gGazeRed" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="760"><stop offset="0" stop-color="#ff4a4a" stop-opacity=".6"/><stop offset="1" stop-color="#ff4a4a" stop-opacity="0"/></linearGradient>
    <radialGradient id="gLapGlow"><stop offset="0" stop-color="#a6dcff" stop-opacity=".34"/><stop offset=".55" stop-color="#a6dcff" stop-opacity=".1"/><stop offset="1" stop-color="#a6dcff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gPhoneFace"><stop offset="0" stop-color="#9fdcff" stop-opacity=".6"/><stop offset="1" stop-color="#9fdcff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gLamp"><stop offset="0" stop-color="#fff3d2" stop-opacity=".7"/><stop offset="1" stop-color="#fff3d2" stop-opacity="0"/></radialGradient>
    <radialGradient id="gScreenSpill" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fffbe8" stop-opacity=".22"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient>
    <radialGradient id="gTGlow"><stop offset="0" stop-color="#dcefff" stop-opacity=".9"/><stop offset=".45" stop-color="#a9d4ff" stop-opacity=".35"/><stop offset="1" stop-color="#a9d4ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gHole"><stop offset="0" stop-color="#555"/><stop offset=".6" stop-color="#9a9a9a"/><stop offset="1" stop-color="#fff"/></radialGradient>
    <mask id="mDark" maskUnits="userSpaceOnUse" x="-2000" y="-1200" width="5600" height="4200">
      <rect x="-2000" y="-1200" width="5600" height="4200" fill="#fff"/><ellipse cx="800" cy="140" rx="380" ry="240" fill="url(#gHole)"/></mask>
  </defs>

  <!-- 墙、天花板、地面 -->
  <rect x="-2000" y="-1200" width="5600" height="1630" fill="url(#gWall)"/>
  <g stroke="rgba(255,255,255,.035)" stroke-width="2">${Array.from({ length: 50 }, (_, i) => `<path d="M${-1950 + i * 110} -40 V410"/>`).join('')}</g>
  <rect x="-2000" y="300" width="5600" height="110" fill="rgba(0,0,0,.12)"/>
  <rect x="-2000" y="298" width="5600" height="4" fill="rgba(255,255,255,.05)"/>
  <rect x="-2000" y="-1200" width="5600" height="1200" fill="#151a2a"/>
  <rect x="-2000" y="-4" width="5600" height="6" fill="rgba(255,255,255,.05)"/>
  <g class="lamps">${[150, 470, 1130, 1450].map((x) => `<ellipse cx="${x}" cy="40" rx="220" ry="96" fill="url(#gLamp)"/><rect x="${x - 82}" y="-10" width="164" height="13" rx="6" fill="#fff6dc"/>`).join('')}</g>
  <rect x="-2000" y="410" width="5600" height="14" fill="#141826"/>
  <rect x="-2000" y="424" width="5600" height="2600" fill="url(#gFloor)"/>

  <!-- 白板 -->
  <g transform="translate(110 70)">
    <rect x="-8" y="-8" width="316" height="196" rx="8" fill="#9aa4b3"/><rect x="0" y="0" width="300" height="180" rx="4" fill="#eef1f5"/>
    <text x="22" y="40" font-size="22" fill="#2b5fb3" font-weight="700">loss ↓ ?</text>
    <path d="M24 150 C70 70 120 120 160 92 S240 60 280 70" stroke="#d6453d" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M24 60 V160 H285" stroke="#555" stroke-width="2.5" fill="none"/>
    <text x="150" y="42" font-size="17" fill="#3a7d44">TODO：改论文</text>
    <rect x="96" y="182" width="110" height="8" rx="3" fill="#7d8796"/>
  </g>
  <!-- 窗户与百叶窗 -->
  <g transform="translate(1150 46)">
    <rect x="-10" y="-10" width="300" height="290" rx="6" fill="#c3cad6"/><rect x="0" y="0" width="280" height="270" fill="url(#gSky)"/>
    <path d="M0 270 V200 H30 V170 H62 V210 H90 V150 H128 V190 H160 V160 H200 V215 H232 V180 H280 V270 Z" fill="#3b3a5c" opacity=".85"/>
    <g fill="#dfe4ec">${Array.from({ length: 14 }, (_, i) => `<rect x="0" y="${i * 19.5}" width="280" height="11" rx="2"/>`).join('')}</g>
    <rect class="blinds" x="0" y="0" width="280" height="270" fill="#cfd5de"/>
    <rect x="136" y="0" width="8" height="270" fill="#c3cad6"/>
  </g>
  <path class="rays" d="M1150 80 L1430 80 L1020 640 L700 640 Z" fill="url(#gRay)"/>
  <!-- 挂钟 -->
  <g transform="translate(1084 58)"><circle r="27" fill="#f4f4f0" stroke="#2a2f3a" stroke-width="5"/>
    <g stroke="#9aa1ad" stroke-width="2">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -21 V-18" transform="rotate(${i * 30})"/>`).join('')}</g>
    <path id="clkH" d="M0 3 V-12" stroke="#2a2f3a" stroke-width="3.5" stroke-linecap="round" transform="rotate(75)"/>
    <path id="clkM" d="M0 4 V-18" stroke="#2a2f3a" stroke-width="2.5" stroke-linecap="round" transform="rotate(180)"/>
    <circle r="3" fill="#d6453d"/></g>
  <!-- 绿植 -->
  <g transform="translate(64 300)">
    <path d="M0 0 C-30 -60 -60 -70 -70 -120 C-30 -100 -10 -60 0 0 Z" fill="#2f7a4f"/><path d="M0 0 C20 -70 60 -90 80 -140 C40 -110 10 -70 0 0 Z" fill="#3f9461"/>
    <path d="M0 0 C-5 -80 10 -120 0 -170 C25 -120 15 -60 0 0 Z" fill="#358656"/>
    <path d="M-36 0 L36 0 L28 110 L-28 110 Z" fill="#c4683d"/><rect x="-40" y="-6" width="80" height="14" rx="4" fill="#d4774a"/>
  </g>

  <!-- 投影幕布（PPT 内容是叠在上面的 HTML） -->
  <path class="beam" d="M788 -80 L812 -80 L1030 262 L570 262 Z" fill="url(#gBeam)"/>
  <rect x="572" y="4" width="456" height="254" rx="5" fill="#0f131c"/>
  <rect x="582" y="12" width="436" height="238" fill="#f6f6f2"/>

  <!-- 人物层 -->
  <g id="people">
    <g id="presenter" transform="translate(505 262)">
      <rect x="-22" y="76" width="19" height="86" rx="8" fill="#2b2f3a"/><rect x="3" y="76" width="19" height="86" rx="8" fill="#262a34"/>
      <ellipse cx="-13" cy="163" rx="15" ry="6" fill="#0e1016"/><ellipse cx="13" cy="163" rx="15" ry="6" fill="#0e1016"/>
      <path d="M-40 86 C-42 38 -28 13 0 11 C28 13 42 38 40 86 Z" fill="#4b8fbf"/><path d="M-40 86 C-42 46 -34 24 -18 16 C-26 38 -28 62 -26 86 Z" fill="#3c78a3"/>
      <path d="M30 26 C48 34 62 22 74 8" stroke="#4b8fbf" stroke-width="15" stroke-linecap="round" fill="none"/>
      <circle cx="76" cy="6" r="7.5" fill="#eebd93"/><rect x="78" y="-2" width="12" height="7" rx="2" fill="#222"/>
      <rect x="-9" y="-6" width="18" height="20" rx="6" fill="#d9a77d"/>
      <circle cx="0" cy="-20" r="23" fill="#eebd93"/>
      <path d="M-24 -22 C-26 -44 -10 -50 2 -50 C16 -50 26 -40 24 -24 C18 -34 4 -38 -10 -34 C-16 -32 -22 -28 -24 -22 Z" fill="#2a221c"/>
      <circle cx="5" cy="-19" r="2.6" fill="#1b1b1f"/><circle cx="15" cy="-19" r="2.6" fill="#1b1b1f"/>
      <path d="M4 -8 Q10 -5 15 -8" stroke="#8a4a3b" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </g>
    <g id="emptyChair" transform="translate(800 344)" style="display:none"><rect x="-84" y="-46" width="168" height="172" rx="32" fill="url(#gLeather)"/>
      <rect x="-70" y="-36" width="140" height="9" rx="4.5" fill="rgba(255,255,255,.08)"/></g>
    ${BOSS}
    <path id="table" d="M640 398 L960 398 L3300 2430 L-1700 2430 Z" fill="url(#gTable)"/>
    <g stroke="rgba(0,0,0,.09)" stroke-width="1.6">${Array.from({ length: 9 }, (_, i) => `<path d="M${652 + i * 37} 400 L${-260 + i * 265} 1300"/>`).join('')}</g>
    <path d="M640 398 L960 398 L1500 870 L100 870 Z" fill="url(#gSheen)"/>
    <path d="M640 398 L960 398 L964 404 L636 404 Z" fill="#8c6646"/>
    <ellipse cx="800" cy="430" rx="190" ry="34" fill="url(#gScreenSpill)"/>
    <g id="bossHands" transform="translate(800 344)">
      <path d="M-82 52 C-74 70 -62 78 -46 80" stroke="#2d3a57" stroke-width="22" fill="none" stroke-linecap="round"/>
      <path d="M82 52 C74 70 62 78 46 80" stroke="#283451" stroke-width="22" fill="none" stroke-linecap="round"/>
      <ellipse cx="-34" cy="80" rx="17" ry="10" fill="#e8b48b"/><ellipse cx="34" cy="80" rx="17" ry="10" fill="#dda57d"/>
    </g>
    <g transform="translate(722 432)"><rect x="-34" y="-8" width="68" height="16" rx="2" fill="#f2efe6" transform="skewX(-12)"/><rect x="-34" y="-8" width="3" height="16" fill="#c0392b" transform="skewX(-12)"/></g>
    ${cup(892, 438, 0.9)}
    ${laptop(688, 446, 0.55)}${laptop(912, 446, 0.55)}
    ${student('s1', 612, 456, 0.62, { shirt: '#6f5aa8', shade: '#5a4890', hair: '#241d18' })}
    ${student('s3', 988, 456, 0.62, { shirt: '#3f8f7a', shade: '#337664', hair: '#3a2a1f' }, true)}
    ${bottle(560, 522, 1)}${bottle(1050, 522, 1)}
    ${laptop(505, 530, 0.95)}${laptop(1095, 530, 0.95)}
    ${student('s2', 320, 568, 1.06, { shirt: '#c48b3c', shade: '#a87430', hair: '#1f1a17' })}
    ${student('s4', 1280, 568, 1.06, { shirt: '#b5534a', shade: '#99443c', hair: '#231c18', tag: '同门' }, true)}
    ${MYDESK}
  </g>

  <!-- 关灯后的暗场（幕布附近被照亮一些） -->
  <rect id="roomDark" x="-2000" y="-1200" width="5600" height="4200" fill="#04060f" mask="url(#mDark)"/>
  <!-- 黑暗里笔记本电脑的屏幕光 -->
  <g class="glows">
    <ellipse cx="660" cy="436" rx="46" ry="28" fill="url(#gLapGlow)"/><ellipse cx="940" cy="436" rx="46" ry="28" fill="url(#gLapGlow)"/>
    <ellipse cx="458" cy="516" rx="78" ry="48" fill="url(#gLapGlow)"/><ellipse cx="1142" cy="516" rx="78" ry="48" fill="url(#gLapGlow)"/>
  </g>
  <!-- 你的手机照亮桌面 -->
  <ellipse id="tglow" cx="800" cy="980" rx="600" ry="300" fill="url(#gTGlow)"/>
  <!-- 老板的视线 -->
  <g transform="translate(800 322)"><g id="gaze">
    <path class="gz" d="M0 0 L-330 820 L330 820 Z"/><path class="gz" d="M0 0 L-160 820 L160 820 Z"/>
  </g></g>`;

  const game = document.getElementById('game');
  const hud = document.getElementById('hud');
  const svg = document.getElementById('scene');
  const slide = document.getElementById('slide');
  svg.innerHTML = SCENE;

  /* ---------- 布局：viewBox、手机尺寸、PPT 位置 ----------
     横屏：会议室占上方约 62% 高度，手机从老板下巴往下；
     竖屏：顶部留给 HUD，会议室按宽度铺开，手机顶到老板鼻子下方，两侧放窄按钮栏 */
  let view = { x0: 0, x1: 1600, y0: 0, y1: 640, s: 1, T: 0 };
  function layout() {
    const W = game.clientWidth || window.innerWidth, H = game.clientHeight || window.innerHeight;
    const portrait = W / H < 0.8;
    game.classList.toggle('portrait', portrait);
    let s, T = 0, ph, sideW = 0;
    if (portrait) {
      T = Math.ceil(hud.getBoundingClientRect().bottom - game.getBoundingClientRect().top) + 4;
      s = W / 720;
      sideW = G.clamp(W * 0.16, 54, 78);
      const byW = (W - 2 * sideW - 2 * 6 - 8) / 0.49;
      const byH = H - (T + 358 * s) - 8;
      ph = Math.min(720, byW, byH);
      if (byH < byW) sideW = G.clamp((W - ph * 0.49 - 20) / 2, 54, 92);
    } else {
      s = (0.62 * H) / 640;
      if (W / s < 900) s = W / 900;
      ph = Math.min(720, (H - 384 * s) / 0.98);
    }
    ph = Math.max(240, ph);
    const vw = W / s, vh = H / s, x0 = 800 - vw / 2, y0 = -T / s;
    svg.setAttribute('viewBox', x0.toFixed(1) + ' ' + y0.toFixed(1) + ' ' + vw.toFixed(1) + ' ' + vh.toFixed(1));
    view = { x0, x1: x0 + vw, y0, y1: y0 + vh, s, T };
    game.style.setProperty('--ph', Math.round(ph) + 'px');
    game.style.setProperty('--sideW', Math.round(sideW) + 'px');
    game.style.setProperty('--sy', T.toFixed(1));
    game.style.setProperty('--ss', s.toFixed(4));
    slide.style.left = ((582 - x0) * s).toFixed(1) + 'px';
    slide.style.top = (T + 12 * s).toFixed(1) + 'px';
    slide.style.width = (436 * s).toFixed(1) + 'px';
    slide.style.height = (238 * s).toFixed(1) + 'px';
    slide.style.fontSize = (16 * s).toFixed(2) + 'px';
  }
  let rafId = 0;
  const later = () => { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(layout); };
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(later);
    ro.observe(game);
    ro.observe(hud);
  }
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', () => setTimeout(layout, 250));
  layout();

  const clkH = svg.querySelector('#clkH'), clkM = svg.querySelector('#clkM');
  G.scene = {
    layout,
    view: () => view,
    // 挂钟跟着会议时间走（参数：从 0 点开始的分钟数）
    setClock(min) {
      clkM.setAttribute('transform', 'rotate(' + (min % 60) * 6 + ')');
      clkH.setAttribute('transform', 'rotate(' + (((min / 60) % 12) * 30).toFixed(1) + ')');
    },
  };
})();
