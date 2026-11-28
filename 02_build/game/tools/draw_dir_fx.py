#!/usr/bin/env python3
"""감정 아이콘(말풍선 + 아이콘) · 소품 애니 도트.
emote_bubble.png : 말풍선 3칸(점 → 작은 풍선 → 큰 풍선), 18×16
emote_<이름>.png  : 아이콘 칸들(풍선 안 12×10 또는 풍선 없는 16×16)
prop_*.png       : 문(5칸)·종(3칸)·진자(6칸)·낙엽(4칸)·CD(2칸)·매단 간판(3칸)·먼지구름(4칸)
fx.json          : 이름 → {fw, fh, n, fps, loop, bubble}"""
import os, sys, json, math
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets_src', 'dir')
META = {}


def save(name, frames, fps=8, loop=True, bubble=False, extra=None):
    strip(frames, os.path.join(OUT, name + '.png'))
    META[name] = dict(fw=frames[0].w, fh=frames[0].h, n=len(frames), fps=fps, loop=loop, bubble=bubble, **(extra or {}))


# ───────── 말풍선 ─────────
def bubble(w, h, tail=True):
    c = Canvas(18, 16)
    x0 = (18 - w) // 2; y0 = max(0, 13 - h)
    c.rect(x0 + 1, y0, w - 2, h, 'W'); c.rect(x0, y0 + 1, w, h - 2, 'W')
    # 아래쪽 그늘 한 줄
    c.hline(x0 + 1, x0 + w - 2, y0 + h - 1, 'L')
    if tail:
        c.put(8, y0 + h, 'W'); c.put(9, y0 + h, 'L'); c.put(8, y0 + h + 1, 'L')
    c.outline('O')
    return c


def emote_bubbles():
    save('emote_bubble', [bubble(4, 3, False), bubble(10, 8), bubble(16, 13)], fps=24, loop=False)


def icon_canvas(): return Canvas(18, 16)  # 풍선과 같은 칸(안쪽 12×9 = x3..14, y2..10)


def tangle_path():
    """복잡(검수 dirrev_v2): 또렷한 실타래 나선 — 바깥에서 안으로 2바퀴 감기고 끝 실이 한 가닥 삐져나옴."""
    import math
    pts = []
    N = 160
    for i in range(N):
        t = i / (N - 1)
        a = t * math.pi * 2 * 2.25
        r = 4.6 - 3.9 * t
        pts.append((9 + r * 1.35 * math.cos(a), 6.5 + r * 0.95 * math.sin(a)))
    x0, y0 = pts[0]
    tail = [(x0 + 1 + i * 0.8, y0 + 0.5 + (i % 2) * 0.6) for i in range(4)]
    pix = []
    for (x, y) in list(reversed(tail)) + pts:
        q = (int(round(x)), int(round(y)))
        if not pix or pix[-1] != q: pix.append(q)
    return pix


def emote_tangle():
    pix = tangle_path(); fr = []
    n = 6
    for k in range(1, n + 1):
        c = icon_canvas(); m = int(len(pix) * k / n)
        for (x, y) in pix[:m]:
            if 1 <= x <= 16 and 1 <= y <= 12: c.put(x, y, 'Z')
        if m < len(pix): x, y = pix[m - 1]; c.put(x, y, 'Z')                       # 그려지는 실 끝
        fr.append(c)
    for j in range(2):  # 꼬물: 고리 일부가 1칸씩 흔들림
        c = icon_canvas()
        for i, (x, y) in enumerate(pix):
            dy = (1 if j else -1) if i < 5 else 0
            yy = y + dy
            if 1 <= x <= 16 and 1 <= yy <= 12: c.put(x, yy, 'Z' if i % 9 else 'z')
        fr.append(c)
    save('emote_tangle', fr, fps=10, loop=False, extra={'hold': [6, 7]})


def glyph(rows, col='O', col2=None):
    c = icon_canvas(); h = len(rows); w = len(rows[0])
    x0 = 9 - w // 2; y0 = 2 + (9 - h) // 2
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch == '#': c.put(x0 + i, y0 + j, col)
            elif ch == '+': c.put(x0 + i, y0 + j, col2 or col)
    return c


def emote_question():
    q = [".###.", "##+##", "...##", "..##.", "..#+.", ".....", "..##."]
    a = glyph(q, 'u', 'U'); b = a.shift(0, -1); c = a.shift(1, 0)
    save('emote_question', [a, b, a, c], fps=6, loop=True, bubble=True)


def emote_exclaim():
    e = ["##", "#+", "#+", "#+", "##", "..", "##"]
    a = glyph(e, 'Z', 'z'); b = a.shift(0, -1)
    save('emote_exclaim', [b, a, b, a], fps=10, loop=True, bubble=True)


def emote_dots():
    # 검수 v4: 빈 칸(점 0개)·왼쪽 아래 치우침 → 풍선 가운데 3점, 늘 셋 다 보이고 하나씩 짙어지며 1칸 튀어 오름
    fr = []
    for k in range(4):
        c = icon_canvas()
        for i in range(3):
            on = (i == k); y = 5 if on else 6
            c.rect(4 + i * 4, y, 2, 2, 'O' if on or k == 3 else 'c')
        fr.append(c)
    save('emote_dots', fr, fps=4, loop=True, bubble=True)


def emote_sparkle():
    fr = []
    shapes = [[(0, 0)], [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)],
              [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (2, 0), (-2, 0), (0, 2), (0, -2)],
              [(0, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)]]
    for k, sh in enumerate(shapes):
        c = icon_canvas()
        for (dx, dy) in sh: c.put(9 + dx, 6 + dy, 'y' if (abs(dx) + abs(dy)) > 1 else 'Y' if (dx or dy) else 'X')
        for (dx, dy) in shapes[(k + 2) % 4][:5]: c.put(5 + dx, 9 + dy, 'y')
        fr.append(c)
    save('emote_sparkle', fr, fps=8, loop=True, bubble=True)


def emote_cloud():  # 작은 먹구름 + 빗방울(마음이 무거움)
    fr = []
    cl = [".##.##..", "########", "########", ".######."]
    for k in range(4):
        c = icon_canvas()
        for j, r in enumerate(cl):
            for i, ch in enumerate(r):
                if ch == '#': c.put(5 + i, 3 + j, 'k' if j > 1 else 'c')
        for i, x in enumerate((6, 9, 11)):
            y = 8 + (k + i * 2) % 3
            c.put(x, y, 'u')
        fr.append(c)
    save('emote_cloud', fr, fps=6, loop=True, bubble=True)


def emote_heartbreak():
    h = [".##.##.", "#++#++#", "#+++++#", ".#+++#.", "..#+#..", "...#..."]
    a = glyph(h, 'z', 'Z')
    b = a.copy()
    for y in range(16): b.put(9, y, None)
    for (x, y), ch in list(a.px.items()):
        if x == 9: b.px.pop((x, y), None)
    # 금: 가운데 지그재그
    for (x, y) in [(9, 4), (8, 5), (9, 6), (8, 7), (9, 8)]: b.put(x, y, 'W')
    c = Canvas(18, 16)
    for (x, y), ch in b.px.items(): c.put(x + (-1 if x < 9 else 1), y + (1 if x < 9 else 0), ch)
    save('emote_heartbreak', [a, b, c, c], fps=6, loop=False, bubble=True)


def emote_sweat():  # 풍선 없이 머리 옆으로 흐르는 땀방울
    fr = []
    drop = [".#.", "#+#", "#+#", ".#."]
    for k in range(4):
        c = Canvas(10, 12)
        y = 1 + k * 2
        for j, r in enumerate(drop):
            for i, ch in enumerate(r):
                if ch == '#': c.put(3 + i, y + j, 'u')
                elif ch == '+': c.put(3 + i, y + j, 'U')
        c.put(4, y + 1, 'X')
        fr.append(c)
    save('emote_sweat', fr, fps=6, loop=False, bubble=False)


def emote_sigh():  # 입에서 나오는 한숨 김(풍선 없음)
    fr = []
    for k in range(5):
        c = Canvas(16, 12)
        r = [(2, 0), (3, 1), (4, 2)][min(k, 2)]
        x0 = 2 + k * 2; y0 = 6 - k
        for dy in range(-r[1], r[1] + 1):
            for dx in range(-r[0], r[0] + 1):
                if (dx * dx) / (r[0] * r[0] + .5) + (dy * dy) / (r[1] * r[1] + .5) <= 1:
                    c.put(x0 + dx, y0 + dy, 'W' if k < 3 else 'C')
        if k >= 3:  # 흩어짐
            for (x, y), ch in list(c.px.items()):
                if (x + y + k) % 2: c.px.pop((x, y))
        fr.append(c)
    save('emote_sigh', fr, fps=7, loop=False)


def emote_cough():  # 콜록: 먼지 털 뭉치가 튀어나감(풍선 없음)
    fr = []
    for k in range(4):
        c = Canvas(16, 12)
        for i, (bx, by) in enumerate([(3, 5), (6, 3), (6, 7)]):
            x = bx + k * 2 + i; y = by - (k if i == 1 else 0) + (k if i == 2 else 0) // 2
            rr = 1 if k < 3 else 0
            for dx in range(-rr, rr + 1):
                for dy in range(-rr, rr + 1):
                    if abs(dx) + abs(dy) <= rr: c.put(x + dx, y + dy, 'c' if k < 2 else 'k')
        # 튀는 선(놀람 줄)
        if k < 2:
            c.put(1, 3, 'O'); c.put(1, 8, 'O'); c.put(0, 5, 'O')
        fr.append(c)
    save('emote_cough', fr, fps=10, loop=False)


def emote_music():  # 흥얼(주인 쪽)
    n = ["..##", "..#+", "..#.", ".##.", "###.", ".#.."]
    a = glyph(n, 'o', 'i'); b = a.shift(0, -1)
    save('emote_music', [a, b], fps=4, loop=True, bubble=True)


# ───────── 소품 ─────────
def prop_door():
    """가게 문(안으로 밀리는 여닫이): 0 닫힘 → 4 활짝. 26×54 (어른 36칸 × 1.5)"""
    W, H = 26, 54; fr = []
    for k, pw in enumerate([24, 19, 13, 7, 3]):
        c = Canvas(W, H)
        c.rect(1, 1, 24, 53, 'y'); c.rect(2, 2, 22, 51, 'Y')        # 열리면 보이는 가게 안 따뜻한 빛
        for y in range(3, 52, 3): c.put(3 + (y // 3) % 3, y, 'L')
        c.rect(1, 49, 24, 5, 'y')
        x0 = 1
        c.rect(x0, 1, pw, 53, 'A')
        c.vline(x0, 1, 53, 'a'); c.vline(x0 + pw - 1, 1, 53, 'a'); c.hline(x0, x0 + pw - 1, 1, 'a')
        if pw >= 7:
            gw = max(2, pw - 7)
            c.rect(x0 + 3, 5, gw, 19, 'o'); c.rect(x0 + 3, 5, gw, 1, 'O')       # 유리창
            if k == 0:
                for i in range(gw): c.put(x0 + 3 + i, 8 + (i % 3), 'p' if i % 2 else 'i')
                c.put(x0 + 5, 9, 'L'); c.put(x0 + 6, 8, 'L')
            c.rect(x0 + 3, 32, gw, 15, 'a'); c.rect(x0 + 4, 33, max(1, gw - 2), 13, 'A')  # 아래 판자
            hx = x0 + pw - 3
            c.put(hx, 27, 'Y'); c.put(hx, 28, 'y')                                  # 손잡이(바닥 위 26칸)
        else:
            c.vline(x0 + pw - 1, 1, 53, 'd')
        c.vline(0, 0, 53, 'd'); c.vline(25, 0, 53, 'd'); c.hline(0, 25, 0, 'd')
        fr.append(c)
    save('prop_door', fr, fps=10, loop=False)


def prop_bell():
    fr = []
    bell = ["..#..", ".###.", ".###.", "#####", "..+.."]
    for k, dx in enumerate([0, 1, 0, -1]):
        c = Canvas(9, 9)
        c.vline(4, 0, 1, 'O')
        for j, r in enumerate(bell):
            for i, ch in enumerate(r):
                off = dx if j >= 2 else (dx // 2 if dx else 0)
                if ch == '#': c.put(2 + i + off, 2 + j, 'Y' if i < 3 else 'y')
                elif ch == '+': c.put(2 + i + off * 2, 2 + j, 'o')
        c.outline('O')
        fr.append(c)
    save('prop_bell', fr, fps=12, loop=True)


def prop_pendulum():
    fr = []
    for k, a in enumerate([-3, -2, 0, 2, 3, 2, 0, -2]):
        c = Canvas(9, 14)
        c.line(4, 0, 4 + a, 10, 'y')
        x = 4 + a; c.rect(x - 1, 10, 3, 3, 'Y'); c.put(x - 1, 10, 'L'); c.put(x + 1, 12, 'y')
        fr.append(c)
    save('prop_pendulum', fr, fps=8, loop=True)


def prop_leaf():
    fr = []
    sh = [[".##", "##.", "#.."], ["##.", ".##", "..#"], [".#.", "###", ".#."], ["#..", "##.", ".##"]]
    for k, s in enumerate(sh):
        c = Canvas(5, 5)
        for j, r in enumerate(s):
            for i, ch in enumerate(r):
                if ch == '#': c.put(1 + i, 1 + j, 'y' if (i + j + k) % 3 else 'R')
        fr.append(c)
    save('prop_leaf', fr, fps=6, loop=True)


def prop_cd():
    """투명 케이스 속 은빛 CD '오래뜰 5호선' — 원판 + 대각 광택 + 노란 광차. 10×10, 반짝 3칸"""
    import math
    fr = []
    for k in range(3):
        c = Canvas(10, 10)
        c.rect(0, 0, 10, 10, 'k'); c.rect(1, 1, 8, 8, 'c')                      # 케이스(얇은 회색 테)
        for y in range(10):
            for x in range(10):
                d = math.hypot(x - 4.5, y - 4.5)
                if 1.2 < d <= 4.1: c.put(x, y, 'C' if (x + y) % 9 in (3, 4) else 'c' if d > 3.4 else 'W' if x - y in (-1, 0) else 'C')
        c.put(4, 4, 'k'); c.put(5, 5, 'k'); c.put(4, 5, 'o'); c.put(5, 4, 'o')     # 가운데 구멍
        c.rect(1, 6, 4, 2, 'Y'); c.put(1, 8, 'O'); c.put(4, 8, 'O'); c.put(2, 5, 'y')  # 노란 광차
        if k == 1: c.put(7, 2, 'X'); c.put(6, 1, 'X'); c.put(8, 3, 'L')
        if k == 2: c.put(2, 2, 'X')
        fr.append(c)
    save('prop_cd', fr, fps=6, loop=True)



def prop_teacher_door():
    """검수 v4: 담임 선생님 = 앞문(교실 미닫이문, 반쯤 열림) 틈의 역광 실루엣. 28×56(prop_cls_door 와 같은 자리에 겹쳐 놓음).
    0 서 있음 / 1 말함(고개 살짝 끄덕 + 손 하나 문틀에). 복도는 따뜻한 빛(베이어 2단), 실루엣 가장자리 1칸 빛 테두리."""
    W, H = 28, 56; fr = []
    BODY, RIM, HL0, HL1 = '#2A2238', '#F2D9B2', '#E3C29A', '#C9A07E'
    for k in range(2):
        c = Canvas(W, H)
        c.rect(0, 0, W, H, 'd'); c.rect(2, 2, W - 4, H - 2, 'o')
        for y in range(2, H):                                  # 복도 빛(위가 밝음)
            for x in range(2, 16):
                c.put(x, y, HL0 if ((x * 3 + y * 5) % 7) / 7 > y / H * 0.8 else HL1)
        # 실루엣(어른 36 — 머리 y 19~27, 어깨 28, 발 55) x 4~13
        sil = Canvas(W, H); dy = 1 if k else 0
        for y in range(19 + dy, 28 + dy):
            for x in range(6, 12):
                if not ((y == 19 + dy or y == 27 + dy) and x in (6, 11)): sil.put(x, y, BODY)
        sil.put(12, 23 + dy, BODY)                             # 코끝(오른쪽 = 교실 쪽을 봄)
        for y in range(28, 47): 
            for x in range(4 if y > 30 else 5, 14 if y > 30 else 13): sil.put(x, y, BODY)
        for y in range(47, 56):
            for x in (5, 6, 7, 10, 11, 12): sil.put(x, y, BODY)
        if k: sil.line(13, 31, 15, 24, BODY, 2)                # 손 하나를 문틀(문짝 끝)에
        for (x, y) in list(sil.px):                            # 역광 테두리: 빛 쪽(바깥)에 닿은 칸
            if any((x + a, y + b) not in sil.px for a, b in ((-1, 0), (0, -1))): sil.px[(x, y)] = RIM
        c.over(sil)
        x0 = 2 + 12; w = W - 4                                   # 문짝(반쯤 밀림)
        for x in range(x0, W - 2):
            for y in range(2, H): c.put(x, y, 'A' if not (x0 + 3 <= x < x0 + w - 3 and 6 <= y < 24) else 'V')
        c.vline(x0 + 3, 6, 23, 'a'); c.hline(x0, W - 3, 24, 'a'); c.hline(x0, W - 3, 2, 'a'); c.rect(x0 + 4, 32, 2, 4, 'O'); c.vline(x0, 2, H - 1, 'a')
        c.vline(0, 0, H - 1, 'O'); c.vline(W - 1, 0, H - 1, 'O'); c.hline(0, W - 1, 0, 'O')
        fr.append(c)
    save('prop_teacher_door', fr, fps=3, loop=True)

def prop_cls_door():
    """교실 미닫이문(5칸, 열림 = 문짝이 옆으로 밀림). 28×56"""
    W, H = 28, 56; fr = []
    for k, off in enumerate([0, 6, 12, 18, 24]):
        c = Canvas(W, H)
        c.rect(0, 0, W, H, 'd'); c.rect(2, 2, W - 4, H - 2, 'o')               # 문틀 + 복도 어둠
        c.rect(3, 3, W - 6, 10, 'e')
        x0 = 2 + off; w = W - 4
        for x in range(x0, min(W - 2, x0 + w)):
            for y in range(2, H):
                c.put(x, y, 'A' if not (x0 + 3 <= x < x0 + w - 3 and 6 <= y < 24) else 'V')
        if x0 + 3 < W - 2: c.vline(x0 + 3, 6, 23, 'a')
        c.hline(x0, min(W - 3, x0 + w - 1), 24, 'a'); c.hline(x0, min(W - 3, x0 + w - 1), 2, 'a')
        if x0 + 4 < W - 2: c.rect(x0 + 4, 32, 2, 4, 'O')                          # 손잡이 홈
        c.vline(0, 0, H - 1, 'O'); c.vline(W - 1, 0, H - 1, 'O'); c.hline(0, W - 1, 0, 'O')
        fr.append(c)
    save('prop_cls_door', fr, fps=10, loop=False)


def prop_map():
    """'우리 동네 큰 지도' 전지(책상 위, 위에서 비스듬히): 0 반쯤 빈 / 1 빈칸 강조. 30×6"""
    fr = []
    for k in range(2):
        c = Canvas(30, 7)   # 검수 v4: 종이 윗면 빛 / 앞 단면 그늘 / 말린 오른쪽 귀 / 책상에 닿는 그림자 1줄
        c.rect(0, 1, 30, 4, 'W'); c.hline(0, 29, 5, 'J'); c.hline(0, 29, 1, 'X'); c.put(29, 1, '.'); c.put(28, 1, 'C'); c.put(29, 2, 'C'); c.put(29, 3, 'c')
        c.hline(1, 29, 6, '#8E6A54')
        for x in range(1, 14, 3): c.put(x, 2, 'M'); c.put(x + 1, 3, 'u')       # 그린 칸(길·나무)
        c.rect(3, 2, 2, 1, 'Z'); c.rect(9, 3, 3, 1, 'y')
        for x in range(16, 29, 2): c.put(x, 2 + (x // 2) % 2, 'c' if k == 0 else '5')  # 빈칸(점선)
        fr.append(c)
    save('prop_map', fr, fps=2, loop=False)


def prop_notebook():
    """노란 수첩 '그랬더라면'(책상 위): 0 펼침 / 1 글씨 / 2 지움 / 3 지우개 가루. 10×5"""
    fr = []
    for k in range(4):
        c = Canvas(10, 6)   # 검수 v4: 가운데 접힘 그늘 2칸 · 쪽 단면(흰 줄) · 책상 그림자
        c.rect(0, 1, 10, 3, 'Y'); c.hline(0, 9, 4, 'y'); c.vline(5, 1, 3, 'y'); c.vline(4, 2, 3, 'L')
        c.rect(1, 1, 3, 1, 'W'); c.rect(6, 1, 3, 1, 'W'); c.put(9, 2, 'y'); c.put(9, 3, 'y'); c.hline(1, 8, 4, 'W'); c.put(0, 4, 'y'); c.put(9, 4, 'y')
        c.hline(1, 9, 5, '#8E6A54')
        if k == 1: c.hline(6, 8, 2, 'O'); c.hline(1, 3, 2, 'O')
        if k == 2: c.hline(6, 8, 2, 'c'); c.hline(1, 3, 2, 'O')
        if k == 3: c.hline(1, 3, 2, 'O'); c.put(6, 2, 'c'); c.put(7, 0, 'C'); c.put(8, 0, 'C'); c.put(9, 1, 'C')
        fr.append(c)
    save('prop_notebook', fr, fps=2, loop=False)


def prop_pencilcase():
    fr = []
    for k in range(2):
        c = Canvas(10, 5)
        c.rect(0, 1, 10, 4, '6'); c.hline(0, 9, 1, '5'); c.put(8, 2, 'Y')
        c.hline(1, 8, 2, '4'); c.hline(1, 7, 3, 'k'); c.put(8, 3, 'c'); c.hline(0, 9, 4, '#7E4A5E'); c.vline(9, 2, 4, '#7E4A5E')   # 검수 v4: 윗면 빛·지퍼 줄·아래/옆 그늘
        if k == 0: c.put(2, 0, 'Y'); c.put(3, 0, 'Y'); c.put(4, 0, 'O')        # 열림: 연필이 삐죽
        c.outline('O'); fr.append(c)
    save('prop_pencilcase', fr, fps=2, loop=False)


def prop_steam():
    """국그릇 김(4칸 고리). 8×14"""
    fr = []
    for k in range(4):
        c = Canvas(8, 14)
        for i in range(10):
            y = 13 - i - (k % 2); x = 3 + round(1.5 * __import__('math').sin((i + k * 2) * 0.7))
            if (i + k) % 4 != 3: c.put(x, y, 'W' if i < 5 else 'C')
            if i % 3 == 0 and i < 7: c.put(x + 1, y, 'C')
        fr.append(c)
    save('prop_steam', fr, fps=4, loop=True)


def prop_clock_night():
    """밤 방 동그란 벽시계(초침 4칸). 12×12"""
    fr = []
    hands = [(0, -4), (3, -3), (4, 0), (3, 3)]
    for k in range(4):
        c = Canvas(12, 12)
        for y in range(12):
            for x in range(12):
                d = ((x - 5.5) ** 2 + (y - 5.5) ** 2) ** 0.5
                if d <= 5.6: c.put(x, y, 'x' if d > 4.5 else 'C')
        c.line(6, 6, 6, 3, 'O'); c.line(6, 6, 8, 6, 'O')
        dx, dy = hands[k]; c.put(6 + dx, 6 + dy, 'Z')
        c.outline('O'); fr.append(c)
    save('prop_clock_night', fr, fps=2, loop=True)


def prop_room_door():
    """방문: 0 닫힘(문틈 아래 복도 불빛 줄) / 1 닫힘·불 꺼짐 / 2 활짝(복도 불빛). 28×56"""
    fr = []
    for k in range(3):
        c = Canvas(28, 56)
        if k == 2:
            c.rect(0, 0, 28, 56, 'l'); c.rect(2, 2, 24, 54, 'L'); c.rect(4, 4, 20, 52, 'W')        # 열린 문 사이 복도 불빛
            c.rect(2, 2, 4, 54, 'e'); c.rect(3, 6, 2, 18, 'x')                                     # 안으로 젖혀진 문짝
        else:
            c.rect(0, 0, 28, 56, 'l'); c.rect(2, 2, 24, 53, 'e'); c.rect(5, 6, 18, 18, 'x'); c.rect(5, 30, 18, 20, 'x')
            c.rect(6, 7, 16, 16, 'e'); c.rect(6, 31, 16, 18, 'e'); c.rect(21, 27, 2, 3, 'C')
            c.hline(2, 25, 55, 'L' if k == 0 else 'l')
        c.vline(0, 0, 55, 'O'); c.vline(27, 0, 55, 'O'); c.hline(0, 27, 0, 'O')
        fr.append(c)
    save('prop_room_door', fr, fps=2, loop=False)


def prop_cd_case():
    """CD 상자(책상 위, 비스듬): 0 닫힘 / 1 열림 + CD / 2 빈 상자. 12×8"""
    fr = []
    for k in range(3):
        c = Canvas(12, 8)
        c.rect(0, 3, 12, 5, 'c'); c.hline(0, 11, 3, 'C')
        if k == 0: c.rect(1, 4, 10, 3, 'k'); c.rect(2, 4, 4, 2, 'Y')
        else:
            c.rect(0, 0, 12, 3, 'c'); c.hline(0, 11, 0, 'C')                      # 열린 뚜껑
            if k == 1: c.rect(3, 4, 6, 3, 'C'); c.put(5, 5, 'k'); c.put(4, 4, 'X')
        c.outline('O'); fr.append(c)
    save('prop_cd_case', fr, fps=2, loop=False)


def prop_pc_tower():
    """컴퓨터 본체(검수: 축척 20칸으로 줄임 — 같은 칸 18×26 바닥에 맞춤): 0 꺼짐 / 1 트레이 열림 / 2 CD 들어감 / 3 전원 켜짐"""
    fr = []
    for k in range(4):
        c = Canvas(18, 26); o = 6
        c.rect(1, o, 11, 20, 'C'); c.rect(2, o + 1, 9, 18, 'c'); c.hline(2, 10, o + 1, 'W')
        c.rect(3, o + 3, 7, 2, 'k'); c.hline(4, 8, o + 4, 'o')                    # CD 칸
        if k == 1: c.rect(10, o + 3, 5, 2, 'k'); c.hline(10, 14, o + 3, 'c')      # 트레이
        if k == 2: c.rect(10, o + 3, 5, 2, 'k'); c.rect(11, o + 2, 3, 2, 'C')
        for y in range(o + 8, o + 16, 2): c.hline(4, 8, y, 'k')
        c.put(9, o + 17, 'M' if k == 3 else 'o'); c.put(3, o + 17, 'k')
        c.outline('O'); fr.append(c)
    save('prop_pc_tower', fr, fps=2, loop=False)


def prop_monitor():
    """두꺼운 옛 모니터: 0 꺼짐 / 1 깜빡 / 2·3 푸른 빛 고리. 30×26"""
    fr = []
    for k in range(4):
        c = Canvas(30, 26)
        c.rect(0, 0, 30, 21, 'C'); c.rect(1, 1, 28, 19, 'c')
        scr = {0: 'l', 1: 'C', 2: 'w', 3: 'w'}[k]
        c.rect(3, 3, 24, 15, scr)
        if k >= 2:
            for y in range(3, 18, 2): c.hline(3, 26, y, 'V' if (y // 2 + k) % 3 == 0 else 'w')
            c.rect(12, 8, 6, 4, 'Y'); c.put(12, 12, 'O'); c.put(17, 12, 'O')       # 화면 가운데 노란 5호차 아이콘
        if k == 0: c.put(5, 5, 'e'); c.put(6, 4, 'e')
        c.rect(11, 21, 8, 2, 'c'); c.rect(7, 23, 16, 3, 'C')
        c.outline('O'); fr.append(c)
    save('prop_monitor', fr, fps=4, loop=True)


def prop_sign():
    """처마에 매단 작은 간판(벽시계 그림) — 삐걱 3칸. 14×16"""
    fr = []
    for k, a in enumerate([0, 1, 0, -1]):
        c = Canvas(14, 16)
        c.hline(1, 12, 0, 'd')
        c.line(3, 1, 3 + a, 4, 'k'); c.line(10, 1, 10 + a, 4, 'k')
        x0 = 1 + a
        c.rect(x0, 4, 12, 10, 'a'); c.rect(x0 + 1, 5, 10, 8, 'A'); c.hline(x0 + 1, x0 + 10, 5, 'Y')
        c.rect(x0 + 4, 7, 4, 4, 'L'); c.put(x0 + 5, 8, 'O'); c.put(x0 + 6, 9, 'O'); c.put(x0 + 5, 9, 'O')  # 시계
        c.outline('O')
        fr.append(c)
    save('prop_sign', fr, fps=4, loop=True)


def prop_puff():  # 발밑·문틈에서 이는 먼지구름 4칸 16×10
    fr = []
    for k in range(4):
        c = Canvas(16, 10)
        for i, (bx, by, r) in enumerate([(4, 6, 2), (8, 5, 3), (12, 6, 2)]):
            rr = r + (1 if k == 1 else 0) - (1 if k >= 3 else 0)
            for dx in range(-rr, rr + 1):
                for dy in range(-rr, rr + 1):
                    if dx * dx + dy * dy <= rr * rr and (k < 2 or (dx + dy + k) % 2 == 0): c.put(bx + dx + (k if i == 2 else -k if i == 0 else 0), by + dy - k, 'C' if dy < 0 else 'c')
        fr.append(c)
    save('prop_puff', fr, fps=10, loop=False)


def prop_cat():
    """담 위 고양이(왼쪽을 봄): 0~3 꼬리 살랑 / 4 귀 쫑긋 / 5 뛰어오름. 16×13"""
    body = ["...k.k......",
            "...kkk......",
            "..kYkk......",
            ".kkkkk......",
            "...kkkc.....",
            "..kkkkcc....",
            "..kkkkkcc...",
            "..kkkkkkc...",
            "..kkckkkc...",
            "..kk.kk.....", ]
    tails = [[(9, 8), (10, 7), (11, 6), (11, 5)], [(9, 8), (10, 8), (11, 7), (12, 6)],
             [(9, 8), (10, 8), (11, 8), (12, 7)], [(9, 8), (10, 7), (10, 6), (11, 5)]]
    fr = []
    for k in range(6):
        c = Canvas(16, 13)
        rows = body
        dy = 2
        if k == 5:  # 뛰어오름: 길게 뻗음
            rows = ["............", "..k.k.......", ".kkkk.......", "kYkkkkkkkcc.", ".kkkkkkkkc..", "..kk...kk...", ".k.......k.."]
            dy = 3
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch != '.': c.put(1 + i, dy + j, ch)
        if k < 5:
            for (x, y) in tails[k % 4]: c.put(1 + x, dy + y, 'c' if y < 7 else 'k')
        if k == 4: c.put(4, dy - 1, 'k'); c.put(6, dy - 1, 'k'); c.put(3, dy + 2, 'L')
        c.outline('O')
        fr.append(c)
    save('prop_cat', fr, fps=4, loop=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    emote_bubbles(); emote_tangle(); emote_question(); emote_exclaim(); emote_dots(); emote_sparkle()
    emote_cloud(); emote_heartbreak(); emote_sweat(); emote_sigh(); emote_cough(); emote_music()
    prop_door(); prop_bell(); prop_pendulum(); prop_leaf(); prop_cd(); prop_sign(); prop_puff(); prop_cat()
    prop_cls_door(); prop_teacher_door(); prop_map(); prop_notebook(); prop_pencilcase(); prop_steam(); prop_clock_night(); prop_room_door(); prop_cd_case(); prop_pc_tower(); prop_monitor()
    json.dump(META, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    print('fx', len(META))


if __name__ == '__main__':
    main()
