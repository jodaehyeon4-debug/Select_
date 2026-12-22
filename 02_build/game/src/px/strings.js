/* 선택: 마음이 머무는 갈래 — 화면 문구 한곳 모음(v4 액자 구조: 현실 ↔ 게임 속 게임 「오래뜰 5호선」)
 * 규칙: 대화창 한 쪽 최대 2줄(세로 화면은 4줄).
 *   게임 속 안내자 = 노진수(이름표 '노진수', 대사 속 호칭 '노 소장'), 광차 = '5호 광차'. 이야기 글은 모두 대본(text/ch1_v4.json).
 *   여기 문구는 안내·버튼·시스템 = 짧은 명사형/해요체.
 *   한 문장에 반말·존댓말 섞지 않음. 플레이어를 '너'로 부르는 질문형 금지. 선택지는 동사 하나로 짧게.
 * 대본 글(ch1_v4.json)·데이터(chapter1.json 사실·철학자)는 여기 없음 — 빌드가 그 파일을 그대로 읽는다.
 * 데이터 texts 의 'ui.{키}'(.kid/.adult)가 있으면 그것이 이긴다. */
(function () {
  'use strict';
  const S = window.PX_STR = {
    // 이름(게임 속 안내자·광차)
    'name.guide': '노진수', 'name.guideCall': '노 소장', 'name.car': '5호 광차',
    // 고르기 카드(기획 v4 4.3.2) — 갈래 표지 낱말(좌우 아님), 결과 줄(데이터 card 문구가 없을 때 장면 사실만)
    'card.up': '위 갈래', 'card.mid': '가운데 갈래', 'card.down': '아래 갈래',
    'gate.up': '위 차단기', 'gate.mid': '동전', 'gate.down': '아래 차단기',
    'card.toward': '{who} 쪽으로', 'card.empty': '빈 선로로',
    'card.again': '한 번 더 누르면 정해요',
    'card.againMouse': '한 번 더 클릭하면 정해요', 'card.againKey': 'Enter 키로 정해요', // 15절: 고른 칸 꼬리표(마우스·키보드)
    'card.keyHint': '방향키로 고르고 Enter로 정해요', 'card.tapHint': '카드를 눌러 살펴봐요', // 카드를 안 고른 채 Enter·빈 곳을 눌렀을 때만 잠깐 뜨는 안내
    // 논쟁판·조사(기획 v4 4.9)
    'debate.title': '철학자들은?', 'debate.split': '갈림', 'debate.me': '나',
    'debate.legend': '구름 = 이 철학자의 생각대로라면',
    'stat.kidHead': '조사한 사람들', 'stat.adultHead': '설문 결과', 'stat.phHead.kid': '철학자들', 'stat.phHead.adult': '철학자들의 판단',
    'stat.similar': '비슷한 질문', 'stat.secondary': '(2차 인용)',
    // 타이틀
    'title.name': '선택',
    'title.sub': '마음이 머무는 갈래',
    'title.new': '처음 하기',
    'title.cont': '이어 하기',
    'title.dex': '철학자 도감',
    'title.contSub': '기록 없음',
    'title.contAt': '{ch}장부터 · {mode}',
    'title.contSay': '아직 이어 할 기록이 없어요. 처음 하기로 시작해요.',
    'title.noStore': '저장이 안 되는 기기예요. 장 코드를 적어 두세요.',
    // 시작 설정(안내 글, 고르는 칸은 짧은 이름)
    'setup.mode': '어느 이야기로 시작할까요?',
    'setup.kid': '어린이 이야기', 'setup.kidSub': '초등 5~6학년',
    'setup.adult': '어른 이야기', 'setup.adultSub': '중학생부터',
    'setup.speed': '고르는 시간은 어떻게 할까요?',
    'setup.normal': '보통', 'setup.slow': '느긋하게', 'sec': '초',
    'setup.tts': '글을 소리 내어 읽어 줄까요?',
    'setup.ttsOn': '소리 내어 읽기', 'setup.ttsOff': '눈으로 읽기',
    'setup.nickHint': '이야기 속 내 이름이에요. 진짜 이름 말고 별명으로 골라요.',
    'setup.nickType': '직접 쓰기', 'setup.nickDone': '확인',
    'setup.nickLabel': '별명',
    'setup.nickSame': '이 기기에 같은 별명이 있어요.',
    'setup.same.cont': '이어서 하기', 'setup.same.new': '새로 하기',
    'ticket.title': '이야기 카드', 'ticket.nick': '별명', 'ticket.train': '이야기', 'ticket.time': '시간',
    'ticket.kid': '어린이', 'ticket.adult': '어른',
    'ticket.go': '시작', 'ticket.fix': '고치기',
    // 설정
    'set.music': '음악', 'set.sfx': '효과음', 'set.vol': '음량', 'set.close': '닫기', 'set.log': '지난 대사 보기',
    'set.on': '켜짐', 'set.off': '꺼짐', 'set.v0': '작게', 'set.v1': '보통', 'set.v2': '크게',
    // 읽기·고르기
    'hud.item': '{ch}장 {i}/{n}',
    'hud.room': '대합실',
    'pop.clack': '덜컹', 'pop.brake': '끼익', 'pop.ding': '땡', 'pop.coin': '팅', 'pop.clank': '철컹',
    'hes.label': '멈춤',
    // 도감
    'phil.work': '글로 남김', 'phil.guess': '생각대로라면', 'phil.split': '갈림',
    'phil.same': '나와 같은 쪽', 'phil.both': '두 쪽 모두',
    'stat.public': '조사 결과', 'stat.kidNote': '100명 가운데 몇 명꼴',
    'dex.mine': '내 선택', 'dex.next': '다음 갈림길', 'dex.toRoom': '대합실로', 'dex.toStation': '간이역으로',
    'dex.more': '이어서 읽기', 'dex.prev': '이전 철학자', 'dex.nextPhil': '다음 철학자', 'dex.svNext': '조사 결과 넘기기',
    // 대합실
    'room.next': '다음',
    // 간이역·1장 끝
    'station.name': '{ch}장 간이역',
    'nick.auto': '친구 {n}',
    'station.ticket': '장 기록',
    'station.code': '장 코드',
    'station.codeHint': '처음 화면 ‘이어 하기’로 다음 장부터 이어져요.',
    'station.mine': '내 선택',
    'station.rest': '모두 다섯 장이에요. 한 장만 하고 쉬어도 돼요.',
    'station.next': '{ch}장 끝',
    'station.toNext': '{next}장으로',
    'station.readCode': '코드 읽기',
    'end.title': '{ch}장 끝',
    'end.sub': '{next}장은 준비 중',
    'end.say': '오늘 이야기는 여기까지예요.',
    'end.again': '처음부터 다시',
    'end.replay': '{ch}장 다시 하기',
    // 접근성
    'a11y.lever': '레버',
  };
  /** 화면에 낼 때만 바꾸는 좌우 표기(데이터 글은 새 대본이 오면 바뀜 — 그때 맞는 글이 없으면 아무 일도 안 함). 위에서부터 차례로 */
  S.dirfix = [
    ['레버는 오른손 쪽.', '레버는 바로 앞.'],
    ['왼쪽으로 돌리면 왼쪽의 한 명이', '위로 돌리면 위 선로의 한 명이'],
    ['왼쪽과 오른쪽은 같다', '위와 아래는 같다'],
    ['오른쪽으로 돌리면', '아래로 돌리면'],
    ['오른쪽 선로에는', '아래 선로에는'], ['왼쪽 선로의', '위 선로의'],
    ['왼쪽 역', '위 역'], ['오른쪽 역', '아래 역'],
    ['왼쪽, 다른 한 사람 쪽', '위, 다른 한 사람 쪽'], ['오른쪽, 내가 선 쪽', '아래, 내가 선 쪽'],
    ['왼쪽 홈으로', '위 홈으로'],
    ['왼쪽', '위쪽'], ['오른쪽', '아래쪽'],
  ];
  /** 별명 추천(현실적인 별명) */
  S.nicks = ['창가 자리', '파란 운동화', '둘째 줄', '도서관 단골', '자전거 통학', '수요일 당번', '그림 그리는 사람', '축구 좋아함', '안경 쓴 사람', '아침 버스', '조용한 친구', '노란 수첩'];
  /** 키 → 글. vars 의 {이름}을 채움 */
  S.get = function (k, vars) {
    let v = S[k]; if (v == null) return k;
    if (vars) v = v.replace(/\{(\w+)\}/g, (m, n) => (vars[n] != null ? vars[n] : m));
    return v;
  };
})();
