/* 어른판 1장 시작 · 1→2 · 2→3 — 확정 대본 script/neon/ch1_real_adult.md(ch1.open.v5 · real.b12.*) · ch2_adult_v2.md(real.b23.*)
 * 장면 이름은 어린이판과 같고 '@adult' 를 붙여 둠 → Director.play('dir.ch1_open', {mode:'adult'}) 이면 엔진이 자동으로 어른판을 고름.
 * 자취방(노트북) · 회사 탕비실(bg_pantry, 새 그림) · 회의실(bg_meet_room) · 퇴근길(bg_st). 윤 팀장(새 인물, 36칸). 대사는 글자 그대로(속마음 줄은 생각 풍선, '(속)' 표시는 풍선 모양이 대신함).
 * 체험: (1장) 길게 눌러 회중시계 들여다보기 / (b12.end) 길게 눌러 노트북 덮기 / (morning) 길게 눌러 가만히 서 있기 / (회의실) 펜을 들까?(어느 쪽이든 재민이 오해) /
 *       (night) 길게 눌러 노트북 켜기 / (b23.end) 길게 눌러 손바닥 펴 보기 / (b23 회의실) 길게 눌러 접힌 수정안 끝 펴기 / (b23 night) 길게 눌러 동전 내려놓기 */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  const ST = () => D.ST;
  D.ADULT_CH = ['dir.ch1_open', 'dir.b12_end', 'dir.b12_morning', 'dir.b12_school', 'dir.b12_night', 'dir.b23_end', 'dir.b23_school', 'dir.b23_night'];
  const studio = (on) => ({ w: 384, floor: 150, ambient: 'night', wood: true, vignette: 0.32, bgColor: '#171B30', motes: { n: 10, col: '#9EB8E8', y0: 36, y1: 142 }, // 다듬기 v1: 밤 공기
    layers: [{ img: 'bg_studio_room', par: 1 }, { img: 'bg_room_night_fg', par: 1.2, front: true }],
    props: { laptop: { sheet: 'prop_laptop', x: 284, y: 106, z: 7, frame: on ? 4 : 0, anim: on ? 'loop' : null, fps: 4, range: on ? [4, 6] : null }, coin: { sheet: 'prop_coin', x: 318, y: 120, z: 8, show: false }, notebook: { sheet: 'prop_notebook', x: 262, y: 122, z: 8, frame: 3, show: false } },
    lights: [{ x: 196, y: 72, r: 46, a: 0.18, col: '#A8C2EE' }, { x: 298, y: 112, r: 44, a: on ? 0.42 : 0, k: 0.4, col: '#7AD8F5' }],
    beams: [{ x0: 172, x1: 222, x0b: 210, x1b: 272, y0: 46, y1: 150, a: 0.15, dust: 12 }] });
  const meet = () => ({ w: 448, floor: 150, ambient: 'room', vignette: 0.18, bgColor: '#3E4A66', motes: { n: 12, col: '#E9E4DC', y0: 30, y1: 140 },
    layers: [{ img: 'bg_cls_sky_day', par: 0.15 }, { img: 'bg_meet_room', par: 1 }], // 검수: 화·수요일 오후(낮 하늘)
    props: { papers: { sheet: 'prop_drawing', x: 210, y: 120, z: 7, frame: 0 }, note: { sheet: 'prop_note', x: 236, y: 121, z: 8 }, plate: { sheet: 'prop_btnplate', x: 214, y: 70, z: 15, show: false, alpha: 0.6 }, barrier: { sheet: 'prop_barrier', x: 180, y: 70, z: 15, show: false, alpha: 0.5 } },
    lights: [{ x: 160, y: 70, r: 50, a: 0.2, col: '#FFF0C8' }], beams: [{ x0: 136, x1: 196, x0b: 180, x1b: 250, y0: 30, y1: 150, a: 0.16, dust: 12 }] });

  // ── ch1.open.v5 (어른판 1장 시작) ──
  D.scenes['dir.ch1_open@adult'] = function (ctx) {
    const T = { h1: '어…? 내가 여기 들어온 거야?', no1: '왔네. 바람 차니까 어서 올라타.', h2: '어, 사장님…? 아까 그 가게에서…',
      no2: '가게라니, 난 여기 관리소장이야.', no3: '브레이크는 고장 났어. 대신 저 레버만 먹혀.', no4: '종점까지 가면 저 회중시계 태엽 돌려 줄게.', h3: '…정말로 되감을 수 있어요?', watch: '길게 눌러 회중시계 들여다보기' };
    return {
      id: 'dir.ch1_open@adult', next: 'game:ch1', start: 'ms',
      stages: { ms: Object.assign(ST().ms(), { camX: 120 }) },
      actors: { hero: { sheet: 'hero_a_hat', stage: 'ms', x: 214, y: 138, dir: 1, anim: 'look_down', z: 10 }, no: { sheet: 'no', stage: 'ms', x: 150, y: 138, dir: 1, anim: 'idle', z: 9 } },
      beats: [
        { mark: '1.hands', letterbox: true, devFrame: 1, cam: { x: 120, zoom: { lv: 1, at: { x: 214, y: 120 } } }, trans: { type: 'fade', out: false, ms: 700 } },
        { emote: { who: 'hero', icon: 'question', ms: 1400 }, wait: 700 },
        { actor: { id: 'hero', play: 'surprise', then: 'idle' }, emote: { who: 'hero', icon: 'exclaim', ms: 1000 }, say: { who: 'hero', text: T.h1 } },
        { actor: [{ id: 'hero', face: -1 }, { id: 'no', anim: 'wave' }], sfx: 'hmm', say: { who: 'no', text: T.no1, talk: 'talk', after: 'idle' } },
        { actor: { id: 'hero', walk: { to: 194, speed: 0.4, then: 'talk' } }, emote: { who: 'hero', icon: 'dots', ms: 1000 } },
        { cam: { zoom: { lv: 2, at: { x: 174, y: 114 }, port: 1 } }, wait: 200 }, // 다듬기 v1: 대화는 2배 2인 구도
        { say: { who: 'hero', text: T.h2, talk: 'talk', after: 'idle' } },
        { mark: '2.lever', actor: { id: 'no', anim: 'point' }, cam: { zoom: { lv: 1, at: { x: 230, y: 118 } }, pan: { to: 160, ms: 900 } }, prop: { id: 'lever', frame: 1 }, sfx: 'clack' },
        { prop: { id: 'lever', frame: 0 }, say: { who: 'no', text: T.no2, talk: 'talk', after: 'idle' } },
        { say: { who: 'no', text: T.no3, talk: 'point', after: 'idle' } },
        { actor: [{ id: 'hero', face: 1, walk: { to: 262, speed: 0.5 } }, { id: 'no', anim: 'idle' }] },
        { actor: { id: 'hero', y: 127, anim: 'hold_watch' }, sfx: ['thump', 'tick'], cam: { shake: { amp: 1, ms: 150 } } },
        { hold: { label: T.watch, ms: 1300, decay: 0.01, at: { x: 284, y: 100 }, onProgress: (k, S) => { S.props.watch.show = k > 0.15; S.cam.dark = 0.5 * k; S.cam.darkR = 0.4; } } },
        { sfx: ['tick', 'glint'], say: { who: 'no', text: T.no4 } },
        { prop: { id: 'watch', show: false }, cam: { dark: 0, darkMs: 400 }, actor: { id: 'hero', anim: 'look_up' }, say: { who: 'hero', text: T.h3 } },
        { prop: { id: 'car', play: 'loop', fps: 3 }, sfx: 'rumble', call: (S, api) => { const car = S.props.car, lev = S.props.lever, h = S.actors.hero; const x0 = car.x, l0 = lev.x, h0 = h.x; return api.tween(2000, k => { const d = Math.round(60 * k * k); car.x = x0 + d; lev.x = l0 + d; h.x = h0 + d; }); } },
        { trans: { type: 'fade', out: true, ms: 800 }, mark: 'end', end: true },
      ],
    };
  };

  // ── real.b12.end (새벽 두 시 메신저 알림) ──
  D.scenes['dir.b12_end@adult'] = function (ctx) {
    const T = { m1: '아직 안 자고 온라인이네요.', m2: '수정 건은 내일 아침에 볼 테니 얼른 자요.', n1: '주인공이 노트북을 끄고 침대 이불을 머리까지 덮는다.', n2: '눈을 감아도 쇠 레버와 대합실 컵 이야기가 맴돈다.', close: '길게 눌러 노트북 덮기' };
    const r = studio(true);
    return {
      id: 'dir.b12_end@adult', next: 'dir.b12_morning', start: 'r',
      stages: { r, bed: { w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.36, bgColor: '#171B30', layers: [{ img: 'bg_studio_room', par: 1 }], lights: [{ x: 196, y: 72, r: 46, a: 0.14, col: '#A8C2EE' }] } },
      actors: { hero: { sheet: 'hero_ah', stage: 'r', x: 270, dir: 1, anim: 'sit_glow', z: 10 } },
      beats: [
        { mark: '1.ping', letterbox: true, devFrame: 1, cam: { x: 100, zoom: { lv: 2, at: { x: 298, y: 110 } } }, trans: { type: 'fade', out: false, ms: 500 } },
        { devFrame: { to: 0, ms: 700 }, cam: { zoom: { lv: 1, at: { x: 286, y: 114 } } }, sfx: 'whoosh', wait: 500 },
        { sfx: 'blip', actor: { id: 'hero', anim: 'sit_phone' }, emote: { who: 'hero', icon: 'exclaim', ms: 700 }, cam: { shake: { amp: 1, ms: 160 } }, phone: true },
        { hold: { label: T.close, ms: 1000, decay: 0.01, at: { x: 298, y: 100 }, onProgress: (k, S) => { const l = S.props.laptop; l.anim = null; l.frame = k < 0.5 ? 2 : k < 0.9 ? 1 : 0; S.stage.lights[1].a = 0.42 * (1 - k); } } },
        { sfx: 'thump', say: { phone: true, name: '윤 팀장(메시지)', text: T.m1 } },
        { say: { phone: true, name: '윤 팀장(메시지)', text: T.m2 } },
        { phone: false, say: { text: T.n1 } },
        { trans: { type: 'fade', out: true, ms: 600 } },
        { stage: 'bed', actor: { id: 'hero', stage: 'bed', sheet: 'hero_a_bed', x: 100, y: 141, face: 1, anim: 'bed_lie' }, cam: { x: 0, zoom: { lv: 1, at: { x: 110, y: 132 } } }, sfx: 'rustle' },
        { trans: { type: 'fade', out: false, ms: 700 } },
        { actor: { id: 'hero', play: 'bed_toss', then: 'bed_wide' }, emote: { who: 'hero', icon: 'cloud', ms: 1600 }, say: { text: T.n2 } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ── real.b12.morning.A/B/C (화요일 아침 탕비실 — 대합실 w1-1 의 정반대) ──
  D.scenes['dir.b12_morning@adult'] = function (ctx) {
    const nick = nickOf(ctx); const v = (ctx && ctx.vars && ctx.vars['w1-1']) || 'A';
    const V = {
      A: { prop: 'jar', n1: '쨍그랑. 찬장 위 손님용 원두 유리병 하나가 깨진다.', h1: '아… 한 스푼만 덜려던 건데…', y1: nick + ' 씨, 가만히 있어요. 유리 조심하고요.', h2: '팀장님, 죄송합니다. 병 하나 깨진 거라 금방 치울게요.',
        y2: '하나 깬 게 문제가 아니잖아요.', y3: '손님용 비품에 말도 없이 손대시면 어떡해요.', n2: '윤 팀장이 쓰레받기를 들고 싱크대 쪽으로 돌아선다.', t1: '분명 많이 깬 쪽이라 골랐는데… 정반대잖아…', yAct: 'sweep', heroX: 262, sfx: 'clink' },
      B: { prop: 'cups', n1: '와장창. 회의 준비를 도우려던 쟁반이 바닥에 떨어진다.', h1: '죄송합니다, 팀장님. 먼저 챙겨 두려고 했는데…', n1b: '윤 팀장이 걸레를 들고 와 젖은 바닥을 살펴본다.', y1: '괜찮아요? 뜨거운 물은 안 튀었어요?',
        y2: '도우려는 마음은 알겠는데, 조심 좀 하셔야죠.', y3: '회의 직전에 잔을 이렇게 다 깨 버리면 어떡해요.', n2: '주인공이 마른 행주를 쥔 채 문 앞에 멈춰 선다.', t1: '분명 몰래 한 쪽이 잘못이라 골랐는데… 전혀 다르잖아…', yAct: 'wipe', heroX: 160, sfx: 'clatter' },
      C: { prop: 'cloth', n1: '물컵이 살짝 기울며 식탁보와 출력물 끝이 젖는다.', h1: '아, 죄송합니다. 금방 닦을게요, 잠깐 손이 미끄러져서…', n1b: '윤 팀장이 휴지를 몇 장 뽑아 식탁보 위에 얹는다.', y1: '다친 데 없죠? 종이는 다시 뽑아야겠네.',
        y2: '새벽에도 안 자더니 아침부터 또 이러네요.', y3: '실수든 일부러든 조심을 안 하는 건 마찬가지잖아요.', n2: '윤 팀장이 젖은 종이를 들고 탕비실 밖으로 나간다.', t1: '어젯밤엔 둘이 똑같다 했는데… 왜 한꺼번에 엮이는 건지…', yAct: 'tissue', heroX: 160, sfx: 'pop' },
    }[v];
    const hold = v === 'C' ? '길게 눌러 젖은 출력물 모서리 누르기' : '길게 눌러 가만히 서 있기';
    return {
      id: 'dir.b12_morning@adult', next: 'dir.cut2', start: 'p', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { p: { w: 384, floor: 150, ambient: 'room', vignette: 0.08, bgColor: '#9AA6B8', layers: [{ img: 'bg_pantry', par: 1 }],
        props: { jar: { sheet: 'prop_jar_broken', x: 286, y: 143, z: 11, show: false }, cups: { sheet: 'prop_cups_broken', x: 186, y: 141, z: 11, show: false }, cloth: { sheet: 'prop_tablecloth', x: 174, y: 126, z: 11, show: false } },
        lights: [{ x: 90, y: 56, r: 50, a: 0.28, col: '#FFF6E5' }], beams: [{ x0: 60, x1: 120, x0b: 110, x1b: 190, y0: 78, y1: 150, a: 0.2, dust: 16 }] } },
      actors: { hero: { sheet: 'hero_a', stage: 'p', x: V.heroX, dir: 1, anim: 'idle', z: 10 }, yoon: { sheet: 'yoon', stage: 'p', x: 400, dir: -1, anim: 'walk', z: 9 } },
      beats: [
        { mark: '1.break', letterbox: true, caption: '[화요일 아침 · 회사 탕비실]', cam: { x: 0, zoom: { lv: 1, at: { x: V.heroX + 20, y: 120 } } }, trans: { type: 'fade', out: false, ms: 700 } },
        { sfx: V.sfx, prop: { id: V.prop, show: true, frame: 0 }, cam: { shake: { amp: 2, ms: 300 } }, actor: { id: 'hero', play: 'surprise', then: 'stand' }, emote: { who: 'hero', icon: 'exclaim', ms: 900 }, say: { text: V.n1 } },
        { say: { who: 'hero', text: V.h1 } },
        { actor: { id: 'yoon', walk: { to: V.heroX + 46, anim: v === 'A' ? 'walk_broom' : 'walk', speed: 0.7, then: 'stand' } }, say: V.n1b ? { text: V.n1b } : undefined },
        { cam: { zoom: { lv: 2, at: { x: V.heroX + 23, y: 118 }, port: 1 } }, wait: 200 }, // 다듬기 v1: 팀장과 마주 선 2배 2인 구도
        { actor: { id: 'yoon', anim: 'talk' }, say: { who: 'yoon', text: V.y1, talk: 'talk', after: 'stand' } },
        V.h2 ? { actor: { id: 'hero', anim: 'bow' }, say: { who: 'hero', text: V.h2 } } : { wait: 200 },
        { mark: '2.stand', actor: [{ id: 'yoon', anim: V.yAct }, { id: 'hero', anim: 'fidget' }], emote: { who: 'hero', icon: 'sweat', ms: 900 } },
        { hold: { label: hold, ms: 1500, decay: 0.006, at: { actor: 'hero' } } },
        { call: D.INS.show('patch', { k: 1, insSleeve: '#5E6E9A' }), sfx: 'glint', wait: 850 }, { call: D.INS.hide(), emote: { who: 'yoon', icon: 'sweat', ms: 800 }, sfx: 'rustle', wait: 420 }, // 스토리 보강 D-B: 손목 파스가 당겨 멈칫 · 빨간 펜 보고서를 급히 뒤로
        { actor: { id: 'yoon', anim: 'scold' }, say: { who: 'yoon', text: V.y2, talk: 'scold', after: 'scold' } },
        { say: { who: 'yoon', text: V.y3, talk: 'scold', after: 'stand' } },
        { actor: { id: 'yoon', face: 1 }, sfx: 'heart', wait: 600 }, { actor: { id: 'yoon', face: -1 }, wait: 150 }, // 말한 직후 시선을 피함
        { actor: { id: 'yoon', face: 1, walk: { to: v === 'C' ? 420 : 330, anim: v === 'C' ? 'walk_papers' : 'walk', speed: 0.6, nowait: true } }, say: { text: V.n2 } },
        { cam: { zoom: { lv: 2, at: 'hero' } }, actor: { id: 'hero', anim: 'look_down' }, emote: { who: 'hero', icon: 'tangle', ms: 2400 }, say: { who: 'hero', think: true, text: V.t1 } },
        { trans: { type: 'fade', out: true, ms: 800 }, mark: 'end', end: true },
      ].filter(b => !(b.say === undefined && Object.keys(b).length === 1 && 'say' in b)),
    };
  };

  // ── real.b12.school (화요일 오후 기획팀 회의실 · 갈등 1단계) ──
  D.scenes['dir.b12_school@adult'] = function (ctx) {
    const T = { sy1: '분량이 너무 넘쳐요. 뒷부분 좀 줄여서 맞추죠.', jm1: '그걸 줄이자고요? 제가 밤새 현장 확인해서 넣은 건데…', n1: '두 사람의 시선이 나란히 주인공 쪽으로 향한다.', n2: '주인공이 입술만 달싹이다가 소매 끝을 쥔다.',
      jm2: '야, 넌 아무 말도 안 할 거야?', jm3: '너 또 서윤 선배 눈치만 보고 있지.', n3: '송재민이 자료를 챙겨 회의실 밖으로 걸어 나간다.', n4: '한서윤도 말없이 노트북을 덮고 자리에서 일어난다.',
      ask: '펜을 들까?', o1: '펜을 든다', o2: '들지 않는다' };
    return {
      id: 'dir.b12_school@adult', next: 'dir.b12_night', start: 'm', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { m: meet() },
      actors: { jaemin: { sheet: 'jaemin_a', stage: 'm', x: 186, dir: 1, anim: 'idle', z: 10 }, hero: { sheet: 'hero_a', stage: 'm', x: 226, dir: -1, anim: 'stand', z: 9 }, seoyun: { sheet: 'seoyun_a', stage: 'm', x: 266, dir: -1, anim: 'idle', z: 10 } },
      beats: [
        { mark: '1.size', letterbox: true, caption: '[화요일 오후 · 기획팀 회의실]', cam: { x: 50, zoom: { lv: 1, at: { x: 226, y: 118 } } }, trans: { type: 'fade', out: false, ms: 800 }, prop: { id: 'note', show: false } },
        { actor: { id: 'seoyun', anim: 'point' }, cam: { zoom: { lv: 2, at: { x: 226, y: 122 } } }, say: { who: 'seoyun', text: T.sy1, talk: 'point', after: 'idle' } }, // 검수: 정수 줌 뒤 대화는 2배
        { call: D.INS.show('band', { k: 1, insSleeve: '#3E4A72' }), sfx: 'glint', wait: 850 }, { call: D.INS.hide() }, // 스토리 보강 D-B: 검지 반창고 손으로 표 끝(03:40 최종 확인)을 확 덮음
        { actor: { id: 'jaemin', anim: 'arms_cross' }, emote: { who: 'jaemin', icon: 'exclaim', ms: 900 }, say: { who: 'jaemin', text: T.jm1, talk: 'talk', after: 'arms_cross' } },
        { mark: '2.look', emote: [{ who: 'jaemin', icon: 'question', ms: 1000 }, { who: 'seoyun', icon: 'question', ms: 1000 }], cam: { zoom: { lv: 2, at: 'hero' } }, say: { text: T.n1 } },
        { actor: { id: 'hero', anim: 'fidget' }, emote: { who: 'hero', icon: 'sweat', ms: 1000 }, say: { text: T.n2 } },
        { choice: { id: 'b12a_pen', prompt: T.ask, items: [{ label: T.o1, value: 'take' }, { label: T.o2, value: 'leave' }] } },
        { branch: 'b12a_pen', cases: { take: [{ actor: { id: 'hero', play: 'reach', then: 'fidget' }, sfx: 'pencil', wait: 300 }], leave: [{ actor: { id: 'hero', anim: 'look_down' }, wait: 500 }] } },
        { cam: { zoom: { lv: 1, at: { x: 210, y: 118 } } }, actor: { id: 'jaemin', anim: 'sulk' }, say: { who: 'jaemin', text: T.jm2, talk: 'talk', after: 'sulk' } },
        { say: { who: 'jaemin', text: T.jm3, talk: 'talk', after: 'sulk' } },
        { actor: { id: 'jaemin', face: -1, walk: { to: -20, speed: 0.7, nowait: true } }, sfx: 'rustle', say: { text: T.n3 } },
        { actor: { id: 'seoyun', play: 'pack_papers', then: 'sulk' }, sfx: 'thump', say: { text: T.n4 } },
        { actor: { id: 'seoyun', face: 1, walk: { to: 470, speed: 0.6, nowait: true } }, wait: 1400 },
        { emote: { who: 'hero', icon: 'cloud', ms: 2000 }, wait: 900 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ── real.b12.night (퇴근길 → 자취방, 검은 수첩 한 줄 → 노트북) ──
  D.scenes['dir.b12_night@adult'] = function (ctx) {
    const T = { n1: '가로등 아래 보도블록을 밟는 발걸음이 한 박자씩 느리다.', t1: '말을 꺼내도 어긋나고, 가만있어도 어긋나고…', n2: '수첩에 적는다. "어젯밤엔 맞았는데 왜 다 반대야?"', n3: '푸른 불빛이 켜지며 다음 역 선로가 천천히 열린다.', on: '길게 눌러 노트북 켜기' };
    return {
      id: 'dir.b12_night@adult', next: 'game:ch2', start: 'st',
      stages: { st: Object.assign(ST().st(), { vignette: 0.4, bgColor: '#1E1A2E' }), r: studio(false) },
      actors: { hero: { sheet: 'hero_a', stage: 'st', x: 120, dir: 1, anim: 'walk_sad', z: 10 } },
      beats: [
        { mark: '1.street', letterbox: true, caption: '[화요일 저녁 · 퇴근길]', tint: { col: '#1E2540', a: 0.35 }, cam: { x: 40, follow: 'hero', lead: 30, k: 0.08 }, trans: { type: 'fade', out: false, ms: 800 }, actor: { id: 'hero', walk: { to: 420, anim: 'walk_sad', speed: 0.3, nowait: true } }, par: true },
        { say: { text: T.n1 } },
        { emote: { who: 'hero', icon: 'cloud', ms: 2000 }, say: { who: 'hero', think: true, text: T.t1 } },
        { trans: { type: 'fade', out: true, ms: 700 } },
        { mark: '2.note', stage: 'r', tint: { col: '#1E2540', a: 0 }, actor: { id: 'hero', stage: 'r', sheet: 'hero_ah', x: 270, anim: 'write', walk: null }, cam: { follow: null, x: 100, zoom: { lv: 2, at: { x: 272, y: 116 } } }, prop: { id: 'notebook', show: true } },
        { trans: { type: 'fade', out: false, ms: 700 }, sfx: 'pencil', say: { text: T.n2 } },
        { actor: { id: 'hero', anim: 'reach_desk' }, hold: { label: T.on, ms: 1300, decay: 0.01, at: { x: 298, y: 100 }, onProgress: (k, S) => { const l = S.props.laptop; l.frame = k < 0.5 ? 0 : k < 0.9 ? 1 : 2; } } },
        { prop: { id: 'laptop', play: 'loop', fps: 4, range: [4, 6] }, light: { i: 1, a: 0.45, flicker: 400 }, sfx: 'crt_on', actor: { id: 'hero', anim: 'sit_glow' }, say: { text: T.n3 } },
        { devFrame: { to: 1, ms: 900 }, cam: { zoom: { lv: 2, at: { x: 298, y: 110 } } }, wait: 600 },
        { trans: { type: 'iris', out: true, ms: 900, x: 298, y: 110 }, mark: 'end', end: true },
      ],
    };
  };

  // ── real.b23.end (노트북이 저절로 꺼짐, 빈 손바닥) ──
  D.scenes['dir.b23_end@adult'] = function (ctx) {
    const T = { n1: '노트북 화면이 저절로 꺼져 방이 어둠에 잠긴다.', n2: '빈 손바닥에 둥글고 차가운 쇠 테두리 감촉이 남았다.', palm: '길게 눌러 손바닥 펴 보기' };
    return {
      id: 'dir.b23_end@adult', next: 'dir.b23_school', start: 'r',
      stages: { r: studio(true) },
      actors: { hero: { sheet: 'hero_ah', stage: 'r', x: 270, dir: 1, anim: 'sit_glow', z: 10 } },
      beats: [
        { mark: '1.off', letterbox: true, devFrame: 1, cam: { x: 100, zoom: { lv: 2, at: { x: 298, y: 110 } } }, trans: { type: 'fade', out: false, ms: 600 } },
        { devFrame: { to: 0, ms: 700 }, sfx: 'thump', prop: { id: 'laptop', frame: 2 }, light: { i: 1, a: 0 }, cam: { zoom: { lv: 1, at: { x: 286, y: 114 } } }, actor: { id: 'hero', anim: 'sit_chair' }, say: { text: T.n1 } },
        { mark: '2.palm', cam: { zoom: { lv: 2, at: { x: 280, y: 120 } } }, actor: { id: 'hero', anim: 'sit_palms' } },
        { hold: { label: T.palm, ms: 1300, decay: 0.008, at: { actor: 'hero' }, onProgress: (k, S) => { S.cam.dark = 0.35 * k; S.cam.darkR = 0.65; } } },
        { cam: { dark: 0, darkMs: 400 }, sfx: 'clink', emote: { who: 'hero', icon: 'cloud', ms: 1400 }, say: { text: T.n2 } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ── real.b23.school (수요일 오후 회의실 · 메모 · 재민의 오해) ──
  D.scenes['dir.b23_school@adult'] = function (ctx) {
    const T = { n1: '코트 주머니에 손을 넣자 서늘한 쇠 동전이 닿는다.', n2: '「오래뜰」 거스름돈 500원, 어젯밤 동전과 무게가 같다.', n3: '탁자 위 제안서 표지에 한서윤 선배 메모가 붙어 있다.', memo: '외근 다녀올게요. 넘치는 부분은 정리해 줘요. — 서윤',
      n4: '종이 위로 붉은 버튼판 잔상이 1초 스치고 사라진다.', t1: '줄이면 재민이가 밤새 쓴 게 날아가고… 그냥 두면 전체 틀이 무너지는데…', n5: '주인공이 펜도 못 든 채 출력본 모서리를 만지작거린다.', n6: '접혀 있던 재민의 수정안 끝을 손끝으로 살며시 편다.',
      jm1: '너 지금 뭐 해? 선배 말대로 내 거 자르려던 거지?', h1: '아니야, 재민아. 자르려던 게 아니라, 여기 접혀 있어서—', jm2: '너까지 이러면 나 할 말이 없어. 알아서 빼.', n7: '재민이 돌아서며 회의실 유리문을 세게 밀어 닫는다.',
      n8: '닫히는 유리문 소리가 취소 없는 차단기처럼 귀에 꽂힌다.', n9: '유리문 너머로 재민의 뒷모습이 복도 끝에 사라진다.', open: '길게 눌러 접힌 끝 펴기' };
    return {
      id: 'dir.b23_school@adult', next: 'dir.b23_night', start: 'm', fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false,
      stages: { m: meet() },
      actors: { hero: { sheet: 'hero_a', stage: 'm', x: 196, dir: 1, anim: 'stand', z: 9 }, jaemin: { sheet: 'jaemin_a', stage: 'm', x: 440, dir: -1, anim: 'idle', z: 10, show: false } },
      beats: [
        { mark: '1.coin', letterbox: true, caption: '[수요일 오후 · 회사 회의실]', cam: { x: 50, zoom: { lv: 1, at: { x: 214, y: 118 } } }, trans: { type: 'fade', out: false, ms: 800 } },
        { actor: { id: 'hero', anim: 'fidget' }, cam: { zoom: { lv: 2, at: { x: 214, y: 122 } } }, sfx: 'clink', say: { text: T.n1 } },
        { say: { text: T.n2 } },
        { cam: { zoom: { lv: 2, at: { x: 236, y: 118 } } }, actor: { id: 'hero', anim: 'look_down' }, say: { text: T.n3 } },
        { say: { name: '메모', who: 'memo', text: T.memo } },
        { prop: { id: 'plate', show: true }, sfx: 'glint', wait: 1000 },
        { prop: { id: 'plate', show: false }, say: { text: T.n4 } },
        { emote: { who: 'hero', icon: 'tangle', ms: 2400 }, say: { who: 'hero', think: true, text: T.t1 } },
        { actor: { id: 'hero', anim: 'fidget' }, say: { text: T.n5 } },
        { mark: '2.open', actor: { id: 'hero', anim: 'reach' }, hold: { label: T.open, ms: 1300, decay: 0.008, at: { x: 222, y: 112 }, onProgress: (k, S) => { S.props.papers.frame = k > 0.6 ? 1 : 0; } } },
        { sfx: 'rustle', say: { text: T.n6 } },
        { mark: '3.door', sfx: 'slide_door', actor: { id: 'jaemin', show: true, x: 330, walk: { to: 300, speed: 0.6, then: 'idle' } }, cam: { zoom: { lv: 1, at: { x: 250, y: 118 } } } },
        { emote: { who: 'jaemin', icon: 'exclaim', ms: 900 }, cam: { shake: { amp: 1, ms: 160 } }, wait: 350 },
        { actor: { id: 'hero', face: 1, anim: 'surprise' }, sfx: 'heart', wait: 450 }, // 다듬기 v1: 굳었다가 돌아봄(반응 지연) + 두근
        { cam: { zoom: { lv: 2, at: { x: 248, y: 118 }, port: 1 } } },
        { actor: { id: 'jaemin', anim: 'arms_cross' }, say: { who: 'jaemin', text: T.jm1, talk: 'talk', after: 'arms_cross' } },
        { actor: { id: 'hero', anim: 'talk' }, say: { who: 'hero', text: T.h1, talk: 'talk', after: 'fidget' } },
        { actor: { id: 'jaemin', anim: 'sulk' }, sfx: 'heart', wait: 450 }, // 문틀을 쥐다 시선을 바닥에 툭
        { say: { who: 'jaemin', text: T.jm2, talk: 'talk', after: 'sulk' } },
        { actor: { id: 'jaemin', face: 1, walk: { to: 460, speed: 0.8, nowait: true } }, cam: { zoom: { lv: 1, at: { x: 250, y: 118 } } }, say: { text: T.n7 } },
        { sfx: ['thump', 'clack'], prop: { id: 'barrier', show: true }, flash: 0.15, cam: { shake: { amp: 2, ms: 300 } }, wait: 500 },
        { prop: { id: 'barrier', show: false }, say: { text: T.n8 } },
        { say: { text: T.n9 } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ── real.b23.night (동전 내려놓기 · '취소 안 됨' · 노트북 → cut.3) ──
  D.scenes['dir.b23_night@adult'] = function (ctx) {
    const T = { n1: '주인공이 500원 동전을 노트북 옆에 조용히 내려놓는다.', n2: "검은 수첩 귀퉁이에 '취소 안 됨'이라고 짧게 적고 덮는다.", n3: '노트북을 다시 켜자 어두운 방에 푸른 빛이 번진다.', n4: '모니터 위로 낮에 닫힌 유리문 소리가 다시 울린다.', put: '길게 눌러 동전 내려놓기' };
    return {
      id: 'dir.b23_night@adult', next: 'dir.cut3', start: 'r',
      stages: { r: studio(false) },
      actors: { hero: { sheet: 'hero_ah', stage: 'r', x: 270, dir: 1, anim: 'sit_chair', z: 10 } },
      beats: [
        { mark: '1.coin', letterbox: true, cam: { x: 100, zoom: { lv: 1, at: { x: 290, y: 116 } } }, trans: { type: 'fade', out: false, ms: 800 } },
        { actor: { id: 'hero', anim: 'reach_coin' }, hold: { label: T.put, ms: 1100, decay: 0.01, at: { x: 318, y: 112 }, onProgress: (k, S, api) => { if (k > 0.9 && !S.props.coin.show) { S.props.coin.show = true; api.sfx('clink'); } } } },
        { actor: { id: 'hero', anim: 'sit_chair' }, say: { text: T.n1 } },
        { actor: { id: 'hero', anim: 'write' }, prop: { id: 'notebook', show: true }, sfx: 'pencil', cam: { zoom: { lv: 2, at: { x: 272, y: 116 } } }, say: { text: T.n2 } },
        { actor: { id: 'hero', play: 'reach_desk', then: 'sit_glow' }, prop: [{ id: 'notebook', show: false }, { id: 'laptop', play: 'loop', fps: 4, range: [4, 6] }], light: { i: 1, a: 0.45, flicker: 400 }, sfx: 'crt_on', say: { text: T.n3 } },
        { sfx: ['thump', 'clack'], cam: { shake: { amp: 1, ms: 200 } }, say: { text: T.n4 } },
        { trans: { type: 'fade', out: true, ms: 800 }, mark: 'end', end: true },
      ],
    };
  };
  // 다듬기 v1: 살아 있는 배우(눈 깜빡임·숨쉬기)
  ['dir.ch1_open@adult', 'dir.b12_end@adult', 'dir.b12_morning@adult', 'dir.b12_school@adult', 'dir.b12_night@adult', 'dir.b23_end@adult', 'dir.b23_school@adult', 'dir.b23_night@adult'].forEach(id => { const f = D.scenes[id]; if (f) D.scenes[id] = ctx => Object.assign(f(ctx), { life: true }); });
})();
