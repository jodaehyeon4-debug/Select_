# 선택: 마음이 머무는 갈래 — 엔진 메모 (O3·O4·O5·O6·O7·O8)

## 0. 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 배포용 한 파일(빌드 결과). 외부 요청 없음 |
| `build.js` | `node build.js` → `index.html`. `--dummy` 를 붙이면 데이터 무시 |
| `src/core.js` | DOM 없는 엔진: 데이터 어댑터, 채점, 분기, 장 코드, 글 조각 선택기, 콜백. node 와 브라우저 공용 |
| `src/ui.js` | 화면·상태 기계, 광차 SVG, 저장, db, 읽어 주기, 선생님 화면 |
| `src/style.css`, `src/shell.html` | 디자인(7.4 팔레트), 인쇄(@media print) |
| `src/plan_skeleton.js` | 계획서 4.7 축 점수 뼈대(45문항×2모드, 글은 [더미]). 시뮬레이션과 `#demo5` 용 |
| `src/dummy_data.js` | 데이터가 하나도 없을 때만 쓰는 [더미] 1장(3+2문항) |
| `sim/sim.js` | 채점 시뮬레이션 → `sim/results.md` |
| `sim/code_tests.js` | 장 코드 시험 30개 → `sim/code_results.md` |
| `sim/tune_try.js` | 프로필 조정 실험(제안용) → `sim/tune_results.md` |
| `sim/play.py`, `sim/teacher_shot.py` | playwright 시험 플레이·스크린숏 → `shots/` |

## 1. 데이터 주입

`node build.js` 가 아래를 모아 `<script type="application/json" id="game-data">` 에 넣는다.

| 위치 | 알아보는 방법 | 들어가는 곳 |
|---|---|---|
| `02_build/data/chapter{n}.json` | `schema: "mdg-chapter/…"` 또는 `ch`+`items.kid[]` | `chapterFiles[]`(같은 장은 나중 것으로 교체) |
| `02_build/data/facts.json` | `schema: "mdg-facts/…"` | 이름(`people[*].name.ko`), 공개 통계(`stats`) |
| `02_build/data/callbacks.json` | 파일 이름 | 콜백 규칙(없으면 엔진 기본 CB1~9, schema 8절 형식) |
| `02_build/text/*.json`, `data/*template*.json` | `{키: 글}` 사전 → texts / `[모듈]`·`{modules:[]}` → modules | 글 |

- 합치는 순서: `*template*` → 일반 → 이름에 `final`(또는 다듬, polish)이 든 파일. 뒤의 것이 이긴다.
- 화면에서 장 목록은 들어온 장 파일만큼이다. 1장만 있으면 1장 끝 간이역에 `결과 미리 보기`(1장만으로 낸 결과 틀)가 나온다.
- `index.html#demo5`: 주입 데이터 위에 계획서 뼈대(2~5장 [더미])를 얹어 다시 고르기·엔딩·종합 결과까지 돈다.
- `#teacher`: 선생님 화면 바로 열기(평소에는 타이틀 등불을 3초 안에 5번 누름). `#rm=1`: 움직임 줄이기 강제.
- 필드 이름이 schema.md 와 다르면 `core.js normalizeData()` 한 곳에서 흡수한다(`go`→side, `who/tag/src`, `piagetWeight`, `piagetNote`, `reasonSet`, `situation` 2중 배열, `tracks`, `auto`/`pause` 등 처리됨).

## 2. texts 키 사용 규칙

찾는 순서(`core.pickText`): ① 엔진이 만든 키 후보를 앞에서부터 — 각 키마다 `키.{mode}` → `키.both` → `키` (texts 사전과 모듈 id 모두) ② modules 중 slot 일치·mode 일치·cond 참(prio 큰 것 먼저) ③ 기본값. 빈 문자열은 없는 것으로 본다.
글이 아직 없으면 화면에 `[글 준비 중: 키.mode]` 가 보인다(데이터가 더미일 때만 `[더미] …`).

| 화면 | 엔진이 찾는 키(뒤에 `.kid/.adult/.both`) | ctx(조건식에 쓰이는 값) |
|---|---|---|
| 도입 | `intro` | |
| 장 열기 | `open.ch{n}.base` → (2장) `open.ch2.route.{star\|moon}` → (2~5장) `open.ch{n}.bridge.{앞 장 패턴}` → 콜백 | ch, prevPattern, route |
| 결과 장면 | `scene.{id}.{A..D\|H}` | item, choice, ch |
| 대합실 해설 | 장 파일 `piagetNote` | |
| 간이역 | `chui.{n}.stationLongest`(장 파일 `ui.stationLongest`; 응답 시간이 없으면 `stationNoTime`) → `station.ch{n}.{패턴}` → 콜백 | ch, pattern |
| 동승자 | `ride.{id}.{choice}`, 망설임은 `ride.hes` | |
| 엔딩 | `ending.base` → ride ×3 → `ending.dalbi.{dalbi\|five\|hes}`(CB6) → `regrab.{ch1..ch5\|keep}`(CB7) → `ending.branch.{star\|moon\|lamp\|pause}` | branch |
| 다시 고르기 | `regrab.screen` | |
| 종합 결과 | `result.{p1}.line`, `person.{p1}`, `result.second.{p2}`, `result.link.{same\|near\|far}`, `result.{p1\|drawing}.{good\|careful\|tired\|notalone}`, `result.hes.{none\|some\|many}`, `result.piaget.{het\|trans\|auto\|few}`, `result.piagetHes.{piaget}.{hesBand}`, (어른) `result.piaget.adultNote`, `result.kohlberg.{pre\|conv\|post\|varied}`, `result.gilligan`, `result.last.{branch}`, `result.close.{p1}` | p1, p2, rel, piaget, hesBand, branch |
| 콜백 | 규칙의 `text`(예 `cb.CB1.{variant}`) | |
| 선생님 | `teacher.ch{n}.q1~3`, `teacher.guide.*`(키 순서대로 이어 붙임) | |
| UI 문구 | `ui.{키}` 로 엔진 기본 문구를 덮어씀(ui.js `UI` 표의 키) | |

변수: `{nick} {p1} {p2} {itemTitle} {myChoice} {tokSaved} {tokOther} {hesCount} {longestItem} {regrabItem}`. 조사 `{p1|이}` `{p1:이}` 둘 다 됨(이/가, 은/는, 을/를, 과/와, 으로/로(ㄹ받침→로), 아/야, 이에요/예요, 이랑/랑, 이나/나, 이라/라). 값이 빈 변수가 든 문장은 통째로 빠진다. `{tokSaved}` 는 토큰 id → 그 모드 이름으로 바뀐다(H 는 문항 `hes` 필드).

## 3. 조각 선택기·콜백 쓰는 법

```js
const ctx = MDG_CORE.makeCtx(D, rec, { ch: 2, pattern: 'star' });
MDG_CORE.pickText(D, 'station.comfort', ctx, ['station.ch2.star'], '기본 글');
MDG_CORE.compose(D, [{ slot, keys, fallback, when }], ctx, vars); // 여러 슬롯 → 문단 배열
MDG_CORE.callbackFor(D, rec, { slot: 'station.cb', ch: 1 }, { ch: 1 }, true); // {id, variant, key}
MDG_CORE.screenLint(['문단1', '문단2']); // 첫 낱말 겹침·종결 3연속·'괜찮' 2회+·상징어 3회+·빈 변수
```
- 조건식은 schema 9절 객체(`all/any/not/pick/answered/differ/hesIn/regrab/ch/...`)와 문자열(`"ch=2 & pattern=star|moon"`) 둘 다 된다.
- 콜백: 한 호출에 하나, 같은 콜백 한 번, 엔딩 밖에서 한 판 6개까지. `where.slot` 자리: `open.cb`, `item.lead`(문항 상황 위 한 줄), `item.after`(철학자 화면 아래), `station.cb`, `ending.dalbi`, `ending.regrab`, `result.piaget`. `where.item` 이 없으면 문항 `cbHook` 에 그 CB 가 있어야 나온다. 사용 기록은 `rec.cbUsed` 에 저장된다.

## 4. 채점·분기(O5)

- 축 `[결,의,덕,돌,공,자]`. P=고른 선택지 합, M=플레이한 문항마다 축별 최댓값 합, p=P/M → 중심화 → 철학자 10명 중심화 프로필과 코사인. 동점: 판단 일치 문항 수(`pick` 이 내 선택과 같음) → 고정 순서. 중심화 길이 < 0.06(또는 P 전부 0) → `drawing`(아직 그리는 중). 닮음 막대 = (cos+1)/2.
- 장 패턴: 그 장 망설임 ≥3 → `pause`, 아니면 그 장 안 정규화 묶음(별 결+공 / 달 돌+덕 / 등불 의+자) 1위, 동점은 앞 장(1장은 moon).
- 분기①: 1장 시간제한 문항 중 `axes[0]>=2` 선택 수 ≥ `config.routeThreshold`(4) → star. 1장 시간제한 문항 수가 7이 아니면 비례 조정.
- 엔딩: 전체 망설임 ≥6 → `pause`, 아니면 전체 묶음 1위. 망설임 구간 none 0 / some 1~5 / many 6+.
- 피아제: auto 1, trans .5, het 0, skip 제외. 이유 고르기 1·2 het, 3·4 trans, 5·6 auto(가중치 1, `reasonWeight` 로 바꿀 수 있음). r≥.70 auto, r≤.40 het, 응답 가중치 <6 → few. 어른 콜버그: 이유 최빈 수준(pre/conv/post), 모두 다르거나 동률이면 varied.
- 값은 데이터 `config` 로 덮어쓸 수 있다(`routeThreshold`, `endingCommaHes`, `chapterCommaHes`, `piaget`, `timeBase`, `slowFactor`, `flatEps`, `cbMaxPerPlay`).

## 5. 저장·코드(O6)

- localStorage `mdg_v1` = `{slots:{별명: 기록}, settings:{noTimer}}`, 최대 40칸(오래된 것부터 지움). 모든 접근 try/catch — 막혀도 끝까지 진행(시험함), 이때 타이틀에 "장 코드를 꼭 적어 둬요" 안내. 문항마다 고르는 즉시 저장, 장을 다시 열면 그 장 선택은 비우고 시작.
- 장 코드(Crockford base32, 표시는 4+3/4+4):
  - 1~4장 35비트 = 장3 · 모드1 · 루트1 · 9문항×2 · 이유3 · CRC-9
  - 5장 40비트 = 장3 · 모드1 · 9문항×2 · 이유3 · 다시 고르기7(0=안 바꿈, 1+문항번호×3+선택) · CRC-8 (5장은 루트 비트 없음 — 2장 코드에서 가져옴)
  - 입력 교정: 대소문자, 공백·붙임표, O→0, I·L→1, U→V. 오류 종류: len/char/check/chapter/value/order/mode/route/empty, 틀린 칸만 노랗게.
- 선생님 화면: 한 줄에 한 사람(장 코드 하나, 띄어 쓴 코드, 다섯 개 이어 붙인 36자 모두 됨). 반 코드별로 기기 안에 저장. 장별 탭(문항 막대, 루트 인원, 망설임 TOP3), 종합 탭(1~5장이 한 줄에 다 있는 사람만: 철학자·엔딩·이유, 피아제는 기본 숨김). 3명 미만이면 숨김. 시간제한 끄기, 수첩 인쇄, 저장 칸 정리, 요약 복사.
- db: `window.claude.use('db')` 가 null 이면 조용히 건너뜀. 있으면 반 코드가 있을 때 장마다 `rooms/{반}/records` 에 `{room, mode, route, chapter, chapterCode, nick?(직접 넣은 별명만), ts}` 한 건. 문항 화면 '우리 반' 막대와 선생님 화면 '반 기록 불러오기'가 이 기록의 장 코드를 풀어 쓴다. 게시 후 `declare_capabilities({db:{},user:{}})` 필요.

## 6. 화면 흐름(O3)·장면(O4)·읽어 주기(O7)

타이틀 → 시작 설정(모드·속도·읽어 주기·별명·반 코드, 같은 별명 물음) → 도입 → 장 열기 → [시간제한 문항: 상황 쪽 넘기기(타이머 멈춤) → 준비됐어요 → 등불 링 타이머(노랑→주황, 마지막 5초 1.2초 3% 맥박, 숫자·빨강·경고음 없음) → 고르기(레버·전철기·또르가 그 선로로 안개 속으로) 또는 시간 초과(갈림길 앞 부드러운 정지 '끼익', 망설임) → 결과 장면(안개 카드, 좁은 폭; 어린이는 1~2문장씩 '다음'·카드 탭으로 넘김, 따옴표 안에서는 안 끊음, 읽어 주기도 같은 단위; 어른은 한 화면) → 이유 고르기(있는 문항) → 철학자 2명(+더 보기 4명)·우리 반·조사 결과·철학자 10명 생각대로라면] ×7 → 대합실 ×2(시간 없음) → 간이역(벤치 소품이 장마다 늘어남, 1장 노선도, 내 선택 목록, 기차표 장 코드, 다음 장 / 오늘은 여기까지 / 결과 미리 보기) → … → 5장 뒤 다시 고르기 → 엔딩 → 종합 결과(카드 11개, 레이더+1위 윤곽 겹쳐 보기+장별 보기, 비교 목록 장별 접힘).
- 장면 틀 `stage`: fork2/fork3/loop(고리 점선)/footbridge(인원 적은 쪽이 육교 위)/stations(작은 역 지붕)/plaza(표지판)/fog/room(대합실 그림). 사람은 토큰 `n`·`prop`(schema 3절 소품 25종 모두 그림 있음). 빨강·충돌·쓰러짐 없음. reduced-motion 이면 이동·맥박 없이 바로 결과.
- 읽어 주기: `speechSynthesis` 에 ko 음성이 있을 때만 버튼·설정이 보인다. 어린이는 기본 켬. 켜져 있으면 다 읽은 뒤 준비 버튼이 켜진다(안전장치: 글 길이에 맞춘 시간 뒤 자동으로 켜짐). 장 코드는 "케이, 칠, …" 한 글자씩.

## 7. 시험 결과(지금 데이터: 1장 chapter1.json + 2~5장 계획서 뼈대)

- 브라우저(playwright, 1024×768·375×740, 어린이·어른): 1장 끝까지·미리보기·`#demo5` 5장 끝까지·시간 초과·localStorage 막힘·코드 이어 하기·선생님 화면 모두 콘솔 오류 0.
- `sim/code_results.md`: 코드 시험 30/30, 무작위 한 글자 오타 1000/1000 검출, 5장 왕복 복원 결과 동일.
- `sim/results.md`: 40개 중 34개 통과. 엔진 시험은 모두 통과, 실패 6개는 축 균형 4(기록만)와 루트 비율 2(아래 8절).
- `sim/text_coverage.md`: 1장 범위 글 키 빠짐 0, 어린이 결과 장면 27개 → 55화면, 한 화면 최대 2문장.

## 8. 알려진 한계·넘길 일

1. (11/19 반영) 싱어 `[0.70,0.10,0.20,0.10,0.95,0.15]`, 아리스토텔레스 돌 0.30, 2장 경계 3 → `core.js` 기본값에 넣음. 원형 플레이 40/40.
2. **축 균형(기록만)**: 자 9~10%(기준 13% 미달), 결 22~26%(초과), 덕 12~13%. 2~5장 콘텐츠에서 '자' 보강 예정.
3. **2장 루트 비율(경계 3)**: 무작위 플레이에서 별길 어린이 60.6%·어른 68.2%로 6:4 기준을 조금 넘음(어른이 더 큼). 실제 학생 선택은 무작위가 아니라서 1차 수업 뒤 반 통계로 다시 보기.
4. 2~5장 문항 순서는 장 파일의 `items[mode]` 배열 순서를 그대로 쓴다. 장 코드는 문항 순서에 묶이므로 **배포 뒤 문항 순서·선택지 키를 바꾸면 이미 적은 코드가 틀어진다.**
5. 종합 결과 카드·엔딩·다시 고르기는 틀만 검증(뼈대 [더미] 글). 결과 화면 글(W8~W13)이 들어오면 화면 확인 다시 필요.
6. 공개 통계는 `facts.json stats` 의 `label·value·srcShort` 만 보여 준다(`caveat` 는 작성 메모로 보고 숨김).
7. db 경로는 API 문서대로 짰지만 실제 아티팩트(로그인 상태)에서 시험 못 함. db 없을 때 경로만 시험함.
8. 읽어 주기는 헤드리스 환경에 한국어 음성이 없어 '버튼 숨김' 경로만 확인함. 실기기(크롬북·태블릿) 확인 필요.
9. 선생님 화면 진입은 숨은 입구(등불 5번)라 안내문(W16)에 적어야 함.

## 8. v3 옆모습판(index_px.html, 11/21)

- 파일: `src/px/screen.js`(배율: 가로 480×270 기준 정수 배율·W 480~640·H 270~360 / 세로 W 300~440, 장면 띠 SH 위 + 대화·선택창 아래), `strings.js`(화면 문구 전부, 데이터 `ui.*`가 있으면 그것이 이김), `kit.js`(대화창 가로 2줄·세로 4줄, 선택지 `tracks` 배치 = 선로 높이에 맞춘 위·아래 칸), `side.js`(패럴랙스 3겹·땅·곡선 선로·손수레 회전 칸·바퀴·사람·장면 8종·카메라), `flow.js`(1장 9문항 → 간이역 → 1장 끝).
- 데이터 L/C/R → 화면 위/가운데/아래(fork2·fog·loop 에서 '그대로' = 위). loop 는 아래 갈래가 고리(다섯 앞에서 위 선로로 합류).
- 결과 연출: 고른 선택의 tokSaved 가 그 갈래 무리면 '실어 나름'(차가 가서 섬·무리가 반김), 아니면 안개가 먼저 덮고 걷히면 그 무리는 안개 덩어리 속. plaza 는 차가 서 있고 안개만 내려앉음. footbridge·fork3 는 또르를 뒤에 세워 두고 빈 광차가 달려옴.
- 움직임: 고정 60Hz, 위치·카메라는 실수, 그릴 때 `round(x - cam)`. 차 = 목표 속도·가속·감속(정지점까지 일정 감속), 펌프 4칸은 달린 거리에 비례, 바퀴살 회전, 40px마다 이음매 덜컹(1px)·소리·불티, 경로 기울기 ×0.75(최대 16°).
- 그림: `tools/side_assets.py`(raw/side → px/side). 손수레는 위 두 칸 + 코드 변형 1칸(아래 차체는 모든 칸 같은 판, 바퀴는 코드). 사람은 unfake → run_block(키 34~38).
- 시험: `tools/play_v3.py <kid|adult> <WxH> <key|touch> [--frames]` → `shots_v3/`, `frames_*`(0.1초 간격 프레임 + car.json).

### v3.1(11/21 사용자 피드백 반영)
- 선로: '그대로' = 가운데 수평 본선, 무리는 모두 선로 위에 섬. 레버 = 아래 갈래(세 갈래는 위·아래), 갈래는 합쳐지지 않고 화면 밖까지(합류는 loop만). 데이터 L/C/R → 두 갈래 L=본선·R=아래 / 세 갈래 L=위·C=본선·R=아래 / 육교 L=육교 위·R=본선.
- 확대: 가로 논리 336×189 기준(1024·1366 모두 341×192), 세로 폭 250 기준. 글자 칸 t = round(s×0.85)(가로 36px 글자), 하늘·언덕 위쪽을 잘라 냄.
- 축척: 인물 = 어른 36·어린이 29·노인 34칸(불투명 높이 기준, `side_assets.py fit` → s_*), 손수레도 기관사 36칸이 되게 줄임(handcar4_s). 시험 `MDG_TEST.scaleCheck()`가 장면마다 ±1칸 검사.
- 철학자 썸네일: `tools/face_crop.py`(머리 윗끝·직접 읽은 눈 높이 → 정사각형 자르기, 13명 전수 검사) → window.FACE_CROP. 칸 최소 66+4u.

### v3.2(11/21 저녁 — 03_review_v3 수정·카드·논쟁판)
- 화면: 가로 440×248 기준 정수 배율(1024→512×288, 1366→455×256, 1920→480×270), 본선 = 0.40H+50(장면마다 byAdj로 세로 부드럽게). 대화창은 가로에서 하늘 자리(위), 지명판은 왼쪽 아래, 등불 시계는 오른쪽 위 귀퉁이.
- 고르기: `kit.js` 'cards' 배치(sky: 0.04H~0.36H 나란히 / center: 대합실 가운데 / 세로: 장면 아래 쌓기). 처음 커서 없음, 터치 첫 탭 미리 보기·둘째 탭 정하기, 마우스 올림 = 미리 보기. 미리 보기: 칼날 3단계·레버 3칸, 레일 빛 흐름, 예고 점선, 무리 테두리 + 숫자 판, 카드→무리 점선. '다시 읽기' 삭제.
- '그대로' = 본선(데이터 B, 세 갈래는 C). 정지는 곡선 끝 + 바퀴 반(평평), 기울기·높이는 두 바퀴 접점으로. 안개는 그 갈래에 사람이 있을 때만, 멈출 자리 60칸 앞부터.
- 그림: `tools/side_assets2.py`(raw → 목표 칸 한 번, 눈 2점 보존, 광차 4칸 같은 머리, 빈 광차 조각 정리, v4 배경·육교·대합실·소품, 논쟁 초상 `raw/argue` → `px/phil_argue`).
- 글자: `tools/glyph_atlas.py`(갈무리11 BDF → glyphs.png/json, 빌드 때). 실행 중 글꼴 래스터 없음.
- 조사/논쟁판: `data/stats_research.json` → window.STATS_RESEARCH. none = 큰 논쟁판, verified/secondary = 막대(비슷한 질문·2차 인용 표기) + 작은 논쟁판.
- 이름: 화면 문구는 한지수(이름표)·광차. 데이터 글의 '달비/또르'는 새 대본에서 바뀜. 좌우 표기는 strings.js dirfix로 화면에서만 바꿈.

### v3.3(11/21 밤 — 사용자 요구 '사람·선로 크게' 복구)
- 화면: 가로 336×189 기준 정수 배율(1024·1366 → 341×192, 1920 → 384×216, 약 1.4배 확대). 세로는 그대로(폭 250 기준, 768·375@2 모두 s=3 = 가로 1024와 같은 실제 크기).
- 구도: `side.js fitLandscape(st, PL)` — 장면마다 차(정지 자리)·레버·무리·소품·갈래 곡선 끝을 모아 가운데(st.frame). 폭이 모자라면(세로) 무리는 반드시 다 보이게. 가로는 사람·선로를 0.40H~0.92H에(byAdj 자동), 소품 지붕은 0.35H 아래, 넘치는 육교는 위 0.27H까지 올려 아래 HUD와 안 겹침.
- 장면별: 역(가로) GX=X0+66·GB=X0+140, 세 갈래(가로) 간격 28, 육교 빈 광차는 왼쪽 계단 앞(세로는 다섯을 오른쪽 계단 앞), 광장(가로)은 바닥·담이 화면 밖까지.
- 대합실: 그림 아래 끝 = 화면 아래(선로까지), 양옆은 가장자리 거울 이어 붙이기(1배). 카드(center)는 사람 머리 위까지(`P.roomCardBot`), 글이 넘치면 아래로 늘림.
- 시험: `MDG_TEST.fitCheck()` = 고르는 틀의 각 요소 화면 상자·안에 드는지.

## 9. v4 액자 구조(11/21 — 새 대본 ch1_*_v2.md 연결)

- 대본: `script/neon/ch1_kid_v2.md`·`ch1_adult_v2.md` → `python3 tools/parse_script.py` → `text/ch1_v4.json`(`build_px.js` 가 먼저 돌려 `window.SCRIPT_V4` 로 넣음). 글은 대본에서만 고치고 다시 돌린다. 맞춤법 고침은 `FIXES` 표 → `text/ch1_v4_editlog.md`.
  - 항목: 쪽 `{speaker?, lines:[..], who:[줄마다 화자]}` · `{stage}` · `{transition:"game"|"real"}` · `{ask}`. card = `[{title, lines}]`. `{별명}`·화자 '주인공'은 실행 때 별명으로.
  - 옛 글(`ch1_final.json` 등)의 intro/open/scene/ride/station/cb/teacher 키와 옛 이름은 `build_px.js` 가 픽셀판 데이터에서 뺀다(옛 `index.html` 은 그대로).
- 흐름(`flow.js`): 설정 → `screenRealSeq('ch1.pre')` → `enterGame`(줌인) → open.ch1 → 문항마다 sit → 카드(카드 제목 = 데이터 선택지 이름으로도 덮어씀: 도감·장 기록 같은 이름) → scene → ride(망설임 제외) … c1-3 뒤 beat.ch1.mid → 대합실 w1-1·w1-2 → 간이역: cb(CB1 조건) → `rewindFirst`(회색조 + c1-1 무대 다시 굴림 약 3~4초 → rewind.ch1[어른 공통] → rewind.ch1.{A|B|H}) → station.ch1.{패턴} → `leaveGame`(물러남) → `screenRealSeq('ch1.post')` → 장 기록(코드) → 1장 끝.
- 현실 장면 묶음(일반 구조, 새 현실 대본으로 갈아 끼우는 자리): `SCRIPT_V4.real[mode][묶음]` = `[{id, bg, props:[], actors?:['me','jaemin'], cond?, pages:[쪽...]}]`. 묶음 이름은 `ch1.pre`·`ch1.post`(→ 2장부터 `ch2.pre`…), 장면마다 배경 키. `cond` 는 `{item:"w1-1", pick:"A"}`(pick 배열 가능)·`{all|any:[..]}`·`{not:{..}}` — 앞 문항 선택값으로 다른 현실 장면을 고름. 지금 데이터는 real.ch1.in/out 을 [화면] 줄마다 나눈 임시 묶음.
- 배경 자리그림(`real.js R.BG`): `bg_real_classroom`·`bg_real_room`(어른 `bg_real_office`·`bg_real_flat`) + `bg_real_school`·`bg_real_street`·`bg_real_shop`·`bg_real_room_night`·`bg_real_room_morning`·`bg_real_kitchen`. 인물 자리그림: 어린이 v_pack(주인공)·v_ball(송재민), 어른 w1·w2.
- 화면 구별: 현실 = 테두리 없음, 따뜻한 색 / 게임 = 필드 2칸 짙은 남색 기기 테두리 + 위쪽 구석 시계 표시등(가로 W-34, 세로 W-64; 되감기 중 주황 깜빡). 전환 0.7초(현실→게임: 책상 위 기기 사각형이 화면 크기로 커짐 + 'confirm' 전자음, 게임→현실: 반대). 회색조는 `P.gray`(0~1, 필드에만). 모두 필드 캔버스 1배라 정수 배율 그대로. '현실 인물 → 게임 인물 그림 바꾸기' 연출은 `G.onEnterGame`(줌인 끝에 부름) 자리에 넣는다.
- 대화창: 대본 쪽은 `R.pages` 가 줄을 감싸 2줄(세로 4줄)이 넘으면 쪽을 나눔(글은 그대로). 줄마다 화자가 바뀌면 '이름: ' 을 등불색으로, 화자 쪽 안 해설 줄은 옅은 색.
- 카드: 결과 줄은 대본 두 줄을 다 보여 줌(자르지 않음). 하늘 자리를 넘으면 갈래 표지 줄(▲ 위 갈래)을 뺌. 시험 `MDG_TEST.cardCheck()`·`overflow()`.
- 논쟁 초상: `sh tools/argue_assets.sh`(raw/argue/*.jpg → pixfix --key auto 한 번 → px/phil_argue/<id>.png 80×90). 없는 철학자는 기존 초상.
- 시험: `python3 tools/play_v4.py <kid|adult> <WxH> <key|touch> [--dpr2] [--c11 A|B|H] [--c12 A|B]` → `shots_v4/`.

### 그림 넣는 법(현실 배경)
1. Argon 그림을 `images/px/real/<배경 키>.png`(예 `bg_real_classroom.png`, 필드 1배 크기 — 가로 336~400 × 세로 189~225, 아래 끝 = 화면 아래)로 저장한다(원본은 pixfix 로 한 번만 줄임).
2. `node build_px.js` — 같은 이름이 아틀라스에 들어가면 `real.js` 가 코드 자리그림 대신 그 그림을 쓴다(사람 자리그림·책상도 그림에 들어 있다고 보고 그리지 않음).
3. 새 배경 키를 쓰려면 현실 장면 묶음의 `bg` 에 그 키를 적고, 그림이 아직 없으면 `R.BG` 에 자리그림 설정 한 줄을 더한다.

## 10. v5 현실 대본·컷신(11/21 밤)

- 현실 대본: `script/neon/ch1_real_kid.md`·`ch1_real_adult.md` 가 있으면 `parse_script.py` 가 현실 묶음을 이것으로 바꿈(없으면 v2 임시 묶음). 형식 `## 키` · `> [배경] bg_…`(장면 중간에 바뀌면 새 장면) · `[컷신: cut.N]` · `> [조건] w1-1=A|B`(없으면 `real.b12.morning.X` → w1-1=X) · `[전환: …]`. 묶음: `real.pro.*` → `ch1.pre`, `real.bNM.*` → `chN.post`, `real.end.*` → `end`. 게임 쪽 키 `ch1.open.v5`(있으면 open.ch1 대신)·`ch1.station.exit`·`cut.N`(컷 대사 덮기)도 같이 읽음.
- 속마음 `주인공: "(속) …"`: '(속)' 글자는 숨기고 옅은 분홍(해설은 옅은 하늘색). 화자 '주인공…' 은 별명으로(`주인공(메시지)` → `별명(메시지)`).
- 어른판 배경: 같은 키 + `_adult` 를 먼저 찾음(그림 `bg_real_classroom_adult.png` 또는 자리그림 설정). 지금 자리그림: classroom_adult = 회의실, kitchen_adult = 탕비실·주방, street_adult = 밤 퇴근길, room_night_adult = 자취방.
- 대합실 카드 제목: `text/ch1_card_titles.json`(사용자 요청 '누가·무엇을 하려다·무슨 일' 제목, 없는 물음 ask)이 대본 카드 제목을 덮음 → 고친 기록은 `ch1_v4_editlog.md`. 가운데 카드는 제목이 3줄을 넘으면 한 단 작은 굵은 글자로 2~3줄, 사람 머리에 닿으면 여백·간격을 줄임. 2~5장도 같은 파일 형식으로 더하면 됨.
- 컷신: `text/cuts_v5.json`(window.CUTS) + `src/px/cut.js`(자체 타임라인, GSAP 안 씀 — 오프라인 한 파일 유지). 샷 = {dur, cam{zoom,cx,cy}, layers[], fade, grade, shake, audio{sfx,music,mute,lowpass}, lines[]}, 값은 숫자 또는 키프레임 [[초,값]…]·`global:true` 면 컷 전체 시간. 겹 종류는 cut.js 머리말. cut.1·cut.5 는 자리그림으로 동작, cut.2·3·4·6 은 빈 틀(배경·길이만). 컷 그림은 `images/px/cut/<이름>.png` → JSON 의 sprite.name/fallback. 건너뛰기 = 탭·키 두 번(1.5초 안). 미리 보기 `index_px.html#cut=cut.5`(`&adult`), 프레임 찍기 `python3 tools/cut_frames.py cut.5 kid 1024x576 1.0` → `shots_v4/cuts/`.
- cut.1 의 샷 4(테두리 인셋·마음역)는 엔진 전환(R.zoom 'in')이 맡음(`handoff: game`). 로우패스는 음악 음량 30%로 대신(audio.js 에 필터 없음).

## 11. v5(11/21 밤 — 사용자 요청: 초상 도트화·나무·노진수 상주·얼굴창·현실 확대·2장)

- **초상**: `tools/portrait_px.py` — 원본(raw/phil·raw/argue, 1024px)에서 마젠타를 지우고 **한 번에 48×54** 로 `run_block`(line_weight 1.2) → 20색 → 외톨이 정리 → 팔레트 가장 어두운 색 1칸 외곽선(새 색 없음, 19색). 옛 80×90 판은 `px/phil_face_v4/`·`px/phil_argue_v4/`, 전후 비교 `shots_v5/portrait_compare_x4_{a,b}.png`. `make_phil.py`·`argue_assets.sh` 는 이 도구를 부르기만 함(원본이 더 새로우면).
  - 그리기(`flow.js`): `drawFaceSq`(배율 k ≥ u = 얼굴창 밀도, 칸이 작으면 눈 둘레만 잘라 냄) — 도감 썸네일·논쟁판·작은 논쟁판 모두. `drawUpper`(내 편 기관사·안내 노진수 = 배율 ≥ u, 안 들면 윗몸만). 도감 액자 `portrait()` 는 48×54 × fk(≥u). `tools/face_crop.py` 눈 높이·자르기 기준도 48×54(C=38, 넓은 모자는 칸을 2씩 키움) → `shots_v5/face_thumbs.png`.
  - 긴 이름 이름표(아리스토텔레스)는 액자 폭에 들 때까지 글자 단을 낮춤.
- **배경 나무**: 들판 그림의 나무 밑동·그림자 아래 끝(`MFOOT` 207줄)을 땅 윗줄에 닿게 하고 하늘·언덕도 같이 올림(`side.js drawBack`). 땅 띠가 나무를 수평으로 자르지 않음.
- **노진수 상주**(`npc_no`, 손 도트 16×36, 13색, `tools/npc_handpixel.py`, 숨쉬기 2칸 `npc_no_idle2`): 1장은 5호 광차 앞 발판에 함께 탐(`P.drawNoOnCar`, 기울기·덜컹을 따라 발 자리만), 빈 광차 장면(육교·세 갈래·2장)은 `st.noPos`(육교 = 나 곁 / 그 밖 = 레버 옆 선로 너머 / 2장 = 신호소 곁), 망설임 정지·간이역은 `SV.dalbi`(땅), 대합실은 벤치에 앉음(`P.drawNoSitting`). 시험 `MDG_TEST.noSeen`(이 틀에 보였는지) — play_v5 가 게임 장면 대화 쪽마다 검사.
  - 권소은 `npc_soeun`(14×29), 현실 한서윤 `npc_seoyun`(14×29) 도 같은 도구. 키 검사 `MDG_TEST.npcScale()`.
- **얼굴창**(`kit.js`): 대본 화자 → 인물 키(`P.spkKey`: no·me·jaemin·seoyun·mom·owner·soeun) → `face_<키>`(어른판 `_adult` 먼저, 게임 안 '주인공' = `face_driver`). 40×40, 한 칸 = u. 가로 = 대화창 안 왼쪽(그만큼 줄이 좁아져 `R.pages` 가 쪽을 더 나눔, 글은 그대로), 세로 = 대화창 위 오른쪽 작은 창. 글자가 나오는 동안 얼굴·필드 인물이 1칸 튐(`P.speaking`), 이름표 색도 사람마다(`P.SPKCOL`). 얼굴 그림 = `images/px/face/face_*.png`(`tools/npc_assets.py` 가 손 도트·기존 스프라이트 머리를 Scale2x 로 만든 자리 얼굴 — 손 도트 얼굴이 오면 같은 이름으로 덮기).
- **현실 장면 확대**: 자리그림 배경·사람을 반 크기 캔버스에 그린 뒤 정수 2배(`R.ZOOM`) → 어린이 29칸 = 화면 높이 약 30%, 어른 36칸 = 약 37%. 그림 배경(`images/px/real/*.png`)이 들어오면 1배. 장면에 나오는 사람 = 주인공 + 그 장면 화자(`flow.js actorsOf`, 최대 3명).
- **2장**: `tools/make_ch2.py` → `data/chapter2.json`(mdg-chapter/1, 축 점수 = 계획서 4.7 뼈대, 철학자 = 브리프 7절 표의 저작/생각, 표에 고른 쪽이 없으면 `split`). `config.routeThreshold 4`(build.js 가 장 파일 config 를 합침) → 1장 결 2점 4회 이상 = 호수(star, c2-4s~7s), 아니면 마을(moon, c2-4m~7m). 대합실 카드 차례 A ▲ · C ● · B ▼.
  - 대본 `script/neon/ch2_{kid,adult}.md` → `parse_script.py` 가 `ch1_v4.json` 에 게임 키를 더하고 `real.b23.*` 는 묶음 `ch2.post`(+ `[컷신: cut.3]`). 글 안 `` ` `` 표기는 화면에서 뺌.
  - 무대 `stage: 'gate'`(`side.js`): 위·아래 두 갈래, `tracks.up/down`, 선택지 `guard`(up|down|coin). 카드 = 그 선로 차단기를 내려 지킴 → 광차는 반대쪽. 미리 보기 = 그 차단기 깜빡·그 버튼 깜빡·지키는 무리 테두리·광차가 갈 레일 빛. 확정 = 버튼 딸깍 → 차단기 끝까지(0.5초) '땡' → 반대쪽. 동전 = '팅' 후 무작위 한쪽(점수는 C). 망설임 = 차단기 둘 다 반쯤 + 노란 표시등. 신호소 벽 램프 7칸(`SV.gateLamps`). 버튼판 직접 탭(`P.boardRects` → hit `btn_up/down/mid`).
  - 구도: 빈 광차(대기) | 신호소·노진수(선로 너머) | 버튼판·나·소은(선로 앞) | 갈림점 → 차단기 → 두 무리. 무대는 기존 들판 그림을 `P.sideTheme='evening'` 으로 곱해 초저녁으로(그림이 오면 교체). 물건 무리(나무 기차·종이 마을·원고·식량 창고·반달가슴곰)는 손 도트 `OBJ`.
  - 장 시간 = 별이 하나씩 뜸(`P.starClock`, 7개). 세 장 카드가 하늘 자리를 넘으면 카드가 화면 폭을 다 쓰고 별은 지명판 옆 한 줄(`P.starRow`).
  - 흐름: 1장 간이역 → 현실(ch1.post, real.b12.night) → 장 기록 '2장으로' → 줌인 → open.ch2 → c2-3·c2-1·c2-2 → beat.ch2.mid + beat.ch2.route.s|m → 4문항 → 대합실 w2-1·w2-2(노진수·소은 벤치) → 간이역(rewind.ch2.{A|B|H} — 첫 문항 c2-3 기준, station.ch2.{패턴}, ch2.station.exit) → 현실 ch2.post(b23.end·school·night) → cut.3 → 2장 기록(코드) → '2장 끝 / 3장은 준비 중'. 장 코드는 1장과 같은 35비트(루트 비트 = moon).
  - 시험 `python3 tools/play_v5.py <kid|adult> <WxH> <key|touch> [--dpr2] [--jump ch2 [--route moon]]` → `shots_v5/play/…`, 결과에 noPages·noMissing·npcScale·cardsBad(넘친 칸 px)·c2 선택.
- 해석 메모: 요청의 '시간 제한 없음'은 수업 시간(한 차시) 제약이 없다는 뜻으로 보고 문항별 시간(등불·별)은 그대로 둠.

### v5.1(11/22 새벽 — 3장 「저울리역」)
- 데이터 `tools/make_ch3.py` → `data/chapter3.json`(계획서 4.5.3 배치, 축 = 4.7 뼈대, 철학자 = 브리프 7절 3장 표). 선택지 `tilt`(up|mid|down = 위 바구니 / 수평 고리 / 아래 바구니), 선로 끝 표지판 그림 `tracks.<쪽>.sign`(talk·door·arrow·shelf·pill·box·ring·heart·house·dam·hand·walk·bell·link·coin·bridge, `side.js SIGN` 9×9 손 도트). 어른 c3-5(짐과 페드로)는 두 갈래.
- c3-2 하인츠 = `reasonSet`: 고른 뒤 `sit.c3-2.reason` → 이유 카드(대본 `card.c3-2.R1~R4`(어린이)/`r1~r6`(어른), 가운데 큰 카드, 시간 없음) → `scene.c3-2.<R>`. 엔진 이유 값은 `reasonMap`(어린이 R1→1·R2→3·R3→4·R4→5, 어른 r1~r6→1~6) → `rec.reasons`, 장 코드 이유 3비트.
- 무대 `stage:'scale'`(저울다리): 개울 + 가운데 받침·수평 고리 + 다리(가까운 끝 경첩, 저쪽 끝이 위·가운데·아래 선로에 맞물림, 경로 = 직선 경사 후 평평) + 위 바구니 틀·아래 바구니 + 표지판 + 개울 건너 칠판(위·수평·아래 바를 정 자, `SV.scaleTally`). 미리 보기 = 다리 1/3 기욺·바구니 2칸 처짐·그 표지판 테두리. 확정 = 추 '쿵' → 0.8초 기욺 '철컹' → 광차가 건너 표지판 앞으로. 망설임 = 다리가 수평 언저리에서 흔들림(`st.wobble`) + 다리 앞 정지.
- 시간 = 구름이 달을 덮음(`P.moonClock`). 팔레트 `P.sideTheme='night'`(달빛 청록 곱하기).
- 오춘자 할머니 `npc_granny`(손 도트 14×34, 노인 키) + `face_granny`. 1장처럼 갈림길 사이엔 광차에 함께 타고, 갈림길에 서면 노진수와 함께 다리 앞에 내려섬(`SV.noStand`). 대합실 벤치·간이역도 곁에.
- 대본 `ch3_{kid,adult}_v2.md`(있으면 v2, `parse_script.py _pick`), 2장도 `ch2_*_v2.md` 가 생기면 그것. `real.b34.*` → 묶음 `ch3.post` → `[컷신: cut.4]`(굵은 표기도 읽음). `[체험: …]` 표기는 화면에 안 내고 `text/ch3_experiences.json`(mode·key·n·action·result) 목록으로 — 연출 엔진 담당이 구현.
- 초상이 없는 철학자(플라톤·콜버그·윌리엄스·노직 등)는 `phil_face/generic.png`(손 도트 실루엣) — '?' 글자 대신.
- 흐름: 2장 끝 → '3장으로' → open.ch3 → c3-1~c3-3 → beat.ch3.mid → c3-4~c3-7 → 대합실 w3-1·w3-2 → 간이역(rewind.ch3.{c3-1 선택}) → ch3.station.exit → 현실 ch3.post → cut.4 → 3장 기록 → '3장 끝 / 4장은 준비 중'. 시험 `play_v5.py … --jump ch3 --until 3`.

## 12. v5.2(11/22 — 4장 「자정의 동쪽 마을」·5장 「새벽 직전 안개 능선」·엔딩)

- **데이터**: `tools/make_ch4.py` → `data/chapter4.json`, `tools/make_ch5.py` → `chapter5.json`(make_ch4.build 공용). 축 = 계획서 4.7 뼈대(plan_skeleton.js), 철학자 = 브리프 7절 + facts.json 인용 id, 선택지 키·카드 차례 = 확정 대본. 5장 차례 c5-1~c5-5, **c5-7, c5-6**(계획서 4.5.6). c5-6 tracks: 위 `who:'no'`(등불 든 노진수), 아래 `n:5, prop:'coat'`(손님 다섯).
  - c4-7 이유 카드: 어린이 `card.c4-7.why.A~C`(sit/scene `.why`), 어른 `card.c4-7.R1~R3`. reasonMap 어린이 A→4·B→5·C→2, 어른 R1→4·R2→5·R3→2(규칙 질서=인습, 공개적으로 고침=후인습, 우리 손해 피하기=전인습). `flow.js reasonStep` 이 두 형식 모두 읽음.
  - 계획서의 '5장 c5-4 어른 이유 카드'는 확정 대본에 글이 없어 넣지 않음.
- **대본**: `parse_script.py` 가 ch4/ch5_*_v2.md 도 읽음. `## [컷신: cut.5] …` 제목 = 바로 앞 현실 키 묶음 안 컷 항목(`real.b45.~cut5`). `real.b45.*` → 묶음 `ch4.post`, `real.end.*` → `end`(real.end.4.X 는 cond `{branch:X}`). 어른판 `[배경]` 문장 속 `bg_real_*` 도 배경 키로. 어른 클라이맥스 헌사(연출 줄)는 해설 한 쪽으로. 5장 `cut.6` 대본 키는 `cut.6.script` 로 이름을 바꿔 엔진 컷 대사 덮기와 안 섞이게. `[체험]` 목록 = `text/ch4_experiences.json`·`ch5_experiences.json`(impl: game:card-preview / game:rewind / game:retry / director / null).
- **무대(src/px/side45.js, 새 파일)** — side.js 에는 고리만 덧붙임: `P.STAGE_X[kind]`, `st.drawX`, `st.itemsX(items, st, pv, c)`, `st.fitBoxes`, `P.THEME_X/THEME_TOP`, `P.backSky/backFar`, `SV.compKey`(동행 그림 키, 할머니 자리 공용), NPC `siwoo`, npcScale 에 granny 34·siwoo 26.
  - 4장 `stage:'lamp'`(선택지 `lamp: up|mid|down`): 신호 기둥(고리 ▲●▼) + 세 갈래 + 갈래 끝 집(20×14, 지붕 위 문패 그림 = tracks.sign, 창 꺼짐/켜짐). 주인공이 광차에서 등불을 듦(심지 = 시간: 빛 반경 100%→40%, `P.wickClock`). 미리 보기 = 빛 원뿔(디더 2단)이 그 집으로, 창에 색. 확정 = 고리에 '딸랑' 걸고 광차가 그 집 앞(`st.houseStop`)까지. 결과 장면 뒤 그 집 창 켜짐 + 배경 마을 창 하나(`SV.villageLit`), 망설임 = 등불 가물거림 + 작은 창(`SV.villageSmall`). 반딧불 4×4. 팔레트 midnight. 박시우(손 도트 13×26, `npc_siwoo`, `face_siwoo`)는 광차 뒤 칸에 함께 타고, 대합실 벤치·간이역 곁.
  - 5장 `stage:'key'`(선택지 `keyhole`): 잠금함(열쇠 구멍 ▲●▼, 꼬리표 `SV.keyTags`), 주인공은 광차에서 내려 잠금함 앞, 노진수는 선로 너머. 갈래 끝 안개 덩어리(미리 보기 = 조금 걷힘). **고르기 = 카드(미리 보기, 열쇠가 그 구멍에) → 상태 `hold`: 0.8초 꾹 누르기(키 Enter/스페이스, 터치·마우스 아무 데나) — 떼면 0.2초 만에 되돌아감, Esc·화살표·'다시 고르기' = 카드로.** 연 길 = 데리러 가는 쪽(`st.pickup` → 무리가 있으면 그 앞에 서서 반김, 안개 없음). 시간 = 분홍 지평선이 차오름(`SV.dawnK`, 귀퉁이 `P.dawnClock`), 문항마다 새벽이 조금씩 밝아짐(`SV.dawnBase`). 시간 초과 = 열쇠가 구멍 앞에서 멈춤 + 광차 정지(공짜 탈출 아님, 대본 scene.H). c5-6: 노진수를 고르면 광차에 함께(`SV.noRide`), 다섯을 고르면 노진수는 위 갈래 끝에 남음. 커서가 어느 카드에 가든 노진수가 등불을 흔듦.
- **흐름(flow.js)**: 중간 사건 `BEATS45`(어린이 c4-3·c5-3 뒤, 어른 c4-4·c5-4 뒤, 어른 c4-7 뒤 beat.ch4.wait). 되감기: 5장은 c5-6(대본 rewind.ch5.A/B 가 노 소장/다섯), 4장은 c4-1 — 대본 갈래가 없는 선택(c4-1 C)은 장 경향으로(pause→H, moon→B, 그 밖 A). 4→5 현실: `directedOr(dirIds('b45'))` — `window.Director.B45`(어른 `B45_ADULT`) 장면이 다 있으면 `Director.play` 차례로, 없으면 대본 묶음 `ch4.post`(cut.5 포함).
  - 5장 끝 `finale5`: 되감기 → (어린이) 클라이맥스 → 간이역 / (어른) 간이역 → 클라이맥스 — 확정 대본 차례대로. 간이역 `station.ch5.<엔딩 갈래>`(제안서 표지가 엔딩 갈래와 같은 이름이라 장 경향이 아니라 엔딩 갈래로 고름, bible 8.3). → 5장 코드 다시 발급(다시 고르기 칸) → 게임 밖으로 → `cut.6`(Director `CUT6`/'dir.cut6' 있으면 그것) → 현실 엔딩 `end`(real.end.1~3 + real.end.4.<star|moon|lamp|rest>, Director `END` 있으면 그것) → **결과 화면**.
  - 클라이맥스(`climax5`, 관리소 화면 `P.drawOffice`: 40년 땜질 도면 벽(빨간 펜·파란 테이프·1986/1999/2014 메모), 창 햇살, 탁자 회중시계·제안서, 노진수·주인공): map → retry 앞쪽 쪽 → **'다시 고를 수 있다면'**(`retryPick`: 장마다 가장 오래 머문 갈림길 중 3곳 카드 → 회색 되감기로 그 장 하늘·무대를 세워 반대쪽으로 굴림 → 대본 그 카드의 결과 줄 → 관리소로. 점수·기록 그대로, `rec.regrab` 만 → 5장 코드 다시 고르기 7비트) → retry 뒤쪽 쪽 → discover.
  - 엔딩 갈래 = `E.endingBranch`(망설임 6+ → pause(=rest), 아니면 별 결+공 / 달 돌+덕 / 등불 의+자). 결과 화면 `screenResult45`: 「나만의 새 선로 제안서」 + 표지(갈래) + 여섯 마음 눈금(시계판, 길이만, 숫자·순위 없음) + 닮은 철학자(얼굴·이름·한 줄 설명) + "지금은 규칙을 이렇게 바라보는 편이에요"(피아제 띠, 진단 아님) + 위로 한 줄 + 장 코드 1~5 → '처음으로'.
- **시험**: `play_v5.py … --jump ch4|ch5 --until 5 [--pref star|moon|lamp|rest]`(jump 가 2~n-1장 기록도 채움: pref 쪽 선택, rest = 망설임 6회), 상태 `hold` 자동 꾹 누르기(키: Enter 1초 / 터치: pointer 이벤트), 결과에 holds·endBranch·village·c45·regrab.
- **4장 배경**: 연출 담당 그림 `assets_src/dir/bg_st4_sky.png`(시차 0.2)·`bg_st4_main.png`(역사·가로등, 승강장 윗줄 112줄까지, 시차 0.5)·`prop_signal3.png`(세 기둥 고리 4칸: 꺼짐/▲/●/▼ 켜짐)를 `images/px/side/st4_sky·st4_main·signal3.png` 로 복사해 아틀라스에 넣음(`side.js P.backReplace` 고리 → side45). 그림이 없으면 코드 자리그림으로 돌아감.
- **03_review 5절 규칙 반영**: 카드 표지 = 무대 실제 쪽(두 장 카드도 ▲/▼), 세 장 카드 문항 +15초(1~5장 공통, `runTimed`), 새 시계에 어두운 판, 꾹 누르기 안내 = 주황 꼬리표, 다시 고르기 카드 `veil`, 결과 화면 글 자르지 않음, 결과 판은 단추와만.
- **시험(11/22 새벽, 0 콘솔 오류)**: 1장 처음→5장 결과(어린이 1024×576 키) 통과. jump: 어린이 1024×768 키(별빛)·어른 1366×768 터치(달빛)·어린이 768×1024 키(등불)·어른 375×740 dpr2 키(쉼표)·어린이 375×740 dpr2 터치(달빛)·어른 768×1024 터치(5장)·어른 1024×576 키(쉼표) — 모두 끝 화면까지, 줄 넘침 0, npcScale(노진수 36·소은 29·할머니 34·시우 26) 통과. 남은 것: 세로 768에서 되감기 첫 쪽에 노진수가 화면 밖(3장도 같음), 가로 1024×576 의 세 장 카드가 하늘 자리를 7칸 넘음(1~3장과 같은 kit 규칙 — 4·5장도 같은 값).

### v5.2.1(11/22 새벽 — 4·5장 디자인 검수 반영, `03_review_ch4-5.md`)
- **4장 무대(side45.js)**: 갈래 간격 30칸(`threePaths(st, o, len, gap)`), 집 30×21칸(문 · 9×9 문패 · 창), 세 집 한 줄(`houseStop` = 곡선 끝 + 19, 집 3칸 앞에 섬. 세로는 문만 살짝 겹침), 세로 곡선 56칸·기둥 X0-40. 빛 원뿔은 맨 뒤(`y: -1e6`), 등불은 장대 끝 머리 위(`lampSrc().pole`). 망설임 때 시우는 광차에 남음(`SV.ridersStay`, side.js 동승 그리기 한 줄).
- **5장 무대**: 잠금함 20×28(줄 = 구멍 + 5×5 표지, `st.holes[sd]` = 줄 번호 0~2), 함 `YM+40`·주인공 `X0-50`. `P.dawnClock` = 해·능선·눈금 5칸(0초부터 보임). 새벽빛은 `P.backNear` 의 분홍 디더 띠(`dawnBand`) — 하늘·언덕 겹은 들판 그림에 가려 안 보임.
- **꾹 누르기(flow.js holdLock(st, side, timeout, info))**: 카드 자리의 창(고른 표지 + 제목 · 주황 꼬리표 · 막대 · '다시 고르기'). 일찍 떼면 1.4초 '조금 더 길게 꾹!'. 문구는 마지막 입력(`G.lastIn` touch/mouse/key)에 맞춤. Esc·화살표는 여기서 멈춤(설정 창 안 열림).
- **결과 화면·장 기록 판**: 아래 단추 윗줄(`P.menuRects()[0].y`)까지만 쓰는 배치. 결과 화면 = 가로 두 단(눈금 + 위로 / 닮은 사람 + 규칙) + 장 코드 띠, 세로 한 단. 장 기록 = 쌓기 → 글자 단 → (가로) 왼쪽 코드·오른쪽 내 선택.
- **카드(kit.js)**: `it.dense`(줄 간격·여백 한 칸씩 좁힘 — 하늘·가운데·세로 카드의 마지막 단계), `it.titleKeep`(큰 화면에서 결과 줄만 한 단 작게), `m.askUp`(가운데 카드 물음 띠를 위 끝으로). 1024×576 세 장 카드 넘침 0.
- **되감기**: 노진수 자리 = 본편과 같게(3장 `noStand`, 5장 `noPos`, 4장 동승). `retryPick` 도 같음 + 물음 띠(`RES45.retryAsk`).
- **cut.js**: 끝난 뒤 마지막 샷의 디더를 0.3초에 걷고 멈춤, 자막 안 그림.
- **시험**: `#jump=result` · `#jump=climax`(1~5장 기록을 채운 채), `MDG_TEST.ticketTest(n)`. 검수용 실행 도구는 `/tmp/fb45/`(play.py·snap.py·probe_cards.py·probe_center.py·ticket.py·hes.py·holdback.py·cmp.py).

## 13. v5.3 통합(11/22 — 연출 장면 ↔ 본편 한 판으로)

### 13.1 빌드
- `node build_px.js` 가 연출 엔진을 함께 넣음: `src/px/director/director.js` + `scenes/*.js`(이름 차례)를 flow.js 뒤에, 그림은 **build_dir.js 가 만든** `tools/dir_atlas.{png,json}` + `assets_src/dir/*.json`(시트·bgs) → `window.DIR_ASSETS`. 연출 그림을 고쳤으면 먼저 `node build_dir.js`(그다음 build_px).
- 글자 아틀라스(`tools/glyphs.*`)에 연출 장면 글자도 넣음. `director_test.html`(연출 단독 시험)은 그대로.
- 2·3장 무대 배경: `assets_src/dir/bg_{sj,jr}_{sky,main}.png` → `images/px/side/{sj,jr}_{sky,main}.png`(복사) → 아틀라스. `side45.js P.backReplace` 가 테마 evening(2장)·night(3장)에서 하늘(시차 0.2) + 본 겹(시차 0.5, 발 줄 y=150 → 땅 윗줄 gy, 0~150줄만)을 그림. 그림이 없으면 옛 들판(곱하기 팔레트)으로. 위 빈칸은 그 하늘 그림 맨 윗줄 색.

### 13.2 연결 표(flow.js `dirList(name)` → `playDir(ids)`; 장면이 하나라도 없으면 옛 대본 장면 묶음으로 자동 대체)
| 구간 | 연출 id(어른판 = 같은 id + mode 'adult' → @adult) | 대체한 기존 장면 |
|---|---|---|
| 프롤로그 | 어린이 `Director.PROLOGUE`(class_conflict, walk_home, shop_enter, shop_buy, dinner_night, computer_on) / 어른 `PROLOGUE_ADULT`(a_meeting, a_commute, shop_enter, shop_buy, a_dinner, a_laptop) | 현실 묶음 `ch1.pre`(real.pro.1~5) |
| cut.1 + 1장 열기 | `Director.CH1` = dir.cut1, dir.ch1_open | cut.js `cut.1`(ch1.pre 안), 줌인 전환, 대본 `ch1.open.v5` |
| 1장 | game:ch1(본편 그대로, 장 표지판만) | — |
| 1→2 | `B12` = b12_end, b12_morning(ctx.vars['w1-1']), cut2, b12_school, b12_night | `ch1.station.exit`, 줌아웃 전환, `ch1.post`(real.b12.*, cut.2) |
| 장 기록 1 | 본편 기차표 판(현실 방 위) | — |
| 2장 열기 | dir.ch2_open | 줌인 전환, 대본 `open.ch2` |
| 2→3 | `B23` = b23_end, b23_school, b23_night, cut3 | (어린이) `ch2.station.exit`, `ch2.post`(+cut.3) |
| 3장 열기 | dir.ch3_open | `open.ch3` |
| 3→4 | `B34` = b34_seal, b34_school, b34_kitchen, b34_unseal, cut4 | `ch3.post`(+cut.4) |
| 4장 열기 | dir.ch4_open | `open.ch4` |
| 4→5 | `B45` = b45_end, b45_school, cut5, b45_alley_mom, b45_night | `ch4.post`(+cut.5) — 가로등 디더 자리그림 문제도 같이 사라짐 |
| 5장 | game:ch5(open.ch5·되감기·클라이맥스·간이역 본편 그대로) | — |
| 엔딩 | `Director.endSeq(endKey())` = cut6, end_1, end_2, end_3, end_4_<star\|moon\|lamp\|rest>(pause→rest) | 줌아웃, cut.js `cut.6`, 현실 묶음 `end` |
| 결과 | `screenResult45`(현실 화면 위 덧그림, 바탕 = 묶음 마지막 현실 배경) | — |
- 장면의 next 표지(b12_night→game:ch2 · cut3→game:ch3 · cut4→game:ch4)는 쓰지 않고 위 차례로 장 열기를 끼움. 장 기록(기차표) 판은 장 사이 현실 장면 뒤·다음 장 열기 앞(본편 차례 그대로).
- 남긴 게임 쪽 대사: `ch3.station.exit`·`ch4.station.exit`(두 판), 어른 `ch2.station.exit` — 간이역 작별 대화라 연출 장면에 없음. `EXIT_IN_DIR = {kid:[1,2], adult:[1]}` 만 건너뜀.

### 13.3 대본 키 대조(중복·누락 검사) — `node tools/dir_script_text.js A|B|C [adult]` → `python3 tools/dir_script_check.py`
- 줄 맞춤 = 정규화(따옴표·문장부호·공백 빼고 '주인공'·{별명}→별명) 후 앞 12자/뒤 10자 포함 또는 유사도 0.6 이상.
- 결과: 1→2·2→3·3→4·4→5·엔딩(1~3, 4갈래 ×4)·장 열기 1~4장 대본 줄 **모두 연출 장면 대사에 있음**(어린이·어른). 빠진 줄은 아래뿐이고 모두 '그림이 대신한 해설'·표식이라 의도된 것:
  - 어린이 프롤로그 해설 12줄(수첩에 쓰고 지움, 선만 밟기, 천 원 내밀기, 이불 뒤척임, CD 넣기 등) — 연출이 동작(체험 연타·길게 누르기)으로 보여 줌. 어른 `ch1.open.v5` 해설 1줄(장갑 낀 손) — 같은 이유.
  - 장면 표식 `[수요일 오후 · 5학년 교실]`, `[목요일 · 회사 사무실]` — 연출의 caption 이 글을 바꿔 보여 줌.
  - `cut.6.script` 의 샷 지시 줄.
- 연출 장면끼리 겹침(차례대로 이어 본 대사 비교): 어른 a_commute ↔ shop_enter 속마음 2줄 → 훅 ③으로 해결. 어른 cut5 ↔ b45_alley_mom '지우 씨, 여기 있었네요.'는 장면이 `ctx.vars.c5`(cut5 가 set)로 이미 건너뜀 — playDir 이 한 묶음에 같은 ctx 를 넘기므로 실제 판에선 한 번.
- 중복 0: 연출이 맡은 키(장 열기 글, ch1·ch2(어린이) exit, 현실 묶음, cut.1~6)는 본편에서 재생하지 않음. 시험 판의 `dupLines` 에 나오는 '철컥, 5호차가 아래 갈래로…'는 대본의 scene.c1-1.A 와 scene.c1-7.A 가 같은 문장(원래 대본)이라 통합 중복 아님.

### 13.4 상태·입력 정리
- `playDir`: 시작 전 `G.overlayUi·P.dlg·P.menu·P.fade·P.gray·P.REAL.frameOn·rewinding` 비움, 음악 멈추고 `AU.reset()`(연출이 음악을 직접 바꾸므로 다음 `AU.play` 가 늘 새로 틀게). ctx = `{mode, nick, vars: rec.choices + endBranch, rec}`. 장면마다 `rec.dirSeen = id` 저장(Store.save). 끝나면 덧그림·대화·선택 비우고 `P.fade = {k:1}`(어두운 막) → 다음 화면이 페이드로 열림(`realAfterDir` 또는 장 열기).
- `realAfterDir(name)`: 연출 뒤 현실 화면 바탕(그 묶음 마지막 현실 장면 배경, 엔딩은 갈래 장면 배경)으로 바꾸고 막을 걷음 → 장 기록 판·결과 화면이 여기에 덧그려짐.
- 입력: 연출 재생 중엔 Director 가 P.onKey/onTap 을 빌림(설정 톱니·Esc 설정 안 열림, Esc = 건너뛰기). 길게 누르기 0.7초 = 장면 건너뛰기(선택·hold·mash 중엔 꺼짐). 별명은 ctx.nick(대화 이름·nickify).
- director.js 연결 훅은 모두 3곳(장면 파일은 손대지 않음): ① `calmBeat`(동작 줄이기) ② `nickify` 가 `window.MDG_HERO_NAME` 을 읽고 이름 뒤 조사 맞춤 ③ `sayBeat` 의 `ctx.seenThink` — 한 번에 이어 재생한 장면끼리 같은 속마음·혼잣말이 두 번 뜨지 않게(어른판 a_commute 와 shop_enter 가 real.pro.2 속마음 두 줄을 함께 씀 → 두 번째는 건너뜀).
- 동작 줄이기: **director.js 연결 훅** `calmBeat` — `P.reduced` 면 비트의 flash·burst·gust·cam.shake·cam.punch·글자 떨림(say.shake)을 뺌(장면 파일은 그대로).
- 이어하기: 저장 형식 그대로(장 코드가 이어 하기 수단). 연출 구간 중 끊겨도 rec(선택·장 코드)는 장마다 이미 저장됨, `rec.dirSeen` 은 기록용.

### 13.5 함께 고친 것
- 글: `script/neon/written_texts_review.md` 25건 → `make_ch4.py`·`make_ch5.py`(→ chapter4/5.json)·`flow.js RES45`. 親親爲大 줄(2장 어른 c2-4·c2-4m, 5장 어른 c5-6)에 '『중용』에 실린 공자의 말:'을 붙여 『논어』로 오해하지 않게(데이터 src 는 이미 『중용』 20장). 확인 필요 항목 보수 처리: 4장 c4-4 길리건 우화 = '동료 연구자들과'(어린이)·'연구진(존스턴 등)과 … 살폈다'(어른), src = 『Mapping the Moral Domain』(1988, 존스턴 연구 수록). 어른 w5-1 = 분배(동생 몫) 문항이라 해설과 맞음(확인함).
- 본편 해설 '주인공' → 별명 + 조사(`real.js R.pages` nickify, 연출 D.nickify 와 같은 규칙: 이/가·은/는·을/를·과/와). 따옴표 대사 안은 그대로, 속마음은 바꿈.
- 규칙(코디네이터 결정): 5장 열쇠를 **꾹 누르는 동안 시간 멈춤**(`G.holding && st.keyTurn > 0`), 4·5장 세 장 카드 문항 **+10초 더**(+15 → +25).
- 시험 고리: `MDG_TEST.dir`(연출 장면 id·대화/풍선 대기·선택·hold·mash), `dirSeen`, `clean`(fade·덧그림·대화·선택·회색조). `play_v5.py`: 연출 구간 자동 처리(대사 넘김 = Enter/탭, hold = 스페이스 누르고 있기/포인터 누름, mash = 연타, 선택 = Enter/터치는 Director.pick), `--rm`(동작 줄이기), 처음부터 하는 판은 `--pref` 를 1장부터 적용, 결과에 dirScenes·dirExp·dirDirty·dupLines·clean·secs.
- **주인공 이름 고정(제작자 결정 08:28)**: `flow.js G.HERO_NAME = window.MDG_HERO_NAME = '지우'` 한 곳. 시작 설정의 별명 고르기 화면을 건너뛰고(`nickPicker` 함수는 남겨 두었지만 부르지 않음) 이야기 카드에서 '별명' 줄을 뺌. 새 기록·시험 jump·컷 미리 보기 모두 이 이름, 저장된 옛 별명은 쓰지 않음. 대본 `{별명}` 뒤 조사는 `real.js fillNick` 이 받침에 맞춤(이/가·은/는·을/를·과/와·이야/야·이에요/예요·아/야 → '지우야', '지우가', '지우 씨'). 연출 쪽은 **director.js nickify 훅**이 `window.MDG_HERO_NAME` 을 먼저 읽고, 장면이 이름 뒤에 붙인 받침용 조사(이름+'이야'·'이'·'은'·'을'·'과'·'아')도 바꿈(장면 파일은 그대로) — dir.ch4_open '안녕, 난 지우야.' 확인.
- 시간 연장·꾹 누르기 중 정지는 제작자 승인됨. 철학자 '고른 쪽' 추론값·구현자 글은 현 상태(Neon 수정문 반영).

### 13.6 시험(11/22, `tools/play_v5.py`, 결과 JSON = `/tmp/integ/*.json`, 화면 = `shots_v5/play/<판>/`)
| 판 | 범위 | 결과 |
|---|---|---|
| A2 어린이 1024×768 키 `--pref star --tag final` | 처음~별빛 결과 | 끝까지, 콘솔 오류 0, 줄 넘침 0(대화·카드), 연출 35장면·체험 42번(선택·길게·연타 실제 입력), dirDirty 0, noMissing 0, npcScale 통과, 되감기·CB1 맞음, 이름 '지우' 79줄·'별명/주인공/조사 틀림' 0, 결과 화면 fade 0. **걸린 시간 2506초(약 42분, 자동 넘김 기준·다른 판과 동시 실행)** |
| B 어른 1366×768 터치 `--pref moon` | 처음~달빛 | 끝까지, 오류 0, 넘침 0, 연출 35장면, 달길·달빛 엔딩, 2300초. 여기서 a_commute↔shop_enter 속마음 중복을 찾아 훅 ③으로 고침 → B2 로 다시 |
| B2 어른 1366×768 터치 `--jump ch4 --tag final` | 4장~달빛 | 끝까지, 오류 0, 넘침 0, '지우 씨' 등 이름 71줄·틀림 0, 990초 |
| C 어린이 375×740 dpr2 터치 `--jump ch4 --pref rest` | 4장~쉼표 | 끝까지, 오류 0, 넘침 0, 엔딩 pause→end_4_rest, 1121초 |
| D 어른 768×1024 키 `--jump ch5 --pref lamp` | 5장~등불 | 끝까지, 오류 0, 넘침 0, 530초 |
| E 어린이 1024×576 키 `--jump ch4 --rm`(동작 줄이기) | 4장~달빛 | 끝까지, 오류 0, 넘침 0, 370초 |
| 건너뛰기(`/tmp/integ/skip.py`, 1024×576) | 프롤로그~1장 열기 8장면 | 길게 누르기·Esc 로 12초 만에 1장 도착, 오류 0 |
| 축척(`Director.scaleCheck`, index_px 안) | 연출 73장면 | 모두 통과 |
- dupLines 에 남는 것은 모두 원래 대본·UI 의 같은 문장(scene.c1-1.A = c1-7.A, 장마다 같은 '모두 다섯 장이에요…', 어른 4·5장 피아제 해설 끝 문장) — 통합 중복 아님.
- C·D·E·B 는 이름 고정·훅 ③ 전 빌드(그 밖 통합 코드는 같음), A2 는 훅 ③ 전(어린이판엔 영향 없음), B2 는 최종 빌드.

### 13.7 남은 것
- 1024×576 어른 대합실 w4-2 카드가 사람 머리를 15px 덮음, 1366×768 대합실 카드 제목 24px(검수 사소) — 손대지 않음.
- 결과 화면에 '진단에 쓰지 않아요' 같은 안내 한 줄은 넣지 않음(Neon 확인 5, 새 글이라 제작자 결정 필요).
- `strings.js` 의 별명 관련 문구·`nickPicker` 는 남아 있지만 불리지 않음(지워도 됨). 이어하기 = 장 코드(저장 형식 그대로).
- 2장 무대 배경 bg_sj_main 의 건널목 차단기 그림과 본편 차단기(코드 그림)가 함께 보임 — 디자인 검토 때 볼 것.

## 14. v5.4(11/22 — 2·3장 실내 무대, 재설계 v1 승인안 구현)
- **그림**: `tools/draw_stage_room.py`(시안 함수에 `only='back'|'table'|'winframe'`·`big=(BW,BH,ox,oy)`·`info` 추가 — 시안 `python3 draw_stage_room.py` 결과는 그대로) → `python3 draw_stage_room.py bake`(= `tools/bake_room.py`) → `tools/room_atlas.{png,json}` + `tools/room_assets.js`(`window.ROOM_ASSETS = {img, frames, info}`). build_px.js 가 굽고 ATLAS 자리에 넣음.
  - 층: `jr_{L,P}_back/table/win` · `sj_{L,P}_back/win`(가로 디자인 336×189 → 420×240, 세로 256×180 → 300×300; 화면 원점 = round((W-BW)/2)+ox, 세로 y = SH-180) · `bal_0..14`(저울 틀, 기울기 (i-7)/7) · `plq_<그림>`(접시 나무 패 16종) · `wt/wt_glow/wt_ghost`(주인공이 얹는 나무 패, 대본 v3) · `lid`(어른 두 갈래 문항 수평 고리 쇠뚜껑) · `con_<idle|pv_up|pv_down|pv_mid|pk_up|pk_down>[_c]`(버튼판) · `sl_*`(환등 그림 51장 = 결과 37 + 상황 14, `tools/draw_slides_ch3.py`, 미리 보기 `shots_review/room_v1/slides_ch3_all.png`).
- **무대(src/px/side_room.js, `P.ROOM`)**: side.js buildStage 가 gate/scale 이면 `P.ROOM.setup(st, v, mode)`(st.room = 2|3, 데이터 쪽 sideOf·carSideOf·무리는 그대로). `draw(c, st)`(방 + 사람 = 연출 시트 hero_d/hero_a_hat·no·ocj·soeun, SV.noSeen 설정) · `preview(st, side)` · `confirm(st, side, {coin})`(3장: 나무 패가 손에서 접시로 → '쿵'/'딸깍' → 0.8초 기욺 '철컥' → 칠판 획 / 2장: 버튼 → 차단기 0.5초 '땡' → 창밖 광차가 반대 갈래로, 사람 무리는 안개, 물건은 납작 + 먼지) · `hesitate(st)` · `slide(st, id, key)`(상황 그림 → 결과 그림 디더 전환, H 는 상황 그림 그대로) · `boardRects(st)` · `cardTag(side)`(◀ 왼쪽 접시 · ● 수평 고리 · ▶ 오른쪽 접시).
  - 시간: 3장 = 창밖 달을 구름이 덮음(다 덮으면 창 어두워짐), 2장 = 벽 별 시계(지난 문항 흔적 7칸 = SV.gateLamps). HUD 귀퉁이 시계는 실내 무대에서 안 그림(카드가 폭을 다 쓸 땐 starRow 그대로).
- **flow.js**: `G.roomCh`(2·3장 문항 구간, 장 열기에서 켜고 finishChapter 에서 끔) + `roomOn()` → sideScr.field 가 `P.ROOM.draw`. runTimed: 실내면 광차 도착 주행 없음, 미리 보기 `P.ROOM.preview`, 버튼판 직접 탭(2장), 결과 장면 앞 `P.ROOM.slide`(3장). ride/brake/transit: 실내면 ROOM 고리 + 같은 방 디더 전환. 되감기(rewindFirst): 그 방에서 다시. cardOf: 3장 ◀●▶, 실내는 카드→무리 점선 화살표 없음.
- **대본**: parse_script.py 가 ch2/ch3 `*_v3.md`(실내 판) 먼저 읽음.
- **시험**: `python3 tools/shot_room.py [kid|adult]` → `shots_review/room_v1/ch{2,3}_<mode>_<WxH>_{1choose,2preview,3result}.png`.

### 14-1. v5.5(11/22 — 실내 무대 디자인 검수, 03_review_ch2-3_room.md)
- **자리 맞춤**: 가로 = 방을 화면 **아래**에 맞춤(`org().y = H − 189`, 넓은 캔버스 420×236·oy 40) → H 225(1024×768·1280×720)에서 카드(0.36H)가 창·환등 막을 덜 가림. 세로 넓은 캔버스 380×300(ox 62) → W 300~375 에서도 방이 화면 끝까지.
- **시간 표시는 화면 오른쪽 위 50칸에**: 3장 달 = 오른쪽 벽 창을 캔버스 끝까지 넓히고 `info.jr.L.panes`(창 칸 가운데 x 셋) 중 화면 오른쪽 끝에서 가장 가까운 칸에(`moonX`). 2장 별 시계 = 배경에서 떼어 `sj_clock` 칸으로 굽고 엔진이 `(W − 28, org.y + 31)` 에. 세로는 3장 = 뒷벽 오른쪽 위 높은 창, 2장 = 창 오른쪽 뒷벽(`info.sj.P.clock`). 마지막 5초 = 달·시계 둘레 등불색 점선 깜빡.
- **기기 테두리의 작은 시계 탭**: `P.ROOM.shown()`(이번 프레임에 실내 무대를 그렸는가)이면 real.js `postField` 가 탭을 안 그림.
- **창밖(2장)**: 선로 위 80 / 본선 87 / 아래 94(창 30~96), 차단기·광차·작품·무리는 전부 엔진이 그림. 사람 = `fig()`(어른 5×11·아이 5×8, `st.groups[side].prop` 로 옷·모자·소품 — side.js PROP 이름 그대로), 작품 = 나무 기차 22×9·종이 마을 4채·창고 22×12·곰 셋·원고 더미. 다친 모습은 안 그리고 안개 덩어리로 가림.
- **터치 칸**: `boardRects` = 44 × dpr ÷ 배율(휴대전화 30칸). ▲ = 판 왼쪽 반, ▼ = 오른쪽 반, 동전 = 판 뒤 턱에 세워 둔 동전과 그 위(버튼판 `con_*_c`, 튕기는 동안 `con_pk_mid_c`).
- **사람 빛**: `litFrame()` — 시트 한 칸을 작은 캔버스에 옮겨 광원 쪽 가장자리 1~2칸을 디더로 밝힘(살색·외곽선 제외, 캐시). 3장 = 탁자 등잔(따뜻) + 주인공 달빛(차가운 테), 2장 = 천장 전등.
- **손의 패 = 접시의 패**: `wt/wt_glow/wt_ghost` 를 연출 시트 hold_weight 손 그림(주황 테 5×5 + 나무 밑단)과 같은 모양으로. 날아가는 시작점 = `handAt()`.
- **3장 대합실 문항(w3-*)**: `P.ROOM.rest(st)` → 같은 방에서 쉼(환등기 꺼짐·빈 저울·보리차 석 잔·주전자 김·구름 없는 달), 가운데 카드는 `veil`. 2장 w2-* 는 옛 대합실 그림 그대로(새 방 필요 — 보고).
- **천장**: `Room(CY=…)` + `shell()` 천장 널·들보(세로 화면의 키 큰 장면 칸·H 225 에서 보임). 2장 왼쪽 벽 문(높이 54 원근)·손 신호등·책상 앞 의자, 3장 매표창 선반·말 구멍, 창밖 시계탑은 창틀 덮개 층(구름이 그 뒤로).
- **지명판**: 가로 하늘 카드(세로는 실내 무대일 때)가 뜨면 바로 접힘 → 긴 문항 제목이 묻는 말 판을 밀어내지 않음.
- **환등 그림**: 주인공 실루엣을 손 도트(모자챙 + 목도리 줄, 어린이 7×13·어른 7×17)로. 미리 보기 = `python3 tools/draw_slides_ch3.py` → `shots_review/fable_room/slides_ch3_all_after.png`.
- **시험**: `python3 tools/shot_room_walk.py <index_px.html 절대경로> <출력 폴더> kid|adult 2|3 WxH [dpr] [--hes N] [--max N] [--rm]` — 문항마다 읽기·고르기·미리 보기 전부·확정·결과 + 카드 넘침·노진수 보임·버튼 터치 칸 크기를 JSON 한 줄로. `shot_room.py` 는 `shots_review/room_v2/` 로(room_v1 = 검수 전 기준).

## 15. v6 철학자 초상 손 도트(11/22 — 제작자 요청 '광차 위 인물만큼의 품질')
- **그리기** `python3 tools/draw_portraits.py [id …]` — 사진 축소(portrait_px.py, v5)를 버리고 코드로 한 칸씩. 48×54 그대로(flow.js `PW·PH`), 1칸 바깥 외곽선(OL `#191B31` = npc_no 외곽선), 재료마다 3단 명암(빛 왼쪽 위), 공용 팔레트 `R`(램프 26개), 정면·가운데 선 x 23|24. 부품: `head`(얼굴형 hw·chinw·jaw) · `hair_cap/bald_top` + `hair_shade(straight|wavy|curly|smooth)` · `beard/mustache` · `eyes/nose/mouth/glasses` · 옷 `suit/coat18/robe(교령 우임)/himation/sweater` · 관 `gwan(tall|slant|board)`·`hat_brim`·`beret` · 논쟁판 `hand_point`.
- **인물 25**(24명 + generic): 벤담·칸트·밀·풋·아리스토텔레스·플라톤·공자·맹자·섭공·롤스·길리건·사르트르·싱어·톰슨·피아제·콜버그·윌리엄스·노직·그린·킹·요나스·로스·르 귄·네이글. 논쟁 표정(phil_argue: 벤담·칸트·밀) = 같은 설계 + 입 벌림·치켜든 눈썹·검지.
- **빌드**: `make_phil.py` 가 draw_portraits.py 를 부름(도구가 초상·meta 보다 새로우면). 원본 사진 `images/raw/phil·raw/argue` 는 더는 안 읽음. 옛 사진 축소판은 `images/px/phil_face_v5/`·`phil_argue_v5/`.
- **face_crop.py**: 눈 높이 = `tools/portrait_meta.json`(draw_portraits 가 씀). 살색 찾기 줄을 빼서 generic(실루엣)에서 나던 IndexError 없음.
- **시험 고리** `MDG_TEST.dexTest(id[, key])` — `#jump=result` 화면에서 그 문항 철학자 도감·논쟁판만 띄움. 비교·화면 = `shots_review/portrait_v1/`.

## 16. 입력 규칙 — 두 번 눌러 정하기(11/22 — 제작자 요청 "양옆 키로 옮기고, 터치 한 번으로 눌리지 않게")
(15절은 철학자 초상이 먼저 써서 16절. 코드 주석의 '15절' = 이 절.)
- **키보드**: ←/→(A/D 도 같음)·↑/↓·Tab = 강조 옮기기, 끝에서 반대쪽으로 돎(모든 메뉴·카드·연출 선택지 같음). 위아래로 놓인 카드도 ←/→ 로 순서대로. 확정 = Enter/Space/Z, 뒤로 = Esc/X. 아무것도 강조 안 된 카드(sel −1)에서 ← = 마지막 칸, → = 첫 칸. 키로 옮기면 카드·연출 선택지에 꼬리표 'Enter 키로 정해요'.
- **터치·마우스**: 첫 누름 = 고르기(강조 + 미리 보기 + 주황 꼬리표), **같은 칸을 한 번 더** = 정하기. 다른 칸을 누르면 강조만 옮김. 처음부터 강조돼 있던 칸(sel 0 기본값)도 '눌러서 고른 칸'이 아니므로 한 번으로는 안 정해짐(`armed` 로 따로 셈). 키로 옮기면 `armed` 는 풀림.
- **손가락 튐**: 터치·펜은 첫 누름 뒤 `P.TAP_BOUNCE`(120ms) 안의 둘째 누름을 버림(정하지도, 강조를 바꾸지도 않음). 마우스 더블 클릭은 빨라도 받음(튐이 없고, 빠른 더블 클릭이 120ms 아래로 내려가는 일이 있어서).
- **꼬리표 글**(strings.js): 터치 `card.again` '한 번 더 누르면 정해요' · 마우스 `card.againMouse` '한 번 더 클릭하면 정해요' · 키 `card.againKey` 'Enter 키로 정해요'. 자리: 카드 = 아래 테두리에 걸침(전과 같음), 한 줄 목록(타이틀·설정·준비) = 줄 안 오른쪽, 두 칸 단추(sides) = 아래 테두리, 연출 선택지 = 단추 줄 바로 아래.
- **코드**: kit.js `P.tap2(st, i, arm, go)`(공통 판정) · `P.againText(st)` · `P.tagAgain(c, txt, x, y, w, h, tk, pos)`. 메뉴의 모든 칸 = `P.cardPick(i)`(카드·목록·sides·tracks). 버튼판 직접 누르기(2장 실내·신호소)·1장 손잡이(`SV.leverHit`)도 `P.cardPick`. 연출(director.js) 선택지 = 같은 `P.tap2`. 화면 읽기 프로그램용 숨은 단추(srBtns)·시험 `MDG_TEST.press`·`Director.pick` 은 바로 정함(보조 기술은 이미 '확인' 동작).
- **한 번 누름 그대로인 곳**(판단): 단추가 하나뿐인 '다음' 메뉴(도감 다음·다음 역으로·장 기록 판의 단일 단추) · 도감의 철학자 넘기기·더 보기·'다음' 단추 · 톱니(설정 열기) · 대화 넘기기 · 열쇠 단계 '돌아가기' · 컷신 건너뛰기(원래 두 번) · 길게 누르기·연타 체험. 고르는 게 아니고 되돌릴 수 있어서. **예외**: 결과 화면 '처음으로'(되돌릴 수 없음) = 단추 하나여도 `confirm2: true` 로 두 번.
- **5장 열쇠**: 카드 고르기는 두 번(위 규칙) → 그다음 '꾹 누르기' 단계는 그대로. 잠금 단계에서 돌아오면 새 메뉴라 다시 두 번.
- **시험**: `MDG_TEST.menuState` = {n, sel, armed, locked, picked, tag, confirm2}, `MDG_TEST.dir.choice.armed`. play_v5.py: 터치 = 같은 칸 두 번(첫 탭 뒤 0.15초에 아직 안 정해졌는지·꼬리표가 떴는지 검사 → 결과 JSON `tap2`), 키 = ←/→ 로 옮기고 Enter(옮긴 칸이 맞는지 `keyMoveBad`). 연출 선택지 수동 검사 `/tmp/t2/dirtest.py`(director_test.html#scene=dir.shop_enter, 터치·마우스·키).

## 17. 조작 안내 + 연습 한 번(11/22 — 제작자 요청 "설명만으로는 어렵다. 매 장 게임 시작 전 화면 가득 게임 방식을 안내하자", 선택 = 그림 안내 + 연습 한 번)
- **언제**: 장 열기(연출 장 열기·장 표지판·장 열기 글)가 끝나고 첫 문항 직전 — `flow.js screenChapterOpen` 끝의 `tutorialGate(n)` → `runItem(0)`. 1~5장 모두, `#jump=chN` 시험 판도 같음.
  - 처음 보는 장 = 안내 판 → 연습. 이 기기에서 이미 본 장(localStorage `mdg_tut_v1` = {kid:[장…], adult:[장…]}, 읽기·쓰기 모두 try/catch) = "N장 조작 안내를 본 적이 있어요. 다시 볼까요?" [건너뛰기(기본) · 다시 보기]. 저장이 안 되는 기기는 매번 처음처럼.
  - 설정(톱니·M·Esc)에 **'조작 안내 다시 보기'** — 장 안(`P.REAL.frameOn`)에서만 보이고, 누르면 지금 장 안내 판을 '닫기' 단추로 띄움(연습 없음). 설정이 열린 동안처럼 고르는 시간은 멈춤.
- **글·그림 = `src/px/tutorial.js`(새 파일, `P.TUT`)** — strings.js 를 건드리지 않으려고 글을 이 파일 `TX.kid/adult` 에 둠(어린이 해요체, 어른 한다체, 조사 생략 없음). build_px.js 의 px 목록(flow.js 앞)·글자 아틀라스 목록에 추가.
  - 판(`TUT.draw`, kit 앞에 그려 아래 단추가 판 위에 보임): 화면 가득 `C.lb` + 남색 창·등불 주황 테두리(`P.win`), 아래 단추 윗줄(`P.menuRects()[0].y`)까지만(규칙 16). ① 제목 'N장 조작 안내'(t 굵게) + 부제(t-1) ② **번호 붙은 그림 칸** 3~4개(가로 = 한 줄, 세로 = 위→아래, 그림 왼쪽·글 오른쪽) ③ **시간 표시**(본편 함수 `P.lamp/starClock/moonClock/wickClock/dawnClock` 를 작은 캔버스에 그대로, 6초 줄고 1초 멈춤) + 그 장 시간 글 + "시간 안에 고르지 않으면 '망설임'으로 적혀요. 벌이 아니에요." ④ **지금 입력 방식** 그림 + 한 줄(`TUT.input()` = flow `G.lastIn` → 키보드: [←][→] [Enter] 키 모자 '←/→로 고르고 Enter로 정해요.' / 터치: 손가락 + 물결 + ×2 '같은 카드를 두 번 눌러 정해요.' / 마우스: 마우스(왼쪽 단추 주황 깜빡) + ×2 '같은 카드를 두 번 클릭해 정해요.', 5장 2번 칸 글도 'Enter를 / 화면을 / 마우스 단추를 꾹') ⑤ 대합실 카드·되감기 한 줄.
  - 그림 칸(96×56 필드 칸, 정수 배율 m, 표지는 2칸 굵기): 1장 작은 카드 ▲▼ → 손잡이(`pr_lever3`)·갈래 빛 → 광차가 아래 갈래로 / 2장 버튼판(`con_pv_up/down` 실내 그림) → 차단기 내려옴·광차 반대쪽 → 동전 홈(`con_pv_mid_c`) / 3장 저울(`bal_*`·`plq_*`·`wt_ghost`·`wt`, ◀●▶) → 살짝 기욺 → 패 얹기 → 이유 카드 / 4장 신호 기둥(`signal3`)·등불·집(side45 그림) → 빛 원뿔 → 건 등불·켜진 창 → 이유 카드 / 5장 잠금함(side45 `keybox`) 구멍 고르기 → 꾹(열쇠 고리 + 막대) → 떼면 되돌아감. side45.js 는 끝에 `P.D45 = {house, lantern, cone, keybox, post}` 한 줄만 더함.
  - 배치 맞춤: 그림 배율 m 큰 것부터 × 글자 단(t → t-1) → 그다음 t-2 순서로 첫 '맞는' 배치(`MDG_TEST.tut` = {on, fit, tk, m, log}). 결과: 1024×768 t-1·m3(1·2장)·m2(3~5장), 1366×768 t·m2(1장)·t-1·m3~4(2~5장), 768×1024 t·m2(1·2장)·t-1·m2(3~5장), 375×740 dpr2 t-1·m3 — 모두 fit.
  - 표지(▲●▼◀▶)는 뒤 낱말과 한 덩어리로 줄 나눔(`wrapB`) — 줄 끝에 표지만 남지 않음.
- **연습 한 번(`flow.js practiceRun`)**: `TUT.practiceData(n, mode)` = 그 장 무대 종류(fork2·gate·scale·lamp·key)에 **무리 없는 선로** + 연습 카드(1장 두 장, 2장 두 장(동전 없음), 3~5장 세 장). 첫 문항 자리(segX(0))에 무대를 세워 실제 장치로: 카드 미리 보기(손잡이·버튼판·저울·등불 빛·열쇠) → 확정 → 본편과 같은 확정 연출(`ride` / `P.ROOM.confirm`), 5장은 `holdLock` 꾹 누르기까지(떼면 '조금 더 길게 꾹!', '다시 고르기'). 손잡이·버튼판 직접 누르기도 두 번 규칙.
  - 기록 없음: `rec` 를 건드리지 않음(choices·times·reasons·codes·regrab 를 앞뒤로 비교해 `G.pracLog[].recSame`). 칠판 획·기차표 램프·잠금함 꼬리표·켜진 창·새벽 밝기는 연습 전 값으로 되돌림. 지명판 = '연습'.
  - 시간: 시간 표시는 흐름(1~2장 25초, 3~5장 30초). 다 돼도 넘어가지 않고 주황 꼬리표 "시간이 다 됐어요. 연습이라 괜찮아요!"(가로 = 카드 아래 0.37H, 세로 = 장면 위). 5장 꾹 누르는 동안 멈춤도 본편과 같음.
  - 끝: "잘했어요! 이제 진짜로 해 볼까요?"(어른 "좋다. 이제 진짜로 해 보자.") → 디더로 덮고 광차·카메라·무대를 장 열기 상태로 되돌린 뒤 첫 문항(광차가 달려와 서는 원래 도착 장면부터).
  - 연습 카드 이름은 좌우 표기 바로잡기(`DF`)를 거치지 않음 — 3장 '왼쪽에 얹기'가 '위쪽에 얹기'로 바뀌던 것.
- **상태**: `G.state` 'tutorial'(판·다시 볼지 묻기) → 'practice'(연습 대화·카드·확정 연출, 5장 꾹 누르기는 'hold'). 시험 `tools/play_v5.py` 는 판 단추·연습 카드를 일반 메뉴처럼 넘기고(터치 = 두 번, 키 = →·Enter), 'tutorial'/'practice' 대화는 노진수 보임 검사에서 뺌. 결과 JSON `tutorial` = {chapters, fit, practice(log), practiceRecClean, practiceKeys}.
- **화면 확인 도구**: `python3 tools/shot_tutorial.py <kid|adult> <WxH[@2]> <key|touch|mouse> <장 목록> [--practice]` → `shots_review/tutorial_v1/<mode>_<WxH>[_dpr2]_<input>_ch<n>_{1tutorial,2practice,3preview,4hold,5done}.png`.
- **시험(11/22 오후, 최종 빌드, 콘솔 오류 0)**:
  | 판 | 범위 | 결과 |
  |---|---|---|
  | 어린이 1024×768 키(처음부터, `--until 2`) | 프롤로그~2장 끝 | 끝까지, 오류 0, 대화·카드 넘침 0, noMissing 0, npcScale 통과, 안내 판 1·2장(fit), 연습 2번 recSame, 911초 |
  | 어른 375×740 dpr2 터치(`--jump ch3 --until 4`) | 3장~4장 끝 | 끝까지, 오류 0, 넘침 0, 안내 판 3·4장(t-1·m3), 연습 recSame, 두 번 탭 검사 25회 위반 0, 855초 |
  | 어린이 768×1024 터치(`--jump ch5 --until 5`) | 5장~결과 화면 | 끝까지, 오류 0, 넘침 0, 연습 꾹 누르기 held, 본편 꾹 누르기 7번, 엔딩 lamp, 635초 |
  | 설정 다시 보기·두 번째 판 묻기(`/tmp/tutt/settings.py`) | 1장 연습 중 설정 → 다시 보기 → 닫기 · 2장 본 기록이 있을 때 | 설정 목록 5칸, 판 '닫기' 뒤 설정·연습으로 돌아감, 묻기 [건너뛰기·다시 보기] → 건너뛰기 = 바로 첫 문항, 오류 0 |
  | 연습 시간 끝(`/tmp/tutt/timeup.py`, 4장 31초 대기) | | 상태 그대로 practice, 꼬리표 보임, 그다음 고르기 정상 |
- 남은 것: 안내 글은 대사 담당(Neon) 검토 전 초안. 2장 연습에는 동전 카드가 없음(그림 3번 칸으로만 안내). 1024×768 등 가로 화면에서 그림 칸 글은 t-1(본문보다 한 단 작음).

## 결과 책자·도감·지난 대사·들판 (2026-12-22)
- `src/px/book.js`: 결과 책자 네 쪽(`P.BOOK.result`), 처음 화면의 철학자 도감(`gallery`, 만난 사람은 저장 기록 `met`), 톱니 안 '지난 대사 보기'(`backlog`). 셋 다 `G.topUi`·`G.topKey` 로 맨 위에 덮는다. 고르는 카드가 떠 있을 때는 지난 대사를 열 수 없다(생각할 시간을 늘리지 않게). 글은 파일 위쪽 표에 있다.
- `src/px/life.js`: 1·4·5장 들판 바닥 그림과 구름 그림자·꽃가루·반딧불·새벽안개·앞쪽 풀. 동작 줄이기에서는 움직임을 뺀다.
- 도감 막대 숫자는 바로 위 글에 나온 숫자를 쓴다(`screenDex` 의 `statNum`). 조사를 새로 넣을 때 어른판 글이 첫 보기 말고 다른 비율을 말하면 `ADULT_PCT` 에 적는다.

## 클로즈업·역 풍경·해설 줄이기 (2026-12-26)
- `src/px/director/scenes/zz_closeups.js`: 클로즈업 22가지(D.INS.ART). `side0_kit.js` 의 D.INS.draw 가 옛 KIND 보다 먼저 찾아 그림. 밑그림 400×225, 눈길 자리 (200,95), 중요한 것은 x 112~288 안(세로 휴대전화에서 잘리지 않게).
- `zz_station_art.js`: 2·3·4장 역 풍경(D.paintBG). `bg_sj/jr/st4_main` 을 같은 자리에 다시 그리고 `_mid` 겹을 더함. 컷신(drawLayer)과 본 게임(side45.js tileRep)이 함께 씀.
- `zz_quiet.js`: 그림에 이미 보이는 해설은 글 없이 넘어감. 되살리려면 목록에서 줄을 뺌.
- director.js: 보기 단추 글이 길면 두 줄, 닫히는 대화창이 체험 안내와 겹치지 않음, 클로즈업 중 안내는 가운데.
