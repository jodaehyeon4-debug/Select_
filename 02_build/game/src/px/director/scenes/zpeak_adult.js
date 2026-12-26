/* 갈등 고조 장치(어른판 10개) — 대본 script/neon/conflict_peak_v1.md 파트 Ⅱ (서술 한다체, 대사 원문 그대로)
 *  어린이판(zpeak_kid.js)과 같은 자리에 같은 방식(기존 '@adult' 장면에 비트 끼우기). D.SMP·인서트 헬퍼는 zpeak_kid.js 것을 씀.
 *  peak.a1 a_meeting(선택 앞) · a2 b12_morning@adult(끝) · a3 b12_night@adult(자취방 앞) · a4 b23_school@adult(재민 등장 앞)
 *  peak.a5 b23_night@adult(노트북 켜기 앞) · a6~a8 b34_school@adult(맨 앞·선택 앞·끝) · a9·a10 b45_school@adult(맨 앞·끝 → cut.5) */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;
  const nickOf = ctx => (ctx && ctx.nick) || '지우';
  const NK = (nick, s) => { const l = nick.charCodeAt(nick.length - 1); const bat = l >= 0xAC00 && l <= 0xD7A3 && (l - 0xAC00) % 28 !== 0; return s.replace(/\{N\}(?:\[([^\/\]]*)\/([^\]]*)\])?/g, (m, a, b) => nick + (a == null ? '' : bat ? a : b)); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SMP = () => D.SMP;
  const smp = (name, vol, rate) => ({ call: () => { if (D.SMP) D.SMP.play(name, vol, rate); } });

  // ───────── 어른판 인서트 그림 ─────────
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const DITH = (g, x, y, w, h, c, d) => {  g.save(); const A = g.globalAlpha; g.fillStyle = c; if (typeof d !== 'function') { g.globalAlpha = A * Math.max(0, Math.min(1, d)); g.fillRect(x, y, w, h); } else for (let j = 0; j < h; j++) { let i0 = 0, p = -1; for (let i = 0; i <= w; i++) { const q = i < w ? Math.max(0, Math.min(12, Math.round(d(x + i, y + j) * 12 + ((i ^ j) & 1) * 0.3 - 0.15))) : -2; if (q !== p) { if (p > 0) { g.globalAlpha = A * p / 12; g.fillRect(x + i0, y + j, i - i0, 1); } i0 = i; p = q; } } } g.restore(); }; // 2026-12-26: 점무늬 대신 열두 단 투명도
  function addKindsA() {
    if (!D.INS || D.INS.KIND.coffee) return;
    Object.assign(D.INS.KIND, {
      // 재민의 새벽 수치 표('03:40 최종 확인') 위로 쓰러진 종이컵 커피가 번짐(k)
      coffee(g, cx, cy, k, S, t) {
        R(g, cx - 58, cy - 36, 116, 74, '#F2EAD8'); R(g, cx - 58, cy - 36, 116, 8, '#5E6E9A'); P.text(g, '03:40 최종 확인', cx - 54, cy - 38, 1, '#E9E4DC');
        for (let r = 0; r < 7; r++) { const y = cy - 24 + r * 8; R(g, cx - 54, y, 108, 1, '#ABA6AE'); for (let c = 0; c < 4; c++) R(g, cx - 50 + c * 26, y + 2, 8 + (r * 5 + c) % 10, 3, '#56609A'); }
        const rr = Math.round(4 + k * 44); for (let y = -rr; y <= rr; y++) for (let x = -rr * 1.4; x <= rr * 1.4; x++) { if (x * x / 1.96 + y * y > rr * rr) continue; const px = Math.round(cx + 30 + x), py = Math.round(cy + 6 + y); if (px < cx - 58 || px > cx + 57 || py < cy - 36 || py > cy + 37) continue; if (bay(px, py) < 0.8) R(g, px, py, 1, 1, (x * x + y * y) > (rr - 3) * (rr - 3) ? '#6A4430' : '#3E2418'); }
        const tip = k < 0.15 ? k / 0.15 : 1; R(g, cx + 40 + Math.round(tip * 8), cy - 30 + Math.round(tip * 18), 14, 18 - Math.round(tip * 8), '#FFF6E5'); R(g, cx + 40 + Math.round(tip * 8), cy - 30 + Math.round(tip * 18), 14, 3, '#C8743E');   // 종이컵
      },
      // 공유 폴더 알림 → '편집 중' 잠금 표시(insLock)
      lockfile(g, cx, cy, k, S, t) {
        R(g, cx - 34, cy - 42, 68, 86, '#1E1A2E'); R(g, cx - 31, cy - 38, 62, 74, '#E9E4DC'); R(g, cx - 31, cy - 38, 62, 9, '#5E6E9A'); P.text(g, '공유 폴더', cx - 28, cy - 39, 1, '#E9E4DC');
        R(g, cx - 26, cy - 24, 14, 18, '#D8743A'); R(g, cx - 26, cy - 24, 14, 3, '#F2A65A'); P.text(g, '재민', cx - 9, cy - 25, 1, '#3A3150'); P.text(g, '파트', cx - 9, cy - 16, 1, '#3A3150'); P.text(g, '보류', cx - 9, cy - 7, 1, '#D8343A');
        if (S.ins && S.ins.lock) { DITH(g, cx - 31, cy - 29, 62, 65, '#140F1C', 0.5); R(g, cx - 8, cy + 6, 16, 12, '#C9CDD6'); R(g, cx - 5, cy - 1, 10, 8, '#C9CDD6'); R(g, cx - 3, cy + 1, 6, 6, '#1E1A2E'); R(g, cx - 1, cy + 10, 2, 4, '#3A3150'); P.text(g, '편집 중', cx - 16, cy + 20, 1, '#FFF6E5'); }
      },
      // 팀 전체가 보는 대형 화면 — 5쪽 장표 한가운데 '자료 미취합'
      slide(g, cx, cy, k, S, t) {
        R(g, cx - 60, cy - 40, 120, 76, '#2B2638'); R(g, cx - 56, cy - 36, 112, 66, '#FFFFFF'); R(g, cx - 56, cy - 36, 112, 12, '#5E6E9A'); P.text(g, '5', cx + 44, cy - 36, 1, '#FFFFFF');
        const glow = 0.15 + 0.1 * Math.sin(t / 260); DITH(g, cx - 50, cy - 22, 100, 46, '#FFF6E5', glow);
        R(g, cx - 46, cy - 7, 92, 17, '#1E1A2E'); P.text(g, '자료 미취합', cx - 26, cy - 5, 1, '#FFFFFF');
        R(g, cx - 4, cy + 30, 8, 12, '#2B2638');
      },
    });
  }
  const ins = (kind, o) => ({ call: S => { if (D.SMP) D.SMP.warm(); addKindsA(); if (D.PEAK_KINDS) D.PEAK_KINDS(); D.INS.show(kind, Object.assign({ k: 1 }, o || {}))(S); } });
  const insK = (ms, from, to) => ({ call: S => D.api.tween(S.skip ? 1 : ms, k => { if (S.ins) S.ins.k = from + (to - from) * k; }) });
  const insOff = () => ({ call: S => { S.ins = null; S.insFast = false; S.insStop = false; S.insDrop = false; } });
  const holdIns = (label, ms, at, extra) => ({ hold: { label, ms: ms || 1600, decay: 0.006, at: at || { x: 0, y: 0 }, onProgress: (k, S, api) => { if (S.ins) S.ins.k = k; if (extra) extra(k, S, api); } } });
  const N = (t, x) => Object.assign({ say: { text: t } }, x || {});
  const Th = (t, x) => Object.assign({ say: { who: 'hero', think: true, text: t } }, x || {});
  const Sy = (who, t, x, o) => Object.assign({ say: Object.assign({ who, text: t }, o || {}) }, x || {});
  const PK = () => D.PEAK;
  const ticks = (ms, rate) => ({ call: async S => { let e = 0; const L = ms || 2400; while (e < L && !S.skip) { if (D.SMP) D.SMP.play('clock_tick', 0.55, rate); const d = Math.max(150, 560 - e / L * 400); await D.api.wait(d); e += d; } } });
  const hush = ms => ({ music: { stop: true, fade: 200 }, ambient: null, wait: ms || 700 });
  const freeze = ms => [{ tint: { col: '#6E6A78', a: 0.5 }, wait: ms || 300 }, { tint: { col: '#6E6A78', a: 0, ms: 300 } }];

  function inject(id, where, fn, patch) {
    const orig = D.scenes[id]; if (!orig) return;
    D.scenes[id] = function (ctx) {
      const def = orig(ctx); if (!def || !def.beats) return def;
      const bs = def.beats; let i = -1;
      if (where === 'start') i = 0;
      else if (where === 'end') { i = bs.findIndex(b => b.end); if (i < 0) i = bs.length; }
      else if (where.mark) i = bs.findIndex(b => b.mark === where.mark);
      else if (where.say) i = bs.findIndex(b => b.say && typeof b.say.text === 'string' && b.say.text.indexOf(where.say) >= 0);
      if (i < 0) return def;
      if (!def.fxScreen) def.fxScreen = (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false;
      if (patch) patch(def, ctx, i);
      const add = fn(ctx, def).filter(Boolean); bs.splice(i, 0, { call: () => { if (D.SMP) D.SMP.warm(); addKindsA(); if (D.PEAK_KINDS) D.PEAK_KINDS(); } }, ...add);
      return def;
    };
  }

  // ═════════ peak.a1 — 다음 팀 예약 5분 전, 꺾여 버린 출력물 모서리(a_meeting, 선택 앞) ═════════
  inject('dir.a_meeting', { mark: '2.choice' }, () => [
    { mark: 'a1.clock', cam: { zoom: { lv: 1, at: { x: 224, y: 116 } } }, sfx: 'blip' },
    N('유리문 밖에 다음 회의 팀이 벌써 기다리고 있다.'),
    ins('clock', { insTxt: '4:55' }), ticks(1500),
    N('벽시계가 사 시 오십오 분을 가리키며 조용히 바뀐다.'), insOff(),
    { cam: { zoom: { lv: 2, at: { x: 224, y: 118 }, port: 1 } }, actor: { id: 'seoyun', anim: 'point' }, sfx: 'clink', wait: 300 },   // 빨간 펜 뚜껑
    { actor: { id: 'jaemin', anim: 'plead' }, sfx: 'rustle', wait: 250 },                                                               // 출력물 위로 손바닥
    Sy('seoyun', '오 분 남았어요. 오늘 목차부터 확정해야 해요.'),
    Sy('jaemin', '현장 수치가 다 바뀌었는데 빈 틀을 어떻게 확정해요?'),
    // 빨간 펜 경계선 · 출력물이 드륵 구겨지며 꺾임 → 손이 딱 멈춤
    ins('ruler', { k: 0, col: '#D8343A' }), smp('ruler_skid', 0.55), { sfx: 'rustle' }, insK(480, 0, 1), { flash: 0.16, cam: { shake: { amp: 2, ms: 240 } }, wait: 400 }, insOff(),
    { actor: [{ id: 'seoyun', anim: 'stand' }, { id: 'jaemin', anim: 'stand' }], emote: [{ who: 'seoyun', icon: 'exclaim', ms: 900 }, { who: 'jaemin', icon: 'exclaim', ms: 900 }] },
    hush(600),
    N('꺾여 버린 출력물 위로 빨간 펜 자국이 길게 번진다.'),
    N('두 사람의 시선이 한꺼번에 내 쪽으로 쏠린다.'),
  ]);

  // ═════════ peak.a2 — 탕비실 유리문 너머, 처음으로 되받아친 한마디(b12_morning@adult 끝 → cut.2) ═════════
  inject('dir.b12_morning@adult', 'end', () => [
    { mark: 'a2.burst', actor: [{ id: 'hero', anim: 'stop' }, { id: 'yoon', anim: 'papers', face: -1 }], emote: { who: 'hero', icon: 'exclaim', ms: 800 }, sfx: 'heart', wait: 300 },
    { cam: { zoom: { lv: 1, at: { x: 260, y: 120 } } }, wait: 200 },
    Sy('hero', '팀장님, 어제랑 기준이 이렇게 다르면 어떡해요.', { actor: { id: 'hero', anim: 'talk' } }),
    Sy('hero', '도대체 어느 장단에 맞춰야 할지 모르겠습니다.', { cam: { shake: { amp: 1, ms: 180 } } }),
    { actor: { id: 'yoon', anim: 'stand' }, wait: 500 },
    N('윤 팀장의 발걸음이 탕비실 문 앞에서 딱 멈춰 선다.'),
    { emote: { who: 'yoon', icon: 'sweat', ms: 700 }, sfx: 'cloth', wait: 250 },
    Sy('yoon', '회의 오 분 전이에요. 지금은 자리로 돌아가요.', null, { talk: 'scold', after: 'stand' }),
    { actor: { id: 'yoon', face: 1, walk: { to: 430, anim: 'walk_papers', speed: 0.7 } } },
    { wait: 500 }, { ...smp('door_slam', 0.55, 1.1), cam: { shake: { amp: 1, ms: 260 } } },   // 도어 클로저가 느리게 감기다 '탁'
    hush(700),
    N('유리문이 탁 닫히며 탕비실 공기가 차갑게 식는다.'),
    N('유리 너머로 팀장이 손목을 주무르며 멀어져 간다.'),
    // 체험: 유리문 손잡이를 잡고 따라 나가기 — 본부장의 딱딱한 목소리, 끝내 손을 뗌
    { mark: 'a2.knob' }, ins('knob', { k: 0 }),
    holdIns('길게 눌러 문손잡이 잡기', 1800, { x: 300, y: 110 }, (k, S, api) => { if (k > 0.6 && !S.a2s) { S.a2s = 1; api.sfx('hmm'); } }),
    { caption: { text: '(본부장이 윤 팀장을 부르는 딱딱한 목소리)', ms: 1800 }, call: S => { S.insDrop = true; S.insDropT = P.now; }, wait: 1000 }, insOff(),
    Th('(팀장님도 아침부터 쫓기고 계셨는데…)', { actor: { id: 'hero', anim: 'look_down' } }),
    Th('(내가 왜 하필 지금… 그렇게 말해 버렸을까…)'),
  ]);

  // ═════════ peak.a3 — 프로젝트 3인 방에 잘못 전송된 속마음(b12_night@adult: 퇴근길 뒤 · 자취방 앞) ═════════
  inject('dir.b12_night@adult', { mark: '2.note' }, () => [
    { mark: 'a3.room', stage: 'r', actor: { id: 'hero', stage: 'r', sheet: 'hero_a', x: 270, anim: 'sit_phone', walk: null }, cam: { follow: null, x: 100, zoom: { lv: 2, at: { x: 276, y: 120 } } }, tint: { col: '#1E2540', a: 0.3 }, caption: { text: '[화요일 저녁 · 자취방]', ms: 2400 } },
    { trans: { type: 'fade', out: false, ms: 700 } },
    N('재민이와의 개인 창인 줄 알고 서둘러 문장을 보낸다.'),
    { phone: true, call: S => { if (S.phone) S.phone.title = '기획팀_공동제안서 (3)'; } },
    Sy('hero', '서윤 선배가 마감 때문에 현장안을 자르자는데 진짜 답답하네', null, { phone: true, me: true }),
    { phone: false, wait: 200 },
    N('전송한 지 일 초 만에 창 제목의 숫자 삼이 눈에 띈다.'),
    { ...PK().dudung('hero', 2)[0] },
    N('한서윤 선배까지 들어와 있는 프로젝트 단체방이다.'),
    { emote: { who: 'hero', icon: 'sweat', ms: 1600 }, ...smp('phone_buzz', 0.5), wait: 600 },
    { mark: 'a3.cancel', hold: { label: '길게 눌러 전송 취소', ms: 1300, decay: 0.01, at: { actor: 'hero' } } },
    { caption: { text: '상대방이 이미 열람한 메시지입니다', ms: 1600 }, cam: { shake: { amp: 1, ms: 200 } }, sfx: 'exclaim', wait: 900 },
    { choice: { id: 'pa3', prompt: '어떻게 해명할까?', items: [{ label: '선배, 오해가 있으실 것 같아서요…', value: 'a' }, { label: '제가 표현을 잘못했습니다', value: 'b' }] } },
    { phone: true, call: S => { if (S.phone) S.phone.title = '기획팀_공동제안서 (3)'; } }, smp('phone_buzz', 0.6),
    Sy('seoyun', '네, 알겠습니다. 제가 일정만 앞세웠네요.', null, { phone: true, name: '한서윤' }),
    Sy('seoyun', '내일 외근이라 메모만 남길 테니 두 분이 진행하세요.', null, { phone: true, name: '한서윤' }),
    { phone: false, wait: 300 }, ...PK().heart(2),
    N('송재민은 메시지를 읽고도 끝내 한 줄도 답하지 않는다.'),
    { actor: { id: 'hero', anim: 'rub_eyes' }, sfx: 'sigh', tint: { col: '#141626', a: 0.45, ms: 900 } },
    N('방 안에 노트북 팬 소리만 낮고 길게 깔린다.'),
    { trans: { type: 'fade', out: true, ms: 600 } },
  ]);

  // ═════════ peak.a4 — 차단기 잔상과 수치 표 위로 번진 커피 얼룩(★ 큰 정점 ①, b23_school@adult 재민 등장 앞) ═════════
  inject('dir.b23_school@adult', { mark: '3.door' }, () => [
    { mark: 'a4.alarm', prop: { id: 'plate', show: true }, tint: { col: '#1E2A4A', a: 0.55 }, ...smp('crossing_bell', 0.45), cam: { zoom: { lv: 2, at: { x: 236, y: 112 } } } },
    N('제안서 표지 위로 빨간 위아래 단추판이 겹쳐 보인다.'),
    ticks(1400, 1.3), { prop: { id: 'plate', show: false }, tint: { col: '#1E2A4A', a: 0.15, ms: 300 } },
    N('머릿속에 철길 차단기 경보음이 쉼 없이 울린다.'),
    Th('(빨간 펜부터 치워야 해… 자르면 안 되는데…)'),
    N('떨리는 손끝이 탁자 위 빨간 펜 쪽으로 뻗는다.', { actor: { id: 'hero', anim: 'reach' } }),
    { choice: { id: 'pa4', prompt: '어떻게 할까?', items: [{ label: '빨간 펜을 치운다', value: 'pen' }, { label: '접힌 수치 표를 펴 본다', value: 'table' }] } },
    // 철퍽! — 굳은 손목이 종이컵을 건드림 → 새벽 수치 표 위로 커피가 번짐 → 0.3초 정지
    ins('coffee', { k: 0 }), smp('water_spill', 0.6, 0.9), insK(1400, 0, 1), { cam: { shake: { amp: 1, ms: 160 } } },
    ...freeze(320), { wait: 400 }, insOff(), { tint: { col: '#1E2A4A', a: 0, ms: 300 } },
    { actor: { id: 'hero', anim: 'surprise' }, sfx: 'heart', wait: 300 },
    N('쓰러진 컵의 커피가 새벽 수치 표 위로 검게 번진다.'),
  ]);
  inject('dir.b23_school@adult', { say: '선배 말대로 내 거 자르려던 거지?' }, () => [
    N('바로 그 순간 회의실 유리문이 열리며 재민이 들어선다.'),
    { ...PK().dudung({ x: 300, y: 112 }, 2)[0] },
    N('재민의 시선이 얼룩진 표와 빨간 펜을 쥔 손에 꽂힌다.'),
    ...PK().insert('band', 900, { insSleeve: '#5E6E9A' }),
    N('흰 반창고가 감긴 검지가 문틀을 하얗게 움켜쥔다.'),
  ]);

  // ═════════ peak.a5 — 꺼진 노트북 반사와 [보류] 공유 폴더 알림(b23_night@adult 노트북 켜기 앞 → cut.3) ═════════
  inject('dir.b23_night@adult', { say: '노트북을 다시 켜자' }, () => [
    { mark: 'a5.buzz', ...smp('phone_buzz', 0.55), emote: { who: 'hero', icon: 'exclaim', ms: 700 }, wait: 600 },
    ins('lockfile'), { wait: 400 },
    N('공유 폴더에 재민 파트 보류라는 파일명이 떠 있다.'),
    Th('(내일 재민이가 이걸 보면… 끝장인데…)'), insOff(),
    ins('mirror'), ...PK().heart(2),
    N('꺼진 노트북의 검은 화면에 자기 얼굴이 비친다.'),
    N('그 뒤로 낮에 세게 닫힌 회의실 유리문이 겹쳐 보인다.'), insOff(),
    { choice: { id: 'pa5', prompt: '공유 파일을…', items: [{ label: '연다', value: 'open' }, { label: '닫는다', value: 'close' }] } },
    ins('lockfile', { lock: true }), { sfx: 'exclaim', wait: 900 }, insOff(),
    { sfx: 'clink', wait: 300 }, { sfx: 'bell', wait: 800 },   // 동전이 저절로 딸랑 → 차단기 '땡' 잔향
  ]);
  inject('dir.b23_night@adult', 'end', () => [
    N('잠금 표시가 뜬 화면 위로 노트북 불빛이 푸르게 켜진다.'),
    N('취소도 못 한 채 내일 아침이 코앞으로 다가온다.'),
  ]);

  // ═════════ peak.a6 — 복도 모퉁이에서 앞뒤가 잘려 들린 동기의 말(b34_school@adult 맨 앞) ═════════
  inject('dir.b34_school@adult', { mark: '1.draft' }, (ctx) => {
    const n = nickOf(ctx);
    return [
      { mark: 'a6.hall', letterbox: true, caption: { text: '[목요일 아침 · 기획팀 복도]', ms: 2600 }, tint: { col: '#3A3858', a: 0.2 },
        actor: [{ id: 'hero', x: 60, face: 1, anim: 'hold_cd' }, { id: 'jaemin', show: false }, { id: 'seoyun', show: false }], cam: { x: 0, zoom: { lv: 1, at: { x: 120, y: 118 } } }, ambient: 'room', trans: { type: 'fade', out: false, ms: 700 } },
      { wait: 400 },
      Th('(새로 뽑아 온 표부터 건네고 사과하자.)'),
      N('문손잡이를 잡으려던 찰나 재민의 목소리가 들린다.', { actor: { id: 'hero', anim: 'reach' } }),
      { ambient: null, wait: 400 },
      Sy('jaemin', NK(n, '…다 {N}[이/] 때문이잖아.')),
      Sy('jaemin', '얼굴 볼 기분도 아니고, 이번 건은 도저히 같이 못 가.'),
      { cam: { zoom: { lv: 2, at: 'hero', port: 1 }, dark: 0.55, darkR: 0.5, darkMs: 600 }, sfx: 'heart', actor: { id: 'hero', anim: 'stop' } },
      { sfx: 'paper_flap', wait: 700 },   // 맨 위 한 장이 스르르 미끄러져 떨어짐
      { choice: { id: 'pa6', prompt: '어떻게 할까?', items: [{ label: '문을 열고 따진다', value: 'open' }, { label: '출력물을 주워 돌아선다', value: 'pick' }] } },
      { cam: { dark: 0, darkMs: 200, shake: { amp: 1, ms: 400 } }, sfx: ['dingdong'], ambient: 'room', call: () => { D.api.sfx('rumble'); } },
      N('바닥에 떨어진 새 출력물이 구두 끝에 밟혀 구겨진다.', { sfx: 'rustle' }),
      N('오전 회의 호출음이 울리며 복도가 금세 붐벼 버린다.'),
      N('주인공이 구겨진 종이를 가방 깊숙이 구겨 넣는다.', { actor: { id: 'hero', anim: 'crouch' } }),
      N('입안이 바싹 마른 채 차가운 회의실 문을 연다.', { actor: { id: 'hero', anim: 'stand' } }),
      { trans: { type: 'fade', out: true, ms: 700 }, tint: { col: '#3A3858', a: 0 } },
      { actor: [{ id: 'hero', x: 220, face: 1, anim: 'fidget' }, { id: 'jaemin', show: true, x: 176, face: 1, anim: 'arms_cross' }, { id: 'seoyun', show: true, x: 330 }], cam: { zoom: 0 } },
    ];
  }, (def, ctx, i) => { const b = def.beats[i]; if (b && b.caption) b.caption = { text: '[목요일 오후 · 회사 사무실]', ms: 2400 }; });

  // ═════════ peak.a7 — 팀 전체가 보는 화면 위 텅 빈 [자료 미취합] 장표(★ 큰 정점 ②, 선택 앞) ═════════
  inject('dir.b34_school@adult', { mark: '2.choice' }, () => [
    { mark: 'a7.screen', cam: { zoom: { lv: 1, at: { x: 226, y: 116 } } }, sfx: 'blip', wait: 300 },
    ins('slide'), { wait: 600 },
    N('대형 화면 한가운데에 자료 미취합이라는 글씨가 뜬다.'),
    Sy('yoon', '내일이 임원 보고인데 여기가 왜 비어 있어요?'), insOff(),
    hush(500),
    N('회의실 안의 시선들이 한꺼번에 세 사람에게 모인다.'),
    ins('slide'), { wait: 500 },
    N('화면의 하얀 빈칸이 유난히 눈부시다.'), insOff(),
    { ...PK().brink('hero', 1)[0] },
    { choice: { id: 'pa7', prompt: '팀장님께 뭐라고 할까?', items: [{ label: '제가 취합을 못 했습니다', value: 'me' }, { label: '분량 조율이 남았습니다', value: 'split' }, { label: '(고개를 숙인다)', value: 'none' }] } },
    { cam: { dark: 0, darkMs: 200 } },
    { branch: 'pa7', cases: { me: [Sy('hero', '제가 어제—', null, { cps: 22 })], split: [Sy('hero', '분량 조율이—', null, { cps: 22 })], none: [{ actor: { id: 'hero', anim: 'look_down' }, wait: 500 }] } },
    { cam: { shake: { amp: 2, ms: 240 } }, sfx: 'clack' },
    Sy('seoyun', '어제까지 정리가 안 돼서 우선 분리해 두었습니다.', { actor: { id: 'seoyun', anim: 'talk' } }, { cps: 24 }),
    Sy('jaemin', '제 현장안은 빼고 올리기로 하신 줄 알았습니다.', { actor: { id: 'jaemin', anim: 'talk' } }, { cps: 24 }),
    N('윤 팀장이 리모컨을 내려놓으며 짧게 숨을 삼킨다.', { sfx: 'thump' }),
    Sy('yoon', '세 분이 오늘 안에 정리해요. 회의 마칩시다.'),
    { sfx: 'step', wait: 400 }, { sfx: 'step', wait: 400 }, hush(600),
    { actor: [{ id: 'jaemin', anim: 'sulk' }, { id: 'seoyun', anim: 'sulk' }], sfx: 'clack' },   // 재민은 휴대폰을 챙겨 들고, 서윤은 볼펜을 탁
  ]);

  // ═════════ peak.a8 — 찢어진 검은 수첩과 표지 위로 번진 텀블러 물(b34_school@adult 끝 → 서윤의 정류장) ═════════
  inject('dir.b34_school@adult', 'end', () => [
    { mark: 'a8.night', trans: { type: 'fade', out: true, ms: 600 } },
    { caption: { text: '[목요일 저녁 · 불이 반쯤 꺼진 기획팀 사무실]', ms: 2800 }, tint: { col: '#1E2540', a: 0.4 }, ambient: null, trans: { type: 'fade', out: false, ms: 700 }, actor: { id: 'hero', anim: 'erase' } },
    N('지우개로 아무리 문질러도 연필 자국이 지워지지 않는다.'),
    ins('hole', { k: 0, adult: true }), insK(900, 0, 0.48), smp('paper_tear', 0.6), insK(150, 0.48, 0.5),
    N('힘을 더 주는 순간 얇아진 종이가 찌익 갈라져 버린다.'), insOff(),
    { choice: { id: 'pa8', prompt: '어떻게 할까?', items: [{ label: '지우개질을 멈춘다', value: 'stop' }, { label: '찢어진 자리를 눌러 편다', value: 'press' }] } },
    ins('hole', { k: 0.5, adult: true }), smp('water_spill', 0.6), { cam: { shake: { amp: 1, ms: 200 } } }, insK(2400, 0.5, 1), { wait: 400 }, insOff(),
    N('쓰러진 텀블러의 물이 제안서 표지 위로 번져 나간다.'),
    N('휴지로 급히 눌러 보지만 검은 잉크가 더 뭉개진다.'),
    Th('(디스크까지 숨겼는데… 왜 하나도 나아지질 않는 거야…)', { actor: { id: 'hero', anim: 'sit_chair' }, emote: { who: 'hero', icon: 'cloud', ms: 2600 } }),
    N('젖은 휴지를 쥔 손이 책상 위에서 멈춘다.'),
    { tint: { col: '#141626', a: 0.5, ms: 1200 }, wait: 600 },
  ]);

  // ═════════ peak.a9 — 임원 보고 마감 10분 전, 홧김에 넘어 버린 선(★ 큰 정점 ③ 전반, b45_school@adult 맨 앞) ═════════
  inject('dir.b45_school@adult', { mark: '1.voice' }, (ctx) => {
    const n = nickOf(ctx);
    return [
      { mark: 'a9.clock', letterbox: true, caption: { text: '[금요일 오후 4시 50분 · 취합 마감 10분 전 회의실]', ms: 2600 }, tint: { col: '#C9666C', a: 0.12 }, cam: { zoom: { lv: 1, at: { x: 220, y: 120 } } },
        actor: [{ id: 'jaemin', anim: 'arms_cross' }, { id: 'seoyun', anim: 'stand' }], trans: { type: 'fade', out: false, ms: 700 } },
      ins('clock', { insTxt: '4:50' }), ticks(1500),
      N('임원 보고 취합 마감까지 이제 딱 십 분이 남았다.'), insOff(),
      { sfx: 'tick', wait: 280 }, { sfx: 'tick', wait: 300 },   // 서윤이 손목시계를 두 번
      { cam: { zoom: { lv: 2, at: { x: 220, y: 124 }, port: 1 } }, caption: { text: '마감까지 10분', ms: 4000 }, actor: [{ id: 'jaemin', walk: { to: 192, speed: 0.5, nowait: true } }, { id: 'seoyun', walk: { to: 248, speed: 0.5, nowait: true } }] },
      Sy('seoyun', n + ' 씨가 정리하기로 했잖아요. 지금 확정해요.', { actor: { id: 'seoyun', anim: 'point' } }),
      Sy('jaemin', '야, 너 진짜 내 거 통째로 뺄 거야?', { actor: { id: 'jaemin', anim: 'plead' } }),
      N('두 사람의 목소리가 벽시계 소리와 겹쳐 귀를 울린다.'),
      { call: S => { S.insFast = true; } }, ins('clock', { insTxt: '4:51' }), ticks(1300, 1.4), insOff(),
      { ...PK().brink('hero', 1)[0], actor: { id: 'hero', anim: 'fidget' } }, ...PK().heart(2),
      { choice: { id: 'pa9', prompt: '두 사람 사이에서…', items: [{ label: '잠깐만, 나도 시간이…', value: 'wait' }, { label: '그만해요, 둘 다!', value: 'stop' }] } },
      { cam: { dark: 0, darkMs: 100, shake: { amp: 3, ms: 420 } }, flash: 0.2, actor: { id: 'hero', anim: 'talk' } },
      Sy('hero', '그만해요, 둘 다! 자기 입장만 떠넘기잖아요!', null, { shake: true }),
      Sy('hero', '왜 매번 저한테만 고르라고 몰아붙이는 건데요!', null, { shake: true }),
      // 뚝. — 형광등 '윙' 소리만 남는 정적
      { ...hush(1500), call: () => { D.api.sfx('hmm'); } },
      { actor: [{ id: 'jaemin', anim: 'stand' }, { id: 'seoyun', anim: 'stand' }], emote: [{ who: 'jaemin', icon: 'exclaim', ms: 900 }, { who: 'seoyun', icon: 'exclaim', ms: 900 }], sfx: 'paper_flap', wait: 700 },
      { actor: { id: 'hero', anim: 'surprise' }, wait: 800 },
      { hold: { label: '길게 눌러 말 수습하기', ms: 1500, decay: 0.01, at: { actor: 'hero' } } },
      Sy('hero', '죄송해요, 선배. 재민아…', null, { cps: 7, shake: true }),
      N('아차 싶어 손을 들지만 두 사람은 이미 눈을 피한다.', { actor: [{ id: 'hero', anim: 'reach' }, { id: 'jaemin', anim: 'sulk' }, { id: 'seoyun', anim: 'sulk' }] }),
      N('바로 그 순간 회의실 문틈으로 본부장실 안내가 들린다.'),
      { actor: [{ id: 'jaemin', anim: 'arms_cross' }, { id: 'seoyun', anim: 'pack_papers' }, { id: 'hero', anim: 'fidget' }] },
    ];
  }, (def, ctx, i) => { const b = def.beats[i]; if (b) { delete b.trans; delete b.caption; } });

  // ═════════ peak.a10 — 퇴근길 가로등 아래 겹쳐진 네 구간의 그림자(★ 최대 정점, b45_school@adult 끝 → cut.5) ═════════
  inject('dir.b45_school@adult', 'end', () => [
    { mark: 'a10.alley', trans: { type: 'fade', out: true, ms: 700 } },
    { stage: 'al', actor: { id: 'hero', stage: 'al', x: 40, face: 1, anim: 'walk_sad', show: true }, cam: { x: 0, zoom: { lv: 1, at: { x: 150, y: 116 } } }, tint: { col: '#1E2540', a: 0.3 }, ambient: 'wind',
      caption: { text: '[금요일 저녁 · 어두워진 퇴근길 골목]', ms: 2600 }, trans: { type: 'fade', out: false, ms: 800 } },
    { actor: { id: 'hero', walk: { to: 150, speed: 0.4, anim: 'walk_sad', then: 'hold_cd' } } },
    { light: [{ i: 0, a: 0.04, flicker: 400 }, { i: 1, a: 0.02, flicker: 400 }], sfx: 'glint', wait: 300 },
    ...['g1', 'g2', 'g3', 'g4'].map(id => ({ prop: { id, show: true }, flash: 0.06, sfx: 'tick', wait: 420, call: S => { ['g1', 'g2', 'g3', 'g4'].forEach(o => { if (o !== id && S.props[o]) S.props[o].show = false; }); } })),
    { prop: { id: 'g4', show: false }, light: [{ i: 0, a: 0.18 }, { i: 1, a: 0.14 }] },
    N('가로등이 깜박이자 퇴근길 바닥에 선로가 겹쳐진다.'),
    N('레버와 차단기, 저울의 그림자가 구두 끝을 감싼다.'),
    N('코트 주머니 속 오백 원 동전이 얼음처럼 차갑다.', { emote: { who: 'hero', icon: 'sweat', ms: 900 } }),
    { ...smp('crossing_bell', 0.25, 0.85), wait: 600 },
    N('멀리 횡단보도 신호음이 철길 경보음처럼 울려 퍼진다.'),
    { call: S => { for (let i = 0; i < 26; i++) S.parts.push({ kind: 'amote', x: Math.random() * 400, y: 10 + Math.random() * 140, vx: -0.03 + Math.random() * 0.02, vy: 0.03, tw: Math.random() * 6, col: '#F2F4FA' }); }, sfx: 'wind', gust: 0.6 },
    { cam: { zoom: { lv: 2, at: 'hero', port: 1 } } },
    { mark: 'a10.walk', hold: { label: '길게 눌러 앞으로 걷기', ms: 2600, decay: 0.004, at: { actor: 'hero' }, onProgress: (k, S, api) => {
      const h = S.actors.hero; const nx = Math.round(150 + 90 * k); if (nx > h.x) { if (h.anim !== 'walk_snow') api.anim(h, 'walk_snow'); h.x = nx; if (Math.random() < 0.08) api.sfx('snow_step', { v: 0.5 + k }); } else if (h.anim !== 'hold_cd') api.anim(h, 'hold_cd');
      S.tint = { col: '#E8EEF8', a: 0.26 * k }; S.cam.dark = 0.3 * k; S.cam.darkR = 0.7; } } },
    { actor: { id: 'hero', anim: 'hold_cd' }, sfx: 'heart' },
    Th('(뱉어 버린 말도, 고른 길도… 되돌릴 수가 없는데…)'),
    N('구두 밑의 아스팔트가 하얀 폭설 눈길로 뒤덮인다.', { tint: { col: '#E8EEF8', a: 0.36, ms: 900 } }),
    { sfx: 'wind', gust: 1, cam: { shake: { amp: 1, ms: 400 } }, wait: 500 },
  ], (def) => {
    def.stages.al = { w: 400, floor: 150, bgColor: '#151A30', ambient: 'wind', vignette: 0.34, camX: 0, layers: [{ img: 'bg_real_alley_dusk', par: 1 }],
      motes: { n: 4, col: '#F2F4FA', y0: 10, y1: 150 },
      props: {
        g1: { sheet: 'prop_lever', x: 120, y: 132, z: 4, frame: 2, alpha: 0.45, show: false },
        g2: { sheet: 'prop_barrier', x: 98, y: 120, z: 4, alpha: 0.4, show: false },
        g3: { sheet: 'prop_scale_mini', x: 124, y: 128, z: 4, alpha: 0.45, show: false },
        g4: { sheet: 'prop_lamp_mini', x: 132, y: 130, z: 4, alpha: 0.5, show: false },
      },
      lights: [{ x: 199, y: 40, r: 64, a: 0.18, k: 0.5, col: '#F7C77E' }, { x: 210, y: 146, r: 50, a: 0.14, k: 0.5, col: '#F2A65A' }] };
    const e = def.beats.find(b => b.end); if (e) e.trans = { type: 'fade', out: true, ms: 1200 };
  });

  D.PEAKS_ADULT = ['dir.a_meeting', 'dir.b12_morning', 'dir.b12_night', 'dir.b23_school', 'dir.b23_night', 'dir.b34_school', 'dir.b45_school'];   // 시험 #peaksa&adult
})();
