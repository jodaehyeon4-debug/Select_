#!/usr/bin/env python3
"""어른판 3→4 현실(real.b34.* 어른판) + cut.4 어른판 도트 — 마무리 담당.
배경: bg_cut4_desk_a(어두운 사무실 책상 위 검은 수첩 + 닳은 지우개) · bg_pantry_door(목요일 저녁 반쯤 꺼진 사무실 복도, 손가락 두 마디 열린 탕비실 문).
축척: 발 줄 y 150, 어른 36 · 문 54(y 96~150)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas
from draw_dir_bg import grad, bay, H, OUT
from draw_dir_bg2 import save as save_bg
import draw_dir_b34 as B


def cut4_desk_a():
    """어린이판 책상 클로즈업과 같은 구도 — 수첩만 검은 표지·회백 속지, 책상은 회색 사무용 상판."""
    keep = dict(B.DK)
    B.DK.update({'y0': '#2A2630', 'y1': '#3A3642', 'y2': '#9C96A0', 'w0': '#2E2C34', 'w1': '#3A3842', 'w2': '#4A4852', 'g0': '#5A5862'})
    try:
        cv = B.cut4_desk()
    finally:
        B.DK.clear(); B.DK.update(keep)
    # 검은 표지 가장자리(펼친 속지 바깥으로 보이는 하드커버)
    nx, ny, nw, nh = 120, 100, 104, 58
    cv.hline(nx - 1, nx + nw, ny - 1, '#1E1A24'); cv.hline(nx - 1, nx + nw, ny + nh, '#1E1A24')
    cv.vline(nx - 1, ny - 1, ny + nh, '#1E1A24'); cv.vline(nx + nw, ny - 1, ny + nh, '#1E1A24')
    return cv


OH = {'h0': '#1A1E2C', 'h1': '#222838', 'h2': '#2C3346', 'h3': '#3A4258', 'f0': '#20242F', 'f1': '#262B37',
      'k0': '#C99A5A', 'k1': '#E3B872', 'k2': '#F4D294', 'k3': '#FBE3A6', 'dr': '#4A5064', 'dr1': '#5C6378', 'gl': '#7F8AA6',
      'tube': '#E8EEF6', 'tube0': '#4A5068', 'bd': '#5A4A3A', 'pp': '#C8C2B4'}


def pantry_door():
    W = 384; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [OH['h0'], OH['h1'], OH['h2']])
    for x in range(0, W, 48): cv.vline(x, 24, 149, OH['h1'])                              # 벽 패널 이음
    cv.hline(0, W - 1, 22, OH['h3']); cv.hline(0, W - 1, 23, OH['h1'])                       # 천장 몰딩
    # 천장 형광등 — 절반만 켜짐(왼쪽 둘 꺼짐, 오른쪽 하나 켜짐)
    for i, x in enumerate((40, 140, 300)):
        on = i == 2
        cv.rect(x, 12, 40, 4, OH['tube'] if on else OH['tube0']); cv.hline(x, x + 39, 16, OH['h3'])
        if on:
            for y in range(17, 60):
                for xx in range(x - 10, x + 50):
                    if bay(xx, y) < 0.22 - (y - 17) * 0.005: cv.put(xx, y, OH['h3'])
    # 게시판(공지 종이 세 장)
    cv.rect(62, 62, 46, 30, OH['bd']); cv.rect(64, 64, 42, 26, '#6E5C48')
    for (x, y, w, h) in ((67, 66, 12, 15), (82, 68, 10, 12), (95, 66, 9, 16)):
        cv.rect(x, y, w, h, OH['pp']); cv.hline(x + 2, x + w - 3, y + 4, '#8E8A80'); cv.hline(x + 2, x + w - 3, y + 7, '#8E8A80')
    # 정수기 실루엣(복도 끝)
    cv.rect(24, 108, 12, 42, '#3C4458'); cv.rect(25, 94, 10, 14, '#4E6A8A'); cv.hline(25, 34, 94, '#6E8AA8'); cv.put(28, 116, '#C9666C'); cv.put(31, 116, '#6E9AE0')
    cv.hline(0, W - 1, 140, OH['h3']); cv.hline(0, W - 1, 141, OH['h1'])                     # 걸레받이
    # 탕비실 문틀(x 214~268, 문 54칸 = y 96~150) — 문틈으로 노란 실내등
    dx0, dx1, dt = 214, 268, 96
    cv.rect(dx0 - 3, dt - 3, dx1 - dx0 + 6, 3, OH['dr1']); cv.vline(dx0 - 3, dt - 3, 149, OH['dr1']); cv.vline(dx1 + 2, dt - 3, 149, OH['dr1'])
    cv.rect(dx0 + 6, dt - 12, 42, 7, '#2E3448'); cv.rect(dx0 + 8, dt - 11, 38, 5, '#C3CEDF')   # 문패 「탕비실」 자리(글자 대신 무늬)
    for x in range(dx0 + 11, dx0 + 44, 6): cv.rect(x, dt - 10, 3, 3, '#4A5068')
    grad(cv, dx0, dt, dx1 - dx0 + 2, 54, [OH['k2'], OH['k1'], OH['k0']])
    cv.rect(dx0, dt + 6, dx1 - dx0 + 2, 2, OH['k3'])
    cv.rect(dx0 + 2, dt + 10, 22, 14, '#9EB8D8'); cv.rect(dx0 + 3, dt + 11, 20, 12, '#5A6E92')  # 안쪽 창(저녁 하늘)
    cv.rect(dx0 + 2, dt + 32, 36, 3, '#E9E4DC'); cv.rect(dx0 + 4, dt + 35, 2, 19, '#8A7E70')    # 싱크대 모서리
    # 문짝: 손가락 두 마디만 열림 → 틈 x 214~234
    for x in range(232, dx1 + 2):
        k = (x - 232) / (dx1 + 2 - 232)
        top = dt + int(2 * (1 - k)); bot = 149 - int(2 * (1 - k))
        for y in range(top, bot + 1): cv.put(x, y, OH['dr'] if x > 234 else OH['dr1'])
    cv.rect(240, dt + 14, 8, 12, OH['gl']); cv.rect(241, dt + 15, 6, 10, '#5A6378')               # 문 위 작은 유리창
    cv.put(237, 124, OH['k0']); cv.put(238, 124, OH['k1'])                                         # 손잡이
    for y in range(150, H):
        for x in range(W):
            c = OH['f1'] if (x // 24 + y // 12) % 2 else OH['f0']
            cv.put(x, y, c)
    for y in range(150, H):   # 문틈 빛이 바닥에 길게(디더)
        k = (y - 150) / (H - 150)
        a0, a1 = 214 - int(k * 36), 234 - int(k * 14)
        for x in range(a0, a1):
            if bay(x, y) < 0.55 - k * 0.4: cv.put(x, y, '#5A4E3E' if bay(x, y) > 0.2 else '#7E6646')
    return cv


def main():
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    save_bg('bg_cut4_desk_a', cut4_desk_a(), 1, meta)
    save_bg('bg_pantry_door', pantry_door(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('b34 adult art ok')


if __name__ == '__main__':
    main()
