#!/usr/bin/env python3
"""스토리 깊이 보강(story_depth_v1) — 인물 시점 장면 배경 2종 + 복선 소품 + cut.5 잔상 소품.
배경: bg_room_jaemin(재민이 방: 낮은 책상·크레용 그림·후드 걸이, 바닥 이불 자리) · bg_room_seoyun(서윤이 방: 스탠드 책상·책 줄·핀 꽂는 코르크판)
      — 밤 방(draw_dir_bg2.room_base/window) 팔레트를 바탕으로 방마다 색을 조금 바꿔 다시 그림.
소품(fx.json): prop_sibling(이불 속 동생 3칸) · prop_timetable(형광펜 시간표 2칸) · prop_appt(예약증) · prop_medbag(약 봉투) · prop_bag_tang(귤 봉지)
      · prop_postit(반쯤 지운 포스트잇) · prop_phone_down(엎어 둔 휴대폰) · prop_redpaper(빨간 펜 서류) · prop_pills(두통약) · prop_crumple(구겨진 도화지 모서리)
      · prop_busstop(정류장 표지) · prop_bench · prop_fruitbox(귤 상자) · prop_calendar(탁상 달력) · prop_lamp_mini(4장 등불 잔상) · prop_desk_empty(_a)(빈 모둠 책상 / 빈 회의 탁자)"""
import os, sys, json, random
sys.path.insert(0, os.path.dirname(__file__))
from dirpx import Canvas, strip
from draw_dir_bg import grad, disc, H, OUT
import draw_dir_bg2 as B2

FX = {}


def save(name, frames, fps=2, loop=False):
    strip(frames, os.path.join(OUT, name + '.png'))
    FX[name] = dict(fw=frames[0].w, fh=frames[0].h, n=len(frames), fps=fps, loop=loop, bubble=False)


# ───────── 소품 ─────────
def sibling():
    """이불 속 일곱 살 동생(40×14): 0 깨어 콜록(볼 발갛게) · 1 기침(입 벌림·몸 움츠림) · 2 잠듦(이마에 물수건)"""
    out = []
    for k in range(3):
        c = Canvas(40, 14)
        c.rect(2, 7, 36, 6, '#C3CEDF'); c.hline(2, 37, 7, '#E9E4DC'); c.hline(2, 37, 12, '#8E8AA0')          # 요
        c.rect(1, 9, 7, 4, '#E9E4DC'); c.hline(1, 7, 12, '#ABA6AE')                                           # 베개
        yb = 6 if k != 1 else 5
        c.rect(9, yb, 28, 5, '#E8A65A'); c.hline(9, 36, yb, '#F7C77E'); c.hline(9, 36, yb + 4, '#B0704C')     # 주황 이불(형 후드와 같은 집 색)
        for x in range(12, 36, 6): c.put(x, yb + 2, '#F7C77E')
        hx, hy = 3, 3 if k != 1 else 4                                                                         # 머리(옆으로 누움)
        c.rect(hx, hy, 6, 6, '#F4D9B8'); c.rect(hx, hy, 6, 2, '#4A3438'); c.put(hx + 5, hy + 2, '#4A3438')
        c.put(hx + 2, hy + 4, '#E9A0A0'); c.put(hx + 3, hy + 4, '#E9A0A0')                                     # 열 오른 볼
        if k == 2:
            c.hline(hx + 1, hx + 3, hy + 3, '#1E1A2E'); c.rect(hx, hy + 1, 6, 2, '#FFF6E5'); c.hline(hx, hx + 5, hy + 2, '#C3CEDF')  # 감은 눈 + 물수건
        else:
            c.put(hx + 2, hy + 3, '#1E1A2E'); c.put(hx + 4, hy + 3, '#1E1A2E')
            if k == 1: c.put(hx + 3, hy + 5, '#7E3A3A')
        c.outline('#0F0E1A'); out.append(c)
    return out


def timetable():
    """벽 학원 시간표(20×16): 요일 5칸 × 시간 5줄, 칸마다 색, 1 = 수요일 병원·금요일 마감 칸에 노란 형광펜"""
    out = []
    for k in range(2):
        c = Canvas(20, 16); c.rect(0, 0, 20, 16, '#F2EAD8'); c.hline(0, 19, 0, '#FFF6E5'); c.rect(0, 15, 20, 1, '#9C8A8C')
        c.hline(1, 18, 2, '#5E6E9A')
        cols = ['#9FD0F0', '#E9A0A0', '#A9C79A', '#C9B8E8', '#F7C77E']
        for d in range(5):
            for r in range(4):
                if (d * 3 + r) % 5 != 4: c.rect(1 + d * 4, 4 + r * 3, 3, 2, cols[(d + r) % 5])
        if k:
            c.rect(9, 3, 3, 12, '#FFF06A'); c.rect(17, 3, 2, 12, '#FFF06A'); c.put(10, 7, '#D8343A'); c.put(18, 13, '#D8343A')
        c.put(9, 0, '#D8343A'); c.outline('#2B2F4E'); out.append(c)
    return out


def small(name, w, h, fn, n=1):
    fr = []
    for k in range(n):
        c = Canvas(w, h); fn(c, k); fr.append(c)
    save(name, fr)


def appt(c, k):   # 예약증: 흰 카드 + 하늘색 띠 + 글줄(병명 없음)
    c.rect(0, 0, 8, 6, '#FFF6E5'); c.rect(0, 0, 8, 2, '#9FD0F0'); c.hline(1, 6, 3, '#ABA6AE'); c.hline(1, 4, 4, '#ABA6AE'); c.outline('#3A3150')


def medbag(c, k):   # 약 봉투: 흰 종이 + 하늘 띠 + 접힌 윗단
    c.rect(0, 1, 7, 6, '#F2EAD8'); c.hline(0, 6, 1, '#C9C2CC'); c.rect(1, 4, 5, 1, '#5A86C0'); c.put(3, 3, '#5A86C0'); c.outline('#3A3150')


def bag_tang(c, k):   # 귤 두 알 든 갈색 종이 봉지
    c.rect(1, 4, 9, 8, '#C29C7E'); c.vline(1, 4, 11, '#9C7A64'); c.hline(1, 9, 4, '#D9B898')
    for x in (3, 6): c.rect(x, 1, 3, 3, '#F2A65A'); c.put(x, 1, '#F7C77E'); c.put(x + 1, 0, '#4E6E52')
    c.outline('#3E2C2C')


def postit(c, k):   # 노란 포스트잇 + 연필 줄 반쯤 지운 자국
    c.rect(0, 0, 7, 7, '#FBE3A6'); c.hline(0, 6, 0, '#FFF1C4'); c.hline(1, 5, 2, '#76717F'); c.hline(1, 3, 4, '#C9B48C'); c.put(5, 4, '#ABA6AE'); c.hline(1, 4, 5, '#C9B48C'); c.outline('#9A845E')


def phone_down(c, k):   # 화면이 엎어진 휴대폰(검은 등판 + 카메라 점)
    c.rect(0, 0, 7, 3, '#2B2F4E'); c.hline(0, 6, 0, '#56609A'); c.put(1, 1, '#9FD0F0'); c.outline('#0F0E1A')


def redpaper(c, k):   # 빨간 펜 줄이 길게 그인 서류(위에서 본 탁자 위)
    c.rect(0, 0, 14, 6, '#F2EAD8'); c.hline(0, 13, 0, '#FFF6E5')
    for y in (2, 3, 4): c.hline(2, 11, y, '#ABA6AE')
    c.line(1, 4, 12, 1, '#D8343A'); c.outline('#76717F')


def pills(c, k):   # 뜯다 만 두통약 봉투
    c.rect(0, 0, 6, 4, '#E9E4DC'); c.put(1, 1, '#F7C77E'); c.put(3, 1, '#F7C77E'); c.put(1, 2, '#76717F'); c.outline('#3A3150')


def crumple(c, k):   # 모서리가 구겨진 도화지
    c.rect(0, 1, 10, 5, '#FFF6E5'); c.line(6, 1, 9, 5, '#C9C2CC'); c.put(8, 2, '#ABA6AE'); c.put(2, 3, '#F2A65A'); c.put(3, 3, '#7FA67A'); c.outline('#76717F')


def busstop(c, k):   # 정류장 표지(기둥 + 둥근 판 + 노선 띠)
    c.rect(6, 12, 2, 44, '#76717F'); c.vline(6, 12, 55, '#ABA6AE')
    c.rect(1, 0, 12, 12, '#5A86C0'); c.rect(2, 1, 10, 10, '#9FD0F0'); c.rect(3, 4, 8, 3, '#FFF6E5'); c.put(5, 5, '#2C3A66'); c.put(8, 5, '#2C3A66')
    c.rect(3, 14, 8, 10, '#F2EAD8'); for_y = [16, 18, 20, 22]
    for y in for_y: c.hline(4, 9, y, '#76717F')
    c.outline('#1E1A2E')


def bench(c, k):   # 정류장·회사 앞 벤치(나무 판 둘 + 쇠 다리)
    c.rect(0, 4, 40, 2, '#9C7A64'); c.hline(0, 39, 4, '#C29C7E'); c.rect(0, 0, 40, 2, '#9C7A64'); c.hline(0, 39, 0, '#C29C7E')
    for x in (3, 35): c.rect(x, 2, 2, 10, '#56609A')
    c.outline('#1E1A2E')


def fruitbox(c, k):   # 과일 가게 귤 상자(나무 상자 + 귤 더미)
    c.rect(0, 6, 30, 8, '#9C7A64'); c.hline(0, 29, 6, '#C29C7E'); c.hline(0, 29, 10, '#6E5446')
    rnd = random.Random(3)
    for i in range(14):
        x = 1 + (i * 2) % 28; y = 3 + (i % 3)
        c.rect(x, y, 3, 3, '#F2A65A'); c.put(x, y, '#F7C77E')
    c.rect(20, 0, 9, 4, '#FFF6E5'); c.hline(21, 27, 2, '#D8343A')   # 가격표
    c.outline('#3E2C2C')


def calendar(c, k):   # 탁상 달력: 수요일 외근·금요일 마감 칸 붉은 표시
    c.rect(0, 2, 12, 9, '#F2EAD8'); c.rect(0, 2, 12, 2, '#5E6E9A'); c.put(3, 0, '#76717F'); c.put(8, 0, '#76717F')
    for r in range(3):
        for d in range(5): c.put(1 + d * 2, 5 + r * 2, '#ABA6AE')
    c.put(5, 7, '#D8343A'); c.put(9, 9, '#D8343A'); c.put(9, 8, '#FFF06A'); c.outline('#2B2F4E')


def lamp_mini(c, k):   # 4장 동촌역 등불(잔상): 손잡이 고리 + 놋쇠 틀 + 불빛
    c.vline(6, 0, 3, '#76717F'); c.put(5, 0, '#76717F'); c.put(7, 0, '#76717F')
    c.rect(2, 4, 9, 2, '#A87A2C'); c.rect(3, 6, 7, 8, '#FBE3A6'); c.rect(5, 8, 3, 4, '#FFF6E5'); c.vline(3, 6, 13, '#E8B54A'); c.vline(9, 6, 13, '#E8B54A')
    c.rect(2, 14, 9, 2, '#A87A2C'); c.outline('#1E1A2E')


def desk_empty(adult):
    """빈 3모둠 책상(44×26) — 전지 끝이 바람에 들림 / 어른판: 빈 회의 탁자 + 파일철 하나"""
    c = Canvas(44, 26)
    if adult:
        c.rect(0, 8, 44, 3, '#9AA6B8'); c.hline(0, 43, 8, '#C3CEDF'); c.rect(3, 11, 2, 15, '#56609A'); c.rect(39, 11, 2, 15, '#56609A')
        c.rect(16, 5, 12, 3, '#2E2C3A'); c.hline(16, 27, 5, '#4E4A66')
    else:
        c.rect(0, 9, 44, 3, '#B48A5E'); c.hline(0, 43, 9, '#D9B07E'); c.rect(3, 12, 2, 14, '#7A7890'); c.rect(39, 12, 2, 14, '#7A7890')
        c.rect(8, 6, 26, 3, '#FFF6E5'); c.line(28, 6, 34, 2, '#FFF6E5'); c.line(29, 7, 35, 3, '#E9E4DC')     # 전지 끝이 들림
    c.outline('#1E1A2E')
    return [c]


# ───────── 배경 ─────────
JM = {'w0': '#20223A', 'w1': '#2E3050', 'w2': '#403F6A', 'w3': '#5A5890', 'wd1': '#4E3A44', 'wd2': '#6A5058', 'sky': '#26304C'}   # 재민이 방: 벽이 조금 더 따뜻한 남보라
SY = {'w0': '#1E2238', 'w1': '#2A3050', 'w2': '#3A4672', 'w3': '#5466A0', 'wd1': '#40384E', 'wd2': '#5A4E66', 'sky': '#202A44'}   # 서윤이 방: 차갑고 정돈된 남청


def with_pal(p, fn):
    old = dict(B2.R); B2.R.update(p)
    try: return fn()
    finally: B2.R.clear(); B2.R.update(old)


def crayon(cv, x, y, w, h, seed):
    """벽에 붙인 크레용 그림(종이 + 해·집·사람 막대) — 재민이 그림 좋아함"""
    rnd = random.Random(seed); cv.rect(x, y, w, h, '#E9E4DC'); cv.hline(x, x + w - 1, y, '#FFF6E5'); cv.put(x + w // 2, y, '#D8343A')
    disc(cv, x + w - 4, y + 4, 2, '#F2A65A')
    cv.rect(x + 2, y + h - 6, 6, 4, '#C25B4E'); cv.line(x + 1, y + h - 6, x + 5, y + h - 9, '#7E3A3A'); cv.line(x + 5, y + h - 9, x + 9, y + h - 6, '#7E3A3A')
    for i in range(2): cv.vline(x + 11 + i * 3, y + h - 7, y + h - 3, '#3A4670'); cv.put(x + 11 + i * 3, y + h - 8, '#F2A65A')
    cv.hline(x + 1, x + w - 2, y + h - 2, '#7FA67A')


def room_jaemin():
    def f():
        R = B2.R; W = 384; cv = B2.room_base(W)
        B2.window(cv, 92, 46, 48, 46)
        cv.rect(16, 92, 36, 58, R['wd1']); cv.rect(18, 94, 32, 56, R['out'])                     # 방문 틀(현관 쪽)
        for (x, y, s) in ((166, 58, 1), (190, 66, 2), (214, 56, 3), (176, 84, 4)): crayon(cv, x, y, 20, 16, s)   # 크레용 그림들
        cv.rect(262, 60, 3, 3, R['wd2']); cv.rect(258, 63, 12, 26, '#F2A65A'); cv.rect(258, 63, 12, 3, '#C8743E'); cv.vline(263, 66, 88, '#C8743E')   # 걸린 주황 후드
        # 낮은 좌식 책상 + 연필꽂이 + 색연필 통
        cv.rect(296, 132, 64, 3, R['wd2']); cv.hline(296, 359, 132, '#8A6A78'); cv.rect(299, 135, 3, 15, R['wd1']); cv.rect(354, 135, 3, 15, R['wd1'])
        cv.rect(304, 124, 5, 8, '#5E8682'); [cv.vline(305 + i, 120 - i % 2, 123, c) for i, c in enumerate(('#D8343A', '#F7C77E', '#5A86C0'))]
        cv.rect(340, 126, 10, 6, '#F2EAD8'); cv.hline(340, 349, 126, '#FFF6E5')                   # 색종이 묶음
        # 책장(낮은) + 만화책
        cv.rect(300, 96, 56, 26, R['wd1']); cv.hline(300, 355, 96, R['wd2']); cv.hline(300, 355, 109, R['wd2'])
        for i in range(10): cv.rect(303 + i * 5, 99 + (i % 2), 4, 9 - (i % 2), ['#C25B4E', '#5A86C0', '#F7C77E', '#7FA67A', '#C9B8E8'][i % 5])
        for i in range(6): cv.rect(303 + i * 8, 112, 7, 9, ['#E9A0A0', '#9FD0F0', '#A9C79A'][i % 3])
        # 바닥: 이불 깔 자리 그늘(이불은 소품 prop_sibling)
        cv.rect(150, 146, 120, 2, '#141426')
        return cv
    return with_pal(JM, f)


def room_seoyun():
    def f():
        R = B2.R; W = 384; cv = B2.room_base(W)
        B2.window(cv, 70, 46, 46, 46)
        cv.rect(64, 40, 6, 60, '#C98AA0'); cv.rect(116, 40, 6, 60, '#C98AA0')                        # 분홍 커튼(조금 닫힘)
        cv.rect(18, 92, 36, 58, R['wd1']); cv.rect(20, 94, 32, 56, R['out'])                         # 방문 틀(거실 쪽)
        # 책상(윗면 y 127) + 스탠드 + 가지런한 문제집 줄
        B2.kid_desk(cv, 222, 120)
        cv.vline(326, 104, 126, '#ABA6AE'); cv.line(326, 104, 316, 99, '#ABA6AE'); cv.rect(310, 96, 9, 4, '#E9E4DC'); cv.hline(310, 318, 99, '#C9C2CC')   # 스탠드
        for i in range(9): cv.rect(232 + i * 4, 113 + (i % 3 == 1), 3, 14 - (i % 3 == 1), ['#5E6E9A', '#E9A0A0', '#A9C79A', '#F7C77E'][i % 4])
        # 코르크판(시간표·예약증은 소품으로 꽂음) + 탁상시계 자리 + 상장 액자
        cv.rect(236, 50, 70, 46, '#9C7A64'); cv.rect(238, 52, 66, 42, '#C29C7E')
        for (x, y) in ((244, 58), (290, 84), (250, 86)): cv.rect(x, y, 6, 5, '#F2EAD8')
        cv.rect(150, 62, 22, 16, R['wd2']); cv.rect(152, 64, 18, 12, '#F2EAD8'); disc(cv, 161, 70, 2, '#E8B54A')   # 상장
        cv.rect(150, 86, 30, 3, R['wd2']); [cv.rect(152 + i * 6, 79, 5, 7, c) for i, c in enumerate(('#C9B8E8', '#9FD0F0', '#E9A0A0', '#A9C79A'))]   # 선반 + 트로피 대신 책
        return cv
    return with_pal(SY, f)


def main():
    save('prop_sibling', sibling(), fps=3, loop=False); save('prop_timetable', timetable())
    for nm, w, h, fn in (('prop_appt', 8, 6, appt), ('prop_medbag', 7, 7, medbag), ('prop_bag_tang', 11, 13, bag_tang), ('prop_postit', 7, 7, postit),
                         ('prop_phone_down', 7, 3, phone_down), ('prop_redpaper', 14, 6, redpaper), ('prop_pills', 6, 4, pills), ('prop_crumple', 10, 6, crumple),
                         ('prop_busstop', 14, 56, busstop), ('prop_bench', 40, 12, bench), ('prop_fruitbox', 30, 14, fruitbox), ('prop_calendar', 12, 11, calendar),
                         ('prop_lamp_mini', 13, 16, lamp_mini)):
        small(nm, w, h, fn)
    save('prop_desk_empty', desk_empty(False)); save('prop_desk_empty_a', desk_empty(True))
    fx = json.load(open(os.path.join(OUT, 'fx.json'))); fx.update(FX)
    json.dump(fx, open(os.path.join(OUT, 'fx.json'), 'w'), ensure_ascii=False, indent=1)
    meta = json.load(open(os.path.join(OUT, 'bgs.json')))
    B2.save('bg_room_jaemin', room_jaemin(), 1, meta); B2.save('bg_room_seoyun', room_seoyun(), 1, meta)
    json.dump(meta, open(os.path.join(OUT, 'bgs.json'), 'w'), indent=1)
    print('side art ok', len(FX))


if __name__ == '__main__':
    main()
