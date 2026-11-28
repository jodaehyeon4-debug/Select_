#!/usr/bin/env python3
"""dirpx — 연출 엔진(director) 도트를 손으로 찍듯 그리는 작은 도구.
안티에일리어싱 없음: 모든 그리기는 정수 칸에 팔레트 색 하나씩.
Canvas: put/rect/line(굵기)/blit(문자 그림)/outline(바깥 1칸)/save.
"""
from PIL import Image
import json, os

# 공용 팔레트(게임 screen.js PAL + 연출용 몇 색). 장면 그림은 이 표 안 색만 씀.
PAL = {
    'O': '#1E1A2E',   # 외곽선(따뜻한 먹남색)
    'o': '#3A3150',   # 안쪽 선·짙은 그림자
    # 피부
    'S': '#F4D9B8', 's': '#E2B48E', 'q': '#B98068',
    'B': '#E9A0A0',   # 볼
    # 아이 머리
    'H': '#4A3438', 'h': '#6E4E4A', 'K': '#2E2230',
    # 연회색 맨투맨
    'G': '#DCD8D6', 'g': '#AFA9B2', 'j': '#7E7890',
    # 이끼색 목도리
    'M': '#7FA67A', 'm': '#4E6E52', 'n': '#2F4A3C',
    # 바지(남색)
    'N': '#3A4670', 'v': '#283256',
    # 가방(갈색)
    'A': '#B0704C', 'a': '#7E4A38',
    # 노란 수첩·등불
    'Y': '#F7C77E', 'y': '#D9944E', 'L': '#FBE3A6', 'W': '#FFF6E5',
    # 신발
    'R': '#C25B4E', 'r': '#7E3A3A',
    # 노인
    'C': '#E9E4DC', 'c': '#ABA6AE', 'k': '#76717F',   # 흰 머리·수염
    'T': '#C9B48C', 't': '#9A845E',                  # 셔츠(바랜 베이지)
    'P': '#2C3A66', 'p': '#1F2A4C', 'i': '#46578A',  # 남색 앞치마
    'D': '#5C4038', 'd': '#3E2C2C',                  # 갈색 바지
    'E': '#1E1A2E',   # 눈
    'X': '#FFFFFF',   # 반짝(아주 조금만)
    'Z': '#D8343A', 'z': '#8E2230',   # 엉킨 실(복잡함)
    'U': '#9FD0F0', 'u': '#5A86C0',   # 땀방울
    '1': '#F2A65A', '2': '#C8743E', '3': '#8A4A34',   # 재민 주황 후드
    '4': '#F5D6CF', '5': '#E0A6A6', '6': '#A86E7E',   # 서윤 분홍 가디건
    '7': '#5E6E9A', '0': '#3E4A72',                   # 서윤 치마·재민 바지(남색 계열 변주)
    '8': '#8FB8B0', '9': '#5E8682',                   # 엄마 청록 스웨터
    'I': '#F4E6CC', 'J': '#D2BC96',                   # 엄마 크림 앞치마
    'F': '#9C7A64', 'f': '#6E5446', 'b': '#C29C7E',   # 주인 가디건(따뜻한 갈색)
    'V': '#BFE3F2', 'w': '#7FB0D8',                   # 모니터 푸른 빛
    'l': '#2B2F4E', 'e': '#3D4470', 'x': '#56609A',   # 밤 방 남색
    # 인물 다듬기(char_v1): 옷 바꿈표(remap)에 먹히지 않는 전용 글자
    'Q': '#8C6656',   # 갈색 머리 윤기(3단째)
    '[': '#E8B54A', ']': '#A87A2C', '^': '#FFF1C4',   # 기관사 모자 금줄·단추(밝음/어두움/반짝)
    '{': '#4A5E94', '}': '#161729',   # 모자 남색 하이라이트 / 챙 밑 그늘
    '<': '#F2EAD8', '>': '#C9C2CC',   # 흰 수염·셔츠 깃(밝음/그늘)
    '(': '#2C3A66', ')': '#1F2A4C',   # 모자 남색(바탕/그늘) — 옷 명암·바꿈표 밖
}


def hx(c):
    c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255)


class Canvas:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.px = {}

    def put(s, x, y, c):
        if c is None: return
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h:
            if c == '.': s.px.pop((x, y), None)
            else: s.px[(x, y)] = c

    def get(s, x, y): return s.px.get((int(x), int(y)))

    def rect(s, x, y, w, h, c):
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)): s.put(xx, yy, c)

    def hline(s, x0, x1, y, c):
        for x in range(int(min(x0, x1)), int(max(x0, x1)) + 1): s.put(x, y, c)

    def vline(s, x, y0, y1, c):
        for y in range(int(min(y0, y1)), int(max(y0, y1)) + 1): s.put(x, y, c)

    def line(s, x0, y0, x1, y1, c, w=1):
        """브레즌햄 선. w=2 이면 아래·옆으로 한 칸 두껍게(정수 칸만)."""
        x0, y0, x1, y1 = int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1))
        dx, dy = abs(x1 - x0), -abs(y1 - y0); sx = 1 if x0 < x1 else -1; sy = 1 if y0 < y1 else -1
        err = dx + dy; pts = []
        while True:
            pts.append((x0, y0))
            if x0 == x1 and y0 == y1: break
            e2 = 2 * err
            if e2 >= dy: err += dy; x0 += sx
            if e2 <= dx: err += dx; y0 += sy
        for (x, y) in pts:
            s.put(x, y, c)
            if w >= 2: s.put(x + 1, y, c)
            if w >= 3: s.put(x - 1, y, c)
        return pts

    def blit(s, rows, x, y, flip=False, key=None):
        """문자 그림 rows 를 (x,y)에. '.' 와 ' ' 는 투명. key: 글자→다른 글자 바꿈 표"""
        w = max(len(r) for r in rows)
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in '. ': continue
                if key and ch in key: ch = key[ch]
                xx = x + (w - 1 - i if flip else i)
                s.put(xx, y + j, ch)

    def outline(s, c='O', diag=False):
        add = []
        nb = [(1, 0), (-1, 0), (0, 1), (0, -1)] + ([(1, 1), (1, -1), (-1, 1), (-1, -1)] if diag else [])
        for (x, y) in list(s.px.keys()):
            for dx, dy in nb:
                p = (x + dx, y + dy)
                if p not in s.px and 0 <= p[0] < s.w and 0 <= p[1] < s.h: add.append(p)
        for p in add: s.px[p] = c

    def copy(s):
        n = Canvas(s.w, s.h); n.px = dict(s.px); return n

    def flipx(s):
        n = Canvas(s.w, s.h); n.px = {(s.w - 1 - x, y): c for (x, y), c in s.px.items()}; return n

    def shift(s, dx, dy):
        n = Canvas(s.w, s.h)
        for (x, y), c in s.px.items(): n.put(x + dx, y + dy, c)
        return n

    def over(s, o, dx=0, dy=0):
        for (x, y), c in o.px.items(): s.put(x + dx, y + dy, c)

    def image(s, pal=PAL):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); p = im.load()
        cache = {}
        for (x, y), c in s.px.items():
            if c not in cache: cache[c] = hx(pal[c]) if c in pal else hx(c)
            p[x, y] = cache[c]
        return im


def strip(frames, path, meta=None, scale_preview=4, pal=PAL):
    """프레임(Canvas 목록) → 가로 시트 PNG + x4 미리보기. meta 는 JSON 으로 함께 저장."""
    fw, fh = frames[0].w, frames[0].h
    im = Image.new('RGBA', (fw * len(frames), fh), (0, 0, 0, 0))
    for i, f in enumerate(frames): im.paste(f.image(pal), (i * fw, 0))
    im.save(path)
    pv = Image.new('RGBA', im.size, (60, 56, 74, 255)); pv.alpha_composite(im)
    pv.resize((im.width * scale_preview, im.height * scale_preview), Image.NEAREST).save(path.replace('.png', '_x4.png'))
    return im


def count_colors(path):
    im = Image.open(path).convert('RGBA')
    return len({c for c in im.getdata() if c[3] > 0})


# ── char_v1: 형태 명암(옷에만) — 위에서 오는 빛으로 윗면 테두리 1칸 밝게, 등 쪽(왼쪽, 인물은 오른쪽을 봄) 테두리 1칸 어둡게.
# 피부·머리·외곽선·금속·전용 글자는 건드리지 않음 → 옷 한 색이 밝음/바탕/그늘 3단이 된다. 마지막(외곽선·옷 바꿈 뒤)에 부른다.
FORM_SKIP = set('OoSsqBHhKQCckEXVwWLYy') | set('<>[]^{}()')
_mix_cache = {}


def _mix(c, t, k):
    key = (c, t, k)
    if key not in _mix_cache:
        a = hx(PAL[c]) if c in PAL else hx(c)
        _mix_cache[key] = '#%02X%02X%02X' % tuple(round(a[i] + (t[i] - a[i]) * k) for i in range(3))
    return _mix_cache[key]


def form_shade(cv, hi=0.26, lo=0.22, skip=FORM_SKIP):
    px = cv.px; add = {}
    for (x, y), c in px.items():
        if c in skip or (isinstance(c, str) and c.startswith('#') and False): continue
        up = px.get((x, y - 1)); lf = px.get((x - 1, y))
        if up is None or up == 'O': add[(x, y)] = _mix(c, (255, 244, 222), hi)
        elif lf is None or lf == 'O': add[(x, y)] = _mix(c, (24, 20, 40), lo)
    px.update(add)
    return cv
