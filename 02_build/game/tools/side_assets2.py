#!/usr/bin/env python3
"""v3.2 인물·광차·육교·대합실 변환 — 원본 raw에서 목표 크기로 '한 번에'(다시 줄이기 없음).
- 자홍 지우기 → 불투명 영역 → pixfix run_block(목표 칸) → 공용 팔레트 양자화(평균색 대신 원색 계열)
- 얼굴: 원본에서 눈 위치를 찾아 줄인 그림의 같은 자리에 눈 2점을 다시 찍음(눈 보존 검사)
- 키: 어른 36, 어린이 29(=0.8), 노인 34(=0.95). 11살 기관사 = 어린이 키
- 광차: 위 왼쪽 칸 하나에서 차체·기관사를 한 번에 변환, 펌프 4칸은 같은 머리 그림으로(손잡이만 코드로 회전, 상체 1칸 흔들림)
- 빈 광차: 기관사 자리 지운 뒤 12칸 이하 떨어진 조각 삭제
- 육교: 등불 기둥을 원본에서 지운 뒤(난간 무늬로 메움) 한 번에 목표 크기
- 대합실: 문 높이 = 어른 키×1.5가 되게 한 번에 줄임(Argon 필드 밀도 그림이 오기 전 임시)
출력: images/px/side/v2_*.png, side_info.json 의 v2 항목"""
import os, sys, json
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, '/home/claude/pixtools'); import pixfix
B = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.normpath(os.path.join(B, '..', '..', 'images'))
RAW = os.path.join(IMG, 'raw'); OUT = os.path.join(IMG, 'px', 'side'); os.makedirs(OUT, exist_ok=True)
MANUAL_EYES = {'w2': [(7, 10), (11, 10)]}
HA = 36; KID = round(HA * 0.8); OLD = round(HA * 0.95)

def purge(im, tol=120):
    a = np.array(im.convert('RGBA')).astype(np.int32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((r - 255) ** 2 + g ** 2 + (b - 255) ** 2); mag = (d < tol) | ((r - g > 110) & (b - g > 110))
    a[mag, 3] = 0
    # 경계 분홍 번짐: 투명 칸 옆 + 분홍 기 → 지움
    near = ndimage.binary_dilation(mag, iterations=2) & (r - g > 60) & (b - g > 40)
    a[near, 3] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA')
def trim(im):
    al = np.array(im)[:, :, 3] > 127; ys, xs = np.nonzero(al); return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
def clean_small(im, n=12):
    a = np.array(im); al = a[:, :, 3] > 127; lab, k = ndimage.label(al, structure=np.ones((3, 3)))
    if k:
        sizes = ndimage.sum(al, lab, range(1, k + 1))
        for i, sz in enumerate(sizes):
            if sz <= n: a[lab == i + 1, 3] = 0
    return Image.fromarray(a, 'RGBA')
def to_target(src, tw, th):
    """run_block 한 번 + 분홍 잔색 제거 + 반투명 없음"""
    out = pixfix.run_block(src, tw, th, line_weight=1.6)
    a = np.array(out).astype(np.int32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    a[(r - g > 90) & (b - g > 60) & (r > 150), 3] = 0
    a[..., 3] = np.where(a[..., 3] > 127, 255, 0)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')
def find_eyes(src):
    """원본(자홍 지운 뒤, 잘라 낸 사람 하나)에서 눈 두 점의 중심(원본 좌표). 없으면 []"""
    a = np.array(src).astype(np.int32); al = a[..., 3] > 127; r, g, b = a[..., 0], a[..., 1], a[..., 2]; H, W = al.shape
    skin = al & (r > 170) & (g > 120) & (b > 90) & (r > b + 25) & (r >= g)
    top = int(H * 0.45); sk = skin[:top]
    if sk.sum() < 50: return []
    ys, xs = np.nonzero(sk); fy0, fy1, fx0, fx1 = ys.min(), ys.max(), xs.min(), xs.max()
    lum = (r + g + b) / 3
    dark = al & (lum < 95) & ~skin
    band = np.zeros_like(dark); band[fy0 + int((fy1 - fy0) * 0.25): fy0 + int((fy1 - fy0) * 0.8), fx0: fx1 + 1] = True
    lab, k = ndimage.label(dark & band)
    cands = []
    for i in range(1, k + 1):
        yy, xx = np.nonzero(lab == i)
        if len(yy) < 15 or len(yy) > 2500: continue
        cy, cx = yy.mean(), xx.mean()
        # 좌우에 살색이 있어야 눈(머리카락 끝은 제외)
        row = int(cy); l = skin[row, max(0, xx.min() - 12):xx.min()].any(); rr = skin[row, xx.max() + 1:xx.max() + 13].any()
        if l and rr: cands.append((len(yy), cx, cy))
    cands.sort(reverse=True); cands = cands[:4]
    best = None
    for i in range(len(cands)):
        for j in range(i + 1, len(cands)):
            a1, a2 = cands[i], cands[j]
            if abs(a1[2] - a2[2]) < (fy1 - fy0) * 0.15 and abs(a1[1] - a2[1]) > (fx1 - fx0) * 0.15:
                sc = a1[0] + a2[0]
                if not best or sc > best[0]: best = (sc, a1, a2)
    return [(best[1][1], best[1][2]), (best[2][1], best[2][2])] if best else []
def stamp_eyes(im, eyes, sw, sh):
    """줄인 그림에 눈 2점. 가장 어두운 색으로, 이미 어두우면 그대로"""
    if not eyes: return im, 0
    a = np.array(im); tw, th = im.size; al = a[..., 3] > 127
    lum = a[..., :3].astype(int).sum(-1); dk = a[al][lum[al].argmin()][:3] if al.any() else (40, 30, 50)
    n = 0
    for ex, ey in eyes:
        x, y = int(ex * tw / sw), int(ey * th / sh)
        if 0 <= x < tw and 0 <= y < th and al[y, x]:
            a[y, x, :3] = dk; a[y, x, 3] = 255; n += 1
    return Image.fromarray(a, 'RGBA'), n
def eye_check(im, eyes_t):
    return len(eyes_t) == 2
def idle4(im, split=0.42):
    """숨쉬기 4칸 [0,1,1,0]: 머리·어깨(윗부분)를 1칸 내리고, 겹치는 줄은 윗부분이 덮음 → 틈 없음"""
    w, h = im.size; cut = int(h * split); strip = Image.new('RGBA', (w * 4, h))
    for i, dy in enumerate([0, 1, 1, 0]):
        fr = Image.new('RGBA', (w, h)); fr.alpha_composite(im.crop((0, cut, w, h)), (0, cut))
        if dy: fr.alpha_composite(im.crop((0, cut - dy, w, cut)), (0, cut)) # 목 줄을 한 번 더 이어 틈 막기
        fr.alpha_composite(im.crop((0, 0, w, cut)), (0, dy)); strip.alpha_composite(fr, (i * w, 0))
    return strip
def person(src, th, name, rep):
    src = trim(src); eyes = find_eyes(src)
    tw = max(6, round(src.width * th / src.height))
    out = clean_small(to_target(src, tw, th), 3)
    out, n = stamp_eyes(out, eyes, src.width, src.height)
    if n < 2 and name in MANUAL_EYES: # 어두운 살색 등으로 자동 탐지가 안 되면 확대 확인으로 정한 자리(목표 좌표)
        a_ = np.array(out); dk = (34, 26, 44)
        for (x, y) in MANUAL_EYES[name]: a_[y, x, :3] = dk; a_[y, x, 3] = 255
        out = Image.fromarray(a_, 'RGBA'); n = 2
    out = trim(out); cv = Image.new('RGBA', (out.width, th)); cv.alpha_composite(out, (0, th - out.height))
    cv.save(os.path.join(OUT, 'v2_' + name + '.png')); idle4(cv).save(os.path.join(OUT, 'v2_' + name + '_idle4.png'))
    al = np.array(cv)[:, :, 3] > 127; ys = np.nonzero(al.any(1))[0]; h = int(ys[-1] - ys[0] + 1)
    rep[name] = {'target': th, 'h': h, 'w': cv.width, 'eyes': n, 'ok': abs(h - th) <= 1 and n == 2}
def do_people(rep):
    v = purge(Image.open(os.path.join(RAW, 'side', 'villagers.jpg')))
    for (x0, x1), nm, th in zip([(30, 300), (295, 570), (570, 840), (835, 1090), (1090, 1370)], ['v_basket', 'v_cane', 'v_ball', 'v_apron', 'v_pack'], [HA, OLD, KID, HA, KID]):
        person(v.crop((x0, 0, x1, v.height)), th, nm, rep)
    p = purge(Image.open(os.path.join(RAW, 'side', 'professionals.jpg')))
    for (x0, x1), nm in zip([(10, 350), (360, 690), (700, 1020), (1030, 1365)], ['p_doctor', 'p_judge', 'p_nurse', 'p_master']):
        person(p.crop((x0, 0, x1, p.height)), HA, nm, rep)
    for f, nm in [('tok_worker1.jpg', 'w1'), ('tok_worker2.jpg', 'w2'), ('dalbi_field.jpg', 'jisu')]:
        person(purge(Image.open(os.path.join(RAW, f))), HA, nm, rep)

def do_handcar(info):
    im = Image.open(os.path.join(RAW, 'side', 'side_handcar.jpg')).convert('RGB')
    box = (30, 15, 670, 385); src = purge(im.crop(box))
    a = np.array(src)[:, :, 3] > 127
    # 원본에서 갑판 줄(가장 넓은 불투명 줄)과 기관사 머리 꼭대기
    deck = int(np.argmax(a.sum(1))); W0 = a.shape[1]
    drv = a[:deck, int(W0 * 0.12):int(W0 * 0.45)]; top = int(np.nonzero(drv.any(1))[0][0])
    k = KID / (deck - top)  # 기관사 키 = 어린이 키
    ys, xs = np.nonzero(a); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    srcT = src.crop((x0, y0, x1 + 1, y1 + 1)); tw, th = round((x1 - x0 + 1) * k), round((y1 - y0 + 1) * k)
    eyes = [(ex - x0, ey - y0) for ex, ey in find_eyes(src.crop((0, 0, int(W0 * 0.45), deck)))]
    base = clean_small(to_target(srcT, tw, th), 4)
    base, ne = stamp_eyes(base, eyes, srcT.width, srcT.height)
    A = np.array(base); al = A[:, :, 3] > 127
    deckT = int(np.argmax(al.sum(1)))
    drvR = int(round((W0 * 0.45 - x0) * k))
    # 받침점: 갑판 위, 차체 가운데쯤 A자 꼭대기
    pxc = int(tw * 0.55); col = al[:deckT, pxc]; py = int(np.nonzero(col)[0].min()) if col.any() else deckT - 10
    def frame(theta, bob):
        out = np.zeros_like(A)
        for y in range(th):
            for x in range(tw):
                if not al[y, x]: continue
                ny = y
                if y < deckT - 1 and x > drvR and y <= py + 2 and abs(x - pxc) > 1: # 손잡이(받침점 위 가는 줄)
                    ny = y + int(round((x - pxc) * theta))
                elif y < deckT - 1 and x <= drvR and y < deckT - int(KID * 0.45): ny = y + bob # 기관사 상체(머리 포함 같은 그림)
                if 0 <= ny < th and out[ny, x, 3] == 0: out[ny, x] = A[y, x]
        for y in range(th):
            for x in range(tw):
                if out[y, x, 3] == 0 and al[y, x] and not (y < deckT - 1 and ((x > drvR and y <= py + 2) or (x <= drvR and y < deckT - int(KID * 0.45)))):
                    out[y, x] = A[y, x]
        return out
    frs = [frame(0, 0), frame(-0.12, 0), frame(0, 0), frame(0.12, 1)]
    # 바퀴 자리 비우기(코드가 회전 바퀴를 그림): 원본 바퀴 중심 (193,302),(453,302) r54 → 목표 좌표
    wc = [[round((193 - x0) * k), round((302 - y0) * k)], [round((453 - x0) * k), round((302 - y0) * k)]]; wr = max(4, round(54 * k))
    def holes(fa):
        for (cx, cy) in wc:
            for y in range(th):
                for x in range(tw):
                    if (x - cx) ** 2 + (y - cy) ** 2 <= (wr + 0.5) ** 2 and y > deckT + 1: fa[y, x, 3] = 0
        return fa
    strip = np.zeros((th, tw * 4, 4), np.uint8)
    for i, f in enumerate(frs): strip[:, i * tw:(i + 1) * tw] = holes(f)
    Image.fromarray(strip, 'RGBA').save(os.path.join(OUT, 'v2_handcar4.png'))
    # 빈 광차: 기관사 영역 지우고 조각 정리
    e = A.copy(); e[:deckT - 1, int(tw * 0.15):drvR + 1, 3] = 0
    eim = clean_small(Image.fromarray(holes(e), 'RGBA'), 12); eim.save(os.path.join(OUT, 'v2_handcar_empty.png'))
    # 기관사만(육교·세 갈래의 '나'): 갑판 위 기관사 열
    d = A[:deckT, int(tw * 0.10):drvR + 1].copy(); dim = trim(clean_small(Image.fromarray(d, 'RGBA'), 6))
    cv = Image.new('RGBA', (dim.width, KID)); cv.alpha_composite(dim.crop((0, max(0, dim.height - KID), dim.width, dim.height)), (0, max(0, KID - dim.height))); cv.save(os.path.join(OUT, 'v2_driver.png'))
    ad = np.array(cv)[:, :, 3] > 127; yy = np.nonzero(ad.any(1))[0]
    info['handcar_v2'] = {'w': tw, 'h': th, 'deckY': deckT, 'k': k, 'wheels': {'c': wc, 'r': wr}, 'driverH': int(yy[-1] - yy[0] + 1), 'eyes': ne}

def do_bridge(info):
    im = Image.open(os.path.join(RAW, 'side', 'footbridge_side_b.jpg')).convert('RGB'); a = np.array(im)
    # 등불 기둥·등불 지우기 → 자홍으로 칠한 뒤 기둥이 가린 난간 칸은 옆 난간 무늬로 메움
    a[80:268, 660:800] = (255, 0, 255)
    a[268:338, 676:708] = a[268:338, 676 - 65:708 - 65]
    src = trim(purge(Image.fromarray(a)))
    TW = 240; TH = round(src.height * TW / src.width)
    out = clean_small(to_target(src, TW, TH), 6); out.save(os.path.join(OUT, 'v2_footbridge.png'))
    al = np.array(out)[:, :, 3] > 127
    info['bridge_v2'] = {'w': TW, 'h': TH, 'k': TW / src.width}

def do_room(info):
    im = Image.open(os.path.join(RAW, 'side', 'waiting_room.jpg')).convert('RGB')
    # 원본에서 문(틀 위~바닥) 약 462줄 → 어른 키×1.5 = 54칸
    k = 54 / 462; TW, TH = round(im.width * k), round(im.height * k)
    out = to_target(im.convert('RGBA'), TW, TH); out.save(os.path.join(OUT, 'v2_room.png'))
    info['room_v2'] = {'w': TW, 'h': TH, 'k': k, 'floorY': round(700 * k)}

if __name__ == '__main__' and not set(sys.argv[1:]) & {'v4', 'props'}:
    jp = os.path.join(OUT, 'side_info.json'); info = json.load(open(jp)) if os.path.exists(jp) else {}
    rep = {}; do_people(rep); do_handcar(info); do_bridge(info); do_room(info)
    info['people_v2'] = rep; info['HA'] = HA; info['KID'] = KID; info['OLD'] = OLD
    json.dump(info, open(jp, 'w'), indent=1)
    bad = 0
    for k_, v_ in rep.items():
        print('%-9s 목표 %d 실제 %d 너비 %d 눈 %d %s' % (k_, v_['target'], v_['h'], v_['w'], v_['eyes'], 'OK' if v_['ok'] else 'FAIL')); bad += not v_['ok']
    hc = info['handcar_v2']; print('광차 %dx%d 기관사 키 %d(목표 %d) 눈 %d' % (hc['w'], hc['h'], hc['driverH'], KID, hc['eyes']))
    print('육교', info['bridge_v2'], '대합실', info['room_v2']); print('실패', bad)

# ───── v4 배경·육교·대합실(Fable 1.4 프롬프트로 다시 그린 그림) ─────
def do_v4(info):
    V4 = os.path.join(RAW, 'v4')
    if not os.path.isdir(V4): return
    for nm, key in [('v4_sky', False), ('v4_hills', True), ('v4_meadow', True)]:
        p = os.path.join(V4, nm + '.jpg')
        if not os.path.exists(p): continue
        if key:
            k = purge(Image.open(p)); bg = Image.new('RGBA', k.size, (255, 0, 255, 255)); bg.alpha_composite(k); tp = '/tmp/' + nm + '_k.png'; bg.convert('RGB').save(tp)
            u, _ = pixfix.run_unfake(tp, 32); u = purge(u.convert('RGBA'), 150)
        else:
            u, _ = pixfix.run_unfake(p, 32); u = u.convert('RGBA')
        u.save(os.path.join(OUT, nm + '.png')); a = np.array(u)[:, :, 3] > 127
        rows = np.nonzero(a.any(1))[0]; info[nm] = {'w': u.width, 'h': u.height, 'top': int(rows[0]) if len(rows) else 0}
    # 육교: 원본에서 한 번에(난간 12칸쯤 = 어른 키 36의 1/3)
    p = os.path.join(V4, 'v4_footbridge.jpg')
    if os.path.exists(p):
        src = trim(purge(Image.open(p))); TW = 228; TH = round(src.height * TW / src.width)
        out = clean_small(to_target(src, TW, TH), 6); out.save(os.path.join(OUT, 'v4_footbridge.png'))
        al = np.array(out)[:, :, 3] > 127
        # 판자 앞면 아랫끝(난간 아래 가장 넓은 가로줄들의 끝) = 사람 발 높이 근처
        wide = [y for y in range(TH) if al[y].sum() > TW * 0.55]
        info['v4_footbridge'] = {'w': TW, 'h': TH, 'deckTop': wide[0] if wide else 10, 'deckBot': wide[-1] if wide else 30}
    # 대합실: 문 높이 ≈ 어른 키 × 1.5(54칸)가 되게 한 번에
    p = os.path.join(V4, 'v4_waiting_room.jpg')
    if os.path.exists(p):
        im = Image.open(p).convert('RGBA'); k = 54 / 310; TW, TH = round(im.width * k), round(im.height * k)
        out = to_target(im, TW, TH); out.save(os.path.join(OUT, 'v4_room.png'))
        info['v4_room'] = {'w': TW, 'h': TH, 'k': k, 'floorY': round(1050 * k * 1.0), 'note': '바닥 줄 ≈ 원본 y 1050(승강장 판)'}

if __name__ == '__main__' and 'v4' in sys.argv[1:]:
    jp = os.path.join(OUT, 'side_info.json'); info = json.load(open(jp)); do_v4(info); json.dump(info, open(jp, 'w'), indent=1)
    print({k: info[k] for k in info if k.startswith('v4')})

# ───── v4 소품 시트(아래 (a)~(f) 글자 줄은 자르지 않은 칸만 씀) · 논쟁 표정 초상 ─────
PROPS = {  # 이름: (원본 칸, 목표 높이)
    'pr_halt': ((35, 60, 500, 340), 74), 'pr_wall': ((540, 225, 1335, 355), 34), 'pr_window': ((1115, 92, 1230, 222), 34),
    'pr_court': ((45, 405, 435, 698), 78), 'pr_clinic': ((475, 430, 780, 698), 72), 'pr_buffer': ((825, 590, 935, 698), 14),
    'pr_lever0': ((985, 525, 1080, 698), 28), 'pr_lever1': ((1105, 545, 1200, 698), 28), 'pr_lever2': ((1222, 560, 1340, 698), 28),
}
def do_props(info):
    p = os.path.join(RAW, 'v4', 'v4_props.jpg')
    if not os.path.exists(p): return
    sheet = purge(Image.open(p)); out = {}
    for nm, (box, th) in PROPS.items():
        src = trim(clean_small(sheet.crop(box), 40)); tw = max(4, round(src.width * th / src.height))
        im = clean_small(to_target(src, tw, th), 4); im.save(os.path.join(OUT, nm + '.png')); out[nm] = [tw, th]
    # 레버 3칸 → 한 줄(바닥·가운데 맞춤)
    ls = [Image.open(os.path.join(OUT, 'pr_lever%d.png' % i)) for i in range(3)]; w = max(l.width for l in ls); h = max(l.height for l in ls)
    strip = Image.new('RGBA', (w * 3, h))
    for i, l in enumerate(ls): strip.alpha_composite(l, (i * w + (w - l.width) // 2, h - l.height))
    strip.save(os.path.join(OUT, 'pr_lever3.png')); out['pr_lever3'] = [w, h]
    info['props_v4'] = out
def do_argue(info):
    d = os.path.join(RAW, 'argue'); od = os.path.join(IMG, 'px', 'phil_argue'); os.makedirs(od, exist_ok=True); got = []
    if not os.path.isdir(d): return
    for f in sorted(os.listdir(d)):
        if not f.endswith('.jpg'): continue
        src = trim(purge(Image.open(os.path.join(d, f)))); s0 = max(src.width, src.height)
        sq = Image.new('RGBA', (s0, s0)); sq.alpha_composite(src, ((s0 - src.width) // 2, s0 - src.height))
        im = clean_small(to_target(sq, 80, 80), 4); cv = Image.new('RGBA', (80, 90)); cv.alpha_composite(im, (0, 10))
        cv.save(os.path.join(od, f[:-4] + '.png')); got.append(f[:-4])
    info['argue'] = got

if __name__ == '__main__' and 'props' in sys.argv[1:]:
    jp = os.path.join(OUT, 'side_info.json'); info = json.load(open(jp)); do_props(info); do_argue(info); json.dump(info, open(jp, 'w'), indent=1)
    print(info.get('props_v4'), info.get('argue'))
