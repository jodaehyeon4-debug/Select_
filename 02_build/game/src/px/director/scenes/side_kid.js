/* 인물 시점 짧은 장면(어린이판 7개) — 대본 script/neon/story_depth_v1.md 파트 Ⅰ A절 (대사 원문 그대로, '(속)' 줄은 생각 풍선)
 *  지우가 모르는 사이의 일 → 장면 시작마다 표식 [인물 · 시간 · 장소] + 필름 테두리·모서리 디더(D.SIDE.wrap) · 체험 1개씩(길게 누르기 → 인서트 클로즈업 D.INS)
 *  dir.side_mom_1 · side_jaemin_1 · side_seoyun_1 · side_jaemin_2 · side_shop_1 · side_seoyun_2 · side_mom_2
 *  배치(0.2절): 이 파일 끝에서 D.B12 · B23 · B34 · B45 에 끼워 넣음(장 사이 묶음 배열 정의는 각 파일 그대로).
 *  설정(코디네이터): 재민 = 사촌 배웅 뒤 열 오른 동생 돌봄 / 서윤 병원 = 병명 없이 예약증·약 봉투만. */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  const LIFE = () => D.LIFE || { breath() { }, exhale() { }, shiver() { }, birds() { }, tick() { }, draw() { } };
  // {N}[이/가] → 받침에 맞는 조사(별명 뒤)
  const NK = (nick, s) => { const l = nick.charCodeAt(nick.length - 1); const bat = l >= 0xAC00 && l <= 0xD7A3 && (l - 0xAC00) % 28 !== 0; return s.replace(/\{N\}(?:\[([^\/\]]*)\/([^\]]*)\])?/g, (m, a, b) => nick + (a == null ? '' : bat ? a : b)); };
  const S_ = () => D.SIDE, I_ = () => D.INS;
  const N = (t, x) => S_().N(t, x), Th = (w, t, x) => S_().Th(w, '(' + t + ')', x), Sy = (w, n, t, x, o) => S_().Sy(w, n, t, x, o);
  const holdIns = (label, ms, at, sfxEvery) => ({ hold: { label, ms: ms || 1600, decay: 0.006, at: at || { x: 0, y: 0 }, onProgress: (k, S, api) => { I_().k(S, k); if (sfxEvery) { const n = Math.floor(k / 0.14); if (n !== S.vw) { S.vw = n; if (k < 1) api.sfx(sfxEvery); } } } } });

  // ───────── 장면 단 ─────────
  const kitN = () => ({ w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.42, bgColor: '#141626', motes: { n: 8, col: '#FFE1A8', y0: 60, y1: 130 },
    layers: [{ img: 'bg_kit_wall', par: 1 }, { img: 'bg_kit_fg', par: 1.2, front: true }],
    props: { paper: { sheet: 'prop_redpaper', x: 196, y: 120, z: 11 }, pills: { sheet: 'prop_pills', x: 216, y: 122, z: 11 }, clock: { sheet: 'prop_clock_night', x: 300, y: 40, z: 3, anim: 'loop', fps: 2, tick: true } },
    lights: [{ x: 208, y: 104, r: 40, a: 0.34, k: 0.6, col: '#FFE1A8' }], bulbs: [{ x: 208, y: 8, len: 40, per: 3200, base: 0.2 }] });
  const hallN = () => ({ w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.45, bgColor: '#0F1120', layers: [{ img: 'bg_hall_kitchen', par: 1 }],
    lights: [{ x: 228, y: 104, r: 40, a: 0.22, k: 0.5, col: '#F7C77E' }, { x: 26, y: 142, r: 34, a: 0.3, k: 0.5, col: '#7AD8F5', pulse: true }, { x: 30, y: 110, r: 22, a: 0, col: '#BFE3F2' }] });
  const roomJ = (dusk) => ({ w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.36, bgColor: '#15182B', motes: { n: 10, col: dusk ? '#E9B8A8' : '#9EB8E8', y0: 36, y1: 142 },
    layers: [{ img: 'bg_room_jaemin', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
    props: { sib: { sheet: 'prop_sibling', x: 168, y: 136, z: 6, frame: 0, show: !dusk }, paper: { sheet: 'prop_drawing', x: 232, y: 143, z: 7, frame: 0, show: false },
      roll: { sheet: 'prop_roll', x: 232, y: 140, z: 7, frame: 0, show: false }, clock: { sheet: 'prop_clock_night', x: 70, y: 40, z: 3, anim: 'loop', fps: 2, tick: true },
      phone: { sheet: 'prop_phone_down', x: 318, y: 129, z: 8, show: false }, crumple: { sheet: 'prop_crumple', x: 250, y: 144, z: 8, show: false } },
    lights: [{ x: 116, y: 70, r: 44, a: dusk ? 0.24 : 0.16, k: 0.5, col: dusk ? '#E9A0A0' : '#9EB8E8' }, { x: 312, y: 116, r: 40, a: dusk ? 0 : 0.3, k: 0.5, col: '#F7C77E' }],
    beams: [{ x0: 92, x1: 140, x0b: 128, x1b: 190, y0: 46, y1: 150, a: dusk ? 0.2 : 0.12, dust: 10 }] });
  const roomS = () => ({ w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.36, bgColor: '#141A2E', motes: { n: 8, col: '#9EB8E8', y0: 36, y1: 142 },
    layers: [{ img: 'bg_room_seoyun', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
    props: { table: { sheet: 'prop_timetable', x: 248, y: 58, z: 3, frame: 0 }, appt: { sheet: 'prop_appt', x: 274, y: 62, z: 3 }, clock: { sheet: 'prop_clock_night', x: 196, y: 40, z: 3, anim: 'loop', fps: 2, tick: true },
      note: { sheet: 'prop_postit', x: 286, y: 121, z: 8, show: false } },
    lights: [{ x: 316, y: 108, r: 46, a: 0.4, k: 0.55, col: '#FFF0C8', clip: [222, 60, 384, 128], refl: { y: 127, h: 3, a: 0.4 } }, { x: 93, y: 70, r: 38, a: 0.12, col: '#9EB8E8' }] });
  const shopN = () => ({ w: 448, floor: 150, ambient: 'night', wood: true, vignette: 0.42, bgColor: '#140F1C', motes: { n: 14, col: '#FBE3A6', y0: 24, y1: 146 },
    layers: [{ img: 'bg_in_wall', par: 1 }, { img: 'bg_in_fg', par: 1.25, front: true }],
    props: { pend: { sheet: 'prop_pendulum', x: 348, y: 72, z: 3, anim: 'loop', fps: 4, tick: true }, watch: { sheet: 'prop_pocketwatch', x: 294, y: 116, z: 6, frame: 0, show: false } },
    lights: [{ x: 392, y: 118, r: 40, a: 0.42, k: 0.5, col: '#F2A65A' }, { x: 270, y: 110, r: 30, a: 0.2, col: '#F7C77E' }, { x: 70, y: 76, r: 44, a: 0.08, col: '#9EB8E8' }] });
  const street = () => ({ w: 640, floor: 150, ambient: 'wind', bgColor: '#3E4A66', camX: 140, vignette: 0.22,
    layers: [{ img: 'bg_ex_sky', par: 0.12 }, { img: 'bg_ex_far', par: 0.45 }, { img: 'bg_ex_main', par: 1 }, { img: 'bg_ex_fg', par: 1.3, front: true }],
    props: { stop: { sheet: 'prop_busstop', x: 300, y: 94, z: 4 }, bench: { sheet: 'prop_bench', x: 236, y: 138, z: 5 }, med: { sheet: 'prop_medbag', x: 262, y: 131, z: 7 } },
    lights: [{ x: 300, y: 70, r: 60, a: 0.1, col: '#C3CEDF' }] });
  const alley = (lit) => ({ w: 400, floor: 150, bgColor: '#151A30', ambient: 'wind', vignette: 0.3, camX: 40,
    layers: [{ img: 'bg_real_alley_dusk', par: 1 }],
    props: { box: { sheet: 'prop_fruitbox', x: 120, y: 136, z: 5, show: !lit } },
    lights: [{ x: 199, y: 40, r: 64, a: lit ? 0 : 0.18, k: 0.5, col: '#F7C77E' }, { x: 210, y: 146, r: 50, a: lit ? 0 : 0.14, k: 0.5, col: '#F2A65A' }] });
  const genkan = () => ({ w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.3, bgColor: '#2E2334', camX: 0, layers: [{ img: 'bg_genkan', par: 1 }],
    props: { bag: { sheet: 'prop_bag_tang', x: 250, y: 137, z: 8, show: false }, clock: { sheet: 'prop_clock_night', x: 300, y: 44, z: 3, anim: 'loop', fps: 2, tick: true } },
    lights: [{ x: 200, y: 60, r: 60, a: 0.22, col: '#FFE1A8' }] });

  // 어른판인데 '@adult' 판이 아직 없으면 어린이 장면을 틀지 않고 바로 끝냄(본편 묶음 배열은 어린이·어른 공용)
  const reg = (id, fn) => { D.scenes[id] = ctx => (ctx && ctx.mode === 'adult') ? { id, start: 'x', stages: { x: { w: 384, floor: 150, layers: [] } }, actors: {}, beats: [{ end: true }] } : S_().wrap(fn(ctx)); };

  // ① side.mom.1 — 엄마의 월요일 밤 (real.b12.end 뒤 / real.b12.morning 앞)
  reg('dir.side_mom_1', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_mom_1', next: 'dir.b12_morning', start: 'kit', stages: { kit: kitN(), hall: hallN() },
      actors: { mom: { sheet: 'mom', stage: 'kit', x: 186, dir: 1, anim: 'sit_talk', z: 10 } },
      beats: [
        S_().open('[엄마의 월요일 밤 · 부엌 식탁]', { cam: { x: 20, zoom: { lv: 1, at: { x: 200, y: 112 } } }, tint: { col: '#141A34', a: 0.58 }, music: { stop: true, fade: 600 } }),
        { wait: 900 }, { emote: { who: 'mom', icon: 'sigh', ms: 1200 }, sfx: 'sigh', wait: 500 },
        N('식탁 위 서류에 빨간 줄이 길게 그여 있어요.', { cam: { zoom: { lv: 2, at: { x: 204, y: 118 } } } }),
        N('엄마가 손목을 천천히 주무르며 한숨을 쉬어요.', { cam: { zoom: { lv: 2, at: { x: 192, y: 122 } } }, sfx: 'cloth' }),
        Th('mom', '숫자 하나 잘못 적어서 하루 종일 혼났네…'),
        Th('mom', '내일 아침에 또 팀장님 얼굴을 어떻게 보나…'),
        N('엄마가 서랍에서 살구색 파스를 하나 꺼내요.', { sfx: 'rustle' }),
        N('종이 껍질을 떼어 내는 손끝이 조금 떨려요.'),
        // 체험: 손목에 파스 붙이기(인서트 클로즈업)
        { mark: '2.patch', call: I_().show('patch', { insSleeve: '#8FB8B0' }), sfx: 'page', wait: 300 },
        holdIns('길게 눌러 파스 붙이기', 1700, { x: 200, y: 110 }, 'cloth'),
        { sfx: 'whoosh', wait: 700 }, { call: I_().hide(), wait: 200 },
        { sfx: 'clink', emote: { who: 'mom', icon: 'dots', ms: 1200 }, wait: 600 },
        N('엄마가 빨간 펜을 들고 숫자를 천천히 고쳐요.', { sfx: 'pencil' }),
        N('벽시계가 어느새 새벽 두 시를 가리키고 있어요.', { cam: { zoom: { lv: 2, at: { x: 290, y: 70 } } }, sfx: 'tick' }),
        { cam: { zoom: { lv: 1, at: { x: 200, y: 112 } } }, actor: { id: 'mom', anim: 'stand' }, sfx: 'chair', wait: 500 },
        N('엄마가 빈 물컵을 씻으려 자리에서 일어나요.', { actor: { id: 'mom', walk: { to: 120, anim: 'walk', speed: 0.5, nowait: true } } }),
        { trans: { type: 'fade', out: true, ms: 400 } },
        { mark: '3.hall', stage: 'hall', actor: { id: 'mom', stage: 'hall', x: 300, face: -1, anim: 'walk' }, cam: { x: 0, zoom: { lv: 1, at: { x: 150, y: 118 } } }, trans: { type: 'fade', out: false, ms: 500 } },
        { actor: { id: 'mom', walk: { to: 112, anim: 'walk', speed: 0.55, nowait: true } }, say: { text: NK(n, '그때 복도 끝 {N} 방 문틈으로 푸른 빛이 새어 나와요.') } },
        { until: S => !S.actors.mom.walk },
        { actor: { id: 'mom', anim: 'stand' }, emote: { who: 'mom', icon: 'exclaim', ms: 900 }, sfx: ['heart'], cam: { zoom: { lv: 2, at: { x: 90, y: 120 } } }, wait: 700 },   // 발걸음이 딱 멈춤
        { sfx: 'clink', emote: { who: 'mom', icon: 'sigh', ms: 1000 }, wait: 700 },   // 컵을 툭 내려놓고 이마를 짚음
        Th('mom', '이 시간에 아직도 안 자고 있는 거야?'),
        Th('mom', '내일 학교 가야 하는데… 진짜 왜 이래.'),
        N('엄마가 굳은 얼굴로 방문 손잡이를 잡아요.', { actor: { id: 'mom', walk: { to: 54, anim: 'walk', speed: 0.6, then: 'door_peek' } } }),
        N('달칵, 복도의 불빛이 방 안으로 길게 밀려들어요.', { sfx: 'creak', light: { i: 2, a: 0.4, flicker: 300 } }),
        { trans: { type: 'fade', out: true, ms: 700 } },
        { stage: 'kit', actor: { id: 'mom', stage: 'kit', x: 186, face: 1, anim: 'sit_talk' }, cam: { x: 20, zoom: { lv: 2, at: { x: 196, y: 120 } } }, trans: { type: 'fade', out: false, ms: 700 } },
        N('방문을 닫고 나온 엄마가 식탁 서류를 밀어 둬요.', { call: S => D.api.tween(500, k => { S.props.paper.x = Math.round(196 + 12 * k); }), sfx: 'rustle' }),
        N('내일 아침까지 버텨야 한다는 생각에 눈이 뻑뻑해요.', { emote: { who: 'mom', icon: 'dots', ms: 1600 } }),
        S_().close(),
      ],
    };
  });

  // ② side.jaemin.1 — 재민의 월요일 밤과 새벽 (cut.2 뒤 / real.b12.school 앞)
  reg('dir.side_jaemin_1', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_jaemin_1', next: 'dir.b12_school', start: 'r', stages: { r: roomJ(false) },
      actors: { jaemin: { sheet: 'jaemin', stage: 'r', x: 30, dir: 1, anim: 'walk', z: 10 } },
      beats: [
        S_().open('[재민의 밤 · 월요일 · 재민이 집]', { cam: { x: 0, zoom: { lv: 1, at: { x: 170, y: 116 } } }, tint: { col: '#1E2540', a: 0.24 }, music: { stop: true, fade: 600 },
          actor: { id: 'jaemin', walk: { to: 214, anim: 'walk', speed: 0.6, nowait: true } } }),
        { until: S => !S.actors.jaemin.walk }, { sfx: 'thump', actor: { id: 'jaemin', anim: 'idle' }, wait: 400 },   // 책가방을 내려놓음
        Sy('jmom', '재민이 엄마', '엄마 약국 얼른 다녀올 테니까 동생 옆에 꼭 있어!'), { sfx: 'creak_soft', wait: 500 },
        N('재민이가 도화지를 펴려다 이불 쪽을 돌아봐요.', { actor: { id: 'jaemin', face: -1 }, sfx: 'cough', prop: { id: 'sib', frame: 1 } }),
        N('어린 동생이 볼이 발갛게 달아올라 콜록거려요.', { cam: { zoom: { lv: 2, at: { x: 190, y: 132 } } }, sfx: 'cough', call: S => { setTimeout(() => { if (S.props.sib) S.props.sib.frame = 0; }, 500); } }),
        Sy('sib', '동생', '형… 머리 아파… 나랑 같이 누워 있어 줘.', null, { off: false }),
        Sy('jaemin', '송재민', '응, 잠깐만. 형이 이마부터 짚어 볼게.', { actor: { id: 'jaemin', anim: 'kneel' } }),
        N('재민이가 색연필을 내려놓고 이불 옆에 앉아요.', { actor: { id: 'jaemin', x: 196, face: -1, anim: 'kneel_touch' }, sfx: 'cloth' }),
        N('작은 손등을 동생의 뜨거운 이마에 조심스레 대요.'),
        { mark: '2.forehead', call: I_().show('forehead'), sfx: 'cloth', wait: 300 },
        holdIns('길게 눌러 이마 짚기', 1800, { x: 180, y: 120 }),
        { sfx: 'sigh', wait: 600 }, { call: I_().hide() },
        { prop: { id: 'sib', frame: 2 }, sfx: 'rustle', actor: { id: 'jaemin', anim: 'kneel' }, cam: { zoom: { lv: 1, at: { x: 170, y: 116 } } }, wait: 600 },   // 물수건
        { cam: { zoom: { lv: 2, at: { x: 76, y: 52 } } }, call: S => { S.props.clock.fps = 9; }, sfx: ['tick', 'tick'], wait: 1300 },   // 열 시, 열한 시
        { call: S => { S.props.clock.fps = 2; }, cam: { zoom: { lv: 2, at: { x: 192, y: 130 } } } },
        N('젖은 수건을 세 번 갈아 주니 동생이 겨우 잠들어요.'),
        N('시계를 올려다본 재민이 머리 위로 땀이 맺혀요.', { actor: { id: 'jaemin', face: 1 }, emote: { who: 'jaemin', icon: 'sweat', ms: 1400 } }),
        Th('jaemin', '큰일 났다… 벌써 열두 시가 다 됐네!'),
        Th('jaemin', NK(n, '{N}[이랑/랑] 서윤이한테 내일 꼭 가져간다 그랬는데…')),
        { light: { i: 1, a: 0.16, flicker: 300 }, sfx: 'clack', actor: { id: 'jaemin', x: 226, face: 1, anim: 'kneel' }, prop: { id: 'paper', show: true }, wait: 300 },
        N('재민이가 불빛을 줄인 채 급하게 색연필을 깎아요.', { sfx: 'scuff' }),
        N('서두르다 연필깎이 날에 손등이 살짝 긁혀 버려요.', { sfx: 'scuff' }),
        { actor: { id: 'jaemin', anim: 'kneel_rub' }, emote: { who: 'jaemin', icon: 'exclaim', ms: 700 }, cam: { shake: { amp: 1, ms: 160 } }, wait: 900 },   // "앗!" 소리를 삼키고 호호
        { actor: { id: 'jaemin', sheet: 'jaemin_b', anim: 'kneel' }, sfx: 'rustle', wait: 200 }, ...D_PEAK('insert', 'band', 1300, { insSleeve: '#F2A65A' }),   // 반창고를 삐뚤게 — 인서트
        N('손등에 삐뚤게 반창고를 붙이고 다시 선을 그어요.', { actor: { id: 'jaemin', anim: 'kneel_draw' }, sfx: 'pencil' }),
        N('사촌과 늘 가던 문방구 골목을 맨 끝에 꾹 칠해요.', { sfx: 'pencil', cam: { zoom: { lv: 2, at: { x: 246, y: 136 } } } }),
        Th('jaemin', '이 골목은 꼭 넣고 싶었단 말이야.'),
        Th('jaemin', '자로 안 재서 좀 큰가… 에이, 칸에 맞겠지.'),
        { cam: { zoom: { lv: 1, at: { x: 170, y: 116 } } }, call: S => { S.props.clock.fps = 9; }, sfx: 'tick', wait: 900 },
        { call: S => { S.props.clock.fps = 2; }, prop: [{ id: 'paper', show: false }, { id: 'roll', show: true, play: 'once', fps: 6 }], actor: { id: 'jaemin', anim: 'kneel' }, sfx: 'rustle' },
        N('새벽 두 시, 재민이가 도화지를 둥글게 말아 챙겨요.'),
        N('하품을 삼키며 가방 옆에 그림을 꼭 세워 둬요.', { actor: { id: 'jaemin', anim: 'hold_drawing' }, emote: { who: 'jaemin', icon: 'dots', ms: 1400 } }),
        S_().close(),
      ],
    };
  });

  // ③ side.seoyun.1 — 서윤의 화요일 밤 (real.b23.end 뒤 / real.b23.school 앞)
  reg('dir.side_seoyun_1', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_seoyun_1', next: 'dir.b23_school', start: 'r', stages: { r: roomS() },
      actors: { seoyun: { sheet: 'seoyun', stage: 'r', x: 30, dir: 1, anim: 'walk', z: 10 } }, // 책상 앞 모서리(x 222) 바로 앞에 앉음 — 밤 방 주인공 자리와 같은 구도
      beats: [
        S_().open('[서윤의 밤 · 화요일 · 서윤이 방]', { cam: { x: 40, zoom: { lv: 1, at: { x: 230, y: 112 } } }, tint: { col: '#1E2540', a: 0.24 }, music: { stop: true, fade: 600 },
          actor: { id: 'seoyun', walk: { to: 212, anim: 'walk', speed: 0.6, then: 'sit' } } }),
        { sfx: ['thump', 'chair'], wait: 400 },
        Sy('symom', '서윤이 엄마', '서윤아, 학원 숙제는 다 했니?'),
        Sy('symom', '서윤이 엄마', '넌 늘 꼼꼼하니까 모둠 숙제도 잘 챙기지?'),
        Sy('seoyun', '한서윤', '응, 엄마. 내일 병원 갔다 와서 마저 할게.', { actor: { id: 'seoyun', face: -1, anim: 'sit_look' } }),
        N('서윤이가 대답을 마치고 천천히 입술을 깨물어요.', { actor: { id: 'seoyun', face: 1, anim: 'sit' }, cam: { zoom: { lv: 2, at: { x: 226, y: 118 } } } }),
        N('벽에 붙은 시간표를 보자 숨이 턱 막혀 와요.', { cam: { zoom: { lv: 2, at: { x: 250, y: 74 } } }, sfx: 'heart' }),
        N('수요일 오후엔 병원에 갔다가 바로 학원에 가요.'),
        { mark: '2.hiliter', actor: { id: 'seoyun', anim: 'reach_up' }, sfx: 'clack', call: I_().show('hiliter'), wait: 300 },
        holdIns('길게 눌러 형광펜 긋기', 1700, { x: 258, y: 70 }, 'pencil'),
        { call: I_().hide(), prop: { id: 'table', frame: 1 }, wait: 200 },
        { actor: { id: 'seoyun', anim: 'sit' }, emote: { who: 'seoyun', icon: 'tangle', ms: 2400 }, cam: { zoom: { lv: 2, at: { x: 226, y: 118 } } }, wait: 1600 },
        Th('seoyun', '저번 모둠 때도 다들 대충 하자더니…'),
        Th('seoyun', '나 혼자 밤새서 전지를 다 채웠단 말이야.'),
        N('그날 지각해서 선생님께 혼났던 얼굴이 스쳐요.', { tint: { col: '#3A3150', a: 0.4, ms: 300 } }),
        N('서윤이가 쥔 연필이 종이 위에서 꾹 눌려요.', { tint: { col: '#1E2540', a: 0.24, ms: 400 }, actor: { id: 'seoyun', anim: 'sit_write' }, sfx: 'pencil' }),
        Th('seoyun', '나도 재민이 그림을 자르고 싶어서 그런 게 아니란 말이야.'),
        Th('seoyun', '내일 나 없을 때 다 밀리면 진짜 못 낸단 말이야…'),
        { prop: { id: 'note', show: true }, sfx: ['rustle', 'pencil'], wait: 900 },   // '재민이 그림, 넘치는 끝만 정리해 줘.'
        N('메모지를 썼다 지우려다 벽시계를 올려다봐요.', { actor: { id: 'seoyun', anim: 'sit_look' }, sfx: 'erase' }),
        Th('seoyun', '아, 벌써 열한 시야… 영어 단어부터 외워야 하는데.', { sfx: 'tick' }),
        N('서윤이가 시간표와 예약증을 가방에 꾹 밀어 넣어요.', { prop: [{ id: 'table', show: false }, { id: 'appt', show: false }, { id: 'note', show: false }], sfx: 'zip' }),
        N('형광펜 묻은 손끝을 씻지도 못한 채 책장을 펴요.', { actor: { id: 'seoyun', anim: 'sit' }, sfx: 'page' }),
        S_().close(),
      ],
    };
  });

  // ④ side.jaemin.2 — 문 닫고 나온 뒤, 재민의 수요일 저녁 (real.b23.school 뒤 / real.b23.night 앞)
  reg('dir.side_jaemin_2', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_jaemin_2', next: 'dir.b23_night', start: 'r', stages: { r: roomJ(true) },
      actors: { jaemin: { sheet: 'jaemin_b', stage: 'r', x: 30, dir: 1, anim: 'walk', z: 10 } },
      beats: [
        S_().open('[재민의 저녁 · 수요일 · 재민이 방]', { cam: { x: 40, zoom: { lv: 1, at: { x: 230, y: 116 } } }, tint: { col: '#5A3A4E', a: 0.22 }, music: { stop: true, fade: 600 },
          actor: { id: 'jaemin', walk: { to: 290, anim: 'walk', speed: 0.5, then: 'sit' } } }),
        { sfx: ['thump', 'chair'], wait: 500 },
        N('재민이가 가방을 내려놓고 한참 바닥만 봐요.', { actor: { id: 'jaemin', anim: 'sit_slump' }, cam: { zoom: { lv: 2, at: { x: 290, y: 122 } } } }),
        N('오후에 탁 닫았던 교실 문소리가 귀에 남아요.', { sfx: 'slide_door', cam: { shake: { amp: 1, ms: 160 } } }),
        Th('jaemin', NK(n, '근데 아까 {N}[이/] 손에 가위가 없었나…')),
        Th('jaemin', '진짜 자르려던 게 아니라 펴 보려던 거였으면…'),
        N(NK(n, '재민이가 휴대폰을 켜고 {N}의 이름을 눌러요.'), { actor: { id: 'jaemin', anim: 'sit_phone' }, sfx: 'blip' }),
        N('엄지손가락이 자판 위에서 몇 번이나 멈칫해요.'),
        { mark: '2.phone', call: I_().show('phone', { insTxt: '야 아까 문 세게 닫아서 미안해. 내 그림…', insName: n, insBand: true }), sfx: 'blip', wait: 900 },
        { emote: { who: 'jaemin', icon: 'cloud', ms: 1600 }, call: I_().hide(), wait: 1000 },   // 가위와 쪽지가 다시 떠올라 눈썹을 찌푸림
        Th('jaemin', '근데 왜 서윤이 쪽지 옆에 가위가 있었는데…'),
        Th('jaemin', '먼저 미안하다고 했다가 나만 바보 되면 어떡해.'),
        { call: I_().show('phone', { insTxt: '야 아까 문 세게 닫아서 미안해. 내 그림…', insName: n, insBand: true }) },
        holdIns('길게 눌러 문자 지우기', 1800, { x: 290, y: 110 }, 'blip'),
        { wait: 500 }, { call: I_().hide() },
        N('재민이가 입력창의 글자를 한 글자씩 다 지워요.'),
        N('휴대폰 화면을 툭 꺼서 책상 위에 엎어 둬요.', { prop: { id: 'phone', show: true }, sfx: 'thump', actor: { id: 'jaemin', anim: 'sit' } }),
        { actor: { id: 'jaemin', x: 236, face: 1, anim: 'kneel' }, prop: { id: 'paper', show: true }, cam: { zoom: { lv: 2, at: { x: 246, y: 134 } } }, sfx: 'chair', wait: 300 },
        N('책상 구석에 놓인 예비 도화지를 꺼내 자를 대 봐요.', { actor: { id: 'jaemin', anim: 'kneel_draw' }, sfx: 'pencil' }),
        N('칸에 맞추려고 금을 긋다 문방구 골목이 잘려요.', { sfx: 'pencil', emote: { who: 'jaemin', icon: 'heartbreak', ms: 1200 } }),
        N('재민이가 자를 툭 내려놓고 종이 끝을 구겨 쥐어요.', { actor: { id: 'jaemin', anim: 'kneel' }, prop: { id: 'crumple', show: true }, sfx: ['clink', 'rustle'] }),
        Th('jaemin', '에이, 몰라… 내일 학교 가면 뭐라고 하지.'),
        S_().close(),
      ],
    };
  });

  // ⑤ side.shop.1 — CD가 빠진 자리, 가게 주인의 수요일 밤 (real.b34.seal 뒤 / real.b34.school 앞)
  reg('dir.side_shop_1', ctx => ({
    id: 'dir.side_shop_1', next: 'dir.b34_school', start: 'in', stages: { in: shopN() },
    actors: { owner: { sheet: 'owner', stage: 'in', x: 276, dir: 1, anim: 'stand', z: 10 } },
    beats: [
      S_().open('[가게 주인의 밤 · 수요일 · 문 닫은 「오래뜰」]', { cam: { x: 90, zoom: { lv: 1, at: { x: 290, y: 112 } } }, tint: { col: '#2A1E30', a: 0.26 }, music: { stop: true, fade: 600 } }),
      { wait: 1400 },
      N('문 닫은 「오래뜰」에 시계 초침 소리만 울려요.', { sfx: 'tick' }),
      N('가게 주인이 CD가 빠진 빈자리를 내려다봐요.', { actor: { id: 'owner', anim: 'look_back' }, cam: { zoom: { lv: 2, at: { x: 286, y: 118 } } } }),
      Th('owner', '사흘째 밤이네. 지금쯤 꽤 헷갈릴 때지.'),
      Th('owner', '서랍에 숨겨 뒀을지도 모르겠구나.'),
      N('주인이 안경닦이로 빈 나무 선반을 천천히 닦아요.', { actor: { id: 'owner', anim: 'wipe' }, sfx: 'cloth' }),
      N('그러고는 계산대 서랍에서 낡은 회중시계를 꺼내요.', { actor: { id: 'owner', anim: 'hold_cd' }, sfx: ['rustle', 'clink'] }),
      { mark: '2.shelf', sfx: 'case_open', call: I_().show('shelf'), wait: 300 },
      holdIns('길게 눌러 닦고 시계 올려놓기', 1800, { x: 294, y: 112 }, 'cloth'),
      { sfx: 'watch_tick', wait: 900 }, { call: I_().hide(), prop: { id: 'watch', show: true, play: 'loop', fps: 1 }, actor: { id: 'owner', anim: 'stand' } },
      { call: I_().show('note', { insTxt: '그때 다른 길을 골랐더라면', k: 1 }), sfx: 'page' },
      N('시계 뚜껑 안쪽에 누런 메모 한 장이 끼어 있어요.'),
      N('흐릿한 글씨로 ‘그때 다른 길을 골랐더라면’이라 적혀 있어요.'.replace(/`/g, "'")),
      { call: I_().hide() },
      N('주인이 손끝으로 누런 종이 끝을 잠깐 쓸어 봐요.', { actor: { id: 'owner', anim: 'glasses' } }),
      Th('owner', '나도 한때는 저 시계를 뒤로만 돌렸지.'),
      N('주인이 회중시계 뚜껑을 딸깍 닫아 진열대에 둬요.', { sfx: 'clink', actor: { id: 'owner', anim: 'stand' } }),
      N('바늘이 거꾸로가 아니라 앞으로 천천히 움직여요.', { cam: { zoom: { lv: 2, at: { x: 298, y: 118 } } }, sfx: 'watch_tick' }),
      Th('owner', '그 아이가 다시 문을 열고 들어올 날이 오겠지.', { actor: { id: 'owner', anim: 'smile' }, cam: { zoom: { lv: 2, at: { x: 286, y: 118 } } } }),
      N('주인이 보리차 주전자를 닦으며 가게 불을 꺼요.', { actor: { id: 'owner', anim: 'wipe' } }),
      { light: [{ i: 1, a: 0 }], sfx: 'clack', wait: 500 }, { light: [{ i: 0, a: 0.08 }], sfx: 'clack', wait: 900 },
      S_().close(),
    ],
  }));

  // ⑥ side.seoyun.2 — 건네지 못한 배치표, 서윤의 목요일 오후 (real.b34.school 뒤 / real.b34.kitchen 앞)
  reg('dir.side_seoyun_2', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_seoyun_2', next: 'dir.b34_kitchen', start: 'st', stages: { st: street() },
      actors: { seoyun: { sheet: 'seoyun', stage: 'st', x: 252, dir: 1, anim: 'sit_bench', z: 10 } },
      beats: [
        S_().open('[서윤의 오후 · 목요일 · 학원 앞 정류장]', { cam: { x: 120, zoom: { lv: 1, at: { x: 270, y: 112 } } }, tint: { col: '#5E6E9A', a: 0.24 }, music: { stop: true, fade: 600 } }),
        { wait: 900 }, { emote: { who: 'seoyun', icon: 'sigh', ms: 1200 }, sfx: 'sigh', wait: 600 },
        N('서윤이가 정류장 의자에 앉아 연습장을 펼쳐요.', { sfx: 'page', cam: { zoom: { lv: 2, at: { x: 262, y: 124 } } } }),
        N('아까 교실에서 뱉은 말이 자꾸 목에 걸려요.'),
        Th('seoyun', '따로 내자고까지 할 생각은 없었는데…'),
        Th('seoyun', NK(n, '{N}[이/] 얼굴이 하얗게 굳은 걸 봐 버렸어.')),
        N('서윤이가 연필을 꺼내 연습장의 칸 선을 지워요.', { sfx: 'erase' }),
        N('자기 설명 칸을 반으로 줄이고 재민이 칸을 넓혀요.'),
        { mark: '2.grid', call: I_().show('grid', { insTxt: '그림' }), sfx: 'page', wait: 300 },
        holdIns('길게 눌러 칸 넓히기', 1800, { x: 262, y: 116 }, 'pencil'),
        { wait: 500 }, { call: I_().hide(), emote: { who: 'seoyun', icon: 'sparkle', ms: 1000 } },
        Th('seoyun', '이렇게 옆으로 길게 붙이면 안 잘라도 되네.'),
        Th('seoyun', '내일 아침에 가면 이걸 먼저 보여 줄까…'),
        N('그때 저 멀리서 노란 학원 버스가 경적을 울려요.', { sfx: ['car_pass', 'bell'], cam: { zoom: { lv: 1, at: { x: 290, y: 112 } } } }),
        ...D_PEAK('buzz', 'seoyun'),
        N('엄마한테서 ‘숙제 검사 꼭 받아’라는 문자가 와요.'.replace(/`/g, "'")),
        { actor: { id: 'seoyun', anim: 'stand' }, emote: { who: 'seoyun', icon: 'sweat', ms: 1200 }, sfx: 'cloth', cam: { zoom: { lv: 2, at: { x: 262, y: 122 } } }, wait: 700 },   // 어깨가 다시 굳음
        Th('seoyun', '근데 또 재민이가 화내면 어떡하지…'),
        Th('seoyun', '금요일까지 진짜 하루밖에 안 남았는데…'),
        N('서윤이가 연습장을 접어 가방 안쪽에 숨겨요.', { sfx: 'zip', actor: { id: 'seoyun', anim: 'grip' } }),
        N('가방 끈을 꽉 쥔 서윤이 손마디가 하얗게 굳어요.'),
        Th('seoyun', '몰라… 내일 아침에 보고 얘기하자.'),
        { actor: { id: 'seoyun', walk: { to: 420, anim: 'walk', speed: 0.6, nowait: true } }, cam: { zoom: { lv: 1, at: { x: 300, y: 112 } } }, sfx: 'car_pass', wait: 900 },
        N('흔들리는 버스 창밖으로 흐린 골목이 지나가요.', { cam: { pan: { to: 300, ms: 2200, ease: 'sine', nowait: true } } }),
        S_().close(),
      ],
    };
  });

  // ⑦ side.mom.2 — 귤 봉지와 어두운 골목, 엄마의 금요일 저녁 (real.b45.end 뒤 / real.b45.school 앞)
  reg('dir.side_mom_2', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_mom_2', next: 'dir.b45_school', start: 'al', stages: { al: alley(false), gk: genkan(), al2: alley(true) },
      tick: (S, api) => LIFE().tick(S, api), fxMid: (c, S, H) => LIFE().draw(c, S, H),
      actors: { mom: { sheet: 'mom', stage: 'al', x: 330, dir: -1, anim: 'walk_bag', z: 10 } },
      beats: [
        S_().open('[엄마의 저녁 · 금요일 늦은 오후 · 동네 골목]', { cam: { x: 40, zoom: { lv: 1, at: { x: 200, y: 112 } } }, tint: { col: '#3A3160', a: 0.2 }, music: { stop: true, fade: 600 },
          actor: { id: 'mom', walk: { to: 156, anim: 'walk_bag', speed: 0.6, then: 'stand' } }, call: S => LIFE().breath(S, 'mom', { every: 2400, var: 400 }) }),
        N('엄마가 퇴근길에 동네 과일 가게 앞에 멈춰 서요.', { cam: { zoom: { lv: 2, at: { x: 148, y: 124 } } } }),
        N('어젯밤 전화할 때 했던 말이 하루 종일 마음에 걸렸거든요.'),
        Th('mom', '화요일 아침에 내가 너무 세게 말했어.'),
        Th('mom', NK(n, '{N}[이가/가] 좋아하는 귤이라도 사서 먼저 말해야지.')),
        N('엄마가 상자 안에서 말랑하고 둥근 귤을 살피네요.'),
        N('손끝으로 껍질에 상처가 없는지 천천히 만져 봐요.'),
        { mark: '2.tang', call: I_().show('tang'), sfx: 'rustle', wait: 300 },
        holdIns('길게 눌러 귤 두 개 담기', 1700, { x: 140, y: 118 }, 'rustle'),
        { wait: 500 }, { call: I_().hide() },
        { trans: { type: 'fade', out: true, ms: 600 } },
        { mark: '3.home', stage: 'gk', actor: { id: 'mom', stage: 'gk', x: 210, face: 1, anim: 'stand' }, cam: { x: 0, zoom: { lv: 1, at: { x: 190, y: 112 } } }, tint: { col: '#2E2850', a: 0.42 }, trans: { type: 'fade', out: false, ms: 700 } },
        { cam: { zoom: { lv: 2, at: { x: 290, y: 52 } } }, sfx: 'tick', wait: 900 }, { cam: { zoom: { lv: 2, at: { x: 120, y: 140 } } }, wait: 900 },   // 시계 여섯 시 반 · 비어 있는 운동화 자리
        { cam: { zoom: { lv: 2, at: { x: 206, y: 122 } } } },
        N(NK(n, '어느새 여섯 시 반인데 {N}[이가/가] 아직 안 왔어요.')),
        N('엄마가 휴대폰을 들어 전화를 걸지만 받지 않아요.', { actor: { id: 'mom', anim: 'talk' }, sfx: 'blip' }),
        { sfx: 'blip', wait: 700 }, { sfx: 'blip', wait: 700 },
        Th('mom', '학교 진작 끝났을 시간인데 대체 어디 간 거지…', { actor: { id: 'mom', anim: 'stand' } }),
        Th('mom', '설마 화요일에 혼난 게 아직도 마음에 걸렸나…', { sfx: 'heart' }),
        N('엄마가 장바구니를 식탁 옆에 급히 내려놓아요.', { prop: { id: 'bag', show: true }, sfx: 'thump' }),
        N('종이 봉지의 귤 두 개만 외투 주머니에 챙겨 넣어요.', { prop: { id: 'bag', show: false }, sfx: 'rustle' }),
        { actor: { id: 'mom', walk: { to: 110, anim: 'walk', speed: 1.1 } }, sfx: 'creak' },
        { trans: { type: 'fade', out: true, ms: 400 } },
        { mark: '4.run', stage: 'al2', actor: { id: 'mom', stage: 'al2', x: 380, face: -1, anim: 'walk' }, cam: { x: 40, zoom: { lv: 1, at: { x: 220, y: 112 } } }, tint: { col: '#1E2540', a: 0.3 }, trans: { type: 'fade', out: false, ms: 400 },
          call: S => LIFE().breath(S, 'mom', { every: 700, var: 150 }) },
        { light: [{ i: 0, a: 0.3, flicker: 600 }], sfx: 'tick', actor: { id: 'mom', walk: { to: 250, anim: 'walk', speed: 1.2, nowait: true } } },
        N('엄마가 찬 바람을 맞으며 하굣길 골목으로 뛰어요.', { light: [{ i: 1, a: 0.24, flicker: 500 }] }),
        N('가로등 아래마다 아이의 그림자가 있나 살펴봐요.', { actor: { id: 'mom', anim: 'stand' }, cam: { zoom: { lv: 2, at: { x: 236, y: 120 } } } }),
        Sy('mom', '엄마', NK(n, '{N}! 어디 있니, {N}!'), { actor: { id: 'mom', face: -1, anim: 'talk' }, cam: { shake: { amp: 1, ms: 300 } } }, { shake: true }),
        N('목소리가 어두운 골목 모퉁이 너머로 길게 번져요.', { cam: { zoom: { lv: 1, at: { x: 150, y: 112 } } }, actor: { id: 'mom', anim: 'stand' } }),
        S_().close(),
      ],
    };
  });

  // PEAK 조각을 펼침(재생할 때 D.PEAK 를 찾음 — side0_kit.js 가 먼저 읽히지만 안전하게 지연)
  function D_PEAK(name, ...a) { return [{ call: async (S, api) => { const bs = D.PEAK[name](...a); for (const b of bs) { if (b.call) await b.call(S, api); if (b.sfx) [].concat(b.sfx).forEach(x => api.sfx(x)); if (b.wait && !S.skip) await api.wait(b.wait); } } }]; }

  // ───────── 배치(0.2절): 장 사이 묶음에 끼워 넣기 — 어른판은 같은 id 로 재생하면 '@adult'(side_adult.js)가 골라짐 ─────────
  const ins = (arr, after, id) => { if (!arr || arr.indexOf(id) >= 0) return; const i = arr.indexOf(after); arr.splice(i < 0 ? arr.length : i + 1, 0, id); };
  [D.B12, D.ADULT_CH].forEach(a => { ins(a, 'dir.b12_end', 'dir.side_mom_1'); ins(a, 'dir.cut2', 'dir.side_jaemin_1'); });
  [D.B23, D.ADULT_CH].forEach(a => { ins(a, 'dir.b23_end', 'dir.side_seoyun_1'); ins(a, 'dir.b23_school', 'dir.side_jaemin_2'); });
  [D.B34, D.ADULT_B34, D.ADULT_REST].forEach(a => { ins(a, 'dir.b34_seal', 'dir.side_shop_1'); ins(a, 'dir.b34_school', 'dir.side_seoyun_2'); });
  [D.B45, D.ADULT_B45, D.ADULT_REST].forEach(a => { ins(a, 'dir.b45_end', 'dir.side_mom_2'); });
  D.DEPTHB = ['dir.class_conflict', 'dir.b12_morning', 'dir.b12_school', 'dir.b23_school', 'dir.b34_school', 'dir.b45_school'];   // 시험 #depthb(반응 보강 갈등 장면)
  D.DEPTHBA = ['dir.a_meeting', 'dir.b12_morning', 'dir.b12_school', 'dir.b23_school', 'dir.b34_school', 'dir.b45_school'];   // 시험 #depthba&adult(어른판)
  D.SIDES = ['dir.side_mom_1', 'dir.side_jaemin_1', 'dir.side_seoyun_1', 'dir.side_jaemin_2', 'dir.side_shop_1', 'dir.side_seoyun_2', 'dir.side_mom_2'];   // 시험 #sides
})();
