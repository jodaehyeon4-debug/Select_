#!/usr/bin/env python3
"""어른판 cut.1 · cut.2 · cut.3 그림 + 어른판 검은 수첩.
cut.1: 자취방 책상 정면(bg_cut1_room_a) · 큰 노트북 정면(prop_screen_lap — 옆 디스크 트레이) · 니트 차림 어른 뒷모습(prop_heroback_a).
cut.2: 회사 탕비실 바닥 클로즈업(bg_cut2_floor_a, 블라인드 빛 줄무늬) · 반사(prop_reflect_a, 어른 얼굴) · 대걸레 끝(prop_mop_tip) ·
       사무실 복도 카펫(bg_cut2_hall_a) · 구두 걷기(prop_shoes_a).
cut.3: 회의실 유리 미닫이문(prop_glass_door, bg_meet_room 문 자리) · 어두운 회의실 저울판(bg_cut3_scale_a).
검은 수첩(어른판 대본 '검은 수첩'): prop_notebook_black(책상 위 4칸, 노란 prop_notebook 과 같은 칸 크기) ·
       prop_book_fall_black(눈밭 떨어지기 4칸) · prop_notebook_pick(바닥에서 줍기 4칸).
축척: 발 줄 y 150, 어른 36, 문 54. 소품은 fx.json 에, 배경은 bgs.json 에 더함(build_dir.js 마지막에 돌림)."""
import os, sys, json, math, random
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
from draw_dir_bg import _mix
from draw_dir_bg import grad, wood_floor, disc, bay, H, OUT
from draw_dir_bg2 import save as save_bg, R, window

META = json.load(open(os.path.join(OUT, 'fx.json')))
NB = '#2E2C3A'; NB1 = '#46435A'; NB2 = '#5E5A74'   # 검은 수첩 표지(먹색 + 모서리 빛)
PG = '#F4ECD8'                                     # 종이
SN = {'w2': '#DCE6F2', 'w3': '#F2F6FA'}            # 눈(draw_dir_cut5 와 같은 톤)


def save(name, frames, fps=6, loop=True):
    strip(frames, os.path.join(OUT, name + '.png'))
    META[name] = dict(fw=frames[0].w, fh=frames[0].h, n=len(frames), fps=fps, loop=loop, bubble=False)


# ───────── 검은 수첩 ─────────
def notebook_black():
    """책상 위 펼친 검은 수첩: 0 펼침 / 1 글씨 / 2 지움 / 3 지우개 가루. 10×5(노란 수첩과 같은 칸)."""
    fr = []
    for k in range(4):
        c = Canvas(10, 5)
        c.rect(0, 1, 10, 3, NB); c.hline(0, 9, 4, '#1E1A2E'); c.vline(5, 1, 3, NB1)
        c.rect(1, 1, 3, 2, PG); c.rect(6, 1, 3, 2, PG); c.put(0, 1, NB2)
        if k == 1: c.hline(6, 8, 2, 'o'); c.hline(1, 3, 2, 'o')
        if k == 2: c.hline(6, 8, 2, 'c'); c.hline(1, 3, 2, 'o')
        if k == 3: c.hline(1, 3, 2, 'o'); c.put(6, 2, 'c'); c.put(7, 0, 'C'); c.put(8, 0, 'C'); c.put(9, 1, 'C')
        fr.append(c)
    save('prop_notebook_black', fr, fps=2, loop=False)


def book_fall_black():
    """손에서 미끄러져 눈밭으로 떨어지는 검은 수첩(4칸, prop_book_fall 과 같은 자리). 14×20, 바닥 = 눈 표면(y 18)."""
    fr = []
    for (x, y, kind) in [(5, 3, 'tilt'), (6, 9, 'flip'), (5, 15, 'flat'), (5, 15, 'buried')]:
        c = Canvas(14, 20)
        if kind == 'tilt':
            for i in range(5): c.hline(x + i // 2, x + 3 + i // 2, y + i, NB)
            c.vline(x, y, y + 1, NB2); c.put(x + 5, y + 4, NB1)
        elif kind == 'flip':
            c.rect(x, y, 6, 3, NB); c.hline(x, x + 5, y + 2, NB1); c.put(x + 2, y, PG); c.put(x + 3, y, PG)
        else:
            c.rect(x, y + 1, 6, 2, NB); c.hline(x, x + 5, y + 2, NB1); c.put(x + 1, y + 1, NB2)
            c.hline(x - 2, x - 1, y + 3, SN['w3']); c.hline(x + 6, x + 8, y + 3, SN['w3'])
            if kind == 'buried':
                for i in (0, 2, 3, 5): c.put(x + i, y + 1, SN['w3'])
                c.put(x + 1, y, SN['w2']); c.put(x + 4, y, SN['w2'])
        c.outline('O')
        if kind == 'buried': c.hline(x - 2, x + 8, y + 3, SN['w2'])
        fr.append(c)
    save('prop_book_fall_black', fr, fps=10, loop=False)


def notebook_pick():
    """바닥(보도)에 떨어진 검은 수첩을 줍기: 0 닫힌 채 바닥 / 1 한쪽이 들림 / 2 손 높이로 들림(세움) / 3 먼지 털기. 12×16, 바닥 = y 15."""
    fr = []
    for k in range(4):
        c = Canvas(12, 16)
        if k == 0:
            c.rect(2, 13, 7, 2, NB); c.hline(2, 8, 13, NB2); c.put(8, 14, PG)
        elif k == 1:
            for i in range(4): c.hline(2 + i, 8, 14 - i, NB)
            c.put(8, 11, NB2); c.put(8, 12, PG)
        else:
            dy = -1 if k == 3 else 0
            c.rect(3, 4 + dy, 5, 7, NB); c.vline(3, 4 + dy, 10 + dy, NB2); c.hline(4, 7, 4 + dy, NB1); c.vline(8, 5 + dy, 10 + dy, PG)
            c.put(5, 7 + dy, NB1)                                              # 고무줄 자국
        c.outline('O')
        if k == 3:
            for (x, y) in [(10, 3), (11, 6), (1, 2), (10, 9)]: c.put(x, y, 'c')  # 털린 먼지
        fr.append(c)
    save('prop_notebook_pick', fr, fps=6, loop=False)


# ───────── cut.1 자취방 ─────────
def cut1_room_a():
    """자취방 책상 정면(밤): 벽지 줄 + 블라인드 반쯤 내린 창 + 코트 걸이 + 책장 + 책상(윗면 y 120). 노트북은 소품(x 136~256)."""
    W = 384; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [R['w0'], R['w1'], R['w1'], R['w2']])
    for x in range(0, W, 10): cv.vline(x, 10, 120, R['w0'] if (x // 10) % 2 else R['w1'])
    window(cv, 40, 40, 52, 50)
    for y in range(37, 62, 3): cv.hline(37, 94, y, '#4A5A8A'); cv.hline(37, 94, y + 1, '#3D4470')   # 반쯤 내린 블라인드
    cv.hline(37, 94, 62, '#2B2F4E')
    # 코트 걸이(남색 코트 + 이끼색 머플러) — 출근 차림이 벽에 걸려 있음
    cv.rect(326, 30, 3, 90, R['wd2']); cv.rect(318, 28, 20, 3, R['wd2'])
    cv.rect(318, 33, 18, 40, '#3A4670'); cv.rect(320, 35, 14, 36, '#283256'); cv.vline(327, 36, 70, '#3A4670')
    cv.rect(322, 33, 10, 5, '#7FA67A'); cv.rect(330, 37, 3, 18, '#4E6E52'); cv.put(331, 55, '#7FA67A')
    # 작은 책장(x 352~380)
    cv.rect(352, 70, 28, 50, R['wd1']); cv.rect(354, 72, 24, 46, R['wd0'])
    for (sy, cols) in [(72, ['#B84A4A', '#4E6A8A', '#C9B48C', '#5E6E9A']), (88, ['#7FA67A', '#AFA9B2', '#B84A4A']), (104, ['#C9B48C', '#4E6A8A'])]:
        x = 355
        for i, col in enumerate(cols): cv.rect(x, sy + 2 + (i % 2), 4 + (i % 3), 14 - (i % 2), col); x += 5 + (i % 3)
        cv.hline(354, 377, sy + 16, R['wd2'])
    # 책상(정면 위판 + 앞판 + 서랍)
    cv.rect(60, 120, 264, 6, R['wd2']); cv.hline(60, 323, 120, '#7A6478')
    cv.rect(64, 126, 256, 66, R['wd1']); cv.rect(250, 130, 60, 24, R['wd0']); cv.rect(252, 132, 56, 20, R['wd1']); cv.rect(276, 140, 8, 2, R['wd2'])
    # 책상 위: 꺼진 스탠드 · 머그컵 · 서류 더미 · 열린 CD 케이스(오래뜰 5호선)
    cv.rect(84, 114, 14, 6, '#5E5A70'); cv.vline(90, 92, 114, '#76717F'); cv.line(90, 92, 102, 86, '#76717F'); cv.rect(100, 84, 10, 5, '#5E5A70'); cv.hline(100, 109, 88, '#3A3150')
    cv.rect(114, 110, 8, 10, '#C3CEDF'); cv.rect(115, 111, 6, 2, '#5C4038'); cv.vline(122, 112, 116, '#C3CEDF')
    cv.rect(268, 112, 26, 8, '#E9E4DC'); cv.hline(268, 293, 114, '#C3CEDF'); cv.hline(268, 293, 117, '#C3CEDF'); cv.rect(270, 108, 22, 4, '#FFF6E5')
    cv.rect(298, 116, 16, 4, '#ABA6AE'); cv.rect(300, 117, 6, 2, '#F7C77E'); cv.rect(306, 112, 10, 4, '#76717F')    # 열린 CD 케이스
    return cv


def screen_lap():
    """cut.1 큰 노트북 정면(옆 디스크 트레이). 120×74, 바닥 = 책상 윗면.
    0 꺼짐 + 트레이 열림(디스크) / 1 푸른 빛 / 2 노란 5호차 아이콘 / 3 꺼짐 + 트레이 반쯤 들어감."""
    fr = []
    for k in range(4):
        c = Canvas(120, 74)
        # 화면 덮개(얇은 테)
        c.rect(8, 0, 96, 58, 'k'); c.rect(9, 1, 94, 56, 'o'); c.rect(12, 4, 88, 50, 'O')
        if k in (0, 3):
            c.rect(13, 5, 86, 48, 'l')
            for i in range(10): c.put(20 + i, 10 + i // 2, 'e')                 # 꺼진 화면 반사
        else:
            grad(c, 13, 5, 86, 48, ['#7FB0D8', '#BFE3F2', '#7FB0D8'])
            for y in range(5, 53, 2): c.hline(13, 98, y, 'w')
            if k == 2:
                c.rect(44, 20, 24, 14, 'Y'); c.rect(46, 22, 20, 3, 'L'); c.hline(44, 67, 34, 'y')
                for wx in (48, 64): disc(c, wx, 36, 3, 'O'); c.put(wx, 36, 'c')
                c.rect(55, 24, 2, 6, 'O')
        c.put(56, 2, 'x')                                                         # 카메라 점
        # 아랫판(사다리꼴) + 자판 줄
        for i, y in enumerate(range(58, 72)):
            c.hline(8 - i // 3, 103 + i // 3, y, 'c' if y < 60 else 'C')
        for y in (62, 65):
            for x in range(14, 98, 4): c.rect(x, y, 3, 2, 'k')
        c.rect(46, 68, 20, 2, 'k'); c.hline(4, 107, 71, 'k')
        c.put(98, 68, 'M' if k in (1, 2) else 'k')                               # 전원 등
        # 옆 디스크 트레이
        if k == 0:
            c.rect(104, 63, 15, 3, 'k'); c.hline(104, 118, 63, 'c')
            for x in range(105, 118):
                h = round(math.sqrt(max(0, 36 - (x - 111.5) ** 2)) / 3)
                c.vline(x, 62 - h, 62, 'C' if (x + h) % 3 else 'X')
            c.put(111, 61, 'k')
        elif k == 3:
            c.rect(104, 63, 7, 3, 'k'); c.hline(104, 110, 63, 'c'); c.vline(110, 61, 62, 'C')
        c.outline('O'); fr.append(c)
    save('prop_screen_lap', fr, fps=2, loop=False)


def heroback_a():
    """cut.1 샷 1: 어깨 너머 — 연회색 니트 차림 어른 주인공 뒷모습(넓은 어깨, 짧게 다듬은 머리, 셔츠 깃 없음). 96×84.
    0 숨쉬기 / 1 고개 기울임 / 2 손 뻗어 옆 디스크 트레이 밀기(팔 끝 = 칸 (92, 2))."""
    fr = []
    for k in range(3):
        c = Canvas(96, 84); dy = 1 if k == 1 else 0; tilt = 2 if k == 1 else 0; oy = 14
        # 의자 등받이(사무용 그물 의자)
        c.rect(14, oy + 38, 52, 32, '#2B2F4E'); c.rect(16, oy + 40, 48, 30, '#3D4470')
        for x in range(18, 64, 3): c.vline(x, oy + 41, oy + 69, '#2B2F4E')
        # 몸통(니트 등, 둥근 어깨) + 둥근 목둘레 골지 + 목덜미 — char_v1
        import char_back as CB
        CB.shoulders(c, 40, oy + 30 + dy, 84, 34, knit=True)
        CB.neck(c, 40, oy + 25 + dy, oy + 31 + dy, w=6)
        for x in range(31, 49):
            d = abs(x - 39.5); yy = oy + 30 + dy + (1 if d < 6 else 0)
            c.put(x, yy, 'g'); c.put(x, yy + 1, 'j' if x % 2 else 'g')
        # 뒤통수(짧은 머리, 단정한 뒷머리 선) — char_v1: 머리결 덩어리·가마·윤기 띠·귀(tools/char_back.py)
        import char_back as CB
        CB.back_head(c, 40 + tilt, oy + 14 + dy, 12, 13, short=True)
        # 팔
        if k == 2:
            CB.sleeve_taper(c, 62, oy + 40, 86, 9, 12, 7)   # char_v2: 니트 소매 어깨 12칸 → 손목 7칸 + 골지 커프스
            CB.hand_reach(c, 87, 6, big=True)                 # 손(트레이를 미는 손끝, 엄지 갈라짐)
            c.rect(7, oy + 44, 6, 26, 'g')
        else: c.rect(7, oy + 44 + dy, 6, 26, 'g'); c.rect(67, oy + 44 + dy, 6, 26, 'g')
        import char_back as CB
        CB.rim(c)
        c.outline('O'); fr.append(c)
    save('prop_heroback_a', fr, fps=2, loop=False)


# ───────── cut.2 탕비실 바닥 · 복도 ─────────
PT = {'fl0': '#6E7486', 'fl1': '#808698', 'fl2': '#949AAC', 'fl3': '#A8AEBE', 'sun': '#FBE3A6', 'sun0': '#D8CCB0'}


def cut2_floor_a():
    """하이앵글 탕비실 바닥(밝은 회색 비닐 타일, 큰 칸) + 블라인드 틈 아침 빛 줄무늬(4×4 디더, 평면 띠 금지)."""
    W = 384; cv = Canvas(W, H)
    for ty in range(0, H, 24):
        for tx in range(0, W, 32):
            col = PT['fl1'] if (tx // 32 + ty // 24) % 2 else PT['fl2']
            cv.rect(tx, ty, 32, 24, col); cv.hline(tx, tx + 31, ty, PT['fl0']); cv.vline(tx, ty, ty + 23, PT['fl0'])
            cv.hline(tx + 1, tx + 30, ty + 1, PT['fl3'])
            rnd = random.Random(tx * 7 + ty)
            for i in range(3): cv.put(tx + rnd.randint(3, 29), ty + rnd.randint(4, 21), PT['fl0'])   # 타일 얼룩
    for y in range(H):  # 블라인드 빛: 비스듬한 줄 6가닥(줄마다 디더 세기 다름)
        for x in range(W):
            u = x - y * 0.55 - 90
            if 0 <= u < 210:
                band = int(u) // 14
                if int(u) % 14 < 9:
                    a = 0.34 - 0.04 * abs(band - 7) / 2
                    if a > 0 and cv.get(x, y): cv.put(x, y, _mix(cv.get(x, y), PT['sun'], min(0.6, a * 0.8)))
    return cv


def cut2_hall_a():
    """사무실 복도 카펫(회청색 타일 카펫, 결 무늬) + 아래로 지나가는 문턱 금속 띠(탕비실 → 복도)."""
    W = 384; cv = Canvas(W, H)
    for ty in range(0, H, 32):
        for tx in range(0, W, 32):
            base = '#5E6680' if (tx // 32 + ty // 32) % 2 else '#56607A'
            cv.rect(tx, ty, 32, 32, base)
            vert = (tx // 32 + ty // 32) % 2 == 0
            for i in range(2, 31, 3):
                if vert: cv.vline(tx + i, ty + 1, ty + 30, '#4E5670')
                else: cv.hline(tx + 1, tx + 30, ty + i, '#4E5670')
            cv.hline(tx, tx + 31, ty, '#464E66'); cv.vline(tx, ty, ty + 31, '#464E66')
    cv.rect(0, 150, W, 5, '#AFA9B2'); cv.hline(0, W - 1, 150, '#E9E4DC'); cv.hline(0, W - 1, 154, '#76717F')   # 문턱 띠
    for x in range(4, W, 24): cv.put(x, 152, '#76717F')
    for y in range(155, H):  # 문턱 아래 = 탕비실 타일(밝은 회색)
        for x in range(W):
            cv.put(x, y, PT['fl0'] if x % 32 == 0 or y == 178 else (PT['fl2'] if (x // 32) % 2 else PT['fl1']))
    return cv


def reflect_a():
    """유리 조각/물웅덩이 반사(0 굳은 어른 얼굴 / 1 대합실 컵 15개와 1개가 거꾸로). 48×28"""
    fr = []
    for k in range(2):
        c = Canvas(48, 28)
        for y in range(28):
            for x in range(48):
                if ((x - 24) / 24) ** 2 + ((y - 14) / 14) ** 2 <= 1: c.put(x, y, '#5E6E8A' if (x + y) % 7 else '#7A8AA6')
        if k == 0:
            c.rect(18, 6, 12, 13, 'S'); c.rect(17, 3, 14, 4, 'H'); c.put(17, 7, 'H'); c.put(30, 7, 'H')
            c.put(21, 11, 'E'); c.put(26, 11, 'E'); c.hline(21, 22, 9, 'H'); c.hline(25, 26, 9, 'H'); c.hline(22, 25, 15, 'q')
            c.rect(16, 19, 16, 3, 'N'); c.rect(21, 19, 6, 2, 'M')                    # 코트 깃 + 머플러
        else:
            for i in range(15):
                x = 6 + (i % 8) * 4; y = 6 + (i // 8) * 7; c.rect(x, y, 3, 4, 'W'); c.hline(x, x + 2, y, 'C')
            c.rect(40, 16, 3, 4, 'Y'); c.hline(40, 42, 16, 'y')
        for (x, y) in [(10, 5), (11, 4), (36, 20)]: c.put(x, y, 'X')
        fr.append(c)
    save('prop_reflect_a', fr, fps=2, loop=False)


def mop_tip():
    """대걸레 끝(윤 팀장 걸레질): 자루 + 회백색 걸레 술이 바닥을 쓸고 지나감. 70×40, 3칸"""
    fr = []
    for k in range(3):
        c = Canvas(70, 40); dx = k * 12
        c.line(6 + dx, 0, 22 + dx, 18, '#76717F', 3)
        c.rect(16 + dx, 16, 22, 5, '#5E5A70'); c.hline(16 + dx, 37 + dx, 16, '#ABA6AE')
        for i in range(26):
            x = 14 + dx + i; L = 30 + (i * 5 + k * 3) % 6
            c.vline(x, 21, L, 'C' if i % 3 else 'c');
            if i % 4 == 0: c.put(x + 1, L, 'c')
        c.outline('O'); fr.append(c)
    save('prop_mop_tip', fr, fps=6, loop=True)


def shoes_a():
    """cut.2 샷 3: 어른 구두 클로즈업 걷기(남색 정장 바지 + 검은 가죽 구두, 무겁게 느려짐). 72×36, 4칸"""
    fr = []
    poses = [(10, 0, 40, 4), (16, 2, 36, 0), (24, 4, 30, 0), (32, 0, 22, 2)]
    for (ax, al, bx, bl) in poses:
        c = Canvas(72, 36)
        for (sx, lift, front) in [(bx, bl, False), (ax, al, True)]:
            y0 = 22 - lift
            c.rect(sx + 3, y0 - 14, 10, 15, 'N' if front else 'v'); c.vline(sx + 8, y0 - 14, y0, 'v' if front else 'p')   # 바지 주름
            c.rect(sx + 2, y0 + 1, 11, 2, 'o')                                              # 바지 끝 그림자
            c.rect(sx, y0 + 2, 22, 6, 'o' if front else 'O'); c.rect(sx + 14, y0 + 4, 10, 4, 'o' if front else 'O')
            c.hline(sx + 1, sx + 12, y0 + 2, 'k' if front else 'o'); c.hline(sx + 15, sx + 22, y0 + 4, 'c' if front else 'k')  # 가죽 윤
            c.hline(sx, sx + 23, y0 + 8, 'd'); c.rect(sx, y0 + 8, 6, 1, 'a')               # 밑창 + 굽
            c.put(sx + 20, y0 + 5, 'X' if front else 'k')
        c.outline('O'); fr.append(c)
    save('prop_shoes_a', fr, fps=3, loop=True)


# ───────── cut.3 회의실 ─────────
def glass_door():
    """회의실 유리 미닫이문(bg_meet_room 문 자리 x 370, y 92 위에 얹음). 34×58 — 0 닫힘 … 4 열림(유리판이 벽 안으로 밀려 들어감)."""
    fr = []
    for k in range(5):
        c = Canvas(34, 58)
        c.rect(0, 0, 34, 58, '#3E4A66')                                                     # 문틀
        c.rect(2, 2, 30, 56, '#24304A')                                                     # 열린 틈 = 어두운 복도
        for y in range(2, 58, 6): c.hline(3, 30, y, '#2B2F4E')
        off = round(k * 7.5)                                                                # 유리판이 오른쪽 벽 안으로
        px0 = 2 + off
        if px0 < 32:
            w = 30 - off
            c.rect(px0, 2, w, 56, '#5E6E8A'); c.rect(px0 + 3, 6, max(0, w - 6), 26, '#9FD0F0')
            for i in range(6):
                if px0 + 5 + i < px0 + w - 3: c.put(px0 + 5 + i, 9 + i, '#FFF6E5')                 # 유리 반짝
            c.rect(px0 + 3, 36, max(0, w - 6), 2, '#C3CEDF')                                         # 반투명 띠(사무실 유리 시트)
            if w > 5: c.rect(px0 + 2, 30, 2, 6, '#F7C77E')                                          # 손잡이
            c.vline(px0, 2, 57, '#3E4A66')
        c.rect(0, 0, 34, 2, '#AFA9B2'); c.vline(0, 0, 57, '#AFA9B2'); c.vline(33, 0, 57, '#3E4A66')
        fr.append(c)
    save('prop_glass_door', fr, fps=10, loop=False)


def cut3_scale_a():
    """어두워진 회의실이 놋쇠 저울판으로: 큰 창·화이트보드·유리문 윤곽 + 가운데 축(어린이판 bg_cut3_scale 과 같은 자리 = 축 x 224)."""
    W = 448; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, ['#1E1A2E', '#2B2F4E', '#3D4470'])
    cv.rect(67, 30, 146, 80, '#3D4470'); cv.rect(70, 33, 140, 74, '#24304A')               # 큰 창
    for x in range(105, 210, 35): cv.rect(x - 1, 33, 2, 74, '#3D4470')
    for i in range(6): cv.rect(78 + i * 22, 84 - (i % 3) * 8, 12, 23 + (i % 3) * 8, '#1E2540')   # 건너편 빌딩
    cv.rect(240, 40, 110, 58, '#3D4470'); cv.rect(242, 42, 106, 54, '#2B2F4E')             # 꺼진 화이트보드
    for (x, y, w) in [(250, 50, 50), (250, 58, 70), (250, 66, 40)]: cv.hline(x, x + w, y, '#3D4470')
    cv.rect(370, 92, 34, 58, '#2B2F4E'); cv.rect(372, 94, 30, 56, '#1E2238')               # 유리문 윤곽
    # 저울판 바닥(어린이판과 같은 판·축)
    cv.rect(40, 150, 368, 6, '#D9944E'); cv.hline(40, 407, 150, '#F7C77E'); cv.hline(40, 407, 155, '#8A5A3E')
    for x in range(48, 400, 16): cv.put(x, 152, '#8A5A3E')
    cv.rect(214, 156, 20, 36, '#8A5A3E'); cv.rect(208, 186, 32, 6, '#5C4038')
    disc(cv, 224, 156, 5, '#F7C77E'); disc(cv, 224, 156, 2, '#8A5A3E')
    return cv


def main():
    notebook_black(); book_fall_black(); notebook_pick()
    screen_lap(); heroback_a(); reflect_a(); mop_tip(); shoes_a(); glass_door()
    json.dump(META, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    save_bg('bg_cut1_room_a', cut1_room_a(), 1, meta); save_bg('bg_cut2_floor_a', cut2_floor_a(), 1, meta)
    save_bg('bg_cut2_hall_a', cut2_hall_a(), 1, meta); save_bg('bg_cut3_scale_a', cut3_scale_a(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('cut123 adult art ok')


if __name__ == '__main__':
    main()
