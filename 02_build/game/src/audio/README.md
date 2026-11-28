# 마음역 광차 — 소리(BGM·효과음)

샘플 없이 수식 합성(python/numpy)으로 오프라인 렌더 → MP3 → base64 한 파일(`audio_data.js`) + 재생기(`audio.js`).

## 파일

| 파일 | 하는 일 |
|---|---|
| `synth.py` | 악기(오르골·첼레스타·피아노·하프·현·바이올린·트레몰로 현·플루트·칩 펄스·부드러운 베이스·첼로)와 타악(브러시·셰이커·쿵·시계·덜컹), 잔향, 렌더 |
| `compose.py` | 곡 5개 작곡·렌더 → `../../tools/audio_render/<곡>.wav/.json` |
| `sfx.py` | 효과음 8개 → `../../tools/audio_render/sfx_<이름>.wav` |
| `pack.py` | MP3 인코딩(ffmpeg libmp3lame) → `audio_data.js`, `listen.html` |
| `audio.js` | 재생기 `window.MDG_AUDIO` |
| `audio_data.js` | 자동 생성 데이터 `window.MDG_AUDIO_DATA` (2.4MB, 손대지 말 것) |
| `listen.html` | 한 파일 듣기 페이지(곡·이음매·긴장 층·효과음·음량) |
| `check_browser.js`, `check.py` | 검사(실제 Chrome 디코딩·반복 재생 + 수치) → `check.md` |

다시 만들기(약 1분):

```
cd 02_build/game/src/audio
python3 compose.py && python3 sfx.py && python3 pack.py && node check_browser.js > /dev/null && python3 check.py > /dev/null
```

## 곡

모두 '마음역 주제'(F장조, A 8마디 + B 8마디) 하나에서 나온다.

| id | 쓰는 곳 | 빠르기·조 | 반복 | 짜임 |
|---|---|---|---|---|
| `title` | 타이틀 | 84 BPM, F장조 | 68.6초(전주 2마디 뒤) | 오르골 펼친화음 전주 → A: 오르골 주제 + 하프·첼로 → A': 바이올린이 주제를 받고 둘째 현·피아노·첼레스타 → B: 플루트 + 바이올린 겹침, 하프 글리산도로 처음으로 |
| `station` | 도입·시작 설정·간이역 | 64 BPM, F장조 | 60초 | 피아노가 주제를 한 옥타브 낮게 여리게, 하프 4분음 펼친화음, 아주 작은 현 — 대화 뒤에 깔리는 용도 |
| `field_ch1` | 1장 필드(선로 달리기) | 100 BPM, F장조 | 48초 | 셰이커 16분 '칙-카'·1·3박 쿵·2·4박 브러시·두 마디마다 덜컹-덜컹, 걷는 베이스(근음-5도), 칩 펄스가 주제 A를 통통 끊어서, 플루트·첼레스타가 새 가락 C |
| `tension` | field_ch1 위 긴장 층 | 100 BPM | 48초(필드와 같음) | 낮은 현 트레몰로·시계 똑딱·높은 현 '한숨'(5도 반음 위에서 기대었다 내려앉음) |
| `calm` | 결과 장면·철학자 도감 | 60 BPM, B♭장조 | 32초 | 첼레스타가 주제 첫 동기로 위로 가락, 현 패드·하프·첼로 |

효과음: `lever` 쇠 레버 철컥 · `clack` 선로 덜컹 2회 · `brake` 부드러운 끼익 · `whoosh` 안개 · `cursor` 커서 똑 · `confirm` 확정 딩(오르골 두 음) · `page` 넘김 · `stamp` 도장.

## API (`window.MDG_AUDIO`)

```js
MDG_AUDIO.unlock();                       // 첫 입력 때 자동으로도 불림(pointerdown/touchend/mousedown/keydown). 그 전엔 소리 없음
MDG_AUDIO.play('title', { fade: 1.0 });   // 크로스페이드(초). 같은 곡이면 무시. unlock 전이면 기억했다가 unlock 때 시작
MDG_AUDIO.play('field_ch1');              // 긴장 층(tension)이 같은 시각에 음량 0으로 함께 시작
MDG_AUDIO.tension(true);                  // 고르는 동안: 긴장 층 1.5초에 걸쳐 올림 + 필드 ×0.8
MDG_AUDIO.tension(false);                 // 고른 뒤: 1.0초에 걸쳐 내림. 다른 곡으로 바꾸면 자동 꺼짐
MDG_AUDIO.stop({ fade: 0.8 });
MDG_AUDIO.sfx('lever');                   // 같은 효과음 35ms 안 연타는 하나로
MDG_AUDIO.setVolume({ music: 0.8, sfx: 0.8 });  // 0~1, localStorage 'mdg_audio_v1'에 저장
MDG_AUDIO.mute(true);
MDG_AUDIO.getVolume();  // {music, sfx, muted}
MDG_AUDIO.current();    // 지금 곡 id 또는 null
```

- 그 밖의 옵션: `play(id, {restart:true})` 처음부터 다시, `play(id, {offset: 초})` 그 위치부터.
- AudioContext가 없거나, 디코딩이 실패하거나, localStorage가 막혀도 오류 없이 조용히 넘어간다.
- 화면이 숨겨지면(탭 전환) 멈추고 돌아오면 이어서 난다.
- 메모리: 디코딩한 곡은 최근 3개만 들고 있다(32 kHz 스테레오 1분 ≈ 15MB).

권장 훅(화면 쪽에서 판단): 타이틀 `play('title')` → 시작 설정·도입·간이역 `play('station')` → 장 필드 `play('field_ch1')` → 문항 고르기 시작 `tension(true)` → 고름/시간 초과 `tension(false)` + `sfx('lever')`(레버) 또는 `sfx('brake')`(멈춤) → 결과 장면·도감 `play('calm')` → 다음 문항 `play('field_ch1')`. 커서 이동 `sfx('cursor')`, 확정 `sfx('confirm')`, 대화 넘김 `sfx('page')`, 기차표·도장 `sfx('stamp')`, 안개 `sfx('whoosh')`, 갈림길 통과 `sfx('clack')`.

## build_px.js에 넣는 법 (화면 담당이 반영 — 여기서는 고치지 않음)

1. `src/px/shell_px.html`의 `<script>/*PX*/</script>` **앞**에 두 줄을 넣는다(데이터 → 재생기 순서):

   ```html
   <script>/*AUDIO_DATA*/</script>
   <script>/*AUDIO*/</script>
   ```

2. `build_px.js`의 `.replace('/*PX*/', ...)` **앞**에 두 개를 더한다(`guard`로 `</script` 막기, 함수형 replace로 `$` 문자 보호):

   ```js
   const AUD = path.join(SRC, 'audio');
   // ...
     .replace('/*AUDIO_DATA*/', () => guard(fs.readFileSync(path.join(AUD, 'audio_data.js'), 'utf8')))
     .replace('/*AUDIO*/', () => guard(fs.readFileSync(path.join(AUD, 'audio.js'), 'utf8')))
   ```

3. 화면 코드에서는 `window.MDG_AUDIO && MDG_AUDIO.play(...)`처럼 있는지 확인하고 부른다(소리 없는 빌드에서도 돌게).
4. 설정 화면에 음악·효과음 밀대와 '소리 끄기'를 두면 `setVolume`/`mute`로 이어 주면 된다(값은 재생기가 저장).

용량: `index_px.html`이 약 2.4MB 커진다. base64 풀기·디코딩은 첫 입력 뒤 곡을 처음 틀 때 한 번(곡당 수십~수백 ms).

## 반복 이음매를 어떻게 없앴나

1. 같은 음은 같은 난수로 렌더(`synth.reseed`) → 같은 음악은 몇 번 렌더해도 표본까지 같다.
2. 파일 = [처음 재생: 전주+본문(앞 판 잔향 없음)] + [본문 첫 T초 위에 본문 끝 잔향을 겹친 것 + 0.3초]. 반복 = [전주+T, 끝+T). T(3~4.5초) 뒤에는 두 경우가 같으므로 거기서 뛴다.
3. MP3는 반복 끝과 시작을 따로 부호화해 아주 작은 어긋남이 남는다 → `audio_data.js`에 이음매 앞뒤 16 ms의 원본 PCM을 실어 두고, 재생기가 디코딩 직후 그 자리를 크로스페이드로 덮는다(디코딩은 32 kHz OfflineAudioContext에서 해서 표본 위치가 원본과 같음. 위치가 안 맞는 디코더면 덮지 않음).
4. Chrome에서 실제로 반복 재생해 이음매 ±10 ms가 원본과 -150 dB(title은 -56 dB) 차이임을 확인 — `check.md`.
