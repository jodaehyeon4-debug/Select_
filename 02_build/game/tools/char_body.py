#!/usr/bin/env python3
"""char_v2 인물 몸통 공용 조각 — 어린이(draw_dir_kids)·어른(draw_dir_adults, adults_young)이 함께 쓴다.
'기둥 + 선' 인형을 손 도트 조각으로 바꾸는 부분만 모음:
  sleeve()  어깨 둥근 머리(3칸) → 위팔(2칸) → 팔꿈치 꺾임 점 → 아래팔(2칸, 아래쪽 그늘) → 소매 끝(커프스)
            굵기는 팔 방향에 수직(옆으로 뻗은 팔도 2칸 두께 — 예전 선은 가로 팔이 1칸이었다)
  hand()    3×3 손(+엄지 구분): 팔 방향(아래·앞·위·뒤)마다 손 모양 그림, 엄지는 몸 앞쪽(오른쪽)에 홈(q)으로 갈라 붙임
  edge()    앞 팔이 몸 위에 겹칠 때 안쪽 윤곽(소매 둘레 = 옷 가장 짙은 색, 손 둘레 = 외곽선 색) → 팔이 몸통에서 떨어져 읽힘
글자는 각 인물 스크립트의 글자(옷 바꿈표 remap 이 먹는 글자)를 그대로 받는다.
"""

# 손 그림(오른쪽을 보는 인물 기준). (ax, ay) = 손목 끝점(hd)에서 그림 왼쪽 위까지 거리.
# S 밝은 살 · s 중간 · q 홈/그늘. 엄지는 앞쪽(+x, 아래로 늘어뜨린 손) 또는 위쪽(앞으로 뻗은 손).
HANDS = {
    'down': ((0, 0), ["SS.",
                      "SsS",
                      "sq."]),
    'fwd':  ((0, -1), [".S..",
                       "SSSS",
                       "ssq."]),
    'up':   ((0, -2), ["SS.",
                       "SSS",
                       "sS."]),
    'back': ((-3, -1), ["..S.",
                        "SSSS",
                        ".qss"]),
}
DARK = {'S': 's', 's': 'q', 'q': 'q'}


def hand_dir(el, hd):
    vx, vy = hd[0] - el[0], hd[1] - el[1]
    if vy >= abs(vx) * 0.8: return 'down'
    if vy <= -abs(vx) * 0.8: return 'up'
    return 'fwd' if vx > 0 else 'back'


def _thick(cv, a, b, c, perp, c2=None):
    """2칸 굵기 선(굵기 방향 = perp). 세로 팔이면 뒤(왼) 칸 = c2(그늘), 앞 칸 = c."""
    pts = cv.line(a[0], a[1], b[0], b[1], c2 if (c2 and perp == (1, 0)) else c)
    for (x, y) in pts: cv.put(x + perp[0], y + perp[1], c)
    return pts


def _perp(a, b):
    return (0, 1) if abs(b[0] - a[0]) > abs(b[1] - a[1]) else (1, 0)


def hand(cv, el, hd, front=True, mark=None):
    """3×3 손. mark: 손 칸 집합을 모아 둘 set(안쪽 윤곽용)."""
    d = hand_dir(el, hd); (ax, ay), rows = HANDS[d]
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch == '.': continue
            c = ch if front else DARK[ch]
            x, y = hd[0] + ax + i, hd[1] + ay + j
            cv.put(x, y, c)
            if mark is not None: mark.add((x, y))
    return d


def sleeve(cv, sh, el, hd, c, d, dd, cuff=None, front=True, mark=None):
    """어깨 머리 → 위팔 → 팔꿈치 → 아래팔(그늘) → 커프스 → 손.
    c 바탕 · d 그늘 · dd 가장 짙은 색(팔꿈치 안쪽·커프스 기본)."""
    cuff = cuff or dd
    p1 = _perp(sh, el); p2 = _perp(el, hd)
    # 손목: 손 그림이 덮는 끝 1칸 전까지 아래팔
    hdir = hand_dir(el, hd)
    wx, wy = hd
    if hdir == 'down': wy -= 1
    elif hdir == 'up': wy += 1
    elif hdir == 'fwd': wx -= 1
    else: wx += 1
    up = _thick(cv, sh, el, c, p1, d if front else None)
    # 어깨 머리: 위 2줄을 3칸으로(둥근 어깨)
    if front:   # 뒤팔은 몸 뒤에 숨으니 어깨 머리·팔꿈치 꺾임을 찍지 않음(등 밖으로 혹이 튀어나오지 않게)
        cv.put(sh[0] - 1, sh[1], c); cv.put(sh[0] - 1, sh[1] + 1, c)
        cv.put(sh[0], sh[1] - 1, c); cv.put(sh[0] + 1, sh[1] - 1, c)
    fo = _thick(cv, el, (wx, wy), c, p2, d if front else None)
    # 아래팔 아래쪽(또는 뒤쪽) 그늘 줄
    for (x, y) in fo[1:]: cv.put(x + p2[0], y + p2[1], d)
    # 팔꿈치: 팔이 꺾이면 바깥 뒤꿈치 한 칸 + 안쪽 주름
    v1 = (el[0] - sh[0], el[1] - sh[1]); v2 = (hd[0] - el[0], hd[1] - el[1])
    cross = v1[0] * v2[1] - v1[1] * v2[0]
    if front and abs(cross) >= 4:
        if p1 == (1, 0): cv.put(el[0] - 1, el[1] + (1 if v2[1] < 0 else 0), d)
        else: cv.put(el[0], el[1] + 2, d)
        cv.put(el[0] + p2[0], el[1] + p2[1], dd)
    # 커프스(손목 1칸, 굵기 전체)
    cv.put(wx, wy, cuff); cv.put(wx + p2[0], wy + p2[1], cuff)
    if mark is not None:
        for (x, y) in up + fo: mark.add((x, y)); mark.add((x + p1[0], y + p1[1]))
    hs = set()
    hand(cv, el, hd, front, hs)
    return hs


def edge(cv, fa, hand_px, cloth, sleeve_dark, hand_line='O', skin=('S', 's', 'q', 'B'), all_sides=False):
    """앞 팔(fa)이 몸(cv)에 겹치는 둘레에 안쪽 윤곽. 손 둘레 → hand_line, 소매 둘레 → sleeve_dark."""
    for (x, y), c in list(fa.px.items()):
        isH = (x, y) in hand_px
        for dx, dy in ((-1, 0), (1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q in fa.px: continue
            under = cv.get(*q)
            if under is None: continue
            if isH:
                if under in cloth: cv.put(q[0], q[1], hand_line)
                elif under in skin: cv.put(q[0], q[1], hand_line if (dx, dy) != (0, -1) else 'q')   # 검수 v4: 손이 얼굴·목 앞이면 옆·아래는 외곽선색(2배 클로즈업에서 손과 뺨이 붙어 보이지 않게), 위는 짙은 살색
            elif under in cloth and (dx == -1 or (all_sides and dy != -1)):
                cv.put(q[0], q[1], sleeve_dark)   # 소매 뒤쪽 한 줄만(점이 흩어지지 않게)
