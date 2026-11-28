#!/usr/bin/env python3
"""17절 조작 안내 판·연습 스크린숏(장별, 가로·세로).
python3 tools/shot_tutorial.py [kid|adult] [WxH[@2]] [key|touch|mouse] [장 목록 예: 12345] [--practice]
→ shots_review/tutorial_v1/<mode>_<WxH>[_dpr2]_<input>_ch<n>_{1tutorial,2practice,3preview,4hold,5done}.png, 결과 JSON 한 줄(장마다 fit·tk·m·콘솔 오류)"""
import sys, os, json, asyncio
from playwright.async_api import async_playwright

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + os.path.join(G, 'index_px.html')
OUT = os.path.join(G, 'shots_review', 'tutorial_v1')


async def run_one(b, mode, W, H, dpr, inp, n, practice):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=dpr, has_touch=(inp == 'touch'))
    pg = await ctx.new_page(); errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' or (m.type == 'warning' and '아틀라스' in m.text) else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    await pg.goto(URL + '#jump=ch%d' % n + ('&adult' if mode == 'adult' else ''))
    await pg.wait_for_function('window.MDG_TEST && MDG_TEST.state !== "boot"', timeout=20000)
    tag = f"{mode}_{W}x{H}" + ('_dpr2' if dpr == 2 else '') + f"_{inp}_ch{n}"
    res = {'ch': n, 'tag': tag}

    async def adv():
        if inp == 'key': await pg.keyboard.press('Enter')
        elif inp == 'touch': await pg.touchscreen.tap(W * 0.5, H * 0.5)
        else: await pg.mouse.click(W * 0.5, H * 0.5)

    async def press_hit(hid, twice=False):
        hs = await pg.evaluate('MDG_TEST.hits()'); h = next((x for x in hs if x['id'] == hid), None)
        if not h: return False
        for _ in range(2 if twice else 1):
            if inp == 'touch': await pg.touchscreen.tap(h['x'], h['y'])
            else: await pg.mouse.click(h['x'], h['y'])
            await asyncio.sleep(0.25)
        return True

    # 입력 방식 알림(첫 입력) — 키는 Enter 가 첫 대사를 넘김
    for _ in range(400):
        s = await pg.evaluate('({st: MDG_TEST.state, d: MDG_TEST.dlg(), tut: MDG_TEST.tut})')
        if s['tut']['on']: break
        if s['d'] and s['d']['done']: await adv()
        await asyncio.sleep(0.1)
    await asyncio.sleep(0.8)
    t = await pg.evaluate('MDG_TEST.tut'); res.update({'fit': t['fit'], 'tk': t['tk'], 'm': t['m']})
    await pg.screenshot(path=os.path.join(OUT, tag + '_1tutorial.png'))
    if practice:
        if inp == 'key': await pg.keyboard.press('Enter')
        else: await press_hit('choice0')
        for _ in range(200):
            s = await pg.evaluate('({st: MDG_TEST.state, d: MDG_TEST.dlg(), ml: MDG_TEST.menuLayout()})')
            if s['ml'] == 'cards': break
            if s['d'] and s['d']['done']: await adv()
            await asyncio.sleep(0.1)
        await asyncio.sleep(0.5); await pg.screenshot(path=os.path.join(OUT, tag + '_2practice.png'))
        if inp == 'key': await pg.keyboard.press('ArrowRight'); await asyncio.sleep(0.6)
        else:
            hs = await pg.evaluate('MDG_TEST.hits()'); h = next((x for x in hs if x['id'] == 'choice0'), None)
            if inp == 'touch': await pg.touchscreen.tap(h['x'], h['y'])
            else: await pg.mouse.click(h['x'], h['y'])
            await asyncio.sleep(0.6)
        await pg.screenshot(path=os.path.join(OUT, tag + '_3preview.png'))
        cc = await pg.evaluate('MDG_TEST.cardCheck()'); res['cardsOK'] = all(c['ok'] for c in cc or [])
        if inp == 'key': await pg.keyboard.press('Enter')
        else:
            hs = await pg.evaluate('MDG_TEST.hits()'); h = next((x for x in hs if x['id'] == 'choice0'), None)
            if inp == 'touch': await pg.touchscreen.tap(h['x'], h['y'])
            else: await pg.mouse.click(h['x'], h['y'])
        await asyncio.sleep(0.6)
        if (await pg.evaluate('MDG_TEST.state')) == 'hold':
            await pg.screenshot(path=os.path.join(OUT, tag + '_4hold.png'))
            if inp == 'key': await pg.keyboard.down('Enter'); await asyncio.sleep(1.1); await pg.keyboard.up('Enter')
            else:
                await pg.evaluate('''() => { const o = {clientX: innerWidth*0.5, clientY: innerHeight*0.6, pointerId: 1, pointerType: 'touch', bubbles: true}; window.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => window.dispatchEvent(new PointerEvent('pointerup', o)), 1100); }''')
                await asyncio.sleep(1.3)
        for _ in range(200):
            s = await pg.evaluate('({st: MDG_TEST.state, d: MDG_TEST.dlg()})')
            if s['d'] and s['d']['done']:
                await asyncio.sleep(0.2); await pg.screenshot(path=os.path.join(OUT, tag + '_5done.png')); break
            await asyncio.sleep(0.1)
        t = await pg.evaluate('MDG_TEST.tut'); res['log'] = t['log']
    res['errors'] = errs[:4]
    await ctx.close()
    return res


async def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    mode = a[0] if a else 'kid'; size = a[1] if len(a) > 1 else '1024x768'; inp = a[2] if len(a) > 2 else 'key'; chs = [int(c) for c in (a[3] if len(a) > 3 else '12345')]
    dpr = 2 if size.endswith('@2') else 1; W, H = map(int, size.replace('@2', '').split('x'))
    os.makedirs(OUT, exist_ok=True)
    out = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for n in chs: out.append(await run_one(b, mode, W, H, dpr, inp, n, '--practice' in sys.argv))
        await b.close()
    print(json.dumps(out, ensure_ascii=False))

asyncio.run(main())
