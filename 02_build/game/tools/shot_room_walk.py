#!/usr/bin/env python3
"""walk — 2·3장 실내 무대를 문항마다 훑어 찍기(검수용).
python3 tools/shot_room_walk.py <index_px.html 절대경로> <출력 폴더> kid|adult 2|3 WxH [dpr] [--hes N] [--max N] [--rm]
문항마다: 0read(첫 쪽) · 1choose · 2pv<i>(방향키 미리 보기 전부) · 3mid(확정 0.9초 뒤) · 4result(결과 첫 쪽) + 그 밖 새 상태 한 장씩."""
import sys, os, asyncio, json
from playwright.async_api import async_playwright

async def run(html, out, mode, ch, W, H, dpr, hes=-1, maxq=99, rm=False):
    os.makedirs(out, exist_ok=True)
    tag = 'ch%d_%s_%dx%d' % (ch, mode, W, H)
    errs = []; log = {'tag': tag, 'cardsBad': [], 'noMissing': [], 'tags': {}, 'btn': {}}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=dpr)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('file://' + html + '#jump=ch%d' % ch + ('&adult' if mode == 'adult' else '') + ('&rm=1' if rm else ''))
        await pg.wait_for_function('window.MDG_TEST && MDG_TEST.state !== "boot"', timeout=20000)
        seen = set(); nq = 0; lastq = -1; texts = []
        async def shot(nm): await pg.screenshot(path=os.path.join(out, tag + '_' + nm + '.png'))
        for _ in range(6000):
            s = await pg.evaluate('({st: MDG_TEST.state, d: MDG_TEST.dlg(), ml: MDG_TEST.menuLayout(), idx: MDG_TEST.idx, ch: MDG_TEST.ch, dex: MDG_TEST.dexOpen, it: MDG_TEST.items(), c: MDG_TEST.choices()})')
            st, d, ml, idx = s['st'], s['d'], s['ml'], s['idx']
            if s['ch'] != ch or st in ('station', 'end'): break
            if st == 'director':
                dd = await pg.evaluate('MDG_TEST.dir')
                if dd and dd['hold']:
                    await pg.keyboard.down(' ')
                    for _ in range(60):
                        await asyncio.sleep(0.1)
                        if not (await pg.evaluate('MDG_TEST.dir && MDG_TEST.dir.hold')): break
                    await pg.keyboard.up(' ')
                else: await pg.keyboard.press('Enter')
                await asyncio.sleep(0.12); continue
            if st == 'arrive' and idx == hes and idx != lastq: await pg.evaluate('MDG_TEST.setTime(3)')
            if d and d['text'] and (not texts or texts[-1] != d['text']):
                texts.append(d['text'])
                if st in ('read', 'scene', 'beat', 'open', 'rewind', 'move'):
                    await asyncio.sleep(0.15)
                    if not await pg.evaluate('MDG_TEST.noSeen'): log['noMissing'].append([st, idx, d['text'][:20]])
            key = (st, idx, bool(d), ml or '', s['dex'])
            if st == 'choose' and ml == 'cards' and idx != lastq:
                lastq = idx; nq += 1
                await asyncio.sleep(0.7); await shot('q%d_1choose' % idx)
                cc = await pg.evaluate('MDG_TEST.cardCheck()'); ov = await pg.evaluate('MDG_TEST.overflow()')
                for c0 in cc or []:
                    if not c0['ok']: log['cardsBad'].append([idx, c0])
                if ov['card']: log['cardsBad'].append([idx, 'overflow', ov['card']])
                hits = await pg.evaluate('MDG_TEST.hits()')
                log['btn'][idx] = [(h['id'], round(h['w']), round(h['h'])) for h in hits if h['id'].startswith('btn_')]
                n = len(s['it'])
                if idx == hes:
                    await asyncio.sleep(1.2); await shot('q%d_2timer' % idx)
                    for _ in range(100):
                        if await pg.evaluate('MDG_TEST.state') != 'choose': break
                        await asyncio.sleep(0.1)
                    await asyncio.sleep(1.6); await shot('q%d_3hes' % idx); await pg.evaluate('MDG_TEST.setTime(0)')
                else:
                    for i in range(n):
                        await pg.keyboard.press('ArrowRight'); await asyncio.sleep(0.55); await shot('q%d_2pv%d' % (idx, i))
                    for _ in range((nq % n) + 1): await pg.keyboard.press('ArrowRight'); await asyncio.sleep(0.08)
                    await pg.keyboard.press('Enter'); await asyncio.sleep(0.9); await shot('q%d_3mid' % idx)
                for _ in range(120):
                    if await pg.evaluate('MDG_TEST.state') == 'scene' and await pg.evaluate('!!MDG_TEST.dlg()'): break
                    await asyncio.sleep(0.1)
                await asyncio.sleep(1.4); await shot('q%d_4result' % idx)
                if nq >= maxq: break
                continue
            if key not in seen and (d or s['c']):
                seen.add(key); await asyncio.sleep(0.5)
                nm = 'q%s_%s%s%s' % (idx, '0' if st == 'read' else '5', st, '_dex' if s['dex'] else ('_' + ml if ml else ''))
                await shot(nm)
            if s['dex']:
                for _ in range(14):
                    f = await pg.evaluate('MDG_TEST.focus')
                    if f == 'nextItem': break
                    await pg.keyboard.press('ArrowLeft'); await asyncio.sleep(0.05)
                await pg.keyboard.press('Enter'); await asyncio.sleep(0.3); continue
            if s['c'] and not d:
                if ml == 'cards': await pg.keyboard.press('ArrowRight'); await asyncio.sleep(0.15)
                await pg.keyboard.press('Enter'); await asyncio.sleep(0.3); continue
            await pg.keyboard.press('Enter'); await asyncio.sleep(0.1)
        log['errs'] = errs[:5]; log['nq'] = nq; log['ov'] = await pg.evaluate('MDG_TEST.overflow()'); log['npc'] = await pg.evaluate('MDG_TEST.npcScale()')
        await b.close()
    print(json.dumps(log, ensure_ascii=False))

if __name__ == '__main__':
    a = sys.argv
    W, H = map(int, a[5].split('x'))
    def opt(n, d): return int(a[a.index(n) + 1]) if n in a else d
    asyncio.run(run(a[1], a[2], a[3], int(a[4]), W, H, int(a[6]) if len(a) > 6 and a[6].isdigit() else 1, opt('--hes', -1), opt('--max', 99), '--rm' in a))
