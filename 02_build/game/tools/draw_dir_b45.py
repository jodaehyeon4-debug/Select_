#!/usr/bin/env python3
"""4→5 현실(real.b45.*) 소품 — 혼자 남은 큰 전지를 돌돌 말기(5칸: 펼침 → 끝이 말림 → 반 말림 → 거의 → 통처럼 말림).
40×10, 바닥 = 책상 윗면(y 9). Claude 손 도트."""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
from draw_dir_bg import OUT

META = json.load(open(os.path.join(OUT, 'fx.json')))


def roll():
    fr = []
    for k in range(5):
        c = Canvas(40, 10)
        flat = [36, 28, 19, 10, 0][k]
        if flat: c.rect(2, 7, flat, 2, 'W'); c.hline(2, 1 + flat, 7, 'C')
        for i in range(0, flat, 6): c.put(4 + i, 8, ['5', 'U', '8', 'Y'][(i // 6) % 4])   # 반쯤 빈 지도 칸 색
        r = [0, 2, 3, 3, 3][k]
        if r:
            x0 = 2 + flat
            c.rect(x0, 9 - r * 2, r * 2 + (k == 4) * 18, r * 2, 'C'); c.hline(x0, x0 + r * 2 - 1 + (k == 4) * 18, 9 - r * 2, 'W')
            c.put(x0 + r - 1, 9 - r, 'c'); c.put(x0 + r, 9 - r, 'k')
        c.outline('O'); fr.append(c)
    strip(fr, os.path.join(OUT, 'prop_roll.png'))
    META['prop_roll'] = dict(fw=40, fh=10, n=5, fps=6, loop=False, bubble=False)


if __name__ == '__main__':
    roll()
    json.dump(META, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    print('b45 art ok')
