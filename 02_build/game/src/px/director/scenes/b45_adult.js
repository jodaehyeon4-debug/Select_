/* 4→5 현실 연출(어른판) — 확정 대본 script/neon/ch4_adult_v2.md(real.b45.end/school/alley_mom/night) — 장면 이름 = 어린이판 + '@adult'
 * 흐름: (게임 4장) → dir.b45_end → dir.b45_school → dir.cut5(어른판은 cut5 안에서 윤 팀장 목소리) → dir.b45_alley_mom → dir.b45_night → (게임 5장)
 * 자취방(bg_studio_room) · 금요일 퇴근 직전 회의실(bg_meet_room + 노을) · 퇴근길 골목(bg_real_alley_dusk) — 골목은 엄마 대신 윤 팀장(캔커피 두 개).
 * 체험: 길게 눌러 노트북 덮기(닿기 직전 퇴근 종소리가 덮음) / 붙잡을 말 고르기(어느 쪽이든 목소리가 묻힘) + 여러 번 눌러 흩어진 서류 끼우기 /
 *       길게 눌러 캔커피 온기 느끼기 / 길게 눌러 수첩 제목 고쳐 쓰기 + 길게 눌러 노트북 덮개 열기 */
(function () {
  'use strict';
  const LIFE = () => D.LIFE || { breath() { }, exhale() { }, shiver() { }, birds() { }, tick() { }, draw() { } };
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  D.ADULT_REST = ['dir.b34_seal', 'dir.b34_school', 'dir.b34_kitchen', 'dir.b34_unseal', 'dir.cut4', 'dir.ch4_open', 'dir.b45_end', 'dir.b45_school', 'dir.cut5', 'dir.b45_alley_mom', 'dir.b45_night']; // 어른판 3→4 · cut.4 · 4장 열기 · 4→5(cut.5 포함)
  const studio = (on, lamp) => ({ w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.32, bgColor: '#171B30', camX: 100,
    layers: [{ img: 'bg_studio_room', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
    props: { laptop: { sheet: 'prop_laptop', x: 284, y: 106, z: 7, frame: on ? 4 : 2, anim: on ? 'loop' : null, fps: 4, range: on ? [4, 6] : null }, coin: { sheet: 'prop_coin', x: 318, y: 120, z: 8, anim: 'loop', fps: 2 },
      notebook: { sheet: 'prop_notebook', x: 262, y: 122, z: 8, frame: 3 }, clock: { sheet: 'prop_clock_night', x: 244, y: 58, z: 3, anim: 'loop', fps: 2, tick: true } },
    lights: [{ x: 196, y: 72, r: 46, a: 0.16, col: '#A8C2EE' }, { x: 298, y: 112, r: 44, a: on ? 0.42 : 0, k: 0.4, col: '#7AD8F5' }].concat(lamp ? [{ x: 266, y: 112, r: 52, a: 0.36, k: 0.5, col: '#F7C77E' }] : []),
    beams: [{ x0: 172, x1: 222, x0b: 210, x1b: 272, y0: 46, y1: 150, a: 0.12, dust: 10 }] });
  const meetDusk = () => ({ w: 448, floor: 150, ambient: 'room', vignette: 0.2, bgColor: '#3E4A66', camX: 40,
    layers: [{ img: 'bg_cls_sky', par: 0.15 }, { img: 'bg_meet_room', par: 1 }],
    props: { papers: { sheet: 'prop_drawing', x: 196, y: 120, z: 7, frame: 0 }, note: { sheet: 'prop_note', x: 236, y: 121, z: 8 }, roll: { sheet: 'prop_roll', x: 200, y: 116, z: 7, frame: 0, show: false } },
    lights: [{ x: 330, y: 70, r: 60, a: 0.26, k: 0.5, col: '#F2A65A' }], beams: [{ x0: 262, x1: 326, x0b: 200, x1b: 300, y0: 30, y1: 150, a: 0.24, dust: 14 }] });

  // ① real.b45.end@adult — 자취방 어둠 위로 퇴근 종소리, 탁상시계가 빠르게 돌아 금요일 오후로
  D.scenes['dir.b45_end@adult'] = function (ctx) {
    const T = { n1: '어두운 자취방 위로 사내 퇴근 종소리가 겹쳐 울린다.', n2: '눈을 깜빡이는 사이 노트북 빛이 형광등으로 바뀐다.',
      n3: '종소리가 멎지 않은 채 금요일 퇴근 직전 회의실로 이어진다.', n4: '탁자 위엔 정리 못 한 공동 제안서 파일철이 놓여 있다.', close: '길게 눌러 노트북 덮기' };
    return {
      id: 'dir.b45_end@adult', next: 'dir.b45_school', start: 'r',
      stages: { r: studio(true) },
      actors: { hero: { sheet: 'hero_ah', stage: 'r', x: 270, dir: 1, anim: 'sit_glow', z: 10 } },
      beats: [
        { mark: '1.cool', letterbox: true, devFrame: 1, cam: { zoom: { lv: 2, at: { x: 298, y: 114 } } }, trans: { type: 'fade', out: false, ms: 600 } },
        { devFrame: { to: 0, ms: 700 }, cam: { zoom: { lv: 2, at: { x: 280, y: 118 } } }, sfx: 'whoosh', wait: 500 },
        { actor: { id: 'hero', anim: 'reach_desk' }, hold: { label: T.close, ms: 1500, decay: 0.006, at: { x: 298, y: 110 }, onProgress: (k, S) => { if (k > 0.85 && !S.vb) { S.vb = 1; S.hold.k = 1; } } } },
        { sfx: 'dingdong', flash: 0.6, cam: { shake: { amp: 2, ms: 400 } }, prop: { id: 'clock', play: 'loop', fps: 14 }, emote: { who: 'hero', icon: 'question', ms: 1600 }, say: { text: T.n1 } },
        { tint: { col: '#FFF0C8', a: 0.5, ms: 800 }, light: { i: 1, a: 0.6 }, say: { text: T.n2 } },
        { sfx: 'dingdong', tint: { col: '#F2A65A', a: 0.7, ms: 900 }, say: { text: T.n3 } },
        { say: { text: T.n4 } },
        { trans: { type: 'fade', out: true, ms: 500 }, mark: 'end', end: true },
      ],
    };
  };

  // ② real.b45.school@adult — 금요일 퇴근 직전 회의실 / 체험: 붙잡을 말 고르기(억지) + 여러 번 눌러 서류 끼우기
  D.scenes['dir.b45_school@adult'] = function (ctx) {
    const nick = nickOf(ctx);
    const T = { cap: '[금요일 퇴근 직전 · 회의실]',
      n1: '회의실 문틈으로 본부장실의 짧은 안내 목소리가 스친다.', v1: '기획팀 제안서, 못 끝냈으면 월요일 아침에 보고해요.',
      n2: '문이 닫히자 회의실 안에 무거운 정적이 내려앉는다.', n3: '송재민이 수정본 뭉치를 가방에 쑤셔 넣으며 팔짱을 낀다.',
      j1: '그냥 내가 빠질게. 내 거 빼면 딱 맞잖아.', s1: '재민 씨, 누가 빠지래요? 마감 맞추자는 거잖아요.',
      s2: '저도 더는 못 붙잡겠어요. ' + nick + ' 씨가 알아서 정해요.', s3: '월요일 아침까지만 최종본 넘겨 주세요. 먼저 갈게요.',
      ask: '누구를 붙잡을까?', oJ: '재민아, 잠깐만 얘기해', oS: '선배, 같이 정리해요',
      h1: '잠깐만요… 저도 두 분 말씀이 다 맞아서…', n4: '철커덕, 회의실 문이 닫히며 복도 발소리가 멀어진다.',
      n5: '빈 회의실에 남은 주인공이 흩어진 서류를 파일철에 끼운다.', n6: '무거운 파일철을 품에 안고 어두워진 퇴근길 골목으로 나선다.', file: '여러 번 눌러 서류 끼우기' };
    return {
      id: 'dir.b45_school@adult', next: 'dir.cut5', start: 'm', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { m: meetDusk() },
      actors: { hero: { sheet: 'hero_a', stage: 'm', x: 220, dir: 1, anim: 'fidget', z: 10 }, jaemin: { sheet: 'jaemin_a', stage: 'm', x: 172, dir: 1, anim: 'arms_cross', z: 9 }, seoyun: { sheet: 'seoyun_a', stage: 'm', x: 268, dir: -1, anim: 'pack_papers', z: 9 } },
      beats: [
        { mark: '1.voice', letterbox: true, caption: T.cap, tint: { col: '#C9666C', a: 0.14 }, cam: { zoom: { lv: 2, at: { x: 220, y: 124 } } }, trans: { type: 'fade', out: false, ms: 700 } },
        { say: { text: T.n1 } },
        { say: { name: '안내 목소리', text: T.v1 } },
        { sfx: 'thump', say: { text: T.n2 } },
        { actor: { id: 'jaemin', anim: 'sulk' }, sfx: 'rustle', say: { text: T.n3 } },
        { wait: 280 }, { actor: { id: 'hero', face: -1 }, wait: 160 }, // 다듬기 2b: 시선이 말하는 쪽을 반 박자 늦게 따라감
        { actor: { id: 'jaemin', anim: 'arms_cross' }, say: { who: 'jaemin', text: T.j1, talk: 'talk', after: 'arms_cross' } },
        { wait: 280 }, { actor: { id: 'hero', face: 1 }, wait: 160 },
        { say: { who: 'seoyun', text: T.s1, talk: 'talk', after: 'idle' } },
        { actor: { id: 'jaemin', anim: 'stand' }, emote: { who: 'jaemin', icon: 'cloud', ms: 2000 }, sfx: 'scuff', wait: 600 },
        { actor: { id: 'seoyun', anim: 'point' }, sfx: 'rustle', call: (S, api) => { const m = S.props.papers; const x0 = m.x; return api.tween(500, k => { m.x = Math.round(x0 + 12 * k); }); } },
        { call: D.INS.show('grid', { k: 0.45, insAdult: true, insTxt: '' }), sfx: 'glint', wait: 900 }, { call: D.INS.hide() }, // 스토리 보강 D-B: 파일철 표지 안쪽, 목차를 넓혀 고쳤다 반쯤 지운 포스트잇
        { actor: { id: 'hero', anim: 'fidget' }, say: { who: 'seoyun', text: T.s2, talk: 'talk', after: 'idle' } },
        { say: { who: 'seoyun', text: T.s3, talk: 'talk', after: 'idle' } },
        { mark: '2.call', actor: [{ id: 'jaemin', face: 1, walk: { to: 300, speed: 0.35, nowait: true } }, { id: 'seoyun', face: 1, walk: { to: 330, speed: 0.35, nowait: true } }], emote: { who: 'hero', icon: 'tangle', ms: 2200 }, cam: { dark: 0.42, darkR: 0.6, darkMs: 500 }, sfx: 'heart', wait: 600 }, // 다듬기 2b: 결정 직전 가장자리 어둡게 + 두근
        { choice: { id: 'b45a_call', prompt: T.ask, items: [{ label: T.oJ, value: 'jaemin' }, { label: T.oS, value: 'seoyun' }] } },
        { cam: { dark: 0, darkMs: 250 } },
        { branch: 'b45a_call', cases: { jaemin: [{ actor: { id: 'hero', anim: 'call' }, wait: 200 }], seoyun: [{ actor: { id: 'hero', anim: 'reach' }, wait: 200 }] } },
        { say: { who: 'hero', text: T.h1, shake: true, cps: 10 } },
        { actor: [{ id: 'jaemin', walk: { to: 470, speed: 0.6, nowait: true } }, { id: 'seoyun', walk: { to: 470, speed: 0.6, nowait: true } }], cam: { zoom: 0, pan: { to: 112, ms: 1600, nowait: true } } },
        { until: S => S.actors.jaemin.x > 440 && S.actors.seoyun.x > 440 },
        { actor: [{ id: 'jaemin', show: false }, { id: 'seoyun', show: false }], sfx: 'thump', cam: { shake: { amp: 1, ms: 200 } }, say: { text: T.n4 } },
        { wait: 800 }, // 다듬기 2b: 문이 닫힌 뒤 빈 정적
        { mark: '3.file', actor: { id: 'hero', anim: 'reach' }, cam: { zoom: { lv: 2, at: { x: 210, y: 124 } } }, say: { text: T.n5 } },
        { prop: [{ id: 'papers', show: false }, { id: 'roll', show: true }], mash: { label: T.file, n: 5, at: { x: 214, y: 112 }, onHit: (i, S, api) => { const m = S.props.roll; m.frame = [1, 0, 2, 3, 4][i - 1]; api.sfx(i === 2 ? 'paper_flap' : 'rustle'); if (i === 2) S.cam.shake = 1, S.cam.shakeDecay = 0.06; } } },
        { prop: { id: 'roll', show: false }, actor: { id: 'hero', anim: 'hold_cd' }, wait: 700 }, { sfx: 'sigh', wait: 500 }, // 다듬기 2b: 파일철을 안고 굳음 → 한숨(멈춘 자세라 숨쉬기가 어깨를 내려앉힘)
        { emote: { who: 'hero', icon: 'cloud', ms: 2600 }, say: { text: T.n6 } },
        { cam: { zoom: 0 }, actor: { id: 'hero', walk: { to: 460, anim: 'walk_sad', speed: 0.4, nowait: true } }, wait: 2200 },
        { trans: { type: 'fade', out: true, ms: 1000 }, mark: 'end', end: true },
      ],
    };
  };

  // ③ real.b45.alley_mom@adult — 퇴근길 골목 가로등 아래, 윤 팀장과 캔커피 / 체험: 길게 눌러 캔커피 온기 느끼기
  D.scenes['dir.b45_alley_mom@adult'] = function (ctx) {
    const nick = nickOf(ctx); const fromCut = ctx && ctx.vars && ctx.vars.c5;
    const T = { y1: nick + ' 씨, 여기 있었네요.', n1: '먹색 어둠이 걷히며 가로등 호박빛이 눈앞에 번진다.',
      n2: '주인공이 깜짝 놀라 고개를 들며 파일철을 고쳐 안는다.', h1: '팀장님…? 여기까지 어떻게 오셨어요?',
      y2: '편의점 들렀다 골목으로 가는 걸 봤어요.', y3: '추운데 왜 여기서 혼자 앉아 있어요. 자, 이거 마셔요.', warm: '길게 눌러 캔커피 온기 느끼기',
      y4: '화요일 아침 일은… 미안했어요. 내가 너무 날을 세웠네요.', y5: '요 며칠 위아래 치이다 보니까 나도 기준 없이 흔들렸네요.',
      n3: '주인공이 캔커피를 내려다보며 어제 탕비실 문틈을 떠올린다.', h2: '저도… 어디에 맞춰야 할지 계속 헷갈렸어요.',
      y6: '팀장이라고, 어른이라고 다 아는 게 아니더라고요.', y7: '이쪽 말을 들으면 저쪽이 걸리고… 나도 자꾸 헤매요.',
      y8: '제안서는 월요일 아침에 셋이 앉아서 다시 풀어요.', y9: '너무 혼자 다 떠안고 있지 마요. 이제 얼른 들어가요.',
      h3: '네, 팀장님… 커피 잘 마실게요.', n4: '주인공이 검은 수첩과 파일철을 품에 안고 골목을 걷는다.' };
    return {
      id: 'dir.b45_alley_mom@adult', next: 'dir.b45_night', start: 'alley', tick: (S, api) => LIFE().tick(S, api), fxMid: (c, S, H) => LIFE().draw(c, S, H), // 다듬기 2: 입김
      stages: { alley: { w: 400, floor: 150, bgColor: '#151A30', ambient: 'wind', vignette: 0.3, camX: 40, layers: [{ img: 'bg_real_alley_dusk', par: 1 }],
        props: { curb: { sheet: 'prop_curb', x: 170, y: 145, z: 8 }, notebook: { sheet: 'prop_notebook', x: 218, y: 147, z: 12, frame: 0 }, pick: { sheet: 'prop_notebook_pick', x: 216, y: 136, z: 12, frame: 0, show: false }, can: { sheet: 'prop_can', x: 0, y: 0, z: 13, show: false }, steam: { sheet: 'prop_steam', x: 0, y: 0, z: 14, anim: 'loop', fps: 4, show: false } },
        lights: [{ x: 199, y: 40, r: 64, a: 0.32, k: 0.5, col: '#F7C77E' }, { x: 210, y: 146, r: 50, a: 0.28, k: 0.5, col: '#F2A65A' }] } },
      actors: { hero: { sheet: 'hero_a', stage: 'alley', x: 200, dir: 1, anim: 'curl', z: 10 }, yoon: { sheet: 'yoon', stage: 'alley', x: 330, dir: -1, anim: 'walk', z: 9 } },
      beats: [
        { mark: '1.found', letterbox: true, cam: { zoom: { lv: 2, at: { x: 240, y: 124 } } }, trans: { type: 'iris', out: false, ms: 900, x: 210, y: 136 }, actor: { id: 'yoon', walk: { to: 238, anim: 'walk', speed: 0.8, then: 'stand' } }, call: S => { LIFE().breath(S, 'hero', { every: 1300, var: 300 }); LIFE().breath(S, 'yoon', { every: 2500, var: 400 }); } },
        fromCut ? { wait: 200 } : { say: { who: 'yoon', text: T.y1 } },
        { say: { text: T.n1 } },
        { actor: { id: 'hero', play: 'curl_look', then: 'curl' }, emote: { who: 'hero', icon: 'exclaim', ms: 900 }, say: { text: T.n2 } },
        { actor: { id: 'hero', x: 200, anim: 'idle' }, say: { who: 'hero', text: T.h1 } },
        { say: { who: 'yoon', text: T.y2, talk: 'talk', after: 'stand' } },
        { actor: { id: 'yoon', anim: 'papers' }, say: { who: 'yoon', text: T.y3, talk: 'talk', after: 'papers' } },
        // 캔커피 하나를 손에 쥐여 주고 곁에 섬 → 어깨가 조금 내려앉음
        { mark: '2.can', prop: { id: 'can', show: true, x: 226, y: 124 }, sfx: 'clink', call: (S, api) => { const c = S.props.can; return api.tween(500, k => { c.x = Math.round(226 - 22 * k); c.y = Math.round(124 + 2 * k); }); } },
        { actor: [{ id: 'hero', anim: 'curl' }, { id: 'yoon', x: 226, anim: 'stand' }], prop: { id: 'can', x: 204, y: 132 }, emote: { who: 'hero', icon: 'sigh', ms: 1600 }, cam: { zoom: { lv: 2, at: { x: 212, y: 130 } } }, wait: 600 },
        { hold: { label: T.warm, ms: 1600, decay: 0.006, at: { x: 206, y: 128 }, onProgress: (k, S) => { const st = S.props.steam; st.show = k > 0.3; st.x = 202; st.y = 122; S.stage.lights[1].a = 0.28 + 0.2 * k; } } },
        { sfx: 'sigh', emote: { who: 'hero', icon: 'sparkle', ms: 1000 }, call: S => { LIFE().exhale(S, 'hero'); LIFE().breath(S, 'hero', { every: 2400, var: 400 }); }, wait: 500 }, // 캔 온기 → 긴 김
        { say: { who: 'yoon', text: T.y4, talk: 'talk', after: 'stand' } },
        { actor: { id: 'yoon', anim: 'sigh' }, say: { who: 'yoon', text: T.y5, talk: 'talk', after: 'stand' } },
        { say: { text: T.n3 } },
        { say: { who: 'hero', text: T.h2 } },
        { say: { who: 'yoon', text: T.y6, talk: 'talk', after: 'stand' } },
        { say: { who: 'yoon', text: T.y7, talk: 'talk', after: 'stand' } },
        // 떨어진 검은 수첩을 주워 먼지를 털고 무릎 위에
        { mark: '3.book', actor: { id: 'yoon', walk: { to: 222, speed: 0.4, then: 'tissue' } }, prop: { id: 'steam', show: false } },
        { prop: [{ id: 'notebook', show: false }, { id: 'pick', show: true, frame: 0, play: 'once', fps: 5 }], sfx: 'rustle', wait: 700 }, // 검은 수첩 줍기 4칸(바닥 → 들림 → 손 높이 → 먼지 털기)
        { burst: { kind: 'dust', x: 222, y: 138, n: 6 }, sfx: 'rustle', wait: 400 },
        { prop: { id: 'pick', show: false }, actor: [{ id: 'yoon', anim: 'stand' }, { id: 'hero', anim: 'curl_look' }], sfx: 'rustle', emote: { who: 'hero', icon: 'dots', ms: 1200 }, wait: 800 },
        { say: { who: 'yoon', text: T.y8, talk: 'talk', after: 'stand' } },
        { say: { who: 'yoon', text: T.y9, talk: 'talk', after: 'stand' } },
        { actor: { id: 'hero', anim: 'hold_cd' }, prop: { id: 'can', show: false }, say: { who: 'hero', text: T.h3 } },
        { cam: { zoom: { lv: 1, at: { x: 160, y: 126 } } }, actor: { id: 'hero', face: -1, walk: { to: 40, anim: 'walk', speed: 0.4, nowait: true } }, say: { text: T.n4 } },
        { trans: { type: 'fade', out: true, ms: 1200 }, mark: 'end', end: true },
      ],
    };
  };

  // ④ real.b45.night@adult — 금요일 밤 자취방 스탠드 / 체험: 길게 눌러 제목 고쳐 쓰기 + 길게 눌러 노트북 덮개 열기
  D.scenes['dir.b45_night@adult'] = function (ctx) {
    const T = { n1: '주인공이 검은 수첩 첫 장의 「그랬더라면」에 줄을 긋는다.', n2: '그 아래에 또박또박 「돌아보기 수첩」이라 새로 적는다.', write: '길게 눌러 수첩 제목 고쳐 쓰기',
      n3: '닳아 뭉툭해진 지우개를 집어 책상 서랍 안쪽에 넣는다.', h1: '지우려고 켜는 게 아니야. 끝을 내 눈으로 보자.', open: '길게 눌러 노트북 덮개 열기',
      n4: '푸르스름한 빛이 자취방 책상과 검은 수첩 위로 퍼진다.', n5: '마지막 구간, 한티재 신호장의 안개가 천천히 열린다.' };
    return {
      id: 'dir.b45_night@adult', next: 'game:ch5', start: 'r',
      stages: { r: (() => { const r = studio(false, true); r.lights[2].a = 0; return r; })() },
      actors: { hero: { sheet: 'hero_ah', stage: 'r', x: 270, dir: 1, anim: 'sit_chair', z: 10 } },
      beats: [
        // 다듬기 2b: 어둠 속 딸깍 → 스탠드가 깜빡이며 켜짐 / 연필 소리 = 누르는 만큼(진행 0.14마다 사각, 떼면 멎음)
        { mark: '1.title', letterbox: true, cam: { zoom: { lv: 2, at: { x: 272, y: 118 } } }, trans: { type: 'fade', out: false, ms: 800 } },
        { wait: 250 }, { sfx: 'clack', light: { i: 2, a: 0.36, flicker: 520 }, wait: 700 },
        { actor: { id: 'hero', anim: 'write' }, sfx: 'pencil', say: { text: T.n1 } },
        { actor: { id: 'hero', anim: 'sit_chair' }, sfx: 'inhale', wait: 400 },
        { hold: { label: T.write, ms: 1600, decay: 0.006, at: { x: 262, y: 116 }, onProgress: (k, S, api) => { const h = S.actors.hero; if (k > 0.05 && h.anim !== 'write') api.anim(h, 'write'); const q = Math.floor(k / 0.14); if (q > (S.vw || 0)) { S.vw = q; api.sfx('pencil'); } } } },
        { say: { text: T.n2 } },
        { actor: { id: 'hero', anim: 'erase' }, sfx: 'slide_door', say: { text: T.n3 } },
        { actor: { id: 'hero', anim: 'sit_chair' }, emote: { who: 'hero', icon: 'sparkle', ms: 1200 }, say: { who: 'hero', text: T.h1 } },
        { mark: '2.open', actor: { id: 'hero', anim: 'reach_coin' }, sfx: 'clink', wait: 700 },
        { actor: { id: 'hero', anim: 'reach_desk' }, hold: { label: T.open, ms: 1500, decay: 0.008, at: { x: 298, y: 110 }, onProgress: (k, S) => { const l = S.props.laptop; l.frame = k < 0.5 ? 2 : k < 0.9 ? 1 : 0; l.anim = null; } } },
        { sfx: 'pc_boot', prop: { id: 'laptop', play: 'loop', fps: 4, range: [4, 6] }, light: { i: 1, a: 0.42 }, actor: { id: 'hero', anim: 'sit_glow' }, say: { text: T.n4 } },
        { cam: { zoom: { lv: 2, at: { x: 299, y: 114 } } }, tint: { col: '#C8B4F0', a: 0.18, ms: 1200 }, sfx: 'rumble', devFrame: { to: 1, ms: 1400 }, say: { text: T.n5 } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };
  // 다듬기 2b: 살아 있는 배우(눈 깜빡임 · 멈춘 자세 숨쉬기) — 골목(alley_mom@adult)은 담당 2 몫이라 제외
  ['dir.b45_end@adult', 'dir.b45_school@adult', 'dir.b45_night@adult'].forEach(id => { const f = D.scenes[id]; if (f) D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
})();
