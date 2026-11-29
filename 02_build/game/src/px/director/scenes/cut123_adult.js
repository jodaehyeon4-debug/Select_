/* 어른판 cut.1 · cut.2 · cut.3 — 바이블 v5 14.1~14.3(샷 흐름은 어린이판과 같음) + 13절 어른판 차이 + ch1_real_adult.md / ch2_adult_v2.md 의 [컷신] 자리.
 * 무대: cut.1 자취방 책상 정면(노트북 옆 디스크 트레이, 니트 차림 뒷모습) · cut.2 회사 탕비실 바닥 → 사무실 복도 카펫(구두) · cut.3 회의실 유리문 → 어두운 회의실 저울판.
 * 주인공: 집 hero_ah(니트) → 게임 속 hero_a_hat(기관사 모자 + 코트·머플러). 제작자 결정(v2): 어른판도 게임 속에서는 모자를 씀(어린이 hero_d 와 같은 방식)
 *        — cut.1 의 기관사 모자가 머리에 '딱' 내려앉는 순간(두둥) 니트가 코트·머플러로 갈아입혀지고 모자는 그대로 남음. cut.2·cut.3 은 현실 쪽이라 모자 없음(hero_a).
 * 체험: cut.1 길게 눌러 디스크 밀어 넣기 / cut.2 길게 눌러 반사면 들여다보기 / cut.3 어느 쪽으로 반 걸음?(어느 쪽이든 반대편이 들리고 끝내 가운데로)
 * 대사: cut.1 0줄(같은 줄이 real.pro.5 에 이미 있음) · cut.2 속마음 1줄 · cut.3 무대사. 장면 이름은 어린이판과 같고 '@adult' — Director.play('dir.cut1', {mode:'adult'}). */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;
  const tweenProp = (S, id, ms, fn) => { const p = S.props[id]; return P.tween(S.skip ? 1 : ms, k => fn(p, k)); };

  // =========================================================================
  // cut.1@adult 「모니터 너머의 첫 출발」 — 불 꺼진 자취방, 노트북 디스크 트레이
  // =========================================================================
  D.scenes['dir.cut1@adult'] = function (ctx) {
    const HEAD = 150 - 36; // 어른 정수리(발 줄 150)
    const CAP_X = 192, CAP_Y = HEAD; // 모자 소품이 내려앉는 자리 = hero_a_hat look_up 칸의 모자 왼쪽 위(x 200 − 발 20 + 12, 정수리 114)
    return {
      id: 'dir.cut1@adult', next: 'dir.ch1_open', start: 'room',
      stages: {
        room: { w: 384, floor: 150, ambient: 'night', vignette: 0.35, bgColor: '#15182B', motes: { n: 8, col: '#9EB8E8', y0: 36, y1: 142 }, // 다듬기 v1: 밤 공기
          layers: [{ img: 'bg_cut1_room_a', par: 1 }],
          props: { screen: { sheet: 'prop_screen_lap', x: 136, y: 48, z: 3, frame: 0 }, back: { sheet: 'prop_heroback_a', x: 150, y: 110, z: 12, frame: 0 },
            clock: { sheet: 'prop_clock_night', x: 286, y: 22, z: 2, anim: 'loop', fps: 2, tick: true } },
          lights: [{ x: 192, y: 76, r: 70, a: 0, k: 0.45, col: '#7AD8F5' }, { x: 66, y: 64, r: 40, a: 0.14, col: '#9EB8E8' }] },
        glow: { w: 400, floor: 150, ambient: null, bgColor: '#9FD0F0', layers: [{ img: 'bg_cut1_glow', par: 1 }], props: { cap: { sheet: 'prop_cap', x: 195, y: -20, z: 14, show: false } },
          lights: [{ x: 200, y: 110, r: 60, a: 0.35, col: '#FFF6E5' }] },
        ms: Object.assign(D.ST.ms(), {}),
      },
      actors: {
        hero: { sheet: 'hero_ah', stage: 'glow', x: 200, dir: 1, anim: 'idle', z: 10 },
        no: { sheet: 'no', stage: 'ms', x: 150, y: 138, dir: 1, anim: 'idle', z: 9 },
      },
      beats: [
        // 샷 1: 어깨 너머 고정 — 초침·팬 소리 속 정적 → 체험: 길게 눌러 옆 디스크 트레이에 디스크 밀어 넣기 → 딸깍, 화면에 노란 5호차
        { mark: '1.back', letterbox: true, cam: { x: 0, zoom: { lv: 1, at: { x: 194, y: 104 } } }, trans: { type: 'fade', out: false, ms: 1000 }, par: true },
        { sfx: 'tick', wait: 800 }, { sfx: 'tick', prop: { id: 'back', frame: 1 }, wait: 800 }, { sfx: 'tick', prop: { id: 'back', frame: 0 }, wait: 800 },
        { hold: { label: '길게 눌러 디스크 밀어 넣기', ms: 1100, decay: 0.01, at: { x: 246, y: 112 }, onProgress: (k, S) => { S.props.back.frame = k > 0.15 ? 2 : 0; S.props.screen.frame = k > 0.6 ? 3 : 0; } } },
        { prop: [{ id: 'back', frame: 2 }, { id: 'screen', frame: 3 }], sfx: ['tray_open', 'cd_click'], cam: { shake: { amp: 1, ms: 120 } }, wait: 500 },
        { prop: [{ id: 'back', frame: 0 }, { id: 'screen', frame: 1 }], light: { i: 0, a: 0.35 }, sfx: 'crt_on', flash: 0.1, wait: 700 },
        { prop: [{ id: 'screen', frame: 2 }, { id: 'back', frame: 1 }], sfx: 'pc_boot', light: { i: 0, a: 0.45 }, wait: 1400 },
        // 샷 2: 어깨 너머로 노트북 화면 가운데로 가속 줌인(정수 단계) — 벽·책장·코트 걸이가 어둠으로 밀려남
        { mark: '2.zoom', cam: { zoom: { lv: 1, at: { x: 192, y: 80 } }, dark: 0.3, darkMs: 1600, darkR: 0.55 }, sfx: 'whoosh', wait: 1700 },
        { cam: { zoom: { lv: 2, at: { x: 192, y: 76 } }, dark: 0.55, darkMs: 1200, darkR: 0.7 }, light: { i: 0, a: 0.6 }, wait: 1300 },
        { cam: { punch: { lv: 3, ms: 700, at: { x: 192, y: 74 } } }, flash: 0.2, sfx: 'whoosh', wait: 500 },
        { mosaic: { to: 3, ms: 500 }, flash: 0.35, cam: { dark: 0, darkMs: 300 } },
        { stage: 'glow', cam: { x: 0, zoom: 0 }, actor: { id: 'hero', stage: 'glow', x: 200, anim: 'idle' }, mosaic: 10, music: { play: 'station', fade: 1800 } },
        // 샷 3: 빛 속 니트 차림 윤곽이 굵은 도트로(10 → 6 → 3 → 1) → 기관사 모자가 위에서 사뿐히 → 머리에 '딱' 맞게 내려앉는 두둥 + 그 순간 코트·머플러(게임 속 차림), 모자는 쓴 채로
        { mark: '3.pixel', wait: 700 }, { mosaic: 6, sfx: 'blip', wait: 700 }, { mosaic: 3, sfx: 'blip', wait: 700 }, { mosaic: { to: 1, ms: 600 } },
        { emote: { who: 'hero', icon: 'sparkle', ms: 1200 }, cam: { zoom: { lv: 1, at: { x: 200, y: 116 } } }, actor: { id: 'hero', anim: 'look_up' }, wait: 300 },
        // 모자 소품(13×7)은 hero_a_hat look_up 칸의 모자 자리(x 192, y = 정수리 114)에 정확히 내려앉음 → 시트 바꿔도 한 칸도 튀지 않음
        { prop: { id: 'cap', show: true }, sfx: 'sparkle', call: S => tweenProp(S, 'cap', 1300, (p, k) => { p.y = Math.round(-20 + (CAP_Y - -20) * (1 - Math.pow(1 - k, 2))); p.x = CAP_X + Math.round(Math.sin(k * Math.PI * 3) * 3 * (1 - k)); }) },
        { mark: '3.cap', prop: { id: 'cap', show: false }, actor: { id: 'hero', sheet: 'hero_a_hat', anim: 'look_up' }, sfx: ['thump', 'dudung'], cam: { punch: { lv: 2, ms: 420, at: { x: 200, y: HEAD + 6 } }, shake: { amp: 1, ms: 140 } },
          burst: { kind: 'spark', x: 200, y: HEAD + 2, n: 12 }, flash: 0.25, wait: 650 },
        { actor: { id: 'hero', anim: 'look_down' }, sfx: 'glint', wait: 350 },
        { actor: { id: 'hero', play: 'fix_muffler', times: 2, then: 'look_down' }, emote: { who: 'hero', icon: 'question', ms: 1000 } },
        // 샷 4: 남색 기기 테두리 인셋 + 시계 표시등 — 해 질 녘 마음역, 노란 5호차와 노 소장(짧은 줌아웃 후 정지)
        { mark: '4.station', mosaic: { to: 4, ms: 300 } },
        { stage: 'ms', cam: { x: 120, zoom: { lv: 2, at: { x: 214, y: 120 } } }, actor: { id: 'hero', stage: 'ms', x: 214, y: 138, sheet: 'hero_a_hat', anim: 'look_down' }, mosaic: { to: 1, ms: 500 }, sfx: 'clack' },
        { cam: { zoom: { lv: 1, at: { x: 200, y: 118 } } }, sfx: 'clack', wait: 700 },
        { devFrame: { to: 1, ms: 900 }, cam: { zoom: 0 }, sfx: 'tick', wait: 1800 },
        { mark: 'end', end: true, wait: 400 },
      ],
    };
  };

  // =========================================================================
  // cut.2@adult 「깨진 컵, 뒤집힌 그림자」 — 화요일 아침 회사 탕비실 바닥 → 사무실 복도
  // =========================================================================
  D.scenes['dir.cut2@adult'] = function (ctx) {
    const v = (ctx && ctx.vars && ctx.vars['w1-1']) || 'A';
    // 아침 장면 갈래와 같은 바닥: A 원두 유리병 조각(빗자루) · B 깨진 회의용 컵(걸레) · C 엎질러진 물(걸레)
    const debris = v === 'A' ? { sheet: 'prop_jar_broken', x: 206, y: 108, z: 5 } : v === 'B' ? { sheet: 'prop_cups_broken', x: 200, y: 108, z: 5 } : null;
    const tool = v === 'A' ? 'prop_broom_tip' : 'prop_mop_tip';
    const floorProps = { refl: { sheet: 'prop_reflect_a', x: 168, y: 82, z: 3, frame: 0 }, refl2: { sheet: 'prop_reflect_a', x: 168, y: 82, z: 4, frame: 1, alpha: 0 },
      tool: { sheet: tool, x: 300, y: 100, z: 6, show: false }, shoes: { sheet: 'prop_shoes_a', x: 156, y: 100, z: 7, frame: 0, show: false } };
    if (debris) floorProps.debris = debris;
    return {
      id: 'dir.cut2@adult', next: 'dir.b12_school', start: 'floor',
      stages: {
        floor: { w: 384, floor: 150, ambient: null, bgColor: '#808698', layers: [{ img: 'bg_cut2_floor_a', par: 1 }], props: floorProps },
        hall: { w: 384, floor: 150, ambient: 'room', bgColor: '#56607A', layers: [{ img: 'bg_cut2_hall_a', par: 1 }], props: { shoes: { sheet: 'prop_shoes_a', x: 156, y: 100, z: 5, anim: 'loop', fps: 3 } } },
      },
      actors: { hero: { sheet: 'hero_a', stage: 'floor', x: -60, dir: 1, anim: 'idle', z: 1, show: false } },
      beats: [
        // 샷 1: 바닥 하이앵글 — 블라인드 빛 줄무늬 위 조각·웅덩이와 스쳐 가는 빗자루(또는 걸레) 끝
        { mark: '1.floor', letterbox: true, cam: { x: 0, zoom: { lv: 1, at: { x: 200, y: 100 } } }, trans: { type: 'fade', out: false, ms: 700 }, par: true },
        { prop: { id: 'tool', show: true, play: 'loop', fps: 5 }, sfx: v === 'A' ? 'scuff' : 'rustle', call: S => tweenProp(S, 'tool', 1600, (p, k) => { p.x = Math.round(300 - 220 * k); }) },
        { prop: { id: 'tool', show: false }, wait: 600 },
        // 샷 2: 반사면에 굳은 얼굴 → 체험: 길게 눌러 들여다보면 반사면 안쪽만 어젯밤 대합실 컵 15개와 1개로 거꾸로
        { mark: '2.flip', cam: { zoom: { lv: 1, at: { x: 192, y: 96 } } }, wait: 600 },
        { hold: { label: '길게 눌러 반사면 들여다보기', ms: 1300, decay: 0.008, at: { x: 192, y: 96 }, onProgress: (k, S) => { S.props.refl2.alpha = Math.round(0.65 * k * 16) / 16; } } },
        { sfx: ['tick', 'heart'], cam: { shake: { amp: 1, ms: 300 } }, call: S => tweenProp(S, 'refl2', 900, (p, k) => { p.alpha = 0.65 * (1 - k); }) },
        { say: { who: 'hero', think: true, text: '(어젯밤이랑… 정반대잖아…)' }, actor: { id: 'hero', x: 192, y: 97 } },
        // 샷 3: 구두가 탕비실 문턱을 넘어 사무실 복도 카펫으로 — 신발 자리를 고정한 채 바닥만 바뀌는 매치컷, 걸음이 무겁게 느려지며 페이드
        { mark: '3.shoes', prop: [{ id: 'refl', show: false }, { id: 'shoes', show: true, frame: 0 }], cam: { zoom: { lv: 2, at: { x: 192, y: 118 } } }, sfx: 'step', wait: 450 },
        { prop: { id: 'shoes', frame: 1 }, sfx: 'step', wait: 350 },
        { stage: 'hall', cam: { x: 0, zoom: { lv: 2, at: { x: 192, y: 118 } } }, sfx: 'thump' },
        { call: S => tweenProp(S, 'shoes', 3200, (p, k) => { p.fps = Math.max(1, 3 - 2 * k); }), wait: 200 },
        { trans: { type: 'fade', out: true, ms: 1400 }, mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // cut.3@adult 「기울어지는 저울, 엇갈리는 발걸음」 — 회의실 유리문 → 어두운 회의실 저울판(무대사)
  // =========================================================================
  D.scenes['dir.cut3@adult'] = function (ctx) {
    const step = (to, tilt, ms, extra) => Object.assign({ actor: { id: 'hero', walk: { to, speed: 0.3 } }, tilt: { to: tilt, ms }, sfx: 'creak_soft' }, extra || {});
    const toSy = [step(213, -6, 1200, { cam: { pan: { actor: 'hero', off: -62, ms: 1100, nowait: true } } }), { emote: { who: 'jaemin', icon: 'cloud', ms: 1200 }, wait: 500 }];
    const toJm = [step(235, 6, 1500, { sfx: ['creak_soft', 'tick'], cam: { pan: { actor: 'hero', off: 62, ms: 1300, nowait: true } } }), { emote: { who: 'seoyun', icon: 'sweat', ms: 1000 }, wait: 500 }];
    return {
      id: 'dir.cut3@adult', next: 'game:ch3', start: 'door',
      stages: {
        door: { w: 448, floor: 150, ambient: null, vignette: 0.3, bgColor: '#3E4A66',
          layers: [{ img: 'bg_cls_sky', par: 0.15 }, { img: 'bg_meet_room', par: 1 }],
          props: { gdoor: { sheet: 'prop_glass_door', x: 370, y: 92, z: 3, frame: 4 }, barrier: { sheet: 'prop_barrier', x: 334, y: 70, z: 15, show: false, alpha: 0.7 } },
          lights: [{ x: 300, y: 110, r: 60, a: 0.22, k: 0.45, col: '#7AD8F5' }] }, // 밤 자취방 노트북 빛이 낮 회의실 위에 겹침
        scale: { w: 448, floor: 150, ambient: null, vignette: 0.4, bgColor: '#1E1A2E', layers: [{ img: 'bg_cut3_scale_a', par: 1 }],
          props: { ring: { sheet: 'prop_ring_big', x: 176, y: 60, z: 20, show: false } },
          lights: [{ x: 224, y: 120, r: 70, a: 0.18, col: '#7FA6A0' }] },
      },
      actors: {
        hero: { sheet: 'hero_a', stage: 'scale', x: 224, dir: 1, anim: 'idle', z: 10 },
        seoyun: { sheet: 'seoyun_a', stage: 'scale', x: 92, dir: 1, anim: 'idle', z: 9 },
        jaemin: { sheet: 'jaemin_a', stage: 'scale', x: 356, dir: 1, anim: 'arms_cross', z: 9 },
      },
      beats: [
        // 샷 1: 노트북 클릭음 → 회의실 유리 미닫이문이 정면으로 닫힘 + 차단기 막대 실루엣 0.5초
        { mark: '1.door', letterbox: true, cam: { x: 200, zoom: { lv: 2, at: { x: 387, y: 120 } } }, trans: { type: 'fade', out: false, ms: 600 }, tint: { col: '#1E1A2E', a: 0.3 } },
        { sfx: 'cd_click', wait: 600 },
        { call: S => P.tween(S.skip ? 1 : 900, k => { S.props.gdoor.frame = 4 - Math.min(4, Math.floor(k * 5)); }), sfx: 'slide_door' },
        { prop: { id: 'barrier', show: true, play: 'once', fps: 8 }, sfx: ['thump', 'bell'], cam: { shake: { amp: 2, ms: 250 } }, wait: 500 },
        { prop: { id: 'barrier', show: false }, trans: { type: 'fade', out: true, ms: 500 } },
        // 샷 2: 회의실 바닥이 놋쇠 저울판 — 체험: 어느 쪽으로 반 걸음? 어느 쪽이든 반대편이 들리고, 끝내 다른 쪽으로도 끌려감
        { mark: '2.tilt', stage: 'scale', cam: { x: 52, zoom: 0 }, tint: { col: '#1E1A2E', a: 0 }, tilt: { to: 0, pivot: 224 } },
        { trans: { type: 'fade', out: false, ms: 600 }, music: { play: 'tension', fade: 1500 } },
        { emote: { who: 'seoyun', icon: 'dots', ms: 1400 }, wait: 700 },
        { sfx: 'heart', cam: { dark: 0.35, darkMs: 400, darkR: 0.65 }, wait: 300 }, // 다듬기 v1: 고르기 직전 두근 + 가장자리 어둡게
        { choice: { id: 'c3step', prompt: '어느 쪽으로 반 걸음?', items: [{ label: '서윤 선배 쪽', value: 'sy' }, { label: '재민 쪽', value: 'jm' }] } },
        { cam: { dark: 0, darkMs: 400 } },
        { branch: 'c3step', cases: { sy: toSy.concat(toJm), jm: toJm.concat(toSy), default: toSy.concat(toJm) } },
        { actor: { id: 'hero', walk: { to: 224, speed: 0.3, then: 'idle' } }, tilt: { to: 0, ms: 1400 }, sfx: 'tick', cam: { pan: { to: 52, ms: 1200, nowait: true } } },
        // 샷 3: 두 발을 모으고 멈춤 → 발밑 놋쇠 고리 클로즈업 + 테두리 + 달빛 청록
        { mark: '3.ring', emote: { who: 'hero', icon: 'dots', ms: 1000 }, cam: { zoom: { lv: 1, at: { x: 224, y: 140 } } }, sfx: 'heart', wait: 900 },
        { prop: { id: 'ring', show: true }, cam: { zoom: { lv: 2, at: { x: 224, y: 108 } } }, tint: { col: '#2F6E78', a: 0.35, ms: 1200 }, devFrame: { to: 1, ms: 900 }, sfx: 'glint' },
        { wait: 800 },
        { trans: { type: 'fade', out: true, ms: 1000 }, mark: 'end', end: true },
      ],
    };
  };

  D.ADULT_CUTS = ['dir.cut1', 'dir.cut2', 'dir.cut3']; // mode:'adult' 로 재생하면 @adult 가 골라짐
  // 다듬기 v1: 살아 있는 배우(눈 깜빡임·숨쉬기)
  ['dir.cut1@adult', 'dir.cut2@adult', 'dir.cut3@adult'].forEach(id => { const f = D.scenes[id]; if (f) D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
})();
