/* 인물 시점 짧은 장면(어른판 7개) — 대본 script/neon/story_depth_v1.md 파트 Ⅱ D-A절 (대사 원문 그대로, 서술 한다체)
 *  같은 자리·같은 id + '@adult'(본편은 mode:'adult' 로 어린이 id 를 부르면 이쪽이 골라짐). 엄마 자리는 윤 팀장: dir.side_yoon_1/2@adult 를 dir.side_mom_1/2@adult 로도 등록.
 *  표식·필름 테두리·인서트 = side0_kit.js(D.SIDE · D.INS). 어른 재민·서윤 시트에는 앉은 자세가 없어 선 자세(책상·벤치 옆)로 연출. */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  const S_ = () => D.SIDE, I_ = () => D.INS;
  const N = (t, x) => S_().N(t, x), Th = (w, t, x) => S_().Th(w, '(' + t + ')', x), Sy = (w, n, t, x, o) => S_().Sy(w, n, t, x, o);
  const holdIns = (label, ms, at, sfxEvery) => ({ hold: { label, ms: ms || 1600, decay: 0.006, at: at || { x: 0, y: 0 }, onProgress: (k, S, api) => { I_().k(S, k); if (sfxEvery) { const n = Math.floor(k / 0.14); if (n !== S.vw) { S.vw = n; if (k < 1) api.sfx(sfxEvery); } } } } });
  const reg = (ids, fn) => [].concat(ids).forEach(id => { D.scenes[id] = ctx => S_().wrap(fn(ctx)); });

  const officeN = () => ({ w: 448, floor: 150, ambient: 'night', vignette: 0.42, bgColor: '#141826', camX: 40, motes: { n: 8, col: '#C3CEDF', y0: 30, y1: 140 },
    layers: [{ img: 'bg_cls_sky', par: 0.15 }, { img: 'bg_meet_room', par: 1 }],
    props: { paper: { sheet: 'prop_redpaper', x: 206, y: 120, z: 8 }, clock: { sheet: 'prop_clock_night', x: 300, y: 40, z: 3, anim: 'loop', fps: 2, tick: true } },
    lights: [{ x: 214, y: 106, r: 42, a: 0.36, k: 0.55, col: '#FFF0C8' }, { x: 300, y: 70, r: 60, a: 0.08, col: '#9EB8E8' }] });
  const studio = (cal) => ({ w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.36, bgColor: '#171B30', camX: 100, motes: { n: 10, col: '#9EB8E8', y0: 36, y1: 142 },
    layers: [{ img: 'bg_studio_room', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
    props: { laptop: { sheet: 'prop_laptop', x: 284, y: 106, z: 7, frame: 4, anim: 'loop', fps: 4, range: [4, 6] }, clock: { sheet: 'prop_clock_night', x: 244, y: 58, z: 3, anim: 'loop', fps: 2, tick: true },
      cal: { sheet: 'prop_calendar', x: 266, y: 116, z: 8, show: !!cal }, note: { sheet: 'prop_postit', x: 300, y: 120, z: 8, show: false } },
    lights: [{ x: 196, y: 72, r: 46, a: 0.16, col: '#A8C2EE' }, { x: 298, y: 112, r: 44, a: 0.4, k: 0.4, col: '#7AD8F5' }, { x: 266, y: 110, r: 46, a: cal ? 0.3 : 0, k: 0.5, col: '#F7C77E' }] });
  const benchSt = () => ({ w: 400, floor: 150, bgColor: '#151A30', ambient: 'wind', vignette: 0.3, camX: 40, layers: [{ img: 'bg_real_alley_dusk', par: 1 }],
    props: { bench: { sheet: 'prop_bench', x: 180, y: 138, z: 5 }, can: { sheet: 'prop_can', x: 204, y: 130, z: 7 } },
    lights: [{ x: 199, y: 40, r: 64, a: 0.3, k: 0.5, col: '#F7C77E' }, { x: 210, y: 146, r: 50, a: 0.24, k: 0.5, col: '#F2A65A' }] });
  const shopN = () => { const s = (D.scenes['dir.side_shop_1'] && null) || null; return { w: 448, floor: 150, ambient: 'night', wood: true, vignette: 0.42, bgColor: '#140F1C', motes: { n: 14, col: '#FBE3A6', y0: 24, y1: 146 },
    layers: [{ img: 'bg_in_wall', par: 1 }, { img: 'bg_in_fg', par: 1.25, front: true }],
    props: { pend: { sheet: 'prop_pendulum', x: 348, y: 72, z: 3, anim: 'loop', fps: 4, tick: true }, watch: { sheet: 'prop_pocketwatch', x: 294, y: 116, z: 6, frame: 0, show: false } },
    lights: [{ x: 392, y: 118, r: 40, a: 0.42, k: 0.5, col: '#F2A65A' }, { x: 270, y: 110, r: 30, a: 0.2, col: '#F7C77E' }, { x: 70, y: 76, r: 44, a: 0.08, col: '#9EB8E8' }] }; };
  const street = () => ({ w: 640, floor: 150, ambient: 'wind', bgColor: '#2E3550', camX: 140, vignette: 0.26,
    layers: [{ img: 'bg_ex_sky', par: 0.12 }, { img: 'bg_ex_far', par: 0.45 }, { img: 'bg_ex_main', par: 1 }, { img: 'bg_ex_fg', par: 1.3, front: true }],
    props: { stop: { sheet: 'prop_busstop', x: 300, y: 94, z: 4 }, bench: { sheet: 'prop_bench', x: 236, y: 138, z: 5 } }, lights: [{ x: 300, y: 70, r: 60, a: 0.16, col: '#F7C77E' }] });
  const hall = () => ({ w: 384, floor: 150, ambient: 'room', vignette: 0.3, bgColor: '#1A1E2C', camX: 0, layers: [{ img: 'bg_pantry_door', par: 1 }],
    lights: [{ x: 226, y: 112, r: 40, a: 0.24, k: 0.5, col: '#E8EEF6' }, { x: 320, y: 30, r: 40, a: 0.12, col: '#E8EEF6' }] });

  // ① side.yoon.1 — 윤 팀장의 월요일 밤
  reg(['dir.side_yoon_1@adult', 'dir.side_mom_1@adult'], ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_yoon_1@adult', next: 'dir.b12_morning', start: 'o', stages: { o: officeN() },
      actors: { yoon: { sheet: 'yoon', stage: 'o', x: 190, dir: 1, anim: 'papers', z: 10 } },
      beats: [
        S_().open('[윤 팀장의 월요일 밤 · 텅 빈 기획팀 사무실]', { cam: { x: 40, zoom: { lv: 1, at: { x: 210, y: 112 } } }, tint: { col: '#141A34', a: 0.28 }, music: { stop: true, fade: 600 } }),
        { wait: 900 }, { emote: { who: 'yoon', icon: 'sigh', ms: 1200 }, sfx: 'sigh', wait: 500 },
        N('보고서 여백마다 본부장의 빨간 펜 자국이 빼곡하게 남아 있다.', { cam: { zoom: { lv: 2, at: { x: 204, y: 118 } } } }),
        N('윤 팀장이 식어 버린 종이컵을 밀어 두고 손목을 주무른다.', { actor: { id: 'yoon', anim: 'stand' }, sfx: 'cloth' }),
        Th('yoon', '위에서는 금요일까지 무조건 끝내라고 몰아붙이고.'),
        Th('yoon', '아래서는 시간이 모자란다고 하니까, 나도 미치겠네.'),
        N('윤 팀장이 서랍에서 살구색 파스 한 장을 꺼내 손목에 붙인다.', { sfx: 'rustle', call: I_().show('patch', { insSleeve: '#5E6E9A', k: 1 }) }),
        N('어깨를 펴고 다시 빨간 펜 수정 사항을 한 장씩 넘긴다.', { call: I_().hide(), actor: { id: 'yoon', anim: 'papers' }, sfx: 'page' }),
        { mark: '2.report', call: I_().show('report', { insTxt: '일정 엄수' }), sfx: 'page', wait: 300 },
        holdIns('길게 눌러 보고서 넘기기', 1800, { x: 206, y: 112 }, 'page'),
        { sfx: 'thump', wait: 700 }, { call: I_().hide() },   // 마지막 장 '금요일 오후 임원 보고 확정' 붉은 도장
        { cam: { zoom: { lv: 2, at: { x: 290, y: 60 } } }, sfx: 'tick', wait: 700 },
        N('새벽 두 시, 모니터 구석의 메신저 창에 초록불 하나가 뜬다.', { cam: { zoom: { lv: 2, at: { x: 204, y: 118 } } }, sfx: 'blip' }),
        N(n + '의 이름이 아직 접속 중으로 남아 있는 게 보인다.'),
        Th('yoon', '이 시간에 아직도 안 자고 제안서를 붙들고 있나.'),
        Th('yoon', '나처럼 밤새우다 아침에 실수하면 어쩌려고 그래.'),
        N('윤 팀장이 자판 위에 손을 올렸다가 한 번 깊게 숨을 뱉는다.', { sfx: 'inhale' }),
        { phone: true, sfx: 'blip' }, { say: { phone: true, me: true, name: '윤 팀장', text: '아직 안 자고 온라인이네요. 얼른 자요.' } }, { phone: false, wait: 300 },
        { sfx: 'blip', emote: { who: 'yoon', icon: 'dots', ms: 1000 }, wait: 600 },   // 초록불이 뚝 꺼짐
        N('초록불이 바로 꺼지자 윤 팀장이 입술을 꾹 다문다.'),
        Th('yoon', '말이 너무 딱딱했나. 내일 아침에 커피라도 한 잔 챙겨 줘야지.'),
        N('빈 사무실의 불을 끄고 나서는 윤 팀장의 어깨가 무겁게 처진다.', { actor: { id: 'yoon', walk: { to: 60, anim: 'walk', speed: 0.5, nowait: true } }, light: { i: 0, a: 0, flicker: 300 }, sfx: 'clack' }),
        N('내일 아침 회의까지 남은 시간은 고작 여섯 시간뿐이다.'),
        S_().close(),
      ],
    };
  });

  // ② side.jaemin.1@adult — 송재민의 월요일 밤과 새벽
  reg('dir.side_jaemin_1@adult', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_jaemin_1@adult', next: 'dir.b12_school', start: 'r', stages: { r: studio(false) },
      actors: { jaemin: { sheet: 'jaemin_a', stage: 'r', x: 262, dir: 1, anim: 'stand', z: 10 } },
      beats: [
        S_().open('[송재민의 월요일 밤 · 송재민의 자취방]', { cam: { x: 100, zoom: { lv: 1, at: { x: 270, y: 112 } } }, tint: { col: '#1E2540', a: 0.24 }, music: { stop: true, fade: 600 } }),
        { wait: 800 },
        N('협력사에서 밤늦게 보낸 현장 수정 수치 표가 화면에 떠 있다.', { cam: { zoom: { lv: 2, at: { x: 276, y: 116 } } } }),
        N('송재민이 마른세수를 하며 책상 구석의 접힌 사유서를 힐끗 본다.', { actor: { id: 'jaemin', anim: 'sulk' }, sfx: 'cloth' }),
        Th('jaemin', '지난달에도 현장 수치를 하나 빼먹어서 거래처에 깨졌는데.'),
        Th('jaemin', '이번엔 단 한 줄도 대충 넘길 수가 없어.'),
        N('재민이가 현장 사진 속 숫자와 제안서 표를 하나씩 대조한다.', { actor: { id: 'jaemin', anim: 'stand' }, sfx: 'blip' }),
        N('새벽 한 시를 넘기자 눈가가 붉게 충혈된다.', { cam: { zoom: { lv: 2, at: { x: 250, y: 66 } } }, sfx: 'tick' }),
        { mark: '2.table', call: I_().show('table'), sfx: 'page', wait: 300 },
        holdIns('길게 눌러 수치 옮겨 적기', 1800, { x: 276, y: 110 }, 'blip'),
        { wait: 500 }, { call: I_().hide(), cam: { zoom: { lv: 2, at: { x: 270, y: 116 } } } },
        N('출력물을 정리하던 검지가 날카로운 종이 끝에 살짝 베인다.', { emote: { who: 'jaemin', icon: 'exclaim', ms: 700 }, cam: { shake: { amp: 1, ms: 160 } }, sfx: 'page' }),
        N('재민이가 입술을 깨물고 서랍에서 흰 반창고를 꺼내 감는다.', { sfx: 'rustle' }), ...[{ call: I_().show('band', { k: 1, insSleeve: '#3E4A72' }), sfx: 'glint', wait: 1000 }, { call: I_().hide() }],
        Th('jaemin', '아, 서윤 선배가 잡아 둔 장표보다 두 쪽이나 넘쳤네.'),
        Th('jaemin', '여기서 숫자를 빼면 현장 근거가 통째로 날아가는데…'),
        N('시계가 새벽 세 시 사십 분을 가리킨다.', { cam: { zoom: { lv: 2, at: { x: 250, y: 66 } } }, sfx: 'tick' }),
        N('재민이가 표 맨 아래에 `03:40 최종 확인`이라고 짧게 메모한다.'.replace(/`/g, "'"), { cam: { zoom: { lv: 2, at: { x: 270, y: 116 } } }, sfx: 'pencil' }),
        Th('jaemin', '내일 회의실에서 잘 설명하면 선배도 이해해 주겠지.'),
        Th('jaemin', n + '도 내 편을 좀 들어 줄 거야.'),
        { prop: { id: 'laptop', frame: 2, anim: null }, light: { i: 1, a: 0, flicker: 300 }, sfx: 'clack', wait: 400 },
        N('출근까지 네 시간, 재민이가 옷도 못 갈아입은 채 침대에 눕는다.', { actor: { id: 'jaemin', walk: { to: 150, anim: 'walk', speed: 0.5 } } }),
        N('책상 위 출력물 끝이 새벽 외풍에 낮게 흔들린다.', { cam: { zoom: { lv: 1, at: { x: 230, y: 112 } } }, gust: 0.3 }),
        N('알람을 세 개나 맞춰 두고 나서야 재민이가 겨우 눈을 감는다.', { sfx: ['blip', 'blip', 'blip'] }),
        N('손가락 끝의 흰 반창고가 어둠 속에 희미하게 남는다.', { tint: { col: '#0B0A12', a: 0.4, ms: 900 } }),
        S_().close(),
      ],
    };
  });

  // ③ side.seoyun.1@adult — 한서윤의 화요일 밤
  reg('dir.side_seoyun_1@adult', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_seoyun_1@adult', next: 'dir.b23_school', start: 'r', stages: { r: studio(true) },
      actors: { seoyun: { sheet: 'seoyun_a', stage: 'r', x: 248, dir: 1, anim: 'stand', z: 10 } },
      beats: [
        S_().open('[한서윤의 화요일 밤 · 한서윤의 집]', { cam: { x: 100, zoom: { lv: 1, at: { x: 260, y: 112 } } }, tint: { col: '#1E2540', a: 0.26 }, music: { stop: true, fade: 600 } }),
        { wait: 800 },
        N('탁상 달력의 수요일 외근과 금요일 마감 칸이 붉게 칠해져 있다.', { cam: { zoom: { lv: 2, at: { x: 268, y: 116 } } } }),
        N('한서윤이 커피를 한 모금 마시며 작년 수첩 메모를 덮는다.', { sfx: 'page' }),
        Th('seoyun', "작년에도 '며칠만 기다리자' 했다가 보고를 통째로 놓쳤어."),
        Th('seoyun', '그때 담당자인 나만 불려 가서 고개를 숙였잖아.'),
        N('서윤이가 노란 형광펜 뚜껑을 열고 달력의 마감선을 꾹 긋는다.', { sfx: 'clack', actor: { id: 'seoyun', anim: 'point' } }),
        N('손끝에 노란 형광펜이 살짝 묻는다.'),
        { mark: '2.hiliter', call: I_().show('hiliter', { insAdult: true }), wait: 300 },
        holdIns('길게 눌러 마감선 긋기', 1700, { x: 266, y: 110 }, 'pencil'),
        { wait: 400 }, { call: I_().hide(), actor: { id: 'seoyun', anim: 'stand' }, emote: { who: 'seoyun', icon: 'tangle', ms: 2400 }, wait: 1400 },
        Th('seoyun', '재민 씨가 밤새 고생한 걸 모르는 게 아니야.'),
        Th('seoyun', '근데 내일 나 외근 나간 사이에 틀이 무너지면 다 끝이잖아.'),
        N('서윤이가 노란 메모지에 `외근 다녀올게요. 넘치는 부분은 정리해 줘요.`라고 적는다.'.replace(/`/g, "'"), { prop: { id: 'note', show: true }, sfx: 'pencil' }),
        N('펜을 내려놓고 문장을 한참 내려다본다.', { actor: { id: 'seoyun', anim: 'sulk' } }),
        Th('seoyun', '말이 너무 차갑나… 그래도 ' + n + ' 씨라면 알아서 잘 맞춰 주겠지.'),
        Th('seoyun', '지금 여기서 풀어 주면 금요일 보고가 또 밀릴 거야.'),
        { prop: { id: 'note', show: false }, sfx: 'zip', cam: { zoom: { lv: 2, at: { x: 244, y: 66 } } }, wait: 700 },
        N('서윤이가 안경을 벗고 뻑뻑한 눈가를 두 손가락으로 누른다.', { cam: { zoom: { lv: 2, at: { x: 256, y: 118 } } }, emote: { who: 'seoyun', icon: 'sigh', ms: 1200 } }),
        N('형광펜이 묻은 손끝을 닦지도 못한 채 노트북을 닫는다.', { prop: { id: 'laptop', frame: 2, anim: null }, light: { i: 1, a: 0 }, sfx: 'thump' }),
        Th('seoyun', '이번 금요일만 무사히 넘기자. 제발 이번엔 꼬이지 마.'),
        N('책상 위의 탁상 달력이 스탠드 불빛 아래 조용히 서 있다.', { cam: { zoom: { lv: 2, at: { x: 270, y: 118 } } } }),
        S_().close(),
      ],
    };
  });

  // ④ side.jaemin.2@adult — 유리문을 닫고 나온 뒤, 송재민의 수요일 저녁
  reg('dir.side_jaemin_2@adult', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_jaemin_2@adult', next: 'dir.b23_night', start: 'b', stages: { b: benchSt() },
      actors: { jaemin: { sheet: 'jaemin_a', stage: 'b', x: 216, dir: -1, anim: 'sulk', z: 10 } },
      beats: [
        S_().open('[송재민의 저녁 · 수요일 · 회사 건물 앞 벤치]', { cam: { x: 40, zoom: { lv: 1, at: { x: 210, y: 112 } } }, tint: { col: '#2E2850', a: 0.24 }, music: { stop: true, fade: 600 }, sfx: 'car_pass' }),
        { wait: 900 },
        N('퇴근길 사람들이 스쳐 지나가도 재민은 벤치에서 일어나지 못한다.', { sfx: ['step', 'step'] }),
        N('오후에 세게 닫았던 회의실 유리문 소리가 아직도 귀에 맴돈다.', { sfx: 'slide_door', cam: { shake: { amp: 1, ms: 160 } } }),
        Th('jaemin', '아까 ' + n + ' 손에 펜도 없었는데 내가 너무 몰아붙였나.', { cam: { zoom: { lv: 2, at: { x: 212, y: 118 } } } }),
        Th('jaemin', '선배 메모지만 보고 혼자 욱해서 문을 쾅 닫아 버렸어.'),
        N('재민이가 메신저 창에 `아까 문 세게 닫아서 미안해. 나도 예민했어`라고 적는다.'.replace(/`/g, "'"), { actor: { id: 'jaemin', anim: 'stand' }, sfx: 'blip' }),
        N('전송 칸 위로 올라간 엄지손가락이 한참을 멈춘다.'),
        { emote: { who: 'jaemin', icon: 'cloud', ms: 1600 }, wait: 1200 },
        Th('jaemin', '근데 진짜 내 수정안을 자르려고 했던 거면 어떡해.'),
        Th('jaemin', '먼저 숙였다가 이번에도 내 의견만 빠지면 나만 우스워지잖아.'),
        { mark: '2.phone', call: I_().show('phone', { insTxt: '아까 문 세게 닫아서 미안해. 나도 예민했어', insName: n, insBand: true }), sfx: 'blip', wait: 300 },
        holdIns('길게 눌러 문장 지우기', 1800, { x: 212, y: 110 }, 'blip'),
        { wait: 500 }, { call: I_().hide() },
        N('재민이가 적어 둔 문장을 한 글자도 남기지 않고 지워 버린다.'),
        N('휴대폰 화면을 꺼서 코트 주머니 깊숙이 밀어 넣는다.', { sfx: 'cloth', actor: { id: 'jaemin', anim: 'sulk' } }),
        N('미지근해진 캔커피를 한 번에 들이켜고 벤치에서 일어선다.', { prop: { id: 'can', show: false }, actor: { id: 'jaemin', anim: 'stand' }, sfx: 'clink' }),
        Th('jaemin', '모르겠다. 내일 얼굴 보고 나서 생각하자.'),
        N('재민의 구두 소리가 어두워진 지하철역 쪽으로 무겁게 멀어진다.', { actor: { id: 'jaemin', walk: { to: 30, anim: 'walk', speed: 0.5, nowait: true } } }),
        N('빈 캔커피 통 하나만 벤치 옆 휴지통에 툭 떨어진다.', { sfx: 'clink', cam: { zoom: { lv: 2, at: { x: 200, y: 128 } } } }),
        S_().close(),
      ],
    };
  });

  // ⑤ side.shop.1@adult — 빈 진열대와 회중시계
  reg('dir.side_shop_1@adult', ctx => ({
    id: 'dir.side_shop_1@adult', next: 'dir.b34_school', start: 'in', stages: { in: shopN() },
    actors: { owner: { sheet: 'owner', stage: 'in', x: 276, dir: 1, anim: 'stand', z: 10 } },
    beats: [
      S_().open('[가게 주인의 밤 · 수요일 · 불을 줄인 골동품 가게 「오래뜰」]', { cam: { x: 90, zoom: { lv: 1, at: { x: 290, y: 112 } } }, tint: { col: '#2A1E30', a: 0.26 }, music: { stop: true, fade: 600 } }),
      { wait: 1200 },
      N('골목의 소음이 잦아든 가게 안에 시계 초침 소리만 고르게 흐른다.', { sfx: 'tick' }),
      N('가게 주인이 디스크가 빠진 빈 선반을 안경닦이로 천천히 닦는다.', { actor: { id: 'owner', anim: 'wipe' }, cam: { zoom: { lv: 2, at: { x: 286, y: 118 } } }, sfx: 'cloth' }),
      Th('owner', '사흘째 밤이군. 지금쯤 서랍 구석에 치워 뒀을 때지.'),
      Th('owner', '게임 탓이라 믿고 싶다가도, 곧 그게 아닌 걸 알게 될 거야.'),
      N('주인이 계산대 안쪽 서랍에서 낡은 놋쇠 회중시계 하나를 꺼낸다.', { actor: { id: 'owner', anim: 'hold_cd' }, sfx: ['rustle', 'clink'] }),
      N('시계 뚜껑을 열자 누렇게 바랜 메모가 보인다. 옛 사직서 귀퉁이에 적은 것이다.', { sfx: 'case_open' }),
      { mark: '2.shelf', call: I_().show('shelf'), wait: 300 },
      holdIns('길게 눌러 닦고 시계 올려놓기', 1800, { x: 294, y: 112 }, 'cloth'),
      { sfx: 'watch_tick', wait: 900 }, { call: I_().hide(), prop: { id: 'watch', show: true, play: 'loop', fps: 1 }, actor: { id: 'owner', anim: 'stand' } },
      { call: I_().show('note', { insTxt: '다른 길을 골랐더라면', k: 1 }), sfx: 'page' },
      N("누런 종이 조각에는 빛바랜 잉크로 '다른 길을 골랐더라면'이라 적혀 있다."),
      N('주인이 종이 모서리를 한 번 쓸어 보고 시계를 진열대에 올려놓는다.', { call: I_().hide(), sfx: 'clink', actor: { id: 'owner', anim: 'glasses' } }),
      Th('owner', '나도 서른 즈음엔 밤마다 그 말만 되뇌었지.'),
      Th('owner', '세상을 내 기준대로 돌릴 수 있을 줄 알았던 때가 있었어.'),
      N('진열대 위에 놓인 회중시계가 거꾸로가 아니라 앞으로 천천히 간다.', { cam: { zoom: { lv: 2, at: { x: 298, y: 118 } } }, sfx: 'watch_tick' }),
      N('주인이 주전자의 보리차를 식혀 두며 가게 불을 하나씩 끈다.', { actor: { id: 'owner', anim: 'wipe' }, cam: { zoom: { lv: 2, at: { x: 286, y: 118 } } } }),
      { light: [{ i: 1, a: 0 }], sfx: 'clack', wait: 500 },
      Th('owner', '토요일쯤이면 다시 문종을 울리며 들어오겠군.', { actor: { id: 'owner', anim: 'smile' } }),
      N('어두워진 진열대 위에서 회중시계 바늘만 고르게 움직인다.', { light: [{ i: 0, a: 0.08 }], sfx: 'clack' }),
      S_().close(),
    ],
  }));

  // ⑥ side.seoyun.2@adult — 고쳤다 지운 목차, 한서윤의 목요일 저녁
  reg('dir.side_seoyun_2@adult', ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_seoyun_2@adult', next: 'dir.b34_kitchen', start: 'st', stages: { st: street() },
      actors: { seoyun: { sheet: 'seoyun_a', stage: 'st', x: 270, dir: -1, anim: 'stand', z: 10 } },
      beats: [
        S_().open('[한서윤의 저녁 · 목요일 · 회사 앞 버스 정류장]', { cam: { x: 120, zoom: { lv: 1, at: { x: 270, y: 112 } } }, tint: { col: '#2E2850', a: 0.3 }, music: { stop: true, fade: 600 } }),
        { wait: 800 }, { emote: { who: 'seoyun', icon: 'sigh', ms: 1200 }, sfx: 'sigh', wait: 500 },
        N('서윤이가 정류장 가로등 아래서 목차 메모를 가만히 내려다본다.', { cam: { zoom: { lv: 2, at: { x: 270, y: 120 } } } }),
        N('오후에 사무실에서 내뱉은 차가운 말이 목구멍에 가시처럼 남는다.'),
        Th('seoyun', '따로 올리자고까지 말할 생각은 아니었는데…'),
        Th('seoyun', n + ' 씨, 입술만 달싹이다 굳어 버린 얼굴이 계속 밟히네.'),
        N('서윤이가 연필 뒷면의 지우개로 자기 요약 파트의 칸 선을 지운다.', { sfx: 'erase' }),
        N('줄여 낸 자리에 재민의 현장 수정안을 넣는 새 목차를 끄적인다.', { sfx: 'pencil' }),
        { mark: '2.grid', call: I_().show('grid', { insAdult: true, insTxt: '현장안' }), wait: 300 },
        holdIns('길게 눌러 목차 칸 넓히기', 1800, { x: 270, y: 112 }, 'pencil'),
        { wait: 400 }, { call: I_().hide() },
        Th('seoyun', '내 요약을 두 쪽 줄이면 재민 씨 현장안도 안 자르고 들어가네.'),
        Th('seoyun', '내일 아침에 출근하자마자 이 메모부터 건네 볼까.'),
        { sfx: ['blip', 'pop'], emote: { who: 'seoyun', icon: 'exclaim', ms: 700 }, wait: 300 }, { sfx: 'blip', wait: 300 },
        N('그 순간 휴대폰이 울리며 본부장실의 일정 확인 알림이 화면에 뜬다.'),
        { phone: true }, { say: { phone: true, name: '본부장실', text: '내일 오후 임원 보고 자료, 변동 없이 오전 중 취합 바랍니다.' } }, { phone: false },
        { emote: { who: 'seoyun', icon: 'sweat', ms: 1000 }, sfx: 'erase', call: I_().show('grid', { insAdult: true, insTxt: '', k: 0.45 }), wait: 900 }, { call: I_().hide() },   // 포스트잇 연필선을 급히 반쯤 문질러 지움
        Th('seoyun', '지금 목차를 통째로 뜯어고치다 마감까지 놓치면 어떡해.'),
        Th('seoyun', '작년처럼 또 나 혼자 책임지고 고개를 숙일 순 없어.'),
        N('서윤이가 반쯤 지운 포스트잇을 파일철 안쪽에 붙인 채 가방을 닫는다.', { sfx: 'zip', actor: { id: 'seoyun', anim: 'pack_papers' } }),
        N('도착한 버스 문이 열리며 차가운 저녁 바람이 코트 자락을 스친다.', { sfx: 'car_pass', gust: 0.5 }),
        N('창가에 기댄 서윤의 시선이 어두운 도심 불빛에 멍하니 머문다.', { actor: { id: 'seoyun', walk: { to: 430, anim: 'walk', speed: 0.6, nowait: true } }, cam: { zoom: { lv: 1, at: { x: 300, y: 112 } } } }),
        N('가방 속 파일철의 포스트잇 모서리가 미세하게 흔들린다.'),
        S_().close(),
      ],
    };
  });

  // ⑦ side.yoon.2 — 총대를 멘 복도, 윤 팀장의 금요일 오후
  reg(['dir.side_yoon_2@adult', 'dir.side_mom_2@adult'], ctx => {
    const n = nickOf(ctx);
    return {
      id: 'dir.side_yoon_2@adult', next: 'dir.b45_school', start: 'h', stages: { h: hall(), b: benchSt() },
      actors: { yoon: { sheet: 'yoon', stage: 'h', x: 60, dir: 1, anim: 'walk_papers', z: 10 } },
      beats: [
        S_().open('[윤 팀장의 오후 · 금요일 · 본부장실 앞 복도]', { cam: { x: 0, zoom: { lv: 1, at: { x: 160, y: 112 } } }, tint: { col: '#3A3858', a: 0.16 }, music: { stop: true, fade: 600 },
          actor: { id: 'yoon', walk: { to: 276, anim: 'walk_papers', speed: 0.55, then: 'papers' } } }),
        { emote: { who: 'yoon', icon: 'dots', ms: 1200 }, sfx: 'inhale', wait: 600 },
        N('본부장실 문 앞에서 윤 팀장이 한참 동안 발걸음을 멈춰 선다.', { cam: { zoom: { lv: 2, at: { x: 280, y: 118 } } } }),
        N('어젯밤 탕비실에서 식은 컵을 쥐고 서 있던 자기 모습이 떠오른다.', { tint: { col: '#2E2850', a: 0.36, ms: 300 } }),
        Th('yoon', '지금 이대로 밀어붙이면 세 사람 다 망가지고 말아.', { tint: { col: '#3A3858', a: 0.16, ms: 400 } }),
        Th('yoon', '내가 한 소리 듣더라도 하루만 시간을 벌어 와야지.'),
        N('윤 팀장이 굳은 표정으로 문손잡이를 잡으며 짧게 노크한다.', { sfx: ['thump', 'thump'], actor: { id: 'yoon', anim: 'stand' } }),
        N('문 안쪽에서 낮고 무거운 목소리가 복도로 새어 나온다.', { sfx: 'hmm' }),
        { mark: '2.door', hold: { label: '길게 눌러 문 열고 들어가기', ms: 1500, decay: 0.006, at: { actor: 'yoon' }, onProgress: (k, S) => { S.cam.dark = 0.42 * k; S.cam.darkR = 0.6; } } },
        { actor: { id: 'yoon', show: false }, sfx: 'creak', cam: { dark: 0.5, darkMs: 200 }, wait: 700 },
        { sfx: 'hmm', cam: { shake: { amp: 1, ms: 200 } }, wait: 900 }, { sfx: 'hmm', wait: 1100 },   // 낮은 질책 — 닫힌 문 앞 빈 복도
        { actor: { id: 'yoon', show: true, anim: 'sigh' }, sfx: 'creak', cam: { dark: 0, darkMs: 600 }, wait: 900 },
        Th('yoon', '휴… 한 소리 듣긴 했지만 월요일 아침으로 미루긴 했네.'),
        Th('yoon', '본부장실 직원이 회의실에 바로 안내하겠다고 했으니 다행이야.'),
        N('윤 팀장이 뻐근한 뒷목을 주무르며 엘리베이터 단추를 누른다.', { actor: { id: 'yoon', walk: { to: 258, anim: 'walk', speed: 0.5, then: 'stand' } }, cam: { zoom: { lv: 1, at: { x: 200, y: 112 } } }, sfx: 'blip' }),
        N('화요일 아침 탕비실에서 ' + n + '에게 날을 세웠던 일이 다시 걸린다.'),
        Th('yoon', '화요일 일은 오늘 퇴근 전에 꼭 사과하고 가야지.'),
        Th('yoon', '편의점에서 따뜻한 캔커피라도 두 개 사서 올라갈까.'),
        { trans: { type: 'fade', out: true, ms: 600 } },
        { mark: '3.store', stage: 'b', actor: { id: 'yoon', stage: 'b', x: 300, face: -1, anim: 'stand' }, cam: { x: 40, zoom: { lv: 1, at: { x: 240, y: 112 } } }, prop: { id: 'can', show: false }, tint: { col: '#1E2540', a: 0.3 }, trans: { type: 'fade', out: false, ms: 600 } },
        N('1층 편의점 온장고에서 윤 팀장이 따뜻한 캔커피 두 개를 꺼낸다.', { sfx: 'clink' }),
        N('그때 유리창 너머로 파일철을 끌어안고 걸어가는 ' + n + '의 뒷모습이 스친다.', { emote: { who: 'yoon', icon: 'exclaim', ms: 900 }, sfx: 'heart' }),
        Th('yoon', '어? ' + n + ' 씨가 왜 저렇게 고개를 숙이고 골목으로 가지?'),
        N('윤 팀장이 계산을 서둘러 마치고 어두워진 골목으로 발걸음을 옮긴다.', { actor: { id: 'yoon', walk: { to: 120, anim: 'walk', speed: 0.8, nowait: true } } }),
        S_().close(),
      ],
    };
  });
})();
