/* 4→5 현실 연출(어린이판) — 확정 대본 script/neon/ch4_kid_v2.md(real.b45.end/school/alley_mom/night) · cut.5 는 cut5_kid.js
 * 흐름: (게임 4장 동촌역) → dir.b45_end → dir.b45_school → dir.cut5 → dir.b45_alley_mom → dir.b45_night → (게임 5장 한티재 신호장)
 * 체험: 길게 눌러 전원 끄기(닿기 직전 종소리가 덮음 = 억지) / 부를 친구 고르기(누구를 불러도 둘 다 나가 버림) + 여러 번 눌러 전지 말기(몇 번이나 풀림) /
 *       길게 눌러 수첩 두 손으로 받기 / 길게 눌러 새 제목 적기 + 길게 눌러 다섯 번째 선로 열기 */
(function () {
  'use strict';
  const LIFE = () => D.LIFE || { breath() { }, exhale() { }, shiver() { }, birds() { }, tick() { }, draw() { } };
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  const ST = () => D.ST;
  // 다듬기 2b: 어깨 한 번 들썩임 — 2칸 고리 애니(hold_tube 등: 0 = 어깨 위 · 1 = 내려앉음)를 멈췄다가 한 번만 내려앉혔다 올리고 다시 멈춤(새 그림 없이 타이밍만)
  D.HEAVE = (id, o) => (S, api) => { const a = S.actors[id]; const now = () => window.PX.now; o = o || {}; a.fpsOver = 0.001; a.animT = now();
    return api.wait(o.pre || 650).then(() => { if (S.skip) return; api.sfx('sigh'); a.fpsOver = 1000 / (o.down || 450); a.animT = now() - (o.down || 450); return api.wait((o.down || 450) * 2); })
      .then(() => { a.fpsOver = 0.001; a.animT = now(); return api.wait(o.post || 500); }).then(() => { a.fpsOver = null; }); };
  D.B45 = ['dir.b45_end', 'dir.b45_school', 'dir.cut5', 'dir.b45_alley_mom', 'dir.b45_night'];
  const room = (on, warm) => {
    const r = ST().roomN();
    r.props = Object.assign({}, r.props, { monitor: on ? { sheet: 'prop_monitor', x: 272, y: 101, z: 6, anim: 'loop', fps: 4, range: [2, 4] } : { sheet: 'prop_monitor', x: 272, y: 101, z: 6, frame: 0 },
      pcTower: { sheet: 'prop_pc_tower', x: 318, y: 101, z: 6, frame: on ? 3 : 0 }, notebook: { sheet: 'prop_notebook', x: 250, y: 122, z: 7, frame: 3 },
      drawer: { sheet: 'prop_drawer', x: 327, y: 128, z: 7, frame: 0 } }); // 검수 v4: b34 와 같은 방 — 서랍장 연속
    r.lights = [{ x: 176, y: 72, r: 44, a: 0.16, k: 0.5, col: '#9EB8E8' }, { x: 287, y: 112, r: 44, a: on ? 0.38 : 0, k: 0.4, col: '#7AD8F5', clip: [214, 28, 362, 125], refl: { y: 125, h: 4, a: 0.45 } }, { x: 328, y: 124, r: 3, a: on ? 0.45 : 0, col: '#8BF2AA', dot: '#DCFFE6' }];
    if (warm) r.lights.push({ x: 254, y: 114, r: 52, a: 0.36, k: 0.5, col: '#F7C77E' }); // 책상 스탠드
    return r;
  };

  // ① real.b45.end — 깊은 밤, 모니터가 식어 감 / 체험: 길게 눌러 전원 끄기 — 닿기 직전 학교 종소리가 덮으며 하얗게
  D.scenes['dir.b45_end'] = function (ctx) {
    const T = { n1: '모니터 빛이 꺼져 가며 종소리가 크게 울려요.', n2: '눈을 깜빡이자 어느새 금요일 오후 교실이에요.', off: '길게 눌러 전원 끄기' };
    return {
      id: 'dir.b45_end', next: 'dir.b45_school', start: 'room',
      stages: { room: room(true) },
      actors: { hero: { sheet: 'hero', stage: 'room', x: 256, dir: 1, anim: 'sit_glow', z: 10 } }, // 검수 v4: 의자를 모니터 정면 쪽으로(서류함 옆면을 보지 않게)
      beats: [
        { mark: '1.cool', letterbox: true, devFrame: 1, cam: { x: 100, zoom: { lv: 2, at: { x: 272, y: 112 } } }, trans: { type: 'fade', out: false, ms: 600 } },
        { devFrame: { to: 0, ms: 700 }, cam: { zoom: { lv: 1, at: { x: 266, y: 118 } } }, sfx: 'whoosh', wait: 500 },
        { light: { i: 1, a: 0.2 }, actor: { id: 'hero', anim: 'sit_chair' }, wait: 600 },
        { actor: { id: 'hero', anim: 'reach_desk' }, hold: { label: T.off, ms: 1500, decay: 0.006, at: { x: 328, y: 112 },
          onProgress: (k, S, api) => { if (k > 0.85 && !S.vb45) { S.vb45 = 1; S.hold.k = 1; } } } },
        { sfx: 'dingdong', flash: 0.9, cam: { shake: { amp: 2, ms: 500 }, zoom: { lv: 2, at: { x: 300, y: 112 }, port: 1 } } }, // 검수 v4: 세로는 1단계(주인공이 왼쪽 끝에 반쯤 잘리지 않게)
        { tint: { col: '#FFF6E5', a: 0.85, ms: 900 }, wait: 300 },
        { say: { text: T.n1 } },
        { say: { text: T.n2 } },
        { trans: { type: 'fade', out: true, ms: 500 }, mark: 'end', end: true },
      ],
    };
  };

  // ② real.b45.school — 금요일 방과 후 교실(노을) / 체험: 부를 친구 고르기(억지) + 여러 번 눌러 전지 말기
  D.scenes['dir.b45_school'] = function (ctx) {
    const T = {
      cap: '[금요일 방과 후 · 5학년 교실]',
      tc1: '3모둠, 아직 못 끝냈니?', tc2: '월요일 아침까지 마저 해서 내. 나갈 때 문 잘 닫고 가고.',
      n1: '재민이가 말아 쥔 그림을 안고 먼저 돌아서요.', jm1: '그냥 내가 빠질게. 그게 너희 둘한테 더 편하잖아.', // 스토리 보강 B
      sy1: '나도 더는 못 하겠어. 그냥 네가 알아서 정해.', n1b: '서윤이가 전지에 남은 지우개 자국을 못 본 척 눈을 돌려요.', n2: '주인공이 입을 떼려다 목이 막혀 멈춰요.',
      ask: '누구를 부를까?', oJ: '재민아, 잠깐만!', oS: '서윤아, 같이 고치자!',
      n3: '미닫이문이 닫히고 교실이 텅 비어 버려요.', n4: '책상 위 전지 끝만 노을바람에 팔랑거려요.', rollL: '여러 번 눌러 전지 말기',
    };
    const cls = ST().cls();
    cls.props = Object.assign({}, cls.props, { map: { sheet: 'prop_roll', x: 196, y: 116, z: 7, frame: 0 } });
    cls.lights = [{ x: 330, y: 70, r: 60, a: 0.28, k: 0.5, col: '#F2A65A' }, { x: 40, y: 150, r: 30, a: 0, k: 0.5, col: '#FBE3A6', clip: [0, 140, 130, 192] }]; // v4: [1] 앞문 복도 빛(바닥에만)
    cls.props.tdoor = { sheet: 'prop_teacher_door', x: 32, y: 94, z: 3, frame: 0, show: false };
    cls.beams = [{ x0: 262, x1: 326, x0b: 200, x1b: 300, y0: 42, y1: 150, a: 0.26, dust: 16 }];
    return {
      id: 'dir.b45_school', next: 'dir.cut5', start: 'cls', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { cls },
      actors: {
        hero: { sheet: 'hero_in', stage: 'cls', x: 220, dir: 1, anim: 'fidget', z: 10 },
        jaemin: { sheet: 'jaemin', stage: 'cls', x: 174, dir: 1, anim: 'arms_cross', z: 9 },
        seoyun: { sheet: 'seoyun', stage: 'cls', x: 262, dir: -1, anim: 'idle', z: 9 },
      },
      beats: [
        // 검수 v4: 화자 '담임 선생님'이 화면에 있게 — 앞문이 반쯤 열린 틈의 역광 실루엣 + 복도 빛 웅덩이, 아이 셋이 문 쪽을 봄 → 말이 끝나면 문이 닫히고 원래 구도로
        { mark: '1.teacher', letterbox: true, caption: T.cap, tint: { col: '#C9666C', a: 0.16 }, cam: { x: 0, zoom: 0 }, trans: { type: 'fade', out: false, ms: 700 },
          prop: [{ id: 'doorA', show: false }, { id: 'tdoor', show: true, frame: 0 }], light: { i: 1, a: 0.3 }, actor: [{ id: 'hero', face: -1 }, { id: 'jaemin', face: -1 }, { id: 'seoyun', face: -1 }], call: S => { if (!D.view().L) S.cam.x = 20; } }, // 세로: 문과 재민이 둘 다 온전히
        { prop: { id: 'tdoor', play: 'loop', fps: 3 }, say: { who: 'teacher', name: '담임 선생님', text: T.tc1 } },
        { say: { who: 'teacher', name: '담임 선생님', text: T.tc2 } },
        { prop: [{ id: 'tdoor', show: false }, { id: 'doorA', show: true, frame: 0 }], light: { i: 1, a: 0 }, sfx: 'slide_door', wait: 300 },
        { actor: [{ id: 'jaemin', face: 1 }, { id: 'seoyun', face: -1 }, { id: 'hero', face: 1 }], cam: { zoom: { lv: 1, at: { x: 220, y: 120 } } }, wait: 250 },
        // 스토리 보강 B: 그림을 가방에 쑤셔 넣으려다 끝내 못 구기고 조심스레 말아 듦 → 날 선 한마디 → 먼저 돌아섬
        { actor: { id: 'jaemin', anim: 'grip' }, sfx: 'rustle', wait: 650 }, { actor: { id: 'jaemin', anim: 'hold_drawing' }, sfx: 'cloth', wait: 400 },
        { wait: 300 }, { actor: { id: 'hero', face: -1 }, wait: 160 }, // 다듬기 2b: 시선이 반 박자 늦게 재민 쪽으로
        { emote: { who: 'jaemin', icon: 'cloud', ms: 2400 }, say: { who: 'jaemin', text: T.jm1 } },
        { actor: { id: 'jaemin', face: -1, anim: 'hold_drawing' }, sfx: 'scuff', say: { text: T.n1 } },
        // 서윤이가 큰 전지를 두 손으로 쓱 밀어 주인공 앞으로
        { actor: [{ id: 'seoyun', anim: 'point' }, { id: 'hero', face: 1 }], sfx: 'rustle', call: (S, api) => { const m = S.props.map; const x0 = m.x; return api.tween(500, k => { m.x = Math.round(x0 - 12 * k); }); } },
        { call: D.INS.show('grid', { k: 0.35, insTxt: '' }), sfx: 'glint', wait: 900 }, { call: D.INS.hide(), actor: { id: 'seoyun', anim: 'grip' }, wait: 300 }, // 전지 구석: 칸을 넓혀 그었다 지운 흐릿한 자국(서윤의 목요일) · 가방 끈 쥔 손목이 떨림
        { emote: { who: 'seoyun', icon: 'sigh', ms: 1500 }, actor: { id: 'seoyun', anim: 'sulk' }, say: { who: 'seoyun', text: T.sy1 } },
        { actor: { id: 'seoyun', anim: 'look_away' }, say: { text: T.n1b } },
        { actor: { id: 'hero', anim: 'hesitate' }, say: { text: T.n2 } },
        // 다듬기 2b: 결정 직전 = 2배 + 가장자리 어둡게 + 두근 → 고른 뒤 풀림
        { mark: '2.call', emote: { who: 'hero', icon: 'tangle', ms: 2000 }, cam: { zoom: { lv: 2, at: { x: 218, y: 120 }, port: 1 }, dark: 0.42, darkR: 0.6, darkMs: 500 }, sfx: 'heart', wait: 600 },
        { choice: { id: 'b45_call', prompt: T.ask, items: [{ label: T.oJ, value: 'jaemin' }, { label: T.oS, value: 'seoyun' }] } },
        { cam: { dark: 0, darkMs: 250, zoom: { lv: 1, at: { x: 220, y: 120 } } } },
        { branch: 'b45_call', cases: {
          jaemin: [{ actor: { id: 'hero', face: -1, anim: 'call' }, wait: 300 }],
          seoyun: [{ actor: { id: 'hero', face: 1, anim: 'call' }, wait: 300 }],
        } },
        // 어느 쪽을 불러도 둘 다 이미 가방을 메고 복도로
        { actor: [{ id: 'seoyun', walk: { to: 410, speed: 0.6, nowait: true } }, { id: 'jaemin', walk: { to: 420, speed: 0.6, nowait: true } }], cam: { pan: { to: 160, ms: 1800, nowait: true } } },
        { until: S => S.actors.jaemin.x > 400 && S.actors.seoyun.x > 400 },
        { actor: [{ id: 'jaemin', show: false }, { id: 'seoyun', show: false }], sfx: 'slide_door', prop: { id: 'doorB', play: 'once', fps: 10 } },
        { sfx: 'thump', cam: { shake: { amp: 1, ms: 200 } }, actor: { id: 'hero', face: 1, anim: 'hands_behind' }, wait: 900 }, // 다듬기 2b: 문이 닫힌 뒤 빈 정적 0.9초
        { mark: '3.alone', cam: { pan: { to: 40, ms: 1200 } }, say: { text: T.n3 } },
        { prop: { id: 'map', play: 'loop', fps: 4, range: [0, 2] }, sfx: 'paper_flap', say: { text: T.n4 } },
        { prop: { id: 'map', frame: 0 }, cam: { zoom: { lv: 2, at: { x: 210, y: 122 } } }, actor: { id: 'hero', anim: 'roll' } },
        { mash: { label: T.rollL, n: 6, at: { x: 206, y: 112 }, onHit: (i, S, api) => { const m = S.props.map; const seq = [1, 2, 0, 2, 3, 4]; m.frame = seq[i - 1]; m.anim = null; api.sfx(seq[i - 1] === 0 ? 'paper_flap' : 'rustle'); if (seq[i - 1] === 0) S.cam.shake = 1, S.cam.shakeDecay = 0.06; } } },
        { prop: { id: 'map', show: false }, actor: { id: 'hero', anim: 'hold_tube' }, emote: { who: 'hero', icon: 'cloud', ms: 3600 }, sfx: 'thump', call: D.HEAVE('hero') }, // 다듬기 2b: 품에 안고 굳었다가 어깨가 한 번 들썩임
        { cam: { zoom: { lv: 1, at: { x: 230, y: 120 } } }, actor: { id: 'hero', walk: { to: 400, anim: 'walk_tube', speed: 0.35, nowait: true } }, wait: 2200 },
        { trans: { type: 'fade', out: true, ms: 1000 }, mark: 'end', end: true },
      ],
    };
  };

  // ③ real.b45.alley_mom — 호박빛 가로등 아래 골목(cut.5 에서 이어짐) / 체험: 길게 눌러 수첩 두 손으로 받기
  D.scenes['dir.b45_alley_mom'] = function (ctx) {
    const nick = nickOf(ctx); const fromCut = ctx && ctx.vars && ctx.vars.c5;
    const T = {
      m1: fromCut ? '한참 찾았잖아.' : nick + ', 여기 있었구나. 한참 찾았잖아.', n1: '주인공이 고개를 들자 눈밭은 없고 보도블록뿐이에요.',
      n2: '엄마가 말없이 보도블록 턱에 나란히 앉아요.', n3: '엄마 손이 주인공의 찬 손등을 가만히 덮어요.',
      m2: '엄마도 요 며칠 마음이 자꾸 흔들렸어.', m3: '이랬다저랬다 해서 너도 많이 헷갈렸지. 미안해.',
      m4: '회사 일에 쫓겨서 마음이 급했나 봐.', h1: '…엄마도 어제 전화할 때 헷갈린다 그랬잖아요.',
      n4: '엄마가 전지 통 한쪽을 같이 들며 일어서요.', m5: '집에 가서 따뜻한 국부터 먹자.', take: '길게 눌러 두 손으로 받기',
    };
    return {
      id: 'dir.b45_alley_mom', next: 'dir.b45_night', start: 'alley', tick: (S, api) => LIFE().tick(S, api), fxMid: (c, S, H) => LIFE().draw(c, S, H), // 다듬기 2: 입김
      stages: { alley: {
        w: 400, floor: 150, bgColor: '#151A30', ambient: 'wind', vignette: 0.3, camX: 40,
        layers: [{ img: 'bg_real_alley_dusk', par: 1 }],
        props: { curb: { sheet: 'prop_curb', x: 170, y: 145, z: 8 }, notebook: { sheet: 'prop_notebook', x: 218, y: 147, z: 12, frame: 0 } },
        lights: [{ x: 199, y: 40, r: 64, a: 0.32, k: 0.5, col: '#F7C77E' }, { x: 210, y: 146, r: 50, a: 0.28, k: 0.5, col: '#F2A65A' }],
      } },
      actors: {
        hero: { sheet: 'hero', stage: 'alley', x: 200, dir: 1, anim: 'curl', z: 10 },
        mom: { sheet: 'mom', stage: 'alley', x: fromCut ? 266 : 330, dir: -1, anim: 'walk_bag', z: 9 }, // 다듬기 2: cut.5 끝 자리(266)에서 이어 다가옴
      },
      beats: [
        { mark: '1.found', letterbox: true, cam: { x: 40, zoom: { lv: 1, at: { x: 250, y: 126 } } }, trans: { type: 'iris', out: false, ms: 900, x: 210, y: 136 },
          actor: { id: 'mom', walk: { to: 236, anim: 'walk_bag', speed: 0.8, then: 'stand' } }, call: S => { LIFE().breath(S, 'hero', { every: 1300, var: 300 }); LIFE().breath(S, 'mom', { every: 2500, var: 400 }); } },
        { say: { who: 'mom', text: T.m1 } },
        { actor: { id: 'hero', play: 'curl_look', then: 'curl_side' }, say: { text: T.n1 } },
        { mark: '2.sit', actor: { id: 'mom', x: 234, anim: 'sit_curb', face: -1 }, sfx: 'rustle', cam: { zoom: { lv: 2, at: { x: 212, y: 132 } } }, say: { text: T.n2 } },
        { actor: { id: 'mom', anim: 'curb_hand' }, call: S => { LIFE().exhale(S, 'hero'); LIFE().breath(S, 'hero', { every: 2100, var: 400 }); }, say: { text: T.n3 } }, // 손이 덮이자 숨이 길게 풀림
        { actor: { id: 'mom', anim: 'sit_curb' }, emote: { who: 'mom', icon: 'sigh', ms: 1600 }, wait: 1200 },
        { say: { who: 'mom', text: T.m2, talk: 'curb_talk', after: 'sit_curb' } },
        { say: { who: 'mom', text: T.m3, talk: 'curb_talk', after: 'sit_curb' } },
        { say: { who: 'mom', text: T.m4, talk: 'curb_talk', after: 'sit_curb' } },
        { actor: { id: 'hero', anim: 'curl_side', face: 1 }, say: { who: 'hero', text: T.h1 } },
        { mark: '3.book', actor: { id: 'mom', play: 'curb_offer' }, prop: { id: 'notebook', show: false }, emote: { who: 'mom', icon: 'sparkle', ms: 1000 } },
        { hold: { label: T.take, ms: 1400, decay: 0.008, at: { actor: 'hero' }, onProgress: (k, S, api) => { const h = S.actors.hero; if (k > 0.5 && h.anim !== 'curl_book') api.anim(h, 'curl_book'); } } },
        { actor: [{ id: 'hero', anim: 'curl_book' }, { id: 'mom', anim: 'sit_curb' }], sfx: 'rustle', call: S => { LIFE().exhale(S, 'hero'); LIFE().breath(S, 'hero', { every: 2600, var: 400 }); }, wait: 900 },
        { actor: [{ id: 'hero', x: 200, anim: 'hold_tube' }, { id: 'mom', x: 230, anim: 'stand' }], sfx: 'scuff', say: { text: T.n4 } },
        { say: { who: 'mom', text: T.m5 } },
        { cam: { zoom: { lv: 1, at: { x: 160, y: 126 } } }, actor: [{ id: 'hero', walk: { to: 40, anim: 'walk_tube', speed: 0.35, nowait: true } }, { id: 'mom', walk: { to: 62, anim: 'walk', speed: 0.35, nowait: true } }], wait: 3200 },
        { trans: { type: 'fade', out: true, ms: 1200 }, mark: 'end', end: true },
      ],
    };
  };

  // ④ real.b45.night — 금요일 밤 책상 스탠드 / 체험: 길게 눌러 「돌아보기 수첩」 적기 + 길게 눌러 다섯 번째 선로 열기
  D.scenes['dir.b45_night'] = function (ctx) {
    const T = {
      n1: '주인공이 수첩 첫 장의 흐릿한 글자를 봐요.', n2: '이번엔 지우개 대신 새 연필을 꼭 쥐어요.', write: '길게 눌러 새 제목 적기',
      h1: '도망치려고 켜는 거 아니야, 오늘은.', h2: '마지막 선로 끝은 내 눈으로 직접 볼래.', on: '길게 눌러 다섯 번째 선로 열기',
    };
    return {
      id: 'dir.b45_night', next: 'game:ch5', start: 'room',
      stages: { room: (() => { const r = room(false, true); r.lights[3].a = 0; return r; })() },
      actors: { hero: { sheet: 'hero', stage: 'room', x: 238, dir: 1, anim: 'sit_chair', z: 10 } },
      beats: [
        // 다듬기 2b: 어둠 속 딸깍 → 스탠드가 깜빡이며 켜짐(장면 단 스탠드 a:0 에서 시작)
        { mark: '1.title', letterbox: true, cam: { x: 60, zoom: { lv: 2, at: { x: 250, y: 120 } } }, trans: { type: 'fade', out: false, ms: 800 } },
        { wait: 250 }, { sfx: 'clack', light: { i: 3, a: 0.36, flicker: 520 }, wait: 700 },
        { actor: { id: 'hero', anim: 'sit_desk' }, say: { text: T.n1 } },
        { say: { text: T.n2 } },
        { sfx: 'inhale', wait: 400 },
        // 연필 소리 = 누르는 만큼: 진행이 0.14 오를 때마다 사각 한 번(떼면 멎음)
        { hold: { label: T.write, ms: 1600, decay: 0.006, at: { x: 252, y: 116 }, onProgress: (k, S, api) => { const h = S.actors.hero; if (k > 0.05 && h.anim !== 'write') api.anim(h, 'write'); const q = Math.floor(k / 0.14); if (q > (S.vw || 0)) { S.vw = q; api.sfx('pencil'); } } } },
        { actor: { id: 'hero', anim: 'sit_chair' }, wait: 350 }, { sfx: 'case_open', wait: 400 },
        { emote: { who: 'hero', icon: 'sparkle', ms: 1400 }, cam: { zoom: { lv: 1, at: { x: 272, y: 112 } } }, wait: 1000 },
        { say: { who: 'hero', text: T.h1 } },
        { say: { who: 'hero', text: T.h2 } },
        { actor: { id: 'hero', anim: 'reach_desk' }, hold: { label: T.on, ms: 1500, decay: 0.008, at: { x: 328, y: 112 } } },
        { sfx: 'cd_click', prop: [{ id: 'pcTower', frame: 3 }], light: [{ i: 2, a: 0.45 }], wait: 300 },
        { sfx: 'pc_boot', prop: { id: 'monitor', play: 'loop', fps: 4, range: [2, 4] }, light: { i: 1, a: 0.42 }, actor: { id: 'hero', anim: 'sit_glow' }, wait: 600 },
        { cam: { zoom: { lv: 2, at: { x: 287, y: 112 } } }, tint: { col: '#C8B4F0', a: 0.18, ms: 1200 }, sfx: 'rumble', devFrame: { to: 1, ms: 1400 }, wait: 1400 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };
  // 다듬기 2b: 살아 있는 배우(눈 깜빡임 · 멈춘 자세 숨쉬기) — 골목(alley_mom)은 담당 2 몫이라 제외
  ['dir.b45_end', 'dir.b45_school', 'dir.b45_night'].forEach(id => { const f = D.scenes[id]; D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
})();
