#!/usr/bin/env python3
"""어린이 셋(주인공·송재민·한서윤) 옆모습 도트 — 키 29칸(외곽선 포함), 오른쪽을 보는 그림(엔진이 뒤집음).
같은 인형(부위 조각 + 관절 자리)에 머리·옷 색·소품만 바꿔 끼움 → 셋의 축척·걸음이 늘 같다.
칸 48×34(누운 자세까지 들어가게). 발 기준 = (24, 33).
출력: assets_src/dir/{hero,jaemin,seoyun}.png + .json (+ _x4 미리보기)"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip, form_shade
import char_body as CB   # char_v2: 손 도트 소매·손 조각

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets_src', 'dir')
BW, FW, FH = 32, 48, 34   # 인형은 32칸 안에서 그리고 48칸 가운데에 붙임
OX = (FW - BW) // 2
GROUND = 33

# char_v1 머리 조각(11×11, 오른쪽 보기): 머리결 3단(Q 윤기·H·h + K 결 틈), 귀(S/s/q), 이마가 보이게 앞머리를 올림.
# 표정 자리(FACE)는 그대로: 눈 (8,6)(8,7) · 입 (9,8) · 눈썹 줄 5 → 장면·입김 위치(life_fx mouth: 머리 꼭대기+7) 변화 없음.
HEAD_HERO = [  # 주인공: 바람에 흐트러진 짧은 머리, 정수리 한 가닥, 앞머리 끝 세 갈래
    "....OOOO...",
    "..OOhQQhO..",
    ".OHhQQhhHO.",
    "OHhhhhHHHHO",
    "OHHHHHHKHHO",
    "OKHHHKSHSHO",
    "OHKSsSSSESO",
    "OHKsqSSSESO",
    ".OHHsSSSSBO",
    "..OKqSSSSO.",
    "...OOOOOO..",
]
HEAD_JAEMIN = [  # 송재민: 짧게 깎아 위로 삐친 머리(정수리 뻗침 둘), 넓은 이마, 짙은 눈썹
    "..O..OO.O..",
    ".OHO.OHOHO.",
    "OHQhOhQHHHO",
    "OHhhhhhHHHO",
    "OHHHHHHHSSO",
    "OKHHKHSSKSO",
    "OHKSsSSSESO",
    "OHKsqSSSESO",
    ".OHSsSSSSBO",
    "..OqSSSSSO.",
    "...OOOOOO..",
]
HEAD_SEOYUN = [  # 한서윤: 가지런한 앞머리 + 노란 머리핀(옷 색에 안 먹히게 전용 글자), 뒤로 긴 머리(따로 그림)
    "...OOOOO...",
    ".OOhQQhHO..",
    "OHhQQhhHHHO",
    "OHhhhHH[]HO",
    "OHHHHHHHHHO",
    "OHHHHHHHHSO",
    "OHKSsSSSESO",
    "OHKsqSSSESO",
    "OHHHsSSSSBO",
    "OHKOqSSSSO.",
    ".OO.OOOOO..",
]
HEAD_SOEUN = [  # 권소은: 귀를 덮는 단발 + 하늘색 머리띠(빛 받는 윗면 W)
    "...OOOOO...",
    ".OOHWUUHO..",
    "OHWUUuhhHHO",
    "OUuhQQhHHHO",
    "OHHhhHHHHHO",
    "OHHHHHHKHSO",
    "OHHHsSSSESO",
    "OHHKqSSSESO",
    "OHHHsSSSSBO",
    ".OKHqSSSSO.",
    "..OOOOOOO..",
]
HEAD_SIWOO = [  # 박시우(8살): 동글동글 짧은 머리 + 정수리 삐침, 동그란 이마
    "....O......",
    "...OHOOOO..",
    ".OOHQQhhHO.",
    "OHhQQhhHHHO",
    "OHhhhHHHHHO",
    "OHHHHHHSSSO",
    "OHKSsSSSESO",
    "OHKsqSSSESO",
    ".OHHsSSSSBO",
    "..OqSSSSSO.",
    "...OOOOOO..",
]
FACE = {
    'n': [], 'b': [(8, 6, 'S'), (7, 7, 'E')],
    'c': [(8, 6, 'S'), (8, 7, 'E'), (7, 7, 'E'), (7, 6, 'S')],
    'x': [(8, 6, 'E'), (7, 7, 'E'), (8, 7, 'S'), (9, 8, 'q'), (8, 8, 'q')],
    'w': [(8, 5, 'E'), (7, 4, 'H'), (9, 8, 'q'), (8, 4, 'O')],
    'u': [(8, 7, 'S'), (8, 5, 'E'), (8, 6, 'E'), (9, 5, 'S')],
    'd': [(8, 6, 'H'), (7, 6, 'H'), (8, 7, 'E'), (9, 6, 'H')],
    't': [(7, 5, 'o'), (8, 5, 'S'), (8, 6, 'E'), (8, 7, 'E'), (9, 8, 'S')],
    'm': [(9, 8, 'q')],
    's': [(8, 6, 'S'), (7, 7, 'E'), (8, 7, 'E'), (9, 8, 'S'), (8, 8, 'B')],
    'g': [(7, 4, 'o'), (8, 4, 'o'), (9, 8, 'q'), (8, 8, 'q')],          # 활짝(재민)
    'a': [(7, 5, 'o'), (9, 5, 'o'), (8, 8, 'q'), (9, 8, 'S')],          # 뾰로통(눈썹 + 다문 입)
}
TORSO = [  # char_v2 손 도트 몸통(9칸): 둥근 등어깨 · 앞이 내려간 골지 목둘레(W) · 가슴 앞 1칸(팔 앞으로 보임) · 캥거루 주머니 입구(j·g 홈) · 골지 밑단
    "..gGGGWW.",
    ".gGGGGGWG",
    "gGGGGGGGG",
    "gGGGGGGGG",
    "gGGGGGGGg",
    "ggGGGGgjG",
    "jgGGGGGgG",
    "jgjgjgjgj",
    ".jjjjjjj.",
]
PACK = [".aYA", "aAYA", "aAAA", "aAyA", "aaAA", "aAAA", ".aa."]   # 가방 윗면 빛

STYLES = {
    'hero': dict(head=HEAD_HERO, pack=True, scarf=True, remap={}),
    'driver': dict(head=HEAD_HERO, pack=False, scarf=True, cap=True, remap={}),   # 게임 속 기관사(모자 + 목도리, 가방 없음)
    # 재민: 주황 후드(모자 달림), 남색 바지, 가방 없음
    'jaemin': dict(head=HEAD_JAEMIN, pack=False, scarf=False, hood=True,
                   remap={'G': '1', 'g': '2', 'j': '3', 'W': '1', 'Y': '2', 'y': '3', 'N': '0', 'v': 'l', 'R': 'W', 'r': 'c'}),
    # 서윤: 분홍 가디건, 남색 치마 + 흰 양말, 긴 머리
    # 권소은: 하늘색 패딩 조끼 + 남색 바지, 빨개진 손
    'soeun': dict(head=HEAD_SOEUN, pack=False, scarf=False, remap={'G': 'U', 'g': 'u', 'j': 'e', 'W': 'W', 'Y': 'u', 'y': 'e', 'N': '0', 'v': 'l', 'R': '6', 'r': 'O'}),
    # 박시우: 노란 우비 같은 점퍼 + 갈색 바지(작은 키 26 — small)
    'siwoo': dict(head=HEAD_SIWOO, pack=False, scarf=False, small=True, remap={'G': 'Y', 'g': 'y', 'j': '2', 'W': 'L', 'N': 'D', 'v': 'd', 'R': '7', 'r': '0'}),
    'seoyun': dict(head=HEAD_SEOYUN, pack=False, scarf=False, long_hair=True, skirt=True,
                   remap={'G': '4', 'g': '5', 'j': '6', 'W': 'W', 'Y': '5', 'y': '6', 'N': 'C', 'v': 'c', 'R': '6', 'r': 'O'}),
}


def leg(cv, hip, knee, ank, col, sole, shoe, tip=False):
    cv.line(hip[0], hip[1], knee[0], knee[1], col, 2)
    cv.line(knee[0], knee[1], ank[0], ank[1], col, 2)
    fx, fy = ank
    if tip:  # 까치발: 신발이 짧고 뒤꿈치가 들림
        cv.hline(fx, fx + 2, fy + 1, shoe); cv.hline(fx + 1, fx + 3, fy + 2, sole)
    else:
        cv.hline(fx - 1, fx + 2, fy + 1, shoe); cv.hline(fx - 1, fx + 2, fy + 2, sole); cv.put(fx + 3, fy + 2, sole)


def arm(cv, sh, el, hd, col, dark, front=True, mark=None):
    """char_v2: 어깨 머리·팔꿈치·커프스·3×3 손(엄지) — tools/char_body.py"""
    return CB.sleeve(cv, sh, el, hd, col, dark, 'j', cuff=dark, front=front, mark=mark)


CAP = [  # char_v1 기관사 모자(본편 광차 위 모자 기준): 남색 크라운 + 빛 받는 윗면({) + 금줄([ ] ^ 휘장) + 앞으로 내민 짙은 챙(그늘 }) — 머리 조각 0~5줄
    "..OOOOOO.....",
    ".O{{{(((O....",
    "O{{((((()O...",
    "O(((((((()O..",
    "O]][[[^[[]OO.",
    ".OOOOOo}}}}oO",
]


def head_canvas(st, face, mouth=None, glow=False):
    hc = Canvas(13 if st.get('cap') else 11, 11); hc.blit(st['head'], 0, 0)
    if st.get('cap'):
        for j, r in enumerate(CAP):
            for i, ch in enumerate(r):
                if ch != '.': hc.put(i, j, ch)
        hc.put(1, 6, 'K')
    for (x, y, c) in FACE.get(face, []): hc.put(x, y, c)
    if mouth:
        for (x, y, c) in FACE.get(mouth, []): hc.put(x, y, c)
    if glow:  # 모니터 푸른 빛 — 검수 v4: 정수리·반대쪽 뺨까지 번지던 하늘색 → 모니터를 향한 앞쪽 윤곽 1칸(줄마다 가장 앞 칸)에만
        rows = {}
        for (x, y), c in hc.px.items():
            if c not in ('O', 'E', 'K', 'k'): rows[y] = max(rows.get(y, -1), x)
        for y, x in rows.items():
            if x < 7: continue
            c = hc.px[(x, y)]
            if c in ('S', 's', 'q', 'B'): hc.px[(x, y)] = 'V'
            elif c in ('H', 'h'): hc.px[(x, y)] = 'w'
    return hc


def frame(p, st):
    st = dict(st)
    if p.get('nopack'): st['pack'] = False
    if p.get('noscarf'): st['scarf'] = False
    cv = Canvas(BW, FH)
    by = p.get('by', 0); lean = p.get('lean', 0)
    sm = 2 if st.get('small') else 0   # 8살: 다리 2칸 짧게(+몸 1칸) → 키 26(본편 축척 규칙)
    hx, hy = 16 + p.get('hipx', 0), p.get('hy', 24) + by + sm
    if sm: p = dict(p, sdy=p.get('sdy', 0) + 1, aF=tuple((a[0], a[1] + sm + 1) for a in p.get('aF', ((17, 20), (18, 23)))), aB=tuple((a[0], a[1] + sm + 1) for a in p.get('aB', ((14, 20), (14, 23)))))
    sx, sy = 16 + lean + p.get('hipx', 0), hy - 9 + p.get('sdy', 0)
    fF = p.get('fF', (hx + 2, GROUND - 2)); fB = p.get('fB', (hx - 2, GROUND - 2))
    def kauto(hipp, f, fwd=1):
        return (round((hipp[0] + f[0]) / 2) + fwd, round((hipp[1] + f[1]) / 2) - (1 if f[1] < GROUND - 2 else 0))
    hipF, hipB = (hx, hy), (hx - 1, hy)
    kF = p.get('kF') or kauto(hipF, fF); kB = p.get('kB') or kauto(hipB, fB)
    shF, shB = (sx + 1, sy + 2), (sx - 2, sy + 2)
    aF = p.get('aF', ((sx + 1, sy + 5), (sx + 2, sy + 8))); aB = p.get('aB', ((sx - 2, sy + 5), (sx - 2, sy + 8)))
    if p.get('chair'):  # 나무 의자(앉은 자세 뒤)
        ch = Canvas(BW, FH); cx0 = hx - 6
        ch.hline(cx0, cx0 + 10, hy + 2, 'D'); ch.hline(cx0, cx0 + 10, hy + 3, 'd')
        ch.vline(cx0, hy - 8, hy + 3, 'D'); ch.vline(cx0 + 1, hy - 8, hy - 7, 'D')
        ch.vline(cx0 + 1, hy + 4, GROUND, 'd'); ch.vline(cx0 + 9, hy + 4, GROUND, 'd')
        ch.outline('O'); cv.over(ch)
    if st.get('long_hair'):  # 서윤 긴 머리(등 뒤)
        lh = Canvas(BW, FH); hdx, hdy = p.get('hdx', 0), p.get('hdy', 0)
        for y in range(sy - 2 + hdy, sy + 5 + hdy): lh.hline(sx - 5 + hdx, sx - 3 + hdx + (1 if y < sy + 2 + hdy else 0), y, 'H')
        lh.put(sx - 5 + hdx, sy + 5 + hdy, 'h'); cv.over(lh)
    back = Canvas(BW, FH)
    arm(back, shB, aB[0], aB[1], 'g', 'j', front=False)
    leg(back, hipB, kB, fB, 'v', 'O', 'r', tip=p.get('tip'))
    cv.over(back)
    body = Canvas(BW, FH)
    if st.get('pack'): body.blit(PACK, sx - 7, sy + 1)
    body.blit(TORSO, sx - 4, sy)
    if st.get('pack'): body.vline(sx - 2, sy + 1, sy + 4, 'a')
    if st.get('hood'):  # 후드 모자(목 뒤 접힘)
        body.hline(sx - 4, sx - 1, sy - 1, '2'); body.hline(sx - 5, sx - 2, sy, '2'); body.put(sx - 5, sy + 1, '3')
        body.vline(sx + 1, sy + 1, sy + 3, 'W')  # 후드 끈
    if st.get('skirt'):  # 남색 치마
        for i in range(4): body.hline(sx - 4 - (i > 1), sx + 3 + (i > 1), sy + 7 + i, '7')
        body.hline(sx - 5, sx + 4, sy + 10, '0')
        # 검수 v4: 허리띠 그늘(분홍 상의와 경계) + 주름 2줄 + 왼쪽 윗면 빛 → 2배에서 치마 형태가 읽히게
        body.hline(sx - 4, sx + 3, sy + 7, '0'); body.put(sx - 2, sy + 7, '7')
        for x in (sx - 2, sx + 1): body.vline(x, sy + 8, sy + 9, '0')
        body.put(sx - 4, sy + 8, '#8A9CC8'); body.put(sx - 5, sy + 9, '#8A9CC8'); body.put(sx - 1, sy + 8, '#8A9CC8')
    cv.over(body)
    front = Canvas(BW, FH)
    leg(front, hipF, kF, fF, 'N', 'O', 'R', tip=p.get('tip'))
    cv.over(front)
    if st.get('skirt'):  # 치마가 앞다리 위
        sk = Canvas(BW, FH)
        for i in range(2): sk.hline(sx - 3, sx + 4, sy + 9 + i, '7' if i == 0 else '0')
        sk.put(sx + 1, sy + 9, '0'); sk.put(sx - 2, sy + 9, '#8A9CC8')   # 검수 v4: 앞 주름·빛
        cv.over(sk)
    hd = Canvas(BW, FH); hdx, hdy = p.get('hdx', 0), p.get('hdy', 0)
    ox, oy = sx - 5 + hdx, sy - 9 + hdy
    hc = head_canvas(st, p.get('head', 'n'), p.get('mouth'), p.get('glow'))
    if p.get('lookback'): hc = hc.flipx(); ox -= 2
    hd.over(hc, ox, oy); cv.over(hd)
    if st.get('scarf'):
        sc = Canvas(BW, FH)
        # char_v1: 목도리를 턱 아래로 1칸 내려 입·볼이 보이게 + 위 빛(M)/아래 그늘(m) + 앞 매듭과 늘어진 끝(n 접힌 그늘)
        sy0 = sy; sy = sy + 1
        sc.hline(sx - 3, sx + 2, sy - 1, 'M'); sc.hline(sx - 3, sx + 3, sy, 'm'); sc.put(sx - 3, sy - 1, 'm'); sc.put(sx, sy, 'n')
        sc.put(sx + 2, sy + 1, 'M'); sc.put(sx + 2, sy + 2, 'm'); sc.put(sx + 3, sy + 1, 'm')
        t = p.get('tail', 0)
        tails = [[(-4, 0, 'M'), (-5, 1, 'M'), (-5, 2, 'm'), (-4, 2, 'n')], [(-4, 0, 'M'), (-5, 0, 'M'), (-6, 1, 'm'), (-5, 1, 'n')], [(-4, 0, 'M'), (-5, 1, 'M'), (-6, 1, 'M'), (-6, 2, 'm')]]
        if p.get('gale') is not None:  # 눈보라: 목도리 꼬리가 진행 반대쪽으로 길게 펄럭임(3갈래 물결)
            g = p['gale'] % 4
            wav = [[0, 0, 1, 1, 0, -1, -1], [0, 1, 1, 0, -1, -1, 0], [0, 1, 0, -1, -1, 0, 1], [0, 0, -1, -1, 0, 1, 1]][g]
            for i in range(7):
                yy = sy + wav[i] - (1 if i > 3 else 0)
                sc.put(sx - 4 - i, yy, 'M' if i < 5 else 'm'); sc.put(sx - 4 - i, yy + 1, 'm' if i < 6 else None)
            sc.put(sx - 11, sy + wav[6] - 1, 'n')
        else:
            for (dx, dy, c) in tails[t % 3]: sc.put(sx + dx, sy + dy, c)
        sy = sy0
        cv.over(sc)
    fa = Canvas(BW, FH)
    hand_px = arm(fa, shF, aF[0], aF[1], 'G', 'g', front=True)
    it = p.get('item')
    if it:
        bx, byy = aF[1]
        if it == 'book': fa.rect(bx, byy - 2, 3, 3, 'Y'); fa.put(bx + 2, byy - 2, 'y'); fa.put(bx, byy, 'y')
        elif it == 'pencil': fa.line(bx + 1, byy - 1, bx + 4, byy - 3, 'Y'); fa.put(bx + 4, byy - 3, 'O')
        elif it == 'eraser': fa.rect(bx + 1, byy - 1, 2, 2, 'W'); fa.put(bx + 2, byy, '5')
        elif it == 'spoon': fa.line(bx + 1, byy, bx + 4, byy - 3, 'c'); fa.rect(bx + 4, byy - 4, 2, 2, 'C')
        elif it == 'obook':  # 검수 v4: 두 손에 펼친 노란 수첩 — 갈색 표지 테두리 + 양쪽 쪽(빛/그늘) + 가운데 접힘선 + 글줄
            fa.rect(bx - 2, byy - 4, 9, 4, 'a'); fa.rect(bx - 1, byy - 5, 3, 4, 'W'); fa.rect(bx + 3, byy - 5, 3, 4, 'C')
            fa.vline(bx + 2, byy - 5, byy - 2, 'k'); fa.hline(bx - 1, bx + 1, byy - 2, 'C'); fa.hline(bx + 3, bx + 5, byy - 2, 'c')
            fa.put(bx - 1, byy - 4, 'c'); fa.put(bx + 1, byy - 4, 'c'); fa.put(bx + 4, byy - 4, 'k'); fa.put(bx + 3, byy - 3, 'k'); fa.put(bx + 5, byy - 3, 'k')
            fa.hline(bx - 2, bx + 6, byy - 1, 'y'); fa.put(bx - 2, byy - 4, 'O'); fa.put(bx + 6, byy - 4, 'O')
        elif it == 'cd': fa.rect(bx + 1, byy - 3, 4, 4, 'C'); fa.put(bx + 2, byy - 2, 'k'); fa.put(bx + 1, byy - 3, 'X')
        elif it == 'phone': fa.rect(bx, byy - 2, 2, 3, 'o'); fa.put(bx, byy - 2, 'V')   # 휴대폰(화면 빛 한 칸)
        elif it == 'pcase': fa.rect(bx - 1, byy + 1, 6, 2, '6'); fa.hline(bx - 1, bx + 4, byy + 1, '5')
        elif it == 'weight':  # 등불 모양 놋쇠 추(두 손)
            fa.vline(bx + 2, byy - 1, byy, 'k'); fa.rect(bx, byy + 1, 5, 5, 'y'); fa.rect(bx + 1, byy + 2, 3, 3, 'Y'); fa.put(bx + 2, byy + 3, 'L'); fa.hline(bx, bx + 4, byy + 6, 'a')
        elif it == 'cup':  # 빈 물컵(투명 유리 — 흰 테 + 옅은 하늘)
            fa.rect(bx + 1, byy - 3, 3, 4, 'V'); fa.vline(bx + 1, byy - 3, byy, 'W'); fa.hline(bx + 1, bx + 3, byy - 3, 'W')
        elif it == 'lamp':  # 기관사 등불(손잡이 + 놋쇠 틀 + 불빛)
            fa.vline(bx + 2, byy - 3, byy - 1, 'k'); fa.rect(bx, byy - 1, 5, 6, 'y'); fa.rect(bx + 1, byy, 3, 4, 'L'); fa.put(bx + 2, byy + 1, 'W'); fa.hline(bx, bx + 4, byy + 5, 'a')
        elif it == 'tube':  # 전지 통(남색 원통 + 회색 뚜껑) — 품에 비스듬히
            fa.line(bx - 6, byy + 3, bx + 3, byy - 4, 'e', 2); fa.put(bx - 6, byy + 3, 'c'); fa.put(bx - 6, byy + 4, 'c'); fa.put(bx + 3, byy - 4, 'c'); fa.put(bx + 4, byy - 4, 'c')
        elif it == 'bill': fa.rect(bx + 1, byy - 2, 4, 2, 'M'); fa.put(bx + 2, byy - 2, 'W')
    CB.edge(cv, fa, hand_px, cloth=('G', 'g', 'W', 'Y', 'y', 'j', 'A', 'a', 'M', 'm', 'n', 'N', 'v', '7', '0'), sleeve_dark='j', all_sides=bool(st.get('skirt')))   # char_v2: 팔 안쪽 윤곽 · 검수 v4: 서윤(분홍 위 분홍)은 소매 둘레 전체
    cv.over(fa)
    cv.outline('O')
    # 옷 색 바꾸기(재민·서윤)
    rm = st['remap']
    if rm:
        cv.px = {k: rm.get(c, c) for k, c in cv.px.items()}
    form_shade(cv)   # char_v1: 옷 윗면 빛·등 그늘
    if st.get('band'):  # 스토리 보강: 손등 반창고(앞손 자리 2칸 — 흰 천 + 살구 테), jaemin_b 시트
        hx_, hy_ = aF[1]
        for (dx, c) in ((0, 'W'), (-1, 'L')):
            if cv.get(hx_ + dx, hy_) not in (None, 'O'): cv.put(hx_ + dx, hy_, c)
    big = Canvas(FW, FH); big.over(cv, OX, 0)
    return big


def lie_cover(st, k=0):
    """이불을 머리끝까지 덮음(머리도 이불 속 — 정수리 머리카락만 살짝). k: 들썩임"""
    c = Canvas(FW, FH)
    bump = [1, 2, 3, 3, 2, 2, 2, 2, 3, 3, 2, 1]
    for i in range(38):
        x = 7 + i; top = 21 - bump[min(11, i * 12 // 38)] - (1 if (k and 10 < i < 20) else 0)
        for y in range(top, 31): c.put(x, y, '9' if (x % 6 == 0 or y == 28) else '8')
        c.put(x, top, 'C' if i % 4 else '8')
    c.put(6, 25, 'H'); c.put(6, 26, 'H'); c.put(5, 26, 'h')
    c.outline('O')
    return c


def lie_frame(st, face='n', toss=0, up=0):
    """이불 덮고 누운 자세(48×34, 바닥 = 침대 매트 윗면 y 30). toss: 0 바로 / 1 몸을 돌림 / 2 반대로. up: 일어나기 0~2"""
    c = Canvas(FW, FH)
    if up == 0:
        # 머리: 얼굴이 위를 보게 머리 조각을 돌림(정수리 = 앞쪽 x 작음)
        hc = head_canvas(st, face)
        rot = Canvas(11, 11)
        for (x, y), ch in hc.px.items(): rot.put(y, 10 - x, ch)   # 반시계 90°
        if toss == 1: rot = hc.copy()                                # 옆으로 돌아누움(얼굴이 이쪽)
        if toss == 2: rot = hc.flipx()
        c.over(rot, 5, 17)
        # 이불(청록 체크) — 몸 모양으로 불룩
        bump = [0, 1, 2, 2, 2, 1, 1, 2, 3, 3, 2, 1] if toss == 0 else [0, 2, 3, 3, 2, 1, 1, 1, 2, 2, 1, 0] if toss == 1 else [0, 1, 1, 2, 3, 3, 2, 2, 2, 1, 1, 0]
        for i in range(30):
            x = 15 + i; top = 22 - bump[min(11, i * 12 // 30)]
            for y in range(top, 31): c.put(x, y, '9' if (x % 6 == 0 or y == 28) else '8')
            c.put(x, top, 'C' if i % 4 else '8')
        c.hline(15, 44, 23 - 0, '8')
        if toss: c.put(16 + toss * 3, 21, 'S'); c.put(17 + toss * 3, 21, 'S')  # 이불 밖으로 나온 손
    else:
        # 일어나 앉기: 이불이 무릎 위로
        p = dict(hy=29, fF=(26, 31), fB=(25, 31), kF=(22, 28), kB=(21, 28), sdy=-2 if up == 2 else 0, lean=1 if up == 1 else 0,
                 head='c' if up == 1 else 'n', aF=((19, 23), (22, 26)), aB=((15, 23), (17, 27)))
        p.update(nopack=True, noscarf=True)
        body = frame(p, st)
        c.over(body)
        for x in range(23, 46):
            top = 26 + (1 if x > 38 else 0)
            for y in range(top, 31): c.put(x, y, '9' if (x % 6 == 0 or y == 28) else '8')
            c.put(x, top, 'C')
    c.outline('O')
    return c


WALK = [(20, 0, 12, 0, 0), (18, 0, 13, 1, 1), (16, 0, 16, 2, 0), (14, 0, 19, 1, -1),
        (12, 0, 20, 0, 0), (13, 1, 18, 0, 1), (16, 2, 16, 0, 0), (19, 1, 14, 0, -1)]
STRIDE = 2


def walk_poses(kind='normal'):
    out = []
    for i, (fx, fl, bx, bl, bob) in enumerate(WALK):
        k = {'sad': 0.35, 'normal': 0.6, 'line': 0.2, 'tip': 0.15, 'snow': 0.6, 'snow2': 0.4}[kind]
        swF = round(-(fx - 16) * k); swB = round(-(bx - 16) * k)
        p = dict(by=bob, fF=(fx, GROUND - 2 - fl), fB=(bx, GROUND - 2 - bl),
                 aF=((17 + swF // 2, 20 + bob), (18 + swF, 23 + bob)), aB=((14 + swB // 2, 20 + bob), (14 + swB, 23 + bob)),
                 tail=(i // 2) % 3, lean=1)
        if kind == 'sad': p.update(head='d', hdx=1, hdy=1)
        if kind == 'line':  # 선 밟기: 고개 숙여 발끝 보고, 두 팔을 살짝 벌려 균형
            p.update(head='d', hdx=1, hdy=1, aF=((19, 19 + bob), (22, 20 + bob)), aB=((13, 19 + bob), (10, 20 + bob)))
        if kind in ('snow', 'snow2'):  # 눈보라 정면으로 맞으며: 앞으로 숙이고 실눈, 수첩을 가슴에, 팔 흔듦 작게, 목도리 펄럭
            k2 = 0.25 if kind == 'snow' else 0.12
            swB = round(-(bx - 16) * k2)
            hun = 0 if kind == 'snow' else 1
            p.update(lean=2, head='c' if kind == 'snow' else 'd', hdx=1 + hun, hdy=hun, sdy=hun, gale=i % 4,
                     aF=((18, 20 + bob + hun), (20, 21 + bob + hun)), aB=((14 + swB // 2, 20 + bob + hun), (14 + swB, 23 + bob + hun)), item='book')
        if kind == 'tip':   # 까치발: 몸이 1칸 높고 팔을 앞에 모음(집 안: 가방·목도리 없음)
            p.update(nopack=True, noscarf=True, by=bob - 1, tip=True, head='t', aF=((19, 19 + bob), (21, 18 + bob)), aB=((15, 19 + bob), (18, 19 + bob)))
        out.append(p)
    return out


def kid_common(A, base):
    idle = []
    for i, bob in enumerate([0, 0, 1, 1]):
        idle.append(dict(base, sdy=bob, aF=((17, 20 + bob), (18, 23 + bob)), aB=((14, 20 + bob), (14, 23 + bob))))
    idle[3] = dict(idle[3], head='b')
    A['idle'] = (idle, 4, True)
    A['walk'] = (walk_poses(), 10, True)
    A['talk'] = ([dict(base, head='m', aF=((18, 20), (19, 22))), dict(base, head='n', aF=((18, 20), (19, 22)))], 6, True)


def hero_poses():
    A = {}; base = dict(fF=(18, 31), fB=(14, 31))
    kid_common(A, base)
    A['walk_sad'] = (walk_poses('sad'), 8, True)
    A['idle_home'] = ([dict(base, nopack=True, noscarf=True, sdy=b2, head='b' if i == 3 else 'n', aF=((17, 20 + b2), (18, 23 + b2)), aB=((14, 20 + b2), (14, 23 + b2))) for i, b2 in enumerate([0, 0, 1, 1])], 4, True)
    A['walk_line'] = (walk_poses('line'), 6, True)
    A['tiptoe'] = (walk_poses('tip'), 6, True)
    A['stop'] = ([dict(base, lean=-1, aF=((16, 20), (17, 23)), aB=((13, 20), (12, 23))), dict(base, aF=((17, 20), (18, 23)), aB=((14, 20), (14, 23)))], 6, False)
    A['look_up'] = ([dict(base, head='u', hdx=-1, hdy=-1, lean=-1, aF=((16, 20), (17, 23)), aB=((13, 20), (13, 23))), dict(base, head='u', hdx=-1, hdy=-1, lean=-1, tail=1, aF=((16, 20), (17, 23)), aB=((13, 20), (13, 23)))], 2, True)
    A['look_down'] = ([dict(base, head='d', hdx=1, hdy=1), dict(base, head='d', hdx=1, hdy=1, sdy=1)], 2, True)
    # 망설임(검수 반영): 어깨를 움츠리고, 손을 문 쪽으로 반쯤 들었다 내리고, 무게중심이 앞뒤로
    hes = [dict(base, head='t', sdy=1, hdy=1, aF=((17, 20), (18, 22))),
           dict(base, head='t', sdy=1, hdy=1, lean=1, hipx=1, fF=(20, 31), aF=((19, 19), (21, 18))),
           dict(base, head='t', sdy=1, hdy=1, lean=1, hipx=1, fF=(20, 31), aF=((19, 19), (22, 17)), tail=1),
           dict(base, head='b', sdy=1, hdy=1, lean=0, aF=((18, 20), (19, 21))),
           dict(base, head='t', sdy=1, hdy=1, lean=-1, hipx=-1, fB=(13, 31), aF=((16, 20), (16, 23)), aB=((13, 20), (12, 22))),
           dict(base, head='t', sdy=2, hdy=2, lean=-1, hipx=-1, fB=(13, 31), aF=((16, 21), (16, 24)), aB=((13, 21), (12, 23)), tail=2)]
    for h in hes: h.setdefault('aB', ((13, 20), (13, 23)))
    A['hesitate'] = (hes, 5, True)
    A['step_back'] = ([dict(base, lean=-1, fB=(12, 30), head='t'), dict(base, lean=-1, fB=(11, 31), fF=(16, 31), hipx=-1, head='t'), dict(base, lean=-1, fB=(12, 31), fF=(16, 31), hipx=-1, head='t'), dict(base, hipx=-1, fB=(12, 31), fF=(16, 31), head='t')], 8, False)
    A['sigh'] = ([dict(base, head='c'), dict(base, head='c', sdy=1, hdy=1), dict(base, head='c', sdy=2, hdy=2, hdx=1, aF=((17, 22), (17, 25)), aB=((14, 22), (14, 25))), dict(base, head='d', sdy=1, hdy=1, hdx=1)], 5, False)
    cough = []
    for (ln, dy, f) in [(0, 0, 's'), (1, 1, 'x'), (2, 2, 'x'), (1, 1, 'x')]:
        cough.append(dict(base, lean=ln, sdy=dy, hdx=ln, hdy=dy, head=f, aF=((19, 19 + dy), (21 + ln, 16 + dy)), aB=((14, 20 + dy), (14, 23 + dy))))
    A['cough'] = (cough, 9, True)
    A['reach'] = ([dict(base, aF=((18, 19), (20, 21))), dict(base, lean=1, aF=((19, 19), (22, 19))), dict(base, lean=2, hipx=1, fF=(20, 31), aF=((20, 19), (24, 18))), dict(base, lean=2, hipx=1, fF=(21, 31), head='t', aF=((21, 19), (25, 18)))], 6, False)
    A['push'] = ([dict(base, lean=2, hipx=1, fF=(21, 31), aF=((21, 19), (25, 18))), dict(base, lean=3, hipx=2, fF=(22, 31), fB=(14, 31), aF=((22, 19), (26, 18)))], 4, True)
    A['surprise'] = ([dict(base, head='w', by=-2, fF=(19, 29), fB=(13, 29), aF=((19, 17), (21, 15)), aB=((12, 17), (10, 15))), dict(base, head='w', aF=((18, 19), (20, 18)), aB=((13, 19), (11, 18)))], 8, False)
    A['rub_eyes'] = ([dict(base, head='c' if i % 2 == 0 else 's', aF=((19, 19), (20 + (i % 2), 14 + (i % 2))), aB=((14, 20), (14, 23))) for i in range(4)], 6, True)
    A['peek'] = ([dict(base, lean=2, hdx=1, by=-1, fF=(18, 30), fB=(14, 30), aF=((18, 19), (20, 20)), aB=((14, 19), (16, 21))), dict(base, lean=2, hdx=1, by=-1, fF=(18, 30), fB=(14, 30), head='b', aF=((18, 19), (20, 20)), aB=((14, 19), (16, 21)))], 2, True)
    A['call'] = ([dict(base, head='m', lean=1, hdx=1, aF=((19, 18), (22, 14)), aB=((14, 20), (14, 23))), dict(base, head='w', lean=1, hdx=1, hdy=-1, aF=((19, 18), (22, 14)), aB=((14, 20), (14, 23)))], 5, True)
    A['turn'] = ([dict(base, head='t', lean=-1, fF=(16, 31), fB=(15, 31), aF=((15, 20), (15, 23)), aB=((14, 20), (14, 23)))], 1, False)
    A['turn_away'] = ([dict(base, head='t', lean=-1, fF=(16, 31), fB=(15, 31), aF=((15, 20), (15, 23))), dict(base, head='d', hdx=1, hdy=1, fF=(17, 31), fB=(14, 31))], 6, False)
    A['brush'] = ([dict(base, head='s', aF=((19, 19), (20, 17)), aB=((14, 20), (16, 18))), dict(base, head='x', sdy=1, aF=((18, 20), (19, 21)), aB=((14, 20), (17, 21)))], 8, True)
    # 교실: 어정쩡하게 손 들기·내리기
    A['hand_up'] = ([dict(base, head='t', aF=((18, 19), (19, 18))), dict(base, head='t', aF=((19, 17), (20, 14))), dict(base, head='t', sdy=1, aF=((19, 17), (20, 13)))], 6, False)
    A['hand_down'] = ([dict(base, head='t', sdy=1, aF=((19, 17), (20, 14))), dict(base, head='d', hdx=1, hdy=1, aF=((18, 19), (19, 20))), dict(base, head='d', hdx=1, hdy=1, sdy=1)], 6, False)
    # 앉기(의자 포함): 엉덩이 y 26, 허벅지 수평
    seat = dict(hy=26, chair=True, nopack=True, fF=(22, 31), fB=(21, 31), kF=(22, 26), kB=(21, 27), aF=((18, 22), (20, 24)), aB=((15, 22), (17, 25)))
    A['sit_desk'] = ([dict(seat, head='d', hdx=1, hdy=1), dict(seat, head='d', hdx=1, hdy=1, sdy=1)], 2, True)
    A['write'] = ([dict(seat, head='d', hdx=1, hdy=1, lean=1, aF=((19, 21), (23, 22)), item='pencil'), dict(seat, head='d', hdx=1, hdy=1, lean=1, aF=((19, 21), (24, 22)), item='pencil')], 5, True)
    A['erase'] = ([dict(seat, head='t', hdx=1, hdy=1, lean=1, aF=((19, 21), (22 + (i % 2) * 2, 22)), item='eraser') for i in range(4)], 10, True)
    A['brush_crumbs'] = ([dict(seat, head='d', hdx=1, hdy=1, lean=1, aF=((19, 21), (24, 23))), dict(seat, head='d', hdx=1, hdy=1, lean=1, aF=((19, 21), (21, 23)))], 6, True)
    home = dict(seat, noscarf=True)
    A['sit_chair'] = ([dict(home), dict(home, sdy=1), dict(home, sdy=1, head='b'), dict(home)], 2, True)
    A['peek_back'] = ([dict(home, head='t', lookback=True, lean=-1), dict(home, head='b', lookback=True, lean=-1)], 2, True)
    A['reach_desk'] = ([dict(home, lean=1, aF=((19, 21), (22, 22))), dict(home, lean=2, aF=((20, 20), (25, 21)), item='cd'), dict(home, lean=1, aF=((19, 21), (22, 22)), item='cd')], 5, False)
    A['insert_cd'] = ([dict(home, lean=2, aF=((20, 20), (25, 20)), item='cd'), dict(home, lean=3, aF=((21, 20), (27, 20)), item='cd'), dict(home, lean=3, aF=((21, 20), (27, 20)))], 5, False)
    A['sit_glow'] = ([dict(home, glow=True, lean=1, hdx=1), dict(home, glow=True, lean=1, hdx=1, head='b'), dict(home, glow=True, lean=1, hdx=1)], 2, True)
    # 식탁: 숟가락 뜨기 / 끄덕 / 멈춤 / 내려놓기
    A['sit_eat'] = ([dict(home, aF=((19, 21), (22, 22)), item='spoon'), dict(home, aF=((19, 20), (21, 17)), item='spoon', head='m'), dict(home, aF=((19, 21), (22, 22)), item='spoon')], 3, True)
    A['sit_nod'] = ([dict(home, hdy=1, head='b', aF=((19, 21), (22, 22)), item='spoon'), dict(home, aF=((19, 21), (22, 22)), item='spoon'), dict(home, hdy=1, head='b', aF=((19, 21), (22, 22)), item='spoon')], 6, False)
    A['spoon_freeze'] = ([dict(home, aF=((19, 20), (22, 19)), item='spoon', head='t'), dict(home, aF=((19, 20), (22, 19)), item='spoon', head='d', hdx=1, hdy=1)], 2, False)
    A['spoon_down'] = ([dict(home, aF=((19, 21), (23, 23)), item='spoon', head='d', hdx=1, hdy=1), dict(home, head='d', hdx=1, hdy=1, sdy=1, aF=((18, 22), (20, 24)))], 3, False)
    # 하굣길: 균형·삐끗
    A['balance'] = ([dict(base, head='d', hdx=1, hdy=1, fF=(17, 31), fB=(15, 31), aF=((19, 18), (23, 18)), aB=((13, 18), (9, 18))), dict(base, head='t', hdx=1, lean=1, fF=(17, 31), fB=(15, 30), aF=((19, 19), (23, 20)), aB=((13, 17), (9, 16)))], 4, True)
    A['stumble'] = ([dict(base, head='w', lean=2, fF=(22, 30), fB=(13, 31), aF=((19, 17), (22, 15)), aB=((13, 17), (10, 15))), dict(base, head='x', lean=1, by=1, fF=(21, 31), fB=(14, 31), aF=((18, 19), (21, 19)), aB=((13, 19), (10, 19))), dict(base, head='t', fF=(19, 31), fB=(15, 31))], 7, False)
    # 서서 동전·지폐(가게)
    A['give_bill'] = ([dict(base, lean=1, aF=((19, 19), (23, 19)), item='bill'), dict(base, lean=1, aF=((19, 19), (23, 19)), item='bill', head='b')], 3, True)
    A['bow'] = ([dict(base, lean=1, hdx=2, hdy=2, sdy=1, head='c'), dict(base, lean=2, hdx=3, hdy=3, sdy=2, head='c'), dict(base, lean=1, hdx=1, hdy=1, head='n')], 5, False)
    A['palms'] = ([dict(base, head='d', hdx=1, hdy=1, nopack=True, noscarf=True, aF=((18, 20), (21, 21)), aB=((15, 20), (19, 21))), dict(base, head='b', hdx=1, hdy=1, nopack=True, noscarf=True, aF=((18, 20), (21, 21)), aB=((15, 20), (19, 21)))], 2, True)   # 빈 손바닥 내려다보기
    A['sit_palms'] = ([dict(hy=26, chair=True, nopack=True, noscarf=True, fF=(22, 31), fB=(21, 31), kF=(22, 26), kB=(21, 27), head='d', hdx=1, hdy=1, aF=((18, 22), (21, 22)), aB=((15, 22), (19, 22)))], 1, False)
    A['fidget'] = ([dict(base, head='d', hdx=1, hdy=1, sdy=1, aF=((18, 21), (19, 23)), aB=((15, 21), (18, 23))), dict(base, head='t', hdx=1, hdy=1, sdy=1, aF=((18, 21), (19, 24)), aB=((15, 21), (18, 22)))], 3, True)  # 소매 끝 만지작
    A['hands_behind'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((16, 21), (13, 24)), aB=((14, 21), (12, 24))), dict(base, head='t', hdx=1, hdy=1, sdy=1, aF=((16, 22), (13, 25)), aB=((14, 22), (12, 25)))], 2, True)
    A['kick'] = ([dict(base, head='d', hdx=1, hdy=1, fF=(18, 31)), dict(base, head='d', hdx=1, hdy=1, fF=(22, 29), lean=-1), dict(base, head='d', hdx=1, hdy=1, fF=(19, 31))], 6, False)
    A['hold_cd'] = ([dict(base, aF=((18, 20), (20, 21)), aB=((15, 20), (18, 21)), item='cd'), dict(base, sdy=1, aF=((18, 21), (20, 22)), aB=((15, 21), (18, 22)), item='cd')], 2, True)
    # ── cut.5 폭설의 길 ──
    A['walk_snow'] = (walk_poses('snow'), 10, True)
    A['walk_snow2'] = (walk_poses('snow2'), 10, True)
    sb = dict(base, item='book')
    # 버팀(발이 붙잡힘): 다리 벌려 앞으로 기울고 떨림
    A['brace'] = ([dict(sb, lean=3, hipx=1, head='c', hdx=2, hdy=1, sdy=1, gale=0, fF=(22, 31), fB=(12, 31), aF=((19, 20), (21, 21)), aB=((14, 21), (11, 23))),
                   dict(sb, lean=3, hipx=1, head='c', hdx=2, hdy=2, sdy=2, gale=2, fF=(22, 31), fB=(12, 31), aF=((19, 21), (21, 22)), aB=((14, 22), (11, 24)))], 6, True)
    # 발 빼기: 뒷발을 끌어올리려 몸을 젖혔다가 다시 주저앉음
    A['pull'] = ([dict(sb, lean=2, hipx=1, head='c', hdx=1, gale=1, fF=(22, 31), fB=(12, 31), aF=((19, 20), (21, 21)), aB=((14, 21), (11, 23))),
                  dict(sb, lean=0, head='x', hdx=0, by=-1, gale=2, fF=(22, 30), fB=(13, 29), kB=(13, 26), aF=((18, 19), (20, 19)), aB=((14, 19), (10, 18))),
                  dict(sb, lean=-1, head='x', by=-1, gale=3, fF=(22, 30), fB=(13, 29), kB=(13, 26), aF=((17, 19), (19, 18)), aB=((14, 19), (10, 17))),
                  dict(sb, lean=2, hipx=1, head='c', hdx=1, hdy=1, sdy=1, gale=0, fF=(22, 31), fB=(12, 31), aF=((19, 21), (21, 22)), aB=((14, 22), (11, 24)))], 9, False)
    # 수첩 떨어뜨림: 손이 풀리며 고개가 아래로
    A['drop'] = ([dict(base, lean=2, hipx=1, head='t', hdx=1, hdy=1, sdy=1, gale=1, fF=(22, 31), fB=(12, 31), aF=((19, 21), (22, 23)), aB=((14, 22), (11, 24))),
                  dict(base, lean=2, hipx=1, head='d', hdx=2, hdy=2, sdy=2, gale=3, fF=(22, 31), fB=(12, 31), aF=((19, 22), (21, 25)), aB=((14, 22), (12, 25)))], 4, False)
    # 웅크림: 무릎 굽히고 두 손으로 얼굴을 감쌈(4칸)
    cr = []
    for i, (hy, hd, ha) in enumerate([(25, 'd', 0), (27, 'd', 1), (28, 'c', 2), (29, 'c', 3)]):
        kf = (21 + (i > 1), hy + 2 - i // 2); kb = (19 + (i > 1), hy + 3 - i // 2)
        cr.append(dict(base, hy=hy, lean=1 + min(2, i), hdx=1 + min(2, i), hdy=min(3, i + 1), head=hd, gale=i % 4, fF=(20, 31), fB=(15, 31), kF=kf, kB=kb,
                       aF=((19, hy - 4), (21 - (ha > 1), hy - 7 - ha)), aB=((15, hy - 4), (18, hy - 7 - ha))))
    A['crouch'] = (cr, 5, False)
    # 골목: 보도블록 턱에 웅크려 앉아 전지 통을 품에(고개 묻음 / 고개 듦)
    sit = dict(hy=28, nopack=False, fF=(23, 31), fB=(22, 31), kF=(22, 23), kB=(21, 24), lean=1, item='tube')
    # ── 3→4 집: 노려보기 · 선 채 손 뻗기 · 서랍 앞 쪼그려 앉기 · 물컵 들고 걷기/까치발/서기
    hb = dict(base, nopack=True, noscarf=True)
    A['glare'] = ([dict(hb, head='a', aF=((17, 21), (17, 24)), aB=((14, 21), (14, 24))), dict(hb, head='a', sdy=1, aF=((17, 22), (17, 25)), aB=((14, 22), (14, 25)))], 3, True)
    A['reach_home'] = ([dict(hb, lean=1, head='a', aF=((19, 19), (22, 20))), dict(hb, lean=2, hipx=1, fF=(20, 31), head='a', aF=((20, 19), (24, 19)))], 6, False)
    kn = dict(hb, hy=28, lean=2, hdx=2, hdy=1, fF=(21, 31), fB=(13, 31), kF=(23, 27), kB=(17, 29))
    A['kneel'] = ([dict(kn, head='d', aF=((19, 22), (22, 25)), aB=((15, 22), (18, 25)))], 1, False)
    A['kneel_push'] = ([dict(kn, head='d', aF=((19, 22), (23, 26)), aB=((15, 22), (20, 26)), item='cd'), dict(kn, head='a', lean=3, aF=((20, 22), (25, 26)), aB=((16, 22), (22, 26)))], 4, True)
    A['kneel_take'] = ([dict(kn, head='d', aF=((19, 22), (24, 26))), dict(kn, head='t', aF=((19, 22), (21, 22)), aB=((15, 22), (19, 23)), item='cd')], 3, False)
    cupw = []
    for p in walk_poses('normal'):
        q = dict(p, nopack=True, noscarf=True, item='cup', aF=((18, 20 + p['by']), (20, 21 + p['by'])))
        cupw.append(q)
    A['walk_cup'] = (cupw, 10, True)
    A['walk_home'] = ([dict(p, nopack=True, noscarf=True) for p in walk_poses('normal')], 10, True)
    A['tiptoe_cup'] = ([dict(p, item='cup', aF=((19, 19 + p['by']), (21, 18 + p['by'])), aB=((15, 19 + p['by']), (19, 19 + p['by']))) for p in walk_poses('tip')], 6, True)
    A['stand_cup'] = ([dict(hb, aF=((18, 20), (20, 21)), aB=((15, 20), (19, 21)), item='cup'), dict(hb, sdy=1, aF=((18, 21), (20, 22)), aB=((15, 21), (19, 22)), item='cup')], 2, True)
    A['listen_cup'] = ([dict(hb, lean=1, hdx=1, head='t', aF=((18, 20), (20, 21)), aB=((15, 20), (19, 21)), item='cup'), dict(hb, lean=1, hdx=1, head='b', aF=((18, 20), (20, 21)), aB=((15, 20), (19, 21)), item='cup')], 1, True)
    A['grip_cup'] = ([dict(hb, head='d', hdx=1, hdy=1, sdy=1, aF=((18, 21), (20, 21)), aB=((15, 21), (19, 21)), item='cup')], 1, False)
    # ── 4→5 교실·골목: 전지 통 품에 안기 · 무거운 걸음 · 앉아서 수첩 받기
    A['hold_tube'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((18, 21), (20, 22)), aB=((15, 21), (19, 23)), item='tube'), dict(base, head='d', hdx=1, hdy=1, sdy=1, aF=((18, 22), (20, 23)), aB=((15, 22), (19, 24)), item='tube')], 2, True)
    A['walk_tube'] = ([dict(p, head='d', hdx=1, hdy=1, item='tube', aF=((18, 21 + p['by']), (20, 22 + p['by'])), aB=((15, 21 + p['by']), (19, 23 + p['by']))) for p in walk_poses('sad')], 7, True)
    A['roll'] = ([dict(base, lean=1, head='d', hdx=1, hdy=1, aF=((19, 21), (22, 23)), aB=((15, 21), (19, 23))), dict(base, lean=2, head='t', hdx=1, hdy=1, aF=((19, 21), (23, 22)), aB=((15, 21), (21, 22)))], 8, True)
    A['curl_book'] = ([dict(hy=28, fF=(23, 31), fB=(22, 31), kF=(22, 23), kB=(21, 24), lean=1, head='t', hdx=1, aF=((19, 20), (22, 20)), aB=((15, 20), (20, 21)), item='book'),
                       dict(hy=28, fF=(23, 31), fB=(22, 31), kF=(22, 23), kB=(21, 24), lean=0, head='c', sdy=1, aF=((19, 21), (21, 21)), aB=((15, 21), (19, 22)), item='book')], 2, False)
    A['curl_side'] = ([dict(hy=28, fF=(23, 31), fB=(22, 31), kF=(22, 23), kB=(21, 24), lean=0, head='t', hdx=0, aF=((19, 21), (22, 24)), aB=((15, 21), (20, 25)), item='tube')], 1, False)
    A['curl'] = ([dict(sit, head='c', hdx=2, hdy=2, aF=((19, 21), (22, 24)), aB=((15, 21), (20, 25))), dict(sit, head='c', hdx=2, hdy=2, sdy=1, aF=((19, 22), (22, 25)), aB=((15, 22), (20, 26)))], 1, True)
    A['curl_look'] = ([dict(sit, head='t', hdx=1, hdy=0, aF=((19, 21), (22, 24)), aB=((15, 21), (20, 25))), dict(sit, head='u', hdx=0, hdy=-1, lean=0, aF=((19, 21), (22, 24)), aB=((15, 21), (20, 25)))], 3, False)
    return A


def driver_poses():
    A = {}; base = dict(fF=(18, 31), fB=(14, 31))
    kid_common(A, base)
    A['look_down'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((18, 21), (20, 22)), aB=((15, 21), (18, 22))), dict(base, head='b', hdx=1, hdy=1, aF=((18, 21), (20, 22)), aB=((15, 21), (18, 22)))], 2, True)   # 자기 손 내려다보기
    A['surprise'] = ([dict(base, head='w', by=-2, fF=(19, 29), fB=(13, 29), aF=((19, 17), (21, 15)), aB=((12, 17), (10, 15))), dict(base, head='w', aF=((18, 19), (20, 18)), aB=((13, 19), (11, 18)))], 8, False)
    A['look_up'] = ([dict(base, head='u', hdx=-1, hdy=-1, lean=-1)], 1, False)
    A['reach'] = ([dict(base, lean=1, aF=((19, 20), (22, 21))), dict(base, lean=1, aF=((19, 20), (23, 21)), head='t')], 3, True)          # 레버 손잡이에 손
    A['hold_watch'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((18, 20), (21, 19)), aB=((15, 20), (19, 20))), dict(base, head='b', hdx=1, hdy=1, aF=((18, 20), (21, 19)), aB=((15, 20), (19, 20)))], 2, True)
    A['hold_lamp'] = ([dict(base, head='t', aF=((19, 19), (21, 18)), item='lamp'), dict(base, head='n', sdy=1, aF=((19, 20), (21, 19)), item='lamp')], 2, True)   # 등불을 들어 올림
    A['lamp_look'] = ([dict(base, head='u', hdx=-1, hdy=-1, lean=-1, aF=((18, 18), (21, 16)), item='lamp')], 1, False)
    A['kneel_lamp'] = ([dict(base, hy=28, lean=1, hdx=1, head='c', fF=(21, 31), fB=(13, 31), kF=(23, 27), kB=(17, 29), aF=((19, 22), (21, 22)), item='lamp')], 1, False)   # 무릎 굽혀 눈높이
    A['lift_weight'] = ([dict(base, head='x', sdy=2, hdy=1, aF=((18, 22), (20, 26)), aB=((15, 22), (19, 26)), item='weight'), dict(base, head='x', sdy=1, aF=((18, 21), (20, 24)), aB=((15, 21), (19, 24)), item='weight'),
                         dict(base, head='t', aF=((18, 20), (20, 21)), aB=((15, 20), (19, 21)), item='weight')], 3, False)
    A['hold_weight'] = ([dict(base, head='t', aF=((18, 20), (20, 21)), aB=((15, 20), (19, 21)), item='weight'), dict(base, head='t', sdy=1, aF=((18, 21), (20, 22)), aB=((15, 21), (19, 22)), item='weight')], 2, True)
    A['point_q'] = ([dict(base, head='m', aF=((19, 19), (22, 17)))], 1, False)
    return A


def jaemin_poses():
    A = {}; base = dict(fF=(18, 31), fB=(14, 31))
    kid_common(A, base)
    A['hold_drawing'] = ([dict(base, head='g', aF=((18, 20), (21, 21)), aB=((15, 20), (19, 21))), dict(base, head='m', sdy=1, aF=((18, 21), (21, 22)), aB=((15, 21), (19, 22)))], 3, True)
    A['talk'] = ([dict(base, head='g', aF=((18, 19), (21, 19))), dict(base, head='m', aF=((18, 20), (20, 21)))], 6, True)
    A['plead'] = ([dict(base, head='t', lean=1, hdx=1, aF=((18, 20), (21, 20)), aB=((15, 20), (19, 20))), dict(base, head='m', lean=1, hdx=1, sdy=1, aF=((18, 21), (21, 21)), aB=((15, 21), (19, 21)))], 4, True)
    A['arms_cross'] = ([dict(base, head='a', aF=((19, 20), (15, 21)), aB=((14, 20), (18, 20))), dict(base, head='a', sdy=1, aF=((19, 21), (15, 22)), aB=((14, 21), (18, 21)))], 2, True)
    A['sulk'] = ([dict(base, head='a', hdx=1, hdy=1, aF=((19, 20), (15, 21)), aB=((14, 20), (18, 20)))], 1, False)
    side_poses(A, base)
    A['kneel_touch'] = ([dict(KN, head='t', aF=((19, 22), (23, 20)), aB=((15, 22), (18, 25))), dict(KN, head='d', aF=((19, 22), (24, 20)), aB=((15, 22), (18, 25)))], 2, True)   # 이불 속 동생 이마 짚기
    A['kneel_draw'] = ([dict(KN, head='d', lean=3, aF=((20, 23), (24, 27)), aB=((16, 23), (20, 27)), item='pencil'), dict(KN, head='d', lean=3, aF=((20, 23), (25, 27)), aB=((16, 23), (20, 27)), item='pencil')], 5, True)  # 바닥 도화지에 꾹꾹
    A['kneel_rub'] = ([dict(KN, head='c', aF=((19, 22), (21, 19)), aB=((15, 22), (20, 20)))], 1, False)   # 긁힌 손등을 입으로 호호
    return A


KN = dict(hy=28, lean=2, hdx=2, hdy=1, fF=(21, 31), fB=(13, 31), kF=(23, 27), kB=(17, 29), nopack=True, noscarf=True)


def side_poses(A, base):
    """스토리 보강(인물 시점 장면) 공용 자세 — 재민·서윤 시트 끝에 덧붙임(기존 칸 번호 그대로)."""
    seat = dict(hy=26, chair=True, nopack=True, fF=(22, 31), fB=(21, 31), kF=(22, 26), kB=(21, 27), aF=((18, 22), (20, 24)), aB=((15, 22), (17, 25)))
    A['sit'] = ([dict(seat, head='d', hdx=1, hdy=1), dict(seat, head='d', hdx=1, hdy=1, sdy=1)], 1, True)
    A['sit_look'] = ([dict(seat, head='n'), dict(seat, head='b')], 1, True)
    A['sit_write'] = ([dict(seat, head='d', hdx=1, hdy=1, lean=1, aF=((19, 21), (23, 22)), item='pencil'), dict(seat, head='d', hdx=1, hdy=1, lean=1, aF=((19, 21), (24, 22)), item='pencil')], 5, True)
    A['sit_phone'] = ([dict(seat, head='d', hdx=1, hdy=2, aF=((18, 21), (21, 20)), aB=((15, 21), (20, 21)), item='phone'), dict(seat, head='d', hdx=1, hdy=2, sdy=1, aF=((18, 22), (21, 21)), aB=((15, 22), (20, 22)), item='phone')], 1, True)
    A['sit_bench'] = ([dict(seat, chair=False, head='d', hdx=1, hdy=1, aF=((18, 21), (21, 22)), aB=((15, 21), (19, 22)), item='book'), dict(seat, chair=False, head='d', hdx=1, hdy=1, sdy=1, aF=((18, 22), (21, 23)), aB=((15, 22), (19, 23)), item='book')], 1, True)   # 정류장 의자(의자 그림 없이) + 연습장
    A['sit_slump'] = ([dict(seat, head='c', hdx=2, hdy=2, lean=1, aF=((18, 22), (21, 25)), aB=((15, 22), (18, 25)))], 1, False)
    A['kneel'] = ([dict(KN, head='d', aF=((19, 22), (22, 25)), aB=((15, 22), (18, 25)))], 1, False)
    A['reach_up'] = ([dict(base, head='t', lean=1, aF=((19, 19), (22, 15)), item='pencil'), dict(base, head='t', lean=1, aF=((19, 19), (23, 15)), item='pencil')], 4, True)   # 벽 시간표에 형광펜
    A['hold_note'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((18, 20), (21, 21)), aB=((15, 20), (19, 21)), item='book'), dict(base, head='d', hdx=1, hdy=1, sdy=1, aF=((18, 21), (21, 22)), aB=((15, 21), (19, 22)), item='book')], 1, True)
    A['flinch'] = ([dict(base, head='t', lean=-1, hdx=-1, aF=((17, 20), (18, 22)), aB=((14, 20), (14, 22)))], 1, False)   # 멈칫(몸이 반 칸 물러남)
    A['look_away'] = ([dict(base, head='d', hdx=-1, hdy=1, lean=-1, aF=((17, 20), (18, 23)), aB=((14, 20), (14, 23)))], 1, False)   # 시선 피함(고개 숙여 뒤로)
    A['grip'] = ([dict(base, head='a', aF=((18, 21), (20, 22)), aB=((15, 21), (19, 22))), dict(base, head='a', sdy=1, aF=((18, 21), (20, 22)), aB=((15, 21), (19, 22)))], 8, True)   # 손에 쥔 것을 꽉(떨림)


def seoyun_poses():
    A = {}; base = dict(fF=(18, 31), fB=(14, 31))
    kid_common(A, base)
    A['point'] = ([dict(base, head='t', aF=((19, 19), (23, 18))), dict(base, head='m', aF=((19, 19), (23, 18)))], 5, True)
    A['pack_pencil'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((18, 21), (20, 23)), aB=((15, 21), (18, 23)), item='pcase'), dict(base, head='d', hdx=1, hdy=1, sdy=1, aF=((18, 22), (20, 24)), aB=((15, 22), (18, 24)), item='pcase'), dict(base, head='a', aF=((17, 20), (18, 23)), item='pcase')], 4, False)
    A['sulk'] = ([dict(base, head='a', hdx=1, hdy=1, aF=((17, 21), (18, 24)), item='pcase')], 1, False)
    side_poses(A, base)
    return A


def soeun_poses():
    A = {}; base = dict(fF=(18, 31), fB=(14, 31))
    kid_common(A, base)
    A['nervous'] = ([dict(base, head='t', sdy=1, aF=((18, 21), (19, 22)), aB=((15, 21), (18, 22))), dict(base, head='d', hdx=1, hdy=1, sdy=1, aF=((18, 21), (19, 22)), aB=((15, 21), (18, 22)))], 2, True)   # 두 손 꼭 쥠
    A['grip'] = ([dict(base, lean=1, head='t', aF=((19, 20), (22, 20)), aB=((15, 20), (20, 20)))], 1, False)   # 버튼판 모서리 꽉
    A['startle'] = ([dict(base, head='w', by=-1, lookback=True, aF=((19, 20), (22, 20)), aB=((15, 20), (20, 20))), dict(base, head='w', lookback=True, aF=((19, 20), (22, 20)), aB=((15, 20), (20, 20)))], 6, False)
    A['pocket'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((17, 21), (16, 24)), aB=((14, 21), (13, 24))), dict(base, head='t', aF=((18, 21), (20, 22)), aB=((15, 21), (19, 22)))], 2, True)
    A['step_back'] = ([dict(base, lean=-1, head='t', fB=(12, 31)), dict(base, lean=-1, head='t', hipx=-1, fB=(11, 31), fF=(16, 31))], 6, False)
    return A


def siwoo_poses():
    A = {}; base = dict(fF=(18, 31), fB=(14, 31))
    kid_common(A, base)
    A['peek'] = ([dict(base, tip=True, by=-1, lean=1, head='t', fF=(18, 30), fB=(14, 30)), dict(base, tip=True, by=-1, lean=1, head='b', fF=(18, 30), fB=(14, 30))], 3, True)
    A['torch'] = ([dict(base, aF=((18, 20), (20, 21)), aB=((15, 20), (19, 21)), item='lamp'), dict(base, sdy=1, head='b', aF=((18, 20), (20, 21)), aB=((15, 20), (19, 21)), item='lamp')], 2, True)
    A['tug'] = ([dict(base, lean=1, head='u', hdx=-1, aF=((19, 19), (22, 17))), dict(base, lean=1, head='t', aF=((19, 19), (22, 17)))], 3, True)   # 소매 끝 살짝 잡기(위를 올려다봄)
    A['wave'] = ([dict(base, head='g', aF=((19, 17), (21, 12)), aB=((14, 17), (12, 12))), dict(base, head='g', by=-1, aF=((19, 17), (22, 11)), aB=((14, 17), (11, 11)))], 5, True)
    A['look_up'] = ([dict(base, head='u', hdx=-1, hdy=-1)], 1, False)
    return A


def palm_post(f, p):
    """검수 v4(b23_end_2): 손바닥을 위로 펴 내려다보는 손 — 소매 끝(그려진 손 자리)을 찾아 그 앞으로 오목한 손바닥(윗면 빛)
    + 위로 말린 손가락 끝 + 엄지 + 아래 외곽선. 2배 클로즈업에서 '빈 손바닥'으로 읽히게 6×4 칸."""
    hand = [(x, y) for (x, y), c in f.px.items() if c in ('S', 's') and 19 <= y <= 26]
    if not hand: return
    hx = max(x for x, y in hand); hy = max(y for x, y in hand if x == hx)
    for (x, y) in [(x, y) for (x, y) in hand if x >= hx - 2]: f.put(x, y, '.')   # 원래 작은 손(점) 지움
    x0, y0 = hx - 2, hy - 1
    for x in range(x0 - 1, x0 + 6): f.put(x, y0 + 2, 'O')                          # 손등 아래 외곽
    f.hline(x0, x0 + 4, y0, 'S'); f.hline(x0, x0 + 4, y0 + 1, 's')                 # 손바닥: 위 빛 / 아래 그늘
    f.put(x0 + 2, y0, 'B')                                                          # 손바닥 가운데(빈 손)
    f.put(x0 + 1, y0 + 1, 'q'); f.put(x0 + 3, y0 + 1, 'q')                          # 손가락 마디 틈
    f.put(x0 + 5, y0 + 1, 's'); f.put(x0 + 5, y0, 's'); f.put(x0 + 5, y0 - 1, 'S')    # 손가락 끝이 위로 말림
    for (x, y) in ((x0 + 6, y0 - 1), (x0 + 6, y0), (x0 + 6, y0 + 1), (x0 + 5, y0 - 2), (x0 + 4, y0 - 1)): f.put(x, y, 'O')
    f.put(x0, y0 - 1, 'S'); f.put(x0, y0 - 2, 'O'); f.put(x0 - 1, y0 - 1, 'O')        # 엄지
    for x in range(x0 + 1, x0 + 4):
        if f.get(x, y0 - 1) is None: f.put(x, y0 - 1, 'O')                          # 손바닥 윗면 테(빈 칸만)


def extra_poses():
    seat = dict(hy=26, chair=True, nopack=True, noscarf=True, fF=(22, 31), fB=(21, 31), kF=(22, 26), kB=(21, 27))
    base = dict(fF=(18, 31), fB=(14, 31))
    E = {}
    E['sit_palm_open'] = ([dict(seat, head='d', hdx=1, hdy=1, aF=((18, 22), (20, 22)), aB=((15, 22), (18, 22))),
                           dict(seat, head='b', hdx=1, hdy=1, aF=((18, 22), (20, 22)), aB=((15, 22), (18, 22)))], 1, True, palm_post)   # 빈 손바닥 내려다보기(눈 깜빡)
    E['hold_book'] = ([dict(base, aF=((18, 21), (21, 23)), aB=((15, 21), (19, 23)), item='obook', head='d', hdx=1, hdy=1),
                       dict(base, sdy=1, aF=((18, 22), (21, 24)), aB=((15, 22), (19, 24)), item='obook', head='d', hdx=1, hdy=1)], 2, True, None)   # cut6: 주운 수첩을 펼쳐 봄
    return E


def build(name, poses, st):
    A = poses(); frames = []; meta = {'fw': FW, 'fh': FH, 'foot': [24, GROUND], 'anims': {}}
    for an, (ps, fps, loop) in A.items():
        start = len(frames)
        for p in ps: frames.append(frame(p, st))
        meta['anims'][an] = {'from': start, 'n': len(ps), 'fps': fps, 'loop': loop}
        if an in ('walk', 'walk_sad', 'walk_line', 'tiptoe', 'walk_snow', 'walk_snow2', 'walk_cup', 'tiptoe_cup', 'walk_home', 'walk_tube'): meta['anims'][an]['stride'] = STRIDE
    if name == 'hero':  # 침대 자세
        for an, lst, fps, loop in [('bed_lie', [('c', 0, 0)], 1, False), ('bed_wide', [('n', 0, 0), ('b', 0, 0), ('n', 0, 0), ('n', 0, 0)], 2, True),
                                   ('bed_toss', [('c', 1, 0), ('t', 2, 0), ('c', 1, 0), ('n', 0, 0)], 4, False), ('bed_situp', [('n', 0, 1), ('n', 0, 2)], 3, False)]:
            start = len(frames)
            for (f, t, u) in lst: frames.append(lie_frame(st, f, t, u))
            meta['anims'][an] = {'from': start, 'n': len(lst), 'fps': fps, 'loop': loop}
        start = len(frames); frames += [lie_cover(st, 0), lie_cover(st, 1)]
        meta['anims']['bed_cover'] = {'from': start, 'n': 2, 'fps': 1, 'loop': True}
    if name in ('hero', 'hero_in'):  # 검수 v4: 덧붙인 칸 — 기존 칸 번호(EYE_FIX 등)가 바뀌지 않게 맨 뒤(침대 칸 뒤)에
        for an, (ps, fps, loop, post) in extra_poses().items():
            start = len(frames)
            for p in ps:
                f = frame(p, st)
                if post: post(f, p)
                frames.append(f)
            meta['anims'][an] = {'from': start, 'n': len(ps), 'fps': fps, 'loop': loop}
    meta['height'] = 26 if st.get('small') else 29
    strip(frames, os.path.join(OUT, name + '.png'))
    json.dump(meta, open(os.path.join(OUT, name + '.json'), 'w'), ensure_ascii=False, indent=1)
    print(name, 'frames', len(frames))


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    build('hero', hero_poses, STYLES['hero'])
    build('jaemin', jaemin_poses, STYLES['jaemin'])
    build('jaemin_b', jaemin_poses, dict(STYLES['jaemin'], band=True))   # 스토리 보강: 손등 반창고(월요일 밤 이후 재민)
    build('hero_d', driver_poses, STYLES['driver'])
    build('seoyun', seoyun_poses, STYLES['seoyun'])
    build('hero_in', hero_poses, dict(STYLES['hero'], scarf=False, pack=False))   # 검수: 교실(실내) — 목도리·가방 없이
    build('soeun', soeun_poses, STYLES['soeun'])
    build('siwoo', siwoo_poses, STYLES['siwoo'])
