#!/usr/bin/env python3
"""3장 「저울리역」 데이터 → 02_build/data/chapter3.json (mdg-chapter/1, 2장과 같은 방식)
근거: 01_plan_v4_story.md 4.4.3(저울다리)·4.5.3(▲ 위로 기울이기 / ● 수평 / ▼ 아래로 기울이기), neon_story_brief.md 7절 3장 표,
      data/facts.json(출처), data/stats_research.json(c3-3 cohn2019.wallet 등), 축 점수 = src/plan_skeleton.js(계획서 4.7).
- 무대 stage 'scale': 선택지 tilt = up|mid|down(추를 넣는 곳: 위 바구니 / 수평 고리 / 아래 바구니). 선로 끝 표지판 그림 = tracks.<쪽>.sign
- c3-2 하인츠: reasonSet(고른 뒤 이유 카드 — 대본 card.c3-2.R1~R4(어린이)·r1~r6(어른)). 엔진 이유 값(1·2 전인습, 3·4 인습, 5·6 후인습):
  어린이 R1→1 R2→3 R3→4 R4→5 / 어른 r1~r6 → 1~6 (reasonMap)
- 철학자: 표의 저작/생각 그대로, 표에 고른 쪽이 없으면 split.
python3 tools/make_ch3.py"""
import json, os

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(G, '..', 'data', 'chapter3.json')
AX = '결의덕돌공자'


def ax(s):
    v = [0] * 6; i = 0
    while i < len(s):
        k = AX.find(s[i])
        if k >= 0 and i + 1 < len(s) and s[i + 1].isdigit(): v[k] = int(s[i + 1]); i += 2
        else: i += 1
    return v


def P(who, pick, tag, kid, adult, src, fact, modes=('kid', 'adult')):
    return {'who': who, 'pick': pick, 'tag': tag, 'kid': kid, 'adult': adult, 'src': src, 'fact': fact, 'modes': modes}


# (id, 제목(어린이, 어른), 선택지 {mode: [(키, 기울기, 어린이/어른 이름, 축)]}, 표지판 {쪽: 그림}, 철학자, stats, 메모)
def same(lst): return {'kid': lst, 'adult': lst}


ITEMS = [
    ('c3-1', ('문 앞의 손님', '문 앞의 살인자'),
     same([('B', 'up', '사실대로 말한다', '의2'), ('C', 'mid', '대답하지 않고 문을 닫는다', '의1덕1'), ('A', 'down', '거짓말한다', '돌1결1')]),
     {'up': 'talk', 'mid': 'door', 'down': 'arrow'},
     [P('kant', 'B', 'work', '어떤 경우에도 거짓말하면 안 된다고 썼어요.', '살인자에게라도 거짓말할 권리는 없다고 썼다.', '「인류애 때문에 거짓말할 권리라는 사이비 권리에 대하여」(1797)', 'kant.c3-1'),
      P('mill', 'A', 'work', '나쁜 사람에게 숨기는 건 예외라고 했어요.', '악한에게 정보를 감추는 일은 진실 규칙의 예외라고 보았다.', '『공리주의』 2장', 'mill.c3-1')], [], ''),
    ('c3-2', ('하인츠의 약', '하인츠의 약'),
     same([('B', 'up', '가져오지 않는다', '의2'), ('C', 'mid', '다른 방법을 찾는다', '돌1덕1'), ('A', 'down', '몰래 가져온다', '돌1결1')]),
     {'up': 'shelf', 'mid': 'talk', 'down': 'pill'},
     [P('gilligan', 'C', 'work', '11살 에이미는 약사와 다시 이야기하자고 했어요.', '11살 에이미는 약사와 다시 이야기해 함께 방법을 찾자고 답했다.', '『다른 목소리로』 2장', 'gilligan.c3-2'),
      P('kohlberg', 'split', 'work', '무엇을 골랐는지보다 이유를 본다고 했어요.', '어느 쪽을 골랐는지보다 그 이유의 수준을 본다고 했다.', 'Kohlberg 1958·1981', 'kohlberg.c3-2')], [], '고른 뒤 이유 카드(시간 없음).'),
    ('c3-3', ('투명 반지', '투명 반지'),
     same([('A', 'up', '주인을 찾는다', '덕2의1'), ('C', 'mid', '한 번은 써 보고 싶다', '자1'), ('B', 'down', '몰래 돕는 데만 쓴다', '결1자2')]),
     {'up': 'box', 'mid': 'ring', 'down': 'heart'},
     [P('plato', 'A', 'work', '보이지 않게 되는 반지 이야기를 썼어요. 바른 사람은 아무도 안 볼 때도 바르게 산다고 봤어요.', '『국가』 2권에 귀게스의 반지 이야기를 싣고, 정의로운 사람은 보이지 않을 때도 정의롭게 산다고 논했다.', '『국가』 2권', 'plato.c3-3'),
      P('aristotle', 'split', 'inferred', '덕은 습관에서 생긴다고 봤어요.', '덕은 습관(에토스)에서 생긴다.', '『니코마코스 윤리학』 2권 1장', 'aristotle.c3-3')], ['cohn2019.wallet'], ''),
    ('c3-4', ('할머니와 둑', '사르트르의 제자'),
     {'kid': [('A', 'up', '할머니 곁에 남는다', '돌2'), ('B', 'down', '둑으로 간다', '공1결1자1')], 'adult': [('A', 'up', '어머니 곁에 남는다', '돌2'), ('B', 'down', '전쟁에 나간다', '공1결1자1')]},
     {'up': 'house', 'down': 'dam'},
     [P('sartre', 'split', 'work', '"너는 자유다. 그러니 선택하라." 답을 주지 않았어요.', '"너는 자유다. 그러니 선택하라." — 제자에게 답을 주지 않았다.', '「실존주의는 휴머니즘이다」(1946)', 'sartre.c3-4'),
      P('confucius', 'A', 'work', '부모가 계시면 멀리 가지 않는다고 했어요.', '부모가 계시면 멀리 떠나지 않는다고 했다.', '『논어』 이인 19', 'confucius.c3-4')], [], ''),
    ('c3-5', ('복도의 일', '짐과 페드로'),
     {'kid': [('A', 'up', '가서 "그만해" 한다', '덕2자1'), ('C', 'mid', '못 본 척 지나간다', ''), ('B', 'down', '선생님께 알린다', '의1돌1')],
      'adult': [('B', 'up', '거절한다', '의1덕1'), ('A', 'down', '쏜다', '결2자1')]},
     {'up': 'hand', 'mid': 'walk', 'down': 'bell'},
     [P('aristotle', 'split', 'work', '용기는 무모함과 비겁함 사이에 있다고 했어요.', '용기는 무모와 비겁 사이의 알맞음이다.', '『니코마코스 윤리학』 3권', 'aristotle.c3-5a'),
      P('williams', 'split', 'work', '', '자기 손으로 하느냐가 그 사람의 진실성(integrity)에 걸린 문제라고 보았다.', '「공리주의 비판」(1973)', 'williams.c3-5a', ('adult',))], [], '어린이 C(못 본 척)는 수평 = 다리가 안 움직인 쪽, 탓하지 않음.'),
    ('c3-6', ('갚지 못할 약속', '갚지 못할 약속'),
     same([('B', 'up', '빌리지 않는다', '의2'), ('A', 'down', '빌린다', '돌1결1')]),
     {'up': 'link', 'down': 'coin'},
     [P('kant', 'B', 'work', '모두가 거짓 약속을 하면 약속이 사라진다고 했어요.', '모두가 거짓 약속을 한다면 약속 자체가 사라진다고 했다.', '『정초』 4:422', 'kant.c3-6')], [], ''),
    ('c3-7', ('위험한 다리', '위험한 다리'),
     same([('A', 'up', '팔을 붙잡는다', '돌1의1'), ('C', 'mid', '위험을 아는지 먼저 묻는다', '자1덕1'), ('B', 'down', '알려 주고, 그래도 가면 둔다', '자2')]),
     {'up': 'hand', 'mid': 'talk', 'down': 'bridge'},
     [P('mill', 'B', 'work', '알고도 건너겠다면 그 사람이 판단할 일이라고 했어요.', '위험을 알고도 건너겠다면 본인이 판단할 일이라고 썼다.', '『자유론』(1859) 5장', 'mill.c3-7')], [], ''),
]
WAITS = {
    'kid': [('w3-1', '망가진 빵', '피아제 1932, 벌과 바로잡기', [('A', '크게 혼나고 하루 못 논다', 'het', ''), ('C', '그 아이 것도 똑같이 망가뜨려 본다', 'trans', ''), ('B', '같이 다시 만들거나 갚는다', 'auto', '공1')], 2,
             '피아제는 아이들에게 잘못한 친구를 어떻게 해야 하는지 물었어요. 크게 혼내야 한다는 아이도, 바로잡으면 된다는 아이도 있었어요.', [], 'piaget.justice'),
            ('w3-2', '잉크 얼룩', '피아제 1932, 서툰 짓', [('A', '도우려다 큰 얼룩을 낸 아이', 'het', ''), ('C', '둘이 똑같다', 'trans', ''), ('B', '장난치다 작은 얼룩을 낸 아이', 'auto', '')], 1,
             '컵 이야기처럼, 얼룩 크기를 본 아이도 하려던 마음을 본 아이도 있었어요.', ['nobes2016.outcome', 'cushman2013.accident'], 'piaget.w1-1')],
    'adult': [('w3-1', '망가진 빵', '피아제 1932, 벌과 바로잡기', [('A', '크게 혼나고 하루 못 논다', 'het', ''), ('C', '그 아이 것도 똑같이 망가뜨린다', 'trans', ''), ('B', '같이 다시 만들거나 갚는다', 'auto', '공1')], 2,
               '피아제는 속죄적 처벌(크게 혼냄)에서 상호성의 처벌(바로잡기·갚기)로 옮겨 간다고 보고했다(『아동의 도덕 판단』 3장, 1932). 이 게임은 진단에 쓰지 않는다.', [], 'piaget.justice'),
              ('w3-2', '경험 기계', '노직 1974', [('A', '평생 경험 기계에 들어간다', None, '결2'), ('C', '잠깐만 들어가 보고 나온다', None, '결1'), ('B', '기계 밖 현실에 남는다', None, '덕1자1')], None,
               None, ['weijers2018.em', 'weijers2014.em_via_iep'], None)],
}
W32_PHIL = [{'who': 'nozick', 'pick': 'B', 'tag': 'work', 'line': '사람은 경험만이 아니라 실제로 무엇을 하고 어떤 사람이 되기를 바란다며, 경험 기계에 들어가지 않을 것이라고 논했다.', 'src': '『아나키에서 유토피아로』 3장(42~45쪽)', 'fact': 'nozick.w3-2'},
            {'who': 'mill', 'pick': 'split', 'tag': 'inferred', 'line': '만족한 바보보다 불만족한 소크라테스가 낫다 — 쾌락에도 질이 있다.', 'src': '『공리주의』 2장', 'fact': 'mill.w3-2'}]
REASON_MAP = {'kid': {'R1': 1, 'R2': 3, 'R3': 4, 'R4': 5}, 'adult': {'r1': 1, 'r2': 2, 'r3': 3, 'r4': 4, 'r5': 5, 'r6': 6}}


def main():
    out = {'schema': 'mdg-chapter/1', 'ch': 3, 'sky': 'night', 'title': {'kid': '3장 저울리역', 'adult': '3장 저울리역 — 원칙과 결과를 저울에'},
           'ui': {'stationLongest': {'kid': '가장 오래 머문 갈림길: {longestItem}', 'adult': '가장 오래 머문 갈림길: {longestItem}'},
                  'stationNoTime': {'kid': '다음 장에서 또 만나요.', 'adult': '다음 장은 자정에 시작한다.'}},
           'tokens': {}, 'items': {'kid': [], 'adult': []}}
    for mode in ('kid', 'adult'):
        for (iid, titles, chs, signs, phil, stats, note) in ITEMS:
            cl = chs[mode]; tr = {}
            for key, tilt, lab, a in cl: tr[tilt] = {'token': None, 'n': 0, 'sign': signs.get(tilt, 'arrow')}
            item = {'id': iid, 'kind': 'timed', 'sub': None, 'shared': True, 'route': 'both', 'title': titles[0 if mode == 'kid' else 1], 'origin': '계획서 4.5.3 · 브리프 7절 3장',
                    'stage': 'scale', 'tracks': tr, 'lead': '', 'situation': [['저울다리에 추를 얹어 기울일 쪽을 골라요.' if mode == 'kid' else '저울다리에 추를 얹어 기울일 쪽을 고른다.']],
                    'ask': '', 'choices': [{'key': k, 'label': lab, 'axes': ax(a), 'go': {'up': 'L', 'mid': 'C', 'down': 'R'}[tilt], 'tilt': tilt, 'tokSaved': None, 'tokOther': None, 'piaget': None, 'hint': None} for k, tilt, lab, a in cl],
                    'hes': {'tokSaved': None, 'tokOther': None},
                    'philosophers': [{'who': p['who'], 'pick': p['pick'], 'tag': p['tag'], 'line': p[mode], 'src': p['src'], 'fact': p['fact']} for p in phil if mode in p['modes'] and p[mode]],
                    'stats': stats, 'piagetWeight': None, 'piagetNote': None, 'reasonSet': 'heinz' if iid == 'c3-2' else None, 'cbHook': [], 'note': note}
            if iid == 'c3-2': item['reasonMap'] = REASON_MAP[mode]
            out['items'][mode].append(item)
        for (iid, title, origin, chs, pw, pnote, stats, fact) in WAITS[mode]:
            out['items'][mode].append({'id': iid, 'kind': 'wait', 'sub': 'piaget' if pw else 'chair', 'shared': iid == 'w3-1', 'route': 'both', 'title': title, 'origin': origin, 'stage': 'room', 'tracks': {}, 'lead': '', 'ask': '',
                                       'choices': [{'key': k, 'label': lab, 'axes': ax(a), 'go': {'A': 'L', 'B': 'R', 'C': 'C'}[k], 'tokSaved': None, 'tokOther': None, 'piaget': pg, 'hint': None} for k, lab, pg, a in chs],
                                       'hes': None, 'philosophers': W32_PHIL if (mode == 'adult' and iid == 'w3-2') else [], 'stats': stats, 'piagetWeight': pw, 'piagetNote': pnote, 'reasonSet': None, 'cbHook': [],
                                       'note': '카드 차례 A ▲ · C ● · B ▼(계획서 4.5.3).' + (' 피아제 근거: facts ' + fact if fact else '')})
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('chapter3.json', {m: [(x['id'], [c['key'] for c in x['choices']]) for x in out['items'][m]] for m in out['items']})


if __name__ == '__main__':
    main()
