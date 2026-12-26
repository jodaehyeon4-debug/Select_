#!/usr/bin/env python3
"""cut.5 「폭설의 길 — 후회에 집어삼켜지다」 도트 (바이블 14.5) — Claude 손 도트.
배경: 눈길 시차 3겹(원경 산·전봇대 0.2 / 중경 침목 보도블록 눈밭 1.0 / 전경 눈더미 1.4, 가로 반복 타일) + 저녁 골목(bg_real_alley_dusk).
소품: 그림자 손(8칸) · 발목 감김(6단계) · 떨어지는 노란 수첩(4칸) · 잔상용 저울(1칸).
공포 금지: 얼굴·눈·이빨 없음. 손은 둥글고 가는 먹색 실루엣(지나온 장면의 그림자).
축척: 발 줄 y 150. 주인공 29칸 기준으로 침목 간격 12칸, 전봇대 원경."""
import os, sys, json, math, random
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
from draw_dir_bg import _mix
from draw_dir_bg import grad, disc, bay, H, FLOOR, OUT
from draw_dir_bg2 import save as save_bg

META = json.load(open(os.path.join(OUT, 'fx.json')))


def save(name, frames, fps=6, loop=True):
    strip(frames, os.path.join(OUT, name + '.png'))
    META[name] = dict(fw=frames[0].w, fh=frames[0].h, n=len(frames), fps=fps, loop=loop, bubble=False)


SN = {'s0': '#262B42', 's1': '#323A56', 's2': '#46516E', 's3': '#5F6B88', 's4': '#7E8AA4', 's5': '#9EA9BE',
      'm0': '#3C4662', 'm1': '#4E5976', 'm2': '#66728E', 'pole': '#343C58',
      'w0': '#AEB8CA', 'w1': '#C8D1DF', 'w2': '#E0E6EF', 'w3': '#F2F5FA', 'tie': '#A3AEC4', 'tie0': '#8D99B2', 'dr': '#97A3BA'}
INK = {'k0': '#14111D', 'k1': '#221C30', 'k2': '#352C4A', 'k3': '#4C4068'}


# ───────── 눈길 시차 3겹 ─────────
def snow_far():
    W = 512; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 132, [SN['s0'], SN['s1'], SN['s2'], SN['s3'], SN['s4']])
    rnd = random.Random(5)
    # 뒤 산(옅음) / 앞 산 — 둘레가 W 로 이어지게 사인 합
    for (base, amp, col, f) in [(98, 14, SN['m2'], 1), (112, 10, SN['m1'], 2)]:
        for x in range(W):
            t = x / W * 2 * math.pi
            y = int(base - amp * (0.6 * math.sin(t * f + 0.7) + 0.3 * math.sin(t * (f * 3) + 1.9) + 0.15 * math.sin(t * 7 + f)))
            for yy in range(y, 132): cv.put(x, yy, col if not (yy == y and (x + yy) % 3 == 0) else SN['s5'])
    # 먼 눈벌판
    grad(cv, 0, 126, W, 66, [SN['m2'], SN['w0'], SN['w0']])
    # 전봇대(4개 = 128칸 간격) + 늘어진 전선
    poles = [40, 168, 296, 424]
    for px in poles:
        cv.vline(px, 70, 128, SN['pole']); cv.vline(px + 1, 72, 128, SN['m0'])
        cv.hline(px - 5, px + 6, 76, SN['pole']); cv.hline(px - 3, px + 4, 81, SN['pole'])
        cv.put(px - 5, 75, SN['pole']); cv.put(px + 6, 75, SN['pole'])
    for i, px in enumerate(poles):
        nx = poles[(i + 1) % 4] + (W if i == 3 else 0)
        for wy in (76, 81):
            for x in range(px + 6, nx - 5):
                k = (x - px - 6) / max(1, nx - 5 - px - 6); sag = int(6 * 4 * k * (1 - k))
                cv.put(x % W, wy + sag, SN['m0'])   # 검수: 전선이 끊기지 않게 연속
    return cv


def snow_mid():
    """중경(1.0배): y 118~192. 눈 덮인 길 + 눈 아래 희미한 보도블록 '침목' 줄(12칸 간격). 타일 192칸."""
    W = 192; cv = Canvas(W, H)
    grad(cv, 0, 118, W, 26, [SN['w0'], SN['w1'], SN['w1']])
    # 길 윗면(발 줄 150 근처): 밝은 눈, 굴곡
    for x in range(W):
        top = 138 + int(1.5 * math.sin(x / W * 2 * math.pi * 3) + math.sin(x / W * 2 * math.pi * 5 + 1))
        for y in range(top, H):
            k = (y - top) / (H - top)
            c = SN['w3'] if y < top + 2 else SN['w2'] if k < 0.25 else SN['w1'] if k < 0.65 else SN['w0']
            if y == top: c = SN['w3']
            cv.put(x, y, c)
        cv.put(x, top - 1, SN['dr'] if x % 7 == 0 else None)
    # 눈 아래 침목처럼 이어지는 보도블록(위에서 본 듯 살짝 기운 줄, 얕게 비침)
    for tx in range(0, W, 12):
        for y in range(144, 160):
            x = tx + (y - 144) // 4
            if (y + tx) % 3 != 0: cv.put(x % W, y, SN['tie'] if y < 152 else SN['tie0'])
        cv.put((tx + 1) % W, 143, SN['w2'])
    for y in (145, 158):  # 블록 가장자리 줄(끊김)
        for x in range(W):
            if (x // 3) % 3 != 0: cv.put(x, y, SN['w0'] if y == 145 else SN['dr'])
    # 바람에 쓸린 눈 결(옆줄)
    rnd = random.Random(11)
    for _ in range(40):
        x = rnd.randrange(W); y = rnd.randrange(162, 190); L = rnd.randrange(4, 12)
        for i in range(L): cv.put((x + i) % W, y, SN['w2'] if i % 4 else SN['w3'])
    return cv


def snow_fg():
    """전경(1.4배): 화면 가장자리 흐릿한 눈더미 — 아래쪽 둔덕 + 가끔 높은 더미. 투명 바탕, 타일 240칸."""
    W = 240; cv = Canvas(W, H)
    for x in range(W):
        t = x / W * 2 * math.pi
        h = 10 + 6 * math.sin(t * 2 + 0.4) + 4 * math.sin(t * 5 + 2.1)
        if 150 < x < 196: h += 18 * math.sin((x - 150) / 46 * math.pi)  # 높은 더미 하나
        top = int(H - max(4, h))
        for y in range(top, H):
            c = SN['w2'] if y < top + 2 else SN['w1'] if y < top + 8 else SN['w0']
            # 흐릿함: 윗가장자리 디더
            if y == top and (x % 2): continue
            cv.put(x, y, c)
    return cv


# ───────── 저녁 골목 ─────────
AL = {'k0': '#151A30', 'k1': '#1E2540', 'k2': '#2B3356', 'k3': '#3E4670', 'k4': '#5A5A86', 'hz': '#7A6488',
      'wl0': '#2A2A44', 'wl1': '#3A3858', 'wl2': '#4C4A6C', 'rf0': '#22213A', 'rf1': '#33304E',
      'win': '#F7C77E', 'win0': '#D9944E', 'pole': '#2B2A40', 'pole1': '#46446A', 'lamp': '#FFF6E5', 'lampc': '#F7C77E',
      'sw0': '#4A4866', 'sw1': '#5E5C7E', 'sw2': '#76739A', 'cb': '#8E8AA8', 'rd0': '#24223A', 'rd1': '#2E2C46', 'amb': '#C98A5A'}


def alley_dusk():
    W = 400; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [AL['k0'], AL['k1'], AL['k2'], AL['k3'], AL['hz'], AL['hz']])
    rnd = random.Random(3)
    for _ in range(14):  # 별 몇 개
        cv.put(rnd.randrange(W), rnd.randrange(4, 50), '#C3CEDF')
    # 먼 지붕들
    x = 0
    while x < W:
        w = rnd.randrange(30, 56); top = rnd.randrange(44, 66)
        cv.rect(x, top, w, 70, AL['rf0']); cv.hline(x, x + w - 1, top, AL['rf1'])
        if rnd.random() < 0.6: wx = x + rnd.randrange(4, w - 8); cv.rect(wx, top + 8, 4, 4, AL['win0'])
        x += w + rnd.randrange(0, 6)
    # 앞 담·집(골목 양옆)
    def house(x0, w, top, lit):
        cv.rect(x0, top, w, 150 - top, AL['wl1']); cv.hline(x0, x0 + w - 1, top, AL['wl2']); cv.vline(x0, top, 149, AL['wl0'])
        cv.rect(x0 - 2, top - 4, w + 4, 4, AL['rf1']); cv.hline(x0 - 2, x0 + w + 1, top - 5, AL['k3'])
        for (wx, wy) in lit:
            cv.rect(x0 + wx, top + wy, 9, 8, AL['win']); cv.rect(x0 + wx, top + wy, 9, 1, AL['win0']); cv.vline(x0 + wx + 4, top + wy, top + wy + 7, AL['win0'])
            cv.rect(x0 + wx - 1, top + wy - 1, 11, 1, AL['wl0'])
        for yy in range(top + 2, 150, 6):  # 벽 줄눈
            cv.hline(x0 + 1, x0 + w - 2, yy, AL['wl0'] if (yy // 6) % 2 else AL['wl1'])
    house(6, 92, 70, [(14, 14), (60, 14), (14, 44), (60, 44)])
    house(124, 70, 80, [(30, 12), (30, 40)])
    house(286, 108, 62, [(18, 16), (72, 16), (18, 46), (72, 46)])
    # 담장(낮은 벽돌)
    cv.rect(194, 112, 92, 38, AL['wl0']); cv.hline(194, 285, 112, AL['wl2'])
    for yy in range(114, 150, 4):
        for xx in range(194 + (yy // 4 % 2) * 4, 286, 8): cv.put(xx, yy, AL['rf0'])
    # 가로등(x 214): 기둥 + 팔 + 등갓 + 전구
    lx = 214
    cv.rect(lx, 34, 3, 116, AL['pole']); cv.vline(lx + 3, 36, 149, AL['pole1'])          # 검수: 가로등 키 116(어른 36의 3배 남짓)
    cv.hline(lx - 12, lx + 2, 34, AL['pole']); cv.hline(lx - 12, lx + 2, 35, AL['pole1'])
    cv.rect(lx - 18, 35, 11, 3, AL['pole']); cv.rect(lx - 16, 38, 7, 2, AL['lampc']); cv.hline(lx - 15, lx - 11, 38, AL['lamp'])
    cv.rect(lx - 2, 146, 6, 4, AL['pole'])
    # 보도(턱) + 길
    for x in range(W):
        for y in range(150, 160):
            c = AL['sw1'] if y > 151 else AL['cb']
            if y > 151 and (x % 16 == 0 or y == 156): c = AL['sw0']
            cv.put(x, y, c)
        cv.put(x, 159, AL['sw0'])
        for y in range(160, H): cv.put(x, y, AL['rd1'] if y < 170 else AL['rd0'])
    # 가로등 빛 받은 보도(호박빛 띠, 디더)
    for y in range(150, 172):
        for x in range(lx - 60, lx + 50):
            d = math.hypot((x - (lx - 10)) / 60, (y - 152) / 14)
            if d < 1 and cv.get(x, y): cv.put(x, y, _mix(cv.get(x, y), AL['amb'], round((1 - d) * 5) / 5 * (0.6 if y < 160 else 0.3)))
    return cv


# ───────── 소품 ─────────
def shadow_hand():
    """발자국 구덩이에서 피어올라 앞(+x)으로 뻗는 가늘고 둥근 먹색 손(8칸). 14×28, 바닥 = 구덩이(y 26). 얼굴·눈 없음."""
    fr = []
    hs = [0, 3, 7, 11, 15, 18, 20, 20]
    for k in range(8):
        c = Canvas(18, 28)
        pw = [3, 4, 5, 5, 5, 5, 5, 5][k]
        c.hline(6 - pw // 2 + 2, 6 + pw // 2 + 2, 26, INK['k1']); c.hline(7 - pw // 2 + 2, 5 + pw // 2 + 2, 27, INK['k0'])
        h = hs[k]
        top = 26 - h
        for y in range(26, top, -1):  # 줄기(살짝 앞으로 휘고 흔들림)
            t = (26 - y) / max(1, h)
            x = 7 + int(round(t * t * 4 + math.sin(k * 0.9 + t * 3) * 0.8))
            c.put(x, y, INK['k1']); c.put(x + 1, y, INK['k0'])
            if t < 0.35: c.put(x - 1, y, INK['k1'])
        if h >= 7:  # 손바닥 + 손가락(가늘고 둥글게 말림 — 붙잡으려 앞으로)
            x0 = 7 + int(round(4 + math.sin(k * 0.9 + 3) * 0.8))
            y0 = top
            c.rect(x0 - 1, y0, 3, 3, INK['k1']); c.put(x0 + 1, y0, INK['k0'])
            curl = min(3, max(0, k - 3))
            for i, (dx, L) in enumerate([(-1, 3), (0, 4), (1, 4), (2, 3)]):
                for j in range(L):
                    fx = x0 + dx + (j if j > L - 1 - curl else 0) // 1
                    fy = y0 - 1 - j + (max(0, j - (L - 1 - curl)) * 2)
                    c.put(fx + (1 if j > L - 2 and curl else 0), fy, INK['k0'] if j < 2 else INK['k1'])
            c.put(x0 - 2, y0 + 2, INK['k1']); c.put(x0 - 3, y0 + 1, INK['k1'])  # 엄지
        # 테두리 빛(아주 옅은 보라 1칸 — 눈밭 위에서 형체가 읽히게)
        rim = []
        for (x, y), col in list(c.px.items()):
            if (x - 1, y) not in c.px and (x, y - 1) not in c.px: rim.append((x, y))
        for (x, y) in rim[::2]: c.put(x, y, INK['k3'])
        fr.append(c)
    save('prop_shadow_hand', fr, fps=10, loop=False)


def shadow_wrap():
    """주인공 발에 겹쳐 그리는 감김(6단계): 발목 → 종아리 → 무릎 위 → 소매 끝. 26×24, 발 기준 (13, 23)."""
    fr = []
    for lv in range(6):
        c = Canvas(26, 24)
        def band(cx, y, w, col=INK['k1']):
            for i in range(-w, w + 1): c.put(cx + i, y + (1 if abs(i) == w else 0), col)
        # 두 발목 자리(주인공 발: 앞 x+? 뒤 x-) — brace 자세 기준 앞발 cx 18, 뒷발 cx 8
        for cx in (8, 18):
            # 바닥 웅덩이
            c.hline(cx - 4, cx + 4, 23, INK['k0']); c.hline(cx - 3, cx + 3, 22, INK['k1'])
            n = [1, 2, 3, 4, 5, 6][lv]
            for j in range(n):
                y = 21 - j * 2
                band(cx, y, 2 if j % 2 == 0 else 1, INK['k0'] if j % 2 else INK['k1'])
                # 덩굴 끝이 감아 올라감
                c.put(cx + (2 if j % 2 == 0 else -2), y - 1, INK['k2'])
        if lv >= 4:  # 소매 끝까지 한 가닥(앞발에서 손 쪽으로 가늘게)
            for j in range(10 if lv == 4 else 13):
                x = 19 + int(math.sin(j * 0.7) * 1.5) + j // 4; y = 11 - j
                if 0 <= y: c.put(x, y + 6, INK['k1'])
        fr.append(c)
    save('prop_shadow_wrap', fr, fps=1, loop=False)


def book_fall():
    """손에서 미끄러져 눈밭으로 떨어지는 노란 수첩(4칸). 14×20, 바닥 = 눈 표면(y 18)."""
    fr = []
    poses = [(5, 3, 'tilt'), (6, 9, 'flip'), (5, 15, 'flat'), (5, 15, 'buried')]
    for (x, y, kind) in poses:
        c = Canvas(14, 20)
        if kind == 'tilt':
            for i in range(5): c.hline(x + i // 2, x + 3 + i // 2, y + i, 'Y')
            c.vline(x, y, y + 1, 'y'); c.put(x + 5, y + 4, 'y')
        elif kind == 'flip':
            c.rect(x, y, 6, 3, 'Y'); c.hline(x, x + 5, y + 2, 'y'); c.put(x + 2, y, 'W')
        else:  # 검수 v4: 6×2 덩어리 → 8×3 수첩(표지 노랑·책등 갈색 줄·쪽 단면 흰 줄)이 눈 위에 비스듬히 + 묻힘은 반만 덮음
            x -= 1
            c.rect(x, y, 8, 3, 'Y'); c.hline(x, x + 7, y, 'L'); c.vline(x, y, y + 2, 'a'); c.hline(x + 1, x + 7, y + 2, 'W'); c.put(x + 7, y + 2, 'C')
            c.put(x + 3, y + 1, 'y'); c.put(x + 4, y + 1, 'y')
            c.hline(x - 2, x - 1, y + 3, SN['w3']); c.hline(x + 8, x + 9, y + 3, SN['w3'])  # 튄 눈
            if kind == 'buried':
                for i in (1, 2, 5, 6): c.put(x + i, y, SN['w3'])
                c.put(x + 2, y - 1, SN['w2']); c.put(x + 5, y - 1, SN['w2'])
        c.outline('O')
        if kind == 'buried':
            c.hline(x - 2, x + 9, y + 3, SN['w2'])
            c.put(x + 7, y - 3, 'X'); c.put(x + 6, y - 3, 'L'); c.put(x + 8, y - 3, 'L'); c.put(x + 7, y - 4, 'L'); c.put(x + 7, y - 2, 'L')   # 반짝(묻힌 수첩이 눈에 띄게)
        fr.append(c)
    save('prop_book_fall', fr, fps=10, loop=False)


def curb():
    """보도블록 턱(앉을 자리) 80×6 — 위 3칸 밝은 돌 + 옆면"""
    c = Canvas(80, 6)
    c.rect(0, 0, 80, 2, '#8E8AA8'); c.rect(0, 2, 80, 4, '#5E5C7E'); c.hline(0, 79, 0, '#A8A4C0')
    for x in range(0, 80, 20): c.vline(x, 0, 5, '#4A4866')
    save('prop_curb', [c], fps=1, loop=False)


def scale_mini():
    """잔상용 3장 저울(받침 + 기울어진 가로대 + 접시 둘). 40×32 — 엔진이 흑백·반투명으로."""
    c = Canvas(40, 32)
    c.rect(18, 8, 3, 21, 'k'); c.rect(13, 28, 13, 3, 'k'); c.hline(12, 26, 31, 'c')
    c.line(4, 12, 35, 6, 'c', 2); disc(c, 19, 8, 2, 'Y')
    for (px, py) in [(4, 12), (35, 6)]:
        c.line(px, py, px - 4, py + 10, 'k'); c.line(px, py, px + 4, py + 10, 'k')
        c.hline(px - 6, px + 6, py + 11, 'c'); c.hline(px - 5, px + 5, py + 12, 'k')
    c.outline('O')
    save('prop_scale_mini', [c], fps=1, loop=False)


def main():
    shadow_hand(); shadow_wrap(); book_fall(); scale_mini(); curb()
    json.dump(META, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    save_bg('bg_snow_far', snow_far(), 0.2, meta)
    save_bg('bg_snow_mid', snow_mid(), 1, meta)
    save_bg('bg_snow_fg', snow_fg(), 1.4, meta)
    save_bg('bg_real_alley_dusk', alley_dusk(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('cut5 art ok')


if __name__ == '__main__':
    main()
