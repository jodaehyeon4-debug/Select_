# 연출 엔진(Director) 장면 쓰는 법 — DSL v1

장면 하나 = JS 파일 하나(`src/px/director/scenes/<이름>.js`). `Director.scenes['dir.<이름>'] = ctx => ({...})` 로 등록.
예시 전체: `scenes/shop_enter.js`. 화면은 늘 움직이고, 대사는 그 위에 얹는 한 요소입니다.

## 1. 장면 틀
```js
{ id: 'dir.shop_enter', next: 'real.pro.3', start: 'ex',
  stages: { ex: {...}, in: {...} },          // 장면 단(배경 묶음)
  actors: { hero: {sheet:'hero', stage:'ex', x:-26, dir:1, anim:'walk_sad', z:10}, owner: {...} },
  tick(S, api) {},                            // (선택) 매 칸 부름 — 그림 칸에 소리 맞추기 등
  beats: [ ... ] }                            // 위에서 아래로 차례로
```
- 좌표: 월드 픽셀, 높이 192, 발 줄 `floor`(보통 150). x 는 오른쪽으로 커짐. `dir` 1 = 오른쪽 보기, -1 = 뒤집기.
- 장면 단: `w`(월드 폭) `floor` `layers:[{img, par, front}]`(par 0.12 하늘 ~ 1 본 겹 ~ 1.3 앞 실루엣) `props` `lights` `beams` `bulbs` `leaves`(낙엽 확률) `birds` `ambient`('wind'|'room') `wood`(나무 바닥 발소리) `vignette`(0~1).
  - `props: {door: {sheet:'prop_door', x, y(왼쪽 위), z, anim:'loop', fps, range:[0,4], tick}}`
  - `lights: [{x, y, r, a, k, col, on, pulse, dot}]` — 띠 3겹 빛 웅덩이. 비트에서 `light:{i, on, flicker:ms, a}`.
  - `beams: [{x0,x1(위 변), x0b,x1b(아래 변), y0,y1, a, dust:개수}]` — 창 빛줄기 + 그 안을 떠다니는 먼지.
  - `bulbs: [{x, y(천장), len, per, base, ph}]` — 매달린 전구(바람 `gust` 에 더 흔들림).

## 2. 비트(beat) — 한 칸의 열쇠들을 동시에 실행, 막는 것이 끝나면 다음 칸
| 열쇠 | 뜻 | 막음? |
|---|---|---|
| `wait: 600` | ms 기다림 | 막음 |
| `hero: 'look_up'` (배우 id: 애니 이름) | 애니 바꾸기(고리) | 안 막음 |
| `actor: {id, walk:{to, speed, anim, then, keepDir, nowait}}` | 목표 x까지 가감속 걷기(발소리 자동). `keepDir` = 뒷걸음 | 막음(nowait 면 안 막음) |
| `actor: {id, play:'cough', times:2, hold, then}` | 한 번(또는 times 번) 재생하고 기다림 | 막음 |
| `actor: {id, x, face:-1, anim, stage, show, z}` | 바로 놓기·뒤집기 | 안 막음 |
| `emote: {who, icon, ms, side, dy}` | 머리 위 감정 아이콘(튀어 오름·흔들림·사라짐) | 안 막음 |
| `say: {who, text, mono\|think, input, ms, cps, shake, talk, after}` | 아래 3절 | 막음 |
| `cam: {follow:'hero', lead, k}` | 배우 따라가기(null = 멈춤) | 안 막음 |
| `cam: {pan:{to\|actor, off, ms, ease, nowait}}` | 카메라 팬(ease: io·sine·out·in·lin) | 막음 |
| `cam: {zoom:{lv:1\|2, at:'hero'\|{x,y}}}` / `cam:{zoom:0}` | 정수 배율 줌(기기 배율 s→s+1→s+2, 칸은 늘 정사각형) | 안 막음 |
| `cam: {punch:{lv, ms, at}}` | 잠깐 줌인(두둥) | 안 막음 |
| `cam: {shake:{amp, ms}}` · `cam:{dark:0.55, darkMs, darkR}` | 흔들림 · 가장자리 어둡게(강조) | 안 막음 |
| `letterbox: true\|false\|칸수` | 영화 띠 슬라이드(가로 18칸) | 안 막음 |
| `trans: {type:'iris'\|'wipe'\|'fade', out:true\|false, ms, at\|x,y}` | 닫기(out) / 열기 | 막음 |
| `sfx: 'creak'` 또는 `['bell','thump']` | 효과음 | — |
| `music: {play:'calm', fade}` · `{stop:true}` | 음악 크로스페이드(audio.js) | — |
| `ambient: 'wind'\|'room'\|null` | 배경 소리 | — |
| `prop: {id, play:'once'\|'loop'\|'ring', fps, ms, frame, show, x, y}` | 소품 애니(문 끼익 = once, 종 = ring) | 안 막음 |
| `burst: {kind:'dust'\|'spark', x, y, n}` · `gust: 0.6` · `flash: 0.3` · `leaves: 0.01` | 입자·바람·번쩍 | 안 막음 |
| `stage: 'in'` | 장면 단 바꾸기(카메라·입자 초기화) | — |
| `choice: {id, prompt, items:[{label, value}]}` | **선택지**(키 ←→/↑↓ + Space, 탭 = 바로 고름, 터치는 첫 탭 = 커서). 고른 값 → `vars[id]` | 막음 |
| `branch: 'id', cases: {값: [비트…], default: [...]}` | 고른 값의 비트들을 돌고 **다음 비트로 합류**(강제 합류 = 두 갈래 끝에 같은 비트를 둠) | 막음 |
| `if: {id: 값}` (다른 열쇠와 같이) | 조건이 맞을 때만 이 칸 실행 | — |
| `set: {id: 값}` | 값 직접 기록 | — |
| `hold: {label, ms, decay, at:{x,y}\|{actor}, onProgress:(k,S,api)=>{}}` | **길게 누르기** 체험: 누르는 동안 k 0→1(떼면 decay 로 줄어듦), 다 차면 다음. 장면 건너뛰기와 겹치지 않음 | 막음 |
| `mash: {label, n, at, onHit:(i,S,api)=>{}}` | **연타** 체험: n 번 누르면 다음. 누를 때마다 onHit | 막음 |
| `beam: {i, a}` | 빛줄기 세기 바꾸기(a:0 = 꺼짐) | 안 막음 |
| `mosaic: n` / `{to, ms}` | 픽셀이 굵어지는 전환(n칸 = 한 칸, cut.1) | ms 있으면 막음 |
| `devFrame: 0~1` / `{to, ms}` | 게임 기기 테두리(짙은 남색 + 위 구석 시계 표시등) 인셋·물러남 | ms 있으면 막음 |
| `tilt: deg` / `{to, ms, pivot}` | 바닥이 저울판처럼 기울기(칸 단위 세로 밀기 — 회전 대신, cut.3) | ms 있으면 막음 |
| `tint: {col, a, ms}` | 장면 전체 색 덮기(달빛 청록·회상 남색) | ms 있으면 막음 |
| `caption: '[수요일 오후 · 5학년 교실]'` / `{text, ms}` | 장면 표식(위쪽 가운데, 나타났다 사라짐) | 안 막음 |
| `phone: true\|false` + `say: {phone:true, name, me, text}` | 화면 속 휴대폰 메신저(어른판 윤 팀장) — 말풍선 한 줄씩 플레이어가 넘김 | say 는 막음 |
| `actor: {id, sheet:'hero_d', y:138}` | 그림 시트 바꾸기(기관사 모자가 씌워짐 등) · 발 높이(승강장 위·침대 위, null = 바닥) | 안 막음 |
| `call: (S, api) => {}` | 직접 코드(고양이 뛰기 등) | 반환 Promise 면 막음 |
| `until: S => 조건` | 조건이 참이 될 때까지 | 막음 |
| `par: true` | 이 칸의 막는 것들을 기다리지 않음 | — |
| `mark: '2.dudung'` | 이름표(녹화·디버그) | — |
| `end: true` | 끝(건너뛰기 때 여기서 멈춤) | — |

### 2.1 cut.5 에서 더한 것
- 겹 `layers: [{img, par, tile:true}]` — tile 이면 가로로 끝없이 반복(눈길 같은 횡스크롤 추적).
- 단 `stepSfx:'snow_step'`(발소리 바꾸기), `ambient:'blizzard'`(거센 눈보라 바람).
- 비트 `pad:{vol}` / `pad:null` — 낮은 현악 지속음(드론) 켜기·끄기. `muffle: ms` — 바람·드론이 로우패스로 먹먹하게 가라앉으며 꺼짐.
- 효과음 더함: snow_step, piano_low(엇박 저음 3타), clock_wind(낮은 태엽 끼익), watch_tick(맑은 째깍), book_drop, strain(발 빼기), ink_swell.
- 장면이 직접 그리는 연출: `scene.fxBack(c,S,H)`(뒤 겹 다음) · `fxMid`(배우 다음, 앞 겹 전) · `fxTop`(비네트 다음). H = {blit, blitSheet, ghost(흑백 잔상), sheet, view, frameOf, headPos, P}. `scene.tick(S, api)` 와 함께 씀.
- `D.api.tween(ms, fn)`(건너뛰기 때는 바로 끝 값) · `D.api.wait(ms)` · `D.api.hk`(위 H).
- 주인공 애니 더함(어린이 hero · 어른 hero_a 둘 다): walk_snow / walk_snow2(보폭 걷기, 목도리 펄럭) · brace · pull · drop · crouch · curl · curl_look.
- 소품: prop_book_fall(4칸) · prop_shadow_wrap(6단계) · prop_shadow_hand(8칸, 지금은 안 씀 — 손은 장면이 덩굴로 그림) · prop_scale_mini. 배경: bg_snow_far/mid/fg, bg_real_alley_dusk.
- 시험: `director_test.html#cut5` (`#cut5&adult` 어른판).

### 2.2 검수 원칙(dirrev_v2) + 3→4 · 4→5 · 장 열기 · 어른판에서 더한 것
- **줌은 정수 배만**: `cam.zoom` 1단계 = 기본 배율(구도·기준점만 옮김), 2단계 이상 = 기본의 2배. punch 도 같음. (믹셀 금지)
- **광원은 4×4 베이어 디더**(평면 동심원 띠 금지). 장면이 직접 그릴 땐 `H.glow(c, x, y, r, col, a)`.
- **빈 대화창 숨김**: 글자가 한 자라도 나오기 전엔 창을 그리지 않음.
- **풍선 겹침 금지**: 같은 인물의 생각·혼잣말 풍선이 떠 있으면 그 인물의 감정 아이콘은 쉼.
- **'주인공' 호칭**: 해설·속마음 글 속 '주인공(이/가·은/는·을/를·과/와)'은 별명 + 맞는 조사로 바꿔 보여 줌(`D.nickify`). 대본 원문은 그대로 둠.
- **어른판 자동 선택**: `Director.play(id, {mode:'adult'})` → `D.scenes[id + '@adult']` 가 있으면 그것을 재생.
- 실내판 주인공 시트 `hero_in`(목도리·가방 없음, 애니는 hero 와 같음) — 교실 장면에.
- 새 인물 시트: soeun(권소은 29) · siwoo(박시우 26, 본편 축척 규칙) · ocj(오춘자 할머니 34) · yoon(윤 팀장 36). 축척 검사에 모두 포함.
- 새 장면: dir.b34_seal / b34_school / b34_kitchen / b34_unseal / dir.cut4 · dir.b45_end / b45_school / dir.cut5 / b45_alley_mom / b45_night ·
  dir.ch2_open / ch3_open / ch4_open · 어른판 dir.ch1_open@adult, b12_end@adult, b12_morning@adult, b12_school@adult, b12_night@adult, b23_end@adult, b23_school@adult, b23_night@adult.
- 시험 해시: `#b34` `#b45` `#opens` `#cut4` `#cut5` `#adultch`(어른판 1장 시작~2→3) — `#scene=<id>` 도 그대로.
- 다음(next) 표지: dir.cut4 → game:ch4, dir.b45_night → game:ch5, dir.ch2_open → game:ch2, dir.ch3_open → game:ch3, dir.ch4_open → game:ch4,
  dir.b12_night@adult → game:ch2. 연결 순서 예: cut.3 → dir.ch3_open → game:ch3 / cut.4 → dir.ch4_open → game:ch4.

### 2.3 cut.6 · 현실 엔딩 · 어른판 4→5 에서 더한 것
- 겹 `alpha`(0~1): `layers:[{img, par, tile, alpha:0}]` — 비트·tween 에서 `S.stage.layers[i].alpha` 를 바꿔 겹을 서서히 갈아 끼움(cut.6 눈 → 녹은 눈 bg_thaw_*).
- 장면 그림 도구 `H.text(c, 글, x, y, 색)`(1배 손글씨 — 위에서 본 종이에 이름·규칙 적기) · `H.measure(글)`.
- **D.TOP**(scenes/cut6.js) — 위에서 본 책상(전지 bg_paper_top / 회의 출력물 bg_paper_top_a) 공용 연출:
  `TOP.stage(adult)` · `TOP.line(S,id,x0,y0,x1,y1,{g,thick,col})` · `TOP.hand(S,id,사람,'u'|'d',x,y)`(사람 0 주인공·1 재민·2 서윤·3~5 어른판, 'u' 아래에서 / 'd' 위에서 뻗는 손) ·
  `TOP.erase(S,api,선,손,ms)` · `TOP.rub(S,선,손,k)`(hold onProgress 안에서 지우기) · `TOP.draw(...)`(새 선 긋기) · `TOP.text(S,글,x,y)` + `TOP.writeK(S,글,손,k)`(손글씨 진행) · `TOP.fx`(fxMid 에 넣기).
- 엔딩 공용(scenes/end_kid.js): `D.END_ST`(roomM 토요일 아침 방 · genkan 현관 · shopDay 낮 오래뜰 · clsDay 월요일 아침 교실) · `D.END_FX.topFx`(위에서 본 종이 + 펼친 수첩 `S.nbk` + 신발 끈 `S.lace` + 현관문 빛 `S.door`).
- 새 그림: bg_watch_close(5호차 회중시계, 바늘은 장면이 그림) · bg_thaw_far/mid/fg · bg_room_morning_wall/fg · bg_cut1_room_morning · bg_studio_morning · bg_genkan · bg_paper_top(_a) /
  prop_wind_hand(_a)(태엽 쥔 손 4칸) · prop_tophand_u/_d(위에서 본 손 18칸) · prop_pocketwatch · prop_teacup · prop_tangerine · prop_can — `tools/draw_dir_end.py`(밤 방 그림 함수를 아침 팔레트로 다시 그림).
- 검수 반영: 침대 방 왼쪽 위 초록 옷 덩어리 → 벽 고리에 걸린 가는 목도리(bg_bed_wall) · cut.5 줌은 한 방향(발밑 2배 클로즈업 뒤 물러나지 않음).
- 새 장면: dir.cut6(어린이·어른 한 파일, next dir.end_1) · dir.end_1 · end_2 · end_3 · end_4_star / end_4_moon / end_4_lamp / end_4_rest (+ 모두 @adult) ·
  dir.end_4(갈래 고르개: ctx.vars.endBranch) · 어른판 dir.b45_end@adult · b45_school@adult · b45_alley_mom@adult(윤 팀장·캔커피) · b45_night@adult.
- 연결: `for (const id of Director.endSeq(branch)) await Director.play(id, ctx)` — endSeq = [dir.cut6, end_1, end_2, end_3, end_4_<branch>] (branch: star|moon|lamp|rest, 그 밖은 rest).
- 시험 해시: `#cut6` `#end`(`&br=moon` `&adult`) `#adultrest`(어른판 4→5 전체, cut5 포함) · 녹화 뒤처리 `python3 tools/rec_post.py <태그…>` → `<태그>.mp4` + `key_<태그>/`.
- 검수 v3(dirrev_v3) 반영: 말풍선 픽셀 = 장면 기본 배율 `view().B`(줌 2배와 정확히 1:2) · 디더 페이드는 1칸 베이어 16단계(캐시) · cut.6 햇살은 비스듬한 줄기(평면 띠·체커 금지), 눈길 비네트 0 ·
  위에서 본 손은 소매를 화면 끝까지 이어 그림 · 엔딩 4갈래 마지막은 `FINALE`(셋이 고친 전지 앞에 바싹 모여 마주 보고 웃음 + 갈래 물건 하나 + 따뜻한 틴트) · 소품은 손 높이(어린이 y≈131~136)에 — 얼굴 위에 두지 않음 ·
  가게 주인은 계산대 끝(x 298) — 회중시계(prop_pocketwatch 9×11, 받침 위 y 116)를 가리지 않게 · 녹화 키 프레임은 비트 뒤 +14·+40칸(전환 칸 피함).

### 2.4 마무리(어른판 3→4 · cut.4 · 장 열기 · 검수 사소)에서 더한 것
- **어른 주인공 hero_a / hero_ah 애니 더함**(`tools/draw_dir_adults_young.py`, 소품 그림은 `draw_dir_adults.py` 의 item 'lamp'·'cup'):
  hold_lamp(가슴께로 들어 올림 2칸) · lamp_look · lamp_low(늘어뜨려 듦) · **walk_lamp(8칸 보폭 3)** · kneel_lamp · kneel · kneel_push · kneel_take(디스크) ·
  lift_weight(3칸, 팔이 처졌다 올라옴) · hold_weight · walk_cup / tiptoe_cup(8칸 보폭 3) · stand_cup · listen_cup · grip_cup.
- 새 배경(`tools/draw_dir_b34a.py`): bg_pantry_door(목요일 저녁 반쯤 꺼진 사무실 복도 + 손가락 두 마디 열린 탕비실 문, 문 54칸) · bg_cut4_desk_a(검은 수첩 + 닳은 지우개 책상 클로즈업).
- 새 장면(어른판, scenes/b34_adult.js · open_adult.js): dir.b34_seal@adult · b34_school@adult(목요일 회사 사무실) · b34_kitchen@adult(탕비실 문틈 윤 팀장) · b34_unseal@adult · dir.cut4@adult(어린이판 cut.4 를 재사용 — 단 c4wins 로 창 마스크만 바꿈) ·
  dir.ch2_open@adult · ch3_open@adult · ch4_open@adult(게임 속 주인공 = hero_a, 대본 '물건 골라 보기' 체험 = 살펴보기 선택지: 무엇을 골라도 카메라가 그쪽을 2배로 비췄다가 합류).
- cut.4 창 마스크: 장면 단에 `c4wins:[{x,y,w,h}]` 를 주면 그 창만 늦게 꺼짐(없으면 교실 창 둘).
- **장면 표식(caption) 위치**: 영화 띠가 있으면 띠 안 가운데(그림 위 전구·지붕과 겹치지 않음), 띠가 좁거나 없으면 띠 바로 아래 3칸.
- 검수 v3 사소 반영: end_3 교실 — 전지를 재민·주인공 사이 책상 위(x 184, y 123)로, 첫 비트는 1배 원경(칠판 전체가 보이게) → 다음 비트에서 2배.
- **어른판 묶음**: `D.ADULT_REST` = [b34_seal, b34_school, b34_kitchen, b34_unseal, cut4, ch4_open, b45_end, b45_school, cut5, b45_alley_mom, b45_night](모두 mode:'adult' 로 재생하면 @adult 가 골라짐) ·
  `D.ADULT_B34` · `D.ADULT_B45` · `D.ADULT_OPENS`(= ch2/3/4_open). 시험 해시: `#b34&adult` · `#opens&adult` · `#b45&adult` · `#adultrest&adult`.
- 본편 연결 순서(어린이·어른 같은 id, 어른판은 ctx.mode='adult'): PROLOGUE(어른 PROLOGUE_ADULT) → dir.cut1 → dir.ch1_open → game:ch1 → B12 → dir.ch2_open → game:ch2 → B23(cut3 포함) → dir.ch3_open → game:ch3 → B34(cut4 포함) → dir.ch4_open → game:ch4 → B45(cut5 포함) → game:ch5 → endSeq(branch).
  ※ 어른판 dir.cut1 · cut2 · cut3 은 2.5절(@adult 완성).

### 2.5 어른판 cut.1~3 · 검은 수첩 · 휴대폰 창에서 더한 것
- **새 장면**(scenes/cut123_adult.js): `dir.cut1@adult` · `dir.cut2@adult` · `dir.cut3@adult` — 샷 흐름은 어린이판 그대로(초침 정적 → 정수 줌인 → 픽셀 10→6→3→1 → 모자 낙하 → 마음역 + 기기 테두리 / 바닥 반사 뒤집힘 → 신발 매치컷 / 문 닫힘 + 차단기 → 저울판 기울기 → 놋쇠 고리 + 달빛 청록), 무대·그림만 어른판.
  - cut.1: 불 꺼진 자취방 책상 정면(bg_cut1_room_a: 반쯤 내린 블라인드 창·코트 걸이·책장·꺼진 스탠드·열린 CD 케이스) + 큰 노트북 정면(prop_screen_lap 4칸: 0 꺼짐+트레이 열림 / 1 푸른 빛 / 2 노란 5호차 / 3 트레이 반쯤) + 니트 뒷모습(prop_heroback_a 3칸, 2 = 옆 트레이로 손 뻗기).
    **체험: 길게 눌러 디스크 밀어 넣기**. 빛 속 주인공 = hero_ah(니트) → 모자가 머리에 '딱' 내려앉는 순간(두둥) hero_a_hat(기관사 모자 + 코트·머플러, 게임 속 차림)으로 — 2.6절(어른판도 게임 속에서는 모자) → fix_muffler 로 새 머플러를 만져 봄.
  - cut.2: 탕비실 바닥 하이앵글(bg_cut2_floor_a: 밝은 회색 타일 + 블라인드 빛 줄무늬 디더) · 아침 갈래(ctx.vars['w1-1'])와 같은 바닥 — A 원두 유리병 조각 + 빗자루 / B 깨진 회의용 컵 + 대걸레(prop_mop_tip) / C 엎질러진 물 + 대걸레.
    반사(prop_reflect_a: 0 코트·머플러 어른 얼굴 / 1 컵 15개와 1개 거꾸로). **체험: 길게 눌러 반사면 들여다보기**(누르는 만큼 거꾸로 된 컵이 떠오름) → 속마음 1줄 → 구두(prop_shoes_a)가 탕비실 바닥에서 사무실 복도 카펫(bg_cut2_hall_a, 문턱 띠)으로 — 신발 자리 고정 매치컷.
  - cut.3: 회의실 유리 미닫이문(prop_glass_door 5칸, bg_meet_room 문 자리 x 370 y 92 — 4 열림 → 0 닫힘) + 차단기 실루엣 + 밤 노트북 빛 겹침 → 어두운 회의실 저울판(bg_cut3_scale_a: 큰 창·꺼진 화이트보드·유리문 윤곽, 축 x 224). seoyun_a · jaemin_a(팔짱, 등 돌림) · hero_a.
    **체험: 선택지 '어느 쪽으로 반 걸음?'(서윤 선배 쪽 / 재민 쪽)** — 어느 쪽을 골라도 그쪽이 내려가고 반대편이 들린 뒤, 다른 쪽으로도 끌려갔다가 가운데로 합류(vars.c3step). 좁은 세로 화면에서는 들리는 쪽까지 보이게 카메라가 살짝 팬.
  - 연결은 어린이판과 같은 id(next: dir.ch1_open / dir.b12_school / game:ch3). `D.ADULT_CUTS = ['dir.cut1','dir.cut2','dir.cut3']`. 시험: `director_test.html#cut1&adult` · `#cut2&adult` · `#cut3&adult`(`&w11=B` 로 아침 갈래).
- **검은 수첩(어른판 대본)**: 엔진이 고름 — `D.ADULT_PROP = {prop_notebook → prop_notebook_black, prop_book_fall → prop_book_fall_black}`. ctx.mode 가 'adult' 이거나 장면 id 가 '@adult' 로 끝나면 장면 단의 소품 시트를 바꿔 끼움(장면 파일은 prop_notebook 그대로).
  → 프롤로그·b12·b23·b34·b45·cut4·cut5·cut6·end @adult 전부 검은 수첩. 위에서 본 펼친 수첩(END_FX.notebook)은 어른판이 이미 cover '#2E2C3A'. cut.4 책상 클로즈업은 bg_cut4_desk_a(이미 검은 수첩).
  - 새 소품: prop_notebook_black(10×5, 4칸: 펼침·글씨·지움·지우개 가루) · prop_book_fall_black(14×20, 4칸 눈밭 떨어지기) · prop_notebook_pick(12×16, 4칸: 바닥 → 들림 → 손 높이 → 먼지 털기 — b45_alley_mom@adult 윤 팀장이 줍는 비트에 씀).
- **휴대폰 창 잔상 고침**: 메시지가 위로 밀려 이름 띠에 걸리는 오래된 말풍선은 조각으로 남기지 않고 통째로 숨김(마지막 말풍선만 예외). 잘라 그리기(clip)는 그대로.
- 그림: `tools/draw_dir_cut123a.py`(build_dir.js 목록 마지막). 축척 검사: 시험 페이지가 어른판이면 `scaleCheck` 도 '@adult' 장면 단으로 검사.
- 녹화: `shots_dir/cut{1,2,3}_adult_{land,port}.mp4` + `key_cut{1,2,3}_adult_{land,port}/`(1024×576 · 375×740).

### 2.6 어른판 게임 속 기관사 모자(제작자 결정: 어른판도 게임 속에서는 모자를 씀)
- **새 시트 `hero_a_hat`**(`tools/draw_dir_adults_young.py` STY['hero_a_hat'] = hero_a + `cap=True`): hero_a 의 185칸(walk 8칸·walk_lamp·kneel_lamp·hold_lamp·lift_weight·walk_snow… 전부)을 같은 순서·같은 칸(44×40, 발 [20,39])으로 다시 그리며 머리 조각에 모자를 얹음 → 장면은 `sheet:'hero_a_hat'` 만 바꾸면 애니 이름 그대로.
  - 모자 그림 = 어린이 `draw_dir_kids.CAP`(남색 P/p + 금빛 휘장 Y + 앞 챙) 그대로. 어른·어린이 머리 조각이 같아(HEAD_HERO 11칸) 크기도 그대로 맞음. 머리 칸 안에 그리므로 프레임마다 머리 위치(hdx·hdy·hunch·lean·숙임·무릎)를 저절로 따라감.
  - `draw_dir_adults.frame` 에 `st.cap` 처리 추가: 모자 색 글자는 임시 글자(CAP_TMP)로 두었다가 코트 바꿈표(remap P→N 등)가 끝난 뒤 되돌림 → 모자 남색(#2C3A66)이 코트 남색(#3A4670)과 구분됨. lookback 은 머리 칸 13폭이라 ox −4.
  - 축척: 어른 머리 윗줄은 이미 외곽선 한 줄을 갖고 있어 모자가 그 자리 안에 앉음 → 선 키 36 그대로. scaleCheck 에 'hero_a_hat 선 키(모자 포함) = 36' · '걷기(등불) 키 = 36' 추가(hero_a 몸 기준 36 검사는 그대로).
- **모자 쓰는 장면(게임 속)**: dir.ch1_open@adult · ch2_open@adult · ch3_open@adult · ch4_open@adult · dir.cut4@adult(주인공은 4장 동촌역 등불 비트에만 나옴) · dir.cut1@adult 샷 3 끝~샷 4(마음역).
- **cut.1@adult 바뀐 연출**: 모자 소품(prop_cap 13×7)이 hero_a_hat look_up 칸의 모자 자리(x 192, y 114 = 정수리)로 정확히 내려앉음 → 마크 `3.cap`: 소품 숨김 + 시트 hero_ah → hero_a_hat(look_up) + thump·dudung + punch 2배 420ms + 흔들림 1칸 + 불꽃 12 → look_down + glint → fix_muffler → 마음역(hero_a_hat). 모자는 사라지지 않음.
- **모자 없는 장면(그대로 hero_a / hero_ah)**: 회사·탕비실·자취방·골목·퇴근길(b12/b23/b34/b45 @adult, 프롤로그, 엔딩), cut.2·cut.3@adult(현실 쪽 상징 공간 — 어린이판도 hero), **cut.5·cut.6 눈길**: bible_v5 14.5/14.6 에서 눈길은 하굣길(현실)에서 이어지는 마음속 공간이고 어린이판도 모자 없는 hero 를 씀 → 어른판도 hero_a(모자 없음).
- 시험 하네스 기본 이름 = '지우'(`#…&nick=` 로 바꿈). 녹화: `shots_dir/{cut1,cut4,opens}_adult_{land,port}.mp4` + `key_…/`.

### 2.7 컷신 다듬기 담당 2(3→4 · cut.4 ~ cut.6 · 엔딩) — 비평 메모 `moral-dilemma/cutscene_polish_part2.md`
- **새 공용 도우미 `D.LIFE`**(scenes/life_fx.js, 엔진 안 건드림 — 장면의 `tick`·`fxMid` 에서 `LIFE.tick(S, api)` · `LIFE.draw(c, S, H)` 를 부름):
  - 입김 `LIFE.breath(S, id, {every, var, wind, sz, col, edge})` · 끄기 `LIFE.breath(S, id, null)`(= 숨 참음) · `LIFE.exhale(S, id)` 한 번 크게 내쉼. 김은 입 앞(headPos 기준)에서 피어 1→2칸으로 부풀고 베이어 문턱으로 흩어짐. 눈밭에선 `col:'#FFFFFF', edge:'#9AA6C0'`(아래 1칸 그늘), `sz:2`.
    숨 박자 = 연기: 1.5초(추위) → 0.95초(가빠짐) → 끔(숨 참음·웅크림) → 0.52초(헐떡임) → 긴 김 한 번(안도) → 2.4~2.6초(느린 숨).
  - 떨림 `LIFE.shiver(S, id, fps|false)` — 고리 애니(curl 등)를 불규칙한 fps 로 넘겨 어깨가 들썩임(눈물 없이). 끄면 fpsOver 를 되돌림.
  - 새 `LIFE.birds(S, n, y)` — 엔진 새 입자를 하늘 왼쪽 밖에서 들여보냄(아침 신호).
  - 녹화·건너뛰기에도 같은 결과(결정적 난수, 건너뛰면 김 지움).
- 쓰는 장면: dir.cut5(어린이·어른) · dir.cut6 · dir.b45_alley_mom(+@adult).
- **cut.5 샷 6 순서**(정점): 어둠·무음 1.5초 → 째깍 → 아이리스(어깨 떨림 + 울먹이는 김, 가로등 꺼짐) → 가로등이 깜빡이며 켜짐(장면 단 lights a:0 에서 시작) → 목소리(화면 밖) 순간 떨림·숨 멎음 → 0.45초 → 고개 **반쯤만**(curl_look 첫 칸, fpsOver 0.05) → 긴 김 + 빛·호박 틴트 0.06 → 1.2초 페이드. 끝까지 올려다보기는 real.b45.alley_mom 해설 '고개를 들자'의 몫.
- **cut.5 샷 3**: 멈칫(stop) → 발밑 내려다봄(look_down) + 마지막 김 → 숨 참음 → 감기는 순간 brace.
- **cut.6 매치컷**: 2.thaw 를 cut.5 샷 3 과 같은 발밑 2배(HX−10, FLOOR−6)로 열고, 햇살 시작과 함께 1배로 물러남(cut.5 와 반대 방향). 2.release 는 감정 아이콘 대신 2배 상반신 sigh + 긴 김 → look_up 1.1초 + 새 3마리.
- **엔딩 마무리 컷**(FINALE · FINALE_A): 웃음 뒤 전지(출력물) 0.9초 내려다봄 → 고개 들어 웃음 → 1배 원경으로 한 번 물러나며 따뜻한 틴트 0.3(2.2초) → 2.2초 페이드.
- **b45_alley_mom 연속성**: cut.5 를 거쳐 오면(vars.c5) 엄마가 cut.5 끝 자리 x 266 에서 이어 다가옴.
- 녹화: `shots_dir/p2_{cut5,cut5_adult,cut6,cut6_adult,b34,b34_adult,b45,b45_adult,end,end_adult,end_moon}_land.mp4` · `p2_{cut5,cut6,b34,b45,end}_port.mp4`(375×740) + `key_p2_*/`.

### 2.7b 컷신 다듬기 담당 2b(b34_* · cut4 · b45_end/school/night · cut.6 4.top · 엔딩 9.finale) — 메모 `cutscene_polish_part2.md` 8절
- 엔진·인물 시트 안 건드림. `life:true` 를 b34_seal/school/kitchen/unseal · cut4 · b45_end/school/night(+@adult) 에 씌움(파일 끝 래퍼). 골목 alley_mom 은 제외.
- **`D.HEAVE(id, {pre, down, post})`**(scenes/b45_kid.js) — 2칸 고리 애니(0 어깨 위 · 1 내려앉음)를 멈췄다가(pre 650ms) 한숨 소리와 함께 한 번 내려앉혔다 올리고(down 450ms×2) 다시 멈춤(post 500) → fpsOver 되돌림. `call: D.HEAVE('hero')` (막음). 새 그림 없이 '어깨 한 번 들썩임'.
- 이불 숨: `LIFE.shiver(S, 'hero', 2.6)`(가쁨) → `0.55`(느려짐) — bed_cover 2칸을 불규칙 박자로. 장면에 `tick: (S, api) => LIFE.tick(S, api)` 필요.
- 엿듣기 체험: hold onProgress 에서 `S.cam.dark = 0.5 * k; S.cam.darkR = 0.45` — 누르는 만큼 가장자리가 어두워짐.
- **2배에서 결정 직전 어둠은 darkR 0.34**(비네트는 줌 전 장면 창 기준이라 0.6 이면 2배 화면 밖에 그려져 안 보임). → **2.8 마무리에서 비네트가 보이는 화면 기준이 되어 0.6 으로 되돌림.**
- 빛 켜짐 = `light: {i, a, flicker: 360~520}` + `sfx:'clack'`(스탠드) — 장면 단에서 그 빛 a:0 으로 시작.
- 체험 소리 붙이기: hold 진행 0.14 마다 `api.sfx('pencil')`(떼면 멎음) — `S.vw` 에 마지막 칸 번호.
- cut.4 등불 숨: `c4(S).lampA = 0.55` 를 주면 tick4 가 lights[0] 세기를 2.6초 박자(±7% + 떨림 3%) · 반경 46±1(정수) 로 흔듦.
- cut.6 4.top 끝: 손 kind 0 으로 0.3초 멈춤 → `h.dy` 를 520ms ease-out 으로 ±22(아래 손 +, 위 손 −), 0.1초 엇박, `sfx:'cloth'`.
- 엔딩 9.finale: 원경 비트를 `call` 로 — `D.view().L && VW >= 300` 일 때만 `cam.zoom = 1`(가로 원경), 세로·좁은 화면은 2배 그대로 + 틴트만.
- 녹화: `shots_dir/p2b_{b34,b34_adult,b45,b45_adult,end}_land.mp4` · `p2b_{b34,b45,end,end_adult}_port.mp4` · `p2b_end_tab.mp4` + `key_p2b_*/`.

### 2.7 컷신 다듬기 v1(담당 1: 프롤로그 ~ 3장 열기) — 모두 선택 기능, 안 쓰면 예전과 같음
- **장면 `life: true`** — 살아 있는 배우. ① 눈 깜빡임: 엔진이 그림 묶음에서 칸마다 눈 자리(외곽선색 눈 + 좌우 살색, 2칸 또는 1칸 눈)를 한 번 찾아 두고 2.2~5.4초마다 110ms 감김(18% 확률로 두 번). **고개(dir)가 바뀔 때·애니가 바뀔 때(45%)도 깜빡** — 시선 돌릴 때 깜빡이는 애니 원칙. 감은 눈 = 2칸 눈은 위 칸을 옆 살색으로(아래 칸이 눈꺼풀 선), 1칸 눈은 짙은 살색. 가게 주인(안경)은 눈이 안 잡혀 깜빡이지 않음(→ 2.8 에서 안경 렌즈 규칙 보강, 31/39칸 깜빡임).
  ② 멈춘 자세 숨쉬기: 1칸짜리 애니(stand 등)나 한 번 재생이 끝나 멈춘 자세(hand_up 끝 등)에서만 허리 위(어린이 발 −12줄, 어른 발 −15줄)를 3.4초 주기로 1칸 내려앉힘. 4칸 idle·걷기·누움(bed_)은 손대지 않음.
  배우 하나만 끄기 = 배우 `life: false`. 시험: `Director.eyeStats()` → 시트별 [눈 찾은 칸, 전체 칸]. **새 인물 시트를 그릴 때 눈은 외곽선색(#1E1A2E) + 좌우 살색**이면 저절로 깜빡임.
  담당 1 장면 파일은 파일 끝에서 `life:true` 를 씌움(prologue_kid·prologue_adult·ch1_kid·adult_ch12·cut123_adult·b23_kid·open_kid·open_adult), shop_enter 는 장면 머리에.
- **장면 단 `motes: {n, col, y0, y1}`** — 빛줄기 밖에도 화면 전체에 떠다니는 아주 흐린 먼지(화면 기준, 카메라를 따라 늘 보임, 반짝임 40~75%). 가게·교실 = '#FBE3A6', 밤 방 = '#9EB8E8', 회의실 = '#E9E4DC', 달밤 = '#BFE3E0', 신호소 = '#C3CEDF'. 돌풍(gust)에 같이 밀림.
- **배경음 `ambient: 'night'`** — 낮게 깔린 밤 공기(로우패스 190Hz, 아주 작게). 밤 방·자취방 장면은 'room' 대신 'night'.
- **새 합성 효과음**: `heart`(심장 두근 두 번 — 결정 직전·들킬 뻔한 순간·찔린 말 뒤) · `chair`(의자 끌림 — 앉을 때) · `cloth`(옷 스침 — 움찔·소매 당김) · `inhale`(숨 들이쉼 — 마음먹을 때) · `page`(종이 넘김) · `car_pass`(먼 차 지나감 — 큰길).
- **연출 규칙(담당 1 장면에 적용, 담당 2도 권장)**:
  1. 대화 묶음 = 2배 2인(3인) 구도(기준점 = 말하는 사람들 가운데), 장소 소개·이동·정보(가리키는 곳) = 1배. 2배 상태에서는 cam.pan 이 보이지 않으므로(기준점 고정) 팬하기 전에 `zoom:{lv:1}` 로 풂.
  2. 결정 직전 = 2배 + `cam.dark 0.35~0.42`(darkR 0.6) + `sfx:'heart'` → 고른 뒤 dark 0 으로 풂(시간이 멈췄다 흐르는 느낌).
  3. 무거운 말 뒤 = 300~700ms 정적(+ heart) → 반응. 상대 말에 바로 반응하지 않고 '굳음 → 돌아봄(face) → 반응' 순서.
  4. 누가 나간 뒤·화면이 꺼진 뒤 = 0.5~1.1초 빈 정적(초침·밤 공기만), 닫힌 문을 번갈아 보는 시선 비트.
  5. 두둥 직전 음악을 뺌(`music:{stop, fade}`) — 무음 + 바람 위에 두둥(shop_enter).
- 녹화: `shots_dir/pol_*_{land,port}.mp4` + `key_pol_*/`(pol = 다듬기 v1), 태블릿 `pol_pro_tab`(768×1024).

### 2.8 컷신 마무리(엔진 공용 부분 — 담당 1·2 가 남긴 것)
- **`cam.dark` = 4×4 베이어 디더 + 줌 기준점 중심**: 타원 띠 3겹 → 디더(점 알파 0.7 × 밀도, 타원 거리 d 가 darkR 에서 darkR+0.42 로 갈수록 촘촘, 그 밖 덮는 비율 ≈ dark). 비네트는 이제 **지금 보이는 창**(present() 와 같은 줌·제한) 기준으로 그림 → 2배 줌에서 기준점 둘레 가운데로 감싸고 한쪽으로 치우치지 않음. 장면 단 `vignette` 도 같은 창을 따름.
  - **darkR 은 '보이는 화면' 기준**(1배·2배 같은 뜻). 결정 직전 규칙 그대로 2배 + dark 0.35~0.42 + **darkR 0.6**. 담당 2b 가 옛 비네트(줌 전 전체 창)에 맞춰 넣은 2배 결정 비트 darkR 0.34 4곳(b34_school · b45_school · @adult)은 0.6 으로 바꿈. 호출 형식(`cam:{dark, darkR, darkMs}` · `S.cam.dark/darkR` 직접)은 그대로.
- **선택 질문 자리 자동**: `choice:{…, pos:'auto'|'top'|'bottom'|'head', who}`(기본 auto).
  - 가로: 단추 위 질문 자리가 인물(머리~발)·감정 아이콘 사각형과 겹치면 → 장면 창 위(영화 띠 안, 띠가 좁으면 띠 바로 아래) → 거기도 겹치면 `who`(기본 hero) 머리 위. `top`·`bottom`·`head` 로 고정할 수 있음. 단추 줄 자리·입력(←/→ 이동, 두 번 눌러 확정, P.tap2)은 그대로.
  - 세로: 질문을 장면 창 **바로 아래(장면 밖)**, 단추는 그 아래(예전엔 질문이 장면 아래쪽 다리에 걸쳤음).
- **눈 깜빡임 탐지 보강**(그림은 안 건드림): 후보(좌우 살색인 외곽선색 점)를 세로로 이어 **한 눈(2~3칸 눈)** 으로 묶고, **가장 위 눈 줄(+1)만** 씀 → 입·턱 점 때문에 칸 전체를 버리던 것(재민 3칸 눈 + 입 점) 고침. 감을 때 2~3칸 눈은 아래 1칸만 남기고, 1칸 눈은 짙은 살색.
  - 안경(가게 주인): 렌즈 반사색(연노랑, 파랑 < 176 — 살색 #F4D9B8 과 구분)과 회색 테 사이의 외곽선색 점 = 눈, 감으면 렌즈색. 예전 규칙은 살색도 렌즈로 잡아 칸마다 점이 6~8개 → 모두 버려졌음.
  - 표로 직접 줄 때: `Director.EYE_FIX = {시트: {칸: [[x, y, 색], …]}}`(지금은 비어 있음 — 규칙으로 충분).
  - `Director.eyeStats()` 전 → 후: jaemin 6→21/21 · owner 1→31/39 · hero 128→189/248 · hero_in 125→186/235 · hero_a 102→131 · hero_a_hat 99→131 · hero_ah 102→129/185 · seoyun 18→20/20 · seoyun_a 18→19/20 · soeun 20→22/23 · siwoo 22→23/23 · hero_d 24→28/33(나머지 시트 같음). 남은 칸은 그림 자체가 감은 눈·웃는 눈선(가로 2칸)·뒤/옆 모습·이불·안경 반사(동공 없음)라 깜빡일 눈이 없는 칸.
- **장면 톤 표 `D.TONE_MAP`**(scenes/life_fx.js) + `D.TONE(scene)` — D.play 가 장면을 만든 직후 부름. 표에 있는 장면 단만, 이미 있는 값은 그대로:
  night = 'room' → `ambient:'night'` + 차가운 먼지 #9EB8E8 · warm = #FBE3A6 · office = #E9E4DC · officeN(저녁 사무실 복도, 밤 공기) = #C3CEDF · hallK(저녁 부엌 복도, 밤 공기) = #FFE1A8 · lamp(4장 등불) = #FFE1A8 · paper(위에서 본 종이) = 아주 적은 #FBE3A6. 표에 있는 장면은 `life:true`(없을 때만).
  - 밤: b34_seal · b34_unseal · b34_kitchen(방) · b45_end · b45_night(+@adult 자취방) / 저녁 복도: b34_kitchen(+@adult) / 교실·회의실: b34_school · b45_school(+@adult) / cut4 4장 역 / cut6 아침 방·종이 / 엔딩 end_1~end_4_*(+@adult) 아침 먼지 + life / 골목 b45_alley_mom(+@adult) = life 만.
  - 넣지 않은 것: cut.5(눈길 — 숨 참음·웅크림 연출이라 숨쉬기를 얹지 않음, 눈보라라 먼지 대신 눈).
  - heart: 뒤 팀 결정·긴장 비트(b34_school · b45_school · b34_kitchen, @adult 포함)는 이미 있음 → 더하지 않음(엔딩 선택은 긴장 장면이 아님).
- 녹화(줌 기준점 무시 상태로 찍혔던 p2_* 다시): `shots_dir/p2_{cut5,cut5_adult,cut6,cut6_adult,b34,b34_adult,b45,b45_adult,end,end_adult,end_moon}_land.mp4` · `p2_{cut5,cut6,b34,b45,end}_port.mp4`(375×740) · `p2_cut5_tab.mp4`(768×1024) + `key_p2_*/`(낱장 png 지움).

### 2.9 검수 v4(dirrev_v4, Katana Zero 기준) 반영 — 엔진 공용 규칙
- **어둠 디더 = 화면 기본 배율 B 한 칸 격자**: 장면 `vignette`·`cam.dark` 는 더 이상 월드 픽셀(필드)에 그리지 않고 `draw()` 의 `drawVig` 가 보이는 장면 창(VW×VH)을 B 칸 격자로 덮음 → 2배 줌에서도 점 크기가 1배와 같음(거친 체커 금지). darkR·호출 형식은 그대로.
  - **인물 보호**: 그 순간 장면 단 배우 그림 자리의 어둠 점은 85% 지움(얼굴·손을 점이 갉아먹지 않게, 인물이 어둠 속에서 떠오름). 장면에서 바꾸기 `S.cam.vigProtect = 0~1`(0 = 보호 끔).
- **전환 디더 페이드**: 덮는 비율 단계 = `round(cov×16)`(예전 ceil → 거의 다 걷힌 뒤에도 1/16 점 격자가 화면 전체에 오래 남던 것). 전환은 기기 테두리(devFrame) **아래**에 그림(테두리·배지에 점이 찍히지 않음).
- **화자 안전 영역(safeCam)**: 대화창 화자(`say.who`)나 열린 말풍선 주인이 보이는 창 가장자리에서 몸 반폭 8 + 여백 12(= 20칸, 기기 테두리가 있으면 +7) 안쪽에 없으면 ① 줌 기준점(`cam.safeFx`)을 먼저, ② 필드 끝에 막히면 카메라(`cam.safeCX`)를 0.2씩 부드럽게 옮김. 새 `cam.x`·pan·zoom 비트에서 보정을 카메라에 굳히고 0 으로. 화자가 화면 밖 목소리(`who:'teacher'` 처럼 배우가 없음)면 동작 안 함. 끄기: 비트 `safe:false` / 다시 `safe:true`.
  - 겹·새 입자 시차도 같은 보정 카메라(`camEff()`)를 따름.
- **세로 결정 컷**: 결정 대상이 둘 이상이면 `zoom:{lv:2, …, port:1}` — 세로 2배는 보이는 폭이 90칸 남짓이라 양끝 인물이 잘림. 단독 클로즈업도 양옆 인물이 끝에 걸리면 port:1.
- **선택 보기 글꼴**: 고르지 않은 보기도 굵은 픽셀 글꼴(얇은 글꼴 섞임 금지).
- **빛 가림·반사**: `lights:[{…, clip:[x0,y0,x1,y1], refl:{y, h, a}}]` — clip 사각형(월드) 밖은 가구·벽에 가려 끊김, refl 은 y 아래로 h 줄 납작한 책상·바닥 반사. 밤 방 모니터 빛 = `clip:[214,28,362,125], refl:{y:125,h:4,a:0.45}`(책상 윗면에서 끊기고 윗면에 반사), 본체 LED r 10 → 3.
- **모자이크 전환**: 마지막 칸이 필드 밖(투명)을 집어 오른쪽·아래 끝에 1칸 검은 틈이 생기던 것 → 끝 줄을 늘인 패드 캔버스에서 집음.
- **땀방울**(sweat) 은 머리 윤곽에서 2칸 띄움.
- **머리 위 자리(headPos)**: 웅크림·무릎 꿇음처럼 머리가 내려간 칸은 그림의 실제 첫 불투명 줄을 씀(감정 아이콘·한숨 김·말풍선이 이마 위에 떠 있지 않게). 서거나 손을 든 칸은 예전 값 그대로. 한숨(sigh) 은 첫 칸(납작한 막대)을 건너뜀.
- **그림 규칙**:
  - 손이 얼굴·목 앞에 오면(char_body.edge) 손 옆·아래 둘레 = 외곽선색, 위 = 짙은 살색 → 2배 클로즈업에서 손과 뺨이 한 덩어리(부리)로 붙지 않음. 어린이·어른 시트 공통.
  - 모니터 반사광(`glow`)은 모니터를 향한 앞쪽 윤곽 1칸에만(줄마다 가장 앞 칸: 살색 → V, 머리 → w). 정수리·반대쪽 뺨 하늘색 번짐 금지.
  - 스프라이트를 단순 확대하는 샷 금지 → 전용 클로즈업 그림. cut.1 샷 2 끝: `bg_cut1_crt`(384×192, 브라운관 유리 굴곡 디더·2칸 주사선·유리 반사 빗금·아이 뒤통수 반사·3단 명암 5호차) + 장면 fxMid 의 내려가는 밝은 주사 띠, 흰 번쩍(0.7) → 이 단 1.3초 → 모자이크 3 → 빛 속.
  - 수면 반사는 가로 물결 줄(2줄마다, 아래로 넓고 성기게, 끊긴 틈) — 저울리역은 장면이 그림(`D.JR_REFL`, 달 겹 시차를 따라 늘 달 바로 아래에서 일렁임).
  - 간판 글씨는 한 칸 = 한 점인 8줄 손 글꼴(송정 신호소 이름판).
  - 화면 밖 화자는 무대에 흔적을 둠: 담임 선생님 = `prop_teacher_door`(앞문 반쯤 열림 + 복도 역광 실루엣, 말할 때 2칸 고리) + 문 앞 바닥 빛 웅덩이(clip) + 아이 셋이 문 쪽을 봄 → 말이 끝나면 문이 닫히고 원래 구도.
  - 현실 방이 보이기 시작하는 첫 줄에서 게임 기기 테두리(devFrame)는 바로 거둠(b23_end).
- 녹화: `shots_dir/v4fix_{cut1,opens,pro,b45school,b23end,b34seal}_{land,port}.mp4` + `key_v4fix_*/`(1024×576 · 375×740, 낱장 png 지움). ※ cut1·opens·pro·b45school·b23end 는 headPos 수정 전 녹화 → 2.10 의 `v4b_*` 로 대체.

### 2.10 검수 v4 보통·사소 반영(2차)
- **연타 창 키 안내**: `mash` 안내 창 글 뒤에 키 모양 `[Space] / [탭]`(굵은 글꼴, 누를 때마다 1칸 내려앉고 금빛). 연타는 머리 위 작은 주황 ▼ 를 그리지 않음(잡티로 읽힘 — 길게(hold)는 그대로). 끄기 `mash:{…, keys:false}`. 입력은 그대로(Space·Enter·Z 한 번 = 1회, 터치 한 번 탭 = 1회).
- **화면 밖 화자(목소리)**: 대화창 화자(`say.who`)의 배우가 없거나 숨었거나 다른 장면 단이면 창 안쪽 하늘색 점선 테 + 이름표 테 하늘색 + 이름 옆 소리 물결 3겹(차례로 밝아짐). 대사 글은 그대로. 강제 `say:{…, off:true|false}`. (cut6 노진수, cut5 골목의 엄마 목소리, 담임 선생님 등)
- **화면 격자 효과 `scene.fxScreen(g, S, {W, H})`**: drawVig 처럼 화면 기본 배율 B 한 칸 격자에 그림(2배 줌에서도 점이 굵어지지 않음). false 를 돌려주면 건너뜀. cut6 새벽 햇살이 여기로 옮김 + 줄기 가장자리가 줄마다 사인 잡음으로 일렁이고 안쪽으로 7칸에 걸쳐 서서히 짙어짐(칼같은 굵은 점선 띠 금지).
- **입김(LIFE.breath)**: 입 앞 2~3칸 띄워 나옴(어린이 +7·어른 +8). 맞바람(`wind` 가 바라보는 쪽 반대)이면 먼저 입 앞으로 나갔다 바람에 밀려 돌아오고(가속), 얼굴 띠(앞 윤곽 뒤 12칸·머리 꼭대기−2 ~ +12/14)에 닿으면 사라짐 → 표정 위 흰 점 없음.
- **cut5**: 그림자 촉수 굵기 강약(뿌리 3 → 2 → 끝 1, 7칸마다 마디 1칸 불룩) + 윗면 보라 눈빛 테(#5A4E8E)·아랫면 남색 그늘. 연타 비트는 주변 암전(`cam.dark 0.42, darkR 0.6`, 골목에서 0). 눈보라 흰 시야(`whiteVig(VW,VH,k,hy)`): 타원 대신 바람결 굴곡 + 사선 눈발 줄, 지평선(월드 y 118) 아래는 푸른 그늘색 눈안개로 이어 10줄 디더로 섞음(하늘·땅 끊김 없음).
- **cut6**: 묻힌 수첩 8×3(노란 표지·갈색 책등·흰 쪽 단면) + 반짝 십자 → 발 앞 소품이 읽힘. 주운 뒤 `hold_book`(펼친 노란 수첩: 갈색 표지 테·가운데 접힘선·쪽 빛/그늘·글줄) — 예전 hold_cd(흰 사각+점 2개) 대신(어린이판). 회중시계 바늘 끝 장식(분침 창끝 마름모·시침 빈 고리·꼬리 추), 5호차 표식 = 작은 광차(창 둘·바퀴·레버), 나무판 결 변주 + 가장자리 픽셀 디더 비네팅. 아침 방(room1 구도) 모니터 빛 clip.
- **덧붙인 인물 칸(기존 번호 뒤)**: `hero`·`hero_in` 시트 끝(침대 칸 뒤)에 `extra_poses()` — `sit_palm_open`(앉아 고개 숙이고 편 손바닥: 그려진 손 자리를 찾아 그 앞에 6×4 오목한 손바닥·위로 말린 손가락·엄지·마디 틈) · `hold_book`. b23_end_2.palm 은 `sit_palm_open`.
- **cut1 샷 4 마음역**: 역사 축척 문 54(승강장 138 → 문 윗줄 84, 장면 단 scale `역 문 54`), 벽 판자 줄·처마 그늘·모서리 빛/그늘·밑돌, 기와 줄 지붕, 문틀·채광창·문판, 창틀·십자 살·창턱·유리 반짝. 가로등 점등(전구·갓 아래 빛) + 빛 `clip`(갓 위 가림)·승강장 `refl`. 구름 = 둥근 윗면 빛·납작한 밑 그늘, 먼 나무 = 잎 덩이 3개 + 빛/그늘 + 줄기.
- **ch2_open_1**: `emote_dots` = 풍선 가운데 3점이 늘 보이고 하나씩 짙어지며 1칸 튐(빈 칸 없음). `prop_btnplate` = 쇠 틀(윗빛·아랫그늘·나사 4) + 홈 안 둥근 버튼(윗빛·아랫그늘·▲▼ 새김 그림자). 빛: 광차 위 빈 광원 지움, 신호소 창 빛은 창 앞 아래로만(clip) + 승강장 반사(승강장 등은 원래 꺼진 등).
- **방(밤) 연속성**: b45_end 에 b34 와 같은 서랍장(prop_drawer) · 의자 x 256(모니터 정면 쪽), b12_end 의자 x 252. 벽 포스터 = `train_poster`(밤하늘·별·광차·선로·제목 띠), 액자 = `landscape_frame`(하늘·산 두 겹·해·들판·유리 반사) — 밤 방·침실 벽·cut1 정면 방 공통. cut1 정면 방 책 = 책등 3권 + 기대 선 한 권.
- **실내 뒷모습 목도리 없음**: `prop_heroback`(cut1_1 · b12_end_1 · cut6 방 — 모두 실내) 목도리 대신 맨투맨 골지 목둘레. room1 모니터 빛 `clip:[60,20,324,120], refl:{y:120,h:5}`(책상 아래 머리까지 번지지 않음).
- **교실(프롤로그)**: 서윤 치마 허리 그늘·주름 2줄·윗빛, 소매는 몸 위 둘레 전체 짙은 분홍 윤곽(`CB.edge(all_sides)` — 분홍 위 분홍). class_conflict_2 말다툼 2배 줌 기준점 y 122 → 144(2줄 대화창과 발끝 사이 여백). 책상 소품(전지·수첩·필통) 윗빛·단면 그늘·책상 그림자 1줄.
- **어른판 모니터 반사광**: `draw_dir_adults.py` 머리 그림도 `glow` 면 앞쪽 윤곽 1칸만(V·w) — `hero_a`·`hero_ah` 의 `sit_glow` 에 켬.
- **가위**(b23_school·ch1 엄마 장면): 10×6 → 7×5, 날 금속 빛·그늘, 손잡이 빛/그늘.
- 녹화: `shots_dir/v4b_{cut1,pro,b45school,b23end,b45end,b12end,cut5,cut6,opens}_{land,port}.mp4` · `v4b_b23school_land.mp4` + `key_v4b_*/`(1024×576 · 375×740, 낱장 png 지움).

## 3. 대사 — 모든 대사 줄은 플레이어가 넘김(자동 진행 없음)
- `say:{who:'hero', think:true, text:'(…)'}` = 속마음: 머리 위 **어두운** 생각 풍선(분홍 글, 동그라미 꼬리). 자동으로 흐름.
- `say:{who:'hero', mono:true, text:'어? 처음 보는 가게인데?'}` = 혼잣말: 머리 위 **크림색** 말풍선. 자동으로 흐름.
- `say:{who:'owner', text:'…'}` = 대화: 아래 대화창(본 게임 창틀·이름 탭, 이름 = 등불색 하나로 통일, 주인공 이름 = `ctx.nick`).
- 대사(속마음·혼잣말·대화) 줄은 **모두 누를 때까지 기다림**. 기다리는 동안에도 배우 숨쉬기·먼지·진자·카메라는 계속 움직임. 대사가 없는 연출 구간만 자동으로 흐름.
  (`auto:true` 는 대사가 아닌 효과 글자에만 — 쓰지 않는 것이 원칙)
- `\n` 으로 줄을 직접 나눔(풍선 오른쪽 여백·빈 줄 방지). `cps` 글자/초(기본 16~18), `shake:true` 글자 떨림, `talk:'talk'`/`after` 말하는 동안·끝난 뒤 배우 애니.
- 대사 풍선이 떠 있으면 감정 아이콘은 머리 뒤쪽 옆으로 비켜 섬(풍선 위 풍선 금지).
- 타이핑: 한 자씩, `…` 0.26초·`.?!` 0.2초·`,` 0.11초 쉼. 감정 아이콘이 떠 있으면 풍선이 그 위로 올라감.
- 글은 짧게(혼잣말 한 줄 11자 안팎), 서술 해요체 / 독백 반말, **좌우 표기 금지**.

## 4. 감정 아이콘(icon)
`tangle`(복잡: 실타래가 그려지며 엉킴) `question` `exclaim` `dots` `sparkle` `cloud`(작은 먹구름) `heartbreak` `music`(흥얼) — 말풍선 안 /
`sweat`(땀방울 흐름) `sigh`(한숨 김) `cough`(콜록 먼지) — 풍선 없이 얼굴 곁.

## 5. 배우 애니(그림 시트) — 축척: 어린이 29 · 어른 36 · 노인 34(선 키) · 문 54(=어른×1.5) · 어린이 책상·식탁·계산대 23
- 주인공 `hero`(29칸, 칸 48×34): idle idle_home walk walk_sad walk_line tiptoe stop look_up look_down hesitate step_back sigh cough reach push surprise rub_eyes peek call talk turn turn_away brush hand_up hand_down sit_desk write erase brush_crumbs sit_chair peek_back reach_desk insert_cd sit_glow sit_eat sit_nod spoon_freeze spoon_down balance stumble give_bill bow hold_cd bed_lie bed_wide bed_toss bed_situp · (덧붙인 칸, 검수 v4) sit_palm_open hold_book
- `jaemin`(29): idle walk talk plead arms_cross sulk · `seoyun`(29): idle walk talk point pack_pencil sulk
- `hero_d`(게임 속 기관사, 모자 — 어린이): idle walk talk look_down surprise look_up reach hold_watch point_q · `no`(노진수 소장, 36): idle wave talk point tap smile walk stand
- 어른판: `hero_a`(29세 36칸, 코트·머플러) / `hero_ah`(집, 니트) — idle walk walk_sad stop look_up look_down hesitate step_back sigh cough rub_eyes peek surprise reach push call brush turn turn_away stumble fix_muffler give_bill bow hold_cd phone fidget sit_chair write erase sit_eat spoon_down sit_phone sit_type reach_desk insert_cd sit_glow peek_back stand · `hero_a_hat`(게임 속 어른 기관사 = hero_a + 기관사 모자, 애니·칸 모두 hero_a 와 같음) · `hero_a_bed`(누운 자세 56칸) · `jaemin_a` · `seoyun_a`
- `owner`(34, 칸 44×40): work idle look_back straighten glasses wipe talk talk_still smile give hold_cd walk stand · `mom`(36): idle_warm serve_dish talk nod kitchen_busy walk stand
- 걷기(walk·walk_sad·walk_line·tiptoe, 어른 walk): 8칸(접지·내려감·통과·올라감 ×2), 칸이 넘어갈 때만 보폭(어린이 2·어른 3칸)만큼 이동 → 발 미끄러짐 없음, 출발·도착 두 걸음 가감속, 도착하면 stop 한 칸(then 을 주면 바로 그 애니).
- 소품 `prop_*`: door(5) bell(4) pendulum(8) leaf(4) cd(3) sign(4) puff(4) cat(6) cls_door(5) map(2) notebook(4) pencilcase(2) steam(4) clock_night(4) room_door(2) cd_case(3) pc_tower(4) monitor(4) · 어른판 notebook_black(4) book_fall_black(4) notebook_pick(4) screen_lap(4) heroback_a(3) reflect_a(2) mop_tip(3) shoes_a(4) glass_door(5)
- 입자 `burst.kind`: dust · spark · crumb(지우개 가루, 떨어져 책상에 쌓임)
- 효과음(합성): step step_wood creak bell dudung cough clatter blip pop tangle question exclaim sparkle sigh whoosh tick thump hmm glint meow wind slide_door zip pencil erase scuff clink rustle creak_soft case_open tray_open cd_click pc_boot crt_on

## 6. 화면
- 가로: 논리 336×189 기준 정수 배율 s. 세로: 기본 배율 s+1(장면 띠를 키우고 보이는 폭을 줄임), 대화·선택창은 장면 띠 바로 아래.
- 줌 단계 = 기기 배율 B, B+1, B+2 — 모든 월드 그림을 한 캔버스에 1배로 그린 뒤 한 배율로 옮기므로 줌이 바뀌어도 사람·소품 비율이 같음.
- 축척 자동 검사: `Director.scaleCheck(sceneId)` / `DIR_TEST.scaleCheck()` — 인물 키(불투명 높이)·문 높이·장면 단 `scale:{이름:[윗 y, 아랫 y, 기대, 허용]}`. 녹화 스크립트가 매번 출력.

## 7. 입력
한 번 누름(탭·Space·Enter·Z) = 타이핑 중이면 그 줄 완성 → 다 나왔으면 넘김. **길게 누름(0.7초)** = 장면 끝까지 건너뛰기(위쪽 구석 막대, 선택·hold·mash 중에는 꺼짐). Esc/X = 바로 건너뛰기. 건너뛰면 선택지는 첫 보기(또는 `skipValue`)로 기록.

## 8. 본 게임에 붙이기
```js
const ctx = { mode: 'kid', nick: '별명', vars: {} };          // 어른판: mode:'adult' + Director.PROLOGUE_ADULT
for (const id of Director.PROLOGUE) await Director.play(id, ctx);   // 그다음 Director.CH1(cut.1+1장 열기), 게임 1장, Director.B12(ctx.vars['w1-1'] 필요), 게임 2장, Director.B23
// 시험 페이지: director_test.html#prologue · #ch1 · #b12&w11=B · #b23 · #allkid · #adult&pro   // → 장면마다 {skipped, next, mark, vars}; ctx.vars 에 고른 값이 쌓임
```
- 필요한 것: `screen.js`·`kit.js`(이미 있음) + `director.js` + `scenes/*.js` + `window.DIR_ASSETS`(build_dir.js 가 만드는 그림 묶음).
- 재생 동안 `P.update/P.draw/P.onTap/P.onKey` 를 빌려 쓰고 끝나면 되돌림(대화창 `P.dlg`·선택 `P.menu` 도 잠시 비움).
- 그림 고치기: `tools/draw_dir_{kids,adults,fx,bg,bg2}.py`(손으로 찍은 도트 스크립트) → `node build_dir.js` → `director_test.html#auto`(가게 장면) / `#prologue`(프롤로그 전체, `&nick=이름`) / `#scene=dir.walk_home`.
- 녹화: `python3 tools/rec_dir.py 1024x576 [--prologue] [--scene id] [--choice jaemin,main,go] [--fps 8] [--dpr2]` → `shots_dir/<tag>/`.

## 9. 스토리 깊이 보강 v1(story_depth_v1) — 인물 시점 장면 · 반응 보강 · cut.5 후회 구체화
- **엔진(director.js) 더한 것 하나 — 속삭임 `say:{who, whisper:true, text, wy, cps, shake}`**: 상자 없는 화면 자막(Katana Zero 식). 먹색 1칸 테 + 연보라 글 + 뒤로 밀리는 메아리 한 겹, 숨 쉬듯 밝기 흔들림·1칸 떠다님.
  자리 = 장면 창 높이 `wy`(기본 0.2) 가운데에서 화자 머리 쪽으로 35% 끌림. 한 줄 20자(세로 13자). 타이핑·넘김(플레이어가 넘김)·같은 속마음 두 번 막기는 생각 풍선과 같음. 블립 소리 없음.
- **공용 도우미 `scenes/side0_kit.js`**(엔진 안 건드림, 이름순으로 side_* 보다 먼저 읽힘):
  - `D.SIDE.wrap(def)` — 인물 시점 장면 틀: 화면 격자 `fxScreen` 에 필름 테두리(모서리 둥근 베이어 디더 + 양옆 필름 띠·구멍 + 낟알) + 인서트 + `life:true`. `SIDE.open('[재민의 밤 · 월요일 · 재민이 집]')`(표식 3.4초 + 페이드) · `SIDE.close()` · `SIDE.N/Th/Sy`(해설·속마음·대화 비트).
  - `D.INS` 인서트 클로즈업(끊어 붙이기 + 흰 번쩍 한 칸 + 둘레 어둠, 화면 격자 B 한 칸에 직접 그림 → 줌과 상관없이 고운 점): `call: D.INS.show(kind, {k, insTxt, insName, insBand, insAdult, insSleeve})` · `D.INS.hide()` · hold onProgress 에서 `D.INS.k(S, k)`.
    kind = patch(손목 파스) · forehead(동생 이마 짚은 손등·열기) · hiliter(시간표/탁상 달력 형광펜) · phone(입력창 글자 지우기) · shelf(진열대 닦고 회중시계) · note(누런 쪽지 글) · grid(칸 선 지우고 넓히기, 연습장/포스트잇) · tang(귤 두 알 봉지) · report(빨간 펜 보고서 넘기기 → 도장) · table(표가 기본 틀을 넘어 길어짐) · band(반창고 손 + 그림 끝).
    갈등 장면(인물 시점 장면이 아님)은 장면 정의에 `fxScreen: (g, S, o) => D.INS ? D.INS.fxScreen(g, S, o) : false` 를 붙여 씀.
  - **`D.PEAK` 갈등 정점 장치**(비트 조각 배열, `...D.PEAK.x()` 로 펼침): `hush(ms)` 음악·배경음 빼고 정적 · `dudung(at, lv)` 두둥(번쩍 + 잠깐 줌인 + 흔들림) · `heart(n)` · `brink(at, port)` 결정·폭발 직전 2배 + 어둠 0.4(darkR 0.6) + 두근 · `release()` · `slam(prop)` 문 쾅 · `buzz(who)` 휴대폰 알림음 두 번 · `tickPress(ms)` 점점 빨라지는 째깍 · `insert(kind, ms, o)` 손·물건 인서트 한 컷.
- **새 장면**: 어린이 `dir.side_mom_1 · side_jaemin_1 · side_seoyun_1 · side_jaemin_2 · side_shop_1 · side_seoyun_2 · side_mom_2`(scenes/side_kid.js) /
  어른 `dir.side_yoon_1@adult(= side_mom_1@adult) · side_jaemin_1@adult · side_seoyun_1@adult · side_jaemin_2@adult · side_shop_1@adult · side_seoyun_2@adult · side_yoon_2@adult(= side_mom_2@adult)`(scenes/side_adult.js).
  어린이 장면은 어른판으로 불렸는데 '@adult' 판이 없으면 바로 끝남(공용 묶음 배열 안전장치).
- **배치(0.2절)** — side_kid.js 끝에서 기존 배열에 끼워 넣음(배열 정의 파일은 그대로):
  B12 = [b12_end, **side_mom_1**, b12_morning, cut2, **side_jaemin_1**, b12_school, b12_night] · B23 = [b23_end, **side_seoyun_1**, b23_school, **side_jaemin_2**, b23_night, cut3] ·
  B34 = [b34_seal, **side_shop_1**, b34_school, **side_seoyun_2**, b34_kitchen, b34_unseal, cut4] · B45 = [b45_end, **side_mom_2**, b45_school, cut5, b45_alley_mom, b45_night]. ADULT_CH · ADULT_B34 · ADULT_B45 · ADULT_REST 도 같은 자리.
- **새 그림 `tools/draw_dir_side.py`**(build_dir.js 목록 끝): 배경 bg_room_jaemin(밤 방 팔레트를 따뜻한 남보라로: 크레용 그림·주황 후드 걸이·좌식 책상·만화책장) · bg_room_seoyun(차가운 남청: 분홍 커튼·스탠드 책상·문제집 줄·코르크판·상장) /
  소품 prop_sibling(이불 속 동생 3칸: 콜록·기침·물수건 잠) · prop_timetable(2칸: 형광펜) · prop_appt · prop_medbag · prop_bag_tang · prop_postit · prop_phone_down · prop_redpaper · prop_pills · prop_crumple · prop_busstop · prop_bench · prop_fruitbox · prop_calendar · prop_lamp_mini(cut.5 4장 등불 잔상) · prop_desk_empty(_a)(cut.5 빈 책상/빈 회의 탁자).
- **인물 칸 더함**(`draw_dir_kids.py`, 기존 칸 번호 뒤): 재민·서윤 `sit · sit_look · sit_write · sit_phone · sit_bench(의자 그림 없음) · sit_slump · kneel · reach_up · hold_note · flinch(멈칫) · look_away(시선 피함) · grip(쥔 손 떨림)` + 재민 `kneel_touch · kneel_draw · kneel_rub` · 손 소품 'phone'.
  **새 시트 `jaemin_b`** = 재민 + 앞손 반창고 2칸(style band) — 월요일 밤 이후(side_jaemin_1 후반 · b12_school · side_jaemin_2 · b23_school · b34_school · cut.5 잔상). 금요일 b45_school 은 '반창고를 뗀 손' → jaemin. build_px.js 시트 목록에도 추가.
- **반응 보강(B · D-B절)**: 대본 표의 수정 대상 줄만 바꿈 + 몸(grip·look_away·face 돌림·멈칫) + 복선 인서트 한 컷:
  class_conflict(+2줄, 서윤 시간표 꽉 · 재민 지퍼 헛돌림) · b12_morning(파스 인서트 · 빨간 줄 서류 prop · C 서류 급히 치움 · 말한 직후 시선 피함) · b12_school(jaemin_b · 반창고 인서트 · 연필심 뚝) ·
  b23_school(손목시계 두 번 · 형광펜 인서트 · 문틀 꽉 → 시선 툭) · b34_school(약 봉투 숨김 · 연필 굴러 떨어짐 · 엎어진 휴대폰·구겨진 도화지 · 눈을 못 마주침) · b45_school(그림을 못 구기고 말아 듦 · 지운 칸 자국 인서트 · 눈 돌림) /
  어른 a_meeting(+2줄) · b12_morning@adult · b12_school@adult · b23_school@adult · b34_school@adult(한서윤 해요체 교정 "약속이랑 다르잖아요.") · b45_school@adult.
- **cut.5 4단계**(마크 2.ankle → 3.knee → 4.mash → 5.waist → 6.shoulder → 7.ink → 8.wake): 감김 소품(prop_shadow_wrap) 대신 **몸 실루엣을 타고 오르는 먹색**(`c5.rise` 발목 3 → 무릎 9 → 허리 15 → 어깨 22, 머리는 꼭대기+9줄까지 남김, 윗면 물결 + 보라 테) ·
  잔상은 `c.ghosts` 여러 개가 겹쳐 떠오름 — 레버·버튼판 → 저울·등불 → 재민(jaemin_b 뒷모습) → 서윤 → 엄마(빗자루 sweep)/윤 팀장 → 셋 + 빈 책상. 회색 반투명(흑백 잔상 위 옅은 회색 덮기). 속삭임 8줄은 say.whisper, 마지막 속마음은 생각 풍선. 연타 체험(누를수록 먹색이 허리까지 오름)·째깍·엄마 목소리 깨어남·cut.6 대칭은 그대로.
  세로 화면은 무릎 단계부터 1배(잔상이 잘리지 않게, port:1 규칙).
- 시험 해시: `#sides`(어린이 7개) · `#sides&adult` · `#cut5`(`&adult`) · `#depthb`(반응 보강 어린이 6장면) · `#depthba&adult`.
- 녹화: `shots_dir/depth_{cut5,cut5_adult,sides,sides_adult,conflict,conflict_adult}_land.mp4` · `depth_{cut5,sides,conflict}_port.mp4`(375×740) + `key_depth_*/`(낱장 png 지움).

## 10. 갈등 고조 장치(conflict_peak_v1) — 어린이 peak.k1~k10 · 어른 peak.a1~a10 (11/27)
- 파일: `scenes/zpeak_kid.js` · `scenes/zpeak_adult.js`(이름 z — 모든 장면·side_kid 배치 뒤에 읽힘). 새 장면 없이 **기존 장면에 비트를 끼움**: `inject(id, {mark}|{say:글 일부}|'start'|'end', ctx => [비트…], patch)`.
  자리: k1/a1 class_conflict·a_meeting '3.choice'/'2.choice' 앞 · k2/a2 b12_morning 끝 · k3/a3 b12_night '2.note' 앞 · k4/a4 b23_school 재민 등장 앞(+재민 첫 대사 앞 4쪽) · k5/a5 b23_night 전원 앞(+끝 3쪽) ·
  k6/a6 b34_school 맨 앞(표식 '목요일 오후'로 바꿈) · k7/a7 b34_school 선택 앞 · k8/a8 b34_school 끝 · k9/a9 b45_school 맨 앞(원래 첫 비트의 페이드·표식 지움) · k10/a10 b45_school 끝(골목 단 'al' 추가 → cut.5).
- 효과음 표본 `D.SMP.play(name, vol, rate)`: BAZE(ElevenLabs SFX)로 만든 mp3 7개(`src/px/director/sfx/`: door_slam · paper_tear · water_spill · crossing_bell · clock_tick · phone_buzz · ruler_skid) → build_dir/build_px 가 `window.DIR_SFX`(base64)로 넣음.
- 인서트 더함(D.INS.KIND): clock(insTxt 시각, S.insFast) · ruler(col) · knob(insDrop) · tear · photo · mirror · coin · hole(adult) / 어른 coffee · lockfile(lock) · slide.
  **가로 화면(격자 W≥280·H≥180)에선 인서트를 2배로**(136×96 판에 그려 정수 확대) — side0_kit.js INS.draw.
- 엔진: 휴대폰 창 제목 `S.phone.title`(모둠·단체방 이름, 폭 계산 포함) · 장면 표식이 화면보다 길면 ' · ' 에서 두 줄.
- 시험: `#peaks` · `#peaksa&adult`. 녹화 shots_dir/peaks_{kid_land,kid_port,adult_land,adult_port}(오류 0, cut.5 까지 완주). astra(BAZE) 디자인 검토 반영: 쇠자 선 꺾임·그림자, 마감 10분 표식·두 친구 간격, 눈길 틴트 낮춤, 장표 번호·띠 여백.
