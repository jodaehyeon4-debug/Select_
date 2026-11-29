#!/usr/bin/env python3
"""철학자 얼굴 → 도감 액자 규격(80×90, 2배 촘촘 = dalbi_face와 같은 크기)  px/phil_face/<id>.png
입력: px/phil/<id>.png(변환본, 있으면 그대로) → 없으면 raw/phil/<id>.(png|jpg)를 pixfix(--key auto --outline 28색)로.
- 워터마크 별 등 작은 떨어진 덩어리(30칸 미만) 지움
- 80×90보다 크면 칸마다 대표색(run_block)으로 줄여 맞춤, 아래 가운데 정렬
python3 make_phil.py"""
import sys, os, glob, subprocess, tempfile
# v6(11/22): 초상은 손 도트 tools/draw_portraits.py 가 코드로 그린다(원본 사진 raw/phil·raw/argue 를 더는 읽지 않음).
# 옛 사진 축소판(portrait_px.py, v5)은 images/px/phil_face_v5/·phil_argue_v5/ 에 보관. 그리는 도구가 초상보다 새로우면 다시 그림.
_G = os.path.dirname(os.path.abspath(__file__)); _I = os.path.join(_G, "..", "..", "images")
_out = glob.glob(os.path.join(_I, "px", "phil_face", "*.png")) + glob.glob(os.path.join(_I, "px", "phil_argue", "*.png"))
_meta = os.path.join(_G, "portrait_meta.json")
if not _out or not os.path.exists(_meta) or os.path.getmtime(os.path.join(_G, "draw_portraits.py")) > min(map(os.path.getmtime, _out + [_meta])):
    subprocess.run([sys.executable, os.path.join(_G, "draw_portraits.py")], check=True, stdout=subprocess.DEVNULL)
# 제작자 결정(11/29): 철학자 초상은 맨 처음 일러스트(11/19 원화 → 80×90 도트, _v1)로 되돌림. 원화가 없던 11명만 손 도트(48×54)를 80×90으로 키워 씀.
import shutil, json as _json
from PIL import Image as _Im
_keep = []
for _sub in ("phil_face", "phil_argue"):
    _v1 = os.path.join(_I, "px", _sub + "_v1")
    if os.path.isdir(_v1):
        for _f in os.listdir(_v1):
            if _f.endswith(".png"):
                shutil.copyfile(os.path.join(_v1, _f), os.path.join(_I, "px", _sub, _f))
                if _sub == "phil_face": _keep.append(_f[:-4])
    _d = os.path.join(_I, "px", _sub)
    for _f in os.listdir(_d):
        if not _f.endswith(".png"): continue
        _p = os.path.join(_d, _f); _a = _Im.open(_p).convert("RGBA")
        if _a.size[0] < 70:  # 손 도트(48×54) → 80×90(아래 가운데, 가장 가까운 칸)
            _b = _a.resize((80, 90), _Im.NEAREST); _b.save(_p)
_json.dump(sorted(_keep), open(os.path.join(_G, "portrait_v5_keep.json"), "w"))
sys.exit(0)
sys.path.insert(0, '/home/claude/pixtools')
import numpy as np
from PIL import Image
from scipy import ndimage
import pixfix
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'images')
RAW, PXD, OUT = os.path.join(IMG, 'raw', 'phil'), os.path.join(IMG, 'px', 'phil'), os.path.join(IMG, 'px', 'phil_face')
os.makedirs(OUT, exist_ok=True)
TW, TH = 80, 90
ids = sorted({os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(RAW, '*.*'))})
for pid in ids:
    src = os.path.join(PXD, pid + '.png')
    raws = [f for f in glob.glob(os.path.join(RAW, pid + '.*'))]
    if not os.path.exists(src):
        tmp = os.path.join(tempfile.gettempdir(), 'phil_' + pid)
        subprocess.run([sys.executable, '/home/claude/pixtools/pixfix.py', raws[0], '-o', tmp, '--key', 'auto', '--outline', '--colors', '28'], check=True, capture_output=True)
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
