#!/usr/bin/env python3
"""어른판 인물 — 주인공(29세, 36칸, 남색 코트 + 이끼색 머플러), 송재민(입사 동기, 하늘색 셔츠 + 주황 넥타이), 한서윤(선배, 분홍 가디건 + 긴 머리).
어린이 셋과 같은 머리 조각(닮은 얼굴)을 어른 인형(draw_dir_adults.frame)에 얹음 → 축척 36칸, 걸음 보폭 3칸.
누운 자세는 칸이 넓어 따로: hero_a_bed(56×34). 출력: assets_src/dir/{hero_a,jaemin_a,seoyun_a,hero_a_bed}.png + .json"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
import draw_dir_adults as AD
from draw_dir_kids import HEAD_HERO, HEAD_JAEMIN, HEAD_SEOYUN, FACE

OUT = AD.OUT; GROUND = AD.GROUND
FK = dict(FACE)  # 아이 머리 조각과 같은 표정 자리
STY = {
    'hero_a': dict(head=HEAD_HERO, faces=FK, hy=26, muffler=True, detail='coat', garment='coat', remap={'T': 'N', 't': 'v', 'P': 'N', 'p': 'v', 'i': 'v', 'D': 'o', 'd': 'O', 'k': 'v'}),
    'hero_a_hat': dict(head=HEAD_HERO, faces=FK, hy=26, muffler=True, cap=True, detail='coat', garment='coat', remap={'T': 'N', 't': 'v', 'P': 'N', 'p': 'v', 'i': 'v', 'D': 'o', 'd': 'O', 'k': 'v'}),   # 게임 속(기관사 모자 + 코트·머플러)
    'hero_ah': dict(head=HEAD_HERO, faces=FK, hy=26, garment='knit', remap={'T': 'G', 't': 'g', 'P': 'G', 'p': 'g', 'i': 'g', 'D': 'o', 'd': 'O', 'k': 'j'}),   # 집(연회색 니트, 머플러 없음)
    'jaemin_a': dict(head=HEAD_JAEMIN, faces=FK, hy=26, garment='shirt', remap={'T': 'U', 't': 'u', 'P': 'U', 'p': 'u', 'i': '1', 'D': 'N', 'd': 'v', 'k': 'u'}),
    'seoyun_a': dict(head=HEAD_SEOYUN, faces=FK, hy=26, long_hair=True, garment='cardi', remap={'T': '4', 't': '5', 'P': 'I', 'p': 'J', 'i': 'J', 'D': '0', 'd': 'O', 'k': '6'}),
}


def common(A, base):
    A['idle'] = ([dict(base), dict(base, sdy=1), dict(base, sdy=1, head='b'), dict(base)], 3, True)
    walk = []
    for i, (fx, fl, bx, bl, bob) in enumerate(AD.WALK):
        sw = round(-(fx - 20) * 0.45)
        walk.append(dict(base, by=bob, fF=(fx, GROUND - 2 - fl), fB=(bx, GROUND - 2 - bl), tail=i // 2, aF=((24 + sw // 2, 22 + bob), (25 + sw, 26 + bob)), aB=((21 - sw // 2, 22 + bob), (21 - sw, 26 + bob))))
    A['walk'] = (walk, 10, True)
    A['talk'] = ([dict(base, head='m', aF=((25, 21), (27, 24))), dict(base, aF=((25, 21), (27, 24)))], 6, True)
    return walk


def hero_poses():
    A = {}; base = dict(fF=(23, 37), fB=(17, 37), hunch=0.1)
    walk = common(A, base)
    A['walk_sad'] = ([dict(w, head='d', hdx=1, hdy=1, hunch=0.3) for w in walk], 8, True)
    A['stop'] = ([dict(base, lean=-1)], 1, False)
    A['look_up'] = ([dict(base, head='u', hdx=-1, hdy=-1, lean=-1)], 1, False)
    A['look_down'] = ([dict(base, head='d', hdx=1, hdy=1, hunch=0.3), dict(base, head='d', hdx=1, hdy=1, hunch=0.3, sdy=1)], 2, True)
    A['hesitate'] = ([dict(base, head='t', sdy=1, aF=((24, 21), (26, 23))), dict(base, head='t', sdy=1, lean=1, hipx=1, fF=(25, 37), aF=((25, 20), (29, 18))), dict(base, head='b', sdy=1, aF=((24, 21), (25, 24))), dict(base, head='t', sdy=2, lean=-1, hipx=-1, fB=(16, 37), aF=((23, 22), (23, 26)))], 4, True)
    A['step_back'] = ([dict(base, lean=-1, fB=(15, 36), head='t'), dict(base, lean=-1, hipx=-1, fB=(14, 37), head='t'), dict(base, hipx=-1, fB=(15, 37), head='t')], 7, False)
    A['sigh'] = ([dict(base, head='c'), dict(base, head='c', sdy=1, hdy=1), dict(base, head='c', sdy=2, hdy=2, hunch=0.4), dict(base, head='d', sdy=1, hdy=1)], 5, False)
    A['cough'] = ([dict(base, head='x' if i else 's', lean=i % 3, sdy=i % 3, aF=((26, 20), (28 + i % 2, 15 + i % 3))) for i in range(4)], 9, True)
    A['rub_eyes'] = ([dict(base, head='c' if i % 2 == 0 else 's', aF=((26, 20), (27 + i % 2, 13 + i % 2))) for i in range(4)], 6, True)
    A['peek'] = ([dict(base, lean=2, hdx=1, hunch=0.5, aF=((26, 21), (28, 22))), dict(base, lean=2, hdx=1, hunch=0.5, head='b', aF=((26, 21), (28, 22)))], 2, True)
    A['surprise'] = ([dict(base, head='w', by=-2, aF=((26, 18), (28, 14)), aB=((19, 18), (16, 14))), dict(base, head='w', aF=((26, 20), (28, 19)), aB=((20, 20), (18, 19)))], 8, False)
    A['reach'] = ([dict(base, lean=1, aF=((26, 20), (29, 20))), dict(base, lean=2, hipx=1, aF=((27, 20), (31, 19)), head='t')], 5, False)
    A['push'] = ([dict(base, lean=2, hipx=1, aF=((27, 20), (31, 19))), dict(base, lean=3, hipx=2, aF=((28, 20), (32, 19)))], 4, True)
    A['call'] = ([dict(base, head='m', lean=1, aF=((26, 19), (28, 15)))], 1, False)
    A['brush'] = ([dict(base, head='s', aF=((26, 20), (25, 22))), dict(base, head='x', sdy=1, aF=((26, 21), (24, 24)))], 8, True)
    A['turn'] = ([dict(base, head='t', lean=-1)], 1, False)
    A['turn_away'] = ([dict(base, head='t', lean=-1), dict(base, head='d', hdx=1, hdy=1)], 6, False)
    A['stumble'] = ([dict(base, head='w', lean=2, fF=(27, 36), aF=((26, 18), (29, 16))), dict(base, head='x', lean=1, by=1), dict(base, head='t')], 7, False)
    A['fix_muffler'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((25, 19), (24, 17)), aB=((21, 19), (22, 17))), dict(base, head='c', hdx=1, hdy=1, aF=((25, 19), (23, 18)), aB=((21, 19), (21, 18)))], 3, True)
    A['give_bill'] = ([dict(base, lean=1, aF=((26, 20), (30, 20)), item='bill')], 1, False)
    A['bow'] = ([dict(base, hunch=0.8, hdx=2, hdy=2, head='c'), dict(base, hunch=1.1, hdx=3, hdy=3, head='c'), dict(base)], 5, False)
    A['hold_cd'] = ([dict(base, aF=((25, 22), (27, 23)), aB=((22, 22), (25, 23)), item='cdh')], 1, False)
    A['phone'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((25, 21), (27, 20)), item='phone'), dict(base, head='b', hdx=1, hdy=1, aF=((25, 21), (27, 20)), item='phone')], 2, True)
    A['fidget'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((24, 22), (25, 25)), aB=((21, 22), (24, 25))), dict(base, head='t', hdx=1, hdy=1, sdy=1, aF=((24, 22), (25, 26)), aB=((21, 22), (24, 24)))], 3, True)
    seat = dict(hy=30, chair=True, hunch=0.15, fF=(28, 37), fB=(27, 37), kF=(28, 30), kB=(27, 31), aF=((25, 25), (28, 27)), aB=((22, 25), (25, 28)))
    A['sit_chair'] = ([dict(seat), dict(seat, sdy=1), dict(seat, sdy=1, head='b'), dict(seat)], 2, True)
    A['write'] = ([dict(seat, head='d', hdx=1, hdy=1, lean=1, aF=((26, 25), (30, 26)), item='pencil'), dict(seat, head='d', hdx=1, hdy=1, lean=1, aF=((26, 25), (31, 26)), item='pencil')], 5, True)
    A['erase'] = ([dict(seat, head='t', hdx=1, hdy=1, lean=1, aF=((26, 25), (29 + (i % 2) * 2, 26)), item='eraser') for i in range(4)], 10, True)
    A['sit_eat'] = ([dict(seat, aF=((26, 25), (29, 26)), item='spoon'), dict(seat, aF=((26, 24), (28, 20)), item='spoon', head='m'), dict(seat, aF=((26, 25), (29, 26)), item='spoon')], 3, True)
    A['spoon_down'] = ([dict(seat, head='d', hdx=1, hdy=1, aF=((26, 25), (30, 27)), item='spoon'), dict(seat, head='d', hdx=1, hdy=1)], 3, False)
    A['sit_phone'] = ([dict(seat, head='d', hdx=1, hdy=1, aF=((26, 24), (28, 22)), item='phone'), dict(seat, head='b', hdx=1, hdy=1, aF=((26, 24), (28, 22)), item='phone')], 2, True)
    A['sit_type'] = ([dict(seat, head='d', hdx=1, hdy=1, aF=((26, 24), (28, 22 + (i % 2))), aB=((23, 24), (26, 23 - (i % 2))), item='phone') for i in range(2)], 6, True)
    A['reach_desk'] = ([dict(seat, lean=1, aF=((26, 24), (30, 25))), dict(seat, lean=2, aF=((27, 23), (32, 24)), item='cdh'), dict(seat, lean=1, aF=((26, 24), (30, 25)))], 5, False)
    A['insert_cd'] = ([dict(seat, lean=2, aF=((27, 23), (32, 24)), item='cdh'), dict(seat, lean=3, aF=((28, 23), (33, 24)))], 5, False)
    A['sit_glow'] = ([dict(seat, lean=1, hdx=1, glow=True), dict(seat, lean=1, hdx=1, head='b', glow=True)], 2, True)   # 검수 v4: 모니터 반사광 1칸
    A['peek_back'] = ([dict(seat, head='t', lookback=True, lean=-1)], 1, False)
    A['stand'] = ([dict(base, hunch=0.0)], 1, False)
    A['hold_watch'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((25, 21), (28, 22)), aB=((22, 21), (26, 22)), item='clock'), dict(base, head='b', hdx=1, hdy=1, aF=((25, 21), (28, 22)), aB=((22, 21), (26, 22)), item='clock')], 2, True)
    A['palms'] = ([dict(base, head='d', hdx=1, hdy=1, aF=((25, 22), (28, 23)), aB=((22, 22), (26, 23))), dict(base, head='b', hdx=1, hdy=1, aF=((25, 22), (28, 23)), aB=((22, 22), (26, 23)))], 2, True)
    A['sit_palms'] = ([dict(hy=30, chair=True, hunch=0.3, fF=(28, 37), fB=(27, 37), kF=(28, 30), kB=(27, 31), head='d', hdx=1, hdy=1, aF=((25, 25), (28, 25)), aB=((22, 25), (26, 25)))], 1, False)
    A['reach_coin'] = ([dict(hy=30, chair=True, hunch=0.3, fF=(28, 37), fB=(27, 37), kF=(28, 30), kB=(27, 31), lean=2, aF=((27, 23), (32, 24)), item='coin'), dict(hy=30, chair=True, hunch=0.3, fF=(28, 37), fB=(27, 37), kF=(28, 30), kB=(27, 31), lean=2, aF=((27, 23), (32, 25)))], 3, False)
    # ── cut.5 폭설의 길(어른판): 앞으로 숙여 눈보라를 맞음 · 버팀 · 발 빼기 · 떨어뜨림 · 웅크림 · 보도 턱에 웅크려 앉음
    A['walk_snow'] = ([dict(w, head='c', hunch=0.5, lean=1, hdx=1, aF=((25, 22 + w.get('by', 0)), (27, 23 + w.get('by', 0)))) for w in walk], 10, True)
    A['walk_snow2'] = ([dict(w, head='d', hunch=0.8, lean=1, hdx=1, hdy=1, sdy=1, aF=((25, 23 + w.get('by', 0)), (27, 24 + w.get('by', 0)))) for w in walk], 10, True)
    br = dict(base, fF=(27, 37), fB=(13, 37), hunch=0.7, lean=2, hipx=1, head='c', hdx=1, hdy=1)
    A['brace'] = ([dict(br, aF=((26, 22), (28, 24)), aB=((21, 22), (18, 26))), dict(br, sdy=1, hdy=2, aF=((26, 23), (28, 25)), aB=((21, 23), (18, 27)))], 6, True)
    A['pull'] = ([dict(br, aF=((26, 22), (28, 24))), dict(br, lean=0, hunch=0.3, head='x', by=-1, fB=(15, 35), kB=(15, 31), aF=((25, 21), (27, 20)), aB=((21, 21), (17, 19))),
                  dict(br, lean=-1, hunch=0.2, head='x', by=-1, fB=(15, 35), kB=(15, 31), aF=((24, 21), (26, 19)), aB=((21, 21), (17, 18))), dict(br, sdy=1, hdy=2)], 9, False)
    A['drop'] = ([dict(br, head='t', aF=((26, 23), (29, 26))), dict(br, head='d', hdy=2, sdy=2, aF=((26, 24), (28, 28)))], 4, False)
    A['crouch'] = ([dict(base, hy=26 + d, hunch=0.6 + d * 0.04, lean=1, hdx=1, hdy=1 + d // 2, head='c' if d > 1 else 'd', fF=(25, 37), fB=(18, 37),
                         kF=(28, 31 - d // 2), kB=(25, 32 - d // 2), aF=((25, 21 + d), (27, 16 + d)), aB=((21, 21 + d), (25, 17 + d))) for d in (0, 2, 4, 6)], 5, False)
    sit = dict(base, hy=33, hunch=1.0, lean=1, fF=(28, 37), fB=(27, 37), kF=(27, 28), kB=(26, 29))
    A['curl'] = ([dict(sit, head='c', hdx=2, hdy=3, aF=((25, 27), (28, 30)), aB=((21, 27), (26, 31))), dict(sit, head='c', hdx=2, hdy=3, sdy=1, aF=((25, 28), (28, 31)), aB=((21, 28), (26, 32)))], 1, True)
    A['curl_look'] = ([dict(sit, head='t', hdx=1, hdy=1, aF=((25, 27), (28, 30)), aB=((21, 27), (26, 31))), dict(sit, head='u', hunch=0.6, hdx=0, hdy=-1, aF=((25, 27), (28, 30)), aB=((21, 27), (26, 31)))], 3, False)
    # ── 등불(4장 어른판 게임 속) · 놋쇠 추(3장) · 서랍 앞 무릎 · 빈 머그컵(탕비실) — 마무리 담당 추가
    A['hold_lamp'] = ([dict(base, head='t', aF=((25, 20), (28, 18)), item='lamp'), dict(base, head='n', sdy=1, aF=((25, 21), (28, 19)), item='lamp')], 2, True)   # 등불을 가슴께로 들어 올림
    A['lamp_look'] = ([dict(base, head='u', hdx=-1, hdy=-1, lean=-1, aF=((25, 19), (28, 15)), item='lamp')], 1, False)
    A['lamp_low'] = ([dict(base, aF=((25, 21), (27, 25)), item='lamp'), dict(base, sdy=1, head='b', aF=((25, 22), (27, 26)), item='lamp')], 2, True)   # 손에 늘어뜨려 듦
    A['walk_lamp'] = ([dict(w, head='t', aF=((25, 20 + w.get('by', 0)), (28, 19 + w.get('by', 0))), item='lamp') for w in walk], 10, True)
    kn = dict(base, hy=32, hunch=0.84, lean=1, hdx=1, hdy=4, head='c', fF=(25, 37), fB=(18, 37), kF=(28, 28), kB=(25, 29))
    A['kneel_lamp'] = ([dict(kn, head='n', hdy=3, aF=((25, 27), (28, 26)), item='lamp')], 1, False)
    A['kneel'] = ([dict(kn, aF=((25, 27), (28, 31))), dict(kn, sdy=1, aF=((25, 28), (28, 32)))], 2, True)
    A['kneel_push'] = ([dict(kn, lean=2, head='x', aF=((26, 27), (31, 31))), dict(kn, lean=3, head='x', aF=((27, 27), (32, 31)))], 4, True)
    A['kneel_take'] = ([dict(kn, head='t', hdy=3, aF=((25, 26), (28, 24)), item='cdh')], 1, False)
    A['lift_weight'] = ([dict(base, head='x', sdy=2, hdy=1, hunch=0.4, aF=((25, 22), (27, 28)), aB=((22, 22), (26, 28)), item='weight'), dict(base, head='x', sdy=1, hunch=0.2, aF=((25, 21), (27, 26)), aB=((22, 21), (26, 26)), item='weight'),
                        dict(base, head='t', aF=((25, 21), (27, 23)), aB=((22, 21), (26, 23)), item='weight')], 3, False)
    A['hold_weight'] = ([dict(base, head='t', aF=((25, 21), (27, 23)), aB=((22, 21), (26, 23)), item='weight'), dict(base, head='t', sdy=1, aF=((25, 22), (27, 24)), aB=((22, 22), (26, 24)), item='weight')], 2, True)
    A['walk_cup'] = ([dict(w, aF=((25, 21 + w.get('by', 0)), (27, 23 + w.get('by', 0))), item='cup') for w in walk], 9, True)
    A['tiptoe_cup'] = ([dict(w, by=w.get('by', 0) - 1, head='t', hunch=0.3, aF=((25, 21 + w.get('by', 0)), (27, 22 + w.get('by', 0))), item='cup') for w in walk], 7, True)
    A['stand_cup'] = ([dict(base, aF=((25, 21), (27, 23)), item='cup'), dict(base, sdy=1, head='b', aF=((25, 22), (27, 24)), item='cup')], 2, True)
    A['listen_cup'] = ([dict(base, head='t', lean=2, hdx=2, hunch=0.4, aF=((26, 21), (28, 23)), item='cup'), dict(base, head='b', lean=2, hdx=2, hunch=0.4, aF=((26, 21), (28, 23)), item='cup')], 1, True)
    A['grip_cup'] = ([dict(base, head='d', hdx=1, hdy=1, hunch=0.3, aF=((25, 22), (27, 24)), aB=((22, 22), (26, 24)), item='cup')], 1, False)
    return A


def jaemin_poses():
    A = {}; base = dict(fF=(23, 37), fB=(17, 37), hunch=0.1)
    common(A, base)
    A['plead'] = ([dict(base, head='t', lean=1, aF=((26, 22), (29, 22)), aB=((22, 22), (27, 22))), dict(base, head='m', lean=1, sdy=1, aF=((26, 23), (29, 23)), aB=((22, 23), (27, 23)))], 4, True)
    A['arms_cross'] = ([dict(base, head='a', aF=((26, 21), (21, 23)), aB=((21, 21), (25, 22)))], 1, False)
    A['sulk'] = ([dict(base, head='a', hdx=1, hdy=1, aF=((26, 21), (21, 23)), aB=((21, 21), (25, 22)))], 1, False)
    A['stand'] = ([dict(base, hunch=0.0)], 1, False)
    return A


def seoyun_poses():
    A = {}; base = dict(fF=(23, 37), fB=(17, 37), hunch=0.05)
    common(A, base)
    A['point'] = ([dict(base, head='t', aF=((26, 20), (30, 19))), dict(base, head='m', aF=((26, 20), (30, 19)))], 5, True)
    A['pack_papers'] = ([dict(base, head='d', hdx=1, hdy=1, hunch=0.4, aF=((26, 23), (29, 25)), item='papers'), dict(base, head='a', aF=((25, 22), (27, 24)), item='papers')], 3, False)
    A['sulk'] = ([dict(base, head='a', hdx=1, hdy=1, aF=((25, 22), (27, 24)), item='papers')], 1, False)
    A['stand'] = ([dict(base, hunch=0.0)], 1, False)
    return A


def lie_adult(st, face='n', toss=0, up=0):
    """어른 누운 자세(56×34): 자취방 침대(매트 윗면 = 발 기준 y 30). up=1 이불 걷고 앉기"""
    from draw_dir_kids import head_canvas
    c = Canvas(56, 34)
    if not up:
        hc = head_canvas(dict(head=st['head']), face)
        rot = Canvas(11, 11)
        for (x, y), ch in hc.px.items(): rot.put(y, 10 - x, ch)
        if toss == 1: rot = hc.copy()
        if toss == 2: rot = hc.flipx()
        c.over(rot, 4, 17)
        bump = [0, 1, 2, 2, 2, 1, 1, 2, 2, 3, 3, 2, 2, 1] if toss == 0 else [0, 2, 3, 3, 2, 1, 1, 1, 2, 2, 2, 1, 1, 0]
        for i in range(38):
            x = 14 + i; top = 22 - bump[min(13, i * 14 // 38)]
            for y in range(top, 31): c.put(x, y, '0' if (x % 7 == 0 or y == 28) else 'l')
            c.put(x, top, 'x')
        if toss: c.put(16 + toss * 3, 21, 'S'); c.put(17 + toss * 3, 21, 'S')
    else:
        p = dict(hy=29, hunch=0.2, fF=(30, 31), fB=(29, 31), kF=(27, 28), kB=(26, 28), aF=((25, 22), (28, 26)), aB=((21, 22), (24, 27)))
        body = AD.frame(p, dict(st, muffler=False)); c.over(body, 2, -6)
        for x in range(26, 54):
            for y in range(26, 31): c.put(x, y, '0' if x % 7 == 0 else 'l')
            c.put(x, 26, 'x')
    c.outline('O')
    return c


def build(name, poses, st):
    A = poses(); frames = []; meta = {'fw': AD.FW, 'fh': AD.FH, 'foot': [20, GROUND], 'anims': {}, 'height': 36}
    for an, (ps, fps, loop) in A.items():
        start = len(frames)
        for p in ps: frames.append(AD.frame(p, st))
        meta['anims'][an] = {'from': start, 'n': len(ps), 'fps': fps, 'loop': loop}
        if an in ('walk', 'walk_sad', 'walk_snow', 'walk_snow2', 'walk_lamp', 'walk_cup', 'tiptoe_cup'): meta['anims'][an]['stride'] = 3
    strip(frames, os.path.join(OUT, name + '.png'))
    json.dump(meta, open(os.path.join(OUT, name + '.json'), 'w'), ensure_ascii=False, indent=1)
    print(name, 'frames', len(frames))


def build_bed():
    st = STY['hero_ah']; frames = []; meta = {'fw': 56, 'fh': 34, 'foot': [28, 33], 'anims': {}, 'height': 14}
    for an, lst, fps, loop in [('bed_lie', [('c', 0, 0)], 1, False), ('bed_wide', [('n', 0, 0), ('b', 0, 0), ('n', 0, 0), ('n', 0, 0)], 2, True),
                               ('bed_toss', [('c', 1, 0), ('t', 2, 0), ('c', 1, 0), ('n', 0, 0)], 4, False), ('bed_situp', [('n', 0, 1)], 2, False)]:
        start = len(frames)
        for (f, t, u) in lst:
            fr = lie_adult(st, f, t, u)
            if st['remap']: fr.px = {k: st['remap'].get(c, c) if not (c in ('l', '0', 'x')) else c for k, c in fr.px.items()}
            frames.append(fr)
        meta['anims'][an] = {'from': start, 'n': len(lst), 'fps': fps, 'loop': loop}
    strip(frames, os.path.join(OUT, 'hero_a_bed.png'))
    json.dump(meta, open(os.path.join(OUT, 'hero_a_bed.json'), 'w'), ensure_ascii=False, indent=1)
    print('hero_a_bed frames', len(frames))


if __name__ == '__main__':
    build('hero_a', hero_poses, STY['hero_a'])
    build('hero_a_hat', hero_poses, STY['hero_a_hat'])   # 게임 속 어른 주인공 — hero_a 와 같은 애니·같은 칸, 모자만 얹음
    build('hero_ah', hero_poses, STY['hero_ah'])
    build('jaemin_a', jaemin_poses, STY['jaemin_a'])
    build('seoyun_a', seoyun_poses, STY['seoyun_a'])
    build_bed()
