/* 선택: 마음이 머무는 갈래 — 엔진 코어 (DOM 없음, node 와 브라우저 공용)
 * 채점(O5) · 분기(4.5) · 장 코드(O6) · 조립형 글 조각 선택기(4.12) · 콜백(4.12.4)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MDG_CORE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ───────────────────────── 축 ─────────────────────────
  const AXES = ['결', '의', '덕', '돌', '공', '자'];
  const AXIS_ALIASES = {
    결: 0, res: 0, result: 0, util: 0, consequence: 0, gyeol: 0,
    의: 1, duty: 1, rule: 1, deon: 1, ui: 1,
    덕: 2, virtue: 2, deok: 2,
    돌: 3, care: 3, dol: 3,
    공: 4, fair: 4, justice: 4, gong: 4,
    자: 5, free: 5, liberty: 5, autonomy: 5, ja: 5,
  };
  const AXIS_NAMES = {
    kid: ['많이 구하기', '약속·규칙 지키기', '좋은 사람 되기', '가까운 사람 챙기기', '모두에게 공평하게', '스스로 정하기'],
    adult: ['결과·공리', '의무·규칙', '덕·성품', '돌봄·관계', '공정·계약', '자유·스스로 정하기'],
  };
  // 묶음: 별(결·공) 달(돌·덕) 등불(의·자)
  const GROUPS = { star: [0, 4], moon: [3, 2], lamp: [1, 5] };
  const GROUP_ORDER = ['moon', 'star', 'lamp'];

  const DEFAULT_PHILOSOPHERS = [
    ['bentham', '벤담', [1.00, 0.10, 0.05, 0.10, 0.30, 0.15]],
    ['mill', '밀', [0.80, 0.35, 0.35, 0.20, 0.50, 0.75]],
    ['singer', '싱어', [0.70, 0.10, 0.20, 0.10, 0.95, 0.15]],        // 11/19 승인: 결 0.90→0.70, 공 0.80→0.95
    ['kant', '칸트', [0.05, 1.00, 0.35, 0.05, 0.55, 0.40]],
    ['aristotle', '아리스토텔레스', [0.30, 0.30, 1.00, 0.30, 0.40, 0.25]], // 11/19 승인: 돌 0.45→0.30
    ['confucius', '공자', [0.10, 0.70, 0.65, 0.80, 0.20, 0.05]],
    ['mencius', '맹자', [0.25, 0.20, 0.85, 0.95, 0.35, 0.15]],
    ['rawls', '롤스', [0.30, 0.45, 0.15, 0.15, 1.00, 0.35]],
    ['gilligan', '길리건', [0.20, 0.05, 0.30, 1.00, 0.30, 0.40]],
    ['sartre', '사르트르', [0.20, 0.05, 0.25, 0.30, 0.25, 1.00]],
  ];

  const DEFAULT_CONFIG = {
    routeThreshold: 3,          // 1장 시간제한 7문항 기준(11/19 승인: 4→3). 문항 수가 다르면 비례 조정
    routeThresholdBase: 7,
    timeBase: { kid: 30, adult: 20 },
    slowFactor: 2,
    endingCommaHes: 6,          // 전체 망설임 ≥ 6 → 쉼표 엔딩
    chapterCommaHes: 3,         // 장 망설임 ≥ 3 → 쉼표 패턴
    hesBands: [0, 1, 6],        // 0 / 1~5 / 6+
    piaget: { aut: 0.70, het: 0.40, minWeight: 6 },
    flatEps: 0.06,              // 중심화 벡터 길이가 이보다 작으면 '아직 그리는 중'
    cbMaxPerPlay: 6,
    regrabAt: 5,
  };

  // ───────────────────── 데이터 정규화(어댑터) ─────────────────────
  function toAxisVec(a) {
    const v = [0, 0, 0, 0, 0, 0];
    if (!a) return v;
    if (Array.isArray(a)) { for (let i = 0; i < 6; i++) v[i] = +a[i] || 0; return v; }
    if (typeof a === 'string') { // "결2자1" 또는 "결2 자1"
      const re = /(결|의|덕|돌|공|자)\s*(-?\d+(?:\.\d+)?)/g; let m;
      while ((m = re.exec(a))) v[AXIS_ALIASES[m[1]]] += +m[2];
      return v;
    }
    for (const k in a) { const i = AXIS_ALIASES[k]; if (i != null) v[i] += +a[k] || 0; }
    return v;
  }

  const PIAGET_ALIASES = { het: 'het', heteronomous: 'het', 타율: 'het', aut: 'auto', auto: 'auto', autonomous: 'auto', 자율: 'auto', trans: 'trans', transition: 'trans', mid: 'trans', '옮겨 가는 중': 'trans', skip: 'skip', exclude: 'skip', 제외: 'skip', unknown: 'skip' };

  const SIDE = { L: 'left', R: 'right', C: 'center', left: 'left', right: 'right', center: 'center' };
  const DEFAULT_NAMES = {
    foot: '풋', thomson: '톰슨', greene: '그린', nozick: '노직', plato: '플라톤', socrates: '소크라테스', kohlberg: '콜버그', piaget: '피아제',
    constant: '콩스탕', taurek: '토렉', williams: '윌리엄스', nagel: '네이글', shegong: '섭공', sheGong: '섭공', ye: '섭공', duke_she: '섭공', euthyphro: '에우티프론',
    marx: '마르크스', king: '킹', thoreau: '소로', ross: '로스', jonas: '요나스', leguin: '르 귄', le_guin: '르 귄', james: '제임스',
    moralmachine: '모럴 머신 연구진', awad: '모럴 머신 연구진', hauser: '하우저 연구진',
  };

  function normChoice(c, i) {
    const key = (c.key || c.id || c.choice || 'ABCD'[i]).toString().toUpperCase();
    const out = Object.assign({}, c);
    out.key = key;
    out.label = c.label || c.text || c.title || '';
    out.axes = toAxisVec(c.axes || c.score || c.scores || c.axis);
    out.side = SIDE[c.go || c.side] || null;
    out.sub = c.hint || c.sub || null;
    const pg = c.piaget || c.stage;
    out.piaget = pg ? (PIAGET_ALIASES[pg] || pg) : null;
    return out;
  }

  function normVariant(v, base) {
    if (!v) return null;
    const out = Object.assign({}, base || {}, v);
    out.choices = (v.choices || v.options || (base && base.choices) || []).map(normChoice);
    // 상황: string[][](화면 × 문장) | string | string[]
    const sit = v.situation != null ? v.situation : (v.text || '');
    if (Array.isArray(sit)) out.pages = sit.map(pg => Array.isArray(pg) ? pg : [pg]);
    else out.pages = [String(sit).split(/\n+/).filter(Boolean)];
    out.situation = out.pages.map(pg => pg.join(' ')).join('\n');
    // 피아제: piagetWeight + choice.piaget  |  piaget:{weight, A:'het'..}
    const pw = v.piagetWeight != null ? v.piagetWeight : (v.piaget && typeof v.piaget === 'object' ? v.piaget.weight : null);
    const pmap = v.piaget && typeof v.piaget === 'object' ? v.piaget : {};
    out.choices.forEach(c => { if (!c.piaget && pmap[c.key]) c.piaget = PIAGET_ALIASES[pmap[c.key]] || pmap[c.key]; });
    if (pw != null || out.choices.some(c => c.piaget)) {
      out.piaget = { weight: +pw || 1 };
      out.choices.forEach(c => { if (c.piaget) out.piaget[c.key] = c.piaget; });
    } else out.piaget = null;
    out.note = v.piagetNote || v.explain || null;
    out.philosophers = (v.philosophers || v.phil || []).map(p => ({
      id: p.who || p.id || p.pid,
      pick: Array.isArray(p.pick) ? p.pick.join('|') : (p.pick || p.choice || p.judge || '').toString(),
      basis: p.tag || p.basis || '', line: p.line || p.text || p.reason || '', source: p.src || p.source || p.ref || '', fact: p.fact || null,
    }));
    out.reason = !!(v.reasonSet || v.reason || v.reasonPick || v.askReason);
    out.statKeys = Array.isArray(v.stats) ? v.stats : [];
    out.cbHook = v.cbHook || [];
    // 선로 위 인물: tracks {L,R,C} 가 없으면 선택지(side·people·prop)에서 만든다
    if (v.tracks) {
      out.tracks = {};
      Object.keys(v.tracks).forEach(k => { const t = v.tracks[k]; if (t) out.tracks[SIDE[k] || k] = Object.assign({}, t); });
    }
    return out;
  }

  function addItem(D, id, mode, obj, chapterN) {
    const kind = (obj.kind || obj.type || '').toString();
    const it = D.items[id] || (D.items[id] = { id, chapter: chapterN || +((/^[cw](\d)/.exec(id) || [])[1]) || 0, type: null, kid: null, adult: null });
    it.type = it.type || (/^w$|wait|대합실|piaget|chair/.test(kind) || (!kind && /^w/.test(id)) ? 'wait' : 'timed');
    const v = normVariant(obj);
    v.kind = it.type === 'timed' ? 'timed' : (obj.sub || (v.piaget ? 'piaget' : 'chair'));
    v.route = obj.route || 'both';
    it[mode] = v;
  }

  /** 여러 모양의 원본 데이터를 엔진 형식으로 맞춘다. 기준은 data/schema.md(mdg-chapter/1) */
  function normalizeData(raw) {
    raw = raw || {};
    const D = { raw };
    D.config = Object.assign({}, DEFAULT_CONFIG, raw.config || {});
    const facts = raw.facts || {};
    const people = Object.assign({}, facts.people || {}, raw.people || {});
    // 철학자 10명(결과 유형)
    const plist = raw.philosophers || DEFAULT_PHILOSOPHERS.map(p => ({ id: p[0], name: p[1], profile: p[2] }));
    D.philosophers = {}; D.philOrder = [];
    (Array.isArray(plist) ? plist : Object.keys(plist).map(k => Object.assign({ id: k }, plist[k]))).forEach(p => {
      const id = Array.isArray(p) ? p[0] : p.id;
      const prof = Array.isArray(p) ? p[2] : toAxisVec(p.profile || p.vector);
      D.philosophers[id] = { id, name: Array.isArray(p) ? p[1] : (p.name || id), profile: prof, symbol: p.symbol || p.badge || '' };
      D.philOrder.push(id);
    });
    DEFAULT_PHILOSOPHERS.forEach(p => { if (!D.philosophers[p[0]]) { D.philosophers[p[0]] = { id: p[0], name: p[1], profile: p[2] }; D.philOrder.push(p[0]); } });
    // 이름: facts.people → 기본 이름표
    D.names = Object.assign({}, DEFAULT_NAMES);
    Object.keys(D.philosophers).forEach(id => { D.names[id] = D.philosophers[id].name; });
    Object.keys(raw.commentators || {}).forEach(id => { const c = raw.commentators[id]; D.names[id] = (c && (c.name && (c.name.ko || c.name))) || D.names[id] || id; });
    D.fullNames = {};
    Object.keys(people).forEach(id => {
      const pp = people[id]; const nm = pp && pp.name && (pp.name.ko || pp.name); if (!nm) return;
      D.fullNames[id] = nm;
      if (!DEFAULT_NAMES[id] && !D.philosophers[id]) { const parts = String(nm).trim().split(/\s+/); D.names[id] = parts.length > 1 && !/연구진|조사/.test(nm) ? parts[parts.length - 1] : nm; }
    });
    D.people = people;
    D.statsFacts = Object.assign({}, facts.stats || {});
    D.tokens = Object.assign({}, raw.tokens || {});
    D.items = {}; D.chapters = []; D.texts = Object.assign({}, raw.texts || {});
    // (가) 옛 형식: items {id:{kid,adult}} + chapters[{n, seq}]
    const items = raw.items && !Array.isArray(raw.items.kid) ? raw.items : (raw.dilemmas || raw.questions || {});
    (Array.isArray(items) ? items : Object.keys(items).map(k => Object.assign({ id: k }, items[k]))).forEach(it => {
      const shared = Object.assign({}, it); delete shared.kid; delete shared.adult;
      ['kid', 'adult'].forEach(m => {
        const src = it[m] ? Object.assign({}, shared, it[m]) : (it.choices && !(it.modes && it.modes.indexOf(m) < 0) ? shared : null);
        if (src) addItem(D, it.id, m, src, it.chapter);
      });
    });
    (raw.chapters || []).forEach(ch => D.chapters.push(Object.assign({}, ch, { n: +(ch.n || ch.no || ch.chapter || ch.ch || ch.id), seq: ch.seq || ch.order || [] })));
    // (나) schema.md 장 파일: {ch, sky, title, ui, tokens, items:{kid:[], adult:[]}}
    const files = (raw.chapterFiles || []).slice();
    if (raw.items && Array.isArray(raw.items.kid)) files.push(raw);
    files.forEach(cf => {
      const n = +cf.ch;
      Object.assign(D.tokens, cf.tokens || {});
      const seq = { kid: [], adult: [] };
      ['kid', 'adult'].forEach(m => (cf.items[m] || []).forEach(obj => {
        addItem(D, obj.id, m, obj, n);
        seq[m].push(obj.route && obj.route !== 'both' ? { id: obj.id, route: obj.route } : obj.id);
      }));
      Object.keys(cf.ui || {}).forEach(k => { const u = cf.ui[k]; if (u && typeof u === 'object') Object.keys(u).forEach(m => { D.texts['chui.' + n + '.' + k + '.' + m] = u[m]; }); else D.texts['chui.' + n + '.' + k] = u; });
      const c = { n, sky: cf.sky, title: cf.title, seq, extraSec: cf.extraSec, timeBase: cf.timeBase };
      const i = D.chapters.findIndex(x => x.n === n); if (i >= 0) D.chapters[i] = c; else D.chapters.push(c);
    });
    D.chapters.sort((a, b) => a.n - b.n);
    // 피아제 가중치가 없는 피아제 문항 보정은 하지 않음(데이터 그대로)
    D.modules = (raw.modules || []).slice();
    // 글 찾아보기 표: texts 사전 + 모듈 id
    D.textIndex = Object.assign({}, D.texts);
    D.modules.forEach(m => { if (m && m.id && m.text != null && m.text !== '') D.textIndex[m.id] = m.text; });
    D.stats = raw.stats || raw.publicStats || {};
    D.reasons = raw.reasons || null;
    const cbs = raw.callbacks && (Array.isArray(raw.callbacks) ? raw.callbacks : raw.callbacks.callbacks);
    D.callbacks = (cbs && cbs.length ? cbs : DEFAULT_CALLBACKS).slice().sort((a, b) => (+a.prio || cbNum(a.id)) - (+b.prio || cbNum(b.id)));
    return D;
  }
  function cbNum(id) { return +(String(id).replace(/\D/g, '')) || 99; }

  function chapterOf(D, n) { return D.chapters.find(c => c.n === n) || null; }
  function hasChapter(D, n) { return !!chapterOf(D, n); }

  /** 장 n 의 문항 id 목록(모드·루트 반영). seq 원소: 'c1-1' | {id, route} | {star:'c2-4', moon:"c2-4'"} | {kid, adult} */
  function chapterItems(D, n, mode, route) {
    const ch = chapterOf(D, n); if (!ch) return [];
    let seq = ch.seq;
    if (!Array.isArray(seq)) seq = seq[mode] || seq.both || [];
    route = route || 'star';
    const out = [];
    seq.forEach(e => {
      let id = e;
      if (e && typeof e === 'object') {
        if (e.id) id = (!e.route || e.route === 'both' || e.route === route) ? e.id : null;
        else if (e.star || e.moon) id = e[route] || null;
        else id = e[mode] || e.both || null;
      }
      if (id && D.items[id] && D.items[id][mode] && out.indexOf(id) < 0) out.push(id);
    });
    return out;
  }
  function variant(D, id, mode) { const it = D.items[id]; return it ? it[mode] : null; }
  function isTimed(D, id) { const it = D.items[id]; return !!it && it.type === 'timed'; }

  // ───────────────────────── 기록 ─────────────────────────
  function newRecord(o) {
    return Object.assign({
      v: 1, nick: '', mode: 'kid', speed: 'normal', tts: false, room: '',
      route: null, forceRoute: null, chapterDone: 0,
      choices: {}, reasons: {}, times: {}, regrab: null, cbUsed: [], updated: 0, restored: false,
    }, o || {});
  }

  function playedItems(D, rec, uptoCh) {
    const ids = []; const last = uptoCh == null ? rec.chapterDone : uptoCh;
    for (let n = 1; n <= last; n++) chapterItems(D, n, rec.mode, rec.route || 'star').forEach(id => ids.push(id));
    return ids;
  }

  // ───────────────────────── 채점(O5) ─────────────────────────
  function addv(a, b, s) { for (let i = 0; i < 6; i++) a[i] += b[i] * (s == null ? 1 : s); return a; }
  function center(v) { const m = v.reduce((x, y) => x + y, 0) / v.length; return v.map(x => x - m); }
  function norm(v) { return Math.sqrt(v.reduce((s, x) => s + x * x, 0)); }
  function cosine(a, b) { const na = norm(a), nb = norm(b); if (na < 1e-12 || nb < 1e-12) return 0; let d = 0; for (let i = 0; i < a.length; i++) d += a[i] * b[i]; return d / (na * nb); }

  function choiceObj(v, key) { return v && v.choices.find(c => c.key === key); }

  /** 원점수·최대점수 (문항 목록 기준) */
  function rawScores(D, rec, ids) {
    const P = [0, 0, 0, 0, 0, 0], M = [0, 0, 0, 0, 0, 0];
    ids.forEach(id => {
      const v = variant(D, id, rec.mode); if (!v) return;
      const mx = [0, 0, 0, 0, 0, 0];
      v.choices.forEach(c => { for (let k = 0; k < 6; k++) mx[k] = Math.max(mx[k], c.axes[k]); });
      addv(M, mx);
      const c = choiceObj(v, rec.choices[id]);
      if (c) addv(P, c.axes);
    });
    return { P, M, p: P.map((x, k) => M[k] > 0 ? x / M[k] : 0) };
  }

  function pickMatches(pick, key) {
    if (!pick || !key || key === 'H') return false;
    return pick.toUpperCase().split(/[|,/ ]|또는|or/).map(s => s.trim()).filter(Boolean).indexOf(key) >= 0;
  }

  /** 종합 채점. opts.ids 로 범위를 줄일 수 있음(장별 레이더, 미리보기) */
  function score(D, rec, opts) {
    opts = opts || {};
    const ids = opts.ids || playedItems(D, rec);
    const { P, M, p } = rawScores(D, rec, ids);
    const pc = center(p);
    let hes = 0; ids.forEach(id => { if (rec.choices[id] === 'H') hes++; });
    const sims = {}; const agree = {};
    D.philOrder.forEach(pid => {
      sims[pid] = cosine(pc, center(D.philosophers[pid].profile));
      let a = 0;
      ids.forEach(id => { const v = variant(D, id, rec.mode); if (!v) return; (v.philosophers || []).forEach(ph => { if (ph.id === pid && pickMatches(ph.pick, rec.choices[id])) a++; }); });
      agree[pid] = a;
    });
    const order = D.philOrder.slice().sort((x, y) => {
      const d = sims[y] - sims[x];
      if (Math.abs(d) > 1e-9) return d;
      if (agree[y] !== agree[x]) return agree[y] - agree[x];
      return D.philOrder.indexOf(x) - D.philOrder.indexOf(y);
    });
    const flat = norm(pc) < D.config.flatEps || P.every(x => x === 0);
    const groups = groupScores(P, M);
    return {
      P, M, p, pc, hes, sims, agree, order,
      top1: flat ? 'drawing' : order[0], top2: flat ? null : order[1],
      special: flat ? 'drawing' : null,
      bars: Object.fromEntries(D.philOrder.map(id => [id, (sims[id] + 1) / 2])),
      groups, answered: ids.filter(id => rec.choices[id] != null).length, total: ids.length,
    };
  }

  function groupScores(P, M) {
    const g = {};
    for (const k in GROUPS) {
      const ps = GROUPS[k].reduce((s, i) => s + P[i], 0), ms = GROUPS[k].reduce((s, i) => s + M[i], 0);
      g[k] = ms > 0 ? ps / ms : 0;
    }
    return g;
  }
  function topGroup(g, tieFallback) {
    let best = null, bv = -1, tie = false;
    GROUP_ORDER.forEach(k => { if (g[k] > bv + 1e-9) { best = k; bv = g[k]; tie = false; } else if (Math.abs(g[k] - bv) <= 1e-9) tie = true; });
    if (tie && tieFallback) return tieFallback;
    return best;
  }
  /** 1·2위 관계: same / near / far */
  function relation(D, a, b) {
    if (!a || !b || !D.philosophers[a] || !D.philosophers[b]) return 'near';
    const ga = topGroup(groupScores(D.philosophers[a].profile, [1, 1, 1, 1, 1, 1]));
    const gb = topGroup(groupScores(D.philosophers[b].profile, [1, 1, 1, 1, 1, 1]));
    if (ga === gb) return 'same';
    const far = { star: 'moon', moon: 'star', lamp: null };
    return far[ga] === gb ? 'far' : (cosine(center(D.philosophers[a].profile), center(D.philosophers[b].profile)) < -0.2 ? 'far' : 'near');
  }
  function groupOfPhil(D, id) { return D.philosophers[id] ? topGroup(groupScores(D.philosophers[id].profile, [1, 1, 1, 1, 1, 1])) : null; }

  // ─────────────────────── 장 패턴 · 분기 ───────────────────────
  function chapterHes(D, rec, n) { return chapterItems(D, n, rec.mode, rec.route || 'star').filter(id => rec.choices[id] === 'H').length; }

  function chapterPattern(D, rec, n, memo) {
    memo = memo || {};
    if (memo[n]) return memo[n];
    const ids = chapterItems(D, n, rec.mode, rec.route || 'star');
    let pat;
    if (ids.filter(id => rec.choices[id] === 'H').length >= D.config.chapterCommaHes) pat = 'pause';
    else {
      const { P, M } = rawScores(D, rec, ids);
      const prev = n > 1 ? chapterPattern(D, rec, n - 1, memo) : 'moon';
      pat = topGroup(groupScores(P, M), prev === 'pause' ? (n > 1 ? lastNonComma(D, rec, n - 1, memo) : 'moon') : prev);
      if (P.every(x => x === 0)) pat = prev === 'pause' ? lastNonComma(D, rec, n - 1, memo) : prev;
    }
    memo[n] = pat; return pat;
  }
  function lastNonComma(D, rec, n, memo) { for (let k = n; k >= 1; k--) { const p = chapterPattern(D, rec, k, memo); if (p !== 'pause') return p; } return 'moon'; }

  function routeThreshold(D) {
    const ids = D.chapters.length ? chapterItems(D, 1, 'kid', 'star').filter(id => isTimed(D, id)) : [];
    const n = ids.length || D.config.routeThresholdBase;
    if (n === D.config.routeThresholdBase) return D.config.routeThreshold;
    return Math.max(1, Math.round(D.config.routeThreshold * n / D.config.routeThresholdBase));
  }
  /** 분기①: 1장 시간제한 문항 중 결 2점 선택 수 n ≥ 경계 → 별길 */
  function decideRoute(D, rec) {
    if (rec.forceRoute) return rec.forceRoute;
    const ids = chapterItems(D, 1, rec.mode, 'star').filter(id => isTimed(D, id));
    let n = 0;
    ids.forEach(id => { const c = choiceObj(variant(D, id, rec.mode), rec.choices[id]); if (c && c.axes[0] >= 2) n++; });
    return n >= routeThreshold(D) ? 'star' : 'moon';
  }
  /** 분기②: 엔딩 갈래 */
  function endingBranch(D, rec, sc) {
    sc = sc || score(D, rec);
    if (sc.hes >= D.config.endingCommaHes) return 'pause';
    return topGroup(sc.groups, 'moon');
  }
  function hesBand(D, hes) { const b = D.config.hesBands; return hes >= b[2] ? 'many' : hes >= b[1] ? 'some' : 'none'; }

  // ───────────────────────── 피아제 · 콜버그 ─────────────────────────
  const REASON_LEVEL = { 1: 'het', 2: 'het', 3: 'trans', 4: 'trans', 5: 'auto', 6: 'auto' };
  const KOHLBERG = { 1: 'pre', 2: 'pre', 3: 'conv', 4: 'conv', 5: 'post', 6: 'post' };
  const PIAGET_PT = { auto: 1, trans: 0.5, het: 0 };

  function piaget(D, rec, ids) {
    ids = ids || playedItems(D, rec);
    let num = 0, den = 0; const detail = [];
    ids.forEach(id => {
      const v = variant(D, id, rec.mode); if (!v) return;
      if (v.piaget) {
        const st = v.piaget[rec.choices[id]];
        if (st && st !== 'skip' && PIAGET_PT[st] != null) { num += PIAGET_PT[st] * v.piaget.weight; den += v.piaget.weight; detail.push([id, st, v.piaget.weight]); }
      }
      if (v.reason && rec.reasons[id]) {
        const st = REASON_LEVEL[rec.reasons[id]]; const w = +v.reasonWeight || 1;
        if (st) { num += PIAGET_PT[st] * w; den += w; detail.push([id + ':reason', st, w]); }
      }
    });
    const r = den > 0 ? num / den : null;
    const cfg = D.config.piaget;
    let band = 'few';
    if (den >= cfg.minWeight) band = r >= cfg.aut - 1e-9 ? 'auto' : (r <= cfg.het + 1e-9 ? 'het' : 'trans');
    return { r, weight: den, band, detail };
  }

  function kohlberg(D, rec, ids) {
    ids = ids || playedItems(D, rec);
    const lv = [];
    ids.forEach(id => { const v = variant(D, id, rec.mode); if (v && v.reason && rec.reasons[id]) lv.push(KOHLBERG[rec.reasons[id]]); });
    if (!lv.length) return { level: null, n: 0 };
    const cnt = {}; lv.forEach(l => cnt[l] = (cnt[l] || 0) + 1);
    const best = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
    if (cnt[best[0]] === 1 && lv.length >= 2) return { level: 'varied', n: lv.length };
    if (best.length > 1 && cnt[best[0]] === cnt[best[1]]) return { level: 'varied', n: lv.length };
    return { level: best[0], n: lv.length };
  }

  // ───────────────────────── 장 코드(O6) ─────────────────────────
  const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const CHOICE_BITS = { A: 0, B: 1, C: 2, D: 3, H: 3 };
  function normalizeCodeInput(s) {
    return (s || '').toUpperCase().replace(/[\s\-_.·]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V');
  }
  function bitsPush(arr, val, n) { for (let i = n - 1; i >= 0; i--) arr.push((val >> i) & 1); }
  function bitsRead(arr, pos, n) { let v = 0; for (let i = 0; i < n; i++) v = (v << 1) | arr[pos + i]; return v; }
  function crc(bits, width, poly, init) {
    let r = init & ((1 << width) - 1);
    const top = 1 << (width - 1);
    for (const b of bits) { const fb = ((r & top) ? 1 : 0) ^ b; r = (r << 1) & ((1 << width) - 1); if (fb) r ^= poly; }
    return r;
  }
  const CODE_SPEC = {
    short: { len: 7, bits: 35, check: 9, poly: 0x11D & 0x1FF | 0x001, init: 0x0A5 },
    long: { len: 8, bits: 40, check: 8, poly: 0x07, init: 0x5A },
  };
  function toB32(bits) { let s = ''; for (let i = 0; i < bits.length; i += 5) s += B32[bitsRead(bits, i, 5)]; return s; }
  function fromB32(s) { const bits = []; for (const ch of s) { const v = B32.indexOf(ch); if (v < 0) return null; bitsPush(bits, v, 5); } return bits; }

  /** 다시 고르기용 시간제한 문항 순서(장 순서, 루트 반영) */
  function regrabList(D, rec) {
    const out = []; for (let n = 1; n <= 5; n++) chapterItems(D, n, rec.mode, rec.route || 'star').forEach(id => { if (isTimed(D, id)) out.push(id); });
    return out;
  }

  function encodeChapter(D, rec, n) {
    const ids = chapterItems(D, n, rec.mode, rec.route || 'star');
    const isLast = n === 5;
    const bits = [];
    bitsPush(bits, n, 3);
    bitsPush(bits, rec.mode === 'adult' ? 1 : 0, 1);
    if (!isLast) bitsPush(bits, rec.route === 'moon' ? 1 : 0, 1);
    for (let i = 0; i < 9; i++) { const id = ids[i]; const c = id ? rec.choices[id] : null; bitsPush(bits, c ? CHOICE_BITS[c] : 0, 2); }
    let reason = 0; ids.forEach(id => { const v = variant(D, id, rec.mode); if (v && v.reason && rec.reasons[id]) reason = rec.reasons[id]; });
    bitsPush(bits, reason, 3);
    if (isLast) {
      let rg = 0;
      if (rec.regrab && rec.regrab.item) {
        const list = regrabList(D, rec); const idx = list.indexOf(rec.regrab.item);
        const alt = 'ABC'.indexOf(rec.regrab.to);
        if (idx >= 0 && alt >= 0) rg = 1 + idx * 3 + alt;
      }
      bitsPush(bits, rg, 7);
    }
    const sp = isLast ? CODE_SPEC.long : CODE_SPEC.short;
    bitsPush(bits, crc(bits, sp.check, sp.poly, sp.init), sp.check);
    return toB32(bits);
  }
  function prettyCode(c) { return c ? c.slice(0, 4) + ' ' + c.slice(4) : ''; }

  /** 장 코드 하나 해석. 오류면 {ok:false, err} */
  function decodeChapter(D, code) {
    const s = normalizeCodeInput(code);
    if (!s.length) return { ok: false, err: 'empty' };
    if (s.length !== 7 && s.length !== 8) return { ok: false, err: 'len', code: s };
    const bits = fromB32(s);
    if (!bits) return { ok: false, err: 'char', code: s };
    const sp = s.length === 8 ? CODE_SPEC.long : CODE_SPEC.short;
    const data = bits.slice(0, sp.bits - sp.check);
    const chk = bitsRead(bits, sp.bits - sp.check, sp.check);
    if (crc(data, sp.check, sp.poly, sp.init) !== chk) return { ok: false, err: 'check', code: s };
    let pos = 0;
    const n = bitsRead(bits, pos, 3); pos += 3;
    const mode = bitsRead(bits, pos, 1) ? 'adult' : 'kid'; pos += 1;
    if ((s.length === 8) !== (n === 5) || n < 1 || n > 5) return { ok: false, err: 'chapter', code: s };
    let route = null;
    if (n !== 5) { route = bitsRead(bits, pos, 1) ? 'moon' : 'star'; pos += 1; }
    const vals = []; for (let i = 0; i < 9; i++) { vals.push(bitsRead(bits, pos, 2)); pos += 2; }
    const reason = bitsRead(bits, pos, 3); pos += 3;
    let regrab = 0; if (n === 5) { regrab = bitsRead(bits, pos, 7); pos += 7; }
    return { ok: true, code: s, n, mode, route, vals, reason, regrab };
  }

  /** 해석한 코드를 데이터와 대조해 선택으로 바꿈. route 는 5장일 때 바깥에서 줌 */
  function expandChapter(D, dec, routeHint) {
    const route = dec.route || routeHint || 'star';
    const ids = chapterItems(D, dec.n, dec.mode, route);
    if (!ids.length) return { ok: false, err: 'nodata' };
    const choices = {}, reasons = {};
    for (let i = 0; i < 9; i++) {
      const id = ids[i]; const val = dec.vals[i];
      if (!id) { if (val !== 0) return { ok: false, err: 'value' }; continue; }
      const v = variant(D, id, dec.mode);
      let key;
      if (val === 3) key = isTimed(D, id) ? 'H' : 'D'; else key = 'ABC'[val];
      if (key !== 'H' && !choiceObj(v, key)) return { ok: false, err: 'value' };
      choices[id] = key;
    }
    const rid = ids.find(id => { const v = variant(D, id, dec.mode); return v && v.reason; });
    if (dec.reason) {
      if (!rid || dec.reason > (dec.mode === 'kid' ? 6 : 6)) return { ok: false, err: 'value' };
      reasons[rid] = dec.reason;
    }
    return { ok: true, n: dec.n, mode: dec.mode, route: dec.route, choices, reasons, regrabRaw: dec.regrab };
  }

  /** 장 코드 여러 개(1장부터)를 한 기록으로 복원 */
  function restoreFromCodes(D, codes) {
    const errs = []; const parts = [];
    const filled = codes.map(c => !!(c && normalizeCodeInput(c)));
    const lastF = filled.lastIndexOf(true);
    for (let i = 0; i < lastF; i++) if (!filled[i]) errs.push({ slot: i, err: 'order' });
    codes.forEach((c, i) => {
      if (!c || !normalizeCodeInput(c)) return;
      const d = decodeChapter(D, c);
      if (!d.ok) { errs.push({ slot: i, err: d.err }); return; }
      if (d.n !== i + 1) { errs.push({ slot: i, err: 'order', got: d.n }); return; }
      parts.push(d);
    });
    if (errs.length) return { ok: false, errs };
    if (!parts.length) return { ok: false, errs: [{ slot: 0, err: 'empty' }] };
    const mode = parts[0].mode; const route = parts.length >= 2 ? parts[1].route : parts[0].route;
    for (const p of parts) {
      if (p.mode !== mode) return { ok: false, errs: [{ slot: p.n - 1, err: 'mode' }] };
      if (p.route && p.n >= 1 && p.route !== route) return { ok: false, errs: [{ slot: p.n - 1, err: 'route' }] };
    }
    const rec = newRecord({ mode, route, restored: true });
    for (const p of parts) {
      const ex = expandChapter(D, p, route);
      if (!ex.ok) return { ok: false, errs: [{ slot: p.n - 1, err: ex.err }] };
      Object.assign(rec.choices, ex.choices); Object.assign(rec.reasons, ex.reasons);
      rec.chapterDone = p.n;
      if (p.n === 5 && ex.regrabRaw) {
        const list = regrabList(D, rec); const k = ex.regrabRaw - 1; const idx = Math.floor(k / 3), alt = k % 3;
        if (list[idx]) rec.regrab = { item: list[idx], to: 'ABC'[alt] };
      }
    }
    return { ok: true, rec };
  }

  /** 붙여넣기 글에서 코드 뽑기: 줄마다, 7·8자 덩어리 또는 이어 붙인 36자 */
  function extractCodes(text) {
    const lines = (text || '').split(/\n+/); const out = [];
    lines.forEach(line => {
      const toks = line.toUpperCase().split(/[^0-9A-Z]+/).filter(Boolean);
      // 4+3, 4+4 로 띄어 쓴 것 합치기
      const merged = [];
      for (let i = 0; i < toks.length; i++) {
        const t = toks[i];
        if (t.length === 4 && toks[i + 1] && (toks[i + 1].length === 3 || toks[i + 1].length === 4)) { merged.push(t + toks[i + 1]); i++; }
        else merged.push(t);
      }
      const group = [];
      merged.forEach(t => {
        const n = normalizeCodeInput(t);
        if (n.length === 36) { group.push(n.slice(0, 7), n.slice(7, 14), n.slice(14, 21), n.slice(21, 28), n.slice(28)); }
        else if (n.length === 7 || n.length === 8) group.push(n);
      });
      if (group.length) out.push(group);
    });
    return out; // [[codes in one line]]
  }

  // ───────────────────── 조립형 글 조각 선택기(4.12) ─────────────────────
  function lastHangul(s) {
    s = (s || '').replace(/[\s)\]」』"'.!?]+$/, '');
    const ch = s[s.length - 1]; if (!ch) return null;
    const code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) { const j = (code - 0xAC00) % 28; return { has: j > 0, rieul: j === 8 }; }
    const digit = { 0: [1, 0], 1: [1, 1], 2: [0, 0], 3: [1, 0], 4: [0, 0], 5: [0, 0], 6: [1, 0], 7: [1, 1], 8: [1, 1], 9: [0, 0] }[ch];
    if (digit) return { has: !!digit[0], rieul: !!digit[1] };
    if (/[LMNRlmnr]/.test(ch)) return { has: true, rieul: /[Ll]/.test(ch) };
    return { has: false, rieul: false };
  }
  const JOSA = {
    '이': ['이', '가'], '가': ['이', '가'], '이/가': ['이', '가'],
    '은': ['은', '는'], '는': ['은', '는'], '은/는': ['은', '는'],
    '을': ['을', '를'], '를': ['을', '를'], '을/를': ['을', '를'],
    '과': ['과', '와'], '와': ['과', '와'], '과/와': ['과', '와'], '와/과': ['과', '와'],
    '으로': ['으로', '로'], '로': ['으로', '로'], '으로/로': ['으로', '로'],
    '이나': ['이나', '나'], '나': ['이나', '나'], '아': ['아', '야'], '야': ['아', '야'],
    '이랑': ['이랑', '랑'], '랑': ['이랑', '랑'], '이에요': ['이에요', '예요'], '예요': ['이에요', '예요'],
    '이다': ['이다', '다'], '이라': ['이라', '라'], '라': ['이라', '라'],
  };
  function josa(word, j) {
    const pair = JOSA[j]; if (!pair) return word + j;
    const L = lastHangul(word); if (!L) return word + pair[1];
    if (pair[0] === '으로') return word + (L.has && !L.rieul ? '으로' : '로');
    return word + (L.has ? pair[0] : pair[1]);
  }

  /** {var} {var:조사} {var|조사} 채우기. 값이 빈 변수가 든 문장은 통째로 뺌 */
  function fill(tpl, vars) {
    if (tpl == null) return '';
    const sentences = splitSentences(String(tpl));
    const out = [];
    sentences.forEach(s => {
      let empty = false;
      const r = s.replace(/\{(\w+)(?:[:|]([^}]+))?\}/g, (m, k, j) => {
        const v = vars && vars[k];
        if (v == null || v === '') { empty = true; return ''; }
        return j ? josa(String(v), j) : String(v);
      });
      if (!empty) out.push(r);
    });
    return out.join('').replace(/^\s+/, '').replace(/[ \t]+\n/g, '\n');
  }
  function splitSentences(t) {
    // 문장 끝(. ? ! 。 따옴표 포함) 또는 줄바꿈에서 끊되 구분자는 보존
    const parts = []; let buf = '';
    for (let i = 0; i < t.length; i++) {
      buf += t[i];
      const c = t[i];
      if (c === '\n') { parts.push(buf); buf = ''; continue; }
      if (/[.?!]/.test(c)) {
        let j = i + 1;
        while (j < t.length && /["'”’」』)]/.test(t[j])) { buf += t[j]; j++; }
        if (j >= t.length || /\s/.test(t[j])) {
          while (j < t.length && t[j] === ' ') { buf += t[j]; j++; }
          parts.push(buf); buf = ''; i = j - 1;
        } else i = j - 1;
      }
    }
    if (buf) parts.push(buf);
    return parts;
  }

  // 조건식: "ch=2 & pattern=star|moon & hes>=3 or pick(c1-1)!=pick(c1-2)"
  function evalCond(cond, ctx) {
    if (cond == null || cond === '' || cond === 'default' || cond === true) return true;
    if (typeof cond === 'object') return evalObj(cond, ctx);
    return String(cond).split(/\s+or\s+|\s*\|\|\s*/).some(group =>
      group.split(/\s*&&?\s*|\s+and\s+/).filter(Boolean).every(cl => evalClause(cl.trim(), ctx)));
  }
  /** schema.md 9절 Cond 객체 */
  function evalObj(c, ctx) {
    if (c == null) return true;
    if (Array.isArray(c)) return c.every(x => evalObj(x, ctx));
    const rec = ctx._rec || { choices: {}, reasons: {} };
    const pick = id => rec.choices[id] || null;
    return Object.keys(c).every(k => {
      const v = c[k];
      switch (k) {
        case 'all': return (v || []).every(x => evalObj(x, ctx));
        case 'any': return (v || []).some(x => evalObj(x, ctx));
        case 'not': return !evalObj(v, ctx);
        case 'pick': return Object.keys(v).every(id => matchVal(pick(id), v[id]));
        case 'answered': return (v || []).every(id => pick(id) && pick(id) !== 'H');
        case 'differ': return v.length >= 2 && v.every(id => pick(id) && pick(id) !== 'H') && pick(v[0]) !== pick(v[1]);
        case 'hesIn': {
          const n = v.ch === 'prev' ? (ctx.ch || 1) - 1 : +v.ch;
          return n >= 1 && ctx._D ? chapterHes(ctx._D, rec, n) >= (+v.min || 1) : false;
        }
        case 'true': return true;
        default: return matchVal(ctx[k], v);
      }
    });
  }
  function matchVal(v, want) {
    if (Array.isArray(want)) return want.some(w => matchVal(v, w));
    if (want === null) return v == null;
    return String(v) === String(want);
  }
  function resolve(term, ctx) {
    term = term.trim();
    const m = /^(\w+)\(([^)]*)\)$/.exec(term);
    if (m) { const f = ctx.fn && ctx.fn[m[1]]; return f ? f(m[2].trim()) : undefined; }
    if (term.charAt(0) === '!') return !resolve(term.slice(1), ctx);
    const path = term.split('.'); let v = ctx;
    for (const p of path) { if (v == null) return undefined; v = v[p]; }
    return v;
  }
  function evalClause(cl, ctx) {
    const m = /^(.+?)\s*(!=|>=|<=|==|=|>|<)\s*(.+)$/.exec(cl);
    if (!m) { const v = resolve(cl, ctx); return !!v && v !== 'none'; }
    const lhs = resolve(m[1], ctx); const op = m[2]; const rr = m[3].trim();
    const rhs = /^\w+\([^)]*\)$/.test(rr) ? [resolve(rr, ctx)] : rr.split('|').map(s => s.trim());
    if (op === '=' || op === '==') return rhs.some(r => String(lhs) === String(r));
    if (op === '!=') return rhs.every(r => String(lhs) !== String(r));
    const a = +lhs, b = +rhs[0];
    if (isNaN(a) || isNaN(b)) return false;
    return op === '>=' ? a >= b : op === '<=' ? a <= b : op === '>' ? a > b : a < b;
  }

  /** 키 하나 찾아보기: key.mode → key.both → key */
  function lookup(D, key, mode) {
    const idx = D.textIndex || D.texts;
    for (const k of [key + '.' + mode, key + '.both', key]) {
      const t = idx[k];
      if (t != null && t !== '' && !(Array.isArray(t) && !t.length)) return { id: k, text: Array.isArray(t) ? t.join('\n') : t };
    }
    return null;
  }
  /**
   * 슬롯 하나에서 글 조각 하나 고르기.
   * 순서: ① keys 후보를 앞에서부터(texts 사전·모듈 id, 각 key 에 대해 key.mode → key.both → key)
   *       ② modules 배열에서 slot 일치·mode 일치·cond 참인 것(prio 큰 것 → 먼저 적힌 것)
   *       ③ fallback(엔진 기본 [더미])
   */
  function pickText(D, slot, ctx, keys, fallback) {
    const mode = ctx.mode;
    for (const k of (keys || [])) { if (!k) continue; const r = lookup(D, k, mode); if (r) return Object.assign(r, { from: 'key' }); }
    const cands = D.modules.filter(m => m.slot === slot && m.text && (!m.mode || m.mode === mode || m.mode === 'both') && evalCond(m.cond, ctx));
    if (cands.length) {
      cands.sort((a, b) => (+b.prio || 0) - (+a.prio || 0));
      return { id: cands[0].id, text: cands[0].text, from: 'module' };
    }
    return { id: slot + ':fallback', text: fallback == null ? '' : fallback, from: 'fallback' };
  }

  /** 여러 슬롯을 차례로 골라 문단 배열로. spec: [{slot, keys, fallback, when}] */
  function compose(D, spec, ctx, vars) {
    const paras = [];
    spec.forEach(s => {
      if (s.when === false) return;
      const r = pickText(D, s.slot, ctx, s.keys, s.fallback);
      const t = fill(r.text, vars).trim();
      if (t) paras.push({ slot: s.slot, id: r.id, from: r.from, text: t });
    });
    return paras;
  }

  // ───────────────────────── 콜백(4.12.4) ─────────────────────────
  // schema.md 8절 형식. where.slot: station.cb / open.cb / item.lead / item.after / ending.* / result.piaget
  const DEFAULT_CALLBACKS = [
    { id: 'CB1', prio: 1, where: { slot: 'station.cb', ch: 1 }, when: { all: [{ answered: ['c1-1', 'c1-2'] }, { differ: ['c1-1', 'c1-2'] }] },
      variants: [{ key: 'pullNotPush', when: { pick: { 'c1-1': 'A', 'c1-2': 'B' } } }, { key: 'pushNotPull', when: { pick: { 'c1-1': 'B', 'c1-2': 'A' } } }], text: 'cb.CB1.{variant}' },
    { id: 'CB2', prio: 2, where: { slot: 'item.lead', item: 'c4-5' }, when: { route: 'star', pick: { 'c2-4': 'A' } }, variants: [{ key: 'pair' }], text: 'cb.CB2.{variant}' },
    { id: 'CB3', prio: 3, where: { slot: 'item.after', item: 'c4-5' }, when: { any: [{ pick: { 'c3-1': 'A', 'c4-5': 'A' } }, { pick: { 'c3-1': ['B', 'C'], 'c4-5': 'B' } }] },
      variants: [{ key: 'liedThenBlunt', when: { pick: { 'c3-1': 'A' } } }, { key: 'truthThenSoft', when: { pick: { 'c3-1': ['B', 'C'] } } }], text: 'cb.CB3.{variant}' },
    { id: 'CB4', prio: 4, where: { slot: 'open.cb' }, when: { hesIn: { ch: 'prev', min: 3 } }, variants: [{ key: 'brake' }], text: 'cb.CB4.{variant}' },
    { id: 'CB5', prio: 5, where: { slot: 'item.lead', item: 'c4-4' }, when: { route: 'moon', pick: { "c2-6'": 'A' } }, variants: [{ key: 'teaser' }], text: 'cb.CB5.{variant}' },
    { id: 'CB6', prio: 6, where: { slot: 'ending.dalbi' }, when: null,
      variants: [{ key: 'dalbi', when: { pick: { 'c5-6': 'A' } } }, { key: 'five', when: { pick: { 'c5-6': 'B' } } }, { key: 'hes' }], text: 'ending.dalbi.{variant}' },
    { id: 'CB7', prio: 7, where: { slot: 'ending.regrab' }, when: null,
      variants: [1, 2, 3, 4, 5].map(n => ({ key: 'ch' + n, when: { regrab: 'ch' + n } })).concat([{ key: 'keep' }]), text: 'regrab.{variant}' },
    { id: 'CB8', prio: 8, where: { slot: 'item.lead', item: 'c5-6' }, when: { any: [{ mode: 'kid', pick: { 'c1-6': 'A' } }, { mode: 'adult', pick: { 'c1-6': 'B' } }] },
      variants: [{ key: 'palm', when: { mode: 'kid' } }, { key: 'self', when: { mode: 'adult' } }], text: 'cb.CB8.{variant}' },
    { id: 'CB9', prio: 9, where: { slot: 'result.piaget' }, when: { mode: 'adult', pick: { 'w1-1': 'B', 'w5-2': 'A' } }, variants: [{ key: 'cupThenLuck' }], text: 'cb.CB9.{variant}' },
  ];

  function makeCtx(D, rec, extra) {
    const ctx = Object.assign({ mode: rec.mode, route: rec.route || 'star', nick: rec.nick }, extra || {});
    ctx._rec = rec; ctx._D = D;
    ctx.regrab = rec.regrab && D.items[rec.regrab.item] ? 'ch' + D.items[rec.regrab.item].chapter : 'none';
    ctx.fn = {
      pick: id => rec.choices[id] || 'none',
      reason: id => rec.reasons[id] || 0,
      chpattern: n => chapterPattern(D, rec, +n),
      chhes: n => chapterHes(D, rec, +n),
    };
    ctx.true = true;
    if (ctx.ch && ctx.ch > 1 && ctx.prevHes == null) ctx.prevHes = chapterHes(D, rec, ctx.ch - 1);
    return ctx;
  }
  function isEndingCb(r) { return /^ending\./.test((r.where && r.where.slot) || ''); }
  /**
   * 이 자리(place = {slot, ch, item})에 낼 콜백 하나(없으면 null). commit=true 면 사용 기록.
   * 한 화면 1개(호출 1번에 1개), 한 판 6개(엔딩 제외), 같은 콜백 1번.
   */
  function callbackFor(D, rec, place, extra, commit) {
    const ctx = makeCtx(D, rec, Object.assign({}, extra || {}, { ch: place.ch != null ? place.ch : (extra && extra.ch) }));
    const used = rec.cbUsed || (rec.cbUsed = []);
    const nonEnding = used.filter(id => { const r = D.callbacks.find(c => c.id === id); return r && !isEndingCb(r); }).length;
    for (const r of D.callbacks) {
      const w = r.where || {};
      if (w.slot !== place.slot) continue;
      if (w.ch != null && +w.ch !== +place.ch) continue;
      if (w.item != null && w.item !== place.item) continue;
      if (w.item == null && place.item && /^item\./.test(place.slot)) {
        const v = place.item && D.items[place.item] && D.items[place.item][rec.mode];
        if (!(v && (v.cbHook || []).indexOf(r.id) >= 0)) continue;
      }
      const ending = isEndingCb(r);
      if (!ending && used.indexOf(r.id) >= 0) continue;
      if (!ending && nonEnding >= D.config.cbMaxPerPlay) continue;
      if (!evalCond(r.when, ctx)) continue;
      let variant = '';
      if (r.variants && r.variants.length) { const vv = r.variants.find(x => evalCond(x.when, ctx)); if (!vv) continue; variant = vv.key; }
      if (commit && used.indexOf(r.id) < 0) used.push(r.id);
      const key = String(r.text || ('cb.' + r.id + '.{variant}')).replace('{variant}', variant).replace(/\.\{mode\}$/, '');
      return { id: r.id, variant, key, ending };
    }
    return null;
  }

  // ───────────────────── 같은 화면 반복 검사(빌드·시험용) ─────────────────────
  const SYMBOLS = ['등불', '별', '안개'];
  function firstWord(s) { return (s.trim().split(/\s+/)[0] || '').replace(/[^\p{L}\p{N}]/gu, ''); }
  function ending(s) { const t = s.trim().replace(/["'”’」)\s]+$/, ''); const m = /(\S{1,2})[.?!]?$/.exec(t); return m ? m[1] : ''; }
  function screenLint(paras) {
    const w = []; const texts = paras.map(p => typeof p === 'string' ? p : p.text);
    for (let i = 1; i < texts.length; i++) if (firstWord(texts[i]) && firstWord(texts[i]) === firstWord(texts[i - 1])) w.push('첫 낱말 겹침: ' + firstWord(texts[i]));
    for (let i = 2; i < texts.length; i++) { const e = ending(texts[i]); if (e && e === ending(texts[i - 1]) && e === ending(texts[i - 2])) w.push('종결 3연속: ' + e); }
    const all = texts.join('\n');
    const ok = (all.match(/괜찮/g) || []).length; if (ok > 1) w.push("'괜찮' " + ok + '회');
    SYMBOLS.forEach(s => { const n = (all.match(new RegExp(s, 'g')) || []).length; if (n > 2) w.push(s + ' ' + n + '회'); });
    if (/\{\w+[^}]*\}/.test(all)) w.push('빈 변수 남음');
    if (/undefined|null|NaN/.test(all)) w.push('값 오류(undefined/null)');
    return w;
  }

  return {
    AXES, AXIS_NAMES, GROUPS, DEFAULT_PHILOSOPHERS, DEFAULT_CONFIG, DEFAULT_CALLBACKS, REASON_LEVEL, KOHLBERG,
    normalizeData, toAxisVec, chapterOf, hasChapter, chapterItems, variant, isTimed, newRecord, playedItems,
    rawScores, score, cosine, center, groupScores, topGroup, relation, groupOfPhil, pickMatches,
    chapterHes, chapterPattern, decideRoute, routeThreshold, endingBranch, hesBand, piaget, kohlberg,
    encodeChapter, decodeChapter, expandChapter, restoreFromCodes, extractCodes, normalizeCodeInput, prettyCode, regrabList,
    josa, fill, splitSentences, evalCond, evalObj, lookup, pickText, compose, makeCtx, callbackFor, screenLint, B32,
  };
});
