# 그림 추가 요청 (세로 조각 c1-1 뒤, Opus → 메인 세션/Argon)

모든 요청 앞에 기획서 7.1 '세트 공통 그림체 문장', 스프라이트는 끝에 '스프라이트 꼬리 문장'(#FF00FF 배경)을 붙인다.
필드용은 일꾼(tok_worker1)과 같은 밀도로 줄여 쓴다(`02_build/game/tools/make_art.py`의 `half()`).

| 우선 | 파일 | 용도 | 지금 대신 쓰는 것 | 프롬프트(영어, 공통 문장 뒤) |
|---|---|---|---|---|
| 1 | ttor_side | 타이틀·도입 승강장에 또르 옆모습(대기 2·달림 2) | 없음(승강장에 기관사·달비만) | Side view of the same small friendly railway handcart Ttor (navy body, orange stripe, round brass headlamp at the front, a lantern hanging at the back), the young apprentice driver sitting inside facing right: oversized navy cap with cream band, moss-green scarf. Wheels resting on an invisible rail line. Draw as a 64×40 pixel sprite enlarged 24×. |
| 2 | ttor_top_diag | 옆 갈래(2:1 사선)로 달리는 또르 위 시점 | 위 시점 그림을 줄 밀기로 기울임 | Same cart as the reference (top-down 3/4 view from behind), now angled up-right along a 2:1 diagonal track, rails not drawn. 32×32 pixel sprite enlarged 32×. |
| 3 | tok_worker1_react / tok_worker2_react | 결과 장면 반응 동작(헤드폰 벗기 / 턱끈 고쳐 매기) | 2px 깡충 움직임 | Same worker as the reference, same body and colors, now lifting the headphones off one ear with a gloved hand, relaxed face. (2: same hard-hat worker tightening the chin strap with both hands.) 24×32 enlarged 32×. |
| 4 | dalbi_field_walk | 달비 걷기 좌 2프레임(도입에서 걸어 들어옴) | 대기 그림을 미끄러뜨림 | Same Dalbi as the reference, walking to the left in 3/4 view, lantern swinging slightly, frame A (left foot forward) / frame B (right foot forward). 24×32 enlarged 32×. |
| 5 | lever_tilt | 레버 왼·오른 기울임 | 바로 선 그림을 줄 밀기로 기울임(동작은 됨) | Same ground-frame lever as the reference, the handle pulled over to the RIGHT at about 30 degrees (and a second image to the LEFT). Keep the base identical. No shadow on the background. 16×24 enlarged 32×. |
| 6 | set_trackside 소품 | 들판 덤불·들꽃·돌·둥근 나무(기획 [4] ⑤~⑧) | 코드로 찍은 작은 덤불·꽃·돌 | 기획서 7.2 [4] 문장 그대로 |
| 7 | badges_phil | 철학자 배지(풋 깃펜, 톰슨 선로, 벤담 저울, 칸트 별 나침반 …) | 코드로 그린 놋쇠 메달 + 7×7 상징 | 기획서 7.2 [17] 문장 그대로 |
| 8 | logo_plate | 타이틀 로고 판 | 코드로 그린 나무 판 + 사슬 | 기획서 7.2 [2] 문장 그대로 |

참고: lever.jpg 바닥 그림자의 자홍 번짐(124,52,112)은 `make_art.py`에서 지웠다.
