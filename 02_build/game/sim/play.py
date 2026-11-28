# headless 시험 플레이: python3 sim/play.py [kid|adult] [hash]
import sys, json, os
from playwright.sync_api import sync_playwright
mode = sys.argv[1] if len(sys.argv) > 1 else 'kid'
hashp = sys.argv[2] if len(sys.argv) > 2 else ''
W = int(os.environ.get('W', '1024')); H = int(os.environ.get('H', '768'))
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
shots = os.path.join(root, 'shots'); os.makedirs(shots, exist_ok=True)
url = 'file://' + os.path.join(root, 'index.html') + ('#' + hashp if hashp else '')
errs = []
def snap(pg, name):
    if os.environ.get('SHOTS', '1') == '1': pg.screenshot(path=os.path.join(shots, f'{name}.png'), full_page=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': W, 'height': H})
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    if os.environ.get('NOLS') == '1':
        pg.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})")
    pg.goto(url); pg.wait_for_timeout(300)
    tag = f'{mode}_{W}'
    snap(pg, f'01_title_{tag}')
    pg.click('#bStart'); pg.wait_for_timeout(100)
    pg.click(f'#segMode button[data-v="{mode}"]')
    pg.fill('#inNick', '시험' + mode[:1]); pg.fill('#inRoom', '')
    snap(pg, f'02_setup_{tag}')
    pg.click('#bGo'); pg.wait_for_timeout(200)
    snap(pg, f'03_intro_{tag}')
    for _ in range(12):
        if pg.query_selector('#bNext') and not pg.query_selector('#bGo'): pg.click('#bNext'); pg.wait_for_timeout(150)
    snap(pg, f'04_open_{tag}')
    for _ in range(12):
        if pg.query_selector('#bGo'): pg.click('#bGo'); pg.wait_for_timeout(150)
    ph = set(); scene_shots = 0
    steps = 0; shot_items = 0; picks = json.loads(os.environ.get('PICKS', '[]'))
    while steps < 200:
        steps += 1
        if pg.query_selector('.ticket') and pg.query_selector('#bStop'):
            nx = pg.query_selector('#bNextCh')
            if os.environ.get('FULL') == '1' and nx:
                nx.click(); pg.wait_for_timeout(200)
                for _ in range(12):
                    if pg.query_selector('#bGo'): pg.click('#bGo'); pg.wait_for_timeout(150)
                continue
            break
        if pg.query_selector('#bKeep'):
            snap(pg, f'11_regrab_{tag}'); pg.click('#bKeep'); pg.wait_for_timeout(300); snap(pg, f'12_ending_{tag}'); pg.click('#bRes'); pg.wait_for_timeout(400); snap(pg, f'13_result_{tag}'); break
        txt = pg.inner_text('#screen')
        if '글 준비 중' in txt or '[더미]' in txt: ph.add(txt[txt.find('[')][:0] + txt[txt.find('['):txt.find(']', txt.find('['))+1])
        sn = pg.query_selector('#bSceneNext')
        if sn:
            if scene_shots < 3: snap(pg, f'07b_scenepart{scene_shots}_{tag}'); scene_shots += 1
            sn.click(); pg.wait_for_timeout(150); continue
        # 읽기 단계
        r = pg.query_selector('#readyRow:not([hidden]) #bReady')
        if r:
            if shot_items < 2: snap(pg, f'05_read{shot_items}_{tag}')
            r.click(); pg.wait_for_timeout(120); continue
        ch = pg.query_selector_all('#choices .choice:not([disabled])')
        if ch:
            if shot_items < 2: snap(pg, f'06_choose{shot_items}_{tag}'); shot_items += 1
            if picks: k = picks.pop(0)
            else: k = None
            if k == 'H':
                pg.wait_for_timeout(int(os.environ.get('HWAIT', '32000'))); continue
            target = pg.query_selector(f'#choices .choice[data-key="{k}"]') if k else ch[0]
            (target or ch[0]).click(); pg.wait_for_timeout(2600); continue
        n = pg.query_selector('#bNext')
        if n:
            if pg.query_selector('.fogcard') and shot_items <= 2: snap(pg, f'07_scene{shot_items}_{tag}')
            elif pg.query_selector('.phil') and shot_items <= 2: snap(pg, f'08_phil{shot_items}_{tag}')
            n.click(); pg.wait_for_timeout(200); continue
        rs = pg.query_selector('#choices .choice[data-v]')
        if rs: rs.click(); pg.wait_for_timeout(150); continue
        pg.wait_for_timeout(300)
    snap(pg, f'09_station_{tag}')
    st = pg.evaluate('JSON.stringify({rec: MDG_G.rec, tag: MDG_G.dataTag})')
    prev = pg.query_selector('#bPreview')
    if prev:
        prev.click(); pg.wait_for_timeout(300); snap(pg, f'10_preview_{tag}')
    print(json.dumps({'steps': steps, 'placeholders_ch1': sorted(ph), 'errors': errs, 'state': json.loads(st)}, ensure_ascii=False)[:3000])
    b.close()
