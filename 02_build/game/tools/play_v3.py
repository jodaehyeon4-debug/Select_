#!/usr/bin/env python3
"""v3 옆모습판 시험 플레이: 1장 끝까지(키보드 또는 터치), 콘솔 오류 수집, 장면별 스크린숏.
python3 play_v3.py kid|adult WxH key|touch [--frames]  → shots_v3/<mode>_<W>x<H>_<input>/*.png, 결과 JSON 한 줄"""
import sys, os, json, time, asyncio
from playwright.async_api import async_playwright

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALT = 1 if '--alt' in sys.argv else 0
URL = 'file://' + os.path.join(G, 'index_px.html')

async def main(mode, size, inp, frames=False, hes_item=2, timeout_s=900):
    W, H = map(int, size.split('x'))
    out = os.path.join(G, 'shots_v3', f'{mode}_{W}x{H}_{inp}' + ('_dpr2' if '--dpr2' in sys.argv else '')); os.makedirs(out, exist_ok=True)
    errs = []; log = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': W, 'height': H}, has_touch=(inp == 'touch'), device_scale_factor=(2 if '--dpr2' in sys.argv else 1))
        pg = await ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(URL)
        await pg.wait_for_function('window.MDG_TEST && MDG_TEST.state !== "boot"', timeout=20000)
        n = 0; shot_seen = set(); t_end = time.time() + timeout_s
        async def shot(name):
            nonlocal n
            n += 1; await pg.screenshot(path=os.path.join(out, f'{n:03d}_{name}.png'))
        async def key(k):
            await pg.keyboard.press(k); await asyncio.sleep(0.06)
        async def tap_hit(hid):
            hs = await pg.evaluate('MDG_TEST.hits()')
            h = next((x for x in hs if x['id'] == hid), None)
            if not h: return False
            await pg.touchscreen.tap(h['x'], h['y']); await asyncio.sleep(0.08); return True
        async def tap_any():
            await pg.touchscreen.tap(W * 0.5, H * 0.35); await asyncio.sleep(0.08)
        pick_count = 0; frames_done = set(); last_idx = -2; scale_log = []
        while time.time() < t_end:
            s = await pg.evaluate('({st: MDG_TEST.state, d: MDG_TEST.dlg(), c: MDG_TEST.choices(), ml: MDG_TEST.menuLayout(), idx: MDG_TEST.idx, dex: MDG_TEST.dexOpen, focus: MDG_TEST.focus})')
            st, d, ch, ml, idx = s['st'], s['d'], s['c'], s['ml'], s['idx']
            tag = f"{st}_{idx}_{ml or ''}_{'d' if d else ''}{'x' if s['dex'] else ''}"
            if idx != last_idx and idx == hes_item and st == 'arrive':
                await pg.evaluate('MDG_TEST.setTime(4)')
            last_idx = idx
            if tag not in shot_seen and (ch or d or s['dex']):
                shot_seen.add(tag); await asyncio.sleep(0.35)
                if d: # 글이 다 나온 뒤 찍기
                    for _ in range(30):
                        dd = await pg.evaluate('MDG_TEST.dlg()')
                        if not dd or dd['done']: break
                        await asyncio.sleep(0.1)
                await shot(tag)
            if st == 'end' and ch:
                await shot('end'); log.append('END'); break
            if s['dex']:
                if inp == 'touch':
                    if not await tap_hit('nextItem'): await asyncio.sleep(0.2)
                else:
                    for _ in range(12):
                        f = await pg.evaluate('MDG_TEST.focus')
                        if f == 'nextItem': break
                        await key('ArrowLeft')
                    await key('Enter')
                await asyncio.sleep(0.3); continue
            if ch:
                sel = 0
                if st == 'setup' and ch and ('어른 기차' in ch[1:2]): sel = 1 if mode == 'adult' else 0
                if st == 'nick': sel = len(ch) - 1
                if ml in ('tracks', 'cards') and ('sc', idx) not in frames_done:
                    frames_done.add(('sc', idx)); scl = await pg.evaluate('MDG_TEST.scaleCheck()'); scale_log.append({'idx': idx, 'bad': [x for x in scl if not x['ok']], 'n': len(scl)})
                if ml in ('tracks', 'cards'):
                    if idx == hes_item:  # 시간 초과(망설임) 시험: 아무것도 안 누름
                        await asyncio.sleep(0.3); continue
                    pick_count += 1; sel = (pick_count + ALT) % len(ch)
                    if '--last' in sys.argv: sel = len(ch) - 1
                    if frames and idx in (0, 1) and ('pick', idx) not in frames_done:
                        frames_done.add(('pick', idx))
                if inp == 'touch':
                    await tap_hit('choice%d' % sel)
                    if ml == 'cards': await asyncio.sleep(0.25); await tap_hit('choice%d' % sel)  # 첫 탭 = 미리 보기, 둘째 탭 = 정하기
                else:
                    cur = await pg.evaluate('MDG_TEST.focus')
                    cur = int(cur.replace('choice', '')) if cur and cur.startswith('choice') else 0
                    if cur < 0: await key('ArrowDown'); cur = 0  # 카드: 처음엔 커서 없음 → 방향키 한 번에 첫 카드
                    for _ in range((sel - cur) % len(ch)): await key('ArrowDown')
                    await key('Enter')
                if ml in ('tracks', 'cards'):
                    if idx == hes_item: pass
                    await pg.evaluate('MDG_TEST.setTime(0)') if False else None
                if frames and ml in ('tracks', 'cards') and idx in (0, 1, 3):
                    await frame_burst(pg, out, f'ride{idx}', 30)
                await asyncio.sleep(0.25); continue
            if d:
                if d['done']:
                    if inp == 'touch': await tap_any()
                    else: await key('Enter')
                await asyncio.sleep(0.12); continue
            if frames and st == 'transit' and ('tr', idx) not in frames_done and idx in (0, 2):
                frames_done.add(('tr', idx)); await frame_burst(pg, out, f'transit{idx}', 40)
            if st == 'move' and idx == hes_item:
                await pg.evaluate('MDG_TEST.setTime(0)')
            if frames and st == 'arrive' and ('ar', idx) not in frames_done and idx in (0, 1):
                frames_done.add(('ar', idx)); await frame_burst(pg, out, f'arrive{idx}', 30)
            await asyncio.sleep(0.1)
        rec = await pg.evaluate('MDG_TEST.rec')
        await b.close()
    res = {'mode': mode, 'size': size, 'input': inp, 'ok': 'END' in log, 'errors': errs[:10], 'nerr': len(errs), 'choices': rec and rec.get('choices'), 'codes': rec and rec.get('codes'), 'shots': n, 'scaleBad': sum(len(x['bad']) for x in scale_log), 'scaleN': sum(x['n'] for x in scale_log), 'scaleDetail': [x for x in scale_log if x['bad']][:3]}
    print(json.dumps(res, ensure_ascii=False))

async def frame_burst(pg, out, name, count):
    """시간을 멈추고 0.1초씩 진행하며 프레임 찍기(끊김·순간이동 확인용)"""
    d = os.path.join(out, 'frames_' + name); os.makedirs(d, exist_ok=True)
    await pg.evaluate('MDG_TEST.freeze(true)')
    cars = []
    for i in range(count):
        await pg.evaluate('MDG_TEST.step(100)')
        cars.append(await pg.evaluate('MDG_TEST.car()'))
        await pg.screenshot(path=os.path.join(d, f'{i:02d}.png'))
    await pg.evaluate('MDG_TEST.freeze(false)')
    json.dump(cars, open(os.path.join(d, 'car.json'), 'w'))

if __name__ == '__main__':
    a = sys.argv[1:]
    asyncio.run(main(a[0], a[1], a[2], '--frames' in a))
