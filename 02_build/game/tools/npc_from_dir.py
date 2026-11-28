"""필드(광차 선로·역) 인물 그림을 컷신 인물 시트에서 그대로 옮겨 온다 (2026-11-28 제작자 지적: '얘 생긴 게 제일 문제').
옛 npc_assets.py 손 그림(얼굴이 하얗게 뭉개진 노진수 등)은 컷신 그림체와 맞지 않음 → 같은 키(어른 36·할머니 34·아이 29·시우 26)의
컷신 시트 idle 1·3번째 칸을 잘라 npc_*_idle2.png(숨쉬기 2칸)·npc_*.png(1칸)를 다시 만든다. 옛 그림은 side/_old_npc/ 에 보관."""
import json, os, shutil
from PIL import Image
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(G, 'assets_src', 'dir'); SIDE = os.path.join(G, '..', 'images', 'px', 'side')
MAP = [('no', 'no'), ('granny', 'ocj'), ('seoyun', 'seoyun'), ('siwoo', 'siwoo'), ('soeun', 'soeun')]
os.makedirs(os.path.join(SIDE, '_old_npc'), exist_ok=True)
for npc, src in MAP:
    old = Image.open(os.path.join(SIDE, f'npc_{npc}_idle2.png')).convert('RGBA'); W, H = old.size[0] // 2, old.size[1]
    for f in (f'npc_{npc}_idle2.png', f'npc_{npc}.png'):
        b = os.path.join(SIDE, '_old_npc', f)
        if not os.path.exists(b): shutil.copyfile(os.path.join(SIDE, f), b)
    d = json.load(open(os.path.join(DIR, src + '.json'))); sh = Image.open(os.path.join(DIR, src + '.png')).convert('RGBA')
    fw, fh, i0 = d['fw'], d['fh'], d['anims']['idle']['from']
    frames = []
    for k in (0, 2):
        fr = sh.crop(((i0 + k) * fw, 0, (i0 + k + 1) * fw, fh)); bb = sh.crop(((i0) * fw, 0, (i0 + 1) * fw, fh)).getbbox()
        cx = (bb[0] + bb[2]) // 2; x0 = cx - W // 2
        frames.append(fr.crop((x0, fh - H, x0 + W, fh)).transpose(Image.FLIP_LEFT_RIGHT))   # 필드 인물은 왼쪽(광차가 오는 쪽)을 봄
    strip = Image.new('RGBA', (W * 2, H)); strip.paste(frames[0], (0, 0)); strip.paste(frames[1], (W, 0))
    strip.save(os.path.join(SIDE, f'npc_{npc}_idle2.png')); frames[0].save(os.path.join(SIDE, f'npc_{npc}.png'))
    print(npc, '←', src, (W, H))
