/* 장 열기(어른판) — 확정 대본 script/neon/ch2_adult_v2.md open.ch2 · ch3_adult_v2.md open.ch3 · ch4_adult_v2.md open.ch4 (글자 그대로)
 * 어린이판(open_kid.js)과 같은 무대·동행 인물, 게임 속 주인공은 어른 기관사(hero_a_hat — 기관사 모자 + 남색 코트 + 이끼색 머플러, 몸 36칸, 보폭 3칸).
 *  - dir.ch2_open@adult 송정 신호소 · 권소은 / 체험: 길게 눌러 버튼판 앞으로 걸어가기
 *  - dir.ch3_open@adult 저울리역 · 오춘자 / 체험: 무엇을 살펴볼까?(칠판·시계탑·팻말·놋쇠 추 — 무엇을 보든 할머니 설명으로 돌아옴) + 길게 눌러 추 들어 올리기
 *  - dir.ch4_open@adult 정전된 동촌역 · 박시우 / 체험: 무엇을 살펴볼까?(팻말·꺼진 가로등·신호 고리·손전등) + 길게 눌러 등불 들어 올리기 */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  const SIGN = '[사고실험선 — 1967년 개통]';
  // 살펴보기: 고른 것 쪽으로 카메라가 갔다가(2배) 제자리로 — 어느 것을 골라도 다음 대사로 합류
  const look = (x, y, extra) => [Object.assign({ cam: { zoom: { lv: 2, at: { x, y } } }, sfx: 'glint', wait: 1300 }, extra || {})];

  // ① open.ch2@adult — 송정 신호소
  D.scenes['dir.ch2_open@adult'] = function (ctx) {
    const nick = nickOf(ctx);
    const T = { n1: '초저녁 찬 바람이 별빛 아래 선로를 스친다.', n2: '송정 신호소 승강장에 노란 5호 광차가 멎어 있다.',
      n3: '주인공이 코트 깃을 세우며 승강장으로 내려선다.', n4: '낡은 팻말엔 1967년 개통이라 희미하게 찍혀 있다.',
      no1: '왔네, ' + nick + '. 이번엔 레버 말고 이쪽이야.', no2: '여긴 송정 신호소고, 이 애는 오늘 도우미 소은이.',
      se1: '안녕하세요. 제가 버튼판 앞을 맡았는데요.', se2: '아까부터 손이 굳어서 도저히 못 누르겠어요.',
      h1: '왜 그래요? 뭐가 고장 났어요?', n5: '주인공이 버튼판 가까이 다가가 붉은 덮개를 살핀다.',
      no3: '고장은 아냐. 위 단추, 아래 단추 딱 둘이지.', no4: '누른 쪽 선로에 차단기가 내려와 앞을 막아.',
      no5: '차단기가 내려온 쪽은 광차가 못 들어가.', no6: '그쪽을 지키고, 광차는 반대쪽 선로로 꺾여.',
      h2: '그럼 한 번 누르면 되돌릴 순 없나요?', no7: '보다시피 취소 단추는 아예 없어.',
      se3: '취소도 안 되는데 한쪽만 막으래요.', se4: '나머지 쪽은 그냥 놔두라는 말이잖아요.',
      no8: '못 고르고 시간이 지나면 광차가 한 뼘 앞에서 멈춰.', no9: '그렇다고 선로 위 일이 사라지진 않아.',
      h3: '일단 연습부터 해 봐도 되나요?', no10: '마침 첫 갈림길엔 사람이 없어. 손부터 익혀.',
      n6: '주인공이 이끼색 머플러 끝을 한 번 매만진다.', n7: '차가운 쇠 버튼판 위로 손바닥을 천천히 올린다.', walk: '길게 눌러 버튼판 앞으로 걸어가기' };
    return {
      id: 'dir.ch2_open@adult', next: 'game:ch2', start: 'sj',
      stages: { sj: {
        w: 560, floor: 150, ambient: 'wind', vignette: 0.22, bgColor: '#141A30', camX: 60, motes: { n: 10, col: '#C3CEDF', y0: 20, y1: 120 },
        layers: [{ img: 'bg_sj_sky', par: 0.2 }, { img: 'bg_sj_mid', par: 0.5 }, { img: 'bg_sj_main', par: 1 }],
        props: { car: { sheet: 'prop_handcar', x: 70, y: 117, z: 8, frame: 0 }, plate: { sheet: 'prop_btnplate', x: 300, y: 122, z: 7 } },
        lights: [{ x: 368, y: 118, r: 30, a: 0.22, col: '#F7C77E' }, { x: 412, y: 118, r: 30, a: 0.22, col: '#F7C77E' }, { x: 120, y: 112, r: 20, a: 0.3, col: '#FBE3A6', pulse: true }, { x: 470, y: 108, r: 18, a: 0, col: '#E85A5A' }],
      } },
      actors: {
        hero: { sheet: 'hero_a_hat', stage: 'sj', x: 118, dir: 1, anim: 'idle', z: 10, show: false },
        no: { sheet: 'no', stage: 'sj', x: 262, dir: -1, anim: 'idle', z: 9 },
        soeun: { sheet: 'soeun', stage: 'sj', x: 296, dir: -1, anim: 'grip', z: 9 },
      },
      beats: [
        { mark: '1.arrive', letterbox: true, devFrame: 1, cam: { x: 60, zoom: { lv: 1, at: { x: 200, y: 110 } } }, trans: { type: 'iris', out: false, ms: 1000, x: 200, y: 120 }, prop: { id: 'car', play: 'loop', fps: 8 }, sfx: 'rumble' },
        { gust: 0.6, sfx: 'wind', say: { text: T.n1 } },
        { prop: { id: 'car', frame: 0 }, sfx: 'clack', emote: { who: 'soeun', icon: 'dots', ms: 2000 }, say: { text: T.n2 } },
        { mark: '2.step', actor: { id: 'hero', show: true, walk: { to: 150, speed: 0.5, then: 'fix_muffler' } }, sfx: 'step', say: { text: T.n3 } },
        { actor: { id: 'hero', anim: 'look_up' }, caption: SIGN, say: { text: T.n4 } },
        { actor: [{ id: 'hero', anim: 'idle' }, { id: 'no', anim: 'wave' }], cam: { pan: { to: 120, ms: 800 } }, say: { who: 'no', text: T.no1, talk: 'talk', after: 'idle' } },
        { actor: { id: 'no', anim: 'point' }, say: { who: 'no', text: T.no2, talk: 'point', after: 'idle' } },
        // 노진수가 반 걸음 비켜서고, 소은이 고개를 숙이며 두 손을 꽉 맞잡음
        { actor: { id: 'no', walk: { to: 250, speed: 0.4, keepDir: true, then: 'idle' } } },
        { actor: { id: 'soeun', play: 'startle', then: 'nervous' }, emote: { who: 'soeun', icon: 'sweat', ms: 1200 }, cam: { zoom: { lv: 2, at: { x: 284, y: 126 } } }, wait: 500 },
        { actor: { id: 'soeun', anim: 'talk' }, say: { who: 'soeun', text: T.se1, talk: 'talk', after: 'nervous' } },
        { say: { who: 'soeun', text: T.se2, talk: 'talk', after: 'grip' } },
        { cam: { zoom: { lv: 1, at: { x: 220, y: 118 } } }, actor: { id: 'hero', anim: 'talk' }, emote: { who: 'hero', icon: 'question', ms: 1200 }, say: { who: 'hero', text: T.h1, talk: 'talk', after: 'idle' } },
        // 체험: 길게 눌러 버튼판 앞으로(누르는 동안만 한 걸음씩, 어른 보폭 3칸)
        { mark: '3.walk', say: { text: T.n5 } },
        { hold: { label: T.walk, ms: 2000, decay: 0, at: { actor: 'hero' }, onProgress: (k, S, api) => { const h = S.actors.hero; const goal = Math.round(150 + 120 * k); if (S.pressed || S.hold.auto) { if (!h.walk && goal - h.x >= 3) { h.walk = { to: Math.min(270, h.x + 3), speed: 0.4, t: 0, n: 2 }; api.anim(h, 'walk'); } } } } },
        { actor: { id: 'hero', walk: { to: 272, speed: 0.4, then: 'look_down' } } },
        { cam: { zoom: { lv: 2, at: { x: 296, y: 132 } } }, actor: { id: 'no', face: 1, anim: 'talk' }, say: { who: 'no', text: T.no3, talk: 'talk', after: 'idle' } },
        { actor: { id: 'no', play: 'tap', then: 'idle' }, sfx: 'clink', wait: 250 }, { sfx: 'clink', wait: 300 },
        { say: { who: 'no', text: T.no4, talk: 'talk', after: 'idle' } },
        { actor: { id: 'soeun', face: 1, walk: { to: 318, speed: 0.4, keepDir: true, then: 'nervous' } }, cam: { zoom: { lv: 2, at: { x: 284, y: 124 }, port: 1 } } }, // 다듬기 v1: 셋의 규칙 대화는 2배
        { say: { who: 'no', text: T.no5, talk: 'point', after: 'idle' } },
        { say: { who: 'no', text: T.no6, talk: 'talk', after: 'idle' } },
        { actor: { id: 'hero', face: -1, anim: 'talk' }, say: { who: 'hero', text: T.h2, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no7, talk: 'talk', after: 'idle' } },
        { actor: { id: 'soeun', face: -1, anim: 'talk' }, say: { who: 'soeun', text: T.se3, talk: 'talk', after: 'nervous' } },
        { say: { who: 'soeun', text: T.se4, talk: 'talk', after: 'grip' } },
        // 회중시계 유리 톡톡 → 먼 바퀴 소리 + 경고등 붉게 깜빡
        { mark: '4.warn', cam: { zoom: { lv: 1, at: { x: 270, y: 118 } } }, actor: [{ id: 'no', play: 'tap', then: 'idle' }, { id: 'soeun', face: 1, walk: { to: 352, speed: 0.4, then: 'grip', nowait: true } }], sfx: 'tick', wait: 300 },
        { sfx: ['tick', 'rumble', 'heart'], light: { i: 3, a: 0.4, flicker: 900 }, cam: { shake: { amp: 1, ms: 300 } }, wait: 700 },
        { say: { who: 'no', text: T.no8, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no9, talk: 'talk', after: 'idle' } },
        { light: { i: 3, a: 0 }, say: { who: 'hero', text: T.h3, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no10, talk: 'point', after: 'idle' } },
        { actor: { id: 'hero', face: 1, anim: 'fix_muffler' }, gust: 0.4, say: { text: T.n6 } },
        { actor: { id: 'hero', anim: 'reach' }, cam: { zoom: { lv: 2, at: { x: 296, y: 130 } } }, say: { text: T.n7 } },
        { trans: { type: 'iris', out: true, ms: 800, x: 302, y: 128 }, mark: 'end', end: true },
      ],
    };
  };

  // ② open.ch3@adult — 저울리역
  D.scenes['dir.ch3_open@adult'] = function (ctx) {
    const nick = nickOf(ctx);
    const T = { n1: '깊은 밤, 개울 물소리가 역 안까지 들린다.', n2: '보름달 아래 5호 광차가 저울리역 승강장에 멈춘다.',
      n3: '주인공이 코트 주머니에서 손을 빼며 다리를 올려다본다.', h1: '저 다리, 가운데만 받쳐져 있네요?',
      no1: '왔네, ' + nick + '. 개울 바람 차니까 머플러 여며.', no2: '여긴 저울리역, 저울 지키는 오춘자 할머니야.',
      oc1: '어이구, 다 큰 어른이 어깨가 잔뜩 굳었네.', h2: '안녕하세요. 저 다리를 움직여야 하는 건가요?',
      oc2: '눈썰미는 빠르네. 개울 건너는 저울다리야.', oc3: '위 바구니에 추를 넣으면 끝이 위 선로로 올라가.',
      ask: '무엇을 살펴볼까?', o1: '칠판', o2: '시계탑', o3: '팻말', o4: '놋쇠 추',
      oc4: '아래 바구니에 넣으면 끝이 아래 선로로 내려앉고.', h3: '그럼 가운데 받침 위에 달린 고리는요?',
      oc5: '수평 고리지. 거기 걸면 다리가 딱 수평이 돼.', no3: '위도 아래도 아닐 땐 가운데 선로로 건너는 거야.',
      h4: '생각보다 묵직하네요. 한 손으로 들기 버거워요.', oc6: '무게 재는 추는 가벼우면 바람에 날려.',
      no4: '달이 구름 뒤로 다 들어가면 끝이야.', no5: '못 고르면 다리가 흔들리다 멎고, 5호차는 그 앞에서 멈춰.',
      oc7: '선로 끝 표지판 봐. 사람 대신 장면이 기다려.', oc8: '다리를 건넌 5호차가 그 장면 안으로 들어갈 거야.',
      oc9: '칠판엔 바를 정 자로 개수만 적을 거야.', oc10: '매기는 건 없어. 위, 수평, 아래 어디 놨는지만 남아.',
      n4: '주인공이 이끼색 머플러를 여미며 놋쇠 추를 고쳐 쥔다.', n5: '달빛이 개울 위 기울어진 철길 위로 길게 내린다.', lift: '길게 눌러 추 들어 올리기' };
    return {
      id: 'dir.ch3_open@adult', next: 'game:ch3', start: 'jr', fxBack: (c, S) => D.JR_REFL && D.JR_REFL(c, S), // 검수 v4: 달빛 물결 반사
      stages: { jr: {
        w: 560, floor: 150, ambient: 'wind', vignette: 0.2, bgColor: '#0A1E24', camX: 0, motes: { n: 12, col: '#BFE3E0', y0: 20, y1: 140 },
        layers: [{ img: 'bg_jr_sky', par: 0.2 }, { img: 'bg_jr_mid', par: 0.5 }, { img: 'bg_jr_main', par: 1 }],
        props: { car: { sheet: 'prop_handcar', x: -6, y: 117, z: 8, frame: 0 } },
        lights: [{ x: 300, y: 40, r: 40, a: 0.16, col: '#BFE3E0' }, { x: 270, y: 134, r: 14, a: 0.3, col: '#E8B85A', pulse: true }, { x: 418, y: 116, r: 20, a: 0.25, col: '#F7C77E' }],
        beams: [{ x0: 288, x1: 312, x0b: 284, x1b: 316, y0: 60, y1: 190, a: 0.08, dust: 6 }],
      } },
      actors: {
        hero: { sheet: 'hero_a_hat', stage: 'jr', x: 50, dir: 1, anim: 'idle', z: 10, show: false },
        no: { sheet: 'no', stage: 'jr', x: 128, dir: -1, anim: 'idle', z: 9 },
        ocj: { sheet: 'ocj', stage: 'jr', x: 150, dir: -1, anim: 'hold_weight', z: 9 },
      },
      beats: [
        { mark: '1.moon', letterbox: true, devFrame: 1, cam: { x: 0, zoom: { lv: 1, at: { x: 200, y: 110 } } }, trans: { type: 'fade', out: false, ms: 1000 }, prop: { id: 'car', play: 'loop', fps: 8 }, sfx: 'rumble' },
        { cam: { pan: { to: 120, ms: 1800, nowait: true } }, say: { text: T.n1 } },
        { prop: { id: 'car', frame: 0 }, sfx: 'clack', cam: { pan: { to: 0, ms: 1000 } }, say: { text: T.n2 } },
        { mark: '2.ocj', actor: { id: 'hero', show: true, walk: { to: 80, speed: 0.5, then: 'look_up' } }, say: { text: T.n3 } },
        { emote: { who: 'hero', icon: 'question', ms: 1400 }, say: { who: 'hero', text: T.h1 } },
        { actor: [{ id: 'ocj', play: 'glasses', then: 'hold_weight' }, { id: 'no', anim: 'smile' }], sfx: 'rustle', wait: 400 },
        { actor: { id: 'ocj', walk: { to: 120, speed: 0.4, then: 'hold_weight' } }, call: S => { S.actors.no.x = 150; }, cam: { zoom: { lv: 2, at: { x: 114, y: 122 }, port: 1 } } }, // 다듬기 v1: 첫 인사 대화는 2배
        { actor: { id: 'no', anim: 'talk' }, say: { who: 'no', text: T.no1, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no2, talk: 'talk', after: 'idle' } },
        { actor: { id: 'ocj', anim: 'smile' }, cam: { zoom: { lv: 2, at: { x: 100, y: 124 } } }, say: { who: 'ocj', text: T.oc1, talk: 'talk', after: 'hold_weight' } },
        { actor: { id: 'hero', play: 'bow', then: 'idle' }, say: { who: 'hero', text: T.h2 } },
        { say: { who: 'ocj', text: T.oc2, talk: 'talk', after: 'hold_weight' } },
        { actor: { id: 'ocj', anim: 'point' }, say: { who: 'ocj', text: T.oc3, talk: 'point', after: 'hold_weight' } },
        { actor: [{ id: 'ocj', play: 'offer', then: 'hold_weight' }, { id: 'no', play: 'tap', then: 'idle' }], sfx: 'tick', wait: 600 },
        // 체험: 물건 골라 보기 — 무엇을 봐도 할머니 설명으로 돌아옴
        { cam: { zoom: { lv: 1, at: { x: 200, y: 118 } } }, sfx: 'heart', wait: 300 },
        { mark: '3.look', cam: { zoom: { lv: 1, at: { x: 200, y: 118 } } }, choice: { id: 'ch3a_look', prompt: T.ask, items: [{ label: T.o1, value: 'board' }, { label: T.o2, value: 'tower' }, { label: T.o3, value: 'sign' }, { label: T.o4, value: 'weight' }] } },
        { branch: 'ch3a_look', cases: { board: look(480, 128), tower: look(452, 60, { sfx: 'tick' }), sign: look(60, 120, { caption: SIGN }), weight: look(116, 128, { actor: { id: 'ocj', play: 'offer', then: 'hold_weight' } }) } },
        { cam: { zoom: { lv: 1, at: { x: 150, y: 118 } } }, actor: { id: 'ocj', anim: 'point' }, say: { who: 'ocj', text: T.oc4, talk: 'point', after: 'hold_weight' } },
        { actor: { id: 'hero', anim: 'talk' }, say: { who: 'hero', text: T.h3, talk: 'talk', after: 'idle' } },
        { cam: { zoom: { lv: 1, at: { x: 230, y: 118 } } }, say: { who: 'ocj', text: T.oc5, talk: 'talk', after: 'stand' } },
        { say: { who: 'no', text: T.no3, talk: 'point', after: 'idle' } },
        // 추를 손바닥 위로 — 팔이 처졌다가 천천히 올라옴
        { mark: '4.lift', cam: { zoom: { lv: 2, at: { x: 96, y: 124 } } }, actor: [{ id: 'ocj', play: 'offer', then: 'stand' }, { id: 'hero', anim: 'lift_weight' }], sfx: 'thump', emote: { who: 'hero', icon: 'sweat', ms: 1400 }, wait: 500 },
        { hold: { label: T.lift, ms: 1800, decay: 0.006, at: { actor: 'hero' }, onProgress: (k, S, api) => { const h = S.actors.hero; if (h.anim !== 'lift_weight') api.anim(h, 'lift_weight'); const f = k < 0.4 ? 0 : k < 0.8 ? 1 : 2; h.animT = window.PX.now - f * 334 - 5; } } },
        { actor: { id: 'hero', anim: 'hold_weight' }, say: { who: 'hero', text: T.h4 } },
        { say: { who: 'ocj', text: T.oc6, talk: 'talk', after: 'stand' } },
        { cam: { zoom: { lv: 1, at: { x: 200, y: 110 } } }, actor: { id: 'no', face: 1, anim: 'point' }, say: { who: 'no', text: T.no4, talk: 'point', after: 'idle' } },
        { say: { who: 'no', text: T.no5, talk: 'talk', after: 'idle' } },
        { cam: { pan: { to: 220, ms: 1000 } }, actor: { id: 'ocj', face: 1, anim: 'point' }, say: { who: 'ocj', text: T.oc7, talk: 'point', after: 'point' } },
        { say: { who: 'ocj', text: T.oc8, talk: 'talk', after: 'stand' } },
        { cam: { pan: { to: 0, ms: 900 } }, actor: { id: 'ocj', face: -1, anim: 'smile' }, say: { who: 'ocj', text: T.oc9, talk: 'talk', after: 'smile' } },
        { say: { who: 'ocj', text: T.oc10, talk: 'talk', after: 'stand' } },
        { actor: { id: 'hero', anim: 'hold_weight' }, gust: 0.4, emote: { who: 'hero', icon: 'sigh', ms: 1000 }, say: { text: T.n4 } },
        { cam: { pan: { to: 120, ms: 1600, nowait: true } }, say: { text: T.n5 } },
        { trans: { type: 'iris', out: true, ms: 800, x: 270, y: 134 }, mark: 'end', end: true },
      ],
    };
  };

  // ③ open.ch4@adult — 정전된 동촌역(cut.4 의 불씨가 퍼진 자리에서)
  function fireflies(g, S, H) {
    const t = (S.t4o = (S.t4o || 0) + 1);
    for (let i = 0; i < 18; i++) {
      const x = (i * 97 + Math.sin(t / 90 + i) * 30 + t * 0.08 * (i % 3 + 1)) % 560, y = 70 + (i * 37) % 70 + Math.sin(t / 50 + i * 2) * 6;
      const on = Math.sin(t / 30 + i * 1.7) > 0.1; if (!on) continue;
      g.fillStyle = (i % 4) ? '#DFF29A' : '#F7E7A0'; g.fillRect(S.wx(x), S.wy(y), 1, 1);
      if (Math.sin(t / 30 + i * 1.7) > 0.8) { g.globalAlpha = 0.4; g.fillRect(S.wx(x) - 1, S.wy(y), 3, 1); g.fillRect(S.wx(x), S.wy(y) - 1, 1, 3); g.globalAlpha = 1; }
    }
  }
  D.scenes['dir.ch4_open@adult'] = function (ctx) {
    const nick = nickOf(ctx);
    const T = { n1: '자정의 동촌역 위로 별빛과 반딧불이 내려앉는다.', n2: '가로등이 모두 꺼진 승강장에 5호 광차가 멈춘다.',
      n3: '주인공이 주황빛 등불을 쥔 채 광차 위에 올라선다.', n4: '이끼색 머플러 끝이 자정 바람에 낮게 펄럭인다.',
      h1: '마을 전체가 정전이네요… 앞이 잘 안 보여요.', no1: '왔네, ' + nick + '. 여긴 자정의 동촌역이야.',
      sw1: '저기… 불이 다 꺼졌는데 어디부터 켜야 해요?', sw2: '우리 집이 이쪽 골목 안인데 너무 어두워요.',
      n5: '주인공이 무릎을 살짝 굽혀 시우와 눈높이를 맞춘다.', h2: '네가 여기서 기다리고 있었구나. 이름이 뭐야?',
      sw3: '박시우예요. 여덟 살이에요.', no2: '정전 때문에 집을 못 찾아서 뒤 칸에 태웠어.',
      ask: '무엇을 살펴볼까?', o1: '팻말', o2: '가로등', o3: '신호 고리', o4: '손전등',
      no3: '이 마을에 켜진 큰 불은 네 등불뿐이야.', no4: '비출 쪽을 정해 기둥 고리에 걸면 돼.',
      h3: '위를 비추면 위 갈래, 아래면 아래 갈래요?', no5: '맞아. 가운데로 넓게 비추거나 내릴 때도 있어.',
      no6: '한쪽을 비추면 반대쪽은 어두워지지만 아주 검진 않아.', no7: '어느 갈래를 골라도 그 끝 집 창문엔 불이 켜지거든.', lift: '길게 눌러 등불 들어 올리기',
      h4: '등불 심지가… 조금씩 짧아지고 있네요.', no8: '시간이 가면 불꽃이 좁아져. 끝까지 꺼지진 않지만.',
      no9: '가물거리면 내가 성냥으로 다시 붙여 줄게.', no10: '그동안 광차는 선로 한 뼘 앞에서 멈춰 서.',
      sw4: '그래도 괜찮아요. 저도 작은 손전등이 있어요.', sw5: '어두워지면 작은 창문 하나쯤은 제가 비출 수 있어요.',
      no11: '자, 첫 번째 골목이야. 등불부터 들어 봐.', n6: '주인공이 코트 소매를 여미며 등불 손잡이를 고쳐 쥔다.' };
    return {
      id: 'dir.ch4_open@adult', next: 'game:ch4', start: 'st4', fxBack: fireflies,
      stages: { st4: {
        w: 560, floor: 150, ambient: 'wind', vignette: 0.3, bgColor: '#0E1222', camX: 80,
        layers: [{ img: 'bg_st4_sky', par: 0.2 }, { img: 'bg_st4_mid', par: 0.5 }, { img: 'bg_st4_main', par: 1 }],
        scale: { '역 문(54 = 어른×1.5)': [96, 150, 54, 1] },
        props: { car: { sheet: 'prop_handcar', x: 100, y: 117, z: 8, frame: 0 }, sig: { sheet: 'prop_signal3', x: 440, y: 107, z: 6, frame: 0 } },
        lights: [{ x: 160, y: 120, r: 16, a: 0.3, col: '#FBE3A6', pulse: true }, { x: 246, y: 138, r: 40, a: 0.32, k: 0.5, col: '#F2A65A' }, { x: 448, y: 100, r: 30, a: 0, col: '#F7C77E' }],
      } },
      actors: {
        hero: { sheet: 'hero_a_hat', stage: 'st4', x: 240, dir: -1, anim: 'hold_lamp', z: 10 },
        no: { sheet: 'no', stage: 'st4', x: 196, dir: 1, anim: 'idle', z: 9 },
        siwoo: { sheet: 'siwoo', stage: 'st4', x: 112, dir: 1, anim: 'peek', z: 7, show: false },
      },
      beats: [
        { mark: '1.dark', letterbox: true, devFrame: 1, cam: { x: 80, zoom: { lv: 1, at: { x: 220, y: 116 } } }, trans: { type: 'iris', out: false, ms: 1100, x: 246, y: 132 } },
        { say: { text: T.n1 } },
        { cam: { pan: { to: 40, ms: 900 } }, prop: { id: 'car', frame: 0 }, sfx: 'clack', say: { text: T.n2 } },
        { cam: { pan: { to: 80, ms: 700 } }, actor: { id: 'hero', anim: 'hold_lamp' }, say: { text: T.n3 } },
        { gust: 0.5, sfx: 'wind', actor: { id: 'hero', anim: 'lamp_low' }, say: { text: T.n4 } },
        { actor: { id: 'hero', face: -1, anim: 'hold_lamp' }, say: { who: 'hero', text: T.h1 } },
        { actor: { id: 'no', anim: 'tap' }, sfx: 'clink', say: { who: 'no', text: T.no1, talk: 'talk', after: 'idle' } },
        // 시우: 광차 뒤 칸 그림자에서 나와 코트 자락 끝을 조심스레 잡음
        { mark: '2.siwoo', actor: { id: 'siwoo', show: true, anim: 'peek' }, cam: { zoom: { lv: 2, at: { x: 150, y: 128 } } }, wait: 1100 },
        { actor: { id: 'siwoo', z: 11, walk: { to: 224, speed: 0.75, then: 'tug' } }, call: S => { S.actors.no.x = 180; }, cam: { zoom: { lv: 1, at: { x: 214, y: 120 } } } },
        { emote: { who: 'hero', icon: 'question', ms: 1400 }, sfx: 'cloth', wait: 300 },
        { actor: { id: 'hero', face: -1 }, cam: { zoom: { lv: 2, at: { x: 228, y: 130 } } }, wait: 350 }, // 다듬기 v1: 소매를 당기면 돌아봄 → 2배
        { say: { who: 'siwoo', text: T.sw1, talk: 'talk', after: 'tug' } },
        { say: { who: 'siwoo', text: T.sw2, talk: 'talk', after: 'look_up' } },
        { actor: { id: 'hero', anim: 'kneel_lamp' }, cam: { zoom: { lv: 2, at: { x: 232, y: 132 } } }, say: { text: T.n5 } },
        { say: { who: 'hero', text: T.h2 } },
        { actor: { id: 'siwoo', anim: 'talk' }, say: { who: 'siwoo', text: T.sw3, talk: 'talk', after: 'idle' } },
        { cam: { zoom: { lv: 1, at: { x: 200, y: 118 } } }, say: { who: 'no', text: T.no2, talk: 'talk', after: 'idle' } },
        { actor: [{ id: 'siwoo', walk: { to: 132, speed: 0.75, then: 'torch' } }, { id: 'hero', anim: 'hold_lamp' }], wait: 200 },
        { actor: { id: 'no', face: 1, anim: 'point' }, cam: { pan: { to: 160, ms: 800 } } },
        // 체험: 물건 골라 보기 — 무엇을 봐도 노진수 설명으로 돌아옴
        { sfx: 'heart', wait: 250 },
        { mark: '3.look', choice: { id: 'ch4a_look', prompt: T.ask, items: [{ label: T.o1, value: 'sign' }, { label: T.o2, value: 'post' }, { label: T.o3, value: 'hooks' }, { label: T.o4, value: 'torch' }] } },
        { branch: 'ch4a_look', cases: { sign: look(360, 64, { caption: SIGN }), post: look(200, 112), hooks: look(448, 112, { prop: { id: 'sig', frame: 2 } }), torch: look(132, 130, { emote: { who: 'siwoo', icon: 'sparkle', ms: 1000 } }) } },
        { prop: { id: 'sig', frame: 0 }, cam: { zoom: { lv: 1, at: { x: 250, y: 118 } } }, actor: { id: 'no', anim: 'talk' }, say: { who: 'no', text: T.no3, talk: 'talk', after: 'idle' } },
        { actor: { id: 'no', anim: 'point' }, say: { who: 'no', text: T.no4, talk: 'point', after: 'idle' } },
        { actor: { id: 'hero', face: 1, anim: 'hold_lamp' }, say: { who: 'hero', text: T.h3 } },
        { say: { who: 'no', text: T.no5, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no6, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no7, talk: 'talk', after: 'idle' } },
        // 체험: 길게 눌러 등불 들어 올리기 — 주황빛 원이 퍼지며 처마·반딧불에 색이 번짐
        { mark: '4.lamp', actor: { id: 'hero', anim: 'lamp_low' }, cam: { zoom: { lv: 2, at: { x: 240, y: 126 } } } },
        { hold: { label: T.lift, ms: 1500, decay: 0.008, at: { actor: 'hero' }, onProgress: (k, S, api) => { const L = S.stage.lights[1]; L.a = 0.32 + 0.3 * k; L.r = Math.round(40 + 34 * k); if (k > 0.5 && S.actors.hero.anim !== 'hold_lamp') api.anim(S.actors.hero, 'hold_lamp'); } } },
        { actor: { id: 'hero', play: 'lamp_look', hold: 600, then: 'hold_lamp' }, sfx: 'sparkle', emote: { who: 'siwoo', icon: 'sparkle', ms: 1400 }, cam: { zoom: { lv: 1, at: { x: 220, y: 116 } } } },
        { say: { who: 'hero', text: T.h4 } },
        { say: { who: 'no', text: T.no8, talk: 'talk', after: 'idle' } },
        { actor: { id: 'no', anim: 'tap' }, sfx: 'clink', say: { who: 'no', text: T.no9, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no10, talk: 'talk', after: 'idle' } },
        { actor: { id: 'siwoo', anim: 'torch' }, say: { who: 'siwoo', text: T.sw4, talk: 'torch', after: 'torch' } },
        { say: { who: 'siwoo', text: T.sw5, talk: 'torch', after: 'wave' } },
        { actor: { id: 'no', walk: { to: 330, speed: 0.5, then: 'idle' } }, cam: { pan: { to: 120, ms: 900, nowait: true } } },
        { actor: { id: 'no', face: -1, anim: 'point' }, say: { who: 'no', text: T.no11, talk: 'talk', after: 'idle' } },
        { actor: { id: 'hero', anim: 'hold_lamp' }, cam: { zoom: { lv: 2, at: { x: 240, y: 126 } } }, say: { text: T.n6 } },
        { trans: { type: 'iris', out: true, ms: 800, at: 'hero' }, mark: 'end', end: true },
      ],
    };
  };

  // 어른판 묶음(엔진·시험 틀 공용): 3→4 · 4→5 · 장 열기
  D.ADULT_B34 = ['dir.b34_seal', 'dir.b34_school', 'dir.b34_kitchen', 'dir.b34_unseal', 'dir.cut4'];
  D.ADULT_B45 = ['dir.b45_end', 'dir.b45_school', 'dir.cut5', 'dir.b45_alley_mom', 'dir.b45_night'];
  D.ADULT_OPENS = ['dir.ch2_open', 'dir.ch3_open', 'dir.ch4_open'];
  // 다듬기 v1: 살아 있는 배우(눈 깜빡임·숨쉬기)
  ['dir.ch2_open@adult', 'dir.ch3_open@adult', 'dir.ch4_open@adult'].forEach(id => { const f = D.scenes[id]; if (f) D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
})();
