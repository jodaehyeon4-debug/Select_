#!/usr/bin/env node
/* O6 장 코드 시험 30개 + 복원 대조. 사용: node sim/code_tests.js */
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../src/core.js'); const SK = require('../src/plan_skeleton.js');
// 1장은 실제 chapter1.json(있으면), 2~5장은 계획서 뼈대
const ch1p = path.join(__dirname, '..', '..', 'data', 'chapter1.json');
const raw = { items: SK.items, chapters: SK.chapters.filter(c => c.n > 1), chapterFiles: fs.existsSync(ch1p) ? [JSON.parse(fs.readFileSync(ch1p, 'utf8'))] : [] };
if (!raw.chapterFiles.length) raw.chapters = SK.chapters;
const D = C.normalizeData(raw);
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
function playAll(mode, hesP) {
  const rec = C.newRecord({ mode });
  for (let n = 1; n <= 5; n++) {
    C.chapterItems(D, n, mode, rec.route || 'star').forEach(id => {
      const v = C.variant(D, id, mode);
      rec.choices[id] = C.isTimed(D, id) && rnd() < hesP ? 'H' : v.choices[Math.floor(rnd() * v.choices.length)].key;
      if (v.reason) rec.reasons[id] = mode === 'kid' ? [1, 3, 4, 5][Math.floor(rnd() * 4)] : 1 + Math.floor(rnd() * 6);
    });
    rec.chapterDone = n; if (n === 1) rec.route = C.decideRoute(D, rec);
  }
  const list = C.regrabList(D, rec); const it = list[Math.floor(rnd() * list.length)];
  const alt = C.variant(D, it, mode).choices.find(c => c.key !== rec.choices[it]);
  rec.regrab = { item: it, to: alt.key };
  return rec;
}
const res = []; const ok = (name, cond, d) => res.push({ name, ok: !!cond, d: d || '' });
const codes = r => [1, 2, 3, 4, 5].map(n => C.encodeChapter(D, r, n));
const same = (a, b) => JSON.stringify(C.score(D, a).order) === JSON.stringify(C.score(D, b).order) && C.piaget(D, a).band === C.piaget(D, b).band && C.endingBranch(D, a) === C.endingBranch(D, b);
// 1~6 왕복 복원(모드 2 × 3판)
for (let i = 0; i < 6; i++) {
  const r = playAll(i % 2 ? 'adult' : 'kid', 0.1); const cs = codes(r); const back = C.restoreFromCodes(D, cs);
  ok(`왕복 복원 ${i + 1} (${r.mode}/${r.route})`, back.ok && JSON.stringify(back.rec.choices) === JSON.stringify(Object.fromEntries(Object.entries(r.choices).sort())) || (back.ok && Object.keys(r.choices).every(k => back.rec.choices[k] === r.choices[k]) && same(r, back.rec) && back.rec.regrab && back.rec.regrab.item === r.regrab.item && back.rec.regrab.to === r.regrab.to), cs.map(C.prettyCode).join(' / '));
}
const base = playAll('kid', 0.1); const cs = codes(base);
ok('길이: 1~4장 7자, 5장 8자', cs.slice(0, 4).every(c => c.length === 7) && cs[4].length === 8, cs.join(','));
ok('글자: Crockford(I·L·O·U 없음)', cs.join('').split('').every(c => C.B32.indexOf(c) >= 0 && !/[ILOU]/.test(c)));
// 9~13 한 글자 오타 → 검사 실패
for (let i = 0; i < 5; i++) {
  const c = cs[i % 5].split(''); const pos = (i * 3) % c.length; c[pos] = C.B32[(C.B32.indexOf(c[pos]) + 1 + i) % 32];
  const d = C.decodeChapter(D, c.join('')); ok(`오타 ${i + 1}(${i % 5 + 1}장 ${pos + 1}번째)`, !d.ok && (d.err === 'check' || d.err === 'chapter'), d.err);
}
// 14~16 이웃 글자 바꿈
for (let i = 0; i < 3; i++) {
  const c = cs[i].split(''); let p = i + 1; while (c[p] === c[p + 1]) p++; [c[p], c[p + 1]] = [c[p + 1], c[p]];
  const d = C.decodeChapter(D, c.join('')); ok(`이웃 글자 바꿈 ${i + 1}`, !d.ok, d.err || 'ok?');
}
// 17~20 혼동 글자·띄어쓰기·소문자
const withO = cs[0].replace(/0/g, 'O'); ok('O→0 자동 교정', C.decodeChapter(D, withO).ok, withO);
const low = cs[1].toLowerCase(); ok('소문자 허용', C.decodeChapter(D, low).ok);
ok('띄어쓰기·붙임표 허용', C.decodeChapter(D, C.prettyCode(cs[2]).replace(' ', '-')).ok);
ok('I·L→1 교정', C.normalizeCodeInput('IL1') === '111');
// 21~24 순서·섞임
let r = C.restoreFromCodes(D, [cs[1], cs[0]]); ok('순서 틀림(2장 코드를 1칸에)', !r.ok && r.errs[0].err === 'order', JSON.stringify(r.errs));
const adult = playAll('adult', 0.1); const ca = codes(adult);
r = C.restoreFromCodes(D, [cs[0], ca[1]]); ok('어린이·어른 섞임', !r.ok && (r.errs[0].err === 'mode' || r.errs[0].err === 'value'), JSON.stringify(r.errs));
let other = playAll('kid', 0); let tries = 0; while (other.route === base.route && tries++ < 50) other = playAll('kid', 0);
r = C.restoreFromCodes(D, [cs[0], codes(other)[1]]); ok('루트 섞임(다른 판의 2장)', other.route === base.route || (!r.ok && r.errs[0].err === 'route'), JSON.stringify(r.errs || ''));
r = C.restoreFromCodes(D, [cs[0], '', cs[2]]); ok('중간 칸 빔 → 오류', !r.ok, JSON.stringify(r.errs || ''));
// 25~27 길이·문자
ok('너무 짧음', C.decodeChapter(D, 'K7QM2Z').err === 'len');
ok('쓸 수 없는 글자(#)', !C.decodeChapter(D, 'K7QM2Z#').ok);
ok('빈 코드', C.decodeChapter(D, '').err === 'empty');
// 28 1장만 복원 → 다음 장부터
r = C.restoreFromCodes(D, [cs[0]]); ok('1장만 복원 → chapterDone 1, 루트 유지', r.ok && r.rec.chapterDone === 1 && r.rec.route === base.route);
// 29 붙여넣기 추출(36자 이은 종합 코드 + 띄어 쓴 코드)
const ex = C.extractCodes(cs.join('') + '\n' + C.prettyCode(cs[0]) + ' 별명없음\n아무말');
ok('붙여넣기 추출(종합 36자·띄어쓰기)', ex.length === 2 && ex[0].length === 5 && ex[1][0] === cs[0], JSON.stringify(ex));
// 30 전부 망설임 판도 복원 같음
const allH = playAll('kid', 1.0); const back = C.restoreFromCodes(D, codes(allH));
ok('전부 망설임 판 복원 → 결과 같음', back.ok && same(allH, back.rec));
// 무작위 오타 1000회 검출률
let caught = 0; for (let i = 0; i < 1000; i++) { const rr = playAll(i % 2 ? 'adult' : 'kid', 0.1); const n = 1 + (i % 5); const c = C.encodeChapter(D, rr, n).split(''); const p = Math.floor(rnd() * c.length); let ch; do ch = C.B32[Math.floor(rnd() * 32)]; while (ch === c[p]); c[p] = ch; if (!C.decodeChapter(D, c.join('')).ok) caught++; }
const fails = res.filter(x => !x.ok);
let md = `# 장 코드 시험\n\n- 1장 데이터: ${raw.chapterFiles.length ? 'data/chapter1.json' : '뼈대'}, 2~5장: 계획서 뼈대\n- ${res.length}개 중 통과 ${res.length - fails.length}개\n- 무작위 한 글자 오타 1000회 중 검출 ${caught}회\n\n| 결과 | 시험 | 내용 |\n|---|---|---|\n` + res.map(x => `| ${x.ok ? '통과' : '**실패**'} | ${x.name} | ${String(x.d).replace(/\|/g, '/').slice(0, 120)} |`).join('\n') + '\n';
fs.writeFileSync(path.join(__dirname, 'code_results.md'), md); console.log(md);
