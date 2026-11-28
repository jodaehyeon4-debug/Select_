/* 선택: 마음이 머무는 갈래 v5.5 — 2·3장 '실내 무대'(재설계 v1 승인 11/22 + 디자인 검수 11/22)
 * 3장 저울리역 대합실: 원근 방 + 탁자 위 놋쇠 양팔저울(◀ 왼쪽 접시 · ● 수평 고리 · ▶ 오른쪽 접시) + 창밖 달·구름(시간) + 칠판 바를 정 자 + 환등기 결과 그림.
 * 2장 송정 신호소 안: 창밖 두 선로·차단기·5호 광차·작품/무리 + 선로 모형판 + 차단기 버튼판(▲▼, 동전 홈) + 벽 별 시계(시간).
 * 그림: tools/bake_room.py 가 구운 window.ROOM_ASSETS(배경 층·탁자 층·창틀 덮개·저울 틀 15칸·그림 패·추·버튼판 상태·별 시계·환등 그림).
 * 사람: 연출 시트(window.DIR_ASSETS) — 지우 = 게임 속 주인공(어린이 hero_d 모자 / 어른 hero_a_hat), 노진수 no, 오춘자 ocj, 권소은 soeun.
 *       방의 광원(등잔·전등·달빛) 쪽 옷 가장자리에 밝은 디더 한 겹(lit) — 얼굴(살색)과 외곽선은 건드리지 않음.
 * 좌표: 디자인 좌표(가로 336×189 / 세로 256×180) + 화면 원점 org(). 가로 W 336~400·H 189~225(방은 화면 아래에 맞춤), 세로 W 250~375·SH 170~240 모두 정수 1배.
 *       시간 표시(달·별 시계)는 디자인 좌표가 아니라 '화면 오른쪽 위 50칸' 안에 그림 — 넓은 화면(W 400)에서 카드에 가리지 않게.
 * side.js buildStage(gate/scale) 가 만든 st 를 그대로 쓰고(st.room = 2|3), flow.js 가 고르기·확정·망설임·결과 고리를 부름. */
(function () {
  'use strict';
  const P = window.PX, SV = P.SV;
  const RA = window.ROOM_ASSETS, DA = window.DIR_ASSETS;
  if (!RA) return;
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const INFO = RA.info, FR = RA.frames;
  let img = null, dimg = null;
  { const im = new Image(); im.onload = () => { img = im; }; im.src = RA.img; }
  if (DA) { const im = new Image(); im.onload = () => { dimg = im; }; im.src = DA.img; }
  const R = P.ROOM = {};
  R.ready = () => !!img && (!DA || !!dimg);
  R.STR = { tag: { up: '◀', mid: '●', down: '▶' }, word: { up: '왼쪽 접시', mid: '수평 고리', down: '오른쪽 접시' }, thunk: '쿵', clank: '철컥', click: '딸깍', ding: '땡' };
  const blink = ms => P.reduced || Math.floor(P.now / ms) % 2 === 0;
  const sfx = n => { if (SV.roomSfx) SV.roomSfx(n); };
  const WARM = [247, 199, 126], COOL = [154, 208, 194];

  // ───────── 자리 ─────────
  function lay() { return P.layout === 'L' ? 'L' : 'P'; }
  R.org = function () { const L = lay(); const b = INFO.big[L]; return { x: Math.round((P.W - b[0]) / 2) + b[2], y: L === 'L' ? P.H - INFO.des.L[1] : (P.SH - INFO.des.P[1]), L, b }; };
  function blit(c, name, x, y) { const f = FR[name]; if (!f || !img) return; c.drawImage(img, f[0], f[1], f[2], f[3], Math.round(x), Math.round(y), f[2], f[3]); }
  function layer(c, name, o) { const b = o.b; blit(c, name, o.x - b[2], o.y - b[3]); }

  // ───────── 사람(연출 시트) + 광원 쪽 밝은 디더 ─────────
  const SKIN = { '244,217,184': 1, '226,180,142': 1, '185,128,104': 1, '233,160,160': 1 };
  const litCache = {};
  /** 시트 한 칸을 작은 캔버스에 옮기고(뒤집기 포함), 빛 쪽(dx, dy) 가장자리 1~3칸을 빛 색으로 디더. 얼굴·외곽선은 그대로 */
  function litFrame(sheet, fi, flip, lights) {
    const key = sheet + '|' + fi + '|' + (flip ? 1 : 0) + '|' + lights.map(l => l.dx + ',' + l.dy + ',' + l.col[0]).join(';');
    if (litCache[key]) return litCache[key];
    const sh = DA.sheets[sheet], f = DA.frames[sheet]; const fw = sh.fw, fh = sh.fh;
    const cv = document.createElement('canvas'); cv.width = fw; cv.height = fh; const g = cv.getContext('2d');
    if (flip) { g.translate(fw, 0); g.scale(-1, 1); }
    g.drawImage(dimg, f[0] + fi * fw, f[1], fw, fh, 0, 0, fw, fh);
    let d; try { d = g.getImageData(0, 0, fw, fh); } catch (e) { litCache[key] = cv; return cv; }
    const a = d.data; const at = (x, y) => (x < 0 || y < 0 || x >= fw || y >= fh) ? -1 : (y * fw + x) * 4;
    const solid = (x, y) => { const i = at(x, y); return i >= 0 && a[i + 3] > 127; };
    const dark = i => a[i] < 48 && a[i + 1] < 44 && a[i + 2] < 64; // 외곽선(먹남색)
    const out = new Uint8ClampedArray(a);
    lights.forEach(l => {
      for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
        const i = at(x, y); if (a[i + 3] < 128 || dark(i) || SKIN[a[i] + ',' + a[i + 1] + ',' + a[i + 2]]) continue;
        let n = 0; for (let s = 1; s <= 3; s++) { const j = at(x + l.dx * s, y + l.dy * s); if (j < 0 || a[j + 3] < 128 || dark(j)) { n = s; break; } }
        if (!n || n > 2) continue; const th = n === 1 ? 12 : 4; if (P.bay(x, y) >= th) continue;
        const k = (n === 1 ? 0.62 : 0.45) * (l.k || 1); const lum = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11;
        // 어두운 옷(남색 외투·모자)은 제 색을 밝히고, 밝은 옷은 빛 색 쪽으로 — 탁한 갈색이 되지 않게
        const T = lum < 130 ? [Math.min(255, a[i] * 1.5 + l.col[0] * 0.16), Math.min(255, a[i + 1] * 1.5 + l.col[1] * 0.16), Math.min(255, a[i + 2] * 1.45 + l.col[2] * 0.16)] : [a[i] + (l.col[0] - a[i]) * 0.55, a[i + 1] + (l.col[1] - a[i + 1]) * 0.55, a[i + 2] + (l.col[2] - a[i + 2]) * 0.55];
        out[i] = a[i] + (T[0] - a[i]) * k; out[i + 1] = a[i + 1] + (T[1] - a[i + 1]) * k; out[i + 2] = a[i + 2] + (T[2] - a[i + 2]) * k;
      }
    });
    d.data.set(out); g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(d, 0, 0); void solid;
    litCache[key] = cv; return cv;
  }
  /** 사람 발 자리 (x, y) 에서 빛 (lx, ly) 쪽 방향을 8방향으로 */
  function dirTo(x, y, lx, ly) { const vx = lx - x, vy = ly - (y - 16); const m = Math.hypot(vx, vy) || 1; return { dx: Math.abs(vx / m) > 0.38 ? Math.sign(vx) : 0, dy: Math.abs(vy / m) > 0.38 ? Math.sign(vy) : 0 }; }
  /** 연출 시트 한 칸: 발 자리 (x, y)(화면), flip = 왼쪽을 봄, lights = [{dx, dy, col, k}] */
  function person(c, sheet, anim, x, y, flip, k, hop, lights) {
    if (!DA || !dimg) return; const sh = DA.sheets[sheet], f = DA.frames[sheet]; if (!sh || !f) return;
    const an = sh.anims[anim] || sh.anims.idle; let i = k != null ? Math.min(k, an.n - 1) : (P.reduced ? 0 : Math.floor(P.now / 1000 * (an.fps || 4)) % an.n); if (k == null && an.loop === false) i = Math.min(an.n - 1, i);
    const fw = sh.fw, fh = sh.fh, ax = sh.foot[0], ay = sh.foot[1]; const fi = an.from + i; const X = Math.round(x - (flip ? fw - 1 - ax : ax)), Y = Math.round(y - ay - (hop ? 1 : 0));
    if (lights && lights.length) { c.drawImage(litFrame(sheet, fi, flip, lights), X, Y); return; }
    if (flip) { c.save(); c.translate(X + fw, Y); c.scale(-1, 1); c.drawImage(dimg, f[0] + fi * fw, f[1], fw, fh, 0, 0, fw, fh); c.restore(); }
    else c.drawImage(dimg, f[0] + fi * fw, f[1], fw, fh, X, Y, fw, fh);
  }
  const talking = key => P.dlg && P.speaking === key && !P.dlgDone() && !P.reduced && Math.floor(P.now / 180) % 2 === 0;
  function seeNo(x, y) { if (x > -6 && x < P.W + 6 && y > 0 && y < P.H + 36) SV.noSeen = true; }
  const heroSheet = st => (st.mode === 'adult' ? 'hero_a_hat' : 'hero_d');

  // ───────── 세우기(side.js buildStage 에서) ─────────
  R.setup = function (st, v, mode) {
    st.room = st.scale ? 3 : 2; st.mode = mode; st.v = v; st.tilt = 0; st.weightAt = null; st.slideK = 0; st.slide = null; st.projOn = false; st.rest = false;
    st.carT = 0; st.picked = null; st.guardDone = null; st.hes = false; st.blast = null; st.wFly = null; st.coinFly = null;
    if (st.bars) { st.bars.up.k = 0; st.bars.down.k = 0; st.bars.up.locked = false; st.bars.down.locked = false; }
    st.single = false; st.lever = null; st.noPos = null; st.hut = null; st.board = st.room === 2 ? st.board : null; st.signs = null; st.tallyPos = null;
    st.icons = {}; ['up', 'mid', 'down'].forEach(sd => { const t = (v.tracks || {})[sd]; if (t) st.icons[sd] = t.sign || 'arrow'; });
    // 대본 v3: 읽는 동안부터 뒷벽 흰 천에 그 문항 상황 그림
    if (st.room === 3) { const sit = R.slideOf(mode, v.id, 'sit'); if (sit) { st.projOn = true; st.slide = sit; st.slideK = 1; } st.result = false; }
  };
  R.reset = function (st) { if (!st) return; const keep = { mode: st.mode, v: st.v }; R.setup(st, keep.v, keep.mode); };
  /** 3장 대합실 문항(w3-*): 같은 대합실에서 쉼 — 환등기 꺼짐, 저울은 비어 수평, 탁자에 보리차 석 잔, 난로 주전자 김(대본 v3 sit.w3-1) */
  R.rest = function (st) { if (!st || st.room !== 3) return false; st.rest = true; st.pv = null; st.tilt = 0; st.weightAt = null; st.wFly = null; st.projOn = false; st.slide = null; st.result = false; st.hes = false; st.chosen = null; st.icons = {}; return true; };

  // ═════════ 3장: 대합실 ═════════
  /** 달 자리(디자인 x): 가로 = 화면 오른쪽 끝에서 가장 가까운 창 칸 가운데(오른쪽 위 50칸 안), 세로 = 뒷벽 높은 창 */
  function moonX(o, inf) { const ps = inf.panes || [inf.moon[0]]; let mx = ps[0]; if (o.L === 'L') ps.forEach(q => { if (q + 10 <= P.W - o.x) mx = q; }); return mx; }
  function moon(c, st, o, inf) {
    const frac = SV.lamp ? SV.lamp.frac : (st.hes ? 0 : 1); const cover = Math.max(0, Math.min(1, 1 - frac));
    const cols = {}; inf.window.forEach(([x, y0, y1]) => { cols[x] = [y0, y1]; }); const inside = (x, y) => { const q = cols[x]; return q && y >= q[0] && y <= q[1]; };
    const P0 = (x, y, col) => { if (inside(x, y)) px(c, x + o.x, y + o.y, 1, 1, col); };
    const mx = moonX(o, inf), my = inf.moon[1];
    for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) { const d = x * x + y * y; if (d > 67 && d <= 104 && P.bay(mx + x, my + y) < (104 - d) / 5) P0(mx + x, my + y, '#245A60'); } // 달무리(디더)
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = x * x + y * y; if (d <= 67) P0(mx + x, my + y, d > 52 ? '#B8D8CC' : '#E6F2E8'); }
    P0(mx - 3, my - 2, '#B8D8CC'); P0(mx + 2, my + 3, '#B8D8CC'); P0(mx - 1, my + 4, '#B8D8CC');
    if (st.rest) return; // 쉼 문항: 시간 제한 없음 — 구름 없는 맑은 달
    const x0c = mx + 13 - Math.round(cover * 27); const drift = P.reduced ? 0 : Math.round(Math.sin(P.now / 1700));
    [[0, 0, 6], [6, -3, 5], [11, 0, 6], [17, -2, 5], [23, 0, 6], [29, -2, 5]].forEach(([dx, dy, rr]) => { for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) if (x * x + y * y * 1.6 <= rr * rr) P0(x0c + dx + x + drift, my + dy + y + 1, y < -rr / 3 ? '#5E6E80' : '#3E4C5E'); });
    if (SV.lamp && SV.lamp.last5 && blink(250)) for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; P0(mx + Math.round(Math.cos(an) * 10), my + Math.round(Math.sin(an) * 10), '#FBE3A6'); } // 마지막 5초: 달 둘레 깜빡
    if (cover > 0.85) { const k = (cover - 0.85) / 0.15 * 10; inf.window.forEach(([x, y0, y1]) => { for (let y = y0; y <= y1; y++) if (P.bay(x, y) < k) px(c, x + o.x, y + o.y, 1, 1, '#0A1E24'); }); } // 구름이 다 덮으면 창이 어두워짐
  }
  function tally(c, o, inf) {
    const [bx0, by0, bw, bh, cw] = inf.board; const T = SV.scaleTally || {}; void bw; void bh;
    ['up', 'mid', 'down'].forEach((sd, i) => { const n = T[sd] || 0; for (let s = 0; s < n; s++) { const x = bx0 + i * cw + 2 + (s % 4) * 2, y = by0 + 10 + Math.floor(s / 4) * 5; if (s % 5 === 4) px(c, o.x + bx0 + i * cw + 1, o.y + by0 + 12 + Math.floor(s / 5) * 5, cw - 2, 1, '#C9D8D0'); else px(c, o.x + x, o.y + y, 1, 5, '#C9D8D0'); } });
  }
  function beam(c, st, o, inf) {
    const [lx, ly] = inf.proj, [sx0, sy0, sx1, sy1] = inf.screen; const k0 = st.slideK; void sx1;
    px(c, o.x + lx, o.y + ly - 1, 1, 2, '#FFF6E5'); P.glow && P.glow(c, o.x + lx, o.y + ly, 6, '#F7C77E', 0.35 * k0);
    for (let x = lx + 1; x < sx0; x++) { const k = (x - lx) / (sx0 - lx); const ya = ly + (sy0 - ly) * k, yb = ly + (sy1 - ly) * k;
      for (let y = Math.ceil(ya); y <= yb; y++) { const e = Math.min(y - ya, yb - y) / Math.max(1, (yb - ya) / 2); if (P.bay(x, y) < (2 + 5 * e) * (1 - 0.4 * k) * k0) px(c, o.x + x, o.y + y, 1, 1, e > 0.5 ? '#FBE3A6' : '#F7C77E'); } }
  }
  function slide(c, st, o, inf) {
    const nm = st.slide; const f = FR[nm]; if (!f) return; const [sx0, sy0, sx1] = inf.screen; const iw = sx1 - sx0 - 3; const x = o.x + sx0 + 2 + Math.floor((iw - f[2]) / 2), y = o.y + sy0 + 2;
    blit(c, nm, x, y); const k = st.slideK; if (k >= 1) return; // 디더로 떠오름(흐림 없음)
    for (let j = 0; j < f[3]; j++) for (let i = 0; i < f[2]; i++) if (P.bay(i, j) >= k * 16) px(c, x + i, y + j, 1, 1, '#C9C2B0');
  }
  function ring(c, x, y, col) { for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; px(c, Math.round(x + Math.cos(an) * 3), Math.round(y + Math.sin(an) * 3), 1, 1, col); } }
  function balance(c, st, o, inf) {
    const B = INFO.bal; let t = st.tilt; const pv = st.pv;
    if (pv && !st.weightAt) t = pv === 'up' ? -0.5 : pv === 'down' ? 0.5 : (P.reduced ? 0 : Math.sin(P.now / 140) * 0.12); // 미리 보기 반쯤 기욺 / 가운데 = 수평에서 떨림
    if (st.wobble && !P.reduced) t = Math.sin(P.now / 160) * 0.2 * st.wobble;
    const i = Math.max(0, Math.min(14, Math.round(t * 7) + 7)); const bx = o.x + inf.bal[0], by = o.y + inf.bal[1];
    blit(c, 'bal_' + i, bx - B.ox, by - B.oy);
    const pans = B.pans[i]; const pan = { up: pans[0], down: pans[1] };
    if (st.icons.mid) blit(c, 'plq_' + st.icons.mid, bx - 6, by - 1); // 가운데 패: 받침 앞(탁자 위)
    ['up', 'down'].forEach(sd => { const q = pan[sd]; if (!st.icons[sd] || !q) return; const ex = bx + q[0], pyb = by + q[1]; blit(c, 'plq_' + st.icons[sd], ex - 7, pyb - 12);
      if ((pv === sd || st.chosen === sd) && (st.chosen === sd || blink(400))) { px(c, ex - 8, pyb - 13, 15, 1, '#F7C77E'); px(c, ex - 8, pyb - 12, 1, 12, '#F7C77E'); px(c, ex + 6, pyb - 12, 1, 12, '#F7C77E'); } }); // 미리 보는 쪽(깜빡)·고른 쪽(켜짐) 패에 등불색 테
    if (st.rest) return;
    const ringOn = pv === 'mid' || st.weightAt === 'mid'; if (ringOn) ring(c, bx + B.ring[0], by + B.ring[1], '#FBE3A6');
    if (!st.icons.mid) blit(c, 'lid', bx + B.ring[0] - 4, by + B.ring[1] - 3); // 두 갈래 문항: 수평 고리에 녹슨 쇠뚜껑(대본 v3 어른)
    const W = INFO.wt; const wAt = sd => sd === 'mid' ? [bx + B.hang[0], by + B.hang[1]] : [bx + pan[sd][0] + (sd === 'up' ? 6 : -6), by + pan[sd][1] - 1];
    if (st.weightAt && !st.wFly) { const [x, y] = wAt(st.weightAt); if (st.weightAt === 'mid') px(c, x, y - 11, 1, 4, '#9A7A3A'); blit(c, st.result ? 'wt_glow' : 'wt', x - W.ox, y - W.oy); }
    if (pv && !st.weightAt && blink(260)) { const [x, y] = pv === 'mid' ? wAt('mid') : [bx + pan[pv][0], by + pan[pv][1] - 21]; blit(c, 'wt_ghost', x - W.ox, y - W.oy); }
    st._wAt = wAt;
  }
  /** 손에 든 패 자리(화면): 연출 시트 hold_weight 의 손 그림 가운데 아래(주인공은 왼쪽을 봄) */
  function handAt(st, o, inf) { const a = st.mode === 'adult'; return [o.x + inf.me[0] - (a ? 9 : 7), o.y + inf.me[1] - (a ? 10 : 6)]; }
  function steam(c, x, y) { // 난로 주전자 김(쉼 문항)
    if (P.reduced) { px(c, x, y - 3, 1, 2, '#8A9AAA'); px(c, x + 1, y - 6, 1, 2, '#8A9AAA'); return; }
    for (let i = 0; i < 3; i++) { const t = ((P.now / 900) + i / 3) % 1; const yy = y - 2 - Math.round(t * 10), xx = x + Math.round(Math.sin(t * 6 + i) * 1.5); if (P.bay(xx + i, yy) < 14 - t * 12) px(c, xx, yy, 1, 2, t < 0.5 ? '#C9D8D0' : '#8A9AAA'); }
  }
  function cups(c, o, inf) { // 탁자 위 보리차 석 잔(쉼 문항)
    const [bx, by] = inf.bal; [[-30, 6], [22, 4], [34, 9]].forEach(([dx, dy]) => { const x = o.x + bx + dx, y = o.y + by + dy; px(c, x, y - 4, 4, 4, '#E9E4DC'); px(c, x, y - 4, 4, 1, '#9A6A3E'); px(c, x + 4, y - 3, 1, 2, '#B9B2A6'); px(c, x, y, 4, 1, '#6E4A3A'); if (!P.reduced && Math.floor(P.now / 500 + dx) % 3 === 0) px(c, x + 1, y - 7, 1, 2, '#C9D8D0'); });
  }
  function draw3(c, st) {
    const o = R.org(), inf = INFO.jr[o.L]; const hs = heroSheet(st);
    layer(c, 'jr_' + o.L + '_back', o);
    moon(c, st, o, inf); layer(c, 'jr_' + o.L + '_win', o);
    tally(c, o, inf);
    if (st.projOn) { beam(c, st, o, inf); if (st.slide) slide(c, st, o, inf); }
    const lamp = [o.x + inf.lamp[0], o.y + inf.lamp[1] - 4]; const warmTo = (x, y, k) => Object.assign(dirTo(x, y, lamp[0], lamp[1]), { col: WARM, k: k || 1 });
    const nx = o.x + inf.no[0], ny = o.y + inf.no[1]; person(c, 'no', st.result ? 'stand' : (talking('no') ? 'talk' : 'idle'), nx, ny, true, null, talking('no'), [warmTo(nx, ny, 0.8)]); seeNo(nx, ny);
    layer(c, 'jr_' + o.L + '_table', o);
    balance(c, st, o, inf);
    if (st.rest) { cups(c, o, inf); if (inf.stove) steam(c, o.x + inf.stove[0] + 3, o.y + inf.stove[1] - 26); }
    const gx = o.x + inf.ocj[0], gy = o.y + inf.ocj[1]; person(c, 'ocj', st.rest ? (talking('granny') ? 'talk' : 'smile') : st.result ? 'point' : st.pv ? 'glasses' : (talking('granny') ? 'talk' : 'stand'), gx, gy, false, null, talking('granny'), [warmTo(gx, gy)]);
    const hx = o.x + inf.me[0], hy = o.y + inf.me[1]; const holding = !st.weightAt && !st.rest; // 추는 주인공 손에(연출 ch3_open 끝 '추 들어 올리기' 그대로, 대본 H '추가 손에 들린 채')
    const moonRim = o.L === 'L' ? [{ dx: 1, dy: -1, col: COOL, k: 0.8 }] : [{ dx: 0, dy: -1, col: COOL, k: 0.7 }];
    person(c, hs, holding ? (st.pv ? 'lift_weight' : 'hold_weight') : (st.result ? 'look_up' : (talking('me') ? 'talk' : 'idle')), hx, hy, true, holding ? (st.pv ? 2 : null) : null, talking('me'), [warmTo(hx, hy, 0.9)].concat(moonRim));
    if (st.wFly) { const f = st.wFly; const k = f.k; const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * 14; blit(c, 'wt', x - INFO.wt.ox, y - INFO.wt.oy); }
  }

  // ═════════ 2장: 신호소 ═════════
  const OBJ = { 'c2-3.mine': 'train', 'c2-3.friends': 'village', 'c2-6s.store': 'store', 'c2-7m.bears': 'bear' };
  const CLOTH = ['#C3CEDF', '#E9B8B3', '#A9C79A', '#F7C77E', '#8FA3CF'];
  const SKN = '#E8C39E', HAIR = '#3A2C34', LEG = '#22263C', OUT = '#141222';
  /** 창밖 작은 사람(어른 5×11 · 아이 5×8) — 무리 소품(side.js PROP)에 맞춘 옷·모자·손에 든 것. (x, y) = 왼쪽, 발 바닥 */
  const FIG = {
    hardhat: { cl: '#5A7FB0', hat: '#F2C14E', brim: 1, item: 'tool' }, basket: { item: 'basket' }, coat: { cl: '#8A6048', long: 1 }, lunchbox: { item: 'bag' }, thermos: { item: 'bag' }, tripod: { item: 'bag' },
    doctor: { cl: '#E9E4DC', long: 1, legs: '#8A90A0' }, knit_hat: { cl: '#7FA67A', hat: '#C8504A', pom: 1 }, footballer: { cl: '#C8504A', shorts: '#E9E4DC', item: 'ball' }, shopkeeper: { cl: '#7FA67A', apron: '#E9E4DC', item: 'box' },
    kid_a: { kid: 1, cl: '#F2C14E' }, kid_b: { kid: 1, cl: '#8FA3CF' }, ball: { kid: 1, cl: '#E9B8B3', item: 'ball' }, lantern: { item: 'lantern' }, w_plain: { cl: '#D98A4E', item: 'pack' },
  };
  function fig(c, x, y, f, i) {
    const cl = f.cl || CLOTH[i % CLOTH.length]; const kid = !!f.kid; const hh = kid ? 8 : 11; const t = y - hh;
    px(c, x, t, 5, hh, OUT); px(c, x + 1, t - 1, 3, 1, OUT); // 어두운 바탕(초저녁 땅 위에서 또렷이)
    px(c, x + 1, t, 3, 1, f.hat || HAIR); if (f.brim) px(c, x, t + 1, 5, 1, f.hat); if (f.pom) px(c, x + 2, t - 1, 1, 1, '#E9E4DC');
    px(c, x + 1, t + 1 + (f.brim ? 1 : 0), 3, kid ? 2 : (f.brim ? 1 : 2), SKN); if (!f.brim && !f.hat) px(c, x + 1, t + 1, 1, 1, HAIR);
    const b0 = t + 3; const bh = kid ? 3 : 5; px(c, x, b0, 5, 2, cl); px(c, x + 1, b0 + 2, 3, bh - 2, cl); px(c, x, b0 + 2, 1, 1, SKN); px(c, x + 4, b0 + 2, 1, 1, SKN);
    if (f.apron) px(c, x + 1, b0 + 1, 3, bh - 1, f.apron);
    const l0 = b0 + bh; const lh = y - l0; if (f.long) { px(c, x + 1, l0, 3, lh - 1, cl); px(c, x + 1, y - 1, 1, 1, f.legs || LEG); px(c, x + 3, y - 1, 1, 1, f.legs || LEG); } else { if (f.shorts) px(c, x + 1, l0, 3, 1, f.shorts); px(c, x + 1, l0 + (f.shorts ? 1 : 0), 1, lh - (f.shorts ? 1 : 0), f.shorts ? SKN : (f.legs || '#4A5270')); px(c, x + 3, l0 + (f.shorts ? 1 : 0), 1, lh - (f.shorts ? 1 : 0), f.shorts ? SKN : (f.legs || '#4A5270')); }
    const it = f.item;
    if (it === 'ball') { px(c, x + 5, y - 2, 2, 2, '#E9E4DC'); px(c, x + 6, y - 1, 1, 1, '#22263C'); }
    else if (it === 'box') { px(c, x + 4, b0, 4, 3, '#A07858'); px(c, x + 4, b0, 4, 1, '#C49A6A'); }
    else if (it === 'basket' && i % 2 === 0) { px(c, x + 5, y - 3, 3, 3, '#A07858'); px(c, x + 6, y - 4, 1, 1, '#7E5A48'); }
    else if (it === 'bag' && i === 0) { px(c, x + 5, y - 5, 2, 3, '#8A6048'); }
    else if (it === 'tool') { px(c, x + 5, b0 - 1, 1, 6, '#9A7A3A'); px(c, x + 4, b0 - 2, 3, 1, '#C3CEDF'); }
    else if (it === 'lantern') { px(c, x + 5, b0 + 1, 2, 2, '#F7C77E'); px(c, x + 5, b0, 1, 1, '#FBE3A6'); }
    else if (it === 'pack') { px(c, x - 1, b0, 1, 4, '#5A6088'); }
  }
  /** 무리 폭(칸) */
  const figW = n => (n <= 1 ? 5 : n * 7 - 2);
  function token(c, kind, n, x, y, flat, adult, side, prop) { // 창밖 먼 작품·무리 — (x, y) = 선로 위 왼쪽 바닥
    if (kind === 'train') { if (adult) return papers(c, 1, x, y, flat);
      if (flat) { px(c, x - 1, y - 2, 24, 2, OUT); px(c, x, y - 1, 22, 1, '#6E4A3A'); px(c, x + 2, y - 2, 12, 1, '#A87A50'); px(c, x + 16, y - 2, 4, 1, '#C49A6A'); return; }
      px(c, x - 1, y - 7, 15, 7, OUT); px(c, x + 8, y - 10, 6, 4, OUT); px(c, x + 14, y - 6, 9, 6, OUT);
      px(c, x, y - 6, 13, 4, '#A87A50'); px(c, x, y - 6, 13, 1, '#C49A6A'); px(c, x + 9, y - 9, 4, 3, '#A87A50'); px(c, x + 9, y - 9, 4, 1, '#C49A6A'); px(c, x + 10, y - 8, 2, 1, '#FBE3A6'); px(c, x + 2, y - 8, 2, 2, '#6E4A3A');
      px(c, x + 15, y - 5, 7, 3, '#A87A50'); px(c, x + 15, y - 5, 7, 1, '#C49A6A'); [2, 9, 16, 20].forEach(dx => { px(c, x + dx, y - 2, 2, 2, '#6E4A3A'); px(c, x + dx, y - 2, 1, 1, '#E8B85A'); }); return; }
    if (kind === 'village') { if (adult) return papers(c, 5, x, y, flat);
      for (let i = 0; i < 4; i++) { const hx = x + i * 9; const col = i % 2 ? '#C8504A' : '#7FA67A';
        if (flat) { px(c, hx - 1, y - 2, 9, 2, OUT); px(c, hx, y - 1, 7, 1, '#B9B2A6'); px(c, hx + 1, y - 2, 5, 1, '#E9E4DC'); px(c, hx + 5, y - 2, 2, 1, col); continue; }
        px(c, hx - 1, y - 6, 9, 6, OUT); px(c, hx, y - 9, 7, 3, OUT);
        px(c, hx, y - 5, 7, 5, '#E9E4DC'); px(c, hx, y - 5, 1, 5, '#B9B2A6'); px(c, hx + 3, y - 3, 2, 3, '#22263C'); px(c, hx, y - 7, 7, 2, col); px(c, hx + 1, y - 8, 5, 1, col); px(c, hx + 2, y - 9, 3, 1, col); } return; }
    if (kind === 'store') { if (flat) { px(c, x - 1, y - 3, 26, 3, OUT); px(c, x, y - 2, 24, 2, '#6E4A3A'); px(c, x + 3, y - 3, 8, 1, '#A07858'); px(c, x + 15, y - 3, 5, 1, '#E8B85A'); return; }
      px(c, x - 2, y - 12, 26, 12, OUT); for (let r = 0; r < 4; r++) px(c, x - 1 + r, y - 13 - r, 24 - 2 * r, 1, OUT);
      px(c, x, y - 9, 22, 9, '#7E5A48'); px(c, x, y - 9, 22, 1, '#A07858'); for (let r = 0; r < 3; r++) px(c, x - 1 + r * 2, y - 10 - r, 24 - 4 * r, 1, '#5C4038'); px(c, x + 8, y - 6, 6, 6, '#3E2C2C'); px(c, x + 13, y - 3, 1, 1, '#E8B85A'); px(c, x + 2, y - 6, 3, 3, '#F7C77E'); px(c, x + 17, y - 6, 3, 3, '#F7C77E'); return; }
    if (kind === 'bear') { // 어미(크게) + 새끼 둘 — 가슴에 하얀 반달
      const bear = (bx, w, h) => { px(c, bx - 1, y - h - 1, w + 2, h + 1, OUT); px(c, bx, y - h, w, h, '#2A2430'); px(c, bx + w - 3, y - h - 2, 4, 3, OUT); px(c, bx + w - 3, y - h - 1, 3, 3, '#2A2430'); px(c, bx + w - 3, y - h - 2, 1, 1, '#2A2430'); px(c, bx + w - 1, y - h - 2, 1, 1, '#2A2430'); px(c, bx + w - 4, y - h + 2, 3, 1, '#E9E4DC'); px(c, bx + w - 1, y - h, 1, 1, '#8A7A70'); };
      bear(x, 11, 6); if (n > 1) bear(x + 14, 6, 4); if (n > 2) bear(x + 23, 6, 4); return; }
    const f = FIG[prop] || {}; const one = n <= 1 ? 4 : 0;
    for (let i = 0; i < n; i++) fig(c, x + one + i * 7, y + (i % 2 && n > 3 ? 1 : 0), f, i + (side === 'up' ? 0 : 2));
  }
  function papers(c, n, x, y, flat) { for (let i = 0; i < Math.min(n, 5); i++) { const hx = x + i * 8; if (flat) { px(c, hx - 1, y - 2, 9, 2, OUT); px(c, hx, y - 1, 7, 1, '#B9B2A6'); continue; } px(c, hx - 1, y - 7, 9, 7, OUT); px(c, hx, y - 6, 7, 6, '#E9E4DC'); px(c, hx, y - 1, 7, 1, '#B9B2A6'); px(c, hx + 1, y - 5, 5, 1, '#8A90A0'); px(c, hx + 1, y - 3, 4, 1, '#8A90A0'); } }
  /** 차단기: 기둥(바닥 x, y) + 팔(k 0 = 올라감 … 1 = 수평으로 내려와 선로를 막음, 왼쪽으로 18칸) + 등 */
  function barrier(c, x, y, k, lamp) {
    px(c, x - 1, y - 10, 4, 10, OUT); px(c, x, y - 9, 2, 9, '#4A4E6A'); px(c, x - 1, y - 12, 4, 3, OUT);
    px(c, x, y - 11, 2, 1, lamp === 'red' ? (blink(300) ? '#FF8A6A' : '#B84A4A') : lamp === 'amber' ? (blink(400) ? '#FBE3A6' : '#F2A65A') : '#4A4060');
    const an = (1 - k) * Math.PI * 0.4; const pts = []; for (let t = 0; t < 18; t++) pts.push([Math.round(x - 1 - Math.cos(an) * t), Math.round(y - 6 - Math.sin(an) * t), Math.floor(t / 3) % 2 ? '#C8504A' : '#F2EEE6']);
    pts.forEach(q => px(c, q[0] - 1, q[1] - 1, 3, 4, OUT)); pts.forEach(q => px(c, q[0], q[1], 1, 2, q[2]));
    px(c, x + 2, y - 7, 2, 3, OUT); px(c, x + 2, y - 6, 1, 1, '#8A90A0'); // 균형추
  }
  function carAt(st, inf) { // 광차 자리(디자인 좌표): carT 0 = 본선 대기, 1 = 갈림점, 2 = 고른(반대) 갈래 끝 작품 앞
    const r = inf.rail; const sd = st.carSide; const t = st.carT; const xw = r.x0 + 16;
    if (t <= 1 || !sd) { const x = xw + (r.gx - xw) * Math.min(1, t); return [x, r.main]; }
    const k = t - 1; const xs = r.gx + k * (inf.works[sd][0] - 11 - r.gx); const yb = r[sd]; const y = xs < r.gx + r.bend ? r.main + (yb - r.main) * (xs - r.gx) / r.bend : yb; return [xs, y];
  }
  function car(c, x, y) { // 5호 광차(손수레): 가운데 x, 바퀴 바닥 y — 오른쪽으로 달림(앞 등)
    px(c, x - 9, y - 6, 18, 6, OUT); px(c, x - 8, y - 5, 16, 3, '#8A6048'); px(c, x - 8, y - 5, 16, 1, '#C49A6A'); px(c, x - 4, y - 10, 3, 5, OUT); px(c, x - 3, y - 9, 1, 4, '#5C4038'); px(c, x - 5, y - 11, 7, 2, OUT); px(c, x - 4, y - 10, 5, 1, '#A07858'); // 펌프 손잡이
    px(c, x - 6, y - 2, 3, 2, '#1E1A2E'); px(c, x + 4, y - 2, 3, 2, '#1E1A2E'); px(c, x - 5, y - 2, 1, 1, '#8A90A0'); px(c, x + 5, y - 2, 1, 1, '#8A90A0');
    px(c, x + 8, y - 7, 2, 3, OUT); px(c, x + 8, y - 6, 1, 1, blink(350) ? '#FFF6E5' : '#F7C77E'); px(c, x + 2, y - 4, 4, 1, '#E9E4DC'); // 앞 등 + '5' 표 자리
  }
  function puff(c, x, y, r, cols) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = (i * i + j * j) / (r * r); if (d <= 1 && d < 0.55 + P.bay(x + i, y + j) / 16 * 0.45) px(c, x + i, y + j, 1, 1, j < 0 ? cols[0] : cols[1]); } }
  function outside(c, st, o, inf) {
    const v = st.v, adult = st.mode === 'adult', tr = v.tracks || {}; const r = inf.rail;
    if (st.pv && !st.guardDone) { const go = st.pv === 'up' ? 'down' : st.pv === 'down' ? 'up' : null; if (go) { const ph = P.reduced ? 0 : Math.floor(P.now / 110) % 6; for (let x = r.gx + 2; x < inf.works[go][0] - 3; x++) { if ((x - ph + 600) % 6 > 2) continue; const y = x < r.gx + r.bend ? r.main + (r[go] - r.main) * (x - r.gx) / r.bend : r[go]; px(c, o.x + x, o.y + Math.round(y), 1, 1, '#F7C77E'); px(c, o.x + x, o.y + Math.round(y) - 1, 1, 1, '#FBE3A6'); } } } // 미리 보기: 광차가 갈 쪽(지키는 쪽의 반대) 선로 위를 흐르는 점선
    ['up', 'down'].forEach(sd => { const t = tr[sd]; if (!t) return; const kind = OBJ[t.token] || 'people'; const [wx, wy] = inf.works[sd]; const hit = st.carDone && st.carSide === sd; const flat = hit && kind !== 'people' && kind !== 'bear';
      const n = Math.min(t.n || 1, 5); const g = st.groups && st.groups[sd]; const wd = kind === 'people' ? figW(n) + (n <= 1 ? 8 : 0) : kind === 'bear' ? 30 : kind === 'store' ? 24 : 34;
      if (st.pv === sd && !st.guardDone && blink(400)) { px(c, o.x + wx - 3, o.y + wy + 2, wd + 6, 1, '#F7C77E'); } // 미리 보기: 지킬 쪽 발밑 등불색 줄
      token(c, kind, n, o.x + wx, o.y + wy, flat, adult, sd, g && g.prop);
      if (t.fog || (hit && !flat)) { const np = Math.max(3, Math.ceil(wd / 7)); for (let k = 0; k < np; k++) puff(c, o.x + wx + 2 + k * 7, o.y + wy - 5 - (k % 2) * 2, 6, ['#C8B8C8', '#9A8AA0']); } // 안개 문항·사람 무리: 결과는 안개 덩어리로 가림(다친 모습은 그리지 않음)
      if (flat) for (let k = 0; k < 3; k++) puff(c, o.x + wx + 5 + k * 9, o.y + wy - 5, 3, ['#C8B8C8', '#9A8AA0']); });
    ['up', 'down'].forEach(sd => { const b = st.bars[sd]; let k = b.k; if (st.pv === sd && !b.locked && !st.guardDone) k = Math.max(k, P.reduced ? 0.5 : (blink(260) ? 0.5 : 0.2)); if (st.hes) k = Math.max(k, 0.5); const q = inf.bars[sd]; barrier(c, o.x + q[0], o.y + q[1], k, st.hes ? 'amber' : b.k >= 1 ? 'red' : 'off'); });
    const [cx, cy] = carAt(st, inf); car(c, o.x + Math.round(cx), o.y + Math.round(cy) + 1);
  }
  function model(c, st, o, inf) { // 선로 모형판 램프: 내려간 차단기(빨강) · 미리 보기 표지 · 광차 자리
    const m = inf.model; ['up', 'down'].forEach(sd => { const yy = m.my + (sd === 'up' ? -3 : 3); const on = st.bars[sd].k >= 1 || (st.pv === sd && blink(260)); px(c, o.x + m.mg + 16, o.y + yy - 1, 3, 3, on ? '#E06A5A' : '#4A4060'); });
    const k = Math.min(2, st.carT) / 2; const yy = st.carSide && st.carT > 1 ? m.my + (st.carSide === 'up' ? -3 : 3) : m.my; px(c, o.x + m.mx0 + 6 + Math.round(k * (m.mx1 - m.mx0 - 14)), o.y + yy - 1, 2, 2, '#F7C77E');
  }
  /** 벽 별 시계 자리(화면): 가로 = 화면 오른쪽 위 50칸 안(톱니 아래), 세로 = 뒷벽 창 오른쪽 */
  function clockAt(o, inf) { return o.L === 'L' ? [P.W - 28, o.y + 31] : [o.x + inf.clock[0], o.y + inf.clock[1]]; }
  function stars(c, o, inf) {
    const frac = SV.lamp ? SV.lamp.frac : 1; const lit = Math.min(7, Math.floor((1 - frac) * 7 + 0.001)); const [sx, sy] = clockAt(o, inf);
    blit(c, 'sj_clock', sx - INFO.clk.ox, sy - INFO.clk.oy);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.95 + i * 1.1 / 6); const x = Math.round(sx + Math.cos(a) * 9), y = Math.round(sy + Math.sin(a) * 7 + 4);
      if (i < lit) { const col = i === lit - 1 && blink(300) ? '#FFF6E5' : '#F7C77E'; px(c, x - 1, y, 3, 1, col); px(c, x, y - 1, 1, 3, col); } else { px(c, x, y, 1, 1, '#8A90B8'); } }
    if (SV.lamp && SV.lamp.last5 && blink(250)) for (let a = 0; a < 32; a++) { const an = a / 32 * Math.PI * 2; px(c, Math.round(sx + Math.cos(an) * 17), Math.round(sy + Math.sin(an) * 17), 1, 1, '#FBE3A6'); } // 마지막 5초: 테 둘레 깜빡
    const lamps = SV.gateLamps || []; for (let i = 0; i < 7; i++) if (lamps[i]) px(c, sx - 10 + i * 3, sy + 9, 2, 1, lamps[i] === 'up' ? '#FBE3A6' : '#8FA3CF'); // 지난 문항 흔적(시계 아래쪽 작은 칸)
  }
  function consoleName(st) { const pk = st.picked && st.picked !== 'mid' ? 'pk_' + st.picked : null; const pv = st.pv && !st.guardDone ? (blink(260) ? 'pv_' + st.pv : 'idle') : 'idle'; return 'con_' + (pk || (st.picked === 'mid' ? 'pk_mid' : pv)) + (st.coin ? '_c' : ''); }
  function draw2(c, st) {
    const o = R.org(), inf = INFO.sj[o.L]; const hs = heroSheet(st);
    layer(c, 'sj_' + o.L + '_back', o);
    outside(c, st, o, inf); layer(c, 'sj_' + o.L + '_win', o);
    model(c, st, o, inf); stars(c, o, inf);
    const lamp = [o.x + inf.lamp[0], o.y + 24]; const warmTo = (x, y, k) => Object.assign(dirTo(x, y, lamp[0], lamp[1]), { col: WARM, k: k || 1 });
    const nx = o.x + inf.no[0], ny = o.y + inf.no[1]; person(c, 'no', st.carDone ? 'point' : (talking('no') ? 'talk' : 'idle'), nx, ny, false, null, talking('no'), [warmTo(nx, ny, 0.8)]); seeNo(nx, ny);
    const sx = o.x + inf.soeun[0], sy = o.y + inf.soeun[1]; person(c, 'soeun', st.carDone ? 'startle' : (talking('soeun') ? 'talk' : 'nervous'), sx, sy, true, null, talking('soeun'), [warmTo(sx, sy)]);
    const cx = o.x + inf.console[0], cy = o.y + inf.console[1]; const cn = consoleName(st); const CO = INFO.con; blit(c, FR[cn] ? cn : 'con_idle', cx - CO.ox, cy - CO.oy);
    if (st.coinFly) { const k = st.coinFly.k; const yy = cy - 39 - Math.round(Math.sin(k * Math.PI) * 20); const w = [5, 3, 1, 3][Math.floor(k * 12) % 4]; px(c, cx - Math.ceil(w / 2) - 1, yy - 3, w + 2, 6, OUT); px(c, cx - Math.ceil(w / 2), yy - 2, w, 4, '#E8B85A'); px(c, cx - Math.ceil(w / 2), yy - 2, w, 1, '#FBE3A6'); } // 동전이 전등 아래 빙글
    const hx = o.x + inf.me[0], hy = o.y + inf.me[1]; const press = !!st.picked; person(c, hs, press ? (st.mode === 'adult' ? 'push' : 'reach') : st.pv ? 'reach' : (talking('me') ? 'talk' : 'idle'), hx, hy, false, press ? 1 : st.pv ? 0 : null, talking('me'), [warmTo(hx, hy)]);
  }

  // ───────── 공개 ─────────
  R.draw = function (c, st) { SV.noSeen = false; if (!st || !st.room) return; R.drawnAt = P.now; if (st.room === 3) draw3(c, st); else draw2(c, st); };
  /** 이번 프레임에 실내 무대를 그렸는가(real.js: 기기 테두리의 작은 시계 탭을 숨김 — 창·별 시계와 겹치지 않게) */
  R.shown = () => R.drawnAt === P.now;
  R.preview = function (st, side) { if (st) st.pv = side || null; };
  /** 2장 버튼판 터치 칸(화면 필드 좌표). 한 칸이 화면에서 44px 이상이 되게 배율·dpr 로 넓힘(휴대전화 3배·dpr 2 → 30칸).
   *  ▲ = 판 왼쪽 반(버튼 + 앞면 ▲ 이름표), ▼ = 오른쪽 반, 동전 = 판 뒤 턱에 세워 둔 동전과 그 위 */
  R.boardRects = function (st) {
    if (!st || st.room !== 2) return []; const o = R.org(), inf = INFO.sj[o.L]; const cx = o.x + inf.console[0], top = o.y + inf.console[1] - 36;
    const need = Math.max(22, Math.ceil(44 * (P.dpr || 1) / P.s)); const y0 = top - (st.coin ? 0 : 6); const h = Math.max(need, 30);
    const out = [{ side: 'up', x: cx - need, y: y0, w: need, h }, { side: 'down', x: cx, y: y0, w: need, h }];
    if (st.coin) out.push({ side: 'mid', x: cx - Math.ceil(need / 2), y: top - need, w: need, h: need }); return out;
  };
  /** 확정 연출. 3장: 패가 손에서 접시로 날아가 '쿵' → 0.8초 끝까지 기욺 '철컥' → 칠판 한 획. 2장: 버튼 꾹 → 차단기 내려옴 '땡' → 광차가 반대 갈래로 */
  R.confirm = async function (st, side, words) {
    const o = R.org();
    if (st.room === 3) {
      st.pv = null; const inf = INFO.jr[o.L]; const B = INFO.bal; const bx = inf.bal[0], by = inf.bal[1]; const pans = B.pans[7];
      const to = side === 'mid' ? [bx + B.hang[0], by + B.hang[1]] : [bx + (side === 'up' ? pans[0][0] + 6 : pans[1][0] - 6), by + (side === 'up' ? pans[0][1] : pans[1][1]) - 1];
      const h0 = handAt(st, o, inf);
      st.wFly = { x0: h0[0], y0: h0[1], x1: o.x + to[0], y1: o.y + to[1], k: 0 }; st.weightAt = 'fly'; // 손을 떠난 순간부터 손은 빈손(idle)
      await P.tween(P.reduced ? 1 : 420, k => { st.wFly.k = P.ease.io(k); }); st.wFly = null; st.weightAt = side; sfx(side === 'mid' ? 'cursor' : 'stamp');
      P.bubble(side === 'mid' ? R.STR.click : R.STR.thunk, o.x + to[0], o.y + to[1] - 22, 700);
      const t0 = 0, t1 = side === 'up' ? -1 : side === 'down' ? 1 : 0;
      await P.tween(P.reduced ? 1 : 800, k => { st.tilt = t0 + (t1 - t0) * P.ease.io(k); }); st.tilt = t1; sfx('clack');
      P.bubble(R.STR.clank, o.x + bx, o.y + by - 50, 900);
      SV.scaleTally = SV.scaleTally || {}; SV.scaleTally[side] = (SV.scaleTally[side] || 0) + 1; st.chosen = side;
      await P.wait(P.reduced ? 1 : 300); return;
    }
    // 2장
    const inf = INFO.sj[o.L]; let guard = side; st.pv = null;
    if (guard === 'mid') { st.picked = 'mid'; sfx('cursor'); st.coinFly = { k: 0 }; await P.tween(P.reduced ? 1 : 700, k => { st.coinFly.k = k; }); st.coinFly = null; { const cc = inf.console; P.bubble((words && words.coin) || '팅', o.x + cc[0], o.y + cc[1] - 44, 900); } await P.wait(P.reduced ? 1 : 300); guard = Math.random() < 0.5 ? 'up' : 'down'; }
    st.picked = guard; st.guardDone = guard; sfx('clack'); await P.wait(P.reduced ? 1 : 160);
    const b = st.bars[guard]; b.locked = true; await P.tween(P.reduced ? 1 : 500, k => { b.k = k; }); b.k = 1; sfx('stamp');
    const q = inf.bars[guard]; P.bubble(R.STR.ding, o.x + q[0] - 8, o.y + q[1] - 20, 900);
    st.carSide = guard === 'up' ? 'down' : 'up'; st.blade = st.carSide;
    await P.tween(P.reduced ? 1 : 1500, k => { st.carT = 2 * P.ease.io(k); }); st.carT = 2; st.carDone = true; sfx('whoosh');
    await P.wait(P.reduced ? 1 : 500); return guard;
  };
  /** 망설임: 3장 = 구름이 달을 다 덮고 저울이 수평 언저리에서 흔들리다 멈춤(추는 손에) / 2장 = 차단기 둘 다 반쯤 + 노란 등, 광차는 갈림점 앞에서 섬 */
  R.hesitate = async function (st) {
    st.pv = null; st.hes = true;
    if (st.room === 3) { st.wobble = 1; await P.tween(P.reduced ? 1 : 1400, k => { st.wobble = 1 - k; }); st.wobble = 0; return; }
    await P.tween(P.reduced ? 1 : 900, k => { st.carT = 0.8 * P.ease.out(k); }); st.carT = 0.8; sfx('brake'); await P.wait(P.reduced ? 1 : 400);
  };
  /** 3장 결과: 흰 천의 상황 그림이 결과 그림으로 디더 전환(망설임 H 는 상황 그림 그대로 멈춤 — 대본 v3) */
  R.slide = async function (st, id, key) {
    if (!st || st.room !== 3 || key === 'H') return; const idx = INFO.slides[st.mode] || {}; const nm = (idx[id] || {})[key]; if (!nm) return;
    st.projOn = true; st.slide = nm; st.slideK = 0; st.result = true; sfx('cursor'); await P.tween(P.reduced ? 1 : 700, k => { st.slideK = k; }); st.slideK = 1;
  };
  R.slideOf = (mode, id, key) => ((INFO.slides[mode] || {})[id] || {})[key] || null;
  /** 3장 카드 갈래 표지(데이터 tilt up/mid/down 은 그대로, 화면 표지만 ◀●▶) */
  R.cardTag = side => R.STR.tag[side] + ' ' + R.STR.word[side];
})();
