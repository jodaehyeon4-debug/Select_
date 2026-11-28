# usage: python3 make_ch_prompt.py <ch 3|4|5>  -> writes /mnt/user-data/outputs/agy4/neon_ch{n}_{kid,adult}.md
import sys
n=int(sys.argv[1]); R='/home/claude/pipeline/moral-dilemma/'
brief=open(R+'02_build/script/prompts/neon_story_brief.md').read().split('\n')
plan=open(R+'01_plan_v4_story.md').read().split('\n')
def sec(lines,start_pat,stop_prefix):
    i=next(k for k,l in enumerate(lines) if l.startswith(start_pat))
    j=next((k for k in range(i+1,len(lines)) if any(lines[k].startswith(p) for p in stop_prefix)),len(lines))
    return '\n'.join(lines[i:j])
facts=sec(brief,f'### {n}장',['### ','## '])
dev=sec(plan,f'#### 4.4.{n}',['#### ','### ','## '])
order=sec(plan,f'#### 4.5.{n}',['#### ','### ','## '])
bible=open(R+'02_build/script/neon/bible_v5.md').read()
rub=open(R+'02_build/script/prompts/feedback_rubric.md').read().split('### K.')[1]
prev={3:'ch2',4:'ch3',5:'ch4'}[n]
extra={3:"- 장 끝 `ch3.station.exit`과 3→4 현실 묶음(바이블 7.3 안 B): `real.b34.seal`(CD를 서랍 양말 밑에 숨김), `real.b34.school`(목요일 갈등 3단계 침묵), `real.b34.kitchen`(저녁 부엌 문틈 엄마 통화 목격), `real.b34.unseal`(밤에 CD를 다시 꺼냄), 끝에 `[컷신: cut.4]`. 3장 동행: 오춘자 할머니(저울리역 계량원). 가운데 = 수평(세 번째 길).",
       4:"- 장 끝 `ch4.station.exit`과 4→5 현실 묶음(바이블 7.4 안 C): `real.b45.end`(종소리와 함께 금요일로 점프), `real.b45.school`(갈등 4단계 폭발), 그 사이 `[컷신: cut.5]`(눈길 — 연출은 바이블 14.5대로, 대본에는 위치와 속마음 2줄만), `real.b45.alley_mom`(골목 가로등 아래 엄마와 화해), `real.b45.night`(수첩을 「돌아보기 수첩」으로, 스스로 5장 켜기). 4장 동행: 박시우(8살, 정전 마을에서 집을 찾는 아이).",
       5:"- 5장 끝 클라이맥스(바이블 8.1: 관리소 40년 땜질 도면 → '다시 고를 수 있다면' 되감기 체험 → 노 소장의 행동과 주인공의 자기 발견) `climax.ch5.*`, `[컷신: cut.6]`, 현실 엔딩 `real.end.1`, `real.end.2`(오래뜰 재방문), `real.end.3`(재민·서윤과 솔직한 대화·전지 고치기), `real.end.4.star/moon/lamp/rest`(4갈래). 5장 마지막 갈림길 c5-7은 노 소장과 다섯 손님(바이블)."}[n]
for mode,L,Rr in [('kid','어린이판','서술 해요체, 대화창 한 줄 20자 안팎, 어린이 수위("크게 다쳐요")'),('adult','어른판','서술 한다체, 한 줄 25자 안팎, 어른 수위(목숨을 잃는다), [성] 표시 문항은 어른판 내용, 바이블 13절 어른판 차이표대로')]:
    ex=open(R+f'02_build/script/neon/{prev}_{mode}.md').read()[:5000]
    p=f"""IMPORTANT — TOOL RULES FOR THIS JOB (READ FIRST): You already have the whole task in this file. Your FIRST and ONLY tool call must be the file WRITE tool to create `02_build/script/neon/ch{n}_{mode}.md`. Never call list/search/command tools. Then reply "완료" with a 3-line summary.

# 과제: {n}장 대본(게임 속) + 장 뒤 현실 대본 — {L}

너는 승인된 바이블 v5(첨부 1)를 쓴 작가다. 앞 장 대본은 확정됐다(문체 견본: 첨부 2). 이제 **{n}장 전체**와 그 뒤 현실 묶음을 쓴다.

## 제작자 결정 (중요)
- 수업용 아님: 분량 제한 없음, 이야기·인물 비중을 넉넉히(바이블 쪽수의 약 1.5배까지). 대화창 1쪽 2줄, 짧은 문장, 연속 3쪽 넘으면 [화면] 움직임.
- 이 게임은 Katana Zero 풍 도트 애니메이션 연출 게임이다: 캐릭터와 물건이 움직여 감정이 드러난다. [화면] 줄에 인물의 동작·표정·물건의 움직임·감정 아이콘(실타래=복잡, ?, !, …, 땀, 한숨, 반짝, 먹구름 등)을 구체적으로 적어라. 노 소장과 동행 인물은 화면에 함께 있다.
- 플레이어가 직접 하는 체험을 장면마다 1개 이상 `[체험: …]`으로 표시(예: 선택지 — 고른 쪽과 상관없이 이야기는 억지로 한 방향으로 흘러가는 연출 포함, 길게 누르기, 연타, 물건 골라 보기).

## 규칙
{Rr}. 위·아래·가운데만(좌우 금지). 시간 초과면 광차가 한 뼘 앞에서 서고 문제는 그대로(공짜 탈출 금지). 다친 직후 농담·음식·들뜬 말 금지(조용한 사실 하나로). 서술에서 '너/당신' 금지. 철학자 대사 금지, 조사 숫자 지어내기 금지, 피아제 비진단, 감정 이름 대신 손·발·물건·대사, 설교 금지. 묻는 말은 짧은 질문형.
대합실(피아제) 카드 규칙:{rub}

## {n}장 문항 사실 (바꾸지 말 것)
{facts}

## 장치
{dev}

## 화면 순서·카드 배치
{order}

## 써야 할 조각 (각 `## 키`, 맨 위 `> [배경] ...`)
- `open.ch{n}` 장 열기(앞 장 현실 끝에서 이어져 모니터 줌인, 동행 인물 첫 등장, 장치 소개)
- 문항마다 `sit.<id>`(+[묻는 말]), `card.<id>.<A|B|C>`(`제목 | 결과`), `scene.<id>.<A|B|C|H>`, `ride.<id>.<A|B>`(사람 있는 선로 문항만, 조용히 오르기). id는 화면 순서 표의 id 그대로.
- `beat.ch{n}.mid` 중간 사건(바이블 7절 해당 장), 대합실 이야기(바이블)
- `rewind.ch{n}.A/B/H` 간이역 되감기, `station.ch{n}.star/moon/lamp/pause`
{extra}

맨 끝 '스스로 점검'(좌우 0, 높임 섞기 0, 게임 용어 0, 같은 끝맺음 3회 이하, 장치 뜻 맞음, 대합실 카드 규칙, [체험] 개수).

---
# 첨부 1: 바이블 v5
{bible}

---
# 첨부 2: 앞 장 확정 대본 앞부분 (문체 견본)
{ex}
"""
    open(f'/mnt/user-data/outputs/agy4/neon_ch{n}_{mode}.md','w').write(p); print(mode,len(p))
