# 선택: 마음이 머무는 갈래

트롤리 딜레마와 철학사 딜레마를 다루는 도트 웹게임입니다. 어린이판과 어른판이 있습니다.
주인공 '지우'는 학교(어른판은 회사)에서 누구의 잘못도 아닌 갈등을 겪습니다. 그러다 낡은 게임 속 선로 위에서 선택을 거듭하며 "내가 한 선택이 결국 나였다"는 것을 알아 갑니다.

- **플레이**: [`index.html`](index.html) — 파일 하나로 실행됩니다. 브라우저로 열거나 GitHub Pages로 배포하면 됩니다.
- **연출 시범**: [`director.html`](director.html) — 컷신만 따로 봅니다. 주소 뒤에 `#sides`, `#peaks`, `#peaksa&adult`를 붙이면 해당 장면 묶음이 나옵니다.
- **조작**
  - 키보드: ←/→로 고르고 Enter·Space로 정합니다.
  - 터치·마우스: 같은 칸을 두 번 눌러 정합니다.
  - PC·태블릿·휴대전화 모두 지원합니다.

## 구성
| 폴더·파일 | 내용 |
|---|---|
| `02_build/game/src/px/` | 게임 엔진·화면·흐름(flow.js, tutorial.js, side*.js 등) |
| `02_build/game/src/px/director/` | 컷신 연출 엔진과 장면(scenes/*.js). 사용법은 `DSL.md` |
| `02_build/game/src/px/director/sfx/` | 효과음 mp3(ElevenLabs로 생성) |
| `02_build/game/assets_src/`, `02_build/images/` | 도트 그림 원본 |
| `02_build/game/tools/` | 그림 생성·녹화·시험 도구(Python) |
| `02_build/script/neon/` | 대본(어린이·어른), 조사 다듬기본 `*_p.md`, 스토리 보강·갈등 고조 문서 |
| `00_brief.md`, `01_plan*.md`, `03_review*.md` | 기획·결정 기록·검토 문서 |
| `RUNBOOK_overnight.md` | 작업 진행 기록 |

## 빌드
```bash
cd 02_build/game
node build_dir.js   # 컷신 → director_test.html
node build_px.js    # 게임 → index_px.html (루트 index.html 로 복사해 배포)
node build_code.js  # src/px 코드만 고쳤을 때: 그림·글꼴은 그대로 두고 코드만 바꿔 루트 index.html · director.html 까지 갱신(그림 도구 없이 됨)
```

녹화·스크린숏 폴더(`shots*`, 약 2GB)와 음악 렌더 wav는 저장소에 넣지 않았습니다.
