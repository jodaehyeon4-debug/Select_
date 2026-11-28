#!/usr/bin/env python3
"""세로 조각용 필드 그림 만들기: Argon 원본(raw) → 배경 지우기 → 2배 촘촘 버전 → 필드 밀도(절반, run_block).
python3 make_art.py  (02_build/images/px/field/ 에 결과)"""
import sys, os, subprocess, json
sys.path.insert(0, '/home/claude/pixtools')
import numpy as np
from PIL import Image
import pixfix

IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'images')
RAW, PX, OUT = os.path.join(IMG, 'raw'), os.path.join(IMG, 'px'), os.path.join(IMG, 'px', 'field')
os.makedirs(OUT, exist_ok=True)

def dense(name):
    """pixfix(auto, key) → 2배 촘촘 결과의 투명 여백을 잘라 크기를 돌려준다."""
    out = os.path.join(PX, name)
    if not os.path.exists(out + '.png'):
        subprocess.run([sys.executable, '/home/claude/pixtools/pixfix.py', os.path.join(RAW, name + '.jpg'), '-o', out, '--key', 'auto', '--colors', '32', '--scale', '6'], check=True, capture_output=True)
    im = Image.open(out + '.png').convert('RGBA'); bb = im.getbbox(); im = im.crop(bb); im.save(out + '.png')
    return im.size

def half(name, factor=2, tw=None, th=None, tol=40):
    src = Image.open(os.path.join(RAW, name + '.jpg')).convert('RGBA')
    work, kc = pixfix.key_background(src, 'auto', tol)
    a = np.array(work); al = a[:, :, 3] > 127
    ys, xs = np.where(al); work = work.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    w, h = dense(name)
    tw = tw or max(1, round(w / factor)); th = th or max(1, round(h / factor))
    im = pixfix.run_block(work, tw, th)
    im = pixfix.purge_key(im, kc, tol * 1.6)
    # 자홍 잔색(채도 높은 분홍보라) 지우기
    b = np.array(im).astype(int); r, g, bl = b[:, :, 0], b[:, :, 1], b[:, :, 2]
    mag = ((r > 150) & (bl > 140) & (g < 110)) | ((r - g > 40) & (bl - g > 35))
    b[mag, 3] = 0
    im = Image.fromarray(b.astype(np.uint8), 'RGBA')
    im = pixfix.quantize(im, 24)
    im.save(os.path.join(OUT, name + '.png'))
    im.resize((tw * 8, th * 8), Image.NEAREST).save(os.path.join(OUT, name + '_x8.png'))
    print(name, (w, h), '->', (tw, th))
    return im

for n in ['tok_worker1', 'tok_worker2', 'apprentice']:
    half(n)
half('dalbi_field', factor=3.2)  # 달비 시안은 다른 인물보다 1.6배 촘촘 → 일꾼과 같은 밀도로
half('lever', factor=1.4)        # 레버는 작아서 1.4배 줄임(터치 대상은 코드에서 넓힘)
half('ttor_top_v3')

# 지평선: 원본은 띠 두 개가 위아래로 붙어 있음 → 위 띠(0~382)만, 하늘 자리 #FF00FF 지움
src = Image.open(os.path.join(RAW, 'horizon_ch1.jpg')).convert('RGBA').crop((0, 0, 1376, 382))
tmp = '/tmp/horizon_top.png'; src.save(tmp)
subprocess.run([sys.executable, '/home/claude/pixtools/pixfix.py', tmp, '-o', os.path.join(PX, 'horizon_ch1_top'), '--key', 'auto', '--method', 'ppa', '--colors', '24', '--scale', '4'], check=True, capture_output=True)
hz = Image.open(os.path.join(PX, 'horizon_ch1_top.png')).convert('RGBA')
print('horizon', hz.size)
# 필드 밀도로(2/3) 줄임
work, kc = pixfix.key_background(src, 'auto', 40)
tw = round(hz.size[0] * 2 / 3); th = round(hz.size[1] * 2 / 3)
h2 = pixfix.purge_key(pixfix.run_block(work, tw, th, line_weight=1.0), kc, 64)
h2 = pixfix.quantize(h2, 24); h2.save(os.path.join(OUT, 'horizon_ch1.png'))
h2.resize((tw * 4, th * 4), Image.NEAREST).save(os.path.join(OUT, 'horizon_ch1_x4.png'))
print('horizon field', (tw, th))

# 손질(1~2px 보정만 — 얼굴 다시 찍기 아님): 줄이며 사라진 눈 점을 되살림
def touch(name, px):
    p = os.path.join(OUT, name + '.png'); im = Image.open(p).convert('RGBA')
    for (x, y), c in px.items(): im.putpixel((x, y), c)
    im.save(p); im.resize((im.size[0] * 8, im.size[1] * 8), Image.NEAREST).save(os.path.join(OUT, name + '_x8.png'))
NAVY = (30, 37, 64, 255); CHEEK = (233, 184, 179, 255)
touch('dalbi_field', {(10, 10): NAVY, (14, 10): NAVY, (9, 12): CHEEK, (15, 12): CHEEK})
touch('tok_worker2', {(6, 9): NAVY})

# 숨쉬기 대기 프레임(sheet.py idle) — 인물마다 2프레임 사용
for n in ['tok_worker1', 'tok_worker2', 'dalbi_field', 'apprentice']:
    subprocess.run([sys.executable, '/home/claude/pixtools/sheet.py', 'idle', os.path.join(OUT, n + '.png'), os.path.join(OUT, n), '--frames', '4'], check=True, capture_output=True)

# 지평선 하늘 자리(자홍) 확실히 지우기
p = os.path.join(OUT, 'horizon_ch1.png'); b = np.array(Image.open(p).convert('RGBA')).astype(int)
m = (b[:, :, 0] > 180) & (b[:, :, 2] > 180) & (b[:, :, 1] < 100); b[m, 3] = 0
Image.fromarray(b.astype(np.uint8), 'RGBA').save(p)
print('horizon key left', int(m.sum()))
