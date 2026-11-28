#!/usr/bin/env python3
"""컷신 프레임 찍기: python3 tools/cut_frames.py cut.5 [kid|adult] [WxH] [간격초] → shots_v4/cuts/<id>_<mode>/NNN.png + <id>_<mode>.gif"""
import sys, os, asyncio
from playwright.async_api import async_playwright
from PIL import Image
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main(cid, mode='kid', size='1024x576', step=0.5):
    W, H = map(int, size.split('x')); out = os.path.join(G, 'shots_v4', 'cuts', f'{cid}_{mode}'); os.makedirs(out, exist_ok=True)
    for f in os.listdir(out): os.remove(os.path.join(out, f))
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': W, 'height': H})).new_page()
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('file://' + os.path.join(G, 'index_px.html') + '#cut=' + cid + ('&adult' if mode == 'adult' else ''))
        await pg.wait_for_function('window.MDG_TEST && MDG_TEST.cutTime >= 0', timeout=20000)
        await pg.evaluate('MDG_TEST.freeze(true)')
        t0 = await pg.evaluate('MDG_TEST.cutTime'); tot = await pg.evaluate(f'(()=>{{const s=CUTS["{cid}"].shots;return s.reduce((a,x)=>a+x.dur,0)}})()')
        frames = []; t = t0; i = 0
        while t < tot - 0.05:
            await pg.evaluate(f'MDG_TEST.step({int(step*1000)})'); t = await pg.evaluate('MDG_TEST.cutTime')
            if t < 0: break
            fn = os.path.join(out, f'{i:03d}_{t:05.1f}s.png'); await pg.screenshot(path=fn); frames.append(fn); i += 1
        await b.close()
    ims = [Image.open(f).convert('RGB').resize((W // 2, H // 2), Image.NEAREST) for f in frames]
    if ims: ims[0].save(os.path.join(G, 'shots_v4', 'cuts', f'{cid}_{mode}.gif'), save_all=True, append_images=ims[1:], duration=int(step * 1000), loop=0)
    print(cid, mode, 'frames', len(frames), 'errors', errs[:3])
a = sys.argv[1:]
asyncio.run(main(a[0], a[1] if len(a) > 1 else 'kid', a[2] if len(a) > 2 else '1024x576', float(a[3]) if len(a) > 3 else 0.5))
