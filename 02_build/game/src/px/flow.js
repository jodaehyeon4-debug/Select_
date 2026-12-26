/* 선택: 마음이 머무는 갈래 v4 — 흐름(액자 구조):
 *   타이틀 → 설정 → [현실 장면 묶음 ch1.pre] → 줌인 전환 → 「오래뜰 5호선」 1장 열기(open.ch1)
 *   → 9문항(옆모습 갈림길 7: sit → 카드 → 고르기 → scene → ride, c1-3 뒤 beat / 대합실 2) → 간이역(cb → rewind 회색 재생 → station)
 *   → 물러남 전환 → [현실 장면 묶음 ch1.post] → 장 기록(장 코드) → 1장 끝
 * 이야기 글은 모두 대본 text/ch1_v4.json(window.SCRIPT_V4). 엔진(core.js) 기록·저장 형식·장 코드는 그대로.
 * 화면 안내 문구는 strings.js(PX_STR) 한 곳에서만 가져온다. */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL, E = window.MDG_CORE, STR = window.PX_STR, SV = P.SV;
  const G = window.MDG_PX = { D: null, rec: null, state: 'boot', tts: { ok: false, on: false, voice: null }, storageOK: true, timeOverride: null, idx: -1 };
  // v5.3 제작자 결정: 주인공 이름 = 고정 가상 이름(별명 입력 없음). 대본 {별명}·해설 '주인공'·연출 장면(D.nickify) 모두 이 한 값을 씀
  G.HERO_NAME = window.MDG_HERO_NAME = '지우';

  function loadData() {
    let raw = null; try { raw = JSON.parse(document.getElementById('game-data').textContent); } catch (e) { raw = window.MDG_DUMMY; }
    G.D = E.normalizeData(raw);
    applyScript();
  }
  // ───────── 대본(v4) ─────────
  const SCRIPT = window.SCRIPT_V4 || { kid: {}, adult: {}, real: {} };
  const SC = () => SCRIPT[(G.rec && G.rec.mode) || 'kid'] || {};
  const scr = key => SC()[key] || null;
  /** 데이터 선택지 이름을 대본 카드 제목으로(도감·논쟁판·장 기록에도 같은 이름), 결과 줄은 cardLines */
  function applyScript() {
    ['kid', 'adult'].forEach(mode => { const S = SCRIPT[mode] || {};
      Object.keys(G.D.items || {}).forEach(id => { const v = E.variant(G.D, id, mode); if (!v) return;
        (v.choices || []).forEach(c => { const cd = S['card.' + id + '.' + c.key]; if (cd && cd[0]) { c.dataLabel = c.dataLabel || c.label; c.label = cd[0].title; c.cardLines = cd[0].lines; } });
        const sit = S['sit.' + id]; if (sit) { const a = sit.find(e => e.ask); v.scriptAsk = a ? a.ask : ''; }
      }); });
  }
  /** 대본 키 → 대화창 쪽(쪽 항목만) */
  const scriptPages = (entries) => P.REAL.pages((entries || []).filter(e => e && e.lines), { nick: G.rec.nick });
  async function sayKey(key) { const e = scr(key); if (!e) return false; const pg = scriptPages(e); if (!pg.length) return false; await P.say('', { pages: pg }); return true; }
  /** 현실 장면 묶음: [{id, bg, props, actors?, cond?, pages}] 중 cond 가 맞는 것만 차례로.
   *  cond: {item, pick} (pick 은 문자 하나 또는 배열) · {all:[...]} · {any:[...]} · {not:{...}} */
  let condOK = function (cd) {
    if (!cd) return true;
    if (cd.all) return cd.all.every(condOK); if (cd.any) return cd.any.some(condOK); if (cd.not) return !condOK(cd.not);
    if (cd.item) { const k = G.rec.choices[cd.item]; return Array.isArray(cd.pick) ? cd.pick.indexOf(k) >= 0 : k === cd.pick; }
    return true;
  };
  G.condOK = condOK;
  /** v5: 현실 장면에 나올 사람 = 주인공 + 그 장면에서 말하는 사람(재민·서윤·엄마·가게 주인), 없으면 배경 기본값 */
  function actorsOf(sc) {
    const seen = ['me'];
    (sc.pages || []).forEach(e => { [e.speaker].concat(e.who || []).forEach(w => { const k = P.spkKey(w); if (k && k !== 'no' && k !== 'soeun' && seen.indexOf(k) < 0 && !/메시지/.test(w)) seen.push(k); }); });
    if (seen.length > 1) return seen.slice(0, 3);
    const d = P.REAL.ACTORS; const key = sc.bg; return (d && (d[P.REAL.keyOf(key)] || d[key])) || null;
  }
  async function screenRealSeq(name) {
    const seq = (((SCRIPT.real || {})[G.rec.mode] || {})[name] || []).filter(sc => condOK(sc.cond));
    const RL = P.REAL; RL.mode = G.rec.mode;
    G.state = 'real'; G.realSeq = name; hud.show = false; AU.play('calm'); RL.frameOn = false; P.gray = 0;
    for (let i = 0; i < seq.length; i++) {
      const sc = seq[i];
      if (sc.cut) { await playCut(sc.cut); if (P.REAL.trans || G.cutHandoff) break; continue; } // 컷신(cut.N). handoff 'game' 이면 묶음을 끝내고 게임으로
      const changeBg = RL.bg && RL.bg !== sc.bg;
      if (changeBg) await P.fadeTo(1, P.reduced ? 1 : 300, 'dither', '#3A2E2A');
      RL.bg = sc.bg; RL.props = sc.props || []; RL.actors = sc.actors || actorsOf(sc); G.realScene = sc.id;
      setScr(RL.screen);
      if (changeBg || P.fade) await P.fadeTo(0, P.reduced ? 1 : 300, 'dither', '#3A2E2A');
      const pg = scriptPages(sc.pages);
      if (pg.length) await P.say('', { pages: pg });
    }
  }
  /** 컷신 재생(cut.js). 대본에 'cut.N' 키(대사 쪽)가 있으면 그 글이 컷 대사를 덮어씀 */
  async function playCut(id) {
    const D = (window.CUTS || {})[id]; if (!D) return;
    const prevState = G.state; G.state = 'cut'; G.cutId = id; P.dlg = null; P.menu = null; hud.show = false;
    const sl = (scr(id) || []).filter(e => e.lines).map(e => ({ text: e.lines.join(' '), who: e.speaker || null }));
    const r = await P.CUT.play(id, { nick: G.rec ? G.rec.nick : '', mode: G.rec ? G.rec.mode : 'kid', lines: sl.length ? sl : null, onScreen: sc => { G.scr = sc; } });
    G.cutHandoff = D.handoff === 'game'; G.lastCut = { id, skipped: r.skipped }; G.state = prevState;
    return r;
  }
  G.playCut = playCut;
  /** 현실 → 게임: 기기 화면으로 줌인(지금은 자리그림 줌인). 뒤에 '현실 인물 → 게임 인물 그림 바꾸기'를 넣을 자리: G.onEnterGame */
  async function enterGame(setupGame) {
    setupGame(); AU.sfx('confirm');
    await P.REAL.zoom('in', 700);
    if (G.onEnterGame) await G.onEnterGame();
  }
  /** 게임 → 현실: 테두리가 기기 크기로 물러남 → 현실 장면 */
  async function leaveGame(name) {
    const RL = P.REAL; const seq = (((SCRIPT.real || {})[G.rec.mode] || {})[name] || []).filter(sc => condOK(sc.cond));
    if (seq[0]) { RL.bg = seq[0].bg; RL.props = seq[0].props || []; RL.actors = seq[0].actors || actorsOf(seq[0]); }
    RL.mode = G.rec.mode; P.gray = 0; AU.sfx('cursor');
    await RL.zoom('out', 700);
    RL.frameOn = false; setScr(RL.screen);
  }
  /** 화면 문구: 데이터 texts 의 ui.{키}.{모드} → ui.{키} → strings.js */
  const T = (k, vars) => { const m = G.rec ? G.rec.mode : 'kid'; const d = (G.D && G.D.texts) || {}; const v = d['ui.' + k + '.' + m] || d['ui.' + k]; return v ? E.fill(v, vars || {}) : STR.get(k, vars); };
  function TX(keys, fallback, vars, extra) {
    const ctx = E.makeCtx(G.D, G.rec, extra);
    const r = E.pickText(G.D, keys[0].split('.')[0], ctx, keys, fallback);
    return E.fill(r.text, Object.assign({ nick: G.rec.nick }, vars || {}));
  }
  function composeX(spec, extra, vars) { return E.compose(G.D, spec, E.makeCtx(G.D, G.rec, extra), Object.assign({ nick: G.rec.nick }, vars || {})); }
  const tokName = id => { const t = id && G.D.tokens[id]; return t ? (t[G.rec.mode] || t.kid || '') : ''; };
  const Store = {
    read() { try { const s = localStorage.getItem('mdg_v1'); return s ? JSON.parse(s) : { slots: {}, settings: {} }; } catch (e) { G.storageOK = false; return { slots: {}, settings: {} }; } },
    save(rec) { try { const o = this.read(); o.slots = o.slots || {}; rec.updated = Date.now(); o.slots[rec.nick] = rec; localStorage.setItem('mdg_v1', JSON.stringify(o)); } catch (e) { G.storageOK = false; } },
  };
  // ───────── 소리 훅: window.MDG_AUDIO {play(trackId), stop(), sfx(name), setVolume, mute} (다른 작업에서 들어옴)
  // 첫 사용자 입력 전에는 시작하지 않음(브라우저 정책). 설정의 음악·효과음 켜고 끄기는 이 기기에 저장.
  const AU = (() => {
    let started = false, want = null; const prefs = { music: true, sfx: true, vol: 0.8 };
    try { const s0 = Store.read().settings || {}; if (s0.music === false) prefs.music = false; if (s0.sfx === false) prefs.sfx = false; if (typeof s0.vol === 'number') prefs.vol = s0.vol; } catch (e) { /* 무시 */ }
    const A = () => window.MDG_AUDIO;
    const call = (fn, ...a) => { const x = A(); if (x && typeof x[fn] === 'function') { try { x[fn](...a); } catch (e) { /* 소리 실패는 조용히 */ } } };
    const apply = () => call('setVolume', { music: prefs.music ? prefs.vol : 0, sfx: prefs.sfx ? prefs.vol : 0 });
    const save = () => { try { const o = Store.read(); o.settings = Object.assign(o.settings || {}, { music: prefs.music, sfx: prefs.sfx, vol: prefs.vol }); localStorage.setItem('mdg_v1', JSON.stringify(o)); } catch (e) { /* 무시 */ } };
    return {
      prefs, get started() { return started; }, get want() { return want; },
      gesture() { if (started) return; started = true; call('unlock'); apply(); if (want) call('play', want === 'tension' ? 'field_ch1' : want); if (want === 'tension') call('tension', true); },
      play(id) { // 'tension' = field_ch1 위의 긴장 층(같은 곡)
        if (id === want) return; const prev = want; want = id; if (!started) return;
        if (id === 'tension') { if (prev !== 'field_ch1') call('play', 'field_ch1'); call('tension', true); return; }
        if (prev === 'tension') call('tension', false);
        if (!(prev === 'tension' && id === 'field_ch1')) call('play', id);
      },
      stop() { call('stop'); },
      reset() { if (want === 'tension') call('tension', false); want = null; }, // 연출 장면이 음악을 직접 바꾼 뒤: 다음 play 가 늘 새로 틀게
      sfx(n) { if (started && prefs.sfx) call('sfx', n); },
      setMusic(on) { prefs.music = on; save(); apply(); },
      setSfx(on) { prefs.sfx = on; save(); apply(); },
      setVol(v) { prefs.vol = v; save(); apply(); },
    };
  })();
  window.MDG_PX_AUDIO = AU; G.T = T; G.Store = Store;
  P.onGesture = () => AU.gesture(); P.sfx = n => AU.sfx(n);
  // 설정(톱니): 음악·효과음 켜고 끄기. 열려 있는 동안 고르는 시간은 멈춤
  // 입력을 기다리는 때(대화·선택지·도감)에만 열림 — 연출 중에는 톱니를 숨김
  const canSettings = () => !G.inSettings && !(P.menu && P.menu.locked) && (P.dlg || P.menu || G.dex) && ['move', 'transit', 'arrive', 'boot'].indexOf(G.state) < 0;
  async function openSettings() {
    if (!canSettings()) return; G.inSettings = true;
    const keep = { menu: P.menu, dlg: P.dlg, focus: P.focusId }; P.menu = null; P.dlg = null; P.focusId = null;
    for (;;) {
      const VOLS = [[0.4, T('set.v0')], [0.8, T('set.v1')], [1, T('set.v2')]]; const vi = VOLS.findIndex(v => v[0] === AU.prefs.vol);
      const tutOk = !!(P.TUT && G.rec && G.ch && P.TUT.has(G.ch) && !P.TUT.on && P.REAL.frameOn); // 17절: 게임 속(장 안)에서만 '조작 안내 다시 보기'
      const logOk = P.BOOK.log.length > 0 && !(keep.menu && keep.menu.layout === 'cards'); // 고르는 동안에는 없음(생각할 시간을 늘리는 길이 되지 않게)
      const its = [{ label: T('set.music'), sub: AU.prefs.music ? T('set.on') : T('set.off') }, { label: T('set.sfx'), sub: AU.prefs.sfx ? T('set.on') : T('set.off') }, { label: T('set.vol'), sub: (VOLS[vi] || VOLS[1])[1] }].concat(tutOk ? [{ label: P.TUT.text(G.rec.mode, 'settings') }] : []).concat(logOk ? [{ label: T('set.log') }] : []).concat([{ label: T('set.close') }]);
      const i = await P.choose(its, { layout: 'center', back: its.length - 1, sel: Math.min(G.setSel || 0, its.length - 1) });
      G.setSel = i;
      if (i === 0) AU.setMusic(!AU.prefs.music); else if (i === 1) AU.setSfx(!AU.prefs.sfx); else if (i === 2) { AU.setVol(VOLS[((vi < 0 ? 1 : vi) + 1) % 3][0]); AU.sfx('cursor'); } else if (tutOk && i === 3) { await showTutorial(G.ch, true); } else if (logOk && i === its.length - 2) await P.BOOK.backlog(); else break;
    }
    G.setSel = 0;
    P.menu = keep.menu; if (P.menu) { P.menu.locked = false; P.menu.picked = null; P.menu.armed = -1; P.a11yChoices(P.menu.items); } P.dlg = P.dlg || keep.dlg; P.focusId = keep.focus; G.inSettings = false;
  }
  P.drawTop = c => { // 오른쪽 위 톱니(어느 화면에서나 터치)
    if (G.topUi) { G.topUi(c); return; } // 덮어 여는 화면(book.js: 결과 책자·도감·지난 대사)
    if (G.state === 'boot') return;
    const u = P.u, s = P.s, t = P.t; const k = Math.max(u, Math.ceil(t * 0.75)); const sz = 7 * k + 8 * u; G.gearW = sz + 4 * u;
    if (!canSettings() && !G.inSettings) return;
    const x = P.ox + P.W * s - 2 * s - sz, y = P.oy + 2 * s;
    P.rr(c, x, y, sz, sz, C.n2, u); P.rect(c, x + u, y + u, sz - 2 * u, sz - 2 * u, G.inSettings ? C.l1 : C.n3);
    P.icon(c, 'gear', x + 4 * u, y + 4 * u, k, C.l3, C.n2);
    P.hit(x, y, sz, sz, () => openSettings(), 'gear');
    G.gearW = sz + 4 * u;
  };
  function timeLimit(n) {
    if (G.timeOverride) return G.timeOverride;
    const ch = E.chapterOf(G.D, n) || {}; const base = (ch.timeBase && ch.timeBase[G.rec.mode]) || G.D.config.timeBase[G.rec.mode];
    return base * (G.rec.speed === 'slow' ? G.D.config.slowFactor : 1);
  }
  // 읽어 주기(ko 음성이 있을 때만)
  function initTTS() { try { const vs = speechSynthesis.getVoices(); const v = vs.find(x => /^ko/i.test(x.lang)); if (v) { G.tts.ok = true; G.tts.voice = v; } } catch (e) { /* 없음 */ } }
  let speaking = false;
  P.ttsBusy = () => speaking;
  P.onPage = pg => { if (!G.tts.on || !G.tts.ok) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(pg.text); u.voice = G.tts.voice; u.lang = 'ko-KR'; speaking = true; u.onend = u.onerror = () => { speaking = false; }; setTimeout(() => { speaking = false; }, 1500 + pg.text.length * 220); speechSynthesis.speak(u); } catch (e) { speaking = false; } };


  // ───────── 입력 연결 ─────────
  P.onTap = () => { if (G.topUi) return; if (P.CUT.cur && P.onCutTap) { P.onCutTap(); return; } if (P.menu) { if (P.menu.layout === 'cards' && !P.menu.locked && P.menu.sel < 0) P.menu.hint = { kind: 'tap', t0: P.now }; return; } if (P.dlg) { P.dlgAdvance(); return; } if (G.scr && G.scr.tap) G.scr.tap(); };
  P.onKey = k => {
    if (G.topKey) { G.topKey(k); return; }
    if (P.CUT.cur && P.onCutTap) { if (k === 'Enter' || k === 'Escape') P.onCutTap(); return; } // 컷신: 두 번 누르면 건너뜀
    const m = P.menu;
    if (k === 'Settings' || (k === 'Escape' && !(m && m.back != null) && !G.dex && !G.inSettings)) { openSettings(); return; }
    if (m && !m.locked) { // 방향키·Tab은 커서만, Enter(Space·Z)로 확정, Esc(X)는 뒤로. 위아래 칸(선로)은 ↑↓, ←→도 됨
      const n = m.items.length; const step = d => { m.armed = -1; m.keyMoved = true; if (m.sel < 0) { let i0 = d < 0 ? n - 1 : 0; while (m.items[i0] && m.items[i0].disabled && i0 >= 0 && i0 < n) i0 += d < 0 ? -1 : 1; m.sel = Math.max(0, Math.min(n - 1, i0)); P.a11yFocus(m.sel); AU.sfx('cursor'); return; } let i = m.sel; for (let j = 0; j < n; j++) { i = (i + d + n) % n; if (!m.items[i].disabled) break; } m.sel = i; P.a11yFocus(i); AU.sfx('cursor'); };
      if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ShiftTab') step(-1);
      else if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'Tab') step(1);
      else if (k === 'Enter') { if (m.sel >= 0) P.menuPick(m.sel); else if (m.layout === 'cards') m.hint = { kind: 'key', t0: P.now }; } // 카드를 안 고른 채 Enter: 조작 안내를 잠깐
      else if (k === 'Escape' && m.back != null) P.menuPick(m.back);
      return;
    }
    if (P.dlg) { if (k === 'Enter') P.dlgAdvance(); return; }
    if (G.scr && G.scr.key) G.scr.key(k);
  };
  P.onHover = id => { const m = P.menu; if (!m || m.locked || m.layout !== 'cards') return; const i = id && /^choice\d+$/.test(id) ? +id.slice(6) : -1; if (i >= 0 && i !== m.sel) { m.sel = i; P.a11yFocus(i); } };
  const DT = 1 / 60;
  P.update = () => {
    P.updateKit();
    if (SV.car) { if (P.fast && SV.car.stopAt != null) { SV.car.x = SV.car.stopAt; } P.stepCar(SV.car, DT); }
    P.stepCam(DT);
    // 무리 반응: 차가 다가오면 시간 차를 두고 한 번씩 고개 들기(1px)
    const st = SV.stage; if (st && SV.car && SV.car.v > 5) Object.keys(st.groups).forEach(sd => { const g = st.groups[sd]; if (!g.look && g.x - SV.car.x < 190) g.look = P.now; });
    if (P.menu && P.menu.layout === 'tracks' && !P.menu.locked) { const it = P.menu.items[P.menu.sel]; SV.preview = it.side; SV.leverWiggle = st && st.lever && it.side !== st.straight ? (P.reduced ? 0.4 : (Math.floor(P.now / 260) % 2 ? 0.5 : 0.2)) : 0; }
    if (G.scr && G.scr.update) G.scr.update();
  };
  const setScr = s => { G.scr = s; P.scene = s; };
  const ask = (text, items, opt) => { P.dlg = { pages: [{ who: null, text }], i: 0, shown: 0, stay: true, resolve: () => { } }; P.a11ySay(text); return P.choose(items, Object.assign({ layout: 'list' }, opt)).then(i => { P.dlg = null; return i; }); };

  // ───────── 인물(승강장 화면용) ─────────
  const guideSpr = () => P.sprOf('no', 0); // 노진수(54세 관리소장) 자리그림 npc_no(tools/npc_assets.py)
  // ───────── HUD: 지명판·노선도 점 ─────────
  const hud = { title: '', sub: '', t0: 0, show: false };
  function drawHud(c) {
    if (!hud.show) { P.hudBox = null; return; }
    const t = P.t, u = P.u, s = P.s;
    const k = Math.min(1, (P.now - hud.t0) / 300); const folded = P.now - hud.t0 > 2600 || !!(P.menu && P.menu.layout === 'cards' && P.menu.zone !== 'center' && (P.layout === 'L' || roomOn())); // 가로 하늘 카드가 뜨면 지명판을 바로 접음 — 긴 제목이 묻는 말 판 자리를 먹지 않게(규칙 2). 세로 실내 무대도(벽 시계·창을 가리지 않게)
    let label = (folded || !hud.title) ? hud.sub : hud.title + '  ' + hud.sub;
    const maxW = P.W * s - 4 * s - (G.gearW || 0) - 4 * u; // 12/01: 세로 폰에서 긴 상황 이름이 화면 밖·설정 단추 밑으로 나가던 것 → 말줄임
    if (P.measure(label, true) * t + 12 * u > maxW && hud.title && !folded) { let tt = hud.title; while (tt.length > 2 && P.measure(tt + '…  ' + hud.sub, true) * t + 12 * u > maxW) tt = tt.slice(0, -1); label = tt.trim() + '…  ' + hud.sub; }
    const w = P.measure(label, true) * t + 12 * u, h = 12 * t + 8 * u;
    const x = P.ox + 2 * s - Math.round((1 - P.ease.out(k)) * (w + 4 * s)), y = P.layout === 'L' ? P.oy + P.H * s - 2 * s - h : P.oy + 2 * s; // 가로: 왼쪽 아래(위쪽은 대화창·카드 자리)
    P.board(c, x, y, w, h, u);
    P.text(c, label, x + 6 * u, y + 4 * u, t, C.cream, true, { shadow: C.w0 });
    hud.right = x + w; // 별 시계 한 줄 자리(카드가 화면 폭을 다 쓸 때)
    P.hudBox = { right: x + w, y, h, dotsX: P.ox + P.W * s - 2 * s - (5 * Math.max(3, Math.round(s * 1.5)) * 3 + 4 * u) }; // 가로 하늘 카드의 묻는 말 판 자리(kit.js drawCards)
    // 노선도: 역 다섯 개(지금 역 깜빡)
    const dotK = Math.max(3, Math.round(s * 1.5)), gap = dotK * 3; const dw = 5 * gap + 4 * u;
    const rx = P.ox + P.W * s - 2 * s - dw, ry = y;
    if (P.layout === 'P') return; // 세로 화면: 지명판과 겹치지 않게 노선도 점은 생략
    P.rr(c, rx, ry, dw, dotK * 3 + 4 * u, C.n2, u); P.rect(c, rx + 2 * u, ry + Math.floor((dotK * 3 + 4 * u) / 2), dw - 4 * u, u, C.pl2);
    for (let i = 0; i < 5; i++) { const on = i === 0 && (P.reduced || Math.floor(P.now / 500) % 2 === 0); P.rect(c, rx + 2 * u + i * gap + dotK / 2, ry + 2 * u + dotK, dotK, dotK, on ? C.l3 : i === 0 ? C.l1 : C.n4); }
  }

  // ═════════ 승강장(타이틀·설정·도입) ═════════
  const platformScene = (extra) => ({
    field(c) {
      const pl = P.platform(c); this.pl = pl;
      const fx = pl.bx + 182, fl = pl.floor;
      if (this.ttorBlink) P.glow(c, pl.bx + 236, fl - 10, 0, C.l4);
      // 어린 기관사(어린이 키 29) · 노진수(어른 36) — 필드와 같은 축척 그림
      if (this.app !== false) P.person(c, { cv: P.driverCanvas(), frames: 1 }, pl.bx + 150, fl, 0, 0);
      P.person(c, guideSpr(), this.guideX != null ? this.guideX : fx, fl + 1, 300, 0, this.guideFlip);
      if (extra && extra.field) extra.field.call(this, c);
    },
    ui(c) { if (extra && extra.ui) extra.ui.call(this, c); },
  });

  // ① 타이틀
  async function screenTitle() {
    G.state = 'title'; hud.show = false; AU.play('title');
    const sc = platformScene({
      ui(c) { // 로고 판(나무 + 사슬) + 제목은 코드 글자(외곽선 남색, 그림자 주황)
        if (this.noLogo) return; // 시작 설정(물음·별명·이야기 카드) 동안은 로고 판을 내림
        const t = P.t, u = P.u, s = P.s; const k = t * 3; // 큰 '선택' + 작은 '마음이 머무는 갈래'
        const title = T('title.name'), sub = T('title.sub');
        const tw = P.measure(title, true) * k, sw = P.measure(sub) * t;
        const w = Math.max(tw, sw) + 24 * u, h = 13 * k + 14 * t + 18 * u;
        const x = P.ox + Math.floor((P.W * s - w) / 2); const sky = P.layout === 'L' ? 8 : 30; const y = P.oy + sky * s + (P.reduced ? 0 : Math.round(Math.sin(P.now / 900) * u));
        P.rect(c, x + 20 * u, y - 12 * u, 2 * u, 12 * u, C.n4); P.rect(c, x + w - 22 * u, y - 12 * u, 2 * u, 12 * u, C.n4);
        for (let i = 0; i < 6; i++) { P.rect(c, x + 19 * u, y - 12 * u + i * 2 * u, 4 * u, u, C.pl3); P.rect(c, x + w - 23 * u, y - 12 * u + i * 2 * u, 4 * u, u, C.pl3); }
        P.board(c, x, y, w, h, u);
        P.text(c, title, x + Math.floor((w - tw) / 2), y + 6 * u, k, C.cream, true, { outline: C.n2, shadow: C.l1 });
        P.text(c, sub, x + Math.floor((w - sw) / 2), y + 8 * u + 13 * k, t, C.l4, false, { shadow: C.w0 });
        if (!G.storageOK) P.text(c, T('title.noStore'), x, y + h + 4 * u, t, C.l4, false, { shadow: C.n2 });
      },
    });
    setScr(sc);
    await P.fadeTo(0, 500);
    // 12/01: 이어 하기 — 2~5장을 연 기록(rec.resumeCh)이 있으면 그 장 처음부터
    const saved = (Store.read().slots || {})[G.HERO_NAME];
    let tSel = 0; P.BOOK.log.length = 0;
    const canCont = !!(saved && saved.resumeCh > 1 && saved.resumeCh <= 5);
    for (;;) {
      const i = await P.choose([{ label: T('title.new') }, { label: T('title.cont'), sub: canCont ? T('title.contAt', { ch: saved.resumeCh, mode: saved.mode === 'adult' ? '어른' : '어린이' }) : T('title.contSub') }, { label: T('title.dex'), sub: P.BOOK.metText() }], P.layout === 'L' ? { layout: 'center', bottom: true, sel: tSel } : { layout: 'center', y: P.oy + Math.round(P.H * 0.36) * P.s, sel: tSel }); // 세로는 세 줄 창이 승강장 두 사람을 덮어서 빈 밤하늘 자리로
      // 화면 아래 끝(선로 자리) — 승강장 두 사람을 가리지 않게
      tSel = i; if (i === 0) break;
      if (i === 2) { await P.BOOK.gallery(); continue; }
      if (canCont) { await resumeGame(saved); return; }
      await P.say(T('title.contSay'));
    }
    await screenSetup(sc);
  }
  async function resumeGame(saved) {
    G.rec = saved; const mode = saved.mode; P.textCps = mode === 'kid' ? 24 : 40; G.tts.on = !!saved.tts;
    P.REAL.mode = mode; P.REAL.bg = 'bg_real_room_night'; P.REAL.actors = ['me'];
    await P.fadeTo(1, P.reduced ? 1 : 400); setScr(P.REAL.screen); P.fade = null;
    await P.wait(300);
    const dOp = dirList('open' + saved.resumeCh); // 2~4장 열기 연출이 있으면 그것부터
    if (dOp) { await playDir(dOp); return screenChapterOpen(true, saved.resumeCh, true); }
    await P.fadeTo(0, 1); await screenChapterOpen(true, saved.resumeCh);
  }

  // ② 시작 설정 = 안내 물음 + 이야기 카드
  const NICKS = STR.nicks;
  async function screenSetup(sc) {
    G.state = 'setup'; AU.play('station'); sc.noLogo = true;
    const st = { mode: 'kid', speed: 'normal', tts: false, nick: '' };
    for (;;) {
      G.rec = E.newRecord({ mode: 'kid' });
      st.mode = (await ask(T('setup.mode'), [{ label: T('setup.kid'), sub: T('setup.kidSub') }, { label: T('setup.adult'), sub: T('setup.adultSub') }])) ? 'adult' : 'kid';
      G.rec = E.newRecord({ mode: st.mode }); P.textCps = st.mode === 'kid' ? 24 : 40;
      const tb = G.D.config.timeBase[st.mode];
      st.speed = (await ask(T('setup.speed'), [{ label: T('setup.normal'), sub: tb + T('sec') }, { label: T('setup.slow'), sub: tb * G.D.config.slowFactor + T('sec') }])) ? 'slow' : 'normal';
      if (G.tts.ok) st.tts = (await ask(T('setup.tts'), [{ label: T('setup.ttsOn') }, { label: T('setup.ttsOff') }])) === 0;
      st.nick = { nick: G.HERO_NAME, auto: false }; // v5.3: 별명 고르기 화면 없음(고정 이름)
      G.state = 'ticket';
      const go = await ticket(sc, st);
      if (go) break;
    }
    G.rec = E.newRecord({ nick: st.nick.nick, nickAuto: st.nick.auto, mode: st.mode, speed: st.speed, tts: st.tts, room: '' });
    G.tts.on = st.tts; Store.save(G.rec);
    await P.fadeTo(1, P.reduced ? 1 : 400);
    const dPro = dirList('pro'), dCh1 = dirList('ch1'); // v5.3: 프롤로그 + cut.1 + 1장 열기 = 연출 장면(없으면 대본 장면 묶음 ch1.pre)
    if (dPro && dCh1) { await playDir(dPro.concat(dCh1)); await screenChapterOpen(true, 1, true); return; }
    await screenRealSeq('ch1.pre');
    await screenChapterOpen(true);
  }
  const nickIn = document.getElementById('nickIn');
  async function nickPicker(sc, st) {
    G.state = 'nick';
    const picks = NICKS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    let nick = st.nick && st.nick.nick || '';
    const prevUi = sc.ui;
    sc.ui = function (c) { // 별명 판: 8칸, 칸마다 밑줄
      const t = P.t, u = P.u, s = P.s; const cw = 12 * t + 4 * u; const w = cw * 8 + 2 * (P.WB + 6) * u; const h = 12 * t + 2 * (P.WB + 6) * u + 14 * t;
      const x = P.ox + Math.floor((P.W * s - w) / 2), y = P.oy + (P.layout === 'L' ? 6 : 24) * s;
      P.win(c, x, y, w, h); P.text(c, T('setup.nickLabel'), x + (P.WB + 6) * u, y + (P.WB + 3) * u, t, C.l3, true);
      const chars = [...nick]; const by = y + (P.WB + 3) * u + 14 * t;
      for (let i = 0; i < 8; i++) {
        const cx = x + (P.WB + 6) * u + i * cw;
        const cur = i === chars.length && Math.floor(P.now / 500) % 2 === 0;
        P.rect(c, cx, by + 13 * t, cw - 4 * u, u, cur ? C.l3 : C.pl2);
        if (chars[i]) P.text(c, chars[i], cx + Math.floor((cw - 4 * u - P.measure(chars[i]) * t) / 2), by, t, C.cream);
      }
    };
    nickIn.value = nick;
    const onIn = () => { nick = [...nickIn.value].slice(0, 8).join(''); };
    nickIn.addEventListener('input', onIn);
    let done = false;
    nickIn.onkeydown = e => { if (e.key === 'Enter') { nickIn.blur(); if (P.menu) P.menuPick(4); } };
    while (!done) {
      const i = await ask(T('setup.nickHint'), picks.map(n => ({ label: n })).concat([{ label: T('setup.nickType') }, { label: T('setup.nickDone') }]), { sel: nick ? 4 : 0, below: false });
      if (i < 3) { nick = picks[i]; nickIn.value = nick; }
      else if (i === 3) { nickIn.focus(); }
      else done = true;
    }
    nickIn.removeEventListener('input', onIn); nickIn.blur();
    sc.ui = prevUi;
    nick = nick.trim();
    let auto = false;
    if (!nick) { auto = true; const slots = Store.read().slots || {}; let n = 1; while (slots[T('nick.auto', { n })]) n++; nick = T('nick.auto', { n }); }
    else if ((Store.read().slots || {})[nick]) await ask(T('setup.nickSame'), [{ label: T('setup.same.cont') }, { label: T('setup.same.new') }]);
    return { nick, auto };
  }
  async function ticket(sc, st) {
    const t0 = P.now; const prevUi = sc.ui;
    sc.ui = function (c) { // 승차권: 크림 판지 + 남색 두 줄 테두리 + 절취선 꼬리 + 도장
      const t = P.t, u = P.u, s = P.s;
      const rows = [[T('ticket.train'), st.mode === 'kid' ? T('ticket.kid') : T('ticket.adult')], [T('ticket.time'), st.speed === 'slow' ? T('setup.slow') : T('setup.normal')]];
      const w = Math.min(P.W * s - 8 * s, 10 * 12 * t + 40 * u), h = rows.length * P.LINE * t + 16 * t + 20 * u;
      const k = Math.min(1, (P.now - t0) / 400); const x = P.ox + Math.floor((P.W * s - w) / 2), y = P.oy + (P.layout === 'L' ? 8 : 30) * s + Math.round((1 - P.ease.out(k)) * P.H * s * 0.5);
      P.ticket(c, x, y, w, h, 'on', '#B8532A');
      const stubX = x + w - 30 * u; for (let yy = y + 3 * u; yy < y + h - 3 * u; yy += 3 * u) P.rect(c, stubX, yy, u, u * 2, C.pl2);
      P.text(c, T('ticket.title'), x + 8 * u, y + 7 * u, t, C.navy, true);
      rows.forEach(([a, b], i) => { const yy = y + 7 * u + 16 * t + i * P.LINE * t; P.text(c, a, x + 8 * u, yy, t, C.pl2, true); P.text(c, b, x + 8 * u + 4 * 12 * t, yy, t, C.navy); });
      // 도장(쾅, 2프레임)
      const sk = P.now - t0 - 500; if (sk > 0) { const big = sk < 120 && !P.reduced; const r = (big ? 13 : 11) * u; const cx = stubX + 15 * u, cy = y + Math.floor(h / 2);
        for (let a = 0; a < 48; a++) { const an = a / 48 * Math.PI * 2; P.rect(c, Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r), 2 * u, 2 * u, C.l1); }
        P.icon(c, 'ttor', cx - 5 * u, cy - 6 * u, 2 * u, C.l1, C.l3); }
    };
    await P.wait(480); AU.sfx('stamp'); await P.wait(220);
    const i = await P.choose([{ label: T('ticket.go'), icon: 'right' }, { label: T('ticket.fix') }], { layout: 'sides', back: 1 });
    sc.ui = prevUi;
    return i === 0;
  }



  // ═════════ 옆모습 필드 ═════════
  const L = () => P.layout === 'L';
  const FRAME = st => (st && st.frame) || 80; // 고르는 화면: 갈림점이 화면 x=FRAME 에 오게
  const LEAD = () => (L() ? Math.round(P.W * 0.3) : 100); // 달릴 때: 차가 화면 왼쪽 1/3쯤
  const segX = i => 700 + i * 820;
  const roomOn = () => !!(G.roomCh && P.ROOM && SV.stage && SV.stage.room);
  const sideScr = {
    field(c) {
      if (G.room && !(roomOn() && SV.stage.rest)) P.drawRoom(c);
      else if (roomOn()) P.ROOM.draw(c, SV.stage); // v5.4 2·3장 실내 무대(side_room.js)
      else { P.drawSide(c); if (SV.stationX != null) { G.sign = P.drawStationOut(c, SV.stationX); redrawCarOnTop(c); } }
      if (P.layout === 'P') { P.rect(c, 0, P.SH, P.W, P.H - P.SH, C.lb); for (let x = 0; x < P.W; x++) if (P.bay(x, 0) < 8) P.rect(c, x, P.SH, 1, 1, C.n2); }
      if (SV.lamp && !(roomOn() && !(P.clockTight && P.menu && P.layout === 'L'))) { if (P.clockTight && P.menu && P.layout === 'L') P.starRow(c, hud.right ? Math.ceil((hud.right - P.ox) / P.s) + 5 : 70, P.H - 11, SV.lamp.frac, !SV.lamp.stars); else if (SV.lamp.stars) P.starClock(c, P.W - 26, P.layout === 'L' ? 46 : 26, SV.lamp.frac); else if (SV.lamp.moon) P.moonClock(c, P.W - 30, P.layout === 'L' ? 46 : 26, SV.lamp.frac); else if (SV.lamp.wick) P.wickClock(c, P.W - 26, P.layout === 'L' ? 46 : 26, SV.lamp.frac); else if (SV.lamp.dawn) P.dawnClock(c, P.W - 30, P.layout === 'L' ? 46 : 26, SV.lamp.frac); else P.lamp(c, P.W - 26, P.layout === 'L' ? 46 : 26, SV.lamp); } // 오른쪽 위 귀퉁이(톱니 아래) — 2장은 별이 하나씩 뜸
    },
    ui(c) { drawHud(c); if (SV.boardHit && SV.stage && (SV.stage.board || SV.stage.room === 2)) (roomOn() ? P.ROOM.boardRects(SV.stage) : P.boardRects(SV.stage)).forEach(r => P.hit(P.fx(r.x), P.fy(r.y), r.w * P.s, r.h * P.s, () => SV.boardHit(r.side), 'btn_' + r.side)); if (SV.leverHit && SV.stage && SV.stage.lever) { const lv = SV.stage.lever; P.hit(P.fx(lv.x - SV.cam - 12), P.fy(P.BY + lv.y - 30), 24 * P.s, 32 * P.s, SV.leverHit, 'lever'); } if (G.overlayUi) G.overlayUi(c); },
  };
  function redrawCarOnTop(c) { const car = SV.car; if (car && car.vis) P.drawCar(c, car, car.x - SV.cam, P.BY + car.y + 1); if (SV.dalbi) P.person(c, guideSpr(), SV.dalbi.x - SV.cam, P.BY + SV.dalbi.y, 300, 0); }
  P.nameOf = who => (who === 'guide' ? T('name.guide') : '');
  /** 카메라 틀: 차가 stopX로 다가갈수록 '따라가기(lead)'에서 '고르는 틀(frame)'로 이어 바뀜 */
  function frameTo(stopX, camX) { SV.camTarget = null; SV.noBack = false; SV.frameStop = stopX; SV.frameCam = camX; }
  const _stepCam = P.stepCam;
  P.stepCam = function (dt) {
    if (SV.car && SV.frameStop != null) { const car = SV.car; const follow = car.x - SV.lead; const w = P.sstep(1 - (SV.frameStop - car.x) / 170); SV.camTarget = follow * (1 - w) + SV.frameCam * w; }
    _stepCam(dt);
  };
  function hudItem(v, idx) {
    const ids = G.ids; const timed = ids.filter(x => E.isTimed(G.D, x)).length;
    hud.show = true; hud.t0 = P.now; hud.title = DF(v.title || '');
    hud.sub = E.isTimed(G.D, ids[idx]) ? T('hud.item', { i: idx + 1, n: timed, ch: G.ch || 1 }) : T('hud.room');
  }
  // 화면 좌우 표기 바로잡기(데이터 글은 그대로, 화면에 낼 때만 — strings.js dirfix)
  const DF = str => { let x = String(str == null ? '' : str); (STR.dirfix || []).forEach(([a, b]) => { x = x.split(a).join(b); }); return x; };
  G.DF = DF;
  const lab = c => DF(c && c.label);
  const pagesOf = (v) => (v.pages || [[v.situation]]).map(pg => pg.filter(x => x && String(x).trim()).map(DF)).filter(pg => pg.length);
  function readingPages(v, id) { // 대본 sit.<id>(없으면 데이터 상황 문장)
    const e = scr('sit.' + id); if (e) return scriptPages(e);
    const kid = G.rec.mode === 'kid'; const out = [];
    pagesOf(v).forEach(pg => P.paginate(pg.join(' '), { kid }).forEach(x => out.push(x)));
    return out;
  }
  /** 카드 한 장의 갈래 표지·결과 줄(데이터에 card 문구가 없으면 장면 사실만: '그 쪽 무리 이름 쪽으로') */
  const TAG = { up: '▲', mid: '●', down: '▼' };
  function cardOf(st, c, idx, n) {
    const sd = st.sideOf(c); const mode = G.rec.mode; const g = st.groups[sd];
    const pos = (st.gate || st.scale || st.lamp45 || st.keyStage) ? sd : n === 2 ? (sd === 'mid' ? 'up' : 'down') : sd; // 두 갈래: 본선 = 위 갈래(▲), 갈래 = 아래(▼) / 2장 차단기: 지키는 쪽 / 3장 저울다리: 기우는 쪽 그대로(위·가운데·아래)
    const word = st.kind === 'footbridge' ? '' : st.gate ? T('gate.' + pos) : T('card.' + pos);
    const tag = st.room === 3 ? P.ROOM.cardTag(pos) : TAG[pos] + (word ? ' ' + word : ''); // 3장 실내: ◀ 왼쪽 접시 · ● 수평 고리 · ▶ 오른쪽 접시(데이터 tilt 그대로)
    const cd = c.card && (c.card[mode] || c.card.kid);
    let desc = cd || '';
    if (!desc && !c.cardLines) { const nm = g ? tokName(g.tok) : ''; desc = g ? T('card.toward', { who: DF(nm) }) : T('card.empty'); }
    return { label: lab(c), key: c.key, side: sd, tag, desc, descLines: c.cardLines || null, gx: g && !st.room ? (g.left + g.right) / 2 : null, gy: g && !st.room ? g.top : null };
  }

  // ④ 1장 열기: (현실에서 줌인) → 장 표지판 → 5호 광차 → 장 열기 글(open.ch1) → 첫 갈림길에 정차
  async function screenChapterOpen(fromReal, chN, directed) { // directed = 연출 장면(dir.chN_open)이 장 열기 글·줌인을 이미 보여 줌
    G.state = 'open'; const n = G.ch = chN || 1;
    if (G.rec && n > 1 && !/jump=/.test(location.hash)) { G.rec.resumeCh = n; Store.save(G.rec); } // 이어 하기 자리
    if (!fromReal) await P.fadeTo(1, 600, 'diamond');
    const sky = (E.chapterOf(G.D, n) || {}).sky; P.sideTheme = sky === 'evening' ? 'evening' : sky === 'night' ? 'night' : (sky === 'midnight' || sky === 'predawn') ? sky : null; P.sideReset(); // 2장 초저녁 · 3장 깊은 밤 팔레트
    if (n === 1) G.rec.route = null;
    G.ids = E.chapterItems(G.D, n, G.rec.mode, n === 1 ? 'star' : (G.rec.route || E.decideRoute(G.D, G.rec)));
    G.ids.forEach(x => { delete G.rec.choices[x]; delete G.rec.times[x]; delete G.rec.reasons[x]; });
    G.room = false; SV.stationX = null; SV.stages = []; SV.patches = []; SV.fog = 0; SV.dalbi = null; SV.soeun = null; SV.granny = null; SV.extraCars = []; SV.noStand = false; SV.scaleTally = {}; SV.gateLamps = [];
    SV.villageLit = 0; SV.villageSmall = 0; SV.dawnBase = 0; SV.dawnK = 0; SV.keyTags = []; SV.noRide = null; SV.compKey = n === 4 ? 'siwoo' : null; // 4장 동행 박시우는 할머니 자리(granny*)를 함께 씀
    const X0 = segX(0);
    SV.car = P.newCar(X0 - 640); SV.lead = LEAD(); SV.cam = SV.car.x - SV.lead; SV.frameStop = null; SV.camTarget = null;
    G.roomCh = (n === 2 || n === 3) && P.ROOM ? n : 0; if (G.roomCh) { const v0 = E.variant(G.D, G.ids.find(x => E.isTimed(G.D, x)), G.rec.mode); const st0 = P.buildStage(G.D, v0, X0, G.rec.mode); SV.stages = [st0]; SV.stage = st0; } // v5.4: 2·3장은 연출 장 열기(밖) → 문 안 실내 무대로
    if (directed) setScr(sideScr);
    else if (fromReal) { G.state = 'transit'; await enterGame(() => setScr(sideScr)); } else setScr(sideScr);
    P.REAL.frameOn = true; AU.play('field_ch1'); G.state = 'open';
    if (n === 3) { SV.dalbi = { x: SV.car.x + P.CARHALF + 18, y: P.YM - 9 }; SV.granny = { x: SV.car.x + P.CARHALF + 36, y: P.YM - 9 }; } // 3장: 다리 앞쪽 끝에 노진수와 오춘자 할머니
    if (n === 4) { SV.dalbi = { x: SV.car.x + P.CARHALF + 18, y: P.YM - 9 }; SV.granny = { x: SV.car.x + P.CARHALF + 34, y: P.YM - 9 }; } // 4장 동촌역: 노진수가 광차 앞, 시우가 뒤 칸 곁
    if (n === 5) SV.dalbi = { x: SV.car.x + P.CARHALF + 18, y: P.YM - 9 };
    if (n === 2) { SV.dalbi = { x: SV.car.x + P.CARHALF + 18, y: P.YM - 9 }; SV.soeun = { x: SV.car.x + P.CARHALF + 52, y: P.YM + 16 }; } // 2장 승강장: 노진수는 선로 턱 옆, 소은이는 버튼판 앞
    const chT = (E.chapterOf(G.D, n) || {}).title; const title = String((chT && (chT[G.rec.mode] || chT.kid)) || (n + '장')).replace(/\s*—.*$/, '');
    G.overlayUi = c => { const t = P.t, u = P.u, s = P.s; const k = t * 2; const w = P.measure(title, true) * k + 24 * u, h = 12 * k + 20 * u; const x = P.ox + Math.floor((P.W * s - w) / 2), y = P.oy + Math.floor((Math.max(0, P.BY) + 40) * s); P.board(c, x, y, w, h, u); P.text(c, title, x + 12 * u, y + 10 * u, k, C.cream, true, { outline: C.n2, shadow: C.l1 }); };
    if (P.fade) await P.fadeTo(0, 700, 'diamond');
    await P.wait(900);
    G.overlayUi = null;
    G.cutHandoff = false;
    if (directed) { /* 장 열기 글은 연출 장면이 이미 보여 줌(중복 방지) */ }
    else if (n === 1) await sayKey(scr('ch1.open.v5') ? 'ch1.open.v5' : 'open.ch1'); // v5 현실 대본이 오면 cut.1 직후 판
    else await sayKey('open.ch' + n);
    SV.dalbi = null; SV.soeun = null; SV.granny = null; SV.soeunRide = n === 2; SV.grannyRide = n === 3 || n === 4; // 2장: 소은이도 갈림길 사이를 5호 광차에 함께 탐(갈림길에서는 버튼판 곁)
    await tutorialGate(n); // 17절: 첫 문항 앞 조작 안내 + 연습 한 번(처음 보는 장만, 본 장은 물어봄)
    await runItem(0);
  }

  // ───────── 조작 안내·연습(17절, 글·그림 = tutorial.js) ─────────
  async function tutorialGate(n) {
    const TU = P.TUT; if (!TU || !TU.has(n) || !G.rec) return;
    const mode = G.rec.mode;
    if (TU.seen(mode, n)) { G.state = 'tutorial'; const i = await ask(TU.text(mode, 'askAgain', { ch: n }), [{ label: TU.text(mode, 'skip') }, { label: TU.text(mode, 'again') }]); if (i !== 1) return; }
    await showTutorial(n, false);
    TU.markSeen(mode, n);
    await practiceRun(n);
  }
  /** 화면 가득 안내 판(TUT.draw 가 kit 앞에 그림) + 아래 단추 하나('연습해 보기' / 설정에서 연 판은 '닫기') */
  async function showTutorial(n, review) {
    const TU = P.TUT; const mode = G.rec ? G.rec.mode : 'kid';
    if (!review) { G.state = 'tutorial'; await P.fadeTo(1, P.reduced ? 1 : 220, 'dither', C.n2); }
    TU.on = { ch: n, mode, review: !!review, t0: P.now }; P.a11ySay(TU.say(mode, n));
    if (!review) await P.fadeTo(0, P.reduced ? 1 : 220, 'dither', C.n2);
    await P.choose([{ label: TU.text(mode, review ? 'close' : 'go'), icon: 'right' }], { layout: 'sides' });
    TU.on = null;
  }
  /** 연습 한 번: 그 장 무대 종류에 무리 없는 선로, 연습 카드로 미리 보기 → 확정(5장은 꾹 누르기까지) → 확정 연출.
   *  점수·기록·장 코드에 넣지 않음(rec 를 건드리지 않음 — 끝에 그대로인지 G.pracLog 에 적어 둠). 시간 표시는 흐르되 다 돼도 넘어가지 않음 */
  async function practiceRun(n) {
    const PD = P.TUT.practiceData(n, G.rec.mode); if (!PD) return;
    const rec = G.rec, car = SV.car, X0 = segX(0); const before = JSON.stringify([rec.choices, rec.times, rec.reasons, rec.codes, rec.regrab || null]);
    const keep = { tally: SV.scaleTally, lamps: SV.gateLamps, tags: SV.keyTags, lit: SV.villageLit, small: SV.villageSmall, dawnBase: SV.dawnBase, stages: SV.stages, stage: SV.stage, byAdj: SV.byAdj || 0, roomCh: G.roomCh };
    G.state = 'practice'; await P.fadeTo(1, P.reduced ? 1 : 300, 'dither', C.n2);
    const v = PD.v; const st = P.buildStage(G.D, v, X0, rec.mode);
    SV.stages = [st]; SV.stage = st; SV.preview = null; G.curStage = st; SV.byAdj = st.byAdj || 0; SV.byCur = SV.byAdj; SV.scaleTally = {}; SV.keyTags = []; SV.dawnK = 0;
    car.path = null; car.empty = !!st.keyStage; car.v = 0; car.vT = 0; car.stopAt = null; car.manual = false; car.x = st.stopX; car.y = P.YM; car.ang = 0;
    if (st.room) { G.roomCh = st.room; SV.roomSfx = k => AU.sfx(k); }
    SV.frameStop = null; SV.camTarget = X0 - st.frame; SV.cam = SV.camTarget;
    hud.show = true; hud.t0 = P.now; hud.title = ''; hud.sub = PD.hud;
    await P.fadeTo(0, P.reduced ? 1 : 300, 'dither', C.n2);
    await P.say(PD.intro);
    const order = { up: 0, mid: 1, down: 2 }; const nn = v.choices.length;
    const items = v.choices.map((c, i) => Object.assign(cardOf(st, c, i, nn), { label: c.label })).sort((a, b) => nn === 2 && !st.gate && !st.scale && !st.lamp45 && !st.keyStage ? (a.side === 'mid' ? -1 : b.side === 'mid' ? 1 : 0) : order[a.side] - order[b.side]); // 연습 카드 이름은 좌우 표기 바로잡기(DF)를 거치지 않음 — 3장 '왼쪽 접시'는 그대로
    const limit = PD.limit; let el = 0, done = false, lastPv = null; let up = false;
    SV.lamp = { frac: 1, paused: false, stars: !!st.gate, moon: !!st.scale, wick: !!st.lamp45, dawn: !!st.keyStage }; SV.leverGlow = !!st.lever;
    const tick = () => {
      if (done) return false; if (!G.inSettings && !(G.holding && st.keyTurn > 0)) el += 1000 / 60;
      const left = Math.max(0, limit - el / 1000); SV.lamp.frac = left / limit; SV.lamp.last5 = left <= 5 && left > 0; if (left <= 0) up = true; // 연습: 다 돼도 넘어가지 않음(꼬리표만)
      if (st.keyStage) SV.dawnK = 1 - left / limit;
      const m = P.menu; const pv = G.holding ? lastPv : (m && m.items === items && !m.locked && m.sel >= 0 ? items[m.sel].side : null);
      if (pv !== lastPv) { lastPv = pv; if (st.room) P.ROOM.preview(st, pv); SV.preview = st.gate ? st.carSideOf(pv) : pv; SV.pvGuard = st.gate ? pv : null; if (pv) AU.sfx('cursor'); }
      SV.pvLever = st.lever && pv && pv !== st.straight ? SV.pvK : 0;
      return true;
    };
    P.tasks.push(tick);
    const tagUi = c => { if (!up) return; const u = P.u, s = P.s, txt = PD.timeUp; let t2 = Math.max(2, P.t - 1); while (t2 > 1 && P.measure(txt, true) * t2 + 10 * u > P.W * s) t2--; const hw = P.measure(txt, true) * t2 + 10 * u, hh = 12 * t2 + 6 * u; const hx = P.ox + Math.floor((P.W * s - hw) / 2), hy = L() ? P.oy + Math.round(P.H * 0.37) * s : P.oy + 4 * s; P.rr(c, hx, hy, hw, hh, C.n2, u); P.rect(c, hx + u, hy + u, hw - 2 * u, hh - 2 * u, C.l2); P.text(c, txt, hx + 5 * u, hy + 3 * u, t2, C.n2, true); };
    const leverIdx = items.findIndex(it => it.side !== st.straight);
    SV.leverHit = st.lever ? () => { if (P.menu && P.menu.items === items && !P.menu.locked && leverIdx >= 0) P.cardPick(leverIdx); } : null;
    SV.boardHit = (st.gate || st.room === 2) ? side => { const i = items.findIndex(it => it.side === side); if (P.menu && P.menu.items === items && !P.menu.locked && i >= 0) P.cardPick(i); } : null;
    const never = new Promise(() => { }); let k = -1, sel0 = -1, held = false;
    for (;;) {
      G.state = 'practice'; G.overlayUi = tagUi;
      k = await P.choose(items, { layout: 'cards', zone: 'sky', ask: PD.ask, sel: sel0 });
      if (!st.keyStage) break;
      G.overlayUi = null;
      const hr = await holdLock(st, items[k].side, never, { mark: TAG[items[k].side], label: items[k].label });
      if (hr === 'ok') { held = true; break; }
      sel0 = k; lastPv = null;
    }
    done = true; G.overlayUi = null; SV.leverHit = null; SV.boardHit = null; SV.leverGlow = false; SV.preview = null; SV.pvGuard = null; SV.pvLever = 0; SV.lamp = null;
    G.state = 'practice'; AU.play('field_ch1');
    await ride(st, v, items[k]);
    await P.say(PD.done);
    await P.fadeTo(1, P.reduced ? 1 : 320, 'dither', C.n2);
    SV.scaleTally = keep.tally || {}; SV.gateLamps = keep.lamps || []; SV.keyTags = keep.tags || []; SV.villageLit = keep.lit || 0; SV.villageSmall = keep.small || 0; SV.dawnBase = keep.dawnBase || 0; SV.dawnK = 0;
    SV.noRide = null; SV.fog = 0; SV.patches = []; SV.dalbi = null; SV.extraCars = []; SV.ridersStay = false; SV.noStand = false;
    SV.stages = keep.stages || []; SV.stage = keep.stage || null; G.curStage = null; G.roomCh = keep.roomCh; SV.byAdj = keep.byAdj; SV.byCur = SV.byAdj;
    car.path = null; car.empty = false; car.v = 0; car.vT = 0; car.stopAt = null; car.onStop = null; car.y = P.YM; car.ang = 0; car.pump = true; car.x = X0 - 640;
    SV.lead = LEAD(); SV.frameStop = null; SV.camTarget = null; SV.cam = car.x - SV.lead; hud.show = false;
    const after = JSON.stringify([rec.choices, rec.times, rec.reasons, rec.codes, rec.regrab || null]);
    (G.pracLog = G.pracLog || []).push({ ch: n, key: items[k].key, side: items[k].side, held, timeUp: up, recSame: before === after });
    await P.fadeTo(0, P.reduced ? 1 : 320, 'dither', C.n2);
  }

  // ───────── 문항 고리 ─────────
  async function runItem(idx) {
    G.idx = idx;
    if (idx >= G.ids.length) return finishChapter();
    const id = G.ids[idx]; const v = E.variant(G.D, id, G.rec.mode);
    if (E.isTimed(G.D, id)) return runTimed(idx, id, v);
    return runRoom(idx, id, v);
  }

  async function runTimed(idx, id, v) {
    const rec = G.rec, X0 = segX(idx), car = SV.car;
    const st = P.buildStage(G.D, v, X0, rec.mode);
    SV.stages = SV.stages.slice(-1).concat([st]); SV.stage = st; SV.preview = null; G.curStage = st; SV.byAdj = st.byAdj || 0;
    // ── 도착: 펌프질로 달려와 브레이크로 정차(카메라가 따라가다 고르는 틀로)
    G.state = 'arrive'; AU.play('field_ch1');
    car.path = null; car.empty = false; car.manual = false; SV.lead = LEAD();
    if (st.room) { G.roomCh = st.room; car.x = st.stopX; car.v = 0; SV.frameStop = null; SV.camTarget = null; SV.roomSfx = n => AU.sfx(n); } // 실내 무대: 광차 주행 없음
    else if (st.runaway || st.kind === 'footbridge' || st.kind === 'fork3') { // 육교·세 갈래: 광차는 뒤에 세워 두고, 고장 난 빈 광차가 달려오는 장면으로
      const park = X0 - 420; frameTo(park, park - 60);
      await P.carGo(car, park, { vmax: 130 }); AU.sfx('brake');
      await P.fadeTo(1, 260, 'dither', C.n2);
      SV.extraCars = [Object.assign(P.newCar(park), { lamp: false })];
      car.x = st.stopX; car.empty = true; car.v = 0; car.y = P.YM; car.ang = 0;
      SV.frameStop = null; SV.camTarget = X0 - st.frame; SV.cam = SV.camTarget; SV.byCur = SV.byAdj;
      await P.fadeTo(0, 260, 'dither', C.n2);
    } else {
      frameTo(st.stopX, X0 - st.frame);
      const go = P.carGo(car, st.stopX, { vmax: 130 });
      let braked = false; const watch = () => { if (!braked && car.stopAt != null && car.stopAt - car.x < car.v * car.v / (2 * car.aB) + 4 && car.v > 30) { braked = true; AU.sfx('brake'); } return car.stopAt != null; };
      P.tasks.push(watch);
      await go;
      if (!P.reduced && !braked) AU.sfx('brake');
    }
    await waitCam();
    if (st.scale) SV.noStand = true; // 3장: 노진수·할머니가 다리 앞에 내려섬
    if (st.keyStage) car.empty = true; // 5장: 주인공은 광차에서 내려 잠금함 앞에 섬(노진수는 선로 너머)
    hudItem(v, idx);
    SV.lamp = { frac: 1, paused: true, stars: !!st.gate, moon: !!st.scale, wick: !!st.lamp45, dawn: !!st.keyStage };
    // ── 읽기(시간 멈춤). '다시 읽기' 없음 — 마지막 쪽을 넘기면 바로 카드
    G.state = 'read';
    await P.say('', { pages: readingPages(v, id) });
    // ── 고르기: 하늘 자리 큰 카드(▲위 ●가운데 ▼아래) + 미리 보기 + 등불 시간 + 레버 터치
    G.state = 'choose'; AU.play('tension');
    const order = { up: 0, mid: 1, down: 2 }; const n = v.choices.length;
    const items = v.choices.map((c, i) => cardOf(st, c, i, n)).sort((a, b) => n === 2 && !st.gate && !st.scale && !st.lamp45 && !st.keyStage ? (a.side === 'mid' ? -1 : b.side === 'mid' ? 1 : 0) : order[a.side] - order[b.side]);
    const limit = timeLimit(G.ch || 1) + (n >= 3 && !G.timeOverride ? 15 + ((G.ch || 1) >= 4 ? 10 : 0) : 0); let el = 0; let done = false; const x0 = car.x; // 세 장 카드 문항: +15초(1~5장 같은 규칙, 03_review 제안), 4·5장은 +10초 더(카드 글 140~175자, 코디네이터 결정 v5.3)
    SV.lamp = { frac: 1, paused: false, stars: !!st.gate, moon: !!st.scale, wick: !!st.lamp45, dawn: !!st.keyStage }; SV.leverGlow = !!st.lever;
    let resolveTimeout; const timeout = new Promise(r => { resolveTimeout = () => r(-1); });
    car.manual = true; let lastPv = null;
    const tick = () => {
      if (done) return false; if (!G.inSettings && !(G.holding && st.keyTurn > 0)) el += 1000 / 60; // 5장 열쇠를 꾹 누르는 동안은 시간이 멈춤(v5.3 결정)
      const left = Math.max(0, limit - el / 1000); SV.lamp.frac = left / limit; SV.lamp.last5 = left <= 5;
      const tx = x0 + 6 * P.sstep(el / 1000 / limit); car.v = (tx - car.x) * 60; car.x = tx; // 아주 천천히 굴러감(긴장)
      if (st.keyStage) SV.dawnK = 1 - left / limit; // 5장: 분홍 지평선이 차오름
      const m = P.menu; const pv = G.holding ? lastPv : (m && !m.locked && m.sel >= 0 ? items[m.sel].side : null);
      if (pv !== lastPv) { lastPv = pv; if (st.room) P.ROOM.preview(st, pv); SV.preview = st.gate ? st.carSideOf(pv) : pv; SV.pvGuard = st.gate ? pv : null; if (pv) { const g = st.groups[pv]; if (g) g.look = P.now; AU.sfx('cursor'); } }
      SV.pvLever = st.lever && pv && pv !== st.straight ? SV.pvK : 0;
      if (left <= 0) { done = true; if (P.menu) { P.menu.locked = true; P.menu = null; } P.a11yChoices([]); resolveTimeout(); return false; }
      return true;
    };
    P.tasks.push(tick);
    const leverIdx = items.findIndex(it => it.side !== st.straight);
    SV.leverHit = st.lever ? () => { if (P.menu && !P.menu.locked && leverIdx >= 0) P.cardPick(leverIdx); } : null; // 손잡이 직접 누르기도 두 번(15절)
    SV.boardHit = (st.gate || st.room === 2) ? side => { const i = items.findIndex(it => it.side === side); if (P.menu && !P.menu.locked && i >= 0) P.cardPick(i); } : null; // 버튼판을 직접 눌러도 됨(실내 무대: 카드와 같은 규칙 — 터치 첫 탭 = 미리 보기 + 꼬리표, 둘째 탭 = 정하기)
    let k = -1, sel0 = -1;
    for (;;) { // 5장: 카드 = 열쇠를 그 구멍에 꽂아 보기(미리 보기) → 0.8초 꾹 눌러 돌려 잠금(떼면 되돌아감). 다른 장은 한 번
      k = await Promise.race([P.choose(items, { layout: 'cards', zone: 'sky', ask: v.scriptAsk != null ? v.scriptAsk : DF(v.ask || ''), sel: sel0 }), timeout]);
      if (k < 0 || !st.keyStage) break;
      const hr = await holdLock(st, items[k].side, timeout, { mark: TAG[items[k].side], label: items[k].label });
      if (hr === 'ok') break; if (hr === 'timeout') { k = -1; break; }
      sel0 = k; lastPv = null; G.state = 'choose';
    }
    done = true; SV.leverHit = null; SV.boardHit = null; SV.leverGlow = false; SV.preview = null; SV.pvGuard = null; SV.pvLever = 0; car.manual = false; car.v = 0;
    const key = k < 0 ? 'H' : items[k].key;
    rec.choices[id] = key; rec.times[id] = key === 'H' ? limit * 1000 : Math.round(el);
    Store.save(rec);
    SV.lamp = null; G.state = 'move'; AU.play('field_ch1');
    if (key === 'H') await brake(st); else await ride(st, v, items[k]);
    if (st.gate) { const ti = G.ids.filter(x => E.isTimed(G.D, x)).indexOf(id); SV.gateLamps = SV.gateLamps || []; if (ti >= 0) SV.gateLamps[ti] = key === 'H' ? null : st.guardDone || null; } // 신호소 벽 램프 7칸
    // ── 결과 장면 글
    G.state = 'scene'; AU.play('calm');
    if (st.room === 3) await P.ROOM.slide(st, id, key); // 3장: 환등기 → 흰 천에 결과 그림
    await sayKey('scene.' + id + '.' + key);
    if (key !== 'H') await sayKey('ride.' + id + '.' + key); // 남은 사람들이 5호 광차에 오름
    if (st.lamp45) { if (key === 'H') SV.villageSmall = (SV.villageSmall || 0) + 1; else { st.lit = items[k].side; SV.villageLit = (SV.villageLit || 0) + 1; AU.sfx('cursor'); } await P.wait(P.reduced ? 1 : 500); } // 4장: 결과 뒤 그 집 창에 불(망설임은 시우 손전등으로 작은 창 하나)
    if (st.keyStage) { SV.keyTags = (SV.keyTags || []).concat([key === 'H' ? 'H' : items[k].side]); SV.dawnBase = Math.min(1, SV.keyTags.length / 7); } // 5장: 잠금함 꼬리표 + 새벽이 조금씩 밝아짐
    if (st.noEnd && key !== 'H' && items[k].side === st.noEnd.side) SV.noRide = null; // c5-6 노 소장을 데리러 감 → 광차에 함께
    if (v.reason) await reasonStep(id, v); // 3장 하인츠: 고른 뒤 이유 카드(시간 없음)
    const nextId = G.ids[idx + 1]; const nextLabel = !nextId ? T('dex.toStation') : E.isTimed(G.D, nextId) ? T('dex.next') : T('dex.toRoom');
    if ((v.philosophers || []).length) await screenDex(v, key, nextLabel, id);
    else { await P.choose([{ label: nextLabel, icon: 'right' }], { layout: 'sides' }); }
    await transit(st, nextId);
    if (id === 'c1-3') { G.state = 'beat'; await sayKey('beat.ch1.mid'); } // 중간 짧은 사건(면장갑)
    if (id === 'c3-3') { G.state = 'beat'; await sayKey('beat.ch3.mid'); }
    for (const bk of (((BEATS45[G.ch] || {})[G.rec.mode] || {})[id] || [])) { G.state = 'beat'; await sayKey(bk); } // 4·5장 중간 사건(대본 위치가 모드마다 다름)
    if (id === 'c2-2') { G.state = 'beat'; await sayKey('beat.ch2.mid'); await sayKey('beat.ch2.route.' + (G.rec.route === 'moon' ? 'm' : 's')); } // 2장: 동전 + 노선 갈림(호수/마을)
    return runItem(idx + 1);
  }
  /** 이유 고르기(대본 sit.<id>.reason → card.<id>.R1~R4(어린이)/r1~r6(어른) → scene.<id>.<R>). 엔진 이유 값은 데이터 reasonMap(없으면 순서대로 1~) */
  async function reasonStep(id, v) {
    const S = SC(); const eid = id.replace('-', '\\-'); let keys = Object.keys(S).filter(k => new RegExp('^card\\.' + eid + '\\.[Rr]\\d$').test(k)).sort(); let pre = '';
    if (!keys.length) { keys = Object.keys(S).filter(k => new RegExp('^card\\.' + eid + '\\.why\\.[A-D]$').test(k)).sort(); pre = 'why.'; } // 4장 어린이 c4-7: card.c4-7.why.A~C · sit.c4-7.why · scene.c4-7.why.X
    if (!keys.length) return;
    const sitK = 'sit.' + id + (pre ? '.why' : '.reason');
    G.state = 'reason'; SV.lamp = null; await sayKey(sitK);
    const items = keys.map(k => { const cd = S[k][0]; return { label: cd.title, key: k.split('.').pop(), desc: '', descLines: cd.lines }; });
    const ask = ((scr(sitK) || []).find(e => e.ask) || {}).ask || '';
    G.state = 'choose';
    const k = await P.choose(items, { layout: 'cards', zone: 'center', ask, sel: -1, veil: !G.room, bot: G.room ? (P.roomCardBot ? P.roomCardBot() : 0) : 0.9 });
    const rk = items[k].key; const map = (G.D.raw && null) || v.reasonMap || (E.variant(G.D, id, G.rec.mode) || {}).reasonMap; const val = (map && map[rk]) || (keys.indexOf('card.' + id + '.' + rk) + 1);
    G.rec.reasons[id] = val; Store.save(G.rec);
    G.state = 'scene'; await sayKey('scene.' + id + '.' + pre + rk);
  }
  function waitCam() { return new Promise(res => { const f = () => { if (P.fast || SV.camTarget == null || Math.abs(SV.cam - SV.camTarget) < 0.6) { if (SV.camTarget != null) SV.cam = SV.camTarget; res(); return false; } return true; }; P.tasks.push(f); }); }

  /** 고른 쪽으로: 레버·전철기 → 광차가 그 선로를 따라 달림(두 바퀴가 레일 위) → 무리 바로 앞에서 안개가 덮음(그 갈래에 사람이 있을 때만) → 결과 배치 */
  async function ride(st, v, it) {
    const car = SV.car; let sd = it.side; const X0 = st.X0;
    const ch = v.choices.find(c => c.key === it.key);
    if (st.room) { await P.ROOM.confirm(st, it.side, { coin: T('pop.coin') }); return; } // 실내 무대(side_room.js): 추·저울 / 버튼·차단기·창밖 광차
    if (st.gate) { // 차단기: (동전이면 동전이 돌아 한쪽) → 그 버튼 딸깍 → 그 선로 차단기가 끝까지 내려와 '땡' → 광차는 반대쪽으로
      let guard = it.side;
      if (guard === 'mid') { st.picked = 'mid'; AU.sfx('cursor'); bubble(T('pop.coin'), st.board.x, st.board.y - 28, 900); await P.wait(P.reduced ? 1 : 700); guard = Math.random() < 0.5 ? 'up' : 'down'; }
      st.picked = guard; st.guardDone = guard; AU.sfx('clack');
      const b = st.bars[guard]; b.locked = true; await P.tween(P.reduced ? 1 : 500, k => { b.k = k; }); b.k = 1;
      AU.sfx('stamp'); bubble(T('pop.ding'), b.x, st.paths[guard](b.x) - 30, 900);
      sd = st.carSideOf(guard); st.blade = sd; await P.wait(260);
    }
    if (st.scale) { // 저울다리: 추가 '쿵' 들어가고 다리가 끝까지 천천히(0.8초) 기울어 맞물리며 '철컹' → 칠판에 바를 정 자 하나
      st.weightAt = sd; st.tiltLock = true; AU.sfx('stamp'); const t0 = st.tilt, t1 = sd === 'up' ? -1 : sd === 'down' ? 1 : 0;
      await P.tween(P.reduced ? 1 : 800, k => { st.tilt = t0 + (t1 - t0) * P.ease.io(k); }); st.tilt = t1; AU.sfx('clack'); bubble(T('pop.clank'), st.X0 + st.B, P.YM - 30, 900);
      SV.scaleTally = SV.scaleTally || {}; SV.scaleTally[sd] = (SV.scaleTally[sd] || 0) + 1; st.chosen = sd; await P.wait(260);
    }
    const g = st.groups[sd]; const tk = g && g.tok;
    const deliver = st.pickup ? !!g : !st.gate && !!(ch && ch.tokSaved && tk && ch.tokSaved === tk); // 5장: 연 길 = 데리러 가는 쪽
    if (st.lamp45) { // 4장: 등불을 그 갈래 신호 기둥 고리에 거는 '딸랑' → 광차가 빛을 따라감
      AU.sfx('clack'); await P.wait(P.reduced ? 1 : 220); st.hung = sd; AU.sfx('stamp'); bubble(P.STR45.hang, st.post.x + 10, st.post.y + st.hooks[sd] - 8, 900); await P.wait(P.reduced ? 1 : 420); st.blade = sd;
    }
    if (st.keyStage) { st.blade = sd; st.cleared = sd; st.me = null; car.empty = false; SV.noRide = false; await P.wait(P.reduced ? 1 : 300); } // 노진수는 선로 너머에 남아 지켜봄(c5-6 은 위 갈래 끝) // 5장: 주인공이 다시 타고 연 길로(안개가 걷힌 쪽)
    if (st.gate || st.scale || st.lamp45 || st.keyStage) { /* 위에서 처리 */ }
    else if (st.lever && sd !== st.straight) {
      for (const t of [0.5, 1]) { st.leverTilt = t; await P.wait(120); }
      AU.sfx('lever'); bubble(T('pop.clack'), st.lever.x, st.lever.y - 30, 900);
      await P.wait(180); st.blade = sd; AU.sfx('clack');
    } else if (!st.single) { st.blade = st.straight; bubble(T('pop.clack'), X0 + 4, P.YM - 14, 700); AU.sfx('clack'); }
    await P.wait(200);
    const others = ['up', 'mid', 'down'].filter(x => x !== sd && st.groups[x]);
    SV.frameStop = null; SV.camTarget = SV.cam; // 카메라는 서 있음(갈림점·무리가 한 화면)
    if (st.kind === 'plaza') {
      const tg = P.stageTarget(st, sd); if (tg.patch.length) AU.sfx('whoosh');
      SV.patches = tg.patch.map(q => Object.assign({}, q, { rx: 1, ry: 1 }));
      await P.tween(P.reduced ? 1 : 1100, k => { SV.patches.forEach((q, i) => { q.rx = tg.patch[i].rx * P.ease.out(k); q.ry = tg.patch[i].ry * P.ease.out(k); }); });
      others.forEach(o => { st.groups[o].react = { t0: P.now }; });
      await P.wait(P.reduced ? 1 : 900); return;
    }
    car.path = st.pathOf(sd); car.pump = true;
    if (deliver) { // 약을 실어 나름 등: 그 역 승강장 앞까지 가서 섬(평평한 곳). 기다리던 무리가 반김
      const stop = st.deliverStop ? st.deliverStop[sd] : (g ? g.left - 16 - P.CARHALF : X0 + 90);
      await P.carGo(car, Math.max(stop, X0 + (st.curve || 56) + 26), { vmax: 100, a: 60, aB: 60 });
      AU.sfx('brake'); if (g) g.react = { t0: P.now, n: 8 };
      await P.wait(P.reduced ? 1 : 1200); return;
    }
    const tg = P.stageTarget(st, sd); if (st.houseStop) tg.stop = st.houseStop(sd); // 4장: 그 집 앞까지
    if (!tg.patch.length) { // 그 갈래에 아무도 없음: 안개 없이 달려가 섬
      await P.carGo(car, tg.stop, { vmax: 100, a: 60, aB: 60 }); others.forEach(o => { st.groups[o].react = { t0: P.now }; });
      await P.wait(P.reduced ? 1 : 900); return;
    }
    // 안개는 광차가 무리에 가까워질 때(멈출 자리 60칸 앞부터) 차오름 → 갈래를 타는 모습이 보임
    const fa = tg.stop - 60, fb = tg.stop - 8; let whoosh = false;
    const fogTask = () => { SV.fog = Math.max(0, Math.min(1, (car.x - fa) / (fb - fa))); if (SV.fog > 0.2 && !whoosh) { whoosh = true; AU.sfx('whoosh'); } return car.stopAt != null; };
    P.tasks.push(fogTask);
    await P.carGo(car, tg.stop, { vmax: 100, a: 70, aB: 60 });
    SV.fog = 1; await P.wait(P.reduced ? 1 : 250);
    SV.patches = tg.patch.slice();
    await P.tween(P.reduced ? 1 : 800, k => { SV.fog = 1 - k; });
    SV.fog = 0;
    others.forEach(o => { st.groups[o].react = { t0: P.now }; });
    await P.wait(P.reduced ? 1 : 900);
  }
  /** 시간 초과(망설임): 브레이크·멈춤. 노진수가 광차 뒤(선로 너머)에 나타남 */
  async function brake(st) {
    if (st.room) { AU.sfx('brake'); await P.ROOM.hesitate(st); await P.wait(P.reduced ? 1 : 500); return; }
    const car = SV.car; AU.sfx('brake'); if (st.gate) st.hesBars = true; if (st.scale) st.wobble = 1; if (st.lamp45) st.flicker = 1; if (st.keyStage) { st.keyHes = true; st.keyAt = null; } // 3장 망설임: 다리가 수평 언저리에서 흔들리다 멈춤 // 2장 망설임: 차단기 둘 다 반쯤 내려온 채 멈추고 표시등 둘 다 노랑
    car.v = 22; car.vT = 0; car.aB = 40; car.path = null; car.pump = false;
    const sparkT = () => { if (car.v > 2 && Math.random() < 0.7) P.spark(Math.round(car.x - SV.cam + (Math.random() < 0.5 ? -1 : 1) * 14), P.BY + car.y - 2); return car.v > 0; };
    P.tasks.push(sparkT);
    await new Promise(res => { const f = () => { if (car.v <= 0) { res(); return false; } return true; }; P.tasks.push(f); });
    car.pump = true;
    bubble(T('pop.brake'), car.x + 10, car.y - 40, 1100); P.puff(Math.round(car.x - SV.cam - 14), P.BY + car.y - 2); P.puff(Math.round(car.x - SV.cam + 14), P.BY + car.y - 2);
    await P.wait(500);
    if (st.lamp45) SV.ridersStay = true;
    if (!st.gate && !st.keyStage) SV.dalbi = { x: car.x - P.CARHALF - 14, y: P.YM - 8 }; // 함께 타고 있던 노진수가 광차 뒤로 내려섬(2장은 이미 신호소 곁에 서 있음)
    await P.wait(P.reduced ? 1 : 700);
  }
  function bubble(word, wx, wy, ms) { P.bubble(word, wx - SV.cam, P.BY + wy, ms, wx); }

  /** 다음 갈림길로: 안개 디더로 덮었다가, 본선(갈래가 끝난 곳)에서 광차가 다시 펌프질해 출발. 다음이 대합실이면 승강장으로 */
  async function transit(st, nextId) {
    G.state = 'transit'; hud.show = false;
    if (st.room) { // 실내 무대: 같은 방에서 다음 문항으로(광차 주행 없이 디더 전환). 다음이 대합실 문항이면 대합실로
      await P.fadeTo(1, P.reduced ? 1 : 380, 'dither', C.n2);
      if (nextId && !E.isTimed(G.D, nextId)) { G.room = true; SV.roomDalbi = true; SV.roomSoeun = G.ch === 2; SV.roomGranny = G.ch === 3; }
      else if (nextId) { const st2 = P.buildStage(G.D, E.variant(G.D, nextId, G.rec.mode), st.X0 + 820, G.rec.mode); SV.stages = [st2]; SV.stage = st2; }
      await P.fadeTo(0, P.reduced ? 1 : 380, 'dither', C.n2); P.fast = false; G.scr = sideScr; P.scene = sideScr; return;
    }
    await P.fadeTo(1, P.reduced ? 1 : 380, 'dither', C.n2);
    const car = SV.car;
    SV.fog = 0; SV.patches = []; SV.dalbi = null; SV.extraCars = []; st.leverTilt = 0; st.hesBars = false; st.wobble = 0; SV.noStand = false; st.flicker = 0; SV.noRide = null; SV.ridersStay = false;
    Object.keys(st.groups).forEach(sd => { st.groups[sd].react = null; });
    car.empty = false; car.path = null; car.x = st.end; car.y = P.YM; car.v = 0; car.ang = 0; car.pump = true;
    SV.lead = LEAD(); SV.frameStop = null; SV.camTarget = null; SV.cam = car.x - SV.lead; SV.noBack = true;
    G.scr = Object.assign({}, sideScr, { tap: () => { P.fast = true; }, key: k => { if (k === 'Enter') P.fast = true; } }); P.scene = G.scr;
    await P.fadeTo(0, P.reduced ? 1 : 380, 'dither', C.n2);
    AU.play('field_ch1');
    if (nextId && !E.isTimed(G.D, nextId)) {
      car.vT = 120; car.a = 70; car.stopAt = null;
      await P.wait(P.reduced ? 1 : 1500);
      await P.fadeTo(1, P.reduced ? 1 : 420, 'dither', C.n2);
      car.vT = 0; car.v = 0; G.room = true; SV.roomDalbi = true; SV.roomSoeun = G.ch === 2; SV.roomGranny = G.ch === 3 || G.ch === 4;
      await P.fadeTo(0, P.reduced ? 1 : 420, 'dither', C.n2);
    }
    P.fast = false; G.scr = sideScr; P.scene = sideScr;
  }

  // ───────── 대합실 문항(시간 없음) — 가운데 큰 카드 ─────────
  async function runRoom(idx, id, v) {
    const rec = G.rec;
    G.room = true; SV.roomDalbi = true; SV.roomSoeun = G.ch === 2; SV.roomGranny = G.ch === 3 || G.ch === 4; G.state = 'read'; AU.play('station');
    const restIn = !!(roomOn() && P.ROOM.rest && P.ROOM.rest(SV.stage)); // 3장 대합실 문항: 같은 실내 대합실에서 쉼(side_room.js rest) — 옛 바깥 대합실 그림 대신
    hudItem(v, idx);
    await P.say('', { pages: readingPages(v, id) });
    G.state = 'choose';
    const items = v.choices.map(c => ({ label: lab(c), key: c.key, desc: (c.card && (c.card[rec.mode] || c.card.kid)) || '', descLines: c.cardLines || null }));
    const k = await P.choose(items, { layout: 'cards', zone: 'center', ask: v.scriptAsk ? v.scriptAsk : DF(v.ask || ''), sel: -1, veil: restIn, bot: restIn ? 0.62 : (P.roomCardBot ? P.roomCardBot() : 0) }); // 카드는 대합실 사람 머리 위까지만(실내 무대 위에 뜰 땐 뒤 장면을 눌러 줌 — 규칙 9)
    const key = items[k].key; rec.choices[id] = key; Store.save(rec);
    G.state = 'scene'; AU.play('calm');
    const pages = scriptPages(scr('scene.' + id + '.' + key) || []);
    if (v.note) P.paginate(DF(v.note), { kid: rec.mode === 'kid' }).forEach(x => pages.push(x));
    if (pages.length) await P.say('', { pages });
    const nextId = G.ids[idx + 1];
    if (nextId) { await P.fadeTo(1, P.reduced ? 1 : 260, 'dither', C.n2); await P.fadeTo(0, P.reduced ? 1 : 260, 'dither', C.n2); }
    return runItem(idx + 1);
  }

  // ───────── 장 마침 · 간이역 · 1장 끝 ─────────
  async function finishChapter() {
    const rec = G.rec, D = G.D;
    const n = G.ch || 1; G.roomCh = 0; SV.soeunRide = false; SV.grannyRide = false; SV.noStand = false; SV.noRide = null;
    rec.chapterDone = Math.max(rec.chapterDone, n);
    if (n < 5 && !/jump=/.test(location.hash)) rec.resumeCh = Math.max(rec.resumeCh || 0, n + 1); // 장을 끝냈으면 다음 장부터 이어 하기
    if (n === 1) rec.route = E.decideRoute(D, rec);
    const code = E.encodeChapter(D, rec, n);
    rec.codes = rec.codes || {}; rec.codes[n] = code; Store.save(rec);
    // 대합실 → 밖 간이역(옆모습): 5호 광차가 승강장 옆에, 노진수가 곁에
    G.state = 'station'; AU.play('station'); hud.show = false;
    await P.fadeTo(1, P.reduced ? 1 : 420, 'dither', C.n2);
    stationScene();
    await P.fadeTo(0, P.reduced ? 1 : 420, 'dither', C.n2);
    hud.show = true; hud.t0 = P.now; hud.title = ''; hud.sub = T('station.name', { ch: n });
    const ids = G.ids; const pat = E.chapterPattern(D, rec, n);
    // ① 조합 글(CB1: 레버와 육교에서 다른 쪽을 골랐을 때만)
    const cb = n === 1 ? E.callbackFor(D, rec, { slot: 'station.cb', ch: 1 }, { ch: 1, pattern: pat }, true) : null; // 조합 글(CB)은 1장 대본에만 있음
    if (n === 1) G.cbShown = cb ? cb.key : null;
    if (cb) await sayKey(cb.key);
    // ② 되감기: 회색 화면에서 첫 갈림길(c1-1)을 짧게 다시 → 고른 쪽(A/B/멈춤) 대사
    await rewindFirst();
    if (n === 5) return finale5(code);
    // ③ 장 경향(별·달·등불·멈춤)
    G.state = 'station'; G.stationPat = pat;
    await sayKey('station.ch' + n + '.' + pat);
    const dB = dirList('b' + n + (n + 1)); // v5.3: 장 사이 현실 = 연출 장면(B12·B23·B34·B45, 컷 포함)
    if (!(dB && EXIT_IN_DIR[rec.mode].indexOf(n) >= 0)) await sayKey('ch' + n + '.station.exit'); // v5: 모니터 밖 줌아웃 지문(연출 장면이 같은 글을 보여 주면 건너뜀)
    Store.save(rec);
    // ④ 게임 → 현실(테두리 물러남) → 현실 정리 장면 묶음
    G.state = 'transit'; hud.show = false;
    if (dB) { await P.fadeTo(1, P.reduced ? 1 : 500, 'dither', C.n2); await playDir(dB); await realAfterDir('ch' + n + '.post'); }
    else { await leaveGame('ch' + n + '.post'); await screenRealSeq('ch' + n + '.post'); }
    // ⑤ 장 기록(장 코드) + 내 선택 — 현실 장면 위에
    G.state = 'station';
    const title = id => { const v = E.variant(D, id, rec.mode); return (v && v.title) || id; };
    const choiceLab = id => { const k = rec.choices[id]; if (k === 'H') return T('hes.label'); const v = E.variant(D, id, rec.mode); const c0 = v && v.choices.find(x => x.key === k); return c0 ? DF(c0.label) : '-'; };
    G.mine = ids.map(id => [title(id), choiceLab(id)]);
    P.a11ySay(T('station.code') + ' ' + code.split('').join(' '));
    await P.say('', { pages: P.paginate(T('station.rest')) });
    // 장 기록 판(장 코드 + 내 선택): 현실 화면(R.screen)은 덧그림을 안 그려서 판이 아예 안 보였음 → 덧그림을 그리는 화면으로 감싸고, 안내 글(대화창)을 넘긴 뒤에 띄움(대화창과 겹치지 않게)
    if (P.fade) await P.fadeTo(0, P.reduced ? 1 : 200); // 컷신 뒤에 남은 디더 막(3장 cut.4 뒤 바둑판 무늬)을 걷고
    const t0 = P.now; AU.sfx('stamp'); G.overlayUi = c => drawTicket(c, code, t0);
    { const base = P.scene; setScr({ field: c => { if (base && base.field) base.field(c); }, ui: c => { if (base && base.ui) base.ui(c); if (G.overlayUi) G.overlayUi(c); } }); }
    const hasNext = E.hasChapter(D, n + 1) && E.chapterItems(D, n + 1, rec.mode, rec.route || 'star').length;
    await P.choose([{ label: hasNext ? T('station.toNext', { next: n + 1 }) : T('station.next', { ch: n }), icon: 'right' }], { layout: 'sides' });
    G.overlayUi = null;
    if (hasNext) {
      const dOp = dirList('open' + (n + 1)); // v5.3: 2·3·4장 열기 = 연출 장면 dir.chN_open
      if (dOp) { await P.fadeTo(1, P.reduced ? 1 : 400, 'dither', C.n2); await playDir(dOp); return screenChapterOpen(true, n + 1, true); }
      await P.fadeTo(0, 1); return screenChapterOpen(true, n + 1); // 현실 방(책상 위 기기)에서 다음 장으로 줌인
    }
    await screenEnd(code);
  }
  function stationScene() {
    SV.noRide = null; SV.ridersStay = false;
    G.room = false; SV.roomDalbi = false; SV.roomSoeun = false; SV.roomGranny = false; SV.stages = []; SV.stage = null; SV.fog = 0; SV.patches = []; SV.extraCars = [];
    const car = SV.car; car.x = segX(G.ids.length); car.y = P.YM; car.v = 0; car.path = null; car.empty = false; car.ang = 0; car.stopAt = null; car.vT = 0;
    SV.stationX = car.x + 120; SV.frameStop = null; SV.camTarget = SV.stationX - Math.round(P.W / 2) + (L() ? 0 : 30); SV.cam = SV.camTarget;
    SV.dalbi = { x: SV.stationX + 46, y: P.YM - 8 };
    SV.soeun = G.ch === 2 ? { x: SV.stationX + 66, y: P.YM - 8 } : null; // 2장 간이역: 노진수와 소은이가 나란히
    SV.granny = (G.ch === 3 || G.ch === 4) ? { x: SV.stationX + 66, y: P.YM - 8 } : null; // 4장: 박시우(compKey) // 3장 간이역: 오춘자 할머니
    setScr(sideScr);
  }
  /** 되감기 시계: 화면을 회색조로 바꾸고 첫 갈림길(c1-1)을 약 3~4초로 다시 흐르게 한 뒤 대사(rewind.ch1[어른 공통] → rewind.ch1.{A|B|H}) */
  async function rewindFirst() {
    const rec = G.rec; const id = rewindItem(); const key = rec.choices[id]; if (!key) return;
    const v = E.variant(G.D, id, rec.mode); const RL = P.REAL;
    G.state = 'rewind'; RL.rewinding = true; AU.sfx('page');
    await P.tween(P.reduced ? 1 : 500, k => { P.gray = k; });
    const n = G.ch || 1;
    if (scr('rewind.ch' + n)) await sayKey('rewind.ch' + n); // 어른판 공통 도입
    // 다시 보기: 첫 갈림길 무대를 새로 세우고 광차를 빠르게 굴림
    await P.fadeTo(1, P.reduced ? 1 : 200, 'dither', '#555555');
    const X0 = segX(0); const st = P.buildStage(G.D, v, X0, rec.mode);
    SV.stationX = null; SV.dalbi = null; SV.soeun = null; SV.granny = null; SV.stages = [st]; SV.stage = st; SV.preview = null; G.curStage = st; SV.byAdj = st.byAdj || 0; SV.byCur = SV.byAdj;
    const car = SV.car; car.path = null; car.empty = false; car.manual = false; car.pump = true; car.x = st.stopX - 150; car.v = 0; car.y = P.YM; car.ang = 0;
    SV.frameStop = null; SV.camTarget = X0 - st.frame; SV.cam = SV.camTarget;
    if (st.keyStage) { SV.noRide = false; st.me = null; }
    G.roomCh = st.room || 0; // 2·3장 되감기: 그 방에서 다시(추가 손으로 돌아온 저울 / 올라간 차단기)
    await P.fadeTo(0, P.reduced ? 1 : 200, 'dither', '#555555');
    if (!st.room) await P.carGo(car, st.stopX, { vmax: 170, a: 200, aB: 200 }); else await P.wait(P.reduced ? 1 : 400);
    if (st.scale) SV.noStand = true;
    if (key === 'H') await brake(st);
    else { const ch = v.choices.find(c => c.key === key); const sd = st.sideOf(ch); await ride(st, v, { side: sd, key }); }
    let rk = key; if (n >= 4 && !scr('rewind.ch' + n + '.' + rk)) { const pat = E.chapterPattern(G.D, rec, n); rk = pat === 'pause' ? 'H' : pat === 'moon' ? 'B' : 'A'; } // 4장 c4-1 C(모른 척)처럼 대본 갈래가 없는 선택: 장 경향으로
    await sayKey('rewind.ch' + n + '.' + rk);
    // 간이역으로 돌아와 색이 돌아옴
    await P.fadeTo(1, P.reduced ? 1 : 260, 'dither', C.n2);
    SV.fog = 0; SV.patches = []; Object.keys(st.groups).forEach(sd => { st.groups[sd].react = null; });
    SV.noStand = false; G.roomCh = 0; stationScene(); RL.rewinding = false; P.gray = 0;
    await P.fadeTo(0, P.reduced ? 1 : 260, 'dither', C.n2);
  }
  function drawTicket(c, code, t0) { // 기차표: 크림 판지 + 남색 두 줄 테두리 + 장 코드 + 도장 + 내 선택(자르지 않고 모두)
    const t = P.t, u = P.u, s = P.s; const Lw = L();
    const w = Math.min(P.W * s - 8 * s, 30 * 12 * t + 30 * u);
    const mine = G.mine || []; const pc = E.prettyCode(code); const tS = Math.max(2, t - 1), tT = Math.max(2, t - 2);
    // 판이 아래 단추('○장으로')와 겹치거나 화면 밖으로 넘치지 않게: 단추 윗줄까지가 쓸 수 있는 높이
    const top = P.oy + 4 * s; const btn = P.menu && P.menu.layout === 'sides' ? P.menuRects()[0] : null; const avail = (btn ? btn.y - 2 * s : P.oy + P.H * s - 32 * s) - top;
    // 내 선택 줄: 칸 폭·글자 단에 맞춰 감싸고(자르지 않음) 줄마다 높이를 따로 잡음
    const listOf = (colW, cols, tm, maxLines) => { const lhm = P.LINE * tm; const L0 = mine.map(m => { const ls = P.wrap(m[0] + ' · ' + m[1], Math.floor(colW / tm) - (cols > 1 ? 10 : 1)); return maxLines && ls.length > maxLines ? ls.slice(0, maxLines - 1).concat([ls[maxLines - 1].replace(/.$/, '…')]) : ls; });
      const rows = []; for (let i = 0; i < L0.length; i += cols) rows.push(Math.max(...L0.slice(i, i + cols).map(l => l.length), 1) * lhm); return { L0, rows, lhm, tm, cols, colW, h: rows.reduce((a, b) => a + b, 0) }; };
    const colsM = Lw ? 2 : 1, colWm = Math.floor((w - 18 * u) / colsM);
    let k2 = t * 2, list = null, h = 0, side = false, ok = false;
    // ① 쌓기(제목 → 코드 → 안내 → 내 선택): 내 선택 글자 한 단 작게 → 코드 글자 작게 순서로 줄임
    for (const [tm, kc] of (Lw ? [[tS, t * 2], [tT, t * 2]] : [[tS, t * 2], [tT, t * 2], [tT, t]])) { k2 = kc; list = listOf(colWm, colsM, tm); h = 14 * t + 13 * k2 + 14 * t + 8 * u + 14 * t + list.h + 26 * u; if (h <= avail) { ok = true; break; } }
    // ② 가로 화면에서 그래도 넘치면(선택지 이름이 긴 4·5장 어른판): 왼쪽 = 제목·코드·안내, 오른쪽 = 내 선택 한 단
    const title = T('station.ticket') + ' · ' + T('station.name', { ch: G.ch || 1 }), hintS = T('station.codeHint');
    const wl = Math.round(w * 0.36); let titleL = [title], hintL = [hintS], leftH = 0, pcL = [pc];
    if (!ok && Lw) {
      side = true; titleL = P.wrap(title, Math.floor((wl - 14 * u) / t), true); hintL = P.wrap(hintS, Math.floor((wl - 14 * u) / tS));
      const fitK = ls => ls.every(z => P.measure(z, true) * t * 2 <= wl - 14 * u); // 코드는 큰 글자(2배) 그대로: 한 줄에 안 들면 빈칸에서 두 줄로
      if (fitK([pc])) k2 = t * 2; else if (fitK(pc.split(' '))) { k2 = t * 2; pcL = pc.split(' '); } else k2 = t;
      leftH = 8 * u + titleL.length * 14 * t + 2 * u + pcL.length * 13 * k2 + hintL.length * P.LINE * tS + 10 * u;
      for (const [tm, mx] of [[tS, 0], [tT, 0], [tT, 2], [tT, 1]]) { list = listOf(w - wl - 16 * u, 1, tm, mx); h = Math.max(leftH, 8 * u + 14 * t + list.h + 10 * u); if (h <= avail) { ok = true; break; } }
    } else if (!ok) { for (const mx of [2, 1]) { list = listOf(colWm, colsM, tT, mx); h = 14 * t + 13 * k2 + 14 * t + 8 * u + 14 * t + list.h + 26 * u; if (h <= avail) break; } } // 세로에서도 넘치면 마지막에만 말줄임
    const kk = Math.min(1, (P.now - t0) / 400);
    const x = P.ox + Math.floor((P.W * s - w) / 2); const y = top + Math.round((1 - P.ease.out(kk)) * P.H * s * 0.4);
    P.ticket(c, x, y, w, h, 'on', '#B8532A');
    [].forEach(([o, col]) => { P.rect(c, x + o * u, y + o * u, w - 2 * o * u, u, col); P.rect(c, x + o * u, y + h - (o + 1) * u, w - 2 * o * u, u, col); P.rect(c, x + o * u, y + o * u, u, h - 2 * o * u, col); P.rect(c, x + w - (o + 1) * u, y + o * u, u, h - 2 * o * u, col); });
    const drawList = (lx, ly) => { let ry = ly; list.L0.forEach((ls, i) => { const col = i % list.cols, row = Math.floor(i / list.cols); if (col === 0 && i > 0) ry += list.rows[row - 1];
      ls.forEach((ln, j) => { const cut = mine[i][0].length; const xx = lx + col * list.colW, yy2 = ry + j * list.lhm; if (j === 0 && ln.length > cut) { const tw = P.measure(ln.slice(0, cut)) * list.tm; P.text(c, ln.slice(0, cut), xx, yy2, list.tm, C.pl1); P.text(c, ln.slice(cut), xx + tw, yy2, list.tm, C.navy, true); } else P.text(c, ln, xx, yy2, list.tm, j === 0 ? C.pl1 : C.navy, j > 0); }); }); };
    const stamp = (cx, cy) => { const sk = P.now - t0 - 450; if (sk <= 0) return; const big = sk < 120 && !P.reduced; const r = (big ? 15 : 13) * u; for (let a = 0; a < 48; a++) { const an = a / 48 * Math.PI * 2; P.rect(c, Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r), 2 * u, 2 * u, C.l1); } P.text(c, String(G.ch || 1), cx - 3 * t, cy - 6 * t, t, C.l1, true); };
    let yy = y + 8 * u;
    if (side) {
      titleL.forEach(ln => { P.text(c, ln, x + 9 * u, yy, t, C.navy, true); yy += 14 * t; }); yy += 2 * u;
      pcL.forEach(ln => { P.text(c, ln, x + 9 * u, yy, k2, C.navy, true); yy += 13 * k2; });
      hintL.forEach(ln => { P.text(c, ln, x + 9 * u, yy, tS, C.pl2); yy += P.LINE * tS; });
      if (y + h - yy > 34 * u) stamp(x + wl - 24 * u, y + h - 20 * u);
      P.rect(c, x + wl, y + 9 * u, u, h - 18 * u, C.pl3); // 단 사이 줄
      P.text(c, T('station.mine'), x + wl + 8 * u, y + 8 * u, t, C.pl2, true); drawList(x + wl + 8 * u, y + 8 * u + 14 * t);
      return;
    }
    P.text(c, title, x + 9 * u, yy, t, C.navy, true); yy += 14 * t + 2 * u;
    const cw = P.measure(pc, true) * k2; P.text(c, pc, x + Math.floor((w - cw) / 2), yy, k2, C.navy, true); yy += 13 * k2;
    P.text(c, hintS, x + 9 * u, yy, t, C.pl2); yy += 14 * t + 4 * u;
    P.rect(c, x + 9 * u, yy, w - 18 * u, u, C.pl3); yy += 4 * u;
    P.text(c, T('station.mine'), x + 9 * u, yy, t, C.pl2, true); yy += 14 * t;
    drawList(x + 9 * u, yy);
    stamp(x + w - 22 * u - (G.gearW || 0), y + 22 * u);
  }
  async function screenEnd(code) {
    G.state = 'end'; hud.show = false;
    const car = SV.car;
    // 현실 장면 위에 끝 판(장 기록 화면 구조는 그대로)
    if (car) { car.vT = 0; car.stopAt = null; car.manual = false; }
    await P.say(T('end.say'));
    const t0 = P.now;
    const n = G.ch || 1;
    G.overlayUi = c => { const t = P.t, u = P.u, s = P.s; const k = t * 2; const tt = T('end.title', { ch: n }), sub = T('end.sub', { next: n + 1 }), pc = E.prettyCode(code);
      const w = Math.max(P.measure(tt, true) * k, P.measure(sub) * t, P.measure(pc, true) * t) + 28 * u, h = 13 * k + 2 * 14 * t + 22 * u;
      const x = P.ox + Math.floor((P.W * s - w) / 2), y = P.oy + 26 * s + Math.round((1 - P.ease.out(Math.min(1, (P.now - t0) / 500))) * -40 * s);
      P.board(c, x, y, w, h, u); P.text(c, tt, x + Math.floor((w - P.measure(tt, true) * k) / 2), y + 8 * u, k, C.cream, true, { outline: C.n2, shadow: C.l1 });
      P.text(c, sub, x + Math.floor((w - P.measure(sub) * t) / 2), y + 10 * u + 13 * k, t, C.l4, false, { shadow: C.w0 });
      P.text(c, pc, x + Math.floor((w - P.measure(pc, true) * t) / 2), y + 12 * u + 13 * k + 14 * t, t, C.cream, true, { shadow: C.w0 }); };
    const i = await P.choose([{ label: T('end.again') }, { label: T('end.replay', { ch: n }) }], { layout: 'sides' });
    G.overlayUi = null; SV.stationX = null; SV.dalbi = null; SV.soeun = null; SV.granny = null;
    await P.fadeTo(1, 400);
    P.REAL.frameOn = false;
    if (i === 0) { G.rec = null; SV.car = null; screenTitle(); }
    else if (n > 1) { P.REAL.frameOn = false; setScr(P.REAL.screen); await P.fadeTo(0, 1); await screenChapterOpen(true, n); } // 그 장만 다시(앞 장 기록·노선은 그대로)
    else { G.rec = E.newRecord({ nick: G.HERO_NAME, nickAuto: false, mode: G.rec.mode, speed: G.rec.speed, tts: G.rec.tts, room: '' }); Store.save(G.rec); await screenRealSeq('ch1.pre'); await screenChapterOpen(true); }
  }

  // ⑨ 철학자 도감 — 철학자(얼굴 액자·판단)와 조사 결과를 한 화면에
  const BADGE = { foot: 'pen', thomson: 'rails', bentham: 'scale', kant: 'star', mill: 'book', singer: 'hand', aristotle: 'target', rawls: 'scale' };
  P.addIcon('pen', ['.....##', '....#+#', '...#+#.', '..#+#..', '.#+#...', '.##....', '#......']);
  P.addIcon('rails', ['#.....#', '#######', '#.....#', '#######', '#.....#', '#######', '#.....#']);
  P.addIcon('book', ['###.###', '#+#.#+#', '#+#.#+#', '#+#.#+#', '#+###+#', '#######']);
  P.addIcon('scale', ['...#...', '#######', '#..#..#', '#..#..#', '++.#.++', '...#...', '.#####.']);
  P.addIcon('star', ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '#.....#']);
  P.addIcon('hand', ['.#.#.#.', '.#.#.#.', '.#####.', '#######', '.#####.', '..###..']);
  P.addIcon('target', ['.#####.', '#.....#', '#.###.#', '#.#+#.#', '#.###.#', '#.....#', '.#####.']);
  function medal(c, x, y, r, icon) {
    const u = P.u;
    for (let yy = -r; yy <= r; yy += u) for (let xx = -r; xx <= r; xx += u) { const d = Math.sqrt(xx * xx + yy * yy); if (d > r) continue; P.rect(c, x + xx, y + yy, u, u, d > r - 2 * u ? C.n2 : d > r - 5 * u ? (yy < 0 ? C.l3 : C.l1) : d > r - 6 * u ? C.w0 : C.navy); }
    const k = Math.max(u, Math.floor(r / 7)); P.icon(c, icon, x - Math.floor(7 * k / 2), y - Math.floor(P.iconH(icon) * k / 2), k, C.l3, C.l4);
  }
  const face = id => P.F['phil_' + id] ? 'phil_' + id : (P.F.phil_generic ? 'phil_generic' : null); // 초상이 아직 없는 철학자 = 자리 초상(실루엣)
  /** 액자(대합실 벽 액자): 얼굴 그림이 있으면 얼굴(2배 촘촘), 없으면 메달 */
  // 11/29: 초상은 맨 처음 일러스트(80×90, 2배 촘촘). 액자 칸 수는 40×45, 그림 한 칸 = 액자 칸의 절반
  const PW = 40, PH = 45;
  const ARGCROP = { x: 7, y: 3, c: 66, eye: 40 };
  /** 초상 정사각형(inner×inner, 화면 px)에 얼굴: 배율 k ≥ u. 칸이 작으면 눈 둘레만 잘라 냄 */
  function drawFaceSq(c, nm, id, x, y, inner, flip, lean) {
    const fr = P.F[nm]; if (!fr) return; const u = P.u; lean = lean || 0;
    const cr = nm.startsWith('arg_') ? ARGCROP : ((window.FACE_CROP || {})[id] || { x: 5, y: 3, c: 38, eye: 24 });
    const k = Math.max(u / 2, Math.floor(2 * inner / cr.c) / 2); const reg = Math.min(fr[2], Math.floor(inner / k));
    let sx = Math.round(cr.x + cr.c / 2 - reg / 2), sy = reg >= cr.c ? cr.y - Math.round((reg - cr.c) * 0.35) : Math.round((cr.eye || cr.y + cr.c * 0.5) - reg * 0.48);
    sx = Math.max(0, Math.min(fr[2] - reg, sx)); sy = Math.max(0, Math.min(fr[3] - reg, sy));
    const rh = Math.min(reg, fr[3] - sy); const off = Math.floor((inner - reg * k) / 2);
    if (flip) { c.save(); c.translate(x + inner, 0); c.scale(-1, 1); c.drawImage(P.img, fr[0] + sx, fr[1] + sy, reg, rh, off - lean, y + off, reg * k, rh * k); c.restore(); }
    else c.drawImage(P.img, fr[0] + sx, fr[1] + sy, reg, rh, x + off + lean, y + off, reg * k, rh * k);
  }
  G.drawFaceSq = drawFaceSq;
  /** 사람 스프라이트를 작은 칸에: 배율 ≥ u 를 지키고, 다 안 들면 윗몸(머리부터)만 */
  function drawUpper(c, src, sx0, sy0, sw, sh, x, y, box) {
    const u = P.u; const k = Math.max(u, Math.floor(box / sh)); const rows = Math.min(sh, Math.floor(box / k)), cols = Math.min(sw, Math.floor(box / k));
    const cx = sx0 + Math.floor((sw - cols) / 2);
    c.drawImage(src, cx, sy0, cols, rows, x + Math.floor((box - cols * k) / 2), y + box - rows * k, cols * k, rows * k);
  }
  G.drawUpper = drawUpper; G.DF = DF; G.portrait = (c, x, y, fk, id) => portrait(c, x, y, fk, id); G.thumb = (c, x, y, sz, id, on) => thumb(c, x, y, sz, id, on);
  function portrait(c, x, y, fk, id) {
    if (P.ink) return P.offPaper(() => portrait(c, x, y, fk, id));
    const u = P.u, b = 4 * u; const w = PW * fk + 2 * b, h = PH * fk + 2 * b;
    P.board(c, x, y, w, h, u); P.rect(c, x + b - u, y + b - u, PW * fk + 2 * u, PH * fk + 2 * u, C.n2); P.rect(c, x + b, y + b, PW * fk, PH * fk, C.pl0);
    for (let yy = 0; yy < PH * fk; yy += 2 * u) for (let xx = ((yy / u) % 4 ? 0 : u); xx < PW * fk; xx += 4 * u) P.rect(c, x + b + xx, y + b + yy, u, u, C.pl1);
    const f = face(id);
    if (f) { const fr = P.F[f]; const hk = fk / 2; c.drawImage(P.img, fr[0], fr[1], fr[2], fr[3], x + b + Math.floor((PW * fk - fr[2] * hk) / 2), y + b + PH * fk - fr[3] * hk, fr[2] * hk, fr[3] * hk); }
    else medal(c, x + Math.floor(w / 2), y + Math.floor(h / 2), Math.floor(Math.min(PW, PH) * fk / 2) - 6 * u, BADGE[id] || 'star');
    return { w, h };
  }
  function thumb(c, x, y, sz, id, on) {
    if (P.ink) return P.offPaper(() => thumb(c, x, y, sz, id, on));
    const u = P.u; P.rr(c, x, y, sz, sz, on ? C.l2 : C.n2, u); P.rect(c, x + 2 * u, y + 2 * u, sz - 4 * u, sz - 4 * u, on ? C.w1 : C.n3);
    const f = face(id); const inner = sz - 4 * u;
    if (f) drawFaceSq(c, f, id, x + 2 * u, y + 2 * u, inner); // 얼굴 자르기 기준(tools/face_crop.py) — 배율 ≥ u
    else medal(c, x + Math.floor(sz / 2), y + Math.floor(sz / 2), Math.floor(sz / 2) - 5 * u, BADGE[id] || 'star');
  }
  async function screenDex(v, myKey, nextLabel, itemId) {
    G.state = 'dex'; AU.play('calm');
    const phils = (v.philosophers || []).slice(0, 4);
    const mode = G.rec.mode;
    // 조사 수치: stats_research.json(원출처 확인 verified / 2차 인용 secondary, similar = 비슷한 질문). 수치 없음(none) → 큰 논쟁판
    const SR = window.STATS_RESEARCH || { items: [], studies: {} };
    const rItem = (SR.items || []).find(it => it.id === itemId && (it.mode === mode || it.mode === 'both'));
    // 막대 숫자는 바로 위 글에 나온 숫자와 같아야 함: 어린이판 = 글 속 '100명 가운데 N명', 어른판 = 첫 보기 비율(글이 다른 보기를 말하는 조사만 따로)
    const ADULT_PCT = { 'cohn2019.wallet': 51, 'frohlich1992.veil': 75, 'piaget1932.immanent': 75 };
    const statNum = sd => { const k = Object.keys(SR.studies).find(q => SR.studies[q] === sd); const m0 = mode === 'kid' && /가운데 (?:약 )?(\d+)(?:명|개)/.exec((sd.screen && sd.screen.kid) || ''); return m0 ? +m0[1] : ADULT_PCT[k] != null ? ADULT_PCT[k] : (sd.choices && sd.choices[0] && sd.choices[0].pct) || 0; };
    const debateBig = !rItem || rItem.status === 'none' || !(rItem.stats || []).length;
    const stats = debateBig ? [] : rItem.stats.map(k => SR.studies[k]).filter(sd => sd && (sd.certainty === 'verified' || sd.certainty === 'secondary') && !(mode === 'kid' && sd.screen && sd.screen.kidHide)).slice(0, 4).map(sd => ({
      label: DF((sd.screen && (sd.screen[mode] || sd.screen.kid)) || sd.question || ''), value: statNum(sd), unit: mode === 'kid' && /가운데 (약 )?\d+개/.test((sd.screen && sd.screen.kid) || '') ? '개' : mode === 'kid' ? '명' : '%',
      src: (sd.study || '').split('.')[0].replace(/\s*\(.*$/, '') + ' ' + ((/\((\d{4})\)/.exec(sd.study || '') || [])[1] || '') + (sd.similar ? ' · ' + T('stat.similar') : '') + (sd.certainty === 'secondary' ? ' ' + T('stat.secondary') : ''),
      secondary: sd.certainty === 'secondary' }));
    const dT0 = P.now;
    const st = { page: 0, sv: 0, svPages: 1, fold: 0 };
    const pickLabel = pick => { if (!pick) return ''; if (/split|갈림/i.test(pick)) return T('phil.split'); const c0 = v.choices.find(x => x.key === pick.toUpperCase()); if (c0) return DF(c0.label); const ks = pick.toUpperCase().split(/[|,\/]/).map(x => x.trim()).filter(k0 => v.choices.some(x => x.key === k0)); if (ks.length > 1) return sidesD.filter(sd => ks.indexOf(sd.key) >= 0).map(sd => sd.mark).join(' · ') + ' ' + T('phil.both'); return ks.length ? DF(v.choices.find(x => x.key === ks[0]).label) : T('phil.split'); };
    const sideIcon = key => { const c0 = v.choices.find(x => x.key === key); return !c0 ? null : ({ up: 'bup', mid: 'bmid', down: 'bdn' })[G.curStage ? G.curStage.sideOf(c0.side) : 'mid'] || null; };
    const myCh = v.choices.find(x => x.key === myKey);
    const myLabel = myKey === 'H' ? T('hes.label') : myCh ? DF(myCh.label) : myKey;
    let resolveNext; const next = new Promise(r => { resolveNext = r; });
    const nPh = phils.length; const turn = d => { st.page = (st.page + d + nPh) % nPh; AU.sfx('page'); if (/^phil/.test(P.focusId)) P.focusId = 'phil' + st.page; };
    // ── 철학자 논쟁판(기획 v4 4.9): 편마다 철학자가 마주 보고 한 줄씩. [저작] = 말풍선, [생각대로라면] = 생각 구름. 내 편 끝에 나와 노진수
    const allPh = (v.philosophers || []);
    const order2 = v.choices.map(c0 => ({ key: c0.key, side: G.curStage ? G.curStage.sideOf(c0) : 'mid' })).sort((a, b) => ({ up: 0, mid: v.choices.length === 2 ? 0 : 1, down: 2 })[a.side] - ({ up: 0, mid: v.choices.length === 2 ? 0 : 1, down: 2 })[b.side]);
    const sidesD = order2.map((o, i) => ({ key: o.key, mark: v.choices.length === 2 ? (i === 0 ? '▲' : '▼') : ({ up: '▲', mid: '●', down: '▼' })[o.side], label: DF((v.choices.find(x => x.key === o.key) || {}).label || ''), ph: allPh.filter(p => E.pickMatches(p.pick, o.key) && !/split|갈림/i.test(p.pick)) }));
    const splitPh = allPh.filter(p => /split|갈림/i.test(p.pick));
    const lines = []; const firstSent = str => { const m0 = /^(.*?[.!?])(\s|$)/.exec(DF(str || '')); return (m0 ? m0[1] : DF(str || '')).trim(); };
    const maxTurn = Math.max(...sidesD.map(sd => sd.ph.length), 0);
    for (let r = 0; r < Math.min(2, maxTurn); r++) sidesD.forEach((sd, si) => { const p0 = sd.ph[r]; if (p0) lines.push({ si, id: p0.id, text: firstSent(p0.line), work: /저작|work/.test(p0.basis) }); });
    if (splitPh[0]) lines.push({ si: -1, id: splitPh[0].id, text: firstSent(splitPh[0].line), work: false });
    const argFace = id => P.F['arg_' + id] ? 'arg_' + id : (P.F['phil_' + id] ? 'phil_' + id : (P.F.phil_generic ? 'phil_generic' : null));
    const faceAt = (...a) => P.offPaper(() => faceAt0(...a));
    function faceAt0(c, id, x, y, sz, flip, lean) { // 얼굴 자르기 기준(FACE_CROP) 정사각형을 sz칸에 정수 배율로, 마주 보게 좌우 뒤집기
      const nm = argFace(id); const u = P.u; P.rr(c, x, y, sz, sz, C.n2, u); P.rect(c, x + u, y + u, sz - 2 * u, sz - 2 * u, C.n3);
      if (!nm) { P.text(c, ((G.D.names && G.D.names[id]) || id).slice(0, 1), x + Math.floor(sz / 2) - 6 * P.t, y + Math.floor(sz / 2) - 7 * P.t, P.t, C.cream, true); return; }
      if (flip) { c.save(); c.translate(x + sz, 0); c.scale(-1, 1); drawFaceSq(c, nm, id, u, y + u, sz - 2 * u, false, -lean); c.restore(); } else drawFaceSq(c, nm, id, x + u, y + u, sz - 2 * u, false, lean);
    }
    const quoteOf = q => ((G.D.names && G.D.names[q.id]) || q.id) + (q.work ? ': ' : ' (' + T('phil.guess') + '): ') + q.text;
    const quoteRows = (w, t2) => Math.max(2, Math.min(4, ...[Math.max(2, ...lines.map(q => P.wrap(quoteOf(q), Math.floor((w - 8 * P.u) / t2)).length))])); // 말이 중간에 끊기지 않게 가장 긴 말에 맞춘 줄 수
    function bubbleBox(c, x, y, w, txt, t2, work, toLeft) {
      const u = P.u; const ls = P.wrap(txt, Math.floor((w - 8 * u) / t2)).slice(0, 4); const h = ls.length * P.LINE * t2 + 6 * u;
      if (work) { P.rr(c, x, y, w, h, C.n2, u); P.rr(c, x + u, y + u, w - 2 * u, h - 2 * u, C.cream, u); const tx = toLeft ? x + 6 * u : x + w - 9 * u; P.rect(c, tx, y + h - u, 3 * u, 2 * u, C.n2); P.rect(c, tx + u, y + h - u, u, u, C.cream); P.icon(c, 'book', x + w - 9 * u, y + h - 8 * u, 1, C.pl2, C.pl3); }
      else { P.rr(c, x, y, w, h, C.n2, 2 * u); P.rr(c, x + u, y + u, w - 2 * u, h - 2 * u, C.p2, 2 * u); const tx = toLeft ? x + 6 * u : x + w - 10 * u; P.rect(c, tx, y + h + u, 3 * u, 3 * u, C.p2); P.rect(c, tx + (toLeft ? -3 : 4) * u, y + h + 5 * u, 2 * u, 2 * u, C.p2); }
      ls.forEach((ln, j) => P.text(c, ln, x + 4 * u, y + 3 * u + j * P.LINE * t2, t2, C.navy));
      return h;
    }
    function drawDebate(c, x, y, w, h, big) { // 편마다 한 줄(▲ 편 → ▼ 편 → 갈림): 첫 편은 오른쪽을, 다른 편은 왼쪽을 보며 마주함
      const u = P.u, t = P.t, t2 = Math.max(2, t - 1), lh2 = P.LINE * t2;
      P.text(c, T(big ? 'debate.title' : (mode === 'kid' ? 'stat.phHead.kid' : 'stat.phHead.adult')), x, y, t2, C.l2, true);
      const rowsD = sidesD.map((sd, i) => ({ sd, si: i })).concat(splitPh.length ? [{ sd: { mark: '?', label: T('debate.split'), ph: splitPh, split: true }, si: -1 }] : []);
      if (!big) { // 작은 논쟁판: 한 줄에 편 표지 + 얼굴(말풍선 없음)
        const sz = Math.max(14 * u, Math.min(h - lh2 - 4 * u, 22 * u)); let fx = x; const ry = y + lh2 + 2 * u;
        rowsD.forEach(rw => {
          const mine = (!rw.sd.split && rw.sd.key === myKey) || (rw.sd.split && myKey === 'H');
          const cnt = Math.min(4, rw.sd.ph.length) + (mine ? 1 : 0); const gw = 14 * t2 + (cnt ? cnt * (sz + u) : 8 * t2) + 3 * u;
          if (fx + gw <= x + w + 2 * u) P.rr(c, fx - 3 * u, ry - 2 * u, gw + 2 * u, sz + 4 * u, C.n2, u); // 묶음 판
          P.text(c, rw.sd.mark, fx, ry + Math.floor((sz - 12 * t2) / 2), t2, rw.sd.split ? C.pl3 : C.l3, true); fx += 14 * t2;
          if (!cnt) { P.text(c, '–', fx, ry + Math.floor((sz - 12 * t2) / 2), t2, C.pl2); fx += 8 * t2; }
          rw.sd.ph.slice(0, 4).forEach(p0 => { if (fx + sz <= x + w) faceAt(c, p0.id, fx, ry, sz, rw.si !== 0, 0); fx += sz + u; });
          if (mine && fx + sz <= x + w) { const dc = P.driverCanvas(); drawUpper(c, dc, 0, 0, dc.width, dc.height, fx, ry, sz); fx += sz + u; }
          fx += 8 * u;
        });
        return;
      }
      const el = P.now - dT0; const enter = P.reduced ? 1 : Math.min(1, el / 600);
      const step = big && lines.length ? Math.floor(Math.max(0, el - 600) / 1300) : -1; const cur = step >= 0 ? lines[step % lines.length] : null;
      // 말풍선 자리(큰 판: 위 2줄) → 그 아래 편 줄들
      const bubH = big ? quoteRows(w - 2 * u, t2) * lh2 + 14 * u : 0; const top = y + lh2 + 2 * u + bubH;
      const rowH = Math.floor((y + h - top) / Math.max(1, rowsD.length));
      const stack = rowH >= lh2 + 28 * u; // 편 이름을 얼굴 줄 위에 한 줄로(긴 이름이 잘리지 않게). 높이가 모자라면 얼굴 옆 칸에
      const sz = Math.max(16 * u, Math.min(rowH - 4 * u - (stack ? lh2 : 0), big ? 40 * u : 22 * u));
      const labW = stack ? -4 * u : Math.min(Math.floor(w * 0.42), 72 * t2); let speakerPos = null;
      rowsD.forEach((rw, ri) => {
        const ry0 = top + ri * rowH, ry = stack ? ry0 + lh2 : ry0; const faceRight = rw.si === 0;
        let lab0 = P.wrapBal(rw.sd.mark + ' ' + rw.sd.label, Math.floor((stack ? w : labW) / t2), true); const maxL = stack ? 1 : Math.max(2, Math.floor(rowH / lh2));
        if (lab0.length > maxL) { lab0 = P.wrap(rw.sd.mark + ' ' + rw.sd.label, Math.floor((stack ? w : labW) / t2), true).slice(0, maxL); lab0[maxL - 1] = lab0[maxL - 1].replace(/.$/, '…'); }
        lab0.forEach((ln, j) => P.text(c, ln, x, (stack ? ry0 : ry + Math.floor((sz - lab0.length * lh2) / 2)) + j * lh2, t2, rw.sd.split ? C.pl3 : C.l3, true));
        const mine = (!rw.sd.split && rw.sd.key === myKey) || (rw.sd.split && myKey === 'H');
        const list = rw.sd.ph.slice(0, 4).map(p0 => ({ id: p0.id })); if (mine) list.push({ me: true }, { guide: true });
        const slide = Math.round((1 - P.ease.out(enter)) * (faceRight ? -1 : 1) * 10 * u);
        list.forEach((q, j) => {
          const fx = x + labW + 4 * u + j * (sz + 3 * u) + slide; if (fx + sz > x + w) return;
          const speaking = cur && q.id && cur.id === q.id; const lean = speaking ? 2 * u : 0;
          if (speaking) speakerPos = { x: fx, y: ry, sz };
          if (q.me) { const dc = P.driverCanvas(); drawUpper(c, dc, 0, 0, dc.width, dc.height, fx, ry, sz); P.icon(c, 'tri', fx + Math.floor(sz / 2) - 3 * u, ry - 3 * u, u, C.l4); return; }
          if (q.guide) { const gn = P.F.npc_no_idle2 ? 'npc_no_idle2' : 'v2_p_master_idle4'; const f = P.F[gn]; if (f) { const nf = gn === 'npc_no_idle2' ? 2 : 4; drawUpper(c, P.img, f[0], f[1], Math.floor(f[2] / nf), f[3], fx, ry, sz); } return; }
          faceAt(c, q.id, fx, ry, sz, !faceRight, faceRight ? lean : -lean);
          if (speaking && !P.reduced && (el - 600) % 1300 < 300) { P.rect(c, fx + sz - 3 * u, ry - 6 * u, 2 * u, 4 * u, C.l3); P.rect(c, fx + sz - 3 * u, ry - u, 2 * u, u, C.l3); } // '!'
        });
      });
      if (big && cur) {
        const by = y + lh2 + 2 * u; const bw2 = w - 2 * u;
        const bh2 = bubbleBox(c, x, by, bw2, quoteOf(cur), t2, cur.work, true);
        if (speakerPos) { const tx = speakerPos.x + Math.floor(speakerPos.sz / 2); for (let yy = by + bh2 + u; yy < speakerPos.y - 2 * u; yy += 3 * u) P.rect(c, tx, yy, u, u, cur.work ? C.cream : C.p2); }
      }
    }
    await P.fadeTo(1, 300);
    hud.show = false;
    G.overlayUi = P.onPaper(c => { // 펼친 수첩: 왼쪽 = 철학자, 오른쪽 = 조사·논쟁
      const t = P.t, u = P.u, s = P.s, lh = P.LINE * t; const m = 2 * s; const t2 = Math.max(2, t - 1), lh2 = P.LINE * t2;
      const Wp = P.W * s - 2 * m, Hp = P.H * s - 2 * m;
      const drop = Math.round(P.ease.in(st.fold) * (Hp + 2 * m)); // 접혀 내려가기
      const x0 = P.ox + m, y0 = P.oy + m + drop;
      P.win(c, x0, y0, Wp, Hp);
      const ix = x0 + (P.WB + 4) * u, iw = Wp - 2 * (P.WB + 4) * u; const top = y0 + (P.WB + 3) * u;
      const Lw = P.layout === 'L';
      // 머리줄: 문항 이름 + 철학자 쪽 ◀ n/N ▶
      const head = v.title;
      const k = Math.ceil(t * 0.75); const bw = Math.max(14 * s, 12 * t); const bh = 12 * t + 6 * u;
      const pr = `${st.page + 1}/${nPh}`; const pw = P.measure(pr) * t;
      const rx = Math.min(ix + iw - bw, P.ox + P.W * s - 2 * s - (G.gearW || 0) - bw - 2 * u), lx = rx - pw - 6 * u - bw; // 톱니와 겹치지 않게
      [[lx, 'left', -1, 'prev'], [rx, 'right', 1, 'next']].forEach(([bx, ic, d, id]) => { P.rr(c, bx, top - 2 * u, bw, bh, C.n2, u); P.rect(c, bx + u, top - u, bw - 2 * u, bh - 2 * u, C.n3); P.icon(c, ic, bx + Math.floor((bw - 4 * k) / 2), top - 2 * u + Math.floor((bh - 7 * k) / 2), k, C.l3); P.hit(bx, top - 2 * u, bw, bh, () => turn(d), id); });
      P.text(c, pr, lx + bw + 3 * u, top, t, C.cream);
      { // 긴 문항 이름(세로 폰)은 쪽 단추 밑으로 들어가지 않게: 작은 글자 → 작은 글자 두 줄
        const hw = lx - 5 * u - ix; const hk = P.measure(head, true) * t <= hw ? t : t2; const hl = P.wrapBal(head, Math.floor(hw / hk), true).slice(0, 2); const hp = 13 * hk;
        hl.forEach((ln, i) => P.text(c, ln, ix, top + Math.floor((12 * t - (hl.length - 1) * hp - 12 * hk) / 2) + i * hp, hk, C.l3, true)); }
      let y = top + bh + 2 * u; P.rect(c, ix, y, iw, u, C.pl1); y += 4 * u;
      const bottomH = Math.max(lh + 10 * u, 22 * s); const by = y0 + Hp - (P.WB + 3) * u - bottomH; const bodyBottom = by - 6 * u;
      // 철학자 칸과 조사 칸 나누기: 가로 = 왼쪽/오른쪽, 세로 = 위/아래
      const colW = Lw ? Math.floor(iw * (debateBig ? 0.5 : 0.6)) : iw;
      const p = phils[st.page]; // (메달 줄은 아래)
      const slot = Math.max(38 * u + 4 * u, Math.min(Math.floor((colW - (nPh - 1) * 4 * u) / Math.max(nPh, 4)), Lw ? 30 * s : 26 * s)); // 얼굴 자르기 칸(64) + 테두리가 다 들어가게
      let phBottom; // 철학자 칸 아래 끝
      const svTop0 = Lw ? y : null;
      // 세로: 조사 칸 높이를 먼저 잡음(조사 1개 ≈ 라벨 2줄 + 막대 + 출처 2줄)
      const svNeed = lh + 2 * lh + (t * 3 + 6 * u) + 2 * lh2 + 6 * u;
      if (Lw) phBottom = bodyBottom;
      else { // 세로: 철학자 칸을 내용 높이만큼만(남는 자리는 조사 칸으로)
        const fk0 = Math.max(u, Math.min(Math.floor(colW * 0.46 / (PW + 8)), 4 * u)); const fw0 = PW * fk0 + 8 * u, fh0 = PH * fk0 + 8 * u + 12 * t + 10 * u;
        const rw0 = colW - fw0 - 6 * u; const besideRows = Math.max(0, Math.floor((fh0 - 3 * lh) / lh));
        const allL = P.wrap(DF((p && p.line) || ''), Math.floor(rw0 / t)); const restN = Math.max(0, allL.length - besideRows);
        const restL = restN ? P.wrap(allL.slice(besideRows).join(' '), Math.floor(colW / t)).length : 0;
        const need = y + fh0 + restL * lh + 10 * u + slot;
        phBottom = Math.max(Math.min(need, bodyBottom - svNeed), y + fh0 + slot + 8 * u);
      }
      const stripY = phBottom - slot;
      let sx = ix + Math.floor((colW - (nPh * slot + (nPh - 1) * 4 * u)) / 2);
      phils.forEach((q, i) => { thumb(c, sx, stripY, slot, q.id, i === st.page); if (E.pickMatches(q.pick, myKey)) P.icon(c, 'ttor', sx + slot - 7 * u, stripY + slot - 8 * u, u, C.l2, C.cream); P.hit(sx, stripY, slot, slot, () => { if (st.page !== i) { st.page = i; AU.sfx('page'); } }, 'phil' + i); sx += slot + 4 * u; });
      if (p) {
        const room = stripY - 6 * u - y; // 액자 + 글이 들어갈 높이
        const fk = Math.max(u, Math.min(Math.floor((Lw ? colW * 0.42 : colW * 0.46) / (PW + 8)), Math.floor((room - 12 * t - 12 * u) / (Lw ? PH + 2 : PH * 1.55)), 4 * u));
        const pf = portrait(c, ix, y, fk, p.id);
        const nm = (G.D.names && G.D.names[p.id]) || p.id; let nt = t; while (nt > 2 && P.measure(nm, true) * nt + 8 * u > pf.w) nt--; const nw = Math.max(pf.w, P.measure(nm, true) * nt + 8 * u); const nameH = 12 * t + 8 * u; // 긴 이름(아리스토텔레스)은 한 단 작은 글자로 액자 폭 안에
        const nbx = Math.max(ix - 2 * u, ix + Math.floor((pf.w - nw) / 2));
        P.board(c, nbx, y + pf.h - 2 * u, nw, nameH, u); P.text(c, nm, nbx + Math.floor((nw - P.measure(nm, true) * nt) / 2), y + pf.h + 2 * u + Math.floor((12 * t - 12 * nt) / 2), nt, C.cream, true, { shadow: C.w0 });
        // 오른쪽(액자 옆): 도장·고른 쪽·출처
        const rx0 = ix + pf.w + 6 * u; const rw = ix + colW - rx0; let ry = y;
        const k2 = Math.ceil(t * 0.75);
        const work = /저작|work/.test(p.basis), guess = /생각|guess|infer/.test(p.basis);
        if (work || guess) { const lab = work ? T('phil.work') : T('phil.guess'); const w2 = P.measure(lab) * t + 10 * k2; P.rr(c, rx0, ry, w2 + 6 * u, 12 * t + 6 * u, work ? C.l1 : C.sk1, u); P.rect(c, rx0 + u, ry + u, w2 + 4 * u, 12 * t + 4 * u, C.navy); P.icon(c, work ? 'stamp' : 'cloud', rx0 + 3 * u, ry + 3 * u + Math.floor((12 * t - 6 * k2) / 2), k2, work ? C.l2 : C.sk2); P.text(c, lab, rx0 + 3 * u + 9 * k2, ry + 3 * u, t, work ? C.l2 : C.sk2); ry += 12 * t + 10 * u; }
        const pk = /split|갈림/i.test(p.pick) ? null : sideIcon(p.pick.toUpperCase());
        let kp = t, pl = P.wrap(pickLabel(p.pick), Math.floor((rw - 10 * k2) / t), true); if (pl.length > 2) { kp = t2; pl = P.wrap(pickLabel(p.pick), Math.floor((rw - 10 * k2) / t2), true); }
        if (pk) P.icon(c, pk, rx0, ry + Math.floor((12 * t - 7 * k2) / 2), k2, C.l3);
        pl.forEach((ln, i) => P.text(c, ln, rx0 + (pk ? 9 * k2 : 0), ry + i * P.LINE * kp, kp, C.l3, true)); ry += pl.length * P.LINE * kp;
        if (E.pickMatches(p.pick, myKey)) { P.icon(c, 'ttor', rx0, ry + Math.floor((12 * t - 6 * k2) / 2), k2, C.l2, C.cream); P.text(c, T('phil.same'), rx0 + 7 * k2, ry, t, C.pl3); ry += lh; }
        if (mode === 'adult' && p.source) P.wrap(p.source, Math.floor(rw / t2)).forEach(ln => { if (ry + lh2 <= y + pf.h) { P.text(c, ln, rx0, ry, t2, C.pl3); ry += lh2; } });
        // 글: 액자 옆에 이어서, 넘치면 액자 아래 전체 너비. 칸을 넘지 않게 자르고 ▼(쪽 넘김) 표시
        const full = DF(p.line || ''); ry += 2 * u; const colB = stripY - 4 * u; // 액자 옆 기둥에 다 들어가면 그대로(가로는 작은 글자까지 봄) — 끝 낱말 몇 개만 액자 밑으로 떨어지지 않게
        const kc = (Lw ? [t, t2, Math.max(2, t2 - 1)] : [t]).find(q => ry + P.wrap(full, Math.floor(rw / q)).length * P.LINE * q <= colB);
        if (kc) { P.wrap(full, Math.floor(rw / kc)).forEach(ln => { P.text(c, ln, rx0, ry, kc, C.cream); ry += P.LINE * kc; }); }
        const lines = kc ? [] : P.wrap(full, Math.floor(rw / t)); const below = y + pf.h + nameH + 2 * u;
        let li = 0;
        while (li < lines.length && ry + 12 * t <= below - 2 * u) { P.text(c, lines[li], rx0, ry, t, C.cream); ry += lh; li++; }
        if (li < lines.length) {
          const rest = P.wrap(lines.slice(li).join(' '), Math.floor(colW / t)); let yy = Math.max(ry, below); const maxY = stripY - 4 * u;
          const fit = Math.max(0, Math.floor((maxY - yy) / lh)); const off = (st.more || 0) * Math.max(1, fit - 1);
          rest.slice(off, off + fit).forEach(ln => { P.text(c, ln, ix, yy, t, C.cream); yy += lh; });
          if (rest.length > off + fit) { P.icon(c, 'tri', ix + colW - 8 * k2, maxY - 5 * k2, k2, C.l3); P.hit(ix, below, colW, maxY - below, () => { st.more = (st.more || 0) + 1; }, 'more'); }
          else if (st.more) P.hit(ix, below, colW, maxY - below, () => { st.more = 0; }, 'more');
        }
      }
      // 조사 결과 칸 또는 논쟁판
      const svX = Lw ? ix + colW + 8 * u : ix, svW = Lw ? iw - colW - 8 * u : iw;
      let svY = Lw ? svTop0 : phBottom + 6 * u; const svBottom = bodyBottom;
      if (Lw) { const gx = svX - 5 * u; [[-6, 0.05], [-4, 0.1], [-2, 0.18], [0, 0.42], [1, 0.16], [3, 0.08]].forEach(([d, a]) => P.raw(c, gx + d * u, y0 + u, (d ? 2 : 1) * u, Hp - 2 * u, 'rgba(92,62,36,' + a + ')')); for (let q = 0; q < 5; q++) { const yy = y0 + Math.round(Hp * (0.12 + q * 0.19)); P.raw(c, gx, yy, u, 7 * u, '#F7EFD8'); } } // 접힌 자리와 실로 꿰맨 땀
      else if (false) P.rect(c, svX - 5 * u, svY, u, svBottom - svY, C.pl1); else P.rect(c, svX, svY - 3 * u, svW, u, C.pl1);
      if (debateBig) { drawDebate(c, svX, svY, svW, svBottom - svY, true); }
      else {
      P.icon(c, 'people', svX, svY + Math.floor((12 * t - 5 * k) / 2), Math.ceil(k * 0.8), C.l2); P.text(c, T(mode === 'kid' ? 'stat.kidHead' : 'stat.adultHead'), svX + 11 * Math.ceil(k * 0.8), svY, t, C.l2, true);
      const dH = Math.min(Math.floor((svBottom - svY) * 0.34), lh2 + 28 * u); const statBottom = svBottom - dH - 4 * u; // 작은 논쟁판이 실제로 쓰는 만큼만
      const t3 = Math.max(2, t2 - 1); const avail = statBottom - (svY + lh + 2 * u); // 칸이 모자라면 출처 → 설명 순서로 글자를 한 단 작게(숫자가 나오는 문장을 자르지 않게)
      const mk = (kl, ks) => stats.map(stt => {
        const labL = P.wrap(stt.label, Math.floor(svW / kl)); const srcL = P.wrap(stt.src, Math.floor(svW / ks));
        const barH = Math.max(4 * u, Math.round(t * 2));
        const rowB = Math.max(barH, 12 * t); // 막대 줄 = 숫자 글자 높이(숫자가 위·아래 글과 겹치지 않게)
        return { stt, labL, srcL, barH, rowB, kl, ks, h: labL.length * P.LINE * kl + rowB + 4 * u + srcL.length * P.LINE * ks + 6 * u };
      });
      let blocks = null; [[t2, t2], [t2, t3], [t3, t3]].some(([a, b]) => { blocks = mk(a, b); return blocks.every(bk => bk.h <= avail); });
      const pages = []; let cur = [], hh = 0;
      blocks.forEach(bk => { while (bk.h > avail && bk.labL.length > 1) { bk.labL.pop(); bk.labL[bk.labL.length - 1] = bk.labL[bk.labL.length - 1].replace(/.$/, '…'); bk.h -= P.LINE * bk.kl; } });
      blocks.forEach(bk => { if (cur.length && hh + bk.h > avail) { pages.push(cur); cur = []; hh = 0; } cur.push(bk); hh += bk.h; }); if (cur.length) pages.push(cur);
      st.svPages = pages.length; if (st.sv >= pages.length) st.sv = 0;
      if (pages.length > 1) { const pr2 = `${st.sv + 1}/${pages.length}`; const bx = svX + svW - bw; P.rr(c, bx, svY - 2 * u, bw, bh, C.n2, u); P.icon(c, 'right', bx + Math.floor((bw - 4 * k) / 2), svY - 2 * u + Math.floor((bh - 7 * k) / 2), k, C.l3); P.hit(bx, svY - 2 * u, bw, bh, () => { st.sv = (st.sv + 1) % st.svPages; AU.sfx('page'); }, 'svNext'); P.text(c, pr2, bx - P.measure(pr2) * t2 - 4 * u, svY + Math.floor((12 * t - 12 * t2) / 2), t2, C.cream); }
      let yy = svY + lh + 2 * u;
      (pages[st.sv] || []).forEach(bk => {
        bk.labL.forEach(ln => { P.text(c, ln, svX, yy, bk.kl, bk.stt.secondary ? C.pl3 : C.cream); yy += P.LINE * bk.kl; });
        const vtxt = (mode === 'kid' ? Math.round(bk.stt.value) : bk.stt.value) + bk.stt.unit;
        const vw = P.measure(vtxt, true) * t + 4 * u; const cellW = Math.max(3 * u, Math.floor((svW - vw - 9 * u) / 10));
        for (let i = 0; i < 10; i++) { const on = (bk.stt.value || 0) >= (i + 1) * 10 - 5; P.rect(c, svX + i * (cellW + u), yy + Math.floor((bk.rowB - bk.barH) / 2), cellW, bk.barH, on ? (bk.stt.secondary ? C.l1 : C.l3) : C.n3); }
        P.text(c, vtxt, svX + 10 * (cellW + u) + 4 * u, yy, t, C.l3, true);
        yy += bk.rowB + 4 * u;
        bk.srcL.forEach(ln => { P.text(c, ln, svX, yy, bk.ks, C.pl3); yy += P.LINE * bk.ks; }); yy += 6 * u;
      });
      drawDebate(c, svX, statBottom + 4 * u, svW, dH, false); // 작은 논쟁판(얼굴 줄)
      }
      // 아래: 내 선택 + 다음 갈림길
      P.rect(c, ix, by - 2 * u, iw, u, C.pl1);
      const k3 = Math.ceil(t * 0.6); let bx2 = ix;
      const nl = nextLabel || T('dex.next'); const nw2 = P.measure(nl, true) * t + 10 * u + 7 * k3; const nx = ix + iw - nw2;
      const myIc = myKey === 'H' ? null : sideIcon(myKey); const icW = myIc ? 9 * k3 : 0; const roomM = nx - ix - 4 * u - icW;
      const preW = P.measure(T('dex.mine') + ' ') * t, labW1 = P.measure(myLabel, true) * t;
      if (preW + labW1 <= roomM) bx2 += P.text(c, T('dex.mine') + ' ', bx2, by + Math.floor((bottomH - 12 * t) / 2), t, C.pl3); // 자리가 되면 '내 선택' 머리말
      if (myIc) { P.icon(c, myIc, bx2, by + Math.floor((bottomH - 7 * k3) / 2), k3, C.l3); bx2 += icW; }
      if (labW1 <= roomM) P.text(c, myLabel, bx2, by + Math.floor((bottomH - 12 * t) / 2), t, C.l3, true);
      else { const ml = P.wrapBal(myLabel, Math.floor(roomM / t2), true).slice(0, 2); const pitch = 13 * t2; const y0m = by + Math.floor((bottomH - ((ml.length - 1) * pitch + 12 * t2)) / 2); ml.forEach((ln, j) => P.text(c, ln, bx2, y0m + j * pitch, t2, C.l3, true)); } // 좁은 화면: 작은 굵은 글자 두 줄까지(자르지 않음)
      P.rr(c, nx, by, nw2, bottomH, C.l2, u); P.rect(c, nx + u, by + u, nw2 - 2 * u, bottomH - 2 * u, C.navy);
      const wig = Math.floor(P.now / 300) % 2 ? u : 0; P.icon(c, 'cur', nx + 3 * u + wig, by + Math.floor((bottomH - 6 * k3) / 2), k3, C.l2, C.l4);
      P.text(c, nl, nx + 6 * u + 5 * k3, by + Math.floor((bottomH - 12 * t) / 2), t, C.cream, true);
      P.hit(nx, by, nw2, bottomH, () => resolveNext(), 'nextItem');
    });
    // 키보드: ◀ ▶ → 메달 → (조사 넘김) → 다음 갈림길 순서로 커서(←→·↑↓·Tab), Enter 실행. 터치: 첫 탭 실행, 좌우 스와이프로 철학자 넘김
    const focusList = () => ['prev', 'next'].concat(P.hits.some(h => h.id === 'more') ? ['more'] : []).concat(phils.map((_, i) => 'phil' + i)).concat(st.svPages > 1 ? ['svNext'] : []).concat(['nextItem']);
    const label = id => ({ prev: T('dex.prev'), next: T('dex.nextPhil'), svNext: T('dex.svNext'), more: T('dex.more'), nextItem: nextLabel || T('dex.next') }[id]) || ((G.D.names && G.D.names[phils[+id.slice(4)].id]) || phils[+id.slice(4)].id);
    const act = id => { const h = P.hits.find(x => x.id === id); if (h) h.fn(); };
    const syncSr = () => { const fl = focusList(); P.a11yButtons(fl.map(id => ({ label: label(id), fn: () => act(id) }))); P.a11yFocus(fl.indexOf(P.focusId)); };
    P.focusId = 'phil0';
    const move = d => { const fl = focusList(); let i = fl.indexOf(P.focusId); if (i < 0) i = 0; P.focusId = fl[(i + d + fl.length) % fl.length]; P.a11yFocus(fl.indexOf(P.focusId)); AU.sfx('cursor'); };
    G.scr = Object.assign({}, sideScr, { key: k => {
      if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'Tab') move(1);
      else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'ShiftTab') move(-1);
      else if (k === 'Enter') act(P.focusId);
    } });
    P.onSwipe = d => { if (nPh > 1) turn(d); };
    const origNext = resolveNext; resolveNext = () => { AU.sfx('confirm'); P.focusId = null; P.onSwipe = null; P.a11yButtons([]); origNext(); };
    P.scene = G.scr;
    G.dex = st; setTimeout(syncSr, 50); P.BOOK.meet(phils.map(p => p.id));
    P.a11ySay(phils.map(p => ((G.D.names && G.D.names[p.id]) || p.id) + ': ' + pickLabel(p.pick) + '. ' + (p.line || '')).join('\n'));
    await P.fadeTo(0, 300);
    await next;
    // ⑩ '다음 갈림길' 전환: 도감이 접혀 내려감 → 5호 광차가 다시 달림(지나온 갈림길이 뒤로) → 다음 표지판이 다가와 섬 → 브레이크
    G.state = 'transit'; G.dex = null;
    await P.tween(P.reduced ? 1 : 450, k => { st.fold = k; });
    G.overlayUi = null;
    G.scr = sideScr; P.scene = sideScr;
  }

  // ═════════ v5.2 4·5장(engine_notes 12절) ═════════
  const BEATS45 = { 4: { kid: { 'c4-3': ['beat.ch4.mid'] }, adult: { 'c4-4': ['beat.ch4.mid'], 'c4-7': ['beat.ch4.wait'] } }, 5: { kid: { 'c5-3': ['beat.ch5.mid'] }, adult: { 'c5-4': ['beat.ch5.mid'] } } };
  /** 되감기 시계가 다시 보여 줄 갈림길: 5장은 마지막 갈림길 c5-6(대본 rewind.ch5.A/B = 노 소장/다섯 손님), 그 밖은 첫 갈림길 */
  function rewindItem() { const n = G.ch || 1; if (n === 5) { const t = G.ids.filter(x => E.isTimed(G.D, x)); return t[t.length - 1]; } return G.ids[0]; }
  // ═════════ v5.3 연출 장면(Director) 연결 — engine_notes 13절 ═════════
  /** 묶음 이름 → 연출 장면 id 목록(어린이·어른 같은 id, 어른판은 mode 'adult' 로 @adult 자동). 장면이 하나라도 없으면 null → 대본 장면 묶음으로 */
  const EXIT_IN_DIR = { kid: [1, 2], adult: [1] }; // 간이역 '모니터 밖' 지문을 연출 장면(b12_end·b23_end)이 같은 글로 보여 주는 장 — 그 밖(3·4장, 어른 2장)은 게임 쪽 대화가 따로 있어 그대로 둠
  function dirList(name) {
    const D = window.Director; if (!D || !D.scenes || !G.rec) return null; const adult = G.rec.mode === 'adult';
    const L = { pro: adult ? D.PROLOGUE_ADULT : D.PROLOGUE, ch1: D.CH1, b12: D.B12, b23: D.B23, b34: D.B34, b45: D.B45, open2: ['dir.ch2_open'], open3: ['dir.ch3_open'], open4: ['dir.ch4_open'], end: D.endSeq ? D.endSeq(endKey()) : null }[name];
    return Array.isArray(L) && L.length && L.every(id => D.scenes[id]) ? L.slice() : null;
  }
  /** 연출 장면 차례로 재생. 앞뒤로 덧그림·대화창·선택·페이드·회색조를 비우고, 끝나면 어두운 막(P.fade k=1)에서 다음 화면이 열림 */
  async function playDir(ids) {
    const D = window.Director; const prev = G.state; G.state = 'director'; hud.show = false;
    G.overlayUi = null; P.dlg = null; P.menu = null; P.fade = null; P.gray = 0; P.REAL.frameOn = false; P.REAL.rewinding = false; AU.stop(); AU.reset();
    const ctx = { mode: G.rec.mode, nick: G.rec.nick, vars: Object.assign({}, G.rec.choices, { endBranch: endKey() }), rec: G.rec, seenThink: new Set() }; // seenThink: 같은 속마음 두 번 막기(director.js 훅)
    for (const id of ids) {
      G.dirScene = id;
      try { await D.play(id, ctx); } catch (e) { console.error('연출 장면 실패', id, e && e.stack || e); }
      G.rec.dirSeen = id; Store.save(G.rec);
    }
    G.dirScene = null; G.overlayUi = null; P.dlg = null; P.menu = null; P.fade = { k: 1, mode: 'dither', color: C.n2 }; AU.reset(); G.state = prev;
  }
  /** 연출 장면 뒤 현실 화면(장 기록 판·결과 화면 바탕): 그 묶음 마지막 현실 장면 배경, 어두운 막을 걷음 */
  async function realAfterDir(name) {
    const RL = P.REAL; const seq = (((SCRIPT.real || {})[G.rec.mode] || {})[name] || []).filter(sc => !sc.cut && condOK(sc.cond)); const last = seq[seq.length - 1];
    RL.mode = G.rec.mode; RL.bg = last ? last.bg : 'bg_real_room_night'; RL.props = (last && last.props) || []; RL.actors = ['me']; RL.frameOn = false; P.gray = 0; G.realSeq = name;
    setScr(RL.screen); AU.play('calm');
    await P.fadeTo(0, P.reduced ? 1 : 400, 'dither', C.n2);
  }
  const endKey = () => (G.endBranch === 'pause' ? 'rest' : G.endBranch || 'moon'); // 대본 real.end.4.{star|moon|lamp|rest}

  /** 5장 열쇠: 0.8초 꾹 눌러 돌려 잠금. 떼면 0.2초 만에 되돌아감(다시 누르면 됨). Esc·위아래 화살표·'다시 고르기' = 카드로 돌아가 다른 구멍.
   *  → 'ok' | 'back' | 'timeout' */
  function holdLock(st, side, timeout, info) {
    G.holding = true; G.state = 'hold'; st.keyAt = side; st.keyTurn = 0; SV.preview = side; AU.sfx('cursor');
    let down = false, t0 = 0, fin = null, backBtn = null; const HOLD = 800;
    const res = new Promise(r => { fin = r; });
    const inBtn = (x, y) => backBtn && x >= backBtn.x && x <= backBtn.x + backBtn.w && y >= backBtn.y && y <= backBtn.y + backBtn.h;
    const press = () => { if (down) return; down = true; t0 = P.now; };
    const release = () => { if (!down) return; down = false; if (st.keyTurn < 1) { const k0 = st.keyTurn; failT = P.now; AU.sfx('cursor'); P.a11ySay(P.STR45.holdMore); P.tween(P.reduced ? 1 : 200, k => { if (!down) st.keyTurn = k0 * (1 - k); }); } };
    let failT = -1e9; // 일찍 뗐을 때: 꼬리표가 1.4초 동안 '조금 더 길게 꾹!'으로 바뀜
    const kd = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) press(); } else if (e.key === 'Escape' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); done('back'); } }; // Esc 가 설정 창까지 함께 열지 않게 여기서 멈춤
    const ku = e => { if (e.key === 'Enter' || e.key === ' ') release(); };
    const pd = e => { const r = P.cv ? P.cv.getBoundingClientRect() : { left: 0, top: 0 }; const x = (e.clientX - r.left) * (P.dpr || 1), y = (e.clientY - r.top) * (P.dpr || 1); if (inBtn(x, y)) { done('back'); return; } press(); };
    const pu = () => release();
    function done(v) { if (!fin) return; window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); window.removeEventListener('pointerdown', pd, true); window.removeEventListener('pointerup', pu, true); window.removeEventListener('pointercancel', pu, true);
      G.holding = false; G.overlayUi = null; P.scene = G.scr = prevScr; const f = fin; fin = null; if (v !== 'ok') { st.keyTurn = 0; if (v === 'back') st.keyAt = null; } f(v); }
    const prevScr = G.scr; const holdScr = Object.assign({}, sideScr); setScr(holdScr); // 카드 입력이 끼어들지 않게(누름은 아래 리스너가 받음)
    setTimeout(() => { if (!fin) return; window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true); window.addEventListener('pointerdown', pd, true); window.addEventListener('pointerup', pu, true); window.addEventListener('pointercancel', pu, true); }, 120); // 카드를 정한 누름이 바로 잠금으로 이어지지 않게
    P.tasks.push(() => { if (!fin) return false; if (down) { st.keyTurn = Math.min(1, (P.now - t0) / HOLD); if (st.keyTurn >= 1) { st.locked = true; AU.sfx('stamp'); bubble(P.STR45.lockOk, st.box.x, st.box.y - 30, 800); done('ok'); return false; } } return true; });
    timeout.then(() => done('timeout'));
    G.overlayUi = P.onPaper(c => { // 안내 판(창 = 남색 + 등불 주황 테두리): 고른 카드(표지 + 제목) · 꾹 누르기 안내 꼬리표(주황) · 누르는 동안 차오르는 막대 + '다시 고르기'
      // 가로 = 카드가 있던 하늘 자리 왼쪽 / 세로 = 카드가 있던 장면 아래 — 무엇을 잠그는지 누르는 동안에도 보임
      const t = P.t, u = P.u, s = P.s, Lw = L(); const t2 = Math.max(2, t - 1), lh = P.LINE * t; const fail = P.now - failT < 1400;
      const hint = fail ? P.STR45.holdMore : G.lastIn === 'touch' ? P.STR45.holdTap : G.lastIn === 'mouse' ? P.STR45.holdMouse : P.STR45.holdKey;
      const bl = P.STR45.holdBack; const bw2 = P.measure(bl) * t2 + 14 * u, bh = Math.max(12 * t2 + 10 * u, Math.ceil(44 * P.dpr));
      const w = Lw ? Math.min(Math.round(P.W * 0.6) * s, P.W * s - 58 * s - bw2 - 4 * s) : P.W * s - 4 * s; const pad = (P.WB + 4) * u, iw = w - 2 * pad;
      const mark = info && info.mark ? info.mark + ' ' : ''; const lab = P.wrap(mark + ((info && info.label) || P.STR45.hold), Math.floor(iw / t), true).slice(0, 2);
      const hw = P.measure(hint, true) * t2 + 8 * u, hh = 12 * t2 + 4 * u, barH = 5 * u; const h = 2 * pad + lab.length * lh + 2 * u + hh + 3 * u + barH;
      const x = P.ox + 2 * s, y = Lw ? P.oy + Math.round(P.H * 0.04) * s : P.oy + P.SH * s + 2 * s;
      P.win(c, x, y, w, h); let ty = y + pad;
      lab.forEach((ln, j) => { let xx = x + pad; if (j === 0 && mark && ln.indexOf(mark) === 0) { xx += P.text(c, mark, xx, ty, t, C.l3, true); ln = ln.slice(mark.length); } P.text(c, ln, xx, ty, t, C.l4, true); ty += lh; }); ty += 2 * u;
      P.rr(c, x + pad, ty, hw, hh, C.n2, u); P.rect(c, x + pad + u, ty + u, hw - 2 * u, hh - 2 * u, fail && !P.reduced && Math.floor(P.now / 160) % 2 ? C.cream : C.l2); P.text(c, hint, x + pad + 4 * u, ty + 2 * u, t2, C.n2, true); ty += hh + 3 * u;
      P.rect(c, x + pad, ty, iw, barH, C.n2); P.rect(c, x + pad + u, ty + u, Math.round((iw - 2 * u) * (st.keyTurn || 0)), barH - 2 * u, C.l3); // 차오르는 막대(다 차면 잠김)
      backBtn = Lw ? { x: x + w + 2 * s, y, w: bw2, h: bh } : { x: x + w - bw2, y: y + h + 2 * s, w: bw2, h: bh };
      P.win(c, backBtn.x, backBtn.y, bw2, bh, 'dim'); P.text(c, bl, backBtn.x + 7 * u, backBtn.y + Math.floor((bh - 12 * t2) / 2), t2, C.cream); P.hit(backBtn.x, backBtn.y, bw2, bh, () => done('back'), 'holdBack');
    });
    return res;
  }

  /** 5장 끝: 되감기 뒤 → (어린이) 클라이맥스 → 간이역 / (어른) 간이역 → 클라이맥스 [확정 대본 차례] → cut.6 → 현실 엔딩 → 결과 화면 */
  async function finale5(code) {
    const rec = G.rec, D = G.D; G.endBranch = E.endingBranch(D, rec); G.stationPat = G.endBranch;
    const order = rec.mode === 'kid' ? ['climax', 'station'] : ['station', 'climax'];
    for (const part of order) {
      if (part === 'station') { G.state = 'station'; stationScene(); await sayKey('station.ch5.' + G.endBranch); } // 제안서 표지 = 엔딩 갈래(bible 8.3)
      else await climax5();
    }
    rec.codes = rec.codes || {}; rec.codes[5] = E.encodeChapter(D, rec, 5); Store.save(rec); // 다시 고르기(climax) 기록을 담아 다시 발급
    G.state = 'transit'; hud.show = false; G.room = false;
    const dEnd = dirList('end'); // v5.3: Director.endSeq(갈래) = cut.6 + 현실 엔딩 1~3 + 갈래 장면
    if (dEnd) { await P.fadeTo(1, P.reduced ? 1 : 500, 'dither', C.n2); await playDir(dEnd); await realAfterDir('end'); }
    else { await leaveGame('end'); await playCut('cut.6'); await screenRealSeq('end'); }
    await screenResult45();
  }
  function condBranch(cd) { return !cd || !cd.branch || cd.branch === endKey(); }
  const _condOK = condOK; // 엔딩 갈래 조건 {branch}
  condOK = cd => (cd && cd.branch ? condBranch(cd) : _condOK(cd)); G.condOK = condOK;

  /** 관리소 화면(코드 손 도트, side45 P.drawOffice): 40년 땜질 도면 벽 · 회중시계 탁자 · 제안서 */
  const officeScr = { field(c) { P.drawOffice(c, G.office || {}); SV.noSeen = true; }, ui(c) { drawHud(c); if (G.overlayUi) G.overlayUi(c); } };
  async function climax5() {
    G.state = 'climax'; hud.show = false; G.room = false;
    await P.fadeTo(1, P.reduced ? 1 : 420, 'dither', C.n2);
    G.office = { stage: 'map', proposal: false, clock: false }; setScr(officeScr); AU.play('station');
    await P.fadeTo(0, P.reduced ? 1 : 420, 'dither', C.n2);
    await sayKey('climax.ch5.map');
    G.office.stage = 'clock'; G.office.clock = true;
    const e = scr('climax.ch5.retry') || []; let cut = -1, pages = 0; e.forEach((x, i) => { if (x.lines) pages++; else if (cut < 0 && pages >= 1 && x.stage && /갈림길/.test(x.stage)) cut = i; });
    const pre = cut < 0 ? e : e.slice(0, cut), post = cut < 0 ? [] : e.slice(cut);
    if (scriptPages(pre).length) await P.say('', { pages: scriptPages(pre) });
    await retryPick();
    if (scriptPages(post).length) await P.say('', { pages: scriptPages(post) });
    G.office.stage = 'desk'; G.office.proposal = true;
    await sayKey('climax.ch5.discover');
  }
  /** '다시 고를 수 있다면': 오래 머문 갈림길 3곳 중 하나 → 회색 되감기로 그 갈림길에서 반대쪽을 직접 골라 봄(기록·눈금 그대로, 장 코드 '다시 고르기' 칸에만 남김) */
  async function retryPick() {
    const rec = G.rec, D = G.D; const all = E.regrabList(D, rec).filter(id => rec.choices[id]);
    const byCh = {}; all.slice().sort((a, b) => (rec.times[b] || 0) - (rec.times[a] || 0)).forEach(id => { const ch = +(/^c(\d)/.exec(id) || [0, 0])[1]; if (!byCh[ch]) byCh[ch] = id; });
    let cand = Object.values(byCh).sort((a, b) => (rec.times[b] || 0) - (rec.times[a] || 0)).slice(0, 3); if (!cand.length) return;
    const lab = id => { const v = E.variant(D, id, rec.mode); const k = rec.choices[id]; const c0 = v && v.choices.find(x => x.key === k); return k === 'H' ? T('hes.label') : (c0 ? DF(c0.label) : '-'); };
    const items = cand.map(id => { const v = E.variant(D, id, rec.mode); return { label: DF((v && v.title) || id), key: id, desc: '', descLines: [RES45.then[rec.mode] + ' ' + lab(id)] }; });
    G.state = 'choose';
    const k = await P.choose(items, { layout: 'cards', zone: 'center', ask: RES45.retryAsk[rec.mode], sel: -1, bot: 0.9, veil: true });
    const id = items[k].key; const v = E.variant(D, id, rec.mode); const mine = rec.choices[id];
    const alt = (v.choices.find(c => c.key !== mine) || v.choices[0]).key;
    rec.regrab = { item: id, to: alt }; Store.save(rec); SV.noRide = null;
    // 회색 되감기: 그 장 하늘·무대를 잠깐 세우고 반대쪽으로 굴림
    const RL = P.REAL; G.state = 'rewind'; RL.rewinding = true; AU.sfx('page');
    await P.tween(P.reduced ? 1 : 400, kk => { P.gray = kk; });
    await P.fadeTo(1, P.reduced ? 1 : 200, 'dither', '#555555');
    const chN = +(/^c(\d)/.exec(id) || [0, 1])[1]; const sky = (E.chapterOf(D, chN) || {}).sky; const theme0 = P.sideTheme;
    P.sideTheme = sky === 'evening' ? 'evening' : sky === 'night' ? 'night' : (sky === 'midnight' || sky === 'predawn') ? sky : null; P.sideReset();
    const X0 = segX(0); const st = P.buildStage(D, v, X0, rec.mode);
    SV.stationX = null; SV.dalbi = null; SV.soeun = null; SV.granny = null; SV.stages = [st]; SV.stage = st; SV.preview = null; G.curStage = st; SV.byAdj = st.byAdj || 0; SV.byCur = SV.byAdj;
    if (!SV.car) SV.car = P.newCar(X0 - 300);
    const car = SV.car; car.path = null; car.empty = false; car.manual = false; car.pump = true; car.x = st.stopX - 150; car.v = 0; car.y = P.YM; car.ang = 0; car.vis = true;
    SV.frameStop = null; SV.camTarget = X0 - st.frame; SV.cam = SV.camTarget; setScr(sideScr); G.room = false;
    await P.fadeTo(0, P.reduced ? 1 : 200, 'dither', '#555555');
    await P.carGo(car, st.stopX, { vmax: 170, a: 200, aB: 200 });
    if (st.keyStage) { SV.noRide = false; st.me = null; } else if (st.scale) SV.noStand = true; else if (!st.gate) SV.dalbi = { x: Math.max(st.stopX - P.CARHALF - 14, SV.cam + 10), y: P.YM - 8 };
    const ch = v.choices.find(c => c.key === alt); await ride(st, v, { side: st.sideOf(ch), key: alt });
    const cd = scr('card.' + id + '.' + alt); const lines = cd && cd[0] ? [cd[0].title].concat(cd[0].lines || []) : [lab(id)];
    await P.say('', { pages: P.REAL.pages([{ lines: lines.slice(0, 2), who: [null, null] }].concat(lines.length > 2 ? [{ lines: lines.slice(2, 4), who: [null, null] }] : []), { nick: rec.nick }) });
    await P.fadeTo(1, P.reduced ? 1 : 260, 'dither', C.n2);
    SV.fog = 0; SV.patches = []; SV.stages = []; SV.stage = null; SV.dalbi = null; SV.noStand = false; SV.noRide = null; P.sideTheme = theme0; P.sideReset(); RL.rewinding = false; P.gray = 0;
    setScr(officeScr); G.state = 'climax';
    await P.fadeTo(0, P.reduced ? 1 : 260, 'dither', C.n2);
  }

  /** 마지막 결과 화면: 「나만의 새 선로 제안서」 표지(엔딩 갈래) · 여섯 마음 눈금(순위·숫자 없음) · 닮은 철학자 · 피아제 경향(진단 아님) · 위로 한 줄 · 장 코드 */
  const RES45 = {
    cover: { star: '「모두 함께 타는 넓은 선로」', moon: '「곁에 있는 사람 먼저 챙기는 선로」', lamp: '「스스로 세우고 다시 살피는 선로」', pause: '「잠깐 멈춰 서서 돌아보는 선로」' },
    axes: { kid: ['많이 구하기', '약속·규칙', '좋은 사람', '가까운 사람', '모두 공평', '스스로'], adult: ['결과', '의무', '덕', '돌봄', '공정', '자율'] },
    phil: {
      bentham: ['더 많은 사람이 덜 아픈 쪽을 셈해 보자고 한 사람', '행복과 고통의 합을 셈하자고 한 공리주의자'],
      mill: ['행복을 생각하면서도 사람의 자유를 아낀 사람', '행복의 질과 개인의 자유를 함께 따진 공리주의자'],
      singer: ['멀리 있는 사람과 동물의 아픔도 똑같이 따진 사람', '거리와 종을 넘어 고통을 똑같이 고려하자고 한 철학자'],
      kant: ['누구나 똑같이 지킬 수 있는 규칙을 찾은 사람', '보편적으로 따를 수 있는 의무를 찾은 철학자'],
      aristotle: ['좋은 사람이 되는 습관을 생각한 사람', '덕은 습관에서 생기며 알맞음을 찾는다고 본 철학자'],
      confucius: ['가까운 사람을 아끼는 마음에서 사랑을 시작한 사람', '가까운 관계의 도리에서 인이 비롯된다고 본 사상가'],
      mencius: ['남의 아픔을 차마 지나치지 못하는 마음을 믿은 사람', '측은지심과 상황에 맞춘 저울질(권)을 말한 사상가'],
      rawls: ['가장 어려운 사람 자리에서 규칙을 본 사람', '가장 불리한 사람의 자리에서 공정을 따진 철학자'],
      gilligan: ['서로 아끼고 돌보는 마음의 목소리를 들은 사람', '관계와 책임을 따라 판단하는 목소리를 연구한 심리학자'],
      sartre: ['스스로 고르고 그 선택을 책임진다고 본 사람', '선택과 책임이 자기 자신에게 있다고 본 철학자'],
    },
    piaget: {
      kid: { het: '어른이 정한 규칙을 먼저 떠올리는 편이에요.', trans: '규칙과 사정을 번갈아 살피는 편이에요.', auto: '함께 정한 약속과 사정을 살피는 편이에요.', few: '아직 고른 이야기가 적어서 한쪽 편으로 말하기 어려워요.' },
      adult: { het: '정해진 규칙과 권위를 먼저 떠올리는 편이다.', trans: '규칙과 사정을 번갈아 살피는 편이다.', auto: '합의한 약속과 사정을 함께 살피는 편이다.', few: '응답이 적어 경향을 말하기 어렵다.' },
    },
    head: { kid: '지금 내가 규칙을 보는 눈', adult: '지금 내가 규칙을 보는 눈' }, // 12/01: 세로 폰에서 오른쪽이 잘리던 긴 제목 줄임
    close: { kid: '어느 눈금이 더 좋고 나쁜 건 없어요. 내가 한 선택들이 모인 지금의 나예요. 가끔 멈춰 돌아보면 돼요.', adult: '좋고 나쁜 눈금은 없다. 내가 한 선택이 모여 지금의 내가 되었을 뿐, 가끔 멈춰 돌아보면 된다.' },
    retryAsk: { kid: '다시 고를 수 있다면, 어느 갈림길로 돌아가 볼까요?', adult: '다시 고를 수 있다면, 어느 갈림길로 돌아가 볼까?' }, then: { kid: '그때 고른 쪽 →', adult: '그때 고른 쪽 →' },
    title: '나만의 새 선로 제안서', like: { kid: '내 걸음과 닮은 사람', adult: '닮은 철학자' }, again: '처음으로', codes: { kid: '장 코드', adult: '장 코드' },
  };
  async function screenResult45() {
    const rec = G.rec, D = G.D, mode = rec.mode; G.ch = 5; G.state = 'end'; hud.show = false;
    if (rec.resumeCh) { rec.resumeCh = 0; Store.save(rec); } // 끝까지 했으면 이어 하기 없음
    const sc = E.score(D, rec); const pg = E.piaget(D, rec); const br = G.endBranch || E.endingBranch(D, rec, sc); const p1 = sc.top1 === 'drawing' ? null : sc.top1;
    const realScr = P.REAL.screen; setScr({ field: c => realScr.field(c), ui: () => { } });
    const first = (c, box) => { // 책자 첫 쪽(종이는 book.js 가 그림)
      // 배치: 머리(제목·표지) / 가로 = 왼쪽 여섯 마음 눈금 + 위로 한 줄 · 오른쪽 닮은 사람 + 규칙을 보는 눈 / 세로 = 위에서 아래로 / 맨 아래 장 코드.
      // 칸을 넘치면 보조 글자를 한 단 작게. 글은 자르지 않음. 숫자·순위 없음
      const t = P.t, u = P.u, lh = P.LINE * t; const Lw = L();
      const padX = 0, x = box.x, w = box.w, inner = box.w, top = box.y - 5 * u, avail = box.h + 12 * u;
      const cover = RES45.cover[br] || ''; const names = RES45.axes[mode]; const fnm = p1 ? face(p1) : null;
      const nm = p1 ? (D.names[p1] || p1) : ''; const desc = p1 && RES45.phil[p1] ? RES45.phil[p1][mode === 'kid' ? 0 : 1] : (mode === 'kid' ? '아직 그리는 중이에요.' : '아직 그리는 중이다.');
      const codes = [1, 2, 3, 4, 5].map(n => (rec.codes || {})[n]).filter(Boolean).map((cd, i) => (i + 1) + '. ' + E.prettyCode(cd));
      const plan = ti => { const lhs = P.LINE * ti; const o = { ti, lhs };
        o.covK = P.measure(cover, true) * t <= inner ? t : ti; o.covL = P.wrap(cover, Math.floor(inner / o.covK), true); o.headH = 7 * u + lhs + o.covL.length * P.LINE * o.covK + 3 * u;
        const gap = 10 * u; o.wl = Lw ? Math.round((inner - gap) * 0.5) : inner; o.wr = Lw ? inner - gap - o.wl : inner; o.xr = Lw ? padX + o.wl + gap : padX;
        o.face = fnm ? Math.max(30 * u, Math.min(54 * u, lh + 2 * lhs)) : 0; o.descL = P.wrap(desc, Math.floor((o.wr - (o.face ? o.face + 6 * u : 0)) / ti)); o.philH = lhs + 2 * u + Math.max(o.face, lh + o.descL.length * lhs);
        o.pgL = P.wrap(RES45.piaget[mode][pg.band] || '', Math.floor(o.wr / ti)); o.pgH = lhs + o.pgL.length * lhs;
        o.clL = P.wrap(RES45.close[mode], Math.floor(o.wl / ti), true); o.clH = o.clL.length * lhs;
        const cells = [RES45.codes[mode]].concat(codes); o.cellW = Math.max(...cells.map(z => P.measure(z, true))) * ti + 8 * u; o.per = [cells.length, Math.ceil(cells.length / 2), Math.ceil(cells.length / 3), 1].find(q => q * o.cellW <= inner) || 1; o.cells = cells; o.codeH = Math.ceil(cells.length / o.per) * lhs;
        o.labW = Math.max(...names.map(z => P.measure(z))) * ti; const rW = Math.floor((o.wl - 2 * o.labW - 10 * u) / 2); const fix = o.headH + 5 * u + o.codeH + 8 * u; // 머리 + (본문) + 줄 + 장 코드 + 아래 여백
        if (Lw) { const rightH = o.philH + 6 * u + o.pgH; const rH = Math.floor((avail - fix - o.clH - 4 * u - 2 * lhs - 8 * u) / 2); o.R = Math.max(14 * u, Math.min(rW, rH, 64 * u)); o.dialH = 2 * o.R + 2 * lhs + 8 * u; o.bodyH = Math.max(o.dialH + 4 * u + o.clH, rightH); }
        else { const rest = o.clH + 6 * u + o.philH + 6 * u + o.pgH + 6 * u; const rH = Math.floor((avail - fix - rest - 2 * lhs - 8 * u) / 2); o.R = Math.max(14 * u, Math.min(rW, rH, 60 * u)); o.dialH = 2 * o.R + 2 * lhs + 8 * u; o.bodyH = o.dialH + rest; }
        o.h = fix + o.bodyH; return o; };
      let o = plan(Math.max(2, t - 1)); if (o.h > avail && t - 2 >= 2) o = plan(t - 2);
      const ti = o.ti, lhs = o.lhs, h = o.h;
      const y = top + Math.max(0, Math.floor((avail - h) / 2));
      let yy = y + 7 * u; const mid = (str, k, col, b, x0, w0) => P.text(c, str, x0 + Math.floor((w0 - P.measure(str, b) * k) / 2), yy, k, col, b);
      mid(RES45.title, ti, C.pl2, true, x, w); yy += lhs; o.covL.forEach(ln => { mid(ln, o.covK, C.navy, true, x, w); yy += P.LINE * o.covK; }); yy += 3 * u;
      const bodyY = yy;
      // 여섯 마음 눈금: 시계 문자판에 바늘 여섯(길이 = 내가 고른 쪽이 그 마음에 기운 정도). 빈 눈금 자리(점선)는 처음부터 보이고 숫자·순위는 없음
      const R = o.R, dx0 = x + padX, ccx = dx0 + Math.floor(o.wl / 2), ccy = bodyY + lhs + 4 * u + R;
      for (let a = 0; a < 72; a++) { const an = a / 72 * Math.PI * 2; P.rect(c, Math.round(ccx + Math.cos(an) * R) - u, Math.round(ccy + Math.sin(an) * R) - u, 2 * u, 2 * u, C.pl3); }
      const pv = sc.p || [0, 0, 0, 0, 0, 0]; const mx = Math.max(0.01, ...pv); const AXC = [C.l2, C.sk1, C.m2, C.p0, C.l0, C.pl2];
      pv.forEach((val, i) => { const an = -Math.PI / 2 + i * Math.PI / 3, ca = Math.cos(an), sa = Math.sin(an);
        for (let r = 6 * u; r < R - 2 * u; r += 4 * u) P.rect(c, Math.round(ccx + ca * r), Math.round(ccy + sa * r), u, u, C.pl3); // 빈 눈금 자리
        const len = Math.round(5 * u + (R - 9 * u) * val / mx); for (let r = 0; r <= len; r += u) P.rect(c, Math.round(ccx + ca * r) - u, Math.round(ccy + sa * r) - u, 3 * u, 3 * u, AXC[i]);
        P.rect(c, Math.round(ccx + ca * len) - 2 * u, Math.round(ccy + sa * len) - 2 * u, 5 * u, 5 * u, AXC[i]); // 바늘 끝
        const nmw = P.measure(names[i]) * ti; const lx = Math.round(ccx + ca * (R + 5 * u)), ly = Math.round(ccy + sa * (R + 5 * u));
        P.text(c, names[i], ca > 0.2 ? lx : ca < -0.2 ? lx - nmw : lx - Math.floor(nmw / 2), sa < -0.9 ? ccy - R - 3 * u - lhs + Math.floor((lhs - 12 * ti) / 2) : sa > 0.9 ? ccy + R + 4 * u : ly - 6 * ti, ti, C.pl1); });
      P.rect(c, ccx - 2 * u, ccy - 2 * u, 5 * u, 5 * u, C.navy);
      yy = bodyY + o.dialH + 4 * u; o.clL.forEach(ln => { mid(ln, ti, C.l0, true, dx0, o.wl); yy += lhs; }); // 위로 한 줄(눈금 바로 아래)
      // 닮은 사람 + 규칙을 보는 눈
      const rx = x + o.xr; yy = Lw ? bodyY : yy + 6 * u;
      if (Lw) P.rect(c, rx - 5 * u, bodyY + 2 * u, u, o.bodyH - 4 * u, C.pl3);
      P.text(c, RES45.like[mode], rx, yy, ti, C.pl2, true); yy += lhs + 2 * u;
      if (fnm) { P.rr(c, rx, yy, o.face, o.face, C.navy, u); drawFaceSq(c, fnm, p1, rx + u, yy + u, o.face - 2 * u, false, 0); }
      const tx = rx + (o.face ? o.face + 6 * u : 0); P.text(c, nm, tx, yy, t, C.navy, true); o.descL.forEach((ln, i) => P.text(c, ln, tx, yy + lh + i * lhs, ti, C.pl1));
      yy += Math.max(o.face, lh + o.descL.length * lhs) + 6 * u;
      P.text(c, RES45.head[mode], rx, yy, ti, C.pl2, true); yy += lhs; o.pgL.forEach(ln => { P.text(c, ln, rx, yy, ti, C.navy); yy += lhs; });
      // 장 코드(맨 아래 한 띠): 첫 칸 = '장 코드', 다음 칸부터 1~5장
      yy = bodyY + o.bodyH + 2 * u; P.rect(c, x + padX, yy, inner, u, C.pl3); yy += 3 * u;
      const cw = Math.floor(inner / o.per); o.cells.forEach((cd, i) => { const col = i % o.per, row = Math.floor(i / o.per); P.text(c, cd, x + padX + col * cw, yy + row * lhs, ti, i === 0 ? C.pl2 : C.navy, true); });
    };
    const say = RES45.title + ' ' + (RES45.cover[br] || '') + '. ' + (p1 ? (D.names[p1] || p1) : '') + '. ' + (RES45.piaget[mode][pg.band] || '');
    await P.BOOK.result({ rec, sc, like: p1, first, say });
    G.overlayUi = null; await P.fadeTo(1, 400); P.REAL.frameOn = false; G.rec = null; SV.car = null; screenTitle();
  }

  window.addEventListener('pointerdown', e => { G.lastIn = e.pointerType === 'touch' || e.pointerType === 'pen' ? 'touch' : 'mouse'; }, true);
  window.addEventListener('keydown', () => { G.lastIn = 'key'; }, true);

  // ───────── 시험 고리(playwright) ─────────
  window.MDG_TEST = {
    get state() { return G.state; },
    get rec() { return G.rec; },
    get idx() { return G.idx; },
    get layout() { return { L: P.layout, W: P.W, H: P.H, s: P.s, SH: P.SH, BY: P.BY }; },
    choices() { return P.menu ? P.menu.items.map(x => x.label) : []; },
    menuLayout() { return P.menu ? P.menu.layout : null; },
    get menuState() { const m = P.menu; return m ? { n: m.items.length, sel: m.sel, armed: m.armed == null ? -1 : m.armed, locked: !!m.locked, picked: m.picked == null ? -1 : m.picked, tag: P.againText(m), confirm2: !!m.confirm2 } : null; }, // 15절 시험: 두 번 눌러 정하기
    press(i) { P.menuPick(i); },
    adv() { return P.dlgAdvance(); },
    dlg() { return P.dlg ? { text: P.dlg.pages[P.dlg.i].text, i: P.dlg.i, n: P.dlg.pages.length, done: P.dlgDone(), who: P.dlg.pages[P.dlg.i].who } : null; },
    freeze(on) { P.frozen = !!on; },
    step(ms) { return P.stepTime(ms); },
    setTime(sec) { G.timeOverride = sec; },
    fast(on) { P.fast = !!on; },
    car() { const c = SV.car; return c ? { x: c.x, y: c.y, v: c.v, ang: c.ang, frame: c.frame, cam: SV.cam } : null; },
    hits() { return P.hits.map(h => ({ id: h.id, x: (h.x + h.w / 2) / P.dpr, y: (h.y + h.h / 2) / P.dpr, w: h.w / P.dpr, h: h.h / P.dpr })); },
    get focus() { return P.focusId || (P.menu ? 'choice' + P.menu.sel : null); },
    get dexOpen() { return !!G.dex; },
    scaleCheck() { return P.scaleCheck(); },
    playCut(id, mode) { if (!G.rec) G.rec = E.newRecord({ nick: G.HERO_NAME, mode: mode || 'kid' }); P.REAL.mode = G.rec.mode; return playCut(id).then(r => r); },
    get cutTime() { return P.CUT.time(); },
    get cutId() { return G.state === 'cut' ? G.cutId : null; },
    fitCheck() { return P.fitCheck(); },
    items() { return P.menu ? P.menu.items.map(x => ({ label: x.label, key: x.key, desc: x.descLines || x.desc })) : []; },
    get real() { return { seq: G.realSeq, scene: G.realScene, bg: P.REAL.bg, frame: P.REAL.frameOn, gray: P.gray || 0, trans: !!P.REAL.trans }; },
    get cb() { return G.cbShown; },
    get pat() { return G.stationPat; },
    get ch() { return G.ch || 1; },
    get noSeen() { return !!SV.noSeen; },
    get endBranch() { return G.endBranch || null; },
    get holding() { return !!G.holding; },
    get tut() { const TU = P.TUT; return { on: TU && TU.on ? TU.on.ch : 0, fit: TU ? TU.lastFit : null, tk: TU ? TU.lastTk : null, m: TU ? TU.lastM : null, log: (G.pracLog || []).slice() }; }, // 17절 시험: 안내 판·연습 기록
    get village() { return { lit: SV.villageLit || 0, small: SV.villageSmall || 0, tags: (SV.keyTags || []).slice(), dawn: SV.dawnBase || 0 }; },
    prefPick(grp) { const m = P.menu; const v = G.curStage && G.idx != null ? E.variant(G.D, G.ids[G.idx], G.rec.mode) : null; if (!m || !v) return 0; const ax = { star: [0, 4], moon: [3, 2], lamp: [1, 5] }[grp] || [0, 4]; let best = 0, bv = -1; m.items.forEach((it, i) => { const c0 = v.choices.find(x => x.key === it.key); const val = c0 ? c0.axes[ax[0]] + c0.axes[ax[1]] - 0.01 * (c0.axes.reduce((a, b) => a + b, 0)) : -1; if (val > bv) { bv = val; best = i; } }); return best; },
    get speaking() { return P.dlg ? P.speaking || null : null; },
    get dir() { // 연출 구간 상태(시험): 지금 장면, 넘김 기다리는 대화·풍선, 선택·길게 누르기·연타
      const S = window.Director && window.Director.S; if (!S || !G.dirScene) return null;
      const bub = (S.bubbles || []).find(b => b.res && b.input && b.doneT != null);
      return { id: G.dirScene, dlg: !!(S.dlg && S.dlg.res && S.dlg.doneT != null), dlgText: S.dlg ? (S.dlg.chars || []).join('') : '', bub: !!bub, bubText: bub ? (bub.chars || []).join('') : '',
        choice: S.choice ? { n: S.choice.items.length, sel: S.choice.sel, t0: S.choice.t0, armed: S.choice.armed } : null, hold: !!S.hold, mash: !!S.mash, skip: !!S.skip, fade: !!P.fade, overlay: !!G.overlayUi };
    },
    get dirSeen() { return G.rec ? G.rec.dirSeen || null : null; },
    get clean() { return { fade: P.fade ? P.fade.k : 0, overlay: !!G.overlayUi, dlg: !!P.dlg, menu: !!P.menu, gray: P.gray || 0, holding: !!G.holding }; },
    npcScale() { return P.npcScale(); },
    overflow() { return { dlg: P.dlgRowsMax || 0, card: P.cardOverflow || 0 }; },
    resetOverflow() { P.dlgRowsMax = 0; P.cardOverflow = 0; },
    ticketTest(n) { // 시험: n장 장 기록 판만 띄움(기록이 채워진 #jump=result 화면에서 부름)
      const rec = G.rec, D = G.D; G.ch = n; const ids = E.chapterItems(D, n, rec.mode, rec.route || 'star');
      G.mine = ids.map(id => { const v = E.variant(D, id, rec.mode); const k = rec.choices[id]; const c0 = v && v.choices.find(x => x.key === k); return [(v && v.title) || id, k === 'H' ? T('hes.label') : c0 ? DF(c0.label) : '-']; });
      const t0 = P.now - 2000, code = (rec.codes || {})[n] || E.encodeChapter(D, rec, n); const base = P.REAL.screen; G.overlayUi = c => drawTicket(c, code, t0);
      setScr({ field: c => base.field(c), ui: c => { if (G.overlayUi) G.overlayUi(c); } }); P.dlg = null; P.choose([{ label: T('station.toNext', { next: n + 1 }), icon: 'right' }], { layout: 'sides' }); return G.mine.length;
    },
    dexTest(id, key) { // 시험: 철학자 도감(문항 결과·논쟁판) 판만 띄움(#jump=result 화면에서 부름) — 초상 확인용
      const v = E.variant(G.D, id, G.rec.mode); if (!v) return null; G.overlayUi = null; P.dlg = null;
      screenDex(v, key || v.choices[0].key, null, id); return (v.philosophers || []).map(q => q.id);
    },
    cardCheck() { // 지금 카드: 제목·결과 줄이 카드 칸 안에 다 들어가는지
      const m = P.menu; if (!m || m.layout !== 'cards') return null; const rs = P.menuRects();
      return rs.map((r, i) => { const it = m.items[i]; const ct = P.cardText(it, r.w); const need = P.cardH(it, r.w); return { label: it.label, w: r.w, h: r.h, need, ok: need <= r.h + 1 && r.x + r.w <= P.ox + P.W * P.s && r.y >= P.oy && r.y + r.h <= P.oy + P.H * P.s, rows: ct.title.length + ct.desc.length, bottom: (r.y + r.h - P.oy) / P.s / P.H }; });
    },
  };

  // ───────── 시작 ─────────
  (async function boot() {
    P.resize(); P.onResize = () => { P.stageReset(); P.sideReset(); };
    P.fade = { k: 1, mode: 'dither' };
    P.scene = { field(c) { P.rect(c, 0, 0, P.W, P.H, C.lb); } };
    P.start();
    await P.fontsReady(); await P.loadAtlas();
    loadData(); P.touchAgain = T('card.again'); P.againHints = { touch: T('card.again'), mouse: T('card.againMouse'), key: T('card.againKey') }; P.cardHints = { key: T('card.keyHint'), tap: T('card.tapHint') }; initTTS(); try { speechSynthesis.onvoiceschanged = initTTS; } catch (e) { /* 무시 */ }
    try { localStorage.setItem('mdg_px_probe', '1'); localStorage.removeItem('mdg_px_probe'); } catch (e) { G.storageOK = false; }
    const hc = /cut=(cut\.\d+)/.exec(location.hash); // 컷신 미리 보기: index_px.html#cut=cut.5(&adult)
    if (hc) { G.rec = E.newRecord({ nick: G.HERO_NAME, mode: /adult/.test(location.hash) ? 'adult' : 'kid' }); P.REAL.mode = G.rec.mode; P.fade = null; for (;;) { await playCut(hc[1]); await P.wait(800); } }
    const hj = /jump=ch(\d)/.exec(location.hash) || (/jump=(result|climax)/.test(location.hash) ? [0, '6'] : null); // 시험용: index_px.html#jump=ch2(&adult)(&moon) — 1장 기록을 채운 채 그 장으로. jump=result / jump=climax = 1~5장 기록을 채운 채 결과 화면 / 클라이맥스부터
    if (hj) {
      const mode = /adult/.test(location.hash) ? 'adult' : 'kid'; G.rec = E.newRecord({ nick: G.HERO_NAME, mode }); P.textCps = mode === 'kid' ? 24 : 40;
      E.chapterItems(G.D, 1, mode, 'star').forEach(id => { const v = E.variant(G.D, id, mode); const moon = /moon/.test(location.hash); const c = v.choices.find(x => moon ? x.axes[0] < 2 : x.axes[0] >= 2) || v.choices[0]; G.rec.choices[id] = c.key; G.rec.times[id] = 3000; });
      G.rec.route = E.decideRoute(G.D, G.rec); G.rec.chapterDone = 1; G.rec.codes = { 1: E.encodeChapter(G.D, G.rec, 1) };
      const pref = (/pref=(star|moon|lamp|rest)/.exec(location.hash) || [])[1]; const AXP = { star: [0, 4], moon: [3, 2], lamp: [1, 5] }; let hesN = 0; // 시험: 2~(n-1)장 기록도 채움(pref = 엔딩 갈래 쪽 선택, rest = 망설임 6회)
      for (let k = 2; k < +hj[1]; k++) { E.chapterItems(G.D, k, mode, G.rec.route).forEach(id => { const v = E.variant(G.D, id, mode); let c = v.choices[0];
        if (pref && AXP[pref]) c = v.choices.slice().sort((a, b) => (b.axes[AXP[pref][0]] + b.axes[AXP[pref][1]]) - (a.axes[AXP[pref][0]] + a.axes[AXP[pref][1]]))[0];
        if (pref === 'rest' && E.isTimed(G.D, id) && hesN < 6) { G.rec.choices[id] = 'H'; hesN++; } else G.rec.choices[id] = c.key; G.rec.times[id] = 3000 + (id.charCodeAt(id.length - 1) % 7) * 500; }); G.rec.chapterDone = k; G.rec.codes[k] = E.encodeChapter(G.D, G.rec, k); }
      P.REAL.mode = mode; P.REAL.bg = 'bg_real_room_night'; P.REAL.actors = ['me']; P.fade = null; setScr(P.REAL.screen);
      if (+hj[1] > 5) { G.ch = 5; G.ids = E.chapterItems(G.D, 5, mode, G.rec.route); G.endBranch = E.endingBranch(G.D, G.rec); if (/jump=climax/.test(location.hash)) { P.REAL.frameOn = true; await climax5(); P.REAL.frameOn = false; setScr(P.REAL.screen); } await screenResult45(); return; }
      await P.wait(300); await screenChapterOpen(true, +hj[1]); return;
    }
    screenTitle();
  })();
})();
