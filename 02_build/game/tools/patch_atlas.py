#!/usr/bin/env python3
"""배경 그림만 고쳤을 때(크기가 그대로일 때) dir_atlas.png 의 제자리에 새 그림을 덮고, 두 html 안의 그림 묶음도 바꿔 끼움.
그림 묶는 도구(pixtools/sheet.py)가 없는 곳에서 build_dir.js 대신 씀. 그 뒤 node build_code.js."""
import base64, io, json, os, re
from PIL import Image
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = os.path.join(G, 'tools', 'dir_atlas')
at = Image.open(A + '.png').convert('RGBA'); J = json.load(open(A + '.json')); n = 0
for k, r in J.items():
    f = os.path.join(G, 'assets_src', 'dir', k + '.png')
    if not os.path.exists(f): continue
    im = Image.open(f).convert('RGBA'); assert im.size == (r[2], r[3]), (k, im.size, r)
    if at.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])).tobytes() != im.tobytes(): at.paste(im, (r[0], r[1])); n += 1; print('바꿈', k)
buf = io.BytesIO(); at.save(buf, 'PNG', optimize=True); open(A + '.png', 'wb').write(buf.getvalue()); b64 = base64.b64encode(buf.getvalue()).decode()
js = open(A + '.js').read(); open(A + '.js', 'w').write(re.sub(r'data:image/png;base64,[A-Za-z0-9+/=]+', lambda m: 'data:image/png;base64,' + b64, js, count=1))
for h in ('index_px.html', 'director_test.html'):
    p = os.path.join(G, h); s = open(p, encoding='utf8').read(); s, c = re.subn(r'(DIR_ASSETS = \{"img":"data:image/png;base64,)[A-Za-z0-9+/=]+', lambda m: m.group(1) + b64, s, count=1); assert c == 1, h; open(p, 'w', encoding='utf8').write(s)
print(n, '장', len(b64) // 1024, 'KB')
