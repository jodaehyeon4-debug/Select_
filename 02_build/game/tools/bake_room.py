#!/usr/bin/env python3
"""bake_room — 2·3장 실내 무대 아틀라스 굽기(draw_stage_room.py 의 방 그림 함수 + draw_slides_ch3.py 환등 그림).

python3 draw_stage_room.py bake  (또는 python3 bake_room.py)
→ tools/room_atlas.png · room_atlas.json · room_assets.js(window.ROOM_ASSETS = {img, frames, info})
층: jr_L/jr_P_back · jr_*_table · jr_*_win(창틀 덮개) · sj_*_back · sj_*_win · bal_0..14(저울 틀, 기울기 -1..1) · plq_<그림>(접시 위 나무 패)
    · wt / wt_glow / wt_ghost(놋쇠 추) · con_<상태>(버튼판) · sl_*(환등 그림)
info: 층마다 디자인 좌표 원점(ox, oy)과 움직이는 것의 자리(디자인 좌표). 엔진: 화면 원점 = round((W - BW)/2) + ox 등(side_room.js)"""
import os, sys, json, base64, math
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image
import draw_stage_room as D
from draw_slides_ch3 import slides
from dirpx import Canvas

T = os.path.dirname(os.path.abspath(__file__))
# 넓은 캔버스(BW, BH, ox, oy) — 가로 디자인 336×189 → 420×236(화면 W 336~400·H 189~225 덮음, 방은 화면 아래에 맞춤), 세로 256×180 → 380×300(화면 W 250~375·SH 170~240 덮음)
BIG = {'L': (420, 236, 42, 40), 'P': (380, 300, 62, 60)}   # 가로: 방을 화면 아래에 맞춤(H 189~225 → 위로 36칸까지 더 보임)
DES = {'L': (336, 189), 'P': (256, 180)}


def img(cv):
    return cv.image()


def crop(cv):
    im = cv.image(); bb = im.getbbox(); return im.crop(bb), bb


SIGNS = {   # side.js SIGN 과 같은 9×9 그림(k = 먹선, 그 밖 글자 = 밝은 결)
    'talk': ['.kkkkkkk.', 'kccccccck', 'kc.c.c.ck', 'kcccccccck'[:9], '.kkkkckk.', '....kk...', '...k.....'],
    'door': ['.kkkkkkk.', '.kwwwwwk.', '.kwwwwwk.', '.kwwwwwk.', '.kwwwwyk.', '.kwwwwwk.', '.kkkkkkk.'],
    'arrow': ['....k....', '...kyk...', '..kyyyk..', '.kkyyykk.', '...kyk...', '...kyk...', '...kkk...'],
    'shelf': ['kkkkkkkkk', 'k.r.b.g.k', 'kkkkkkkkk', 'k.b.r.y.k', 'kkkkkkkkk', 'k.......k', 'kkkkkkkkk'],
    'pill': ['...kkk...', '..kwwwk..', '..kkkkk..', '..krrrk..', '..krwrk..', '..krrrk..', '..kkkkk..'],
    'box': ['.kkkkkkk.', 'kyyyyyyyk', 'kkkkkkkkk', 'kwwwywwwk', 'kwwwywwwk', 'kwwwwwwwk', 'kkkkkkkkk'],
    'ring': ['...kkk...', '..kyyyk..', '.ky...yk.', '.ky...yk.', '.ky...yk.', '..kyyyk..', '...kkk...'],
    'heart': ['.kk...kk.', 'krrk.krrk', 'krrrkrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...'],
    'house': ['....k....', '...kyk...', '..kyyyk..', '.kyyyyyk.', 'kkkkkkkkk', '.kwwkwwk.', '.kkkkkkk.'],
    'dam': ['b.b.b.b.b', '.b.b.b.b.', 'kkkkkkkkk', 'kyyykyyyk', 'kkkkkkkkk', 'kyykyyyyk', 'kkkkkkkkk'],
    'hand': ['..k.k.k..', '.kykykyk.', '.kykykyk.', '.kyyyyykk', '.kyyyyyyk', '..kyyyyk.', '...kkk...'],
    'walk': ['....kk...', '...kkkk..', '..k.kk.k.', '....kk...', '...k..k..', '..k....k.', '.........'],
    'bell': ['....k....', '...kyk...', '..kyyyk..', '..kyyyk..', '.kyyyyyk.', 'kkkkkkkkk', '....k....'],
    'link': ['.........', '.kkk.kkk.', 'ky.kky.yk', 'ky.yky.yk', 'ky.kky.yk', '.kkk.kkk.', '.........'],
    'coin': ['..kkkkk..', '.kyyyyyk.', 'kyykyyyyk', 'kyykyyyyk', 'kyyyyyyyk', '.kyyyyyk.', '..kkkkk..'],
    'bridge': ['.........', 'k.k.k.k.k', 'kkkkkkkkk', 'kwwwkwwwk', 'kkk...kkk', 'k.......k', 'k.......k'],
}


def plaque(tok):
    P = D.JR; cv = Canvas(13, 12)
    cv.rect(1, 1, 11, 10, P['d3']); cv.hline(1, 11, 1, P['d4']); cv.vline(11, 1, 10, P['d2'])
    cv.rect(0, 0, 13, 1, D.O); cv.rect(0, 11, 13, 1, D.O); cv.vline(0, 0, 11, D.O); cv.vline(12, 0, 11, D.O)
    for j, r in enumerate(SIGNS[tok]):
        for i, ch in enumerate(r):
            if ch == 'k': cv.put(2 + i, 3 + j - 1, P['d0'])
            elif ch != '.': cv.put(2 + i, 3 + j - 1, P['d4'] if ch in 'cwy' else P['l2'] if ch == 'r' else P['b2'])
    return cv.image()


def token(cv, x, y, glow=False, ghost=False):
    """주인공이 얹는 '놋쇠 테 나무 패(추)'(7×8, 바닥 y, 가운데 x) — 연출 시트 hold_weight 의 손에 든 그림과 같은 모양·색
    (주황 테 5×5 + 밝은 가운데 + 나무 밑단). ghost = 미리 보기 점선 + 아래 화살"""
    J = D.JR; rr = ['.OOOOO.', 'OsssssO', 'OsdddsO', 'OsdvdsO', 'OsdddsO', 'OsssssO', 'OwwwwwO', '.OOOOO.']
    key = {'O': D.O, 's': J['l2'] if glow else J['l1'], 'd': J['l3'] if glow else J['l2'], 'v': J['l4'] if glow else J['l3'], 'w': '#7E4A38'}
    for j, r in enumerate(rr):
        for i, ch in enumerate(r):
            if ch == '.': continue
            X, Y = x - 3 + i, y - len(rr) + 1 + j
            if ghost:
                if ch == 'O': cv.put(X, Y, J['l3'])
                elif (X + Y) % 2 == 0: cv.put(X, Y, J['l2'])
            else: cv.put(X, Y, key[ch])
    if ghost: D.icon(cv, 'down', x - 4, y + 2, J['l2'])


def main():
    frames, info = {}, {'big': BIG, 'des': DES, 'jr': {}, 'sj': {}}
    for L in ('L', 'P'):
        W, H = DES[L]; pt = L == 'P'
        inf = {}; cv, R = D.jr_room(W, H, portrait=pt, only='back', big=BIG[L], info=inf); frames['jr_%s_back' % L] = img(cv)
        cv, _ = D.jr_room(W, H, portrait=pt, only='table', big=BIG[L], info={}); frames['jr_%s_table' % L] = img(cv)
        cv, _ = D.jr_room(W, H, portrait=pt, only='winframe', big=BIG[L]); frames['jr_%s_win' % L] = img(cv)
        info['jr'][L] = inf
        inf = {}; cv, R = D.sj_room(W, H, portrait=pt, only='back', big=BIG[L], info=inf); frames['sj_%s_back' % L] = img(cv)
        cv, _ = D.sj_room(W, H, portrait=pt, only='winframe', big=BIG[L]); frames['sj_%s_win' % L] = img(cv)
        info['sj'][L] = inf
    # 저울 틀 15칸(기울기 t = (i-7)/7): 받침 (50, 52) 기준, 고정 자르기 상자
    BX, BY, box = 50, 52, (6, 6, 94, 58)
    pans = []
    for i in range(15):
        t = (i - 7) / 7; cv = Canvas(100, 64); D.balance(cv, D.JR, BX, BY, t=t, tokL=None, tokR=None)
        frames['bal_%d' % i] = cv.image().crop(box)
        py = BY - 30; tilt = 7 * t; ly = py - round(tilt); ry = py + round(tilt)
        pans.append([[-30, ly + 17 - BY], [30, ry + 17 - BY]])   # 접시 윗면(받침 기준 dx, dy)
    info['bal'] = {'ox': BX - box[0], 'oy': BY - box[1], 'pans': pans, 'ring': [0, -30 + 6], 'hang': [0, -30 + 19]}
    for k in SIGNS: frames['plq_' + k] = plaque(k)
    for nm, kw in (('wt', {}), ('wt_glow', {'glow': True}), ('wt_ghost', {'ghost': True})):   # 대본 v3: 주인공이 접시에 얹는 것 = 나무 패
        cv = Canvas(12, 18); token(cv, 5, 11, **kw); frames[nm] = cv.image()
    cv = Canvas(9, 6); J = D.JR; cv.rect(0, 1, 9, 4, J['b0']); cv.hline(0, 8, 1, J['b1']); cv.rect(1, 0, 7, 1, '#4A4038'); cv.put(4, 3, J['d0']); frames['lid'] = cv.image()   # 어른 두 갈래 문항: 수평 고리를 덮은 녹슨 쇠뚜껑
    info['wt'] = {'ox': 5, 'oy': 11}
    # 버튼판 상태(받침 바닥 가운데 (40, 44) 기준) — 같은 전등 빛을 판에도
    st = {'idle': {}, 'pv_up': {'pv': 'up'}, 'pv_down': {'pv': 'down'}, 'pv_mid': {'pv': 'mid'}, 'pk_mid': {'pv': 'mid', 'coin_gone': True}, 'pk_up': {'picked': 'up'}, 'pk_down': {'picked': 'down'}}
    for coin in (False, True):
        for nm, kw in st.items():
            if nm in ('pv_mid', 'pk_mid') and not coin: continue
            cv = Canvas(80, 50); D.console(cv, D.SJ, 40, 44, coin=coin, **kw)
            D.light(cv, 40, 44 - 30, 30, D.SJ_WARM, 0.6)
            frames['con_%s%s' % (nm, '_c' if coin else '')] = cv.image().crop((10, 0, 70, 50))
    info['con'] = {'ox': 30, 'oy': 44}
    frames['sj_clock'] = D.sj_clock().image(); info['clk'] = {'ox': 16, 'oy': 20}   # 벽 별 시계(엔진이 화면 오른쪽 위에 그림)
    sl, idx = slides()
    for k, cv in sl.items(): frames[k] = cv.image()
    info['slides'] = idx
    # 묶기
    names = sorted(frames, key=lambda n: -frames[n].size[1]); Wd = 1024; x = y = rowh = 0; pos = {}
    for n in names:
        w, h = frames[n].size
        if x + w > Wd: x = 0; y += rowh + 1; rowh = 0
        pos[n] = [x, y, w, h]; x += w + 1; rowh = max(rowh, h)
    sheet = Image.new('RGBA', (Wd, y + rowh))
    for n in names: sheet.paste(frames[n], tuple(pos[n][:2]))
    out = os.path.join(T, 'room_atlas'); sheet.save(out + '.png', optimize=True)
    json.dump({'frames': pos, 'info': info}, open(out + '.json', 'w'), ensure_ascii=False)
    b64 = base64.b64encode(open(out + '.png', 'rb').read()).decode()
    open(os.path.join(T, 'room_assets.js'), 'w').write('window.ROOM_ASSETS = ' + json.dumps({'img': 'data:image/png;base64,' + b64, 'frames': pos, 'info': info}, ensure_ascii=False) + ';\n')
    print('room atlas', sheet.size, len(pos), 'frames', os.path.getsize(out + '.png') // 1024, 'KB')


if __name__ == '__main__':
    main()
