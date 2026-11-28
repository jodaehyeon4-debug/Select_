#!/usr/bin/env python3
"""3→4 현실(real.b34.*) + cut.4 「불 꺼진 교실, 작은 등불 하나」 도트 — Claude 손 도트.
배경: cut.4 책상 클로즈업(노란 수첩 + 닳은 지우개, 어두움) · 4장 정전된 동촌역(밤 하늘 + 승강장) · 복도와 반쯤 열린 부엌 문틈.
소품: 작은 등불 불씨 점화(5칸) · 책상 서랍(닫힘 / 열림·양말 / 열림·CD 케이스).
축척: 발 줄 y 150, 어린이 29 · 어른 36 · 문 54."""
import os, sys, json, math, random
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
from draw_dir_bg import grad, disc, bay, H, FLOOR, OUT
from draw_dir_bg2 import save as save_bg

META = json.load(open(os.path.join(OUT, 'fx.json')))


def save(name, frames, fps=6, loop=True):
    strip(frames, os.path.join(OUT, name + '.png'))
    META[name] = dict(fw=frames[0].w, fh=frames[0].h, n=len(frames), fps=fps, loop=loop, bubble=False)


# ───────── cut.4 책상 클로즈업(어두운 교실 책상 위) ─────────
DK = {'d0': '#140F1C', 'd1': '#1E1828', 'd2': '#2A2234', 'w0': '#3A2C30', 'w1': '#4A3838', 'w2': '#5A4640', 'g0': '#6B5A48',
      'y0': '#8A6A3E', 'y1': '#B88E52', 'y2': '#D8B070', 'p0': '#4E4656', 'p1': '#6E6678', 'e0': '#8E7E86', 'e1': '#B8A6AC', 'e2': '#D8CACE', 'cr': '#E8DEE0'}


def cut4_desk():
    W = 384; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 60, [DK['d0'], DK['d1'], DK['d2']])
    # 책상 윗면(원근: 위로 갈수록 좁아지는 판자 결)
    for y in range(60, H):
        k = (y - 60) / (H - 60)
        for x in range(W):
            c = DK['w1'] if k > 0.2 else DK['w0']
            if (x + int(y * 0.3)) % 37 == 0 or (y % 23 == 0): c = DK['w0']
            if k > 0.55 and (x * 7 + y * 3) % 53 == 0: c = DK['w2']
            cv.put(x, y, c)
    cv.hline(0, W - 1, 60, DK['w2']); cv.hline(0, W - 1, 61, DK['g0'])
    # 노란 수첩(펼친 채, 연필로 썼다 지운 자국)
    nx, ny, nw, nh = 120, 100, 104, 58
    cv.rect(nx + 3, ny + 3, nw, nh, DK['d1'])                              # 그림자
    cv.rect(nx, ny, nw, nh, DK['y1']); cv.rect(nx + 2, ny + 2, nw // 2 - 3, nh - 4, DK['y2']); cv.rect(nx + nw // 2 + 1, ny + 2, nw // 2 - 3, nh - 4, DK['y2'])
    cv.vline(nx + nw // 2, ny, ny + nh - 1, DK['y0']); cv.vline(nx + nw // 2 - 1, ny + 1, ny + nh - 2, DK['y1'])
    for i in range(6):
        y = ny + 10 + i * 8
        cv.hline(nx + 6, nx + nw // 2 - 6, y, DK['y1']); cv.hline(nx + nw // 2 + 6, nx + nw - 6, y, DK['y1'])
    rnd = random.Random(4)
    for i in range(4):  # 뭉개진 글자(썼다 지운 회색 얼룩)
        y = ny + 7 + i * 8
        for x in range(nx + 8, nx + nw // 2 - 8):
            if rnd.random() < 0.45: cv.put(x, y + rnd.choice((0, 1)), DK['p1'] if rnd.random() < 0.6 else DK['p0'])
    for x in range(nx + nw // 2 + 8, nx + nw - 20):  # 오른쪽 '왜 이쪽인가' 빈칸 — 네모 테두리만
        pass
    cv.rect(nx + nw // 2 + 8, ny + 12, 36, 10, DK['y2']); cv.hline(nx + nw // 2 + 8, nx + nw // 2 + 43, ny + 12, DK['p0']); cv.hline(nx + nw // 2 + 8, nx + nw // 2 + 43, ny + 21, DK['p0'])
    cv.vline(nx + nw // 2 + 8, ny + 12, ny + 21, DK['p0']); cv.vline(nx + nw // 2 + 43, ny + 12, ny + 21, DK['p0'])
    cv.rect(nx + nw // 2 + 8, ny + 28, 36, 10, DK['y2']); cv.hline(nx + nw // 2 + 8, nx + nw // 2 + 43, ny + 28, DK['p0']); cv.hline(nx + nw // 2 + 8, nx + nw // 2 + 43, ny + 37, DK['p0'])
    cv.vline(nx + nw // 2 + 8, ny + 28, ny + 37, DK['p0']); cv.vline(nx + nw // 2 + 43, ny + 28, ny + 37, DK['p0'])
    # 닳은 지우개(모서리가 둥글게 닳음) + 지우개 가루 더미
    ex, ey = 246, 132
    cv.rect(ex + 2, ey + 2, 22, 11, DK['d1'])
    cv.rect(ex, ey, 22, 10, DK['e1']); cv.hline(ex + 1, ex + 20, ey, DK['e2']); cv.put(ex, ey, None); cv.put(ex, ey + 9, None); cv.put(ex + 21, ey, None)
    cv.rect(ex + 6, ey + 1, 9, 8, '#6E8AA8'); cv.hline(ex + 6, ex + 14, ey + 1, '#8EA8C4')               # 종이 띠
    cv.hline(ex, ex + 21, ey + 9, DK['e0'])
    for i in range(70):
        x = ex - 18 + int(rnd.random() * 30); y = ey + 6 + int(rnd.random() * 9)
        cv.put(x, y, DK['cr'] if rnd.random() < 0.5 else DK['e1'])
    # 연필(굴러간)
    cv.line(70, 150, 108, 138, DK['y1'], 2); cv.line(108, 138, 113, 136, DK['e1']); cv.put(114, 136, DK['p0'])
    return cv


# ───────── 4장 정전된 동촌역 ─────────
DC = {'s0': '#0E1222', 's1': '#151B30', 's2': '#1E2640', 's3': '#283252', 'st': '#8E9AC0',
      'b0': '#1A1E30', 'b1': '#242A40', 'b2': '#30364E', 'w0': '#1C2236', 'pl0': '#262B3E', 'pl1': '#323850', 'pl2': '#40475E', 'ed': '#5A607A',
      'rl': '#4A5068', 'rl0': '#30344A', 'tie': '#2A2234', 'gr': '#151826', 'sg': '#3A4058', 'sgt': '#5A6280', 'lp': '#3A3F58'}


def st4_sky():
    W = 420; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [DC['s0'], DC['s1'], DC['s2'], DC['s3']])
    rnd = random.Random(9)
    for _ in range(40): cv.put(rnd.randrange(W), rnd.randrange(2, 90), DC['st'] if rnd.random() < 0.7 else '#C3CEDF')
    # 먼 마을 실루엣(불 꺼짐)
    x = 0
    while x < W:
        w = rnd.randrange(14, 30); top = rnd.randrange(104, 122)
        cv.rect(x, top, w, 60, DC['b0']); x += w + rnd.randrange(0, 4)
    return cv


def st4_main():
    W = 560; cv = Canvas(W, H)
    # 역사(불 꺼진 작은 건물) x 300~420
    bx, bw, top = 300, 120, 92
    cv.rect(bx, top, bw, 58, DC['b1']); cv.hline(bx, bx + bw - 1, top, DC['b2'])
    cv.rect(bx - 6, top - 8, bw + 12, 8, DC['b0']); cv.hline(bx - 6, bx + bw + 5, top - 9, DC['b2'])
    cv.rect(bx + 14, top + 14, 18, 14, DC['w0']); cv.rect(bx + 88, top + 14, 18, 14, DC['w0'])         # 꺼진 창
    cv.vline(bx + 23, top + 14, top + 27, DC['b2']); cv.vline(bx + 97, top + 14, top + 27, DC['b2'])
    cv.rect(bx + 50, top + 4, 26, 54, DC['w0']); cv.rect(bx + 49, top + 3, 28, 1, DC['b2'])            # 문 54? 문은 38칸(어른 36보다 큼)
    # 역 이름판(불 꺼짐) '동촌'
    cv.rect(bx + 34, top - 22, 52, 12, DC['sg']); cv.hline(bx + 34, bx + 85, top - 22, DC['sgt'])
    glyph = ["O.O.OOO.O.O..OOO.O.O", "OOO.O.O.OOO..O...OOO", "O.O.OOO.O.O..OOO.O.O"]
    for j, r in enumerate(glyph):
        for i, ch in enumerate(r):
            if ch == 'O': cv.put(bx + 50 + i, top - 19 + j * 2, DC['sgt'])
    cv.vline(bx + 40, top - 10, top - 1, DC['lp']); cv.vline(bx + 80, top - 10, top - 1, DC['lp'])
    # 꺼진 승강장 가로등 셋
    for lx in (80, 200, 470):
        cv.vline(lx, 96, 149, DC['lp']); cv.hline(lx - 5, lx, 96, DC['lp']); cv.rect(lx - 8, 96, 5, 3, DC['b2']); cv.put(lx - 6, 99, DC['ed'])
    # 승강장(윗면 발 줄 150)
    for x in range(W):
        cv.put(x, 150, DC['ed']); cv.put(x, 151, DC['pl2'])
        for y in range(152, 162): cv.put(x, y, DC['pl1'] if (x // 24 + (y > 156)) % 2 else DC['pl0'])
        if x % 24 == 0:
            for y in range(152, 162): cv.put(x, y, DC['gr'])
    # 승강장 아래 + 철길
    for y in range(162, H):
        for x in range(W): cv.put(x, y, DC['gr'])
    for tx in range(0, W, 10): cv.rect(tx, 178, 6, 3, DC['tie'])
    cv.hline(0, W - 1, 176, DC['rl']); cv.hline(0, W - 1, 177, DC['rl0']); cv.hline(0, W - 1, 185, DC['rl']); cv.hline(0, W - 1, 186, DC['rl0'])
    # 노란 안전선
    for x in range(0, W, 2): cv.put(x, 153, '#6A5A3A')
    return cv


# ───────── 복도 + 반쯤 열린 부엌 문틈 ─────────
HK = {'h0': '#141626', 'h1': '#1C1F33', 'h2': '#262A42', 'h3': '#30344E', 'f0': '#1A1828', 'f1': '#1F1D30', 'f2': '#2E2C42',
      'k0': '#C99A5A', 'k1': '#E3B872', 'k2': '#F4D294', 'k3': '#FBE3A6', 'kt': '#8A5E3E', 'kt1': '#A8764C', 'dr': '#3A2C2C', 'dr1': '#4E3A36', 'fr': '#4A4466', 'lt': '#D9944E'}


def hall_kitchen():
    W = 384; cv = Canvas(W, H)
    # 복도 벽(어두운 남색)
    grad(cv, 0, 0, W, 150, [HK['h0'], HK['h1'], HK['h2']])
    for x in range(0, W, 32): cv.vline(x, 30, 149, HK['h1'])
    cv.hline(0, W - 1, 118, HK['h3']); cv.hline(0, W - 1, 119, HK['h1'])                # 걸레받이 위 몰딩
    # 액자(가족 사진, 어둠 속)
    cv.rect(70, 66, 22, 18, HK['fr']); cv.rect(72, 68, 18, 14, HK['h3']); cv.put(78, 74, '#5A5A7A'); cv.put(84, 73, '#5A5A7A')
    # 부엌 문틀(x 220~258 = 문 54칸 높이 96~150) — 문틈으로 부엌 실내
    dx0, dx1, dt = 214, 268, 96
    cv.rect(dx0 - 3, dt - 3, dx1 - dx0 + 6, 3, HK['dr1']); cv.vline(dx0 - 3, dt - 3, 149, HK['dr1']); cv.vline(dx1 + 2, dt - 3, 149, HK['dr1'])
    # 부엌 실내(노란 실내등)
    grad(cv, dx0, dt, dx1 - dx0 + 2, 54, [HK['k2'], HK['k1'], HK['k0']])
    cv.rect(dx0, dt + 6, dx1 - dx0 + 2, 2, HK['k3'])                                      # 등 빛 띠
    cv.rect(dx0 + 4, dt + 24, 30, 3, HK['kt1']); cv.rect(dx0 + 6, dt + 27, 2, 27, HK['kt']); cv.rect(dx0 + 28, dt + 27, 2, 27, HK['kt'])   # 식탁 모서리
    cv.rect(dx0 + 14, dt + 20, 3, 4, '#FFF6E5')                                           # 컵
    # 반쯤 열린 문짝(어두운 나무, 문틈 쪽으로 비스듬히): x 242~268 가림 → 틈 = 214~242
    for x in range(238, dx1 + 2):
        k = (x - 238) / (dx1 + 2 - 238)
        top = dt + int(2 * (1 - k)); bot = 149 - int(2 * (1 - k))
        for y in range(top, bot + 1): cv.put(x, y, HK['dr'] if x > 240 else HK['dr1'])
    cv.put(243, 124, HK['k0']); cv.put(244, 124, HK['k1'])                                # 손잡이
    # 바닥(복도 마루, 어둠) + 문틈 빛이 바닥에 길게
    for y in range(150, H):
        for x in range(W):
            c = HK['f1'] if (x // 28 + y // 10) % 2 else HK['f0']
            if y % 10 == 0: c = HK['f0']
            cv.put(x, y, c)
    for y in range(150, H):
        k = (y - 150) / (H - 150)
        a0, a1 = 214 - int(k * 40), 238 - int(k * 16)
        for x in range(a0, a1):
            if bay(x, y) < 0.55 - k * 0.4: cv.put(x, y, '#5A4636' if bay(x, y) > 0.2 else '#7E5E42')   # 검수: 문틈 바닥 빛을 부드러운 색 차로
    return cv


# ───────── 소품 ─────────
def ember():
    """완전한 어둠 속 성냥불 크기 불씨가 톡 켜짐(5칸). 16×16 가운데."""
    fr = []
    for k in range(5):
        c = Canvas(16, 16)
        if k == 0: c.put(8, 9, '#A84A2A')
        elif k == 1: c.put(8, 9, '#F2A65A'); c.put(8, 8, '#D9944E')
        elif k == 2:
            c.put(8, 9, '#FFF6E5'); c.put(8, 8, '#F7C77E'); c.put(7, 9, '#F2A65A'); c.put(9, 9, '#F2A65A'); c.put(8, 7, '#D9944E')
            for (x, y) in [(5, 6), (11, 6), (4, 10), (12, 11)]: c.put(x, y, '#F7C77E')   # 튀는 불티
        else:
            hh = 3 if k == 3 else 4
            for j in range(hh):
                w = [1, 1, 2, 1][j]
                c.hline(8 - w // 2 - (j == 2), 8 + w // 2, 9 - j, ['#FFF6E5', '#FBE3A6', '#F7C77E', '#F2A65A'][j])
            c.put(8, 10, '#D9944E')
        fr.append(c)
    save('prop_ember', fr, fps=8, loop=False)


def drawer():
    """roomN 책상 오른쪽 서랍장(검수: 다리까지 바닥에 닿게) 22×22, 바닥 y 21. 0 닫힘 / 1 열림(개어 둔 양말) / 2 열림(양말 들추자 반짝이는 CD 케이스)."""
    fr = []
    for k in range(3):
        c = Canvas(22, 22)
        c.rect(1, 2, 20, 18, '#3A3654'); c.hline(1, 20, 2, '#5E5880'); c.vline(2, 19, 21, '#2B2840'); c.vline(19, 19, 21, '#2B2840')
        c.hline(2, 19, 11, '#2B2840'); c.rect(9, 15, 4, 1, '#B8A6AC')   # 아래 칸
        if k == 0:
            c.rect(2, 3, 18, 7, '#4A4466'); c.rect(9, 6, 4, 1, '#B8A6AC')
        else:
            c.rect(0, 5, 22, 6, '#4A4466'); c.rect(9, 8, 4, 1, '#B8A6AC'); c.hline(0, 21, 5, '#5E5880')
            # 개어 둔 양말(발목·뒤꿈치 모양)
            c.rect(3, 2, 6, 3, '#E9A0A0'); c.put(3, 1, '#E9A0A0'); c.put(4, 1, '#E9A0A0'); c.hline(3, 8, 2, '#F5D6CF')
            c.rect(12, 2, 6, 3, '#9FD0F0'); c.put(17, 1, '#9FD0F0'); c.put(16, 1, '#9FD0F0'); c.hline(12, 17, 2, '#BFE3F2')
            if k == 2:
                c.rect(6, 0, 8, 5, '#E9E4DC'); c.rect(7, 1, 6, 3, '#C3CEDF'); c.put(10, 2, '#8E8AA0'); c.put(8, 1, '#FFFFFF'); c.put(12, 3, '#FFFFFF')
        c.outline('O')
        fr.append(c)
    save('prop_drawer', fr, fps=1, loop=False)


def main():
    ember(); drawer()
    json.dump(META, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    save_bg('bg_cut4_desk', cut4_desk(), 1, meta)
    save_bg('bg_st4_sky', st4_sky(), 0.2, meta)
    save_bg('bg_st4_main', st4_main(), 1, meta)
    save_bg('bg_hall_kitchen', hall_kitchen(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('b34 art ok')


if __name__ == '__main__':
    main()
