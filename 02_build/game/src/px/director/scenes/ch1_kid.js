/* 1장 열기 + 1→2 현실 연출(어린이판) — 확정 대본 script/neon/ch1_real_kid.md, 바이블 14.1 cut.1 · 14.2 cut.2
 * 흐름: dir.cut1 → dir.ch1_open → (게임 1장) → dir.b12_end(ch1.station.exit + real.b12.end) → dir.b12_morning(A|B|C) → dir.cut2
 *       → dir.b12_school → dir.b12_night → (게임 2장)
 * 원칙: 대사 줄은 플레이어가 넘김 / 장면마다 체험 1개 이상(컷신 cut1·cut2 는 연출만) / 대본 대사 그대로(쪼개기·독백화만) / 좌우 표기 금지
 * 고른 값: ctx.vars['w1-1'](게임 대합실 선택, 없으면 'A') → 아침 장면 갈래, vars.scissors('take'|'leave') */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';

  // ── 공용 장면 단 ──
  const ST = {
    room1: () => ({ // cut.1 어깨 너머 정면 구도(방·책상·모니터)
      w: 384, floor: 150, ambient: 'room', vignette: 0.35, bgColor: '#15182B',
      layers: [{ img: 'bg_cut1_room', par: 1 }],
      props: { screen: { sheet: 'prop_screen_big', x: 144, y: 40, z: 3, frame: 0 }, back: { sheet: 'prop_heroback', x: 156, y: 124, z: 12, frame: 0 } },
      lights: [{ x: 192, y: 74, r: 70, a: 0, k: 0.45, col: '#7AD8F5', clip: [60, 20, 324, 120], refl: { y: 120, h: 5, a: 0.45 } }, { x: 66, y: 64, r: 40, a: 0.14, col: '#9EB8E8' }], // 검수 v4: 모니터 빛은 책상 윗면에서 끊기고 윗면에 반사
    }),
    glow: () => ({ w: 400, floor: 150, ambient: null, bgColor: '#9FD0F0', layers: [{ img: 'bg_cut1_glow', par: 1 }], props: { cap: { sheet: 'prop_cap', x: 194, y: -20, z: 14 } },
      lights: [{ x: 200, y: 110, r: 60, a: 0.35, col: '#FFF6E5' }] }),
    ms: () => ({ // 마음역(게임 1장)
      w: 560, floor: 150, ambient: 'wind', leaves: 0.004, birds: 2, bgColor: '#2F4A5C',
      layers: [{ img: 'bg_ms_sky', par: 0.12 }, { img: 'bg_ms_far', par: 0.45 }, { img: 'bg_ms_main', par: 1 }, { img: 'bg_ms_fg', par: 1.3, front: true }],
      scale: { '역 문(승강장 위 54 = 문 기준)': [84, 138, 54, 1] },
      props: {
        car: { sheet: 'prop_handcar', x: 236, y: 117, z: 8, frame: 0 },
        lever: { sheet: 'prop_lever', x: 292, y: 106, z: 9, frame: 0 },
        watch: { sheet: 'prop_watch_big', x: 170, y: 40, z: 20, anim: 'loop', fps: 2, show: false },
      },
      lights: [{ x: 191, y: 97, r: 30, a: 0.42, pulse: true, clip: [160, 91, 224, 138], refl: { y: 138, h: 4, a: 0.4 } }, { x: 121, y: 104, r: 30, a: 0.22, col: '#F7C77E', clip: [84, 86, 160, 138] }],  // 검수 v4: 켜진 가로등 — 갓 위로는 빛이 가려짐, 승강장 바닥 반사
    }),
    roomN: () => ({ // 밤 방(컴퓨터 구도)
      w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.32, bgColor: '#15182B',
      layers: [{ img: 'bg_room_night_wall', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
      props: {
        roomDoor: { sheet: 'prop_room_door', x: 48, y: 94, z: 3, frame: 0 },
        clock: { sheet: 'prop_clock_night', x: 116, y: 40, z: 3, anim: 'loop', fps: 2, tick: true },
        cdCase: { sheet: 'prop_cd_case', x: 254, y: 119, z: 7, frame: 2 },
        monitor: { sheet: 'prop_monitor', x: 272, y: 101, z: 6, anim: 'loop', fps: 4, range: [2, 4] },
        pcTower: { sheet: 'prop_pc_tower', x: 318, y: 101, z: 6, frame: 3 },
        notebook: { sheet: 'prop_notebook', x: 250, y: 122, z: 7, frame: 0, show: false },
      },
      lights: [{ x: 176, y: 72, r: 44, a: 0.16, k: 0.5, col: '#9EB8E8' }, { x: 287, y: 112, r: 44, a: 0.42, k: 0.4, col: '#7AD8F5', clip: [214, 28, 362, 125], refl: { y: 125, h: 4, a: 0.45 } }, { x: 328, y: 124, r: 3, a: 0.45, col: '#8BF2AA', dot: '#DCFFE6' }],
      beams: [{ x0: 152, x1: 202, x0b: 190, x1b: 252, y0: 48, y1: 150, a: 0.14, dust: 14 }, { x0: 50, x1: 74, x0b: 60, x1b: 130, y0: 96, y1: 150, a: 0 }],
    }),
    bed: () => ({
      w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.32, bgColor: '#171B30',
      layers: [{ img: 'bg_bed_wall', par: 1 }, { img: 'bg_bed_fg', par: 1.2, front: true }],
      props: { clock: { sheet: 'prop_clock_night', x: 214, y: 50, z: 3, anim: 'loop', fps: 2, tick: true }, ghost: { sheet: 'prop_lever', x: 150, y: 70, z: 15, frame: 2, alpha: 0.35, show: false } },
      lights: [{ x: 269, y: 74, r: 52, a: 0.2, k: 0.5, col: '#A8C2EE' }],
      beams: [{ x0: 244, x1: 294, x0b: 284, x1b: 346, y0: 50, y1: 150, a: 0.16, dust: 14 }],
    }),
    kitM: () => ({ // 아침 부엌
      w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.08, bgColor: '#7A5A52',
      layers: [{ img: 'bg_kit_morning', par: 1 }, { img: 'bg_kit_fg', par: 1.2, front: true }],
      props: {
        jar: { sheet: 'prop_jar_broken', x: 286, y: 143, z: 11, show: false },
        cups: { sheet: 'prop_cups_broken', x: 186, y: 141, z: 11, show: false },
        cloth: { sheet: 'prop_tablecloth', x: 174, y: 126, z: 11, show: false },
      },
      lights: [{ x: 85, y: 66, r: 50, a: 0.3, col: '#FFF6E5' }],
      beams: [{ x0: 61, x1: 109, x0b: 121, x1b: 199, y0: 47, y1: 150, a: 0.3, dust: 20 }],
    }),
    cls: () => ({
      w: 448, floor: 150, ambient: 'room', wood: true, vignette: 0.15, bgColor: '#2D223E',
      layers: [{ img: 'bg_cls_sky', par: 0.15 }, { img: 'bg_cls_room', par: 1 }, { img: 'bg_cls_fg', par: 1.25, front: true }],
      props: {
        doorA: { sheet: 'prop_cls_door', x: 32, y: 94, z: 3 }, doorB: { sheet: 'prop_cls_door', x: 388, y: 94, z: 3 },
        map: { sheet: 'prop_map', x: 196, y: 121, z: 6, frame: 1 },
        drawing: { sheet: 'prop_drawing', x: 214, y: 120, z: 7, frame: 1, show: false },
        scissors: { sheet: 'prop_scissors', x: 251, y: 122, z: 7 }, // 검수 v4: 7×5 로 줄어 1칸 내림(책상 윗면)
        clock: { sheet: 'prop_clock_night', x: 196, y: 24, z: 3, anim: 'loop', fps: 2, tick: true },
      },
      lights: [{ x: 110, y: 78, r: 46, a: 0.22, k: 0.5, col: '#FFF0C8' }, { x: 294, y: 78, r: 46, a: 0.22, k: 0.5, col: '#FFF0C8' }],
      beams: [{ x0: 78, x1: 142, x0b: 124, x1b: 196, y0: 42, y1: 150, a: 0.2, dust: 18 }, { x0: 262, x1: 326, x0b: 308, x1b: 378, y0: 42, y1: 150, a: 0.18, dust: 14 }],
    }),
    st: () => ({
      w: 640, floor: 150, ambient: 'wind', leaves: 0.01, birds: 1, vignette: 0.25, bgColor: '#37284E',
      layers: [{ img: 'bg_ex_sky', par: 0.12 }, { img: 'bg_st_far', par: 0.45 }, { img: 'bg_st_main', par: 1 }, { img: 'bg_ex_fg', par: 1.3, front: true }],
      props: { stone: { sheet: 'prop_stone', x: 120, y: 147, z: 11 } },
      lights: [{ x: 528, y: 46, r: 34, a: 0.42, pulse: true, dot: '#FFF5E0' }],
    }),
    floorC: () => ({ w: 384, floor: 150, ambient: null, bgColor: '#B4865C', layers: [{ img: 'bg_cut2_floor', par: 1 }],
      props: { refl: { sheet: 'prop_reflect', x: 168, y: 82, z: 3, frame: 0 }, refl2: { sheet: 'prop_reflect', x: 168, y: 82, z: 4, frame: 1, alpha: 0 }, broom: { sheet: 'prop_broom_tip', x: 250, y: 100, z: 6, show: false } } }),
    streetC: () => ({ w: 384, floor: 150, ambient: 'wind', bgColor: '#A87880', layers: [{ img: 'bg_cut2_street', par: 1 }], props: { shoes: { sheet: 'prop_shoes', x: 156, y: 100, z: 5, anim: 'loop', fps: 3 } } }),
  };
  // 다듬기 v1: 이 파일 장면에서만 밤 공기(배경음 'night' + 차가운 먼지) — 공용 ST 는 그대로(다른 장면 파일에 영향 없음)
  const NIGHT = (o, n) => Object.assign(o, { ambient: 'night', motes: { n: n || 10, col: '#9EB8E8', y0: 36, y1: 142 } });
  D.ST = ST; // 다른 장면 파일(3→4, 4→5 …)도 같은 방·교실·부엌 단을 씀

  function tweenProp(S, id, ms, fn) { const p = S.props[id]; return P.tween(S.skip ? 1 : ms, k => fn(p, k)); }

  // =========================================================================
  // cut.1 「모니터 너머의 첫 출발」 (바이블 14.1, 약 20초, 대사 0줄 — 같은 줄이 real.pro.5 에 이미 있음)
  // =========================================================================
  D.scenes['dir.cut1'] = function (ctx) {
    return {
      id: 'dir.cut1', next: 'dir.ch1_open', start: 'room',
      stages: { room: NIGHT(ST.room1(), 8), glow: ST.glow(), ms: ST.ms(), crt: { w: 384, floor: 150, bgColor: '#0B0A12', ambient: 'night', layers: [{ img: 'bg_cut1_crt', par: 1 }] } }, // v4: 모니터 속 5호차 전용 클로즈업
      fxMid(c, S) { if (S.stageId !== 'crt') return; const y = Math.floor((P.now / 14) % 230) - 20; c.save(); c.globalAlpha = 0.12; c.fillStyle = '#EAF6FC'; c.fillRect(0, S.wy(y), P.W, 2); c.globalAlpha = 0.06; c.fillRect(0, S.wy(y + 2), P.W, 3); c.restore(); }, // v4: 브라운관 위를 천천히 내려가는 밝은 주사 띠
      actors: {
        hero: { sheet: 'hero', stage: 'glow', x: 200, dir: 1, anim: 'idle_home', z: 10 },
        no: { sheet: 'no', stage: 'ms', x: 150, y: 138, dir: 1, anim: 'idle', z: 9 },
      },
      beats: [
        // 샷 1 (0~5초): 방 뒷모습 고정 — 초침·팬 소리 속에 정적 → 체험: 길게 눌러 CD 밀어 넣기 → 딸깍, 화면에 노란 5호차 아이콘
        { mark: '1.back', letterbox: true, cam: { x: 0 }, trans: { type: 'fade', out: false, ms: 1000 }, par: true },
        { sfx: 'tick', wait: 800 }, { sfx: 'tick', wait: 800 }, { sfx: 'tick', wait: 800 },
        { hold: { label: '길게 눌러 CD 밀어 넣기', ms: 1000, decay: 0.01, at: { x: 192, y: 110 }, onProgress: (k, S) => { S.props.back.frame = k > 0.3 ? 2 : 1; } } },
        { prop: { id: 'back', frame: 2 }, sfx: 'cd_click', cam: { shake: { amp: 1, ms: 120 } }, wait: 500 },
        { prop: [{ id: 'back', frame: 0 }, { id: 'screen', frame: 1 }], light: { i: 0, a: 0.35 }, sfx: 'crt_on', flash: 0.1, wait: 700 },
        { prop: [{ id: 'screen', frame: 2 }, { id: 'back', frame: 1 }], sfx: 'pc_boot', light: { i: 0, a: 0.45 }, wait: 1400 },
        // 샷 2 (5~11초): 어깨 너머로 모니터 가운데로 천천히 가속 줌인(정수 단계) — 방 벽·책상이 어둠으로 밀려남
        { mark: '2.zoom', cam: { zoom: { lv: 1, at: { x: 192, y: 78 } }, dark: 0.3, darkMs: 1600, darkR: 0.55 }, sfx: 'whoosh', wait: 1700 },
        { cam: { zoom: { lv: 2, at: { x: 192, y: 74 } }, dark: 0.55, darkMs: 1200, darkR: 0.7 }, light: { i: 0, a: 0.6 }, wait: 1300 },
        // 검수 v4: 스프라이트 단순 확대(punch 3) 대신 흰 번쩍 → 다시 찍은 브라운관 클로즈업(주사선·유리 반사·아이 반사) → 픽셀 전환
        { flash: 0.7, sfx: 'whoosh', stage: 'crt', cam: { zoom: 0, dark: 0, darkMs: 1 }, call: S => { S.cam.x = Math.max(0, Math.round((384 - D.view().VW) / 2)); }, wait: 1300 },
        { mosaic: { to: 3, ms: 500 }, flash: 0.35 },
        { stage: 'glow', cam: { x: 0, zoom: 0 }, actor: { id: 'hero', stage: 'glow', x: 200, anim: 'idle_home' }, mosaic: 10, music: { play: 'station', fade: 1800 } },
        // 샷 3 (11~16초): 빛 속에서 윤곽이 굵은 도트로 — 픽셀 해상도 3단계(10 → 6 → 3 → 1) → 기관사 모자가 위에서 사뿐히
        { mark: '3.pixel', wait: 700 }, { mosaic: 6, sfx: 'blip', wait: 700 }, { mosaic: 3, sfx: 'blip', wait: 700 }, { mosaic: { to: 1, ms: 600 } },
        { emote: { who: 'hero', icon: 'sparkle', ms: 1200 }, cam: { zoom: { lv: 1, at: { x: 200, y: 120 } } }, wait: 300 },
        { prop: { id: 'cap', show: true }, sfx: 'sparkle', call: S => tweenProp(S, 'cap', 1300, (p, k) => { p.y = Math.round(-20 + (99 - -20) * (1 - Math.pow(1 - k, 2))); p.x = 194 + Math.round(Math.sin(k * Math.PI * 3) * 3 * (1 - k)); }) },
        { prop: { id: 'cap', show: false }, actor: { id: 'hero', sheet: 'hero_d', anim: 'look_down' }, burst: { kind: 'spark', x: 200, y: 120, n: 8 }, sfx: 'glint', flash: 0.2, wait: 900 },
        // 샷 4 (16~20초): 남색 기기 테두리 인셋 + 시계 표시등 — 해 질 녘 마음역, 노란 5호차와 노 소장(짧은 줌아웃 후 정지)
        { mark: '4.station', mosaic: { to: 4, ms: 300 } },
        { stage: 'ms', cam: { x: 120, zoom: { lv: 2, at: { x: 214, y: 120 } } }, actor: { id: 'hero', stage: 'ms', x: 214, y: 138, sheet: 'hero_d', anim: 'look_down' }, mosaic: { to: 1, ms: 500 }, sfx: 'clack' },
        { cam: { zoom: { lv: 1, at: { x: 200, y: 118 } } }, sfx: 'clack', wait: 700 },
        { devFrame: { to: 1, ms: 900 }, cam: { zoom: 0 }, sfx: 'tick', wait: 1800 },
        { mark: 'end', end: true, wait: 400 },
      ],
    };
  };

  // =========================================================================
  // 1장 열기 ch1.open.v5 — 마음역에서 노진수 소장이 맞이 / 체험: 길게 눌러 회중시계 들여다보기
  // =========================================================================
  D.scenes['dir.ch1_open'] = function (ctx) {
    const T = {
      h1: '어? 내가 여기 들어온 거야?',
      h2: '어, 아저씨… 아까 그 가게에서…',
      n1: '가게라니, 난 여기 관리소장이야.',
      n2: '종점 가면 되감기 시계 태엽 돌려 줄게.',
      n3: '그냥 두면 위 갈래, 당기면 아래야.',
      n4: '브레이크는 고장 났고, 이 레버뿐이야.',
      n5: '못 고르면 5호차가 갈림길 앞에서 멈춰.',
      handOn: '주인공이 레버 손잡이에 손을 얹어요.',
      watch: '길게 눌러 회중시계 들여다보기',
    };
    return {
      id: 'dir.ch1_open', next: 'game:ch1', start: 'ms',
      stages: { ms: Object.assign(ST.ms(), { camX: 120 }) },
      actors: {
        hero: { sheet: 'hero_d', stage: 'ms', x: 214, y: 138, dir: 1, anim: 'look_down', z: 10 },
        no: { sheet: 'no', stage: 'ms', x: 150, y: 138, dir: 1, anim: 'idle', z: 9 },
      },
      beats: [
        { mark: '1.hands', letterbox: true, devFrame: 1, cam: { x: 120, zoom: { lv: 1, at: { x: 214, y: 120 } } } },
        { emote: { who: 'hero', icon: 'question', ms: 1400 }, wait: 700 },
        { actor: { id: 'hero', play: 'surprise', then: 'idle' }, emote: { who: 'hero', icon: 'exclaim', ms: 1000 } },
        { say: { who: 'hero', mono: true, text: T.h1, shake: true } },
        { actor: { id: 'hero', face: -1 }, cam: { zoom: { lv: 1, at: { x: 186, y: 120 } } }, wait: 200 },
        { actor: { id: 'no', anim: 'wave' }, sfx: 'hmm', wait: 700 },
        { emote: { who: 'hero', icon: 'dots', ms: 1200 }, actor: { id: 'hero', walk: { to: 190, speed: 0.4 } } },
        { cam: { zoom: { lv: 2, at: { x: 172, y: 116 }, port: 1 } }, wait: 250 }, // 다듬기 v1: 대화는 2배 2인 구도(원경 = 이동·장소)
        { say: { who: 'hero', text: T.h2, talk: 'talk', after: 'idle' }, actor: { id: 'no', anim: 'idle' } },
        { wait: 300 }, { actor: { id: 'no', anim: 'smile' }, wait: 350 },
        { say: { who: 'no', name: '노진수', text: T.n1, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', name: '노진수', text: T.n2, talk: 'talk', after: 'point' } },
        // 5호 광차를 가리킴 → 올라타기 → 계기판 회중시계 똑딱
        { mark: '2.car', actor: { id: 'no', anim: 'point' }, cam: { zoom: { lv: 1, at: { x: 230, y: 118 } }, pan: { to: 160, ms: 1100, ease: 'io' } }, emote: { who: 'hero', icon: 'sparkle', ms: 1200 } },
        { actor: [{ id: 'hero', face: 1, walk: { to: 262, speed: 0.5 } }, { id: 'no', anim: 'idle' }] },
        { actor: { id: 'hero', y: 127, anim: 'idle' }, sfx: 'thump', cam: { shake: { amp: 1, ms: 150 } }, wait: 400 },
        { hero: 'hold_watch', sfx: 'tick', emote: { who: 'hero', icon: 'question', ms: 1000 } },
        { hold: { label: T.watch, ms: 1300, decay: 0.01, at: { x: 284, y: 100 }, onProgress: (k, S) => { const w = S.props.watch; w.show = k > 0.15; S.cam.dark = 0.5 * k; S.cam.darkR = 0.4; } } },
        { sfx: ['tick', 'glint'], wait: 900 },
        { prop: { id: 'watch', show: false }, cam: { dark: 0, darkMs: 400 }, hero: 'idle' },
        // 노진수가 녹슨 레버를 톡 → 철컥, 바퀴가 천천히
        { mark: '3.lever', actor: { id: 'no', walk: { to: 214, speed: 0.4 } } },
        { actor: { id: 'no', play: 'tap', then: 'idle' }, prop: { id: 'lever', frame: 1 }, sfx: 'clack', cam: { shake: { amp: 1, ms: 160 } } },
        { prop: [{ id: 'lever', frame: 0 }, { id: 'car', play: 'loop', fps: 3 }], sfx: 'rumble', wait: 500 },
        { cam: { zoom: { lv: 2, at: { x: 240, y: 114 }, port: 1 } }, wait: 200 }, // 다듬기 v1: 규칙 설명은 2배(소장·주인공·레버 한 화면)
        { say: { who: 'no', name: '노진수', text: T.n3, talk: 'talk', after: 'idle' }, prop: { id: 'lever', frame: 2 } },
        { prop: { id: 'lever', frame: 0 }, say: { who: 'no', name: '노진수', text: T.n4, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', name: '노진수', text: T.n5, talk: 'talk', after: 'smile' } },
        { mark: '4.hand', actor: { id: 'hero', anim: 'reach' }, cam: { zoom: { lv: 2, at: { x: 288, y: 112 } } }, say: { text: T.handOn } },
        { call: (S) => { const car = S.props.car, lev = S.props.lever, h = S.actors.hero; const x0 = car.x, l0 = lev.x, h0 = h.x; return P.tween(S.skip ? 1 : 2200, k => { const d = Math.round(60 * k * k); car.x = x0 + d; lev.x = l0 + d; h.x = h0 + d; }); }, cam: { zoom: 0 }, sfx: 'clack' },
        { trans: { type: 'fade', out: true, ms: 800 }, mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // 1→2 ① ch1.station.exit + real.b12.end — 모니터 밖으로 줌아웃, 방문이 달칵 / 체험: 연타해서 전원 끄기
  // =========================================================================
  D.scenes['dir.b12_end'] = function (ctx) {
    const nick = nickOf(ctx);
    const T = {
      m1: '지금 몇 신데 안 자고 컴퓨터야.',
      m2: '당장 끄고 이불 덮고 자, ' + nick + '.',
      n1: '눈을 감아도 차가운 레버가 떠올라요.',
      n2: '대합실 컵 그림도 자꾸 겹쳐 보여요.',
      off: '연타해서 전원 끄기',
    };
    return {
      id: 'dir.b12_end', next: 'dir.b12_morning', start: 'room',
      stages: { room: Object.assign(ST.room1(), { props: { screen: { sheet: 'prop_screen_big', x: 144, y: 40, z: 3, frame: 2 }, back: { sheet: 'prop_heroback', x: 156, y: 124, z: 12, frame: 1 } }, lights: [{ x: 192, y: 74, r: 70, a: 0.45, k: 0.45, col: '#7AD8F5', clip: [60, 20, 324, 120], refl: { y: 120, h: 5, a: 0.45 } }] }),
        roomN: NIGHT(ST.roomN()), bed: NIGHT(ST.bed(), 8) },
      actors: {
        hero: { sheet: 'hero', stage: 'roomN', x: 252, dir: 1, anim: 'sit_glow', z: 10 }, // 검수 v4: 모니터 쪽으로 14칸
        mom: { sheet: 'mom', stage: 'roomN', x: 62, dir: 1, anim: 'door_peek', z: 9, show: false },
      },
      beats: [
        // 짙은 남색 테두리가 뒤로 물러나며 화면 밖으로 줌아웃
        { mark: '1.exit', letterbox: true, devFrame: 1, cam: { x: 0, zoom: { lv: 2, at: { x: 192, y: 72 } } }, trans: { type: 'fade', out: false, ms: 500 } },
        { devFrame: { to: 0, ms: 700 }, sfx: 'whoosh' },
        { cam: { zoom: { lv: 1, at: { x: 192, y: 76 } } }, wait: 600 },
        { cam: { zoom: 0 }, wait: 700 },
        // 방문이 달칵 — 복도 불빛, 엄마
        { mark: '2.door', stage: 'roomN', cam: { x: 0, zoom: 0 }, sfx: 'case_open' },
        { prop: { id: 'roomDoor', frame: 2 }, beam: { i: 1, a: 0.45 }, actor: { id: 'mom', show: true }, sfx: 'creak_soft', wait: 300 },
        { actor: { id: 'hero', face: -1, play: 'peek_back' }, emote: { who: 'hero', icon: 'exclaim', ms: 900 }, cam: { shake: { amp: 1, ms: 200 } } },
        { actor: { id: 'mom', anim: 'scold' }, say: { who: 'mom', text: T.m1, talk: 'scold', after: 'scold' } },
        { actor: { id: 'hero', face: 1, anim: 'reach_desk' }, mash: { label: T.off, n: 3, at: { x: 328, y: 110 }, onHit: (i, S, api) => { api.sfx('cd_click'); if (i >= 3) { S.props.monitor.anim = null; S.props.monitor.frame = 0; S.props.pcTower.frame = 0; S.stage.lights[1].a = 0; S.stage.lights[2].a = 0; } } } },
        { hero: 'sit_chair', sfx: 'crt_on', wait: 300 },
        { say: { who: 'mom', text: T.m2, talk: 'scold', after: 'idle_warm' } },
        { prop: { id: 'roomDoor', frame: 1 }, beam: { i: 1, a: 0 }, actor: { id: 'mom', show: false }, sfx: 'thump', wait: 500 },
        { actor: { id: 'hero', face: -1 }, wait: 600 }, { actor: { id: 'hero', face: 1 }, emote: { who: 'hero', icon: 'sigh', ms: 800 }, sfx: 'sigh', wait: 600 }, // 다듬기 v1: 꺼진 방 정적(닫힌 문 한 번 돌아봄)
        { trans: { type: 'fade', out: true, ms: 700 } },
        // 침대에서 이불을 턱까지 — 눈을 감아도 레버가
        { mark: '3.bed', stage: 'bed', actor: { id: 'hero', stage: 'bed', x: 123, y: 140, face: 1, anim: 'bed_lie' }, cam: { x: 0, zoom: { lv: 1, at: { x: 150, y: 132 } } } },
        { trans: { type: 'fade', out: false, ms: 900 }, sfx: 'rustle' },
        { prop: { id: 'ghost', show: true }, emote: { who: 'hero', icon: 'cloud', ms: 1600 }, say: { text: T.n1 } },
        { prop: { id: 'ghost', show: false }, actor: { id: 'hero', play: 'bed_toss', then: 'bed_wide' }, sfx: 'rustle', say: { text: T.n2 } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // 1→2 ② real.b12.morning.A/B/C — 대합실 w1-1 선택값의 정반대 상황 / 체험: 길게 눌러 가만히 서 있기
  // =========================================================================
  D.scenes['dir.b12_morning'] = function (ctx) {
    const nick = nickOf(ctx); const v = (ctx && ctx.vars && ctx.vars['w1-1']) || 'A';
    const L = {
      A: { prop: 'jar', n1: '몰래 쿠키를 꺼내다 병 하나가 깨져요.', m1: nick + ', 가만히 있어. 유리 조심하고.', h1: '엄마, 죄송해요. 하나밖에 안 깼는데…', m2: '하나 깬 게 문제가 아니잖아.', // 스토리 보강 B: 조사 살림
        m3: '말도 없이 몰래 손댄 게 잘못이지.', m4: '얼른 손 씻고 밥부터 먹어.', n4: '주인공이 유리 조각을 내려다봐요.', t4: '(어젯밤엔 내가\n많이 깬 쪽을 골랐는데…)', hold: '길게 눌러 가만히 서 있기', momAct: 'sweep', heroAct: 'fidget', heroX: 262 },
      B: { prop: 'cups', n1: '쟁반을 나르다 발이 걸려 컵들이 깨져요.', m1: '어머, 안 다쳤어? 손대지 말고 가만히 있어.', h1: '엄마, 죄송해요… 어젯밤 일 때문에 도우려던 건데…', m2: '도울 마음은 알겠는데, 조심 좀 하지.',
        m3: '아침부터 이걸 다 깨 버리면 어떡해.', m4: '엄마가 치울 테니까 얼른 방에서 가방 챙겨.', n4: '주인공이 깨진 쟁반 자리만 바라봐요.', t4: '(어젯밤엔 내가\n몰래 한 쪽을 골랐는데…)', hold: '길게 눌러 가만히 서 있기', momAct: 'sweep', heroAct: 'hands_behind', heroX: 160 },
      C: { prop: 'cloth', n1: '물을 따르다 컵을 엎질러 식탁보가 젖어요.', h1: '엄마, 죄송해요. 진짜 실수였어요…', m1: '어젯밤에도 그러더니 아침부터 또 이러네.', m2: '실수든 일부러든 조심을 안 하는 건 똑같아.',
        h3: '아니, 어젯밤이랑 이건 다른 건데요…', m3: '다 똑같아. 옷 젖기 전에 얼른 닦아.', n4: '주인공이 식탁보의 물 얼룩을 봐요.', t4: '(어젯밤엔 똑같다고\n골랐는데 왜 이러지…)', hold: '길게 눌러 젖은 소매 꼭 쥐기', momAct: 'wipe_table', heroAct: 'fidget', heroX: 160 },
    }[v] || null;
    const say = (who, text, o) => ({ say: Object.assign({ who, text, talk: who === 'mom' ? 'scold' : undefined, after: who === 'mom' ? 'scold' : undefined }, o || {}) });
    const beats = [
      { mark: '1.morning', letterbox: true, cam: { x: 40, zoom: { lv: 1, at: { x: 220, y: 124 } } }, trans: { type: 'fade', out: false, ms: 800 }, music: { stop: true, fade: 800 }, par: true },
      { wait: 300 },
      { prop: { id: L.prop, show: true, frame: 1 }, sfx: v === 'C' ? 'rustle' : 'clatter', cam: { shake: { amp: 2, ms: 300 } }, emote: { who: 'hero', icon: 'exclaim', ms: 900 }, actor: { id: 'hero', play: 'surprise', then: L.heroAct } },
      { say: { text: L.n1 } },
      { actor: { id: 'mom', walk: { to: v === 'A' ? 300 : 210, speed: 0.6, then: L.momAct } } },
      { cam: { zoom: { lv: 2, at: { x: Math.round((L.heroX + (v === 'A' ? 300 : 210)) / 2), y: 124 }, port: 1 } }, wait: 200 }, // 다듬기 v1: 꾸중은 2배 2인 구도
    ];
    // 스토리 보강 B(story_depth_v1): 빗자루·걸레를 쥐다 손목 파스가 당겨 멈칫(인서트 한 컷) · 식탁 끝 빨간 줄 서류(C: 젖을까 급히 치움) · 말한 직후 싱크대 쪽으로 시선을 피함
    beats.push({ mark: '1b.patch', call: D.INS.show('patch', { k: 1, insSleeve: '#8FB8B0' }), sfx: 'glint', wait: 850 }, { call: D.INS.hide(), emote: { who: 'mom', icon: 'sweat', ms: 800 }, sfx: 'cloth', wait: 420 });
    if (v === 'C') beats.push({ sfx: 'rustle', emote: { who: 'mom', icon: 'exclaim', ms: 600 }, call: S => D.api.tween(380, k => { S.props.paper.x = Math.round(206 + 26 * k); S.props.paper.y = Math.round(120 - 6 * k); }) });
    else beats.push({ cam: { zoom: { lv: 2, at: { x: 214, y: 122 } } }, wait: 600 }, { cam: { zoom: { lv: 2, at: { x: Math.round((L.heroX + (v === 'A' ? 300 : 210)) / 2), y: 124 }, port: 1 } } });   // 서류를 힐끗
    const away = [{ actor: { id: 'mom', face: 1 }, sfx: 'heart', wait: 650 }, { actor: { id: 'mom', face: -1 }, wait: 200 }];
    if (v === 'C') beats.push(say('hero', L.h1), say('mom', L.m1), say('mom', L.m2), ...away);
    else beats.push(say('mom', L.m1), say('hero', L.h1, { talk: 'talk', after: L.heroAct }), say('mom', L.m2), ...away);
    beats.push(
      { mark: '2.stand', hero: L.heroAct, emote: { who: 'hero', icon: 'sweat', ms: 900 } },
      { hold: { label: L.hold, ms: 1500, decay: 0.006, at: { actor: 'hero' }, onProgress: (k, S, api) => { if (k > 0.5 && S.props[L.prop].frame !== 0) S.props[L.prop].frame = 0; } } },
      { actor: { id: 'mom', anim: 'scold' }, sfx: 'sigh', wait: 650 });
    if (v === 'C') beats.push(say('hero', L.h3, { talk: 'talk', after: L.heroAct }), say('mom', L.m3));
    else beats.push(say('mom', L.m3), say('mom', L.m4));
    beats.push(
      { actor: { id: 'mom', anim: L.momAct } },
      { mark: '3.look', cam: { zoom: { lv: 2, at: { x: L.heroX, y: 130 } } }, actor: { id: 'hero', anim: 'look_down' }, say: { text: L.n4 } },
      { emote: { who: 'hero', icon: 'tangle', ms: 2600 }, say: { who: 'hero', think: true, text: L.t4 } },
      { trans: { type: 'fade', out: true, ms: 600 }, mark: 'end', end: true });
    return {
      id: 'dir.b12_morning', next: 'dir.cut2', start: 'kit', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { kit: (() => { const k = ST.kitM(); k.props = Object.assign({}, k.props, { paper: { sheet: 'prop_redpaper', x: 206, y: 120, z: 11 } }); return k; })() }, // 스토리 보강: 회사 서류(빨간 줄)
      actors: {
        hero: { sheet: 'hero', stage: 'kit', x: L.heroX, dir: v === 'A' ? 1 : 1, anim: 'idle_home', z: 10 },
        mom: { sheet: 'mom', stage: 'kit', x: 360, dir: -1, anim: 'idle_warm', z: 9 },
      },
      beats,
    };
  };

  // =========================================================================
  // cut.2 「깨진 컵, 뒤집힌 그림자」 (바이블 14.2, 14초, 대사 1줄)
  // =========================================================================
  D.scenes['dir.cut2'] = function (ctx) {
    return {
      id: 'dir.cut2', next: 'dir.b12_school', start: 'floor',
      stages: { floor: ST.floorC(), street: ST.streetC() },
      actors: { hero: { sheet: 'hero', stage: 'floor', x: -60, dir: 1, anim: 'idle', z: 1, show: false } },
      beats: [
        // 샷 1: 바닥 하이앵글 — 깨진 조각의 반사면 + 스쳐 가는 빗자루 끝(사각)
        { mark: '1.floor', letterbox: true, cam: { x: 0, zoom: { lv: 1, at: { x: 200, y: 100 } } }, trans: { type: 'fade', out: false, ms: 700 }, par: true },
        { prop: { id: 'broom', show: true, play: 'loop', fps: 5 }, sfx: 'scuff', call: S => tweenProp(S, 'broom', 1600, (p, k) => { p.x = Math.round(300 - 220 * k); }) },
        { prop: { id: 'broom', show: false }, wait: 600 },
        // 샷 2: 반사면 안쪽만 1초간 어젯밤 대합실 컵 15개와 1개로 거꾸로
        { mark: '2.flip', cam: { zoom: { lv: 1, at: { x: 192, y: 96 } } }, wait: 700 },
        { sfx: ['tick', 'heart'], cam: { shake: { amp: 1, ms: 300 } }, call: S => tweenProp(S, 'refl2', 1200, (p, k) => { p.alpha = 0.65 * Math.sin(Math.PI * k); }) },
        { say: { who: 'hero', think: true, text: '(어젯밤이랑 정반대잖아…)' }, actor: { id: 'hero', x: 192, y: 90 } },
        // 샷 3: 문턱 넘는 운동화 → 보도블록, 발걸음이 무겁게 느려지며 페이드
        { mark: '3.shoes', stage: 'street', cam: { x: 0, zoom: { lv: 2, at: { x: 192, y: 118 } } }, sfx: 'thump' },
        { call: S => tweenProp(S, 'shoes', 3200, (p, k) => { p.fps = Math.max(1, 3 - 2 * k); }), wait: 200 },
        { trans: { type: 'fade', out: true, ms: 1400 }, mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // 1→2 ③ real.b12.school — 재민 그림이 칸을 넘음 / 체험: 가위를 들까 말까(어느 쪽이든 재민이 돌아섬)
  // =========================================================================
  D.scenes['dir.b12_school'] = function (ctx) {
    const T = {
      n1: '재민이 그림이 전지 칸보다 조금 커요.',
      sy1: '그냥 끝부분만 조금 잘라서 맞추자.',
      jm1: '그걸 자르자고? 내가 밤새 그린 건데!', // 스토리 보강 B
      sy2: '칸을 넘으면 내일 나 없을 때 다 밀린단 말이야!',
      n3: '주인공이 가위와 그림을 번갈아 봐요.',
      h3: '그게… 잠깐만, 나도 잘…',
      jm2: '너 또 서윤이 눈치만 보지?',
      n4: '재민이가 그림 끝을 안 구겨지게 말아 들고 돌아서요.',
      ask: '가위를 들까?', take: '가위를 든다', leave: '들지 않는다',
    };
    return {
      id: 'dir.b12_school', next: 'dir.b12_night', start: 'cls', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { cls: ST.cls() },
      actors: {
        jaemin: { sheet: 'jaemin_b', stage: 'cls', x: 200, dir: 1, anim: 'hold_drawing', z: 10 }, // 스토리 보강: 손등 반창고(월요일 밤 side.jaemin.1)
        hero: { sheet: 'hero', stage: 'cls', x: 236, dir: -1, anim: 'idle', z: 9 },
        seoyun: { sheet: 'seoyun', stage: 'cls', x: 276, dir: -1, anim: 'idle', z: 10 },
      },
      beats: [
        { mark: '1.draw', letterbox: true, cam: { x: 48, zoom: { lv: 1, at: { x: 236, y: 120 } } }, trans: { type: 'fade', out: false, ms: 900 }, music: { play: 'calm', fade: 2000 }, par: true },
        { wait: 500 },
        { actor: { id: 'jaemin', anim: 'idle' }, prop: { id: 'drawing', show: true, frame: 1 }, sfx: 'rustle', cam: { zoom: { lv: 2, at: { x: 236, y: 122 } } }, wait: 400 },
        { say: { text: T.n1 } },
        { cam: { zoom: { lv: 2, at: { x: 238, y: 122 }, port: 1 } }, actor: { id: 'seoyun', anim: 'point' }, say: { who: 'seoyun', text: T.sy1, talk: 'point', after: 'idle' } }, // 다듬기 v1: 말다툼 2배
        // 스토리 보강 B: 반창고 붙은 손으로 넘친 끝(문방구 골목)을 확 덮어 가림 — 인서트 한 컷 → 짧은 날 선 말 → 서윤 연필심이 뚝
        { actor: { id: 'jaemin', anim: 'grip' }, emote: { who: 'jaemin', icon: 'exclaim', ms: 700 }, sfx: 'cloth', wait: 250 },
        { call: D.INS.show('band', { k: 1, insSleeve: '#F2A65A' }), sfx: 'glint', wait: 900 }, { call: D.INS.hide() },
        { actor: { id: 'jaemin', anim: 'arms_cross' }, say: { who: 'jaemin', text: T.jm1, talk: 'talk', after: 'arms_cross' } },
        { sfx: ['clink', 'heart'], burst: { kind: 'crumb', x: 270, y: 122, n: 4 }, actor: { id: 'seoyun', anim: 'grip' }, emote: { who: 'seoyun', icon: 'exclaim', ms: 600 }, cam: { shake: { amp: 1, ms: 160 } }, wait: 420 },   // 연필심이 뚝
        { cam: { shake: { amp: 1, ms: 180 } }, say: { who: 'seoyun', text: T.sy2, talk: 'talk', after: 'idle' } },
        // 두 친구가 동시에 주인공을 봄 → 소매만 만지작
        { mark: '2.look', actor: [{ id: 'jaemin', anim: 'idle' }, { id: 'seoyun', anim: 'idle' }], emote: [{ who: 'jaemin', icon: 'question', ms: 1000 }, { who: 'seoyun', icon: 'question', ms: 1000 }], cam: { zoom: { lv: 2, at: 'hero' } }, wait: 600 },
        { hero: 'fidget', emote: { who: 'hero', icon: 'sweat', ms: 1000 }, say: { text: T.n3 } },
        { choice: { id: 'scissors', prompt: T.ask, items: [{ label: T.take, value: 'take' }, { label: T.leave, value: 'leave' }] } },
        { branch: 'scissors', cases: {
          take: [{ actor: { id: 'hero', face: 1, anim: 'reach' }, prop: { id: 'scissors', show: false }, sfx: 'clink', emote: { who: 'jaemin', icon: 'heartbreak', ms: 1400 }, wait: 700 }],
          leave: [{ actor: { id: 'hero', anim: 'hands_behind' }, emote: { who: 'seoyun', icon: 'cloud', ms: 1400 }, wait: 700 }],
        } },
        { cam: { zoom: { lv: 1, at: { x: 236, y: 120 } } }, say: { who: 'hero', text: T.h3, talk: 'talk', after: 'fidget', cps: 12 } },
        { actor: { id: 'jaemin', anim: 'sulk' }, say: { who: 'jaemin', text: T.jm2, talk: 'talk', after: 'sulk' } },
        { sfx: 'heart', cam: { dark: 0.35, darkMs: 300, darkR: 0.6 }, wait: 650 }, { cam: { dark: 0, darkMs: 500 } }, // 다듬기 v1: 찔린 말 뒤 정적
        { prop: { id: 'drawing', frame: 0 }, actor: { id: 'jaemin', anim: 'hold_drawing' }, sfx: 'rustle', say: { text: T.n4 } },
        { actor: { id: 'jaemin', walk: { to: 46, speed: 0.6, nowait: true } }, prop: { id: 'drawing', show: false }, cam: { zoom: 0, x: 0 }, emote: { who: 'hero', icon: 'tangle', ms: 2400 } },
        { branch: 'scissors', cases: { take: [{ actor: { id: 'hero', anim: 'look_down' }, prop: { id: 'scissors', show: true } }], leave: [{ actor: { id: 'hero', anim: 'look_down' } }] } },
        { until: S => !S.actors.jaemin.walk },
        { prop: { id: 'doorA', play: 'once', fps: 8 }, sfx: 'slide_door', actor: { id: 'jaemin', show: false }, wait: 500 },
        { actor: { id: 'seoyun', anim: 'sulk' }, emote: { who: 'seoyun', icon: 'dots', ms: 1200 }, wait: 900 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // 1→2 ④ real.b12.night — 돌멩이 차며 귀가, 수첩 한 줄, 다시 컴퓨터 / 체험: 연타해서 돌멩이 차기
  // =========================================================================
  D.scenes['dir.b12_night'] = function (ctx) {
    const T = {
      n1: '주인공이 발끝으로 돌멩이를 툭 차요.',
      n2: '신발 끄는 소리만 골목에 길게 남아요.',
      note: '어젯밤엔 그게 맞다고 골랐는데… 왜 다 반대인 거야.',
      n3: '모니터가 켜지며 푸른 빛이 번져요.',
      kick: '연타해서 돌멩이 차기',
    };
    return {
      id: 'dir.b12_night', next: 'game:ch2', start: 'st',
      stages: { st: ST.st(), room: Object.assign(NIGHT(ST.roomN()), { props: Object.assign(ST.roomN().props, { monitor: { sheet: 'prop_monitor', x: 272, y: 101, z: 6, frame: 0 }, pcTower: { sheet: 'prop_pc_tower', x: 318, y: 101, z: 6, frame: 0 } }), lights: [{ x: 176, y: 72, r: 44, a: 0.16, k: 0.5, col: '#9EB8E8' }, { x: 287, y: 112, r: 44, a: 0, k: 0.4, col: '#7AD8F5', clip: [214, 28, 362, 125], refl: { y: 125, h: 4, a: 0.45 } }, { x: 328, y: 124, r: 3, a: 0, col: '#8BF2AA', dot: '#DCFFE6' }] }) },
      actors: { hero: { sheet: 'hero', stage: 'st', x: 90, dir: 1, anim: 'walk_sad', z: 10 } },
      beats: [
        { mark: '1.stone', letterbox: true, cam: { x: 0, follow: 'hero', lead: 30, k: 0.05, zoom: { lv: 1, at: 'hero' } }, trans: { type: 'fade', out: false, ms: 900 }, par: true },
        { actor: { id: 'hero', walk: { to: 108, speed: 0.4, anim: 'walk_sad', then: 'look_down' } } },
        { mash: { label: T.kick, n: 3, at: { actor: 'hero' }, onHit: (i, S, api) => { const h = S.actors.hero, st = S.props.stone; api.anim(h, 'kick'); api.sfx('scuff'); const x0 = st.x; P.tween(420, k => { st.x = Math.round(x0 + 20 * k); st.y = 147 - Math.round(5 * Math.sin(Math.PI * k)); }); } } },
        { say: { text: T.n1 } },
        { actor: { id: 'hero', walk: { to: 230, speed: 0.36, anim: 'walk_sad' } }, sfx: 'scuff' },
        { say: { text: T.n2 } },
        { trans: { type: 'fade', out: true, ms: 800 } },
        // 밤, 불 꺼진 방 책상 — 노란 수첩에 한 줄, 다시 전원
        { mark: '2.note', stage: 'room', actor: { id: 'hero', stage: 'room', x: 238, face: 1, anim: 'write' }, prop: { id: 'notebook', show: true, frame: 0 }, cam: { x: 64, follow: null, zoom: { lv: 2, at: { x: 250, y: 120 } } } },
        { trans: { type: 'fade', out: false, ms: 700 }, sfx: ['page', 'pencil'] },
        { prop: { id: 'notebook', frame: 1 }, say: { who: 'hero', name: '수첩', text: T.note, cps: 12 } },
        { actor: { id: 'hero', play: 'reach_desk', then: 'sit_chair' }, sfx: 'cd_click', cam: { zoom: { lv: 1, at: { x: 280, y: 116 } } } },
        { prop: [{ id: 'pcTower', frame: 3 }, { id: 'monitor', frame: 1 }], light: [{ i: 2, a: 0.45 }, { i: 1, a: 0.5, flicker: 500 }], sfx: 'crt_on', flash: 0.12, wait: 400 },
        { prop: { id: 'monitor', play: 'loop', fps: 4, range: [2, 4] }, actor: { id: 'hero', anim: 'sit_glow' }, say: { text: T.n3 } },
        { trans: { type: 'iris', out: true, ms: 1000, x: 287, y: 112 }, mark: 'end', end: true },
      ],
    };
  };

  // 다듬기 v1: 살아 있는 배우(눈 깜빡임·숨쉬기)
  ['dir.cut1', 'dir.ch1_open', 'dir.b12_end', 'dir.b12_morning', 'dir.b12_school', 'dir.b12_night'].forEach(id => { const f = D.scenes[id]; D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
  D.CH1 = ['dir.cut1', 'dir.ch1_open'];
  D.B12 = ['dir.b12_end', 'dir.b12_morning', 'dir.cut2', 'dir.b12_school', 'dir.b12_night'];
})();
