#!/usr/bin/env python3
"""녹화 뒤처리: shots_dir/<tag>/f_*.png → shots_dir/<tag>.mp4(정수 배 그대로, yuv420p) + shots_dir/key_<tag>/(비트 표시마다 + 20칸 뒤 키 프레임).
python3 tools/rec_post.py <tag> [<tag> …]"""
import sys, os, json, shutil, subprocess
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SD = os.path.join(G, 'shots_dir')
for tag in sys.argv[1:]:
    src = os.path.join(SD, tag); m = json.load(open(os.path.join(src, 'marks.json')))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(m['fps']), '-i', os.path.join(src, 'f_%04d.png'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=neighbor', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '20', os.path.join(SD, tag + '.mp4')], check=True)
    kd = os.path.join(SD, 'key_' + tag); shutil.rmtree(kd, ignore_errors=True); os.makedirs(kd)
    for mk, n in sorted(m['marks'].items(), key=lambda x: x[1]):
        for k in (n + 14, n + 40):   # 검수 v3: 전환(페이드) 칸을 피해 비트가 자리 잡은 뒤를 찍음
            f = os.path.join(src, 'f_%04d.png' % min(k, m['frames'] - 1))
            if os.path.exists(f): shutil.copy(f, os.path.join(kd, '%04d_%s.png' % (k, mk.replace(':', '_').replace('/', '_'))))
    print(tag, m['frames'], 'frames →', tag + '.mp4', len(os.listdir(kd)), 'keys')
