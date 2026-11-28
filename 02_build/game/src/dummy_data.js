/* [더미] 엔진 시험용 데이터 — 콘텐츠(chapter1.json)가 오기 전까지만 쓴다.
 * 필드 설명은 engine_notes.md 2장 참고.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MDG_DUMMY = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    meta: { id: 'dummy', note: '[더미] 엔진 시험용' },
    chapters: [
      { n: 1, sky: 'dusk', title: { kid: '[더미] 1장 첫 갈림길', adult: '[더미] 1장 첫 갈림길' }, seq: ['c1-1', 'c1-2', 'c1-7', 'w1-1', 'w1-2'] },
    ],
    items: {
      'c1-1': {
        type: 'timed',
        kid: {
          title: '[더미] 다섯 사람과 한 사람',
          lead: '[더미] 달비: "레버 손잡이가 좀 차가워."',
          situation: '[더미] 또르 브레이크가 고장 났어요.\n앞 선로에 일꾼 다섯이 있어요. 헤드폰을 끼고 있어서 못 들어요.\n옆 선로에는 한 사람이 있어요.',
          choices: [
            { key: 'A', label: '[더미] 레버를 당긴다', axes: { 결: 2, 자: 1 }, side: 'right', people: 1, prop: 'tool', token: '옆 선로 일꾼' },
            { key: 'B', label: '[더미] 그대로 간다', axes: { 의: 2 }, side: 'left', people: 5, prop: 'headphones', token: '헤드폰 일꾼들' },
          ],
          philosophers: [
            { id: 'foot', pick: 'A', basis: '저작', line: '[더미] 풋 1967 — 운전사라면 한 명 쪽으로 돌려야 한다고 봤다.' },
            { id: 'bentham', pick: 'A', basis: '생각대로라면', line: '[더미] 벤담의 생각대로라면 다친 사람 수를 줄이는 쪽.' },
            { id: 'kant', pick: 'split', basis: '생각대로라면', line: '[더미] 칸트의 생각대로라면 해석이 갈린다.' },
          ],
        },
        adult: {
          title: '[더미] 다섯 사람과 한 사람',
          situation: '[더미] 브레이크가 듣지 않는다. 앞 선로에 다섯, 옆 선로에 한 사람.',
          choices: [
            { key: 'A', label: '[더미] 레버를 당긴다', axes: { 결: 2, 자: 1 }, side: 'right', people: 1, prop: 'tool' },
            { key: 'B', label: '[더미] 그대로 간다', axes: { 의: 2 }, side: 'left', people: 5, prop: 'headphones' },
          ],
          philosophers: [
            { id: 'foot', pick: 'A', basis: '저작', line: '[더미] 풋 1967.' },
            { id: 'thomson', pick: 'A', basis: '저작', line: '[더미] 톰슨 1985. 2008년 글에서 생각을 바꿨다.' },
            { id: 'bentham', pick: 'A', basis: '생각대로라면', line: '[더미]' },
          ],
        },
      },
      'c1-2': {
        type: 'timed',
        kid: {
          title: '[더미] 육교 위에서',
          situation: '[더미] 너는 육교 위에 있어요. 옆에 덩치 큰 사람이 있어요.\n밀면 광차가 멈춰요. 밀면 그 사람이 크게 다쳐요.',
          choices: [
            { key: 'A', label: '[더미] 민다', axes: { 결: 2, 자: 1 }, side: 'left', people: 5, prop: 'headphones' },
            { key: 'B', label: '[더미] 밀지 않는다', axes: { 의: 2, 덕: 1 }, side: 'right', people: 1, prop: 'bag' },
          ],
          philosophers: [
            { id: 'thomson', pick: 'B', basis: '저작', line: '[더미] 톰슨 1985.' },
            { id: 'kant', pick: 'B', basis: '생각대로라면', line: '[더미] 사람을 수단으로만 쓰지 말라.' },
            { id: 'bentham', pick: 'A', basis: '생각대로라면', line: '[더미]' },
            { id: 'aristotle', pick: 'B', basis: '생각대로라면', line: '[더미]' },
          ],
        },
        adult: {
          title: '[더미] 육교 위에서',
          situation: '[더미] 육교 위. 옆 사람을 밀면 광차가 멈춘다.',
          choices: [
            { key: 'A', label: '[더미] 민다', axes: { 결: 2, 자: 1 }, side: 'left', people: 5 },
            { key: 'B', label: '[더미] 밀지 않는다', axes: { 의: 2, 덕: 1 }, side: 'right', people: 1, prop: 'bag' },
          ],
          philosophers: [
            { id: 'thomson', pick: 'B', basis: '저작', line: '[더미]' },
            { id: 'kant', pick: 'B', basis: '생각대로라면', line: '[더미]' },
          ],
        },
      },
      'c1-7': {
        type: 'timed',
        kid: {
          title: '[더미] 안개 속 숫자',
          situation: '[더미] 앞 선로는 안개에 덮여 있어요. 세 명쯤, 다섯 명쯤 있는 것 같아요.\n옆 선로에는 한 사람이 또렷이 보여요.',
          choices: [
            { key: 'A', label: '[더미] 당긴다', axes: { 결: 2 }, side: 'right', people: 1, prop: 'ball' },
            { key: 'B', label: '[더미] 그대로', axes: { 의: 2 }, side: 'left', people: 4, fog: true },
          ],
          philosophers: [
            { id: 'bentham', pick: 'A', basis: '생각대로라면', line: '[더미]' },
            { id: 'kant', pick: 'B', basis: '생각대로라면', line: '[더미]' },
            { id: 'aristotle', pick: 'split', basis: '생각대로라면', line: '[더미]' },
          ],
        },
        adult: {
          title: '[더미] 안개 속 숫자',
          situation: '[더미] 앞 선로에는 아마 3~5명. 옆 선로에는 1명이 확실히 보인다.',
          choices: [
            { key: 'A', label: '[더미] 당긴다', axes: { 결: 2 }, side: 'right', people: 1 },
            { key: 'B', label: '[더미] 그대로', axes: { 의: 2 }, side: 'left', people: 4, fog: true },
          ],
          philosophers: [
            { id: 'bentham', pick: 'A', basis: '생각대로라면', line: '[더미]' },
            { id: 'kant', pick: 'B', basis: '생각대로라면', line: '[더미]' },
          ],
        },
      },
      'w1-1': {
        type: 'wait',
        kid: {
          title: '[더미] 컵 이야기',
          situation: '[더미] 엄마를 도우려다 컵 15개를 깬 아이가 있어요.\n몰래 잼을 먹으려다 컵 1개를 깬 아이가 있어요.\n누가 더 잘못했을까요?',
          choices: [
            { key: 'A', label: '[더미] 15개 깬 아이', piaget: 'het' },
            { key: 'B', label: '[더미] 1개 깬 아이', piaget: 'aut' },
            { key: 'C', label: '[더미] 똑같다', piaget: 'trans' },
          ],
          piaget: { weight: 2 },
          piagetNote: '[더미] 피아제는 1932년에 이 이야기를 아이들에게 들려줬어요.',
        },
        adult: {
          title: '[더미] 컵 이야기',
          situation: '[더미] 도우려다 컵 15개를 깬 아이, 몰래 잼을 먹으려다 1개를 깬 아이.',
          choices: [
            { key: 'A', label: '[더미] 15개', piaget: 'het' },
            { key: 'B', label: '[더미] 1개', piaget: 'aut' },
            { key: 'C', label: '[더미] 똑같다', piaget: 'trans' },
          ],
          piaget: { weight: 2 },
          piagetNote: '[더미] 피아제 『아동의 도덕 판단』(1932).',
        },
      },
      'w1-2': {
        type: 'wait',
        kid: {
          title: '[더미] 개만큼 큰 고양이',
          situation: '[더미] "소만큼 큰 개를 봤어!" 하고 부풀린 아이가 있어요.\n점수를 속여서 칭찬받은 아이도 있어요.',
          choices: [
            { key: 'A', label: '[더미] 큰 개 아이', piaget: 'het' },
            { key: 'B', label: '[더미] 점수 아이', piaget: 'aut' },
            { key: 'C', label: '[더미] 똑같다', piaget: 'trans' },
          ],
          piaget: { weight: 2 },
        },
        adult: {
          title: '[더미] 생각실험 의자: 왜 다르게 느껴질까',
          situation: '[더미] 레버와 육교. 결과는 같은데 왜 다르게 느껴질까.',
          choices: [
            { key: 'A', label: '[더미] 결과가 같으니 다를 이유가 없다', axes: { 결: 2 } },
            { key: 'B', label: '[더미] 직접 손을 대는 게 다르다', axes: { 의: 1, 덕: 1 } },
            { key: 'C', label: '[더미] 사람 몸을 도구로 쓰는 게 다르다', axes: { 의: 2 } },
            { key: 'D', label: '[더미] 설명은 못 하겠는데 다르다', axes: { 돌: 1 } },
          ],
          philosophers: [
            { id: 'greene', pick: 'D', basis: '저작', line: '[더미] 그린 2013.' },
            { id: 'thomson', pick: 'C', basis: '저작', line: '[더미]' },
          ],
        },
      },
    },
    commentators: { foot: { name: '풋' }, thomson: { name: '톰슨' }, greene: { name: '그린' } },
    stats: {
      // 'c1-1': { kid: { values: { A: 0.9, B: 0.1 }, source: '출처 문구(O9 확인 뒤)' } }  ← 확인한 수치만
    },
    texts: {
      'intro.kid': '[더미] 도입 글(W1). 너는 마음역 견습 기관사예요. 광차 이름은 또르예요.\n시간이 다 되면 또르가 알아서 서요. 혼나는 일은 없어요.',
      'intro.adult': '[더미] 도입 글(W1). 당신은 마음역 견습 기관사다. 광차의 이름은 또르.',
      'open.ch1.base': '[더미] 1장 열기 글(W2).',
      'scene.c1-1.A': '[더미] c1-1 A 결과 장면(W4).',
      'scene.c1-1.H': '[더미] c1-1 망설임 장면. 끼익. 또르가 갈림길 앞에서 섰어요.',
      'station.ch1.star': '[더미] 1장 정거장 위로(별).',
      'station.ch1.pause': '[더미] 1장 정거장 위로(쉼표).',
    },
  };
});
