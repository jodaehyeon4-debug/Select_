/* 프롤로그 연출(어른판) — 확정 대본 script/neon/ch1_real_adult.md real.pro.1~5
 * 흐름: dir.a_meeting → dir.a_commute → dir.shop_enter(어른판: ctx.mode='adult') → dir.shop_buy(어른판) → dir.a_dinner → dir.a_laptop → cut.1
 * 인물 축척: 주인공 29세 36칸(코트·머플러), 송재민(입사 동기)·한서윤(선배) 36칸. 윤 팀장 메신저 = 화면 속 휴대폰 UI.
 * 원칙은 어린이판과 같음(대사는 플레이어가 넘김, 장면마다 체험 1개 이상, 대본 대사 그대로, 좌우 표기 금지). */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};

  // 1. 기획팀 회의실 — 체험: "어떻게 말할까?"(무엇을 골라도 입에서 나오는 말은 같음) + 연타로 수첩 글자 문지르기
  D.scenes['dir.a_meeting'] = function (ctx) {
    const T = {
      jm1: '미안, 현장 수정이 길어졌어.\n오늘 밤에 꼭 정리해 올게.',
      sy1: '내일 저 외근이거든요.\n오늘 안 잡으면 마감 밀려요.',
      h1: '우선 틀만 잡아 두고\n재민이 파트는 비워 둘까요?',
      jm2: '선배 말대로 다 정해 두고\n결국 나 빼려는 거잖아.',
      sy2: "'대충' 비워 두면 작년처럼 내일 다 꼬여요.", jm3: '됐어, 내 현장 얘기는 들을 생각도 없네.', // 스토리 보강 D-B(더할 2.5쪽)
      n1: '주인공이 검은 수첩에 "누구 말을 들었어야" 적는다.',
      n2: '곧 닳은 지우개로 글자를 꾹 눌러 문지른다.',
      ask: '어떻게 말할까?', o1: '재민이 편을 든다', o2: '서윤 선배 편을 든다', o3: '둘 다 맞춰 본다',
      rub: '연타해서 글자 문지르기',
    };
    return {
      id: 'dir.a_meeting', next: 'dir.a_commute', start: 'm', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { m: { w: 448, floor: 150, ambient: 'room', vignette: 0.2, bgColor: '#3E4A66', motes: { n: 12, col: '#E9E4DC', y0: 30, y1: 140 },
        layers: [{ img: 'bg_cls_sky', par: 0.15 }, { img: 'bg_meet_room', par: 1 }],
        scale: { '유리문(=54)': [96, 150, 54, 2], '회의 탁자(=25)': [125, 150, 25, 2] },
        props: { note: { sheet: 'prop_notebook', x: 214, y: 120, z: 7, frame: 0 } },
        lights: [{ x: 140, y: 70, r: 60, a: 0.22, col: '#F8B978' }],
        beams: [{ x0: 70, x1: 210, x0b: 130, x1b: 300, y0: 34, y1: 150, a: 0.16, dust: 18 }] } },
      actors: {
        jaemin: { sheet: 'jaemin_a', stage: 'm', x: 168, dir: 1, anim: 'idle', z: 10 },
        hero: { sheet: 'hero_a', stage: 'm', x: 222, dir: -1, anim: 'idle', z: 9 },
        seoyun: { sheet: 'seoyun_a', stage: 'm', x: 280, dir: -1, anim: 'idle', z: 10 },
      },
      beats: [
        { mark: '1.open', letterbox: true, cam: { x: 52, zoom: { lv: 1, at: { x: 224, y: 116 } } }, trans: { type: 'fade', out: false, ms: 900 }, par: true },
        { wait: 600 },
        { actor: { id: 'jaemin', anim: 'plead' }, say: { who: 'jaemin', text: T.jm1, talk: 'plead', after: 'idle' } },
        { actor: { id: 'hero', face: 1 }, emote: { who: 'seoyun', icon: 'cloud', ms: 1200 }, wait: 300 },
        { actor: { id: 'seoyun', anim: 'point' }, say: { who: 'seoyun', text: T.sy1, talk: 'point', after: 'idle' } },
        { wait: 300 }, { actor: { id: 'hero', face: -1 }, wait: 450 }, { actor: { id: 'hero', face: 1 }, wait: 350 }, // 다듬기 v1: 두 사람을 번갈아 봄(시선) — 반응 지연
        { mark: '2.choice', cam: { zoom: { lv: 2, at: 'hero' }, dark: 0.42, darkMs: 500, darkR: 0.6 }, sfx: 'heart', emote: { who: 'hero', icon: 'tangle', ms: 2600 }, hero: 'hesitate' },
        { choice: { id: 'a_say', prompt: T.ask, items: [{ label: T.o1, value: 'jaemin' }, { label: T.o2, value: 'seoyun' }, { label: T.o3, value: 'both' }] } },
        { hero: 'fidget', emote: { who: 'hero', icon: 'sweat', ms: 900 }, wait: 300 },
        { cam: { zoom: { lv: 2, at: { x: 224, y: 118 }, port: 1 }, dark: 0, darkMs: 300 }, say: { who: 'hero', text: T.h1, talk: 'talk', after: 'fidget' } }, // 다듬기 v1: 대답·반응은 2배 3인 구도
        { actor: { id: 'jaemin', anim: 'arms_cross' }, emote: { who: 'jaemin', icon: 'heartbreak', ms: 1400 }, say: { who: 'jaemin', text: T.jm2, talk: 'talk', after: 'sulk' } },
        { call: D.INS.show('hiliter', { k: 1, insAdult: true }), sfx: ['heart', 'glint'], wait: 850 }, { call: D.INS.hide() }, // 스토리 보강 D-B: 손끝이 탁상 일정표의 붉은 마감 칸을 꾹
        { actor: { id: 'seoyun', play: 'pack_papers', then: 'sulk' }, sfx: 'rustle', say: { who: 'seoyun', text: T.sy2, talk: 'talk', after: 'sulk' } },
        { actor: { id: 'jaemin', anim: 'sulk' }, sfx: ['clink', 'chair'], say: { who: 'jaemin', text: T.jm3, talk: 'talk', after: 'sulk' } }, // 파일철 고리를 헛열다 의자를 밀며
        { cam: { zoom: 0, x: 40 }, actor: [{ id: 'seoyun', walk: { to: 386, speed: 0.55, nowait: true } }] },
        { until: S => !S.actors.seoyun.walk },
        { actor: { id: 'seoyun', show: false }, sfx: 'thump', wait: 450 },
        { actor: { id: 'jaemin', walk: { to: 386, speed: 0.6 } } },
        { actor: { id: 'jaemin', show: false }, sfx: 'thump', wait: 600 },
        { actor: { id: 'hero', face: 1, anim: 'look_down' }, wait: 800 }, // 다듬기 v1: 빈 회의실 정적(닫힌 문 쪽을 본 채 고개 숙임)
        { mark: '3.note', music: { play: 'calm', fade: 2600 }, actor: { id: 'hero', face: 1, walk: { to: 206, speed: 0.4, then: 'sit_chair' } } },
        { sfx: 'chair', wait: 200 },
        { cam: { zoom: { lv: 2, at: { x: 212, y: 120 } } }, actor: { id: 'hero', anim: 'write' }, sfx: 'pencil', prop: { id: 'note', frame: 1 } },
        { say: { text: T.n1 } },
        { mash: { label: T.rub, n: 4, at: { actor: 'hero' }, onHit: (i, S, api) => { api.anim(S.actors.hero, 'erase'); api.sfx('erase'); api.burst('crumb', 218, 119, 4); S.props.note.frame = i >= 4 ? 3 : 2; } } },
        { say: { text: T.n2 }, actor: { id: 'hero', anim: 'sit_chair' } },
        { emote: { who: 'hero', icon: 'sigh', ms: 900 }, sfx: 'sigh', wait: 500 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // 2. 퇴근길 — 체험: 갈림목 "역으로 / 골목으로"(역을 골라도 머플러를 여미다 골목으로 꺾임)
  D.scenes['dir.a_commute'] = function (ctx) {
    const T = {
      n1: '구두 끝이 보도블록 틈에 걸릴 때마다 발이 멈춘다.',
      t1: '(재민이 말을 들으면…\n보고 일정이…)',
      t2: '(서윤 선배 말대로 하면\n재민이 자료가 빠지는데…)',
      n2: '머플러를 여미다 평소 안 가던 좁은 골목으로 꺾는다.',
      ask: '어느 길로 갈까?', o1: '역 쪽 큰길로', o2: '처음 보는 골목으로',
    };
    return {
      id: 'dir.a_commute', next: 'dir.shop_enter', start: 'st',
      stages: { st: { w: 640, floor: 150, ambient: 'wind', leaves: 0.012, birds: 2, vignette: 0.28, bgColor: '#37284E',
        layers: [{ img: 'bg_ex_sky', par: 0.12 }, { img: 'bg_st_far', par: 0.45 }, { img: 'bg_st_main', par: 1 }, { img: 'bg_ex_fg', par: 1.3, front: true }],
        props: { sign: { sheet: 'prop_sign', x: 535, y: 86, z: 3, anim: 'loop', fps: 3 } },
        lights: [{ x: 528, y: 46, r: 34, a: 0.42, pulse: true, dot: '#FFF5E0' }] } },
      actors: { hero: { sheet: 'hero_a', stage: 'st', x: 18, dir: 1, anim: 'walk_sad', z: 10 } },
      beats: [
        { mark: '1.walk', letterbox: true, cam: { x: 0, follow: 'hero', lead: 26, k: 0.06, zoom: { lv: 1, at: 'hero' } }, trans: { type: 'fade', out: false, ms: 900 }, music: { play: 'calm', fade: 2200 }, par: true },
        { actor: { id: 'hero', walk: { to: 160, speed: 0.38, anim: 'walk_sad' } } },
        { actor: { id: 'hero', play: 'stumble', then: 'look_down' }, sfx: 'scuff', emote: { who: 'hero', icon: 'sweat', ms: 800 } },
        { say: { text: T.n1 } },
        { actor: { id: 'hero', walk: { to: 290, speed: 0.36, anim: 'walk_sad', nowait: true } } },
        { say: { who: 'hero', think: true, text: T.t1 }, emote: { who: 'hero', icon: 'cloud', ms: 1500 } },
        { actor: { id: 'hero', walk: { to: 420, speed: 0.36, anim: 'walk_sad', nowait: true } } },
        { say: { who: 'hero', think: true, text: T.t2 }, emote: { who: 'hero', icon: 'tangle', ms: 2400 } },
        { until: S => !S.actors.hero.walk },
        { mark: '2.fork', cam: { follow: null, zoom: 0, pan: { to: 299, ms: 1400, ease: 'sine' } }, gust: 0.6, par: true },
        { actor: { id: 'hero', walk: { to: 518, speed: 0.4, anim: 'walk_sad' } } },
        { hero: 'look_up', emote: { who: 'hero', icon: 'question', ms: 1200 }, wait: 400 },
        { choice: { id: 'a_road', prompt: T.ask, items: [{ label: T.o1, value: 'main' }, { label: T.o2, value: 'alley' }] } },
        { branch: 'a_road', cases: { main: [{ actor: { id: 'hero', walk: { to: 538, speed: 0.4 } } }, { sfx: 'wind', gust: 1, leaves: 0.2, cam: { shake: { amp: 1, ms: 300 } }, hero: 'stop', emote: { who: 'hero', icon: 'exclaim', ms: 800 }, wait: 600 }, { leaves: 0.012 }] } },
        { actor: { id: 'hero', anim: 'fix_muffler' }, sfx: 'rustle', say: { text: T.n2 } },
        { actor: { id: 'hero', play: 'turn_away' } },
        { actor: { id: 'hero', walk: { to: 566, speed: 0.34, anim: 'walk_sad' } }, trans: { type: 'fade', out: true, ms: 1100 } },
        { mark: 'end', end: true },
      ],
    };
  };

  // 4. 자취방 주방(윤 팀장 메시지 — 휴대폰 UI) + 침대 뒤척임 — 체험: 연타해서 답장 쓰기 / 연타해서 뒤척이기
  D.scenes['dir.a_dinner'] = function (ctx) {
    const T = {
      m1: '오늘 제안서 회의 별일 없었죠?', m2: '내일 아침 회의 전에 초안부터 같이 봅시다.',
      n1: '주인공이 숟가락을 내려놓고 짧게 답장을 보낸다.', me: '네, 별일 없었습니다.',
      n3: '눈을 감을 때마다 재민과 서윤의 굳은 얼굴이 스친다.', n4: '결국 이불을 걷고 일어나 책상 앞 의자에 앉는다.',
      type: '연타해서 답장 쓰기', toss: '연타해서 뒤척이기',
    };
    const roomStage = () => ({ w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.32, bgColor: '#171B30', motes: { n: 10, col: '#9EB8E8', y0: 36, y1: 142 }, // 다듬기 v1: 밤 공기
      layers: [{ img: 'bg_studio_room', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
      props: { laptop: { sheet: 'prop_laptop', x: 284, y: 106, z: 7, frame: 0 }, cdCase: { sheet: 'prop_cd_case', x: 316, y: 117, z: 7, frame: 0 } },
      lights: [{ x: 196, y: 72, r: 46, a: 0.18, col: '#A8C2EE' }], beams: [{ x0: 172, x1: 222, x0b: 210, x1b: 272, y0: 46, y1: 150, a: 0.15, dust: 12 }] });
    D.STUDIO_ROOM = roomStage;
    return {
      id: 'dir.a_dinner', next: 'dir.a_laptop', start: 'k',
      stages: {
        k: { w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.2, bgColor: '#2E2334', layers: [{ img: 'bg_studio_kitchen', par: 1 }],
          scale: { '1인 식탁(=25)': [125, 150, 25, 2] },
          props: { steam: { sheet: 'prop_steam', x: 191, y: 106, z: 11, anim: 'loop', fps: 3 } },
          lights: [{ x: 204, y: 92, r: 54, a: 0.28, k: 0.6, col: '#FFE1A8' }], bulbs: [{ x: 204, y: 8, len: 36, per: 2800, base: 0.4 }] },
        r: roomStage(),
      },
      actors: { hero: { sheet: 'hero_ah', stage: 'k', x: 166, dir: 1, anim: 'sit_eat', z: 10 } },
      beats: [
        { mark: '1.phone', letterbox: true, cam: { x: 20, zoom: { lv: 1, at: { x: 196, y: 120 } } }, trans: { type: 'fade', out: false, ms: 900 }, music: { play: 'calm', fade: 2600 }, par: true },
        { wait: 900 },
        { sfx: 'blip', hero: 'sit_phone', emote: { who: 'hero', icon: 'exclaim', ms: 700 }, phone: true },
        { say: { phone: true, name: '윤 팀장(메시지)', text: T.m1 } },
        { say: { phone: true, name: '윤 팀장(메시지)', text: T.m2 } },
        { actor: { id: 'hero', play: 'spoon_down', then: 'sit_type' }, say: { text: T.n1 } },
        { mash: { label: T.type, n: 4, at: { actor: 'hero' }, onHit: (i, S, api) => { api.sfx('blip', { f: 800 + i * 60 }); api.anim(S.actors.hero, 'sit_type'); } } },
        { say: { phone: true, me: true, name: '나', text: T.me } },
        { phone: false, hero: 'sit_phone', emote: { who: 'hero', icon: 'sigh', ms: 900 }, sfx: 'sigh', wait: 900 }, // 다듬기 v1: 답장 뒤 정적
        { trans: { type: 'fade', out: true, ms: 900 }, music: { stop: true } },
        { mark: '2.bed', stage: 'r', actor: { id: 'hero', stage: 'r', sheet: 'hero_a_bed', x: 101, y: 140, anim: 'bed_wide' }, cam: { x: 0, zoom: { lv: 1, at: { x: 120, y: 130 } } } },
        { trans: { type: 'fade', out: false, ms: 900 } },
        { mash: { label: T.toss, n: 4, at: { x: 100, y: 108 }, onHit: (i, S, api) => { api.anim(S.actors.hero, 'bed_toss'); api.sfx('rustle'); } } },
        { hero: 'bed_wide', emote: { who: 'hero', icon: 'cloud', ms: 1500 }, say: { text: T.n3 } },
        { actor: { id: 'hero', play: 'bed_situp' }, sfx: 'rustle', say: { text: T.n4 } },
        { actor: { id: 'hero', sheet: 'hero_ah', y: null, x: 150, anim: 'idle' }, cam: { zoom: 0 } },
        { actor: { id: 'hero', walk: { to: 270, speed: 0.36, then: 'sit_chair' } } },
        { actor: { id: 'hero', anim: 'sit_chair' }, wait: 400 },
        { trans: { type: 'fade', out: true, ms: 700 }, mark: 'end', end: true },
      ],
    };
  };

  // 5. 노트북 — 체험: 길게 눌러 노트북 화면 열기
  D.scenes['dir.a_laptop'] = function (ctx) {
    const T = {
      t1: '재민이 말도 맞고,\n서윤 선배 말도 맞는데…', t2: '아까 내가 말을 잘못 꺼냈나…',
      n1: '책상 위 낡은 CD 케이스를 딸깍 연다.', h2: '내일 출근인데…\n한 판만 해 보고 자자.',
      n2: 'CD를 노트북 디스크 트레이에 딸깍 밀어 넣는다.', n3: '어두운 방 안으로 화면이 푸르스름하게 켜진다.',
      open: '길게 눌러 노트북 열기',
    };
    const st = (D.STUDIO_ROOM || (() => null))() || { w: 384, floor: 150, layers: [{ img: 'bg_studio_room', par: 1 }], props: { laptop: { sheet: 'prop_laptop', x: 284, y: 106, z: 7, frame: 0 }, cdCase: { sheet: 'prop_cd_case', x: 316, y: 117, z: 7, frame: 0 } }, lights: [] };
    st.lights = (st.lights || []).concat([{ x: 298, y: 112, r: 44, a: 0, k: 0.4, col: '#7AD8F5' }]);
    return {
      id: 'dir.a_laptop', next: 'cut.1', start: 'r',
      stages: { r: st },
      actors: { hero: { sheet: 'hero_ah', stage: 'r', x: 270, dir: 1, anim: 'sit_chair', z: 10 } },
      beats: [
        { mark: '1.think', letterbox: true, cam: { x: 100, zoom: { lv: 1, at: { x: 286, y: 114 } } }, trans: { type: 'fade', out: false, ms: 800 }, par: true },
        { wait: 600 },
        { emote: { who: 'hero', icon: 'tangle', ms: 2400 }, say: { who: 'hero', mono: true, text: T.t1 } },
        { say: { who: 'hero', mono: true, text: T.t2 } },
        { mark: '2.open', hold: { label: T.open, ms: 1200, decay: 0.01, at: { x: 296, y: 96 }, onProgress: (k, S) => { const l = S.props.laptop; l.anim = null; l.frame = k < 0.35 ? 0 : k < 0.8 ? 1 : 2; } } },
        { sfx: 'case_open', prop: { id: 'cdCase', frame: 1 }, actor: { id: 'hero', play: 'reach_desk', then: 'sit_chair' }, say: { text: T.n1 } },
        { burst: { kind: 'spark', x: 322, y: 119, n: 4 }, sfx: 'sparkle', say: { who: 'hero', mono: true, text: T.h2, cps: 14 } },
        { mark: '3.cd', cam: { zoom: { lv: 2, at: { x: 300, y: 114 } } }, prop: { id: 'laptop', frame: 3 }, sfx: 'tray_open', wait: 300 },
        { actor: { id: 'hero', play: 'insert_cd', then: 'sit_chair' }, prop: { id: 'cdCase', frame: 2 }, sfx: 'cd_click', cam: { shake: { amp: 1, ms: 140 } }, say: { text: T.n2 } },
        { prop: { id: 'laptop', play: 'loop', fps: 4, range: [4, 6] }, light: { i: 1, a: 0.45, flicker: 500 }, sfx: 'crt_on', flash: 0.14, actor: { id: 'hero', anim: 'sit_glow' }, say: { text: T.n3 } },
        { music: { play: 'station', fade: 2000 }, cam: { zoom: { lv: 2, at: { x: 298, y: 110 } } }, wait: 600 },
        { trans: { type: 'iris', out: true, ms: 1000, x: 298, y: 110 }, mark: 'end', end: true },
      ],
    };
  };

  // 다듬기 v1: 살아 있는 배우(눈 깜빡임·숨쉬기)
  ['dir.a_meeting', 'dir.a_commute', 'dir.a_dinner', 'dir.a_laptop'].forEach(id => { const f = D.scenes[id]; D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
  D.PROLOGUE_ADULT = ['dir.a_meeting', 'dir.a_commute', 'dir.shop_enter', 'dir.shop_buy', 'dir.a_dinner', 'dir.a_laptop'];
})();
