# usage: make_review_prompt.py <ch> <mode>  -> /mnt/user-data/outputs/agy4/neon_rev_ch{n}_{mode}.md
import sys
n,mode=sys.argv[1],sys.argv[2]; R='/home/claude/pipeline/moral-dilemma/'
rub=open(R+'02_build/script/prompts/feedback_rubric.md').read()
L='어린이판(해요체 서술, 한 줄 20자 안팎, "크게 다쳐요" 수위)' if mode=='kid' else '어른판(한다체 서술, 한 줄 25자 안팎, 어른 수위)'
p=f"""IMPORTANT — TOOL RULES: Use ONLY the file read tool to open `02_build/script/neon/ch{n}_{mode}.md` and `02_build/script/neon/bible_v5.md`, and ONLY the file write tool to create `02_build/script/neon/ch{n}_{mode}_v2.md` (전체 수정본) and `02_build/script/neon/ch{n}_{mode}_review.md` (검수 기록). Never call list/search/command tools. Then reply "완료" with counts of 고침 per category.

# 과제: {n}장 {L} 대사 철저 검수 + 수정본

너는 이 게임의 **대사 검수 책임자**다(작가와 다른 눈). 제작자가 "대사 검수는 Neon이 철저하게"라고 맡겼다. `ch{n}_{mode}.md` 전체를 한 줄도 빠짐없이 소리 내어 읽듯 검수하고, 고친 전체본 `ch{n}_{mode}_v2.md`를 쓴다. 키·순서·형식(`## 키`, `> [배경]`, `[화면]`, `[n쪽]`, `[묻는 말]`, `[체험: …]`, card `제목 | 결과`)은 그대로 둔다. 문항 사실(인원·선택지·위아래 배치)은 절대 바꾸지 않는다.

## 특히 볼 것
1. 비문·번역투·AI 티(과장 수식, "~의 여정", "진정한", 쓸데없는 의성어 남발, 같은 문장 틀 반복) — 짧고 자연스러운 한국어로.
2. 어린이가 한 번에 알아듣는가(어려운 낱말, 한 문장 두 정보, 비유 겹침).
3. 높임 섞기 0, 서술의 '너/당신' 0, 좌우 표기 0(위·아래·가운데만), 게임 용어 0.
4. 결과 장면 첫 줄에 무슨 일이 일어났는지 분명한가. 다친 직후 농담·음식·들뜬 말 0. 시간 초과는 문제 그대로 남음(공짜 탈출 금지).
5. 인물 목소리 구분(노 소장: 짧고 사소한 것 챙김, 평가 안 함 / 동행 인물 말버릇 / 주인공: '그랬더라면' 버릇이 장이 갈수록 변함 — 바이블 3.4).
6. 감정은 이름 대신 손·발·물건·대사로. 설교·교훈 마무리 0.
7. 대합실 카드: 제목만 봐도 이야기(누가·무엇을 하려다·무슨 일), 질문형 안내.
8. [화면] 연출이 Katana Zero 풍으로 살아 있는가(인물 동작·감정 아이콘·물건 움직임) — 밋밋하면 보강. [체험]이 억지스럽거나 지나치게 많으면 정리(장면당 0~2개).
9. 대화창 1쪽 2줄·줄 길이 지키기, 연속 3쪽 넘으면 [화면] 움직임.

## 편집 기준표 (참고)
{rub}

검수 기록 파일에는 고친 곳을 [키] 원문 → 수정문 (이유) 형식으로 모두 적고, 맨 끝에 남은 고민 3개 이하.
"""
open(f'/mnt/user-data/outputs/agy4/neon_rev_ch{n}_{mode}.md','w').write(p); print(len(p))
