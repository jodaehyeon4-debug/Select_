#!/usr/bin/env python3
"""draw_stage_room — 2·3장 '실내 무대' 시안(재설계 v1). Claude 손 도트.

- 철로 위 들판 대신, 연출 장면(ch2_open 송정 신호소 · ch3_open 저울리역)에서 걸어 들어간 '실내'에서 고른다.
- 입체감: 한 점 원근 방(뒷벽 + 양옆 벽 + 바닥 타일이 깊이로 줄어듦) · 앞뒤 겹침(탁자 뒤 노진수) · 그림자 · 4×4 베이어 디더 광원.
- 재사용: Room(원근 방 기하) · light()/shade() 광원 패스 · sprite()(연출 인물 시트) · balance()(놋쇠 양팔저울) · console()(차단기 버튼판).
  본구현 때 이 함수들로 배경 층(방 껍데기 + 고정 소품)과 움직이는 소품(저울·버튼·차단기·구름)을 따로 뽑아 아틀라스에 넣으면 된다.
- 논리 화면 가로 336×189 / 세로(장면 칸) 188×180. 축척: 어린이 29 · 어른 36 · 노인 34 · 문 54 · 탁자(책상) 24.

실행: python3 draw_stage_room.py  →  shots_review/redesign_v1/*.png (정수 4배)
본편 소스(flow.js·side*.js·kit.js)와 director/ 는 건드리지 않음.
"""
import os, sys, json, math, random
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image, ImageDraw, ImageFont
from dirpx import Canvas
from draw_dir_bg import bay, disc, ring

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SPR = os.path.join(ROOT, 'assets_src', 'dir')
OUTDIR = os.path.join(ROOT, 'shots_review', 'redesign_v1')
FONT = '/home/claude/pixtools/galmuri/dist/Galmuri11.ttf'
S = 4   # 정수 확대

O = '#1E1A2E'   # 외곽선(먹남색) — 연출 팔레트 'O'

# ───────── 저울리역 대합실(깊은 밤 달빛 청록 + 난로 등불) ─────────
JR = {
    'w0': '#1E3236', 'w1': '#2A4246', 'w2': '#3A5658', 'w3': '#4E6E6C', 'w4': '#6E8A80',   # 돌·회벽(달빛 청록)
    'd0': '#2F2226', 'd1': '#4A3430', 'd2': '#6E4A3A', 'd3': '#8A6048', 'd4': '#A87A50',   # 나무
    'f0': '#22383C', 'f1': '#2C4448', 'fg': '#18282C',                                   # 바닥 타일 + 줄눈
    'b0': '#5C4428', 'b1': '#9A7A3A', 'b2': '#E8B85A', 'b3': '#FBE3A6',                   # 놋쇠
    'l1': '#D9944E', 'l2': '#F7C77E', 'l3': '#FBE3A6', 'l4': '#FFF6E5',                   # 등불
    's0': '#0A1E24', 's1': '#103038', 's2': '#18444C', 's3': '#245A60', 's4': '#3A7470',   # 밤하늘
    'moon': '#E6F2E8', 'moon2': '#B8D8CC', 'cl0': '#3E4C5E', 'cl1': '#5E6E80',
    'ch': '#C9D8D0', 'bd': '#2E4A3E', 'bd0': '#22382E',                                   # 칠판
    'cl': '#C9C2B0', 'cl2': '#E9E4DC', 'clS': '#A8A090',                                  # 흰 천(환등 막)
    'sp0': '#5C4038', 'sp1': '#9A6A3E', 'sp2': '#D9B070', 'sp3': '#F7E3B0',               # 환등 그림(세피아)
    'red': '#B84A4A',
}
# 난로·등불이 비추면(한 단계 밝고 따뜻하게) — 사슬로 두 번 쓰면 두 단계
WARM = {JR['w0']: '#34393A', JR['w1']: '#46483F', '#46483F': '#625A48', JR['w2']: '#5A5A4C', '#5A5A4C': '#7A6E56', JR['w3']: '#6E7060',
        JR['f0']: '#3A3E38', '#3A3E38': '#545040', JR['f1']: '#46473E', '#46473E': '#625846', JR['fg']: '#2A2E2A',
        JR['d0']: JR['d1'], JR['d1']: JR['d2'], JR['d2']: JR['d3'], JR['d3']: JR['d4'], '#34393A': '#46483F'}
MOONLIT = {JR['f0']: '#2C4C4E', JR['f1']: '#3A5E5C', JR['fg']: '#22383C', JR['d1']: '#4E4A4A', JR['d2']: '#6E5A52', JR['w1']: '#3A5658', JR['w2']: '#4E6E6C'}
DARK = {JR['f0']: JR['fg'], JR['f1']: JR['f0'], JR['fg']: '#10201E', JR['d1']: JR['d0'], JR['d2']: JR['d1'], JR['d3']: JR['d2'], JR['d4']: JR['d3'],
        JR['w1']: JR['w0'], JR['w2']: JR['w1'], '#3A3E38': JR['f0'], '#46473E': JR['f1'], '#545040': '#3A3E38', '#625846': '#46473E', '#2A2E2A': JR['fg'],
        '#2C4C4E': JR['f0'], '#3A5E5C': JR['f1']}

# ───────── 송정 신호소 안(초저녁 별빛 남색 + 전등) ─────────
SJ = {
    'w0': '#1A1E34', 'w1': '#22263C', 'w2': '#2E3350', 'w3': '#3E4466', 'w4': '#5A6088',   # 남색 칠한 널벽
    'd0': '#2A1E22', 'd1': '#3E2C2C', 'd2': '#5C4038', 'd3': '#7E5A48', 'd4': '#A07858',   # 마루·책상
    'f0': '#3E2C2C', 'f1': '#4A3432', 'fg': '#2A1E22',
    'b0': '#5C4428', 'b1': '#9A7A3A', 'b2': '#E8B85A', 'b3': '#FBE3A6',
    'l1': '#D9944E', 'l2': '#F7C77E', 'l3': '#FBE3A6', 'l4': '#FFF6E5',
    's0': '#141A30', 's1': '#1E2540', 's2': '#2B3356', 's3': '#3E4670', 's4': '#5A5A86', 'hz': '#8A6A84', 'st': '#C3CEDF',
    'h0': '#22263C', 'gr': '#1E2236', 'gr1': '#262B42', 'rl': '#6A7090', 'rl0': '#3E4260', 'tie': '#2E2634',
    'red': '#B84A4A', 'red2': '#E06A5A', 'wh': '#E9E4DC', 'pole': '#2B2E44',
    'pn0': '#2A3040', 'pn1': '#3A4256', 'pn2': '#5A6070', 'pn3': '#7A8090', 'gn': '#7FA67A', 'gn0': '#3E5A44',
    'cr': '#E9E4DC', 'cr0': '#B9B2A6', 'tw': '#A87A50', 'tw0': '#6E4A3A',          # 종이 마을·나무 기차(작품)
}
SJ_WARM = {SJ['w0']: '#2A2A3A', '#2A2A3A': '#3E3A44', SJ['w1']: '#34333F', '#34333F': '#4A4448', SJ['w2']: '#46424E', '#46424E': '#5E5450', SJ['w3']: '#5A5260',
           SJ['f0']: '#563A30', '#563A30': '#6E4A38', SJ['f1']: '#62443A', '#62443A': '#7E5A44', SJ['fg']: '#3E2C2C',
           SJ['d1']: SJ['d2'], SJ['d2']: SJ['d3'], SJ['d3']: SJ['d4'], SJ['pn1']: SJ['pn2'], SJ['pn2']: SJ['pn3']}
SJ_DARK = {SJ['f0']: SJ['fg'], SJ['f1']: SJ['f0'], SJ['fg']: '#1E161A', SJ['d1']: SJ['d0'], SJ['d2']: SJ['d1'], SJ['d3']: SJ['d2'], SJ['d4']: SJ['d3'],
           '#563A30': SJ['f0'], '#62443A': SJ['f1'], '#6E4A38': '#563A30', '#7E5A44': '#62443A', SJ['w1']: SJ['w0'], SJ['w2']: SJ['w1']}


# ════════════════════ 공용 도구 ════════════════════
class OffCanvas(Canvas):
    """디자인 좌표 (0,0)을 넓은 캔버스 (ox, oy)에 두는 캔버스 — 방을 화면 폭·높이 바뀜에 대비해 가장자리 너머까지 그림."""

    def __init__(s, w, h, ox, oy):
        Canvas.__init__(s, w, h); s.ox, s.oy = ox, oy

    def put(s, x, y, c): Canvas.put(s, int(x) + s.ox, int(y) + s.oy, c)
    def get(s, x, y): return s.px.get((int(x) + s.ox, int(y) + s.oy))


class Room:
    """한 점 원근 방. 뒷벽 x BX0..BX1 · 바닥선 FY · 소실점 (VX, VY).
    floor(xb, d): 뒷벽 바닥선 위 xb 에서 깊이 d(1 = 뒷벽, 클수록 앞)만큼 나온 바닥점.
    lw(x, h) / rw(x, h): 왼쪽·오른쪽 벽의 화면 x 자리에서 바닥 위 h(뒷벽 칸 단위) 높이의 화면 y."""

    def __init__(s, W, H, FY, BX0, BX1, VX, VY, CY=None):
        s.W, s.H, s.FY, s.BX0, s.BX1, s.VX, s.VY = W, H, FY, BX0, BX1, VX, VY
        s.CY = CY   # 천장선(뒷벽에서의 y, 소실점보다 위). None = 천장 안 그림. 세로 화면의 키 큰 장면 칸에서만 보임

    def ceil(s, x):
        """화면 x 에서 벽-천장 모서리의 y(그 위는 천장)"""
        if s.CY is None: return -1e9
        if x < s.BX0: return s.CY + (s.BX0 - x) * (s.CY - s.VY) / (s.VX - s.BX0)
        if x > s.BX1: return s.CY + (x - s.BX1) * (s.CY - s.VY) / (s.BX1 - s.VX)
        return s.CY

    def dy(s, d): return s.VY + (s.FY - s.VY) * d
    def floor(s, xb, d): return (s.VX + (xb - s.VX) * d, s.dy(d))
    def d_at(s, y): return (y - s.VY) / (s.FY - s.VY)
    def xb_at(s, x, y): return s.VX + (x - s.VX) / s.d_at(y)   # 화면점 → 뒷벽 기준 x

    def lfloor(s, x): return s.FY + (s.BX0 - x) * (s.FY - s.VY) / (s.VX - s.BX0)
    def rfloor(s, x): return s.FY + (x - s.BX1) * (s.FY - s.VY) / (s.BX1 - s.VX)
    def lw(s, x, h): f = s.lfloor(x); return f - h * s.d_at(f)
    def rw(s, x, h): f = s.rfloor(x); return f - h * s.d_at(f)

    def region(s, x, y):
        if s.BX0 <= x <= s.BX1 and y < s.FY: return 'back'
        if x < s.BX0 and y < s.lfloor(x): return 'left'
        if x > s.BX1 and y < s.rfloor(x): return 'right'
        return 'floor'


def shell(cv, R, P, tile=16, rate=1.16, wains=22, plank=False):
    """방 껍데기: 벽(위 어둡게 디더) + 허리 판자 + 걸레받이 + 바닥(원근 타일/마루)."""
    W, H = R.W, R.H
    ox, oy = getattr(cv, 'ox', 0), getattr(cv, 'oy', 0)   # OffCanvas: 디자인 좌표 밖(넓은 화면·세로 여백)까지 방을 이어 그림
    XR, YR = range(-ox, cv.w - ox), range(-oy, cv.h - oy)
    for y in YR:
        for x in XR:
            rg = R.region(x, y)
            if rg != 'floor' and y < R.ceil(x):   # 천장: 깊이 방향 널(소실점으로 모임) + 가로 들보
                d = (y - R.VY) / (R.CY - R.VY); xb = R.VX + (x - R.VX) / d
                xw = (xb - R.BX0) / 14; k = math.log(max(d, 1e-3)) / math.log(1.32)
                beam = (k % 1) < 0.16
                c = P['d0'] if (beam or abs(xw - round(xw)) * 14 * d < 0.5) else ('#241A1E' if (int(math.floor(xw)) + int(k)) % 2 else '#2A1E22')
                if beam and (k % 1) < 0.05: c = P['d1']
                cv.put(x, y, c)
            elif rg == 'floor':
                d = R.d_at(y); xb = R.xb_at(x, y)
                k = int(math.log(max(d, 1e-3)) / math.log(rate) + 100)   # 깊이 줄(앞으로 갈수록 두꺼움)
                i = int(math.floor((xb - R.BX0) / tile))
                yk0 = R.VY + (R.FY - R.VY) * rate ** (k - 100)
                if plank:   # 마루: 깊이 방향 긴 널(세로줄은 소실점으로), 가로 이음매는 엇갈림
                    xw = (xb - R.BX0) / (tile / 2); ii = int(math.floor(xw))
                    seam = int(round(yk0)) == y and (ii + k) % 3 == 0
                    c = P['fg'] if (abs(xw - round(xw)) * (tile / 2) * d < 0.5 or seam) else (P['f1'] if (ii * 7 + k) % 5 < 2 else P['f0'])
                else:
                    edge = abs((xb - R.BX0) / tile - round((xb - R.BX0) / tile)) * tile * d < 0.55 or int(round(yk0)) == y
                    c = P['fg'] if edge else (P['f1'] if (i + k) % 2 else P['f0'])
                cv.put(x, y, c)
            else:
                # 벽 높이(바닥 위 h)
                if rg == 'back': h = R.FY - y
                elif rg == 'left': f = R.lfloor(x); h = (f - y) / R.d_at(f)
                else: f = R.rfloor(x); h = (f - y) / R.d_at(f)
                if h < 3: c = P['d0']                                  # 걸레받이
                elif h < wains: c = P['d1'] if (int(h) % 7) else P['d0']  # 허리 판자(가로 결)
                elif h < wains + 2: c = P['d2']                         # 판자 위 띠
                else:
                    t = min(1, (h - wains) / 90)
                    c = P['w1'] if t * 0.9 > bay(x, y) else P['w2']    # 위로 갈수록 어둡게(천장 그늘)
                    if t > 0.75 and (t - 0.75) * 4 > bay(x, y): c = P['w0']
                cv.put(x, y, c)
    # 모서리 선(벽-벽, 벽-바닥, 벽-천장)
    y_top = -oy if R.CY is None else int(R.CY)
    for y in range(y_top, int(R.FY) + 1): cv.put(R.BX0, y, P['w0']); cv.put(R.BX1, y, P['w0'])
    if R.CY is not None:
        for x in XR:
            yc = int(round(R.ceil(x)))
            cv.put(x, yc, P['d1']); cv.put(x, yc + 1, P['d0']); cv.put(x, yc + 2, P['w0'])
    for x in range(R.BX0, R.BX1 + 1): cv.put(x, R.FY, P['d0'])
    for x in range(-ox, R.BX0): cv.put(x, int(round(R.lfloor(x))), P['d0'])
    for x in range(R.BX1 + 1, cv.w - ox): cv.put(x, int(round(R.rfloor(x))), P['d0'])
    # 허리 판자 세로 이음(뒷벽)
    for x in range(R.BX0 + 6, R.BX1, 18): cv.vline(x, R.FY - wains, R.FY - 3, P['d0'])


def light(cv, cx, cy, r, mp, k=1.0, rx=None, ry=None, keep=None):
    """광원: 중심에서 멀수록 약해지는 세기 > 베이어 문턱이면 mp 로 한 단계 밝힘(사슬로 두 번 부르면 두 단계)."""
    rx = rx or r; ry = ry or r
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            dd = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if dd >= 1: continue
            c = cv.get(x, y)
            if c is None or c not in mp or (keep and (x, y) in keep): continue
            if k * (1 - math.sqrt(dd)) > bay(x, y): cv.put(x, y, mp[c])


def poly_light(cv, pts, mp, edge=3):
    """다각형 안을 mp 로(모서리 edge 칸은 디더로 녹임) — 창으로 드는 달빛 자국."""
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    def inside(x, y):
        n = len(pts); ins = False; j = n - 1
        for i in range(n):
            xi, yi = pts[i]; xj, yj = pts[j]
            if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi: ins = not ins
            j = i
        return ins
    for y in range(int(min(ys)), int(max(ys)) + 1):
        for x in range(int(min(xs)), int(max(xs)) + 1):
            if not inside(x, y): continue
            e = min([abs(x - a) for a in (min(xs), max(xs))] + [abs(y - b) for b in (min(ys), max(ys))])
            c = cv.get(x, y)
            if c in mp and (e >= edge or (e + 1) / (edge + 1) > bay(x, y)): cv.put(x, y, mp[c])


def shadow(cv, cx, cy, rx, ry, mp):
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            dd = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if dd < 1 and (dd < 0.55 or (1 - dd) * 2.2 > bay(x, y)):
                c = cv.get(x, y)
                if c in mp: cv.put(x, y, mp[c])


def fill_poly(cv, pts, col):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; n = len(pts)
    for y in range(int(math.floor(min(ys))), int(math.ceil(max(ys))) + 1):
        xx = []
        for i in range(n):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
            if (y1 <= y + 0.5 < y2) or (y2 <= y + 0.5 < y1): xx.append(x1 + (y + 0.5 - y1) * (x2 - x1) / (y2 - y1))
        xx.sort()
        for a, b in zip(xx[::2], xx[1::2]):
            for x in range(int(round(a)), int(round(b))): cv.put(x, y, col)


_SHEETS = {}


def sprite(cv, name, anim='idle', fx=0, fy=0, flip=False, k=0, mp=None):
    """연출 인물 시트의 한 칸을 발 자리(fx, fy)에. mp: 색 바꿈(그늘 등)."""
    if name not in _SHEETS:
        _SHEETS[name] = (Image.open(os.path.join(SPR, name + '.png')).convert('RGBA'), json.load(open(os.path.join(SPR, name + '.json'))))
    im, d = _SHEETS[name]; fw, fh = d['fw'], d['fh']; ax, ay = d['foot']
    i = d['anims'][anim]['from'] + k; px = im.load()
    for y in range(fh):
        for x in range(fw):
            r, g, b, a = px[i * fw + x, y]
            if a < 128: continue
            c = '#%02X%02X%02X' % (r, g, b)
            if mp and c in mp: c = mp[c]
            X = fx + ((fw - 1 - x) - (fw - 1 - ax) if flip else x - ax); cv.put(X, fy - ay + y, c)


def person_shadow(cv, x, y, mp, w=9):
    shadow(cv, x, y + 1, w, 2.4, mp)


# ───────── 작은 그림 패(9×9) — 접시 위 나무 패 · 버튼판 · 선로 모형판에서 같이 씀 ─────────
ICON = {
    'talk':  ['.OOOOOOO.', 'O.......O', 'O.O.O.O.O', 'O.......O', '.OOOO.OO.', '....OO...', '...O.....'],
    'door':  ['.OOOOOOO.', '.O.....O.', '.O.....O.', '.O....OO.', '.O.....O.', '.O.....O.', 'OOOOOOOOO'],
    'arrow': ['.........', '.....O...', '.....OO..', 'OOOOOOOO.', '.....OO..', '.....O...', '.........'],
    'shelf': ['OOOOOOOOO', 'O.O.O.O.O', 'OOOOOOOOO', 'O..O.O..O', 'OOOOOOOOO', 'O.......O', 'OOOOOOOOO'],
    'pill':  ['...OOO...', '...OOO...', '..O...O..', '.O..O..O.', '.O.OOO.O.', '.O..O..O.', '..OOOOO..'],
    'up':    ['....O....', '...OOO...', '..OOOOO..', '.OOOOOOO.'],
    'down':  ['.OOOOOOO.', '..OOOOO..', '...OOO...', '....O....'],
}


def icon(cv, nm, x, y, col):
    for j, r in enumerate(ICON[nm]):
        for i, ch in enumerate(r):
            if ch == 'O': cv.put(x + i, y + j, col)


# ════════════════════ 3장: 저울리역 대합실 ════════════════════
def balance(cv, P, cx, by, t=0.0, tokL='shelf', tokR='pill', tokM='talk', weight=None, ghost=None, glow=False):
    """놋쇠 양팔저울(탁자 위). 받침 (cx, by). t: -1 왼쪽 접시 내려감 … +1 오른쪽.
    weight: 놋쇠 추가 놓인 곳('L'/'M'/'R'), ghost: 미리 보기 자리(점선 추). 바늘은 내려간 쪽을 가리킴.
    크기: 폭 82(접시 끝까지) · 높이 46 — 어린이 29칸 옆에서 '탁자 위 큰 저울'로 읽히게."""
    b0, b1, b2, b3 = P['b0'], P['b1'], P['b2'], P['b3']
    py = by - 30; half = 30; tilt = 7 * t
    # 받침: 둥근 발 + 기둥
    for i in range(-9, 10):
        for j in range(-2, 3):
            if (i / 9.5) ** 2 + (j / 2.6) ** 2 < 1: cv.put(cx + i, by + j, b1 if j < 0 else b0)
    cv.hline(cx - 7, cx + 7, by - 2, b2)
    cv.rect(cx - 3, by - 5, 7, 3, b1); cv.hline(cx - 3, cx + 3, by - 5, b2)
    cv.rect(cx - 1, py, 3, by - 5 - py, b1); cv.vline(cx - 1, py, by - 6, b2); cv.vline(cx + 1, py, by - 6, b0)
    # 눈금판(반달) + 바늘
    for a in range(200, 341, 4):
        r = 10; x = cx + round(r * math.cos(math.radians(a))); y = py - 2 + round(r * math.sin(math.radians(a)))
        cv.put(x, y, b1)
    for a in range(196, 345):
        for r in range(6, 10):
            x = cx + round(r * math.cos(math.radians(a))); y = py - 2 + round(r * math.sin(math.radians(a)))
            if cv.get(x, y) != b1: cv.put(x, y, P['l4'] if r < 8 else P['cl'])
    for a, m in ((222, 'L'), (270, 'M'), (318, 'R')):   # 세 눈금
        x = cx + round(8 * math.cos(math.radians(a))); y = py - 2 + round(8 * math.sin(math.radians(a))); cv.put(x, y, O)
    na = math.radians(270 + 40 * t)
    cv.line(cx, py - 2, cx + round(7 * math.cos(na)), py - 2 + round(7 * math.sin(na)), P['red'])
    # 가로대
    lx, ly = cx - half, py + round(-tilt * -1) if False else py - round(-tilt)
    ly = py + round(-tilt) * -1  # 왼쪽 끝 y: t<0 이면 아래로
    ly = py - round(tilt); ry = py + round(tilt)
    cv.line(cx - half, ly, cx + half, ry, b1, w=1); cv.line(cx - half, ly - 1, cx + half, ry - 1, b2)
    cv.line(cx - half, ly + 1, cx + half, ry + 1, b0)
    disc(cv, cx, py, 2, b2); cv.put(cx, py, b0)
    # 수평 고리(가운데 받침 위 둥근 고리 — 가운데 선택)
    ring(cv, cx, py + 6, 3, b2 if weight != 'M' else P['l3']); cv.put(cx, py + 3, b1)
    for (ex, ey, tok, side) in ((cx - half, ly, tokL, 'L'), (cx + half, ry, tokR, 'R')):
        # 줄 세 가닥 → 접시
        pyb = ey + 17
        for dx in (-8, 0, 8):
            for yy in range(ey + 1, pyb):
                if (yy + dx) % 2 == 0 or dx == 0: cv.put(ex + round(dx * (yy - ey) / 17), yy, b1 if dx else b0)
        cv.hline(ex - 10, ex + 10, pyb, b2); cv.hline(ex - 9, ex + 9, pyb + 1, b1); cv.hline(ex - 7, ex + 7, pyb + 2, b0)
        cv.put(ex - 11, pyb, O); cv.put(ex + 11, pyb, O); cv.hline(ex - 6, ex + 6, pyb + 3, O)
        if tok is None: continue   # 아틀라스 틀(그림 패·추는 엔진이 얹음)
        # 나무 패(그림 패) — 그 쪽 갈래 그림
        cv.rect(ex - 6, pyb - 11, 11, 10, P['d3']); cv.hline(ex - 6, ex + 4, pyb - 11, P['d4']); cv.vline(ex + 4, pyb - 11, pyb - 2, P['d2'])
        cv.rect(ex - 7, pyb - 12, 13, 1, O); cv.rect(ex - 7, pyb - 1, 13, 1, O); cv.vline(ex - 7, pyb - 12, pyb - 1, O); cv.vline(ex + 5, pyb - 12, pyb - 1, O)
        icon(cv, tok, ex - 5, pyb - 9, P['d0'])
        # 놋쇠 추(등불 모양)
        if weight == side: weight_px(cv, P, ex + 8, pyb - 1, glow)
        if ghost == side: weight_px(cv, P, ex, pyb - 22, False, ghost=True)
    if weight == 'M': weight_px(cv, P, cx, py + 19, glow, hang=True)
    if ghost == 'M': weight_px(cv, P, cx, py + 19, False, ghost=True, hang=True)
    return {'py': py}


def weight_px(cv, P, x, y, glow=False, ghost=False, hang=False):
    """등불 모양 놋쇠 추 7×10 (바닥 y). ghost = 미리 보기(점선 윤곽만, 깜빡이는 자리)."""
    rows = ['..OOO..', '..O.O..', '.OOOOO.', 'O22222O', 'O2L1L2O', 'O2LLL2O', 'O2L1L2O', 'O22222O', '.OOOOO.', 'OO111OO']
    key = {'O': O, '2': P['b1'], '1': P['b2'], 'L': P['l2'] if glow else P['b0']}
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch == '.': continue
            X, Y = x - 3 + i, y - len(rows) + 1 + j
            if ghost:
                if ch == 'O': cv.put(X, Y, P['l3'])
                elif (X + Y) % 2 == 0: cv.put(X, Y, P['l2'])
            else: cv.put(X, Y, key[ch])
    if ghost:   # 내려놓을 자리 표시(아래 화살)
        icon(cv, 'down', x - 4, y + 2, P['l2'])
    if hang and not ghost: cv.vline(x, y - 12, y - 10, P['b1'])


def jr_room(W=336, H=189, phase='choose', cloud=0.3, tilt=0.0, ghost=None, weight=None, result_slide=False, tally=None, portrait=False, only=None, big=None, info=None):
    """only: None = 시안 한 장 전부 / 'back' = 아틀라스 배경 층(움직이는 것·사람·탁자 빼고 그림자만) / 'table' = 탁자 층(투명 바탕) / 'winframe' = 창틀 덮개.
    big = (BW, BH, ox, oy): 디자인 좌표 (0,0)을 넓은 캔버스 (ox, oy)에 두고 방을 가장자리까지 이어 그림. info: 움직이는 것 자리(디자인 좌표)를 채워 돌려줌"""
    P = JR; land = not portrait
    cv = OffCanvas(*big) if big else Canvas(W, H)
    info = info if info is not None else {}
    cx = W // 2
    if land: R = Room(W, H, FY=98, BX0=58, BX1=278, VX=cx, VY=40, CY=-26)
    else: R = Room(W, H, FY=100, BX0=26, BX1=162, VX=cx, VY=44, CY=-24) if W == 188 else Room(W, H, FY=100, BX0=30, BX1=W - 30, VX=cx, VY=44, CY=-24)   # 188 = 승인 시안 판
    if only == 'winframe':
        _jr_window_frame(cv, R, P, W, land); return cv, R
    if only == 'table':
        _jr_table(cv, R, P, W, land, portrait, info, layer=True); return cv, R
    shell(cv, R, P, tile=16)
    FY = R.FY

    # ── 뒷벽: 환등 막(흰 천) · 칠판(바를 정 자) · 시간표 · 벽시계 ──
    sx0, sx1, sy0, sy1 = (cx - 40, cx + 22, 52, 90) if land else (cx - 46, cx + 14, 54, 92)
    info['screen'] = [sx0, sy0, sx1, sy1]
    cv.rect(sx0 - 3, sy0 - 3, sx1 - sx0 + 7, 3, P['d1']); cv.hline(sx0 - 3, sx1 + 3, sy0 - 3, P['d3'])   # 말이 막대
    cv.put(sx0 - 4, sy0 - 2, P['b2']); cv.put(sx1 + 4, sy0 - 2, P['b2'])
    for y in range(sy0, sy1):
        for x in range(sx0, sx1 + 1):
            cv.put(x, y, P['cl'] if (x + y) % 9 or not result_slide else P['cl'])
    cv.vline(sx0, sy0, sy1 - 1, P['clS']); cv.vline(sx1, sy0, sy1 - 1, P['clS'])
    cv.rect(sx0, sy1, sx1 - sx0 + 1, 2, P['d1']); cv.put((sx0 + sx1) // 2, sy1 + 2, P['b1']); cv.put((sx0 + sx1) // 2, sy1 + 3, P['b1'])  # 아래 추 막대 + 당김줄
    if not result_slide:   # 빈 막: 아래쪽 그늘
        for y in range(sy0, sy1):
            for x in range(sx0 + 1, sx1):
                if (y - sy0) / (sy1 - sy0) * 0.6 > bay(x, y): cv.put(x, y, P['clS'])
    else:
        slide_pharmacy(cv, P, sx0 + 2, sy0 + 2, sx1 - sx0 - 3, sy1 - sy0 - 3)
    # 칠판(◀ ● ▶ 세 칸 · 바를 정 자)
    bx0 = sx1 + (12 if land else 8); bw = 34 if land else 26; by0, bh = 62, 22
    cv.rect(bx0 - 1, by0 - 1, bw + 2, bh + 2, P['d2']); cv.rect(bx0, by0, bw, bh, P['bd'])
    cv.hline(bx0 - 1, bx0 + bw, by0 - 1, P['d3']); cv.rect(bx0 + 2, by0 + bh + 1, bw - 4, 1, P['d1'])
    cw = bw // 3
    info['board'] = [bx0, by0, bw, bh, cw]
    for i in range(1, 3): cv.vline(bx0 + i * cw, by0 + 2, by0 + bh - 2, P['bd0'])
    for i, nm in enumerate(('L', 'M', 'R')):
        x0 = bx0 + i * cw + cw // 2 - 2
        if nm == 'L': [cv.vline(x0 + 2 - j, by0 + 2 + j, by0 + 6 - j, P['ch']) for j in range(3)] if False else None
        if nm == 'L':
            for j in range(3): cv.vline(x0 + j, by0 + 4 - j, by0 + 4 + j, P['ch'])
        elif nm == 'M': disc(cv, x0 + 1, by0 + 4, 1, P['ch'])
        else:
            for j in range(3): cv.vline(x0 + 2 - j, by0 + 4 - j, by0 + 4 + j, P['ch'])
        n = 0 if only else (tally or {}).get(nm, 0)
        for s in range(n):   # 바를 정 자 획(간단히 세로 획)
            cv.vline(bx0 + i * cw + 2 + s * 2, by0 + 10, by0 + 18, P['ch'])
    cv.rect(bx0 + bw - 6, by0 + bh, 4, 1, P['ch'])  # 분필
    if land:
        # 시간표 판(행선지 줄) + 벽시계
        tx0 = R.BX0 + 10; cv.rect(tx0, 50, 34, 30, P['d1']); cv.rect(tx0 + 1, 51, 32, 28, '#18282C')
        for j in range(5):
            cv.hline(tx0 + 3, tx0 + 3 + (18 if j % 2 else 22), 55 + j * 5, P['ch'] if j else P['l2'])
            cv.hline(tx0 + 26, tx0 + 30, 55 + j * 5, P['l2'] if j else P['ch'])
        disc(cv, tx0 + 17, 40, 6, P['ch']); ring(cv, tx0 + 17, 40, 6, P['b1']); cv.vline(tx0 + 17, 36, 40, O); cv.hline(tx0 + 17, tx0 + 20, 40, O)
        cv.vline(tx0 + 17, 30, 33, P['b1'])
    # 뒷벽 긴 의자(벽에 붙은 나무 벤치) — 뒷벽 오른쪽
    bx = bx0 - 6 if land else bx0 - 4
    bend = R.BX1 - 6
    cv.rect(bx, FY - 12, bend - bx, 2, P['d3']); cv.rect(bx, FY - 10, bend - bx, 2, P['d2'])   # 앉는 판
    cv.rect(bx, FY - 21, bend - bx, 2, P['d2']); cv.hline(bx, bend - 1, FY - 21, P['d3'])         # 등받이
    for lx in (bx + 2, bend - 4): cv.rect(lx, FY - 21, 2, 21, P['d1'])

    # ── 창(달·구름 = 시간 표시). 가로 = 오른쪽 벽 큰 창(넓은 화면에서도 화면 오른쪽 끝까지 이어짐 → 달은 엔진이 화면 오른쪽 위 50칸 안에 그림)
    #    세로 = 오른쪽 벽이 26칸뿐이라 뒷벽 오른쪽 위 높은 창으로(달이 창살·톱니에 안 가리게) ──
    wx0, wx1, top, bot = _jr_win_geo(cv, R, W, land)
    for x in range(wx0, wx1 + 1):
        y0, y1 = int(round(top(x))), int(round(bot(x)))
        for y in range(y0, y1 + 1):
            t = (y - 0) / 60 if land else (y - y0) / 44 + 0.1; c = P['s0'] if t < 0.25 else P['s1'] if t < 0.5 else P['s2'] if t < 0.8 else P['s3']
            if 0 < (t * 4) % 1 < 0.35 and (t * 4) % 1 > bay(x, y) * 0.35: c = {P['s0']: P['s1'], P['s1']: P['s2'], P['s2']: P['s3'], P['s3']: P['s4']}[c]
            cv.put(x, y, c)
    # 달 + 구름(덮인 정도 = 남은 시간). 오른쪽 위 50칸 안
    mx, my = (wx0 + 15, 22) if land else (wx0 + 14, int(top(wx0)) + 14)
    info['panes'] = [wx0 + 15 + 30 * i for i in range(3)] if land else [mx]   # 창 칸 가운데 x(달은 화면 오른쪽 끝에서 가장 가까운 칸에)
    info['moon'] = [mx, my]; info['window'] = [[x, int(round(top(x))) + 1, int(round(bot(x))) - 1] for x in range(wx0 + 1, wx1)]
    if not only: _jr_moon(cv, P, mx, my, cloud, wx0, wx1, top, bot)
    if not only: _jr_window_frame(cv, R, P, W, land)
    if only == 'back': _jr_window_frame(cv, R, P, W, land)   # 배경 층에도 창틀(덮개 층이 그 위에 다시 덮음)

    # ── 왼쪽 벽: 매표창(불 켜짐) + 무쇠 난로(모서리 바닥) ──
    if land:
        mx0, mx1 = 12, 40
        for x in range(mx0, mx1 + 1):
            y0, y1 = R.lw(x, 66), R.lw(x, 30)
            for y in range(int(y0), int(y1) + 1): cv.put(x, y, P['l2'] if (y - y0) > 3 else P['l1'])
            cv.put(x, int(y0) - 1, P['d2']); cv.put(x, int(y0) - 2, P['d3']); cv.put(x, int(y1) + 1, P['d3']); cv.put(x, int(y1) + 2, P['d2'])
            if x % 9 == 3: cv.vline(x, int(y0), int(y1) - 6, P['b1'])       # 창살
            if (y1 - y0) > 0: [cv.put(x, yy, P['l1']) for yy in range(int(y0) + int((y1 - y0) * 0.55), int(y1) - 2) if 0.5 > bay(x, yy)]
            cv.put(x, int(y1) - 2, P['d3'])                                   # 표 받는 턱
        for x in (mx0, mx1): cv.vline(x, int(R.lw(x, 66)), int(R.lw(x, 30)), P['d2'])
        for x in range(mx0 - 3, mx1 + 4):   # 표 받는 선반(벽에서 튀어나온 턱) + 그 아래 그늘 — '창구'로 읽히게
            y1 = int(R.lw(x, 30)); cv.put(x, y1 + 1, P['d4']); cv.put(x, y1 + 2, P['d4']); cv.put(x, y1 + 3, P['d3']); cv.put(x, y1 + 4, P['d1']); cv.put(x, y1 + 5, P['d0'])
        hx = (mx0 + mx1) // 2; hy = int((R.lw(hx, 66) + R.lw(hx, 30)) / 2) - 2   # 말 구멍(둥근 창구멍) + 창구 안 어두운 사람 자리
        ring(cv, hx, hy, 4, P['b1']); disc(cv, hx, hy, 3, P['d2']); disc(cv, hx, hy, 2, P['d1']); cv.put(hx - 1, hy - 1, P['d3'])
        for x in range(mx0 + 2, mx1 - 1):
            y1 = int(R.lw(x, 30))
            if (x - mx0) % 6 < 4: cv.put(x, y1 - 4, P['d2']); cv.put(x, y1 - 5, P['d2'])   # 표 꽂이 줄
        # 매표 패(작은 판)
        for x in range(mx0 + 6, mx1 - 6):
            for y in range(int(R.lw(x, 76)), int(R.lw(x, 70))): cv.put(x, y, P['d1'])
        for x in range(mx0 + 9, mx1 - 9, 2): cv.put(x, int(R.lw(x, 73)), P['l2'])
    # 난로(왼쪽 앞쪽 바닥) — 연통은 벽으로
    stx, sty = (34, 132) if land else (14, 136)
    info['stove'] = [stx, sty]
    shadow(cv, stx + 2, sty + 1, 12, 3, DARK)
    cv.rect(stx - 7, sty - 18, 15, 18, '#26262E'); cv.rect(stx - 8, sty - 20, 17, 3, '#34343E'); cv.hline(stx - 8, stx + 8, sty - 21, '#4A4A56')
    cv.rect(stx - 4, sty - 13, 9, 6, P['l1']); cv.rect(stx - 3, sty - 12, 7, 4, P['l2']); cv.hline(stx - 2, stx + 2, sty - 10, P['l4'])
    for i in range(-3, 4, 2): cv.vline(stx + i, sty - 13, sty - 8, '#26262E')
    cv.rect(stx - 6, sty, 2, 2, '#26262E'); cv.rect(stx + 5, sty, 2, 2, '#26262E')
    cv.rect(stx - 1, sty - 44, 3, 23, '#34343E'); cv.vline(stx - 1, sty - 44, sty - 21, '#4A4A56')
    cv.rect(stx - 12, sty - 47, 14, 3, '#34343E'); cv.hline(stx - 12, stx + 1, sty - 47, '#4A4A56'); cv.rect(stx - 14, sty - 49, 3, 7, '#26262E')  # 연통은 왼쪽 벽 속으로
    # 주전자
    cv.rect(stx - 4, sty - 25, 7, 4, '#5E6E80'); cv.hline(stx - 3, stx + 1, sty - 26, '#8A9AAA'); cv.put(stx + 3, sty - 24, '#5E6E80'); cv.put(stx + 4, sty - 25, '#5E6E80')
    # 왼쪽 벽 긴 의자(원근: 벽을 따라 뒤로 줄어듦)
    if land:
        for x in range(2, R.BX0 - 2):
            if stx - 10 < x < stx + 11: continue
            yS = R.lw(x, 12); yB = R.lw(x, 22); yF = R.lfloor(x)
            cv.vline(x, int(yB), int(yB) + 1, P['d2']); cv.put(x, int(yS), P['d3']); cv.put(x, int(yS) + 1, P['d2'])
            if x % 14 == 3: cv.vline(x, int(yS), int(yF) - 1, P['d1'])

    # ── 광원: 난로 + 매표창 + 창 달빛 자국 ──
    keep = None
    light(cv, stx, sty - 10, 70, WARM, 1.0, rx=78, ry=46)
    light(cv, stx, sty - 10, 34, WARM, 0.9, rx=40, ry=24)
    if land: light(cv, 26, R.lw(26, 48), 26, WARM, 0.7)
    # 창 → 바닥 달빛(창 아래 사다리꼴이 바닥으로 늘어짐)
    XW = (cv.w - cv.ox) if big else W
    if land: poly_light(cv, [(R.BX1 - 2, R.FY + 6), (XW + 8, R.rfloor(XW + 8) + 2), (XW + 8, 210), (W - 40, 176), (R.BX1 - 52, 150)], MOONLIT, edge=6)
    else: poly_light(cv, [(R.BX1 - 58, R.FY + 8), (R.BX1 - 4, R.FY + 8), (R.BX1 + 6, R.FY + 40), (R.BX1 - 50, R.FY + 46)], MOONLIT, edge=6)   # 뒷벽 높은 창 → 바닥에 늘어진 달빛

    # ── 사람·탁자 자리 ──
    g = _jr_geo(R, W, land, portrait); info.update({k: v for k, v in g.items() if k not in ('ff',)})
    tcx, tf, tb, half_f, leg = g['tcx'], g['tf'], g['tb'], g['half_f'], g['leg']
    no_x, no_y = g['no']; ocj_x, ocj_y = g['ocj']; me_x, me_y = g['me']
    if not only: sprite(cv, 'no', 'idle' if phase != 'result' else 'stand', no_x, no_y, flip=True)   # 노진수(먼저 → 탁자에 가림)
    shadow(cv, tcx, tf + leg - 6, half_f + 4, 9, DARK)
    if not only: _jr_table(cv, R, P, W, land, portrait, info)
    if not only:
        shadow(cv, tcx + 3, tb + 10, 34, 3, {P['d3']: P['d2'], P['d2']: P['d1'], P['d4']: P['d3']})
        balance(cv, P, tcx, tb + 9, t=tilt, ghost=ghost, weight=weight, glow=(phase == 'result'))
    # 오춘자(왼쪽 앞) · 지우(오른쪽 앞, 왼쪽을 봄)
    person_shadow(cv, ocj_x, ocj_y, DARK); person_shadow(cv, me_x, me_y, DARK)
    if not only:
        if phase == 'choose': sprite(cv, 'ocj', 'hold_weight', ocj_x, ocj_y)
        elif phase == 'preview': sprite(cv, 'ocj', 'offer', ocj_x, ocj_y, k=1)
        else: sprite(cv, 'ocj', 'point', ocj_x, ocj_y)
        sprite(cv, 'hero', 'idle' if phase == 'choose' else ('reach' if phase == 'preview' else 'look_up'), me_x, me_y, flip=True)
        light(cv, g['lamp'][0], g['lamp'][1] - 4, 22, WARM, 0.8, rx=26, ry=14)   # 등잔 빛(사람 옷에도 살짝)
    # 환등기: 왼쪽 벽 선반 위(배경 층에는 꺼진 몸체만, 빛줄기·렌즈 불은 엔진이 그림)
    px0, py0 = (R.BX0 - 10, 74) if land else (R.BX0 - 8, 74)
    info['proj'] = [px0 + 10, py0 + 2]
    if only or result_slide: cv.rect(px0 - 6, py0 + 6, 18, 2, P['d2']); cv.put(px0 - 4, py0 + 8, P['d1']); cv.put(px0 + 9, py0 + 8, P['d1'])
    if only or result_slide: cv.rect(px0 - 4, py0 - 2, 10, 8, '#34343E'); cv.rect(px0 + 6, py0, 4, 4, P['b1']); cv.rect(px0 - 2, py0 - 5, 3, 3, '#34343E')
    if result_slide and not only:
        cv.put(px0 + 10, py0 + 1, P['l4']); cv.put(px0 + 10, py0 + 2, P['l4']); cv.put(px0, py0 + 1, P['l2'])
        ox, oy = px0 + 10, py0 + 2
        for x in range(ox + 1, sx0):
            k = (x - ox) / (sx0 - ox)
            ya, yb = oy + (sy0 - oy) * k, oy + (sy1 - oy) * k
            for y in range(int(ya), int(yb) + 1):
                c = cv.get(x, y)
                e = min(y - ya, yb - y) / max(1, (yb - ya) / 2)
                if c in WARM and (0.55 + 0.5 * e) * (1 - 0.3 * k) > bay(x, y): cv.put(x, y, WARM[WARM[c]] if WARM[c] in WARM and e > 0.5 else WARM[c])
                elif (x + 2 * y) % 6 == 0 and k < 0.5 and e > 0.3: cv.put(x, y, P['l3'])
    return cv, R


def _jr_geo(R, W, land, portrait):
    cx = W // 2
    tcx = cx; tf = 150 if land else 152; tb = 130 if land else 132   # 탁자 윗면 앞·뒤 가장자리 y
    half_f = 48 if land else 44
    no = (tcx + 45, 143)            # 노진수: 탁자 뒤 오른쪽 모서리(허리 아래가 탁자에 가려짐)
    ocj = (tcx - half_f - 16, 162)
    me = (tcx + half_f + 36, 166)
    if portrait and W == 188: ocj = (20, 162); me = (W - 16, 166); no = (tcx + 46, 143)
    elif portrait: ocj = (tcx - half_f - 14, 164); me = (tcx + half_f + 22, 168); no = (tcx + 46, 143)
    return {'tcx': tcx, 'tf': tf, 'tb': tb, 'half_f': half_f, 'leg': 22, 'no': no, 'ocj': ocj, 'me': me,
            'bal': (tcx, tb + 9), 'lamp': (tcx - half_f + 12, tf - 6)}


def _jr_table(cv, R, P, W, land, portrait, info, layer=False):
    """탁자(원근 사다리꼴 윗면 + 다리) + 등잔 + 수첩. layer=True 면 투명 바탕 층 — 저울 그림자·등잔 빛도 탁자에만."""
    g = _jr_geo(R, W, land, portrait); info.update({k: v for k, v in g.items()})
    tcx, tf, tb, half_f, leg = g['tcx'], g['tf'], g['tb'], g['half_f'], g['leg']
    ff = lambda xs, y: R.VX + (xs - R.VX) * R.d_at(y) / R.d_at(tf)
    fl, fr = tcx - half_f, tcx + half_f
    bl, br = ff(fl, tb), ff(fr, tb)
    for (lx, ly) in ((bl + 3, tb), (br - 4, tb)):
        cv.rect(int(lx), ly + 2, 2, leg - 2, P['d1']); cv.hline(int(lx), int(lx) + 1, ly + leg, O)
    fill_poly(cv, [(bl, tb), (br, tb), (fr, tf), (fl, tf)], P['d3'])
    for xs in range(fl + 8, fr, 12):
        cv.line(xs, tf - 1, R.VX + (xs - R.VX) * R.d_at(tb) / R.d_at(tf), tb + 1, P['d2'])
    cv.line(bl, tb, br, tb, P['d4']); cv.line(bl, tb, fl, tf, P['d2']); cv.line(br, tb, fr, tf, P['d2'])
    cv.rect(fl, tf, fr - fl + 1, 4, P['d2']); cv.hline(fl, fr, tf, P['d4']); cv.hline(fl, fr, tf + 4, O)
    for lx in (fl + 2, fr - 4):
        cv.rect(lx, tf + 4, 3, leg - 2, P['d2']); cv.vline(lx, tf + 4, tf + leg + 1, P['d3']); cv.hline(lx, lx + 2, tf + leg + 2, O)
    lpx, lpy = g['lamp']
    cv.rect(lpx - 2, lpy - 1, 5, 2, P['b1']); cv.rect(lpx - 1, lpy - 6, 3, 5, P['l3']); cv.put(lpx, lpy - 4, P['l4']); cv.hline(lpx - 2, lpx + 2, lpy - 7, P['b1'])
    cv.rect(fr - 18, tf - 7, 9, 5, P['l2']); cv.hline(fr - 18, fr - 10, tf - 7, P['l3']); cv.vline(fr - 14, tf - 7, tf - 3, P['l1'])
    if layer:
        shadow(cv, tcx + 3, tb + 10, 34, 3, {P['d3']: P['d2'], P['d2']: P['d1'], P['d4']: P['d3']})
        light(cv, lpx, lpy - 4, 22, WARM, 0.8, rx=26, ry=14)


def _jr_moon(cv, P, mx, my, cloud, wx0, wx1, top, bot):
    disc(cv, mx, my, 8, P['moon2']); disc(cv, mx, my, 7, P['moon']); cv.put(mx - 3, my - 2, P['moon2']); cv.put(mx + 2, my + 3, P['moon2'])
    cover = int(cloud * 22); x0c = mx + 12 - cover
    for (dx, dy, rr) in ((0, 0, 6), (6, -3, 5), (11, 0, 6), (17, -2, 5)):
        for y in range(-rr, rr + 1):
            for x in range(-rr, rr + 1):
                if x * x + y * y * 1.6 <= rr * rr:
                    X, Y = x0c + dx + x, my + dy + y + 1
                    if wx0 < X < wx1 and top(X) < Y < bot(X): cv.put(X, Y, P['cl1'] if y < -rr / 3 else P['cl0'])


def _jr_win_geo(cv, R, W, land):
    """창 자리: 가로 = 오른쪽 벽(넓은 캔버스 끝까지), 세로 = 뒷벽 오른쪽 위. (wx0, wx1, top(x), bot(x))"""
    if land:
        wx1 = (cv.w - cv.ox - 4) if hasattr(cv, 'ox') else W - 6
        return R.BX1 + 8, wx1, (lambda x: R.rw(x, 92)), (lambda x: R.rw(x, 34))
    wx1 = R.BX1 - 6; wx0 = wx1 - 56
    return wx0, wx1, (lambda x: 14), (lambda x: 50)


def _jr_window_frame(cv, R, P, W, land):
    wx0, wx1, top, bot = _jr_win_geo(cv, R, W, land)
    # 바깥 가까운 것(달·구름보다 앞): 먼 지붕·나무 줄 + 시계탑 실루엣(연출 장면 저울리역의 그 탑) — 창틀 덮개 층에 두어 구름이 그 뒤로 지나감
    for x in range(wx0 + 1, wx1):
        hh = 4 + int(2 * math.sin(x / 5.0) + 1.5 * math.sin(x / 2.3))
        for y in range(max(int(top(x)) + 1, int(bot(x)) - hh), int(bot(x))): cv.put(x, y, '#0E1C20')
    tx = wx0 + 40 if land else wx1 - 12
    th = 30 if land else 20
    for x in range(tx - 5, tx + 6):
        for y in range(max(int(top(x)) + 1, int(bot(x)) - th), int(bot(x)) + 1): cv.put(x, y, P['w0'] if x > tx - 5 else '#2A4246')
    cv.rect(tx - 7, int(bot(tx)) - th - 3, 15, 3, '#0E1C20')
    for i in range(4): cv.hline(tx - 5 + i, tx + 5 - i, int(bot(tx)) - th - 4 - i, '#0E1C20')   # 뾰족지붕
    disc(cv, tx, int(bot(tx)) - th + 8, 3, P['ch']); cv.put(tx, int(bot(tx)) - th + 7, O); cv.put(tx + 1, int(bot(tx)) - th + 8, O)
    for x in range(wx0, wx1 + 1):
        cv.put(x, int(round(top(x))), P['d1']); cv.put(x, int(round(top(x))) - 1, P['d2']); cv.put(x, int(round(bot(x))), P['d2']); cv.put(x, int(round(bot(x))) + 1, P['d3']); cv.put(x, int(round(bot(x))) + 2, P['d1'])
        cv.put(x, int(round(top(x) + (bot(x) - top(x)) * (0.62 if land else 0.5))), P['d1'])
    bars = list(range(wx0, wx1 + 1, 30))
    if land and (wx1 - bars[-1]) > 6: bars.append(wx1)
    if not land: bars = [wx0, (wx0 + wx1) // 2, wx1]
    for x in bars:
        cv.vline(x, int(top(x)), int(bot(x)), P['d1'])
        if not land or x == wx0: cv.vline(x - 1 if x == wx0 else x + 1, int(top(x)), int(bot(x)), P['d2'])


def slide_pharmacy(cv, P, x0, y0, w, h):
    """환등 그림 — c3-2 ◀(가져오지 않는다): 닫힌 약국 앞에서 빈손으로 돌아서는 사람. 세피아 4색, 동그란 비네트."""
    sp0, sp1, sp2, sp3 = P['sp0'], P['sp1'], P['sp2'], P['sp3']
    cx, cy = x0 + w / 2, y0 + h / 2
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            dd = ((x - cx) / (w / 2)) ** 2 + ((y - cy) / (h / 2)) ** 2
            c = sp3 if dd < 0.55 else sp2 if dd < 0.85 or (1 - dd) * 4 > bay(x, y) else sp1
            cv.put(x, y, c)
    g = y0 + h - 8   # 길바닥
    cv.hline(x0 + 2, x0 + w - 3, g, sp1)
    # 약국(오른쪽): 지붕 차양 + 어두운 유리창 + 닫힌 문 + 약 십자 간판
    ax = x0 + w - 28
    cv.rect(ax, y0 + 8, 24, g - y0 - 8, sp2); cv.rect(ax - 1, y0 + 6, 26, 3, sp0)
    for i in range(0, 26, 4): cv.rect(ax - 1 + i, y0 + 9, 2, 2, sp1)
    cv.rect(ax + 2, y0 + 14, 10, 9, sp0); cv.rect(ax + 15, y0 + 13, 7, g - y0 - 13, sp1); cv.put(ax + 16, g - 6, sp3)
    cv.rect(ax + 17, y0 + 1, 5, 5, sp3); cv.rect(ax + 19, y0 + 2, 1, 3, sp0); cv.rect(ax + 18, y0 + 3, 3, 1, sp0)
    # 가로등 + 늘어진 불빛
    lx = x0 + 18
    cv.vline(lx, y0 + 4, g, sp0); cv.hline(lx, lx + 4, y0 + 4, sp0); cv.put(lx + 4, y0 + 5, sp3)
    for i in range(10): cv.put(lx - 4 + i * 2, g + 2, sp2)
    # 빈손으로 돌아서는 사람(뒷모습, 약국 반대쪽으로 걸음)
    px_, py_ = x0 + 30, g
    person = ['.000.', '.000.', '..0..', '00000', '0.0.0', '0.0.0', '.000.', '.0.0.', '.0.0.', '00.00']
    for j, r in enumerate(person):
        for i, ch in enumerate(r):
            if ch == '0': cv.put(px_ - 2 + i, py_ - len(person) + j, sp0)
    for i in range(3): cv.put(px_ - 6 - i * 2, py_ - 1, sp1)   # 걸어간 발자국 쪽(왼쪽)


# ════════════════════ 2장: 송정 신호소 안 ════════════════════
def console(cv, P, cx, fy, pv=None, picked=None, coin=True, coin_gone=False):
    """차단기 버튼판(받침대형 콘솔). 앞면 바닥 (cx, fy). 높이 24(책상) · 폭 44.
    윗면(기울어진 판)에 큰 버튼 둘(▲ 위 / ▼ 아래) + 가운데 동전 홈 + 별 다섯 칸 램프. pv: 미리 보기(덮개 열림), picked: 눌림."""
    w = 44; x0 = cx - w // 2; top = fy - 24
    # 앞면 상자
    cv.rect(x0, top, w, 24, P['pn1']); cv.vline(x0, top, fy - 1, P['pn2']); cv.vline(x0 + w - 1, top, fy - 1, P['pn0'])
    cv.rect(x0 - 1, fy - 2, w + 2, 2, P['pn0']); cv.hline(x0, x0 + w - 1, top, P['pn3'])
    for i, (nm, sd) in enumerate((('up', 'up'), ('down', 'down'))):   # 앞면 이름표(▲ / ▼)
        lx = x0 + 6 + i * 22; cv.rect(lx, top + 8, 11, 7, P['b1']); cv.rect(lx + 1, top + 9, 9, 5, P['b3'] if picked == sd else P['cr0'])
        icon(cv, nm, lx + 1, top + 10, P['pn0'])
    cv.rect(x0 + 19, top + 16, 6, 4, P['pn0'])  # 점검 뚜껑
    # 윗면(기울어진 판: 뒤가 좁고 높음)
    ty0 = top - 12
    fill_poly(cv, [(x0 + 3, ty0), (x0 + w - 3, ty0), (x0 + w, top), (x0, top)], P['pn2'])
    cv.line(x0 + 3, ty0, x0 + w - 3, ty0, P['pn3']); cv.line(x0 + 3, ty0, x0, top, P['pn1']); cv.line(x0 + w - 3, ty0, x0 + w, top, P['pn1'])
    cv.hline(x0 + 1, x0 + w - 2, top - 1, P['pn1'])
    def big(bx, by, sd):
        on = pv == sd; pk = picked == sd
        for i in range(-5, 6):
            for j in range(-3, 4):
                if (i / 5.6) ** 2 + (j / 3.6) ** 2 < 1: cv.put(bx + i, by + j + 1, P['pn0'])   # 홈 그림자
        for i in range(-4, 5):
            for j in range(-3, 3):
                if (i / 4.6) ** 2 + (j / 3.2) ** 2 < 1:
                    c = (P['red'] if not pk else '#7E3A3A') if j >= 0 else (P['red2'] if not pk else P['red'])
                    if on and not pk and j < 0: c = P['l3']
                    cv.put(bx + i, by + j + (1 if pk else 0), c)
        icon(cv, 'up' if sd == 'up' else 'down', bx - 4, by - 2 + (1 if pk else 0), P['wh'])
        if on and not pk:   # 덮개 열림(뒤로 젖혀진 투명 덮개)
            cv.line(bx - 5, by - 4, bx - 3, by - 9, P['st']); cv.line(bx + 5, by - 4, bx + 3, by - 9, P['st']); cv.hline(bx - 3, bx + 3, by - 9, P['st'])
        elif not pk:
            cv.hline(bx - 5, bx + 5, by - 4, P['pn3'])
        if pk:   # 눌림: 불 켜진 테 + '땡' 반짝 선
            for i in range(-7, 8):
                for j in range(-5, 6):
                    dd = (i / 7.2) ** 2 + (j / 5.2) ** 2
                    if 0.7 < dd < 1: cv.put(bx + i, by + j + 1, P['l2'])
            for (dx, dy, ex, ey) in ((-9, -6, -12, -9), (9, -6, 12, -9), (0, -8, 0, -12), (-10, 2, -14, 2), (10, 2, 14, 2)):
                cv.line(bx + dx, by + dy, bx + ex, by + ey, P['l3'])
    big(x0 + 11, ty0 + 6, 'up'); big(x0 + w - 12, ty0 + 6, 'down')
    if coin:   # 동전 홈(가운데) — 놋쇠 테 + 가는 틈. 노진수가 올려 둔 낡은 동전은 판 뒤 턱에 세워 둠(대본 v3 '동전 홈 옆' — 엔진 터치 칸이 이 동전 위)
        cv.rect(cx - 3, ty0 + 3, 6, 6, P['b1']); cv.rect(cx - 2, ty0 + 4, 4, 4, P['pn0']); cv.vline(cx - 1 + 1, ty0 + 4, ty0 + 7, P['b3'] if pv == 'mid' else '#141820')
        if not coin_gone:
            for (dx, dy) in ((-1, -7), (0, -7), (1, -7), (-2, -6), (2, -6), (-3, -5), (3, -5), (-3, -4), (3, -4), (-3, -3), (3, -3), (-2, -2), (2, -2), (-1, -1), (0, -1), (1, -1)): cv.put(cx + dx, ty0 + dy + 1, O)
            for dy in range(-6, -1):
                for dx in range(-2, 3):
                    if abs(dx) == 2 and dy in (-6, -2): continue
                    cv.put(cx + dx, ty0 + dy + 1, P['b3'] if (pv == 'mid' or dy == -6 or (dx == -1 and dy == -5)) else P['b2'] if dy < -3 else P['b1'])
            cv.put(cx, ty0 - 3, P['b0']); cv.put(cx, ty0 - 2, P['b0'])
            if pv == 'mid':
                for (dx, dy) in ((-5, -8), (5, -8), (0, -10)): cv.put(cx + dx, ty0 + dy + 1, P['l3'])
    # 케이블(바닥 → 뒷벽 책상)
    return top, ty0


def _sj_geo(R, W, portrait):
    """신호소 자리(디자인 좌표): 창·선로·차단기·작품·사람·버튼판. 엔진(side_room.js)이 같은 값을 info 로 받음"""
    cx = W // 2
    wy0, wy1 = 30, 96; wx0 = R.BX0 + 8; wx1 = R.BX1 - 8 if not portrait else R.BX1 - 38   # 세로: 창 오른쪽에 별 시계 자리
    gx = wx0 + 46 if not portrait else wx0 + 30
    rail = {'gx': gx, 'main': 87, 'up': 80, 'down': 94, 'bend': 24, 'x0': wx0, 'x1': wx1}
    wk = 66 if not portrait else 56
    bcx, bfy = cx + 2, 164
    g = {'win': [wx0, wy0, wx1, wy1], 'rail': rail, 'bars': {'up': [gx + wk - 16, 80], 'down': [gx + wk - 10, 94]}, 'works': {'up': [gx + wk, 80], 'down': [gx + wk + 2, 94]},
         'console': [bcx, bfy], 'no': [R.BX0 + 30, 148], 'me': [bcx - 30, 168], 'soeun': [bcx + 40, 157], 'lamp': [cx + 60, 68],
         'clock': [R.BX1 - 18, 50] if portrait else [W - 28, 31]}
    if portrait: g['no'][0] = R.BX0 + 16; g['soeun'][0] = bcx + 36
    return g


def sj_clock(P=None):
    """벽 별 시계(놋쇠 테 + 남색 판 + 고리) 31×35 — 엔진이 화면 오른쪽 위 50칸 안에 그림(가로) / 뒷벽 창 오른쪽(세로). 별은 엔진이 켬"""
    P = P or SJ; cv = Canvas(33, 37); x, y = 16, 20
    disc(cv, x, y, 16, O); disc(cv, x, y, 15, P['b1']); disc(cv, x, y, 13, P['s0'])
    for a in range(200, 341, 3):   # 테 위쪽 밝은 결(전등 빛)
        cv.put(x + round(14 * math.cos(math.radians(a))), y + round(14 * math.sin(math.radians(a))), P['b2'])
    for yy in range(y - 13, y + 14):   # 판 아래쪽이 조금 밝은 남색(별이 뜨는 하늘)
        for xx in range(x - 13, x + 14):
            if (xx - x) ** 2 + (yy - y) ** 2 <= 13 * 13 - 6 and (yy - y + 13) / 26 * 0.9 > bay(xx, yy): cv.put(xx, yy, P['s1'])
    cv.vline(x, y - 19, y - 16, P['b1']); cv.put(x - 1, y - 20, P['b1']); cv.put(x + 1, y - 20, P['b1']); cv.put(x, y - 21, P['b1'])   # 못 고리
    for xx in range(x - 9, x + 10):   # 벽에 드리운 그늘(오른쪽 아래)
        pass
    return cv


def sj_room(W=336, H=189, phase='choose', stars=2, pv=None, picked=None, portrait=False, only=None, big=None, info=None):
    """only: None = 시안 전부 / 'back' = 배경 층(창밖 움직이는 것·사람·버튼판·별 시계 빼고) / 'winframe' = 창틀 덮개. big·info 는 jr_room 과 같음"""
    P = SJ; cv = OffCanvas(*big) if big else Canvas(W, H); cx = W // 2
    info = info if info is not None else {}
    R = Room(W, H, FY=122, BX0=56, BX1=280, VX=cx, VY=46, CY=-20) if not portrait else Room(W, H, FY=122, BX0=26, BX1=W - 26, VX=cx, VY=46, CY=-20)
    g = _sj_geo(R, W, portrait); info.update(g)
    if only == 'winframe':
        _sj_window_frame(cv, R, P, g); return cv, R
    shell(cv, R, P, tile=18, rate=1.14, wains=28, plank=True)
    FY = R.FY
    # 널벽 세로 이음(뒷벽 위쪽)
    for x in range(R.BX0 + 4, R.BX1, 9):
        for y in range(int(R.CY) + 3, FY - 30):
            if cv.get(x, y) in (P['w1'], P['w2'], P['w0']): cv.put(x, y, P['w0'])
    # ── 뒷벽 큰 띠창(선로·차단기가 보임) ──
    wx0, wy0, wx1, wy1 = g['win']
    sky = [P['s0'], P['s1'], P['s2'], P['s3'], P['s4'], P['hz']]
    for y in range(wy0, wy1):
        k = (y - wy0) / 34 * (len(sky) - 1); i = min(len(sky) - 2, int(k)); f = k - i
        for x in range(wx0, wx1): cv.put(x, y, sky[i + 1] if f > bay(x, y) else sky[i])
    rnd = random.Random(4)
    for _ in range(26):
        x, y = rnd.randrange(wx0, wx1), rnd.randrange(wy0 + 1, wy0 + 24); cv.put(x, y, P['st'] if rnd.random() < 0.8 else P['l2'])
    # 먼 산 + 들(땅) — 신호소는 높은 자리라 선로를 내려다봄. 가까운 땅일수록 밝은 줄(깊이)
    for x in range(wx0, wx1):
        yh = 62 - int(5 * math.sin(x / 23) + 3 * math.sin(x / 9))
        for y in range(yh, 67): cv.put(x, y, P['h0'])
        for y in range(67, wy1): cv.put(x, y, P['gr'] if (y < 74 or (x + 2 * y) % 9) else P['gr1'])
        if (x * 7) % 31 < 3 and x % 2: cv.put(x, 66, '#16192C'); cv.put(x, 65, '#16192C')   # 산자락 나무 점
    for (px_, top_) in ((wx0 + 14, 60), (wx1 - 20, 58)):   # 전봇대 둘(먼 쪽이 작게) + 전깃줄 — 바깥의 깊이
        cv.vline(px_, top_, 76, P['pole']); cv.hline(px_ - 2, px_ + 2, top_ + 1, P['pole'])
    for x in range(wx0 + 14, wx1 - 20):
        k = (x - wx0 - 14) / max(1, (wx1 - 20 - wx0 - 14)); y = 61 - 2 * k + 5 * (k - k * k) * 2
        if x % 2 == 0: cv.put(x, int(y), '#2B2E44')
    # 선로: 왼쪽 본선 → 갈림점(x gx) → 위 선로(먼 쪽) / 아래 선로(가까운 쪽). 가까운 선로가 더 굵고 밝음
    r = g['rail']; gx = r['gx']
    def rail(xa, xb, ya, yb, near=False):
        for x in range(xa, xb):
            y = ya + (yb - ya) * (x - xa) / max(1, xb - xa)
            if x % 4 == 0: cv.vline(x, int(y) - 1, int(y) + 2, P['tie'])
            cv.put(x, int(y) - 1, P['rl'] if near else '#565C7C'); cv.put(x, int(y) + 1, P['rl']); cv.put(x, int(y), P['rl0'])
            if near: cv.put(x, int(y) + 2, P['rl0'])
    rail(wx0, gx, r['main'], r['main'], True)
    rail(gx, gx + r['bend'], r['main'], r['up']); rail(gx + r['bend'], wx1, r['up'], r['up'])
    rail(gx, gx + r['bend'], r['main'], r['down'], True); rail(gx + r['bend'], wx1, r['down'], r['down'], True)
    if not only:   # 시안(한 장 그림)일 때만: 차단기·작품·광차 — 본편은 엔진이 그림
        for sd in ('up', 'down'):
            bx, by = g['bars'][sd]; down = picked == sd
            cv.rect(bx, by - 9, 2, 9, P['pole']); cv.rect(bx - 1, by - 11, 4, 2, P['pole'])
            for t in range(18):
                if down: x, y = bx - 1 - t, by - 6
                else: x, y = bx - 1 - round(t * 0.35), by - 8 - round(t * 0.94)
                cv.put(x, y, P['red'] if (t // 3) % 2 else P['wh'])
        tx, ty = g['works']['up']; cv.rect(tx, ty - 5, 12, 4, P['tw']); cv.rect(tx + 8, ty - 8, 4, 3, P['tw'])
        for i in range(4):
            hx, hy = g['works']['down'][0] + i * 10, g['works']['down'][1]
            cv.rect(hx, hy - 6, 6, 5, P['cr']); cv.hline(hx + 1, hx + 4, hy - 7, P['red'] if i % 2 else P['gn'])
    _sj_window_frame(cv, R, P, g)
    # ── 뒷벽 아래 긴 책상(창 아래 계기판): 선로 모형판 + 전화 + 일지 ──
    dt, df = wy1 + 3, wy1 + 9
    fill_poly(cv, [(R.BX0 + 2, dt), (R.BX1 - 2, dt), (R.BX1 + 4, df), (R.BX0 - 4, df)], P['d3'])
    cv.line(R.BX0 + 2, dt, R.BX1 - 2, dt, P['d4'])
    cv.rect(R.BX0 - 4, df, R.BX1 - R.BX0 + 9, FY - df - 2, P['d2']); cv.hline(R.BX0 - 4, R.BX1 + 4, df, P['d4']); cv.hline(R.BX0 - 4, R.BX1 + 4, df + 1, P['d3'])
    for x in range(R.BX0 + 10, R.BX1 - 16, 26): cv.rect(x, df + 4, 18, FY - df - 8, P['d1']); cv.hline(x + 7, x + 10, df + 7, P['b1'])   # 서랍 + 손잡이
    # 선로 모형판(기울어진 판, 램프) — 창이 카드에 가려져도 '어느 선로에 무엇이' 보이게. 창 아래 턱을 넘지 않는 낮은 판
    mx0, mx1 = R.BX0 + 6, R.BX0 + 70; mt = dt - 5
    if portrait: mx0, mx1 = R.BX0 + 4, R.BX0 + 60
    fill_poly(cv, [(mx0 + 2, mt), (mx1 - 2, mt), (mx1, dt + 5), (mx0, dt + 5)], P['pn0'])
    cv.line(mx0 + 2, mt, mx1 - 2, mt, P['pn2']); cv.hline(mx0, mx1, dt + 5, P['pn1'])
    my = mt + 5; mg = mx0 + 20
    cv.hline(mx0 + 5, mg, my, P['wh']); cv.line(mg, my, mg + 6, my - 3, P['wh']); cv.hline(mg + 6, mx1 - 5, my - 3, P['wh'])
    cv.line(mg, my, mg + 6, my + 3, P['wh']); cv.hline(mg + 6, mx1 - 5, my + 3, P['wh'])
    info['model'] = {'mx0': mx0, 'mx1': mx1, 'my': my, 'mg': mg}
    for (yy, sd) in ((my - 3, 'up'), (my + 3, 'down')):
        cv.rect(mg + 16, yy - 1, 3, 3, P['red2'] if (picked == sd and not only) else '#4A4060')
    # 전화(검은 다이얼) + 일지 + 찻잔
    px_ = R.BX1 - 64 if not portrait else wx1 - 30
    cv.rect(px_, dt - 4, 10, 5, '#16141C'); cv.rect(px_ + 1, dt - 6, 8, 2, '#26242E'); disc(cv, px_ + 5, dt - 2, 1, P['cr0'])
    cv.rect(px_ + 24, dt - 2, 12, 4, P['cr']); cv.vline(px_ + 30, dt - 2, dt + 1, P['cr0']); cv.hline(px_ + 24, px_ + 35, dt + 2, P['cr0'])
    cv.rect(px_ - 14, dt - 3, 4, 4, P['cr']); cv.put(px_ - 10, dt - 2, P['cr0']); cv.hline(px_ - 14, px_ - 11, dt - 3, P['cr0'])
    # 천장 전등(갓 + 줄) — 화면 위쪽, 카드에 가려도 빛은 남음
    lx = g['lamp'][0]
    cv.vline(lx, int(R.VY + (R.CY - R.VY) * 1.45), 14, '#16141C'); fill_poly(cv, [(lx - 3, 14), (lx + 4, 14), (lx + 8, 20), (lx - 7, 20)], P['gn0']); cv.hline(lx - 6, lx + 6, 19, P['gn']); cv.hline(lx - 2, lx + 2, 20, P['l4']); cv.hline(lx - 1, lx + 1, 21, P['l3'])
    # ── 왼쪽 벽: 들어온 문(원근으로 기울어진 사다리꼴, 높이 54 → 벽 깊이만큼 커짐) + 걸린 손 신호등 ──
    if not portrait:
        dx0, dx1 = 4, 34
        for x in range(dx0 - 2, dx1 + 3):
            yF = R.lfloor(x); d = R.d_at(yF); H_ = lambda h: int(round(yF - h * d))
            edge = x < dx0 or x > dx1
            for y in range(H_(57 if edge else 55), int(yF)):
                h = (yF - y) / d
                c = P['d3'] if edge else P['d2']
                if not edge:
                    inx = dx0 + 4 <= x <= dx1 - 4
                    if inx and 30 <= h <= 50: c = P['s3'] if h > 44 else (P['s4'] if h > 38 else P['hz'])   # 문 유리(초저녁 하늘)
                    elif inx and (h == 29 or h == 51 or int(h) in (29, 51)): c = P['d1']
                    elif inx and 5 <= h <= 24: c = P['d1'] if (int(h) in (5, 24) or x in (dx0 + 4, dx1 - 4)) else P['d2']
                    if x == dx0 or x == dx1: c = P['d1']
                cv.put(x, y, c)
            if not edge and x == (dx0 + dx1) // 2:
                for y in range(H_(50), H_(30)): cv.put(x, y, P['d2'])   # 유리 가운데 살
            cv.put(x, H_(57 if edge else 56), P['d4'])
        kx = dx1 - 3; yF = R.lfloor(kx); d = R.d_at(yF); cv.rect(kx, int(yF - 27 * d), 2, 2, P['b2']); cv.put(kx, int(yF - 27 * d) + 2, P['b0'])   # 손잡이(방 안쪽)
        hx = 45; yF = R.lfloor(hx); d = R.d_at(yF); hy = int(yF - 46 * d)   # 못 + 손 신호등(빨강 유리)
        cv.put(hx, hy - 1, P['b1']); cv.vline(hx, hy, hy + 2, '#16141C'); cv.rect(hx - 2, hy + 3, 5, 6, '#26242E'); cv.rect(hx - 1, hy + 4, 3, 3, P['red2']); cv.put(hx, hy + 5, P['l3']); cv.hline(hx - 2, hx + 2, hy + 9, '#16141C')
    # ── 오른쪽 벽: 옛 신호 레버 줄(원근으로 줄어듦) ──
    for i in range(4 if not portrait else 2):
        x = R.BX1 + 10 + i * 11; yb = R.rfloor(x) + 2
        shadow(cv, x + 3, int(yb) + 1, 5, 1.6, SJ_DARK)
        cv.rect(x, int(yb) - 28, 2, 28, [P['red'], P['wh'], P['red'], P['tw']][i]); cv.vline(x + 1, int(yb) - 28, int(yb) - 1, [P['red'], P['cr0'], P['red'], P['tw0']][i] if i != 0 and i != 2 else '#7E3A3A'); cv.rect(x - 1, int(yb) - 30, 4, 3, P['b1']); cv.hline(x - 1, x + 2, int(yb) - 30, P['b2'])
        cv.rect(x - 2, int(yb) - 2, 6, 3, P['pn0'])
    # ── 책상 앞 나무 의자(앞뒤 겹침·축척) ──
    chx, chy = (R.BX1 - 52, FY + 9) if not portrait else (R.BX1 - 34, FY + 9)
    shadow(cv, chx + 2, chy + 1, 9, 2.2, SJ_DARK)
    cv.rect(chx - 6, chy - 24, 2, 24, P['d1']); cv.rect(chx + 5, chy - 24, 2, 24, P['d1']); cv.rect(chx - 6, chy - 23, 13, 3, P['d3']); cv.rect(chx - 6, chy - 17, 13, 2, P['d2'])
    cv.rect(chx - 7, chy - 12, 15, 2, P['d4']); cv.rect(chx - 7, chy - 10, 15, 1, P['d2']); cv.rect(chx - 6, chy - 9, 2, 9, P['d2']); cv.rect(chx + 5, chy - 9, 2, 9, P['d2'])
    # ── 광원: 천장 전등(책상·마루에 둥근 빛 웅덩이) ──
    light(cv, lx, 68, 90, SJ_WARM, 0.85, rx=130, ry=86)
    light(cv, lx, 68, 50, SJ_WARM, 0.7, rx=64, ry=46)
    light(cv, lx - 20, FY + 30, 40, SJ_WARM, 0.75, rx=70, ry=22)   # 마루 위 빛 웅덩이(전등 바로 아래 깊이)
    if not portrait: light(cv, 45, R.lfloor(45) - 40 * R.d_at(R.lfloor(45)), 12, {SJ['w1']: '#3A2A3A', SJ['w2']: '#4A3040', SJ['w0']: '#2A2030', SJ['d1']: '#4E3030'}, 0.9)   # 손 신호등 붉은 빛
    # ── 사람 + 버튼판 ──
    bcx, bfy = g['console']; no_x, no_y = g['no']; me_x, me_y = g['me']; so_x, so_y = g['soeun']
    person_shadow(cv, no_x, no_y, SJ_DARK); person_shadow(cv, so_x, so_y, SJ_DARK)
    if not only:
        sprite(cv, 'no', 'idle' if not picked else 'point', no_x, no_y)
        sprite(cv, 'soeun', 'nervous' if not picked else 'startle', so_x, so_y, flip=True)
    shadow(cv, bcx + 3, bfy, 27, 4.5, SJ_DARK)
    # 케이블(판 → 책상 아래): 마루 널을 따라 소실점 쪽으로
    x_a, y_a = bcx + 30, bfy - 3
    for x in range(bcx + 22, x_a + 1): cv.put(x, y_a, '#16141C')
    for y in range(FY + 1, y_a):
        cv.put(int(round(R.VX + (x_a - R.VX) * (y - R.VY) / (y_a - R.VY))), y, '#16141C')
    person_shadow(cv, me_x, me_y, SJ_DARK)
    if only: return cv, R
    cl = sj_clock(P)
    for (xx, yy), c in cl.px.items(): cv.put(g['clock'][0] - 16 + xx, g['clock'][1] - 20 + yy, c)
    console(cv, P, bcx, bfy, pv=pv, picked=picked)
    if picked: sprite(cv, 'hero', 'push', me_x, me_y, k=1)
    elif pv: sprite(cv, 'hero', 'reach', me_x, me_y)
    else: sprite(cv, 'hero', 'idle', me_x, me_y)
    light(cv, bcx, bfy - 30, 30, SJ_WARM, 0.6)
    return cv, R


# ════════════════════ UI(대충 얹기, 4배 화면에 직접) ════════════════════
UI = {'navy': '#24304A', 'edge': '#1E2540', 'or': '#F2A65A', 'tag': '#F7C77E', 'title': '#FBE3A6', 'body': '#E9E4DC', 'cream': '#FBE3A6',
      'wood': '#5C4038', 'wood2': '#7E5A48', 'pill': '#F2A65A', 'pillT': '#1E1A2E'}
_F = {}


def _sj_window_frame(cv, R, P, g):
    wx0, wy0, wx1, wy1 = g['win']
    cv.rect(wx0 - 2, wy0 - 3, wx1 - wx0 + 4, 3, P['d2']); cv.rect(wx0 - 3, wy1, wx1 - wx0 + 6, 3, P['d3']); cv.hline(wx0 - 3, wx1 + 2, wy1, P['d4']); cv.hline(wx0 - 3, wx1 + 2, wy1 + 2, P['d1'])
    n = 4 if wx1 - wx0 > 170 else 3
    for x in [wx0 - 2] + [wx0 + i * (wx1 - wx0) // n for i in range(1, n)] + [wx1]: cv.rect(x, wy0, 2, wy1 - wy0, P['d2']); cv.vline(x, wy0, wy1 - 1, P['d3'])
    cv.hline(wx0, wx1, wy0 + 20, P['d1'])


def font(sz):
    if sz not in _F: _F[sz] = ImageFont.truetype(FONT, sz)
    return _F[sz]


def panel(d, x, y, w, h, inv=False):
    d.rectangle([x, y, x + w, y + h], fill=UI['edge'])
    d.rectangle([x + 4, y + 4, x + w - 4, y + h - 4], fill=UI['or'])
    d.rectangle([x + 10, y + 10, x + w - 10, y + h - 10], fill=UI['cream'] if inv else UI['navy'])


def card(d, x, y, w, h, tag, title, lines, inv=False, preview=False):
    panel(d, x, y, w, h, inv=inv)
    tc = UI['navy'] if inv else UI['tag']; ti = UI['navy'] if inv else UI['title']; bo = '#2E3350' if inv else UI['body']
    d.text((x + 24, y + 20), tag, font=font(24), fill=tc)
    d.text((x + 24, y + 52), title, font=font(36 if len(title) <= 9 else 24), fill=ti)
    yy = y + 52 + (46 if len(title) <= 9 else 32)
    for ln in lines: d.text((x + 24, yy), ln, font=font(24), fill=bo); yy += 30
    if preview:   # 주황 꼬리표(한 번 더 누르면 정해요)
        tw = 290; tx = x + w // 2 - tw // 2; ty = y + h - 6
        d.rectangle([tx, ty, tx + tw, ty + 36], fill=UI['pill']); d.text((tx + 14, ty + 6), '한 번 더 누르면 정해요', font=font(24), fill=UI['pillT'])


def bottom_bar(d, Wpx, Hpx, plate, ask, dots=(7, 1)):
    y = Hpx - 66
    d.rectangle([20, y, 200, y + 52], fill=UI['wood']); d.rectangle([24, y + 4, 196, y + 48], fill=UI['wood2'])
    d.text((40, y + 10), plate, font=font(36), fill='#FFF6E5')
    if ask:
        d.rectangle([214, y, 214 + 820, y + 52], fill=UI['edge']); d.rectangle([218, y + 4, 222, y + 48], fill=UI['or'])
        d.text((236, y + 8), ask, font=font(36 if len(ask) <= 20 else 24), fill=UI['body'])
    rx = Wpx - 100; d.rectangle([rx, y + 14, rx + 84, y + 38], fill=UI['edge'])
    for i in range(dots[0]): d.rectangle([rx + 8 + i * 11, y + 24, rx + 11 + i * 11, y + 27], fill=UI['or'] if i < dots[1] else '#5A6088')


def dialog(d, Wpx, lines):
    w = Wpx - 230; panel(d, 40, 30, w, 170)
    for i, ln in enumerate(lines): d.text((72, 56 + i * 52), ln, font=font(36), fill=UI['body'])
    d.polygon([(w - 10, 170), (w + 6, 170), (w - 2, 178)], fill=UI['tag'])


def up(cv):
    im = Image.new('RGBA', (cv.w, cv.h), (0, 0, 0, 255)); im.alpha_composite(cv.image())
    return im.convert('RGB').resize((cv.w * S, cv.h * S), Image.NEAREST)


C3 = [('◀ 왼쪽 접시', '가져오지 않는다', ['약에 손대지 않았어요.', '아픈 아내가 약을 못 먹어요.']),
      ('● 수평 고리', '다른 방법을 찾는다', ['약사와 이웃에게 부탁해요.', '약을 제때 구할지 몰라요.']),
      ('▶ 오른쪽 접시', '몰래 가져온다', ['아픈 아내가 약을 먹어요.', '남의 약을 훔친 일이 남아요.'])]
ASK3 = '이 사람은 약국 앞에서 어떻게 하면 좋을까요?'
C2 = [('▲ 위 차단기', '내 작품을 지킨다', ['내 나무 기차가 무사해요.', '아래 종이 마을이 부서져요.']),
      ('▼ 아래 차단기', '친구들 작품을 지킨다', ['종이 마을이 무사해요.', '위 내 나무 기차가 부서져요.'])]
ASK2 = '어느 작품 앞에 차단기를 내릴까요?'


def cards3(d, pv=None):
    # 카드 칸 0.04H~0.36H(논리 y 8~68 → 32~272px), 오른쪽 위 50칸(200px)은 시간 표시에 비움
    x = 28; w = 368; gap = 14
    for i, (tag, ti, ln) in enumerate(C3):
        card(d, x + i * (w + gap), 32, w, 236, tag, ti, ln, inv=(pv == i), preview=(pv == i))


def cards2(d, pv=None):
    x = 40; w = 530; gap = 30
    for i, (tag, ti, ln) in enumerate(C2):
        card(d, x + i * (w + gap), 32, w, 220, tag, ti, ln, inv=(pv == i), preview=(pv == i))


def main():
    os.makedirs(OUTDIR, exist_ok=True)
    out = []

    def save(im, nm): p = os.path.join(OUTDIR, nm); im.save(p); out.append(p)

    # 3장 ① 고르기 전 — 카드 위, 저울 수평, 할머니가 추를 들고 있음
    cv, _ = jr_room(phase='choose', cloud=0.3, tally={'L': 1, 'M': 1})
    im = up(cv); d = ImageDraw.Draw(im); d.fontmode = '1'; cards3(d); bottom_bar(d, im.width, im.height, '3장 2/7', ASK3, (7, 2))
    save(im, 'ch3_1_choose.png')
    cv0, _ = jr_room(phase='choose', cloud=0.3, tally={'L': 1, 'M': 1}); save(up(cv0), 'ch3_1_choose_noUI.png')
    # 3장 ② 미리 보기 — ◀ 카드 반전 + 꼬리표, 저울이 왼쪽으로 기울고 왼쪽 접시 위에 점선 추
    cv, _ = jr_room(phase='preview', cloud=0.5, tilt=-0.55, ghost='L', tally={'L': 1, 'M': 1})
    im = up(cv); d = ImageDraw.Draw(im); d.fontmode = '1'; cards3(d, pv=0); bottom_bar(d, im.width, im.height, '3장 2/7', ASK3, (7, 2))
    save(im, 'ch3_2_preview.png')
    # 3장 ③ 결과 — 추가 왼쪽 접시에 '철컥', 환등기가 흰 천에 결과 그림, 칠판 ◀ 칸에 한 획
    cv, _ = jr_room(phase='result', cloud=0.5, tilt=-1, weight='L', result_slide=True, tally={'L': 2, 'M': 1})
    im = up(cv); d = ImageDraw.Draw(im); d.fontmode = '1'
    dialog(d, im.width, ['약국 앞에서 사람이 빈손으로 돌아섰어요.', '약국 물건엔 하나도 손대지 않았어요.'])
    bottom_bar(d, im.width, im.height, '3장 2/7', None, (7, 2))
    save(im, 'ch3_3_result.png')
    cv0, _ = jr_room(phase='result', cloud=0.5, tilt=-1, weight='L', result_slide=True, tally={'L': 2, 'M': 1}); save(up(cv0), 'ch3_3_result_noUI.png')
    # 3장 ① 세로(375×740, dpr2 → 750×1480): 장면 칸 188×180 + 물음 판 + 카드 세 장
    cv, _ = jr_room(W=188, H=180, phase='choose', cloud=0.3, tally={'L': 1, 'M': 1}, portrait=True)
    scene = up(cv).crop((1, 0, 751, 720))
    im = Image.new('RGB', (750, 1480), '#1A2036'); im.paste(scene, (0, 0)); d = ImageDraw.Draw(im); d.fontmode = '1'
    d.rectangle([12, 12, 208, 64], fill=UI['wood']); d.rectangle([16, 16, 204, 60], fill=UI['wood2']); d.text((30, 18), '3장 2/7', font=font(36), fill='#FFF6E5')
    panel(d, 8, 728, 734, 140); d.text((30, 752), '이 사람은 약국 앞에서', font=font(36), fill=UI['body']); d.text((30, 802), '어떻게 하면 좋을까요?', font=font(36), fill=UI['body'])
    for i, (tag, ti, ln) in enumerate(C3):
        y = 876 + i * 178; panel(d, 8, y, 734, 170)
        d.text((30, y + 22), tag.split(' ')[0] + ' ' + ti, font=font(36), fill=UI['title']); d.text((30, y + 74), ln[0], font=font(24), fill=UI['body']); d.text((30, y + 106), ln[1], font=font(24), fill=UI['body'])
        d.text((560, y + 30), tag.split(' ', 1)[1], font=font(24), fill=UI['tag'])
    save(im, 'ch3_1_choose_portrait.png')

    # 2장 ① 고르기 전 — 카드 위, 창밖 차단기 둘 다 올라감, 광차가 본선에서 다가옴
    cv, _ = sj_room(phase='choose', stars=2)
    im = up(cv); d = ImageDraw.Draw(im); d.fontmode = '1'; cards2(d); bottom_bar(d, im.width, im.height, '2장 1/7', ASK2, (7, 1))
    save(im, 'ch2_1_choose.png')
    cv0, _ = sj_room(phase='choose', stars=2); save(up(cv0), 'ch2_1_choose_noUI.png')
    # 2장 ② 버튼 누름 — ▲ 버튼 눌림, 창밖 위 차단기 내려옴(빨간 등), 광차는 아래 선로로 → 종이 마을이 납작
    cv, _ = sj_room(phase='result', stars=3, picked='up')
    im = up(cv); d = ImageDraw.Draw(im); d.fontmode = '1'
    dialog(d, im.width, ['땡, 위 차단기가 내려와 나무 기차를 막았어요.', '5호차가 아래로 꺾여 친구들 작품이 부서져요.'])
    bottom_bar(d, im.width, im.height, '2장 1/7', None, (7, 1))
    save(im, 'ch2_2_press.png')
    cv0, _ = sj_room(phase='result', stars=3, picked='up'); save(up(cv0), 'ch2_2_press_noUI.png')
    # (덤) 2장 미리 보기 — ▲ 덮개 열림
    cv, _ = sj_room(phase='choose', stars=2, pv='up')
    im = up(cv); d = ImageDraw.Draw(im); d.fontmode = '1'; cards2(d, pv=0); bottom_bar(d, im.width, im.height, '2장 1/7', ASK2, (7, 1))
    save(im, 'ch2_1b_preview.png')
    print('\n'.join(out))


if __name__ == '__main__':
    if 'bake' in sys.argv:
        import bake_room; bake_room.main()
    else: main()
