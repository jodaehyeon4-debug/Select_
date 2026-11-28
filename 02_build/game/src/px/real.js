/* 선택: 마음이 머무는 갈래 — 액자 구조(현실 ↔ 게임 속 게임 「오래뜰 5호선」)
 * · 현실 장면: 테두리 없는 풀화면, 따뜻한 색. 배경 키(bg_real_*)마다 그림이 아틀라스에 있으면 그 그림, 없으면 코드 자리그림.
 * · 게임 장면: 얇은 짙은 남색 기기 테두리 + 위쪽 구석 작은 시계 표시등(필드 2칸 = 대화창·카드 여백 안).
 * · 전환: 현실→게임 = 책상 위 기기 화면 사각형이 커지며(줌인) 테두리가 화면 가장자리로 / 게임→현실 = 반대(물러남).
 * · 되감기: 필드를 회색조로(P.gray).
 * · 대본 쪽(SCRIPT_V4: {speaker, lines, who}) → 대화창 쪽(2줄 넘치면 쪽을 나눔, 내용은 그대로).
 * 모두 필드 캔버스(1배)에 그리므로 정수 배율 원칙을 그대로 따른다. */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL;
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const R = P.REAL = { bg: null, props: [], actors: null, me: null, mode: 'kid' };

  // ───────── 현실 색(따뜻한 생활 색조) ─────────
  const W8 = { cream: '#F6E7C8', cream2: '#EBD5AE', wood0: '#7A5238', wood1: '#9B6B48', wood2: '#BE8A5E', wood3: '#D9A97E', board: '#3E5C46', board2: '#4E6E52', chalk: '#E8EEDC',
    dusk0: '#F2A65A', dusk1: '#F7C77E', dusk2: '#E9B8B3', dusk3: '#FBE3A6', night0: '#2B3150', night1: '#3E4670', lamp: '#FFF1C9', lampDim: '#F3DDA6', grey0: '#CDBFA6', grey1: '#B5A88F', ink: '#4A3A30', green: '#7FA67A', sky: '#BFD7E6', sky2: '#E4EEF0' };

  // 배경 자리그림 설정: wall(벽) · lower(벽 아래 나무 띠) · floor · win(창 하늘: dusk|night|morning|day) · items(소품) · outdoor(바깥 장면)
  const BG = {
    bg_real_classroom: { wall: W8.cream, lower: W8.wood2, floor: W8.wood1, win: 'dusk', items: ['board', 'desks'] },
    bg_real_school: { wall: W8.cream, lower: W8.wood2, floor: W8.wood1, win: 'day', items: ['board', 'desks'] },
    bg_real_room: { wall: W8.cream2, lower: W8.wood3, floor: W8.wood1, win: 'night', items: ['shelf', 'desk', 'standlamp', 'bed'], dim: true },
    bg_real_room_night: { wall: '#CDB892', lower: '#B08A62', floor: W8.wood0, win: 'night', items: ['shelf', 'desk', 'standlamp', 'bed'], dim: true },
    bg_real_room_morning: { wall: W8.cream, lower: W8.wood3, floor: W8.wood2, win: 'morning', items: ['shelf', 'desk', 'bed'] },
    bg_real_office: { wall: W8.grey0, lower: W8.grey1, floor: W8.wood0, win: 'dusk', items: ['office'] },
    bg_real_flat: { wall: W8.cream2, lower: W8.wood3, floor: W8.wood1, win: 'night', items: ['desk', 'standlamp', 'bed'], dim: true },
    bg_real_kitchen: { wall: W8.cream, lower: W8.wood3, floor: W8.wood2, win: 'morning', items: ['kitchen'] },
    bg_real_shop: { wall: W8.wood3, lower: W8.wood1, floor: W8.wood0, win: 'dusk', items: ['shelves'] },
    bg_real_street: { outdoor: true, win: 'dusk' },
    bg_real_alley_dusk: { outdoor: true, win: 'night', lamp: true, alley: true },
  };
  R.BG = BG;
  // 어른판 장소(같은 배경 키, 다른 장소: classroom=기획팀 회의실, kitchen=탕비실·자취방 주방, street=퇴근길, room_night=자취방).
  // 그림·자리그림 모두 '<키>_adult' 를 먼저 찾고 없으면 어린이판 키.
  Object.assign(BG, {
    bg_real_classroom_adult: { wall: W8.grey0, lower: W8.grey1, floor: W8.wood0, win: 'dusk', items: ['office'] },
    bg_real_kitchen_adult: { wall: W8.grey0, lower: W8.grey1, floor: W8.wood2, win: 'morning', items: ['kitchen'] },
    bg_real_street_adult: { outdoor: true, win: 'night', alley: false },
    bg_real_room_night_adult: { wall: '#C8B48F', lower: '#A9875F', floor: W8.wood0, win: 'night', items: ['desk', 'standlamp', 'bed'], dim: true },
    bg_real_room_morning_adult: { wall: W8.cream2, lower: W8.wood3, floor: W8.wood2, win: 'morning', items: ['desk', 'bed'] },
  });
  /** 모드에 맞는 배경 키(그림이 있으면 그 이름, 없으면 자리그림 설정 이름) */
  const keyOf = key => { if (R.mode === 'adult') { const a = key + '_adult'; if (P.F[a] || BG[a]) return a; } return key; };
  R.keyOf = keyOf;
  const cfgOf = key => BG[keyOf(key)] || BG[key] || BG.bg_real_classroom;
  /** 배경 사람 자리 기본값(장면 데이터의 actors 가 있으면 그것) */
  const ACTORS = { bg_real_classroom: ['me', 'jaemin'], bg_real_school: ['me', 'jaemin'], bg_real_office: ['me', 'jaemin'], bg_real_street: ['me'], bg_real_shop: ['me', 'owner'], bg_real_kitchen: ['me', 'mom'], bg_real_classroom_adult: ['me', 'jaemin'], bg_real_kitchen_adult: ['me'], bg_real_alley_dusk: ['me', 'mom'] };

  function sky(c, x, y, w, h, kind) {
    const bands = kind === 'night' ? [W8.night0, W8.night1] : kind === 'morning' ? [W8.sky, W8.sky2, W8.dusk3] : kind === 'day' ? [W8.sky, W8.sky2] : [W8.dusk2, W8.dusk1, W8.dusk0, W8.dusk1];
    const bh = Math.ceil(h / bands.length);
    bands.forEach((col, i) => px(c, x, y + i * bh, w, Math.min(bh, h - i * bh), col));
    for (let i = 1; i < bands.length; i++) for (let xx = 0; xx < w; xx += 2) px(c, x + xx + (i & 1), y + i * bh - 1, 1, 1, bands[i]); // 띠 사이 디더
    if (kind === 'night') for (let i = 0; i < 10; i++) px(c, x + Math.floor(hash(i, 3) * w), y + Math.floor(hash(i, 5) * h * 0.7), 1, 1, W8.dusk3);
    if (kind === 'dusk') { const sx = x + Math.round(w * 0.7), sy = y + Math.round(h * 0.72); px(c, sx - 3, sy - 2, 7, 5, W8.dusk3); px(c, sx - 2, sy - 3, 5, 7, W8.dusk3); }
  }
  function windowAt(c, x, y, w, h, kind) {
    px(c, x - 2, y - 2, w + 4, h + 4, W8.wood0); px(c, x - 1, y - 1, w + 2, h + 2, W8.wood2);
    sky(c, x, y, w, h, kind);
    px(c, x + Math.floor(w / 2), y, 1, h, W8.wood2); px(c, x, y + Math.floor(h / 2), w, 1, W8.wood2);
    px(c, x - 3, y + h + 1, w + 6, 2, W8.wood1); // 창턱
  }
  function desk(c, x, floor, w, top) { // 책상 앞판(사람 아래쪽을 가림)
    const ty = floor - top;
    px(c, x, ty, w, 3, W8.wood1); px(c, x, ty, w, 1, W8.wood3); px(c, x + 1, ty + 3, w - 2, 1, W8.wood0);
    px(c, x + 2, ty + 3, 2, top - 3, W8.wood0); px(c, x + w - 4, ty + 3, 2, top - 3, W8.wood0);
    px(c, x + 4, ty + 4, w - 8, Math.max(2, Math.floor(top * 0.35)), W8.wood2); px(c, x + 4, ty + 4, w - 8, 1, W8.wood3); // 서랍
    return ty;
  }
  /** 현실 배경. 아틀라스에 같은 이름의 그림이 있으면 그것을 1배로 아래·가운데 맞춤(남는 위·옆은 벽색으로 채움) */
  R.drawBg = function (c, key) {
    const W = P.W, H = P.layout === 'L' ? P.H : P.SH; const cfg = cfgOf(key); const floor = Math.round(H * 0.84);
    const f = P.F[keyOf(key)];
    R.floor = floor; R.deskTop = null; R.tabletAt = null;
    if (f) { // Argon 그림이 들어온 경우
      px(c, 0, 0, W, H, cfg.wall || W8.cream); const x = Math.round((W - f[2]) / 2), y = H - f[3];
      c.drawImage(P.img, f[0], f[1], f[2], f[3], x, y, f[2], f[3]);
      R.tabletAt = { x: Math.round(W * 0.5) - 8, y: floor - 18, w: 16, h: 10 };
      return;
    }
    if (cfg.outdoor) { // 거리: 하늘 + 지붕들 + 길
      const nt = cfg.win === 'night';
      sky(c, 0, 0, W, floor - 30, cfg.win);
      for (let i = 0; i < 8; i++) { const hx = Math.floor(i * W / 7) - 10, hw = 40 + Math.floor(hash(i, 9) * 20), hh = 30 + Math.floor(hash(i, 11) * 26) + (cfg.alley ? 20 : 0); px(c, hx, floor - 30 - hh, hw, hh, nt ? (i % 2 ? '#3A3550' : '#2F2B45') : (i % 2 ? W8.wood3 : W8.cream2)); px(c, hx - 2, floor - 33 - hh, hw + 4, 4, nt ? '#1E1B2E' : W8.wood0); px(c, hx + 8, floor - 22 - hh, 6, 7, nt && i % 3 ? '#F2C46A' : W8.dusk1); }
      px(c, 0, floor - 30, W, 30, nt ? '#4A4560' : W8.grey1); px(c, 0, floor, W, H - floor, nt ? '#3A3650' : W8.grey0); for (let x = 0; x < W; x += 16) px(c, x, floor + 6, 8, 1, nt ? '#5A5470' : W8.cream);
      if (cfg.lamp) { const lx = Math.round(W * 0.62); px(c, lx, floor - 92, 3, 92, '#1E1B2E'); px(c, lx - 8, floor - 94, 14, 3, '#1E1B2E'); px(c, lx - 8, floor - 91, 6, 3, '#FFD98A'); // 가로등 + 호박빛 원
        for (let y = floor - 88; y < H; y++) for (let x = lx - 70; x < lx + 60; x++) { const d = Math.hypot((x - lx + 5) * 0.8, y - floor + 10); if (d < 70 && (P.bay(x, y) + 0.5) / 16 < (1 - d / 70) * 0.55) px(c, x, y, 1, 1, d < 30 ? '#F2C46A' : '#C98A4A'); } }
      return;
    }
    // 실내 공통: 벽 · 아래 나무 띠 · 바닥(널빤지)
    px(c, 0, 0, W, floor, cfg.wall); for (let y = 6; y < floor - 26; y += 12) for (let x = (y / 12 & 1) * 6; x < W; x += 12) px(c, x, y, 1, 1, W8.cream2 === cfg.wall ? W8.wood3 : W8.cream2);
    px(c, 0, floor - 24, W, 24, cfg.lower); px(c, 0, floor - 24, W, 1, W8.wood0); px(c, 0, floor - 1, W, 1, W8.wood0);
    for (let x = 10; x < W; x += 22) px(c, x, floor - 23, 1, 22, W8.wood1);
    px(c, 0, floor, W, H - floor, cfg.floor); for (let y = floor + 4; y < H; y += 5) px(c, 0, y, W, 1, W8.wood0); for (let i = 0; i < 24; i++) px(c, Math.floor(hash(i, 21) * W), floor + 1 + Math.floor(hash(i, 23) * (H - floor - 2)), 1, 4, W8.wood0);
    const items = cfg.items || [];
    // 가로 화면은 위 0.30H 가 대화창 자리 → 창·칠판·책장은 그 아래(0.33H~)에
    const top = Math.round(H * (P.layout === 'L' ? 0.33 : 0.10)), winW = Math.round(W * 0.24), winH = Math.round(H * (P.layout === 'L' ? 0.27 : 0.32));
    if (items.indexOf('board') >= 0) { // 교실: 칠판(가운데 위) · 창(위 구석)
      const bx = Math.round(W * 0.10), bw = Math.round(W * 0.46), by = top, bh = Math.round(H * (P.layout === 'L' ? 0.26 : 0.28));
      px(c, bx - 3, by - 3, bw + 6, bh + 6, W8.wood0); px(c, bx - 2, by - 2, bw + 4, bh + 4, W8.wood1); px(c, bx, by, bw, bh, W8.board);
      for (let i = 0; i < 40; i++) px(c, bx + Math.floor(hash(i, 31) * bw), by + Math.floor(hash(i, 37) * bh), 2, 1, W8.board2);
      px(c, bx + 8, by + 8, 30, 1, W8.chalk); px(c, bx + 8, by + 13, 22, 1, W8.chalk); px(c, bx + 8, by + 18, 36, 1, W8.chalk); // 분필 글줄
      px(c, bx, by + bh + 2, bw, 2, W8.wood2); px(c, bx + bw - 14, by + bh, 4, 2, W8.chalk); // 분필 받침
      windowAt(c, Math.round(W * 0.66), top, winW, winH, cfg.win);
    } else if (items.indexOf('office') >= 0) {
      windowAt(c, Math.round(W * 0.08), top, Math.round(W * 0.36), winH, cfg.win);
      px(c, Math.round(W * 0.56), top, 50, 26, W8.cream); px(c, Math.round(W * 0.56) + 3, top + 4, 30, 1, W8.grey1); px(c, Math.round(W * 0.56) + 3, top + 9, 40, 1, W8.grey1); // 게시판
      for (let i = 0; i < 3; i++) { const lx = Math.round(W * (0.2 + i * 0.3)); px(c, lx - 10, 0, 20, 2, i === 1 ? W8.lamp : W8.grey1); } // 반쯤 꺼진 천장 등
    } else if (items.indexOf('shelves') >= 0) {
      for (let k = 0; k < 2; k++) { const sx = k ? Math.round(W * 0.62) : Math.round(W * 0.06), sw = Math.round(W * 0.32); for (let r = 0; r < 4; r++) { const sy = top + r * 18; px(c, sx, sy + 18, sw, 2, W8.wood0); for (let i = 0; i < 6; i++) { const ox = sx + 4 + i * Math.floor(sw / 6), oh = 6 + Math.floor(hash(k * 40 + r * 6 + i, 41) * 10); px(c, ox, sy + 18 - oh, 8, oh, [W8.green, W8.dusk0, W8.cream, W8.wood2, W8.night1][Math.floor(hash(r, i + k) * 5)]); } } }
      windowAt(c, Math.round(W * 0.42), top, Math.round(W * 0.16), winH, cfg.win);
    } else if (items.indexOf('kitchen') >= 0) {
      windowAt(c, Math.round(W * 0.40), top, winW, winH, cfg.win);
      px(c, Math.round(W * 0.06), floor - 60, 26, 60, W8.cream); px(c, Math.round(W * 0.06), floor - 40, 26, 1, W8.grey1); // 냉장고
      px(c, Math.round(W * 0.30), floor - 22, Math.round(W * 0.5), 22, W8.wood2); px(c, Math.round(W * 0.30), floor - 24, Math.round(W * 0.5), 2, W8.cream); // 조리대
    } else { // 방·자취방: 창(가운데 위) · 책장 · 침대
      windowAt(c, Math.round(W * 0.40), top, winW, winH, cfg.win);
      if (items.indexOf('shelf') >= 0) { const sx = Math.round(W * 0.06); for (let r = 0; r < 3; r++) { const sy = top + r * 15; px(c, sx, sy + 14, 50, 2, W8.wood0); for (let i = 0; i < 7; i++) px(c, sx + 2 + i * 7, sy + 4 + (i % 3), 5, 10 - (i % 3), [W8.dusk0, W8.green, W8.night1, W8.wood2][(i + r) % 4]); } }
      if (items.indexOf('bed') >= 0) { const bx = Math.round(W * 0.78); px(c, bx, floor - 18, W - bx, 18, W8.wood1); px(c, bx + 2, floor - 22, W - bx, 6, W8.cream); px(c, bx + 6, floor - 26, 18, 6, W8.dusk2); }
    }
    // 책상 + 소품(사람은 그 뒤에 서고 책상 앞판이 다리를 가림): 사람 그리기는 R.drawScene 에서
    R.deskTop = floor - 14;
  };
  R.drawDeskFront = function (c, key, props) {
    const W = P.W, cfg = cfgOf(key), floor = R.floor; if (P.F[keyOf(key)] || cfg.outdoor || R.deskTop == null) return;
    const items = cfg.items || [];
    if (items.indexOf('desks') >= 0 || items.indexOf('office') >= 0) {
      const dw = 56; const x1 = Math.round(W * 0.5) - dw - 4, x2 = Math.round(W * 0.5) + 4;
      desk(c, x1, floor, dw, 14); desk(c, x2, floor, dw, 14);
      if (items.indexOf('office') >= 0) { [[x1, 2], [x2, dw - 22]].forEach(([x, o]) => { px(c, x + o, floor - 30, 20, 14, W8.ink); px(c, x + o + 1, floor - 29, 18, 11, W8.night1); px(c, x + o + 8, floor - 16, 4, 2, W8.ink); }); } // 모니터는 책상 바깥 끝(사람 얼굴을 가리지 않게)
      px(c, x1 + 10, floor - 16, 9, 2, W8.dusk3); px(c, x1 + 10, floor - 16, 9, 1, '#F2C94C'); // 노란(어른판은 검은) 수첩
      if (props.indexOf('tablet') >= 0) R.tabletAt = { x: x2 + 6, y: floor - 21, w: 14, h: 7 };
      if (R.tabletAt) tablet(c, R.tabletAt);
      return;
    }
    // 방·자취방: 책상 하나 + 스탠드
    const dw = 70, x = Math.round(W * 0.5) - Math.round(dw / 2); desk(c, x, floor, dw, 16);
    if (items.indexOf('standlamp') >= 0) { const lx = x + dw - 12; px(c, lx, floor - 34, 2, 18, W8.ink); px(c, lx - 6, floor - 38, 12, 5, W8.dusk0); for (let i = 0; i < 18; i++) for (let j = 0; j <= i; j += 2) px(c, lx - 4 - Math.floor(i / 2) + j, floor - 33 + i, 1, 1, W8.lamp); }
    px(c, x + 8, floor - 18, 9, 2, R.mode === 'adult' ? W8.ink : '#F2C94C');
    if (props.indexOf('tablet') >= 0) { R.tabletAt = { x: x + 26, y: floor - 25, w: 18, h: 9 }; tablet(c, R.tabletAt); }
    else R.tabletAt = { x: x + 26, y: floor - 25, w: 18, h: 9 };
    if (props.indexOf('phone') >= 0) { px(c, x + 48, floor - 18, 5, 2, W8.ink); if (Math.floor(P.now / 300) % 2 === 0) px(c, x + 49, floor - 19, 3, 1, W8.lamp); }
  };
  function tablet(c, r) { // 기기(태블릿/노트북): 짙은 남색 테두리 + 노을빛 화면
    px(c, r.x - 1, r.y - 1, r.w + 2, r.h + 2, C.n2); px(c, r.x, r.y, r.w, r.h, '#3D5A60');
    px(c, r.x, r.y + r.h - 2, r.w, 2, '#6E8C6A'); px(c, r.x + 2, r.y + r.h - 3, r.w - 4, 1, C.l2); px(c, r.x + r.w - 3, r.y + 1, 2, 1, C.l3);
  }
  /** 현실 인물: me(주인공) · jaemin(송재민). 지금은 기존 사람 그림을 자리그림으로(어린이: 어린이 그림 / 어른: 어른 그림) */
  R.actorSpr = function (who) {
    const kid = R.mode === 'kid';
    if (who === 'me') return P.sprOf(kid ? 'v_pack' : 'w1', kid ? 0 : 0.62);
    if (who === 'mom') return P.sprOf(kid ? 'v_apron' : 'p_nurse', 0.08); // 엄마(어른판 윤 팀장) 자리그림
    if (who === 'owner') return P.sprOf('v_cane', 0.55); // 오래뜰 가게 주인 자리그림
    if (who === 'seoyun') return kid ? P.sprOf('seoyun', 0) : P.sprOf('v_basket', 0.6); // 한서윤(어른판 옆자리 선배) 자리그림
    return P.sprOf(kid ? 'v_ball' : 'w2', kid ? 0 : 0.3);
  };
  R.ACTORS = ACTORS;
  /** v5: 현실 장면은 자리그림 배경·사람을 2배로(사람 키 = 화면 높이의 약 30~40%). 정수 배율 그대로 — 반 크기 캔버스에 그린 뒤 2배 */
  R.ZOOM = 2;
  let half = null;
  function drawSceneAt(c) {
    const key = R.bg || 'bg_real_classroom';
    R.drawBg(c, key);
    if (!P.F[keyOf(key)]) {
      const list = R.actors || ACTORS[keyOf(key)] || ACTORS[key] || ['me']; const W = P.W, floor = R.floor;
      const gap = list.length >= 3 ? 30 : 34; const xs = list.length === 1 ? [Math.round(W * 0.5) - 4] : list.map((_, i) => Math.round(W * 0.5 + (i - (list.length - 1) / 2) * gap * (list.length >= 3 ? 1 : 2)));
      const spk = P.dlg ? P.speaking : null; const bob = !P.reduced && P.dlg && !P.dlgDone() && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0;
      list.forEach((a, i) => { if (R.hide && R.hide[a]) return; P.person(c, R.actorSpr(a), xs[i], floor - 6, i * 420, spk === a ? bob : 0, a !== 'me'); });
      R.drawDeskFront(c, key, R.props || []);
    }
  }
  R.drawScene = function (c) {
    const key = R.bg || 'bg_real_classroom'; const Z = P.F[keyOf(key)] ? 1 : R.ZOOM;
    if (Z === 1) drawSceneAt(c);
    else {
      const W0 = P.W, H0 = P.H, SH0 = P.SH; const hw = Math.ceil(W0 / Z), hh = Math.ceil(H0 / Z);
      if (!half || half.width !== hw || half.height !== hh) { half = document.createElement('canvas'); half.width = hw; half.height = hh; }
      const hc = half.getContext('2d'); hc.imageSmoothingEnabled = false; hc.clearRect(0, 0, hw, hh);
      P.W = hw; P.H = hh; P.SH = Math.ceil(SH0 / Z);
      try { drawSceneAt(hc); } finally { P.W = W0; P.H = H0; P.SH = SH0; }
      const sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; c.drawImage(half, 0, 0, hw * Z, hh * Z); c.imageSmoothingEnabled = sm;
      if (R.tabletAt) R.tabletAt = { x: R.tabletAt.x * Z, y: R.tabletAt.y * Z, w: R.tabletAt.w * Z, h: R.tabletAt.h * Z };
      R.floor = R.floor * Z;
    }
    if (P.layout === 'P') px(c, 0, P.SH, P.W, P.H - P.SH, '#3A2E2A');
  };
  /** 현실 장면 화면 객체 */
  R.screen = { field(c) { R.drawScene(c); }, ui() { } };

  // ───────── 게임 기기 테두리 + 시계 표시등 ─────────
  const FR = 2; // 테두리 두께(필드 칸) — 대화창·카드 여백(2칸)과 같음
  R.clockTab = function () { const L = P.layout === 'L'; return { x: L ? P.W - 34 : P.W - 64, y: 0, w: 13, h: 11 }; };
  function frameRect(c, x, y, w, h, clock) {
    const N = '#141A2B', N2 = C.n2, HI = C.n3;
    px(c, x, y, w, FR, N); px(c, x, y + h - FR, w, FR, N); px(c, x, y, FR, h, N); px(c, x + w - FR, y, FR, h, N);
    px(c, x + FR, y + FR - 1, w - 2 * FR, 1, N2); px(c, x + FR - 1, y + FR, 1, h - 2 * FR, N2); px(c, x + w - FR, y + FR, 1, h - 2 * FR, HI); px(c, x + FR, y + h - FR, w - 2 * FR, 1, HI);
    if (!clock) return;
    const t = R.clockTab(); const tx = x + Math.min(t.x, w - t.w - FR - 14), ty = y; // 위쪽 구석 작은 탭: 시계 + 표시등
    px(c, tx, ty, t.w, t.h, N); px(c, tx + 1, ty + t.h - 1, t.w - 2, 1, N2);
    const cx = tx + 6, cy = ty + 5; // 시계 얼굴 7×7
    px(c, cx - 2, cy - 3, 5, 7, C.cream); px(c, cx - 3, cy - 2, 7, 5, C.cream); px(c, cx - 2, cy - 3, 5, 1, C.l3);
    const a = (P.reduced ? 0 : Math.floor(P.now / 1000) % 12) / 12 * Math.PI * 2 - Math.PI / 2; // 초침이 1초마다 한 칸
    px(c, cx, cy, 1, 1, C.n2); px(c, cx + Math.round(Math.cos(a) * 2), cy + Math.round(Math.sin(a) * 2), 1, 1, C.n2); px(c, cx, cy - 2, 1, 2, C.pl1);
    const led = R.rewinding ? (Math.floor(P.now / 200) % 2 ? C.l2 : C.l0) : (P.reduced || Math.floor(P.now / 900) % 2 ? C.m3 : C.m2);
    px(c, tx + t.w - 2, ty + 1, 1, 2, led);
  }
  R.frameRect = frameRect;
  /** 필드 다 그린 뒤(screen.js P.postField): 회색조 → 테두리 → 전환 합성 */
  let tmp = null;
  P.postField = function (c) {
    if (P.gray) grayify(c, P.gray);
    const T = R.trans;
    if (T) { // 전환 중: 지금 그린 필드(게임) 둘레를 현실 장면으로 덮고, 기기 사각형만 남김
      if (!tmp || tmp.width !== P.W || tmp.height !== P.H) { tmp = document.createElement('canvas'); tmp.width = P.W; tmp.height = P.H; }
      const tc = tmp.getContext('2d'); tc.clearRect(0, 0, P.W, P.H); R.drawScene(tc);
      const r = T.rect(T.k);
      tc.clearRect(r.x, r.y, r.w, r.h);
      c.drawImage(tmp, 0, 0);
      frameRect(c, r.x - FR, r.y - FR, r.w + 2 * FR, r.h + 2 * FR, T.k > 0.85);
      return;
    }
    if (R.frameOn) frameRect(c, 0, 0, P.W, P.H, !(P.ROOM && P.ROOM.shown && P.ROOM.shown())); // 2·3장 실내 무대: 작은 시계 탭은 숨김(창밖 달·벽 별 시계와 겹침)
  };
  function grayify(c, k) {
    const d = c.getImageData(0, 0, P.W, P.H), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const g = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11; const v = Math.round(g * 0.92 + 14); a[i] += (v - a[i]) * k; a[i + 1] += (v - a[i + 1]) * k; a[i + 2] += (v - a[i + 2]) * k; }
    c.putImageData(d, 0, 0);
  }
  /** 전환 연출. dir 'in' = 현실→게임(줌인), 'out' = 게임→현실(물러남). 그 동안 P.scene 은 게임 장면이어야 함 */
  R.zoom = function (dir, ms) {
    ms = P.reduced ? 1 : (ms || 700);
    const H = P.H; const full = { x: FR, y: FR, w: P.W - 2 * FR, h: H - 2 * FR };
    const small = () => { const t = R.tabletAt || { x: Math.round(P.W / 2) - 9, y: Math.round(H * 0.7), w: 18, h: 10 }; return t; };
    const lerp = (a, b, k) => Math.round(a + (b - a) * k);
    R.frameOn = false;
    R.trans = { k: 0, rect: k => { const s0 = small(); const e = P.ease.io(dir === 'in' ? k : 1 - k); return { x: lerp(s0.x, full.x, e), y: lerp(s0.y, full.y, e), w: lerp(s0.w, full.w, e), h: lerp(s0.h, full.h, e) }; } };
    return P.tween(ms, k => { R.trans.k = k; }).then(() => { R.trans = null; R.frameOn = dir === 'in'; });
  };

  // ───────── 대본 쪽 → 대화창 쪽 ─────────
  /** entries: SCRIPT_V4 항목 배열(쪽만 씀). opt: {nick, rows?} → P.say 의 pages */
  R.pages = function (entries, opt) {
    opt = opt || {}; const nick = opt.nick || '';
    const box = P.dlgBox(); const rows = box.rows;
    const u = P.u, t = P.t;
    // v5.3: 주인공 이름 고정('지우', flow.js G.HERO_NAME) — {별명} 뒤 조사를 받침에 맞춤(이/가·은/는·을/를·과/와·이야/야·이에요/예요·아/야)
    const JN = (j) => { const B = nickBat(); const T = { '이': B ? '이' : '가', '가': B ? '이' : '가', '은': B ? '은' : '는', '는': B ? '은' : '는', '을': B ? '을' : '를', '를': B ? '을' : '를', '과': B ? '과' : '와', '와': B ? '과' : '와', '이야': B ? '이야' : '야', '야': B ? '이야' : '야', '이에요': B ? '이에요' : '예요', '예요': B ? '이에요' : '예요', '아': B ? '아' : '야' }; return T[j] || j; };
    const nickBat = () => { const z = nick ? nick.charCodeAt(nick.length - 1) : 0; return z >= 0xAC00 && z <= 0xD7A3 && (z - 0xAC00) % 28 !== 0; };
    const fillNick = s => String(s || '').replace(/\{별명\}(이에요|예요|이야|이|가|은|는|을|를|과|와|아|야)?(?=[\s.,!?…"”'’)]|$)/g, (m, j) => nick + (j ? JN(j) : '')).split('{별명}').join(nick);
    const nameOf = w => String(w).replace(/^주인공/, nick); // '주인공(메시지)' → '별명(메시지)'
    // v5.3: 해설·속마음 속 '주인공(이/가·은/는·을/를·과/와)' → 별명 + 맞는 조사(연출 엔진 D.nickify 와 같은 규칙). 대사(따옴표) 안은 그대로
    const nb = nick ? nick.charCodeAt(nick.length - 1) : 0; const bat = nb >= 0xAC00 && nb <= 0xD7A3 && (nb - 0xAC00) % 28 !== 0;
    const JO = { '이': bat ? '이' : '가', '가': bat ? '이' : '가', '은': bat ? '은' : '는', '는': bat ? '은' : '는', '을': bat ? '을' : '를', '를': bat ? '을' : '를', '과': bat ? '과' : '와', '와': bat ? '과' : '와' };
    const nickify = s => (nick ? String(s).replace(/주인공(이|가|은|는|을|를|과|와)?/g, (m, j) => nick + (j ? JO[j] : '')) : s);
    const out = [];
    (entries || []).forEach(e => {
      if (!e || !e.lines) return;
      const speaker = e.speaker ? nameOf(e.speaker) : null;
      const faced = !!(e.speaker && P.faceName(P.spkKey(e.speaker)) && P.layout === 'L'); // 얼굴창이 있으면 그 폭만큼 줄을 좁힘(글은 그대로, 쪽만 더 나뉨)
      const maxW = Math.floor((box.w - 2 * P.WB * u - 12 * u - (faced ? (P.FACE + 6) * u : 0)) / t);
      const groups = e.lines.map((ln, i) => {
        const w = e.who && e.who[i]; let text = fillNick(ln);
        const inner = /^["“]\(속\)\s*/.test(text); if (inner) text = text.replace(/^(["“])\(속\)\s*/, '$1'); // 속마음: '(속)' 글자는 숨기고 다른 색
        if (inner || !/^["“]/.test(text)) text = nickify(text);
        const pre = w && e.speaker && w !== e.speaker ? nameOf(w) + ': ' : '';
        const narr = !w && speaker && !/^["“]/.test(text);
        const wr = P.wrap(pre + text, maxW);
        return wr.map((s, j) => ({ s, pre: j === 0 ? [...pre].length : 0, col: inner ? 'inner' : narr ? 'narr' : null }));
      });
      let cur = [];
      const flush = () => { if (cur.length) { out.push({ who: speaker ? 'npc' : null, name: speaker, spk: e.speaker || null, rows: cur, text: cur.map(r => r.s).join(' ') }); cur = []; } };
      groups.forEach(g => {
        if (cur.length && cur.length + g.length > rows) flush();
        if (g.length > rows) { for (let k = 0; k < g.length; k += rows) { cur = g.slice(k, k + rows); flush(); } return; }
        cur = cur.concat(g);
      });
      flush();
    });
    return out;
  };
})();
