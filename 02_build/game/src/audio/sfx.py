"""마음역 광차 효과음 8종 — 짧고 부드럽게(고어·충돌음 없음).

python3 sfx.py → tools/audio_render/sfx_<이름>.wav
"""
import os

import numpy as np
from scipy.io import wavfile

import synth as S
from synth import SR, tvec, noise, bandpass, lowpass, highpass, partial_sum

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools', 'audio_render'))

# 효과음별 목표 피크(귀 아프지 않게: 커서·끼익은 작게)
PEAK = dict(lever=0.7, clack=0.7, brake=0.42, whoosh=0.5, cursor=0.4, confirm=0.6, page=0.45, stamp=0.7)


def place(buf, y, t):
    s = int(t * SR)
    buf[s:s + len(y)] += y[:len(buf) - s]


def fade_out(y, sec=0.03):
    n = int(sec * SR)
    y[-n:] *= np.linspace(1, 0, n)
    return y


def lever():
    """쇠 레버 철컥: 걸쇠 '착' + 무거운 쇠 '컥' + 낮은 울림."""
    b = np.zeros(int(0.4 * SR))
    n = int(0.02 * SR)
    place(b, bandpass(noise(n), 2500, 7000) * np.exp(-tvec(n) / 0.004) * 0.6, 0.0)
    m = int(0.3 * SR)
    metal = partial_sum(1.0, [430, 1120, 2190, 3010], [1, 0.6, 0.35, 0.15], [0.09, 0.05, 0.03, 0.02], m)
    metal += lowpass(noise(m), 3000) * np.exp(-tvec(m) / 0.006) * 0.5
    place(b, metal * 0.8, 0.055)
    th = int(0.25 * SR)
    place(b, np.sin(2 * np.pi * 120 * tvec(th)) * np.exp(-tvec(th) / 0.05) * 0.6, 0.055)
    return fade_out(b)


def clack():
    """선로 덜컹 2회."""
    b = np.zeros(int(0.45 * SR))
    for t, v in ((0.0, 1.0), (0.15, 0.75)):
        place(b, S.rail_clack(v) * 2.2, t)
    return fade_out(b)


def brake():
    """부드러운 끼익: 높지 않은 음(약 1.1kHz)이 살짝 미끄러지며 사라짐 + 쉬익."""
    n = int(0.75 * SR)
    t = tvec(n)
    f = 1150 - 140 * (t / t[-1]) + 12 * np.sin(2 * np.pi * 7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.18 * np.sin(2 * ph)
    env = np.sin(np.pi * np.clip(t / 0.75, 0, 1)) ** 1.5
    y *= env
    hiss = bandpass(noise(n), 1500, 5000) * env * 0.25
    y = lowpass(y + hiss, 3500)
    return fade_out(y, 0.05)


def whoosh():
    """안개 휘익: 잡음 대역이 올라갔다 내려옴."""
    n = int(0.9 * SR)
    t = tvec(n)
    x = noise(n)
    u = t / t[-1]
    lo, mid, hi = bandpass(x, 250, 700), bandpass(x, 600, 1400), bandpass(x, 1200, 2600)
    w = np.sin(np.pi * u) ** 2  # 가운데에서 가장 높게
    out = lo * (1 - w) + mid * np.sin(np.pi * u) * 0.8 + hi * w * 0.6
    env = np.sin(np.pi * t / t[-1]) ** 2
    return fade_out(lowpass(out * env, 4000), 0.05)


def cursor():
    """커서 똑: 짧은 나무 똑(칩 느낌)."""
    n = int(0.07 * SR)
    t = tvec(n)
    y = np.sin(2 * np.pi * 1320 * t) * np.exp(-t / 0.012) + 0.3 * np.sin(2 * np.pi * 2640 * t) * np.exp(-t / 0.006)
    y *= np.clip(t / 0.0015, 0, 1)
    return fade_out(y, 0.01)


def confirm():
    """확정 딩: 오르골 두 음(C6→F6, 주제의 마지막 4도)."""
    b = np.zeros(int(0.9 * SR))
    place(b, S.music_box(S.hz(84), 0.2, 0.8), 0.0)
    place(b, S.music_box(S.hz(89), 0.4, 0.9), 0.08)
    return fade_out(b, 0.08)


def page():
    """종이 넘김: 높게 쓸리는 소리 두 번."""
    n = int(0.3 * SR)
    t = tvec(n)
    x = bandpass(noise(n), 1800, 6500)
    env = np.exp(-((t - 0.06) / 0.035) ** 2) * 0.7 + np.exp(-((t - 0.17) / 0.05) ** 2)
    return fade_out(x * env, 0.03)


def stamp():
    """도장 쿵: 낮은 '퉁' + 고무 눌림."""
    n = int(0.32 * SR)
    t = tvec(n)
    f = 70 + 90 * np.exp(-t / 0.02)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)
    y += lowpass(noise(n), 1200) * np.exp(-t / 0.012) * 0.5
    y += np.sin(2 * np.pi * 310 * t) * np.exp(-t / 0.04) * 0.25
    y *= np.clip(t / 0.002, 0, 1)
    return fade_out(y, 0.03)


SFX = dict(lever=lever, clack=clack, brake=brake, whoosh=whoosh, cursor=cursor, confirm=confirm, page=page, stamp=stamp)


def main():
    os.makedirs(OUT, exist_ok=True)
    for k, fn in SFX.items():
        y = fn()
        y = y / np.abs(y).max() * PEAK[k]
        y = np.concatenate([np.zeros(int(0.002 * SR)), y])
        wavfile.write(os.path.join(OUT, f'sfx_{k}.wav'), SR, (y * 32767).astype(np.int16))
        print(k, f'{len(y)/SR:.2f}s peak {np.abs(y).max():.2f}')


if __name__ == '__main__':
    main()
