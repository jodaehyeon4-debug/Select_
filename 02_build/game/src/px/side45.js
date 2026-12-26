/* 선택: 마음이 머무는 갈래 v5.2 — 4장 「자정의 동쪽 마을」 등불 무대 · 5장 「새벽 직전 안개 능선」 선로지기 열쇠 무대
 * side.js 에 걸린 고리만 씀: P.STAGE_X[kind](무대 세우기) · st.drawX(선로·소품) · st.itemsX(깊이 순서 소품) · st.fitBoxes(구도 상자)
 *   · P.THEME_X/THEME_TOP(팔레트) · P.backSky(하늘 뒤: 5장 분홍 지평선) · P.backFar(언덕 앞: 4장 정전 마을 창불, 5장 안개 띠·새벽리역 지붕).
 * 그림은 모두 코드 손 도트(정수 칸, 디더 2단). 사람 축척(어른 36·어린이 29·시우 26)은 side.js 스프라이트 그대로.
 * 상태(SV): villageLit(4장 켜진 창 수, 큰 창 = 고른 갈림길, 작은 창 = 망설임 때 시우 손전등), dawnBase(5장 문항마다 밝아지는 새벽 0..1), keyTags(잠금함 꼬리표). */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL, SV = P.SV;
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const blink = (ms) => P.reduced || Math.floor(P.now / ms) % 2 === 0;
  P.STR45 = { hold: '꾹 눌러 잠그기', holdKey: 'Enter를 꾹 눌러 잠가요', holdTap: '화면을 꾹 눌러 잠가요', holdMouse: '마우스를 꾹 눌러 잠가요', holdMore: '조금 더 길게 꾹!', holdBack: '다시 고르기', lockOk: '딸깍', hang: '딸랑', light: '등불' };

  // ───────── 팔레트: 4장 자정 정전(바탕 #141A2B~#24304A) · 5장 새벽 직전(남보라 → 분홍) ─────────
  P.THEME_X = {
    midnight: { sky: [[0.16, 0.2, 0.3], [10, 14, 30]], hills: [[0.2, 0.24, 0.34], [8, 12, 26]], field: [[0.28, 0.32, 0.44], [6, 8, 20]], ground: [[0.34, 0.38, 0.5], [4, 6, 16]] },
    predawn: { sky: [[0.5, 0.42, 0.6], [34, 26, 60]], hills: [[0.42, 0.38, 0.54], [22, 18, 48]], field: [[0.46, 0.46, 0.7], [14, 12, 40]], ground: [[0.5, 0.52, 0.78], [18, 14, 42]] },
  };
  P.THEME_TOP = { midnight: '#141A2B', predawn: '#2C2E54' };

  // ───────── 배경 고리 ─────────
  P.backSky = function (c, gy, cam) {
    if (P.sideTheme === 'midnight') { // 별(먹색 하늘에 크림·하늘색 점, 천천히 깜빡)
      for (let i = 0; i < 34; i++) { const x = Math.floor(hash(i, 91) * P.W), y = Math.floor(hash(i, 93) * (gy - 30)); if (P.reduced || Math.floor(P.now / 1100 + hash(i, 7) * 5) % 5) px(c, x, y, 1, 1, i % 6 ? C.sk2 : C.cream); }
      return;
    }
    if (P.sideTheme === 'predawn') { // 언덕 너머로 번지는 새벽빛(층층이, 문항마다·시간이 흐를수록 높고 짙게)
      const k = Math.min(1, (SV.dawnBase || 0) * 0.45 + (SV.dawnK || 0) * 0.55), top = gy - 24, h = Math.round(34 + 58 * k); c.save();
      [['#B98A9C', 1], ['#D9A0A8', 0.72], ['#E9B8B3', 0.46], ['#F7C99A', 0.24]].forEach(([col, q]) => { const hh = Math.round(h * q); for (let y = 0; y < hh; y += 2) { c.globalAlpha = (0.16 + 0.34 * k) * (1 - y / hh * 0.7); px(c, 0, top - y, P.W, 2, col); } }); c.restore();
    }
  };
  /** (옛 방식, 안 씀) 5장 새벽빛: 들판 그림(나무)이 하늘·언덕 겹을 다 가려 지평선 띠가 화면에 안 보였음 → 들판 앞(땅 뒤)에, 장면 위쪽에서 번져 내려오는 분홍 디더 띠로.
   *  문항마다 조금씩(dawnBase) + 고르는 동안 시간이 흐를수록(dawnK) 짙어지고 아래로 내려옴. 가로 화면은 카드 사이·시계 자리·꾹 누르기 때, 세로 화면은 늘 보임 */
  function dawnBand(c, gy) {
    const k = Math.min(1, (SV.dawnBase || 0) * 0.35 + (SV.dawnK || 0) * 0.65); const h = Math.round(gy * (0.14 + 0.5 * k)); const cols = ['#E9B8B3', '#D9A0A8', '#B98A9C'];
    for (let y = 0; y < h; y++) { const t = y / h; const dens = (1 - t) * (0.2 + 0.6 * k) * 16; c.fillStyle = cols[Math.min(2, Math.floor(t * 3))]; for (let x = 0; x < P.W; x++) if (P.bay(x, y) < dens) c.fillRect(x, y, 1, 1); }
  }
  P.backNear = function (c, gy, cam) { if (P.sideTheme === 'midnight') village(c, gy, cam); };
  /** 4장 배경: 연출 담당이 그린 동촌역(정전) 하늘 bg_st4_sky(시차 0.2) + 역사·가로등 bg_st4_main 윗부분(승강장 윗줄 112줄까지, 시차 0.5) — 연출의 4장 열기와 이어짐.
   *  연출 세계의 발 줄 y=150 → 우리 땅 윗줄(gy)에 승강장 윗줄(112)을 맞춤. 그림이 없으면 false(기존 들판 배경) */
  function tileRep(c, name, offX, y, rows) { const art = window.Director && Director.paintBG && Director.paintBG('bg_' + name); const f = art ? [0, name === 'st4_main' ? 38 : 0, art.width, art.height] : P.F[name], src = art || P.img; if (!f) return false; const w = f[2]; let x = -(((Math.floor(offX) % w) + w) % w); for (; x < P.W; x += w) c.drawImage(src, f[0], f[1], w, rows || f[3], x, y, w, rows || f[3]); return true; }
  // v5.3: 2장(초저녁 송정 신호소) bg_sj_* · 3장(깊은 밤 저울리역) bg_jr_* 도 연출 장 열기 그림으로 — 발 줄 y=150 을 우리 땅 윗줄(gy)에 맞춤, 시차 하늘 0.2 · 본 겹 0.5
  const BACK23 = { evening: ['sj_sky', 'sj_main', '#141A30'], night: ['jr_sky', 'jr_main', '#0A1E24'] }; // 셋째 값 = 그 하늘 그림 맨 윗줄 색(새 색 아님)
  P.backReplace = function (c, gy, cam) {
    const b23 = BACK23[P.sideTheme];
    if (b23 && P.F[b23[0]] && P.F[b23[1]]) {
      const skyY = gy + 26 - 150; if (skyY > 0) px(c, 0, 0, P.W, skyY + 1, b23[2]);
      tileRep(c, b23[0], cam * 0.2, skyY);
      tileRep(c, b23[1].replace('main', 'mid'), cam * 0.35, gy - 150, 151);
      tileRep(c, b23[1], cam * 0.5, gy - 150, 151);
      return true;
    }
    if (P.sideTheme !== 'midnight' || !P.F.st4_sky || !P.F.st4_main) return false;
    const skyY = gy + 26 - 150; if (skyY > 0) px(c, 0, 0, P.W, skyY + 1, '#0F1424');
    tileRep(c, 'st4_sky', cam * 0.2, skyY);
    P.backSky(c, gy, cam); // 별 몇 개 더(깜빡)
    village(c, gy, cam); // 켜지는 창(결과 흔적)
    tileRep(c, 'st4_main', cam * 0.5, gy - 112, 113);
    return true;
  };
  function village(c, gy, cam) {
    { // 정전된 동촌 마을 집 실루엣(언덕과 들판 사이, 시차 0.25) + 창: 켜진 창 수 = SV.villageLit
      const lit = SV.villageLit || 0, small = SV.villageSmall || 0; const off = cam * 0.25; const n = Math.ceil(P.W / 46) + 2; const start = Math.floor(off / 46) - 1;
      for (let j = start; j < start + n; j++) {
        const x = Math.round(j * 46 - off), w = 18 + Math.floor(hash(j, 3) * 8), h = 12 + Math.floor(hash(j, 5) * 9), y = gy - 2 - h;
        px(c, x, y, w, h + 2, '#1A2036'); for (let r = 0; r < 6; r++) px(c, x - 1 + r, y - r, w + 2 - 2 * r, 1, '#1A2036'); // 몸통 + 지붕(계단)
        const order = Math.floor(hash(j, 13) * 12); // 이 집 창이 켜지는 차례
        const on = order < lit, sm = !on && order < lit + small; const wx = x + 4, wy = y + 4;
        px(c, wx, wy, 4, 4, on ? '#F7C77E' : sm ? '#C9A85C' : '#2A3150'); if (on) { px(c, wx, wy, 4, 1, '#FBE3A6'); P.glow(c, wx + 2, wy + 2, 6, '#F7C77E', 0.18); }
        if (w > 21) px(c, x + w - 8, wy, 4, 4, '#2A3150');
      }
    }
  }
  P.backFar = function (c, gy, cam) {
    if (P.sideTheme === 'predawn') { // 안개 띠(능선 아래) + 오른쪽 멀리 새벽리역 지붕(시차 0.2)
      const rx = Math.round(P.W * 0.9 - cam * 0.2) % (P.W * 3); if (rx > -30 && rx < P.W + 30) { const y = gy - 30; px(c, rx - 12, y, 24, 10, '#4A4468'); for (let r = 0; r < 5; r++) px(c, rx - 14 + r, y - 1 - r, 28 - 2 * r, 1, '#3A3458'); px(c, rx - 2, y + 3, 4, 3, '#E9B8B3'); }
      if (P.mist) P.mist(c, gy - 6, cam * 0.3, 0.5);
    }
  };

  // ───────── 장 시간 표시 ─────────
  /** 4장: 등불 심지가 줄어듦 — frac 1 = 심지 길고 빛이 큼, 0 = 짧아져 빛 반경 40%(꺼지지는 않음) */
  P.wickClock = function (c, cx, cy, frac) {
    px(c, cx - 12, cy - 15, 25, 25, C.n2); px(c, cx - 11, cy - 14, 23, 23, C.lb); // 어두운 판(0초부터 보임, 밝은 배경에서도 읽힘)
    const r = Math.round(4 + 7 * (0.4 + 0.6 * frac)); P.glow(c, cx, cy + 1, r, '#F7C77E', 0.32);
    px(c, cx - 4, cy - 9, 9, 2, C.n2); px(c, cx - 1, cy - 12, 3, 3, C.n2); // 손잡이·뚜껑
    px(c, cx - 5, cy - 7, 11, 13, C.n2); px(c, cx - 4, cy - 6, 9, 11, '#3A4A70'); px(c, cx - 5, cy + 6, 11, 2, C.n2);
    const wick = Math.max(1, Math.round(5 * frac)); px(c, cx, cy + 4 - wick, 1, wick, '#E8DCC4'); // 심지
    const fh = 2 + Math.round(3 * frac); px(c, cx - 1, cy + 3 - wick - fh, 3, fh, '#F2A65A'); px(c, cx, cy + 2 - wick - fh, 1, fh, '#FBE3A6');
    if (SV.lamp && SV.lamp.last5 && !P.reduced && Math.floor(P.now / 300) % 2) px(c, cx - 2, cy + 3 - wick - fh, 5, 1, '#FBE3A6');
  };
  /** 5장: 해가 능선 위로 차오름 — frac 1 = 해가 능선에 걸려 있음, 0 = 다 차오름(시간 끝).
   *  0초부터 읽히게: 어두운 판 + 해가 처음부터 능선 위로 조금 보임 + 오른쪽에 빈 눈금 다섯 칸(아래에서부터 참) */
  P.dawnClock = function (c, cx, cy, frac) {
    const k = Math.max(0, Math.min(1, 1 - frac)); const w = 22, L0 = cx - 15;
    px(c, cx - 17, cy - 13, 35, 27, C.n2); px(c, cx - 16, cy - 12, 33, 25, '#2C2E54'); // 어두운 판(새벽 직전 하늘색)
    const fill = Math.round(k * 16); for (let y = 0; y < fill; y++) px(c, L0, cy + 7 - y, w, 1, y < fill * 0.45 ? '#E9B8B3' : y < fill * 0.8 ? '#D9A0A8' : '#B98A9C'); // 분홍빛이 아래에서부터 차오름
    const last = SV.lamp && SV.lamp.last5 && !P.reduced && Math.floor(P.now / 300) % 2;
    const sx = L0 + 11, sy = cy + 6 - Math.round(k * 12); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = x * x + y * y; if (d <= 17) px(c, sx + x, sy + y, 1, 1, d > 10 ? (last ? '#FBE3A6' : '#F2A65A') : '#FBE3A6'); } // 해
    for (let x = 0; x < w; x++) { const h = 3 + Math.round(2 * Math.sin((x + 3) / 3.6)); px(c, L0 + x, cy + 9 - h, 1, h + 3, '#1E1A2E'); px(c, L0 + x, cy + 9 - h, 1, 1, '#4A4468'); } // 능선(해를 아래에서 가림)
    const lit = Math.min(5, Math.floor(k * 5 + 0.001)); for (let i = 0; i < 5; i++) { const ty = cy + 8 - i * 4; px(c, cx + 10, ty - 2, 5, 3, '#1E1A2E'); px(c, cx + 11, ty - 1, 3, 1, i < lit ? '#FBE3A6' : '#4A4468'); } // 눈금 다섯 칸(빈 칸도 처음부터 보임)
  };

  // ───────── 공통: 세 갈래 선로(곡선) ─────────
  function threePaths(st, o, curveLen, gap) {
    const { X0, PL, tr, curve, GAP, YM } = o; const g3 = gap || (PL ? GAP : 26); st.g3 = g3; st.straight = null; st.byAdj = 8; st.curve = curveLen;
    ['up', 'mid', 'down'].forEach(sd => { if (!tr[sd]) return; const dy = sd === 'up' ? -g3 : sd === 'down' ? g3 : 0; st.paths[sd] = dy ? curve(YM, YM + dy, 0, curveLen) : () => YM; });
    if (!st.paths.mid) st.paths.mid = () => YM; st.hasMid = !!tr.mid;
    st.ys = { up: YM - g3, mid: YM, down: YM + g3 };
  }
  function drawRails(c, st, pv, x0) {
    const BY = P.BY, cam = SV.cam;
    ['up', 'mid', 'down'].forEach(sd => {
      if (sd === 'mid' && !st.hasMid) return; if (!st.paths[sd]) return;
      P.drawTrack(c, st.paths[sd], st.X0, st.branchEnd, pv ? (pv === sd ? { flow: x0 } : { dim: true }) : null);
      const bx = Math.round(st.branchEnd - cam), by = BY + Math.round(st.paths[sd](st.branchEnd)); px(c, bx - 1, by - 9, 3, 9, C.w0 || '#3A2E3E'); px(c, bx - 3, by - 10, 7, 2, C.l1);
    });
    if (!st.hasMid) { const f = st.paths.mid; P.drawTrack(c, f, st.X0 - 2, st.X0 + 8, null); }
    const bs = st.blade || (pv && SV.pvK > 0.5 ? pv : null); if (bs && st.paths[bs]) { const f = st.paths[bs]; const n = st.keyStage && !st.blade ? 3 + Math.round(9 * Math.max(0.25, st.keyTurn || 0)) : 12; for (let i = 0; i < n; i++) { const wx = st.X0 + i; const y = Math.round(f(wx)) + BY; px(c, Math.round(wx - cam), y + 1, 1, 1, C.l4); px(c, Math.round(wx - cam), y - 3, 1, 1, C.l3); } }
  }

  // ───────── 4장 등불 ─────────
  /** 마을 집(30×21: 벽 30×14 + 지붕 7줄) — 갈래 끝 선로 뒤. 왼쪽 문 · 가운데 문패(9×9 그림) · 오른쪽 창(꺼짐 / 미리 보기 = 어스름 / 켜짐)
   *  사람(29~36칸) 곁에서도 읽히게 벽을 땅보다 밝게, 문패 그림은 줄이지 않고 그대로 */
  const HOUSE_HW = 15;
  function house(c, x, y, lit, pvOn, icon) {
    const w = 30, h = 14; const x0 = x - HOUSE_HW, y0 = y - h;
    for (let r = 0; r < 7; r++) px(c, x0 - 2 + r, y0 - 1 - r, w + 4 - 2 * r, 1, r === 6 ? '#6A5C8F' : '#2E2640'); // 지붕(계단) + 용마루 밝은 줄
    px(c, x0 - 2, y0 - 1, w + 4, 1, '#1E1A2E'); // 처마 그림자
    px(c, x0, y0, w, h, lit ? '#6E5A78' : pvOn ? '#5A5278' : '#4A4468'); px(c, x0, y0, w, 1, lit ? '#8E7690' : '#5E5880'); px(c, x0, y0 + h - 1, w, 1, '#2A2238'); // 벽
    px(c, x0 - 1, y0, 1, h, '#1E1A2E'); px(c, x0 + w, y0, 1, h, '#1E1A2E');
    px(c, x0 + 2, y0 + 5, 5, 9, '#241E34'); px(c, x0 + 5, y0 + 9, 1, 1, '#A87A2C'); // 문
    px(c, x0 + 9, y0 + 1, 11, 11, '#1E1A2E'); px(c, x0 + 10, y0 + 2, 9, 9, '#2A2440'); // 문패 판
    const g = icon && SIGN9[icon]; if (g) g.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'k') px(c, x0 + 10 + i, y0 + 3 + j, 1, 1, lit || pvOn ? '#FBE3A6' : '#B8AED0'); }));
    px(c, x0 + 22, y0 + 3, 6, 7, '#1E1A2E'); px(c, x0 + 23, y0 + 4, 4, 5, lit ? '#F7C77E' : pvOn ? '#C9A85C' : '#2A3150'); px(c, x0 + 22, y0 + 6, 6, 1, '#1E1A2E'); // 창(가로 창살)
    if (lit) { px(c, x0 + 23, y0 + 4, 4, 1, '#FBE3A6'); P.glow(c, x0 + 25, y0 + 6, 10, '#F7C77E', 0.22); for (let i = 0; i < 6; i++) if (i % 2 === 0) px(c, x0 + 22 + i, y0 + h + 1, 1, 1, '#C9A85C'); } // 켜진 창: 빛 웅덩이 + 땅에 비친 빛
  }
  const SIGN9 = { // 문패(5×5로 줄여 지붕 위에): side.js SIGN 과 같은 이름
    bell: ['....k....', '...kkk...', '..kkkkk..', '..kkkkk..', '.kkkkkkk.', 'kkkkkkkkk', '....k....', '.........', '.........'],
    door: ['.kkkkkkk.', '.k.....k.', '.k.....k.', '.k.....k.', '.k....kk.', '.k.....k.', '.kkkkkkk.', '.........', '.........'],
    hand: ['..k.k.k..', '.kkkkkkk.', '.kkkkkkk.', '.kkkkkkkk', '.kkkkkkkk', '..kkkkkk.', '..kkkkk..', '.........', '.........'],
    link: ['.kkk.kkk.', 'k..kk..k', 'k..kk..k', 'k..kk..k', '.kkk.kkk.', '.........', '.........', '.........', '.........'],
    heart: ['.kk...kk.', 'kkkk.kkkk', 'kkkkkkkkk', 'kkkkkkkkk', '.kkkkkkk.', '..kkkkk..', '...kkk...', '....k....', '.........'],
    house: ['....k....', '...kkk...', '..kkkkk..', '.kkkkkkk.', 'kkkkkkkkk', '.k.kk..k.', '.k.kk..k.', '.kkkkkkk.', '.........'],
    talk: ['.kkkkkkk.', 'k.......k', 'k.k.k.k.k', 'k.......k', '.kkkk.kk.', '....kk...', '...k.....', '.........', '.........'],
    box: ['.kkkkkkk.', 'kkkkkkkkk', 'k...k...k', 'k...k...k', 'k.......k', 'kkkkkkkkk', '.........', '.........', '.........'],
    pill: ['...kkk...', '..k...k..', '..kkkkk..', '..kkkkk..', '..kkkkk..', '..kkkkk..', '...kkk...', '.........', '.........'],
    walk: ['....kk...', '....kk...', '...kkkk..', '..k.kk.k.', '....kk...', '...k..k..', '..k....k.', '.........', '.........'],
    bridge: ['.........', 'k.k.k.k.k', 'kkkkkkkkk', 'k...k...k', 'kkk...kkk', 'k.......k', 'k.......k', '.........', '.........'],
    arrow: ['....k....', '...kkk...', '..kkkkk..', '.kkkkkkk.', '...kkk...', '...kkk...', '...kkk...', '.........', '.........'],
  };
  /** 신호 기둥: 기둥 + 고리 셋(▲ 위 갈래 · ● 가운데 · ▼ 아래). 걸린 고리엔 등불 */
  function post(c, st, x, y, pv) {
    const f = P.F.signal3; if (f) { const lit = st.hung || pv; const k = lit === 'up' ? 1 : lit === 'mid' ? 2 : lit === 'down' ? 3 : 0; const fw = Math.floor(f[2] / 4); c.drawImage(P.img, f[0] + k * fw, f[1], fw, f[3], x - 8, y - f[3], fw, f[3]); return; } // 연출 담당 그림(세 기둥·고리 ▲●▼, 4칸)
    px(c, x - 1, y - 40, 3, 40, '#4A4060'); px(c, x, y - 40, 1, 40, '#6A5C8F'); px(c, x - 3, y - 1, 7, 2, '#2A2238');
    const hooks = st.hooks; Object.keys(hooks).forEach(sd => { const hy = y + hooks[sd]; const on = pv === sd || st.hung === sd; px(c, x + 1, hy, 7, 1, '#4A4060'); for (let a = 0; a < 10; a++) { const an = a / 10 * Math.PI * 2; px(c, Math.round(x + 8 + Math.cos(an) * 2), Math.round(hy + 3 + Math.sin(an) * 2), 1, 1, on ? '#F7C77E' : '#A87A2C'); }
      const tag = sd === 'up' ? [[0, 0], [-1, 1], [0, 1], [1, 1]] : sd === 'down' ? [[-1, 0], [0, 0], [1, 0], [0, 1]] : [[0, 0], [1, 0], [0, 1], [1, 1]]; tag.forEach(([dx, dy]) => px(c, x - 4 + dx, hy + 1 + dy, 1, 1, on ? '#FBE3A6' : '#8E7FB0')); });
  }
  /** 손에 든(또는 고리에 건) 등불: 9×12 + 빛. r = 빛 반경 */
  function lantern(c, x, y, r, flick) {
    if (r > 0) P.glow(c, x, y + 2, r, '#F7C77E', flick ? 0.16 : 0.26);
    px(c, x - 1, y - 7, 3, 1, '#1E1A2E'); px(c, x - 3, y - 6, 7, 1, '#1E1A2E'); px(c, x - 3, y - 5, 7, 9, '#1E1A2E'); px(c, x - 2, y - 4, 5, 7, flick && blink(120) ? '#C98A4A' : '#F7C77E'); px(c, x - 1, y - 3, 3, 4, '#FBE3A6'); px(c, x - 3, y + 4, 7, 1, '#1E1A2E');
  }
  /** 빛 원뿔(코드, 디더 2단): (ax,ay) → (bx,by) 반폭 hw */
  function cone(c, ax, ay, bx, by, hw, str) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1; const nx = -dy / L, ny = dx / L;
    const minX = Math.floor(Math.min(ax, bx) - hw), maxX = Math.ceil(Math.max(ax, bx) + hw), minY = Math.floor(Math.min(ay, by) - hw), maxY = Math.ceil(Math.max(ay, by) + hw);
    c.save(); c.fillStyle = '#F7C77E'; // 등불 빛줄기: 점무늬 대신 가운데가 밝은 세 겹, 멀수록 옅게
    for (let y = Math.max(0, minY); y <= Math.min(P.H, maxY); y++) for (let x = Math.max(0, minX); x <= Math.min(P.W, maxX); x++) {
      const rx = x - ax, ry = y - ay; const t = (rx * dx + ry * dy) / (L * L); if (t < 0.05 || t > 1.05) continue; const off = Math.abs(rx * nx + ry * ny); const w = hw * t + 1; if (off > w) continue;
      c.globalAlpha = Math.min(0.6, (off / w < 0.35 ? 0.34 : off / w < 0.7 ? 0.22 : 0.11) * (str || 1) * (1.15 - Math.round(t * 5) / 5 * 0.55)); c.fillRect(x, y, 1, 1);
    }
    c.restore();
  }
  const RING3 = { up: [8, 3], mid: [24, 9], down: [40, 15] }; // signal3 칸 안 고리 자리
  function lampSrc(st) { // 지금 등불이 있는 곳(월드 좌표): 걸었으면 고리, 아니면 광차 앞머리 위
    if (st.hung) { const r = P.F.signal3 && RING3[st.hung]; return r ? { x: st.post.x - 8 + r[0], y: st.post.y - 44 + r[1] + 9 } : { x: st.post.x + 8, y: st.post.y + st.hooks[st.hung] + 9 }; }
    const car = SV.car; return car ? { x: car.x - 7, y: car.y - 45, pole: car.y - 11 } : { x: st.X0 - 40, y: P.YM - 45 }; // 주인공이 장대 끝에 높이 든 등불(동승 인물 얼굴을 가리지 않게 머리 위)
  }
  P.STAGE_X = P.STAGE_X || {};
  P.STAGE_X.lamp = function (st, o) {
    const { X0, PL, W, YM } = o; const C2 = PL ? 56 : 80; threePaths(st, o, C2, 30); st.lamp45 = true; // 갈래 간격 30: 가운데 집(21칸) 지붕이 위 갈래 선로에 닿지 않게
    const sig = !!P.F.signal3; const stopFlat = X0 + C2 + 19; // 광차가 곡선을 다 지나 평평한 곳에 서는 자리
    const hx = stopFlat + P.CARHALF + (PL ? HOUSE_HW - 8 : HOUSE_HW + 3); // 가로: 광차가 집 바로 앞(3칸 띄움)에 서서 집·켜진 창을 가리지 않음 / 세로(좁음): 문 쪽만 살짝 겹침(문패·창은 보임)
    st.houses = {}; ['up', 'mid', 'down'].forEach(sd => { if (o.tr[sd]) st.houses[sd] = { x: hx, y: st.ys[sd] - 3, icon: o.tr[sd].sign }; });
    st.houseStop = () => stopFlat;
    st.branchEnd = hx + HOUSE_HW + (PL ? 2 : 6); st.end = Math.max(st.branchEnd + 20, X0 + Math.round(W * 0.66) + 60);
    st.post = { x: sig ? X0 - (PL ? 40 : 44) : X0 - 6, y: YM - 5 }; st.hooks = {}; ['up', 'mid', 'down'].forEach((sd, i) => { if (o.tr[sd]) st.hooks[sd] = -36 + i * 7; });
    st.stopX = X0 - (sig ? (PL ? 52 : 58) : 30) - P.CARHALF;
    st.fitBoxes = [{ x0: st.post.x - 8, x1: st.post.x + 40, top: st.post.y - 46, bot: st.post.y + 2 }, { x0: st.stopX - 12, x1: st.stopX, top: YM - 56, bot: YM }]
      .concat(Object.keys(st.houses).map(sd => { const h = st.houses[sd]; return { x0: h.x - HOUSE_HW - 2, x1: h.x + HOUSE_HW + 2, top: h.y - 23, bot: h.y + 4 }; }));
    st.flies = [0, 1, 2, 3, 4, 5].map(i => ({ x: X0 - 60 + hash(i, 21) * 220, y: YM - 50 + hash(i, 23) * 60, p: hash(i, 25) * 6.28 }));
    st.drawX = function (c, st2, pv) { drawRails(c, st2, pv, st2.X0); };
    st.itemsX = function (items, st2, pv, cx) {
      const BY = P.BY, cam = SV.cam; const c = cx;
      const src = () => { const s = lampSrc(st2); return { x: Math.round(s.x - cam), y: BY + Math.round(s.y), pole: s.pole != null && !st2.hung ? BY + Math.round(s.pole) : null }; };
      // 빛 원뿔은 맨 뒤(땅·선로 위, 집·사람·광차 뒤): 미리 보기 = 그 집으로, 건 뒤 = 고리에서 그 집으로 — 사람 얼굴·광차를 점으로 덮지 않음
      items.push({ y: -1e6, draw: () => { const tgt = st2.hung || pv; if (!tgt || !st2.houses[tgt]) return; const s = src(), h = st2.houses[tgt]; cone(c, s.x, s.y + 2, Math.round(h.x - cam), BY + h.y - 8, 13, st2.hung ? 1 : 0.8); } });
      Object.keys(st2.houses).forEach(sd => { const h = st2.houses[sd]; items.push({ y: h.y - 4, draw: () => house(c, Math.round(h.x - cam), BY + h.y, st2.lit === sd, pv === sd || st2.hung === sd, h.icon) }); });
      items.push({ y: st2.post.y, draw: () => post(c, st2, Math.round(st2.post.x - cam), BY + st2.post.y, pv) });
      // 등불(앞): 장대 끝에 높이 든 등불. 빛 반경은 심지(시간)에 따라 100% → 40%
      items.push({ y: P.YM + 40, draw: () => {
        const s = src(); const frac = SV.lamp ? SV.lamp.frac : 1; const r = Math.round(15 * (0.4 + 0.6 * frac));
        if (s.pole != null) { px(c, s.x, s.y + 5, 1, s.pole - s.y - 5, '#1E1A2E'); px(c, s.x + 1, s.y + 5, 1, s.pole - s.y - 5, '#6B4A3A'); } // 장대
        lantern(c, s.x, s.y, st2.flicker ? (blink(140) ? r : Math.round(r * 0.5)) : r, !!st2.flicker);
        if (!P.reduced) st2.flies.forEach((f, i) => { const t = P.now / 1000; const x = Math.round(f.x + Math.sin(t * 0.6 + f.p) * 14 - cam), y = BY + Math.round(f.y + Math.cos(t * 0.8 + f.p) * 6); if (Math.floor(t * 2 + f.p) % 3) { px(c, x, y, 2, 2, '#E8F0A0'); px(c, x - 1, y, 4, 1, '#B8C870'); px(c, x, y - 1, 1, 4, '#B8C870'); } });
      } });
    };
  };

  // ───────── 5장 열쇠 ─────────
  /** 잠금함(20×28 + 다리 3): 줄마다 열쇠 구멍(왼쪽) + 갈래 표지 ▲●▼(오른쪽 5×5, 카드의 표지와 같은 글자). 위에서 아래 = 위·가운데·아래 갈래.
   *  미리 보기 = 열쇠가 그 구멍에 꽂히고 그 줄이 밝아짐, 돌리는 중 keyTurn 0..1(손잡이 둘레에 고리가 차오름), 잠기면 위 등이 켜짐 */
  const KEYMARK = { up: ['..#..', '.###.', '.###.', '#####', '#####'], mid: ['.###.', '#####', '#####', '#####', '.###.'], down: ['#####', '#####', '.###.', '.###.', '..#..'] };
  function keybox(c, st, x, y, pv) {
    const x0 = x - 10, y0 = y - 31; px(c, x0 - 1, y0 - 1, 22, 30, '#1E1A2E'); px(c, x0, y0, 20, 28, '#4A5062'); px(c, x0, y0, 20, 1, '#7A8090'); px(c, x0, y0 + 1, 1, 27, '#5E6578'); px(c, x0, y0 + 27, 20, 1, '#343A4A');
    px(c, x0 + 2, y0 + 29, 3, 3, '#1E1A2E'); px(c, x0 + 15, y0 + 29, 3, 3, '#1E1A2E'); // 다리
    const holes = st.holes; const rowY = sd => y0 + 2 + holes[sd] * 9;
    Object.keys(holes).forEach(sd => { const hy = rowY(sd); const on = (pv === sd || st.keyAt === sd) && !st.keyHes;
      px(c, x0 + 2, hy, 16, 7, on ? '#2A2238' : '#3A4052'); // 줄 판
      px(c, x0 + 3, hy + 1, 5, 5, '#1E1A2E'); px(c, x0 + 4, hy + 2, 3, 2, on ? '#F7C77E' : '#0E0C18'); px(c, x0 + 5, hy + 4, 1, 1, on ? '#F7C77E' : '#0E0C18'); // 열쇠 구멍
      KEYMARK[sd].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') px(c, x0 + 11 + i, hy + 1 + j, 1, 1, on ? '#FBE3A6' : '#C3CEDF'); })); }); // 갈래 표지
    const at = st.keyAt || pv; const kc = '#E8B54A', kd = '#A87A2C';
    const key = (kx, hy, k) => { // 열쇠: 대(오른쪽 끝이 구멍) + 이 + 손잡이 고리(돌리면 세로로 섬)
      px(c, kx - 9, hy, 11, 2, kc); px(c, kx - 1, hy + 2, 1, 2, kc); px(c, kx - 3, hy + 2, 1, 1, kc); px(c, kx - 9, hy + 1, 11, 1, kd);
      if (k < 0.5) { px(c, kx - 16, hy - 3, 7, 7, kc); px(c, kx - 14, hy - 1, 3, 3, '#4A4058'); px(c, kx - 16, hy + 3, 7, 1, kd); } else { px(c, kx - 14, hy - 4, 3, 9, kc); px(c, kx - 13, hy - 2, 1, 5, '#4A4058'); }
      if (k > 0 && k < 1) { for (let a = 0; a < 28 * k; a++) { const an = -Math.PI / 2 + a / 28 * Math.PI * 2; px(c, Math.round(kx - 13 + Math.cos(an) * 9), Math.round(hy + Math.sin(an) * 9), 1, 1, '#FBE3A6'); } } };
    if (at && holes[at] != null && !st.keyHes) key(x0 + 4, rowY(at) + 2, st.keyTurn || 0);
    if (st.keyHes) key(x0 - 4, y0 + 19, 0); // 구멍 앞에서 멈춘 열쇠(손 높이 — 얼굴을 가리지 않게)
    px(c, x0 + 8, y0 - 4, 4, 3, '#1E1A2E'); px(c, x0 + 9, y0 - 3, 2, 2, st.locked ? '#F2A65A' : '#3A4052'); if (st.locked) P.glow(c, x0 + 10, y0 - 3, 5, '#F7C77E', 0.3); // 잠금 등
    const tags = SV.keyTags || []; tags.forEach((t, i) => { const tx = x0 + 3 + i * 2, ty = y0 + 28; px(c, tx, ty, 1, 2, '#C3CEDF'); px(c, tx, ty + 2, 2, 3, t === 'up' ? '#F7C77E' : t === 'down' ? '#8FA3CF' : t === 'H' ? '#6A5C8F' : '#E9B8B3'); }); // 문항마다 꼬리표 하나
  }
  let bank = null;
  function fogBank(c, x, y, k) { // 갈래 끝 안개: 바닥이 납작한 뭉게 안개 한 덩이(위는 밝고 아래는 푸르게), 천천히 좌우로 흔들림. k 1 = 짙음, 0 = 걷힘
    if (k <= 0) return;
    if (!bank) { bank = [0, 1].map(v => { const cv = document.createElement('canvas'); cv.width = 84; cv.height = 34; const g = cv.getContext('2d'); const L = v ? [[14, 22, 9], [30, 17, 12], [48, 20, 11], [66, 23, 9]] : [[20, 24, 8], [36, 21, 11], [56, 18, 12], [70, 25, 7]];
      [['#A4A8C8', 3], ['#C4C6DC', 1], ['#E2E2EE', -2]].forEach(([col, dy], q) => L.forEach(([lx, ly, r]) => { const rr = r - q * 1.6; for (let yy = -Math.ceil(rr); yy <= rr; yy++) { const Y = Math.round(ly + dy + yy); if (Y > 30 - q * 5) continue; const w = Math.round(Math.sqrt(Math.max(0, rr * rr - yy * yy)) * 1.5); px(g, Math.round(lx) - w, Y, 2 * w + 1, 1, col); } }));
      return cv; }); }
    const t = P.reduced ? 0 : P.now / 1000; c.save(); bank.forEach((cv, v) => { c.globalAlpha = Math.min(1, k) * (v ? 0.62 : 0.5); c.drawImage(cv, Math.round(x - 42 + Math.sin(t * 0.4 + v * 2.4) * 6), y - 25 + v * 3); }); c.restore();
  }
  P.STAGE_X.key = function (st, o) {
    const { D, X0, PL, W, YM, tr } = o; const C2 = PL ? 70 : 92; threePaths(st, o, C2); st.keyStage = true; st.pickup = true;
    const ex = X0 + C2 + (PL ? 44 : 58); st.branchEnd = ex + (PL ? 40 : 54); st.end = Math.max(st.branchEnd + 20, X0 + Math.round(W * 0.66) + 60);
    const setId = o.v && o.v.id, setMode = o.mode === 'adult' ? 'adult' : 'kid', hasSet = sd => !!(P.SETS5 && P.SETS5[setMode][setId] && P.SETS5[setMode][setId][sd]);
    st.fogs = {}; ['up', 'mid', 'down'].forEach(sd => { if (tr[sd]) st.fogs[sd] = { x: ex + (sd === 'mid' ? (hasSet(sd) ? -48 : 14) : 0), y: st.ys[sd] - 4 }; });
    if (P.SETS5 && P.SETS5[setMode][setId]) st.houseStop = sd => (hasSet(sd) ? ex - (sd === 'mid' ? 72 : 24) - P.CARHALF : P.stageTarget(st, sd).stop);
    st.holes = {}; ['up', 'mid', 'down'].forEach((sd, i) => { if (tr[sd]) st.holes[sd] = i; }); // 줄 번호(위 0 · 가운데 1 · 아래 2)
    st.box = { x: X0 - 20, y: YM + 40 }; st.me = { x: X0 - 50, y: YM + 39, front: true }; // 잠금함은 본선 아래(선로를 가리지 않음), 주인공은 그 왼쪽에서 열쇠를 꽂음
    st.noPos = { x: X0 - 54, y: YM - 9 }; st.stopX = X0 - 64 - P.CARHALF;
    // c5-6: 위 갈래 끝 = 등불 든 노진수, 아래 갈래 끝 = 여행 가방 손님 다섯(데리러 가는 쪽)
    ['up', 'mid', 'down'].forEach(sd => { const t = tr[sd]; if (t && t.n) st.groups[sd] = P.makeGroup(D, null, t.n, ex + 6, st.ys[sd], { prop: t.prop || 'coat', max: t.n }); if (t && t.who === 'no') { st.noEnd = { x: ex - 4, y: st.ys[sd] - 9, side: sd }; } });
    if (st.noEnd) st.noPos = { x: st.noEnd.x, y: st.noEnd.y };
    st.fitBoxes = [{ x0: st.box.x - 28, x1: st.box.x + 12, top: st.box.y - 36, bot: st.box.y + 5 }, { x0: st.me.x - 8, x1: st.me.x + 8, top: st.me.y - 30, bot: st.me.y + 2 }].concat(Object.keys(st.fogs).map(sd => { const f = st.fogs[sd]; return { x0: f.x - 30, x1: f.x + 30, top: f.y - 16, bot: f.y + 6 }; }));
    st.drawX = function (c, st2, pv) { drawRails(c, st2, pv, st2.X0); };
    st.itemsX = function (items, st2, pv, cx) {
      const BY = P.BY, cam = SV.cam;
      ['up', 'mid', 'down'].forEach(sd => { const f = st2.fogs[sd]; if (!f || !hasSet(sd)) return; items.push({ y: st2.ys[sd] - 6, draw: () => P.drawSet5(cx, setMode, setId, sd, Math.round(f.x - cam), BY + st2.ys[sd] - 5, st2.cleared === sd || pv === sd) }); });
      items.push({ y: st2.box.y, draw: () => keybox(cx, st2, Math.round(st2.box.x - cam), BY + st2.box.y, pv) });
      if (st2.noEnd && st2.cleared !== st2.noEnd.side) items.push({ y: st2.noEnd.y + 1, draw: () => { const sway = (pv && !P.reduced) ? Math.round(Math.sin(P.now / 180) * 2) : 0; lantern(cx, Math.round(st2.noEnd.x + 7 + sway - cam), BY + st2.noEnd.y - 16, 10, false); } }); // 카드에 커서가 가면(어느 카드든) 등불을 한 번 흔듦
      items.push({ y: P.YM + 60, draw: () => { const c = cx; Object.keys(st2.fogs).forEach(sd => { const f = st2.fogs[sd]; const g = st2.groups[sd]; const base = g || hasSet(sd) || st2.noEnd && st2.noEnd.side === sd ? 0.42 : 0.9; const low = hasSet(sd); const k = st2.cleared === sd ? 0 : pv === sd ? base * 0.35 : base; fogBank(c, Math.round(f.x - cam), BY + f.y + (low ? 9 : 0), low ? k * 0.8 : k); }); } });
    };
  };
  // ───────── 5장 클라이맥스: 오래뜰 관리소(40년 땜질 도면 벽 · 회중시계 탁자 · 제안서) ─────────
  /** o: {stage:'map'|'clock'|'desk', clock, proposal}. 필드 1배 손 도트. 사람: 노진수(36칸)·주인공(어린이 29칸) */
  P.drawOffice = function (c, o) {
    const W = P.W, H = P.layout === 'P' ? P.SH : P.H; const floor = Math.round(H * 0.88); // 세로: 장면 띠(SH) 안에만
    px(c, 0, 0, W, floor, '#3A2E3E'); for (let x = 0; x < W; x += 9) px(c, x, 0, 1, floor, '#33283A'); // 판자 벽
    px(c, 0, floor, W, H - floor, '#241C2E'); for (let x = 0; x < W; x += 16) px(c, x, floor, 1, H - floor, '#2E2438'); px(c, 0, floor, W, 1, '#4A3A50');
    // 창(오른쪽): 아침 금빛
    const PT = P.layout === 'P'; // 가로 화면: 대화창이 위 0.04H~0.30H 를 덮으므로 도면·창을 그 아래(0.34H~)에 둠 — 연도 메모·빨간 펜 자국이 글에 가리지 않게
    const wx = Math.round(W * 0.86), wy = Math.round(H * (PT ? 0.12 : 0.36)); px(c, wx - 1, wy - 1, 28, 40, '#1E1A2E'); px(c, wx, wy, 26, 38, '#F7C77E'); px(c, wx, wy, 26, 12, '#FBE3A6'); px(c, wx + 12, wy, 2, 38, '#1E1A2E'); px(c, wx, wy + 18, 26, 2, '#1E1A2E');
    for (let y = 0; y < floor - wy - 38; y++) for (let x = 0; x < 40; x++) { const xx = wx - 30 + x - Math.round(y * 0.6); if (xx > 0 && P.bay(xx, wy + 38 + y) < 3) px(c, xx, wy + 38 + y, 1, 1, '#5A4650'); } // 햇살 띠
    // 도면 벽: 누런 종이 여러 장 겹침 + 선로(남색) + 빨간 펜 덧댐 + 파란 테이프 + 메모 셋(1986·1999·2014)
    const bx = Math.round(W * 0.12), by = Math.round(H * (PT ? 0.08 : 0.34)), bw = Math.round(W * 0.66), bh = Math.round(H * (PT ? 0.5 : 0.36));
    px(c, bx - 2, by - 2, bw + 4, bh + 4, '#1E1A2E'); px(c, bx, by, bw, bh, '#CDBB98'); // 바탕 종이(판 전체) — 그 위에 덧댄 종이들
    for (let i = 0; i < 6; i++) { const x0 = bx + Math.floor(hash(i, 3) * bw * 0.6), y0 = by + Math.floor(hash(i, 5) * bh * 0.5), w0 = Math.floor(bw * (0.35 + hash(i, 7) * 0.3)), h0 = Math.floor(bh * (0.4 + hash(i, 9) * 0.3)); px(c, x0, y0, Math.min(w0, bx + bw - x0), Math.min(h0, by + bh - y0), i % 2 ? '#E8DCC4' : '#D8C8A8'); }
    px(c, bx, by, bw, 2, '#C8B48C');
    for (let x = bx + 6; x < bx + bw; x += 12) for (let y = by + 4; y < by + bh; y += 2) px(c, x, y, 1, 1, '#C8B898'); // 모눈
    const ty = k => by + Math.round(bh * k); const line = (x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) px(c, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 2, col); };
    const L0 = bx + 6, R0 = bx + bw - 6; line(L0, ty(0.5), R0, ty(0.5), '#24304A'); // 본선
    const forks = [[0.14, -0.22], [0.3, 0.2], [0.46, -0.18], [0.62, 0.24], [0.78, -0.2]];
    forks.forEach(([fx, dy], i) => { const x0 = bx + Math.round(bw * fx), x1 = x0 + Math.round(bw * 0.1); line(x0, ty(0.5), x1, ty(0.5 + dy), '#24304A'); line(x1, ty(0.5 + dy), x1 + Math.round(bw * 0.06), ty(0.5 + dy), '#24304A'); if (i % 2 === 0) line(x0 + 4, ty(0.5) - 3, x1 + 3, ty(0.5 + dy) - 3, '#C8503C'); });
    [[0.22, 0.34], [0.52, 0.66], [0.7, 0.3], [0.38, 0.72]].forEach(([fx, fy]) => { const x = bx + Math.round(bw * fx), y = by + Math.round(bh * fy); for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 11; xx++) if (P.bay(x + xx, y + yy) < 9) px(c, x + xx - 5, y + yy - 2, 1, 1, '#8FB4D8'); }); // 파란 테이프
    [[0.08, 0.1, '1986'], [0.4, 0.08, '1999'], [0.72, 0.12, '2014']].forEach(([fx, fy, yr], i) => { const x = bx + Math.round(bw * fx), y = by + Math.round(bh * fy); px(c, x, y, 18, 12, '#F7E08A'); px(c, x, y, 18, 1, '#E8C860'); px(c, x + 8, y - 1, 2, 2, '#C8503C');
      P.digits ? P.digits(c, yr, x + 2, y + 4, '#3A2E3E') : px(c, x + 2, y + 5, 14, 1, '#3A2E3E'); });
    // 탁자(회중시계 · 제안서)
    if (o.clock || o.proposal) { const dx = Math.round(W * 0.5), dy = floor - 14; px(c, dx - 40, dy, 80, 4, '#6B4A3A'); px(c, dx - 40, dy, 80, 1, '#8A6048'); px(c, dx - 36, dy + 4, 3, floor - dy - 4, '#4E362E'); px(c, dx + 33, dy + 4, 3, floor - dy - 4, '#4E362E');
      if (o.clock) { const cx = dx - 18, cy = dy - 5; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y); if (d <= 5) px(c, cx + x, cy + y, 1, 1, d > 4 ? '#A87A2C' : '#FFF6E5'); } px(c, cx, cy - 4, 1, 4, '#1E1A2E'); px(c, cx, cy, 3, 1, '#1E1A2E'); px(c, cx - 1, cy - 7, 3, 2, '#E8B54A'); if (!P.reduced) P.glow(c, cx, cy, 8, '#FBE3A6', 0.15); }
      if (o.proposal) { const qx = dx + 4, qy = dy - 7; px(c, qx, qy, 22, 7, '#24304A'); px(c, qx + 1, qy + 1, 20, 5, '#3A4A70'); px(c, qx + 3, qy + 2, 16, 1, '#F7C77E'); px(c, qx + 3, qy + 4, 10, 1, '#C3CEDF'); px(c, qx + 17, qy + 3, 3, 3, '#E9A0A0'); } }
    // 사람: 노진수(도면 왼쪽 앞) · 주인공(가운데 앞)
    const sp = P.sprOf('no', 0); if (sp) P.person(c, sp, Math.round(W * 0.26), floor + 1, 300, P.noHop(), false);
    const me = { cv: P.driverCanvas(), frames: 1 }; P.person(c, me, Math.round(W * 0.62), floor + 1, 0, P.dlg && P.speaking === 'me' && !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0);
  };
  /* 조작 안내 판(tutorial.js)이 같은 그림을 쓰도록 내보냄 — 본편 동작은 그대로 */
  P.D45 = { house, lantern, cone, keybox, post };
})();
