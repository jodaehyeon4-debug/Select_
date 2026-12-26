/* 선택: 마음이 머무는 갈래 — 덮어 여는 화면 셋: 결과 책자(네 쪽) · 철학자 도감 · 지난 대사
 * 셋 모두 G.topUi 에 그리기 함수를 걸고, 키는 G.topKey, 옆으로 밀기는 P.onSwipe 로 받는다(flow.js 입력 연결에서 먼저 넘겨줌).
 * 글은 이 파일 위쪽 표에 모아 둔다. 어린이판 = 해요체, 어른판 = '-다'. 진단하는 말은 쓰지 않는다. */
(function () {
  'use strict';
  const P = window.PX, C = P.PAL, E = window.MDG_CORE, G = window.MDG_PX;
  const B = P.BOOK = {};

  // ───────── 글 ─────────
  const HEAD = {
    kid: { mind: '내가 자주 붙잡은 마음', att: '내가 살아가는 태도', weak: '내가 약해지는 때', hurt: '마음을 다치기 쉬운 때', same: '너만 그런 게 아니에요', next: '그다음으로 자주 붙잡은 마음', like: '내 걸음과 닮은 사람', ask: '이 사람이라면 이렇게 물었을 거예요', far: '가장 멀리 있던 사람', farSay: '생각이 달라도 틀린 사람은 아니에요. 언젠가 이 사람의 말이 필요한 날도 있을 거예요.', map: '내가 걸어온 선로', slow: '가장 오래 머문 갈림길', fast: '가장 빨리 고른 갈림길', hes: n => '끝까지 고르지 못한 갈림길이 ' + n + '곳 있었어요. 망설인 것도 내가 한 일이에요.', slowSay: '오래 걸린 만큼 마음을 많이 쓴 곳이에요.', few: '아직 고른 이야기가 적어서 어떤 마음을 자주 붙잡았는지 말하기 어려워요. 다음에 끝까지 걸어 보면 이 쪽이 채워질 거예요.', noLike: '아직 닮은 사람을 찾지 못했어요. 고른 이야기가 더 모이면 여기에 얼굴이 나타나요.', sec: '초' },
    adult: { mind: '내가 자주 붙잡은 마음', att: '삶을 대하는 태도', weak: '약해지는 때', hurt: '상처받기 쉬운 때', same: '당신만 그런 것이 아니다', next: '그다음으로 자주 붙잡은 마음', like: '닮은 철학자', ask: '이 사람이라면 이렇게 물었을 것이다', far: '가장 멀리 있던 철학자', farSay: '생각이 다르다고 틀린 사람은 아니다. 언젠가 이 사람의 말이 필요한 날도 온다.', map: '내가 걸어온 선로', slow: '가장 오래 머문 갈림길', fast: '가장 빨리 고른 갈림길', hes: n => '끝내 고르지 못한 갈림길이 ' + n + '곳 있었다. 망설임도 내가 한 일이다.', slowSay: '오래 걸린 만큼 마음을 많이 쓴 곳이다.', few: '고른 이야기가 적어 어떤 마음을 자주 붙잡았는지 말하기 어렵다. 끝까지 걸으면 이 쪽이 채워진다.', noLike: '아직 닮은 철학자를 찾지 못했다. 고른 이야기가 더 모이면 여기에 얼굴이 나타난다.', sec: '초' },
  };
  // 여섯 마음(결과·의무·덕·돌봄·공정·자율) × 네 토막
  const MIND = {
    kid: [
      { name: '많이 구하려는 마음', att: '한 명이라도 더 괜찮아지는 쪽을 찾아요. 급할 때도 전체를 둘러보려고 애써요.', weak: '숫자로 셀 수 없는 일 앞에서는 발이 멈춰요. 적은 쪽에 선 사람의 얼굴이 떠오르면 더 그래요.', hurt: '열심히 따져서 골랐는데 "너는 너무 차갑다"는 말을 들을 때예요.', same: '모두를 구하고 싶었는데 그럴 수 없었던 거예요. 의사도 소방관도 같은 자리에서 오래 아파해요.' },
      { name: '약속을 지키려는 마음', att: '한번 한 말은 지키려고 해요. 아무도 안 볼 때도 스스로 정한 선을 넘지 않으려고 해요.', weak: '규칙끼리 부딪히면 어쩔 줄 모르게 돼요. 어긴 뒤에는 작은 일도 오래 마음에 남아요.', hurt: '나는 지켰는데 다른 사람이 아무렇지 않게 어길 때예요. 나만 바보가 된 것 같아져요.', same: '지키고도 속상한 날은 누구에게나 있어요. 그래도 네가 지킨 약속 덕분에 마음을 놓은 사람이 있어요.' },
      { name: '좋은 사람이 되려는 마음', att: '무엇이 이득인지보다 어떤 내가 되고 싶은지를 먼저 물어요. 어제보다 조금 나은 나를 바라요.', weak: '실수를 한 번 하면 "나는 나쁜 아이인가 봐" 하고 나 전체를 탓하기 쉬워요.', hurt: '착한 마음으로 한 일을 다른 사람이 잘난 척이라고 볼 때예요.', same: '늘 용감하고 늘 친절한 사람은 없어요. 좋은 사람들도 매일 조금씩 연습하고 있어요.' },
      { name: '곁에 있는 사람을 아끼는 마음', att: '사람의 표정을 먼저 봐요. 옳은 말보다 지금 울고 있는 사람 곁에 가는 쪽을 골라요.', weak: '소중한 사람이 걸리면 다른 사람이 잘 안 보여요. 부탁을 거절하는 일도 어려워요.', hurt: '내가 챙겨 준 만큼 상대가 나를 챙기지 않는다고 느낄 때예요. 그런데도 말은 못 하고 참아요.', same: '가까운 사람에게 먼저 마음이 가는 건 이상한 일이 아니에요. 다만 그 "가까운 사람"에 너도 꼭 넣어 주세요.' },
      { name: '모두 공평하기를 바라는 마음', att: '빠진 사람이 없는지 둘러봐요. 내가 그 자리에 있었다면 어땠을지 바꿔서 생각해요.', weak: '누구 편도 들지 못해서 혼자 가운데에 남을 때가 있어요. 딱 맞는 답을 찾느라 지치기도 해요.', hurt: '한쪽 사정만 듣고 정해 버리는 일을 볼 때예요. 내 일이 아니어도 속이 부글부글해요.', same: '세상이 공평하지 않아서 화가 나는 사람은 너 말고도 많아요. 그 화가 규칙을 조금씩 고쳐 왔어요.' },
      { name: '스스로 정하려는 마음', att: '남이 시켜서가 아니라 내가 생각해서 고르고 싶어 해요. 고른 뒤에는 내 일로 받아들여요.', weak: '도와 달라는 말을 잘 못 해요. 잘못되면 전부 내 탓이라고 여기기 쉬워요.', hurt: '내 이야기를 묻지도 않고 누가 대신 정해 버릴 때예요.', same: '혼자 정해야 한다고 느끼는 사람이 참 많아요. 그런데 스스로 고르는 것과 혼자 견디는 것은 달라요.' },
    ],
    adult: [
      { name: '더 많은 쪽을 살피는 마음', att: '한 사람이라도 더 나아지는 쪽을 찾는다. 다급할 때도 전체를 보려고 애쓴다.', weak: '셈할 수 없는 것 앞에서 걸음이 멈춘다. 적은 쪽에 선 사람의 얼굴이 보이면 더 그렇다.', hurt: '오래 따져 내린 결정을 두고 차갑다는 말을 들을 때다.', same: '모두를 구하고 싶었지만 그럴 수 없었던 것이다. 응급실의 의사도 같은 자리에서 오래 아파한다.' },
      { name: '약속을 지키려는 마음', att: '한번 한 말은 지키려고 한다. 보는 사람이 없어도 스스로 그은 선을 넘지 않는다.', weak: '지켜야 할 것끼리 부딪히면 길을 잃는다. 한 번 어긴 일이 오래 마음에 남는다.', hurt: '나는 지켰는데 누군가 아무렇지 않게 어기고도 잘 지낼 때다.', same: '지키고도 손해를 본 날은 누구에게나 있다. 그래도 그 약속 덕분에 마음을 놓은 사람이 있다.' },
      { name: '좋은 사람이 되려는 마음', att: '이득보다 어떤 사람이 되고 싶은지를 먼저 묻는다. 어제보다 조금 나은 자신을 바란다.', weak: '한 번의 실수를 나라는 사람 전체의 흠으로 여기기 쉽다.', hurt: '선의로 한 일이 위선이라는 말로 돌아올 때다.', same: '늘 용감하고 늘 다정한 사람은 없다. 괜찮아 보이는 사람도 날마다 연습하는 중이다.' },
      { name: '곁에 있는 사람을 아끼는 마음', att: '사람의 표정을 먼저 본다. 옳은 말을 하기보다 울고 있는 사람 곁으로 간다.', weak: '소중한 사람이 걸리면 시야가 좁아진다. 부탁을 거절하는 일도 어렵다.', hurt: '내가 돌본 만큼 나를 돌보는 사람이 없다고 느낄 때다. 그런데도 말하지 않고 참는다.', same: '가까운 사람에게 먼저 마음이 가는 것은 흠이 아니다. 다만 돌볼 사람의 목록에 자신도 넣어야 한다.' },
      { name: '모두 공평하기를 바라는 마음', att: '빠진 사람이 없는지 둘러본다. 그 자리에 내가 있었다면 어땠을지 바꾸어 생각한다.', weak: '어느 편도 들지 못해 혼자 가운데에 남는다. 꼭 맞는 답을 찾느라 지치기도 한다.', hurt: '한쪽 말만 듣고 일이 정해지는 것을 볼 때다. 내 일이 아니어도 오래 분하다.', same: '세상이 공평하지 않아 화가 나는 사람은 많다. 그 화가 규칙을 조금씩 고쳐 왔다.' },
      { name: '스스로 정하려는 마음', att: '시켜서가 아니라 생각해서 고르고 싶어 한다. 고른 뒤에는 자기 일로 받아들인다.', weak: '도와 달라는 말을 잘 하지 못한다. 일이 잘못되면 모두 내 탓으로 돌리기 쉽다.', hurt: '내 뜻을 묻지 않고 누군가 대신 정해 버릴 때다.', same: '혼자 정해야 한다고 느끼는 사람이 많다. 그러나 스스로 고르는 것과 혼자 견디는 것은 다르다.' },
    ],
  };
  // 그 사람의 생각을 풀어 쓴 물음(실제로 한 말을 옮긴 것이 아님) — [어린이, 어른]
  const ASK = {
    bentham: ['네가 고른 쪽에서 덜 아프게 된 사람은 모두 몇 명일까?', '그 선택으로 줄어든 고통은 모두 얼마나 되는가?'],
    mill: ['그 선택이 다른 사람의 자유를 빼앗지는 않았을까?', '그 선택은 누군가의 자유를 지나치게 줄이지 않았는가?'],
    singer: ['눈앞에 보이지 않는 사람이었어도 똑같이 골랐을까?', '멀리 있어 보이지 않는 사람이었어도 똑같이 골랐겠는가?'],
    kant: ['모두가 너처럼 골라도 괜찮은 세상이 될까?', '모든 사람이 그 원칙을 따라도 좋은가?'],
    aristotle: ['그 일을 자꾸 되풀이하면 너는 어떤 사람이 될까?', '그 선택을 되풀이하면 어떤 사람이 되겠는가?'],
    confucius: ['가장 가까운 사람에게 먼저 마음을 다했을까?', '가까운 사람에게 먼저 도리를 다했는가?'],
    mencius: ['고르기 전에 마음이 먼저 움찔하지 않았을까?', '고르기 전에 차마 하지 못하는 마음이 일지 않았는가?'],
    rawls: ['네가 가장 힘든 자리에 있었어도 그 규칙이 괜찮았을까?', '가장 불리한 자리에 있었어도 그 규칙에 동의했겠는가?'],
    gilligan: ['그 선택 뒤에 누가 혼자 남지는 않았을까?', '그 선택 뒤에 혼자 남겨진 사람은 없었는가?'],
    sartre: ['누가 시키지 않았어도 그렇게 골랐을까?', '아무 핑계 없이도 그 선택을 내 것이라 말할 수 있는가?'],
  };
  // 도감 소개(한 줄 명사형이라 두 판이 함께 씀)
  const WHO = {
    bentham: '더 많은 사람이 덜 아픈 쪽을 셈해 보자고 한 사람', mill: '행복을 생각하면서도 사람의 자유를 아낀 사람', singer: '멀리 있는 사람과 동물의 아픔도 똑같이 따진 사람', kant: '누구나 똑같이 지킬 수 있는 규칙을 찾은 사람', aristotle: '좋은 사람이 되는 습관을 생각한 사람', confucius: '가까운 사람을 아끼는 마음에서 사랑을 시작한 사람', mencius: '남의 아픔을 차마 지나치지 못하는 마음을 믿은 사람', rawls: '가장 어려운 사람의 자리에서 규칙을 본 사람', gilligan: '서로 아끼고 돌보는 마음의 목소리를 들은 사람', sartre: '스스로 고르고 그 선택을 책임진다고 본 사람',
    foot: '갈라진 선로 이야기를 처음 꺼내 온 세상에 물음을 던진 사람', thomson: '육교와 고리 선로처럼 새로운 갈림길을 만들어 끝까지 따진 사람', greene: '고민할 때 머릿속에서 어떤 일이 일어나는지 살펴본 사람', nozick: '행복한 꿈만 꾸게 해 주는 기계에 들어가겠느냐고 물은 사람', plato: '아무도 보지 않아도 바르게 살아야 하는지 물은 사람', kohlberg: '무엇을 골랐는지보다 왜 골랐는지를 들은 사람', piaget: '아이들과 구슬치기를 하며 규칙을 어떻게 생각하는지 물은 사람', williams: '셈을 잘하는 것만으로는 나다운 선택이 되지 않는다고 본 사람', nagel: '운이 나빠 생긴 결과까지 내 탓인지 물은 사람', duke_she: '아버지의 잘못을 알린 아들이 곧다고 공자에게 자랑한 사람', king: '옳지 않은 법은 숨지 않고 평화롭게 어겨서 바꾸자고 한 사람', ross: '지켜야 할 일이 부딪히면 그때 더 무거운 쪽을 따르자고 한 사람', jonas: '아직 태어나지 않은 사람들까지 책임지자고 한 사람', leguin: '한 아이가 아파야만 행복한 도시 이야기를 쓴 사람',
  };
  const DATES = { aristotle: '기원전 384~322', duke_she: '중국 춘추시대', plato: '기원전 428~348 무렵' };
  const GT = {
    title: '철학자 도감', none: '아직 만나지 못했어요.', noneSay: '이야기 속 갈림길을 지나면 이 자리에 얼굴이 나타나요.', close: '닫기', work: '남긴 책과 글', count: (a, b) => a + '/' + b + '명 만남',
    log: '지난 대사', logPrev: '앞', logNext: '뒤', think: ' (속마음)',
    prev: '앞 쪽', next: '다음 쪽', home: '처음으로', touch: '한 번 더 누르면 처음으로', key: 'Enter를 한 번 더 누르면 처음으로',
  };
  B.TEXT = { HEAD, MIND, ASK, WHO, GT };

  // ───────── 같이 쓰는 그리기 ─────────
  const nameOf = id => (G.D.names && G.D.names[id]) || id;
  const people = id => (G.D.people || {})[id] || {};
  const dates = id => { if (DATES[id]) return DATES[id]; const p = people(id); if (!p.born) return ''; const f = y => Math.abs(y); return p.born < 0 ? '기원전 ' + f(p.born) + '~' + f(p.died) + ' 무렵' : p.born + '~' + (p.died || ''); };
  const works = id => (people(id).works || []).map(w => w.ko).filter(w => /^[『「]/.test(w)).slice(0, 2);
  /** 글 묶음 흘리기: blocks = [{h}|{p}|{gap}], dry 면 높이만 */
  function flow(c, x, y, w, k, blocks, pal) {
    const lh = P.LINE * k, u = P.u; let yy = y;
    blocks.forEach((b, i) => {
      if (b.gap) { yy += b.gap; return; }
      const str = b.h || b.p, bold = !!b.h || b.bold; const ind = b.dot ? 10 * u : 0; const ls = P.wrap(str, Math.floor((w - ind) / k), bold); // dot: 지도 위 네모와 같은 색 표시
      if (b.h && i) yy += 5 * u;
      if (c && b.dot) { const dy = yy + 6 * k - 3 * u; P.rr(c, x, dy, 7 * u, 7 * u, C.navy, u); P.rect(c, x + u, dy + u, 5 * u, 5 * u, b.dot); }
      ls.forEach(ln => { if (c) P.text(c, ln, x + ind, yy, k, b.col || (b.h ? pal.h : pal.p), bold); yy += lh; });
      if (b.h) yy += u;
    });
    return yy - y;
  }
  const scales = t => [t, t - 1, t - 2, t - 3].filter((k, i) => k >= 2 || i === 0);
  const fitK = (h, f) => { const ks = scales(P.t); return ks.find(k => f(k) <= h) || ks[ks.length - 1]; };
  const PAPER = { h: C.l0, p: C.navy }, DARK = { h: C.l2, p: C.cream };
  /** 단추: 이름표 + (왼·오른) 화살표. on = 커서 */
  function button(c, x, y, w, h, label, icon, on, fn, id) {
    const u = P.u, t = P.t, k = Math.ceil(t * 0.6); const iw = icon ? 4 * k + 5 * u : 0; const tw = P.measure(label, true) * t;
    P.rr(c, x, y, w, h, on ? C.l2 : C.n4, u); P.rect(c, x + u, y + u, w - 2 * u, h - 2 * u, C.navy);
    let tx = x + Math.floor((w - tw - iw) / 2); const iy = y + Math.floor((h - 7 * k) / 2);
    if (icon === 'left') { P.icon(c, 'left', tx, iy, k, C.l3); tx += iw; }
    P.text(c, label, tx, y + Math.floor((h - 12 * t) / 2), t, on ? C.l4 : C.cream, true);
    if (icon === 'right') P.icon(c, 'right', tx + tw + 5 * u, iy, k, C.l3);
    P.hit(x, y, w, h, fn, id);
  }
  /** 위에 덮기: 열려 있는 동안 아래 화면의 누르는 칸은 모두 지움 */
  function open(draw, key, swipe) {
    const keep = { ui: G.topUi, key: G.topKey, sw: P.onSwipe }; let res; const done = new Promise(r => { res = r; });
    G.topUi = c => { P.hits = []; try { draw(c); } finally { P.ink = false; } }; G.topKey = key; P.onSwipe = swipe || null;
    return { done, close(v) { G.topUi = keep.ui; G.topKey = keep.key; P.onSwipe = keep.sw; P.a11yButtons([]); res(v); } };
  }
  const veil = (c, col) => P.rect(c, 0, 0, P.cv.width, P.cv.height, col);

  // ───────── ① 결과 책자 ─────────
  /** data = {rec, sc(score), like(철학자 id|null), first(c, box) 첫 쪽 그리기} → '처음으로'를 누르면 끝 */
  B.result = function (data) {
    const { rec, sc, like } = data, D = G.D, mode = rec.mode, H = HEAD[mode], M = MIND[mode]; const mi = mode === 'kid' ? 0 : 1;
    const all = []; for (let n = 1; n <= 5; n++) all.push(E.chapterItems(D, n, rec.mode, rec.route || 'star').filter(id => rec.choices[id]).map(id => ({ id, k: rec.choices[id], v: E.variant(D, id, mode) })).filter(q => q.v));
    const flat = [].concat(...all); const enough = flat.length >= 6;
    const rank = (sc.p || []).map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map(q => q[1]);
    const far = like ? sc.order[sc.order.length - 1] : null;
    const st = { page: 0, dir: 1, t0: P.now, armed: 0, by: 'key' }; const N = 4; let ui = null;
    const label = q => q.k === 'H' ? G.T('hes.label') : G.DF((q.v.choices.find(x => x.key === q.k) || {}).label || '');
    const timed = flat.filter(q => E.isTimed(D, q.id) && rec.times && rec.times[q.id] > 0 && q.k !== 'H').sort((a, b) => rec.times[b.id] - rec.times[a.id]);
    const slow = timed[0] || null, fast = timed.length > 1 ? timed[timed.length - 1] : null; const nHes = flat.filter(q => q.k === 'H').length;

    function title(c, b, str) { // 쪽 머리: 제목 + 가는 줄, 아래 y 를 돌려줌
      const t = P.t, u = P.u; P.text(c, str, b.x + Math.floor((b.w - P.measure(str, true) * t) / 2), b.y, t, C.navy, true); const y = b.y + P.LINE * t + 2 * u;
      P.rect(c, b.x, y, b.w, u, C.pl3); for (let i = 0; i < 3; i++) P.rect(c, b.x + Math.floor(b.w / 2) + (i - 1) * 5 * u - u, y - u, 3 * u, 3 * u, C.l2); return y + 6 * u;
    }
    const empty = (c, b, y, str) => { const k = P.t; const ls = P.wrapBal(str, Math.floor(b.w * 0.8 / k)); let yy = y + Math.floor((b.y + b.h - y - ls.length * P.LINE * k) / 2); ls.forEach(ln => { P.text(c, ln, b.x + Math.floor((b.w - P.measure(ln) * k) / 2), yy, k, C.pl1); yy += P.LINE * k; }); };
    const PG = [
      (c, b) => data.first(c, b),
      (c, b) => { // 내가 자주 붙잡은 마음
        const u = P.u; let y = title(c, b, H.mind); if (!enough) { empty(c, b, y, H.few); return; }
        const m = M[rank[0]], n2 = M[rank[1]]; const L = P.layout === 'L'; const t = P.t;
        const bw = P.measure(m.name, true) * t + 16 * u, bh = 12 * t + 8 * u; const bx = b.x + Math.floor((b.w - bw) / 2);
        P.board(c, bx, y, bw, bh, u); P.text(c, m.name, bx + 8 * u, y + 4 * u, t, C.cream, true, { shadow: C.w0 }); y += bh + 6 * u;
        const foot = H.next + ' : ' + n2.name; const cells = ['att', 'weak', 'hurt', 'same']; const gap = 10 * u; const cw = L ? Math.floor((b.w - gap) / 2) : b.w;
        const pad = 5 * u; const cellH = (k, q) => flow(null, 0, 0, cw - 2 * pad - 3 * u, k, [{ h: H[q] }, { p: m[q] }], PAPER) + 2 * pad;
        const rows = k => L ? [Math.max(cellH(k, 'att'), cellH(k, 'weak')), Math.max(cellH(k, 'hurt'), cellH(k, 'same'))] : cells.map(q => cellH(k, q));
        const footH = k => P.wrap(foot, Math.floor(b.w / k)).length * P.LINE * k; const room = b.y + b.h - y; const nR = L ? 2 : 4;
        const k = fitK(room, q => rows(q).reduce((a, z) => a + z, 0) + nR * 4 * u + footH(q)); const rs = rows(k);
        const spare = Math.max(0, Math.floor((room - rs.reduce((a, z) => a + z, 0) - footH(k)) / (nR + 1))); const g = Math.min(spare, 10 * u);
        y += Math.max(0, Math.floor((spare - g) * (nR + 1) / 2));
        const COL = [C.m2, C.sk1, C.p0, C.l2];
        cells.forEach((q, i) => { const cx = b.x + (L && i % 2 ? cw + gap : 0), r = L ? i >> 1 : i; const cy = y + rs.slice(0, r).reduce((a, z) => a + z, 0) + r * g;
          P.rr(c, cx, cy, cw, rs[r], q === 'same' ? C.l4 : '#F6EAD2', u); P.rect(c, cx, cy + u, 3 * u, rs[r] - 2 * u, COL[i]); flow(c, cx + pad + 3 * u, cy + pad, cw - 2 * pad - 3 * u, k, [{ h: H[q] }, { p: m[q] }], PAPER); });
        flow(c, b.x, y + rs.reduce((a, z) => a + z, 0) + nR * g, b.w, k, [{ p: foot, col: C.pl2 }], PAPER);
      },
      (c, b) => { // 닮은 사람과 멀리 있던 사람
        const u = P.u, t = P.t, L = P.layout === 'L'; const y = title(c, b, H.like); if (!like) { empty(c, b, y, H.noLike); return; }
        const room = b.y + b.h - y; const fk = Math.max(u, Math.min(4 * u, Math.floor((L ? b.w * 0.27 : b.w * 0.36) / 48), Math.floor((L ? room * 0.72 : room * 0.34) / 53)));
        const pw = 40 * fk + 8 * u, ph = 45 * fk + 8 * u; const tx = b.x + pw + 8 * u, tw = b.x + b.w - tx;
        const info = [{ p: nameOf(like), bold: true }, { p: dates(like), col: C.pl2 }];
        const main = [{ p: WHO[like] }, { h: H.ask }, { p: '"' + ASK[like][mi] + '"', bold: true }].concat(works(like).length ? [{ h: GT.work }, { p: works(like).join(', '), col: C.pl1 }] : []);
        const fz = Math.min(L ? 26 * u : 36 * u, Math.max(20 * u, Math.floor(room * 0.2)));
        const farB = [{ h: H.far }, { p: nameOf(far) + ' : ' + WHO[far] }, { p: H.farSay, col: C.pl1 }]; const farH = k => Math.max(fz, flow(null, 0, 0, b.w - fz - 8 * u, k, farB, PAPER)) + 10 * u;
        const topH = k => Math.max(ph + 4 * u, flow(null, 0, 0, tw, k, info.concat(main), PAPER)); // 액자 옆에 모두
        const k = fitK(room, q => topH(q) + farH(q) + 4 * u); const spare = Math.max(0, room - topH(k) - farH(k)); const y0 = y + Math.floor(spare / 3);
        G.portrait(c, b.x, y0, fk, like); flow(c, tx, y0, tw, k, info.concat(main), PAPER);
        const fy = y0 + topH(k) + Math.floor(spare / 3); P.rect(c, b.x, fy, b.w, u, C.pl3); G.thumb(c, b.x, fy + 7 * u, fz, far, false); flow(c, b.x + fz + 8 * u, fy + 6 * u, b.w - fz - 8 * u, k, farB, PAPER);
      },
      (c, b) => { // 걸어온 선로 지도
        const u = P.u, t = P.t; let y = title(c, b, H.map); const L = P.layout === 'L';
        const lab = q => G.DF(q.v.title || q.id) + ' → ' + label(q); const sec = q => ' (' + Math.max(1, Math.round(rec.times[q.id] / 1000)) + H.sec + ')';
        const notes = []; if (slow) { notes.push({ h: H.slow, dot: C.l2 }, { p: lab(slow) + sec(slow) }, { p: H.slowSay, col: C.pl1 }); } if (fast) notes.push({ h: H.fast, dot: C.m3 }, { p: lab(fast) + sec(fast) }); if (nHes) notes.push({ gap: 4 * u }, { p: H.hes(nHes), col: C.pl1 });
        const mw = L && notes.length ? Math.floor(b.w * 0.54) : b.w; const nw = L ? b.w - mw - 10 * u : b.w; const room = b.y + b.h - y;
        const minMap = 5 * (L ? 14 * u : 16 * u); const k = fitK(L ? room : room - minMap - 8 * u, q => flow(null, 0, 0, nw, q, notes, PAPER)); const nh = flow(null, 0, 0, nw, k, notes, PAPER);
        const mapH = L ? room : Math.min(room - nh - 8 * u, 5 * Math.max(34 * u, 4 * P.LINE * t)); const rowH = Math.floor(mapH / 5); const kl = Math.max(2, t - 1); const lw = P.measure('5장', true) * kl + 6 * u;
        const maxN = Math.max(4, ...all.map(a => a.length)); const grow = P.reduced ? 1 : Math.min(1, (P.now - st.t0) / 1100); const COL = [C.l1, C.l0, C.sk1, C.pl1, C.m1];
        all.forEach((list, r) => {
          const cy = y + r * rowH + Math.floor(rowH / 2); const x0 = b.x + lw, step = Math.floor((mw - lw - 6 * u) / maxN); const amp = Math.max(3 * u, Math.min(Math.floor(rowH * 0.27), 12 * u)); const xe = x0 + maxN * step; const xg = x0 + (xe - x0) * grow;
          P.text(c, (r + 1) + '장', b.x, cy - 6 * kl, kl, list.length ? COL[r] : C.pl3, true);
          const yo = q => { if (q.k === 'H') return 0; const i = q.v.choices.findIndex(z => z.key === q.k), n = q.v.choices.length; return n < 2 ? 0 : Math.round(-amp + 2 * amp * i / (n - 1)); };
          for (let xx = x0; xx < xe; xx += 3 * u) P.rect(c, xx, cy, u, u, C.pl3); // 가운데 점선
          let px = x0, py = 0; const pts = list.map((q, i) => ({ q, x: x0 + Math.floor((i + 0.6) * step), y: yo(q) }));
          pts.forEach(p => { const n = Math.max(1, Math.round((p.x - px) / u)); const turn = Math.min(n, Math.ceil(Math.abs(p.y - py) / u)); for (let i = 0; i <= n; i++) { const xx = px + i * u; if (xx > xg) break; const f = turn ? Math.min(1, i / turn) : 1; const yy = cy + Math.round((py + (p.y - py) * f) / u) * u; if (i % 3 === 1) P.rect(c, xx, yy - 2 * u, u, 5 * u, C.s1); P.rect(c, xx, yy - u, u, u, COL[r]); P.rect(c, xx, yy + u, u, u, COL[r]); } px = p.x; py = p.y; });
          pts.forEach(p => { if (p.x > xg) return; const z = p.q === slow || p.q === fast ? 4 : 3; const cx = p.x, yy = cy + p.y; P.rr(c, cx - z * u, yy - z * u, (2 * z + 1) * u, (2 * z + 1) * u, C.navy, u); P.rect(c, cx - (z - 1) * u, yy - (z - 1) * u, (2 * z - 1) * u, (2 * z - 1) * u, p.q === slow ? C.l2 : p.q === fast ? C.m3 : p.q.k === 'H' ? C.cream : COL[r]); });
        });
        if (L && notes.length) { P.rect(c, b.x + mw + 4 * u, y, u, room, C.pl3); flow(c, b.x + mw + 10 * u, y + Math.max(0, Math.floor((room - nh) / 2)), nw, k, notes, PAPER); } else flow(c, b.x, y + mapH + 8 * u, nw, k, notes, PAPER);
      },
    ];
    function go(d) { const n = st.page + d; if (n < 0 || n >= N) return; st.page = n; st.dir = d; st.t0 = P.now; st.armed = 0; P.sfx && P.sfx('page'); sync(); }
    function home(by) { if (st.armed && P.now - st.armed > (by === 'touch' ? 120 : 0)) { P.sfx && P.sfx('confirm'); ui.close(); return; } if (!st.armed) { st.armed = P.now || 1; st.by = by; P.sfx && P.sfx('cursor'); } } // '처음으로'는 되돌릴 수 없어 두 번(15절)
    const last = () => st.page === N - 1; const fwd = by => last() ? home(by) : go(1);
    function sync() { const p = st.page, m = M[rank[0]]; P.a11yButtons([{ label: GT.prev, fn: () => go(-1) }, { label: last() ? GT.home : GT.next, fn: () => fwd('key') }]);
      P.a11ySay(p === 0 ? data.say : p === 1 ? H.mind + '. ' + (enough ? m.name + '. ' + ['att', 'weak', 'hurt', 'same'].map(q => H[q] + '. ' + m[q]).join(' ') : H.few) : p === 2 ? H.like + '. ' + (like ? nameOf(like) + '. ' + WHO[like] + '. ' + ASK[like][mi] + ' ' + H.far + '. ' + nameOf(far) + '. ' + WHO[far] : H.noLike) : H.map + '. ' + (slow ? H.slow + '. ' + G.DF(slow.v.title) + '. ' + label(slow) : '')); }
    ui = open(c => {
      const u = P.u, s = P.s, t = P.t; veil(c, C.n2); if (data.back) data.back(c);
      const m = 2 * s, bh = 12 * t + 12 * u; const w = Math.min(P.W * s - 2 * m, 46 * 12 * t); const x = P.ox + Math.floor((P.W * s - w) / 2), y = P.oy + m, h = P.H * s - 2 * m - bh - 5 * u;
      const e = P.reduced ? 1 : P.ease.out(Math.min(1, (P.now - st.t0) / 260)); const ox = Math.round((1 - e) * st.dir * 30 * u / u) * u;
      P.rr(c, x + 3 * u, y + 3 * u, w, h, C.lb, u); // 뒤쪽 종이들(책 두께)
      for (let i = Math.min(3, N - 1 - st.page); i > 0; i--) { P.rr(c, x + i * u, y + i * u, w, h, C.pl3, u); P.rr(c, x + i * u, y + i * u, w - u, h - u, C.s0, u); }
      c.save(); c.beginPath(); c.rect(x - u, y - u, w + 2 * u, h + 2 * u); c.clip(); c.translate(ox, 0);
      P.rr(c, x - u, y - u, w + 2 * u, h + 2 * u, C.n2, u); P.rect(c, x, y, w, h, C.cream);
      [2, 4].forEach(q => { P.rect(c, x + q * u, y + q * u, w - 2 * q * u, u, C.navy); P.rect(c, x + q * u, y + h - (q + 1) * u, w - 2 * q * u, u, C.navy); P.rect(c, x + q * u, y + q * u, u, h - 2 * q * u, C.navy); P.rect(c, x + w - (q + 1) * u, y + q * u, u, h - 2 * q * u, C.navy); });
      PG[st.page](c, { x: x + 10 * u, y: y + 8 * u, w: w - 20 * u, h: h - 16 * u, t0: st.t0 }); c.restore();
      // 아래 띠: ◀ 앞 쪽 · 쪽 점 · 다음 쪽 ▶
      const by = y + h + 5 * u; const bw = Math.min(Math.floor(w * 0.36), P.measure(GT.next, true) * t + 30 * u);
      if (st.page) button(c, x, by, bw, bh, GT.prev, 'left', false, () => go(-1), 'bookPrev');
      button(c, x + w - bw, by, bw, bh, last() ? GT.home : GT.next, last() ? null : 'right', true, () => fwd(P.ptrKind()), 'bookNext');
      const ds = 4 * u; for (let i = 0; i < N; i++) { const dx = x + Math.floor(w / 2) + Math.round((i - (N - 1) / 2) * 3 * ds) - ds / 2; P.rr(c, dx - u, by + bh / 2 - ds / 2 - u, ds + 2 * u, ds + 2 * u, i === st.page ? C.l3 : C.n4, u); if (i === st.page) P.rect(c, dx, by + bh / 2 - ds / 2, ds, ds, C.l1); }
      if (st.armed) { const tk = Math.max(2, t - 1), msg = st.by === 'key' ? GT.key : GT.touch; const mw2 = P.measure(msg, true) * tk + 10 * u, mh = 12 * tk + 6 * u; P.rr(c, x + w - mw2, by - mh - u, mw2, mh, C.n2, u); P.rect(c, x + w - mw2 + u, by - mh, mw2 - 2 * u, mh - 2 * u, C.l2); P.text(c, msg, x + w - mw2 + 5 * u, by - mh + 2 * u, tk, C.n2, true); }
    }, k => { if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'ShiftTab') go(-1); else if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'Tab') go(1); else if (k === 'Enter') fwd('key'); }, d => go(d));
    B.state = st; sync(); return ui.done;
  };

  // ───────── ② 철학자 도감 ─────────
  const IDS = Object.keys(WHO).filter(id => P.F ? true : true);
  B.meet = ids => { try { const o = G.Store.read(); const m = o.met || (o.met = {}); let ch = false; ids.forEach(id => { if (WHO[id] && !m[id]) { m[id] = 1; ch = true; } }); if (ch) localStorage.setItem('mdg_v1', JSON.stringify(o)); } catch (e) { /* 저장이 안 되는 기기 */ } };
  B.met = () => { // 저장해 둔 만남 + 예전 기록에서 고른 갈림길의 철학자
    const o = G.Store.read(); const m = Object.assign({}, o.met || {});
    Object.values(o.slots || {}).forEach(r => Object.keys((r && r.choices) || {}).forEach(id => { const v = E.variant(G.D, id, r.mode); ((v && v.philosophers) || []).slice(0, 4).forEach(p => { if (WHO[p.id]) m[p.id] = 1; }); }));
    return m;
  };
  B.metText = () => GT.count(Object.keys(B.met()).length, IDS.length);
  B.gallery = function () {
    const met = B.met(); const n = IDS.length; let sel = Math.max(0, IDS.findIndex(id => met[id])); let cols = 6; let ui = null;
    const say = () => { const id = IDS[sel]; P.a11ySay(sel === n ? GT.close : met[id] ? nameOf(id) + '. ' + WHO[id] : GT.none); };
    const to = i => { if (i === sel) return; sel = i; P.sfx && P.sfx('cursor'); say(); };
    ui = open(c => {
      const u = P.u, s = P.s, t = P.t, L = P.layout === 'L', m = 2 * s; veil(c, C.n2);
      const X = P.ox + m, Y = P.oy + m, W = P.W * s - 2 * m, H = P.H * s - 2 * m; P.ink = true; P.win(c, X, Y, W, H);
      const ix = X + 10 * u, iw = W - 20 * u, top = Y + 9 * u, bot = Y + H - 9 * u; const bh = 12 * t + 8 * u; const cw = P.measure(GT.close, true) * t + 20 * u;
      P.text(c, GT.title, ix, top + 4 * u, t, C.l3, true); const cnt = GT.count(Object.keys(met).length, n); const cx0 = ix + P.measure(GT.title, true) * t + 10 * u; P.text(c, cnt, cx0, top + 4 * u, t, C.pl3);
      button(c, ix + iw - cw, top, cw, bh, GT.close, null, sel === n, () => ui.close(), 'galClose');
      const y0 = top + bh + 4 * u; P.rect(c, ix, y0, iw, u, C.pl1); const by = y0 + 6 * u, bh2 = bot - by; const g = 3 * u;
      // 얼굴 칸: 가로는 왼쪽, 세로는 아래
      const gw = L ? Math.floor(iw * 0.52) : iw; const gh = L ? bh2 : Math.floor(bh2 * 0.5); let best = 0; for (let q = 4; q <= 8; q++) { const r = Math.ceil(n / q); const z = Math.min(Math.floor((gw + g) / q) - g, Math.floor((gh + g) / r) - g); if (z > best) { best = z; cols = q; } }
      const rows = Math.ceil(n / cols); const gx = ix + Math.floor((gw - cols * (best + g) + g) / 2), gy = L ? by + Math.floor((gh - rows * (best + g) + g) / 2) : bot - rows * (best + g) + g;
      IDS.forEach((id, i) => { const x = gx + (i % cols) * (best + g), y = gy + Math.floor(i / cols) * (best + g); const on = i === sel;
        if (on) P.rr(c, x - 2 * u, y - 2 * u, best + 4 * u, best + 4 * u, C.l2, u);
        if (met[id]) G.thumb(c, x, y, best, id, on); else { P.rr(c, x, y, best, best, C.n2, u); P.rect(c, x + 2 * u, y + 2 * u, best - 4 * u, best - 4 * u, C.pl0); const k = Math.max(2, t); P.text(c, '?', x + Math.floor((best - P.measure('?', true) * k) / 2), y + Math.floor((best - 12 * k) / 2), k, C.pl2, true); }
        P.hit(x, y, best, best, () => to(i), 'gal' + i); });
      // 소개
      const dx = L ? ix + gw + 10 * u : ix, dw = L ? iw - gw - 10 * u : iw, dh = L ? bh2 : gy - by - 8 * u; const id = IDS[Math.min(sel, n - 1)];
      if (L) P.rect(c, dx - 6 * u, by, u, bh2, C.pl1); else P.rect(c, ix, gy - 6 * u, iw, u, C.pl1);
      if (!met[id]) { flow(c, dx, by + 4 * u, dw, t, [{ h: GT.none }, { p: GT.noneSay, col: C.sk3 }], DARK); return; }
      const bl = [{ h: nameOf(id), col: C.l3 }].concat(dates(id) ? [{ p: dates(id), col: C.pl3 }] : []); const txt = [{ p: WHO[id] + (ASK[id] ? '.' : '.') }].concat(ASK[id] ? [{ h: HEAD.kid.ask }, { p: '"' + ASK[id][0] + '"' }] : []).concat(works(id).length ? [{ h: GT.work }, { p: works(id).join(', '), col: C.sk3 }] : []);
      const fk = Math.max(u, Math.min(4 * u, Math.floor(dw * (L ? 0.42 : 0.38) / 48), Math.floor(dh * (L ? 0.45 : 0.8) / 53))); const pf = G.portrait(c, dx, by, fk, id); const tx = dx + pf.w + 7 * u, tw = dx + dw - tx;
      const side = bl.concat(txt); if (!L) { const k = fitK(dh, q => flow(null, 0, 0, tw, q, side, DARK)); flow(c, tx, by, tw, k, side, DARK); return; }
      flow(c, tx, by + 2 * u, tw, P.measure(nameOf(id).split(' ').sort((a, b) => b.length - a.length)[0], true) * t > tw ? Math.max(2, t - 1) : t, bl, DARK); const ty = by + pf.h + 7 * u; const k = fitK(by + bh2 - ty, q => flow(null, 0, 0, dw, q, txt, DARK)); flow(c, dx, ty, dw, k, txt, DARK);
    }, k => {
      if (k === 'Escape') { ui.close(); return; }
      if (k === 'Enter') { if (sel === n) ui.close(); else to(n); return; } // 얼굴에서 Enter = 닫기 단추로 옮김
      if (k === 'ArrowRight' || k === 'Tab') to((sel + 1) % (n + 1)); else if (k === 'ArrowLeft' || k === 'ShiftTab') to((sel + n) % (n + 1));
      else if (k === 'ArrowDown') to(sel === n ? 0 : sel + cols < n ? sel + cols : n); else if (k === 'ArrowUp') to(sel === n ? n - 1 : sel - cols >= 0 ? sel - cols : n);
    });
    say(); return ui.done;
  };

  // ───────── ③ 지난 대사 ─────────
  const LOG = B.log = [];
  P.logLine = (who, text, think) => { text = String(text || '').replace(/\s*\n\s*/g, ' ').trim(); if (!text) return; const l = LOG[LOG.length - 1]; if (l && l.text === text) return; LOG.push({ who: who ? who + (think ? GT.think : '') : '', text }); if (LOG.length > 120) LOG.shift(); };
  B.backlog = function () {
    let off = 0, page = 1, maxOff = 0, ui = null; // off = 맨 아래에서 올라간 줄 수
    const mv = d => { const n = Math.max(0, Math.min(maxOff, off + d * Math.max(1, page - 1))); if (n !== off) { off = n; P.sfx && P.sfx('page'); } };
    ui = open(c => {
      const u = P.u, s = P.s, t = P.t, m = 2 * s, lh = P.LINE * t; veil(c, C.n2);
      const X = P.ox + m, Y = P.oy + m, W = P.W * s - 2 * m, H = P.H * s - 2 * m; P.ink = true; P.win(c, X, Y, W, H);
      const ix = X + 10 * u, iw = W - 20 * u, top = Y + 9 * u, bot = Y + H - 9 * u, bh = 12 * t + 8 * u; const cw = P.measure(GT.close, true) * t + 20 * u;
      P.text(c, GT.log, ix, top + 4 * u, t, C.l3, true); button(c, ix + iw - cw, top, cw, bh, GT.close, null, true, () => ui.close(), 'logClose');
      const y0 = top + bh + 4 * u; P.rect(c, ix, y0, iw, u, C.pl1); const lines = []; let prev = null;
      LOG.forEach(l => { if (l.who !== prev || !l.who) { if (lines.length) lines.push(null); if (l.who) lines.push({ s: l.who, b: true }); } prev = l.who; P.wrap(l.text, Math.floor((iw - (l.who ? 6 * u : 0)) / t)).forEach(q => lines.push({ s: q, in: !!l.who })); });
      const by = bot - bh; const ly = y0 + 5 * u; page = Math.max(1, Math.floor((by - 4 * u - ly) / lh)); maxOff = Math.max(0, lines.length - page); off = Math.min(off, maxOff);
      const from = Math.max(0, lines.length - page - off); lines.slice(from, from + page).forEach((q, i) => { if (q) P.text(c, q.s, ix + (q.in ? 6 * u : 0), ly + i * lh, t, q.b ? C.l2 : q.in ? C.cream : C.sk3, q.b); });
      const bw = P.measure(GT.logPrev, true) * t + 30 * u; if (off < maxOff) button(c, ix, by, bw, bh, GT.logPrev, 'left', false, () => mv(1), 'logPrev'); if (off > 0) button(c, ix + iw - bw, by, bw, bh, GT.logNext, 'right', false, () => mv(-1), 'logNext');
    }, k => { if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ShiftTab') mv(1); else if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'Tab') mv(-1); else if (k === 'Enter' || k === 'Escape') ui.close(); }, d => mv(-d));
    P.a11yButtons([{ label: GT.close, fn: () => ui.close() }]); P.a11ySay(LOG.slice(-8).map(l => (l.who ? l.who + ': ' : '') + l.text).join('\n')); return ui.done;
  };
})();
