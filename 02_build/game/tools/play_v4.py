#!/usr/bin/env python3
"""v4 액자판 시험 플레이: 현실 도입 → 1장 → 간이역(cb·되감기·경향) → 현실 정리 → 장 기록 → 1장 끝.
python3 tools/play_v4.py kid|adult WxH key|touch [--dpr2] [--c11 A|B|H] [--c12 A|B] [--tag 이름]
→ shots_v4/<mode>_<W>x<H>_<input>[_dpr2][_tag]/*.png, 결과 JSON 한 줄
검사: 콘솔 오류, 대화창 줄 넘침(P.dlgRowsMax), 카드 넘침·잘림(cardCheck), 옛 이름(화면 글), 되감기 글이 고른 쪽과 맞는지, cb 조합 글."""
import sys, os, json, time, asyncio, re
from playwright.async_api import async_playwright

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + os.path.join(G, 'index_px.html')
SCRIPT = json.load(open(os.path.join(G, '..', 'text', 'ch1_v4.json'), encoding='utf-8'))
OLD = re.compile('또르|달비|한지수|한 반장|글 준비 중|더미')


def arg(name, default=None):
    a = sys.argv
    return a[a.index(name) + 1] if name in a else default


async def main(mode, size, inp, timeout_s=900):
    W, H = map(int, size.split('x'))
    dpr = 2 if '--dpr2' in sys.argv else 1
    c11, c12 = arg('--c11', 'A'), arg('--c12', 'B')
    tag = arg('--tag', '')
    out = os.path.join(G, 'shots_v4', f'{mode}_{W}x{H}_{inp}' + ('_dpr2' if dpr == 2 else '') + (('_' + tag) if tag else ''))
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        if f.endswith('.png'): os.remove(os.path.join(out, f))
    errs, texts, cards_bad, rewind_txt, states, realScenes = [], [], [], [], [], []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': W, 'height': H}, has_touch=(inp == 'touch'), device_scale_factor=dpr)
        pg = await ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') and '아틀라스' in m.text or m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(URL)
        await pg.wait_for_function('window.MDG_TEST && MDG_TEST.state !== "boot"', timeout=20000)
        n = 0; seen = set(); t_end = time.time() + timeout_s; ok = False; last_idx = -2; picks = {}; rot = 0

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
            await pg.touchscreen.tap(W * 0.5, H * 0.55); await asyncio.sleep(0.08)

        async def pick(sel, nitems, cards):
            if inp == 'touch':
                await tap_hit('choice%d' % sel)
                if cards: await asyncio.sleep(0.25); await tap_hit('choice%d' % sel)
            else:
                cur = await pg.evaluate('MDG_TEST.focus')
                cur = int(cur.replace('choice', '')) if cur and cur.startswith('choice') else 0
                if cur < 0: await key('ArrowDown'); cur = 0
                for _ in range((sel - cur) % nitems): await key('ArrowDown')
                await key('Enter')

        while time.time() < t_end:
            s = await pg.evaluate('({st: MDG_TEST.state, d: MDG_TEST.dlg(), c: MDG_TEST.choices(), it: MDG_TEST.items(), ml: MDG_TEST.menuLayout(), idx: MDG_TEST.idx, dex: MDG_TEST.dexOpen, real: MDG_TEST.real})')
            st, d, ch, ml, idx, real = s['st'], s['d'], s['c'], s['ml'], s['idx'], s['real']
            if not states or states[-1] != st: states.append(st)
            if st == 'real' and real.get('scene') and (not realScenes or realScenes[-1] != real['scene']): realScenes.append(real['scene'])
            if st == 'cut':
                cid = await pg.evaluate('MDG_TEST.cutId')
                if cid and (not realScenes or realScenes[-1] != cid): realScenes.append(cid)
            if idx != last_idx and idx == 0 and st == 'arrive' and c11 == 'H':
                await pg.evaluate('MDG_TEST.setTime(3)')
            last_idx = idx
            name = f"{st}_{idx}_{ml or ''}_{'d' if d else ''}{'x' if s['dex'] else ''}" + (f"_{real['scene']}" if st == 'real' else '') + ('_gray' if real['gray'] > 0.5 else '')
            if real.get('trans') and ('zoom', st) not in seen:
                seen.add(('zoom', st)); await shot('zoom_' + st)
            if name not in seen and (ch or d or s['dex']):
                seen.add(name); await asyncio.sleep(0.3)
                if d:
                    for _ in range(40):
                        dd = await pg.evaluate('MDG_TEST.dlg()')
                        if not dd or dd['done']: break
                        await asyncio.sleep(0.1)
                if ml == 'cards':
                    cc = await pg.evaluate('MDG_TEST.cardCheck()')
                    for c0 in cc or []:
                        if not c0['ok']: cards_bad.append({'idx': idx, **c0})
                await shot(name.replace('/', '_'))
            if d and d['text'] and (not texts or texts[-1] != d['text']):
                texts.append(d['text'])
                if st == 'rewind': rewind_txt.append(d['text'])
            if st == 'end' and ch:
                await shot('end'); ok = True; break
            if s['dex']:
                if inp == 'touch':
                    if not await tap_hit('nextItem'): await asyncio.sleep(0.2)
                else:
                    for _ in range(14):
                        f = await pg.evaluate('MDG_TEST.focus')
                        if f == 'nextItem': break
                        await key('ArrowLeft')
                    await key('Enter')
                await asyncio.sleep(0.3); continue
            if ch:
                sel = 0
                if st == 'setup' and len(ch) == 2 and '어른 이야기' in ch[1]: sel = 1 if mode == 'adult' else 0
                if st == 'nick': sel = len(ch) - 1
                if ml == 'cards' and st == 'choose':
                    keys = [x['key'] for x in s['it']]
                    if idx == 0:
                        if c11 == 'H': await asyncio.sleep(0.3); continue
                        sel = keys.index(c11)
                    elif idx == 1:
                        sel = keys.index(c12)
                    elif idx == 7 and arg('--w11'):
                        sel = keys.index(arg('--w11'))
                    else:
                        rot += 1; sel = rot % len(ch)
                    picks[idx] = keys[sel]
                await pick(sel, len(ch), ml == 'cards')
                await asyncio.sleep(0.25); continue
            if d:
                if d['done']:
                    if inp == 'touch': await tap_any()
                    else: await key('Enter')
                await asyncio.sleep(0.12); continue
            await asyncio.sleep(0.1)
        rec = await pg.evaluate('MDG_TEST.rec')
        ov = await pg.evaluate('MDG_TEST.overflow()')
        cb = await pg.evaluate('MDG_TEST.cb')
        pat = await pg.evaluate('MDG_TEST.pat')
        await b.close()
    S = SCRIPT[mode]
    got = (rec or {}).get('choices', {}).get('c1-1')
    want_rw = S.get('rewind.ch1.' + str(got), [])
    want_first = next((e['lines'][0] for e in want_rw if 'lines' in e), '')
    rw_ok = bool(want_first) and any(want_first.replace('{별명}', '')[:8] in t for t in rewind_txt)
    exp_cb = None
    ch_ = (rec or {}).get('choices', {})
    if ch_.get('c1-1') == 'A' and ch_.get('c1-2') == 'B': exp_cb = 'cb.CB1.pullNotPush'
    if ch_.get('c1-1') == 'B' and ch_.get('c1-2') == 'A': exp_cb = 'cb.CB1.pushNotPull'
    oldhits = [t for t in texts if OLD.search(t)]
    res = {'mode': mode, 'size': size, 'input': inp, 'dpr': dpr, 'ok': ok, 'nerr': len(errs), 'errors': errs[:5],
           'c11': got, 'c12': ch_.get('c1-2'), 'w11': ch_.get('w1-1'), 'realScenes': realScenes, 'rewindOK': rw_ok, 'cb': cb, 'cbOK': cb == exp_cb, 'pat': pat,
           'dlgOverflow': ov['dlg'], 'cardOverflow': ov['card'], 'cardsBad': cards_bad[:4], 'oldNames': oldhits[:3],
           'code': (rec or {}).get('codes'), 'shots': n, 'realSeen': [x for x in states if x in ('real',)] and True, 'states': '>'.join(states)[:400], 'out': out}
    print(json.dumps(res, ensure_ascii=False))

if __name__ == '__main__':
    a = sys.argv[1:]
    asyncio.run(main(a[0], a[1], a[2]))
