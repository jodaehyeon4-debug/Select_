/* cut.5 「폭설의 길 — 후회에 집어삼켜지다」 (바이블 14.5 · 스토리 보강 v1 로 약 52초(제작 승인) · 4→5 사이 real.b45.school 직후 → real.b45.alley_mom 직결)
 * 대본: script/neon/ch4_kid.md [컷신: cut.5] — 속마음 2줄 + 엄마 부름 1줄(글자 그대로).
 * 샷: 1 폭설 원경 횡스크롤 추적 → 2 느려지는 발걸음(눈 2배·흰 시야·지우개 가루) → 3 발자국마다 그림자 손·잔상(레버·차단기·저울·재민·서윤 뒷모습)
 *     → 4 체험(연타해서 발 빼기 — 누를수록 더 감겨 오고 느려짐 = 억지) + 노란 수첩 떨어짐 → 5 먹색 파도·웅크림 → 6 정적 1.5초·째깍·엄마 목소리·가로등 호박빛
 * 공포 금지: 괴물·얼굴·빛나는 눈 없음. 그림자는 주인공이 지나온 장면의 실루엣.
 * 연출 그림(눈 입자 3단·발자국·그림자 손·감김·잔상·흰 시야·먹색 파도)은 scene.fxBack / fxMid / fxTop 로 이 장면이 직접 그림. */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const nickOf = ctx => (ctx && ctx.nick) || '{별명}';
  const FLOOR = 150;
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LIFE = () => D.LIFE || { breath() { }, exhale() { }, shiver() { }, birds() { } };

  // ───────── 눈·그림자 연출 상태(S.c5) ─────────
  function c5(S) {
    if (S.c5) return S.c5;
    const c = S.c5 = { snowK: 1, wind: 1, white: 0, ink: 0, spd: 1, crumbs: 0, prints: [], hands: [], rise: 0, ghosts: [], lastWf: -1, lastCam: S.cam.x, snow: [[], [], []], on: true, rnd: 1 };
    return c;
  }
  // 결정적 난수(녹화마다 같은 눈)
  function R(c) { c.rnd = (c.rnd * 16807) % 2147483647; return (c.rnd - 1) / 2147483646; }
  const TIERS = [ // 1px 미세 눈 / 2×2 대각선 폭설 / 3×3 큰 눈송이(알파 0.6)
    { n: 150, sz: 1, vx: [-0.5, -0.9], vy: [0.3, 0.6], par: 0.4, col: '#C9D3E6', a: 0.9 },
    { n: 90, sz: 2, vx: [-1.5, -2.4], vy: [0.8, 1.3], par: 1.0, col: '#EEF3FA', a: 1 },
    { n: 16, sz: 3, vx: [-2.6, -3.6], vy: [1.2, 1.8], par: 1.4, col: '#FFFFFF', a: 0.6 },
  ];
  function seedSnow(c, H) {
    const v = H.view();
    TIERS.forEach((T, i) => { const L = c.snow[i]; while (L.length < T.n) L.push({ x: R(c) * (v.VW + 8) - 4, y: v.VY + R(c) * v.VH, vx: lerp(T.vx[0], T.vx[1], R(c)), vy: lerp(T.vy[0], T.vy[1], R(c)), ph: R(c) * 6 }); });
  }
  function tickSnow(c, S, H) {
    const v = H.view(); const dc = S.cam.x - c.lastCam; c.lastCam = S.cam.x;
    TIERS.forEach((T, i) => c.snow[i].forEach((p, j) => {
      p.x += p.vx * c.wind - dc * T.par + Math.sin(S.t5 / 30 + p.ph) * 0.15; p.y += p.vy * (0.8 + 0.2 * c.wind);
      if (p.x < -4) { p.x += v.VW + 8; p.y = v.VY + R(c) * v.VH; }
      if (p.x > v.VW + 4) p.x -= v.VW + 8;
      if (p.y > v.VY + v.VH) { p.y = v.VY - 2; p.x = R(c) * (v.VW + 30); }
    }));
  }
  function drawSnow(g, c, tier) {
    const T = TIERS[tier], L = c.snow[tier]; const act = Math.round(L.length * clamp(c.snowK / 2, 0, 1));
    g.save(); g.globalAlpha = T.a; g.fillStyle = T.col;
    for (let i = 0; i < act; i++) { const p = L[i]; g.fillRect(Math.round(p.x), Math.round(p.y), T.sz, T.sz); }
    g.restore();
  }
  // 흰 시야(눈보라로 하얗게 좁혀짐): 타원 띠 3겹, 칸 단위
  const whiteCache = {};
  function whiteVig(VW, VH, k, hy) {
    const q = Math.round(k * 20) / 20; hy = Math.round(hy == null ? VH * 0.62 : hy); const key = VW + ',' + VH + ',' + q + ',' + hy; if (whiteCache[key]) return whiteCache[key];
    const cv = document.createElement('canvas'); cv.width = VW; cv.height = VH; const g = cv.getContext('2d');
    // 검수(dirrev_v2): 단색 타원 띠 대신 베이어 디더 눈안개 — 가장자리로 갈수록 촘촘
    // 검수 v4: 기계적 타원 → 바람결 굴곡(사인 잡음) + 사선 눈발 줄, 지평선 아래(흰 눈밭)는 푸른 그늘색 눈안개로 이어 하늘·땅이 한 덩어리
    const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; g.globalAlpha = 0.8;
    for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
      const dx = (x - VW / 2) / (VW / 2), dy = (y - VH * 0.5) / (VH / 2); const d = Math.sqrt(dx * dx * 0.85 + dy * dy * 0.7);
      const n = 0.1 * Math.sin(y * 0.21 + x * 0.045) + 0.07 * Math.sin(x * 0.13 - y * 0.08);
      const streak = ((x + 2 * y + (y * 37) % 11) % 29) < 2;
      const f = Math.max(0, Math.min(1, (d - 0.5 + n) / 0.75)) * q * (streak ? 1.9 : 1.25); const b = (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
      const al = Math.round(Math.min(1, f) * 9) / 9 * 0.86; if (al <= 0) continue; g.globalAlpha = al; // 점 대신 아홉 단 투명도
      const gnd = (y - hy + 5) / 10 > b; // 지평선 위아래 10줄은 디더로 섞음
      g.fillStyle = gnd ? (streak ? '#A9B4CB' : '#C3CCDD') : (streak ? '#FFFFFF' : '#E6ECF4'); g.fillRect(x, y, 1, 1);
    }
    whiteCache[key] = cv; return cv;
  }
  // 먹색 파도: 화면 아래·양옆에서 주인공 쪽으로 둥글게 조여 오는 띠(12단계로 끊어 움직임 — 도트 애니메이션 칸)
  function drawInk(g, c, S, H) {
    if (c.ink <= 0) return; const v = H.view(); const q = Math.min(1, Math.ceil(c.ink * 12) / 12);
    if (q >= 1) { g.fillStyle = '#1A1530'; g.fillRect(0, v.VY, v.VW, v.VH); return; }
    const h = S.actors.hero; const cx = S.wx(h.x), cy = S.wy(FLOOR - 14);
    const Rm = Math.hypot(Math.max(cx, v.VW - cx), Math.max(cy - v.VY, v.VY + v.VH - cy)) + 6; const Rr = Rm * (1 - q);
    const ph = Math.floor(S.t5 / 8); // 물결도 칸 단위(8틱마다)
    for (let y = v.VY; y < v.VY + v.VH; y++) {
      const dy = y - cy; const wav = 1 + 0.08 * Math.sin(y * 0.19 + ph * 0.7) + 0.04 * Math.sin(y * 0.47 - ph);
      const Ry = Rr * wav - (dy > 0 ? dy * 0.6 * q : 0);
      const half = Ry * Ry - dy * dy;
      if (half <= 0) { g.fillStyle = '#1A1530'; g.fillRect(0, y, v.VW, 1); continue; }
      const hw = Math.sqrt(half); const a = Math.round(cx - hw), b = Math.round(cx + hw);
      g.fillStyle = '#1A1530'; if (a > 0) g.fillRect(0, y, a, 1); if (b < v.VW) g.fillRect(b, y, v.VW - b, 1);
      g.fillStyle = '#2E2650'; g.fillRect(a, y, 3, 1); g.fillRect(b - 3, y, 3, 1);
      g.fillStyle = '#4C4068'; if ((y + ph) % 3 === 0) { g.fillRect(a + 3, y, 1, 1); g.fillRect(b - 4, y, 1, 1); }
    }
  }

  // 잔상(스토리 보강 v1): 게임 장치(레버·버튼판·저울·등불) → 친구·엄마(윤 팀장) 회색 반투명 실루엣 → 빈 책상. 여러 개가 겹쳐 뜨고 위로 천천히 떠오르며 사라짐.
  //  얼굴은 인물 그림 그대로의 흐린 회색(그림자 자체에는 얼굴·눈 없음). c.ghosts = [{sheet, k|anim, flip, dx, dy, t, life, a}]
  const G5 = adult => ({
    lever: { sheet: 'prop_lever', k: 2, dx: -40, dy: -26, a: 0.5 }, plate: { sheet: 'prop_btnplate', k: 0, dx: 26, dy: -30, a: 0.5 },
    scale: { sheet: 'prop_scale_mini', k: 0, dx: -46, dy: -22, a: 0.5 }, lamp: { sheet: 'prop_lamp_mini', k: 0, dx: 32, dy: -28, a: 0.55 },
    jaemin: { sheet: adult ? 'jaemin_a' : 'jaemin_b', anim: 'walk', flip: true, dx: 36, dy: -4, life: 150, a: 0.6 },
    seoyun: { sheet: adult ? 'seoyun_a' : 'seoyun', anim: 'idle', flip: true, dx: -36, dy: -4, life: 150, a: 0.6 },
    mom: adult ? { sheet: 'yoon', anim: 'sweep', flip: true, dx: 40, dy: -2, life: 160, a: 0.6 } : { sheet: 'mom', anim: 'sweep', flip: true, dx: 40, dy: -2, life: 160, a: 0.6 },
    desk: { sheet: adult ? 'prop_desk_empty_a' : 'prop_desk_empty', k: 0, dx: 0, dy: -30, life: 200, a: 0.5 },
  });
  let gC = null;
  function softGhost(g, H, sheet, k, x, y, flip, a) { // 흑백 잔상 위에 옅은 회색을 덮어 '회색 반투명 실루엣'으로(어두운 눈보라 하늘에서도 읽힘)
    const sh = H.sheet(sheet); if (!sh) return; const fw = sh.fw, fh = sh.fh;
    if (!gC) gC = document.createElement('canvas'); gC.width = fw; gC.height = fh; const q = gC.getContext('2d'); q.clearRect(0, 0, fw, fh);
    H.ghost(q, sheet, k, 0, 0, flip, 1); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.55; q.fillStyle = '#C9C4DA'; q.fillRect(0, 0, fw, fh); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
    g.save(); g.globalAlpha = a; g.drawImage(gC, Math.round(x), Math.round(y)); g.restore();
  }
  function drawGhosts(g, S, H, c) {
    const h = S.actors.hero;
    c.ghosts = c.ghosts.filter(G => S.t5 - G.t <= (G.life || 48));
    c.ghosts.forEach(G => {
      const age = S.t5 - G.t, life = G.life || 48; if (age < 0) return;
      const a = (G.a || 0.34) * (age < 8 ? age / 8 : age > life - 14 ? (life - age) / 14 : 1);
      const sh = H.sheet(G.sheet); let k = G.k || 0; if (G.anim) { const an = sh.anims[G.anim]; k = an.from + Math.floor(age / 8) % an.n; }
      const rise = Math.floor(age / 12);   // 칸 단위로 천천히 떠오름
      const x = (G.x0 != null ? G.x0 : (G.x0 = h.x)) + G.dx, y = FLOOR + G.dy - rise;
      softGhost(g, H, G.sheet, k, S.wx(x) - (G.anim ? sh.foot[0] : Math.round(sh.fw / 2)), S.wy(y) - (G.anim ? sh.foot[1] : sh.fh), G.flip, a);
    });
  }

  function fxBack(g, S, H) { // 뒤: 미세 눈 · 발자국 · 잔상
    const c = c5(S); if (!c.on) return;
    seedSnow(c, H); drawSnow(g, c, 0);
    g.fillStyle = '#8D99B2';
    c.prints.forEach(p => { const X = S.wx(p.x), Y = S.wy(FLOOR); if (X < -4 || X > H.view().VW + 4) return; g.fillRect(X - 1, Y, 3, 1); g.fillStyle = '#6C7894'; g.fillRect(X, Y, 2, 1); g.fillStyle = '#8D99B2';
      if (p.ink) { const k = clamp((S.t5 - p.ink) / 20, 0, 1); g.fillStyle = '#2E2650'; const w = Math.round(1 + 3 * k); g.fillRect(X - w, Y, w * 2 + 1, 1); g.fillStyle = '#8D99B2'; } });
    drawGhosts(g, S, H, c);
  }
  // 몸을 타고 오르는 먹색(스토리 보강 v1): 주인공 그림 실루엣 안쪽만, 발에서 c.rise 칸 위까지 — 발목 3 → 무릎 9 → 허리 15 → 어깨 22.
  //  윗면은 칸 단위로 일렁이는 물결 + 보라 눈빛 테 1칸. 얼굴·눈 없음, 머리는 끝까지 남음(삼켜지는 건 먹색 파도의 몫).
  let rC = null;
  function drawRise(g, S, H) {
    const c = c5(S); if (!(c.rise > 0)) return; const h = S.actors.hero; const q = h._vig; if (!q) return;
    if (!rC) rC = document.createElement('canvas'); if (rC.width !== q.fw || rC.height !== q.fh) { rC.width = q.fw; rC.height = q.fh; }
    const x = rC.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, q.fw, q.fh);
    H.blitSheet(x, h.sheet, q.k, 0, 0, q.flip); x.globalCompositeOperation = 'source-atop'; // 그림 있는 칸에만 칠하고(source-atop), 물결 위쪽은 칸째 지움
    const foot = H.sheet(h.sheet).foot[1] + 1, ph = Math.floor(S.t5 / 9);
    const dd = x.getImageData(0, 0, q.fw, q.fh).data; let top = 0; for (let i = 3; i < dd.length; i += 4) if (dd[i] > 0) { top = Math.floor((i >> 2) / q.fw); break; }
    const lim = top + (h.sheet === 'hero' ? 9 : 11); // 머리(꼭대기 + 9~11줄)는 끝까지 남김 — 웅크려 머리가 내려가도 어깨까지만
    for (let col = 0; col < q.fw; col++) { const yy = Math.max(lim, foot - Math.round(c.rise)) + Math.round(Math.sin(col * 0.8 + ph * 0.9)); x.fillStyle = '#1A1530'; x.fillRect(col, yy, 1, q.fh - yy); x.fillStyle = (col + ph) % 3 ? '#2E2650' : '#5A4E8E'; x.fillRect(col, yy, 1, 1); x.clearRect(col, 0, 1, Math.max(0, yy)); }
    x.globalCompositeOperation = 'source-over';
    g.save(); g.globalAlpha = 0.88; g.drawImage(rC, q.x, q.y); g.restore();
  }
  // 그림자 손: 발자국 구덩이에서 먹색 덩굴이 눈 위로 낮게 휘어 기어 와, 끝의 가는 손이 발목을 감쌈(얼굴·눈 없음)
  function drawHand(g, S, p, i, h) {
    const age = S.t5 - p.t; if (age < 0) return;
    const k = Math.min(1, age / 46); const e = 1 - Math.pow(1 - k, 2);
    const jig = k >= 1 ? (Math.floor((S.t5 + i * 7) / 18) % 2) : 0;
    const x0 = p.x, y0 = FLOOR, x2 = h.x + p.tx + jig, y2 = FLOOR - p.ty;
    const d = Math.abs(x2 - x0); const x1 = (x0 + x2) / 2 + 4, y1 = FLOOR - 3 - d * 0.14 - (i % 3) * 2;
    const N = Math.max(6, Math.ceil(d * 1.4)); const M = Math.round(N * e);
    g.fillStyle = '#2E2650'; g.fillRect(S.wx(x0) - 3, S.wy(y0), 7, 1); g.fillStyle = '#1A1530'; g.fillRect(S.wx(x0) - 2, S.wy(y0), 5, 1);
    let ex = x0, ey = y0, px2 = x0, py2 = y0;
    for (let j = 0; j <= M; j++) {
      const t = j / N; const u = 1 - t; const bx = u * u * x0 + 2 * u * t * x1 + t * t * x2 + Math.sin(t * 6 + S.t5 / 40 + i) * 0.6 * (1 - t), by = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      const X = S.wx(bx), Y = S.wy(by);
      // 검수 v4: 굵기 강약(뿌리 3 → 가운데 2 → 끝 1, 마디마다 1칸 불룩) + 윗면 보라 눈빛 테·아랫면 남색 그늘
      const knot = (j % 7) === 3 && t < 0.8; const w = (t < 0.28 ? 3 : t < 0.62 ? 2 : 1) + (knot ? 1 : 0);
      g.fillStyle = '#1A1530'; g.fillRect(X, Y, 1, 1);
      if (w >= 2) { g.fillStyle = '#2E2650'; g.fillRect(X, Y + 1, 1, 1); }
      if (w >= 3) { g.fillStyle = '#1A1530'; g.fillRect(X, Y + 1, 1, 1); g.fillStyle = '#2E2650'; g.fillRect(X, Y + 2, 1, 1); }
      if (w >= 4) { g.fillStyle = '#3B3366'; g.fillRect(X, Y + 3, 1, 1); }
      if (t < 0.85 && (j + i) % 2 === 0) { g.fillStyle = '#5A4E8E'; g.fillRect(X, Y - 1, 1, 1); }
      px2 = ex; py2 = ey; ex = bx; ey = by;
    }
    if (e > 0.55) { // 끝의 손: 손바닥 + 둥글게 말린 손가락 셋(진행 방향으로)
      const X = S.wx(ex), Y = S.wy(ey); const dx = Math.sign(ex - px2) || 1;
      g.fillStyle = '#1A1530'; g.fillRect(X - 1, Y - 1, 3, 2);
      const curl = e >= 1 ? 1 : 0;
      // 부드러운 손: 둥근 손바닥 + 가지런한 손가락 셋(돌기 없이, 끝이 아래로 말림)
      g.fillRect(X + dx * 2, Y - 1, 1, 2); g.fillRect(X + dx * 2, Y + 1, 1, 1);
      [-1, 0, 1].forEach(fy => { g.fillRect(X + dx * 3, Y + fy, 1, 1); if (curl) g.fillRect(X + dx * 4, Y + fy + 1, 1, 1); });
      g.fillStyle = '#2E2650'; g.fillRect(X - dx, Y + 1, 2, 1);
    }
  }
  function fxMid(g, S, H) { // 배우 앞: 그림자 손 · 감김 · 지우개 가루 · 대각선 폭설
    if (D.LIFE) D.LIFE.draw(g, S, H); // 다듬기 2: 입김(골목에서도)
    const c = c5(S); if (!c.on) return;
    const h = S.actors.hero;
    c.hands.forEach((p, i) => drawHand(g, S, p, i, h));
    drawRise(g, S, H); // 스토리 보강 v1: 감김 소품(prop_shadow_wrap) 대신 몸 실루엣을 타고 오르는 먹색
    (c.crumbList || []).forEach(p => { g.fillStyle = p.c; g.fillRect(S.wx(p.x), S.wy(p.y), 1, 1); });
    drawSnow(g, c, 1);
  }
  function fxTop(g, S, H) { // 맨 앞: 큰 눈송이 · 흰 시야 · 먹색 파도
    const c = c5(S); if (!c.on) return; const v = H.view();
    drawSnow(g, c, 2);
    if (c.white > 0) g.drawImage(whiteVig(v.VW, v.VH, c.white, S.wy(118) - v.VY), 0, v.VY);
    drawInk(g, c, S, H);
  }
  function tick(S, api) {
    const c = c5(S); S.t5 = (S.t5 || 0) + 1; if (D.LIFE) D.LIFE.tick(S, api); if (!c.on) return;
    const H = api.hk; tickSnow(c, S, H);
    const h = S.actors.hero;
    if (h.walk) h.walk.speed = 0.62 * c.spd;
    // 발자국: 발 디딤 칸(0, 4)마다 남김
    if (h.wf !== c.lastWf) { c.lastWf = h.wf; if (h.walk && (h.wf === 0 || h.wf === 4)) c.prints.push({ x: h.x + (h.wf === 0 ? -3 : 1) }); if (c.prints.length > 60) c.prints.shift(); }
    // 지우개 가루: 주머니에서 흘러 눈보라에 섞임
    c.crumbList = c.crumbList || [];
    if (c.crumbs && R(c) < c.crumbs) c.crumbList.push({ x: h.x - 2, y: FLOOR - 12 + R(c) * 3, vx: -0.6 - R(c) * 1.2 * c.wind, vy: 0.1 + R(c) * 0.3, life: 50 + R(c) * 40, c: R(c) < 0.5 ? '#F5D6CF' : '#FFF6E5' });
    c.crumbList = c.crumbList.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.01; p.life--; return p.life > 0 && p.y < FLOOR + 2; });
  }
  // 값 바꾸기(사이) — 건너뛰기 때는 바로 끝 값
  const tw = (api, ms, key, to, ease) => S => { const c = c5(S); const from = c[key]; return api.tween(ms, k => { c[key] = lerp(from, to, ease ? ease(k) : k); }); };

  D.scenes['dir.cut5'] = function (ctx) {
    const adult = ctx && ctx.mode === 'adult';
    const nick = nickOf(ctx);
    const T = {
      t2: '뭘 골라도 다 망가져.',
      // 스토리 보강 v1(story_depth_v1 C·D-C절): 4단계마다 {별명} 자신의 목소리 속삭임 2줄 — 화면 위 흐린 자막(say.whisper)
      w: adult ? ['그때 레버를 반대로 당겼더라면,\n선로 끝의 사람들을 지켰을까.', '취소 단추도 없는 신호소에서,\n누르지 못한 쪽은 그대로 남았잖아.',
                  '저울을 달아도, 등불을 비춰도,\n반대편의 어둠은 지워지지 않았어.', "'우선 틀만 잡고 비워 두자'고,\n내가 처음부터 말을 잘못 꺼냈어.",
                  '재민의 수정안을 자르려던 게 아니라고,\n왜 문 닫히기 전에 못 붙잡았어.', "팀장님께 '별일 없었습니다'라고 숨겼어.\n탕비실에서도 한마디를 못 했어.",
                  '디스크를 서랍에 숨겼는데도,\n회의실의 침묵은 멈추지 않았어.', '내 기준이 없어서 그래.\n내가 못 정해서 다 무너졌어.']
               : ['그때 레버를 다르게 당겼더라면,\n아무도 안 다쳤을까.', '취소도 없는 버튼을 눌렀을 때,\n반대쪽 사람은 그대로 남았잖아.',
                  '저울을 기울여도, 등불을 비춰도,\n다른 쪽은 늘 어두워졌어.', "'칸만 대충 비워 두면'이라고,\n그때 내가 말을 잘못 꺼냈어.",
                  '재민이 그림을 펴려던 거라고,\n왜 한마디를 못 했어.', "엄마한테 '별일 없었어요'라고 숨겼어.\n가위도 못 치웠어.",
                  '게임까지 숨겼는데도,\n아무것도 안 풀렸어.', '다 내 탓이야.\n내가 못 골라서 다 어긋났어.'],
      mom: adult ? nick + ' 씨, 여기 있었네요.' : nick + ', 여기 있었구나.', momName: adult ? '윤 팀장' : '엄마',
      pull: '연타해서 발 빼기',
    };
    const api = D.api;
    const HS = adult ? 'hero_a' : 'hero';
    return {
      id: 'dir.cut5', next: 'real.b45.alley_mom', start: 'snow',
      fxBack, fxMid, fxTop, tick,
      stages: {
        snow: {
          w: 1600, floor: FLOOR, bgColor: '#262B42', stepSfx: 'snow_step', ambient: 'blizzard', vignette: 0.22, camX: 0,
          layers: [{ img: 'bg_snow_far', par: 0.2, tile: true }, { img: 'bg_snow_mid', par: 1, tile: true }, { img: 'bg_snow_fg', par: 1.4, tile: true, front: true }],
          props: { book: { sheet: 'prop_book_fall', x: 0, y: FLOOR - 17, z: 12, frame: 0, show: false } },
        },
        alley: {
          w: 400, floor: FLOOR, bgColor: '#151A30', ambient: null, vignette: 0.3, camX: 40,
          layers: [{ img: 'bg_real_alley_dusk', par: 1 }],
          props: { curb: { sheet: 'prop_curb', x: 170, y: FLOOR - 5, z: 8 }, notebook: { sheet: 'prop_notebook', x: 218, y: FLOOR - 3, z: 12, frame: 0 } },
          lights: [{ x: 199, y: 40, r: 64, a: 0, k: 0.5, col: '#F7C77E' }, { x: 200, y: 146, r: 48, a: 0, k: 0.5, col: '#F2A65A' }], // 다듬기 2: 어둠 속에서 가로등이 깜빡이며 켜짐(비트에서 a 를 올림)
        },
      },
      actors: {
        hero: { sheet: HS, stage: 'snow', x: 70, dir: 1, anim: 'walk_snow', z: 10 },
        mom: { sheet: 'mom', stage: 'alley', x: 336, dir: -1, anim: 'walk', z: 9, show: false },
      },
      beats: [
        // ── 샷 1 (0~6초) 폭설 원경: 카메라가 주인공과 같은 속도로 수평 추적
        { mark: '1.storm', set: { c5: 1 }, letterbox: true, cam: { x: 0, follow: 'hero', lead: 34, k: 0.2 }, pad: { vol: 0.04 }, trans: { type: 'fade', out: false, ms: 900 },
          actor: { id: 'hero', walk: { to: 1500, anim: 'walk_snow', speed: 0.62, nowait: true } }, par: true,
          call: S => { LIFE().breath(S, 'hero', { every: 1500, var: 300, wind: -0.45, sz: 2, col: '#FFFFFF', edge: '#9AA6C0' }); } }, // 다듬기 2: 입김이 눈보라에 뒤로 날림(추위·숨 박자)
        { wait: 6000 },
        // ── 스토리 보강 v1: 4단계(발목 → 무릎 → 허리 → 어깨), 단계마다 화면 지문 + 속삭임 2줄 + 잔상. 연타 체험·엄마 목소리 깨어남·cut.6 대칭은 그대로.
        // ── 1단계 발목 (6~16초): 걸음이 절반으로 — 지나온 발자국에서 덩굴이 기어 와 양 발목을 감음, 1장 레버·2장 버튼판 잔상
        { mark: '2.ankle', actor: { id: 'hero', anim: 'walk_snow2' }, call: S => { c5(S).crumbs = 0.35; LIFE().breath(S, 'hero', { every: 950, var: 200, wind: -0.6, sz: 2, col: '#FFFFFF', edge: '#9AA6C0' }); return Promise.all([tw(api, 2000, 'snowK', 2)(S), tw(api, 2000, 'wind', 1.6)(S), tw(api, 2400, 'white', 0.35)(S), tw(api, 1800, 'spd', 0.5)(S),
          api.tween(2000, k => { S.cam.lead = lerp(34, 46, Math.sin(k * Math.PI / 2)); })]); } },
        { sfx: ['clock_wind', 'rustle'], call: S => { const c = c5(S), h = S.actors.hero; const back = c.prints.filter(p => p.x < h.x - 10 && p.x > h.x - 64).slice(-10).reverse().filter((p, i) => i % 2 === 0).slice(0, 4);
          back.forEach((p, i) => { p.ink = S.t5 + i * 10; c.hands.push({ x: p.x, t: S.t5 + 6 + i * 10, tx: i % 2 ? -4 : 5, ty: 1 + (i % 2) }); }); return tw(api, 1600, 'rise', 3)(S); } },
        { call: S => { c5(S).ghosts.push(Object.assign({ t: S.t5 }, G5(adult).lever)); }, sfx: 'piano_low', wait: 350 },
        { say: { who: 'hero', whisper: true, text: T.w[0], wy: 0.16, cps: 13 } },
        { call: S => { c5(S).ghosts.push(Object.assign({ t: S.t5 }, G5(adult).plate)); }, wait: 300 },
        { say: { who: 'hero', whisper: true, text: T.w[1], wy: 0.24, cps: 13 } },
        // ── 2단계 무릎 (16~26초): 멈칫 → 발밑을 봄 → 먹색이 무릎까지, 신발이 젖은 눈처럼 무거움. 3장 저울·4장 등불 잔상 → 재민의 돌아서는 뒷모습
        { mark: '3.knee', ambient: null, call: S => tw(api, 1100, 'spd', 0.15)(S) },
        { call: S => { const c = c5(S); c.spd = 0; const h = S.actors.hero; h.walk = null; S.cam.follow = null; c.crumbs = 0.08;
            S.cam.zoom = api.hk.view().L ? 2 : 1; S.cam.zoomAt = { x: h.x + 4, y: FLOOR - 24 }; S.cam.x = Math.max(0, h.x + 4 - api.hk.view().VW / 2); }, actor: { id: 'hero', anim: 'stop' }, wait: 380 }, // 멈칫(반응 지연) · 세로 화면은 잔상이 잘리지 않게 1배(port:1 규칙)
        { actor: { id: 'hero', anim: 'look_down' }, call: S => { LIFE().exhale(S, 'hero'); LIFE().breath(S, 'hero', null); }, wait: 500 }, // 발밑을 내려다봄 — 마지막 김, 숨 참음
        { sfx: 'strain', actor: { id: 'hero', anim: 'brace' }, cam: { shake: { amp: 1, ms: 300 } }, call: S => tw(api, 1300, 'rise', 9)(S) },
        { call: S => { c5(S).ghosts.push(Object.assign({ t: S.t5 }, G5(adult).scale)); }, sfx: 'creak_soft', wait: 450 },
        { call: S => { c5(S).ghosts.push(Object.assign({ t: S.t5 }, G5(adult).lamp)); }, wait: 300 },
        { say: { who: 'hero', whisper: true, text: T.w[2], wy: 0.16, cps: 13 } },
        { call: S => { c5(S).ghosts.push(Object.assign({ t: S.t5 }, G5(adult).jaemin)); }, sfx: 'heart', wait: 700 },
        { say: { who: 'hero', whisper: true, text: T.w[3], wy: 0.24, cps: 13 } },
        // 체험: 연타해서 발 빼기 — 누를수록 먹색이 더 올라와 허리에 닿음(억지)
        { mark: '4.mash', cam: { dark: 0.42, darkMs: 900, darkR: 0.6 }, call: S => { LIFE().breath(S, 'hero', { every: 520, var: 120, wind: -0.3, sz: 2, col: '#FFFFFF', edge: '#9AA6C0' }); } },
        { mash: { label: T.pull, n: 6, at: { actor: 'hero' }, onHit: (i, S, a) => {
          const h = S.actors.hero; h.fpsOver = Math.max(2.5, 9 - i * 1.3); a.anim(h, 'pull'); a.sfx('strain'); a.burst('dust', h.x - 4, FLOOR - 1, 3);
          const c = c5(S); c.rise = Math.min(15, 9 + i); S.cam.shake = 1; S.cam.shakeDecay = 0.05; } } },
        // ── 3단계 허리 (26~38초): 전지 통이 쇳덩이처럼 처짐 · 서윤의 지친 얼굴 → 엄마(윤 팀장)의 굳은 얼굴 · 노란(검은) 수첩이 떨어짐
        { mark: '5.waist', call: S => { const h = S.actors.hero; h.fpsOver = null; return tw(api, 900, 'rise', 15)(S); }, actor: { id: 'hero', anim: 'brace' }, sfx: 'clock_wind', cam: { shake: { amp: 1, ms: 1200 } } },
        { call: S => { c5(S).ghosts.push(Object.assign({ t: S.t5 }, G5(adult).seoyun)); }, sfx: 'heart', wait: 600 },
        { say: { who: 'hero', whisper: true, text: T.w[4], wy: 0.16, cps: 13 } },
        { call: S => { c5(S).ghosts.push(Object.assign({ t: S.t5 }, G5(adult).mom)); }, sfx: 'heart', wait: 500 },
        { actor: { id: 'hero', play: 'drop' }, cam: { shake: { amp: 1, ms: 250 } }, call: S => { const h = S.actors.hero; const b = S.props.book; b.x = h.x + 1; b.show = true; b.anim = 'once'; b.animT = window.PX.now; b.fps = 9; } },
        { sfx: 'book_drop', wait: 600 },
        { say: { who: 'hero', whisper: true, text: T.w[5], wy: 0.24, cps: 13 } },
        // ── 4단계 어깨 (38~48초): 먹색이 어깨까지 · 셋의 얼굴 잔상이 함께 흐려지고 빈 책상(빈 회의 탁자) · 소리가 물속처럼 가라앉음 → 웅크림 · 먹색 파도
        { mark: '6.shoulder', muffle: 3200, sfx: 'ink_swell', call: S => { const c = c5(S), G = G5(adult); ['jaemin', 'seoyun', 'mom', 'desk'].forEach((n, i) => c.ghosts.push(Object.assign({}, G[n], { dx: [26, -28, 50, 0][i], dy: [-4, -4, -2, -36][i], t: S.t5 + i * 6, life: 230, a: (G[n].a || 0.4) * 0.8 }))); return tw(api, 1600, 'rise', 22)(S); },
          cam: { shake: { amp: 1, ms: 1600 } } },
        { say: { who: 'hero', whisper: true, text: T.w[6], wy: 0.16, cps: 12 } },
        { say: { who: 'hero', whisper: true, text: T.w[7], wy: 0.24, cps: 11, shake: true } },
        { mark: '7.ink', cam: { shake: { amp: 2, ms: 2400 } }, actor: { id: 'hero', play: 'crouch' },
          call: S => { LIFE().breath(S, 'hero', null); return Promise.all([tw(api, 2200, 'ink', 0.55)(S), tw(api, 2200, 'white', 0.15)(S)]); } }, // 웅크리며 숨이 멎음
        { say: { who: 'hero', think: true, text: T.t2 } },
        { call: S => tw(api, 1300, 'ink', 1, k => k * k)(S), cam: { shake: { amp: 2, ms: 1300 } } },
        // ── 샷 6 (35~40초) 완전한 어둠과 정적 1.5초 → 째깍 → 어둠 속 웅크린 실루엣(어깨 떨림) → 가로등이 깜빡이며 호박빛 → 엄마 목소리(화면 밖) → 떨림이 멎음 → 늦게 고개를 듦
        //    다듬기 2: 목소리를 먼저 듣고(화면 밖) 반 박자 늦게 반응 — 감정의 정점은 '멈춤'으로. 공포 없음(그림자 손은 이미 사라짐).
        { mark: '8.wake', pad: null, ambient: null, trans: { type: 'fade', out: true, ms: 200, sfx: false } },
        { call: S => { c5(S).on = false; LIFE().breath(S, 'hero', null); }, stage: 'alley', actor: [{ id: 'hero', stage: 'alley', x: 200, anim: 'curl', face: 1 }], cam: { zoom: 0, x: 40, dark: 0, darkMs: 1 } },
        { wait: 1500 },
        { sfx: 'watch_tick', wait: 700 },
        { trans: { type: 'iris', out: false, ms: 2600, x: 200, y: 136, sfx: false }, ambient: 'wind', par: true,
          call: S => { LIFE().shiver(S, 'hero', 5); LIFE().breath(S, 'hero', { every: 900, var: 260, wind: -0.08 }); } }, // 울먹이는 짧은 숨 + 어깨 들썩임(눈물 없이)
        { wait: 900 },
        { light: [{ i: 0, a: 0.32, flicker: 700 }, { i: 1, a: 0.2, flicker: 700 }], sfx: 'tick', wait: 900 }, // 가로등이 깜빡깜빡 켜짐
        { say: { who: adult ? 'boss' : 'mom', name: T.momName, text: T.mom }, call: S => { LIFE().shiver(S, 'hero', false); LIFE().breath(S, 'hero', null); } }, // 목소리에 떨림·숨이 딱 멎음
        { wait: 450 }, // 반 박자 늦은 반응
        adult ? { cam: { zoom: { lv: 2, at: { x: 205, y: 132 } } }, call: S => { const h = S.actors.hero; h.fpsOver = 0.05; api.anim(h, 'curl_look'); } }
              : { cam: { zoom: { lv: 1, at: { x: 232, y: 128 } } }, call: S => { const h = S.actors.hero; h.fpsOver = 0.05; api.anim(h, 'curl_look'); LIFE().breath(S, 'mom', { every: 2600, var: 400 }); }, actor: { id: 'mom', show: true, walk: { to: 266, anim: 'walk', speed: 0.7, nowait: true } } },
        { wait: 1500 }, // 고개를 반쯤만 듦(curl_look 첫 칸에 머묾) — 끝까지 올려다보는 건 이어지는 real.b45.alley_mom '고개를 들자'에서
        { call: S => { LIFE().exhale(S, 'hero'); LIFE().breath(S, 'hero', { every: 2400, var: 400 });
            const L0 = S.stage.lights[0], L1 = S.stage.lights[1]; return api.tween(1400, k => { L0.a = 0.32 + 0.1 * k; L1.a = 0.2 + 0.12 * k; }); }, sfx: 'sigh', tint: { col: '#F2A65A', a: 0.06, ms: 1400 } }, // 길게 내쉰 김 + 호박빛이 조금 더 따뜻해짐
        { wait: 600 },
        { trans: { type: 'fade', out: true, ms: 1200 }, mark: 'end', end: true },
      ],
    };
  };
})();
