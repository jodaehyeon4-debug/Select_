#!/usr/bin/env python3
"""가게 장면 배경 도트 — 노을 골목(겹 4장) + 가게 안(겹 3장). 발 줄 y=150, 높이 192.
모든 색은 아래 표 안에서만(겹마다 16~24색), 그라데이션은 4×4 베이어 디더(안티에일리어싱 없음).
출력: assets_src/dir/bg_*.png (+ _x4 미리보기), bgs.json(겹 이름 → 시차·자리)"""
import os, sys, json, random
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets_src', 'dir')
H = 192; FLOOR = 150
BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
def bay(x, y): return BAY[(y & 3) * 4 + (x & 3)] / 16 + 1 / 32

# 노을 골목 색
SKY = ['#33284F', '#4A3466', '#6E4275', '#9A5277', '#C9666C', '#E6845E', '#F2A863', '#F8CB7E', '#FBE3A6']
FAR = {'a': '#4E3A66', 'b': '#3E2E58', 'c': '#2F2447', 'w': '#F7C77E', 'v': '#C98A6A', 'r': '#6A4A78'}
EX = {  # 골목·가게 바깥
    'out': '#1E1A2E', 'cw0': '#5E4058', 'cw1': '#7E5868', 'cw2': '#A07478', 'cw3': '#C79486', 'cw4': '#E8B48E',
    'br0': '#6E3A44', 'br1': '#8E4A4C', 'br2': '#B0645A',
    'gr0': '#4A3450', 'gr1': '#634560', 'gr2': '#7E5A6E', 'gr3': '#A87880', 'gr4': '#D6A088',
    'wd0': '#4A2C2A', 'wd1': '#6E4234', 'wd2': '#93593E', 'wd3': '#B87A50', 'sg0': '#B08A62', 'sg1': '#D2AE7E', 'sg2': '#8A6A4E',
    'gl0': '#2A2240', 'gl1': '#3E3058', 'in0': '#8A5A3E', 'in1': '#D9944E', 'in2': '#F7C77E', 'in3': '#FBE3A6',
    'aw0': '#6E9A8C', 'aw1': '#A9C7B0', 'aw2': '#E8DCC0', 'aw3': '#4E6E66',
    'gate': '#4E6A8A', 'gate2': '#6A88A8', 'gate0': '#34486A', 'pl0': '#2F4A3C', 'pl1': '#4E6E52', 'pl2': '#7FA67A',
    'met': '#8E8AA0', 'met0': '#5A5670', 'red': '#B84A4A', 'cream': '#FFF6E5', 'gold': '#E8B85A',
}


def _mix(a, b, k):
    p = [int(a[i:i + 2], 16) for i in (1, 3, 5)]; q = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02X%02X%02X' % tuple(round(x + (y - x) * k) for x, y in zip(p, q))


def grad(cv, x0, y0, w, h, cols, stops=None):
    """세로 그라데이션. cols 위→아래. 점무늬(베이어) 대신 색 사이를 네 단으로 나눈 고른 띠(2026-12-26)"""
    n = len(cols) - 1
    for y in range(y0, y0 + h):
        k = (y - y0) / max(1, h - 1) * n
        i = min(n - 1, int(k)); f = min(4, int((k - i) * 4 + 0.5)) / 4
        cv.hline(x0, x0 + w - 1, y, _mix(cols[i], cols[i + 1], f))


def wood_floor(cv, x0, w, cols, seed=1, top=None):
    """나무 마루: 아래로 갈수록 넓어지는 긴 가로 판자. 판자마다 색이 조금씩 다르고 이음매·나뭇결은 옅게(벽돌처럼 보이지 않게). cols = [어둠, 중간, 밝음, 하이라이트]"""
    rnd = random.Random(seed); y = (top or FLOOR) + 1; hgt = 4; row = 0
    gap = _mix(cols[0], cols[1], 0.35); cv.hline(x0, x0 + w - 1, (top or FLOOR), cols[3])
    while y < H:
        sx = x0 - rnd.randint(0, 70)
        while sx < x0 + w:
            ln = rnd.randint(80, 150); a, b = max(x0, sx), min(x0 + w, sx + ln); base = _mix(cols[1], cols[2], rnd.choice([0.2, 0.4, 0.6, 0.8]))
            if b > a:
                cv.rect(a, y, b - a, hgt, base); cv.hline(a, b - 1, y, _mix(base, cols[3], 0.4)); cv.vline(b - 1, y, y + hgt - 1, gap)
                for _ in range((b - a) // 34):  # 길고 옅은 나뭇결
                    gx = rnd.randint(a, b - 1); gy = y + rnd.randint(1, max(1, hgt - 2)); cv.hline(gx, min(b - 2, gx + rnd.randint(8, 22)), gy, _mix(base, cols[0], 0.22))
            sx += ln
        cv.hline(x0, x0 + w - 1, y + hgt - 1, gap)
        y += hgt; hgt += 1 + row % 2; row += 1


def ring(cv, cx, cy, r, col, fill=None):
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            d = x * x + y * y
            if fill and d <= r * r - r: cv.put(cx + x, cy + y, fill)
            if r * r - 2 * r <= d <= r * r + r * 0.6 and d >= (r - 1) * (r - 1) - 1: cv.put(cx + x, cy + y, col)


def disc(cv, cx, cy, r, col):
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if x * x + y * y <= r * r + r * 0.4: cv.put(cx + x, cy + y, col)


# ───────── 「오래뜰」 간판 글자(손으로 찍은 붓글씨 도트, 2칸 획) ─────────
LETTERS = {  # v2(검수): 1칸 획 + 획 사이 1칸 틈 — 그림자와 엉키지 않게
    '오': ["............",
           "...######...",
           "..#......#..",
           "..#......#..",
           "...######...",
           ".....##.....",
           ".....##.....",
           "............",
           "############",
           "............"],
    '래': ["#####..#..#.",
           "....#..#..#.",
           "....#..#..#.",
           "#####..####.",
           "#......#..#.",
           "#......#..#.",
           "#####..#..#.",
           ".......#..#.",
           ".......#..#.",
           "............"],
    '뜰': ["#####.#####.",
           "#.....#.....",
           "#####.#####.",
           "............",
           "############",
           "............",
           ".#########..",
           ".........#..",
           ".#########..",
           ".#..........",
           ".#########.."],
}


def sign_text(cv, x, y, col, sh, chip):
    cx = x
    for ch in '오래뜰':
        g = LETTERS[ch]
        on = {(i, j) for j, r in enumerate(g) for i, c in enumerate(r) if c == '#'}
        for (i, j) in on:  # 그림자: 아래 1칸, 글자 칸과 겹치지 않는 곳만, 판보다 한 단 어두운 색
            if (i, j + 1) not in on: cv.put(cx + i, y + j + 1, sh)
        for (i, j) in on:
            cv.put(cx + i, y + j, chip if (i * 7 + j * 13 + ord(ch)) % 17 == 0 else col)
        cx += 15


# ───────── 바깥: 하늘 ─────────
def ex_sky():
    W = 400; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, SKY)
    cv.rect(0, 150, W, H - 150, SKY[-1])
    # 해(지평 가까이, 먼 지붕 뒤로 반쯤)
    disc(cv, 250, 128, 15, '#FBE3A6'); disc(cv, 250, 128, 12, '#FFF6E5')
    for y in range(110, 146):  # 햇빛 띠(디더로 번짐)
        for x in range(200, 300):
            d = abs(x - 250) / 50 + abs(y - 128) / 22
            if d < 1 and bay(x, y) > d and cv.get(x, y) in (SKY[6], SKY[7]): cv.put(x, y, SKY[8])
    # 구름: 아래가 금빛, 위가 자줏빛인 가는 띠
    random.seed(3)
    for (cx, cy, w) in [(60, 34, 70), (180, 22, 50), (320, 46, 80), (120, 70, 60), (290, 84, 46), (30, 96, 40)]:
        for i in range(w):
            x = cx - w // 2 + i
            th = 3 if abs(i - w / 2) < w / 3 else 2
            if abs(i - w / 2) > w * 0.45: th = 1
            for t in range(th):
                cv.put(x, cy + t, '#9A5277' if t == 0 and cy < 60 else '#C9666C' if t == 0 else '#E6845E')
            cv.put(x, cy + th, '#F8CB7E' if cy > 60 else '#E6845E')
        for i in range(w // 3):
            cv.put(cx - w // 6 + i, cy - 1, '#6E4275' if cy < 60 else '#9A5277')
    # 별 두셋(위쪽, 아주 옅게)
    for (x, y) in [(20, 8), (140, 5), (230, 12), (370, 7), (300, 3)]: cv.put(x, y, '#9A5277')
    return cv


def ex_far():
    W = 560; cv = Canvas(W, H)
    random.seed(11)
    x = 0
    while x < W:
        bw = random.randint(26, 52); top = random.randint(70, 112)
        kind = random.random()
        col = FAR['b'] if random.random() < 0.5 else FAR['a']
        cv.rect(x, top, bw, FLOOR - top + 10, col)
        if kind < 0.35:  # 경사 지붕
            for i in range(bw // 2 + 2):
                cv.hline(x - 1 + i, x + bw - i, top - 1 - i // 2 if i % 2 == 0 else top - 1 - i // 2, col)
        elif kind < 0.6:  # 물탱크·안테나
            tx = x + random.randint(4, bw - 12)
            cv.rect(tx, top - 8, 9, 7, FAR['c']); cv.hline(tx - 1, tx + 9, top - 9, FAR['c']); cv.vline(tx + 2, top - 1, top, FAR['c']); cv.vline(tx + 6, top - 1, top, FAR['c'])
        else:
            ax = x + random.randint(3, bw - 3); cv.vline(ax, top - 12, top, FAR['c']); cv.hline(ax - 3, ax + 3, top - 9, FAR['c']); cv.hline(ax - 2, ax + 2, top - 6, FAR['c'])
        # 불 켜진 창
        for wy in range(top + 6, FLOOR - 4, 9):
            for wx in range(x + 4, x + bw - 5, 8):
                r = random.random()
                if r < 0.18: cv.rect(wx, wy, 3, 4, FAR['w']); cv.put(wx, wy + 3, FAR['v'])
                elif r < 0.3: cv.rect(wx, wy, 3, 4, FAR['r'])
        # 노을 받은 윗변
        cv.hline(x, x + bw - 1, top, FAR['r'])
        x += bw + random.randint(-4, 2)
    # 전깃줄 몇 가닥(늘어진 곡선)
    for (x0, x1, y0, sag) in [(0, 260, 60, 14), (260, 560, 62, 12), (0, 560, 74, 22)]:
        for xx in range(x0, x1):
            t = (xx - x0) / (x1 - x0); y = int(y0 + sag * 4 * t * (1 - t))
            cv.put(xx, y, FAR['c'])
    return cv


def brick(cv, x0, y0, w, h):
    cv.rect(x0, y0, w, h, EX['br1'])
    for y in range(y0, y0 + h):
        row = (y - y0) // 4
        if (y - y0) % 4 == 3: cv.hline(x0, x0 + w - 1, y, EX['br0']); continue
        for x in range(x0, x0 + w):
            off = 0 if row % 2 else 4
            if (x - x0 + off) % 8 == 0: cv.put(x, y, EX['br0'])
            elif (y - y0) % 4 == 0 and (x * 3 + row) % 5 == 0: cv.put(x, y, EX['br2'])


def ex_main():
    W = 640; cv = Canvas(W, H)
    E = EX
    # 땅(보도블록): 노을 반사 띠 + 블록 줄(주인공이 이 선만 밟음)
    grad(cv, 0, FLOOR, W, H - FLOOR, [E['gr3'], E['gr2'], E['gr1'], E['gr0']])
    cv.hline(0, W - 1, FLOOR, E['gr4'])
    for y in (FLOOR + 6, FLOOR + 15, FLOOR + 27):
        cv.hline(0, W - 1, y, E['gr1'] if y < FLOOR + 20 else E['gr0'])
    for x in range(0, W, 16):
        for y, (a, b) in enumerate([(FLOOR + 1, FLOOR + 5), (FLOOR + 7, FLOOR + 14), (FLOOR + 16, FLOOR + 26)]):
            xx = x + (8 if y % 2 else 0) + (y * 2)
            cv.vline(xx, a, b, E['gr1'] if y < 2 else E['gr0'])
    # 골목 담·집들(왼쪽 → 가게)
    # 1) 회색 시멘트 담 + 금
    cv.rect(0, 92, 120, FLOOR - 92, E['cw1']); cv.hline(0, 119, 92, E['cw3']); cv.hline(0, 119, 93, E['cw2'])
    cv.rect(0, 94, 120, 3, E['cw2'])
    for (x, y) in [(18, 110), (19, 111), (19, 112), (20, 113), (21, 113), (70, 120), (71, 121), (71, 122), (72, 123)]: cv.put(x, y, E['cw0'])
    for x in range(0, 120, 30): cv.vline(x, 97, FLOOR - 1, E['cw0'])
    # 담 너머 집 지붕 + 감나무 가지
    cv.rect(10, 60, 90, 32, E['cw0']); cv.rect(14, 66, 14, 12, E['gl1']); cv.rect(16, 68, 4, 4, E['in2']); cv.rect(60, 66, 14, 12, E['gl1'])
    for i in range(50):
        cv.hline(4 + i, 106 - i, 58 - i // 3, E['br0'] if i % 3 else E['br1'])
        if 58 - i // 3 < 46: break
    for (bx, by) in [(100, 70), (108, 62), (114, 66)]:
        cv.line(120, 92, bx, by, E['wd0'])
    for (lx, ly) in [(100, 68), (104, 63), (109, 60), (113, 64), (106, 69)]:
        cv.rect(lx, ly, 3, 2, E['pl1']); cv.put(lx + 1, ly - 1, E['pl0'])
    cv.rect(110, 64, 2, 2, '#E6845E')  # 감 하나
    # 2) 파란 대문 집
    cv.rect(120, 70, 92, FLOOR - 70, E['cw2']); cv.hline(120, 211, 70, E['cw4']); cv.rect(120, 71, 92, 2, E['cw3'])
    cv.rect(140, 96, 40, FLOOR - 96, E['gate0']); cv.rect(142, 98, 36, FLOOR - 98, E['gate'])
    cv.vline(160, 98, FLOOR - 1, E['gate0'])
    for x in range(144, 178, 4): cv.vline(x, 100, 112, E['gate2'])
    cv.hline(142, 177, 98, E['gate2']); cv.put(157, 125, E['gold']); cv.put(163, 125, E['gold'])
    cv.rect(186, 84, 18, 12, E['gl1']); cv.rect(187, 85, 16, 10, E['gl0']); cv.hline(186, 203, 96, E['cw1'])
    cv.rect(188, 87, 5, 4, E['in1'])
    # 벽 밀도(검수): 처마 밑 그늘·배관·계량기
    cv.rect(120, 73, 92, 2, E['cw1'])
    cv.vline(126, 74, FLOOR - 1, E['met0']); cv.vline(127, 74, FLOOR - 1, E['met']); cv.hline(124, 129, 100, E['met0'])
    cv.rect(190, 104, 10, 12, E['met0']); cv.rect(191, 105, 8, 6, E['cream']); cv.put(194, 108, E['red']); cv.vline(195, 116, 122, E['met0'])
    for (x, y) in [(150, 80), (170, 76), (205, 120)]: cv.hline(x, x + 4, y, E['cw3'])
    # 우편함·문패
    cv.rect(128, 108, 8, 6, E['red']); cv.hline(128, 135, 108, E['br2']); cv.rect(145, 88, 12, 5, E['sg1'])
    # 3) 붉은 벽돌 담 + 화분
    brick(cv, 212, 100, 110, FLOOR - 100); cv.hline(212, 321, 100, E['br2']); cv.rect(212, 97, 110, 3, E['cw2']); cv.hline(212, 321, 97, E['cw4'])
    for px in (226, 250, 300):
        cv.rect(px, FLOOR - 9, 10, 9, E['br0']); cv.rect(px + 1, FLOOR - 9, 8, 2, E['br2'])
        for i in range(6): cv.put(px + 1 + i * 1.5, FLOOR - 11 - (i % 3), E['pl1']); cv.put(px + 2 + i, FLOOR - 13 + (i % 2), E['pl2'])
    # 4) 전봇대 + 볼록거울
    cv.rect(332, 0, 5, FLOOR, E['met0']); cv.vline(333, 0, FLOOR - 1, E['met']); cv.rect(326, 40, 17, 2, E['met0'])
    cv.rect(329, 70, 11, 3, E['sg1']); cv.hline(329, 339, 70, E['cream'])  # 전단 띠
    ring(cv, 350, 90, 6, '#E6845E', fill='#9A5277'); cv.put(348, 88, E['cream']); cv.vline(343, 90, 92, E['met0'])
    # 5) 가게 건물(오래뜰) x 380~580
    B0, B1 = 380, 580
    cv.rect(B0, 26, B1 - B0, FLOOR - 26, E['cw1'])
    cv.rect(B0, 26, B1 - B0, 2, E['cw3']); cv.hline(B0, B1 - 1, 26, E['cw4'])
    cv.rect(B0 - 3, 22, B1 - B0 + 6, 4, E['cw0']); cv.hline(B0 - 3, B1 + 2, 22, E['cw2'])  # 옥상 난간
    for x in range(B0 + 4, B1 - 4, 7): cv.vline(x, 12, 21, E['met0'])
    cv.hline(B0 + 4, B1 - 5, 12, E['met0']); cv.hline(B0 + 4, B1 - 5, 16, E['met0'])
    for (px, ph) in [(B0 + 20, 6), (B0 + 150, 8)]:  # 옥상 화분(고추·상추)
        cv.rect(px, 22 - 4, 10, 4, E['br0'])
        for i in range(9): cv.put(px + i, 22 - 5 - (i * 5) % ph // 2, E['pl1']); cv.put(px + i, 22 - 6 - (i * 3) % 3, E['pl2'] if i % 3 else E['red'])
    for y in range(30, 88, 6): cv.hline(B0 + 2, B1 - 3, y, E['cw0'] if (y // 6) % 2 else E['cw1'])
    # 2층 창 + 화분 + 에어컨 실외기
    cv.rect(400, 29, 30, 16, E['out']); cv.rect(401, 30, 28, 14, E['gl1']); cv.vline(415, 30, 43, E['out'])
    cv.rect(403, 32, 6, 6, E['in1']); cv.hline(399, 431, 45, E['cw3'])
    for i in range(6): cv.put(404 + i * 4, 27 + (i % 2), E['pl1']); cv.put(405 + i * 4, 26, E['pl2'])
    cv.rect(500, 31, 20, 13, E['met']); cv.rect(502, 33, 9, 9, E['met0'])
    for k in range(3): cv.hline(503, 509, 34 + k * 3, E['met'])
    cv.vline(520, 44, 48, E['met0'])
    cv.rect(536, 29, 26, 16, E['out']); cv.rect(537, 30, 24, 14, E['gl1']); cv.rect(538, 31, 22, 4, E['gl0'])
    # 간판(바랜 나무): 120×20
    sx0, sy0 = 412, 50
    cv.rect(sx0 - 2, sy0 - 2, 124, 24, E['wd0'])
    cv.rect(sx0, sy0, 120, 20, E['sg1'])
    for y in range(sy0, sy0 + 20, 3): cv.hline(sx0, sx0 + 119, y, E['sg0'] if (y // 3) % 2 else E['sg1'])
    for (x, y) in [(sx0 + 8, sy0 + 4), (sx0 + 100, sy0 + 14), (sx0 + 60, sy0 + 2)]: cv.hline(x, x + 6, y, E['sg2'])
    cv.hline(sx0, sx0 + 119, sy0 + 19, E['sg2'])
    sign_text(cv, sx0 + 38, sy0 + 4, E['wd0'], E['sg0'], E['sg2'])
    for (x, y) in [(sx0 + 2, sy0 + 2), (sx0 + 117, sy0 + 2), (sx0 + 2, sy0 + 17), (sx0 + 117, sy0 + 17)]: cv.put(x, y, E['met0'])
    # 차양(빛바랜 줄무늬, 물결 끝)
    ay = 74
    for x in range(400, 560):
        col = E['aw1'] if (x // 8) % 2 == 0 else E['aw2']
        cv.vline(x, ay, ay + 6, col)
        cv.put(x, ay, E['aw0'] if col == E['aw1'] else E['aw1'])
        if (x % 8) in (2, 3, 4, 5): cv.put(x, ay + 7, col)
        if (x % 8) in (3, 4): cv.put(x, ay + 8, col)
    cv.hline(399, 560, ay - 1, E['aw3'])
    # 1층 가게 앞: 나무 판벽
    cv.rect(392, 83, 176, FLOOR - 83, E['wd1'])
    for x in range(392, 568, 6): cv.vline(x, 83, FLOOR - 1, E['wd0'])
    cv.hline(392, 567, 83, E['wd2']); cv.rect(392, FLOOR - 4, 176, 4, E['wd0'])
    # 쇼윈도(안은 따뜻하고 어둑) x 404~474, y 98~138
    wx0, wy0, ww, wh = 404, 94, 70, 36  # 창턱 = 바닥 위 20칸(어른 허리 아래)
    cv.rect(wx0 - 2, wy0 - 2, ww + 4, wh + 4, E['wd0'])
    grad(cv, wx0, wy0, ww, wh, [E['gl0'], E['gl1'], E['in0']])
    cv.rect(wx0, wy0 + wh - 8, ww, 8, E['wd0']); cv.hline(wx0, wx0 + ww - 1, wy0 + wh - 8, E['wd2'])  # 진열대
    # 벽시계(진자는 엔진 소품이 덮음) — 큰 원 + 상자
    cv.rect(wx0 + 8, wy0 + 4, 14, 26, E['wd2']); cv.rect(wx0 + 9, wy0 + 5, 12, 24, E['wd1'])
    disc(cv, wx0 + 15, wy0 + 10, 5, E['sg1']); ring(cv, wx0 + 15, wy0 + 10, 5, E['gold'])
    cv.vline(wx0 + 15, wy0 + 7, wy0 + 10, E['out']); cv.hline(wx0 + 15, wx0 + 17, wy0 + 10, E['out'])
    cv.rect(wx0 + 11, wy0 + 17, 8, 11, E['gl0'])  # 진자 창
    # 놋쇠 저울
    sxx = wx0 + 34; syy = wy0 + wh - 9
    cv.vline(sxx, syy - 14, syy, E['gold']); cv.hline(sxx - 9, sxx + 9, syy - 14, E['gold'])
    for d in (-9, 9):
        cv.vline(sxx + d, syy - 13, syy - 9, E['in0']); cv.hline(sxx + d - 3, sxx + d + 3, syy - 8, E['gold']); cv.hline(sxx + d - 2, sxx + d + 2, syy - 7, E['in1'])
    cv.rect(sxx - 3, syy - 1, 7, 2, E['in1'])
    # 만화책 더미·먼지 상자
    for i, c in enumerate(['#B84A4A', '#4E6A8A', '#E8B85A', '#7FA67A']):
        cv.rect(wx0 + 48 + (i % 2), syy - 2 - i * 2, 10, 2, c); cv.hline(wx0 + 48 + (i % 2), wx0 + 57 + (i % 2), syy - 1 - i * 2, E['out'])
    # CD 자리(엔진 소품 prop_cd 가 x 462, y 121 에 놓임) — 받침대만
    cv.rect(wx0 + 57, syy - 1, 12, 2, E['in1']); cv.put(wx0 + 58, syy - 2, E['sg0'])
    # 유리 반사 사선
    for k in range(2):
        for i in range(12):
            cv.put(wx0 + 40 + k * 5 + i, wy0 + 2 + i, E['cw2'] if cv.get(wx0 + 40 + k * 5 + i, wy0 + 2 + i) in (E['gl0'], E['gl1']) else None)
    # 문틀 자리(문 22×40 은 엔진 소품): x 486~508, y 110~150
    cv.rect(482, 93, 30, 57, E['wd0']); cv.rect(484, 96, 26, 54, E['gl0'])  # 문 54칸 = 어른 36 × 1.5
    cv.hline(482, 511, 93, E['wd2'])
    # 문 옆 벽등
    cv.rect(516, 92, 5, 3, E['met0']); cv.rect(517, 95, 3, 4, E['in3']); cv.put(518, 99, E['in2'])
    # 오른쪽: 나무 궤짝 + 화분 + 자전거 바퀴
    cv.rect(528, FLOOR - 16, 22, 16, E['wd2']); cv.rect(528, FLOOR - 16, 22, 2, E['wd3'])
    for x in (528, 535, 542, 549): cv.vline(x, FLOOR - 14, FLOOR - 1, E['wd1'])
    cv.rect(531, FLOOR - 25, 16, 9, E['wd1']); cv.rect(531, FLOOR - 25, 16, 2, E['wd3'])
    cv.rect(554, FLOOR - 10, 9, 10, E['br0'])
    for i in range(7): cv.put(554 + i, FLOOR - 13 - (i * 3) % 5, E['pl1']); cv.put(555 + i, FLOOR - 15 + (i % 3), E['pl2'])
    # 오른쪽 끝 다음 집(어둑)
    cv.rect(580, 60, 60, FLOOR - 60, E['cw0']); cv.hline(580, 639, 60, E['cw2']); cv.rect(594, 78, 20, 18, E['cw1']); cv.rect(596, 80, 16, 14, E['gl0']); cv.rect(598, 82, 5, 5, E['in1']); cv.vline(604, 80, 93, E['cw1'])
    cv.hline(593, 615, 96, E['cw2'])
    cv.rect(588, 112, 30, 38, E['br0']); brick(cv, 588, 114, 30, 36); cv.hline(588, 617, 112, E['cw3'])  # 낮은 담
    for xx in range(580, 640): cv.put(xx, 66 + int(4 * ((xx - 580) / 60) ** 2), E['out'])                # 전선
    cv.vline(624, 60, FLOOR - 1, E['met0']); cv.rect(621, 100, 7, 9, E['met']); cv.put(624, 104, E['in2'])  # 가스 배관·계량기
    return cv


def ex_fg():
    """앞 겹(시차 1.3): 화면 아래 가장자리를 스치는 어두운 풀·궤짝 실루엣(인물을 가리지 않게 낮게)"""
    W = 760; cv = Canvas(W, H); c0, c1 = '#1E1A2E', '#2E2447'
    for (x0, x1) in [(150, 215), (430, 470), (690, 760)]:
        for x in range(x0, x1):
            hgt = 5 + int(4 * abs(((x * 7) % 11) - 5) / 5)
            cv.vline(x, H - hgt, H - 1, c0)
            if x % 3 == 0: cv.vline(x, H - hgt - 2, H - hgt, c1)
    cv.rect(560, H - 12, 40, 12, c0); cv.hline(560, 599, H - 12, c1)
    return cv


# ───────── 가게 안 ─────────
IN = {
    'out': '#1E1A2E', 'w0': '#3A2638', 'w1': '#4E3244', 'w2': '#664052', 'w3': '#7E5060',
    's0': '#4A2C26', 's1': '#6A4030', 's2': '#8E5A3E', 's3': '#B47A50',
    'f0': '#2E1E24', 'f1': '#46302E', 'f2': '#5E403A', 'f3': '#7A5446',
    'L0': '#D9944E', 'L1': '#F7C77E', 'L2': '#FBE3A6', 'L3': '#FFF6E5',
    'br': '#D9A84E', 'br0': '#9A7036', 'tl': '#4E7A7A', 'tl0': '#345656', 'rd': '#A8484A', 'rd0': '#6E2E36',
    'bl': '#4A5A8A', 'bl0': '#34406A', 'gn': '#5E7E5A', 'cr': '#E8DCC0', 'gy': '#8E8AA0', 'gy0': '#5A5670',
}


def item(cv, kind, x, y, rnd):
    """선반 위 물건 하나(바닥 = y). 돌려줌 = 너비"""
    I = IN
    if kind == 'books':
        n = rnd.randint(4, 7); xx = x
        for i in range(n):
            h = rnd.randint(7, 11); c = rnd.choice([I['rd'], I['bl'], I['gn'], I['br0'], I['cr'], I['tl']])
            cv.rect(xx, y - h, 2, h, c); cv.put(xx, y - h, I['out'])
            if h > 8: cv.put(xx, y - h + 3, I['L1'] if c != I['cr'] else I['rd'])
            xx += 2
        return xx - x
    if kind == 'clock':
        cv.rect(x, y - 9, 9, 9, I['s2']); disc(cv, x + 4, y - 5, 3, I['cr']); cv.put(x + 4, y - 6, I['out']); cv.put(x + 5, y - 5, I['out'])
        cv.hline(x, x + 8, y - 9, I['s3']); return 9
    if kind == 'jar':
        cv.rect(x, y - 8, 6, 8, I['tl0']); cv.rect(x + 1, y - 7, 4, 6, I['tl']); cv.hline(x + 1, x + 4, y - 9, I['br0']); cv.put(x + 1, y - 6, I['L2']); return 6
    if kind == 'lamp':
        cv.rect(x + 2, y - 3, 3, 3, I['br0']); cv.vline(x + 3, y - 8, y - 3, I['br']); cv.rect(x, y - 12, 7, 4, I['rd']); cv.hline(x + 1, x + 5, y - 13, I['rd0']); cv.hline(x, x + 6, y - 8, I['L1']); return 7
    if kind == 'radio':
        cv.rect(x, y - 8, 13, 8, I['s1']); cv.rect(x + 1, y - 7, 6, 6, I['s0'])
        for k in range(3): cv.hline(x + 1, x + 6, y - 6 + k * 2, I['s2'])
        cv.put(x + 9, y - 6, I['br']); cv.put(x + 11, y - 6, I['br']); cv.hline(x + 8, x + 11, y - 3, I['cr']); cv.line(x + 10, y - 9, x + 13, y - 13, I['gy']); return 13
    if kind == 'camera':
        cv.rect(x, y - 6, 9, 6, I['gy0']); cv.rect(x, y - 6, 9, 2, I['gy']); disc(cv, x + 4, y - 3, 2, I['out']); cv.put(x + 4, y - 4, I['L2']); cv.rect(x + 1, y - 8, 3, 2, I['gy0']); return 9
    if kind == 'globe':
        disc(cv, x + 4, y - 8, 4, I['bl']); cv.put(x + 3, y - 9, I['gn']); cv.put(x + 5, y - 7, I['gn']); cv.put(x + 4, y - 10, I['gn'])
        cv.vline(x + 4, y - 3, y - 1, I['br0']); cv.hline(x + 2, x + 6, y - 1, I['br0']); return 9
    if kind == 'pot':
        cv.rect(x + 1, y - 6, 8, 6, I['cr']); cv.hline(x + 2, x + 7, y - 7, I['cr']); cv.rect(x + 3, y - 9, 4, 2, I['cr']); cv.put(x + 9, y - 5, I['cr']); cv.put(x, y - 4, I['cr'])
        cv.hline(x + 1, x + 8, y - 3, I['tl']); cv.vline(x + 8, y - 6, y - 1, I['gy']); return 10
    if kind == 'box':
        w = rnd.randint(8, 12); h = rnd.randint(5, 8)
        cv.rect(x, y - h, w, h, I['s2']); cv.hline(x, x + w - 1, y - h, I['s3']); cv.vline(x + w // 2, y - h, y - 1, I['s1'])
        for xx in range(x, x + w, 2): cv.put(xx, y - h - 1, I['w3'])  # 먼지
        return w
    if kind == 'robot':
        cv.rect(x + 1, y - 5, 6, 5, I['gy']); cv.rect(x + 2, y - 9, 4, 4, I['gy']); cv.put(x + 3, y - 8, I['rd']); cv.put(x + 5, y - 8, I['rd']); cv.vline(x + 4, y - 11, y - 10, I['gy0']); cv.put(x, y - 4, I['gy0']); cv.put(x + 7, y - 4, I['gy0']); return 8
    if kind == 'tin':
        cv.rect(x, y - 7, 6, 7, I['rd']); cv.hline(x, x + 5, y - 7, I['br']); cv.rect(x + 1, y - 5, 4, 2, I['cr']); return 6
    if kind == 'gramophone':  # 축음기
        cv.rect(x, y - 4, 9, 4, I['s1']); cv.hline(x, x + 8, y - 4, I['s3']); cv.vline(x + 4, y - 7, y - 5, I['br0'])
        for i in range(5): cv.hline(x + 4 + i // 2, x + 5 + i, y - 8 - i, I['br'])
        return 11
    if kind == 'kettle':  # 주전자
        cv.rect(x + 1, y - 6, 7, 6, I['gy']); cv.hline(x + 2, x + 6, y - 7, I['gy']); cv.put(x + 4, y - 8, I['gy0']); cv.line(x + 8, y - 4, x + 10, y - 6, I['gy']); cv.hline(x + 1, x + 7, y - 1, I['gy0']); cv.put(x + 2, y - 5, I['L2']); return 11
    if kind == 'cdstack':  # CD 묶음
        for i in range(4): cv.rect(x, y - 2 - i * 2, 8, 2, I['gy'] if i % 2 else I['cr']); cv.put(x + 1, y - 2 - i * 2, I['L2'])
        return 9
    if kind == 'bear':  # 낡은 곰 인형
        cv.rect(x + 1, y - 5, 6, 5, I['br0']); cv.rect(x + 2, y - 9, 4, 4, I['br0']); cv.put(x + 1, y - 9, I['br0']); cv.put(x + 6, y - 9, I['br0']); cv.put(x + 3, y - 7, I['out']); cv.put(x + 4, y - 3, I['cr']); return 8
    if kind == 'scale':
        cv.vline(x + 6, y - 10, y - 1, I['br']); cv.hline(x, x + 12, y - 10, I['br']); cv.hline(x, x + 3, y - 6, I['br']); cv.hline(x + 9, x + 12, y - 6, I['br']); cv.rect(x + 4, y - 2, 5, 2, I['br0']); return 13
    return 4


def in_wall():
    W = 448; cv = Canvas(W, H); I = IN
    # 벽지(바랜 세로 줄) + 위쪽 그늘
    cv.rect(0, 0, W, FLOOR, I['w1'])
    for x in range(0, W, 12): cv.vline(x, 0, FLOOR - 1, I['w0']); cv.vline(x + 6, 0, FLOOR - 1, I['w2'] if (x // 12) % 2 else I['w1'])
    grad(cv, 0, 0, W, 30, [I['out'], I['w0'], I['w1']])
    cv.rect(0, FLOOR - 10, W, 10, I['s0']); cv.hline(0, W - 1, FLOOR - 10, I['s2'])  # 굽도리
    # 천장 들보
    cv.rect(0, 0, W, 8, I['f0']); cv.hline(0, W - 1, 8, I['s0'])
    for x in range(0, W, 64): cv.rect(x, 0, 6, 12, I['s0'])
    # 들어온 문(안쪽에서 본) x 6~30
    cv.rect(3, 93, 30, 57, I['s0']); cv.rect(5, 96, 26, 54, I['s1']); cv.rect(8, 100, 20, 18, I['L0']); cv.rect(9, 101, 18, 16, I['L1'])  # 문 54칸
    cv.vline(18, 100, 117, I['s0']); cv.put(28, 123, I['br']); cv.rect(8, 128, 20, 16, I['s0'])
    # 창(빛이 들어오는 곳) x 44~96, y 52~100 — 노을빛
    cv.rect(42, 50, 56, 52, I['s0']); grad(cv, 44, 52, 52, 48, [I['L2'], I['L1'], I['L0']])
    cv.vline(69, 52, 99, I['s0']); cv.hline(44, 95, 75, I['s0'])
    for (x, y) in [(50, 58), (51, 58), (52, 59), (78, 80), (79, 80)]: cv.put(x, y, I['L3'])
    cv.rect(40, 100, 60, 3, I['s2'])  # 창턱
    item(cv, 'jar', 48, 100, random.Random(1)); item(cv, 'pot', 80, 100, random.Random(2))
    # 선반 셋(x 112~336)
    rnd = random.Random(7)
    kinds = ['books', 'clock', 'jar', 'lamp', 'radio', 'camera', 'globe', 'pot', 'box', 'robot', 'tin', 'books', 'scale', 'gramophone', 'kettle', 'cdstack', 'bear', 'books', 'jar', 'kettle', 'cdstack']
    for (sx, sw) in [(112, 70), (190, 70), (268, 66)]:
        cv.rect(sx, 58, sw, FLOOR - 58 - 10, I['s0'])
        cv.rect(sx + 2, 60, sw - 4, FLOOR - 60 - 10, I['w0'])
        for k, sy in enumerate([74, 96, 118, 138]):  # 선반 높이 = 어른(36) 2.5배 안
            cv.rect(sx, sy, sw, 3, I['s2']); cv.hline(sx, sx + sw - 1, sy, I['s3'])
            cv.hline(sx + 2, sx + sw - 3, sy + 3, I['out'])  # 선반 아래 그늘
            x = sx + 3
            while x < sx + sw - 12:
                x += item(cv, rnd.choice(kinds), x, sy, rnd) + rnd.randint(1, 3)
        cv.vline(sx, 58, FLOOR - 11, I['s1']); cv.vline(sx + sw - 1, 58, FLOOR - 11, I['s1'])
        cv.hline(sx, sx + sw - 1, 58, I['s3'])
    # 큰 벽시계(진자는 엔진 소품) x 346, y 40
    cx = 352
    cv.rect(cx - 8, 50, 17, 46, I['s1']); cv.rect(cx - 7, 51, 15, 44, I['s2']); cv.hline(cx - 8, cx + 8, 50, I['s3'])
    disc(cv, cx, 61, 6, I['cr']); ring(cv, cx, 61, 6, I['br'])
    for a in [(0, -5), (5, 0), (0, 5), (-5, 0)]: cv.put(cx + a[0], 61 + a[1], I['out'])
    cv.vline(cx, 57, 61, I['out']); cv.hline(cx, cx + 3, 61, I['out'])
    cv.rect(cx - 5, 70, 11, 23, I['f0'])  # 진자 창
    # 계산대 x 236~316 (앞판)
    cv.rect(236, 131, 84, 19, I['s1']); cv.rect(234, 127, 88, 5, I['s3']); cv.hline(234, 321, 127, I['L1'])  # 계산대 높이 23칸(어른 허리)
    for x in range(240, 318, 14): cv.rect(x, 135, 10, 12, I['s0']); cv.rect(x + 1, 136, 8, 10, I['s2'])
    # 계산대 위: 금전등록기 + CD 진열대
    cv.rect(296, 115, 18, 12, I['gy0']); cv.rect(298, 111, 14, 5, I['gy']); cv.rect(300, 117, 10, 3, I['tl'])
    for k in range(3): cv.put(300 + k * 3, 122, I['cr'])
    cv.rect(254, 121, 22, 6, I['s2']); cv.hline(254, 275, 121, I['s3'])  # 진열 받침(CD 는 엔진)
    # 구석 작업대 x 368~446 + 상자 더미
    cv.rect(372, 127, 70, 5, I['s2']); cv.hline(372, 441, 127, I['s3'])
    cv.rect(374, 132, 4, 18, I['s0']); cv.rect(436, 132, 4, 18, I['s0'])
    cv.vline(380, 110, 126, I['gy0']); cv.line(380, 110, 390, 106, I['gy0']); cv.rect(388, 104, 8, 4, I['gn'])  # 작업등
    r2 = random.Random(5)
    for (bx, by, bw, bh) in [(404, 150, 22, 14), (426, 150, 20, 18), (412, 136, 18, 12), (430, 132, 14, 12)]:
        cv.rect(bx, by - bh, bw, bh, I['s2']); cv.hline(bx, bx + bw - 1, by - bh, I['s3']); cv.vline(bx + bw // 2, by - bh, by - 1, I['s1']); cv.hline(bx, bx + bw - 1, by - 1, I['s0'])
        for xx in range(bx, bx + bw, 3): cv.put(xx, by - bh - 1, I['w3'])
    item(cv, 'radio', 392, 127, r2); item(cv, 'clock', 376, 127, r2)
    # 바닥: 따뜻한 나무 마루(검수: 보도블록 재사용 → 마루판)
    wood_floor(cv, 0, W, [I['f0'], I['f2'], I['f3'], I['s3']], seed=4)
    # 창 빛이 바닥에 떨어진 자리(사다리꼴, 디더)
    for y in range(FLOOR + 1, H):
        k = (y - FLOOR) / (H - FLOOR)
        x0 = int(96 + k * 40); x1 = int(150 + k * 70)
        for x in range(x0, x1):
            if y > FLOOR + 3 and bay(x, y) < 0.42 - k * 0.3 and cv.get(x, y) == I['f3']: cv.put(x, y, I['L0'])
    return cv


def in_fg():
    W = 600; cv = Canvas(W, H); c0, c1 = '#140F1C', '#2A1E2A'
    # 위: 매달린 화분 실루엣 / 아래: 바닥 상자·의자 다리(인물 높이를 가리지 않게)
    cv.vline(30, 0, 22, c0); disc(cv, 30, 28, 6, c0)
    for i in range(12): cv.put(24 + i, 34 + (i % 3) * 2, c0); cv.put(25 + i, 38 + (i % 4), c0)
    cv.rect(250, H - 14, 46, 14, c0); cv.hline(250, 295, H - 14, c1)
    cv.rect(470, H - 10, 4, 10, c0); cv.rect(500, H - 10, 4, 10, c0); cv.rect(466, H - 13, 42, 3, c0)
    return cv


def main():
    os.makedirs(OUT, exist_ok=True)
    layers = {
        'bg_ex_sky': (ex_sky(), 0.12), 'bg_ex_far': (ex_far(), 0.45), 'bg_ex_main': (ex_main(), 1.0), 'bg_ex_fg': (ex_fg(), 1.3),
        'bg_in_wall': (in_wall(), 1.0), 'bg_in_fg': (in_fg(), 1.25),
    }
    meta = {}
    for n, (cv, par) in layers.items():
        im = cv.image(); im.save(os.path.join(OUT, n + '.png'))
        im.resize((im.width * 4, im.height * 4), Image.NEAREST).save(os.path.join(OUT, n + '_x4.png'))
        cols = len({c for c in im.getdata() if c[3] > 0})
        meta[n] = {'w': im.width, 'h': im.height, 'par': par, 'colors': cols}
        print(n, im.size, 'colors', cols)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    # 합성 미리보기(골목 전체 + 가게 안)
    for (names, w, out) in [(['bg_ex_sky', 'bg_ex_far', 'bg_ex_main'], 640, 'preview_ex.png'), (['bg_in_wall'], 448, 'preview_in.png')]:
        pv = Image.new('RGBA', (w, H), (0, 0, 0, 255))
        for n in names:
            im = Image.open(os.path.join(OUT, n + '.png'))
            par = layers[n][1]
            pv.alpha_composite(im.crop((0, 0, min(w, im.width), H)) if par >= 1 else im.resize((im.width, H)).crop((0, 0, min(w, im.width), H)), (0, 0))
        pv.resize((w * 3, H * 3), Image.NEAREST).save(os.path.join(OUT, out))


if __name__ == '__main__':
    main()
