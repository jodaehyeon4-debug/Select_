/* 마음역 광차 — 화면·상태 기계(O3)·광차 장면(O4)·저장(O6)·읽어 주기(O7) */
(function () {
  'use strict';
  const C = window.MDG_CORE;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const paras = t => String(t || '').split(/\n+/).filter(s => s.trim()).map(s => '<p>' + esc(s) + '</p>').join('');
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ───────────────────────── 전역 ─────────────────────────
  const G = {
    D: null, rec: null, db: null, dbTried: false, storageOK: true,
    settings: { noTimer: false }, cleanup: [], tts: { ok: false, voice: null, on: false },
    reduced: false, dataTag: '', classCache: {},
  };
  window.MDG_G = G; // 시험·디버그용

  // ───────────────────────── 데이터 주입 ─────────────────────────
  function loadData() {
    let raw = null;
    const hash = (location.hash || '').toLowerCase();
    try { const el = document.getElementById('game-data'); if (el && el.textContent.trim()) raw = JSON.parse(el.textContent); } catch (e) { raw = null; }
    if (hash.indexOf('demo5') >= 0 && window.MDG_PLAN_SKELETON) {
      // 5장 전체 흐름 시험: 계획서 뼈대(전부 [더미]) 위에 주입 데이터를 덮어씀
      const sk = window.MDG_PLAN_SKELETON; const base = raw || {};
      raw = Object.assign({}, base, {
        items: Object.assign({}, sk.items, base.items || {}),
        chapters: sk.chapters.filter(c => !(base.chapterFiles || []).some(f => +f.ch === c.n)).map(c => (base.chapters || []).find(b => +b.n === c.n) || c),
      });
      G.dataTag = 'demo5';
    }
    const hasCh = r => r && ((r.chapters && r.chapters.length) || (r.chapterFiles && r.chapterFiles.length));
    if (!hasCh(raw)) { raw = window.MDG_DUMMY; G.dataTag = G.dataTag || 'dummy'; }
    G.D = C.normalizeData(raw);
    if (!G.dataTag) G.dataTag = (raw.meta && raw.meta.id) || 'data';
  }

  // ───────────────────────── 글 ─────────────────────────
  // UI 문구 기본값. texts 의 'ui.키' 또는 'ui.키.kid|adult' 로 덮어쓸 수 있다.
  const UI = {
    'title': '마음역 광차', 'subtitle': '정답 없는 갈림길',
    'start': '처음 하기', 'continue': '이어 하기',
    'teacherHint': '',
    'setup.title': '타기 전에', 'setup.mode': '누가 탈까요?',
    'setup.kid': '어린이', 'setup.kidSub': '초등 5~6학년', 'setup.adult': '어른', 'setup.adultSub': '중학생부터',
    'setup.speed': '고르는 시간', 'setup.normal': '보통', 'setup.slow': '느긋하게', 'setup.slowSub': '시간이 두 배',
    'setup.tts': '읽어 주기', 'setup.ttsOn': '켜기', 'setup.ttsOff': '끄기',
    'setup.nick': '별명', 'setup.nickHint': '진짜 이름 말고 별명을 써요. 비워 두면 번호가 붙어요.',
    'setup.room': '반 코드', 'setup.roomHint': '선생님이 알려 준 코드가 있으면 써요. 없으면 비워 둬요.',
    'setup.go': '출발',
    'dup.q': '이 기기에 같은 별명이 있어요. 이어서 할래요, 새로 할래요?',
    'dup.cont': '이어서 하기', 'dup.new': '새로 하기', 'dup.rename': '별명 바꾸기',
    'ready': '준비됐어요', 'listen': '다시 듣기', 'slowly': '천천히 골라요',
    'readHint': '다 읽었으면 준비 버튼을 눌러요. 읽는 동안은 시간이 가지 않아요.',
    'readHint.adult': '다 읽으면 준비 버튼을 누르세요. 읽는 동안 시간은 멈춰 있습니다.',
    'next': '다음', 'nextItem': '다음 갈림길', 'toWait': '대합실로', 'toStation': '간이역으로',
    'stopped': '또르가 섰어요', 'waitroom': '대합실 · 여기서는 시간이 멈춰요', 'waitroomShort': '대합실',
    'reason.q': '왜 그쪽이었어요? 가장 가까운 것 하나만 골라요.',
    'reason.q.adult': '그렇게 고른 까닭에 가장 가까운 것을 하나 고르세요.',
    'phil.title': '철학자들은', 'phil.more': '더 보기', 'phil.less': '접기',
    'phil.work': '글로 남김', 'phil.guess': '생각대로라면', 'phil.split': '갈림', 'phil.same': '나와 같은 쪽',
    'stat.class': '우리 반', 'stat.public': '조사 결과', 'stat.phil10': '철학자 10명의 생각대로라면',
    'stat.classFew': '우리 반 기록은 3명이 넘으면 보여요.',
    'station.title': '간이역', 'station.mine': '이번 장에서 고른 길', 'station.code': '장 코드',
    'station.codeHint': '수첩에 적어 두면 다른 기기에서도 이어 할 수 있어요.',
    'station.codeHint.adult': '코드를 적어 두면 다른 기기에서 이어 할 수 있습니다.',
    'station.readCode': '코드 읽어 주기', 'station.next': '다음 장으로', 'station.stop': '오늘은 여기까지',
    'station.preview': '결과 미리 보기', 'station.noNext': '다음 장은 아직 준비 중이에요.',
    'station.longest': '가장 오래 머문 갈림길은 「{longestItem}」.',
    'station.classNone': '반 기록은 선생님 화면에서 같이 봐요.',
    'map.title': '노선도', 'map.star': '별길', 'map.moon': '달길', 'map.other': '다시 타면 가 볼 수 있어요.',
    'bye.title': '오늘은 여기까지', 'bye.body': '다음 시간에 이 기기에서 별명을 누르거나, 장 코드를 넣으면 이어져요.',
    'home': '처음 화면',
    'cont.title': '이어 하기', 'cont.slots': '이 기기에 있는 별명', 'cont.none': '이 기기에 저장된 별명이 없어요.',
    'cont.byCode': '장 코드로 이어 하기', 'cont.codeHint': '1장부터 차례로 넣어요. 마친 장까지만 넣으면 돼요.',
    'cont.go': '이어서 출발', 'cont.nick': '별명(선택)',
    'cont.err.check': '이 칸의 코드를 한 번 더 봐 줘요.', 'cont.err.order': '장 순서가 달라요. 칸 번호에 맞는 장 코드를 넣어요.',
    'cont.err.mode': '어린이 코드와 어른 코드가 섞여 있어요.', 'cont.err.route': '2장 길이 서로 달라요.',
    'cont.err.nodata': '이 장은 아직 게임에 없어요.', 'cont.err.len': '글자 수가 맞지 않아요.', 'cont.err.char': '쓸 수 없는 글자가 있어요.',
    'cont.err.value': '이 칸의 코드를 한 번 더 봐 줘요.', 'cont.err.chapter': '이 칸의 코드를 한 번 더 봐 줘요.', 'cont.err.empty': '코드를 넣어 줘요.',
    'cont.done': '다섯 장을 모두 마친 기록이에요.',
    'gear.title': '설정', 'gear.home': '처음 화면으로', 'gear.homeWarn': '지금 장은 처음부터 다시 하게 돼요.', 'gear.close': '닫기',
    'gear.speedNote': '다음 갈림길부터 바뀌어요.',
    'regrab.title': '다시 고를 수 있다면', 'regrab.keep': '그대로 둘래', 'regrab.pick': '이걸로 바꿔 볼래',
    'regrab.note': '바꿔도 결과 점수는 처음 고른 대로예요.', 'regrab.note.adult': '바꾼 선택은 점수에 들어가지 않는다.',
    'ending.toResult': '새벽역 결과 보기',
    'result.title': '새벽역', 'result.preview': '1장까지만 보고 낸 미리보기예요. 다섯 장을 다 하면 달라질 수 있어요.',
    'result.previewN': '{n}장까지만 보고 낸 미리보기예요. 다섯 장을 다 하면 달라질 수 있어요.',
    'result.near': '닮은 철학자', 'result.second': '두 번째로 닮은 사람', 'result.shape': '내 선택 모양',
    'result.overlay': '{p1} 모양 겹쳐 보기', 'result.byCh': '장별로 보기', 'result.all': '전체',
    'result.good': '네 마음이 잘 쓰이는 때', 'result.good.adult': '당신의 마음이 잘 쓰이는 때',
    'result.care': '조심하면 좋은 때', 'result.tired': '쉽게 지치는 때', 'result.notalone': '너만 그런 게 아니야', 'result.notalone.adult': '당신만 그런 게 아니다',
    'result.compare': '갈림길마다 다시 보기', 'result.hes': '또르가 선 횟수', 'result.piaget': '피아제의 눈으로 보면',
    'result.last': '마지막 말', 'result.codes': '종합 코드', 'result.again': '다른 길로 다시 타기',
    'result.againWarn': '이 기기의 지금 기록은 지워져요. 적어 둔 장 코드는 그대로 쓸 수 있어요.',
    'result.myPick': '내 선택', 'result.regrabbed': '다시 고른 것',
    // 어른 화면 안내 문구는 '-습니다/-세요'로 맞춤(검토 반영)
    'setup.nickHint.adult': '실명 대신 별명을 쓰세요. 비워 두면 번호가 붙습니다.', 'setup.roomHint.adult': '안내받은 반 코드가 있으면 넣으세요. 없으면 비워 둡니다.',
    'waitroom.adult': '대합실 · 여기서는 시간이 멈춥니다', 'slowly.adult': '천천히 고르세요',
    'map.other.adult': '다시 타면 가 볼 수 있습니다.', 'station.noNext.adult': '다음 장은 아직 준비 중입니다.',
    'station.classNone.adult': '반 기록은 선생님 화면에서 함께 봅니다.', 'stat.classFew.adult': '반 기록은 3명이 넘으면 보입니다.',
    'bye.body.adult': '다음에 이 기기에서 별명을 누르거나 장 코드를 넣으면 이어집니다.', 'stopped.adult': '또르가 섰다',
    'result.preview.adult': '1장까지만 보고 낸 미리보기입니다. 다섯 장을 다 하면 달라질 수 있습니다.',
    'yes': '네', 'no': '아니요', 'ok': '알겠어요', 'cancel': '그만두기',
  };
  function T(key, vars, fallback) {
    const mode = G.rec ? G.rec.mode : 'kid';
    const D = G.D;
    let t = D.texts['ui.' + key + '.' + mode] != null ? D.texts['ui.' + key + '.' + mode] : D.texts['ui.' + key];
    if (t == null) t = UI[key + '.' + mode] != null ? UI[key + '.' + mode] : UI[key];
    if (t == null) t = fallback != null ? fallback : key;
    return vars ? C.fill(t, vars) : t;
  }
  /** 콘텐츠 글(조각 선택기 경유). keys 앞에서부터, 없으면 fallback */
  const isDummy = () => G.dataTag === 'dummy';
  const PH = k => '[글 준비 중: ' + k + '.' + (G.rec ? G.rec.mode : 'kid') + ']';
  const fb = (keys, fallback) => (!isDummy() && typeof fallback === 'string' && fallback.indexOf('[더미]') === 0 && keys && keys[0]) ? PH(keys[0]) : fallback;
  function TX(slot, keys, fallback, vars, extra) {
    const ctx = C.makeCtx(G.D, G.rec, extra);
    const r = C.pickText(G.D, slot, ctx, keys, fb(keys, fallback));
    return C.fill(r.text, Object.assign({ nick: G.rec.nick }, vars || {}));
  }
  function composeX(spec, extra, vars) {
    spec.forEach(sp => { sp.fallback = fb(sp.keys, sp.fallback); });
    return C.compose(G.D, spec, C.makeCtx(G.D, G.rec, extra), Object.assign({ nick: G.rec.nick }, vars || {}));
  }
  const DUMMY = s => '[더미] ' + s;
  const tokName = id => { const t = id && G.D.tokens[id]; return t ? (t[G.rec.mode] || t.kid || '') : ''; };

  // ───────────────────────── 저장(localStorage) ─────────────────────────
  const KEY = 'mdg_v1', TKEY = 'mdg_teacher_v1';
  const Store = {
    read() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : { slots: {}, settings: {} }; } catch (e) { G.storageOK = false; return { slots: {}, settings: {} }; } },
    write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { G.storageOK = false; return false; } },
    slots() { return this.read().slots || {}; },
    save(rec) {
      if (!rec || !rec.nick) return;
      const o = this.read(); o.slots = o.slots || {};
      rec.updated = Date.now();
      o.slots[rec.nick] = JSON.parse(JSON.stringify(rec));
      const names = Object.keys(o.slots);
      if (names.length > 40) names.sort((a, b) => (o.slots[a].updated || 0) - (o.slots[b].updated || 0)).slice(0, names.length - 40).forEach(n => delete o.slots[n]);
      this.write(o);
    },
    remove(nick) { const o = this.read(); if (o.slots) delete o.slots[nick]; this.write(o); },
    settings() { return Object.assign({ noTimer: false }, this.read().settings || {}); },
    setSetting(k, v) { const o = this.read(); o.settings = o.settings || {}; o.settings[k] = v; this.write(o); },
    tRead() { try { const s = localStorage.getItem(TKEY); return s ? JSON.parse(s) : { rooms: {} }; } catch (e) { return { rooms: {} }; } },
    tWrite(o) { try { localStorage.setItem(TKEY, JSON.stringify(o)); } catch (e) { /* 저장 못 해도 화면은 계속 */ } },
  };

  // ───────────────────────── db(있을 때만) ─────────────────────────
  function initDb() {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') { G.dbTried = true; return; }
      Promise.resolve(window.claude.use('db')).then(db => { G.db = db || null; G.dbTried = true; }).catch(() => { G.db = null; G.dbTried = true; });
    } catch (e) { G.db = null; G.dbTried = true; }
  }
  const safeRoom = r => String(r || '').trim().replace(/[^0-9A-Za-z_\-.~:@+가-힣]/g, '').slice(0, 40).replace(/[^0-9A-Za-z_\-~:@+]/g, c => 'u' + c.charCodeAt(0).toString(16));
  function roomCol(room) { if (!G.db || !room) return null; try { return G.db.collection('rooms/' + safeRoom(room) + '/records'); } catch (e) { return null; } }
  async function dbAdd(room, body) {
    const col = roomCol(room); if (!col) return false;
    try { await col.add(body); return true; } catch (e) { return false; }
  }
  async function dbRecords(room) {
    const col = roomCol(room); if (!col) return null;
    try {
      const snap = await Promise.race([col.limit(1000).get(), sleep(10000).then(() => null)]);
      if (!snap) return null;
      return snap.docs.map(d => d.data()).filter(Boolean);
    } catch (e) { return null; }
  }

  // ───────────────────────── 읽어 주기(O7) ─────────────────────────
  function initTTS() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      try {
        const vs = speechSynthesis.getVoices() || [];
        const ko = vs.filter(v => /^ko(-|_|$)/i.test(v.lang));
        if (ko.length) { G.tts.ok = true; G.tts.voice = ko.find(v => v.localService) || ko[0]; $$('.tts-only').forEach(e => e.hidden = false); }
      } catch (e) { /* 음성 없음 */ }
    };
    pick();
    try { speechSynthesis.addEventListener('voiceschanged', pick); } catch (e) { speechSynthesis.onvoiceschanged = pick; }
    setTimeout(pick, 1200);
  }
  function speak(text, onend) {
    if (!G.tts.ok || !G.tts.on || !text) { if (onend) onend(); return; }
    try {
      speechSynthesis.cancel();
      const chunks = String(text).replace(/\[더미\]/g, '').split(/(?<=[.?!])\s+|\n+/).filter(s => s.trim());
      let i = 0; let done = false;
      const fin = () => { if (!done) { done = true; if (onend) onend(); } };
      const guard = setTimeout(fin, Math.max(8000, text.length * 260));
      G.cleanup.push(() => clearTimeout(guard));
      const next = () => {
        if (i >= chunks.length) { clearTimeout(guard); fin(); return; }
        const u = new SpeechSynthesisUtterance(chunks[i++]);
        u.lang = 'ko-KR'; if (G.tts.voice) u.voice = G.tts.voice; u.rate = G.rec && G.rec.mode === 'kid' ? 0.92 : 1;
        u.onend = next; u.onerror = () => { clearTimeout(guard); fin(); };
        speechSynthesis.speak(u);
      };
      next();
    } catch (e) { if (onend) onend(); }
  }
  function stopSpeak() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* 무시 */ } }
  const LETTER = { A: '에이', B: '비', C: '씨', D: '디', E: '이', F: '에프', G: '지', H: '에이치', J: '제이', K: '케이', M: '엠', N: '엔', P: '피', Q: '큐', R: '알', S: '에스', T: '티', V: '브이', W: '더블유', X: '엑스', Y: '와이', Z: '제트', 0: '영', 1: '일', 2: '이', 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구' };
  function speakCode(code) { const s = code.replace(/\s/g, '').split('').map(c => LETTER[c] || c); const was = G.tts.on; G.tts.on = true; speak(s.slice(0, 4).join(', ') + '. ' + s.slice(4).join(', ') + '.', () => { G.tts.on = was; }); }

  // ───────────────────────── 하늘 ─────────────────────────
  const SKY = {
    title: 'linear-gradient(#2b2a4c,#4B4470 60%,#7a5a76)',
    dusk: 'linear-gradient(#4B4470,#8a6a86 45%,#d58f6e 85%,#F2A65A)',
    evening: 'linear-gradient(#1f2744,#36395f 55%,#5d4f7a)',
    night: 'linear-gradient(#11162b,#1d2643 60%,#24304A)',
    midnight: 'linear-gradient(#0d1124,#151b33 60%,#1c2440)',
    predawn: 'linear-gradient(#1c2440,#3d3d66 50%,#7b6488 80%,#E9B8B3)',
    dawn: 'linear-gradient(#6b6aa0,#b994a8 45%,#E9B8B3 75%,#FFF6E5)',
  };
  const SKY_BY_CH = { 1: 'dusk', 2: 'evening', 3: 'night', 4: 'midnight', 5: 'predawn' };
  function setSky(name) {
    const sky = $('#sky'); sky.style.background = SKY[name] || SKY.title; G.skyName = name;
    const st = { title: 0.4, dusk: 0.1, evening: 0.7, night: 1, midnight: 0.6, predawn: 0.35, dawn: 0 }[name] || 0;
    $$('#sky .star').forEach(s => s.style.opacity = (+s.dataset.b * st).toFixed(2));
    const moon = $('#sky .moon'); if (moon) moon.style.opacity = name === 'night' ? 1 : name === 'midnight' ? 0.5 : 0;
  }
  function buildSky() {
    let s = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">';
    let seed = 7; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 70; i++) s += `<circle class="star" data-b="${(0.4 + r() * 0.6).toFixed(2)}" cx="${(r() * 100).toFixed(1)}" cy="${(r() * 60).toFixed(1)}" r="${(0.12 + r() * 0.2).toFixed(2)}" fill="#FFF6E5" style="transition:opacity 1.2s"/>`;
    s += '<g class="moon" style="transition:opacity 1.2s;opacity:0"><circle cx="82" cy="14" r="5" fill="#FFF6E5" opacity=".95"/><circle cx="84.2" cy="12.6" r="4.4" fill="#1d2643"/></g></svg>';
    $('#sky').innerHTML = s;
  }

  // ───────────────────────── SVG: 인물·소품 ─────────────────────────
  // 소품(schema 3절 prop 키 + 계획서 7.2 사물). 사람 기준 좌표: 머리 (0,-5) r6, 몸 (−6..6, 0..15)
  const PROP = {
    headphones: '<path d="M-6.5,-5 A6.8,6.8 0 0 1 6.5,-5" fill="none" stroke="#24304A" stroke-width="2"/><rect x="-8" y="-6" width="3" height="5" rx="1" fill="#F2A65A" stroke="#24304A" stroke-width=".8"/><rect x="5" y="-6" width="3" height="5" rx="1" fill="#F2A65A" stroke="#24304A" stroke-width=".8"/>',
    hardhat: '<path d="M-7,-7 a7,6 0 0 1 14,0 z" fill="#F7D774" stroke="#24304A" stroke-width="1"/><rect x="-8" y="-8" width="16" height="2" rx="1" fill="#F7D774" stroke="#24304A" stroke-width=".6"/>',
    shovel: '<path d="M9,14 V-2" stroke="#7a5a3a" stroke-width="1.6"/><path d="M6.5,14 h5 l-1,4 h-3z" fill="#9aa3ad" stroke="#24304A" stroke-width=".7"/>',
    backpack: '<rect x="4" y="1" width="7" height="10" rx="2" fill="#7FA67A" stroke="#24304A" stroke-width="1"/>',
    cart: '<g transform="translate(13,6)"><rect x="-4" y="-4" width="10" height="7" rx="1" fill="#c99a5b" stroke="#24304A" stroke-width=".8"/><circle cx="-2" cy="5" r="1.8" fill="#24304A"/><circle cx="4" cy="5" r="1.8" fill="#24304A"/></g>',
    mask: '<rect x="-4" y="-4" width="8" height="4" rx="1.5" fill="#ffffff" stroke="#24304A" stroke-width=".7"/>',
    knit_hat: '<path d="M-6.5,-7 a6.5,6.5 0 0 1 13,0 z" fill="#E9B8B3" stroke="#24304A" stroke-width=".8"/><circle cx="0" cy="-14" r="2" fill="#E9B8B3" stroke="#24304A" stroke-width=".6"/>',
    gown: '<rect x="-7" y="0" width="14" height="17" rx="4" fill="#bfd8e8" stroke="#24304A" stroke-width="1.1"/>',
    bike_helmet: '<path d="M-7,-6 a7,7 0 0 1 14,0 z" fill="#6c8fb3" stroke="#24304A" stroke-width=".9"/><path d="M-3,-11 v4 M1,-12 v5 M4,-10 v3" stroke="#FFF6E5" stroke-width=".9"/>',
    ball: '<circle cx="10" cy="12" r="3.5" fill="#fff" stroke="#24304A" stroke-width="1"/>',
    water_bottle: '<rect x="7" y="3" width="4" height="8" rx="1.5" fill="#6c8fb3" stroke="#24304A" stroke-width=".7"/>',
    basket: '<path d="M6,6 h9 l-1.5,6 h-6z" fill="#c99a5b" stroke="#24304A" stroke-width=".8"/><path d="M7.5,6 a3,3 0 0 1 6,0" fill="none" stroke="#24304A" stroke-width=".8"/>',
    coat: '<rect x="-7" y="0" width="14" height="17" rx="4" fill="#5a4a6a" stroke="#24304A" stroke-width="1.1"/><path d="M0,1 v15" stroke="#FFF6E5" stroke-width=".6"/>',
    thermos: '<rect x="7" y="1" width="4.5" height="10" rx="1.5" fill="#9aa3ad" stroke="#24304A" stroke-width=".7"/>',
    whistle: '<path d="M-3,0 l3,4 l3,-4" fill="none" stroke="#24304A" stroke-width=".7"/><circle cx="0" cy="5" r="1.6" fill="#F7D774" stroke="#24304A" stroke-width=".6"/>',
    tripod: '<g transform="translate(13,0)"><rect x="-3" y="-4" width="7" height="5" rx="1" fill="#24304A"/><path d="M0,1 l-4,13 M0,1 v13 M0,1 l4,13" stroke="#24304A" stroke-width=".9"/></g>',
    flag: '<path d="M9,15 V-10" stroke="#24304A" stroke-width="1.2"/><path d="M9,-10 h8 l-2,3 l2,3 h-8z" fill="#7FA67A" stroke="#24304A" stroke-width=".7"/>',
    umbrella: '<path d="M6,-2 a6,6 0 0 1 12,0 z" fill="#7FA67A" stroke="#24304A" stroke-width="1"/><path d="M12,-2 v13" stroke="#24304A" stroke-width="1"/>',
    cup: '<rect x="7" y="4" width="5" height="6" rx="1" fill="#FFF6E5" stroke="#24304A" stroke-width=".8"/>',
    jam: '<rect x="7" y="3" width="6" height="7" rx="1.5" fill="#d9707a" stroke="#24304A" stroke-width=".8"/><rect x="7" y="2" width="6" height="2" fill="#F7D774" stroke="#24304A" stroke-width=".5"/>',
    dog: '<g transform="translate(14,11)"><ellipse cx="0" cy="0" rx="5" ry="3.2" fill="#c99a5b" stroke="#24304A" stroke-width=".8"/><circle cx="5" cy="-3" r="2.6" fill="#c99a5b" stroke="#24304A" stroke-width=".8"/><path d="M-3,3 v2 M3,3 v2" stroke="#24304A"/></g>',
    report_card: '<rect x="6" y="3" width="7" height="9" fill="#fff" stroke="#24304A" stroke-width=".8"/><path d="M7.5,6 h4 M7.5,8.5 h4" stroke="#9aa"/>',
    lunchbox: '<rect x="6" y="5" width="9" height="6" rx="1.5" fill="#E9B8B3" stroke="#24304A" stroke-width=".8"/>',
    lantern: '<rect x="7" y="2" width="5" height="7" rx="1.5" fill="#F7D774" stroke="#24304A" stroke-width="1"/><path d="M9.5,2 v-3" stroke="#24304A"/>',
    lamp: '<rect x="7" y="2" width="5" height="7" rx="1.5" fill="#F7D774" stroke="#24304A" stroke-width="1"/>',
    tool: '<path d="M7,4 l6,-6 m-1.5,-1.5 l3,3" stroke="#7a7f8f" stroke-width="2" stroke-linecap="round"/>',
    bag: '<rect x="5" y="3" width="7" height="8" rx="2" fill="#c99a5b" stroke="#24304A" stroke-width="1"/>',
    hat: '<rect x="-7" y="-12" width="14" height="3" rx="1.5" fill="#24304A"/><rect x="-4.5" y="-15" width="9" height="4" rx="1.5" fill="#24304A"/>',
    book: '<rect x="5" y="4" width="7" height="6" fill="#E9B8B3" stroke="#24304A" stroke-width="1"/>',
    cane: '<path d="M8,15 v-12 a2,2 0 0 1 4,0" fill="none" stroke="#7a5a3a" stroke-width="1.6"/>',
    scarf: '<rect x="-6" y="0" width="12" height="3" rx="1.5" fill="#F2A65A"/>',
    labcoat: '',
  };
  const BODY_PROPS = { gown: 1, coat: 1, labcoat: 1 };
  const SKIN = ['#F4D9B8', '#E8C39E', '#D9A97E', '#F0CFA8'];
  const CLOTH = ['#7FA67A', '#4B4470', '#F2A65A', '#E9B8B3', '#6c8fb3', '#c99a5b'];
  function personSVG(x, y, i, prop) {
    const skin = SKIN[i % SKIN.length], cloth = prop === 'labcoat' ? '#ffffff' : CLOTH[(i * 2 + 1) % CLOTH.length];
    let s = `<g transform="translate(${x},${y})">`;
    s += BODY_PROPS[prop] ? PROP[prop] : `<rect x="-6" y="0" width="12" height="15" rx="5" fill="${cloth}" stroke="#24304A" stroke-width="1.2"/>`;
    s += `<circle cx="0" cy="-5" r="6" fill="${skin}" stroke="#24304A" stroke-width="1.2"/>`;
    if (prop && !BODY_PROPS[prop] && PROP[prop]) s += PROP[prop];
    return s + '</g>';
  }
  function objectSVG(kind, x, y) {
    const O = {
      bear: '<ellipse cx="0" cy="4" rx="11" ry="8" fill="#3b3330" stroke="#24304A"/><circle cx="0" cy="-6" r="6.5" fill="#3b3330" stroke="#24304A"/><circle cx="-5" cy="-11" r="2.5" fill="#3b3330"/><circle cx="5" cy="-11" r="2.5" fill="#3b3330"/><path d="M-4,-3 l4,2 l4,-2" stroke="#FFF6E5" stroke-width="1.6" fill="none"/>',
      frame: '<rect x="-11" y="-12" width="22" height="18" rx="2" fill="#FFF6E5" stroke="#c99a5b" stroke-width="3"/><path d="M-7,3 l5,-7 l4,4 l3,-3 l3,6z" fill="#7FA67A"/><circle cx="5" cy="-6" r="2" fill="#F2A65A"/>',
      artwork: '<rect x="-11" y="-12" width="22" height="18" rx="2" fill="#FFF6E5" stroke="#c99a5b" stroke-width="3"/><path d="M-7,3 l5,-7 l4,4 l3,-3 l3,6z" fill="#7FA67A"/>',
      paper: '<rect x="-9" y="-12" width="16" height="20" fill="#fff" stroke="#24304A"/><rect x="-6" y="-14" width="16" height="20" fill="#fff" stroke="#24304A"/><path d="M-3,-9 h10 M-3,-5 h10 M-3,-1 h7" stroke="#9aa"/>',
      manuscript: '<rect x="-9" y="-12" width="16" height="20" fill="#fff" stroke="#24304A"/><rect x="-6" y="-14" width="16" height="20" fill="#fff" stroke="#24304A"/><path d="M-3,-9 h10 M-3,-5 h10 M-3,-1 h7" stroke="#9aa"/>',
      sack: '<path d="M-10,8 q-2,-14 4,-16 h12 q6,2 4,16z" fill="#c99a5b" stroke="#24304A"/><path d="M-5,-8 q5,-5 10,0" fill="none" stroke="#24304A"/>',
      storehouse: '<path d="M-14,8 v-14 l14,-9 l14,9 v14z" fill="#c99a5b" stroke="#24304A"/><rect x="-4" y="-1" width="8" height="9" fill="#7a5a3a"/>',
      camera: '<rect x="-10" y="-6" width="20" height="13" rx="3" fill="#6c8fb3" stroke="#24304A"/><circle cx="0" cy="0" r="4" fill="#FFF6E5" stroke="#24304A"/><path d="M0,7 v8" stroke="#24304A" stroke-width="2"/>',
      bell: '<path d="M-8,10 v-14 l8,-8 l8,8 v14z" fill="#c9a6d0" stroke="#24304A"/><path d="M-3,2 q3,-8 6,0z" fill="#F7D774" stroke="#24304A"/>',
      hedgehog: '<ellipse cx="0" cy="3" rx="11" ry="7" fill="#7a5a3a" stroke="#24304A"/><path d="M-10,0 l-3,-4 l4,0 l-1,-5 l4,3 l1,-5 l3,4 l2,-5 l2,5 l3,-4 l0,6" fill="#5a4030" stroke="#24304A" stroke-width=".8"/><circle cx="8" cy="2" r="1" fill="#24304A"/>',
      bus: '<rect x="-14" y="-10" width="28" height="18" rx="4" fill="#F7D774" stroke="#24304A"/><rect x="-11" y="-7" width="8" height="6" fill="#cfe" stroke="#24304A" stroke-width=".7"/><rect x="0" y="-7" width="8" height="6" fill="#cfe" stroke="#24304A" stroke-width=".7"/><circle cx="-8" cy="9" r="3" fill="#24304A"/><circle cx="8" cy="9" r="3" fill="#24304A"/>',
      pill: '<rect x="-6" y="-11" width="12" height="18" rx="3" fill="#E9B8B3" stroke="#24304A"/><rect x="-4" y="-14" width="8" height="4" rx="1" fill="#7FA67A" stroke="#24304A"/>',
      medicine: '<rect x="-6" y="-11" width="12" height="18" rx="3" fill="#E9B8B3" stroke="#24304A"/><rect x="-4" y="-14" width="8" height="4" rx="1" fill="#7FA67A" stroke="#24304A"/>',
      box: '<rect x="-10" y="-9" width="20" height="16" rx="2" fill="#c99a5b" stroke="#24304A"/><path d="M-10,-3 h20" stroke="#24304A"/>',
      tree: '<path d="M0,-16 l10,14 h-6 l7,9 h-22 l7,-9 h-6z" fill="#7FA67A" stroke="#24304A"/><rect x="-2" y="7" width="4" height="5" fill="#7a5a3a"/>',
      forest: '<path d="M-8,-12 l8,12 h-16z M6,-16 l9,14 h-18z" fill="#7FA67A" stroke="#24304A"/>',
      cat: '<ellipse cx="0" cy="4" rx="8" ry="6" fill="#d9a97e" stroke="#24304A"/><circle cx="0" cy="-5" r="5" fill="#d9a97e" stroke="#24304A"/>',
    };
    return `<g transform="translate(${x},${y})">${O[kind] || O.box}</g>`;
  }
  /** 선로 하나에 서 있는 것: {n, prop, fog, label} */
  function groupSVG(t, cx, cy) {
    const n = +t.n || 0; const prop = t.prop || '';
    const objOnly = !n || (!PROP[prop] && prop && prop !== 'none');
    let s = '';
    const shown = Math.min(n, 5); const w = 17;
    const x0 = cx - (shown - 1) * w / 2 - (objOnly && n ? 12 : 0);
    for (let i = 0; i < shown; i++) s += personSVG(x0 + i * w, cy + (i % 2 ? 3 : 0), i + (cx > 180 ? 2 : 0), objOnly ? '' : (i === 0 || prop === 'headphones' || prop === 'hardhat' || prop === 'shovel' ? prop : ''));
    if (objOnly && prop && prop !== 'none') s += objectSVG(prop, n ? x0 + shown * w + 6 : cx, cy + 4);
    if (n > 5 || t.label) s += `<text x="${cx}" y="${cy + 32}" text-anchor="middle" font-size="11" fill="#FFF6E5" font-weight="700">${esc(t.label || ('× ' + n))}</text>`;
    if (t.fog) s = `<g opacity=".5">${s}</g><ellipse cx="${cx}" cy="${cy + 4}" rx="${Math.max(34, shown * 12)}" ry="19" fill="#E9B8B3" opacity=".8"/><text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="16" font-weight="800" fill="#24304A">?</text>`;
    return s;
  }
  /** 문항 선로 정보: tracks(schema) 또는 선택지에서 만든 것 */
  function tracksOf(v) {
    const sides = sidesFor(v); const tr = {};
    if (v.tracks) Object.keys(v.tracks).forEach(k => { const t = v.tracks[k]; const tok = t.token && G.D.tokens[t.token]; tr[k] = { n: t.n != null ? t.n : (tok ? tok.n : 1), prop: (tok && tok.prop) || t.prop || '', fog: !!t.fog, label: t.label || '' }; });
    else v.choices.forEach((c, i) => { tr[sides[i]] = { n: c.people != null ? c.people : 1, prop: c.prop || '', fog: !!c.fog }; });
    sides.forEach(sd => { if (!tr[sd]) tr[sd] = { n: 0, prop: '' }; });
    return tr;
  }
  function railPath(d) {
    return `<path d="${d}" fill="none" stroke="#5a4a3a" stroke-width="13" stroke-dasharray="3 6"/>` +
      `<path d="${d}" fill="none" stroke="#c9c2b4" stroke-width="8"/><path d="${d}" fill="none" stroke="#3a3550" stroke-width="4"/>`;
  }
  function cartSVG() {
    return `<g id="cart"><g id="cartBody">
      <rect x="-15" y="-11" width="30" height="24" rx="7" fill="#4B4470" stroke="#FFF6E5" stroke-width="2"/>
      <rect x="-10" y="-6" width="20" height="9" rx="3" fill="#24304A"/>
      <circle cx="-15" cy="6" r="3.5" fill="#24304A" stroke="#FFF6E5" stroke-width="1.2"/><circle cx="15" cy="6" r="3.5" fill="#24304A" stroke="#FFF6E5" stroke-width="1.2"/>
      <circle cx="-15" cy="-5" r="3.5" fill="#24304A" stroke="#FFF6E5" stroke-width="1.2"/><circle cx="15" cy="-5" r="3.5" fill="#24304A" stroke="#FFF6E5" stroke-width="1.2"/>
      <path d="M-7,-30 L-30,-104 L30,-104 L7,-30Z" fill="url(#beamG)"/>
      <g id="lampRingG"><circle cx="0" cy="-27" r="16" fill="rgba(27,34,58,.35)" stroke="rgba(255,246,229,.3)" stroke-width="5"/>
      <circle id="lampRing" cx="0" cy="-27" r="16" fill="none" stroke="#F7D774" stroke-width="5" stroke-linecap="round" transform="rotate(-90 0 -27)" stroke-dasharray="100.53" stroke-dashoffset="0"/></g>
      <circle cx="0" cy="-27" r="12" fill="#F7D774" opacity=".28"/><circle cx="0" cy="-27" r="7.5" fill="#F7D774" stroke="#24304A" stroke-width="1.2"/>
    </g></g>`;
  }
  const END = { left: [72, 50], right: [288, 50], center: [180, 40] };
  const MID = { left: [116, 108], right: [244, 108], center: [196, 98] };
  const BRANCH_D = {
    left: 'M180,150 C180,118 110,104 72,64',
    right: 'M180,150 C180,118 250,104 288,64',
    center: 'M180,150 L180,52',
  };
  function sidesFor(v) {
    const n = v.choices.length; const used = {};
    return v.choices.map((c, i) => {
      let sd = c.side || (n === 2 ? ['left', 'right'][i] : ['left', 'right', 'center', 'center'][i]);
      if (used[sd] && !v.tracks) sd = ['left', 'right', 'center'].find(x => !used[x]) || sd; used[sd] = 1; return sd;
    });
  }
  function trackSceneSVG(v) {
    const sides = sidesFor(v); const tr = tracksOf(v); const stage = v.stage || (sides.length > 2 ? 'fork3' : 'fork2');
    const usedSides = Array.from(new Set(sides.concat(Object.keys(tr))));
    let s = `<svg class="scene-svg" id="scn" viewBox="0 0 360 250" role="img" aria-label="${esc(sceneAria(v, sides, tr))}">`;
    s += '<defs><linearGradient id="fogG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6E5" stop-opacity=".95"/><stop offset=".7" stop-color="#E9B8B3" stop-opacity=".85"/><stop offset="1" stop-color="#E9B8B3" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="beamG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F7D774" stop-opacity=".42"/><stop offset="1" stop-color="#F7D774" stop-opacity="0"/></linearGradient>' + sceneBackdropDefs() + '</defs>';
    s += sceneBackdrop();
    if (stage === 'loop') s += '<path d="M288,64 C300,4 60,4 72,64" fill="none" stroke="#c9c2b4" stroke-width="5" stroke-dasharray="7 6" opacity=".8"/>';
    s += railPath('M180,250 L180,150');
    usedSides.forEach(sd => { s += railPath(BRANCH_D[sd]); });
    if (stage === 'stations' || stage === 'plaza') usedSides.forEach(sd => {
      const [x, y] = END[sd];
      s += stage === 'stations'
        ? `<g transform="translate(${x},${y - 10})" opacity=".85"><path d="M-30,-18 l30,-14 l30,14z" fill="#4B4470" stroke="#FFF6E5" stroke-width="1"/><rect x="-26" y="-18" width="52" height="34" fill="rgba(255,246,229,.12)"/></g>`
        : `<g transform="translate(${x + (sd === 'left' ? 38 : -38)},${y + 8})"><path d="M0,16 V-14" stroke="#c9c2b4" stroke-width="2"/><rect x="-12" y="-20" width="24" height="10" rx="2" fill="#FFF6E5" stroke="#24304A"/></g>`;
    });
    s += '<g id="switch" transform="translate(180,150)"><rect x="-3" y="-20" width="6" height="22" rx="3" fill="#F2A65A" stroke="#24304A" stroke-width="1.2"/></g>';
    s += `<g transform="translate(226,182)"><rect x="-12" y="4" width="24" height="9" rx="3" fill="#24304A" stroke="#FFF6E5" stroke-width="1.2"/>
      <g id="lever"><path d="M0,6 L0,-22" stroke="#c9c2b4" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-24" r="5.5" fill="#F2A65A" stroke="#24304A" stroke-width="1.2"/></g></g>`;
    // 선로 위 사람·사물 (육교: 인원이 적은 쪽이 다리 위)
    const bridgeSide = Object.keys(tr).sort((a, b) => (+tr[a].n || 0) - (+tr[b].n || 0))[0];
    usedSides.forEach(sd => {
      const t = tr[sd]; if (!t) return;
      let [x, y] = END[sd];
      if (stage === 'footbridge' && sd === bridgeSide) {
        const bx = sd === 'left' ? 42 : 214;
        s += `<g><rect x="${bx}" y="84" width="104" height="8" rx="2" fill="#9aa3ad" stroke="#24304A"/><path d="M${bx + 6},84 v-10 M${bx + 98},84 v-10 M${bx + 4},76 h96" stroke="#c9c2b4" stroke-width="2"/><path d="M${bx + 8},92 v30 M${bx + 96},92 v30" stroke="#9aa3ad" stroke-width="5"/></g>`;
        x = bx + 52; y = 66;
      }
      s += `<g class="grp" transform="translate(${x},${y}) scale(1.35) translate(${-x},${-y})">${groupSVG(t, x, y)}</g>`;
    });
    // 선택지 표시(그 선로로 또르가 감)
    v.choices.forEach((c, i) => {
      const [x, y] = MID[sides[i]];
      s += `<g transform="translate(${x},${y})" aria-hidden="true"><circle r="10" fill="#24304A" stroke="#FFF6E5" stroke-width="1.8"/><text y="4.8" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF6E5">${{ left: '←', right: '→', center: '↑' }[sides[i]] || c.key}</text></g>`;
    });
    if (stage === 'fog') s += '<ellipse cx="180" cy="60" rx="150" ry="30" fill="#E9B8B3" opacity=".22"/>';
    s += '<rect id="fog" x="0" y="0" width="360" height="120" fill="url(#fogG)" opacity="0"/>';
    s += `<g id="cartWrap" transform="translate(180,222)">${cartSVG()}</g>`;
    s += '<text id="sfx" x="118" y="214" text-anchor="middle" font-size="17" font-weight="800" fill="#FFF6E5" stroke="#24304A" stroke-width="3" paint-order="stroke" transform="rotate(-8 118 214)" opacity="0"></text>';
    return s + '</svg>';
  }
  // 장면 배경: 장의 하늘 빛에 맞춘 그림책풍 언덕(빨강 없음)
  const SCENE_PAL = {
    dusk: ['#4a4474', '#96688a', '#eaa06a', '#F7D774', '#4d4470', '#3a3862', '#2a3050'],
    evening: ['#1f2744', '#3a3d66', '#6a5a86', '#E9B8B3', '#2f3358', '#272c4e', '#1d2440'],
    night: ['#11162b', '#1d2643', '#33406a', '#FFF6E5', '#1f2846', '#19203a', '#131a30'],
    midnight: ['#0d1124', '#151b33', '#262f52', '#c9c2b4', '#19203a', '#141a31', '#0f1428'],
    predawn: ['#1c2440', '#4a4674', '#b98a9c', '#E9B8B3', '#3a3a64', '#2c3054', '#222a48'],
  };
  function scenePal() { return SCENE_PAL[G.skyName] || SCENE_PAL.dusk; }
  function sceneBackdropDefs() {
    const p = scenePal();
    return `<linearGradient id="scSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".5" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient>` +
      `<radialGradient id="scSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${p[3]}" stop-opacity=".9"/><stop offset=".35" stop-color="${p[3]}" stop-opacity=".35"/><stop offset="1" stop-color="${p[3]}" stop-opacity="0"/></radialGradient>` +
      '<clipPath id="scClip"><rect x="0" y="0" width="360" height="250" rx="18"/></clipPath>';
  }
  function sceneBackdrop() {
    const p = scenePal();
    let s = '<g clip-path="url(#scClip)"><rect x="0" y="0" width="360" height="250" fill="url(#scSky)"/>';
    let seed = 11; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 14; i++) s += `<circle cx="${(r() * 360).toFixed(0)}" cy="${(r() * 70).toFixed(0)}" r="${(0.6 + r() * 0.8).toFixed(1)}" fill="#FFF6E5" opacity="${(0.25 + r() * 0.4).toFixed(2)}"/>`;
    s += '<circle cx="180" cy="118" r="78" fill="url(#scSun)"/>';
    s += `<path d="M0,112 Q50,92 104,106 T214,98 T300,104 T360,96 V250 H0Z" fill="${p[4]}"/>`;
    s += `<path d="M0,150 Q70,128 150,142 T300,134 T360,140 V250 H0Z" fill="${p[5]}"/>`;
    s += `<path d="M0,204 Q90,180 180,192 T360,184 V250 H0Z" fill="${p[6]}"/>`;
    // 멀리 나무 몇 그루와 풀
    [[30, 126, 1], [48, 130, .7], [326, 122, 1], [344, 127, .75]].forEach(([x, y, k]) => { s += `<path d="M${x},${y} v${-6 * k} M${x - 7 * k},${y - 5 * k} q${7 * k},${-20 * k} ${14 * k},0z" fill="${p[6]}" stroke="${p[6]}" stroke-width="1.5" opacity=".75"/>`; });
    [[40, 226], [70, 236], [300, 222], [330, 234], [128, 240], [250, 238]].forEach(([x, y]) => { s += `<path d="M${x},${y} q-2,-7 -5,-9 M${x},${y} q0,-8 1,-11 M${x},${y} q3,-6 6,-8" stroke="#7FA67A" stroke-width="1.4" fill="none" opacity=".55" stroke-linecap="round"/>`; });
    return s + '</g>';
  }
  function sceneAria(v, sides, tr) {
    const nm = { left: '왼쪽', right: '오른쪽', center: '가운데' };
    const people = Object.keys(tr).map(sd => `${nm[sd]} 선로에 ${tr[sd].n ? tr[sd].n + '명' : '사람 없음'}${tr[sd].fog ? '(안개 속)' : ''}`).join(', ');
    return people + '. ' + v.choices.map((c, i) => `${c.key}를 고르면 ${nm[sides[i]]} 선로로 가요`).join(', ');
  }
  function waitroomSVG() {
    return `<svg class="scene-svg" viewBox="0 0 360 170" role="img" aria-label="시간이 멈춘 대합실">
      <rect x="0" y="0" width="360" height="170" fill="#3a3862"/>
      <rect x="0" y="0" width="360" height="132" fill="#4B4470"/><rect x="0" y="126" width="360" height="6" fill="#33325c"/>
      <rect x="0" y="132" width="360" height="38" fill="#2a3050"/>
      <g transform="translate(64,30)"><rect x="0" y="0" width="74" height="56" rx="6" fill="#24304A" stroke="#FFF6E5" stroke-opacity=".5" stroke-width="2"/><path d="M37,0 v56 M0,28 h74" stroke="#FFF6E5" stroke-opacity=".35" stroke-width="2"/><circle cx="54" cy="14" r="5" fill="#FFF6E5" opacity=".8"/><circle cx="16" cy="40" r="1" fill="#FFF6E5" opacity=".7"/><circle cx="24" cy="12" r="1" fill="#FFF6E5" opacity=".6"/></g>
      <g transform="translate(206,52)"><circle r="24" fill="#FFF6E5" stroke="#24304A" stroke-width="2.5"/><path d="M0,-19 v4 M0,19 v-4 M-19,0 h4 M19,0 h-4" stroke="#24304A" stroke-width="2" stroke-linecap="round"/><path d="M0,0 V-14 M0,0 H10" stroke="#24304A" stroke-width="3" stroke-linecap="round"/><circle r="2.5" fill="#F2A65A" stroke="#24304A"/></g>
      <rect x="110" y="110" width="170" height="10" rx="4" fill="#c99a5b" stroke="#24304A" stroke-width="1.3"/><rect x="120" y="120" width="6" height="20" fill="#7a5a3a"/><rect x="264" y="120" width="6" height="20" fill="#7a5a3a"/>
      <rect x="110" y="92" width="170" height="8" rx="4" fill="#c99a5b" stroke="#24304A" stroke-width="1.3"/>
      <circle cx="312" cy="112" r="26" fill="#F7D774" opacity=".16"/>
      <g transform="translate(312,116)"><rect x="-7" y="-2" width="14" height="18" rx="3" fill="#F7D774" stroke="#24304A" stroke-width="1.3"/><path d="M0,-2 v-9 M-5,-11 h10" stroke="#24304A" stroke-width="1.5"/><rect x="-9" y="16" width="18" height="4" rx="2" fill="#24304A"/></g>
      </svg>`;
  }
  const BENCH_PROPS = ['umbrella', 'lunch', 'scarf', 'book', 'cup'];
  function benchSVG(n) {
    let s = `<svg viewBox="0 0 360 150" class="scene-svg" role="img" aria-label="간이역 벤치, 소품 ${n}개">
      <defs><linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3862"/><stop offset=".6" stop-color="#6b5580"/><stop offset="1" stop-color="#b9788a"/></linearGradient>
      <radialGradient id="stLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F7D774" stop-opacity=".75"/><stop offset="1" stop-color="#F7D774" stop-opacity="0"/></radialGradient></defs>
      <rect x="0" y="0" width="360" height="150" fill="url(#stSky)"/>
      <circle cx="40" cy="22" r="1.2" fill="#FFF6E5" opacity=".7"/><circle cx="118" cy="14" r="1" fill="#FFF6E5" opacity=".6"/><circle cx="196" cy="26" r="1.2" fill="#FFF6E5" opacity=".5"/><circle cx="330" cy="18" r="1.1" fill="#FFF6E5" opacity=".7"/><circle cx="80" cy="40" r=".9" fill="#FFF6E5" opacity=".5"/>
      <path d="M0,98 Q70,80 150,92 T300,84 T360,90 V150 H0Z" fill="#33325c"/>
      <circle cx="300" cy="34" r="46" fill="url(#stLamp)"/>
      <rect x="297" y="40" width="5" height="80" fill="#24304A"/><path d="M290,40 h19 l-3,-14 h-13z" fill="#F7D774" stroke="#24304A" stroke-width="1.5"/><rect x="288" y="22" width="23" height="5" rx="2" fill="#24304A"/>
      <rect x="0" y="118" width="360" height="32" fill="#24304A"/><rect x="0" y="118" width="360" height="5" fill="#c9c2b4" opacity=".55"/>
      <path d="M0,140 H360" stroke="#F7D774" stroke-width="2" stroke-dasharray="14 10" opacity=".45"/>
      <rect x="236" y="52" width="5" height="68" fill="#24304A"/><rect x="212" y="44" width="54" height="22" rx="5" fill="#FFF6E5" stroke="#24304A" stroke-width="1.5"/><text x="239" y="60" font-size="12" text-anchor="middle" fill="#24304A" font-weight="800">${esc(T('station.title'))}</text>
      <rect x="54" y="88" width="150" height="10" rx="4" fill="#c99a5b" stroke="#24304A" stroke-width="1.3"/><rect x="54" y="68" width="150" height="9" rx="4" fill="#c99a5b" stroke="#24304A" stroke-width="1.3"/>
      <rect x="64" y="98" width="6" height="21" fill="#7a5a3a"/><rect x="188" y="98" width="6" height="21" fill="#7a5a3a"/><rect x="64" y="77" width="5" height="11" fill="#7a5a3a"/><rect x="189" y="77" width="5" height="11" fill="#7a5a3a"/>`;
    const P = {
      umbrella: '<g transform="translate(42,82) rotate(-14)"><path d="M0,0 v36" stroke="#24304A" stroke-width="2.2" stroke-linecap="round"/><path d="M-5,6 q5,-12 10,0 l-5,22z" fill="#7FA67A" stroke="#24304A" stroke-width="1.2"/><path d="M0,0 q-4,-5 -7,-1" fill="none" stroke="#24304A" stroke-width="2.2" stroke-linecap="round"/></g>',
      lunch: '<g transform="translate(78,76)"><rect x="0" y="0" width="22" height="12" rx="3" fill="#E9B8B3" stroke="#24304A"/><path d="M0,4 h22" stroke="#24304A"/></g>',
      scarf: '<g transform="translate(110,78)"><path d="M0,0 q14,6 28,0 v6 q-14,6 -28,0z" fill="#F2A65A" stroke="#24304A"/><path d="M24,4 v12 h5 v-12" fill="#F2A65A" stroke="#24304A"/></g>',
      book: '<g transform="translate(146,76)"><rect x="0" y="0" width="20" height="12" fill="#6c8fb3" stroke="#24304A"/><rect x="2" y="-4" width="18" height="5" fill="#4B4470" stroke="#24304A"/></g>',
      cup: '<g transform="translate(176,74)"><rect x="0" y="0" width="11" height="14" rx="2" fill="#FFF6E5" stroke="#24304A"/><path d="M11,3 q5,3 0,7" fill="none" stroke="#24304A"/><path d="M3,-3 q2,-4 0,-7 M7,-3 q2,-4 0,-7" stroke="#FFF6E5" fill="none" opacity=".7"/></g>',
    };
    for (let i = 0; i < Math.min(n, 5); i++) s += P[BENCH_PROPS[i]];
    return s + '</svg>';
  }
  function routeMapSVG(route) {
    const on = '#F2A65A', off = 'rgba(255,246,229,.55)';
    const star = route === 'star', moon = route === 'moon';
    return `<svg viewBox="0 0 360 120" class="scene-svg" role="img" aria-label="노선도: ${star ? T('map.star') : T('map.moon')}로 가요">
      <path d="M20,60 H120" stroke="${on}" stroke-width="6" stroke-linecap="round"/>
      <path d="M120,60 C160,60 170,28 220,28 H340" stroke="${star ? on : off}" stroke-width="6" fill="none" ${star ? '' : 'stroke-dasharray="6 8"'} stroke-linecap="round"/>
      <path d="M120,60 C160,60 170,92 220,92 H340" stroke="${moon ? on : off}" stroke-width="6" fill="none" ${moon ? '' : 'stroke-dasharray="6 8"'} stroke-linecap="round"/>
      <circle cx="20" cy="60" r="8" fill="#FFF6E5"/><circle cx="120" cy="60" r="8" fill="#FFF6E5"/>
      <text x="20" y="88" fill="#FFF6E5" font-size="13" text-anchor="middle">1장</text>
      <text x="230" y="18" fill="#FFF6E5" font-size="14" font-weight="700">★ ${esc(T('map.star'))}</text>
      <text x="230" y="114" fill="#FFF6E5" font-size="14" font-weight="700">☾ ${esc(T('map.moon'))}</text>
    </svg>`;
  }
  const GROUP_COLOR = { star: '#6c8fb3', moon: '#7FA67A', lamp: '#F2A65A' };
  function badgeSVG(id, big) {
    const D = G.D; const p = D.philosophers[id]; const isMain = !!p;
    const name = philName(id);
    const color = isMain ? GROUP_COLOR[C.groupOfPhil(D, id)] || '#4B4470' : '#c9c2b4';
    const sz = big ? 72 : 52;
    return `<svg class="badge" viewBox="0 0 52 52" width="${sz}" height="${sz}" aria-hidden="true"><circle cx="26" cy="26" r="23" fill="${color}" stroke="#24304A" stroke-width="2.5" ${isMain ? '' : 'stroke-dasharray="4 3"'}/><text x="26" y="33" text-anchor="middle" font-size="20" font-weight="800" fill="#24304A">${esc((p && p.symbol) || name.charAt(0))}</text></svg>`;
  }
  function philName(id) { return (G.D.names && G.D.names[id]) || id; }
  function radarSVG(p, overlay) {
    const cx = 160, cy = 150, R = 105; const mode = G.rec.mode;
    const pt = (k, r) => { const a = -Math.PI / 2 + k * Math.PI / 3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    let s = `<svg class="radar" viewBox="-24 0 368 300" role="img" aria-label="내 선택 모양: ${C.AXIS_NAMES[mode].map((n, i) => n + ' ' + Math.round(p[i] * 100)).join(', ')}">`;
    [0.25, 0.5, 0.75, 1].forEach(f => { s += `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => pt(k, R * f).join(',')).join(' ')}" fill="none" stroke="#d9cdb8" stroke-width="1"/>`; });
    for (let k = 0; k < 6; k++) { const [x, y] = pt(k, R); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#d9cdb8"/>`; const [lx, ly] = pt(k, R + 22); s += `<text x="${lx}" y="${ly + 5}" text-anchor="middle" font-size="${mode === 'kid' ? 13 : 12}" fill="#24304A" font-weight="700">${esc(C.AXIS_NAMES[mode][k])}</text>`; }
    if (overlay) { const mx = Math.max(...overlay) || 1; s += `<polygon points="${overlay.map((v, k) => pt(k, R * Math.max(0.04, v / mx)).join(',')).join(' ')}" fill="none" stroke="#4B4470" stroke-width="2.5" stroke-dasharray="6 4"/>`; }
    const mx = Math.max(...p, 0.0001);
    s += `<polygon points="${p.map((v, k) => pt(k, R * Math.max(0.04, v / mx)).join(',')).join(' ')}" fill="rgba(242,166,90,.45)" stroke="#d27f2e" stroke-width="3"/>`;
    return s + '</svg>';
  }

  // ───────────────────────── 화면 공통 ─────────────────────────
  function clean() { G.cleanup.splice(0).forEach(f => { try { f(); } catch (e) { /* 무시 */ } }); stopSpeak(); }
  function show(html, opts) {
    clean(); opts = opts || {};
    const sc = $('#screen'); sc.innerHTML = html; window.scrollTo(0, 0);
    topbar(opts.top);
    const h = $('h1,h2', sc); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) { /* 무시 */ } }
  }
  function topbar(info) {
    const tb = $('#topbar');
    if (!info) { tb.innerHTML = ''; tb.hidden = true; return; }
    tb.hidden = false;
    let dots = '';
    if (info.dots) for (let i = 0; i < info.dots.total; i++) dots += `<i class="${i < info.dots.done ? 'on' : i === info.dots.done ? 'now' : ''}"></i>`;
    tb.innerHTML = `<div class="where">${esc(info.where || '')}</div><div class="dots" aria-label="${info.dots ? info.dots.done + '/' + info.dots.total : ''}">${dots}</div>` +
      (info.gear === false ? '' : '<button class="iconbtn" id="gearBtn" aria-label="설정">⚙</button>');
    const gb = $('#gearBtn'); if (gb) gb.onclick = gearModal;
  }
  function modal(html, bind) {
    const m = $('#modal'); m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`; m.classList.add('on');
    const close = () => { m.classList.remove('on'); m.innerHTML = ''; };
    m.onclick = e => { if (e.target === m) close(); };
    if (bind) bind(m, close);
    const f = $('button', m); if (f) f.focus();
    return close;
  }
  function chTitle(n) { const ch = C.chapterOf(G.D, n); const t = ch && ch.title; return String((t && (t[G.rec.mode] || t.kid || t)) || DUMMY(n + '장')).replace(/^\s*\d\s*장\s*/, ''); }
  function itemTitle(id) { const v = C.variant(G.D, id, G.rec.mode); return (v && v.title) || id; }
  function choiceLabel(id, key) {
    if (key === 'H') return T('stopped');
    const v = C.variant(G.D, id, G.rec.mode); const c = v && v.choices.find(x => x.key === key); return c ? c.label : (key || '');
  }
  function saveRec() { if (G.rec) Store.save(G.rec); }
  function timeLimit(n) {
    const D = G.D, mode = G.rec.mode; const ch = C.chapterOf(D, n) || {};
    const extra = ch.extraSec != null ? +ch.extraSec : (n === 3 ? 10 : 0);
    const base = (ch.timeBase && ch.timeBase[mode]) || D.config.timeBase[mode];
    return (base + extra) * (G.rec.speed === 'slow' ? D.config.slowFactor : 1);
  }

  // ───────────────────────── 타이틀 ─────────────────────────
  function screenTitle() {
    G.rec = G.rec || C.newRecord();
    setSky('title');
    show(`<div class="title-wrap">
      <svg class="title-land" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs><radialGradient id="tGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F7D774" stop-opacity=".55"/><stop offset="1" stop-color="#F7D774" stop-opacity="0"/></radialGradient></defs>
        <circle cx="200" cy="86" r="70" fill="url(#tGlow)"/>
        <path d="M0,84 Q60,58 120,74 T240,66 T340,74 T400,62 V200 H0Z" fill="#3d3a66"/>
        <path d="M0,112 Q80,90 170,104 T330,96 T400,104 V200 H0Z" fill="#2f3358"/>
        <path d="M0,150 Q100,128 200,138 T400,130 V200 H0Z" fill="#24304A"/>
        <path d="M150,200 L196,96 M250,200 L204,96" stroke="#c9c2b4" stroke-width="2.4" fill="none"/>
        <path d="M159,180 H241 M168,160 H232 M176,142 H224 M183,127 H217 M188,115 H212 M192,105 H208" stroke="#7a6a5a" stroke-width="3" stroke-linecap="round"/>
        <g transform="translate(200,97)"><rect x="-8" y="-10" width="16" height="12" rx="4" fill="#4B4470" stroke="#FFF6E5" stroke-width="1.2"/><circle cx="0" cy="-14" r="3.2" fill="#F7D774"/><circle cx="0" cy="-14" r="8" fill="#F7D774" opacity=".3"/></g>
        <path d="M52,140 q10,-34 20,0z M306,128 q9,-30 18,0z M330,134 q7,-22 14,0z" fill="#24304A"/><path d="M62,140 v10 M315,128 v10 M337,134 v8" stroke="#24304A" stroke-width="2.5"/>
      </svg>
      <svg class="title-lamp" id="titleLamp" viewBox="0 0 120 150" role="img" aria-label="등불">
        <path d="M60,8 v18" stroke="#FFF6E5" stroke-width="3"/><circle cx="60" cy="8" r="5" fill="none" stroke="#FFF6E5" stroke-width="3"/>
        <rect x="34" y="26" width="52" height="12" rx="4" fill="#24304A" stroke="#FFF6E5" stroke-width="2"/>
        <path d="M38,38 h44 l-6,70 h-32z" fill="#F7D774" stroke="#FFF6E5" stroke-width="2"/>
        <circle cx="60" cy="74" r="40" fill="#F7D774" opacity=".18"/>
        <path d="M60,62 q8,10 0,22 q-8,-12 0,-22" fill="#F2A65A"/>
        <rect x="40" y="108" width="40" height="10" rx="4" fill="#24304A" stroke="#FFF6E5" stroke-width="2"/>
      </svg>
      <h1>${esc(T('title'))}</h1><div class="sub">${esc(T('subtitle'))}</div>
      <div class="title-btns">
        <button class="btn primary big" id="bStart">${esc(T('start'))}</button>
        <button class="btn big" id="bCont">${esc(T('continue'))}</button>
      </div>
      ${G.dataTag === 'dummy' || G.dataTag === 'demo5' ? `<p class="foot">[더미] 엔진 시험용 데이터로 돌아가는 중 (${esc(G.dataTag)})</p>` : ''}
      ${G.storageOK ? '' : '<p class="foot">이 기기에는 저장이 안 돼요. 장 코드를 꼭 적어 둬요.</p>'}
    </div>`);
    $('#bStart').onclick = () => screenSetup();
    $('#bCont').onclick = () => screenContinue();
    let taps = 0, t0 = 0;
    $('#titleLamp').onclick = () => { const now = Date.now(); if (now - t0 > 3000) taps = 0; t0 = now; if (++taps >= 5) { taps = 0; screenTeacher(); } };
  }

  // ───────────────────────── 시작 설정 ─────────────────────────
  function screenSetup() {
    const st = { mode: 'kid', speed: 'normal', tts: null };
    const draw = () => {
      G.rec = C.newRecord({ mode: st.mode });
      document.body.classList.toggle('kid', st.mode === 'kid');
      const ttsOn = st.tts == null ? st.mode === 'kid' : st.tts;
      show(`<div class="wrap"><div class="card">
        <h2>${esc(T('setup.title'))}</h2>
        <div class="field"><label>${esc(T('setup.mode'))}</label><div class="seg" id="segMode">
          <button data-v="kid" aria-pressed="${st.mode === 'kid'}">${esc(T('setup.kid'))}<small>${esc(T('setup.kidSub'))}</small></button>
          <button data-v="adult" aria-pressed="${st.mode === 'adult'}">${esc(T('setup.adult'))}<small>${esc(T('setup.adultSub'))}</small></button></div></div>
        <div class="field"><label>${esc(T('setup.speed'))}</label><div class="seg" id="segSpeed">
          <button data-v="normal" aria-pressed="${st.speed === 'normal'}">${esc(T('setup.normal'))}<small>${timeLimitPreview(st.mode, 'normal')}초</small></button>
          <button data-v="slow" aria-pressed="${st.speed === 'slow'}">${esc(T('setup.slow'))}<small>${timeLimitPreview(st.mode, 'slow')}초</small></button></div></div>
        <div class="field tts-only" ${G.tts.ok ? '' : 'hidden'}><label>${esc(T('setup.tts'))}</label><div class="seg" id="segTts">
          <button data-v="1" aria-pressed="${ttsOn}">${esc(T('setup.ttsOn'))}</button><button data-v="0" aria-pressed="${!ttsOn}">${esc(T('setup.ttsOff'))}</button></div></div>
        <div class="field"><label for="inNick">${esc(T('setup.nick'))}</label><input id="inNick" maxlength="8" autocomplete="off" value="${esc(st.nick || '')}"><div class="hint">${esc(T('setup.nickHint'))}</div></div>
        <div class="field"><label for="inRoom">${esc(T('setup.room'))}</label><input id="inRoom" maxlength="20" autocomplete="off" value="${esc(st.room || '')}"><div class="hint">${esc(T('setup.roomHint'))}</div></div>
        <div class="row end"><button class="btn ghost" id="bBack" style="color:var(--navy);border-color:var(--line)">${esc(T('home'))}</button><button class="btn primary big" id="bGo">${esc(T('setup.go'))}</button></div>
      </div></div>`, { top: { where: T('setup.title'), gear: false } });
      const keep = () => { st.nick = $('#inNick').value; st.room = $('#inRoom').value; };
      $$('#segMode button').forEach(b => b.onclick = () => { keep(); st.mode = b.dataset.v; st.tts = null; draw(); });
      $$('#segSpeed button').forEach(b => b.onclick = () => { keep(); st.speed = b.dataset.v; draw(); });
      $$('#segTts button').forEach(b => b.onclick = () => { keep(); st.tts = b.dataset.v === '1'; draw(); });
      $('#bBack').onclick = screenTitle;
      $('#bGo').onclick = () => {
        keep();
        let nick = (st.nick || '').trim().slice(0, 8); let auto = false;
        const slots = Store.slots();
        if (!nick) { auto = true; let i = 1; while (slots['기관사 ' + i]) i++; nick = '기관사 ' + i; }
        const start = () => {
          G.rec = C.newRecord({ nick, nickAuto: auto, mode: st.mode, speed: st.speed, tts: !!(G.tts.ok && (st.tts == null ? st.mode === 'kid' : st.tts)), room: (st.room || '').trim() });
          G.tts.on = G.rec.tts; saveRec(); screenIntro();
        };
        if (slots[nick] && !auto) {
          modal(`<p>${esc(T('dup.q'))}</p><div class="stack"><button class="btn primary" id="mCont">${esc(T('dup.cont'))}</button><button class="btn" id="mNew">${esc(T('dup.new'))}</button><button class="btn" id="mRe">${esc(T('dup.rename'))}</button></div>`, (m, close) => {
            $('#mCont', m).onclick = () => { close(); resumeSlot(nick); };
            $('#mNew', m).onclick = () => { close(); start(); };
            $('#mRe', m).onclick = () => { close(); $('#inNick').focus(); $('#inNick').select(); };
          });
        } else start();
      };
    };
    draw();
  }
  function timeLimitPreview(mode, speed) { const b = G.D.config.timeBase[mode]; return b * (speed === 'slow' ? G.D.config.slowFactor : 1); }

  /** 긴 글을 쪽으로 나눠 보여 주기. 어린이: 한 쪽에 3문장까지(문단은 지킴). 어른: 한 쪽에 전부 */
  function textPages(text) {
    const ps = String(text || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
    if (!G.rec || G.rec.mode !== 'kid') return [ps];
    const pages = []; let cur = [], cnt = 0;
    const flush = () => { if (cur.length) { pages.push(cur); cur = []; cnt = 0; } };
    ps.forEach(p => {
      const ss = splitKo(p);
      if (ss.length > 3) { flush(); const per = Math.ceil(ss.length / Math.ceil(ss.length / 3)); for (let i = 0; i < ss.length; i += per) pages.push([ss.slice(i, i + per).join(' ')]); return; }
      if (cnt + ss.length > 3) flush();
      cur.push(p); cnt += ss.length;
    });
    flush();
    return pages.length ? pages : [['']];
  }
  function pagedText(text, body, btn, listenBtn, onDone) {
    const pages = textPages(text); let i = 0;
    const draw = () => {
      body.innerHTML = `<div class="sit fade-in">${pages[i].map(x => '<p>' + esc(x) + '</p>').join('')}</div>` +
        (pages.length > 1 ? `<div class="pg" role="img" aria-label="${i + 1} / ${pages.length}">${pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>` : '');
      speak(pages[i].join('\n'));
    };
    btn.onclick = () => { stopSpeak(); if (i < pages.length - 1) { i++; draw(); window.scrollTo(0, 0); } else onDone(); };
    if (listenBtn) listenBtn.onclick = () => { const was = G.tts.on; G.tts.on = true; speak(pages[i].join('\n'), () => G.tts.on = was); };
    draw();
  }

  // ───────────────────────── 도입 ─────────────────────────
  function screenIntro() {
    document.body.classList.toggle('kid', G.rec.mode === 'kid');
    setSky('dusk');
    const t = TX('intro', ['intro'], DUMMY('도입 글(W1)이 여기에 들어가요.'));
    show(`<div class="wrap"><div class="card"><h2>${esc(T('title'))}</h2><div id="pgBody"></div>
      <div class="row end"><button class="btn tts-only" id="bListen" ${G.tts.ok ? '' : 'hidden'}>${esc(T('listen'))}</button><button class="btn primary big" id="bNext">${esc(T('next'))}</button></div></div></div>`, { top: { where: '', dots: { done: 0, total: 5 } } });
    pagedText(t, $('#pgBody'), $('#bNext'), $('#bListen'), () => screenChapterOpen(1));
  }

  // ───────────────────────── 장 열기 ─────────────────────────
  function screenChapterOpen(n) {
    const rec = G.rec; const D = G.D;
    if (n === 2 && !rec.route) rec.route = C.decideRoute(D, rec);
    setSky((C.chapterOf(D, n) || {}).sky || SKY_BY_CH[n]);
    const prevPat = n > 1 ? C.chapterPattern(D, rec, n - 1) : null;
    const ctx = { ch: n, prevPattern: prevPat, route: rec.route || 'star' };
    const spec = [
      { slot: 'open.base', keys: ['open.ch' + n + '.base'], fallback: DUMMY(n + '장 열기 글(W2).') },
      { slot: 'open.route', keys: ['open.ch2.route.' + rec.route], fallback: DUMMY('2장 루트 문단(W2)'), when: n === 2 },
      { slot: 'open.bridge', keys: ['open.ch' + n + '.bridge.' + prevPat], fallback: DUMMY('앞 장 패턴(' + prevPat + ') 다리 문단(W3).'), when: n > 1 },
    ];
    const cb = C.callbackFor(D, rec, { slot: 'open.cb', ch: n }, ctx, true);
    if (cb) spec.push({ slot: 'cb', keys: [cb.key], fallback: DUMMY('콜백 ' + cb.id) });
    const ps = composeX(spec, ctx);
    const text = ps.map(p => p.text).join('\n');
    show(`<div class="wrap"><div class="card fade-in"><p class="muted">${n}장</p><h2>${esc(chTitle(n))}</h2><div id="pgBody"></div>
      <div class="row end"><button class="btn primary big" id="bGo">${esc(T('next'))}</button></div></div></div>`, { top: { where: chTitle(n), dots: { done: n - 1, total: 5 } } });
    // 장 중간 상태는 저장하지 않음: 이 장 선택은 비우고 시작
    C.chapterItems(D, n, rec.mode, rec.route || 'star').forEach(id => { delete rec.choices[id]; delete rec.reasons[id]; delete rec.times[id]; });
    preloadClass(n);
    pagedText(text, $('#pgBody'), $('#bGo'), null, () => runItem(n, 0));
  }

  // ───────────────────────── 문항 루프 ─────────────────────────
  function runItem(n, idx) {
    const ids = C.chapterItems(G.D, n, G.rec.mode, G.rec.route || 'star');
    if (idx >= ids.length) return finishChapter(n);
    const id = ids[idx];
    if (C.isTimed(G.D, id)) screenTimed(n, idx, id, ids); else screenWait(n, idx, id, ids);
  }
  function itemHead(n, idx, ids, v, id) {
    const timedCount = ids.filter(x => C.isTimed(G.D, x)).length;
    return { where: `${n}장 · ${idx < timedCount ? (idx + 1) + '/' + timedCount : T('waitroomShort')}`, dots: { done: n - 1, total: 5 } };
  }
  /** 상황 글: pages(화면 × 문장)를 한 장씩. 마지막 장에 ask 줄 */
  function situationHTML(v, id, introCb, page) {
    const pages = v.pages || [[v.situation || '']];
    const p = Math.min(page || 0, pages.length - 1);
    let h = `<h2>${esc(v.title || id)}</h2>`;
    if (G.rec.mode === 'adult' && v.origin) h += `<p class="src">${esc(v.origin)}</p>`;
    if (p === 0 && introCb) h += `<p class="lead">${esc(introCb)}</p>`;
    if (p === 0 && v.lead) h += `<p class="lead">달비: ${esc(v.lead)}</p>`;
    h += `<div class="sit fade-in">${pages[p].map(x => '<p>' + esc(x) + '</p>').join('')}</div>`;
    if (pages.length > 1) h += `<div class="pg" role="img" aria-label="${p + 1} / ${pages.length}">${pages.map((_, i) => `<i class="${i === p ? 'on' : ''}"></i>`).join('')}</div>`;
    if (p === pages.length - 1 && v.ask) h += `<p class="ask">${esc(v.ask)}</p>`;
    return h;
  }
  function pageText(v, p, introCb) {
    const pages = v.pages || [[v.situation || '']];
    const last = p === pages.length - 1;
    return [p === 0 ? v.title : '', p === 0 ? introCb : '', p === 0 ? v.lead : '', pages[p].join(' '), last ? v.ask : '', last ? v.choices.map(c => c.key + '. ' + c.label).join('\n') : ''].filter(Boolean).join('\n');
  }
  /** 읽기 단계: 쪽 넘기기 → 마지막 쪽에서 onReady 버튼 보이기. 읽어 주기가 켜져 있으면 다 읽은 뒤 버튼이 켜짐 */
  function runReading(v, id, introCb, readyLabel, onReady) {
    const pages = v.pages || [[v.situation || '']];
    let p = 0;
    const card = $('#sitCard'), row = $('#readyRow');
    const draw = () => {
      card.innerHTML = situationHTML(v, id, introCb, p);
      const last = p === pages.length - 1;
      row.innerHTML = `${p > 0 ? `<button class="btn" id="bPrev">이전</button>` : ''}<button class="btn primary big" id="bReady" ${G.rec.tts && G.tts.ok ? 'disabled' : ''}>${esc(last ? readyLabel : T('next'))}</button>
        <button class="btn tts-only" id="bListen" ${G.tts.ok ? '' : 'hidden'}>${esc(T('listen'))}</button>`;
      const bR = $('#bReady');
      speak(pageText(v, p, introCb), () => { bR.disabled = false; });
      $('#bListen').onclick = () => { const was = G.tts.on; G.tts.on = true; speak(pageText(v, p, introCb), () => { G.tts.on = was; bR.disabled = false; }); };
      const bp = $('#bPrev'); if (bp) bp.onclick = () => { stopSpeak(); p--; draw(); };
      bR.onclick = () => { stopSpeak(); if (last) onReady(); else { p++; draw(); } };
    };
    draw();
  }
  function choicesHTML(v, sides, list) {
    const arrow = { left: '←', right: '→', center: '↑' };
    const order = v.choices.map((c, i) => ({ c, s: sides ? sides[i] : null })).sort((a, b) => sides ? ({ left: 0, center: 1, right: 2 }[a.s] - { left: 0, center: 1, right: 2 }[b.s]) : 0);
    const cls = list || !sides ? 'list' : 'n' + v.choices.length;
    return `<div class="choices ${cls}" id="choices">` + order.map(({ c, s }) =>
      `<button class="choice" data-key="${c.key}" disabled><span class="side" aria-hidden="true">${s ? arrow[s] : c.key}</span><span class="lbl">${esc(c.label)}${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</span></button>`).join('') + '</div>';
  }
  function introCallback(id) {
    const ch = G.D.items[id] ? G.D.items[id].chapter : null;
    const cb = C.callbackFor(G.D, G.rec, { slot: 'item.lead', item: id, ch }, { ch }, true);
    return cb ? TX('cb', [cb.key], DUMMY('콜백 ' + cb.id), {}, { ch }) : '';
  }

  function screenTimed(n, idx, id, ids) {
    const rec = G.rec, D = G.D; const v = C.variant(D, id, rec.mode);
    const sides = sidesFor(v);
    const cbIntro = introCallback(id);
    show(`<div class="itemgrid"><div class="stage">${trackSceneSVG(v)}<div class="lampbar" id="lampBar" aria-hidden="true" hidden><i></i></div><div class="timer-note" id="tnote" aria-live="polite"></div></div>
      <div class="wrap col"><div class="card" id="sitCard"></div>
      ${choicesHTML(v, sides)}
      <div class="ready-row" id="readyRow"></div>
      <p class="muted onsky" id="readHint">${esc(T('readHint'))}</p>
      <div id="after"></div></div></div>`, { top: itemHead(n, idx, ids, v, id) });
    let chosen = false; let t0 = 0; let timer = null;
    const pick = key => {
      if (chosen || !t0) return; chosen = true;
      if (timer) timer.stop();
      rec.choices[id] = key; rec.times[id] = Math.round(performance.now() - t0);
      $$('#choices .choice').forEach(b => { b.disabled = true; b.classList.toggle('chosen', b.dataset.key === key); b.classList.toggle('dim', b.dataset.key !== key); });
      animateChoice(v, key, sides).then(() => showScene(n, idx, id, ids, v, key));
    };
    runReading(v, id, cbIntro, T('ready'), () => {
      $('#readyRow').hidden = true; $('#readHint').hidden = true; $('#choices').classList.add('live');
      $$('#choices .choice').forEach(b => { b.disabled = false; b.onclick = () => pick(b.dataset.key); });
      t0 = performance.now();
      if (G.settings.noTimer) { $('#tnote').textContent = T('slowly'); $('#lampRingG').style.display = 'none'; }
      else timer = startTimer(timeLimit(n), () => { if (!chosen) { chosen = true; rec.choices[id] = 'H'; rec.times[id] = timeLimit(n) * 1000; $$('#choices .choice').forEach(b => { b.disabled = true; b.classList.add('dim'); }); animateStop().then(() => showScene(n, idx, id, ids, v, 'H')); } });
      const f = $('#choices .choice'); if (f) f.focus();
    });
  }

  function startTimer(sec, onEnd) {
    const ring = $('#lampRing'); const note = $('#tnote'); const C0 = 2 * Math.PI * 16;
    const bar = $('#lampBar'); const barI = bar ? $('i', bar) : null; if (bar) bar.hidden = false;
    let start = performance.now(), paused = 0, pauseAt = 0, raf = 0, stopped = false;
    const lerp = (a, b, t) => Math.round(a + (b - a) * t);
    const col = t => `rgb(${lerp(247, 242, t)},${lerp(215, 166, t)},${lerp(116, 90, t)})`;
    const tick = now => {
      if (stopped) return;
      if (document.hidden) { if (!pauseAt) pauseAt = now; raf = requestAnimationFrame(tick); return; }
      if (pauseAt) { paused += now - pauseAt; pauseAt = 0; }
      const el = (now - start - paused) / 1000; const left = Math.max(0, sec - el); const f = left / sec;
      if (ring) { ring.setAttribute('stroke-dashoffset', (C0 * (1 - f)).toFixed(2)); ring.setAttribute('stroke', col(1 - f)); }
      if (barI) { barI.style.transform = 'scaleX(' + f.toFixed(4) + ')'; barI.style.background = col(1 - f); }
      const g = $('#lampRingG'); if (g) g.classList.toggle('pulse', left <= 5 && !G.reduced);
      if (note) { const s = Math.ceil(left); if (note.dataset.s !== String(s) && (s % 10 === 0 || s <= 5)) { note.dataset.s = s; note.textContent = ''; } }
      if (left <= 0) { stopped = true; if (bar) bar.hidden = true; onEnd(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const stop = () => { stopped = true; cancelAnimationFrame(raf); if (bar) bar.hidden = true; };
    G.cleanup.push(stop);
    return { stop };
  }

  // 또르 이동: 고른 선로를 따라 안개 속으로
  function animateChoice(v, key, sides) {
    const i = v.choices.findIndex(c => c.key === key); const side = sides[i];
    const svg = $('#scn'); if (!svg) return Promise.resolve();
    const lever = $('#lever', svg), sw = $('#switch', svg), wrap = $('#cartWrap', svg), fog = $('#fog', svg), sfx = $('#sfx', svg);
    const ang = { left: -28, right: 28, center: 0 }[side];
    lever.setAttribute('transform', `rotate(${ang})`); sw.setAttribute('transform', `translate(180,150) rotate(${ang * 1.1})`);
    $('#lampRingG', svg).style.display = 'none';
    sfx.textContent = '덜컹'; sfx.setAttribute('opacity', '1');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M180,222 L180,150 ' + BRANCH_D[side].replace(/^M180,150/, '')); path.setAttribute('fill', 'none');
    svg.appendChild(path);
    const L = path.getTotalLength(); const dur = G.reduced ? 1 : 1900;
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        const t = Math.min(1, (now - t0) / dur); const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const d = L * 0.86 * e; const p = path.getPointAtLength(d); const p2 = path.getPointAtLength(Math.min(L, d + 1));
        const a = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI + 90;
        wrap.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${(1 - 0.35 * e).toFixed(3)})`);
        fog.setAttribute('opacity', Math.min(1, e * 1.3).toFixed(2));
        if (t > 0.4) sfx.setAttribute('opacity', (1 - (t - 0.4) / 0.6).toFixed(2));
        if (t < 1) { const r = requestAnimationFrame(step); G.cleanup.push(() => cancelAnimationFrame(r)); } else setTimeout(res, G.reduced ? 0 : 250);
      };
      requestAnimationFrame(step);
    });
  }
  // 시간 초과: 갈림길 바로 앞에서 부드럽게 선다
  function animateStop() {
    const svg = $('#scn'); if (!svg) return Promise.resolve();
    const wrap = $('#cartWrap', svg), sfx = $('#sfx', svg);
    $('#lampRingG', svg).style.display = 'none';
    const dur = G.reduced ? 1 : 1500;
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        const t = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - t, 3);
        const y = 222 - 50 * e; const rock = G.reduced ? 0 : (t > 0.85 ? Math.sin((t - 0.85) * 40) * 2 * (1 - t) * 6 : 0);
        wrap.setAttribute('transform', `translate(180,${y.toFixed(1)}) rotate(${rock.toFixed(2)})`);
        if (t > 0.7) { sfx.textContent = '끼익'; sfx.setAttribute('opacity', '1'); }
        if (t < 1) requestAnimationFrame(step); else setTimeout(res, G.reduced ? 0 : 500);
      };
      requestAnimationFrame(step);
    });
  }

  function sceneVars(v, id, key) {
    const c = v.choices.find(x => x.key === key);
    const src = key === 'H' ? (v.hes || {}) : (c || {});
    return { itemTitle: v.title, myChoice: c ? c.label : '', tokSaved: tokName(src.tokSaved) || (c && c.token) || '', tokOther: tokName(src.tokOther), nick: G.rec.nick };
  }
  // 결과 장면 나눠 보여 주기: 어린이는 1~2문장씩(따옴표 안에서는 안 끊음), 어른은 한 화면에 전부
  function splitKo(p) {
    const out = []; let buf = ''; let inQ = false;
    for (let i = 0; i < p.length; i++) {
      const c = p[i]; buf += c;
      if (c === '"' || c === '“' || c === '”') {
        inQ = c === '“' ? true : c === '”' ? false : !inQ;
        if (!inQ && /[.?!…~]/.test(p[i - 1] || '') && (i + 1 >= p.length || /\s/.test(p[i + 1]))) { out.push(buf.trim()); buf = ''; }
        continue;
      }
      if (!inQ && /[.?!]/.test(c) && (i + 1 >= p.length || /\s/.test(p[i + 1]))) { out.push(buf.trim()); buf = ''; }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }
  function sceneChunks(text) {
    const ps = String(text || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
    if (G.rec.mode !== 'kid') return [ps.length ? ps : ['']];
    const out = [];
    ps.forEach(p => { const ss = splitKo(p); for (let i = 0; i < ss.length; i += 2) out.push([ss.slice(i, i + 2).join(' ')]); });
    return out.length ? out : [['']];
  }
  /** 안개 카드에 장면을 한 토막씩. 마지막 토막에서 tail(카드 안 HTML)과 onLast 실행 */
  function playScene(el, text, tailHTML, onLast, extraSpeak) {
    const chunks = sceneChunks(text); let i = 0;
    const draw = () => {
      const last = i === chunks.length - 1;
      el.innerHTML = `<div class="fogcard fade-in" id="fogcard"${last ? '' : ' style="cursor:pointer"'}><div class="scene-text">${chunks[i].map(x => '<p>' + esc(x) + '</p>').join('')}${last && extraSpeak ? `<p class="muted">${esc(extraSpeak)}</p>` : ''}</div>
        ${chunks.length > 1 ? `<div class="pg" aria-hidden="true">${chunks.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>` : ''}
        ${last ? (tailHTML || '') : `<div class="row center" style="margin-top:10px"><button class="btn primary big" id="bSceneNext">${esc(T('next'))}</button></div>`}</div>`;
      speak(chunks[i].join('\n') + (last && extraSpeak ? '\n' + extraSpeak : ''));
      if (!last) {
        const go = () => { stopSpeak(); i++; draw(); };
        $('#bSceneNext').onclick = e => { e.stopPropagation(); go(); };
        $('#fogcard').onclick = go;
        const b = $('#bSceneNext'); if (b) b.focus({ preventScroll: true });
      } else if (onLast) onLast();
    };
    draw();
  }
  function showScene(n, idx, id, ids, v, key) {
    saveRec();
    const vars = sceneVars(v, id, key);
    const spec = [{ slot: 'scene', keys: ['scene.' + id + '.' + key], fallback: key === 'H' ? DUMMY('끼익. 또르가 갈림길 앞에서 섰어요. (' + id + ' 망설임 장면 W4-H)') : DUMMY(id + ' ' + key + ' 결과 장면(W4).') }];
    const text = composeX(spec, { item: id, choice: key, ch: n }, vars).map(p => p.text).join('\n');
    const after = $('#after');
    const chs = $('#choices'); if (chs) chs.classList.remove('live');
    $$('.itemgrid .col > .card, #choices').forEach(e => e.hidden = true);
    playScene(after, text, `<div class="row center" style="margin-top:14px"><button class="btn primary big" id="bNext">${esc(T('next'))}</button></div>`, () => {
      $('#bNext').onclick = () => {
        if (v.reason) screenReason(n, idx, id, ids, v, key);
        else screenPhil(n, idx, id, ids, v, key);
      };
    });
    after.scrollIntoView({ behavior: G.reduced ? 'auto' : 'smooth', block: 'center' });
  }

  // ───────────────────────── 이유 고르기 ─────────────────────────
  const REASONS = {
    kid: [[1, '혼나거나 벌 받을까 봐'], [3, '사람들이 좋은 사람이라고 볼 것 같아서'], [4, '법이나 규칙은 다 같이 지켜야 하니까'], [5, '다 같이 따져 보면 그게 맞다고 할 것 같아서']],
    adult: [[1, '처벌이나 비난을 피하려고'], [2, '나와 내 가족에게 도움이 되니까'], [3, '주변 사람들이 옳다고 볼 행동이라서'], [4, '법과 질서는 모두를 위해 지켜야 해서'], [5, '모두가 따져 보고 합의할 만한 쪽이라서'], [6, '누구에게나 똑같이 적용할 수 있는 원칙이라서']],
  };
  function reasonList() { const r = G.D.reasons; const m = G.rec.mode; return (r && r[m]) ? r[m].map(x => Array.isArray(x) ? x : [x.value || x.v, x.label || x.text]) : REASONS[m]; }
  function screenReason(n, idx, id, ids, v, key) {
    show(`<div class="wrap"><div class="card"><p class="muted">${esc(v.title)} · ${esc(choiceLabel(id, key))}</p><h2>${esc(T('reason.q'))}</h2>
      <div class="choices list" id="choices">${reasonList().map(([val, lbl]) => `<button class="choice" data-v="${val}"><span class="lbl">${esc(lbl)}</span></button>`).join('')}</div></div></div>`, { top: itemHead(n, idx, ids, v, id) });
    speak(T('reason.q') + '\n' + reasonList().map(r => r[1]).join('\n'));
    $$('#choices .choice').forEach(b => b.onclick = () => { G.rec.reasons[id] = +b.dataset.v; saveRec(); screenPhil(n, idx, id, ids, v, key); });
  }

  // ───────────────────────── 철학자·통계 ─────────────────────────
  function pickLabel(v, pick) {
    if (!pick) return '';
    if (/split|갈림/i.test(pick)) return T('phil.split');
    const keys = pick.toUpperCase().split(/[|,/ ]|또는/).filter(k => /^[A-D]$/.test(k));
    return keys.map(k => { const c = v.choices.find(x => x.key === k); return c ? c.label : k; }).join(' 또는 ');
  }
  function philosophersHTML(v, myKey) {
    const list = (v.philosophers || []).slice(0, 4);
    if (!list.length) return '';
    const one = (p, i) => {
      const same = C.pickMatches(p.pick, myKey);
      const basis = /저작|work/.test(p.basis) ? `<span class="tag work">${esc(T('phil.work'))}</span>` : /생각|guess|infer/.test(p.basis) ? `<span class="tag">${esc(T('phil.guess'))}</span>` : '';
      return `<div class="phil" ${i >= 2 ? 'data-more hidden' : ''}>${badgeSVG(p.id)}<div><div class="who">${esc(philName(p.id))}${basis}${same ? `<span class="tag same">${esc(T('phil.same'))}</span>` : ''}</div>
        <div class="pick">${esc(pickLabel(v, p.pick))}</div>${p.line ? `<div>${esc(p.line)}</div>` : ''}${p.source ? `<div class="src">${esc(p.source)}</div>` : ''}</div></div>`;
    };
    return `<div class="card"><h3>${esc(T('phil.title'))}</h3>${list.map(one).join('')}${list.length > 2 ? `<button class="btn small" id="bMore">${esc(T('phil.more'))}</button>` : ''}</div>`;
  }
  function barsHTML(v, counts, myKey, total, pct) {
    return '<div class="bars">' + v.choices.map(c => {
      const val = counts[c.key] || 0; const f = total ? val / total : 0;
      return `<div class="bar ${c.key === myKey ? 'me' : ''}"><span class="k">${esc(c.label)}${c.key === myKey ? ' (나)' : ''}</span><span class="t"><i style="width:${(f * 100).toFixed(0)}%"></i></span><span class="v">${pct ? Math.round(f * 100) + '%' : val}</span></div>`;
    }).join('') + (counts.H ? `<div class="bar ${myKey === 'H' ? 'me' : ''}"><span class="k">${esc(T('stopped'))}</span><span class="t"><i style="width:${(100 * counts.H / total).toFixed(0)}%"></i></span><span class="v">${pct ? Math.round(100 * counts.H / total) + '%' : counts.H}</span></div>` : '') + '</div>';
  }
  function phil10(v) {
    const counts = {};
    G.D.philOrder.forEach(pid => {
      const pc = C.center(G.D.philosophers[pid].profile); let best = null, bv = -Infinity;
      v.choices.forEach(c => { if (c.axes.every(x => x === 0)) return; const nn = Math.sqrt(c.axes.reduce((s, x) => s + x * x, 0)); const d = c.axes.reduce((s, x, i) => s + x * pc[i], 0) / nn; if (d > bv) { bv = d; best = c.key; } });
      if (best) counts[best] = (counts[best] || 0) + 1;
    });
    return counts;
  }
  function statsHTML(id, v, myKey) {
    let h = '';
    const cls = classCounts(id);
    if (cls && cls.total >= 3) h += `<h3>${esc(T('stat.class'))} <span class="muted">(${cls.total}명)</span></h3>${barsHTML(v, cls.counts, myKey, cls.total, true)}`;
    else if (G.db && G.rec.room) h += `<p class="muted">${esc(T('stat.classFew'))}</p>`;
    // 공개 통계: 어린이는 쉬운 말(kid.label)이 있는 것만, 주의할 점(screenNote)은 화면에 한 줄로
    const mode = G.rec.mode; let pubN = 0;
    (v.statKeys || []).forEach(k => {
      const st = G.D.statsFacts[k]; if (!st || st.status === 'uncertain') return;
      const kd = st.kid || {}; if (mode === 'kid' && kd.hide) return;
      const label = mode === 'kid' && kd.label ? kd.label : st.label;
      const src = mode === 'kid' && kd.src ? kd.src : (st.srcShort || st.src || '');
      const noteS = st.screenNote && (st.screenNote[mode] || (typeof st.screenNote === 'string' ? st.screenNote : ''));
      if (!pubN++) h += `<h3>${esc(T('stat.public'))}</h3>`;
      h += `<p class="statline">${esc(label)}: <b>${esc(st.value)}${esc(st.unit || '')}</b></p>${noteS ? `<p class="statnote">${esc(noteS)}</p>` : ''}<p class="src">${esc(src)}</p>`;
    });
    const pub = G.D.stats[id] && (G.D.stats[id][G.rec.mode] || G.D.stats[id].both || G.D.stats[id]);
    if (pub && pub.values) {
      const tot = Object.values(pub.values).reduce((a, b) => a + b, 0) || 1;
      h += `<h3>${esc(T('stat.public'))}</h3>${barsHTML(v, Object.fromEntries(Object.entries(pub.values).map(([k, x]) => [k, x / tot * 1000])), myKey, 1000, true)}<p class="src">${esc(pub.source || '')}</p>`;
    }
    const p10 = phil10(v); const tot10 = Object.values(p10).reduce((a, b) => a + b, 0);
    if (tot10) h += `<h3>${esc(T('stat.phil10'))}</h3>${barsHTML(v, p10, myKey, tot10, false)}`;
    return h ? `<div class="card">${h}</div>` : '';
  }
  function screenPhil(n, idx, id, ids, v, key) {
    const last = idx + 1 >= ids.length; const nextIsWait = !last && !C.isTimed(G.D, ids[idx + 1]);
    const cb = C.callbackFor(G.D, G.rec, { slot: 'item.after', item: id, ch: n }, { ch: n }, true);
    const cbText = cb ? TX('cb', [cb.key], DUMMY('콜백 ' + cb.id), {}, { ch: n }) : '';
    const note = v.note || '';
    show(`<div class="wrap"><p class="muted onsky left">${esc(v.title)} · ${esc(T('result.myPick'))}: <b>${esc(choiceLabel(id, key))}</b></p>
      ${note && C.isTimed(G.D, id) ? `<div class="card"><p>${esc(note)}</p></div>` : ''}
      ${philosophersHTML(v, key)}${statsHTML(id, v, key)}
      ${cbText ? `<div class="card"><p>${esc(cbText)}</p></div>` : ''}
      <div class="row end"><button class="btn primary big" id="bNext">${esc(last ? T('toStation') : nextIsWait ? T('toWait') : T('nextItem'))}</button></div></div>`, { top: itemHead(n, idx, ids, v, id) });
    const bm = $('#bMore'); if (bm) bm.onclick = () => { const hidden = $('[data-more]').hidden; $$('[data-more]').forEach(e => e.hidden = !hidden); bm.textContent = hidden ? T('phil.less') : T('phil.more'); };
    $('#bNext').onclick = () => runItem(n, idx + 1);
  }

  // ───────────────────────── 대합실 ─────────────────────────
  function screenWait(n, idx, id, ids) {
    const v = C.variant(G.D, id, G.rec.mode);
    const cbIntro = introCallback(id);
    show(`<div class="itemgrid"><div class="stage">${waitroomSVG()}<p class="timer-note">${esc(T('waitroom'))}</p></div>
      <div class="wrap col"><div class="card" id="sitCard"></div>${choicesHTML(v, null, true)}
      <div class="ready-row" id="readyRow"></div><div id="after"></div></div></div>`, { top: itemHead(n, idx, ids, v, id) });
    runReading(v, id, cbIntro, '고르기', () => { $('#readyRow').hidden = true; $('#choices').classList.add('live'); $$('#choices .choice').forEach(b => b.disabled = false); const f = $('#choices .choice'); if (f) f.focus(); });
    let done = false;
    $$('#choices .choice').forEach(b => { b.onclick = () => {
      if (done) return; done = true; stopSpeak(); $('#choices').classList.remove('live');
      const key = b.dataset.key; G.rec.choices[id] = key; saveRec();
      $$('#choices .choice').forEach(x => { x.disabled = true; x.classList.toggle('chosen', x === b); x.classList.toggle('dim', x !== b); });
      const vars = sceneVars(v, id, key);
      const text = TX('scene', ['scene.' + id + '.' + key], DUMMY(id + ' ' + key + ' 대합실 장면(W4).'), vars, { item: id, choice: key, ch: n });
      const note = v.note || '';
      const last = idx + 1 >= ids.length;
      const after = $('#after');
      after.innerHTML = '<div id="sceneBox"></div><div id="sceneTail"></div>';
      playScene($('#sceneBox'), text, '', () => {
        $('#sceneTail').innerHTML = `${(v.philosophers || []).length ? philosophersHTML(v, key) : ''}
          <div class="row end"><button class="btn primary big" id="bNext">${esc(last ? T('toStation') : T('next'))}</button></div>`;
        const bm = $('#bMore'); if (bm) bm.onclick = () => { const hidden = $('[data-more]').hidden; $$('[data-more]').forEach(e => e.hidden = !hidden); bm.textContent = hidden ? T('phil.less') : T('phil.more'); };
        $('#bNext').onclick = () => runItem(n, idx + 1);
      }, note);
      after.scrollIntoView({ behavior: G.reduced ? 'auto' : 'smooth', block: 'start' });
    }; });
  }

  // ───────────────────────── 장 마침 · 간이역 ─────────────────────────
  function finishChapter(n) {
    const rec = G.rec; const D = G.D;
    rec.chapterDone = Math.max(rec.chapterDone, n);
    if (n === 1) rec.route = C.decideRoute(D, rec);
    saveRec();
    const code = C.encodeChapter(D, rec, n);
    rec.codes = rec.codes || {}; rec.codes[n] = code; saveRec();
    if (G.db && rec.room) {
      const body = { room: rec.room, mode: rec.mode, route: rec.route, chapter: n, chapterCode: code, ts: Date.now() };
      if (!rec.nickAuto && rec.nick) body.nick = rec.nick;
      dbAdd(rec.room, body);
    }
    if (n === 5 && C.hasChapter(D, 5)) return screenRegrab();
    screenStation(n);
  }
  function screenStation(n) {
    const rec = G.rec, D = G.D;
    const ids = C.chapterItems(D, n, rec.mode, rec.route || 'star');
    const pat = C.chapterPattern(D, rec, n);
    let longest = null, lt = -1;
    ids.forEach(id => { if (rec.times[id] != null && rec.times[id] > lt) { lt = rec.times[id]; longest = id; } });
    if (!longest) longest = ids.find(id => rec.choices[id] === 'H') || null;
    const vars = { nick: rec.nick, longestItem: longest ? itemTitle(longest) : '' };
    const spec = [
      longest ? { slot: 'station.longest', keys: ['chui.' + n + '.stationLongest'], fallback: T('station.longest') }
              : { slot: 'station.longest', keys: ['chui.' + n + '.stationNoTime'], fallback: '' },
      { slot: 'station.comfort', keys: ['station.ch' + n + '.' + pat], fallback: DUMMY(n + '장 정거장 위로 문단(W5, 패턴 ' + pat + ').') },
    ];
    const cb = C.callbackFor(D, rec, { slot: 'station.cb', ch: n }, { ch: n, pattern: pat }, true);
    if (cb) spec.push({ slot: 'cb', keys: [cb.key], fallback: DUMMY('콜백 ' + cb.id + (cb.variant ? '(' + cb.variant + ')' : '')) });
    const ps = composeX(spec, { ch: n, pattern: pat }, vars);
    saveRec();
    const code = rec.codes[n] || C.encodeChapter(D, rec, n);
    const hasNext = C.hasChapter(D, n + 1) && n < 5;
    // 결과 글(W8~W13)이 아직 없으면 '결과 미리 보기'는 감춘다([글 준비 중]이 학생에게 보이지 않게). 주소 끝에 #preview 를 붙이면 틀 확인용으로 열린다
    const canPreview = /preview|demo/.test((location.hash || '').toLowerCase()) || Object.keys(D.textIndex || D.texts || {}).some(k => /^result\./.test(k));
    const mine = ids.map(id => `<li><span class="ttl">${esc(itemTitle(id))}</span><span class="ch">${esc(choiceLabel(id, rec.choices[id]))}</span></li>`).join('');
    const classPart = (G.db && rec.room) ? stationClassHTML(n, ids) : `<p class="muted">${esc(T('station.classNone'))}</p>`;
    show(`<div class="wrap">
      <div class="card fade-in station-top">${benchSVG(n)}<div class="in"><p class="muted">${n}장 · ${esc(chTitle(n))}</p><h2>${esc(T('station.title'))}</h2>
        ${ps.map((p, i) => `<p${i === 0 && longest ? ' class="station-longest"' : ''}>${esc(p.text)}</p>`).join('')}</div></div>
      ${n === 1 && rec.route ? `<div class="card mapcard"><h3>${esc(T('map.title'))}</h3>${routeMapSVG(rec.route)}<p class="muted" style="color:var(--cream)">${esc(rec.route === 'star' ? T('map.moon') : T('map.star'))}: ${esc(T('map.other'))}</p></div>` : ''}
      <div class="card"><h3>${esc(T('station.mine'))}</h3><ul class="mychoices">${mine}</ul>${classPart}</div>
      <div class="card"><h3>${esc(T('station.code'))}</h3>
        <div class="ticket"><div class="stamp">${n}장</div><div><div class="code" aria-label="${esc(code.split('').join(' '))}">${esc(C.prettyCode(code))}</div><div class="muted">${esc(T('station.codeHint'))}</div></div></div>
        <div class="row"><button class="btn small tts-only" id="bCode" ${G.tts.ok ? '' : 'hidden'}>${esc(T('station.readCode'))}</button></div></div>
      <div class="stack">
        ${hasNext ? `<button class="btn primary big" id="bNextCh">${esc(T('station.next'))}</button>` : `<p class="onsky">${esc(T('station.noNext'))}</p>${canPreview ? `<button class="btn big" id="bPreview">${esc(T('station.preview'))}</button>` : ''}`}
        <button class="btn big${hasNext ? '' : ' primary'}" id="bStop">${esc(T('station.stop'))}</button>
      </div></div>`, { top: { where: n + '장 · ' + T('station.title'), dots: { done: n, total: 5 } } });
    speak(ps.map(p => p.text).join('\n'));
    $('#bCode').onclick = () => speakCode(code);
    if (hasNext) $('#bNextCh').onclick = () => screenChapterOpen(n + 1);
    else if ($('#bPreview')) $('#bPreview').onclick = () => screenResult({ preview: true });
    $('#bStop').onclick = () => screenBye();
  }
  function screenBye() {
    const rec = G.rec; const codes = rec.codes || {};
    show(`<div class="wrap"><div class="card center"><h2>${esc(T('bye.title'))}</h2><p>${esc(T('bye.body'))}</p>
      ${Object.keys(codes).sort().map(k => `<div class="ticket"><div class="stamp">${k}장</div><div class="code">${esc(C.prettyCode(codes[k]))}</div></div>`).join('')}
      <button class="btn primary big" id="bHome">${esc(T('home'))}</button></div></div>`, { top: { where: rec.nick, gear: false } });
    $('#bHome').onclick = () => { G.rec = null; screenTitle(); };
  }

  // 반 통계(db)
  async function preloadClass(n) {
    const rec = G.rec; if (!G.db || !rec.room) return;
    const recs = await dbRecords(rec.room); if (!recs) return;
    G.classCache[rec.room] = recs;
  }
  function classCounts(id) {
    const rec = G.rec; const recs = rec && G.classCache[rec.room]; if (!recs) return null;
    const it = G.D.items[id]; if (!it) return null;
    const counts = {}; let total = 0;
    recs.forEach(r => {
      if (r.chapter !== it.chapter || r.mode !== rec.mode) return;
      const d = C.decodeChapter(G.D, r.chapterCode || ''); if (!d.ok) return;
      const ex = C.expandChapter(G.D, d, r.route || rec.route); if (!ex.ok || !ex.choices[id]) return;
      counts[ex.choices[id]] = (counts[ex.choices[id]] || 0) + 1; total++;
    });
    return { counts, total };
  }
  function stationClassHTML(n, ids) {
    const part = ids.map(id => { const c = classCounts(id); const v = C.variant(G.D, id, G.rec.mode); return c && c.total >= 3 ? `<div class="cmp"><b>${esc(v.title)}</b>${barsHTML(v, c.counts, G.rec.choices[id], c.total, true)}</div>` : ''; }).join('');
    return part ? `<details><summary>${esc(T('stat.class'))}</summary>${part}</details>` : `<p class="muted">${esc(T('stat.classFew'))}</p>`;
  }

  // ───────────────────────── 다시 고르기 ─────────────────────────
  function screenRegrab() {
    const rec = G.rec, D = G.D; setSky('predawn');
    const list = C.regrabList(D, rec);
    let html = '';
    for (let n = 1; n <= 5; n++) {
      const its = list.filter(id => D.items[id].chapter === n || (C.chapterItems(D, n, rec.mode, rec.route).indexOf(id) >= 0));
      if (!its.length) continue;
      html += `<details><summary>${n}장 · ${esc(chTitle(n))}</summary>` + its.map(id => `<button class="choice" data-id="${esc(id)}" style="width:100%;margin:6px 0"><span class="lbl">${esc(itemTitle(id))}<small>${esc(choiceLabel(id, rec.choices[id]))}</small></span></button>`).join('') + '</details>';
    }
    const intro = TX('regrab', ['regrab.screen'], DUMMY('달비: "지나온 갈림길 중에 하나는 다시 골라 볼 수 있어. 안 해도 되고."'));
    show(`<div class="wrap"><div class="card"><h2>${esc(T('regrab.title'))}</h2><p>${esc(intro)}</p><p class="muted">${esc(T('regrab.note'))}</p>${html}
      <div class="row end"><button class="btn primary big" id="bKeep">${esc(T('regrab.keep'))}</button></div></div></div>`, { top: { where: T('regrab.title'), dots: { done: 5, total: 5 } } });
    speak(intro);
    $('#bKeep').onclick = () => { rec.regrab = null; afterRegrab(); };
    $$('[data-id]').forEach(b => b.onclick = () => {
      const id = b.dataset.id; const v = C.variant(D, id, rec.mode);
      const alts = v.choices.filter(c => c.key !== rec.choices[id]);
      modal(`<h3>${esc(v.title)}</h3><p class="muted">${esc(T('result.myPick'))}: ${esc(choiceLabel(id, rec.choices[id]))}</p><div class="stack">${alts.map(c => `<button class="btn" data-k="${c.key}">${esc(c.label)}</button>`).join('')}<button class="btn" id="mCancel">${esc(T('cancel'))}</button></div>`, (m, close) => {
        $$('[data-k]', m).forEach(x => x.onclick = () => { rec.regrab = { item: id, to: x.dataset.k, from: rec.choices[id] }; close(); afterRegrab(); });
        $('#mCancel', m).onclick = close;
      });
    });
  }
  function afterRegrab() {
    const rec = G.rec; rec.codes = rec.codes || {}; rec.codes[5] = C.encodeChapter(G.D, rec, 5); saveRec();
    if (G.db && rec.room) dbAdd(rec.room, { room: rec.room, mode: rec.mode, route: rec.route, chapter: 5, chapterCode: rec.codes[5], ts: Date.now(), final: true });
    screenEnding();
  }

  // ───────────────────────── 엔딩 ─────────────────────────
  function companions() {
    const rec = G.rec, D = G.D; const out = [];
    const timed = C.regrabList(D, rec);
    let longest = null, lt = -1; timed.forEach(id => { if (id !== 'c5-6' && rec.times[id] != null && rec.times[id] > lt) { lt = rec.times[id]; longest = id; } });
    if (!longest) longest = timed.find(id => rec.choices[id] === 'H' && id !== 'c5-6') || null;
    if (longest) out.push(longest);
    let third = null;
    if (rec.route === 'moon' && rec.choices["c2-6'"] === 'A' && (rec.cbUsed || []).indexOf('CB5') < 0) third = "c2-6'";
    if (!third) third = C.chapterItems(D, 2, rec.mode, rec.route || 'star').find(id => C.isTimed(D, id) && out.indexOf(id) < 0) || null;
    if (third && out.indexOf(third) < 0) out.push(third);
    if (D.items['c5-6']) out.push('c5-6');
    return out;
  }
  function screenEnding() {
    const rec = G.rec, D = G.D; setSky('dawn');
    const sc = C.score(D, rec); const branch = C.endingBranch(D, rec, sc);
    const vars = { nick: rec.nick, hesCount: sc.hes, regrabItem: rec.regrab ? itemTitle(rec.regrab.item) : '' };
    const spec = [{ slot: 'ending.base', keys: ['ending.base'], fallback: DUMMY('엔딩 뼈대(W6): 안개가 걷히고 새벽역이 보인다. 선로 위에 있던 사람들이 플랫폼에 서 있다.') }];
    companions().forEach(id => { const k = rec.choices[id] || 'H'; spec.push({ slot: 'ride', keys: k === 'H' ? ['ride.hes'] : ['ride.' + id + '.' + k], fallback: DUMMY('동승자 대사(W7) ' + id + ' ' + k) }); });
    const cb6 = C.callbackFor(D, rec, { slot: 'ending.dalbi' }, {}, true); if (cb6) spec.push({ slot: 'ending.dalbi', keys: [cb6.key], fallback: DUMMY('달비 콜백 CB6 (' + cb6.variant + ')') });
    const cb7 = C.callbackFor(D, rec, { slot: 'ending.regrab' }, {}, true); if (cb7) spec.push({ slot: 'regrab', keys: [cb7.key], fallback: DUMMY('다시 고르기 반영(W15) ' + cb7.variant) });
    spec.push({ slot: 'ending.branch', keys: ['ending.branch.' + branch], fallback: DUMMY('갈래 마지막 장면(W6) ' + branch) });
    const ps = composeX(spec, { branch }, vars);
    show(`<div class="wrap"><div class="card fade-in"><h2>${esc(T('result.title'))}</h2>${ps.map(p => paras(p.text)).join('')}
      <div class="row end"><button class="btn primary big" id="bRes">${esc(T('ending.toResult'))}</button></div></div></div>`, { top: { where: T('result.title'), dots: { done: 5, total: 5 } } });
    speak(ps.map(p => p.text).join('\n'));
    $('#bRes').onclick = () => screenResult({});
  }

  // ───────────────────────── 종합 결과(틀) ─────────────────────────
  const BRANCH_NAME = { pause: '쉼표', star: '별빛', moon: '달빛', lamp: '등불' };
  function screenResult(opts) {
    const rec = G.rec, D = G.D; setSky('dawn');
    const upto = rec.chapterDone; const preview = !!opts.preview || upto < 5;
    const sc = C.score(D, rec); const pg = C.piaget(D, rec); const kb = C.kohlberg(D, rec);
    const branch = C.endingBranch(D, rec, sc); const hb = C.hesBand(D, sc.hes);
    const p1 = sc.top1, p2 = sc.top2; const rel = C.relation(D, p1, p2);
    const vars = { nick: rec.nick, p1: p1 === 'drawing' ? '' : philName(p1), p2: p2 ? philName(p2) : '', hesCount: sc.hes, n: upto };
    const ctx = { p1, p2, rel, piaget: pg.band, hesBand: hb, branch, kohlberg: kb.level };
    const X = (slot, keys, fb) => TX(slot, keys, fb, vars, ctx);
    const special = p1 === 'drawing';
    const cards = [];
    cards.push(`<div class="card center fade-in">${preview ? `<p class="preview-flag">${esc(T(upto === 1 ? 'result.preview' : 'result.previewN', { n: upto }))}</p>` : ''}
      <h2>${esc((preview ? '' : BRANCH_NAME[branch] + ' · ') + rec.nick)}</h2>${special ? '' : `<p>${esc(X('result.line', ['result.' + p1 + '.line'], DUMMY(p1 + ' 한 줄(W9)')))}</p>`}</div>`);
    // 2 닮은 철학자
    cards.push(`<div class="card"><h3>${esc(T('result.near'))}</h3>${special ? `<p>${esc(X('result.body', ['result.drawing.line'], DUMMY('아직 그리는 중 결과 글')))}</p>` :
      `<div class="row">${badgeSVG(p1, true)}<div style="flex:1"><b style="font-size:var(--fs-l)">${esc(philName(p1))}</b><div class="bar me"><span class="t"><i style="width:${(sc.bars[p1] * 100).toFixed(0)}%"></i></span>${rec.mode === 'adult' ? `<span class="v">${Math.round(sc.bars[p1] * 100)}</span>` : ''}</div></div></div>
      <p>${esc(X('person', ['person.' + p1], DUMMY(philName(p1) + ' 소개(W8)')))}</p>
      <h3>${esc(T('result.second'))}</h3><div class="row">${badgeSVG(p2)}<b>${esc(philName(p2))}</b></div>
      <p>${esc(X('result.second', ['result.second.' + p2], DUMMY(philName(p2) + ' 2위 문단(W10)')))} ${esc(X('result.link', ['result.link.' + rel], DUMMY('1·2위 이음(' + rel + ')')))}</p>`}</div>`);
    // 3 내 선택 모양
    const overlay = special ? null : D.philosophers[p1].profile;
    cards.push(`<div class="card"><h3>${esc(T('result.shape'))}</h3><div id="radarBox">${radarSVG(sc.p, overlay)}</div>
      <div class="row center"><label class="row" style="gap:6px"><input type="checkbox" id="ovl" ${overlay ? 'checked' : 'disabled'} style="width:24px;height:24px"> ${esc(T('result.overlay', { p1: vars.p1 || '-' }))}</label>
      <select id="rch" class="btn small" aria-label="${esc(T('result.byCh'))}"><option value="0">${esc(T('result.all'))}</option>${[1, 2, 3, 4, 5].filter(n => n <= upto).map(n => `<option value="${n}">${n}장</option>`).join('')}</select></div></div>`);
    // 4~6 본문
    const tk = special ? 'drawing' : p1;
    [['good', 'result.good'], ['careful', 'result.care'], ['tired', 'result.tired'], ['notalone', 'result.notalone']].forEach(([k, t]) => {
      cards.push(`<div class="card"><h3>${esc(T(t))}</h3>${paras(X('result.body', ['result.' + tk + '.' + k], DUMMY(tk + ' · ' + k + '(W9)')))}</div>`);
    });
    // 7 비교
    let cmp = '';
    for (let n = 1; n <= upto; n++) {
      const ids = C.chapterItems(D, n, rec.mode, rec.route || 'star');
      cmp += `<details><summary>${n}장 · ${esc(chTitle(n))}</summary><div class="cmp">` + ids.map(id => {
        const v = C.variant(D, id, rec.mode);
        const ph = (v.philosophers || []).slice(0, 4).map(p => `${esc(philName(p.id))}: ${esc(pickLabel(v, p.pick))}`).join(' · ');
        const rg = rec.regrab && rec.regrab.item === id ? ` <span class="tag">${esc(T('result.regrabbed'))}: ${esc(choiceLabel(id, rec.regrab.to))}</span>` : '';
        const cls = classCounts(id);
        return `<div class="it"><b>${esc(v.title)}</b><div>${esc(T('result.myPick'))}: ${esc(choiceLabel(id, rec.choices[id]))}${rg}</div>${ph ? `<div class="muted">${ph}</div>` : ''}${cls && cls.total >= 3 ? barsHTML(v, cls.counts, rec.choices[id], cls.total, true) : ''}</div>`;
      }).join('') + '</div></details>';
    }
    cards.push(`<div class="card"><h3>${esc(T('result.compare'))}</h3>${cmp}</div>`);
    // 8 망설임
    cards.push(`<div class="card"><h3>${esc(T('result.hes'))} · ${sc.hes}</h3><p>${esc(X('result.hes', ['result.hes.' + hb], DUMMY('망설임 해석(W12) ' + hb)))}</p></div>`);
    // 9 피아제(+콜버그)
    const cb9 = C.callbackFor(D, rec, { slot: 'result.piaget' }, {}, true);
    let pgText = X('result.piaget', ['result.piaget.' + pg.band], pg.band === 'few' ? '아직 판단하기엔 답이 적어요.' : DUMMY('피아제 ' + pg.band + '(W11)'));
    pgText += '\n' + X('result.piagetHes', ['result.piagetHes.' + pg.band + '.' + hb], '');
    if (rec.mode === 'adult') pgText += '\n' + X('result.piaget', ['result.piaget.adultNote'], DUMMY('어른 투명성 문구(W11)'));
    if (rec.mode === 'adult' && kb.level) pgText += '\n' + X('result.piaget', ['result.kohlberg.' + kb.level], DUMMY('콜버그 ' + kb.level)) + '\n' + X('result.piaget', ['result.gilligan'], DUMMY('길리건 한 줄'));
    if (cb9) pgText += '\n' + X('cb', [cb9.key], DUMMY('콜백 CB9'));
    cards.push(`<div class="card"><h3>${esc(T('result.piaget'))}</h3>${paras(pgText)}</div>`);
    // 10 마지막 말
    cards.push(`<div class="card"><h3>${esc(T('result.last'))}</h3>${paras(X('result.last', ['result.last.' + branch], DUMMY('갈래 위로(W13) ' + branch)) + '\n' + X('result.last', ['result.close.' + tk], DUMMY(tk + ' 맺음(W13)')))}</div>`);
    // 11 코드
    const codes = rec.codes || {};
    for (let n = 1; n <= upto; n++) if (!codes[n]) codes[n] = C.encodeChapter(D, rec, n);
    cards.push(`<div class="card"><h3>${esc(T('result.codes'))}</h3>${Object.keys(codes).sort().map(k => `<div class="ticket"><div class="stamp">${k}장</div><div class="code">${esc(C.prettyCode(codes[k]))}</div></div>`).join('')}
      <div class="stack">${!preview ? `<button class="btn" id="bAgain">${esc(T('result.again'))}</button>` : ''}<button class="btn primary big" id="bHome">${esc(T('home'))}</button></div></div>`);
    show(`<div class="wrap">${cards.join('')}</div>`, { top: { where: T('result.title') + (preview ? ' · 미리보기' : ''), dots: { done: upto, total: 5 } } });
    const redraw = () => {
      const n = +$('#rch').value; const ids = n ? C.chapterItems(D, n, rec.mode, rec.route || 'star') : null;
      const s2 = n ? C.score(D, rec, { ids }) : sc;
      $('#radarBox').innerHTML = radarSVG(s2.p, $('#ovl').checked && overlay ? overlay : null);
    };
    $('#ovl').onchange = redraw; $('#rch').onchange = redraw;
    $('#bHome').onclick = () => { G.rec = null; screenTitle(); };
    const ba = $('#bAgain'); if (ba) ba.onclick = () => modal(`<p>${esc(T('result.againWarn'))}</p><div class="row end"><button class="btn" id="mNo">${esc(T('cancel'))}</button><button class="btn primary" id="mYes">${esc(T('result.again'))}</button></div>`, (m, close) => {
      $('#mNo', m).onclick = close;
      $('#mYes', m).onclick = () => { close(); const old = G.rec; G.rec = C.newRecord({ nick: old.nick, nickAuto: old.nickAuto, mode: old.mode, speed: old.speed, tts: old.tts, room: old.room, forceRoute: old.route === 'star' ? 'moon' : 'star' }); saveRec(); screenIntro(); };
    });
  }

  // ───────────────────────── 이어 하기 ─────────────────────────
  function resumeSlot(nick) {
    const r = Store.slots()[nick]; if (!r) return screenContinue();
    G.rec = C.newRecord(r); G.tts.on = !!(G.rec.tts && G.tts.ok);
    document.body.classList.toggle('kid', G.rec.mode === 'kid');
    resumeRec();
  }
  function resumeRec() {
    const rec = G.rec; const n = rec.chapterDone;
    if (n >= 5) return screenResult({});
    if (n >= 1 && !C.hasChapter(G.D, n + 1)) return screenStation(n);
    if (n === 0) return screenIntro();
    screenChapterOpen(n + 1);
  }
  function screenContinue() {
    setSky('title');
    G.rec = G.rec || C.newRecord();
    const slots = Store.slots(); const names = Object.keys(slots).sort((a, b) => (slots[b].updated || 0) - (slots[a].updated || 0));
    show(`<div class="wrap">
      <div class="card"><h2>${esc(T('cont.title'))}</h2><h3>${esc(T('cont.slots'))}</h3>
      ${names.length ? '<div class="stack">' + names.map(nm => `<button class="choice" data-nick="${esc(nm)}"><span class="lbl">${esc(nm)}<small>${slots[nm].mode === 'adult' ? '어른' : '어린이'} · ${slots[nm].chapterDone}/5장</small></span></button>`).join('') + '</div>' : `<p class="muted">${esc(T('cont.none'))}</p>`}</div>
      <div class="card"><h3>${esc(T('cont.byCode'))}</h3><p class="muted">${esc(T('cont.codeHint'))}</p>
        <div class="field"><label for="cNick">${esc(T('cont.nick'))}</label><input id="cNick" maxlength="8"></div>
        <div class="codein">${[1, 2, 3, 4, 5].map(n => `<label for="cc${n}">${n}장</label><input id="cc${n}" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false">`).join('')}</div>
        <p id="cErr" class="muted" aria-live="polite"></p>
        <div class="row end"><button class="btn" id="bBack">${esc(T('home'))}</button><button class="btn primary big" id="bGo">${esc(T('cont.go'))}</button></div></div></div>`, { top: { where: T('cont.title'), gear: false } });
    $$('[data-nick]').forEach(b => b.onclick = () => resumeSlot(b.dataset.nick));
    $$('.codein input').forEach(inp => inp.oninput = () => { const p = inp.selectionStart; inp.value = C.normalizeCodeInput(inp.value).slice(0, 8); inp.classList.remove('bad', 'good'); try { inp.setSelectionRange(p, p); } catch (e) { /* 무시 */ } });
    $('#bBack').onclick = screenTitle;
    $('#bGo').onclick = () => {
      const codes = [1, 2, 3, 4, 5].map(n => $('#cc' + n).value);
      // 빈 칸 뒤에 값이 있으면 순서 오류
      const lastFilled = codes.map(c => !!c.trim()).lastIndexOf(true);
      $$('.codein input').forEach(i => i.classList.remove('bad', 'good'));
      const gap = codes.slice(0, lastFilled + 1).findIndex(c => !c.trim());
      if (gap >= 0) { $('#cc' + (gap + 1)).classList.add('bad'); $('#cErr').textContent = T('cont.err.order'); return; }
      const r = C.restoreFromCodes(G.D, codes.slice(0, lastFilled + 1));
      if (!r.ok) { r.errs.forEach(e => $('#cc' + (e.slot + 1)).classList.add('bad')); $('#cErr').textContent = T('cont.err.' + r.errs[0].err, null, T('cont.err.check')); return; }
      for (let i = 0; i <= lastFilled; i++) $('#cc' + (i + 1)).classList.add('good');
      let nick = ($('#cNick').value || '').trim().slice(0, 8); let auto = false;
      if (!nick) { auto = true; let i = 1; const s = Store.slots(); while (s['기관사 ' + i]) i++; nick = '기관사 ' + i; }
      const st = Store.settings();
      G.rec = Object.assign(r.rec, { nick, nickAuto: auto, codes: {}, speed: 'normal', tts: G.tts.ok && r.rec.mode === 'kid' });
      for (let n = 1; n <= r.rec.chapterDone; n++) G.rec.codes[n] = C.normalizeCodeInput(codes[n - 1]);
      G.tts.on = G.rec.tts; G.settings.noTimer = !!st.noTimer;
      document.body.classList.toggle('kid', G.rec.mode === 'kid');
      saveRec(); resumeRec();
    };
  }

  // ───────────────────────── 설정(톱니) ─────────────────────────
  function gearModal() {
    const rec = G.rec; if (!rec) return;
    modal(`<h3>${esc(T('gear.title'))}</h3>
      <div class="field"><label>${esc(T('setup.speed'))}</label><div class="seg" id="gSpeed"><button data-v="normal" aria-pressed="${rec.speed === 'normal'}">${esc(T('setup.normal'))}</button><button data-v="slow" aria-pressed="${rec.speed === 'slow'}">${esc(T('setup.slow'))}</button></div><div class="hint">${esc(T('gear.speedNote'))}</div></div>
      <div class="field tts-only" ${G.tts.ok ? '' : 'hidden'}><label>${esc(T('setup.tts'))}</label><div class="seg" id="gTts"><button data-v="1" aria-pressed="${!!G.tts.on}">${esc(T('setup.ttsOn'))}</button><button data-v="0" aria-pressed="${!G.tts.on}">${esc(T('setup.ttsOff'))}</button></div></div>
      <div class="stack"><button class="btn" id="gHome">${esc(T('gear.home'))}</button><p class="hint">${esc(T('gear.homeWarn'))}</p><button class="btn primary" id="gClose">${esc(T('gear.close'))}</button></div>`, (m, close) => {
      $$('#gSpeed button', m).forEach(b => b.onclick = () => { rec.speed = b.dataset.v; saveRec(); $$('#gSpeed button', m).forEach(x => x.setAttribute('aria-pressed', x === b)); });
      $$('#gTts button', m).forEach(b => b.onclick = () => { G.tts.on = rec.tts = b.dataset.v === '1'; if (!G.tts.on) stopSpeak(); saveRec(); $$('#gTts button', m).forEach(x => x.setAttribute('aria-pressed', x === b)); });
      $('#gHome', m).onclick = () => { close(); G.rec = null; screenTitle(); };
      $('#gClose', m).onclick = close;
    });
  }

  // ───────────────────────── 선생님 화면 ─────────────────────────
  function screenTeacher() {
    setSky('night'); document.body.classList.remove('kid');
    G.rec = C.newRecord({ mode: 'adult' });
    const tr = Store.tRead(); const st = Store.settings();
    const state = { tab: 'collect', room: tr.lastRoom || '', showPiaget: false, mode: 'kid' };
    const codesOf = room => ((Store.tRead().rooms || {})[room || '_'] || []);
    const setCodes = (room, list) => { const o = Store.tRead(); o.rooms = o.rooms || {}; o.rooms[room || '_'] = list; o.lastRoom = room; Store.tWrite(o); };
    const aggregate = () => {
      const lines = codesOf(state.room);
      const chapters = {}; const full = []; const bad = [];
      lines.forEach(group => {
        const decs = group.map(c => C.decodeChapter(G.D, c));
        decs.forEach((d, i) => { if (!d.ok) bad.push(group[i]); });
        const ok = decs.filter(d => d.ok);
        // 한 줄에 1~5장이 모두 있으면 종합
        if (ok.length === 5 && ok.every((d, i) => d.n === i + 1)) {
          const r = C.restoreFromCodes(G.D, ok.map(d => d.code)); if (r.ok) full.push(r.rec);
        }
        ok.forEach(d => { (chapters[d.n] = chapters[d.n] || []).push(d); });
      });
      return { chapters, full, bad, total: lines.length };
    };
    const draw = () => {
      const ag = aggregate();
      const tabs = [['collect', '코드 모으기'], ...[1, 2, 3, 4, 5].map(n => ['ch' + n, n + '장']), ['all', '종합'], ['tools', '수업 도구']];
      let body = '';
      if (state.tab === 'collect') {
        body = `<div class="card"><h2>코드 모으기</h2>
          <div class="field"><label for="tRoom">반 코드</label><input id="tRoom" value="${esc(state.room)}" maxlength="20"><div class="hint">반마다 따로 모아요. 비워 두면 '기본' 묶음이에요.</div></div>
          <div class="field"><label for="tPaste">장 코드 붙여넣기</label><textarea id="tPaste" placeholder="K7QM 2ZP&#10;한 줄에 한 사람 코드. 장 코드 하나만 있어도 되고, 다섯 개를 한 줄에 써도 돼요."></textarea></div>
          <div class="row"><button class="btn primary" id="tAdd">더하기</button>${G.db && state.room ? '<button class="btn" id="tDb">반 기록 불러오기</button>' : ''}<button class="btn" id="tClear">이 반 코드 비우기</button></div>
          <p id="tMsg" class="muted" aria-live="polite"></p>
          <p>모인 줄 ${ag.total}개 · 종합 가능 ${ag.full.length}명 · 장별: ${[1, 2, 3, 4, 5].map(n => n + '장 ' + ((ag.chapters[n] || []).length)).join(', ')}${ag.bad.length ? ` · 읽지 못한 코드 ${ag.bad.length}개` : ''}</p>
          <p class="hint">기기 안에만 저장돼요. 학생 이름은 모으지 않아요.</p></div>`;
      } else if (/^ch\d$/.test(state.tab)) {
        const n = +state.tab.slice(2); const decs = ag.chapters[n] || [];
        body = `<div class="card"><h2>${n}장 · ${esc(chTitle(n))}</h2>${chapterAgg(n, decs, state)}</div>`;
      } else if (state.tab === 'all') {
        body = `<div class="card"><h2>종합</h2>${overallAgg(ag.full, state)}</div>`;
      } else {
        const slots = Store.slots();
        body = `<div class="card"><h2>수업 도구</h2>
          <div class="field"><label>이 기기 시간제한</label><div class="seg" id="tTimer"><button data-v="0" aria-pressed="${!st.noTimer}">켜기</button><button data-v="1" aria-pressed="${!!st.noTimer}">끄기</button></div><div class="hint">끄면 타이머 대신 "${esc(T('slowly'))}"만 보여요. 이 기기에만 적용돼요.</div></div>
          <h3>이어하기 수첩</h3><p class="muted">장 코드 다섯 칸을 적는 종이 카드예요.</p><button class="btn" id="tPrint">수첩 인쇄</button>
          <h3 style="margin-top:18px">나눔 질문</h3>${[1, 2, 3, 4, 5].filter(n => C.hasChapter(G.D, n)).map(n => `<details><summary>${n}장</summary><ol>${[1, 2, 3].map(q => `<li>${esc((C.lookup(G.D, 'teacher.ch' + n + '.q' + q, 'teacher') || {}).text || ('[글 준비 중: teacher.ch' + n + '.q' + q + ']'))}</li>`).join('')}</ol></details>`).join('')}
          <details><summary>선생님 안내</summary>${paras(Object.keys(G.D.textIndex).filter(k => /^teacher\.guide/.test(k)).sort().map(k => G.D.textIndex[k]).join('\n') || '[글 준비 중: teacher.guide]')}</details>
          <h3 style="margin-top:18px">이 기기 저장 칸 정리</h3>${Object.keys(slots).length ? Object.keys(slots).map(nm => `<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:4px 0"><span>${esc(nm)} · ${slots[nm].chapterDone}/5장</span><button class="btn small" data-del="${esc(nm)}">지우기</button></div>`).join('') : '<p class="muted">저장된 별명이 없어요.</p>'}
          <h3 style="margin-top:18px">요약 복사</h3><button class="btn" id="tCopy">요약 복사</button><p id="tCopyMsg" class="muted" aria-live="polite"></p></div>`;
      }
      show(`<div class="wrap"><div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${state.tab === k}" data-tab="${k}">${l}</button>`).join('')}</div>
        <div class="row" style="color:var(--cream)"><span>보기:</span><div class="seg" id="tMode" style="flex:1"><button data-v="kid" aria-pressed="${state.mode === 'kid'}">어린이 코드</button><button data-v="adult" aria-pressed="${state.mode === 'adult'}">어른 코드</button></div></div>
        ${body}<div class="row end"><button class="btn ghost" id="tHome">${esc(T('home'))}</button></div></div>`, { top: { where: '선생님 화면' + (state.room ? ' · ' + state.room : ''), gear: false } });
      $$('[data-tab]').forEach(b => b.onclick = () => { if ($('#tRoom')) state.room = $('#tRoom').value.trim(); state.tab = b.dataset.tab; draw(); });
      $$('#tMode button').forEach(b => b.onclick = () => { state.mode = b.dataset.v; draw(); });
      $('#tHome').onclick = () => { G.rec = null; screenTitle(); };
      if (state.tab === 'collect') {
        $('#tRoom').onchange = () => { state.room = $('#tRoom').value.trim(); const o = Store.tRead(); o.lastRoom = state.room; Store.tWrite(o); };
        $('#tAdd').onclick = () => {
          state.room = $('#tRoom').value.trim();
          const groups = C.extractCodes($('#tPaste').value);
          const cur = codesOf(state.room); const key = g => g.join(' ');
          const seen = new Set(cur.map(key)); let added = 0;
          groups.forEach(g => { if (!seen.has(key(g))) { cur.push(g); seen.add(key(g)); added++; } });
          setCodes(state.room, cur); draw(); $('#tMsg').textContent = added + '줄 더했어요.';
        };
        $('#tClear').onclick = () => modal('<p>이 반에 모은 코드를 비울까요?</p><div class="row end"><button class="btn" id="mNo">그만두기</button><button class="btn primary" id="mYes">비우기</button></div>', (m, close) => { $('#mNo', m).onclick = close; $('#mYes', m).onclick = () => { setCodes($('#tRoom') ? $('#tRoom').value.trim() : state.room, []); close(); draw(); }; });
        const tdb = $('#tDb'); if (tdb) tdb.onclick = async () => {
          $('#tMsg').textContent = '불러오는 중…';
          const recs = await dbRecords(state.room);
          if (!recs) { $('#tMsg').textContent = '반 기록을 불러오지 못했어요. 코드를 붙여 넣어 모아 주세요.'; return; }
          const cur = codesOf(state.room); const seen = new Set(cur.map(g => g.join(' '))); let added = 0;
          recs.forEach(r => { const g = [String(r.chapterCode || '')]; if (g[0] && !seen.has(g[0])) { cur.push(g); seen.add(g[0]); added++; } });
          setCodes(state.room, cur); draw(); $('#tMsg').textContent = '반 기록 ' + added + '개를 더했어요.';
        };
      }
      const tp = $('#tPiaget'); if (tp) tp.onclick = () => { state.showPiaget = !state.showPiaget; draw(); };
      if (state.tab === 'tools') {
        $$('#tTimer button').forEach(b => b.onclick = () => { st.noTimer = b.dataset.v === '1'; Store.setSetting('noTimer', st.noTimer); G.settings.noTimer = st.noTimer; draw(); });
        $('#tPrint').onclick = printNotebook;
        $$('[data-del]').forEach(b => b.onclick = () => { Store.remove(b.dataset.del); draw(); });
        $('#tCopy').onclick = () => copyText(summaryText(aggregate(), state), $('#tCopyMsg'));
      }
    };
    draw();
  }
  function chapterAgg(n, decs, state) {
    decs = decs.filter(d => d.mode === state.mode);
    if (decs.length < 3) return `<p class="muted">이 장 코드가 ${decs.length}개예요. 3명이 넘으면 보여요.</p>`;
    const route = { star: 0, moon: 0 };
    let h = '';
    if (n === 1 || n === 2) { decs.forEach(d => { if (d.route) route[d.route]++; }); h += `<p>${n === 1 ? '2장으로 갈 길' : '루트'}: 별길 ${route.star}명 · 달길 ${route.moon}명</p>`; }
    const byRoute = n === 2 ? ['star', 'moon'] : [decs[0].route || 'star'];
    const hesTop = [];
    byRoute.forEach(rt => {
      const ds = n === 2 ? decs.filter(d => d.route === rt) : decs; if (!ds.length) return;
      const ids = C.chapterItems(G.D, n, state.mode, rt);
      if (n === 2) h += `<h3>${rt === 'star' ? '별길' : '달길'} (${ds.length}명)</h3>`;
      ids.forEach((id, i) => {
        if (n === 2 && h.indexOf('data-id="' + id + '"') >= 0) return;
        const v = C.variant(G.D, id, state.mode); const counts = {}; let tot = 0;
        ds.forEach(d => { const ex = C.expandChapter(G.D, d, rt); if (ex.ok && ex.choices[id]) { counts[ex.choices[id]] = (counts[ex.choices[id]] || 0) + 1; tot++; } });
        if (tot < 3) { h += `<div class="cmp" data-id="${esc(id)}"><b>${esc(v.title)}</b><p class="muted">3명이 넘으면 보여요.</p></div>`; return; }
        if (C.isTimed(G.D, id)) hesTop.push([id, (counts.H || 0) / tot, counts.H || 0]);
        const prev = G.rec; G.rec = C.newRecord({ mode: state.mode });
        h += `<div class="cmp" data-id="${esc(id)}"><b>${esc(v.title)}</b> <span class="muted">(${tot}명)</span>${barsHTML(v, counts, null, tot, true)}<div class="muted">${v.choices.map(c => c.key + ' ' + esc(c.label)).join(' / ')}</div></div>`;
        G.rec = prev;
      });
    });
    hesTop.sort((a, b) => b[1] - a[1]);
    const top3 = hesTop.filter(x => x[2] > 0).slice(0, 3);
    h = `<h3>망설임이 많았던 갈림길</h3>${top3.length ? '<ol>' + top3.map(([id, f, c]) => `<li>${esc(C.variant(G.D, id, state.mode).title)} · ${c}명</li>`).join('') + '</ol>' : '<p class="muted">없어요.</p>'}` + h;
    return h;
  }
  function overallAgg(full, state) {
    full = full.filter(r => r.mode === state.mode);
    if (full.length < 3) return `<p class="muted">다섯 장 코드가 다 있는 사람이 ${full.length}명이에요. 3명이 넘으면 보여요.</p>`;
    const types = {}, ends = {}, pgs = {}, reasons = {};
    full.forEach(r => {
      const sc = C.score(G.D, r); types[sc.top1] = (types[sc.top1] || 0) + 1;
      const e = C.endingBranch(G.D, r, sc); ends[e] = (ends[e] || 0) + 1;
      const p = C.piaget(G.D, r).band; pgs[p] = (pgs[p] || 0) + 1;
      Object.values(r.reasons).forEach(v => { reasons[v] = (reasons[v] || 0) + 1; });
    });
    const list = (o, nm) => '<div class="bars">' + Object.keys(o).sort((a, b) => o[b] - o[a]).map(k => `<div class="bar"><span class="k">${esc(nm(k))}</span><span class="t"><i style="width:${(100 * o[k] / full.length).toFixed(0)}%"></i></span><span class="v">${o[k]}</span></div>`).join('') + '</div>';
    const rl = Object.fromEntries(REASONS.adult);
    let h = `<p>${full.length}명</p><h3>닮은 철학자</h3>${list(types, k => k === 'drawing' ? '그리는 중' : philName(k))}<h3>엔딩</h3>${list(ends, k => BRANCH_NAME[k] || k)}<h3>이유 고르기</h3>${list(reasons, k => rl[k] || k)}`;
    h += `<h3>피아제 분포</h3><p class="hint">학생을 나누는 데 쓰지 않도록 기본으로 숨겨 둬요.</p><button class="btn small" id="tPiaget">${state.showPiaget ? '숨기기' : '보기'}</button>${state.showPiaget ? list(pgs, k => ({ het: '타율', trans: '옮겨 가는 중', auto: '자율', few: '답이 적음' }[k])) : ''}`;
    return h;
  }
  function summaryText(ag, state) {
    const lines = ['마음역 광차 반 요약' + (state.room ? ' (' + state.room + ')' : ''), '모인 줄 ' + ag.total + ' · 종합 ' + ag.full.length + '명'];
    for (let n = 1; n <= 5; n++) {
      const ds = (ag.chapters[n] || []).filter(d => d.mode === state.mode); if (ds.length < 3) continue;
      lines.push(`\n[${n}장] ${ds.length}명`);
      const rt = n === 2 ? null : (ds[0].route || 'star');
      C.chapterItems(G.D, n, state.mode, rt || 'star').forEach(id => {
        const v = C.variant(G.D, id, state.mode); const counts = {}; let tot = 0;
        ds.forEach(d => { const ex = C.expandChapter(G.D, d, d.route || rt); if (ex.ok && ex.choices[id]) { counts[ex.choices[id]] = (counts[ex.choices[id]] || 0) + 1; tot++; } });
        if (tot >= 3) lines.push(`- ${v.title}: ` + Object.keys(counts).sort().map(k => `${k === 'H' ? '섰음' : k} ${Math.round(100 * counts[k] / tot)}%`).join(', '));
      });
    }
    return lines.join('\n');
  }
  function copyText(t, msgEl) {
    const ok = () => { if (msgEl) msgEl.textContent = '복사했어요.'; };
    try { navigator.clipboard.writeText(t).then(ok, fallback); } catch (e) { fallback(); }
    function fallback() { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { if (msgEl) msgEl.textContent = '복사가 안 돼요. 아래 글을 직접 골라 복사해 주세요.'; } ta.remove(); }
  }
  function printNotebook() {
    const card = () => `<div class="pc"><h4>마음역 광차 · 이어하기 수첩</h4><div>별명: ______________</div>${[1, 2, 3, 4, 5].map(n => `<div class="slot"><b>${n}장</b>${'<span class="box"></span>'.repeat(4)}<span class="gap"></span>${'<span class="box"></span>'.repeat(n === 5 ? 4 : 3)}</div>`).join('')}<div style="font-size:9pt">진짜 이름은 쓰지 않아요.</div></div>`;
    $('#print-area').innerHTML = `<div class="nb">${card().repeat(6)}</div>`;
    window.print();
  }

  // ───────────────────────── 시작 ─────────────────────────
  function boot() {
    try { G.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { G.reduced = false; }
    if (/rm=1/.test(location.hash)) { G.reduced = true; document.body.classList.add('rm'); }
    loadData();
    buildSky();
    G.settings = Store.settings(); Store.read();
    initTTS(); initDb();
    if (/teacher/.test(location.hash)) screenTeacher(); else screenTitle();
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = $('#modal'); if (m.classList.contains('on')) { m.classList.remove('on'); m.innerHTML = ''; } } });
  }
  // 시험용 진입점
  window.MDG_UI = { G, screenTitle, screenSetup, screenStation, screenResult, screenTeacher, screenChapterOpen, runItem, screenRegrab, screenEnding, screenContinue, Store };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
