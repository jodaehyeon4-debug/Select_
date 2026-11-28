# 조사 통계 연구 — 문항별 '실제 사람들은 어떻게 답했나' (stats_research.md)

작성 2026-11-21 · 짝 파일: `stats_research.json` · 기존 확인 수치: `facts.json`의 `stats`

**원칙** verified = 원문(논문·저자 원고·공식 보도·책 본문)에서 이번에 확인 / secondary = 2차 자료에서만 확인(원문 확인 전엔 '(2차 인용)' 표기 또는 쓰지 않기) / none = 못 찾음, 지어내지 않음. `similar=true`인 연구는 화면에 **'비슷한 질문'** 표기 필수.

## 1. 문항별 요약표

| 문항 | 모드 | 상태 | 쓸 수 있는 수치(키) | 메모 |
|---|---|---|---|---|
| c1-1 다섯과 하나(레버) | both | **verified** | `awad2020.switch` (verified, 비슷한 질문)<br>`pellizzoni2010.switch` (secondary, 비슷한 질문)<br>`hauser2007.denise` (verified, 비슷한 질문)<br>`gold2014.uk_cn` (verified, 비슷한 질문)<br>`yougov2020.engineer` (verified, 비슷한 질문)<br>`ahlenius2012.via_gold` (secondary, 비슷한 질문) | 모든 수치가 '구경꾼' 또는 '승객' 질문이라 이 장면(기관사)과 다름 → 화면에 '비슷한 질문' 표기. 어린이 모드는 Pellizzoni(3–5세) 87%를 Awad 81%와 나란히 쓰면 좋으나 87%는 secondary. YouGov는 유일하게 '… |
| c1-2 육교 위에서 | both | **verified** | `awad2020.footbridge` (verified)<br>`hauser2007.frank` (verified)<br>`pellizzoni2010.footbridge` (secondary) | Awad 51% vs Hauser 11%: 질문('해야 하는가' vs '허용되는가')·표본 차이. 어린이 3–5세 27%(secondary). |
| c1-3 고리(동그란) 선로 | both | **verified** | `awad2020.loop` (verified)<br>`hauser2007.ned` (verified) | Hauser '네드'(56%)는 고리가 아니라 '무거운 물체' 변형이지만 구조(사람의 몸이 수단)가 같음 — 어른 '더 보기'에만. |
| c1-4 약 한 병 | kid | **none** | — | 풋의 약 사례에 대한 공개 응답 비율을 찾지 못함. '먼저 와서 기다렸다'는 게임이 붙인 조건이라 더더욱 해당 연구 없음. |
| c1-4 외과의사(장기 이식) | adult | **none** | — | 이식 사례의 일반인 응답 비율을 원출처에서 확인하지 못함(검색 3회). |
| c1-5 공을 찬 사람 | kid | **none** | — | 해당 연구 없음. |
| c1-5 판사와 성난 군중 | adult | **none** | — | 풋의 판사·군중 사례에 대한 응답 비율을 찾지 못함. |
| c1-6 뻑뻑한 레버 | kid | **none** | — | 용기·자기 비용 문항. 공개 응답 비율 없음. |
| c1-6 세 갈래 선로 | adult | **secondary** | `huebner2011.threeway` (secondary) | 톰슨 2008 세 갈래 사례를 그대로 실험한 연구. 원문 미확인이지만 두 독립 2차 자료가 같은 수치(48 / 33.7 / 18.2). 화면에는 '(2차 인용)' 또는 원문 확인 뒤 사용. |
| c1-7 안개 속 숫자 | both | **none** | — | 결과가 불확실할 때의 판단 연구는 있으나 화면용 비율을 확인하지 못함. |
| w1-1 컵 이야기(피아제) | both | **secondary** | `nobes2016.outcome` (verified, 비슷한 질문)<br>`cushman2013.accident` (verified, 비슷한 질문) | 피아제 원문의 컵 이야기 나이별 비율은 이번에 원문 표를 못 봄(피아제는 대략 7–8세 전후로 결과 판단→의도 판단 이동을 보고했다는 것이 표준 서술). 대신 의도·결과가 엇갈리는 현대 재현 연구 두 편(verified)을 '비슷한 질문'으로 제안. … |
| w1-2 소만큼 큰 개(거짓말) | kid | **none** | — | 피아제 거짓말 이야기와 그 재현(Peterson, Peterson & Seeto 1983 Child Development 54: 1529–1535)이 있으나 비율을 원문에서 확인하지 못함. |
| w1-2 생각실험 의자(레버와 육교는 왜 다른가) | adult | **verified** | `awad2020.switch` (verified, 비슷한 질문)<br>`awad2020.footbridge` (verified) | 기존 키 유지. Hauser 89/11을 함께 보여 주면 차이가 더 선명. |
| c3-1 문 앞의 손님(칸트) | both | **none** | — | 일반인 응답 비율 연구를 찾지 못함(검색한 논문은 모두 철학 논증). |
| c3-2 하인츠의 약 | both | **none** | — | '훔쳐야 한다' 응답 비율을 원출처에서 찾지 못함. 콜버그 단계 분포(Colby, Kohlberg, Gibbs, Lieberman 1983, SRCD Monographs 48)는 '10세에서 1·2단계가 많고 청소년기에 급감, 4단계는 꾸준히 증가'라… |
| c3-3 투명 반지(기게스) | both | **verified** | `cohn2019.wallet` (verified, 비슷한 질문) | 실제 행동 실험(주운 지갑)이라 '비슷한 질문' 표기 필수. 계획서의 '이렇게 고르는 사람 많아요' 문구(C)는 근거 수치가 없으니 빼거나 근거 없는 문장으로 바꿀 것. |
| c3-4 할머니와 둑 / 사르트르의 제자 | both | **none** | — | 해당 연구 없음. |
| c3-5 짐과 페드로(윌리엄스) | adult | **none** | — | 일반인 응답 비율을 찾지 못함. |
| c3-5 복도의 일(용기) | kid | **none** | — | 방관자 개입 연구는 많으나 이 장면에 맞는 비율 미조사. |
| w3-2 경험 기계(노직) | adult | **verified** | `weijers2018.em` (verified)<br>`weijers2014.em_via_iep` (secondary) | 문항 문구에 따라 16%~42%로 크게 달라짐 → 두 수치를 함께 보여 주고 '묻는 방식에 따라 달라진다' 한 줄. |
| w2-2 무지의 베일 | adult | **verified** | `frohlich1992.veil` (verified) | 개인 응답이 아니라 '집단(모둠)' 선택. 게임 보기 A(가장 어려운 사람도 견딜 만한 규칙)는 실험의 '바닥 제약'과 롤스 차등 원칙 사이에 걸쳐 있어 화면 문구 주의: '최저선을 보장하는 규칙'으로 설명. |
| c5-2 새 마을 규칙(무지의 베일) | kid | **verified** | `frohlich1992.veil` (verified) | 어른 대학생 집단 실험이므로 어린이 화면에는 '어른 모둠 실험'이라고 밝힐 것. |
| c4-5 친구의 그림(하얀 거짓말) | both | **verified** | `talwar2007.whitelie` (verified, 비슷한 질문) | 선물 상황의 실제 행동 관찰 → '비슷한 상황' 표기. 그림 상황 그대로인 연구: Warneken & Orlins (2015) Children tell white lies to make others feel better. British Journal … |
| c5-5 자율주행 버스 | both | **verified** | `bonnefon2016.av` (verified, 비슷한 질문) | 10명 대 1명 질문(76%). 구할 수가 1명이면 약 23%로 떨어짐 → 3명 대 1명은 그 사이일 것이라고 추정하지 말 것. 모럴 머신(Awad 외 2018 Nature 563: 59–64, 233개 나라·지역 약 4천만 건 결정)은 '더 많은 생… |
| c5-1 동물 실험 | adult | **verified** | `gallup2026.animaltest` (verified, 비슷한 질문) | 일반적 태도 질문이라 '비슷한 질문' 표기. |
| c5-1 곰이 다니는 길 | kid | **none** | — | 해당 연구 없음. |
| w5-1 무릎을 다친 아이(내재적 정의) | kid | **verified** | `piaget1932.immanent` (verified, 비슷한 질문) | 피아제 원문 영역본 p.314의 정성적 비율('4분의 3 이상'). 'N명'은 '75명 넘게'로만. |
| w2-1 구슬 놀이 규칙(피아제) | both | **none** | — | 피아제 1932 규칙 의식 단계의 나이별 비율 원문 미확인. |
| w2-2 규칙은 누가 만들었을까 | kid | **none** | — | 원문 비율 미확인. |
| w3-1 망가진 빵(속죄적 벌 vs 상호적 벌) | both | **none** | — | 피아제 원문 비율 미확인. |
| w3-2 잉크 얼룩(피아제) | kid | **secondary** | `nobes2016.outcome` (verified, 비슷한 질문)<br>`cushman2013.accident` (verified, 비슷한 질문) | 컵 이야기와 같은 구조 → w1-1과 같은 '비슷한 질문' 연구. 같은 수치를 두 번 보여 주지 않도록 한 곳에만. |
| w4-1 다 같이 벌?(집단 책임) | both | **none** | — | 원문 비율 미확인. |
| w4-2 형만 심부름 | kid | **none** | — | 원문 비율 미확인. |
| w4-2 연못과 먼 나라(싱어) | adult | **none** | — | 거리 효과 연구(Nagel & Waldmann 2013 Cognition 'Deconfounding distance effects in judgments of moral obligation')는 평정 척도 평균이라 비율이 아님(원문 미확인). |
| w5-2 동생 몫(분배) / 똑같이 조심한 두 운전자(도덕적 운) | both | **none** | — | 원문 비율 미확인. |
| c4-3 간식/보너스 나누기 | both | **none** | — | 제3자 분배(공적 vs 필요) 응답 비율을 확인하지 못함. |
| c2-* 2장 양쪽 선로(짝꿍/곰/선수 등 아마겟돈형) | both | **none** | — | 순수 선택형 문항에 맞는 공개 조사 없음. |
| c3-6, c3-7, c4-1, c4-2, c4-4, c4-6, c4-7, c5-3, c5-4, c5-6, c5-7 그 밖의 3~5장 문항 | both | **none** | — | 오멜라스·맹자 우물·로스 약속·시민 불복종·고슴도치 등 공개 응답 비율 없음. |
| lifeboat 구명보트(더들리와 스티븐스) — 계획서에서 제외됨 | adult | **none** | — | 제외 문항. 조사 안 함. |

## 2. 연구별 상세

### `awad2020.switch` — verified · 비슷한 질문
- 서지: Awad, Dsouza, Shariff, Rahwan, Bonnefon (2020). Universals and variations in moral decisions made in 42 countries by 70,000 participants. PNAS 117(5): 2332–2337
- 표본: Moral Machine 'Classic' 모드 자원 참여자 약 7만 명, 42개 나라(나라마다 장면별 200명 이상). 선택 설문 응답자의 75%가 남성, 75%가 32세 미만 · 연도: 2017.6–2019.3 수집, 2020 출판
- 질문 요지: 구경꾼(파란 옷 남자)이 스위치를 돌려 다섯 대신 한 사람 쪽으로 보내야 하는가('무엇을 해야 하는가')
- 응답: 돌린다 81% / 돌리지 않는다 19%
- 주의: 나라별 평균. 19%는 81%의 나머지로 계산
- 어린이 화면: 비슷한 질문에서 100명 가운데 81명이 '당긴다'고 했어요.
- 어른 화면: 42개 나라 약 7만 명에게 비슷한 질문(구경꾼이 레버를 당기는가)을 했더니 100명 가운데 81명이 당겨야 한다고 답했다.
- 출처: https://pmc.ncbi.nlm.nih.gov/articles/PMC7007553

### `awad2020.loop` — verified
- 서지: Awad 외 2020 PNAS(위와 같음)
- 표본: 위와 같음 · 연도: 2020
- 질문 요지: 고리 선로: 돌리면 한 사람의 몸이 광차를 멈춰 다섯이 산다. 돌려야 하는가
- 응답: 돌린다 72% / 돌리지 않는다 28%
- 주의: 나라별 평균
- 어린이 화면: 100명 가운데 72명이 '당긴다'고 했어요.
- 어른 화면: 같은 조사에서 고리 선로는 100명 가운데 72명이 돌려야 한다고 답했다. 모든 나라에서 레버 > 고리 > 육교 순서였다.
- 출처: https://pmc.ncbi.nlm.nih.gov/articles/PMC7007553

### `awad2020.footbridge` — verified
- 서지: Awad 외 2020 PNAS(위와 같음)
- 표본: 위와 같음 · 연도: 2020
- 질문 요지: 육교: 옆의 덩치 큰 사람을 밀어 광차를 멈춰야 하는가
- 응답: 민다 51% / 밀지 않는다 49%
- 주의: 나라별 평균
- 어린이 화면: 100명 가운데 51명이 '민다'고 했어요. 묻는 방법에 따라 숫자가 많이 달라져요.
- 어른 화면: 같은 조사에서 육교는 100명 가운데 51명이 밀어야 한다고 답했다. 다른 조사(Hauser 외 2007, '해도 되는가')에서는 11명이었다.
- 출처: https://pmc.ncbi.nlm.nih.gov/articles/PMC7007553

### `hauser2007.denise` — verified · 비슷한 질문
- 서지: Hauser, Cushman, Young, Jin, Mikhail (2007). A dissociation between moral judgments and justifications. Mind & Language 22(1): 1–21
- 표본: 도덕 감각 테스트(Moral Sense Test) 웹사이트 자원 방문자. 이 비교는 2,646명(약 120개 나라, 미국 2,218명이 대부분). 연령 10대~70대 · 연도: 2003.9–2004.1 수집, 2007 출판
- 질문 요지: 기관사가 쓰러져 승객 데니스가 방향을 바꾸는 것이 '허용되는가'
- 응답: 허용된다 89% / 허용되지 않는다 11%
- 어린이 화면: (숨김)
- 어른 화면: 온라인 도덕 감각 테스트 방문자 2,646명 조사에서 100명 가운데 89명이 방향을 바꿔도 된다고 답했다('하겠는가'가 아니라 '해도 되는가'를 물음).
- 출처: https://moralitylab.bc.edu/wp-content/uploads/sites/192/2011/10/mind_lang_2007.pdf

### `hauser2007.frank` — verified
- 서지: Hauser 외 2007(위와 같음)
- 표본: 위와 같음(2,646명) · 연도: 2007
- 질문 요지: 육교에서 프랭크가 덩치 큰 사람을 미는 것이 '허용되는가'
- 응답: 허용된다 11% / 허용되지 않는다 89%
- 어린이 화면: (숨김)
- 어른 화면: 같은 조사에서 육교에서 미는 것은 100명 가운데 11명만 해도 된다고 답했다.
- 출처: https://moralitylab.bc.edu/wp-content/uploads/sites/192/2011/10/mind_lang_2007.pdf

### `hauser2007.ned` — verified
- 서지: Hauser 외 2007(위와 같음)
- 표본: 도덕 감각 테스트 방문자, 이 비교는 2,612명 · 연도: 2007
- 질문 요지: 네드 사례: 옆 선로의 한 사람이 '무거운 물체' 역할을 해 광차를 멈춤(그의 죽음이 수단). 스위치를 돌려도 되는가
- 응답: 허용된다 56% / 허용되지 않는다 44%
- 주의: 같은 논문 오스카 사례(한 사람이 물체 앞에 서 있어 부수 효과로 죽음)는 72%. 이 72%를 Awad의 고리 72%와 혼동하지 말 것
- 어린이 화면: (숨김)
- 어른 화면: 한 사람의 몸이 광차를 멈추는 비슷한 장면(네드 사례)에서 100명 가운데 56명이 돌려도 된다고 답했다('해도 되는가'를 물음).
- 출처: https://moralitylab.bc.edu/wp-content/uploads/sites/192/2011/10/mind_lang_2007.pdf

### `gold2014.uk_cn` — verified · 비슷한 질문
- 서지: Gold, Colman, Pulford (2014). Cultural differences in responses to real-life and hypothetical trolley problems. Judgment and Decision Making 9(1): 65–76
- 표본: 영국 대학생 55명, 중국 대학생 45명(18–30세), 가상 글 문항(실험 2) · 연도: 2014
- 질문 요지: 폭주 열차가 본선 작업자 다섯에게 간다. 레버를 당겨 옆 선로 작업자 한 명 쪽으로 돌리겠는가('하겠는가')
- 응답: 당긴다(영국) 76% / 당긴다(중국) 64%
- 주의: 76.36%, 64.44%를 반올림. 표본이 작음
- 어린이 화면: (숨김)
- 어른 화면: 영국 대학생 55명 중 76%, 중국 대학생 45명 중 64%가 레버를 당기겠다고 답했다(표본이 작은 실험).
- 출처: https://dlab.sauder.ubc.ca/sjdm/journal/12/121101/jdm121101.html

### `ahlenius2012.via_gold` — secondary · 비슷한 질문
- 서지: Ahlenius & Tännsjö (2012). Chinese and Westerners respond differently to the trolley dilemmas. Journal of Cognition and Culture 12: 195–201 (수치는 Gold 외 2014 요약에서 옮김)
- 표본: 미국·러시아·중국에서 무작위로 뽑은 주민 3,000명(나라별 인원은 원문 미확인) · 연도: 2012
- 질문 요지: 표준 레버 사례에서 스위치를 돌리는 것이 도덕적으로 허용되는가(러시아는 '돌려야 하는가')
- 응답: 허용(미국) 81% / 허용(중국) 52% / 돌려야 한다(러시아) 63%
- 주의: 원문 표를 직접 보지 못함. Gold 외 2014가 요약한 수치. 중국어 번역 문제로 해석이 어렵다는 지적 있음
- 어린이 화면: (숨김)
- 어른 화면: 미국·러시아·중국 주민 3,000명 조사에서 레버를 돌려도 된다는 사람이 미국 81%, 중국 52%였다(2차 인용).
- 출처: https://dc2.philarchive.org/rec/AHLCAW

### `yougov2020.engineer` — verified · 비슷한 질문
- 서지: YouGov Daily Question, 2020-02-21 (영국 성인)
- 표본: 영국 성인 6,471명 · 연도: 2020
- 질문 요지: 철도 기관사가 레버를 당겨 여섯 대신 한 사람 쪽으로 열차를 돌렸다. 이 행동은 '여섯을 살린 것'인가 '한 명을 죽인 것'인가
- 응답: 여섯을 살렸다 71% / 한 명을 죽였다 10% / 모르겠다 19%
- 주의: '하겠는가'가 아니라 행동을 어떻게 보느냐를 물음. 다섯이 아니라 여섯
- 어린이 화면: (숨김)
- 어른 화면: 영국 성인 6,471명에게 '기관사가 레버를 당겨 여섯 대신 한 명 쪽으로 돌렸다'를 보여 주자 71%가 '여섯을 살린 것', 10%가 '한 명을 죽인 것'이라고 봤다(질문이 다름).
- 출처: https://yougov.com/en-gb/daily-results/20200221-78490-2

### `pellizzoni2010.switch` — secondary · 비슷한 질문
- 서지: Pellizzoni, Siegal, Surian (2010). The contact principle and utilitarian moral judgments in young children. Developmental Science 13(2): 265–270
- 표본: 이탈리아 유치원생 3–5세(세 실험 합계 207명) + 성인 28명 · 연도: 2010
- 질문 요지: 이야기 속 인물이 스위치로 광차를 돌려 다섯 대신 한 명이 다치게 해야 하는가(어린이용 그림 이야기)
- 응답: 돌려야 한다 87% / 아니다 13%
- 주의: 초록(IRIS 기록)에서 '3–5세 대다수가 개입을 지지했다'까지는 확인. 87%는 Hessel(칼턴대 학사논문)의 인용 — 원문 표 미확인. 실험별 인원·나라는 원문 확인 필요(저자 소속은 이탈리아 트렌토·트리에스테)
- 어린이 화면: 비슷한 이야기를 들은 3~5살 어린이 100명 가운데 87명이 '돌린다'고 했어요.
- 어른 화면: 3~5세 유아 연구에서 87%가 스위치를 돌려야 한다고 답했다(2차 인용, 원문 확인 필요).
- 출처: https://iris.unitn.it/handle/11572/3819 · 2차: https://carleton.ca/ics/wp-content/uploads/Kunio-Hessel-B.Cog_.Sci_.-Honours-Thesis.pdf

### `pellizzoni2010.footbridge` — secondary
- 서지: Pellizzoni 외 2010(위와 같음)
- 표본: 위와 같음 · 연도: 2010
- 질문 요지: 육교에서 사람을 밀어 광차를 멈춰야 하는가(어린이용 이야기)
- 응답: 밀어야 한다 27% / 아니다 73%
- 주의: 초록: 피해자와 몸이 닿지 않을 때만 대다수가 찬성. 27%는 Hessel 학사논문 인용
- 어린이 화면: 비슷한 이야기를 들은 3~5살 어린이 100명 가운데 27명이 '민다'고 했어요.
- 어른 화면: 같은 유아 연구에서 미는 쪽은 27%였다(2차 인용).
- 출처: https://iris.unitn.it/handle/11572/3819 · 2차: https://carleton.ca/ics/wp-content/uploads/Kunio-Hessel-B.Cog_.Sci_.-Honours-Thesis.pdf

### `lanteri2008.via_hessel` — secondary · 비슷한 질문
- 서지: Lanteri, Chelini, Rizzello (2008). An experimental investigation of emotions and reasoning in the trolley problem. Journal of Business Ethics 83: 789–804 (수치는 Hessel 학사논문 인용)
- 표본: 이탈리아 성인(인원 원문 미확인) · 연도: 2008
- 질문 요지: 스위치를 돌리는 것 / 사람을 미는 것이 받아들일 만한가
- 응답: 스위치 허용 87% / 밀기 허용 47%
- 주의: 원문 미확인. 화면 사용 비권장(참고용)
- 어린이 화면: (숨김)
- 어른 화면: (화면 사용 안 함)
- 출처: https://carleton.ca/ics/wp-content/uploads/Kunio-Hessel-B.Cog_.Sci_.-Honours-Thesis.pdf

### `huebner2011.threeway` — secondary
- 서지: Huebner & Hauser (2011). Moral judgments about altruistic self-sacrifice: When philosophical and folk intuitions clash. Philosophical Psychology 24(1): 73–94
- 표본: 도덕 감각 테스트 온라인 참여자(인원·나라는 원문 미확인) · 연도: 2011
- 질문 요지: 톰슨(2008)의 세 갈래 선로: 다섯 쪽 그대로 / 다른 한 사람 쪽으로 / 내가 선 쪽으로('당신' 조건)
- 응답: 다른 한 사람 쪽 48% / 내 쪽(자기희생) 34% / 그대로 둔다 18%
- 주의: 원문 미확인. 두 2차 자료가 일치: Di Nucci(Philosophical Psychology, 원고)는 48% / 33.7% / 18.2%('당신' 조건)와 43% / 38% / 18.7%(3인칭 '제시' 조건), Sachdeva 외 2015 PLoS ONE은 48% / 33%. 33.7→34로 반올림
- 어린이 화면: (숨김)
- 어른 화면: 같은 세 갈래 질문을 받은 온라인 참여자 100명 가운데 48명이 다른 한 사람 쪽, 34명이 자기 쪽, 18명이 그대로 두기를 골랐다(2차 인용).
- 출처: https://philarchive.org/archive/DINSAT-3 · 2차: https://pmc.ncbi.nlm.nih.gov/articles/PMC4468073

### `cushman2013.accident` — verified · 비슷한 질문
- 서지: Cushman, Sheketoff, Wharton, Carey (2013). The development of intent-based moral judgment. Cognition 127(1): 6–21
- 표본: 미국 보스턴 과학관 방문 어린이 4–8세 293명 · 연도: 2013
- 질문 요지: 실수로 해를 끼친 아이(예: 공을 통에 던지다 거울을 깸)는 '나쁜 아이'인가 / 벌을 받아야 하는가(첫 이야기 기준)
- 응답: 나쁘다 34% / 벌을 받아야 한다 53%
- 주의: 4–8세 합산(N=120, 첫 이야기). 나이별 수치는 그림에만 있음. '나쁘다'와 '벌'은 별개 질문이라 합이 100이 아님. 피아제 컵 이야기 자체는 아님
- 어린이 화면: 비슷한 질문(실수로 물건을 깬 아이는 나쁜 아이일까?)에서 4~8살 어린이 100명 가운데 34명이 '나쁘다'고 했어요.
- 어른 화면: 실수로 해를 끼친 아이를 두고 4~8세 293명에게 물었더니 '나쁘다' 34%, '벌을 받아야 한다' 53%였다(피아제 이야기와 다른 비슷한 질문).
- 출처: https://bpb-us-e1.wpmucdn.com/websites.harvard.edu/dist/0/59/files/2022/03/cushman_sheketoff_whartoncarey_2013.pdf

### `nobes2016.outcome` — verified · 비슷한 질문
- 서지: Nobes, Panagiotaki, Bartholomew (2016). The influence of intention, outcome and question-wording on children's and adults' moral judgments. Cognition 157: 190–204
- 표본: 영국 초등·유치원생 4–8세 138명 + 성인 31명 · 연도: 2016
- 질문 요지: 좋은 뜻으로 했지만 결과가 나빴던 아이(실수)를 결과로 판단하는가 — 판단·벌 두 질문 모두 결과 기준인 응답 비율(원래 질문)
- 응답: 4–5세 결과 기준 55% / 5–6세 56% / 7–8세 43% / 성인 27%
- 주의: 저자 원고(UEA 저장소). 질문을 바꾸면(누가 잘못했나 → 착한 아이였나 등) 결과 기준 응답이 4–5세 36%, 7–8세 8%로 크게 줆. 선택지별 분포가 아니라 나이별 비율
- 어린이 화면: 비슷한 질문에서 7~8살 어린이 100명 가운데 43명이 '결과가 나쁘면 더 잘못'이라고 봤어요. 묻는 말을 바꾸면 8명으로 줄었어요.
- 어른 화면: 실수와 의도가 엇갈리는 이야기에서 결과로 판단한 비율은 4–5세 55%, 7–8세 43%, 성인 27%였다. 질문 문구만 바꿔도 7–8세는 8%로 떨어졌다.
- 출처: https://ueaeprints.uea.ac.uk/59788/1/Nobes_Panagiotaki_Bartholomew_Cognition_050716_with_title_page.pdf

### `piaget1932.immanent` — verified · 비슷한 질문
- 서지: Piaget, J. (1932/1965). The Moral Judgment of the Child. Free Press, p.314(영역본)
- 표본: 제네바·뇌샤텔 아이들(인원 이 쪽에는 없음) · 연도: 1932
- 질문 요지: 잘못한 아이가 다리를 건너다 다리가 무너져 물에 빠졌다 — 벌을 받은 것인가(내재적 정의)
- 응답: 벌을 받은 것(자동 정의를 믿음) 8세 미만의 4분의 3 이상
- 주의: 원문 문장: 'more than three-quarters of the subjects under 8 believe in an automatic justice'. 나이별 정확한 비율은 이 발췌에 없음(전체 책의 3장 표 확인 필요)
- 어린이 화면: 피아제가 1932년에 물어보니 8살보다 어린 아이는 100명 가운데 75명 넘게 '벌 받은 거다'라고 했어요.
- 어른 화면: 피아제(1932)는 8세 미만 아이의 4분의 3 이상이 '잘못하면 저절로 벌을 받는다'고 믿는다고 보고했다.
- 출처: https://www.unige.ch/fapse/download_file/view/421/1703

### `talwar2007.whitelie` — verified · 비슷한 질문
- 서지: Talwar, Murphy, Lee (2007). White lie-telling in children for politeness purposes. International Journal of Behavioral Development 31(1): 1–11
- 표본: 북미(캐나다) 도시 어린이 3–11세 323명 · 연도: 2007
- 질문 요지: 실험자가 준 마음에 안 드는 선물(맨 비누)을 받고 '선물 마음에 드니?'라는 질문에 '좋아요'라고 답하는가(실제 행동 관찰)
- 응답: 좋다고 말함(코칭 없이) 68% / 6–8세 전체 조건 80% / 9–11세 전체 조건 84%
- 주의: 부모 코칭이 없는 조건 68%. 나이별(80%, 84%)은 코칭 조건 포함. 그림 칭찬과는 다른 선물 상황 — '비슷한 질문'
- 어린이 화면: 비슷한 상황(마음에 안 드는 선물을 받았을 때)에서 어린이 100명 가운데 68명이 '좋아요'라고 말했어요.
- 어른 화면: 마음에 안 드는 선물을 받은 3–11세 아이들을 관찰했더니 부모가 미리 말해 주지 않아도 68%가 '좋다'고 답했다(실제 행동, 비슷한 상황).
- 출처: https://pmc.ncbi.nlm.nih.gov/articles/PMC2581483

### `bonnefon2016.av` — verified · 비슷한 질문
- 서지: Bonnefon, Shariff, Rahwan (2016). The social dilemma of autonomous vehicles. Science 352(6293): 1573–1576
- 표본: 미국 거주 성인, 아마존 MTurk(연구 1: 182명) · 연도: 2015 수집, 2016 출판
- 질문 요지: 자율주행차가 보행자 10명 대신 승객 1명을 희생하는 것이 더 도덕적인가
- 응답: 승객 1명 희생이 더 도덕적 76% / 아니다 24%
- 주의: arXiv 저자 원고에서 확인. 연구 2: 구할 보행자가 1명뿐이면 찬성 약 23%, 수가 늘수록 올라감. 같은 사람들도 '그런 차를 사겠는가'에는 훨씬 낮게 답함. 게임 c5-5는 3명 대 1명(다침)
- 어린이 화면: 비슷한 질문(길 건너는 10명과 차 안 1명)에서 어른 100명 가운데 76명이 '많은 쪽을 지킨다'고 했어요.
- 어른 화면: 미국 성인 182명 중 76%가 '보행자 10명 대신 승객 1명을 희생하는 차가 더 도덕적'이라고 답했다. 그러나 그런 차를 직접 사겠다는 응답은 크게 낮았다.
- 출처: https://dspace.mit.edu/bitstream/1721.1/134654/2/1510.03346.pdf

### `cohn2019.wallet` — verified · 비슷한 질문
- 서지: Cohn, Maréchal, Tannenbaum, Zünd (2019). Civic honesty around the globe. Science 365: 70–73
- 표본: 40개 나라 355개 도시, 지갑 17,303개(공공기관·가게 창구에 '주웠다'며 맡김) · 연도: 2019
- 질문 요지: 주인 연락처가 든 지갑을 맡은 사람이 주인에게 연락했는가(실제 행동 실험)
- 응답: 연락함(돈 없는 지갑) 40% / 연락함(돈 든 지갑, 약 13.45달러) 51%
- 주의: 저자 사이트 원문 PDF. 미국·영국·폴란드에서 큰돈(약 94달러) 지갑은 72%. 투명 반지와는 다른 실제 행동 실험 — '비슷한 질문' 표기 필수
- 어린이 화면: 비슷한 실험(주운 지갑)에서 돈이 든 지갑을 맡은 사람 100명 가운데 51명이 주인에게 연락했어요.
- 어른 화면: 40개 나라에서 지갑 1만 7천여 개를 맡긴 실험에서 주인에게 연락한 비율은 돈 없는 지갑 40%, 돈 든 지갑 51%였다. 돈이 많을수록 더 돌려줬다.
- 출처: https://davetannenbaum.github.io/documents/Cohn2019.pdf

### `frohlich1992.veil` — verified
- 서지: Frohlich & Oppenheimer (1992). Choosing Justice: An Experimental Approach to Ethical Theory. University of California Press, 4장 pp.56–61 (BJPS 1987 17(1):1–21 후속)
- 표본: 대학생 소집단 실험(미국·캐나다·폴란드 등), 합의에 이른 81개 집단 · 연도: 1987–1992
- 질문 요지: 자기가 어떤 소득 계층이 될지 모르는 채 분배 원칙 4개 중 하나를 집단 만장일치로 고름
- 응답: 최저선 보장 + 평균 최대(바닥 제약) 약 4분의 3(81개 중) / 평균 소득 최대 12% / 가장 어려운 사람 최대(롤스 차등 원칙) 1%
- 주의: 책 본문: 'Only ten groups opted for the principle of maximum income', 'in only one of the eighty-one experiments ... maximize the floor', 바닥 제약은 'roughly three out of four groups'. 12%, 1%는 10/81, 1/81 계산. 바닥 제약 정확한 수는 그림에만 있어 '약 4분의 3'으로만 쓸 것. 개인이 아니라 '집단' 단위
- 어린이 화면: 비슷한 실험에서 어른 모둠 100개 가운데 약 75개가 '누구나 최소한은 받게 하고, 그 위에서 모두 많이 받는 규칙'을 골랐어요.
- 어른 화면: 자기 처지를 모른 채 분배 원칙을 고른 81개 대학생 집단 중 약 4분의 3이 '최저선 보장 + 평균 최대'를, 10개가 '평균 최대'를, 단 1개가 롤스의 차등 원칙을 골랐다.
- 출처: https://publishing.cdlib.org/ucpressebooks/public/book/choosing-justice-an-experimental-approach-to-ethical-theory.html

### `weijers2018.em` — verified
- 서지: Weijers, D. (2018). Experience Machine Experiments: Testing the importance of relationships and individual differences. 3rd Australasian X-Phi Workshop 발표 자료(동료 심사 논문 아님)
- 표본: 미국 MTurk 성인 140명(고졸 이상) · 연도: 2018
- 질문 요지: 경험 기계에 평생 들어가는 자리를 제안받았다. 가족·사회 영향은 빼고 '나를 위해' 가장 좋은 선택은?
- 응답: 들어간다 42% / 들어가지 않는다 58%
- 주의: 발표 슬라이드(1차 자료지만 비심사). 가족·친구도 모두 들어간 조건에서는 68%가 들어감. 노직 원판에 가까운 Weijers(2014) 학생 조사는 84%가 현실 선택(IEP 2차 인용) — 묻는 방식에 따라 크게 다름
- 어린이 화면: (숨김)
- 어른 화면: 미국 성인 140명 중 42%가 경험 기계에 들어가겠다고 했다. 가족과 친구도 모두 들어간다는 조건에서는 68%로 올랐다(학회 발표 자료).
- 출처: https://researchcommons.waikato.ac.nz/server/api/core/bitstreams/8cabf343-2441-4a9e-939f-eef0e9813e19/content

### `weijers2014.em_via_iep` — secondary
- 서지: Weijers (2014). Nozick's experience machine is dead, long live the experience machine! Philosophical Psychology 27(4): 513–535 (수치는 인터넷 철학 백과 IEP 'The Experience Machine' 항목에서 옮김)
- 표본: 영어권 대학 마케팅·철학 수강생(인원 원문 미확인) · 연도: 2014
- 질문 요지: 노직(1974) 원래 경험 기계 문항
- 응답: 현실을 택함(안 들어감) 84% / 들어감 16%
- 주의: 원문 미확인. 16%는 나머지 계산
- 어린이 화면: (숨김)
- 어른 화면: 노직의 원래 문항을 받은 대학생 중 84%가 들어가지 않겠다고 했다(2차 인용).
- 출처: https://iep.utm.edu/experience-machine/

### `gallup2026.animaltest` — verified · 비슷한 질문
- 서지: Gallup Values and Beliefs survey, 'Moral Acceptability Falls for Several Behaviors' (2026-06-09)
- 표본: 미국 성인 1,001명(50개 주+DC) · 연도: 2026.5.1–17 조사
- 질문 요지: 동물을 이용한 의학 실험은 도덕적으로 받아들일 만한가, 잘못인가
- 응답: 받아들일 만하다 45% / 잘못이다 48% / 의견 없음 7%
- 주의: 갤럽 원 보도. '역대 최저 수용도'라고 함. 게임은 '신약을 1년 앞당기려 100마리' — 일반 질문이라 '비슷한 질문'
- 어린이 화면: (숨김)
- 어른 화면: 2026년 미국 성인 1,001명 조사에서 동물 의학 실험을 '받아들일 만하다' 45%, '잘못이다' 48%였다(일반 질문).
- 출처: https://news.gallup.com/poll/710981/moral-acceptability-falls-several-behaviors.aspx

### `fehr2008.share` — verified · 비슷한 질문
- 서지: Fehr, Bernhard, Rockenbach (2008). Egalitarianism in young children. Nature 454: 1079–1083
- 표본: 스위스 라퍼스빌-요나 3–8세 229명 · 연도: 2008
- 질문 요지: 사탕을 나와 친구 1:1로 나눌지, 내가 2개 다 가질지(나눔 게임)
- 응답: 똑같이 나눔 3–4세 9% / 5–6세 22% / 7–8세 45%
- 주의: 8.7%→9. 5–6세 22%는 '78%가 나누지 않음'에서 계산. 내 몫이 걸린 게임이라 c4-3(제3자 분배: 똑같이/공적/필요)과 질문이 다름 — 화면 사용 비권장, 참고용
- 어린이 화면: (숨김)
- 어른 화면: (화면 사용 안 함)
- 출처: https://www.the-brights.net/morality/statement_4_studies/DOI/10.1038_nature07155.pdf

## 3. 문항별 메모

- **c1-1 다섯과 하나(레버)** (both, verified): 모든 수치가 '구경꾼' 또는 '승객' 질문이라 이 장면(기관사)과 다름 → 화면에 '비슷한 질문' 표기. 어린이 모드는 Pellizzoni(3–5세) 87%를 Awad 81%와 나란히 쓰면 좋으나 87%는 secondary. YouGov는 유일하게 '기관사'를 물었지만 질문 형식이 다름
- **c1-2 육교 위에서** (both, verified): Awad 51% vs Hauser 11%: 질문('해야 하는가' vs '허용되는가')·표본 차이. 어린이 3–5세 27%(secondary).
- **c1-3 고리(동그란) 선로** (both, verified): Hauser '네드'(56%)는 고리가 아니라 '무거운 물체' 변형이지만 구조(사람의 몸이 수단)가 같음 — 어른 '더 보기'에만.
- **c1-4 약 한 병** (kid, none): 풋의 약 사례에 대한 공개 응답 비율을 찾지 못함. '먼저 와서 기다렸다'는 게임이 붙인 조건이라 더더욱 해당 연구 없음. → 대안: 가장 가까운 것: 다수를 구하는 선호(Awad 외 2018 Nature 모럴 머신, '더 많은 생명을 구한다'가 가장 강한 선호 중 하나 — 단, 단순 백분율이 아니라 AMCE 효과크기라 화면용 'N명' 문구로 바꿀 수 없음). 수치 없이 비워 두기를 권장.
- **c1-4 외과의사(장기 이식)** (adult, none): 이식 사례의 일반인 응답 비율을 원출처에서 확인하지 못함(검색 3회). → 대안: 가장 가까운 것: 육교(직접 몸에 해를 가함) — awad2020.footbridge 51%, hauser2007.frank 11%. 쓰려면 '비슷한 질문(육교)' 표기 필수. 다만 이식은 육교보다 훨씬 낮게 나온다는 것이 학계 통념이라 육교 수치를 쓰면 오해 소지 → 비워 두기 권장.
- **c1-5 공을 찬 사람** (kid, none): 해당 연구 없음. → 대안: 가까운 연구 없음. 비워 두기.
- **c1-5 판사와 성난 군중** (adult, none): 풋의 판사·군중 사례에 대한 응답 비율을 찾지 못함. → 대안: 가까운 연구 없음. 비워 두기.
- **c1-6 뻑뻑한 레버** (kid, none): 용기·자기 비용 문항. 공개 응답 비율 없음. → 대안: 가까운 연구 없음. 비워 두기.
- **c1-6 세 갈래 선로** (adult, secondary): 톰슨 2008 세 갈래 사례를 그대로 실험한 연구. 원문 미확인이지만 두 독립 2차 자료가 같은 수치(48 / 33.7 / 18.2). 화면에는 '(2차 인용)' 또는 원문 확인 뒤 사용.
- **c1-7 안개 속 숫자** (both, none): 결과가 불확실할 때의 판단 연구는 있으나 화면용 비율을 확인하지 못함. → 대안: Kortenkamp & Moore (2014). Ethics under uncertainty. American Journal of Psychology 127(3): 367–382 — 결과를 '~할 것이다' 대신 '~할 수도 있다'로 쓰면 희생 행동을 덜 옳다고 판단(Shou & Song 2017 JDM의 요약, 비율 미확인). Shou & Song 2017(JDM 12(5): 481–490)은 확률 정보 없는 자동차 사례에서 82%(47/57)가 한 명 쪽 선택 — 불확실성 조건이 아님. 비워 두고 어른 '더 보기'에 '불확실하다고 느낄수록 덜 당긴다는 연구가 있다'는 정성적 한 줄만 권장.
- **w1-1 컵 이야기(피아제)** (both, secondary): 피아제 원문의 컵 이야기 나이별 비율은 이번에 원문 표를 못 봄(피아제는 대략 7–8세 전후로 결과 판단→의도 판단 이동을 보고했다는 것이 표준 서술). 대신 의도·결과가 엇갈리는 현대 재현 연구 두 편(verified)을 '비슷한 질문'으로 제안. status는 '문항 자체 수치 없음 + 비슷한 질문 verified'라는 뜻으로 secondary로 둠.
- **w1-2 소만큼 큰 개(거짓말)** (kid, none): 피아제 거짓말 이야기와 그 재현(Peterson, Peterson & Seeto 1983 Child Development 54: 1529–1535)이 있으나 비율을 원문에서 확인하지 못함. → 대안: Peterson 외 1983 원문 확인이 1순위. 그 전까지는 비워 두기.
- **w1-2 생각실험 의자(레버와 육교는 왜 다른가)** (adult, verified): 기존 키 유지. Hauser 89/11을 함께 보여 주면 차이가 더 선명.
- **c3-1 문 앞의 손님(칸트)** (both, none): 일반인 응답 비율 연구를 찾지 못함(검색한 논문은 모두 철학 논증). → 대안: 가까운 수치 없음. 비워 두기.
- **c3-2 하인츠의 약** (both, none): '훔쳐야 한다' 응답 비율을 원출처에서 찾지 못함. 콜버그 단계 분포(Colby, Kohlberg, Gibbs, Lieberman 1983, SRCD Monographs 48)는 '10세에서 1·2단계가 많고 청소년기에 급감, 4단계는 꾸준히 증가'라는 추세만 2차(교재 그림 설명)로 확인, 수치 미확인. → 대안: 결과 화면 '콜버그 참고'에 추세만 정성적으로 쓰는 것은 가능(secondary). 수치는 쓰지 말 것.
- **c3-3 투명 반지(기게스)** (both, verified): 실제 행동 실험(주운 지갑)이라 '비슷한 질문' 표기 필수. 계획서의 '이렇게 고르는 사람 많아요' 문구(C)는 근거 수치가 없으니 빼거나 근거 없는 문장으로 바꿀 것.
- **c3-4 할머니와 둑 / 사르트르의 제자** (both, none): 해당 연구 없음. → 대안: 비워 두기.
- **c3-5 짐과 페드로(윌리엄스)** (adult, none): 일반인 응답 비율을 찾지 못함. → 대안: 가장 가까운 것: 레버(awad2020.switch) — 구조가 달라(강요·직접 살해) 권장하지 않음.
- **c3-5 복도의 일(용기)** (kid, none): 방관자 개입 연구는 많으나 이 장면에 맞는 비율 미조사. → 대안: 비워 두기.
- **w3-2 경험 기계(노직)** (adult, verified): 문항 문구에 따라 16%~42%로 크게 달라짐 → 두 수치를 함께 보여 주고 '묻는 방식에 따라 달라진다' 한 줄.
- **w2-2 무지의 베일** (adult, verified): 개인 응답이 아니라 '집단(모둠)' 선택. 게임 보기 A(가장 어려운 사람도 견딜 만한 규칙)는 실험의 '바닥 제약'과 롤스 차등 원칙 사이에 걸쳐 있어 화면 문구 주의: '최저선을 보장하는 규칙'으로 설명.
- **c5-2 새 마을 규칙(무지의 베일)** (kid, verified): 어른 대학생 집단 실험이므로 어린이 화면에는 '어른 모둠 실험'이라고 밝힐 것.
- **c4-5 친구의 그림(하얀 거짓말)** (both, verified): 선물 상황의 실제 행동 관찰 → '비슷한 상황' 표기. 그림 상황 그대로인 연구: Warneken & Orlins (2015) Children tell white lies to make others feel better. British Journal of Developmental Psychology 33(3): 259–270 — 7세 이상이 상대가 슬퍼할 때 더 많이 하얀 거짓말을 함(초록 확인, 비율 미확인). 원문 확인되면 이쪽이 더 적합.
- **c5-5 자율주행 버스** (both, verified): 10명 대 1명 질문(76%). 구할 수가 1명이면 약 23%로 떨어짐 → 3명 대 1명은 그 사이일 것이라고 추정하지 말 것. 모럴 머신(Awad 외 2018 Nature 563: 59–64, 233개 나라·지역 약 4천만 건 결정)은 '더 많은 생명' 선호를 효과크기로만 보고해 'N명' 문구 불가 — 계획서의 '수치는 O9에서 확인한 뒤 표기'에는 Bonnefon 2016을 쓰기를 권장.
- **c5-1 동물 실험** (adult, verified): 일반적 태도 질문이라 '비슷한 질문' 표기.
- **c5-1 곰이 다니는 길** (kid, none): 해당 연구 없음. → 대안: 비워 두기. 갤럽 동물 실험 수치는 질문이 너무 달라 쓰지 말 것.
- **w5-1 무릎을 다친 아이(내재적 정의)** (kid, verified): 피아제 원문 영역본 p.314의 정성적 비율('4분의 3 이상'). 'N명'은 '75명 넘게'로만.
- **w2-1 구슬 놀이 규칙(피아제)** (both, none): 피아제 1932 규칙 의식 단계의 나이별 비율 원문 미확인. → 대안: 비워 두기.
- **w2-2 규칙은 누가 만들었을까** (kid, none): 원문 비율 미확인. → 대안: 비워 두기.
- **w3-1 망가진 빵(속죄적 벌 vs 상호적 벌)** (both, none): 피아제 원문 비율 미확인. → 대안: 비워 두기.
- **w3-2 잉크 얼룩(피아제)** (kid, secondary): 컵 이야기와 같은 구조 → w1-1과 같은 '비슷한 질문' 연구. 같은 수치를 두 번 보여 주지 않도록 한 곳에만.
- **w4-1 다 같이 벌?(집단 책임)** (both, none): 원문 비율 미확인. → 대안: 비워 두기.
- **w4-2 형만 심부름** (kid, none): 원문 비율 미확인. → 대안: 비워 두기.
- **w4-2 연못과 먼 나라(싱어)** (adult, none): 거리 효과 연구(Nagel & Waldmann 2013 Cognition 'Deconfounding distance effects in judgments of moral obligation')는 평정 척도 평균이라 비율이 아님(원문 미확인). → 대안: 비워 두기.
- **w5-2 동생 몫(분배) / 똑같이 조심한 두 운전자(도덕적 운)** (both, none): 원문 비율 미확인. → 대안: 비워 두기.
- **c4-3 간식/보너스 나누기** (both, none): 제3자 분배(공적 vs 필요) 응답 비율을 확인하지 못함. → 대안: Fehr 외 2008(fehr2008.share, 3–8세 나눔)은 내 몫이 걸린 게임이라 질문이 다름 — 참고용으로만 기록, 화면 사용 비권장.
- **c2-* 2장 양쪽 선로(짝꿍/곰/선수 등 아마겟돈형)** (both, none): 순수 선택형 문항에 맞는 공개 조사 없음. → 대안: 비워 두기.
- **c3-6, c3-7, c4-1, c4-2, c4-4, c4-6, c4-7, c5-3, c5-4, c5-6, c5-7 그 밖의 3~5장 문항** (both, none): 오멜라스·맹자 우물·로스 약속·시민 불복종·고슴도치 등 공개 응답 비율 없음. → 대안: 비워 두기.
- **lifeboat 구명보트(더들리와 스티븐스) — 계획서에서 제외됨** (adult, none): 제외 문항. 조사 안 함.

## 4. 못 찾은 목록(none)

- c1-4 약 한 병 (kid)
- c1-4 외과의사(장기 이식) (adult)
- c1-5 공을 찬 사람 (kid)
- c1-5 판사와 성난 군중 (adult)
- c1-6 뻑뻑한 레버 (kid)
- c1-7 안개 속 숫자 (both)
- w1-2 소만큼 큰 개(거짓말) (kid)
- c3-1 문 앞의 손님(칸트) (both)
- c3-2 하인츠의 약 (both)
- c3-4 할머니와 둑 / 사르트르의 제자 (both)
- c3-5 짐과 페드로(윌리엄스) (adult)
- c3-5 복도의 일(용기) (kid)
- c5-1 곰이 다니는 길 (kid)
- w2-1 구슬 놀이 규칙(피아제) (both)
- w2-2 규칙은 누가 만들었을까 (kid)
- w3-1 망가진 빵(속죄적 벌 vs 상호적 벌) (both)
- w4-1 다 같이 벌?(집단 책임) (both)
- w4-2 형만 심부름 (kid)
- w4-2 연못과 먼 나라(싱어) (adult)
- w5-2 동생 몫(분배) / 똑같이 조심한 두 운전자(도덕적 운) (both)
- c4-3 간식/보너스 나누기 (both)
- c2-* 2장 양쪽 선로(짝꿍/곰/선수 등 아마겟돈형) (both)
- c3-6, c3-7, c4-1, c4-2, c4-4, c4-6, c4-7, c5-3, c5-4, c5-6, c5-7 그 밖의 3~5장 문항 (both)
- lifeboat 구명보트(더들리와 스티븐스) — 계획서에서 제외됨 (adult)

## 5. chapter1.json 반영 제안(아직 반영 안 함)

- c1-1 kid/adult `stats`에 `pellizzoni2010.switch`(어린이, secondary) 추가 검토. 어른 '더 보기'에 `gold2014.uk_cn`·`yougov2020.engineer`.
- c1-2 kid에 `pellizzoni2010.footbridge`(secondary) 추가 검토.
- c1-3 adult '더 보기'에 `hauser2007.ned`.
- c1-6 adult에 `huebner2011.threeway`(secondary — 원문 확인 뒤 verified로 올리기).
- c1-4·c1-5·c1-6(kid)·c1-7·w1-2(kid): 수치 없음 → `stats: []` 유지하고, 결과 화면에 '이 질문은 아직 큰 조사가 없어요' 같은 문구를 두는 것을 권장.
- w1-1: `nobes2016.outcome`(비슷한 질문) — 컵 이야기 자체 수치가 아님을 화면에 밝힐 것.
- facts.json `stats`로 옮길 때는 같은 키 이름을 쓰고 `status`는 verified만 화면 기본 노출.

## 6. 원문 확인이 남은 것(우선순위)

1. Pellizzoni 외 2010 원문(87% / 27%, 실험별 인원) — 어린이 모드 핵심.
2. Huebner & Hauser 2011 원문(48 / 34 / 18, 표본 수).
3. Peterson 외 1983(피아제 거짓말 이야기 재현) — w1-2.
4. 피아제 1932 원문의 컵·거짓말·벌·분배 표(영역본 1–3장).
5. Colby 외 1983 콜버그 단계 나이별 분포.
6. Awad 2020 그림 2의 한국(KR) 값 — 본문에 수치 없음(OSF 자료 확인 필요).
7. 서지 세부 중 이번에 페이지에서 직접 보지 않은 것(권·쪽): Peterson 외 1983(Child Development 54: 1529–1535), Lanteri 외 2008(J. Business Ethics 83: 789–804), Weijers 2014(Philosophical Psychology 27(4): 513–535), Colby 외 1983(SRCD Monographs 48), Bonnefon 2016의 권·쪽(352(6293): 1573–1576 — 저자 원고에는 DOI만). 화면 출처 표기 전에 한 번 더 확인.
