/* 선택: 마음이 머무는 갈래 — 연출 엔진(Director, Katana Zero 풍 도트 컷신)
 * 장면 = 비트(beat) 배열 타임라인. 대사는 그 위에 얹히는 한 요소일 뿐 화면은 늘 움직인다.
 * 쓰는 것(읽기만): screen.js 의 PX(배율·루프·글자·입력), kit.js 의 P.win(대화창 틀)·P.text.
 * 그림: window.DIR_ASSETS = {img, frames:{이름:[x,y,w,h]}, sheets:{hero,owner,fx}, bgs}
 * 연결 지점: Director.play(sceneId, ctx) → Promise<{skipped, next}>  (DSL.md 참고)
 * 원칙: 필드(논리 픽셀)에 1배로 그리고 기기 픽셀로 정수 배율 s(줌은 s+1, s+2 — 칸이 늘 정사각형).
 */
(function () {
  'use strict';
  const P = window.PX;
  const D = window.Director = window.Director || {};
  D.scenes = D.scenes || {};
  const WORLD_H = 192;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const EASE = {
    lin: k => k, out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k,
    io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
    sine: k => 0.5 - 0.5 * Math.cos(Math.PI * k),
  };
  const COL = { ink: '#1E1A2E', cream: '#FFF6E5', paper: '#FBE3A6', dark: '#0B0A12', pink: '#F5D6CF', sky: '#C3CEDF', gold: '#F7C77E', navy: '#24304A', n2: '#1E2540', l2: '#F2A65A' };
  const NAMES = { hero: '나', owner: '가게 주인', jaemin: '재민', seoyun: '서윤', mom: '엄마', no: '노진수', soeun: '권소은', ocj: '오춘자', siwoo: '박시우', yoon: '윤 팀장', teacher: '담임 선생님' };
  const NAMECOL = {}; // 검수: 이름표 색은 모두 같은 등불색(COL.gold)

  // ───────── 그림 ─────────
  let IMG = null, A = null;
  D.ready = function () {
    if (IMG) return Promise.resolve();
    A = window.DIR_ASSETS;
    return new Promise(res => { const im = new Image(); im.onload = () => { IMG = im; res(); }; im.src = A.img; });
  };
  const fr = n => A.frames[n];
  /** 시트 n 의 k 번째 칸을 (x,y)=왼쪽 위에. flip = 좌우 뒤집기 */
  function blit(c, name, k, fw, fh, x, y, flip, alpha) {
    const f = fr(name); if (!f) return;
    const n = Math.max(1, Math.floor(f[2] / fw)); k = ((k % n) + n) % n;
    x = Math.round(x); y = Math.round(y);
    if (alpha != null && alpha < 1) { c.save(); c.globalAlpha = alpha; }
    if (flip) { c.save(); c.translate(x + fw, y); c.scale(-1, 1); c.drawImage(IMG, f[0] + k * fw, f[1], fw, fh, 0, 0, fw, fh); c.restore(); }
    else c.drawImage(IMG, f[0] + k * fw, f[1], fw, fh, x, y, fw, fh);
    if (alpha != null && alpha < 1) c.restore();
  }

  // ───────── 살아 있는 배우(선택: 장면 life:true — 컷신 다듬기 v1) ─────────
  //  · 눈 깜빡임: 그림 묶음에서 칸마다 눈 자리(외곽선색 눈 + 좌우 살색)를 한 번 찾아 두고, 2.2~5.4초마다 110ms 감음(가끔 두 번).
  //    고개(dir)가 바뀌면 그때도 깜빡(애니메이션 원칙: 시선 돌릴 때 깜빡). 감은 눈 = 2칸 눈은 위 칸을 살색으로(아래 칸 = 눈꺼풀 선), 1칸 눈은 짙은 살색.
  //  · 숨쉬기: 1칸짜리 멈춘 자세(stand 등)나 한 번 재생이 끝나 멈춘 자세에서만, 허리 위를 3.4초 주기로 1칸 내려앉힘(4칸 idle 은 이미 숨 쉼 → 손대지 않음).
  //  기본은 꺼짐(scene.life 없으면 예전과 똑같음). 배우 life:false 로 한 명만 끌 수 있음.
  let EYES = null;
  function buildEyes() {
    EYES = {};
    try {
      const cv = document.createElement('canvas'); cv.width = IMG.width; cv.height = IMG.height; const g = cv.getContext('2d'); g.drawImage(IMG, 0, 0);
      const W = IMG.width, d = g.getImageData(0, 0, cv.width, cv.height).data;
      const I = (x, y) => (y * W + x) * 4;
      const dark = i => d[i + 3] > 200 && d[i] < 60 && d[i + 1] < 50 && d[i + 2] < 72;
      const skin = i => d[i + 3] > 200 && d[i] > 170 && d[i] - d[i + 2] > 35 && d[i + 1] > 115;
      // 마무리(컷신 v2): 안경 렌즈 = 연노랑 반사색(살색 f4d9b8 과 구분되게 파랑 < 176), 테 = 회색 — 렌즈와 테(또는 외곽선) 사이의 외곽선색 점이 눈
      const lens = i => d[i + 3] > 200 && d[i] > 240 && d[i + 1] > 215 && d[i + 1] < 235 && d[i + 2] > 150 && d[i + 2] < 176;
      const ring = i => d[i + 3] > 200 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 24 && d[i] > 90 && d[i] < 150;
      const rgb = (i, m) => 'rgb(' + Math.round(d[i] * (m || 1)) + ',' + Math.round(d[i + 1] * (m ? m - 0.04 : 1)) + ',' + Math.round(d[i + 2] * (m ? m - 0.04 : 1)) + ')';
      Object.keys(A.sheets).forEach(name => {
        if (name === 'fx') return; const sh = A.sheets[name], f = fr(name); if (!f || !sh.fw) return;
        const n = Math.max(1, Math.floor(f[2] / sh.fw)), list = [];
        for (let k = 0; k < n; k++) {
          const x0 = f[0] + k * sh.fw, y0 = f[1]; let top = -1;
          for (let y = 0; y < sh.fh && top < 0; y++) for (let x = 0; x < sh.fw; x++) if (d[I(x0 + x, y0 + y) + 3] > 0) { top = y; break; }
          let out = [];
          if (top >= 0) {
            // ① 후보 = 좌우가 살색인 외곽선색 점(머리 위 2~14줄) ② 세로로 이어진 점은 한 눈(2~3칸 눈) ③ 가장 위 눈 줄(+1)만 — 입·턱 점 버림
            const cand = new Set(), key = (x, y) => y * 512 + x, lensE = [];
            for (let y = top + 2; y <= Math.min(sh.fh - 2, top + 14); y++) for (let x = 1; x < sh.fw - 1; x++) {
              const i = I(x0 + x, y0 + y); if (!dark(i)) continue; const L = I(x0 + x - 1, y0 + y), R = I(x0 + x + 1, y0 + y);
              if ((lens(L) && (ring(R) || dark(R))) || (lens(R) && (ring(L) || dark(L)))) lensE.push([x, y, rgb(lens(L) ? L : R)]); // 안경 렌즈 속 눈(가게 주인 등)
              if (skin(L) && skin(R)) cand.add(key(x, y));
            }
            const runs = [];
            cand.forEach(q => { const x = q % 512, y = (q - x) / 512; if (cand.has(key(x, y - 1))) return; let m = 1; while (cand.has(key(x, y + m))) m++; if (m > 1 || skin(I(x0 + x, y0 + y + 1))) runs.push([x, y, m]); });
            if (runs.length) {
              const my = Math.min(...runs.map(r => r[1])), keep = runs.filter(r => r[1] <= my + 1);
              const ok = keep.length <= 2 && keep.every(r => r[2] <= 3) && !(keep.length === 2 && Math.abs(keep[0][0] - keep[1][0]) < 2);
              if (ok) keep.forEach(([x, y, m]) => {
                if (m === 1) { out.push([x, y, rgb(I(x0 + x - 1, y0 + y), 0.84)]); return; } // 1칸 눈 = 짙은 살색(감은 눈꺼풀)
                for (let j = 0; j < m - 1; j++) out.push([x, y + j, rgb(I(x0 + x - 1, y0 + y + j))]); // 2~3칸 눈 = 아래 1칸만 남김(눈꺼풀 선)
              });
            }
            if (!out.length && lensE.length && lensE.length <= 2) out = lensE;
          }
          const fix = D.EYE_FIX && D.EYE_FIX[name] && D.EYE_FIX[name][k]; if (fix) out = fix.slice(); // 시트별 눈 위치 표(필요할 때만): Director.EYE_FIX = {시트: {칸: [[x, y, 색], …]}}
          list.push(out);
        }
        EYES[name] = list;
      });
    } catch (e) { EYES = {}; }
  }
  D.eyeStats = () => { if (!EYES) buildEyes(); const o = {}; Object.keys(EYES).forEach(n => { const L = EYES[n]; o[n] = [L.filter(e => e.length).length, L.length]; }); return o; }; // 시험: 시트별 [눈 찾은 칸, 전체 칸]
  function blinkOn(a) {
    const now = P.now;
    if (a._nb == null) { a._nb = now + 700 + Math.random() * 2600; a._ld = a.dir; a._la = a.anim; }
    if (a._ld !== a.dir) { a._ld = a.dir; a._bu = now + 110; }
    if (a._la !== a.anim) { a._la = a.anim; if (Math.random() < 0.45) a._bu = now + 100; }
    if (now >= a._nb) { a._bu = now + 110; a._nb = now + 2200 + Math.random() * 3200; a._b2 = Math.random() < 0.18 ? now + 250 : 0; }
    if (a._b2 && now >= a._b2) { a._bu = now + 90; a._b2 = 0; }
    return now < (a._bu || 0);
  }
  function drawBlink(c, a, sh, k, flip, x, y) {
    if (!EYES) buildEyes(); const L = EYES[a.sheet]; const e = L && L[k]; if (!e || !e.length) return;
    e.forEach(p => { c.fillStyle = p[2]; c.fillRect(Math.round(x) + (flip ? sh.fw - 1 - p[0] : p[0]), Math.round(y) + p[1], 1, 1); });
  }
  function breathDy(a) {
    if (a.walk || /^bed_/.test(a.anim || '')) return 0; const an = animOf(a, a.anim); if (an.stride) return 0;
    if (!(an.n === 1 || (!an.loop && a.animDone))) return 0;
    if (a._bph == null) a._bph = Math.random() * 3400; const t = (P.now + a._bph) % 3400; return t > 1900 && t < 3150 ? 1 : 0;
  }
  function blitRows(c, name, k, fw, fh, x, y, flip, alpha, r0, r1, dy) { // 칸의 줄 r0~r1 만 dy 만큼 내려 그림(숨쉬기)
    const f = fr(name); if (!f || r1 <= r0) return; const n = Math.max(1, Math.floor(f[2] / fw)); k = ((k % n) + n) % n; x = Math.round(x); y = Math.round(y);
    c.save(); if (alpha != null && alpha < 1) c.globalAlpha = alpha;
    if (flip) { c.translate(x + fw, y); c.scale(-1, 1); c.drawImage(IMG, f[0] + k * fw, f[1] + r0, fw, r1 - r0, 0, r0 + dy, fw, r1 - r0); }
    else c.drawImage(IMG, f[0] + k * fw, f[1] + r0, fw, r1 - r0, x, y + r0 + dy, fw, r1 - r0);
    c.restore();
  }

  // ───────── 소리(WebAudio 합성 — audio.js 에 없는 효과음) ─────────
  const SND = D.snd = {};
  let actx = null, sbus = null;
  function ac() {
    if (actx) return actx;
    try {
      actx = (window.MDG_AUDIO && window.MDG_AUDIO._ctx && window.MDG_AUDIO._ctx()) || new (window.AudioContext || window.webkitAudioContext)();
      sbus = actx.createGain(); sbus.gain.value = 0.55; sbus.connect(actx.destination);
    } catch (e) { actx = null; }
    return actx;
  }
  SND.unlock = () => { const a = ac(); if (a && a.state === 'suspended') a.resume(); };
  function noiseBuf(a, sec) { const b = a.createBuffer(1, Math.ceil(a.sampleRate * sec), a.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  let NB = null;
  function noise(a, t, dur, f0, q, vol, type, f1) {
    NB = NB || noiseBuf(a, 2); const s = a.createBufferSource(); s.buffer = NB;
    const fl = a.createBiquadFilter(); fl.type = type || 'bandpass'; fl.frequency.setValueAtTime(f0, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q || 1;
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.01, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(sbus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function tone(a, t, dur, f0, f1, vol, type, att) {
    const o = a.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sbus); o.start(t); o.stop(t + dur + 0.05); return o;
  }
  const SFX = {
    step: (a, t, o) => { const k = (o && o.k) || 1; noise(a, t, 0.05, 700 * k, 1.2, 0.18, 'lowpass'); tone(a, t, 0.04, 120 * k, 90, 0.05); },
    step_wood: (a, t) => { noise(a, t, 0.06, 500, 2, 0.2, 'bandpass'); tone(a, t, 0.06, 150, 110, 0.07, 'triangle'); },
    creak: (a, t) => { // 문 끼익: 톱니파가 흔들리며 미끄러짐
      const o = a.createOscillator(); o.type = 'sawtooth'; const f = o.frequency;
      f.setValueAtTime(190, t); f.linearRampToValueAtTime(270, t + 0.25); f.linearRampToValueAtTime(210, t + 0.45); f.linearRampToValueAtTime(320, t + 0.75); f.linearRampToValueAtTime(160, t + 1.1);
      const lfo = a.createOscillator(); lfo.frequency.value = 23; const lg = a.createGain(); lg.gain.value = 40; lfo.connect(lg); lg.connect(f);
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 6;
      const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.08); g.gain.setValueAtTime(0.16, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      o.connect(bp); bp.connect(g); g.connect(sbus); o.start(t); lfo.start(t); o.stop(t + 1.25); lfo.stop(t + 1.25);
    },
    bell: (a, t) => { [0, 0.16, 0.34].forEach((d, i) => { const v = 0.12 / (i + 1); tone(a, t + d, 1.1, 1760, 1755, v); tone(a, t + d, 0.8, 2637, 2630, v * 0.5); tone(a, t + d, 0.4, 4186, 4180, v * 0.25); }); },
    dudung: (a, t) => { // 두-둥
      tone(a, t, 0.35, 90, 50, 0.4, 'sine'); noise(a, t, 0.12, 200, 1, 0.25, 'lowpass');
      tone(a, t + 0.32, 0.9, 70, 38, 0.55, 'sine'); tone(a, t + 0.32, 0.6, 140, 70, 0.12, 'triangle'); noise(a, t + 0.32, 0.25, 160, 1, 0.3, 'lowpass');
    },
    cough: (a, t) => { [0, 0.22].forEach(d => { noise(a, t + d, 0.14, 1300, 1.5, 0.22, 'bandpass', 700); tone(a, t + d, 0.1, 260, 180, 0.05, 'square'); }); },
    clatter: (a, t) => { [0, 0.07, 0.15, 0.26, 0.31].forEach((d, i) => { noise(a, t + d, 0.03, 2500 + i * 400, 4, 0.12, 'bandpass'); tone(a, t + d, 0.05, 900 - i * 80, 700, 0.03, 'triangle'); }); },
    blip: (a, t, o) => { tone(a, t, 0.03, (o && o.f) || 700, null, 0.035, 'square'); },
    pop: (a, t) => { tone(a, t, 0.06, 700, 1300, 0.08, 'sine'); },
    tangle: (a, t) => { [0, 0.06, 0.12, 0.2].forEach((d, i) => tone(a, t + d, 0.06, 500 + (i % 2) * 180, 420, 0.05, 'triangle')); },
    question: (a, t) => { tone(a, t, 0.08, 600, 600, 0.06, 'sine'); tone(a, t + 0.09, 0.14, 600, 900, 0.06, 'sine'); },
    exclaim: (a, t) => { tone(a, t, 0.05, 900, 900, 0.08, 'square'); tone(a, t + 0.06, 0.12, 1350, 1350, 0.07, 'square'); },
    sparkle: (a, t) => { [0, 0.05, 0.1, 0.15].forEach((d, i) => tone(a, t + d, 0.25, [1568, 2093, 2637, 3136][i], null, 0.04)); },
    sigh: (a, t) => { noise(a, t, 0.9, 700, 0.8, 0.09, 'lowpass', 300); },
    whoosh: (a, t) => { noise(a, t, 0.5, 300, 1.5, 0.15, 'bandpass', 2400); },
    tick: (a, t) => { noise(a, t, 0.015, 3500, 6, 0.06, 'bandpass'); },
    thump: (a, t) => { tone(a, t, 0.12, 120, 60, 0.18); noise(a, t, 0.06, 300, 1, 0.1, 'lowpass'); },
    hmm: (a, t) => { tone(a, t, 0.4, 180, 150, 0.05, 'triangle', 0.05); },
    glint: (a, t) => { tone(a, t, 0.18, 2637, 3520, 0.05); },
    meow: (a, t) => { const o = tone(a, t, 0.5, 620, null, 0.07, 'triangle', 0.04); o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(980, t + 0.15); o.frequency.linearRampToValueAtTime(560, t + 0.45); },
    clack: (a, t) => { noise(a, t, 0.05, 1800, 3, 0.2, 'bandpass'); tone(a, t, 0.12, 300, 180, 0.1, 'square'); tone(a, t + 0.05, 0.1, 220, 140, 0.08, 'square'); },
    rumble: (a, t) => { noise(a, t, 1.2, 140, 1, 0.12, 'lowpass'); tone(a, t, 1.2, 55, 60, 0.08, 'triangle', 0.2); },
    wind: (a, t) => { noise(a, t, 1.4, 300, 0.7, 0.16, 'bandpass', 900); },
    slide_door: (a, t) => { noise(a, t, 0.45, 600, 2, 0.14, 'bandpass', 350); tone(a, t + 0.4, 0.08, 140, 90, 0.12); },
    zip: (a, t) => { noise(a, t, 0.25, 2500, 3, 0.1, 'bandpass', 5000); },
    pencil: (a, t) => { [0, 0.09, 0.2, 0.28].forEach(d => noise(a, t + d, 0.06, 3200, 4, 0.06, 'bandpass')); },
    erase: (a, t) => { noise(a, t, 0.12, 1800, 2, 0.08, 'bandpass', 1200); },
    scuff: (a, t) => { noise(a, t, 0.18, 900, 1.5, 0.16, 'bandpass', 400); },
    clink: (a, t) => { tone(a, t, 0.3, 2400, 2380, 0.06); tone(a, t, 0.2, 3600, 3590, 0.03); },
    rustle: (a, t) => { noise(a, t, 0.55, 1400, 0.8, 0.09, 'bandpass', 700); },
    creak_soft: (a, t) => { const o = tone(a, t, 0.5, 240, 300, 0.05, 'sawtooth', 0.05); },
    case_open: (a, t) => { noise(a, t, 0.04, 3000, 5, 0.12, 'bandpass'); tone(a, t + 0.03, 0.06, 1200, 800, 0.05, 'triangle'); },
    tray_open: (a, t) => { tone(a, t, 0.5, 120, 160, 0.06, 'square', 0.02); noise(a, t, 0.5, 800, 2, 0.05, 'bandpass'); },
    cd_click: (a, t) => { noise(a, t, 0.03, 4000, 6, 0.16, 'bandpass'); tone(a, t, 0.05, 1800, 1200, 0.06, 'square'); },
    pc_boot: (a, t) => { tone(a, t, 1.4, 90, 140, 0.05, 'sawtooth', 0.3); tone(a, t + 0.3, 0.12, 1000, null, 0.05, 'square'); },
    dingdong: (a, t) => { [[659, 0], [523, 0.45], [587, 0.9], [392, 1.35]].forEach(([f, d]) => { tone(a, t + d, 1.4, f, f, 0.12, 'sine', 0.005); tone(a, t + d, 0.9, f * 2, f * 2, 0.04, 'sine', 0.005); }); }, // 학교 종 딩동댕동
    paper_flap: (a, t) => { [0, 0.12].forEach(d => noise(a, t + d, 0.1, 1600, 1, 0.07, 'bandpass', 900)); },
    snow_step: (a, t, o) => { const v = (o && o.v != null ? o.v : 1); noise(a, t, 0.09, 2400, 1.1, 0.12 * v, 'bandpass', 900); noise(a, t + 0.02, 0.12, 500, 0.8, 0.14 * v, 'lowpass'); }, // 뽀드득
    piano_low: (a, t) => { [0, 0.55, 1.35].forEach((d, i) => { const f = [65.4, 61.7, 55][i]; tone(a, t + d, 1.6, f, f, 0.16, 'triangle', 0.004); tone(a, t + d, 1.0, f * 2, f * 2, 0.06, 'sine', 0.004); tone(a, t + d, 0.5, f * 3, f * 3, 0.025, 'sine', 0.004); }); }, // 엇박 저음 3타
    clock_wind: (a, t) => { for (let i = 0; i < 7; i++) { noise(a, t + i * 0.11, 0.025, 1500 - i * 60, 5, 0.07, 'bandpass'); tone(a, t + i * 0.11, 0.05, 260 - i * 8, 200, 0.03, 'square'); } }, // 낮은 태엽 끼익
    watch_tick: (a, t) => { tone(a, t, 0.05, 3200, 3100, 0.09, 'square', 0.001); noise(a, t, 0.02, 5000, 6, 0.08, 'bandpass'); tone(a, t, 0.4, 1600, 1590, 0.03, 'sine', 0.001); }, // 맑은 째깍
    book_drop: (a, t) => { noise(a, t, 0.16, 380, 1, 0.22, 'lowpass'); noise(a, t, 0.06, 2600, 2, 0.05, 'bandpass'); },
    strain: (a, t) => { noise(a, t, 0.3, 700, 1.2, 0.13, 'bandpass', 400); noise(a, t + 0.05, 0.2, 1900, 1.5, 0.06, 'bandpass', 1300); },
    ink_swell: (a, t) => { noise(a, t, 2.2, 900, 0.7, 0.18, 'lowpass', 90); tone(a, t, 2.2, 70, 40, 0.12, 'sine', 0.6); },
    crt_on: (a, t) => { tone(a, t, 0.6, 15000, 15500, 0.015); noise(a, t, 0.2, 300, 1, 0.12, 'lowpass'); },
    // 컷신 다듬기 v1: 심장 두근(정적 속 긴장) · 의자 끌림 · 옷 스침 · 숨 들이쉼 · 종이 넘김 · 먼 차 지나감
    heart: (a, t) => { [0, 0.24].forEach((d, i) => { tone(a, t + d, 0.16, 62, 44, i ? 0.2 : 0.3, 'sine', 0.004); noise(a, t + d, 0.05, 160, 1, i ? 0.05 : 0.08, 'lowpass'); }); },
    chair: (a, t) => { noise(a, t, 0.28, 520, 2.2, 0.12, 'bandpass', 260); tone(a, t, 0.22, 96, 80, 0.05, 'triangle', 0.02); },
    cloth: (a, t) => { noise(a, t, 0.2, 1100, 0.7, 0.07, 'bandpass', 800); },
    inhale: (a, t) => { noise(a, t, 0.42, 700, 0.9, 0.06, 'bandpass', 1500); },
    page: (a, t) => { noise(a, t, 0.13, 2600, 1.2, 0.08, 'bandpass', 1300); noise(a, t + 0.05, 0.08, 900, 1, 0.04, 'lowpass'); },
    car_pass: (a, t) => { noise(a, t, 2.2, 180, 0.8, 0.07, 'lowpass', 420); },
  };
  SND.sfx = function (name, opt) {
    if (D.mute) return;
    const a = ac(); if (!a || a.state !== 'running') { if (window.MDG_AUDIO && window.MDG_AUDIO.sfx) window.MDG_AUDIO.sfx(name); return; }
    if (SFX[name]) { try { SFX[name](a, a.currentTime + 0.01, opt); } catch (e) { /* 무시 */ } }
    else if (window.MDG_AUDIO) window.MDG_AUDIO.sfx(name);
    if (D.onSfx) D.onSfx(name);
  };
  // 바람·째깍 같은 배경 소리(고리)
  let amb = null;
  SND.ambient = function (kind) {
    const a = ac(); if (amb) { try { amb.g.gain.setTargetAtTime(0.0001, a.currentTime, 0.3); const old = amb; setTimeout(() => { try { old.s.stop(); } catch (e) { } }, 1500); } catch (e) { } amb = null; }
    if (!a || a.state !== 'running' || !kind || D.mute) return;
    NB = NB || noiseBuf(a, 2);
    const s = a.createBufferSource(); s.buffer = NB; s.loop = true;
    const BZ = kind === 'blizzard';
    const fl = a.createBiquadFilter(); fl.type = BZ ? 'bandpass' : 'lowpass'; fl.frequency.value = BZ ? 650 : kind === 'wind' ? 420 : kind === 'night' ? 190 : 260; if (BZ) fl.Q.value = 0.6;
    const g = a.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(BZ ? 0.16 : kind === 'wind' ? 0.06 : kind === 'night' ? 0.018 : 0.025, a.currentTime, 0.8);
    const lfo = a.createOscillator(); lfo.frequency.value = BZ ? 0.33 : 0.15; const lg = a.createGain(); lg.gain.value = BZ ? 0.07 : kind === 'wind' ? 0.03 : 0.006; lfo.connect(lg); lg.connect(g.gain);
    if (BZ) { const lf2 = a.createOscillator(); lf2.frequency.value = 0.21; const l2g = a.createGain(); l2g.gain.value = 260; lf2.connect(l2g); l2g.connect(fl.frequency); lf2.start(); }
    s.connect(fl); fl.connect(g); g.connect(sbus); s.start(); lfo.start(); amb = { s, g, fl };
  };
  // 먹먹하게(로우패스로 가라앉으며 꺼짐) — cut.5 삼켜짐
  SND.muffle = function (ms) { const a = ac(); if (!a) return; const T = (ms || 1500) / 1000; [amb, pad].forEach(n => { if (!n) return; try { if (n.fl) { n.fl.type = 'lowpass'; n.fl.frequency.setTargetAtTime(90, a.currentTime, T / 3); } n.g.gain.setTargetAtTime(0.0001, a.currentTime, T / 2.5); } catch (e) { } }); };
  // 낮은 현악 지속음(16비트 저음 드론): 두 음 + 느린 떨림
  let pad = null;
  SND.pad = function (on) {
    const a = ac(); if (pad) { try { const old = pad; old.g.gain.setTargetAtTime(0.0001, a.currentTime, 0.6); setTimeout(() => { try { old.os.forEach(o => o.stop()); } catch (e) { } }, 3000); } catch (e) { } pad = null; }
    if (!on || !a || a.state !== 'running' || D.mute) return;
    const g = a.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(on.vol || 0.05, a.currentTime, 1.5);
    const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 500; fl.connect(g); g.connect(sbus);
    const os = [55, 82.4, 110.3].map((f, i) => { const o = a.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; const lfo = a.createOscillator(); lfo.frequency.value = 4.5 + i; const lg = a.createGain(); lg.gain.value = 0.6; lfo.connect(lg); lg.connect(o.frequency); lfo.start(); const og = a.createGain(); og.gain.value = i === 2 ? 0.4 : 0.5; o.connect(og); og.connect(fl); o.start(); return o; });
    pad = { g, fl, os };
  };
  SND.music = function (m) {
    const AU = window.MDG_AUDIO; if (!AU || D.mute) return;
    if (m.stop) { AU.stop({ fade: (m.fade || 1000) / 1000 }); return; }
    if (m.play) AU.play(m.play, { fade: (m.fade || 1500) / 1000 });
    if (m.vol != null && AU.setVolume) { /* 사용자 음량은 건드리지 않음 — 대신 크로스페이드만 */ }
  };

  // ───────── 상태 ─────────
  let S = null; // 지금 재생 중인 장면 상태
  function newState(scene, ctx) {
    return {
      scene, ctx: ctx || {}, t0: P.now, stage: null, stageId: null,
      cam: { x: 0, y: 0, tx: null, follow: null, followK: 0.06, shake: 0, shakeT: 0, zoom: 0, zoomAt: null, punchT: -1e9, punchMs: 0, punchLv: 1, dark: 0 },
      lb: 0, lbT: 0, actors: {}, props: {}, emotes: [], parts: [], bubbles: [], dlg: null, trans: null, flash: 0,
      skip: false, holdT: null, waiters: [], done: false, lines: [], grade: null, tint: null, vars: Object.assign({}, (ctx && ctx.vars) || {}), choice: null, hold: null, mash: null, inputMode: null, pressed: false,
    };
  }

  // ───────── 배우 ─────────
  function sheetOf(a) { return A.sheets[a.sheet]; }
  function animOf(a, name) { const sh = sheetOf(a); return sh.anims[name] || sh.anims.idle; }
  function setAnim(a, name, opt) {
    if (!name) return;
    if (a.anim === name && !(opt && opt.restart)) return;
    a.anim = name; a.animT = P.now; a.animDone = false; a.loops = (opt && opt.times) || 0;
  }
  function frameOf(a) {
    const an = animOf(a, a.anim);
    if (an.stride) return an.from + ((a.wf || 0) % an.n); // 걷기: 엔진이 한 칸씩 넘김(보폭만큼 이동과 같이)
    const fps = a.fpsOver || an.fps;
    const k = Math.floor((P.now - a.animT) * fps / 1000);
    if (an.loop) return an.from + (k % an.n);
    if (k >= an.n) a.animDone = true;
    return an.from + Math.min(an.n - 1, k);
  }
  function makeActor(id, def) {
    const a = Object.assign({ id, sheet: id, x: 0, y: null, dir: 1, anim: 'idle', animT: P.now, z: 10, show: true, stage: null, walk: null, v: 0 }, def);
    a.anim0 = a.anim; return a;
  }
  function headPos(a) { // 머리 꼭대기 월드 좌표(앉음·누움·구부정 보정)
    const sh = sheetOf(a); const fy = a.y != null ? a.y : S.stage.floor; const an = a.anim || '';
    if (/^bed_/.test(an) && an !== 'bed_situp') return { x: a.x - 13 * a.dir, y: fy - 18 };
    let h = sh.height || 29;
    if (a.sheet === 'owner') h = an === 'work' ? 26 : 31;
    if (a.sheet === 'ocj') h = 32;
    if (/^(sit|write|erase|brush_crumbs|peek_back|reach_desk|insert_cd|spoon)/.test(an) || an === 'bed_situp') h -= 3;
    let y = fy - h - (an === 'surprise' ? 2 : 0);
    const tp = frameTop(a.sheet, frameOf(a)); if (tp != null && sh.foot) y = Math.max(y, fy - sh.foot[1] + tp); // 검수 v4: 웅크림·무릎 꿇음은 그림의 실제 머리 꼭대기(한숨 김이 이마에 막대처럼 뜨던 것)
    return { x: a.x + a.dir * (a.sheet === 'owner' ? 5 : 1), y };
  }
  let TOPS = {};
  function frameTop(name, k) { // 칸의 첫 불투명 줄(캐시)
    const key = name + ':' + k; if (key in TOPS) return TOPS[key];
    let r = null; try { const sh = A.sheets[name], f = fr(name); if (sh && f && sh.fw) { const n = Math.max(1, Math.floor(f[2] / sh.fw)); const kk = ((k % n) + n) % n;
      const cv = document.createElement('canvas'); cv.width = sh.fw; cv.height = sh.fh; const g = cv.getContext('2d'); g.drawImage(IMG, f[0] + kk * sh.fw, f[1], sh.fw, sh.fh, 0, 0, sh.fw, sh.fh);
      const d = g.getImageData(0, 0, sh.fw, sh.fh).data; for (let y = 0; y < sh.fh && r == null; y++) for (let x = 0; x < sh.fw; x++) if (d[(y * sh.fw + x) * 4 + 3] > 0) { r = y; break; } } } catch (e) { r = null; }
    TOPS[key] = r; return r;
  }

  // ───────── 소품 ─────────
  // 어른판 소품 갈아 끼우기: 어른판 대본은 '검은 수첩' — 장면 파일은 prop_notebook 그대로 두고 엔진이 mode 로 고름
  const ADULT_PROP = D.ADULT_PROP = { prop_notebook: 'prop_notebook_black', prop_book_fall: 'prop_book_fall_black' };
  function adultMode() { return !!S && ((S.ctx && S.ctx.mode === 'adult') || /@adult$/.test((S.scene && S.scene.id) || '')); }
  function makeProp(id, def) {
    const p = Object.assign({ id, sheet: def.sheet || id, x: 0, y: 0, frame: 0, z: 5, show: true, anim: null, animT: P.now, fps: null, loop: false, alpha: 1 }, def);
    const alt = adultMode() && ADULT_PROP[p.sheet]; if (alt && A.sheets.fx[alt]) p.sheet = alt;
    return p;
  }
  function propFrame(p) {
    const m = A.sheets.fx[p.sheet]; if (!m) return 0;
    if (!p.anim) return p.frame;
    const fps = p.fps || m.fps; const k = Math.floor((P.now - p.animT) * fps / 1000);
    if (p.anim === 'loop') return p.range ? p.range[0] + k % (p.range[1] - p.range[0]) : k % m.n;
    if (p.anim === 'once') { if (k >= m.n) { p.anim = null; p.frame = m.n - 1; } return Math.min(m.n - 1, k); }
    if (p.anim === 'ring') { if (P.now - p.animT > (p.ringMs || 1400)) { p.anim = null; p.frame = 0; return 0; } return k % m.n; }
    return p.frame;
  }

  // ───────── 입자 ─────────
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function spawnLeaf(st) {
    const vx = S.cam.x + vw() + 8;
    S.parts.push({ kind: 'leaf', x: vx, y: rnd(40, 140), vx: rnd(-0.9, -0.5), vy: rnd(0.05, 0.2), ph: rnd(0, 6), life: 900, f: Math.floor(rnd(0, 4)) });
  }
  function burst(kind, x, y, n) {
    for (let i = 0; i < (n || 8); i++) {
      if (kind === 'dust') S.parts.push({ kind: 'dust', x: x + rnd(-6, 6), y: y + rnd(-4, 4), vx: rnd(-0.3, 0.3), vy: rnd(-0.35, 0.05), life: rnd(90, 200), age: 0, c: Math.random() < 0.5 ? '#FBE3A6' : '#C9B48C' });
      else if (kind === 'crumb') S.parts.push({ kind: 'crumb', x: x + rnd(-3, 3), y: y + rnd(-2, 1), vx: rnd(-0.5, 0.5), vy: rnd(-0.6, -0.1), life: rnd(30, 60), age: 0, c: Math.random() < 0.5 ? '#F5D6CF' : '#FFF6E5', floor: y + 3 });
      else if (kind === 'spark') S.parts.push({ kind: 'spark', x: x + rnd(-3, 3), y: y + rnd(-3, 3), vx: rnd(-0.4, 0.4), vy: rnd(-0.5, 0), life: rnd(20, 40), age: 0, c: '#FFF6E5' });
    }
  }

  // ───────── 장면 단 바꾸기 ─────────
  function setStage(id) {
    const def = S.scene.stages[id]; S.stageId = id;
    S.stage = Object.assign({ floor: 150, w: 640, layers: [], props: {}, lights: [], beams: [], bulbs: [], leaves: false, dust: 0, vignette: 0 }, def);
    S.props = {};
    Object.keys(S.stage.props || {}).forEach(k => { S.props[k] = makeProp(k, S.stage.props[k]); });
    S.parts = [];
    // 빛줄기 속 먼지(처음부터 떠 있게)
    (S.stage.beams || []).forEach(b => { for (let i = 0; i < (b.dust || 0); i++) S.parts.push(Object.assign({ kind: 'mote', beam: b }, moteAt(b))); });
    for (let i = 0; i < (S.stage.birds || 0); i++) S.parts.push({ kind: 'bird', x: rnd(-40, vw()), y: rnd(18, 70), vx: rnd(0.12, 0.25), ph: rnd(0, 6) });
    S.cam.x = clamp(def.camX != null ? def.camX : 0, 0, Math.max(0, S.stage.w - vw())); S.cam.tx = null; S.cam.follow = null; S.cam.safeCX = 0; S.cam.safeFx = 0;
    S.glows = {};
    // 선택(컷신 다듬기 v1): 장면 단 motes:{n, col, y0, y1} — 빛줄기 밖에도 떠다니는 아주 흐린 먼지(방 공기·밤 공기)
    const MO = S.stage.motes; if (MO) for (let i = 0; i < (MO.n || 12); i++) S.parts.push({ kind: 'amote', x: rnd(0, vw()), y: rnd(MO.y0 || 20, MO.y1 || S.stage.floor), vx: rnd(-0.05, 0.05), vy: rnd(-0.03, 0.02), tw: rnd(0, 6), col: MO.col || '#FBE3A6' });
    SND.ambient(S.stage.ambient);
  }
  function moteAt(b) { const k = Math.random(); const y = lerp(b.y0, b.y1, k); const x0 = lerp(b.x0, b.x0b, k), x1 = lerp(b.x1, b.x1b, k); return { x: rnd(x0, x1), y, vx: rnd(-0.06, 0.06), vy: rnd(-0.04, 0.05), tw: rnd(0, 6) }; }
  function inBeam(b, x, y) { if (y < b.y0 || y > b.y1) return false; const k = (y - b.y0) / (b.y1 - b.y0); return x >= lerp(b.x0, b.x0b, k) && x <= lerp(b.x1, b.x1b, k); }

  // ───────── 갱신(60Hz) ─────────
  function update() {
    if (!S) return;
    const st = S.stage; const cam = S.cam;
    // 배우 걷기
    //  · 보폭 걷기(stride 있는 애니): 칸이 넘어갈 때만 몸이 보폭(2칸)만큼 앞으로 → 디딘 발이 바닥에 고정, 미끄러짐 없음.
    //    출발 두 걸음·도착 두 걸음은 칸 간격을 늘려 가감속. 도착하면 'stop' 한 칸 뒤 다음 애니.
    //  · 그 밖(뒷걸음 등): 가감속 연속 이동
    Object.values(S.actors).forEach(a => {
      if (a.after && P.now >= a.after.t) { const n = a.after.anim; a.after = null; setAnim(a, n); }
      if (!a.walk || a.stage !== S.stageId) return;
      const w = a.walk; const dx = w.to - a.x; const dist = Math.abs(dx); const an = animOf(a, a.anim);
      if (!w.keepDir && dist > 0.01) a.dir = dx < 0 ? -1 : 1;
      if (an.stride) {
        const st2 = an.stride; const left = Math.floor(dist / st2);
        if (left <= 0) { a.x = w.to; a.walk = null; const hasStop = !!sheetOf(a).anims.stop && !w.then; setAnim(a, hasStop ? 'stop' : (w.then || 'idle')); if (hasStop) a.after = { anim: 'idle', t: P.now + 170 }; if (w.res) w.res(); return; }
        const fps = Math.max(3, w.speed * 60 / st2);
        let iv = 1000 / fps; if (w.n < 2) iv *= [1.7, 1.3][w.n]; if (left <= 2) iv *= left === 1 ? 1.6 : 1.3;
        w.t += 1000 / 60;
        if (w.t >= iv) {
          w.t -= iv; a.wf = ((a.wf || 0) + 1) % an.n; a.x += Math.sign(dx) * st2; w.n++;
          if ((a.wf === 0 || a.wf === 4) && !S.skip) SND.sfx(st.stepSfx || (st.wood ? 'step_wood' : 'step'), { k: a.id === 'owner' ? 0.8 : 1 + (a.wf ? 0.1 : 0), v: st.stepVol });
        }
        return;
      }
      const acc = 0.025 * w.speed; const vmax = Math.min(w.speed, Math.sqrt(2 * acc * 1.4 * dist) + 0.02);
      a.v = Math.min(vmax, a.v + acc);
      if (dist <= a.v || dist < 0.3) { a.x = w.to; a.v = 0; a.walk = null; setAnim(a, w.then || 'idle'); a.fpsOver = null; if (w.res) w.res(); return; }
      a.x += Math.sign(dx) * a.v;
      a.fpsOver = clamp(a.v * 28, 4, 16);
    });
    // 길게 누르기·연타 체험
    if (S.hold) { const h = S.hold; const press = S.pressed || h.auto && P.now - h.t0 > 500; h.k = clamp(h.k + (press ? 1000 / 60 / h.ms : -(h.decay || 0.012)), 0, 1); if (h.onProgress) h.onProgress(h.k, S, D.api); if (h.k >= 1) { const r = h.res; S.hold = null; S.inputMode = null; S.lastModeEnd = P.now; r(); } }
    if (S.mash && S.mash.auto && P.now - S.mash.lastAuto > 260) { S.mash.lastAuto = P.now; mashHit(); }
    // 카메라
    if (cam.follow && S.actors[cam.follow]) { const a = S.actors[cam.follow]; const goal = a.x - vw() / 2 + (cam.lead || 0) * a.dir; cam.x += (goal - cam.x) * cam.followK; }
    cam.x = clamp(cam.x, 0, Math.max(0, st.w - vw()));
    safeCam();
    if (cam.shake > 0) cam.shake = Math.max(0, cam.shake - cam.shakeDecay);
    // 입자
    if (st.leaves && Math.random() < st.leaves) spawnLeaf(st);
    S.parts = S.parts.filter(p => {
      if (p.kind === 'mote') { p.x += p.vx + Math.sin((P.now / 1000 + p.tw) * 0.7) * 0.03 + (S.gust || 0) * 0.2; p.y += p.vy; if (!inBeam(p.beam, p.x, p.y) || Math.random() < 0.002) Object.assign(p, moteAt(p.beam)); return true; }
      if (p.kind === 'amote') { p.x += p.vx + Math.sin(P.now / 1700 + p.tw) * 0.02 + (S.gust || 0) * 0.25; p.y += p.vy + Math.cos(P.now / 2100 + p.tw) * 0.015; const MO = st.motes || {}; if (p.x < -2) p.x = vw() + 1; if (p.x > vw() + 2) p.x = -1; if (p.y < (MO.y0 || 20)) p.vy = Math.abs(p.vy); if (p.y > (MO.y1 || st.floor)) p.vy = -Math.abs(p.vy); return true; }
      if (p.kind === 'bird') { p.x += p.vx; p.ph += 0.18; p.y += Math.sin(p.ph * 0.2) * 0.05; if (p.x > vw() + 400) p.x = -60; return true; }
      if (p.kind === 'leaf') { p.ph += 0.05; p.x += p.vx - (S.gust || 0) * 0.6; p.y += p.vy + Math.sin(p.ph) * 0.25; if (p.y > st.floor + 6) { p.y = st.floor + 6; p.vx *= 0.9; p.vy = 0; } p.life--; return p.life > 0 && p.x > S.cam.x - 20; }
      p.age++; p.x += p.vx; p.y += p.vy; p.vy += p.kind === 'dust' ? -0.002 : p.kind === 'crumb' ? 0.06 : 0.01; p.vx *= 0.99;
      if (p.kind === 'crumb' && p.y > p.floor) { p.y = p.floor; p.vy = 0; p.vx *= 0.6; }
      return p.age < p.life;
    });
    if (S.gust) S.gust = Math.max(0, S.gust - 0.004);
    // 전구 흔들림
    (st.bulbs || []).forEach(b => { b.amp = Math.max(b.base || 1.2, (b.amp || 1.2) * 0.996); });
    // 대사(타이핑)
    S.bubbles.forEach(tickText); if (S.dlg) tickText(S.dlg);
    // 감정 아이콘 수명
    S.emotes = S.emotes.filter(e => P.now - e.t0 < e.ms + 220);
    // 째깍(벽시계 진자가 끝에 닿을 때)
    Object.values(S.props).forEach(p => { if (p.tick && p.anim === 'loop') { const f = propFrame(p); if (f !== p._lf) { p._lf = f; if ((f === 0 || f === 4) && !S.skip) SND.sfx('tick'); } } });
    // 길게 누름 = 건너뛰기
    if (S.holdT != null && !S.skip && P.now - S.holdT > 700) doSkip();
    if (S.scene.tick) S.scene.tick(S, D.api);
    if (D.onUpdate) D.onUpdate(S);
  }
  function tickText(b) {
    const chars = b.chars; if (b.shown >= chars.length) { if (b.doneT == null) b.doneT = P.now; return; }
    if (S.skip) { b.shown = chars.length; return; }
    if (b.hold > 0) { b.hold -= 1000 / 60; return; }
    const prev = Math.floor(b.shown); b.shown = Math.min(chars.length, b.shown + (b.cps || 18) / 60);
    const cur = Math.floor(b.shown);
    if (cur > prev) {
      const ch = chars[cur - 1];
      if (ch === '…') b.hold = 260; else if (/[.?!]/.test(ch)) b.hold = 200; else if (ch === ',') b.hold = 110;
      if (cur % 2 === 0 && ch !== ' ' && !b.think && !b.whisper) SND.sfx('blip', { f: b.who === 'owner' ? 330 : 760 });
    }
  }

  // ───────── 그리기 ─────────
  // 빛: 디더 대신 '띠' 세 겹(단단한 픽셀 원, 겹마다 투명도) — 도트 게임의 빛 웅덩이
  let glowCache = {};
  function glowSprite(r, col, strength) {
    const key = r + col + strength; if (glowCache[key]) return glowCache[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = r * 2 + 1; const c = cv.getContext('2d'); c.fillStyle = col;
    // 검수(dirrev_v2): 평면 동심원 띠 대신 4×4 베이어 디더 광원 — 가운데는 촘촘, 바깥으로 갈수록 성기게(픽셀 단위, 한 겹 알파)
    c.globalAlpha = Math.min(1, 0.85 * (strength / 0.5));
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.sqrt(x * x + y * y) / r; if (d > 1) continue;
      const f = Math.pow(1 - d, 1.6); if (bay(x + r, y + r) < f * 0.95) c.fillRect(x + r, y + r, 1, 1);
    }
    c.globalAlpha = Math.min(1, 0.25 * (strength / 0.5)); const R0 = r * 0.3;
    for (let y = -r; y <= r; y++) { const t = R0 * R0 - y * y; if (t < 0) continue; const hw = Math.floor(Math.sqrt(t)); c.fillRect(r - hw, r + y, hw * 2 + 1, 1); }
    glowCache[key] = cv; return cv;
  }
  let beamCache = {};
  function beamSprite(b) {
    const key = JSON.stringify([b.x0, b.x1, b.x0b, b.x1b, b.y0, b.y1]); if (beamCache[key]) return beamCache[key];
    const x0 = Math.min(b.x0, b.x0b), x1 = Math.max(b.x1, b.x1b); const cv = document.createElement('canvas'); cv.width = x1 - x0 + 1; cv.height = b.y1 - b.y0 + 1; const c = cv.getContext('2d');
    c.fillStyle = '#FBE3A6';
    [[0, 0.45], [0.22, 0.4], [0.4, 0.4]].forEach(([inset, al]) => {
      for (let y = b.y0; y <= b.y1; y++) { const k = (y - b.y0) / (b.y1 - b.y0); let a0 = lerp(b.x0, b.x0b, k), a1 = lerp(b.x1, b.x1b, k); const w = a1 - a0; a0 += w * inset; a1 -= w * inset;
        c.globalAlpha = al * (1 - k * 0.55); c.fillRect(Math.round(a0) - x0, y - b.y0, Math.max(0, Math.round(a1 - a0)), 1); }
    });
    beamCache[key] = { cv, x0 }; return beamCache[key];
  }
  let vigCache = {};
  // 가장자리 어둡게 — 마무리(컷신 v2): 타원 띠 3겹 → 4×4 베이어 디더(광원과 같은 원칙). 타원 모양·세기는 예전 띠와 같게:
  //  타원 거리 d = √((dx·0.9)² + dy²)(창 반폭·반높이 기준) 가 R 안이면 비움, R → R+0.3 에서 촘촘해져 그 밖은 덮는 비율 ≈ dk(예전 세 겹 합과 같음).
  //  W·H = 지금 보이는 장면 창(줌 2배면 기준점 둘레 절반 창) — darkR 은 '보이는 화면' 기준.
  function vignette(W, H, dk, R) {
    const q = Math.round(dk * 20) / 20; const key = [W, H, q, R].join(); if (vigCache[key]) return vigCache[key];
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.fillStyle = '#0B0A12'; c.globalAlpha = 0.7; // 디더 점 0.7 × 밀도 = 덮는 비율(점 대비가 너무 거칠지 않게)
    for (let y = 0; y < H; y++) { const dy = (y + 0.5 - H / 2) / (H / 2);
      for (let x = 0; x < W; x++) { const dx = (x + 0.5 - W / 2) / (W / 2) * 0.9; const dd = Math.sqrt(dx * dx + dy * dy);
        const cov = Math.min(1, q / 0.7 * clamp((dd - R) / 0.42, 0, 1)); if (cov > 0 && bay(x, y) < cov) c.fillRect(x, y, 1, 1); } }
    vigCache[key] = cv; if (Object.keys(vigCache).length > 64) vigCache = { [key]: cv }; return cv;
  }

  // 장면 창: 필드 캔버스 안 월드 줄(VY..VY+VH)과 기기 화면의 사각형(dx,dy,dw,dh), 기본 배율 B.
  // 세로 화면(검수): 기본 배율 +1(B = s+1)로 키우고 보이는 폭 VW 를 줄임 → 위아래 검은 여백을 줄이고 대화창을 장면 바로 아래에.
  function view() {
    const L = P.layout === 'L'; const VH = Math.min(WORLD_H, P.H);
    const B = L ? P.s : P.s + 1;
    const VW = L ? P.W : Math.floor(P.W * P.s / B);
    const VY = L ? Math.max(0, Math.floor((P.H - VH) / 2)) : 0;
    const dw = VW * B, dh = VH * B;
    const dx = P.ox + Math.floor((P.W * P.s - dw) / 2);
    const dy = L ? P.oy + VY * P.s : P.oy + Math.max(4 * P.s, Math.floor((P.H * P.s - dh - 72 * P.s) / 2));
    return { VX: 0, VY, VW, VH, crop: WORLD_H - VH, L, B, dx, dy, dw, dh };
  }
  const vw = () => view().VW;
  D.view = view;

  function drawWorld(c) {
    const st = S.stage, cam = S.cam, v = view();
    const shx = cam.shake > 0 ? Math.round((Math.random() * 2 - 1) * cam.shake) : 0, shy = cam.shake > 0 ? Math.round((Math.random() * 2 - 1) * cam.shake * 0.6) : 0;
    const cx = Math.round(camEff()) - shx, oy = v.VY - v.crop + shy; // v4: 화자 안전 영역(safeCam)이 남긴 카메라 보정
    S.wx = x => Math.round(x - cx); S.wy = y => Math.round(y + oy); // 월드 → 필드
    c.save(); c.beginPath(); c.rect(0, v.VY, P.W, v.VH); c.clip();
    c.fillStyle = st.bgColor || '#141A2B'; c.fillRect(0, v.VY, P.W, v.VH);
    // 뒤 겹(시차)
    st.layers.filter(l => !l.front).forEach(l => drawLayer(c, l, cam, shx, oy));
    if (S.scene.fxBack) S.scene.fxBack(c, S, HK);
    // 빛 번짐(등불) — 그림 뒤
    (st.lights || []).forEach((L, i) => {
      let on = L.on == null ? 1 : L.on; if (L.flicker && P.now < L.flicker) on = Math.random() < 0.45 ? 0 : 1; if (!on) return;
      const la = L.a != null ? L.a : 0.5; if (la <= 0) return; // 검수: a:0 은 완전히 꺼짐(예전 L.a || 0.5 폴백 버그)
      const g = glowSprite(L.r, L.col || '#FBE3A6', L.k || 0.5); const ga = la * (L.pulse ? 0.85 + 0.15 * Math.sin(P.now / 300 + i) : 1);
      // 검수 v4: 빛 가림·반사 — clip:[x0,y0,x1,y1](월드, 그 사각형 밖은 가구·벽에 가려 끊김) · refl:{y, h, a}(y 아래로 h 줄 납작하게 눌린 바닥·책상 반사)
      c.save(); if (L.clip) { const q = L.clip; c.beginPath(); c.rect(S.wx(q[0]), S.wy(q[1]), q[2] - q[0], q[3] - q[1]); c.clip(); }
      c.globalAlpha = ga; c.drawImage(g, S.wx(L.x) - L.r, S.wy(L.y) - L.r); c.restore();
      if (L.refl) { const R = L.refl; c.save(); c.globalAlpha = ga * (R.a == null ? 0.5 : R.a); c.drawImage(g, 0, L.r, g.width, L.r + 1, S.wx(L.x) - L.r, S.wy(R.y), g.width, R.h || 5); c.restore(); }
      if (L.dot) { c.fillStyle = L.dot; c.fillRect(S.wx(L.x) - 1, S.wy(L.y) - 1, 3, 2); }
    });
    // 소품(뒤) + 배우 + 소품(앞): z 순서
    const list = [];
    Object.values(S.props).forEach(p => { if (p.show) list.push({ z: p.z, p }); });
    Object.values(S.actors).forEach(a => { if (a.show && a.stage === S.stageId) list.push({ z: a.z, a }); });
    list.sort((p, q) => p.z - q.z);
    list.forEach(it => {
      if (it.p) { const p = it.p, m = A.sheets.fx[p.sheet]; blit(c, p.sheet, propFrame(p), m.fw, m.fh, S.wx(p.x), S.wy(p.y), p.flip, p.alpha); return; }
      const a = it.a, sh = sheetOf(a), k = frameOf(a), fy = a.y != null ? a.y : st.floor;
      // 발 그림자(납작한 타원 2줄)
      if (!/^bed_/.test(a.anim)) { const sw2 = a.sheet === 'owner' || a.sheet === 'mom' ? 8 : 7; c.fillStyle = 'rgba(14,10,24,0.5)'; c.fillRect(S.wx(a.x) - sw2, S.wy(fy) - 1, sw2 * 2, 2); c.fillStyle = 'rgba(14,10,24,0.3)'; c.fillRect(S.wx(a.x) - sw2 - 2, S.wy(fy), sw2 * 2 + 4, 1); }
      const flip = a.dir < 0; const ox = flip ? sh.fw - 1 - sh.foot[0] : sh.foot[0];
      const bx0 = S.wx(a.x) - ox, by0 = S.wy(fy) - sh.foot[1];
      const bdy = S.scene.life && a.life !== false ? breathDy(a) : 0; // 선택(scene.life): 멈춘 자세 숨쉬기 — 허리 위만 1칸 내려앉음
      if (bdy) { const cut = sh.foot[1] - ((sh.height || 29) >= 34 ? 15 : 12); blitRows(c, a.sheet, k, sh.fw, sh.fh, bx0, by0, flip, a.alpha, cut, sh.fh, 0); blitRows(c, a.sheet, k, sh.fw, sh.fh, bx0, by0, flip, a.alpha, 0, cut, bdy); }
      else blit(c, a.sheet, k, sh.fw, sh.fh, bx0, by0, flip, a.alpha);
      a._vig = { k, x: bx0, y: by0 + bdy, flip, fw: sh.fw, fh: sh.fh }; // v4: 비네트 인물 보호 마스크용
      if (S.scene.life && a.life !== false && blinkOn(a)) drawBlink(c, a, sh, k, flip, bx0, by0 + bdy);
    });
    // 매단 전구(흔들림): 줄 + 전구 + 번짐
    (st.bulbs || []).forEach((b, i) => {
      const ang = (b.amp || 1.2) * Math.sin(P.now / (b.per || 1700) * Math.PI * 2 + (b.ph || i)) * Math.PI / 180 * 6;
      const bx = b.x + Math.sin(ang) * b.len, by = b.y + Math.cos(ang) * b.len;
      c.fillStyle = '#1E1A2E'; const n = Math.ceil(b.len);
      for (let k2 = 0; k2 <= n; k2++) { const t = k2 / n; c.fillRect(S.wx(b.x + (bx - b.x) * t), S.wy(b.y + (by - b.y) * t), 1, 1); }
      const g = glowSprite(26, '#FBE3A6', 0.55); c.save(); c.globalAlpha = 0.33; c.drawImage(g, S.wx(bx) - 26, S.wy(by + 3) - 26); c.restore();
      const X = S.wx(bx), Y = S.wy(by);
      c.fillStyle = '#3A3150'; c.fillRect(X - 1, Y, 3, 2); c.fillStyle = '#FBE3A6'; c.fillRect(X - 1, Y + 2, 3, 3); c.fillStyle = '#FFF6E5'; c.fillRect(X, Y + 2, 1, 2); c.fillStyle = '#D9944E'; c.fillRect(X - 1, Y + 5, 3, 1);
    });
    // 빛줄기(디더, 살짝 일렁임)
    (st.beams || []).forEach(b => { if (b.a != null && b.a <= 0) return; const bs = beamSprite(b); c.save(); c.globalAlpha = (b.a || 0.35) * (0.85 + 0.15 * Math.sin(P.now / 1100)); c.drawImage(bs.cv, S.wx(bs.x0), S.wy(b.y0)); c.restore(); });
    // 입자
    S.parts.forEach(p => {
      if (p.kind === 'amote') { const tw = Math.sin(P.now / 900 + p.tw * 2); if (tw > 0.15) { c.save(); c.globalAlpha = tw > 0.8 ? 0.75 : 0.4; c.fillStyle = p.col; c.fillRect(Math.round(p.x), S.wy(p.y), 1, 1); c.restore(); } return; } // 화면 기준(카메라를 따라 늘 화면 안)
      if (p.kind === 'mote') { const tw = Math.sin(P.now / 400 + p.tw * 3); if (tw > -0.2) { c.fillStyle = tw > 0.7 ? '#FFF6E5' : '#FBE3A6'; c.fillRect(S.wx(p.x), S.wy(p.y), 1, 1); } return; }
      if (p.kind === 'bird') { const X = Math.round(p.x - camEff() * 0.25) + shx, Y = S.wy(p.y); if (X < -4 || X > P.W + 4) return; c.fillStyle = '#2F2447'; const up = Math.floor(p.ph) % 2;
        c.fillRect(X, Y, 1, 1); c.fillRect(X - 1, Y - 1 + up, 1, 1); c.fillRect(X + 1, Y - 1 + up, 1, 1); c.fillRect(X - 2, Y - 1 + up * 2 - up, 1, 1); c.fillRect(X + 2, Y - 1 + up * 2 - up, 1, 1); return; }
      if (p.kind === 'leaf') { const m = A.sheets.fx.prop_leaf; blit(c, 'prop_leaf', Math.floor(p.ph * 1.5 + p.f), m.fw, m.fh, S.wx(p.x) - 2, S.wy(p.y) - 2); return; }
      const k = p.age / p.life; if (p.kind === 'dust' && bay(Math.round(p.x), Math.round(p.y)) < k * 0.8) return;
      c.fillStyle = p.c; c.fillRect(S.wx(p.x), S.wy(p.y), p.kind === 'dust' && k < 0.3 ? 2 : 1, 1);
    });
    // 앞 겹
    if (S.scene.fxMid) S.scene.fxMid(c, S, HK);
    st.layers.filter(l => l.front).forEach(l => drawLayer(c, l, cam, shx, oy));
    // 색 보정: 어두움(비네트 디더) + 강조 어둡게(두둥)
    // 검수 v4: 비네트(어둠 디더)는 여기(월드 픽셀)서 그리지 않고 draw() 에서 화면 기본 배율 B 격자로 그림(drawVig) — 2배 줌에서도 점이 굵어지지 않음
    if (S.scene.fxTop) S.scene.fxTop(c, S, HK);
    // 감정 아이콘(월드 픽셀이라 줌과 같이 커짐)
    S.emotes.forEach(e => { if (!EMO_NOBUB[e.icon] && S.bubbles.some(b => b.who === e.who && b.closeT == null)) return; drawEmote(c, e); }); // 검수: 생각·혼잣말 풍선이 떠 있으면 같은 인물 감정 아이콘은 쉼(풍선 겹침 금지)
    c.restore();
  }

  // 겹 그리기: tile 이면 가로로 이어 붙여 반복(눈길 같은 끝없는 길)
  function drawLayer(c, l, cam, shx, oy) {
    const art = D.paintBG && D.paintBG(l.img); const f = art ? [0, 0, art.width, art.height] : fr(l.img), src = art || IMG; if (!f) return; let x = Math.round(-camEff() * l.par) + shx;
    if (l.alpha != null && l.alpha < 1) { if (l.alpha <= 0) return; c.save(); c.globalAlpha = l.alpha; const a = l.alpha; l.alpha = 1; drawLayer(c, l, cam, shx, oy); l.alpha = a; c.restore(); return; } // cut.6: 겹 서서히 바꾸기(눈 → 녹은 눈)
    if (!l.tile) { c.drawImage(src, f[0], f[1], f[2], f[3], x, oy + (l.y || 0), f[2], f[3]); return; }
    x = ((x % f[2]) + f[2]) % f[2] - f[2];
    for (; x < P.W; x += f[2]) c.drawImage(src, f[0], f[1], f[2], f[3], x, oy + (l.y || 0), f[2], f[3]);
  }
  // 장면이 직접 그리는 연출(scene.fxBack / fxMid / fxTop)에 넘기는 도구
  let grayIMG = null;
  const HK = {
    blit: (c, name, k, x, y, flip, alpha) => { const m = A.sheets.fx[name]; if (m) blit(c, name, k, m.fw, m.fh, x, y, flip, alpha); },
    blitSheet: (c, sheet, k, x, y, flip, alpha) => { const sh = A.sheets[sheet]; blit(c, sheet, k, sh.fw, sh.fh, x, y, flip, alpha); },
    // 흑백 잔상: 묶음 그림 전체의 흑백 사본에서 그대로 오려 그림(픽셀 그대로, 색만 뺌)
    ghost: (c, sheet, k, x, y, flip, alpha) => {
      if (!grayIMG) { const cv = document.createElement('canvas'); cv.width = IMG.width; cv.height = IMG.height; const g = cv.getContext('2d'); g.drawImage(IMG, 0, 0); const d = g.getImageData(0, 0, cv.width, cv.height); const a = d.data; for (let i = 0; i < a.length; i += 4) { const v = Math.round((a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) * 0.35 + 18); a[i] = a[i + 1] = v; a[i + 2] = Math.min(255, v + 12); } g.putImageData(d, 0, 0); grayIMG = cv; }
      const sh = A.sheets[sheet] || A.sheets.fx[sheet]; const f = fr(sheet); if (!f || !sh) return; const fw = sh.fw, fh = sh.fh; const n = Math.max(1, Math.floor(f[2] / fw)); k = ((k % n) + n) % n;
      c.save(); c.globalAlpha = alpha == null ? 0.25 : alpha; x = Math.round(x); y = Math.round(y);
      if (flip) { c.translate(x + fw, y); c.scale(-1, 1); c.drawImage(grayIMG, f[0] + k * fw, f[1], fw, fh, 0, 0, fw, fh); } else c.drawImage(grayIMG, f[0] + k * fw, f[1], fw, fh, x, y, fw, fh);
      c.restore();
    },
    glow: (c, x, y, r, col, a) => { const g = glowSprite(r, col || '#F7C77E', 0.5); c.save(); c.globalAlpha = a == null ? 0.5 : a; c.drawImage(g, Math.round(x) - r, Math.round(y) - r); c.restore(); },
    text: (c, str, x, y, col) => P.text(c, str, x, y, 1, col || '#3A3150'), measure: str => P.measure(str), // 위에서 본 종이 위 손글씨(1배)
    sheet: n => A.sheets[n] || A.sheets.fx[n], view: () => view(), frameOf: a => frameOf(a), headPos: a => headPos(a), P,
  };

  const EMO_NOBUB = { sweat: 1, sigh: 1, cough: 1 };
  function drawEmote(c, e) {
    const a = S.actors[e.who]; if (!a || a.stage !== S.stageId) return;
    const h = headPos(a); const age = P.now - e.t0; const end = e.ms;
    const name = 'emote_' + e.icon, m = A.sheets.fx[name]; if (!m) return;
    if (EMO_NOBUB[e.icon]) {
      const k = Math.floor(age * m.fps / 1000); if (age > end) return;
      const f = m.loop ? k % m.n : Math.min(m.n - 1, k + (e.icon === 'sigh' ? 1 : 0)); // v4: 한숨 첫 칸(납작한 5칸 막대)은 건너뜀
      let x, y;
      if (e.icon === 'sweat') { x = h.x - a.dir * 1 + (a.dir > 0 ? -11 : 3); y = h.y; } // 검수 v4: 땀방울을 머리 윤곽에서 2칸 띄움(머리핀처럼 붙어 보이지 않게)
      else { x = h.x + a.dir * 6 - (a.dir < 0 ? m.fw : 0); y = h.y + 4; }
      blit(c, name, f, m.fw, m.fh, S.wx(x), S.wy(y), a.dir < 0);
      return;
    }
    // 말풍선: 튀어 오름(0~120ms) → 아이콘 → 줄어듦
    const bub = A.sheets.fx.emote_bubble;
    let bf = 2, dy = 0;
    if (age < 50) bf = 0; else if (age < 110) { bf = 1; dy = -2; } else if (age < 170) dy = -1;
    if (age > end) { const k = age - end; bf = k < 90 ? 1 : 0; if (k > 200) return; }
    // 검수: 대사 풍선이 떠 있으면 감정 아이콘은 머리 뒤쪽 옆으로 비켜 섬(풍선 위 풍선 금지)
    const talking = S.bubbles.some(b => b.who === e.who && b.closeT == null);
    const bx = talking ? h.x - a.dir * 15 - 9 : h.x + (e.side != null ? e.side * 12 : a.dir * 4) - 9, by = talking ? h.y - 6 + dy : h.y - 17 + dy + (e.dy || 0);
    // 떨림(복잡·놀람)
    const jit = (e.icon === 'tangle' && age > 300 && age < end) ? (Math.floor(age / 90) % 2) : (e.icon === 'exclaim' && age < 400 ? (Math.floor(age / 50) % 2) : 0);
    blit(c, 'emote_bubble', bf, bub.fw, bub.fh, S.wx(bx) + jit, S.wy(by));
    if (bf === 2) {
      const ia = age - 120; let f = Math.floor(ia * m.fps / 1000);
      if (m.loop) f = f % m.n; else if (f >= m.n) f = m.hold ? m.hold[Math.floor(ia / 220) % m.hold.length] : m.n - 1;
      blit(c, name, Math.max(0, f), m.fw, m.fh, S.wx(bx) + jit, S.wy(by));
    }
  }

  // 기기 좌표 변환(줌 포함)
  function present() {
    const v = view(); const cam = S.cam; let lv = cam.zoom || 0; if (!v.L && cam.zoomPort != null && lv) lv = cam.zoomPort;
    const pk = P.now - cam.punchT; if (pk >= 0 && pk < cam.punchMs) lv = Math.max(lv, cam.punchLv);
    // 검수(dirrev_v2): 줌은 정수 배만 — 1단계는 기본 배율(구도만 옮김), 2단계 이상은 기본의 2배(믹셀 없음)
    const Sz = lv >= 2 ? v.B * 2 : v.B;
    let fx = v.VW / 2, fy = v.VY + v.VH / 2;
    if (lv && cam.zoomAt) { const z = cam.zoomAt; if (z.actor && S.actors[z.actor]) { const a = S.actors[z.actor]; fx = S.wx(a.x); fy = S.wy((a.y || S.stage.floor) - 16); } else if (z.x != null) { fx = S.wx(z.x); fy = S.wy(z.y); } }
    const sfx = Math.round(cam.safeFx || 0); fx += sfx;
    // 줌 = 기준점을 장면 창 가운데로(창 밖이 비지 않게 제한) / 줌 없음 = 그대로
    const ox = lv || sfx ? v.dx + v.dw / 2 - fx * Sz : v.dx, oy = lv ? v.dy + v.dh / 2 + (cam.zoomDy || 0) * v.B - fy * Sz : v.dy - v.VY * v.B;
    return { Sz, ox: Math.round(clamp(ox, v.dx + v.dw - v.VW * Sz, v.dx)), oy: Math.round(clamp(oy, v.dy + v.dh - (v.VY + v.VH) * Sz, v.dy - v.VY * Sz)), v };
  }
  function camEff() { return clamp(S.cam.x + (S.cam.safeCX || 0), 0, Math.max(0, S.stage.w - vw())); }
  // 검수 v4: 화자 안전 영역 — 대화창·말풍선의 화자가 보이는 창 가장자리 SAFE_M 칸(몸 반폭 8 + 여백 12) 안에 들어오지 않으면
  //  ① 줌 기준점(safeFx)을 먼저 옮기고 ② 필드 끝에 막혀 못 옮긴 만큼은 카메라(safeCX)를 옮김. 둘 다 부드럽게(0.2). 새 줌·팬 비트에서 0 으로.
  //  장면에서 끄기: 비트 `safe:false`(그 비트 뒤로) / `safe:true`.
  const SAFE_M = 20;
  function safeCam() {
    const cam = S.cam; if (!S.wx || S.noSafe) return;
    const b = S.bubbles.find(x => x.closeT == null); const who = (S.dlg && S.dlg.who && !S.dlg.closeT) ? S.dlg.who : b ? b.who : null;
    const a = who && S.actors[who]; if (!a || !a.show || a.stage !== S.stageId) return;
    const pr = present(), v = pr.v, left = (v.dx - pr.ox) / pr.Sz, right = left + v.dw / pr.Sz;
    const ax = S.wx(a.x), m = Math.min(SAFE_M + (S.devFrame ? 7 : 0), (right - left) / 2 - 2); // 기기 테두리가 있으면 그 두께(7칸)만큼 더
    let t = 0; if (ax - m < left) t = ax - m - left; else if (ax + m > right) t = ax + m - right;
    if (Math.abs(t) < 0.5) return;
    const step = t * 0.2;
    // 기준점으로 옮길 수 있는지: 제한(clamp) 경계에 이미 붙어 있으면 카메라로
    const lo = v.dx + v.dw - v.VW * pr.Sz, hi = v.dx; const blocked = (step < 0 && pr.ox >= hi - 0.5) || (step > 0 && pr.ox <= lo + 0.5);
    if (blocked) cam.safeCX = clamp((cam.safeCX || 0) + step, -vw(), vw()); else cam.safeFx = clamp((cam.safeFx || 0) + step, -v.VW, v.VW);
  }
  function toDev(pr, wx, wy) { return [pr.ox + S.wx(wx) * pr.Sz, pr.oy + S.wy(wy) * pr.Sz]; }

  function draw() {
    const c = P.ctx; c.imageSmoothingEnabled = false;
    c.fillStyle = COL.dark; c.fillRect(0, 0, P.Wd, P.Hd);
    const f = P.fctx; f.imageSmoothingEnabled = false; f.clearRect(0, 0, P.W, P.H);
    if (S && S.stage) drawWorld(f);
    if (S && S.tilt) { // 바닥이 저울판처럼 기울기(cut.3): 칸 단위 세로 밀기(회전 대신 — 픽셀이 늘 정사각형)
      const v0 = view(), a = Math.tan(S.tilt * Math.PI / 180), px0 = S.tiltPivot != null ? S.wx(S.tiltPivot) : v0.VW / 2;
      if (!tilC) tilC = document.createElement('canvas'); tilC.width = P.W; tilC.height = P.H; const tc = tilC.getContext('2d'); tc.clearRect(0, 0, P.W, P.H); tc.drawImage(P.field, 0, 0);
      f.fillStyle = S.stage.bgColor || '#000'; f.fillRect(0, v0.VY, P.W, v0.VH);
      for (let x = 0; x < P.W; x++) { const dy = Math.round((x - px0) * a); f.drawImage(tilC, x, 0, 1, P.H, x, dy, 1, P.H); }
    }
    if (S && S.tint && S.tint.a > 0) { const v0 = view(); f.save(); f.globalAlpha = S.tint.a; f.fillStyle = S.tint.col; f.fillRect(0, v0.VY, P.W, v0.VH); f.restore(); }
    if (S && S.mosaic > 1) { // 픽셀이 굵어지는 전환(cut.1): 칸 n 개를 한 칸으로 — 칸마다 대표 한 점(가장 가까운 점)
      const n = Math.round(S.mosaic), w2 = Math.ceil(P.W / n), h2 = Math.ceil(P.H / n);
      if (!mosC) { mosC = document.createElement('canvas'); }
      mosC.width = w2; mosC.height = h2; const mc = mosC.getContext('2d'); mc.imageSmoothingEnabled = false;
      // 검수 v4: 마지막 칸이 필드 밖(투명)을 집어 오른쪽·아래 끝에 검은 틈이 생기던 것 — 끝 줄을 늘여 붙인 패드 캔버스에서 집음
      if (!mosP) mosP = document.createElement('canvas'); mosP.width = w2 * n; mosP.height = h2 * n; const pc = mosP.getContext('2d'); pc.imageSmoothingEnabled = false;
      pc.drawImage(P.field, 0, 0); pc.drawImage(P.field, P.W - 1, 0, 1, P.H, P.W, 0, w2 * n - P.W, P.H); pc.drawImage(mosP, 0, P.H - 1, w2 * n, 1, 0, P.H, w2 * n, h2 * n - P.H);
      mc.drawImage(mosP, 0, 0, w2 * n, h2 * n, 0, 0, w2, h2); f.clearRect(0, 0, P.W, P.H); f.drawImage(mosC, 0, 0, w2, h2, 0, 0, w2 * n, h2 * n);
    }
    const pr = S && S.stage ? present() : (() => { const v = view(); return { Sz: v.B, ox: v.dx, oy: v.dy - v.VY * v.B, v }; })();
    const v = pr.v;
    c.save(); c.beginPath(); c.rect(v.dx, v.dy, v.dw, v.dh); c.clip();
    c.drawImage(P.field, 0, 0, P.W, P.H, Math.round(pr.ox), Math.round(pr.oy), P.W * pr.Sz, P.H * pr.Sz);
    if (S && S.stage) drawVig(c, pr);
    if (S && S.stage && S.scene.fxScreen) drawScreenFx(c, pr);
    c.restore();
    if (!S) return;
    // 번쩍(두둥)
    const fl = S.flash ? S.flash * (1 - clamp((P.now - S.flashT) / 260, 0, 1)) : 0;
    if (fl > 0) { c.save(); c.globalAlpha = fl; c.fillStyle = COL.paper; c.fillRect(v.dx, v.dy, v.dw, v.dh); c.restore(); }
    // 레터박스(영화 띠, 줌과 상관없이 고정)
    const lbk = EASE.io(clamp((P.now - S.lbT) / 500, 0, 1)); const lb = Math.round(lerp(S.lbFrom || 0, S.lb, lbk) * (v.L ? 1 : 0.6));
    if (lb > 0) { c.fillStyle = COL.dark; c.fillRect(v.dx, v.dy, v.dw, lb * v.B); c.fillRect(v.dx, v.dy + v.dh - lb * v.B, v.dw, lb * v.B); }
    // 전환(아이리스·와이프·페이드) — 필드 칸 단위
    if (S.trans) drawTrans(c, pr); // v4: 전환 점은 기기 테두리 아래(테두리·배지에 점이 찍히지 않게)
    if (S.devFrame) drawDevFrame(c, v);
    if (S.caption) drawCaption(c, v, lb);
    if (!v.L) drawRotateHint(c, v);
    // 혼잣말 말풍선(머리 위) · 대화창
    S.bubbles.forEach(b => drawBubble(c, pr, b));
    if (S.phone && S.phone.on) drawPhone(c, v);
    if (S.dlg && !(S.dlg.closeT != null && (S.choice || S.hold || S.mash))) drawDlg(c, v); // 닫히는 대화창이 체험 안내·보기 단추 뒤에 비치지 않게
    P.hits = [];
    if (S.choice) drawChoice(c, v, pr, lb);
    if (S.hold) drawPrompt(c, pr, S.hold, 'hold');
    if (S.mash) drawPrompt(c, pr, S.mash, 'mash');
    drawSkipHint(c); drawHold(c);
    if (D.onDraw) D.onDraw(c, S, pr);
  }

  let mosC = null, tilC = null, mosP = null;
  // 검수 v4: 가장자리 어둠(장면 vignette · cam.dark) — 보이는 장면 창을 기본 배율 B 한 칸 격자로 덮음(줌 1배·2배 모두 같은 고운 점).
  //  인물 보호: 장면 단 배우 그림 자리의 점은 VIG_PROTECT 만큼 지움(얼굴·손을 점이 갉아먹지 않게). 장면에서 끄기 cam.vigProtect = 0.
  const VIG_PROTECT = 0.85; let vigC = null;
  function drawVig(c, pr) {
    const st = S.stage, v = pr.v; const dk = Math.max(st.vignette || 0, S.cam.dark || 0); if (dk <= 0) return;
    const W = Math.round(v.dw / v.B), H = Math.round(v.dh / v.B);
    const vg = vignette(W, H, dk, S.cam.dark > (st.vignette || 0) ? (S.cam.darkR || 0.75) : 0.95);
    if (!vigC) vigC = document.createElement('canvas'); if (vigC.width !== W || vigC.height !== H) { vigC.width = W; vigC.height = H; }
    const g = vigC.getContext('2d'); g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.drawImage(vg, 0, 0);
    const prot = S.cam.vigProtect != null ? S.cam.vigProtect : VIG_PROTECT;
    if (prot > 0) {
      const z = pr.Sz / v.B; g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = prot;
      g.translate((pr.ox - v.dx) / v.B, (pr.oy - v.dy) / v.B); g.scale(z, z);
      Object.values(S.actors).forEach(a => { const q = a._vig; if (!q || !a.show || a.stage !== S.stageId || a.alpha === 0) return; blit(g, a.sheet, q.k, q.fw, q.fh, q.x, q.y, q.flip); });
      g.restore();
    }
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(vigC, 0, 0, W, H, v.dx, v.dy, W * v.B, H * v.B); c.restore();
  }
  // 검수 v4: 장면이 화면 기본 배율 B 격자에 직접 그리는 빛(scene.fxScreen(g, S, {W, H})) — 햇살 디더처럼 줌과 상관없이 고운 점이어야 하는 것
  let scrC = null;
  function drawScreenFx(c, pr) {
    const v = pr.v; const W = Math.round(v.dw / v.B), H = Math.round(v.dh / v.B);
    if (!scrC) scrC = document.createElement('canvas'); if (scrC.width !== W || scrC.height !== H) { scrC.width = W; scrC.height = H; }
    const g = scrC.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
    if (S.scene.fxScreen(g, S, { W, H }) === false) return;
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(scrC, 0, 0, W, H, v.dx, v.dy, W * v.B, H * v.B); c.restore();
  }
  // 12/01: 세로 휴대전화 — 연출 장면 위 빈 띠에 '가로로 돌리면 크게' 안내(한 번 켠 판에서 처음 8초만)
  let rotT0 = null;
  function drawRotateHint(c, v) {
    if (rotT0 == null) rotT0 = P.now; const age = P.now - rotT0; if (age > 8300) return;
    const t = P.t, u = P.u; const msg = '가로로 돌리면 장면이 더 커요'; const iw = 7 * u, ih = 11 * u;
    const w = P.measure(msg) * t + iw + 12 * u, h = 12 * t + 6 * u; if (v.dy - P.oy < h + 6 * u) return;
    const k = age < 300 ? age / 300 : age > 8000 ? (8300 - age) / 300 : 1;
    const x = v.dx + Math.round((v.dw - w) / 2), y = v.dy - h - 4 * u;
    c.save(); c.globalAlpha = Math.max(0, k); P.rr(c, x, y, w, h, 'rgba(11,10,18,0.85)', 2 * u);
    const ix = x + 4 * u, iy = y + Math.round((h - ih) / 2); const wob = Math.sin(age / 260) > 0; // 기울어지는 휴대전화 그림
    c.fillStyle = COL.cream; if (wob) { c.fillRect(ix - u, iy + 2 * u, ih, iw); c.fillStyle = COL.dark; c.fillRect(ix, iy + 3 * u, ih - 2 * u, iw - 2 * u); }
    else { c.fillRect(ix, iy, iw, ih); c.fillStyle = COL.dark; c.fillRect(ix + u, iy + u, iw - 2 * u, ih - 3 * u); }
    P.text(c, msg, ix + iw + 4 * u, y + 3 * u, t, COL.cream, false); c.restore();
  }
  function drawCaption(c, v, lb) { // 장면 표식(예: [수요일 오후 · 5학년 교실]) — 장면 창 위쪽 가운데, 나타났다 사라짐
    const cp = S.caption; if (!cp.nk) { cp.nk = 1; cp.text = nickify(cp.text); } const age = P.now - cp.t0; const life = cp.ms || 2600; if (age > life + 300) { S.caption = null; return; }
    const k = age < 250 ? age / 250 : age > life ? 1 - (age - life) / 300 : 1; const t = P.t, u = P.u;
    let ls = [cp.text]; if (P.measure(cp.text, true) * t + 14 * u > v.dw - 8 * u) { const ps = cp.text.split(' · '); if (ps.length > 1) { const m = Math.ceil(ps.length / 2); ls = [ps.slice(0, m).join(' · '), ps.slice(m).join(' · ')]; } } // 갈등 고조 검수: 세로 화면에서 긴 표식은 ' · ' 에서 두 줄로
    const w = Math.max(...ls.map(l => P.measure(l, true))) * t + 14 * u, h = 12 * t * ls.length + 8 * u; const band = (lb || 0) * v.B; // 검수 v3: 표식은 영화 띠 안 가운데(그림 위 전구·지붕과 겹치지 않게), 띠가 좁으면 띠 바로 아래
    const x = v.dx + Math.round((v.dw - w) / 2), y = v.dy + (band >= h + 2 * u ? Math.round((band - h) / 2) : band + 3 * v.B) - Math.round((1 - k) * 4 * u);
    c.save(); c.globalAlpha = Math.max(0, k); P.rr(c, x, y, w, h, 'rgba(11,10,18,0.85)', 2 * u); P.rect(c, x + 4 * u, y + h - 2 * u, w - 8 * u, u, COL.gold);
    ls.forEach((l, i) => P.text(c, l, x + 7 * u, y + 3 * u + i * 12 * t, t, COL.cream, true)); c.restore();
  }
  // 게임 기기 테두리(본 게임 '게임 = 짙은 남색 기기 테두리 + 위쪽 구석 시계 표시등'과 같은 말): k 0→1 인셋 슬라이드
  function drawDevFrame(c, v) {
    const k = EASE.out(clamp(S.devFrame || 0, 0, 1)); if (k <= 0) return; const B = v.B, t = Math.round(7 * B * k);
    c.fillStyle = COL.n2; c.fillRect(v.dx, v.dy, v.dw, t); c.fillRect(v.dx, v.dy + v.dh - t, v.dw, t); c.fillRect(v.dx, v.dy, t, v.dh); c.fillRect(v.dx + v.dw - t, v.dy, t, v.dh);
    c.fillStyle = COL.navy; c.fillRect(v.dx + t, v.dy + t, v.dw - 2 * t, B); c.fillRect(v.dx + t, v.dy + v.dh - t - B, v.dw - 2 * t, B); c.fillRect(v.dx + t, v.dy + t, B, v.dh - 2 * t); c.fillRect(v.dx + v.dw - t - B, v.dy + t, B, v.dh - 2 * t);
    if (k > 0.8) { const on = Math.floor(P.now / 600) % 2 === 0; const lx = v.dx + v.dw - t - 12 * B, ly = v.dy + Math.round(t / 2) - B;
      c.fillStyle = '#3A3150'; c.fillRect(lx - B, ly - B, 8 * B, 4 * B); c.fillStyle = on ? '#F7C77E' : '#A86B4C'; c.fillRect(lx, ly, 2 * B, 2 * B); c.fillStyle = '#4A5A8A'; c.fillRect(lx + 3 * B, ly, 3 * B, 2 * B); }
  }
  const FADE = {};
  function drawTrans(c, pr) {
    const T = S.trans; const k = clamp((P.now - T.t0) / T.ms, 0, 1); const e = EASE.io(k);
    const v = pr.v; const s = v.B; const cov = T.out ? e : 1 - e; // 덮인 정도
    if (cov <= 0) return;
    c.fillStyle = COL.dark;
    const x0 = v.dx, y0 = v.dy, Wn = v.VW, Hn = v.VH;
    if (T.type === 'iris') {
      let cx = Wn / 2, cy = Hn / 2;
      if (T.at && S.actors[T.at]) { const a = S.actors[T.at]; cx = S.wx(a.x + (T.dx || 0)); cy = S.wy((a.y || S.stage.floor) - 14) - v.VY; } else if (T.x != null) { cx = S.wx(T.x); cy = S.wy(T.y) - v.VY; }
      const R = Math.hypot(Math.max(cx, Wn - cx), Math.max(cy, Hn - cy)) * (1 - cov);
      for (let y = 0; y < Hn; y += 1) { const dy = y - cy; const half = R * R - dy * dy; if (half <= 0) { c.fillRect(x0, y0 + y * s, Wn * s, s); continue; } const hw = Math.floor(Math.sqrt(half)); const a = Math.max(0, Math.round(cx - hw)), b = Math.min(Wn, Math.round(cx + hw)); if (a > 0) c.fillRect(x0, y0 + y * s, a * s, s); if (b < Wn) c.fillRect(x0 + b * s, y0 + y * s, (Wn - b) * s, s); }
    } else if (T.type === 'wipe') { // 사선 와이프(진행 방향 → )
      const span = Wn + Hn * 0.6;
      for (let y = 0; y < Hn; y++) { const edge = Math.round(cov * span - y * 0.6); const xx = T.out ? edge : Wn - edge; if (T.out) { if (edge > 0) c.fillRect(x0, y0 + y * s, Math.min(Wn, edge) * s, s); } else { const st = Math.max(0, Math.round((1 - cov) * span - y * 0.6)); if (st < Wn) c.fillRect(x0 + st * s, y0 + y * s, (Wn - st) * s, s); } }
    } else { // 디더 페이드
      // 검수 v3: 2칸 굵은 체크 대신 1칸 베이어 16단계(장면 픽셀 1배) — 단계별 그림을 캐시해 한 번에 옮김
      const q = Math.min(16, Math.round(cov * 16)); if (q <= 0) return; const key = Wn + 'x' + Hn + ':' + q; FADE[key] = FADE[key] || (() => { const cv = document.createElement('canvas'); cv.width = Wn; cv.height = Hn; const g = cv.getContext('2d'); g.fillStyle = COL.dark; for (let y = 0; y < Hn; y++) for (let x = 0; x < Wn; x++) if (BAY[(y & 3) * 4 + (x & 3)] < q) g.fillRect(x, y, 1, 1); return cv; })();
      c.save(); c.imageSmoothingEnabled = false; c.drawImage(FADE[key], x0, y0, Wn * s, Hn * s); c.restore();
    }
  }

  // ───────── 글: 혼잣말 말풍선 / 대화창 ─────────
  function bt() { return view().B; } // 검수 v3: 말풍선 픽셀 = 장면 기본 배율(줌 2배와 정확히 1:2 — 믹셀 금지)
  function drawBubble(c, pr, b) {
    if (b.whisper) return drawWhisper(c, pr, b);
    const a = S.actors[b.who]; if (!a || a.stage !== S.stageId) return;
    if (Math.floor(b.shown || 0) < 1 && b.closeT == null) return; // 검수: 글자가 나오기 전 빈 풍선도 숨김(대화창과 같은 원칙)
    const age = P.now - b.t0; const out = b.closeT != null ? (P.now - b.closeT) / 160 : 0; if (out >= 1) return;
    const k = bt(), u = Math.max(1, Math.round(k / 2)), pad = 3 * k;
    const lines = b.lines; const tw = Math.max(...lines.map(l => P.measure(l, true))) * k;
    const lh = 13 * k; const w = tw + pad * 2 + 2 * u, h = lines.length * lh + pad * 2 - k;
    const hp = headPos(a);
    let [dx, dy] = toDev(pr, hp.x, hp.y - 4 - (b.lift || 0));
    const pop = age < 90 ? 0.6 : age < 150 ? 1.08 : 1; const sc = out > 0 ? 1 - out * 0.5 : pop;
    let x = Math.round(dx - w / 2 + (b.side || 0) * P.s), y = Math.round(dy - h - 8 * u);
    // 장면 창 안에 들게
    const v = pr.v; x = clamp(x, v.dx + 4 * u, v.dx + v.dw - w - 4 * u); y = Math.max(v.dy + 4 * u, y);
    if (sc !== 1) { const cx = x + w / 2, cy = y + h; c.save(); c.translate(cx, cy); c.scale(sc, sc); c.translate(-cx, -cy); }
    const think = b.think; const fill = think ? '#2E2847' : COL.cream, line = think ? '#8E7FB0' : COL.ink, txt = think ? COL.pink : '#3A3150';
    // 몸통(둥근 모서리 2칸) + 테두리
    P.rr(c, x - u, y - u, w + 2 * u, h + 2 * u, line, 2 * u); P.rr(c, x, y, w, h, fill, 2 * u);
    // 꼬리: 생각 = 동그라미 둘, 말 = 삼각
    const tx = clamp(Math.round(dx), x + 4 * u, x + w - 6 * u);
    if (think) { // 동그라미 꼬리 둘: 밝은 1칸 테(어두운 벽에서도 보이게)
      P.rr(c, tx - 3 * u, y + h + 2 * u, 7 * u, 6 * u, COL.pink, 2 * u); P.rect(c, tx - 2 * u, y + h + 3 * u, 5 * u, 4 * u, fill);
      P.rr(c, tx + u, y + h + 9 * u, 4 * u, 4 * u, COL.pink, u); P.rect(c, tx + 2 * u, y + h + 10 * u, 2 * u, 2 * u, fill); }
    else { for (let i = 0; i < 4; i++) { P.rect(c, tx - (3 - i) * u + u, y + h + i * u - u, (3 - i) * 2 * u, u, line); if (i < 3) P.rect(c, tx - (2 - i) * u + u, y + h + i * u - u, Math.max(0, (2 - i) * 2 * u), u, fill); } }
    // 다듬기 v1: 닫히는 풍선도 글을 품은 채 줄어듦(빈 풍선이 한두 칸 깜빡이던 것 고침) — 글도 같은 변환 안에서 그림
    const closing = out > 0; // 튀어 오를 때(90ms)도 글을 같은 변환 안에서 함께 그림 — 빈 상자가 보이는 칸 없음
    if (!closing && b.input && b.res && b.doneT != null && Math.floor(P.now / 400) % 2 === 0) { const kk = Math.max(1, Math.round(k * 0.6)); P.icon(c, 'tri', x + w - 9 * kk, y + h - 6 * kk, kk, think ? COL.pink : '#8E7FB0'); }
    // 글(타이핑, 떨림)
    let left = Math.floor(b.shown);
    lines.forEach((l, i) => {
      const arr = [...l]; const n = Math.min(arr.length, left); left -= arr.length; if (n <= 0) return;
      let xx = x + pad + u; const yy = y + pad - k + i * lh;
      for (let j = 0; j < n; j++) { const ch = arr[j]; const jx = b.shake ? Math.round(Math.sin(P.now / 40 + j * 1.7) * u * 0.8) : 0, jy = b.shake ? Math.round(Math.cos(P.now / 33 + j * 2.3) * u * 0.8) : 0; xx += P.text(c, ch, xx + jx, yy + jy, k, txt, true); }
    });
    if (sc !== 1) c.restore();
  }
  // 속삭임(say.whisper, cut.5 스토리 보강): 상자 없이 화면 위에 섞여 뜨는 흐린 자막 — 먹색 1칸 테 + 연보라 글 + 뒤로 밀리는 메아리 한 겹.
  //  자리 = 장면 창 높이 b.wy(기본 0.2) 가운데에서 화자 머리 쪽으로 35% 끌림. 숨 쉬듯 밝기가 흔들리고 1칸 안에서 떠다님. 넘김·타이핑 규칙은 생각 풍선과 같음.
  function drawWhisper(c, pr, b) {
    if (Math.floor(b.shown || 0) < 1 && b.closeT == null) return;
    const v = pr.v, k = bt(), u = Math.max(1, Math.round(k / 2)); const out = b.closeT != null ? (P.now - b.closeT) / 300 : 0; if (out >= 1) return;
    const age = P.now - b.t0; const a0 = clamp(age / 420, 0, 1) * (1 - out); const lh = 13 * k;
    const a = S.actors[b.who]; let cx = v.dx + v.dw / 2;
    if (a && a.stage === S.stageId && a.show !== false) { const hp = headPos(a); cx = lerp(cx, toDev(pr, hp.x, hp.y)[0], 0.35); }
    const y0 = v.dy + Math.round(v.dh * (b.wy != null ? b.wy : 0.2)) + Math.round(Math.sin(age / 900 + 1) * u) - Math.round(out * 3 * u);
    const dx = Math.round(Math.sin(age / 700) * u), ex = 2 * k + Math.round(Math.sin(age / 480) * k), ey = k;
    let left = Math.floor(b.shown);
    b.lines.forEach((l, i) => {
      const arr = [...l]; const n = Math.min(arr.length, left); left -= arr.length; if (n <= 0) return;
      const lw = P.measure(l, true) * k; const x = clamp(Math.round(cx - lw / 2) + dx, v.dx + 6 * u, v.dx + v.dw - lw - 6 * u), y = y0 + i * lh;
      const str = arr.slice(0, n).join('');
      c.save(); c.globalAlpha = a0 * 0.3; P.text(c, str, x + ex, y + ey, k, '#8E7FB0', true);
      c.globalAlpha = a0 * 0.9; [[-u, 0], [u, 0], [0, -u], [0, u]].forEach(o => P.text(c, str, x + o[0], y + o[1], k, '#1A1530', true));
      c.globalAlpha = a0 * (0.84 + 0.16 * Math.sin(age / 260)); P.text(c, str, x, y, k, '#E6E0FF', true); c.restore();
    });
    if (!out && b.input && b.res && b.doneT != null && Math.floor(P.now / 400) % 2 === 0) { const lw = Math.max(...b.lines.map(l => P.measure(l, true))) * k; P.icon(c, 'tri', clamp(Math.round(cx + lw / 2) + 3 * u, v.dx, v.dx + v.dw - 8 * u), y0 + b.lines.length * lh - 6 * u, Math.max(1, Math.round(k * 0.6)), '#E6E0FF'); }
  }
  function drawPhone(c, v) {
    const ph = S.phone; const k = EASE.out(clamp((P.now - ph.t0) / 260, 0, 1)); const B = v.B, t = bt(), u = Math.max(1, Math.round(t / 2));
    const need = Math.max(0, ph.title ? P.measure(ph.title, true) + 4 : 0, ...ph.msgs.map(m => Math.max(0, ...m.lines.map(l => P.measure(l, true))))) * t + 22 * u; // 검수: 말풍선 글자가 휴대폰 밖으로 잘리지 않게 폭을 맞춤
    const pw = Math.min(v.dw - 16 * B, Math.max(Math.min(Math.round(v.dw * 0.4), 92 * B), need)), phh = Math.min(v.dh - 30 * B, 96 * B);
    const x = v.L ? v.dx + v.dw - pw - 10 * B : v.dx + Math.round((v.dw - pw) / 2), y = v.dy + Math.round((v.dh - phh) / 2) + Math.round((1 - k) * 30 * B);
    P.rr(c, x - 2 * u, y - 2 * u, pw + 4 * u, phh + 4 * u, COL.ink, 4 * u); P.rr(c, x, y, pw, phh, '#2B2F4E', 4 * u);
    const sx = x + 3 * u, sy = y + 8 * u, sw = pw - 6 * u, sh = phh - 14 * u;
    P.rect(c, sx, sy, sw, sh, '#E9E4DC'); P.rect(c, sx, sy, sw, 15 * t, '#5E6E9A');
    const head = ph.title || (ph.msgs.find(m => !m.me) || {}).name || ''; P.text(c, head.replace(/\(메시지\)/, ''), sx + 4 * u, sy + 2 * u, t, COL.cream, true); // 갈등 고조: 모둠 대화방 제목(S.phone.title)
    let yy = sy + 16 * t;
    // 아래부터 보이도록: 넘치면 오래된 말풍선부터 위로 밀림
    const blocks = ph.msgs.map(m => { const full = m.d && S.dlg === m.d ? Math.floor(m.d.shown) : 1e9; let left = full; const ls = m.lines.map(l => { const arr = [...l]; const n = Math.max(0, Math.min(arr.length, left)); left -= arr.length; return arr.slice(0, n).join(''); }).filter(Boolean); return { m, ls }; });
    const lh = 13 * t; let total = blocks.reduce((a, b) => a + b.ls.length * lh + 6 * u + 4 * u, 0); if (yy + total > sy + sh - 4 * u) yy -= (yy + total) - (sy + sh - 4 * u);
    const top = sy + 15 * t + 2 * u; const shown = blocks.filter(b => b.ls.length); const last = shown[shown.length - 1];
    c.save(); c.beginPath(); c.rect(sx, sy + 15 * t, sw, sh - 15 * t); c.clip();
    blocks.forEach(b => { if (!b.ls.length) return; const h0 = b.ls.length * lh + 4 * u;
      if (yy < top && b !== last) { yy += h0 + 6 * u; return; } // 검수: 위로 밀려 이름 띠에 걸리는 오래된 말풍선은 조각으로 남기지 않고 통째로 숨김
      const w = Math.max(...b.ls.map(l => P.measure(l, true))) * t + 8 * u, h = b.ls.length * lh + 4 * u;
      const bx = b.m.me ? sx + sw - w - 4 * u : sx + 4 * u; P.rr(c, bx, yy, w, h, b.m.me ? '#F7C77E' : '#FFFFFF', 2 * u);
      b.ls.forEach((l, i) => P.text(c, l, bx + 4 * u, yy + 2 * u + i * lh - u, t, '#3A3150', true)); yy += h + 6 * u; });
    c.restore();
    const d = S.dlg; if (d && d.phone && d.shown >= d.chars.length && Math.floor(P.now / 400) % 2 === 0) { const kk = Math.max(1, Math.round(t * 0.6)); P.icon(c, 'tri', x + pw - 10 * kk, y + phh - 7 * kk, kk, COL.gold); }
  }
  function drawDlg(c, v) {
    const d = S.dlg; if (d.phone) return; if (Math.floor(d.shown) < 1 && d.closeT == null) return; // 검수: 글자가 나오기 전 빈 대화창은 숨김
    const age = P.now - d.t0; const u = P.u, t = P.t, s = P.s;
    const rows = d.lines.length;
    const textW = Math.max(...d.lines.map(l => P.measure(l, true))) * t;
    const w = Math.min(v.dw - 8 * s, Math.max(Math.round(v.dw * (v.L ? 0.62 : 0.96)), textW + (2 * P.WB + 14) * u)), h = rows * P.LINE * t + (2 * P.WB + 6) * u;
    let x = v.dx + Math.round((v.dw - w) / 2);
    let y = v.L ? v.dy + v.dh - h - 3 * s : v.dy + v.dh + 6 * s;
    const slide = EASE.out(clamp(age / 180, 0, 1)); y += Math.round((1 - slide) * 6 * s);
    const out = d.closeT != null ? clamp((P.now - d.closeT) / 140, 0, 1) : 0; if (out >= 1) return; y += Math.round(out * 6 * s);
    P.win(c, x, y, w, h);
    // 검수 v4: 화면 밖 화자(배우가 없거나 숨었거나 다른 장면 단) = 목소리 — 창 안쪽 하늘색 점선 테 + 이름표 옆 소리 물결(대사 글은 그대로)
    const offA = d.who ? S.actors[d.who] : null; const off = d.off != null ? d.off : !!(d.who && (!offA || !offA.show || offA.stage !== S.stageId));
    if (off) { const ix = x + (P.WB + 2) * u, iy = y + (P.WB + 1) * u, iw = w - 2 * (P.WB + 2) * u, ih = h - 2 * (P.WB + 1) * u;
      for (let q = 0; q < iw; q += 4 * u) { P.rect(c, ix + q, iy, 2 * u, u, COL.sky); P.rect(c, ix + q, iy + ih - u, 2 * u, u, COL.sky); }
      for (let q = 0; q < ih; q += 4 * u) { P.rect(c, ix, iy + q, u, 2 * u, COL.sky); P.rect(c, ix + iw - u, iy + q, u, 2 * u, COL.sky); } }
    // 이름 탭(창 윗변에 걸침)
    if (d.who) {
      const nm = d.name || NAMES[d.who] || d.who; const wv = off ? 9 * u : 0; const nw = P.measure(nm, true) * t + 10 * u + wv, nh = 12 * t + 4 * u;
      const nx = x + 6 * u, ny = y - nh + 3 * u;
      P.rr(c, nx, ny, nw, nh, off ? COL.sky : COL.n2, u); P.rr(c, nx + u, ny + u, nw - 2 * u, nh - 2 * u, off ? '#24304A' : '#3A3150', u);
      P.text(c, nm, nx + 5 * u, ny + 2 * u, t, NAMECOL[d.who] || COL.gold, true);
      if (off) { const ax = nx + nw - 5 * u - wv + 2 * u, ay = ny + Math.round(nh / 2); const ph = Math.floor(P.now / 260) % 3; // 소리 물결 세 겹(안쪽부터 차례로 밝아짐)
        [[0, 1], [2, 2], [4, 3]].forEach(([dx, r], i) => { const col = i === ph ? COL.cream : COL.sky; P.rect(c, ax + dx * u, ay - r * u, u, 2 * r * u, col); }); }
    }
    let left = Math.floor(d.shown); const tx = x + (P.WB + 7) * u, ty = y + (P.WB + 3) * u;
    d.lines.forEach((l, i) => { const arr = [...l]; const n = Math.min(arr.length, left); left -= arr.length; if (n <= 0) return;
      let xx = tx; for (let j = 0; j < n; j++) { const jx = d.shake ? Math.round(Math.sin(P.now / 40 + j * 1.7) * u) : 0; xx += P.text(c, arr[j], xx + jx, ty + i * P.LINE * t, t, d.think ? COL.pink : d.who ? COL.cream : COL.sky, true); } });  // 이름 없는 해설 = 옅은 하늘색(본 게임 규칙)
    if (d.input && d.shown >= d.chars.length && Math.floor(P.now / 400) % 2 === 0) { const k = Math.max(1, Math.round(t * 0.75)); P.icon(c, 'tri', x + w - (P.WB + 6) * u - 7 * k, y + h - (P.WB + 3) * u - 4 * k, k, COL.gold); }
  }
  // 12/22: 장면 건너뛰는 법을 알려 주는 안내(길게 누르기를 아무 데서도 알려 주지 않던 것). 장면이 열리고 5초 동안만
  let skipHintScene = null, skipHintT = 0;
  function drawSkipHint(c) {
    if (!S || S.skip || S.holdT != null && P.now - S.holdT > 105) return;
    if (skipHintScene !== S || S.caption) { skipHintScene = S; skipHintT = P.now; if (S.caption) return; } // 장면 표식([화요일 저녁 · …])이 떠 있는 동안은 기다렸다가 그 뒤에(겹치지 않게)
    const age = P.now - skipHintT; if (age > 5300) return; const a = age < 300 ? age / 300 : age > 5000 ? (5300 - age) / 300 : 1;
    const t = Math.max(1, bt() - 1), u = Math.max(1, Math.round(t / 2)); const label = '꾹 누르면 건너뛰어요';
    const w = P.measure(label) * t + 10 * u, h = 12 * t + 6 * u; const V = view(); const x = V.dx + V.dw - w - 4 * P.s, y = V.dy + 3 * P.s;
    c.save(); c.globalAlpha = Math.max(0, a) * 0.9; P.rr(c, x, y, w, h, 'rgba(11,10,18,0.82)', 2 * u); P.text(c, label, x + 5 * u, y + 3 * u, t, COL.cream); c.restore();
  }
  function drawHold(c) {
    if (S.holdT == null || S.skip) return; const k = clamp((P.now - S.holdT) / 700, 0, 1); if (k < 0.15) return;
    const t = bt(), u = Math.max(1, Math.round(t / 2)); const label = '건너뛰는 중'; const bw = 30 * u;
    const w = P.measure(label) * t + bw + 14 * u, h = 12 * t + 6 * u;
    const V = view(); const x = V.dx + V.dw - w - 4 * P.s, y = V.dy + 3 * P.s;
    P.rr(c, x, y, w, h, 'rgba(11,10,18,0.82)', 2 * u); P.text(c, label, x + 5 * u, y + 3 * u, t, COL.cream);
    const bx = x + w - bw - 5 * u, by = y + Math.round(h / 2) - 2 * u; P.rect(c, bx, by, bw, 4 * u, '#3A3150'); P.rect(c, bx, by, Math.round(bw * k), 4 * u, COL.gold);
  }

  // ───────── 입력 ─────────
  function onTap() {
    if (!S || S.skip || S.inputMode || (S.lastModeEnd && P.now - S.lastModeEnd < 350)) return;
    // 1) 타이핑 중이면 그 줄 완성 2) 입력 대기면 넘김 3) 혼잣말은 바로 닫기
    if (S.dlg && S.dlg.shown < S.dlg.chars.length) { S.dlg.shown = S.dlg.chars.length; return; }
    const tb = S.bubbles.find(b => b.shown < b.chars.length); if (tb) { tb.shown = tb.chars.length; return; }
    if (S.dlg && S.dlg.res) { const r = S.dlg.res; S.dlg.res = null; r(); return; }
    const ob = S.bubbles.find(b => b.res && b.doneT != null); if (ob) { const r = ob.res; ob.res = null; r(); }
  }
  let saved = null, keyDown = false;
  function hookInput() {
    saved = { scene: P.scene, update: P.update, draw: P.draw, onTap: P.onTap, onKey: P.onKey, drawKit: P.drawKit, dlg: P.dlg, menu: P.menu };
    P.dlg = null; P.menu = null;
    P.update = update; P.draw = draw; P.onTap = onTap;
    P.onKey = k => {
      if (S && S.choice) { const ch = S.choice; if (/Arrow(Left|Up)|ShiftTab/.test(k)) { ch.sel = (ch.sel + ch.items.length - 1) % ch.items.length; ch.armed = -1; ch.keyMoved = true; SND.sfx('cursor'); } else if (/Arrow(Right|Down)|Tab/.test(k)) { ch.sel = (ch.sel + 1) % ch.items.length; ch.armed = -1; ch.keyMoved = true; SND.sfx('cursor'); } else if (k === 'Enter') pickChoice(ch.sel); return; } // ←→(A/D)·↑↓ 이동(끝에서 돎), Enter 정하기 — 15절
      if (k === 'Enter') onTap(); else if (k === 'Escape' && !(S && S.inputMode)) doSkip();
    };
    window.addEventListener('pointerdown', pDown, true); window.addEventListener('pointerup', pUp, true); window.addEventListener('pointercancel', pUp, true);
    window.addEventListener('keydown', kDown, true); window.addEventListener('keyup', kUp, true);
  }
  function unhookInput() {
    window.removeEventListener('pointerdown', pDown, true); window.removeEventListener('pointerup', pUp, true); window.removeEventListener('pointercancel', pUp, true);
    window.removeEventListener('keydown', kDown, true); window.removeEventListener('keyup', kUp, true);
    if (saved) { P.scene = saved.scene; P.update = saved.update; P.draw = saved.draw; P.onTap = saved.onTap; P.onKey = saved.onKey; P.dlg = saved.dlg; P.menu = saved.menu; }
    saved = null;
  }
  let ptrDown = false;
  function pDown() { if (!S) return; SND.unlock(); ptrDown = true; S.pressed = true; if (S.mash) mashHit(); if (!S.inputMode) S.holdT = P.now; }
  function pUp() { if (!S) return; ptrDown = false; S.pressed = keyDown; S.holdT = null; }
  const isAct = e => e.key === ' ' || e.key === 'Enter' || e.key === 'z' || e.key === 'Z';
  function kDown(e) { if (!isAct(e) || keyDown) return; keyDown = true; if (!S) return; S.pressed = true; if (S.mash) mashHit(); if (!S.inputMode) S.holdT = P.now; }
  function kUp(e) { if (!isAct(e)) return; keyDown = false; if (S) { S.pressed = ptrDown; S.holdT = null; } }

  // ───────── 건너뛰기: 모든 기다림을 바로 풀고 끝 상태로 ─────────
  function doSkip() {
    if (!S || S.skip) return; S.skip = true; S.holdT = null;
    SND.sfx('whoosh');
    flushWaiters();
  }
  function flushWaiters() { const ws = S.waiters; S.waiters = []; ws.forEach(w => w()); }
  function waitMs(ms) {
    if (S.skip || ms <= 0) return Promise.resolve();
    return new Promise(res => { const t0 = P.now; let done = false; const fin = () => { if (!done) { done = true; res(); } }; S.waiters.push(fin); P.tasks.push(() => { if (done) return false; if (P.now - t0 >= ms) { fin(); return false; } return true; }); });
  }
  function waitUntil(fn) {
    if (S.skip || fn()) return Promise.resolve();
    return new Promise(res => { let done = false; const fin = () => { if (!done) { done = true; res(); } }; S.waiters.push(fin); P.tasks.push(() => { if (done) return false; if (fn()) { fin(); return false; } return true; }); });
  }

  // ───────── 비트 실행 ─────────
  function actorOf(id) { return S.actors[id]; }
  function lineSplit(text, maxChars) { // 짧은 줄 단위(어절)로 감싸기
    const max = maxChars * 12; const out = P.wrap ? P.wrap(text, max) : [text]; return out.length ? out : [''];
  }
  // 검수(dirrev_v2): 해설·속마음 글의 '주인공' 호칭은 별명으로(조사 이/가·은/는·을/를·과/와 맞춤). 별명이 없으면 그대로.
  function nickify(t) {
    const nick = window.MDG_HERO_NAME || (S && S.ctx && S.ctx.nick); if (!nick || !t) return t; // 본편 연결 훅(v5.3): 주인공 이름 상수(flow.js G.HERO_NAME = '지우')
    const last = nick.charCodeAt(nick.length - 1); const bat = last >= 0xAC00 && last <= 0xD7A3 && (last - 0xAC00) % 28 !== 0;
    const J = { '이': bat ? '이' : '가', '가': bat ? '이' : '가', '은': bat ? '은' : '는', '는': bat ? '은' : '는', '을': bat ? '을' : '를', '를': bat ? '을' : '를', '과': bat ? '과' : '와', '와': bat ? '과' : '와' };
    const J2 = { '이야': bat ? '이야' : '야', '이에요': bat ? '이에요' : '예요', '아': bat ? '아' : '야' };
    const esc = nick.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // 본편 연결 훅(v5.3): 장면이 이름 뒤에 붙인 조사(이름+'이야' 등)도 받침에 맞춤
    t = t.replace(new RegExp(esc + '(이에요|이야|이|은|을|과|아)(?=[\\s.,!?…"”\')]|$)', 'g'), (m, j) => nick + (J2[j] || J[j]));
    return t.replace(/주인공(이|가|은|는|을|를|과|와)?/g, (m, j) => nick + (j ? J[j] : ''));
  }
  D.nickify = nickify;
  function sayBeat(o) {
    if (S.skip) return Promise.resolve();
    const text = nickify(typeof o === 'string' ? o : o.text); const who = o.who || 'hero';
    if (!o.who && D.QUIET && D.QUIET.has(typeof o === 'string' ? o : o.text)) { a11y(text); return waitMs(700 + text.length * 30); } // 그림으로 이미 보이는 해설은 글 없이(scenes/zz_quiet.js)
    if ((o.think || o.mono) && S.ctx && S.ctx.seenThink) { if (S.ctx.seenThink.has(text)) return Promise.resolve(); S.ctx.seenThink.add(text); } // 본편 연결 훅(v5.3): 이어 재생한 장면끼리 같은 속마음이 두 번 뜨지 않게(어른판 a_commute → shop_enter)
    const chars = [...text.replace(/\n/g, '')]; if (P.logLine && !(o.auto && !o.think && !o.mono)) P.logLine(o.name || NAMES[who] || '', text, o.think || o.mono); // 지난 대사(book.js)
    if (o.mono || o.think || o.whisper) {
      // 머리 위 말풍선: 한 줄 14자 안팎(속삭임은 화면 자막이라 더 넓게)
      const lines = o.whisper ? lineSplit(text, P.layout === 'L' ? 20 : 13) : lineSplit(text, P.layout === 'L' ? 11 : 9);
      S.bubbles.forEach(b => { if (b.who === who && b.closeT == null) b.closeT = P.now; });
      const b = { who, lines, chars: [...lines.join('')], shown: 0, t0: P.now, cps: o.cps || 16, think: !!o.think, shake: !!o.shake, side: o.side || 0, lift: o.lift || 0, whisper: !!o.whisper, wy: o.wy };
      S.bubbles.push(b);
      a11y(text);
      const hold = o.ms != null ? o.ms : 700 + b.chars.length * 45;
      const p = new Promise(res => { b.res = res; S.waiters.push(res); });
      b.input = !o.auto; // 대사 줄은 플레이어가 넘김(자동 진행 금지). auto:true 는 대사가 아닌 효과 글자만
      const auto = b.input ? null : waitUntil(() => b.doneT != null && P.now - b.doneT >= hold);
      return Promise.race([p, auto || p]).then(() => { b.res = null; if (!o.keep) { b.closeT = P.now; setTimeout(() => { S && (S.bubbles = S.bubbles.filter(x => x !== b)); }, 300); } });
    }
    if (o.phone) { // 휴대폰 메시지(어른판 윤 팀장 메신저): 화면 속 휴대폰 UI 에 말풍선으로 — 플레이어가 넘김
      S.phone = S.phone || { on: true, t0: P.now, msgs: [] }; S.phone.on = true;
      const msg = { name: o.name || '', me: !!o.me, lines: lineSplit(text, 9) };
      const d = { phone: true, msg, who: null, lines: msg.lines, chars: [...msg.lines.join('')], shown: 0, t0: P.now, cps: o.cps || 22, input: true };
      msg.d = d; S.phone.msgs.push(msg); S.dlg = d; a11y((o.name || '') + ' ' + text); SND.sfx('blip', { f: o.me ? 900 : 500 });
      const p = new Promise(res => { d.res = res; S.waiters.push(res); });
      return p.then(() => { d.res = null; if (S && S.dlg === d) S.dlg = null; });
    }
    const lines = lineSplit(text, P.layout === 'L' ? 22 : 14);
    S.dlg = { who: o.who || null, name: o.name, lines, chars: [...lines.join('')], shown: 0, t0: P.now, cps: o.cps || 18, input: !o.auto, shake: !!o.shake, think: !!o.think, off: o.off };  // off: 화면 밖 목소리 표시 강제(true/false), 없으면 배우 유무로
    a11y((o.name || NAMES[who] || '') + ' ' + text);
    const d = S.dlg; const talker = actorOf(who); const prevAnim = talker && talker.anim;
    if (talker && o.talk) setAnim(talker, o.talk);
    const p = new Promise(res => { d.res = res; S.waiters.push(res); });
    const auto = d.input ? null : waitUntil(() => d.shown >= d.chars.length && P.now - d.doneT >= (o.ms || 1200));
    return Promise.race([p, auto || p]).then(() => { d.res = null; if (talker && o.talk && talker.anim === o.talk) setAnim(talker, o.after || prevAnim); if (!o.keep) { d.closeT = P.now; setTimeout(() => { if (S && S.dlg === d) S.dlg = null; }, 160); } });
  }
  function a11y(txt) { if (P.a11ySay) P.a11ySay(txt); }

  // 본편 연결 훅(v5.3, engine_notes 13절): 동작 줄이기(P.reduced)면 흔들림·두둥 줌·번쩍·입자·돌풍을 빼고 본다(장면 파일은 그대로)
  function calmBeat(b) {
    const o = Object.assign({}, b); delete o.flash; delete o.burst; delete o.gust;
    if (o.cam) { o.cam = Object.assign({}, o.cam); delete o.cam.shake; delete o.cam.punch; }
    if (o.say && typeof o.say === 'object' && o.say.shake) o.say = Object.assign({}, o.say, { shake: false });
    return o;
  }
  async function runBeat(b) {
    if (S.done) return;
    const blocks = [];
    if (typeof b === 'function') { await b(S, D); return; }
    if (P.reduced && !b.branch) b = calmBeat(b);
    if (b.branch) { // 갈래: {branch:'shop', cases:{go:[...], no:[...]}} — 고른 값의 비트들을 돌고 다음 비트로 합류
      const v = S.vars[b.branch]; const list = (b.cases || {})[v] || (b.cases || {}).default || [];
      for (const x of list) { await runBeat(x); if (S.done) return; }
      return;
    }
    if (b.if) { const ok = Object.keys(b.if).every(k => S.vars[k] === b.if[k]); if (!ok) return; }
    if (b.mark) S.mark = b.mark;
    if (b.safe != null) S.noSafe = !b.safe;
    if (b.stage) setStage(b.stage);
    if (b.letterbox != null) { S.lbFrom = S.lb; S.lb = b.letterbox === true ? 18 : b.letterbox === false ? 0 : b.letterbox; S.lbT = P.now; }
    if (b.music) SND.music(b.music);
    if (b.ambient !== undefined) SND.ambient(b.ambient);
    if (b.pad !== undefined) SND.pad(b.pad);
    if (b.muffle) SND.muffle(b.muffle);
    if (b.sfx) [].concat(b.sfx).forEach(n => SND.sfx(n));
    // 배우 먼저(카메라가 새 자리를 기준으로 잡게)
    Object.keys(S.actors).forEach(id => { if (typeof b[id] === 'string') setAnim(S.actors[id], b[id], { restart: true }); });
    [].concat(b.actor || []).forEach(o => blocks.push(actorBeat(o)));
    if (b.cam) blocks.push(camBeat(b.cam));
    [].concat(b.emote || []).forEach(o => { S.emotes = S.emotes.filter(e => e.who !== (o.who || 'hero') || EMO_NOBUB[e.icon] !== EMO_NOBUB[o.icon]); S.emotes.push({ who: o.who || 'hero', icon: o.icon, t0: P.now, ms: o.ms || 1600, side: o.side, dy: o.dy }); if (!EMO_NOBUB[o.icon]) SND.sfx(['tangle', 'question', 'exclaim', 'sparkle'].indexOf(o.icon) >= 0 ? o.icon : 'pop'); if (o.icon === 'sigh') SND.sfx('sigh'); });
    [].concat(b.prop || []).forEach(o => propBeat(o));
    if (b.light) [].concat(b.light).forEach(o => { const L = (S.stage.lights || [])[o.i]; if (!L) return; if (o.on != null) L.on = o.on; if (o.flicker) L.flicker = P.now + o.flicker; if (o.a != null) L.a = o.a; });
    if (b.beam) [].concat(b.beam).forEach(o => { const B2 = (S.stage.beams || [])[o.i]; if (B2 && o.a != null) B2.a = o.a; });
    if (b.gust) { S.gust = b.gust; (S.stage.bulbs || []).forEach(x => { x.amp = 4 * b.gust + 1.2; }); }
    if (b.burst) [].concat(b.burst).forEach(o => burst(o.kind, o.x, o.y, o.n));
    if (b.flash) { S.flash = b.flash; S.flashT = P.now; }
    if (b.caption) S.caption = typeof b.caption === 'string' ? { text: b.caption, t0: P.now } : Object.assign({ t0: P.now }, b.caption);
    if (b.tilt != null) { const o = typeof b.tilt === 'number' ? { to: b.tilt } : b.tilt; const from = S.tilt || 0; if (o.pivot != null) S.tiltPivot = o.pivot; if (o.ms && !S.skip) blocks.push(P.tween(o.ms, k => { if (S) S.tilt = lerp(from, o.to, EASE.sine(k)); })); else S.tilt = o.to; }
    if (b.tint) { const o = b.tint; const from = S.tint ? S.tint.a : 0; S.tint = { col: o.col || '#2F4A5C', a: from }; if (o.ms && !S.skip) blocks.push(P.tween(o.ms, k => { if (S) S.tint.a = lerp(from, o.a, k); })); else S.tint.a = o.a; }
    if (b.phone != null && typeof b.phone !== 'object') { if (b.phone) S.phone = { on: true, t0: P.now, msgs: [] }; else if (S.phone) S.phone.on = false; }
    if (b.mosaic != null) { const o = typeof b.mosaic === 'number' ? { to: b.mosaic } : b.mosaic; const from = S.mosaic || 1; if (o.ms && !S.skip) blocks.push(P.tween(o.ms, k => { if (S) S.mosaic = Math.round(lerp(from, o.to, k)); })); else S.mosaic = o.to; }
    if (b.devFrame != null) { const o = typeof b.devFrame === 'number' ? { to: b.devFrame } : b.devFrame; const from = S.devFrame || 0; if (o.ms && !S.skip) blocks.push(P.tween(o.ms, k => { if (S) S.devFrame = lerp(from, o.to, k); })); else S.devFrame = o.to; }
    if (b.emoteOff) S.emotes = S.emotes.filter(e => e.who !== b.emoteOff);
    if (b.leaves != null) S.stage.leaves = b.leaves;
    if (b.trans) blocks.push(transBeat(b.trans));
    if (b.say) blocks.push(sayBeat(b.say));
    if (b.choice) blocks.push(choiceBeat(b.choice));
    if (b.hold) blocks.push(holdBeat(b.hold));
    if (b.mash) blocks.push(mashBeat(b.mash));
    if (b.set) Object.assign(S.vars, b.set);
    if (b.call) blocks.push(Promise.resolve(b.call(S, D.api)));
    if (b.wait) blocks.push(waitMs(b.wait));
    if (b.until) blocks.push(waitUntil(() => b.until(S)));
    if (!b.par) await Promise.all(blocks);
  }
  function camBeat(o) {
    const cam = S.cam; const ps = [];
    if (o.x != null || o.pan || o.zoom != null) { cam.x = o.x != null ? o.x : camEff(); cam.safeCX = 0; if (o.x != null) cam.follow = null; } // v4: 새 카메라 비트 = 화자 보정을 카메라에 굳히고 0 으로
    if (o.zoom != null) cam.safeFx = 0;
    if (o.follow !== undefined) { cam.follow = o.follow; if (o.lead != null) cam.lead = o.lead; if (o.k) cam.followK = o.k; }
    if (o.pan) {
      cam.follow = null; const p = o.pan; let to = p.to; if (p.actor) { const a = S.actors[p.actor]; to = a.x - vw() / 2 + (p.off || 0); }
      to = clamp(to, 0, Math.max(0, S.stage.w - vw())); const from = cam.x, ms = S.skip ? 1 : (p.ms || 1200), ez = EASE[p.ease || 'io'];
      ps.push(P.tween(ms, k => { if (!S) return; cam.x = lerp(from, to, ez(k)); }));
      if (p.nowait) ps.pop();
    }
    if (o.shake) { cam.shake = o.shake.amp || o.shake; cam.shakeDecay = (o.shake.amp || o.shake) / ((o.shake.ms || 300) / 16.7); }
    if (o.punch) { cam.punchT = P.now; cam.punchMs = o.punch.ms || 320; cam.punchLv = o.punch.lv || 1; cam.zoomAt = o.punch.at ? (typeof o.punch.at === 'string' ? { actor: o.punch.at } : o.punch.at) : cam.zoomAt; }
    if (o.zoom != null) {
      const z = typeof o.zoom === 'number' ? { lv: o.zoom } : o.zoom; cam.zoom = z.lv; cam.zoomPort = z.port != null ? z.port : null; if (z.at) cam.zoomAt = typeof z.at === 'string' ? { actor: z.at } : z.at; // 다듬기 v1: port = 세로 화면에서 쓸 줌 단계(2인 구도가 좁은 세로에서 잘리면 1)
      // 줌 기준점이 장면 창 밖(카메라 밖)이면 그리지 못하므로 카메라를 기준점 쪽으로 옮김(좁은 세로 화면)
      if (z.lv && cam.zoomAt) { const wx = cam.zoomAt.actor ? (S.actors[cam.zoomAt.actor] || {}).x : cam.zoomAt.x; if (wx != null && !cam.follow) cam.x = clamp(wx - vw() / 2, 0, Math.max(0, S.stage.w - vw())); }
    }
    if (o.dark != null) { const from = cam.dark || 0, to = o.dark; cam.darkR = o.darkR || 0.55; ps.push(P.tween(S.skip ? 1 : (o.darkMs || 400), k => { if (S) cam.dark = lerp(from, to, k); })); ps.pop(); }
    return Promise.all(ps);
  }
  function actorBeat(o) {
    const a = S.actors[o.id || 'hero']; if (!a) return Promise.resolve();
    if (o.stage) a.stage = o.stage;
    if (o.sheet) { a.sheet = o.sheet; a.animT = P.now; }
    if (o.x != null) { a.x = o.x; a.walk = null; }
    if (o.y !== undefined) a.y = o.y;
    if (o.face) a.dir = o.face;
    if (o.show != null) a.show = o.show;
    if (o.z != null) a.z = o.z;
    if (o.alpha != null) a.alpha = o.alpha;
    if (o.anim) setAnim(a, o.anim, { restart: true });
    if (o.walk) {
      const w = o.walk; if (S.skip) { a.x = w.to; setAnim(a, w.then || 'idle'); return Promise.resolve(); }
      setAnim(a, w.anim || 'walk', { restart: a.anim !== (w.anim || 'walk') }); a.v = a.v || 0;
      if (animOf(a, w.anim || 'walk').stride && !(a.walk && a.walk.n)) a.wf = 0; // 접지 칸에서 출발
      const p = new Promise(res => { a.walk = { to: w.to, speed: w.speed || 0.6, then: w.then, keepDir: w.keepDir, res, t: 0, n: 0 }; S.waiters.push(() => { if (a.walk) { a.x = a.walk.to; a.walk = null; setAnim(a, w.then || 'idle'); } res(); }); });
      return w.nowait ? Promise.resolve() : p;
    }
    if (o.play) { // 한 번 재생(끝까지 기다림), times 번 반복
      const times = o.times || 1; setAnim(a, o.play, { restart: true }); const an = animOf(a, o.play);
      const ms = an.loop ? times * an.n * 1000 / an.fps : an.n * 1000 / an.fps;
      return waitMs(ms + (o.hold || 0)).then(() => { if (o.then) setAnim(a, o.then); });
    }
    return Promise.resolve();
  }
  function propBeat(o) {
    const p = S.props[o.id]; if (!p) return;
    if (o.show != null) p.show = o.show;
    if (o.frame != null) { p.frame = o.frame; p.anim = null; }
    if (o.play) { p.anim = o.play; p.animT = P.now; if (o.fps) p.fps = o.fps; if (o.ms) p.ringMs = o.ms; p.range = o.range || (o.play === 'loop' ? p.range : null); }
    if (o.x != null) p.x = o.x; if (o.y != null) p.y = o.y; if (o.z != null) p.z = o.z;
  }
  function transBeat(o) {
    S.trans = Object.assign({ type: 'iris', ms: 700 }, o, { t0: P.now });
    if (o.sfx !== false && o.out) SND.sfx('whoosh');
    return waitMs(S.trans.ms).then(() => { if (!o.out) S.trans = null; else S.trans.t0 = P.now - S.trans.ms; });
  }

  // ───────── 체험: 선택지 · 길게 누르기 · 연타 ─────────
  function choiceBeat(o) {
    const ch = { id: o.id, prompt: o.prompt || '', pos: o.pos, who: o.who, items: o.items.map(it => typeof it === 'string' ? { label: it, value: it } : it), sel: o.sel || 0, t0: P.now, armed: -1, dir: true }; // armed: 터치·마우스로 한 번 누른 칸(두 번째에 정함, 15절)
    if (S.skip) { S.vars[ch.id] = S.vars[ch.id] || (o.skipValue || ch.items[0].value); return Promise.resolve(); }
    return new Promise(res => {
      ch.res = res; S.choice = ch; S.inputMode = 'choice'; a11y((ch.prompt ? ch.prompt + ' ' : '') + ch.items.map(i => i.label).join(', '));
      if (P.a11yButtons) P.a11yButtons(ch.items.map((it, i) => ({ label: it.label, fn: () => pickChoice(i) })));
      S.waiters.push(() => { if (S.choice === ch) pickChoice(ch.sel, true); });
    });
  }
  function pickChoice(i, silent) {
    const ch = S && S.choice; if (!ch || (!silent && P.now - ch.t0 < 250)) return;
    ch.sel = i; S.vars[ch.id] = ch.items[i].value; S.choice = null; S.inputMode = null; S.lastModeEnd = P.now; if (!silent) SND.sfx('confirm');
    if (P.a11yButtons) P.a11yButtons([]);
    if (D.onChoice) D.onChoice(ch.id, ch.items[i].value);
    ch.res(ch.items[i].value);
  }
  function holdBeat(o) {
    if (S.skip) { if (o.onProgress) o.onProgress(1, S, D.api); return Promise.resolve(); }
    return new Promise(res => { S.hold = Object.assign({ k: 0, ms: 1200, t0: P.now, auto: !!D.autoInput }, o, { res }); S.inputMode = 'hold'; S.holdT = null; a11y(o.label || '길게 누르기'); S.waiters.push(() => { if (S.hold) { if (S.hold.onProgress) S.hold.onProgress(1, S, D.api); S.hold = null; S.inputMode = null; S.lastModeEnd = P.now; } res(); }); });
  }
  function mashBeat(o) {
    if (S.skip) return Promise.resolve();
    return new Promise(res => { S.mash = Object.assign({ i: 0, n: 5, t0: P.now, auto: !!D.autoInput, lastAuto: P.now }, o, { res }); S.inputMode = 'mash'; S.holdT = null; a11y(o.label || '여러 번 누르기'); S.waiters.push(() => { if (S.mash) { S.mash = null; S.inputMode = null; S.lastModeEnd = P.now; } res(); }); });
  }
  function mashHit() {
    const m = S && S.mash; if (!m) return; m.i++; m.hitT = P.now; if (m.onHit) m.onHit(m.i, S, D.api);
    if (m.i >= m.n) { const r = m.res; S.mash = null; S.inputMode = null; S.lastModeEnd = P.now; setTimeout(r, 120); }
  }
  // 마무리(컷신 v2): 선택 질문 글이 인물 몸에 겹치지 않게 — 인물(머리~발)·감정 아이콘의 기기 사각형
  function actorBoxes(pr) {
    const out = [];
    Object.values(S.actors).forEach(a => { if (!a.show || a.stage !== S.stageId) return; const sh = sheetOf(a); const fy = a.y != null ? a.y : S.stage.floor; const hp = headPos(a); const hw = Math.max(6, Math.round(sh.fw * 0.22));
      const p0 = toDev(pr, a.x - hw, hp.y - 1), p1 = toDev(pr, a.x + hw, fy); out.push({ a, x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1] }); });
    S.emotes.forEach(e => { const a = S.actors[e.who]; if (!a || a.stage !== S.stageId) return; const h = headPos(a); const p0 = toDev(pr, h.x - 13, h.y - 19), p1 = toDev(pr, h.x + 13, h.y); out.push({ x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1] }); });
    return out;
  }
  const hitsBox = (bx, x, y, w, h) => bx.some(b => x < b.x1 && x + w > b.x0 && y < b.y1 && y + h > b.y0);
  function drawChoice(c, v, pr, lb) {
    const ch = S.choice, u = P.u, t = P.t, s = P.s, L = v.L; const age = P.now - ch.t0;
    const n = ch.items.length;
    const bw = L ? Math.min(Math.round((v.dw - 16 * s - (ch.items.length - 1) * 6 * s) / ch.items.length), Math.max(Math.round(v.dw * 0.3), Math.max(...ch.items.map(it => P.measure(it.label, true) * t)) + (2 * P.WB + 18) * u)) : v.dw - 16 * s;
    // 보기 글이 단추보다 길면 두 줄로 접음(셋·넷일 때 글자가 옆 단추로 넘치던 것)
    const inW = bw - (2 * P.WB + 6) * u, lines = ch.items.map(it => P.measure(it.label, true) * t <= inW ? [it.label] : P.wrap(it.label, Math.floor(inW / t), true)); const rows = Math.max(...lines.map(l => l.length)), lh = P.LINE * t;
    const bh = 12 * t + (rows - 1) * lh + (2 * P.WB + 6) * u;
    const gap = 6 * s; const totW = L ? n * bw + (n - 1) * gap : bw; const totH = L ? bh : n * bh + (n - 1) * 3 * s;
    const x0 = v.dx + Math.round((v.dw - totW) / 2);
    const pw = ch.prompt ? P.measure(ch.prompt, true) * t + 12 * u : 0, ph = ch.prompt ? 12 * t + 6 * u : 0;
    const slide = Math.round((1 - EASE.out(clamp(age / 220, 0, 1))) * 8 * s);
    // 세로: 질문을 장면 창 바로 아래(장면 밖)에 두고 단추는 그 아래 — 예전엔 질문이 장면 아래쪽(발·다리)에 걸쳤음
    const y0 = (L ? v.dy + v.dh - bh - 4 * s : v.dy + v.dh + (ch.prompt ? ph + 6 * s : 10 * s)) + slide;
    if (ch.prompt) {
      let px = v.dx + Math.round((v.dw - pw) / 2), py = L ? y0 - ph - 3 * s : v.dy + v.dh + 3 * s + slide;
      if (L && pr) { // 가로: pos 'auto'(기본) = 단추 위 자리가 인물에 겹치면 장면 창 위(영화 띠 안 · 좁으면 띠 바로 아래) → 거기도 겹치면 말하는 인물 머리 위 / 'top' · 'bottom' · 'head'
        const band = (lb || 0) * v.B, topY = v.dy + (band >= ph + 2 * u ? Math.round((band - ph) / 2) : band + 3 * v.B) - slide;
        const bx = actorBoxes(pr), pos = ch.pos || 'auto';
        const headY = () => { const a = S.actors[ch.who || 'hero']; const b = a && bx.find(q => q.a === a); if (!b) return null; px = clamp(Math.round((b.x0 + b.x1) / 2 - pw / 2), v.dx + 4 * u, v.dx + v.dw - pw - 4 * u); return Math.max(v.dy + band + 2 * u, b.y0 - ph - 22 * pr.Sz); };
        if (pos === 'top') py = topY;
        else if (pos === 'head') { const hy = headY(); if (hy != null) py = hy; }
        else if (pos === 'auto' && hitsBox(bx, px, py, pw, ph)) { if (!hitsBox(bx, px, topY, pw, ph)) py = topY; else { const hy = headY(); if (hy != null) py = hy; } }
      }
      P.rr(c, px, py, pw, ph, 'rgba(11,10,18,0.85)', 2 * u); P.text(c, ch.prompt, px + 6 * u, py + 3 * u, t, COL.gold, true);
    }
    let tagAt = null;
    ch.items.forEach((it, i) => {
      const x = L ? x0 + i * (bw + gap) : x0, y = L ? y0 : y0 + i * (bh + 3 * s); const on = i === ch.sel;
      P.win(c, x, y, bw, bh, on ? 'cream' : 'dim');
      const ls = lines[i], ty = y + P.WB * u + 3 * u + Math.round((rows - ls.length) * lh / 2), tw = Math.max(...ls.map(l => P.measure(l, true))) * t; ls.forEach((l, j) => P.text(c, l, x + Math.round((bw - P.measure(l, true) * t) / 2), ty + j * lh, t, on ? '#3A3150' : COL.sky, true)); // 검수 v4: 고르지 않은 보기도 굵은 픽셀 글꼴(얇은 글꼴이 섞여 보이던 것)
      if (on && bw - tw >= (2 * P.WB + 24) * u && Math.floor(P.now / 350) % 2 === 0) { const k = Math.max(1, Math.round(t * 0.7)); P.icon(c, 'right', x + (P.WB + 2) * u, y + Math.round(bh / 2) - 3 * k, k, '#A86B4C'); }
      P.hit(x, y, bw, bh, () => { if (S.choice !== ch) return; P.tap2(ch, i, j => { ch.sel = j; ch.keyMoved = false; SND.sfx('cursor'); }, j => pickChoice(j)); }, 'ch' + i); // 한 번 = 고르기, 같은 칸 한 번 더 = 정하기(15절)
      if (on) tagAt = [x, y];
    });
    if (tagAt && P.tagAgain) P.tagAgain(c, P.againText(ch), tagAt[0], L ? tagAt[1] : y0, bw, L ? bh : totH, null, 'below'); // 꼬리표는 칸을 다 그린 뒤, 단추 줄 바로 아래(글자를 덮지 않게)
  }
  function drawPrompt(c, pr, o, kind) { // 체험 안내: 본 게임 창틀 + 굵은 글 + 진행 막대(길게) / 칸(연타) + 대상 위 튀는 화살표
    const t = P.t, u = P.u, v = pr.v; const label = o.label || (kind === 'hold' ? '길게 누르기' : '여러 번 누르기');
    // 검수 v4: 연타 창에 입력 키 안내 [Space / 탭] — 키보드 Space·Enter, 터치는 한 번 탭씩(길게 누름은 세지 않음)
    const keys = kind === 'mash' && o.keys !== false ? ['Space', '탭'] : null; const kgap = 7 * u, kpad = 4 * u;
    const kws = keys ? keys.map(k => P.measure(k, true) * t + 2 * kpad) : []; const slash = keys ? P.measure('/', true) * t + 6 * u : 0;
    const kw = keys ? kgap + kws[0] + slash + kws[1] : 0;
    const tw = P.measure(label, true) * t + kw; const w = tw + (2 * P.WB + 12) * u, h = 12 * t + (2 * P.WB + 12) * u;
    let tx = v.dx + v.dw / 2, ty = v.dy + v.dh * 0.5;
    if (o.at) { const wx = o.at.actor ? S.actors[o.at.actor].x : o.at.x, wy = o.at.actor ? headPos(S.actors[o.at.actor]).y : o.at.y; [tx, ty] = toDev(pr, wx, wy); }
    if (S.ins) tx = v.dx + v.dw / 2; // 클로즈업이 떠 있을 때는 가운데(화살표도 없음)
    const x = Math.round(clamp(tx - w / 2, v.dx + 4 * u, v.dx + v.dw - w - 4 * u));
    const y = v.L ? Math.round(v.dy + v.dh - h - 4 * P.s) : Math.round(v.dy + v.dh + 8 * P.s);
    const pop = EASE.out(clamp((P.now - o.t0) / 200, 0, 1));
    P.win(c, x, y + Math.round((1 - pop) * 8 * u), w, h);
    const ix = x + (P.WB + 6) * u, iy = y + (P.WB + 3) * u + Math.round((1 - pop) * 8 * u);
    P.text(c, label, ix, iy, t, COL.gold, true);
    if (keys) { let kx = ix + P.measure(label, true) * t + kgap; const ky = iy - 3 * u, kh = 12 * t + 6 * u; // 키 모양: 짙은 테 + 밝은 윗면 테 + 아래 2칸 두께(누르면 1칸 내려앉음)
      keys.forEach((k, i) => { const on = o.hitT && P.now - o.hitT < 90, d = on ? u : 0; P.rect(c, kx, ky, kws[i], kh, '#0B0A12'); P.rect(c, kx + u, ky + u + d, kws[i] - 2 * u, kh - 3 * u, on ? COL.gold : COL.sky); P.rect(c, kx + 2 * u, ky + 2 * u + d, kws[i] - 4 * u, kh - 5 * u, on ? '#FBE3A6' : '#24304A');
        P.text(c, k, kx + kpad, iy + d, t, on ? COL.ink : COL.cream, true); kx += kws[i]; if (i === 0) { P.text(c, '/', kx + 3 * u, iy, t, COL.sky, true); kx += slash; } }); }
    const by = iy + 12 * t + 3 * u, bw = w - 2 * (P.WB + 6) * u, bh = 3 * u;
    if (kind === 'hold') { P.rect(c, ix, by, bw, bh, '#3A3150'); P.rect(c, ix, by, Math.round(bw * o.k), bh, COL.gold); }
    else { const n = o.n, pw = Math.floor((bw - (n - 1) * 2 * u) / n); for (let i = 0; i < n; i++) P.rect(c, ix + i * (pw + 2 * u), by, pw, bh, i < o.i ? COL.gold : '#3A3150'); }
    // 대상 위 화살표: 길게 = 눌린 채 내려앉음, 연타 = 톡톡 튐
    if (keys || S.ins) return; // 검수 v4: 연타는 키 안내가 대신함 — 머리 위 작은 주황 ▼(잡티처럼 보임)는 그리지 않음
    const press = kind === 'hold' ? S.pressed : (o.hitT && P.now - o.hitT < 90);
    const k = Math.max(2, Math.round(P.s * 0.8)); const bob = press ? k : Math.round(Math.abs(Math.sin(P.now / 180)) * 2 * k);
    P.icon(c, 'tri', Math.round(tx - 3.5 * k), Math.round(ty - 8 * k - 6 * k + bob), k, Math.floor(P.now / 250) % 2 ? COL.gold : COL.l2);
  }

  // ───────── 축척 검사(MDG 식): 사람 키 vs 문 높이, 줌 단계와 무관하게 한 배율 ─────────
  const SCALE = { hero: 29, owner_stand: 34, adult: 36, door: 54 }; // 문 = 어른 36 × 1.5
  function opaqueH(name, k, fw, fh) {
    const f = fr(name); if (!f || !IMG) return null; const cv = document.createElement('canvas'); cv.width = fw; cv.height = fh; const c = cv.getContext('2d'); c.drawImage(IMG, f[0] + k * fw, f[1], fw, fh, 0, 0, fw, fh);
    const d = c.getImageData(0, 0, fw, fh).data; let top = -1, bot = -1; for (let y = 0; y < fh; y++) { let any = false; for (let x = 0; x < fw; x++) if (d[(y * fw + x) * 4 + 3] > 0) { any = true; break; } if (any) { if (top < 0) top = y; bot = y; } } return top < 0 ? 0 : bot - top + 1;
  }
  D.scaleCheck = function (sceneId) {
    const out = { ok: true, items: [] }; const sh = A.sheets;
    const add = (what, got, want, tol) => { const ok = got != null && Math.abs(got - want) <= (tol == null ? 1 : tol); out.items.push({ what, got, want, ok }); if (!ok) out.ok = false; };
    add('주인공 키(idle)', opaqueH('hero', sh.hero.anims.idle.from, sh.hero.fw, sh.hero.fh), SCALE.hero);
    add('주인공 키(걷기 접지)', opaqueH('hero', sh.hero.anims.walk.from, sh.hero.fw, sh.hero.fh), SCALE.hero);
    add('가게 주인 선 키(stand)', opaqueH('owner', sh.owner.anims.stand.from, sh.owner.fw, sh.owner.fh), SCALE.owner_stand);
    if (sh.jaemin) add('재민 키', opaqueH('jaemin', sh.jaemin.anims.idle.from, sh.jaemin.fw, sh.jaemin.fh), SCALE.hero);
    if (sh.seoyun) add('서윤 키', opaqueH('seoyun', sh.seoyun.anims.idle.from, sh.seoyun.fw, sh.seoyun.fh), SCALE.hero);
    if (sh.mom) add('엄마 선 키(stand) = 어른 36', opaqueH('mom', sh.mom.anims.stand.from, sh.mom.fw, sh.mom.fh), SCALE.adult);
    if (sh.no) add('노진수 선 키 = 어른 36', opaqueH('no', sh.no.anims.stand.from, sh.no.fw, sh.no.fh), SCALE.adult);
    if (sh.soeun) add('권소은 키', opaqueH('soeun', sh.soeun.anims.idle.from, sh.soeun.fw, sh.soeun.fh), SCALE.hero);
    if (sh.siwoo) add('박시우(8살) 키 26(본편 규칙)', opaqueH('siwoo', sh.siwoo.anims.idle.from, sh.siwoo.fw, sh.siwoo.fh), 26);
    if (sh.ocj) add('오춘자 할머니 선 키 = 노인 34', opaqueH('ocj', sh.ocj.anims.stand.from, sh.ocj.fw, sh.ocj.fh), SCALE.owner_stand);
    if (sh.hero_d) add('기관사 주인공(모자 포함) 29+1', opaqueH('hero_d', sh.hero_d.anims.idle.from, sh.hero_d.fw, sh.hero_d.fh), SCALE.hero + 1);
    ['hero_a', 'hero_ah', 'jaemin_a', 'seoyun_a'].forEach(n => { if (sh[n]) add('어른판 ' + n + ' 선 키 = 36', opaqueH(n, sh[n].anims.stand.from, sh[n].fw, sh[n].fh), SCALE.adult); });
    if (sh.hero_a_hat) { const hs = sh.hero_a_hat; add('어른 기관사 hero_a_hat 선 키(모자 포함) = 36', opaqueH('hero_a_hat', hs.anims.stand.from, hs.fw, hs.fh), SCALE.adult);   // 모자는 몸 외곽선 자리 안에 앉아 36 그대로
      add('어른 기관사 걷기(등불) 키 = 36', opaqueH('hero_a_hat', hs.anims.walk_lamp.from, hs.fw, hs.fh), SCALE.adult); }
    const dm = sh.fx.prop_door; add('가게 문 높이(=어른×1.5)', opaqueH('prop_door', 0, dm.fw, dm.fh), SCALE.door);
    add('문 / 어린이 키 비', Math.round(opaqueH('prop_door', 0, dm.fw, dm.fh) / SCALE.hero * 100) / 100, Math.round(54 / 29 * 100) / 100, 0.05);
    // 장면 단마다 선언한 높이(scale: {이름: [윗 y, 아랫 y, 기대 칸]}) — 배경에 그려진 문·계산대 등
    const def = sceneId && D.scenes[sceneId]; const sc = def ? (typeof def === 'function' ? def({}) : def) : null;
    if (sc) Object.keys(sc.stages).forEach(k => { const g = sc.stages[k].scale || {}; Object.keys(g).forEach(n => { const [y0, y1, want, tol] = g[n]; add(k + '.' + n, y1 - y0, want, tol); }); });
    out.zoomUniform = true; // 모든 월드 그림은 한 필드 캔버스에 1배로 그린 뒤 같은 기기 배율 Sz 로 옮김 → 줌 단계와 상관없이 비율 고정
    const V = view(); out.zoomSteps = [0, 1, 2].map(lv => lv >= 2 ? V.B * 2 : V.B);
    return out;
  };

  // ───────── 재생 ─────────
  /** 장면 하나를 재생. ctx: {mode:'kid'|'adult', nick, onLine(fn)} → Promise<{skipped, next}> */
  D.play = async function (sceneId, ctx) {
    await D.ready();
    // 어른판: 같은 장면 이름 + '@adult' 가 있으면 그쪽(본 게임은 장면 이름 하나로 부르면 됨)
    const def = (ctx && ctx.mode === 'adult' && D.scenes[sceneId + '@adult']) || D.scenes[sceneId]; if (!def) throw new Error('장면 없음: ' + sceneId);
    const scene = typeof def === 'function' ? def(ctx || {}) : def;
    if (D.TONE && scene.id) D.TONE(scene); // 마무리(컷신 v2): 장면 톤 표(scenes/life_fx.js D.TONE_MAP) — 밤 공기·먼지·life 를 장면 파일 밖에서 한 번에(이미 있으면 그대로)
    S = newState(scene, ctx); D.S = S; NAMES.hero = (ctx && ctx.nick) || '나';
    Object.keys(scene.actors || {}).forEach(id => { S.actors[id] = makeActor(id, scene.actors[id]); });
    hookInput();
    if (scene.start) setStage(scene.start);
    try {
      for (const b of scene.beats) {
        await runBeat(b);
        if (S.skip && b.end) break;
      }
      if (S.skip) { // 건너뛴 경우 끝 상태 맞추기
        if (scene.onSkip) scene.onSkip(S, D);
        await new Promise(r => setTimeout(r, 30));
      }
    } finally {
      SND.ambient(null); SND.pad(null);
      S.done = true; unhookInput();
    }
    const res = { skipped: S.skip, next: scene.next || null, mark: S.mark, vars: S.vars };
    if (ctx && ctx.vars) Object.assign(ctx.vars, S.vars); // 고른 값을 부른 쪽에 돌려줌(나중 대사 변주용)
    S = null; D.S = null;
    return res;
  };
  D.api = {
    hk: HK, tween: (ms, fn) => (S && S.skip) ? (fn(1), Promise.resolve()) : P.tween(ms, fn), wait: ms => waitMs(ms),
    sfx: (n, o) => SND.sfx(n, o), frame: a => frameOf(a) - animOf(a, a.anim).from, anim: (a, n) => setAnim(a, n, { restart: true }),
    emote: (who, icon, ms) => S.emotes.push({ who, icon, t0: P.now, ms: ms || 1400 }), burst: (k, x, y, n) => (typeof k === 'object' ? burst(k.kind, k.x, k.y, k.n) : burst(k, x, y, n)),
  };
  D.state = () => S;
  D.pick = i => pickChoice(i, false);
  D.skip = doSkip;
  D.tap = onTap;
})();
