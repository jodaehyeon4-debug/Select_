#!/usr/bin/env python3
"""마음역 광차 — v3 말투·분량 검사(01_plan_v3_side.md C절).

  python3 check_v3_tone.py [--kid-page 40] [--adult-page 50]

검사 대상: data/chapter1.json(사람에게 보이는 글), data/facts.json(통계 화면 글), text/ch1_final.json.
- Q    : 플레이어에게 묻는 물음표 문장(서술·안내·선택지·달비 대사·철학자 글). 동승자끼리 주고받는 대사는 제외.
- YOU  : 플레이어를 '너'로 부르는 말(너는/너의/네가/너를/너도/너한테/네 ○○) — 서술·안내·선택지·달비 대사.
- MIX  : 말투 섞임. 달비 대사에 존댓말 어미, 어린이 서술·안내가 해요체가 아님, 어른 서술이 해요체로 끝남,
         어색한 높임(하실게요·드릴게요·하시겠어요 등)이 서술·안내에 있음.
- PAGE : 대화창 2줄 넘는 쪽(어린이 kid-page자, 어른 adult-page자, 공백 포함; 게임 paginate처럼 어린이는 한 쪽 2문장)
         또는 한 조각이 3쪽을 넘음.
- LONG : (참고) 어린이 문장이 28자(공백 포함)를 넘음. 0이 아니어도 실패로 치지 않음.
종료 코드: Q·YOU·MIX·PAGE 중 하나라도 있으면 1.
"""
import argparse, json, os, re, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--kid-page', type=int, default=40)
ap.add_argument('--adult-page', type=int, default=50)
a = ap.parse_args()

YOU = re.compile(r'(?<![가-힣])(너는|너의|네가|너를|너도|너한테|너랑|네\s)')
HON_AWK = re.compile(r'(하실게요|드릴게요|하시겠어요|되실게요|주실게요|가실게요)')
POLITE_END = re.compile(r'(요|니다|니까|세요|십시오)[.?!…]*$')
QUOTE = re.compile(r'["“][^"”]*["”]')

def sentences(p):
    """게임 kit.js sentences()와 같은 규칙: 따옴표 안에서는 끊지 않음."""
    out, buf, inq = [], '', False
    for i, c in enumerate(p):
        buf += c
        if c in '"“”':
            inq = True if c == '“' else False if c == '”' else not inq
            if not inq and i > 0 and re.match(r'[.?!…~]', p[i - 1]) and (i + 1 >= len(p) or p[i + 1].isspace()):
                out.append(buf.strip()); buf = ''
            continue
        if not inq and c in '.?!' and (i + 1 >= len(p) or p[i + 1].isspace()):
            out.append(buf.strip()); buf = ''
    if buf.strip():
        out.append(buf.strip())
    return [s for s in out if s]

def paginate(text, kid, limit):
    pages = []
    for para in [x.strip() for x in re.split(r'\n+', text) if x.strip()]:
        cur = []
        for sn in sentences(para):
            cand = ' '.join(cur + [sn])
            if cur and (len(cur) >= (2 if kid else 99) or len(cand) > limit):
                pages.append(' '.join(cur)); cur = []
            cur.append(sn)
        if cur:
            pages.append(' '.join(cur))
    return pages

issues = []
stats = {'kid_long': []}
def add(code, where, msg):
    issues.append((code, where, msg))

def narr_part(s):
    """따옴표 대사를 뺀 서술 부분."""
    return QUOTE.sub('', s).strip()

def check_narration(where, text, kid, allow_q=False):
    n = narr_part(text)
    if not allow_q and '?' in n:
        add('Q', where, text)
    if YOU.search(n):
        add('YOU', where, text)
    if HON_AWK.search(n):
        add('MIX', where, '어색한 높임: ' + text)
    for s in sentences(n):
        s2 = s.strip()
        if not s2 or re.fullmatch(r'[^가-힣]*', s2):
            continue
        # 어린이 서술 문장은 해요체로 끝나야 함(6자 이하 의성어·조각 문장은 제외)
        if kid and len(s2) > 6 and not re.search(r'요[.!?…]*$', s2):
            add('MIX', where, '어린이 서술이 해요체가 아님: ' + s2)
        if not kid and re.search(r'요[.!?…]*$', s2):
            add('MIX', where, '어른 서술이 해요체로 끝남: ' + s2)
        if kid and len(s2) > 28:
            stats['kid_long'].append((where, s2))

def check_dalbi(where, line):
    q = line.strip().strip('"“”')
    if '?' in q:
        add('Q', where, '달비 질문: ' + line)
    if YOU.search(q):
        add('YOU', where, '달비: ' + line)
    for s in sentences(q):
        if POLITE_END.search(s.strip()):
            add('MIX', where, '달비 존댓말: ' + s)

def check_pages(where, pages, kid, limit, max_pages=3):
    for p in pages:
        if len(p) > limit:
            add('PAGE', where, f'{len(p)}자 쪽: {p}')
    if len(pages) > max_pages:
        add('PAGE', where, f'{len(pages)}쪽(최대 {max_pages})')

# ── chapter1.json
ch = json.load(open(os.path.join(BASE, 'data', 'chapter1.json'), encoding='utf-8'))
for mode in ('kid', 'adult'):
    kid = mode == 'kid'; lim = a.kid_page if kid else a.adult_page
    for it in ch['items'][mode]:
        w = f'ch1.{mode}.{it["id"]}'
        if it.get('lead'):
            check_dalbi(w + '.lead', it['lead'])
            check_pages(w + '.lead', [it['lead']], kid, lim, 1)  # 게임은 lead를 달비 한 쪽으로 그대로 띄움
        pages = []
        for pg in it.get('situation') or []:
            j = ' '.join(x for x in pg if x)
            check_narration(w + '.situation', j, kid)
            pages += paginate(j, kid, lim)
        check_pages(w + '.situation', pages, kid, lim)
        if it.get('ask'):
            check_narration(w + '.ask', it['ask'], kid)
            check_pages(w + '.ask', [it['ask']], kid, lim, 1)
        for c in it.get('choices') or []:
            lab = c['label']
            if '?' in lab: add('Q', w + '.choice', lab)
            if YOU.search(lab): add('YOU', w + '.choice', lab)
            # 선택지는 두 모드 모두 짧은 한다체·명사형(RPG 메뉴처럼). 해요체 금지
            if re.search(r'요$', lab): add('MIX', w + '.choice', '선택지 해요체: ' + lab)
            if re.search(r'(니다|세요|까)$', lab): add('MIX', w + '.choice', '선택지 높임·질문형: ' + lab)
        for p in it.get('philosophers') or []:
            check_narration(f'{w}.phil.{p["who"]}', p['line'], kid)
        if it.get('piagetNote'):
            check_narration(w + '.piagetNote', it['piagetNote'], kid)

# ── facts.json (통계 화면 글)
fa = json.load(open(os.path.join(BASE, 'data', 'facts.json'), encoding='utf-8'))
for k, s in fa['stats'].items():
    kd = s.get('kid') or {}
    for f in ('label', 'src'):
        if kd.get(f):
            t = kd[f]
            if '?' in t or YOU.search(t): add('Q' if '?' in t else 'YOU', f'facts.{k}.kid.{f}', t)
    sn = s.get('screenNote') or {}
    if isinstance(sn, dict):
        if sn.get('kid'): check_narration(f'facts.{k}.screenNote.kid', sn['kid'], True)
        if sn.get('adult'): check_narration(f'facts.{k}.screenNote.adult', sn['adult'], False)

# ── ch1_final.json
fin = json.load(open(os.path.join(BASE, 'text', 'ch1_final.json'), encoding='utf-8'))
for mid, text in fin.items():
    mode = 'kid' if mid.endswith('.kid') else 'adult' if mid.endswith('.adult') else 'both'
    kid = mode != 'adult'; lim = a.kid_page if kid else a.adult_page
    slot = mid.split('.')[0]
    if slot == 'ride':  # 동승자끼리 대사: 말투는 인물 몫. '너' 호칭·길이만 본다
        for ln in text.split('\n'):
            body = re.sub(r'^[^:]{1,8}:\s*', '', ln)
            if len(body) > lim: add('PAGE', mid, f'{len(body)}자 줄: {ln}')
        if len(text.split('\n')) > 3: add('PAGE', mid, '4줄 이상')
        continue
    paras = [p for p in text.split('\n') if p.strip()]
    for i, p in enumerate(paras):
        if re.match(r'^["“]', p):
            # 따옴표로 시작하는 문단: 앞뒤 문단에 '달비'가 있으면 달비 대사(게임과 같은 규칙)
            near = (paras[i - 1] if i else '') + (paras[i + 1] if i + 1 < len(paras) else '')
            if '달비' in near: check_dalbi(mid, p)
            else:
                if '?' in p: add('Q', mid, '질문 대사: ' + p)
        else:
            check_narration(mid, p, kid if slot != 'teacher' else True)
            for qd in QUOTE.findall(p):
                if '?' in qd: add('Q', mid, '질문 대사: ' + qd)
    check_pages(mid, paginate(text, kid, lim), kid, lim)

codes = ['Q', 'YOU', 'MIX', 'PAGE']
print('# v3 말투·분량 검사')
for c in codes:
    n = sum(1 for x in issues if x[0] == c)
    print(f'- {c}: {n}')
print(f'- LONG(참고, 어린이 28자 초과 문장): {len(stats["kid_long"])}')
for c, w, m in issues:
    print(f'  [{c}] {w} · {m}')
for w, s in stats['kid_long']:
    print(f'  [LONG] {w} · {len(s)}자 · {s}')
sys.exit(1 if issues else 0)
