/* cut.6 「되감긴 시계, 다시 걷는 아침」 (바이블 14.6 · 약 26초 · 5장 종점 → real.end.1) — 어린이·어른 한 파일(ctx.mode)
 * 대본: script/neon/ch5_kid_v2.md · ch5_adult_v2.md [cut.6] — 노진수(목소리) 1줄(글자 그대로).
 * cut.5 눈길과 대칭: 빛이 위에서 아래로 쏟아짐(cut.5 는 먹색이 아래·옆에서 조여 옴) / 그림자 손이 아래로 물러남(cut.5 는 위로 감겨 오름) /
 *   목도리가 잔잔히 내려앉음 / 멈췄던 발걸음이 앞으로 가볍게 / 카메라는 모니터 밖으로 줌아웃(cut.1 의 역순) / 눈이 멎음(cut.5 는 2배로 거세짐).
 * 샷: 1 회중시계 클로즈업 — 바늘이 거꾸로 한 바퀴 휙 → 체험: 길게 눌러 태엽 앞으로 한 칸 → 딸깍
 *     2 눈길 해빙 — 새벽 연보라·금빛이 위에서 아래로, 눈이 멎고 녹음, 그림자 손이 아래로 풀려 짧은 아침 그림자
 *     3 수첩 다시 줍기 → 앞으로 한 발 → 기기 테두리 → 모니터 밖 줌아웃(아침 방)
 *     4 위에서 본 전지(회의 출력물) — 세 사람의 손이 딱딱한 칸 선을 지우개로 함께 지움 → 페이드
 * D.TOP: 위에서 본 책상(전지·출력물) 공용 연출 — 엔딩 장면(end_kid.js · end_adult.js)도 씀. */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const FLOOR = 150;
  const lerp = (a, b, k) => a + (b - a) * k;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  // ═════════ D.TOP — 위에서 본 책상: 칸 선(지우기·긋기) · 손(지우개·연필) · 손글씨 ═════════
  // 손 시트: prop_tophand_u(아래에서 뻗음, 끝 = (10,1)) / _d(위에서 뻗음, 끝 = (9,32)). 칸 = 사람×3 + (0·1 지우개 문지르기, 2 연필)
  // 사람: 0 주인공 · 1 재민 · 2 서윤 · 3 어른 주인공 · 4 어른 재민 · 5 어른 서윤
  const TOP = D.TOP = {
    stage(adult, extra) {
      return Object.assign({ w: 400, floor: 150, ambient: 'room', bgColor: adult ? '#727A8C' : '#A86E4A', vignette: 0.12, camX: 32,
        layers: [{ img: adult ? 'bg_paper_top_a' : 'bg_paper_top', par: 1 }], lights: [{ x: 250, y: 40, r: 80, a: 0.22, k: 0.5, col: '#FFF6E5' }],
        beams: [{ x0: 230, x1: 330, x0b: 150, x1b: 260, y0: 0, y1: 192, a: 0.14, dust: 14 }] }, extra || {});
    },
    st(S) { return S.tv || (S.tv = { lines: [], hands: {}, texts: [], crumbs: [] }); },
    line(S, id, x0, y0, x1, y1, o) { const L = Object.assign({ id, x0, y0, x1, y1, e: 0, g: 1, col: '#5E5A70' }, o || {}); TOP.st(S).lines.push(L); return L; },
    hand(S, id, who, from, x, y) { TOP.st(S).hands[id] = { who, from, x, y, kind: 0, show: true }; return TOP.st(S).hands[id]; },
    text(S, s, x, y, col) { const t = { s, x, y, n: 0, col: col || '#3A3150' }; TOP.st(S).texts.push(t); return t; },
    get(S, id) { return TOP.st(S).lines.find(l => l.id === id); },
    pt(L, k) { return { x: lerp(L.x0, L.x1, k), y: lerp(L.y0, L.y1, k) }; },
    // 지우기 한 칸: 손이 선을 따라가며 문지름(가루가 떨어짐)
    rub(S, L, h, k) {
      L.e = Math.max(L.e, k); const p = TOP.pt(L, L.e); h.x = p.x; h.y = p.y; h.kind = Math.floor(k * 14) % 2; h.show = true;
      if (Math.random() < 0.25) TOP.st(S).crumbs.push({ x: p.x + (Math.random() * 6 - 3), y: p.y + (Math.random() * 4 - 2), vx: Math.random() - 0.5, vy: Math.random() * 0.6, life: 40 + Math.random() * 30, c: Math.random() < 0.5 ? '#F5D6CF' : '#FFF6E5' });
    },
    erase(S, api, lineId, handId, ms) { const L = TOP.get(S, lineId), h = TOP.st(S).hands[handId]; let last = -1; return api.tween(ms, k => { TOP.rub(S, L, h, k); const q = Math.floor(k * 4); if (q !== last) { last = q; api.sfx('erase'); } }); },
    draw(S, api, lineId, handId, ms) { const L = TOP.get(S, lineId), h = TOP.st(S).hands[handId]; L.g = 0; L.e = 0; h.kind = 2; h.show = true; api.sfx('pencil'); return api.tween(ms, k => { L.g = k; const p = TOP.pt(L, k); h.x = p.x; h.y = p.y; }); },
    write(S, api, t, handId, ms) { const h = TOP.st(S).hands[handId]; const n = [...t.s].length; h.kind = 2; h.show = true; api.sfx('pencil'); return api.tween(ms, k => { TOP.writeK(S, t, h, k); }); },
    writeK(S, t, h, k) { const ch = [...t.s]; const n = Math.round(ch.length * k); if (n > t.n) t.n = n; if (h) { h.kind = 2; h.show = true; const w = api0().hk.measure(ch.slice(0, t.n).join('')); h.x = t.x + w; h.y = t.y + 11; } },
    slide(S, api, handId, toShow, ms) { // 손이 화면 밖에서 들어오고 나감
      const h = TOP.st(S).hands[handId]; const off = h.from === 'u' ? 60 : -60; const y0 = h.y; h.show = true;
      return api.tween(ms || 400, k => { h.dy = Math.round((toShow ? 1 - k : k) * off * (toShow ? (1 - k) : 1)); }).then(() => { if (!toShow) { h.show = false; h.dy = 0; } h.y = y0; });
    },
    fx(c, S, H) {
      const tv = S.tv; if (!tv) return;
      tv.lines.forEach(L => { // 연필 선: 지운 만큼(e) 빼고, 그은 만큼(g)만
        const len = Math.max(1, Math.hypot(L.x1 - L.x0, L.y1 - L.y0)); const n = Math.ceil(len);
        for (let i = 0; i <= n; i++) { const k = i / n; if (k < L.e || k > L.g) continue; const p = TOP.pt(L, k); const X = S.wx(p.x), Y = S.wy(p.y);
          c.fillStyle = L.col; c.fillRect(X, Y, 1, 1); if (L.thick && bay(X, Y) < 0.5) c.fillRect(X + (L.x0 === L.x1 ? 1 : 0), Y + (L.y0 === L.y1 ? 1 : 0), 1, 1); }
        if (L.e > 0 && L.e < 1) { const p = TOP.pt(L, L.e); c.fillStyle = '#B4AEB4'; c.fillRect(S.wx(p.x) - 1, S.wy(p.y), 1, 1); } // 지운 자리 끝 얼룩
      });
      tv.texts.forEach(t => { if (t.n > 0) H.text(c, [...t.s].slice(0, t.n).join(''), S.wx(t.x), S.wy(t.y), t.col); });
      tv.crumbs = tv.crumbs.filter(p => { p.x += p.vx * 0.4; p.y += p.vy * 0.4; p.vx *= 0.92; p.vy *= 0.92; p.life--; c.fillStyle = p.c; c.fillRect(S.wx(p.x), S.wy(p.y), 1, 1); return p.life > 0; });
      if (tv.nb) tv.nb(c, S, H);
      Object.values(tv.hands).forEach(h => { if (!h.show) return; const sh = h.from === 'u' ? 'prop_tophand_u' : 'prop_tophand_d'; const k = h.who * 3 + h.kind;
        const bob = Math.round(Math.sin(H.P.now / 500 + h.who) * 0.6);
        const sl = SLV[h.who], v = H.view(); const X = S.wx(h.x) + (h.kind === 1 ? 1 : 0); // 검수 v3: 소매를 화면 끝까지 이어 그림(손이 떠 보이지 않게)
        if (h.from === 'u') { const y0 = S.wy(h.y) + 33 + (h.dy || 0) + bob; if (y0 < v.VY + v.VH) { c.fillStyle = sl[0]; c.fillRect(X - 5, y0 - 1, 11, v.VY + v.VH - y0 + 1); c.fillStyle = sl[1]; c.fillRect(X + 5, y0 - 1, 1, v.VY + v.VH - y0 + 1); c.fillStyle = '#1E1A2E'; c.fillRect(X - 6, y0 - 1, 1, v.VY + v.VH - y0 + 1); c.fillRect(X + 6, y0 - 1, 1, v.VY + v.VH - y0 + 1); } }
        else { const y1 = S.wy(h.y) - 32 + (h.dy || 0) + bob; const X2 = S.wx(h.x) - (h.kind === 1 ? 1 : 0); if (y1 > v.VY) { c.fillStyle = sl[0]; c.fillRect(X2 - 5, v.VY, 11, y1 - v.VY + 1); c.fillStyle = sl[1]; c.fillRect(X2 - 5, v.VY, 1, y1 - v.VY + 1); c.fillStyle = '#1E1A2E'; c.fillRect(X2 - 6, v.VY, 1, y1 - v.VY + 1); c.fillRect(X2 + 6, v.VY, 1, y1 - v.VY + 1); } }
        if (h.from === 'u') H.blit(c, sh, k, S.wx(h.x) - 10, S.wy(h.y) - 1 + (h.dy || 0) + bob); else H.blit(c, sh, k, S.wx(h.x) - 9, S.wy(h.y) - 32 + (h.dy || 0) + bob); });
    },
  };
  const api0 = () => D.api;
  const SLV = [['#DCD8D6', '#AFA9B2'], ['#F2A65A', '#C8743E'], ['#F5D6CF', '#E0A6A6'], ['#2C3A66', '#1F2A4C'], ['#C9B48C', '#9A845E'], ['#7E8EBA', '#5E6E9A']];

  // ═════════ cut.6 연출 상태 ═════════
  function c6(S) { return S.c6 || (S.c6 = { ang: 0, hr: -60, run: false, snowK: 0, sweep: 0, short: 0, snow: [], rnd: 7, t: 0 }); }
  function R(c) { c.rnd = (c.rnd * 16807) % 2147483647; return (c.rnd - 1) / 2147483646; }
  const WX = 192, WY = 112; // 회중시계 가운데(월드)
  function hand(g, S, ang, len, col, thick) { // 바늘: 정수 칸 선(DDA)
    const a = (ang - 90) * Math.PI / 180; const n = Math.ceil(len);
    for (let i = -3; i <= n; i++) { const X = S.wx(WX + Math.cos(a) * i), Y = S.wy(WY + Math.sin(a) * i); g.fillStyle = col; g.fillRect(X, Y, 1, 1); if (thick && i < n - 2) g.fillRect(X + 1, Y, 1, 1); }
    // 검수 v4: 고전 회중시계 바늘 끝 장식 — 분침 = 창끝 마름모(1칸 금빛 테), 시침 = 속이 빈 고리, 둘 다 꼬리에 둥근 추
    const at = i => [S.wx(WX + Math.cos(a) * i), S.wy(WY + Math.sin(a) * i)]; const px = -Math.sin(a), py = Math.cos(a);
    const dot = (X, Y, c) => { g.fillStyle = c; g.fillRect(Math.round(X), Math.round(Y), 1, 1); };
    if (!thick) { const [X, Y] = at(n - 5); for (const s of [-2, -1, 1, 2]) dot(X + px * s, Y + py * s, Math.abs(s) === 2 ? '#B0823E' : col); const [X2, Y2] = at(n - 4); dot(X2 + px, Y2 + py, col); dot(X2 - px, Y2 - py, col); const [X3, Y3] = at(n - 6); dot(X3 + px, Y3 + py, col); dot(X3 - px, Y3 - py, col); }
    else { const [X, Y] = at(n - 5); for (let q = 0; q < 8; q++) { const t = q / 8 * Math.PI * 2; dot(X + Math.cos(t) * 2.2, Y + Math.sin(t) * 2.2, col); } }
    const [TX, TY] = at(-4); g.fillStyle = col; g.fillRect(TX - 1, TY - 1, 3, 3); g.fillStyle = '#B0823E'; g.fillRect(TX, TY - 1, 1, 1);
  }
  // 새벽빛(위 → 아래 쏟아짐): 앞 가장자리는 금빛 띠, 지나간 자리는 연보라 디더(베이어) — 칸 단위로 캐시
  const lightCache = {};
  // 검수 v3: 평면 띠·체커보드 대신 위에서 비스듬히 내려오는 햇살 줄기 4개(1칸 베이어, 아래로 갈수록 옅어짐) — 길이가 k 만큼 자람
  function dawnLight(VW, VH, k) {
    const q = Math.round(k * 24) / 24; const key = VW + ',' + VH + ',' + q; if (lightCache[key]) return lightCache[key];
    const cv = document.createElement('canvas'); cv.width = VW; cv.height = VH; const g = cv.getContext('2d'); const reach = q * VH * 1.1;
    const rays = [[0.12, 26], [0.34, 18], [0.58, 30], [0.8, 16]];
    for (let y = 0; y < Math.min(VH, reach); y++) {
      const fall = 1 - y / (VH * 1.1); const tip = Math.min(1, (reach - y) / 24);
        // 검수 v4: 경계가 칼같은 굵은 점선 띠 → 줄마다 가장자리가 일렁이고(사인 잡음) 안쪽으로 갈수록 서서히 짙어짐, 빛 속 밀도도 결이 있음
      rays.forEach(([fx, w], i) => { const j0 = 2.2 * Math.sin(y * 0.09 + i * 1.7) + 1.3 * Math.sin(y * 0.23 + i), j1 = 2.4 * Math.sin(y * 0.07 + i * 2.3 + 1) + 1.1 * Math.sin(y * 0.31 - i);
        const x0 = Math.round(fx * VW + y * 0.45 + j0), x1 = Math.round(fx * VW + y * 0.45 + w + y * 0.12 + j1); const d = 0.15 * fall * tip;
        for (let x = x0; x < x1; x++) { if (x < 0 || x >= VW) continue; const e = Math.min(1, Math.min(x - x0, x1 - x) / 7); const grain = 0.8 + 0.2 * Math.sin(x * 0.5 + y * 0.3);
          const al = Math.round(Math.min(1, d * e * e * grain) * 7) / 7 * 0.75; if (al > 0) { g.save(); g.globalAlpha *= al; g.fillStyle = i % 2 ? '#F8DDB0' : '#FFF6E5'; g.fillRect(x, y, 1, 1); g.restore(); } } });
    }
    lightCache[key] = cv; return cv;
  }
  function fxMid(g, S, H) {
    if (S.stageId === 'top') return TOP.fx(g, S, H);
    const c = c6(S);
    if (S.stageId === 'watch') { hand(g, S, c.hr, 24, '#3A3150', true); hand(g, S, c.ang, 38, '#1E1A2E', false); g.fillStyle = '#B0823E'; g.fillRect(S.wx(WX) - 1, S.wy(WY) - 1, 3, 3); g.fillStyle = '#F2CE7A'; g.fillRect(S.wx(WX), S.wy(WY) - 1, 1, 1); return; }
    if (S.stageId === 'snow' && c.vines) c.vines.forEach((v, i) => { // 먹색 덩굴 손: 발목에서 풀려 발자국 구덩이 속으로(아래로) 가라앉음
      const h = S.actors.hero; const x0 = v.x, y0 = FLOOR, x2 = h.x - 2 + (i % 2) * 4, y2 = FLOOR - 3 - (i % 3) * 2; const x1 = (x0 + x2) / 2, y1 = FLOOR - 6 - Math.abs(x2 - x0) * 0.12;
      if (v.k <= 0 && v.pit <= 0) return; const N = Math.ceil(Math.abs(x2 - x0) * 1.3) + 4; const M = v.k > 0 ? Math.round(N * v.k) : -1; const jig = Math.floor((c.t + i * 9) / 16) % 2;
      for (let j = 0; j <= M; j++) { const t = j / N, u = 1 - t; const bx = u * u * x0 + 2 * u * t * x1 + t * t * x2, by = u * u * y0 + 2 * u * t * y1 + t * t * y2 + (t > 0.8 ? jig : 0); const X = S.wx(bx), Y = S.wy(by);
        g.fillStyle = '#1A1530'; g.fillRect(X, Y, 1, 1); if (t < 0.6) { g.fillStyle = '#2E2650'; g.fillRect(X, Y + 1, 1, 1); } }
      const pw = Math.round(2 + 2 * Math.max(v.k, v.pit)); if (v.pit > 0) { g.fillStyle = '#2E2650'; g.fillRect(S.wx(x0) - pw, S.wy(y0), pw * 2 + 1, 1); g.fillStyle = '#1A1530'; g.fillRect(S.wx(x0) - pw + 1, S.wy(y0), pw * 2 - 1, 1); }
    });
    if (S.stageId === 'snow' && c.short > 0) { // 짧은 아침 그림자(발밑 뒤편) — 빛이 앞 위에서 오므로 뒤로 짧게
      const h = S.actors.hero; const L = Math.round(4 + 6 * c.short); const X = S.wx(h.x), Y = S.wy(FLOOR);
      for (let i = 0; i < L; i++) for (let j = 0; j < 2; j++) if (bay(X - i, Y + j) < 0.75 - i / (L * 2)) { g.fillStyle = '#6E6098'; g.fillRect(X - 3 - i, Y + j, 1, 1); }
    }
    if (S.stageId === 'snow') LIFE().draw(g, S, H); // 다듬기 2: 입김(cut.5 의 헐떡임 → 안도의 긴 김 → 느린 숨)
  }
  function fxTop(g, S, H) {
    const c = c6(S); if (S.stageId !== 'snow') return; const v = H.view();
    const act = Math.round(c.snow.length * Math.min(1, c.snowK));
    for (let i = 0; i < act; i++) { const p = c.snow[i]; g.fillStyle = p.big ? '#FFFFFF' : '#EEF3FA'; g.fillRect(Math.round(p.x), Math.round(p.y), p.big ? 2 : 1, p.big ? 2 : 1); }
  }
  function fxScreen(g, S, o) { // 검수 v4: 햇살은 화면 기본 배율 격자에(2배 줌에서도 점이 굵어지지 않음)
    const c = c6(S); if (S.stageId !== 'snow' || !(c.sweep > 0)) return false; g.drawImage(dawnLight(o.W, o.H, c.sweep), 0, 0);
  }
  const LIFE = () => D.LIFE || { breath() { }, exhale() { }, shiver() { }, birds() { }, tick() { }, draw() { } };
  function tick(S, api) {
    const c = c6(S); c.t++; LIFE().tick(S, api);
    if (c.run && c.t % 60 === 0) { c.ang += 6; c.hr += 0.5; }
    if (S.stageId === 'snow') {
      const v = api.hk.view(); while (c.snow.length < 140) c.snow.push({ x: R(c) * v.VW, y: v.VY + R(c) * v.VH, vx: -0.6 - R(c) * 1.4, vy: 0.5 + R(c) * 0.8, big: R(c) < 0.12 });
      const w = 0.3 + c.snowK * 0.9; // 눈이 멎을수록 바람도 잦아들고 천천히 내려앉음
      c.snow.forEach(p => { p.x += p.vx * w; p.y += p.vy * (0.5 + 0.5 * w); if (p.x < -3) p.x += v.VW + 6; if (p.y > v.VY + v.VH) { p.y = v.VY - 2; p.x = R(c) * v.VW; } });
    }
  }
  const tw = (api, ms, fn) => api.tween(ms, fn);

  D.scenes['dir.cut6'] = function (ctx) {
    const adult = ctx && ctx.mode === 'adult';
    const api = D.api;
    const HS = adult ? 'hero_a' : 'hero';
    const T = { no: '바늘이 앞으로 가야 아침이 와.', wind: '길게 눌러 태엽 앞으로 돌리기' };
    const HX = 196; // 눈길 위 주인공 자리
    const shadowHands = [-20, -34, -49, -63, -78];
    const snowProps = { wrap: { sheet: 'prop_shadow_wrap', x: HX - 12, y: FLOOR - 23, z: 11, frame: 5, alpha: 0.72 }, book: { sheet: 'prop_book_fall', x: HX + 9, y: FLOOR - 17, z: 9, frame: 3 } };
    const roomStage = adult ? { w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.1, bgColor: '#C8AE9C',
      layers: [{ img: 'bg_studio_morning', par: 1 }], props: { laptop: { sheet: 'prop_laptop', x: 284, y: 106, z: 7, frame: 4, anim: 'loop', fps: 4, range: [4, 6] }, notebook: { sheet: 'prop_notebook', x: 262, y: 122, z: 8, frame: 3 } },
      lights: [{ x: 196, y: 72, r: 56, a: 0.3, col: '#FFF6E5' }, { x: 298, y: 112, r: 40, a: 0.3, k: 0.4, col: '#7AD8F5' }],
      beams: [{ x0: 172, x1: 222, x0b: 214, x1b: 284, y0: 46, y1: 150, a: 0.3, dust: 20 }] }
      : { w: 384, floor: 150, ambient: 'room', vignette: 0.12, bgColor: '#C8AE9C', layers: [{ img: 'bg_cut1_room_morning', par: 1 }],
        props: { screen: { sheet: 'prop_screen_big', x: 144, y: 40, z: 3, frame: 2 }, back: { sheet: 'prop_heroback', x: 156, y: 124, z: 12, frame: 0 } },
        lights: [{ x: 192, y: 74, r: 70, a: 0.3, k: 0.45, col: '#7AD8F5', clip: [60, 20, 324, 120], refl: { y: 120, h: 5, a: 0.4 } }, { x: 66, y: 64, r: 50, a: 0.34, col: '#FFF6E5' }],
        beams: [{ x0: 42, x1: 92, x0b: 96, x1b: 176, y0: 44, y1: 150, a: 0.3, dust: 22 }] };
    const zoomAt = adult ? { x: 299, y: 116 } : { x: 192, y: 74 };
    return {
      id: 'dir.cut6', next: 'dir.end_1', start: 'watch', fxMid, fxTop, fxScreen, tick,
      stages: {
        watch: { w: 384, floor: 150, ambient: null, bgColor: '#2A1E24', vignette: 0.3, camX: 24, layers: [{ img: 'bg_watch_close', par: 1 }],
          props: { wind: { sheet: adult ? 'prop_wind_hand_a' : 'prop_wind_hand', x: WX - 17, y: 72, z: 12, frame: 0, show: false } },
          lights: [{ x: WX, y: WY, r: 70, a: 0.18, k: 0.5, col: '#F7C77E' }] },
        snow: { w: 1600, floor: FLOOR, bgColor: '#262B42', stepSfx: 'snow_step', ambient: 'blizzard', vignette: 0, camX: HX - 168,
          layers: [{ img: 'bg_snow_far', par: 0.2, tile: true }, { img: 'bg_thaw_far', par: 0.2, tile: true, alpha: 0 }, { img: 'bg_snow_mid', par: 1, tile: true }, { img: 'bg_thaw_mid', par: 1, tile: true, alpha: 0 },
            { img: 'bg_snow_fg', par: 1.4, tile: true, front: true }, { img: 'bg_thaw_fg', par: 1.4, tile: true, front: true, alpha: 0 }],
          props: snowProps },
        room: roomStage,
        top: TOP.stage(adult),
      },
      actors: {
        hero: { sheet: HS, stage: 'snow', x: HX, dir: 1, anim: 'brace', z: 10 },
        sit: { sheet: 'hero_ah', stage: 'room', x: 270, dir: 1, anim: 'sit_glow', z: 10, show: adult },
      },
      beats: [
        // ── 샷 1 (0~7초) 회중시계 클로즈업: 바늘이 거꾸로 한 바퀴 휙 → 길게 눌러 태엽을 앞으로 한 칸
        { mark: '1.watch', letterbox: true, cam: { zoom: { lv: 1, at: { x: WX, y: WY } } }, trans: { type: 'fade', out: false, ms: 800 }, sfx: 'watch_tick' },
        { sfx: 'watch_tick', wait: 700 },
        { sfx: 'clock_wind', call: S => { const c = c6(S); return tw(api, 1100, k => { const e = 1 - Math.pow(1 - k, 3); c.ang = -360 * e; c.hr = -60 - 30 * e; }); } },
        { sfx: 'thump', cam: { shake: { amp: 1, ms: 200 } }, wait: 500 },
        { prop: { id: 'wind', show: true }, sfx: 'rustle', call: S => { const p = S.props.wind; return tw(api, 500, k => { p.y = Math.round(72 - 34 * (1 - Math.pow(1 - k, 2))); }); } },
        { cam: { zoom: { lv: 2, at: { x: WX, y: 60 } } }, hold: { label: T.wind, ms: 1700, decay: 0.004, at: { x: WX, y: 48 },
          onProgress: (k, S, a) => { const c = c6(S); const p = S.props.wind; p.frame = Math.min(3, Math.floor(k * 4)); const ang = -360 + 30 * Math.sqrt(k); if (ang > c.ang) c.ang = ang;
            const q = Math.floor(k * 5); if (q !== c.q) { c.q = q; if (q > 0 && q < 5) a.sfx('clock_wind'); } } } },
        { prop: { id: 'wind', frame: 3 }, sfx: ['cd_click', 'glint'], flash: 0.25, cam: { punch: { lv: 2, ms: 360, at: { x: WX, y: WY } }, zoom: { lv: 1, at: { x: WX, y: WY } } }, burst: { kind: 'spark', x: WX, y: 48, n: 8 },
          call: S => { const c = c6(S); c.ang = -330; c.run = true; } },
        { sfx: 'watch_tick', wait: 900 },
        { mosaic: { to: 4, ms: 400 }, prop: { id: 'wind', show: false } },
        // ── 샷 2 (7~14초) 눈길 해빙: cut.5 그 자리 — 빛이 위에서 아래로, 눈이 멎고, 그림자 손이 아래로 풀려 물러남
        // 다듬기 2: 매치컷 — cut.5 샷 3 과 같은 발밑 2배 구도(버팀·감김·헐떡이는 김)로 열고, 빛이 들 때 cut.5 와 반대로 물러남(줌아웃)
        { mark: '2.thaw', stage: 'snow', cam: { zoom: { lv: 2, at: { x: HX - 10, y: FLOOR - 6 } } }, pad: { vol: 0.03 }, call: S => { const c = c6(S); c.snowK = 1; c.vines = shadowHands.map(dx => ({ x: HX + dx, k: 1, pit: 1 })); LIFE().breath(S, 'hero', { every: 620, var: 140, wind: -0.4, sz: 2, col: '#FFFFFF', edge: '#9AA6C0' }); }, mosaic: { to: 1, ms: 500 } },
        { wait: 1100 },
        { cam: { zoom: { lv: 1, at: { x: HX - 20, y: FLOOR - 30 } } }, sfx: 'sparkle', ambient: 'wind', call: S => { LIFE().breath(S, 'hero', { every: 1100, var: 250, wind: -0.2, sz: 2, col: '#FFFFFF', edge: '#9AA6C0' }); const c = c6(S); const st = S.stage; return Promise.all([
          tw(api, 3600, k => { c.sweep = k; }),
          tw(api, 3800, k => { c.snowK = 1 - k; [1, 3, 5].forEach(i => { st.layers[i].alpha = Math.min(1, Math.max(0, k * 1.3 - 0.2)); }); }),
        ]); }, par: true },
        { say: { who: 'no', name: '노진수', text: T.no } },
        { mark: '2.release', call: S => { const c = c6(S); return Promise.all([
          ...c.vines.map((v, i) => api.wait(i * 160).then(() => tw(api, 1100, k => { v.k = Math.round((1 - k) * 8) / 8; v.pit = k < 0.7 ? 1 : (1 - k) / 0.3; }))),
          tw(api, 1300, k => { const w = S.props.wrap; w.frame = Math.max(0, 5 - Math.round(k * 5)); w.alpha = 0.72 * (1 - k); if (k >= 1) w.show = false; }),
        ]); }, sfx: 'rustle' },
        // 다듬기 2: 안도 연기 — 버팀이 풀리며 어깨가 내려앉고(sigh) 크게 김을 내쉰 뒤, 빛 쪽을 올려다봄. 새가 지나감(아침). 감정 아이콘 대신 몸으로.
        { actor: { id: 'hero', play: 'sigh', then: 'idle' }, cam: { zoom: { lv: 2, at: { x: HX - 6, y: FLOOR - 26 } } }, call: S => { LIFE().exhale(S, 'hero'); LIFE().breath(S, 'hero', { every: 2600, var: 400, wind: -0.05, sz: 2, col: '#FFFFFF', edge: '#9AA6C0' }); return tw(api, 900, k => { c6(S).short = k; }); }, sfx: 'sigh', pad: null },
        { wait: 350 },
        { actor: { id: 'hero', anim: 'look_up' }, call: S => { LIFE().birds(S, 3, 26); }, wait: 1100 },
        { actor: { id: 'hero', anim: 'idle' }, wait: 300 },
        // ── 샷 3 (14~19초) 수첩을 다시 주워 품에 → 앞으로 가볍게 한 발 → 모니터 밖으로 줌아웃(cut.1 역순)
        { mark: '3.book', cam: { zoom: { lv: 2, at: { x: HX + 4, y: FLOOR - 14 } } }, actor: { id: 'hero', anim: 'reach' }, wait: 500 }, // 검수 v3: 목도리·가방이 있는 서 있는 자세로 손을 뻗어 줍기(빈 풍선 없음)
        { sfx: 'rustle', call: S => { const b = S.props.book; b.frame = 2; return D.api.tween(600, k => { b.y = Math.round(FLOOR - 17 - 12 * k); b.x = Math.round(HX + 9 - 6 * k); }); } },
        { prop: { id: 'book', show: false }, actor: { id: 'hero', anim: adult ? 'hold_cd' : 'hold_book' }, burst: { kind: 'spark', x: HX + 3, y: FLOOR - 14, n: 4 }, sfx: 'sparkle', wait: 900 },
        { cam: { zoom: { lv: 1, at: { x: HX + 20, y: FLOOR - 30 } } }, actor: { id: 'hero', walk: { to: HX + (adult ? 9 : 6), anim: 'walk', speed: 0.5 } } },
        { wait: 300 },
        { devFrame: { to: 1, ms: 700 }, sfx: 'tick', mosaic: { to: 4, ms: 700 } },
        { stage: 'room', cam: { x: adult ? 132 : 24, zoom: { lv: 2, at: zoomAt } }, mosaic: { to: 1, ms: 400 }, music: { play: 'calm', fade: 2200 } },
        { devFrame: { to: 0, ms: 900 }, wait: 600 },
        { cam: { zoom: { lv: 1, at: { x: zoomAt.x - 20, y: zoomAt.y + 10 } } }, sfx: 'whoosh', wait: 900 },
        { cam: { zoom: 0, x: adult ? 120 : 24 }, light: { i: adult ? 0 : 1, a: 0.42 }, wait: 2000 },
        // ── 샷 4 (19~24초) 월요일 아침 예고: 위에서 본 전지 — 세 사람의 손이 딱딱한 칸 선을 함께 지움
        { mark: '4.top', trans: { type: 'fade', out: true, ms: 500, sfx: false } },
        { stage: 'top', cam: { zoom: 0, x: 32 }, call: S => {
          const P0 = adult ? 3 : 0;
          if (adult) { TOP.line(S, 'a', 100, 92, 304, 92, { thick: true }); TOP.line(S, 'b', 168, 34, 168, 154, { thick: true }); TOP.line(S, 'c', 238, 34, 238, 154, { thick: true }); }
          else { TOP.line(S, 'a', 100, 88, 300, 88, { thick: true }); TOP.line(S, 'b', 166, 26, 166, 146, { thick: true }); TOP.line(S, 'c', 234, 26, 234, 146, { thick: true }); }
          TOP.hand(S, 'me', P0, 'u', 100, adult ? 92 : 88); TOP.hand(S, 'jm', P0 + 1, 'd', adult ? 168 : 166, adult ? 34 : 26); TOP.hand(S, 'sy', P0 + 2, 'd', adult ? 238 : 234, adult ? 34 : 26);
        } },
        { trans: { type: 'fade', out: false, ms: 500 }, wait: 200 },
        { call: S => Promise.all([TOP.erase(S, api, 'a', 'me', 2200), api.wait(300).then(() => TOP.erase(S, api, 'b', 'jm', 1900)), api.wait(600).then(() => TOP.erase(S, api, 'c', 'sy', 1700))]) },
        // 다듬기 2b: 다 지운 선 끝에 세 손이 0.3초 그대로 멈춤('숨') → 서로 조금씩 비켜 물러남(엇박 0.1초) — 빈 전지가 드러남
        { call: S => { Object.values(TOP.st(S).hands).forEach(h => { h.kind = 0; }); }, wait: 300 },
        { sfx: 'cloth', call: S => { const hs = TOP.st(S).hands; return Promise.all(['me', 'jm', 'sy'].map((id, i) => api.wait(i * 100).then(() => { const h = hs[id]; if (!h) return; const off = h.from === 'u' ? 22 : -22; return api.tween(520, k => { h.dy = Math.round(off * (1 - (1 - k) * (1 - k))); }); }))); } },
        { wait: 500 },
        { trans: { type: 'fade', out: true, ms: 1000 }, mark: 'end', end: true },
      ],
    };
  };
})();
