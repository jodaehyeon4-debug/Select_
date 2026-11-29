#!/usr/bin/env python3
"""대본 md(어린이·어른) → 02_build/text/ch1_v4.json

형식(대본): '## 키' 제목 아래 '- **[n쪽]**'(어른 sit 는 '[n화면]') 다음 줄들이 한 쪽(보통 2줄),
'> **[화면]**' 또는 '[화면]' = 연출 줄, '[전환: 게임으로|현실으로]' = 전환, '- **[묻는 말]**' 다음 줄 = 묻는 말.
card.<id>.<K> = '제목 | 결과1 / 결과2'(어린이) 또는 '제목 | 결과1' + 다음 줄 결과2(어른).
'## 스스로 점검' 부터는 무시.

출력:
{ "schema": "mdg-script/v4", "kid": {키: [항목...]}, "adult": {...}, "real": {"kid": {묶음: [장면...]}, "adult": {...}} }
  항목 = 쪽 {speaker?, lines:[..], who:[줄마다 화자|null]} / {stage:"..."} / {transition:"game"|"real"} / {ask:"..."}
  card = [{title, lines:[결과1, 결과2]}], teacher = [{lines:[글]}]
  real 묶음(현실 장면 묶음, 엔진 일반 구조): 'ch1.pre' / 'ch1.post' → [{id, bg, props:[], cond:null, pages:[쪽...]}]
    — 지금은 real.ch1.in / real.ch1.out 을 [화면] 줄마다 장면으로 나눈 임시 데이터. 새 현실 대본이 오면
      같은 모양(배경 키 + 쪽 배열 + cond)으로 바꾸면 된다. cond 예: {"item": "w1-1", "pick": "A"}
'{별명}' 은 그대로 두고 엔진이 실행 때 플레이어 별명으로 바꾼다(화자 '주인공'도 별명으로).
맞춤법·띄어쓰기 고침은 FIXES 표에서만(내용은 바꾸지 않음) → ch1_v4_editlog.md 에 기록.
사용: python3 tools/parse_script.py
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
B = os.path.normpath(os.path.join(HERE, '..', '..'))
SRC = {'kid': os.path.join(B, 'script', 'neon', 'ch1_kid_v2.md'), 'adult': os.path.join(B, 'script', 'neon', 'ch1_adult_v2.md')}
OUT = os.path.join(B, 'text', 'ch1_v4.json')
LOG = os.path.join(B, 'text', 'ch1_v4_editlog.md')

# 맞춤법·띄어쓰기만(모드, 틀린 글, 고친 글, 까닭)
FIXES = []

SPK = re.compile(r'^([^\s:"“][^:"“]{0,14}?):\s*(["“].*)$')
PAGE = re.compile(r'^-\s*\*\*\[(\d+)(쪽|화면)\]\*\*\s*$')
ASK = re.compile(r'^-\s*\*\*\[묻는 말\]\*\*\s*$')
STAGE = re.compile(r'^(?:>\s*)?\*{0,2}\[화면\]\*{0,2}\s*(.*)$')
TRANS = re.compile(r'^\[전환:\s*(게임으로|현실로)\]\s*$')
# v5 현실 대본(ch1_real_kid.md / ch1_real_adult.md): '> [배경] bg_...' · '[컷신: cut.N]' · '> [조건] w1-1=A'
BGL = re.compile(r'^(?:>\s*)?\*{0,2}\[배경\]\*{0,2}\s*`?(bg_[a-z0-9_]+)')
CUTL = re.compile(r'^(?:>\s*)?\*{0,2}\[컷신:\s*(cut\.\d+)\s*\]')
CONDL = re.compile(r'^(?:>\s*)?\*{0,2}\[조건\]\*{0,2}\s*([\w-]+)\s*=\s*([A-D](?:\s*[|,]\s*[A-D])*)')
# v5 2장 대본(게임 쪽 키 + 2→3 현실 real.b23.*). 글 안의 `…` 는 표기용 따옴표라 화면에는 뺌(내용은 그대로)
def _pick(*names):  # 검수본(v2)이 있으면 그것
    for n in names:
        p = os.path.join(B, 'script', 'neon', n)
        if os.path.exists(p): return p
    return os.path.join(B, 'script', 'neon', names[-1])
CH2_SRC = {'kid': _pick('ch2_kid_v3.md', 'ch2_kid_v2.md', 'ch2_kid.md'), 'adult': _pick('ch2_adult_v3.md', 'ch2_adult_v2.md', 'ch2_adult.md')}
CH3_SRC = {'kid': _pick('ch3_kid_v3.md', 'ch3_kid_v2.md', 'ch3_kid.md'), 'adult': _pick('ch3_adult_v3.md', 'ch3_adult_v2.md', 'ch3_adult.md')}  # v3 = 실내(대합실) 판
CH4_SRC = {'kid': _pick('ch4_kid_v2.md', 'ch4_kid.md'), 'adult': _pick('ch4_adult_v2.md', 'ch4_adult.md')}
CH5_SRC = {'kid': _pick('ch5_kid_v2.md', 'ch5_kid.md'), 'adult': _pick('ch5_adult_v2.md', 'ch5_adult.md')}
CUTH = re.compile(r'^\[컷신:\s*(cut\.\d+)\s*\]')  # 4장 대본: '## [컷신: cut.5] 「…」' 제목 = 현실 묶음 안의 컷 자리
EXP = re.compile(r'\[체험:\s*([^\]]*(?:\[[^\]]*\][^\]]*)*)\]')
EXP_OUT = os.path.join(B, 'text', 'ch3_experiences.json')
EXP_OUT_N = {4: os.path.join(B, 'text', 'ch4_experiences.json'), 5: os.path.join(B, 'text', 'ch5_experiences.json')}
REAL_SRC = {'kid': os.path.join(B, 'script', 'neon', 'ch1_real_kid.md'), 'adult': os.path.join(B, 'script', 'neon', 'ch1_real_adult.md')}
# 11/29: Neon 검수본이 있으면 그것을 씀(3차 아이 말투 _r3 > 2차 입말 _r2 > 원본). 키·쪽 구조는 원본과 같음(대조 완료)
def _rev(stem, cur):
    for suf in ('_r3.md', '_r2.md'):
        q = os.path.join(B, 'script', 'neon', stem + suf)
        if os.path.exists(q): return q
    return cur
SRC = {m: _rev('ch1_' + m, SRC[m]) for m in SRC}
CH2_SRC = {m: _rev('ch2_' + m, CH2_SRC[m]) for m in CH2_SRC}
CH3_SRC = {m: _rev('ch3_' + m, CH3_SRC[m]) for m in CH3_SRC}
CH4_SRC = {m: _rev('ch4_' + m, CH4_SRC[m]) for m in CH4_SRC}
CH5_SRC = {m: _rev('ch5_' + m, CH5_SRC[m]) for m in CH5_SRC}
REAL_SRC = {m: _rev('ch1_real_' + m, REAL_SRC[m]) for m in REAL_SRC}


def fix(mode, s, used):
    for m, a, b, why in FIXES:
        if m in (mode, 'both') and a in s:
            s = s.replace(a, b); used.append((mode, a, b, why))
    return s


def page_of(lines):
    who, out = [], []
    for ln in lines:
        m = SPK.match(ln)
        if m:
            who.append(m.group(1).strip()); out.append(m.group(2).strip())
        else:
            who.append(None); out.append(ln)
    pg = {'lines': out, 'who': who}
    sp = next((w for w in who if w), None)
    if sp: pg['speaker'] = sp
    return pg


def parse(mode, path, used):
    raw = open(path, encoding='utf-8').read().split('\n')
    keys, order, cur = {}, [], None
    pending = None  # 다음 키 앞에 붙일 전환
    skip_cut = False
    i = 0
    buf_page = None

    def flush():
        nonlocal buf_page
        if buf_page is not None and cur:
            if buf_page['kind'] == 'page' and buf_page['lines']:
                keys[cur].append(page_of(buf_page['lines']))
            elif buf_page['kind'] == 'ask' and buf_page['lines']:
                keys[cur].append({'ask': ' '.join(buf_page['lines'])})
            elif buf_page['kind'] == 'raw' and buf_page['lines']:
                keys[cur].append({'_raw': buf_page['lines']})
        buf_page = None

    while i < len(raw):
        line = raw[i].rstrip()
        st = line.strip()
        if st.startswith('## '):
            flush()
            name = st[3:].strip()
            if name.startswith('스스로 점검'):
                break
            mch = CUTH.match(name)
            if mch:  # 컷 제목: 바로 앞 현실 키의 묶음(real.bNM.)에 컷 항목 하나로(컷 안 속마음 줄은 연출 담당 몫이라 건너뜀)
                prev = next((k for k in reversed(order) if k.startswith('real.')), 'real.b00.x')
                cur = prev.rsplit('.', 1)[0] + '.~' + mch.group(1).replace('.', ''); keys[cur] = [{'cut': mch.group(1)}]; order.append(cur)
                skip_cut = True; i += 1; continue
            skip_cut = False
            cur = name; keys[cur] = []; order.append(cur)
            if pending:
                keys[cur].append({'transition': pending}); pending = None
            i += 1; continue
        if st.startswith('# ') or not cur and not TRANS.match(st) or skip_cut:
            i += 1; continue
        if st == '---' or st == '':
            if buf_page and buf_page['kind'] != 'raw':
                flush()
            i += 1; continue
        st = fix(mode, st, used)
        if not st.startswith('>') and '[배경]' not in st: st = st.replace('`', '')
        mt = TRANS.match(st)
        if mt:
            flush()
            kind = 'game' if mt.group(1) == '게임으로' else 'real'
            j = i + 1
            while j < len(raw) and raw[j].strip() in ('', '---'):
                j += 1
            if j < len(raw) and raw[j].strip().startswith('## '):
                pending = kind
            elif cur:
                keys[cur].append({'transition': kind})
            i += 1; continue
        mb, mc, mo = BGL.match(st), CUTL.match(st), CONDL.match(st)
        if not mb and cur and cur.startswith('real.') and '[배경]' in st:  # 어른판 4·5장: 배경 키가 문장 안에 있음
            mb2 = re.search(r'(bg_real_[a-z_]+)', st)
            if mb2: flush(); keys[cur].append({'bg': mb2.group(1)}); i += 1; continue
        if not mb and cur and '[배경]' in st:  # 'bg_' 키가 아닌 배경 메모(게임 장면 등)는 연출 메모로만
            flush(); keys[cur].append({'bgNote': re.sub(r'^.*\[배경\]\**\s*', '', st)}); i += 1; continue
        if mb and cur:
            flush(); keys[cur].append({'bg': mb.group(1)}); i += 1; continue
        if mc and cur:
            flush(); keys[cur].append({'cut': mc.group(1)}); i += 1; continue
        if mo and cur:
            flush(); picks = re.split(r'\s*[|,]\s*', mo.group(2)); keys[cur].append({'cond': {'item': mo.group(1), 'pick': picks if len(picks) > 1 else picks[0]}}); i += 1; continue
        if cur and cur.startswith('climax.') and st.startswith('>') and '「오래뜰 5호선」' in st:  # 어른판 헌사(연출 줄로 적힌 화면 글) → 해설 한 쪽
            flush(); keys[cur].append({'lines': [st.lstrip('> ').replace('**', '').strip()], 'who': [None], 'dedication': True}); i += 1; continue
        ms = STAGE.match(st)
        if ms and ('[화면]' in st):
            flush(); keys[cur].append({'stage': ms.group(1).strip()}); i += 1; continue
        if PAGE.match(st):
            flush(); buf_page = {'kind': 'page', 'lines': []}; i += 1; continue
        if ASK.match(st):
            flush(); buf_page = {'kind': 'ask', 'lines': []}; i += 1; continue
        if buf_page is None:
            buf_page = {'kind': 'raw', 'lines': []}
        buf_page['lines'].append(st)
        i += 1
    flush()
    # card / teacher 정리
    for k in order:
        items = keys[k]
        if k.startswith('card.'):
            rawl = [x for it in items if '_raw' in it for x in it['_raw']]
            head = rawl[0] if rawl else ''
            title, _, rest = head.partition('|')
            rs = [r.strip() for r in rest.split(' / ')] if ' / ' in rest else [rest.strip()]
            rs += [r.strip() for r in rawl[1:]]
            keys[k] = [{'title': title.strip(), 'lines': [r for r in rs if r]}]
        elif k.startswith('teacher.'):
            rawl = [x for it in items if '_raw' in it for x in it['_raw']]
            keys[k] = [{'lines': [' '.join(rawl)]}]
        else:
            bad = [it for it in items if '_raw' in it]
            if bad:
                print('[경고] 형식 밖 줄', mode, k, bad, file=sys.stderr)
            keys[k] = [it for it in items if '_raw' not in it]
    return keys


# 현실 장면 배경(자리그림 키): 연출 줄 낱말로 고름. 새 현실 대본은 장면마다 bg 를 직접 적으면 됨
BG_RULES = [(r'사무실', 'bg_real_office'), (r'자취방', 'bg_real_flat'), (r'교실', 'bg_real_classroom'), (r'(?<![가-힣])방(?![가-힣])', 'bg_real_room')]


def bg_of(stage, prev):
    for w, k in BG_RULES:
        if re.search(w, stage):
            return k
    return prev


def real_seq(items, start_bg):
    """real.* 키 하나를 [화면] 줄마다 장면으로 나눔. 전환 표지는 묶음 앞뒤에서 엔진이 처리하므로 뺌."""
    scenes, cur, bg = [], None, start_bg
    for it in items:
        if 'transition' in it:
            continue
        if 'stage' in it:
            nb = bg_of(it['stage'], bg)
            props = []
            if re.search(r'(태블릿|노트북)(?! ?테두리)', it['stage']): props.append('tablet')
            if re.search(r'휴대폰|메시지', it['stage']): props.append('phone')
            if cur and not cur['pages'] and nb == cur['bg']:
                cur['stage'] = (cur.get('stage', '') + ' ' + it['stage']).strip(); cur['props'] = sorted(set(cur['props'] + props)); continue
            if cur and nb == cur['bg'] and cur['pages']:
                # 같은 배경 안의 연출 변화: 새 장면(소품만 더함)
                props = sorted(set(cur['props'] + props))
            cur = {'bg': nb, 'props': props, 'cond': None, 'stage': it['stage'], 'pages': []}
            scenes.append(cur); bg = nb; continue
        if cur is None:
            cur = {'bg': bg, 'props': [], 'cond': None, 'pages': []}; scenes.append(cur)
        cur['pages'].append(it)
    return [s for s in scenes if s['pages']]


def seq_name(key):
    """현실 키 → 묶음 이름: real.pro.* → ch1.pre / real.bNM.* → chN.post / real.end.* → end"""
    if key.startswith('real.pro'): return 'ch1.pre'
    m = re.match(r'real\.b(\d)(\d)\.', key)
    if m: return 'ch%s.post' % m.group(1)
    if key.startswith('real.end'): return 'end'
    return None


def real_v5(keys):
    """v5 현실 대본 → 묶음 {이름: [장면 | {cut}]}. [배경] 줄마다 새 장면, [컷신] 은 그 자리에 컷 항목.
    분기: '[조건] w1-1=A' 줄, 없으면 real.b12.morning.X → {item:'w1-1', pick:X}(bible v5 12.3)"""
    seqs, last = {}, None
    for k, items in keys.items():
        name = seq_name(k)
        if not name:
            continue
        cond = None
        m = re.match(r'real\.b12\.morning\.([A-D])$', k)
        if m: cond = {'item': 'w1-1', 'pick': m.group(1)}
        m = re.match(r'real\.end\.4\.(star|moon|lamp|rest)$', k)  # 엔딩 4갈래(엔진 endingBranch: pause → rest)
        if m: cond = {'branch': m.group(1)}
        out = seqs.setdefault(name, []); cur = None; n = 0; start = len(out)
        for it in items:
            if 'cond' in it: cond = it['cond']; [x.__setitem__('cond', cond) for x in out[start:]]; continue  # 키 전체에 적용
            if 'transition' in it: continue
            if 'cut' in it:
                out.append({'id': it['cut'], 'cut': it['cut'], 'cond': cond}); cur = None; continue
            if 'bg' in it:
                n += 1; cur = {'id': '%s#%d' % (k, n), 'bg': it['bg'], 'props': [], 'cond': cond, 'pages': []}; out.append(cur); last = it['bg']; continue
            if 'stage' in it:
                if cur: cur['stage'] = (cur.get('stage', '') + ' ' + it['stage']).strip()
                continue
            if 'lines' in it:
                if cur is None:
                    n += 1; cur = {'id': '%s#%d' % (k, n), 'bg': last or 'bg_real_classroom', 'props': [], 'cond': cond, 'pages': []}; out.append(cur)
                cur['pages'].append(it)
    for name in seqs:
        seqs[name] = [x for x in seqs[name] if x.get('cut') or x['pages']]
    return seqs


def experiences(mode, path):
    out, key, n = [], None, 0
    for ln in open(path, encoding='utf-8'):
        st = ln.strip()
        if st.startswith('## '):
            key = st[3:].strip(); n = 0
            if key.startswith('스스로 점검'): break
            continue
        for m in EXP.finditer(st):
            n += 1; body = m.group(1).strip()
            act, _, result = body.partition(' — ')
            out.append({'mode': mode, 'key': key, 'n': n, 'action': act.strip(), 'result': result.strip(), 'raw': body})
    return out


def impl_note(chn, e):
    """게임 장치(등불·열쇠·되감기·다시 고르기)로 이미 화면에서 하는 체험 표시 — 나머지는 연출 담당 목록"""
    k, a = e['key'], e['action']
    if k.startswith('sit.') and re.search(r'등불을 .*(끌어|비추|들어)|갈래로 끌어|열쇠', a): return 'game:card-preview'
    if k.startswith('rewind.'): return 'game:rewind'
    if k == 'climax.ch5.retry': return 'game:retry'
    if k.startswith('real.') or k.startswith('cut.') or '~cut' in k: return 'director'
    return None


def main():
    used = []; exps = []; expsN = {}
    out = {'schema': 'mdg-script/v4', 'note': '대본 확정본(ch1_*_v2.md)을 tools/parse_script.py 로 옮김. 글은 손대지 말고 대본을 고친 뒤 다시 돌릴 것.'}
    real = {}
    for mode, p in SRC.items():
        ks = parse(mode, p, used)
        out[mode] = ks
        first = 'bg_real_classroom' if mode == 'kid' else 'bg_real_office'
        home = 'bg_real_room' if mode == 'kid' else 'bg_real_flat'
        pre = real_seq(ks.get('real.ch1.in', []), first)
        post = real_seq(ks.get('real.ch1.out', []), home)
        for n, s in enumerate(pre): s['id'] = 'real.ch1.in#%d' % (n + 1)
        for n, s in enumerate(post): s['id'] = 'real.ch1.out#%d' % (n + 1)
        real[mode] = {'ch1.pre': pre, 'ch1.post': post}
        rp = REAL_SRC[mode]
        if os.path.exists(rp): # v5 현실 대본이 있으면 그것으로 현실 묶음을 바꾸고, 게임 쪽 키(ch1.open.v5·ch1.station.exit·cut.N 대사)는 더함
            rk = parse(mode, rp, used)
            for k, v in rk.items():
                if not k.startswith('real.'): ks[k] = v
            real[mode] = real_v5(rk); out['realSource'] = 'v5'
            print('[v5 현실 대본]', mode, {k: len(v) for k, v in real[mode].items()})
        for chn, cp in ((2, CH2_SRC[mode]), (3, CH3_SRC[mode]), (4, CH4_SRC[mode]), (5, CH5_SRC[mode])):
            if not os.path.exists(cp): continue  # 2·3장: 게임 키는 그대로 더하고, real.b23.*·real.b34.* 는 묶음 ch2.post·ch3.post 로
            ck = parse(mode, cp, used)
            for k, v in ck.items():
                if k.startswith('cut.'): ks[k + '.script'] = v; continue  # 5장 cut.6 대본(샷 설명)은 연출 담당 몫 — 엔진 컷 대사 덮기와 섞이지 않게 이름을 바꿔 둠
                if not k.startswith('real.'): ks[k] = v
            r2 = real_v5({k: v for k, v in ck.items() if k.startswith('real.')})
            real[mode].update(r2)
            print('[%d장 대본]' % chn, mode, os.path.basename(cp), len([k for k in ck if not k.startswith('real.')]), '키, 현실', {k: len(v) for k, v in r2.items()})
            if chn == 3: exps.extend(experiences(mode, cp))
            if chn in (4, 5): expsN.setdefault(chn, []).extend(experiences(mode, cp))
    out['real'] = real
    json.dump({'schema': 'mdg-experiences/1', 'note': '3장 대본의 [체험: …] 표기(연출 엔진 담당이 구현할 목록). key = 그 줄이 속한 대본 키, n = 키 안에서의 차례. 대본 글은 바꾸지 않음.', 'items': exps},
              open(EXP_OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for chn, lst in expsN.items():
        json.dump({'schema': 'mdg-experiences/1', 'note': '%d장 대본의 [체험: …] 표기(연출 엔진 담당이 구현할 목록). key = 그 줄이 속한 대본 키, n = 키 안에서의 차례. 대본 글은 바꾸지 않음. 게임 장치로 이미 구현된 것은 impl 에 적음.' % chn,
                   'items': [dict(e, impl=impl_note(chn, e)) for e in lst]}, open(EXP_OUT_N[chn], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('[%d장 체험 목록]' % chn, {m: sum(1 for e in lst if e['mode'] == m) for m in ('kid', 'adult')})
    print('[체험 목록]', {m: sum(1 for e in exps if e['mode'] == m) for m in ('kid', 'adult')}, '→', os.path.basename(EXP_OUT))
    # 카드 제목·물음 덮어쓰기(사용자 요청, text/ch1_card_titles.json): 결과 줄은 대본 그대로
    ov_p = os.path.join(B, 'text', 'ch1_card_titles.json')
    if os.path.exists(ov_p):
        ov = json.load(open(ov_p, encoding='utf-8'))
        for mode in SRC:
            for k, title in (ov.get(mode) or {}).items():
                if k in out[mode] and out[mode][k]:
                    old = out[mode][k][0]['title']; out[mode][k][0]['title'] = title
                    if old != title: used.append((mode, old, title, '대합실 카드 제목을 상황이 보이게(사용자 요청, ch1_card_titles.json) — ' + k))
            for k, ask in ((ov.get('ask') or {}).get(mode) or {}).items():
                ent = out[mode].get(k)
                if ent is not None and not any('ask' in e for e in ent):
                    ent.append({'ask': ask}); used.append((mode, '(묻는 말 없음)', ask, '카드 위 물음(사용자 요청, 대본 상황 문장의 물음) — ' + k))
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # 고친 기록
    lines = ['# ch1_v4 고침 기록', '', '대본 내용은 바꾸지 않음. 맞춤법·띄어쓰기(FIXES 표)와 사용자 요청 카드 제목·물음(ch1_card_titles.json)만 기록.', '']
    seen = set()
    for m, a, b, why in used:
        if (m, a) in seen: continue
        seen.add((m, a)); lines.append('- [%s] `%s` → `%s` — %s' % (m, a, b, why))
    if not seen:
        pass
    if not any(w.startswith('대합실') or w.startswith('카드') for _, _, _, w in used):
        lines.append('- 맞춤법·띄어쓰기: 고친 것 없음(두 대본 모두 오류를 찾지 못함).')
    else:
        lines.append('- 맞춤법·띄어쓰기: 고친 것 없음(두 대본 모두 오류를 찾지 못함). 위는 사용자 요청 교체.')
    open(LOG, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    n = {m: len(out[m]) for m in SRC}
    print('ch1_v4.json 키 수', n, '현실 장면', {m: {k: len(v) for k, v in real[m].items()} for m in real})


if __name__ == '__main__':
    main()
