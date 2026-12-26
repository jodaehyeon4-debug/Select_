/* 선택: 마음이 머무는 갈래 v6 — 들판에 깊이와 숨(1·4·5장 옆모습 필드)
 * side.js 에 걸린 고리만 씀:
 *   · P.groundArt()          땅 타일(풀밭 얼룩·풀포기·들꽃·흙길 자국) — 장 팔레트(THEME_X)는 side.js 가 이 위에 입힘
 *   · P.lifeGround(c,gy,cam) 땅 바로 위: 구름 그림자, 선로 옆 흙 어깨
 *   · P.contact(c,x,y,w)     사람·광차 발밑 그림자
 *   · P.lifeFront(c)         맨 앞: 공기(꽃가루·나뭇잎·반딧불이·새벽 안개)와 화면 아래 앞풀(시차 1.35)
 * 모두 정수 칸 도트. 동작 줄이기에서는 멈춘 그림. 사람·카드·글자를 가리지 않게 앞풀은 화면 맨 아래 12칸 안에만. */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL, SV = P.SV;
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const now = () => (P.reduced ? 0 : P.now);
  const mod = (a, n) => ((a % n) + n) % n;
  const TW = 512, TH = 220; // 땅 타일(가로로 이음매 없이 반복)

  // 부드러운 잡음(가로 TW 에서 이어짐)
  function noise(x, y, cell, seed) {
    const n = TW / cell; const gx = Math.floor(x / cell), gy = Math.floor(y / cell); const fx = x / cell - gx, fy = y / cell - gy; const s = t => t * t * (3 - 2 * t);
    const v = (i, j) => hash(mod(i, n) + seed * 131, j + seed * 17); const a = v(gx, gy), b = v(gx + 1, gy), d = v(gx, gy + 1), e = v(gx + 1, gy + 1);
    return (a + (b - a) * s(fx)) * (1 - s(fy)) + (d + (e - d) * s(fx)) * s(fy);
  }
  P.groundArt = function () {
    const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; const c = cv.getContext('2d');
    // 밝은 데 → 어두운 데 다섯 단. 뒤쪽(위)은 밝고 앞쪽(아래)은 짙어 거리가 느껴지게. 얼룩은 2칸 덩어리
    const R = ['#93AA7A', '#83996F', '#748C67', '#64795F', '#54675A', '#475A51'];
    const SUN = { '#93AA7A': '#BDB477', '#83996F': '#ADA76F', '#748C67': '#9C9A68', '#64795F': '#83865F', '#54675A': '#6C7258', '#475A51': '#566150' };
    for (let y = 0; y < TH; y += 2) for (let x = 0; x < TW; x += 2) {
      const depth = 0.55 + y / 46; const n = noise(x, y * 2.2, 64, 1) * 1.5 + noise(x, y * 2, 16, 2) * 0.9 - 1.2;
      const edge = y < 8 + noise(x, 0, 64, 5) * 18 + noise(x, 0, 16, 6) * 4; // 맨 윗줄은 뒤 들판 그림과 같은 색 — 경계선이 보이지 않게 너울지며 이어짐
      let col = edge ? '#77926B' : R[Math.max(0, Math.min(R.length - 1, Math.floor(depth + n + (P.bay(x >> 1, y >> 1) / 16 - 0.5) * 0.22)))];
      if (!P.sideTheme && !edge) { const s = noise(x, y * 2.6, 128, 11) * 0.75 + noise(x, y * 2, 32, 12) * 0.35; const k = Math.max(0, 1 - Math.abs(y - 52) / 62); if (s * (0.55 + 0.45 * k) > 0.47) col = SUN[col] || col; } // 1장 해 질 녘: 나무 사이로 비껴 든 볕 얼룩
      px(c, x, y, 2, 2, col);
    }
    const put = (x, y, w, h, col) => { px(c, mod(x, TW), y, w, h, col); if (mod(x, TW) + w > TW) px(c, mod(x, TW) - TW, y, w, h, col); };
    // 풀포기: 뒤쪽은 낮고 앞쪽은 높게
    for (let i = 0; i < 210; i++) {
      const y = Math.floor(8 + hash(i, 7) * (TH - 14)), x = Math.floor(hash(i, 3) * TW); const lv = Math.min(4, Math.floor(0.6 + y / 46)); const hi = R[Math.max(0, lv - 1)], sh = R[Math.min(5, lv + 2)]; const h = 2 + Math.floor(y / 60) + (hash(i, 9) > 0.6 ? 1 : 0);
      put(x - 2, y, 5, 1, sh); put(x, y - h, 1, h, hi); put(x - 2, y - h + 1, 1, h - 1, hi); put(x + 2, y - h + 1, 1, h - 1, hi); if (hash(i, 21) > 0.5) { put(x + 4, y - 1, 1, 1, hi); put(x - 1, y - 1, 1, 1, sh); }
    }
    // 들꽃 무리(크림·분홍·노랑): 한 무리에 3~6송이
    const FL = [['#FFF6E5', '#F7C77E'], ['#E9B8B3', '#B98490'], ['#F7C77E', '#D08B5B'], ['#C3CEDF', '#8FA3CF']];
    for (let g = 0; g < 15; g++) {
      const gx = hash(g, 31) * TW, gy = 14 + hash(g, 33) * (TH - 30), f = FL[g % 4]; const n = 3 + Math.floor(hash(g, 35) * 4);
      for (let i = 0; i < n; i++) { const x = Math.floor(gx + (hash(g * 9 + i, 37) - 0.5) * 34), y = Math.floor(Math.max(8, Math.min(TH - 6, gy + (hash(g * 9 + i, 39) - 0.5) * 14)));
        put(x, y, 1, 3, '#465E4D'); if (gy < 46) { put(x, y - 1, 2, 1, f[0]); } else { put(x - 1, y - 1, 3, 1, f[0]); put(x, y - 2, 1, 3, f[0]); put(x, y - 1, 1, 1, f[1]); } }
    }
    // 돌멩이
    for (let i = 0; i < 16; i++) { const x = Math.floor(hash(i, 51) * TW), y = Math.floor(20 + hash(i, 53) * (TH - 30)); const w = 3 + Math.floor(hash(i, 55) * 3); put(x, y + 2, w + 1, 1, '#475A51'); put(x, y, w, 2, '#6A5C8F'); put(x + 1, y - 1, w - 2, 1, '#8E7FB0'); }
    return cv;
  };

  // ───────── 발밑 그림자 ─────────
  /** (x, y) = 발 가운데. 해 질 녘(1장)은 오른쪽으로 길게, 밤은 짧게 */
  P.contact = function (c, x, y, w) {
    const dusk = !P.sideTheme; const col = dusk ? 'rgba(36,34,62,0.34)' : 'rgba(8,10,24,0.4)'; x = Math.round(x); y = Math.round(y); const r = Math.round(w / 2) + 1; const tail = dusk ? Math.round(w * 0.9) : 2;
    px(c, x - r + 2, y - 2, 2 * r - 2 + tail, 1, col); px(c, x - r, y - 1, 2 * r + tail, 2, col); px(c, x - r + 2, y + 1, 2 * r - 4 + Math.round(tail * 0.6), 1, col);
  };

  // ───────── 땅 위: 구름 그림자 ─────────
  let cloud = null;
  function cloudCv() { if (cloud) return cloud; cloud = document.createElement('canvas'); cloud.width = 210; cloud.height = 34; const c = cloud.getContext('2d'); c.fillStyle = '#1E2540';
    [[50, 18, 46, 10], [96, 14, 52, 12], [148, 20, 48, 9]].forEach(([ox, oy, rx, ry]) => { for (let y = -ry; y <= ry; y += 2) { const h = Math.round(rx * Math.sqrt(1 - (y / ry) * (y / ry)) / 4) * 4; c.fillRect(ox - h, oy + y, 2 * h, 2); } }); return cloud; }
  P.lifeGround = function (c, gy, cam) {
    if (P.sideTheme && P.sideTheme !== 'predawn') return;
    c.save(); c.globalAlpha = P.sideTheme ? 0.1 : 0.12; const W = P.W + 420;
    for (let i = 0; i < 2; i++) { const x = Math.round(mod(i * W * 0.55 + now() * 0.006 - cam, W) - 210); c.drawImage(cloudCv(), x, gy + 8 + i * 46); }
    c.restore();
  };

  // ───────── 맨 앞 ─────────
  // 앞풀 띠: 흔들림 3칸(-1·0·+1)을 미리 그려 둠
  const fgCache = {};
  function fgStrip(key, dark, mid, tip) {
    if (fgCache[key]) return fgCache[key]; const W = 320, H = 18;
    return (fgCache[key] = [-1, 0, 1].map(sw => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
      for (let i = 0; i < 108; i++) { const cl = noise(i * 4.7, 3, 64, 7); const x = Math.floor(hash(i, 71) * W), h = 3 + Math.floor((cl * 0.8 + hash(i, 73) * 0.5) * 9), col = i % 3 ? dark : mid; const lean = hash(i, 75) > 0.5 ? 1 : -1;
        for (let k = 0; k < h; k++) { const off = Math.round(lean * (k / h) * (k / h) * 2 + (k > h * 0.55 ? sw : 0)); px(c, mod(x + off, W), H - 1 - k, k < h * 0.4 ? 2 : 1, 1, k === h - 1 && h > 7 ? tip : col); } }
      px(c, 0, H - 2, W, 2, dark); return cv; }));
  }
  const FG = { dusk: ['#2F4A3C', '#3F5C48', '#A86B4C'], midnight: ['#121A28', '#1A2636', '#34406A'], predawn: ['#24243C', '#302F4C', '#6A5C8F'] };
  function drawFg(c, bot, cam) {
    const key = P.sideTheme || 'dusk'; const cs = FG[key]; if (!cs) return; const st = fgStrip(key, cs[0], cs[1], cs[2]); const w = 320; let x = -mod(Math.floor(cam * 1.35), w);
    for (let j = 0; x < P.W; x += w, j++) { const ph = P.reduced ? 1 : 1 + Math.round(Math.sin(P.now / 900 + j * 1.3)); c.drawImage(st[ph], x, bot - 16); }
  }
  let fog = null;
  function fogCv() { // 땅안개: 점무늬 대신 가로로 길게 풀린 결(3단)
    if (fog) return fog; fog = document.createElement('canvas'); fog.width = 256; fog.height = 22; const c = fog.getContext('2d');
    for (let y = 0; y < 22; y++) for (let x = 0; x < 256; x++) { const d = 1 - Math.abs(y - 11) / 11; const n = 0.52 + 0.26 * Math.sin(x / 256 * Math.PI * 4 + y * 0.5) + 0.2 * Math.sin(x / 256 * Math.PI * 10 + 1 - (y >> 1) * 0.9); const v = d * n; if (v > 0.3) { c.fillStyle = v > 0.62 ? 'rgba(226,224,240,0.85)' : v > 0.45 ? 'rgba(200,200,224,0.6)' : 'rgba(178,180,210,0.34)'; c.fillRect(x, y, 1, 1); } }
    return fog;
  }
  P.mist = (c, y, off, a) => { c.save(); c.globalAlpha = a; let x = -mod(Math.floor(off + now() * 0.006), 256); for (; x < P.W; x += 256) c.drawImage(fogCv(), x, y - 11); c.restore(); };
  P.lifeFront = function (c) {
    const W = P.W, cam = SV.cam, bot = P.layout === 'L' ? P.H : P.SH, gy = P.BY + 112, t = now(); const th = P.sideTheme;
    if (!th) {
      // 비껴 드는 빛줄기(아주 옅게, 계단으로)
      c.save(); c.fillStyle = '#FBE3A6'; for (let i = 0; i < 3; i++) { c.globalAlpha = 0.05 + 0.02 * Math.sin(t / 2600 + i * 2); const x0 = mod(i * 150 - cam * 0.2, W + 160) - 80; for (let y = 0; y < bot; y += 4) c.fillRect(Math.round(x0 - y * 0.55), y, 24 + i * 8, 4); } c.restore();
      for (let i = 0; i < 16; i++) { const x = mod(hash(i, 81) * (W + 40) + t * (0.004 + hash(i, 83) * 0.006) - cam * 0.8, W + 40) - 20, y = gy - 34 + hash(i, 85) * (bot - gy + 20) + Math.sin(t / 1400 + i) * 5; if (P.reduced || Math.sin(t / 700 + i * 1.9) > -0.5) px(c, x, y, 1, 1, i % 3 ? C.l4 : C.cream); } // 꽃가루
      for (let i = 0; i < 4; i++) { const sp = 9000 + i * 2300, k = P.reduced ? 0.4 : ((t + i * 3100) % sp) / sp; const x = mod(hash(i, 87) * W + k * 90 + Math.sin(k * 18) * 7 - cam * 0.6, W + 20) - 10, y = gy - 30 + k * (bot - gy + 26); const fl = Math.floor(t / 180 + i) % 3; px(c, x, y, fl === 1 ? 1 : 3, fl === 1 ? 2 : 1, i % 2 ? C.l1 : C.l2); } // 나뭇잎
      for (let i = 0; i < 2; i++) { const x = mod(90 + i * 170 + Math.sin(t / 2100 + i * 3) * 40 - cam, W + 60) - 30, y = gy + 14 + i * 62 + Math.sin(t / 520 + i) * 5; const op = P.reduced || Math.floor(t / 130 + i) % 2; const col = i ? C.cream : C.l3; px(c, x, y, 1, 3, C.n2); if (op) { px(c, x - 3, y - 1, 3, 2, col); px(c, x + 1, y - 1, 3, 2, col); } else { px(c, x - 1, y - 2, 1, 3, col); px(c, x + 1, y - 2, 1, 3, col); } } // 나비
    } else if (th === 'midnight') {
      for (let i = 0; i < 12; i++) { const x = mod(hash(i, 91) * (W + 60) + Math.sin(t / 2300 + i * 2) * 22 - cam, W + 60) - 30, y = gy + 4 + hash(i, 93) * (bot - gy - 14) + Math.sin(t / 1500 + i) * 6; const b = P.reduced ? 1 : Math.sin(t / 800 + i * 2.3); if (b > 0) { if (b > 0.6) P.glow(c, Math.round(x), Math.round(y), 4, '#C8D86A', 0.25); px(c, x, y, 1, 1, b > 0.4 ? '#F2F0A0' : '#8A9A4A'); } } // 반딧불이
      const k = P.reduced ? 1 : (t % 17000) / 700; if (k < 1) { const x = W * 0.86 - k * 70, y = 8 + k * 26; for (let i = 0; i < 9; i++) px(c, x + i * 2, y - i * 0.75, 2, 1, i < 2 ? C.cream : i < 5 ? C.sk3 : C.n4); } // 별똥별
    } else if (th === 'predawn') {
      c.save(); [[0.013, 26, 0.34, 1], [0.008, 80, 0.26, 1.15]].forEach(([v, dy, a, pr]) => { c.globalAlpha = a * (1 - 0.45 * (SV.dawnBase || 0)); let x = -mod(Math.floor(cam * pr + t * v), 256); for (; x < W; x += 256) c.drawImage(fogCv(), x, gy + dy - 14); }); c.restore(); // 땅안개(새벽이 밝을수록 옅어짐)
      for (let i = 0; i < 14; i++) { const x = mod(hash(i, 95) * TW - cam, TW); const y = gy + 8 + hash(i, 97) * (bot - gy - 14); if (x < W && (P.reduced || Math.sin(t / 600 + i * 2.7) > 0.72)) { px(c, x, y, 1, 1, C.cream); px(c, x - 1, y + 1, 1, 1, C.p1); } } // 이슬
    }
    drawFg(c, bot, cam);
  };
})();
