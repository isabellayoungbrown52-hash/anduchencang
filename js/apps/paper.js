/* =====================================================
   论文.pdf：老板键（B）一键切过来的保命 App，不加摸鱼值
   老板走到身后时看到你在看论文，反而会夸你
   ===================================================== */
(function () {
  'use strict';
  const G = window.G;
  const bars = (hs) => '<div class="pp-fig">' + hs.map((h, i) => '<i style="height:' + h + '%" class="b' + (i % 3) + '"></i>').join('') + '</div>';

  G.phone.register({
    id: 'paper', cls: 'paper', name: '论文.pdf', verb: '看论文', icon: '📄', light: true,
    tip: '老板键（B）一键切到这里，再按一次切回去。老板走到你身后时看到的是论文，还会夸你；但看论文不加摸鱼值',
    tipTouch: '右边的「老板键」一键切到这里，再点一次切回去。老板走到你身后时看到的是论文，还会夸你；但看论文不加摸鱼值',
    reset() {},
    lum() { return G.S.darkMode ? 0.2 : 0.95; },
    mount(r) {
      r.innerHTML =
        '<div class="pp-bar"><button class="pp-back" aria-label="返回"><svg class="ic"><use href="#i-back"/></svg></button><span class="pp-name">基于屏幕反光的组会注意力检测.pdf</span><span class="pp-pg">3 / 14</span></div>' +
        '<div class="pp-doc">' +
        '<div class="pp-page">' +
        '<div class="pp-run">课题组内部预印本 · 请勿外传</div>' +
        '<h3>基于屏幕反光的组会注意力检测方法研究</h3>' +
        '<div class="au">课题组 · 第一作者 · 通讯作者</div>' +
        '<h4>摘要</h4>' +
        '<p>组会是研究生培养的重要环节，但参会者低头使用手机的现象普遍存在。本文提出一种基于面部反光亮度的检测方法，' +
        '通过估计屏幕亮度、画面明亮度与环境光照三者的乘积，判断参会者是否在使用手机。</p>' +
        '<p>实验表明，在关灯播放视频的场景下检测准确率最高；当被试将屏幕亮度调到 20% 以下并开启深色模式时，检测准确率显著下降。</p>' +
        bars([35, 62, 48, 80, 55]) +
        '<p class="cap">图 1　不同光照条件下的检测准确率。左起依次为开灯、关前排灯、全暗、全暗 + 深色模式、全暗 + 低亮度。</p>' +
        '</div>' +
        '<div class="pp-page">' +
        '<h4>1　引言</h4>' +
        '<p>已有工作大多依赖摄像头识别低头动作，但低头记笔记与低头看手机难以区分。我们观察到，手机屏幕在面部形成的反光是更可靠的信号，' +
        '尤其是白底页面与礼物特效等高亮画面。</p>' +
        '<h4>2　相关工作</h4>' +
        '<p>注意力估计、视线追踪与环境光建模等方向已有大量研究。与之不同，本文关注组会这一特定场景，并考虑声音外放带来的额外线索。</p>' +
        bars([70, 30, 55, 42, 66]) +
        '<p class="cap">图 2　外放事件发生后，主持人视线转向声源的概率随时间的变化。</p>' +
        '</div>' +
        '<div class="pp-page">' +
        '<h4>3　方法</h4>' +
        '<p>我们将暴露度定义为屏幕亮度、画面明亮度与环境光系数的乘积，并与主持人的注意力加权累积，得到「怀疑值」。' +
        '当怀疑值超过阈值时，主持人会发起点名提问。</p>' +
        '<p>（以下内容待补充）</p>' +
        '</div>' +
        '</div>';
      const doc = r.querySelector('.pp-doc'), pgEl = r.querySelector('.pp-pg');
      const pages = Array.from(r.querySelectorAll('.pp-page'));
      r.querySelector('.pp-back').addEventListener('click', () => { if (G.phone.isVisible()) G.phone.bossKey(); });
      doc.addEventListener('scroll', () => {
        const mid = doc.scrollTop + doc.clientHeight * 0.35;
        let idx = 0;
        for (let i = 0; i < pages.length; i++) if (pages[i].offsetTop <= mid) idx = i;
        pgEl.textContent = (3 + idx) + ' / 14';
      }, { passive: true });
    },
    unmount() {},
    update() {},
  });
})();
