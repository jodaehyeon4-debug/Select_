/* 2→3 현실 연출(어린이판) — 확정 대본 script/neon/ch2_kid_v2.md(ch2.station.exit, real.b23.end/school/night) · 바이블 14.3 cut.3
 * 흐름: (게임 2장) → dir.b23_end → dir.b23_school → dir.b23_night → dir.cut3 → (게임 3장 저울리역)
 * 체험: 길게 눌러 손바닥 펴 보기 / "가위를 어떻게 할까?"(밀어 두든 그대로 두든 재민이 오해) / 연타해서 '취소 안 됨' 적기 / 길게 눌러 동전 내려놓기 */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;

  const roomN = (on) => ({
    w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.34, bgColor: '#15182B', motes: { n: 10, col: '#9EB8E8', y0: 36, y1: 142 }, // 다듬기 v1: 밤 공기
    layers: [{ img: 'bg_room_night_wall', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
    props: {
      roomDoor: { sheet: 'prop_room_door', x: 48, y: 94, z: 3, frame: 1 },
      clock: { sheet: 'prop_clock_night', x: 116, y: 40, z: 3, anim: 'loop', fps: 2, tick: true },
      cdCase: { sheet: 'prop_cd_case', x: 254, y: 119, z: 7, frame: 2 },
      monitor: on ? { sheet: 'prop_monitor', x: 272, y: 101, z: 6, anim: 'loop', fps: 4, range: [2, 4] } : { sheet: 'prop_monitor', x: 272, y: 101, z: 6, frame: 0 },
      pcTower: { sheet: 'prop_pc_tower', x: 318, y: 101, z: 6, frame: on ? 3 : 0 },
      coin: { sheet: 'prop_coin', x: 304, y: 121, z: 8, anim: 'loop', fps: 2, show: false },
      notebook: { sheet: 'prop_notebook', x: 250, y: 122, z: 7, frame: 3, show: false },
    },
    lights: [{ x: 176, y: 72, r: 44, a: 0.16, k: 0.5, col: '#9EB8E8' }, { x: 287, y: 112, r: 44, a: on ? 0.42 : 0, k: 0.4, col: '#7AD8F5', clip: [214, 28, 362, 125], refl: { y: 125, h: 4, a: 0.45 } }, { x: 328, y: 124, r: 3, a: on ? 0.45 : 0, col: '#8BF2AA', dot: '#DCFFE6' }],
    beams: [{ x0: 152, x1: 202, x0b: 190, x1b: 252, y0: 48, y1: 150, a: 0.14, dust: 14 }],
  });

  // ① ch2.station.exit + real.b23.end — 별빛이 멈추고 모니터가 저절로 꺼짐 / 체험: 길게 눌러 손바닥 펴 보기
  D.scenes['dir.b23_end'] = function (ctx) {
    const T = { n1: '간이역의 별빛이 천천히 멈춰 서요.', n2: '툭, 모니터 화면이 저절로 꺼져요.', n3: '방문은 닫혀 있고 집 안은 조용해요.', n4: '빈 손바닥에 차가운 동전 느낌이 남은 것 같아요.', palm: '길게 눌러 손바닥 펴 보기' };
    return {
      id: 'dir.b23_end', next: 'dir.b23_school', start: 'room',
      stages: { room: roomN(true) },
      actors: { hero: { sheet: 'hero', stage: 'room', x: 238, dir: 1, anim: 'sit_glow', z: 10 } },
      beats: [
        { mark: '1.stop', letterbox: true, devFrame: 1, cam: { x: 100, zoom: { lv: 2, at: { x: 287, y: 112 } } }, trans: { type: 'fade', out: false, ms: 600 }, tint: { col: '#24304A', a: 0.3 } },
        { devFrame: { to: 0, ms: 700 }, say: { text: T.n1 } }, // 검수 v4: 현실 방이 보이는 첫 줄 동안 게임 테두리·배지를 바로 거둠
        { sfx: 'thump', prop: { id: 'monitor', frame: 0 }, light: [{ i: 1, a: 0 }, { i: 2, a: 0 }], tint: { col: '#24304A', a: 0, ms: 700 } },
        { wait: 500 }, // 다듬기 v1: 화면이 꺼진 뒤 어둠 속 정적(초침만)
        { cam: { zoom: { lv: 1, at: { x: 262, y: 118 } } }, actor: { id: 'hero', anim: 'sit_chair' }, say: { text: T.n2 } },
        { cam: { zoom: 0, x: 0 }, say: { text: T.n3 } },
        { mark: '2.palm', cam: { zoom: { lv: 2, at: { x: 244, y: 120 } } }, actor: { id: 'hero', anim: 'sit_palm_open' }, // 검수 v4: 편 손바닥 전용 칸(손가락·엄지)
          emote: { who: 'hero', icon: 'dots', ms: 1000 } },
        { hold: { label: T.palm, ms: 1300, decay: 0.008, at: { actor: 'hero' }, onProgress: (k, S) => { S.cam.dark = 0.35 * k; S.cam.darkR = 0.65; } } },
        { cam: { dark: 0, darkMs: 400 }, emote: { who: 'hero', icon: 'cloud', ms: 1400 }, sfx: 'clink', say: { text: T.n4 } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ② real.b23.school — 수요일 오후 교실 / 체험: 가위를 어떻게 할까?(무엇을 골라도 재민이 오해) + 연타해서 '취소 안 됨' 적기
  D.scenes['dir.b23_school'] = function (ctx) {
    const T = {
      cap: '[수요일 오후 · 5학년 교실]',
      n1: '주머니 속 가게 동전이 신호소 동전처럼 차가워요.',
      sy1: '나 오늘 병원 가야 해서 먼저 조퇴해야 해.', sy2: '재민이 그림은 넘치는 끝만 좀 정리해 줘.',
      n2: '전지를 보자 위아래 버튼판이 잠깐 겹쳐요.', n3: '가위를 밀어 두고 접힌 그림 끝을 살며시 펴요.',
      jm1: '너 지금 서윤이 말대로 자르려 했지?', jm2: '나 없을 때 내 그림 잘라 버리려던 거잖아!', // 스토리 보강 B
      h1: '아니야, 재민아! 자르려던 게 아니라 펴 보려—', jm3: '너까지 이러면 나 할 말 없어. 마음대로 해.',
      n4: '문 닫히는 소리가 철길 차단기처럼 울려요.', n5: "주인공이 수첩에 '취소 안 됨'이라 적어요.",
      ask: '가위를 어떻게 할까?', o1: '가위를 밀어 둔다', o2: '그대로 둔다', write: '연타해서 수첩에 적기',
    };
    return {
      id: 'dir.b23_school', next: 'dir.b23_night', start: 'cls', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { cls: {
        w: 448, floor: 150, ambient: 'room', wood: true, vignette: 0.12, bgColor: '#2D223E', motes: { n: 14, col: '#FBE3A6', y0: 30, y1: 140 },
        layers: [{ img: 'bg_cls_sky', par: 0.15 }, { img: 'bg_cls_room', par: 1 }, { img: 'bg_cls_fg', par: 1.25, front: true }],
        props: {
          doorA: { sheet: 'prop_cls_door', x: 32, y: 94, z: 3 }, doorB: { sheet: 'prop_cls_door', x: 388, y: 94, z: 3 },
          map: { sheet: 'prop_map', x: 196, y: 121, z: 6, frame: 1 },
          drawing: { sheet: 'prop_drawing', x: 214, y: 120, z: 7, frame: 0 },
          scissors: { sheet: 'prop_scissors', x: 237, y: 122, z: 7 }, // 검수 v4: 7×5 로 줄어 1칸 내림(책상 윗면)
          note: { sheet: 'prop_note', x: 256, y: 121, z: 7, show: false },
          notebook: { sheet: 'prop_notebook', x: 228, y: 122, z: 7, frame: 0, show: false },
          plate: { sheet: 'prop_btnplate', x: 222, y: 70, z: 15, show: false, alpha: 0.75 },
          barrier: { sheet: 'prop_barrier', x: 40, y: 80, z: 15, show: false, alpha: 0.6 },
          clock: { sheet: 'prop_clock_night', x: 196, y: 24, z: 3, anim: 'loop', fps: 2, tick: true },
        },
        lights: [{ x: 110, y: 78, r: 46, a: 0.22, k: 0.5, col: '#FFF0C8' }, { x: 294, y: 78, r: 46, a: 0.22, k: 0.5, col: '#FFF0C8' }],
        beams: [{ x0: 78, x1: 142, x0b: 124, x1b: 196, y0: 42, y1: 150, a: 0.2, dust: 18 }, { x0: 262, x1: 326, x0b: 308, x1b: 378, y0: 42, y1: 150, a: 0.18, dust: 14 }],
      } },
      actors: {
        hero: { sheet: 'hero', stage: 'cls', x: 222, dir: 1, anim: 'sit_desk', z: 9 },
        seoyun: { sheet: 'seoyun', stage: 'cls', x: 402, dir: -1, anim: 'idle', z: 10, show: false },
        jaemin: { sheet: 'jaemin_b', stage: 'cls', x: 46, dir: 1, anim: 'idle', z: 10, show: false }, // 스토리 보강: 반창고(너덜)
      },
      beats: [
        { mark: '1.coin', letterbox: true, cam: { x: 48, zoom: { lv: 1, at: { x: 230, y: 120 } } }, trans: { type: 'fade', out: false, ms: 900 }, caption: { text: T.cap, ms: 2800 }, music: { play: 'calm', fade: 2000 }, par: true },
        { wait: 1200 },
        { emote: { who: 'hero', icon: 'dots', ms: 1400 }, sfx: 'clink', say: { text: T.n1 } },
        // 서윤이 와서 시계를 보고 쪽지를 두고 급히 나감
        { mark: '2.seoyun', prop: { id: 'doorB', play: 'once', fps: 8 }, sfx: 'slide_door', actor: { id: 'seoyun', show: true, walk: { to: 262, speed: 0.6 } } },
        { prop: { id: 'doorB', frame: 0 }, actor: { id: 'hero', face: 1, anim: 'sit_chair' }, emote: { who: 'seoyun', icon: 'sweat', ms: 900 } },
        { sfx: 'tick', wait: 300 }, { sfx: 'tick', actor: { id: 'seoyun', anim: 'grip' }, wait: 300 }, // 스토리 보강 B: 손목시계를 두 번 연달아 확인(옆주머니에 예약증·시간표)
        { actor: { id: 'seoyun', anim: 'talk' }, cam: { zoom: { lv: 2, at: { x: 242, y: 122 } } }, say: { who: 'seoyun', text: T.sy1, talk: 'talk', after: 'point' } }, // 검수: 대화는 2배(1배 원경에선 인물이 작음)
        { prop: { id: 'note', show: true }, sfx: ['rustle', 'thump'], say: { who: 'seoyun', text: T.sy2, talk: 'point', after: 'idle' } },
        { call: D.INS.show('hiliter', { k: 1 }), sfx: 'glint', wait: 800 }, { call: D.INS.hide() }, // 노란 형광펜 묻은 손끝 · 시간표(서윤의 화요일 밤)
        { actor: { id: 'seoyun', walk: { to: 402, speed: 0.75 } }, cam: { zoom: { lv: 1, at: { x: 262, y: 120 } } } },
        { actor: { id: 'seoyun', show: false }, prop: { id: 'doorB', play: 'once', fps: 10 }, sfx: 'slide_door', wait: 400 },
        // 전지 위로 2장 차단기 버튼판이 1초 겹침
        { mark: '3.plate', prop: [{ id: 'doorB', frame: 0 }, { id: 'plate', show: true }], tint: { col: '#2F4A5C', a: 0.35 }, sfx: 'tick', cam: { zoom: { lv: 2, at: { x: 232, y: 110 } } }, say: { text: T.n2 } },
        { prop: { id: 'plate', show: false }, tint: { col: '#2F4A5C', a: 0, ms: 400 }, wait: 300 },
        { choice: { id: 'b23_scissors', prompt: T.ask, items: [{ label: T.o1, value: 'push' }, { label: T.o2, value: 'keep' }] } },
        { branch: 'b23_scissors', cases: {
          push: [{ actor: { id: 'hero', play: 'reach_desk', then: 'sit_desk' }, call: S => P.tween(S.skip ? 1 : 500, k => { S.props.scissors.x = Math.round(237 + 10 * k); }), sfx: 'clink' }],
          keep: [{ hero: 'sit_desk', emote: { who: 'hero', icon: 'dots', ms: 900 }, wait: 500 }],
        } },
        { prop: { id: 'drawing', frame: 1 }, sfx: 'rustle', actor: { id: 'hero', play: 'brush_crumbs', then: 'sit_desk' }, say: { text: T.n3 } },
        // 드르륵 — 재민이 들어와 손과 가위를 보고 굳음
        { mark: '4.jaemin', cam: { zoom: { lv: 1, at: { x: 170, y: 120 } } }, prop: { id: 'doorA', play: 'once', fps: 8 }, sfx: 'slide_door', actor: { id: 'jaemin', show: true, walk: { to: 190, speed: 0.6 } } },
        { prop: { id: 'doorA', frame: 0 }, actor: { id: 'jaemin', anim: 'arms_cross' }, emote: { who: 'jaemin', icon: 'exclaim', ms: 1000 }, cam: { shake: { amp: 1, ms: 200 } } },
        { wait: 350 }, { actor: { id: 'hero', face: -1, anim: 'sit_chair' }, sfx: ['chair', 'heart'], wait: 300 }, // 다듬기 v1: 굳었다가 돌아봄(반응 지연) + 두근
        { actor: { id: 'jaemin', anim: 'grip' }, sfx: 'cloth', wait: 300 }, // 스토리 보강 B: 반창고 붙은 손으로 문틀을 꽉
        { cam: { zoom: { lv: 2, at: { x: 206, y: 122 }, port: 1 } }, say: { who: 'jaemin', text: T.jm1, talk: 'grip', after: 'grip' } }, // 재민·주인공 2인 구도
        { say: { who: 'jaemin', text: T.jm2, talk: 'talk', after: 'arms_cross' } },
        { emote: { who: 'hero', icon: 'sweat', ms: 900 }, say: { who: 'hero', text: T.h1, talk: 'sit_chair', cps: 20 } },
        { actor: { id: 'jaemin', anim: 'look_away' }, sfx: 'heart', wait: 500 }, // 시선을 바닥에 툭
        { say: { who: 'jaemin', text: T.jm3, talk: 'look_away', after: 'look_away' } },
        { cam: { zoom: { lv: 1, at: { x: 170, y: 120 } } }, actor: { id: 'jaemin', walk: { to: 46, speed: 0.7 } } },
        // 미닫이문 탁 + 차단기 '땡'(겹침)
        { prop: [{ id: 'doorA', play: 'once', fps: 12 }, { id: 'barrier', show: true, play: 'once', fps: 6 }], actor: { id: 'jaemin', show: false }, sfx: ['slide_door', 'bell'], cam: { shake: { amp: 2, ms: 300 } }, flash: 0.15, wait: 600 },
        { prop: [{ id: 'barrier', show: false }, { id: 'doorA', frame: 0 }], say: { text: T.n4 } },
        { mark: '5.note', cam: { zoom: { lv: 2, at: { x: 230, y: 120 } } }, actor: { id: 'hero', face: 1, anim: 'write' }, prop: { id: 'notebook', show: true, frame: 0 } },
        { mash: { label: T.write, n: 4, at: { actor: 'hero' }, onHit: (i, S, api) => { api.sfx('pencil'); api.anim(S.actors.hero, 'write'); if (i >= 4) S.props.notebook.frame = 1; } } },
        { say: { text: T.n5 } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ③ real.b23.night — 동전을 모니터 옆에 두고 다시 컴퓨터 / 체험: 길게 눌러 동전 내려놓기
  D.scenes['dir.b23_night'] = function (ctx) {
    const T = { n1: '동전을 모니터 옆에 두고 수첩 앞장을 넘겨요.', t1: '(가위부터 치웠더라면…\n이제 취소도 안 되는데…)', put: '길게 눌러 동전 내려놓기' };
    return {
      id: 'dir.b23_night', next: 'dir.cut3', start: 'room',
      stages: { room: roomN(false) },
      actors: { hero: { sheet: 'hero', stage: 'room', x: 238, dir: 1, anim: 'sit_palms', z: 10 } },
      beats: [
        { mark: '1.coin', letterbox: true, cam: { x: 64, zoom: { lv: 1, at: { x: 262, y: 118 } } }, trans: { type: 'fade', out: false, ms: 800 }, par: true },
        { wait: 600 },
        { hold: { label: T.put, ms: 1100, decay: 0.01, at: { x: 304, y: 112 }, onProgress: (k, S, api) => { if (k > 0.9 && !S.props.coin.show) { S.props.coin.show = true; api.sfx('clink'); } } } },
        { actor: { id: 'hero', anim: 'write' }, prop: { id: 'notebook', show: true, frame: 3 }, sfx: 'rustle', say: { text: T.n1 } },
        { cam: { zoom: { lv: 2, at: { x: 250, y: 118 } } }, emote: { who: 'hero', icon: 'tangle', ms: 2600 }, actor: { id: 'hero', anim: 'sit_chair' }, say: { who: 'hero', think: true, text: T.t1 } },
        { actor: { id: 'hero', play: 'reach_desk', then: 'sit_chair' }, sfx: 'cd_click', cam: { zoom: { lv: 1, at: { x: 280, y: 116 } } } },
        { prop: [{ id: 'pcTower', frame: 3 }, { id: 'monitor', frame: 1 }], light: [{ i: 2, a: 0.45 }, { i: 1, a: 0.5, flicker: 500 }], sfx: 'crt_on', flash: 0.12, wait: 400 },
        { prop: { id: 'monitor', play: 'loop', fps: 4, range: [2, 4] }, actor: { id: 'hero', anim: 'sit_glow' }, wait: 700 },
        { trans: { type: 'fade', out: true, ms: 600 }, mark: 'end', end: true },
      ],
    };
  };

  // cut.3 「기울어지는 저울, 엇갈리는 발걸음」 (바이블 14.3, 18초, 무대사)
  D.scenes['dir.cut3'] = function (ctx) {
    return {
      id: 'dir.cut3', next: 'game:ch3', start: 'door',
      stages: {
        door: { w: 448, floor: 150, ambient: null, vignette: 0.3, bgColor: '#2D223E',
          layers: [{ img: 'bg_cls_sky', par: 0.15 }, { img: 'bg_cls_room', par: 1 }],
          props: { doorA: { sheet: 'prop_cls_door', x: 32, y: 94, z: 3, frame: 4 }, barrier: { sheet: 'prop_barrier', x: 30, y: 70, z: 15, show: false, alpha: 0.7 } } },
        scale: { w: 448, floor: 150, ambient: null, vignette: 0.4, bgColor: '#1E1A2E', layers: [{ img: 'bg_cut3_scale', par: 1 }],
          props: { ring: { sheet: 'prop_ring_big', x: 176, y: 60, z: 20, show: false } },
          lights: [{ x: 224, y: 120, r: 70, a: 0.18, col: '#7FA6A0' }] },
      },
      actors: {
        hero: { sheet: 'hero', stage: 'scale', x: 224, dir: 1, anim: 'idle_home', z: 10 },
        seoyun: { sheet: 'seoyun', stage: 'scale', x: 92, dir: 1, anim: 'idle', z: 9 },
        jaemin: { sheet: 'jaemin', stage: 'scale', x: 356, dir: 1, anim: 'hold_drawing', z: 9 },
      },
      beats: [
        // 샷 1: 교실 미닫이문이 정면으로 닫힘 + 차단기 막대 실루엣 0.5초
        { mark: '1.door', letterbox: true, cam: { x: 0, zoom: { lv: 2, at: { x: 46, y: 120 } } }, trans: { type: 'fade', out: false, ms: 600 }, tint: { col: '#1E1A2E', a: 0.3 } },
        { sfx: 'cd_click', wait: 600 },
        { call: S => P.tween(S.skip ? 1 : 900, k => { S.props.doorA.frame = 4 - Math.min(4, Math.floor(k * 5)); }), sfx: 'slide_door' },
        { prop: { id: 'barrier', show: true, play: 'once', fps: 8 }, sfx: ['thump', 'bell'], cam: { shake: { amp: 2, ms: 250 } }, wait: 500 },
        { prop: { id: 'barrier', show: false }, trans: { type: 'fade', out: true, ms: 500 } },
        // 샷 2: 교실 바닥이 놋쇠 저울판 — 주인공이 반 걸음 옮길 때마다 반대편이 들림(±6도)
        { mark: '2.tilt', stage: 'scale', cam: { x: 52, zoom: 0 }, tint: { col: '#1E1A2E', a: 0 }, tilt: { to: 0, pivot: 224 } },
        { trans: { type: 'fade', out: false, ms: 600 }, music: { play: 'tension', fade: 1500 } },
        { actor: { id: 'seoyun', anim: 'idle' }, emote: { who: 'seoyun', icon: 'dots', ms: 1400 }, actor2: null, wait: 600 },
        { actor: { id: 'hero', walk: { to: 216, speed: 0.3 } }, tilt: { to: -6, ms: 1200 }, sfx: 'creak_soft' },
        { emote: { who: 'jaemin', icon: 'cloud', ms: 1200 }, wait: 500 },
        { actor: { id: 'hero', walk: { to: 232, speed: 0.3 } }, tilt: { to: 6, ms: 1500 }, sfx: ['creak_soft', 'tick'] },
        { emote: { who: 'seoyun', icon: 'sweat', ms: 1000 }, wait: 500 },
        { actor: { id: 'hero', walk: { to: 224, speed: 0.3, then: 'idle_home' } }, tilt: { to: 0, ms: 1400 }, sfx: 'tick' },
        // 샷 3: 두 발을 모으고 멈춤 → 발밑 놋쇠 고리 클로즈업 + 테두리 + 달빛 청록
        { mark: '3.ring', emote: { who: 'hero', icon: 'dots', ms: 1000 }, cam: { zoom: { lv: 1, at: { x: 224, y: 140 } } }, sfx: 'heart', wait: 900 }, // 다듬기 v1: 멈춰 선 순간 두근 한 번
        { prop: { id: 'ring', show: true }, cam: { zoom: { lv: 2, at: { x: 224, y: 108 } } }, tint: { col: '#2F6E78', a: 0.35, ms: 1200 }, devFrame: { to: 1, ms: 900 }, sfx: 'glint' },
        { wait: 800 },
        { trans: { type: 'fade', out: true, ms: 1000 }, mark: 'end', end: true },
      ],
    };
  };

  // 다듬기 v1: 살아 있는 배우(눈 깜빡임·숨쉬기)
  ['dir.b23_end', 'dir.b23_school', 'dir.b23_night', 'dir.cut3'].forEach(id => { const f = D.scenes[id]; D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
  D.B23 = ['dir.b23_end', 'dir.b23_school', 'dir.b23_night', 'dir.cut3'];
})();
