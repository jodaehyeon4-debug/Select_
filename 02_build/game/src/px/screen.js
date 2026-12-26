/* 선택: 마음이 머무는 갈래 — 픽셀 화면 계층: 배율·두 배치(L/P)·화면 밖 캔버스·루프·입력·글꼴 (기획 4.1·4.7·4.8)
 * 필드는 논리 해상도 W×H 캔버스에 1배로 그리고, 보이는 캔버스에 정수 배율 s로 옮긴다.
 * 창·얼굴·글자는 보이는 캔버스(기기 픽셀)에 직접 정수 단위로 찍는다:
 *   u = 창틀·얼굴창 한 칸(필드 칸의 절반 = '2배 촘촘', 9절), t = 글자 한 칸(필드 칸의 약 3/4 → 큰 글자). */
(function () {
  'use strict';
  const P = window.PX = window.PX || {};
  const PAL = P.PAL = {
    night: '#0F1424', lb: '#141A2B', n2: '#1E2540', navy: '#24304A', n3: '#34406A', n4: '#4A5A8A',
    pl0: '#2E2847', pl1: '#4B4470', pl2: '#6A5C8F', pl3: '#8E7FB0',
    sk1: '#5A6FA6', sk2: '#8FA3CF', sk3: '#C3CEDF',
    l0: '#A86B4C', l1: '#D08B5B', l2: '#F2A65A', l3: '#F7C77E', l4: '#FBE3A6', cream: '#FFF6E5',
    m0: '#2F4A3C', m1: '#4E6E52', m2: '#7FA67A', m3: '#A9C79A',
    p0: '#B98490', p1: '#E9B8B3', p2: '#F5D6CF',
    s0: '#F4D9B8', s1: '#E8C39E', s2: '#D9A97E', s3: '#A9785A', w0: '#5C4038', w1: '#7A5A48',
  };
  P.BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  P.bay = (x, y) => P.BAYER[(y & 3) * 4 + (x & 3)];
  P.reduced = false;
  try { P.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || /rm=1/.test(location.hash); } catch (e) { /* 무시 */ }

  // ───────── 배율 ─────────
  const cv = P.cv = document.getElementById('px');
  const ctx = P.ctx = cv.getContext('2d', { alpha: false });
  const field = P.field = document.createElement('canvas');
  P.fctx = field.getContext('2d');
  const over = P.over = document.createElement('canvas'); // 디더 전환용(필드 해상도)
  P.octx = over.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  P.clamp = clamp;
  P.resize = function () {
    const dpr = window.devicePixelRatio || 1;
    const vv = window.visualViewport; const cw = vv ? Math.min(window.innerWidth, vv.width) : window.innerWidth, ch = vv ? Math.min(window.innerHeight, vv.height) : window.innerHeight;
    const Wd = Math.round(cw * dpr), Hd = Math.round(ch * dpr);
    // v3 옆모습: 가로 = 논리 480×270(16:9) 기준 정수 배율(남는 폭·높이는 하늘·들판을 더 보여 줌),
    // 세로 = 같은 장면을 위 띠(SH)에 가로로 잘라 보여 주고 대화·선택창은 그 아래.
    const L = Hd <= Wd * 1.15;
    // v3.2: 가로 = 기획 480×270 기준 비율(정수 배율, 1024×576 → 512×288, 1366×768 → 455×256, 1920×1080 → 480×270)
    //       세로 = 폭 250 기준, 장면 띠 SH 위 + 카드·대화창 아래
    let s, W, H, SH;
    if (L) { s = Math.max(1, Math.floor(Math.min(Wd / 336, Hd / 189))); W = clamp(Math.floor(Wd / s), 336, 400); H = clamp(Math.floor(Hd / s), 189, 225); SH = H; }
    else { s = Math.max(1, Math.floor(Wd / 250)); W = clamp(Math.floor(Wd / s), 250, 375); H = clamp(Math.floor(Hd / s), 340, 900); SH = s > 1 ? clamp(Math.round(H * 0.52), 170, 240) : clamp(H - 440, 200, 300); }
    // 글자 칸 t: 화면에서 실제 약 30px(글자 12칸 × t)이 되게. 높이가 낮은 가로 휴대전화는 약 20px(안내 판·도감 글이 겹치지 않게)
    const t = L ? Math.max(2, Math.round((ch < 480 ? 1.7 : 2.5) * dpr), Math.round(s * 0.9)) : Math.max(2, Math.round(s * 0.9), Math.round(2 * dpr));
    // 장면 띠 기준: 본선(띠 y=160)이 안전 구역(가로 0.40H~0.92H / 세로 장면 띠의 0.30~0.95) 안 위쪽에 오게
    const main = L ? Math.round(H * 0.40) + 50 : Math.round(SH * 0.55);
    Object.assign(P, { dpr, Wd, Hd, s, W, H, SH, BY0: main - 160, BY: main - 160, layout: L ? 'L' : 'P', t, u: Math.max(1, Math.round(t / 2)) });
    P.ox = Math.floor((Wd - W * s) / 2); P.oy = Math.floor((Hd - H * s) / 2);
    cv.width = Wd; cv.height = Hd; cv.style.width = (Wd / dpr) + 'px'; cv.style.height = (Hd / dpr) + 'px';
    field.width = W; field.height = H; over.width = W; over.height = H;
    ctx.imageSmoothingEnabled = false; P.fctx.imageSmoothingEnabled = false;
    if (P.onResize) P.onResize();
  };
  window.addEventListener('resize', () => P.resize());
  window.addEventListener('orientationchange', () => setTimeout(() => P.resize(), 120));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => P.resize());
  P.fx = x => P.ox + x * P.s; // 필드 x → 화면 x
  P.fy = y => P.oy + y * P.s;

  // ───────── 루프(고정 타임스텝 60Hz 갱신 + rAF 그리기) ─────────
  P.now = 0; P.tasks = []; // 매 갱신마다 부르는 함수들(애니메이션 트윈)
  let acc = 0, last = 0;
  P.tween = (ms, fn, ease) => new Promise(res => {
    if (P.reduced && ms > 0) ms = Math.min(ms, 1);
    const t0 = P.now; const task = () => { const k = (ms && !P.fast) ? Math.min(1, (P.now - t0) / ms) : 1; fn(ease ? ease(k) : k); if (k >= 1) { res(); return false; } return true; };
    P.tasks.push(task);
  });
  P.wait = ms => P.tween(ms, () => { });
  P.ease = { out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k, io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2 };
  function frame(ts) {
    if (!last) last = ts;
    let dt = Math.min(250, ts - last); last = ts;
    requestAnimationFrame(frame); // 먼저 다음 칸을 예약: 한 칸에서 오류가 나도 화면이 멈추지 않게(오류는 콘솔에 남김)
    if (!document.hidden && !P.frozen) {
      acc += dt;
      try {
        while (acc >= 1000 / 60) { acc -= 1000 / 60; P.now += 1000 / 60; P.tasks = P.tasks.filter(f => f() !== false); if (P.update) P.update(); }
        P.draw();
      } catch (e) { if (!P._errOnce) { P._errOnce = 1; console.error('frame', e && e.stack || e); } acc = 0; }
    }
  }
  P.start = () => requestAnimationFrame(frame);
  /** 시험용: 시간을 멈추고 ms만큼 고정 타임스텝으로 진행해 그림(스크린숏 프레임 찍기) */
  P.stepTime = async ms => { for (let i = 0; i < Math.round(ms / (1000 / 60)); i++) { P.now += 1000 / 60; P.tasks = P.tasks.filter(f => f() !== false); if (P.update) P.update(); await new Promise(r => setTimeout(r, 0)); } P.draw(); };

  // ───────── 그리기 순서 ─────────
  P.hits = []; P.draw = function () {
    const c = ctx;
    c.fillStyle = PAL.lb; c.fillRect(0, 0, P.Wd, P.Hd);
    letterStars();
    P.fctx.clearRect(0, 0, P.W, P.H);
    if (P.scene && P.scene.field) P.scene.field(P.fctx);
    if (P.postField) P.postField(P.fctx); // 회색조·기기 테두리·전환(real.js)
    c.drawImage(field, 0, 0, P.W, P.H, P.ox, P.oy, P.W * P.s, P.H * P.s);
    P.hits = [];
    if (P.scene && P.scene.ui) P.scene.ui(c);
    if (P.drawKit) P.drawKit(c);
    if (P.fade) { drawFade(); c.drawImage(over, 0, 0, P.W, P.H, P.ox, P.oy, P.W * P.s, P.H * P.s); }
  };
  function letterStars() { // 레터박스: 남색 바탕에 드문 별 점(흰색 금지)
    if (P.ox <= 0 && P.oy <= 0) return;
    const c = ctx, s = P.s; c.fillStyle = PAL.n4;
    for (let i = 0; i < 40; i++) { const x = (i * 197) % P.Wd, y = (i * 113) % P.Hd; if (x > P.ox && x < P.ox + P.W * s && y > P.oy && y < P.oy + P.H * s) continue; c.fillRect(x - x % s, y - y % s, s, s); }
  }
  // 디더 페이드(필드 칸 단위, 팔레트 색만). P.fade = {k:0..1, mode:'dither'|'diamond', color}
  function drawFade() {
    const f = P.fade, W = P.W, H = P.H, o = P.octx; o.clearRect(0, 0, W, H); if (f.k <= 0) return;
    o.fillStyle = f.color || PAL.lb;
    if (f.k >= 1) { o.fillRect(0, 0, W, H); return; }
    const cx = W / 2, cy = H / 2;
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      let v;
      if (f.mode === 'diamond') { const d = Math.abs(x - cx) / W + Math.abs(y - cy) / H; v = f.k * 1.25 - d * 1.2 + P.bay(x >> 1, y >> 1) / 16 * 0.2; v = v > 0.1 ? 1 : 0; }
      else { // 왼쪽에서 오른쪽으로 쓸고 지나가는 막(광차가 가는 쪽). 닫을 때는 왼쪽부터 덮고, 열 때는 왼쪽부터 걷힘. 가장자리만 비스듬한 계단으로
        const e = (x + (H - y) * 0.35) / (W + H * 0.35), b = P.bay(x >> 1, y >> 1) / 16 * 0.07; v = f.open ? (e > (1 - f.k) * 1.07 - b ? 1 : 0) : (e < f.k * 1.07 - b ? 1 : 0); }
      if (v) o.fillRect(x, y, 2, 2);
    }
  }
  P.fadeTo = (k1, ms, mode, color) => { const k0 = P.fade ? P.fade.k : 0; P.fade = { k: k0, mode: mode || 'dither', color, open: k1 < k0 }; return P.tween(ms, k => { P.fade.k = k0 + (k1 - k0) * k; }).then(() => { if (k1 <= 0) P.fade = null; }); };

  // ───────── 입력 ─────────
  P.hit = (x, y, w, h, fn, id) => { P.hits.push({ x, y, w, h, fn, id }); };
  // 포인터(마우스·터치·펜 통합): 누른 자리에서 떼면 탭(첫 탭에 바로 실행), 옆으로 끌면 스와이프.
  // 맞는 칸은 그림보다 넉넉하게: 화면에서 최소 44 CSS px.
  let down = null;
  function findHit(x, y) {
    for (let i = P.hits.length - 1; i >= 0; i--) { const h = P.hits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h; }
    const min = 44 * P.dpr; let best = null, bd = Infinity;
    for (let i = P.hits.length - 1; i >= 0; i--) {
      const h = P.hits[i]; const ew = Math.max(0, (min - h.w) / 2), eh = Math.max(0, (min - h.h) / 2);
      if (x >= h.x - ew && x < h.x + h.w + ew && y >= h.y - eh && y < h.y + h.h + eh) { const d = Math.hypot(x - (h.x + h.w / 2), y - (h.y + h.h / 2)); if (d < bd) { bd = d; best = h; } }
    }
    return best;
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * P.dpr, (e.clientY - r.top) * P.dpr]; };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); if (!e.isPrimary) return;
    try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
    const [x, y] = pos(e); down = { x, y, t: performance.now(), id: e.pointerId }; P.lastPointer = e.pointerType || 'mouse';
    if (P.onGesture) P.onGesture();
  });
  cv.addEventListener('pointerup', e => {
    e.preventDefault(); if (!down || e.pointerId !== down.id) return;
    const [x, y] = pos(e); const dx = x - down.x, dy = y - down.y; const d0 = down; down = null;
    const swipe = 40 * P.dpr;
    if (Math.abs(dx) > swipe && Math.abs(dx) > Math.abs(dy) * 1.3) { if (P.onSwipe) P.onSwipe(dx < 0 ? 1 : -1); return; }
    if (Math.hypot(dx, dy) > 24 * P.dpr) return; // 끌다 만 것은 무시
    const h = findHit(d0.x, d0.y);
    if (h) { h.fn(); return; }
    if (P.onTap) P.onTap();
  });
  cv.addEventListener('pointercancel', () => { down = null; });
  // 마우스 올림 = 커서 이동(카드 미리 보기)
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || down) return; const [x, y] = pos(e); const h = findHit(x, y); if (P.onHover) P.onHover(h ? h.id : null); });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  P.findHit = findHit;
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'nickIn') return; // 별명 입력 중에는 게임 키가 먹지 않음
    let k = e.key;
    const game = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter', 'Tab', 'Escape', 'z', 'Z', 'x', 'X', 'm', 'M', 'a', 'A', 'd', 'D'];
    if (game.indexOf(k) < 0) return;
    e.preventDefault();
    if (e.repeat) return; // 꾹 누름 반복으로 여러 쪽이 넘어가지 않게
    if (k === 'Tab') k = e.shiftKey ? 'ShiftTab' : 'Tab';
    if (k === 'x' || k === 'X') k = 'Escape';
    if (k === 'm' || k === 'M') k = 'Settings';
    if (k === 'z' || k === 'Z' || k === ' ') k = 'Enter';
    if (k === 'a' || k === 'A') k = 'ArrowLeft'; // A/D = ←/→ (15절)
    if (k === 'd' || k === 'D') k = 'ArrowRight';
    P.lastInput = 'key'; if (P.onGesture) P.onGesture();
    if (P.onKey) P.onKey(k);
  });

  // ───────── 글꼴: 빌드 때 만든 갈무리11 비트맵 아틀라스(tools/glyph_atlas.py)에서 복사만 함 ─────────
  // 실행 중 글꼴 래스터를 쓰지 않으므로 기기·운영체제의 글자 굵힘·부드럽게 처리와 상관없이 같은 모양('개'·'깬' 틈 유지)
  const GA = window.GLYPHS || null; let gimg = null; const cache = new Map();
  P.glyphsReady = () => new Promise(res => { if (!GA) { res(); return; } const im = new Image(); im.onload = () => { gimg = im; res(); }; im.src = GA.img; });
  function glyph(ch, bold, color) {
    const key = ch + (bold ? 'B' : 'R') + color; let g = cache.get(key); if (g) return g;
    const t = GA && ((bold && GA.tab.B[ch]) || GA.tab.R[ch]);
    if (!t || !gimg) { // 아틀라스에 없는 글자(있으면 안 됨): 빈 칸으로 — 대체 글꼴로 그리지 않음
      if (!P._missWarn) { P._missWarn = 1; console.warn('글자 아틀라스에 없는 글자:', ch); }
      g = { cv: null, w: ch === ' ' ? 5 : 12 }; cache.set(key, g); return g;
    }
    const w = t[2], out = document.createElement('canvas'); out.width = w; out.height = 15; const oc = out.getContext('2d');
    oc.drawImage(gimg, t[0], t[1], w, 15, 0, 0, w, 15); oc.globalCompositeOperation = 'source-in'; oc.fillStyle = color; oc.fillRect(0, 0, w, 15);
    g = { cv: out, w }; cache.set(key, g); return g;
  }
  P.LINE = 14; // 글줄 간격(글자 칸)
  P.measure = (str, bold) => { let w = 0; for (const ch of String(str)) w += glyph(ch, bold, '#ffffff').w; return w; };
  /** 화면 픽셀 (x,y)에 글자를 k배로. outline: 둘레 색(제목용) */
  P.text = (c, str, x, y, k, color, bold, opt) => {
    opt = opt || {}; x = Math.round(x); y = Math.round(y);
    if (P.ink && !opt.outline && !opt.shadow) color = P.INKT[color] || color; // 종이 위 글(kit.js onPaper): 밝은 글자색 → 먹색 계열
    if (opt.outline) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) P.text(c, str, x + dx * k, y + dy * k, k, opt.outline, bold);
    if (opt.shadow) P.text(c, str, x + k, y + k, k, opt.shadow, bold);
    let cx = x;
    for (const ch of String(str)) { const g = glyph(ch, bold, color); if (g.cv && ch !== ' ') c.drawImage(g.cv, 0, 0, g.cv.width, 15, cx, y, g.cv.width * k, 15 * k); cx += g.w * k; }
    return cx - x;
  };
  /** 어절 단위 줄바꿈(어절이 한 줄보다 길 때만 글자 단위). max는 글자 칸(1배) 기준 */
  P.wrap = (str, max, bold) => {
    const out = [];
    String(str).split('\n').forEach(par => {
      let line = '';
      par.split(/\s+/).filter(Boolean).forEach(word => {
        const cand = line ? line + ' ' + word : word;
        if (P.measure(cand, bold) <= max) { line = cand; return; }
        if (line) out.push(line);
        if (P.measure(word, bold) <= max) { line = word; return; }
        line = '';
        for (const ch of word) { if (P.measure(line + ch, bold) > max) { out.push(line); line = ch; } else line += ch; }
      });
      out.push(line);
    });
    return out;
  };
  P.fontsReady = () => P.glyphsReady();

  // ───────── 그림(아틀라스) ─────────
  P.img = null; P.F = {};
  P.loadAtlas = () => new Promise(res => {
    const A = window.ATLAS; P.F = A.frames; const im = new Image(); im.onload = () => { P.img = im; const ac = document.createElement('canvas'); ac.width = im.width; ac.height = im.height; const x = ac.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); P.atlasCtx = x; res(); }; im.src = A.img;
  });
  /** 필드 캔버스에 스프라이트(이름, 칸 번호). 발 가운데(x, y) 기준. opt: {frames:n, flip, shear(줄당 x 밀기)} */
  P.spr = (c, name, x, y, opt) => {
    opt = opt || {}; const f = P.F[name]; if (!f) return;
    const n = opt.frames || 1, fw = Math.floor(f[2] / n), fi = (opt.frame || 0) % n;
    const sx = f[0] + fi * fw, sy = f[1], h = opt.h || f[3], top = opt.top || 0;
    const dx = Math.round(x - fw / 2), dy = Math.round(y - h);
    if (opt.shear) { // 사선 달리기: 줄마다 x를 밀어 기울임(회전 없이 픽셀 그대로)
      for (let r = 0; r < h; r += 2) { const off = Math.round((h - r) * opt.shear); c.drawImage(P.img, sx, sy + top + r, fw, 2, dx + off, dy + r, fw, 2); }
      return;
    }
    if (opt.flip) { c.save(); c.translate(dx + fw, dy); c.scale(-1, 1); c.drawImage(P.img, sx, sy + top, fw, h, 0, 0, fw, h); c.restore(); }
    else c.drawImage(P.img, sx, sy + top, fw, h, dx, dy, fw, h);
  };
  /** 화면 캔버스에 k배로(얼굴창) */
  P.sprK = (c, name, x, y, k, crop) => { const f = P.F[name]; if (!f) return; const h = crop ? Math.min(crop, f[3]) : f[3]; c.drawImage(P.img, f[0], f[1], f[2], h, Math.round(x), Math.round(y), f[2] * k, h * k); };
})();
