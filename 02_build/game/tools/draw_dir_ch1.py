#!/usr/bin/env python3
"""1장 열기·1→2 현실 연출 도트 — cut.1(방 뒷모습·모니터·화면 빛), 마음역(게임 1장, 겹 4), 아침 부엌, cut.2(바닥·보도 클로즈업),
소품(기관사 모자·5호 광차·레버·회중시계·뒷모습·모니터 정면·깨진 병/컵·식탁보·빗자루 끝·반사·운동화·재민 그림·가위·돌멩이).
축척: 발 줄 y 150, 어린이 29·어른 36·문 54. 소품 정보는 fx.json 에 더함(draw_dir_fx.py 다음에 돌림)."""
import os, sys, json, math, random
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
from draw_dir_bg import grad, wood_floor, ring, disc, bay, H, FLOOR, OUT, SKY, EX
from draw_dir_bg2 import save as save_bg, kit_wall, K, R, room_base, window, kid_desk, train_poster
from PIL import Image

META = json.load(open(os.path.join(OUT, 'fx.json')))


def save(name, frames, fps=6, loop=True, bubble=False):
    strip(frames, os.path.join(OUT, name + '.png'))
    META[name] = dict(fw=frames[0].w, fh=frames[0].h, n=len(frames), fps=fps, loop=loop, bubble=bubble)


# ───────── 소품 ─────────
def prop_cap():
    c = Canvas(13, 7)
    c.blit(["..OOOOOOO....", ".OppppppiO...", "OppppYppppO..", "OPPPPPPPPPPOO", ".OOOOOOOOOOO."], 0, 0)
    save('prop_cap', [c], fps=1, loop=False)


def prop_handcar():
    """5호 광차(옆모습): 노란 차체 + 숫자 5 + 바퀴 둘(살 회전 4칸) + 계기판 회중시계. 64×34, 바닥 = 레일 윗면(y 33)"""
    fr = []
    for k in range(4):
        c = Canvas(64, 34)
        # 차체
        c.rect(6, 12, 52, 12, 'y'); c.rect(7, 13, 50, 10, 'Y'); c.hline(7, 56, 13, 'L')
        c.rect(4, 10, 56, 3, 'a'); c.hline(4, 59, 10, 'A')                     # 윗테(나무)
        c.rect(10, 15, 10, 6, 'y'); c.rect(11, 16, 8, 4, 'L')                   # 옆 판
        for (x, y) in [(28, 15), (29, 15), (30, 15), (28, 16), (28, 17), (29, 17), (30, 17), (30, 18), (30, 19), (28, 19), (29, 19)]: c.put(x + 6, y, 'O')  # 숫자 5
        c.rect(44, 15, 8, 6, 'y'); c.rect(45, 16, 6, 4, 'L')
        for x in range(8, 57, 6): c.put(x, 22, 'y')                             # 리벳
        # 계기판 + 회중시계(앞쪽 위)
        c.rect(46, 4, 3, 7, 'a'); c.rect(44, 2, 8, 3, 'a'); disc(c, 48, 3, 2, 'Y'); c.put(48, 3, 'O')
        # 바퀴
        for wx in (16, 46):
            for y in range(-6, 7):
                for x in range(-6, 7):
                    d = math.hypot(x, y)
                    if d <= 6.3: c.put(wx + x, 27 + y, 'O' if d > 5.3 else 'k' if d > 4.3 else 'c')
            c.put(wx, 27, 'Y')
            for sp in range(3):  # 바퀴살
                a = (k * math.pi / 6) + sp * math.pi / 3
                for r in range(1, 5): c.put(wx + round(math.cos(a) * r), 27 + round(math.sin(a) * r), 'k')
        c.outline('O')
        fr.append(c)
    save('prop_handcar', fr, fps=8, loop=True)


def prop_lever():
    fr = []
    for k, ang in enumerate([-0.5, 0, 0.5]):  # 0 위(그대로) / 1 가운데 / 2 아래(당김)
        c = Canvas(14, 20)
        c.rect(4, 15, 6, 4, 'k'); c.hline(4, 9, 15, 'c')
        x1 = 7 + round(math.sin(ang) * 10); y1 = 15 - round(math.cos(ang) * 10)
        c.line(7, 15, x1, y1, 'c', 2); c.rect(x1 - 1, y1 - 2, 3, 3, 'Z'); c.put(x1 - 1, y1 - 2, 'W')
        c.outline('O'); fr.append(c)
    save('prop_lever', fr, fps=4, loop=False)


def prop_watch_big():
    """회중시계 들여다보기용 큰 그림(놋쇠 테 + 숫자 점 + 초침 똑딱). 44×48"""
    fr = []
    for k in range(4):
        c = Canvas(44, 48)
        c.rect(19, 0, 6, 4, 'y'); c.rect(20, 1, 4, 2, 'Y')                   # 꼭지
        for y in range(48):
            for x in range(44):
                d = math.hypot(x - 21.5, y - 26)
                if d <= 20: c.put(x, y, 'y' if d > 18 else 'Y' if d > 16.5 else 'W')
        for h in range(12):
            a = h * math.pi / 6; c.put(22 + round(math.sin(a) * 13), 26 - round(math.cos(a) * 13), 'O')
        c.line(22, 26, 22, 17, 'O', 1); c.line(22, 26, 28, 26, 'O', 1)
        a = k * math.pi / 2 + 0.3; c.line(22, 26, 22 + round(math.sin(a) * 14), 26 - round(math.cos(a) * 14), 'Z')
        c.rect(21, 25, 2, 2, 'y')
        for (x, y) in [(10, 14), (11, 13), (12, 12)]: c.put(x, y, 'X')           # 유리 반짝
        c.outline('O'); fr.append(c)
    save('prop_watch_big', fr, fps=2, loop=True)


def prop_heroback():
    """cut.1 샷 1: 어깨 너머 구도 — 의자에 앉은 주인공 뒷모습(카메라 가까이라 크게 손으로 찍음). 72×68, 3칸(숨쉬기 / 고개 기울임 / 손 뻗어 CD 밀기)
    char_v1: 머리결 덩어리·가마·뒷머리 끝·귀·목덜미, 목도리 감김 주름과 매듭·늘어진 끝, 둥근 어깨, 모니터 빛 림라이트(tools/char_back.py)."""
    import char_back as CB
    fr = []
    for k in range(3):
        c = Canvas(72, 68); dy = 1 if k == 1 else 0; tilt = 2 if k == 1 else 0
        # 의자 등받이(어깨 뒤로 살짝) — 나무 결 한 줄
        c.rect(14, 40, 44, 28, 'd'); c.rect(16, 42, 40, 26, 'D'); c.hline(16, 55, 42, 'b'); c.hline(18, 53, 50, 'd')
        # 몸통(연회색 맨투맨 뒤, 둥근 어깨)
        CB.shoulders(c, 36, 33 + dy, 68, 30)
        # 목덜미
        CB.neck(c, 36, 27 + dy, 32 + dy, w=5)
        # 뒤통수
        CB.back_head(c, 36 + tilt, 16 + dy, 13, 13)
        # 검수 v4: 실내 방 컷은 목도리 없음(다음 컷·방 장면과 의상 연속) → 맨투맨 골지 목둘레(위 빛·아래 그늘) + 목 뒤 그늘
        for x in range(36 - 7, 36 + 7):
            c.put(x, 30 + dy, 'g'); c.put(x, 31 + dy, 'G' if x % 2 else 'g')
        c.hline(36 - 6, 36 + 5, 29 + dy, 'j'); c.hline(36 - 2, 36 + 1, 29 + dy, 'q')
        # 팔
        if k == 2:
            CB.sleeve_taper(c, 52, 44, 65, 30, 9, 5)   # char_v2: 어깨 9칸 → 손목 5칸 소매 + 골지 커프스
            CB.hand_reach(c, 66, 28)
        CB.rim(c)
        c.outline('O'); fr.append(c)
    save('prop_heroback', fr, fps=2, loop=False)


def prop_screen_big():
    """cut.1 정면 모니터(두꺼운 옛 모니터): 0 꺼짐 / 1 푸른 빛 / 2 노란 5호차 아이콘. 96×80"""
    fr = []
    for k in range(3):
        c = Canvas(96, 80)
        c.rect(0, 0, 96, 66, 'c'); c.rect(2, 2, 92, 62, 'C'); c.rect(6, 6, 84, 54, 'O')
        if k == 0: c.rect(7, 7, 82, 52, 'l'); c.put(12, 10, 'e'); c.put(13, 9, 'e')
        else:
            grad(c, 7, 7, 82, 52, ['#7FB0D8', '#BFE3F2', '#7FB0D8'])
            for y in range(7, 59, 2): c.hline(7, 88, y, 'w')
            if k == 2:
                c.rect(36, 22, 24, 14, 'Y'); c.rect(38, 24, 20, 3, 'L'); c.hline(36, 59, 36, 'y')
                for wx in (40, 56): disc(c, wx, 38, 3, 'O'); c.put(wx, 38, 'c')
                c.rect(47, 26, 2, 6, 'O')
        c.rect(40, 66, 16, 6, 'c'); c.rect(28, 72, 40, 6, 'C'); c.hline(28, 67, 72, 'W')
        c.put(86, 61, 'M' if k else 'k')
        c.outline('O'); fr.append(c)
    save('prop_screen_big', fr, fps=2, loop=False)


def prop_broken():
    # 쿠키 유리병 조각 + 쿠키(0) / 반쯤 쓸림(1)
    fr = []
    for k in range(2):
        c = Canvas(26, 8); rnd = random.Random(3)
        for i in range(10 if k == 0 else 4):
            x = rnd.randint(1, 23); y = rnd.randint(3, 7); c.put(x, y, 'V'); c.put(x + 1, y, 'W'); c.put(x, y - 1, 'w')
        for (x, y) in ([(6, 5), (14, 6), (19, 4)] if k == 0 else [(14, 6)]): c.rect(x, y, 3, 2, 'y'); c.put(x + 1, y, 'D')
        fr.append(c)
    save('prop_jar_broken', fr, fps=1, loop=False)
    fr = []
    for k in range(2):  # 쟁반 + 깨진 컵들
        c = Canvas(40, 10); rnd = random.Random(9)
        c.rect(4, 7, 22, 2, 'c'); c.hline(4, 25, 7, 'C')                       # 엎어진 쟁반
        for i in range(14 if k == 0 else 5):
            x = rnd.randint(1, 37); y = rnd.randint(3, 9); c.put(x, y, 'W'); c.put(x + 1, y, 'C' if i % 2 else '8')
        if k == 0: c.rect(28, 5, 4, 4, 'W'); c.hline(28, 31, 5, 'c')            # 반쯤 깨진 컵
        fr.append(c)
    save('prop_cups_broken', fr, fps=1, loop=False)
    fr = []
    for k in range(2):  # 식탁보(0 마름 / 1 젖음) — 식탁 윗면에 덮음
        c = Canvas(68, 9)
        c.rect(0, 0, 68, 3, 'W'); c.rect(0, 3, 4, 6, 'W'); c.rect(64, 3, 4, 6, 'W'); c.hline(0, 67, 2, 'C')
        for x in range(2, 66, 6): c.put(x, 1, 'C')
        if k == 1:
            for x in range(30, 52): c.put(x, 0 if x % 3 else 1, 'w'); c.put(x, 2, 'u' if x % 2 else 'w')
            c.rect(64, 4, 4, 5, 'w'); c.put(65, 8, 'u')
            c.rect(44, -1, 3, 1, 'W')
        fr.append(c)
    save('prop_tablecloth', fr, fps=1, loop=False)


def prop_broom_tip():
    fr = []
    for k in range(3):
        c = Canvas(70, 40); dx = k * 12
        c.line(8 + dx, 0, 20 + dx, 18, 'D', 3)
        c.rect(14 + dx, 16, 26, 6, 'a'); c.hline(14 + dx, 39 + dx, 16, 'A')
        for i in range(26): c.vline(14 + dx + i, 22, 34 + (i * 7) % 5, 'J' if i % 3 else 'y')
        c.outline('O'); fr.append(c)
    save('prop_broom_tip', fr, fps=6, loop=True)


def prop_reflect():
    """유리 조각/물웅덩이 반사(0 굳은 얼굴 / 1 대합실 컵 15개와 1개가 거꾸로). 48×28"""
    fr = []
    for k in range(2):
        c = Canvas(48, 28)
        for y in range(28):
            for x in range(48):
                if ((x - 24) / 24) ** 2 + ((y - 14) / 14) ** 2 <= 1: c.put(x, y, '9' if (x + y) % 7 else '8')
        if k == 0:
            c.rect(18, 6, 12, 12, 'S'); c.rect(18, 4, 12, 4, 'H'); c.put(21, 11, 'E'); c.put(26, 11, 'E'); c.hline(22, 25, 15, 'q')
        else:
            for i in range(15):  # 컵 15개(거꾸로)
                x = 6 + (i % 8) * 4; y = 6 + (i // 8) * 7; c.rect(x, y, 3, 4, 'W'); c.hline(x, x + 2, y, 'C')
            c.rect(40, 16, 3, 4, 'Y'); c.hline(40, 42, 16, 'y')                  # 컵 1개
        for (x, y) in [(10, 5), (11, 4), (36, 20)]: c.put(x, y, 'X')
        fr.append(c)
    save('prop_reflect', fr, fps=2, loop=False)


def prop_shoes():
    """cut.2 샷 3: 운동화 클로즈업 걷기(무겁게 느려짐). 72×36, 4칸"""
    fr = []
    poses = [(10, 0, 40, 4), (16, 2, 36, 0), (24, 4, 30, 0), (32, 0, 22, 2)]
    for k, (ax, al, bx, bl) in enumerate(poses):
        c = Canvas(72, 36)
        for (sx, lift, front) in [(bx, bl, False), (ax, al, True)]:
            y0 = 22 - lift
            c.rect(sx + 4, y0 - 14, 8, 14, 'N' if front else 'v')               # 바지 끝
            c.rect(sx, y0, 22, 8, 'R' if front else 'r'); c.rect(sx, y0 + 6, 24, 3, 'W' if front else 'C'); c.hline(sx, sx + 23, y0 + 9, 'c')
            c.hline(sx + 4, sx + 14, y0 + 2, 'W'); c.put(sx + 18, y0 + 1, 'r')  # 끈·로고
        c.outline('O'); fr.append(c)
    save('prop_shoes', fr, fps=3, loop=True)


def prop_school():
    fr = []
    for k in range(2):  # 재민 그림: 0 말린 두루마리 / 1 전지 칸 위에 펼침(칸 밖으로 넘침)
        c = Canvas(44, 8)
        if k == 0: c.rect(4, 2, 18, 5, 'W'); c.vline(4, 2, 6, 'C'); c.vline(21, 2, 6, 'C'); c.hline(4, 21, 4, 'J')
        else:
            c.rect(0, 1, 40, 6, 'W'); c.hline(0, 39, 6, 'J')
            for x in range(2, 38, 3): c.put(x, 3, 'M'); c.put(x + 1, 4, 'u')
            c.rect(10, 2, 4, 2, 'Z'); c.rect(24, 3, 5, 2, 'y'); c.rect(34, 2, 6, 3, '2')   # 칸 밖으로 넘친 끝
            c.vline(33, 0, 7, '5')                                                         # 칸 선
        fr.append(c)
    save('prop_drawing', fr, fps=1, loop=False)
    # 검수 v4: 손 대비 큼·평면 → 7×5(30% 작게) + 날 윗면 금속 빛(W)·아랫날 그늘(k) + 손잡이 고리(빨강 빛/그늘) + 나사
    c = Canvas(7, 5); c.line(2, 1, 6, 3, 'c'); c.line(2, 3, 6, 1, 'k'); c.put(5, 1, 'W'); c.put(6, 1, 'W'); c.put(6, 3, 'c')
    c.rect(0, 0, 2, 2, 'Z'); c.put(0, 0, '#F07A6E'); c.put(1, 1, 'z'); c.rect(0, 3, 2, 2, 'z'); c.put(0, 3, 'Z'); c.put(4, 2, 'O')
    save('prop_scissors', [c], fps=1, loop=False)
    c = Canvas(4, 3); c.rect(0, 0, 4, 3, 'k'); c.put(1, 0, 'c'); c.outline('O'); save('prop_stone', [c], fps=1, loop=False)


# ───────── 배경 ─────────
def cut1_room():
    W = 384; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, [R['w0'], R['w1'], R['w1'], R['w2']])
    for x in range(0, W, 12): cv.vline(x, 10, 120, R['w0'] if (x // 12) % 2 else R['w1'])
    window(cv, 40, 40, 52, 50)
    # 정면 책상(위판 + 앞판) — 모니터는 소품(가운데 x 144~240)
    cv.rect(60, 120, 264, 6, R['wd2']); cv.hline(60, 323, 120, '#7A6478')
    cv.rect(64, 126, 256, 66, R['wd1']); cv.rect(250, 130, 60, 24, R['wd0']); cv.rect(252, 132, 56, 20, R['wd1']); cv.rect(276, 140, 8, 2, R['wd2'])
    # 검수 v4: 책 = 단색 사각형 → 책등 3권(띠·제목 칸·윗면 빛·그늘) + 기대 선 한 권
    for (bx, bw, bh, c0, c1, c2) in ((98, 6, 16, '#B84A4A', '#D86A5A', '#7E3A3A'), (104, 5, 14, '#4E6A8A', '#6E8AAA', '#34508A'), (109, 6, 15, '#C9A07E', '#E0C09A', '#8E6A54')):
        cv.rect(bx, 120 - bh, bw, bh, c0); cv.vline(bx, 120 - bh, 119, c1); cv.vline(bx + bw - 1, 120 - bh, 119, c2); cv.hline(bx, bx + bw - 1, 120 - bh, c1)
        cv.hline(bx + 1, bx + bw - 2, 123 - bh, '#FBE3A6'); cv.hline(bx + 1, bx + bw - 2, 117, c2); cv.rect(bx + 1, 126 - bh, bw - 2, 3, '#E9E4DC')
    for i in range(14): cv.put(116 + i // 3, 106 + i, '#7FA67A'); cv.put(117 + i // 3, 106 + i, '#4E6E52'); cv.put(118 + i // 3, 106 + i, '#2F4A3C')
    cv.rect(258, 110, 22, 10, '#5E5A70'); cv.rect(262, 106, 14, 4, '#76717F')          # 본체(옆으로 누운 작은 것)
    cv.rect(286, 112, 14, 8, 'c' if False else '#ABA6AE'); cv.rect(288, 114, 6, 3, '#F7C77E')  # CD 상자
    train_poster(cv, 300, 60, 40, 30)  # 포스터(검수 v4: 작은 기차 그림)
    return cv


def cut1_glow():
    W = 400; cv = Canvas(W, H)
    grad(cv, 0, 0, W, H, ['#5A86C0', '#9FD0F0', '#BFE3F2', '#9FD0F0', '#5A86C0'])
    for y in range(0, H, 3): cv.hline(0, W - 1, y, '#7FB0D8')
    return cv


def cut1_crt():
    """검수 v4: cut.1 샷 2 끝 — 모니터 속 5호차 전용 클로즈업(스프라이트 단순 확대 대신 다시 찍은 그림). 384×192, 가운데 x 192.
    둥근 브라운관 유리(모서리일수록 어둡게) · 2칸 주사선 · 왼쪽 위 유리 반사 빗금 · 오른쪽 아래 아이 뒤통수 반사(아주 흐리게) ·
    하늘 베이어 계조 + 먼 산 + 레일·침목 + 큰 노란 5호차(3단 명암·나무 윗테·리벳·숫자 5 판·계기 회중시계·살 바퀴)."""
    W = 384; cv = Canvas(W, H)
    cx = W // 2
    # 플라스틱 테(베이지 3단) — 화면 밖 가장자리
    cv.rect(0, 0, W, H, '#C9C2B4')
    for y in range(H):
        for x in range(W):
            if x < 10 or x > W - 11 or y < 8 or y > H - 9:
                cv.put(x, y, '#E9E4DC' if (y < 8 and x > 8 and x < W - 9) else '#ABA6AE' if (y > H - 9 or x > W - 11) else '#C9C2B4')
    # 유리(둥근 모서리 사각형) 영역 함수
    gx0, gy0, gx1, gy1, rr = 16, 12, W - 17, H - 13, 18
    def inglass(x, y):
        if x < gx0 or x > gx1 or y < gy0 or y > gy1: return False
        dx = max(gx0 + rr - x, 0, x - (gx1 - rr)); dy = max(gy0 + rr - y, 0, y - (gy1 - rr))
        return dx * dx + dy * dy <= rr * rr
    sky = ['#5A86C0', '#6E9CD0', '#7FB0D8', '#9FD0F0', '#BFE3F2']
    def skyc(y):
        k = (y - gy0) / (118 - gy0); k = max(0, min(0.999, k)) * (len(sky) - 1); i = int(k); f = k - i
        return sky[i], sky[min(i + 1, len(sky) - 1)], f
    for y in range(gy0, gy1 + 1):
        for x in range(gx0, gx1 + 1):
            if not inglass(x, y): continue
            if y < 118:
                a, b, f = skyc(y); c = b if bay(x, y) < f else a
            elif y < 126: c = '#8DB4A0' if bay(x, y) < 0.5 else '#7AA090'      # 들판 먼 띠
            else: c = '#6A8E7E' if bay(x, y) < (y - 126) / 40 else '#7AA090'
            cv.put(x, y, c)
    # 먼 산(두 겹)
    rnd = random.Random(11)
    for (base, amp, col, sd) in ((112, 16, '#8FB6CC', 3), (118, 10, '#7C9EB4', 9)):
        r2 = random.Random(sd); x = gx0
        while x < gx1:
            w = r2.randrange(40, 80); h = r2.randrange(amp // 2, amp)
            for i in range(w):
                yy = base - int(h * math.sin(i / w * math.pi))
                for y in range(yy, 119):
                    if inglass(x + i, y): cv.put(x + i, y, col)
            x += w - 12
    # 구름 두 덩이(윗면 밝게)
    for (ox, oy, w) in ((60, 34, 44), (250, 26, 56)):
        for i in range(w):
            hgt = int(5 * math.sin(i / w * math.pi)) + 2
            for j in range(hgt):
                cv.put(ox + i, oy - j, '#F4FAFC' if j >= hgt - 2 else '#DCEEF6')
            cv.put(ox + i, oy + 1, '#BFE3F2')
    # 레일·침목(원근 없이 옆모습, 두 줄)
    for x in range(gx0, gx1 + 1):
        if not inglass(x, 150): continue
        cv.put(x, 150, '#E9E4DC'); cv.put(x, 151, '#ABA6AE'); cv.put(x, 152, '#76717F')
        if x % 14 < 9:
            for y in range(153, 158): cv.put(x, y, '#7E4A38' if y > 153 else '#B0704C')
    for x in range(gx0, gx1 + 1):
        for y in range(158, 164):
            if inglass(x, y) and bay(x, y) < 0.35: cv.put(x, y, '#5E7E70')
    # 큰 5호차(가운데, 폭 128): 차체 3단 명암 + 나무 윗테 + 옆판 + 숫자 5 판 + 리벳 + 계기 회중시계
    bx0, bx1, top = cx - 64, cx + 64, 96
    for y in range(top, top + 34):
        for x in range(bx0, bx1):
            c = '#F7C77E'
            if y < top + 3: c = '#FBE3A6'
            elif y > top + 27: c = '#D9944E'
            elif x > bx1 - 8: c = '#E3AE68'
            cv.put(x, y, c)
    for x in range(bx0 - 4, bx1 + 4):
        for y in range(top - 7, top):
            cv.put(x, y, '#B0704C' if y < top - 4 else '#7E4A38')
        cv.put(x, top - 7, '#D99A6C')
        if (x - bx0) % 16 == 0: cv.vline(x, top - 6, top - 1, '#5A3A2E')       # 나뭇결 이음
    for (px0, pw) in ((bx0 + 8, 30), (bx1 - 38, 30)):                          # 옆판(오목: 위 그늘·아래 빛)
        cv.rect(px0, top + 7, pw, 16, '#E8B86E'); cv.hline(px0, px0 + pw - 1, top + 7, '#D9944E'); cv.hline(px0, px0 + pw - 1, top + 22, '#FBE3A6')
    # 숫자 5 판(크림 판 + 짙은 5)
    cv.rect(cx - 10, top + 6, 20, 20, '#FFF6E5'); cv.hline(cx - 10, cx + 9, top + 25, '#E3C29A'); cv.vline(cx + 9, top + 6, top + 25, '#E3C29A')
    five = ["#######", "##.....", "##.....", "######.", ".....##", ".....##", "##...##", ".#####."]
    for j, r in enumerate(five):
        for i, ch in enumerate(r):
            if ch == '#': cv.put(cx - 4 + i, top + 10 + j * 1.5, '#1E1A2E'); cv.put(cx - 4 + i, top + 11 + j * 1.5, '#1E1A2E')
    for x in range(bx0 + 4, bx1 - 3, 8): cv.put(x, top + 30, '#B07A44'); cv.put(x, top + 29, '#FBE3A6')   # 리벳(빛 점 + 그늘)
    # 계기 + 회중시계(앞 위)
    cv.rect(bx1 - 22, top - 20, 4, 13, '#7E4A38'); cv.rect(bx1 - 27, top - 25, 14, 6, '#B0704C')
    disc(cv, bx1 - 20, top - 30, 6, '#B07A44'); disc(cv, bx1 - 20, top - 30, 5, '#F7C77E'); disc(cv, bx1 - 20, top - 30, 4, '#FFF6E5')
    cv.vline(bx1 - 20, top - 33, top - 30, '#1E1A2E'); cv.hline(bx1 - 20, bx1 - 18, top - 30, '#1E1A2E'); cv.put(bx1 - 22, top - 33, '#FFFFFF')
    # 바퀴 둘(테 3단 + 살 6 + 축 빛)
    for wx in (bx0 + 26, bx1 - 26):
        for y in range(-13, 14):
            for x in range(-13, 14):
                d = math.hypot(x, y)
                if d <= 13.4:
                    c = '#1E1A2E' if d > 12.3 else '#76717F' if d > 10.6 else ('#ABA6AE' if y < 0 else '#5E5A70') if d > 9.4 else '#3A3150'
                    cv.put(wx + x, 136 + y, c)
        for sp in range(6):
            a = sp * math.pi / 3 + 0.3
            for r in range(2, 10): cv.put(wx + round(math.cos(a) * r), 136 + round(math.sin(a) * r), '#ABA6AE' if r < 6 else '#8E8A96')
        disc(cv, wx, 136, 2, '#F7C77E'); cv.put(wx - 1, 135, '#FFF6E5')
    # 차체 외곽선(1칸)
    for x in range(bx0 - 5, bx1 + 5):
        cv.put(x, top - 8, '#1E1A2E')
    for y in range(top - 8, top + 35): cv.put(bx0 - 1, y if y >= top else y, '#1E1A2E' if y >= top else None); cv.put(bx1, y, '#1E1A2E' if y >= top else None)
    cv.vline(bx0 - 5, top - 8, top, '#1E1A2E'); cv.vline(bx1 + 4, top - 8, top, '#1E1A2E'); cv.hline(bx0 - 1, bx1, top + 34, '#1E1A2E')
    # 차 그림자(레일 위)
    for x in range(bx0 + 4, bx1 - 4):
        if bay(x, 149) < 0.5: cv.put(x, 149, '#5E7E70')
    # 주사선(2칸마다 한 줄 어둡게 — 색을 한 단 낮춤)
    def darker(c):
        r, g, b = int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16)
        return '#%02X%02X%02X' % (int(r * 0.86), int(g * 0.86), int(b * 0.9))
    for (x, y), c in list(cv.px.items()):
        if not inglass(x, y) or not isinstance(c, str) or not c.startswith('#'): continue
        if y % 2 == 1: cv.put(x, y, darker(c))
    # 둥근 유리: 모서리일수록 베이어로 어둡게(브라운관 굴곡)
    for (x, y), c in list(cv.px.items()):
        if not inglass(x, y): continue
        dx = (x - cx) / ((gx1 - gx0) / 2); dy = (y - (gy0 + gy1) / 2) / ((gy1 - gy0) / 2)
        d = (dx ** 4 + dy ** 4) ** 0.25
        if d > 0.9 and bay(x, y) < (d - 0.9) / 0.13: cv.put(x, y, '#2A3A5C')
    # 유리 반사: 왼쪽 위 빗금 두 줄(밝은 하늘색, 끊어진 사선)
    for (o, w) in ((0, 3), (10, 1)):
        for t in range(0, 70):
            x, y = gx0 + 22 + t + o, gy0 + 6 + t // 2
            if inglass(x, y) and (t // 6) % 3 != 2:
                for k in range(w): cv.put(x + k, y, '#EAF6FC')
    # 아이 뒤통수 반사(오른쪽 아래, 아주 흐린 짙은 덩어리 — 베이어 25%)
    for y in range(140, gy1 + 1):
        for x in range(W - 92, W - 40):
            dx, dy = (x - (W - 66)) / 24, (y - 168) / 26
            if dx * dx + dy * dy < 1 and inglass(x, y) and bay(x, y) < 0.22: cv.put(x, y, '#3A4A6C')
    # 유리 테두리 그늘(안쪽 1칸) + 전원 표시등
    for y in range(gy0 - 1, gy1 + 2):
        for x in range(gx0 - 1, gx1 + 2):
            if not inglass(x, y) and any(inglass(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): cv.put(x, y, '#1E1A2E')
    cv.rect(W - 30, H - 6, 4, 2, '#8BF2AA'); cv.put(W - 29, H - 6, '#DCFFE6')
    return cv


SIGN = {'마': ["#####.#..", "#...#.#..", "#...#.##.", "#...#.#..", "#####.#..", "......#..", "......#.."],
        '음': ["..###....", ".#...#...", "..###....", "#######..", ".#####...", ".#...#...", ".#####..."],
        '역': [".###..#..", "#...###..", "#...#.#..", "#...###..", ".###..#..", "..######.", "......#..", "......#.."]}


def ms_sky():
    W = 420; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, ['#2F4A5C', '#4E6E76', '#8EA88A', '#E6A86A', '#F2C27E', '#F8D89A'])
    cv.rect(0, 150, W, 42, '#F8D89A')
    disc(cv, 120, 112, 14, '#FBE3A6'); disc(cv, 120, 112, 11, '#FFF6E5')
    # 검수 v4: 1칸 직선 구름 → 둥근 윗면(빛)·납작한 밑면(그늘) 뭉게구름
    for (cx, cy, w) in [(60, 30, 70), (240, 22, 60), (340, 48, 80), (190, 70, 50)]:
        top, mid, bot = ('#A9C79A', '#7FA67A', '#5E8070') if cy < 50 else ('#F8D89A', '#E6845E', '#B8665A')
        for i in range(w):
            x = cx - w // 2 + i; t = i / max(1, w - 1)
            h = int(2 + 5 * math.sin(t * math.pi) + 2 * math.sin(t * math.pi * 3 + cx) ** 2)
            for y in range(cy - h, cy + 2):
                c = top if y < cy - h + 2 else (bot if y >= cy else mid)
                if y == cy - h and (x + y) % 2: continue
                cv.put(x, y, c)
            if i % 2 == 0: cv.put(x, cy + 2, bot)
    return cv


def ms_far():
    W = 560; cv = Canvas(W, H)
    for x in range(W):  # 먼 산·언덕(녹빛)
        h1 = 104 + int(10 * math.sin(x / 47) + 6 * math.sin(x / 13)); h2 = 124 + int(6 * math.sin(x / 31 + 1))
        cv.vline(x, h1, h2, '#4E6E76'); cv.vline(x, h2, 160, '#4E6E52')
        if x % 9 == 0: cv.put(x, h2 - 1, '#7FA67A')
    for tx in range(20, W, 70):  # 먼 나무(검수 v4: 위 왼쪽 빛·아래 그늘·잎 덩이 3개 + 줄기)
        cv.vline(tx, 122, 131, '#2A2A2A'); cv.vline(tx + 1, 124, 131, '#3E3A30')
        for (dx, dy, r) in ((0, 116, 5), (-4, 121, 4), (4, 121, 4)): disc(cv, tx + dx, dy, r, '#2F4A3C')
        for (dx, dy, r) in ((-1, 115, 3), (-5, 120, 2), (3, 119, 2)): disc(cv, tx + dx, dy, r, '#4E6E52')
        for (dx, dy) in ((-2, 113), (-6, 118), (2, 117), (-1, 114)): cv.put(tx + dx, dy, '#7FA67A')
        for x in range(tx - 7, tx + 8):
            if x % 2: cv.put(x, 124, '#1E2E26')
    return cv


def ms_main():
    W = 560; cv = Canvas(W, H)
    # 들판
    grad(cv, 0, 128, W, 22, ['#4E6E52', '#7FA67A', '#A9C79A'])
    # 선로(발 줄 = 레일 윗면 150)
    cv.rect(0, 150, W, H - 150, '#5E4038'); grad(cv, 0, 152, W, H - 152, ['#7A5A48', '#5C4038', '#3E2C2C'])
    for x in range(0, W, 10): cv.rect(x, 151, 6, 3, '#3E2C2C'); cv.hline(x, x + 5, 151, '#7A5A48')   # 침목
    cv.rect(0, 148, W, 2, '#AFA9B2'); cv.hline(0, W - 1, 148, '#E9E4DC')                            # 레일
    # 승강장(높이 12) + 역사(마음역) x 30~170
    cv.rect(20, 138, 200, 10, '#ABA6AE'); cv.hline(20, 219, 138, '#E9E4DC'); cv.rect(20, 146, 200, 2, '#76717F')
    for x in range(24, 216, 12): cv.vline(x, 139, 145, '#76717F')
    # 검수 v4: 역사 축척 = 문 54(승강장 윗면 138 → 문 윗줄 84), 벽 3단 명암·처마 그늘·지붕 기와 줄·창틀/창턱
    BX0, BX1, BY0 = 30, 172, 64
    cv.rect(BX0, BY0, BX1 - BX0, 138 - BY0, '#C9A07E')
    for y in range(BY0, 138, 6): cv.hline(BX0, BX1 - 1, y, '#BB9272')                              # 판벽 줄
    cv.rect(BX0, BY0, BX1 - BX0, 3, '#8E6A54')                                                       # 처마 그늘
    for y in range(BY0 + 3, BY0 + 7):
        for x in range(BX0, BX1):
            if (x + y) % 2 == 0: cv.put(x, y, '#A9806A')
    cv.rect(BX1 - 6, BY0, 6, 138 - BY0, '#A9806A'); cv.vline(BX1 - 7, BY0, 137, '#8E6A54')           # 오른쪽 모서리 그늘
    cv.vline(BX0, BY0, 137, '#DDB998')                                                               # 왼쪽 모서리 빛
    cv.rect(BX0, 132, BX1 - BX0, 6, '#8E6A54'); cv.hline(BX0, BX1 - 1, 132, '#76594A')               # 벽 밑돌
    for i in range(10):                                                                              # 지붕(기와 줄 + 아래 그늘)
        cv.hline(BX0 - 6 + i // 2, BX1 + 5 - i // 2, BY0 - 1 - i, '#7E3A3A' if i % 3 else '#5E2A2E')
    cv.hline(BX0 - 7, BX1 + 6, BY0 - 1, '#5E2A2E'); cv.hline(BX0 - 1, BX1, BY0 - 10, '#B84A4A')
    for x in range(BX0, BX1, 7): cv.vline(x, BY0 - 9, BY0 - 2, '#6A3034')
    # 문(26×54, 윗줄 84 = 승강장 위 54) + 문틀·손잡이·위 채광창
    cv.rect(50, 82, 30, 56, '#5C4038'); cv.rect(52, 84, 26, 54, '#7A5A48')
    cv.rect(54, 86, 22, 10, '#F2C27E'); cv.vline(65, 86, 95, '#5C4038')                              # 채광창(불빛)
    cv.rect(55, 100, 9, 34, '#6A4A3C'); cv.rect(66, 100, 9, 34, '#6A4A3C')                           # 문판 두 장
    cv.vline(55, 100, 133, '#8E6A54'); cv.vline(66, 100, 133, '#8E6A54'); cv.put(63, 118, '#F7C77E'); cv.put(67, 118, '#F7C77E')
    # 불 켜진 창(창틀·십자 살·창턱·안쪽 위 그늘)
    cv.rect(98, 88, 46, 30, '#3A3150'); cv.rect(100, 90, 42, 26, '#F2C27E')
    cv.hline(100, 141, 90, '#C99A5E'); cv.hline(100, 141, 91, '#E0AE6A')
    for x in range(100, 142):
        if x % 2 == 0: cv.put(x, 92, '#E0AE6A')
    cv.vline(120, 90, 115, '#3A3150'); cv.vline(121, 90, 115, '#5A4A68'); cv.hline(100, 141, 103, '#3A3150')
    cv.put(103, 106, '#FFF6E5'); cv.put(104, 107, '#FFF6E5'); cv.put(124, 94, '#FFF6E5'); cv.put(125, 95, '#FFF6E5')   # 유리 반짝
    cv.rect(96, 118, 50, 3, '#8E6A54'); cv.hline(96, 145, 118, '#DDB998')                              # 창턱
    # 「마음역」 간판(지붕 아래)
    cv.rect(70, 68, 60, 12, '#3A3150'); cv.rect(71, 69, 58, 10, '#FFF6E5'); cv.hline(71, 128, 78, '#E9E4DC')
    x0 = 80
    for ch in '마음역':
        for j, r in enumerate(SIGN[ch]):
            for i, c in enumerate(r):
                if c == '#': cv.put(x0 + i, 70 + j, '#24304A')
        x0 += 14
    # 켜진 가로등(갓 아래 전구 + 갓 윗면 빛) + 벤치
    cv.rect(190, 96, 3, 42, '#3A3150'); cv.vline(190, 96, 137, '#5A4A68')
    cv.rect(185, 90, 13, 3, '#3A3150'); cv.rect(186, 93, 11, 2, '#5A4A68'); cv.hline(186, 196, 90, '#76717F')
    cv.rect(188, 95, 7, 2, '#FFF6E5'); cv.hline(189, 193, 97, '#FBE3A6'); cv.put(187, 95, '#FBE3A6'); cv.put(195, 95, '#FBE3A6')
    cv.rect(170, 130, 18, 3, '#7A5A48'); cv.hline(170, 187, 130, '#9E7A60'); cv.vline(171, 133, 137, '#3E2C2C'); cv.vline(186, 133, 137, '#3E2C2C')
    # 갈림길 표지(멀리) + 전신주
    for px in (300, 470):
        cv.rect(px, 70, 3, 78, '#3E2C2C'); cv.hline(px - 6, px + 8, 76, '#3E2C2C')
    cv.rect(400, 120, 16, 10, '#FFF6E5'); cv.rect(402, 122, 12, 6, '#2F4A5C'); cv.vline(407, 130, 148, '#3E2C2C')
    return cv


def ms_fg():
    W = 760; cv = Canvas(W, H); c0 = '#1E2E26'
    for x0 in (60, 330, 600):
        for x in range(x0, x0 + 50):
            h = 6 + int(4 * abs(((x * 7) % 11) - 5) / 5); cv.vline(x, H - h, H - 1, c0)
    return cv


def kit_morning():
    cv = kit_wall()
    # 창: 맑은 아침 하늘 + 햇살
    cv.rect(61, 47, 48, 38, '#9FD0F0'); cv.rect(61, 70, 48, 15, '#C3DCD4'); disc(cv, 98, 56, 5, '#FFF6E5')
    cv.vline(85, 47, 84, K['cb1'])
    for y in range(47, 150):  # 바닥까지 비스듬한 햇빛(띠)
        k = (y - 47) / 103; x0 = int(61 + k * 60); x1 = int(109 + k * 90)
        for x in range(x0, x1):
            if (x + y) % 2 == 0 and cv.get(x, y) not in ('#9FD0F0', '#C3DCD4', '#FFF6E5', K['cb1']): cv.put(x, y, '#E0BC96' if y < 120 else '#C9905E')
    return cv


def cut2_floor():
    W = 384; cv = Canvas(W, H)
    for ty in range(0, H, 24):  # 큰 바닥 타일(하이앵글 클로즈업)
        for tx in range(0, W, 24):
            col = '#C9A07E' if (tx // 24 + ty // 24) % 2 else '#B4865C'
            cv.rect(tx, ty, 24, 24, col); cv.hline(tx, tx + 23, ty, '#8E6448'); cv.vline(tx, ty, ty + 23, '#8E6448')
    for y in range(H):  # 아침 햇살 띠
        for x in range(int(120 + y * 0.6), int(220 + y * 0.6)):
            if (x + y) % 2 == 0 and x < W: cv.put(x, y, '#E0BC96')
    return cv


def cut2_street():
    W = 384; cv = Canvas(W, H)
    for ty in range(0, H, 20):
        for tx in range(-20, W, 40):
            off = 20 if (ty // 20) % 2 else 0
            cv.rect(tx + off, ty, 40, 20, '#A87880'); cv.rect(tx + off + 1, ty + 1, 38, 18, '#C49080'); cv.hline(tx + off + 2, tx + off + 36, ty + 2, '#D6A088')
    return cv


def main():
    prop_cap(); prop_handcar(); prop_lever(); prop_watch_big(); prop_heroback(); prop_screen_big(); prop_broken(); prop_broom_tip(); prop_reflect(); prop_shoes(); prop_school()
    json.dump(META, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    save_bg('bg_cut1_room', cut1_room(), 1, meta); save_bg('bg_cut1_crt', cut1_crt(), 1, meta); save_bg('bg_cut1_glow', cut1_glow(), 1, meta)
    save_bg('bg_ms_sky', ms_sky(), 0.12, meta); save_bg('bg_ms_far', ms_far(), 0.45, meta); save_bg('bg_ms_main', ms_main(), 1, meta); save_bg('bg_ms_fg', ms_fg(), 1.3, meta)
    save_bg('bg_kit_morning', kit_morning(), 1, meta); save_bg('bg_cut2_floor', cut2_floor(), 1, meta); save_bg('bg_cut2_street', cut2_street(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('ch1 art ok')


if __name__ == '__main__':
    main()


# ───────── 어른판(프롤로그) 배경·소품 ─────────
def prop_laptop():
    """노트북: 0 닫힘 / 1 반쯤 / 2 열림(꺼짐) / 3 열림 + 디스크 트레이 / 4·5 푸른 빛. 30×20, 바닥 = 책상 윗면"""
    fr = []
    for k in range(6):
        c = Canvas(30, 20)
        c.rect(2, 16, 22, 3, 'c'); c.hline(2, 23, 16, 'C'); c.hline(3, 22, 18, 'k')            # 아랫판
        if k == 0: c.rect(2, 14, 22, 2, 'k'); c.hline(2, 23, 14, 'c')
        elif k == 1:
            for i in range(8): c.hline(4 + i, 18 + i // 2, 15 - i, 'k'); c.put(18 + i // 2, 15 - i, 'c')
        else:
            c.rect(4, 2, 18, 14, 'k'); c.rect(5, 3, 16, 11, 'l' if k in (2, 3) else 'w')
            if k >= 4:
                for y in range(3, 14, 2): c.hline(5, 20, y, 'V' if (y // 2 + k) % 3 == 0 else 'w')
                c.rect(10, 6, 6, 4, 'Y'); c.put(10, 10, 'O'); c.put(15, 10, 'O')
            if k == 3 or k >= 4: c.rect(24, 16, 5, 2, 'k'); c.hline(24, 28, 16, 'c')
        c.outline('O'); fr.append(c)
    save('prop_laptop', fr, fps=4, loop=True)


def meet_room():
    W = 448; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, ['#5E6E8A', '#7A8AA6', '#93A2BC', '#7A8AA6'])
    cv.rect(0, 0, W, 10, '#3E4A66'); cv.hline(0, W - 1, 10, '#AFA9B2')
    for (wx0, wx1) in [(70, 210)]:  # 큰 창(뚫어 둠 → 하늘·아파트 겹)
        cv.rect(wx0 - 3, 30, wx1 - wx0 + 6, 80, '#C3CEDF')
        for y in range(33, 107):
            for x in range(wx0, wx1): cv.px.pop((x, y), None)
        for x in range(wx0 + 35, wx1, 35): cv.rect(x - 1, 33, 2, 74, '#C3CEDF')
        cv.rect(wx0 - 5, 107, wx1 - wx0 + 10, 3, '#AFA9B2')
    cv.rect(240, 40, 110, 58, '#AFA9B2'); cv.rect(242, 42, 106, 54, '#FFF6E5')            # 화이트보드
    for (x, y, w) in [(250, 50, 50), (250, 58, 70), (250, 66, 40), (310, 50, 30)]: cv.hline(x, x + w, y, '#5A86C0')
    cv.rect(300, 70, 30, 18, '#E9A0A0'); cv.rect(302, 72, 26, 14, '#FFF6E5'); cv.hline(244, 346, 96, '#76717F')
    cv.rect(370, 92, 34, 58, '#3E4A66'); cv.rect(372, 94, 30, 56, '#5E6E8A'); cv.rect(376, 98, 22, 24, '#9FD0F0'); cv.put(398, 124, '#F7C77E')  # 유리문 54
    cv.rect(410, 118, 14, 32, '#4E6E52'); [cv.put(408 + i, 112 + (i * 3) % 7, '#7FA67A') for i in range(18)]    # 화분
    cv.rect(0, 126, W, 24, '#4A5A8A'); cv.hline(0, W - 1, 126, '#5E6E9A')                  # 아래 벽판
    wood_floor(cv, 0, W, ['#2E3450', '#3E4670', '#4E5A8A', '#6A78A8'], seed=41)
    # 긴 회의 탁자(윗면 y 125 = 바닥 위 25칸 = 어른 허리) + 출력물
    cv.rect(150, 125, 160, 3, '#B4865C'); cv.hline(150, 309, 125, '#D2AE7E'); cv.hline(150, 309, 128, '#6A4030')
    for lx in (156, 300): cv.rect(lx, 129, 3, 21, '#76717F')
    for (x, w) in [(170, 14), (196, 18), (238, 16), (268, 14)]: cv.rect(x, 123, w, 2, '#FFF6E5'); cv.put(x + 2, 123, '#5A86C0')
    for cx in (110, 340):  # 뒤쪽 의자
        cv.rect(cx, 128, 12, 2, '#3A3150'); cv.rect(cx, 116, 2, 12, '#3A3150'); cv.vline(cx + 6, 130, 147, '#3A3150'); cv.hline(cx + 1, cx + 11, 148, '#3A3150')
    return cv


def studio_kitchen():
    W = 384; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, ['#5E5A70', '#76717F', '#8E8AA0', '#76717F'])
    cv.rect(0, 0, W, 8, '#3A3150')
    cv.rect(60, 46, 46, 40, '#AFA9B2'); cv.rect(63, 49, 40, 34, '#24304A')
    for (x, y) in [(70, 70), (82, 66), (95, 72)]: cv.rect(x, y, 2, 2, '#FBE3A6')
    cv.rect(10, 80, 30, 70, '#C3CEDF'); cv.rect(12, 82, 26, 66, '#E9E4DC'); cv.hline(12, 37, 106, '#AFA9B2')   # 작은 냉장고
    cv.rect(280, 64, 104, 56, '#C3DCD4'); [cv.vline(x, 64, 119, '#8FB8B0') for x in range(280, 384, 10)]
    cv.rect(280, 120, 104, 30, '#76717F'); cv.rect(280, 120, 104, 4, '#AFA9B2'); cv.rect(300, 114, 22, 6, '#3A3150')  # 싱크·조리대
    cv.rect(286, 24, 98, 28, '#8E8AA0'); cv.hline(286, 383, 51, '#5E5A70')
    cv.rect(176, 125, 56, 3, '#A86E4A'); cv.hline(176, 231, 125, '#C9905E'); [cv.rect(lx, 128, 3, 22, '#7E5038') for lx in (180, 226)]  # 1인 식탁(25칸)
    cv.rect(190, 120, 10, 5, '#FFF6E5'); cv.hline(190, 199, 119, '#F2A65A'); cv.rect(212, 118, 5, 7, '#9FD0F0')    # 국그릇·물컵
    wood_floor(cv, 0, W, ['#3A3150', '#5E4C5E', '#76607A', '#8E7A90'], seed=51)
    return cv


def studio_room():
    W = 384; cv = room_base(W)
    window(cv, 170, 46, 52, 50)
    # 어른 침대(매트 윗면 y 137): 머리판·발판·베개
    x0, x1 = 60, 146
    cv.rect(x0, 110, 5, 40, R['wd1']); cv.rect(x0 + 1, 111, 3, 38, R['wd2']); cv.rect(x1 - 4, 124, 4, 26, R['wd1'])
    cv.rect(x0 + 5, 137, x1 - x0 - 9, 4, '#C3CEDF'); cv.hline(x0 + 5, x1 - 5, 137, '#E9E4DC'); cv.rect(x0 + 5, 141, x1 - x0 - 9, 4, R['wd2'])
    for lx in (x0 + 6, x1 - 8): cv.rect(lx, 145, 3, 5, R['wd1'])
    cv.rect(x0 + 5, 145, x1 - x0 - 9, 5, R['fl0']); cv.rect(x0 + 6, 129, 16, 8, '#E9E4DC'); cv.rect(x0 + 7, 130, 14, 6, '#C3CEDF')
    # 책상(윗면 y 125 = 어른 25칸) — 노트북은 소품
    cv.rect(250, 125, 110, 3, R['wd2']); cv.hline(250, 359, 125, '#7A6478'); cv.rect(338, 128, 20, 18, R['wd1']); cv.rect(252, 128, 3, 22, R['wd1'])
    cv.rect(270, 118, 6, 7, '#5E6E9A'); cv.rect(330, 116, 10, 9, '#B84A4A')
    cv.rect(24, 60, 4, 70, R['wd2']); cv.rect(14, 58, 24, 3, R['wd2']); cv.rect(15, 62, 18, 34, '#24304A'); cv.rect(16, 62, 16, 3, '#4E6E52')   # 코트 걸이
    return cv


def main_adult():
    prop_laptop()
    json.dump(META, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    save_bg('bg_meet_room', meet_room(), 1, meta); save_bg('bg_studio_kitchen', studio_kitchen(), 1, meta); save_bg('bg_studio_room', studio_room(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('adult art ok')


if __name__ == '__main__':
    main_adult()


# ───────── 2→3 현실 · cut.3 ─────────
def props_b23():
    fr = []
    for k, (dx, dy) in enumerate([(4, -22), (14, -14), (22, -2)]):  # 차단기 막대 실루엣: 올라감 → 내려옴
        c = Canvas(80, 40); c.rect(2, 26, 6, 14, 'O')
        c.line(5, 28, 5 + dx * 3, 28 + dy, 'O', 3)
        for i in range(0, 10, 2):
            t = i / 10; c.put(5 + round(dx * 3 * t), 28 + round(dy * t), 'Z')
        fr.append(c)
    save('prop_barrier', fr, fps=4, loop=False)
    # 검수 v4: 원색 사각형 → 쇠 틀(윗면 빛·아랫면 그늘·나사 4) + 움푹한 홈 안 둥근 버튼(윗빛·아랫그늘·바닥 그림자)
    c = Canvas(22, 28); c.rect(0, 0, 22, 28, 'o'); c.rect(1, 1, 20, 26, 'k'); c.rect(2, 2, 18, 24, 'c')
    c.hline(1, 20, 1, 'C'); c.vline(1, 1, 26, 'C'); c.hline(2, 20, 26, 'o'); c.vline(20, 2, 26, 'o')
    for (x, y) in ((3, 3), (18, 3), (3, 24), (18, 24)): c.put(x, y, 'o')
    for (y0, top, mid, low) in ((4, '#F07A6E', 'Z', 'z'), (15, 'U', 'u', '#34508A')):
        c.rect(4, y0, 14, 9, 'o')                                                                   # 홈
        c.rect(5, y0 + 1, 12, 6, mid); c.hline(6, 15, y0 + 1, top); c.put(5, y0 + 2, top)            # 버튼 윗빛
        c.hline(5, 16, y0 + 6, low); c.put(16, y0 + 5, low); c.hline(5, 16, y0 + 7, 'k')             # 아랫그늘 + 홈 바닥
        c.rect(5, y0 + 1, 1, 1, 'o'); c.rect(16, y0 + 1, 1, 1, 'o')                                  # 둥근 모서리
    c.put(10, 5, 'W'); c.put(11, 5, 'W'); c.hline(9, 12, 6, 'W'); c.hline(9, 12, 7, 'z')            # ▲ 새김(아래 그림자)
    c.hline(9, 12, 17, 'W'); c.put(10, 18, 'W'); c.put(11, 18, 'W'); c.put(10, 19, '#34508A'); c.put(11, 19, '#34508A')  # ▼
    c.outline('O'); save('prop_btnplate', [c], fps=1, loop=False)
    c = Canvas(9, 6); c.rect(0, 0, 9, 6, 'W'); c.hline(1, 7, 2, 'c'); c.hline(1, 5, 4, 'c'); c.put(8, 0, 'Y'); save('prop_note', [c], fps=1, loop=False)
    fr = []
    for k in range(2):
        c = Canvas(6, 6); c.rect(1, 0, 4, 6, 'y'); c.rect(0, 1, 6, 4, 'y'); c.rect(1, 1, 4, 4, 'Y'); c.put(2, 2, 'L' if k == 0 else 'X'); c.outline('O'); fr.append(c)
    save('prop_coin', fr, fps=2, loop=True)
    c = Canvas(96, 96)  # 놋쇠 저울 중심 고리 클로즈업
    for y in range(96):
        for x in range(96):
            d = math.hypot(x - 47.5, y - 47.5)
            if 30 <= d <= 44: c.put(x, y, 'y' if d > 41 or d < 33 else 'Y')
            elif d < 30 and d > 26: c.put(x, y, 'a')
    for a in range(0, 360, 30):
        r = math.radians(a); c.put(48 + round(math.cos(r) * 37), 48 + round(math.sin(r) * 37), 'L')
    for (x, y) in [(24, 30), (25, 29), (26, 28), (27, 27)]: c.put(x, y, 'X')
    c.outline('O'); save('prop_ring_big', [c], fps=1, loop=False)


def cut3_scale():
    W = 448; cv = Canvas(W, H)
    grad(cv, 0, 0, W, 150, ['#1E1A2E', '#2B2F4E', '#3D4470'])
    for (wx0, wx1) in [(76, 144), (260, 328)]:  # 어두워진 교실 창 윤곽
        cv.rect(wx0 - 3, 37, wx1 - wx0 + 6, 70, '#3D4470'); cv.rect(wx0, 40, wx1 - wx0, 64, '#24304A')
    # 저울판 바닥: 놋쇠 판 + 가운데 축(발 줄 150 위로 판 두께)
    cv.rect(40, 150, 368, 6, '#D9944E'); cv.hline(40, 407, 150, '#F7C77E'); cv.hline(40, 407, 155, '#8A5A3E')
    for x in range(48, 400, 16): cv.put(x, 152, '#8A5A3E')
    cv.rect(214, 156, 20, 36, '#8A5A3E'); cv.rect(208, 186, 32, 6, '#5C4038')   # 축 기둥
    disc(cv, 224, 156, 5, '#F7C77E'); disc(cv, 224, 156, 2, '#8A5A3E')
    return cv


def main_b23():
    props_b23()
    json.dump(META, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    save_bg('bg_cut3_scale', cut3_scale(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('b23 art ok')


if __name__ == '__main__':
    main_b23()
