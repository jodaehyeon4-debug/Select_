#!/usr/bin/env python3
"""장 열기(open.ch2 / ch3 / ch4) 배경·소품 — Claude 손 도트. 발 줄 y 150, 어린이 29 · 어른 36 · 노인 34 · 8살 25 · 문 54.
- 송정 신호소(초저녁 별빛 남색): 하늘 + 승강장·신호소 오두막·차단기
- 저울리역(깊은 밤 달빛 청록): 하늘(둥근 달) + 돌 역사·시계탑·개울·저울다리(가운데 놋쇠 수평 고리, 끝에 위·아래 바구니)·칠판(위/수평/아래)
- 동촌역(4장): 세 갈래 신호 기둥(놋쇠 고리 셋) 소품"""
import os, sys, json, math, random
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
from draw_dir_bg import grad, disc, ring, bay, H, FLOOR, OUT
from draw_dir_bg2 import save as save_bg

META = json.load(open(os.path.join(OUT, 'fx.json')))


def save(name, frames, fps=6, loop=True):
    strip(frames, os.path.join(OUT, name + '.png'))
    META[name] = dict(fw=frames[0].w, fh=frames[0].h, n=len(frames), fps=fps, loop=loop, bubble=False)


def stars(cv, W, n, y1, seed, cols):
    rnd = random.Random(seed)
    for _ in range(n):
        x, y = rnd.randrange(W), rnd.randrange(2, y1); c = rnd.choice(cols); cv.put(x, y, c)
        if rnd.random() < 0.12: cv.put(x + 1, y, c); cv.put(x - 1, y, c); cv.put(x, y - 1, c); cv.put(x, y + 1, c)


def platform(cv, W, top, bot, c0, c1, edge, gap=24):
    for x in range(W):
        cv.put(x, 150, edge)
        for y in range(151, 162): cv.put(x, y, c1 if (x // gap) % 2 else c0)
        if x % gap == 0:
            for y in range(151, 162): cv.put(x, y, bot)
    for x in range(0, W, 2): cv.put(x, 152, '#8A7A4E')


# ───────── 송정 신호소 ─────────
SJ = {'s0': '#141A30', 's1': '#1E2540', 's2': '#2B3356', 's3': '#3E4670', 's4': '#5A5A86', 'hz': '#8A6A84', 'st': '#C3CEDF', 'st2': '#F7C77E',
      'h0': '#22263C', 'h1': '#2E3350', 'h2': '#3E4466', 'rf': '#4A3040', 'win': '#F7C77E', 'win0': '#D9944E', 'pl0': '#2A2E46', 'pl1': '#343A56', 'ed': '#6A7090', 'gr': '#171A2A',
      'rl': '#5A6080', 'rl0': '#383C56', 'tie': '#2E2634', 'red': '#B84A4A', 'wh': '#E9E4DC', 'pole': '#2B2E44'}


def sj_sky():
    W = 420; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [SJ['s0'], SJ['s1'], SJ['s2'], SJ['s3'], SJ['s4'], SJ['hz']])
    stars(cv, W, 46, 92, 21, [SJ['st'], SJ['st'], SJ['st2']])
    rnd = random.Random(7); x = 0
    while x < W:   # 먼 산등성이
        w = rnd.randrange(40, 90); h = rnd.randrange(10, 22)
        for i in range(w):
            y = 130 - int(h * math.sin(i / w * math.pi))
            for yy in range(y, 150): cv.put(x + i, yy, SJ['h0'])
        x += w - 10
    return cv


def sj_main():
    W = 560; cv = Canvas(W, H)
    # 신호소 오두막(x 360~430): 박공지붕 + 창 둘(노란 불) + 문(54)
    bx, bw, top = 360, 72, 104
    cv.rect(bx, top, bw, 46, SJ['h1']); cv.hline(bx, bx + bw - 1, top, SJ['h2'])
    for i in range(14): cv.hline(bx - 4 + i, bx + bw + 3 - i, top - 1 - i, SJ['rf'])
    cv.rect(bx + 8, top + 10, 12, 10, SJ['win']); cv.rect(bx + 52, top + 10, 12, 10, SJ['win']); cv.vline(bx + 14, top + 10, top + 19, SJ['win0']); cv.vline(bx + 58, top + 10, top + 19, SJ['win0'])
    cv.rect(bx + 28, top - 4 + 4, 16, 46 - 0, SJ['h0']); cv.put(bx + 41, top + 26, SJ['win0'])   # 문(위 100 → 150 = 50: 오두막 문)
    # 이름판 '송정'
    # 검수 v4: 이름판 글씨가 3줄 점이라 뭉개짐 → 8줄 손 글꼴 '송정'(한 칸 = 한 점) + 판 테두리·기둥
    cv.rect(bx + 21, top - 24, 30, 12, SJ['h0']); cv.hline(bx + 21, bx + 50, top - 24, SJ['ed']); cv.hline(bx + 21, bx + 50, top - 13, '#171A2A')
    cv.vline(bx + 21, top - 24, top - 13, SJ['ed']); cv.vline(bx + 50, top - 24, top - 13, '#171A2A'); cv.vline(bx + 26, top - 12, top - 1, SJ['pole']); cv.vline(bx + 45, top - 12, top - 1, SJ['pole'])
    SONG = ["...#...", "..#.#..", ".#...#.", "...#...", "#######", "..###..", ".#...#.", "..###.."]
    JEONG = ["####..#", "..#...#", ".#.#.##", "#...#.#", "......#", "..###..", ".#...#.", "..###.."]
    for gi, g in enumerate((SONG, JEONG)):
        for j, r in enumerate(g):
            for i, ch in enumerate(r):
                if ch == '#': cv.put(bx + 25 + gi * 12 + i, top - 22 + j, SJ['st'])
    # 차단기(빨강·흰 줄무늬 팔, x 470): 기둥 + 올라간 팔
    cv.rect(468, 112, 4, 38, SJ['pole']); cv.rect(466, 108, 8, 6, SJ['h2'])
    for i in range(46):
        x = 470 + int(i * 0.94); y = 110 - int(i * 0.34)
        c = SJ['red'] if (i // 6) % 2 else SJ['wh']
        cv.put(x, y, c); cv.put(x, y + 1, c)
    disc(cv, 470, 111, 2, SJ['red'])
    # 꺼진 승강장 등 + 전봇대
    for lx in (60, 250):
        cv.vline(lx, 98, 149, SJ['pole']); cv.hline(lx - 6, lx, 98, SJ['pole']); cv.rect(lx - 9, 98, 5, 3, SJ['h2']); cv.put(lx - 7, 101, SJ['win0'])
    platform(cv, W, 150, SJ['gr'], SJ['pl0'], SJ['pl1'], SJ['ed'])
    for y in range(162, H):
        for x in range(W): cv.put(x, y, SJ['gr'])
    for tx in range(0, W, 10): cv.rect(tx, 178, 6, 3, SJ['tie'])
    for ry in (176, 185): cv.hline(0, W - 1, ry, SJ['rl']); cv.hline(0, W - 1, ry + 1, SJ['rl0'])
    return cv


# ───────── 저울리역 ─────────
JR = {'s0': '#0A1E24', 's1': '#103038', 's2': '#18444C', 's3': '#245A60', 's4': '#3A7470', 'moon': '#E6F2E8', 'moon2': '#B8D8CC', 'st': '#BFE3E0',
      'b0': '#1E3236', 'b1': '#2A4246', 'b2': '#3A5658', 'b3': '#4E6E6C', 'rf': '#182A2E', 'win': '#F7C77E', 'w0': '#0E2428', 'w1': '#164046', 'w2': '#3A7470', 'wh': '#9AD0C4',
      'pl0': '#22383C', 'pl1': '#2C4448', 'ed': '#5E8682', 'br': '#7E5A3E', 'br1': '#A87A50', 'ring': '#E8B85A', 'ring0': '#9A7A3A', 'rope': '#C9B48C', 'bk': '#8A6A3E', 'bd': '#2F2A2A', 'ch': '#C9D8D0'}


def jr_sky():
    W = 420; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [JR['s0'], JR['s1'], JR['s2'], JR['s3'], JR['s4']])
    stars(cv, W, 30, 80, 33, [JR['st']])
    disc(cv, 300, 40, 15, JR['moon2']); disc(cv, 300, 40, 13, JR['moon']); disc(cv, 295, 36, 3, JR['moon2']); disc(cv, 305, 46, 2, JR['moon2'])
    for r in (19, 23):  # 달무리(점선)
        for a in range(0, 360, 9):
            cv.put(300 + int(r * math.cos(math.radians(a))), 40 + int(r * math.sin(math.radians(a))), JR['s4'])
    rnd = random.Random(5); x = 0
    while x < W:
        w = rnd.randrange(50, 100); h = rnd.randrange(14, 30)
        for i in range(w):
            y = 132 - int(h * math.sin(i / w * math.pi))
            for yy in range(y, 150): cv.put(x + i, yy, JR['b0'])
        x += w - 14
    return cv


def jr_main():
    W = 560; cv = Canvas(W, H)
    # 돌 역사 + 시계탑(x 400~500)
    bx, bw, top = 400, 104, 98
    cv.rect(bx, top, bw, 52, JR['b1'])
    for yy in range(top + 3, 150, 5):
        for xx in range(bx + (yy // 5 % 2) * 6, bx + bw - 11, 12): cv.hline(xx, xx + 10, yy, JR['b0']); cv.put(xx + 11, yy - 1, JR['b0'])
    cv.rect(bx - 4, top - 6, bw + 8, 6, JR['rf']); cv.hline(bx - 4, bx + bw + 3, top - 7, JR['b3'])
    cv.rect(bx + 40, top - 40, 24, 34, JR['b2']); cv.rect(bx + 38, top - 46, 28, 6, JR['rf']); cv.put(bx + 52, top - 49, JR['b3']); cv.vline(bx + 52, top - 52, top - 47, JR['b3'])
    disc(cv, bx + 52, top - 26, 7, JR['ch']); ring(cv, bx + 52, top - 26, 7, JR['b0']); cv.vline(bx + 52, top - 31, top - 26, JR['bd']); cv.hline(bx + 52, bx + 55, top - 26, JR['bd'])
    cv.rect(bx + 12, top + 12, 12, 12, JR['win']); cv.rect(bx + 80, top + 12, 12, 12, JR['w0'])
    cv.rect(bx + 44, top - 4 + 4, 16, 52, JR['b0']); cv.put(bx + 56, top + 26, JR['ring'])
    # 칠판(위 / 수평 / 아래 세 칸, 비어 있음)
    cv.rect(bx + 66, top + 28, 30, 16, '#2E4A3E'); cv.rect(bx + 65, top + 27, 32, 1, JR['br'])
    for i, col in enumerate((0, 10, 20)):
        cv.vline(bx + 66 + col, top + 29, top + 43, JR['ch'] if i else '#2E4A3E')
    cv.hline(bx + 67, bx + 95, top + 32, JR['ch'])
    # 승강장(x 0~150) + 개울(아래)
    for x in range(0, 160):
        cv.put(x, 150, JR['ed'])
        for y in range(151, 164): cv.put(x, y, JR['pl1'] if (x // 20) % 2 else JR['pl0'])
    for x in range(380, W):
        cv.put(x, 150, JR['ed'])
        for y in range(151, 164): cv.put(x, y, JR['pl1'] if (x // 20) % 2 else JR['pl0'])
    for y in range(150, H):   # 개울 물(일렁이는 달빛 줄)
        for x in range(160, 380):
            c = JR['w1'] if y < 160 else JR['w0']
            if (x + y * 3) % 17 == 0 and y > 154: c = JR['w2']
            cv.put(x, y, c)
    # 검수 v4: 달빛 반사는 배경에 박지 않고 장면이 그림(D.JR_REFL — 달 겹 시차를 따라 늘 달 바로 아래, 가로 물결 줄이 일렁임)
    for y in range(164, H):
        for x in list(range(0, 160)) + list(range(380, W)): cv.put(x, y, JR['w0'])
    # 저울다리: 긴 나무 다리판(y 140~143) 가운데 받침(x 270) + 놋쇠 수평 고리 + 끝 줄 틀(위·아래 바구니)
    cv.rect(150, 141, 236, 3, JR['br']); cv.hline(150, 385, 141, JR['br1'])
    for x in range(152, 386, 8): cv.vline(x, 141, 143, JR['bd'])
    cv.rect(266, 144, 8, 30, JR['b2']); cv.rect(262, 172, 16, 4, JR['b1'])                  # 받침 기둥(개울 속)
    ring(cv, 270, 134, 6, JR['ring']); ring(cv, 270, 134, 5, JR['ring0']); cv.vline(270, 128, 140, JR['ring0'])
    # 끝 줄 틀(x 370): 기둥 + 위 바구니 / 아래 바구니
    # 검수 v4: 끝 줄 틀이 가는 1칸 기둥이라 화면 끝에서 위 가로대만 떠 보임 → 3칸 기둥(빛·그늘) + 버팀대 + 다리판 위 받침, 가로대 2줄
    cv.rect(369, 92, 3, 49, JR['br']); cv.vline(369, 92, 140, JR['br1']); cv.vline(372, 93, 140, JR['bd']); cv.rect(365, 138, 11, 3, JR['b2']); cv.hline(365, 375, 138, JR['b3'])
    cv.line(362, 140, 369, 128, JR['br']); cv.line(378, 140, 371, 128, JR['br'])
    cv.hline(354, 386, 91, JR['br1']); cv.hline(354, 386, 92, JR['br']); cv.hline(354, 386, 93, JR['bd'])
    for (y0, L) in ((92, 12), (92, 32)):
        bxk = 360 if L == 12 else 380
        cv.vline(bxk, y0, y0 + L, JR['rope'])
        cv.rect(bxk - 5, y0 + L, 11, 5, JR['bk']); cv.hline(bxk - 5, bxk + 5, y0 + L, JR['br1']); cv.put(bxk - 3, y0 + L + 2, JR['bd']); cv.put(bxk + 2, y0 + L + 2, JR['bd'])
    return cv


# ───────── 4장 세 갈래 신호 기둥 ─────────
def signal3():
    """위·가운데·아래 신호 기둥(놋쇠 고리 하나씩). 48×44, 바닥 y 43. 프레임: 0 기본 / 1 위 빛 / 2 가운데 빛 / 3 아래 빛"""
    fr = []
    for k in range(4):
        c = Canvas(48, 44)
        for i, (x, top) in enumerate(((8, 4), (24, 10), (40, 16))):
            c.rect(x - 1, top, 3, 43 - top, '#3A3F58'); c.vline(x + 1, top, 42, '#2B2E44')
            lit = (k - 1) == i
            ring(c, x, top - 1, 3, '#F7C77E' if lit else '#9A7A3A')
            if lit: c.put(x, top - 1, '#FFF6E5')
        for i, sym in enumerate((["..O..", ".OOO.", "OOOOO"], [".OOO.", "OOOOO", ".OOO."], ["OOOOO", ".OOO.", "..O.."])):
            x0 = (8, 24, 40)[i] - 2; y0 = (4, 10, 16)[i] + 6
            for j, r in enumerate(sym):
                for ii, ch in enumerate(r):
                    if ch == 'O': c.put(x0 + ii, y0 + j, '#C3CEDF' if (k - 1) != i else '#F7C77E')
        fr.append(c)
    save('prop_signal3', fr, fps=1, loop=False)


def main():
    signal3()
    json.dump(META, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    save_bg('bg_sj_sky', sj_sky(), 0.2, meta); save_bg('bg_sj_main', sj_main(), 1, meta)
    save_bg('bg_jr_sky', jr_sky(), 0.2, meta); save_bg('bg_jr_main', jr_main(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('open art ok')


if __name__ == '__main__':
    main()
