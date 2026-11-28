"""렌더된 WAV → MP3(브라우저 공통) → base64 → audio_data.js, listen.html.

python3 pack.py [음악kbps=56]
MP3를 고른 까닭: Ogg Opus/Vorbis는 오래된 iPad Safari의 decodeAudioData가 못 읽는 경우가 있다.
MP3 앞뒤 인코더 여백은 LAME 헤더로 브라우저가 지우고, 혹시 남아도 파일 끝에 반복 시작 0.5초를
덧붙여 두었으므로 반복점이 몇 ms 밀려도 이음매가 생기지 않는다(check.py가 디코딩해서 확인).
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REN = os.path.normpath(os.path.join(HERE, '..', '..', 'tools', 'audio_render'))
TRACKS = ['title', 'station', 'field_ch1', 'tension', 'calm']
SFX = ['lever', 'clack', 'brake', 'whoosh', 'cursor', 'confirm', 'page', 'stamp']
# 곡별 기본 음량(재생기에서 곱함). station은 대화 뒤에 깔리므로 조금 작게.
TRACK_GAIN = dict(title=1.0, station=0.8, field_ch1=0.95, tension=1.0, calm=0.9)
TRACK_STEM = dict(field_ch1='tension')
TRACK_KBPS = dict(station=48)  # 조용한 피아노 곡은 48 kbps로도 충분 → 전체 2.5MB 아래
TRACK_DUCK = dict(field_ch1=0.8)  # 긴장 층이 켜졌을 때 본곡 음량 배수 (compose.DUCK과 같게)
PATCH_N = 512  # 이음매 앞뒤로 넣는 무손실 조각 반폭(표본, 32 kHz에서 16 ms)


def seam_patch(wav_path, ls, le):
    """MP3는 반복 끝과 시작을 따로 부호화하므로 뛰는 자리에서 부호화 잡음이 어긋난다(아주 작은 '틱').
    이음매 앞뒤 PCM 원본을 조금 실어 두고, 재생기가 디코딩 뒤 그 자리에 크로스페이드로 덮어쓴다."""
    import numpy as np
    from scipy.io import wavfile
    sr, x = wavfile.read(wav_path)
    if x.ndim == 1:
        x = x[:, None]
    regs = []
    for c in (ls, le):
        a, b = max(0, c - PATCH_N), min(len(x), c + PATCH_N)
        regs.append(dict(at=int(a), n=int(b - a), d=base64.b64encode(np.ascontiguousarray(x[a:b]).astype('<i2').tobytes()).decode()))
    return dict(sr=int(sr), ch=int(x.shape[1]), fade=192, r=regs)


def enc(wav, mp3, kbps, mono=False):
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', f'{kbps}k']
    if mono:
        cmd += ['-ac', '1']
    else:
        cmd += ['-joint_stereo', '1']
    subprocess.run(cmd + [mp3], check=True)
    return open(mp3, 'rb').read()


def main(kbps=56):
    data = dict(v=1, tracks={}, sfx={})
    sizes = {}
    for t in TRACKS:
        meta = json.load(open(os.path.join(REN, t + '.json')))
        mono = (t == 'tension')
        b = enc(os.path.join(REN, t + '.wav'), os.path.join(REN, t + '.mp3'), 32 if mono else TRACK_KBPS.get(t, kbps), mono)
        sizes[t] = len(b)
        data['tracks'][t] = dict(src='data:audio/mpeg;base64,' + base64.b64encode(b).decode(),
                                 loopStart=round(meta['loopStart'], 6), loopEnd=round(meta['loopEnd'], 6),
                                 gain=TRACK_GAIN[t], bpm=meta['bpm'], stem=TRACK_STEM.get(t), duck=TRACK_DUCK.get(t),
                                 patch=seam_patch(os.path.join(REN, t + '.wav'), meta['loopStartSamp'], meta['loopEndSamp']))
    for k in SFX:
        b = enc(os.path.join(REN, f'sfx_{k}.wav'), os.path.join(REN, f'sfx_{k}.mp3'), 48, mono=True)
        sizes['sfx_' + k] = len(b)
        data['sfx'][k] = 'data:audio/mpeg;base64,' + base64.b64encode(b).decode()
    js = ('/* 마음역 광차 오디오 데이터 — src/audio/pack.py가 만듦. 손으로 고치지 말 것. */\n'
          'window.MDG_AUDIO_DATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(HERE, 'audio_data.js'), 'w').write(js)
    json.dump(sizes, open(os.path.join(REN, 'sizes.json'), 'w'), indent=1)
    raw = sum(sizes.values())
    print(f'mp3 합계 {raw/1024:.0f}KB, audio_data.js {len(js)/1024:.0f}KB')
    for k, v in sizes.items():
        print(f'  {k:14s} {v/1024:7.1f}KB')
    # 듣기 페이지
    html = open(os.path.join(HERE, 'listen_src.html'), encoding='utf8').read()
    g = lambda s: s.replace('</script', '<\\/script')
    html = html.replace('/*AUDIO_DATA*/', g(js)).replace('/*AUDIO_JS*/', g(open(os.path.join(HERE, 'audio.js')).read()))
    open(os.path.join(HERE, 'listen.html'), 'w', encoding='utf8').write(html)
    print(f'listen.html {len(html)/1024:.0f}KB')


if __name__ == '__main__':
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 56)
