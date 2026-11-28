#!/usr/bin/env python3
"""char_v1 뒷모습(어깨 너머 구도) 공용 그림 — cut.1 컴퓨터 앞 주인공(어린이 prop_heroback · 어른 prop_heroback_a)이 함께 쓴다.
뒤통수: 정수리 가마에서 퍼지는 머리결 덩어리(바탕 H · 덩어리 사이 K · 윤기 h/Q) + 뒷머리 끝 들쭉날쭉 + 목덜미 그늘 + 귀(안쪽 s/q).
어깨: 둥근 어깨선(타원) + 아래·바깥 그늘 + 솔기. 목도리: 감은 띠 주름 + 오른쪽 뒤 매듭과 늘어진 두 끝.
림라이트: 앞(모니터) 쪽 빛이 머리·어깨 윗선을 따라 1칸 푸르게(V/w) — 장면이 모니터 빛을 켤 때 실루엣이 산다."""
import math


def back_head(c, cx, cy, rx, ry, short=False):
    """뒤통수(타원 rx×ry, 가운데 cx,cy). short=True 면 어른의 짧게 친 뒷머리(목덜미 선이 가지런함)."""
    wx, wy = cx + 2, cy - ry + 4           # 가마(정수리 소용돌이)
    inside = lambda px, py, m=0.0: ((px - cx) / rx) ** 2 + ((py - cy) / (ry + 0.5)) ** 2 <= 1 + m
    for y in range(-ry - 1, ry + 1):        # 바탕: H, 아래 둘레 K
        for x in range(-rx, rx + 1):
            if inside(cx + x, cy + y):
                e = (x / rx) ** 2 + (y / (ry + 0.5)) ** 2
                c.put(cx + x, cy + y, 'K' if (e > 0.82 and y > 0) else 'H')
    # 머리결 덩어리: 가마에서 아래로 흘러내리는 물방울꼴(왼쪽 가장자리 K · 가운데 결 h), 뒤에서 앞 순서로 겹쳐 그림
    angs = [205, 160, 232, 128, 258, 100, 282, 74, 306, 52, 334, 28, 0]   # 도(0 = 오른쪽, 90 = 아래)
    for k_, deg in enumerate(angs):
        th = math.radians(deg); dx, dy_ = math.cos(th), math.sin(th)
        # 가마에서 둘레까지 거리
        L = 0
        while inside(wx + dx * (L + 1), wy + dy_ * (L + 1)): L += 1
        down = dy_ > 0.2
        Lt = L + (2 if down else 0)                       # 아래로 흐르는 덩어리는 끝이 둘레 밖으로 살짝(들쭉날쭉한 뒷머리)
        wmax = 2.6 if k_ % 2 else 3.4
        for i in range(int(Lt * 3) + 1):
            t = i / 3.0; tt = t / max(1, L)
            w = wmax * math.sin(math.pi * min(0.95, tt * 0.8 + 0.1)) * (1.0 if tt < 1 else max(0.0, 1 - (tt - 1) * 4))
            if w < 0.4: continue
            for j in range(-int(w * 3), int(w * 3) + 1):
                u = j / 3.0
                px, py = round(wx + dx * t - dy_ * u), round(wy + dy_ * t + dx * u)
                if not inside(px, py, 0.25 if down else 0.0): continue
                v = (py - cy) / ry
                col = 'H'
                if u < -w + 0.9: col = 'K'                                # 덩어리 사이 그늘(1칸)
                elif abs(u - 0.3) < 0.6 and 0.2 < tt < 0.65: col = 'h'     # 결 빛
                if col != 'K' and -0.8 < v < -0.35: col = 'Q' if abs(u) < 0.7 else 'h'   # 위 1/3 윤기 띠
                if col == 'H' and v > 0.55: col = 'K' if abs(u) > w - 1.2 else 'H'
                c.put(px, py, col)
    # 외톨이 점 정리(도트 청소): 네 이웃이 모두 같은 색인데 혼자 다른 머리 칸은 이웃 색으로
    hair = set('HhKQ')
    for _ in range(2):
        fix = {}
        for (x, y), ch in c.px.items():
            if ch not in hair: continue
            nb = [c.px.get(q) for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))]
            if all(n in hair for n in nb):
                cnt = {n: nb.count(n) for n in nb}; best = max(cnt, key=cnt.get)
                if ch not in nb and cnt[best] >= 3: fix[(x, y)] = best
        c.px.update(fix)
    c.put(wx, wy, 'K'); c.put(wx + 1, wy, 'h'); c.put(wx - 1, wy + 1, 'h')   # 가마
    # 뻗친 머리 한 가닥(정수리)
    c.put(cx + 1, cy - ry - 2, 'H'); c.put(cx + 2, cy - ry - 3, 'H'); c.put(cx + 3, cy - ry - 3, 'K')
    # 뒷머리 끝(목덜미 쪽)
    by = cy + ry
    if short:
        c.hline(cx - rx + 3, cx + rx - 3, by, 'K')
        for x in range(cx - rx + 4, cx + rx - 3, 2): c.put(x, by + 1, 'K')
    # 귀(양쪽): 바깥 S, 안쪽 굴곡 s, 뿌리 그늘 q
    for sgn in (-1, 1):
        ex = cx + sgn * (rx + 1)
        for j in range(6):
            c.put(ex, cy - 1 + j, 'S' if 0 < j < 5 else 's')
            c.put(ex - sgn, cy - 1 + j, 's' if j in (1, 2, 3) else 'q')
        c.put(ex + sgn, cy, 'S'); c.put(ex + sgn, cy + 1, 'S'); c.put(ex + sgn, cy + 2, 's')
        c.put(ex, cy + 1, 'q')


def neck(c, cx, top, bot, w=5):
    """목덜미(가운데 오목한 그늘 + 머리 그림자)."""
    for y in range(top, bot):
        c.hline(cx - w, cx + w - 1, y, 'S')
        c.put(cx - w, y, 's'); c.put(cx + w - 1, y, 's'); c.put(cx, y, 's')
    c.hline(cx - w, cx + w - 1, top, 'q')


def shoulders(c, cx, top, bottom, half, base='G', mid='g', dark='j', knit=False):
    """둥근 어깨(top 에서 시작, half = 어깨 반폭). 아래·바깥 그늘, 등 솔기(또는 니트 골)."""
    for y in range(top, bottom):
        t = (y - top)
        w = min(half, round(half * math.sqrt(min(1.0, (t + 3) / 17.0)) + t * 0.1))
        c.hline(cx - w, cx + w - 1, y, base)
        c.put(cx - w, y, dark); c.put(cx + w - 1, y, dark)
        if w > 4: c.put(cx - w + 1, y, mid); c.put(cx + w - 2, y, mid)
        if t > 6:
            for x in range(cx - w + 2, cx - w + 2 + min(4, t // 3)): c.put(x, y, mid)   # 아래로 갈수록 바깥 그늘 넓게
            for x in range(cx + w - 2 - min(4, t // 3), cx + w - 2): c.put(x, y, mid)
    if knit:
        for x in range(cx - half + 5, cx + half - 5, 4):   # 니트 세로 골(끊긴 점선, 어깨 아래부터)
            for y in range(top + 8 + abs(x - cx) // 4, bottom):
                if y % 4 == 0 and c.get(x, y) == base and c.get(x + 1, y + 1) == base: c.put(x, y, mid); c.put(x + 1, y + 1, mid)   # V 코(뜨개 땀)
    else:
        c.vline(cx, top + 10, bottom - 1, mid)                                  # 등 솔기


def scarf_back(c, cx, y0, half=11, dy=0):
    """목도리(뒤): 감은 띠 두 겹 + 사선 주름 + 오른쪽 뒤 매듭 + 늘어진 두 끝(접힌 그늘 n)."""
    for r in range(6):
        y = y0 + r + dy; w = half - (1 if r in (0, 5) else 0)
        c.hline(cx - w, cx + w - 1, y, 'M' if r < 3 else 'm')
    c.hline(cx - half + 1, cx + half - 2, y0 + dy, 'M')
    for x in range(cx - half + 2, cx + half - 2, 4):        # 감긴 사선 주름
        c.put(x, y0 + 2 + dy, 'm'); c.put(x + 1, y0 + 3 + dy, 'm'); c.put(x + 2, y0 + 4 + dy, 'n')
    c.hline(cx - half + 1, cx + half - 2, y0 + 5 + dy, 'n')
    kx = cx + 3                                              # 매듭
    c.rect(kx, y0 + 2 + dy, 5, 4, 'M'); c.put(kx + 1, y0 + 2 + dy, 'W' if False else 'M'); c.vline(kx, y0 + 2 + dy, y0 + 5 + dy, 'm'); c.vline(kx + 4, y0 + 3 + dy, y0 + 5 + dy, 'm')
    c.put(kx + 2, y0 + 3 + dy, 'm')
    # 늘어진 끝 둘(긴 것·짧은 것), 끝에 술
    for j in range(10):
        c.hline(kx, kx + 3, y0 + 6 + dy + j, 'M' if j < 7 else 'm'); c.put(kx, y0 + 6 + dy + j, 'm'); c.put(kx + 3, y0 + 6 + dy + j, 'n')
    for x in range(kx, kx + 4): c.put(x, y0 + 16 + dy, 'n' if x % 2 else 'm')
    for j in range(7):
        c.hline(kx + 4, kx + 6, y0 + 6 + dy + j, 'm'); c.put(kx + 6, y0 + 6 + dy + j, 'n')
    c.put(kx + 4, y0 + 13 + dy, 'n'); c.put(kx + 6, y0 + 13 + dy, 'n')


def rim(c, cols_hair=(), cols_cloth=('G', 'g', 'j', 'M', 'm')):
    """앞(모니터) 빛 림라이트: 윗선 1칸 — 머리는 w(진한 푸른 빛), 옷은 V. 외곽선 그리기 전에 부른다."""
    add = {}
    for (x, y), ch in c.px.items():
        if (x, y - 1) in c.px: continue
        if ch in cols_hair: add[(x, y)] = 'w'
        elif ch in cols_cloth: add[(x, y)] = 'V'
    c.px.update(add)


def sleeve(c, x0, y0, x1, y1, cols=('G', 'G', 'g', 'j')):
    """굵은 소매(어깨→손목): 같은 선을 한 칸씩 아래·오른쪽으로 겹쳐 4칸 두께, 위는 밝게 아래는 그늘."""
    for k, (ox, oy) in enumerate(((0, 0), (1, 0), (1, 1), (2, 1))):
        c.line(x0 + ox, y0 + oy, x1 + ox, y1 + oy, cols[k])
    for k, (ox, oy) in enumerate(((0, 1), (1, 2))):
        c.line(x0 + ox, y0 + oy, x1 + ox, y1 + oy, cols[k + 1])


def sleeve_taper(c, x0, y0, x1, y1, w0, w1, cols=('G', 'g', 'j'), cuff=('g', 'j'), cuff_len=2):
    """char_v2 굵기가 줄어드는 소매(어깨 w0 → 손목 w1): 팔 방향에 수직으로 칸을 채워 두께가 일정하게 읽힘.
    위(빛 쪽) G · 가운데 g · 아래 j 3단 + 손목 골지 커프스(cuff_len 칸, 번갈아 g/j)."""
    import math
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    if ny < 0: nx, ny = -nx, -ny          # 법선이 아래쪽을 향하게(아래 = 그늘)
    steps = int(L * 2) + 1
    for i in range(steps + 1):
        t = i / steps; w = w0 + (w1 - w0) * t; cx, cy = x0 + dx * t, y0 + dy * t
        inc = (L - t * L) <= cuff_len
        s = -w / 2
        while s <= w / 2:
            f = (s + w / 2) / w
            if inc: col = cuff[int(round(s * 2)) % 2]
            else: col = cols[0] if f < 0.45 else (cols[1] if f < 0.78 else cols[2])
            c.put(round(cx + nx * s), round(cy + ny * s), col)
            s += 0.5


def hand_reach(c, x, y, big=False):
    """char_v2 앞으로(오른쪽 위) 뻗어 미는 손: 손가락 덩어리 + 갈라진 엄지(q 홈) — (x, y) = 손목 끝 바로 앞 칸."""
    rows = ([".SSS.",
             "SSSSS",
             "SSSSs",
             "sqSs.",
             "Ss...",
             ".s..."] if big else
            [".SS.",
             "SSSS",
             "SSSs",
             "qSs.",
             "s..."])
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch != '.': c.put(x + i, y - len(rows) + 2 + j, ch)
