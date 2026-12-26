/* 선택: 마음이 머무는 갈래 — 필드 장면(기획 4.3·4.4·4.5): 하늘·지평선 띠(패럴랙스)·바닥(끝없이 흐름)·선로(곧은 본선 + 2:1 옆 갈래)
 * ·인물 무리·레버·전철기·5호 광차·안개·등불 게이지. 모두 필드 캔버스(1배)에 팔레트 색으로 찍는다. */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL;
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const hex = h => { const v = parseInt(h.slice(1), 16); return (255 << 24) | ((v & 255) << 16) | (v & 0xff00) | (v >> 16); };

  // ───────── 값 잡음(시드 고정) ─────────
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const NG = 64; const grid = new Float32Array(NG * NG); for (let i = 0; i < grid.length; i++) grid[i] = rnd();
  const sm = t => t * t * (3 - 2 * t);
  function noise(x, y, py) { // py: y 주기(칸) — 바닥 타일 이음매 없게
    py = py || NG;
    const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
    const g = (a, b) => grid[(((b % py) + py) % py) * NG + (((a % NG) + NG) % NG)];
    const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  }
  P.noise = noise;
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

  // ───────── 하늘 ─────────
  const SKY = [C.pl0, C.pl1, C.pl2, C.p0, C.p1, C.l3];
  P.drawSky = function (c, y1) {
    const W = P.W; const n = SKY.length; const bh = y1 / n;
    for (let i = 0; i < n; i++) px(c, 0, Math.floor(i * bh), W, Math.ceil(bh) + 1, SKY[i]);
    // 띠 경계 디더(4줄)
    for (let i = 1; i < n; i++) {
      const yb = Math.floor(i * bh); c.fillStyle = SKY[i - 1];
      for (let dy = 0; dy < 4; dy++) for (let x = 0; x < W; x++) if (P.bay(x, yb + dy) < 12 - dy * 4) c.fillRect(x, yb + dy, 1, 1);
    }
    // 별(위 두 띠, 반짝 2프레임)
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(hash(i, 3) * W), y = Math.floor(hash(i, 9) * bh * 2);
      const on = P.reduced || (Math.floor(P.now / 700 + hash(i, 5) * 4) % 4) !== 0;
      if (on) px(c, x, y, 1, 1, i % 5 ? C.sk3 : C.l4);
      if (i % 7 === 0 && on) { px(c, x - 1, y, 1, 1, C.pl3); px(c, x + 1, y, 1, 1, C.pl3); }
    }
  };
  // ───────── 지평선 띠(패럴랙스) ─────────
  P.drawHorizon = function (c, groundY, camX) {
    const f = P.F.horizon_ch1; if (!f) return;
    const y = groundY + 30 - f[3];
    let x0 = -Math.floor(((camX * 0.3) % f[2] + f[2]) % f[2]);
    for (let x = x0; x < P.W; x += f[2]) c.drawImage(P.img, f[0], f[1], f[2], f[3], x, y, f[2], f[3]);
  };

  // ───────── 바닥 타일(세로로 이어짐, 크기 바뀔 때마다 다시 만듦) ─────────
  const TILE_H = 192; let tile = null;
  function makeTile() {
    const W = P.W + 64; tile = document.createElement('canvas'); tile.width = W; tile.height = TILE_H;
    const c = tile.getContext('2d'); const id = c.createImageData(W, TILE_H); const d = new Uint32Array(id.data.buffer);
    const cm = [hex(C.m0), hex(C.m1), hex(C.m2), hex(C.m3)];
    for (let y = 0; y < TILE_H; y++) for (let x = 0; x < W; x++) {
      const n = noise(x / 16, y / 16, TILE_H / 16) * 0.8 + noise(x / 4, y / 4, TILE_H / 4) * 0.2;
      const b = P.bay(x, y) / 16;
      let k = 1; if (n > 0.7 + b * 0.08) k = 2; if (n < 0.22 - b * 0.05) k = 0;
      d[y * W + x] = cm[k];
    }
    c.putImageData(id, 0, 0);
    // 풀 덤불·들꽃·돌(시드 고정 배치)
    for (let i = 0; i < W * TILE_H / 420; i++) {
      const x = Math.floor(hash(i, 11) * (W - 8)) + 4, y = Math.floor(hash(i, 17) * (TILE_H - 8)) + 4; const k = hash(i, 23);
      if (k < 0.45) { px(c, x, y, 1, 1, C.m3); px(c, x - 1, y + 1, 3, 1, C.m2); px(c, x - 2, y + 2, 1, 1, C.m2); px(c, x + 2, y + 2, 1, 1, C.m2); px(c, x - 1, y + 2, 3, 1, C.m0); }
      else if (k < 0.62) { const col = k < 0.52 ? C.cream : k < 0.57 ? C.l3 : C.pl3; px(c, x, y + 1, 1, 2, C.m0); px(c, x - 1, y, 3, 1, col); px(c, x, y - 1, 1, 3, col); px(c, x, y, 1, 1, C.l2); }
      else if (k < 0.72) { px(c, x, y, 3, 2, C.pl2); px(c, x, y, 2, 1, C.pl3); px(c, x, y + 2, 3, 1, C.m0); }
      else if (k < 0.76) { // 둥근 덤불
        for (let yy = -3; yy <= 3; yy++) for (let xx = -5; xx <= 5; xx++) if (xx * xx / 25 + yy * yy / 9 <= 1) px(c, x + xx, y + yy, 1, 1, yy < -1 ? C.m3 : yy < 1 ? C.m2 : C.m1);
        px(c, x - 4, y + 3, 9, 1, C.m0);
      }
    }
  }
  P.stageReset = () => { tile = null; };
  P.drawGround = function (c, groundY, wy, camX) {
    if (!tile || tile.width !== P.W + 64) makeTile();
    const off = ((Math.floor(wy) % TILE_H) + TILE_H) % TILE_H; const sx = ((Math.floor(camX) % 64) + 64) % 64;
    for (let y = groundY - off - TILE_H; y < P.H; y += TILE_H) if (y + TILE_H > groundY) {
      const top = Math.max(y, groundY); c.drawImage(tile, sx, top - y, P.W, TILE_H - (top - y), 0, top, P.W, TILE_H - (top - y));
    }
    // 지평선 쪽 그늘(디더 3줄)
    c.fillStyle = C.m0; for (let dy = 0; dy < 4; dy++) for (let x = 0; x < P.W; x++) if (P.bay(x, dy) < 14 - dy * 4) c.fillRect(x, groundY + dy, 1, 1);
    c.fillStyle = C.n2; for (let x = 0; x < P.W; x++) if (P.bay(x, 0) < 8) c.fillRect(x, groundY, 1, 1);
  };

  // ───────── 선로 ─────────
  const G2 = 5; // 레일 반 간격
  let vtile = null;
  function makeVTile() { // 자갈 + 침목 세로 타일 19×12
    vtile = document.createElement('canvas'); vtile.width = 19; vtile.height = 12; const c = vtile.getContext('2d');
    for (let y = 0; y < 12; y++) for (let x = 0; x < 19; x++) { const b = P.bay(x * 3, y * 5); px(c, x, y, 1, 1, (x === 0 || x === 18) ? C.pl1 : b < 3 ? C.pl3 : b > 13 ? C.pl1 : C.pl2); }
    for (const sy of [2, 8]) { px(c, 2, sy, 15, 3, C.w0); px(c, 2, sy, 15, 1, C.l0); px(c, 3, sy + 1, 13, 1, C.w1); }
  }
  P.trackV = function (c, x, y0, y1, wy) {
    if (!vtile) makeVTile(); if (y1 <= y0) return;
    const off = ((Math.floor(wy) % 12) + 12) % 12;
    for (let y = y0 - off - 12; y < y1; y += 12) {
      const a = Math.max(y, y0), b = Math.min(y + 12, y1); if (b <= a) continue;
      c.drawImage(vtile, 0, a - y, 19, b - a, x - 9, a, 19, b - a);
    }
    for (const rx of [x - G2 - 1, x + G2 - 1]) { px(c, rx, y0, 2, y1 - y0, C.sk1); px(c, rx, y0, 1, y1 - y0, C.sk3); }
  };
  /** 2:1 옆 갈래: (x0,y0)에서 dir(+1 오른쪽 / -1 왼쪽)으로 dx만큼 */
  P.trackDiag = function (c, x0, y0, dx, dir) {
    const rows = dx / 2;
    for (let r = 0; r <= rows; r++) { const xc = x0 + dir * 2 * r, y = y0 - r; for (let k = -9; k <= 9; k++) { const b = P.bay(xc + k, y); px(c, xc + k, y, 1, 1, (k === -9 || k === 9) ? C.pl1 : b < 3 ? C.pl3 : b > 13 ? C.pl1 : C.pl2); } }
    for (let r = 2; r < rows - 1; r += 3) { const xc = x0 + dir * 2 * r, y = y0 - r; for (let k = -3; k <= 3; k++) { px(c, xc + dir * k - 1, y + 2 * k, 3, 2, C.w0); px(c, xc + dir * k - 1, y + 2 * k, 3, 1, C.l0); } }
    for (let r = 0; r <= rows; r++) { const xc = x0 + dir * 2 * r, y = y0 - r; for (const o of [-G2 - 1, G2 - 1]) { px(c, xc + o, y, 2, 1, C.sk1); px(c, xc + o + (dir > 0 ? 1 : 0), y, 1, 1, C.sk3); } }
  };

  // ───────── 소품(코드로 찍음) ─────────
  P.sign = function (c, x, y, icon) { // 방향 표지(나무 판 + 화살표), 발 (x,y)
    px(c, x - 1, y - 7, 2, 7, C.w0); px(c, x - 1, y - 7, 1, 7, C.w1);
    px(c, x - 6, y - 18, 12, 11, C.n2); px(c, x - 5, y - 17, 10, 9, C.w1); px(c, x - 5, y - 17, 10, 1, C.l0);
    P.iconField(c, icon, x - 3, y - 16, C.cream);
  };
  P.iconField = function (c, name, x, y, col) { const fake = { fillStyle: '', fillRect: (a, b, w, h) => px(c, a, b, w, h, col) }; P.icon(fake, name, x, y, 1, col); };
  P.glow = function (c, x, y, r, col, str) { // 등불 빛 웅덩이(디더 원)
    c.save(); c.fillStyle = col; const k = (str || 0.5), A = c.globalAlpha; // 네 단으로 겹쳐 가운데가 밝음(점무늬 없음)
    for (let i = 0; i < 4; i++) { const R = r * (1 - i * 0.23); c.globalAlpha = A * Math.min(1, k * (0.14 + i * 0.07)); for (let yy = -Math.floor(R); yy <= R; yy++) { const w = Math.floor(Math.sqrt(R * R - yy * yy)); c.fillRect(x - w, y + yy, 2 * w + 1, 1); } } c.restore();
  };
  P.dust = [];
  P.puff = (x, y) => { for (let i = 0; i < 4; i++) P.dust.push({ x: x + (i - 1.5) * 5, y: y + (i % 2) * 2, t0: P.now + i * 40 }); };
  P.sparks = [];
  P.spark = (x, y) => { if (P.sparks.length < 60) P.sparks.push({ x, y, vx: (Math.random() - 0.5) * 0.8, vy: 0.6 + Math.random() * 0.8, t0: P.now }); };
  P.drawSparks = function (c) { // 불티: 바퀴에서 튀는 작은 빛 점(빨강 없이 등불색)
    P.sparks = P.sparks.filter(p => P.now - p.t0 < 320);
    P.sparks.forEach(p => { const a = (P.now - p.t0) / 16; px(c, p.x + p.vx * a, p.y + p.vy * a, 1, 1, a < 8 ? C.l4 : C.l2); });
  };
  P.drawDust = function (c) {
    P.dust = P.dust.filter(d => P.now - d.t0 < 400);
    P.dust.forEach(d => { const k = Math.floor((P.now - d.t0) / 100); if (k < 0) return; const r = 1 + k; const col = FOGC()[k < 2 ? 2 : 1]; for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r + 1 && (k < 3 || P.bay(xx, yy) < 8)) px(c, d.x + xx, d.y + yy - k, 1, 1, col); });
  };
  /** 레버(그림 + 기울임은 줄 밀기). tilt -1/0/1 */
  P.lever = function (c, x, y, tilt, glow) {
    if (glow) P.glow(c, x, y - 18, 9, C.l4, 0.35);
    P.spr(c, 'lever', x, y, tilt ? { shear: tilt * 0.35, h: 29 } : null);
  };

  // ───────── 등불 게이지(4.4) ─────────
  P.lamp = function (c, cx, cy, st) { // st: {frac 0..1, paused, last5, off}
    const ring = 16, R = 17;
    for (let i = 0; i < ring; i++) {
      const a = -Math.PI / 2 + i / ring * Math.PI * 2; const x = Math.round(cx + Math.cos(a) * R) - 1, y = Math.round(cy + Math.sin(a) * R) - 1;
      const lit = st.frac * ring > i + 0.001;
      const col = lit ? (st.frac > 0.5 ? C.l3 : C.l2) : C.n3;
      px(c, x - 1, y - 1, 4, 4, C.n2); px(c, x, y, 2, 2, col); if (lit) px(c, x, y, 1, 1, C.l4);
    }
    if (st.last5 && Math.floor(P.now / 600) % 2 === 0 && !P.reduced) { c.fillStyle = C.l4; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; c.fillRect(Math.round(cx + Math.cos(a) * (R + 4)), Math.round(cy + Math.sin(a) * (R + 4)), 1, 1); } }
    // 등불(고리·뚜껑·유리·불꽃·받침)
    const x = cx - 5, y = cy - 10;
    px(c, x + 3, y - 3, 4, 1, C.n2); px(c, x + 3, y - 3, 1, 3, C.n2); px(c, x + 6, y - 3, 1, 3, C.n2);
    px(c, x, y, 10, 3, C.n2); px(c, x + 1, y, 8, 2, C.pl1);
    px(c, x + 1, y + 3, 8, 12, C.n2); px(c, x + 2, y + 3, 6, 11, C.l4);
    const oil = Math.round(4 * st.frac); px(c, x + 2, y + 14 - oil, 6, oil, C.l1);
    const fr = P.reduced ? 0 : Math.floor(P.now / 150) % 3; const fh = [5, 6, 4][fr];
    px(c, x + 4, y + 11 - fh, 2, fh, C.l2); px(c, x + 4, y + 12 - fh + 1, 1, fh - 2, C.cream); if (fr === 1) px(c, x + 5, y + 11 - fh - 1, 1, 1, C.l3);
    px(c, x, y + 15, 10, 3, C.n2); px(c, x + 1, y + 15, 8, 2, C.pl1);
    if (st.paused) { // 모래시계: 시간이 멈춰 있음
      const hx = cx + 12, hy = cy + 10; px(c, hx - 1, hy - 1, 9, 11, C.n2); P.iconField(c, 'glass', hx + 1, hy + 1, C.cream);
    }
  };

  // ───────── 안개(4.5): 디더 덩어리, 팔레트 색만 ─────────
  let fogc = null, fogd = null, fogBuf = null;
  const FOGC = () => P.sideTheme ? ['#6F7690', '#9AA1B8', '#C6CBDA'] : ['#A99C86', '#CDBFA3', '#ECE1C8']; // 낮 = 흙먼지·햇빛 받은 김, 밤 = 찬 안개
  /** 뭉게뭉게 이는 먼지·안개 덩이: 둥근 송이를 여러 개 겹치고, 송이마다 왼쪽 위가 밝고 오른쪽 아래가 어둡게(3단). 송이는 천천히 부풂 */
  function billow(c, p) { // 먼지구름: 땅에 깔린 둥근 뭉치 여럿을 세 톤으로 겹쳐 찍음(가운데가 높고 양옆은 잘게 흩어짐)
    if (p.rx < 3 || p.ry < 3) return; const cols = FOGC(), shade = P.sideTheme ? '#4C5270' : '#8E7E6A'; const t = P.reduced ? 0 : P.now / 1000; const base = Math.round(p.y + p.ry * 0.9); const L = [];
    const n = Math.max(5, Math.round(p.rx / 5));
    for (let i = 0; i < n; i++) { const q = (i + 0.5) / n * 2 - 1, r = Math.max(3, p.ry * (0.42 - 0.24 * q * q + 0.1 * (hash(i, 3) - 0.5))); const top = (1 - q * q * q * q) * p.ry * (0.95 + 0.35 * hash(i, 7)); L.push([p.x + q * p.rx * 0.95, base - r * 0.6 - top + Math.sin(t * 1.3 + i * 1.9) * 1.2, r]); L.push([p.x + q * p.rx * 0.9 + 3, base - r * 0.7 - top * 0.35, r * 1.05]); L.push([p.x + q * p.rx * 0.86 - 2, base - r * 0.7 - top * 0.7, r * 1.02]); }
    for (let i = 0; i < n; i++) { const q = (i + 0.5) / n * 2 - 1; L.push([p.x + q * p.rx * 1.12, base - 2, Math.max(3, p.ry * 0.2 * (1 + 0.5 * hash(i, 11)))]); }
    [[shade, 0, 1], [cols[0], -1, 0.92], [cols[1], -2, 0.8], [cols[2] || cols[1], -3, 0.5]].forEach(([col, dy, k], q) => { c.fillStyle = col; L.forEach(([bx, by, r], li) => { if (q === 3 && (li * 7) % 5 > 2) return; const R = r * k, ox = q > 1 ? -r * 0.16 * (q - 1) : 0, oy = dy - (q > 1 ? r * 0.12 * (q - 1) : 0); for (let y = -Math.floor(R); y <= R; y++) { const Y = Math.round(by + oy) + y; if (Y > base) break; const w = Math.round(Math.sqrt(R * R - y * y)); c.fillRect(Math.round(bx + ox) - w, Y, 2 * w + 1, 1); } }); });
    for (let i = 0; i < 7; i++) { const s = P.reduced ? 0.4 : (t / 1.9 + hash(i, 9)) % 1, sd = i % 2 ? 1 : -1; const x = p.x + sd * p.rx * (0.95 + 0.5 * s), y = base - 3 - p.ry * (0.15 + 0.5 * hash(i, 5)) * (0.4 + s), r = Math.round((1 - s) * 3); if (r > 0) { px(c, Math.round(x) - r, Math.round(y) - r + 1, 2 * r + 1, 2 * r - 1, cols[1]); px(c, Math.round(x) - r + 1, Math.round(y) - r, 2 * r - 1, 2 * r + 1, cols[1]); } } // 옆으로 흩어지는 작은 뭉치
  }
  P.drawFog = function (c, k, patches) {
    (patches || []).forEach(p => billow(c, p)); patches = [];
    if (k <= 0) return;
    const W = P.W, H = P.H;
    if (!fogc || fogc.width !== W || fogc.height !== H) { fogc = document.createElement('canvas'); fogc.width = W; fogc.height = H; fogd = fogc.getContext('2d').createImageData(W, H); fogBuf = new Uint32Array(fogd.data.buffer); }
    fogBuf.fill(0);
    const cols = FOGC().map(hex); const tt = P.reduced ? 0 : P.now / 1000;
    const half = Math.min(W, H) / 2;
    // 덮을 영역: 화면 전체 안개가 없으면 덩어리 둘레 네모만 계산
    let rx0 = 0, ry0 = 0, rx1 = W, ry1 = H;
    if (k <= 0) { rx0 = W; ry0 = H; rx1 = 0; ry1 = 0; patches.forEach(p => { rx0 = Math.min(rx0, p.x - p.rx * 1.3); rx1 = Math.max(rx1, p.x + p.rx * 1.3); ry0 = Math.min(ry0, p.y - p.ry * 1.3); ry1 = Math.max(ry1, p.y + p.ry * 1.3); }); rx0 = Math.max(0, Math.floor(rx0)); ry0 = Math.max(0, Math.floor(ry0)); rx1 = Math.min(W, Math.ceil(rx1)); ry1 = Math.min(H, Math.ceil(ry1)); }
    for (let y = ry0; y < ry1; y++) for (let x = rx0; x < rx1; x++) { // 1칸 밀도(필드와 같음)
      const n = noise(x / 22 + tt * 0.35, y / 18) * 0.6 + noise(x / 9 - tt * 0.6, y / 8 + tt * 0.2) * 0.4;
      let v = -1;
      if (k > 0) { const e = Math.min(x, W - x, y, H - y) / half; v = k * 1.7 - e * 0.95 - n * 0.55 - 0.05; }
      for (const p of patches) { const dx = (x - p.x) / p.rx, dy = (y - p.y) / p.ry; const pv = (1 - Math.sqrt(dx * dx + dy * dy)) * 1.5 - n * 0.8 + 0.15; if (pv > v) v = pv; }
      if (v <= 0) continue;
      const b = P.bay(x, y) / 16;
      let col;
      if (v > 0.45 + b * 0.15) col = cols[2]; else if (v > 0.14 + b * 0.12) col = cols[1]; else if (b < v / 0.14) col = cols[0]; else continue;
      fogBuf[y * W + x] = col;
    }
    fogc.getContext('2d').putImageData(fogd, 0, 0);
    c.drawImage(fogc, 0, 0);
  };

  // ───────── 승강장 배경(타이틀·도입): 아래 가운데 고정, 남는 곳은 하늘·거울 이어 붙이기 ─────────
  P.platform = function (c) {
    const f = P.F.bg_platform_dusk; const W = P.W, H = P.H; const bx = Math.floor((W - f[2]) / 2), by = H - f[3];
    if (by > 0) { // 위쪽 하늘 이어서(별 하늘)
      const bands = [C.night, C.lb, C.n2, C.pl0, C.n2]; const bh = by / bands.length;
      bands.forEach((col, i) => px(c, 0, Math.floor(i * bh), W, Math.ceil(bh) + 1, col));
      for (let i = 1; i < bands.length; i++) { const yb = Math.floor(i * bh); c.fillStyle = bands[i - 1]; for (let dy = 0; dy < 6; dy++) for (let x = 0; x < W; x++) if (P.bay(x, yb + dy) < 13 - dy * 2.5) c.fillRect(x, yb + dy, 1, 1); }
      if (by > 60) { // 초승달 + 옅은 구름 줄
        const mx = W - 40, my = Math.floor(by * 0.55); for (let yy = -7; yy <= 7; yy++) for (let xx = -7; xx <= 7; xx++) { const d1 = xx * xx + yy * yy, d2 = (xx + 4) * (xx + 4) + (yy - 2) * (yy - 2); if (d1 <= 49 && d2 > 36) px(c, mx + xx, my + yy, 1, 1, d1 > 30 ? C.l3 : C.l4); }
        P.glow(c, mx, my, 14, C.pl1, 0.4);
        for (let i = 0; i < 4; i++) { const cy = Math.floor(by * (0.25 + i * 0.18)), cx0 = Math.floor(hash(i, 41) * W) - 20, cw = 30 + Math.floor(hash(i, 43) * 40); px(c, cx0, cy, cw, 2, C.pl0); px(c, cx0 + 6, cy - 1, cw - 14, 1, C.pl0); px(c, cx0 + 4, cy + 2, cw - 8, 1, C.n2); }
      }
      c.drawImage(P.img, f[0], f[1], f[2], 1, 0, by - 3, W, 3);
      for (let i = 0; i < 40; i++) { const x = Math.floor(hash(i, 31) * W), y = Math.floor(hash(i, 37) * by); if (P.reduced || Math.floor(P.now / 800 + hash(i, 3) * 4) % 4) px(c, x, y, 1, 1, i % 6 ? C.sk2 : C.l4); }
    }
    c.drawImage(P.img, f[0], f[1], f[2], f[3], bx, by, f[2], f[3]);
    if (bx > 0) { // 좌우 거울 이어 붙이기
      for (const side of [0, 1]) {
        c.save(); c.scale(-1, 1);
        if (side === 0) c.drawImage(P.img, f[0], f[1], bx, f[3], -bx, by, bx, f[3]);
        else c.drawImage(P.img, f[0] + f[2] - (W - bx - f[2]), f[1], W - bx - f[2], f[3], -W, by, W - bx - f[2], f[3]);
        c.restore();
      }
      if (by > 0) { px(c, 0, 0, 0, 0, C.lb); }
    }
    return { bx, by, floor: by + 163 };
  };
})();
