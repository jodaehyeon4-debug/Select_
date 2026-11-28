#!/usr/bin/env python3
"""옆모습 에셋 변환: images/raw/side/*.jpg → images/px/side/*.png
- 배경(bg_side_ch1): pixfix unfake(--no-clean 상당) → 하늘·먼 언덕·가까운 들판 3겹으로 자름
- 스프라이트(손수레·사람·육교): 단색(자홍) 배경 지우기 → run_block으로 목표 크기(필드 밀도) → 프레임 정렬
- 대합실: unfake
없는 원본은 건너뜀(코드 임시물로 대신)."""
import os, sys, json
import numpy as np
from PIL import Image
sys.path.insert(0, '/home/claude/pixtools')
import pixfix

B = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.normpath(os.path.join(B, '..', '..', 'images', 'raw', 'side'))
OUT = os.path.normpath(os.path.join(B, '..', '..', 'images', 'px', 'side'))
os.makedirs(OUT, exist_ok=True)
TMP = '/tmp/side_assets'; os.makedirs(TMP, exist_ok=True)
info = {}

def purge(im, tol=120):
    """자홍 배경 전부(안쪽에 갇힌 칸 포함)와 분홍 번짐을 투명하게"""
    a = np.array(im.convert('RGBA')).astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((r - 255) ** 2 + g ** 2 + (b - 255) ** 2)
    mag = (d < tol) | ((r - g > 110) & (b - g > 110))
    a[mag, 3] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def block(im, tw, th):
    out = pixfix.run_block(im, tw, th)
    # 남은 분홍 칸 제거(경계 섞임)
    a = np.array(out).astype(np.int32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bad = (r - g > 90) & (b - g > 60) & (r > 150)
    a[bad, 3] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def unf(crop, tag, colors=32):
    """자홍 지우기 → unfake(원래 격자) → 남은 자홍 지우기"""
    k = purge(crop); bg = Image.new('RGBA', k.size, (255, 0, 255, 255)); bg.alpha_composite(k)
    p = os.path.join(TMP, tag + '.png'); bg.convert('RGB').save(p)
    u, _ = pixfix.run_unfake(p, colors)
    return purge(u.convert('RGBA'), 150)

def bbox(im):
    al = np.array(im)[:, :, 3]; ys, xs = np.nonzero(al > 127)
    return xs.min(), ys.min(), xs.max(), ys.max()

def trim(im):
    x0, y0, x1, y1 = bbox(im); return im.crop((x0, y0, x1 + 1, y1 + 1))

def raw(name):
    p = os.path.join(RAW, name)
    return Image.open(p).convert('RGB') if os.path.exists(p) else None

# ───── 배경 ─────
def do_bg():
    p = os.path.join(RAW, 'bg_side_ch1.jpg')
    if not os.path.exists(p): return
    im, _ = pixfix.run_unfake(p, 32)
    im = im.convert('RGBA'); a = np.array(im)
    H, W = a.shape[:2]
    # 하늘: 맨 위~128줄(불투명)
    sky = im.crop((0, 0, W, 130)); sky.save(os.path.join(OUT, 'bg_sky.png'))
    # 하늘 색 모음(열마다 공통인 색) → 언덕·들판 층에서 투명
    skycols = set(map(tuple, a[0:128, :, :3].reshape(-1, 3)))
    def layer(y0, y1, keep):
        L = a[y0:y1].copy()
        for y in range(L.shape[0]):
            for x in range(W):
                c = tuple(L[y, x, :3])
                if not keep(c, y + y0, x): L[y, x, 3] = 0
        return Image.fromarray(L, 'RGBA')
    hills = layer(118, 175, lambda c, y, x: c not in skycols or y >= 150)
    hills.save(os.path.join(OUT, 'bg_hills.png'))
    # 들판: 나무·먼 풀밭(언덕 색 제외). 위쪽은 언덕 줄이 끝나는 곳부터
    hillcols = set(map(tuple, np.array(hills)[:30][np.array(hills)[:30, :, 3] > 0][:, :3].reshape(-1, 3)))
    green = lambda c: c[1] > c[0] and c[1] > c[2] - 10
    def fieldkeep(c, y, x):
        if c in skycols: return False
        if green(c): return True
        if sum(c) / 3 > 100: return False  # 주황·분홍 하늘 조각
        # 나무 줄기·어두운 나무(자두·남색)는 둘레가 초록일 때만
        return y >= 140
    field = layer(140, 215, fieldkeep)
    field.save(os.path.join(OUT, 'bg_field.png'))
    info['bg'] = {'size': [W, H]}

# ───── 손수레(위 두 칸만 같은 차체) ─────
def do_handcar():
    im = raw('side_handcar.jpg')
    if im is None: return
    frs = []
    for i, box in enumerate([(30, 15, 670, 385), (715, 15, 1355, 385)]):
        frs.append(unf(im.crop(box), 'hc%d' % i))
    TW, TH = frs[0].size
    # 바닥선(바퀴 아래)·차체 x 맞춤: 갑판 줄(가장 넓은 불투명 줄) 기준
    def deck(f):
        al = np.array(f)[:, :, 3] > 127; w = al.sum(1); y = int(np.argmax(w)); xs = np.nonzero(al[y])[0]; return xs.min(), y, int(np.nonzero(al.any(1))[0].max())
    d0, d1 = deck(frs[0]), deck(frs[1])
    dx, dy = d0[0] - d1[0], d0[1] - d1[1]
    f1 = Image.new('RGBA', (TW, TH)); f1.alpha_composite(frs[1], (dx, dy)); frs[1] = f1
    base = frs[0]
    # 4번째 칸: 손잡이를 반대쪽으로(받침점 오른쪽은 아래로, 왼쪽은 위로) + 기관사 상체 1px 숙임
    a = np.array(base); out = np.zeros_like(a)
    deckY = d0[1]
    # 받침점: 갑판 위, 가운데 근처의 A자 꼭대기 = 손잡이 줄과 A자 만나는 점(가로 가운데 55%)
    px_ = int(TW * 0.55)
    col = a[:deckY, px_, 3] > 127; py_ = int(np.nonzero(col)[0].min()) if col.any() else deckY - 14
    drvR = int(TW * 0.36)  # 기관사 오른쪽 끝(대략)
    for y in range(TH):
        for x in range(TW):
            if a[y, x, 3] < 128: continue
            ny = y
            if y < deckY - 1 and x > drvR and y <= py_ + 3 and abs(x - px_) > 2:
                ny = y + int(round((x - px_) / 9.0)) if x > px_ else y - int(round((px_ - x) / 9.0))
            elif y < deckY - 6 and x <= drvR and y < deckY - 14:
                ny = y + 1
            if 0 <= ny < TH and out[ny, x, 3] < 128: out[ny, x] = a[y, x]
            elif out[y, x, 3] < 128 and ny != y: pass
    # 상체가 내려가 생긴 구멍 메우기(원래 칸 유지)
    for y in range(TH):
        for x in range(TW):
            if out[y, x, 3] < 128 and a[y, x, 3] > 127 and not (y < deckY - 1 and x > drvR and y <= py_ + 3):
                out[y, x] = a[y, x]
    f3 = Image.fromarray(out, 'RGBA')
    # 차체 아래(갑판부터)는 모든 칸에 기준 칸을 그대로 → 차체가 흔들리지 않음. 바퀴 자리는 비워 둠(코드가 회전하는 바퀴를 그림)
    W0, W1, WR = (32, 50), (75, 50), 9
    def fix(f):
        a = np.array(f).copy(); b = np.array(base)
        a[deckY - 1:] = b[deckY - 1:]
        for (cx, cy) in (W0, W1):
            for y in range(TH):
                for x in range(TW):
                    if (x - cx) ** 2 + (y - cy) ** 2 <= (WR + 0.5) ** 2 and y > deckY + 1: a[y, x, 3] = 0
        return Image.fromarray(a, 'RGBA')
    strip = Image.new('RGBA', (TW * 4, TH))
    for i, f in enumerate([base, frs[1], base, f3]): strip.alpha_composite(fix(f), (i * TW, 0))
    info['wheels'] = {'c': [list(W0), list(W1)], 'r': WR}
    strip.save(os.path.join(OUT, 'handcar4.png'))
    # 빈 차(기관사 지움): 기관사 영역(왼쪽 36%, 갑판 위)을 지우고 손잡이는 그대로
    e = np.array(base).copy()
    for y in range(deckY - 1):
        for x in range(int(TW * 0.19), drvR + 1):
            e[y, x, 3] = 0
    fix(Image.fromarray(e, 'RGBA')).save(os.path.join(OUT, 'handcar_empty.png'))
    info['handcar'] = {'w': TW, 'h': TH, 'deckY': int(deckY), 'pivot': [px_, py_], 'bottom': int(d0[2])}

# ───── 사람 ─────
def people(fname, cols, names, heights):
    im = raw(fname)
    if im is None: return
    for (x0, x1), nm, h in zip(cols, names, heights):
        c = trim(unf(im.crop((x0, 0, x1, im.height)), nm))
        w = max(8, int(round(c.width * h / c.height)))
        f = block(c, w, h)
        f.save(os.path.join(OUT, nm + '.png'))
        # 숨쉬기 4칸(머리·어깨 1px)
        os.system(f'python3 /home/claude/pixtools/sheet.py idle {os.path.join(OUT, nm + ".png")} {os.path.join(OUT, nm)} --frames 4 > /dev/null')
        info[nm] = [w, h]

def do_bridge():
    im = raw('footbridge_side_b.jpg')
    if im is None: return
    c = trim(unf(im, 'bridge'))
    TW = 176; TH = int(round(c.height * TW / c.width))
    f = block(c, TW, TH); f.save(os.path.join(OUT, 'footbridge.png'))
    # 발 디딤 줄: 원본 기준 (계단 위 난간 아래 판자 윗면) — 판자 앞면 위끝
    info['footbridge'] = {'w': TW, 'h': TH, 'scale': TW / c.width}

def do_room():
    p = os.path.join(RAW, 'waiting_room.jpg')
    if not os.path.exists(p): return
    im, _ = pixfix.run_unfake(p, 40)
    im.convert('RGBA').save(os.path.join(OUT, 'waiting_room.png')); info['waiting_room'] = list(im.size)

if __name__ == '__main__' and 'fit' not in sys.argv[1:]:
    which = sys.argv[1:] or ['bg', 'handcar', 'people', 'bridge', 'room']
    if 'bg' in which: do_bg()
    if 'handcar' in which: do_handcar()
    if 'people' in which:
        people('villagers.jpg', [(30, 300), (295, 570), (570, 840), (835, 1090), (1090, 1370)], ['v_basket', 'v_cane', 'v_ball', 'v_apron', 'v_pack'], [38, 38, 34, 38, 35])
        people('professionals.jpg', [(10, 350), (360, 690), (700, 1020), (1030, 1365)], ['p_doctor', 'p_judge', 'p_nurse', 'p_master'], [38, 38, 37, 38])
    if 'bridge' in which: do_bridge()
    if 'room' in which: do_room()
    old = {}
    jp = os.path.join(OUT, 'side_info.json')
    if os.path.exists(jp): old = json.load(open(jp))
    old.update(info); json.dump(old, open(jp, 'w'), indent=1)
    print(json.dumps(info))

# ───── v3.1 축척 통일: 모든 인물을 '실제 불투명 높이' 기준 한 가지 키로 ─────
HA = 36                     # 어른 키(머리 꼭대기~발바닥, 칸)
SCALE = {'adult': HA, 'kid': round(HA * 0.8), 'elder': round(HA * 0.95)}
PEOPLE = {  # 이름: (원본 경로, 종류)
    'w1': ('../images/px/field/tok_worker1.png', 'adult'), 'w2': ('../images/px/field/tok_worker2.png', 'adult'),
    'dalbi': ('../images/px/field/dalbi_field.png', 'adult'),
    'v_basket': ('../images/px/side/v_basket.png', 'adult'), 'v_cane': ('../images/px/side/v_cane.png', 'elder'),
    'v_ball': ('../images/px/side/v_ball.png', 'kid'), 'v_apron': ('../images/px/side/v_apron.png', 'adult'),
    'v_pack': ('../images/px/side/v_pack.png', 'kid'),
    'p_doctor': ('../images/px/side/p_doctor.png', 'adult'), 'p_judge': ('../images/px/side/p_judge.png', 'adult'),
    'p_nurse': ('../images/px/side/p_nurse.png', 'adult'), 'p_master': ('../images/px/side/p_master.png', 'adult'),
}
def fit_people():
    """원본 픽셀 그림(8배 최근접 확대) → 불투명 영역만 → 목표 키로 run_block → s_<이름>.png + 숨쉬기 4칸. 검사 표 반환"""
    rep = {}
    G = os.path.dirname(B)
    for nm, (rel, kind) in PEOPLE.items():
        src = os.path.normpath(os.path.join(G, rel.replace('../images', '../images')))
        src = os.path.normpath(os.path.join(B, '..', rel))
        im = trim(Image.open(src).convert('RGBA'))
        th = SCALE[kind]; tw = max(6, int(round(im.width * th / im.height)))
        big = im.resize((im.width * 8, im.height * 8), Image.NEAREST)
        f = trim(block(big, tw, th))
        # 바닥선 맞춤: 캔버스 높이 = 목표 키, 발이 맨 아랫줄
        cv = Image.new('RGBA', (f.width, th)); cv.alpha_composite(f, (0, th - f.height))
        p = os.path.join(OUT, 's_' + nm + '.png'); cv.save(p)
        os.system(f'python3 /home/claude/pixtools/sheet.py idle {p} {os.path.join(OUT, "s_" + nm)} --frames 4 > /dev/null')
        a = np.array(cv)[:, :, 3] > 127; ys = np.nonzero(a.any(1))[0]; h = int(ys[-1] - ys[0] + 1)
        rep[nm] = {'kind': kind, 'target': th, 'h': h, 'ok': abs(h - th) <= 1}
    return rep

def fit_handcar():
    """손수레: 위에 탄 기관사 키가 어른 키(HA)와 같아지게 4칸 모두 같은 배율로 줄임(바퀴 자리·갑판 줄도 같이)"""
    strip = Image.open(os.path.join(OUT, 'handcar4.png')).convert('RGBA'); fw = strip.width // 4; fh = strip.height
    f0 = np.array(strip.crop((0, 0, fw, fh)))[:, :, 3] > 127
    # 기관사 키: 갑판(가장 넓은 줄) 위, 왼쪽 45% 영역의 불투명 높이 + 갑판 아래로 보이는 다리 없음 → 갑판 줄까지
    deck = int(np.argmax(f0.sum(1)))
    drv = f0[:deck, int(fw * 0.12):int(fw * 0.45)]; top = int(np.nonzero(drv.any(1))[0][0]); dh = deck - top
    k = HA / dh
    tw, th = int(round(fw * k)), int(round(fh * k))
    out = Image.new('RGBA', (tw * 4, th))
    for i in range(4):
        fr = strip.crop((i * fw, 0, (i + 1) * fw, fh)).resize((fw * 8, fh * 8), Image.NEAREST)
        out.alpha_composite(block(fr, tw, th), (i * tw, 0))
    # 차체 아래(갑판부터)는 모든 칸 같은 판 → 흔들림 없음
    a = np.array(out); d2 = int(round(deck * k)) - 1
    for i in range(1, 4): a[d2:, i * tw:(i + 1) * tw] = a[d2:, 0:tw]
    Image.fromarray(a, 'RGBA').save(os.path.join(OUT, 'handcar4_s.png'))
    e = Image.open(os.path.join(OUT, 'handcar_empty.png')).convert('RGBA')
    block(e.resize((e.width * 8, e.height * 8), Image.NEAREST), tw, th).save(os.path.join(OUT, 'handcar_empty_s.png'))
    wc = [[round(x * k), round(y * k)] for x, y in INFO_OLD['wheels']['c']]; wr = max(5, round(INFO_OLD['wheels']['r'] * k))
    # 줄인 칸의 바퀴 자리(원래 비워 둔 곳) 다시 비우기
    for p_ in ['handcar4_s.png', 'handcar_empty_s.png']:
        im = np.array(Image.open(os.path.join(OUT, p_)))
        n = im.shape[1] // tw
        for i in range(n):
            for (cx, cy) in wc:
                for y in range(im.shape[0]):
                    for x in range(tw):
                        if (x - cx) ** 2 + (y - cy) ** 2 <= (wr + 0.5) ** 2 and y > d2 + 1: im[y, i * tw + x, 3] = 0
        Image.fromarray(im, 'RGBA').save(os.path.join(OUT, p_))
    drvH = round(dh * k)
    return {'handcar_s': {'w': tw, 'h': th, 'deckY': d2 + 1, 'k': k}, 'wheels_s': {'c': wc, 'r': wr}, 'driverH': drvH, 'driverOk': abs(drvH - HA) <= 1}

if __name__ == '__main__' and 'fit' in sys.argv[1:]:
    INFO_OLD = json.load(open(os.path.join(OUT, 'side_info.json')))
    rep = fit_people(); hc = fit_handcar()
    INFO_OLD.update(hc); INFO_OLD['scale'] = {'HA': HA, 'people': rep}
    json.dump(INFO_OLD, open(os.path.join(OUT, 'side_info.json'), 'w'), indent=1)
    for k_, v_ in rep.items(): print('%-9s %-5s 목표 %d  실제 %d  %s' % (k_, v_['kind'], v_['target'], v_['h'], 'OK' if v_['ok'] else 'FAIL'))
    print('기관사(또르 위) 목표 %d 실제 %d %s, 또르 %dx%d' % (HA, hc['driverH'], 'OK' if hc['driverOk'] else 'FAIL', hc['handcar_s']['w'], hc['handcar_s']['h']))
