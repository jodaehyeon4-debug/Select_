/* 3→4 현실 연출(어른판) + cut.4 어른판 — 확정 대본 script/neon/ch3_adult_v2.md(real.b34.seal/school/kitchen/unseal) · 바이블 14.4 / 13절 차이표
 * 흐름: (게임 3장) → dir.b34_seal → dir.b34_school → dir.b34_kitchen → dir.b34_unseal → dir.cut4 → dir.ch4_open → (게임 4장)  — 이름은 어린이판 + '@adult'
 * 자취방(bg_studio_room + 서랍장) · 목요일 회사 사무실(bg_meet_room + 블라인드 햇살) · 목요일 저녁 탕비실 문 앞 복도(bg_pantry_door, 새 그림) · cut.4 어두운 사무실 → 검은 수첩 책상(bg_cut4_desk_a) → 동촌역.
 * 체험: 길게 눌러 디스크를 양말 밑에 밀어 넣기 / 둘 사이에서 입을 열기(어느 쪽이든 목이 잠김) + 연타해서 지우개로 문지르기 /
 *       길게 눌러 문틈에 귀 기울이기 / 길게 눌러 양말 밑 디스크 꺼내기 / (cut.4) 길게 눌러 불씨 켜기
 * 대사는 대본 글자 그대로(속마음 줄은 생각 풍선 — '(속)' 표시는 풍선 모양이 대신함). */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const studio = (on, opt) => Object.assign({ w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.32, bgColor: '#171B30', camX: 100,
    layers: [{ img: 'bg_studio_room', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
    props: { laptop: { sheet: 'prop_laptop', x: 284, y: 106, z: 7, frame: on ? 4 : 2, anim: on ? 'loop' : null, fps: 4, range: on ? [4, 6] : null }, coin: { sheet: 'prop_coin', x: 318, y: 120, z: 8, anim: 'loop', fps: 2 },
      notebook: { sheet: 'prop_notebook', x: 262, y: 122, z: 8, frame: 3 }, drawer: { sheet: 'prop_drawer', x: 337, y: 128, z: 9, frame: 0 } },
    lights: [{ x: 196, y: 72, r: 46, a: 0.16, col: '#A8C2EE' }, { x: 298, y: 112, r: 44, a: on ? 0.42 : 0, k: 0.4, col: '#7AD8F5' }],
    beams: [{ x0: 172, x1: 222, x0b: 210, x1b: 272, y0: 46, y1: 150, a: 0.12, dust: 10 }] }, opt || {});
  const office = () => ({ w: 448, floor: 150, ambient: 'room', vignette: 0.16, bgColor: '#3E4A66', camX: 40,
    layers: [{ img: 'bg_cls_sky_day', par: 0.15 }, { img: 'bg_meet_room', par: 1 }],
    props: { phone: { sheet: 'prop_phone_down', x: 168, y: 123, z: 8 }, papers: { sheet: 'prop_drawing', x: 222, y: 120, z: 7, frame: 0, show: false }, notebook: { sheet: 'prop_notebook', x: 176, y: 122, z: 8, frame: 0, show: false },
      lapJ: { sheet: 'prop_laptop', x: 150, y: 106, z: 6, frame: 4, anim: 'loop', fps: 3, range: [4, 6] }, lapS: { sheet: 'prop_laptop', x: 292, y: 106, z: 6, frame: 4, anim: 'loop', fps: 3, range: [4, 6] } },
    lights: [{ x: 140, y: 70, r: 56, a: 0.22, k: 0.5, col: '#FFF0C8' }, { x: 260, y: 112, r: 40, a: 0.14, col: '#FFF6E5' }],
    beams: [{ x0: 96, x1: 150, x0b: 150, x1b: 222, y0: 24, y1: 150, a: 0.2, dust: 14 }, { x0: 160, x1: 204, x0b: 220, x1b: 270, y0: 24, y1: 150, a: 0.14, dust: 8 }] });
  D.office34 = office;

  // ① real.b34.seal@adult — 수요일 밤 자취방: 디스크를 꺼내 서랍 양말 밑에 / 체험: 길게 눌러 밀어 넣기
  D.scenes['dir.b34_seal@adult'] = function (ctx) {
    const T = { n1: '딸깍, 노트북 옆면에서 은빛 디스크가 미끄러져 나온다.', h1: '회의실도 탕비실도… 이 게임 때문에 꼬이는 거야.',
      n2: '탁, 낡은 레일 소리와 함께 책상 서랍이 끝까지 닫힌다.', n3: '주인공은 500원 동전도 수첩 밑에 덮어 두고 불을 끈다.', hide: '길게 눌러 양말 밑에 밀어 넣기' };
    return {
      id: 'dir.b34_seal@adult', next: 'dir.b34_school', start: 'r',
      stages: { r: studio(true) },
      actors: { hero: { sheet: 'hero_ah', stage: 'r', x: 270, dir: 1, anim: 'sit_glow', z: 10 } },
      beats: [
        { mark: '1.eject', letterbox: true, devFrame: 1, cam: { zoom: { lv: 2, at: { x: 298, y: 112 } } }, trans: { type: 'fade', out: false, ms: 600 } },
        { devFrame: { to: 0, ms: 700 }, cam: { zoom: { lv: 1, at: { x: 286, y: 116 } } }, wait: 400 },
        { sfx: 'tray_open', actor: { id: 'hero', play: 'reach_desk', then: 'sit_chair' }, say: { text: T.n1 } },
        { emote: { who: 'hero', icon: 'tangle', ms: 1800 }, cam: { shake: { amp: 1, ms: 160 } }, wait: 400 },
        { say: { who: 'hero', text: T.h1 } },
        // 모니터 빛이 꺼지며 방이 어두워짐 → 일어나 서랍 앞에 무릎
        { mark: '2.hide', prop: { id: 'laptop', frame: 2, anim: null }, light: { i: 1, a: 0 }, sfx: 'thump', tint: { col: '#0E1020', a: 0.25, ms: 500 } },
        { actor: { id: 'hero', anim: 'stand' }, sfx: 'creak_soft', wait: 300 },
        { actor: { id: 'hero', walk: { to: 322, speed: 0.5, then: 'kneel' } } },
        { actor: { id: 'hero', anim: 'kneel' }, prop: { id: 'drawer', frame: 1 }, sfx: 'slide_door', cam: { zoom: { lv: 2, at: { x: 330, y: 130 } } }, wait: 300 },
        { emote: { who: 'hero', icon: 'cloud', ms: 2400 }, wait: 700 },
        { hold: { label: T.hide, ms: 1500, decay: 0.01, at: { x: 348, y: 128 }, onProgress: (k, S, api) => { const h = S.actors.hero; if (k > 0.05 && h.anim !== 'kneel_push') api.anim(h, 'kneel_push'); if (k > 0.6 && !S.v34) { S.v34 = 1; api.sfx('rustle'); } } } },
        { prop: { id: 'drawer', frame: 0 }, actor: { id: 'hero', anim: 'kneel' }, sfx: 'thump', cam: { shake: { amp: 2, ms: 300 }, punch: { lv: 1, ms: 200, at: { x: 330, y: 130 } } }, wait: 350 }, // 다듬기 2b: 쾅 뒤 0.35초 정적
        { say: { text: T.n2 } },
        // 동전을 수첩 밑에 덮고 스탠드 불을 끔
        { mark: '3.coin', actor: { id: 'hero', anim: 'stand' }, cam: { zoom: { lv: 2, at: { x: 300, y: 118 } } }, wait: 300 },
        { actor: { id: 'hero', play: 'reach', then: 'stand' }, sfx: 'clink', call: (S, api) => { const n = S.props.notebook, c = S.props.coin; const x0 = n.x; return api.tween(500, k => { n.x = Math.round(x0 + (c.x - 2 - x0) * k); if (k > 0.9) c.show = false; }); } },
        { emote: { who: 'hero', icon: 'sigh', ms: 1400 }, say: { text: T.n3 } },
        { sfx: 'clack', light: { i: 0, a: 0.05 }, tint: { col: '#0A0C18', a: 0.6, ms: 400 }, wait: 700 },
        { sfx: 'sigh', wait: 600 }, // 다듬기 2b: 불 꺼진 어둠 속 한숨 한 번(소리만)
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ② real.b34.school@adult — 목요일 회사 사무실 / 체험: 둘 사이에서 입을 열기(어느 쪽이든 목이 잠김) + 연타해서 수첩 문지르기
  D.scenes['dir.b34_school@adult'] = function (ctx) {
    const T = { cap: '[목요일 · 회사 사무실]',
      n1: '외근에서 돌아온 서윤 선배가 빈칸 투성이 초안을 펼친다.', s1: '약속이랑 다르잖아요. 어제 정리해 두기로 했잖아요.', j1: '내 거 자르려다 말았다며. 그러니까 비어 있지.', // 스토리 보강 D-B: 한서윤 해요체 교정(코디네이터 결정)
      s2: '임원 보고가 내일인데… 그냥 제 파트만 따로 올릴까요?', j2: '선배 마음대로 하세요. 저도 수정안 뺄게요.',
      ask: '둘 사이에서 입을 열까?', o1: '잠깐만요, 어제 오해가 있었어요', o2: '제 잘못이에요, 제가 정리할게요',
      n2: '입술만 달싹였지만 키보드 소리만 사무실을 채운다.', n3: '점심 뒤 창가에서 수첩 메모 위로 지우개를 문지른다.',
      t1: '게임을 꺼도… 아무것도 안 멈추잖아…', t2: '그때 말이라도 꺼냈더라면… 지우개 가루만 쌓이네…', rub: '연타해서 지우개로 문지르기' };
    const typing = { call: (S, api) => { let n = 0; const id = setInterval(() => { if (n++ > 9 || S.skip) return clearInterval(id); api.sfx(n % 3 ? 'blip' : 'clack'); }, 130); } };
    return {
      id: 'dir.b34_school@adult', next: 'dir.b34_kitchen', start: 'o', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { o: office() },
      actors: { jaemin: { sheet: 'jaemin_a', stage: 'o', x: 176, dir: 1, anim: 'arms_cross', z: 9 }, hero: { sheet: 'hero_a', stage: 'o', x: 220, dir: 1, anim: 'fidget', z: 10 },
        seoyun: { sheet: 'seoyun_a', stage: 'o', x: 300, dir: -1, anim: 'walk', z: 9 } },
      beats: [
        { mark: '1.draft', letterbox: true, caption: T.cap, cam: { x: 40, zoom: { lv: 1, at: { x: 226, y: 116 } } }, trans: { type: 'fade', out: false, ms: 700 }, actor: { id: 'seoyun', x: 330, walk: { to: 264, speed: 0.6, then: 'pack_papers', nowait: true } } },
        { until: S => !S.actors.seoyun.walk, prop: { id: 'papers', show: true }, sfx: 'paper_flap', say: { text: T.n1 } },
        { sfx: 'tick', wait: 280 }, { sfx: ['tick', 'clink'], cam: { shake: { amp: 1, ms: 140 } }, wait: 420 }, // 스토리 보강 D-B: 손목시계를 두 번 → 볼펜을 탁 떨어뜨림
        { actor: { id: 'seoyun', anim: 'point' }, say: { who: 'seoyun', text: T.s1, talk: 'point', after: 'idle' } },
        { wait: 300 }, { actor: { id: 'hero', face: -1 }, wait: 180 }, // 다듬기 2b: 시선이 말하는 쪽을 반 박자 늦게 따라감
        { actor: { id: 'jaemin', anim: 'sulk' }, say: { who: 'jaemin', text: T.j1, talk: 'talk', after: 'sulk' } },
        // 재민이 연필로 톡톡 → 고개를 돌림, 서윤 한숨, 가운데 주인공 어깨가 굳음
        { sfx: 'pencil', actor: { id: 'jaemin', anim: 'arms_cross' }, wait: 250 }, { sfx: 'pencil', wait: 250 }, { sfx: 'pencil', actor: { id: 'jaemin', face: -1 }, wait: 300 },
        { actor: [{ id: 'seoyun', anim: 'sulk' }, { id: 'hero', anim: 'fidget' }], emote: [{ who: 'seoyun', icon: 'sigh', ms: 1400 }, { who: 'hero', icon: 'sweat', ms: 1200 }], cam: { zoom: { lv: 2, at: 'hero' } }, wait: 900 },
        { cam: { zoom: { lv: 1, at: { x: 226, y: 116 } } }, actor: [{ id: 'seoyun', anim: 'idle' }, { id: 'hero', face: 1 }], say: { who: 'seoyun', text: T.s2, talk: 'talk', after: 'sulk' } },
        { wait: 280 }, { actor: { id: 'hero', face: -1 }, wait: 160 },
        { actor: { id: 'jaemin', face: 1, anim: 'sulk' }, say: { who: 'jaemin', text: T.j2, talk: 'talk', after: 'sulk' } },
        // 동시에 각자 모니터로 돌아앉음
        { mark: '2.choice', actor: [{ id: 'jaemin', face: -1, walk: { to: 160, speed: 0.4, keepDir: true, then: 'sulk', nowait: true } }, { id: 'seoyun', face: 1, walk: { to: 284, speed: 0.4, keepDir: true, then: 'sulk', nowait: true } }], sfx: 'scuff', wait: 700 },
        // 다듬기 2b: 결정 직전 = 2배 + 가장자리 어둡게 + 두근 → 고른 뒤 풀림
        { actor: [{ id: 'jaemin', face: -1 }, { id: 'seoyun', face: 1 }, { id: 'hero', face: 1 }], emote: { who: 'hero', icon: 'tangle', ms: 2600 }, cam: { zoom: { lv: 2, at: { x: 222, y: 118 } }, dark: 0.42, darkR: 0.6, darkMs: 500 }, sfx: 'heart', wait: 700 },
        { choice: { id: 'b34a_talk', prompt: T.ask, items: [{ label: T.o1, value: 'misread' }, { label: T.o2, value: 'mine' }] } },
        { cam: { dark: 0, darkMs: 300 }, sfx: 'inhale' },
        { branch: 'b34a_talk', cases: {
          misread: [{ actor: { id: 'hero', face: -1, anim: 'call' }, wait: 400 }],
          mine: [{ actor: { id: 'hero', face: 1, anim: 'reach' }, wait: 400 }],
        } },
        // 어느 쪽이든 목이 잠김 — 입만 달싹, 타자 소리가 덮음
        Object.assign({ actor: { id: 'hero', anim: 'talk' }, cam: { zoom: { lv: 2, at: 'hero' } }, emote: { who: 'hero', icon: 'dots', ms: 1600 }, wait: 1300 }, typing),
        { actor: { id: 'hero', anim: 'look_down' }, say: { text: T.n2 } },
        { mark: '3.rub', trans: { type: 'fade', out: true, ms: 600 } },
        { actor: [{ id: 'hero', x: 156, face: 1, anim: 'erase' }, { id: 'jaemin', show: false }, { id: 'seoyun', show: false }], prop: [{ id: 'papers', show: false }, { id: 'notebook', show: true }, { id: 'lapJ', show: false }], beam: { i: 0, a: 0.3 },
          cam: { zoom: { lv: 2, at: { x: 168, y: 118 } } }, tint: { col: '#FFE2B0', a: 0.08 } },
        { trans: { type: 'fade', out: false, ms: 600 }, say: { text: T.n3 } },
        { mash: { label: T.rub, n: 6, at: { x: 180, y: 120 }, onHit: (i, S, api) => { api.sfx('erase'); api.burst('crumb', 181, 123, 4); } } },
        { actor: { id: 'hero', anim: 'sit_chair' }, emote: { who: 'hero', icon: 'cloud', ms: 2000 }, wait: 600 },
        { say: { who: 'hero', think: true, text: T.t1 } },
        { actor: { id: 'hero', anim: 'erase' }, say: { who: 'hero', think: true, text: T.t2 } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ③ real.b34.kitchen@adult — 목요일 저녁 탕비실 문 앞 / 체험: 길게 눌러 문틈에 귀 기울이기
  D.scenes['dir.b34_kitchen@adult'] = function (ctx) {
    const T = { n1: '야근 전 빈 머그컵을 들고 탕비실로 향한다.', y1: '네, 본부장님. 내일 일정 맞추겠습니다.',
      n2: '통화가 끊긴 뒤 탕비실 안에 긴 숨소리가 떨어진다.', y2: '위아래 눈치 보다가… 아까 괜히 날을 세웠네.',
      y3: '이쪽 말을 들으면 저쪽이 걸리고… 나도 모르겠다.', t1: '다 알고 계신 줄 알았는데… 팀장님도 흔들리고 있었구나…', ear: '길게 눌러 문틈에 귀 기울이기' };
    return {
      id: 'dir.b34_kitchen@adult', next: 'dir.b34_unseal', start: 'hall',
      stages: { hall: { w: 384, floor: 150, ambient: 'room', vignette: 0.34, bgColor: '#1A1E2C', camX: 0, layers: [{ img: 'bg_pantry_door', par: 1 }],
        scale: { '탕비실 문(54 = 어른×1.5)': [96, 150, 54, 1] },
        lights: [{ x: 226, y: 112, r: 40, a: 0.3, k: 0.5, col: '#F7C77E' }, { x: 210, y: 160, r: 30, a: 0.2, col: '#D9944E' }, { x: 320, y: 30, r: 40, a: 0.12, col: '#E8EEF6' }] } },
      actors: { hero: { sheet: 'hero_a', stage: 'hall', x: 20, dir: 1, anim: 'walk_cup', z: 10 }, yoon: { sheet: 'yoon', stage: 'hall', x: 222, dir: -1, anim: 'watch', z: 6 } },
      beats: [
        { mark: '1.hall', letterbox: true, caption: '[목요일 저녁 · 탕비실 앞]', cam: { x: 0, zoom: { lv: 1, at: { x: 150, y: 118 } } }, trans: { type: 'fade', out: false, ms: 700 }, actor: { id: 'hero', walk: { to: 186, anim: 'walk_cup', speed: 0.5, then: 'stand_cup', nowait: true } } },
        { say: { text: T.n1 } },
        { until: S => !S.actors.hero.walk },
        { actor: { id: 'yoon', anim: 'talk' }, say: { who: 'yoon', text: T.y1, talk: 'talk', after: 'watch' } },
        // 문턱 한 뼘 앞에서 멈춤 — 문틈으로 이마를 짚는 실루엣
        { actor: [{ id: 'hero', anim: 'stand_cup' }, { id: 'yoon', anim: 'sigh' }], emote: { who: 'hero', icon: 'dots', ms: 1600 }, cam: { zoom: { lv: 2, at: { x: 208, y: 120 } } }, wait: 800 },
        { mark: '2.ear', hold: { label: T.ear, ms: 1500, decay: 0.008, at: { x: 226, y: 104 }, onProgress: (k, S, api) => { const h = S.actors.hero; if (k > 0.05 && h.anim !== 'listen_cup') api.anim(h, 'listen_cup'); S.cam.dark = 0.45 * k; S.cam.darkR = 0.42; } } },
        { cam: { dark: 0.35 }, sfx: 'sigh', emote: { who: 'yoon', icon: 'sigh', ms: 1600 }, say: { text: T.n2 } },
        { say: { who: 'yoon', text: T.y2, talk: 'talk', after: 'sigh' } },
        { mark: '3.grip', actor: { id: 'hero', anim: 'grip_cup' }, emote: { who: 'hero', icon: 'exclaim', ms: 700 }, sfx: 'heart', cam: { shake: { amp: 1, ms: 120 } }, wait: 700 },
        { say: { who: 'yoon', text: T.y3, talk: 'talk', after: 'watch' } },
        { cam: { dark: 0, darkMs: 500, zoom: { lv: 2, at: 'hero' } }, say: { who: 'hero', think: true, text: T.t1 } },
        { actor: { id: 'hero', anim: 'grip_cup' }, wait: 420 }, // 다듬기 2b: 물러나기 전 0.4초 굳음
        { cam: { zoom: { lv: 1, at: { x: 120, y: 118 } } }, actor: { id: 'hero', face: -1, walk: { to: 10, anim: 'tiptoe_cup', speed: 0.3, nowait: true } }, wait: 2400 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ④ real.b34.unseal@adult — 목요일 밤 자취방: 이불을 걷고 서랍 양말 밑 디스크를 다시 / 체험: 길게 눌러 꺼내기
  D.scenes['dir.b34_unseal@adult'] = function (ctx) {
    const T = { n1: '불 꺼진 방, 지우개 가루처럼 못 한 말들이 머릿속에 번진다.', t1: '게임 탓이 아니었네… 팀장님도 헷갈리시는데, 난 어떡하지…',
      n2: '딸깍, 디스크가 들어가며 노트북 회전음이 낮게 울린다.', n3: '푸르스름한 빛이 방을 채우고, 화면 위로 어두운 사무실이 겹친다.', take: '길게 눌러 양말 밑 디스크 꺼내기' };
    const r = studio(false); r.props.coin.show = false; r.lights[0].a = 0.1;
    return {
      id: 'dir.b34_unseal@adult', next: 'dir.cut4', start: 'r',
      stages: { r },
      actors: { hero: { sheet: 'hero_a_bed', stage: 'r', x: 100, y: 141, dir: 1, anim: 'bed_wide', z: 10 } },
      beats: [
        { mark: '1.ceiling', letterbox: true, cam: { x: 0, zoom: { lv: 1, at: { x: 120, y: 128 } } }, sfx: 'tick', trans: { type: 'fade', out: false, ms: 900 } },
        { actor: { id: 'hero', play: 'bed_toss', then: 'bed_wide' }, sfx: 'rustle', say: { text: T.n1 } },
        { emote: { who: 'hero', icon: 'dots', ms: 1400 }, cam: { zoom: { lv: 2, at: { x: 104, y: 132 } } }, say: { who: 'hero', think: true, text: T.t1 } },
        { wait: 500 }, { sfx: 'inhale', wait: 450 }, // 다듬기 2b: 정적 → 숨 들이쉼(마음먹음) → 일어남
        { actor: { id: 'hero', play: 'bed_situp', hold: 300 }, sfx: 'rustle' },
        { mark: '2.take', actor: { id: 'hero', sheet: 'hero_ah', x: 150, y: null, anim: 'stand' }, cam: { zoom: 0, x: 60 }, sfx: 'creak_soft', wait: 300 },
        { actor: { id: 'hero', walk: { to: 322, speed: 0.45, then: 'kneel' } }, cam: { pan: { to: 110, ms: 1600, nowait: true } } },
        { actor: { id: 'hero', anim: 'kneel' }, prop: { id: 'drawer', frame: 1 }, sfx: 'slide_door', cam: { zoom: { lv: 2, at: { x: 330, y: 130 } } }, wait: 300 },
        { hold: { label: T.take, ms: 1400, decay: 0.01, at: { x: 348, y: 128 }, onProgress: (k, S, api) => { if (k > 0.5 && S.props.drawer.frame !== 2) { S.props.drawer.frame = 2; api.sfx('rustle'); } } } },
        { actor: { id: 'hero', anim: 'kneel_take' }, sfx: 'case_open', emote: { who: 'hero', icon: 'sparkle', ms: 1000 }, prop: { id: 'drawer', frame: 1 }, wait: 900 },
        { mark: '3.insert', cam: { zoom: { lv: 2, at: { x: 290, y: 116 } } }, actor: { id: 'hero', x: 270, anim: 'sit_chair' }, prop: { id: 'drawer', frame: 0 }, sfx: 'creak_soft', wait: 400 },
        { actor: { id: 'hero', play: 'insert_cd', then: 'sit_chair' }, sfx: 'cd_click', wait: 200 },
        { prop: { id: 'laptop', play: 'loop', fps: 4, range: [4, 6] }, light: { i: 1, a: 0.42, flicker: 360 }, sfx: 'pc_boot', actor: { id: 'hero', anim: 'sit_glow' }, say: { text: T.n2 } },
        { tint: { col: '#3A4A78', a: 0.3, ms: 900 }, cam: { zoom: { lv: 2, at: { x: 298, y: 112 } } }, say: { text: T.n3 } },
        { trans: { type: 'fade', out: true, ms: 700 }, mark: 'end', end: true },
      ],
    };
  };

  // cut.4@adult — 어린이판 cut.4 와 같은 샷 셋: 교실 대신 어두운 사무실(창 하나) · 노란 수첩 대신 검은 수첩 · 등불 든 주인공은 어른 기관사(hero_a_hat — 게임 속이라 모자)
  D.scenes['dir.cut4@adult'] = function (ctx) {
    const sc = D.scenes['dir.cut4'](ctx);
    const o = office(); o.ambient = null; o.props = {}; o.c4wins = [{ x: 68, y: 18, w: 146, h: 80 }];
    o.layers = [{ img: 'bg_cls_sky_day', par: 0.15 }, { img: 'bg_meet_room', par: 1 }];
    sc.id = 'dir.cut4@adult'; sc.stages.cls = o;
    sc.stages.desk.layers = [{ img: 'bg_cut4_desk_a', par: 1 }]; sc.stages.desk.bgColor = '#16141C';
    sc.actors.hero = Object.assign({}, sc.actors.hero, { sheet: 'hero_a_hat' });
    return sc;
  };
  // 다듬기 2b: 살아 있는 배우(눈 깜빡임 · 멈춘 자세 숨쉬기)
  ['dir.b34_seal@adult', 'dir.b34_school@adult', 'dir.b34_kitchen@adult', 'dir.b34_unseal@adult'].forEach(id => { const f = D.scenes[id]; if (f) D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
})();
