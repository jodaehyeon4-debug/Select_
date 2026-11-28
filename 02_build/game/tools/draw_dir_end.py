#!/usr/bin/env python3
"""cut.6 「되감긴 시계, 다시 걷는 아침」 + 현실 엔딩(real.end.*) 도트 — Claude 손 도트.
배경: 5호차 계기판 회중시계 클로즈업(bg_watch_close) · 녹는 눈길 3겹(bg_thaw_*, cut.5 눈길과 같은 모양을 새벽 연보라·금빛으로) ·
      아침 방(bg_room_morning_* · bg_cut1_room_morning · bg_studio_morning — 밤 방 그림 함수를 아침 팔레트로 다시 그림) ·
      현관(bg_genkan) · 위에서 본 모둠 책상과 전지(bg_paper_top) / 회의 테이블과 제안서(bg_paper_top_a).
소품: 태엽 쥔 손(prop_wind_hand · prop_wind_hand_a, 4칸) · 위에서 본 손(prop_tophand_u 아래에서 / _d 위에서, 사람 6 × 3칸) ·
      작은 회중시계(prop_pocketwatch, 4칸 바늘 앞으로) · 보리차 컵(prop_teacup) · 귤 봉지(prop_tangerine).
축척: 발 줄 y 150, 문 54, 어린이 29 · 어른 36."""
import os, sys, json, math, random
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
from draw_dir_bg import grad, disc, bay, H, FLOOR, OUT
import draw_dir_bg2 as B2
import draw_dir_ch1 as C1
import draw_dir_cut5 as C5

FX = {}


def save(name, frames, fps=6, loop=True):
    strip(frames, os.path.join(OUT, name + '.png'))
    FX[name] = dict(fw=frames[0].w, fh=frames[0].h, n=len(frames), fps=fps, loop=loop, bubble=False)


# ───────── 아침 방: 밤 방 그림 함수를 아침 팔레트로 ─────────
RM = {'w0': '#B49A8E', 'w1': '#C8AE9C', 'w2': '#D9C2AC', 'w3': '#E8D6C0', 'fl0': '#6E5248', 'fl1': '#8A6A58', 'fl2': '#A6826A', 'fl3': '#BE9A7C',
      'wd0': '#6A4E46', 'wd1': '#8C6C5C', 'wd2': '#AC8A72', 'out': '#4A3A3E', 'sky': '#BFE3F2', 'L': '#FBE3A6', 'Lb': '#FFF6E5'}


def window_morning(cv, x, y, w, h):
    R = B2.R
    cv.rect(x - 3, y - 3, w + 6, h + 6, R['wd1'])
    grad(cv, x, y, w, h, ['#F8DDB0', '#E9D6CC', '#BFE3F2', '#9FD0F0'])        # 새벽 금빛 → 맑은 하늘(디더)
    for i in range(6):  # 건너편 아파트(아침 햇살 받은 벽)
        bx = x + 2 + i * (w // 6); cv.rect(bx, y + h - 18 + (i % 2) * 4, w // 6 - 2, 18, '#C9B8C8')
        cv.rect(bx, y + h - 18 + (i % 2) * 4, 1, 18, '#E8D6D0')
    disc(cv, x + 10, y + 9, 4, '#FFF6E5')                                          # 아침 해
    cv.vline(x + w // 2, y, y + h - 1, R['wd1']); cv.rect(x - 5, y + h + 3, w + 10, 3, R['wd2'])
    cv.rect(x - 8, y - 6, 6, h + 14, '#E8B48E'); cv.rect(x + w + 2, y - 6, 6, h + 14, '#E8B48E')   # 걷힌 커튼(살구색)
    cv.vline(x - 4, y - 6, y + h + 7, '#C98A6A'); cv.vline(x + w + 6, y - 6, y + h + 7, '#C98A6A')


def morning(fn, *a):
    old = dict(B2.R); oldw = (B2.window, C1.window)
    B2.R.update(RM); B2.window = window_morning; C1.window = window_morning
    try: return fn(*a)
    finally: B2.R.clear(); B2.R.update(old); B2.window, C1.window = oldw


def room_fg_morning():
    W = 520; cv = Canvas(W, H); c0 = '#5E4A48'
    cv.rect(0, H - 12, 30, 12, c0); cv.rect(470, H - 16, 50, 16, c0)
    return cv


# ───────── 녹는 눈길(cut.5 눈길 함수를 새벽 팔레트로 + 녹은 자리) ─────────
THAW = {'s0': '#6A6496', 's1': '#8C7AAA', 's2': '#B892B2', 's3': '#DCA8A8', 's4': '#F0C49C', 's5': '#F8DDB0',
        'm0': '#6E6A98', 'm1': '#8580A8', 'm2': '#A096B6', 'pole': '#5E5884',
        'w0': '#CBC2CC', 'w1': '#DED4D8', 'w2': '#EFE4DE', 'w3': '#FFF6E5', 'tie': '#B4A2A2', 'tie0': '#9C8A8C', 'dr': '#BCAEB4'}


def thaw(fn, melt=0):
    old = dict(C5.SN); C5.SN.update(THAW)
    try: cv = fn()
    finally: C5.SN.clear(); C5.SN.update(old)
    if melt:  # 눈이 녹아 드러난 흙·풀 자리(디더 웅덩이)
        rnd = random.Random(melt)
        for _ in range(9):
            cx, cy, rx = rnd.randrange(cv.w), rnd.randrange(156, 186), rnd.randrange(6, 16)
            for y in range(cy - 3, cy + 4):
                for x in range(cx - rx, cx + rx):
                    d = ((x - cx) / rx) ** 2 + ((y - cy) / 3.5) ** 2
                    if d < 1 and bay(x % cv.w, y) < 1.1 - d: cv.put(x % cv.w, y, '#9A8478' if d > 0.45 else '#7E8A6A')
    return cv


# ───────── 5호차 계기판 회중시계 클로즈업(바늘은 장면이 그림) ─────────
WC = {'d0': '#2A1E24', 'd1': '#3E2C2C', 'd2': '#5C4038', 'd3': '#7A5646', 'b0': '#7E5A2E', 'b1': '#B0823E', 'b2': '#D9A84E', 'b3': '#F2CE7A',
      'f0': '#E6D8BC', 'f1': '#F4EAD2', 'f2': '#FFF6E5', 'tk': '#3A3150', 'gl': '#BFD2F0'}


def watch_close():
    W = 384; cv = Canvas(W, H); cx, cy = 192, 112   # 검수 v3: 고리가 레터박스에 잘리지 않게 아래로
    grad(cv, 0, 0, W, H, [WC['d0'], WC['d1'], WC['d1'], WC['d2']])          # 계기판 나무
    for y in range(8, H, 22): cv.hline(0, W - 1, y, WC['d0'])
    rnd = random.Random(7)
    for _ in range(60): x, y = rnd.randrange(W), rnd.randrange(H); cv.hline(x, x + rnd.randrange(3, 9), y, WC['d2'])
    for y in range(H):   # 검수 v4: 나뭇결 변주(굽이치는 결 줄) + 가장자리 픽셀 디더 비네팅
        for x in range(W):
            if (y + int(3 * math.sin(x / 23 + y / 40))) % 11 == 0 and bay(x, y) < 0.5: cv.put(x, y, WC['d2'])
            e = max(abs(x - W / 2) / (W / 2), abs(y - H / 2) / (H / 2)); f = max(0, (e - 0.72) / 0.28) * 0.7
            if bay(x, y) < f: cv.put(x, y, WC['d0'])
    for (x, y) in [(40, 40), (344, 40), (40, 168), (344, 168)]: disc(cv, x, y, 3, WC['b1']); cv.put(x - 1, y - 1, WC['b3'])   # 놋쇠 나사
    # 태엽 꼭지(위) + 고리
    cv.rect(cx - 5, cy - 72, 11, 10, WC['b1']); cv.hline(cx - 5, cx + 5, cy - 72, WC['b3'])
    for x in range(cx - 5, cx + 6, 2): cv.vline(x, cy - 71, cy - 63, WC['b0'])
    cv.rect(cx - 3, cy - 63, 7, 4, WC['b2'])
    for a in range(0, 360, 4):
        r = 10; x = cx + r * math.cos(math.radians(a)); y = cy - 82 + r * math.sin(math.radians(a)) * 0.8
        cv.put(round(x), round(y), WC['b2']); cv.put(round(x), round(y) + 1, WC['b0'])
    # 몸통(놋쇠 테 3겹) + 문자판
    disc(cv, cx, cy, 60, WC['b0']); disc(cv, cx, cy, 58, WC['b1']); disc(cv, cx, cy, 55, WC['b2']); disc(cv, cx, cy, 52, WC['b1'])
    for a in range(200, 300, 3): r = 57; cv.put(round(cx + r * math.cos(math.radians(a))), round(cy + r * math.sin(math.radians(a))), WC['b3'])
    disc(cv, cx, cy, 49, WC['f0']); disc(cv, cx, cy, 47, WC['f1'])
    for y in range(cy - 47, cy + 48):   # 문자판 위쪽이 밝게(디더)
        for x in range(cx - 47, cx + 48):
            if (x - cx) ** 2 + (y - cy) ** 2 < 46 * 46 and y < cy - 10 and bay(x, y) < (cy - 10 - y) / 60: cv.put(x, y, WC['f2'])
    for i in range(60):
        a = math.radians(i * 6 - 90); big = i % 5 == 0; r0 = 40 if big else 43
        for r in range(r0, 46): cv.put(round(cx + r * math.cos(a)), round(cy + r * math.sin(a)), WC['tk'])
        if big: cv.put(round(cx + 39 * math.cos(a)), round(cy + 39 * math.sin(a)), WC['b0'])
    # 노란 5호차 표식(문자판 아래)
    # 검수 v4: 투박한 노란 사각형 → 작은 광차(윗면 빛·아래 그늘·창 둘·바퀴 둘+굴대 빛·레버)
    cv.rect(cx - 8, cy + 18, 16, 6, '#F7C77E'); cv.hline(cx - 8, cx + 7, cy + 18, '#FBE3A6'); cv.hline(cx - 8, cx + 7, cy + 23, '#D9944E'); cv.vline(cx + 7, cy + 18, cy + 23, '#D9944E')
    cv.rect(cx - 6, cy + 19, 4, 2, '#5E6E9A'); cv.rect(cx + 2, cy + 19, 4, 2, '#5E6E9A'); cv.put(cx - 6, cy + 19, '#9FD0F0'); cv.put(cx + 2, cy + 19, '#9FD0F0')
    for bx in (cx - 5, cx + 4): cv.rect(bx - 1, cy + 24, 3, 3, WC['tk']); cv.put(bx, cy + 25, WC['b3'])
    cv.vline(cx, cy + 14, cy + 17, WC['tk']); cv.put(cx, cy + 13, '#D8343A'); cv.put(cx - 1, cy + 21, WC['tk']); cv.put(cx, cy + 21, WC['tk'])
    cv.hline(cx - 10, cx + 9, cy + 27, WC['b0'])
    # 유리 반사(비스듬한 두 줄)
    for i in range(18): cv.put(cx - 30 + i, cy - 34 + i // 2, WC['f2']); cv.put(cx - 27 + i, cy - 36 + i // 2, WC['gl'])
    return cv


def wind_hand(adult):
    """태엽 꼭지를 쥔 손(4칸: 손가락이 꼭지를 감고 앞으로 비틂). 34×28, 꼭지 자리 = (17, 6)."""
    sleeve = ('P', 'p') if adult else ('G', 'g')   # 어른 남색 코트 소매 / 어린이 연회색 맨투맨
    fr = []
    for k in range(4):
        c = Canvas(34, 28)
        tw = [0, 1, 2, 1][k]
        # 소매(아래에서 올라옴) + 손목
        c.rect(19 + tw, 18, 12, 10, sleeve[0]); c.rect(19 + tw, 18, 12, 2, sleeve[1]); c.vline(30 + tw, 18, 27, sleeve[1])
        if not adult: c.rect(19 + tw, 25, 12, 1, 'M')                      # 목도리 끝이 살짝(어린이)
        c.rect(20 + tw, 13, 9, 6, 'S'); c.hline(20 + tw, 28 + tw, 18, 's')
        # 엄지(꼭지 옆) + 검지·중지(꼭지를 감음)
        c.rect(13 + tw, 7, 4, 7, 'S'); c.put(13 + tw, 7, 's')
        for j, fx in enumerate((18, 21, 24)):
            fy = 5 + (j == 1) - (k == 2 and j == 0)
            c.rect(fx + tw, fy, 3, 9, 'S'); c.put(fx + tw + 2, fy + 8, 's'); c.put(fx + tw, fy, 'B' if j == 0 else 'S')
        c.outline('O'); fr.append(c)
    return fr


# ───────── 현관(토요일 아침) ─────────
GK = {'w0': '#C9AE98', 'w1': '#DCC4AC', 'w2': '#EAD8C0', 'tr': '#9A7A66', 'tl0': '#8E8A9A', 'tl1': '#A8A4B2', 'tl2': '#BEBAC6', 'dr0': '#7E4A38', 'dr1': '#A8684A', 'dr2': '#C28A62',
      'step': '#B08A6A', 'step0': '#7E5E4A', 'fl0': '#8A6A58', 'fl1': '#A6826A', 'fl2': '#BE9A7C', 'gl': '#FBE3A6', 'sh': '#6E5446'}


def genkan():
    W = 384; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [GK['w0'], GK['w1'], GK['w2'], GK['w2']])
    cv.rect(0, 0, W, 6, GK['tr']); cv.rect(0, 136, 220, 14, GK['w0']); cv.hline(0, 219, 136, GK['tr'])
    # 안쪽 마루(발 줄 150) — x 0~220, 문턱(3칸 높이) x 220, 현관 바닥 타일 x 224~
    B2.wood_floor(cv, 0, 220, [GK['fl0'], GK['fl1'], GK['fl1'], GK['fl2']], seed=71)
    for y in range(150, H):
        for x in range(224, W):
            c = GK['tl1'] if ((x // 12) + (y // 8)) % 2 else GK['tl2']
            if y % 8 == 0 or x % 12 == 0: c = GK['tl0']
            cv.put(x, y, c)
    cv.rect(218, 146, 8, 4, GK['step']); cv.hline(218, 225, 146, GK['w2']); cv.rect(218, 150, 8, H - 150, GK['step0'])   # 문턱
    # 현관문(54칸: y 96~150) x 300~334, 위 작은 유리창
    cv.rect(296, 92, 42, 58, GK['tr']); cv.rect(300, 96, 34, 54, GK['dr1']); cv.rect(302, 98, 30, 50, GK['dr2'])
    cv.rect(306, 102, 22, 12, GK['gl']); cv.vline(317, 102, 113, GK['dr1']); cv.rect(326, 124, 3, 6, '#F2CE7A')
    for y in (118, 136): cv.hline(304, 329, y, GK['dr1'])
    # 신발장(x 236~280, 높이 30) + 화분
    cv.rect(236, 120, 44, 30, GK['dr0']); cv.rect(238, 122, 40, 26, GK['dr1']); cv.vline(258, 122, 147, GK['dr0']); cv.put(255, 134, GK['gl']); cv.put(261, 134, GK['gl'])
    cv.rect(266, 110, 8, 10, '#C25B4E'); cv.rect(264, 102, 4, 8, '#7FA67A'); cv.rect(270, 100, 4, 10, '#4E6E52')
    # 안쪽 벽: 거울·액자·옷걸이
    cv.rect(120, 60, 24, 34, GK['tr']); cv.rect(122, 62, 20, 30, '#BFE3F2'); cv.line(126, 66, 136, 82, '#FFF6E5')
    cv.rect(40, 56, 30, 22, GK['tr']); cv.rect(42, 58, 26, 18, '#F4E6CC'); cv.rect(46, 64, 8, 8, '#8FB8B0'); cv.rect(56, 62, 8, 10, '#F2A65A')
    # 바닥 신발 두 켤레(현관)
    cv.rect(286, 146, 7, 3, '#5E6E9A'); cv.rect(294, 146, 7, 3, '#5E6E9A'); cv.rect(344, 146, 8, 3, '#7E3A3A'); cv.rect(353, 146, 8, 3, '#7E3A3A')
    return cv


# ───────── 위에서 본 책상과 전지 / 회의 테이블과 제안서 ─────────
TP = {'d0': '#7E5038', 'd1': '#A86E4A', 'd2': '#C9905E', 'd3': '#DDA874', 'pa0': '#E6DCC6', 'pa1': '#F4ECD8', 'pa2': '#FFF8EA', 'sh': '#5E3E2E'}


def paper_top():
    W = 400; cv = Canvas(W, H)
    for y in range(H):   # 책상 판(위에서 본 나뭇결 판자)
        for x in range(W):
            band = (y // 24) % 2; c = TP['d1'] if band else TP['d2']
            if y % 24 == 0: c = TP['d0']
            cv.put(x, y, c)
    rnd = random.Random(9)
    for _ in range(140): x, y = rnd.randrange(W), rnd.randrange(H); cv.hline(x, x + rnd.randrange(4, 14), y, TP['d0'] if rnd.random() < 0.5 else TP['d3'])
    # 큰 전지(x 96~304, y 22~170) + 그림자
    cv.rect(99, 25, 208, 148, TP['sh']); cv.rect(96, 22, 208, 148, TP['pa1'])
    for y in range(22, 170):
        for x in range(96, 304):
            if bay(x, y) < 0.08: cv.put(x, y, TP['pa2'])
    cv.hline(96, 303, 22, TP['pa2']); cv.vline(303, 22, 169, TP['pa0']); cv.hline(96, 303, 169, TP['pa0'])
    # 재민이의 큰 동네 그림(종이 위쪽 반, 칸을 넘쳐 그려 둠): 집·나무·길
    for (x, y, w, h, c, r) in [(112, 44, 18, 14, '#F2A65A', '#C25B4E'), (138, 40, 14, 18, '#9FD0F0', '#5A86C0'), (160, 46, 20, 12, '#F7C77E', '#C8743E'), (186, 42, 12, 16, '#E0A6A6', '#A86E7E')]:
        cv.rect(x, y, w, h, c); cv.line(x - 1, y, x + w // 2, y - 6, r); cv.line(x + w // 2, y - 6, x + w, y, r); cv.rect(x + w // 2 - 1, y + h - 5, 3, 5, '#5C4038')
    for x in range(104, 230): cv.put(x, 64 + int(2 * math.sin(x / 9)), '#8A7A6A')
    for (x, y) in [(214, 46), (226, 50), (206, 58)]: disc(cv, x, y, 4, '#7FA67A'); cv.put(x, y + 5, '#5C4038')
    # 서윤이의 꼼꼼한 설명 줄(종이 아래쪽)
    for i in range(6):
        y = 104 + i * 9; cv.hline(206, 206 + [70, 62, 74, 58, 66, 40][i], y, '#7E7890')
        cv.rect(202, y - 1, 2, 2, '#A86E7E')
    # 모둠 이름 칸(맨 아래)
    cv.rect(112, 150, 176, 14, TP['pa2']); cv.hline(112, 287, 150, '#ABA6AE'); cv.hline(112, 287, 163, '#ABA6AE')
    for x in (170, 229): cv.vline(x, 150, 163, '#ABA6AE')
    # 필통·색연필(종이 밖)
    cv.rect(320, 60, 40, 12, '#5E6E9A'); cv.rect(322, 62, 36, 8, '#7E8EBA')
    for i, c in enumerate(['#C25B4E', '#F7C77E', '#7FA67A', '#5A86C0']): cv.rect(322 + i * 6, 90, 3, 22, c); cv.put(323 + i * 6, 89, '#F4D9B8')
    cv.rect(40, 120, 30, 22, '#F7C77E'); cv.rect(42, 122, 26, 18, '#FBE3A6'); cv.vline(55, 122, 139, '#D9944E')   # 노란 「돌아보기 수첩」
    return cv


TA = {'t0': '#5E6474', 't1': '#727A8C', 't2': '#868EA0', 'pa1': '#F2F2EE', 'pa2': '#FFFFFF', 'pa0': '#D4D4D2', 'sh': '#454A58', 'tx': '#8A8E9E'}


def paper_top_a():
    W = 400; cv = Canvas(W, H)
    for y in range(H):
        for x in range(W):
            c = TA['t1'] if ((x + y // 3) // 40) % 2 else TA['t2']
            cv.put(x, y, c if bay(x, y) > 0.1 else TA['t0'])
    # 제안서 출력물 3장(나란히) + 메모지
    for i, x0 in enumerate((100, 170, 240)):
        cv.rect(x0 + 2, 32, 64, 128, TA['sh']); cv.rect(x0, 30, 64, 128, TA['pa1']); cv.hline(x0, x0 + 63, 30, TA['pa2']); cv.vline(x0 + 63, 30, 157, TA['pa0'])
        cv.rect(x0 + 6, 36, 30, 4, '#3E4A72')
        for j in range(12):
            y = 46 + j * 9; L = [48, 40, 52, 30, 46, 50, 36, 44, 52, 28, 40, 34][(j + i * 3) % 12]
            cv.hline(x0 + 6, x0 + 6 + L, y, TA['tx'])
    cv.rect(110, 110, 18, 6, '#F7C77E'); cv.rect(186, 70, 22, 16, '#9FD0F0'); cv.rect(248, 124, 24, 12, '#F5D6CF')   # 재민 현장 수정안 · 서윤 일정표 자리
    cv.rect(320, 40, 30, 40, '#2E2C3A'); cv.rect(322, 42, 26, 36, '#3E3C4C'); cv.vline(335, 42, 77, '#1E1A2E')   # 검은 「돌아보기 수첩」
    disc(cv, 60, 60, 9, '#E9E4DC'); disc(cv, 60, 60, 6, '#8A5A3E'); disc(cv, 352, 140, 9, '#E9E4DC'); disc(cv, 352, 140, 6, '#8A5A3E')  # 머그컵
    disc(cv, 46, 140, 3, '#B0B4BC'); cv.put(45, 139, '#E2E6EE')   # 500원 동전
    return cv


SLEEVES = [('G', 'g'), ('1', '2'), ('4', '5'), ('P', 'p'), ('#C9B48C', '#9A845E'), ('#7E8EBA', '#5E6E9A')]   # 주인공·재민·서윤 / 어른 주인공 코트·재민 베이지·서윤 블라우스


def top_hand(sl, kind):
    """위에서 본 손(아래에서 뻗어 옴) 20×34 — kind 0/1 지우개 문지르기 2칸, 2 연필 쥔 손. 손끝 = (10, 2)."""
    c = Canvas(20, 34); dx = 1 if kind == 1 else 0
    c.rect(5 + dx, 18, 11, 16, sl[0]); c.vline(15 + dx, 18, 33, sl[1]); c.hline(5 + dx, 15 + dx, 18, sl[1])
    c.rect(6 + dx, 9, 9, 10, 'S'); c.vline(14 + dx, 9, 18, 's')
    for j in range(4): c.rect(6 + dx + j * 2, 5 + (j in (1, 2)) * -1, 2, 5, 'S'); c.put(6 + dx + j * 2, 4 + (j in (1, 2)) * -1, 's')
    c.rect(3 + dx, 11, 3, 5, 'S')
    if kind < 2: c.rect(6 + dx, 1, 8, 5, '#F5D6CF'); c.hline(6 + dx, 13 + dx, 1, '#FFF6E5'); c.rect(6 + dx, 4, 8, 2, '#5A86C0')   # 지우개(흰 몸 + 파란 띠)
    else: c.line(10, 0, 13, 10, '#F7C77E'); c.put(10, 0, '#3A3150'); c.put(11, 1, '#E2B48E')                               # 노란 연필
    c.outline('O'); return c


def rot180(c):
    n = Canvas(c.w, c.h); n.px = {(c.w - 1 - x, c.h - 1 - y): v for (x, y), v in c.px.items()}; return n


def tophands():
    up = [top_hand(sl, k) for sl in SLEEVES for k in range(3)]
    save('prop_tophand_u', up, fps=6, loop=False); save('prop_tophand_d', [rot180(c) for c in up], fps=6, loop=False)


def pocketwatch():
    fr = []
    for k in range(4):   # 검수 v3: 받침대 위에 맞는 작은 크기(7×9)
        c = Canvas(9, 11); disc(c, 4, 6, 3, 'y'); disc(c, 4, 6, 2, 'L'); c.put(4, 1, 'y'); c.put(4, 2, 'y')
        c.put(4, 6, 'O'); c.put(4, 5, 'O')
        a = math.radians(k * 45 - 45); c.put(round(4 + 2 * math.cos(a)), round(6 + 2 * math.sin(a)), 'O')
        c.outline('O'); fr.append(c)
    save('prop_pocketwatch', fr, fps=1, loop=True)
    c = Canvas(7, 7); c.rect(1, 2, 5, 5, 'W'); c.rect(2, 3, 3, 3, '3'); c.put(6, 3, 'W'); c.put(6, 4, 'W'); c.outline('O'); save('prop_teacup', [c], fps=1, loop=False)
    c = Canvas(12, 11)
    c.rect(1, 2, 10, 9, '#E0BC96'); c.hline(1, 10, 2, '#C29C7E'); c.rect(2, 0, 3, 3, '#F2A65A'); c.rect(6, 0, 3, 3, '#F2A65A'); c.put(3, 0, '#7FA67A'); c.put(7, 0, '#7FA67A')
    c.outline('O'); save('prop_tangerine', [c], fps=1, loop=False)
    c = Canvas(6, 8); c.rect(1, 1, 4, 7, '#8A4A34'); c.rect(1, 3, 4, 3, '#F7C77E'); c.hline(1, 4, 1, '#C9B48C'); c.put(2, 4, '#C8743E'); c.vline(4, 2, 7, '#5C4038'); c.outline('O'); save('prop_can', [c], fps=1, loop=False)   # 따뜻한 캔커피(윤 팀장)


def bed_wall_clean():
    """검수(task 5): 침대 방 왼쪽 위 초록 옷 덩어리 → 벽 고리에 걸린 가는 이끼색 목도리 한 줄(정리)."""
    cv = B2.bed_wall()
    for y in range(56, 132):
        for x in range(18, 46):
            if cv.get(x, y) in ('#7FA67A', '#4E6E52', B2.R['wd2']): cv.put(x, y, None); cv.px.pop((x, y), None)
    # 벽지 다시 깔기(지운 자리)
    ref = B2.room_base(384)
    for y in range(56, 132):
        for x in range(18, 46):
            if (x, y) not in cv.px: cv.put(x, y, ref.get(x, y))
    cv.rect(30, 62, 4, 2, B2.R['wd2']); cv.put(31, 64, B2.R['wd2'])                 # 벽 고리
    for y in range(65, 88): cv.put(31 + (y > 80), y, '#7FA67A'); cv.put(32 + (y > 80), y, '#4E6E52')   # 걸린 목도리
    for x in (30, 32, 34): cv.put(x, 89, '#7FA67A')                                 # 술
    return cv


def main():
    tophands(); pocketwatch(); save('prop_wind_hand', wind_hand(False), fps=4, loop=False); save('prop_wind_hand_a', wind_hand(True), fps=4, loop=False)
    fx = json.load(open(os.path.join(OUT, 'fx.json'))); fx.update(FX)
    json.dump(fx, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    S = B2.save
    S('bg_room_morning_wall', morning(B2.room_night_wall), 1, meta); S('bg_room_morning_fg', room_fg_morning(), 1.2, meta)
    S('bg_cut1_room_morning', morning(C1.cut1_room), 1, meta); S('bg_studio_morning', morning(C1.studio_room), 1, meta)
    S('bg_thaw_far', thaw(C5.snow_far), 0.2, meta); S('bg_thaw_mid', thaw(C5.snow_mid, melt=3), 1, meta); S('bg_thaw_fg', thaw(C5.snow_fg), 1.4, meta)
    S('bg_watch_close', watch_close(), 1, meta); S('bg_genkan', genkan(), 1, meta)
    S('bg_paper_top', paper_top(), 1, meta); S('bg_paper_top_a', paper_top_a(), 1, meta)
    S('bg_bed_wall', bed_wall_clean(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('end art ok')


if __name__ == '__main__':
    main()
