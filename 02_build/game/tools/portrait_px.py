#!/usr/bin/env python3
"""초상 도트 다시 찍기(v5): 원본(Argon 1024px)에서 한 번에 목표 칸으로 → '찍은 도트' 밀도.
- 철학자 초상 raw/phil/<id>.(png|jpg) → px/phil_face/<id>.png
- 논쟁 표정 초상 raw/argue/<id>.jpg   → px/phil_argue/<id>.png
규칙: 캔버스 48×54(게임 얼굴창과 같은 밀도: 화면에서 한 칸 = 대화창 얼굴창 한 칸 u 이상으로만 그림)
  ① 마젠타 배경 지우기(원본 크기에서) ② 작은 떨어진 덩어리(워터마크 별) 지우기 ③ 몸 상자 자르기
  ④ pixfix.run_block 으로 목표 칸에 한 번만 축소(두 번 축소 없음) ⑤ 팔레트 20색 ⑥ 외톨이 칸 정리 ⑦ 바깥 1칸 색 외곽선
옛 80×90 판은 px/phil_face_v4/·px/phil_argue_v4/ 에 보관(전후 비교 시트용).
python3 tools/portrait_px.py  → 비교 시트 shots_v5/portrait_compare_x4.png"""
import os, sys, glob, shutil, json
sys.path.insert(0, '/home/claude/pixtools')
import numpy as np
from PIL import Image
from scipy import ndimage
import pixfix

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(G, '..', 'images')
TW, TH = 48, 54
COLORS = 20


def outline(im):
    """바깥 1칸 외곽선: 팔레트에서 가장 어두운 색 하나(새 색을 만들지 않음 → 색 수 그대로)"""
    a = np.array(im); al = a[:, :, 3] > 0
    cols = a[al][:, :3].astype(int); dark = cols[np.argmin(cols.sum(1))]
    ring = ndimage.binary_dilation(al, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~al
    a[ring, :3] = dark; a[ring, 3] = 255
    return Image.fromarray(a, 'RGBA')


def convert(src):
    im = Image.open(src).convert('RGB')
    keyed, kc = pixfix.key_background(im, 'auto', tol=60)
    a = np.array(keyed)
    al = a[:, :, 3] > 0
    lab, n = ndimage.label(al)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        big = sizes.max()
        for i, sz in enumerate(sizes, 1):
            if sz < big * 0.02: a[lab == i, 3] = 0
    # 원본 오른쪽 아래 귀퉁이 반짝이(워터마크) — 몸에 붙은 경우도 있어 귀퉁이 밝은 분홍 칸만 지움
    H, W = a.shape[:2]; rgb = a[:, :, :3].astype(int)
    corner = np.zeros((H, W), bool); corner[int(H * 0.85):, int(W * 0.85):] = True
    pinkish = (rgb[:, :, 0] > 180) & (rgb[:, :, 2] > 150) & (rgb[:, :, 1] < 200) & ((rgb[:, :, 0] - rgb[:, :, 1]) > 40)
    a[corner & pinkish, 3] = 0
    im = Image.fromarray(a, 'RGBA'); im = im.crop(im.getbbox())
    w, h = im.size
    r = min((TW - 2) / w, (TH - 1) / h)
    tw, th = max(1, round(w * r)), max(1, round(h * r))
    sm = pixfix.run_block(im, tw, th, line_weight=1.2)
    sm = pixfix.quantize(sm, COLORS)
    sm = pixfix.clean_orphans(sm)
    canvas = Image.new('RGBA', (TW, TH)); canvas.alpha_composite(sm, ((TW - tw) // 2, TH - th))
    canvas = outline(canvas)
    # 떨어진 1~3칸 점 정리
    a = np.array(canvas); lab, n = ndimage.label(a[:, :, 3] > 0)
    if n > 1:
        for i, sz in enumerate(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)), 1):
            if sz < 6: a[lab == i, 3] = 0
    return Image.fromarray(a, 'RGBA')


def main():
    jobs = []
    for f in sorted(glob.glob(os.path.join(IMG, 'raw', 'phil', '*.*'))):
        jobs.append((f, 'phil_face', os.path.splitext(os.path.basename(f))[0]))
    for f in sorted(glob.glob(os.path.join(IMG, 'raw', 'argue', '*.jpg'))):
        jobs.append((f, 'phil_argue', os.path.splitext(os.path.basename(f))[0]))
    pairs = []
    for src, sub, pid in jobs:
        od = os.path.join(IMG, 'px', sub); bd = os.path.join(IMG, 'px', sub + '_v4'); os.makedirs(bd, exist_ok=True)
        out = os.path.join(od, pid + '.png'); bak = os.path.join(bd, pid + '.png')
        if os.path.exists(out) and not os.path.exists(bak):
            old = Image.open(out)
            if old.size == (80, 90): shutil.copy(out, bak)
        im = convert(src)
        im.save(out)
        x4 = os.path.join(od, pid + '_x4.png')
        if os.path.exists(x4): os.remove(x4)
        ncol = len(set(map(tuple, np.array(im).reshape(-1, 4)[np.array(im).reshape(-1, 4)[:, 3] > 0].tolist())))
        print('%-11s %-9s -> %s  colors=%d' % (sub, pid, im.size, ncol))
        pairs.append((sub + ':' + pid, bak if os.path.exists(bak) else None, im))
    # 전후 비교 시트(같은 화면 크기로: 옛 80×90 ×4 / 새 48×54 ×(4×80/48≈6.67 → 정수 6·7 대신 같은 높이 비교를 위해 ×6))
    os.makedirs(os.path.join(G, 'shots_v5'), exist_ok=True)
    cw, ch = 80 * 4, 90 * 4
    sheet = Image.new('RGBA', (len(pairs) * (cw + 8), 2 * ch + 8), (28, 34, 56, 255))
    for i, (nm, bak, new) in enumerate(pairs):
        x = i * (cw + 8)
        if bak:
            o = Image.open(bak).convert('RGBA').resize((cw, ch), Image.NEAREST); sheet.alpha_composite(o, (x, 0))
        n6 = new.resize((TW * 6, TH * 6), Image.NEAREST); sheet.alpha_composite(n6, (x + (cw - TW * 6) // 2, ch + 8 + (ch - TH * 6)))
    # 둘로 나눠 저장(너무 넓지 않게)
    half = (len(pairs) + 1) // 2
    a = sheet.crop((0, 0, half * (cw + 8), sheet.height)); b = sheet.crop((half * (cw + 8), 0, sheet.width, sheet.height))
    a.save(os.path.join(G, 'shots_v5', 'portrait_compare_x4_a.png')); b.save(os.path.join(G, 'shots_v5', 'portrait_compare_x4_b.png'))


if __name__ == '__main__':
    main()
