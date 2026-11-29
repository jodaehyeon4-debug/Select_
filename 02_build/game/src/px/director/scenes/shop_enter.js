/* 시범 장면 dir.shop_enter — 하굣길 골목에서 처음 보는 가게 「오래뜰」에 들어가기(어린이판)
 * 사용자 흐름: 1) 어 뭐지? 처음 보는 가게(두둥) 2) 들어갈까 말까(독백 + 감정 아이콘) 3) 문 끼익, 들어감 4) 먼지·콜록·주인 발견 "저기요, 아저씨!"
 * v2(사용자 피드백): 축척(어린이 29·노인 34·문 54 = 어른 36×1.5), 보폭 걷기, 대사는 모두 플레이어가 넘김,
 *   체험 = 선택지 「들어간다 / 들어가지 않는다」(안 들어가도 바람·고양이 때문에 결국 들어감 — 억지 선택),
 *          문 손잡이 길게 눌러 밀기(들어간다), 먼지 털기 연타(가게 안). 고른 값 = vars.shop_enter('go'|'no').
 * 대사 바탕: script/neon/ch1_real_kid.md real.pro.2(속마음 두 줄) → real.pro.3 직전
 * 형식: src/px/director/DSL.md */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};

  D.scenes['dir.shop_enter'] = function (ctx) {
    const adult = !!(ctx && ctx.mode === 'adult');
    const TA = { // 어른판(29세, 퇴근길): 속마음은 ch1_real_adult.md real.pro.2, 나머지는 같은 연출에 맞춘 짧은 어른 말투
      w1: '(재민이 말을 들으면…\n보고 일정이…)', w2: '(서윤 선배 말대로 하면\n재민이 자료가 빠지는데…)',
      huh: '어? 이런 데 가게가 있었나?', home: '아냐, 내일 출근인데.', cat: '어, 고양아! 거긴 남의 가게야!',
      follow: '(…잠깐만 데리고 나오자.)', wow: '(와… 별게 다 있네.)', call: '저기요, 사장님!', ownerGo: '어서 와요. 손님이네.', ownerNo: '허허, 녀석이 손님을 데려왔네요.',
    };
    const T0 = {
      w1: '(재민이 말을 들으면…\n서윤이가…)',
      w2: '(서윤이 말을 들으면…\n재민이 자리를 고려할 수 없는데…)',
      huh: '어? 여기 처음 보는 가게네?',
      hes1: '(들어가 볼까…)',
      cd: '어, 저 CD…',
      ask: '어떻게 할까?',
      go: '들어간다', no: '들어가지 않는다',
      self: '(…잠깐 구경만 해 볼까…)',
      push: '길게 눌러 문 밀기',
      home: '아냐, 집에 가야지.',
      cat: '고양아, 거긴 남의 가게야!',
      follow: '(…잠깐만 데리고 나오자.)',
      excuse: '저기… 실례해요…',
      cough: '콜록, 콜록!',
      brush: '연타해서 먼지 털기',
      dust: '(으, 먼지…)',
      wow: '(우와… 별게 다 있네.)',
      call: '저기요, 아저씨!',
      ownerGo: '오, 손님이구나.',
      ownerNo: '허허, 녀석이 손님을 데려왔구나.',
    };
    const T = adult ? Object.assign({}, T0, TA) : T0;
    const P = window.PX;
    // 고양이: 두둥에 놀라 담에서 폴짝 달아남 / '안 들어간다'를 고르면 다시 나타나 열린 문 안으로 쏙
    function catJump(S) {
      const c = S.props.cat; if (!c) return; c.anim = null; c.frame = 5; const x0 = c.x, y0 = c.y;
      P.tween(520, k => { c.x = x0 + 26 * k; c.y = y0 - Math.round(10 * Math.sin(Math.PI * k)) + Math.round(14 * k * k); }).then(() => { c.show = false; });
    }
    function catDash(S, api) {
      const c = S.props.cat; const h = S.actors.hero; c.show = true; c.anim = null; c.frame = 5; c.flip = true; c.z = 11;
      const x0 = h.x - 90, x1 = 492; c.x = x0; c.y = 138; api.sfx('meow');
      return P.tween(1500, k => { c.x = Math.round(x0 + (x1 - x0) * k); c.y = 138 - Math.abs(Math.round(4 * Math.sin(k * Math.PI * 7))); c.frame = k > 0.92 ? 4 : 5; }).then(() => { c.show = false; api.sfx('bell'); });
    }
    // 문 손잡이 길게 누르기: 누른 만큼 문이 열리고(끼익), 떼면 천천히 닫힘
    function doorHold(k, S, api) {
      const d = S.props.door; const f = Math.min(4, Math.floor(k * 4.6)); if (f !== d.frame) { if (f > d.frame && f === 1) api.sfx('creak'); d.frame = f; d.anim = null; }
      S.stage.lights[3].a = 0.5 * k; const h = S.actors.hero; if (S.pressed && h.anim !== 'push') api.anim(h, 'push'); else if (!S.pressed && h.anim === 'push' && k < 1) api.anim(h, 'reach');
    }
    return {
      id: 'dir.shop_enter', next: 'real.pro.3', start: 'ex', life: true, // 다듬기 v1: 눈 깜빡임·숨쉬기
      stages: {
        ex: { // 노을 골목: 겹 4장(먼 하늘 → 먼 지붕 → 골목·가게 → 앞 실루엣)
          w: 640, floor: 150, ambient: 'wind', leaves: 0.012, birds: 4, bgColor: '#33284F',
          layers: [{ img: 'bg_ex_sky', par: 0.12 }, { img: 'bg_ex_far', par: 0.45 }, { img: 'bg_ex_main', par: 1 }, { img: 'bg_ex_fg', par: 1.3, front: true }],
          scale: { '가게 문 자리(=54)': [96, 150, 54], '쇼윈도 창턱(=20)': [130, 150, 20, 2], '파란 대문(=54)': [96, 150, 54, 2] },
          props: {
            door: { sheet: 'prop_door', x: 484, y: 96, z: 4 },
            bell: { sheet: 'prop_bell', x: 493, y: 84, z: 4 },
            pend: { sheet: 'prop_pendulum', x: 415, y: 111, z: 3, anim: 'loop', fps: 5 },
            cd: { sheet: 'prop_cd', x: 462, y: 112, z: 3 },
            sign: { sheet: 'prop_sign', x: 563, y: 78, z: 3, anim: 'loop', fps: 3 },
            cat: { sheet: 'prop_cat', x: 532, y: 114, z: 5, anim: 'loop', fps: 3, range: [0, 4] },  // 검수: 가게 앞 궤짝 위(두둥 때 화면 안)
          },
          lights: [
            { x: 330, y: 44, r: 34, a: 0.45, on: 0, dot: '#FFF6E5' },       // 0 가로등(장면 중간에 깜빡이며 켜짐)
            { x: 518, y: 97, r: 18, a: 0.5, pulse: true },                  // 1 문 옆 벽등
            { x: 439, y: 112, r: 34, a: 0.22, k: 0.45 },                    // 2 쇼윈도 안 따뜻한 빛
            { x: 497, y: 123, r: 30, a: 0, k: 0.6 },                        // 3 열린 문틈 빛
          ],
          beams: [{ x0: 486, x1: 508, x0b: 470, x1b: 530, y0: 120, y1: 150, a: 0 }],  // 문이 열리면 바닥에 비스듬한 빛
        },
        in: { // 가게 안: 어둑하고 따뜻한 빛, 창 빛줄기 속 먼지, 매달린 전구
          w: 448, floor: 150, ambient: 'room', wood: true, vignette: 0.35, bgColor: '#1E1A2E',
          layers: [{ img: 'bg_in_wall', par: 1 }, { img: 'bg_in_fg', par: 1.25, front: true }],
          scale: { '안쪽 문(=54)': [96, 150, 54], '계산대(=23)': [127, 150, 23, 2], '작업대(=23)': [127, 150, 23, 2] },
          props: {
            pend: { sheet: 'prop_pendulum', x: 348, y: 72, z: 3, anim: 'loop', fps: 4, tick: true },
            cd: { sheet: 'prop_cd', x: 260, y: 117, z: 3 },
            cat: { sheet: 'prop_cat', x: 236, y: 115, z: 3, anim: 'loop', fps: 3, range: [0, 4], show: false },
          },
          lights: [{ x: 70, y: 76, r: 44, a: 0.25, k: 0.5 }, { x: 392, y: 122, r: 16, a: 0.35, col: '#F7C77E' }],  // 검수: 스탠드 갓 아래
          beams: [{ x0: 46, x1: 94, x0b: 100, x1b: 160, y0: 54, y1: 150, a: 0.32, dust: 46 }], motes: { n: 22, col: '#FBE3A6', y0: 24, y1: 146 }, // 다듬기 v1: 빛줄기 밖에도 먼지
          bulbs: [{ x: 150, y: 8, len: 30, per: 1900, base: 1.0 }, { x: 290, y: 8, len: 26, per: 2300, base: 0.8, ph: 2 }, { x: 410, y: 8, len: 32, per: 2100, base: 1.0, ph: 4 }],
        },
      },
      actors: {
        hero: { sheet: adult ? 'hero_a' : 'hero', stage: 'ex', x: -26, dir: 1, anim: 'walk_sad', z: 10 },
        owner: { sheet: 'owner', stage: 'in', x: 404, dir: 1, anim: 'work', z: 9 },
      },
      tick(S, api) { // 주인 상자 정리 소리(달그락)를 그림 칸에 맞춤
        const o = S.actors.owner; if (S.stageId !== 'in' || !o || o.anim !== 'work') return;
        const f = api.frame(o); if (f !== o._wf) { o._wf = f; if (f === 1) api.sfx('clatter'); if (f === 4) api.sfx('thump'); }
      },
      beats: [
        // ── 1. 하굣길: 고개 숙이고 걸어 들어옴(대사 줄은 눌러서 넘김, 그동안에도 계속 걸음) ──
        { mark: '1.walk', letterbox: true, cam: { x: 0 }, trans: { type: 'fade', out: false, ms: 1200 }, music: { play: 'calm', fade: 3000 }, par: true },
        { actor: { id: 'hero', walk: { to: 150, speed: 0.42, anim: 'walk_sad', nowait: true } }, cam: { follow: 'hero', lead: 24, k: 0.05, zoom: { lv: 1, at: 'hero' } } },
        { wait: 1100 },
        { say: { who: 'hero', think: true, text: T.w1 }, emote: { who: 'hero', icon: 'tangle', ms: 3600 } },
        { actor: { id: 'hero', walk: { to: 250, speed: 0.42, anim: 'walk_sad', nowait: true } } },
        { say: { who: 'hero', think: true, text: T.w2 } },
        { until: S => !S.actors.hero.walk },
        { actor: { id: 'hero', play: 'sigh', hold: 300 }, emote: { who: 'hero', icon: 'sigh', ms: 900 } },
        { emote: { who: 'hero', icon: 'cloud', ms: 1500 }, wait: 700 },
        // ── 2. 발이 멈춤 → 고개 들기 → 가게 쪽으로 카메라 → 두둥 ──
        { mark: '2.dudung', actor: { id: 'hero', walk: { to: 364, speed: 0.46, anim: 'walk_sad' } } },
        { cam: { follow: null }, wait: 350 },
        { hero: 'look_up', emote: { who: 'hero', icon: 'dots', ms: 1100 }, wait: 800 },
        { cam: { zoom: 0, pan: { to: 300, ms: 2000, ease: 'sine' } }, gust: 0.6, music: { stop: true, fade: 1600 } }, // 다듬기 v1: 팬하는 동안 음악을 빼서 무음 + 바람 위에 두둥
        { wait: 450 },
        { sfx: 'dudung', cam: { shake: { amp: 1.5, ms: 260 }, dark: 0.55, darkMs: 200 }, prop: { id: 'cat', frame: 4 }, wait: 330 },
        { cam: { punch: { lv: 1, ms: 700, at: { x: 518, y: 70 } }, shake: { amp: 2.5, ms: 420 } }, flash: 0.28, wait: 750 },  // 검수: 펀치 때 주인공 머리가 화면 끝에 걸리지 않게
        { cam: { dark: 0, darkMs: 600 }, hero: 'idle', emote: { who: 'hero', icon: 'question', ms: 1100 }, call: catJump },
        { say: { who: 'hero', mono: true, text: T.huh } },
        // ── 3. 망설임: 문 앞까지 → 한 발 물러섬 → 쇼윈도 → CD 반짝 → 선택 ──
        { mark: '3.hesitate', actor: { id: 'hero', walk: { to: 470, speed: 0.5 } } },
        { hero: 'hesitate', emote: { who: 'hero', icon: 'tangle', ms: 3000 }, cam: { zoom: { lv: 1, at: 'hero' } } },
        { say: { who: 'hero', think: true, text: T.hes1 } },
        { actor: { id: 'hero', walk: { to: 460, speed: 0.35, anim: 'step_back', keepDir: true, then: 'idle' } } },
        { emote: { who: 'hero', icon: 'sweat', ms: 800 }, wait: 400 },
        { actor: { id: 'hero', walk: { to: 444, speed: 0.42, then: 'peek' } } },
        { cam: { zoom: { lv: 1, at: { x: 440, y: 114 } } }, wait: 1300 },
        { light: { i: 0, on: 1, flicker: 900 }, sfx: 'tick', wait: 350 },
        { prop: { id: 'cd', play: 'loop', fps: 6 }, sfx: 'sparkle', burst: { kind: 'spark', x: 467, y: 118, n: 4 }, wait: 220 },
        { actor: { id: 'hero', face: 1, play: 'surprise' }, emote: { who: 'hero', icon: 'exclaim', ms: 1300 }, wait: 300 },
        { cam: { zoom: { lv: 2, at: { x: 462, y: 116 } } }, burst: { kind: 'spark', x: 467, y: 117, n: 5 }, wait: 300 },
        { say: { who: 'hero', mono: true, text: T.cd } },
        { cam: { zoom: { lv: 1, at: { x: 466, y: 120 } } }, emote: { who: 'hero', icon: 'tangle', ms: 2600 }, hero: 'hesitate' },
        { mark: '3.choice', choice: { id: 'shop_enter', prompt: T.ask, items: [{ label: T.go, value: 'go' }, { label: T.no, value: 'no' }] } },
        // ── 4. 갈래: 들어간다 = 손잡이 길게 눌러 밀기 / 들어가지 않는다 = 돌아서는데 바람·고양이 → 결국 들어감 ──
        { branch: 'shop_enter', cases: {
          go: [
            { mark: '4.go', hero: 'idle', say: { who: 'hero', think: true, text: T.self } },
            { actor: { id: 'hero', walk: { to: 478, speed: 0.5 } }, prop: { id: 'cd', frame: 0 }, cam: { zoom: { lv: 1, at: { x: 492, y: 120 } } } },
            { actor: { id: 'hero', play: 'reach', then: 'reach' } },
            { hold: { label: T.push, ms: 1300, decay: 0.01, at: { x: 500, y: 92 }, onProgress: doorHold } },
            { hero: 'push', light: { i: 3, a: 0.5 }, beam: { i: 0, a: 0.4 }, gust: 0.5, burst: { kind: 'dust', x: 500, y: 128, n: 10 }, prop: { id: 'door', frame: 4 } },
            { sfx: 'bell', prop: { id: 'bell', play: 'ring', ms: 1500 }, wait: 700 },
          ],
          no: [
            { mark: '4.no', hero: 'idle', say: { who: 'hero', mono: true, text: T.home } },
            { cam: { zoom: 0 }, actor: { id: 'hero', walk: { to: 404, speed: 0.36, anim: 'walk_sad' } } },
            { sfx: ['wind', 'creak'], gust: 1, leaves: 0.15, prop: { id: 'door', play: 'once', fps: 5 }, light: { i: 3, a: 0.5 }, beam: { i: 0, a: 0.4 }, burst: { kind: 'dust', x: 500, y: 128, n: 10 } },
            { wait: 350, sfx: 'bell', prop: { id: 'bell', play: 'ring', ms: 1800 } },
            { hero: 'stop', emote: { who: 'hero', icon: 'exclaim', ms: 1000 }, leaves: 0.012, wait: 500 },
            { actor: { id: 'hero', face: 1 }, hero: 'idle', wait: 300 },
            { call: catDash, emote: { who: 'hero', icon: 'question', ms: 1400 } },
            { actor: { id: 'hero', play: 'surprise' }, say: { who: 'hero', mono: true, text: T.cat, shake: true } },
            { actor: { id: 'hero', walk: { to: 478, speed: 0.75 } } },
            { emote: { who: 'hero', icon: 'sweat', ms: 900 }, say: { who: 'hero', think: true, text: T.follow } },
          ],
        } },
        // 두 갈래가 여기서 다시 만남
        { mark: '4.door', sfx: 'inhale', say: { who: 'hero', mono: true, text: T.excuse, cps: 12 } },
        { actor: { id: 'hero', walk: { to: 496, speed: 0.36 } }, trans: { type: 'iris', out: true, ms: 1100, x: 497, y: 124 } },
        // ── 5. 가게 안: 먼지 → 콜록 → 먼지 털기(연타) → 둘러보기 → 구석의 주인 → "저기요, 아저씨!" ──
        { mark: '5.inside', stage: 'in', actor: { id: 'hero', stage: 'in', x: 22, face: 1, anim: 'idle' }, music: { play: 'station', fade: 2500 }, cam: { x: 0, zoom: { lv: 1, at: 'hero' } }, gust: 0.8 },
        { branch: 'shop_enter', cases: { no: [{ prop: { id: 'cat', show: true } }] } },
        { sfx: ['bell', 'thump'], trans: { type: 'iris', out: false, ms: 1000, x: 18, y: 124 }, burst: { kind: 'dust', x: 30, y: 128, n: 14 } },
        { wait: 300 },
        { actor: { id: 'hero', play: 'cough', times: 2, then: 'cough' }, emote: { who: 'hero', icon: 'cough', ms: 1200 }, sfx: 'cough', burst: { kind: 'dust', x: 30, y: 128, n: 8 } },
        { say: { who: 'hero', mono: true, text: T.cough, shake: true, cps: 22 }, hero: 'cough' },
        { hero: 'idle', mash: { label: T.brush, n: 5, at: { actor: 'hero' }, onHit: (i, S, api) => { const h = S.actors.hero; api.anim(h, 'brush'); api.burst('dust', h.x + (i % 2 ? 4 : -4), 132, 7); api.sfx(i === 5 ? 'pop' : 'thump'); } } },
        { hero: 'idle', emote: { who: 'hero', icon: 'sweat', ms: 900 }, actor: { id: 'hero', play: 'rub_eyes', times: 1 } },
        { say: { who: 'hero', think: true, text: T.dust } },
        { mark: '5.look', actor: { id: 'hero', walk: { to: 150, speed: 0.42, nowait: true } }, cam: { zoom: 0, pan: { to: 92, ms: 4000, ease: 'sine' } }, par: true }, // 검수: 1배 원경에 계산대 끝 주인까지 다 들어오게
        { wait: 1300 },
        { emote: { who: 'hero', icon: 'sparkle', ms: 2000 }, say: { who: 'hero', think: true, text: T.wow } },
        { until: S => !S.actors.hero.walk },
        { hero: 'look_up', wait: 500 },
        { branch: 'shop_enter', cases: { no: [{ prop: { id: 'cat', frame: 4 }, sfx: 'meow', wait: 300 }] } },
        { emote: { who: 'hero', icon: 'question', ms: 1400 }, sfx: 'clatter', wait: 500 },
        { cam: { pan: { to: 107, ms: 1200, ease: 'io' } }, emote: { who: 'owner', icon: 'music', ms: 2400 } },
        { actor: { id: 'hero', walk: { to: 318, speed: 0.55 } } },
        { cam: { zoom: { lv: 1, at: { x: 362, y: 128 } } }, wait: 400 },
        { mark: '5.call', actor: { id: 'hero', anim: 'call' }, cam: { shake: { amp: 1, ms: 200 } }, say: { who: 'hero', text: T.call, cps: 22 } },
        { hero: 'idle', actor: { id: 'owner', anim: 'idle' }, emote: { who: 'owner', icon: 'exclaim', ms: 900 }, wait: 500 },
        { actor: { id: 'owner', play: 'look_back' }, wait: 400 },
        { actor: { id: 'owner', face: -1, play: 'straighten' }, wait: 300 },
        { actor: { id: 'owner', play: 'glasses', then: 'talk_still' }, cam: { zoom: { lv: 2, at: { x: 396, y: 126 } } }, sfx: 'glint', wait: 900 },
        { branch: 'shop_enter', cases: {
          go: [{ say: { who: 'owner', text: T.ownerGo, talk: 'talk', after: 'talk_still' } }],
          no: [{ say: { who: 'owner', text: T.ownerNo, talk: 'talk', after: 'talk_still' } }],
        } },
        { mark: 'end', end: true, wait: 300 },
      ],
    };
  };
})();
