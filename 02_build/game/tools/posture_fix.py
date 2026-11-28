"""컷신 인물 자세 바로잡기 (2026-11-28 제작자: '허리가 굽고 걸을 때 구부정해 — 광차 위 기관사처럼 안정적으로').
측정: 오른쪽을 보는 시트에서 가슴(키 35~55%) 무게중심이 엉덩이(60~70%)보다 뒤에 있으면 골반이 앞으로 빠지고 상체가 처진 자세.
고침: 서 있는 칸마다 상체(맨 위~키 55%)를 앞으로 d칸 옮기고(목표: 가슴이 엉덩이보다 0.3칸 앞), 55~70% 구간은 d→0으로 서서히 이어 붙임.
원본은 assets_src/dir/_preposture/ 에 한 번만 보관하고, 늘 원본에서 다시 계산(여러 번 돌려도 같은 결과)."""
import json, os, shutil, sys
import numpy as np
from PIL import Image
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(G, 'assets_src', 'dir'); B = os.path.join(D, '_preposture'); os.makedirs(B, exist_ok=True)
NAMES = sys.argv[1:] or ['hero', 'hero_in', 'hero_d', 'jaemin', 'jaemin_b', 'seoyun', 'siwoo', 'soeun', 'hero_a', 'hero_ah', 'hero_a_hat', 'jaemin_a', 'seoyun_a', 'mom', 'yoon', 'no', 'ocj', 'owner']
TARGET = 0.3
for n in NAMES:
    png, js = os.path.join(D, n + '.png'), os.path.join(D, n + '.json')
    if not os.path.exists(png): continue
    bk = os.path.join(B, n + '.png')
    if not os.path.exists(bk): shutil.copyfile(png, bk)
    d = json.load(open(js)); src = np.array(Image.open(bk).convert('RGBA')); out = src.copy()
    fw, fh, H, foot = d['fw'], d['fh'], d['height'], d['foot'][1]; nf = src.shape[1] // fw; top = foot - H + 1
    y1, y2 = top + int(H * 0.55), top + int(H * 0.70); moved = []
    for i in range(nf):
        f = src[:, i * fw:(i + 1) * fw]; al = f[:, :, 3] > 127
        ys = np.nonzero(al.any(1))[0]
        if not len(ys) or ys[0] > top + 2 or ys[-1] < foot - 1: continue   # 앉은 자세·누운 자세 등은 건드리지 않음
        def cx(a, b):
            xs = np.nonzero(al[a:b])[1]; return xs.mean() if len(xs) else None
        ch, hp = cx(top + int(H * .35), top + int(H * .55)), cx(top + int(H * .60), top + int(H * .70))
        if ch is None or hp is None: continue
        dlt = int(round(TARGET - (ch - hp)))
        dlt = max(0, min(3, dlt))
        if dlt == 0: continue
        g = np.zeros_like(f)
        for y in range(fh):
            s = dlt if y < y1 else (int(round(dlt * (y2 - y) / (y2 - y1))) if y < y2 else 0)
            if s: g[y, s:] = f[y, :fw - s]
            else: g[y] = f[y]
        out[:, i * fw:(i + 1) * fw] = g; moved.append(dlt)
    Image.fromarray(out).save(png)
    print(n, f'{len(moved)}/{nf}칸 고침', (sum(moved) / len(moved) if moved else 0))
