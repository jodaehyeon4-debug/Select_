/* 프롤로그 연출 대본 4장면 (어린이판) — DSL v1 (src/px/director/DSL.md)
 * 등록 장면:
 *   1) dir.class_conflict (real.pro.1 교실 모둠 갈등 → dir.walk_home)
 *   2) dir.walk_home      (real.pro.2 하굣길 회상 → dir.shop_enter)
 *   3) dir.dinner_night   (real.pro.4 저녁 식탁 + 밤 방 뒤척임 → dir.computer_on)
 *   4) dir.computer_on    (real.pro.5 몰래 컴퓨터 켜기 → cut.1)
 * 원칙: 좌우 표기 금지 / 무섭지 않게 / 엄마는 다정하지만 바쁜 보통 엄마 / 대사는 확정 현실 대본 바탕
 * 참고: dir.walk_home이 dir.shop_enter로 바로 이어질 때 대사 중복을 피하기 위해
 *       dir.walk_home은 재민·서윤 목소리 회상과 보도블록 선 밟기에 집중하고,
 *       dir.shop_enter 도입의 "재민이 말 들으면…" 속마음으로 자연스럽게 바통을 넘김.
 *
 * // NEED: (Claude 도트 제작 필요 목록 — 기존 DSL/shop_enter 자산 외 신규)
 * // NEED: [배우 시트] jaemin — idle, talk, plead, arms_cross, walk (5학년 남학생, 활달·살짝 고집)
 * // NEED: [배우 시트] seoyun — idle, talk, point, pack_pencil, walk (5학년 여학생, 단정·진지)
 * // NEED: [배우 시트] mom — idle_warm, serve_dish, talk, nod, walk, kitchen_busy (앞치마 차림의 다정하고 바쁜 보통 엄마)
 * // NEED: [hero 추가 애니] hand_up, hand_down (어정쩡하게 손 들었다 내리기)
 * // NEED: [hero 추가 애니] sit_desk, write, erase, brush_crumbs (책상 앉기, 수첩 쓰기, 지우개질, 가루 털기)
 * // NEED: [hero 추가 애니] walk_line, balance, stumble, turn_away (보도블록 선 밟기, 균형, 삐끗, 골목 쪽으로 꺾기)
 * // NEED: [hero 추가 애니] sit_eat, sit_nod, spoon_freeze, spoon_down (식탁 앉기, 고개 끄덕, 숟가락 멈춤, 내려놓기)
 * // NEED: [hero 추가 애니] bed_lie, bed_wide, bed_toss, bed_situp, tiptoe (이불 속 눕기, 눈 말똥, 뒤척임, 일어나기, 까치발)
 * // NEED: [hero 추가 애니] sit_chair, peek_back, reach_desk, insert_cd, sit_glow (의자 앉기, 방문 쪽 살피기, 상자 열기, CD 넣기, 푸른 모니터 빛에 비친 얼굴)
 * // NEED: [배경 겹] bg_cls_sky, bg_cls_room, bg_cls_fg (노을 지는 5학년 교실·창밖 하늘·모둠 책상·앞문/뒷문)
 * // NEED: [배경 겹] bg_st_far, bg_st_main (노을 하굣길·보도블록 선이 또렷한 인도·좁은 골목 입구; 하늘/앞겹은 bg_ex_sky, bg_ex_fg 재사용)
 * // NEED: [배경 겹] bg_kit_wall, bg_kit_fg (따뜻한 저녁 부엌·식탁·가스레인지 쪽)
 * // NEED: [배경 겹] bg_bed_wall, bg_bed_fg (아늑하고 어둑한 밤 주인공 방·침대·창문·책상)
 * // NEED: [배경 겹] bg_room_night_wall, bg_room_night_fg (밤 주인공 방·방문과 컴퓨터 책상 중심 구도)
 * // NEED: [소품] prop_cls_door(5) (교실 미닫이문 닫힘→열림)
 * // NEED: [소품] prop_map(2) (모둠 책상 위 반쯤 빈 '우리 동네 큰 지도' 전지)
 * // NEED: [소품] prop_notebook(4) (노란 수첩 '그랬더라면': 펼침/글씨/지우기/지우개 가루)
 * // NEED: [소품] prop_pencilcase(2) (서윤 필통: 열림/닫힘)
 * // NEED: [소품] prop_steam(4) (국그릇 김 루프)
 * // NEED: [소품] prop_clock_night(4) (밤 방 벽시계 초침 루프)
 * // NEED: [소품] prop_room_door(2) (닫힌 방문, 문틈 아래 은은한 복도 불빛선)
 * // NEED: [소품] prop_cd_case(3) ('오래뜰 5호선' CD 상자: 닫힘/열림+CD/빈 상자)
 * // NEED: [소품] prop_pc_tower(4) (컴퓨터 본체: 꺼짐/트레이 열림/CD 장착/전원 LED 켜짐)
 * // NEED: [소품] prop_monitor(4) (모니터: 꺼짐/깜빡/푸른 빛 루프 2칸)
 * // NEED: [입자 burst.kind] crumb (지우개 가루 튀김; 미구현 시 dust 폴백 가능)
 * // NEED: [효과음 sfx] slide_door, zip, pencil, erase, scuff, clink, rustle, creak_soft, case_open, tray_open, cd_click, pc_boot, crt_on
 */
(function () {
  'use strict';
  const D = window.Director = window.Director || {};
  D.scenes = D.scenes || {};

  // =========================================================================
  // 1. dir.class_conflict — real.pro.1 교실 모둠 갈등 (약 55초)
  // =========================================================================
  D.scenes['dir.class_conflict'] = function (ctx) {
    const T = {
      jm1: '사촌 배웅하느라 못 그렸어.',
      jm2: '오늘 밤에 꼭 그려 올게.\n내일 맞추자.',
      sy1: '내일 나 병원이라 조퇴해.',
      sy2: '오늘 칸 안 정하면\n금요일에 다 늦어.',
      heroMid: '칸만 대충 비워 두면…',
      heroEnd: '(아까 누구 편을\n들었어야 했나.)',
    };
    return {
      id: 'dir.class_conflict',
      next: 'dir.walk_home',
      start: 'cls',
      stages: {
        cls: {
          w: 448, floor: 150, ambient: 'room', wood: true, vignette: 0.22, bgColor: '#2D223E',
          layers: [
            { img: 'bg_cls_sky', par: 0.15 },
            { img: 'bg_cls_room', par: 1 },
            { img: 'bg_cls_fg', par: 1.25, front: true },
          ],
          props: {
            doorA: { sheet: 'prop_cls_door', x: 32, y: 92, z: 3 },
            doorB: { sheet: 'prop_cls_door', x: 388, y: 92, z: 3 },
            map: { sheet: 'prop_map', x: 194, y: 112, z: 6, frame: 0 },
            notebook: { sheet: 'prop_notebook', x: 218, y: 116, z: 7, frame: 0 },
            pencilcase: { sheet: 'prop_pencilcase', x: 254, y: 114, z: 7, frame: 0 },
            clock: { sheet: 'prop_pendulum', x: 120, y: 48, z: 3, anim: 'loop', fps: 3, tick: true },
          },
          lights: [
            { x: 116, y: 78, r: 46, a: 0.24, k: 0.5, col: '#F8B978' },
            { x: 296, y: 78, r: 46, a: 0.24, k: 0.5, col: '#F8B978' },
          ],
          beams: [
            { x0: 82, x1: 138, x0b: 126, x1b: 192, y0: 44, y1: 150, a: 0.24, dust: 22 },
            { x0: 266, x1: 322, x0b: 310, x1b: 374, y0: 44, y1: 150, a: 0.22, dust: 18 },
          ],
        },
      },
      actors: {
        jaemin: { sheet: 'jaemin', stage: 'cls', x: 174, dir: 1, anim: 'idle', z: 10 },
        hero: { sheet: 'hero', stage: 'cls', x: 224, dir: 1, anim: 'idle', z: 9 },
        seoyun: { sheet: 'seoyun', stage: 'cls', x: 274, dir: -1, anim: 'idle', z: 10 },
      },
      // 지우개질 프레임에 맞춰 사각사각 소리와 지우개 가루 입자 동기화
      tick(S, api) {
        const h = S.actors.hero;
        if (!h || h.anim !== 'erase') return;
        const f = api.frame(h);
        if (f !== h._ef) {
          h._ef = f;
          if (f === 1 || f === 3) {
            api.sfx('erase');
            api.burst({ kind: 'crumb', x: 224, y: 120, n: 3 });
          }
        }
      },
      beats: [
        // ── 1. 노을 진 방과 후 교실: 마주 선 두 친구 ──
        { mark: '1.open', letterbox: true, cam: { x: 48, zoom: { lv: 1, at: { x: 224, y: 120 } } }, trans: { type: 'fade', out: false, ms: 1000 }, par: true },
        { wait: 700 },
        { actor: { id: 'hero', face: -1 }, emote: { who: 'jaemin', icon: 'sweat', ms: 1300 }, wait: 300 },
        // ── 2. 재민과 서윤의 엇갈림 ──
        { mark: '2.argue', say: { who: 'jaemin', text: T.jm1, talk: 'talk', after: 'idle', ms: 850 } },
        { actor: { id: 'jaemin', anim: 'plead' }, say: { who: 'jaemin', text: T.jm2, input: true, talk: 'plead', after: 'idle' } },
        { actor: { id: 'hero', face: 1 }, emote: { who: 'seoyun', icon: 'cloud', ms: 1400 }, wait: 350 },
        { actor: { id: 'seoyun', anim: 'point' }, say: { who: 'seoyun', text: T.sy1, talk: 'talk', after: 'idle', ms: 850 } },
        { cam: { shake: { amp: 1, ms: 180 } }, say: { who: 'seoyun', text: T.sy2, input: true, talk: 'talk', after: 'idle' } },
        // ── 3. 주인공이 어정쩡하게 손을 들었다 내림, 두 친구는 각자 나감 ──
        { mark: '3.hand', cam: { zoom: { lv: 2, at: 'hero' } }, emote: { who: 'hero', icon: 'sweat', ms: 1100 }, wait: 300 },
        { actor: { id: 'hero', play: 'hand_up', hold: 200 } },
        { say: { who: 'hero', mono: true, text: T.heroMid, cps: 13, ms: 900 } },
        { cam: { zoom: { lv: 1, at: { x: 224, y: 122 } } }, wait: 250 },
        // 재민은 팔짱을 낀 채, 서윤은 연필을 필통에 챙겨 서로 다른 문으로 나감
        { actor: { id: 'jaemin', play: 'arms_cross', hold: 200 }, emote: { who: 'jaemin', icon: 'cloud', ms: 1100 }, par: true },
        { actor: { id: 'seoyun', play: 'pack_pencil', then: 'idle' }, prop: { id: 'pencilcase', frame: 1 }, sfx: 'zip', wait: 500 },
        { actor: { id: 'hero', play: 'hand_down', then: 'look_down' }, emote: { who: 'hero', icon: 'tangle', ms: 2800 }, par: true },
        { actor: { id: 'jaemin', walk: { to: 52, speed: 0.62, anim: 'walk', nowait: true } }, par: true },
        { actor: { id: 'seoyun', walk: { to: 396, speed: 0.58, anim: 'walk', nowait: true } } },
        { wait: 900 },
        { prop: [{ id: 'doorA', play: 'once', fps: 6 }, { id: 'doorB', play: 'once', fps: 6 }], sfx: 'slide_door', wait: 450 },
        { actor: { id: 'jaemin', show: false }, par: true },
        { actor: { id: 'seoyun', show: false }, prop: [{ id: 'doorA', frame: 0 }, { id: 'doorB', frame: 0 }], sfx: 'thump', wait: 500 },
        // ── 4. 혼자 남은 교실: 수첩에 썼다 지우는 지우개질과 가루 ──
        { mark: '4.eraser', music: { play: 'calm', fade: 3000 }, cam: { zoom: { lv: 2, at: { x: 224, y: 124 } } }, wait: 500 },
        { actor: { id: 'hero', play: 'sit_desk', then: 'write' }, wait: 250 },
        { prop: { id: 'notebook', frame: 1 }, sfx: 'pencil', wait: 750 },
        { actor: { id: 'hero', anim: 'sit_desk' }, emote: { who: 'hero', icon: 'dots', ms: 900 }, wait: 650 },
        { actor: { id: 'hero', play: 'erase', times: 3, then: 'sit_desk' }, prop: { id: 'notebook', frame: 2 }, emote: { who: 'hero', icon: 'tangle', ms: 2600 } },
        { prop: { id: 'notebook', frame: 3 }, actor: { id: 'hero', play: 'brush_crumbs', then: 'look_down' }, burst: { kind: 'crumb', x: 226, y: 122, n: 8 }, wait: 400 },
        { actor: { id: 'hero', play: 'sigh', hold: 200 }, emote: { who: 'hero', icon: 'sigh', ms: 900 }, wait: 300 },
        { say: { who: 'hero', think: true, text: T.heroEnd, ms: 1300 } },
        { wait: 350 },
        { trans: { type: 'fade', out: true, ms: 900 }, mark: 'end', end: true },
      ],
      onSkip(S) {
        if (S.actors.jaemin) S.actors.jaemin.show = false;
        if (S.actors.seoyun) S.actors.seoyun.show = false;
      },
    };
  };

  // =========================================================================
  // 2. dir.walk_home — real.pro.2 하굣길 회상 (약 45초, → dir.shop_enter)
  // =========================================================================
  D.scenes['dir.walk_home'] = function (ctx) {
    const T = {
      echoJm: '(재민: "내일 맞추자.")',
      echoSy: '(서윤: "금요일에 다 늦어.")',
      fast1: '(재민이 말도 맞고…)',
      fast2: '(서윤이 말도 맞는데…)',
      oops: '아, 선 밟았네.',
    };
    return {
      id: 'dir.walk_home',
      next: 'dir.shop_enter',
      start: 'st',
      stages: {
        st: {
          w: 640, floor: 150, ambient: 'wind', leaves: 0.015, birds: 3, bgColor: '#37284E',
          layers: [
            { img: 'bg_ex_sky', par: 0.12 },
            { img: 'bg_st_far', par: 0.45 },
            { img: 'bg_st_main', par: 1 },
            { img: 'bg_ex_fg', par: 1.3, front: true },
          ],
          props: {
            sign: { sheet: 'prop_sign', x: 540, y: 88, z: 3, anim: 'loop', fps: 3 },
          },
          lights: [
            { x: 528, y: 48, r: 34, a: 0.38, pulse: true, dot: '#FFF5E0' },
          ],
        },
      },
      actors: {
        hero: { sheet: 'hero', stage: 'st', x: 18, dir: 1, anim: 'walk_line', z: 10 },
      },
      beats: [
        // ── 1. 보도블록 선만 밟으며 느리게 걷기 ──
        { mark: '1.line', letterbox: true, cam: { x: 0, follow: 'hero', lead: 26, k: 0.06, zoom: { lv: 1, at: 'hero' } }, trans: { type: 'fade', out: false, ms: 900 }, music: { play: 'calm', fade: 2200 }, par: true },
        { actor: { id: 'hero', walk: { to: 146, speed: 0.34, anim: 'walk_line' } } },
        { actor: { id: 'hero', play: 'balance', then: 'walk_line' }, emote: { who: 'hero', icon: 'dots', ms: 900 }, wait: 350 },
        // ── 2. 재민·서윤 목소리가 생각 풍선으로 번갈아 떠오름 (걸음이 느려짐) ──
        { mark: '2.echo', actor: { id: 'hero', walk: { to: 256, speed: 0.28, anim: 'walk_line', nowait: true } } },
        { say: { who: 'hero', think: true, text: T.echoJm, ms: 850 }, emote: { who: 'hero', icon: 'cloud', ms: 1500, side: -1 } },
        { actor: { id: 'hero', walk: { to: 332, speed: 0.24, anim: 'walk_line', nowait: true } } },
        { say: { who: 'hero', think: true, text: T.echoSy, ms: 850 }, emote: { who: 'hero', icon: 'sweat', ms: 1200, side: 1 } },
        // ── 3. 생각이 엉키며 걸음이 빨라졌다가 선을 삐끗 밟고 멈춤 ──
        { mark: '3.faster', emote: { who: 'hero', icon: 'tangle', ms: 2600 }, actor: { id: 'hero', walk: { to: 442, speed: 0.62, anim: 'walk', nowait: true } } },
        { say: { who: 'hero', think: true, text: T.fast1, cps: 20, ms: 550 } },
        { say: { who: 'hero', think: true, text: T.fast2, cps: 20, ms: 550 } },
        { until: S => !S.actors.hero.walk },
        { actor: { id: 'hero', play: 'stumble', then: 'look_down' }, sfx: 'scuff', cam: { shake: { amp: 1.2, ms: 180 } }, emote: { who: 'hero', icon: 'exclaim', ms: 800 }, wait: 400 },
        { say: { who: 'hero', mono: true, text: T.oops, input: true } },
        { actor: { id: 'hero', play: 'sigh', hold: 200 }, emote: { who: 'hero', icon: 'sigh', ms: 900 }, wait: 350 },
        // ── 4. 평소 안 가던 좁은 골목으로 발이 꺾임 → dir.shop_enter ──
        { mark: '4.alley', cam: { follow: null, zoom: 0, pan: { to: 300, ms: 1400, ease: 'sine' } }, gust: 0.55, leaves: 0.025, par: true },
        { hero: 'look_up', wait: 500 },
        { actor: { id: 'hero', walk: { to: 534, speed: 0.42, anim: 'walk_sad' } } },
        { hero: 'hesitate', emote: { who: 'hero', icon: 'dots', ms: 1000 }, wait: 550 },
        { actor: { id: 'hero', play: 'turn_away', then: 'walk_sad' }, wait: 250 },
        { actor: { id: 'hero', walk: { to: 562, speed: 0.34, anim: 'walk_sad' } }, trans: { type: 'fade', out: true, ms: 900 } },
        { mark: 'end', end: true },
      ],
      onSkip() {},
    };
  };

  // =========================================================================
  // 3. dir.dinner_night — real.pro.4 저녁 식탁 + 밤 이불 속 뒤척임 (약 60초)
  // =========================================================================
  D.scenes['dir.dinner_night'] = function (ctx) {
    const nick = (ctx && ctx.nick) || '{별명}';
    const T = {
      momAsk: nick + ', 오늘 학교\n별일 없었어?',
      heroAns: '네, 별일 없었어요.',
      bedThink1: '(눈 감아도\n전지 빈칸만 떠올라…)',
      bedThink2: '(잠이 안 와…)',
    };
    return {
      id: 'dir.dinner_night',
      next: 'dir.computer_on',
      start: 'kit',
      stages: {
        kit: {
          w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.16, bgColor: '#2E2334',
          layers: [
            { img: 'bg_kit_wall', par: 1 },
            { img: 'bg_kit_fg', par: 1.2, front: true },
          ],
          props: {
            steam1: { sheet: 'prop_steam', x: 186, y: 112, z: 11, anim: 'loop', fps: 4 },
            steam2: { sheet: 'prop_steam', x: 222, y: 112, z: 11, anim: 'loop', fps: 3 },
          },
          lights: [
            { x: 204, y: 92, r: 62, a: 0.32, k: 0.6, col: '#FFE1A8' },
          ],
          bulbs: [
            { x: 204, y: 10, len: 24, per: 2800, base: 0.4 },
          ],
        },
        bed: {
          w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.3, bgColor: '#171B30',
          layers: [
            { img: 'bg_bed_wall', par: 1 },
            { img: 'bg_bed_fg', par: 1.2, front: true },
          ],
          props: {
            clock: { sheet: 'prop_clock_night', x: 220, y: 50, z: 3, anim: 'loop', fps: 2, tick: true },
            cd: { sheet: 'prop_cd', x: 318, y: 112, z: 6, frame: 0 },
          },
          lights: [
            { x: 268, y: 74, r: 52, a: 0.2, k: 0.5, col: '#A8C2EE' },
            { x: 322, y: 116, r: 22, a: 0.18, pulse: true, col: '#CFE2FF' },
          ],
          beams: [
            { x0: 242, x1: 294, x0b: 282, x1b: 344, y0: 44, y1: 150, a: 0.16, dust: 14 },
          ],
        },
      },
      actors: {
        hero: { sheet: 'hero', stage: 'kit', x: 168, dir: 1, anim: 'sit_eat', z: 10 },
        mom: { sheet: 'mom', stage: 'kit', x: 248, dir: -1, anim: 'serve_dish', z: 9 },
      },
      beats: [
        // ── 1. 따뜻한 저녁 식탁: 엄마의 다정한 안부, 짧은 대답 ──
        { mark: '1.dinner', letterbox: true, cam: { x: 28, zoom: { lv: 1, at: { x: 204, y: 120 } } }, trans: { type: 'fade', out: false, ms: 900 }, music: { play: 'calm', fade: 2600 }, par: true },
        { wait: 500 },
        { actor: { id: 'mom', play: 'serve_dish', then: 'idle_warm' }, sfx: 'clink', wait: 350 },
        { say: { who: 'mom', text: T.momAsk, input: true, talk: 'talk', after: 'idle_warm' } },
        { actor: { id: 'hero', play: 'sit_nod', then: 'sit_eat' }, emote: { who: 'hero', icon: 'sweat', ms: 700 }, wait: 200 },
        { say: { who: 'hero', text: T.heroAns, input: true, talk: 'talk', after: 'sit_eat' } },
        // ── 2. 엄마는 바쁘게 부엌 일로 돌아서고, 주인공의 숟가락이 허공에 멈춤 ──
        { mark: '2.spoon', actor: { id: 'mom', play: 'nod', then: 'walk' }, wait: 250 },
        { actor: { id: 'mom', walk: { to: 326, speed: 0.48, anim: 'walk', then: 'kitchen_busy', nowait: true } }, par: true },
        { cam: { zoom: { lv: 2, at: { x: 170, y: 124 } } }, actor: { id: 'hero', play: 'spoon_freeze' }, wait: 800 },
        { emote: { who: 'hero', icon: 'tangle', ms: 2200 }, sfx: 'clink', wait: 1100 },
        { actor: { id: 'hero', play: 'spoon_down', then: 'look_down' }, wait: 750 },
        { trans: { type: 'fade', out: true, ms: 1000 }, music: { stop: true } },
        // ── 3. 밤 불 꺼진 방: 시계 초침, 천장, 창밖 불빛, 이불 속 뒤척임 ──
        { mark: '3.night', stage: 'bed', actor: { id: 'hero', stage: 'bed', x: 126, face: 1, anim: 'bed_wide' }, cam: { x: 0, zoom: { lv: 1, at: 'hero' } } },
        { trans: { type: 'fade', out: false, ms: 1000 }, wait: 900 },
        { emote: { who: 'hero', icon: 'dots', ms: 1100 }, wait: 750 },
        { actor: { id: 'hero', play: 'bed_toss', then: 'bed_wide' }, sfx: 'rustle', wait: 650 },
        { emote: { who: 'hero', icon: 'tangle', ms: 2600 }, say: { who: 'hero', think: true, text: T.bedThink1, ms: 1000 } },
        { actor: { id: 'hero', play: 'bed_toss', then: 'bed_lie' }, sfx: 'rustle', wait: 550 },
        { emote: { who: 'hero', icon: 'sigh', ms: 900 }, say: { who: 'hero', think: true, text: T.bedThink2, ms: 750 } },
        // 창밖 불빛이 책상 위 CD 상자에 은은히 비침
        { cam: { zoom: 0, pan: { to: 44, ms: 1200, ease: 'sine' } }, light: { i: 1, a: 0.42 }, wait: 250 },
        { prop: { id: 'cd', play: 'loop', fps: 5 }, sfx: 'sparkle', burst: { kind: 'spark', x: 322, y: 114, n: 5 }, wait: 850 },
        // ── 4. 결국 이불을 걷고 일어나 까치발로 책상 의자에 앉음 ──
        { mark: '4.getup', cam: { zoom: { lv: 1, at: 'hero' } }, wait: 350 },
        { actor: { id: 'hero', play: 'bed_situp' }, sfx: 'rustle', wait: 550 },
        { actor: { id: 'hero', x: 162, anim: 'idle' }, cam: { zoom: 0, follow: 'hero', lead: 24, k: 0.06 }, wait: 250 },
        { actor: { id: 'hero', walk: { to: 236, speed: 0.28, anim: 'tiptoe' } } },
        { actor: { id: 'hero', anim: 'stop' }, sfx: 'creak_soft', emote: { who: 'hero', icon: 'sweat', ms: 700 }, wait: 450 },
        { actor: { id: 'hero', walk: { to: 294, speed: 0.3, anim: 'tiptoe', then: 'sit_chair' } } },
        { wait: 350 },
        { trans: { type: 'fade', out: true, ms: 700 }, mark: 'end', end: true },
      ],
      onSkip() {},
    };
  };

  // =========================================================================
  // 4. dir.computer_on — real.pro.5 몰래 컴퓨터 켜기 (약 45초, → cut.1)
  // =========================================================================
  D.scenes['dir.computer_on'] = function (ctx) {
    const T = {
      t1: '(재민이도 맞고\n서윤이도 맞는데.)',
      t2: '(아까 내가 말을\n잘못 꺼냈나.)',
      oneRound: '한 판만 해 보고 자자.',
    };
    return {
      id: 'dir.computer_on',
      next: 'cut.1',
      start: 'room',
      stages: {
        room: {
          w: 384, floor: 150, ambient: 'room', wood: true, vignette: 0.32, bgColor: '#15182B',
          layers: [
            { img: 'bg_room_night_wall', par: 1 },
            { img: 'bg_room_night_fg', par: 1.2, front: true },
          ],
          props: {
            roomDoor: { sheet: 'prop_room_door', x: 48, y: 86, z: 3, frame: 0 },
            clock: { sheet: 'prop_clock_night', x: 156, y: 48, z: 3, anim: 'loop', fps: 2, tick: true },
            cdCase: { sheet: 'prop_cd_case', x: 240, y: 114, z: 7, frame: 0 },
            pcTower: { sheet: 'prop_pc_tower', x: 264, y: 102, z: 6, frame: 0 },
            monitor: { sheet: 'prop_monitor', x: 292, y: 90, z: 6, frame: 0 },
          },
          lights: [
            { x: 172, y: 68, r: 44, a: 0.16, k: 0.5, col: '#9EB8E8' },      // 0 창밖 은은한 빛
            { x: 282, y: 110, r: 46, a: 0, on: 0, col: '#7AD8F5' },         // 1 모니터 푸른 빛(켜질 때 점등)
            { x: 270, y: 122, r: 10, a: 0, on: 0, col: '#8BF2AA', dot: '#DCFFE6' }, // 2 본체 전원 LED
          ],
          beams: [
            { x0: 148, x1: 196, x0b: 184, x1b: 240, y0: 44, y1: 150, a: 0.14, dust: 14 },
          ],
        },
      },
      actors: {
        hero: { sheet: 'hero', stage: 'room', x: 248, dir: 1, anim: 'sit_chair', z: 10 },
      },
      beats: [
        // ── 1. 방문 쪽을 조용히 살피기 ──
        { mark: '1.door_check', letterbox: true, cam: { x: 64, zoom: { lv: 1, at: { x: 258, y: 118 } } }, trans: { type: 'fade', out: false, ms: 700 }, par: true },
        { wait: 500 },
        { actor: { id: 'hero', face: -1, play: 'peek_back' }, wait: 250 },
        { cam: { zoom: 0, pan: { to: 0, ms: 850, ease: 'io' } }, emote: { who: 'hero', icon: 'dots', ms: 1000 } },
        { wait: 650 },
        { cam: { pan: { to: 64, ms: 850, ease: 'io' } } },
        { actor: { id: 'hero', face: 1, anim: 'sit_chair' }, emote: { who: 'hero', icon: 'sigh', ms: 750 }, wait: 350 },
        // ── 2. 남은 속마음 ──
        { mark: '2.think', cam: { zoom: { lv: 1, at: { x: 262, y: 116 } } }, emote: { who: 'hero', icon: 'tangle', ms: 2400 }, wait: 200 },
        { say: { who: 'hero', think: true, text: T.t1, ms: 900 } },
        { say: { who: 'hero', think: true, text: T.t2, ms: 900 } },
        // ── 3. 낡은 CD 상자 열기 → "한 판만 해 보고 자자." ──
        { mark: '3.open_cd', actor: { id: 'hero', play: 'reach_desk', then: 'sit_chair' }, prop: { id: 'cdCase', frame: 1 }, sfx: 'case_open', wait: 300 },
        { burst: { kind: 'spark', x: 244, y: 114, n: 5 }, sfx: 'sparkle', wait: 350 },
        { say: { who: 'hero', mono: true, text: T.oneRound, input: true, cps: 15 } },
        // ── 4. CD를 본체에 딸깍 밀어 넣기 (근접 클로즈업) ──
        { mark: '4.click', cam: { zoom: { lv: 2, at: { x: 266, y: 114 } } }, prop: { id: 'pcTower', frame: 1 }, sfx: 'tray_open', wait: 400 },
        { actor: { id: 'hero', play: 'insert_cd', then: 'sit_chair' }, prop: [{ id: 'cdCase', frame: 2 }, { id: 'pcTower', frame: 2 }], sfx: 'cd_click', cam: { shake: { amp: 1, ms: 140 } }, wait: 450 },
        { prop: { id: 'pcTower', frame: 3 }, light: { i: 2, on: 1, a: 0.45 }, sfx: 'pc_boot', wait: 650 },
        // ── 5. 모니터가 푸르스름하게 켜지며 얼굴을 비춤 → cut.1 ──
        { mark: '5.glow', prop: { id: 'monitor', frame: 1 }, light: { i: 1, on: 1, flicker: 550, a: 0.5 }, sfx: 'crt_on', flash: 0.16, wait: 450 },
        { prop: { id: 'monitor', play: 'loop', fps: 4, frame: 2 }, light: { i: 1, on: 1, a: 0.68 }, music: { play: 'station', fade: 2200 }, actor: { id: 'hero', anim: 'sit_glow' }, emote: { who: 'hero', icon: 'sparkle', ms: 1600 }, wait: 650 },
        { cam: { zoom: { lv: 2, at: { x: 288, y: 106 } } }, wait: 750 },
        { trans: { type: 'iris', out: true, ms: 1050, x: 292, y: 104 }, mark: 'end', end: true },
      ],
      onSkip() {},
    };
  };
})();
