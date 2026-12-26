/* 스토리 깊이 보강(story_depth_v1) 공용 도우미 — 엔진은 안 건드리고 장면의 fxScreen·call·비트로만 씀.
 *  D.SIDE  인물 시점 장면 틀: 필름 테두리 + 모서리 디더(지우가 모르는 장면 표식) · 대사 줄 만들기(N 해설 / Th 속마음 / Sy 대화)
 *  D.INS   인서트 클로즈업(Katana Zero 식 끊어 붙이기): 화면 격자(B 한 칸)에 손·물건 클로즈업을 직접 그림. 길게 누르기 진행 k 로 그림이 바뀜.
 *  D.PEAK  갈등 정점 장치 비트 묶음(정적 → 두둥, 심장, 결정 직전 어둠, 문 쾅, 휴대폰 알림, 째깍 압박, 인서트 한 컷)
 * 파일 이름 side0_kit — scenes/ 는 이름순으로 붙으므로 side_adult·side_kid 보다 먼저 읽힘(장면 함수는 재생할 때 D.SIDE 를 찾으므로 순서와 상관없이 안전). */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ───────── 인서트 클로즈업 ─────────
  // S.ins = {kind, k(0~1 진행), t0, txt}. 화면 격자 g(W×H) 가운데에 110×76 안쪽으로 그림(세로 화면 폭 ≈ 120 에도 들어감).
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const DITH = (g, x, y, w, h, c, d) => {  g.save(); const A = g.globalAlpha; g.fillStyle = c; if (typeof d !== 'function') { g.globalAlpha = A * Math.max(0, Math.min(1, d)); g.fillRect(x, y, w, h); } else for (let j = 0; j < h; j++) { let i0 = 0, p = -1; for (let i = 0; i <= w; i++) { const q = i < w ? Math.max(0, Math.min(12, Math.round(d(x + i, y + j) * 12 + ((i ^ j) & 1) * 0.3 - 0.15))) : -2; if (q !== p) { if (p > 0) { g.globalAlpha = A * p / 12; g.fillRect(x + i0, y + j, i - i0, 1); } i0 = i; p = q; } } } g.restore(); }; // 2026-12-26: 점무늬 대신 열두 단 투명도
  const KIND = {
    // 손목 + 살구색 파스(k 만큼 붙음, 다 붙으면 서늘한 바람 줄) — 엄마·윤 팀장
    patch(g, cx, cy, k, S, t) {
      R(g, cx - 60, cy - 6, 120, 20, '#E2B48E'); R(g, cx - 60, cy - 6, 120, 3, '#F4D9B8'); R(g, cx - 60, cy + 12, 120, 2, '#B98068');   // 팔뚝(가로)
      R(g, cx + 34, cy - 10, 30, 28, S.insSleeve || '#8FB8B0'); R(g, cx + 34, cy - 10, 2, 28, '#5E8682');                         // 소매
      R(g, cx - 64, cy - 9, 14, 24, '#F4D9B8'); R(g, cx - 66, cy - 4, 4, 14, '#E2B48E');                                              // 손 쪽
      const w = Math.round(44 * k); if (w > 0) { R(g, cx - 22, cy - 5, w, 16, '#F2B88E'); R(g, cx - 22, cy - 5, w, 2, '#FAD2B0'); for (let i = 0; i < w; i += 3) R(g, cx - 22 + i, cy + 2, 1, 1, '#E09A70'); }
      if (k < 1) { R(g, cx - 22 + w, cy - 6, 3, 18, '#FFF6E5'); R(g, cx - 19 + w, cy - 12 + Math.round(Math.sin(t / 90) * 1), 5, 6, '#F4D9B8'); }   // 떼어 내는 종이 껍질 + 손끝
      else for (let i = 0; i < 3; i++) { const yy = cy - 18 + i * 5, xx = cx - 30 + ((t / 30 + i * 13) % 70); R(g, xx, yy, 8, 1, '#BFE3F2'); R(g, xx + 8, yy, 3, 1, '#E8F6FC'); }
    },
    // 동생 이마에 댄 손등(반창고 전) — 열기 줄이 k 만큼 오르다 잦아듦
    forehead(g, cx, cy, k, S, t) {
      R(g, cx - 56, cy - 14, 112, 40, '#E9E4DC'); R(g, cx - 56, cy - 14, 112, 2, '#FFF6E5');                    // 베개
      R(g, cx - 36, cy - 26, 58, 44, '#F4D9B8'); R(g, cx - 36, cy - 26, 58, 12, '#4A3438'); R(g, cx - 32, cy - 14, 4, 6, '#4A3438');   // 동생 이마·머리
      R(g, cx - 18, cy + 6, 6, 2, '#1E1A2E'); R(g, cx + 4, cy + 6, 6, 2, '#1E1A2E'); R(g, cx - 22, cy + 10, 8, 3, '#E9A0A0'); R(g, cx + 6, cy + 10, 8, 3, '#E9A0A0');
      const hy = cy - 16 + Math.round((1 - Math.min(1, k * 3)) * -20);
      R(g, cx - 11, hy - 1, 52, 14, '#B98068'); R(g, cx - 10, hy, 50, 12, '#EFC9A4'); R(g, cx - 10, hy, 50, 2, '#FFF1DE'); R(g, cx - 10, hy + 10, 50, 2, '#E2B48E'); for (let i = 0; i < 4; i++) R(g, cx - 4 + i * 9, hy + 3, 1, 4, '#E2B48E'); R(g, cx + 40, hy - 2, 26, 16, '#F2A65A'); R(g, cx + 40, hy - 2, 2, 16, '#C8743E');   // 손등 + 주황 소매
      const heat = k < 0.7 ? k / 0.7 : 1 - (k - 0.7) / 0.6;
      for (let i = 0; i < 4; i++) { const xx = cx - 4 + i * 11, ph = (t / 70 + i * 2) % 12; if (heat * 12 > ph) for (let j = 0; j < 6; j++) R(g, xx + Math.round(Math.sin((j + t / 60) * 1.3)), hy - 4 - ph - j, 1, 1, j % 2 ? '#F2A65A' : '#F7C77E'); }
    },
    // 벽 시간표에 형광펜 줄(수요일 병원·금요일 마감) — 서윤 / 어른판 탁상 달력
    hiliter(g, cx, cy, k, S, t) {
      const adult = S.insAdult; R(g, cx - 54, cy - 34, 108, 70, adult ? '#F2EAD8' : '#FFF6E5'); R(g, cx - 54, cy - 34, 108, 10, adult ? '#5E6E9A' : '#9FD0F0');
      const cols = ['#9FD0F0', '#E9A0A0', '#A9C79A', '#C9B8E8', '#F7C77E'];
      for (let d = 0; d < 5; d++) for (let r = 0; r < 5; r++) { const x = cx - 50 + d * 20, y = cy - 20 + r * 11; if (adult) { R(g, x + 6, y + 3, 4, 2, '#ABA6AE'); } else if ((d * 3 + r) % 5 !== 4) R(g, x, y, 17, 8, cols[(d + r) % 5]); }
      if (adult) { R(g, cx - 12, cy - 9, 18, 9, '#E9A0A0'); R(g, cx + 30, cy + 13, 18, 9, '#E9A0A0'); }
      const L = Math.round(k * 90), x0 = cx - 12;
      if (L > 0) { DITH(g, x0, cy - 20, Math.min(L, 18), 55, '#FFF06A', 0.85); if (L > 40) DITH(g, cx + 30, cy - 20, Math.min(L - 40, 18), 55, '#FFF06A', 0.85); }
      const px = L <= 40 ? x0 + Math.min(L, 18) : cx + 30 + Math.min(L - 40, 18), py = cy - 20 + (Math.round(t / 50) % 40);
      R(g, px, py - 18, 6, 20, '#FFF06A'); R(g, px, py - 18, 6, 4, '#3A3150'); R(g, px + 1, py + 2, 4, 3, '#E8D84A'); R(g, px + 6, py - 14, 10, 12, '#F4D9B8'); R(g, px + 6, py - 4, 3, 2, '#FFF06A');   // 형광펜 + 노란 물 묻은 손끝
    },
    // 휴대폰 입력창 사과 문자를 한 글자씩 지움 — 재민(어린이·어른)
    phone(g, cx, cy, k, S, t) {
      R(g, cx - 34, cy - 40, 68, 82, '#1E1A2E'); R(g, cx - 31, cy - 36, 62, 70, '#2B2F4E'); R(g, cx - 31, cy - 36, 62, 9, '#3D4470');
      P.text(g, S.insName || '', cx - 28, cy - 37, 1, '#C3CEDF');
      const full = [...(S.insTxt || '')]; const n = Math.max(0, Math.round(full.length * (1 - k)));
      R(g, cx - 29, cy + 12, 58, 20, '#E9E4DC'); const lines = []; let cur = ''; full.slice(0, n).forEach(ch => { if (P.measure(cur + ch) > 54) { lines.push(cur); cur = ''; } cur += ch; }); lines.push(cur);
      lines.slice(-2).forEach((l, i) => P.text(g, l, cx - 27, cy + 12 + i * 9 - (lines.length > 1 ? 0 : -4), 1, '#1E1A2E'));
      if (Math.floor(t / 400) % 2 === 0) { const lw = P.measure(lines[lines.length - 1] || ''); R(g, cx - 26 + lw, cy + 14 + (Math.min(2, lines.length) - 1) * 9, 1, 8, '#3A3150'); }
      R(g, cx + 24, cy + 34, 22, 16, '#F4D9B8'); R(g, cx + 20, cy + 30, 10, 8, '#F4D9B8'); if (S.insBand) { R(g, cx + 22, cy + 32, 6, 3, '#FFF6E5'); R(g, cx + 27, cy + 31, 2, 2, '#FBE3A6'); }   // 엄지(+ 너덜한 반창고)
    },
    // 진열대 빈자리 닦기 → 회중시계 올려놓기 — 가게 주인
    shelf(g, cx, cy, k, S, t) {
      R(g, cx - 60, cy + 4, 120, 8, '#9C7A64'); R(g, cx - 60, cy + 4, 120, 2, '#C29C7E'); R(g, cx - 60, cy + 12, 120, 3, '#5C4038');
      R(g, cx - 60, cy - 36, 120, 40, '#3E2C2C'); for (let i = 0; i < 5; i++) R(g, cx - 56 + i * 26, cy - 30, 18, 30, '#5C4038');
      const wiped = Math.round(k * 80); DITH(g, cx - 40 + wiped, cy + 3, 80 - wiped, 2, '#C9C2CC', 0.6);
      if (k < 0.92) { const rx = cx - 40 + wiped; R(g, rx - 6, cy - 6, 14, 10, '#E9E4DC'); R(g, rx - 4, cy - 14, 12, 9, '#C29C7E'); }   // 천 + 손
      else { const ox = cx - 6, oy = cy - 14; R(g, ox, oy, 14, 18, '#A87A2C'); R(g, ox + 1, oy + 1, 12, 16, '#E8B54A'); R(g, ox + 3, oy + 3, 8, 12, '#FFF6E5'); R(g, ox + 6, oy - 4, 2, 4, '#A87A2C');
        const a = (t / 1000) * Math.PI * 2 / 6; R(g, ox + 7, oy + 9, 1, 1, '#1E1A2E'); R(g, ox + 7 + Math.round(Math.sin(a) * 3), oy + 9 - Math.round(Math.cos(a) * 4), 1, 1, '#1E1A2E'); R(g, ox + 7, oy + 6, 1, 3, '#3A3150'); }
    },
    // 회중시계 뚜껑 안 누런 쪽지 글씨
    note(g, cx, cy, k, S, t) {
      const s = S.insTxt || ''; const hw = Math.max(50, Math.round(P.measure(s) / 2) + 14);
      R(g, cx - hw - 10, cy - 30, hw * 2 + 20, 60, '#A87A2C'); R(g, cx - hw - 6, cy - 26, hw * 2 + 12, 52, '#E8B54A'); R(g, cx - hw, cy - 18, hw * 2, 36, '#E9D6A8'); DITH(g, cx - hw, cy - 18, hw * 2, 36, '#C9B48C', 0.25); P.text(g, s, Math.round(cx - P.measure(s) / 2), cy - 5, 1, '#6E5446');
    },
    // 연습장/포스트잇 칸 선 지우고 넓히기 — 서윤(어린이 연습장 · 어른 포스트잇 목차)
    grid(g, cx, cy, k, S, t) {
      const adult = S.insAdult; R(g, cx - 52, cy - 32, 104, 64, adult ? '#FBE3A6' : '#FFF6E5'); for (let y = cy - 24; y < cy + 30; y += 8) R(g, cx - 50, y, 100, 1, adult ? '#E8C47E' : '#C9D8EE');
      const split = Math.round(cx + 10 - 30 * k);   // 서윤 칸 경계가 왼쪽으로 물러나 재민 칸이 넓어짐
      R(g, cx - 48, cy - 22, 1, 46, '#3A3150'); R(g, cx + 48, cy - 22, 1, 46, '#3A3150'); R(g, cx - 48, cy - 22, 97, 1, '#3A3150'); R(g, cx - 48, cy + 24, 97, 1, '#3A3150');
      DITH(g, cx + 10, cy - 22, 1, 46, '#76717F', 1 - k);   // 옛 선(지워짐)
      R(g, split, cy - 22, 1, 46, '#3A3150');
      R(g, split + 6, cy - 14, Math.max(0, cx + 40 - split - 6), 22, adult ? '#F2D9B2' : '#FBE3A6');   // 재민 그림·현장안 칸
      P.text(g, S.insTxt || '', split + 8, cy - 12, 1, '#7E4A38');
      R(g, split - 2, cy + 24 - Math.round(k * 40), 3, 14, '#F7C77E'); R(g, split - 2, cy + 24 - Math.round(k * 40) + 12, 3, 3, '#3A3150');   // 연필
    },
    // 상처 없는 귤 두 알을 종이 봉지에 — 엄마
    tang(g, cx, cy, k, S, t) {
      R(g, cx - 56, cy + 6, 70, 26, '#9C7A64'); for (let i = 0; i < 9; i++) { const x = cx - 52 + (i % 5) * 13, y = cy - 4 + Math.floor(i / 5) * 9; R(g, x, y, 11, 10, '#F2A65A'); R(g, x + 2, y + 1, 3, 2, '#F7C77E'); }
      R(g, cx + 18, cy - 10, 30, 42, '#C29C7E'); R(g, cx + 18, cy - 10, 30, 3, '#D9B898'); R(g, cx + 18, cy - 10, 2, 42, '#9C7A64');
      const n = k < 0.5 ? 0 : k < 1 ? 1 : 2; for (let i = 0; i < n; i++) { R(g, cx + 22 + i * 12, cy - 16, 11, 10, '#F2A65A'); R(g, cx + 24 + i * 12, cy - 15, 3, 2, '#F7C77E'); R(g, cx + 27 + i * 12, cy - 18, 2, 2, '#4E6E52'); }
      const hx = n >= 2 ? cx + 30 : lerpN(cx - 30, cx + 26, (k * 2) % 1); R(g, hx, cy - 30, 18, 14, '#F4D9B8'); R(g, hx, cy - 24, 18, 3, '#E2B48E'); if (n < 2) { R(g, hx + 4, cy - 18, 11, 10, '#F2A65A'); R(g, hx + 6, cy - 17, 3, 2, '#F7C77E'); }
    },
    // 빨간 펜 보고서 넘기기 → 마지막 장 붉은 도장 — 윤 팀장
    report(g, cx, cy, k, S, t) {
      const pages = 4, cur = Math.min(pages - 1, Math.floor(k * pages)); R(g, cx - 44, cy - 34, 88, 70, '#76717F');
      R(g, cx - 42, cy - 34, 84, 68, '#F2EAD8'); for (let y = cy - 26; y < cy + 28; y += 6) R(g, cx - 36, y, 60, 1, '#ABA6AE');
      if (cur < pages - 1) { R(g, cx - 30, cy - 10, 50, 1, '#D8343A'); R(g, cx - 30, cy + 8, 40, 2, '#D8343A'); P.text(g, S.insTxt || '', cx - 36, cy - 30, 1, '#D8343A'); }
      else { R(g, cx + 8, cy + 6, 26, 20, '#D8343A'); R(g, cx + 10, cy + 8, 22, 16, '#F2EAD8'); R(g, cx + 12, cy + 10, 18, 12, '#E9A0A0'); }
      const f = (k * pages) % 1; if (k < 1 && f > 0.2) { const w = Math.round(84 * (1 - f)); R(g, cx - 42 + 84 - w, cy - 34, w, 68, '#E9E4DC'); R(g, cx - 42 + 84 - w, cy - 34, 1, 68, '#ABA6AE'); }
    },
    // 협력사 수치를 표로 옮겨 적기(표가 기본 틀을 넘어 길어짐) — 송재민(어른판)
    table(g, cx, cy, k, S, t) {
      R(g, cx - 54, cy - 36, 108, 74, '#E9E4DC'); R(g, cx - 54, cy - 36, 108, 8, '#5E6E9A');
      const rows = 4 + Math.round(k * 5); for (let r = 0; r < rows; r++) { const y = cy - 24 + r * 7; R(g, cx - 50, y, 100, 1, '#ABA6AE'); for (let c = 0; c < 4; c++) R(g, cx - 46 + c * 25, y + 2, 10 + (r * 3 + c) % 8, 2, r > 3 ? '#D8343A' : '#56609A'); }
      R(g, cx - 54, cy + 4, 108, 1, '#3A3150'); P.text(g, '— 기본 틀 —', cx + 8, cy + 6 - 10, 1, '#76717F');
    },
    // 손등/검지 반창고(갈등 장면 복선 인서트, 진행 없음)
    band(g, cx, cy, k, S, t) {
      R(g, cx - 60, cy + 8, 120, 26, '#FFF6E5'); for (let i = 0; i < 6; i++) R(g, cx - 54 + i * 18, cy + 14, 12, 10, ['#F2A65A', '#7FA67A', '#5A86C0'][i % 3]);   // 도화지 끝(문방구 골목)
      R(g, cx - 30, cy - 18, 60, 30, '#F4D9B8'); R(g, cx - 30, cy - 18, 60, 3, '#FFF1DE'); R(g, cx + 30, cy - 20, 30, 30, S.insSleeve || '#F2A65A');
      R(g, cx - 10, cy - 10, 16, 8, '#FFF6E5'); R(g, cx - 10, cy - 10, 16, 1, '#FBE3A6'); R(g, cx - 6, cy - 8, 6, 4, '#F2EAD8'); R(g, cx - 11, cy - 6, 1, 3, '#C9B48C');   // 삐뚤한 반창고
    },
  };
  function lerpN(a, b, k) { return a + (b - a) * k; }
  const INS = D.INS = {
    KIND,
    show: (kind, o) => S => { S.ins = Object.assign({ kind, k: 0, t0: P.now }, o || {}); if (o) ['insTxt', 'insName', 'insBand', 'insAdult', 'insSleeve'].forEach(n => { if (o[n] != null) S[n] = o[n]; }); },
    hide: () => S => { S.ins = null; },
    k: (S, k) => { if (S.ins) S.ins.k = k; },
    // 화면 격자에 그림: 인서트(있으면) → 필름 테두리(인물 시점 장면이면)
    draw(g, S, W, H) {
      const I = S.ins; if (!I) return; const t = P.now - I.t0;
      R(g, 0, 0, W, H, '#140F1C'); DITH(g, 0, 0, W, H, '#1E1A2E', 0.5);
      const cx = Math.round(W / 2), cy = Math.round(H / 2) - 4; const f = KIND[I.kind];
      if (INS.drawArt && INS.drawArt(g, S, W, H, I.kind, clamp(I.k, 0, 1), t)) { /* zz_closeups.js 의 화면 가득 그림 */ } else {
      const sc = (W >= 280 && H >= 180) ? 2 : 1;   // 갈등 고조 검수: 가로 화면에선 인서트를 2배로(화면 가운데 작게 보이던 문제) — 세로는 1배
      if (f && sc === 1) f(g, cx, cy, clamp(I.k, 0, 1), S, t);
      else if (f) { const oc = INS._oc || (INS._oc = document.createElement('canvas')); oc.width = 136; oc.height = 96; const og = oc.getContext('2d'); og.clearRect(0, 0, 136, 96); f(og, 68, 46, clamp(I.k, 0, 1), S, t); g.imageSmoothingEnabled = false; g.drawImage(oc, cx - 136, cy + 4 - 96, 272, 192); }
      }
      if (t < 70) { g.globalAlpha = 0.5 * (1 - t / 70); R(g, 0, 0, W, H, '#FFF6E5'); g.globalAlpha = 1; }   // 끊어 붙이는 순간 흰 번쩍 한 칸
      g.fillStyle = '#0B0A12'; [[0, 0.75], [2, 0.45], [4, 0.2]].forEach(([e, a]) => { g.globalAlpha = a; g.fillRect(e, e, W - 2 * e, 2); g.fillRect(e, H - e - 2, W - 2 * e, 2); g.fillRect(e, e + 2, 2, H - 2 * e - 4); g.fillRect(W - e - 2, e + 2, 2, H - 2 * e - 4); }); g.globalAlpha = 1;   // 인서트 둘레 어둠(세 단)
    },
    fxScreen: (g, S, o) => { if (!S.ins) return false; INS.draw(g, S, o.W, o.H); },
  };

  // ───────── 인물 시점 장면 틀 ─────────
  const filmCache = {};
  function film(W, H, col) {
    const key = W + 'x' + H + col; if (filmCache[key]) return filmCache[key];
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = col;
    const rr = Math.round(Math.min(W, H) * 0.34);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = Math.max(0, rr - x, x - (W - 1 - rr)), dy = Math.max(0, rr - y, y - (H - 1 - rr)); const d = Math.hypot(dx, dy) / rr;   // 모서리 둥근 디더
      const e = Math.min(x, W - 1 - x); const edge = e < 4 ? (4 - e) / 4 * 0.55 : 0;                                                  // 양옆 필름 띠
      const f = Math.max(edge, d > 0.55 ? (d - 0.55) / 0.45 * 0.95 : 0);
      const q = Math.min(8, Math.round(f * 9)); if (q > 0) { g.globalAlpha = q / 8; g.fillRect(x, y, 1, 1); }
    }
    g.globalAlpha = 1; g.fillStyle = 'rgba(233,214,168,0.35)'; for (let y = 6; y < H - 6; y += 7) { g.fillRect(1, y, 2, 3); g.fillRect(W - 3, y, 2, 3); }   // 필름 구멍(옅게)
    filmCache[key] = cv; return cv;
  }
  const SIDE = D.SIDE = {
    // 장면 정의에 씌움: 필름 테두리·인서트를 그리는 fxScreen + 살아 있는 배우 + 표식 색조
    wrap(def, o) {
      o = o || {}; const prev = def.fxScreen;
      def.life = true;
      def.fxScreen = (g, S, sz) => {
        if (prev) prev(g, S, sz);
        if (S.ins) INS.draw(g, S, sz.W, sz.H);
        const age = P.now - (S.sideT0 || (S.sideT0 = P.now)); const k = clamp(age / 900, 0, 1);
        g.save(); g.globalAlpha = k * (o.filmA || 0.8); g.drawImage(film(sz.W, sz.H, o.film || '#0B0A12'), 0, 0); g.restore();
        if ((Math.floor(P.now / 83) % 3) === 0) { g.fillStyle = 'rgba(251,227,166,0.18)'; const s = Math.floor(P.now / 83); for (let i = 0; i < 5; i++) g.fillRect((s * 37 + i * 71) % sz.W, (s * 53 + i * 29) % sz.H, 1, 1); }   // 필름 낟알
      };
      return def;
    },
    N: (text, x) => Object.assign({ say: { text } }, x || {}),                                 // 해설(이름 없는 대화창)
    Th: (who, text, x) => Object.assign({ say: { who, think: true, text } }, x || {}),          // 속마음(생각 풍선)
    Sy: (who, name, text, x, o) => Object.assign({ say: Object.assign({ who, name, text }, o || {}) }, x || {}),   // 대화(이름표)
    // 장면 첫 비트: 표식 + 색조 + 필름이 서서히
    open: (cap, x) => Object.assign({ mark: '1.open', letterbox: true, caption: { text: cap, ms: 3400 }, trans: { type: 'fade', out: false, ms: 900 } }, x || {}),
    close: (x) => Object.assign({ trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true }, x || {}),
  };

  // ───────── 갈등 정점 장치(conflict_peak 용) — 비트 조각을 돌려줌(...PEAK.x() 로 펼쳐 씀) ─────────
  D.PEAK = {
    hush: (ms) => [{ music: { stop: true, fade: 300 }, ambient: null, wait: ms || 700 }],                                         // 음악·배경음을 빼고 정적
    dudung: (at, lv) => [{ sfx: ['dudung', 'thump'], cam: { punch: { lv: lv || 2, ms: 420, at }, shake: { amp: 1, ms: 260 } }, flash: 0.22 }],   // 두둥(번쩍 + 잠깐 줌인)
    heart: (n) => [{ sfx: 'heart', wait: 520 }].concat(n > 1 ? [{ sfx: 'heart', wait: 520 }] : []),                                   // 심장 두근
    brink: (at, port) => [{ cam: { zoom: { lv: 2, at, port: port == null ? 1 : port }, dark: 0.4, darkR: 0.6, darkMs: 500 }, sfx: 'heart' }],   // 결정·폭발 직전 어둠
    release: () => [{ cam: { dark: 0, darkMs: 400 } }],
    slam: (prop) => [Object.assign({ sfx: ['slide_door', 'thump'], cam: { shake: { amp: 2, ms: 300 } }, flash: 0.12, wait: 500 }, prop ? { prop: { id: prop, play: 'once', fps: 12 } } : {})],   // 문 쾅
    buzz: (who) => [{ sfx: ['blip', 'pop'], emote: who ? { who, icon: 'exclaim', ms: 700 } : undefined, wait: 260 }, { sfx: 'blip', wait: 400 }],   // 휴대폰 알림음(두 번)
    tickPress: (ms) => [{ call: async S => { const L = ms || 2400; let e = 0; while (e < L && !S.skip) { D.api.sfx('tick'); const d = Math.max(140, 520 - e / L * 380); await D.api.wait(d); e += d; } } }],   // 째깍 압박(점점 빨라짐)
    insert: (kind, ms, o) => [{ call: INS.show(kind, Object.assign({ k: 1 }, o || {})), sfx: 'glint', wait: ms || 1100 }, { call: INS.hide() }],   // 인서트 한 컷(손·물건 클로즈업)
  };
})();
