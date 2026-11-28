#!/usr/bin/env python3
"""철학자 초상 손 도트(v6, 11/22) — 사진 축소(portrait_px.py)를 버리고 코드로 한 칸씩 그린다.
규칙(기준 = 광차 위 인물 npc_no·npc_granny): 1칸 바깥 외곽선(OL), 재료마다 명암 3단(그늘·바탕·밝음)+짙은 선,
빛은 왼쪽 위에서. 공용 팔레트 하나(PAL)만 씀. 얼굴은 정면, 가운데 선 = x 23|24 사이(좌우 대칭 칸).
캔버스 48×54(게임 초상 규격 그대로: flow.js PW·PH, 얼굴창 밀도 u 이상).
- 출력: images/px/phil_face/<id>.png (철학자 전원 + generic 자리 초상)
        images/px/phil_argue/<id>.png (논쟁 표정: 입 벌림·치켜든 눈썹·검지)
        tools/portrait_meta.json (눈 높이·머리 윗끝 → face_crop.py 가 썸네일 자르기에 씀)
        shots_review/portrait_v1/after_x4.png (확대 시트)
python3 tools/draw_portraits.py [id ...]"""
import os, sys, json, math
import numpy as np
from PIL import Image, ImageDraw

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(G, '..', 'images', 'px')
W, H = 48, 54
CX = 24          # 가운데 선: x 23 | 24 사이 → 칸 x 의 거울 = 47 - x
EY = 25          # 눈 줄(기본)

# ───────── 팔레트(램프 = [짙음, 그늘, 바탕, 밝음]) ─────────
OL = (25, 27, 49)
R = {
    'skin':   [(150, 88, 74), (214, 154, 120), (244, 201, 160), (255, 226, 194)],
    'skinw':  [(150, 88, 74), (210, 156, 124), (242, 201, 166), (255, 228, 200)],   # 여성(조금 분홍)
    'skind':  [(70, 40, 38), (108, 66, 50), (146, 94, 66), (180, 124, 88)],          # 짙은 피부
    'white':  [(110, 106, 130), (166, 162, 180), (218, 215, 224), (255, 252, 244)],  # 흰머리·흰 수염
    'powder': [(118, 116, 128), (178, 176, 186), (222, 220, 226), (250, 250, 252)],  # 18세기 분 바른 가발
    'grey':   [(70, 68, 88), (112, 110, 128), (150, 148, 164), (190, 188, 200)],     # 잿빛 머리
    'brown':  [(42, 28, 36), (70, 44, 34), (106, 68, 44), (146, 98, 60)],
    'auburn': [(58, 28, 30), (104, 50, 38), (146, 78, 50), (190, 116, 70)],
    'sandy':  [(74, 52, 40), (126, 90, 56), (170, 128, 80), (208, 170, 112)],
    'black':  [(20, 18, 30), (36, 32, 48), (54, 50, 70), (86, 84, 110)],
    'navy':   [(20, 24, 50), (31, 40, 80), (44, 58, 98), (74, 94, 148)],
    'coal':   [(20, 18, 30), (38, 36, 52), (56, 54, 74), (86, 86, 112)],
    'green':  [(30, 50, 44), (50, 78, 62), (74, 110, 82), (110, 148, 104)],
    'olive':  [(50, 50, 36), (82, 82, 54), (114, 112, 72), (150, 148, 98)],
    'tan':    [(84, 62, 44), (128, 98, 66), (168, 134, 92), (204, 174, 126)],
    'cream':  [(120, 110, 104), (196, 186, 170), (232, 224, 204), (255, 248, 232)],
    'shirt':  [(110, 112, 136), (184, 188, 206), (226, 228, 236), (252, 252, 255)],
    'wine':   [(62, 26, 40), (102, 40, 52), (142, 58, 62), (184, 90, 80)],
    'red':    [(80, 30, 36), (140, 48, 48), (186, 70, 60), (222, 110, 86)],
    'purple': [(46, 34, 62), (78, 58, 104), (110, 84, 136), (150, 122, 172)],
    'teal':   [(22, 46, 58), (36, 72, 84), (52, 102, 110), (86, 142, 140)],
    'slate':  [(30, 38, 56), (52, 64, 88), (76, 92, 118), (112, 130, 156)],
    'buzz':   [(92, 64, 52), (128, 92, 72), (156, 116, 90), (184, 146, 116)],
    'mustard':[(96, 66, 30), (160, 116, 44), (204, 156, 62), (236, 196, 100)],
    'gold':   [(110, 76, 30), (168, 122, 44), (232, 181, 74), (255, 224, 140)],
    'rose':   [(96, 40, 56), (150, 66, 80), (194, 98, 104), (230, 140, 136)],
}
EYEW = (242, 234, 216)
LINE = (52, 36, 44)       # 눈꺼풀·입 짙은 선


class Pic:
    def __init__(s):
        s.mat = [[None] * W for _ in range(H)]   # 재료 이름(램프 키) 또는 None
        s.ov = {}                                # (x,y) → 색(명암 뒤 덮어쓰기)
        s.top = 99
        s.eye = EY

    # 재료 칠
    def put(s, x, y, m):
        if 0 <= x < W and 0 <= y < H: s.mat[y][x] = m

    def get(s, x, y):
        return s.mat[y][x] if 0 <= x < W and 0 <= y < H else None

    def row(s, y, x0, x1, m, sym=False):
        for x in range(int(x0), int(x1) + 1):
            s.put(x, y, m)
            if sym: s.put(47 - x, y, m)

    def rowc(s, y, half, m):           # 가운데 대칭 줄(반폭 half = 왼쪽 끝이 24-half)
        if half > 0: s.row(y, CX - half, CX + half - 1, m)

    def ellipse(s, cx, cy, rx, ry, m, cond=None):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1 and (cond is None or cond(x, y)):
                    s.put(x, y, m)

    def poly(s, pts, m, cond=None):
        im = Image.new('L', (W, H)); ImageDraw.Draw(im).polygon(pts, fill=1)
        a = np.array(im)
        for y, x in zip(*np.nonzero(a)):
            if cond is None or cond(x, y): s.put(int(x), int(y), m)

    # 덮어쓰기(색)
    def o(s, x, y, col, sym=False):
        if 0 <= x < W and 0 <= y < H: s.ov[(x, y)] = col
        if sym and 0 <= 47 - x < W and 0 <= y < H: s.ov[(47 - x, y)] = col

    def tone(s, x, y, i, sym=False, m=None):   # 그 칸 재료 램프의 i단
        mm = m or s.get(x, y)
        if mm: s.o(x, y, R[mm][i])
        if sym:
            mm = m or s.get(47 - x, y)
            if mm: s.o(47 - x, y, R[mm][i])

    # ───── 굽기: 재료별 명암 → 덮어쓰기 → 외곽선 ─────
    def render(s, light=True):
        mat = s.mat
        names = sorted({m for r in mat for m in r if m})
        out = np.zeros((H, W, 4), np.uint8)
        M = {n: np.array([[mat[y][x] == n for x in range(W)] for y in range(H)]) for n in names}
        al = np.zeros((H, W), bool)
        for n, mk in M.items():
            al |= mk
            ramp = R[n]
            def sh(dx, dy):  # 이웃(x+dx, y+dy)이 같은 재료인가
                p = np.zeros((H + 4, W + 4), bool); p[2:-2, 2:-2] = mk
                return p[2 + dy:2 + dy + H, 2 + dx:2 + dx + W]
            shadow = mk & (~sh(1, 0) | ~sh(2, 0) | ~sh(0, 1))
            hi = mk & (~sh(-1, 0) | ~sh(0, -1)) & sh(1, 0) & sh(0, 1) & sh(2, 0) if light and not n.startswith('skin') else np.zeros_like(mk)
            col = np.zeros((H, W, 3), np.uint8); col[:] = ramp[2]
            col[hi] = ramp[3]; col[shadow] = ramp[1]
            out[mk, :3] = col[mk]; out[mk, 3] = 255
        for (x, y), c in s.ov.items():
            out[y, x, :3] = c; out[y, x, 3] = 255; al[y, x] = True
        # 바깥 외곽선(1칸, 캔버스 밖으로는 안 그림)
        p = np.zeros((H + 2, W + 2), bool); p[1:-1, 1:-1] = al
        ring = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~al
        out[ring, :3] = OL; out[ring, 3] = 255
        return Image.fromarray(out, 'RGBA')


# ───────── 몸 부품 ─────────
def head(p, hw=10, top=10, chin=39, chinw=4, jaw=1.8, skin='skin', ears=True, neck=5, crown=2.6):
    """정면 얼굴: 위는 둥근 타원(초타원), 눈 아래부터 턱으로 좁아짐. hw = 볼 반폭"""
    p.skin = skin; p.hw = hw; p.chin = chin; p.htop = top
    ey = p.eye; c0 = ey + 2
    for y in range(top, chin + 1):
        if y <= c0:
            t = (c0 - y) / (c0 - top + .6)
            half = hw * max(0, 1 - t ** crown) ** (1 / crown) + .3
        else:
            t = (y - c0) / (chin - c0)
            half = hw - (hw - chinw) * (t ** jaw)
        p.rowc(y, int(round(half)), skin)
    for y in range(chin - 3, chin + 7):
        p.rowc(y, neck, skin)
    if ears:
        e = CX - hw - 1
        for y in range(ey, ey + 5): p.put(e, y, skin); p.put(47 - e, y, skin)
        for y in range(ey + 1, ey + 4): p.put(e - 1, y, skin); p.put(47 - e + 1, y, skin)
        p.ears = True


def ear_detail(p):
    e = CX - p.hw - 1; ey = p.eye; sk = R[p.skin]
    for y in range(ey + 1, ey + 4):
        if p.get(e, y) == p.skin: p.o(e, y, sk[1])
        if p.get(47 - e, y) == p.skin: p.o(47 - e, y, sk[1])
    if p.get(e - 1, ey + 2) == p.skin: p.o(e - 1, ey + 2, sk[2])


def shoulders(p, m, top=45, widths=(12, 16, 19, 21, 22, 23)):
    for i, y in enumerate(range(top, H)):
        w = widths[min(i, len(widths) - 1)]
        p.rowc(y, w, m)


def face_shade(p, fem=False, cheek=True):
    """얼굴 명암 손질: 머리카락·모자 아래 그늘, 목 그늘, 볼 밝음, 귀"""
    ey = p.eye; sk = p.skin
    for y in range(1, H):
        for x in range(W):
            if p.get(x, y) == sk and p.get(x, y - 1) not in (None, sk) and (x, y) not in p.ov and y < p.chin:
                p.tone(x, y, 1)
    for y in (p.chin + 1, p.chin + 2):
        for x in range(W):
            if p.get(x, y) == sk and (x, y) not in p.ov: p.tone(x, y, 1)
    if p.get(CX - 5, p.chin + 3) == sk:
        for x in range(CX - 5, CX + 5):
            if p.get(x, p.chin + 3) == sk and x >= CX + 1: p.tone(x, p.chin + 3, 1)
    if cheek:
        for (x, y) in ((CX - p.hw + 2, ey + 4), (CX - p.hw + 3, ey + 4), (CX - p.hw + 2, ey + 5)):
            if p.get(x, y) == sk and (x, y) not in p.ov: p.tone(x, y, 3)
        if fem:
            for (x, y) in ((CX - p.hw + 3, ey + 5), (CX - p.hw + 4, ey + 5)):
                p.o(x, y, (240, 176, 156)); p.o(47 - x, y, (232, 166, 146))
    ear_detail(p)


def eyes(p, iris=(56, 46, 70), bw=5, by=None, fem=False, age=0, argue=False, kind='calm', bthick=1, bcol=None):
    """눈 4칸×(눈꺼풀+눈동자) + 눈썹"""
    ey = p.eye; L = CX - 6          # 왼눈 18..21, 오른눈 26..29
    bc = bcol or (R[p.hair][1] if p.hair not in ('white', 'powder', 'grey') else R[p.hair][0])
    by = ey - 3 if by is None else by
    for i in range(bw):             # 눈썹 17..21
        x = L - 1 + i
        yy = by
        if argue: yy = by - 1 + (i * 2) // bw + (1 if i == bw - 1 else 0)
        elif i == 0: yy = by + 1
        p.o(x, yy, bc, sym=True)
        if bthick > 1 and 0 < i < bw - 1: p.o(x, yy - 1, bc, sym=True)
    sk = R[p.skin]
    if kind == 'closed':
        for i in range(4): p.o(L + i, ey, LINE, sym=True)
        p.o(L - 1, ey - 1, LINE, sym=True) if fem else None
        return
    for i in range(4): p.o(L + i, ey - 1, LINE, sym=True)          # 윗 눈꺼풀
    p.o(L, ey, EYEW, sym=True); p.o(L + 3, ey, EYEW, sym=True)
    irl = tuple(min(255, c + 40) for c in iris)
    p.o(L + 1, ey, iris, sym=True); p.o(L + 2, ey, iris, sym=True)
    p.o(L + 1, ey, irl); p.o(47 - L - 2, ey, irl)                    # 홍채 밝은 칸(빛 = 왼쪽)
    p.o(L + 3, ey, sk[1]) if kind == 'narrow' else None
    if fem:
        p.o(L - 1, ey - 1, LINE, sym=True); p.o(L - 1, ey - 2, LINE, sym=True) if False else None
    if argue or kind == 'wide':
        p.o(L + 1, ey + 1, iris, sym=True); p.o(L + 2, ey + 1, iris, sym=True)
        p.o(L, ey + 1, EYEW, sym=True); p.o(L + 3, ey + 1, EYEW, sym=True)
        p.o(L + 1, ey + 2, sk[1], sym=True); p.o(L + 2, ey + 2, sk[1], sym=True)
    else:
        p.o(L + 1, ey + 1, sk[1], sym=True); p.o(L + 2, ey + 1, sk[1], sym=True)   # 아랫 눈꺼풀
    if age >= 1:
        p.o(L + 3, ey + 1, sk[1], sym=True)
    if age >= 2:
        p.o(L - 1, ey + 1, sk[1], sym=True); p.o(L, ey + 2, sk[1], sym=True); p.o(L + 1, ey + 2, sk[1], sym=True)


def nose(p, kind='mid', age=0):
    ey = p.eye; sk = R[p.skin]
    if kind in ('long', 'big'):
        p.o(24, ey + 1, sk[1])
    for y in range(ey + 2, ey + 5): p.o(24, y, sk[1])
    p.o(23, ey + 4, sk[3])
    p.o(22, ey + 5, sk[1]); p.o(25, ey + 5, sk[1]); p.o(24, ey + 5, sk[2]); p.o(23, ey + 5, sk[3])
    p.o(22, ey + 6, sk[0]); p.o(25, ey + 6, sk[0]); p.o(23, ey + 6, sk[1]); p.o(24, ey + 6, sk[1])
    if kind == 'big': p.o(21, ey + 5, sk[1]); p.o(26, ey + 6, sk[1]); p.o(26, ey + 5, sk[1])
    if age >= 2:                 # 팔자 주름(코 옆 → 입꼬리 바깥)
        p.o(21, ey + 6, sk[1]); p.o(20, ey + 7, sk[1]); p.o(20, ey + 8, sk[1])
        p.o(26, ey + 6, sk[1]); p.o(27, ey + 7, sk[1]); p.o(27, ey + 8, sk[1])


def mouth(p, kind='calm', fem=False, argue=False, dy=0):
    ey = p.eye; y = ey + 9 + dy; sk = R[p.skin]
    if argue:
        for x in range(21, 27): p.o(x, y - 1, sk[0])
        for x in range(21, 27): p.o(x, y, (70, 30, 40))
        p.o(21, y, sk[0]); p.o(26, y, sk[0])
        for x in range(22, 26): p.o(x, y, (240, 236, 226))           # 윗니
        for x in range(22, 26): p.o(x, y + 1, (70, 30, 40))
        p.o(23, y + 1, (190, 90, 90)); p.o(24, y + 1, (190, 90, 90))
        for x in range(22, 26): p.o(x, y + 2, sk[0])
        return
    lip = (160, 72, 78) if fem else sk[0]
    for x in range(21, 27): p.o(x, y, lip)
    if kind == 'smile':          # 입꼬리만 한 칸 올림
        p.o(21, y, lip); p.o(26, y, lip); p.o(20, y - 1, lip); p.o(27, y - 1, lip)
    if kind == 'firm':
        p.o(20, y, sk[1]); p.o(27, y, sk[1])
    if fem:
        for x in range(22, 26): p.o(x, y + 1, (214, 122, 116))
        p.o(22, y + 1, (190, 100, 100))
    else:
        p.o(23, y + 1, sk[3]); p.o(24, y + 1, sk[3])
    p.o(23, y + 2, sk[1]); p.o(24, y + 2, sk[1])


def glasses(p, kind='rect', col=OL, thick=False, lens=None):
    ey = p.eye; L = CX - 6
    x0, x1 = L - 1, L + 4         # 17..22
    for x in range(x0, x1 + 1):
        p.o(x, ey - 2, col, sym=True)
        p.o(x, ey + 2, col, sym=True)
        if thick: p.o(x, ey - 3, col, sym=True)
    for y in range(ey - 2, ey + 3):
        p.o(x0, y, col, sym=True); p.o(x1, y, col, sym=True)
    if kind == 'round':
        for (x, y) in ((x0, ey - 2), (x1, ey - 2), (x0, ey + 2), (x1, ey + 2)):
            p.ov.pop((x, y), None); p.ov.pop((47 - x, y), None)
            if thick: p.ov.pop((x, ey - 3), None); p.ov.pop((47 - x, ey - 3), None)
    p.o(23, ey - 1, col); p.o(24, ey - 1, col)        # 콧등
    p.o(x0 - 1, ey - 1, col, sym=True); p.o(x0 - 2, ey - 1, col, sym=True)
    p.o(L, ey - 1 if False else ey + 1, (226, 236, 246)); p.o(47 - L - 3, ey + 1, (226, 236, 246))  # 렌즈 반짝


# ───────── 머리 모양 ─────────
def hair_cap(p, m, line=None, side=None, top=None, part=None, puff=1.6, temple=2):
    """짧은 머리: 머리 위를 덮음. line = 이마 선 y, side = 옆머리(구레나룻) 끝 y"""
    ey = p.eye; hw = p.hw; top = (p.htop - 2) if top is None else top
    line = ey - 8 if line is None else line; side = ey + 1 if side is None else side
    cy = ey + 2
    for y in range(top, line + 1):
        t = (cy - y) / (cy - top + .6)
        half = (hw + puff) * max(0, 1 - t ** 2.4) ** (1 / 2.4) + .3
        p.rowc(y, int(round(half)), m)
    for y in range(line, side + 1):
        for x in range(CX - hw - 1, CX - hw - 1 + temple):
            p.put(x, y, m); p.put(47 - x, y, m)
    if part is not None:            # 가르마: 짙은 칸 한 줄
        p.part = part
    p.hairline = line


def hair_shade(p, m, style='straight', part=None, rim=True):
    """머리카락 명암. style: straight(세로 결) / wavy(물결 줄) / curly(작은 고리 덩어리) / smooth(가발·민머리처럼 매끈)
    공통: 위쪽 밝은 띠(왼쪽 위), 얼굴에 닿는 칸 = 그늘"""
    rp = R[m]; sk = getattr(p, 'skin', None)
    cells = {(x, y) for y in range(H) for x in range(W) if p.mat[y][x] == m}
    if not cells: return
    edge_face = {(x, y) for (x, y) in cells if any(p.get(x + dx, y + dy) == sk for dx, dy in ((0, 1), (1, 0), (-1, 0)))}
    for (x, y) in cells:
        if (x, y) in p.ov: continue
        if style == 'wavy':
            v = (y + 1.6 * math.sin(x / 2.2 + (y // 4))) % 4
            if v < 1: p.o(x, y, rp[1])
            elif v < 2 and x < CX + 3: p.o(x, y, rp[3])
        elif style == 'straight':
            if x >= CX + 1 and (x * 2 + y // 3) % 5 == 0 and (x, y - 1) in cells: p.o(x, y, rp[1])
            if x < CX - 1 and (x * 2 + y // 3) % 6 == 0 and (x, y - 1) in cells and (x, y + 1) in cells: p.o(x, y, rp[3])
        if style != 'curly' and rim:
            if ((x, y - 2) not in cells or (x, y - 3) not in cells) and (x, y - 1) in cells and x < CX + 2 and (x + y) % 4:
                p.o(x, y, rp[3])
    if style == 'curly':
        ys = [y for _, y in cells]; y0, y1 = min(ys), max(ys)
        for gy in range(y0, y1 + 1, 3):
            for gx in range(-2, W, 4):
                cx0 = gx + (2 if ((gy - y0) // 3) % 2 else 0)
                if (cx0, gy) not in cells or (cx0 + 1, gy) not in cells: continue
                lit = cx0 < CX + 1
                p.o(cx0, gy, rp[3] if lit else rp[2]); p.o(cx0 + 1, gy, rp[3] if lit and cx0 < CX - 5 else rp[2])
                for (dx, dy) in ((-1, 1), (2, 1), (0, 2), (1, 2)):
                    if (cx0 + dx, gy + dy) in cells: p.o(cx0 + dx, gy + dy, rp[1])
    for (x, y) in edge_face: p.o(x, y, rp[1])
    if part is not None:
        x0, y0, n = part
        for i in range(n):
            if (x0 + i // 2, y0 + i) in cells: p.o(x0 + i // 2, y0 + i, rp[0])


def bald_top(p, m, ring=None, back=True, thin=False):
    """정수리 대머리 + 옆머리"""
    ey = p.eye; hw = p.hw
    ring = ey - 5 if ring is None else ring
    for y in range(ring, ey + 3):
        w = 2 if y < ring + 2 or y > ey + 1 or thin else 3
        for x in range(CX - hw - 1, CX - hw - 1 + w):
            p.put(x, y, m); p.put(47 - x, y, m)
    for y in range(ring + 1, ey + 2):
        p.put(CX - hw - 2, y, m); p.put(47 - (CX - hw - 2), y, m)


def beard(p, m, kind='full', length=0, mus=True, cheek=4, taper=1.2):
    ey = p.eye; hw = p.hw; chin = p.chin
    if kind in ('full', 'long', 'short'):
        y0 = ey + cheek
        for y in range(y0, chin + 1 + length):
            for x in range(W):
                d = abs(x + .5 - CX)
                inface = p.get(x, y) == p.skin and y <= chin and y >= y0
                if inface and (d > hw - 2 - (y - y0) * 0.9 + 0.5 or y >= ey + 10):
                    p.put(x, y, m)
                if y > chin and d < (chin + 1 + length - y) * taper + 3:
                    p.put(x, y, m)
        for x in range(21, 27): p.put(x, ey + 9, p.skin)         # 입 자리
        if kind == 'short':
            pass
    if kind == 'goatee':
        for y in range(ey + 10, chin + 2 + length):
            w = 3 if y <= chin else max(1, 3 - (y - chin) // 2)
            p.row(y, CX - w, CX + w - 1, m)
        p.put(22, ey + 10, p.skin) if False else None
    if kind == 'stubble':
        for y in range(ey + 5, chin + 1):
            for x in range(W):
                if p.get(x, y) == p.skin and (abs(x + .5 - CX) > hw - 3 - (y - ey - 5) * 0.8 or y >= ey + 10) and (x + y) % 2 == 0 and (x, y) not in p.ov:
                    p.o(x, y, R[p.skin][1])
        return
    if mus:
        for x in range(21, 27): p.put(x, ey + 7, m)
        for x in range(20, 28): p.put(x, ey + 8, m)


def mustache(p, m, wide=False, kind='full'):
    ey = p.eye
    if kind == 'droop':         # 가늘게 양옆으로 처진 콧수염(동아시아 옛 그림)
        for x in range(22, 26): p.put(x, ey + 7, m)
        for (x, y) in ((21, ey + 8), (20, ey + 9), (20, ey + 10)): p.put(x, y, m); p.put(47 - x, y, m)
        return
    if kind == 'thin':          # 얇고 넓은 콧수염 한 줄
        for x in range(20, 28): p.put(x, ey + 7, m)
        p.put(20, ey + 8, m); p.put(27, ey + 8, m)
        return
    for x in range(21, 27): p.put(x, ey + 7, m)
    for x in range(20 if wide else 21, 28 if wide else 27): p.put(x, ey + 8, m)
    if wide: p.put(19, ey + 9, m); p.put(28, ey + 9, m)


def mouth_line(p):
    """수염 사이 입 자리: 짙은 선"""
    ey = p.eye
    for x in range(21, 27): p.o(x, ey + 9, LINE)


# ───────── 옷 ─────────
def suit(p, coat='navy', shirt='shirt', tie='wine', top=45, open_collar=False):
    shoulders(p, coat, top=top)
    for y in range(top - 3, H):                       # 셔츠 V
        half = int(round(5 - (y - top + 2) * 0.7))
        if half > 0: p.rowc(y, half, shirt)
    for y in range(top - 3, top + 1):                 # 깃
        p.row(y, CX - 6, CX - 4, shirt, sym=True)
    p.put(CX - 7, top, shirt); p.put(47 - (CX - 7), top, shirt)
    p.put(CX - 6, top + 1, shirt); p.put(47 - (CX - 6), top + 1, shirt)
    if tie and not open_collar:
        p.row(top - 2, CX - 2, CX + 1, tie); p.row(top - 1, CX - 1, CX, tie)
        for y in range(top, H): p.row(y, CX - 1, CX, tie)
        for y in range(top + 2, H): p.row(y, CX - 2, CX + 1, tie)
    if open_collar:
        for y in range(top - 2, top + 3): p.rowc(y, max(0, 3 - (y - top + 2) // 2), p.skin)
    for y in range(top + 1, H):                       # 깃 접힘선
        half = int(round(5 - (y - top + 2) * 0.7))
        x = CX - max(half, 0) - 3
        p.o(x, y, R[coat][0]); p.o(47 - x, y, R[coat][0])


def coat18(p, coat='navy', jabot='cream', top=45, collar=True):
    """18세기 코트 + 크라바트(목에 감은 흰 천) + 가슴 주름 장식"""
    shoulders(p, coat, top=top)
    for y in range(top - 4, top + 1): p.rowc(y, 6, jabot)
    for i, y in enumerate(range(top + 1, H)):
        p.rowc(y, max(3, 6 - i // 2), jabot)
    for y in range(top + 1, H):
        x = CX - max(3, 6 - (y - top - 1) // 2) - 1
        p.put(x, y, coat); p.put(47 - x, y, coat)
    if collar:
        for y in range(top - 3, top + 3): p.row(y, CX - 9, CX - 7, coat, sym=True)
    return top


def jabot_folds(p, jabot, top=45):
    rp = R[jabot]
    for y in range(top - 4, top + 1): p.o(CX - 6, y, rp[1]); p.o(CX + 5, y, rp[1])
    for x in range(CX - 5, CX + 5): p.o(x, top, rp[1])
    for y in range(top + 1, H):
        p.o(CX - 1, y, rp[1]); p.o(CX + 1, y, rp[1]) if y % 3 else None
        p.o(CX - 3, y, rp[1]) if y % 3 == 1 else None; p.o(CX - 2, y, rp[3])
        p.o(CX + 2, y, rp[1]) if y % 3 == 2 else None


def robe(p, cloth='teal', band='coal', inner='cream', top=45):
    """동아시아 옷(교령 우임): 화면 오른쪽 위에서 왼쪽 아래로 긴 깃 띠, 흰 속깃"""
    shoulders(p, cloth, top=top, widths=(13, 17, 20, 22, 23))
    for y in range(top - 3, top + 3): p.rowc(y, 6 - max(0, y - top), inner)
    for i in range(H - top + 3):              # 긴 깃: (CX+6, top-3) → 왼쪽 아래
        y = top - 3 + i; x = CX + 5 - int(i * 1.05)
        for d in range(3): p.put(x + d, y, band)
    for i in range(7):                        # 짧은 깃: (CX-7, top-3) → 가운데
        y = top - 3 + i; x = CX - 8 + int(i * 0.9)
        for d in range(3): p.put(x + d, y, band)


def himation(p, cloth='cream', top=45):
    """그리스 히마티온: 화면 오른쪽 어깨를 덮고, 왼쪽 어깨·가슴 일부는 맨살(키톤 없이), 사선 주름"""
    shoulders(p, p.skin, top=top)
    for y in range(top - 1, H):
        for x in range(W):
            if (p.get(x, y) == p.skin or y == top - 1 and CX + 4 < x < CX + 13) and (x - 12) + (y - top) * 1.6 > 13:
                p.put(x, y, cloth)
    for y in range(top - 2, top + 2): p.row(y, CX + 5, CX + 13 - (top - y), cloth)


def himation_folds(p, cloth, top=45):
    rp = R[cloth]
    for k in range(4):
        for t in range(12):
            x = 21 + k * 5 + t // 2; y = top + 2 + t
            if p.get(x, y) == cloth and (x, y) not in p.ov: p.o(x, y, rp[1])
            if p.get(x + 1, y) == cloth and (x + 1, y) not in p.ov and t % 2: p.o(x + 1, y, rp[3])
    for y in range(top, H):                     # 천 가장자리 짙은 선
        for x in range(W):
            if p.get(x, y) == cloth and p.get(x - 1, y) == p.skin: p.o(x, y, rp[0])


def sweater(p, m='green', neck='crew', inner=None, top=45):
    shoulders(p, m, top=top)
    rp = R[m]
    if neck == 'crew':
        for y in range(top - 2, top + 1): p.rowc(y, 6, m)
        for x in range(CX - 5, CX + 5): p.o(x, top - 2, rp[1])
        for x in range(CX - 4, CX + 4): p.o(x, top - 1, rp[3]) if x % 2 == 0 else None
    elif neck == 'turtle':
        for y in range(top - 6, top + 1): p.rowc(y, 6, m)
        for y in range(top - 6, top + 1): p.o(CX - 4, y, rp[1]); p.o(CX + 2, y, rp[1]); p.o(CX - 1, y, rp[1])
    elif neck == 'v':
        for i, y in enumerate(range(top - 1, top + 7)):
            p.rowc(y, max(0, 5 - i * 5 // 7), inner or p.skin)
        for i, y in enumerate(range(top - 1, top + 7)):
            hx = CX - max(0, 5 - i * 5 // 7) - 1
            p.o(hx, y, rp[1]); p.o(47 - hx, y, rp[1])
    elif neck == 'collar':          # 블라우스·셔츠 깃이 밖으로
        for y in range(top - 2, top + 3):
            p.row(y, CX - 6, CX - 3 + (y - top + 2) // 2, inner or 'shirt', sym=True)


# ───────── 모자·관 ─────────
def hat_brim(p, m, crown_top=3, brim_y=12, brim_w=16, crown_w=10, band=None):
    for y in range(crown_top, brim_y):
        w = crown_w - (1 if y == crown_top else 0)
        p.rowc(y, w, m)
    p.rowc(brim_y, brim_w, m); p.rowc(brim_y + 1, brim_w - 1, m)
    rp = R[m]
    for x in range(CX - crown_w, CX + crown_w): p.o(x, brim_y - 2, R[band][2] if band else rp[0]); p.o(x, brim_y - 1, R[band][1] if band else rp[0])
    for x in range(CX - brim_w, CX + brim_w - 1): p.o(x, brim_y + 1, rp[1])
    for x in range(CX - crown_w + 1, CX - 2): p.o(x, crown_top + 1, rp[3])
    p.o(CX - 1, crown_top + 1, rp[1]); p.o(CX, crown_top + 1, rp[1]); p.o(CX, crown_top + 2, rp[1])   # 꼭대기 파임


def gwan(p, m='coal', h=8, w=5, pin='gold', base_y=None, kind='tall'):
    """동아시아 관: 상투를 덮는 관 + 가로 비녀. kind = tall(공자) / slant(맹자, 앞이 낮은 진현관) / board(섭공, 위 판)"""
    by = (p.htop + 2) if base_y is None else base_y
    rp = R[m]
    for y in range(by - h, by + 1):
        ww = w
        if kind == 'tall' and y == by - h: ww -= 1
        if kind == 'slant':
            k = y - (by - h)
            p.row(y, CX - w + max(0, 4 - k), CX + w - 1, m); continue
        p.rowc(y, ww, m)
    if kind == 'board':
        for y in (by - h - 1, by - h - 2): p.rowc(y, w + 4, m)
        for x in range(CX - w - 4, CX + w + 4): p.o(x, by - h - 2, R[pin][2])
    py = by - h // 2
    for x in range(CX - w - 3, CX + w + 3): p.o(x, py, R[pin][2])
    p.o(CX - w - 3, py, R[pin][1]); p.o(CX + w + 2, py, R[pin][3])
    for y in range(by - h + 1, by):
        if y != py: p.o(CX - w + 1, y, rp[3])
    for x in range(CX - w, CX + w): p.o(x, by, rp[0])


def beret(p, m='coal', y0=7):
    rp = R[m]
    ws = [7, 10, 12, 13, 13, 12]
    for i, w in enumerate(ws):
        p.row(y0 + i, CX - w - 1, CX + w - 2, m)
    p.put(CX + 1, y0 - 1, m); p.put(CX + 2, y0 - 2, m)
    for x in range(CX - 9, CX - 2): p.o(x, y0 + 1, rp[3])


def hand_point(p, skin, x0=36, y0=33, cuff='cream'):
    """논쟁판: 화면 오른쪽 아래에서 검지를 치켜듦(손등이 보이게)"""
    sk = R[skin]
    for y in range(y0 + 6, y0 + 12):
        for x in range(x0, x0 + 6): p.put(x, y, skin)
    for y in range(y0, y0 + 6):
        p.put(x0 + 1, y, skin); p.put(x0 + 2, y, skin)
    p.put(x0 + 6, y0 + 8, skin); p.put(x0 + 6, y0 + 9, skin); p.put(x0 - 1, y0 + 8, skin)
    for y in range(y0 + 12, H):
        for x in range(x0 - 1, x0 + 7): p.put(x, y, cuff)
    p.hand = (x0, y0, skin)


def hand_detail(p):
    if not getattr(p, 'hand', None): return
    x0, y0, skin = p.hand; sk = R[skin]
    for x in range(x0 + 3, x0 + 6): p.o(x, y0 + 7, sk[1]); p.o(x, y0 + 9, sk[1])
    p.o(x0 + 2, y0 + 1, sk[3]); p.o(x0 + 1, y0, sk[3])
    for y in range(y0 + 1, y0 + 6): p.o(x0 + 2, y, sk[1])


# ───────── 인물 ─────────
P = {}
DESIGN = {}


def who(desc):
    def deco(f):
        P[f.__name__] = f; DESIGN[f.__name__] = desc
        return f
    return deco


@who('흰 긴머리를 어깨까지·챙 넓은 갈색 모자·갈색 18세기 코트·흰 크라바트, 노인')
def bentham(p, argue=False):
    p.hair = 'white'
    head(p, hw=10, top=11, chin=39, chinw=7, skin='skin', jaw=2.4)
    coat18(p, 'brown', 'cream')
    for y in range(17, 47):                    # 긴 흰머리: 얼굴 양옆 → 어깨
        w = 3 if y < 42 else 2
        p.row(y, CX - 10 - w + (y > 43), CX - 10, 'white', sym=True)
    hair_cap(p, 'white', line=EY - 9, side=EY + 6, top=9, temple=2)
    hat_brim(p, 'tan', crown_top=2, brim_y=12, brim_w=16, crown_w=10)
    if argue: hand_point(p, 'skin', cuff='cream')
    hair_shade(p, 'white')
    for y in range(20, 46, 3):
        p.o(CX - 12, y, R['white'][1]); p.o(CX + 11, y + 1, R['white'][1])
    jabot_folds(p, 'cream')
    face_shade(p)
    eyes(p, iris=(74, 90, 120), age=2, argue=argue)
    nose(p, 'big', age=2); mouth(p, 'smile', argue=argue)
    p.o(CX - 8, EY + 9, R['skin'][1]); p.o(CX + 7, EY + 9, R['skin'][1])      # 볼살
    hand_detail(p)


@who('분 바른 흰 가발(옆에 말림 두 줄)·좁은 얼굴·남색 코트·흰 크라바트, 중년')
def kant(p, argue=False):
    p.hair = 'powder'
    head(p, hw=9, top=11, chin=39, chinw=3, skin='skin', jaw=1.3)
    coat18(p, 'navy', 'cream')
    hair_cap(p, 'powder', line=EY - 9, side=EY - 2, top=9, puff=1.2)
    for k, yy in enumerate((EY - 2, EY + 2)):   # 옆 말림(롤) 두 줄
        for dy in range(4):
            for dx in range(5):
                if (dx, dy) in ((0, 0), (0, 3), (4, 0), (4, 3)): continue
                x = CX - 9 - 5 + dx + k
                p.put(x, yy + dy, 'powder'); p.put(47 - x, yy + dy, 'powder')
    if argue: hand_point(p, 'skin', cuff='cream')
    hair_shade(p, 'powder', 'smooth')
    for k, yy in enumerate((EY - 2, EY + 2)):
        x = CX - 9 - 5 + k
        for dx in (1, 2, 3): p.o(x + dx, yy + 2, R['powder'][1], sym=True)
        p.o(x + 1, yy + 1, R['powder'][3], sym=True)
    jabot_folds(p, 'cream')
    face_shade(p)
    eyes(p, iris=(70, 100, 150), age=1, argue=argue)
    nose(p, 'long', age=1); mouth(p, 'smile', argue=argue)
    hand_detail(p)


@who('넓게 벗겨진 이마·적갈색 옆머리·검은 프록코트·흰 셔츠 깃·검은 넥타이, 중년')
def mill(p, argue=False):
    p.hair = 'auburn'
    head(p, hw=9, top=8, chin=40, chinw=4, skin='skin', jaw=1.5)
    suit(p, 'coal', 'shirt', tie='coal')
    bald_top(p, 'auburn', ring=EY - 6)
    if argue: hand_point(p, 'skin', cuff='shirt')
    hair_shade(p, 'auburn', 'straight', rim=False)
    face_shade(p)
    for (x, y) in ((18, 13), (19, 12), (20, 12), (19, 13), (21, 11)): p.tone(x, y, 3)   # 이마 빛
    for x in range(20, 28): p.o(x, 17, R['skin'][1]) if x % 3 else None                  # 이마 주름
    eyes(p, iris=(64, 76, 104), age=2, argue=argue, bcol=R['auburn'][1])
    nose(p, 'long', age=2); mouth(p, 'firm', argue=argue)
    hand_detail(p)


@who('잿빛 짧은 웨이브 머리·남색 V넥 스웨터에 흰 셔츠, 노년 여성(1967 트롤리 문제)')
def foot(p, argue=False):
    p.hair = 'grey'
    head(p, hw=9, top=11, chin=39, chinw=5, skin='skinw', jaw=1.4)
    sweater(p, 'navy', neck='v', inner='shirt')
    hair_cap(p, 'grey', line=EY - 8, side=EY + 4, top=9, puff=1.8, temple=2)
    for y in range(EY - 4, EY + 5): p.row(y, CX - 11, CX - 10, 'grey', sym=True)   # 귀를 살짝 덮는 짧은 옆머리
    for y in range(EY - 9, EY - 5): p.row(y, CX - 9, CX + 3 - (y - EY + 9) * 3, 'grey')   # 옆으로 넘긴 앞머리
    hair_shade(p, 'grey', 'wavy')
    face_shade(p, fem=True)
    eyes(p, iris=(70, 86, 116), fem=True, age=2)
    nose(p, 'mid', age=1); mouth(p, 'smile', fem=True)


@who('짙은 갈색 곱슬머리·곱슬 수염·크림색 히마티온(한쪽 어깨 드러냄), 고대 그리스 중년')
def aristotle(p, argue=False):
    p.hair = 'brown'
    head(p, hw=10, top=11, chin=39, chinw=5, skin='skin', jaw=1.5)
    himation(p, 'cream')
    hair_cap(p, 'brown', line=EY - 9, side=EY + 3, top=8, puff=2.2, temple=3)
    for x in range(CX - 11, CX + 11, 3): p.put(x, EY - 8, 'brown')       # 곱슬 앞머리 끝
    beard(p, 'brown', 'full', length=3, cheek=3, taper=1.3)
    hair_shade(p, 'brown', 'curly')
    himation_folds(p, 'cream')
    face_shade(p)
    eyes(p, iris=(70, 50, 40), age=1, bthick=2)
    nose(p, 'long', age=0); mouth_line(p)


@who('흰 머리를 띠로 묶음·길고 흰 수염·청회색 히마티온, 고대 그리스 노인(소크라테스의 제자)')
def plato(p, argue=False):
    p.hair = 'white'
    head(p, hw=10, top=11, chin=39, chinw=5, skin='skin', jaw=1.5)
    himation(p, 'slate')
    hair_cap(p, 'white', line=EY - 8, side=EY + 5, top=8, puff=2.0, temple=3)
    for y in range(EY, EY + 9): p.row(y, CX - 12, CX - 11, 'white', sym=True)
    beard(p, 'white', 'long', length=6, cheek=3, taper=0.9)
    hair_shade(p, 'white', 'wavy')
    for x in range(CX - 11, CX + 11):                                       # 머리띠
        if p.get(x, EY - 10) == 'white': p.o(x, EY - 10, R['teal'][2]); p.o(x, EY - 11, R['teal'][3]) if p.get(x, EY - 11) == 'white' else None
    himation_folds(p, 'slate')
    face_shade(p)
    eyes(p, iris=(70, 60, 60), age=2, bthick=2)
    nose(p, 'big', age=2); mouth_line(p)


@who('검은 관·가로 비녀·길게 늘어진 흰 수염·남회색 도포(검은 깃), 춘추 시대 노인')
def confucius(p, argue=False):
    p.hair = 'white'
    head(p, hw=10, top=12, chin=39, chinw=5, skin='skin', jaw=1.5)
    robe(p, 'slate', 'coal', 'cream')
    hair_cap(p, 'white', line=EY - 9, side=EY + 2, top=10, puff=1.2, temple=2)
    beard(p, 'white', 'long', length=9, cheek=4, taper=0.6)
    gwan(p, 'coal', h=8, w=5, pin='gold', base_y=13, kind='tall')
    hair_shade(p, 'white', 'straight')
    for y in range(p.chin + 1, p.chin + 10, 2): p.o(CX - 1, y, R['white'][1]); p.o(CX + 1, y + 1, R['white'][1])
    face_shade(p)
    eyes(p, iris=(60, 46, 40), age=2, kind='narrow')
    nose(p, 'mid', age=2); mouth_line(p)


@who('비스듬한 남색 관·검은 콧수염과 턱수염·초록 도포(검은 깃), 전국 시대 중년')
def mencius(p, argue=False):
    p.hair = 'black'
    head(p, hw=10, top=12, chin=39, chinw=4, skin='skin', jaw=1.7)
    robe(p, 'green', 'coal', 'cream')
    hair_cap(p, 'black', line=EY - 9, side=EY + 2, top=10, puff=1.2, temple=2)
    beard(p, 'black', 'goatee', length=5)
    mustache(p, 'black', kind='droop')
    gwan(p, 'navy', h=7, w=6, pin='gold', base_y=13, kind='slant')
    hair_shade(p, 'black', 'straight')
    face_shade(p)
    eyes(p, iris=(50, 40, 40), age=1, bthick=2)
    nose(p, 'mid', age=1); mouth_line(p)


@who('위에 판을 얹은 금테 관·짧은 콧수염·자주 도포(금빛 깃), 초나라 귀족(섭공)')
def duke_she(p, argue=False):
    p.hair = 'black'
    head(p, hw=10, top=12, chin=39, chinw=5, skin='skin', jaw=1.5)
    robe(p, 'wine', 'mustard', 'cream')
    hair_cap(p, 'black', line=EY - 9, side=EY + 2, top=10, puff=1.2, temple=2)
    mustache(p, 'black', kind='droop')
    beard(p, 'black', 'goatee', length=1, mus=False)
    gwan(p, 'coal', h=6, w=5, pin='gold', base_y=13, kind='board')
    hair_shade(p, 'black', 'straight')
    face_shade(p)
    eyes(p, iris=(50, 40, 40), age=1, bthick=2)
    nose(p, 'mid', age=0); mouth(p, 'calm')


@who('옆 가르마 모래빛 갈색 머리·남색 양복·붉은 넥타이, 20세기 중년(정의론)')
def rawls(p, argue=False):
    p.hair = 'sandy'
    head(p, hw=10, top=11, chin=39, chinw=5, skin='skin', jaw=1.7)
    suit(p, 'navy', 'shirt', tie='red')
    hair_cap(p, 'sandy', line=EY - 8, side=EY + 1, top=9, puff=1.6)
    for y in range(EY - 9, EY - 6): p.row(y, CX - 9, CX + 3 - (y - EY + 9) * 2, 'sandy')   # 이마 위로 넘긴 앞머리
    hair_shade(p, 'sandy', 'straight', part=(CX - 5, 10, 4))
    face_shade(p)
    eyes(p, iris=(70, 90, 120), age=1)
    nose(p, 'long', age=1); mouth(p, 'calm')


@who('어깨까지 풍성한 갈색 곱슬머리·청록 블라우스, 20세기 여성 심리학자(돌봄의 목소리)')
def gilligan(p, argue=False):
    p.hair = 'auburn'
    p.ellipse(CX, 27, 15.5, 18, 'auburn')                                   # 뒤로 풍성한 머리
    head(p, hw=9, top=12, chin=39, chinw=5, skin='skinw', jaw=1.4)
    sweater(p, 'teal', neck='collar', inner='cream')
    for y in range(36, 50):                                                 # 어깨 위로 내려온 곱슬
        w = 5 if y < 46 else 4 - (y - 46)
        p.row(y, CX - 15 + (y > 47), CX - 15 + w, 'auburn', sym=True)
    hair_cap(p, 'auburn', line=EY - 8, side=EY + 6, top=9, puff=3.5, temple=3)
    for y in range(EY - 9, EY - 6): p.row(y, CX - 9, CX - 1, 'auburn')
    hair_shade(p, 'auburn', 'curly')
    face_shade(p, fem=True)
    eyes(p, iris=(76, 60, 46), fem=True, age=1)
    nose(p, 'mid'); mouth(p, 'smile', fem=True)


@who('뒤로 넘긴 짙은 머리·두꺼운 동그란 뿔테 안경·검은 양복과 회색 넥타이, 20세기 중년')
def sartre(p, argue=False):
    p.hair = 'brown'
    head(p, hw=11, top=12, chin=38, chinw=7, skin='skin', jaw=2.0)
    suit(p, 'coal', 'shirt', tie='slate')
    hair_cap(p, 'brown', line=EY - 9, side=EY + 1, top=10, puff=1.4)
    hair_shade(p, 'brown', 'straight')
    for x in range(CX - 8, CX + 8, 3): p.o(x, 12, R['brown'][1]); p.o(x + 1, 13, R['brown'][1])   # 뒤로 빗은 결
    face_shade(p)
    eyes(p, iris=(60, 56, 50), age=1)
    nose(p, 'big', age=1); mouth(p, 'firm')
    glasses(p, 'round', col=(36, 26, 30), thick=True)


@who('짧은 흰머리·깨끗한 얼굴·올리브 재킷에 깃 열린 셔츠, 현대 노년(동물 해방·기부)')
def singer(p, argue=False):
    p.hair = 'white'
    head(p, hw=10, top=11, chin=39, chinw=5, skin='skin', jaw=1.6)
    suit(p, 'olive', 'shirt', tie=None, open_collar=True)
    hair_cap(p, 'white', line=EY - 9, side=EY + 1, top=9, puff=1.4)
    hair_shade(p, 'white', 'straight', part=(CX - 4, 10, 3))
    face_shade(p)
    eyes(p, iris=(70, 90, 120), age=2)
    nose(p, 'long', age=2); mouth(p, 'smile')


@who('짙은 갈색 단발(앞머리)·초록 스웨터, 20세기 여성(바이올리니스트·뚱뚱한 사람 사고실험)')
def thomson(p, argue=False):
    p.hair = 'brown'
    head(p, hw=9, top=12, chin=39, chinw=5, skin='skinw', jaw=1.4)
    sweater(p, 'green', neck='crew')
    hair_cap(p, 'brown', line=EY - 7, side=EY + 7, top=9, puff=2.6, temple=3)
    for y in range(EY - 1, EY + 8): p.row(y, CX - 12, CX - 10, 'brown', sym=True)
    for y in range(EY - 9, EY - 4): p.row(y, CX - 9, CX + 4 - (y - EY + 9) * 3, 'brown')   # 옆으로 쓸어 넘긴 앞머리
    hair_shade(p, 'brown', 'straight', part=(CX + 3, 9, 3))
    face_shade(p, fem=True)
    eyes(p, iris=(70, 56, 46), fem=True, age=1)
    nose(p, 'mid'); mouth(p, 'smile', fem=True)


@who('검은 베레모·동그란 안경·귀 뒤로 흘러내린 흰 머리·올리브 재킷과 넥타이, 20세기 노인(인지 발달)')
def piaget(p, argue=False):
    p.hair = 'white'
    head(p, hw=10, top=12, chin=39, chinw=5, skin='skin', jaw=1.6)
    suit(p, 'olive', 'shirt', tie='navy')
    for y in range(EY - 4, EY + 12): p.row(y, CX - 13 + (y > EY + 8), CX - 10, 'white', sym=True)
    hair_cap(p, 'white', line=EY - 7, side=EY + 6, top=11, puff=1.6, temple=3)
    beret(p, 'coal', y0=8)
    hair_shade(p, 'white', 'wavy')
    face_shade(p)
    eyes(p, iris=(70, 90, 120), age=2)
    nose(p, 'big', age=2); mouth(p, 'smile')
    glasses(p, 'round', col=(40, 32, 36))


@who('짙은 갈색 웨이브 머리·네모 안경·황갈색 재킷과 남색 넥타이, 20세기 중년(도덕 발달 단계)')
def kohlberg(p, argue=False):
    p.hair = 'brown'
    head(p, hw=10, top=11, chin=39, chinw=5, skin='skin', jaw=1.6)
    suit(p, 'tan', 'shirt', tie='navy')
    hair_cap(p, 'brown', line=EY - 8, side=EY + 1, top=8, puff=2.0)
    hair_shade(p, 'brown', 'wavy')
    face_shade(p)
    eyes(p, iris=(60, 50, 44), age=1)
    nose(p, 'long', age=1); mouth(p, 'calm')
    glasses(p, 'rect', col=(40, 32, 36))


@who('뒤로 넘긴 잿빛 머리·넓은 이마·검은 양복과 자주 넥타이, 20세기 노년(도덕적 운)')
def williams(p, argue=False):
    p.hair = 'grey'
    head(p, hw=10, top=10, chin=39, chinw=5, skin='skin', jaw=1.6)
    suit(p, 'coal', 'shirt', tie='wine')
    hair_cap(p, 'grey', line=EY - 10, side=EY + 1, top=8, puff=1.6)
    for x in (CX - 3, CX - 2, CX + 1, CX + 2): p.put(x, EY - 10, p.skin)  # M자 이마
    hair_shade(p, 'grey', 'straight')
    face_shade(p)
    eyes(p, iris=(70, 90, 110), age=2)
    nose(p, 'long', age=2); mouth(p, 'firm')


@who('풍성한 검은 곱슬머리·깨끗한 얼굴·남색 재킷에 깃 열린 셔츠, 20세기 중년(자유지상주의)')
def nozick(p, argue=False):
    p.hair = 'black'
    head(p, hw=10, top=12, chin=39, chinw=5, skin='skin', jaw=1.7)
    suit(p, 'navy', 'shirt', tie=None, open_collar=True)
    hair_cap(p, 'black', line=EY - 8, side=EY + 2, top=7, puff=3.2, temple=3)
    for x in range(CX - 12, CX + 12, 3): p.put(x, EY - 7, 'black')
    hair_shade(p, 'black', 'curly')
    face_shade(p)
    eyes(p, iris=(56, 46, 40), age=1, bthick=2)
    nose(p, 'long'); mouth(p, 'smile')


@who('아주 짧게 민 머리·짧은 수염 자국·회청색 크루넥, 현대 젊은 심리학자(뇌와 도덕 판단)')
def greene(p, argue=False):
    p.hair = 'brown'
    head(p, hw=10, top=11, chin=39, chinw=5, skin='skin', jaw=1.6)
    sweater(p, 'slate', neck='crew')
    hair_cap(p, 'buzz', line=EY - 9, side=EY + 1, top=10, puff=0.6)
    hair_shade(p, 'buzz', 'smooth', rim=True)
    face_shade(p)
    eyes(p, iris=(70, 86, 110), bcol=R['brown'][1], bthick=2)
    nose(p, 'mid'); mouth(p, 'smile')


@who('짧게 다듬은 검은 머리·콧수염·검은 양복·흰 셔츠·검은 넥타이, 20세기 미국 민권 운동가')
def king(p, argue=False):
    p.hair = 'black'
    head(p, hw=10, top=11, chin=39, chinw=5, skin='skind', jaw=1.6)
    suit(p, 'coal', 'shirt', tie='coal')
    hair_cap(p, 'black', line=EY - 9, side=EY + 1, top=10, puff=1.0)
    mustache(p, 'black', kind='thin')
    hair_shade(p, 'black', 'smooth', rim=True)
    face_shade(p)
    eyes(p, iris=(40, 30, 30), age=1, bthick=2)
    nose(p, 'big', age=1); mouth(p, 'calm', dy=1)
    p.o(23, EY + 11, R['skind'][3]); p.o(24, EY + 11, R['skind'][3])


@who('숱 적은 흰머리·넓은 이마·갈색 양복과 넥타이, 20세기 노인(책임의 원칙)')
def jonas(p, argue=False):
    p.hair = 'grey'
    head(p, hw=10, top=10, chin=39, chinw=5, skin='skin', jaw=1.5)
    suit(p, 'brown', 'shirt', tie='slate')
    bald_top(p, 'grey', ring=EY - 7, thin=True)
    for x in range(CX - 6, CX + 6, 2): p.put(x, 10, 'grey')                  # 정수리 위 성긴 머리
    for x in range(CX - 8, CX + 8, 3): p.put(x, 11, 'grey')
    hair_shade(p, 'grey', 'straight', rim=False)
    face_shade(p)
    for x in range(20, 28): p.o(x, 15, R['skin'][1]) if x % 3 else None
    eyes(p, iris=(60, 70, 90), age=2, bthick=2)
    nose(p, 'big', age=2); mouth(p, 'smile')


@who('옆 가르마 잿빛 머리·흰 콧수염·검은 양복과 높은 흰 깃, 20세기 초 노년(조건부 의무)')
def ross(p, argue=False):
    p.hair = 'grey'
    head(p, hw=10, top=11, chin=39, chinw=5, skin='skin', jaw=1.7)
    suit(p, 'coal', 'shirt', tie='coal')
    hair_cap(p, 'grey', line=EY - 9, side=EY + 1, top=9, puff=1.4)
    mustache(p, 'white', wide=True)
    hair_shade(p, 'grey', 'straight', part=(CX - 5, 10, 4))
    hair_shade(p, 'white', 'smooth', rim=False)
    face_shade(p)
    eyes(p, iris=(70, 86, 110), age=2)
    nose(p, 'long', age=2); mouth_line(p)


@who('짧은 흰머리·환한 웃음·장밋빛 스웨터, 현대 노년 여성 작가(오멜라스를 떠나는 사람들)')
def leguin(p, argue=False):
    p.hair = 'white'
    head(p, hw=9, top=12, chin=39, chinw=5, skin='skinw', jaw=1.4)
    sweater(p, 'rose', neck='crew')
    hair_cap(p, 'white', line=EY - 8, side=EY + 3, top=9, puff=2.0, temple=3)
    for y in range(EY - 9, EY - 6): p.row(y, CX - 8, CX + 2 - (y - EY + 9) * 2, 'white')
    hair_shade(p, 'white', 'wavy')
    face_shade(p, fem=True)
    eyes(p, iris=(70, 70, 90), fem=True, age=2)
    nose(p, 'mid', age=2); mouth(p, 'smile', fem=True)


@who('잿빛 머리·짧게 다듬은 흰 수염·남색 스웨터 위 셔츠 깃, 현대 노년(박쥐가 된다는 것)')
def nagel(p, argue=False):
    p.hair = 'grey'
    head(p, hw=10, top=11, chin=39, chinw=5, skin='skin', jaw=1.6)
    sweater(p, 'navy', neck='collar', inner='shirt')
    hair_cap(p, 'grey', line=EY - 9, side=EY + 3, top=9, puff=1.8)
    beard(p, 'white', 'short', cheek=5, length=1)
    hair_shade(p, 'grey', 'wavy')
    hair_shade(p, 'white', 'straight', rim=False)
    face_shade(p)
    eyes(p, iris=(70, 86, 110), age=2, bthick=2)
    nose(p, 'long', age=1); mouth_line(p)


@who('아직 그리지 않은 사람 자리(얼굴 없는 실루엣)')
def generic(p, argue=False):
    p.hair = 'slate'
    head(p, hw=9, top=12, chin=39, chinw=5, skin='slate', jaw=1.4, ears=False)
    shoulders(p, 'slate')
    for (x, y) in ((18, 15), (19, 14), (20, 14), (18, 16)): p.tone(x, y, 3)


def draw(pid, argue=False):
    p = Pic(); P[pid](p, argue=argue)
    im = p.render()
    a = np.array(im); al = a[:, :, 3] > 0
    top = int(np.nonzero(al.any(1))[0][0])
    return im, {'eye': p.eye, 'top': top}


def main():
    ids = [a for a in sys.argv[1:] if not a.startswith('-')] or list(P)
    fd = os.path.join(IMG, 'phil_face'); ad = os.path.join(IMG, 'phil_argue')
    os.makedirs(fd, exist_ok=True); os.makedirs(ad, exist_ok=True)
    meta = {}
    mp = os.path.join(G, 'tools', 'portrait_meta.json')
    if os.path.exists(mp): meta = json.load(open(mp))
    tiles = []
    for pid in ids:
        im, m = draw(pid); im.save(os.path.join(fd, pid + '.png')); meta[pid] = m
        tiles.append((pid, im))
        if pid in ARGUE:
            ia, _ = draw(pid, argue=True); ia.save(os.path.join(ad, pid + '.png')); tiles.append(('arg:' + pid, ia))
    json.dump(meta, open(mp, 'w'), indent=0)
    sheet(tiles, os.path.join(G, 'shots_review', 'portrait_v1', 'after_x4.png'))
    print('그림', len(ids), '명:', ' '.join(ids))


ARGUE = ('bentham', 'kant', 'mill')


def sheet(tiles, out, S=4, per=8):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    cw, ch = W * S + 8, H * S + 18
    rows = (len(tiles) + per - 1) // per
    sh = Image.new('RGBA', (cw * min(per, len(tiles)), ch * rows), (40, 46, 72, 255)); d = ImageDraw.Draw(sh)
    for i, (n, im) in enumerate(tiles):
        x, y = (i % per) * cw + 4, (i // per) * ch
        sh.alpha_composite(im.resize((W * S, H * S), Image.NEAREST), (x, y + 16)); d.text((x, y + 3), n, fill=(255, 230, 180))
    sh.save(out)


if __name__ == '__main__':
    main()
