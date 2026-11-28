#!/usr/bin/env python3
"""shot_room — 2·3장 실내 무대 스크린숏(가로 1024×576·1366×768, 세로 375×740 dpr2·768×1024).
index_px.html#jump=chN(&adult) 로 그 장 첫 갈림길까지 글을 넘기고: 고르기 → 미리 보기(방향키) → 확정 뒤 결과 장면.
python3 tools/shot_room.py [kid|adult]  → shots_review/room_v2/<ch>_<mode>_<WxH>_<단계>.png
문항마다 다 훑어 찍기(미리 보기 전부·확정·결과·망설임·터치 칸 크기): tools/shot_room_walk.py"""
import sys, os, asyncio
from playwright.async_api import async_playwright

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(G, 'shots_review', 'room_v2')   # 검수 뒤(v5.5)부터는 room_v2 — room_v1 은 검수 전 기준 그림으로 남겨 둠
SIZES = [(1024, 576, 1), (1366, 768, 1), (375, 740, 2), (768, 1024, 1)]


async def run(b, mode, ch, W, H, dpr, errs):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=dpr)
    pg = await ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    await pg.goto('file://' + os.path.join(G, 'index_px.html') + '#jump=ch%d' % ch + ('&adult' if mode == 'adult' else ''))
    tag = '%s_ch%d_%s_%dx%d%s' % (mode, ch, mode, W, H, '_dpr2' if dpr == 2 else '')
    tag = 'ch%d_%s_%dx%d%s' % (ch, mode, W, H, '_dpr2' if dpr == 2 else '')
    st = ''
    for _ in range(400):
        st = await pg.evaluate('window.MDG_TEST ? MDG_TEST.state : ""')
        if st == 'choose': break
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(120)
    await pg.wait_for_timeout(600); await pg.screenshot(path=os.path.join(OUT, tag + '_1choose.png'))
    await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(500)
    await pg.screenshot(path=os.path.join(OUT, tag + '_2preview.png'))
    await pg.keyboard.press('Enter')
    for _ in range(80):
        st = await pg.evaluate('MDG_TEST.state')
        if st == 'scene': break
        await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(2600); await pg.screenshot(path=os.path.join(OUT, tag + '_3result.png'))
    await ctx.close()


async def main(modes):
    os.makedirs(OUT, exist_ok=True); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for mode in modes:
            for ch in (2, 3):
                for (W, H, d) in SIZES: await run(b, mode, ch, W, H, d, errs)
        await b.close()
    print('errors:', len(errs), errs[:5])


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1:] or ['kid', 'adult']))
