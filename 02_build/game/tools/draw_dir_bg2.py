#!/usr/bin/env python3
"""프롤로그 배경 도트 — 교실(겹 3) · 하굣길(겹 2, 하늘·앞 실루엣은 골목 것 재사용) · 부엌(겹 2) · 밤 방(침대 구도·컴퓨터 구도, 겹 2씩).
축척: 발 줄 y=150, 문 54칸(어른 36×1.5), 어린이 책상·식탁 23칸, 창턱 ≥ 20칸. 색은 장면마다 16~28색, 디더는 베이어.
출력: assets_src/dir/bg_{cls_sky,cls_room,cls_fg,st_far,st_main,kit_wall,kit_fg,bed_wall,bed_fg,room_night_wall,room_night_fg}.png"""
import os, sys, json, random, math
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas
from draw_dir_bg import grad, wood_floor, ring, disc, brick, bay, item, IN, EX, SKY, H, FLOOR, OUT
from PIL import Image


def save(name, cv, par, meta):
    im = cv.image(); im.save(os.path.join(OUT, name + '.png'))
    im.resize((im.width * 3, im.height * 3), Image.NEAREST).save(os.path.join(OUT, name + '_x4.png'))
    meta[name] = {'w': im.width, 'h': im.height, 'par': par, 'colors': len({c for c in im.getdata() if c[3] > 0})}


# ───────── 교실 ─────────
C = {'w0': '#A27B66', 'w1': '#C9A07E', 'w2': '#E3C29A', 'w3': '#F2D9B2', 'wd0': '#5A3A2E', 'wd1': '#7E5038', 'wd2': '#9E6A46',
     'fr': '#F4E6CC', 'fr0': '#C9B48C', 'ck0': '#8E6448', 'ck1': '#B8875A', 'dk0': '#7E5E46', 'dk1': '#B48A5E', 'dk2': '#D9B07E',
     'mt': '#7A7890', 'mt0': '#4E4A66', 'ch': '#5E7EA0', 'ch0': '#3E5678', 'out': '#1E1A2E', 'p1': '#F7C77E', 'p2': '#E9A0A0', 'p3': '#A9C79A', 'p4': '#9FD0F0'}


def cls_sky():
    W = 470; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 130, SKY[1:])
    disc(cv, 300, 96, 12, '#FBE3A6'); disc(cv, 300, 96, 9, '#FFF6E5')
    for (cx, cy, w) in [(80, 30, 60), (220, 22, 44), (380, 40, 70), (140, 60, 50)]:
        for i in range(w): cv.put(cx - w // 2 + i, cy, '#C9666C'); cv.put(cx - w // 2 + i, cy + 1, '#F2A863' if abs(i - w / 2) < w / 3 else '#E6845E')
    # 먼 아파트·운동장 나무 실루엣
    rnd = random.Random(2); x = 0
    while x < W:
        bw = rnd.randint(18, 34); top = rnd.randint(70, 92)
        cv.rect(x, top, bw, H - top, '#6E4275' if rnd.random() < 0.5 else '#5A3A6A')
        for wy in range(top + 4, 120, 6):
            for wx in range(x + 3, x + bw - 3, 5):
                if rnd.random() < 0.2: cv.rect(wx, wy, 2, 2, '#F7C77E')
        x += bw + rnd.randint(0, 6)
    for tx in range(10, W, 46):  # 운동장 가 나무
        r = 9 + (tx % 3)
        for y in range(-r, r + 1):
            for xx in range(-r, r + 1):
                if xx * xx + y * y <= r * r: cv.put(tx + xx, 104 + y, '#3E2E58' if (xx + y) % 5 else '#4E3A66')
    cv.rect(0, 106, W, H - 106, '#4E3A66')
    return cv


def cls_sky_day():
    """흐린 오후 하늘(검수: '쉬는 시간' 낮 장면용) — 회청 구름 + 회색 아파트·나무"""
    W = 470; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 130, ['#9AA6BC', '#AEB8CA', '#C2CAD8', '#D2D8E2'])
    for (cx, cy, w) in [(80, 30, 70), (230, 20, 56), (390, 40, 80), (150, 58, 60)]:
        for i in range(w): cv.put(cx - w // 2 + i, cy, '#E2E7EE'); cv.put(cx - w // 2 + i, cy + 1, '#C8D1DF' if abs(i - w / 2) < w / 3 else '#B4BECC')
    rnd = random.Random(2); x = 0
    while x < W:
        bw = rnd.randint(18, 34); top = rnd.randint(70, 92)
        cv.rect(x, top, bw, H - top, '#8A94A8' if rnd.random() < 0.5 else '#7A8498')
        for wy in range(top + 4, 120, 6):
            for wx in range(x + 3, x + bw - 3, 5):
                if rnd.random() < 0.2: cv.rect(wx, wy, 2, 2, '#AEB8CA')
        x += bw + rnd.randint(0, 6)
    for tx in range(10, W, 46):
        r = 9 + (tx % 3)
        for y in range(-r, r + 1):
            for xx in range(-r, r + 1):
                if xx * xx + y * y <= r * r: cv.put(tx + xx, 104 + y, '#5E7A66' if (xx + y) % 5 else '#6E8A72')
    cv.rect(0, 106, W, H - 106, '#6E7A70')
    return cv


def desk(cv, x, y, w, front=True, dim=False):
    """모둠 책상(윗면 y, 다리는 바닥까지). dim = 뒤쪽 줄(어둡게)"""
    t0, t1, t2 = (C['dk0'], C['dk0'], C['dk1']) if dim else (C['dk0'], C['dk1'], C['dk2'])
    cv.rect(x, y, w, 3, t1); cv.hline(x, x + w - 1, y, t2); cv.hline(x, x + w - 1, y + 3, t0)
    if front: cv.rect(x + 2, y + 4, w - 4, 6, C['dk0'] if not dim else C['wd0'])
    for lx in (x + 2, x + w - 4): cv.rect(lx, y + 4, 2, FLOOR - y - 4, C['mt0'] if dim else C['mt']); cv.put(lx, FLOOR - 1, C['out'])


def chair(cv, x, dim=False):
    c0, c1 = (C['ch0'], C['ch0']) if dim else (C['ch0'], C['ch'])
    cv.rect(x, 136, 9, 2, c1); cv.rect(x, 124, 2, 12, c1); cv.rect(x - 1, 122, 4, 3, c1)
    cv.vline(x + 1, 138, FLOOR - 1, C['mt0']); cv.vline(x + 8, 138, FLOOR - 1, C['mt0'])


def cls_room():
    W = 448; cv = Canvas(W, H)
    # 벽(노을이 비친 크림색) — 창은 뚫어 둠(하늘 겹이 보임)
    grad(cv, 0, 0, W, 120, [C['w1'], C['w2'], C['w3'], C['w2']])
    cv.rect(0, 0, W, 10, C['w0']); cv.hline(0, W - 1, 10, C['fr0'])
    for (wx0, wx1) in [(76, 144), (260, 328)]:
        cv.rect(wx0 - 3, 37, wx1 - wx0 + 6, 70, C['fr'])
        for y in range(40, 104):
            for x in range(wx0, wx1): cv.px.pop((x, y), None)
        for x in (wx0 + (wx1 - wx0) // 2,): cv.rect(x - 1, 40, 3, 64, C['fr'])
        cv.rect(wx0, 70, wx1 - wx0, 2, C['fr'])
        cv.rect(wx0 - 5, 104, wx1 - wx0 + 10, 4, C['fr0']); cv.hline(wx0 - 5, wx1 + 4, 104, C['fr'])  # 창턱
        for k in range(3): cv.put(wx0 + 6 + k * 14, 106, C['p3'])                                  # 작은 화분
    # 게시판(코르크) + 학습지·그림
    cv.rect(160, 46, 84, 46, C['wd1']); cv.rect(162, 48, 80, 42, C['ck1'])
    rnd = random.Random(5)
    for (px, py, pw, ph, col) in [(166, 52, 14, 18, C['fr']), (184, 50, 16, 12, C['p2']), (204, 54, 12, 16, C['p3']), (220, 50, 18, 14, C['fr']), (170, 74, 20, 12, C['p4']), (196, 72, 14, 14, C['p1']), (216, 70, 20, 16, C['fr'])]:
        cv.rect(px, py, pw, ph, col); cv.put(px + pw // 2, py, C['p2'] if col != C['p2'] else C['ch'])
        for ly in range(py + 3, py + ph - 2, 3): cv.hline(px + 2, px + pw - 3, ly, C['fr0'] if col == C['fr'] else C['w0'])
    cv.rect(342, 46, 30, 22, C['fr']); cv.rect(344, 48, 26, 18, C['p3'])  # 반 목표 판
    for ly in range(51, 64, 4): cv.hline(347, 366, ly, C['fr'])
    # 굽도리 판자(나무) + 바닥 마루
    cv.rect(0, 120, W, 30, C['wd1']); cv.hline(0, W - 1, 120, C['wd2'])
    for x in range(0, W, 16): cv.vline(x, 121, FLOOR - 1, C['wd0'])
    wood_floor(cv, 0, W, ['#4A2E28', '#7A4E3A', '#93603F', '#B47A50'], seed=8)
    # 문틀 자리(문 54칸 = 소품 prop_cls_door 28×56)
    for dx in (30, 386): cv.rect(dx, 92, 32, 58, C['wd0']); cv.rect(dx + 2, 94, 28, 56, C['out'])
    # 뒤쪽 줄 책상·의자(어둡게, 깊이감)
    for x in (66, 110, 300, 344): desk(cv, x, 132, 30, front=False, dim=True); chair(cv, x + 32, dim=True)
    # 우리 모둠 책상(가운데): 윗면 y 127 = 바닥 위 23칸
    desk(cv, 186, 127, 84)
    return cv


def cls_fg():
    W = 600; cv = Canvas(W, H); c0, c1 = '#1E1A2E', '#2E2447'
    for x0 in (20, 330, 520):  # 앞쪽 책상 모서리 실루엣(아래 가장자리만)
        cv.rect(x0, H - 16, 54, 3, c0); cv.rect(x0 + 4, H - 13, 3, 13, c0); cv.rect(x0 + 46, H - 13, 3, 13, c0); cv.hline(x0, x0 + 53, H - 16, c1)
    return cv


# ───────── 하굣길 ─────────
def st_far():
    W = 560; cv = Canvas(W, H); rnd = random.Random(21); x = 0
    while x < W:
        bw = rnd.randint(30, 60); top = rnd.randint(56, 100); col = '#4E3A66' if rnd.random() < 0.5 else '#3E2E58'
        cv.rect(x, top, bw, FLOOR - top + 10, col); cv.hline(x, x + bw - 1, top, '#6A4A78')
        if bw > 46:  # 아파트: 층마다 줄
            for y in range(top + 5, FLOOR, 6): cv.hline(x + 2, x + bw - 3, y, '#2F2447')
        for wy in range(top + 3, FLOOR - 4, 6):
            for wx in range(x + 3, x + bw - 4, 6):
                if rnd.random() < 0.16: cv.rect(wx, wy, 3, 3, '#F7C77E')
        x += bw + rnd.randint(-2, 4)
    # 학교 시계탑(멀리)
    cv.rect(60, 34, 16, 60, '#3E2E58'); cv.rect(56, 30, 24, 6, '#2F2447'); disc(cv, 68, 44, 4, '#C98A6A'); cv.put(68, 43, '#2F2447')
    for (x0, x1, y0, sag) in [(0, 280, 58, 12), (280, 560, 60, 14)]:
        for xx in range(x0, x1): t = (xx - x0) / (x1 - x0); cv.put(xx, int(y0 + sag * 4 * t * (1 - t)), '#2F2447')
    return cv


def st_main():
    W = 640; cv = Canvas(W, H); E = EX
    # 인도: 보도블록 선이 또렷하게(주인공이 이 선만 밟음)
    cv.rect(0, FLOOR, W, 26, E['gr3']); cv.hline(0, W - 1, FLOOR, E['gr4'])
    for y in (FLOOR + 8, FLOOR + 17): cv.hline(0, W - 1, y, E['gr0'])
    for x in range(0, W, 12):
        cv.vline(x, FLOOR + 1, FLOOR + 7, E['gr0']); cv.vline(x + 6, FLOOR + 9, FLOOR + 16, E['gr0']); cv.vline(x + 3, FLOOR + 18, FLOOR + 25, E['gr0'])
    for x in range(0, W, 24): cv.rect(x + 2, FLOOR + 2, 3, 2, E['gr4'])  # 반짝이는 블록 모서리
    cv.rect(0, FLOOR + 26, W, 3, E['cw3']); cv.rect(0, FLOOR + 29, W, H - FLOOR - 29, '#3A2E48')  # 연석 + 차도
    for x in range(10, W, 40): cv.rect(x, H - 6, 18, 2, '#C9A07E')
    # 건물들: 문구점 → 셔터 내린 가게 → 담 → 가로등 → 좁은 골목 입구 → 모퉁이 집
    def bldg(x, w, top, col, trim):
        cv.rect(x, top, w, FLOOR - top, col); cv.hline(x, x + w - 1, top, trim); cv.rect(x, top + 1, w, 2, E['cw1'])
    bldg(0, 150, 60, E['cw2'], E['cw4'])
    cv.rect(10, 74, 130, 14, E['wd0']); cv.rect(12, 76, 126, 10, '#E8B85A')               # 문구점 간판(글자 대신 그림 조각)
    for i, col in enumerate(['#B84A4A', '#4E6A8A', '#7FA67A', '#FFF6E5', '#E9A0A0']): cv.rect(22 + i * 22, 78, 12, 6, col)
    cv.rect(14, 96, 70, 40, E['gl0']); cv.rect(16, 98, 66, 36, E['gl1'])                  # 진열창
    for i in range(6): cv.rect(20 + i * 10, 120 - (i % 3) * 4, 7, 14 + (i % 3) * 4, ['#E8B85A', '#B84A4A', '#9FD0F0', '#7FA67A', '#E9A0A0', '#FFF6E5'][i])
    cv.rect(96, 96, 26, 54, E['wd1']); cv.rect(98, 98, 22, 52, E['gl0']); cv.put(116, 124, E['gold'])    # 문 54칸
    cv.rect(126, 128, 20, 22, '#E8B85A'); cv.rect(128, 130, 16, 4, '#B84A4A')              # 바깥 뽑기 기계
    bldg(150, 120, 70, E['cw1'], E['cw3'])
    cv.rect(162, 92, 96, 58, E['met0'])
    for y in range(94, FLOOR, 3): cv.hline(162, 257, y, E['met'])                          # 셔터
    cv.rect(170, 80, 80, 10, E['cw0'])
    brick(cv, 270, 104, 120, FLOOR - 104); cv.hline(270, 389, 104, E['br2']); cv.rect(270, 101, 120, 3, E['cw2'])
    for px in (284, 330, 360): cv.rect(px, FLOOR - 8, 9, 8, E['br0']); [cv.put(px + i, FLOOR - 10 - (i % 3), E['pl1']) for i in range(9)]
    bldg(390, 140, 50, E['cw2'], E['cw4'])
    cv.rect(404, 70, 30, 22, E['out']); cv.rect(405, 71, 28, 20, E['gl1']); cv.rect(407, 73, 8, 8, E['in1'])
    cv.rect(450, 96, 26, 54, E['wd0']); cv.rect(452, 98, 22, 52, E['wd1'])                 # 대문 54칸
    cv.rect(486, 100, 34, 30, E['gl0']); cv.rect(488, 102, 30, 26, E['gl1'])
    # 가로등(x 528)
    cv.rect(526, 40, 4, FLOOR - 40, E['met0']); cv.vline(527, 40, FLOOR - 1, E['met']); cv.rect(522, 40, 12, 4, E['met0']); cv.rect(524, 44, 8, 2, E['in3'])
    cv.rect(536, 84, 10, 2, E['met0'])  # 매단 간판 팔
    # 좁은 골목 입구(어둑한 틈 + 멀리 따뜻한 불빛 한 점)
    cv.rect(548, 40, 40, FLOOR - 40, '#2E2447'); grad(cv, 552, 60, 32, 90, ['#2E2447', '#3E2E58', '#4E3A66'])
    cv.rect(564, 118, 6, 8, E['in2']); cv.put(566, 116, E['in3'])
    for y in range(126, FLOOR): cv.hline(552 + (FLOOR - y) // 6, 583 - (FLOOR - y) // 6, y, E['gr1'])
    bldg(588, 52, 56, E['cw1'], E['cw3']); cv.rect(598, 74, 18, 16, E['gl0']); cv.rect(600, 76, 5, 5, E['in1'])
    return cv


# ───────── 부엌 ─────────
K = {'w0': '#7A5A52', 'w1': '#9E7A66', 'w2': '#C29C7E', 'w3': '#E0BC96', 'tl0': '#8FB8B0', 'tl1': '#C3DCD4', 'cb0': '#6A4A3A', 'cb1': '#8E6448', 'cb2': '#B4865C',
     'tb0': '#7E5038', 'tb1': '#A86E4A', 'tb2': '#C9905E', 'out': '#1E1A2E', 'mt': '#AFA9B2', 'mt0': '#76717F', 'ng0': '#24304A', 'ng1': '#34406A', 'cr': '#FFF6E5', 'L': '#FBE3A6', 'rd': '#B84A4A', 'gn': '#7FA67A'}


def kit_wall():
    W = 384; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [K['w0'], K['w1'], K['w2'], K['w2']])
    cv.rect(0, 0, W, 8, K['cb0'])
    # 창(밤: 남색 하늘 + 건너편 불빛)
    cv.rect(58, 44, 54, 44, K['cb1']); cv.rect(61, 47, 48, 38, K['ng0']); cv.rect(61, 70, 48, 15, K['ng1'])
    for (x, y) in [(66, 74), (76, 72), (90, 76), (100, 73), (70, 52), (98, 56)]: cv.rect(x, y, 2, 2, K['L'])
    cv.vline(85, 47, 84, K['cb1']); cv.rect(56, 88, 58, 3, K['cb2'])
    # 냉장고
    cv.rect(10, 66, 34, 84, K['mt']); cv.rect(12, 68, 30, 80, K['cr']); cv.hline(12, 41, 100, K['mt']); cv.rect(38, 74, 2, 16, K['mt0']); cv.rect(38, 106, 2, 20, K['mt0'])
    cv.rect(16, 78, 6, 5, K['rd']); cv.rect(24, 112, 8, 6, K['gn'])  # 자석 메모
    # 조리대 + 타일 + 가스레인지 + 위 찬장
    cv.rect(286, 60, 98, 60, K['tl1'])
    for x in range(286, 384, 8): cv.vline(x, 60, 119, K['tl0'])
    for y in range(60, 120, 8): cv.hline(286, 383, y, K['tl0'])
    cv.rect(280, 20, 104, 32, K['cb1']); cv.hline(280, 383, 51, K['cb0'])
    for x in (282, 316, 350): cv.rect(x, 22, 32, 28, K['cb2']); cv.put(x + 28, 36, K['mt0'])
    cv.rect(280, 120, 104, 30, K['cb1']); cv.rect(280, 120, 104, 4, K['mt'])               # 조리대(23칸 위 = 127)
    for x in (284, 318, 352): cv.rect(x, 128, 30, 20, K['cb2']); cv.put(x + 15, 132, K['mt0'])
    cv.rect(300, 114, 28, 6, K['mt0']); cv.rect(304, 111, 8, 3, K['out']); cv.rect(316, 111, 8, 3, K['out'])  # 가스레인지
    cv.rect(302, 102, 14, 9, K['rd']); cv.hline(302, 315, 102, '#E9A0A0')                  # 냄비
    # 벽 달력·시계
    cv.rect(140, 40, 26, 34, K['cr']); cv.rect(140, 40, 26, 7, K['rd'])
    for y in range(50, 72, 4):
        for x in range(143, 164, 4): cv.put(x, y, K['mt0'])
    disc(cv, 230, 40, 7, K['cr']); ring(cv, 230, 40, 7, K['cb0']); cv.vline(230, 35, 40, K['out']); cv.hline(230, 233, 40, K['out'])
    # 식탁(윗면 y 127 = 23칸) + 반찬·밥그릇(김은 엔진 소품)
    cv.rect(176, 127, 64, 3, K['tb1']); cv.hline(176, 239, 127, K['tb2']); cv.hline(176, 239, 130, K['tb0'])
    for lx in (180, 234): cv.rect(lx, 131, 3, FLOOR - 131, K['tb0'])
    for (bx, col) in [(184, K['cr']), (220, K['cr'])]:
        cv.rect(bx, 122, 10, 5, col); cv.hline(bx + 1, bx + 8, 121, '#F2A65A' if bx > 200 else K['cr']); cv.hline(bx, bx + 9, 126, K['mt'])
    cv.rect(202, 123, 10, 4, K['gn']); cv.hline(202, 211, 123, '#A9C79A')                  # 반찬 접시
    cv.rect(196, 124, 4, 3, K['rd'])
    # 바닥(장판 느낌의 따뜻한 마루)
    wood_floor(cv, 0, W, ['#5A3A2E', '#8E6448', '#A87A52', '#C9905E'], seed=12)
    return cv


def kit_fg():
    W = 520; cv = Canvas(W, H); c0 = '#1E1A2E'
    cv.rect(0, H - 10, 40, 10, c0); cv.rect(440, H - 14, 50, 14, c0)
    return cv


# ───────── 밤 방(침대 구도 / 컴퓨터 구도) ─────────
R = {'w0': '#1E2238', 'w1': '#2B2F4E', 'w2': '#3D4470', 'w3': '#56609A', 'fl0': '#1A1A2C', 'fl1': '#2A2A44', 'fl2': '#3A3A5A', 'fl3': '#4E4E78',
     'wd0': '#2E2434', 'wd1': '#463848', 'wd2': '#5E4C5E', 'out': '#0F0E1A', 'sky': '#24304A', 'L': '#FBE3A6', 'Lb': '#BFD2F0', 'bed': '#5E8682', 'bed1': '#8FB8B0', 'pil': '#C3CEDF'}


def room_base(W):
    cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [R['w0'], R['w1'], R['w1'], R['w2']])
    for x in range(0, W, 10): cv.vline(x, 12, 140, R['w0'] if (x // 10) % 2 else R['w1'])  # 벽지 줄
    cv.rect(0, 140, W, 10, R['wd1']); cv.hline(0, W - 1, 140, R['wd2'])
    wood_floor(cv, 0, W, [R['fl0'], R['fl1'], R['fl2'], R['fl3']], seed=31)
    return cv


def window(cv, x, y, w, h):
    cv.rect(x - 3, y - 3, w + 6, h + 6, R['wd1']); cv.rect(x, y, w, h, R['sky'])
    rnd = random.Random(x)
    for i in range(6):  # 건너편 아파트 불빛
        bx = x + 2 + i * (w // 6); cv.rect(bx, y + h - 18 + (i % 2) * 4, w // 6 - 2, 18, '#1E2540')
        for k in range(3):
            if rnd.random() < 0.5: cv.rect(bx + 1, y + h - 15 + k * 5, 2, 2, R['L'])
    disc(cv, x + w - 10, y + 8, 4, '#E8E4DC'); disc(cv, x + w - 9, y + 7, 3, R['sky'])     # 초승달
    cv.vline(x + w // 2, y, y + h - 1, R['wd1']); cv.rect(x - 5, y + h + 3, w + 10, 3, R['wd2'])
    cv.rect(x - 8, y - 6, 6, h + 14, '#4A5A8A'); cv.rect(x + w + 2, y - 6, 6, h + 14, '#4A5A8A')  # 커튼


def bed(cv, x0, x1):
    """다리 있는 낮은 침대(검수 v2: 잘 보이게) — 매트 윗면 y 137(주인공 누운 그림의 발 기준 y 140), 머리판·발판·베개·이불 끝자락"""
    cv.rect(x0, 112, 5, 38, R['wd1']); cv.rect(x0 + 1, 113, 3, 36, R['wd2']); cv.rect(x0 - 1, 110, 7, 3, '#7A6478')   # 머리판
    cv.rect(x1 - 4, 126, 4, 24, R['wd1']); cv.rect(x1 - 3, 127, 2, 22, R['wd2'])                                     # 발판
    cv.rect(x0 + 5, 137, x1 - x0 - 9, 4, '#C3CEDF'); cv.hline(x0 + 5, x1 - 5, 137, '#E9E4DC')                         # 매트(흰 시트)
    cv.rect(x0 + 5, 141, x1 - x0 - 9, 4, R['wd2']); cv.hline(x0 + 5, x1 - 5, 144, R['wd0'])                            # 옆 틀
    for lx in (x0 + 6, x1 - 8): cv.rect(lx, 145, 3, 5, R['wd1'])                                                       # 다리
    cv.rect(x0 + 5, 145, x1 - x0 - 9, 5, R['fl0'])                                                                    # 침대 밑 그늘
    cv.rect(x0 + 6, 129, 16, 8, '#E9E4DC'); cv.rect(x0 + 7, 130, 14, 6, '#C3CEDF'); cv.hline(x0 + 7, x0 + 20, 135, '#8E8AA0')  # 베개
    cv.rect(x1 - 30, 137, 26, 6, '#5E8682'); cv.hline(x1 - 30, x1 - 5, 137, '#8FB8B0')                                # 발치로 늘어진 이불 끝


def kid_desk(cv, x, w):
    cv.rect(x, 127, w, 3, R['wd2']); cv.hline(x, x + w - 1, 127, '#7A6478'); cv.rect(x + w - 22, 130, 20, 16, R['wd1']); cv.hline(x + w - 22, x + w - 3, 137, R['wd0'])
    cv.rect(x + 2, 130, 3, 20, R['wd1'])


def bed_wall():
    W = 384; cv = room_base(W)
    window(cv, 244, 50, 50, 48)
    # 낮은 침대(요 위 이불은 주인공 그림): 머리 쪽 = 앞쪽 x 작음
    bed(cv, 92, 166)
    # 책상(주인공이 나중에 앉는 곳) + 스탠드 + CD 자리
    kid_desk(cv, 300, 64)
    cv.vline(352, 112, 126, '#76717F'); cv.line(352, 112, 344, 108, '#76717F'); cv.rect(340, 106, 7, 3, '#4E6E66')
    cv.rect(304, 116, 8, 11, '#B84A4A'); cv.rect(312, 118, 6, 9, '#4E6A8A')                # 책
    # 벽: 시계 자리(소품) · 포스터 · 옷걸이
    train_poster(cv, 160, 60, 30, 26); landscape_frame(cv, 170, 88, 14, 14)   # 검수 v4: 단색 면 → 작은 그림
    cv.rect(30, 60, 4, 70, R['wd2']); cv.rect(20, 58, 24, 3, R['wd2']); cv.rect(22, 62, 16, 28, '#7FA67A'); cv.rect(24, 62, 12, 3, '#4E6E52')  # 옷걸이 + 목도리 걸린 겉옷
    return cv


def room_night_wall():
    W = 384; cv = room_base(W)
    window(cv, 150, 48, 52, 50)
    # 방문 자리(소품 prop_room_door 28×56): 문틀만
    cv.rect(44, 92, 36, 58, R['wd1']); cv.rect(46, 94, 32, 56, R['out'])
    # 책상(윗면 y 127) — 컴퓨터는 소품
    kid_desk(cv, 250, 100)
    cv.rect(256, 118, 6, 9, '#B84A4A'); cv.rect(338, 116, 8, 11, '#4E6A8A')
    # 벽 포스터·액자 — 검수 v4: 단색 면 → 작은 그림(기차 포스터 · 산 풍경 액자)
    train_poster(cv, 260, 52, 34, 26)
    landscape_frame(cv, 110, 70, 18, 22)
    return cv


def train_poster(cv, x, y, w, h):
    """남색 틀 포스터: 밤하늘 + 별 + 노란 광차(창 둘·바퀴) + 선로 + 아래 제목 띠(글자 대신 점 줄)."""
    cv.rect(x, y, w, h, '#3E4A72'); cv.rect(x + 2, y + 2, w - 4, h - 4, '#2C3A66')
    for (sx, sy) in ((5, 4), (12, 3), (24, 5), (29, 4), (19, 6)): cv.put(x + sx, y + sy, '#FBE3A6')
    cv.rect(x + 2, y + 15, w - 4, 2, '#46578A')
    cx = x + 8; cy = y + 9
    cv.rect(cx, cy, 16, 5, '#F7C77E'); cv.hline(cx, cx + 15, cy, '#FBE3A6'); cv.hline(cx, cx + 15, cy + 4, '#D9944E')
    cv.rect(cx + 2, cy + 1, 4, 2, '#5E6E9A'); cv.rect(cx + 10, cy + 1, 4, 2, '#5E6E9A'); cv.put(cx + 8, cy + 2, '#3A3150')
    cv.vline(cx + 7, cy - 3, cy - 1, '#76717F'); cv.put(cx + 7, cy - 4, '#D8343A')
    for bx in (cx + 3, cx + 12): cv.rect(bx - 1, cy + 5, 3, 2, '#1E1A2E'); cv.put(bx, cy + 5, '#ABA6AE')
    cv.hline(x + 2, x + w - 3, y + 17, '#ABA6AE')
    cv.rect(x + 2, y + h - 6, w - 4, 4, '#1E2540')
    for i in range(x + 5, x + w - 5, 2): cv.put(i, y + h - 4, '#F7C77E' if i < x + 18 else '#AFA9B2')
    cv.hline(x, x + w - 1, y + h, '#15182B')                                                         # 아래 그림자


def landscape_frame(cv, x, y, w, h):
    """나무 액자: 하늘(위 밝게) + 먼 산 두 겹 + 해 + 들판 + 유리 반사 빗금 한 줄."""
    cv.rect(x, y, w, h, R['wd2']); cv.hline(x, x + w - 1, y, R['wd1']); cv.rect(x + 2, y + 2, w - 4, h - 4, '#8FB8B0')
    cv.rect(x + 2, y + 2, w - 4, 5, '#B8D8CC'); cv.put(x + w - 6, y + 5, '#FBE3A6'); cv.put(x + w - 5, y + 5, '#FBE3A6'); cv.put(x + w - 6, y + 4, '#FFF6E5')
    for i in range(w - 4):
        t1 = y + 10 - abs(i - 4) // 2; t2 = y + 13 - abs(i - 10) // 3
        cv.vline(x + 2 + i, max(y + 6, t1), y + 13, '#5E8070'); cv.vline(x + 2 + i, max(y + 9, t2), y + h - 3, '#4E6E52')
    cv.rect(x + 2, y + h - 6, w - 4, 4, '#7FA67A'); cv.hline(x + 2, x + w - 3, y + h - 6, '#A9C79A')
    cv.put(x + 4, y + 3, '#FFF6E5'); cv.put(x + 5, y + 4, '#FFF6E5')                                 # 유리 반사
    cv.hline(x, x + w - 1, y + h, '#15182B')


def room_fg():
    W = 520; cv = Canvas(W, H); c0 = '#08070F'
    cv.rect(0, H - 12, 30, 12, c0); cv.rect(470, H - 16, 50, 16, c0)
    for i in range(14): cv.put(6 + i, H - 14 - (i % 3), c0)  # 바닥에 벗어 둔 옷 실루엣
    return cv


def main():
    meta = json.load(open(os.path.join(OUT, 'bgs.json'))) if os.path.exists(os.path.join(OUT, 'bgs.json')) else {}
    save('bg_cls_sky', cls_sky(), 0.15, meta); save('bg_cls_room', cls_room(), 1, meta); save('bg_cls_fg', cls_fg(), 1.25, meta)
    save('bg_cls_sky_day', cls_sky_day(), 0.15, meta)
    save('bg_st_far', st_far(), 0.45, meta); save('bg_st_main', st_main(), 1, meta)
    save('bg_kit_wall', kit_wall(), 1, meta); save('bg_kit_fg', kit_fg(), 1.2, meta)
    save('bg_bed_wall', bed_wall(), 1, meta); save('bg_bed_fg', room_fg(), 1.2, meta)
    save('bg_room_night_wall', room_night_wall(), 1, meta); save('bg_room_night_fg', room_fg(), 1.2, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    for n in ['bg_cls_room', 'bg_st_main', 'bg_kit_wall', 'bg_bed_wall', 'bg_room_night_wall']: print(n, meta[n])


if __name__ == '__main__':
    main()
