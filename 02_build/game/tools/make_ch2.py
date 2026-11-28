#!/usr/bin/env python3
"""2장 「송정 신호소」 데이터 → 02_build/data/chapter2.json (chapter1.json 과 같은 스키마 mdg-chapter/1)
근거: 01_plan_v4_story.md 4.4.2(차단기 버튼판)·4.5.2(2장 표: ▲/●/▼ 배치), script/prompts/neon_story_brief.md 7절 '2장' 표(상황 사실·철학자 요지),
      data/facts.json(출처 위치), data/stats_research.json(2장 c2-* = 조사 없음 → 논쟁판), 축 점수 = src/plan_skeleton.js(계획서 4.7, 1장과 같은 규칙).
- id: c2-3(첫 연습) · c2-1 · c2-2 · 호수 노선 c2-4s~c2-7s(route 'star') · 마을 노선 c2-4m~c2-7m(route 'moon') · w2-1 · w2-2
- 분기: 1장 결과 쪽(결 2점) 4회 이상 → 호수(config.routeThreshold 4, build.js 가 장 파일 config 를 합침)
- 2장 무대 stage 'gate'(차단기 버튼판): tracks.up / tracks.down = 위·아래 선로의 무리, 선택지 guard = 차단기를 내려 지키는 쪽(up|down|coin).
  광차는 지킨 쪽의 반대 선로로 간다. go(데이터 L/R)는 광차가 가는 선로(up→L, down→R)로 적어 둠.
- 철학자: 표의 '저작(work)/생각(inferred)/갈림(split)'을 그대로. 표에 고른 쪽이 적혀 있지 않은 철학자는 pick 'split'(지어내지 않음).
python3 tools/make_ch2.py"""
import json, os

G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(G, '..', 'data', 'chapter2.json')
AX = '결의덕돌공자'


def ax(s):
    v = [0] * 6; i = 0
    while i < len(s):
        k = AX.find(s[i])
        if k >= 0 and i + 1 < len(s) and s[i + 1].isdigit(): v[k] = int(s[i + 1]); i += 2
        else: i += 1
    return v


TOK = {  # 선로 위 무리(어린이/어른 이름, 수, 그림 소품)
    'c2-3.mine': ('내가 1년 동안 만든 나무 기차 작품', '내가 1년 동안 쓴 원고', 1, 'obj_model'),
    'c2-3.friends': ('친구 다섯의 종이 마을 작품', '동료 다섯의 원고', 5, 'obj_paper'),
    'c2-1.worker': ('허가받고 정비하는 정비공', '허가를 받고 정비 중인 정비공', 1, 'hardhat'),
    'c2-1.picnic': ('출입 금지를 넘어온 소풍객 다섯', '출입 금지 표지판을 무시한 소풍객 다섯', 5, 'basket'),
    'c2-2.helper': ('지난주 일으켜 준 사람', '지난주 넘어졌을 때 일으켜 준 사람', 1, 'coat'),
    'c2-2.two': ('처음 보는 두 사람', '처음 보는 두 사람', 2, 'lunchbox'),
    'c2-4s.kid_mate': ('짝꿍', '가장 친한 친구', 1, 'ball'),
    'c2-4s.three': ('모르는 세 사람', '처음 보는 세 사람', 3, 'thermos'),
    'c2-5s.researcher': ('치료제 완성을 앞둔 연구자', '치료제 완성을 앞둔 연구자', 1, 'doctor'),
    'c2-5s.two': ('놀러 온 두 사람', '놀러 온 두 사람', 2, 'tripod'),
    'c2-6s.store': ('마을 겨울 식량 창고', '마을의 겨울 식량 창고', 1, 'obj_store'),
    'c2-6s.one': ('한 사람', '한 사람', 1, 'knit_hat'),
    'c2-7s.star': ('유명한 축구 선수', '유명한 축구 선수', 1, 'footballer'),
    'c2-7s.shop': ('동네 문방구 아저씨', '동네 문방구 아저씨', 1, 'shopkeeper'),
    'c2-4m.kid_ours': ('우리 반 친구', '우리 반 친구', 1, 'kid_a'),
    'c2-4m.kid_next': ('옆 반 친구', '옆 반 친구', 1, 'kid_b'),
    'c2-5m.kid_near': ('바로 눈앞의 아이', '바로 눈앞의 아이', 1, 'kid_b'),
    'c2-5m.fog3': ('안개 속 세 사람', '안개 속 세 사람', 3, 'lantern'),
    'c2-6m.kid_teaser': ('나를 놀렸던 아이', '나를 놀렸던 아이', 1, 'kid_a'),
    'c2-6m.kid_stranger': ('모르는 아이', '모르는 아이', 1, 'kid_b'),
    'c2-7m.bears': ('지리산 반달가슴곰 세 마리', '지리산 반달가슴곰 세 마리', 3, 'obj_bear'),
    'c2-7m.one': ('한 사람', '한 사람', 1, 'w_plain'),
}


def P(who, pick, tag, kid, adult, src, fact):
    return {'who': who, 'pick': pick, 'tag': tag, 'kid': kid, 'adult': adult, 'src': src, 'fact': fact}


# 문항: (id, route, 제목(어린이, 어른), up 토큰, down 토큰, fog 쪽, 선택지[(키, 지키는 쪽, 어린이 이름, 어른 이름, 축)], 철학자, 메모)
ITEMS = [
    ('c2-3', 'both', ('내 작품과 친구들 작품', '내 원고와 동료들 원고'), 'c2-3.mine', 'c2-3.friends', None,
     [('A', 'up', '내 작품을 지킨다', '내 원고를 지킨다', '자2'), ('B', 'down', '친구들 작품을 지킨다', '동료들 원고를 지킨다', '결1덕1')],
     [P('aristotle', 'B', 'work', '좋은 사람은 고귀한 것을 위해 친구에게 양보하기도 한다고 했어요.', '좋은 사람은 자기를 사랑하되 고귀한 것을 위해 친구에게 양보하기도 한다고 썼다.', '『니코마코스 윤리학』 9권 8장', 'aristotle.c2-3'),
      P('sartre', 'A', 'inferred', '내가 고르고 만든 것이 곧 나라고 봤어요.', '사람은 스스로 고르고 만든 것으로 자기를 만든다고 보았다.', '「실존주의는 휴머니즘이다」(1946)', 'sartre.choice')],
     '사람이 없는 연습 갈림길(버튼판 익히기). 2장 첫 문항.'),
    ('c2-1', 'both', ('규칙을 어긴 다섯, 지킨 한 사람', '규칙을 어긴 다섯, 지킨 한 사람'), 'c2-1.worker', 'c2-1.picnic', None,
     [('B', 'up', '정비공을 지킨다', '정비공을 지킨다', '공2의1'), ('A', 'down', '다섯을 지킨다', '소풍객 다섯을 지킨다', '결2')],
     [P('bentham', 'A', 'inferred', '다치는 사람이 더 적은 쪽을 골라요.', '해악이 더 적은 쪽, 곧 다섯을 지키는 쪽이다.', '『서설』 1장', 'bentham.c1-1'),
      P('singer', 'A', 'inferred', '더 많은 사람을 지키는 쪽을 골라요.', '더 많은 사람의 이익을 똑같이 따져 다섯을 지킨다.', '「기근, 풍요, 도덕」(1972)', 'singer.c1-6k'),
      P('rawls', 'B', 'inferred', '규칙을 믿고 일한 사람의 정당한 기대를 지켜요.', '규칙을 믿고 행동한 사람의 정당한 기대가 먼저다.', '『정의론』 48절(정당한 기대)', 'rawls.c1-4k'),
      P('kant', 'split', 'inferred', '답이 갈려요. 규칙을 어겼다고 사람의 값이 줄지는 않아요.', '해석이 갈린다. 규칙 위반이 사람의 존엄을 줄이지는 않는다.', '『정초』 4:429', 'kant.c1-1')],
     '★ 2·3번째가 하나씩 밀림(계획서 4.5.2).'),
    ('c2-2', 'both', ('일으켜 준 사람과 처음 보는 둘', '일으켜 준 사람과 처음 보는 둘'), 'c2-2.helper', 'c2-2.two', None,
     [('A', 'up', '일으켜 준 사람', '일으켜 준 사람을 지킨다', '돌1덕1'), ('B', 'down', '처음 보는 둘', '처음 보는 둘을 지킨다', '결2')],
     [P('aristotle', 'A', 'work', '받은 은혜를 먼저 갚아야 한다고 했어요.', '대체로 친구에게 베풀기보다 받은 은혜를 먼저 갚아야 한다고 썼다.', '『니코마코스 윤리학』 9권 2장', 'aristotle.c2-2'),
      P('confucius', 'A', 'work', '덕은 덕으로 갚는다고 했어요.', '덕은 덕으로 갚고 원한은 곧음으로 갚는다고 했다.', '『논어』 헌문편', 'confucius.c2-2'),
      P('bentham', 'B', 'inferred', '한 명보다 둘을 지키는 쪽이에요.', '한 사람보다 두 사람을 지키는 쪽이다.', '『서설』 1장', 'bentham.c1-1')],
     ''),
    ('c2-4s', 'star', ('짝꿍과 처음 보는 셋', '가장 친한 친구와 처음 보는 셋'), 'c2-4s.three', 'c2-4s.kid_mate', None,
     [('B', 'up', '세 사람을 지킨다', '처음 보는 세 사람을 지킨다', '결2공1'), ('A', 'down', '짝꿍을 지킨다', '가장 친한 친구를 지킨다', '돌2')],
     [P('bentham', 'B', 'inferred', '누구나 한 사람으로 세요. 셋이 더 많아요.', '누구나 한 사람으로 세고 누구도 그 이상으로 세지 않는다 — 밀이 소개한 벤담의 원칙.', '밀 『공리주의』 5장', 'bentham.oneperson'),
      P('confucius', 'A', 'inferred', '가까운 사람을 아끼는 마음이 크다고 봐요.', '『중용』에 실린 공자의 말: 가까운 이를 친애함이 가장 크다(親親爲大).', '『중용』 20장', 'confucius.c2-4'),
      P('gilligan', 'A', 'inferred', '관계와 책임을 먼저 봐요. 짝꿍 쪽이에요.', '관계와 책임을 먼저 보는 돌봄 윤리라면 친구 쪽이다.', '『다른 목소리로』', 'gilligan.care')],
     '호수 노선(1장 결과 쪽 4회 이상).'),
    ('c2-5s', 'star', ('치료제를 만드는 사람과 둘', '치료제를 만드는 사람과 둘'), 'c2-5s.researcher', 'c2-5s.two', None,
     [('A', 'up', '연구자를 지킨다', '연구자를 지킨다', '결2'), ('B', 'down', '놀러 온 둘을 지킨다', '놀러 온 둘을 지킨다', '의1공1')],
     [P('bentham', 'A', 'inferred', '치료제로 살릴 사람까지 세면 연구자예요.', '치료제가 낳을 결과까지 셈하면 연구자 쪽이다.', '『서설』 1장', 'bentham.c1-1'),
      P('kant', 'split', 'inferred', '사람에게는 가격이 아니라 존엄이 있다고 했어요.', '목적의 나라에서 사람은 가격이 아니라 존엄을 가진다.', '『정초』 4:434', 'kant.c2-5')],
     ''),
    ('c2-6s', 'star', ('겨울 식량 창고와 한 사람', '겨울 식량 창고와 한 사람'), 'c2-6s.one', 'c2-6s.store', None,
     [('B', 'up', '한 사람을 지킨다', '한 사람을 지킨다', '의2덕1'), ('A', 'down', '식량 창고를 지킨다', '겨울 식량 창고를 지킨다', '결1공1')],
     [P('kant', 'B', 'inferred', '물건에는 값이 있지만 사람에게는 존엄이 있어요.', '물건에는 가격이 있지만 사람은 가격을 넘어서는 존엄을 가진다.', '『정초』 4:434', 'kant.c2-5'),
      P('mencius', 'split', 'inferred', '백성이 먹고살 바탕이 먼저라는 고민도 했어요.', '항산(먹고살 바탕)이 없으면 항심도 없다는 고민이 있다.', '『맹자』 양혜왕 상 7', 'mencius.c2-7m')],
     ''),
    ('c2-7s', 'star', ('모두가 아는 사람과 동네 아저씨', '모두가 아는 사람과 동네 아저씨'), 'c2-7s.star', 'c2-7s.shop', None,
     [('A', 'up', '축구 선수를 지킨다', '유명한 축구 선수를 지킨다', '결1'), ('C', 'coin', '동전에 맡긴다', '동전에 맡긴다', '공2'), ('B', 'down', '문방구 아저씨를 지킨다', '동네 문방구 아저씨를 지킨다', '돌1')],
     [P('kant', 'C', 'inferred', '존엄에는 등급이 없어요. 동전에 맡겨요.', '존엄에는 등급이 없다 — 이름값으로 고르지 않고 동전에 맡긴다.', '『정초』 4:434', 'kant.c2-5'),
      P('bentham', 'split', 'inferred', '슬퍼할 사람 수까지 세어 봐요.', '그 죽음을 슬퍼할 사람의 수까지 결과에 넣어 셈한다.', '『서설』 4장', 'bentham.c1-7')],
     '동전 C 는 언제나 가운데(●).'),
    ('c2-4m', 'moon', ('우리 반 친구와 옆 반 친구', '우리 반 친구와 옆 반 친구'), 'c2-4m.kid_next', 'c2-4m.kid_ours', None,
     [('B', 'up', '옆 반 친구를 지킨다', '옆 반 친구를 지킨다', '의1덕1'), ('C', 'coin', '동전에 맡긴다', '동전에 맡긴다', '공2'), ('A', 'down', '우리 반 친구를 지킨다', '우리 반 친구를 지킨다', '돌2')],
     [P('confucius', 'A', 'inferred', '가까운 사람을 아끼는 마음이 크다고 봐요.', '『중용』에 실린 공자의 말: 가까운 이를 친애함이 가장 크다(親親爲大).', '『중용』 20장', 'confucius.c2-4'),
      P('gilligan', 'A', 'inferred', '관계와 책임을 먼저 봐요. 우리 반 쪽이에요.', '관계와 책임을 먼저 보는 돌봄 윤리라면 우리 반 쪽이다.', '『다른 목소리로』', 'gilligan.care'),
      P('rawls', 'C', 'inferred', '누구 편도 들지 않게 동전에 맡겨요.', '어느 쪽인지 모르는 자리에서 고른다면 같은 기회 — 동전.', '『정의론』 3절, 24절', 'rawls.veil')],
     '마을 노선(1장 결과 쪽 3회 이하).'),
    ('c2-5m', 'moon', ('눈앞의 아이와 안개 속 셋', '눈앞의 아이와 안개 속 셋'), 'c2-5m.kid_near', 'c2-5m.fog3', 'down',
     [('A', 'up', '눈앞의 아이를 지킨다', '눈앞의 아이를 지킨다', '돌1덕1'), ('B', 'down', '안개 속 셋을 지킨다', '안개 속 세 사람을 지킨다', '결2공1')],
     [P('mencius', 'split', 'work', '우물에 빠지려는 아이를 보면 누구나 안타까워한다고 했어요.', '우물에 빠지려는 아이를 보면 누구나 놀라고 안타까워하는 마음이 생긴다(측은지심).', '『맹자』 공손추 상 6', 'mencius.c2-5m'),
      P('singer', 'B', 'work', '거리가 가깝고 먼 것은 도덕의 차이가 아니라고 했어요.', '가까운 이웃의 아이든 멀리 있는 사람이든 도덕적 차이는 없다고 썼다.', '「기근, 풍요, 도덕」(1972)', 'singer.c2-5m')],
     '아래 갈래는 끝까지 안개(세지 않음).'),
    ('c2-6m', 'moon', ('나를 놀렸던 아이와 모르는 아이', '나를 놀렸던 아이와 모르는 아이'), 'c2-6m.kid_stranger', 'c2-6m.kid_teaser', None,
     [('B', 'up', '모르는 아이를 지킨다', '모르는 아이를 지킨다', '자1'), ('C', 'coin', '동전에 맡긴다', '동전에 맡긴다', '공2'), ('A', 'down', '놀렸던 아이를 지킨다', '나를 놀렸던 아이를 지킨다', '덕2')],
     [P('confucius', 'split', 'work', '원한은 곧음으로 갚는다고 했어요.', '원한은 곧음으로 갚고 덕은 덕으로 갚는다고 했다.', '『논어』 헌문편', 'confucius.c2-2')],
     ''),
    ('c2-7m', 'moon', ('반달가슴곰 셋과 한 사람', '반달가슴곰 셋과 한 사람'), 'c2-7m.bears', 'c2-7m.one', None,
     [('A', 'up', '곰 세 마리를 지킨다', '반달가슴곰 세 마리를 지킨다', '결2'), ('B', 'down', '한 사람을 지킨다', '한 사람을 지킨다', '의1돌1')],
     [P('singer', 'split', 'work', '동물의 고통도 똑같이 세야 한다고 했어요.', '동물의 고통도 같은 무게로 고려해야 한다고 썼다(종차별주의 비판).', '『동물 해방』 1장', 'singer.c2-7m'),
      P('kant', 'B', 'work', '동물에 대한 의무는 사람에 대한 의무를 거쳐서라고 했어요.', '동물에 대한 의무는 사람에 대한 의무의 간접 의무라고 보았다.', '『윤리학 강의』', 'kant.animals'),
      P('mencius', 'split', 'work', '떨며 끌려가는 소를 차마 못 본 왕 이야기를 했어요.', '떨며 끌려가는 소를 차마 보지 못한 제선왕 이야기를 들어 그 마음을 넓히라고 했다.', '『맹자』 양혜왕 상 7', 'mencius.c2-7m')],
     ''),
]

WAITS = {
    'kid': [
        ('w2-1', '구슬 놀이 규칙', '피아제 1932, 놀이 규칙', [('A', '원래 규칙만 진짜다', 'het', '의1'), ('B', '모두 동의하면 바꿔도 된다', 'auto', '공1자1'), ('C', '경우에 따라 다르다', 'trans', '')], 2,
         '피아제가 구슬치기 하는 아이들에게 물은 이야기예요. 규칙을 고칠 수 없다고 본 아이도, 다 같이 정하면 바꿀 수 있다고 본 아이도 있었어요.', [], 'piaget.rules'),
        ('w2-2', '규칙은 누가 만들었을까', '피아제 1932, 규칙의 기원', [('A', '아주 옛날 어른들이 정했다', 'het', ''), ('B', '아이들이 놀다가 만들었다', 'auto', ''), ('C', '모르겠다', 'skip', '')], 1,
         '피아제는 규칙이 어디서 왔는지도 물었어요. 정답을 맞히는 질문이 아니에요.', [], 'piaget.rules'),
    ],
    'adult': [
        ('w2-1', '구슬 놀이 규칙', '피아제 1932, 놀이 규칙', [('A', '옛날부터 내려온 원래 규칙만 진짜다', 'het', '의1'), ('B', '모두 동의하면 규칙을 바꿔도 된다', 'auto', '공1자1'), ('C', '놀이 상황에 따라 바꿀 수도 지킬 수도 있다', 'trans', '')], 2,
         '피아제는 아이들이 규칙을 바꿀 수 없는 것으로 보다가, 서로 합의하면 바꿀 수 있는 것으로 보게 된다고 보고했다(『아동의 도덕 판단』 1장, 1932). 이 게임은 진단에 쓰지 않는다.', [], 'piaget.rules'),
        ('w2-2', '무지의 베일', '롤스 1971 · 노직 1974', [('A', '가장 어려운 사람도 견딜 만한 마을 규칙', None, '공2'), ('B', '평균 행복이 가장 큰 마을 규칙', None, '결2'), ('C', '각자 자유롭게 사는 마을 규칙', None, '자2')], None,
         None, ['frohlich1992.veil'], None),
    ],
}
W22_PHIL = [{'who': 'rawls', 'pick': 'A', 'tag': 'work', 'line': '어떤 자리에 태어날지 모르는 무지의 베일 뒤에서라면 가장 불리한 사람의 몫을 먼저 챙기는 원칙을 고른다고 보았다.', 'src': '『정의론』 3절, 24절', 'fact': 'rawls.veil'},
            {'who': 'nozick', 'pick': 'C', 'tag': 'work', 'line': '정당하게 얻은 것을 강제로 나누는 규칙에 반대하고 각자의 자유를 앞세웠다.', 'src': '『아나키에서 유토피아로』(1974)', 'fact': 'nozick.w2-2'}]


def main():
    tokens = {k: {'kid': v[0], 'adult': v[1], 'n': v[2], 'prop': v[3]} for k, v in TOK.items()}
    out = {'schema': 'mdg-chapter/1', 'ch': 2, 'sky': 'evening', 'title': {'kid': '2장 송정 신호소', 'adult': '2장 송정 신호소 — 가까운 사람과 숫자'},
           'config': {'routeThreshold': 4},
           'ui': {'stationLongest': {'kid': '가장 오래 머문 갈림길: {longestItem}', 'adult': '가장 오래 머문 갈림길: {longestItem}'},
                  'stationNoTime': {'kid': '다음 장에서 또 만나요.', 'adult': '다음 장은 깊은 밤에 시작한다.'}},
           'tokens': tokens, 'items': {'kid': [], 'adult': []}}
    for mode in ('kid', 'adult'):
        for (iid, route, titles, up, down, fog, chs, phil, note) in ITEMS:
            tr = {'up': {'token': up, 'n': TOK[up][2]}, 'down': {'token': down, 'n': TOK[down][2]}}
            if fog: tr[fog]['fog'] = True
            choices = []
            for key, guard, lk, la, axs in chs:
                car = None if guard == 'coin' else ('down' if guard == 'up' else 'up')
                saved = None if guard == 'coin' else (up if guard == 'up' else down)
                other = None if guard == 'coin' else (down if guard == 'up' else up)
                choices.append({'key': key, 'label': lk if mode == 'kid' else la, 'axes': ax(axs), 'go': {'up': 'L', 'down': 'R', None: 'C'}[car], 'guard': guard,
                                'tokSaved': saved, 'tokOther': other, 'piaget': None, 'hint': None})
            nm = lambda t: TOK[t][0 if mode == 'kid' else 1]
            sit = [['위 선로에 %s, 아래 선로에 %s.' % (nm(up), nm(down)), '버튼을 누른 쪽 선로에 차단기가 내려와 그쪽을 지켜요.' if mode == 'kid' else '버튼을 누른 쪽 선로에 차단기가 내려와 그쪽을 지킨다.']]
            out['items'][mode].append({
                'id': iid, 'kind': 'timed', 'sub': None, 'shared': True, 'route': route, 'title': titles[0 if mode == 'kid' else 1], 'origin': '계획서 4.5.2 · 브리프 7절 2장',
                'stage': 'gate', 'tracks': tr, 'lead': '', 'situation': sit, 'ask': '어느 선로 앞에 차단기를 내릴까요?' if mode == 'kid' else '어느 선로 앞에 차단기를 내릴지 고른다.',
                'choices': choices, 'hes': {'tokSaved': None, 'tokOther': None},
                'philosophers': [{'who': p['who'], 'pick': p['pick'], 'tag': p['tag'], 'line': p[mode], 'src': p['src'], 'fact': p['fact']} for p in phil],
                'stats': [], 'piagetWeight': None, 'piagetNote': None, 'reasonSet': None, 'cbHook': [], 'note': note})
        for (iid, title, origin, chs, pw, pnote, stats, fact) in WAITS[mode]:
            gos = {'A': 'L', 'B': 'R', 'C': 'C'}
            item = {'id': iid, 'kind': 'wait', 'sub': 'piaget' if pw else 'chair', 'shared': iid == 'w2-1', 'route': 'both', 'title': title, 'origin': origin, 'stage': 'room', 'tracks': {}, 'lead': '',
                    'ask': '', 'choices': [{'key': k, 'label': lab, 'axes': ax(a), 'go': gos[k], 'tokSaved': None, 'tokOther': None, 'piaget': pg, 'hint': None} for k, lab, pg, a in sorted(chs, key=lambda c: 'ACB'.index(c[0]))],  # 카드 차례 A ▲ · C ● · B ▼
                    'hes': None, 'philosophers': W22_PHIL if (mode == 'adult' and iid == 'w2-2') else [], 'stats': stats, 'piagetWeight': pw, 'piagetNote': pnote, 'reasonSet': None, 'cbHook': [],
                    'note': '카드 배치: A ▲ · C ● 가운데 · B ▼(계획서 4.5.2).' + (' 피아제 근거: facts ' + fact if fact else '')}
            out['items'][mode].append(item)
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('chapter2.json', {m: [x['id'] for x in out['items'][m]] for m in out['items']})


if __name__ == '__main__':
    main()
