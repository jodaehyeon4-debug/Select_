#!/usr/bin/env python3
"""어른 둘 — 가게 주인(노인, 선 키 34칸·완만한 구부정)과 엄마(어른 36칸) 옆모습 도트, 오른쪽을 보는 그림.
v2(Neon 검수 반영): 주인 = 정리된 은발 + 밝은 렌즈의 동그란 안경 + 짧은 은빛 수염 + 따뜻한 갈색 가디건 + 남색 앞치마,
등 혹(숄처럼 보이던 것) 없앰. 엄마 = 올림머리 + 청록 스웨터 + 크림 앞치마.
같은 인형(엉덩이→어깨 기둥 + 팔다리 선)에 머리·옷 색만 바꿈. 칸 44×40, 발 기준 (20, 39).
출력: assets_src/dir/{owner,mom}.png + .json"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip, form_shade
import char_body as CB   # char_v2: 손 도트 소매·손 조각

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets_src', 'dir')
FW, FH = 44, 40
GROUND = 39

HEAD_OWNER = [  # char_v1 가게 주인: 은발 결(C/c/k) · 귀 · 동그란 안경(k 테 + L 렌즈 + 눈 E) · 흰 눈썹 · 짧은 은빛 수염 2단
    "...OOOOO....",
    "..OCCCCcOO..",
    ".OCCcccccO..",
    "OcCccSSSSSO.",
    "OkcSS<<SSSO.",
    "OkcqSSkkSSO.",
    "OkcsSkLEkSSO",
    "OkcqSSkkSBO.",
    "OkccSSSSSSO.",
    "Okc<C<C<c<O.",
    ".Okc<<<cO...",
    "..OOkcckO...",
]
HEAD_NO = [  # char_v1 노진수 기관사(본편 광차 위 노진수 기준): 금줄 기관사 모자(빛 받는 윗면 · 휘장 · 짙은 챙) +
    # 옆머리 은발(C/c) · 귀 · 흰 눈썹(<) · 코끝 · 흰 콧수염과 턱수염 2단(< 밝음 / > 그늘). 눈 (7,7)
    "..OOOOOOO....",
    ".O{{{((((O...",
    "O{{(((((()O..",
    "O][[[^[[[]OO.",
    ".OOOOOo}}}}oO",
    "OCcqSSSSSSO..",
    "OCcsSS<<SSO..",
    "OCCqSSSESSSO.",
    "OccsSSSSSBO..",
    "Oc<<>SS<<<<O.",
    ".Oc<<<<<<<O..",
    "..Oc><<<>O...",
]
HEAD_MOM = [  # char_v1 엄마: 올림머리(뒤 위, 윤기 Q) · 옆으로 넘긴 앞머리 결(K) · 귀
    "..OOO.......",
    ".OQhHOOOOO..",
    ".OhHKOhQQhO.",
    "..OOHhQQhHHO",
    "..OHhhhHHHHO",
    ".OHHHHHHKHSO",
    ".OHKSsSSSESO",
    ".OHKsqSSSESO",
    "..OHHsSSSSBO",
    "...OKqSSSSO.",
    "....OOOOOO..",
]
HEAD_YOON = [  # char_v1 윤 팀장(45): 턱선 단발(귀 덮음), 윤기 띠, 끝이 안으로 말린 머리끝
    "...OOOOOO...",
    "..OHhQQhHO..",
    ".OHhQQhhHHO.",
    ".OHhhhHHHHHO",
    ".OHHHHHHHKHO",
    ".OHHHHHHHSSO",
    ".OHHHKsSSESO",
    ".OHHHHqSSESO",
    ".OHHKHsSSSBO",
    "..OOHOqSSSO.",
    ".....OOOOO..",
]
HEAD_OCJ = [  # 오춘자 할머니: 짧은 은회색 파마머리 + 이마에 밀어 올린 놋쇠 돋보기, 수염 없음
    "..OOOOOO....",
    ".OcCcCcCO...",
    "OCcCcCcCcO..",
    "OcCcCcCcCO..",
    "OcCyLyyLyO..",
    "OkcSSSSSSSO.",
    "OkcqSSSESSO.",
    "OkcsSSSSSBO.",
    ".OcSSSSSSSO.",
    ".OcSSSSSSO..",
    "..OOSSSSO...",
    "...OOOOO....",
]
FACES = {
    'ocj': {'n': [], 'b': [(7, 6, 'k')], 'c': [(7, 6, 'k'), (6, 8, 'q')], 'm': [(6, 8, 'q'), (7, 8, 'O')], 'g': [(6, 8, 'q')], 'w': [(7, 5, 'k')]},
    'owner': {'n': [], 'b': [(7, 6, 'k')], 'c': [(7, 6, 'k'), (6, 9, 'q')], 'm': [(6, 9, 'q'), (7, 9, 'O')],
              'g': [(6, 6, 'X'), (6, 5, 'X'), (5, 6, 'X'), (8, 7, 'X')], 'w': [(6, 4, 'k'), (7, 4, 'k')]},
    'no': {'n': [], 'b': [(7, 7, 'q'), (6, 7, 'q')], 'c': [(7, 7, 'k'), (6, 7, 'k'), (8, 7, 'S'), (8, 10, 'q')], 'm': [(8, 10, 'O'), (9, 10, 'q')], 'g': [], 'w': [(6, 5, '<'), (7, 5, '<'), (6, 6, 'S'), (7, 6, 'S'), (7, 8, 'E')]},
    'mom': {'n': [], 'b': [(9, 6, 'S'), (8, 7, 'E')], 'c': [(9, 6, 'S'), (9, 7, 'E'), (8, 7, 'E')], 'm': [(10, 8, 'q')],
            'w': [(9, 5, 'E')], 'g': []},
}
STYLES = {
    'owner': dict(head=HEAD_OWNER, faces=FACES['owner'], hy=28, garment='apron', collar='W', remap={'T': 'F', 't': 'f'}),
    'no': dict(head=HEAD_NO, faces=FACES['no'], hy=26, detail='uniform', garment='uniform', remap={'T': 'N', 't': 'v', 'P': 'N', 'p': 'v', 'i': 'Y', 'D': 'v', 'd': 'O', 'k': 'o'}),
    'yoon': dict(head=HEAD_YOON, faces=FACES['mom'], hy=26, garment='blazer', remap={'T': 'l', 't': 'O', 'P': 'I', 'p': 'J', 'i': 'J', 'D': 'e', 'd': 'l', 'H': 'K', 'h': 'H', 'Q': 'h'}),
    'ocj': dict(head=HEAD_OCJ, faces=FACES['ocj'], hy=28, garment='skirt', remap={'T': '6', 't': 'o', 'P': 'P', 'p': 'p', 'i': 'i', 'D': 'k', 'd': 'o'}),
    'mom': dict(head=HEAD_MOM, faces=FACES['mom'], hy=26, detail='apron', garment='apron', remap={'T': '8', 't': '9', 'P': 'I', 'p': 'J', 'i': 'J', 'D': 'N', 'd': 'v'}),
}


def leg(cv, hip, knee, ank, col, shoe):
    cv.line(hip[0], hip[1], knee[0], knee[1], col, 2)
    cv.line(knee[0], knee[1], ank[0], ank[1], col, 2)
    fx, fy = ank
    cv.hline(fx - 1, fx + 3, fy + 1, shoe); cv.hline(fx - 1, fx + 3, fy + 2, 'O')


def arm(cv, sh, el, hd, col, dark, front=True, cuff=None):
    """char_v2: 어깨 머리·팔꿈치·커프스·3×3 손(엄지) — tools/char_body.py"""
    return CB.sleeve(cv, sh, el, hd, col, dark, 'k', cuff=cuff or dark, front=front)


def torso(body, front, st, sx, sy, hx, hy, h):
    """char_v2 손 도트 몸통: 줄마다 등선·앞선을 따로 찍어 둥근 어깨·가슴·허리 곡선, 옷 종류(garment)별 형태.
    글자 = T/t/k 윗옷(밝/그늘/짙음) · P/p/i 둘째 옷(앞치마·코트 자락·블라우스·치마)/그늘/포인트 · D/d 다리 — 인물별 remap 이 색을 정함.
    body = 몸 층(뒷다리 위), front = 앞다리 위 층(앞치마·코트 자락·치마가 앞다리를 덮음)."""
    g = st.get('garment', 'apron'); n = hy - sy; R = []
    for i in range(n + 1):
        y = sy + i; k = i / max(1, n); cx = round(sx + (hx - sx) * k)
        bump = round(0.6 * h * (1 - abs(k - 0.3) * 2.2)) if h > 0 else 0   # 완만한 굽은 등
        x0 = cx - 4 - max(0, bump); x1 = cx + 3
        if i == 0: x0 += 1; x1 -= 1                     # 둥근 어깨 윗줄
        if 2 <= i <= 5: x1 += 1                         # 가슴(팔 앞으로 1칸)
        body.hline(x0, x1, y, 'T'); body.put(x0, y, 't')
        R.append((cx, x0, x1))
    F = lambda i: R[max(0, min(n, i))]
    def seat(c='D', c2='d', drop=2):   # 바지 엉덩이(다리 선 두 개가 몸에 붙게)
        for y in range(hy + 1, hy + 1 + drop): body.hline(hx - 3, hx + 3, y, c); body.put(hx - 3, y, c2)
    def lower(c, c2, y1, back, fwd, both=False, fold=()):
        """허리 아래 자락(앞치마·코트·치마): y hy+1..y1, 뒤끝 hx+back-, 앞끝 hx+fwd+ (아래로 갈수록 퍼짐)"""
        for y in range(hy + 1, y1 + 1):
            fl = (y - hy) // 3; a = hx + back - (fl if both else 0); b = hx + fwd + fl
            body.hline(a, b, y, c); body.put(a, y, c2); front.hline(max(a, hx - 1), b, y, c)
            for fx in fold:
                if y >= hy + 3: front.put(hx + fx + (fl if fx > 1 else 0), y, c2)
        body.hline(hx + back - ((y1 - hy) // 3 if both else 0), hx + fwd + (y1 - hy) // 3, y1, c2); front.hline(hx - 1, hx + fwd + (y1 - hy) // 3, y1, c2)
    if g == 'apron':   # 셔츠·가디건 위 앞치마: 가슴받이 + 목끈 + 허리끈과 등 뒤 나비 매듭 + 무릎 위 자락 + 앞주머니
        for i in range(3, n + 1):
            cx, x0, x1 = F(i); body.hline(cx, x1, sy + i, 'P'); body.put(cx, sy + i, 'p')
        body.line(sx - 1, sy, F(3)[0], sy + 3, 'P')                       # 목끈
        w = n - 2; cx, x0, x1 = F(w); y = sy + w
        body.hline(x0, cx, y, 'P'); body.put(x0 + 1, y - 1, 'P'); body.put(x0 + 1, y + 1, 'p'); body.put(x0 + 2, y + 2, 'p')   # 허리끈 + 등 뒤 매듭(실루엣 안쪽)과 늘어진 끈
        for y in range(sy + w, hy + 1): body.hline(F(y - sy)[0] - 1, F(y - sy)[2], y, 'P'); body.put(F(y - sy)[0] - 1, y, 'p')
        lower('P', 'p', hy + 6, -1, 4, fold=(3,))
        front.hline(hx + 1, hx + 3, hy + 1, 'p'); front.vline(hx + 1, hy + 2, hy + 3, 'p'); front.put(hx + 2, hy + 3, 'i')   # 앞주머니
        if st.get('collar'): body.put(sx + 2, sy, st['collar']); body.put(sx + 1, sy + 1, st['collar'])
    elif g in ('uniform', 'coat'):   # 무릎 위 코트: 깃(라펠) · 앞섶 · 단추 · 허리띠(제복) · 주머니 덮개 · 뒤트임
        body.line(sx + 2, sy, F(3)[2] - 1, sy + 3, 'p')                   # 라펠 선
        for i in range(3, n + 1): body.put(F(i)[2] - 1, sy + i, 'p')      # 앞섶
        lower('T', 't', hy + 6, -3, 3)
        for y in range(hy + 1, hy + 6): front.put(hx + 2 + (y - hy) // 3, y, 'p')
        front.hline(hx, hx + 2, hy + 2, 'p'); body.put(hx - 2, hy + 5, 't'); body.put(hx - 2, hy + 6, 'O')   # 주머니 덮개·뒤트임
        if g == 'uniform':
            body.put(sx + 2, sy, '<'); body.put(sx + 1, sy, '>'); body.put(sx + 2, sy + 1, '>')   # 흰 셔츠 깃
            body.hline(sx - 2, sx, sy, '['); body.put(sx - 3, sy, ']')                           # 금 견장
            for i in (3, 6): body.put(F(i)[2], sy + i, '[')
            cx, x0, x1 = F(n - 1); body.hline(x0 + 1, x1, sy + n - 1, 'o'); body.put(x1 - 1, sy + n - 1, '[')   # 허리띠·버클
            front.put(hx + 3, hy + 2, '[')
        else:
            for i in (4, 8):
                if i < n: body.put(F(i)[2], sy + i, '>')
    elif g == 'knit':   # 니트: 골지 목둘레 · 골지 밑단(엉덩이까지) · 바지
        body.put(sx + 1, sy, 'k'); body.put(sx + 2, sy + 1, 'k')
        for i in (n - 1, n):
            cx, x0, x1 = F(i)
            for x in range(x0, x1 + 1): body.put(x, sy + i, 't' if x % 2 else 'T')
        seat()
    elif g == 'shirt':  # 셔츠 + 넥타이(i) + 가슴 주머니 + 허리띠
        body.put(sx + 2, sy, 'W'); body.put(sx + 1, sy, 'W'); body.put(sx + 2, sy + 1, 'c')
        for i in range(1, 7): body.put(F(i)[2] - 1, sy + i, 'i')
        for i in (5, 6): body.put(F(i)[2] - 2, sy + i, 'i')
        body.put(F(7)[2] - 1, sy + 7, 'p'); body.hline(F(3)[2] - 4, F(3)[2] - 3, sy + 3, 'p')
        cx, x0, x1 = F(n); body.hline(x0, x1, hy, 'O'); body.put(x1 - 1, hy, 'c')
        seat()
    elif g in ('cardi', 'blazer'):   # 앞이 열린 가디건/재킷 + 안의 블라우스 V(P) + 단추 + 엉덩이 덮는 밑단
        for i in range(0, 5):
            cx, x0, x1 = F(i); wv = (3, 3, 2, 2, 1)[i]; body.hline(x1 - wv + 1, x1, sy + i, 'P')
        if g == 'blazer': body.line(sx + 1, sy, F(4)[2] - 1, sy + 4, 'k')
        for i in (6, 9):
            if i < n: body.put(F(i)[2], sy + i, 'k')
        for y in range(hy + 1, hy + 3): body.hline(hx - 3, hx + 3, y, 'T'); body.put(hx - 3, y, 't'); front.hline(hx - 1, hx + 3, y, 'T')
        front.hline(hx - 1, hx + 3, hy + 2, 't')
        body.hline(hx - 3, hx + 3, hy + 3, 'D')
    elif g == 'skirt':  # 가디건(단추) + 종아리까지 오는 A자 긴 치마(주름 두 줄)
        for i in (3, 6, 9):
            if i < n: body.put(F(i)[2], sy + i, 'k')
        cx, x0, x1 = F(n - 1)
        for y in range(sy + n - 1, hy + 1): body.hline(F(y - sy)[1] + 1, F(y - sy)[2], y, 'P')
        lower('P', 'p', hy + 7, -3, 3, both=True, fold=(0, 2))


def frame(p, st):
    cv = Canvas(FW, FH)
    h = p.get('hunch', 0.6); by = p.get('by', 0)
    hx, hy = 20 + p.get('hipx', 0), p.get('hy', st['hy']) + by
    sx = hx + round(4 * h) + p.get('lean', 0); sy = hy - 11 + round(3 * h) + p.get('sdy', 0)
    fF = p.get('fF', (hx + 2, GROUND - 2)); fB = p.get('fB', (hx - 2, GROUND - 2))
    lift = lambda f: 1 if f[1] < GROUND - 2 else 0
    kF = p.get('kF') or (round((hx + fF[0]) / 2) + 2, round((hy + fF[1]) / 2) - lift(fF)); kB = p.get('kB') or (round((hx - 2 + fB[0]) / 2) + 1, round((hy + fB[1]) / 2) - lift(fB))
    shF, shB = (sx + 1, sy + 2), (sx - 2, sy + 2)
    aF = p.get('aF', ((sx + 2, sy + 6), (sx + 3, sy + 10))); aB = p.get('aB', ((sx - 1, sy + 6), (sx, sy + 10)))
    if p.get('chair'):  # 사무실 의자(앉은 자세 뒤)
        ch = Canvas(FW, FH); cx0 = hx - 7
        ch.rect(cx0, hy + 2, 13, 2, 'k'); ch.hline(cx0, cx0 + 12, hy + 2, 'c'); ch.rect(cx0 - 1, hy - 10, 3, 13, 'k'); ch.vline(cx0, hy - 9, hy, 'c')
        ch.vline(cx0 + 6, hy + 4, GROUND - 2, 'o'); ch.hline(cx0 + 1, cx0 + 11, GROUND - 1, 'o'); ch.put(cx0 + 1, GROUND, 'O'); ch.put(cx0 + 11, GROUND, 'O')
        ch.outline('O'); cv.over(ch)
    if st.get('long_hair'):
        lh = Canvas(FW, FH); hx2 = sx - 6 + p.get('hdx', 0) + round(2 * h); hy2 = sy - 2 + p.get('hdy', 0)
        for y in range(hy2, hy2 + 8): lh.hline(hx2, hx2 + 3, y, 'H')
        lh.hline(hx2, hx2 + 2, hy2 + 8, 'h'); cv.over(lh)
    back = Canvas(FW, FH)
    arm(back, shB, aB[0], aB[1], 't', 'k', front=False)
    leg(back, (hx - 1, hy), kB, fB, 'd', 'o')
    cv.over(back)
    body = Canvas(FW, FH); front = Canvas(FW, FH)
    leg(front, (hx + 1, hy), kF, fF, 'D', 'd')
    fl = Canvas(FW, FH)
    torso(body, fl, st, sx, sy, hx, hy, h)   # char_v2 손 도트 몸통(옷 종류별)
    cv.over(body)
    front.over(fl)
    cv.over(front)
    hd = Canvas(FW, FH)
    ox, oy = sx - 5 + p.get('hdx', 0) + round(2 * h), sy - 10 + p.get('hdy', 0) + round(2 * h) + st.get('head_dy', 0)
    cap = st.get('cap')
    hc = Canvas(13 if cap else 12, 12); hc.blit(st['head'], 0, 0)
    if cap:  # 기관사 모자(어린이 hero_d 와 같은 CAP 그림·같은 자리 — 머리 조각이 같아 크기도 맞음). 색 글자는 옷 바꿈표(remap)를 피해 임시 글자로 두었다가 마지막에 되돌림
        from draw_dir_kids import CAP
        for j, r in enumerate(CAP):
            for i, ch in enumerate(r):
                if ch != '.': hc.put(i, j, CAP_TMP.get(ch, ch))
        hc.put(1, 6, 'K')
    for (x, y, c) in st['faces'].get(p.get('head', 'n'), []): hc.put(x, y, c)
    if p.get('mouth'):
        for (x, y, c) in st['faces']['m']: hc.put(x, y, c)
    if p.get('glow'):  # 검수 v4(어린이와 같은 규칙): 모니터 반사광 = 모니터를 향한 앞쪽 윤곽 1칸(줄마다 가장 앞 칸)에만 — 정수리·반대쪽 뺨 번짐 금지
        rows = {}
        for (x, y), c in hc.px.items():
            if c not in ('O', 'E', 'K', 'k'): rows[y] = max(rows.get(y, -1), x)
        for y, x in rows.items():
            if x < 7: continue
            c = hc.px[(x, y)]
            if c in ('S', 's', 'q', 'B'): hc.px[(x, y)] = 'V'
            elif c in ('H', 'h'): hc.px[(x, y)] = 'w'
    if p.get('lookback'): hc = hc.flipx(); ox -= 4 if cap else 3
    hd.over(hc, ox, oy); cv.over(hd)
    if st.get('muffler'):  # 이끼색 머플러 + 뒤로 늘어진 끝
        sc = Canvas(FW, FH); my = sy - 1 + st.get('head_dy', 0) // 2
        sc.hline(sx - 3, sx + 3, my, 'M'); sc.hline(sx - 3, sx + 3, my + 1, 'm'); sc.put(sx + 3, my, 'm')
        t = p.get('tail', 0)
        for (dx, dy, c) in [[(-4, 1, 'M'), (-5, 2, 'M'), (-5, 3, 'm'), (-5, 4, 'n')], [(-4, 1, 'M'), (-5, 1, 'm'), (-6, 2, 'M'), (-6, 3, 'n')]][t % 2]: sc.put(sx + dx, my + dy, c)
        cv.over(sc)
    fa = Canvas(FW, FH)
    hand_px = arm(fa, shF, aF[0], aF[1], 'T', 't', cuff='[' if st.get('garment') == 'uniform' else ('k' if st.get('garment') == 'knit' else None))   # 제복 소매 끝 금줄 · 니트 골지
    it = p.get('item'); x, y = aF[1]
    if it == 'cd':  # 은빛 원판 + 노란 광차 표지
        x += 1; y -= 4
        fa.rect(x, y, 5, 5, 'c'); fa.rect(x + 1, y, 3, 5, 'C'); fa.rect(x, y + 1, 5, 3, 'C'); fa.put(x + 2, y + 2, 'k'); fa.put(x + 1, y + 1, 'X'); fa.put(x + 3, y + 3, 'Y')
        fa.put(x, y, '.'); fa.put(x + 4, y, '.'); fa.put(x, y + 4, '.'); fa.put(x + 4, y + 4, '.')
    elif it == 'clock':
        x += 1; y -= 3; fa.rect(x, y, 4, 4, 'y'); fa.rect(x + 1, y + 1, 2, 2, 'W'); fa.put(x + 1, y + 1, 'O')
    elif it == 'coin':
        fa.rect(x + 2, y - 2, 2, 2, 'Y'); fa.put(x + 2, y - 2, 'L')
    elif it == 'bowl':  # 국그릇(김은 엔진 소품)
        fa.rect(x, y - 3, 6, 3, 'W'); fa.hline(x, x + 5, y - 3, 'c'); fa.hline(x + 1, x + 4, y, 'c'); fa.hline(x + 1, x + 4, y - 4, 'y')
    elif it == 'phone':
        fa.rect(x + 1, y - 5, 3, 6, 'c'); fa.rect(x + 2, y - 4, 1, 4, 'V'); fa.put(x + 3, y - 5, 'X')   # 검수: 밝은 휴대폰(머리카락에 묻히지 않게)
    elif it == 'papers':
        fa.rect(x, y - 3, 6, 5, 'W'); fa.hline(x + 1, x + 4, y - 2, 'c'); fa.hline(x + 1, x + 4, y, 'c')
    elif it == 'pencil':
        fa.line(x + 1, y - 1, x + 4, y - 3, 'Y'); fa.put(x + 4, y - 3, 'O')
    elif it == 'eraser':
        fa.rect(x + 1, y - 1, 2, 2, 'W')
    elif it == 'spoon':
        fa.line(x + 1, y, x + 4, y - 3, 'c'); fa.rect(x + 4, y - 4, 2, 2, 'C')
    elif it == 'bill':
        fa.rect(x + 1, y - 2, 4, 2, 'M'); fa.put(x + 2, y - 2, 'W')
    elif it == 'cdh':
        fa.rect(x + 1, y - 3, 4, 4, 'C'); fa.put(x + 2, y - 2, 'k'); fa.put(x + 1, y - 3, 'X')
    elif it == 'broom':  # 빗자루(자루 + 솔)
        fa.line(x + 1, y - 9, x + 3, y + 6, 'D'); fa.rect(x + 1, y + 6, 6, 3, 'T' if False else 'J'); fa.hline(x + 1, x + 6, y + 9, 'y')
    elif it == 'book':  # 노란 수첩
        fa.rect(x + 1, y - 3, 4, 5, 'Y'); fa.vline(x + 1, y - 3, y + 1, 'y'); fa.put(x + 3, y - 2, 'L')
    elif it == 'bag':  # 장바구니(천)
        fa.rect(x - 1, y + 1, 7, 6, 'I'); fa.hline(x - 1, x + 5, y + 1, 'J'); fa.line(x, y + 1, x + 2, y - 1, 'J'); fa.line(x + 4, y + 1, x + 2, y - 1, 'J'); fa.put(x + 1, y + 3, '9')
    elif it == 'weight':  # 등불 모양 놋쇠 추
        fa.vline(x + 2, y - 2, y, 'k'); fa.rect(x, y + 1, 5, 5, 'y'); fa.rect(x + 1, y + 2, 3, 3, 'Y'); fa.put(x + 2, y + 3, 'L'); fa.hline(x, x + 4, y + 6, 'a')
    elif it == 'lamp':  # 기관사 등불(손잡이 + 놋쇠 틀 + 불빛) — 어른 손 아래로 매달림
        fa.vline(x + 2, y - 1, y + 1, 'k'); fa.rect(x, y + 1, 5, 6, 'y'); fa.rect(x + 1, y + 2, 3, 4, 'L'); fa.put(x + 2, y + 3, 'W'); fa.hline(x, x + 4, y + 7, 'a')
    elif it == 'cup':  # 빈 머그컵(흰 몸통 + 손잡이)
        fa.rect(x + 1, y - 3, 3, 4, 'W'); fa.hline(x + 1, x + 3, y - 3, 'c'); fa.put(x + 4, y - 2, 'W'); fa.put(x + 4, y - 1, 'c')
    elif it == 'tape':  # 허리춤 줄자
        fa.rect(x + 1, y - 1, 3, 3, 'Y'); fa.put(x + 2, y, 'O')
    elif it == 'rag':
        fa.rect(x, y, 4, 2, 'C'); fa.put(x + 3, y + 1, 'c')
    elif it == 'ladle':
        fa.line(x + 1, y, x + 4, y - 4, 'k'); fa.rect(x + 4, y - 5, 2, 2, 'c')
    CB.edge(cv, fa, hand_px, cloth=('T', 't', 'P', 'p', 'i', 'k', 'D', 'd', 'M', 'm'), sleeve_dark='k')   # char_v2: 팔 안쪽 윤곽
    cv.over(fa)
    cv.outline('O')
    rm = st['remap']
    if rm: cv.px = {k: rm.get(c, c) for k, c in cv.px.items()}
    if st.get('cap'): cv.px = {k: CAP_BACK.get(c, c) for k, c in cv.px.items()}
    form_shade(cv)   # char_v1: 옷 윗면 빛·등 그늘
    return cv


CAP_TMP = {'P': '\x01', 'p': '\x02', 'i': '\x03'}   # 모자 남색·휘장 테두리(코트 바꿈표 P→N 등에 먹히지 않게)
CAP_BACK = {v: k for k, v in CAP_TMP.items()}


WALK = [(26, 0, 14, 0, 0), (23, 0, 15, 1, 1), (20, 0, 20, 2, 0), (17, 0, 24, 1, -1),   # 어른 보폭 3칸
        (14, 0, 26, 0, 0), (15, 1, 23, 0, 1), (20, 2, 20, 0, 0), (24, 1, 17, 0, -1)]


def owner_poses():
    A = {}; base = dict(fF=(23, 37), fB=(17, 37))
    work = [dict(base, hunch=1.2, by=1, aF=((27, 27), (29, 32)), aB=((24, 27), (26, 32))),
            dict(base, hunch=1.2, by=1, aF=((27, 27), (29, 32)), aB=((24, 27), (26, 32)), item='clock'),
            dict(base, hunch=1.0, aF=((27, 24), (29, 26)), aB=((24, 24), (27, 26)), item='clock'),
            dict(base, hunch=0.8, aF=((28, 20), (30, 17)), aB=((25, 21), (28, 18)), item='clock'),
            dict(base, hunch=0.8, aF=((28, 20), (30, 17)), aB=((25, 21), (28, 18))),
            dict(base, hunch=1.0, aF=((27, 24), (29, 27)), aB=((24, 24), (26, 27)))]
    A['work'] = (work, 5, True)
    A['idle'] = ([dict(base), dict(base, sdy=1), dict(base, sdy=1, head='b'), dict(base)], 3, True)
    A['look_back'] = ([dict(base, hunch=0.8, head='w', lookback=True), dict(base, hunch=0.7, lookback=True)], 3, False)
    A['straighten'] = ([dict(base, hunch=0.7), dict(base, hunch=0.5)], 4, False)
    A['glasses'] = ([dict(base, hunch=0.5, aF=((25, 21), (27, 18))), dict(base, hunch=0.5, aF=((25, 20), (28, 16)), head='b'),
                     dict(base, hunch=0.5, aF=((25, 20), (28, 15)), head='g'), dict(base, hunch=0.5, head='g'), dict(base, hunch=0.5, head='g')], 4, False)
    A['wipe'] = ([dict(base, hunch=0.5, item='cd', aF=((25, 23), (28, 22)), aB=((23, 23), (26 + (i % 2), 22 - (i % 2))), head='c' if i == 3 else 'n') for i in range(4)], 6, True)
    A['talk'] = ([dict(base, hunch=0.5, mouth=True), dict(base, hunch=0.5)], 6, True)
    A['talk_still'] = ([dict(base, hunch=0.5)], 1, False)
    A['smile'] = ([dict(base, hunch=0.5, head='c')], 1, False)
    A['give'] = ([dict(base, hunch=0.45, aF=((26, 22), (30, 22)), item='coin'), dict(base, hunch=0.45, aF=((26, 22), (30, 22)), head='c', item='coin')], 3, True)
    A['hold_cd'] = ([dict(base, hunch=0.5, item='cd', aF=((25, 23), (28, 22)))], 1, False)
    walk = []
    for i, (fx, fl, bx, bl, bob) in enumerate(WALK):  # 느린 노인 걸음(보폭 3칸, 살짝 구부정)
        sw = round(-(fx - 20) * 0.25)
        walk.append(dict(base, hunch=0.6, by=bob, fF=(fx - 1, GROUND - 2 - fl), fB=(bx - 1, GROUND - 2 - bl), aF=((25 + sw // 2, 22 + bob), (26 + sw, 26 + bob)), aB=((22 - sw // 2, 22 + bob), (22 - sw, 26 + bob))))
    A['walk'] = (walk, 7, True)
    A['stand'] = ([dict(base, hunch=0.0)], 1, False)  # 축척 검사(허리 편 키 34칸)
    return A


def no_poses():
    A = {}; base = dict(fF=(23, 37), fB=(17, 37), hunch=0.15)
    A['idle'] = ([dict(base), dict(base, sdy=1), dict(base, sdy=1, head='b'), dict(base)], 3, True)
    A['wave'] = ([dict(base, head='c', aF=((25, 18), (27, 13))), dict(base, head='c', aF=((25, 18), (28, 12)))], 4, True)
    A['talk'] = ([dict(base, mouth=True, aF=((25, 21), (27, 24))), dict(base, aF=((25, 21), (27, 24)))], 6, True)
    A['point'] = ([dict(base, aF=((26, 20), (30, 19))), dict(base, mouth=True, aF=((26, 20), (30, 19)))], 4, True)
    A['tap'] = ([dict(base, hunch=0.4, aF=((26, 22), (29, 26))), dict(base, hunch=0.45, aF=((26, 23), (29, 28)))], 6, False)
    A['smile'] = ([dict(base, head='c')], 1, False)
    walk = []
    for i, (fx, fl, bx, bl, bob) in enumerate(WALK):
        sw = round(-(fx - 20) * 0.4)
        walk.append(dict(base, by=bob, fF=(fx, GROUND - 2 - fl), fB=(bx, GROUND - 2 - bl), aF=((24 + sw // 2, 22 + bob), (25 + sw, 26 + bob)), aB=((21 - sw // 2, 22 + bob), (21 - sw, 26 + bob))))
    A['walk'] = (walk, 9, True)
    A['stand'] = ([dict(base, hunch=0.0)], 1, False)
    # 3→4 부엌 문틈: 식탁 의자에 앉아 전화기를 귀에 대고 이마를 짚음 / 컵 내려놓기
    seat = dict(hy=30, chair=True, hunch=0.5, fF=(28, 37), fB=(27, 37), kF=(28, 30), kB=(27, 31))
    # 4→5 골목: 장바구니 들고 급히 걸음 · 보도블록 턱에 나란히 앉음 · 손등 덮기 · 수첩 건네기
    A['walk_bag'] = ([dict(w, item='bag', aF=((24, 22 + w.get('by', 0)), (25, 26 + w.get('by', 0)))) for w in walk], 12, True)
    curb = dict(hy=34, hunch=0.6, fF=(29, 37), fB=(28, 37), kF=(28, 29), kB=(27, 30))
    A['sit_curb'] = ([dict(curb, head='c', aF=((25, 28), (28, 31)), aB=((22, 28), (26, 32))), dict(curb, head='c', sdy=1, aF=((25, 29), (28, 32)), aB=((22, 29), (26, 33)))], 1, True)
    A['curb_talk'] = ([dict(curb, head='n', mouth=True, aF=((25, 28), (28, 31))), dict(curb, head='c', aF=((25, 28), (28, 31)))], 4, True)
    A['curb_hand'] = ([dict(curb, head='c', lean=1, aF=((25, 28), (31, 31)), aB=((22, 28), (26, 32)))], 1, False)
    A['curb_offer'] = ([dict(curb, head='c', hunch=0.9, lean=2, aF=((26, 28), (32, 33)), item='book'), dict(curb, head='n', lean=1, aF=((25, 27), (31, 27)), item='book')], 3, False)
    A['sit_phone'] = ([dict(seat, head='c', hdx=1, hdy=1, aF=((25, 24), (26, 18)), aB=((22, 24), (25, 19)), item='phone'),
                       dict(seat, head='c', hdx=1, hdy=2, sdy=1, aF=((25, 25), (26, 19)), aB=((22, 25), (25, 20)), item='phone')], 1, True)
    A['sit_talk'] = ([dict(seat, head='n', mouth=True, hdx=1, aF=((25, 24), (26, 18)), aB=((22, 24), (25, 19)), item='phone'),
                      dict(seat, head='c', hdx=1, aF=((25, 24), (26, 18)), aB=((22, 24), (25, 19)), item='phone')], 4, True)
    return A


def mom_poses():
    A = {}; base = dict(fF=(23, 37), fB=(17, 37), hunch=0.1)
    A['idle_warm'] = ([dict(base, head='c'), dict(base, head='c', sdy=1), dict(base, head='n', sdy=1), dict(base, head='c')], 2, True)
    A['idle'] = A['idle_warm']
    A['serve_dish'] = ([dict(base, hunch=0.4, aF=((26, 23), (29, 25)), aB=((23, 23), (27, 25)), item='bowl'), dict(base, hunch=0.6, lean=1, aF=((27, 24), (31, 26)), aB=((24, 24), (29, 26)), item='bowl'),
                        dict(base, hunch=0.5, aF=((27, 24), (30, 27)), aB=((24, 24), (28, 27))), dict(base, head='c')], 4, False)
    A['talk'] = ([dict(base, mouth=True, aF=((25, 21), (27, 24))), dict(base, aF=((25, 21), (27, 24)))], 6, True)
    A['nod'] = ([dict(base, head='c', hdy=1), dict(base, head='c'), dict(base, head='c', hdy=1), dict(base, head='c')], 6, False)
    A['kitchen_busy'] = ([dict(base, hunch=0.3, aF=((26, 22), (29, 23 + (i % 2))), aB=((23, 22), (27, 24 - (i % 2))), item='ladle' if i < 2 else None) for i in range(4)], 4, True)
    walk = []
    for i, (fx, fl, bx, bl, bob) in enumerate(WALK):
        sw = round(-(fx - 20) * 0.4)
        walk.append(dict(base, by=bob, fF=(fx, GROUND - 2 - fl), fB=(bx, GROUND - 2 - bl), aF=((24 + sw // 2, 22 + bob), (25 + sw, 26 + bob)), aB=((21 - sw // 2, 22 + bob), (21 - sw, 26 + bob))))
    A['walk'] = (walk, 10, True)
    A['sweep'] = ([dict(base, hunch=0.5, aF=((25, 24), (27 + i, 30)), aB=((22, 24), (25 + i, 27)), item='broom') for i in (0, 2, 0, -1)], 5, True)
    A['wipe_table'] = ([dict(base, hunch=0.6, aF=((26, 24), (29 + i, 27)), item='rag') for i in (0, 2, 0, -2)], 6, True)
    A['scold'] = ([dict(base, head='n', mouth=True, aF=((24, 21), (24, 26)), aB=((21, 21), (24, 25))), dict(base, head='n', aF=((24, 21), (24, 26)), aB=((21, 21), (24, 25)))], 6, True)
    A['door_peek'] = ([dict(base, lean=1, head='n', aF=((25, 20), (28, 18))), dict(base, lean=1, head='w', aF=((25, 20), (28, 18)))], 3, True)
    A['stand'] = ([dict(base, hunch=0.0)], 1, False)
    # 3→4 부엌 문틈: 식탁 의자에 앉아 전화기를 귀에 대고 이마를 짚음 / 컵 내려놓기
    seat = dict(hy=30, chair=True, hunch=0.5, fF=(28, 37), fB=(27, 37), kF=(28, 30), kB=(27, 31))
    # 4→5 골목: 장바구니 들고 급히 걸음 · 보도블록 턱에 나란히 앉음 · 손등 덮기 · 수첩 건네기
    A['walk_bag'] = ([dict(w, item='bag', aF=((24, 22 + w.get('by', 0)), (25, 26 + w.get('by', 0)))) for w in walk], 12, True)
    curb = dict(hy=34, hunch=0.6, fF=(29, 37), fB=(28, 37), kF=(28, 29), kB=(27, 30))
    A['sit_curb'] = ([dict(curb, head='c', aF=((25, 28), (28, 31)), aB=((22, 28), (26, 32))), dict(curb, head='c', sdy=1, aF=((25, 29), (28, 32)), aB=((22, 29), (26, 33)))], 1, True)
    A['curb_talk'] = ([dict(curb, head='n', mouth=True, aF=((25, 28), (28, 31))), dict(curb, head='c', aF=((25, 28), (28, 31)))], 4, True)
    A['curb_hand'] = ([dict(curb, head='c', lean=1, aF=((25, 28), (31, 31)), aB=((22, 28), (26, 32)))], 1, False)
    A['curb_offer'] = ([dict(curb, head='c', hunch=0.9, lean=2, aF=((26, 28), (32, 33)), item='book'), dict(curb, head='n', lean=1, aF=((25, 27), (31, 27)), item='book')], 3, False)
    A['sit_phone'] = ([dict(seat, head='c', hdx=1, hdy=1, aF=((25, 24), (26, 18)), aB=((22, 24), (25, 19)), item='phone'),
                       dict(seat, head='c', hdx=1, hdy=2, sdy=1, aF=((25, 25), (26, 19)), aB=((22, 25), (25, 20)), item='phone')], 1, True)
    A['sit_talk'] = ([dict(seat, head='n', mouth=True, hdx=1, aF=((25, 24), (26, 18)), aB=((22, 24), (25, 19)), item='phone'),
                      dict(seat, head='c', hdx=1, aF=((25, 24), (26, 18)), aB=((22, 24), (25, 19)), item='phone')], 4, True)
    return A


def yoon_poses():
    """윤 팀장(선 키 36): 서기·걷기·말하기·지적(팔짱)·빗자루·걸레·손목시계·출력물·돌아서기"""
    A = {}; base = dict(fF=(23, 37), fB=(17, 37), hunch=0.05)
    A['idle'] = ([dict(base), dict(base, sdy=1), dict(base, sdy=1, head='b'), dict(base)], 3, True)
    A['stand'] = ([dict(base)], 1, False)
    A['talk'] = ([dict(base, mouth=True, aF=((25, 21), (27, 24))), dict(base, aF=((25, 21), (27, 24)))], 6, True)
    A['scold'] = ([dict(base, head='n', mouth=True, aF=((25, 21), (21, 24)), aB=((21, 21), (25, 24))), dict(base, head='n', aF=((25, 21), (21, 24)), aB=((21, 21), (25, 24)))], 5, True)
    A['sweep'] = ([dict(base, hunch=0.5, aF=((25, 24), (27 + i, 30)), aB=((22, 24), (25 + i, 27)), item='broom') for i in (0, 2, 0, -1)], 5, True)
    A['wipe'] = ([dict(base, hunch=0.7, aF=((26, 25), (29 + i, 29)), item='rag') for i in (0, 2, 0, -2)], 6, True)
    A['watch'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((25, 21), (27, 20)), aB=((22, 21), (26, 21))), dict(base, head='c', hdx=1, hdy=1, aF=((25, 21), (27, 20)), aB=((22, 21), (26, 21)))], 2, False)
    A['papers'] = ([dict(base, head='n', aF=((25, 21), (28, 22)), item='papers'), dict(base, head='c', aF=((25, 21), (28, 22)), item='papers')], 2, True)
    A['tissue'] = ([dict(base, hunch=0.6, aF=((26, 24), (29, 28)), item='papers'), dict(base, hunch=0.6, aF=((26, 24), (30, 29)), item='papers')], 3, True)
    A['sigh'] = ([dict(base, head='c'), dict(base, head='c', sdy=1, hdy=1, hunch=0.2)], 3, False)
    walk = []
    for i, (fx, fl, bx, bl, bob) in enumerate(WALK):
        sw = round(-(fx - 20) * 0.4)
        walk.append(dict(base, by=bob, fF=(fx, GROUND - 2 - fl), fB=(bx, GROUND - 2 - bl), aF=((24 + sw // 2, 22 + bob), (25 + sw, 26 + bob)), aB=((21 - sw // 2, 22 + bob), (21 - sw, 26 + bob))))
    A['walk'] = (walk, 10, True)
    A['walk_broom'] = ([dict(w, item='broom', aF=((25, 22 + w['by']), (27, 26 + w['by']))) for w in walk], 10, True)
    A['walk_papers'] = ([dict(w, item='papers', aF=((25, 21 + w['by']), (28, 22 + w['by']))) for w in walk], 10, True)
    return A


def ocj_poses():
    """오춘자 할머니(선 키 34 — 노인): 서기·걷기·말하기·추 내밀기·돋보기 밀어 올리기·가리키기·손 흔들기"""
    A = {}; base = dict(fF=(23, 37), fB=(17, 37), hunch=0.15)
    A['idle'] = ([dict(base), dict(base, sdy=1), dict(base, sdy=1, head='b'), dict(base)], 3, True)
    A['stand'] = ([dict(base)], 1, False)
    A['talk'] = ([dict(base, head='m', aF=((25, 22), (27, 25))), dict(base, aF=((25, 22), (27, 25)))], 6, True)
    A['smile'] = ([dict(base, head='c')], 1, False)
    A['hold_weight'] = ([dict(base, hunch=0.6, aF=((26, 23), (28, 25)), aB=((23, 23), (26, 26)), item='weight'), dict(base, hunch=0.6, sdy=1, aF=((26, 24), (28, 26)), aB=((23, 24), (26, 27)), item='weight')], 2, True)
    A['offer'] = ([dict(base, hunch=0.6, lean=1, aF=((26, 22), (30, 23)), aB=((23, 22), (28, 24)), item='weight'), dict(base, head='c', hunch=0.6, lean=1, aF=((26, 22), (30, 23)), aB=((23, 22), (28, 24)), item='weight')], 2, False)
    A['glasses'] = ([dict(base, aF=((25, 21), (27, 17))), dict(base, head='b', aF=((25, 20), (28, 14)))], 4, False)
    A['point'] = ([dict(base, aF=((26, 20), (30, 18))), dict(base, head='m', aF=((26, 20), (30, 18)))], 4, True)
    A['wave'] = ([dict(base, head='c', aF=((25, 18), (27, 13))), dict(base, head='c', aF=((25, 18), (28, 12)))], 4, True)
    A['tap_tape'] = ([dict(base, head='c', aF=((25, 23), (26, 27)), item='tape'), dict(base, head='c', aF=((25, 23), (27, 28)), item='tape')], 4, False)
    walk = []
    for i, (fx, fl, bx, bl, bob) in enumerate(WALK):
        sw = round(-(fx - 20) * 0.3)
        walk.append(dict(base, by=bob, fF=(fx, GROUND - 2 - fl), fB=(bx, GROUND - 2 - bl), aF=((24 + sw // 2, 23 + bob), (25 + sw, 27 + bob)), aB=((21 - sw // 2, 23 + bob), (21 - sw, 27 + bob))))
    A['walk'] = (walk, 8, True)
    return A


def build(name, poses, st):
    A = poses(); frames = []; meta = {'fw': FW, 'fh': FH, 'foot': [20, GROUND], 'anims': {}}
    for an, (ps, fps, loop) in A.items():
        if an == 'idle' and name == 'mom': meta['anims']['idle'] = meta['anims']['idle_warm']; continue
        start = len(frames)
        for p in ps: frames.append(frame(p, st))
        meta['anims'][an] = {'from': start, 'n': len(ps), 'fps': fps, 'loop': loop}
        if an in ('walk', 'walk_bag', 'walk_broom', 'walk_papers'): meta['anims'][an]['stride'] = 3
    meta['height'] = 34 if name in ('owner', 'ocj') else 36
    strip(frames, os.path.join(OUT, name + '.png'))
    json.dump(meta, open(os.path.join(OUT, name + '.json'), 'w'), ensure_ascii=False, indent=1)
    print(name, 'frames', len(frames))


if __name__ == '__main__':
    build('owner', owner_poses, STYLES['owner'])
    build('mom', mom_poses, STYLES['mom'])
    build('no', no_poses, STYLES['no'])
    build('ocj', ocj_poses, STYLES['ocj'])
    build('yoon', yoon_poses, STYLES['yoon'])
