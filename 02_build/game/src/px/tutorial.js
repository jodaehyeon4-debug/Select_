/* 선택: 마음이 머무는 갈래 v6.1 — 장마다 첫 문항 앞 '조작 안내'(화면 가득 그림 판) + '연습 한 번'의 글·그림 (engine_notes 17절)
 * 제작자 요청(11/22): "게임 방식이 설명만으로 이루어지니 어렵다 느낄 수 있다. 매 장마다 게임 시작 전 화면 가득 게임 방식을 안내하자." → 그림 안내 + 연습 한 번.
 * 이 파일 = 글(어린이 해요체 · 어른 한다체) + 안내 판 그리기 + 본 기록(localStorage). 흐름(언제 띄우고, 연습 무대를 어떻게 돌리는지)은 flow.js tutorialGate/practiceRun.
 * 판 구조: 남색 창 + 등불 주황 테두리(P.win) 안에 ① 제목 ② 번호 붙은 그림 칸 2~4개(그 장 장치를 코드 도트로) ③ 시간 표시 그림 + '망설임' 한 줄 ④ 지금 입력 방식(키보드/터치/마우스) 그림 + 한 줄 ⑤ 대합실·되감기 한 줄.
 * 글자 단 = t · t-1 · t-2 셋만(판이 넘치면 그림 배율 → 글자 단 순서로 줄임). 판은 아래 단추 윗줄(P.menuRects()[0].y)을 넘지 않음(규칙 16). 새 색 없음(P.PAL·무대 그림 색만). */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL, SV = P.SV;
  const TUT = P.TUT = { on: null };
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const blink = ms => P.reduced || Math.floor(P.now / ms) % 2 === 0;

  // ───────── 글 ─────────
  // 조사를 줄이지 않는다(제작자 지적). 어린이 = 해요체·쉬운 말, 어른 = 한다체. 한 칸 설명은 한두 문장.
  const TX = {
    kid: {
      title: '{ch}장 조작 안내', sub: '그림을 보고, 연습도 한 번 해 봐요.',
      go: '연습해 보기', close: '닫기', settings: '조작 안내 다시 보기',
      askAgain: '{ch}장 조작 안내를 본 적이 있어요. 다시 볼까요?', skip: '건너뛰기', again: '다시 보기',
      hes: "시간 안에 고르지 않으면 '망설임'으로 적혀요. 벌이 아니에요.",
      more: '문항 사이에는 시간 제한 없는 대합실 카드가 있고, 장 끝에는 되감기가 있어요.',
      inKey: '←/→로 고르고 Enter로 정해요.', inTouch: '같은 카드를 두 번 눌러서 정해요.', inMouse: '같은 카드를 두 번 클릭해서 정해요.',
      noteKey: '고르는 동안 미리 보기가 떠요.', notePtr: '처음 누르면 미리 보기만 떠요.',
      hold: { key: 'Enter를', touch: '화면을', mouse: '마우스 버튼을' },
      time: {
        1: '등불 둘레의 불이 다 꺼지면 시간이 끝나요.',
        2: '별 일곱 개가 다 뜨면 시간이 끝나요.',
        3: '구름이 달을 다 덮으면 시간이 끝나요.',
        4: '심지가 짧아져 빛이 작아지면 시간이 끝나요.',
        5: '분홍 지평선이 다 차오르면 시간이 끝나요. 꾹 누르는 동안에는 시간이 멈춰요.',
      },
      steps: {
        1: ['▲ 위나 ▼ 아래 갈래 카드 중 하나를 골라요.', '고르면 손잡이가 흔들리고 갈 길이 빛나요.', '정하면 광차가 그 길로 가요.'],
        2: ['지킬 선로의 ▲ 위나 ▼ 아래 버튼을 골라요.', '정하면 그 선로에 차단기가 내려오고, 광차는 반대쪽으로 가요.', '동전을 고르면 운에 맡겨요.'],
        3: ['◀ 왼쪽 접시, ● 수평 고리, ▶ 오른쪽 접시 중에서 하나를 골라요.', '고르면 저울이 살짝 기울어요.', '정하면 나무 패를 얹어요.', '한 번은 이유 카드도 골라요.'],
        4: ['등불을 걸 고리를 ▲ 위, ● 가운데, ▼ 아래 중에서 골라요.', '고르면 빛이 그 집을 비춰요.', '정하면 고리에 등불을 걸고 그 집으로 가요.', '한 번은 이유 카드도 골라요.'],
        5: ['카드로 열쇠구멍을 골라요.', '{hold} 꾹 눌러요. 막대가 다 차면 잠겨요.', '중간에 떼면 처음으로 돌아가요.'],
      },
      pIntro: '연습이에요. 점수도 기록도 남지 않으니 마음 편히 눌러 봐요.',
      pTimeUp: '시간이 다 됐어요. 연습이라 괜찮아요!',
      pDone: '잘했어요! 이제 진짜로 해 볼까요?',
      pHud: '연습',
      ask: { 1: '연습: 광차를 어느 갈래로 보낼까요?', 2: '연습: 어느 선로를 지킬까요?', 3: '연습: 나무 패를 어디에 둘까요?', 4: '연습: 등불을 어느 고리에 걸까요?', 5: '연습: 어느 열쇠구멍을 돌릴까요?' },
      cards: {
        1: { B: ['그대로 두기', '광차가 위 갈래로 그대로 가요.'], A: ['손잡이 당기기', '광차가 아래 갈래로 가요.'] },
        2: { A: ['위 선로 지키기', '광차는 아래 선로로 가요.'], B: ['아래 선로 지키기', '광차는 위 선로로 가요.'] },
        3: { A: ['왼쪽에 얹기', '저울이 왼쪽으로 기울어요.'], B: ['고리에 걸기', '저울이 수평을 이뤄요.'], C: ['오른쪽에 얹기', '저울이 오른쪽으로 기울어요.'] },
        4: { A: ['위 고리에 걸기', '위 집을 비춰요.'], B: ['가운데 고리에 걸기', '가운데 집을 비춰요.'], C: ['아래 고리에 걸기', '아래 집을 비춰요.'] },
        5: { A: ['위 구멍 돌리기', '위 갈래 길이 열려요.'], B: ['가운데 구멍 돌리기', '가운데 길이 열려요.'], C: ['아래 구멍 돌리기', '아래 갈래 길이 열려요.'] },
      },
    },
    adult: {
      title: '{ch}장 조작 안내', sub: '그림을 본 뒤 연습을 한 번 한다.',
      go: '연습하기', close: '닫기', settings: '조작 안내 다시 보기',
      askAgain: '{ch}장 조작 안내를 본 적이 있다. 다시 볼까?', skip: '건너뛰기', again: '다시 보기',
      hes: "시간 안에 고르지 않으면 '망설임'으로 기록된다. 벌이 아니다.",
      more: '문항 사이에는 시간 제한이 없는 대합실 카드가, 장 끝에는 되감기가 있다.',
      inKey: '←/→로 고르고 Enter로 확정한다.', inTouch: '같은 카드를 두 번 눌러 확정한다.', inMouse: '같은 카드를 두 번 클릭해 확정한다.',
      noteKey: '고르는 동안 미리 보기가 뜬다.', notePtr: '처음 누르면 미리 보기만 뜬다.',
      hold: { key: 'Enter를', touch: '화면을', mouse: '마우스 버튼을' },
      time: {
        1: '등불 둘레의 불이 다 꺼지면 시간이 끝난다.',
        2: '별 일곱 개가 다 뜨면 시간이 끝난다.',
        3: '구름이 달을 다 덮으면 시간이 끝난다.',
        4: '심지가 짧아져 빛이 작아지면 시간이 끝난다.',
        5: '분홍 지평선이 다 차오르면 시간이 끝난다. 꾹 누르는 동안에는 시간이 멈춘다.',
      },
      steps: {
        1: ['▲ 위나 ▼ 아래 갈래 카드 중 하나를 고른다.', '고르면 손잡이가 흔들리고 갈 길이 빛난다.', '확정하면 광차가 그 길로 간다.'],
        2: ['지킬 선로의 ▲ 위나 ▼ 아래 버튼을 고른다.', '확정하면 그 선로에 차단기가 내려오고, 광차는 반대쪽으로 간다.', '동전을 고르면 운에 맡긴다.'],
        3: ['◀ 왼쪽 접시, ● 수평 고리, ▶ 오른쪽 접시 중에서 하나를 고른다.', '고르면 저울이 살짝 기운다.', '확정하면 나무 패를 얹는다.', '한 번은 이유 카드도 고른다.'],
        4: ['등불을 걸 고리를 ▲ 위, ● 가운데, ▼ 아래 중에서 고른다.', '고르면 빛이 그 집을 비춘다.', '확정하면 고리에 등불을 걸고 그 집으로 간다.', '한 번은 이유 카드도 고른다.'],
        5: ['카드로 열쇠구멍을 고른다.', '{hold} 꾹 누른다. 막대가 다 차면 잠긴다.', '중간에 떼면 처음으로 돌아간다.'],
      },
      pIntro: '연습이다. 점수도 기록도 남지 않는다.',
      pTimeUp: '시간이 다 됐다. 연습이라 괜찮다.',
      pDone: '좋다. 이제 진짜로 해 보자.',
      pHud: '연습',
      ask: { 1: '연습: 광차를 어느 갈래로 보낼까?', 2: '연습: 어느 선로를 지킬까?', 3: '연습: 나무 패를 어디에 둘까?', 4: '연습: 등불을 어느 고리에 걸까?', 5: '연습: 어느 열쇠구멍을 돌릴까?' },
      cards: {
        1: { B: ['그대로 두기', '광차가 위 갈래로 그대로 간다.'], A: ['손잡이 당기기', '광차가 아래 갈래로 간다.'] },
        2: { A: ['위 선로 지키기', '광차는 아래 선로로 간다.'], B: ['아래 선로 지키기', '광차는 위 선로로 간다.'] },
        3: { A: ['왼쪽에 얹기', '저울이 왼쪽으로 기운다.'], B: ['고리에 걸기', '저울이 수평을 이룬다.'], C: ['오른쪽에 얹기', '저울이 오른쪽으로 기운다.'] },
        4: { A: ['위 고리에 걸기', '위 집을 비춘다.'], B: ['가운데 고리에 걸기', '가운데 집을 비춘다.'], C: ['아래 고리에 걸기', '아래 집을 비춘다.'] },
        5: { A: ['위 구멍 돌리기', '위 갈래 길이 열린다.'], B: ['가운데 구멍 돌리기', '가운데 길이 열린다.'], C: ['아래 구멍 돌리기', '아래 갈래 길이 열린다.'] },
      },
    },
  };
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
  TUT.text = (mode, k, vars) => fill((TX[mode] || TX.kid)[k] || TX.kid[k] || k, vars);
  TUT.has = n => n >= 1 && n <= 5;
  /** 화면 읽기 프로그램용 한 묶음(판의 글 전부) */
  TUT.say = (mode, n) => { const X = TX[mode] || TX.kid, im = TUT.input(); return [fill(X.title, { ch: n })].concat((X.steps[n] || []).map((sx, i) => (i + 1) + '. ' + fill(sx, { hold: X.hold[im] }))).concat([X.time[n], X.hes, im === 'key' ? X.inKey : im === 'touch' ? X.inTouch : X.inMouse, X.more]).join(' '); };
  /** 지금 입력 방식: 마지막 입력(flow.js G.lastIn → 없으면 P.lastInput·P.lastPointer) */
  TUT.input = () => { const G = window.MDG_PX || {}; const k = G.lastIn || (P.lastInput === 'key' ? 'key' : null) || (P.lastPointer ? P.ptrKind() : null); return k === 'touch' || k === 'mouse' ? k : 'key'; };

  // ───────── 연습 문항(결과 없음): 그 장 무대 종류 + 무리 없는 선로 + 연습 카드 ─────────
  // 선택지 키·표지는 무대가 읽는 값(side.js buildStage: fork2 = B 그대로/A 갈래, gate.guard, scale.tilt, lamp.lamp, key.keyhole)
  const PV = {
    1: () => ({ stage: 'fork2', tracks: {}, choices: [{ key: 'A' }, { key: 'B' }] }),
    2: () => ({ stage: 'gate', tracks: {}, choices: [{ key: 'A', guard: 'up' }, { key: 'B', guard: 'down' }] }),
    3: () => ({ stage: 'scale', tracks: { up: { sign: 'box' }, mid: { sign: 'ring' }, down: { sign: 'box' } }, choices: [{ key: 'A', tilt: 'up' }, { key: 'B', tilt: 'mid' }, { key: 'C', tilt: 'down' }] }),
    4: () => ({ stage: 'lamp', tracks: { up: { sign: 'house' }, mid: { sign: 'house' }, down: { sign: 'house' } }, choices: [{ key: 'A', lamp: 'up' }, { key: 'B', lamp: 'mid' }, { key: 'C', lamp: 'down' }] }),
    5: () => ({ stage: 'key', tracks: { up: {}, mid: {}, down: {} }, choices: [{ key: 'A', keyhole: 'up' }, { key: 'B', keyhole: 'mid' }, { key: 'C', keyhole: 'down' }] }),
  };
  TUT.practiceData = function (n, mode) {
    const mk = PV[n]; if (!mk) return null; const X = TX[mode] || TX.kid; const v = mk(); const cd = X.cards[n] || {};
    v.id = 'practice.ch' + n; v.title = X.pHud; v.practice = true;
    v.choices.forEach(c => { const q = cd[c.key]; if (q) { c.label = q[0]; c.cardLines = [q[1]]; } c.axes = [0, 0, 0, 0, 0, 0]; });
    return { v, ask: X.ask[n], intro: X.pIntro, done: X.pDone, timeUp: X.pTimeUp, hud: X.pHud, limit: n >= 3 ? 30 : 25 };
  };

  // ───────── 본 기록(이 기기, 모드마다 본 장 번호) ─────────
  const KEY = 'mdg_tut_v1';
  const readSeen = () => { try { const s = localStorage.getItem(KEY); const o = s ? JSON.parse(s) : {}; return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  TUT.seen = (mode, n) => { const o = readSeen(); return Array.isArray(o[mode]) && o[mode].indexOf(n) >= 0; };
  TUT.markSeen = (mode, n) => { try { const o = readSeen(); const a = Array.isArray(o[mode]) ? o[mode] : []; if (a.indexOf(n) < 0) a.push(n); o[mode] = a; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* 저장 안 되는 기기: 다음 판에도 처음처럼 보여 줌 */ } };

  // ───────── 그림(필드 칸 도트를 작은 캔버스에 그린 뒤 정수 배율로 옮김) ─────────
  const PW = 96, PH = 56; // 그림 칸 한 장(필드 칸)
  const CW = 64, CH = 44; // 시간 표시 그림
  const cvs = []; const pcv = i => { if (!cvs[i]) { const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; cvs[i] = { cv, g }; } return cvs[i]; };
  let ccv = null; const clockCv = () => { if (!ccv) { const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; ccv = { cv, g }; } return ccv; };
  const RA = window.ROOM_ASSETS; let rimg = null; if (RA) { const im = new Image(); im.onload = () => { rimg = im; }; im.src = RA.img; }
  const blitR = (c, name, x, y) => { const f = RA && RA.frames[name]; if (!f || !rimg) return false; c.drawImage(rimg, f[0], f[1], f[2], f[3], Math.round(x), Math.round(y), f[2], f[3]); return true; };
  const blitA = (c, name, fi, nf, x, y) => { const f = P.F[name]; if (!f || !P.img) return false; const fw = Math.floor(f[2] / nf); c.drawImage(P.img, f[0] + fi * fw, f[1], fw, f[3], Math.round(x), Math.round(y), fw, f[3]); return true; };
  const MARK = { up: ['..#..', '.###.', '#####'], down: ['#####', '.###.', '..#..'], mid: ['.##.', '####', '####', '.##.'], left: ['..#', '.##', '###', '.##', '..#'], right: ['#..', '##.', '###', '##.', '#..'] };
  const mark = (c, k, x, y, col, z) => { z = z || 2; MARK[k].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') px(c, x + i * z, y + j * z, z, z, col); })); }; // 그림 안 표지(▲●▼◀▶)는 2칸 굵기 — 작은 배율에서도 읽히게
  const ph = (ms) => P.reduced ? 0.999 : (P.now % ms) / ms; // 0..1 되풀이

  /** 선로 한 가닥: y = f(x), 침목 + 두 레일. lit = 등불색 점(움직이는 흐름) */
  function rail(c, f, xa, xb, lit, dim) {
    for (let x = xa; x <= xb; x += 4) { const y = Math.round(f(x)); px(c, x, y - 1, 2, 4, dim ? C.n3 : C.w0); }
    for (let x = xa; x <= xb; x++) { const y = Math.round(f(x)); px(c, x, y - 1, 1, 1, dim ? C.n4 : C.pl3); px(c, x, y + 2, 1, 1, dim ? C.n4 : C.pl2); }
    if (lit) { const o = Math.floor(ph(600) * 6); for (let x = xa; x <= xb; x++) if ((x + 6 - o) % 6 < 3) { const y = Math.round(f(x)); px(c, x, y, 1, 2, C.l3); px(c, x, y - 2, 1, 1, C.l4); } }
  }
  const sm = k => k * k * (3 - 2 * k);
  const bend = (y0, y1, a, b) => x => x <= a ? y0 : x >= b ? y1 : y0 + (y1 - y0) * sm((x - a) / (b - a));
  /** 5호 광차(작은 그림 18×10): 몸통·바퀴·앞 등 */
  function cart(c, x, y) { px(c, x - 9, y - 9, 18, 7, C.n2); px(c, x - 8, y - 8, 16, 5, C.w1); px(c, x - 8, y - 8, 16, 1, C.l0); px(c, x - 6, y - 3, 4, 4, C.n2); px(c, x + 2, y - 3, 4, 4, C.n2); px(c, x + 8, y - 8, 2, 2, C.l4); }
  /** 작은 카드(고르기 칸 그림): n 장, sel = 강조 칸, marks = 표지 */
  function miniCards(c, marks, sel, tag) {
    const n = marks.length, w = n === 2 ? 34 : 26, gap = n === 2 ? 8 : 5; const x0 = Math.round((PW - (n * w + (n - 1) * gap)) / 2);
    marks.forEach((mk, i) => {
      const on = i === sel; const x = x0 + i * (w + gap), y = on ? 4 : 7, h = 38;
      px(c, x, y, w, h, C.n2); px(c, x + 1, y + 1, w - 2, h - 2, on ? C.l2 : C.l0); px(c, x + 2, y + 2, w - 4, h - 4, C.n2); px(c, x + 3, y + 3, w - 6, h - 6, on ? C.navy : C.n2);
      if (on) { px(c, x - 1, y - 1, w + 2, 1, C.l4); px(c, x - 1, y + h, w + 2, 1, C.l4); px(c, x - 1, y, 1, h, C.l4); px(c, x + w, y, 1, h, C.l4); }
      mark(c, mk, x + 5, y + 6, on ? C.l3 : C.pl3);
      for (let r = 0; r < 3; r++) px(c, x + 5, y + 14 + r * 6, w - 10 - (r === 2 ? 8 : 0), 2, on ? C.cream : C.pl2);
      if (on && tag) { px(c, x + w - 18, y + h - 3, 16, 6, C.n2); px(c, x + w - 17, y + h - 2, 14, 4, C.l2); px(c, x + w - 15, y + h - 1, 10, 1, C.n2); } // 주황 꼬리표(한 번 더)
    });
  }
  /** 차단기(작은 그림): 기둥 + 주황·남색 줄무늬 팔(k 0 = 섬, 1 = 내려옴) */
  function bar(c, x, y, k) {
    px(c, x - 1, y - 16, 3, 18, C.n2); px(c, x, y - 16, 1, 18, C.n4); px(c, x - 2, y - 19, 5, 3, C.n2); px(c, x - 1, y - 18, 3, 1, k >= 1 ? C.l2 : '#4A4060');
    const an = (1 - k) * Math.PI / 2; for (let t = 0; t <= 18; t++) { const xx = Math.round(x - Math.sin(Math.PI / 2 - an) * t), yy = Math.round(y - 13 - Math.sin(an) * t); px(c, xx, yy, 1, 2, Math.floor(t / 4) % 2 ? C.navy : C.l2); }
  }
  /** 이유 카드(작은 그림): 가운데 큰 카드 두 장 + 물음표 */
  const QM = ['.###.', '#...#', '...#.', '..#..', '.....', '..#..'];
  function reasonCards(c) {
    const sel = Math.floor(ph(2400) * 2);
    [0, 1].forEach(i => { const on = i === sel, x = 14 + i * 36, y = on ? 6 : 9, w = 32, h = 40;
      px(c, x, y, w, h, C.n2); px(c, x + 1, y + 1, w - 2, h - 2, on ? C.l2 : C.l0); px(c, x + 2, y + 2, w - 4, h - 4, C.n2); px(c, x + 3, y + 3, w - 6, h - 6, on ? C.navy : C.n2);
      QM.forEach((row, j) => [...row].forEach((ch, q) => { if (ch === '#') px(c, x + 6 + q, y + 6 + j, 1, 1, on ? C.l3 : C.pl3); }));
      for (let r = 0; r < 3; r++) px(c, x + 5, y + 17 + r * 6, w - 10 - (r === 2 ? 6 : 0), 2, on ? C.cream : C.pl2); });
  }
  // 1장: 손잡이 + 두 갈래(본선 = ▲ 위 갈래, 갈래 = ▼ 아래 갈래)
  const mainY = () => 26, branch = bend(26, 46, 40, 70);
  function picLever(c, go) {
    const pv = !go; const k = go ? ph(2600) : 0; const down = go || (pv && Math.floor(ph(2400) * 2) === 1);
    rail(c, mainY, 2, 94, pv && !down, go); rail(c, branch, 40, 94, down, false);
    mark(c, 'up', 84, 14, down ? C.pl3 : C.l3); mark(c, 'down', 84, 49, down ? C.l3 : C.pl3);
    const tilt = go ? 1 : (down ? (blink(260) ? 0.5 : 0.2) : 0); blitA(c, 'pr_lever3', tilt >= 0.75 ? 2 : tilt >= 0.25 ? 1 : 0, 3, 24, 28);
    if (pv && down) P.glow(c, 35, 32, 8, C.l4, 0.3);
    const cx = go ? 12 + k * 74 : 12; cart(c, Math.round(cx), Math.round(go && cx > 40 ? branch(cx) : 26) + 1);
  }
  function picCards1(c) { const sel = Math.floor(ph(2400) * 2); miniCards(c, ['up', 'down'], sel, true); }
  // 2장: 버튼판(▲▼, 동전 홈) · 차단기
  function picBoard(c) { const on = Math.floor(ph(2400) * 2) === 0; blitR(c, on ? 'con_pv_up' : 'con_pv_down', 18, 4) || miniCards(c, ['up', 'down'], on ? 0 : 1); }
  function picBarrier(c) {
    const k = Math.min(1, ph(3000) * 2.2); const up = bend(26, 14, 18, 44), dn = bend(26, 40, 18, 44);
    rail(c, () => 26, 2, 18, false, false); rail(c, up, 18, 94, false, k >= 1); rail(c, dn, 18, 94, k >= 1, false);
    bar(c, 62, 16, k); mark(c, 'up', 84, 2, C.pl3); mark(c, 'down', 84, 47, C.l3);
    const t = Math.max(0, (ph(3000) * 2.2 - 1) / 1.2); const cx = 8 + Math.min(1, t) * 70; cart(c, Math.round(cx), Math.round(cx > 18 ? dn(cx) : 26) + 1);
  }
  function picCoin(c) { const on = Math.floor(ph(1600) * 2) === 0; blitR(c, on ? 'con_pv_mid_c' : 'con_idle_c', 18, 4) || miniCards(c, ['up', 'mid', 'down'], 1); }
  // 3장: 양팔저울(◀ 왼쪽 접시 · ● 수평 고리 · ▶ 오른쪽 접시)
  function balance(c, i, ghost, wt) {
    const B = RA && RA.info && RA.info.bal; if (!B) { miniCards(c, ['left', 'mid', 'right'], ghost === 'up' ? 0 : ghost === 'down' ? 2 : 1); return; }
    const x0 = 4, y0 = 2, bx = x0 + B.ox, by = y0 + B.oy; blitR(c, 'bal_' + i, x0, y0);
    const pans = B.pans[i]; const W = RA.info.wt;
    blitR(c, 'plq_box', bx + pans[0][0] - 7, by + pans[0][1] - 12); blitR(c, 'plq_box', bx + pans[1][0] - 7, by + pans[1][1] - 12); blitR(c, 'plq_ring', bx - 6, by - 1);
    const at = sd => sd === 'mid' ? [bx + B.hang[0], by + B.hang[1]] : [bx + pans[sd === 'up' ? 0 : 1][0] + (sd === 'up' ? 6 : -6), by + pans[sd === 'up' ? 0 : 1][1] - 1];
    if (ghost && blink(260)) { const q = ghost === 'mid' ? at('mid') : [bx + pans[ghost === 'up' ? 0 : 1][0], by + pans[ghost === 'up' ? 0 : 1][1] - 21]; blitR(c, 'wt_ghost', q[0] - W.ox, q[1] - W.oy); }
    if (wt) { const q = at(wt); blitR(c, 'wt', q[0] - W.ox, q[1] - W.oy); }
    const on = sd => ghost === sd || wt === sd ? C.l3 : C.pl3; mark(c, 'left', bx + pans[0][0] - 3, by + pans[0][1] + 5, on('up')); mark(c, 'mid', bx + 8, by + B.ring[1] - 3, on('mid')); mark(c, 'right', bx + pans[1][0] - 3, by + pans[1][1] + 5, on('down'));
  }
  function picBal(c) { const sd = ['up', 'mid', 'down'][Math.floor(ph(3600) * 3)]; balance(c, 7, sd, null); }
  function picBalPv(c) { balance(c, 4, 'up', null); }
  function picBalSet(c) { const k = Math.min(1, ph(2600) * 1.6); balance(c, Math.round(7 - 7 * sm(k)), null, 'up'); }
  // 4장: 신호 기둥(고리 ▲●▼) + 등불 + 집
  const D45 = () => P.D45 || {};
  function picPost(c, stage) {
    const d = D45(); const sd = stage === 0 ? ['up', 'mid', 'down'][Math.floor(ph(3600) * 3)] : 'mid'; const lit = stage === 0 ? sd : 'mid';
    const kf = { up: 1, mid: 2, down: 3 }[lit]; const hung = stage === 2;
    if (!blitA(c, 'signal3', stage === 0 && !blink(300) ? 0 : kf, 4, 2, 10)) { px(c, 18, 12, 3, 40, '#4A4060'); }
    if (d.house) d.house(c, 78, stage === 0 ? 50 : 44, hung, stage === 1, 'house');
    if (stage === 1 && d.cone) d.cone(c, 52, 20, 78, 34, 9, 0.8);
    if (d.lantern) { if (hung) d.lantern(c, 2 + 24, 10 + 9 + 9, 9, false); else d.lantern(c, 52, 18, stage === 0 ? 9 : 10, false); }
  }
  // 5장: 잠금함(열쇠구멍 ▲●▼) + 꾹 누르기 막대
  function picKey(c, stage) {
    const d = D45(); if (!d.keybox) { miniCards(c, ['up', 'mid', 'down'], 1); return; }
    const keepTags = SV.keyTags; SV.keyTags = [];
    let pv = 'mid', turn = 0, locked = false;
    if (stage === 0) pv = ['up', 'mid', 'down'][Math.floor(ph(3600) * 3)];
    if (stage === 1) { const k = ph(2000); turn = Math.min(1, k / 0.55); locked = turn >= 1; }
    if (stage === 2) { const k = ph(2000); turn = k < 0.35 ? k / 0.7 : Math.max(0, 0.5 - (k - 0.35) * 4); }
    const st = { holes: { up: 0, mid: 1, down: 2 }, keyAt: stage === 0 ? null : 'mid', keyTurn: turn, locked, keyHes: false };
    d.keybox(c, st, 34, 46, stage === 0 ? pv : null);
    SV.keyTags = keepTags;
    if (stage === 0) { ['up', 'mid', 'down'].forEach((sd, i) => { const y = 18 + i * 9; rail(c, () => y, 50, 92, sd === pv, sd !== pv); }); return; }
    const bx = 52, by = 22, bw = 40; px(c, bx, by, bw, 8, C.n4); px(c, bx + 1, by + 1, bw - 2, 6, C.n3); px(c, bx + 1, by + 1, Math.round((bw - 2) * turn), 6, C.l3); // 차오르는 막대(판 안 막대와 같은 모양)
    if (locked) { px(c, bx, by + 10, bw, 1, C.l2); }
    if (stage === 2 && turn < 0.5 && ph(2000) > 0.35) { px(c, bx + 14, by + 12, 9, 1, C.pl3); px(c, bx + 14, by + 12, 1, 3, C.pl3); px(c, bx + 13, by + 13, 3, 1, C.pl3); } // 되돌아가는 화살표
  }
  const PICS = {
    cards1: picCards1, lever: c => picLever(c, false), leverGo: c => picLever(c, true),
    board: picBoard, barrier: picBarrier, coin: picCoin,
    bal: picBal, balPv: picBalPv, balSet: picBalSet, reason: reasonCards,
    post: c => picPost(c, 0), postPv: c => picPost(c, 1), postSet: c => picPost(c, 2),
    keyPick: c => picKey(c, 0), keyHold: c => picKey(c, 1), keyBack: c => picKey(c, 2),
  };
  const STEP_PICS = { 1: ['cards1', 'lever', 'leverGo'], 2: ['board', 'barrier', 'coin'], 3: ['bal', 'balPv', 'balSet', 'reason'], 4: ['post', 'postPv', 'postSet', 'reason'], 5: ['keyPick', 'keyHold', 'keyBack'] };
  /** 시간 표시(본편 함수를 그대로 작은 캔버스에): 6초 동안 줄어들고 1초 멈춤 */
  function drawClock(g, n) {
    const k = P.reduced ? 0.45 : Math.min(1, (P.now % 7000) / 6000); const frac = 1 - k; const keep = SV.lamp; SV.lamp = { frac, last5: false };
    try {
      if (n === 1 && P.lamp) P.lamp(g, 32, 22, { frac, paused: false, last5: false });
      else if (n === 2 && P.starClock) P.starClock(g, 32, 18, frac);
      else if (n === 3 && P.moonClock) P.moonClock(g, 22, 20, frac);
      else if (n === 4 && P.wickClock) P.wickClock(g, 32, 24, frac);
      else if (n === 5 && P.dawnClock) P.dawnClock(g, 32, 22, frac);
    } finally { SV.lamp = keep; }
  }

  // ───────── 입력 그림(화면 픽셀): 키 모자 · 손가락 · 마우스 ─────────
  P.addIcon('tutHand', ['..##......', '.#++#.....', '.#++#.....', '.#++####..', '.#++#++#..', '##++++++#.', '#+#+++++#.', '#++++++++#', '.#++++++#.', '..######..']);
  P.addIcon('tutMouse', ['.#####.', '#++#++#', '#++#++#', '#######', '#+++++#', '#+++++#', '#+++++#', '#+++++#', '.#+++#.', '..###..']);
  function keycap(c, label, x, y, tk) { const u = P.u; const w = P.measure(label, true) * tk + 8 * u, h = 12 * tk + 6 * u; P.rr(c, x, y, w, h, C.n2, u); P.rect(c, x + u, y + u, w - 2 * u, h - 3 * u, C.n4); P.rect(c, x + u, y + u, w - 2 * u, u, C.sk2); P.text(c, label, x + 4 * u, y + 2 * u, tk, C.cream, true); return w; }
  /** 입력 그림 자리 폭·높이(tk = 글자 단) */
  function inputPic(c, mode, x, y, tk, dry) {
    const u = P.u, k = Math.max(3, tk + 1); const h = Math.max(12 * tk + 6 * u, 10 * k + 2 * u);
    if (mode === 'key') { const keys = ['←', '→', 'Enter']; let w = 0; keys.forEach((kk, i) => { const kw = P.measure(kk, true) * tk + 8 * u; if (!dry) keycap(c, kk, x + w, y + Math.floor((h - 12 * tk - 6 * u) / 2), tk); w += kw + (i === 1 ? 6 * u : 2 * u); }); return { w, h }; }
    const icW = (mode === 'touch' ? 10 : 7) * k, x2 = '×2'; const iw = 4 * u + icW + 3 * u + P.measure(x2, true) * tk; if (dry) return { w: iw, h };
    const iy = y + Math.floor((h - 10 * k) / 2), ix = x + 4 * u;
    if (mode === 'touch') { const ring = Math.floor(ph(1400) * 2) === 0; for (let a = 0; a < 20; a++) { const an = a / 20 * Math.PI * 2; const r = (ring ? 2.2 : 3.4) * k; P.rect(c, Math.round(ix + 3 * k + Math.cos(an) * r), Math.round(iy + Math.sin(an) * r * 0.6), Math.max(1, k >> 1), Math.max(1, k >> 1), C.l2); } P.icon(c, 'tutHand', ix, iy, k, C.sk2, C.s0); }
    else { const on = blink(350); P.icon(c, 'tutMouse', ix, iy, k, C.sk2, C.cream); if (on) P.rect(c, ix + k, iy + k, 2 * k, 2 * k, C.l2); } // 외곽 = 하늘색(남색 칸 위에서 보이게), 누르는 왼쪽 단추 = 주황 깜빡
    P.text(c, x2, ix + icW + 3 * u, y + Math.floor((h - 12 * tk) / 2), tk, C.l3, true);
    return { w: iw, h };
  }

  // ───────── 줄 나누기: 표지(▲●▼◀▶)는 뒤 낱말과 한 덩어리(줄 끝에 표지만 남지 않게), 줄 길이는 고르게(P.wrapBal 과 같은 방식) ─────────
  const MKW = /^[▲▼●◀▶]$/;
  const units = str => { const w = String(str).split(/\s+/).filter(Boolean); const out = []; for (let i = 0; i < w.length; i++) { if (MKW.test(w[i]) && i + 1 < w.length) { out.push(w[i] + ' ' + w[i + 1]); i++; } else out.push(w[i]); } return out; };
  function wrapU(str, max, bold) {
    const out = []; let line = '';
    units(str).forEach(wd => { const cand = line ? line + ' ' + wd : wd; if (P.measure(cand, bold) <= max) { line = cand; return; } if (line) out.push(line); if (P.measure(wd, bold) <= max) { line = wd; return; } line = ''; for (const ch of wd) { if (P.measure(line + ch, bold) > max) { out.push(line); line = ch; } else line += ch; } });
    out.push(line); return out;
  }
  const wcache = new Map();
  function wrapB(str, max, bold) {
    const key = (bold ? 'B' : 'R') + max + '|' + str; const hit = wcache.get(key); if (hit) return hit;
    const base = wrapU(str, max, bold); let best = base;
    if (base.length > 1) { let lo = Math.min(max, Math.max(...units(str).map(w => P.measure(w, bold)))), hi = max; while (lo < hi) { const mid = (lo + hi) >> 1; const r = wrapU(str, mid, bold); if (r.length <= base.length) { best = r; hi = mid; } else lo = mid + 1; } }
    if (wcache.size > 800) wcache.clear(); wcache.set(key, best); return best;
  }

  // ───────── 판 그리기 ─────────
  /** TUT.on = {ch, mode, review} 이 있는 동안 매 프레임(kit 앞에 — 단추는 판 위에) */
  TUT.draw = function (c) {
    const o = TUT.on; if (!o) return;
    const s = P.s, u = P.u, t = P.t, L = P.layout === 'L'; const X = TX[o.mode] || TX.kid, n = o.ch;
    const Xo = P.ox, Yo = P.oy, Wp = P.W * s, Hp = P.H * s;
    P.rect(c, Xo, Yo, Wp, Hp, C.lb); // 화면 가득: 뒤 장면을 덮음
    P.hit(Xo, Yo, Wp, Hp, () => { }, 'tutBg'); // 판 뒤 무대(손잡이·버튼판) 터치가 새지 않게
    const btn = P.menu && P.menu.layout === 'sides' ? P.menuRects()[0] : null;
    const x0 = Xo + 2 * s, y0 = Yo + 2 * s, w = Wp - 4 * s, bot = (btn ? btn.y : Yo + Hp) - 2 * s; const h = bot - y0;
    P.win(c, x0, y0, w, h);
    const pad = (P.WB + 4) * u; const ix = x0 + pad, iy = y0 + pad, iw = w - 2 * pad, ih = h - 2 * pad;
    const inMode = TUT.input(); const caps = (X.steps[n] || []).map(sx => fill(sx, { hold: X.hold[inMode] })); const pics = STEP_PICS[n] || [];
    const tiers = [t, t - 1, t - 2].filter((v, i, a) => v >= 2 && a.indexOf(v) === i);
    const lay = plan(c, { L, x: ix, y: iy, w: iw, h: ih, tiers, caps, n, X, inMode, s, u, t });
    TUT.lastFit = lay.fits; TUT.lastTk = lay.tk; TUT.lastM = lay.m;
    lay.draw(c, pics);
  };
  // 판은 대화·선택지 창(kit)보다 먼저 그림 → 아래 단추가 판 위에 보임
  { const dk = P.drawKit, paper = P.onPaper(c => TUT.draw(c)); P.drawKit = function (c) { if (TUT.on) paper(c); dk(c); }; }
  /** 판 배치: 글자 단·그림 배율을 큰 것부터 줄여 가며 맞는 첫 배치. 반환 {fits, tk, m, draw} */
  function plan(c, A) {
    const { L, x, y, w, h, tiers, caps, n, X, inMode, u, t } = A; const ns = caps.length;
    const gap = 3 * u, ppad = 3 * u;
    const titleS = fill(X.title, { ch: n }); const inTxt = inMode === 'key' ? X.inKey : inMode === 'touch' ? X.inTouch : X.inMouse; const note = inMode === 'key' ? X.noteKey : X.notePtr;
    function build(tk, m, mc) {
      const lh = P.LINE * tk, lhT = P.LINE * t; const R = { tk, m };
      // 제목 줄: 제목(t 굵게) + 부제(t-1) — 한 줄에 안 들면 부제를 다음 줄로
      const ts = Math.max(2, t - 1); const tw = P.measure(titleS, true) * t, sw = P.measure(X.sub) * ts; const oneHead = tw + 8 * u + sw <= w; const headH = oneHead ? lhT : lhT + P.LINE * ts; R.headH = headH;
      // 아래 정보: 시간(그림 + 두 줄) · 입력(그림 + 두 줄) · 대합실 한 줄
      const cw = CW * mc, chh = CH * mc;
      const colW = L ? Math.floor((w - gap) / 2) : w;
      const tLines = wrapB(X.time[n], Math.floor((colW - cw - gap) / tk)).concat(wrapB(X.hes, Math.floor((colW - cw - gap) / tk)));
      const ip = inputPic(c, inMode, 0, 0, tk, true); const iLines = wrapB(inTxt, Math.floor((colW - ip.w - gap) / tk), true).concat(wrapB(note, Math.floor((colW - ip.w - gap) / tk)));
      const timeH = Math.max(chh, tLines.length * lh) + 2 * ppad, inH = Math.max(ip.h, iLines.length * lh) + 2 * ppad;
      const mLines = wrapB(X.more, Math.floor(w / tk)); const moreH = mLines.length * lh;
      const infoH = (L ? Math.max(timeH, inH) : timeH + gap + inH) + gap + moreH;
      // 그림 칸
      let panels = [], panelsH;
      if (L) {
        const pw = Math.floor((w - gap * (ns - 1)) / ns); const capW = pw - 2 * ppad; const badge = 12 * tk + 2 * u;
        const capL = caps.map(cp => wrapB(cp, Math.floor(capW / tk))); const maxL = Math.max(...capL.map(a => a.length));
        const picW = PW * m, picH = PH * m; if (picW > pw - 2 * ppad) return null;
        const ph0 = ppad + Math.max(picH, badge) + gap + maxL * lh + ppad; panelsH = ph0;
        panels = caps.map((cp, i) => ({ x: x + i * (pw + gap), y: 0, w: pw, h: ph0, capL: capL[i], picX: Math.floor((pw - picW) / 2), picY: ppad, capY: ppad + Math.max(picH, badge) + gap }));
      } else {
        const picW = PW * m, picH = PH * m; const bw0 = P.measure('4', true) * tk + 6 * u + gap; const capW = w - 2 * ppad - bw0 - picW - gap; if (capW < 7 * 12 * tk) return null;
        const capL = caps.map(cp => wrapB(cp, Math.floor(capW / tk))); let yy = 0;
        panels = caps.map((cp, i) => { const ph0 = 2 * ppad + Math.max(picH, capL[i].length * lh); const p = { x, y: yy, w, h: ph0, capL: capL[i], picX: ppad + bw0, picY: ppad + Math.floor((ph0 - 2 * ppad - picH) / 2), capX: ppad + bw0 + picW + gap, capY: ppad + Math.max(0, Math.floor((ph0 - 2 * ppad - capL[i].length * lh) / 2)) }; yy += ph0 + gap; return p; });
        panelsH = yy - gap;
      }
      const total = headH + gap + panelsH + gap * 2 + infoH; R.fits = total <= h;
      R.draw = (cc, pics) => {
        let yy = y;
        // 제목
        P.text(cc, titleS, x, yy, t, C.l4, true);
        if (oneHead) P.text(cc, X.sub, x + tw + 8 * u, yy + Math.floor((lhT - 12 * ts) / 2), ts, C.pl3); else P.text(cc, X.sub, x, yy + lhT, ts, C.pl3);
        yy += headH + gap;
        // 그림 칸: 어두운 칸 + 번호 표(주황) + 그림 + 설명
        const extra = Math.max(0, Math.floor((h - total) / 3)); // 남는 높이는 칸 사이에 나눔
        yy += Math.min(extra, 24 * u);
        panels.forEach((p, i) => {
          const py = yy + p.y; P.rect(cc, p.x, py, p.w, p.h, C.n2); P.rect(cc, p.x + u, py + u, p.w - 2 * u, p.h - 2 * u, C.navy);
          P.raw(cc, p.x + 2 * u, py + 2 * u, L ? p.w - 4 * u : p.picX + PW * m, L ? p.picY + PH * m : p.h - 4 * u, '#2A3350'); // 그림 자리 = 칠판색 바탕(밤 그림 색이 살게)
          const g = pcv(i); g.g.clearRect(0, 0, PW, PH); try { (PICS[pics[i]] || (() => { }))(g.g); } catch (e) { /* 그림 하나가 실패해도 판은 그대로 */ }
          cc.drawImage(g.cv, 0, 0, PW, PH, p.x + p.picX, py + p.picY, PW * m, PH * m);
          const bl = String(i + 1), bw = P.measure(bl, true) * tk + 6 * u, bh = 12 * tk + 2 * u; P.rr(cc, p.x + 2 * u, py + 2 * u, bw, bh, C.n2, u); P.rect(cc, p.x + 3 * u, py + 3 * u, bw - 2 * u, bh - 2 * u, C.l2); P.text(cc, bl, p.x + 5 * u, py + 3 * u, tk, C.n2, true);
          p.capL.forEach((ln, j) => P.text(cc, ln, p.x + (p.capX != null ? p.capX : ppad), py + p.capY + j * lh, tk, C.cream));
        });
        yy += panelsH + gap * 2 + Math.min(extra, 24 * u);
        // 시간 표시
        const tx = x, ty = yy, tH = L ? Math.max(timeH, inH) : timeH; P.rect(cc, tx, ty, colW, tH, C.n2); P.rect(cc, tx + u, ty + u, colW - 2 * u, tH - 2 * u, C.navy);
        const g2 = clockCv(); g2.g.clearRect(0, 0, CW, CH); try { drawClock(g2.g, n); } catch (e) { /* 무시 */ }
        P.raw(cc, tx + 2 * u, ty + 2 * u, ppad + cw, tH - 4 * u, '#2A3350');
        cc.drawImage(g2.cv, 0, 0, CW, CH, tx + ppad, ty + Math.floor((tH - chh) / 2), cw, chh);
        const t0 = ty + Math.floor((tH - tLines.length * lh) / 2); const nT = wrapB(X.time[n], Math.floor((colW - cw - gap) / tk)).length;
        tLines.forEach((ln, j) => P.text(cc, ln, tx + ppad + cw + gap, t0 + j * lh, tk, j < nT ? C.cream : C.l4));
        // 입력 방식
        const ix2 = L ? x + colW + gap : x, iy2 = L ? yy : yy + timeH + gap; const ih2 = L ? Math.max(timeH, inH) : inH;
        P.rect(cc, ix2, iy2, colW, ih2, C.n2); P.rect(cc, ix2 + u, iy2 + u, colW - 2 * u, ih2 - 2 * u, C.navy);
        inputPic(cc, inMode, ix2 + ppad, iy2 + Math.floor((ih2 - ip.h) / 2), tk, false);
        const i0 = iy2 + Math.floor((ih2 - iLines.length * lh) / 2); const nI = wrapB(inTxt, Math.floor((colW - ip.w - gap) / tk), true).length;
        iLines.forEach((ln, j) => P.text(cc, ln, ix2 + ppad + ip.w + gap, i0 + j * lh, tk, j < nI ? C.l3 : C.cream, j < nI));
        const my = (L ? yy + Math.max(timeH, inH) : iy2 + inH) + gap;
        mLines.forEach((ln, j) => P.text(cc, ln, x, my + j * lh, tk, C.sk3));
      };
      return R;
    }
    // 그림 배율 후보: 가로 = 칸 폭에 드는 최대, 세로 = 화면 폭의 40% 안
    const mMax = L ? Math.max(1, Math.floor((Math.floor((w - gap * (ns - 1)) / ns) - 2 * ppad) / PW)) : Math.max(1, Math.floor(w * 0.42 / PW));
    let best = null;
    const main = tiers.filter(v => v >= t - 1), small = tiers.filter(v => v < t - 1);
    outer: for (const pass of [main, small]) for (let m = mMax; m >= 1; m--) for (const tk of pass) {
      if (pass === main && m < Math.min(2, mMax) && small.length) continue; // 그림이 1배까지 작아지기 전에 t-2 를 먼저 써 봄
      const r = build(tk, m, m); if (r && r.fits) { best = r; break outer; }
    }
    if (!best) { for (const tk of tiers.slice().reverse()) { best = build(tk, 1, 1); if (best) break; } }
    if (!best) best = { fits: false, tk: t, m: 1, draw: () => { } };
    return best;
  }
})();
