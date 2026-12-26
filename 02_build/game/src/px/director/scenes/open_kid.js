/* 장 열기(어린이판) — 확정 대본 script/neon/ch2_kid_v2.md open.ch2 · ch3_kid_v2.md open.ch3 · ch4_kid_v2.md open.ch4 (글자 그대로)
 * 짙은 남색 모니터 테두리(devFrame) 안 = 게임 속. 동행 인물의 첫 등장이 살아 움직이게:
 *  - dir.ch2_open 송정 신호소 · 권소은(버튼판 앞에서 발을 못 떼다 움찔 돌아봄) / 체험: 길게 눌러 버튼판 앞으로 천천히 걸어가기
 *  - dir.ch3_open 저울리역 · 오춘자 할머니(돋보기를 밀어 올리며 다가와 놋쇠 추를 내밂) / 체험: 길게 눌러 추 들어 올리기 + 추를 어디에 대어 볼까?(어디든 기울었다 제자리)
 *  - dir.ch4_open 정전된 동촌역 · 박시우(26칸, 광차 뒤에서 기웃 → 종종걸음으로 소매 끝을 잡음) / 체험: 길게 눌러 등불 들어 올리기 + 어느 쪽을 비춰 볼까?(비춘 쪽만 밝아짐)
 * 흐름: (cut.2 / b12) → … → game:ch2 앞에 dir.ch2_open, cut.3 → dir.ch3_open → game:ch3, cut.4 → dir.ch4_open → game:ch4 */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  D.OPENS = ['dir.ch2_open', 'dir.ch3_open', 'dir.ch4_open'];

  // ① open.ch2 — 송정 신호소(초저녁 별빛 남색)
  D.scenes['dir.ch2_open'] = function (ctx) {
    const nick = nickOf(ctx);
    const T = {
      n1: '초저녁 하늘에 별이 하나둘 떠요.', n2: '찬 바람이 송정 신호소 지붕을 스쳐요.',
      no1: '왔네, ' + nick + '. 어젯밤보다 손이 차네.', no2: '오늘은 레버 말고 저 버튼판이야.',
      n3: '주인공이 5호차에서 내려 승강장에 서요.', h1: '소장님, 저기 버튼판 앞에 누구 있어요.',
      se1: '…안녕. 난 체험 도우미 권소은이야.', se2: '여긴 버튼이 위아래 두 개밖에 없어.',
      n4: '주인공이 버튼판 앞으로 천천히 걸어가요.', n5: '위 버튼엔 ▲, 아래 버튼엔 ▼가 새겨져 있어요.',
      no3: '누른 쪽 선로에 차단기가 내려와.', no4: '그쪽을 지키고 차는 반대로 꺾여.',
      se3: '취소 버튼도 없단 말이야. 한 번 누르면 끝이야.', se4: '한쪽만 막으라는데… 난 도저히 못 누르겠어.',
      h2: '어제는 레버였는데, 오늘은 차단기네.', no5: '먼저 사람 없는 연습 길부터 해 봐.',
      n6: '소은이가 조금 뒤로 물러나 서요.', se5: '네가 먼저 눌러 볼래? 난 옆에서 볼게…', walk: '길게 눌러 버튼판 앞으로 걸어가기',
    };
    return {
      id: 'dir.ch2_open', next: 'game:ch2', start: 'sj',
      stages: { sj: {
        w: 560, floor: 150, ambient: 'wind', vignette: 0.22, bgColor: '#141A30', camX: 60, motes: { n: 10, col: '#C3CEDF', y0: 20, y1: 120 },
        layers: [{ img: 'bg_sj_sky', par: 0.2 }, { img: 'bg_sj_mid', par: 0.5 }, { img: 'bg_sj_main', par: 1 }],
        props: { car: { sheet: 'prop_handcar', x: 70, y: 117, z: 8, frame: 0 }, plate: { sheet: 'prop_btnplate', x: 300, y: 122, z: 7 } },
        lights: [{ x: 374, y: 119, r: 20, a: 0.26, col: '#F7C77E', clip: [362, 113, 387, 150], refl: { y: 150, h: 4, a: 0.35 } }, { x: 418, y: 119, r: 20, a: 0.26, col: '#F7C77E', clip: [406, 113, 431, 150], refl: { y: 150, h: 4, a: 0.35 } }],  // 검수 v4: 창 앞 아래로만 + 승강장 반사(광차 위 빈 광원 지움, 승강장 등은 꺼진 등)
      } },
      actors: {
        hero: { sheet: 'hero_d', stage: 'sj', x: 118, dir: 1, anim: 'idle', z: 10, show: false },
        no: { sheet: 'no', stage: 'sj', x: 176, dir: -1, anim: 'idle', z: 9 },
        soeun: { sheet: 'soeun', stage: 'sj', x: 296, dir: 1, anim: 'nervous', z: 9 },
      },
      beats: [
        { mark: '1.arrive', letterbox: true, devFrame: 1, cam: { x: 60, zoom: { lv: 1, at: { x: 200, y: 110 } } }, trans: { type: 'iris', out: false, ms: 1000, x: 200, y: 120 },
          prop: { id: 'car', play: 'loop', fps: 8 }, sfx: 'rumble' },
        { prop: { id: 'car', frame: 0 }, sfx: 'clack', emote: { who: 'soeun', icon: 'dots', ms: 2000 }, say: { text: T.n1 } },
        { gust: 0.6, sfx: 'wind', say: { text: T.n2 } },
        { cam: { zoom: { lv: 2, at: { x: 130, y: 118 }, port: 1 } }, wait: 200 }, // 다듬기 v1: 소장이 말을 걸면 2배(광차·소장 한 화면)
        { actor: { id: 'no', anim: 'wave' }, say: { who: 'no', text: T.no1, talk: 'talk', after: 'idle' } },
        { actor: { id: 'no', anim: 'point' }, say: { who: 'no', text: T.no2, talk: 'point', after: 'idle' } },
        { mark: '2.soeun', cam: { zoom: { lv: 1, at: { x: 200, y: 118 } } }, actor: { id: 'hero', show: true, x: 118, walk: { to: 150, speed: 0.5 } }, sfx: 'step', say: { text: T.n3 } },
        { actor: { id: 'hero', anim: 'look_up' }, cam: { pan: { to: 140, ms: 900 } }, say: { who: 'hero', text: T.h1 } },
        { actor: { id: 'no', face: 1, anim: 'point' }, wait: 500 },
        { actor: { id: 'soeun', play: 'startle', then: 'grip' }, emote: { who: 'soeun', icon: 'exclaim', ms: 900 }, cam: { shake: { amp: 1, ms: 160 } }, wait: 300 },
        { actor: { id: 'no', walk: { to: 246, speed: 0.6, then: 'idle' } } },
        { actor: { id: 'soeun', face: -1, anim: 'talk' }, cam: { zoom: { lv: 2, at: { x: 280, y: 126 } } }, say: { who: 'soeun', text: T.se1, talk: 'talk', after: 'nervous' } },
        { say: { who: 'soeun', text: T.se2, talk: 'talk', after: 'nervous' } },
        // 체험: 길게 눌러 버튼판 앞으로 천천히 걸어가기(누르는 동안만 한 걸음씩)
        { mark: '3.walk', cam: { zoom: { lv: 1, at: { x: 230, y: 120 } } }, sfx: 'heart', say: { text: T.n4 } },
        { hold: { label: T.walk, ms: 2200, decay: 0, at: { actor: 'hero' }, onProgress: (k, S, api) => { const h = S.actors.hero; const goal = Math.round(150 + 128 * k); if (S.pressed || S.hold.auto) { if (!h.walk && goal - h.x >= 2) { h.walk = { to: Math.min(278, h.x + 2), speed: 0.4, t: 0, n: 2 }; api.anim(h, 'walk'); } } } } },
        { actor: { id: 'hero', walk: { to: 280, speed: 0.4, then: 'idle' } } },
        { cam: { zoom: { lv: 2, at: { x: 306, y: 134 } } }, actor: { id: 'hero', anim: 'look_down' }, say: { text: T.n5 } },
        { cam: { zoom: { lv: 2, at: { x: 268, y: 124 }, port: 1 } }, actor: { id: 'no', face: 1, anim: 'talk' }, say: { who: 'no', text: T.no3, talk: 'talk', after: 'idle' } }, // 다듬기 v1: 셋의 규칙 대화는 2배
        { say: { who: 'no', text: T.no4, talk: 'talk', after: 'idle' } },
        { actor: { id: 'no', play: 'tap', then: 'idle' }, sfx: 'clink', wait: 300 },
        { actor: { id: 'soeun', anim: 'pocket' }, emote: { who: 'soeun', icon: 'sweat', ms: 1400 }, wait: 600 },
        { actor: { id: 'hero', face: 1 }, wait: 300 }, // 다듬기 v1: 주인공이 소은을 돌아봄(시선)
        { actor: { id: 'soeun', anim: 'talk' }, say: { who: 'soeun', text: T.se3, talk: 'talk', after: 'nervous' } },
        { say: { who: 'soeun', text: T.se4, talk: 'talk', after: 'nervous' } },
        { actor: { id: 'hero', face: -1, anim: 'talk' }, say: { who: 'hero', text: T.h2, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no5, talk: 'talk', after: 'idle' } },
        { actor: { id: 'soeun', play: 'step_back', then: 'nervous' }, say: { text: T.n6 } },
        { actor: { id: 'soeun', anim: 'talk' }, say: { who: 'soeun', text: T.se5, talk: 'talk', after: 'nervous' } },
        { actor: { id: 'hero', face: 1, anim: 'idle' }, cam: { zoom: { lv: 2, at: { x: 306, y: 134 } } }, wait: 700 },
        { trans: { type: 'iris', out: true, ms: 800, x: 306, y: 132 }, mark: 'end', end: true },
      ],
    };
  };

  // 검수 v4: 저울리역 달빛 수면 반사 — 네모 빗금 박스 대신 가로 물결 줄(2줄마다, 아래로 갈수록 넓고 성기게, 천천히 일렁임).
  //  달 겹(bg_jr_sky par 0.2, 달 x 300)의 화면 자리 바로 아래에 그림 → 카메라가 움직여도 반사가 달을 따라감. 개울(x 160~380) 밖은 그리지 않음.
  D.JR_REFL = function (c, S) {
    if (S.stageId !== 'jr') return; const P = window.PX, cam = S.cam.x + (S.cam.safeCX || 0);
    const mx = Math.round(300 - 0.2 * cam), x0 = S.wx(160), x1 = S.wx(380);
    for (let y = 153; y < 192; y += 2) {
      const d = y - 153, cx = mx + Math.round(2.2 * Math.sin(y * 0.7 + P.now / 900) + 1.5 * Math.sin(y * 0.23 - P.now / 1300)), hw = 2 + Math.floor(d / 3);
      for (let x = cx - hw; x <= cx + hw; x++) {
        if (x < x0 || x >= x1) continue; if ((x * 7 + y * 3 + Math.floor(P.now / 400)) % 11 < (d > 14 ? 3 : 1)) continue;
        const e = Math.abs(x - cx) / Math.max(1, hw); if (d > 20 && e > 0.55 && (x + y) % 3) continue;
        c.fillStyle = e < 0.45 && d < 26 ? '#9AD0C4' : '#3A7470'; c.fillRect(x, S.wy(y), 1, 1);
      }
    }
  };
  // ② open.ch3 — 저울리역(깊은 밤 달빛 청록) · 오춘자 할머니
  D.scenes['dir.ch3_open'] = function (ctx) {
    const nick = nickOf(ctx);
    const T = {
      n1: '개울물 위로 청록빛 달빛이 일렁여요.', n2: '돌로 지은 역 시계탑에서 똑, 딱 소리가 들려요.',
      no1: '여긴 저울리역이야, ' + nick + '.', no2: '개울 건너 선로가 세 갈래로 나뉘어 있어.',
      n3: '주인공이 5호차에서 내려 다리 끝을 봐요.', h1: '소장님, 다리가 공중에 떠 있는데요?',
      oc1: '반갑구나. 난 여기 저울 지키는 오춘자야.', oc2: '오늘 쓸 건 레버도 차단기도 아니야.',
      n4: '할머니가 등불 모양 놋쇠 추를 내밀어요.', no3: '저울다리야. 추를 얹어 다리를 기울여.',
      n5: '주인공이 두 손으로 놋쇠 추를 받아 들어요.', h2: '으앗… 생각보다 엄청 무거워요!', lift: '길게 눌러 추 들어 올리기',
      oc3: '위 바구니에 넣으면 다리가 올라가.', oc4: '아래 바구니에 넣으면 아래 선로로 내려가지.',
      h3: '그럼 다리 한가운데 저 고리는 뭐예요?', oc5: '수평 고리야. 걸면 다리가 평평해져.',
      no4: '위도 아래도 아닌 세 번째 길이야.', no5: '그렇다고 수평이 늘 쉬운 길은 아니지만.',
      ask: '추를 어디에 살짝 대어 볼까?', o1: '위 바구니', o2: '수평 고리', o3: '아래 바구니',
      oc6: '추를 걸면 내 줄자로 기울기를 재고,', oc7: '칠판에 바를 정 자로 표시만 남겨 둬.',
      no6: '하늘도 봐. 구름이 달을 덮으면 끝이야.', no7: '저쪽 선로 끝 표지판마다 이야기가 있어.',
      oc8: '추는 흔들려야 시간이 가는 법이야.', oc9: '자, 첫 번째 다리부터 천천히 달아 보렴.',
    };
    const tiltTo = (deg) => [{ tilt: { to: deg, ms: 420, pivot: 270 }, sfx: 'creak_soft' }, { wait: 300 }, { tilt: { to: 0, ms: 600, pivot: 270 }, sfx: 'creak_soft' }];
    return {
      id: 'dir.ch3_open', next: 'game:ch3', start: 'jr', fxBack: D.JR_REFL,
      stages: { jr: {
        w: 560, floor: 150, ambient: 'wind', vignette: 0.2, bgColor: '#0A1E24', camX: 0, motes: { n: 12, col: '#BFE3E0', y0: 20, y1: 140 },
        layers: [{ img: 'bg_jr_sky', par: 0.2 }, { img: 'bg_jr_mid', par: 0.5 }, { img: 'bg_jr_main', par: 1 }],
        props: { car: { sheet: 'prop_handcar', x: -6, y: 117, z: 8, frame: 0 } },
        lights: [{ x: 300, y: 40, r: 40, a: 0.16, col: '#BFE3E0' }, { x: 270, y: 134, r: 14, a: 0.3, col: '#E8B85A', pulse: true }, { x: 418, y: 116, r: 20, a: 0.25, col: '#F7C77E' }],
        beams: [{ x0: 288, x1: 312, x0b: 284, x1b: 316, y0: 60, y1: 190, a: 0.08, dust: 6 }],
      } },
      actors: {
        hero: { sheet: 'hero_d', stage: 'jr', x: 50, dir: 1, anim: 'idle', z: 10, show: false },
        no: { sheet: 'no', stage: 'jr', x: 104, dir: -1, anim: 'idle', z: 9 },
        ocj: { sheet: 'ocj', stage: 'jr', x: 134, dir: -1, anim: 'hold_weight', z: 9 },
      },
      beats: [
        { mark: '1.moon', letterbox: true, devFrame: 1, cam: { x: 0, zoom: { lv: 1, at: { x: 200, y: 110 } } }, trans: { type: 'fade', out: false, ms: 1000 }, prop: { id: 'car', play: 'loop', fps: 8 }, sfx: 'rumble' },
        { prop: { id: 'car', frame: 0 }, sfx: 'clack', cam: { pan: { to: 120, ms: 1800, nowait: true } }, say: { text: T.n1 } },
        { sfx: 'tick', say: { text: T.n2 } },
        { sfx: 'tick', cam: { pan: { to: 0, ms: 1000 } }, actor: { id: 'no', anim: 'talk' }, say: { who: 'no', text: T.no1, talk: 'talk', after: 'idle' } },
        { actor: { id: 'no', face: 1, anim: 'point' }, say: { who: 'no', text: T.no2, talk: 'point', after: 'idle' } },
        { mark: '2.ocj', actor: { id: 'hero', show: true, walk: { to: 76, speed: 0.5 } }, say: { text: T.n3 } },
        { actor: { id: 'hero', anim: 'look_up' }, emote: { who: 'hero', icon: 'question', ms: 1400 }, say: { who: 'hero', text: T.h1 } },
        { actor: { id: 'ocj', play: 'glasses', then: 'hold_weight' }, wait: 300 },
        { actor: { id: 'ocj', walk: { to: 104, speed: 0.4, then: 'hold_weight' } }, call: S => { S.actors.no.x = 128; S.actors.no.dir = -1; }, cam: { zoom: { lv: 2, at: { x: 92, y: 124 } } } },
        { actor: { id: 'ocj', anim: 'smile' }, say: { who: 'ocj', text: T.oc1, talk: 'talk', after: 'hold_weight' } },
        { say: { who: 'ocj', text: T.oc2, talk: 'talk', after: 'hold_weight' } },
        { actor: { id: 'ocj', play: 'offer' }, say: { text: T.n4 } },
        { say: { who: 'no', text: T.no3, talk: 'talk', after: 'idle' } },
        { actor: [{ id: 'ocj', anim: 'stand' }, { id: 'hero', anim: 'lift_weight' }], say: { text: T.n5 } },
        // 체험: 길게 눌러 추 들어 올리기 — 팔이 처졌다가 천천히 올라옴
        { mark: '3.lift', hold: { label: T.lift, ms: 1800, decay: 0.006, at: { actor: 'hero' }, onProgress: (k, S, api) => { const h = S.actors.hero; if (h.anim !== 'lift_weight') api.anim(h, 'lift_weight'); const f = k < 0.4 ? 0 : k < 0.8 ? 1 : 2; h.animT = window.PX.now - f * 334 - 5; } } },
        { actor: { id: 'hero', anim: 'hold_weight' }, emote: { who: 'hero', icon: 'sweat', ms: 1600 }, say: { who: 'hero', text: T.h2 } },
        { actor: { id: 'ocj', anim: 'point' }, cam: { zoom: { lv: 1, at: { x: 280, y: 118 } } }, wait: 400 },
        { say: { who: 'ocj', text: T.oc3, talk: 'point', after: 'point' } },
        { say: { who: 'ocj', text: T.oc4, talk: 'point', after: 'stand' } },
        { cam: { zoom: { lv: 2, at: { x: 102, y: 124 }, port: 1 } }, actor: { id: 'hero', anim: 'talk' }, say: { who: 'hero', text: T.h3, talk: 'talk', after: 'hold_weight' } }, // 다듬기 v1: 셋의 대화는 2배
        { say: { who: 'ocj', text: T.oc5, talk: 'talk', after: 'stand' } },
        { say: { who: 'no', text: T.no4, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no5, talk: 'talk', after: 'idle' } },
        // 체험: 어디에 대어 보아도 다리가 삐걱 기울었다가 손을 떼면 제자리로
        { cam: { zoom: { lv: 1, at: { x: 200, y: 118 } }, dark: 0.35, darkMs: 400, darkR: 0.6 }, sfx: 'heart', wait: 300 },
        { mark: '4.touch', choice: { id: 'ch3_touch', prompt: T.ask, items: [{ label: T.o1, value: 'up' }, { label: T.o2, value: 'level' }, { label: T.o3, value: 'down' }] } },
        { branch: 'ch3_touch', cases: { up: tiltTo(-3), level: [{ cam: { shake: { amp: 1, ms: 300 } }, sfx: 'clink' }].concat(tiltTo(1)), down: tiltTo(3) } },
        { actor: { id: 'ocj', play: 'tap_tape', then: 'stand' }, sfx: 'tick', cam: { zoom: { lv: 1, at: { x: 200, y: 118 } }, dark: 0, darkMs: 400 }, say: { who: 'ocj', text: T.oc6 } },
        { cam: { pan: { to: 220, ms: 900 } }, say: { who: 'ocj', text: T.oc7 } },
        { cam: { pan: { to: 160, ms: 900 } }, actor: { id: 'no', face: 1, anim: 'point' }, say: { who: 'no', text: T.no6, talk: 'point', after: 'idle' } },
        { say: { who: 'no', text: T.no7, talk: 'talk', after: 'idle' } },
        { cam: { pan: { to: 0, ms: 800 } }, actor: { id: 'ocj', anim: 'smile' }, say: { who: 'ocj', text: T.oc8, talk: 'talk', after: 'smile' } },
        { say: { who: 'ocj', text: T.oc9, talk: 'talk', after: 'wave' } },
        { trans: { type: 'iris', out: true, ms: 800, x: 270, y: 134 }, mark: 'end', end: true },
      ],
    };
  };

  // ③ open.ch4 — 정전된 동촌역(자정 남색 · 별과 반딧불) · 박시우
  function fireflies(g, S, H) {
    const t = (S.t4o = (S.t4o || 0) + 1); const v = H.view();
    for (let i = 0; i < 18; i++) {
      const x = (i * 97 + Math.sin(t / 90 + i) * 30 + t * 0.08 * (i % 3 + 1)) % 560, y = 70 + (i * 37) % 70 + Math.sin(t / 50 + i * 2) * 6;
      const on = Math.sin(t / 30 + i * 1.7) > 0.1; if (!on) continue;
      g.fillStyle = (i % 4) ? '#DFF29A' : '#F7E7A0'; g.fillRect(S.wx(x), S.wy(y), 1, 1);
      if (Math.sin(t / 30 + i * 1.7) > 0.8) { g.globalAlpha = 0.4; g.fillRect(S.wx(x) - 1, S.wy(y), 3, 1); g.fillRect(S.wx(x), S.wy(y) - 1, 1, 3); g.globalAlpha = 1; }
    }
  }
  D.scenes['dir.ch4_open'] = function (ctx) {
    const nick = nickOf(ctx);
    const T = {
      n1: '어두운 마을 위로 별빛과 반딧불이 떠요.', n2: '5호 광차 앞등만 희미하게 켜져 있네요.',
      n3: '두 손에 든 등불이 주황빛으로 흔들려요.', h1: '여긴 불이 다 꺼졌어요, 소장님.',
      no1: '동촌역이야. 밤중에 전기가 다 나갔어.', no2: '마을에 켜진 불은 네 등불뿐이야.',
      sw1: '저기… 집 불이 다 꺼졌어요.', sw2: '어디부터 켜야 우리 집이 보일까요?',
      n4: '주인공이 무릎을 굽혀 시우 눈높이를 맞춰요.', h2: '안녕, 난 ' + nick + '이야. 이름은 뭐야?',
      sw3: '박시우예요. 여덟 살이에요.', sw4: '집에 가야 하는데 골목이 너무 깜깜해요.', lift: '길게 눌러 등불 들어 올리기',
      no3: '시우네 집을 찾으려면 마을을 지나야 해.', no4: '등불로 비춘 쪽이 오늘 네가 돌볼 곳이야.',
      h3: '위, 가운데, 아래에 고리가 있네요.', no5: '고리에 걸면 5호차가 빛을 따라가.',
      ask: '어느 쪽을 비춰 볼까?', o1: '위 ▲', o2: '가운데 ●', o3: '아래 ▼',
      sw5: '한쪽을 비추면 반대쪽은 어두워지네요.', no6: '그래. 그래도 비춘 집엔 불이 켜져.',
      no7: '심지가 줄면 빛이 점점 좁아져.', no8: '가물거리면 5호차가 한 뼘 앞에서 멈춰.',
      sw6: '그럴 땐 내 손전등도 같이 켤게요.', sw7: '작은 창문 하나는 나도 켤 수 있어요.',
      no9: '시우야, 옷깃 여미고 뒤 칸에 꼭 앉아.', no10: nick + ', 첫 골목부터 등불을 들어 봐.',
    };
    const shine = (f, x) => [{ prop: { id: 'sig', frame: f }, light: { i: 2, a: 0.4 }, call: S => { S.stage.lights[2].x = x; }, sfx: 'glint', wait: 900 }, { prop: { id: 'sig', frame: 0 }, light: { i: 2, a: 0 } }];
    return {
      id: 'dir.ch4_open', next: 'game:ch4', start: 'st4', fxBack: fireflies,
      stages: { st4: {
        w: 560, floor: 150, ambient: 'wind', vignette: 0.3, bgColor: '#0E1222', camX: 80,
        layers: [{ img: 'bg_st4_sky', par: 0.2 }, { img: 'bg_st4_mid', par: 0.5 }, { img: 'bg_st4_main', par: 1 }],
        scale: { '역 문(54 = 어른×1.5)': [96, 150, 54, 1] },
        props: { car: { sheet: 'prop_handcar', x: 100, y: 117, z: 8, frame: 0 }, sig: { sheet: 'prop_signal3', x: 440, y: 107, z: 6, frame: 0 } },
        lights: [{ x: 160, y: 120, r: 16, a: 0.3, col: '#FBE3A6', pulse: true }, { x: 246, y: 138, r: 40, a: 0.32, k: 0.5, col: '#F2A65A' }, { x: 448, y: 100, r: 30, a: 0, col: '#F7C77E' }],
      } },
      actors: {
        hero: { sheet: 'hero_d', stage: 'st4', x: 240, dir: -1, anim: 'hold_lamp', z: 10 },
        no: { sheet: 'no', stage: 'st4', x: 176, dir: 1, anim: 'idle', z: 9 },
        siwoo: { sheet: 'siwoo', stage: 'st4', x: 112, dir: 1, anim: 'peek', z: 7, show: false },
      },
      beats: [
        { mark: '1.dark', letterbox: true, devFrame: 1, cam: { x: 80, zoom: { lv: 1, at: { x: 220, y: 116 } } }, trans: { type: 'iris', out: false, ms: 1100, x: 246, y: 132 } },
        { say: { text: T.n1 } },
        { cam: { pan: { to: 40, ms: 900 } }, say: { text: T.n2 } },
        { cam: { pan: { to: 80, ms: 700 } }, actor: { id: 'hero', anim: 'hold_lamp' }, say: { text: T.n3 } },
        { say: { who: 'hero', text: T.h1 } },
        { cam: { zoom: { lv: 2, at: { x: 208, y: 124 }, port: 1 } }, actor: { id: 'no', anim: 'talk' }, say: { who: 'no', text: T.no1, talk: 'talk', after: 'idle' } }, // 다듬기 v1: 대화는 2배
        { say: { who: 'no', text: T.no2, talk: 'talk', after: 'idle' } },
        // 시우: 광차 뒤에서 발끝 들고 기웃 → 종종걸음으로 소매 끝을 살짝
        { mark: '2.siwoo', actor: { id: 'siwoo', show: true, anim: 'peek' }, cam: { zoom: { lv: 2, at: { x: 150, y: 128 } } }, wait: 1100 },
        { actor: { id: 'siwoo', z: 10, walk: { to: 226, speed: 0.75, then: 'tug' } }, cam: { zoom: { lv: 1, at: { x: 210, y: 120 } } } },
        { actor: { id: 'siwoo', anim: 'tug' }, emote: { who: 'siwoo', icon: 'question', ms: 1400 }, call: S => { S.actors.no.x = 204; }, sfx: 'cloth', wait: 300 },
        { actor: { id: 'hero', face: -1 }, cam: { zoom: { lv: 2, at: { x: 230, y: 130 } } }, wait: 350 }, // 다듬기 v1: 소매를 당기면 돌아봄 → 2배
        { say: { who: 'siwoo', text: T.sw1, talk: 'talk', after: 'tug' } },
        { say: { who: 'siwoo', text: T.sw2, talk: 'talk', after: 'look_up' } },
        { actor: { id: 'hero', anim: 'kneel_lamp' }, cam: { zoom: { lv: 2, at: { x: 232, y: 132 } } }, say: { text: T.n4 } },
        { say: { who: 'hero', text: T.h2 } },
        { actor: { id: 'siwoo', anim: 'talk' }, say: { who: 'siwoo', text: T.sw3, talk: 'talk', after: 'idle' } },
        { say: { who: 'siwoo', text: T.sw4, talk: 'talk', after: 'look_up' } },
        // 체험: 길게 눌러 등불 들어 올리기 — 심지가 살아나 주황빛 원이 퍼짐
        { mark: '3.lamp', hold: { label: T.lift, ms: 1500, decay: 0.008, at: { actor: 'hero' }, onProgress: (k, S, api) => { const L = S.stage.lights[1]; L.a = 0.32 + 0.3 * k; L.r = Math.round(40 + 30 * k); if (k > 0.5 && S.actors.hero.anim !== 'hold_lamp') api.anim(S.actors.hero, 'hold_lamp'); } } },
        { sfx: 'sparkle', emote: { who: 'siwoo', icon: 'sparkle', ms: 1400 }, cam: { zoom: { lv: 1, at: { x: 300, y: 116 } } }, actor: { id: 'no', face: 1, anim: 'point' }, wait: 600 },
        { say: { who: 'no', text: T.no3, talk: 'point', after: 'point' } },
        { say: { who: 'no', text: T.no4, talk: 'talk', after: 'idle' } },
        { actor: { id: 'hero', face: 1, anim: 'hold_lamp' }, cam: { pan: { to: 220, ms: 900 } }, say: { who: 'hero', text: T.h3 } },
        { say: { who: 'no', text: T.no5, talk: 'talk', after: 'idle' } },
        // 체험: 어느 쪽을 비춰도 그쪽만 밝고 반대쪽은 어두워짐
        { sfx: 'heart', wait: 250 },
        { mark: '4.shine', choice: { id: 'ch4_shine', prompt: T.ask, items: [{ label: T.o1, value: 'up' }, { label: T.o2, value: 'mid' }, { label: T.o3, value: 'down' }] } },
        { branch: 'ch4_shine', cases: { up: shine(1, 448), mid: shine(2, 464), down: shine(3, 480) } },
        { cam: { pan: { to: 80, ms: 900 } }, say: { who: 'siwoo', text: T.sw5, talk: 'talk', after: 'idle' } },
        { cam: { zoom: { lv: 2, at: { x: 222, y: 126 }, port: 1 } } }, // 다듬기 v1: 소장의 당부는 2배
        { say: { who: 'no', text: T.no6, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no7, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no8, talk: 'talk', after: 'idle' } },
        { actor: { id: 'siwoo', anim: 'torch' }, say: { who: 'siwoo', text: T.sw6, talk: 'torch', after: 'torch' } },
        { say: { who: 'siwoo', text: T.sw7, talk: 'torch', after: 'torch' } },
        { say: { who: 'no', text: T.no9, talk: 'talk', after: 'idle' } },
        { actor: { id: 'siwoo', walk: { to: 140, speed: 0.75, then: 'wave' } }, say: { who: 'no', text: T.no10, talk: 'talk', after: 'idle' } },
        { actor: { id: 'hero', anim: 'hold_lamp' }, cam: { zoom: { lv: 2, at: { x: 240, y: 126 } } }, wait: 700 },
        { trans: { type: 'iris', out: true, ms: 800, at: 'hero' }, mark: 'end', end: true },
      ],
    };
  };
  // 다듬기 v1: 살아 있는 배우(눈 깜빡임·숨쉬기)
  ['dir.ch2_open', 'dir.ch3_open', 'dir.ch4_open'].forEach(id => { const f = D.scenes[id]; D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
})();
