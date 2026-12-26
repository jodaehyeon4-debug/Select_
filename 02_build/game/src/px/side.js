/* 선택: 마음이 머무는 갈래 v3 — 옆모습(사이드뷰) 필드: 패럴랙스 배경 3겹 + 땅 + 선로(곡선 경로) + 손수레(펌프 4칸·바퀴 회전·기울기)
 * + 사람 무리 + 장면 8종(fork2·fork3·loop·footbridge·stations·plaza·fog·room) + 카메라.
 * 위치는 모두 실수(float)로 계산하고, 그릴 때만 정수 픽셀(카메라 빼기를 먼저 한 뒤 반올림 → 같이 움직이는 것끼리 떨리지 않음).
 * 세로 좌표는 '띠' 좌표(0..270). 필드 캔버스 y = P.BY + 띠 y. */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL;
  const INFO = window.SIDE_INFO || {};
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const sstep = k => { k = Math.max(0, Math.min(1, k)); return k * k * k * (k * (k * 6 - 15) + 10); };
  P.sstep = sstep;
  // 땅 색(배경 그림의 들판 색에서 뽑음)
  const G0 = '#77926B', G1 = '#687E66', G2 = '#5A685F', G3 = '#465E4D', GL = '#8FAA7E';
  const GRAVEL = ['#6A5C8F', '#4B4470', '#8E7FB0'];

  const SV = P.SV = { cam: 0, lead: 140, follow: true, car: null, stages: [], fog: 0, patches: [], pops: [], dalbi: null, preview: null, blink: false };
  const GY = 104; // 땅 윗줄(띠 좌표)
  P.GY = GY;
  const YM = 160; P.YM = YM;

  // ───────── 그림 가공(아틀라스 픽셀): 색 바꿈·회전 ─────────
  const cache = {};
  function region(name) { const f = P.F[name]; return f ? P.atlasCtx.getImageData(f[0], f[1], f[2], f[3]) : null; }
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { if (!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
  /** 옷 색만 돌림(살색·검은 선·흰색은 그대로). hue: 0..1 돌림, sat: 채도 배율 */
  P.recolor = function (name, hue, sat, light) {
    const key = name + '|' + hue + '|' + (sat || 1) + '|' + (light || 0); if (cache[key]) return cache[key];
    const d = region(name); if (!d) return null; const a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 128) continue;
      const [h, s, l] = rgb2hsl(a[i], a[i + 1], a[i + 2]);
      const warm = (h < 0.16 || h > 0.94) && l > 0.35; // 살색·머리·갈색(바구니·나무)은 그대로
      if (warm || s < 0.12 || l < 0.16 || l > 0.9) continue;
      const [r, g, b] = hsl2rgb((h + hue + 1) % 1, Math.min(1, s * (sat || 1)), Math.max(0, Math.min(1, l + (light || 0))));
      a[i] = r; a[i + 1] = g; a[i + 2] = b;
    }
    const cv = document.createElement('canvas'); cv.width = d.width; cv.height = d.height; cv.getContext('2d').putImageData(d, 0, 0);
    return (cache[key] = cv);
  };
  /** 실루엣(안개 속) */
  P.silCanvas = function (name, col) {
    const key = 'sil|' + name + col; if (cache[key]) return cache[key];
    const f = P.F[name]; if (!f) return null; const cv = document.createElement('canvas'); cv.width = f[2]; cv.height = f[3];
    const x = cv.getContext('2d'); x.drawImage(P.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, f[2], f[3]);
    return (cache[key] = cv);
  };

  // 손수레 회전 칸(최근접 표본 회전 — 픽셀이 뭉개지지 않음). 2도 단위 -20..20
  // 광차(v3.2): 원본에서 한 번에 변환한 판(v2_handcar4 — 기관사 = 어린이 키, 4칸 모두 같은 머리)
  const HV = INFO.handcar_v2 || null;
  const HC = HV ? { w: HV.w, h: HV.h } : (INFO.handcar_s || INFO.handcar || { w: 106, h: 61 });
  const WH = HV ? HV.wheels : (INFO.wheels_s || INFO.wheels || { c: [[32, 50], [75, 50]], r: 9 });
  const PIV = [Math.round((WH.c[0][0] + WH.c[1][0]) / 2), WH.c[0][1] + WH.r]; // 두 바퀴 가운데·바퀴 아래
  const HALF = Math.round((WH.c[1][0] - WH.c[0][0]) / 2); // 바퀴 사이 반(두 바퀴 접점으로 기울기·높이를 구함)
  const RW = 120, RH = 90, RPX = 60, RPY = 70;
  const CAR4 = HV ? 'v2_handcar4' : 'handcar4_s', CAR0 = HV ? 'v2_handcar_empty' : 'handcar_empty_s';
  function carFrameData(frame, empty) {
    const key = 'cf|' + frame + '|' + empty; if (cache[key]) return cache[key];
    let d;
    if (empty && P.F[CAR0]) d = region(CAR0);
    else if (P.F[CAR4]) { const f = P.F[CAR4]; const fw = Math.floor(f[2] / 4); d = P.atlasCtx.getImageData(f[0] + fw * (frame % 4), f[1], fw, f[3]); }
    else d = placeholderCar(frame, empty);
    return (cache[key] = d);
  }
  function placeholderCar(frame, empty) {
    const cv = document.createElement('canvas'); cv.width = 70; cv.height = 40; const c = cv.getContext('2d');
    px(c, 6, 28, 58, 2, C.l0); px(c, 6, 30, 58, 3, C.n2);
    if (!empty) { px(c, 12, 2, 10, 6, C.navy); px(c, 13, 8, 8, 6, C.s0); px(c, 12, 14, 10, 14, C.pl1); }
    return c.getImageData(0, 0, 70, 40);
  }
  function carRot(frame, empty, ai) { // 1도 칸, 최근접 표본 회전
    const key = 'cr|' + frame + '|' + empty + '|' + ai; if (cache[key]) return cache[key];
    const src = carFrameData(frame, empty); const sw = src.width, sh = src.height;
    const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; const c = cv.getContext('2d'); const out = c.createImageData(RW, RH);
    const an = ai * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an);
    const s32 = new Uint32Array(src.data.buffer.slice(0)), o32 = new Uint32Array(out.data.buffer);
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const dx = x - RPX + 0.5, dy = y - RPY + 0.5;
      const sx = Math.floor(ca * dx + sa * dy + PIV[0]), sy = Math.floor(-sa * dx + ca * dy + PIV[1]);
      if (sx >= 0 && sy >= 0 && sx < sw && sy < sh) o32[y * RW + x] = s32[sy * sw + sx];
    }
    c.putImageData(out, 0, 0); return (cache[key] = cv);
  }
  P.CARW = HC.w; P.CARPIV = PIV; P.CARHALF = Math.round(HC.w / 2);
  function wheel(c, cx, cy, r, phi) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.sqrt(x * x + y * y); if (d > r + 0.4) continue;
      px(c, cx + x, cy + y, 1, 1, d > r - 0.8 ? C.n2 : d > r - 1.8 ? (y < 0 ? C.w1 : C.w0) : d < 1.2 ? C.l3 : '#2A2238');
    }
    for (let k = 0; k < 4; k++) { const a = phi + k * Math.PI / 2; const ex = Math.cos(a), ey = Math.sin(a); for (let t = 1.2; t <= r - 1.8; t += 0.5) px(c, Math.round(cx + ex * t), Math.round(cy + ey * t), 1, 1, k % 2 ? C.w1 : C.l0); }
  }
  /** 광차 그리기. (sx, sy) = 두 바퀴 접점 가운데(필드 캔버스). 바퀴는 레일 위에 놓이게 회전 */
  P.drawCar = function (c, car, sx, sy) {
    const ai = Math.max(-24, Math.min(24, Math.round(car.ang * 180 / Math.PI)));
    const an = ai * Math.PI / 180, bump = car.bump > 0 ? 1 : 0;
    if (SV.inField && Math.abs(ai) < 4) { px(c, sx - HALF - 8, sy - 3, 2 * HALF + 18, 4, 'rgba(14,14,34,0.42)'); px(c, sx - HALF - 4, sy + 1, 2 * HALF + 16, 2, 'rgba(14,14,34,0.26)'); } // v6: 광차 밑 그늘
    c.drawImage(carRot(car.frame, car.empty, ai), Math.round(sx - RPX), Math.round(sy - RPY - bump));
    const ca = Math.cos(an), sa = Math.sin(an);
    WH.c.forEach(([wx, wy]) => { const dx = wx - PIV[0], dy = wy - PIV[1]; wheel(c, Math.round(sx + ca * dx - sa * dy), Math.round(sy + sa * dx + ca * dy - bump), WH.r, car.phi); });
    if (car.lamp !== false) P.glow(c, Math.round(sx + 32 * ca), Math.round(sy - 14 + 32 * sa), 7, C.l4, 0.35);
  };

  // ───────── 배경: 하늘·먼 언덕·가까운 들판(v4 그림, 이음매 없는 반복) + 땅(코드, 4칸 격자) ─────────
  let tiles = null;
  const L4 = n => P.F[n] ? n : null;
  function tileOf(name) { const f = P.F[name]; if (!f) return null; const cv = document.createElement('canvas'); cv.width = f[2]; cv.height = f[3]; cv.getContext('2d').drawImage(P.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); return cv; }
  function mirrorTile(name) { const f = P.F[name]; if (!f) return null; const cv = document.createElement('canvas'); cv.width = f[2] * 2; cv.height = f[3]; const c = cv.getContext('2d'); c.drawImage(P.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); c.save(); c.translate(f[2] * 2, 0); c.scale(-1, 1); c.drawImage(P.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); c.restore(); return cv; }
  /** v5 2장 '초저녁' 팔레트 변주: 그림 칸마다 남색 쪽으로 곱하기(투명은 그대로) + 하늘은 한 단 더 어둡게. Argon/자체 그림이 오면 교체 */
  function tint(cv, mul, add) {
    if (!cv || !P.sideTheme) return cv; const c = cv.getContext('2d'); const d = c.getImageData(0, 0, cv.width, cv.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; a[i] = Math.min(255, a[i] * mul[0] + add[0]); a[i + 1] = Math.min(255, a[i + 1] * mul[1] + add[1]); a[i + 2] = Math.min(255, a[i + 2] * mul[2] + add[2]); }
    c.putImageData(d, 0, 0); return cv;
  }
  const EVE = { sky: [[0.42, 0.42, 0.62], [8, 10, 34]], hills: [[0.5, 0.52, 0.7], [6, 8, 26]], field: [[0.62, 0.66, 0.8], [4, 6, 20]], ground: [[0.66, 0.7, 0.84], [4, 6, 18]] };
  const NIGHT = { sky: [[0.22, 0.34, 0.4], [6, 16, 26]], hills: [[0.3, 0.42, 0.46], [4, 12, 20]], field: [[0.42, 0.56, 0.58], [2, 8, 14]], ground: [[0.46, 0.6, 0.62], [2, 8, 12]] }; // 3장 깊은 밤 · 달빛 청록
  function makeTiles() {
    tiles = L4('v4_sky') ? { sky: tileOf('v4_sky'), hills: tileOf('v4_hills'), field: tileOf('v4_meadow'), v4: true } : { sky: mirrorTile('bg_sky'), hills: mirrorTile('bg_hills'), field: mirrorTile('bg_field') };
    tiles.ground = P.groundArt ? P.groundArt() : makeGround(); // v6: 풀밭 얼룩·들꽃(life.js)
    if (P.sideTheme === 'evening') Object.keys(EVE).forEach(k => tint(tiles[k], EVE[k][0], EVE[k][1]));
    if (P.sideTheme === 'night') Object.keys(NIGHT).forEach(k => tint(tiles[k], NIGHT[k][0], NIGHT[k][1]));
    const TX = P.THEME_X && P.THEME_X[P.sideTheme]; if (TX) Object.keys(TX).forEach(k => tint(tiles[k], TX[k][0], TX[k][1])); // 4·5장 팔레트(side45.js)
  }
  function rep(c, img, offX, y) { if (!img) return; const w = img.width; let x = -(((Math.floor(offX) % w) + w) % w); for (; x < P.W; x += w) c.drawImage(img, x, y); }
  function makeGround() { // 3단 띠(층 경계는 4칸 계단) + 드문 풀포기(3~5칸) — 1칸 점 뿌리기 없음
    const W = 256, H = 220; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    px(c, 0, 0, W, H, G0);
    const b1 = 60, b2 = 120;
    for (let x = 0; x < W; x += 4) { const o1 = Math.round(hash(x >> 2, 1) * 3) * 2, o2 = Math.round(hash(x >> 2, 2) * 3) * 2; px(c, x, b1 + o1, 4, H, G1); px(c, x, b2 + o2, 4, H, G2); }
    for (let i = 0; i < 46; i++) {
      const x = Math.floor(hash(i, 3) * (W - 6)) + 3, y = Math.floor(hash(i, 7) * (H - 10)) + 5, k = hash(i, 11); const deep = y > b1;
      const col = y > b2 ? G1 : deep ? G0 : GL, sh = y > b2 ? G3 : deep ? G2 : G1;
      if (k < 0.7) { px(c, x, y, 1, 3, col); px(c, x - 2, y + 1, 1, 2, col); px(c, x + 2, y + 1, 1, 2, col); px(c, x - 2, y + 3, 5, 1, sh); }
      else if (k < 0.85) { px(c, x, y, 3, 2, C.pl2); px(c, x, y, 2, 1, C.pl3); px(c, x, y + 2, 3, 1, sh); }
      else { px(c, x, y + 1, 1, 2, sh); px(c, x - 1, y, 3, 1, C.cream); px(c, x, y - 1, 1, 1, C.cream); }
    }
    return cv;
  }
  P.sideReset = () => { tiles = null; };
  /** 땅 윗줄(띠 좌표) — 선로 가장 위(위 갈래)보다 위 */
  const GTOP = 112;
  P.drawBack = function (c) {
    if (!tiles) makeTiles();
    const BY = P.BY, cam = SV.cam, gy = BY + GTOP;
    px(c, 0, 0, P.W, gy + 2, P.sideTheme === 'evening' ? '#141A33' : P.sideTheme === 'night' ? '#0C1A22' : (P.THEME_TOP && P.THEME_TOP[P.sideTheme]) || '#1C2543');
    const BR = P.backReplace && P.backReplace(c, gy, cam);
    if (BR) { /* 4장: 연출 담당 동촌역 배경(side45.js) */ }
    else if (tiles.v4) {
      const sky = tiles.sky, hills = tiles.hills, field = tiles.field;
      // v5: 들판 그림의 나무·덤불 밑동·그림자 아래 끝(MFOOT, 207줄)이 땅 윗줄(gy)에 닿게 — 땅 띠가 나무 밑동을 수평으로 자르지 않음. 뒤 겹들도 같이 올림
      const fi = INFO.v4_meadow || { h: 255 }; const MFOOT = fi.foot || 207; const lift = 24, CREST = 118; void MFOOT; // 2026-12-26: 앞줄 나무와 빈 풀밭이 하늘을 다 가리던 것 → 뒤 언덕 마루(그림 140줄)를 땅 윗줄에 맞춰 노을·마을이 보이게. 앞줄 큰 나무는 따로 띄엄띄엄(nearTrees)
      const skyY = gy - sky.height + 14 - lift; rep(c, sky, cam * 0.03, skyY);
      if (skyY > 0) { // 하늘 위 남는 곳: 그림 맨 윗줄 색 + 별
        for (let i = 0; i < 26; i++) { const x = Math.floor(hash(i, 51) * P.W), y = Math.floor(hash(i, 53) * skyY); if (P.reduced || Math.floor(P.now / 900 + hash(i, 5) * 4) % 4) px(c, x, y, 1, 1, i % 5 ? C.sk2 : C.l4); }
      }
      if (P.backSky) P.backSky(c, gy, cam); // 4·5장: 지평선 분홍 띠 등(side45.js)
      rep(c, hills, cam * 0.12, gy - hills.height + 18 - lift);
      if (P.backFar) P.backFar(c, gy, cam); // 4장 정전 마을 집·창불, 5장 안개 띠
      { const w = field.width; let x = -(((Math.floor(cam * 0.35) % w) + w) % w); for (; x < P.W; x += w) c.drawImage(field, 0, 0, w, CREST, x, gy - CREST + 2, w, CREST); }
      if (P.backNear) P.backNear(c, gy, cam); // 4장 정전 마을 집·창불(들판 나무 앞, 땅 뒤)
    } else {
      rep(c, tiles.sky, cam * 0.02, gy - 120); rep(c, tiles.hills, cam * 0.12, gy - 50); rep(c, tiles.field, cam * 0.3, gy - 62);
    }
    rep(c, tiles.ground, cam, gy);
    if (tiles.v4 && !BR) nearTrees(c, tiles.field, gy, cam);
    if (P.lifeGround) P.lifeGround(c, gy, cam);
  };
  // 앞줄 큰 나무 두 무리(들판 그림에서 오려 씀, 풀밭 바탕색은 투명으로)
  let clumps = null, clumpSrc = null;
  function nearTrees(c, field, gy, cam) {
    if (clumpSrc !== field) { clumpSrc = field; const fx = field.getContext('2d'), bgp = fx.getImageData(170, 215, 1, 1).data;
      clumps = [[22, 128, 96, 86], [213, 122, 126, 92]].map(([x, y, w, h]) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), d = fx.getImageData(x, y, w, h), a = d.data;
        const same = i => a[i + 3] < 128 || Math.abs(a[i] - bgp[0]) + Math.abs(a[i + 1] - bgp[1]) + Math.abs(a[i + 2] - bgp[2]) < 14; const seen = new Uint8Array(w * h), st = []; for (let q = 0; q < w; q++) { st.push(q, (h - 1) * w + q); } for (let q = 0; q < h; q++) { st.push(q * w, q * w + w - 1); }
        const dk = fx.getImageData(170, 112, 1, 1).data; const back = i => same(i) || (Math.abs(a[i] - dk[0]) + Math.abs(a[i + 1] - dk[1]) + Math.abs(a[i + 2] - dk[2]) < 20);
        while (st.length) { const p = st.pop(); if (seen[p] || !back(p * 4)) continue; seen[p] = 1; a[p * 4 + 3] = 0; const X = p % w, Y = (p / w) | 0; if (X) st.push(p - 1); if (X < w - 1) st.push(p + 1); if (Y) st.push(p - w); if (Y < h - 1) st.push(p + w); }
        g.putImageData(d, 0, 0); return cv; }); }
    const L = 760, off = cam * 0.62; for (let j = Math.floor(off / L) - 1; j < Math.floor(off / L) + 3; j++) { const k = ((j % 2) + 2) % 2, im = clumps[k]; const x = Math.round(j * L + 250 + hash(j, 77) * 190 - off); if (x > P.W || x + im.width < 0) continue; c.drawImage(im, x, gy + 20 - im.height); }
  }
  P.drawFront = function () { };

  // ───────── 선로 ─────────
  /** 경로 y(x) 위 선로. opt: {flow: 미리 보기 빛 흐름 시작 x, dim: 한 단 어둡게} */
  P.drawTrack = function (c, f, xa, xb, opt) {
    opt = opt || {}; const BY = P.BY, cam = SV.cam; const sa = Math.max(xa, cam - 4), sb = Math.min(xb, cam + P.W + 4);
    for (let wx = Math.floor(sa / 2) * 2; wx < sb; wx += 2) { const y = Math.round(f(wx)) + BY, x = Math.round(wx - cam), j = P.bay(wx >> 1, 1) > 7 ? 1 : 0; px(c, x, y + 4, 2, 2 + j, 'rgba(30,28,52,0.34)'); px(c, x, y - 5 + j, 2, 2 - j, 'rgba(92,64,56,0.38)'); } // v6: 자갈 둑(위 = 흙 어깨, 아래 = 그늘) — 선로가 풀밭에 얹혀 보이게
    const rail = opt.dim ? C.sk1 : C.sk3, rail2 = opt.dim ? C.n4 : C.sk2;
    for (let wx = Math.floor(sa); wx < sb; wx++) {
      const y = Math.round(f(wx)) + BY, x = Math.round(wx - cam);
      px(c, x, y - 3, 1, 7, GRAVEL[(P.bay(wx, y) > 12) ? 2 : P.bay(wx, y) < 4 ? 1 : 0]);
      if (((wx % 7) + 7) % 7 < 2) { px(c, x, y - 3, 1, 6, C.w0); px(c, x, y - 3, 1, 1, C.w1); }
      let hl = null;
      if (opt.flow != null) { const ph = ((wx - opt.flow - (P.reduced ? 0 : P.now * 0.09)) % 81 + 81) % 81; hl = P.reduced ? C.l3 : ph < 6 ? C.l4 : null; }
      px(c, x, y - 3, 1, 1, hl || rail2); px(c, x, y + 1, 1, 1, hl || rail); px(c, x, y + 2, 1, 1, C.sk1);
    }
  };
  function buffer(c, x, y) { const f = P.F.pr_buffer; if (f) c.drawImage(P.img, f[0], f[1], f[2], f[3], Math.round(x - f[2] / 2), Math.round(y - f[3] + 2), f[2], f[3]); else { px(c, x - 1, y - 9, 3, 9, C.w0); px(c, x - 3, y - 10, 7, 3, C.l1); } }
  /** 전철기 레버(v4 소품 3칸: 바로·반·넘김). tilt 0..1 */
  P.lever = function (c, x, y, tilt, glow) {
    if (glow) P.glow(c, x, y - 14, 8, C.l4, 0.35);
    const f = P.F.pr_lever3; if (!f) return; const fw = Math.floor(f[2] / 3); const fr = tilt >= 0.75 ? 2 : tilt >= 0.25 ? 1 : 0;
    c.drawImage(P.img, f[0] + fr * fw, f[1], fw, f[3], Math.round(x - fw / 2), Math.round(y - f[3]), fw, f[3]);
  };
  function sprite(c, name, x, y) { const f = P.F[name]; if (!f) return; c.drawImage(P.img, f[0], f[1], f[2], f[3], Math.round(x - f[2] / 2), Math.round(y - f[3]), f[2], f[3]); }

  // ───────── 사람 ─────────
  // 그림 이름(v2_*: 원본에서 한 번에 변환한 판). 어른 배역에는 어른 그림만
  const V = n => P.F['v2_' + n + '_idle4'] ? 'v2_' + n + '_idle4' : (P.F['s_' + n + '_idle4'] ? 's_' + n + '_idle4' : 'tok_worker1_idle4');
  // 옷 색 가리개: 그림마다 옷 색상 가운데·폭(이 색만 바꿈 → 머리·안전모·바구니는 그대로)
  const CLOTH = { w1: [0.28, 0.08], w2: [0.28, 0.08], v_basket: [0.9, 0.08], v_cane: [0.3, 0.08], v_ball: [0.08, 0.04], v_apron: [0.88, 0.07], v_pack: [0.3, 0.08], p_doctor: [0.65, 0.1], p_judge: [0.95, 0.06], p_nurse: [0.6, 0.06], p_master: [0.63, 0.06] };
  P.recolor = function (name, base, hue) {
    const key = 'rc|' + name + '|' + hue; if (cache[key]) return cache[key];
    const d = region(name); if (!d) return null; const a = d.data; const cl = CLOTH[base] || [0.28, 0.1];
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 128) continue;
      const [h, s, l] = rgb2hsl(a[i], a[i + 1], a[i + 2]); let dh = Math.abs(h - cl[0]); dh = Math.min(dh, 1 - dh);
      if (dh > cl[1] || s < 0.12 || l < 0.12 || l > 0.92) continue;
      const [r, g, b] = hsl2rgb((h + hue + 1) % 1, s, l); a[i] = r; a[i + 1] = g; a[i + 2] = b;
    }
    const cv = document.createElement('canvas'); cv.width = d.width; cv.height = d.height; cv.getContext('2d').putImageData(d, 0, 0);
    return (cache[key] = cv);
  };
  // 토큰 소품 → [그림 바탕 이름, 옷 색 돌림, 나이]. 어린이 그림(v_ball·v_pack)은 어린이 배역에만
  const PROP = {
    headphones: [['w1', 0]], hardhat: [['w2', 0]], shovel: [['w1', 0.08], ['w2', 0.5], ['w1', 0.55]], backpack: [['w1', 0.62, 'pack']],
    lunchbox: [['w1', 0.6], ['w2', 0.3], ['w1', 0.15]], cart: [['v_apron', 0]], knit_hat: [['v_cane', 0]],
    mask: [['v_basket', 0.5], ['v_cane', 0.25], ['v_apron', 0.15], ['w1', 0.5], ['p_nurse', 0.0]],
    gown: [['v_basket', 0.55], ['v_cane', 0.55], ['v_apron', 0.5], ['w1', 0.35], ['w2', 0.38]],
    bike_helmet: [['w2', 0.45]], ball: [['v_ball', 0], ['v_pack', 0], ['v_ball', 0.4], ['v_pack', 0.35], ['v_ball', 0.75], ['v_pack', 0.7]],
    water_bottle: [['v_pack', 0.15]], basket: [['v_basket', 0], ['v_apron', 0], ['v_cane', 0], ['v_basket', 0.4], ['v_apron', 0.6]],
    coat: [['v_cane', 0.7]], thermos: [['w2', 0.4], ['w1', 0.15]], whistle: [['p_master', 0]],
    tripod: [['w2', 0.12], ['w2', 0.62], ['w1', 0.3]], flag: [['w1', 0.85]], none: [['driver', 0]], lantern: [['w1', 0]], umbrella: [['p_master', 0]],
    cup: [['v_ball', 0]], jam: [['v_pack', 0]], doctor: [['p_doctor', 0]], nurse: [['p_nurse', 0]], judge: [['p_judge', 0]], master: [['p_master', 0]],
  };
  // v5 2장 무리 소품: 물건(작품·원고·식량 창고·반달가슴곰)은 손 도트 판(OBJ), 사람은 기존 그림 색 변주
  Object.assign(PROP, { obj_model: [['obj:model', 0]], obj_paper: [['obj:paper', 0], ['obj:paper2', 0], ['obj:paper3', 0]], obj_ms: [['obj:ms', 0]], obj_store: [['obj:store', 0]], obj_bear: [['obj:bear', 0]],
    footballer: [['w1', 0.45]], shopkeeper: [['v_cane', 0.12]], kid_a: [['v_pack', 0.45]], kid_b: [['v_ball', 0.62]], w_plain: [['w2', 0.62]] });
  const PROP_ADULT = { obj_model: 'obj_ms', obj_paper: 'obj_ms' }; // 어른판 2장 첫 문항: 작품 → 원고
  P.PROP = PROP;
  // 손 도트 물건(문자 = 팔레트). 아래 끝 = 땅
  const OPAL = { k: '#1E2540', w: '#7A5238', W: '#9B6B48', y: '#F2C94C', Y: '#FBE3A6', r: '#C9963E', p: '#E9B8B3', b: '#8FA3CF', g: '#7FA67A', c: '#FFF6E5', C: '#D9CBB0', n: '#24304A', N: '#3A3550', s: '#5C4038', v: '#E8E2D0' };
  const OBJ = {
    model: ['....kkkk......', '....kWWk......', '..kkkWWkkkkk..', '..kyyyyyyyyk..', 'kkkWWWWWWWWkkk', 'kWWWWWWWWWWWWk', 'kwwwwwwwwwwwwk', 'kkkkkkkkkkkkkk', '.kNk..kNk.kNk.', '..k....k...k..'],
    paper: ['....kk....', '...kppk...', '..kppppk..', '.kppppppk.', 'kkkkkkkkkk', '.kcckcck..', '.kcckcck..', '.kcccccck.', '.kkkkkkkk.'],
    paper2: ['....kk....', '...kbbk...', '..kbbbbk..', '.kbbbbbbk.', 'kkkkkkkkkk', '.kcccckck.', '.kckcccck.', '.kcccccck.', '.kkkkkkkk.'],
    paper3: ['....kk....', '...kggk...', '..kggggk..', '.kggggggk.', 'kkkkkkkkkk', '.kcckcccc.', '.kcckcckk.', '.kcccccck.', '.kkkkkkkk.'],
    ms: ['.kkkkkkkk.', '.kvvvvvvk.', 'kkvCCCCvk.', 'kvvvvvvvkk', 'kvCCCCCvvk', 'kvvvvvvvvk', 'kvCCCvvvvk', 'kkkkkkkkkk', '.kssssssk.'],
    store: ['.........kk.........', '.......kkrrkk.......', '.....kkrrrrrrkk.....', '...kkrrrrrrrrrrkk...', '.kkrrrrrrrrrrrrrrkk.', 'kkkkkkkkkkkkkkkkkkkk', '.kWWWWWWWWWWWWWWWWk.', '.kWwWWWwWWWWwWWWwWk.', '.kWwWWWwkkkkwWWWwWk.', '.kWwWWWwkssskWWWwWk.', '.kWWWWWWkssskWWWWWk.', '.kWwWWWwkssskWWwWWk.', '.kWwWWWwkssskWWwWWk.', '.kkkkkkkkkkkkkkkkkk.', '..YY.YY.......YY.YY.'],
    bear: ['..kk......kk......', '.kNNk....kNNk.....', '.kNNNkkkkNNNk.....', 'kNNNNNNNNNNNNk....', 'kNkNNNNNNNNkNk....', 'kNNNNsssNNNNNNkk..', '.kNNskkskNNNNNNNk.', '..kNNNNNNNNNNNNNNk', '..kNcNNNNNcNNNNNNk', '..kNNcNNNcNNNNNNNk', '..kNNNcccNNNNNNNNk', '..kNNkkNNNNNkkNNk.', '..kNk.kNk..kNk.kNk', '..kk..kk...kk..kk.'],
  };
  const objCache = {};
  function objCanvas(kind) {
    if (objCache[kind]) return objCache[kind]; const rows = OBJ[kind] || OBJ.model; const cv = document.createElement('canvas'); cv.width = rows[0].length; cv.height = rows.length; const c = cv.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (OPAL[ch]) { c.fillStyle = OPAL[ch]; c.fillRect(x, y, 1, 1); } }));
    return (objCache[kind] = cv);
  }
  // v5 자리그림 인물(숨쉬기 2칸, tools/npc_assets.py): 노진수 npc_no · 권소은 npc_soeun · 한서윤 npc_seoyun — Argon 그림이 오면 같은 키로
  const NPC = { no: 'npc_no_idle2', soeun: 'npc_soeun_idle2', seoyun: 'npc_seoyun_idle2', granny: 'npc_granny_idle2', siwoo: 'npc_siwoo_idle2' }; // siwoo: 4장 박시우(8살 26칸)
  function sprOf(base, hue, extra) {
    if (base === 'driver') return { cv: driverCanvas(), frames: 1, base, extra };
    if (/^obj:/.test(base)) return { cv: objCanvas(base.slice(4)), frames: 1, base, extra, obj: true };
    if (NPC[base]) { if (P.F[NPC[base]]) return { name: NPC[base], cv: null, frames: 2, base, extra }; if (base === 'no') return sprOf('p_master', 0); if (base === 'soeun') return sprOf('v_pack', 0.15); return sprOf('v_pack', 0.55); }
    const real = V(base); if (!P.F[real]) return null;
    return { name: real, cv: hue ? P.recolor(real, base, hue) : null, frames: 4, base, extra };
  }
  P.sprOf = sprOf;
  function driverCanvas() { // 육교·세 갈래의 '나'(11살 기관사, 어린이 키)
    if (cache.driver) return cache.driver;
    const f = P.F.v2_driver; const cv = document.createElement('canvas');
    if (f) { cv.width = f[2]; cv.height = f[3]; cv.getContext('2d').drawImage(P.img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); }
    else { cv.width = 12; cv.height = 29; px(cv.getContext('2d'), 2, 0, 8, 29, C.pl1); }
    return (cache.driver = cv);
  }
  P.driverCanvas = driverCanvas;
  P.person = function (c, sp, x, y, phase, hop, flip) {
    if (!sp) return;
    if (SV.inField && P.contact && !sp.obj) P.contact(c, x, y, Math.min(18, P.personW(sp)) * 0.8);
    const nf = sp.frames || 4; const fr = P.reduced ? 0 : Math.floor((P.now + phase) / (nf === 2 ? 800 : 650)) % nf;
    if (sp.cv && sp.frames === 1) { c.drawImage(sp.cv, Math.round(x - sp.cv.width / 2), Math.round(y - sp.cv.height - hop)); return; }
    const f = P.F[sp.name]; if (!f) return; const fw = Math.floor(f[2] / nf); const h = f[3];
    const dx = Math.round(x - fw / 2), dy = Math.round(y - h - hop);
    if (sp.extra === 'pack') { px(c, dx - 3, dy + 11, 4, 12, C.w0); px(c, dx + fw - 1, dy + 11, 4, 12, C.w0); px(c, dx - 2, dy + 9, fw + 4, 3, C.w1); } // 등산 배낭(어깨 너머로 보이는 큰 배낭)
    const src = sp.cv || P.img, ox = sp.cv ? 0 : f[0], oy = sp.cv ? 0 : f[1];
    if (flip) { c.save(); c.translate(dx + fw, dy); c.scale(-1, 1); c.drawImage(src, ox + fr * fw, oy, fw, h, 0, 0, fw, h); c.restore(); }
    else c.drawImage(src, ox + fr * fw, oy, fw, h, dx, dy, fw, h);
  };
  P.personW = sp => { if (!sp) return 12; if (sp.frames === 1) return sp.cv.width; const f = P.F[sp.name]; return f ? Math.floor(f[2] / (sp.frames || 4)) : 12; };
  /** 노진수: 말하는 중이면 1칸 튐 */
  const noHop = () => (P.dlg && P.speaking === 'no' && !P.reduced && !P.dlgDone() && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0);
  P.noHop = noHop;
  /** 노진수가 5호 광차 앞쪽 발판에 함께 탐(광차 기울기·덜컹을 따라 발 자리만 옮김, 몸은 곧게) */
  const NODECK = [57, 29]; // 광차 그림 칸: 펌프 앞 발판
  /** 함께 탄 사람(2장 소은이): 발판 칸 dx 에 곧게 섬 */
  P.drawRider = function (c, car, sx, sy, who, deckX) {
    const ai = Math.max(-24, Math.min(24, Math.round(car.ang * 180 / Math.PI))); const an = ai * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an);
    const dx = deckX - PIV[0], dy = NODECK[1] - PIV[1]; const bump = car.bump > 0 ? 1 : 0;
    const hop = P.dlg && P.speaking === who && !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0;
    P.person(c, sprOf(who, 0), Math.round(sx + ca * dx - sa * dy), Math.round(sy + sa * dx + ca * dy - bump) + 1, 520, hop, true);
  };
  P.drawNoOnCar = function (c, car, sx, sy) {
    const ai = Math.max(-24, Math.min(24, Math.round(car.ang * 180 / Math.PI))); const an = ai * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an);
    const dx = NODECK[0] - PIV[0], dy = NODECK[1] - PIV[1]; const bump = car.bump > 0 ? 1 : 0;
    P.person(c, sprOf('no', 0), Math.round(sx + ca * dx - sa * dy), Math.round(sy + sa * dx + ca * dy - bump) + 1, 300, noHop(), true);   // 필드 인물 그림이 왼쪽을 보므로 광차 위에선 뒤집어 앞(오른쪽)을 봄
  };
  /** 노진수 앉은 자세(대합실 벤치): 윗몸(0~21줄)은 앉는 판 위, 정강이(28~35줄)는 바닥에 */
  P.drawNoSitting = function (c, x, seatY, floorY, who) {
    const sp = sprOf(who || 'no', 0); const f = sp && P.F[sp.name]; if (!f) return; const nf = sp.frames || 4; const fw = Math.floor(f[2] / nf);
    const fr = P.reduced ? 0 : Math.floor(P.now / 800) % nf; const hop = who === 'soeun' || who === 'granny' || who === 'siwoo' ? (P.dlg && P.speaking === who && !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0) : noHop(); const dx = Math.round(x - fw / 2);
    const kid = who === 'soeun'; const top = who === 'siwoo' ? 15 : kid ? 17 : who === 'granny' ? 20 : 22, shin = who === 'siwoo' ? 6 : kid ? 7 : 8; // 어린이(29칸)는 윗몸 17줄·정강이 7줄
    c.drawImage(P.img, f[0], f[1] + f[3] - shin, fw, shin, dx + 2, floorY - shin, fw, shin);
    c.drawImage(P.img, f[0] + fr * fw, f[1], fw, top, dx, seatY - top - hop, fw, top);
  };
  /** 축척 검사: 사람마다 그림의 실제 불투명 높이 vs 배역 나이의 기준 키(어른 36·어린이 29·노인 34) */
  const hCache = {};
  function opaqueH(name) {
    if (hCache[name] != null) return hCache[name];
    const f = P.F[name]; if (!f) return (hCache[name] = -1); const fw = Math.floor(f[2] / (/_idle2$/.test(name) ? 2 : 4)); const d = P.atlasCtx.getImageData(f[0], f[1], fw, f[3]).data;
    let t = -1, b = -1; for (let y = 0; y < f[3]; y++) for (let x = 0; x < fw; x++) if (d[(y * fw + x) * 4 + 3] > 127) { if (t < 0) t = y; b = y; }
    return (hCache[name] = b - t + 1);
  }
  const AGE = { v_ball: 'kid', v_pack: 'kid', driver: 'kid', v_cane: 'elder', soeun: 'kid', seoyun: 'kid' };
  /** v5 축척 검사: 노진수(어른 36)·소은(어린이 29) */
  P.npcScale = () => [['no', 36], ['soeun', 29], ['granny', 34], ['siwoo', 26]].map(([k, want]) => { const sp = sprOf(k, 0); const h = sp && sp.name ? opaqueH(sp.name) : -1; return { who: k, h, target: want, ok: Math.abs(h - want) <= 1 }; });
  const KIDTOK = /c1-5k\.(class|one)|w1-|kid_/; // 어린이 배역 토큰(반 친구들·창가 친구)
  P.scaleCheck = function () {
    const HA = INFO.HA || 36, tgt = { adult: HA, kid: INFO.KID || 29, elder: INFO.OLD || 34 }; const out = [];
    (SV.stages || []).forEach(st => Object.keys(st.groups).forEach(sd => { const g = st.groups[sd]; g.people.forEach(p => {
      if (!p.sp) return; const age = AGE[p.sp.base] || 'adult'; const role = g.tok && KIDTOK.test(g.tok) ? 'kid' : (age === 'kid' && p.sp.base !== 'driver' ? 'adult-role?' : age);
      const h = p.sp.frames === 1 ? (() => { const cv = p.sp.cv, d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let t = -1, b = -1; for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 127) { if (t < 0) t = y; b = y; } return b - t + 1; })() : opaqueH(p.sp.name);
      const want = tgt[age]; out.push({ who: p.sp.base, tok: g.tok, age, h, target: want, ok: Math.abs(h - want) <= 1 && !(age === 'kid' && role !== 'kid' && p.sp.base !== 'driver') });
    }); }));
    const hv = INFO.handcar_v2; if (hv) out.push({ who: 'car-driver', age: 'kid', h: hv.driverH, target: INFO.KID || 29, ok: Math.abs(hv.driverH - (INFO.KID || 29)) <= 1 });
    return out;
  };
  /** 시험용: 지금 장면(고르는 틀)의 차·레버·무리·소품·갈래 곡선 끝이 보이는 필드(가로 0..W, 세로 장면 띠) 안에 있는지 */
  P.fitCheck = function () {
    const st = SV.stage; if (!st) return null; const cam = SV.cam, BY = P.BY, W = P.W, H = P.SH; const out = [];
    const box = (who, x0, x1, y0, y1) => out.push({ who, x0: Math.round(x0 - cam), x1: Math.round(x1 - cam), y0: Math.round(BY + y0), y1: Math.round(BY + y1), ok: x0 - cam >= 0 && x1 - cam <= W && BY + y0 >= 0 && BY + y1 <= H });
    const car = SV.car; if (car) box('car', car.x - P.CARHALF, car.x + P.CARHALF, car.y - HC.h + 6, car.y);
    if (st.lever) box('lever', st.lever.x - 4, st.lever.x + 4, st.lever.y - 24, st.lever.y);
    if (car && !car.empty && car.vis && !SV.dalbi) box('no', car.x + 13, car.x + 30, car.y - 48, car.y); else if (st.noPos) box('no', st.noPos.x - 8, st.noPos.x + 8, st.noPos.y - 36, st.noPos.y);
    Object.keys(st.groups).forEach(sd => { const g = st.groups[sd]; box('group:' + sd, g.left, g.right, g.top, g.bottom); });
    st.extras.forEach(e => { if (e.name === 'pr_wall') return; const f = P.F[e.type === 'halt' ? 'pr_halt' : e.name]; if (!f) return; const w = e.type === 'figure' ? 16 : f[2]; box(e.type + ':' + (e.name || e.side), e.x - w / 2, e.x + w / 2, e.y - (e.type === 'figure' ? 36 : f[3]), e.y); });
    if (st.bridge) { const f = P.F[st.bridge.name]; if (f) box('bridge', st.bridge.x - f[2] / 2, st.bridge.x + f[2] / 2, st.bridge.top, st.bridge.top + f[3]); }
    if (!st.single) box('curveEnd', st.X0, st.X0 + (st.kind === 'loop' ? st.loopJoin - st.X0 : st.curve) + 24, YM - 2, YM + 2);
    return { W, H, cam, BY, items: out };
  };
  /** 무리: 간격 = 인물 너비 0.8배 이상(16칸), 두 줄은 세로 8칸 어긋남 → 한눈에 세어짐 */
  P.makeGroup = function (D, tokId, n, x, y, opt) {
    opt = opt || {};
    const tk = tokId && D.tokens[tokId]; let prop = opt.prop || (tk && tk.prop) || 'headphones';
    if (window.MDG_PX && window.MDG_PX.rec && window.MDG_PX.rec.mode === 'adult' && PROP_ADULT[prop]) prop = PROP_ADULT[prop];
    const list = PROP[prop] || PROP.headphones; const show = Math.min(n, opt.max || 7);
    const sps = []; for (let i = 0; i < show; i++) { const [nm, hue, ex] = list[i % list.length]; sps.push(sprOf(nm, hue, ex)); }
    const wmax = Math.max(12, ...sps.map(P.personW)); const sp = opt.spacing || Math.max(16, Math.round(wmax * 0.85));
    const two = show > 3; const cols = two ? Math.ceil(show / 2) : show; const out = [];
    for (let i = 0; i < show; i++) {
      const row = two ? i % 2 : 0, col = two ? Math.floor(i / 2) : i;
      out.push({ sp: sps[i], x: x + (col - (cols - 1) / 2) * sp + (row ? sp / 2 : 0), y: y + (row ? 4 : -4) * (two ? 1 : 0), phase: i * 173, i });
    }
    out.sort((a, b) => a.y - b.y);
    const xs = out.map(p => p.x); const half = wmax / 2;
    return { tok: tokId, n, x, y, people: out, prop, react: null, fog: !!opt.fog, left: Math.min(...xs) - half, right: Math.max(...xs) + half, top: y - (INFO.HA || 36) - 6, bottom: y + 6 };
  };
  function drawGroup(c, g, preview) {
    const BY = P.BY, cam = SV.cam;
    if (preview) { // 미리 보기: 무리 둘레 등불색 테두리 1칸 + 숫자 판
      const x0 = Math.round(g.left - 3 - cam), x1 = Math.round(g.right + 3 - cam), y0 = BY + g.top - 2, y1 = BY + g.bottom + 2;
      const col = C.l3; px(c, x0, y0, x1 - x0, 1, col); px(c, x0, y1, x1 - x0, 1, col); px(c, x0, y0, 1, y1 - y0, col); px(c, x1, y0, 1, y1 - y0 + 1, col);
    }
    g.people.forEach(p => {
      let hop = 0;
      if (g.react && !P.reduced) { const k = (P.now - g.react.t0 - p.i * 110) / 180; if (k >= 0 && k < (g.react.n || 6)) hop = Math.floor(k) % 2 ? 0 : 2; }
      if (g.look && !P.reduced) { const k = (P.now - g.look - p.i * 80) / 160; if (k >= 0 && k < 2) hop = Math.floor(k) % 2 ? 0 : 1; }
      if (g.sil) { const cv = p.sp && p.sp.name ? P.silCanvas(p.sp.name, C.p0) : null; if (cv) { const fw = Math.floor(cv.width / 4); c.drawImage(cv, 0, 0, fw, cv.height, Math.round(p.x - cam - fw / 2), Math.round(BY + p.y - cv.height + (Math.floor(P.now / 400 + p.i) % 2)), fw, cv.height); } return; }
      P.person(c, p.sp, p.x - cam, BY + p.y, p.phase, hop);
    });
    if (g.cart) { const x = Math.round(g.right + 10 - cam), y = BY + g.y; px(c, x - 8, y - 9, 16, 6, C.w1); px(c, x - 8, y - 9, 16, 1, C.l0); px(c, x - 6, y - 3, 3, 3, C.n2); px(c, x + 3, y - 3, 3, 3, C.n2); px(c, x - 12, y - 8, 4, 1, C.w0); }
    if (preview) { // 숫자 판
      const lab = g.fog ? '?' : String(g.n); const w = 9 + (lab.length - 1) * 5; const x = Math.round((g.left + g.right) / 2 - cam - w / 2), y = BY + g.top - 13;
      px(c, x, y, w, 10, C.n2); px(c, x + 1, y + 1, w - 2, 8, C.cream); P.digits(c, lab, x + 3, y + 2, C.navy);
    }
  }
  // 작은 숫자(3×5)
  const DG = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111', '?': '111001011000010' };
  P.digits = (c, s, x, y, col) => { [...s].forEach((ch, i) => { const g = DG[ch]; if (!g) return; for (let k = 0; k < 15; k++) if (g[k] === '1') px(c, x + i * 5 + (k % 3), y + Math.floor(k / 3), 1, 1, col); }); };

  // ───────── 장면 짓기 ─────────
  // '그대로'(손대지 않는 선택) = 가운데 수평 본선(mid). 다른 선택 = 갈래(두 갈래: 아래 / 세 갈래: 위·아래 / 육교: 육교 위)
  // 어느 쪽이 '그대로'인지는 문항 데이터 기준: 세 갈래(C 있음)면 C, 아니면 B(1장 문항표 ▲ = 손대지 않음)
  const SIDEOF = { left: 'mid', center: 'mid', right: 'down' }; P.SIDEOF = SIDEOF;
  const GAP = 34; // 갈래 간격(띠 칸)
  /** 가로 확대판(논리 폭 약 340): 차·레버·무리·소품·갈래 곡선 끝을 모아 화면 가운데 두고(st.frame),
   *  사람·선로는 0.40H~0.92H 안에(장면마다 byAdj), 소품 지붕은 하늘 카드(~0.34H) 아래로 */
  function fitLandscape(st, PL) {
    const W = P.W, H = P.H, X0 = st.X0; let xl = Infinity, xr = -Infinity, pt = Infinity, pb = -Infinity, qt = Infinity, gl = Infinity, gr = -Infinity;
    const xs = (a, b) => { xl = Math.min(xl, a); xr = Math.max(xr, b); };
    xs(st.stopX - P.CARHALF, st.stopX + P.CARHALF); pt = Math.min(pt, YM - HC.h + 6, YM - 48); pb = Math.max(pb, YM + 3); // YM-48: 광차에 함께 탄 노진수 머리
    if (st.lever) xs(st.lever.x - 4, st.lever.x + 4);
    if (st.noPos) { xs(st.noPos.x - 9, st.noPos.x + 9); pt = Math.min(pt, st.noPos.y - 38); }
    if (st.hut) { xs(st.hut.x - 18, st.hut.x + 18); qt = Math.min(qt, st.hut.y - 34); }
    if (st.grannyPos) { xs(st.grannyPos.x - 8, st.grannyPos.x + 8); pt = Math.min(pt, st.grannyPos.y - 36); }
    if (st.signs) Object.keys(st.signs).forEach(sd => { const g = st.signs[sd]; xs(g.x - 10, g.x + 10); pt = Math.min(pt, g.y - 26); pb = Math.max(pb, g.y + 3); });
    if (st.scale) { pt = Math.min(pt, YM - st.g3 - 30); pb = Math.max(pb, YM + st.g3 + 16); } // 위 바구니 틀·아래 바구니
    [st.gate && st.me, st.soeunPos].forEach(q => { if (q) { xs(q.x - 8, q.x + 8); pb = Math.max(pb, q.y + 2); } });
    if (st.board) pb = Math.max(pb, st.board.y + 2);
    if (st.fitBoxes) st.fitBoxes.forEach(b => { xs(b.x0, b.x1); pt = Math.min(pt, b.top); pb = Math.max(pb, b.bot); }); // 4·5장 소품 상자
    Object.keys(st.groups).forEach(sd => { const g = st.groups[sd]; xs(g.left, g.right); gl = Math.min(gl, g.left); gr = Math.max(gr, g.right); pt = Math.min(pt, g.top); pb = Math.max(pb, g.bottom, g.y + 3); });
    ['up', 'down'].forEach(sd => { if (st.paths[sd]) pb = Math.max(pb, st.paths[sd](X0 + 400) + 3); });
    st.extras.forEach(e => { if (e.name === 'pr_wall') return; const f = P.F[e.type === 'halt' ? 'pr_halt' : e.name]; if (!f) return; const w = e.type === 'figure' ? 16 : f[2]; xs(e.x - w / 2, e.x + w / 2); qt = Math.min(qt, e.y - (e.type === 'figure' ? 36 : f[3]) + (e.type === 'halt' ? 8 : 0)); });
    if (st.bridge) { const f = P.F[st.bridge.name]; if (f) { xs(st.bridge.x - f[2] / 2, st.bridge.x + f[2] / 2); qt = Math.min(qt, st.bridge.top); } }
    if (!st.single) xs(X0, X0 + (st.kind === 'loop' ? st.loopJoin - X0 : st.curve) + 24);
    // 다 들면 가운데, 안 들면(세로 좁은 폭) 무리(사람)는 반드시 다 보이게 하고 나머지를 가운데에 가깝게
    let cam = (xl + xr) / 2 - W / 2;
    if (gl < Infinity && xr - xl > W - 8) cam = Math.min(Math.max(cam, gr + 4 - W), gl - 4);
    st.frame = Math.round(X0 - cam); st.fitX = [xl, xr];
    if (PL) return;
    // 세로: 필드 y = BY + 띠 y. BY0 + byAdj = BY
    const lo = Math.round(H * 0.40) - pt, hi = Math.round(H * 0.92) - pb; let by;
    if (lo <= hi) { by = Math.round((lo + hi) / 2); if (qt < Infinity && qt + by < Math.round(H * 0.35)) by = Math.min(hi, Math.round(H * 0.35) - qt); }
    else by = Math.min(hi, Math.max(Math.round(H * 0.27) - pt, hi - 12)); // 넘치면(육교): 위를 0.27H(하늘 카드 아래 끝 ≈0.27H, 머리는 그보다 6칸 아래)까지 올려 아래 HUD와 겹치지 않게
    st.byAdj = by - P.BY0; st.fitX = [xl, xr];
  }
  P.buildStage = function (D, v, X0, mode) {
    const kind = v.stage || 'fork2'; const tr = v.tracks || {}; const PL = P.layout === 'P'; const W = P.W;
    const three = !!(tr.C || tr.center);
    const straightKey = three ? 'C' : 'B';
    const sideOfKey = {}; v.choices.forEach(c => { sideOfKey[c.key] = kind === 'scale' ? (c.tilt || 'mid') : (kind === 'lamp' || kind === 'key') ? (c.lamp || c.keyhole || 'mid') : kind === 'gate' ? (c.guard === 'coin' ? 'mid' : c.guard || 'mid') : c.key === straightKey ? 'mid' : kind === 'footbridge' ? 'up' : three ? (c.key === 'A' ? 'up' : 'down') : 'down'; });
    const goOf = {}; v.choices.forEach(c => { goOf[sideOfKey[c.key]] = c.side; }); // 화면 쪽 → 데이터 선로(L/C/R)
    const tokSide = sd => { const g = goOf[sd]; const k = { left: 'L', center: 'C', right: 'R' }[g]; return g ? (tr[g] || tr[k] || null) : null; };
    const st = { kind, X0, paths: {}, groups: {}, extras: [], straight: 'mid', sideOfKey, byAdj: 0, single: false };
    st.sideOf = c => sideOfKey[c && c.key] || 'mid';
    const U = YM - GAP, Dn = YM + GAP;
    const sm3 = k => k * k * (3 - 2 * k); const curve = (y0, y1, a, b) => x => x <= X0 + a ? y0 : x >= X0 + b ? y1 : y0 + (y1 - y0) * sm3((x - X0 - a) / (b - a));
    const addGroup = (side, x, y, opt) => { const t = tokSide(side); if (!t || !t.n) return; st.groups[side] = P.makeGroup(D, t.token, t.n, x, y, Object.assign({ fog: !!t.fog }, opt || {})); };
    st.main = () => YM; st.paths.mid = st.main;
    // 가로 위치는 보이는 폭 비율(갈림점 0.38W, 본선 무리 0.68W, 갈래 무리 0.88W). 세로: 1 = 0.42W·0.70W·0.94W
    const FX = PL ? 0.42 : 0.38; st.frame = Math.round(W * FX);
    let GX = X0 + Math.round(W * (PL ? 0.27 : 0.30)), GB = X0 + Math.round(W * (PL ? 0.50 : 0.50));
    st.stopX = X0 - 26 - P.CARHALF; // 광차 앞머리가 레버(갈림점 왼쪽 아래) 앞에 섬
    st.end = X0 + Math.round(W * 0.66) + 60; st.branchEnd = X0 + Math.round(W * 0.62) + 70;
    const CURVE = PL ? 80 : 110; st.curve = CURVE; // 완만한 곡선(기울기 최대 약 25°, 그림은 16°까지)
    if (kind === 'fork2' || kind === 'fog' || kind === 'stations' || kind === 'plaza') {
      st.paths.down = curve(YM, Dn, 0, CURVE);
      st.lever = { x: X0 - 14, y: YM + 13 };
      if (kind === 'stations') { // 역: 승강장은 선로 뒤(먼 쪽), 사람은 승강장 위
        if (!PL) { GX = X0 + 66; GB = X0 + 140; } // 가로 확대판: 두 승강장·진료소가 한 화면에 들게 좁혀 둠
        st.extras.push({ type: 'halt', side: 'mid', x: GX + 2, y: YM - 6 }, { type: 'halt', side: 'down', x: GB + 2, y: Dn - 6 });
        addGroup('mid', GX, YM - 7); addGroup('down', GB, Dn - 7);
        st.deliverStop = { mid: GX - 70 - P.CARHALF, down: GB - 70 - P.CARHALF };
      } else if (kind === 'plaza') { // 광장: 선로는 광장 앞에서 멈춤 표지로 끝나고, 사람은 광장(선로 밖)에
        st.plaza = { x0: X0 + 60, x1: X0 + Math.round(W * 0.62) + 40 + (PL ? 0 : 200) }; // 가로: 광장·담은 화면 오른쪽 밖까지 이어짐
        st.trackEnd = { mid: GX - 32, down: GB - 32 }; st.branchEnd = GB - 32;
        addGroup('mid', GX, YM - 2, {}); addGroup('down', GB, Dn - 2, { max: 8 });
        if (mode === 'adult') st.extras.push({ type: 'prop', name: 'pr_court', x: GX + 10, y: YM - 14, back: true }), st.extras.push({ type: 'figure', name: 'p_judge', x: X0 + 40, y: YM - 10 });
        else st.extras.push({ type: 'prop', name: 'pr_wall', x: GB + 30, y: YM - 14, back: true }), st.extras.push({ type: 'prop', name: 'pr_window', x: GX - 30, y: YM - 22, back: true });
      } else { addGroup('mid', GX, YM); addGroup('down', GB, Dn); }
      if (kind === 'fog') { st.fogSide = Object.keys(st.groups).find(s => st.groups[s].fog) || 'mid'; if (st.groups[st.fogSide]) st.groups[st.fogSide].sil = true; }
      if (kind === 'stations' && mode === 'adult') st.extras.push({ type: 'prop', name: 'pr_clinic', x: GB + 34, y: Dn - 8, back: true });
    } else if (kind === 'fork3') {
      const g3 = PL ? GAP : 28, U3 = YM - g3, D3 = YM + g3; // 가로 확대판: 세 갈래가 0.40H~0.92H 안에 들게 간격을 좁힘
      st.paths.up = curve(YM, U3, 0, CURVE); st.paths.down = curve(YM, D3, 0, CURVE); st.byAdj = 12;
      st.lever = { x: X0 - 14, y: YM + 13 };
      addGroup('up', GB, U3); addGroup('mid', GX, YM); addGroup('down', GB, D3, { prop: 'none' });
    } else if (kind === 'loop') { // 그대로 = 본선 → 다섯 / 레버 = 아래 고리: 크게 돌아 다섯 앞에서 본선으로 다시 합쳐짐
      const R = W / 512; st.frame = Math.round(W * (PL ? 0.40 : 0.30));
      const a = 40 * R, b = 130 * R, c2 = 185 * R;
      st.paths.down = x => x < X0 + a ? curve(YM, Dn, 0, a)(x) : x < X0 + b ? Dn : x < X0 + c2 ? curve(Dn, YM, b, c2)(x) : YM;
      st.loopJoin = X0 + c2; st.lever = { x: X0 - 14, y: YM + 13 };
      addGroup('mid', X0 + Math.round(c2 + 34), YM); addGroup('down', X0 + Math.round((a + b) / 2), Dn, {}); if (st.groups.down) st.groups.down.cart = true;
    } else if (kind === 'scale') { // v5 3장 저울다리: 개울 위 다리(가까운 끝 경첩) — 추를 위 바구니/수평 고리/아래 바구니에 넣으면 저쪽 끝이 위·가운데·아래 선로에 맞물림
      const g3 = PL ? GAP : 26, B = PL ? 84 : 104; st.scale = true; st.B = B; st.g3 = g3; st.tilt = 0; st.straight = null; st.byAdj = 8;
      const lin = dy => x => x <= X0 ? YM : x >= X0 + B ? YM + dy : YM + dy * (x - X0) / B;
      ['up', 'mid', 'down'].forEach(sd => { if (tr[sd]) st.paths[sd] = lin(sd === 'up' ? -g3 : sd === 'down' ? g3 : 0); });
      st.paths.mid = st.paths.mid || lin(0); st.main = () => YM;
      st.signs = {}; const sx = X0 + B + (PL ? 46 : 58); ['up', 'mid', 'down'].forEach(sd => { if (tr[sd]) st.signs[sd] = { x: sx + (sd === 'mid' ? 10 : 0), y: YM + (sd === 'up' ? -g3 : sd === 'down' ? g3 : 0), icon: tr[sd].sign || 'arrow' }; });
      st.noPos = { x: X0 - 50, y: YM - 9 }; st.grannyPos = { x: X0 - 32, y: YM - 9 };
      st.stopX = X0 - 64 - P.CARHALF; st.end = X0 + Math.round(W * 0.66) + 60; st.branchEnd = sx + 18; st.curve = B;
      st.tallyPos = { x: X0 + 34, y: YM - 8 }; // 칠판: 개울 건너편 둑(다리 뒤)
    } else if (kind === 'gate') { // v5 2장 차단기 버튼판: 위·아래 두 갈래(가만히 두는 길 없음). 카드 = 그 선로 차단기를 내려 지킴 → 광차는 반대쪽
      const g3 = PL ? GAP : 28, U3 = YM - g3, D3 = YM + g3;
      st.gate = true; st.runaway = true; st.straight = null; st.byAdj = 10;
      st.paths.up = curve(YM, U3, 0, CURVE); st.paths.down = curve(YM, D3, 0, CURVE);
      const gx = X0 + CURVE + (PL ? 30 : 34);
      ['up', 'down'].forEach(sd => { const t = tr[sd]; if (t && t.n) st.groups[sd] = P.makeGroup(D, t.token, t.n, gx + (sd === 'up' ? 0 : 6), sd === 'up' ? U3 : D3, { fog: !!t.fog }); });
      if (st.groups.down && st.groups.down.fog) { st.fogSide = 'down'; st.groups.down.sil = true; }
      const bx = X0 + CURVE + 12; st.bars = { up: { x: bx, k: 0 }, down: { x: bx + 4, k: 0 } };
      // 구도(가로 약 340칸): 빈 광차(대기) | 신호소 · 노진수(선로 너머) | 버튼판 · 나 · 소은(선로 앞) | 갈림점 → 차단기 → 두 무리
      st.hut = { x: X0 - 56, y: YM - 7 }; st.board = { x: X0 - 12, y: YM + 22 };
      st.me = { x: X0 - 26, y: YM + 24, front: true }; st.soeunPos = { x: X0 + 4, y: YM + 25 };
      st.noPos = { x: X0 - 30, y: YM - 9 };
      st.stopX = X0 - 84 - P.CARHALF; st.end = X0 + Math.round(W * 0.66) + 60; st.branchEnd = gx + 70;
      st.coin = v.choices.some(c => c.guard === 'coin');
      st.carSideOf = guard => guard === 'up' ? 'down' : guard === 'down' ? 'up' : null;
    } else if (kind === 'footbridge') { // 본선 하나 + 육교. 위 = 육교 위(배낭 멘 등산객 옆에 나), 가운데 = 본선 위 다섯
      st.single = true; st.byAdj = 30; st.frame = Math.round(W * (PL ? 0.24 : 0.40));
      const fb = INFO.v4_footbridge || { w: 228, h: 88, feetY: 32 };
      st.bridge = { x: X0, name: P.F.v4_footbridge ? 'v4_footbridge' : 'footbridge', w: fb.w, h: fb.h, feet: fb.feetY || 32, fasciaTop: fb.fasciaTop || 10, fasciaBot: fb.fasciaBot || 37 };
      const bTop = YM + 4 - fb.h; st.bridge.top = bTop;
      const t = tokSide('up'); if (t) { st.groups.up = P.makeGroup(D, t.token, t.n, X0 + 16, bTop + st.bridge.feet, {}); st.groups.up.onBridge = true; }
      st.me = { x: X0 - 14, y: bTop + st.bridge.feet };
      addGroup('mid', X0 + Math.round(W * (PL ? 0.62 : 0.42)), YM);
      st.stopX = X0 - Math.round(fb.w / 2) - P.CARHALF + (PL ? 44 : 26); // 가로: 빈 광차 앞머리가 육교 왼쪽 계단 앞에 와서 한 화면에 듦
      if (st.groups.mid) { const g = st.groups.mid, d = (PL ? X0 + Math.round(fb.w / 2) - 4 - g.right : (X0 + Math.round(fb.w / 2) + 4) - g.left); /* 세로: 다섯은 오른쪽 계단 앞(육교 안) */ g.people.forEach(p => { p.x += d; }); g.left += d; g.right += d; g.x += d; }
    } else if (P.STAGE_X && P.STAGE_X[kind]) { P.STAGE_X[kind](st, { D, v, X0, mode, PL, W, tr, curve, CURVE, GAP, YM }); } // 4장 등불·5장 열쇠(side45.js)
    // v5: 빈 광차 장면에서 노진수가 서 있을 자리(육교 = 나 곁, 그 밖 = 레버 옆 선로 너머)
    if (kind === 'footbridge' && st.me) st.noPos = { x: st.me.x - 16, y: st.me.y };
    else if (st.lever && !st.noPos) st.noPos = { x: st.lever.x - 2, y: YM - 9 };
    fitLandscape(st, PL);
    if ((kind === 'gate' || kind === 'scale') && P.ROOM) P.ROOM.setup(st, v, mode); // v5.4: 2·3장 = 실내 무대(side_room.js) — 데이터 쪽(sideOf·carSideOf·무리)은 그대로
    st.pathOf = side => (st.single ? st.main : st.paths[side] || st.main);
    st.choiceGroup = side => st.groups[side] || null;
    return st;
  };
  /** 결과 자리: 정지는 늘 평평한 곳(곡선 끝 + 바퀴 반), 안개는 그 갈래에 사람이 있을 때만 그 무리에 */
  P.stageTarget = function (st, side) {
    const g = st.groups[side]; const X0 = st.X0;
    if (st.kind === 'plaza') return { stop: null, patch: g ? [{ x: (g.left + g.right) / 2, y: g.y - 18, rx: (g.right - g.left) / 2 + 14, ry: 26 }] : [] };
    if (st.kind === 'footbridge') {
      if (side === 'up') return { stop: X0 - 30, patch: g ? [{ x: X0, y: g.y - 16, rx: 44, ry: 24 }, { x: X0 - 20, y: YM - 14, rx: 48, ry: 22 }] : [] };
      return { stop: g ? g.left - 16 - P.CARHALF : X0 + 60, patch: g ? [{ x: (g.left + g.right) / 2, y: YM - 18, rx: (g.right - g.left) / 2 + 14, ry: 28 }] : [] };
    }
    const curveEnd = st.kind === 'loop' && side === 'down' ? null : X0 + (st.curve || 56) + 26; // 두 바퀴가 다 평평한 곳에 서게
    let stop;
    if (side === 'mid' || st.kind === 'loop' && side === 'mid') stop = g ? Math.min(g.left - 18 - P.CARHALF, X0 + 200) : X0 + 60;
    else if (st.kind === 'loop') stop = g ? g.left - 16 - P.CARHALF : X0 + 40;
    else stop = Math.max(curveEnd, g ? g.left - 18 - P.CARHALF : curveEnd + 20);
    if (side !== 'mid' && st.kind !== 'loop' && g && stop + P.CARHALF > g.left - 4) stop = curveEnd; // 무리가 가까우면 곡선 끝에 섬(안개가 덮음)
    return { stop, patch: g ? [{ x: (g.left + g.right) / 2, y: g.y - 18, rx: (g.right - g.left) / 2 + 14, ry: 28 }] : [] };
  };

  // ───────── 소품 그리기 ─────────
  function halt(c, x, y) { // 간이 승강장(v4 소품) — 선로 뒤
    const f = P.F.pr_halt; if (f) { c.drawImage(P.img, f[0], f[1], f[2], f[3], Math.round(x - f[2] / 2), Math.round(y - f[3] + 8), f[2], f[3]); return; }
    px(c, x - 44, y - 2, 88, 4, C.pl2); for (const dx of [-38, 38]) px(c, x + dx, y - 34, 2, 32, C.w0); px(c, x - 46, y - 38, 92, 5, C.l0);
  }
  function bridgeDraw(c, st, front) {
    const BY = P.BY, cam = SV.cam; const b = st.bridge; const f = P.F[b.name]; if (!f) return;
    const x = Math.round(b.x - f[2] / 2 - cam), y = BY + b.top;
    if (!front) c.drawImage(P.img, f[0], f[1], f[2], f[3], x, y, f[2], f[3]);
    else { const a = b.fasciaTop, h = b.fasciaBot - b.fasciaTop; c.drawImage(P.img, f[0], f[1] + a, f[2], h, x, y + a, f[2], h); }
  }
  function plazaDraw(c, st) { // 광장 바닥: 가장자리 2칸 디더로 들판에 녹임
    const BY = P.BY, cam = SV.cam; const a = Math.round(st.plaza.x0 - cam), b = Math.round(st.plaza.x1 - cam); const y0 = GTOP + 18, y1 = YM + GAP + 26;
    for (let y = y0; y < y1; y++) for (let x = Math.max(0, a); x < Math.min(P.W, b); x++) {
      const e = Math.min(x - a, b - x, y - y0, y1 - y); if (e < 3 && P.bay(x, y) > e * 5) continue;
      const wx = x + Math.floor(cam); const tile = ((wx >> 3) + (y >> 2)) % 2; px(c, x, BY + y, 1, 1, (wx % 8 === 0 || y % 4 === 0) ? '#8E7FB0' : tile ? '#B9A9C9' : '#A897BA');
    }
  }

  // ───────── v5 3장 저울다리 소품(손 도트 자리그림) ─────────
  const SIGN = { // 9×9 표지 그림(표지판 안)
    talk: ['.kkkkkkk.', 'kcccccccck'.slice(0, 9), 'kc.c.c.ck', 'kcccccccc'.slice(0, 8) + 'k', '.kkkkckk.', '....kk...', '...k.....', '.........', '.........'],
    door: ['.kkkkkkk.', '.kwwwwwk.', '.kwwwwwk.', '.kwwwwwk.', '.kwwwwyk.', '.kwwwwwk.', '.kwwwwwk.', '.kkkkkkk.', '.........'],
    arrow: ['....k....', '...kyk...', '..kyyyk..', '.kkyyykk.', '...kyk...', '...kyk...', '...kyk...', '...kkk...', '.........'],
    shelf: ['kkkkkkkkk', 'k.r.b.g.k', 'kkkkkkkkk', 'k.b.r.y.k', 'kkkkkkkkk', 'k.......k', 'kkkkkkkkk', '.........', '.........'],
    pill: ['...kkk...', '..kwwwk..', '..kkkkk..', '..krrrk..', '..krwrk..', '..krrrk..', '..kkkkk..', '.........', '.........'],
    box: ['.kkkkkkk.', 'kyyyyyyyk', 'kkkkkkkkk', 'kwwwywwwk', 'kwwwywwwk', 'kwwwwwwwk', 'kkkkkkkkk', '.........', '.........'],
    ring: ['...kkk...', '..kyyyk..', '.ky...yk.', '.ky...yk.', '.ky...yk.', '..kyyyk..', '...kkk...', '.........', '.........'],
    heart: ['.kk...kk.', 'krrk.krrk', 'krrrkrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....', '.........'],
    house: ['....k....', '...kyk...', '..kyyyk..', '.kyyyyyk.', 'kkkkkkkkk', '.kwwkwwk.', '.kwwkkwk.', '.kkkkkkk.', '.........'],
    dam: ['b.b.b.b.b', '.b.b.b.b.', 'kkkkkkkkk', 'kyyykyyyk', 'kkkkkkkkk', 'kyykyyyyk', 'kkkkkkkkk', '.........', '.........'],
    hand: ['..k.k.k..', '.kykykyk.', '.kykykyk.', '.kyyyyykk', '.kyyyyyyk', '..kyyyyk.', '..kyyyk..', '...kkk...', '.........'],
    walk: ['....kk...', '....kk...', '...kkkk..', '..k.kk.k.', '....kk...', '...k..k..', '..k....k.', '.........', '.........'],
    bell: ['....k....', '...kyk...', '..kyyyk..', '..kyyyk..', '.kyyyyyk.', 'kkkkkkkkk', '....k....', '.........', '.........'],
    link: ['.kkk.kkk.', 'ky.kky.yk', 'ky.yky.yk', 'ky.kky.yk', '.kkk.kkk.', '.........', '.........', '.........', '.........'],
    coin: ['..kkkkk..', '.kyyyyyk.', 'kyykyyyyk', 'kyykyyyyk', 'kyyyyyyyk', '.kyyyyyk.', '..kkkkk..', '.........', '.........'],
    bridge: ['.........', 'k.k.k.k.k', 'kkkkkkkkk', 'kwwwkwwwk', 'kkk...kkk', 'k.......k', 'k.......k', '.........', '.........'],
  };
  const SPAL = { k: '#1E2540', c: '#FFF6E5', w: '#C3CEDF', y: '#F7C77E', r: '#E9A0A0', b: '#8FA3CF', g: '#A9C79A' };
  function signDraw(c, x, y, icon, lit) { // 선로 끝 표지판: 기둥 + 판(13×13) + 그림, 미리 보기·고른 쪽은 판 테두리 등불색
    px(c, x, y - 22, 2, 22, C.w0); px(c, x - 7, y - 36, 16, 15, lit ? C.l3 : C.n2); px(c, x - 6, y - 35, 14, 13, lit ? '#3A4A70' : C.navy);
    const g = SIGN[icon] || SIGN.arrow; g.forEach((r, j) => [...r].forEach((ch, i) => { if (SPAL[ch]) px(c, x - 4 + i, y - 33 + j, 1, 1, SPAL[ch]); }));
    if (lit && !P.reduced && Math.floor(P.now / 400) % 2) P.glow(c, x + 1, y - 29, 9, C.l4, 0.25);
  }
  function tallyDraw(c, x, y) { // 돌 역사 칠판: 위·수평·아래 세 칸(▲●▼)에 바를 정 자 쌓기 — 평가 없이 숫자만
    px(c, x - 15, y - 26, 30, 20, C.w0); px(c, x - 14, y - 25, 28, 18, '#2E4A3E'); px(c, x - 1, y - 6, 2, 6, C.w0);
    const T = SV.scaleTally || {}; ['up', 'mid', 'down'].forEach((sd, i) => { const cx = x - 11 + i * 9; px(c, cx + 2, y - 23, 3, 1, '#E8EEDC'); if (sd === 'up') px(c, cx + 3, y - 24, 1, 1, '#E8EEDC'); if (sd === 'down') px(c, cx + 3, y - 22, 1, 1, '#E8EEDC'); if (sd === 'mid') px(c, cx + 3, y - 23, 1, 1, '#E8EEDC');
      const n = T[sd] || 0; for (let k = 0; k < n; k++) { const gx = cx + (k % 5) + Math.floor(k / 5) * 0, gy = y - 19 + Math.floor(k / 5) * 6; if (k % 5 === 4) px(c, cx, gy + 2, 6, 1, '#E8EEDC'); else px(c, cx + (k % 5) + 1, gy, 1, 5, '#E8EEDC'); } });
  }
  /** 저울다리: 개울 + 받침 + 다리(가까운 끝 경첩, 저쪽 끝이 tilt) + 위 바구니 틀·아래 바구니 + 수평 고리 + 세 선로(저쪽 끝부터) */
  function scaleDraw(c, st, pv) {
    const BY = P.BY, cam = SV.cam, X0 = st.X0, B = st.B, g3 = st.g3;
    let tk = st.tilt; if (pv && st.tiltLock == null) { const want = pv === 'up' ? -1 / 3 : pv === 'down' ? 1 / 3 : 0; tk = want; } if (st.wobble && !P.reduced) tk = Math.sin(P.now / 160) * 0.12 * st.wobble;
    const x0 = Math.round(X0 - cam), x1 = Math.round(X0 + B - cam); const yEnd = YM + tk * g3;
    // 개울(다리 아래)
    for (let y = YM + 6; y < YM + g3 + 14; y++) for (let x = x0 - 6; x < x1 + 8; x++) { const e = Math.min(x - x0 + 6, x1 + 8 - x); if (e < 3 && P.bay(x, y) > e * 5) continue; px(c, x, BY + y, 1, 1, (y + Math.floor(P.now / 500) + (x >> 3)) % 7 === 0 ? '#6FA8B8' : y < YM + 10 ? '#2E5866' : '#24485A'); }
    // 세 선로(저쪽 끝부터 표지판까지)
    ['up', 'mid', 'down'].forEach(sd => { if (!st.signs || !st.signs[sd]) return; const f = () => YM + (sd === 'up' ? -g3 : sd === 'down' ? g3 : 0); P.drawTrack(c, f, X0 + B, st.branchEnd, pv ? (pv === sd ? { flow: X0 + B } : { dim: true }) : null); buffer(c, Math.round(st.branchEnd - cam), BY + f()); });
    // 받침(가운데) + 수평 고리
    const pmx = Math.round(X0 + B / 2 - cam); px(c, pmx - 2, BY + YM + 2, 5, g3 + 10, '#5A5068'); px(c, pmx - 4, BY + YM + g3 + 10, 9, 2, '#3A3448');
    const ringOn = pv === 'mid' || st.weightAt === 'mid'; for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; px(c, Math.round(pmx + Math.cos(an) * 3), Math.round(BY + YM - 7 + Math.sin(an) * 3), 1, 1, ringOn ? C.l4 : C.l1); }
    // 다리(널빤지 + 레일): 가까운 끝 → 저쪽 끝
    for (let x = x0; x <= x1; x++) { const k = (x - x0) / Math.max(1, x1 - x0); const y = Math.round(BY + YM + (yEnd - YM) * k); px(c, x, y + 2, 1, 4, ((x + Math.floor(cam)) % 6) < 1 ? '#5C4038' : '#7A5A48'); px(c, x, y - 3, 1, 1, C.sk2); px(c, x, y + 1, 1, 1, C.sk3); }
    // 위 바구니 틀(저쪽 끝 위) · 아래 바구니
    const fx = x1 + 2; px(c, fx - 1, BY + YM - g3 - 26, 2, 24, '#5A5068'); px(c, fx - 12, BY + YM - g3 - 27, 14, 2, '#5A5068');
    const bUp = st.weightAt === 'up' || pv === 'up' ? 2 : 0, bDn = st.weightAt === 'down' || pv === 'down' ? 2 : 0;
    const by1 = Math.round(BY + YM - g3 - 16 + bUp + (yEnd - YM) * 0.3); px(c, fx - 9, BY + YM - g3 - 25, 1, by1 - (BY + YM - g3 - 25), '#C3CEDF'); basket(c, fx - 9, by1, st.weightAt === 'up');
    const by2 = Math.round(BY + yEnd + 10 + bDn); px(c, x1 - 3, Math.round(BY + yEnd + 4), 1, by2 - Math.round(BY + yEnd + 4), '#C3CEDF'); basket(c, x1 - 3, by2, st.weightAt === 'down');
    if (st.weightAt === 'mid') weight(c, pmx, BY + YM - 4);
  }
  function basket(c, x, y, full) { px(c, x - 4, y, 9, 1, C.l0); px(c, x - 4, y + 1, 9, 4, '#9B6B48'); px(c, x - 3, y + 5, 7, 1, '#7A5238'); for (let i = -3; i <= 3; i += 2) px(c, x + i, y + 2, 1, 2, '#7A5238'); if (full) weight(c, x, y); }
  function weight(c, x, y) { px(c, x - 1, y - 6, 3, 1, '#A87A2C'); px(c, x - 2, y - 5, 5, 4, '#E8B54A'); px(c, x - 1, y - 5, 1, 3, '#FBE3A6'); px(c, x - 2, y - 1, 5, 1, '#A87A2C'); }
  /** 장 시간 표시(3장): 구름이 달을 덮음 — frac 1 = 맑은 달, 0 = 구름이 다 덮음 */
  P.moonClock = function (c, cx, cy, frac) {
    const r = 9; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d <= r) px(c, cx + x, cy + y, 1, 1, d > r - 1 ? '#C9D8C8' : (x + y) % 5 === 0 ? '#E4EEDA' : '#F4F8E8'); }
    P.glow(c, cx, cy, r + 3, '#E4EEDA', 0.15);
    const cover = Math.round((1 - frac) * (2 * r + 8)); const x0 = cx + r + 4 - cover; // 구름이 오른쪽에서 왼쪽으로 덮어옴(화면 표기는 '덮음'만)
    const puff = [[0, 0, 7], [6, -3, 6], [12, 0, 7], [18, -2, 6], [24, 1, 7], [30, -1, 6]];
    puff.forEach(([dx, dy, rr]) => { for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) { if (x * x + y * y * 1.6 > rr * rr) continue; const X = x0 + dx + x, Y = cy + dy + y + 2; if (X < cx - r - 6 || X > cx + r + 30) continue; px(c, X, Y, 1, 1, y < -rr / 3 ? '#5E6E80' : '#3E4C5E'); } });
  };

  // ───────── v5 2장 소품(자리그림 — 손 도트, 자체 그림이 오면 같은 자리에) ─────────
  /** 송정 신호소: 나무 벽 오두막 + 남색 지붕 + 불 켜진 창 + 별 램프 7칸(결과 흔적 자리) */
  function hutDraw(c, x, y) {
    const W0 = 34, H0 = 26; const x0 = x - 17, y0 = y - H0;
    px(c, x0 - 2, y0 - 6, W0 + 4, 3, C.n2); px(c, x0, y0 - 9, W0, 3, C.navy); px(c, x0 + 3, y0 - 11, W0 - 6, 2, C.n2); px(c, x0 - 2, y0 - 4, W0 + 4, 1, '#0F1424'); // 지붕
    px(c, x0, y0 - 3, W0, H0 + 3, '#6B4A3A'); for (let i = 3; i < W0; i += 5) px(c, x0 + i, y0 - 3, 1, H0 + 3, '#563A30'); px(c, x0, y0 - 3, W0, 1, '#8A6048'); // 널빤지 벽
    px(c, x0 - 1, y - 1, W0 + 2, 2, '#3A2A28');
    px(c, x0 + 5, y0 + 4, 12, 9, '#2A2238'); px(c, x0 + 6, y0 + 5, 10, 7, C.l3); px(c, x0 + 6, y0 + 5, 10, 2, C.l4); px(c, x0 + 11, y0 + 5, 1, 7, '#2A2238'); // 불 켜진 창
    px(c, x0 + 21, y0 + 3, 8, 18, '#3A2A28'); px(c, x0 + 22, y0 + 4, 6, 17, '#4E362E'); px(c, x0 + 26, y0 + 12, 1, 1, C.l3); // 문
    const lamps = SV.gateLamps || []; for (let i = 0; i < 7; i++) { const lx = x0 + 3 + i * 4, ly = y0 - 1; px(c, lx, ly, 3, 2, '#2A2238'); if (lamps[i]) px(c, lx, ly, 3, 1, lamps[i] === 'up' ? C.l3 : lamps[i] === 'down' ? C.sk3 : C.m3); }
  }
  /** 차단기: 기둥 + 주황·남색 줄무늬 팔(k 0 = 섬, 1 = 선로를 가로막고 내려옴) + 표시등 */
  function barrier(c, x, y, k, lamp) {
    px(c, x - 1, y - 16, 3, 18, C.n2); px(c, x, y - 16, 1, 18, C.n4); px(c, x - 2, y + 1, 5, 2, C.n2);
    px(c, x - 2, y - 19, 5, 3, C.n2); px(c, x - 1, y - 18, 3, 1, lamp === 'amber' ? (P.reduced || Math.floor(P.now / 400) % 2 ? C.l4 : C.l2) : '#4A4060');
    const an = (1 - k) * Math.PI / 2; const L = 20; // 팔은 기둥 위에서 앞(왼쪽)으로 내려옴
    for (let t = 0; t <= L; t++) { const xx = Math.round(x - Math.sin(Math.PI / 2 - an) * t), yy = Math.round(y - 13 - Math.sin(an) * t); const col = Math.floor(t / 4) % 2 ? C.navy : C.l2; px(c, xx, yy, 1, 2, col); }
  }
  /** 버튼판(필드 22×16): 위 ▲ · 아래 ▼ 버튼, 동전 문항이면 가운데 동전 홈. 미리 보기 = 그 버튼 덮개 열림·깜빡 */
  function boardDraw(c, st, x, y) {
    const w = 22, h = 18, x0 = x - 11, y0 = y - h; const pv = SV.pvGuard, picked = st.picked;
    px(c, x0 + 9, y - 2, 4, 2, C.n2); px(c, x0 - 1, y0 - 1, w + 2, h, C.n2); px(c, x0, y0, w, h - 2, '#5A6070'); px(c, x0, y0, w, 1, '#7A8090');
    const btn = (by, sd, ic) => { const on = pv === sd || picked === sd; const blink = on && !picked && !P.reduced && Math.floor(P.now / 260) % 2; px(c, x0 + 3, by, 9, 6, C.n2); px(c, x0 + 4, by + 1, 7, 4, picked === sd ? C.l2 : blink ? C.l4 : on ? C.l3 : '#8A90A0'); px(c, x0 + 6, by + 2, 3, 1, C.n2); if (ic === 'up') px(c, x0 + 7, by + 1, 1, 1, C.n2); else px(c, x0 + 7, by + 3, 1, 1, C.n2); };
    btn(y0 + 2, 'up', 'up'); btn(y0 + 9, 'down', 'down');
    if (st.coin) { const on = pv === 'mid' || picked === 'mid'; px(c, x0 + 14, y0 + 6, 5, 5, C.n2); px(c, x0 + 15, y0 + 7, 3, 3, on && (P.reduced || Math.floor(P.now / 260) % 2) ? C.l4 : C.l1); }
    px(c, x0 + 15, y0 + 2, 3, 1, C.m3); px(c, x0 + 15, y0 + 13, 3, 1, C.m3);
  }
  P.boardRects = function (st) { // 화면 픽셀 터치 칸(버튼 하나 = 필드 11×7 → 정수 배율)
    if (!st || !st.board) return []; const x0 = st.board.x - 11 - SV.cam, y0 = P.BY + st.board.y - 18; const out = [{ side: 'up', x: x0 + 1, y: y0, w: 13, h: 8 }, { side: 'down', x: x0 + 1, y: y0 + 8, w: 13, h: 9 }];
    if (st.coin) out.push({ side: 'mid', x: x0 + 13, y: y0 + 4, w: 8, h: 9 }); return out;
  };
  /** 별 시계 한 줄(세 장 카드가 화면 폭을 다 쓸 때, 왼쪽 아래 지명판 옆): 7칸, 뜬 별 = 크림, 안 뜬 별 = 점. lampMode = 1장 등불(남은 시간 칸) */
  P.starRow = function (c, x, y, frac, lampMode) {
    const n = 7, lit = lampMode ? Math.ceil(frac * n) : Math.min(n, Math.floor((1 - frac) * n + 0.001)); px(c, x - 3, y - 4, n * 6 + 4, 9, C.n2);
    for (let i = 0; i < n; i++) { const xx = x + i * 6, on = i < lit; const col = lampMode ? (on ? C.l3 : C.n4) : (on ? (i === lit - 1 && !P.reduced && Math.floor(P.now / 300) % 2 ? C.l4 : C.cream) : C.n4); if (on) { px(c, xx - 1, y, 3, 1, col); px(c, xx, y - 1, 1, 3, col); } else px(c, xx, y, 1, 1, col); }
  };
  /** 장 시간 표시(2장): 별이 하나씩 뜸 — 7개가 다 뜨면 시간 끝(줄지 않고 늘어나는 표시) */
  P.starClock = function (c, cx, cy, frac) {
    const n = 7, lit = Math.min(n, Math.floor((1 - frac) * n + 0.001)); const tw = Math.floor(P.now / 300) % 2;
    const pos = i => { const a = Math.PI * (0.95 + i * 1.1 / (n - 1)); return [Math.round(cx + Math.cos(a) * 17), Math.round(cy + Math.sin(a) * 12 + 5)]; };
    for (let i = 0; i < n; i++) { const [x, y] = pos(i); px(c, x - 3, y - 2, 7, 5, C.n2); px(c, x - 2, y - 3, 5, 7, C.n2); } // 어두운 판(등불 고리와 같은 바탕) — 밝은 하늘·카드 옆에서도 보이게
    for (let i = 0; i < n; i++) { const [x, y] = pos(i);
      if (i < lit) { const col = i === lit - 1 && !P.reduced && tw ? C.l4 : C.cream; px(c, x - 2, y, 5, 1, col); px(c, x, y - 2, 1, 5, col); px(c, x - 1, y - 1, 3, 3, col); if (i === lit - 1) P.glow(c, x, y, 4, C.l4, 0.3); }
      else { px(c, x - 1, y, 3, 1, C.n4); px(c, x, y - 1, 1, 3, C.n4); } } // 아직 안 뜬 별 = 빈 별 자리(작은 십자)
  };

  // ───────── 장면 전체 그리기 ─────────
  P.drawSide = function (c) {
    const BY = P.BY, cam = SV.cam; SV.noSeen = false;
    const seeNo = (x, y) => { if (x > -6 && x < P.W + 6 && y > 0 && y < P.H + 36) SV.noSeen = true; }; // 시험: 노진수가 이 틀에 보였는지
    P.drawBack(c); SV.inField = true;
    const sts = SV.stages; const xEnd = cam + P.W + 10;
    const spans = sts.map(s => [s.X0, s.end]).sort((a, b) => a[0] - b[0]);
    let cur = cam - 10;
    spans.forEach(([a, b]) => { if (b < cur || a > xEnd) return; if (a > cur) P.drawTrack(c, () => YM, cur, a); cur = Math.max(cur, b); });
    if (cur < xEnd) P.drawTrack(c, () => YM, cur, xEnd);
    const pvSide = SV.preview, pvSt = SV.stage;
    sts.forEach(st => {
      if (st.X0 - 200 > cam + P.W || st.branchEnd + 60 < cam) return;
      if (st.plaza) plazaDraw(c, st);
      st.extras.filter(e => e.back).forEach(e => sprite(c, e.name, e.x - cam, BY + e.y));
      st.extras.filter(e => e.type === 'halt' && e.side === 'mid').forEach(e => halt(c, Math.round(e.x - cam), BY + e.y));
      if (st.bridge) bridgeDraw(c, st, false);
      if (st.hut) hutDraw(c, Math.round(st.hut.x - cam), BY + st.hut.y);
      const pv = st === pvSt ? pvSide : null;
      if (st.scale) { scaleDraw(c, st, st === pvSt ? pvSide : null); }
      else if (st.drawX) st.drawX(c, st, pv); // 4·5장 선로·소품(side45.js)
      else if (st.gate) { // 차단기 갈래: 미리 보기는 광차가 갈 쪽(지키는 쪽의 반대) 레일에 빛 흐름
        ['up', 'down'].forEach(sd => { P.drawTrack(c, st.paths[sd], st.X0, st.branchEnd, pv ? (pv === sd ? { flow: st.X0 } : { dim: true }) : null); buffer(c, Math.round(st.branchEnd - cam), BY + Math.round(st.paths[sd](st.branchEnd))); });
        const bs = st.blade || (st === pvSt && SV.pvK > 0.5 && pvSide ? pvSide : null); if (bs) { const f = st.paths[bs]; for (let i = 0; i < 12; i++) { const wx = st.X0 + i; const y = Math.round(f(wx)) + BY; px(c, Math.round(wx - cam), y + 1, 1, 1, C.l4); px(c, Math.round(wx - cam), y - 3, 1, 1, C.l3); } }
      } else if (st.single) P.drawTrack(c, () => YM, st.X0 - 300, st.end, pv === 'mid' ? { flow: st.X0 - 300 } : null);
      else {
        ['up', 'down', 'mid'].forEach(sd => {
          if (!st.paths[sd]) return;
          let xb = sd === 'mid' ? st.end : st.kind === 'loop' && sd === 'down' ? st.loopJoin : st.branchEnd;
          if (st.trackEnd && st.trackEnd[sd]) xb = st.trackEnd[sd];
          P.drawTrack(c, st.paths[sd], st.X0, xb, pv ? (pv === sd ? { flow: st.X0 } : { dim: true }) : null);
          if (sd !== 'mid' && st.kind !== 'loop' || (st.trackEnd && st.trackEnd[sd])) buffer(c, Math.round(xb - cam), BY + Math.round(st.paths[sd](xb)));
        });
        // 전철기 칼날: 미리 보기(3단계 120ms)·확정에 따라 열린 쪽 첫머리를 밝게
        const bs = st.blade || (st === pvSt && SV.pvK > 0.5 && pvSide ? pvSide : 'mid'); const f = st.paths[bs] || st.main;
        for (let i = 0; i < 12; i++) { const wx = st.X0 + i; const y = Math.round(f(wx)) + BY; px(c, Math.round(wx - cam), y + 1, 1, 1, C.l4); px(c, Math.round(wx - cam), y - 3, 1, 1, C.l3); }
      }
      st.extras.filter(e => e.type === 'halt' && e.side === 'down').forEach(e => halt(c, Math.round(e.x - cam), BY + e.y));
      // 미리 보기: 광차 앞머리에서 그 갈래를 따라 4칸 간격 예고 점선(무리 앞 12칸까지)
      if (pv && st === pvSt && SV.car && st.kind !== 'plaza') {
        const g = st.groups[pv]; const f = st.pathOf(pv); const x0 = SV.car.x + P.CARHALF + 4;
        let xe = g ? g.left - 12 : st.X0 + Math.round(P.W * 0.5);
        if (st.kind === 'footbridge' && pv === 'up') xe = st.X0 - 20; // 민다: 육교 아래에서 끊김
        if (st.kind === 'loop' && pv === 'down') xe = st.groups.down ? st.groups.down.left - 10 : xe;
        for (let wx = x0; wx < xe; wx += 4) { const y = Math.round(f(wx)) + BY - 8; px(c, Math.round(wx - cam), y, 2, 2, C.l3); }
        if (st.kind === 'loop' && pv === 'down') for (let wx = xe + 30; wx < st.loopJoin + 20; wx += 6) { const y = Math.round(f(wx)) + BY - 8; px(c, Math.round(wx - cam), y, 1, 1, C.pl3); } // 수레가 없다면 이어질 길(흐린 점선)
        if (st.kind === 'footbridge' && pv === 'up' && st.me && st.groups.up) { const y = BY + st.me.y - 20; for (let x = st.me.x + 6; x < st.groups.up.left - 2; x += 3) px(c, Math.round(x - cam), y, 2, 1, C.l3); px(c, Math.round(st.groups.up.left - 4 - cam), y - 1, 1, 3, C.l3); }
      }
    });
    // 깊이 순서로: 무리·차·레버·소품
    const items = [];
    sts.forEach(st => {
      if (st.X0 - 200 > cam + P.W || st.branchEnd + 60 < cam) return;
      Object.keys(st.groups).forEach(sd => { const g = st.groups[sd]; if (g.sil) return; items.push({ y: g.onBridge ? st.bridge.top + 20 : g.y, draw: () => drawGroup(c, g, st === pvSt && (st.gate ? SV.pvGuard === sd : pvSide === sd)) }); });
      if (st.me && st.me.front) items.push({ y: st.me.y, draw: () => P.person(c, { cv: driverCanvas(), frames: 1 }, st.me.x - cam, BY + st.me.y, 0, P.dlg && P.speaking === 'me' && !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0) });
      else if (st.me) items.push({ y: st.bridge.top + 20, draw: () => P.person(c, { cv: driverCanvas(), frames: 1 }, st.me.x - cam, BY + st.me.y, 0, 0) });
      if (st.grannyPos && SV.noStand) items.push({ y: st.grannyPos.y, draw: () => P.person(c, sprOf(SV.compKey || 'granny', 0), st.grannyPos.x - cam, BY + st.grannyPos.y, 640, P.dlg && P.speaking === (SV.compKey || 'granny') && !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0, true) });
      if (st.signs) Object.keys(st.signs).forEach(sd => { const g = st.signs[sd]; items.push({ y: g.y - 2, draw: () => signDraw(c, Math.round(g.x - cam), BY + g.y - 2, g.icon, (st === pvSt && pvSide === sd) || st.chosen === sd) }); });
      if (st.itemsX) st.itemsX(items, st, st === pvSt ? pvSide : null, c);
      if (st.tallyPos) items.push({ y: st.tallyPos.y, draw: () => tallyDraw(c, Math.round(st.tallyPos.x - cam), BY + st.tallyPos.y) });
      if (st.bars) ['up', 'down'].forEach(sd => { const b = st.bars[sd]; const y = st.paths[sd](b.x); let k = b.k; if (st === pvSt && SV.pvGuard === sd && !b.locked) k = Math.max(k, P.reduced ? 0.5 : (Math.floor(P.now / 260) % 2 ? 0.5 : 0.15)); if (st.hesBars) k = Math.max(k, 0.5); items.push({ y: y - 5, draw: () => barrier(c, Math.round(b.x - cam), BY + Math.round(y) - 4, k, st.hesBars ? 'amber' : b.k >= 1 ? 'amber' : 'off') }); });
      if (st.board) items.push({ y: st.board.y, draw: () => boardDraw(c, st, Math.round(st.board.x - cam), BY + st.board.y) });
      if (st.soeunPos) items.push({ y: st.soeunPos.y, draw: () => P.person(c, sprOf('soeun', 0), st.soeunPos.x - cam, BY + st.soeunPos.y, 520, P.dlg && P.speaking === 'soeun' && !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0, true) });
      if (st.lever) items.push({ y: st.lever.y, draw: () => P.lever(c, Math.round(st.lever.x - cam), BY + st.lever.y, st === pvSt ? Math.max(st.leverTilt || 0, SV.pvLever || 0) : (st.leverTilt || 0), st === pvSt && SV.leverGlow && Math.floor(P.now / 400) % 2 === 0) });
      st.extras.forEach(e => { if (e.type === 'figure') items.push({ y: e.y, draw: () => P.person(c, sprOf(e.name, 0), e.x - cam, BY + e.y, 300, 0) }); });
      if (st.bridge) items.push({ y: st.bridge.top + 22, draw: () => bridgeDraw(c, st, true) });
    });
    (SV.extraCars || []).forEach(k => items.push({ y: YM, draw: () => P.drawCar(c, k, k.x - cam, BY + k.y + 1) }));
    const car = SV.car;
    // v5: 노진수는 늘 화면에 — 광차가 사람을 태우고 있으면 함께 타고, 빈 광차 장면(육교·세 갈래)이면 장면의 서 있을 자리(st.noPos), 간이역 등은 SV.dalbi
    const noRide = car && car.vis && !car.empty && !SV.dalbi && SV.noRide !== false && !SV.noStand; // noStand: 3장 갈림길에서는 다리 앞에 내려섬
    if (car && car.vis) items.push({ y: car.y + 0.5, draw: () => { P.drawCar(c, car, car.x - cam, BY + car.y + 1); if (noRide || SV.ridersStay) { if (SV.soeunRide) P.drawRider(c, car, car.x - cam, BY + car.y + 1, 'soeun', 45); if (SV.grannyRide) P.drawRider(c, car, car.x - cam, BY + car.y + 1, SV.compKey || 'granny', 45); } if (noRide) { P.drawNoOnCar(c, car, car.x - cam, BY + car.y + 1); seeNo(car.x - cam + 22, BY + car.y); } } });
    const stN = SV.stage; if (!noRide && !SV.dalbi && stN && stN.noPos && sts.indexOf(stN) >= 0) items.push({ y: stN.noPos.y, draw: () => { P.person(c, sprOf('no', 0), stN.noPos.x - cam, BY + stN.noPos.y, 300, noHop(), !!stN.noPos.flip); seeNo(stN.noPos.x - cam, BY + stN.noPos.y); } });
    if (SV.granny) items.push({ y: SV.granny.y, draw: () => P.person(c, sprOf(SV.compKey || 'granny', 0), SV.granny.x - cam, BY + SV.granny.y, 640, P.dlg && P.speaking === (SV.compKey || 'granny') && !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0, true) });
    if (SV.soeun) items.push({ y: SV.soeun.y, draw: () => P.person(c, sprOf('soeun', 0), SV.soeun.x - cam, BY + SV.soeun.y, 520, P.dlg && P.speaking === 'soeun' && !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0 ? 1 : 0, true) });
    if (SV.dalbi) items.push({ y: SV.dalbi.y, draw: () => { P.person(c, sprOf('no', 0), SV.dalbi.x - cam, BY + SV.dalbi.y, 300, noHop(), !!SV.dalbi.flip); seeNo(SV.dalbi.x - cam, BY + SV.dalbi.y); } });
    items.sort((a, b) => a.y - b.y).forEach(it => it.draw());
    // 안개 문항: 안개 덩어리 뒤 실루엣 → 덩어리
    SV.inField = false; if (P.lifeFront) P.lifeFront(c);
    P.drawSparks(c); P.drawDust(c);
    const fogStage = sts.find(s => s.fogSide && s.X0 - 100 < cam + P.W && s.end > cam);
    const patches = SV.patches.map(q => ({ x: q.x - cam, y: BY + q.y, rx: q.rx, ry: q.ry }));
    if (fogStage && fogStage.groups[fogStage.fogSide]) { const g = fogStage.groups[fogStage.fogSide]; patches.push({ x: (g.left + g.right) / 2 - cam, y: BY + g.y - 18, rx: (g.right - g.left) / 2 + 12, ry: 24 }); }
    P.drawFog(c, SV.fog, patches);
    if (fogStage && fogStage.groups[fogStage.fogSide] && SV.fog < 0.5) drawGroup(c, fogStage.groups[fogStage.fogSide], fogStage === pvSt && pvSide === fogStage.fogSide);
  };

  // ───────── 대합실(v4 단면 그림, 사람 36칸 기준 축척) ─────────
  P.drawRoom = function (c) {
    const f = P.F.v4_room || P.F.waiting_room; const W = P.W; const ri = INFO.v4_room || { floorY: 96 };
    px(c, 0, 0, W, P.H, '#141A2B');
    const fy0 = P.F.v4_room ? ri.floorY : (f ? f[3] - 10 : 96);
    // 가로 확대판: 그림 아래 끝을 화면 아래에 붙여(선로까지 다 보이게) 화면을 채움. 사람은 필드와 같은 1배(같은 실제 키)
    const floor = P.layout === 'L' ? (f ? P.H - f[3] + fy0 : Math.round(P.H * 0.86)) : Math.round(P.SH * 0.92);
    if (f) {
      const x = Math.round((W - f[2]) / 2), y = floor - fy0;
      for (let i = 0; i < 30; i++) { const sx = Math.floor(hash(i, 61) * W), sy = Math.floor(hash(i, 67) * Math.max(1, y)); px(c, sx, sy, 1, 1, i % 4 ? C.sk2 : C.l4); }
      // 그림 양옆: 가장자리 띠를 거울로 이어 붙여 화면 끝까지(늘리기 없이 1배 픽셀 그대로)
      if (x > 0) {
        const m = Math.min(x, f[2]);
        c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(P.img, f[0], f[1], m, f[3], 0, y, m, f[3]); c.restore();
        c.save(); c.translate(x + f[2], 0); c.scale(-1, 1); c.drawImage(P.img, f[0] + f[2] - m, f[1], m, f[3], -m, y, m, f[3]); c.restore();
        if (x > m) { px(c, 0, y + f[3] - 30, x - m, 30, '#2A2238'); px(c, W - (x - m), y + f[3] - 30, x - m, 30, '#2A2238'); }
      }
      c.drawImage(P.img, f[0], f[1], f[2], f[3], x, y, f[2], f[3]);
    }
    SV.noSeen = !!SV.roomDalbi;
    if (SV.roomDalbi) { // 노진수: 대합실 나무 벤치에 앉음(벤치 = 그림 x 82~123, 앉는 판 y 84)
      if (f && P.F.v4_room) { const x = Math.round((W - f[2]) / 2), y = floor - fy0; P.drawNoSitting(c, x + 110, y + 85, floor); if (SV.roomSoeun) P.drawNoSitting(c, x + 94, y + 85, floor, 'soeun'); if (SV.roomGranny) P.drawNoSitting(c, x + 94, y + 85, floor, SV.compKey || 'granny'); }
      else P.person(c, sprOf('no', 0), Math.round(W / 2 + 46), floor, 300, noHop());
    }
  };

  /** 대합실 고르기 카드 아래 끝(H 비율): 가로에서는 사람 머리(바닥 - 키 - 4칸) 위까지 */
  P.roomCardBot = function () {
    if (P.layout !== 'L') return 0; const f = P.F.v4_room || P.F.waiting_room; if (!f) return 0; const ri = INFO.v4_room || { floorY: 96 };
    const floor = P.H - f[3] + (P.F.v4_room ? ri.floorY : f[3] - 10); return Math.max(0.5, (floor - (P.F.v4_room ? 27 : (INFO.HA || 36) + 4)) / P.H); // v5: 노진수·소은은 벤치에 앉음(화면에서 잰 머리 윗끝 ≈ 바닥 - 27)
  };
  // ───────── 간이역(밖) ─────────
  P.drawStationOut = function (c, x0) {
    const BY = P.BY, cam = SV.cam; const x = Math.round(x0 - cam);
    halt(c, x, BY + YM - 6);
    return { signX: x, signY: BY + YM - 50 };
  };

  // ───────── 광차 움직임(고정 타임스텝) ─────────
  P.newCar = (x, empty) => ({ x, y: YM, v: 0, ang: 0, phase: 0, frame: 0, phi: 0, empty: !!empty, vis: true, bump: 0, lastJoint: Math.floor(x / 40), stopAt: null, vT: 0, a: 70, aB: 80, path: null, pump: true });
  /** 두 바퀴 접점(가운데 ±HALF)의 레일 높이로 위치·기울기를 구함 → 곡선에서도 두 바퀴가 레일 위 */
  function railPose(f, x) { const yb = f(x - HALF), yf = f(x + HALF); return { y: (yb + yf) / 2, ang: Math.atan2(yf - yb, 2 * HALF) }; }
  P.railPose = railPose;
  P.stepCar = function (car, dt) {
    if (car.manual) { /* 위치는 바깥에서 정함 */ }
    else if (car.stopAt != null) {
      const d = car.stopAt - car.x; const vStop = Math.sqrt(2 * car.aB * Math.max(0, d));
      car.v = Math.min(car.v + car.a * dt, car.vT, vStop);
      if (d < 0.25 || (car.v < 0.5 && d < 2)) { car.x = car.stopAt; car.v = 0; car.vT = 0; car.stopAt = null; const r = car.onStop; car.onStop = null; if (r) r(); }
    } else if (car.vT > car.v) car.v = Math.min(car.vT, car.v + car.a * dt);
    else if (car.vT < car.v) car.v = Math.max(car.vT, car.v - car.aB * dt);
    if (!car.manual) car.x += car.v * dt;
    const pose = railPose(car.path || (() => YM), car.x); car.y = pose.y; car.ang += (pose.ang - car.ang) * 0.5;
    if (car.pump && car.v > 0.5) { car.phase += car.v * dt / 8; car.frame = Math.floor(car.phase) % 4; } else if (car.v <= 0.5 && car.frame % 2 === 1) { car.phase += dt * 6; car.frame = Math.floor(car.phase) % 4; }
    car.phi += car.v * dt / WH.r;
    const j = Math.floor(car.x / 40); if (j !== car.lastJoint) { car.lastJoint = j; if (car.v > 20) { car.bump = 3; if (j % 4 === 0 && P.sfx) P.sfx('clack'); if (car.v > 70 && Math.random() < 0.6) P.spark(Math.round(car.x - SV.cam - HALF), P.BY + car.y); } }
    if (car.bump > 0) car.bump--;
  };
  P.carGo = function (car, stopX, opt) {
    opt = opt || {}; car.vT = opt.vmax || 120; car.a = opt.a || 70; car.aB = opt.aB || 80;
    return new Promise(res => { car.stopAt = stopX; car.onStop = res; if (P.reduced || P.fast) { car.x = stopX; car.v = 0; car.vT = 0; car.stopAt = null; car.onStop = null; const p = railPose(car.path || (() => YM), stopX); car.y = p.y; car.ang = p.ang; res(); } });
  };
  /** 카메라: 가로는 목표를 지수 감쇠로 따라감, 세로(장면마다 본선 높이 조정 byAdj)도 같이 부드럽게 */
  P.stepCam = function (dt) {
    SV.byCur = SV.byCur == null ? (SV.byAdj || 0) : SV.byCur + ((SV.byAdj || 0) - SV.byCur) * (1 - Math.exp(-dt * 4));
    P.BY = P.BY0 + Math.round(SV.byCur);
    // 미리 보기 3단계(0·50·100%, 120ms)
    const want = SV.preview ? 1 : 0; SV.pvT = (SV.pvT || 0) + (want ? dt : -dt) * 1000 / 120; SV.pvT = Math.max(0, Math.min(1, SV.pvT)); SV.pvK = Math.floor(SV.pvT * 2 + 0.001) / 2;
    if (!SV.follow) return;
    const car = SV.car; if (!car) return;
    let target = SV.camTarget != null ? SV.camTarget : car.x - SV.lead;
    if (SV.noBack && car.v > 0.5) target = Math.max(target, SV.cam);
    const k = 1 - Math.exp(-dt * (SV.camK || 4.5)); SV.cam += (target - SV.cam) * k;
    if (Math.abs(target - SV.cam) < 0.05) SV.cam = target;
  };
})();
