#!/usr/bin/env node
/* O8 채점 엔진 시뮬레이션.
 * 사용: node sim/sim.js [데이터.json]   (없으면 계획서 뼈대 src/plan_skeleton.js 사용)
 * 결과: sim/results.md, sim/results.json
 */
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../src/core.js');
const SK = require('../src/plan_skeleton.js');

const argPath = process.argv[2];
let raw;
if (argPath) raw = JSON.parse(fs.readFileSync(argPath, 'utf8'));
else {
  const ch1p = path.join(__dirname, '..', '..', 'data', 'chapter1.json');
  raw = { items: SK.items, chapters: SK.chapters };
  if (fs.existsSync(ch1p)) { raw.chapters = SK.chapters.filter(c => c.n > 1); raw.chapterFiles = [JSON.parse(fs.readFileSync(ch1p, 'utf8'))]; }
}
const D = C.normalizeData(raw);
const maxCh = Math.max(...D.chapters.map(c => c.n));

let seed = 20261119;
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const out = { source: argPath || (raw.chapterFiles ? '1장 data/chapter1.json + 2~5장 계획서 뼈대' : 'plan_skeleton(계획서 v0.2 4.7)'), chapters: maxCh, tests: [] };
let fails = 0;
function check(name, ok, detail) { out.tests.push({ name, ok: !!ok, detail }); if (!ok) fails++; }

// ── 플레이어 만들기
function play(mode, chooser, opts) {
  opts = opts || {};
  const rec = C.newRecord({ mode, forceRoute: opts.route || null });
  for (let n = 1; n <= maxCh; n++) {
    const ids = C.chapterItems(D, n, mode, rec.route || 'star');
    ids.forEach(id => {
      const v = C.variant(D, id, mode);
      rec.choices[id] = chooser(v, id, rec);
      if (v.reason) rec.reasons[id] = opts.reason ? opts.reason(v, id) : (1 + Math.floor(rnd() * (mode === 'kid' ? 4 : 6)));
    });
    rec.chapterDone = n;
    if (n === 1) rec.route = C.decideRoute(D, rec);
  }
  return rec;
}
const KID_REASONS = [1, 3, 4, 5];
function protoChooser(pid, centered) {
  const prof = D.philosophers[pid].profile; const pc = centered ? C.center(prof) : prof;
  return v => {
    let best = v.choices[0].key, bv = -Infinity;
    v.choices.forEach(c => { const d = c.axes.reduce((s, x, i) => s + x * pc[i], 0) / (Math.sqrt(c.axes.reduce((s, x) => s + x * x, 0)) || 1); if (d > bv + 1e-9) { bv = d; best = c.key; } });
    if (v.piaget && v.choices.every(c => c.axes.every(x => x === 0))) return v.choices.find(c => v.piaget[c.key] === 'auto') ? v.choices.find(c => v.piaget[c.key] === 'auto').key : best;
    return best;
  };
}

// ── 1. 원형 플레이 10 × 2모드 × 2루트
const proto = [];
['kid', 'adult'].forEach(mode => ['star', 'moon'].forEach(route => D.philOrder.forEach(pid => {
  const rec = play(mode, protoChooser(pid, true), { route, reason: () => 5 });
  const sc = C.score(D, rec);
  proto.push({ mode, route, pid, top1: sc.top1, top2: sc.top2, cos: +sc.sims[pid].toFixed(3) });
})));
const protoFail = proto.filter(p => p.top1 !== p.pid);
check('원형 플레이: 40판 모두 그 철학자가 1위', protoFail.length === 0, protoFail.length ? protoFail.map(p => `${p.mode}/${p.route}/${p.pid}→${p.top1}`).join(', ') : '40/40');

// ── 2. 무작위 10,000회
function randChooser(hesP) { return (v, id) => (C.isTimed(D, id) && rnd() < hesP) ? 'H' : v.choices[Math.floor(rnd() * v.choices.length)].key; }
const dist = {}; const routeCnt = { kid: { star: 0, moon: 0 }, adult: { star: 0, moon: 0 } }; const endCnt = {}; const piagetCnt = {};
const N = 10000;
for (let i = 0; i < N; i++) {
  const mode = i % 2 ? 'adult' : 'kid';
  const rec = play(mode, randChooser(0.06));
  const sc = C.score(D, rec);
  dist[mode] = dist[mode] || {}; dist[mode][sc.top1] = (dist[mode][sc.top1] || 0) + 1;
  routeCnt[mode][rec.route]++;
  const e = C.endingBranch(D, rec, sc); endCnt[e] = (endCnt[e] || 0) + 1;
  const pg = C.piaget(D, rec).band; piagetCnt[mode + ':' + pg] = (piagetCnt[mode + ':' + pg] || 0) + 1;
}
['kid', 'adult'].forEach(mode => {
  const d = dist[mode]; const tot = N / 2;
  const missing = D.philOrder.filter(p => !d[p]);
  const over = Object.keys(d).filter(k => d[k] / tot > 0.20);
  check(`무작위 ${tot}회(${mode}): 10유형 모두 나옴`, missing.length === 0, missing.length ? '안 나온 유형: ' + missing.join(', ') : 'OK');
  check(`무작위 ${tot}회(${mode}): 어느 유형도 20% 이하`, over.length === 0, Object.keys(d).sort((a, b) => d[b] - d[a]).map(k => `${k} ${(100 * d[k] / tot).toFixed(1)}%`).join(', '));
  const sr = routeCnt[mode].star / tot;
  check(`루트 비율(${mode}) 4:6~6:4`, sr >= 0.4 && sr <= 0.6, `별길 ${(100 * sr).toFixed(1)}% / 달길 ${(100 - 100 * sr).toFixed(1)}% (경계 ${C.routeThreshold(D)})`);
});
out.random = { dist, routeCnt, endCnt, piagetCnt };

// ── 3. 축 최대 점수 비율 13~22%
const balance = [];
['kid', 'adult'].forEach(mode => ['star', 'moon'].forEach(route => {
  const rec = C.newRecord({ mode, route, chapterDone: maxCh });
  const { M } = C.rawScores(D, rec, C.playedItems(D, rec));
  const tot = M.reduce((a, b) => a + b, 0);
  const share = M.map(x => tot ? x / tot : 0);
  const bad = share.map((s, i) => [C.AXES[i], s]).filter(([, s]) => s < 0.13 || s > 0.22);
  balance.push({ mode, route, M, share: share.map(s => +(100 * s).toFixed(1)) });
  check(`축 균형(${mode}/${route}) 13~22%`, bad.length === 0, C.AXES.map((a, i) => `${a} ${(100 * share[i]).toFixed(1)}%`).join(' '));
}));
out.balance = balance;

// ── 4. 피아제 경계·모르겠다 제외·가중치 6 미만
(function () {
  const mini = C.normalizeData({
    items: {
      'w9-1': { type: 'wait', kid: { choices: [{ key: 'A', piaget: 'het' }, { key: 'B', piaget: 'aut' }, { key: 'C', piaget: 'trans' }, { key: 'D', piaget: 'skip' }], piaget: { weight: 5 } } },
      'w9-2': { type: 'wait', kid: { choices: [{ key: 'A', piaget: 'het' }, { key: 'B', piaget: 'aut' }, { key: 'C', piaget: 'trans' }], piaget: { weight: 5 } } },
    },
    chapters: [{ n: 1, seq: ['w9-1', 'w9-2'] }],
  });
  const P = (a, b) => C.piaget(mini, C.newRecord({ mode: 'kid', chapterDone: 1, choices: { 'w9-1': a, 'w9-2': b } }));
  // r = 0.7 경계: (B=1·5 + ? ) 맞추기 어려우니 가중치 직접 조합
  const r1 = P('B', 'C'); check('피아제: 자율1+옮겨0.5 → r=0.75 자율', r1.band === 'auto' && Math.abs(r1.r - 0.75) < 1e-9, JSON.stringify(r1));
  const r2 = P('C', 'C'); check('피아제: r=0.5 옮겨 가는 중', r2.band === 'trans', JSON.stringify(r2));
  const r3 = P('A', 'C'); check('피아제: r=0.25 타율', r3.band === 'het', JSON.stringify(r3));
  const r4 = P('D', 'B'); check("피아제: '모르겠다'는 분모에서 빠짐 → 가중치 5(<6) '아직 적음'", r4.band === 'few' && r4.weight === 5, JSON.stringify(r4));
  const edge = C.normalizeData({ items: { a: { type: 'wait', kid: { choices: [{ key: 'A', piaget: 'het' }, { key: 'B', piaget: 'aut' }, { key: 'C', piaget: 'trans' }], piaget: { weight: 3 } } }, b: { type: 'wait', kid: { choices: [{ key: 'A', piaget: 'het' }, { key: 'B', piaget: 'aut' }, { key: 'C', piaget: 'trans' }], piaget: { weight: 7 } } } }, chapters: [{ n: 1, seq: ['a', 'b'] }] });
  const E = (a, b) => C.piaget(edge, C.newRecord({ mode: 'kid', chapterDone: 1, choices: { a, b } }));
  const e1 = E('A', 'B'); check('피아제 경계: r=0.70 정확히 → 자율', e1.band === 'auto', e1.r.toFixed(3));
  const e2 = E('B', 'A'); check('피아제 경계: r=0.30 → 타율', e2.band === 'het', e2.r.toFixed(3));
  const e3 = C.piaget(edge, C.newRecord({ mode: 'kid', chapterDone: 1, choices: { a: 'C', b: 'A' } })); // 1.5/10 = .15
  check('피아제: r=0.15 → 타율', e3.band === 'het', e3.r.toFixed(3));
  const edge2 = C.normalizeData({ items: { a: { type: 'wait', kid: { choices: [{ key: 'A', piaget: 'het' }, { key: 'B', piaget: 'aut' }], piaget: { weight: 2 } } }, b: { type: 'wait', kid: { choices: [{ key: 'A', piaget: 'het' }, { key: 'B', piaget: 'aut' }], piaget: { weight: 3 } } }, c: { type: 'wait', kid: { choices: [{ key: 'A', piaget: 'het' }, { key: 'B', piaget: 'aut' }], piaget: { weight: 5 } } } }, chapters: [{ n: 1, seq: ['a', 'b', 'c'] }] });
  const e4 = C.piaget(edge2, C.newRecord({ mode: 'kid', chapterDone: 1, choices: { a: 'A', b: 'A', c: 'B' } })); // hmm .5
  const e5 = C.piaget(edge2, C.newRecord({ mode: 'kid', chapterDone: 1, choices: { a: 'B', b: 'B', c: 'A' } })); // .5
  const e6 = C.piaget(edge2, C.newRecord({ mode: 'kid', chapterDone: 1, choices: { a: 'B', b: 'A', c: 'A' } })); // .2
  const e7 = C.piaget(edge2, C.newRecord({ mode: 'kid', chapterDone: 1, choices: { a: 'A', b: 'B', c: 'A' } })); // .3
  const e8 = C.piaget(edge2, C.newRecord({ mode: 'kid', chapterDone: 1, choices: { a: 'B', b: 'A', c: 'B' } })); // .7
  check('피아제 경계: 0.5/0.5/0.2/0.3/0.7', [e4, e5, e6, e7, e8].map(x => x.band).join() === 'trans,trans,het,het,auto', [e4, e5, e6, e7, e8].map(x => x.r.toFixed(2) + x.band).join(' '));
  // 실제 데이터 기준: 모두 자율 / 모두 타율
  ['kid', 'adult'].forEach(mode => {
    const allAut = play(mode, v => v.piaget ? (v.choices.find(c => v.piaget[c.key] === 'auto') || v.choices[0]).key : v.choices[0].key, { reason: () => 6 });
    const allHet = play(mode, v => v.piaget ? (v.choices.find(c => v.piaget[c.key] === 'het') || v.choices[0]).key : v.choices[0].key, { reason: () => 1 });
    const a = C.piaget(D, allAut), h = C.piaget(D, allHet);
    check(`피아제(${mode}) 전부 자율 → 자율, 전부 타율 → 타율, 총 가중치`, a.band === 'auto' && h.band === 'het', `자율 r=${a.r && a.r.toFixed(2)} 가중치 ${a.weight} / 타율 r=${h.r && h.r.toFixed(2)} (계획: 어린이 18·어른 12, 어린이 이유는 4지)`);
  });
})();

// ── 5. 특별한 경우
['kid', 'adult'].forEach(mode => {
  const all = play(mode, (v, id) => C.isTimed(D, id) ? 'H' : v.choices[0].key);
  const sc = C.score(D, all);
  check(`전부 망설임(${mode}): 쉼표 엔딩·망설임 많음`, C.endingBranch(D, all, sc) === 'pause' && C.hesBand(D, sc.hes) === 'many', `hes=${sc.hes}, top1=${sc.top1}`);
  const allH = C.newRecord({ mode, chapterDone: maxCh });
  C.playedItems(D, allH).forEach(id => { allH.choices[id] = C.isTimed(D, id) ? 'H' : null; });
  const sc2 = C.score(D, allH);
  check(`대합실 포함 축 점수 0(${mode}): '아직 그리는 중' 특별 결과`, sc2.special === 'drawing', `top1=${sc2.top1}`);
  // 동점 처리: 같은 기록을 두 번 → 같은 순위(결정적)
  const r = play(mode, randChooser(0.05)); const s1 = C.score(D, r).order.join(), s2 = C.score(D, JSON.parse(JSON.stringify(r))).order.join();
  check(`순위 결정성(${mode})`, s1 === s2, '');
});
// 동점 깨기 시험: 같은 프로필의 철학자 둘 → 일치 문항 수 → 고정 순서
(function () {
  const t = C.normalizeData({
    philosophers: [{ id: 'x', name: 'X', profile: [1, 0, 0, 0, 0, 0] }, { id: 'y', name: 'Y', profile: [1, 0, 0, 0, 0, 0] }],
    items: { 'c1-1': { type: 'timed', kid: { choices: [{ key: 'A', axes: '결2' }, { key: 'B', axes: '의2' }], philosophers: [{ id: 'y', pick: 'A' }] } } },
    chapters: [{ n: 1, seq: ['c1-1'] }],
  });
  const rec = C.newRecord({ mode: 'kid', chapterDone: 1, choices: { 'c1-1': 'A' } });
  const o = C.score(t, rec).order;
  check('동점: 판단 일치 문항 수가 많은 쪽이 앞', o.indexOf('y') < o.indexOf('x'), o.slice(0, 3).join(','));
})();

// ── 6. 엔딩 갈래 분포
check('엔딩 갈래 4종이 무작위에서 모두 나옴(쉼표 제외 가능)', ['star', 'moon', 'lamp'].every(k => endCnt[k]), JSON.stringify(endCnt));


// ── 7. 분기 경계 훑기(무작위, 망설임 6%)
const sweep = {};
[2, 3, 4, 5].forEach(th => {
  const save = D.config.routeThreshold; D.config.routeThreshold = th; const cnt = { kid: 0, adult: 0 };
  for (let i = 0; i < 4000; i++) { const mode = i % 2 ? 'adult' : 'kid'; const rec = C.newRecord({ mode }); C.chapterItems(D, 1, mode, 'star').forEach(id => { const v = C.variant(D, id, mode); rec.choices[id] = C.isTimed(D, id) && rnd() < 0.06 ? 'H' : v.choices[Math.floor(rnd() * v.choices.length)].key; }); rec.chapterDone = 1; if (C.decideRoute(D, rec) === 'star') cnt[mode]++; }
  sweep[th] = { kid: +(cnt.kid / 20).toFixed(1), adult: +(cnt.adult / 20).toFixed(1) }; D.config.routeThreshold = save;
});
out.routeSweep = sweep;

// ── 8. 조사·변수·조건식·콜백 단위 시험
const J = [['칸트', '이', '칸트가'], ['벤담', '이', '벤담이'], ['밀', '으로', '밀로'], ['길리건', '으로', '길리건으로'], ['공자', '과', '공자와'], ['맹자', '은', '맹자는'], ['롤스', '을', '롤스를'], ['컵 15', '이', '컵 15가'], ['컵 13', '이', '컵 13이'], ['사르트르', '이에요', '사르트르예요'], ['별', '아', '별아']];
const jf = J.filter(([w, j, e]) => C.josa(w, j) !== e);
check('조사 자동 처리 11건', !jf.length, jf.map(([w, j, e]) => `${w}+${j}→${C.josa(w, j)}(기대 ${e})`).join(', ') || 'OK');
const f1 = C.fill('{p1|이} 먼저 왔다. {p2|과} 함께 있었다. 끝.', { p1: '칸트', p2: '' });
check('빈 변수 문장 통째로 빼기', f1 === '칸트가 먼저 왔다. 끝.', f1);
const f2 = C.fill('"{nick|아}, 잘 잤어?" 달비가 말했다.', { nick: '별' });
check('따옴표 안 변수·호격', f2 === '"별아, 잘 잤어?" 달비가 말했다.', f2);
const rr = C.newRecord({ mode: 'kid', route: 'star', choices: { 'c1-1': 'A', 'c1-2': 'B', 'c2-4': 'A' }, chapterDone: 2 });
const cx = C.makeCtx(D, rr, { ch: 2, pattern: 'star' });
check('Cond 객체: pick·answered·differ·all·any·not', C.evalCond({ all: [{ pick: { 'c1-1': 'A' } }, { answered: ['c1-1', 'c1-2'] }, { differ: ['c1-1', 'c1-2'] }, { any: [{ pattern: 'moon' }, { route: 'star' }] }, { not: { mode: 'adult' } }] }, cx), '');
const cb1 = C.callbackFor(D, rr, { slot: 'station.cb', ch: 1 }, { ch: 1 }, true);
check('CB1: 레버는 당기고 육교는 안 밂 → pullNotPush', cb1 && cb1.key === 'cb.CB1.pullNotPush', JSON.stringify(cb1));
check('같은 콜백은 한 번만', !C.callbackFor(D, rr, { slot: 'station.cb', ch: 1 }, { ch: 1 }, true), '');
const r6 = C.newRecord({ mode: 'kid', cbUsed: ['CB1', 'CB2', 'CB3', 'CB4', 'CB5', 'CB8'], route: 'star', choices: { 'w1-1': 'B', 'w5-2': 'A' } });
check('한 판 6개 넘으면 콜백 안 나옴(엔딩 제외)', !C.callbackFor(D, Object.assign(r6, { mode: 'adult' }), { slot: 'result.piaget' }, {}, false) && !!C.callbackFor(D, r6, { slot: 'ending.dalbi' }, {}, false), '');
const D2 = C.normalizeData({ chapterFiles: raw.chapterFiles || [], items: raw.chapterFiles ? {} : SK.items, chapters: raw.chapterFiles ? [] : SK.chapters.slice(0, 1), modules: [{ id: 'scene.c1-1.A.kid', mode: 'kid', slot: 'scene', cond: { item: 'c1-1', choice: 'A' }, text: '{tokSaved|이} 고개를 들었어요.' }, { id: 'x', mode: 'kid', slot: 'station.comfort', cond: { ch: 1, pattern: 'pause' }, prio: 2, text: 'P' }, { id: 'y', mode: 'kid', slot: 'station.comfort', cond: null, text: 'D' }] });
const rk = C.newRecord({ mode: 'kid' });
const pk = C.pickText(D2, 'scene', C.makeCtx(D2, rk, { item: 'c1-1', choice: 'A' }), ['scene.c1-1.A'], 'FB');
check('글 고르기: 키 → 모듈 id', pk.text.indexOf('고개') >= 0, pk.id);
check('글 고르기: 슬롯+조건(prio) → 기본 모듈', C.pickText(D2, 'station.comfort', C.makeCtx(D2, rk, { ch: 1, pattern: 'pause' }), ['station.ch1.pause'], 'FB').text === 'P' && C.pickText(D2, 'station.comfort', C.makeCtx(D2, rk, { ch: 1, pattern: 'star' }), ['nokey'], 'FB').text === 'D', '');
check('글 고르기: 아무것도 없으면 fallback', C.pickText(D2, 'none', C.makeCtx(D2, rk, {}), ['nokey'], 'FB').text === 'FB', '');
check('screenLint: 첫 낱말 겹침·괜찮 2회 잡기', C.screenLint(['또르가 섰다.', '또르가 웃었다. 괜찮아.', '괜찮아.']).length >= 2, C.screenLint(['또르가 섰다.', '또르가 웃었다. 괜찮아.', '괜찮아.']).join(' / '));

out.proto = proto;
out.summary = { fails, total: out.tests.length };
fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(out, null, 1));
let md = `# 채점 시뮬레이션 결과\n\n- 데이터: ${out.source}\n- 시험 ${out.tests.length}개 중 통과 ${out.tests.length - fails}개\n\n| 결과 | 시험 | 내용 |\n|---|---|---|\n`;
out.tests.forEach(t => { md += `| ${t.ok ? '통과' : '**실패**'} | ${t.name} | ${(t.detail || '').toString().replace(/\|/g, '/')} |\n`; });
md += `\n## 무작위 분포\n\n` + ['kid', 'adult'].map(m => `- ${m}: ` + Object.entries(dist[m]).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / (N / 2)).toFixed(1)}%`).join(', ')).join('\n');
md += `\n- 엔딩: ${JSON.stringify(endCnt)}\n- 피아제: ${JSON.stringify(piagetCnt)}\n`;
md += `\n## 2장 분기 경계 훑기(별길 비율 %, 1장 무작위)\n\n| 경계 n | 어린이 | 어른 |\n|---|---|---|\n` + Object.keys(sweep).map(k => `| ${k} | ${sweep[k].kid} | ${sweep[k].adult} |`).join('\n') + '\n';
md += `\n## 원형 플레이 실패 목록\n\n` + (protoFail.length ? protoFail.map(p => `- ${p.mode}/${p.route} ${p.pid} → 1위 ${p.top1} (자기 cos ${p.cos})`).join('\n') : '- 없음') + '\n';
md += `\n## 축 최대 점수 비율\n\n| 모드/루트 | ` + C.AXES.join(' | ') + ' |\n|---|' + C.AXES.map(() => '---').join('|') + '|\n' + balance.map(b => `| ${b.mode}/${b.route} | ` + b.share.map(s => s + '%').join(' | ') + ' |').join('\n') + '\n';
fs.writeFileSync(path.join(__dirname, 'results.md'), md);
console.log(md);
process.exitCode = 0;
