#!/usr/bin/env python3
"""draw_slides_ch3 — 3장 저울리역 대합실 '환등 그림'(흰 천에 비춘 결과 그림). Claude 손 도트.

- 문항(어린이·어른) × 선택지마다 대본 결과 장면(script/neon/ch3_*_v2.md scene.<id>.<key>)을 세피아 4색 실루엣 한 장으로.
- 크기 58×35(가로·세로 화면 흰 천 안쪽에 그대로 1배), 동그란 비네트로 '비춘 그림'임을 보임. 흐림·사진 느낌 없음.
- 잔혹 금지: 다침은 넘어진 그림자·구급상자·떨어진 모자로만 암시, 총은 땅에 놓인 막대·연기 한 줄, 맞는 사람은 그리지 않음.
- 주인공 실루엣 = 연출 장면 게임 속 주인공 시트(어린이 hero_d 모자 쓴 지우 / 어른 hero_a_hat)를 정확히 1/2(2×2 칸 다수결)로.
- 망설임(H)은 그림 없음(환등기를 켜지 않음 — 대본 H 장면은 '멈춘 채' 그대로).

slides() → {이름: Canvas}, {mode: {문항: {선택 key: 이름}}}
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image
from dirpx import Canvas
from draw_dir_bg import bay

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SPR = os.path.join(ROOT, 'assets_src', 'dir')
SW, SH = 58, 35
K0, K1, K2, K3 = '#5C4038', '#9A6A3E', '#D9B070', '#F7E3B0'   # 세피아 4색(짙음 → 밝음)
G = SH - 6   # 땅 줄


def base(night=False):
    cv = Canvas(SW, SH); cx, cy = SW / 2, SH / 2
    for y in range(SH):
        for x in range(SW):
            dd = ((x + 0.5 - cx) / (SW / 2)) ** 2 + ((y + 0.5 - cy) / (SH / 2)) ** 2
            c = K3 if dd < 0.5 else K2 if dd < 0.82 or (1 - dd) * 4 > bay(x, y) else K1
            if night and c == K3 and y < 9 and (9 - y) / 9 * 0.8 > bay(x, y): c = K2
            cv.put(x, y, c)
    return cv


def ground(cv, y=G, c=K1):
    for x in range(2, SW - 2): cv.put(x, y, c)


def rows(cv, rr, x, y, key=None, flip=False):
    """문자 그림: '#'=K0 '+'=K1 '-'=K2 'o'=K3. (x, y) = 왼쪽 위"""
    key = key or {'#': K0, '+': K1, '-': K2, 'o': K3}
    w = max(len(r) for r in rr)
    for j, r in enumerate(rr):
        for i, ch in enumerate(r):
            if ch in key: cv.put(x + ((w - 1 - i) if flip else i), y + j, key[ch])


# ───────── 사람(손 도트 실루엣) ─────────
PPL = {
    'adult': ['..##..', '.####.', '.####.', '..##..', '.####.', '######', '######', '#.##.#', '#.##.#', '..##..', '.####.', '.#..#.', '.#..#.', '.#..#.', '.#..#.', '##..##'],
    'big':   ['..###..', '.#####.', '.#####.', '..###..', '#######', '#######', '#######', '##.#.##', '#..#..#', '..###..', '.##.##.', '.##.##.', '.#...#.', '.#...#.', '.#...#.', '##...##', '##...##'],
    'kid':   ['.##.', '####', '####', '.##.', '####', '####', '####', '.##.', '.##.', '#..#', '#..#', '#..#'],
    'small': ['.##.', '####', '.##.', '####', '####', '.##.', '#..#', '#..#', '#..#'],
    'old':   ['..##..', '.####.', '.####.', '..##..', '.####.', '######', '#####.', '#####.', '.####.', '.####.', '.####.', '.#..#.', '.#..#.', '##..##'],
    'run':   ['...##.', '..####', '..####', '...##.', '..###.', '.####.', '#.###.', '..###.', '..####', '.##..#', '##...#', '#....#', '#.....'],
    'knock': ['..##...#', '.####.#.', '.####.#.', '..##.#..', '.#####..', '######..', '#####...', '#.##....', '#.##....', '..##....', '.####...', '.#..#...', '.#..#...', '.#..#...', '.#..#...', '##..##..'],
    'sit':   ['.##.', '####', '####', '.##.', '####', '#####.', '######', '..####'],
}


def person(cv, kind, x, foot, flip=False, c=K0):
    rr = PPL[kind]; w = max(len(r) for r in rr)
    rows(cv, rr, x - w // 2, foot - len(rr) + 1, {'#': c}, flip)


# 주인공 실루엣(손 도트): 모자챙 + 목도리 한 줄(밝은 색)로 다른 사람과 구별. 어린이 7×13 / 어른 7×17, 기본 = 오른쪽을 봄
HERO_K = {
    'idle':  ['.####..', '.#####.', '.######', '.####..', '.####..', '.++++..', '.####..', '#####..', '#####..', '.####..', '.#..#..', '.#..#..', '##..##.'],
    'reach': ['.####..', '.#####.', '.######', '.####..', '.####..', '.++++..', '.######', '#####.#', '.####..', '.####..', '.#..#..', '.#..#..', '##..##.'],
    'walk':  ['.####..', '.#####.', '.######', '.####..', '.####..', '.++++..', '.####..', '#####..', '.#####.', '.####..', '.##.#..', '.#..##.', '##...#.'],
    'down':  ['.......', '.####..', '.#####.', '.######', '.####..', '.++++..', '.####..', '#####..', '#####..', '.####..', '.#..#..', '.#..#..', '##..##.'],
    'up':    ['.#####.', '.######', '.####..', '.####..', '.####..', '.++++..', '.####..', '#####..', '#####..', '.####..', '.#..#..', '.#..#..', '##..##.'],
}
HERO_A = {
    'idle':  ['..###..', '.#####.', '#######', '.#####.', '.#####.', '..+++..', '.#####.', '#######', '#######', '#.###.#', '#.###.#', '..###..', '.#####.', '.##.##.', '.#...#.', '.#...#.', '##...##'],
    'reach': ['..###..', '.#####.', '#######', '.#####.', '.#####.', '..+++..', '.#####.', '########', '######.#', '#.###..', '#.###..', '..###..', '.#####.', '.##.##.', '.#...#.', '.#...#.', '##...##'],
    'walk':  ['..###..', '.#####.', '#######', '.#####.', '.#####.', '..+++..', '.#####.', '#######', '#######', '#.###.#', '..###.#', '..###..', '.#####.', '.##.##.', '.#...##', '##....#', '#.....#'],
    'down':  ['.......', '..###..', '.#####.', '#######', '.#####.', '..+++..', '.#####.', '#######', '#######', '#.###.#', '#.###.#', '..###..', '.#####.', '.##.##.', '.#...#.', '.#...#.', '##...##'],
}
HERO_A['up'] = HERO_A['idle']
POSE = {'idle': 'idle', 'look_up': 'up', 'look_down': 'down', 'reach': 'reach', 'walk': 'walk', 'step_back': 'idle', 'turn_away': 'idle'}


def hero(cv, adult, x, foot, pose='idle', flip=False, c=K0, k=0):
    """주인공 실루엣. (x, foot) = 발 가운데. turn_away = 등을 돌림(반대쪽을 봄)"""
    tab = HERO_A if adult else HERO_K; rr = tab[POSE.get(pose, 'idle')]
    if pose == 'turn_away': flip = not flip
    w = max(len(r) for r in rr)
    rows(cv, [r.ljust(w, '.') for r in rr], x - 3 if not flip else x - (w - 4), foot - len(rr) + 1, {'#': c, '+': K1 if c == K0 else c}, flip)


# ───────── 소품 ─────────
def house(cv, x, w, h, wins=(), lit=(), roof=True, c=K1):
    cv.rect(x, G - h, w, h, c)
    if roof:
        for i in range(4): cv.hline(x - 1 + i, x + w - i, G - h - 1 - i, K0)
    for j, (wx, wy) in enumerate(wins):
        cv.rect(x + wx, G - h + wy, 3, 3, K3 if j in lit else K0)


def door(cv, x, w=8, h=14, open_=False, bolt=False):
    cv.rect(x - 1, G - h - 1, w + 2, h + 1, K0)
    if open_:
        cv.rect(x, G - h, w, h, K3); cv.rect(x, G - h, 2, h, K1)    # 열린 문 틈으로 빛
        for i in range(10): cv.hline(x + w - 1 - i // 2, x + w + i, G + 1 + i // 5, K3) if i < 6 else None
    else:
        cv.rect(x, G - h, w, h, K1); cv.put(x + w - 2, G - h // 2, K3)
        if bolt: cv.rect(x - 2, G - h // 2 - 1, 5, 2, K0); cv.put(x + 2, G - h // 2 - 1, K2)


def lamp_post(cv, x, top=4):
    cv.vline(x, top, G, K0); cv.hline(x, x + 4, top, K0); cv.put(x + 4, top + 1, K3); cv.put(x + 3, top + 1, K3)


def rain(cv, dens=6):
    for y in range(1, G):
        for x in range(1, SW - 1):
            if (x * 3 + y * 7) % 23 == 0 and (x + y) % dens == 0: cv.put(x, y, K1); cv.put(x - 1, y + 1, K1)


def aid(cv, x, y):   # 구급상자(다침의 암시)
    cv.rect(x, y, 7, 5, K3); cv.rect(x - 1, y - 1, 9, 1, K0); cv.rect(x - 1, y + 5, 9, 1, K0); cv.vline(x - 1, y, y + 4, K0); cv.vline(x + 7, y, y + 4, K0)
    cv.vline(x + 3, y + 1, y + 3, K0); cv.hline(x + 2, x + 4, y + 2, K0); cv.rect(x + 2, y - 2, 3, 1, K0)


def sparkle(cv, x, y):
    for d in (1, 2): cv.put(x + d, y, K3); cv.put(x - d, y, K3); cv.put(x, y + d, K3); cv.put(x, y - d, K3)
    cv.put(x, y, K0)


def dotted(cv, rr, x, y):   # 점선 실루엣(사라지는·보이지 않는 손)
    for j, r in enumerate(rr):
        for i, ch in enumerate(r):
            if ch == '#' and (i + j) % 2 == 0: cv.put(x + i, y + j, K0)


HAND = ['.#.#.#..', '.#.#.#..', '.#.#.##.', '######.#', '#######.', '.######.', '..####..', '..####..']
RINGH = ['..#.#.#..', '..#.#.#..', '..#.#.#.#', '.########', '.#######.', '..######.', '...####..', '...####..', '...####..']


def bottle(cv, x, y, c=K0):
    rows(cv, ['.##.', '.##.', '####', '#oo#', '#oo#', '####'], x, y, {'#': c, 'o': K3})


def gift(cv, x, y):
    cv.rect(x, y + 2, 9, 7, K1); cv.vline(x + 4, y + 2, y + 8, K3); cv.hline(x, x + 8, y + 4, K3)
    cv.put(x + 3, y + 1, K0); cv.put(x + 5, y + 1, K0); cv.put(x + 2, y, K0); cv.put(x + 6, y, K0)


def paper(cv, x, y, w=9, h=7, lines=3, seal=False):
    cv.rect(x, y, w, h, K3); cv.hline(x, x + w - 1, y, K1); cv.vline(x, y, y + h - 1, K1)
    for i in range(lines): cv.hline(x + 2, x + w - 3 - (i % 2) * 2, y + 2 + i * 2, K1)
    if seal: cv.rect(x + w - 4, y + h - 3, 2, 2, K0)


def phone(cv, x, y, call=True):
    cv.rect(x, y, 6, 10, K0); cv.rect(x + 1, y + 1, 4, 7, K3 if call else K1)
    if call: cv.rect(x + 2, y + 3, 2, 2, K0); cv.put(x + 1, y + 6, K1); cv.put(x + 4, y + 6, K1)


def bridge(cv, x0, x1, broken=False, crack=None):
    for x in range(x0, x1):
        cv.put(x, G - 6, K0)
        if (x - x0) % 4 == 0: cv.vline(x, G - 10, G - 6, K0)
        if broken and abs(x - (x0 + x1) // 2) <= 2: continue
        cv.put(x, G - 5, K1)
    cv.hline(x0, x1 - 1, G - 10, K0)
    for x in range(x0, x1, 6): cv.vline(x, G - 4, G + 2, K0)    # 다리 기둥
    if crack is not None: cv.put(crack, G - 5, K3); cv.put(crack + 1, G - 6, K3)
    for x in range(x0 - 4, x1 + 4):   # 개울 물결
        if x % 5 == 0: cv.put(x, G + 3, K1); cv.put(x + 1, G + 3, K1)


def stairs(cv, x, n=4):
    for i in range(n): cv.rect(x + i * 3, G - (n - i) * 3 + 1, 3 + (n - 1 - i) * 3, 1, K0)


def hallway(cv):
    for x in range(2, SW - 2): cv.put(x, 6, K1)
    for i, x in enumerate(range(6, SW - 4, 14)): cv.rect(x, 9, 6, G - 9, K2); cv.vline(x, 9, G - 1, K1); cv.put(x + 4, G - 8, K1)   # 교실 문들
    ground(cv)


# ───────── 장면 ─────────
def c31B(cv, a):   # 사실대로: 문이 열리고 거친 그림자가 성큼 들어섬
    ground(cv); door(cv, 36, 9, 17, open_=True); person(cv, 'big', 40, G, flip=True); hero(cv, a, 22, G, 'look_up')


def c31C(cv, a):   # 대답하지 않고 문을 닫음(빗장)
    ground(cv); cv.rect(14, G - 22, 30, 22, K2); door(cv, 25, 9, 16, bolt=True); hero(cv, a, 39, G, 'idle', flip=True)
    for i in range(3): cv.put(22 - i, G - 18 - i, K0); cv.put(36 + i, G - 18 - i, K0)   # '탁' 선


def c31A(cv, a):   # 거짓말: 반대쪽 골목을 가리키고, 화난 사람이 그쪽으로
    ground(cv); house(cv, 3, 16, 18, wins=((3, 4),)); door(cv, 9, 6, 11, open_=False); hero(cv, a, 22, G, 'reach' if not a else 'reach')
    person(cv, 'run', 45, G); [cv.put(37 - i * 2, G - 6 - i % 2, K1) for i in range(3)]
    for i in range(6): cv.put(28 + i * 2, G - 13, K1)   # 가리키는 쪽 점선


def c32B(cv, a):   # 가져오지 않음: 닫힌 약국 앞에서 빈손으로 돌아섬
    ground(cv); ax = SW - 26
    cv.rect(ax, 7, 23, G - 7, K2); cv.rect(ax - 1, 5, 25, 3, K0)
    if a:
        for y in range(10, G, 2): cv.hline(ax + 1, ax + 21, y, K1)   # 셔터
    else:
        for i in range(0, 25, 4): cv.rect(ax - 1 + i, 8, 2, 2, K1)
        cv.rect(ax + 2, 12, 9, 8, K0); cv.rect(ax + 14, 11, 7, G - 11, K1)
    cv.rect(ax + 16, 0, 5, 5, K3); cv.vline(ax + 18, 1, 3, K0); cv.hline(ax + 17, ax + 19, 2, K0)
    lamp_post(cv, 10); [cv.put(6 + i * 2, G + 2, K2) for i in range(10)]
    person(cv, 'adult', 22, G, flip=True)


def c32C(cv, a):   # 다른 방법: 약국 문을 다시 두드리고, 이웃 창에 불
    ground(cv); house(cv, 3, 12, 14, wins=((2, 3), (7, 3)), lit=(0, 1)); house(cv, 16, 10, 11, wins=((3, 3),), lit=(0,))
    ax = 34; cv.rect(ax, 8, 21, G - 8, K2); cv.rect(ax - 1, 6, 23, 3, K0); cv.rect(ax + 9, 13, 7, G - 13, K1)
    cv.rect(ax + 15, 1, 5, 5, K3); cv.vline(ax + 17, 2, 4, K0); cv.hline(ax + 16, ax + 18, 3, K0)
    person(cv, 'knock', 38, G)
    if a: person(cv, 'adult', 29, G); cv.rect(30, G - 11, 4, 3, K0); cv.put(33, G - 10, K3)   # 사정을 듣는 기자(사진기)


def c32A(cv, a):   # 몰래 가져옴: 어두운 약국에서 약병이 사라지고, 집 창이 환해짐
    ground(cv); cv.rect(4, 5, 26, G - 5, K1)
    for y in (10, 16, 22): cv.hline(5, 28, y, K0)
    for x in (8, 14, 20): bottle(cv, x, 4 + (x % 3) * 0)
    if a: cv.rect(26, 12, 4, G - 12, K3); cv.vline(25, 12, G - 1, K0)   # 열린 뒷문
    dotted(cv, ['.##.', '.##.', '####', '####', '####', '####'], 17, 11); sparkle(cv, 19, 9)
    house(cv, 38, 15, 14, wins=((5, 4),), lit=(0,))
    for i in range(4): cv.put(44 - i, G - 15 + 4 + i * 0, K3)


def c33A(cv, a):   # 주인을 찾음: 분실물 상자 / (어른) 파출소에 맡김
    ground(cv)
    if not a:
        cv.rect(16, G - 10, 26, 10, K1); cv.rect(15, G - 11, 28, 1, K0); cv.rect(17, G - 18, 24, 2, K0)   # 상자 + 열린 뚜껑
        rows(cv, ['.###.', '#...#', '#...#', '.###.'], 27, G - 15, {'#': K3}); sparkle(cv, 34, G - 16)
        rows(cv, ['#.#.#', '.###.'], 23, G - 6, {'#': K0})
    else:
        house(cv, 6, 24, 18, wins=((3, 5), (18, 5))); cv.rect(15, G - 10, 6, 10, K0); cv.rect(14, G - 24, 8, 4, K3); cv.rect(17, G - 25, 2, 1, K0)
        hero(cv, a, 40, G, 'reach', flip=True); paper(cv, 25, G - 13, 7, 5, 1)


def c33C(cv, a):   # 한 번은 써 봄: 반지 낀 손가락이 사라졌다 나타남
    if a: cv.rect(4, 4, 12, G - 4, K1); cv.rect(5, 15, 3, 3, K0)   # 잠근 방문
    for y in range(SH):
        for x in range(SW):
            if (x - 44) ** 2 + (y - 8) ** 2 <= 20: cv.put(x, y, K2 if (x - 44) ** 2 + (y - 8) ** 2 > 12 else K3)   # 달
    rows(cv, ['..#.#.#..', '..#.#.#..', '..#.#.#.#', '.########', '.#######.', '..######.', '...####..', '...####..', '...####..'], 20, 13, {'#': K0})
    for j in range(3):   # 넷째 손가락 점선(투명해짐)
        cv.put(23, 13 + j, K3 if j % 2 else K2)
    cv.hline(22, 24, 15, K3); sparkle(cv, 27, 9)
    ground(cv)


def c33B(cv, a):   # 몰래 돕기: 떨어진 짐이 저절로 들려 문 앞에 / (어른) 꾸러미가 문 앞에
    ground(cv); house(cv, 33, 20, 18, wins=((3, 4),)); door(cv, 44, 6, 11)
    if not a: person(cv, 'old', 28, G)
    cv.rect(37, G - 4, 6, 4, K1); cv.hline(37, 42, G - 4, K0)   # 짐(꾸러미)
    dotted(cv, HAND, 36, G - 13)
    for i in range(5): cv.put(14 + i * 4, G - 3 - i, K1)   # 짐이 떠 온 자취
    cv.rect(10, G - 2, 4, 2, K1)


def c34kA(cv, a):   # 할머니 곁에 남음: 불 켜진 방, 찻잔, 창밖 빗줄기
    cv.rect(36, 4, 16, 14, K1); cv.rect(37, 5, 14, 12, K2); cv.vline(44, 5, 16, K1)
    for i in range(6): cv.put(39 + i * 2, 7 + (i * 3) % 8, K1)
    ground(cv); cv.rect(20, G - 9, 18, 2, K0); cv.vline(22, G - 7, G, K0); cv.vline(35, G - 7, G, K0)   # 탁자
    rows(cv, ['####', '#oo#', '.##.'], 26, G - 12, {'#': K0, 'o': K3})   # 찻잔
    cv.vline(31, G - 15, G - 10, K0); cv.rect(30, G - 17, 3, 2, K3)   # 등잔
    person(cv, 'sit', 15, G - 2); cv.vline(14, G - 2, G, K0); cv.vline(17, G - 2, G, K0)
    hero(cv, a, 44, G, 'idle', flip=True)


def c34kB(cv, a):   # 둑으로 감: 빗속에 모래주머니를 한 줄로 나름
    for x in range(2, SW - 2):
        y = G - 4 - (x // 6); cv.vline(x, max(y, 10), G, K1) if x > 34 else None
    ground(cv); rain(cv)
    for i, x in enumerate((8, 16, 24)): person(cv, 'adult', x, G); cv.rect(x + 2, G - 11, 4, 3, K1)
    hero(cv, a, 32, G, 'reach', flip=False); cv.rect(36, G - 9, 4, 3, K1)
    cv.rect(50, 4, 3, 3, K3)   # 멀리 집 창


def c34aA(cv, a):   # 어머니 곁: 배낭 끈을 풀고 어머니 방 불을 켬
    ground(cv); cv.vline(26, 2, 8, K0); cv.rect(23, 8, 7, 3, K0)
    for i in range(4): cv.put(20 - i, 12 + i, K2); cv.put(33 + i, 12 + i, K2)   # 켜진 등 빛
    person(cv, 'sit', 14, G - 2); cv.rect(10, G - 9, 2, 9, K0); cv.vline(16, G - 2, G, K0)   # 의자의 어머니
    rows(cv, ['.###.', '#####', '#+#+#', '#####', '#####'], 30, G - 4, {'#': K0, '+': K1}); cv.put(36, G, K0); cv.put(37, G, K0)   # 내려놓은 배낭·풀린 끈
    hero(cv, a, 44, G, 'look_down', flip=True)


def c34aB(cv, a):   # 전쟁에 나감: 쪽지와 식량을 두고 배낭 메고 문을 나섬
    ground(cv); cv.rect(4, 4, 20, G - 4, K2); door(cv, 24, 9, 18, open_=True)
    cv.rect(8, G - 9, 12, 2, K0); cv.vline(9, G - 7, G, K0); cv.vline(18, G - 7, G, K0); paper(cv, 9, G - 15, 6, 5, 1); cv.rect(15, G - 13, 4, 4, K1)
    hero(cv, a, 44, G, 'walk', k=1); rows(cv, ['##', '##', '##'], 41, G - 13, {'#': K0})


def c35kA(cv, a):   # 막아섬: 밀려 넘어졌지만 동생이 곁에(구급상자·떨어진 가방)
    hallway(cv); person(cv, 'small', 22, G); hero(cv, a, 32, G, 'look_down', flip=True)
    aid(cv, 40, G - 5); cv.rect(13, G - 3, 5, 3, K1)
    for x in (50, 54): person(cv, 'kid', x, G - 1, c=K1)   # 멀리 뛰어가는 형들(흐린 색)


def c35kC(cv, a):   # 못 본 척: 발이 멈췄다가 모퉁이를 돌아 나감
    hallway(cv); cv.rect(48, 6, 8, G - 6, K1)   # 모퉁이 벽
    for i in range(5): cv.put(14 + i * 6, G + 2 - (i % 2), K1); cv.put(16 + i * 6, G + 1 + (i % 2), K1)   # 발자국
    hero(cv, a, 44, G, 'walk', k=0)
    person(cv, 'small', 10, G, c=K1); person(cv, 'kid', 4, G, c=K1)


def c35kB(cv, a):   # 선생님께 알림: 계단을 뛰어 내려가 교무실 문
    ground(cv); stairs(cv, 4, 5); cv.rect(38, 6, 14, G - 6, K1); cv.rect(40, 9, 10, G - 9, K2); cv.rect(39, 3, 12, 3, K0); cv.hline(41, 48, 4, K3)   # 교무실 문 + 이름표
    hero(cv, a, 28, G, 'walk', k=1); person(cv, 'adult', 45, G, flip=True)


def c35aB(cv, a):   # 거절: 소총을 모래바닥에 내려놓고 물러섬
    for x in range(2, SW - 2):
        if x % 3 == 0: cv.put(x, G + 2, K2)
    ground(cv); cv.hline(18, 30, G - 1, K0); cv.rect(16, G - 2, 3, 2, K0)   # 땅에 놓인 소총
    hero(cv, a, 12, G, 'step_back')
    for i, x in enumerate((38, 43, 48, 53)): person(cv, 'adult', x, G, flip=True, c=K0 if i % 2 else K1)


def c35aA(cv, a):   # 쏨(그리지 않음): 열린 철창으로 사람들이 걸어 나가고, 주인공은 등을 돌림 + 연기 한 줄
    ground(cv)
    for x in range(30, 54, 3): cv.vline(x, 6, G, K0)
    cv.hline(30, 53, 6, K0); cv.rect(31, 7, 8, G - 7, K3); [cv.vline(x, 7, G, K0) for x in (24, 27)]; cv.hline(24, 30, 7, K0)   # 열린 철창 문
    for x in (36, 44): person(cv, 'adult', x, G, flip=True, c=K1)
    person(cv, 'adult', 20, G, flip=True)
    hero(cv, a, 8, G, 'turn_away')
    for i in range(5): cv.put(14 + (i % 2), 4 + i, K2)   # 연기 한 줄


def c36B(cv, a):   # 빌리지 않음: 돌아서서 손편지 / (어른) 전화를 닫고 손글씨 카드
    ground(cv)
    if not a:
        door(cv, 6, 9, 17); hero(cv, a, 24, G, 'walk', k=0, flip=True)
        paper(cv, 36, 10, 14, 11, 3); rows(cv, ['#.#', '###', '.#.'], 46, 17, {'#': K0})   # 하트 편지
    else:
        cv.rect(8, G - 9, 40, 2, K0); cv.vline(10, G - 7, G, K0); cv.vline(45, G - 7, G, K0)
        cv.rect(14, G - 11, 7, 2, K0)   # 엎어 둔 전화
        paper(cv, 26, G - 17, 12, 8, 2); rows(cv, ['#.#', '###', '.#.'], 34, G - 12, {'#': K0}); hero(cv, a, 52, G, 'look_down', flip=True)


def c36A(cv, a):   # 빌림: 형이 건넨 돈으로 산 선물 / (어른) 전화 + 차용증
    ground(cv)
    if not a:
        cv.rect(30, 6, 22, 14, K1); cv.rect(31, 7, 20, 12, K2); gift(cv, 36, 9)   # 가게 진열장 속 선물
        hero(cv, a, 14, G, 'reach'); paper(cv, 20, G - 13, 6, 4, 1); gift(cv, 22, G - 9)
    else:
        phone(cv, 14, 10); paper(cv, 28, 9, 14, 12, 3, seal=True); hero(cv, a, 50, G, 'idle', flip=True)


def c37A(cv, a):   # 팔을 붙잡음: 낡은 다리 앞에서 어른의 팔을 꼭
    bridge(cv, 30, SW - 2, crack=44); ground(cv, G, K1); person(cv, 'adult', 27, G, flip=True); hero(cv, a, 19, G, 'reach')


def c37C(cv, a):   # 먼저 물음: 다리 입구에서 손을 들어 세우고 마주 섬
    bridge(cv, 32, SW - 2, crack=40); ground(cv); hero(cv, a, 16, G, 'reach'); person(cv, 'adult', 27, G, flip=True)
    for i in range(3): cv.put(40 + i, G - 12 - i, K0)   # 금 간 나무판을 가리킴


def c37B(cv, a):   # 알려 주고 둠: 꺾인 나무판, 다리 위 떨어진 모자, 둑의 구급상자 — 사람은 그리지 않음
    bridge(cv, 24, SW - 2, broken=True); ground(cv); cv.rect(44, G - 7, 4, 1, K0); cv.rect(45, G - 8, 2, 1, K0)   # 떨어진 모자
    hero(cv, a, 12, G, 'look_down'); aid(cv, 16, G - 5)


SCENES = {   # (문항, 선택 key) → (그림 함수, 밤 하늘)
    'c3-1': {'B': c31B, 'C': c31C, 'A': c31A},
    'c3-2': {'B': c32B, 'C': c32C, 'A': c32A},
    'c3-3': {'A': c33A, 'C': c33C, 'B': c33B},
    'c3-4': {'kid': {'A': c34kA, 'B': c34kB}, 'adult': {'A': c34aA, 'B': c34aB}},
    'c3-5': {'kid': {'A': c35kA, 'C': c35kC, 'B': c35kB}, 'adult': {'B': c35aB, 'A': c35aA}},
    'c3-6': {'B': c36B, 'A': c36A},
    'c3-7': {'A': c37A, 'C': c37C, 'B': c37B},
}
NIGHT = {'c3-1', 'c3-2', 'c3-3', 'c3-7'}


# ───────── 문항 상황 그림(읽는 동안·고르는 동안 흰 천에 — 대본 v3 sit.<id> '뒷벽 환등 …' 지문) ─────────
def s31(cv, a):   # 문 앞: 닫힌 현관문 앞에 선 그림자 손님
    ground(cv); cv.rect(10, G - 22, 30, 22, K2); door(cv, 21, 9, 16); person(cv, 'big' if a else 'adult', 46, G, flip=True)
    for i in range(3): cv.put(31 + i, G - 12, K0) if i != 1 else None


def s32(cv, a):   # 약국 + 아픈 아내가 누운 집
    ground(cv); ax = 30; cv.rect(ax, 8, 23, G - 8, K2); cv.rect(ax - 1, 6, 25, 3, K0); cv.rect(ax + 3, 12, 8, 8, K0); cv.rect(ax + 14, 12, 7, G - 12, K1)
    cv.rect(ax + 16, 1, 5, 5, K3); cv.vline(ax + 18, 2, 4, K0); cv.hline(ax + 17, ax + 19, 3, K0)
    house(cv, 4, 18, 14, wins=((4, 4),), lit=(0,)); bottle(cv, ax + 5, 13, K3)


def s33(cv, a):   # 길에 떨어진 은빛 반지
    ground(cv); lamp_post(cv, 12)
    rows(cv, ['.###.', '#...#', '#...#', '.###.'], 30, G - 4, {'#': K0}); sparkle(cv, 37, G - 7); sparkle(cv, 26, G - 9)


def s34(cv, a):   # (어린이) 할머니 집과 둑 / (어른) 어머니 집과 철조망
    ground(cv); rain(cv, 7); house(cv, 4, 18, 14, wins=((4, 4),), lit=(0,))
    if not a:
        for x in range(32, SW - 3): cv.vline(x, G - 9 + abs(x - 44) // 3, G, K1)
        for x in range(32, SW - 3, 3): cv.put(x, G - 10 + abs(x - 44) // 3, K0)
    else:
        for x in (34, 42, 50): cv.vline(x, G - 12, G, K0)
        for y in (G - 10, G - 6): [cv.put(x, y + (x % 2), K0) for x in range(33, 52)]


def s35(cv, a):   # (어린이) 학교 복도의 형들과 동생 / (어른) 모래땅의 붙잡힌 사람들
    if not a:
        hallway(cv); person(cv, 'small', 30, G); person(cv, 'kid', 22, G, c=K1); person(cv, 'kid', 38, G, flip=True, c=K1)
    else:
        for x in range(2, SW - 2):
            if x % 3 == 0: cv.put(x, G + 2, K2)
        ground(cv)
        for i, x in enumerate((30, 36, 42, 48, 54)): person(cv, 'adult', x, G, flip=True, c=K1 if i % 2 else K0)
        person(cv, 'big', 12, G); cv.vline(16, G - 9, G - 3, K0)


def s36(cv, a):   # 가게 진열장의 선물과 형 방 문
    ground(cv); door(cv, 8, 9, 17); cv.rect(28, 6, 24, 15, K1); cv.rect(29, 7, 22, 13, K2); gift(cv, 36, 9)
    if a: phone(cv, 22, G - 10)


def s37(cv, a):   # 낡은 다리와 건너려는 어른
    bridge(cv, 28, SW - 2, crack=44); ground(cv); person(cv, 'adult', 22, G)


SITS = {'c3-1': s31, 'c3-2': s32, 'c3-3': s33, 'c3-4': s34, 'c3-5': s35, 'c3-6': s36, 'c3-7': s37}


def slides():
    out, idx = {}, {'kid': {}, 'adult': {}}
    for mode in ('kid', 'adult'):
        for item, tab in SCENES.items():
            t = tab.get(mode, tab) if 'kid' in tab else tab
            for key, fn in t.items():
                nm = 'sl_%s_%s_%s' % (item.replace('-', ''), key, 'a' if mode == 'adult' else 'k')
                cv = base(item in NIGHT); fn(cv, mode == 'adult'); out[nm] = cv
                idx[mode].setdefault(item, {})[key] = nm
        for item, fn in SITS.items():   # 상황 그림(키 'sit')
            nm = 'sl_%s_sit_%s' % (item.replace('-', ''), 'a' if mode == 'adult' else 'k')
            cv = base(item in NIGHT); fn(cv, mode == 'adult'); out[nm] = cv; idx[mode].setdefault(item, {})['sit'] = nm
    return out, idx


if __name__ == '__main__':   # 미리 보기: 모든 그림을 4배로 한 장에
    from draw_stage_room import up
    out, idx = slides(); names = list(out)
    cols = 6; im = Image.new('RGB', ((SW + 4) * cols * 4, ((len(names) + cols - 1) // cols) * (SH + 4) * 4), '#1E1A2E')
    for i, n in enumerate(names): im.paste(up(out[n]), ((i % cols) * (SW + 4) * 4, (i // cols) * (SH + 4) * 4))
    # 검수 뒤 판(검수 전 = shots_review/room_v1/slides_ch3_all.png)
    p = os.path.join(ROOT, 'shots_review', 'fable_room', 'slides_ch3_all_after.png'); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p); print(p, len(names))
