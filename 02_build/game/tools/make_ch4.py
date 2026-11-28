#!/usr/bin/env python3
"""4장 「자정의 동쪽 마을」(동촌역) 데이터 → 02_build/data/chapter4.json (mdg-chapter/1, 3장과 같은 방식)
근거: 01_plan_v4_story.md 4.4.4(등불)·4.5.4(▲ 위를 비춘다 / ● 가운데 / ▼ 아래를 비춘다), neon_story_brief.md 7절 4장 표,
      data/facts.json(인용 id), 축 점수 = src/plan_skeleton.js(계획서 4.7). 선택지 키·카드 차례는 확정 대본 ch4_*_v2.md 와 같음.
- 무대 stage 'lamp': 선택지 lamp = up|mid|down(등불을 거는 신호 기둥 고리). 갈래 끝 집 문패 그림 = tracks.<쪽>.sign(side.js SIGN)
- c4-7 불공평한 규칙: reasonSet(고른 뒤 이유 카드). 어린이 대본은 card.c4-7.why.A~C, 어른은 card.c4-7.R1~R3.
  엔진 이유 값(1·2 전인습, 3·4 인습, 5·6 후인습): 규칙·약속 질서 → 4, 공개적으로 고침 → 5, 우리 손해 피하기 → 2 (판단: engine_notes 12절)
- 중간 사건 자리(대본 위치가 모드마다 다름): 어린이 c4-3 뒤 beat.ch4.mid / 어른 c4-4 뒤 beat.ch4.mid, c4-7 뒤 beat.ch4.wait → beats
python3 tools/make_ch4.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_ch3 import ax, P

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(G, '..', 'data', 'chapter4.json')


def same(lst): return {'kid': lst, 'adult': lst}


# (id, 제목(어린이, 어른), 선택지 {mode: [(키, 쪽, 이름, 축)]}, 문패 {쪽: 그림}, 철학자, 메모)
ITEMS = [
    ('c4-1', ('형의 사탕', '아버지의 양'),
     same([('A', 'up', '가게에 알린다', '공2의1'), ('C', 'mid', '모른 척한다', '돌1'), ('B', 'down', '같이 돌려주자고 한다', '돌1덕1')]),
     {'up': 'bell', 'mid': 'door', 'down': 'hand'},
     [P('confucius', 'B|C', 'work', '아버지와 아들은 서로 감싸 주는데, 거기에 곧음이 있다고 했어요.', '아버지는 아들을, 아들은 아버지를 숨겨 주니 곧음이 그 가운데 있다고 했다.', '『논어』 자로 18', 'confucius.c4-1'),
      P('duke_she', 'A', 'work', '아버지의 잘못을 알린 아들을 곧다고 자랑했어요.', '아버지의 양 도둑질을 증언한 아들을 곧다고 자랑했다.', '『논어』 자로 18', 'duke_she.c4-1')], ''),
    ('c4-2', ('미끄러진 친구', '물에 빠진 형수'),
     same([('B', 'up', '안전요원을 부른다', '의2'), ('A', 'down', '규칙을 넘어 손을 잡는다', '덕1돌1')]),
     {'up': 'bell', 'down': 'hand'},
     [P('mencius', 'A', 'work', '물에 빠진 사람을 손으로 건지는 건 규칙보다 그때 상황에 맞춰 헤아리는 일이라고 했어요.', '형수가 물에 빠지면 손으로 구하는 것이 권(權)이라고 했다 — 예(禮)를 상황에 맞춰 저울질함.', '『맹자』 이루 상 17', 'mencius.c3-2')], ''),
    ('c4-3', ('간식 나누기', '보너스 나누기'),
     same([('A', 'up', '똑같이 나눈다', '공1의1'), ('B', 'mid', '많이 도운 사람에게 더', '덕1결1'), ('C', 'down', '가장 필요한 사람에게 더', '공2돌1')]),
     {'up': 'link', 'mid': 'hand', 'down': 'heart'},
     [P('rawls', 'C', 'work', '다르게 나눠야 할 땐 가장 어려운 사람에게 가장 도움이 되게 하자고 했어요.', '불평등은 가장 불리한 사람에게 가장 큰 이익이 될 때만 허용된다(차등 원칙).', '『정의론』 13절', 'rawls.c4-3'),
      P('aristotle', 'B', 'work', '몫은 각자 한 만큼에 맞춰야 한다고 했어요.', '분배의 정의는 각자의 가치(기여)에 비례해 몫을 나누는 것이다.', '『니코마코스 윤리학』 5권 3장', 'aristotle.c4-3')], ''),
    ('c4-4', ('고슴도치와 두더지', '고슴도치와 두더지'),
     same([('A', 'up', '고슴도치가 나간다', '공1의1'), ('B', 'mid', '두더지들이 참는다', '덕1'), ('C', 'down', '담요를 덮고 같이 지낸다', '돌2')]),
     {'up': 'door', 'mid': 'house', 'down': 'heart'},
     [P('gilligan', 'split', 'work', '동료 연구자들과 이 이야기를 아이들에게 물었어요. 규칙으로 답한 아이도, 모두 덜 다치는 길을 찾은 아이도 있었어요.', '연구진(존스턴 등)과 이 우화로 권리로 푸는 답과 모두가 덜 다치는 길을 찾는 답의 차이를 살폈다.', '『Mapping the Moral Domain』(1988, 존스턴 연구 수록)', 'gilligan.c4-4')], ''),
    ('c4-5', ('친구의 그림', '친구의 그림'),
     same([('A', 'up', '솔직하게 말한다', '의2'), ('C', 'mid', '좋은 부분을 찾아 말한다', '덕2'), ('B', 'down', '"멋지다"고 한다', '돌2')]),
     {'up': 'talk', 'mid': 'box', 'down': 'heart'},
     [P('aristotle', 'C', 'inferred', '비위만 맞추는 말과 퉁명스러운 말 사이, 알맞게 말하는 게 좋은 태도라고 했어요.', '아첨과 퉁명스러움 사이의 알맞은 태도(친애)를 덕으로 보았다.', '『니코마코스 윤리학』 4권 6~7장', 'aristotle.c4-5'),
      P('confucius', 'A|C', 'inferred', '말을 꾸미는 사람 중에 어진 이가 드물다고 했어요.', '말을 교묘하게 하고 얼굴빛을 꾸미는 사람 중에 인한 이가 드물다(巧言令色 鮮矣仁).', '『논어』 학이 3', 'confucius.c4-5')], ''),
    ('c4-6', ('급한 친구', '응급실 순서'),
     same([('A', 'up', '순서대로', '공1의1'), ('B', 'down', '급한 사람 먼저', '돌1결1')]),
     {'up': 'link', 'down': 'pill'},
     [P('bentham', 'B', 'inferred', '아픔을 가장 많이 줄이는 쪽을 보라고 했어요.', '고통의 크기와 시급함 등을 함께 셈해 더 큰 고통을 줄이는 쪽을 따진다.', '『도덕과 입법의 원리 서설』', None),
      P('kant', 'A', 'inferred', '모두가 따를 수 있는 규칙을 지키라고 했어요.', '나만 예외로 두지 않고, 누구에게나 똑같이 적용할 수 있는 규칙을 따를 것을 요구했다.', '『정초』', None)], ''),
    ('c4-7', ('불공평한 규칙', '불공평한 규칙'),
     {'kid': [('A', 'up', '규칙이니까 지킨다', '의2'), ('C', 'mid', '바꾸자고 말한다', '공2'), ('B', 'down', '몰래 챙긴다', '자1돌1')],
      'adult': [('A', 'up', '규칙이니까 지킨다', '의2'), ('C', 'mid', '바꾸자고 공개적으로 말한다', '공1의1자1'), ('B', 'down', '몰래 챙긴다', '자1돌1')]},
     {'up': 'link', 'mid': 'talk', 'down': 'box'},
     [P('plato', 'A', 'work', '『크리톤』에서 소크라테스는 감옥에서 도망치지 않고 나라의 법을 따랐어요.', '『크리톤』에서 소크라테스는 탈옥을 권하는 크리톤에게 법을 어기지 않겠다고 답한다.', '『크리톤』', 'plato.c4-7'),
      P('king', 'C', 'work', '옳지 않은 규칙을 어길 때는 숨지 말고 드러내 놓고, 책임도 함께 지며 바꾸자고 했어요.', '부당한 법을 어길 때는 공개적으로, 기꺼이 처벌을 받아들이며 해야 한다고 썼다.', '「버밍엄 감옥에서 온 편지」(1963)', 'king.c4-7')], '고른 뒤 이유 카드(시간 없음).'),
]
WAITS = {
    'kid': [('w4-1', '다 같이 벌?', '피아제 1932, 집단 책임', [('A', '다 같이 벌을 받는다', 'het', ''), ('C', '본 친구가 말해야 한다', 'trans', ''), ('B', '모르면 아무도 받으면 안 된다', 'auto', '')], 1,
             '피아제는 누가 했는지 모를 때 반 전체가 벌을 받아야 하는지 아이들에게 물었어요. 다 같이 받자는 아이도, 잘못 없는 사람은 받으면 안 된다는 아이도 있었어요.', 'piaget.justice'),
            ('w4-2', '나만 심부름', '피아제 1932, 어른의 말과 공평', [('A', '엄마 말이니까 계속한다', 'het', ''), ('C', '일단 하고 나중에 말한다', 'trans', ''), ('B', '불공평하다고 말한다', 'auto', '')], 2,
             '피아제가 들려준 심부름 이야기예요. 어른이 시켰으니 따른다는 아이도, 똑같이 나눠야 공평하다는 아이도 있었어요.', 'piaget.justice')],
    'adult': [('w4-1', '다 같이 벌?', '피아제 1932, 집단 책임', [('A', '모두가 같이 벌을 받는다', 'het', ''), ('C', '아는 동료가 먼저 말해야 한다', 'trans', ''), ('B', '모르면 아무도 벌을 받으면 안 된다', 'auto', '')], 2,
               '피아제는 집단 책임(누가 했는지 모를 때 모두를 벌함)에 대한 판단이 나이에 따라 달라진다고 보고했다(『아동의 도덕 판단』 3장, 1932). 이 게임은 진단에 쓰지 않는다.', 'piaget.justice'),
              ('w4-2', '연못과 먼 나라', '싱어 1972', [('A', '먼 나라 아이도 도울 의무가 있다', None, '결1공2'), ('C', '형편이 닿는 만큼만 돕는다', None, '돌2'), ('B', '의무로 떠맡을 수는 없다', None, '자1')], None, None, None)],
}
W42_PHIL = [{'who': 'singer', 'pick': 'A', 'tag': 'work', 'line': '얕은 연못에 빠진 아이를 옷이 젖더라도 구해야 하듯, 멀리 있는 사람을 도울 의무도 거리 때문에 줄지 않는다고 논했다.', 'src': '「기근, 풍요, 도덕」(1972)', 'fact': 'singer.w4-2'},
            {'who': 'kant', 'pick': 'C|B', 'tag': 'inferred', 'line': '남을 도울 의무는 언제 얼마나 할지 정해 두지 않은 불완전 의무다.', 'src': '『정초』 4:423', 'fact': 'kant.w4-2'}]
REASON_MAP = {'kid': {'A': 4, 'B': 5, 'C': 2}, 'adult': {'R1': 4, 'R2': 5, 'R3': 2}}
BEATS = {'kid': {'c4-3': ['beat.ch4.mid']}, 'adult': {'c4-4': ['beat.ch4.mid'], 'c4-7': ['beat.ch4.wait']}}


def build(chn, items, waits, wphil, reason_map, beats, stage, sidekey, sky, titles, ui, extra_phil_ids=()):
    out = {'schema': 'mdg-chapter/1', 'ch': chn, 'sky': sky, 'title': titles, 'ui': ui, 'beats': beats, 'tokens': {}, 'items': {'kid': [], 'adult': []}}
    for mode in ('kid', 'adult'):
        for (iid, ttl, chs, signs, phil, note) in items:
            cl = chs[mode]; tr = {}
            for key, sd, lab, a in cl: tr[sd] = {'token': None, 'n': 0, 'sign': signs.get(sd, 'arrow')}
            item = {'id': iid, 'kind': 'timed', 'sub': None, 'shared': True, 'route': 'both', 'title': ttl[0 if mode == 'kid' else 1], 'origin': '계획서 4.5.%d · 브리프 7절 %d장' % (chn, chn),
                    'stage': stage, 'tracks': tr, 'lead': '', 'situation': [['']], 'ask': '',
                    'choices': [{'key': k, 'label': lab, 'axes': ax(a), 'go': {'up': 'L', 'mid': 'C', 'down': 'R'}[sd], sidekey: sd, 'tokSaved': None, 'tokOther': None, 'piaget': None, 'hint': None} for k, sd, lab, a in cl],
                    'hes': {'tokSaved': None, 'tokOther': None},
                    'philosophers': [{'who': p['who'], 'pick': p['pick'], 'tag': p['tag'], 'line': p[mode], 'src': p['src'], 'fact': p['fact']} for p in phil if mode in p['modes'] and p[mode]],
                    'stats': [], 'piagetWeight': None, 'piagetNote': None, 'reasonSet': 'why' if reason_map and iid in reason_map else None, 'cbHook': [], 'note': note}
            if reason_map and iid in reason_map: item['reasonMap'] = reason_map[iid][mode]
            out['items'][mode].append(item)
        for (iid, title, origin, chs, pw, pnote, fact) in waits[mode]:
            out['items'][mode].append({'id': iid, 'kind': 'wait', 'sub': 'piaget' if pw else 'chair', 'shared': False, 'route': 'both', 'title': title, 'origin': origin, 'stage': 'room', 'tracks': {}, 'lead': '', 'ask': '',
                                       'choices': [{'key': k, 'label': lab, 'axes': ax(a), 'go': {'A': 'L', 'B': 'R', 'C': 'C'}[k], 'tokSaved': None, 'tokOther': None, 'piaget': pg, 'hint': None} for k, lab, pg, a in chs],
                                       'hes': None, 'philosophers': wphil.get((mode, iid), []), 'stats': [], 'piagetWeight': pw, 'piagetNote': pnote, 'reasonSet': None, 'cbHook': [],
                                       'note': '카드 차례 = 대본 card 차례(▲ ● ▼).' + (' 피아제 근거: facts ' + fact if fact else '')})
    json.dump(out, open(os.path.join(G, '..', 'data', 'chapter%d.json' % chn), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('chapter%d.json' % chn, {m: [(x['id'], [c['key'] for c in x['choices']]) for x in out['items'][m]] for m in out['items']})


def main():
    build(4, ITEMS, WAITS, {('adult', 'w4-2'): W42_PHIL}, {'c4-7': REASON_MAP}, BEATS, 'lamp', 'lamp', 'midnight',
          {'kid': '4장 자정의 동쪽 마을', 'adult': '4장 자정의 동쪽 마을 — 돌봄과 공정'},
          {'stationLongest': {'kid': '가장 오래 머문 갈림길: {longestItem}', 'adult': '가장 오래 머문 갈림길: {longestItem}'},
           'stationNoTime': {'kid': '다음 장에서 또 만나요.', 'adult': '다음 장은 새벽 직전에 시작한다.'}})


if __name__ == '__main__':
    main()
