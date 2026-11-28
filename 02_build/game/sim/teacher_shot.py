# 선생님 화면·이어 하기(코드) 시험
import os, json, subprocess
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
url = 'file://' + os.path.join(root, 'index.html')
# node 로 1장 코드 6개 만들기(어린이 3, 어른 3)
js = r"""
const C=require('./src/core.js'),fs=require('fs');const D=C.normalizeData({chapterFiles:[JSON.parse(fs.readFileSync('../data/chapter1.json'))]});
const out=[];['kid','kid','kid','kid','adult'].forEach((m,i)=>{const r=C.newRecord({mode:m});C.chapterItems(D,1,m,'star').forEach((id,j)=>{const v=C.variant(D,id,m);r.choices[id]=v.choices[(i+j)%v.choices.length].key;});r.chapterDone=1;r.route=C.decideRoute(D,r);out.push(C.prettyCode(C.encodeChapter(D,r,1)));});console.log(JSON.stringify(out));"""
codes = json.loads(subprocess.check_output(['node', '-e', js], cwd=root))
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1024, 'height': 768})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url + '#teacher'); pg.wait_for_timeout(300)
    pg.fill('#tRoom', '5-1'); pg.fill('#tPaste', '\n'.join(codes) + '\nZZZZ ZZZ'); pg.click('#tAdd'); pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(root, 'shots', '20_teacher_collect.png'), full_page=True)
    pg.click('[data-tab="ch1"]'); pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(root, 'shots', '21_teacher_ch1.png'), full_page=True)
    pg.click('[data-tab="tools"]'); pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(root, 'shots', '22_teacher_tools.png'), full_page=True)
    # 이어 하기: 코드로
    pg.goto(url); pg.wait_for_timeout(200); pg.click('#bCont'); pg.wait_for_timeout(100)
    pg.fill('#cc1', codes[0].replace('0', 'O').lower()); pg.fill('#cc2', ''); pg.click('#bGo'); pg.wait_for_timeout(300)
    where = pg.inner_text('#screen')[:80]
    pg.goto(url); pg.wait_for_timeout(200); pg.click('#bCont'); pg.fill('#cc1', 'ABCD EFG'); pg.click('#bGo'); pg.wait_for_timeout(100)
    bad = pg.inner_text('#cErr'); pg.screenshot(path=os.path.join(root, 'shots', '23_continue_bad.png'), full_page=True)
    print(json.dumps({'codes': codes, 'afterGoodCode': where, 'badMsg': bad, 'errors': errs}, ensure_ascii=False))
    b.close()
