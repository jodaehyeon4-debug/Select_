/* 현실 엔딩(어린이판) — 확정 대본 script/neon/ch5_kid_v2.md(real.end.1 · 2 · 3 · 4.star|moon|lamp|rest)
 * 흐름: dir.cut6 → dir.end_1 → dir.end_2 → dir.end_3 → dir.end_4_<갈래>   (갈래 = 본편이 ctx.vars 로 정한 'star'|'moon'|'lamp'|'rest')
 *       Director.endSeq(branch) 가 이 목록을 돌려줌. 어른판은 end_adult.js(같은 이름 + '@adult').
 * 체험: end_1 길게 눌러 신발 끈 묶기 / end_2 길게 눌러 회중시계 살펴보기 / end_3 길게 눌러 칸 선 지우기(재민·서윤 손이 뒤따름) /
 *       star 길게 눌러 셋의 이름 적기 / moon 여러 번 눌러 약속 한 줄 적기 / lamp 길게 눌러 규칙 칸 마무리 / rest 길게 눌러 연필 내려놓기
 * 닫는 물건: 노란 「돌아보기 수첩」 · 500원 동전 · CD 케이스 · 지우개 · 전지. 설교 없이 손과 물건으로. */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  const ST = () => D.ST, TOP = () => D.TOP;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  D.END_BRANCHES = ['star', 'moon', 'lamp', 'rest'];
  D.endSeq = br => ['dir.cut6', 'dir.end_1', 'dir.end_2', 'dir.end_3', 'dir.end_4_' + (D.END_BRANCHES.indexOf(br) >= 0 ? br : 'rest')];
  D.END = D.endSeq('star');

  // ── 공용 단 ──
  const roomM = () => { // 토요일 아침 방: 모니터는 조용히 꺼져 있고 수첩이 반듯하게
    const r = ST().roomN();
    r.layers = [{ img: 'bg_room_morning_wall', par: 1 }, { img: 'bg_room_morning_fg', par: 1.2, front: true }]; r.bgColor = '#C8AE9C'; r.vignette = 0.08;
    r.props = Object.assign({}, r.props, { monitor: { sheet: 'prop_monitor', x: 272, y: 101, z: 6, frame: 0 }, pcTower: { sheet: 'prop_pc_tower', x: 318, y: 101, z: 6, frame: 0 }, notebook: { sheet: 'prop_notebook', x: 250, y: 122, z: 7, frame: 3 } });
    r.lights = [{ x: 176, y: 72, r: 56, a: 0.34, k: 0.5, col: '#FFF6E5' }];
    r.beams = [{ x0: 150, x1: 202, x0b: 196, x1b: 276, y0: 48, y1: 150, a: 0.3, dust: 22 }];
    return r;
  };
  const genkan = () => ({ w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.1, bgColor: '#DCC4AC', camX: 0,
    layers: [{ img: 'bg_genkan', par: 1 }], scale: { '현관문(=54)': [96, 150, 54, 1] },
    props: { bag: { sheet: 'prop_tangerine', x: 0, y: 0, z: 13, show: false } },
    lights: [{ x: 317, y: 106, r: 20, a: 0.3, col: '#FBE3A6' }, { x: 320, y: 128, r: 30, a: 0, k: 0.5, col: '#FFF6E5' }],
    beams: [{ x0: 302, x1: 332, x0b: 296, x1b: 360, y0: 98, y1: 150, a: 0, dust: 12 }] });
  const shopDay = () => ({ // 토요일 낮 「오래뜰」: 같은 가게, 창 빛이 더 밝음
    w: 448, floor: 150, ambient: 'room', wood: true, vignette: 0.2, bgColor: '#1E1A2E', camX: 0,
    layers: [{ img: 'bg_in_wall', par: 1 }, { img: 'bg_in_fg', par: 1.25, front: true }],
    scale: { '안쪽 문(=54)': [96, 150, 54], '계산대(=23)': [127, 150, 23, 2] },
    props: { pend: { sheet: 'prop_pendulum', x: 348, y: 72, z: 3, anim: 'loop', fps: 4, tick: true }, pw: { sheet: 'prop_pocketwatch', x: 256, y: 116, z: 3, anim: 'loop', fps: 1 },
      cup: { sheet: 'prop_teacup', x: 0, y: 0, z: 13, show: false }, coin: { sheet: 'prop_coin', x: 0, y: 0, z: 14, show: false, anim: 'loop', fps: 4 },
      cdc: { sheet: 'prop_cd_case', x: 0, y: 0, z: 14, frame: 0, show: false }, big: { sheet: 'prop_watch_big', x: 0, y: 0, z: 20, anim: 'loop', fps: 2, show: false } },
    lights: [{ x: 70, y: 76, r: 50, a: 0.36, k: 0.5, col: '#FFF6E5' }, { x: 392, y: 122, r: 16, a: 0.35, col: '#F7C77E' }, { x: 260, y: 112, r: 22, a: 0.3, col: '#F7C77E' }],
    beams: [{ x0: 46, x1: 94, x0b: 100, x1b: 170, y0: 54, y1: 150, a: 0.45, dust: 50 }],
    bulbs: [{ x: 150, y: 8, len: 30, per: 1900, base: 1.0 }, { x: 290, y: 8, len: 26, per: 2300, base: 0.8, ph: 2 }, { x: 410, y: 8, len: 32, per: 2100, base: 1.0, ph: 4 }] });
  const clsDay = () => { // 월요일 아침 교실(햇살 가득)
    const c = ST().cls(); c.layers = [{ img: 'bg_cls_sky_day', par: 0.15 }, { img: 'bg_cls_room', par: 1 }, { img: 'bg_cls_fg', par: 1.25, front: true }];
    c.vignette = 0.06; c.bgColor = '#9FD0F0';
    c.props = Object.assign({}, c.props, { map: { sheet: 'prop_map', x: 184, y: 123, z: 6, frame: 1 }, notebook: { sheet: 'prop_notebook', x: 228, y: 122, z: 8, frame: 3, show: false }, scissors: { sheet: 'prop_scissors', x: 250, y: 121, z: 7, show: false }, note: { sheet: 'prop_note', x: 236, y: 121, z: 8, show: false }, pcase: { sheet: 'prop_pencilcase', x: 240, y: 122, z: 8, show: false } });
    c.lights = [{ x: 110, y: 78, r: 56, a: 0.3, k: 0.5, col: '#FFF6E5' }, { x: 294, y: 78, r: 56, a: 0.3, k: 0.5, col: '#FFF6E5' }];
    c.beams = [{ x0: 78, x1: 142, x0b: 130, x1b: 210, y0: 42, y1: 150, a: 0.32, dust: 22 }, { x0: 262, x1: 326, x0b: 300, x1b: 380, y0: 42, y1: 150, a: 0.3, dust: 18 }];
    return c;
  };
  D.END_ST = { roomM, genkan, shopDay, clsDay };

  // ── 작은 연출 그림 ──
  function lace(c, S, H) { // 신발 끈 고리: 체험 진행(k)만큼 고리가 감기며 매듭
    const e = S.lace; if (!e || e.k <= 0) return; const h = S.actors.hero; const X = S.wx(h.x + 4), Y = S.wy(149);
    const n = Math.round(e.k * 14); const pts = [[0, 0], [1, -1], [2, -2], [3, -2], [4, -1], [3, 0], [2, 0], [1, 0], [0, -1], [-1, -2], [-2, -2], [-3, -1], [-2, 0], [-1, 0]];
    c.fillStyle = '#FFF6E5'; for (let i = 0; i < n; i++) c.fillRect(X + pts[i][0], Y + pts[i][1], 1, 1);
    if (e.k >= 1) { c.fillStyle = '#C25B4E'; c.fillRect(X, Y, 1, 1); }
  }
  function doorLight(c, S, H) { // 현관문이 열리며 아침 빛이 문틀을 채움
    const k = S.door || 0; if (k <= 0) return; const w = Math.round(30 * k);
    c.fillStyle = '#FFF6E5'; c.fillRect(S.wx(302), S.wy(98), w, 50); c.fillStyle = '#F8DDB0'; for (let y = 98; y < 148; y++) for (let x = 302; x < 302 + w; x++) if (bay(x, y) < 0.3) c.fillRect(S.wx(x), S.wy(y), 1, 1);
    c.fillStyle = '#C28A62'; c.fillRect(S.wx(302 + w), S.wy(98), Math.max(1, Math.round(4 * k)), 50);
  }
  // 위에서 본 펼친 노란 수첩(전지 위): 쪽 넘김(flip 0→1)·끄적인 약속 줄(scrib: [{x,y,len,k}])·올려 둔 연필(pencil)
  function notebook(c, S, H) {
    const nb = S.nbk; if (!nb) return; const x0 = S.wx(nb.x), y0 = S.wy(nb.y), W = 46, Hh = 60;
    c.fillStyle = nb.cover || '#D9944E'; c.fillRect(x0 - 2, y0 - 2, W * 2 + 4, Hh + 4); c.fillStyle = '#F4ECD8'; c.fillRect(x0, y0, W, Hh); c.fillRect(x0 + W + 1, y0, W, Hh);
    c.fillStyle = '#C9B48C'; c.fillRect(x0 + W, y0, 1, Hh);
    for (let i = 0; i < 6; i++) { c.fillStyle = '#D8CCB0'; c.fillRect(x0 + 4, y0 + 8 + i * 9, W - 8, 1); c.fillRect(x0 + W + 5, y0 + 8 + i * 9, W - 8, 1); }
    (nb.scrib || []).forEach(sc => { const n = Math.round(sc.len * sc.k); c.fillStyle = sc.col || '#3A3150'; for (let i = 0; i < n; i++) { const yy = Math.round(Math.sin(i * 0.9 + sc.ph) * 1.5 + (i % 7 === 6 ? -1 : 0)); if (i % 9 !== 8) c.fillRect(x0 + sc.x + i, y0 + sc.y + yy, 1, 1); } });
    if (nb.flip > 0 && nb.flip < 1) { const f = nb.flip; const w = Math.round(W * Math.abs(Math.cos(f * Math.PI))); const left = f > 0.5; c.fillStyle = '#FFF8EA'; c.fillRect(left ? x0 + W - w : x0 + W + 1, y0 - 1, w, Hh + 2); c.fillStyle = '#C9B48C'; c.fillRect(left ? x0 + W - w : x0 + W + w, y0 - 1, 1, Hh + 2); }
    if (nb.pencil) { const px = x0 + W + 10, py = y0 + 30; c.fillStyle = '#F7C77E'; for (let i = 0; i < 26; i++) c.fillRect(px + i, py + Math.floor(i / 9), 1, 2); c.fillStyle = '#3A3150'; c.fillRect(px + 26, py + 2, 2, 1); c.fillStyle = '#F5D6CF'; c.fillRect(px - 2, py, 2, 2); }
  }
  const topFx = (c, S, H) => { if (S.stageId === 'top') { TOP().fx(c, S, H); notebook(c, S, H); } else { lace(c, S, H); doorLight(c, S, H); } };
  D.END_FX = { topFx, notebook, lace, doorLight };

  // ═════════ real.end.1 — 토요일 아침 집 / 체험: 길게 눌러 신발 끈 묶기 ═════════
  D.scenes['dir.end_1'] = function (ctx) {
    const nick = nickOf(ctx); const api = D.api;
    const T = { cap: '[토요일 아침 · ' + nick + '네 집]',
      n1: '현관 문턱에 발이 걸려 살짝 삐끗했어요.', n2: '예전 같으면 내가 뭘 잘못해서 벌 받나 했을 거예요.',
      n3: '주인공이 피식 웃으며 풀린 신발 끈을 묶어요.', t1: '그냥 문턱이 높고\n끈이 풀린 거지.', tie: '길게 눌러 신발 끈 묶기',
      m1: '조심해서 다녀와. 어제 못 먹은 귤 챙겼어.', h1: '고마워요, 엄마. 골목만 금방 다녀올게요!',
      n4: '현관문을 열자 맑은 아침 공기가 닿아요.', n5: '주인공의 발걸음이 보도블록 위로 가볍게 이어져요.' };
    return {
      id: 'dir.end_1', next: 'dir.end_2', start: 'room', fxMid: topFx,
      tick(S) { if (S.carry && S.props.bag) { const h = S.actors.hero, b = S.props.bag; b.show = h.show; b.x = Math.round(h.x + 2 * h.dir - 6); b.y = 136; b.z = 11; } },
      stages: { room: roomM(), gk: genkan() },
      actors: { hero: { sheet: 'hero', stage: 'room', x: 236, dir: 1, anim: 'look_down', z: 10 }, mom: { sheet: 'mom', stage: 'gk', x: -30, dir: 1, anim: 'walk', z: 9 } },
      beats: [
        { mark: '1.room', letterbox: true, caption: T.cap, cam: { x: 100, zoom: { lv: 2, at: { x: 256, y: 116 } } }, trans: { type: 'fade', out: false, ms: 900 }, music: { play: 'calm', fade: 2000 } },
        { emote: { who: 'hero', icon: 'sparkle', ms: 1400 }, sfx: 'rustle', wait: 1200 },
        { cam: { zoom: { lv: 1, at: { x: 180, y: 118 } } }, actor: { id: 'hero', face: -1, walk: { to: 70, anim: 'walk', speed: 0.55 } } },
        { prop: { id: 'roomDoor', frame: 1 }, sfx: 'creak_soft', wait: 300 },
        { trans: { type: 'fade', out: true, ms: 400, sfx: false } },
        // 현관: 문턱에 걸려 삐끗 → [!] → 입꼬리
        { mark: '2.trip', stage: 'gk', cam: { x: 24, zoom: { lv: 2, at: { x: 250, y: 120 } } }, actor: { id: 'hero', stage: 'gk', x: 120, face: 1, anim: 'walk' } },
        { trans: { type: 'fade', out: false, ms: 400 }, actor: { id: 'hero', walk: { to: 213, anim: 'walk', speed: 0.6 } } },
        { actor: { id: 'hero', play: 'stumble', then: 'idle' }, sfx: 'thump', cam: { shake: { amp: 1, ms: 220 } }, emote: { who: 'hero', icon: 'exclaim', ms: 1100 } },
        { say: { text: T.n1 } },
        { say: { text: T.n2 } },
        { emote: { who: 'hero', icon: 'music', ms: 1300 }, wait: 700 },
        { say: { text: T.n3 } },
        { mark: '3.tie', actor: { id: 'hero', x: 230, anim: 'kneel' }, cam: { zoom: { lv: 2, at: { x: 240, y: 132 } } }, say: { who: 'hero', think: true, text: T.t1 } },
        { call: S => { S.lace = { k: 0 }; }, hold: { label: T.tie, ms: 1500, decay: 0.006, at: { x: 234, y: 146 }, onProgress: (k, S, a) => { S.lace.k = Math.max(S.lace.k, k); const h = S.actors.hero; if (k > 0.02 && h.anim !== 'kneel_push') a.anim(h, 'kneel_push'); const q = Math.floor(k * 3); if (q !== S.laceQ) { S.laceQ = q; a.sfx('rustle'); } } } },
        { sfx: 'sparkle', actor: { id: 'hero', anim: 'kneel' }, burst: { kind: 'spark', x: 234, y: 146, n: 5 }, wait: 500 },
        // 엄마가 귤 두 개 든 종이 봉지를 내밂
        { cam: { zoom: { lv: 2, at: { x: 200, y: 126 } } }, actor: [{ id: 'hero', anim: 'idle', face: -1 }, { id: 'mom', walk: { to: 196, anim: 'walk', speed: 0.6, then: 'serve_dish' } }] },
        { prop: { id: 'bag', show: true, x: 202, y: 124 }, sfx: 'rustle', say: { who: 'mom', text: T.m1 } },
        { call: (S, a) => { const b = S.props.bag; return a.tween(500, k => { b.x = Math.round(202 + 18 * k); b.y = Math.round(124 + 4 * k); }); }, actor: { id: 'mom', anim: 'idle_warm' } },
        { call: S => { S.carry = 1; }, actor: { id: 'hero', anim: 'talk' }, say: { who: 'hero', text: T.h1, after: 'idle' } },
        // 현관문을 열자 아침 빛
        { mark: '4.out', actor: { id: 'hero', face: 1 }, cam: { zoom: { lv: 2, at: { x: 280, y: 120 } } }, sfx: 'creak', call: (S, a) => { S.stage.lights[1].a = 0.4; S.stage.beams[0].a = 0.36; return a.tween(800, k => { S.door = k; }); } },
        { say: { text: T.n4 } },
        { actor: { id: 'hero', walk: { to: 316, anim: 'walk', speed: 0.6 } }, say: { text: T.n5 }, par: true },
        { until: S => !S.actors.hero.walk },
        { actor: { id: 'hero', show: false }, flash: 0.2, wait: 300 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ═════════ real.end.2 — 토요일 낮 「오래뜰」 / 체험: 길게 눌러 회중시계 살펴보기 ═════════
  D.scenes['dir.end_2'] = function (ctx) {
    const api = D.api;
    const T = { cap: '[토요일 낮 · 골동품 가게 「오래뜰」]',
      n1: '골목 끝 「오래뜰」은 그대로 문을 열고 있어요.', n2: 'CD가 있던 자리엔 낡은 회중시계가 놓였네요.',
      n3: '가게 주인이 따뜻한 보리차 컵을 내밀어 줘요.', h1: '아저씨, 이 게임 좀 이상해요.',
      h2: '제가 고른 대로 안 굴러가고 자꾸 현실이랑 겹쳐요.', n4: '주인공이 가방에서 낡은 CD 케이스를 꺼내요.', look: '길게 눌러 회중시계 살펴보기',
      o1: '게임이 세상을 뒤집은 게 아니야.', o2: '원래 세상이 네가 고른 대로만 굴러가질 않아.',
      o3: '그래서 어른도 헷갈리면서 또 고르는 거야.', n5: '주인공이 보리차를 한 모금 천천히 마셔요.',
      h3: '이 케이스, 이제 돌려드려야 돼요?', o4: '가지고 있어. 가끔 생각날 때 꺼내 보게.',
      h4: '감사합니다, 아저씨. 안녕히 계세요!', n6: '문종 소리가 등 뒤에서 잔잔하게 울려요.' };
    const HX = 238;
    return {
      id: 'dir.end_2', next: 'dir.end_3', start: 'in', fxMid: topFx,
      stages: { in: shopDay() },
      actors: { hero: { sheet: 'hero', stage: 'in', x: -20, dir: 1, anim: 'walk', z: 10 }, owner: { sheet: 'owner', stage: 'in', x: 404, dir: 1, anim: 'work', z: 9 } },
      beats: [
        { mark: '1.enter', letterbox: true, caption: T.cap, sfx: 'bell', cam: { x: 0, follow: 'hero', lead: 30, k: 0.06 }, trans: { type: 'fade', out: false, ms: 800 }, actor: { id: 'hero', walk: { to: 120, anim: 'walk', speed: 0.55 } } },
        { say: { text: T.n1 } },
        { cam: { follow: null, pan: { to: 110, ms: 1200 } }, actor: { id: 'hero', walk: { to: HX, anim: 'walk', speed: 0.5 } } },
        { emote: { who: 'hero', icon: 'question', ms: 1300 }, burst: { kind: 'spark', x: 260, y: 116, n: 4 }, sfx: 'glint', actor: { id: 'hero', anim: 'look_down' }, wait: 600 },
        { say: { text: T.n2 } },
        // 주머니 속 500원 동전을 한 번 만져 봄
        { actor: { id: 'hero', anim: 'reach' }, prop: { id: 'coin', show: true, x: HX + 5, y: 134 }, sfx: 'clink', burst: { kind: 'spark', x: HX + 8, y: 136, n: 3 }, wait: 1100 },
        { prop: { id: 'coin', show: false }, actor: [{ id: 'hero', anim: 'idle' }, { id: 'owner', play: 'look_back', then: 'idle' }], wait: 400 },
        { mark: '2.tea', cam: { zoom: { lv: 2, at: { x: 266, y: 124 } } }, actor: { id: 'owner', face: -1, walk: { to: 298, anim: 'walk', speed: 0.45, then: 'give' } } },
        { prop: { id: 'cup', show: true, x: 282, y: 120 }, sfx: 'clink', say: { text: T.n3 } },
        { prop: { id: 'cup', x: HX + 5, y: 131 }, actor: [{ id: 'hero', anim: 'hold_cd' }, { id: 'owner', anim: 'talk_still' }], say: { who: 'hero', text: T.h1 } },
        { say: { who: 'hero', text: T.h2 } },
        { prop: [{ id: 'cup', x: 262, y: 120 }, { id: 'cdc', show: true, x: HX + 2, y: 131 }], sfx: 'case_open', say: { text: T.n4 } },
        // 체험: 진열대 위 회중시계 — 바늘이 앞으로 또박또박
        { mark: '3.watch', prop: { id: 'cdc', show: false }, actor: { id: 'hero', face: 1, anim: 'look_down' }, cam: { zoom: { lv: 2, at: { x: 256, y: 118 } } } },
        { hold: { label: T.look, ms: 1400, decay: 0.008, at: { x: 260, y: 112 }, onProgress: (k, S) => { const b = S.props.big; b.show = k > 0.2; b.x = 234; b.y = 88; S.cam.dark = 0.5 * k; S.cam.darkR = 0.65; } } },
        { sfx: ['watch_tick'], wait: 900 }, { sfx: 'watch_tick', wait: 900 },
        { prop: { id: 'big', show: false }, cam: { dark: 0, darkMs: 400, zoom: { lv: 2, at: { x: 262, y: 124 } } }, actor: { id: 'owner', play: 'glasses', then: 'talk_still' }, wait: 300 },
        { say: { who: 'owner', text: T.o1, talk: 'talk', after: 'talk_still' } },
        { say: { who: 'owner', text: T.o2, talk: 'talk', after: 'talk_still' } },
        { say: { who: 'owner', text: T.o3, talk: 'talk', after: 'smile' } },
        { actor: { id: 'hero', anim: 'hold_cd' }, prop: [{ id: 'cup', show: true, x: HX + 5, y: 131 }, { id: 'cdc', show: false }], sfx: 'sigh', say: { text: T.n5 } },
        { prop: [{ id: 'cup', x: 264, y: 120 }, { id: 'cdc', show: true, x: HX + 2, y: 131 }], actor: { id: 'hero', anim: 'hold_cd' }, say: { who: 'hero', text: T.h3 } },
        { say: { who: 'owner', text: T.o4, talk: 'talk', after: 'smile' } },
        // 케이스를 가방에 꼭 챙기고, 동전을 쥔 채 인사 → 주인이 손을 가볍게 흔듦(노 소장과 닮은 손짓)
        { mark: '4.bye', prop: [{ id: 'cdc', show: false }, { id: 'coin', show: true, x: HX + 5, y: 134 }], actor: { id: 'hero', anim: 'reach' }, sfx: ['case_open', 'clink'], burst: { kind: 'spark', x: HX + 8, y: 136, n: 4 }, wait: 1000 },
        { prop: { id: 'coin', show: false }, actor: [{ id: 'hero', play: 'bow', then: 'idle' }, { id: 'owner', anim: 'give' }], sfx: 'rustle' },
        { say: { who: 'hero', text: T.h4 } },
        { actor: [{ id: 'hero', face: -1, walk: { to: 30, anim: 'walk', speed: 0.55, nowait: true } }, { id: 'owner', anim: 'smile' }], cam: { zoom: 0, pan: { to: 0, ms: 1800, nowait: true } }, wait: 1500 },
        { sfx: 'bell', say: { text: T.n6 } },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
    };
  };

  // ═════════ real.end.3 — 월요일 아침 교실 / 체험: 길게 눌러 칸 선 지우기(재민·서윤 손이 뒤따름) ═════════
  const KID_LINES = S => { const t = TOP(); t.line(S, 'a', 100, 88, 300, 88, { thick: true }); t.line(S, 'b', 166, 26, 166, 146, { thick: true }); t.line(S, 'c', 234, 26, 234, 146, { thick: true }); };
  D.scenes['dir.end_3'] = function (ctx) {
    const api = D.api;
    const T = { cap: '[월요일 아침 · 5학년 교실]',
      n1: '월요일 아침, 모둠 책상 위에 전지가 펼쳐져 있어요.', n2: '재민이는 연필을 톡톡 치고, 서윤이는 시계를 봐요.',
      n3: '주인공이 둘 사이에 「돌아보기 수첩」을 펼쳐 놔요.', h1: '얘들아, 나 먼저 할 말이 있어.',
      h2: '나 처음부터 둘 다 말이 맞아서 계속 못 골랐어.', h3: '눈치만 보다가 말을 못 해서 진짜 미안해.', erase: '길게 눌러 칸 선 지우기',
      j1: '…나도 그림 너무 크게 그려 와서 좀 민망했어.', j2: '자른다는 말에 괜히 틱틱댔어. 미안.',
      s1: '나도 병원 때문에 마음이 급해서 몰아붙였어.', s2: '네가 중간에서 힘들었을 텐데 내 얘기만 했네. 미안해.',
      h4: '원래 칸 선이 너무 좁아서 안 맞은 거잖아.', h5: '선부터 같이 지우고 우리 셋이 다시 그어 보자.',
      n4: '딱딱하던 칸 선이 지워지고 새 자리가 생겨요.', n5: '큰 그림 옆으로 꼼꼼한 설명 칸이 나란히 붙어요.',
      n6: '한 번에 말끔하진 않아도 셋의 손이 같이 움직여요.', n7: '교실 창밖으로 맑은 아침 종소리가 울려 퍼져요.' };
    return {
      id: 'dir.end_3', next: 'dir.end_4', start: 'cls', fxMid: topFx,
      stages: { cls: clsDay(), top: TOP().stage(false) },
      actors: {
        hero: { sheet: 'hero_in', stage: 'cls', x: 222, dir: 1, anim: 'hesitate', z: 10 },
        jaemin: { sheet: 'jaemin', stage: 'cls', x: 176, dir: 1, anim: 'idle', z: 9 },
        seoyun: { sheet: 'seoyun', stage: 'cls', x: 266, dir: -1, anim: 'sulk', z: 9 },
      },
      tick(S, api) { // 재민이 연필 톡톡(교실 장면, 앞부분)
        if (S.stageId === 'cls' && S.tapOn && (S.tt = (S.tt || 0) + 1) % 26 === 0) api.sfx('tick');
      },
      beats: [
        { mark: '1.class', letterbox: true, caption: T.cap, cam: { x: 40, zoom: { lv: 1, at: { x: 222, y: 112 } } }, trans: { type: 'fade', out: false, ms: 800 }, call: S => { S.tapOn = 1; } },
        { say: { text: T.n1 } },
        { cam: { zoom: { lv: 2, at: { x: 222, y: 118 } } }, emote: [{ who: 'jaemin', icon: 'dots', ms: 1800 }, { who: 'seoyun', icon: 'cloud', ms: 1800 }], say: { text: T.n2 } },
        { actor: { id: 'hero', anim: 'sigh' }, emote: { who: 'hero', icon: 'sigh', ms: 1200 }, wait: 900 },
        { actor: { id: 'hero', play: 'reach_home', then: 'idle' }, prop: { id: 'notebook', show: true }, sfx: 'thump', call: S => { S.tapOn = 0; }, cam: { punch: { lv: 2, ms: 300, at: { x: 228, y: 126 } } } },
        { say: { text: T.n3 } },
        { actor: [{ id: 'jaemin', anim: 'idle' }, { id: 'seoyun', anim: 'idle' }], say: { who: 'hero', text: T.h1, talk: 'talk', after: 'idle' } },
        { say: { who: 'hero', text: T.h2, talk: 'talk', after: 'idle' } },
        { actor: { id: 'hero', anim: 'look_down' }, say: { who: 'hero', text: T.h3 } },
        // 체험(위에서 본 전지): 주인공이 먼저 지우개로 칸 선을 쓱 → 재민·서윤 손이 차례로 다가와 함께
        { mark: '2.erase', trans: { type: 'fade', out: true, ms: 400, sfx: false } },
        { stage: 'top', cam: { zoom: 0, x: 32 }, call: S => { KID_LINES(S); const t = TOP(); t.hand(S, 'me', 0, 'u', 100, 88); t.hand(S, 'jm', 1, 'd', 166, 26).show = false; t.hand(S, 'sy', 2, 'd', 234, 26).show = false; } },
        { trans: { type: 'fade', out: false, ms: 400 } },
        { hold: { label: T.erase, ms: 1800, decay: 0.003, at: { x: 200, y: 88 }, onProgress: (k, S, a) => { const t = TOP(); t.rub(S, t.get(S, 'a'), t.st(S).hands.me, k); const q = Math.floor(k * 5); if (q !== S.eq) { S.eq = q; a.sfx('erase'); } } } },
        { wait: 300 },
        { call: S => { const t = TOP(); t.st(S).hands.jm.show = true; return t.slide(S, api, 'jm', true, 400).then(() => t.erase(S, api, 'b', 'jm', 1500)); } },
        { call: S => { const t = TOP(); t.st(S).hands.sy.show = true; return t.slide(S, api, 'sy', true, 400).then(() => t.erase(S, api, 'c', 'sy', 1500)); } },
        { wait: 400 },
        { trans: { type: 'fade', out: true, ms: 400, sfx: false } },
        { stage: 'cls', cam: { zoom: { lv: 2, at: { x: 222, y: 118 } } }, actor: [{ id: 'hero', anim: 'idle' }, { id: 'seoyun', anim: 'idle' }] },
        { trans: { type: 'fade', out: false, ms: 400 }, emote: { who: 'jaemin', icon: 'sweat', ms: 1600 } },
        { say: { who: 'jaemin', text: T.j1, talk: 'talk', after: 'idle' } },
        { say: { who: 'jaemin', text: T.j2, talk: 'talk', after: 'idle' } },
        { actor: { id: 'seoyun', play: 'pack_pencil', then: 'idle' }, sfx: 'pencil', wait: 300 },
        { say: { who: 'seoyun', text: T.s1, talk: 'talk', after: 'idle' } },
        { say: { who: 'seoyun', text: T.s2, talk: 'talk', after: 'idle' } },
        { say: { who: 'hero', text: T.h4, talk: 'talk', after: 'idle' } },
        { emote: { who: 'hero', icon: 'sparkle', ms: 1200 }, say: { who: 'hero', text: T.h5, talk: 'talk', after: 'idle' } },
        // 셋이 머리를 맞대고 선을 고쳐 그음: 큰 그림은 위 띠 전체, 그 옆(아래)에 설명 칸
        { mark: '3.redraw', trans: { type: 'fade', out: true, ms: 400, sfx: false } },
        { stage: 'top', cam: { zoom: 0, x: 32 }, call: S => { const t = TOP(); t.line(S, 'n1', 100, 74, 300, 74, { g: 0, col: '#3A3150' }); t.line(S, 'n2', 198, 78, 198, 146, { g: 0, col: '#3A3150' }); } },
        { trans: { type: 'fade', out: false, ms: 400 } },
        { call: S => Promise.all([TOP().draw(S, api, 'n1', 'me', 1600), api.wait(500).then(() => TOP().draw(S, api, 'n2', 'jm', 1300))]) },
        { say: { text: T.n4 } },
        { say: { text: T.n5 } },
        { call: S => { const t = TOP(); t.st(S).hands.sy.kind = 2; return api.tween(900, k => { t.st(S).hands.sy.x = 234 + 30 * k; t.st(S).hands.sy.y = 100 + 10 * k; }); }, sfx: 'pencil', say: { text: T.n6 } },
        { sfx: 'dingdong', beam: { i: 0, a: 0.3 }, say: { text: T.n7 } },
        { trans: { type: 'fade', out: true, ms: 1000 }, mark: 'end', end: true },
      ],
    };
  };
  // end_3 의 next 는 갈래 이름 — 본편: Director.play('dir.end_4_' + ctx.vars.endBranch)
  D.scenes['dir.end_4'] = ctx => { const id = 'dir.end_4_' + ((ctx && ctx.vars && D.END_BRANCHES.indexOf(ctx.vars.endBranch) >= 0) ? ctx.vars.endBranch : 'rest'); return ((ctx && ctx.mode === 'adult' && D.scenes[id + '@adult']) || D.scenes[id])(ctx); };


  // 검수 v3: 마지막 컷 — 셋이 고친 전지 앞에 바싹 모여 서로를 보고 웃음(화해 전 구도와 다르게), 갈래마다 물건 하나가 책상 위에, 따뜻한 아침빛 속 천천히 닫힘
  const FINALE = item => [
    { mark: '9.finale', trans: { type: 'fade', out: true, ms: 500, sfx: false } },
    { stage: 'cls', cam: { zoom: { lv: 2, at: { x: 222, y: 118 } } }, tint: { col: '#F8DDB0', a: 0.12 },
      actor: [{ id: 'jaemin', x: 205, face: 1, anim: 'idle' }, { id: 'hero', x: 222, face: -1, anim: 'idle' }, { id: 'seoyun', x: 238, face: -1, anim: 'idle' }],
      prop: [{ id: 'drawing', show: true, frame: 1 }].concat(item.map(id => ({ id, show: true }))), beam: [{ i: 0, a: 0.42 }, { i: 1, a: 0.42 }], music: { play: 'calm', fade: 1500 } },
    { trans: { type: 'fade', out: false, ms: 700 }, wait: 300 },
    { actor: { id: 'hero', anim: 'talk' }, emote: { who: 'jaemin', icon: 'music', ms: 1600 }, wait: 900 },
    { actor: [{ id: 'hero', face: 1, anim: 'idle' }, { id: 'seoyun', anim: 'talk' }], emote: { who: 'seoyun', icon: 'sparkle', ms: 1500 }, wait: 900 },
    { actor: [{ id: 'jaemin', anim: 'talk' }, { id: 'seoyun', anim: 'idle' }], emote: { who: 'hero', icon: 'music', ms: 1800 }, burst: { kind: 'spark', x: 222, y: 118, n: 5 }, sfx: 'sparkle', wait: 1200 },
    // 다듬기 2: 마무리 컷 — 웃음이 잦아든 뒤 주인공이 고친 전지를 한 번 내려다보고(시선) 고개를 들어 다시 웃음 → 1배 원경으로 물러나
    //   아침 교실 전체(빛줄기·먼지)를 보여 주며 천천히 닫힘. 줌은 한 방향(2배 → 1배)으로 한 번만.
    { actor: [{ id: 'jaemin', anim: 'idle' }, { id: 'hero', anim: 'look_down' }], wait: 900 },
    { actor: { id: 'hero', anim: 'idle' }, wait: 280 },
    { actor: { id: 'hero', anim: 'talk' }, wait: 700 },
    // 다듬기 2b: 세로·좁은 화면에서는 1배 원경이 너무 작아 물러나지 않고 2배 유지 + 틴트만(가로는 그대로 1배 원경)
    { actor: { id: 'hero', anim: 'idle' }, call: S => { const v = D.view && D.view(); if (!v || (v.L && v.VW >= 300)) { S.cam.zoom = 1; S.cam.zoomPort = null; S.cam.zoomAt = { x: 222, y: 108 }; } }, tint: { col: '#F8DDB0', a: 0.3, ms: 2200 }, wait: 2000 },
    { trans: { type: 'fade', out: true, ms: 2200 }, mark: 'end', end: true },
  ];
  // 공용: 엔딩 4 시작 상태(고쳐 그은 전지)
  const redrawn = S => { const t = TOP(); t.line(S, 'n1', 100, 74, 300, 74, { col: '#3A3150' }); t.line(S, 'n2', 198, 78, 198, 146, { col: '#3A3150' }); };

  // ═════════ real.end.4.star — 별빛 갈래 / 체험: 길게 눌러 셋의 이름 나란히 적기 ═════════
  D.scenes['dir.end_4_star'] = function (ctx) {
    const nick = nickOf(ctx); const api = D.api;
    const T = { cap: '[별빛 갈래]', n1: '셋이 전지 칸을 똑같이 나눠 한 칸씩 맡아요.', n2: '누구 그림도 안 잘리게 칸을 넉넉히 넓혔네요.',
      j1: '이렇게 넓히니까 내 그림도 딱 들어간다!', n3: '주인공이 셋의 이름을 나란히 적으며 끄덕여요.', write: '길게 눌러 셋의 이름 나란히 적기',
      s1: '설명 칸도 안 모자라네. 이대로 내자.', n4: '아침 햇살 아래 세 사람의 그림이 한 장에 모여요.' };
    const names = ['송재민', '한서윤', nick];
    return {
      id: 'dir.end_4_star', next: null, start: 'top', fxMid: topFx,
      stages: { top: TOP().stage(false), cls: clsDay() },
      actors: { hero: { sheet: 'hero_in', stage: 'cls', x: 222, dir: 1, anim: 'idle', z: 10 }, jaemin: { sheet: 'jaemin', stage: 'cls', x: 180, dir: 1, anim: 'idle', z: 9 }, seoyun: { sheet: 'seoyun', stage: 'cls', x: 264, dir: -1, anim: 'idle', z: 9 } },
      beats: [
        { mark: '1.split', letterbox: true, caption: T.cap, cam: { zoom: 0, x: 32 }, call: S => { const t = TOP(); redrawn(S); t.get(S, 'n2').e = 1; t.line(S, 's1', 166, 78, 166, 146, { g: 0, col: '#3A3150' }); t.line(S, 's2', 234, 78, 234, 98, { g: 0, col: '#3A3150' });
          t.hand(S, 'me', 0, 'u', 118, 166); t.hand(S, 'jm', 1, 'd', 166, 78); t.hand(S, 'sy', 2, 'd', 234, 78); t.st(S).hands.me.kind = 2; }, trans: { type: 'fade', out: false, ms: 800 } },
        { call: S => Promise.all([TOP().draw(S, api, 's1', 'jm', 1200), TOP().draw(S, api, 's2', 'sy', 1200)]), say: { text: T.n1 } },
        { say: { text: T.n2 } },
        { stage: 'cls', cam: { zoom: { lv: 2, at: { x: 222, y: 118 } } } },
        { emote: { who: 'jaemin', icon: 'sparkle', ms: 1200 }, say: { who: 'jaemin', text: T.j1, talk: 'talk', after: 'idle' } },
        { mark: '2.names', stage: 'top', cam: { zoom: { lv: 2, at: { x: 200, y: 140 } } }, call: S => { const t = TOP(); ['jm', 'sy'].forEach(id => { t.st(S).hands[id].show = false; }); S.nm = names.map((s, i) => t.text(S, s, 116 + i * 59, 149)); } },
        { hold: { label: T.write, ms: 2400, decay: 0, at: { x: 200, y: 156 }, onProgress: (k, S, a) => { const t = TOP(); const h = t.st(S).hands.me; const i = Math.min(2, Math.floor(k * 3)); const kk = Math.min(1, k * 3 - i);
          t.writeK(S, S.nm[i], h, kk); if (k >= 1) S.nm.forEach(x => { x.n = [...x.s].length; }); if (i !== S.ni) { S.ni = i; a.sfx('pencil'); } } } },
        { sfx: 'sparkle', say: { text: T.n3 } },
        { stage: 'cls', cam: { zoom: { lv: 2, at: { x: 222, y: 118 } } }, actor: { id: 'seoyun', anim: 'point' } },
        { say: { who: 'seoyun', text: T.s1, talk: 'talk', after: 'idle' } },
        { emote: [{ who: 'hero', icon: 'music', ms: 1600 }, { who: 'jaemin', icon: 'music', ms: 1600 }], beam: [{ i: 0, a: 0.42 }, { i: 1, a: 0.4 }], say: { text: T.n4 } },
        ...FINALE([]),
      ],
    };
  };

  // ═════════ real.end.4.moon — 달빛 갈래 / 체험: 여러 번 눌러 수첩 뒷장에 약속 한 줄 ═════════
  D.scenes['dir.end_4_moon'] = function (ctx) {
    const api = D.api;
    const T = { cap: '[달빛 갈래]', h1: '재민아, 다음엔 나부터 솔직하게 말할게.', n1: '수첩 뒷장에 둘이 나란히 작은 약속을 적어요.', write: '여러 번 눌러 약속 한 줄 적기',
      n2: '주인공이 미끄러진 서윤이 가방도 챙겨 걸어 줘요.', s1: '고마워. 다음엔 병원 가는 날 미리 말해 둘게.',
      j1: '우리 셋, 이제 눈치만 보진 말자.', n3: '가까운 얼굴 둘이 전지 너머로 마주 보며 웃어요.' };
    return {
      id: 'dir.end_4_moon', next: null, start: 'cls', fxMid: topFx,
      stages: { top: TOP().stage(false), cls: clsDay() },
      actors: { hero: { sheet: 'hero_in', stage: 'cls', x: 214, dir: -1, anim: 'idle', z: 10 }, jaemin: { sheet: 'jaemin', stage: 'cls', x: 180, dir: 1, anim: 'idle', z: 9 }, seoyun: { sheet: 'seoyun', stage: 'cls', x: 268, dir: -1, anim: 'idle', z: 9 } },
      beats: [
        { mark: '1.offer', letterbox: true, caption: T.cap, cam: { x: 40, zoom: { lv: 2, at: { x: 214, y: 126 } } }, trans: { type: 'fade', out: false, ms: 800 } },
        { actor: { id: 'hero', anim: 'reach' }, sfx: 'rustle', say: { who: 'hero', text: T.h1 } },
        { emote: { who: 'jaemin', icon: 'sweat', ms: 1200 }, actor: { id: 'hero', anim: 'idle' }, wait: 600 },
        { mark: '2.write', stage: 'top', cam: { zoom: 0, x: 32 }, call: S => { const t = TOP(); redrawn(S); S.nbk = { x: 154, y: 66, scrib: [{ x: 50, y: 10, len: 36, k: 0, ph: 1 }, { x: 50, y: 19, len: 30, k: 0, ph: 2.4, col: '#C8743E' }] };
          t.hand(S, 'me', 0, 'u', 204, 76); t.hand(S, 'jm', 1, 'd', 204, 85); t.st(S).hands.me.kind = 2; t.st(S).hands.jm.kind = 2; } },
        { mash: { label: T.write, n: 6, at: { x: 222, y: 92 }, onHit: (i, S, a) => { const sc = S.nbk.scrib; const t = TOP().st(S); const who = i % 2 ? 'me' : 'jm'; const line = sc[i % 2 ? 0 : 1];
          line.k = Math.min(1, line.k + 1 / 3); const h = t.hands[who]; h.x = S.nbk.x + line.x + line.len * line.k; h.y = S.nbk.y + line.y + (who === 'me' ? 1 : 0); a.sfx('pencil'); } } },
        { sfx: 'sparkle', say: { text: T.n1 } },
        { stage: 'cls', cam: { zoom: { lv: 2, at: { x: 236, y: 126 } } }, actor: [{ id: 'hero', x: 246, face: 1, anim: 'reach' }] },
        { sfx: 'rustle', burst: { kind: 'dust', x: 256, y: 136, n: 4 }, say: { text: T.n2 } },
        { actor: [{ id: 'hero', anim: 'idle' }, { id: 'seoyun', anim: 'talk' }], say: { who: 'seoyun', text: T.s1, talk: 'talk', after: 'idle' } },
        { cam: { zoom: { lv: 2, at: { x: 222, y: 118 } } }, actor: { id: 'hero', face: -1 }, say: { who: 'jaemin', text: T.j1, talk: 'talk', after: 'idle' } },
        { emote: [{ who: 'jaemin', icon: 'music', ms: 1800 }, { who: 'seoyun', icon: 'sparkle', ms: 1800 }], say: { text: T.n3 } },
        ...FINALE(['notebook']),
      ],
    };
  };

  // ═════════ real.end.4.lamp — 등불 갈래 / 체험: 길게 눌러 규칙 칸 마무리(날짜·마침표) ═════════
  D.scenes['dir.end_4_lamp'] = function (ctx) {
    const api = D.api;
    const T = { cap: '[등불 갈래]', n1: '셋이 전지 구석에 새 모둠 규칙을 직접 적어요.', n2: '늦을 땐 미리 알리고, 안 맞으면 같이 고치기로 해요.',
      s1: '미리 정해 두니까 마음이 훨씬 놓인다.', j1: '오, 우리가 정한 거니까 안 까먹겠다.',
      n3: '주인공이 규칙 칸 아래에 또박또박 날짜를 적어요.', n4: '스스로 세운 약속이 전지 한쪽에 반듯하게 남아요.',
      r1: '늦을 땐 미리 말하기', r2: '고칠 땐 같이 보기', date: '3모둠 · 월요일.', write: '길게 눌러 규칙 칸에 날짜 적기' };
    return {
      id: 'dir.end_4_lamp', next: null, start: 'top', fxMid: topFx,
      stages: { top: TOP().stage(false), cls: clsDay() },
      actors: { hero: { sheet: 'hero_in', stage: 'cls', x: 222, dir: 1, anim: 'idle', z: 10 }, jaemin: { sheet: 'jaemin', stage: 'cls', x: 180, dir: 1, anim: 'idle', z: 9 }, seoyun: { sheet: 'seoyun', stage: 'cls', x: 264, dir: -1, anim: 'idle', z: 9 } },
      beats: [
        { mark: '1.box', letterbox: true, caption: T.cap, cam: { zoom: 0, x: 32 }, call: S => { const t = TOP(); redrawn(S); t.get(S, 'n2').e = 1;
          [['b1', 102, 80, 194, 80], ['b2', 194, 80, 194, 146], ['b3', 194, 146, 102, 146], ['b4', 102, 146, 102, 80]].forEach(l => t.line(S, l[0], l[1], l[2], l[3], l[4], { g: 0, col: '#3A3150' }));
          t.hand(S, 'me', 0, 'u', 102, 80); t.hand(S, 'jm', 1, 'd', 104, 84).show = false; t.hand(S, 'sy', 2, 'd', 104, 104).show = false;
          S.rt = [t.text(S, T.r1, 106, 84), t.text(S, T.r2, 106, 104), t.text(S, T.date, 106, 126, '#5A86C0')]; }, trans: { type: 'fade', out: false, ms: 800 } },
        { call: async S => { for (const id of ['b1', 'b2', 'b3', 'b4']) await TOP().draw(S, api, id, 'me', 450); TOP().st(S).hands.me.show = false; } },
        { call: S => { TOP().st(S).hands.sy.show = true; return TOP().write(S, api, S.rt[0], 'sy', 1400); }, say: { text: T.n1 } },
        { call: S => { TOP().st(S).hands.sy.show = false; TOP().st(S).hands.jm.show = true; return TOP().write(S, api, S.rt[1], 'jm', 1300); }, say: { text: T.n2 } },
        { stage: 'cls', cam: { zoom: { lv: 2, at: { x: 222, y: 118 } } } },
        { emote: { who: 'seoyun', icon: 'sigh', ms: 1200 }, say: { who: 'seoyun', text: T.s1, talk: 'talk', after: 'idle' } },
        { emote: { who: 'jaemin', icon: 'exclaim', ms: 1000 }, say: { who: 'jaemin', text: T.j1, talk: 'talk', after: 'idle' } },
        { mark: '2.date', stage: 'top', cam: { zoom: { lv: 2, at: { x: 150, y: 112 } } }, call: S => { const h = TOP().st(S).hands; h.jm.show = false; h.sy.show = false; h.me.show = true; h.me.x = 106; h.me.y = 137; } },
        { hold: { label: T.write, ms: 1800, decay: 0, at: { x: 150, y: 132 }, onProgress: (k, S, a) => { TOP().writeK(S, S.rt[2], TOP().st(S).hands.me, k); const q = Math.floor(k * 4); if (q !== S.dq) { S.dq = q; a.sfx('pencil'); } } } },
        { sfx: 'tick', cam: { punch: { lv: 2, ms: 300 } }, say: { text: T.n3 } },
        { cam: { zoom: 0, x: 32 }, beam: { i: 0, a: 0.3 }, say: { text: T.n4 } },
        ...FINALE(['note']),
      ],
    };
  };

  // ═════════ real.end.4.rest — 쉼표 갈래 / 체험: 길게 눌러 펼친 수첩 위에 연필 내려놓기 ═════════
  D.scenes['dir.end_4_rest'] = function (ctx) {
    const api = D.api;
    const T = { cap: '[쉼표 갈래]', n1: '셋이 창가에 잠시 기대어 전지를 멀찍이 바라봐요.', n2: '주인공은 수첩을 덮지 않고 연필만 올려 둬요.', put: '길게 눌러 수첩 위에 연필 내려놓기',
      h1: '급하게 끝내지 말고, 보면서 천천히 고치자.', j1: '그래, 쉬면서 보니까 빈자리가 더 잘 보이네.',
      s1: '오늘 방과 후에 조금만 더 손보면 되겠다.', n3: '창밖 아침바람이 펼쳐진 수첩 장을 넘겨요.' };
    return {
      id: 'dir.end_4_rest', next: null, start: 'cls', fxMid: topFx,
      stages: { top: TOP().stage(false), cls: clsDay() },
      actors: { hero: { sheet: 'hero_in', stage: 'cls', x: 300, dir: -1, anim: 'idle', z: 10 }, jaemin: { sheet: 'jaemin', stage: 'cls', x: 318, dir: -1, anim: 'idle', z: 9 }, seoyun: { sheet: 'seoyun', stage: 'cls', x: 282, dir: -1, anim: 'idle', z: 11 } },
      beats: [
        { mark: '1.window', letterbox: true, caption: T.cap, cam: { x: 100, zoom: { lv: 2, at: { x: 280, y: 126 } } }, trans: { type: 'fade', out: false, ms: 900 }, gust: 0.4 },
        { say: { text: T.n1 } },
        { mark: '2.pencil', stage: 'top', cam: { zoom: 0, x: 32 }, call: S => { const t = TOP(); redrawn(S); S.nbk = { x: 154, y: 66, scrib: [{ x: 6, y: 10, len: 34, k: 1, ph: 0 }, { x: 6, y: 19, len: 26, k: 1, ph: 1.7 }] }; t.hand(S, 'me', 0, 'u', 220, 150); t.st(S).hands.me.kind = 2; } },
        { hold: { label: T.put, ms: 1600, decay: 0.006, at: { x: 214, y: 100 }, onProgress: (k, S) => { const h = TOP().st(S).hands.me; h.y = Math.round(150 - 52 * k); h.x = Math.round(220 - 4 * k); } } },
        { call: S => { S.nbk.pencil = true; const h = TOP().st(S).hands.me; return api.tween(500, k => { h.y = Math.round(98 + 70 * k); }); }, sfx: 'tick' },
        { say: { text: T.n2 } },
        { stage: 'cls', cam: { zoom: { lv: 2, at: { x: 290, y: 126 } } }, actor: { id: 'hero', anim: 'talk' } },
        { say: { who: 'hero', text: T.h1, talk: 'talk', after: 'idle' } },
        { say: { who: 'jaemin', text: T.j1, talk: 'talk', after: 'idle' } },
        { say: { who: 'seoyun', text: T.s1, talk: 'talk', after: 'idle' } },
        { mark: '3.wind', stage: 'top', cam: { zoom: 0, x: 32 }, gust: 0.8, sfx: 'paper_flap', call: S => { const h = TOP().st(S).hands.me; h.show = false; return api.tween(1100, k => { S.nbk.flip = k; }); } },
        { call: S => { S.nbk.flip = 0; }, say: { text: T.n3 } },
        ...FINALE(['notebook', 'pcase']),
      ],
    };
  };
})();
