#!/usr/bin/env python3
"""v5 자리그림 인물·얼굴(Argon 그림이 오면 같은 키로 갈아 끼움).
스프라이트(images/px/side, 필드 1배):
  npc_no_idle2      노진수(54세 관리소장): 역장 그림(v2_p_master) → 회색 수염·구레나룻·옆머리, 놋쇠 단추, 모자 금테. 어른 키 36칸. 숨쉬기 2칸
  npc_soeun_idle2   권소은(11세): 어린이 그림(v2_v_pack) → 짙은 갈색 머리·노란 윗옷. 어린이 키 29칸. 숨쉬기 2칸
  npc_seoyun_idle2  한서윤(현실, 어린이판): v2_v_pack → 검은 머리·남색 윗옷
얼굴(images/px/face/face_<키>.png, 40×40 — 대화창 얼굴창, 화면에서 한 칸 = u):
  스프라이트 머리 둘레를 잘라 Scale2x(EPX)로 2배 → 계단 다듬기 → 1칸 외곽선. (나중에 Argon 얼굴로 교체: 같은 이름 40×40~48×48)
python3 tools/npc_assets.py → shots_v5/npc_faces_x6.png"""
import os, sys, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(G, '..', 'images', 'px')
SIDE = os.path.join(IMG, 'side'); FACE = os.path.join(IMG, 'face'); os.makedirs(FACE, exist_ok=True)


def load(n): return np.array(Image.open(os.path.join(SIDE, n + '.png')).convert('RGBA'))


def hx(s): return [int(s[i:i + 2], 16) for i in (1, 3, 5)] + [255]


def hsl(p):
    h, l, s = colorsys.rgb_to_hls(*(np.array(p[:3]) / 255.0)); return h, s, l


def recolor(a, test, newfn):
    a = a.copy()
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if a[y, x, 3] < 128: continue
            h, s, l = hsl(a[y, x])
            if test(h, s, l, x, y): a[y, x, :3] = newfn(h, s, l)[:3]
    return a


def breathe(a, top_rows):
    """숨쉬기 2칸: 둘째 칸은 윗몸(0..top_rows)을 1칸 내림(다리는 그대로)"""
    b = a.copy(); b[1:top_rows + 1] = a[0:top_rows]; b[0] = 0
    # 내려온 윗몸 아래로 비는 칸 없게: 원래 top_rows 줄과 합침
    return np.concatenate([a, b], axis=1)


def no_sprite():
    a = load('v2_p_master')
    skin = lambda p: p[3] > 0 and p[0] > 200 and p[1] > 170 and p[2] > 130 and p[0] - p[2] > 40
    G1, G2, G3 = hx('#C9C7CF'), hx('#9A97A6'), hx('#6E6A80')
    H, W = a.shape[:2]
    for y in range(H):
        for x in range(W):
            p = a[y, x]
            if 11 <= y <= 13 and skin(p): a[y, x] = G1 if (x + y) % 3 else G2           # 턱수염
            if y == 10 and skin(p) and (x <= 5 or x >= 11): a[y, x] = G2                  # 구레나룻
    for x in (6, 7, 8, 9): a[11, x] = G3 if x in (7, 8) else a[11, x]                      # 콧수염(짙은 회색 2칸)
    for y in range(6, 11):                                                                 # 옆머리: 얼굴 옆 남색 머리칸 → 회색
        for x in (3, 4, 12, 13):
            p = a[y, x]
            if p[3] > 0 and p[2] > p[0] and p.sum() < 300 and 3 < x < 13: a[y, x] = G2 if y % 2 else G3
    for y in (17, 19, 21): a[y, 9] = hx('#E8B54A')                                         # 놋쇠 단추
    for x in range(4, 13):                                                                 # 모자 테 금색 한 줄(챙 위)
        if a[5, x, 3] > 0 and a[5, x, :3].sum() < 200: a[5, x] = hx('#C9963E') if x % 2 else a[5, x]
    Image.fromarray(a).save(os.path.join(SIDE, 'npc_no.png'))
    st = breathe(a, 22); Image.fromarray(st).save(os.path.join(SIDE, 'npc_no_idle2.png'))
    return a


def kid_variant(name, hair, shirt):
    a = load('v2_v_pack')
    # 머리(분홍) → hair, 윗옷(초록) → shirt
    a = recolor(a, lambda h, s, l, x, y: (h > 0.88 or h < 0.03) and s > 0.25 and l > 0.45 and y < 14, lambda h, s, l: hx(hair[0] if l > 0.6 else hair[1]))
    a = recolor(a, lambda h, s, l, x, y: 0.2 < h < 0.45 and s > 0.1 and y >= 10, lambda h, s, l: hx(shirt[0] if l > 0.45 else shirt[1]))
    Image.fromarray(a).save(os.path.join(SIDE, name + '.png'))
    Image.fromarray(breathe(a, 17)).save(os.path.join(SIDE, name + '_idle2.png'))
    return a


def scale2x(a):
    H, W = a.shape[:2]; o = np.zeros((H * 2, W * 2, 4), np.uint8)
    g = lambda y, x: tuple(a[min(max(y, 0), H - 1), min(max(x, 0), W - 1)])
    for y in range(H):
        for x in range(W):
            P = g(y, x); A, B, C, D = g(y - 1, x), g(y, x + 1), g(y, x - 1), g(y + 1, x)
            e = [P, P, P, P]
            if C == A and C != D and A != B: e[0] = A
            if A == B and A != C and B != D: e[1] = B
            if D == C and D != B and C != A: e[2] = C
            if B == D and B != A and D != C: e[3] = D
            o[2 * y, 2 * x], o[2 * y, 2 * x + 1], o[2 * y + 1, 2 * x], o[2 * y + 1, 2 * x + 1] = e
    return o


def quant(a, thr=26):
    """비슷한 색 묶기(스프라이트 색이 1~3씩 갈라져 있어 Scale2x 가 계단을 못 찾음): 거리 thr 안의 색을 먼저 나온 색으로"""
    b = a.copy(); pal = []
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if a[y, x, 3] < 128: b[y, x] = 0; continue
            c = a[y, x, :3].astype(int)
            hit = next((q for q in pal if np.abs(q - c).sum() < thr), None)
            if hit is None: pal.append(c); hit = c
            b[y, x, :3] = hit; b[y, x, 3] = 255
    return b


def face_from(a, box, name, flip=False, size=40):
    x0, y0, x1, y1 = box
    crop = quant(a[y0:y1, x0:x1].copy())
    if flip: crop = crop[:, ::-1]
    big = scale2x(crop)
    h, w = big.shape[:2]
    cv = np.zeros((size, size, 4), np.uint8)
    ox, oy = (size - w) // 2, size - h
    sx0, sy0 = max(0, -ox), max(0, -oy)
    cv[max(0, oy):max(0, oy) + h - sy0, max(0, ox):max(0, ox) + w - sx0] = big[sy0:sy0 + size, sx0:sx0 + size][:size - max(0, oy), :size - max(0, ox)]
    al = cv[:, :, 3] > 0
    if al.any():
        cols = cv[al][:, :3].astype(int); dark = cols[np.argmin(cols.sum(1))]
        ring = ndimage.binary_dilation(al, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~al
        cv[ring, :3] = dark; cv[ring, 3] = 255
    Image.fromarray(cv).save(os.path.join(FACE, 'face_' + name + '.png'))
    return cv


def head_box(a, rows):
    """머리 둘레: 위 rows 줄의 불투명 칸 상자(+1칸 여백), 가로 18칸 이하"""
    al = a[:rows, :, 3] > 0; ys, xs = np.nonzero(al)
    x0, x1 = xs.min(), xs.max() + 1; cx = (x0 + x1) // 2
    w = min(19, x1 - x0 + 2); x0 = max(0, cx - w // 2); x1 = min(a.shape[1], x0 + w)
    return (x0, max(0, ys.min()), x1, rows)


def frame0(name, nf):
    a = load(name); fw = a.shape[1] // nf; return a[:, :fw]


def recolor_cloth(a, center, width, hue):
    def t(h, s, l, x, y):
        d = abs(h - center); d = min(d, 1 - d); return d <= width and s >= 0.12 and 0.12 <= l <= 0.92
    def f(h, s, l):
        r, g, b = colorsys.hls_to_rgb((h + hue) % 1, l, s); return [int(r * 255), int(g * 255), int(b * 255), 255]
    return recolor(a, t, f)


def main():
    # v5(최종 후보): 노진수·소은·서윤 스프라이트는 손 도트(tools/npc_handpixel.py)를 그대로 쓰고, 여기서는 얼굴창만 만든다
    no, so, sy = load('npc_no'), load('npc_soeun'), load('npc_seoyun')
    gr = load('npc_granny')
    sw = load('npc_siwoo')
    faces = []
    faces.append(face_from(no, (0, 0, 16, 18), 'no'))
    faces.append(face_from(so, head_box(so, 15), 'soeun'))
    faces.append(face_from(sy, head_box(sy, 15), 'seoyun'))
    faces.append(face_from(gr, head_box(gr, 16), 'granny'))
    faces.append(face_from(sw, head_box(sw, 11), 'siwoo'))
    pack = frame0('v2_v_pack_idle4', 4); faces.append(face_from(pack, head_box(pack, 15), 'me'))
    ball = frame0('v2_v_ball_idle4', 4); faces.append(face_from(ball, head_box(ball, 15), 'jaemin'))
    drv = load('v2_driver'); faces.append(face_from(drv, head_box(drv, 16), 'driver'))
    apr = recolor_cloth(frame0('v2_v_apron_idle4', 4), 0.88, 0.07, 0.08); faces.append(face_from(apr, head_box(apr, 17), 'mom'))
    cane = recolor_cloth(frame0('v2_v_cane_idle4', 4), 0.3, 0.08, 0.55); faces.append(face_from(cane, head_box(cane, 16), 'owner'))
    w1 = recolor_cloth(frame0('v2_w1_idle4', 4), 0.28, 0.08, 0.62); faces.append(face_from(w1, head_box(w1, 17), 'me_adult'))
    w2 = recolor_cloth(frame0('v2_w2_idle4', 4), 0.28, 0.08, 0.3); faces.append(face_from(w2, head_box(w2, 17), 'jaemin_adult'))
    nur = recolor_cloth(frame0('v2_p_nurse_idle4', 4), 0.6, 0.06, 0.08); faces.append(face_from(nur, head_box(nur, 17), 'mom_adult'))
    bas = recolor_cloth(frame0('v2_v_basket_idle4', 4), 0.9, 0.08, 0.6); faces.append(face_from(bas, head_box(bas, 17), 'seoyun_adult'))
    os.makedirs(os.path.join(G, 'shots_v5'), exist_ok=True)
    sh = Image.new('RGBA', (len(faces) * 252 + 300, 252), (36, 44, 70, 255))
    for i, f in enumerate(faces): sh.alpha_composite(Image.fromarray(f).resize((240, 240), Image.NEAREST), (i * 252, 6))
    for i, s in enumerate([no, so, sy]): sh.alpha_composite(Image.fromarray(s).resize((s.shape[1] * 6, s.shape[0] * 6), Image.NEAREST), (len(faces) * 252 + i * 100, 30))
    sh.save(os.path.join(G, 'shots_v5', 'npc_faces_x6.png'))
    print('npc_no', no.shape, 'soeun', so.shape, 'faces', len(faces))


# ── char_v2: 얼굴창을 연출(컷신) 인물 시트의 새 얼굴에서 바로 만든다 — 머리 모양·색·수염·기관사 모자 금줄이 컷신과 똑같다.
# 시트(assets_src/dir/<시트>.png)의 지정 프레임(대개 idle 0, 엄마는 눈 뜬 talk 1)에서 머리+어깨 18칸 정사각을 잘라 Scale2x → 40×40(아래 맞춤) + 1칸 외곽선.
DIRA = os.path.join(G, 'assets_src', 'dir')
DIR_FACES = {  # 얼굴 키 → (시트, 애니)
    'me': ('hero', 'idle'), 'driver': ('hero_d', 'idle'), 'jaemin': ('jaemin', 'idle'), 'seoyun': ('seoyun', 'idle'),
    'soeun': ('soeun', 'idle'), 'siwoo': ('siwoo', 'idle'), 'no': ('no', 'idle'), 'mom': ('mom', 'talk', 1), 'owner': ('owner', 'idle'),
    'granny': ('ocj', 'idle'), 'me_adult': ('hero_a', 'idle'), 'driver_adult': ('hero_a_hat', 'idle'), 'jaemin_adult': ('jaemin_a', 'idle'),
    'seoyun_adult': ('seoyun_a', 'idle'), 'mom_adult': ('yoon', 'idle'),
}


def dir_face(key, sheet, anim, k=0, size=40, C=18):
    import json
    m = json.load(open(os.path.join(DIRA, sheet + '.json'))); im = np.array(Image.open(os.path.join(DIRA, sheet + '.png')).convert('RGBA'))
    fw, fh = m['fw'], m['fh']; i = m['anims'][anim]['from'] + k; a = im[:, i * fw:(i + 1) * fw]
    al = a[:, :, 3] > 0; top = int(np.nonzero(al.any(1))[0][0])
    cols = np.nonzero(al[top:top + 10].any(0))[0]; cx = (int(cols[0]) + int(cols[-1]) + 1) // 2
    x0 = max(0, min(fw - C, cx - C // 2)); y0 = max(0, top - 1)
    crop = a[y0:y0 + C, x0:x0 + C].copy()
    big = scale2x(crop); h, w = big.shape[:2]
    cv = np.zeros((size, size, 4), np.uint8); ox = (size - w) // 2; oy = size - h
    cv[oy:oy + h, ox:ox + w] = big
    Image.fromarray(cv).save(os.path.join(FACE, 'face_' + key + '.png'))   # 시트에 외곽선이 이미 있어 Scale2x 뒤 2칸 테 — 더 두르지 않음
    return cv


def dir_faces():
    out = [dir_face(k, *v) for k, v in DIR_FACES.items()]
    sh = Image.new('RGBA', (len(out) * 168, 168), (36, 44, 70, 255))
    for i, f in enumerate(out): sh.alpha_composite(Image.fromarray(f).resize((160, 160), Image.NEAREST), (i * 168 + 4, 4))
    os.makedirs(os.path.join(G, 'shots_review', 'char_v2'), exist_ok=True); sh.save(os.path.join(G, 'shots_review', 'char_v2', 'faces_x4.png'))
    print('dir faces', len(out))


if __name__ == '__main__':
    main()
    dir_faces()   # char_v2: 컷신 얼굴로 덮어씀(옛 v2 자리그림 얼굴 대신)
