# 장 코드 시험

- 1장 데이터: data/chapter1.json, 2~5장: 계획서 뼈대
- 30개 중 통과 30개
- 무작위 한 글자 오타 1000회 중 검출 1000회

| 결과 | 시험 | 내용 |
|---|---|---|
| 통과 | 왕복 복원 1 (kid/star) | 46H0 460 / 80M5 0AS / CC0A RQ5 / G3S4 PAH / M98D 8E6H |
| 통과 | 왕복 복원 2 (adult/moon) | 72HP G6M / B0GJ 4BY / FVH5 16S / K19T 1N2 / P005 KPA8 |
| 통과 | 왕복 복원 3 (kid/star) | 4838 R62 / 8YN0 R2N / CD3V 9QB / G8M3 A0C / MS69 GQT4 |
| 통과 | 왕복 복원 4 (adult/moon) | 72N8 MBT / B650 M6E / F10D 1R4 / KH23 2PV / P181 AJHV |
| 통과 | 왕복 복원 5 (kid/star) | 4AG1 800 / 89GC 49T / CKC6 PFA / GK02 1RR / MM2C GM48 |
| 통과 | 왕복 복원 6 (adult/star) | 680V 07J / A3ME R7Q / E21D 2E5 / J3P5 9YE / QMEA JDBG |
| 통과 | 길이: 1~4장 7자, 5장 8자 | 47H94CT,8BG885S,C10A8GT,G842TMT,N129054F |
| 통과 | 글자: Crockford(I·L·O·U 없음) |  |
| 통과 | 오타 1(1장 1번째) | check |
| 통과 | 오타 2(2장 4번째) | check |
| 통과 | 오타 3(3장 7번째) | check |
| 통과 | 오타 4(4장 3번째) | check |
| 통과 | 오타 5(5장 5번째) | check |
| 통과 | 이웃 글자 바꿈 1 | check |
| 통과 | 이웃 글자 바꿈 2 | check |
| 통과 | 이웃 글자 바꿈 3 | check |
| 통과 | O→0 자동 교정 | 47H94CT |
| 통과 | 소문자 허용 |  |
| 통과 | 띄어쓰기·붙임표 허용 |  |
| 통과 | I·L→1 교정 |  |
| 통과 | 순서 틀림(2장 코드를 1칸에) | [{"slot":0,"err":"order","got":2},{"slot":1,"err":"order","got":1}] |
| 통과 | 어린이·어른 섞임 | [{"slot":1,"err":"mode"}] |
| 통과 | 루트 섞임(다른 판의 2장) | [{"slot":0,"err":"route"}] |
| 통과 | 중간 칸 빔 → 오류 | [{"slot":1,"err":"order"}] |
| 통과 | 너무 짧음 |  |
| 통과 | 쓸 수 없는 글자(#) |  |
| 통과 | 빈 코드 |  |
| 통과 | 1장만 복원 → chapterDone 1, 루트 유지 |  |
| 통과 | 붙여넣기 추출(종합 36자·띄어쓰기) | [["47H94CT","8BG885S","C10A8GT","G842TMT","N129054F"],["47H94CT"]] |
| 통과 | 전부 망설임 판 복원 → 결과 같음 |  |
