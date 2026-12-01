# 인계 — 「선택: 마음이 머무는 갈래」 (11/29 15:30)
- 작업 폴더: /home/claude/pipeline/moral-dilemma (집컴 agy: C:\Users\PC\Documents\agy작업\moral-dilemma), GitHub jodaehyeon4-debug/Select_ (main 3f77c78), 게임 아티팩트 d90e9bb7… 1795933758-64f2, 연출 927f8baa… 1795933760-a753. 진행 기록은 RUNBOOK_overnight.md 맨 아래.
- 빌드: cd 02_build/game && node build_dir.js && node build_px.js → python3 /tmp/con.py(없으면 playwright로 MDG_TEST 확인) → pub/ 복사 → publish_files. GitHub는 tar 복사 후 git push(push.negotiate=true).
## 끝난 것
- 철학자 초상 = 맨 처음 일러스트(images/px/phil_face_v1·phil_argue_v1, 80×90, flow.js PW/PH 40×45, face_crop C=64).
- 대사: 본편 대본은 parse_script.py가 *_r3 > *_r2 > 원본 순으로 읽음. 컷신 문자열은 dir_kid_r.md(121줄)·dir_adult_r.md(77줄) 반영 완료. 규칙 prompts/neon_review2_rule.md(아이 말투 절, 재민 '사촌 배웅' 고정).
## 남은 것
1. 철학자 12명 새 초상(plato king leguin kohlberg nozick nagel williams ross jonas greene duke_she thomson): Higgsfield nano_banana_pro 무료 무제한(사용자 승인), 프롬프트 prompts/philgen.json, 참고 media kant 37c7e024-de8e-44a0-a081-eaeb822bcf30 / mill 4d935b97-2028-4f85-be72-728ac76657d7 / sartre 24ce83b7-4aa7-4619-8083-438bba3d27fd / gilligan eee8345b-8b67-4b46-a2ac-90670ddd9baf. 제출된 job 688d8bf9(plato)·b58f4462(king)·b5574aed(leguin)이 계속 waiting. 결과 → pixfix(--key auto --outline 28색) → 80×90 아래 가운데, 기존 13명 머리 크기 맞춤 → phil_face_v1/<id>.png → 빌드·도감(MDG_TEST.dexTest) 확인. 샌드박스는 upload.higgsfield.ai 차단 → 참고 이미지는 GitHub raw URL을 media_import_url로.
2. 대사 바뀐 뒤 화면 넘침 실제 플레이 점검(30여 줄이 4~10자 길어짐; 대화창은 자동 줄바꿈).
3. 선택: 결과물 구글드라이브 'Claude 작업물' 업로드.
