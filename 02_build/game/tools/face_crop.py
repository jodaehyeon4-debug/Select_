#!/usr/bin/env python3
"""철학자 얼굴 썸네일 자르기 기준 만들기 + 전수 검사.
얼굴 그림(80×90)마다: 머리 윗끝(첫 불투명 줄), 머리 가운데 x(위 30줄 불투명 칸의 가운데), 눈 높이(머리 윗끝~턱 사이 얼굴 살색 영역에서 가장 어두운 가로줄).
썸네일 자르기 = 한 변 C칸 정사각형: 위끝 = 머리 윗끝 - 2, 가운데 = 머리 가운데. 머리부터 어깨 위까지 들어감.
검사: ① 자른 칸 위·좌·우 경계줄에 불투명 칸이 닿으면 실패(머리 잘림) ② 눈 높이가 칸의 30~60% 안
→ tools/face_crop.json, shots_v3/face_thumbs.png(13명 썸네일 확대)"""
import os, json, glob
import numpy as np
from PIL import Image
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(G, '..', 'images', 'px', 'phil_face')
C = 64  # 11/29: 초상을 맨 처음 80×90 일러스트로 되돌림(64칸)
# v6(11/22): 초상은 손 도트(tools/draw_portraits.py) — 눈 높이는 그 도구가 쓴 tools/portrait_meta.json 에서 읽음(사진 축소판의 눈금 표 EYE 는 버림)
_MP = os.path.join(G, 'tools', 'portrait_meta.json')
EYE = {k: v['eye'] for k, v in (json.load(open(_MP)) if os.path.exists(_MP) else {}).items()}
_KP = os.path.join(G, 'tools', 'portrait_v5_keep.json')
KEEP = set(json.load(open(_KP))) if os.path.exists(_KP) else set()
out, report, tiles = {}, [], []
for f in sorted(glob.glob(os.path.join(D, '*.png'))):
    n = os.path.basename(f)[:-4]
    if n.endswith(('_x4', '_dense')): continue
    a = np.array(Image.open(f).convert('RGBA')); al = a[:, :, 3] > 127; H, W = al.shape
    top = int(np.nonzero(al.any(1))[0][0])
    cols = np.nonzero(al[top:top + 18].any(0))[0]; cx = int(round((cols[0] + cols[-1]) / 2))
    # 눈 높이: draw_portraits.py 가 그린 눈 줄(살색 찾기는 실루엣 자리 초상에서 IndexError 가 나서 뺌). 표에 없으면 기본 25
    eye = int(round(EYE.get(n, 25) * W / 48))
    if n in KEEP:  # 옛 초상(v5)으로 되돌린 사람: 살색 영역에서 가장 어두운 가로줄(살색 없으면 기본값 유지)
        r, g_, b = a[:, :, 0].astype(int), a[:, :, 1].astype(int), a[:, :, 2].astype(int)
        skin = al & (r > 150) & (r > g_) & (g_ > b)
        rows = [y for y in range(top + 20, min(H, top + 44)) if skin[y].sum() >= 4]
        if rows:
            lum = {y: (r[y][skin[y]] + g_[y][skin[y]] + b[y][skin[y]]).mean() for y in rows}
            eye = int(min(lum, key=lum.get))
    y0 = int(max(0, min(eye - int(C * 0.45), top - 2))); x0 = int(min(max(0, cx - C // 2), W - C))
    Cf0 = C if eye - y0 <= 0.58 * C else min(W, int(np.ceil((eye - y0) / 0.55)))  # 머리가 높은 얼굴은 칸을 조금 크게
    y00 = y0
    for Cf in range(Cf0, W + 1, 2):  # 넓은 모자·머리카락이 옆에 닿으면 칸을 2씩 키움(v5)
        x0 = int(min(max(0, cx - Cf // 2), W - Cf)); y0 = min(y00, H - Cf)
        crop = al[y0:y0 + Cf, x0:x0 + Cf]
        # 잘림 = 칸 밖에 그림이 더 있는데 경계가 그것을 끊음(원본 자체의 위끝·옆끝은 잘림 아님). 옆은 눈 아래 6줄까지(어깨는 잘려도 됨)
        fr = slice(y0, min(y0 + Cf, eye + 6))
        cutTop = y0 > 0 and al[y0 - 1, x0:x0 + Cf].any() and crop[0].any()
        cutL = x0 > 0 and (al[fr, x0] & al[fr, x0 - 1]).any()
        cutR = x0 + Cf < W and (al[fr, x0 + Cf - 1] & al[fr, x0 + Cf]).any()
        touch = bool(cutTop or cutL or cutR)
        if not touch: break
    eyePct = (eye - y0) / Cf
    ok = (not touch) and 0.30 <= eyePct <= 0.60
    out[n] = {'x': x0, 'y': y0, 'c': Cf, 'eye': eye}
    report.append((n, top, cx, eye, round(eyePct, 2), touch, ok))
    t = Image.fromarray(a).crop((x0, y0, x0 + Cf, y0 + Cf)).resize((C, C), Image.NEAREST); bg = Image.new('RGBA', (C, C), (52, 64, 106, 255)); bg.alpha_composite(t)
    tiles.append(bg.resize((C * 4, C * 4), Image.NEAREST))
MANUAL = {'duke_she': {'x': 8, 'y': 14, 'c': 64, 'eye': 44}}  # 12/01: 높은 관(모자) 때문에 눈 찾기가 위로 감 → 손으로
out.update({k: v for k, v in MANUAL.items() if k in out})
json.dump(out, open(os.path.join(G, 'tools', 'face_crop.json'), 'w'))
os.makedirs(os.path.join(G, 'shots_v5'), exist_ok=True)
sheet = Image.new('RGBA', (len(tiles) * (C * 4 + 6), C * 4), (20, 26, 43, 255))
for i, t in enumerate(tiles): sheet.alpha_composite(t, (i * (C * 4 + 6), 0))
sheet.save(os.path.join(G, 'shots_v5', 'face_thumbs.png'))
for r in report: print('%-10s top=%2d cx=%2d eye=%2d eye%%=%.2f touch=%s %s' % (r[0], r[1], r[2], r[3], r[4], r[5], 'OK' if r[6] else 'FAIL'))
print('fail', sum(1 for r in report if not r[6]))
