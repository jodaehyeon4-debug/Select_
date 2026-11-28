/* D.LIFE — 컷신 다듬기(담당 2) 공용 '살아 있는 화면' 도우미. 엔진(director.js)은 건드리지 않고 장면의 tick / fxMid 에서 부름.
 *  · 입김(breath): 추운 장면에서 배우 입 앞에 작은 김이 주기적으로 피었다 베이어 디더로 흩어짐. 숨 박자(빠름 = 긴장·헐떡, 느림 = 안도)를 장면이 바꿈.
 *    LIFE.breath(S, id, {every, var, size, col, wind}) 켜기 · LIFE.breath(S, id, null) 끄기(= 숨 참음) · LIFE.exhale(S, id, n) 한 번 크게 내쉼.
 *  · 떨림(shiver): 한 프레임 고리 애니(curl 등)를 불규칙한 fps 로 넘겨 어깨가 들썩이게(눈물 없이). LIFE.shiver(S, id, on).
 *  · 새(birds): LIFE.birds(S, n, y) 하늘을 가로지르는 새(엔진 새 입자를 그대로 씀) — 아침이 왔다는 신호.
 *  사용: 장면 객체에 tick: (S, api) => LIFE.tick(S, api) · fxMid: (c, S, H) => LIFE.draw(c, S, H) (이미 tick/fxMid 가 있으면 그 안에서 같이 부름). */
(function () {
  'use strict';
  const D = window.Director = window.Director || {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function L(S) { return S.life || (S.life = { br: {}, puffs: [], sh: {}, rnd: 11, t: 0 }); }
  function R(l) { l.rnd = (l.rnd * 16807) % 2147483647; return (l.rnd - 1) / 2147483646; } // 결정적 난수(녹화마다 같게)
  function mouth(S, H, a) { // 입 앞(머리 꼭대기 기준): 어린이 +7, 어른 +9 · 앉음·웅크림은 headPos 가 이미 낮춤
    const h = H.headPos(a); const tall = (H.sheet(a.sheet) || {}).height || 29; return { x: h.x + a.dir * (tall > 30 ? 8 : 7), y: h.y + (tall > 30 ? 9 : 7), front: h.x + a.dir * (tall > 30 ? 6 : 5), y0: h.y - 2, y1: h.y + (tall > 30 ? 14 : 12) }; // 검수 v4: 입 앞 2~3칸 띄움
  }
  function spawn(S, H, a, big) {
    const l = L(S); const m = mouth(S, H, a); const n = big ? 7 : 3 + Math.floor(R(l) * 2); const o = l.br[a.id] || {};
    const back = (o.wind || 0) * a.dir < 0; // 맞바람: 김이 입 앞으로 먼저 나갔다가 바람에 밀려 돌아옴(가속), 얼굴 띠에 닿으면 사라짐(표정 위 흰 점 금지)
    for (let i = 0; i < n; i++) l.puffs.push({ x: m.x + a.dir * (R(l) * 2), y: m.y + R(l) * 1.5 - 0.5, vx: back ? a.dir * (0.24 + R(l) * 0.12) * (big ? 1.4 : 1) : a.dir * (0.10 + R(l) * 0.12) * (big ? 1.4 : 1) + (o.wind || 0), ax: back ? o.wind * 0.035 : 0, vy: -0.03 - R(l) * 0.05,
      id: a.id, age: -i * 2, life: (big ? 80 : 44) + R(l) * 20, sz: (big || i === 0) ? 2 : (o.sz || 1), col: o.col || '#EEF2F8', edge: o.edge || null, stage: S.stageId });
  }
  const LIFE = D.LIFE = {
    breath(S, id, o) { const l = L(S); if (!o) { delete l.br[id]; return; } const prev = l.br[id]; l.br[id] = Object.assign({ every: 2200, var: 500, next: prev ? prev.next : 0 }, o); },
    exhale(S, id) { const l = L(S); const a = S.actors[id]; if (!a || !D.api) return; spawn(S, D.api.hk, a, true); if (l.br[id]) l.br[id].next = l.t + l.br[id].every / (1000 / 60); },
    shiver(S, id, on) { const l = L(S); if (on) l.sh[id] = { base: on === true ? 6 : on, next: 0 }; else { delete l.sh[id]; const a = S.actors[id]; if (a) a.fpsOver = null; } },
    birds(S, n, y) { const l = L(S); for (let i = 0; i < (n || 3); i++) S.parts.push({ kind: 'bird', x: -20 - i * 14 - R(l) * 10 + S.cam.x * 0.25, y: (y || 30) + R(l) * 14 - i * 3, vx: 0.22 + R(l) * 0.08, ph: R(l) * 6 }); },
    tick(S, api) {
      const l = L(S); l.t++; const H = api.hk; if (S.skip) { l.puffs.length = 0; return; }
      Object.keys(l.br).forEach(id => { const o = l.br[id], a = S.actors[id]; if (!a || !a.show || a.stage !== S.stageId) return;
        if (l.t >= o.next) { spawn(S, H, a, false); o.next = l.t + (o.every + (R(l) * 2 - 1) * o.var) / (1000 / 60); } });
      Object.keys(l.sh).forEach(id => { const o = l.sh[id], a = S.actors[id]; if (!a) return; if (l.t >= o.next) { a.fpsOver = o.base * (0.6 + R(l) * 0.9); o.next = l.t + 8 + Math.floor(R(l) * 22); } });
      l.puffs = l.puffs.filter(p => { p.age++; if (p.age > 0) { p.x += p.vx; p.y += p.vy; p.vx = p.vx * 0.985 + (p.ax || 0); }
        const a = p.id && S.actors[p.id]; if (a && a.show && a.stage === S.stageId && p.age > 0) { const m = mouth(S, H, a); if (a.dir * (p.x - m.front) < 0 && a.dir * (p.x - m.front) > -12 && p.y > m.y0 && p.y < m.y1) return false; }
        return p.age < p.life; });
    },
    draw(c, S) {
      const l = S.life; if (!l) return;
      l.puffs.forEach(p => { if (p.age < 0 || p.stage !== S.stageId) return; const k = p.age / p.life; const X = S.wx(p.x), Y = S.wy(p.y);
        // 피어오를수록 1칸 → 2칸으로 부풀고, 베이어 문턱으로 성글게 사라짐(평면 알파 금지)
        const s = p.sz + (k > 0.35 ? 1 : 0);
        if (p.edge && k < 0.6) { c.fillStyle = p.edge; for (let i = 0; i < s; i++) if (bay(X + i, Y + s) > k * 1.4) c.fillRect(X + i, Y + s, 1, 1); } // 밝은 배경(눈밭)에서 형태가 읽히게 아래 1칸 그늘
        c.fillStyle = p.col;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (bay(X + i, Y + j) > k * 1.05) c.fillRect(X + i, Y + j, 1, 1); });
    },
  };

  // ───────── 마무리(컷신 v2): 톤 통일 — 앞 팀(담당 1)의 밤 공기·먼지·life 규칙을 뒤 팀 장면(b34·cut4·b45·cut6·엔딩)에도 ─────────
  //  director.js D.play 가 장면을 만든 직후 D.TONE(scene) 을 부름. 표에 있는 장면 단만, 이미 정한 값은 건드리지 않음(중복 없음).
  //   night = 'room' 배경음을 'night'(밤 공기)로 + 차가운 먼지 · warm = 따뜻한 먼지(교실·가게·아침 방) · office = 형광등 먼지(회의실) · lamp = 등불 먼지 · paper = 위에서 본 종이 위 아주 적은 먼지
  //   life:false 인 장면(cut.5 눈길 = 숨 참음 연출이라 숨쉬기를 얹지 않음)은 표에 넣지 않음.
  const MOTE = {
    night: { n: 10, col: '#9EB8E8', y0: 36, y1: 142 }, warm: { n: 14, col: '#FBE3A6', y0: 30, y1: 140 }, office: { n: 12, col: '#E9E4DC', y0: 30, y1: 140 },
    lamp: { n: 10, col: '#FFE1A8', y0: 50, y1: 130 }, paper: { n: 6, col: '#FBE3A6', y0: 20, y1: 170 }, hallK: { n: 8, col: '#FFE1A8', y0: 40, y1: 140 }, officeN: { n: 8, col: '#C3CEDF', y0: 30, y1: 140 },
  };
  const NIGHTK = { night: 1, hallK: 1, officeN: 1 };
  const MORN = { room: 'warm', gk: 'warm', in: 'warm', cls: 'warm', top: 'paper', m: 'warm', r: 'warm' };
  D.TONE_MAP = {
    'dir.b34_seal': { room: 'night', bed: 'night' }, 'dir.b34_seal@adult': { r: 'night' },
    'dir.b34_school': { cls: 'warm' }, 'dir.b34_school@adult': { o: 'office' },
    'dir.b34_kitchen': { hall: 'hallK', room: 'night' }, 'dir.b34_kitchen@adult': { hall: 'officeN' },
    'dir.b34_unseal': { bed: 'night', room: 'night' }, 'dir.b34_unseal@adult': { r: 'night' },
    'dir.cut4': { st4: 'lamp' }, 'dir.cut4@adult': { st4: 'lamp' },
    'dir.b45_end': { room: 'night' }, 'dir.b45_end@adult': { r: 'night' },
    'dir.b45_school': { cls: 'warm' }, 'dir.b45_school@adult': { m: 'office' },
    'dir.b45_night': { room: 'night' }, 'dir.b45_night@adult': { r: 'night' },
    'dir.b45_alley_mom': {}, 'dir.b45_alley_mom@adult': {},
    'dir.cut6': { room: 'warm', top: 'paper' },
  };
  ['dir.end_1', 'dir.end_2', 'dir.end_3', 'dir.end_4_star', 'dir.end_4_moon', 'dir.end_4_lamp', 'dir.end_4_rest'].forEach(id => { D.TONE_MAP[id] = MORN; D.TONE_MAP[id + '@adult'] = MORN; });
  D.TONE = function (sc) {
    const m = D.TONE_MAP[sc.id]; if (!m) return;
    if (sc.life == null) sc.life = true;
    Object.keys(m).forEach(k => { const s = sc.stages && sc.stages[k]; if (!s) return; const kind = m[k];
      if (NIGHTK[kind] && s.ambient === 'room') s.ambient = 'night';
      if (!s.motes && MOTE[kind]) s.motes = Object.assign({}, MOTE[kind]); });
  };
})();
