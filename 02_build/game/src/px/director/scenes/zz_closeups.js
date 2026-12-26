/* 클로즈업 그림(D.INS.ART) — 손과 물건을 화면 가득. side0_kit 의 D.INS.draw 가 KIND 보다 먼저 찾아 그린다.
 *  밑그림 좌표는 400×225, 눈길 자리는 (200, 95). 가로 화면은 거의 다 보이고 세로 휴대전화는 가운데 약 180×150 만 보이므로 중요한 것은 x 112~288 안에 둔다.
 *  움직이지 않는 그림(배경·손)은 캔버스에 한 번만 그려 다시 쓴다. k(0~1) = 길게 누르기 진행. */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; const P = window.PX; if (!D.INS) return;
  const VW = 400, VH = 225, FX = 200, FY = 95;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => k * k * (3 - 2 * k);
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const DITH = (g, x, y, w, h, c, d) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); g.save(); const A = g.globalAlpha; g.fillStyle = c; if (typeof d !== 'function') { g.globalAlpha = A * Math.max(0, Math.min(1, d)); g.fillRect(x, y, w, h); } else for (let j = 0; j < h; j++) { let i0 = 0, p = -1; for (let i = 0; i <= w; i++) { const q = i < w ? Math.max(0, Math.min(12, Math.round(d(x + i, y + j) * 12 + ((i ^ j) & 1) * 0.3 - 0.15))) : -2; if (q !== p) { if (p > 0) { g.globalAlpha = A * p / 12; g.fillRect(x + i0, y + j, i - i0, 1); } i0 = i; p = q; } } } g.restore(); }; // 2026-12-26: 점무늬 대신 열두 단 투명도
  const LINE = (g, x0, y0, x1, y1, c, w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; g.fillStyle = c; for (let i = 0; i <= n; i++) { const k = n ? i / n : 0; g.fillRect(Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k), w || 1, w || 1); } };
  const RND = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const CACHE = {};
  const once = (key, w, h, fn) => { if (!CACHE[key]) { const c = cv(w, h); fn(c.getContext('2d')); CACHE[key] = c; } return CACHE[key]; };
  const back = (g, key, fn) => g.drawImage(once('bg_' + key, VW, VH, fn), 0, 0);

  // ───────── 덩어리 그리기: 여러 도형을 합친 모양에 테·빛·그늘을 한 번에 ─────────
  // 도형: ['c', x0,y0,r0, x1,y1,r1] 굵기가 변하는 막대 / ['e', x,y,rx,ry] 타원 / ['p', [x,y, …]] 다각형 / ['r', x,y,w,h]
  const inside = (s, x, y) => {
    if (s[0] === 'r') return x >= s[1] && x < s[1] + s[3] && y >= s[2] && y < s[2] + s[4];
    if (s[0] === 'e') { const a = (x - s[1]) / s[3], b = (y - s[2]) / s[4]; return a * a + b * b <= 1; }
    if (s[0] === 'c') { const dx = s[4] - s[1], dy = s[5] - s[2], L = dx * dx + dy * dy || 1; const k = clamp(((x - s[1]) * dx + (y - s[2]) * dy) / L, 0, 1); const r = lerp(s[3], s[6], k), a = x - s[1] - dx * k, b = y - s[2] - dy * k; return a * a + b * b <= r * r; }
    const p = s[1]; let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c;
  };
  const box = s => s[0] === 'r' ? [s[1], s[2], s[1] + s[3], s[2] + s[4]] : s[0] === 'e' ? [s[1] - s[3], s[2] - s[4], s[1] + s[3], s[2] + s[4]] : s[0] === 'c' ? [Math.min(s[1] - s[3], s[4] - s[6]), Math.min(s[2] - s[3], s[5] - s[6]), Math.max(s[1] + s[3], s[4] + s[6]), Math.max(s[2] + s[3], s[5] + s[6])]
    : [Math.min(...s[1].filter((_, i) => !(i & 1))), Math.min(...s[1].filter((_, i) => i & 1)), Math.max(...s[1].filter((_, i) => !(i & 1))), Math.max(...s[1].filter((_, i) => i & 1))];
  const SKIN = { o: '#6B3F38', b: '#F0CBA4', l: '#FFE7CB', s: '#DDA680', d: '#C08763' };
  const pal = (b, l, s, o) => ({ o: o || '#2A2036', b, l, s, d: s });
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), k)).toString(16).padStart(2, '0')).join('');
  const cloth = c => ({ o: mix(c, '#140F1C', 0.65), b: c, l: mix(c, '#FFF6E5', 0.28), s: mix(c, '#1E1A3E', 0.28), d: mix(c, '#1E1A3E', 0.4) });
  // depth = 아래쪽 그늘 두께. 빛은 왼쪽 위에서 온다.
  function blob(g, parts, p, depth, noLine) {
    depth = depth || 4; const bs = parts.map(box); const x0 = Math.floor(Math.min(...bs.map(b => b[0]))) - depth - 2, y0 = Math.floor(Math.min(...bs.map(b => b[1]))) - depth - 2;
    const w = Math.ceil(Math.max(...bs.map(b => b[2]))) + depth + 3 - x0, h = Math.ceil(Math.max(...bs.map(b => b[3]))) + depth + 3 - y0; const m = new Uint8Array(w * h);
    parts.forEach((s, i) => { const b = bs[i]; for (let y = Math.floor(b[1]) - y0; y <= Math.ceil(b[3]) - y0; y++) for (let x = Math.floor(b[0]) - x0; x <= Math.ceil(b[2]) - x0; x++) if (inside(s, x + x0, y + y0)) m[y * w + x] = 1; });
    const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!at(x, y)) { if (!noLine && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) R(g, x + x0, y + y0, 1, 1, p.o); continue; }
      let c = p.b;
      if (!at(x, y + Math.ceil(depth / 2)) || !at(x + Math.ceil(depth / 3), y + 1)) c = p.s;
      else if (!at(x + 1, y + depth) && bay(x + x0, y + y0) < 0.5) c = p.s;
      else if (!at(x - 1, y - 2) || !at(x - 2, y - 1)) c = p.l;
      R(g, x + x0, y + y0, 1, 1, c);
    }
  }
  const nail = (g, x, y, w, h) => { R(g, x, y, w, h, '#F9D9CC'); R(g, x, y, w, 1, '#FFF1E6'); };
  // 바닥에 비치는 그림자(디더)
  const shadow = (g, x, y, rx, ry, a, col) => { g.save(); g.fillStyle = col || '#140F1C'; g.globalAlpha *= (a || 0.5); for (let j = -Math.round(ry); j <= ry; j++) { const q = Math.floor(rx * Math.sqrt(Math.max(0, 1 - j * j / ry / ry))); g.fillRect(Math.round(x) - q, Math.round(y) + j, 2 * q + 1, 1); } g.restore(); };

  // ───────── 손 네 가지(각각 한 번만 그림) ─────────
  // 연필·펜을 쥔 손: (tip) 이 촉 끝. tool = 'pencil' | 'red' | 'marker' | 'eraser'
  function pinch(g, tx, ty, tool, sleeve) {
    const c = once('pinch' + tool + sleeve, 330, 290, q => {
      q.translate(24, 74);
      blob(q, [['c', 68, 32, 16, 100, 58, 18]], SKIN, 6); blob(q, [['c', 96, 55, 22, 300, 214, 34]], cloth(sleeve), 9); blob(q, [['p', [80, 62, 104, 30, 112, 36, 88, 70]]], cloth(mix(sleeve, '#FFF6E5', 0.12)), 4);
      blob(q, [['c', 38, 34, 8, 22, 28, 6.5]], SKIN, 4); blob(q, [['c', 40, 24, 8.5, 18, 17, 6.5]], SKIN, 4); blob(q, [['c', 48, 18, 17, 70, 34, 18]], SKIN, 7);
      if (tool === 'pencil' || tool === 'red') {
        const b = tool === 'red' ? ['#D8343A', '#F07A6E', '#98222E'] : ['#F2B84E', '#FBDD8E', '#C2822E'];
        blob(q, [['c', 7, -8, 3, 50, -56, 3.4]], { o: '#3A2430', b: b[0], l: b[1], s: b[2], d: b[2] }, 2); if (tool === 'pencil') { blob(q, [['c', 50, -56, 3.4, 53, -60, 3.4]], pal('#C9CDD6', '#F2F6FA', '#8A93A3'), 2); blob(q, [['c', 55, -62, 3.4, 58, -65, 3]], pal('#E9A0A0', '#F8C8C0', '#C27078'), 2); }
        LINE(q, 1, -1, 7, -8, tool === 'red' ? '#C9CDD6' : '#E8CBA0', 4); LINE(q, 0, 0, 2, -3, tool === 'red' ? '#D8343A' : '#2B2638', 2);
      } else if (tool === 'marker') { blob(q, [['c', 10, -11, 6, 50, -56, 6.5]], pal('#FFE84A', '#FFF8A8', '#D9B820', '#4A3A20'), 4); blob(q, [['c', 44, -50, 6.5, 56, -63, 6.5]], pal('#3A3150', '#5E5680', '#241E36'), 4); blob(q, [['p', [1, 1, -3, -3, 5, -13, 12, -6]]], pal('#3A3150', '#5E5680', '#241E36'), 2); R(q, -3, -2, 4, 4, '#FFF06A'); }
      else if (tool === 'eraser') { blob(q, [['p', [-6, 0, 4, -15, 30, -2, 20, 13]]], pal('#FFF6E5', '#FFFFFF', '#D8CCC4'), 4); blob(q, [['p', [6, -14, 32, -1, 40, -18, 16, -30]]], pal('#4A78B8', '#86B0E0', '#30548A'), 4); }
      blob(q, [['c', 50, 6, 9, 30, -8, 7.5], ['c', 30, -8, 7.5, 14, -4, 6]], SKIN, 4); nail(q, 10, -8, 6, 4);
      blob(q, [['c', 54, 26, 9.5, 32, 14, 8], ['c', 32, 14, 8, 15, 5, 6]], SKIN, 4); nail(q, 11, 3, 6, 4); LINE(q, 38, 8, 46, 12, SKIN.s);
    });
    g.drawImage(c, Math.round(tx - 24), Math.round(ty - 74));
  }
  // 편 손(손등이 위, 손가락이 왼쪽). (x, y) = 손등 한가운데
  function flat(g, x, y, sleeve, o) {
    o = o || {}; const c = once('flat' + sleeve + (o.band ? 'b' : '') + (o.long ? 'l' : ''), 400, 110, q => {
      q.translate(74, 46); const wx = o.long ? 112 : 52;
      blob(q, [['c', 22, 0, 17, wx + 30, 4, 16]], SKIN, 7); blob(q, [['c', wx + 30, 4, 22, 340, 14, 28]], cloth(sleeve), 9); blob(q, [['p', [wx + 4, -21, wx + 16, -21, wx + 16, 29, wx + 4, 28]]], cloth(mix(sleeve, '#FFF6E5', 0.14)), 4);
      blob(q, [['c', 16, 20, 9, -4, 34, 7], ['c', -4, 34, 7, -18, 37, 5.5]], SKIN, 4);
      [[-6, 17, -40, 21, 5.5], [-10, 7, -56, 9, 6.5], [-10, -5, -61, -6, 6.8], [-6, -16, -50, -20, 6.4]].forEach(f => { blob(q, [['c', f[0] + 8, f[1], f[4] + 1.5, f[2], f[3], f[4]]], SKIN, 4); nail(q, f[2] - 4, f[3] - 2, 6, 5); const mx = (f[0] + f[2]) / 2; LINE(q, mx, f[1] - 3, mx, f[1] + 3, SKIN.s); });
      blob(q, [['c', 4, -4, 18, 30, 0, 18], ['c', 4, 8, 15, 30, 6, 15]], SKIN, 8); [-15, -5, 6, 16].forEach(v => { LINE(q, -9, v - 2, -6, v + 2, SKIN.s); }); R(q, -12, -18, 3, 1, SKIN.b); for (let i = -20; i < 22; i += 1) if (Math.abs(Math.abs(i) % 11 - 5) < 4) R(q, -13, i, 2, 1, SKIN.b);
      if (o.band) { blob(q, [['p', [-44, -29, -26, -27, -26, -12, -44, -13]]], pal('#F2D2A0', '#FFEBC8', '#CFA36C', '#7A5138'), 3); R(q, -39, -25, 9, 10, '#FFF3DC'); [[-42, -26], [-42, -18], [-28, -24], [-28, -16]].forEach(d => R(q, d[0], d[1], 1, 1, '#B98A58')); LINE(q, -26, -26, -22, -30, '#FFEBC8', 2); }
    });
    g.drawImage(c, Math.round(x - 74), Math.round(y - 46));
  }
  // 위에서 내려와 집는 손: (x, y) = 손끝이 닿는 자리
  function grab(g, x, y, sleeve, front) {
    const c = once('grab' + sleeve + (front ? 'f' : 'b'), 150, 140, q => {
      q.translate(40, 122);
      if (!front) { blob(q, [['c', 14, -52, 16, 40, -84, 16]], SKIN, 7); blob(q, [['c', 38, -84, 22, 80, -150, 26]], cloth(sleeve), 9); blob(q, [['p', [18, -76, 46, -56, 52, -66, 24, -88]]], cloth(mix(sleeve, '#FFF6E5', 0.14)), 4); blob(q, [['c', 20, -34, 8, 19, -8, 6.5]], SKIN, 4); return; }
      blob(q, [['e', 2, -42, 20, 17]], SKIN, 7);
      [[12, -32, 13, -4, 6.6], [0, -30, 0, 0, 7], [-12, -34, -14, -6, 6.6]].forEach(f => { blob(q, [['c', f[0], f[1] - 4, f[4] + 1.6, f[2], f[3], f[4]]], SKIN, 4); nail(q, f[2] - 3, f[3] - 2, 6, 6); LINE(q, f[0] - 3, f[1] + 12, f[0] + 3, f[1] + 12, SKIN.s); });
    });
    g.drawImage(c, Math.round(x - 40), Math.round(y - 122));
  }

  // ───────── 바탕 ─────────
  const WOOD = { warm: ['#8A5A40', '#9C6A4C', '#6E4634', '#5A3830'], dark: ['#4A3038', '#583A40', '#3A2630', '#2E1E2A'], pale: ['#C49468', '#D6A97C', '#A87A54', '#8A6044'] };
  function wood(q, kind, x, y, w, h, seed) {
    const c = WOOD[kind], r = RND(seed || 7); R(q, x, y, w, h, c[0]);
    for (let yy = y, i = 0; yy < y + h; yy += 26, i++) { if (i % 2) DITH(q, x, yy, w, Math.min(26, y + h - yy), c[1], 0.3); R(q, x, yy, w, 1, c[3]); R(q, x, yy + 1, w, 1, c[1]); for (let n = 0; n < 16; n++) { const lx = x + r() * w, ly = yy + 4 + Math.floor(r() * 20); if (ly < y + h) R(q, lx, ly, Math.min(8 + r() * 40, x + w - lx), 1, r() < 0.5 ? c[2] : c[1]); } const sx = x + ((i * 137 + 60) % w); if (yy + 26 <= y + h) R(q, sx, yy, 1, 26, c[3]); }
  }
  // 등불이 떨어지는 자리만 밝게, 가장자리는 어둡게
  const pool = (q, x, y, rx, ry, col, a, dark) => {
    DITH(q, 0, 0, VW, VH, dark || '#140F1C', (i, j) => clamp((Math.hypot((i - x) / rx, (j - y) / ry) - 0.8) * 0.9, 0, 0.8));
    if (!col || !a) return; q.save(); q.globalAlpha = a * 0.07; q.fillStyle = col;   // 빛은 점무늬 대신 옅은 색을 여러 겹으로 포갬
    for (let n = 1; n <= 18; n++) { const ex = rx * n * 0.055, ey = ry * n * 0.055; for (let j = -Math.floor(ey); j <= ey; j++) { const w = Math.round(ex * Math.sqrt(1 - j * j / ey / ey)); q.fillRect(Math.round(x - w), Math.round(y + j), w * 2, 1); } } q.restore();
  };
  const paper = (q, x, y, w, h, c, line, gap) => { DITH(q, x + 5, y + 6, w + 2, h + 2, '#1E1420', 0.6); R(q, x + 2, y + 3, w, h, '#2A2036'); R(q, x, y, w, h, c || '#FFF6E5'); R(q, x, y + h - 1, w, 1, '#CDBFA8'); R(q, x + w - 1, y, 1, h, '#CDBFA8'); if (line) for (let i = y + (gap || 12); i < y + h - 3; i += gap || 12) R(q, x + 4, i, w - 8, 1, line); };
  const wrapT = (s, w) => { const o = []; let c = ''; String(s).split(' ').forEach(p => { const n = c ? c + ' ' + p : p; if (P.measure(n) > w && c) { o.push(c); c = p; } else c = n; }); if (c) o.push(c); return o; };
  const mid = (g, s, cx, y, col, bold) => P.text(g, s, Math.round(cx - P.measure(s, bold) / 2), Math.round(y), 1, col, bold);
  const tangerine = (g, x, y, r) => { blob(g, [['e', x, y, r, r * 0.88]], pal('#F29A3E', '#FFC878', '#D06E24', '#7A3A1C'), 6); R(g, x - r * 0.45, y - r * 0.5, 3, 2, '#FFE8BC'); R(g, x - 1, y - r * 0.88, 3, 2, '#4E6E42'); [[3, 1], [-4, 4], [5, 5], [-1, 6], [1, -3]].forEach(d => R(g, x + d[0], y + d[1], 1, 1, '#D97C2E')); };

  const ART = D.INS.ART = {
    // 손목에 파스 붙이기
    patch(g, k, S, t) {
      back(g, 'patch', q => { wood(q, 'dark', 0, 0, VW, VH, 11); blob(q, [['e', 334, 44, 30, 20]], pal('#C9D6E4', '#F2F8FC', '#8FA2BC'), 6); R(q, 322, 36, 24, 12, '#7A4E34'); R(q, 324, 37, 18, 2, '#9C6A4C'); R(q, 40, 26, 62, 40, '#5E8AA8'); R(q, 40, 26, 62, 3, '#9CC4DC'); R(q, 46, 36, 34, 3, '#DCEEF6'); R(q, 46, 44, 24, 2, '#A9CCDE'); R(q, 86, 48, 10, 12, '#F2B88E'); pool(q, 196, 96, 210, 130, '#F7C77E', 0.35); });
      const sl = S.insSleeve || '#8FB8B0'; shadow(g, 215, 138, 130, 14, 0.5); flat(g, 134, 98, sl, { long: true });
      const w = Math.round(58 * ease(k)), x = 172, y = 84;
      if (w > 1) { R(g, x - 1, y - 1, w + 2, 32, '#A8694A'); R(g, x, y, w, 30, '#F2BE94'); R(g, x, y, w, 2, '#FFDDBC'); R(g, x, y + 27, w, 3, '#DE9F74'); DITH(g, x, y + 4, w, 21, '#E8AC80', (i, j) => i % 4 === 0 && j % 4 === 0 ? 1 : 0); }
      if (k < 1) { R(g, x + w, y - 3, 6, 35, '#FFFBF0'); R(g, x + w + 6, y - 2, 4, 33, '#CFC4B4'); pinch(g, x + w + 4, y + 4, 'none', mix(sl, '#E9A0A0', 0.35)); }
      else for (let i = 0; i < 4; i++) { const xx = 160 + ((t / 24 + i * 23) % 84), yy = 72 - i * 7; for (let j = 0; j < 16; j++) R(g, xx + j, yy + Math.round(Math.sin((j + t / 90) / 3) * 1.6), 1, 1, j < 4 ? '#8FCBE4' : '#DDF4FC'); }
    },
    // 열나는 동생 이마에 손등 대기
    forehead(g, k, S, t) {
      back(g, 'forehead', q => {
        R(q, 0, 0, VW, VH, '#3A3150'); for (let x = 0; x < VW; x += 22) { R(q, x, 0, 11, 80, '#423860'); }
        blob(q, [['c', 60, 104, 62, 330, 104, 60]], pal('#E6E2EC', '#FFFFFF', '#B9B4CC', '#4A4468'), 14); for (let i = 0; i < 7; i++) LINE(q, 60 + i * 8, 128 + i * 4, 104 + i * 3, 122 + i * 5, '#CBC6DA');
        const hair = pal('#4E3436', '#76504A', '#34222A', '#231620'); blob(q, [['e', 196, 92, 64, 58]], hair, 9);
        blob(q, [['e', 135, 112, 8, 11], ['e', 257, 112, 8, 11]], SKIN, 4); blob(q, [['e', 196, 108, 56, 52]], SKIN, 10);
        blob(q, [['p', [138, 100, 140, 66, 168, 44, 214, 40, 248, 60, 256, 98, 244, 82, 236, 70, 226, 80, 214, 66, 202, 78, 188, 64, 176, 80, 164, 70, 152, 84]]], hair, 5);
        [[168, 1], [224, -1]].forEach(e => { for (let i = -9; i <= 9; i++) R(q, e[0] + i, 116 + Math.round((1 - i * i / 81) * 4), 1, 2, '#4A2C34'); R(q, e[0] - 9 * e[1] - 2, 114, 3, 2, '#4A2C34'); R(q, e[0] - 8, 101 + (e[1] > 0 ? 0 : 0), 15, 2, '#5E403C'); });
        DITH(q, 146, 124, 30, 15, '#EE8C82', (i, j) => Math.hypot((i - 161) / 15, (j - 131) / 7) < 1 ? 0.55 : 0); DITH(q, 216, 124, 30, 15, '#EE8C82', (i, j) => Math.hypot((i - 231) / 15, (j - 131) / 7) < 1 ? 0.55 : 0);
        R(q, 195, 126, 4, 2, SKIN.s); R(q, 190, 140, 13, 2, '#A85A54'); R(q, 193, 142, 7, 2, '#D88A80');
        blob(q, [['p', [0, 225, 0, 176, 110, 160, 200, 168, 300, 160, 400, 178, 400, 225]]], pal('#7FA6C8', '#B6D4E8', '#547CA4'), 10); for (let i = 0; i < 9; i++) blob(q, [['e', 26 + i * 44, 196 + (i % 2) * 8, 5, 5]], pal('#F7E3A8', '#FFF6D8', '#D8B86A', '#547CA4'), 3);
        pool(q, 200, 100, 220, 140, null, 0);
      });
      const a = ease(clamp(k * 3, 0, 1)), hx = lerp(300, 214, a), hy = lerp(20, 66, a) + (a >= 1 ? Math.round(Math.sin(t / 700)) : 0);
      flat(g, hx, hy, '#F2A65A');
      const heat = a < 1 ? 0 : k < 0.75 ? 1 : 1 - (k - 0.75) * 3; if (heat > 0) for (let i = 0; i < 5; i++) { const ph = (t / 40 + i * 11) % 34, xx = 142 + i * 13; for (let j = 0; j < 9; j++) if ((34 - ph) / 34 * heat > bay(j, i)) R(g, xx + Math.round(Math.sin((j + t / 80) / 1.8) * 2), hy - 20 - ph / 2 - j, 2, 1, j % 3 ? '#F2A65A' : '#FFD694'); }
    },
    // 시간표(어른판은 달력)의 수·금 줄에 형광펜 긋기
    hiliter(g, k, S, t) {
      const ad = !!S.insAdult; const X = 116, cw = 34, Y = 40;
      back(g, 'hiliter' + ad, q => {
        if (ad) { wood(q, 'dark', 0, 0, VW, VH, 5); } else { R(q, 0, 0, VW, VH, '#A9B8C8'); DITH(q, 0, 0, VW, VH, '#C3D0DC', (i, j) => (i + j) % 40 < 20 ? 0.3 : 0.12); }
        paper(q, X - 12, 12, cw * 5 + 24, 170, ad ? '#F4ECDC' : '#FFFAEE'); R(q, X - 12, 12, cw * 5 + 24, 20, ad ? '#56669A' : '#7FB4DC'); R(q, X - 12, 12, cw * 5 + 24, 2, ad ? '#8494C8' : '#B4DCF4');
        if (!ad) [[X - 6, 8], [X + cw * 5 - 14, 8]].forEach(p => { q.save(); DITH(q, p[0], p[1], 24, 9, '#FBE3A6', 0.85); q.restore(); }); else for (let i = 0; i < 9; i++) { R(q, X + i * 20, 7, 3, 12, '#C9CDD6'); R(q, X + i * 20 + 3, 7, 1, 12, '#6E7684'); }
        ['월', '화', '수', '목', '금'].forEach((d, i) => mid(q, d, X + i * cw + cw / 2, 16, '#FFFFFF', true));
        const cs = [['#A9D4EE', '#6EA4C8'], ['#F2B0AC', '#C87C7C'], ['#B4D4A0', '#7CA46C'], ['#D2C0EC', '#9C86C4'], ['#F8D08C', '#CC9C50']];
        for (let r = 0; r < 5; r++) for (let d = 0; d < 5; d++) { const x = X + d * cw + 2, y = Y + r * 28; if (ad) { R(q, x - 2, y - 3, cw, 1, '#CFC4B4'); R(q, x - 2, y - 3, 1, 28, '#CFC4B4'); const n = r * 7 + d + 1; if (n < 32) P.text(q, String(n), x + 2, y - 2, 1, '#5E5670'); if ((d * 3 + r) % 4 === 1) { R(q, x + 2, y + 13, 22, 2, '#9A94A8'); R(q, x + 2, y + 17, 14, 2, '#B8B2C4'); } } else if ((d * 3 + r) % 7 !== 6) { const c = cs[(d * 2 + r) % 5]; R(q, x, y, cw - 4, 24, c[0]); R(q, x, y + 22, cw - 4, 2, c[1]); R(q, x, y, cw - 4, 1, '#FFFFFF'); R(q, x + 5, y + 7, 18, 2, c[1]); R(q, x + 5, y + 12, 12, 2, c[1]); } }
        pool(q, 200, 95, 230, 150, null, 0);
      });
      const H = 142, a = clamp(k * 2, 0, 1), b = clamp(k * 2 - 1, 0, 1); g.save(); g.globalCompositeOperation = 'multiply'; [[2, a], [4, b]].forEach(c => { const h = Math.round(H * c[1]); if (h > 0) { R(g, X + c[0] * cw + 1, Y - 4, cw - 3, h, '#FFF04A'); R(g, X + c[0] * cw + 4, Y - 4, 3, h, '#FFE000'); DITH(g, X + c[0] * cw + 1, Y - 4 + h, cw - 3, 3, '#FFF04A', 0.5); } }); g.restore();
      const c2 = k < 0.5 ? [2, a] : [4, b]; const px = X + c2[0] * cw + cw / 2 + Math.round(Math.sin(t / 60) * (k < 1 ? 2 : 0)); if (k < 1) pinch(g, px, Y - 2 + H * c2[1], 'marker', ad ? '#5E6E9A' : '#E9A0A0');
    },
    // 쓰던 사과 문자를 한 글자씩 지움
    phone(g, k, S, t) {
      back(g, 'phone', q => {
        R(q, 0, 0, VW, VH, '#241E3A'); blob(q, [['p', [0, 130, 90, 100, 200, 112, 320, 96, 400, 122, 400, 225, 0, 225]]], pal('#3E4670', '#5A6494', '#2C3254'), 12); for (let i = 0; i < 6; i++) LINE(q, 20 + i * 70, 140, 50 + i * 66, 220, '#333A60', 2);
        DITH(q, 0, 0, VW, VH, '#7FA6E0', (i, j) => clamp(0.45 - Math.hypot((i - 200) / 220, (j - 90) / 130) * 0.45, 0, 0.4));
        blob(q, [['c', 118, 150, 26, 60, 240, 32]], SKIN, 9);
        blob(q, [['r', 138, 2, 124, 230]], pal('#1C1830', '#4A4468', '#0E0B1A', '#0B0A12'), 4); R(q, 144, 8, 112, 217, '#EDF1F8'); R(q, 144, 8, 112, 18, '#4E5C94'); R(q, 144, 25, 112, 1, '#36406E'); R(q, 149, 12, 9, 9, '#F2C8A0'); R(q, 149, 12, 9, 4, '#4A3438');
        [[62, 0, 40], [44, 1, 56]].forEach((m, i) => { const y = 32 + i * 18, x = m[1] ? 250 - m[2] : 150; R(q, x, y, m[2], 13, m[1] ? '#FBE08C' : '#FFFFFF'); R(q, x, y + 12, m[2], 1, m[1] ? '#D9B85A' : '#C3CCDC'); R(q, x + 5, y + 4, m[2] - 14, 2, m[1] ? '#A8843A' : '#8A94AC'); R(q, x + 5, y + 8, m[2] - 24, 1, m[1] ? '#C4A050' : '#ABB4C8'); });
        R(q, 144, 70, 112, 48, '#C9D2E2'); R(q, 147, 73, 106, 42, '#FFFFFF');
        for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { R(q, 147 + c * 13.4 + (r === 2 ? 4 : 0), 122 + r * 17, 11, 13, '#FFFFFF'); R(q, 147 + c * 13.4 + (r === 2 ? 4 : 0), 134 + r * 17, 11, 1, '#9AA6BC'); } R(q, 238, 156, 15, 13, '#8A98B8'); LINE(q, 243, 162, 248, 162, '#FFFFFF', 2);
        [[104, 54], [102, 78], [104, 102]].forEach((f, i) => { blob(q, [['c', f[0], f[1] + 8, 9.5, 137, f[1], 8]], SKIN, 5); nail(q, 135, f[1] - 3, 7, 7); });
      });
      P.text(g, S.insName || '', 163, 11, 1, '#FFFFFF');
      const full = [...(S.insTxt || '')], n = Math.max(0, Math.round(full.length * (1 - k))); const ls = []; let cur = ''; full.slice(0, n).forEach(ch => { if (P.measure(cur + ch) > 98) { ls.push(cur); cur = ''; } cur += ch; }); ls.push(cur);
      const show = ls.slice(-3); show.forEach((l, i) => P.text(g, l.replace(/^ /, ''), 151, 75 + i * 13, 1, '#2A2440')); if (Math.floor(t / 400) % 2 === 0 || k > 0 && k < 1) R(g, 152 + P.measure(show[show.length - 1]), 76 + (show.length - 1) * 13, 1, 11, '#3E6AC8');
      const press = k > 0 && k < 1 && Math.floor(t / 90) % 2; if (press) R(g, 238, 156, 15, 13, '#5A6A94');
      const th = once('thumb' + !!S.insBand, 110, 110, q => { q.translate(14, 16); blob(q, [['c', 44, 52, 26, 100, 90, 34]], SKIN, 10); blob(q, [['c', 0, 0, 10, 26, 24, 13], ['c', 26, 24, 13, 56, 60, 20]], SKIN, 7); nail(q, -6, -7, 9, 9); if (S.insBand) { blob(q, [['p', [10, 26, 26, 4, 37, 13, 21, 36]]], pal('#F2D2A0', '#FFEBC8', '#CFA36C', '#7A5138'), 3); R(q, 19, 15, 9, 9, '#FFF3DC'); LINE(q, 37, 13, 42, 11, '#FFEBC8', 2); } });
      g.drawImage(th, 238 - 6, 150 - (press ? 0 : 3));
    },
    // 진열대 먼지를 닦고 회중시계 올려놓기
    shelf(g, k, S, t) {
      back(g, 'shelf', q => {
        R(q, 0, 0, VW, VH, '#33232C'); for (let x = 0; x < VW; x += 36) { R(q, x, 0, 34, 128, '#40292E'); R(q, x, 0, 1, 128, '#573A3A'); for (let i = 0; i < 4; i++) R(q, x + 6 + i * 7, (i * 31) % 60, 1, 50, '#38242A'); }
        [[14, '#7E3E42', 62], [30, '#4E6E7A', 74], [48, '#B08A4A', 56], [64, '#5A4A7A', 68]].forEach(b => { R(q, b[0], 128 - b[2], 15, b[2], '#1E141E'); R(q, b[0] + 1, 129 - b[2], 13, b[2], b[1]); R(q, b[0] + 2, 129 - b[2], 2, b[2], mix(b[1], '#FFF6E5', 0.3)); R(q, b[0] + 1, 139 - b[2], 13, 2, '#E0B860'); R(q, b[0] + 1, 118, 13, 2, '#E0B860'); });
        blob(q, [['e', 306, 98, 15, 26], ['r', 300, 58, 12, 20]], pal('#5E8E8A', '#A8D4C8', '#38605E'), 7); R(q, 298, 56, 16, 4, '#8A5A3A');   // 병
        blob(q, [['r', 332, 84, 50, 44]], pal('#7E5236', '#A8744A', '#5A3826'), 6); blob(q, [['e', 357, 106, 14, 14]], pal('#C8C0B0', '#F2ECE0', '#8E8678'), 4); blob(q, [['e', 357, 106, 7, 7]], pal('#2B2638', '#5E5680', '#1A1626'), 3); R(q, 338, 78, 12, 6, '#C9A050');   // 낡은 사진기
        wood(q, 'warm', 0, 128, VW, 30, 3); R(q, 0, 128, VW, 2, '#C08A62'); R(q, 0, 158, VW, 8, '#4A2E2A'); R(q, 0, 166, VW, 60, '#241822'); DITH(q, 0, 166, VW, 14, '#140F1C', 0.5);
        pool(q, 200, 104, 190, 130, '#F7C77E', 0.45);
      });
      const e = ease(clamp(k / 0.85, 0, 1)), wx = lerp(118, 268, e); DITH(g, wx, 130, 290 - wx, 14, '#C9C0C4', (x, y) => 0.55 - (y - 130) * 0.02); if (e > 0) { R(g, 118, 131, wx - 118, 1, '#E8B888'); for (let i = 0; i < 4; i++) R(g, 130 + i * 34, 136, Math.min(12, Math.max(0, wx - 130 - i * 34)), 1, '#B8825A'); }
      if (k < 0.88) { const by = 136 + Math.round(Math.sin(t / 110)); shadow(g, Math.round(wx), 146, 34, 5, 0.6); grab(g, wx + 2, by - 6, '#6E5A4A', false); blob(g, [['p', [wx - 32, by + 8, wx - 26, by - 8, wx - 8, by - 14, wx + 14, by - 12, wx + 32, by - 4, wx + 34, by + 8, wx + 12, by + 10, wx - 10, by + 7]]], pal('#E6DCC8', '#FFF8E8', '#B8AA92'), 5); grab(g, wx + 2, by - 6, '#6E5A4A', true); for (let i = 0; i < 5; i++) { const p = (t / 30 + i * 9) % 26; R(g, wx + 34 + p, by - 4 - p / 2 - (i * 5) % 9, 1, 1, '#D8CEC8'); } }
      else { const a = clamp((k - 0.88) / 0.12, 0, 1); ART._watch(g, 200, 102 - Math.round((1 - a) * 26), t); if (k >= 1) for (let i = 0; i < 4; i++) { const p = Math.floor(t / 160 + i * 3) % 12; if (p < 3) { const x = [164, 240, 176, 228][i], y = [76, 84, 118, 62][i]; R(g, x - p, y, p * 2 + 1, 1, '#FFF1C8'); R(g, x, y - p, 1, p * 2 + 1, '#FFF1C8'); } } }
    },
    _watch(g, x, y, t) {
      for (let i = 0; i < 12; i++) { const a = i / 11; blob(g, [['e', x + 26 + a * 62, y + 26 - Math.sin(a * 3) * 5, 3, 2]], pal('#D9A83E', '#FBE08C', '#98702A', '#4A3020'), 2); }
      g.drawImage(once('watch', 70, 80, q => { q.translate(35, 48); blob(q, [['e', 0, -34, 7, 7]], pal('#D9A83E', '#FBE08C', '#98702A', '#4A3020'), 3); R(q, -3, -36, 6, 5, '#33232C'); blob(q, [['r', -4, -30, 8, 7]], pal('#E8B54A', '#FFF1C8', '#A87A2C', '#4A3020'), 3); blob(q, [['e', 0, 0, 27, 26]], pal('#E0AC44', '#FFE9A8', '#A0742A', '#4A3020'), 7); blob(q, [['e', 0, 0, 20, 19]], pal('#FFF8E6', '#FFFFFF', '#D8CCB0', '#8A6426'), 4); for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; R(q, Math.sin(a) * 16 - 0.5, -Math.cos(a) * 15 - 0.5, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#4A3A50'); } }), x - 35, y - 48);
      const a = -Math.floor(t / 1000) * Math.PI / 30; LINE(g, x, y, x - 7, y - 6, '#2B2638', 2); LINE(g, x, y, x + 6, y - 11, '#2B2638', 1); LINE(g, x, y, x + Math.sin(a) * 14, y - Math.cos(a) * 13, '#D8343A', 1); R(g, x - 1, y - 1, 3, 3, '#A87A2C');
    },
    // 회중시계 뚜껑 안쪽의 누런 쪽지
    note(g, k, S, t) {
      back(g, 'note' + S.insTxt, q => {
        wood(q, 'dark', 0, 0, VW, VH, 23); const gold = pal('#D9A840', '#FFE9A8', '#94682A', '#3E2A20');
        blob(q, [['e', 200, 236, 104, 92]], gold, 14); blob(q, [['e', 200, 236, 88, 77]], pal('#F6EEDA', '#FFFFFF', '#CDBF9E', '#7A5A2A'), 6); [['11', 160, 168], ['12', 193, 160], ['1', 236, 168]].forEach(n => P.text(q, n[0], n[1], n[2], 1, '#4A3A50', true));
        blob(q, [['e', 200, 84, 108, 72]], gold, 14); blob(q, [['e', 200, 84, 96, 61]], pal('#B4862E', '#D9AE50', '#8A6224', '#6E4C20'), 6); for (let i = 0; i < 40; i++) { const a = i / 20 * Math.PI; R(q, 200 + Math.cos(a) * 91, 84 + Math.sin(a) * 57, 2, 2, '#E8C46A'); } blob(q, [['r', 180, 150, 40, 12]], gold, 5);
        blob(q, [['p', [124, 56, 150, 52, 206, 55, 274, 50, 278, 84, 274, 112, 210, 117, 160, 113, 126, 118, 122, 88]]], pal('#EEDCAC', '#FFF3CC', '#C8AC74', '#7A5A30'), 4); DITH(q, 124, 54, 150, 60, '#D9C08C', (x, y) => clamp(Math.hypot((x - 200) / 78, (y - 84) / 32) - 0.7, 0, 0.5)); LINE(q, 200, 56, 199, 115, '#D9C48E'); LINE(q, 125, 84, 276, 82, '#D9C48E');
        const ls = wrapT(S.insTxt || '', 116); ls.forEach((l, i) => { mid(q, l, 200, 84 - ls.length * 9 + i * 18 + 2, '#5A3E34', true); }); pool(q, 200, 90, 200, 130, '#F7C77E', 0.2);
      });
      const p = (t / 9) % 420; if (p < 200) DITH(g, 96 + p, 14, 8, 10, '#FFFFFF', 0.4);
    },
    // 연습장(어른판 포스트잇 목차)의 칸 선을 옮겨 재민이 칸을 넓힘
    grid(g, k, S, t) {
      const ad = !!S.insAdult; back(g, 'grid' + ad, q => {
        wood(q, ad ? 'dark' : 'pale', 0, 0, VW, VH, 31); paper(q, 96, 18, 208, 164, ad ? '#FCE9A4' : '#FFFBEF', ad ? '#EFD68A' : '#CFE0F0', 12); if (!ad) for (let i = 0; i < 13; i++) { blob(q, [['e', 104 + i * 16, 18, 3, 5]], pal('#B8C0CC', '#F2F6FA', '#7A8496'), 2); } else { R(q, 96, 18, 208, 14, '#F2D67A'); }
        R(q, 112, 40, 176, 2, '#3A3150'); R(q, 112, 134, 176, 2, '#3A3150'); R(q, 112, 40, 2, 96, '#3A3150'); R(q, 286, 40, 2, 96, '#3A3150');
        if (!ad) { blob(q, [['c', 330, 60, 6, 372, 96, 6]], pal('#5A86C0', '#9CC4EC', '#38609A'), 4); blob(q, [['r', 24, 120, 40, 22]], pal('#FFF6E5', '#FFFFFF', '#D8CCC4'), 5); R(q, 24, 120, 24, 22, '#4A78B8'); } else { blob(q, [['e', 344, 60, 26, 24]], pal('#E9E4DC', '#FFFFFF', '#B4AAA8'), 6); blob(q, [['e', 344, 60, 19, 17]], pal('#5A3626', '#7E5036', '#3E2418'), 4); }
        pool(q, 200, 95, 230, 150, null, 0);
      });
      const e = ease(k), x = Math.round(lerp(212, 162, e));
      // 서윤 칸(왼쪽): 글줄
      for (let i = 0; i < 5; i++) { const w = [42, 34, 40, 28, 36][i]; R(g, 119, 52 + i * 14, Math.min(w, x - 126), 2, '#7A86B0'); }
      DITH(g, 212, 42, 2, 92, '#B8A8A0', 0.6 * e); R(g, x, 42, 2, 92, '#3A3150');
      // 재민 칸(오른쪽): 문방구 골목 그림·현장안
      const X = x + 8, w = 280 - X; R(g, X, 48, w, 80, ad ? '#FFF6D8' : '#EAF4FA'); const cols = ['#F2A65A', '#7FB08A', '#6A96D0', '#E9908C'];
      if (ad) for (let i = 0; i < 4; i++) { R(g, X + 6, 70 + i * 13, 5, 5, cols[i]); R(g, X + 16, 71 + i * 13, w - 30 - (i * 7) % 18, 2, '#8A7A5A'); } else { R(g, X, 116, w, 12, '#C8B89C'); for (let i = 0; i * 25 < w - 22; i++) { const bx = X + 4 + i * 25; R(g, bx, 88, 21, 29, '#4A3A50'); R(g, bx + 1, 89, 19, 27, cols[i % 4]); for (let j = 0; j < 5; j++) R(g, bx + j * 4 + 1, 94, 4, 5, j % 2 ? '#FFFFFF' : '#D8564E'); R(g, bx + 4, 103, 6, 6, '#FFF1B8'); R(g, bx + 13, 103, 5, 13, '#6E4634'); } }
      if (S.insTxt) P.text(g, S.insTxt, X + 6, 52, 1, '#7E4A38', true);
      if (k > 0 && k < 1) for (let i = 0; i < 5; i++) R(g, 210 + (i * 7) % 11 - 4, 60 + ((t / 24 + i * 19) % 80), 2, 1, '#8A7A80');
      pinch(g, x + 1, lerp(48, 124, k < 1 ? (e * 3) % 1 : 1), 'pencil', ad ? '#C9666C' : '#E9A0A0');
    },
    // 상처 없는 귤을 골라 종이 봉지에
    tang(g, k, S, t) {
      back(g, 'tang', q => {
        R(q, 0, 0, VW, 100, '#5E4A56'); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { R(q, i * 46 + (j % 2) * 23 - 20, j * 25, 44, 23, '#6A5460'); R(q, i * 46 + (j % 2) * 23 - 20, j * 25, 44, 1, '#7E6872'); } wood(q, 'warm', 0, 100, VW, 125, 17); R(q, 0, 100, VW, 2, '#C08A62');
        shadow(q, 156, 164, 72, 10, 0.5); [[112, 104], [138, 98], [164, 99], [190, 105], [124, 90], [150, 84], [176, 89]].sort((a, b) => a[1] - b[1]).forEach(p => tangerine(q, p[0], p[1], 14));
        blob(q, [['p', [90, 112, 216, 112, 204, 162, 102, 162]]], pal('#B07A48', '#D6A26A', '#7E5030', '#4A2C22'), 7); for (let y = 120; y < 160; y += 8) for (let x = 98; x < 208; x += 10) { R(q, x + (y % 16 ? 5 : 0), y, 7, 3, '#D09A62'); R(q, x + (y % 16 ? 5 : 0), y + 3, 7, 1, '#7E5030'); } R(q, 88, 109, 130, 5, '#C88E58'); R(q, 88, 109, 130, 1, '#EBC08A');
        shadow(q, 262, 166, 40, 7, 0.5); R(q, 236, 74, 54, 20, '#6E4C38'); pool(q, 200, 108, 220, 140, '#F7C77E', 0.35);
      });
      const n = k >= 1 ? 2 : k >= 0.5 ? 1 : 0, p = k >= 1 ? 1 : (k * 2) % 1; for (let i = 0; i < n; i++) tangerine(g, 252 + i * 20, 82, 12);
      let hx = 238, hy = 40; if (k < 1) { hx = lerp(150 + n * 10, 262, ease(clamp(p * 1.25 - 0.1, 0, 1))); hy = 76 - Math.sin(clamp(p * 1.25 - 0.1, 0, 1) * Math.PI) * 34; grab(g, hx, hy, '#8FB8B0', false); tangerine(g, hx, hy + 6, 13); grab(g, hx, hy, '#8FB8B0', true); }
      g.drawImage(once('bag', 80, 100, q => { blob(q, [['p', [8, 8, 14, 13, 20, 7, 28, 13, 36, 7, 44, 13, 52, 7, 60, 12, 66, 8, 70, 92, 6, 92]]], pal('#CFA274', '#EBC89C', '#A0764E', '#573826'), 7); LINE(q, 22, 16, 18, 90, '#B58A5E'); LINE(q, 54, 16, 58, 90, '#B58A5E'); LINE(q, 30, 52, 44, 60, '#E0B888'); LINE(q, 24, 70, 36, 66, '#B58A5E'); }), 226, 74);
    },
    // 빨간 펜 자국이 가득한 보고서 → 마지막 장 도장
    report(g, k, S, t) {
      const n = 4, cur = Math.min(n - 1, Math.floor(k * n)), f = k >= 1 ? 0 : (k * n) % 1;
      const page = i => once('rep' + i + S.insTxt, 160, 170, q => {
        R(q, 0, 0, 160, 170, '#FBF6EA'); R(q, 159, 0, 1, 170, '#C8BCA8'); R(q, 12, 12, 70, 5, '#4A4460'); R(q, 12, 21, 40, 2, '#A8A2B4'); const r = RND(17 + i * 9); for (let y = 32; y < 160; y += 9) R(q, 12, y, 90 + r() * 44, 2, '#9A94A8');
        if (i === 1) { R(q, 92, 46, 54, 40, '#E4E8F2'); [16, 26, 12, 30].forEach((h, j) => R(q, 98 + j * 12, 82 - h, 8, h, '#7A8AC0')); }
        if (i < n - 1) { for (let j = 0; j < 4; j++) { const y = 40 + ((j * 37 + i * 18) % 110); for (let x = 0; x < 60 + j * 9; x++) R(q, 14 + x, y + Math.round(Math.sin(x / 5) * 1), 1, 2, '#D8343A'); } for (let a = 0; a < 90; a++) R(q, 62 + Math.cos(a / 14) * (34 + a / 30), 100 + i * 12 + Math.sin(a / 14) * 11, 2, 2, '#D8343A'); P.text(q, S.insTxt || '', 86, 14, 1, '#D8343A', true); LINE(q, 120, 118, 126, 126, '#D8343A', 2); LINE(q, 126, 126, 138, 108, '#D8343A', 2); }
        else { R(q, 92, 88, 50, 50, '#D8343A'); R(q, 95, 91, 44, 44, '#FBF6EA'); R(q, 97, 93, 40, 40, '#D8343A'); mid(q, '결재', 117, 107, '#FFF6E5', true); DITH(q, 92, 88, 50, 50, '#FBF6EA', (x, y) => (x * 7 + y * 3) % 23 < 3 ? 0.6 : 0.04); }
      });
      back(g, 'report', q => { wood(q, 'dark', 0, 0, VW, VH, 41); DITH(q, 132, 22, 166, 176, '#140F1C', 0.6); for (let i = 4; i > 0; i--) { R(q, 120 + i * 2, 10 + i * 2, 160, 170, i % 2 ? '#CFC4B4' : '#E9E0D0'); } R(q, 26, 40, 60, 80, '#3A4468'); R(q, 28, 42, 56, 76, '#4E5C8A'); R(q, 34, 52, 30, 4, '#E8D8A8'); });
      g.drawImage(page(Math.min(n - 1, cur + (f > 0.45 ? 1 : 0))), 120, 10); if (f > 0.45) { const a = (f - 0.45) / 0.55, w = Math.round(160 * Math.cos(a * Math.PI / 2)); g.drawImage(page(cur), 0, 0, 160, 170, 120, 10 - Math.round(a * 6), w, 170); R(g, 120 + w - 2, 10 - Math.round(a * 6), 4, 172, '#D8CCB8'); DITH(g, 120 + w + 2, 10, 14, 170, '#4A3A50', 0.35); }
      if (k < 1) pinch(g, f > 0.45 ? 120 + 160 * Math.cos((f - 0.45) / 0.55 * Math.PI / 2) : 150 + f * 130, 96 + (f < 0.45 ? Math.sin(t / 70) * 2 : 0), 'red', '#5E6E9A');
    },
    // 협력사 수치를 옮겨 적은 표가 기본 틀을 넘어 길어짐
    table(g, k, S, t) {
      back(g, 'table', q => { wood(q, 'dark', 0, 0, VW, VH, 51); paper(q, 104, 10, 192, 176, '#F6F2EA'); R(q, 104, 10, 192, 16, '#56669A'); R(q, 104, 10, 192, 2, '#8494C8'); [0, 1, 2, 3].forEach(c => R(q, 114 + c * 46, 16, 26, 4, '#C9D4F0')); for (let y = 26; y < 180; y += 13) R(q, 108, y, 184, 1, '#CFC8C4'); [150, 196, 242].forEach(x => R(q, x, 26, 1, 154, '#CFC8C4')); blob(q, [['e', 348, 70, 26, 25]], pal('#E9E4DC', '#FFFFFF', '#B4AAA8'), 6); blob(q, [['e', 348, 70, 19, 18]], pal('#5A3626', '#7E5036', '#3E2418'), 4); R(q, 24, 50, 54, 34, '#2B2638'); R(q, 28, 54, 46, 10, '#A8C4A0'); for (let i = 0; i < 8; i++) R(q, 29 + (i % 4) * 12, 68 + Math.floor(i / 4) * 7, 9, 5, '#6E688A'); });
      const tot = 9 * 4, m = 16 + (tot - 16) * k; let lx = 150, ly = 80;
      for (let i = 0; i < Math.floor(m); i++) { const r = Math.floor(i / 4), c = i % 4, x = 114 + c * 46, y = 30 + r * 13; const bad = r > 3; const s = String(((r + 3) * 7919 + c * 3571) % 900 + 100); P.text(g, s, x, y - 2, 1, bad ? '#D8343A' : '#4A5690'); lx = x + 22; ly = y + 8; }
      for (let x = 100; x < 300; x += 6) R(g, x, 77, 4, 2, '#2A2036'); const gw = P.measure('기본 틀') + 8; R(g, 296 - gw, 70, gw, 15, '#2A2036'); P.text(g, '기본 틀', 300 - gw, 71, 1, '#FBE3A6'); if (k < 1) pinch(g, lx + Math.sin(t / 60) * 2, Math.min(ly, 146), 'red', '#4E7A74');
    },
    // 검지의 삐뚤한 반창고
    band(g, k, S, t) {
      back(g, 'band', q => { wood(q, 'pale', 0, 0, VW, VH, 61); paper(q, 30, 26, 236, 170, '#FFFBEF'); R(q, 30, 158, 236, 10, '#C8B89C'); const cols = ['#F2A65A', '#7FB08A', '#6A96D0', '#E9908C', '#D8B4E0'];
        for (let i = 0; i < 5; i++) { const x = 40 + i * 45, h = 56 + (i * 17) % 26; R(q, x, 158 - h, 38, h, '#4A3A50'); R(q, x + 2, 160 - h, 34, h - 2, cols[i]); for (let j = 0; j < 17; j++) LINE(q, x + 2 + j * 2, 160 - h, x + 2, 160 - h + j * 2, mix(cols[i], '#FFFFFF', 0.25)); for (let j = 0; j < 6; j++) R(q, x - 1 + j * 7, 172 - h, 7, 9, j % 2 ? '#FFFFFF' : '#D8564E'); R(q, x + 5, 188 - h, 13, 12, '#FFF1B8'); R(q, x + 22, 188 - h, 11, h - 30, '#6E4634'); }
        ['#D8564E', '#4A78B8', '#F2B84E'].forEach((c, i) => blob(q, [['c', 300 + i * 18, 24 + i * 6, 4, 330 + i * 18, 62 + i * 6, 4]], cloth(c), 3)); pool(q, 190, 95, 230, 150, null, 0); });
      shadow(g, 226, 128, 88, 9, 0.5); flat(g, 212, 96 + Math.round(Math.sin(t / 500)), S.insSleeve || '#F2A65A', { band: true });
    },
    // 벽시계
    clock(g, k, S, t) {
      back(g, 'clock', q => { R(q, 0, 0, VW, VH, '#C8B490'); DITH(q, 0, 0, VW, VH, '#DCC8A4', (x, y) => clamp(0.9 - (x + y) / 420, 0, 0.8)); R(q, 0, 186, VW, 40, '#8A5E48'); R(q, 0, 184, VW, 3, '#A87A5C'); shadow(q, 210, 106, 80, 80, 0.4, '#5E4434'); blob(q, [['e', 200, 95, 80, 80]], pal('#4A6A8A', '#8CB4D0', '#2E4866', '#1E2A40'), 9); blob(q, [['e', 200, 95, 69, 69]], pal('#FFFBF0', '#FFFFFF', '#DCD2C0', '#2E4866'), 7);
        for (let i = 0; i < 60; i++) { const a = i / 30 * Math.PI; if (i % 5) R(q, 200 + Math.sin(a) * 64, 95 - Math.cos(a) * 64, 1, 1, '#8A8294'); else LINE(q, 200 + Math.sin(a) * 65, 95 - Math.cos(a) * 65, 200 + Math.sin(a) * 60, 95 - Math.cos(a) * 60, '#3A3150', 2); } for (let i = 1; i <= 12; i++) { const a = i / 6 * Math.PI, s = String(i); P.text(q, s, Math.round(200 + Math.sin(a) * 51 - P.measure(s, true) / 2), Math.round(95 - Math.cos(a) * 51 - 6), 1, '#3A3150', true); } });
      const tm = (S.insTxt || '4:55').split(':').map(Number), ha = (tm[0] % 12 + (tm[1] || 0) / 60) / 6 * Math.PI, ma = (tm[1] || 0) / 30 * Math.PI; const hand = (a, L, r, c) => blob(g, [['c', 200 - Math.sin(a) * 8, 95 + Math.cos(a) * 8, r, 200 + Math.sin(a) * L, 95 - Math.cos(a) * L, r * 0.6]], pal(c, '#5E5680', c, c), 2);
      hand(ha, 34, 3.2, '#2B2638'); hand(ma, 50, 2.4, '#2B2638'); const per = S.insStop ? 1e9 : S.insFast ? 330 : 1000, sec = S.insStop ? (S.insSec || 0) : Math.floor(t / per) % 60; S.insSec = sec; const kick = !S.insStop && t % per < 60 ? 0.05 : 0, sa = sec / 30 * Math.PI + kick; LINE(g, 200 - Math.sin(sa) * 14, 95 + Math.cos(sa) * 14, 200 + Math.sin(sa) * 60, 95 - Math.cos(sa) * 60, '#D8343A', 2); blob(g, [['e', 200, 95, 4, 4]], pal('#D8343A', '#F07A6E', '#98222E'), 2);
      DITH(g, 150, 40, 46, 40, '#FFFFFF', (x, y) => Math.abs((x - 150) + (y - 40) - 44) < 5 ? 0.22 : 0);
    },
    // 쇠자가 비껴가며 전지에 굵은 선이 그어짐
    ruler(g, k, S, t) {
      back(g, 'ruler', q => { R(q, 0, 0, VW, VH, '#FBF6EA'); for (let y = 0; y < VH; y += 5) R(q, (y * 37) % 300, y, 60, 1, '#F2EBDC'); R(q, 56, 0, 1, VH, '#E4DAC8'); R(q, 200, 0, 1, VH, '#E4DAC8'); R(q, 344, 0, 1, VH, '#E4DAC8');
        [[70, 8, 112, 66, '#BFE0F2', '#7FB4D8'], [214, 8, 118, 66, '#CFE4BE', '#8EB47A'], [70, 126, 112, 90, '#FBE0A8', '#D8AC5A'], [214, 126, 118, 90, '#F6C4BE', '#D08A84']].forEach((b, n) => { R(q, b[0], b[1], b[2], b[3], b[5]); R(q, b[0] + 2, b[1] + 2, b[2] - 4, b[3] - 4, b[4]); for (let i = 0; i < 4; i++) R(q, b[0] + 10, b[1] + 14 + i * 11, 60 + (i * 23 + n * 9) % 34, 3, b[5]); }); });
      const lc = (S.ins && S.ins.col) || '#2B2638', x0 = 108, L = Math.round(k * 176), yAt = i => 92 + Math.round(i * 0.1 + Math.sin(i / 9) * 1.6 + (i > 96 ? (i - 96) * 0.62 : 0)); for (let i = 0; i < L; i++) { R(g, x0 + i, yAt(i) + 3, 1, 1, '#D8CEC0'); R(g, x0 + i, yAt(i), 1, 3, lc); if (i % 7 === 3) R(g, x0 + i, yAt(i) - 1, 1, 1, lc); }
      const e = Math.max(0, L - 1), slip = L > 96 ? (L - 96) / 80 : 0, rx = x0 + 6, ry = 64 + slip * 22; g.save(); g.translate(rx, ry); const rot = Math.round(slip * 26); for (let i = 0; i < 190; i++) { const dy = Math.round(i / 190 * rot); R(g, i, dy + 23, 1, 3, '#B8AC9C'); R(g, i, dy, 1, 23, '#B8C2D0'); R(g, i, dy, 1, 2, '#F2F8FC'); R(g, i, dy + 21, 1, 2, '#7E8A9C'); if (i % 5 === 0) R(g, i, dy + (i % 25 ? 16 : 12), 1, i % 25 ? 5 : 9, '#4E586A'); if (i > 60 && i < 84) R(g, i, dy + 2, 1, 10, '#D8E2EC'); } g.restore();
      pinch(g, x0 + L, yAt(e), lc === '#D8343A' ? 'red' : 'pencil', '#9FB8D8'); if (k > 0 && k < 1) for (let i = 0; i < 6; i++) R(g, x0 + L - 4 - (i * 13) % 22, yAt(e) + 6 + (t / 18 + i * 5) % 12, 1, 1, lc);
    },
    // 닫힌 방문 손잡이 앞에서 멈춘 손
    knob(g, k, S, t) {
      back(g, 'knob', q => { R(q, 0, 0, VW, VH, '#4A3240'); R(q, 0, 0, 96, VH, '#3A3150'); R(q, 92, 0, 10, VH, '#5E3E38'); R(q, 92, 0, 2, VH, '#8A5E4C'); DITH(q, 102, 0, 26, VH, '#F7C77E', (x) => 0.75 - (x - 102) / 30); R(q, 102, 0, 3, VH, '#FFE3A0'); R(q, 105, 0, 295, VH, '#7A4E3E'); for (let i = 0; i < 26; i++) R(q, 108 + (i * 53) % 280, (i * 71) % 200, 1, 24 + (i * 13) % 40, i % 2 ? '#6A4236' : '#8A5C48'); R(q, 105, 0, 2, VH, '#A8745A');
        R(q, 236, 12, 150, 80, '#5E3A32'); R(q, 239, 15, 147, 77, '#70463A'); R(q, 236, 112, 150, 113, '#5E3A32'); R(q, 239, 115, 147, 110, '#70463A'); shadow(q, 160, 118, 30, 30, 0.5); blob(q, [['r', 138, 62, 34, 84]], pal('#C8A050', '#F2D68A', '#8A6A2C', '#3E2A20'), 5); R(q, 153, 126, 4, 9, '#2A1E22'); blob(q, [['e', 155, 124, 4, 4]], pal('#2A1E22', '#2A1E22', '#2A1E22'), 2); blob(q, [['e', 155, 92, 19, 19]], pal('#DDB45A', '#FFF1C0', '#97702E', '#3E2A20'), 9); R(q, 145, 82, 7, 4, '#FFFBE6'); DITH(q, 200, 0, 200, VH, '#241A34', (x) => (x - 200) / 330); });
      const drop = S.insDrop ? clamp((t - (S.insDropT || t)) / 700, 0, 1) : 0, sh = k > 0.7 && !S.insDrop ? Math.round(Math.sin(t / 40)) : 0; const x = lerp(330, 246, ease(k)) + sh, y = 92 + ease(drop) * 90; shadow(g, Math.round(x) + 6, Math.round(y) + 34, 60, 9, 0.4); flat(g, x, y, '#9FB8D8');
    },
    // 재민이 그림이 가위 날에 찢김
    tear(g, k, S, t) {
      back(g, 'tear', q => { wood(q, 'pale', 0, 0, VW, VH, 71); paper(q, 82, 22, 214, 166, '#FFFBEF'); R(q, 84, 24, 210, 60, '#D8ECF6'); blob(q, [['e', 116, 44, 10, 10]], pal('#F7C24E', '#FFE9A0', '#D89A30', '#D89A30'), 3); R(q, 84, 162, 210, 24, '#C8B89C'); const cols = ['#F2A65A', '#7FB08A', '#6A96D0', '#E9908C'];
        for (let i = 0; i < 4; i++) { const x = 94 + i * 48, h = 66 + (i * 19) % 24; R(q, x, 162 - h, 42, h, '#4A3A50'); R(q, x + 2, 164 - h, 38, h - 2, cols[i]); for (let j = 0; j < 19; j += 2) LINE(q, x + 2 + j * 2, 164 - h, x + 2, 164 - h + j * 2, mix(cols[i], '#FFFFFF', 0.25)); for (let j = 0; j < 6; j++) R(q, x + j * 7, 178 - h, 7, 9, j % 2 ? '#FFFFFF' : '#D8564E'); R(q, x + 6, 194 - h, 14, 12, '#FFF1B8'); R(q, x + 25, 194 - h, 11, h - 32, '#6E4634'); } });
      const n = Math.round(ease(k) * 26); const pts = []; for (let i = 0; i <= n; i++) pts.push([298 - i * 4.2, 34 + i * 3.4 + (i % 2 ? 4 : -2)]);
      if (n > 1) { for (let i = 1; i <= n; i++) { const a = pts[i - 1], b = pts[i], w = Math.max(1, Math.round((n - i) * 0.5)); for (let q = 0; q < 5; q++) { const x = lerp(a[0], b[0], q / 5), y = lerp(a[1], b[1], q / 5); R(g, x, y, 2, w + 2, '#8A5E42'); R(g, x, y - 2, 2, 2, '#FFFFFF'); R(g, x, y + w + 2, 2, 2, '#FFFFFF'); R(g, x, y + w + 4, 1, 1, '#C8BCA8'); } } }
      const tx = pts[n][0], ty = pts[n][1], op = (1 - k) * 10; const steel = pal('#B8C4D4', '#F2F8FC', '#76849A', '#2A2A40'); blob(g, [['p', [tx - 4, ty + op, tx + 56, ty - 10 + op, tx + 60, ty - 2 + op]]], steel, 3); blob(g, [['p', [tx - 4, ty - op, tx + 58, ty - 26 - op / 2, tx + 60, ty - 14 - op / 2]]], steel, 3);
      const red = pal('#D8453E', '#F28A7A', '#98262E'); blob(g, [['c', tx + 58, ty - 6, 5, tx + 84, ty + 6, 6], ['c', tx + 58, ty - 20, 5, tx + 84, ty - 34, 6]], red, 4); blob(g, [['e', tx + 57, ty - 13, 4, 4]], steel, 2); blob(g, [['c', tx + 80, ty - 34, 11, tx + 116, ty - 30, 13], ['c', tx + 80, ty + 6, 11, tx + 116, ty + 2, 13], ['c', tx + 112, ty - 14, 26, tx + 136, ty - 12, 24]], SKIN, 8); blob(g, [['c', tx + 160, ty - 10, 30, tx + 330, ty + 6, 34]], cloth('#5E8E7A'), 9);
      if (k > 0) for (let i = 0; i < 6; i++) { const p = clamp(k * 1.4 - i * 0.1, 0, 1); if (p > 0 && p < 1) R(g, 270 - i * 14, 50 + i * 11 + p * 40, 3, 2, '#FFFBEF'); }
    },
    // 모둠방에 올라온 사진: 재민이 칸 위의 굵은 빗금
    photo(g, k, S, t) {
      back(g, 'photo', q => { R(q, 0, 0, VW, VH, '#1E1A34'); DITH(q, 0, 0, VW, VH, '#6A8AD0', (i, j) => clamp(0.4 - Math.hypot((i - 200) / 230, (j - 90) / 140) * 0.4, 0, 0.35)); blob(q, [['r', 134, 0, 132, 232]], pal('#1C1830', '#4A4468', '#0E0B1A', '#0B0A12'), 4); R(q, 140, 4, 120, 221, '#C8D6EA'); R(q, 140, 4, 120, 18, '#4E5C94'); P.text(q, '모둠방', 146, 7, 1, '#FFFFFF', true);
        R(q, 145, 27, 13, 13, '#F2C8A0'); R(q, 145, 27, 13, 6, '#4A2E3A'); R(q, 145, 36, 13, 4, '#E9A0A0'); P.text(q, '한서윤', 162, 27, 1, '#3A3150'); R(q, 160, 42, 94, 88, '#FFFFFF'); R(q, 160, 129, 94, 1, '#9AA6C0'); R(q, 164, 46, 86, 80, '#FBF6EA');
        [[166, 48, '#BFE0F2', '#7FB4D8'], [209, 48, '#CFE4BE', '#8EB47A'], [166, 88, '#FBE0A8', '#D8AC5A']].forEach(b => { R(q, b[0], b[1], 40, 36, b[2]); for (let i = 0; i < 4; i++) R(q, b[0] + 5, b[1] + 7 + i * 7, 28 - (i * 9) % 12, 2, b[3]); }); R(q, 209, 88, 40, 36, '#FFFFFF'); R(q, 214, 98, 12, 20, '#F2C8A0'); R(q, 230, 102, 14, 16, '#BFD0E8');
        for (let j = 0; j < 7; j++) { LINE(q, 209 + j * 6, 90 + (j % 3), 206 + j * 6, 121 - (j % 2) * 2, '#2B2638', 2); } for (let i = 0; i < 36; i++) { R(q, 211 + i, 89 + i * 0.95, 3, 3, '#2B2638'); R(q, 246 - i, 89 + i * 0.95, 3, 3, '#2B2638'); }
        R(q, 160, 138, 40, 14, '#FFFFFF'); [0, 1, 2].forEach(i => R(q, 170 + i * 8, 144, 3, 3, '#8A94AC')); [[120, 62], [118, 88], [120, 114]].forEach(f => { blob(q, [['c', f[0] - 20, f[1] + 10, 10, 134, f[1], 8]], SKIN, 5); nail(q, 132, f[1] - 3, 7, 7); }); });
      const p = Math.floor(t / 260) % 4; R(g, 207, 86, 44, 1, p % 2 ? '#D8343A' : '#F07A6E'); R(g, 207, 125, 44, 1, p % 2 ? '#D8343A' : '#F07A6E'); R(g, 207, 86, 1, 40, p % 2 ? '#D8343A' : '#F07A6E'); R(g, 250, 86, 1, 40, p % 2 ? '#D8343A' : '#F07A6E'); R(g, 170 + (Math.floor(t / 220) % 3) * 8, 142, 3, 3, '#4E5C94');
    },
    // 꺼진 모니터 유리에 비친 굳은 얼굴과 닫히는 교실 문
    mirror(g, k, S, t) {
      back(g, 'mirror', q => { R(q, 0, 0, VW, VH, '#2A2440'); blob(q, [['r', 56, 0, 288, 196]], pal('#3E3860', '#6A6494', '#26213E', '#140F1C'), 8); R(q, 72, 6, 256, 172, '#0C0E1E'); DITH(q, 72, 6, 256, 172, '#161A34', (x, y) => clamp(0.8 - Math.hypot((x - 200) / 150, (y - 90) / 110) * 0.7, 0, 0.8)); R(q, 186, 184, 28, 3, '#5A5484'); R(q, 160, 196, 80, 30, '#332D52');
        const f = pal('#2C3358', '#46507E', '#1E2444', '#0C0E1E'), h = pal('#171B34', '#2A3052', '#10132A', '#0C0E1E'); blob(q, [['c', 130, 178, 30, 214, 178, 30], ['r', 112, 158, 120, 20]], h, 8); blob(q, [['e', 172, 84, 46, 48]], h, 8); blob(q, [['e', 172, 96, 37, 40]], f, 9); blob(q, [['p', [132, 92, 134, 58, 172, 40, 210, 58, 212, 92, 204, 74, 192, 82, 182, 68, 168, 82, 156, 70, 144, 84]]], h, 4); R(q, 72, 177, 256, 2, '#4A4470');
        [156, 188].forEach(x => { R(q, x - 7, 98, 14, 9, '#D0DAF0'); R(q, x - 3, 98, 7, 9, '#0E1024'); R(q, x - 1, 100, 2, 2, '#FFFFFF'); R(q, x - 8, 96, 16, 2, '#0E1024'); }); LINE(q, 148, 89, 162, 91, '#10132A', 2); LINE(q, 182, 91, 196, 89, '#10132A', 2); R(q, 165, 122, 14, 2, '#10132A'); });
      const d = Math.round(ease(clamp(t / 2200, 0, 1)) * 34); g.save(); g.globalAlpha = 0.75; R(g, 236, 24, 82, 134, '#1C2240'); DITH(g, 238, 26, 78, 130, '#8A9CD0', (x) => x < 316 - d * 2.2 ? 0.3 : 0); R(g, 316 - d * 2.2, 26, d * 2.2, 130, '#2E3660'); R(g, 316 - d * 2.2, 26, 2, 130, '#6A7AB4'); if (d > 12) { R(g, 322 - d * 2.2, 40, Math.max(0, d * 2.2 - 14), 40, '#3E4A7C'); } g.restore();
      const gl = 88 + (t / 40) % 60; g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 60; i++) { R(g, gl + 60 - i, 14 + i, 5, 1, '#3A4574'); R(g, gl + 72 - i, 14 + i, 2, 1, '#3A4574'); } g.restore(); const wet = 0.5 + 0.5 * Math.sin(t / 500); if (wet > 0.6) { R(g, 150, 105, 6, 1, '#FFFFFF'); R(g, 184, 105, 6, 1, '#FFFFFF'); }
    },
    // 빙글 돌다 멈추는 500원 동전
    coin(g, k, S, t) {
      back(g, 'coin', q => { R(q, 0, 0, VW, 92, '#3E3450'); DITH(q, 0, 0, VW, 92, '#54466A', (x, y) => y / 160); wood(q, 'warm', 0, 92, VW, 133, 81); R(q, 0, 92, VW, 2, '#C08A62'); pool(q, 200, 110, 210, 130, '#F7C77E', 0.4); });
      const w = k >= 1 ? 1 : Math.abs(Math.cos(t * ((1 - k) * 0.016 + 0.004))), r = 42, rx = Math.max(4, r * w), cy = 88; shadow(g, 206, 134, Math.round(rx + 10), 6, 0.7); const c = pal('#C6CCD8', '#FFFFFF', '#8A94A8', '#2A2A40'); if (w < 0.9) blob(g, [['e', 204, cy, rx, r]], pal('#8A94A8', '#C6CCD8', '#5E687C', '#2A2A40'), 4); blob(g, [['e', 200, cy, rx, r]], c, 7);
      if (w > 0.25) for (let i = 0; i < 64; i++) { const a = i / 32 * Math.PI; R(g, 200 + Math.cos(a) * rx * 0.86, cy + Math.sin(a) * r * 0.86, 1, 1, '#8A94A8'); }
      if (w > 0.55) { const o = once('c500', 60, 30, q => { const s = cv(30, 15), sg = s.getContext('2d'); P.text(sg, '500', 2, 1, 1, '#4E586E', true); q.imageSmoothingEnabled = false; q.drawImage(s, 0, 0, 60, 30); }); const tw = 60 * w; g.imageSmoothingEnabled = false; g.drawImage(o, 0, 0, 60, 30, Math.round(200 - tw / 2 + 4 * w), cy - 14, Math.round(tw), 30); }
      const gx = 200 - rx * 0.5; LINE(g, gx, cy - 28, gx + rx * 0.3, cy - 34, '#FFFFFF', 2); if (k < 1) pinch(g, 256 - k * 22, 60 + k * 6, 'none', '#9FB8D8');
    },
    // 수첩 글자를 지우다 구멍이 나고(k<0.5), 물통 물이 번짐(k≥0.5)
    hole(g, k, S, t) {
      const ad = !!(S.ins && S.ins.adult), pg = ad ? '#F2EEE4' : '#F9E48E', ln = ad ? '#C8C2CC' : '#E0C462';
      back(g, 'hole' + ad, q => { wood(q, ad ? 'dark' : 'pale', 0, 0, VW, VH, 91); if (!ad) { R(q, 0, 112, VW, 113, '#FBF6EA'); R(q, 0, 112, VW, 2, '#D8CCB8'); ['#BFE0F2', '#FBE0A8', '#CFE4BE'].forEach((c, i) => { R(q, 20 + i * 130, 130, 100, 70, c); for (let j = 0; j < 4; j++) R(q, 30 + i * 130, 142 + j * 12, 60 - (j * 13) % 24, 3, mix(c, '#3A3150', 0.3)); }); } DITH(q, 112, 20, 162, 158, '#1E1420', 0.6); R(q, 106, 14, 160, 156, ad ? '#241E36' : '#C89A3A'); R(q, 112, 16, 152, 150, '#CDB878'); R(q, 112, 16, 150, 148, pg); for (let y = 36; y < 160; y += 18) R(q, 120, y, 136, 1, ln); for (let i = 0; i < 8; i++) { blob(q, [['e', 111, 26 + i * 18, 6, 3]], pal('#B8C0CC', '#F2F6FA', '#7A8496'), 2); } });
      const e = clamp(k * 2, 0, 1), w = clamp((k - 0.5) * 2, 0, 1); const fade = a => mix('#3A3150', pg, a); [['그랬더라면', 42, e * 0.8], ['취소 안 됨', 60, clamp(e * 1.4, 0, 0.8)], ['다시 고르고 싶다', 96, 0]].forEach(l => P.text(g, l[0], 128, l[1] - 2, 1, fade(l[2]), true)); if (e > 0) DITH(g, 122, 34, 86, 38, ad ? '#D8D0C8' : '#E8CC74', e * 0.5);
      if (e > 0.85) { blob(g, [['p', [150, 46, 158, 40, 170, 43, 181, 40, 186, 50, 180, 60, 184, 66, 170, 64, 160, 69, 154, 60, 147, 57]]], pal('#5A3830', '#3E2620', '#7A5040', '#FFFFFF'), 3); LINE(g, 186, 50, 198, 44, '#8A7A5A'); LINE(g, 150, 58, 140, 68, '#8A7A5A'); blob(g, [['p', [180, 60, 192, 64, 184, 70]]], pal(pg, '#FFFFFF', ln, '#A8904A'), 2); }
      if (w > 0) { const rr = 16 + ease(w) * 96; const wob = a => 1 + 0.12 * Math.sin(a * 5) + 0.07 * Math.sin(a * 9 + 1); g.save(); g.globalAlpha = 0.5; for (let y = 0; y < VH; y++) for (let x = 90; x < VW; x++) { const dx = (x - 296) / 1.25, dy = y - 132, d = Math.hypot(dx, dy) / wob(Math.atan2(dy, dx)); if (d < rr) R(g, x, y, 1, 1, d > rr - 3 ? '#4A78B8' : d > rr - 6 ? '#E8F6FC' : bay(x, y) < 0.3 ? '#8CBCE4' : '#9CC8EC'); } g.restore(); for (let i = 0; i < 5; i++) R(g, 250 + i * 22 - rr * 0.3, 128 + (i * 17) % 40, 8, 1, '#FFFFFF');
        blob(g, [['p', [290, 104, 344, 92, 350, 134, 296, 146]]], pal('#9CC4E4', '#E8F6FC', '#6890BC', '#2E4470'), 7); blob(g, [['e', 293, 125, 7, 21]], pal('#D8EEFA', '#FFFFFF', '#8AB0D4', '#2E4470'), 4); }
      if (k < 0.5) pinch(g, 158 + Math.round(Math.sin(t / 60) * 16), 58 + Math.round(Math.cos(t / 60) * 3), 'eraser', ad ? '#5E6E9A' : '#9FB8D8');
    },
    // 새벽까지 만든 수치 표 위로 번지는 커피
    coffee(g, k, S, t) {
      back(g, 'coffee', q => { wood(q, 'dark', 0, 0, VW, VH, 101); paper(q, 96, 12, 200, 176, '#F8F4EA'); R(q, 96, 12, 200, 18, '#56669A'); P.text(q, '03:40 최종 확인', 104, 15, 1, '#FFFFFF', true); for (let r = 0; r < 10; r++) { R(q, 100, 44 + r * 14, 192, 1, '#CFC8C4'); for (let c = 0; c < 4; c++) P.text(q, String((r * 7919 + c * 3571) % 900 + 100), 108 + c * 46, 33 + r * 14, 1, r % 4 === 3 ? '#C25B4E' : '#4A5690'); } });
      const rr = 6 + ease(k) * 92; g.save(); g.globalCompositeOperation = 'multiply'; for (let y = 20; y < VH; y++) for (let x = 90; x < VW; x++) { const dx = (x - 276) / 1.4, dy = y - 100, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy) / (1 + 0.13 * Math.sin(a * 5 + 1) + 0.07 * Math.sin(a * 11)); if (d < rr) R(g, x, y, 1, 1, d > rr - 3 ? '#8A5A3A' : bay(x, y) < 0.35 ? '#A87048' : '#B88058'); } g.restore(); if (k > 0.3) for (let i = 0; i < 4; i++) R(g, 216 + i * 24, 80 + (i * 23) % 50, 9, 1, '#E8C4A0');
      const tip = clamp(k / 0.15, 0, 1); if (tip < 1) { blob(g, [['p', [272, 50 + tip * 20, 312, 46 + tip * 26, 306, 98, 278, 98]]], pal('#FFF6E5', '#FFFFFF', '#CFC0B0'), 7); R(g, 278, 66 + tip * 14, 30, 12, '#C8743E'); } else { blob(g, [['p', [282, 82, 330, 74, 334, 108, 284, 118]]], pal('#FFF6E5', '#FFFFFF', '#CFC0B0'), 8); blob(g, [['p', [300, 80, 316, 77, 319, 110, 302, 114]]], pal('#C8743E', '#E89A60', '#98502A', '#98502A'), 5); blob(g, [['e', 284, 100, 8, 19]], pal('#5A3626', '#7E5036', '#3E2418'), 4); }
    },
    // 공유 폴더 알림 → 편집 중 잠금
    lockfile(g, k, S, t) {
      back(g, 'lockfile', q => { R(q, 0, 0, VW, VH, '#1E1A34'); blob(q, [['r', 96, 2, 208, 178]], pal('#2B2744', '#544E80', '#17142A', '#0B0A12'), 6); R(q, 106, 10, 188, 156, '#EDF0F6'); R(q, 106, 10, 188, 18, '#56669A'); P.text(q, '공유 폴더', 113, 13, 1, '#FFFFFF', true); [0, 1, 2].forEach(i => R(q, 262 + i * 10, 16, 5, 5, ['#8FD0A0', '#F7D07E', '#F0908A'][i])); R(q, 106, 28, 44, 138, '#D4DAE8'); for (let i = 0; i < 6; i++) { R(q, 112, 38 + i * 16, 7, 6, '#E8B54A'); R(q, 122, 40 + i * 16, 20, 2, '#8A94B0'); } R(q, 180, 180, 40, 14, '#26213E'); R(q, 150, 194, 100, 8, '#332D52'); DITH(q, 0, 0, VW, VH, '#6A8AD0', (x, y) => (x < 90 || x > 310) ? clamp(0.3 - Math.abs(x - 200) / 900, 0, 0.2) : 0); });
      blob(g, [['p', [160, 44, 190, 44, 200, 54, 200, 96, 160, 96]]], pal('#E8803E', '#FFB47A', '#B0542A', '#5E2A1C'), 5); blob(g, [['p', [190, 44, 200, 54, 190, 54]]], pal('#FFD0A0', '#FFE4C4', '#D89A60', '#5E2A1C'), 2); [62, 70, 78, 86].forEach((y, i) => R(g, 167, y, 24 - i * 4, 3, '#FFE4C4')); P.text(g, '재민 파트', 210, 48, 1, '#3A3150', true); P.text(g, '보류', 210, 66, 1, '#D8343A', true); R(g, 210, 84, 70, 2, '#C3CCDC'); for (let i = 0; i < 2; i++) { R(g, 160, 112 + i * 20, 12, 14, '#9AA8CC'); R(g, 180, 116 + i * 20, 70 - i * 16, 3, '#ABB4C8'); }
      if (S.ins && S.ins.lock) { DITH(g, 106, 28, 188, 138, '#140F1C', 0.6); const b = Math.round(Math.max(0, 1 - t / 160) * 8); blob(g, [['r', 142, 46 - b, 116, 92]], pal('#FFFBF0', '#FFFFFF', '#D8CEC0', '#2A2036'), 5); const st = pal('#A8B2C4', '#F2F8FC', '#6E7A90'); blob(g, [['c', 188, 84 - b, 5, 188, 70 - b, 5], ['c', 188, 70 - b, 5, 200, 61 - b, 5], ['c', 200, 61 - b, 5, 212, 70 - b, 5], ['c', 212, 70 - b, 5, 212, 84 - b, 5]], st, 3); blob(g, [['r', 178, 80 - b, 44, 30]], pal('#E8B54A', '#FFE9A8', '#A87A2C', '#4A3020'), 6); R(g, 197, 88 - b, 6, 6, '#3A2A24'); R(g, 199, 93 - b, 2, 8, '#3A2A24'); mid(g, '편집 중', 200, 118 - b, '#3A3150', true); }
    },
    // 모두가 보는 대형 화면의 빈 장표
    slide(g, k, S, t) {
      back(g, 'slide', q => { R(q, 0, 0, VW, VH, '#1E1A30'); DITH(q, 0, 0, VW, VH, '#8FA8E0', (x, y) => clamp(0.5 - Math.hypot((x - 200) / 260, (y - 80) / 160) * 0.5, 0, 0.35)); blob(q, [['r', 84, 6, 232, 138]], pal('#2B2744', '#544E80', '#17142A', '#0B0A12'), 5); R(q, 90, 12, 220, 126, '#FBFCFF'); R(q, 90, 12, 220, 18, '#56669A'); P.text(q, '5', 294, 15, 1, '#FFFFFF', true); R(q, 98, 18, 70, 5, '#C9D4F0'); for (let i = 0; i < 3; i++) { R(q, 98, 40 + i * 8, 60 - i * 14, 3, '#C3CCDC'); } R(q, 98, 118, 204, 1, '#C3CCDC'); [0, 1, 2, 3].forEach(i => { for (let y = 0; y < 26; y += 4) { R(q, 206 + i * 24, 40 + y, 1, 2, '#ABB4C8'); R(q, 220 + i * 24, 40 + y, 1, 2, '#ABB4C8'); } R(q, 206 + i * 24, 40, 15, 1, '#ABB4C8'); });
        [40, 100, 165, 232, 300, 362].forEach((x, i) => { const p = pal(['#2E2848', '#262040', '#332C50'][i % 3], '#5A5488', '#1A162C', '#0B0A12'); blob(q, [['c', x - 18, 218, 20, x + 18, 218, 20]], p, 6); blob(q, [['e', x, 178 + (i % 2) * 5, 17, 19]], p, 6); }); });
      const p = 0.5 + 0.5 * Math.sin(t / 260); R(g, 120, 74, 160, 34, p > 0.5 ? '#D8343A' : '#B82A34'); R(g, 123, 77, 154, 28, '#241E36'); mid(g, '자료 미취합', 200, 85, '#FFFFFF', true); if (Math.floor(t / 450) % 2) R(g, 240, 86, 1, 11, '#FFFFFF');
    },
  };
  // 화면 격자(W×H)에 맞춰 눈길 자리를 옮겨 그림. 대화창이 아래를 덮는 가로 화면은 조금 위로.
  D.INS.drawArt = function (g, S, W, H, kind, k, t) {
    const f = ART[kind]; if (!f) return false; const wide = W >= 280; const ox = Math.round(W / 2) - FX, oy = clamp(Math.round(H * (wide ? 0.49 : 0.52)) - FY, H - VH, 0);
    g.save(); g.translate(ox, oy); g.imageSmoothingEnabled = false; f(g, k, S, t); g.restore(); return true;
  };
})();
