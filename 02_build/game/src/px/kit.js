/* 선택: 마음이 머무는 갈래 — 창 부품(UI 키트): 대화창·얼굴창·이름표·선택지 창·말풍선·나무 판·아이콘 (기획 4.2, 9절)
 * 화면 픽셀에 직접 찍는다. 창틀 한 칸 = u, 글자 한 칸 = t. */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL;

  // ───────── 기본 도형 ─────────
  const rect = (c, x, y, w, h, col) => { if (P.ink) col = P.INKR[col] || col; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  P.rect = rect;
  const rr = (c, x, y, w, h, col, k) => { rect(c, x + k, y, w - 2 * k, h, col); rect(c, x, y + k, w, h - 2 * k, col); };
  P.rr = rr;
  /** 창틀(9절): 남색 외곽 1 + 등불 주황 2 + 남색 1 + 자두 1 → 안쪽 남색. style 'dim' = 고르기 전 한 단 어둡게, 'cream' = 고른 칸 반전 */
  P.win = (c, x, y, w, h, style) => {
    if (P.ink) { P.sheet(c, x, y, w, h, style === 'cream' ? 'pick' : style === 'dim' ? 'dim' : 'slip'); return; }
    const u = P.u;
    const orange = style === 'dim' ? C.l0 : C.l2, fill = style === 'cream' ? C.cream : style === 'dim' ? C.n2 : C.navy;
    rr(c, x, y, w, h, C.n2, u);
    rr(c, x + u, y + u, w - 2 * u, h - 2 * u, orange, u);
    rect(c, x + 3 * u, y + 3 * u, w - 6 * u, h - 6 * u, C.n2);
    rect(c, x + 4 * u, y + 4 * u, w - 8 * u, h - 8 * u, style === 'cream' ? C.l3 : C.pl1);
    rect(c, x + 5 * u, y + 5 * u, w - 10 * u, h - 10 * u, fill);
    // 놋쇠 모서리 못
    const n = u; [[x + u, y + u], [x + w - 2 * u, y + u], [x + u, y + h - 2 * u], [x + w - 2 * u, y + h - 2 * u]].forEach(([a, b]) => rect(c, a, b, n, n, C.l4));
  };
  P.WB = 5; // 창틀 두께(u 단위)
  // ───────── 종이(2026-12-26): 대화창·선택 카드·도감·안내 판은 역에서 쓰는 종이와 승차권 ─────────
  // P.onPaper(fn) 안에서는 어두운 창에 맞춘 색(크림·등불색 글자, 남색 칸)이 먹색 글자·종이 칸 색으로 바뀌어 찍힘. 나무 판(P.board) 글자는 그림자(shadow)를 주므로 그대로.
  P.INKT = { [C.cream]: '#2E2637', [C.l4]: '#7A3420', [C.l3]: '#8C4526', [C.l2]: '#9A4A26', [C.l1]: '#8C4526', [C.pl3]: '#67586F', [C.pl2]: '#6E6076', [C.sk3]: '#453E56', [C.sk2]: '#3B5284', [C.p2]: '#7C3B52' };
  P.INKR = { [C.n2]: '#C9B080', [C.navy]: '#F3E6C6', [C.n3]: '#DCC79A', [C.n4]: '#A98C5E', [C.pl1]: '#C4AA78', [C.pl2]: '#A98C5E', [C.l4]: '#D27A34', [C.l3]: '#C0622F', [C.l2]: '#C0622F', [C.sk2]: '#5A6FA6' };
  P.onPaper = fn => function (c) { const k = P.ink; P.ink = true; try { return fn.apply(this, arguments); } finally { P.ink = k; } };
  P.offPaper = fn => { const k = P.ink; P.ink = false; try { return fn(); } finally { P.ink = k; } };
  const SHEET = { slip: '#EBDCB8', on: '#F5E9CB', dim: '#CBB68C', pick: '#FBE3A6' };
  const grain = {}; // 종이결: 옅은 섬유 올과 티
  function paperFill(col) {
    const u = P.u, key = col + u; if (grain[key]) return grain[key];
    const n = 96, cv = document.createElement('canvas'); cv.width = cv.height = n * u; const g = cv.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, n * u, n * u);
    let sd = 11; const r = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 70; i++) { const x = Math.floor(r() * n), y = Math.floor(r() * n), w = 2 + Math.floor(r() * 7); g.fillStyle = i % 3 ? 'rgba(120,84,44,0.07)' : 'rgba(255,250,232,0.35)'; g.fillRect(x * u, y * u, w * u, u); if (i % 9 === 0) { g.fillStyle = 'rgba(120,84,44,0.2)'; g.fillRect(x * u, y * u, u, u); } }
    return (grain[key] = g.createPattern(cv, 'repeat'));
  }
  const raw = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  P.raw = raw;
  /** 종이 한 장. kind: slip(대화·물음) · on · dim · pick */
  P.sheet = (c, x, y, w, h, kind) => {
    const u = P.u, col = SHEET[kind] || SHEET.slip; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    raw(c, x + 2 * u, y + 3 * u, w, h, 'rgba(12,10,26,0.42)'); // 바닥에 지는 그늘
    raw(c, x + u, y, w - 2 * u, h, '#7A5A3C'); raw(c, x, y + u, w, h - 2 * u, '#7A5A3C'); // 가장자리(귀퉁이 한 칸 닳음)
    c.save(); c.translate(x, y); c.fillStyle = paperFill(col); c.fillRect(u, u, w - 2 * u, h - 2 * u); c.restore();
    raw(c, x + u, y + u, w - 2 * u, u, 'rgba(255,252,238,0.7)'); raw(c, x + u, y + h - 3 * u, w - 2 * u, 2 * u, 'rgba(122,90,60,0.16)');
    for (let i = 0; i * 23 * u < w - 12 * u; i++) if ((i * 7) % 5 < 2) raw(c, x + (6 + i * 23) * u, y + h - u, 3 * u, u, 'rgba(12,10,26,0.4)'); // 아래 끝이 군데군데 해짐
  };
  const TK = { a: '#B8532A', b: '#6B5490', c: '#2B6673', z: '#8A6A44' }; // 갈래 색: 위·왼쪽 / 가운데 / 아래·오른쪽 / 표지 없음
  P.ticketCol = it => { const ch = String(it.tag || it.mark || '').trim().charAt(0); return ch === '▲' || ch === '◀' ? TK.a : ch === '●' ? TK.b : ch === '▼' || ch === '▶' ? TK.c : TK.z; };
  /** 승차권: 위쪽 색 띠(갈래 색) + 양옆 반달 홈 + 고르면 검표 구멍 */
  P.ticket = (c, x, y, w, h, kind, band) => {
    const u = P.u, col = SHEET[kind] || SHEET.slip, R = 3; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const my = Math.round(h * 0.5 / u) * u;
    const cut = yy => { const d = Math.abs(yy + u / 2 - my) / u; return d < R ? Math.round(Math.sqrt(R * R - d * d)) * u : 0; };
    c.save(); c.beginPath(); // 홈과 닳은 귀퉁이를 뺀 모양
    for (let yy = 0; yy < h; yy += u) { const a = Math.max(cut(yy), yy < u || yy >= h - u ? u : 0); c.rect(x + a, y + yy, w - 2 * a, Math.min(u, h - yy)); }
    const shape = () => c.clip();
    c.save(); c.translate(2 * u, 3 * u); c.fillStyle = 'rgba(12,10,26,0.42)'; c.fill(); c.restore();
    c.fillStyle = 'rgba(12,10,26,0.42)'; shape();
    c.translate(x, y); c.fillStyle = paperFill(col); c.fillRect(0, 0, w, h); c.translate(-x, -y);
    raw(c, x, y, w, 3 * u, band); raw(c, x, y + 3 * u, w, u, 'rgba(70,40,20,0.35)');
    raw(c, x, y + 3 * u, u, h, '#7A5A3C'); raw(c, x + w - u, y + 3 * u, u, h, '#7A5A3C'); raw(c, x, y + h - u, w, u, '#7A5A3C');
    for (let a = 0; a < 26; a++) { const an = a / 26 * Math.PI * 2; for (const ex of [x, x + w]) raw(c, ex + Math.round(Math.cos(an) * R) * u - u / 2, y + my + Math.round(Math.sin(an) * R) * u - u / 2, u, u, '#7A5A3C'); }
    if (kind === 'dim') raw(c, x, y, w, 3 * u, 'rgba(60,44,40,0.35)');
    if (kind === 'pick') { const hx = x + w - 13 * u, hy = y + h - 12 * u; for (let r = -3; r <= 3; r++) { const q = Math.round(Math.sqrt(11 - r * r)); raw(c, hx - q * u, hy + r * u, (2 * q + 1) * u, u, '#1E2540'); } }
    c.restore();
  };
  /** 나무 판(지명판·로고 판) */
  P.board = (c, x, y, w, h, k) => {
    if (P.ink) { P.offPaper(() => P.board(c, x, y, w, h, k)); return; }
    rr(c, x, y, w, h, C.n2, k);
    rr(c, x + k, y + k, w - 2 * k, h - 2 * k, C.w0, k);
    rect(c, x + 2 * k, y + 2 * k, w - 4 * k, h - 4 * k, C.w1);
    rect(c, x + 2 * k, y + 2 * k, w - 4 * k, k, C.l0);
    for (let yy = y + 5 * k; yy < y + h - 3 * k; yy += 5 * k) rect(c, x + 3 * k, yy, w - 6 * k, k, C.w0); // 나뭇결
    [[x + 3 * k, y + 3 * k], [x + w - 5 * k, y + 3 * k], [x + 3 * k, y + h - 5 * k], [x + w - 5 * k, y + h - 5 * k]].forEach(([a, b]) => { rect(c, a, b, 2 * k, 2 * k, C.l3); rect(c, a + k, b + k, k, k, C.l0); });
  };

  // ───────── 픽셀 아이콘(문자열 그림) ─────────
  const ICON = {
    up: ['...#...', '..###..', '.#####.', '...#...', '...#...', '...#...', '...#...'],
    upright: ['..#####', '....###', '...####', '..###.#', '.###...', '###....', '.#.....'],
    upleft: ['#####..', '###....', '####...', '#.###..', '...###.', '....###', '.....#.'],
    tri: ['#######', '.#####.', '..###..', '...#...'],
    cur: ['.##.', '#++#', '#++#', '#++#', '.##.', '.##.'],
    left: ['...#', '..##', '.###', '####', '.###', '..##', '...#'],
    right: ['#...', '##..', '###.', '####', '###.', '##..', '#...'],
    gear: ['..#.#..', '.#####.', '##+++##', '.#+.+#.', '##+++##', '.#####.', '..#.#..'],
    glass: ['#####', '#+++#', '.#+#.', '..#..', '.#.#.', '#+++#', '#####'],
    frame: ['#######', '#.....#', '#.###.#', '#.#+#.#', '#.###.#', '#.....#', '#######'],
    people: ['.#..#..#.', '###.#.###', '.#.###.#.', '#.#.#.#.#', '#.#.#.#.#'],
    stamp: ['.###.', '.###.', '..#..', '#####', '#####'],
    cloud: ['.##.##.', '#######', '#######', '.#####.', '...#...', '..#....'],
    ttor: ['..#..', '#####', '#+++#', '#+++#', '#####', '#...#'],
    bup: ['....###', '.....##', '....#.#', '...#...', '..#....', '##.....', '.......'],
    bmid: ['.......', '....#..', '.....#.', '#######', '.....#.', '....#..', '.......'],
    bdn: ['.......', '##.....', '..#....', '...#...', '....#.#', '.....##', '....###'],
  };
  /** 아이콘을 (x,y)에 k칸 크기로. '+'는 col2 */
  P.icon = (c, name, x, y, k, col, col2) => {
    const g = ICON[name]; if (!g) return;
    for (let r = 0; r < g.length; r++) for (let q = 0; q < g[r].length; q++) {
      const ch = g[r][q]; if (ch === '#') rect(c, x + q * k, y + r * k, k, k, col); else if (ch === '+') rect(c, x + q * k, y + r * k, k, k, col2 || col);
    }
  };
  P.iconW = n => ICON[n][0].length; P.iconH = n => ICON[n].length;
  P.addIcon = (n, rows) => { ICON[n] = rows; };

  // ───────── 대화창 ─────────
  // P.dlg = {pages:[{who, face, text}], i, shown, cps, resolve, ask}
  P.dlgBox = function (rows) { // 읽기용 대화창 자리(화면 픽셀). 가로: 화면 아래 / 세로: 장면 띠 바로 아래. rows: 글줄 수(가로 2, 세로 4 — 한 쪽에 담기는 글자 수가 비슷하게)
    const u = P.u, t = P.t, s = P.s, L = P.layout === 'L';
    rows = rows || (L ? 2 : 4);
    const m = 2 * s;
    const textH = 14 * t + rows * P.LINE * t; // 이름줄 + 본문
    const h = textH + 6 * u + 2 * P.WB * u;
    // 가로: 하늘 자리(위)에 — 선로·사람(안전 구역 0.40H~0.92H)을 가리지 않음. 오른쪽 위 귀퉁이는 등불 시계 자리로 비움
    const w = L ? P.W * s - 2 * m - 50 * s : P.W * s - 2 * m;
    const y = L ? P.oy + m : P.oy + P.SH * s + (rows === 1 ? m : 2 * m + 4 * u);
    return { x: P.ox + m, y, w, h, rows };
  };
  /** 대화창 위쪽 필드 y(장면 배치 기준) */
  P.sceneBottom = () => Math.floor((P.dlgBox().y - P.oy) / P.s);
  function sentences(p) { // ui.js splitKo와 같은 규칙(따옴표 안에서는 안 끊음)
    const out = []; let buf = ''; let inQ = false;
    for (let i = 0; i < p.length; i++) {
      const c = p[i]; buf += c;
      if (c === '"' || c === '“' || c === '”') { inQ = c === '“' ? true : c === '”' ? false : !inQ; if (!inQ && /[.?!…~]/.test(p[i - 1] || '') && (i + 1 >= p.length || /\s/.test(p[i + 1]))) { out.push(buf.trim()); buf = ''; } continue; }
      if (!inQ && /[.?!]/.test(c) && (i + 1 >= p.length || /\s/.test(p[i + 1]))) { out.push(buf.trim()); buf = ''; }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }
  P.sentences = sentences;
  /** 글을 대화창 쪽으로(화자 없는 해설·안내). 대본 글은 real.js R.pages 가 쪽을 만든다. */
  P.paginate = function (text, opt) {
    opt = opt || {};
    const paras = String(text || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
    const box = P.dlgBox(); const L = P.layout === 'L';
    const pages = [];
    paras.forEach((p, i) => {
      let who = opt.who || null;
      const maxW = textWidth(box, false);
      const ss = sentences(p); const per = opt.per || (opt.kid ? 2 : 99);
      let cur = [];
      const flush = () => { if (cur.length) { pages.push({ who, text: cur.join(' ') }); cur = []; } };
      ss.forEach(sn => {
        const cand = cur.concat([sn]).join(' ');
        if (cur.length && (cur.length >= per || P.wrap(cand, maxW).length > box.rows)) flush();
        // 한 문장이 창보다 길면 줄 단위로 나눔
        const ls = P.wrap(sn, maxW);
        if (!cur.length && ls.length > box.rows) { for (let k = 0; k < ls.length; k += box.rows) pages.push({ who, text: ls.slice(k, k + box.rows).join(' ') }); return; }
        cur.push(sn);
      });
      flush();
    });
    return pages.length ? pages : [{ who: opt.who || null, text: '' }];
  };
  // v5 얼굴창: 말하는 사람 얼굴(40×40, 한 칸 = u — 2배 밀도). 그림 키 face_<키>(Argon 얼굴이 오면 같은 이름으로 교체)
  P.FACE = 40;
  const SPK = [[/^(노진수|노 소장|소장)/, 'no'], [/^주인공/, 'me'], [/^(송재민|재민)/, 'jaemin'], [/^(한서윤|서윤)/, 'seoyun'], [/^(엄마|윤 팀장)/, 'mom'], [/^가게 주인/, 'owner'], [/^(권소은|소은)/, 'soeun'], [/^(오춘자|할머니|오 할머니)/, 'granny']];
  /** 대본 화자 → 인물 키(no·me·jaemin·seoyun·mom·owner·soeun) */
  P.spkKey = name => { const n = String(name || ''); const hit = SPK.find(([re]) => re.test(n)); return hit ? hit[1] : null; };
  /** 인물 키 → 얼굴 그림 이름. 게임 안 '주인공' = 기관사 얼굴, 어른판은 _adult 먼저 */
  P.faceName = key => {
    if (!key) return null; const game = !!(P.REAL && (P.REAL.frameOn || P.REAL.trans)) || (window.MDG_PX && /^(open|read|choose|scene|beat|station|rewind|move|arrive|transit|dex)$/.test(window.MDG_PX.state));
    let k = key === 'me' && game ? 'driver' : key; const adult = P.REAL && P.REAL.mode === 'adult';
    if (adult && P.F['face_' + k + '_adult']) return 'face_' + k + '_adult';
    return P.F['face_' + k] ? 'face_' + k : null;
  };
  P.SPKCOL = { no: '#F7C77E', me: '#C3CEDF', jaemin: '#F2A65A', seoyun: '#F5D6CF', mom: '#A9C79A', owner: '#FBE3A6', soeun: '#E9B8B3', granny: '#C3B0D6' }; // 이름표 색으로도 누가 말하는지 구분
  function textWidth(box, face) { // 글자 칸(1배) 기준 한 줄 너비
    const u = P.u, t = P.t; let w = box.w - 2 * P.WB * u - 12 * u; if (face) w -= (P.FACE + 6) * u; return Math.floor(w / t);
  }
  const logPage = pg => { if (P.logLine) P.logLine(pg.who ? pg.name || (P.nameOf ? P.nameOf(pg.who) : '') : '', pg.text); }; // 지난 대사(book.js)
  P.say = function (text, opt) {
    opt = opt || {};
    const pages = opt.pages || P.paginate(text, opt);
    return new Promise(res => { P.dlg = { pages, i: 0, shown: 0, t0: P.now, resolve: res, opt }; P.a11ySay(pages[0].text); logPage(pages[0]); P.onPage && P.onPage(pages[0]); });
  };
  const cps = () => (P.textCps || 24);
  P.dlgDone = () => { const d = P.dlg; return !d || d.shown >= [...d.pages[d.i].text].length; };
  P.dlgAdvance = function () {
    const d = P.dlg; if (!d) return false;
    const n = [...d.pages[d.i].text].length;
    if (d.shown < n) { d.shown = n; return true; }
    if (d.stay) return true; // 선택지와 함께 떠 있는 질문
    if (P.ttsBusy && P.ttsBusy()) return true; // 읽어 주는 중에는 넘기지 않음
    if (d.i < d.pages.length - 1) { P.sfx && P.sfx('page'); d.i++; d.shown = 0; logPage(d.pages[d.i]); P.a11ySay(d.pages[d.i].text); P.onPage && P.onPage(d.pages[d.i]); return true; }
    P.dlg = null; d.resolve(); return true;
  };
  P.updateKit = function () {
    const d = P.dlg; if (!d) return;
    const chars = [...d.pages[d.i].text]; if (d.shown >= chars.length) return;
    if (P.reduced || P.textCps === Infinity) { d.shown = chars.length; return; }
    const prev = chars[Math.floor(d.shown) - 1] || '';
    if (d.hold > 0) { d.hold -= 1000 / 60; return; }
    d.shown = Math.min(chars.length, d.shown + cps() / 60);
    const cur = chars[Math.floor(d.shown) - 1] || '';
    if (cur !== prev && /[.,?!]/.test(cur)) d.hold = 120;
  };
  const SPKINK = { no: '#8C4526', me: '#2F4C86', jaemin: '#A4501C', seoyun: '#96405A', mom: '#3F6638', owner: '#7A5A18', soeun: '#934650', granny: '#614682' }; // 종이 위 이름 색
  function drawDialog(c) {
    const d = P.dlg; if (!d) return;
    const pg = d.pages[d.i]; const L = P.layout === 'L'; const u = P.u, t = P.t;
    const box = P.dlgBox();
    const fkey = pg.spk ? P.spkKey(pg.spk) : null; const fname = P.faceName(fkey); const face = !!fname;
    const rows = pg.rows || P.wrap(pg.text, textWidth(box, face && L)).map(s => ({ s }));
    { // 종이 크기 = 그 쪽 글에 꼭 맞게(빈 종이가 풍경을 가리지 않게)
      const rw = Math.max(pg.who ? P.measure(pg.name || (P.nameOf ? P.nameOf(pg.who) : ''), true) : 0, ...rows.map(r => P.measure(r.s) + (r.pre ? 6 : 0))) * t;
      if (L) box.w = Math.min(box.w, Math.max(96 * P.s, rw + 2 * (P.WB + 6) * u + 8 * t + (face ? (P.FACE + 6) * u : 0)));
      box.h = Math.min(box.h, Math.max(rows.length * P.LINE * t + (pg.who ? 14 * t : 0) + 2 * (P.WB + 3) * u, face && L ? (P.FACE + 2 + 2 * P.WB) * u : 0)); }
    P.win(c, box.x, box.y, box.w, box.h);
    let tx = box.x + (P.WB + 6) * u, ty = box.y + (P.WB + 3) * u;
    P.speaking = fkey; // 필드에서 말하는 사람 1칸 튀기(side.js·real.js)
    if (face) { // 얼굴창: 한 칸 = u(2배 밀도), 살짝 밝은 판 위에. 글자가 나오는 동안 1칸 위로 튐
      const F = P.FACE, fr = P.F[fname]; const bob = !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0 ? u : 0;
      if (L) { // 대화창 안 왼쪽
        const fx = box.x + (P.WB + 3) * u, fy = box.y + Math.floor((box.h - F * u) / 2);
        P.rect(c, fx - u, fy - u, (F + 2) * u, (F + 2) * u, C.n2); P.rect(c, fx, fy, F * u, F * u, C.n3);
        c.save(); c.beginPath(); c.rect(fx, fy, F * u, F * u); c.clip();
        c.drawImage(P.img, fr[0], fr[1], fr[2], fr[3], fx + Math.floor((F - fr[2]) * u / 2), fy + (F - fr[3]) * u - bob, fr[2] * u, fr[3] * u); c.restore();
        tx += (F + 6) * u;
      } else { // 세로: 대화창 위 오른쪽에 겹친 작은 창
        const fw = F * u + 2 * P.WB * u, fh = F * u + 2 * P.WB * u;
        const fx = box.x + box.w - fw - 2 * u, fy = box.y - fh + 4 * u;
        P.win(c, fx, fy, fw, fh);
        c.save(); c.beginPath(); c.rect(fx + P.WB * u, fy + P.WB * u, F * u, F * u); c.clip();
        c.drawImage(P.img, fr[0], fr[1], fr[2], fr[3], fx + P.WB * u + Math.floor((F - fr[2]) * u / 2), fy + P.WB * u + (F - fr[3]) * u - bob, fr[2] * u, fr[3] * u); c.restore();
      }
    }
    if (pg.who) { P.text(c, pg.name || (P.nameOf ? P.nameOf(pg.who) : ''), tx, ty, t, (fkey && SPKINK[fkey]) || C.l3, true); ty += 14 * t; } // 해설(화자 없음)은 이름줄 없이 위부터
    P.dlgFaceOn = face;
    let left = Math.floor(d.shown);
    rows.forEach((r, i) => { // 대본 쪽: 줄마다 다른 화자 이름(등불색)·해설(옅은 색)
      const arr = [...r.s]; const n = Math.max(0, Math.min(arr.length, left)); left -= arr.length + 1;
      if (!n) return; const yy = ty + i * P.LINE * t; let xx = tx;
      const pre = Math.min(n, r.pre || 0); if (pre) xx += P.text(c, arr.slice(0, pre).join(''), xx, yy, t, C.l3, true);
      P.text(c, arr.slice(pre, n).join(''), xx, yy, t, r.col === 'narr' ? C.sk3 : r.col === 'inner' ? C.p2 : C.cream); // 해설 = 옅은 하늘색, 속마음 = 옅은 분홍
    });
    P.dlgRowsMax = Math.max(P.dlgRowsMax || 0, rows.length - box.rows); // 시험: 2줄(세로 4줄) 넘침
    if (P.dlgDone() && !d.stay && !(P.ttsBusy && P.ttsBusy()) && (P.reduced || Math.floor(P.now / 500) % 2 === 0)) { // 선택지와 함께 떠 있는 질문에는 '다음 쪽' 세모 없음
      const k = Math.max(1, Math.round(t * 0.75)); P.icon(c, 'tri', box.x + box.w - (P.WB + 6) * u - 7 * k, box.y + box.h - (P.WB + 4) * u - 4 * k, k, C.l3);
    }
  }

  // ───────── 선택지 창 ─────────
  // P.menu = {items:[{label, sub, icon, disabled}], sel, layout:'sides'|'list'|'center', ask, resolve, dim}
  P.choose = function (items, opt) {
    opt = opt || {};
    return new Promise(res => { P.menu = Object.assign({ items, sel: opt.sel != null ? opt.sel : 0, resolve: res, t0: P.now }, opt); P.a11yChoices(items); P.a11yFocus(P.menu.sel); });
  };
  P.menuPick = function (i) {
    const m = P.menu; if (!m || m.locked) return;
    if (m.items[i] && m.items[i].disabled) return;
    m.sel = i; m.locked = true; m.picked = i; P.sfx && P.sfx('confirm');
    setTimeout(() => { if (P.menu === m) P.menu = null; P.a11yChoices([]); m.resolve(i); }, P.reduced ? 120 : 280); // 고른 칸(크림 반전)이 눈에 들어올 만큼 머무름
  };
  // ───────── 두 번 눌러 정하기(engine_notes 15절) ─────────
  // 터치·마우스: 첫 누름 = 고르기(강조 + 꼬리표), 같은 항목을 한 번 더 = 정하기. 다른 항목을 누르면 강조만 옮김.
  // 손가락 튐 막기: 터치·펜은 첫 누름 뒤 TAP_BOUNCE ms 안의 둘째 누름을 버림(마우스 더블 클릭은 빨라도 받음).
  P.TAP_BOUNCE = 120;
  P.ptrKind = () => (P.lastPointer === 'touch' || P.lastPointer === 'pen') ? 'touch' : 'mouse';
  /** st = {sel, armed, armT, armBy} 를 가진 상태(메뉴·연출 선택지). arm(i) = 강조만, go(i) = 정하기 */
  P.tap2 = function (st, i, arm, go) {
    const now = performance.now(), by = P.ptrKind();
    if (st.armed === i && st.sel === i) { if (by === 'touch' && now - st.armT < P.TAP_BOUNCE) return; st.armed = -1; go(i); return; }
    st.armed = i; st.armT = now; st.armBy = by; st.touchHint = P.now; arm(i);
  };
  /** 지금 강조된 항목 옆에 띄울 꼬리표 글(없으면 '') — 터치/마우스는 '한 번 더', 키보드는 Enter 안내 */
  P.againText = st => { const A = P.againHints || {}; if (st.armed >= 0 && st.armed === st.sel) return st.armBy === 'touch' ? (A.touch || '한 번 더 누르면 정해요') : (A.mouse || '한 번 더 클릭하면 정해요'); if (st.keyMoved && P.lastInput === 'key' && st.sel >= 0 && (st.layout === 'cards' || st.dir)) return A.key || 'Enter 키로 정해요'; return ''; };
  /** 주황 꼬리표(기존 카드 꼬리표와 같은 모양): 칸 (rx,ry,rw,rh)의 오른쪽 아래 테두리에 걸침 */
  P.tagAgain = function (c, txt, rx, ry, rw, rh, tk, pos) { // pos: 'border'(기본, 아래 테두리에 걸침) · 'inside'(칸 안 오른쪽 가운데 — 한 줄 목록) · 'below'(칸 바로 아래)
    if (!txt) return; if (P.ink) { P.offPaper(() => P.tagAgain(c, txt, rx, ry, rw, rh, tk, pos)); return; } const u = P.u, s = P.s; tk = tk || Math.max(2, P.t - 1);
    const hw = P.measure(txt, true) * tk + 8 * u, hh = 12 * tk + 4 * u; const hx = Math.max(P.ox + u, rx + rw - hw - 4 * u);
    const hy0 = pos === 'inside' ? ry + Math.floor((rh - hh) / 2) : pos === 'below' ? ry + rh + u : ry + rh - Math.floor(hh / 2); const hy = Math.min(hy0, (pos === 'below' && P.Hd ? P.Hd : P.oy + P.H * s) - hh - u); // 연출 장면(below)은 화면 전체, 본 게임은 게임 틀 안
    P.rr(c, hx, hy, hw, hh, C.n2, u); P.rect(c, hx + u, hy + u, hw - 2 * u, hh - 2 * u, C.l2); P.text(c, txt, hx + 4 * u, hy + 2 * u, tk, C.n2, true);
  };
  P.menuRects = function () {
    const m = P.menu; if (!m) return [];
    const u = P.u, t = P.t, s = P.s, W = P.W * s, mg = 2 * s;
    const lh = P.LINE * t; const pad = (P.WB + 5) * u;
    const L = P.layout === 'L';
    if (m.layout === 'sides') {
      const n = m.items.length; const gap = 2 * s; const w = Math.floor((W - 2 * mg - gap * (n - 1)) / n);
      const maxW = Math.floor((w - 2 * pad - 12 * u) / t);
      const rows = Math.max(...m.items.map(it => P.wrap(it.label, maxW).length + (it.sub ? 1 : 0)), 1);
      const h = Math.max(rows * lh + 2 * pad, 28 * s);
      const y = P.oy + P.H * s - mg - h;
      return m.items.map((it, i) => ({ x: P.ox + mg + i * (w + gap), y, w, h, maxW }));
    }
    if (m.layout === 'cards') return cardRects(m);
    if (m.layout === 'tracks') { // 선로 선택지: 가로 = 화면 오른쪽, 각 칸이 그 선로 높이에 / 세로 = 장면 아래에 위→아래 순서로
      const n = m.items.length; const askB = P.askBox(m);
      if (L) { // 가로: 묻는 줄 바로 위 한 띠에 나란히(사람·선로를 가리지 않게). 칸 순서 = 위→아래 선로를 왼→오른쪽, 화살표로 표시
        const gap = 3 * s; const ww = Math.floor((P.W * s - 2 * mg - gap * (n - 1)) / n); const maxW = Math.floor((ww - 2 * pad - 12 * u) / t);
        const rows = Math.max(1, ...m.items.map(it => P.wrap(it.label, maxW).length)); const h = rows * lh + 2 * pad - 4 * u;
        return m.items.map((it, i) => ({ x: P.ox + mg + i * (ww + gap), y: askB.y - h - s, w: ww, h, maxW }));
      }
      if (false) {
        const ww = Math.round(P.clamp(P.W * 0.37, 110, 150)) * s; const x = P.ox + P.W * s - ww - 2 * s;
        const maxW = Math.floor((ww - 2 * pad - 12 * u) / t);
        const rs = m.items.map(it => { const rows = P.wrap(it.label, maxW).length; const h = Math.max(rows * lh + 2 * pad, 22 * s); return { x, w: ww, h, maxW, cy: P.oy + (P.BY + it.ay) * s }; });
        rs.forEach(r => { r.y = Math.round(r.cy - r.h / 2); });
        const top = P.oy + 40 * s, bot = askB.y - s; // HUD 아래 ~ 묻는 줄 위
        for (let k = 0; k < 3; k++) {
          for (let i = 1; i < n; i++) { const a = rs[i - 1], b = rs[i]; const ov = a.y + a.h + 2 * s - b.y; if (ov > 0) { a.y -= Math.ceil(ov / 2); b.y += Math.ceil(ov / 2); } }
          if (rs[0].y < top) { const d = top - rs[0].y; rs.forEach(r => { r.y += d; }); }
          const last = rs[n - 1]; if (last.y + last.h > bot) { const d = last.y + last.h - bot; rs.forEach(r => { r.y -= d; }); }
        }
        return rs;
      }
      const ww = P.W * s - 2 * mg; const maxW = Math.floor((ww - 2 * pad - 12 * u) / t); let y = askB.y + askB.h + s;
      return m.items.map(it => { const rows = P.wrap(it.label, maxW).length; const h = Math.max(rows * lh + 2 * pad, 24 * s); const r = { x: P.ox + mg, y, w: ww, h, maxW }; y += h + s; return r; });
    }
    // 목록(가로: 대화창 위 오른쪽 / 세로: 대화창 아래)
    const maxLab = Math.max(...m.items.map(it => P.measure(it.label) + (it.sub ? P.measure('  ' + it.sub) : 0)));
    const w = Math.min(W - 2 * mg, maxLab * t + 2 * pad + 12 * u);
    const ih = Math.max(lh + 4 * u, 28 * s * 0.5 + 0) ; const rowH = Math.max(ih, 18 * s);
    const h = rowH * m.items.length + 2 * P.WB * u + 4 * u;
    const box = P.dlgBox();
    const x = m.layout === 'center' ? P.ox + Math.floor((W - w) / 2) : P.ox + W - mg - w;
    let y = m.layout === 'center' ? (m.bottom ? P.oy + P.H * s - mg - h : m.y != null ? m.y : P.oy + Math.floor((P.H * s - h) / 2)) : (!L ? box.y + box.h + s : box.y + box.h + s); // bottom: 화면 아래 끝에 붙임(타이틀 — 승강장 사람을 가리지 않게)
    if (m.layout !== 'center' && !L && y + h > P.oy + P.H * s - mg) y = Math.max(P.oy + mg, box.y - h - s); // 세로: 아래가 모자라면 대화창 위로
    return m.items.map((it, i) => ({ x, y, w, h, rowH, row: i, iy: y + P.WB * u + 2 * u + i * rowH }));
  };
  /** 줄 수는 그대로 두고 줄 길이를 고르게 감싸기(카드 제목·결과 줄·물음: 끝줄에 낱말 하나만 남지 않게). 글은 그대로, 줄바꿈 자리만 */
  const balCache = new Map();
  P.wrapBal = (str, max, bold) => {
    const key = (bold ? 'B' : 'R') + max + '|' + str; const hit = balCache.get(key); if (hit) return hit;
    const base = P.wrap(str, max, bold); let best = base;
    if (base.length > 1 && String(str).indexOf('\n') < 0) {
      let lo = Math.min(max, Math.max(...String(str).split(/\s+/).map(w => P.measure(w, bold)))), hi = max;
      while (lo < hi) { const mid = (lo + hi) >> 1; const r = P.wrap(str, mid, bold); if (r.length <= base.length) { best = r; hi = mid; } else lo = mid + 1; }
    }
    if (balCache.size > 600) balCache.clear(); balCache.set(key, best); return best;
  };
  /** 카드 결과 줄: 대본 줄바꿈을 살리되(한 줄 = 한 결과), 문장 가운데서 끊은 대본 줄이 칸보다 길어 다시 꺾이면 그 문장을 이어서 감쌈('…깬 / 아이가 / 더…' 같은 세 토막 방지). 글은 그대로 */
  function descWrap(lines, max) {
    const one = lines.every(l => P.measure(l) <= max); if (one) return lines.slice();
    const groups = []; lines.forEach(l => { const g = groups[groups.length - 1]; if (g && !/[.?!…"”']$/.test(g[g.length - 1].trim())) g.push(l); else groups.push([l]); });
    return [].concat(...groups.map(g => P.wrap(g.join(' '), max)));
  }
  // ───────── 고르기 카드(기획 v4 4.3) ─────────
  // zone 'sky' = 선로 장면: 하늘 자리(0.04H~0.36H)에 나란히 / 'center' = 정적 장면: 가운데 크게(0.18H~0.80H, 4장은 2×2)
  // 세로 화면: 장면 아래에 위→아래로 쌓음(▲ 카드가 위)
  function cardText(it, w) { // 결과 줄: 대본 카드(descLines)는 줄마다 감싸 모두 보여 줌(자르지 않음)
    const u = P.u, t = P.t, t2 = it.small ? Math.max(2, t - 2) : Math.max(2, t - 1), pad = (P.WB + (it.dense ? 1 : it.tight ? 2 : 4)) * u; const iw = w - 2 * pad; // small: 큰 화면에서 세 장 카드가 넘칠 때 한 단 더 작게(최소 2배)
    const desc = it.descLines ? descWrap(it.descLines, Math.floor(iw / t2)) : it.desc ? P.wrap(it.desc, Math.floor(iw / t2)).slice(0, 2) : [];
    const tt = it.titleSmall ? (it.titleKeep ? Math.max(2, t - 1) : t2) : t; // 긴 제목(대합실 '누가·무엇을 하려다·무슨 일')은 한 단 작은 굵은 글자로 2~3줄
    const ln = it.dense ? P.LINE - 1 : P.LINE; // dense: 낮은 화면에서 하늘 자리를 넘을 때만 줄 간격을 한 칸 좁힘
    // 갈래 표지: 자리가 넉넉하면 제목 위 한 줄('▲ 위 갈래'), 모자라면 표지 글자(▲●▼)만 제목 앞에 — 표지를 아예 빼지 않는다(카드 ↔ 선로 짝)
    const tag = it.tag || ''; const mark = !tag && it.mark ? it.mark + ' ' : '';
    return { tag, mark, title: P.wrap(mark + it.label, Math.floor(iw / tt), true), tt, desc, t2, pad, ln, gap: desc.length ? 2 * u : 0 };
  }
  P.cardText = cardText; P.cardH = (it, w) => cardH(it, w);
  function cardH(it, w) { const ct = cardText(it, w); const lh = ct.ln * ct.tt, lh2 = ct.ln * ct.t2; return 2 * ct.pad + (ct.tag ? lh2 : 0) + ct.title.length * lh + ct.gap + ct.desc.length * lh2 + (it.dense ? 0 : 2 * P.u); }
  /** 표지 줄을 접어 제목 앞 글자로(▲ 위 갈래 → ▲ 제목) */
  function foldTag(it) { if (it.tag) { it.mark = it.mark || it.tag.trim().charAt(0); it.tag = ''; } }
  /** 가운데 카드(대합실·이유 카드)의 물음 띠 자리(가로) */
  function askBand(m) {
    const u = P.u, t = P.t, s = P.s; const b = { x: P.ox + 2 * s, y: P.oy + Math.round(P.H * (m.askUp ? 0.02 : 0.06)) * s, w: P.W * s - 4 * s - 50 * s };
    b.lines = m.ask ? P.wrapBal(m.ask, Math.floor((b.w - 2 * (P.WB + 6) * u) / t)).slice(0, 2) : []; b.h = b.lines.length * P.LINE * t + 2 * (P.WB + 3) * u; return b;
  }
  function cardRects(m) {
    const s = P.s, W = P.W * s, mg = 2 * s, n = m.items.length, L = P.layout === 'L';
    if (!L) { // 세로: 물음 줄 아래로 쌓기
      m.shiftUp = 0; let ab = m.ask ? P.askBox(m) : null; let y = ab ? ab.y + ab.h + s : P.oy + P.SH * s + mg; const w = W - 2 * mg;
      const bottom = P.oy + P.H * s - mg; const tot = () => m.items.reduce((a, it) => a + cardH(it, w) + s, -s);
      m.items.forEach(it => { if (it.tag && it.tag.trim().length === 1) foldTag(it); });
      if (y + tot() > bottom) m.items.forEach(it => { it.tight = true; }); // 화면 아래로 넘치면 안쪽 여백 → 갈래 표지 줄 접기(제목 앞 ▲●▼, 빼지 않음) → 제목 글자 순서로 줄임
      if (y + tot() > bottom && m.items.some(it => it.tag)) m.items.forEach(foldTag);
      if (y + tot() > bottom) m.items.forEach(it => { it.titleSmall = true; });
      const y0p = y, maxUp = Math.round(P.SH * (n === 3 ? 0.34 : 0.16)) * s; // 12/01: 대합실 세 장은 장면보다 카드가 먼저(이유 카드처럼 34%까지) // 그래도 넘치면 물음·카드를 장면 띠 아래쪽(풀밭)으로 조금 올림(최대 장면 띠의 16%) — 카드가 화면 밖으로 잘리지 않게
      if (y0p + tot() > bottom && n < 4) {
        if (y0p + tot() - bottom > maxUp && P.t >= 4) m.items.forEach(it => { it.small = true; }); // 올려도 모자랄 때만, 휴대전화(글자 4배 이상)에서 결과 줄을 한 단 작게
        if (y0p + tot() - bottom > maxUp) m.items.forEach(it => { it.dense = true; });
        m.shiftUp = Math.max(0, Math.min(y0p + tot() - bottom, maxUp)); y = y0p - m.shiftUp; }
      if (y + tot() > bottom && n >= 4) { // 그래도 넘치면(이유 카드 4~6장) 두 줄 격자
        const w2 = Math.floor((w - s) / 2); let rowsH; const grid = () => { rowsH = []; for (let i = 0; i < n; i += 2) rowsH.push(Math.max(cardH(m.items[i], w2), m.items[i + 1] ? cardH(m.items[i + 1], w2) : 0)); return rowsH.reduce((a, b) => a + b + s, -s); };
        let gh = grid(); if (y + gh > bottom && P.t >= 4) { m.items.forEach(it => { it.small = true; }); gh = grid(); } // 여섯 장(어른 이유 카드)이 휴대전화에서 넘치면 한 단 작게
        if (y + gh > bottom) { m.shiftUp = Math.min(y + gh - bottom, Math.round(P.SH * 0.34) * s); y -= m.shiftUp; } // 이유를 고를 땐 장면보다 카드가 먼저 — 장면 띠 위로 올림
        P.cardOverflow = Math.max(P.cardOverflow || 0, y + gh - bottom); let yy = y;
        return m.items.map((it, i) => { const r = { x: P.ox + mg + (i % 2) * (w2 + s), y: yy, w: w2, h: rowsH[i >> 1] }; if (i % 2 === 1 || i === n - 1) yy += rowsH[i >> 1] + s; return r; });
      }
      P.cardOverflow = Math.max(P.cardOverflow || 0, y + tot() - bottom);
      return m.items.map(it => { const h = cardH(it, w); const r = { x: P.ox + mg, y, w, h }; y += h + s; return r; });
    }
    if (m.zone === 'center') {
      const cols = n === 4 ? 2 : n >= 5 ? 3 : n; const rows = Math.ceil(n / cols); // 이유 카드 6장(어른) = 3×2
      let ab = m.ask ? askBand(m) : null; // 물음 띠(한두 줄) 바로 아래부터 — 두 줄 물음과 카드가 겹치지 않게
      let top = ab ? Math.max(P.oy + Math.round(P.H * 0.18) * s, ab.y + ab.h + 2 * s) : P.oy + Math.round(P.H * 0.12) * s, bot = P.oy + Math.round(P.H * (m.bot || 0.80)) * s;
      let gap = Math.round(P.W * 0.03) * s; let w = Math.floor((W - 2 * Math.round(P.W * 0.03) * s - gap * (cols - 1)) / cols);
      if (m.items.some(it => !it.titleSmall && cardText(it, w).title.length > 2)) m.items.forEach(it => { it.titleSmall = true; }); // 긴 제목: 3줄 넘으면 작은 굵은 글자
      let h0 = Math.max(...m.items.map(it => cardH(it, w)));
      if (top + h0 * rows + gap * (rows - 1) > bot) { m.items.forEach(it => { it.tight = true; }); gap = Math.round(P.W * 0.015) * s; h0 = Math.max(...m.items.map(it => cardH(it, w))); } // 사람 머리에 닿으면 여백·간격을 줄임
      let wide = false; if (top + h0 * rows + gap * (rows - 1) > bot) { wide = true; w = Math.floor((W - 2 * Math.round(P.W * 0.012) * s - gap * (cols - 1)) / cols); h0 = Math.max(...m.items.map(it => cardH(it, w))); } // v5: 그래도 넘치면 양옆 여백을 줄여 카드를 넓힘
      if (top + h0 * rows + gap * (rows - 1) > bot && P.t >= 4) { m.items.forEach(it => { it.small = true; }); h0 = Math.max(...m.items.map(it => cardH(it, w))); } // 큰 화면(글자 4배 이상)에서 그래도 사람 머리를 덮으면 글자를 한 단 작게
      if (top + h0 * rows + gap * (rows - 1) > bot) { m.items.forEach(it => { it.dense = true; }); h0 = Math.max(...m.items.map(it => cardH(it, w))); } // 낮은 화면(글자 3배)에서 벤치 사람 머리를 덮으면: 줄 간격·안쪽 여백을 한 칸씩 좁힘
      if (ab && !m.askUp && top + h0 * rows + gap * (rows - 1) > bot) { m.askUp = true; ab = askBand(m); top = Math.max(P.oy + Math.round(P.H * 0.14) * s, ab.y + ab.h + 2 * s); } // 그래도 넘치면 물음 띠를 화면 위 끝으로 올림
      const h = Math.max(h0, Math.min(Math.floor((bot - top - gap * (rows - 1)) / rows), Math.round(P.H * 0.22) * s)); // 글이 넘치면 아래로 늘림
      P.cardOverflow = Math.max(P.cardOverflow || 0, top + h * rows + gap * (rows - 1) - bot); // 시험: 사람 머리 위 선을 넘는 칸 수
      const x0 = P.ox + Math.floor((W - (w * cols + gap * (cols - 1))) / 2); const y0 = top + Math.max(0, Math.floor((bot - top - (h * rows + gap * (rows - 1))) / 2));
      return m.items.map((it, i) => ({ x: x0 + (i % cols) * (w + gap), y: y0 + Math.floor(i / cols) * (h + gap), w, h }));
    }
    let top = P.oy + Math.round(P.H * 0.04) * s, hz = Math.round(P.H * 0.32) * s;
    const fitW = res => { const avail = W - 2 * mg - res * s; return Math.floor((avail - Math.round(P.W * (n >= 3 ? 0.02 : 0.03)) * s * (n - 1)) / n); }; // res: 오른쪽 위 시계 자리(필드 칸)
    let res = 50, gap = Math.round(P.W * (n >= 3 ? 0.02 : 0.03)) * s, w = fitW(res);
    const H = () => Math.max(...m.items.map(it => cardH(it, w)));
    let h = H();
    m.items.forEach(it => { if (it.tag && it.tag.trim().length === 1) foldTag(it); }); // 표지 글자만 있는 줄(육교 ▲/▼)은 처음부터 제목 앞에
    if (h > hz && m.items.some(it => it.tag)) { m.items.forEach(foldTag); h = H(); } // 넘치면 갈래 표지 줄을 접어 제목 앞 글자(▲●▼)로 — 빼지 않음
    if (h > hz) { m.items.forEach(it => { it.tight = true; }); h = H(); } // 그래도 넘치면 안쪽 여백을 줄임
    if (h > hz) { m.items.forEach(it => { it.titleSmall = true; }); h = H(); } // v5: 그래도 넘치면(2장 세 장 카드) 제목을 한 단 작은 굵은 글자로
    if (h > hz) { res = 0; w = fitW(res); h = H(); } // 마지막: 카드가 화면 폭을 다 씀 — 시계(별)는 왼쪽 아래 지명판 옆 한 줄로 옮김
    if (h > hz) { m.items.forEach(it => { it.dense = true; }); h = H(); } // 그래도 넘치면(낮은 16:9 화면의 세 장 카드): 줄 간격·안쪽 여백을 한 칸씩 좁힘 — 글자 크기는 그대로
    if (h > hz && h <= hz + 2 * s) { const d = Math.ceil((h - hz) / s) * s; top -= d; hz += d; } // 한두 칸 모자라면 카드 줄을 그만큼 위로(하늘 자리 아래 끝 0.36H 는 그대로)
    if (h > hz && P.t >= 4 && !m.items[0].small) { m.items.forEach(it => { it.small = true; it.titleKeep = true; it.dense = false; }); h = H(); if (h > hz) { m.items.forEach(it => { it.dense = true; }); h = H(); } } // 큰 화면(글자 4배 이상)만: 결과 줄을 한 단 더 작게(제목은 그대로 두어 위계를 지킴)
    if (h > hz && m.items.some(it => it.titleKeep)) { m.items.forEach(it => { it.titleKeep = false; }); h = H(); } // 그래도 넘치면 제목도 결과 줄 크기로
    P.clockTight = res < 50;
    P.cardOverflow = Math.max(P.cardOverflow || 0, h - hz); // 시험: 하늘 자리(0.04H~0.36H)를 넘는 칸 수
    return m.items.map((it, i) => ({ x: P.ox + mg + i * (w + gap), y: top, w, h }));
  }
  P.cardPick = function (i) { // 모든 선택지 칸의 터치·마우스: 첫 누름 = 고르기, 같은 칸 한 번 더 = 정하기(P.tap2). 단추 하나뿐인 '다음'만 한 번(confirm2 면 그것도 두 번)
    const m = P.menu; if (!m || m.locked) return;
    if (m.items[i] && m.items[i].disabled) return;
    if (m.items.length === 1 && !m.confirm2) { P.menuPick(i); return; }
    if (m.armed == null) m.armed = -1;
    P.tap2(m, i, j => { m.sel = j; m.keyMoved = false; P.a11yFocus(j); P.sfx && P.sfx('cursor'); }, j => P.menuPick(j));
  };
  function drawCards(c, m, rs) {
    const u = P.u, t = P.t, s = P.s, lh = P.LINE * t;
    if (m.veil && P.layout === 'L') { c.save(); c.globalAlpha = 0.6; P.rect(c, P.ox, P.oy, P.W * s, P.H * s, C.lb); c.restore(); } // 무대 위에 뜨는 가운데 카드(이유 카드): 뒤 장면을 어둡게 눌러 카드 사이로 사람·광차가 끼어 보이지 않게
    if (m.ask && (P.layout !== 'L' || m.zone === 'center')) { // 물음 띠
      const b = P.layout === 'L' ? askBand(m) : P.askBox(m);
      const lines = b.lines && b.lines.length ? b.lines : P.wrapBal(m.ask, Math.floor((b.w - 2 * (P.WB + 6) * u) / t)).slice(0, 2); const h = lines.length * lh + 2 * (P.WB + 3) * u;
      P.win(c, b.x, b.y, b.w, h); lines.forEach((ln, j) => P.text(c, ln, b.x + (P.WB + 6) * u, b.y + (P.WB + 3) * u + j * lh + Math.floor((lh - 12 * t) / 2), t, C.cream));
    } else if (m.ask && P.hudBox) { // 가로 하늘 카드: 묻는 말은 아래 띠(지명판과 노선도 점 사이)의 얇은 판에 — 사람·선로(0.40H~0.92H)를 가리지 않음
      const hb = P.hudBox, t2 = Math.max(2, t - 1);
      const x0 = hb.right + (P.clockTight ? 54 * s : 3 * s), x1 = hb.dotsX - 3 * s; const room = x1 - x0 - 14 * u;
      if (room > 60 * t2) {
        const one = P.measure(m.ask) * t <= room; const tk = one ? t : t2, lhk = P.LINE * tk; // 한 줄에 들면 본문 크기, 길면 한 단 작게 두 줄까지
        const lines = one ? [m.ask] : P.wrapBal(m.ask, Math.floor(room / tk)).slice(0, 2); const tw = Math.max(...lines.map(ln => P.measure(ln))) * tk;
        const w = tw + 14 * u, h = Math.max(hb.h, lines.length * lhk + 4 * u), y = hb.y + hb.h - h;
        P.rr(c, x0, y, w, h, C.n2, u); P.rect(c, x0 + u, y + u, w - 2 * u, h - 2 * u, C.navy); P.rect(c, x0 + u, y + u, 2 * u, h - 2 * u, C.l2);
        const ty0 = y + Math.floor((h - lines.length * lhk) / 2);
        lines.forEach((ln, j) => P.text(c, ln, x0 + 8 * u, ty0 + j * lhk + Math.floor((lhk - 12 * tk) / 2), tk, C.cream));
      }
    }
    rs.forEach((r, i) => {
      const it = m.items[i]; const on = i === m.sel && m.picked == null; const picked = m.picked === i; const dimmed = (m.picked != null && !picked) || (m.sel >= 0 && !on && m.picked == null);
      const y = r.y - (on ? 2 * s : 0);
      // 카드 → 그 갈래 무리까지 등불색 점선(가로 하늘 배치)
      if (on && P.layout === 'L' && m.zone !== 'center' && it.gx != null) {
        const tx = P.fx(it.gx - P.SV.cam), ty = P.fy(P.BY + it.gy); const sx = r.x + Math.floor(r.w / 2), sy = y + r.h;
        const n = Math.max(1, Math.floor(Math.hypot(tx - sx, ty - sy) / (4 * u)));
        for (let k = 1; k < n; k++) { const qx = Math.round(sx + (tx - sx) * k / n), qy = Math.round(sy + (ty - sy) * k / n); P.rect(c, qx - u, qy - u, u * 2, u * 2, C.l3); }
      }
      const band = P.ticketCol(it); P.ticket(c, r.x, y, r.w, r.h, picked ? 'pick' : dimmed ? 'dim' : on ? 'on' : 'slip', band);
      const ct = cardText(it, r.w); const lh2 = ct.ln * ct.t2; let ty = y + ct.pad; const x = r.x + ct.pad;
      const col = dimmed ? '#4C4250' : C.cream, colT = band;
      if (ct.tag) { P.text(c, ct.tag, x, ty, ct.t2, colT, true); ty += lh2; }
      ct.title.forEach((ln, j) => { // 제목(첫 줄 앞의 갈래 표지 글자는 표지 색으로)
        let xx = x; const colTi = dimmed ? '#3E3446' : '#231C2E';
        if (j === 0 && ct.mark && ln.indexOf(ct.mark) === 0) { xx += P.text(c, ct.mark, xx, ty, ct.tt, colT, true); ln = ln.slice(ct.mark.length); }
        P.text(c, ln, xx, ty, ct.tt, colTi, true); ty += ct.ln * ct.tt; });
      ty += ct.gap;
      ct.desc.forEach(ln => { P.text(c, ln, x, ty, ct.t2, col); ty += lh2; });
      if (on) P.tagAgain(c, P.againText(m), r.x, y, r.w, r.h, ct.t2); // 안내 꼬리표('한 번 더 누르면 정해요' 등): 카드 아래 테두리에 걸침 — 결과 줄 글자를 덮지 않음
      P.hit(r.x, r.y - 2 * s, r.w, r.h + 2 * s, () => P.cardPick(i), 'choice' + i);
    });
    // 조작 안내 꼬리표: 아무 카드도 안 고른 채 Enter(키보드)·빈 곳(터치/마우스)을 눌렀을 때만 3초 — 카드 줄 바로 아래 가운데
    if (m.hint && m.sel < 0 && m.picked == null && P.now - m.hint.t0 < 3000 && P.cardHints) {
      const txt = P.cardHints[m.hint.kind] || '', t2 = Math.max(2, t - 1); const hw = P.measure(txt, true) * t2 + 10 * u, hh = 12 * t2 + 6 * u;
      const bot = Math.max(...rs.map(r => r.y + r.h)); const hx = P.ox + Math.floor((P.W * s - hw) / 2), hy = Math.min(bot + 2 * u, P.oy + P.H * s - hh - 2 * u);
      P.rr(c, hx, hy, hw, hh, C.n2, u); P.rect(c, hx + u, hy + u, hw - 2 * u, hh - 2 * u, C.l2); P.text(c, txt, hx + 5 * u, hy + 3 * u, t2, C.n2, true);
    }
  }
  /** 선택지와 함께 뜨는 묻는 줄(한 줄 창): 가로 = 화면 맨 아래 / 세로 = 장면 바로 아래 */
  P.askBox = function (m) {
    const u = P.u, t = P.t, s = P.s, L = P.layout === 'L'; const lh = P.LINE * t; const mg = 2 * s;
    const w = P.W * s - 2 * mg; const lines = m && m.ask ? Math.min(2, P.wrap(m.ask, Math.floor((w - 2 * (P.WB + 6) * u) / t)).length) : 1;
    const h = lines * lh + 2 * (P.WB + 3) * u;
    return { x: P.ox + mg, y: L ? P.oy + P.H * s - mg - h : P.oy + P.SH * s + mg - ((m && m.shiftUp) || 0), w, h, lines };
  };
  P.addIcon && 0;
  function drawMenu(c) {
    const m = P.menu; if (!m) return;
    const u = P.u, t = P.t, lh = P.LINE * t;
    const rs = P.menuRects();
    if (!rs.length) return;
    if (m.ask && m.layout === 'sides') { // 묻는 줄(대화창 축소)
      const box = P.dlgBox(1); const h = lh + 2 * (P.WB + 3) * u; const y = rs[0].y - h - 2 * P.s;
      P.win(c, box.x, y, box.w, h); P.text(c, m.ask, box.x + (P.WB + 6) * u, y + (P.WB + 3) * u, t, C.cream);
    }
    if (m.layout === 'cards') { drawCards(c, m, rs); return; }
    if (m.layout === 'tracks') {
      if (m.ask) { const b = P.askBox(m); P.win(c, b.x, b.y, b.w, b.h); P.wrap(m.ask, Math.floor((b.w - 2 * (P.WB + 6) * u) / t)).slice(0, 2).forEach((ln, j) => P.text(c, ln, b.x + (P.WB + 6) * u, b.y + (P.WB + 3) * u + j * lh + Math.floor((lh - 12 * t) / 2), t, C.cream)); }
      rs.forEach((r, i) => {
        const it = m.items[i]; const on = i === m.sel; const picked = m.picked === i; const dimmed = m.picked != null && !picked;
        if (P.layout === 'L' && it.ay != null && !dimmed) { // 칸 → 그 선로 높이까지 점선 화살표
          const ty = P.oy + (P.BY + it.ay + 14) * P.s, cx = r.x + Math.floor(r.w / 2), col2 = on ? C.l4 : C.l1;
          for (let yy = ty + 3 * u; yy < r.y - u; yy += 4 * u) P.rect(c, cx - u, yy, 2 * u, 2 * u, col2);
          if (r.y - ty > 8 * u) { P.rect(c, cx - 3 * u, ty + 2 * u, 6 * u, u, col2); P.rect(c, cx - 2 * u, ty + u, 4 * u, u, col2); P.rect(c, cx - u, ty, 2 * u, u, col2); }
        }
        P.win(c, r.x, r.y, r.w, r.h, picked ? 'cream' : dimmed ? 'dim' : null);
        const col = picked ? C.navy : dimmed ? C.pl3 : C.cream; const k = Math.max(1, Math.round(t * 0.75));
        let x = r.x + (P.WB + 4) * u; const yMid = r.y + Math.floor(r.h / 2);
        if (on && m.picked == null) { const wig = (P.reduced ? 0 : Math.floor(P.now / 300) % 2) ? u : 0; P.icon(c, 'cur', x + wig, yMid - 3 * k, k, C.l2, C.l4); }
        x += 6 * k;
        if (it.icon) { P.icon(c, it.icon, x, yMid - Math.floor(P.iconH(it.icon) * k / 2), k, picked ? C.navy : on ? C.l4 : C.l3); x += (P.iconW(it.icon) + 2) * k; }
        const lines = P.wrap(it.label, Math.floor((r.x + r.w - (P.WB + 4) * u - x) / t));
        const y0 = yMid - Math.floor(lines.length * lh / 2);
        lines.forEach((ln, j) => P.text(c, ln, x, y0 + j * lh + Math.floor((lh - 12 * t) / 2), t, col));
        P.hit(r.x, r.y, r.w, r.h, () => P.cardPick(i), 'choice' + i);
        if (on && m.picked == null) P.tagAgain(c, P.againText(m), r.x, r.y, r.w, r.h);
      });
      return;
    }
    if (m.layout === 'sides') {
      rs.forEach((r, i) => {
        const it = m.items[i]; const on = i === m.sel; const picked = m.picked === i;
        P.win(c, r.x, r.y, r.w, r.h, picked ? 'cream' : (m.picked != null && !picked) ? 'dim' : null);
        const col = picked ? C.navy : (m.picked != null && !picked) ? C.pl3 : C.cream;
        const k = Math.max(1, Math.round(t * 0.75));
        let x = r.x + (P.WB + 4) * u; const yMid = r.y + Math.floor(r.h / 2);
        if (on && m.picked == null) { const wig = Math.floor(P.now / 300) % 2 ? u : 0; P.icon(c, 'cur', x + wig, yMid - 3 * k, k, C.l2, C.l4); }
        x += 7 * k;
        const lines = P.wrap(it.label, r.maxW - 10);
        const iconK = Math.max(k, t); const totalH = (lines.length + (it.sub ? 1 : 0)) * lh;
        let y = yMid - Math.floor(totalH / 2);
        if (it.icon) { const iw = P.iconW(it.icon) * iconK; const ix = i === 0 && rs.length > 1 ? x : r.x + r.w - (P.WB + 6) * u - iw; P.icon(c, it.icon, ix, yMid - Math.floor(7 * iconK / 2), iconK, picked ? C.navy : C.l3); if (ix === x) x += iw + 4 * u; }
        lines.forEach((ln, j) => P.text(c, ln, x, y + j * lh + Math.floor((lh - 12 * t) / 2), t, col));
        if (it.sub) P.text(c, it.sub, x, y + lines.length * lh + Math.floor((lh - 12 * t) / 2), t, picked ? C.pl1 : C.pl3);
        P.hit(r.x, r.y, r.w, r.h, () => P.cardPick(i), 'choice' + i);
        if (on && m.picked == null) P.tagAgain(c, P.againText(m), r.x, r.y, r.w, r.h);
      });
      return;
    }
    const r0 = rs[0]; P.win(c, r0.x, r0.y, r0.w, r0.h); let tagRow = null;
    rs.forEach((r, i) => {
      const it = m.items[i]; const on = i === m.sel; const picked = m.picked === i;
      if (picked || on) P.raw(c, r.x + P.WB * u, r.iy, r.w - 2 * P.WB * u, r.rowH, picked ? '#E9B35A' : 'rgba(192,98,47,0.2)');
      const k = Math.max(1, Math.round(t * 0.75)); const ty = r.iy + Math.floor((r.rowH - 12 * t) / 2);
      if (on && !picked) { const wig = Math.floor(P.now / 300) % 2 ? u : 0; P.icon(c, 'cur', r.x + (P.WB + 3) * u + wig, ty + 2 * t, k, C.l2, C.l4); }
      const col = picked ? C.navy : it.disabled ? C.pl3 : C.cream;
      const x = r.x + (P.WB + 4) * u + 7 * k;
      const w = P.text(c, it.label, x, ty, t, col);
      if (it.sub) P.text(c, '  ' + it.sub, x + w, ty, t, picked ? C.pl1 : C.pl3);
      P.hit(r.x, r.iy, r.w, r.rowH, () => P.cardPick(i), 'choice' + i);
      if (on && !picked) tagRow = [r.x, r.iy, r.w, r.rowH];
    });
    if (tagRow) P.tagAgain(c, P.againText(m), tagRow[0], tagRow[1], tagRow[2], tagRow[3], null, 'inside'); // 목록: 줄마다 그린 뒤 맨 위에(다음 줄 바탕이 꼬리표를 덮지 않게)
  }

  // ───────── 말풍선(효과음) ─────────
  P.bubbles = [];
  P.bubble = (word, fx, fy, ms, wx) => { const b = { word, fx, fy, wx, t0: P.now, ms: ms || 900 }; P.bubbles.push(b); setTimeout(() => { P.bubbles = P.bubbles.filter(x => x !== b); }, P.reduced ? 600 : b.ms); };
  function drawBubbles(c) {
    const u = P.u, t = P.t;
    P.bubbles.forEach(b => {
      const w = P.measure(b.word, true) * t + 10 * u, h = 12 * t + 8 * u;
      const fx = b.wx != null ? b.wx - P.SV.cam : b.fx; const x = Math.round(P.fx(fx) - w / 2), y = Math.round(P.fy(b.fy) - h);
      rr(c, x, y, w, h, C.n2, 2 * u); rr(c, x + u, y + u, w - 2 * u, h - 2 * u, C.cream, 2 * u);
      rect(c, x + Math.floor(w / 2) - u, y + h - u, 3 * u, 2 * u, C.n2); rect(c, x + Math.floor(w / 2), y + h - u, u, u, C.cream);
      P.text(c, b.word, x + 5 * u, y + 4 * u, t, C.pl1, true);
    });
  }

  const paperDlg = P.onPaper(drawDialog), paperMenu = P.onPaper(drawMenu);
  P.drawKit = function (c) {
    drawBubbles(c);
    paperDlg(c);
    paperMenu(c);
    if (P.drawTop) P.drawTop(c);
    if (P.focusId) { // 키보드 커서(도감 등): 맞는 칸 둘레에 깜빡이는 등불색 테두리
      const h = P.hits.find(x => x.id === P.focusId);
      if (h) { const u = P.u, on = P.reduced || Math.floor(P.now / 400) % 2 === 0; const col = on ? '#D27A34' : '#8C4526';
        rect(c, h.x - 2 * u, h.y - 2 * u, h.w + 4 * u, u, col); rect(c, h.x - 2 * u, h.y + h.h + u, h.w + 4 * u, u, col);
        rect(c, h.x - 2 * u, h.y - 2 * u, u, h.h + 4 * u, col); rect(c, h.x + h.w + u, h.y - 2 * u, u, h.h + 4 * u, col); }
    }
  };

  // ───────── 접근성 층(화면 밖) ─────────
  const live = document.getElementById('srLive'), srBtns = document.getElementById('srBtns');
  P.a11ySay = txt => { if (live) live.textContent = txt; };
  P.a11yChoices = items => P.a11yButtons(items.map((it, i) => ({ label: it.label + (it.sub ? ' ' + it.sub : ''), fn: () => P.menuPick(i) })));
  P.a11yButtons = list => {
    if (!srBtns) return; srBtns.innerHTML = '';
    list.forEach(it => { const b = document.createElement('button'); b.textContent = it.label; b.tabIndex = -1; b.onclick = it.fn; srBtns.appendChild(b); });
  };
  /** 화면의 커서와 숨은 버튼의 순서를 맞춤(화면 읽기 프로그램이 같은 항목을 읽게) */
  P.a11yFocus = i => { if (!srBtns) return; Array.from(srBtns.children).forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false')); };
})();
