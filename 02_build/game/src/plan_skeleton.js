/* 계획서 v0.2 4.7 의 문항 뼈대(축 점수·피아제·이유 고르기·장 순서)만 옮긴 것.
 * 글은 모두 [더미]. 시뮬레이션(O8)과 #demo5 시험 플레이에 쓴다.
 * 실제 콘텐츠(chapter1.json 등)가 오면 그쪽이 우선이다.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MDG_PLAN_SKELETON = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // 선택지 표기: "A 결2자1 | B 의2" , 피아제: "A het | B 공1자1 aut | C trans"
  function parse(spec) {
    return spec.split('|').map(s => s.trim()).map(s => {
      const m = /^([A-D])\s*(.*)$/.exec(s); const rest = m[2];
      const pg = /(het|aut|trans|skip)/.exec(rest);
      const ch = { key: m[1], axes: rest.replace(/(het|aut|trans|skip)/, '').trim(), label: '[더미] 선택 ' + m[1] };
      if (pg) ch.piaget = pg[1];
      return ch;
    });
  }
  const T = {}, W = {};
  function item(id, type, kid, adult, extra) {
    const o = Object.assign({ type }, extra || {});
    const mk = (spec, mode) => {
      if (!spec) return null;
      const s = typeof spec === 'string' ? { c: spec } : spec;
      const v = { title: '[더미] ' + id + (mode === 'kid' ? ' 어린이' : ' 어른'), situation: '[더미] ' + id + ' 상황 글이 여기에 들어가요.', choices: parse(s.c) };
      if (s.w) v.piaget = { weight: s.w };
      if (s.reason) v.reason = true;
      return v;
    };
    o.kid = mk(kid, 'kid'); o.adult = mk(adult === undefined ? kid : adult, 'adult');
    if (!o.kid) delete o.kid; if (!o.adult) delete o.adult;
    return [id, o];
  }
  const L = [
    // ── 1장
    item('c1-1', 't', 'A 결2자1 | B 의2'),
    item('c1-2', 't', 'A 결2자1 | B 의2덕1'),
    item('c1-3', 't', 'A 결2 | B 의1덕1'),
    item('c1-4', 't', 'A 결2공1 | B 의1공1', 'A 결2 | B 의2공1'),
    item('c1-5', 't', 'A 결2 | B 공2의1'),
    item('c1-6', 't', 'A 덕2결1 | B 돌1의1', 'A 결2 | B 덕2결1 | C 의2'),
    item('c1-7', 't', 'A 결2 | B 의2'),
    item('w1-1', 'w', { c: 'A het | B aut | C trans', w: 2 }),
    item('w1-2', 'w', { c: 'A het | B aut | C trans', w: 2 }, { c: 'A 결2 | B 의1덕1 | C 의2 | D 돌1' }),
    // ── 2장
    item('c2-1', 't', 'A 결2 | B 공2의1'),
    item('c2-2', 't', 'A 돌1덕1 | B 결2'),
    item('c2-3', 't', 'A 자2 | B 결1덕1'),
    item('c2-4', 't', 'A 돌2 | B 결2공1'),
    item('c2-5', 't', 'A 결2 | B 의1공1'),
    item('c2-6', 't', 'A 결1공1 | B 의2덕1'),
    item('c2-7', 't', 'A 결1 | B 돌1 | C 공2'),
    item("c2-4'", 't', 'A 돌2 | B 의1덕1 | C 공2'),
    item("c2-5'", 't', 'A 돌1덕1 | B 결2공1'),
    item("c2-6'", 't', 'A 덕2 | B 자1 | C 공2'),
    item("c2-7'", 't', 'A 결2 | B 의1돌1'),
    item('w2-1', 'w', { c: 'A 의1 het | B 공1자1 aut | C trans', w: 2 }),
    item('w2-2', 'w', { c: 'A het | B aut | C skip', w: 1 }, { c: 'A 공2 | B 결2 | C 자2' }),
    // ── 3장
    item('c3-1', 't', 'A 돌1결1 | B 의2 | C 의1덕1'),
    item('c3-2', 't', { c: 'A 돌1결1 | B 의2 | C 돌1덕1', reason: true }),
    item('c3-3', 't', 'A 덕2의1 | B 결1자2 | C 자1'),
    item('c3-4', 't', 'A 돌2 | B 공1결1자1'),
    item('c3-5', 't', 'A 덕2자1 | B 의1돌1 | C', 'A 결2자1 | B 의1덕1'),
    item('c3-6', 't', 'A 돌1결1 | B 의2'),
    item('c3-7', 't', 'A 돌1의1 | B 자2 | C 자1덕1'),
    item('w3-1', 'w', { c: 'A het | B 공1 aut | C trans', w: 2 }),
    item('w3-2', 'w', { c: 'A het | B aut | C trans', w: 1 }, { c: 'A 결2 | B 덕1자1 | C 결1' }),
    // ── 4장
    item('c4-1', 't', 'A 공2의1 | B 돌1덕1 | C 돌1'),
    item('c4-2', 't', 'A 덕1돌1 | B 의2'),
    item('c4-3', 't', 'A 공1의1 | B 덕1결1 | C 공2돌1'),
    item('c4-4', 't', 'A 공1의1 | B 덕1 | C 돌2'),
    item('c4-5', 't', 'A 의2 | B 돌2 | C 덕2'),
    item('c4-6', 't', 'A 공1의1 | B 돌1결1'),
    item('c4-7', 't', { c: 'A 의2 | B 자1돌1 | C 공2', reason: true }, { c: 'A 의2 | B 자1돌1 | C 공1의1자1', reason: true }),
    item('w4-1', 'w', { c: 'A het | B aut | C trans', w: 1 }, { c: 'A het | B aut | C trans', w: 2 }),
    item('w4-2', 'w', { c: 'A het | B aut | C trans', w: 2 }, { c: 'A 결1공2 | B 자1 | C 돌2' }),
    // ── 5장
    item('c5-1', 't', 'A 결1돌1 | B 덕1공1 | C 덕1결1', 'A 결2 | B 덕1공1'),
    item('c5-2', 't', 'A 공2 | B 결2 | C 자2', 'A 결2 | B 자2 | C 공2'),
    item('c5-3', 't', 'A 돌1결1 | B 의1공1'),
    item('c5-4', 't', 'A 돌1덕1결1 | B 의2', { c: 'A 돌1덕1결1 | B 의2', reason: true }),
    item('c5-5', 't', 'A 돌1의1 | B 결2'),
    item('c5-6', 't', 'A 돌2 | B 결2공1'),
    item('c5-7', 't', 'A 결1 | B 의1자2 | C 돌1공2'),
    item('w5-1', 'w', { c: 'A het | B aut | C trans', w: 2 }, { c: 'A het | B trans | C aut', w: 1 }),
    item('w5-2', 'w', { c: 'A het | B trans | C aut', w: 1 }, { c: 'A 결1 | B 의1덕1 | C 돌1덕1' }),
  ];
  const items = {}; L.forEach(([id, o]) => { items[id] = o; });
  const chapters = [
    { n: 1, sky: 'dusk', seq: ['c1-1', 'c1-2', 'c1-3', 'c1-4', 'c1-5', 'c1-6', 'c1-7', 'w1-1', 'w1-2'] },
    { n: 2, sky: 'evening', seq: ['c2-1', 'c2-2', 'c2-3', { star: 'c2-4', moon: "c2-4'" }, { star: 'c2-5', moon: "c2-5'" }, { star: 'c2-6', moon: "c2-6'" }, { star: 'c2-7', moon: "c2-7'" }, 'w2-1', 'w2-2'] },
    { n: 3, sky: 'night', extraSec: 10, seq: ['c3-1', 'c3-2', 'c3-3', 'c3-4', 'c3-5', 'c3-6', 'c3-7', 'w3-1', 'w3-2'] },
    { n: 4, sky: 'midnight', seq: ['c4-1', 'c4-2', 'c4-3', 'c4-4', 'c4-5', 'c4-6', 'c4-7', 'w4-1', 'w4-2'] },
    { n: 5, sky: 'predawn', seq: ['c5-1', 'c5-2', 'c5-3', 'c5-4', 'c5-5', 'c5-6', 'c5-7', 'w5-1', 'w5-2'] },
  ];
  chapters.forEach(c => { c.title = { kid: '[더미] ' + c.n + '장', adult: '[더미] ' + c.n + '장' }; });
  return { items, chapters };
});
