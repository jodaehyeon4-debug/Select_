#!/usr/bin/env python3
"""입력 시험: 키보드만 / 터치만(태블릿·폰)으로 타이틀 → 끝까지, 경로 A·B·H, 도감 스와이프.
python3 input_px.py [key|touch|all]"""
import sys, os, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file://' + os.path.abspath(os.path.join(HERE, '..', 'index_px.html'))
OUT = os.path.abspath(os.path.join(HERE, '..', 'shots_px', 'input'))
os.makedirs(OUT, exist_ok=True)
which = sys.argv[1] if len(sys.argv) > 1 else 'all'
errors, results = [], []


class Run:
    def __init__(self, pw, kind, mode, path, vp, touch):
        self.kind, self.mode, self.path, self.touch = kind, mode, path, touch
        self.b = pw.chromium.launch()
        ctx = self.b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=touch, is_mobile=touch, device_scale_factor=2 if touch else 1)
        self.pg = ctx.new_page(); self.ctx = ctx
        self.tag = f'{kind}_{mode}_{path}_{vp[0]}x{vp[1]}'
        self.pg.on('console', lambda m: m.type == 'error' and errors.append(f'{self.tag}: {m.text}'))
        self.pg.on('pageerror', lambda e: errors.append(f'{self.tag}: {e}'))
        self.pg.goto(URL)
        self.cdp = ctx.new_cdp_session(self.pg) if touch else None

    def ev(self, js): return self.pg.evaluate(js)
    def st(self): return self.ev('MDG_TEST.state')
    def ch(self): return self.ev('MDG_TEST.choices()')
    def until(self, pred, t=25, what=''):
        t0 = time.time()
        while time.time() - t0 < t:
            if pred(): return
            time.sleep(0.08)
        raise Exception(f'timeout {what} state={self.st()}')
    def shot(self, name, w=0.4): time.sleep(w); self.pg.screenshot(path=f'{OUT}/{name}_{self.tag}.png')
    # 터치
    def hit(self, hid):
        hs = [h for h in self.ev('MDG_TEST.hits()') if h['id'] == hid]
        if not hs: raise Exception('no hit ' + hid + ' state=' + str(self.st()))
        return hs[-1]
    def tap(self, hid):
        h = self.hit(hid); self.pg.touchscreen.tap(h['x'], h['y']); time.sleep(0.25)
    def tap_blank(self):
        vw, vh = self.ev('[innerWidth, innerHeight]'); self.pg.touchscreen.tap(vw * 0.5, vh * 0.12); time.sleep(0.12)
    def swipe(self, dx):
        vw, vh = self.ev('[innerWidth, innerHeight]'); x0, y = vw * 0.5, vh * 0.4
        self.cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y}]})
        for i in range(1, 9): self.cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + dx * i / 8, 'y': y}]}); time.sleep(0.016)
        self.cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); time.sleep(0.3)
    # 공통 동작
    def pick(self, i):
        """메뉴 항목 i 고르기. 키: 방향키로 커서만 옮기고(바로 안 골라지는지 확인) Enter"""
        self.until(lambda: len(self.ch()) > 0, what='menu'); time.sleep(0.35)
        if self.touch: self.tap(f'choice{i}'); return
        lay = self.ev('PX.menu.layout'); key = 'ArrowRight' if lay == 'sides' else 'ArrowDown'
        n0 = len(self.ch()); cur = self.ev('PX.menu.sel')
        for _ in range((i - cur) % n0):
            self.pg.keyboard.press(key); time.sleep(0.08)
            assert len(self.ch()) == n0 and not self.ev('PX.menu.locked'), 'arrow picked!'
        assert self.ev('PX.menu.sel') == i, f'sel {self.ev("PX.menu.sel")} != {i}'
        self.pg.keyboard.press('Enter'); time.sleep(0.3)
    def advance(self, stop, maxn=80):
        for _ in range(maxn):
            if stop(): return
            if len(self.ch()) > 0: return
            if self.ev('MDG_TEST.dlg()') is None: time.sleep(0.1); continue
            if self.touch: self.tap_blank()
            else: self.pg.keyboard.press('Enter'); time.sleep(0.1)
        if not stop() and len(self.ch()) == 0: raise Exception('advance stuck')

    def go(self):
        st = self.st
        self.until(lambda: st() == 'title', what='title'); time.sleep(0.6)
        assert self.ev('window.MDG_AUDIO ? MDG_AUDIO.current() : null') is None, 'audio before input'
        self.pick(0)
        self.until(lambda: st() == 'setup')
        self.pick(0 if self.mode == 'kid' else 1)
        self.pick(0)
        self.until(lambda: st() == 'nick')
        self.pick(1)
        self.pick(4)
        self.until(lambda: st() == 'ticket'); time.sleep(0.8)
        self.pick(0)
        self.until(lambda: st() == 'intro')
        self.until(lambda: self.ev('MDG_TEST.dlg()') is not None)
        if not self.touch: # 꾹 누름 반복: 한 번만 반응해야 함
            i0 = self.ev('MDG_TEST.dlg().i')
            for _ in range(6): self.pg.keyboard.down('Enter'); time.sleep(0.03)
            self.pg.keyboard.up('Enter'); time.sleep(0.1)
            d = self.ev('MDG_TEST.dlg()'); assert d is None or d['i'] - i0 <= 1, 'key repeat advanced pages'
        self.advance(lambda: st() != 'intro')
        self.until(lambda: st() == 'open')
        self.until(lambda: self.ev('MDG_TEST.dlg()') is not None)
        self.advance(lambda: st() != 'open')
        self.until(lambda: st() == 'read')
        self.advance(lambda: False)
        if self.path == 'H': self.ev('MDG_TEST.setTime(3)')
        self.pick(0)
        self.until(lambda: st() == 'choose')
        time.sleep(0.4)
        if self.path == 'H':
            self.until(lambda: st() in ('move', 'scene'), 12)
        elif self.path == 'A':
            if self.touch:
                self.shot('choose'); self.tap('lever')
            else:
                self.pg.keyboard.press('ArrowRight'); time.sleep(0.5)
                assert st() == 'choose' and self.ev('PX.menu.sel') == 1, 'arrow picked in choose'
                self.shot('choose_cursor_right', 0.2)
                self.pg.keyboard.press('Enter')
        else:
            self.pick(0)
        self.until(lambda: st() == 'scene', 15)
        self.advance(lambda: st() != 'scene')
        self.until(lambda: st() == 'dex'); time.sleep(0.7)
        if self.touch:
            self.swipe(-160); assert self.ev('MDG_TEST.dexPageNow') == 1, 'swipe left'
            self.swipe(160); assert self.ev('MDG_TEST.dexPageNow') == 0, 'swipe right'
            self.tap('phil3'); assert self.ev('MDG_TEST.dexPageNow') == 3
            self.tap('next'); assert self.ev('MDG_TEST.dexPageNow') == 0
            self.tap('gear'); time.sleep(0.3); assert self.ev('MDG_TEST.choices()')[0] == '음악'; self.tap('choice2'); time.sleep(0.4); self.tap('choice3'); time.sleep(0.4)
            self.shot('dex', 0.2); self.tap('nextItem')
            self.until(lambda: st() == 'transit'); self.shot('transit', 1.2)
        else:
            assert self.ev('MDG_TEST.focus') == 'phil0'
            self.pg.keyboard.press('ArrowRight'); time.sleep(0.1); assert self.ev('MDG_TEST.dexPageNow') == 0, 'arrow changed page'
            self.pg.keyboard.press('Enter'); time.sleep(0.1); assert self.ev('MDG_TEST.dexPageNow') == 1
            self.shot('dex_focus', 0.2)
            for _ in range(3): self.pg.keyboard.press('Shift+Tab'); time.sleep(0.05)
            assert self.ev('MDG_TEST.focus') == 'prev', self.ev('MDG_TEST.focus')
            self.pg.keyboard.press('Enter'); time.sleep(0.15); assert self.ev('MDG_TEST.dexPageNow') == 0
            self.pg.keyboard.press('Shift+Tab'); time.sleep(0.1); assert self.ev('MDG_TEST.focus') == 'nextItem', self.ev('MDG_TEST.focus')
            self.pg.keyboard.press('m'); time.sleep(0.3); assert self.ev('MDG_TEST.choices()')[0] == '음악'
            self.pg.keyboard.press('Enter'); time.sleep(0.4); assert self.ev('MDG_PX_AUDIO.prefs.music') == False
            self.pg.keyboard.press('Escape'); time.sleep(0.4); assert len(self.ch()) == 0 and self.ev('MDG_TEST.focus') == 'nextItem'
            self.shot('dex_next_focus', 0.2)
            self.pg.keyboard.press('Enter')
            self.until(lambda: st() == 'transit'); time.sleep(0.8); self.pg.keyboard.press('Enter')  # 빨리 넘기기
        self.until(lambda: st() == 'end'); time.sleep(1.2)
        self.until(lambda: self.ev('MDG_TEST.dlg()') is not None or len(self.ch()) > 0)
        self.advance(lambda: False)
        rec = self.ev('JSON.stringify(MDG_TEST.rec.choices)')
        self.pick(0)
        self.until(lambda: st() == 'title')
        results.append(f'{self.tag} ok {rec}')
        self.b.close()


with sync_playwright() as pw:
    runs = []
    if which in ('key', 'all'):
        for path in 'ABH': runs.append(('key', 'kid' if path != 'B' else 'adult', path, (1024, 768), False))
    if which in ('touch', 'all'):
        vps = [(1024, 768), (768, 1024), (375, 740)]
        if len(sys.argv) > 2: vps = [v for v in vps if str(v[0]) == sys.argv[2]]
        for vp in vps:
            for path in 'ABH': runs.append(('touch', 'kid' if path != 'B' else 'adult', path, vp, True))
    for r in runs:
        try: Run(pw, *r).go()
        except Exception as e: errors.append(f'{r}: FAIL {e}')
for x in results: print(x)
print('errors:', len(errors)); [print(' ', e) for e in errors]
