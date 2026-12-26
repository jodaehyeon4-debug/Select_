#!/usr/bin/env python3
"""교실과 하굣길 거리를 새로 찍은 도트(2026-12-26). draw_dir_bg2.py 가 가져다 씀.
축척은 그대로: 발 줄 y=150, 문 54칸, 교실 문 자리 x=30·386, 모둠 책상 x=186~270(윗면 127), 가로등 x=528, 골목 입구 x=548~588."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas
from draw_dir_bg import wood_floor, disc, H, FLOOR


def mix(a, b, k):
    p = [int(a[i:i + 2], 16) for i in (1, 3, 5)]; q = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02X%02X%02X' % tuple(round(x + (y - x) * k) for x, y in zip(p, q))


def dark(cv, x, y, w, h, k=0.25, to='#2A1E3E'):
    """이미 그린 자리를 그늘색으로 눌러 줌"""
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            c = cv.get(xx, yy)
            if c: cv.put(xx, yy, mix(c, to, k))


def light(cv, x, y, w, h, k=0.2, to='#FFE2A8'): dark(cv, x, y, w, h, k, to)


def book(cv, x, y, w, h, col):
    cv.rect(x, y, w, h, col); cv.vline(x, y, y + h - 1, mix(col, '#FFF1D0', 0.35)); cv.vline(x + w - 1, y, y + h - 1, mix(col, '#1E1A2E', 0.35)); cv.hline(x, x + w - 1, y + 2, mix(col, '#FFF1D0', 0.5))


def pot(cv, x, y, leaf='#5E8260', kind=0):
    cv.rect(x, y - 6, 9, 6, '#A8583E'); cv.hline(x - 1, x + 9, y - 6, '#C87A56'); cv.vline(x + 8, y - 5, y - 1, '#7A3E32')
    lo, hi = mix(leaf, '#1E2A3E', 0.4), mix(leaf, '#F2E6A0', 0.35)
    if kind == 0:
        for (dx, dy, r) in [(0, -9, 3), (8, -10, 3), (4, -13, 4)]: disc(cv, x + dx, y + dy, r, lo); disc(cv, x + dx, y + dy - 1, r - 1, leaf); cv.hline(x + dx - 1, x + dx, y + dy - r, hi)
    else:
        for i, (dx, h) in enumerate([(0, 9), (2, 14), (4, 17), (6, 13), (8, 8)]): cv.line(x + 4, y - 7, x + dx * 2 - 4, y - 6 - h, leaf if i % 2 else lo); cv.put(x + dx * 2 - 4, y - 6 - h, hi)


# ───────── 교실 ─────────
def cls_room():
    W = 448; cv = Canvas(W, H); rnd = random.Random(3)
    top, bot = '#C79C78', '#F0D3A6'
    for y in range(0, FLOOR):  # 벽: 위는 어둡고 창 높이에서 가장 밝음(점무늬 없이 고른 띠)
        k = min(1, max(0, (y - 14) // 7 / 9)); cv.hline(0, W - 1, y, mix(top, bot, k))
    # 천장 몰딩과 형광등
    cv.rect(0, 0, W, 9, '#8A6656'); cv.hline(0, W - 1, 9, '#5E4240'); cv.rect(0, 10, W, 3, '#E9CFA4'); cv.hline(0, W - 1, 13, '#A67C62')
    for x in (40, 196, 352): cv.rect(x, 3, 56, 4, '#5E4240'); cv.rect(x + 1, 3, 54, 3, '#FFF3D6'); cv.rect(x + 1, 5, 54, 1, '#E9CFA4')
    # 창 두 짝: 틀 두께·그늘·창살·젖힌 커튼
    for (a, b) in [(76, 144), (260, 328)]:
        w = b - a; cv.rect(a - 5, 34, w + 10, 74, '#A67C62'); cv.rect(a - 4, 35, w + 8, 72, '#F6E8CC'); cv.hline(a - 4, b + 3, 106, '#C9AE86')
        for y in range(40, 104):
            for x in range(a, b): cv.px.pop((x, y), None)
        m = a + w // 2; cv.rect(m - 2, 40, 4, 64, '#F6E8CC'); cv.vline(m + 1, 40, 103, '#C9AE86'); cv.rect(a, 66, w, 3, '#F6E8CC'); cv.hline(a, b - 1, 68, '#C9AE86')
        cv.vline(a, 40, 103, '#9A7862'); cv.hline(a, b - 1, 40, '#9A7862')
        for (gx, gw) in [(a + 12, 3), (a + 17, 1), (m + 14, 3), (m + 19, 1)]:  # 유리에 비친 빗금
            for i in range(20): [cv.put(gx + j - i // 2, 74 + i, '#E8A98C') for j in range(gw)]
        cv.rect(a - 12, 30, w + 24, 2, '#6B4A40'); cv.put(a - 13, 30, '#D9A84E'); cv.put(b + 12, 30, '#D9A84E')
        for s, x0 in ((0, a - 11), (1, b - 5)):  # 커튼: 위는 넓고 끈으로 묶인 허리에서 좁아짐
            for y in range(32, 111):
                t = (y - 32) / 78; ww = int(17 - 9 * math.sin(min(1, t / 0.72) * math.pi / 2)) if t < 0.72 else int(8 + (t - 0.72) * 14)
                xs = x0 if s == 0 else x0 + 16 - ww
                for i in range(ww): cv.put(xs + i, y, ['#8FB39A', '#B5D0AE', '#A3C2A2', '#7C9F8C'][(i + (y // 26)) % 4])
            cv.rect(x0 if s == 0 else x0 + 8, 87, 8, 2, '#D9A84E')
        cv.rect(a - 8, 107, w + 16, 4, '#D9BC90'); cv.hline(a - 8, b + 7, 107, '#FFF3D6'); cv.hline(a - 8, b + 7, 110, '#8E6A54')
        for i in range(4): light(cv, a - 2 + i * 3, 111 + i, w + 4 - i * 6, 1, 0.2)
    # 게시판: 아이들 그림이 붙은 코르크판
    cv.rect(157, 42, 90, 54, '#5E3E34'); cv.rect(158, 42, 88, 52, '#8E6044'); cv.hline(158, 245, 42, '#B98A60'); cv.rect(161, 45, 82, 46, '#B98A5E')
    for _ in range(90): cv.put(rnd.randint(161, 242), rnd.randint(45, 90), rnd.choice(['#A87A50', '#C99C6E']))
    def sheet(x, y, w, h, bg):
        cv.rect(x + 1, y + 1, w, h, '#8E6444'); cv.rect(x, y, w, h, bg); cv.put(x + w // 2, y, '#C2483E'); cv.put(x + w // 2, y + 1, '#8E2E30')
    sheet(165, 48, 21, 17, '#FFF3D6'); cv.rect(167, 58, 17, 5, '#8FB07A'); disc(cv, 180, 53, 2, '#E8A03E'); cv.rect(170, 55, 6, 6, '#C2685A'); cv.line(169, 55, 173, 51, '#7E4A48'); cv.line(173, 51, 176, 54, '#7E4A48')   # 집 그림
    sheet(190, 47, 17, 20, '#CFE3EA'); cv.rect(192, 59, 13, 6, '#5F8FB0'); cv.rect(196, 55, 6, 3, '#C2685A'); cv.vline(198, 50, 55, '#6B4A40'); cv.rect(199, 51, 3, 3, '#FFF9EA')                                              # 배 그림
    sheet(211, 49, 27, 15, '#FFF3D6'); [cv.rect(214 + i * 6, 61 - h, 4, h, c) for i, (h, c) in enumerate([(4, '#D98E6E'), (8, '#7FA67A'), (6, '#6F8FB8'), (9, '#E2B04E')])]                                                      # 막대그래프
    sheet(166, 70, 24, 17, '#F7DFA0'); disc(cv, 173, 78, 4, '#F1C9A2'); cv.rect(169, 73, 9, 3, '#5E3E34'); disc(cv, 183, 79, 4, '#F1C9A2'); cv.rect(179, 74, 9, 3, '#8E4A3A'); cv.put(172, 78, '#3A2A3A'); cv.put(175, 78, '#3A2A3A'); cv.put(182, 79, '#3A2A3A'); cv.put(185, 79, '#3A2A3A')  # 얼굴 둘
    sheet(195, 71, 16, 15, '#F0C2B4'); [disc(cv, 203 + dx, 78 + dy, 2, '#D9685E') for dx, dy in [(-3, 0), (3, 0), (0, -3), (0, 3)]]; disc(cv, 203, 78, 1, '#F7DFA0')
    sheet(216, 69, 22, 18, '#FFF3D6'); [cv.hline(219, 219 + w, 73 + i * 3, '#B7A184') for i, w in enumerate([15, 12, 16, 9])]
    # 시간표, 반 약속판, 이름표
    cv.rect(342, 42, 34, 40, '#6B4A40'); cv.rect(343, 43, 32, 38, '#FFF3D6'); cv.rect(343, 43, 32, 6, '#5E8260')
    for r in range(5):
        for q in range(5): cv.rect(345 + q * 6, 51 + r * 6, 5, 5, ['#E9C9A0', '#CFE0C4', '#F0C2B4', '#CBD9E6'][(r * 3 + q * 2) % 4])
    cv.rect(12, 50, 40, 26, '#6B4A40'); cv.rect(13, 51, 38, 24, '#3E6250'); cv.rect(13, 51, 38, 1, '#5E8260'); [cv.hline(17, 17 + w, 56 + i * 5, '#CFE0C4') for i, w in enumerate([26, 20, 28, 16])]; cv.rect(20, 75, 24, 2, '#B98A60')
    cv.rect(396, 52, 40, 24, '#6B4A40'); cv.rect(397, 53, 38, 22, '#CFE3EA'); [disc(cv, 404 + i * 8, 62 + (i % 2) * 5, 3, c) for i, c in enumerate(['#D98E6E', '#E2B04E', '#7FA67A', '#8E7FB0'])]
    # 낮은 책장(어깨 아래 높이, 차분한 색) — 문과 문 사이
    s0, s1, y0 = 64, 384, 113; cv.rect(s0, y0, s1 - s0, FLOOR - y0, '#4A3034'); cv.rect(s0 - 2, y0 - 1, s1 - s0 + 4, 4, '#A8744E'); cv.hline(s0 - 2, s1 + 1, y0 - 1, '#D9A878'); cv.hline(s0 - 2, s1 + 1, y0 + 2, '#6B4438')
    for i in range(10):
        x = s0 + i * 32; cv.rect(x, y0 + 3, 2, FLOOR - y0 - 3, '#8E5E44'); cv.vline(x, y0 + 3, FLOOR - 1, '#A8744E'); cv.rect(x + 2, 132, 30, 2, '#8E5E44'); cv.rect(x + 2, 147, 30, 3, '#7A4E3C')
        dark(cv, x + 2, y0 + 3, 30, 3, 0.45)
        for r, by in enumerate((132, 147)):
            if (i * 2 + r) % 5 == 3:  # 바구니
                cv.rect(x + 6, by - 9, 22, 9, '#6F7A86' if r else '#8E7456'); cv.hline(x + 6, x + 27, by - 9, '#98A2A6' if r else '#B0926A'); [cv.vline(x + 9 + q * 4, by - 7, by - 2, '#56606E' if r else '#6E5644') for q in range(5)]; continue
            bx = x + 3 + rnd.randint(0, 3)
            while bx < x + 27:
                w = rnd.randint(2, 4); h = rnd.randint(8, 12); book(cv, bx, by - h, w, h, rnd.choice(['#7E4E4C', '#5C6E80', '#6E7C5E', '#A07E52', '#8A6A74', '#54607A'])); bx += w + (rnd.random() < 0.12) * 4
    cv.rect(s1, y0 - 1, 2, FLOOR - y0 + 1, '#6B4438')
    for y in range(y0 + 3, FLOOR):  # 책은 앞의 아이들보다 물러나 보이게 갈색으로 눌러 둠
        for x in range(s0, s1): c = cv.get(x, y); cv.put(x, y, mix(c, '#6A4438', 0.42))
    # 책장 위 물건
    pot(cv, 70, 112, kind=1); pot(cv, 148, 112); pot(cv, 338, 112, '#6E8E5A'); pot(cv, 366, 112, kind=1)
    disc(cv, 164, 102, 6, '#4F7FA0'); cv.rect(160, 99, 5, 4, '#8FB07A'); cv.rect(166, 103, 4, 3, '#8FB07A'); cv.hline(160, 163, 97, '#A9CFE0'); cv.rect(163, 108, 3, 3, '#8E6044'); cv.rect(160, 111, 9, 1, '#5E3E34')
    for i, c in enumerate(['#C2685A', '#5F7FA0', '#E2B04E']): cv.rect(228 + i, 109 - i * 3, 20 - 2 * i, 3, c); cv.hline(228 + i, 247 - i, 109 - i * 3, mix(c, '#FFF1D0', 0.4))
    cv.rect(178, 100, 18, 12, '#8FB8C0'); cv.rect(178, 100, 18, 2, '#5E6A78'); cv.rect(179, 109, 16, 2, '#C9A878'); cv.rect(184, 105, 3, 2, '#E8843E'); cv.vline(191, 104, 108, '#5E8260')                                                     # 작은 어항
    # 문틀
    for dx in (30, 386): cv.rect(dx - 3, 88, 38, 62, '#6B4438'); cv.rect(dx - 2, 89, 36, 61, '#A8744E'); cv.hline(dx - 2, dx + 33, 89, '#D9A878'); cv.rect(dx, 92, 32, 58, '#5A3A2E'); cv.rect(dx + 2, 94, 28, 56, '#1E1A2E'); cv.rect(dx + 7, 79, 18, 8, '#6B4A40'); cv.rect(dx + 8, 80, 16, 6, '#FFF3D6'); cv.hline(dx + 11, dx + 20, 83, '#5E8260')
    for (x0, x1) in ((0, 27), (421, W)):  # 문 밖쪽 굽도리
        cv.rect(x0, 122, x1 - x0, 28, '#8E5E44'); cv.hline(x0, x1 - 1, 122, '#D9A878'); [cv.vline(x, 124, FLOOR - 1, '#74493A') for x in range(x0 + 6, x1, 9)]
    wood_floor(cv, 0, W, ['#6E4434', '#94623F', '#A8734A', '#C48F5E'], seed=8)
    for (a, b) in [(70, 138), (254, 322)]:  # 바닥에 떨어진 창빛
        for y in range(156, H): d = (y - 156) // 2; light(cv, a + d + 10, y, 30, 1, 0.22); light(cv, a + d + 44, y, 28, 1, 0.22)
    # 우리 모둠 책상: 두 짝을 붙임(윗면 y 127)
    dark(cv, 184, 131, 88, 19, 0.3); dark(cv, 182, 151, 92, 4, 0.35)
    for x in (186, 228):
        cv.rect(x, 127, 42, 4, '#C9905E'); cv.hline(x, x + 41, 127, '#EFC48C'); cv.hline(x, x + 41, 130, '#7A4E3C'); cv.rect(x + 4, 131, 34, 6, '#7C8296'); cv.hline(x + 4, x + 37, 131, '#4E526A'); cv.hline(x + 4, x + 37, 136, '#A2A8B8')
        for lx in (x + 2, x + 37): cv.rect(lx, 131, 3, 19, '#7C8296'); cv.vline(lx, 131, 149, '#B4BAC8'); cv.rect(lx - 1, 149, 5, 1, '#33304A')
        cv.rect(x + 5, 145, 32, 2, '#5E6278')
    cv.vline(228, 127, 130, '#7A4E3C')
    return cv


# ───────── 회사 회의실(어른 이야기) ─────────
def meet_room():
    W = 448; cv = Canvas(W, H); rnd = random.Random(12)
    for y in range(0, FLOOR): cv.hline(0, W - 1, y, mix('#7C889C', '#B4BCC6', min(1, max(0, (y - 12) // 8 / 9))))
    # 천장: 흡음판 줄과 매립등
    cv.rect(0, 0, W, 10, '#4C566E'); [cv.vline(x, 0, 8, '#3C465E') for x in range(0, W, 28)]; cv.hline(0, W - 1, 9, '#343C54'); cv.hline(0, W - 1, 10, '#CDD3DA'); cv.hline(0, W - 1, 11, '#8893A6')
    for x in (30, 142, 254, 366): cv.rect(x, 3, 52, 4, '#343C54'); cv.rect(x + 1, 3, 50, 3, '#F6F3E6'); [light(cv, x - 4 - i * 4, 12 + i * 4, 60 + i * 8, 4, 0.16 - i * 0.04, '#FFF6E0') for i in range(4)]
    # 큰 창: 창틀, 올려 둔 블라인드, 창턱의 화분
    cv.rect(65, 27, 150, 84, '#5A6680'); cv.rect(66, 28, 148, 82, '#DDE3EA'); cv.hline(66, 213, 109, '#8893A6')
    for y in range(33, 107):
        for x in range(70, 210): cv.px.pop((x, y), None)
    for x in (105, 140, 175): cv.rect(x - 1, 33, 3, 74, '#DDE3EA'); cv.vline(x + 1, 33, 106, '#97A2B4')
    for i in range(6): cv.hline(70, 209, 33 + i * 3, '#EDEFF0'); cv.hline(70, 209, 34 + i * 3, '#C3CBD6'); cv.hline(70, 209, 35 + i * 3, '#8E99AC')
    cv.rect(70, 51, 140, 2, '#6E7A90'); [cv.vline(x, 53, 64, '#C3CBD6') for x in (80, 199)]; cv.rect(79, 65, 3, 3, '#8E99AC'); cv.rect(198, 65, 3, 3, '#8E99AC')
    cv.rect(62, 107, 156, 4, '#C3CBD6'); cv.hline(62, 217, 107, '#F2F4F4'); cv.hline(62, 217, 111, '#6E7A90'); pot(cv, 74, 107, '#6E8E6A'); pot(cv, 190, 107, '#5E8260', 1)
    # 화이트보드: 일정표, 막대그래프, 붙임쪽지
    cv.rect(238, 38, 114, 62, '#5A6680'); cv.rect(239, 38, 112, 60, '#C3CBD6'); cv.rect(242, 41, 106, 54, '#F7F5EC'); [cv.put(345 - i, 43 + i + j, '#FFFFFF') for i in range(26) for j in (0, 1, 2, 7)]
    cv.hline(247, 284, 46, '#3E5C94'); cv.hline(247, 270, 47, '#3E5C94')
    for r in range(4): cv.hline(247, 289, 52 + r * 8, '#A9B4C8')
    for q in range(6): cv.vline(247 + q * 8, 52, 76, '#A9B4C8') if q < 6 else None
    for (q, r, w, c) in [(0, 0, 2, '#7FA67A'), (1, 1, 3, '#E2B04E'), (3, 2, 2, '#D9685E')]: cv.rect(248 + q * 8, 55 + r * 8, w * 8 - 2, 3, c)
    cv.vline(298, 48, 76, '#3E5C94'); cv.hline(298, 334, 76, '#3E5C94'); [cv.rect(302 + i * 8, 76 - h, 5, h, c) for i, (h, c) in enumerate([(9, '#8FA8C8'), (14, '#8FA8C8'), (12, '#8FA8C8'), (22, '#D9685E')])]; cv.line(303, 62, 328, 50, '#C2483E')
    for (x, y, c) in [(250, 82, '#F7DFA0'), (262, 81, '#F0C2B4'), (274, 82, '#CFE0C4'), (312, 81, '#F7DFA0')]: cv.rect(x, y, 9, 9, c); cv.hline(x + 2, x + 6, y + 3, mix(c, '#3A3150', 0.45)); cv.hline(x + 2, x + 5, y + 5, mix(c, '#3A3150', 0.45)); cv.hline(x, x + 8, y + 9, '#B9BAB8')
    cv.rect(246, 96, 98, 3, '#8893A6'); cv.hline(246, 343, 96, '#DDE3EA'); [cv.rect(290 + i * 9, 95, 7, 2, c) for i, c in enumerate(['#C2483E', '#3E5C94', '#33304A'])]; cv.rect(322, 94, 10, 3, '#4C566E')
    # 벽시계 자리 옆 액자와 안내판
    cv.rect(18, 44, 32, 40, '#5A6680'); cv.rect(19, 45, 30, 38, '#F2EDE0'); cv.rect(22, 48, 24, 26, '#8FB0C4'); cv.rect(22, 64, 24, 10, '#6E8E7A'); cv.line(22, 66, 32, 56, '#5A7888'); cv.line(32, 56, 45, 67, '#5A7888'); disc(cv, 40, 53, 2, '#F7DFA0'); cv.hline(27, 41, 78, '#A9B4C8')
    cv.rect(377, 80, 20, 8, '#4C566E'); cv.rect(378, 81, 18, 6, '#F7F5EC'); cv.hline(381, 392, 84, '#3E5C94')
    # 아래 벽판과 낮은 서류장
    cv.rect(0, 122, W, 28, '#66728A'); cv.hline(0, W - 1, 122, '#C3CBD6'); cv.hline(0, W - 1, 123, '#4C566E'); [cv.vline(x, 124, FLOOR - 1, '#586480') for x in range(12, W, 24)]; cv.rect(0, 146, W, 4, '#4C566E')
    cv.rect(66, 118, 150, 32, '#4C566E'); cv.rect(64, 116, 154, 3, '#B9A088'); cv.hline(64, 217, 116, '#DCC6A8')
    for i in range(6): x = 68 + i * 25; cv.rect(x, 121, 22, 26, '#8893A6'); cv.hline(x, x + 21, 121, '#AEB8C6'); cv.rect(x, 134, 22, 1, '#5A6680'); cv.rect(x + 8, 126, 6, 2, '#4C566E'); cv.rect(x + 8, 139, 6, 2, '#4C566E')
    for i in range(9): c = ['#5F7FA0', '#8E4A4A', '#6E8E6A', '#5F7FA0', '#C9A25E'][i % 5]; cv.rect(96 + i * 5, 105, 4, 11, c); cv.vline(96 + i * 5, 105, 115, mix(c, '#FFF1D0', 0.35)); cv.rect(97 + i * 5, 108, 2, 3, '#F2EDE0')
    cv.rect(153, 108, 22, 8, '#DDE3EA'); cv.rect(153, 112, 22, 4, '#97A2B4'); cv.rect(157, 105, 14, 4, '#FFFFFF'); cv.put(172, 113, '#7FD08A')                                                                                      # 프린터
    # 유리문(소품 prop_glass_door 34×58 이 그 위에 얹힘)
    cv.rect(368, 90, 38, 60, '#4C566E'); cv.rect(370, 92, 34, 58, '#3E4A66'); cv.rect(372, 94, 30, 56, '#5E6E8A'); cv.rect(376, 98, 22, 24, '#9FD0F0'); cv.put(398, 124, '#F7C77E')
    # 큰 화분과 정수기
    cv.rect(412, 134, 16, 16, '#D8D2C6'); cv.vline(412, 134, 149, '#F2EDE0'); cv.rect(424, 134, 4, 16, '#A8A49C'); cv.vline(420, 112, 134, '#6B4A40')
    bush(cv, 420, 112, [(-8, 4, 8), (8, 3, 8), (0, -8, 9), (-6, -4, 7), (7, -5, 7)], '#5E8260')
    cv.rect(434, 108, 14, 42, '#E4E7EA'); cv.rect(434, 94, 14, 14, '#9CC4DC'); cv.vline(436, 96, 105, '#DCEEF4'); cv.rect(437, 118, 8, 9, '#8893A6'); cv.rect(438, 119, 2, 2, '#C2483E'); cv.rect(442, 119, 2, 2, '#3E5C94')
    # 카펫 타일 바닥(멀리서 가까이로 넓어짐)
    cv.hline(0, W - 1, FLOOR, '#8893A6'); cols = ['#525C7C', '#5A6486']; ys = [151, 156, 163, 173, 186, 203]
    for y in range(FLOOR + 1, H):
        r = max(k for k, v in enumerate(ys) if v <= y); z = 1 + (y - FLOOR) / 60
        for x in range(W): q = math.floor((x - W / 2) / (34 * z)); c = cols[(q + r) % 2]; cv.put(x, y, mix(c, '#C3CBD6', 0.1) if (x * 7 + y * 13) % 23 == 0 else c)
    for y in range(156, H): d = (y - 156) // 2; [light(cv, 78 + d + i * 35, y, 28, 1, 0.13, '#FFF1D0') for i in range(4)]
    # 긴 회의 탁자(윗면 y 125 = 어른 허리)와 뒤쪽 의자
    def seat(x): cv.rect(x, 112, 15, 15, '#2E3450'); cv.rect(x + 1, 111, 13, 1, '#5A6488'); cv.rect(x + 2, 114, 11, 9, '#3E4668'); cv.vline(x, 113, 125, '#5A6488'); cv.rect(x + 1, 131, 14, 3, '#2E3450'); cv.rect(x + 6, 134, 3, 12, '#6E7A90'); cv.hline(x + 1, x + 13, 147, '#2E3450'); cv.put(x + 1, 148, '#1E1A2E'); cv.put(x + 13, 148, '#1E1A2E')
    seat(112); seat(326)
    dark(cv, 148, 129, 164, 21, 0.35, '#232A44'); dark(cv, 146, 151, 168, 4, 0.4, '#232A44')
    cv.rect(148, 125, 164, 4, '#B98A5E'); cv.hline(148, 311, 125, '#E8C492'); cv.hline(148, 311, 128, '#6E4636'); cv.rect(158, 129, 144, 5, '#8A6248'); cv.hline(158, 301, 133, '#6E4636')
    for lx in (156, 299): cv.rect(lx, 129, 5, 20, '#7C889C'); cv.vline(lx, 129, 148, '#C3CBD6'); cv.rect(lx - 3, 148, 11, 2, '#4C566E')
    for (x, w) in [(170, 14), (196, 18), (238, 16), (268, 14)]: cv.rect(x, 123, w, 2, '#FFF6E5'); cv.hline(x + 1, x + w, 124, '#D6D2C4'); cv.put(x + 2, 123, '#5A86C0')
    return cv


# ───────── 하굣길 ─────────
def wall(cv, x, top, w, col, seed, bot=FLOOR):
    """벽: 위 처마 그늘, 가운데 바탕, 아래 때 탄 띠. 흙손 자국 몇 군데"""
    r = random.Random(seed); cv.rect(x, top, w, bot - top, col)
    for i in range(4): cv.rect(x, top + i * 3, w, 3, mix(col, '#4A3050', 0.42 - i * 0.1))
    for _ in range(w * (bot - top) // 260): px, py, n = x + r.randint(1, w - 9), r.randint(top + 12, bot - 14), r.randint(3, 7); cv.hline(px, px + n, py, mix(col, '#FFE6C0', 0.16)); cv.hline(px + 1, px + n + 1, py + 1, mix(col, '#4A3050', 0.12))
    for px in range(x, x + w): h = 6 + int(2 * math.sin(px * 0.31 + seed) + 2 * math.sin(px * 0.11)); cv.rect(px, bot - h, 1, h, mix(col, '#4A3050', 0.28))
    cv.vline(x, top, bot - 1, mix(col, '#FFE6C0', 0.3)); cv.vline(x + w - 1, top, bot - 1, mix(col, '#2E2447', 0.45))


def tiles(cv, x, y, w, rows=3, col='#5C4A70'):
    """기와: 골이 진 지붕 줄 + 처마 끝"""
    lo, hi = mix(col, '#1E1A2E', 0.45), mix(col, '#F2A88C', 0.4)
    for r in range(rows):
        yy = y + r * 4; o = (rows - r) * 2
        for px in range(x + o, x + w - o): k = (px + r * 3) % 6; cv.put(px, yy, hi if k in (2, 3) else col); cv.put(px, yy + 1, col if k else lo); cv.put(px, yy + 2, col if 0 < k < 5 else lo); cv.put(px, yy + 3, lo)
    cv.rect(x, y + rows * 4, w, 2, lo); cv.hline(x, x + w - 1, y + rows * 4 - 1, hi)


def win(cv, x, y, w, h, lit=True, cur='#E2B07A', seed=0):
    """창: 틀·깊이 그늘·커튼·불빛"""
    cv.rect(x - 2, y - 2, w + 4, h + 4, '#4A2F3E'); cv.rect(x - 1, y - 1, w + 2, h + 2, '#D9B08E'); g = ['#F7C77E', '#FBDD98'] if lit else ['#3E4470', '#565C8C']
    cv.rect(x, y, w, h, g[0]); cv.rect(x, y + h // 2, w, h - h // 2, g[1]) if lit else [cv.line(x + 3 + i, y + h - 2, x + 3 + i + h // 2, y + h // 2 - 1, g[1]) for i in (0, 1, 5)]
    if lit:
        for i in range(0, max(3, w // 4)): cv.vline(x + i, y, y + h - 1, [cur, mix(cur, '#8A5A3E', 0.35)][i % 2]); cv.vline(x + w - 1 - i, y, y + h - 1, [cur, mix(cur, '#8A5A3E', 0.35)][i % 2])
    cv.vline(x + w // 2, y, y + h - 1, '#8A5A56'); cv.hline(x, x + w - 1, y + h // 2 - 1, '#8A5A56'); cv.hline(x, x + w - 1, y, '#8A5A56'); cv.rect(x - 3, y + h + 1, w + 6, 2, '#EBC09A'); cv.hline(x - 3, x + w + 2, y + h + 3, '#5E3E50')


def awning(cv, x, y, w, a, b, h=9):
    for px in range(x, x + w):
        c = a if (px - x) // 6 % 2 == 0 else b
        for r in range(h): cv.put(px, y + r, mix(c, '#FFF1D0', 0.25) if r < 2 else mix(c, '#3A2A4A', 0.25) if r > h - 4 else c)
        if (px - x) % 6 not in (0, 5): cv.put(px, y + h, mix(c, '#3A2A4A', 0.35))
    dark(cv, x, y + h + 1, w, 4, 0.35)


def bush(cv, x, y, rs, col='#5E7E5A'):
    lo, hi = mix(col, '#22203A', 0.5), mix(col, '#F2C98A', 0.4)
    for dx, dy, r in rs: disc(cv, x + dx, y + dy, r, lo)
    for dx, dy, r in rs: disc(cv, x + dx - 1, y + dy - 1, r - 2, col)
    for dx, dy, r in rs: [cv.put(x + dx - r // 2 + i * 2, y + dy - r // 2 - (i % 2), hi) for i in range(max(1, r // 2))]


def st_main():
    W = 640; cv = Canvas(W, H); rnd = random.Random(9)
    # 인도: 세 줄로 넓어지는 보도블록(주인공은 이 선만 밟음), 가운데 줄은 노란 점자블록
    cv.rect(0, FLOOR, W, 26, '#A87C80'); cv.hline(0, W - 1, FLOOR, '#DDB096')
    for (y, h, bw, off) in [(FLOOR + 1, 6, 12, 0), (FLOOR + 8, 8, 12, 6), (FLOOR + 17, 8, 16, 3)]:
        for i, x in enumerate(range(-off, W, bw)):
            t = '#C49A58' if y == FLOOR + 8 else rnd.choice(['#A87C80', '#A87C80', '#9E7278', '#B4888A']); cv.rect(x, y, bw - 1, h, t); cv.hline(x, x + bw - 2, y, mix(t, '#FFE0B8', 0.28)); cv.vline(x + bw - 1, y, y + h - 1, '#6E4C60')
            if y == FLOOR + 8: [cv.put(x + 2 + a * 3, y + 2 + b * 2, '#E6C27E') for a in range(3) for b in range(3)]
        cv.hline(0, W - 1, y + h, '#6E4C60')
    cv.rect(0, FLOOR + 26, W, 3, '#C9A092'); cv.hline(0, W - 1, FLOOR + 26, '#EBC7AC'); [cv.vline(x, FLOOR + 26, FLOOR + 28, '#8A6470') for x in range(20, W, 44)]
    cv.rect(0, FLOOR + 29, W, H - FLOOR - 29, '#463A58'); cv.hline(0, W - 1, FLOOR + 29, '#2E2644'); [cv.put(rnd.randint(0, W - 1), rnd.randint(FLOOR + 31, H - 1), '#574A6A') for _ in range(260)]
    for x in range(8, W, 48): cv.rect(x, H - 6, 24, 2, '#D9B98A')
    # 1) 문구점(0~150): 두 층, 줄무늬 차양, 물건이 보이는 진열창
    wall(cv, 0, 40, 150, '#C08E7C', 1); tiles(cv, -4, 27, 160, 3)
    win(cv, 20, 56, 26, 18, True, '#D98E7E'); win(cv, 100, 56, 26, 18, False)
    cv.rect(6, 82, 138, 12, '#4A2C34'); cv.rect(7, 83, 136, 10, '#3F6A5E'); cv.hline(7, 142, 83, '#6E9A84')                    # 간판: 연필·공책·지우개·별·자
    cv.rect(16, 87, 14, 3, '#F2C94C'); cv.rect(30, 87, 3, 3, '#F4D9B8'); cv.put(33, 88, '#33284F'); cv.rect(13, 87, 3, 3, '#E08A8A'); cv.rect(48, 85, 9, 7, '#FFF3D6'); cv.vline(50, 85, 91, '#C2483E'); cv.rect(72, 86, 9, 5, '#E9E4DC'); cv.rect(72, 86, 4, 5, '#5F8FB0')
    for dx, w in [(0, 1), (-1, 3), (-3, 7), (-2, 5), (-3, 2), (2, 2)][:4]: cv.hline(98 + dx, 98 + dx + w - 1, 85 + [0, -1, -3, -2].index(dx) if dx else 85, '#F7DFA0')
    cv.rect(116, 86, 20, 4, '#E2B04E'); [cv.vline(118 + i * 3, 86, 87, '#6B4A40') for i in range(6)]
    awning(cv, 4, 95, 142, '#C2574A', '#FFEBCB')
    cv.rect(12, 108, 74, 34, '#4A2C34'); cv.rect(13, 109, 72, 32, '#7A5448'); cv.rect(14, 110, 70, 30, '#F2C98A'); cv.rect(14, 110, 70, 8, '#D9A06A'); cv.rect(14, 124, 70, 2, '#8E5E44')
    for i, c in enumerate(['#C2574A', '#5F8FB0', '#7FA67A', '#E2B04E', '#8E7FB0', '#D98E7E', '#5F8FB0', '#C2574A']): book(cv, 17 + i * 4, 124 - 8 - (i % 3), 4, 8 + i % 3, c)
    disc(cv, 58, 118, 5, '#D9685E'); cv.vline(58, 113, 123, '#FFF3D6'); cv.rect(68, 114, 12, 10, '#5F8FB0'); cv.rect(70, 116, 8, 5, '#CFE3EA')                                                                                          # 공, 필통 상자
    disc(cv, 24, 133, 5, '#A8744E'); disc(cv, 20, 129, 2, '#A8744E'); disc(cv, 28, 129, 2, '#A8744E'); cv.put(22, 132, '#2E2447'); cv.put(26, 132, '#2E2447'); cv.rect(23, 134, 3, 2, '#F1D2A8')                                              # 곰 인형
    [cv.rect(38 + i * 6, 130 + (i % 2) * 2, 4, 9 - (i % 2) * 2, c) for i, c in enumerate(['#7FA67A', '#FFF3D6', '#D98E7E', '#5F8FB0'])]; cv.rect(66, 129, 14, 10, '#8E7FB0'); cv.rect(68, 131, 10, 3, '#F7DFA0')
    for i in range(16): cv.put(70 - i // 2, 111 + i, '#FBE3B4'); cv.put(71 - i // 2, 111 + i, '#FBE3B4')
    cv.vline(49, 110, 139, '#7A5448'); cv.rect(10, 142, 78, 8, '#8A6260'); cv.hline(10, 87, 142, '#D9B08E')
    cv.rect(94, 96 + 10, 30, 44, '#4A2C34'); cv.rect(96, 108, 26, 42, '#6E4438'); cv.rect(98, 110, 22, 28, '#F2C98A'); cv.rect(98, 110, 22, 6, '#D9A06A'); cv.rect(98, 141, 22, 7, '#5A3630'); cv.rect(104, 118, 10, 6, '#FFF3D6'); cv.hline(106, 111, 120, '#C2574A'); cv.vline(118, 124, 129, '#E2B04E')   # 문
    cv.rect(128, 122, 18, 28, '#33284F'); cv.rect(129, 123, 16, 26, '#C2574A'); cv.rect(130, 125, 14, 11, '#CFE3EA'); [cv.rect(131 + (i * 5) % 12, 130 + (i * 3) % 6, 2, 2, c) for i, c in enumerate(['#E2B04E', '#7FA67A', '#D9685E', '#5F8FB0', '#8E7FB0', '#E2B04E'])]; cv.rect(134, 139, 6, 5, '#7A2E34'); cv.put(142, 140, '#F7DFA0'); cv.hline(129, 144, 123, '#E48A70')  # 뽑기 기계
    # 2) 문 닫은 분식집(150~270): 셔터, 벽보, 배관, 실외기
    wall(cv, 150, 54, 120, '#857A94', 2); cv.rect(147, 50, 126, 5, '#5A4A68'); cv.hline(147, 272, 50, '#C08E94'); cv.rect(160, 66, 100, 15, '#33284F'); cv.rect(161, 67, 98, 13, '#D9A860'); cv.hline(161, 258, 67, '#F2CF90')
    cv.rect(172, 71, 16, 6, '#C2574A'); cv.rect(171, 70, 18, 2, '#8E3A3A'); [cv.put(174 + i * 5, 68 + (i % 2), '#FFF3D6') for i in range(3)]; [disc(cv, 206 + i * 8, 73, 3, '#FFF3D6') for i in range(3)]; cv.rect(202, 73, 26, 1, '#8E6044'); cv.rect(238, 70, 12, 7, '#FFF3D6'); cv.rect(239, 73, 10, 3, '#C2574A')      # 떡볶이·어묵꼬치·그릇
    cv.rect(160, 88, 90, 62, '#3E3A58'); cv.rect(160, 88, 90, 7, '#6A6484'); cv.hline(160, 249, 88, '#9A92AE')
    for y in range(95, FLOOR - 3, 4): cv.rect(162, y, 86, 3, '#7C7896'); cv.hline(162, 247, y, '#A19BB4'); cv.hline(162, 247, y + 3, '#565270')
    cv.rect(162, FLOOR - 4, 86, 4, '#565270'); cv.rect(201, FLOOR - 6, 9, 3, '#33284F'); dark(cv, 162, 95, 86, 7, 0.35)
    cv.rect(180, 108, 17, 22, '#FFF3D6'); cv.rect(182, 111, 13, 8, '#7FA67A'); [cv.hline(182, 193 - i * 2, 122 + i * 2, '#A89A9A') for i in range(3)]; cv.rect(202, 112, 14, 17, '#F7DFA0'); disc(cv, 209, 119, 4, '#C2574A'); cv.put(180, 108, '#C2483E'); cv.put(215, 112, '#C2483E'); cv.rect(213, 126, 3, 3, '#7C7896')
    cv.rect(254, 56, 3, 94, '#5A5674'); cv.vline(254, 56, 149, '#A19BB4'); [cv.rect(253, y, 5, 2, '#403C5A') for y in (72, 100, 128)]; cv.rect(258, 128, 11, 22, '#4A4664'); cv.rect(259, 129, 9, 12, '#B0AAB8'); disc(cv, 263, 135, 3, '#5A5674'); cv.put(263, 135, '#B0AAB8')
    # 3) 담장 너머 감나무(270~390)
    for (x0, y0, x1, y1, w) in [(330, 102, 331, 74, 4), (331, 82, 314, 64, 2), (332, 78, 350, 60, 2), (331, 76, 330, 52, 2)]: cv.line(x0, y0, x1, y1, '#4A3038', w)
    bush(cv, 330, 62, [(-26, 6, 10), (-12, -2, 13), (6, -8, 14), (22, 0, 12), (30, 10, 8), (-2, 10, 12), (14, 12, 10)], '#8A7A4A')
    for (dx, dy) in [(-24, 4), (-15, -6), (-6, 8), (3, -12), (10, 2), (20, -5), (27, 9), (16, 14), (-14, 12)]: disc(cv, 330 + dx, 62 + dy, 2, '#E07E3A'); cv.put(329 + dx, 61 + dy, '#FBC98A'); cv.put(330 + dx, 59 + dy, '#4E5A3A')
    cv.rect(270, 104, 120, 46, '#9A5A54'); r2 = random.Random(4)
    for r, y in enumerate(range(104, FLOOR, 5)):
        for x in range(270 - (r % 2) * 5, 390, 10):
            c = r2.choice(['#9A5A54', '#A6645A', '#8E504E', '#9A5A54', '#B07062']); [cv.rect(max(270, x), y, min(390, x + 9) - max(270, x), 4, c)]; cv.hline(max(270, x), min(389, x + 8), y, mix(c, '#FFD8B0', 0.18)); cv.vline(x + 9, y, y + 3, '#74424A') if 270 <= x + 9 < 390 else None
        cv.hline(270, 389, y + 4, '#74424A')
    for y in range(FLOOR, FLOOR + 5): cv.hline(270, 389, y, '#DDB096' if y == FLOOR else '#A87C80')  # 벽돌이 인도로 넘친 줄 되돌림
    for x in range(264, 392, 12): cv.vline(x + 11, FLOOR + 1, FLOOR + 5, '#6E4C60') if 270 <= x + 11 < 390 else None
    cv.hline(270, 389, FLOOR + 1, '#B78F8C')
    tiles(cv, 266, 96, 128, 2, '#6A5478'); dark(cv, 270, 106, 120, 4, 0.35)
    for px in range(352, 390):  # 담쟁이
        L = int(12 + 9 * math.sin(px * 0.35) + 6 * math.sin(px * 0.13)); [cv.put(px, 100 + y, ['#4A6650', '#5E7E5A', '#39503F'][(px * 2 + y * 3) % 5 % 3]) for y in range(max(4, L)) if (px * 7 + y * 5) % 9]
    for (x, k) in [(280, 0), (298, 1), (320, 0)]: pot(cv, x, FLOOR, '#6E8E5A', k)
    # 4) 이층집(390~548): 빨래 널린 난간, 불 켜진 창, 기와 대문
    wall(cv, 390, 34, 136, '#C79A7C', 5); tiles(cv, 385, 20, 146, 3, '#7A4C5C')
    win(cv, 402, 48, 34, 22, True, '#D9A06A'); win(cv, 478, 48, 30, 22, False); cv.rect(394, 78, 128, 3, '#EBC09A'); cv.hline(394, 521, 81, '#6E4A56'); [cv.vline(x, 70, 78, '#6E4A56') for x in range(396, 522, 6)]; cv.hline(394, 521, 69, '#8E6468'); dark(cv, 390, 82, 136, 4, 0.3)
    cv.line(440, 62, 476, 62, '#5E3E50'); cv.rect(444, 63, 9, 11, '#5F8FB0'); cv.rect(442, 63, 13, 4, '#5F8FB0'); cv.rect(457, 63, 7, 9, '#FFF3D6'); cv.rect(467, 63, 3, 8, '#D9685E'); cv.rect(471, 63, 3, 8, '#D9685E')
    cv.rect(446, 92, 34, 58, '#4A2C34'); tiles(cv, 440, 84, 46, 2, '#6A5478'); cv.rect(449, 96, 28, 54, '#4E6A66'); [cv.rect(451 + i * 13, 100, 11, 48, '#5F807A') for i in range(2)]; [cv.rect(453 + i * 13, y, 7, 18, '#4E6A66') for i in range(2) for y in (104, 126)]; cv.vline(462, 96, 149, '#33463F'); cv.rect(459, 122, 2, 4, '#E2B04E'); cv.rect(465, 122, 2, 4, '#E2B04E')
    cv.rect(483, 106, 6, 9, '#C2574A'); cv.rect(484, 108, 4, 1, '#FFF3D6'); win(cv, 494, 100, 26, 24, True, '#8FA88A'); win(cv, 400, 100, 34, 22, False); cv.rect(396, 126, 42, 6, '#8E5E44'); [disc(cv, 400 + i * 7, 124 - i % 2, 3, '#5E7E5A') for i in range(6)]; [cv.put(400 + i * 7, 122 - i % 2, ['#E48A70', '#F7DFA0'][i % 2]) for i in range(6)]
    cv.rect(406, 136, 20, 14, '#6B5A7A'); cv.rect(406, 136, 20, 3, '#8E7E9E'); cv.rect(430, 140, 10, 10, '#B0785A'); cv.hline(430, 439, 140, '#D9A47E')
    cv.rect(526, 104, 20, 46, '#8A6A78'); cv.rect(526, 104, 20, 2, '#C08E94'); dark(cv, 526, 106, 20, 3, 0.35); [cv.hline(526, 545, y, '#765868') for y in range(114, FLOOR, 9)]  # 집과 골목 사이 낮은 담
    # 5) 좁은 골목 입구(548~588): 양옆 벽 사이로 계단이 올라가고 끝에 외등 하나
    cv.rect(546, 30, 44, FLOOR - 30, '#2A2344')
    for i in range(6): cv.rect(549 + i * 2, 36 + i * 8, 38 - i * 4, FLOOR - 36 - i * 8, mix('#2A2344', '#6A4A74', i / 6))
    cv.rect(561, 84, 16, 40, '#A8666E'); cv.rect(561, 84, 16, 12, '#7A5078'); cv.rect(563, 104, 5, 20, '#5A3E60'); cv.rect(570, 98, 7, 26, '#6A486A')
    for i in range(7): w = 38 - i * 3; cv.rect(568 - w // 2, 146 - i * 4, w, 4, mix('#8A6478', '#C08A80', i / 7)); cv.hline(568 - w // 2, 567 + w // 2, 146 - i * 4, '#D9A48E'); cv.hline(568 - w // 2, 567 + w // 2, 149 - i * 4, '#5A3E60')
    cv.rect(572, 90, 5, 2, '#2A2344'); cv.rect(571, 92, 4, 4, '#FBE3A6'); [light(cv, 573 - r, 94 - r, 2 * r, 2 * r, 0.14) for r in (9, 6, 4)]
    # 6) 모퉁이 집(588~640)
    wall(cv, 588, 44, 52, '#8E7488', 7); tiles(cv, 584, 32, 62, 3, '#4E4470'); win(cv, 600, 62, 28, 20, True, '#C98E9E'); cv.rect(596, 98, 38, 52, '#5A4A68'); cv.rect(598, 100, 34, 50, '#6E5A78'); [cv.vline(x, 100, 149, '#5A4A68') for x in range(604, 632, 6)]; cv.rect(590, 134, 8, 16, '#4E6A66')
    # 전봇대와 전깃줄(담장 앞), 가로등(x 528)
    cv.rect(268, 16, 5, FLOOR - 16, '#5E5470'); cv.vline(268, 16, FLOOR - 1, '#9A8CA0'); cv.vline(272, 16, FLOOR - 1, '#3E3654'); cv.rect(256, 22, 30, 3, '#4A4060'); [cv.rect(x, 19, 2, 3, '#CFC4C8') for x in (258, 264, 276, 282)]; cv.rect(262, 34, 8, 13, '#6E6A86'); cv.vline(262, 34, 46, '#A19BB4'); cv.rect(268, 118, 5, 2, '#E2B04E'); cv.rect(268, 122, 5, 2, '#E2B04E'); cv.rect(268, 126, 5, 2, '#E2B04E')
    for (x0, x1, ya, yb, sg) in [(0, 258, 14, 19, 8), (283, 526, 19, 36, 9), (0, 264, 20, 20, 9)]:
        for x in range(x0, x1): t = (x - x0) / (x1 - x0); cv.put(x, int(ya + (yb - ya) * t + sg * 4 * t * (1 - t)), '#33284F')
    cv.rect(526, 42, 4, FLOOR - 42, '#4A4664'); cv.vline(526, 42, FLOOR - 1, '#8E88A6'); cv.rect(524, 142, 8, 8, '#3A3654'); cv.hline(524, 531, 142, '#8E88A6'); cv.rect(521, 38, 14, 3, '#3A3654'); cv.rect(523, 36, 10, 2, '#5A5674'); cv.rect(523, 41, 10, 5, '#FBE3A6'); cv.rect(525, 42, 6, 3, '#FFF9EA'); cv.rect(530, 84, 16, 2, '#4A4664'); cv.hline(530, 545, 84, '#8E88A6')
    for i in range(3): light(cv, 516 - i * 4, 40 - i * 3, 24 + i * 8, 14 + i * 7, 0.1, '#FFD890')
    for _ in range(34): x, y = rnd.randint(280, W - 6), rnd.randint(FLOOR + 2, FLOOR + 24); c = rnd.choice(['#C8743E', '#D9A84E', '#A8583E']); cv.hline(x, x + 2, y, c); cv.put(x + 1, y - 1, mix(c, '#FFF1D0', 0.4))  # 낙엽
    return cv


if __name__ == '__main__':
    from PIL import Image
    for n, f in (('bg_cls_room', cls_room), ('bg_st_main', st_main), ('bg_meet_room', meet_room)):
        im = f().image(); bg = Image.new('RGBA', im.size, (201, 102, 108, 255)); bg.alpha_composite(im); bg.resize((im.width * 3, im.height * 3), 0).convert('RGB').save(f'/tmp/t/{n}_new.png')
