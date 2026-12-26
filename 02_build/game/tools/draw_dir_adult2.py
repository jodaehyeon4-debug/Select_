#!/usr/bin/env python3
"""어른판 1→2 회사 탕비실 배경(bg_pantry) — 아침, 블라인드 창, 정수기, 찬장(원두 유리병 자리), 커피머신·싱크대, 작은 식탁(식탁보).
배치는 어린이 아침 부엌(bg_kit_morning)과 같은 자리(식탁 x 175~240 · 찬장 x 270~ · 발 줄 150) → 깨진 병·컵·식탁보 소품 자리를 그대로 씀."""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas
from draw_dir_bg import _mix
from draw_dir_bg import grad, disc, bay, H, OUT
from draw_dir_bg2 import save as save_bg

P = {'w0': '#9AA6B8', 'w1': '#B4BECC', 'w2': '#CCD4DE', 'w3': '#E2E7EE', 'tr': '#7E8AA0', 'fl0': '#6E7486', 'fl1': '#808698', 'fl2': '#949AAC',
     'cb0': '#8A6A50', 'cb1': '#A8845E', 'cb2': '#C29C74', 'ct': '#D8D4CC', 'ct0': '#A8A49C', 'mt': '#5A6070', 'mt1': '#7A8090', 'bk': '#2E2C3A',
     'gl': '#BFE3F2', 'gl0': '#7FB0D8', 'sun': '#FBE3A6', 'red': '#C25B4E', 'grn': '#7FA67A', 'tb': '#B48A5E', 'tb0': '#8A6440', 'O': '#1E1A2E'}


def pantry():
    W = 384; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [P['w2'], P['w2'], P['w1'], P['w1']])
    cv.rect(0, 0, W, 8, P['w0']); cv.hline(0, W - 1, 8, P['tr'])
    cv.rect(0, 118, W, 32, P['w1']); cv.hline(0, W - 1, 118, P['tr'])                       # 허리 판
    # 블라인드 창(x 60~120)
    cv.rect(58, 30, 64, 50, P['tr']); cv.rect(60, 32, 60, 46, P['gl'])
    for y in range(32, 78, 3): cv.hline(60, 119, y, P['w3'])
    cv.vline(90, 32, 77, P['tr'])
    # 정수기(x 18~34)
    cv.rect(18, 104, 16, 46, P['w3']); cv.rect(20, 84, 12, 20, P['gl0']); cv.rect(21, 85, 10, 18, P['gl']); cv.rect(22, 116, 3, 2, P['red']); cv.rect(28, 116, 3, 2, '#5A86C0')
    cv.rect(18, 104, 16, 1, P['ct0'])
    # 게시 메모판
    cv.rect(140, 44, 26, 18, P['cb1']); cv.rect(142, 46, 8, 6, P['w3']); cv.rect(152, 48, 9, 7, '#F7C77E'); cv.rect(144, 54, 7, 5, '#9FD0F0')
    # 벽시계
    disc(cv, 200, 30, 6, P['w3']); cv.put(200, 26, P['bk']); cv.vline(200, 26, 30, P['bk']); cv.hline(200, 203, 30, P['bk'])
    # 위 찬장(x 270~384, y 30~66) + 원두 유리병 자리(선반 위 y 66)
    cv.rect(270, 30, 114, 36, P['cb1'])
    for x in (270, 308, 346): cv.rect(x + 2, 32, 34, 32, P['cb2']); cv.put(x + 30, 48, P['cb0'])
    cv.hline(270, 383, 66, P['cb0'])
    # 아래 조리대 + 싱크 + 커피머신
    cv.rect(270, 120, 114, 30, P['cb1']); cv.rect(268, 116, 116, 4, P['ct']); cv.hline(268, 383, 116, P['w3'])
    for x in (272, 310, 348): cv.rect(x, 123, 34, 25, P['cb2']); cv.put(x + 17, 128, P['cb0'])
    cv.rect(300, 112, 26, 4, P['mt1']); cv.vline(318, 104, 112, P['mt'])                     # 싱크·수전
    cv.rect(340, 96, 18, 20, P['bk']); cv.rect(342, 98, 14, 6, P['mt']); cv.rect(345, 107, 8, 6, P['mt1']); cv.put(354, 100, P['red'])   # 커피머신
    # 작은 식탁(x 175~240, 윗면 y 126)
    cv.rect(172, 126, 70, 3, P['tb']); cv.hline(172, 241, 126, P['cb2']); cv.vline(176, 129, 149, P['tb0']); cv.vline(237, 129, 149, P['tb0'])
    cv.rect(190, 122, 5, 4, P['w3']); cv.rect(214, 123, 12, 3, P['w3'])                    # 컵·출력물
    # 바닥(밝은 회색 타일)
    for y in range(150, H):
        for x in range(W):
            c = P['fl1'] if ((x // 16) + (y // 10)) % 2 else P['fl2']
            if y % 10 == 0 or x % 16 == 0: c = P['fl0']
            cv.put(x, y, c)
    # 창 햇빛 띠(바닥 쪽)
    for y in range(78, 150):
        k = (y - 78) / 72; a0 = int(60 + k * 50); a1 = int(120 + k * 70)
        for x in range(a0, a1):
            cv.put(x, y, _mix(cv.get(x, y) or P['sun'], P['sun'], 0.32))
    return cv


if __name__ == '__main__':
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    save_bg('bg_pantry', pantry(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('adult2 art ok')
