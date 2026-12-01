#!/usr/bin/env python3
"""12/01: 원화가 없던 철학자(Higgsfield nano_banana_pro, 원화 4장 화풍 참고) raw/phil_new/<id>.png → 원화와 같은 변환(pixfix 28색·외곽선, 80×90 아래 가운데) → px/phil_face_v1/<id>.png
make_phil.py 가 빌드 때 _v1 을 phil_face 로 복원한다. 사용: python3 tools/phil_new.py"""
import os, sys, glob, subprocess, tempfile

sys.path.insert(0, '/home/claude/pixtools')
import numpy as np
from PIL import Image
from scipy import ndimage
import pixfix
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'images')
RAW, PXD, OUT = os.path.join(IMG, 'raw', 'phil_new'), os.path.join(IMG, 'px', 'phil_new_px'), os.path.join(IMG, 'px', 'phil_face_v1')
os.makedirs(OUT, exist_ok=True)
TW, TH = 80, 90
ids = sorted({os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(RAW, '*.*'))})
for pid in ids:
    src = os.path.join(PXD, pid + '.png')
    raws = [f for f in glob.glob(os.path.join(RAW, pid + '.*'))]
    if not os.path.exists(src):
        tmp = os.path.join(tempfile.gettempdir(), 'phil_' + pid)
        subprocess.run([sys.executable, '/home/claude/pixtools/pixfix.py', raws[0], '-o', tmp, '--key', '#FF00FF', '--tol', '70', '--outline', '--colors', '28'], check=True, capture_output=True)
        src = tmp + '.png'
    out = os.path.join(OUT, pid + '.png')
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(src): continue
    a = np.array(Image.open(src).convert('RGBA'))
    lab, n = ndimage.label(a[:, :, 3] > 0)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        for i, sz in enumerate(sizes, 1):
            if sz < 30: a[lab == i, 3] = 0
    # 워터마크 별 잔여(오른쪽 아래 모서리의 밝은 분홍 1~3칸 덩어리) → 이웃 옷 색으로 덮음
    H0, W0 = a.shape[:2]; rgb = a[:, :, :3].astype(int)
    light = (a[:, :, 3] > 0) & (((rgb[:, :, 0] > 185) & (rgb.mean(2) > 140)) | ((rgb[:, :, 0] - rgb[:, :, 1] > 30) & (rgb[:, :, 2] - rgb[:, :, 1] > 10)))
    reg = np.zeros_like(light); reg[int(H0 * 0.78):, int(W0 * 0.8):] = True
    lab2, n2 = ndimage.label(light & reg)
    for i in range(1, n2 + 1):
        ys, xs = np.where(lab2 == i)
        if len(ys) <= 12:
            for y, x in zip(ys, xs):
                nb = [a[yy, xx] for yy, xx in ((y, x - 2), (y, x + 2), (y - 2, x), (y + 2, x), (y, x - 3)) if 0 <= yy < H0 and 0 <= xx < W0 and a[yy, xx, 3] > 0 and not light[yy, xx]]
                edge = any(not (0 <= yy < H0 and 0 <= xx < W0) or a[yy, xx, 3] == 0 for yy, xx in ((y, x + 1), (y + 1, x), (y - 1, x), (y, x - 1)))
                if nb and not edge: a[y, x] = nb[0]
                else: a[y, x, 3] = 0
            print('  watermark', pid, len(ys), 'px at', int(xs.mean()), int(ys.mean()))
    lab3, n3 = ndimage.label(a[:, :, 3] > 0)  # 지운 뒤 떨어져 남은 작은 점도 정리
    if n3 > 1:
        for i, sz in enumerate(ndimage.sum(np.ones_like(lab3), lab3, range(1, n3 + 1)), 1):
            if sz < 30: a[lab3 == i, 3] = 0
    im = Image.fromarray(a, 'RGBA'); im = im.crop(im.getbbox()); w, h = im.size
    if w > TW or h > TH:
        r = min(TW / w, TH / h); im = pixfix.run_block(im, max(1, round(w * r)), max(1, round(h * r)), line_weight=1.6); w, h = im.size
    canvas = Image.new('RGBA', (TW, TH)); canvas.alpha_composite(im, ((TW - w) // 2, TH - h))
    canvas.save(out); canvas.resize((TW * 4, TH * 4), Image.NEAREST).save(os.path.join(OUT, pid + '_x4.png'))
    print(pid, 'from', os.path.basename(src), '->', (w, h), 'removed blobs' if n > 1 else '')
