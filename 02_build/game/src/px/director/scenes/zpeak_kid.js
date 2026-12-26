/* 갈등 고조 장치(어린이판 10개) — 대본 script/neon/conflict_peak_v1.md 파트 Ⅰ (대사 원문 그대로, 줄마다 플레이어가 넘김)
 *  방식: 새 장면을 따로 만들지 않고 기존 장면(교실·부엌·밤 방)에 비트를 끼워 넣음 → 무대·배우·소품을 그대로 이어 씀.
 *  peak.k1 class_conflict(선택 앞) · k2 b12_morning(끝) · k3 b12_night(밤 방 앞) · k4 b23_school(재민 등장 앞) · k5 b23_night(전원 앞)
 *  peak.k6 b34_school(맨 앞) · k7 b34_school(선택 앞) · k8 b34_school(끝) · k9 b45_school(맨 앞) · k10 b45_school(끝, → cut.5)
 *  소리: D.SMP(BAZE ElevenLabs 효과음 mp3, build 가 window.DIR_SFX 로 넣음) + 엔진 합성음.
 *  파일 이름 zpeak — scenes/ 는 이름순으로 붙으므로 모든 장면·side_kid 배치 뒤에 읽힘. */
(function () {
  'use strict';
  const D = window.Director = window.Director || {}; D.scenes = D.scenes || {};
  const P = window.PX;
  const nickOf = ctx => (ctx && ctx.nick) || '지우';
  const NK = (nick, s) => { const l = nick.charCodeAt(nick.length - 1); const bat = l >= 0xAC00 && l <= 0xD7A3 && (l - 0xAC00) % 28 !== 0; return s.replace(/\{N\}(?:\[([^\/\]]*)\/([^\]]*)\])?/g, (m, a, b) => nick + (a == null ? '' : bat ? a : b)); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ───────── 표본 효과음(BAZE) ─────────
  const SMP = D.SMP = D.SMP || {
    ac: null, buf: {},
    ctx() { try { const a = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)()); if (a.state === 'suspended') a.resume(); return a; } catch (e) { return null; } },
    load(name) {
      const a = this.ctx(), src = (window.DIR_SFX || {})[name]; if (!a || !src) return Promise.resolve(null); if (this.buf[name]) return Promise.resolve(this.buf[name]);
      const bin = atob(src), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return new Promise(res => { try { a.decodeAudioData(u8.buffer, b => { this.buf[name] = b; res(b); }, () => res(null)); } catch (e) { res(null); } });
    },
    warm() { Object.keys(window.DIR_SFX || {}).forEach(n => this.load(n)); },
    play(name, vol, rate) {
      if (D.mute) return; const a = this.ctx(); if (!a) return;
      this.load(name).then(b => { if (!b || D.mute) return; const s = a.createBufferSource(); s.buffer = b; if (rate) s.playbackRate.value = rate; const g = a.createGain(); g.gain.value = vol == null ? 0.5 : vol; s.connect(g); g.connect(a.destination); s.start(); });
    },
  };
  const smp = (name, vol, rate) => ({ call: () => { SMP.play(name, vol, rate); } });

  // ───────── 인서트 그림 더하기(D.INS.KIND) ─────────
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const DITH = (g, x, y, w, h, c, d) => {  g.save(); const A = g.globalAlpha; g.fillStyle = c; if (typeof d !== 'function') { g.globalAlpha = A * Math.max(0, Math.min(1, d)); g.fillRect(x, y, w, h); } else for (let j = 0; j < h; j++) { let i0 = 0, p = -1; for (let i = 0; i <= w; i++) { const q = i < w ? Math.max(0, Math.min(12, Math.round(d(x + i, y + j) * 12 + ((i ^ j) & 1) * 0.3 - 0.15))) : -2; if (q !== p) { if (p > 0) { g.globalAlpha = A * p / 12; g.fillRect(x + i0, y + j, i - i0, 1); } i0 = i; p = q; } } } g.restore(); }; // 2026-12-26: 점무늬 대신 열두 단 투명도
  const DISC = (g, cx, cy, r, c) => { g.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };
  const LINE = (g, x0, y0, x1, y1, c, w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; g.fillStyle = c; for (let i = 0; i <= n; i++) { const k = n ? i / n : 0; g.fillRect(Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k), w || 1, w || 1); } };
  function addKinds() {
    if (!D.INS || D.INS.KIND.clock) return;
    Object.assign(D.INS.KIND, {
      // 벽시계 클로즈업 — 빨간 초침이 째깍(S.insFast 면 빨라짐), 바늘 시각 = insTxt('4:55')
      clock(g, cx, cy, k, S, t) {
        DISC(g, cx, cy, 36, '#3A3150'); DISC(g, cx, cy, 33, '#FFF6E5'); DITH(g, cx - 33, cy + 10, 66, 23, '#E9E4DC', 0.5);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; R(g, cx + Math.round(Math.sin(a) * 28) - 1, cy - Math.round(Math.cos(a) * 28) - 1, i % 3 ? 2 : 3, i % 3 ? 2 : 3, '#3A3150'); }
        const tm = (S.insTxt || '4:55').split(':').map(Number), hh = tm[0] % 12 + (tm[1] || 0) / 60, mm = tm[1] || 0;
        const ha = hh / 12 * Math.PI * 2, ma = mm / 60 * Math.PI * 2;
        LINE(g, cx, cy, cx + Math.sin(ha) * 16, cy - Math.cos(ha) * 16, '#1E1A2E', 3); LINE(g, cx, cy, cx + Math.sin(ma) * 24, cy - Math.cos(ma) * 24, '#1E1A2E', 2);
        const per = S.insStop ? 1e9 : S.insFast ? 330 : 1000, sec = S.insStop ? (S.insSec || 0) : Math.floor(t / per) % 60; S.insSec = sec;
        const sa = sec / 60 * Math.PI * 2; LINE(g, cx - Math.sin(sa) * 6, cy + Math.cos(sa) * 6, cx + Math.sin(sa) * 30, cy - Math.cos(sa) * 30, '#D8343A', 1); DISC(g, cx, cy, 2, '#D8343A');
        if (!S.insStop && t % per < 90) { R(g, cx - 40, cy - 40, 3, 3, '#FFF6E5'); R(g, cx + 38, cy - 40, 3, 3, '#FFF6E5'); }   // 째깍 순간 반짝
      },
      // 전지 위로 쇠자가 미끄러지며 진한 연필 선이 길게 그임(k = 선 길이)
      ruler(g, cx, cy, k, S, t) {
        R(g, cx - 58, cy - 34, 116, 70, '#FFF6E5'); for (let i = 0; i < 4; i++) R(g, cx - 58 + i * 29, cy - 34, 1, 70, '#E9E4DC');
        R(g, cx - 50, cy - 26, 40, 24, '#9FD0F0'); R(g, cx + 14, cy + 8, 34, 20, '#F7C77E');   // 칸 표시
        const L = Math.round(k * 100), x0 = cx - 52, y0 = cy - 6;
        const lc = (S.ins && S.ins.col) || '#2B2638'; const yAt = i => y0 + Math.round(i * 0.18 + Math.sin(i / 5) * 1.5 + (i > 55 ? (i - 55) * 0.55 : 0)); for (let i = 0; i < L; i++) { R(g, x0 + i, yAt(i) + 2, 1, 1, '#E9E4DC'); R(g, x0 + i, yAt(i), 1, 2, lc); }   // 검수(astra): 자가 비껴간 뒤 선이 꺾임 + 종이에 1칸 그림자
        const rx = x0 + L - 46, ry = yAt(Math.max(0, L - 1)) - 9; R(g, rx + 1, ry + 6, 56, 1, '#ABA6AE'); R(g, rx, ry, 56, 6, '#B8C0CC'); R(g, rx, ry, 56, 1, '#E8EEF4'); for (let i = 0; i < 56; i += 4) R(g, rx + i, ry + 4, 1, 2, '#6E7684');   // 쇠자
        R(g, x0 + L - 2, yAt(Math.max(0, L - 1)) - 14, 4, 14, '#F7C77E'); R(g, x0 + L - 1, yAt(Math.max(0, L - 1)) - 1, 2, 2, '#2B2638');   // 연필 끝
        if (k > 0 && k < 1) for (let i = 0; i < 3; i++) R(g, x0 + L + 2 + ((t / 20 + i * 5) % 9), yAt(Math.max(0, L - 1)) - 2 - i * 2, 1, 1, '#ABA6AE');   // 흑연 가루
      },
      // 닫힌 방문 손잡이 — 손이 다가가다(k) 떨리며 멈춤, insDrop 이면 손이 스르르 내려감
      knob(g, cx, cy, k, S, t) {
        R(g, cx - 58, cy - 38, 116, 78, '#6E4A3A'); for (let i = 0; i < 6; i++) R(g, cx - 58, cy - 34 + i * 13, 116, 1, '#5A3B2E'); R(g, cx - 8, cy - 38, 3, 78, '#3E2A22');   // 문판·문틈
        DITH(g, cx - 5, cy - 38, 4, 78, '#F7C77E', 0.35);   // 문틈 너머 부엌 불빛
        DISC(g, cx + 14, cy + 2, 9, '#8A6A3A'); DISC(g, cx + 14, cy + 2, 7, '#D9B66A'); R(g, cx + 10, cy - 3, 4, 2, '#FFF1C8');   // 쇠 손잡이
        const drop = S.insDrop ? clamp((t - (S.insDropT || t)) / 700, 0, 1) : 0, sh = k > 0.7 && !S.insDrop ? Math.round(Math.sin(t / 40)) : 0;
        const hx = cx + 60 - Math.round(k * 34) + sh, hy = cy - 6 + Math.round(drop * 30);
        R(g, hx, hy, 30, 14, '#F4D9B8'); R(g, hx, hy, 30, 2, '#FFF1DE'); R(g, hx - 6, hy + 2, 8, 4, '#F4D9B8'); R(g, hx - 5, hy + 7, 7, 4, '#EFC9A4'); R(g, hx + 26, hy - 4, 20, 22, '#9FB8D8');   // 손가락·소매
      },
      // 재민이 그림(문방구 골목) 모서리가 가위 날에 찢김(k)
      tear(g, cx, cy, k, S, t) {
        R(g, cx - 58, cy - 34, 116, 70, '#FFF6E5'); const cols = ['#F2A65A', '#7FA67A', '#5A86C0', '#E9A0A0'];
        for (let i = 0; i < 5; i++) { R(g, cx - 52 + i * 22, cy - 6 - (i % 2) * 8, 16, 22 + (i % 2) * 8, cols[i % 4]); R(g, cx - 50 + i * 22, cy - 10 - (i % 2) * 8, 12, 4, '#D8343A'); }
        R(g, cx - 58, cy + 22, 116, 3, '#ABA6AE');   // 길
        const n = Math.round(k * 16); let x = cx + 58, y = cy - 34;
        for (let i = 0; i < n; i++) { x -= 2; y += 2 + (i % 2); R(g, x, y, 3, 1, '#3A3150'); }
        if (k >= 1) { g.fillStyle = '#E9E4DC'; for (let j = 0; j < 30; j++) g.fillRect(cx + 58 - 30 + j, cy - 34, 30 - j, 1); DITH(g, cx + 28, cy - 34, 30, 30, '#140F1C', 0.25); R(g, cx + 40, cy - 30, 18, 14, '#F2A65A'); }   // 들린 모서리
        const bx = cx + 30 - Math.round(k * 6), by = cy - 40 + Math.round(k * 14); LINE(g, bx, by, bx + 30, by - 12, '#C3CEDF', 2); LINE(g, bx + 2, by + 4, bx + 32, by - 6, '#8A93A3', 2); R(g, bx + 30, by - 14, 10, 6, '#D8343A');   // 가위 날
      },
      // 모둠방 사진: 재민이 칸 위에 굵은 연필 빗금(X 처럼 보임)
      photo(g, cx, cy, k, S, t) {
        R(g, cx - 34, cy - 42, 68, 86, '#1E1A2E'); R(g, cx - 31, cy - 38, 62, 74, '#2B2F4E'); R(g, cx - 31, cy - 38, 62, 9, '#3D4470');
        P.text(g, '사진', cx - 28, cy - 39, 1, '#C3CEDF');
        R(g, cx - 28, cy - 26, 56, 46, '#E9E4DC'); R(g, cx - 26, cy - 24, 24, 18, '#9FD0F0'); R(g, cx + 2, cy - 24, 24, 18, '#A9C79A'); R(g, cx - 26, cy - 4, 24, 20, '#F7C77E');
        R(g, cx + 2, cy - 4, 24, 20, '#FFF6E5'); for (let i = 0; i < 20; i++) { R(g, cx + 3 + i, cy - 3 + i, 2, 1, '#3A3150'); R(g, cx + 24 - i, cy - 3 + i, 2, 1, '#3A3150'); }   // 재민이 칸 빗금
        DITH(g, cx - 28, cy - 26, 56, 46, '#140F1C', 0.35); R(g, cx - 28, cy + 24, 56, 9, '#3D4470'); P.text(g, '한서윤', cx - 26, cy + 23, 1, '#E9E4DC');
      },
      // 꺼진 모니터 유리 — 굳은 얼굴 + 뒤로 닫히는 교실 미닫이문 잔상
      mirror(g, cx, cy, k, S, t) {
        R(g, cx - 60, cy - 40, 120, 78, '#3A3150'); R(g, cx - 56, cy - 36, 112, 70, '#0E1020');
        const dk = 0.25 + 0.15 * Math.sin(t / 300); R(g, cx + 14 + Math.round(Math.sin(t / 700) * 2), cy - 32, 2, 62, '#2B3050'); DITH(g, cx + 16, cy - 32, 30, 62, '#2B3050', dk);   // 닫힌 미닫이문 잔상
        DISC(g, cx - 12, cy - 4, 15, '#1C2036'); R(g, cx - 27, cy + 8, 30, 28, '#1C2036'); DITH(g, cx - 27, cy - 19, 30, 14, '#232842', 0.6);   // 얼굴·어깨 그림자
        R(g, cx - 19, cy - 6, 3, 1, '#4A5278'); R(g, cx - 8, cy - 6, 3, 1, '#4A5278'); R(g, cx - 15, cy + 4, 6, 1, '#4A5278');   // 굳은 눈·입
        for (let i = 0; i < 4; i++) R(g, cx - 54 + i * 3, cy - 34 + i * 3, 1, 1, '#5E6E9A');   // 유리 반사
      },
      // 500원 동전이 빙글 돌다(k↑ 느려짐) 멈춤
      coin(g, cx, cy, k, S, t) {
        R(g, cx - 58, cy + 14, 116, 24, '#6E4A3A'); R(g, cx - 58, cy + 14, 116, 1, '#8E6A5A');   // 책상
        const sp = k >= 1 ? 0 : (1 - k) * 0.02 + 0.004, w = k >= 1 ? 1 : Math.abs(Math.cos(t * sp)), r = 14;
        const ww = Math.max(1, Math.round(r * w)); for (let y = -r; y <= r; y++) { const x = Math.round(Math.sqrt(r * r - y * y) * ww / r); R(g, cx - x, cy - 4 + y, x * 2 + 1, 1, y < -r + 2 ? '#F2EAD8' : '#C9CDD6'); }
        if (w > 0.6) { R(g, cx - Math.round(ww * 0.6), cy - 6, Math.round(ww * 1.2), 1, '#8A93A3'); if (k >= 1) P.text(g, '500', cx - 7, cy - 10, 1, '#5E6678'); }
        R(g, cx - Math.round(ww * 0.8), cy + 11, Math.round(ww * 1.6), 2, '#4A3028');   // 그림자
        if (k < 1) { R(g, cx + 26, cy - 22, 22, 10, '#F4D9B8'); R(g, cx + 20, cy - 18, 8, 4, '#F4D9B8'); }   // 손끝
      },
      // 노란 수첩 글자를 지우개로 문질러 구멍(k<0.5) → 물통 물이 번짐(k≥0.5)
      hole(g, cx, cy, k, S, t) {
        R(g, cx - 58, cy + 6, 116, 30, '#FFF6E5'); for (let i = 0; i < 6; i++) R(g, cx - 54 + i * 20, cy + 10, 14, 10, ['#9FD0F0', '#F7C77E', '#A9C79A'][i % 3]);   // 전지 귀퉁이
        const ad = S.ins && S.ins.adult, pg = ad ? '#E9E4DC' : '#F7E08A', ln = ad ? '#ABA6AE' : '#D9BE5A'; if (ad) R(g, cx - 42, cy - 40, 74, 56, '#2B2638'); R(g, cx - 40, cy - 38, 70, 52, pg); for (let i = 0; i < 5; i++) R(g, cx - 36, cy - 30 + i * 9, 62, 1, ln); R(g, cx - 40, cy - 38, 4, 52, ad ? '#1E1A2E' : '#C9A84A');
        const e = clamp(k * 2, 0, 1); P.text(g, '그랬더라면', cx - 32, cy - 33, 1, e > 0.5 ? '#9A8A6A' : '#3A3150'); P.text(g, '취소 안 됨', cx - 32, cy - 22, 1, e > 0.3 ? '#9A8A6A' : '#3A3150');
        DITH(g, cx - 34, cy - 34, 44, 20, '#E8D28A', e * 0.8);
        if (e > 0.85) { DISC(g, cx - 12, cy - 22, 4, '#140F1C'); R(g, cx - 17, cy - 27, 2, 2, '#D9BE5A'); R(g, cx - 8, cy - 18, 2, 2, '#D9BE5A'); }   // 구멍
        if (k < 0.5) { const ex = cx + 6 + Math.round(Math.sin(t / 60) * 10); R(g, ex, cy - 30, 14, 9, '#E9A0A0'); R(g, ex, cy - 30, 14, 3, '#5A86C0'); R(g, ex + 12, cy - 34, 20, 12, '#F4D9B8'); }   // 지우개 + 손
        const w = clamp((k - 0.5) * 2, 0, 1); if (w > 0) { const rr = Math.round(6 + w * 40); for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) { if (x * x + y * y * 2.2 > rr * rr) continue; const px = cx + 28 + x, py = cy + 14 + y; if (px < cx - 58 || px > cx + 57) continue; if (bay(px, py) < 0.55) R(g, px, py, 1, 1, '#7AA8D8'); } R(g, cx + 40, cy - 6, 14, 16, '#C3CEDF'); R(g, cx + 38, cy + 8, 18, 4, '#9FB8D8'); }   // 번지는 물 + 넘어진 물통
      },
    });
  }
  D.PEAK_KINDS = addKinds;
  const ins = (kind, o) => ({ call: S => { addKinds(); D.INS.show(kind, Object.assign({ k: 1 }, o || {}))(S); } });
  const insK = (ms, from, to) => ({ call: S => D.api.tween(S.skip ? 1 : ms, k => { if (S.ins) S.ins.k = from + (to - from) * k; }) });
  const insOff = () => ({ call: S => { S.ins = null; S.insFast = false; S.insStop = false; S.insDrop = false; } });
  const holdIns = (label, ms, at, extra) => ({ hold: { label, ms: ms || 1600, decay: 0.006, at: at || { x: 0, y: 0 }, onProgress: (k, S, api) => { if (S.ins) S.ins.k = k; if (extra) extra(k, S, api); } } });

  // ───────── 비트 조각 ─────────
  const N = (t, x) => Object.assign({ say: { text: t } }, x || {});
  const Th = (t, x) => Object.assign({ say: { who: 'hero', think: true, text: t } }, x || {});
  const Sy = (who, t, x, o) => Object.assign({ say: Object.assign({ who, text: t }, o || {}) }, x || {});
  const PK = () => D.PEAK;
  const ticks = (ms, rate) => ({ call: async S => { let e = 0; const L = ms || 2400; while (e < L && !S.skip) { SMP.play('clock_tick', 0.55, rate); const d = Math.max(150, 560 - e / L * 400); await D.api.wait(d); e += d; } } });
  const hush = ms => ({ music: { stop: true, fade: 200 }, ambient: null, wait: ms || 700 });
  const freeze = ms => [{ tint: { col: '#6E6A78', a: 0.5 }, call: S => { S.freezeT = P.now; }, wait: ms || 300 }, { tint: { col: '#6E6A78', a: 0, ms: 300 } }];

  // 기존 장면에 비트 끼우기: where = {mark} | {say: 글 일부} | 'start' | 'end'
  function inject(id, where, fn, patch) {
    const orig = D.scenes[id]; if (!orig) return;
    D.scenes[id] = function (ctx) {
      const def = orig(ctx); if (!def || !def.beats) return def;
      const bs = def.beats; let i = -1;
      if (where === 'start') i = 0;
      else if (where === 'end') { i = bs.findIndex(b => b.end); if (i < 0) i = bs.length; }
      else if (where.mark) i = bs.findIndex(b => b.mark === where.mark);
      else if (where.say) i = bs.findIndex(b => b.say && typeof b.say.text === 'string' && b.say.text.indexOf(where.say) >= 0);
      if (i < 0) return def;
      if (!def.fxScreen) def.fxScreen = (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false;
      if (patch) patch(def, ctx, i);
      const add = fn(ctx, def).filter(Boolean); bs.splice(i, 0, { call: () => { SMP.warm(); addKinds(); } }, ...add);
      return def;
    };
  }

  // ═════════ peak.k1 — 5분 남은 교실 시계와 전지 위 엇갈린 선(real.pro.1, '누구 편을 들까?' 앞) ═════════
  inject('dir.class_conflict', { mark: '3.choice' }, (ctx) => [
    { mark: 'k1.clock', sfx: 'slide_door' },
    Sy('duty', '5분 뒤에 문 잠가!', null, { name: '청소 당번' }),
    { cam: { zoom: { lv: 2, at: { x: 204, y: 36 } }, dark: 0.3, darkMs: 400 }, ...{} },
    ins('clock', { insTxt: '4:55' }), ticks(1800),
    N('칠판 위 빨간 초침이 크게 째깍거려요.'),
    N('문을 잠그기까지 오 분밖에 안 남았네요.'),
    insOff(), { cam: { zoom: { lv: 2, at: { x: 222, y: 144 }, port: 1 }, dark: 0 } },
    { actor: { id: 'seoyun', anim: 'grip' }, sfx: 'clack', cam: { shake: { amp: 1, ms: 160 } }, wait: 300 },   // 쇠자를 전지에 탁
    { actor: { id: 'jaemin', anim: 'grip' }, sfx: 'rustle', wait: 300 },                                        // 자기 빈칸을 손바닥으로 확 덮음
    Sy('seoyun', '시간 없단 말이야! 지금 선을 그어야 해.', { actor: { id: 'seoyun', anim: 'point' } }),
    Sy('jaemin', '내 그림 크기도 안 보고 어떻게 그어!', { actor: { id: 'jaemin', anim: 'plead' } }),
    // 쇠자가 끼익 미끄러지며 전지 한가운데로 진한 선 — 손이 동시에 딱 멈춤
    { mark: 'k1.skid', ...{} }, ins('ruler', { k: 0 }), smp('ruler_skid', 0.6), insK(520, 0, 1),
    { flash: 0.18, cam: { shake: { amp: 2, ms: 260 } }, wait: 420 }, insOff(),
    { actor: [{ id: 'seoyun', anim: 'flinch' }, { id: 'jaemin', anim: 'flinch' }], emote: [{ who: 'seoyun', icon: 'exclaim', ms: 900 }, { who: 'jaemin', icon: 'exclaim', ms: 900 }], wait: 200 },
    hush(650),
    { actor: [{ id: 'seoyun', anim: 'idle' }, { id: 'jaemin', anim: 'idle' }], ...PK().brink('hero', 1)[0] },   // 두 시선이 한꺼번에 주인공에게
    N('쇠자가 미끄러지며 전지에 검은 선이 그여요.'),
    N('두 친구의 눈이 한꺼번에 나를 향해요.'),
  ]);

  // ═════════ peak.k2 — 처음으로 높인 목소리와 쾅 닫힌 방문(b12_morning 끝 → cut.2) ═════════
  inject('dir.b12_morning', 'end', (ctx) => [
    { mark: 'k2.burst', actor: { id: 'hero', anim: 'stop' }, emote: { who: 'hero', icon: 'exclaim', ms: 800 }, sfx: 'heart', wait: 300 },   // 두 주먹을 꽉, 고개를 번쩍
    { cam: { zoom: { lv: 2, at: 'hero', port: 1 } }, ambient: 'room', wait: 200 },
    Sy('hero', '엄마는 왜 기준이 맨날 바뀌어요!', { actor: { id: 'hero', anim: 'talk' }, cam: { shake: { amp: 1, ms: 200 } } }, { shake: true }),
    Sy('hero', '어젯밤이랑 오늘이랑 말이 정반대잖아요!', null, { shake: true }),
    { actor: { id: 'mom', anim: 'stand' }, wait: 500 },                                                  // 빗자루가 잠깐 멈춤
    N('엄마의 손에서 빗자루가 잠깐 멈춰 서요.'),
    { emote: { who: 'mom', icon: 'sweat', ms: 700 }, sfx: 'cloth', wait: 250 },                            // 파스 쪽이 당기는 듯 미간을 찌푸림
    Sy('mom', '아침부터 말대꾸하지 말고 얼른 가방 챙겨.', { actor: { id: 'mom', anim: 'scold' } }, { talk: 'scold', after: 'scold' }),
    { actor: { id: 'hero', face: -1, walk: { to: -30, speed: 1.3, anim: 'walk' } }, cam: { zoom: { lv: 1, at: { x: 200, y: 124 } } } },
    // 쾅! — 화면이 크게 흔들리고 부엌 소리가 뚝 끊김
    { actor: { id: 'hero', show: false }, ...smp('door_slam', 0.8), cam: { shake: { amp: 3, ms: 420 } }, flash: 0.14 },
    hush(900),
    { actor: { id: 'mom', anim: 'stand', face: -1 }, emote: { who: 'mom', icon: 'dots', ms: 1400 }, tint: { col: '#3A3150', a: 0.3, ms: 500 }, cam: { zoom: { lv: 2, at: 'mom', port: 1 } } },
    N('방문이 쾅 닫히며 벽의 달력이 흔들려요.'),
    N('문 너머 부엌이 갑자기 조용해져요.'),
    // 체험: 닫힌 방문 손잡이를 다시 잡아 보기 — 엄마의 한숨, 끝내 못 엶
    { mark: 'k2.knob' }, ins('knob', { k: 0 }),
    holdIns('길게 눌러 손잡이 다시 잡기', 1800, { x: 220, y: 110 }, (k, S, api) => { if (k > 0.6 && !S.k2s) { S.k2s = 1; api.sfx('sigh'); setTimeout(() => api.sfx('chair'), 600); } }),
    { call: S => { S.insDrop = true; S.insDropT = P.now; }, wait: 900 }, insOff(),
    N('잠시 뒤 엄마의 긴 한숨 소리가 들려요.'),
    Th('(내가 왜 문을 세게 닫았을까…)'),
  ], (def) => { const e = def.beats.find(b => b.end); if (e) e.trans = { type: 'fade', out: true, ms: 900 }; });

  // ═════════ peak.k3 — 모둠 대화방에 잘못 올라간 반쪽짜리 말(b12_night: 골목 뒤 · 밤 방 앞) ═════════
  inject('dir.b12_night', { mark: '2.note' }, (ctx) => [
    { mark: 'k3.room', stage: 'room', actor: { id: 'hero', stage: 'room', x: 238, face: 1, anim: 'sit_chair' }, cam: { x: 64, follow: null, zoom: { lv: 2, at: { x: 244, y: 124 } } }, tint: { col: '#2E2850', a: 0.35 }, caption: { text: '[화요일 저녁 · 주인공 방]', ms: 2600 } },
    { trans: { type: 'fade', out: false, ms: 700 } },
    N('재민이에게 따로 보낸다고 생각하며 적어요.'),
    { phone: true, call: S => { if (S.phone) S.phone.title = '우리 동네 지도 3모둠 (3)'; } },
    Sy('hero', '서윤이가 자꾸 자르자고 해서 나도 진짜 답답해', null, { phone: true, me: true }),
    { phone: false, wait: 200 },
    N('전송을 누른 순간 방 제목이 눈에 들어와요.'),
    { ...PK().dudung('hero', 2)[0] },
    N('서윤이까지 함께 있는 모둠 대화방이에요.'),
    { emote: { who: 'hero', icon: 'sweat', ms: 1600 }, ...smp('phone_buzz', 0.5), wait: 500 },   // 읽음 숫자가 사라짐 · '입력 중…'
    { caption: { text: '한서윤님이 입력 중…', ms: 900 }, wait: 1100 }, { caption: { text: '한서윤님이 입력 중…', ms: 900 }, wait: 1100 },
    // 체험: 말풍선을 길게 눌러 지우기 — 꿈쩍도 안 함 → 해명 고르기 → 보내기 직전 서윤의 답장이 먼저
    { mark: 'k3.delete', hold: { label: '길게 눌러 메시지 지우기', ms: 1300, decay: 0.01, at: { actor: 'hero' } } },
    { caption: { text: '이미 모두가 읽은 메시지입니다', ms: 1600 }, cam: { shake: { amp: 1, ms: 200 } }, sfx: 'exclaim', wait: 900 },
    { choice: { id: 'pk3', prompt: '뭐라고 보낼까?', items: [{ label: '서윤아, 나쁜 뜻이 아니라…', value: 'a' }, { label: '재민이한테 보내려던 게…', value: 'b' }] } },
    { phone: true, call: S => { if (S.phone) S.phone.title = '우리 동네 지도 3모둠 (3)'; } }, smp('phone_buzz', 0.6),
    Sy('seoyun', '그래. 내가 유난 떨어서 미안하네.', null, { phone: true, name: '한서윤' }),
    Sy('seoyun', '내일 병원 가니까 너희 둘이 알아서 해.', null, { phone: true, name: '한서윤' }),
    { phone: false, wait: 300 }, ...PK().heart(2),
    N('재민이는 메시지를 읽고도 아무 답을 안 해요.'),
    { tint: { col: '#141626', a: 0.55, ms: 900 }, sfx: 'thump' },   // 휴대폰을 엎어 둠 · 화면 불빛이 꺼짐
    N('화면 불빛이 꺼지며 어두운 방에 침묵이 차요.'),
    { trans: { type: 'fade', out: true, ms: 600 }, tint: { col: '#141626', a: 0 } },
  ]);

  // ═════════ peak.k4 — 차단기 잔상과 찢어져 버린 문방구 골목(★ 큰 정점 ①, b23_school 재민 등장 앞) ═════════
  inject('dir.b23_school', { mark: '4.jaemin' }, (ctx) => [
    { mark: 'k4.alarm', prop: { id: 'plate', show: true }, tint: { col: '#1E2A4A', a: 0.55 }, ...smp('crossing_bell', 0.45), cam: { zoom: { lv: 2, at: { x: 232, y: 112 } } } },
    ticks(1600, 1.3), { prop: { id: 'plate', show: false }, tint: { col: '#1E2A4A', a: 0.15, ms: 300 } },
    Th('(가위부터 치워야 해… 자르면 안 되는데…)'),
    N('떨리는 손이 책상 위 가위 쪽으로 뻗어요.', { actor: { id: 'hero', anim: 'reach_desk' } }),
    // 찌익! — 소매 끝에 가위 손잡이가 걸려 날 끝이 모서리를 스침 → 화면 0.3초 정지
    ins('tear', { k: 0 }), smp('paper_tear', 0.7), insK(260, 0, 1), { cam: { shake: { amp: 1, ms: 160 } }, wait: 250 },
    ...freeze(320), { wait: 500 }, insOff(), { tint: { col: '#1E2A4A', a: 0, ms: 300 } },
    { hero: 'sit_chair', emote: { who: 'hero', icon: 'exclaim', ms: 900 }, sfx: 'heart', wait: 300 },
    N('가위 끝에 걸려 문방구 골목 모서리가 찢겨요.'),
  ]);
  inject('dir.b23_school', { say: '너 지금 서윤이 말대로 자르려 했지?' }, () => [
    N('바로 그 순간 교실 문이 드르륵 열려 버려요.'),
    { ...PK().dudung({ x: 190, y: 112 }, 2)[0] },
    N('재민이의 눈이 찢긴 종이와 가위에 딱 멎어요.'),
    ...PK().insert('band', 900, { insSleeve: '#F2A65A' }),
    N('반창고가 붙은 손이 문틀을 하얗게 꽉 쥐어요.'),
  ]);

  // ═════════ peak.k5 — 꺼진 모니터에 비친 닫힌 문(장 끝 클리프행어, b23_night 전원 앞 → cut.3) ═════════
  (function () {
    const orig = D.scenes['dir.b23_night']; if (!orig) return;
    D.scenes['dir.b23_night'] = function (ctx) {
      const def = orig(ctx); const bs = def.beats; const i = bs.findIndex(b => b.sfx === 'cd_click'); if (i < 0) return def;
      if (!def.fxScreen) def.fxScreen = (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false;
      bs.splice(i, 0, { call: () => { SMP.warm(); addKinds(); } },
        { mark: 'k5.buzz', ...smp('phone_buzz', 0.55), emote: { who: 'hero', icon: 'exclaim', ms: 700 }, wait: 600 },
        ins('photo'), { wait: 400 },
        N('휴대폰에 서윤이가 올린 전지 사진이 떠요.'),
        N('어두운 화면 속 재민이 칸에 빗금이 그였어요.'), insOff(),
        Th('(안 돼… 재민이가 이걸 보면 진짜…)', { cam: { zoom: { lv: 2, at: { x: 250, y: 118 } } } }),
        N('컴퓨터 전원 단추를 누르려다 손이 멈춰요.', { actor: { id: 'hero', anim: 'reach_desk' } }),
        { mark: 'k5.mirror', ...{} }, ins('mirror'), ...PK().heart(2), { wait: 600 }, insOff(),
        // 체험: 500원 동전을 손끝으로 굴려 멈추기 — 멈추는 순간 맑은 '땡'
        ins('coin', { k: 0 }), holdIns('길게 눌러 동전 멈추기', 1700, { x: 304, y: 112 }),
        { sfx: 'bell', wait: 700 }, insOff());
      const j = bs.findIndex(b => b.end);
      bs.splice(j, 0, N('동전이 멈추자 꺼진 화면에 불이 들어와요.'), N('내일 교실 문은 이미 닫혀 버린 것만 같아요.'));
      return def;
    };
  })();

  // ═════════ peak.k6 — 교실 뒷문 너머로 앞뒤가 잘려 들린 말(b34_school 맨 앞) ═════════
  inject('dir.b34_school', { mark: '1.split' }, (ctx) => {
    const n = nickOf(ctx);
    return [
      { mark: 'k6.door', letterbox: true, caption: { text: '[목요일 아침 · 5학년 교실 뒷문 앞]', ms: 2600 }, tint: { col: '#3A3858', a: 0.18 },
        actor: [{ id: 'hero', x: 30, face: 1, anim: 'hesitate' }, { id: 'jaemin', x: 300, face: 1, anim: 'talk' }, { id: 'seoyun', show: false }],
        prop: { id: 'doorA', frame: 2 }, cam: { x: 0, zoom: { lv: 1, at: { x: 120, y: 118 } } }, ambient: 'room', trans: { type: 'fade', out: false, ms: 700 } },
      { wait: 500 },
      Th('(오늘은 꼭 먼저 미안하다고 말해야지…)', { emote: { who: 'hero', icon: 'dots', ms: 1000 } }),
      N('뒷문 손잡이에 손을 올린 순간 목소리가 들려요.', { actor: { id: 'hero', anim: 'reach' } }),
      { ambient: null, wait: 400 },   // 복도 소음이 훅 줄어듦
      Sy('jaemin', NK(n, '…어차피 {N}[이/] 때문에 다 망가졌잖아.')),
      Sy('jaemin', '얼굴을 어떻게 봐. 난 이제 같이 못 하겠어.'),
      // 가장자리가 조여 들고 테이프가 손에서 툭
      { cam: { zoom: { lv: 2, at: 'hero', port: 1 }, dark: 0.55, darkR: 0.5, darkMs: 600 }, sfx: 'heart', actor: { id: 'hero', anim: 'stop' } },
      { sfx: ['clink', 'scuff'], burst: { kind: 'dust', x: 44, y: 148, n: 3 }, wait: 700 },
      { choice: { id: 'pk6', prompt: '어떻게 할까?', items: [{ label: '들어가서 물어본다', value: 'open' }, { label: '테이프를 줍고 돌아선다', value: 'pick' }] } },
      { cam: { dark: 0, darkMs: 200 }, sfx: 'dingdong', ambient: 'room', call: S => D.api.sfx('rumble') },   // 예비종 + 쏟아져 나오는 아이들
      { cam: { shake: { amp: 1, ms: 500 } }, wait: 400 },
      N('손에서 빠진 테이프가 복도 바닥을 굴러가요.'),
      N('예비종이 울리며 아이들이 복도를 채워 버려요.'),
      N('주인공은 테이프만 주워 주머니에 꾹 숨겨요.', { actor: { id: 'hero', anim: 'crouch' } }),
      N('목구멍이 꽉 막힌 채 자리에 걸어가 앉아요.', { actor: { id: 'hero', anim: 'look_down' } }),
      { trans: { type: 'fade', out: true, ms: 700 }, tint: { col: '#3A3858', a: 0 } },
      { actor: [{ id: 'hero', x: 212, face: 1, anim: 'hesitate' }, { id: 'jaemin', x: 168, face: -1, anim: 'arms_cross' }, { id: 'seoyun', show: true }], prop: { id: 'doorA', frame: 0 }, cam: { zoom: 0 } },
    ];
  }, (def, ctx, i) => { const b = def.beats[i]; if (b && b.caption) b.caption = { text: '[목요일 오후 · 5학년 교실]', ms: 2400 }; });

  // ═════════ peak.k7 — 선생님과 반 전체 앞에서 엇갈린 모둠(★ 큰 정점 ②, b34_school 선택 앞) ═════════
  inject('dir.b34_school', { mark: '2.choice' }, () => [
    { mark: 'k7.teacher', sfx: 'step', wait: 380 }, { sfx: 'step', wait: 380 }, { sfx: 'step', wait: 500 },
    { cam: { zoom: { lv: 1, at: { x: 214, y: 112 } } }, actor: [{ id: 'hero', face: -1 }, { id: 'jaemin', face: -1 }, { id: 'seoyun', face: -1 }], wait: 300 },
    Sy('teacher', '어, 3모둠은 내일이 발표인데 아직 비었네?'),
    Sy('teacher', '무슨 일 있어? 아직 그림 못 붙였니?'),
    hush(500),
    N('주변 모둠의 웅성거림이 한순간에 잦아들어요.'),
    N('재민이와 서윤이의 고개가 동시에 아래로 숙여져요.', { actor: [{ id: 'jaemin', anim: 'look_away' }, { id: 'seoyun', anim: 'look_away' }] }),
    { ...PK().brink({ x: 214, y: 120 }, 1)[0] },
    { choice: { id: 'pk7', prompt: '선생님께 뭐라고 할까?', items: [{ label: '정리를 늦게 해서요', value: 'me' }, { label: '칸 크기가 안 맞아서요', value: 'size' }, { label: '(고개를 숙인다)', value: 'none' }] } },
    { cam: { dark: 0, darkMs: 200 } },
    { branch: 'pk7', cases: { me: [Sy('hero', '제가 정리를—', null, { cps: 22 })], size: [Sy('hero', '칸 크기가—', null, { cps: 22 })], none: [{ actor: { id: 'hero', anim: 'look_down' }, wait: 500 }] } },
    { cam: { shake: { amp: 2, ms: 240 } }, sfx: 'clack' },   // 말이 끝나기 전에 두 목소리가 엇갈려 겹침
    Sy('seoyun', '선생님, 일정이 안 맞아서 따로 내면 안 될까요?', { actor: { id: 'seoyun', anim: 'talk' } }, { cps: 24 }),
    Sy('jaemin', '제 그림은 찢어져서 그냥 빼고 내도 된대요.', { actor: { id: 'jaemin', anim: 'talk' } }, { cps: 24 }),
    Sy('teacher', '셋이 먼저 얘기를 좀 더 해 보렴.'),
    { sfx: 'step', wait: 400 }, { sfx: 'step', wait: 400 }, hush(600),
    N('선생님이 지나간 자리에 무거운 침묵이 내려앉아요.'),
    { actor: [{ id: 'jaemin', anim: 'arms_cross', face: -1 }, { id: 'seoyun', anim: 'sulk', face: -1 }, { id: 'hero', face: 1 }], sfx: 'chair' },
  ]);

  // ═════════ peak.k8 — 구멍 뚫린 수첩과 전지 위로 번진 물(b34_school 끝 → 서윤의 정류장) ═════════
  inject('dir.b34_school', 'end', () => [
    { mark: 'k8.after', trans: { type: 'fade', out: true, ms: 600 } },
    { caption: { text: '[목요일 방과 후 · 아무도 없는 5학년 교실 창가]', ms: 2800 }, tint: { col: '#3A3858', a: 0.28 }, ambient: null, trans: { type: 'fade', out: false, ms: 700 } },
    N('지워도 연필 자국이 종이에 그대로 남아요.', { actor: { id: 'hero', anim: 'erase' } }),
    N('주인공이 지우개를 쥔 손에 더 세게 힘을 줘요.'),
    { choice: { id: 'pk8', prompt: '어떻게 할까?', items: [{ label: '계속 문질러 지운다', value: 'rub' }, { label: '손을 멈춘다', value: 'stop' }] } },
    ins('hole', { k: 0 }),
    { branch: 'pk8', cases: {
      rub: [{ mash: { label: '연타해서 문지르기', n: 5, at: { x: 124, y: 124 }, onHit: (i, S, api) => { api.sfx('erase'); if (S.ins) S.ins.k = Math.min(0.48, i * 0.1); } } }, smp('paper_tear', 0.6), insK(200, 0.45, 0.5)],
      stop: [insK(500, 0, 0.5), { sfx: 'clack', cam: { shake: { amp: 1, ms: 150 } } }],
    } },
    // 물이 번지는 순간 슬로모션
    smp('water_spill', 0.6), { cam: { shake: { amp: 1, ms: 200 } } }, insK(2400, 0.5, 1), { wait: 400 }, insOff(),
    N('찌익 소리와 함께 수첩 종이에 구멍이 나요.'),
    N('엎어진 물통의 물이 전지 귀퉁이로 번져 가요.'),
    N('주인공이 휴지로 꾹 누르지만 그림이 더 뭉개져요.', { actor: { id: 'hero', anim: 'brush_crumbs' } }),
    Th('(지우려고 할수록 더 망가지잖아…)', { actor: { id: 'hero', anim: 'sit_desk' }, emote: { who: 'hero', icon: 'cloud', ms: 2600 } }),
    { tint: { col: '#141626', a: 0.4, ms: 1200 }, wait: 600 },
  ]);

  // ═════════ peak.k9 — 마감 10분 전 초침과 홧김에 뱉은 말(★ 큰 정점 ③ 전반, b45_school 맨 앞) ═════════
  inject('dir.b45_school', { mark: '1.teacher' }, (ctx) => {
    const n = nickOf(ctx);
    return [
      { mark: 'k9.clock', letterbox: true, caption: { text: '[금요일 방과 후 · 제출 마감 10분 전 5학년 교실]', ms: 2600 }, tint: { col: '#C9666C', a: 0.12 }, cam: { x: 40, zoom: { lv: 1, at: { x: 220, y: 120 } } },
        actor: [{ id: 'jaemin', anim: 'hold_drawing' }, { id: 'seoyun', anim: 'grip' }], trans: { type: 'fade', out: false, ms: 700 } },
      ins('clock', { insTxt: '4:50' }), ticks(1600),
      N('제출 마감까지 이제 딱 십 분밖에 안 남았어요.'), insOff(),
      { cam: { zoom: { lv: 2, at: { x: 220, y: 144 }, port: 1 } }, caption: { text: '마감까지 10분', ms: 4000 }, actor: [{ id: 'jaemin', walk: { to: 194, speed: 0.5, nowait: true } }, { id: 'seoyun', walk: { to: 244, speed: 0.5, nowait: true } }] },
      Sy('seoyun', NK(n, '시간 없단 말이야! 자를지 말지 {N}[아/야], 네가 정해!'), { actor: { id: 'seoyun', anim: 'point' } }),
      Sy('jaemin', '내 그림을 자르라고? 너도 서윤이 편이야?', { actor: { id: 'jaemin', anim: 'plead' } }),
      N('두 친구의 목소리가 벽시계 초침과 겹쳐 울려요.'),
      { call: S => { S.insFast = true; } }, ins('clock', { insTxt: '4:51' }), ticks(1400, 1.4), insOff(),
      { ...PK().brink('hero', 1)[0], actor: { id: 'hero', anim: 'fidget' } }, ...PK().heart(2),
      { choice: { id: 'pk9', prompt: '두 친구 사이에서…', items: [{ label: '잠깐만, 나도 생각 좀…', value: 'wait' }, { label: '그만 좀 해!', value: 'stop' }] } },
      { cam: { dark: 0, darkMs: 100, shake: { amp: 3, ms: 420 } }, flash: 0.2, actor: { id: 'hero', anim: 'talk' } },
      Sy('hero', '그만 좀 해! 둘 다 자기 사정만 말하잖아!', null, { shake: true }),
      Sy('hero', '나도 이제 지쳤단 말이야! 둘 다 도저히 못 맞추겠어!', null, { shake: true }),
      // 뚝. — 초침까지 멎는 절대 정적, 두 친구가 두 걸음 물러섬, 입을 틀어막음
      { call: S => { if (S.props.clock) { S.props.clock.fps = 0; S.props.clock.anim = null; } }, ...hush(1500) },
      { actor: [{ id: 'jaemin', anim: 'flinch' }, { id: 'seoyun', anim: 'flinch' }], emote: [{ who: 'jaemin', icon: 'exclaim', ms: 900 }, { who: 'seoyun', icon: 'exclaim', ms: 900 }] },
      { actor: [{ id: 'jaemin', walk: { to: 160, speed: 0.4, keepDir: true, nowait: true } }, { id: 'seoyun', walk: { to: 276, speed: 0.4, keepDir: true, nowait: true } }], wait: 700 },
      { actor: { id: 'hero', anim: 'surprise' }, wait: 900 },
      // 체험: 방금 한 말을 주워 담기 — 목이 잠겨 소리가 작게 갈라짐
      { hold: { label: '길게 눌러 말 주워 담기', ms: 1500, decay: 0.01, at: { actor: 'hero' } } },
      Sy('hero', '아니, 내 말은 그게 아니라…', null, { cps: 7, shake: true }),
      N('아차 싶어 손을 뻗지만 교실엔 정적뿐이에요.', { actor: { id: 'hero', anim: 'reach' } }),
      N('바로 그 순간 복도에서 담임 선생님 목소리가 들려요.'),
      { call: S => { if (S.props.clock) { S.props.clock.fps = 2; S.props.clock.anim = 'loop'; } }, cam: { zoom: 0 }, actor: [{ id: 'jaemin', x: 174, anim: 'arms_cross' }, { id: 'seoyun', x: 262, anim: 'idle' }, { id: 'hero', anim: 'fidget' }] },
    ];
  }, (def, ctx, i) => { const b = def.beats[i]; if (b) { delete b.trans; delete b.caption; } });

  // ═════════ peak.k10 — 어두워진 골목, 가로등 아래 겹쳐진 네 개의 선로(★ 최대 정점, b45_school 끝 → cut.5) ═════════
  inject('dir.b45_school', 'end', () => [
    { mark: 'k10.alley', trans: { type: 'fade', out: true, ms: 700 } },
    { stage: 'al', actor: { id: 'hero', stage: 'al', x: 40, face: 1, anim: 'walk_tube', show: true }, cam: { x: 0, zoom: { lv: 1, at: { x: 150, y: 116 } } }, tint: { col: '#1E2540', a: 0.3 }, ambient: 'wind',
      caption: { text: '[금요일 저녁 · 어두워진 하굣길 골목]', ms: 2600 }, trans: { type: 'fade', out: false, ms: 800 } },
    { actor: { id: 'hero', walk: { to: 150, speed: 0.4, anim: 'walk_tube', then: 'hold_tube' } } },
    // 가로등 지직 → 보도블록 그림자가 1~4장 장치 실루엣으로 0.4초씩
    { light: [{ i: 0, a: 0.04, flicker: 400 }, { i: 1, a: 0.02, flicker: 400 }], sfx: 'glint', wait: 300 },
    ...['g1', 'g2', 'g3', 'g4'].map(id => ({ prop: { id, show: true }, flash: 0.06, sfx: 'tick', wait: 420, call: S => { ['g1', 'g2', 'g3', 'g4'].forEach(o => { if (o !== id && S.props[o]) S.props[o].show = false; }); } })),
    { prop: { id: 'g4', show: false }, light: [{ i: 0, a: 0.18 }, { i: 1, a: 0.14 }] },
    N('가로등이 깜박이자 보도블록에 선로가 겹쳐요.'),
    N('레버와 차단기, 저울의 그림자가 발밑에 길어요.'),
    N('주머니 속 오백 원 동전이 얼음처럼 차가워요.', { emote: { who: 'hero', icon: 'sweat', ms: 900 } }),
    { ...smp('crossing_bell', 0.25, 0.85), wait: 600 },
    N('멀리 횡단보도 소리가 철길 땡 소리로 들려요.'),
    { call: S => { for (let i = 0; i < 26; i++) S.parts.push({ kind: 'amote', x: Math.random() * 400, y: 10 + Math.random() * 140, vx: -0.03 + Math.random() * 0.02, vy: 0.03, tw: Math.random() * 6, col: '#F2F4FA' }); }, sfx: 'wind', gust: 0.6 },
    // 체험: 앞쪽 가로등을 향해 걸어가기 — 발걸음이 무거워지고 보도블록이 눈길·침목으로
    { cam: { zoom: { lv: 2, at: 'hero', port: 1 } } },
    { mark: 'k10.walk', hold: { label: '길게 눌러 앞으로 걷기', ms: 2600, decay: 0.004, at: { actor: 'hero' }, onProgress: (k, S, api) => {
      const h = S.actors.hero; const nx = Math.round(150 + 90 * k); if (nx > h.x) { if (h.anim !== 'walk_tube') api.anim(h, 'walk_tube'); h.x = nx; if (Math.random() < 0.08) api.sfx('snow_step', { v: 0.5 + k }); } else if (h.anim !== 'hold_tube') api.anim(h, 'hold_tube');
      S.tint = { col: '#E8EEF8', a: 0.26 * k }; S.cam.dark = 0.3 * k; S.cam.darkR = 0.7; } } },
    { actor: { id: 'hero', anim: 'hold_tube' }, sfx: 'heart', ...{} },
    Th('(내가 뱉은 말도, 고른 길도 못 지우는데…)'),
    N('발밑의 보도블록이 끝없는 눈길로 바뀌어요.', { tint: { col: '#E8EEF8', a: 0.36, ms: 900 } }),
    { sfx: 'wind', gust: 1, cam: { shake: { amp: 1, ms: 400 } }, wait: 500 },
  ], (def) => {
    def.stages.al = { w: 400, floor: 150, bgColor: '#151A30', ambient: 'wind', vignette: 0.34, camX: 0, layers: [{ img: 'bg_real_alley_dusk', par: 1 }],
      motes: { n: 4, col: '#F2F4FA', y0: 10, y1: 150 },
      props: {
        g1: { sheet: 'prop_lever', x: 120, y: 132, z: 4, frame: 2, alpha: 0.45, show: false },
        g2: { sheet: 'prop_barrier', x: 98, y: 120, z: 4, alpha: 0.4, show: false },
        g3: { sheet: 'prop_scale_mini', x: 124, y: 128, z: 4, alpha: 0.45, show: false },
        g4: { sheet: 'prop_lamp_mini', x: 132, y: 130, z: 4, alpha: 0.5, show: false },
      },
      lights: [{ x: 199, y: 40, r: 64, a: 0.18, k: 0.5, col: '#F7C77E' }, { x: 210, y: 146, r: 50, a: 0.14, k: 0.5, col: '#F2A65A' }] };
    const e = def.beats.find(b => b.end); if (e) e.trans = { type: 'fade', out: true, ms: 1200 };
  });

  D.PEAKS_KID = ['dir.class_conflict', 'dir.b12_morning', 'dir.b12_night', 'dir.b23_school', 'dir.b23_night', 'dir.b34_school', 'dir.b45_school'];   // 시험 #peaks
})();
