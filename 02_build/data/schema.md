# 마음역 광차 — 데이터 구조 확정본 (O1, v1.0)

> 기준: `01_plan.md` v0.2의 4장·7.1·7.3. 계획서에 있는 이름(문항 id, 축, 패턴, 변수, 저장 필드, 모듈 `{id, mode, slot, cond, text}`)은 **그대로** 쓴다.
> 계획서에 없어서 이 문서가 새로 정한 필드는 **[추가]**로 표시한다. 엔진 쪽에서 이름이 다르면 이 문서 쪽 이름을 기준으로 맞춘다(메인 세션 판단).

파일 구성(`02_build/data/`)

| 파일 | 내용 | 작성 |
|---|---|---|
| `chapter{n}.json` | 그 장의 문항(두 모드), 토큰, 장 UI 문구 | Opus |
| `facts.json` / `facts.md` | 사실 카드(철학자 10 + 해설 인물), 공개 통계 | Opus |
| `callbacks.json` | CB1~CB9 규칙(조건, 나오는 곳) — 이 문서 8절 형식. 1장분은 이 문서 예시로 대신함 | Opus(다음 단계) |
| `../text/ch{n}.json`, `ending.json`, `result.json` | Argon 글 모듈(키 템플릿을 채운 것) | Argon → Opus 다듬기 |

---

## 1. 공통 규칙

| 항목 | 값 |
|---|---|
| 모드 | `"kid"`(어린이), `"adult"`(어른). 두 모드 공용 글은 `"both"` [추가: W7 동승자 대사처럼 계획서가 '공용'이라 한 글에만]. 선생님 글은 `"teacher"` [추가] |
| 축 순서 | **`[결, 의, 덕, 돌, 공, 자]`** — 계획서 4.8 프로필 벡터와 같은 순서의 길이 6 정수 배열. 코드 상수 이름은 `AXES = ["gyeol","ui","deok","dol","gong","ja"]` [추가] |
| 문항 id | 계획서 그대로: `c1-1`…`c5-7`, 대합실 `w1-1`…`w5-2`, 달길 문항 `c2-4'`…`c2-7'`(작은따옴표 포함). DOM id나 CSS 선택자로는 쓰지 말고 `id.replace("'", "m")`로 바꿔 쓴다 [추가] |
| 선택지 키 | `"A"`,`"B"`,`"C"`,`"D"`. 시간 초과 망설임은 `"H"`(선택지 목록에는 넣지 않고 모든 시간제한 문항에 자동으로 붙음). `D`는 어른 생각실험 의자(w1-2)처럼 보기가 4개인 대합실 문항에만 나온다 |
| 패턴·갈래·루트 id | 별 `star`(결+공) / 달 `moon`(돌+덕) / 등불 `lamp`(의+자) / 쉼표 `pause`. 장 패턴, 엔딩 갈래(별빛·달빛·등불·쉼표), 2장 루트(별길 `star`·달길 `moon`)에 같은 id를 쓴다 |
| 피아제 태그 | `"het"`(타율) / `"trans"`(옮겨 가는 중) / `"auto"`(자율) / `"skip"`(판정 제외: '모르겠다') |
| 철학자 판단 표기 | `"work"` = [저작], `"inferred"` = [생각대로라면]. 해석이 나뉘면 `pick:"split"`(갈림) |
| 글 줄바꿈 | 모듈 `text` 안의 문단 구분은 `\n\n`, 줄바꿈(대사 줄)은 `\n` |

### 1.1 같은 id, 모드별로 다른 문항
`c1-4`(어린이 '약 한 병' / 어른 '외과의사')처럼 같은 자리의 문항이 모드에 따라 내용이 다르다. 그래서 장 파일은 **모드별 문항 배열을 따로** 둔다(`items.kid`, `items.adult`). 두 모드가 같은 문항도 각 배열에 하나씩 완결된 객체로 들어간다(`shared: true`). 엔진은 플레이 모드의 배열만 읽으면 된다.

---

## 2. 장 파일 `chapter{n}.json`

```json
{
  "schema": "mdg-chapter/1",
  "ch": 1,
  "sky": "dusk",
  "title": { "kid": "1장 첫 갈림길", "adult": "1장 첫 갈림길 — 트롤리와 그 변형" },
  "ui": { "stationLongest": { "kid": "…{longestItem}…", "adult": "…" } },
  "tokens": { "c1-1.five": { … } },
  "items": { "kid": [ /* 9개, 플레이 순서 */ ], "adult": [ /* 9개 */ ] }
}
```

| 필드 | 형 | 설명 |
|---|---|---|
| `ch` | int | 장 번호 1~5 |
| `sky` [추가] | string | `dusk`(1장) `evening`(2) `night`(3) `midnight`(4) `predawn`(5) — O4 하늘 그림 키 |
| `title` | {kid, adult} | 장 이름 |
| `route` [추가, 2장만] | — | 2장은 `items.kid`/`items.adult` 안에서 문항마다 `route: "both"|"star"|"moon"`을 붙인다. 엔진은 플레이어 루트에 맞는 것만 순서대로 고른다 |
| `ui` | object | 그 장에서 Opus가 쓴 UI 문구(템플릿 변수 가능) |
| `tokens` | {tokenId: Token} | 그 장 토큰 인물 사전(3절) |
| `items` | {kid: Item[], adult: Item[]} | 문항(4절) |

---

## 3. 토큰 `Token`

토큰 = 선로 위 인물 묶음의 이름. 결과 장면·동승자 대사·엔딩·변수 `{tokSaved}` `{tokOther}`에 쓴다.

| 필드 | 형 | 설명 |
|---|---|---|
| id(키) | string | `"{문항id}.{이름}"` 예: `"c1-1.five"` |
| `kid` / `adult` | string | 모드별 화면 이름. 조사 없이 명사구로 끝낸다(조사는 엔진 josa가 붙임) |
| `n` | int | 인원(0 = 사람 아님, 예: 작품·창고) |
| `prop` [추가] | string | SVG 소품 키(H3). 예: `headphones`, `shovel`, `backpack`, `cart`, `mask`, `knit_hat`, `gown`, `bike_helmet`, `ball`, `water_bottle`, `basket`, `coat`, `thermos`, `whistle`, `tripod`, `flag`, `umbrella`, `cup`, `jam`, `dog`, `report_card` |
| `voice` [추가] | string | Argon용 말버릇 한 줄(7.1.4 '토큰 인물' 규칙). 화면에는 안 나옴 |

```json
"c1-1.five": { "kid": "헤드폰 일꾼 다섯", "adult": "헤드폰을 낀 작업자 다섯", "n": 5,
               "prop": "headphones", "voice": "일하던 손을 못 멈춤. 무뚝뚝, 짧게." }
```

---

## 4. 문항 `Item`

| 필드 | 형 | 설명 |
|---|---|---|
| `id` | string | 계획서 문항 id |
| `kind` | `"timed"` \| `"wait"` | 시간제한 / 대합실(시간 멈춤) |
| `sub` [추가] | `"piaget"` \| `"chair"` \| null | 대합실 문항 종류: 피아제 과제 / 어른 생각실험 의자 |
| `shared` | bool | 두 모드 공통 문항이면 true |
| `route` | `"both"`\|`"star"`\|`"moon"` | 2장 외에는 `"both"` |
| `title` | string | 이 모드의 문항 제목(목록·비교 화면·`{itemTitle}`) |
| `origin` | string | 원출처 짧은 표기(예: `"풋 1967"`). 어른 화면 작은 글씨, 비교 목록 |
| `stage` [추가] | string | O4 장면 틀: `fork2`(두 갈래) `fork3`(세 갈래) `loop`(고리) `footbridge`(육교) `stations`(두 역) `plaza`(광장·학교, 선로 표지판으로 선택) `fog`(안개) `room`(대합실) |
| `tracks` [추가] | {L?, R?, C?} | 선로마다 서 있는 토큰: `{ "token": id \| null, "n": int, "fog": bool? }`. 버튼 위치도 이 키를 따른다(L = 왼쪽 버튼) |
| `lead` | string \| null | 문항 시작 때 달비 한마디(Opus, 7.1.4 말투) |
| `situation` | string[][] | **화면 배열 × 문장 배열**. 어린이는 한 화면 3문장 이하·문장 30자 안팎, 어른은 한 화면 6문장 이하 |
| `ask` | string \| null | 버튼 바로 위 질문 한 줄 |
| `choices` | Choice[] | 2~4개(H 제외) |
| `hes` | object \| null | 시간제한 문항만: `{ "tokSaved": null, "tokOther": null }` — 둘 다 무사하지 않은 채 멈춘 장면 [추가] |
| `philosophers` | Judgment[] | 0~4개, 배열 순서 = 화면 순서(기본 2명 펼침) |
| `stats` [추가] | string[] | `facts.json`의 `stats` 키. 공개 조사 수치를 보여 줄 수 있는 문항만 |
| `piagetWeight` | int \| null | 피아제 판정 문항만(계획서 4.9 가중치) |
| `piagetNote` | string \| null | 피아제 해설 한 줄(Opus) — 대합실 장면 글 뒤에 나옴 |
| `reasonSet` [추가] | `"kohlberg"` \| null | 고른 뒤 이유 고르기가 붙는 문항(c3-2, c4-7, 어른 c5-4) |
| `cbHook` [추가] | string[] | 이 문항 화면에 끼어드는 콜백 id(8절). 1장은 없음 |
| `note` [추가] | string | 작성 메모(엔진은 무시) |

### 4.1 선택지 `Choice`

| 필드 | 형 | 설명 |
|---|---|---|
| `key` | `"A"`..`"D"` | |
| `label` | string | 버튼 문구(어린이 해요체 14자 안팎, 어른 '-다' 20자 안팎) |
| `axes` | int[6] | `[결,의,덕,돌,공,자]` 점수. 0만 있는 선택지도 그대로 둠(예: c3-5 C) |
| `go` [추가] | `"L"`\|`"R"`\|`"C"` | 또르가 달려가는 선로 = 누르는 버튼 위치 |
| `tokSaved` | string \| null | 구해진 쪽 토큰 id(엔딩에서 내 칸에 타는 사람들) |
| `tokOther` | string \| null | 반대쪽 토큰 id(엔딩에서 다음 기차로 오는 사람들) |
| `piaget` | `"het"`\|`"trans"`\|`"auto"`\|`"skip"`\|null | 피아제 문항만 |
| `hint` [추가] | string \| null | 버튼 아래 작은 글(예: c3-3 C "이렇게 고르는 사람 많아요") |

규칙
- **분기①의 '결과 쪽 선택'**은 `axes[0] >= 2`인 선택지로 계산한다(H 제외).
- H는 축 0점, 망설임 +1, 응답 시간 = 제한 시간 전부.
- 장면 글 키는 선택지마다 자동으로 정해진다: `scene.{itemId}.{key}.{mode}`(+ H). 장 파일에 글을 넣지 않는다.

### 4.2 철학자 판단 `Judgment`

```json
{ "who": "foot", "pick": "A", "tag": "work",
  "line": "1967년에 이 사례를 처음 냈다. …",
  "src": "Foot 1967, Oxford Review 5", "fact": "foot.c1-1" }
```

| 필드 | 형 | 설명 |
|---|---|---|
| `who` | string | 철학자·해설 인물 id(`facts.json`의 `people` 키) |
| `pick` | `"A"`…`"D"` \| `["B","C"]` \| `"split"` | 판단. 배열 = 두 쪽 다 가능, `"split"` = 갈림 |
| `tag` | `"work"`\|`"inferred"` | [저작] / [생각대로라면]. `inferred`면 화면에 "이 철학자의 생각대로라면"을 붙인다(문장 안에는 안 씀) |
| `line` | string | 화면 한두 문장(이 모드 문체). 따옴표 인용은 사실 카드에서 확인된 문장만 |
| `src` | string | 출처 짧은 표기(어른 '더 보기'·결과 비교 목록) |
| `fact` | string | `facts.json` 안의 근거 항목 id(`{who}.{itemId}`) — H1·검토용 |

---

## 5. 사실 카드 `facts.json`

```json
{
  "schema": "mdg-facts/1",
  "people": { "foot": Person, … },
  "stats":  { "awad2020.switch": Stat, … }
}
```

`Person`

| 필드 | 설명 |
|---|---|
| `name` {ko, orig} | 표시 이름 / 원어 이름 |
| `role` | `"type"`(결과 유형 10명) \| `"commentator"`(해설 인물) |
| `born`, `died` | 정수 연도. 기원전은 음수. 모르면 null. 살아 있으면 `died: null`, `alive: true` |
| `datesNote` | 전승 연대 등 주의 |
| `works[]` | `{ko, orig, year, where?, status}` |
| `ideas[]` | 핵심 생각 2~3개(쉬운 한국어 한 줄씩) |
| `citations[]` | 이 게임 문항에서 쓰는 근거: `{id, items[], claim, loc, status, note?}` — `id`가 Judgment의 `fact`와 맞물림 |
| `anecdotes[]` | `{text, status, src}` — W8·W9 '인간적인 사실 하나'에 쓸 수 있는 것 |
| `avoid[]` | Argon이 쓰면 안 되는 오해·가짜 명언: `{text, why}` |
| `uncertain[]` | 확인 못 한 것(쓰지 말 것) |

`status` 값: `"verified"`(이번 작업에서 원문·1차 자료로 확인) / `"standard"`(표준 연구서·교재 수준에서 확정적인 사실, 원문 쪽수는 이번에 안 봄) / `"uncertain"`(쓰지 않음).

`Stat`: `{label, value, n, who, src, url, status, caveat}` — 화면 문구는 반드시 `src`를 같이 보여 준다.

---

## 6. 글 모듈 `Module` (Argon 출력 단위)

계획서 O1·7.1.7 형식 그대로다.

```json
{ "id": "scene.c1-1.A.kid", "mode": "kid", "slot": "scene",
  "cond": { "item": "c1-1", "choice": "A" }, "text": "" }
```

| 필드 | 형 | 설명 |
|---|---|---|
| `id` | string | 7절 키 체계 |
| `mode` | `"kid"`\|`"adult"`\|`"both"`\|`"teacher"` | |
| `slot` | string | 화면 슬롯 이름(7절 표의 '슬롯') |
| `cond` | Cond \| null | 이 모듈을 고르는 조건(9절). null = 그 슬롯의 기본 모듈 |
| `prio` [추가] | int | 같은 슬롯에 조건이 둘 이상 맞을 때 큰 값 우선. 없으면 0. 계획서 "표의 위쪽 규칙 우선"을 숫자로 바꾼 것 |
| `text` | string | 글. 변수·조사 표기는 10절 |
| `len` [추가, 템플릿 전용] | string | 목표 분량(예: `"70~110자"`) |
| `memo` [추가, 템플릿 전용] | string | Argon용 메모. H6가 끼워 넣을 때 `len`, `memo`는 버린다 |

Argon은 `text`만 채운다. `id`, `mode`, `slot`, `cond`는 바꾸지 않는다.

---

## 7. texts 키 체계 (전체)

| 키 패턴 | 슬롯 | 글 번호 | 모드 | 조건 | 배치 |
|---|---|---|---|---|---|
| `intro.{mode}` | `intro` | W1 | kid/adult | null | 1장 |
| `open.ch{n}.base.{mode}` | `open.base` | W2 | kid/adult | `{ch:n}` | 그 장 |
| `open.ch2.route.{star\|moon}.{mode}` | `open.route` | W2 | kid/adult | `{route}` | 2장 |
| `open.ch{n}.bridge.{prevPattern}.{mode}` (n=2~5) | `open.bridge` | W3 | kid/adult | `{prevPattern}` | 그 장(n) |
| `scene.{itemId}.{A\|B\|C\|D\|H}.{mode}` | `scene` | W4 | kid/adult | `{item, choice}` | 그 장 |
| `station.ch{n}.{pattern}.{mode}` | `station.comfort` | W5 | kid/adult | `{pattern}` | 그 장 |
| `cb.{CBn}.{variant}.{mode}` | `cb` | W14 | kid/adult | 콜백 조건 | 콜백이 나오는 곳의 배치 |
| `ride.{itemId}.{choice}.{both\|kid\|adult}` | `ride` | W7 | both 또는 모드 | `{item, choice}` | 문항이 있는 장 |
| `ride.hes.{mode}` | `ride` | W7 | kid/adult | `{choice:"H"}` | 엔딩 |
| `ending.base.{mode}` / `ending.branch.{branch}.{mode}` | `ending.*` | W6 | | `{branch}` | 엔딩 |
| `ending.dalbi.{dalbi\|five\|hes}.{mode}` | `ending.dalbi` | W14(CB6) | | | 엔딩 |
| `regrab.{screen\|keep\|ch1..ch5}.{mode}` | `regrab` | W15 | | | 엔딩 |
| `person.{who}.{mode}` / `person.{who}.both` | `person` | W8 | | | 결과 |
| `result.{typeId}.{good\|careful\|tired\|notalone\|line}.{mode}` | `result.body` | W9 | | `{p1}` | 결과 |
| `result.second.{who}.{mode}` / `result.link.{same\|near\|far}.{mode}` | `result.second` / `result.link` | W10 | | `{p2}` / `{rel}` | 결과 |
| `result.piaget.{het\|trans\|auto\|few}.{mode}` 외 W11 | `result.piaget` | W11 | | `{piaget}` | 결과 |
| `result.hes.{none\|some\|many}.{mode}`, `result.piagetHes.{piaget}.{hesBand}.{mode}` | `result.hes` | W12 | | | 결과 |
| `result.last.{branch}.{mode}`, `result.close.{who}.{mode}` | `result.last` | W13 | | | 결과 |
| `teacher.ch{n}.q{1..3}` / `teacher.guide.*` | `teacher` | W16 | teacher | | 그 장 / 결과 |

`typeId`는 철학자 id 10개 + 특별 결과 `"drawing"`('아직 그리는 중') [추가 이름].

Opus가 장 파일 `ui`에 쓰는 문구(모듈 아님): 장 제목, 중간 정거장의 '가장 오래 머문 갈림길' 템플릿, 피아제 해설 한 줄, 달비 문항 시작 한마디(`lead`).

---

## 8. 콜백 규칙 `callbacks.json`

```json
{ "id": "CB1", "prio": 1,
  "where": { "slot": "station.cb", "ch": 1 },
  "when": { "all": [ { "answered": ["c1-1", "c1-2"] },
                     { "differ": ["c1-1", "c1-2"] } ] },
  "variants": [
    { "key": "pullNotPush", "when": { "pick": { "c1-1": "A", "c1-2": "B" } } },
    { "key": "pushNotPull", "when": { "pick": { "c1-1": "B", "c1-2": "A" } } } ],
  "text": "cb.CB1.{variant}.{mode}" }
```

- 한 화면 최대 1개, 한 판 최대 6개(엔딩 제외), 같은 콜백 1회. 우선순위는 `prio` 작은 번호 = 먼저(계획서 '번호 순'). 
- `where.slot` 값: `station.cb`, `open.cb`, `item.lead`(상황 도입 한 줄, c4-5·c5-6), `item.after`(철학자 화면 아래, c4-5), `ending.*`, `result.piaget`.
- 변형 키(1장 이후 배치에서 확정): CB1 `pullNotPush|pushNotPull`, CB2 `pair`, CB3 `liedThenBlunt|truthThenSoft`, CB4 `brake`, CB5 `teaser`, CB6 `dalbi|five|hes`, CB7 `changed|kept`, CB8 `palm`(어린이)·`self`(어른), CB9 `cupThenLuck`.

---

## 9. 조건 표현식 `Cond`

```
Cond := null                          // 기본 모듈
      | { 키: 값 | [값, …], … }       // 모든 키 AND, 배열은 OR
      | { "all": [Cond…] } | { "any": [Cond…] } | { "not": Cond }
```

| 키 | 값 | 뜻 |
|---|---|---|
| `ch` | 1~5 | 장 |
| `item`, `choice` | 문항 id, `A~D`/`H` | 결과 장면·동승자 대사 |
| `pattern` | star/moon/lamp/pause | 이번 장 패턴(4.5) |
| `prevPattern` | 〃 | 앞 장 패턴 |
| `route` | star/moon | 2장 루트 |
| `branch` | star/moon/lamp/pause | 엔딩 갈래 |
| `p1`, `p2` | 철학자 id / `"drawing"` | 1·2위 |
| `rel` | same/near/far | 1·2위 묶음 관계 |
| `piaget` | het/trans/auto/few | 피아제 판정(`few` = 응답 가중치 6 미만) |
| `hesBand` [추가 이름] | none/some/many | 망설임 0회 / 1~5회 / 6회 이상(쉼표 엔딩 기준 6과 맞춤. O5에서 확정) |
| `pick` | {문항id: 선택 \| [선택…]} | 특정 문항의 선택 |
| `answered` | [문항id…] | 모두 H가 아닌 답 |
| `differ` | [문항id, 문항id] | 두 문항의 선택 키가 다름(둘 다 H 아님) |
| `hesIn` | {ch: n, min: k} | 그 장 망설임 k개 이상(CB4) |
| `regrab` | none/ch1~ch5 | 다시 고르기에서 바꾼 장 |

---

## 10. 변수와 조사

변수(계획서 4.12.3-6): `{nick}` `{p1}` `{p2}` `{itemTitle}` `{myChoice}` `{tokSaved}` `{tokOther}` `{hesCount}` `{longestItem}` `{regrabItem}`.
- 변수가 비면 **그 문장을 통째로** 뺀다(문장 경계 = `.`, `?`, `!`, `"` 닫힘 뒤 공백).

조사 표기 [추가 — 계획서의 josa()를 글 안에서 부르는 방식]: `{변수|조사}`. 조사는 받침 있는 쪽 형태로 적는다.

| 표기 | 받침 있음 / 없음 | 예 |
|---|---|---|
| `{p1\|이}` | 이 / 가 | 칸트가, 벤담이 |
| `{p1\|은}` | 은 / 는 | |
| `{p1\|을}` | 을 / 를 | |
| `{p1\|과}` | 과 / 와 | |
| `{p1\|으로}` | 으로 / 로 (ㄹ받침은 로) | |
| `{nick\|아}` | 아 / 야 | 부를 때 |
| `{p1\|이에요}` | 이에요 / 예요 | |
| `{p1\|이랑}` | 이랑 / 랑 | |

숫자로 끝나는 값(예: `컵 15개`)은 마지막 글자 기준, 영문·기호로 끝나면 '이/가' 쪽 기본값(받침 있음)으로 처리.

---

## 11. 저장·코드에서 쓰는 선택 값

- `choices[itemId]` = `"A"|"B"|"C"|"D"|"H"`. 장 코드 2비트: 시간제한 문항 `A0 B1 C2 H3`, 대합실 문항 `A0 B1 C2 D3`(대합실에는 H가 없음). 
- `reasons[itemId]` = 1~6(콜버그 단계 번호). 3비트.
- localStorage 형식은 계획서 4.11 그대로(`mdg_v1`).

---

## 12. 자동 생성·검사 규칙(H1·H6용)

1. 결과 장면 키 = 모든 장 파일에서 `for mode, for item in items[mode]: for key in choices (+H if timed)` → `scene.{id}.{key}.{mode}`. 1장은 어린이 27·어른 29.
2. `Judgment.fact`가 `facts.json`에 없으면 오류. `tag:"work"`인데 해당 citation `status`가 `uncertain`이면 오류.
3. 어린이 `situation` 문장이 36자를 넘거나 한 화면 4문장 이상이면 경고.
4. 모든 문자열에 7.1.6 금지어 검사(H4).
