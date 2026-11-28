/* 선택: 마음이 머무는 갈래 — 컷신 재생 장치(자체 타임라인, 외부 라이브러리 없음)
 * cut.N = {id, title, shots:[{dur, cam, layers, fade, grade, shake, audio, lines}], handoff?}
 *  · 시간은 P.now(고정 60Hz) 기준 → MDG_TEST.step 으로 프레임을 정확히 찍을 수 있음
 *  · 값 = 숫자 또는 키프레임 [[초, 값], …](샷 안 시간, 선형 보간) 또는 {k:[[초,값]…], ease:'io'|'in'|'out'}
 *  · 세계 캔버스(CW×CH, 필드 1배)에 겹을 그린 뒤 카메라(zoom·cx·cy·흔들림)로 필드에 옮김. 위치는 정수로 반올림,
 *    스프라이트 확대는 정수 배율(k). 줌 중간값만 최근접 확대.
 *  · 겹(layers) type: bg(현실 배경 키) · rect · sprite(아틀라스 이름, 없으면 fallback 자리그림) · monitor · mosaic(스프라이트 픽셀화 → 다른 그림)
 *    · drop(떨어지는 소품) · snowroad(눈길 시차 3겹 + 걷는 사람 + 발자국) · snow(눈 입자 3단) · hands(발자국에서 먹색 그림자 손)
 *    · ghosts(지나온 장치 잔상) · wave(먹색 파도 잠식) · reveal(가운데 빛으로 배경 드러남) · text(가운데 글)
 *  · fade {color, k} 디더 덮기 / grade {color, k} 팔레트 보간(픽셀마다 그 색으로) / shake 진폭(px)
 *  · audio {sfx:[[초, 이름]], music:[[초, 곡|null]], mute:[시작, 끝], lowpass:[시작, 끝]}(로우패스는 지금 음악 음량을 줄이는 것으로 대신)
 *  · lines [{t, dur, who, text}] 대사 0~2줄('{별명}' 치환). 대본 키 'cut.N' 의 쪽이 있으면 그 글이 차례로 덮어씀
 *  · 건너뛰기: 탭·키 두 번(1.5초 안)
 * 그림 교체: images/px/cut/<이름>.png 를 넣고 JSON 의 sprite.name 을 그 이름으로 — 없으면 fallback 이 그려짐. */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL;
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const EASE = { lin: k => k, io: k => P.ease.io(k), in: k => P.ease.in(k), out: k => P.ease.out(k) };
  const INK = '#17141F', INK2 = '#262033';
  /** 키프레임 값 */
  function kf(v, t, dflt) {
    if (v == null) return dflt;
    if (typeof v === 'number' || typeof v === 'string') return v;
    let arr = v, ease = EASE.lin;
    if (!Array.isArray(v)) { arr = v.k; ease = EASE[v.ease] || EASE.lin; }
    if (!arr.length) return dflt;
    if (t <= arr[0][0]) return arr[0][1];
    for (let i = 1; i < arr.length; i++) if (t <= arr[i][0]) { const a = arr[i - 1], b = arr[i]; const k = ease((t - a[0]) / Math.max(1e-6, b[0] - a[0])); return typeof a[1] === 'number' ? a[1] + (b[1] - a[1]) * k : (k < 0.5 ? a[1] : b[1]); }
    return arr[arr.length - 1][1];
  }
  /** 적분(걷기 속도 → 거리): ∫0..t kf(v) */
  function integ(v, t, step) { step = step || 1 / 30; let s = 0; for (let x = 0; x < t; x += step) s += kf(v, x, 1) * Math.min(step, t - x); return s; }
  const CUT = P.CUT = { cur: null };
  let wc = null, tc = null;
  const canvas = (cv, w, h) => { if (!cv || cv.width !== w || cv.height !== h) { cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').imageSmoothingEnabled = false; } return cv; };

  // ───────── 스프라이트(아틀라스 이름 / 자리그림) ─────────
  function sprInfo(name) {
    if (!name) return null;
    if (name.startsWith('actor:')) { const sp = P.REAL.actorSpr(name.slice(6)); return sp && { src: sp.cv || P.img, f: P.F[sp.name], frames: 4 }; }
    if (name === 'guide') return { src: P.img, f: P.F.v2_p_master_idle4, frames: 4 };
    if (name === 'driver') { const cv = P.driverCanvas(); return { src: cv, f: [0, 0, cv.width, cv.height], frames: 1, own: true }; }
    const f = P.F[name]; if (!f) return null; return { src: P.img, f, frames: /_idle4|_walk4/.test(name) ? 4 : /_walk8/.test(name) ? 8 : 1 };
  }
  function drawSpr(c, info, x, y, frame, k, flip, alpha) { // 발 가운데(x,y), 정수 배율 k
    if (!info || !info.f) return;
    const f = info.f, n = info.frames, fw = Math.floor(f[2] / n), fi = ((frame | 0) % n + n) % n;
    const sx = info.own ? fi * fw : (info.src === P.img ? f[0] : 0) + fi * fw, sy = info.own ? 0 : (info.src === P.img ? f[1] : 0);
    const w = fw * k, h = f[3] * k, dx = Math.round(x - w / 2), dy = Math.round(y - h);
    if (alpha != null && alpha < 1) c.globalAlpha = Math.max(0, alpha);
    if (flip) { c.save(); c.translate(dx + w, dy); c.scale(-1, 1); c.drawImage(info.src, sx, sy, fw, f[3], 0, 0, w, h); c.restore(); }
    else c.drawImage(info.src, sx, sy, fw, f[3], dx, dy, w, h);
    c.globalAlpha = 1;
  }

  // ───────── 겹 그리기 ─────────
  const LAYER = {
    bg(c, L, t, S) { const R = P.REAL; const keep = { bg: R.bg, props: R.props, actors: R.actors, hide: R.hide };
      R.bg = L.key; R.props = L.props || []; R.actors = L.actors || []; R.hide = null;
      if (L.actors && L.actors.length) R.drawScene(c); else { R.drawBg(c, L.key); R.drawDeskFront(c, L.key, R.props); }
      Object.assign(R, keep); },
    rect(c, L, t, S) { const a = kf(L.alpha, t, 1); if (a <= 0) return; c.globalAlpha = a; px(c, kf(L.x, t, 0) * S.W, kf(L.y, t, 0) * S.H, kf(L.w, t, 1) * S.W, kf(L.h, t, 1) * S.H, L.color || '#000'); c.globalAlpha = 1; },
    sprite(c, L, t, S) {
      const info = sprInfo(L.name) || sprInfo(L.fallback); const fps = L.fps || 4;
      const frame = L.walk ? integ(L.walk, t) * fps : t * fps * (L.anim === false ? 0 : 1);
      drawSpr(c, info, kf(L.x, t, 0.5) * S.W, kf(L.y, t, 0.8) * S.H, frame, L.k || 1, L.flip, kf(L.alpha, t, 1));
    },
    monitor(c, L, t, S) { // 책상 위 모니터(자리그림): 푸른 빛 + 가운데 노란 5호차 아이콘
      const x = Math.round(kf(L.x, t, 0.5) * S.W), y = Math.round(kf(L.y, t, 0.6) * S.H), w = L.w || 34, h = L.h || 22;
      px(c, x - w / 2 - 2, y - h - 2, w + 4, h + 4, INK); const glow = kf(L.glow, t, 1);
      px(c, x - w / 2, y - h, w, h, glow > 0.5 ? '#5C86B8' : '#2E4468'); for (let yy = 0; yy < h; yy += 2) px(c, x - w / 2, y - h + yy, w, 1, glow > 0.5 ? '#6F98C8' : '#33507A');
      px(c, x - 3, y + 2, 6, 3, INK); px(c, x - 8, y + 5, 16, 2, INK);
      if (kf(L.icon, t, 0) > 0.5) { const ix = x - 5, iy = y - Math.round(h / 2) - 3; px(c, ix, iy, 10, 5, '#F2C94C'); px(c, ix + 1, iy + 5, 2, 2, INK); px(c, ix + 7, iy + 5, 2, 2, INK); px(c, ix + 3, iy - 2, 4, 2, '#F2C94C'); }
    },
    mosaic(c, L, t, S) { // 한 스프라이트를 픽셀 덩이 b 로 거칠게 → from/to 사이 디더 섞기(정수 배율)
      const b = Math.max(1, Math.round(kf(L.block, t, 1))); const mix = kf(L.mix, t, 0); const k = L.k || 3;
      const A = sprInfo(L.from) || sprInfo(L.fallbackFrom), B = sprInfo(L.to) || sprInfo(L.fallbackTo); if (!A) return;
      const fwA = Math.floor(A.f[2] / A.frames), w = Math.max(fwA, B ? Math.floor(B.f[2] / B.frames) : 0) * k + 8, h = Math.max(A.f[3], B ? B.f[3] : 0) * k + 8;
      tc = canvas(tc, w, h); const x = tc.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, w, h);
      const one = (info, frame) => { const q = document.createElement('canvas'); q.width = w; q.height = h; const qc = q.getContext('2d'); qc.imageSmoothingEnabled = false; drawSpr(qc, info, w / 2, h - 4, frame, k, L.flip); return q; };
      const qa = one(A, Math.floor(t * 4)), qb = B ? one(B, Math.floor(t * 4)) : null;
      const pix = (q) => { if (b <= 1) return q; const sw = Math.ceil(w / b), sh = Math.ceil(h / b); const s1 = document.createElement('canvas'); s1.width = sw; s1.height = sh; const s1c = s1.getContext('2d'); s1c.imageSmoothingEnabled = false; s1c.drawImage(q, 0, 0, sw, sh); const s2 = document.createElement('canvas'); s2.width = w; s2.height = h; const s2c = s2.getContext('2d'); s2c.imageSmoothingEnabled = false; s2c.drawImage(s1, 0, 0, sw * b, sh * b); return s2; };
      const pa = pix(qa), pb = qb ? pix(qb) : null;
      x.drawImage(pa, 0, 0);
      if (pb && mix > 0) { // 4×4 디더로 바꿔 그림(반투명 대신)
        const da = x.getImageData(0, 0, w, h), db = pb.getContext('2d').getImageData(0, 0, w, h);
        for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if ((P.bay(xx, yy) + 0.5) / 16 < mix) { const i = (yy * w + xx) * 4; for (let j = 0; j < 4; j++) da.data[i + j] = db.data[i + j]; }
        x.putImageData(da, 0, 0);
      }
      const cx = Math.round(kf(L.x, t, 0.5) * S.W), cy = Math.round(kf(L.y, t, 0.8) * S.H);
      c.drawImage(tc, cx - Math.round(w / 2), cy - h + 4);
    },
    drop(c, L, t, S) { // 위에서 떨어지는 소품(모자·수첩): 6칸 단계로 내려옴
      const t0 = L.t0 || 0, d = L.dur || 1; if (t < t0) return; const k = Math.min(1, (t - t0) / d); const st = Math.floor(k * (L.steps || 6)) / (L.steps || 6);
      const x = kf(L.x, t, 0.5) * S.W, y0 = kf(L.y0, t, 0) * S.H, y1 = kf(L.y1, t, 0.5) * S.H; const y = Math.round(y0 + (y1 - y0) * EASE.out(st));
      const info = sprInfo(L.name); if (info) { drawSpr(c, info, x, y, 0, L.k || 1); return; }
      const k2 = L.k || 1; if (L.shape === 'hat') { px(c, x - 6 * k2, y - 3 * k2, 12 * k2, 2 * k2, C.navy); px(c, x - 4 * k2, y - 7 * k2, 8 * k2, 4 * k2, C.navy); px(c, x - 4 * k2, y - 5 * k2, 8 * k2, k2, C.l2); }
      else { px(c, x - 4 * k2, y - 3 * k2, 8 * k2, 3 * k2, '#F2C94C'); px(c, x - 4 * k2, y - k2, 8 * k2, k2, '#C79A2E'); }
    },
    snowroad(c, L, t, S) { // 눈길 시차 3겹(원경 0.2 · 중경 1.0 · 전경 1.4) + 걷는 사람(걷기 배속) + 발자국
      const W = S.W, H = S.H; const scroll = integ(L.walk, t) * (L.speed || 34); S.scroll = scroll;
      const tone = L.tone || 'storm';
      px(c, 0, 0, W, H, tone === 'storm' ? '#9AA3B2' : '#C9B8D8'); for (let y = 0; y < H * 0.5; y += 3) for (let x = (y / 3 & 1); x < W; x += 2) px(c, x, y, 1, 1, '#A9B1BE');
      const far = scroll * 0.2, gy = Math.round(H * 0.58);
      for (let x = 0; x < W; x++) { const wx = x + far; const hgt = 18 + Math.sin(wx * 0.021) * 9 + Math.sin(wx * 0.057) * 4; px(c, x, gy - hgt, 1, hgt, '#6E7787'); }
      for (let i = -1; i < W / 70 + 2; i++) { const wx = Math.floor(far / 70) * 70 + i * 70; const x = Math.round(wx - far); px(c, x, gy - 46, 2, 46, '#4F5766'); px(c, x - 6, gy - 42, 14, 1, '#4F5766'); }
      // 중경: 눈밭 + 침목처럼 이어지는 보도블록 선
      px(c, 0, gy, W, H - gy, '#E6ECF2'); const mid = scroll;
      for (let i = -1; i < W / 14 + 2; i++) { const x = Math.round(Math.floor(mid / 14) * 14 + i * 14 - mid); px(c, x, gy + Math.round((H - gy) * 0.45), 8, 2, '#C3CBD6'); }
      px(c, 0, gy + Math.round((H - gy) * 0.40), W, 1, '#D2D9E2'); px(c, 0, gy + Math.round((H - gy) * 0.62), W, 1, '#D2D9E2');
      // 발자국(세계 x 10칸마다)
      const fx0 = Math.round(W * (L.wx || 0.42)), fy = Math.round(H * (L.wy || 0.8)); S.walker = { x: fx0, y: fy };
      S.prints = [];
      for (let wx = Math.floor((scroll - fx0) / 10) * 10; wx < scroll; wx += 10) { const x = Math.round(wx - scroll + fx0); if (x < -4 || x > fx0 - 4) continue; const odd = Math.round(wx / 10) & 1; px(c, x - 2, fy - 1 + (odd ? -2 : 0), 4, 2, '#AEB8C6'); S.prints.push({ x, y: fy - 1 + (odd ? -2 : 0) }); }
      // 걷는 사람(걷기 배속에 맞춘 칸)
      const info = sprInfo(L.name) || sprInfo(L.fallback || 'actor:me'); const fr = integ(L.walk, t) * (L.fps || 6);
      const crouch = kf(L.crouch, t, 0); const bob = kf(L.walk, t, 1) > 0.05 ? (Math.floor(fr) % 2) : 0;
      if (crouch > 0.5) drawSpr(c, info, fx0, fy + 6, 0, 1, false); else drawSpr(c, info, fx0, fy - bob, fr, 1, false);
      if (crouch > 0.5) px(c, fx0 - 8, fy - 6, 16, 6, '#E6ECF2');
      // 목도리(뒤로 펄럭: 진행 방향 뒤)
      const sc = Math.floor(t * 8) % 3; px(c, fx0 - 7 - sc, fy - 22 + (crouch > 0.5 ? 10 : 0), 5 + sc, 2, '#6F8E5E');
      // 전경 눈더미(1.4배)
      const near = scroll * 1.4; for (let x = 0; x < W; x++) { const wx = x + near; const hgt = Math.max(0, 7 + Math.sin(wx * 0.05) * 5 + Math.sin(wx * 0.013) * 4); px(c, x, H - hgt, 1, hgt, '#F4F7FA'); }
    },
    snow(c, L, t, S) { // 눈 입자 3단: 1px 미세 · 2×2 대각선 폭설 · 3×3 큰 송이(반투명)
      const W = S.W, H = S.H; const d = kf(L.density, t, 1); const wind = kf(L.wind, t, 1);
      const lv = [[1, 70, 10, 18, '#FFFFFF', 1], [2, 46, 46, 34, '#F4F7FA', 1], [3, 14, 70, 48, '#FFFFFF', 0.6]];
      lv.forEach(([sz, n, vx, vy, col, a], li) => {
        const cnt = Math.round(n * d); c.globalAlpha = a; c.fillStyle = col;
        for (let i = 0; i < cnt; i++) { const x = ((hash(i, 11 + li) * (W + 40) - t * vx * wind - (S.scroll || 0) * (li * 0.4)) % (W + 40) + W + 40) % (W + 40) - 20; const y = ((hash(i, 29 + li) * (H + 20) + t * vy) % (H + 20)) - 10; c.fillRect(Math.round(x), Math.round(y), sz, sz); }
        c.globalAlpha = 1;
      });
    },
    hands(c, L, t, S) { // 지나온 발자국에서 먹색 그림자 손이 자라 발목을 감쌈(얼굴·괴물 없음)
      const g = kf(L.grow, t, 0); if (g <= 0 || !S.prints || !S.walker) return; const wk = S.walker;
      const list = S.prints.slice(-(L.n || 8));
      list.forEach((p, i) => {
        const k = Math.max(0, Math.min(1, g * 1.4 - (list.length - 1 - i) * 0.08)); if (k <= 0) return;
        const tx = wk.x - 3 + (i % 2) * 6, ty = wk.y - 4 - Math.round(kf(L.climb, t, 0) * 10); const steps = 14;
        for (let s = 0; s <= steps * k; s++) { const q = s / steps; const x = p.x + (tx - p.x) * q + Math.round(Math.sin(q * 6 + t * 3 + i) * 2 * (1 - q)); const y = p.y - Math.sin(q * Math.PI) * 10 * (1 - q * 0.3) + (ty - p.y) * q; px(c, x, y, 2, 2, s % 3 ? INK : INK2); }
        if (k > 0.9) { px(c, tx - 2, ty - 2, 5, 2, INK); px(c, tx - 2, ty - 4, 1, 2, INK); px(c, tx, ty - 5, 1, 3, INK); px(c, tx + 2, ty - 4, 1, 2, INK); } // 손가락 끝(실루엣)
      });
    },
    ghosts(c, L, t, S) { // 지나온 장치 잔상: 0.5초씩 번갈아(알파 0.25, 흑백)
      const items = L.items || []; (L.at || []).forEach((t0, i) => { if (t < t0 || t > t0 + 0.5) return; const nm = items[i % items.length]; const info = sprInfo(nm); c.globalAlpha = 0.25;
        if (info) drawSpr(c, info, S.W * (0.62 + (i % 2) * 0.16), S.H * 0.62, 0, 1, false, 0.25); else px(c, S.W * 0.65, S.H * 0.4, 20, 26, '#5A5A66');
        c.globalAlpha = 1; });
    },
    wave(c, L, t, S) { // 아래·양옆에서 조여 오는 먹색 픽셀 파도(12단계)
      const k0 = kf(L.k, t, 0); if (k0 <= 0) return; const k = Math.floor(k0 * 12) / 12; const W = S.W, H = S.H;
      for (let x = 0; x < W; x += 2) { const hgt = Math.round(k * H * 1.15 + Math.sin(x * 0.09 + t * 2) * 6 + Math.sin(x * 0.031) * 8); if (hgt > 0) px(c, x, H - hgt, 2, hgt, INK); }
      for (let y = 0; y < H; y += 2) { const w = Math.round(k * W * 0.62 + Math.sin(y * 0.11 + t * 2.4) * 5); if (w > 0) { px(c, 0, y, w, 2, INK); px(c, W - w, y, w, 2, INK); } }
    },
    reveal(c, L, t, S) { // 어둠 가운데서 둥근 빛이 퍼지며 배경이 드러남(디더 가장자리)
      const r = kf(L.r, t, 0); if (r <= 0) return; const W = S.W, H = S.H; const R0 = r * Math.hypot(W, H) * 0.6;
      const q = document.createElement('canvas'); q.width = W; q.height = H; const qc = q.getContext('2d'); qc.imageSmoothingEnabled = false; LAYER.bg(qc, { key: L.key, actors: L.actors || [] }, t, S);
      const d = c.getImageData(0, 0, W, H), e = qc.getImageData(0, 0, W, H); const cx = W * (L.cx || 0.5), cy = H * (L.cy || 0.45);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dd = Math.hypot(x - cx, y - cy); const edge = (R0 - dd) / 10; if (edge > (P.bay(x, y) + 0.5) / 16 - 0.5) { const i = (y * W + x) * 4; d.data[i] = e.data[i]; d.data[i + 1] = e.data[i + 1]; d.data[i + 2] = e.data[i + 2]; } }
      c.putImageData(d, 0, 0);
    },
    text(c, L, t, S) { /* 화면 글은 ui 에서 */ },
  };

  // ───────── 재생 ─────────
  /** id 의 컷신을 재생. 끝나면(또는 건너뛰면) {skipped} 로 풀림 */
  CUT.play = function (id, opt) {
    opt = opt || {}; const D = (window.CUTS || {})[id];
    if (!D || !(D.shots || []).length) return Promise.resolve({ skipped: false, missing: true });
    const shots = D.shots; const starts = []; let tot = 0; shots.forEach(s => { starts.push(tot); tot += s.dur || 0; });
    const lines = [];
    shots.forEach((s, i) => (s.lines || []).forEach(l => lines.push(Object.assign({}, l, (opt.mode === 'adult' && l.adult) ? l.adult : {}, { t: starts[i] + (l.t || 0) }))));
    if (opt.lines) opt.lines.forEach((ln, i) => { if (lines[i]) Object.assign(lines[i], ln); }); // 대본 키 cut.N 이 있으면 그 글로
    return new Promise(res => {
      const st = { id, D, t0: P.now, tot, starts, lines, fired: {}, taps: 0, lastTap: -1e9, done: false, vol: null, nick: opt.nick || '' };
      CUT.cur = st;
      const AUD = () => window.MDG_AUDIO;
      const restore = () => { if (st.vol && AUD() && AUD().setVolume) AUD().setVolume(st.vol); st.vol = null; };
      const finish = skipped => { if (st.done) return; st.done = true; st.doneAt = P.now; restore(); CUT.cur = null; P.onCutTap = null; res({ skipped }); };
      P.onCutTap = () => { if (P.now - st.lastTap < 1500) { finish(true); return; } st.lastTap = P.now; };
      st.screen = {
        field(c) { draw(c, st); },
        ui(c) { ui(c, st); },
        tap() { P.onCutTap && P.onCutTap(); }, key(k) { if (k === 'Enter' || k === 'Escape') P.onCutTap && P.onCutTap(); },
      };
      P.scene = st.screen; if (opt.onScreen) opt.onScreen(st.screen);
      const task = () => {
        if (st.done) return false;
        const T = (P.now - st.t0) / 1000;
        // 소리 큐
        shots.forEach((s, i) => { const a = s.audio || {}; const lt = T - starts[i];
          (a.sfx || []).forEach(([t1, nm], j) => { const key = i + 's' + j; if (lt >= t1 && !st.fired[key]) { st.fired[key] = 1; P.sfx && P.sfx(nm); } });
          (a.music || []).forEach(([t1, nm], j) => { const key = i + 'm' + j; if (lt >= t1 && !st.fired[key]) { st.fired[key] = 1; const A = window.MDG_PX_AUDIO; if (A) { if (nm) A.play(nm); else A.stop(); } } });
          ['mute', 'lowpass'].forEach(kind => { const r = a[kind]; if (!r) return; const on = lt >= r[0] && lt < r[1]; const key = i + kind;
            if (on && !st.fired[key]) { st.fired[key] = 1; const A = AUD(); if (A && A.getVolume && A.setVolume) { st.vol = st.vol || A.getVolume(); A.setVolume({ music: kind === 'mute' ? 0 : st.vol.music * 0.3, sfx: kind === 'mute' ? st.vol.sfx * 0.5 : st.vol.sfx }); } }
            if (!on && st.fired[key] === 1 && lt >= r[1]) { st.fired[key] = 2; restore(); } }); });
        if (T >= tot) { if (window.CUT_DEBUG) console.log('cut end', T, tot, st.t0, P.now); finish(false); return false; }
        return true;
      };
      P.tasks.push(task);
    });
  };
  CUT.time = () => (CUT.cur ? (P.now - CUT.cur.t0) / 1000 : -1);
  function shotAt(st, T) { let i = st.starts.length - 1; while (i > 0 && st.starts[i] > T) i--; return i; }
  function draw(c, st) {
    const T = st.done ? st.tot - 1e-3 : Math.min(st.tot - 1e-3, (P.now - st.t0) / 1000); const i = shotAt(st, T); const s = st.D.shots[i]; const t = T - st.starts[i]; // 끝난(건너뛴) 뒤에도 이 화면이 배경으로 남으면 마지막 그림에 멈춤
    const rel = st.done ? (P.reduced ? 0 : Math.max(0, 1 - (P.now - st.doneAt) / 300)) : 1; // 끝난 뒤: 마지막 샷의 디더 막(k 0.5)이 화면에 남지 않게 0.3초에 걷음
    const W = P.W, H = P.layout === 'L' ? P.H : P.SH, oy = P.layout === 'L' ? 0 : Math.round((P.H - H) / 2);
    wc = canvas(wc, W, H); const w = wc.getContext('2d'); w.imageSmoothingEnabled = false; w.fillStyle = '#000'; w.fillRect(0, 0, W, H);
    const S = { W, H };
    (s.layers || []).forEach(L => { const f = LAYER[L.type]; if (f) f(w, L, L.global ? T : t, S); }); // global: 키프레임이 컷 전체 시간(샷을 넘어 이어지는 걷기 등)
    if (s.grade) { const k = kf(s.grade.k, t, 0); if (k > 0) gradeTo(w, W, H, s.grade.color, k); }
    if (s.fade) { const k = kf(s.fade.k, t, 0) * rel; if (k > 0) dither(w, W, H, s.fade.color || '#000', k); }
    // 카메라
    const cam = s.cam || {}; const z = Math.max(1, kf(cam.zoom, t, 1)); const cx = kf(cam.cx, t, 0.5) * W, cy = kf(cam.cy, t, 0.5) * H;
    const amp = kf(s.shake, t, 0); const shx = amp ? Math.round((hash(Math.floor(P.now / 50), 3) - 0.5) * 2 * amp) : 0, shy = amp ? Math.round((hash(Math.floor(P.now / 50), 7) - 0.5) * 2 * amp) : 0;
    const sw = W / z, sh = H / z; const sx = Math.max(0, Math.min(W - sw, cx - sw / 2)), sy = Math.max(0, Math.min(H - sh, cy - sh / 2));
    c.imageSmoothingEnabled = false; px(c, 0, 0, P.W, P.H, '#000');
    if (z === 1) c.drawImage(wc, shx, oy + shy); else c.drawImage(wc, Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh), shx, oy + shy, W, H);
  }
  function gradeTo(c, W, H, col, k) { const r = parseInt(col.slice(1, 3), 16), g = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16); const d = c.getImageData(0, 0, W, H), a = d.data; for (let i = 0; i < a.length; i += 4) { a[i] += (r - a[i]) * k; a[i + 1] += (g - a[i + 1]) * k; a[i + 2] += (b - a[i + 2]) * k; } c.putImageData(d, 0, 0); }
  function dither(c, W, H, col, k) { c.fillStyle = col; if (k >= 1) { c.fillRect(0, 0, W, H); return; } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((P.bay(x, y) + 0.5) / 16 < k) c.fillRect(x, y, 1, 1); }
  function ui(c, st) {
    if (st.done) return; // 끝난 뒤에는 자막·건너뛰기 안내를 그리지 않음(다음 화면의 대화창과 겹치지 않게)
    const T = (P.now - st.t0) / 1000; const u = P.u, t = P.t, s = P.s;
    const on = st.lines.filter(l => T >= l.t && T < l.t + (l.dur || 2.5)).slice(-2);
    if (on.length) { // 자막 창(아래 가운데, 0~2줄)
      const rows = on.map(l => (l.who ? String(l.who).replace(/^주인공/, st.nick) + ': ' : '') + String(l.text || '').split('{별명}').join(st.nick));
      const w = Math.min(P.W * s - 8 * s, Math.max(...rows.map(r => P.measure(r))) * t + 2 * (P.WB + 6) * u); const h = rows.length * P.LINE * t + 2 * (P.WB + 3) * u;
      const x = P.ox + Math.floor((P.W * s - w) / 2), y = P.oy + P.H * s - 4 * s - h;
      P.win(c, x, y, w, h); rows.forEach((r, i) => P.text(c, r, x + (P.WB + 6) * u, y + (P.WB + 3) * u + i * P.LINE * t, t, C.cream));
    }
    if (P.now - st.lastTap < 1500) { const hint = '한 번 더 누르면 건너뛰어요'; const tw = P.measure(hint) * Math.max(2, t - 1); P.text(c, hint, P.ox + P.W * s - tw - 4 * s, P.oy + 4 * s, Math.max(2, t - 1), C.l3, false, { shadow: C.n2 }); }
  }
})();
