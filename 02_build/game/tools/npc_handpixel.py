#!/usr/bin/env python3
"""char_v2: 머리·옷 색을 연출(컷신) 인물과 통일(소은 하늘색 조끼·머리띠, 서윤 갈색 머리+노란 핀+분홍 가디건, 시우 갈색 머리+노란 점퍼, 오춘자 파마+이마 돋보기, 노진수 흰 수염·눈썹).
v5 손 도트 인물(자체 제작 — 최종 후보): 노진수(어른 36칸)·권소은(어린이 29칸)·한서윤(현실, 어린이 29칸).
제한 팔레트(인물마다 10~13색), 1px 외곽선, 명암 2~3단. 글자 격자 → images/px/side/npc_<키>.png + _idle2(숨쉬기 2칸: 윗몸 1칸 내림)
얼굴창 face_<키>.png(40×40)는 tools/npc_assets.py 가 이 그림의 머리를 Scale2x 로 키워 만든다.
python3 tools/npc_handpixel.py → shots_v5/npc_handpixel_x8.png"""
import os
import numpy as np
from PIL import Image
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIDE = os.path.join(G, '..', 'images', 'px', 'side')

def hx(s): return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

NO_PAL = {'k': '#191B31', 'N': '#2C3A66', 'n': '#1F2A4C', 'H': '#4A5E94', 'G': '#E8B54A', 'g': '#A87A2C', 'S': '#F4D9B8', 's': '#E2B48E', 'B': '#F2EAD8', 'b': '#C9C2CC', 'w': '#F2EAD8', 'e': '#2A2238', 'c': '#FFF6E5'}
NO = [
    '.....kkkkkk.....',
    '...kkNNNNNNkk...',
    '..kNNHHNNNNNNk..',
    '..kNHNNGGNNNNk..',
    '.kkgggGcGgggggk.',
    '.kkkkkkkkkkkkkk.',
    '..kbbBBSSBBbbk..',
    '..kbSeSSSSeSbk..',
    '..kbSSSSSSSSbk..',
    '..kBsSSssSSsBk..',
    '..kBBbbbbbbBBk..',
    '..kBBBBssBBBBk..',
    '...kBBBbbBBBk...',
    '....kkBBBBkk....',
    '...kkkwwwwkkk...',
    '..kNNNkwwkNNNk..',
    '.kNHNNNkkNNNNNk.',
    '.kNHNNNGNNNNHNk.',
    'kNNHNNNNNNNNHNNk',
    'kNNHNNNGNNNNHNNk',
    'kNnHNNNNNNNNHnNk',
    'kNnkNNNGNNNNknNk',
    'kSskggggggggksSk',
    '.kk.kNNNNNNNk.k.',
    '....kNNNNNNNk...',
    '....kNNNkNNNk...',
    '....knNNkNNnk...',
    '....knNNkNNnk...',
    '....knNNkNNnk...',
    '....knNNkNNnk...',
    '....knNNkNNnk...',
    '....knNNkNNnk...',
    '....knNNkNNnk...',
    '....kkkkkkkkk...',
    '...kkkkkkkkkk...',
    '...kkkk..kkkkk..',
]
SO_PAL = {'k': '#2A1C24', 'h': '#6E4E4A', 'H': '#4A3438', 'U': '#9FD0F0', 'u': '#5A86C0', 'Q': '#8C6656', 'S': '#F6D2AE', 's': '#DCA382', 'e': '#2A2238', 'p': '#E9A0A0', 'Y': '#9FD0F0', 'y': '#5A86C0', 'W': '#D8EEFA', 'n': '#3A4570', 'm': '#262E52', 'w': '#F2EAD8'}
SO = [
    '....kkkkkk....',
    '...khhhhhhk...',
    '..kUUUUUUUUk..',
    '.khuuuuuuuuhk.',
    'khQkSSSSSSkhhk',
    'kHhSSSSSSSShHk',
    'kHhSeSSSSeShHk',
    '.kHSSSSSSSSHk.',
    '.kkSpSssSpSkk.',
    '..kkSSSSSSkk..',
    '...kkkwwkkk...',
    '..kYYYwwYYYk..',
    '.kYWYYYYYYWYk.',
    '.kYWYYYYYYWYk.',
    'kSYyYYYYYYyYSk',
    'kskyYYYYYYykSk',
    '.k.kyyyyyyk.k.',
    '...knnnnnnk...',
    '...knnnnnnk...',
    '...knnmmnnk...',
    '...kSSkkSSk...',
    '...kSskkSsk...',
    '...kSskkSsk...',
    '...kSskkSsk...',
    '...kSskkSsk...',
    '...kwwkkwwk...',
    '...kwwkkwwk...',
    '..kkmmkkmmkk..',
    '..kkkkkkkkkk..',
]
SY_PAL = {'k': '#1E1B2E', 'h': '#4A3438', 'H': '#2E2230', 'Q': '#6E4E4A', 'Y': '#E8B54A', 'y': '#A87A2C', 'S': '#F6D2AE', 's': '#DCA382', 'e': '#1E1B2E', 'B': '#F5D6CF', 'b': '#E0A6A6', 'L': '#FFF0EA', 'w': '#F2EAD8', 'g': '#5E6E9A', 'n': '#A86E7E', 'r': '#C98A9A'}
SY = [
    '....kkkkkk....',
    '...khhhhhhk...',
    '..khQQhhhhhk..',
    '.khQhHhhhYyhk.',
    '.khhSSSSSShhk.',
    'khhSSSSSSSShhk',
    'khHSeSSSSeSHhk',
    'khHSSSSSSSSHhk',
    'khHSrSssSrSHhk',
    'khhkSSSSSSkhhk',
    '.kh.kkwwkk.hk.',
    '..kBBBwwBBBk..',
    '.kBLBBBBBBLBk.',
    '.kBLBBBBBBLBk.',
    'kSBbBBBBBBbBSk',
    'kskbBBBBBBbkSk',
    '.k.kbbbbbbk.k.',
    '...kggggggk...',
    '...kggggggk...',
    '...kgggggggk..',
    '...kSSkkSSk...',
    '...kSskkSsk...',
    '...kSskkSsk...',
    '...kSskkSsk...',
    '...kSskkSsk...',
    '...kwwkkwwk...',
    '...kwwkkwwk...',
    '..kknnkknnkk..',
    '..kkkkkkkkkk..',
]

GR_PAL = {'k': '#231B2C', 'h': '#E9E4DC', 'H': '#ABA6AE', 'L': '#FBE3A6', 'S': '#F2C9A6', 's': '#D29C7C', 'e': '#231B2C', 'g': '#C9963E', 'P': '#7A5A8C', 'p': '#5C4270', 'Q': '#9A7AAE', 'K': '#4A5A6C', 'w': '#F2EAD8', 'B': '#E8B54A', 'b': '#A87A2C', 'm': '#3A2E3E'}
GR = [  # 오춘자 할머니(70대, 노인 34칸): char_v2 컷신과 같은 짧은 은회색 파마머리, 이마에 밀어 올린 놋쇠 돋보기, 보라 카디건, 놋쇠 추
    '...kkkkkkk....',
    '..khHhHhHhk...',
    '.khHhHhHhHhk..',
    '.khhHhhhHhhk..',
    '.khHhhhhhHhk..',
    '.kHgggHgggHk..',
    '.kHgLgSgLgHk..',
    '.kHSSSSSSSHk..',
    '.kHSeSSSeSHk..',
    '..kSSSSSSSk...',
    '..kSSsssSSk...',
    '...kkSSSkk....',
    '..kkPwwwPkk...',
    '.kPQPPwPPQPk..',
    '.kPQPPPPPQPk..',
    'kPPQPPPPPQPPk.',
    'kPpQPPPPPQpPk.',
    'kSkpPPPPPPkSkk',
    'kSkpPPPPPPkBBk',
    '.k.kpPPPPpkbBk',
    '...kKKKKKKk.k.',
    '...kKKKKKKk...',
    '...kKKKKKKKk..',
    '..kKKKKKKKKk..',
    '..kKKKKKKKKk..',
    '..kkKKKKKKkk..',
    '...kSskkSsk...',
    '...kSskkSsk...',
    '...kSskkSsk...',
    '...kSskkSsk...',
    '...kwwkkwwk...',
    '...kwwkkwwk...',
    '..kkmmkkmmkk..',
    '..kkkkkkkkkk..',
]


SW_PAL = {'k': '#1B1A2E', 'h': '#4A3438', 'H': '#6E4E4A', 'S': '#F6D2AE', 's': '#DCA382', 'e': '#1B1A2E', 'p': '#E9A0A0', 'G': '#F7C77E', 'g': '#D9944E', 'L': '#B8BCC8', 'Y': '#F7E08A', 'n': '#3A4570', 'w': '#F2EAD8', 'R': '#C8503C'}
SW = [  # 박시우(8살, 26칸): 짧은 검은 머리, 청록 후드, 가슴에 꼭 안은 작은 손전등(노란 렌즈), 빨간 운동화
    '...kkkkkkk...',
    '..khhhhhhhk..',
    '.khhhhhhhhhk.',
    '.khhHhhhhhhk.',
    'khhhhhhhhhhhk',
    'khhSShhSSShhk',
    'khSSSSSSSSShk',
    'kSSeSSSSSeSSk',
    'kSSeSSSSSeSSk',
    '.kpSSSssSSpk.',
    '..kkSSSSSkk..',
    '...kkGGGkk...',
    '..kGGGGGGGk..',
    '.kGGgLLLgGGk.',
    '.kGSYLLLYSGk.',
    '.kGSSLLLSSGk.',
    '.kgGGGGGGGgk.',
    '..kgggggggk..',
    '..knnnnnnnk..',
    '..knnnknnnk..',
    '...kSSkSSk...',
    '...kSskSsk...',
    '...kSskSsk...',
    '...kwwkwwk...',
    '..kRRRkRRRk..',
    '..kkkkkkkkk..',
]


def grid(rows, pal):
    w = len(rows[0]); assert all(len(r) == w for r in rows), [len(r) for r in rows]
    a = np.zeros((len(rows), w, 4), np.uint8)
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.': a[y, x] = hx(pal[ch])
    return a

def breathe(a, top):
    b = a.copy(); b[1:top + 1] = a[0:top]; b[0] = 0
    return np.concatenate([a, b], axis=1)

def main():
    out = []
    for key, rows, pal, top in (('npc_no', NO, NO_PAL, 22), ('npc_soeun', SO, SO_PAL, 16), ('npc_seoyun', SY, SY_PAL, 16), ('npc_granny', GR, GR_PAL, 19), ('npc_siwoo', SW, SW_PAL, 15)):
        a = grid(rows, pal)
        ys = np.nonzero(a[:, :, 3].any(1))[0]; print(key, a.shape, 'opaque h', ys[-1] - ys[0] + 1, 'colors', len(pal))
        Image.fromarray(a).save(os.path.join(SIDE, key + '.png')); Image.fromarray(breathe(a, top)).save(os.path.join(SIDE, key + '_idle2.png'))
        out.append(a)
    sh = Image.new('RGBA', (sum(x.shape[1] * 8 + 16 for x in out), 36 * 8), (110, 140, 100, 255)); x = 0
    for a in out: sh.alpha_composite(Image.fromarray(a).resize((a.shape[1] * 8, a.shape[0] * 8), Image.NEAREST), (x, 36 * 8 - a.shape[0] * 8)); x += a.shape[1] * 8 + 16
    os.makedirs(os.path.join(G, 'shots_v5'), exist_ok=True); sh.save(os.path.join(G, 'shots_v5', 'npc_handpixel_x8.png'))

# 초상이 아직 없는 철학자(플라톤·콜버그·윌리엄스·노직 등) 자리 초상 48×54: 남색 실루엣 + 액자 빛. 도감·논쟁판이 '?' 글자 대신 이것을 씀
def generic_portrait():
    W, H = 48, 54; a = np.zeros((H, W, 4), np.uint8); k, d, m, l = hx('#1E2540'), hx('#3A4A78'), hx('#4E5F92'), hx('#6E80B4')
    cx = 24
    for y in range(H):
        for x in range(W):
            hd = ((x - cx) / 11.5) ** 2 + ((y - 20) / 13) ** 2  # 머리
            sh = y >= 34 and abs(x - cx) <= 6 + (y - 34) * 1.25  # 어깨
            nk = 30 <= y < 36 and abs(x - cx) <= 5  # 목
            if hd <= 1 or sh or nk: a[y, x] = d if (x - cx) > -3 or y > 40 else m
    a[(a[:, :, 3] > 0) & (np.arange(W)[None, :] < cx - 6) & (np.arange(H)[:, None] < 30)] = l  # 빛 받는 쪽
    al = a[:, :, 3] > 0
    from scipy import ndimage
    ring = ndimage.binary_dilation(al, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~al; a[ring] = k
    out = os.path.join(G, '..', 'images', 'px', 'phil_face', 'generic.png'); Image.fromarray(a).save(out); print('generic portrait', out)


if __name__ == '__main__':
    generic_portrait()
    main()
