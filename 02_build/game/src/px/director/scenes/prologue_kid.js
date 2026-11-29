/* 프롤로그 연출(어린이판) — Neon 연출 대본 script/neon/dir_prologue_kid.js 를 바탕으로 Claude 가 구현.
 * 흐름: dir.class_conflict → dir.walk_home → dir.shop_enter(shop_enter.js) → dir.shop_buy(real.pro.3 나머지) → dir.dinner_night → dir.computer_on → cut.1
 * 사용자 원칙: 대사는 모두 플레이어가 넘김 / 장면마다 작은 선택·조작 1개 이상 / 축척(어린이 29·어른 36·노인 34·문 54) / 좌우 표기 금지 / 무섭지 않게
 * 대본 대사는 그대로(쪼개거나 독백으로 옮김만). 대본에 없던 연출 = 선택지·hold·mash 와 감정 아이콘.
 * 고른 값(ctx.vars): side('jaemin'|'seoyun'), road('main'|'alley'), shop_enter('go'|'no') — 나중 대사 변주용. */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;

  // =========================================================================
  // 1. dir.class_conflict — real.pro.1 교실 모둠 갈등
  //    체험: 선택 "누구 편을 들까?"(어느 쪽이든 둘 다 서운해함) + 연타로 수첩 지우기
  // =========================================================================
  D.scenes['dir.class_conflict'] = function (ctx) {
    const T = {
      jm1: '사촌 배웅하고 와서 못 그렸어.',
      jm2: '오늘 밤에 꼭 그려 올게.\n내일 같이 맞추자.',
      sy1: '내일 나 병원 가야 해. 조퇴해야 할 것 같은데,',
      sy2: '오늘 칸을 안 정하면\n금요일에 다 늦는단 말이야!',
      sy3: "'대충'이라니? 내일 나 없을 때 다 꼬여.", jm3: '됐어. 내 말은 아예 들을 생각도 없구나.', // 스토리 보강 B(더할 2.5쪽)
      heroMid: '그럼 칸만 대충\n비워 두면 어때…', // v4: 풍선 줄바꿈 정돈(문장 그대로)
      heroEnd: '(아까 누구 편을\n들었어야 했나…)',
      ask: '누구 편을 들까?', pickJ: '재민이 편', pickS: '서윤이 편',
      erase: '연타해서 지우기',
    };
    return {
      id: 'dir.class_conflict', next: 'dir.walk_home', start: 'cls', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: {
        cls: {
          w: 448, floor: 150, ambient: 'room', wood: true, vignette: 0.2, bgColor: '#2D223E', motes: { n: 16, col: '#FBE3A6', y0: 30, y1: 140 },
          layers: [{ img: 'bg_cls_sky', par: 0.15 }, { img: 'bg_cls_room', par: 1 }, { img: 'bg_cls_fg', par: 1.25, front: true }],
          scale: { '앞문(=54)': [94, 150, 54, 2], '모둠 책상(=23)': [127, 150, 23, 2] },
          props: {
            doorA: { sheet: 'prop_cls_door', x: 32, y: 94, z: 3 },
            doorB: { sheet: 'prop_cls_door', x: 388, y: 94, z: 3 },
            map: { sheet: 'prop_map', x: 196, y: 121, z: 6, frame: 0 },
            notebook: { sheet: 'prop_notebook', x: 232, y: 122, z: 7, frame: 0 },
            pencilcase: { sheet: 'prop_pencilcase', x: 256, y: 122, z: 7, frame: 0 },
            clock: { sheet: 'prop_clock_night', x: 196, y: 24, z: 3, anim: 'loop', fps: 2, tick: true },
          },
          lights: [{ x: 110, y: 78, r: 46, a: 0.24, k: 0.5, col: '#F8B978' }, { x: 294, y: 78, r: 46, a: 0.24, k: 0.5, col: '#F8B978' }],
          beams: [{ x0: 78, x1: 142, x0b: 124, x1b: 196, y0: 42, y1: 150, a: 0.24, dust: 22 }, { x0: 262, x1: 326, x0b: 308, x1b: 378, y0: 42, y1: 150, a: 0.22, dust: 18 }],
        },
      },
      actors: {
        jaemin: { sheet: 'jaemin', stage: 'cls', x: 170, dir: 1, anim: 'idle', z: 10 },
        hero: { sheet: 'hero', stage: 'cls', x: 222, dir: 1, anim: 'idle', z: 9 },
        seoyun: { sheet: 'seoyun', stage: 'cls', x: 276, dir: -1, anim: 'idle', z: 10 },
      },
      beats: [
        { mark: '1.open', letterbox: true, cam: { x: 48, zoom: { lv: 1, at: { x: 222, y: 120 } } }, trans: { type: 'fade', out: false, ms: 1000 }, par: true },
        { wait: 700 },
        { actor: { id: 'hero', face: -1 }, emote: { who: 'jaemin', icon: 'sweat', ms: 1300 }, wait: 300 },
        { mark: '2.argue', cam: { zoom: { lv: 2, at: { x: 222, y: 144 }, port: 1 } }, say: { who: 'jaemin', text: T.jm1, talk: 'talk', after: 'idle' } }, // 검수 v4: 기준점을 발 쪽(144)으로 — 2줄 대화창과 발끝 사이 여백 / 검수: 정수 줌 뒤 1배 원경에선 셋이 너무 작음 → 말다툼은 2배
        { actor: { id: 'jaemin', anim: 'plead' }, say: { who: 'jaemin', text: T.jm2, talk: 'plead', after: 'idle' } },
        { actor: { id: 'hero', face: 1 }, cam: { zoom: { lv: 2, at: { x: 222, y: 144 }, port: 1 } }, emote: { who: 'seoyun', icon: 'cloud', ms: 1400 }, wait: 350 },
        { actor: { id: 'seoyun', anim: 'point' }, say: { who: 'seoyun', text: T.sy1, talk: 'point', after: 'idle' } },
        { cam: { shake: { amp: 1, ms: 180 } }, say: { who: 'seoyun', text: T.sy2, talk: 'talk', after: 'idle' } },
        // 다듬기 v1: 서윤의 말끝에 움찔 → 두 친구를 번갈아 봄(반응 지연 + 시선) → 시간이 멈춘 듯 가장자리 어둡게 + 심장 두근
        { wait: 250 }, { actor: { id: 'hero', play: 'surprise', then: 'idle' }, sfx: 'cloth', wait: 350 },
        { actor: { id: 'hero', face: -1 }, wait: 450 }, { actor: { id: 'hero', face: 1 }, wait: 400 },
        // ── 선택: 누구 편? → 어느 쪽이든 둘 다 서운 ──
        { mark: '3.choice', cam: { zoom: { lv: 2, at: 'hero' }, dark: 0.42, darkMs: 500, darkR: 0.6 }, sfx: 'heart', emote: { who: 'hero', icon: 'tangle', ms: 2600 }, hero: 'hesitate' },
        { choice: { id: 'side', prompt: T.ask, items: [{ label: T.pickJ, value: 'jaemin' }, { label: T.pickS, value: 'seoyun' }] } },
        { cam: { zoom: { lv: 1, at: { x: 222, y: 120 } }, dark: 0, darkMs: 300 }, hero: 'idle' },
        { branch: 'side', cases: {
          jaemin: [
            { actor: [{ id: 'hero', face: -1 }, { id: 'jaemin', anim: 'talk' }], emote: { who: 'seoyun', icon: 'heartbreak', ms: 1500 }, wait: 600 },
            { actor: { id: 'seoyun', anim: 'sulk' }, emote: { who: 'jaemin', icon: 'dots', ms: 1300 }, wait: 900 },
            { actor: { id: 'jaemin', anim: 'arms_cross' }, emote: { who: 'jaemin', icon: 'cloud', ms: 1200 }, wait: 500 },
          ],
          seoyun: [
            { actor: [{ id: 'hero', face: 1 }, { id: 'seoyun', anim: 'talk' }], emote: { who: 'jaemin', icon: 'heartbreak', ms: 1500 }, wait: 600 },
            { actor: { id: 'jaemin', anim: 'sulk' }, emote: { who: 'seoyun', icon: 'dots', ms: 1300 }, wait: 900 },
            { actor: { id: 'seoyun', anim: 'sulk' }, emote: { who: 'seoyun', icon: 'cloud', ms: 1200 }, wait: 500 },
          ],
        } },
        // ── 주인공이 어정쩡하게 손을 들었다 내림, 두 친구는 각자 나감 ──
        { mark: '4.hand', cam: { zoom: { lv: 2, at: { x: 224, y: 134 }, port: 1 } }, // v4: 세로 2배는 폭이 94칸이라 양옆 친구가 끝에 2~3칸씩 걸림 → 세로는 1배(셋이 온전히), 가로는 2배
           emote: { who: 'hero', icon: 'sweat', ms: 1100 }, actor: { id: 'hero', face: 1, play: 'hand_up', hold: 200 } },
        { say: { who: 'hero', mono: true, text: T.heroMid, cps: 13 } },
        // 스토리 보강 B(story_depth_v1): '대충'에 서윤이 가방 옆주머니의 형광펜 시간표를 꽉 쥠(인서트) · 재민은 지퍼를 두 번 헛돌리다 시선을 바닥으로 → 짧고 날 선 두 마디
        { actor: { id: 'seoyun', anim: 'grip' }, sfx: 'heart', wait: 350 },
        { call: D.INS.show('hiliter', { k: 1 }), sfx: 'glint', wait: 900 }, { call: D.INS.hide() },
        { say: { who: 'seoyun', text: T.sy3, talk: 'talk', after: 'grip' } },
        { actor: { id: 'jaemin', anim: 'look_away' }, sfx: 'zip', wait: 380 }, { sfx: 'zip', wait: 420 },
        { say: { who: 'jaemin', text: T.jm3, talk: 'talk', after: 'look_away' } },
        { cam: { zoom: { lv: 1, at: { x: 222, y: 122 } } }, wait: 250 },
        { actor: { id: 'jaemin', anim: 'arms_cross' }, emote: { who: 'jaemin', icon: 'cloud', ms: 1100 }, par: true },
        { actor: { id: 'seoyun', play: 'pack_pencil', then: 'idle' }, prop: { id: 'pencilcase', show: false }, sfx: 'zip', wait: 500 },
        { actor: { id: 'hero', play: 'hand_down', then: 'look_down' }, emote: { who: 'hero', icon: 'tangle', ms: 2800 }, par: true },
        { cam: { zoom: 0, x: 0 }, actor: [{ id: 'jaemin', walk: { to: 46, speed: 0.6, nowait: true } }, { id: 'seoyun', walk: { to: 402, speed: 0.55, nowait: true } }] },
        { until: S => !S.actors.jaemin.walk && !S.actors.seoyun.walk },
        { prop: [{ id: 'doorA', play: 'once', fps: 8 }, { id: 'doorB', play: 'once', fps: 8 }], sfx: 'slide_door', wait: 450 },
        { actor: [{ id: 'jaemin', show: false }, { id: 'seoyun', show: false }], prop: [{ id: 'doorA', frame: 0 }, { id: 'doorB', frame: 0 }], sfx: 'thump', wait: 700 },
        // 다듬기 v1: 텅 빈 교실 정적 — 닫힌 두 문을 번갈아 보고(시선), 초침만 남음
        { actor: { id: 'hero', face: -1, anim: 'idle' }, wait: 650 }, { actor: { id: 'hero', face: 1 }, wait: 550 }, { hero: 'look_down', wait: 700 },
        // ── 혼자 남은 교실: 수첩에 썼다가 연타로 박박 지우기 ──
        { mark: '5.eraser', music: { play: 'calm', fade: 3000 }, cam: { zoom: { lv: 2, at: { x: 228, y: 124 } } }, actor: { id: 'hero', play: 'sit_desk', then: 'write' }, sfx: 'chair', wait: 300 },
        { prop: { id: 'notebook', frame: 1 }, sfx: 'pencil', wait: 800 },
        { hero: 'sit_desk', emote: { who: 'hero', icon: 'dots', ms: 900 }, wait: 600 },
        { mash: { label: T.erase, n: 4, at: { actor: 'hero' }, onHit: (i, S, api) => { const h = S.actors.hero; api.anim(h, 'erase'); api.sfx('erase'); api.burst('crumb', 236, 121, 4); S.props.notebook.frame = i >= 4 ? 3 : 2; } } },
        { actor: { id: 'hero', play: 'brush_crumbs', then: 'look_down' }, burst: { kind: 'crumb', x: 236, y: 121, n: 6 }, wait: 400 },
        { actor: { id: 'hero', play: 'sit_desk' }, emote: { who: 'hero', icon: 'sigh', ms: 900 }, sfx: 'sigh', wait: 400 },
        { say: { who: 'hero', think: true, text: T.heroEnd } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // 2. dir.walk_home — real.pro.2 하굣길(보도블록 선 밟기, 회상) → dir.shop_enter
  //    체험: 갈림목 선택 "큰길로 / 골목으로" — 큰길을 골라도 바람·낙엽에 발이 골목으로 꺾임
  // =========================================================================
  D.scenes['dir.walk_home'] = function (ctx) {
    const T = {
      echoJm: '(재민: "내일 같이 맞추자.")',
      echoSy: '(서윤: "금요일에 하면 다 늦는단 말이야!")',
      fast1: '(재민이 말도 맞고…)',
      fast2: '(서윤이 말도 맞는데…)',
      oops: '아, 선 밟았네.',
      ask: '어느 길로 갈까?', main: '늘 가던 큰길로', alley: '처음 보는 골목으로',
    };
    return {
      id: 'dir.walk_home', next: 'dir.shop_enter', start: 'st',
      stages: {
        st: {
          w: 640, floor: 150, ambient: 'wind', leaves: 0.015, birds: 3, bgColor: '#37284E',
          layers: [{ img: 'bg_ex_sky', par: 0.12 }, { img: 'bg_st_far', par: 0.45 }, { img: 'bg_st_main', par: 1 }, { img: 'bg_ex_fg', par: 1.3, front: true }],
          scale: { '문구점 문(=54)': [96, 150, 54, 2], '대문(=54)': [96, 150, 54, 2] },
          props: { sign: { sheet: 'prop_sign', x: 535, y: 86, z: 3, anim: 'loop', fps: 3 } },
          lights: [{ x: 528, y: 46, r: 34, a: 0.38, pulse: true, dot: '#FFF5E0' }],
        },
      },
      actors: { hero: { sheet: 'hero', stage: 'st', x: 18, dir: 1, anim: 'walk_line', z: 10 } },
      beats: [
        { mark: '1.line', letterbox: true, cam: { x: 0, follow: 'hero', lead: 26, k: 0.06, zoom: { lv: 1, at: 'hero' } }, trans: { type: 'fade', out: false, ms: 900 }, music: { play: 'calm', fade: 2200 }, par: true },
        { actor: { id: 'hero', walk: { to: 146, speed: 0.34, anim: 'walk_line' } } },
        { actor: { id: 'hero', play: 'balance', times: 2, then: 'walk_line' }, emote: { who: 'hero', icon: 'dots', ms: 900 } },
        { mark: '2.echo', actor: { id: 'hero', walk: { to: 256, speed: 0.28, anim: 'walk_line', nowait: true } }, cam: { zoom: { lv: 2, at: 'hero' } } }, // 다듬기 v1: 회상 속마음은 2배로 다가감
        { say: { who: 'hero', think: true, text: T.echoJm }, emote: { who: 'hero', icon: 'cloud', ms: 1500 } },
        { actor: { id: 'hero', walk: { to: 332, speed: 0.26, anim: 'walk_line', nowait: true } } },
        { say: { who: 'hero', think: true, text: T.echoSy }, emote: { who: 'hero', icon: 'sweat', ms: 1200 } },
        { mark: '3.faster', emote: { who: 'hero', icon: 'tangle', ms: 2600 }, cam: { zoom: { lv: 1, at: 'hero' } }, sfx: 'inhale', actor: { id: 'hero', walk: { to: 442, speed: 0.62, anim: 'walk', nowait: true } } }, // 걸음이 빨라지며 1배로 풀림
        { say: { who: 'hero', think: true, text: T.fast1, cps: 20 } },
        { say: { who: 'hero', think: true, text: T.fast2, cps: 20 } },
        { until: S => !S.actors.hero.walk },
        { actor: { id: 'hero', play: 'stumble', then: 'look_down' }, sfx: 'scuff', cam: { shake: { amp: 1.2, ms: 180 } }, emote: { who: 'hero', icon: 'exclaim', ms: 800 }, wait: 400 },
        { say: { who: 'hero', mono: true, text: T.oops } },
        { actor: { id: 'hero', play: 'sigh', hold: 200 }, emote: { who: 'hero', icon: 'sigh', ms: 900 }, wait: 350 },
        // ── 갈림목: 큰길 / 골목 ──
        { mark: '4.fork', cam: { follow: null, zoom: 0, pan: { to: 299, ms: 1400, ease: 'sine' } }, gust: 0.55, leaves: 0.025, sfx: 'car_pass', par: true },
        { actor: { id: 'hero', walk: { to: 520, speed: 0.42, anim: 'walk_sad' } } },
        { hero: 'look_up', emote: { who: 'hero', icon: 'question', ms: 1200 }, wait: 500 },
        { choice: { id: 'road', prompt: T.ask, items: [{ label: T.main, value: 'main' }, { label: T.alley, value: 'alley' }] } },
        { branch: 'road', cases: {
          main: [  // 큰길로 가려는데 바람이 불어 낙엽이 골목 쪽으로 — 발이 저절로 꺾임
            { actor: { id: 'hero', walk: { to: 540, speed: 0.4 } } },
            { sfx: 'wind', gust: 1, leaves: 0.2, cam: { shake: { amp: 1, ms: 300 } }, hero: 'stop', emote: { who: 'hero', icon: 'exclaim', ms: 900 }, wait: 700 },
            { leaves: 0.02, actor: { id: 'hero', play: 'turn_away' }, emote: { who: 'hero', icon: 'dots', ms: 1000 }, wait: 300 },
          ],
          alley: [
            { hero: 'hesitate', emote: { who: 'hero', icon: 'dots', ms: 1000 }, wait: 550 },
            { actor: { id: 'hero', play: 'turn_away' }, wait: 250 },
          ],
        } },
        { actor: { id: 'hero', walk: { to: 566, speed: 0.34, anim: 'walk_sad' } }, trans: { type: 'fade', out: true, ms: 1100 } },
        { mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // 2.5 dir.shop_buy — 확정 대본 real.pro.3 의 나머지(CD 사기). dir.shop_enter 끝 장면에서 바로 이어짐
  //    체험: 길게 눌러 손바닥을 펴서 거스름돈 받기
  // =========================================================================
  D.scenes['dir.shop_buy'] = function (ctx) {
    const adult = !!(ctx && ctx.mode === 'adult');
    const T = adult ? { // ch1_real_adult.md real.pro.3
      n1: '진열대 구석에 낡은 CD 「오래뜰 5호선」이 놓여 있다.', n2: '빛바랜 표지 위 작은 노란 광차 그림이 눈에 띈다.',
      ask: null, n3: '주인공이 천 오백 원을 내밀자 주인이 케이스를 받는다.',
      price: '원래 천 원이에요.\n거스름돈 챙겨요.', last0: '다 해 보고 케이스만\n돌려줘도 되고요.', last: '이건 끝까지 해 봐야 해요.', palm: '길게 눌러 거스름돈 받기',
    } : {
      ask: '아저씨, 이 CD 얼마예요?',
      price: '오백 원이야.\n거스름돈 받아.',
      last: '이건 끝까지 해 봐야 해.',
      palm: '길게 눌러 거스름돈 받기',
    };
    return {
      id: 'dir.shop_buy', next: 'dir.dinner_night', start: 'in',
      stages: {
        in: {
          w: 448, floor: 150, ambient: 'room', wood: true, vignette: 0.35, bgColor: '#1E1A2E',
          layers: [{ img: 'bg_in_wall', par: 1 }, { img: 'bg_in_fg', par: 1.25, front: true }],
          camX: 107,
          props: {
            pend: { sheet: 'prop_pendulum', x: 348, y: 72, z: 3, anim: 'loop', fps: 4, tick: true },
            cd: { sheet: 'prop_cd', x: 260, y: 117, z: 3, anim: 'loop', fps: 4 },
            cat: { sheet: 'prop_cat', x: 236, y: 115, z: 3, anim: 'loop', fps: 3, range: [0, 4], show: false },
          },
          lights: [{ x: 70, y: 76, r: 44, a: 0.25, k: 0.5 }, { x: 392, y: 122, r: 16, a: 0.35, col: '#F7C77E' }],
          beams: [{ x0: 46, x1: 94, x0b: 100, x1b: 160, y0: 54, y1: 150, a: 0.32, dust: 40 }], motes: { n: 18, col: '#FBE3A6', y0: 24, y1: 146 },
          bulbs: [{ x: 150, y: 8, len: 30, per: 1900, base: 1.0 }, { x: 290, y: 8, len: 26, per: 2300, base: 0.8, ph: 2 }, { x: 410, y: 8, len: 32, per: 2100, base: 1.0, ph: 4 }],
        },
      },
      actors: {
        hero: { sheet: adult ? 'hero_a' : 'hero', stage: 'in', x: 318, dir: 1, anim: 'idle', z: 10 },
        owner: { sheet: 'owner', stage: 'in', x: 404, dir: -1, anim: 'talk_still', z: 9 },
      },
      beats: [
        { mark: '1.cd', letterbox: true, cam: { x: 107, zoom: { lv: 1, at: { x: 330, y: 128 } } } },
        { if: { shop_enter: 'no' }, prop: { id: 'cat', show: true } },
        { actor: { id: 'hero', face: -1 }, hero: 'look_down', emote: { who: 'hero', icon: 'sparkle', ms: 1400 }, burst: { kind: 'spark', x: 265, y: 121, n: 4 }, sfx: 'sparkle', wait: 700 },
        { actor: [{ id: 'hero', walk: { to: 250, speed: 0.5 } }, { id: 'owner', walk: { to: 296, speed: 0.4, nowait: true } }], cam: { zoom: { lv: 1, at: { x: 272, y: 128 } } } },
        { until: S => !S.actors.owner.walk },
        { actor: [{ id: 'hero', face: 1 }, { id: 'owner', face: -1, anim: 'talk_still' }], wait: 300 },
        adult ? { say: { text: T.n1 } } : { say: { who: 'hero', text: T.ask, talk: 'talk', after: 'idle' } },
        adult ? { say: { text: T.n2 }, burst: { kind: 'spark', x: 265, y: 121, n: 3 } } : { wait: 1 },
        { actor: { id: 'hero', anim: 'give_bill' }, wait: 600 },
        adult ? { say: { text: T.n3 } } : { wait: 1 },
        // 주인이 CD 를 집어 안경닦이로 쓱 닦음
        { prop: { id: 'cd', show: false }, actor: { id: 'owner', play: 'wipe', times: 2, then: 'hold_cd' }, cam: { zoom: { lv: 2, at: { x: 290, y: 122 } } } },
        { actor: { id: 'owner', anim: 'smile' }, sfx: 'glint', wait: 300 },
        { say: { who: 'owner', text: T.price, talk: 'talk', after: 'give' } },
        { actor: { id: 'owner', anim: 'give' }, hero: 'idle' },
        { hold: { label: T.palm, ms: 900, at: { x: 270, y: 104 }, onProgress: (k, S, api) => { const h = S.actors.hero; if (S.pressed && h.anim !== 'reach') api.anim(h, 'reach'); } } },
        { sfx: 'clink', burst: { kind: 'spark', x: 272, y: 122, n: 4 }, actor: [{ id: 'hero', anim: 'hold_cd' }, { id: 'owner', anim: 'smile' }], emote: { who: 'hero', icon: 'sparkle', ms: 1000 }, wait: 500 },
        { cam: { zoom: { lv: 2, at: { x: 284, y: 120 } } }, actor: { id: 'owner', anim: 'talk_still' }, wait: 300 },
        adult ? { say: { who: 'owner', text: T.last0, talk: 'talk', after: 'talk_still' } } : { wait: 1 },
        { cam: { dark: 0.38, darkMs: 600, darkR: 0.6 }, wait: 250 }, // 다듬기 v1: 이 줄만 가장자리가 어두워짐(뜻이 무거운 줄)
        { say: { who: 'owner', text: T.last, talk: 'talk', after: 'smile', cps: 12 } },
        { wait: 400 }, { cam: { dark: 0, darkMs: 500 }, emote: { who: 'hero', icon: 'question', ms: 1000 }, wait: 600 },
        { cam: { zoom: { lv: 1, at: { x: 250, y: 128 } } }, actor: { id: 'hero', play: 'bow', then: 'hold_cd' }, wait: 200 },
        { actor: { id: 'hero', walk: { to: 24, speed: 0.6 } }, cam: { zoom: 0, pan: { to: 0, ms: 2200, ease: 'io' } } },
        { sfx: 'bell', trans: { type: 'fade', out: true, ms: 900 } },
        { mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // 3. dir.dinner_night — real.pro.4 저녁 식탁 + 밤 이불 속 뒤척임
  //    체험: 연타해서 이불 속 뒤척이기
  // =========================================================================
  D.scenes['dir.dinner_night'] = function (ctx) {
    const nick = (ctx && ctx.nick) || '{별명}';
    const T = {
      momAsk: nick + ', 오늘 학교\n별일 없었어?',
      heroAns: '네, 별일 없었어요.',
      bedThink1: '(눈 감아도\n전지 빈칸만 떠올라…)',
      bedThink2: '(잠이 안 와…)',
      toss: '연타해서 뒤척이기',
    };
    return {
      id: 'dir.dinner_night', next: 'dir.computer_on', start: 'kit',
      stages: {
        kit: {
          w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.16, bgColor: '#2E2334', motes: { n: 10, col: '#FFE1A8', y0: 50, y1: 130 },
          layers: [{ img: 'bg_kit_wall', par: 1 }, { img: 'bg_kit_fg', par: 1.2, front: true }],
          scale: { '식탁(=23)': [127, 150, 23, 2], '조리대(=30)': [120, 150, 30, 2] },
          props: { steam1: { sheet: 'prop_steam', x: 185, y: 107, z: 11, anim: 'loop', fps: 4 }, steam2: { sheet: 'prop_steam', x: 221, y: 107, z: 11, anim: 'loop', fps: 3 } },
          lights: [{ x: 208, y: 96, r: 62, a: 0.32, k: 0.6, col: '#FFE1A8' }],
          bulbs: [{ x: 208, y: 8, len: 40, per: 2800, base: 0.4 }],
        },
        bed: {
          w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.3, bgColor: '#171B30', motes: { n: 10, col: '#A8C2EE', y0: 40, y1: 140 },
          layers: [{ img: 'bg_bed_wall', par: 1 }, { img: 'bg_bed_fg', par: 1.2, front: true }],
          props: { clock: { sheet: 'prop_clock_night', x: 214, y: 50, z: 3, anim: 'loop', fps: 2, tick: true }, cd: { sheet: 'prop_cd', x: 322, y: 117, z: 6, frame: 0 } },
          lights: [{ x: 269, y: 74, r: 52, a: 0.2, k: 0.5, col: '#A8C2EE' }, { x: 327, y: 121, r: 22, a: 0.18, pulse: true, col: '#CFE2FF' }],
          beams: [{ x0: 244, x1: 294, x0b: 284, x1b: 346, y0: 50, y1: 150, a: 0.16, dust: 14 }],
        },
      },
      actors: {
        hero: { sheet: 'hero', stage: 'kit', x: 168, dir: 1, anim: 'sit_eat', z: 10 },
        mom: { sheet: 'mom', stage: 'kit', x: 250, dir: -1, anim: 'idle_warm', z: 9 },
      },
      beats: [
        { mark: '1.dinner', letterbox: true, cam: { x: 28, zoom: { lv: 1, at: { x: 208, y: 120 } } }, trans: { type: 'fade', out: false, ms: 900 }, music: { play: 'calm', fade: 2600 }, par: true },
        { wait: 500 },
        { actor: { id: 'mom', play: 'serve_dish', then: 'idle_warm' }, sfx: 'clink', wait: 350 },
        { say: { who: 'mom', text: T.momAsk, talk: 'talk', after: 'idle_warm' } },
        { emote: { who: 'hero', icon: 'dots', ms: 800 }, wait: 650 }, // 다듬기 v1: 대답 전 0.6초 머뭇
        { actor: { id: 'hero', play: 'sit_nod', then: 'sit_eat' }, emote: { who: 'hero', icon: 'sweat', ms: 700 }, wait: 200 },
        { say: { who: 'hero', text: T.heroAns, talk: 'sit_eat', after: 'sit_eat' } },
        { mark: '2.spoon', actor: { id: 'mom', play: 'nod' }, wait: 250 },
        { actor: { id: 'mom', walk: { to: 326, speed: 0.48, then: 'kitchen_busy', nowait: true } } },
        { cam: { zoom: { lv: 2, at: { x: 172, y: 124 } } }, actor: { id: 'hero', play: 'spoon_freeze' }, wait: 800 },
        { emote: { who: 'hero', icon: 'tangle', ms: 2200 }, sfx: 'clink', wait: 1100 },
        { actor: { id: 'hero', play: 'spoon_down', then: 'look_down' }, wait: 750 },
        { trans: { type: 'fade', out: true, ms: 1000 }, music: { stop: true } },
        { mark: '3.night', stage: 'bed', actor: { id: 'hero', stage: 'bed', x: 123, y: 140, face: 1, anim: 'bed_wide' }, cam: { x: 0, zoom: { lv: 1, at: { x: 150, y: 132 } } } },
        { trans: { type: 'fade', out: false, ms: 1000 }, wait: 900 },
        { emote: { who: 'hero', icon: 'dots', ms: 1100 }, wait: 750 },
        { mash: { label: T.toss, n: 5, at: { x: 128, y: 110 }, onHit: (i, S, api) => { const h = S.actors.hero; api.anim(h, 'bed_toss'); api.sfx('rustle'); } } },
        { hero: 'bed_wide', emote: { who: 'hero', icon: 'tangle', ms: 2600 }, say: { who: 'hero', think: true, text: T.bedThink1 } },
        { actor: { id: 'hero', play: 'bed_toss', then: 'bed_lie' }, sfx: 'rustle', wait: 550 },
        { emote: { who: 'hero', icon: 'sigh', ms: 900 }, say: { who: 'hero', think: true, text: T.bedThink2 } },
        { cam: { zoom: 0, pan: { to: 43, ms: 1200, ease: 'sine' } }, light: { i: 1, a: 0.42 }, wait: 250 },
        { prop: { id: 'cd', play: 'loop', fps: 5 }, sfx: 'sparkle', burst: { kind: 'spark', x: 327, y: 121, n: 5 }, wait: 850 },
        { mark: '4.getup', actor: { id: 'hero', play: 'bed_situp' }, sfx: 'rustle', wait: 300 },
        { actor: { id: 'hero', x: 172, y: null, anim: 'idle_home' }, cam: { follow: 'hero', lead: 24, k: 0.06 }, wait: 250 },
        { actor: { id: 'hero', walk: { to: 236, speed: 0.28, anim: 'tiptoe', then: 'idle_home' } } },
        { actor: { id: 'hero', anim: 'idle_home' }, sfx: 'creak_soft', emote: { who: 'hero', icon: 'sweat', ms: 700 }, wait: 450 },
        { actor: { id: 'hero', walk: { to: 292, speed: 0.3, anim: 'tiptoe', then: 'sit_chair' } } },
        { actor: { id: 'hero', anim: 'sit_chair' }, sfx: 'chair', wait: 450 },
        { trans: { type: 'fade', out: true, ms: 700 }, mark: 'end', end: true },
      ],
    };
  };

  // =========================================================================
  // 4. dir.computer_on — real.pro.5 몰래 컴퓨터 켜기 → cut.1
  //    체험: 길게 눌러 방문 쪽 살피기(다 살피면 복도 불이 꺼짐 = 다들 잠듦)
  // =========================================================================
  D.scenes['dir.computer_on'] = function (ctx) {
    const T = {
      t1: '(재민이 말도 맞고\n서윤이 말도 맞는데…)',
      t2: '(아까 내가 말을\n잘못 꺼낸 건가…)',
      oneRound: '한 판만 해 보고 자자.',
      peek: '길게 눌러 방문 쪽 살피기',
    };
    let camFrom = null;
    return {
      id: 'dir.computer_on', next: 'cut.1', start: 'room',
      stages: {
        room: {
          w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.32, bgColor: '#15182B', motes: { n: 12, col: '#9EB8E8', y0: 40, y1: 140 },
          layers: [{ img: 'bg_room_night_wall', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
          scale: { '방문(=54)': [94, 150, 54, 2], '책상(=23)': [127, 150, 23, 2] },
          camX: 64,
          props: {
            roomDoor: { sheet: 'prop_room_door', x: 48, y: 94, z: 3, frame: 0 },
            clock: { sheet: 'prop_clock_night', x: 116, y: 40, z: 3, anim: 'loop', fps: 2, tick: true },
            cdCase: { sheet: 'prop_cd_case', x: 254, y: 119, z: 7, frame: 0 },
            monitor: { sheet: 'prop_monitor', x: 272, y: 101, z: 6, frame: 0 },
            pcTower: { sheet: 'prop_pc_tower', x: 318, y: 101, z: 6, frame: 0 },
          },
          lights: [
            { x: 176, y: 72, r: 44, a: 0.16, k: 0.5, col: '#9EB8E8' },
            { x: 287, y: 112, r: 44, a: 0, on: 0, k: 0.4, col: '#7AD8F5', clip: [214, 28, 362, 125], refl: { y: 125, h: 4, a: 0.45 } },
            { x: 328, y: 124, r: 3, a: 0, on: 0, col: '#8BF2AA', dot: '#DCFFE6' },
          ],
          beams: [{ x0: 152, x1: 202, x0b: 190, x1b: 252, y0: 48, y1: 150, a: 0.14, dust: 14 }],
        },
      },
      actors: { hero: { sheet: 'hero', stage: 'room', x: 238, dir: 1, anim: 'sit_chair', z: 10 } },
      beats: [
        { mark: '1.door_check', letterbox: true, cam: { x: 64, zoom: { lv: 1, at: { x: 262, y: 118 } } }, trans: { type: 'fade', out: false, ms: 700 }, par: true },
        { wait: 600 },
        { cam: { zoom: 0 }, emote: { who: 'hero', icon: 'sweat', ms: 900 }, sfx: 'heart', wait: 450 }, // 다듬기 v1: 들킬까 봐 두근
        { hold: { label: T.peek, ms: 1500, decay: 0.008, at: { x: 120, y: 80 }, onProgress: (k, S, api) => {
          const h = S.actors.hero; if (camFrom == null) camFrom = S.cam.x;
          S.cam.x = camFrom * (1 - k); if (k > 0.05 && h.anim !== 'peek_back') { h.dir = 1; api.anim(h, 'peek_back'); } if (k < 0.02 && h.anim === 'peek_back') api.anim(h, 'sit_chair');
        } } },
        { prop: { id: 'roomDoor', frame: 1 }, sfx: 'tick', emote: { who: 'hero', icon: 'dots', ms: 1000 }, wait: 700 },
        { cam: { pan: { to: 64, ms: 850, ease: 'io' } }, actor: { id: 'hero', face: 1, anim: 'sit_chair' } },
        { emote: { who: 'hero', icon: 'sigh', ms: 750 }, sfx: 'sigh', wait: 350 },
        { mark: '2.think', cam: { zoom: { lv: 1, at: { x: 262, y: 116 } } }, emote: { who: 'hero', icon: 'tangle', ms: 2400 }, wait: 200 },
        { say: { who: 'hero', think: true, text: T.t1 } },
        { say: { who: 'hero', think: true, text: T.t2 } },
        { wait: 350 }, // 다듬기 v1: 속마음 뒤 숨 고르기
        { mark: '3.open_cd', actor: { id: 'hero', play: 'reach_desk', then: 'sit_chair' }, prop: { id: 'cdCase', frame: 1 }, sfx: 'case_open', wait: 300 },
        { burst: { kind: 'spark', x: 260, y: 121, n: 5 }, sfx: 'sparkle', wait: 350 },
        { say: { who: 'hero', mono: true, text: T.oneRound, cps: 15 } },
        { mark: '4.click', cam: { zoom: { lv: 2, at: { x: 290, y: 116 } } }, prop: { id: 'pcTower', frame: 1 }, sfx: 'tray_open', wait: 400 },
        { actor: { id: 'hero', play: 'insert_cd', then: 'sit_chair' }, prop: [{ id: 'cdCase', frame: 2 }, { id: 'pcTower', frame: 2 }], sfx: 'cd_click', cam: { shake: { amp: 1, ms: 140 } }, wait: 450 },
        { prop: { id: 'pcTower', frame: 3 }, light: { i: 2, on: 1, a: 0.45 }, sfx: 'pc_boot', wait: 650 },
        { mark: '5.glow', prop: { id: 'monitor', frame: 1 }, light: { i: 1, on: 1, flicker: 550, a: 0.5 }, sfx: 'crt_on', flash: 0.16, wait: 450 },
        { prop: { id: 'monitor', play: 'loop', fps: 4, range: [2, 4] }, light: { i: 1, on: 1, a: 0.42 }, music: { play: 'station', fade: 2200 }, actor: { id: 'hero', anim: 'sit_glow' }, emote: { who: 'hero', icon: 'sparkle', ms: 1600 }, wait: 650 },
        { cam: { zoom: { lv: 2, at: { x: 287, y: 112 } } }, wait: 750 },
        { trans: { type: 'iris', out: true, ms: 1050, x: 287, y: 112 }, mark: 'end', end: true },
      ],
    };
  };

  // 다듬기 v1: 살아 있는 배우(눈 깜빡임·멈춘 자세 숨쉬기 — director.js scene.life)
  ['dir.class_conflict', 'dir.walk_home', 'dir.shop_buy', 'dir.dinner_night', 'dir.computer_on'].forEach(id => { const f = D.scenes[id]; D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
  D.PROLOGUE = ['dir.class_conflict', 'dir.walk_home', 'dir.shop_enter', 'dir.shop_buy', 'dir.dinner_night', 'dir.computer_on'];
})();
