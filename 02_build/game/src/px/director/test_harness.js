/* director_test.html 시험 틀: 시작 화면 → Director.play → 끝나면 '다시 보기'.
 * #auto 바로 재생 · #scene=<id> · #adult · #mute · #rec(녹화: 시간을 멈추고 DIR_TEST.step 으로만 진행, 입력 대기 줄은 자동으로 넘김) */
(function () {
  'use strict';
  const P = window.PX, D = window.Director;
  const h = location.hash;
  const SEQ = /[#&]peaksa\b/.test(h) ? 'PEAKS_ADULT' : /[#&]peaks\b/.test(h) ? 'PEAKS_KID' : /[#&]sides\b/.test(h) ? 'SIDES' : /[#&]depthba\b/.test(h) ? 'DEPTHBA' : /[#&]depthba\b/.test(h) ? 'DEPTHBA' : /[#&]depthb\b/.test(h) ? 'DEPTHB' : /[#&]end\b/.test(h) ? 'END' : /[#&]adultrest\b/.test(h) ? 'ADULT_REST' : /prologue/.test(h) ? 'PROLOGUE' : /ch1/.test(h) ? 'CH1' : /b12/.test(h) ? 'B12' : /b23/.test(h) ? 'B23' : /b34/.test(h) ? 'B34' : /b45/.test(h) ? 'B45' : /opens/.test(h) ? 'OPENS' : /adultch/.test(h) ? 'ADULT_CH' : /allkid/.test(h) ? 'ALL' : /adult/.test(h) && /pro/.test(h) ? 'PROLOGUE_ADULT' : null;
  const PRO = !!SEQ;
  const sceneId = (h.match(/scene=([\w.]+)/) || [])[1] || (PRO ? null : (h.match(/#(cut\d)\b/) ? 'dir.' + h.match(/#(cut\d)\b/)[1] : 'dir.shop_enter'));
  const ctx = { mode: /adult/.test(h) ? 'adult' : 'kid', nick: decodeURIComponent((h.match(/nick=([^&]+)/) || [])[1] || '지우'), vars: {} };
  const w11 = (h.match(/w11=([ABC])/) || [])[1]; if (w11) ctx.vars['w1-1'] = w11;
  const REC = /rec/.test(h); D.mute = /mute/.test(h) || REC;
  if (REC || /autotap/.test(h)) { D.autoInput = true; D.autoChoice = ((h.match(/choice=([\w,]+)/) || [])[1] || 'go').split(','); }
  let phase = 'title', result = null;
  function titleDraw() {
    const c = P.ctx; c.fillStyle = '#0B0A12'; c.fillRect(0, 0, P.Wd, P.Hd);
    const t = P.t, u = P.u; const L1 = phase === 'title' ? ({ PROLOGUE: '프롤로그(어린이판)', CH1: 'cut.1 + 1장 열기', B12: '1→2 현실', B23: '2→3 현실 + cut.3', B34: '3→4 현실 + cut.4', B45: '4→5 현실 + cut.5', OPENS: '2·3·4장 열기', END: 'cut.6 + 현실 엔딩', ADULT_REST: '어른판 3→4·4→5·장 열기', ADULT_CH: '어른판 1장 시작·1→2·2→3', SIDES: '인물 시점 장면 7개', PEAKS_KID: '갈등 고조 장치(어린이)', PEAKS_ADULT: '갈등 고조 장치(어른)', DEPTHB: '반응 보강 갈등 장면', ALL: '어린이판 전체', PROLOGUE_ADULT: '프롤로그(어른판)' }[SEQ] || '오래뜰에 들어가기') : '장면 끝', L2 = phase === 'title' ? '눌러서 시작' : '눌러서 다시 보기';
    const w1 = P.measure(L1, true) * t, w2 = P.measure(L2) * t; const cy = Math.round(P.Hd / 2);
    P.text(c, L1, Math.round((P.Wd - w1) / 2), cy - 20 * t, t, '#F7C77E', true);
    if (Math.floor(P.now / 500) % 2 === 0) P.text(c, L2, Math.round((P.Wd - w2) / 2), cy + 2 * t, t, '#C3CEDF');
    const hint = '길게 누르면 건너뛰기 · 한 번 누르면 다음'; const w3 = P.measure(hint) * Math.max(2, t - 1);
    P.text(c, hint, Math.round((P.Wd - w3) / 2), cy + 24 * t, Math.max(2, t - 1), '#4A5A8A');
    if (result) { const r = (result.skipped ? '(건너뜀) ' : '') + '다음: ' + result.next + ' · 고른 값 ' + JSON.stringify(result.vars || {}); const w4 = P.measure(r) * Math.max(2, t - 1); P.text(c, r, Math.round((P.Wd - w4) / 2), cy + 40 * t, Math.max(2, t - 1), '#8E7FB0'); }
  }
  async function go() {
    if (phase === 'play') return; phase = 'play';
    try { if (window.MDG_AUDIO) window.MDG_AUDIO.unlock(); } catch (e) { }
    D.snd.unlock();
    if (PRO) { // 프롤로그 전체를 이어서(고른 값 ctx.vars 가 다음 장면으로 넘어감)
      if (!D.ALL) D.ALL = (D.PROLOGUE || []).concat(D.CH1 || [], D.B12 || [], D.B23 || [], D.B34 || [], D.B45 || []);
      const br = (h.match(/br=(\w+)/) || [])[1] || 'star'; if (SEQ === 'END') D.END = ['dir.cut6', 'dir.end_1', 'dir.end_2', 'dir.end_3', 'dir.end_4_' + br];
      const full = D[SEQ] || []; const list = sceneId ? full.slice(Math.max(0, full.indexOf(sceneId))) : full;
      for (const id of list) { window.DIR_TEST.scene = id; result = await D.play(id, ctx); }
    } else result = await D.play(sceneId, ctx);
    window.DIR_TEST.result = result; window.DIR_TEST.ended = true;
    phase = 'end'; P.draw = titleDraw; P.onTap = go; P.onKey = k => { if (k === 'Enter') go(); };
  }
  window.DIR_TEST = { go, ended: false, phase: () => phase, scaleCheck: () => D.scaleCheck(sceneId && ctx.mode === 'adult' && D.scenes[sceneId + '@adult'] ? sceneId + '@adult' : sceneId) };
  // 녹화용: 입력 대기 줄은 다 나온 뒤 1.4초면 자동으로 넘김
  D.onUpdate = S => {
    if (!REC && !/autotap/.test(h)) return;
    if (S.dlg && S.dlg.res && S.dlg.doneT != null && P.now - S.dlg.doneT > 1400) D.tap();
    const b = S.bubbles.find(x => x.res && x.doneT != null && P.now - x.doneT > 1400); if (b && !S.dlg) D.tap();
    if (S.choice && P.now - S.choice.t0 > 1800) { const i = Math.max(0, S.choice.items.findIndex(it => D.autoChoice.indexOf(it.value) >= 0)); if (S.choice.sel !== i && P.now - S.choice.t0 < 2400) S.choice.sel = i; else if (P.now - S.choice.t0 > 2600) D.pick(i); }
  };
  P.resize(); P.update = null;
  P.draw = titleDraw; P.onTap = go; P.onKey = k => { if (k === 'Enter') go(); };
  Promise.all([P.glyphsReady(), D.ready()]).then(() => {
    if (REC) { P.frozen = true; P.draw(); }
    P.start();
    if (/auto|rec/.test(h)) go();
    window.DIR_TEST.ready = true;
  });
  // 녹화: ms 만큼 고정 60Hz 로 진행하고 그림
  window.DIR_TEST.step = async ms => { await P.stepTime(ms); };
})();
