/* 현실 엔딩(어른판) — 확정 대본 script/neon/ch5_adult_v2.md(real.end.1 · 2 · 3 · 4.*) — 장면 이름 = 어린이판 + '@adult'
 * 자취방 아침(bg_studio_morning) → 현관(bg_genkan) / 「오래뜰」 낮 / 월요일 아침 회의실(bg_meet_room + 낮 하늘) / 위에서 본 회의 테이블(bg_paper_top_a)
 * 체험: end_1 길게 눌러 신발 끈 단단히 묶기 / end_2 물건 골라 보기(무엇을 골라도 주인의 같은 말로 이어짐) / end_3 길게 눌러 구분선 지우기 + 길게 눌러 새 칸 선 긋기 /
 *       star 눌러서 세 이름 올리기 / moon 여러 번 눌러 점심 약속 날짜 적기 / lamp 길게 눌러 마지막 줄 저장 / rest 눌러서 펜 톡 내려놓기 */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  const TOP = () => D.TOP, EST = () => D.END_ST, EFX = (c, S, H) => D.END_FX.topFx(c, S, H);
  const studioM = () => ({ w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.08, bgColor: '#C8AE9C', camX: 0,
    layers: [{ img: 'bg_studio_morning', par: 1 }, { img: 'bg_room_morning_fg', par: 1.2, front: true }],
    props: { laptop: { sheet: 'prop_laptop', x: 284, y: 106, z: 7, frame: 0 }, coin: { sheet: 'prop_coin', x: 318, y: 120, z: 8 }, notebook: { sheet: 'prop_notebook', x: 262, y: 122, z: 8, frame: 3 }, cup: { sheet: 'prop_teacup', x: 0, y: 0, z: 13, show: false } },
    lights: [{ x: 196, y: 72, r: 58, a: 0.34, col: '#FFF6E5' }],
    beams: [{ x0: 172, x1: 222, x0b: 214, x1b: 290, y0: 46, y1: 150, a: 0.32, dust: 22 }] });
  const meetM = () => ({ w: 448, floor: 150, ambient: 'room', vignette: 0.08, bgColor: '#9FD0F0', camX: 40,
    layers: [{ img: 'bg_cls_sky_day', par: 0.15 }, { img: 'bg_meet_room', par: 1 }],
    props: { papers: { sheet: 'prop_drawing', x: 196, y: 120, z: 7, frame: 0 }, note: { sheet: 'prop_note', x: 236, y: 121, z: 8 }, notebook: { sheet: 'prop_notebook', x: 222, y: 122, z: 8, frame: 3, show: false } },
    lights: [{ x: 160, y: 70, r: 60, a: 0.32, col: '#FFF6E5' }], beams: [{ x0: 136, x1: 196, x0b: 180, x1b: 260, y0: 30, y1: 150, a: 0.28, dust: 16 }] });
  const people = (hx) => ({ hero: { sheet: 'hero_a', stage: 'm', x: hx || 220, dir: 1, anim: 'idle', z: 10 }, jaemin: { sheet: 'jaemin_a', stage: 'm', x: 172, dir: 1, anim: 'idle', z: 9 }, seoyun: { sheet: 'seoyun_a', stage: 'm', x: 268, dir: -1, anim: 'idle', z: 9 } });
  const Z = { zoom: { lv: 2, at: { x: 220, y: 124 } } };
  const A_LINES = S => { const t = TOP(); t.line(S, 'a', 100, 92, 304, 92, { thick: true }); t.line(S, 'b', 168, 34, 168, 154, { thick: true }); t.line(S, 'c', 238, 34, 238, 154, { thick: true }); };
  const A_NEW = (S, drawn) => { const t = TOP(); t.line(S, 'n1', 104, 104, 300, 104, { g: drawn ? 1 : 0, col: '#24304A', thick: true }); };

  // ═════════ real.end.1@adult — 토요일 아침 자취방 → 현관 ═════════
  D.scenes['dir.end_1@adult'] = function (ctx) {
    const api = D.api;
    const T = { cap: '[토요일 아침 · 자취방]',
      n1: '커튼 틈으로 들어온 토요일 아침 햇살이 책상 위를 비춘다.', n2: '주인공이 노트북 덮개를 닫고 미지근한 물 한 잔을 마신다.',
      n3: '휴대폰 화면에 윤 팀장의 짧은 메시지가 와 있다.', m1: '어제 얘기해 줘서 고마웠어요. 주말엔 일 잊고 푹 쉬세요.',
      n4: '주인공이 코트를 걸치고 현관을 나서다 문턱에 발끝이 걸린다.', n5: '벽을 짚고 멈춰 선 뒤 피식 웃으며 신발 끈을 고쳐 묶는다.',
      tie: '길게 눌러 신발 끈 단단히 묶기', t1: '예전 같으면 뭘 잘못해서\n하루가 꼬이나 했겠지.', t2: '문턱이 조금 높았고,\n끈이 풀렸을 뿐인데.' };
    return {
      id: 'dir.end_1@adult', next: 'dir.end_2', start: 'r', fxMid: EFX,
      stages: { r: studioM(), gk: EST().genkan() },
      actors: { hero: { sheet: 'hero_ah', stage: 'r', x: 270, dir: 1, anim: 'sit_chair', z: 10 } },
      beats: [
        { mark: '1.room', letterbox: true, caption: T.cap, cam: { x: 120, zoom: { lv: 2, at: { x: 280, y: 118 } } }, trans: { type: 'fade', out: false, ms: 900 }, music: { play: 'calm', fade: 2000 } },
        { say: { text: T.n1 } },
        { actor: { id: 'hero', anim: 'reach_desk' }, prop: { id: 'laptop', frame: 2 }, sfx: 'case_open', wait: 400 },
        { actor: { id: 'hero', anim: 'sit_chair' }, prop: { id: 'cup', show: true, x: 276, y: 117 }, sfx: 'clink', say: { text: T.n2 } },
        { prop: { id: 'cup', show: false }, sfx: 'blip', actor: { id: 'hero', anim: 'sit_phone' }, emote: { who: 'hero', icon: 'exclaim', ms: 700 }, phone: true },
        { say: { text: T.n3 } },
        { say: { phone: true, name: '윤 팀장(메시지)', text: T.m1 } },
        { phone: false, emote: { who: 'hero', icon: 'music', ms: 1300 }, wait: 700 },
        { cam: { zoom: { lv: 1, at: { x: 150, y: 118 } } }, actor: { id: 'hero', sheet: 'hero_ah', anim: 'idle', face: -1, walk: { to: 34, anim: 'walk', speed: 0.6 } } },
        { actor: { id: 'hero', sheet: 'hero_a', anim: 'fix_muffler' }, sfx: 'rustle', wait: 900 },
        { trans: { type: 'fade', out: true, ms: 400, sfx: false } },
        { mark: '2.trip', stage: 'gk', cam: { x: 24, zoom: { lv: 2, at: { x: 214, y: 124 } } }, actor: { id: 'hero', stage: 'gk', x: 130, face: 1, anim: 'walk' } },
        { trans: { type: 'fade', out: false, ms: 400 }, actor: { id: 'hero', walk: { to: 212, anim: 'walk', speed: 0.6 } } },
        { actor: { id: 'hero', play: 'stumble', then: 'idle' }, sfx: 'thump', cam: { shake: { amp: 1, ms: 220 } }, emote: { who: 'hero', icon: 'exclaim', ms: 1000 } },
        { say: { text: T.n4 } },
        { actor: { id: 'hero', anim: 'reach' }, say: { text: T.n5 } },
        // 주머니 속 500원 동전과 디스크 케이스 확인
        { actor: { id: 'hero', x: 232, anim: 'reach_coin' }, sfx: 'clink', emote: { who: 'hero', icon: 'sparkle', ms: 1100 }, wait: 900 },
        { mark: '3.tie', actor: { id: 'hero', anim: 'crouch' }, cam: { zoom: { lv: 2, at: { x: 234, y: 140 } } }, call: S => { S.lace = { k: 0 }; } },
        { hold: { label: T.tie, ms: 1700, decay: 0.006, at: { x: 236, y: 146 }, onProgress: (k, S, a) => { S.lace.k = Math.max(S.lace.k, k); const q = Math.floor(k * 3); if (q !== S.laceQ) { S.laceQ = q; a.sfx('rustle'); } } } },
        { sfx: 'sparkle', burst: { kind: 'spark', x: 236, y: 146, n: 5 }, actor: { id: 'hero', anim: 'idle' }, cam: { zoom: { lv: 2, at: { x: 240, y: 124 } } } },
        { say: { who: 'hero', think: true, text: T.t1 } },
        { say: { who: 'hero', think: true, text: T.t2 } },
        { mark: '4.out', sfx: 'creak', call: (S, a) => { S.stage.lights[1].a = 0.4; S.stage.beams[0].a = 0.36; return a.tween(800, k => { S.door = k; }); } },
        { actor: { id: 'hero', walk: { to: 316, anim: 'walk', speed: 0.6 } } },
        { actor: { id: 'hero', show: false }, flash: 0.2, wait: 300 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ═════════ real.end.2@adult — 토요일 낮 「오래뜰」 / 체험: 물건 골라 보기 ═════════
  D.scenes['dir.end_2@adult'] = function (ctx) {
    const api = D.api; const HX = 236;
    const T = { cap: '[토요일 낮 · 골동품 가게 「오래뜰」]',
      n1: '역 뒤 좁은 골목 모퉁이, 「오래뜰」은 사라지지 않고 열려 있다.', n2: '문 위 작은 종이 딸랑 울리고 오래된 종이 냄새가 감돈다.',
      n3: '진열대 구석, 디스크가 있던 자리에 낡은 회중시계 하나가 놓여 있다.', n4: '가게 주인이 안경 너머로 주인공을 보며 김 나는 보리차 컵을 내민다.',
      h1: '사장님, 이 디스크 좀 이상해요.', h2: '고른 대로 되지도 않고, 자꾸 현실이랑 겹쳐서 헷갈렸어요.',
      ask: '무엇을 살펴볼까?', i1: '낡은 회중시계', i2: '김 나는 보리차 컵', i3: '「오래뜰 5호선」 디스크 케이스',
      o1: '게임이 세상을 뒤집은 게 아니야.', o2: '원래 세상이 네가 고른 대로만 굴러가질 않아.',
      o3: '그래서 다들 헷갈리면서 또 고르는 거야.', n5: '주인공이 디스크 케이스를 들어 보이며 조심스레 묻는다.',
      h3: '케이스… 돌려드리러 왔는데, 여기 두고 갈까요?', o4: '가지고 있어. 가끔 생각날 때 꺼내 보게.' };
    return {
      id: 'dir.end_2@adult', next: 'dir.end_3', start: 'in', fxMid: EFX,
      stages: { in: EST().shopDay() },
      actors: { hero: { sheet: 'hero_a', stage: 'in', x: -20, dir: 1, anim: 'walk', z: 10 }, owner: { sheet: 'owner', stage: 'in', x: 404, dir: 1, anim: 'work', z: 9 } },
      beats: [
        { mark: '1.enter', letterbox: true, caption: T.cap, sfx: 'bell', cam: { x: 0, follow: 'hero', lead: 30, k: 0.06 }, trans: { type: 'fade', out: false, ms: 800 }, actor: { id: 'hero', walk: { to: 120, anim: 'walk', speed: 0.6 } } },
        { say: { text: T.n1 } },
        { say: { text: T.n2 } },
        { cam: { follow: null, pan: { to: 110, ms: 1200 } }, actor: { id: 'hero', walk: { to: HX, anim: 'walk', speed: 0.55 } } },
        { burst: { kind: 'spark', x: 260, y: 116, n: 4 }, sfx: 'glint', actor: { id: 'hero', anim: 'look_down' }, say: { text: T.n3 } },
        { cam: { zoom: { lv: 2, at: { x: 262, y: 122 } } }, actor: { id: 'owner', face: -1, walk: { to: 298, anim: 'walk', speed: 0.45, then: 'give' } } },
        { prop: { id: 'cup', show: true, x: 282, y: 120 }, sfx: 'clink', say: { text: T.n4 } },
        { prop: { id: 'cup', x: HX + 6, y: 126 }, actor: [{ id: 'hero', anim: 'hold_cd' }, { id: 'owner', anim: 'talk_still' }], say: { who: 'hero', text: T.h1 } },
        { say: { who: 'hero', text: T.h2 } },
        // 주인이 안경테를 손끝으로 쓱 — 노진수의 손짓과 닮음 → (?)
        { prop: { id: 'cup', show: false }, actor: { id: 'owner', play: 'glasses', then: 'talk_still' }, emote: { who: 'hero', icon: 'question', ms: 1400 }, wait: 300 },
        { mark: '2.pick', choice: { id: 'end2_look', prompt: T.ask, items: [{ label: T.i1, value: 'watch' }, { label: T.i2, value: 'tea' }, { label: T.i3, value: 'case' }] } },
        { branch: 'end2_look', cases: {
          watch: [{ cam: { zoom: { lv: 2, at: { x: 256, y: 118 } }, dark: 0.45, darkR: 0.65 }, call: S => { const b = S.props.big; b.x = 234; b.y = 88; b.show = true; }, sfx: 'watch_tick', wait: 1600 }, { prop: { id: 'big', show: false }, cam: { dark: 0, darkMs: 300 } }],
          tea: [{ prop: { id: 'cup', show: true, x: HX + 6, y: 126 }, actor: { id: 'hero', anim: 'hold_cd' }, burst: { kind: 'dust', x: HX + 6, y: 114, n: 5 }, sfx: 'sigh', wait: 1400 }, { prop: { id: 'cup', show: false } }],
          case: [{ prop: { id: 'cdc', show: true, x: HX + 4, y: 126 }, actor: { id: 'hero', anim: 'hold_cd' }, sfx: 'case_open', emote: { who: 'hero', icon: 'dots', ms: 1300 }, wait: 1400 }],
        } },
        // 무엇을 골라도 주인은 같은 말을 함
        { cam: { zoom: { lv: 2, at: { x: 262, y: 122 } } }, say: { who: 'owner', text: T.o1, talk: 'talk', after: 'talk_still' } },
        { say: { who: 'owner', text: T.o2, talk: 'talk', after: 'talk_still' } },
        { say: { who: 'owner', text: T.o3, talk: 'talk', after: 'smile' } },
        { prop: { id: 'cdc', show: true, x: HX + 4, y: 126 }, actor: { id: 'hero', anim: 'hold_cd' }, say: { text: T.n5 } },
        { say: { who: 'hero', text: T.h3 } },
        { say: { who: 'owner', text: T.o4, talk: 'talk', after: 'smile' } },
        // 보리차 한 모금 → 케이스는 다시 가방에 → 정오를 알리는 벽시계들
        { mark: '3.noon', prop: [{ id: 'cdc', show: false }, { id: 'cup', show: true, x: HX + 6, y: 126 }], sfx: 'sigh', wait: 900 },
        { prop: { id: 'cup', show: false }, actor: [{ id: 'hero', play: 'bow', then: 'idle' }, { id: 'owner', anim: 'give' }], sfx: 'rustle' },
        { actor: { id: 'hero', face: -1, walk: { to: 30, anim: 'walk', speed: 0.6, nowait: true } }, cam: { zoom: 0, pan: { to: 0, ms: 1800, nowait: true } }, sfx: 'bell', wait: 900 },
        { sfx: 'dingdong', prop: { id: 'pend', play: 'loop', fps: 8 }, cam: { shake: { amp: 1, ms: 200 } }, wait: 600 }, { sfx: 'dingdong', wait: 900 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ═════════ real.end.3@adult — 월요일 아침 회의실 / 체험: 길게 눌러 구분선 지우기 + 길게 눌러 새 칸 선 긋기 ═════════
  D.scenes['dir.end_3@adult'] = function (ctx) {
    const api = D.api; const nick = nickOf(ctx);
    const T = { cap: '[월요일 아침 · 회사 회의실]',
      n1: '월요일 아침 회의실에 세 사람이 마주 앉는다.', n2: '테이블 가운데 놓인 제안서 출력물 위로 어색한 침묵이 흐른다.',
      n3: '주인공이 숨을 한 번 고른 뒤 검은 「돌아보기 수첩」을 펼쳐 놓는다.', h1: '서윤 선배, 재민아. 먼저 할 말이 있어요.',
      h2: '처음부터 두 분 얘기가 다 맞아서 계속 못 골랐어요.', h3: '눈치만 보다가 제 생각을 못 꺼내서… 선배, 죄송해요. 재민아, 너한테도 미안해.',
      j1: '나도 수정본 늦게 넘겨서 민망한데 괜히 틱틱댔어.', s1: '저도 마감 때문에 너무 몰아붙였어요. 미안해요, ' + nick + ' 씨.',
      n4: '주인공이 필통에서 닳은 지우개를 꺼내 연필 구분선을 가리킨다.', h4: '원래 칸에 끼우지 말고 선을 아예 다시 그어 볼까요?',
      erase: '길게 눌러 연필 구분선 지우기', draw: '길게 눌러 새 칸 선 긋기',
      n5: '한 번에 말끔해지진 않아도, 막혀 있던 목차가 자리를 잡는다.', n6: '블라인드 사이로 들어온 아침 햇살이 세 사람의 손을 환하게 비춘다.' };
    return {
      id: 'dir.end_3@adult', next: 'dir.end_4', start: 'm', fxMid: EFX,
      stages: { m: meetM(), top: TOP().stage(true) },
      actors: people(),
      tick(S, api) { if (S.stageId === 'm' && S.tapOn && (S.tt = (S.tt || 0) + 1) % 26 === 0) api.sfx('tick'); },
      beats: [
        { mark: '1.room', letterbox: true, caption: T.cap, cam: Z, trans: { type: 'fade', out: false, ms: 800 }, call: S => { S.tapOn = 1; } },
        { say: { text: T.n1 } },
        { emote: [{ who: 'jaemin', icon: 'dots', ms: 1800 }, { who: 'seoyun', icon: 'cloud', ms: 1800 }], say: { text: T.n2 } },
        { actor: { id: 'hero', play: 'sigh', then: 'reach' }, prop: { id: 'notebook', show: true }, sfx: 'thump', call: S => { S.tapOn = 0; }, say: { text: T.n3 } },
        { actor: { id: 'hero', anim: 'idle' }, say: { who: 'hero', text: T.h1, talk: 'talk', after: 'idle' } },
        { say: { who: 'hero', text: T.h2, talk: 'talk', after: 'idle' } },
        { actor: { id: 'hero', anim: 'look_down' }, say: { who: 'hero', text: T.h3 } },
        { emote: [{ who: 'jaemin', icon: 'exclaim', ms: 1200 }, { who: 'seoyun', icon: 'exclaim', ms: 1200 }], actor: { id: 'hero', anim: 'idle' }, wait: 1000 },
        { say: { who: 'jaemin', text: T.j1, talk: 'talk', after: 'idle' } },
        { say: { who: 'seoyun', text: T.s1, talk: 'talk', after: 'idle' } },
        { actor: { id: 'hero', anim: 'reach' }, say: { text: T.n4 } },
        { emote: { who: 'hero', icon: 'sparkle', ms: 1200 }, say: { who: 'hero', text: T.h4, talk: 'talk', after: 'idle' } },
        { mark: '2.erase', trans: { type: 'fade', out: true, ms: 400, sfx: false } },
        { stage: 'top', cam: { zoom: 0, x: 32 }, call: S => { A_LINES(S); A_NEW(S, false); const t = TOP(); t.hand(S, 'me', 3, 'u', 100, 92); t.hand(S, 'jm', 4, 'd', 168, 34).show = false; t.hand(S, 'sy', 5, 'd', 238, 34).show = false; } },
        { trans: { type: 'fade', out: false, ms: 400 } },
        { hold: { label: T.erase, ms: 1800, decay: 0.003, at: { x: 200, y: 92 }, onProgress: (k, S, a) => { const t = TOP(); t.rub(S, t.get(S, 'a'), t.st(S).hands.me, k); const q = Math.floor(k * 5); if (q !== S.eq) { S.eq = q; a.sfx('erase'); } } } },
        { call: S => { const t = TOP(); t.st(S).hands.jm.show = true; t.st(S).hands.sy.show = true; return Promise.all([t.erase(S, api, 'b', 'jm', 1500), api.wait(300).then(() => t.erase(S, api, 'c', 'sy', 1400))]); } },
        { call: S => { const h = TOP().st(S).hands.me; h.x = 104; h.y = 104; h.kind = 2; }, sfx: 'pencil' },
        { hold: { label: T.draw, ms: 1600, decay: 0, at: { x: 200, y: 104 }, onProgress: (k, S) => { const t = TOP(); const L = t.get(S, 'n1'); L.g = Math.max(L.g, k); const p = t.pt(L, L.g); const h = t.st(S).hands.me; h.x = p.x; h.y = p.y; } } },
        { call: S => { const t = TOP().st(S); return api.tween(900, k => { t.hands.jm.x = 168 + 30 * k; t.hands.jm.y = 70 + 40 * k; t.hands.sy.x = 238 + 20 * k; t.hands.sy.y = 120 + 6 * k; }); }, sfx: 'rustle', say: { text: T.n5 } },
        { beam: { i: 0, a: 0.3 }, say: { text: T.n6 } },
        { trans: { type: 'fade', out: true, ms: 1000 }, mark: 'end', end: true },
      ],
    };
  };


  // 검수 v3: 마지막 컷 — 셋이 고친 출력물 앞에 바싹 모여 마주 보고 웃음, 따뜻한 아침빛 속 천천히 닫힘
  const FINALE_A = () => [
    { mark: '9.finale', stage: 'm', cam: { zoom: { lv: 2, at: { x: 220, y: 120 } } }, tint: { col: '#F8DDB0', a: 0.12 }, prop: { id: 'notebook', show: true }, beam: { i: 0, a: 0.42 },
      actor: [{ id: 'jaemin', x: 203, face: 1, anim: 'idle' }, { id: 'hero', x: 220, face: -1, anim: 'talk' }, { id: 'seoyun', x: 237, face: -1, anim: 'idle' }], emote: { who: 'jaemin', icon: 'music', ms: 1500 }, wait: 1000 },
    { actor: [{ id: 'hero', face: 1, anim: 'idle' }, { id: 'seoyun', anim: 'talk' }], emote: { who: 'seoyun', icon: 'sparkle', ms: 1500 }, wait: 1000 },
    { actor: { id: 'seoyun', anim: 'idle' }, emote: { who: 'hero', icon: 'music', ms: 1600 }, sfx: 'sparkle', wait: 1500 },
    // 다듬기 2: 마무리 컷 — 출력물을 한 번 내려다보고(시선) 고개 들어 웃음 → 1배 원경으로 물러나 아침 회의실 전체를 보여 주며 닫힘(줌 한 방향)
    { actor: { id: 'hero', anim: 'look_down' }, wait: 900 },
    { actor: { id: 'hero', anim: 'idle' }, wait: 280 },
    { actor: { id: 'hero', anim: 'talk' }, wait: 700 },
    // 다듬기 2b: 세로·좁은 화면에서는 물러나지 않고 2배 유지 + 틴트만(가로는 그대로 1배 원경)
    { actor: { id: 'hero', anim: 'idle' }, call: S => { const v = D.view && D.view(); if (!v || (v.L && v.VW >= 300)) { S.cam.zoom = 1; S.cam.zoomPort = null; S.cam.zoomAt = { x: 220, y: 110 }; } }, tint: { col: '#F8DDB0', a: 0.3, ms: 2200 }, wait: 2000 },
    { trans: { type: 'fade', out: true, ms: 2200 }, mark: 'end', end: true },
  ];
  // ═════════ real.end.4.*@adult ═════════
  const topIn = (S, extra) => { A_LINES(S); ['a', 'b', 'c'].forEach(id => { TOP().get(S, id).e = 1; }); A_NEW(S, true); if (extra) extra(S); };
  D.scenes['dir.end_4_star@adult'] = function (ctx) {
    const api = D.api; const nick = nickOf(ctx);
    const T = { cap: '[별빛 갈래]', n1: '주인공이 일정표를 펼치며 세 사람의 몫을 나란히 적는다.', h1: '어느 한쪽만 야근하지 않게 분량을 똑같이 나눠 봐요.',
      n2: '송재민이 자료 정리 칸에, 한서윤이 발표 요약 칸에 이름을 적는다.', n3: '세 이름이 나란히 오른 표지 옆에 검은 수첩이 놓인다.', put: '눌러서 세 이름 올리기' };
    const names = [nick, '송재민', '한서윤'];
    return {
      id: 'dir.end_4_star@adult', next: null, start: 'm', fxMid: EFX,
      stages: { m: meetM(), top: TOP().stage(true) }, actors: people(),
      beats: [
        { mark: '1.split', letterbox: true, caption: T.cap, cam: Z, trans: { type: 'fade', out: false, ms: 800 }, actor: { id: 'hero', anim: 'reach' }, say: { text: T.n1 } },
        { actor: { id: 'hero', anim: 'idle' }, say: { who: 'hero', text: T.h1, talk: 'talk', after: 'idle' } },
        { mark: '2.names', stage: 'top', cam: { zoom: 0, x: 32 }, call: S => { topIn(S); const t = TOP(); S.nm = names.map((s, i) => t.text(S, s, 106 + i * 70, 136, '#24304A')); t.hand(S, 'me', 3, 'u', 110, 150).kind = 2; t.hand(S, 'jm', 4, 'd', 180, 120).kind = 2; t.hand(S, 'sy', 5, 'd', 250, 120).kind = 2; } },
        { say: { text: T.n2 } },
        { mash: { label: T.put, n: 3, at: { x: 200, y: 140 }, onHit: (i, S, a) => { const t = TOP(); const x = S.nm[i - 1]; x.n = [...x.s].length; const h = t.st(S).hands[['me', 'jm', 'sy'][i - 1]]; h.x = x.x + api.hk.measure(x.s); h.y = x.y + 11; a.sfx('pencil'); a.burst('spark', x.x + 10, x.y + 6, 3); } } },
        { sfx: 'sparkle', call: S => { S.nbk = { x: 304, y: 30, cover: '#2E2C3A', scrib: [] }; }, say: { text: T.n3 } },
        { stage: 'm', cam: Z, emote: [{ who: 'hero', icon: 'music', ms: 1800 }, { who: 'jaemin', icon: 'music', ms: 1800 }, { who: 'seoyun', icon: 'sparkle', ms: 1800 }], actor: [{ id: 'jaemin', anim: 'talk' }, { id: 'seoyun', anim: 'talk' }], beam: { i: 0, a: 0.42 }, wait: 2000 },
        ...FINALE_A(),
      ],
    };
  };
  D.scenes['dir.end_4_moon@adult'] = function (ctx) {
    const api = D.api; const nick = nickOf(ctx);
    const T = { cap: '[달빛 갈래]', n1: '주인공이 짐을 챙기는 송재민 옆으로 다가가 수첩 뒷장을 내민다.', h1: '다음엔 끙끙대지 말고 먼저 말할게. 점심 같이 먹자.',
      n2: '송재민이 피식 웃으며 날짜를 적고, 주인공이 한서윤 자료철을 챙겨 든다.', s1: '고마워요, ' + nick + ' 씨. 보고 끝나고 커피 한 잔 해요.', write: '여러 번 눌러 점심 약속 날짜 적기' };
    return {
      id: 'dir.end_4_moon@adult', next: null, start: 'm', fxMid: EFX,
      stages: { m: meetM(), top: TOP().stage(true) }, actors: people(),
      beats: [
        { mark: '1.offer', letterbox: true, caption: T.cap, cam: Z, trans: { type: 'fade', out: false, ms: 800 }, actor: [{ id: 'hero', face: -1, walk: { to: 194, speed: 0.5, then: 'reach' } }, { id: 'jaemin', anim: 'idle' }] },
        { say: { text: T.n1 } },
        { say: { who: 'hero', text: T.h1, talk: 'talk', after: 'reach' } },
        { mark: '2.write', stage: 'top', cam: { zoom: { lv: 2, at: { x: 200, y: 96 } } }, call: S => { topIn(S); S.nbk = { x: 154, y: 66, cover: '#2E2C3A', scrib: [{ x: 52, y: 10, len: 30, k: 0, ph: 1, col: '#24304A' }, { x: 52, y: 19, len: 18, k: 0, ph: 2.2, col: '#24304A' }] }; TOP().hand(S, 'jm', 4, 'd', 206, 76).kind = 2; } },
        { mash: { label: T.write, n: 5, at: { x: 222, y: 92 }, onHit: (i, S, a) => { const sc = S.nbk.scrib; const line = i <= 3 ? sc[0] : sc[1]; line.k = Math.min(1, line.k + (i <= 3 ? 1 / 3 : 0.5)); const h = TOP().st(S).hands.jm; h.x = S.nbk.x + line.x + line.len * line.k; h.y = S.nbk.y + line.y; a.sfx('pencil'); } } },
        { stage: 'm', cam: Z, actor: [{ id: 'jaemin', anim: 'talk' }, { id: 'hero', face: 1, walk: { to: 246, speed: 0.5, then: 'hold_cd' } }], say: { text: T.n2 } },
        { say: { who: 'seoyun', text: T.s1, talk: 'talk', after: 'idle' } },
        { mark: '3.out', actor: [{ id: 'hero', walk: { to: 460, speed: 0.5, nowait: true } }, { id: 'jaemin', face: 1, walk: { to: 470, speed: 0.5, nowait: true } }, { id: 'seoyun', face: 1, walk: { to: 450, speed: 0.5, nowait: true } }], cam: { zoom: 0, pan: { to: 112, ms: 2400, nowait: true } }, emote: { who: 'jaemin', icon: 'music', ms: 1600 }, wait: 2600 },
        { trans: { type: 'fade', out: true, ms: 1400 }, mark: 'end', end: true },
      ],
    };
  };
  D.scenes['dir.end_4_lamp@adult'] = function (ctx) {
    const api = D.api;
    const T = { cap: '[등불 갈래]', n1: '주인공이 공유 폴더 맨 앞에 새 문서를 열어 세 사람에게 보인다.', h1: '다음부턴 수정 마감과 공유 시점을 우리끼리 미리 정해 둬요.',
      n2: '한서윤이 초안 시각을, 송재민이 수정 마감선을 적는다.', n3: "주인공이 맨 아래 '막히면 바로 선 고치기'를 적고 닳은 지우개를 필통에 넣는다.", rule: '막히면 바로 선 고치기', save: '길게 눌러 마지막 줄 저장하기' };
    return {
      id: 'dir.end_4_lamp@adult', next: null, start: 'm', fxMid: EFX,
      stages: { m: meetM(), top: TOP().stage(true) }, actors: people(),
      beats: [
        { mark: '1.doc', letterbox: true, caption: T.cap, cam: Z, trans: { type: 'fade', out: false, ms: 800 }, actor: { id: 'hero', anim: 'reach' }, say: { text: T.n1 } },
        { actor: { id: 'hero', anim: 'idle' }, say: { who: 'hero', text: T.h1, talk: 'talk', after: 'idle' } },
        { mark: '2.rule', stage: 'top', cam: { zoom: { lv: 2, at: { x: 200, y: 118 } } }, call: S => { topIn(S); S.nbk = { x: 154, y: 76, cover: '#5A6070', scrib: [{ x: 6, y: 10, len: 32, k: 0, ph: 0.5, col: '#A86E7E' }, { x: 6, y: 19, len: 28, k: 0, ph: 1.9, col: '#C8743E' }] };
          const t = TOP(); t.hand(S, 'sy', 5, 'd', 160, 86).kind = 2; t.hand(S, 'jm', 4, 'd', 160, 95).kind = 2; t.st(S).hands.jm.show = false; S.rule = t.text(S, T.rule, 150, 140, '#24304A'); t.hand(S, 'me', 3, 'u', 150, 151).show = false; } },
        { call: S => api.tween(1000, k => { S.nbk.scrib[0].k = k; const h = TOP().st(S).hands.sy; h.x = 160 + 32 * k; }), sfx: 'pencil', say: { text: T.n2 } },
        { call: S => { const t = TOP().st(S); t.hands.sy.show = false; t.hands.jm.show = true; return api.tween(1000, k => { S.nbk.scrib[1].k = k; t.hands.jm.x = 160 + 28 * k; }); }, sfx: 'pencil' },
        { call: S => { const t = TOP().st(S); t.hands.jm.show = false; t.hands.me.show = true; } },
        { hold: { label: T.save, ms: 1800, decay: 0, at: { x: 200, y: 124 }, onProgress: (k, S, a) => { TOP().writeK(S, S.rule, TOP().st(S).hands.me, k); const q = Math.floor(k * 4); if (q !== S.wq) { S.wq = q; a.sfx('pencil'); } } } },
        { sfx: ['cd_click', 'sparkle'], cam: { punch: { lv: 3, ms: 300 } }, flash: 0.2, burst: { kind: 'spark', x: 200, y: 120, n: 8 }, say: { text: T.n3 } },
        { stage: 'm', cam: Z, beam: { i: 0, a: 0.4 }, emote: [{ who: 'seoyun', icon: 'sigh', ms: 1400 }, { who: 'jaemin', icon: 'music', ms: 1400 }], wait: 1800 },
        ...FINALE_A(),
      ],
    };
  };
  D.scenes['dir.end_4_rest@adult'] = function (ctx) {
    const api = D.api;
    const T = { cap: '[쉼표 갈래]', n1: '주인공이 검은 「돌아보기 수첩」을 펼친 채 펜을 올려 둔다.', h1: '급하게 닫지 말고, 잠깐 숨 돌리고 다시 살펴봐요.',
      n2: '송재민과 한서윤이 창가에 기대어 햇살 든 문서를 내려다본다.', s1: '그러네요. 아까보다 훨씬 잘 보이네요.', put: '눌러서 펜 톡 내려놓기' };
    return {
      id: 'dir.end_4_rest@adult', next: null, start: 'top', fxMid: EFX,
      stages: { m: meetM(), top: TOP().stage(true) }, actors: people(150),
      beats: [
        { mark: '1.pen', letterbox: true, caption: T.cap, cam: { zoom: { lv: 2, at: { x: 200, y: 100 } } }, trans: { type: 'fade', out: false, ms: 900 }, call: S => { topIn(S); S.nbk = { x: 154, y: 66, cover: '#2E2C3A', scrib: [{ x: 6, y: 10, len: 34, k: 1, ph: 0, col: '#24304A' }, { x: 6, y: 19, len: 22, k: 1, ph: 1.4, col: '#24304A' }] }; TOP().hand(S, 'me', 3, 'u', 216, 104).kind = 2; } },
        { say: { text: T.n1 } },
        { mash: { label: T.put, n: 1, at: { x: 214, y: 100 }, onHit: (i, S, a) => { S.nbk.pencil = true; TOP().st(S).hands.me.show = false; a.sfx('tick'); } } },
        { wait: 500 },
        { stage: 'm', cam: { zoom: { lv: 2, at: { x: 160, y: 124 } } }, actor: [{ id: 'jaemin', x: 132, face: 1 }, { id: 'seoyun', x: 112, face: 1 }], say: { who: 'hero', text: T.h1, talk: 'talk', after: 'idle' } },
        { say: { text: T.n2 } },
        { say: { who: 'seoyun', text: T.s1, talk: 'talk', after: 'idle' } },
        // 펼쳐진 검은 수첩과 낡은 500원 동전 위로 아침 햇살이 길게 눕는다
        { mark: '2.light', stage: 'top', cam: { zoom: { lv: 2, at: { x: 120, y: 120 } } }, call: S => { S.stage.beams[0].a = 0.4; }, wait: 2200 },
        { trans: { type: 'fade', out: true, ms: 1600 }, mark: 'end', end: true },
      ],
    };
  };
})();
