#!/usr/bin/env python3
"""연출 장면 녹화: director_test.html#rec 을 열어 시간을 0.1초씩 진행하며 화면을 찍는다.
python3 tools/rec_dir.py WxH [--dpr2] [--tag 이름] [--scene dir.shop_enter] [--fps 10]
→ shots_dir/<tag>/f_0000.png …, marks.json(비트 표시 → 프레임), 결과 한 줄(JSON)"""
import sys, os, json, asyncio
from playwright.async_api import async_playwright
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


async def main():
    W, H = map(int, sys.argv[1].split('x')); dpr = 2 if '--dpr2' in sys.argv else 1
    tag = sys.argv[sys.argv.index('--tag') + 1] if '--tag' in sys.argv else f'{W}x{H}' + ('_dpr2' if dpr == 2 else '')
    scene = sys.argv[sys.argv.index('--scene') + 1] if '--scene' in sys.argv else 'dir.shop_enter'
    fps = int(sys.argv[sys.argv.index('--fps') + 1]) if '--fps' in sys.argv else 10
    choice = sys.argv[sys.argv.index('--choice') + 1] if '--choice' in sys.argv else 'go'
    out = os.path.join(G, 'shots_dir', tag); os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        if f.startswith('f_'): os.remove(os.path.join(out, f))
    errs = []; marks = {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await (await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=dpr)).new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('file://' + os.path.join(G, 'director_test.html') + '#rec' + (('&' + sys.argv[sys.argv.index('--seq') + 1]) if '--seq' in sys.argv else '&prologue' if '--prologue' in sys.argv else '&scene=' + scene) + '&choice=' + choice + ''.join('&' + a[2:] for a in sys.argv if a.startswith('--w11=') or a.startswith('--adult')))
        await pg.wait_for_function('window.DIR_TEST && window.DIR_TEST.ready')
        scale = await pg.evaluate('DIR_TEST.scaleCheck()')
        n = 0; step = 1000 / fps
        while n < fps * (900 if ('--prologue' in sys.argv or '--seq' in sys.argv) else 150):
            await pg.evaluate(f'DIR_TEST.step({step})')
            mk = await pg.evaluate('Director.S ? (DIR_TEST.scene || "") + ":" + Director.S.mark : null')
            if mk and mk not in marks: marks[mk] = n
            await pg.screenshot(path=os.path.join(out, f'f_{n:04d}.png'))
            n += 1
            if await pg.evaluate('DIR_TEST.ended'): break
        res = await pg.evaluate('DIR_TEST.result')
        await b.close()
    json.dump({'marks': marks, 'frames': n, 'fps': fps}, open(os.path.join(out, 'marks.json'), 'w'), ensure_ascii=False)
    print(json.dumps({'tag': tag, 'frames': n, 'sec': n / fps, 'result': res, 'errors': errs[:8], 'marks': marks, 'scale_ok': scale['ok'], 'scale': [(i['what'], i['got'], i['want'], i['ok']) for i in scale['items']], 'zoomSteps': scale['zoomSteps']}, ensure_ascii=False))

asyncio.run(main())
