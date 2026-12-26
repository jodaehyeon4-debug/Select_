/* 선택: 마음이 머무는 갈래 — 5장 갈래 끝 작은 무대(2026-12-26). 문항이 말하는 것을 그 갈래 끝에 실제로 세워 둔다.
 * P.SETS5[mode][문항][up|mid|down](R, h): R(x, y, w, h, 색) = 발밑 가운데가 (0,0), 위가 음수. 폭은 -26..26, 높이는 34칸 안. h = {t(초), who(그림, x, y, 뒤집기), glow(x, y, r, 색)} */
(function () {
  'use strict';
  const P = window.PX;
  const K = '#1B1A30', WD = '#5C4038', WM = '#7E5A48', WL = '#A87A58', IR = '#5A6078', IL = '#8D94AC', PA = '#E8DCC4', YE = '#F2C94C', LT = '#FBE3A6', RD = '#B8503E', BL = '#4F6FA6', BD = '#33497A', GR = '#5E8260', GD = '#3C5A4A', PK = '#D98E8E';
  const disc = (R, x, y, r, col, sq) => { for (let i = -r; i <= r; i++) { const q = Math.round(Math.sqrt(r * r - i * i)); R(x - q, y + Math.round(i * (sq || 1)), 2 * q + 1, 1, col); } };
  const sapling = (R, x, h) => { R(x, -h, 1, h, WM); R(x + 2, -h + 2, 1, h - 2, WL); R(x, -h + 4, 3, 1, PA); disc(R, x, -h - 2, 3, GD); disc(R, x - 1, -h - 3, 2, GR); R(x - 2, -h - 4, 2, 1, '#8FAA7E'); R(x - 3, -1, 7, 1, WD); };
  const bearCub = (R, x, y, f) => { const S = (a, b, w, h, c) => R(f ? x - a - w : x + a, y + b, w, h, c); S(-6, -8, 11, 6, K); S(-5, -7, 9, 5, '#4A3A44'); S(3, -11, 7, 7, K); S(4, -10, 5, 5, '#4A3A44'); S(3, -13, 2, 2, K); S(8, -13, 2, 2, K); S(8, -8, 2, 2, '#B89880'); S(6, -9, 1, 1, LT); S(-5, -2, 3, 2, K); S(1, -2, 3, 2, K); };
  const bear = (R, x, y) => { R(x - 13, y - 15, 22, 11, K); R(x - 12, y - 14, 20, 9, '#4A3A44'); R(x - 11, y - 14, 16, 2, '#6A5560'); R(x + 5, y - 19, 12, 11, K); R(x + 6, y - 18, 10, 9, '#4A3A44'); R(x + 5, y - 22, 4, 4, K); R(x + 13, y - 22, 4, 4, K); R(x + 13, y - 13, 5, 4, K); R(x + 13, y - 13, 4, 3, '#B89880'); R(x + 12, y - 16, 1, 1, LT); R(x + 5, y - 9, 5, 2, '#D8CDB6'); R(x - 12, y - 5, 5, 5, K); R(x - 5, y - 5, 4, 5, K); R(x + 3, y - 5, 5, 5, K); };
  const signPost = (R, x, h, cols) => { R(x, -h, 2, h, WD); R(x, -h, 1, h, WM); cols.forEach(([dy, d, c], i) => { const y = -h + dy, w = 13; R(x + (d > 0 ? 0 : -w + 2), y, w, 5, K); R(x + (d > 0 ? 1 : -w + 3), y + 1, w - 2, 3, c); R(x + (d > 0 ? w : -w + 1), y + 1, 1, 3, K); R(x + (d > 0 ? 3 : -w + 6), y + 2, 6, 1, i % 2 ? PA : K); }); };
  const cottage = (R, x, col, ramp) => { R(x - 13, -16, 26, 16, K); R(x - 12, -15, 24, 15, '#B79C86'); R(x - 12, -15, 24, 2, '#8E7466'); for (let i = 0; i < 8; i++) R(x - 16 + i, -17 - i, 32 - 2 * i, 1, i ? col : K); R(x - 4, -11, 7, 11, WD); R(x - 3, -10, 5, 10, WM); R(x + 1, -5, 1, 1, YE); R(x + 6, -11, 5, 5, K); R(x + 6, -11, 4, 4, LT); if (ramp) { for (let i = 0; i < 16; i++) R(x - 5 - i, -4 + Math.floor(i / 4), 1, 4 - Math.floor(i / 4), IL); R(x - 21, -9, 1, 9, IR); R(x - 6, -13, 1, 10, IR); for (let i = 0; i < 16; i++) R(x - 21 + i, -9 - Math.floor(i / 4), 1, 1, IL); } };
  const alley = (R, x, lit) => { R(x - 12, -22, 16, 22, K); R(x - 11, -21, 14, 21, '#6E5F78'); R(x - 8, -17, 4, 5, lit ? LT : BD); R(x - 2, -17, 4, 5, BD); R(x - 7, -9, 5, 9, WD); R(x + 6, -18, 14, 18, K); R(x + 7, -17, 12, 17, '#5B5570'); R(x + 10, -13, 4, 4, lit ? LT : BD); R(x + 7, -18, 12, 1, '#8D84A0'); };
  const cam = (R, x, h, blinkOn) => { R(x, -h, 2, h, IR); R(x, -h, 1, h, IL); R(x - 7, -h - 2, 9, 5, K); R(x - 6, -h - 1, 7, 3, IL); R(x - 8, -h - 1, 1, 3, '#20304A'); if (blinkOn) R(x + 1, -h - 1, 1, 1, '#E86A5A'); };
  const tower = (R, x, bell, t) => { R(x - 8, -30, 16, 30, K); R(x - 7, -29, 14, 29, '#8A7C92'); R(x - 7, -29, 3, 29, '#A396AA'); for (let y = -25; y < 0; y += 5) R(x - 7, y, 14, 1, '#75687E'); for (let i = 0; i < 6; i++) R(x - 10 + 2 * i, -31 - i, 20 - 4 * i, 1, i ? '#6B4A5A' : K); R(x - 3, -9, 6, 9, K); R(x - 2, -8, 4, 8, WM);
    if (bell) { const s = Math.round(Math.sin(t * 2.4) * 2); R(x - 5, -28, 10, 11, '#221E38'); R(x - 3 + s, -25, 6, 5, YE); R(x - 4 + s, -20, 8, 1, '#C9963E'); R(x - 1 + s, -27, 2, 2, '#C9963E'); R(x - 2 + s, -25, 1, 4, LT); R(x - s, -19, 1, 2, '#C9963E'); }
    else { disc(R, x, -21, 5, K); disc(R, x, -21, 4, PA); R(x, -24, 1, 3, K); R(x, -21, 3, 1, K); } };
  const bus = (R, x) => { R(x - 21, -19, 42, 16, K); R(x - 20, -18, 40, 14, '#3F6FA0'); R(x - 20, -18, 40, 2, '#79A2C8'); R(x - 20, -8, 40, 2, PA); for (let i = 0; i < 4; i++) { R(x - 17 + i * 8, -15, 6, 5, K); R(x - 17 + i * 8, -15, 6, 4, i === 1 ? '#FBE3A6' : '#C3D6E4'); } R(x + 15, -15, 5, 8, K); R(x + 16, -14, 4, 6, '#C3D6E4'); [[-12], [12]].forEach(([d]) => { disc(R, x + d, -3, 4, K); disc(R, x + d, -3, 2, IL); }); R(x + 19, -7, 2, 2, YE); R(x - 6, -22, 12, 3, K); R(x - 5, -21, 10, 2, '#8FD0C0'); R(x - 9, -13, 2, 3, '#E8C39E'); R(x - 9, -14, 2, 1, WD); };
  const festival = (R, h) => { R(-24, -30, 2, 30, WD); R(23, -30, 2, 30, WD); for (let i = 0; i <= 46; i++) { const y = -29 + Math.round(5 * Math.sin(i / 46 * Math.PI)); R(-23 + i, y, 1, 1, K); if (i % 9 === 4) { const c = [RD, YE, '#7FA67A', PK, BL][(i / 9) | 0]; R(-25 + i, y + 1, 4, 4, c); R(-25 + i, y + 1, 4, 1, LT); h.glow(-23 + i, y + 3, 5, LT); } } R(-15, -14, 24, 14, K); R(-14, -8, 22, 8, WM); R(-14, -8, 22, 1, WL); for (let i = 0; i < 6; i++) { R(-16 + i * 5, -17, 5, 5, i % 2 ? PA : RD); } R(-10, -11, 4, 3, YE); R(-3, -11, 4, 3, PK); R(4, -11, 3, 3, GR); };
  const merry = (R, h) => { const k = Math.floor(h.t * 2) % 4; R(-1, -28, 2, 28, WL); for (let i = 0; i < 6; i++) R(-3 - 3 * i, -28 + i, 6 + 6 * i, 1, i % 2 ? PA : RD); R(-19, -22, 38, 2, K); R(-19, -22, 38, 1, YE); R(-20, -3, 40, 3, K); R(-19, -3, 38, 2, RD); [-14, -5, 5, 14].forEach((x, i) => { const y = -8 - ((i + k) % 2) * 3; R(x, -20, 1, 17, YE); R(x - 4, y - 3, 7, 4, [PA, PK, '#C3D6E4', YE][i]); R(x + 2, y - 6, 3, 4, [PA, PK, '#C3D6E4', YE][i]); R(x - 3, y + 1, 1, 2, K); R(x + 1, y + 1, 1, 2, K); }); R(-1, -31, 1, 3, K); R(0, -31, 4, 2, YE); };
  const oranges = R => { [[-15, -2], [-10, -1], [9, -2], [14, -1], [19, -3]].forEach(([x, y]) => { disc(R, x, y, 2, '#B8622A'); disc(R, x, y - 0, 1, '#F2A65A'); R(x, y - 3, 1, 1, GR); }); R(15, -8, 9, 6, WD); R(16, -7, 7, 4, WL); R(16, -6, 7, 1, WD); };
  const later = (R) => { [-20, -9, 3, 15].forEach((x, i) => sapling(R, x, 13 + (i * 5) % 7)); R(-26, -7, 1, 7, WM); for (let i = 0; i < 50; i += 10) { R(-25 + i, -6, 1, 6, WM); } R(-25, -5, 50, 1, WL); };
  const play = R => { R(-20, -20, 2, 20, RD); R(-11, -20, 2, 20, RD); for (let y = -17; y < 0; y += 4) R(-20, y, 11, 1, IL); R(-21, -22, 13, 3, BD); for (let i = 0; i < 18; i++) { R(-9 + i, -19 + i, 3, 2, YE); R(-9 + i, -17 + i, 3, 1, '#A87A2C'); } R(11, -24, 2, 24, BL); R(24, -24, 2, 24, BL); R(10, -25, 17, 2, BD); R(15, -23, 1, 15, IL); R(20, -23, 1, 15, IL); R(14, -8, 8, 2, WL); };
  const cage = (R, x, open) => { R(x - 9, -13, 18, 13, K); R(x - 8, -12, 16, 11, '#3B3F58'); if (!open) rabbit(R, x, -2); for (let i = -7; i < 8; i += 3) R(x + i, -12, 1, 11, IL); R(x - 9, -14, 18, 2, IL); if (open) { R(x + 9, -13, 2, 13, IL); R(x + 9, -13, 7, 1, IL); R(x + 15, -13, 1, 12, IL); } };
  function rabbit(R, x, y) { R(x - 5, y - 6, 8, 6, PA); R(x - 6, y - 3, 1, 2, '#FFF6E5'); R(x + 1, y - 9, 5, 5, PA); R(x + 1, y - 14, 2, 5, PA); R(x + 4, y - 13, 2, 4, PA); R(x + 2, y - 13, 1, 3, PK); R(x + 4, y - 8, 1, 1, K); R(x - 4, y - 1, 7, 1, '#B8AE9C'); }
  const meadowFlowers = R => { [-22, -16, 16, 21].forEach((x, i) => { R(x, -4, 1, 4, GD); R(x - 1, -5, 3, 2, i % 2 ? PK : LT); }); };
  const road = R => { R(-26, -5, 52, 6, '#3A3E54'); R(-26, -5, 52, 1, '#6A7088'); for (let x = -24; x < 24; x += 9) R(x, -2, 5, 1, PA); };

  const hospital = R => { R(-4, -29, 27, 24, K); R(-3, -28, 25, 23, '#C9C4D2'); R(-3, -28, 25, 2, '#EDE8EE'); R(6, -26, 7, 7, PA); R(8, -25, 3, 5, RD); R(7, -24, 5, 3, RD); [[-1], [17]].forEach(([x]) => { [-24, -17, -11].forEach(y => R(x, y, 3, 3, x < 0 && y === -17 ? LT : '#5A6E94')); }); R(7, -13, 6, 8, BD); };
  const van = (R, x) => { R(x - 9, -13, 18, 9, K); R(x - 8, -12, 16, 7, PA); R(x + 3, -11, 4, 3, '#5A6E94'); R(x - 5, -10, 1, 3, RD); R(x - 6, -9, 3, 1, RD); R(x - 8, -6, 16, 1, RD); R(x + 1, -14, 3, 1, '#E86A5A'); [-5, 5].forEach(d => { disc(R, x + d, -3, 2, K); R(x + d, -3, 1, 1, IL); }); };
  const kids = {
    'c5-1': {
      up: R => { for (let i = 0; i < 4; i++) { const x = [-24, -17, 17, 23][i], h = [22, 28, 26, 20][i]; R(x, -h + 8, 2, h - 8, WD); disc(R, x + 1, -h + 6, 6, GD); disc(R, x, -h + 4, 4, GR); } bear(R, -3, 0); bearCub(R, 18, 0, true); },
      mid: R => { road(R); for (let x = -24; x <= 24; x++) { const y = -13 - Math.round(7 * Math.cos(x / 24 * Math.PI / 2)); R(x, y, 1, Math.max(3, -12 - y + 4), Math.abs(x) > 13 ? '#6E6478' : '#857A8E'); R(x, y - 1, 1, 3, GR); if (x % 5 === 0) R(x, y - 3, 1, 2, '#8FAA7E'); } R(-26, -12, 6, 13, '#6E6478'); R(20, -12, 6, 13, '#6E6478'); bearCub(R, -1, -21); },
      down: R => { road(R); hospital(R); van(R, -14); },
    },
    'c5-2': {
      up: R => cottage(R, 6, '#8E4A48', true),
      mid: R => { signPost(R, 0, 30, [[0, 1, YE], [7, -1, PK], [14, 1, '#8FB4D8'], [20, -1, '#8FAA7E']]); R(-4, -1, 10, 1, WD); },
      down: (R, h) => merry(R, h),
    },
    'c5-3': { up: later, down: play },
    'c5-4': { up: (R, h) => { tower(R, 9, false, h.t); h.who('v_pack', -12, 0); }, down: (R, h) => { oranges(R); h.sit('granny', 0, 0); } },
    'c5-5': { up: (R, h) => { for (let x = -24; x < 24; x += 8) R(x, -3, 5, 4, PA); h.who('v_basket', -15, 0); h.who('v_pack', -3, -1); h.who('v_cane', 9, 0); h.who('w1', 20, -1); }, down: R => { road(R); bus(R, 0); } },
    'c5-7': {
      up: (R, h) => { R(-20, -26, 3, 26, WD); R(4, -26, 3, 26, WD); R(-23, -28, 33, 3, WM); R(-23, -28, 33, 1, WL); R(-16, -24, 20, 5, K); R(-15, -23, 18, 3, WL); h.who('v_pack', 17, 0); },
      mid: (R, h) => { tower(R, -8, true, h.t); h.who('v_ball', 9, 0); h.who('v_pack', 19, 0); },
      down: (R, h) => festival(R, h),
    },
  };
  const adult = Object.assign({}, kids, {
    'c5-1': { up: R => { cage(R, -12, true); rabbit(R, 14, 0); meadowFlowers(R); }, down: (R, h) => { R(-24, -10, 48, 3, IL); R(-22, -7, 3, 7, IR); R(20, -7, 3, 7, IR); const S = (a, b, w, q, c) => R(a, b - 10, w, q, c); cage(S, -11, false); S(8, -9, 5, 2, IL); S(7, -7, 7, 7, IL); S(8, -4, 5, 3, '#6FB0A0'); S(17, -8, 3, 8, IL); S(17, -5, 3, 4, YE); } },
    'c5-2': { up: R => { alley(R, -4, true); R(20, -24, 1, 24, IR); R(17, -26, 6, 3, K); R(18, -24, 4, 1, LT); },
      mid: (R, h) => { R(-20, -24, 22, 14, K); R(-19, -23, 20, 12, PA); [[-17, -21, 12], [-17, -18, 15], [-17, -15, 9]].forEach(([x, y, w]) => R(x, y, w, 1, '#8D84A0')); R(-18, -10, 2, 10, WD); R(-2, -10, 2, 10, WD); R(8, -13, 14, 13, K); R(9, -12, 12, 11, BL); R(9, -12, 12, 2, '#79A2C8'); R(12, -13, 6, 1, K); R(13, -18, 5, 6, PA); R(14, -16, 3, 1, RD); },
      down: (R, h) => { const b = Math.floor(h.t * 1.5) % 2; alley(R, -2, false); cam(R, -20, 26, b); cam(R, 6, 28, !b); cam(R, 23, 24, b); } },
  });
  P.SETS5 = { kid: kids, adult };
  /** 갈래 끝 무대 그리기: (x, y) = 발밑 가운데(필드 캔버스) */
  P.drawSet5 = function (c, mode, id, sd, x, y, lit) {
    const T = P.SETS5[mode] || kids, f = T[id] && T[id][sd]; if (!f) return false;
    const R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    c.fillStyle = 'rgba(10,10,28,0.36)'; c.fillRect(x - 27, y - 1, 54, 3); c.fillRect(x - 23, y + 2, 46, 1);
    f(R, { t: P.reduced ? 0 : P.now / 1000, glow: (a, b, r, col) => { if (lit) P.glow(c, Math.round(x + a), Math.round(y + b), r, col, 0.25); },
      who: (n, a, b, flip) => P.person(c, P.sprOf(n, 0), x + a, y + b, a * 40 + 900, 0, flip),
      sit: (n, a, b) => { if (P.drawNoSitting) P.drawNoSitting(c, Math.round(x + a), Math.round(y + b) - 7, Math.round(y + b), n); } });
    return true;
  };
})();
