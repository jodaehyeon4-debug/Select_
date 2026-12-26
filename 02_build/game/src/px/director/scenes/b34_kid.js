/* 3→4 현실 연출(어린이판) + cut.4 — 확정 대본 script/neon/ch3_kid_v2.md(real.b34.seal/school/kitchen/unseal) · 바이블 14.4 cut.4
 * 흐름: (게임 3장 저울리역) → dir.b34_seal → dir.b34_school → dir.b34_kitchen → dir.b34_unseal → dir.cut4 → (게임 4장 동촌역)
 * 체험: 길게 눌러 CD 를 양말 밑에 밀어 넣기 / "누구에게 먼저 말할까?"(누구를 골라도 둘 다 돌아섬) + 연타해서 수첩 문지르기 /
 *       길게 눌러 문틈에 귀 기울이기 / 길게 눌러 양말 밑 CD 꺼내기 / (cut.4) 길게 눌러 불씨 켜기
 * 대사는 대본 글자 그대로(속마음 줄은 생각 풍선으로 — '(속)' 표시는 풍선 모양이 대신함). */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;
  const LIFE = () => D.LIFE || { breath() { }, exhale() { }, shiver() { }, birds() { }, tick() { }, draw() { } };
  const lifeTick = (S, api) => LIFE().tick(S, api);
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ST = () => D.ST; // ch1_kid.js 공용 단(재생할 때 읽음)
  const roomOff = () => { const r = ST().roomN(); r.props = Object.assign({}, r.props, { monitor: { sheet: 'prop_monitor', x: 272, y: 101, z: 6, frame: 0 }, pcTower: { sheet: 'prop_pc_tower', x: 318, y: 101, z: 6, frame: 0 }, drawer: { sheet: 'prop_drawer', x: 327, y: 128, z: 7, frame: 0 }, coin: { sheet: 'prop_coin', x: 304, y: 121, z: 8, anim: 'loop', fps: 2 }, notebook: { sheet: 'prop_notebook', x: 250, y: 122, z: 7, frame: 3 } });
    r.lights = [{ x: 176, y: 72, r: 44, a: 0.16, k: 0.5, col: '#9EB8E8' }, { x: 287, y: 112, r: 44, a: 0, k: 0.4, col: '#7AD8F5', clip: [214, 28, 362, 125], refl: { y: 125, h: 4, a: 0.45 } }, { x: 328, y: 124, r: 3, a: 0, col: '#8BF2AA', dot: '#DCFFE6' }]; return r; };
  const roomOn = () => { const r = roomOff(); r.props.monitor = { sheet: 'prop_monitor', x: 272, y: 101, z: 6, anim: 'loop', fps: 4, range: [2, 4] }; r.props.pcTower.frame = 3; r.lights[1].a = 0.42; r.lights[2].a = 0.45; return r; };

  // ① real.b34.seal — 수요일 밤: 모니터를 꺼 버리고 CD 를 양말 밑에 숨김 / 체험: 길게 눌러 밀어 넣기
  D.scenes['dir.b34_seal'] = function (ctx) {
    const T = { h1: '이 게임 때문에 다 꼬이는 거야.', n1: '컴퓨터 전원을 꾹 눌러 모니터를 꺼 버려요.', n2: '서랍을 쾅 닫고 이불을 머리끝까지 덮어요.', h2: '안 하면 돼. 내일부턴 진짜 안 켤 거야.', hide: '길게 눌러 양말 밑에 밀어 넣기' };
    return {
      id: 'dir.b34_seal', next: 'dir.b34_school', start: 'room', tick: lifeTick, // 다듬기 2b: 이불 속 숨(불규칙 박자)
      stages: { room: roomOn(), bed: ST().bed() },
      actors: { hero: { sheet: 'hero', stage: 'room', x: 238, dir: 1, anim: 'sit_glow', z: 10 } },
      beats: [
        { mark: '1.glare', letterbox: true, devFrame: 1, cam: { x: 100, zoom: { lv: 2, at: { x: 272, y: 112 } } }, trans: { type: 'fade', out: false, ms: 600 } },
        { devFrame: { to: 0, ms: 600 }, cam: { zoom: { lv: 1, at: { x: 262, y: 118 } } }, wait: 400 },
        { actor: { id: 'hero', anim: 'glare' }, sfx: 'scuff', cam: { shake: { amp: 1, ms: 200 } }, emote: { who: 'hero', icon: 'cloud', ms: 2600 }, wait: 300 },
        { say: { who: 'hero', text: T.h1 } },
        { actor: { id: 'hero', walk: { to: 304, anim: 'walk_home', speed: 0.7, then: 'reach_home' } } },
        { actor: { id: 'hero', play: 'reach_home' }, sfx: 'thump', prop: [{ id: 'monitor', frame: 0 }, { id: 'pcTower', frame: 0 }], light: [{ i: 1, a: 0 }, { i: 2, a: 0 }], say: { text: T.n1 } },
        // 꺼내기 단추 → 위잉 → 은빛 CD
        { mark: '2.hide', sfx: 'tray_open', actor: { id: 'hero', anim: 'glare' }, wait: 700 },
        { sfx: 'case_open', actor: { id: 'hero', walk: { to: 318, anim: 'walk_home', speed: 0.5, then: 'kneel' } } },
        { actor: { id: 'hero', anim: 'kneel' }, prop: { id: 'drawer', frame: 1 }, sfx: 'slide_door', cam: { zoom: { lv: 2, at: { x: 326, y: 128 } } }, wait: 300 },
        { hold: { label: T.hide, ms: 1400, decay: 0.01, at: { x: 338, y: 128 }, onProgress: (k, S, api) => { const h = S.actors.hero; if (k > 0.05 && h.anim !== 'kneel_push') api.anim(h, 'kneel_push'); if (k > 0.6 && !S.v34) { S.v34 = 1; api.sfx('rustle'); } } } },
        { prop: { id: 'drawer', frame: 0 }, actor: { id: 'hero', anim: 'kneel' }, sfx: 'thump', cam: { shake: { amp: 2, ms: 300 }, punch: { lv: 1, ms: 200, at: { x: 326, y: 128 } } }, wait: 300 },
        { emote: { who: 'hero', icon: 'sigh', ms: 1400 }, wait: 900 },
        { say: { text: T.n2 } },
        { trans: { type: 'fade', out: true, ms: 600 } },
        { mark: '3.bed', stage: 'bed', actor: { id: 'hero', stage: 'bed', x: 123, y: 140, face: 1, anim: 'bed_cover' }, cam: { x: 0, zoom: { lv: 1, at: { x: 150, y: 132 } } }, sfx: 'rustle' },
        // 다듬기 2b: 막 뛰어든 이불 — 가쁜 숨으로 들썩이다(불규칙 박자), 다짐 뒤 숨을 한 번 몰아쉬고 느려짐 → 정적
        { trans: { type: 'fade', out: false, ms: 700 }, call: S => LIFE().shiver(S, 'hero', 2.6) },
        { wait: 500 },
        { say: { who: 'hero', text: T.h2 } },
        { sfx: 'rustle', call: S => LIFE().shiver(S, 'hero', 0.55), wait: 400 },
        { sfx: 'sigh', wait: 1100 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ② real.b34.school — 목요일 교실: 두 친구가 각자 돌아섬 / 체험: 누구에게 먼저 말할까?(억지) + 연타해서 수첩 문지르기
  D.scenes['dir.b34_school'] = function (ctx) {
    const T = {
      cap: '[목요일 · 5학년 교실]',
      n1: '서윤이가 굴러가는 연필을 줍지도 않고 입술을 깨물어요.', sy1: '약속이랑 다르잖아… 그냥 내 몫만 따로 낼까?', // 스토리 보강 B
      jm1: '그래, 그럼 나도 내 그림 뺄게.', n2: '재민이가 의자를 드르륵 밀고 창밖으로 등을 돌려요.',
      ask: '누구에게 먼저 말할까?', oJ: '재민이에게 먼저 말한다', oS: '서윤이에게 먼저 말한다',
      h1: '아니, 잠깐만… 나 어제 자르려던 게 아니라…', n3: '대답 없이 필통 지퍼 닫는 소리만 드르륵 울려요.',
      n4: '하루 종일 모둠 책상에서 아무도 말을 안 해요.', n5: '쉬는 시간, 주인공이 창가 책상 밑에 수첩을 펴요.',
      t1: '어제 바로 말했더라면… 아니, 그래도 똑같았을까…', t2: '게임도 숨겼는데 왜 하나도 안 풀리는 거야…', rub: '연타해서 지우개로 문지르기',
    };
    const cls = ST().cls(); cls.props.notebook = { sheet: 'prop_notebook', x: 120, y: 127, z: 11, frame: 0, show: false };
    cls.layers = [{ img: 'bg_cls_sky_day', par: 0.15 }, { img: 'bg_cls_room', par: 1 }, { img: 'bg_cls_fg', par: 1.25, front: true }]; // 검수: 목요일 흐린 오후(쉬는 시간) — 노을 하늘 대신
    cls.props.scissors.x = 352; // 검수: 가위가 서윤 머리 뒤에 겹치지 않게
    Object.assign(cls.props, { med: { sheet: 'prop_medbag', x: 276, y: 121, z: 8 }, phone: { sheet: 'prop_phone_down', x: 150, y: 124, z: 8 }, crum: { sheet: 'prop_crumple', x: 136, y: 122, z: 8 } }); // 스토리 보강: 약 봉투·엎어진 휴대폰·구겨진 예비 도화지
    cls.lights.forEach(L => { L.a = 0.14; L.col = '#E2E7EE'; }); cls.beams.forEach(b => { b.a = 0.08; }); cls.vignette = 0.16;
    return {
      id: 'dir.b34_school', next: 'dir.b34_kitchen', start: 'cls', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { cls },
      actors: {
        hero: { sheet: 'hero_in', stage: 'cls', x: 212, dir: 1, anim: 'hesitate', z: 10 },
        seoyun: { sheet: 'seoyun', stage: 'cls', x: 262, dir: -1, anim: 'idle', z: 9 },
        jaemin: { sheet: 'jaemin_b', stage: 'cls', x: 168, dir: -1, anim: 'arms_cross', z: 9 },
      },
      beats: [
        { mark: '1.split', letterbox: true, caption: T.cap, cam: { x: 50, zoom: { lv: 1, at: { x: 214, y: 112 } } }, tint: { col: '#3A3858', a: 0.1 }, trans: { type: 'fade', out: false, ms: 700 } },
        // 스토리 보강 B: 약 봉투를 손바닥으로 꾹 눌러 숨김 → 쥐고 있던 연필이 탁 떨어져 구름 → 줍지도 않음
        { actor: { id: 'seoyun', anim: 'grip' }, sfx: 'rustle', call: S => D.api.tween(300, k => { S.props.med.y = Math.round(121 + 4 * k); }), wait: 200 },
        { prop: { id: 'med', show: false }, sfx: 'clink', burst: { kind: 'crumb', x: 254, y: 123, n: 2 }, emote: { who: 'seoyun', icon: 'sweat', ms: 800 }, wait: 500 },
        { actor: { id: 'seoyun', anim: 'look_away' }, say: { text: T.n1 } },
        // 다듬기 2b: 시선이 말하는 쪽을 반 박자 늦게 따라감 — 서윤(오른쪽) → 정적 → 재민(왼쪽) → 등 돌린 뒤 발밑
        { sfx: 'clack', actor: { id: 'seoyun', anim: 'sulk' }, cam: { shake: { amp: 1, ms: 150 } }, say: { who: 'seoyun', text: T.sy1 } },
        { actor: { id: 'hero', face: 1, anim: 'fidget' }, wait: 420 },
        { actor: { id: 'jaemin', face: 1, anim: 'sulk' }, wait: 260 },
        { actor: [{ id: 'hero', face: -1 }, { id: 'jaemin', anim: 'look_away' }], say: { who: 'jaemin', text: T.jm1 } }, // 눈을 끝내 못 마주침
        { actor: { id: 'jaemin', face: -1, anim: 'arms_cross' }, sfx: 'scuff', say: { text: T.n2 } },
        { actor: { id: 'hero', anim: 'look_down' }, wait: 500 },
        // 결정 직전 = 2배 + 가장자리 어둡게 + 두근(시간이 멈춤) → 고른 뒤 풀림
        { mark: '2.choice', cam: { zoom: { lv: 2, at: { x: 214, y: 120 } }, dark: 0.42, darkR: 0.6, darkMs: 500 }, sfx: 'heart', actor: { id: 'hero', anim: 'hesitate' }, emote: { who: 'hero', icon: 'tangle', ms: 2600 }, wait: 700 },
        { choice: { id: 'b34_talk', prompt: T.ask, items: [{ label: T.oJ, value: 'jaemin' }, { label: T.oS, value: 'seoyun' }] } },
        { cam: { dark: 0, darkMs: 300, zoom: { lv: 1, at: { x: 214, y: 112 } } }, sfx: 'inhale' },
        { branch: 'b34_talk', cases: {
          jaemin: [{ actor: { id: 'hero', face: -1, walk: { to: 196, speed: 0.4, then: 'call' } } }, { actor: [{ id: 'jaemin', walk: { to: 140, speed: 0.5, keepDir: false, then: 'arms_cross' } }], wait: 200 }, { actor: { id: 'seoyun', face: 1, anim: 'sulk' }, wait: 400 }],
          seoyun: [{ actor: { id: 'hero', face: 1, walk: { to: 230, speed: 0.4, then: 'call' } } }, { actor: [{ id: 'seoyun', face: 1, walk: { to: 300, speed: 0.5, then: 'sulk' } }], wait: 200 }, { actor: { id: 'jaemin', face: -1, anim: 'sulk' }, wait: 400 }],
        } },
        { actor: { id: 'hero', anim: 'call' }, say: { who: 'hero', text: T.h1, talk: 'call', after: 'hands_behind' } },
        { wait: 650 }, // 다듬기 2b: 대답 대신 빈 정적 — 침묵이 대답
        { sfx: 'zip', actor: { id: 'seoyun', play: 'pack_pencil', then: 'sulk' }, say: { text: T.n3 } },
        { mark: '3.rub', trans: { type: 'fade', out: true, ms: 600 } },
        { actor: [{ id: 'hero', x: 147, face: -1, anim: 'sit_desk' }, { id: 'seoyun', show: false }, { id: 'jaemin', show: false }], cam: { x: 0, zoom: { lv: 2, at: { x: 134, y: 120 } } }, prop: { id: 'notebook', show: true } },
        { trans: { type: 'fade', out: false, ms: 600 }, say: { text: T.n4 } },
        { say: { text: T.n5 } },
        { actor: { id: 'hero', anim: 'erase' }, mash: { label: T.rub, n: 6, at: { x: 124, y: 124 }, onHit: (i, S, api) => { api.sfx('erase'); api.burst('crumb', 125, 126, 4); } } },
        { actor: { id: 'hero', anim: 'brush_crumbs' }, emote: { who: 'hero', icon: 'cloud', ms: 2000 }, say: { who: 'hero', think: true, text: T.t1 } },
        { actor: { id: 'hero', anim: 'sit_desk' }, say: { who: 'hero', think: true, text: T.t2 } },
        { wait: 700 }, // 다듬기 2b: 생각 뒤 빈 정적(앉은 채) — 바로 닫지 않음
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ③ real.b34.kitchen — 목요일 저녁 부엌 문틈 / 체험: 길게 눌러 귀 기울이기
  D.scenes['dir.b34_kitchen'] = function (ctx) {
    const T = {
      n1: '저녁 늦게 목이 말라 물컵을 들고 나와요.', n2: '반쯤 열린 부엌 문틈으로 엄마 목소리가 새어 나와요.',
      m1: '나도 이쪽 말 들으면 저쪽이 걸리고…', m2: '아까 애한테 괜히 화냈나 봐. 자꾸 마음에 걸리네.',
      n3: '주인공이 빈 물컵을 두 손으로 꼭 쥐어요.', n4: '소리 안 나게 발끝을 들어 방으로 돌아와요.', ear: '길게 눌러 귀 기울이기',
    };
    return {
      id: 'dir.b34_kitchen', next: 'dir.b34_unseal', start: 'hall',
      stages: {
        hall: { w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.35, bgColor: '#141626', layers: [{ img: 'bg_hall_kitchen', par: 1 }],
          scale: { '부엌 문(54 = 어른×1.5)': [96, 150, 54, 1] },
          lights: [{ x: 228, y: 104, r: 40, a: 0.3, k: 0.5, col: '#F7C77E' }, { x: 216, y: 160, r: 30, a: 0.2, col: '#D9944E' }] },
        room: roomOff(),
      },
      actors: {
        hero: { sheet: 'hero', stage: 'hall', x: 30, dir: 1, anim: 'walk_cup', z: 10 },
        mom: { sheet: 'mom', stage: 'hall', x: 225, dir: -1, anim: 'sit_phone', z: 6 },
      },
      beats: [
        { mark: '1.hall', letterbox: true, cam: { x: 0 }, trans: { type: 'fade', out: false, ms: 700 }, actor: { id: 'hero', walk: { to: 180, anim: 'walk_cup', speed: 0.55, then: 'stand_cup', nowait: true } }, par: true },
        { say: { text: T.n1 } },
        { until: S => !S.actors.hero.walk, say: { text: T.n2 } },
        { actor: { id: 'hero', anim: 'stand_cup' }, emote: { who: 'hero', icon: 'exclaim', ms: 800 }, wait: 300 },
        // 다듬기 2b: 귀 기울이는 만큼 가장자리가 어두워짐(비네트 디더) — 문틈 빛과 엄마 목소리에만 집중
        { mark: '2.ear', hold: { label: T.ear, ms: 1500, decay: 0.008, at: { x: 228, y: 104 }, onProgress: (k, S, api) => { const h = S.actors.hero; if (k > 0.05 && h.anim !== 'listen_cup') api.anim(h, 'listen_cup'); S.cam.zoom = k > 0.5 ? 2 : k > 0.15 ? 1 : 0; S.cam.zoomAt = { x: 212, y: 116 }; S.cam.dark = 0.5 * k; S.cam.darkR = 0.7; } } },
        { cam: { zoom: { lv: 2, at: { x: 214, y: 116 } }, dark: 0.42, darkR: 0.7, darkMs: 200 }, sfx: 'sigh', emote: { who: 'mom', icon: 'sigh', ms: 1600 }, wait: 900 },
        { say: { who: 'mom', text: T.m1, talk: 'sit_talk', after: 'sit_phone' } },
        { say: { who: 'mom', text: T.m2, talk: 'sit_talk', after: 'sit_phone' } },
        // 엿들은 뒤 0.4초 굳음(반응 지연) + 두근 → 컵을 꼭 쥠 → 가장자리 풀림
        { actor: { id: 'hero', anim: 'grip_cup' }, sfx: 'heart', wait: 420 },
        { mark: '3.back', cam: { dark: 0, darkMs: 600, zoom: { lv: 1, at: { x: 180, y: 120 } } }, say: { text: T.n3 } },
        { wait: 400 },
        { actor: { id: 'hero', face: -1, walk: { to: 20, anim: 'tiptoe_cup', speed: 0.35, nowait: true } }, say: { text: T.n4 } },
        { until: S => !S.actors.hero.walk || S.actors.hero.x < 60 },
        { trans: { type: 'fade', out: true, ms: 600 } },
        { stage: 'room', actor: { id: 'hero', stage: 'room', x: 120, face: -1, anim: 'stand_cup' }, cam: { x: 0, zoom: { lv: 1, at: { x: 110, y: 120 } } }, sfx: 'slide_door' },
        { trans: { type: 'fade', out: false, ms: 600 }, emote: { who: 'hero', icon: 'cloud', ms: 2400 } },
        { wait: 900 },
        { emoteOff: 'hero', wait: 500 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ④ real.b34.unseal — 목요일 밤: 양말 밑 CD 를 다시 꺼내 본체에 / 체험: 길게 눌러 CD 꺼내기
  D.scenes['dir.b34_unseal'] = function (ctx) {
    const T = { n1: '엄마 한숨이랑 지우개 소리가 자꾸 귀에 맴돌아요.', t1: '게임 때문이 아니었어… 엄마도 헷갈리는데…', n2: '양말 밑에 숨겨 둔 은빛 CD를 다시 꺼내요.', n3: '본체에 딸깍 밀어 넣자 디스크가 돌기 시작해요.', take: '길게 눌러 양말 밑 CD 꺼내기' };
    return {
      id: 'dir.b34_unseal', next: 'dir.cut4', start: 'bed',
      stages: { bed: ST().bed(), room: roomOff() },
      actors: { hero: { sheet: 'hero', stage: 'bed', x: 123, y: 140, dir: 1, anim: 'bed_wide', z: 10 } },
      beats: [
        { mark: '1.toss', letterbox: true, cam: { x: 0, zoom: { lv: 1, at: { x: 150, y: 132 } } }, trans: { type: 'fade', out: false, ms: 800 } },
        { actor: { id: 'hero', play: 'bed_toss', then: 'bed_wide' }, sfx: 'rustle', say: { text: T.n1 } },
        { emote: { who: 'hero', icon: 'dots', ms: 1400 }, say: { who: 'hero', think: true, text: T.t1 } },
        { wait: 500 }, { sfx: 'inhale', wait: 450 }, // 다듬기 2b: 깨달음 뒤 정적 → 숨 들이쉼(마음먹음) → 일어남
        { actor: { id: 'hero', play: 'bed_situp' }, sfx: 'rustle', wait: 400 },
        { trans: { type: 'fade', out: true, ms: 600 } },
        { mark: '2.take', stage: 'room', actor: { id: 'hero', stage: 'room', x: 150, y: null, face: 1, anim: 'tiptoe' }, cam: { x: 60, zoom: 0 } },
        { trans: { type: 'fade', out: false, ms: 600 }, actor: { id: 'hero', walk: { to: 318, anim: 'tiptoe', speed: 0.45, then: 'kneel' } } },
        { actor: { id: 'hero', anim: 'kneel' }, prop: { id: 'drawer', frame: 1 }, sfx: 'slide_door', cam: { zoom: { lv: 2, at: { x: 326, y: 128 } } }, wait: 300 },
        { hold: { label: T.take, ms: 1300, decay: 0.01, at: { x: 338, y: 128 }, onProgress: (k, S, api) => { if (k > 0.5 && S.props.drawer.frame !== 2) { S.props.drawer.frame = 2; api.sfx('rustle'); } } } },
        { actor: { id: 'hero', play: 'kneel_take', then: 'kneel_take' }, sfx: 'case_open', emote: { who: 'hero', icon: 'sparkle', ms: 1000 }, prop: { id: 'drawer', frame: 1 } },
        { say: { text: T.n2 } },
        { cam: { zoom: { lv: 1, at: { x: 270, y: 118 } } }, actor: { id: 'hero', x: 238, anim: 'sit_chair' }, prop: { id: 'drawer', frame: 0 }, sfx: 'creak_soft', wait: 400 },
        { actor: { id: 'hero', play: 'insert_cd', then: 'sit_chair' }, sfx: 'cd_click', wait: 200 },
        { prop: { id: 'pcTower', frame: 3 }, light: [{ i: 2, a: 0.45, flicker: 360 }], sfx: 'pc_boot', say: { text: T.n3 } }, // 다듬기 2b: 전원 불이 깜빡이며 켜짐
        { trans: { type: 'fade', out: true, ms: 700 }, mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // cut.4 「불 꺼진 교실, 작은 등불 하나」 (바이블 14.4, 16초) — 대사 1줄, 체험: 길게 눌러 불씨 켜기
  // 샷 1 교실이 구역마다 탁, 탁 꺼짐 → 샷 2 어두운 책상 위 지우개 가루가 눈발처럼 떠오름(cut.5 복선) → 샷 3 먹색 어둠에 불씨 → 원형 빛이 퍼지며 4장 동촌역 + 모니터 테두리
  // =========================================================================
  D.B34 = ['dir.b34_seal', 'dir.b34_school', 'dir.b34_kitchen', 'dir.b34_unseal', 'dir.cut4'];
  const ZONES = [ // 꺼지는 순서: 게시판(칠판 자리) → 모둠 책상 → 반쯤 빈 전지 → 복도 창문
    { x: 150, y: 36, w: 104, h: 64 }, { x: 56, y: 116, w: 340, h: 36 }, { x: 180, y: 112, w: 96, h: 40 }, { x: 60, y: 30, w: 290, h: 82 },
  ];
  function c4(S) { return S.c4 || (S.c4 = { z: [0, 0, 0, 0], all: 0, black: 0, hole: 0, ember: -1, crumbs: [], cx: 0, cy: 0 }); }
  // 검수(dirrev_v2): 구역별 반투명 사각형 대신 화면 전체 한 겹 암전 — 딱 소리마다 한 단계씩 어두워지고, 창문 두 곳만 빛 마스크로 늦게 꺼짐
  const WINS = [{ x: 72, y: 36, w: 76, h: 70 }, { x: 256, y: 36, w: 76, h: 70 }];
  function fxTop4(g, S, H) {
    const c = c4(S), v = H.view();
    if (S.stageId === 'cls') {
      const lvl = c.z[0] * 0.22 + c.z[1] * 0.22 + c.z[2] * 0.2 + c.all * 0.28; const win = c.z[3];
      if (lvl > 0) {
        g.save(); g.fillStyle = '#100C18'; g.globalAlpha = Math.min(0.94, lvl);
        const xs = (S.stage.c4wins || WINS).map(Z => [S.wx(Z.x), S.wy(Z.y), Z.w, Z.h]);
        for (let y = v.VY; y < v.VY + v.VH; y++) { let x0 = 0; xs.forEach(([wx, wy, w, h]) => { if (y >= wy && y < wy + h) { if (wx > x0) g.fillRect(x0, y, wx - x0, 1); x0 = Math.max(x0, wx + w); } }); if (x0 < v.VW) g.fillRect(x0, y, v.VW - x0, 1); }
        g.globalAlpha = Math.min(0.94, lvl * win + (c.all * 0.9)); xs.forEach(([wx, wy, w, h]) => g.fillRect(wx, wy, w, h));
        g.restore();
      }
    }
    c.crumbs.forEach(p => { g.fillStyle = p.c; g.fillRect(S.wx(p.x), S.wy(p.y), p.s, p.s); });
    if (c.black > 0) { // 먹색 어둠 + 동그란 빛 구멍(띠 3겹)
      const X = S.wx(c.cx), Y = S.wy(c.cy); const R = c.hole * Math.hypot(v.VW, v.VH) * 0.7;
      g.save(); g.fillStyle = '#0B0A12';
      [[1.0, 0.4], [1.12, 0.5], [1.25, 1]].forEach(([m, a]) => { const rr = R * m; g.globalAlpha = c.black * a;
        for (let y = v.VY; y < v.VY + v.VH; y++) { const dy = y - Y; const t = rr * rr - dy * dy; if (t <= 0) { g.fillRect(0, y, v.VW, 1); continue; } const hw = Math.sqrt(t); const a0 = Math.round(X - hw), b0 = Math.round(X + hw); if (a0 > 0) g.fillRect(0, y, a0, 1); if (b0 < v.VW) g.fillRect(b0, y, v.VW - b0, 1); } });
      g.restore();
    }
    if (c.ember >= 0) { H.glow(g, S.wx(c.cx), S.wy(c.cy) - 1, 6 + c.ember * 5, '#F2A65A', (0.35 + c.ember * 0.1) * (0.9 + 0.1 * Math.sin((c.t || 0) / 7) * Math.sin((c.t || 0) / 2.3))); /* 다듬기 2b: 불씨 글로우가 일렁임 */ H.blit(g, 'prop_ember', Math.min(4, c.ember), S.wx(c.cx) - 8, S.wy(c.cy) - 9); } // 검수: 불씨 둘레 따뜻한 디더 글로우
  }
  function tick4(S) {
    const c = c4(S); c.t = (c.t || 0) + 1;
    // 다듬기 2b: 리빌 뒤 등불 빛이 숨 쉬듯(2.6초 느린 박자 + 작은 불꽃 떨림) 커졌다 작아짐 — 반경은 정수 칸만
    if (c.lampA && S.stageId === 'st4' && S.stage.lights && S.stage.lights[0]) { const L = S.stage.lights[0], t = c.t / 60, b = Math.sin(t * Math.PI * 2 / 2.6);
      L.a = c.lampA * (0.9 + 0.07 * b + 0.03 * Math.sin(t * 11.3) * Math.sin(t * 3.7)); L.r = 46 + Math.round(b * 1.4); }
    if (c.rise) { if (Math.random() < c.rise) c.crumbs.push({ x: 244 + Math.random() * 30, y: 140 + Math.random() * 6, vx: (Math.random() - 0.5) * 0.15, vy: -0.12 - Math.random() * 0.18, life: 220, s: Math.random() < 0.3 ? 2 : 1, c: Math.random() < 0.5 ? '#E8DEE0' : '#FFF6E5', ph: Math.random() * 6 }); }
    c.crumbs = c.crumbs.filter(p => { p.ph += 0.03; p.x += p.vx + Math.sin(p.ph) * 0.12; p.y += p.vy; p.life--; return p.life > 0; });
  }
  D.scenes['dir.cut4'] = function (ctx) {
    const T = { h1: '아무것도 안 보이는데… 어디부터 켜야 하지?', light: '길게 눌러 불씨 켜기' };
    const api = D.api;
    const cls = ST().cls(); cls.props.notebook = { sheet: 'prop_notebook', x: 228, y: 122, z: 7, frame: 3 }; cls.ambient = null; cls.layers = [{ img: 'bg_cls_sky_day', par: 0.15 }, { img: 'bg_cls_room', par: 1 }, { img: 'bg_cls_fg', par: 1.25, front: true }]; // 검수: 목요일 오후(흐림)
    const set = (key, i, to, ms) => S => { const c = c4(S); const from = i == null ? c[key] : c[key][i]; return api.tween(ms, k => { if (i == null) c[key] = lerp(from, to, k); else c[key][i] = lerp(from, to, k); }); };
    return {
      id: 'dir.cut4', next: 'game:ch4', start: 'cls', fxTop: fxTop4, tick: tick4,
      stages: {
        cls,
        desk: { w: 384, floor: 150, ambient: null, bgColor: '#140F1C', vignette: 0.45, layers: [{ img: 'bg_cut4_desk', par: 1 }] },
        st4: { w: 560, floor: 150, ambient: 'wind', bgColor: '#0E1222', layers: [{ img: 'bg_st4_sky', par: 0.2 }, { img: 'bg_st4_mid', par: 0.5 }, { img: 'bg_st4_main', par: 1 }], camX: 100,
          scale: { '역 문(54 = 어른×1.5)': [96, 150, 54, 1] },
          lights: [{ x: 246, y: 138, r: 46, a: 0, k: 0.5, col: '#F2A65A' }] },
      },
      actors: { hero: { sheet: 'hero_d', stage: 'st4', x: 240, dir: 1, anim: 'hold_lamp', z: 10 } },
      beats: [
        // 샷 1 (0~6초) 고정 원경: CD 회전음과 함께 교실로 겹침 → 구역마다 딱, 딱 꺼짐
        { mark: '1.lightsout', letterbox: true, cam: { x: 0, zoom: 0 }, sfx: 'pc_boot', trans: { type: 'fade', out: false, ms: 900 }, tint: { col: '#24304A', a: 0.25 } },
        { wait: 700 },
        ...[0, 1, 2, 3].map(i => ({ sfx: 'clack', call: set('z', i, 1, 180), light: i < 2 ? { i, a: 0 } : undefined, beam: i < 2 ? { i, a: 0 } : undefined, cam: { shake: { amp: 1, ms: 120 } }, wait: 900 })),
        { call: set('all', null, 0.92, 700), wait: 600 },
        // 샷 2 (6~11초) 어두운 책상 위 노란 수첩과 닳은 지우개 — 하얀 가루가 위로 떠오름(미세 트래킹 업)
        { mark: '2.crumbs', stage: 'desk', cam: { x: 0, zoom: { lv: 1, at: { x: 230, y: 140 } } }, tint: { col: '#24304A', a: 0.2 }, call: S => { c4(S).rise = 0.5; } },
        { sfx: 'erase', call: S => { const z = S.cam.zoomAt || (S.cam.zoomAt = { x: 230, y: 140 }), y0 = z.y; /* 다듬기 2b: 병렬 녹화 부하에서 zoomAt 이 비어 멈춘 적 있어 방어 */ return api.tween(4200, k => { z.y = lerp(y0, 104, k); }); }, par: true },
        { wait: 1600 }, { sfx: 'erase', wait: 1600 }, { sfx: 'erase', wait: 1200 },
        { call: S => { c4(S).rise = 0; c4(S).cx = 246; c4(S).cy = 138; return set('black', null, 1, 700)(S); } },
        // 샷 3 (11~16초) 완전한 어둠 한가운데 불씨 하나 — 체험: 길게 눌러 불씨 켜기
        { mark: '3.ember', stage: 'st4', tint: { col: '#24304A', a: 0 }, call: S => { const c = c4(S); c.crumbs = []; c.black = 1; c.hole = 0; c.ember = 0; c.cx = 246; c.cy = 138; }, cam: { x: 100, zoom: { lv: 1, at: { x: 246, y: 128 } } }, ambient: null },
        { wait: 500 },
        { hold: { label: T.light, ms: 1300, decay: 0.006, at: { x: 246, y: 128 }, onProgress: (k, S, api2) => { const c = c4(S); const f = Math.min(3, Math.floor(k * 4)); if (f !== c.ember) { c.ember = f; api2.sfx('tick'); } } } },
        { call: S => { c4(S).ember = 4; S.stage.lights[0].a = 0.35; }, sfx: ['strain', 'sparkle'], wait: 300 },
        { say: { who: 'hero', text: T.h1 } },
        // 빛이 동그랗게 퍼지며 정전된 동촌역 + 등불 든 기관사 + 짙은 남색 모니터 테두리
        { mark: '4.reveal', ambient: 'wind', call: S => { const c = c4(S); return Promise.all([api.tween(2400, k => { c.hole = k * k * (3 - 2 * k); c.ember = k > 0.3 ? -1 : 4; S.stage.lights[0].a = 0.35 + 0.2 * k; })]); }, devFrame: { to: 1, ms: 2000 }, actor: { id: 'hero', anim: 'hold_lamp' } },
        { call: S => { c4(S).black = 0; c4(S).lampA = 0.55; }, cam: { zoom: { lv: 2, at: { x: 240, y: 126 } } }, actor: { id: 'hero', play: 'lamp_look', hold: 900, then: 'hold_lamp' } },
        { wait: 700 }, // 다듬기 2b: 숨 쉬는 등불 빛 속에 머문 뒤 닫힘
        { trans: { type: 'iris', out: true, ms: 900, at: 'hero' }, mark: 'end', end: true },
      ],
    };
  };
  // 다듬기 2b: 살아 있는 배우(눈 깜빡임 · 멈춘 자세 숨쉬기 — director.js 의 scene.life)
  ['dir.b34_seal', 'dir.b34_school', 'dir.b34_kitchen', 'dir.b34_unseal', 'dir.cut4'].forEach(id => { const f = D.scenes[id]; D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
})();
