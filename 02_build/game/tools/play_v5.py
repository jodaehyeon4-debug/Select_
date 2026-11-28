#!/usr/bin/env python3
"""v5 시험 플레이(1장 처음 ~ 2장 끝). play_v4 와 같고 더하여: --jump ch2(1장 기록을 채우고 2장부터), 노진수 보임 검사(게임 장면 대화 쪽마다 MDG_TEST.noSeen),
2장 끝(장 기록 → 끝 판)까지. 결과 shots_v5/play/<...>/
(옛 설명) v4 액자판 시험 플레이: 현실 도입 → 1장 → 간이역(cb·되감기·경향) → 현실 정리 → 장 기록 → 1장 끝.
python3 tools/play_v4.py kid|adult WxH key|touch [--dpr2] [--c11 A|B|H] [--c12 A|B] [--tag 이름]
→ shots_v4/<mode>_<W>x<H>_<input>[_dpr2][_tag]/*.png, 결과 JSON 한 줄
검사: 콘솔 오류, 대화창 줄 넘침(P.dlgRowsMax), 카드 넘침·잘림(cardCheck), 옛 이름(화면 글), 되감기 글이 고른 쪽과 맞는지, cb 조합 글."""
import sys, os, json, time, asyncio, re
from playwright.async_api import async_playwright

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + os.path.join(G, 'index_px.html')
SCRIPT = json.load(open(os.path.join(G, '..', 'text', 'ch1_v4.json'), encoding='utf-8'))
OLD = re.compile('또르(?!르)|달비|한지수|한 반장|글 준비 중|더미')


def arg(name, default=None):
    a = sys.argv
    return a[a.index(name) + 1] if name in a else default


async def main(mode, size, inp, timeout_s=900):
    W, H = map(int, size.split('x'))
    dpr = 2 if '--dpr2' in sys.argv else 1
    c11, c12 = arg('--c11', 'A'), arg('--c12', 'B')
    tag = arg('--tag', '')
    jump = arg('--jump', '')
    out = os.path.join(G, 'shots_v5', 'play', f'{mode}_{W}x{H}_{inp}' + ('_dpr2' if dpr == 2 else '') + (('_' + jump) if jump else '') + ('_rm' if '--rm' in sys.argv else '') + (('_' + tag) if tag else ''))
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        if f.endswith('.png'): os.remove(os.path.join(out, f))
    errs, texts, cards_bad, rewind_txt, states, realScenes = [], [], [], [], [], []
    no_pages, no_missing, chs = 0, [], set(); holds = 0
    dir_seen, dir_texts, dir_exp, dir_dirty = [], [], [], []; t_start = time.time()
    one_tap, one_tap_bad, tag_missing, key_bad = [], [], [], []  # 15절: 두 번 눌러 정하기 검사
    tut_seen, tut_fit = [], []  # 17절: 조작 안내 판을 본 장·배치(맞음·글자 단·그림 배율)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': W, 'height': H}, has_touch=(inp == 'touch'), device_scale_factor=dpr)
        pg = await ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') and '아틀라스' in m.text or m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        hsh = ('#jump=' + jump + ('&adult' if mode == 'adult' else '') + (('&' + arg('--route')) if arg('--route') else '') + (('&pref=' + arg('--pref')) if arg('--pref') else '')) if jump else ''
        if '--rm' in sys.argv: hsh = (hsh + '&rm=1') if hsh else '#rm=1'  # 동작 줄이기
        await pg.goto(URL + hsh)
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

        async def pick(sel, nitems, cards):  # 15절 입력 규칙: 터치 = 같은 칸 두 번(첫 탭으로 정해지면 위반 기록), 키보드 = ←/→ 로 옮기고 Enter
            ms = await pg.evaluate('MDG_TEST.menuState')
            if inp == 'touch':
                await tap_hit('choice%d' % sel)
                if ms and (ms['n'] > 1 or ms['confirm2']):
                    await asyncio.sleep(0.15)
                    m2 = await pg.evaluate('MDG_TEST.menuState')
                    one_tap.append(1)
                    if not m2 or m2['locked'] or m2['picked'] >= 0: one_tap_bad.append((await pg.evaluate('MDG_TEST.state'), ms['n']))
                    elif not m2['tag']: tag_missing.append(await pg.evaluate('MDG_TEST.state'))
                    await asyncio.sleep(0.1); await tap_hit('choice%d' % sel)
            else:
                cur = ms['sel'] if ms else 0
                if cur < 0: await key('ArrowRight'); cur = 0
                fwd = (sel - cur) % nitems; back = (cur - sel) % nitems
                for _ in range(fwd if fwd <= back else back): await key('ArrowRight' if fwd <= back else 'ArrowLeft')
                m2 = await pg.evaluate('MDG_TEST.menuState')
                if m2 and m2['sel'] != sel: key_bad.append((await pg.evaluate('MDG_TEST.state'), sel, m2['sel']))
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
            chn = await pg.evaluate('MDG_TEST.ch')
            if chn > int(arg('--until', '2')):  # 다음 장이 이어지는 빌드: --until 장 다음 장에 들어서면 끝(그 장 기록까지 본 것)
                await shot('next'); ok = True; break
            name = f"c{chn}_{st}_{idx}_{ml or ''}_{'d' if d else ''}{'x' if s['dex'] else ''}" + (f"_{real['scene']}" if st == 'real' else '') + ('_gray' if real['gray'] > 0.5 else '')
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
                    ovx = await pg.evaluate('MDG_TEST.overflow().card')
                    if ovx > 0: cards_bad.append({'idx': idx, 'ch': await pg.evaluate('MDG_TEST.ch'), 'overflowPx': ovx})
                    await pg.evaluate('MDG_TEST.resetOverflow()')
                    cc = await pg.evaluate('MDG_TEST.cardCheck()')
                    for c0 in cc or []:
                        if not c0['ok']: cards_bad.append({'idx': idx, **c0})
                await shot(name.replace('/', '_'))
            if d and d['text'] and (not texts or texts[-1] != d['text']):
                texts.append(d['text'])
                if st not in ('real', 'cut', 'title', 'setup', 'nick', 'ticket', 'end', 'tutorial', 'practice') and not (st == 'station' and await pg.evaluate('MDG_TEST.real.frame') is False):
                    no_pages += 1; sn = await pg.evaluate('MDG_TEST.noSeen')
                    if not sn: no_missing.append((st, idx, d['text'][:24]))
                chs.add(await pg.evaluate('MDG_TEST.ch'))
                if st == 'rewind': rewind_txt.append(d['text'])
            if st == 'end' and ch and (await pg.evaluate('MDG_TEST.ch')) >= int(arg('--until', '2')):
                await shot('end'); ok = True; break
            if st == 'director':  # v5.3 연출 구간: 대사 넘김·체험(선택/길게 누르기/연타)을 실제 입력으로
                dd = await pg.evaluate('MDG_TEST.dir')
                if not dd: await asyncio.sleep(0.05); continue
                if not dir_seen or dir_seen[-1] != dd['id']:
                    dir_seen.append(dd['id']); realScenes.append(dd['id']); await asyncio.sleep(0.6); await shot('dir_' + dd['id'].replace('dir.', ''))
                    if dd['fade'] or dd['overlay']: dir_dirty.append(dd['id'])
                for tx in (dd['dlgText'], dd['bubText']):
                    if tx and (not dir_texts or dir_texts[-1] != tx): dir_texts.append(tx)
                if dd['hold']:
                    dir_exp.append(('hold', dd['id']))
                    if inp == 'touch':
                        await pg.evaluate("window.dispatchEvent(new PointerEvent('pointerdown', {clientX: innerWidth*0.5, clientY: innerHeight*0.5, pointerId: 3, pointerType: 'touch', bubbles: true}))")
                        for _ in range(60):
                            await asyncio.sleep(0.1)
                            if not (await pg.evaluate('MDG_TEST.dir && MDG_TEST.dir.hold')): break
                        await pg.evaluate("window.dispatchEvent(new PointerEvent('pointerup', {pointerId: 3, pointerType: 'touch', bubbles: true}))")
                    else:
                        await pg.keyboard.down(' ')
                        for _ in range(60):
                            await asyncio.sleep(0.1)
                            if not (await pg.evaluate('MDG_TEST.dir && MDG_TEST.dir.hold')): break
                        await pg.keyboard.up(' ')
                    await asyncio.sleep(0.2); continue
                if dd['mash']:
                    if not dir_exp or dir_exp[-1] != ('mash', dd['id']): dir_exp.append(('mash', dd['id']))
                    if inp == 'touch': await tap_any()
                    else: await key('Enter')
                    await asyncio.sleep(0.12); continue
                if dd['choice']:
                    await asyncio.sleep(0.4); dir_exp.append(('choice', dd['id']))
                    if inp == 'touch':  # 15절: 같은 단추 두 번(첫 탭 뒤 아직 열려 있어야 함)
                        cs = (await pg.evaluate('MDG_TEST.dir.choice'))['sel']
                        await tap_hit('ch%d' % cs); await asyncio.sleep(0.2); one_tap.append(1)
                        if not (await pg.evaluate('MDG_TEST.dir && MDG_TEST.dir.choice')): one_tap_bad.append(('dir', dd['id']))
                        else: await tap_hit('ch%d' % cs)
                    else:
                        await key('ArrowRight'); await key('ArrowLeft'); await key('Enter')  # ←/→ 로 옮겼다 돌아와 Enter
                    await asyncio.sleep(0.3); continue
                if dd['dlg'] or dd['bub']:
                    await asyncio.sleep(0.15)
                    if inp == 'touch': await tap_any()
                    else: await key('Enter')
                    await asyncio.sleep(0.15); continue
                await asyncio.sleep(0.08); continue
            if st == 'tutorial' and s['ml'] == 'sides':  # 17절 조작 안내 판: 장마다 한 번 찍고 '연습해 보기'
                tinfo = await pg.evaluate('MDG_TEST.tut')
                if tinfo['on'] and tinfo['on'] not in tut_seen:
                    tut_seen.append(tinfo['on']); tut_fit.append((tinfo['on'], tinfo['fit'], tinfo['tk'], tinfo['m']))
            if st == 'hold':  # 5장 열쇠: 0.8초 꾹 누르기
                await asyncio.sleep(0.25)
                if inp == 'touch':
                    await pg.evaluate('''() => { const o = {clientX: innerWidth*0.5, clientY: innerHeight*0.6, pointerId: 1, pointerType: 'touch', bubbles: true}; window.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => window.dispatchEvent(new PointerEvent('pointerup', o)), 1000); }''')
                    await asyncio.sleep(1.2)
                else:
                    await pg.keyboard.down('Enter'); await asyncio.sleep(1.0); await pg.keyboard.up('Enter'); await asyncio.sleep(0.2)
                holds += 1; continue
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
                    pref = arg('--pref')
                    if pref and pref != 'rest' and (chn >= 4 or not jump):  # 처음부터 하는 판은 1장부터 갈래 쪽 선택
                        sel = await pg.evaluate('MDG_TEST.prefPick(%r)' % pref); picks[(chn, idx)] = keys[sel]
                        await pick(sel, len(ch), True); await asyncio.sleep(0.25); continue
                    if idx == 0:
                        if c11 == 'H': await asyncio.sleep(0.3); continue
                        sel = keys.index(c11) if c11 in keys else 0
                    elif idx == 1:
                        sel = keys.index(c12) if c12 in keys else 0
                    elif idx == 7 and arg('--w11'):
                        sel = keys.index(arg('--w11')) if arg('--w11') in keys else 0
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
        npc = await pg.evaluate('MDG_TEST.npcScale()')
        clean = await pg.evaluate('MDG_TEST.clean')
        endb = await pg.evaluate('MDG_TEST.endBranch'); vil = await pg.evaluate('MDG_TEST.village')
        tutx = await pg.evaluate('MDG_TEST.tut')
        await b.close()
    S = SCRIPT[mode]
    got = (rec or {}).get('choices', {}).get('c1-1')
    lastch = max(chs) if chs else 1
    first = {1: 'c1-1', 2: 'c2-3', 3: 'c3-1', 4: 'c4-1', 5: 'c5-6'}.get(lastch, 'c1-1'); got2 = (rec or {}).get('choices', {}).get(first)
    want_rw = S.get('rewind.ch%d.%s' % (lastch, got2), [])
    want_first = next((e['lines'][0] for e in want_rw if 'lines' in e), '')
    rw_ok = bool(want_first) and any(want_first.replace('{별명}', '')[:8] in t for t in rewind_txt)
    exp_cb = None
    ch_ = (rec or {}).get('choices', {})
    if ch_.get('c1-1') == 'A' and ch_.get('c1-2') == 'B': exp_cb = 'cb.CB1.pullNotPush'
    if ch_.get('c1-1') == 'B' and ch_.get('c1-2') == 'A': exp_cb = 'cb.CB1.pushNotPull'
    oldhits = [t for t in texts if OLD.search(t)]
    res = {'mode': mode, 'size': size, 'input': inp, 'dpr': dpr, 'ok': ok, 'nerr': len(errs), 'errors': errs[:5],
           'c11': got, 'c12': ch_.get('c1-2'), 'w11': ch_.get('w1-1'), 'realScenes': realScenes, 'rewindOK': rw_ok, 'cb': cb, 'cbOK': cb == exp_cb, 'pat': pat,
           'dlgOverflow': ov['dlg'], 'cardOverflow': ov['card'], 'cardsBad': cards_bad[:8], 'oldNames': oldhits[:3],
           'code': (rec or {}).get('codes'), 'route': (rec or {}).get('route'), 'chapters': sorted(chs), 'noPages': no_pages, 'noMissing': no_missing[:6], 'npcScale': npc,
           'c2': {k: v for k, v in ((rec or {}).get('choices') or {}).items() if k.startswith(('c2', 'w2'))}, 'shots': n, 'holds': holds, 'endBranch': endb, 'village': vil, 'c45': {k: v for k, v in ((rec or {}).get('choices') or {}).items() if k.startswith(('c4', 'w4', 'c5', 'w5'))}, 'regrab': (rec or {}).get('regrab'), 'realSeen': [x for x in states if x in ('real',)] and True, 'states': '>'.join(states)[:400], 'out': out}
    dups = sorted({t for t in texts if texts.count(t) > 1} | {t for t in dir_texts if dir_texts.count(t) > 1} | (set(texts) & set(dir_texts)))
    res.update({'tutorial': {'chapters': tut_seen, 'fit': tut_fit, 'practice': tutx['log'], 'practiceRecClean': all(x['recSame'] for x in tutx['log']), 'practiceKeys': [k for k in ((rec or {}).get('choices') or {}) if 'practice' in k]}})
    res.update({'dirScenes': dir_seen, 'dirLines': len(dir_texts), 'dirExp': dir_exp, 'dirDirty': dir_dirty, 'dupLines': dups[:8], 'heroName': sum(1 for t in texts + dir_texts if '지우' in t), 'nickLeft': [t for t in texts + dir_texts if '별명' in t or '주인공' in t or '지우이' in t or '지우은' in t or '지우을' in t or '지우과' in t][:5], 'clean': clean, 'secs': round(time.time() - t_start), 'tap2': {'checked': len(one_tap), 'oneTapConfirmed': one_tap_bad[:6], 'tagMissing': tag_missing[:6], 'keyMoveBad': key_bad[:6]}})
    print(json.dumps(res, ensure_ascii=False))

if __name__ == '__main__':
    a = sys.argv[1:]
    asyncio.run(main(a[0], a[1], a[2], int(arg('--tmax', '2600'))))
