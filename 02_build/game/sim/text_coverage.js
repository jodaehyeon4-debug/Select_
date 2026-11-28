#!/usr/bin/env node
/* 1장 범위에서 엔진이 찾는 글 키가 모두 채워졌는지 + 어린이 장면 나눔 단위 검사. index.html 안의 데이터를 그대로 읽는다 */
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../src/core.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const raw = JSON.parse(/<script type="application\/json" id="game-data">([\s\S]*?)<\/script>/.exec(html)[1]);
const D = C.normalizeData(raw);
const miss = [], chunkWarn = [];
const need = (k, m) => { if (!C.lookup(D, k, m)) miss.push(k + '.' + m); };
['kid', 'adult'].forEach(m => {
  need('intro', m); need('open.ch1.base', m);
  ['star', 'moon', 'lamp', 'pause'].forEach(p => need('station.ch1.' + p, m));
  ['pullNotPush', 'pushNotPull'].forEach(v => need('cb.CB1.' + v, m));
  need('chui.1.stationLongest', m); need('chui.1.stationNoTime', m);
  ['star', 'moon'].forEach(r => C.chapterItems(D, 1, m, r).forEach(id => {
    const v = C.variant(D, id, m);
    v.choices.map(c => c.key).concat(C.isTimed(D, id) ? ['H'] : []).forEach(k => need('scene.' + id + '.' + k, m));
    if (!C.isTimed(D, id) && v.piaget && !v.note) miss.push('piagetNote ' + id + '.' + m);
  }));
});
[1, 2, 3].forEach(q => { if (!C.lookup(D, 'teacher.ch1.q' + q, 'teacher')) miss.push('teacher.ch1.q' + q); });
// 어린이 장면: ui.js 와 같은 규칙으로 나눠서 한 화면 3문장 이하인지
const ui = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui.js'), 'utf8');
const splitKo = new Function('return ' + /function splitKo\(p\) \{[\s\S]*?\n  \}\n/.exec(ui)[0].trim())();
let n = 0, maxS = 0, chunks = 0;
Object.keys(D.textIndex).filter(k => /^scene\.c1-|^scene\.w1-/.test(k) && /\.kid$/.test(k) && D.textIndex[k]).forEach(k => {
  n++;
  String(D.textIndex[k]).split(/\n+/).map(x => x.trim()).filter(Boolean).forEach(p => {
    const ss = splitKo(p);
    for (let i = 0; i < ss.length; i += 2) { chunks++; const part = ss.slice(i, i + 2); maxS = Math.max(maxS, part.length); if (part.join(' ').length > 90) chunkWarn.push(k + ': ' + part.join(' ').slice(0, 40) + '…(' + part.join(' ').length + '자)'); }
  });
});
const out = `# 1장 글 채움 검사\n\n- 빠진 키: ${miss.length}개${miss.length ? '\n  - ' + miss.join('\n  - ') : ''}\n- 어린이 결과 장면 ${n}개 → 화면 ${chunks}개(장면당 평균 ${(chunks / n).toFixed(1)}화면), 한 화면 최대 ${maxS}문장\n- 한 화면 90자 넘는 토막: ${chunkWarn.length}개${chunkWarn.length ? '\n  - ' + chunkWarn.join('\n  - ') : ''}\n`;
fs.writeFileSync(path.join(__dirname, 'text_coverage.md'), out); console.log(out);
