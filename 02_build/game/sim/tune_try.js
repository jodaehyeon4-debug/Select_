/* 조정 실험(데이터는 바꾸지 않음): 싱어·아리스토텔레스 프로필을 바꿔 보면 원형 플레이가 통과하는지 */
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../src/core.js'), SK = require('../src/plan_skeleton.js');
const ch1 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'chapter1.json'), 'utf8'));
function run(over) {
  const phil = C.DEFAULT_PHILOSOPHERS.map(p => ({ id: p[0], name: p[1], profile: over[p[0]] || p[2] }));
  const D = C.normalizeData({ philosophers: phil, items: SK.items, chapters: SK.chapters.filter(c => c.n > 1), chapterFiles: [ch1] });
  const fails = [];
  ['kid', 'adult'].forEach(mode => ['star', 'moon'].forEach(route => D.philOrder.forEach(pid => {
    const pc = C.center(D.philosophers[pid].profile); const rec = C.newRecord({ mode, forceRoute: route });
    for (let n = 1; n <= 5; n++) { C.chapterItems(D, n, mode, rec.route || 'star').forEach(id => { const v = C.variant(D, id, mode); let b = v.choices[0].key, bv = -1e9; v.choices.forEach(c => { const nn = Math.sqrt(c.axes.reduce((s, x) => s + x * x, 0)) || 1; const d = c.axes.reduce((s, x, i) => s + x * pc[i], 0) / nn; if (d > bv + 1e-9) { bv = d; b = c.key; } }); rec.choices[id] = b; if (v.reason) rec.reasons[id] = 5; }); rec.chapterDone = n; if (n === 1) rec.route = C.decideRoute(D, rec); }
    const t = C.score(D, rec).top1; if (t !== pid) fails.push(`${mode}/${route}/${pid}→${t}`);
  })));
  return fails;
}
const trials = {
  '계획서 값': {},
  '싱어 결 0.90→0.70, 공 0.80→0.95': { singer: [0.70, 0.10, 0.20, 0.10, 0.95, 0.15] },
  '+ 아리스토텔레스 돌 0.45→0.30': { singer: [0.70, 0.10, 0.20, 0.10, 0.95, 0.15], aristotle: [0.30, 0.30, 1.00, 0.30, 0.40, 0.25] },
};
let md = '# 프로필 조정 실험(제안용, 데이터 미변경)\n\n| 실험 | 원형 플레이 실패 |\n|---|---|\n';
for (const k in trials) { const f = run(trials[k]); md += `| ${k} | ${f.length ? f.join(', ') : '없음(40/40)'} |\n`; }
fs.writeFileSync(path.join(__dirname, 'tune_results.md'), md); console.log(md);
