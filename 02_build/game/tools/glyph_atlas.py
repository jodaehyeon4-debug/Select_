#!/usr/bin/env python3
"""빌드 때 갈무리11(보통·굵게) BDF 비트맵에서 글자 아틀라스를 만든다 — 실행 중 글꼴 래스터(기기마다 굵힘이 달라 'ㅐ' 틈이 메워짐)를 없앰.
모으는 글자: KS X 1001 한글 2,350자 + ASCII + 게임 데이터·소스의 모든 글자. 보통 굵기에 없는 글자가 있으면 실패(목록 출력).
굵게에 없는 글자는 보통 굵기로 대신(표에 표시).
출력: glyphs.png(흰 칸 = 글자, 불투명 1비트), glyphs.json {"R": {ch: [x, y, adv]}, "B": {...}, "h": 15}
칸 = 너비 adv × 높이 15, 기준선 12(기존 화면 배치와 같음)."""
import sys, os, json, re
from PIL import Image
BDF = '/home/claude/pixtools/galmuri/dist/'
def load(path):
    g = {}; cur = None
    with open(path, encoding='utf-8', errors='ignore') as f:
        for line in f:
            p = line.split()
            if not p: continue
            if p[0] == 'ENCODING': cur = {'cp': int(p[1])}
            elif p[0] == 'DWIDTH' and cur is not None: cur['adv'] = int(p[1])
            elif p[0] == 'BBX' and cur is not None: cur['bbx'] = list(map(int, p[1:5]))
            elif p[0] == 'BITMAP' and cur is not None: cur['rows'] = []
            elif p[0] == 'ENDCHAR' and cur is not None: g[cur['cp']] = cur; cur = None
            elif cur is not None and 'rows' in cur: cur['rows'].append(p[0])
    return g
def main(out, srcs):
    R, B = load(BDF + 'Galmuri11.bdf'), load(BDF + 'Galmuri11-Bold.bdf')
    chars = set(chr(c) for c in range(32, 127))
    for hi in range(0xB0, 0xC9):
        for lo in range(0xA1, 0xFF):
            try: chars.add(bytes([hi, lo]).decode('cp949'))
            except Exception: pass
    for s in srcs:
        txt = open(s, encoding='utf-8').read()
        chars.update(ch for ch in txt if ord(ch) >= 32 and not ch.isspace() or ch == ' ')
    chars = sorted(c for c in chars if ord(c) < 0x10000 and (ord(c) >= 32))
    missing = [c for c in chars if ord(c) not in R]
    # 소스 안의 기호·이모지처럼 화면에 안 나오는 글자는 경고만(데이터 글은 0이어야 함)
    H = 15; base = 12; W = 1024
    sheet = Image.new('LA', (W, 4096)); x = y = 0; tab = {'R': {}, 'B': {}, 'h': H, 'boldFallback': []}
    def put(g, key, ch):
        nonlocal x, y
        adv = max(1, g['adv']); bw, bh, bx, by = g['bbx']
        if x + adv > W: x = 0; y += H
        for r, hexrow in enumerate(g['rows']):
            bits = int(hexrow, 16); nb = len(hexrow) * 4
            for cx in range(bw):
                if bits >> (nb - 1 - cx) & 1:
                    px_, py_ = x + bx + cx, y + base - by - bh + r
                    if 0 <= px_ - x < adv + 2 and 0 <= py_ - y < H: sheet.putpixel((min(W - 1, px_), py_), (255, 255))
        tab[key][ch] = [x, y, adv]; x += adv + 1
    for ch in chars:
        if ord(ch) not in R: continue
        put(R[ord(ch)], 'R', ch)
        if ord(ch) in B: put(B[ord(ch)], 'B', ch)
        else: tab['boldFallback'].append(ch)
    sheet = sheet.crop((0, 0, W, y + H))
    sheet.save(out + '.png', optimize=True)
    json.dump(tab, open(out + '.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print('글자 아틀라스: 보통 %d자, 굵게 %d자(굵게 없음 %d자 → 보통으로), %dx%d' % (len(tab['R']), len(tab['B']), len(tab['boldFallback']), W, y + H))
    if missing: print('보통 굵기에 없는 글자(%d): %s' % (len(missing), ''.join(missing[:80])))
    return missing
if __name__ == '__main__':
    miss = main(sys.argv[1], sys.argv[2:])
