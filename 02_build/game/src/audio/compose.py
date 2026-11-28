"""마음역 광차 BGM·효과음 작곡 + 오프라인 렌더.

python3 compose.py [곡이름 ...]   → tools/audio_render/<곡>.wav, <곡>.json (반복점·악보·화음)
모든 곡은 '마음역 주제'(A 8마디 + B 8마디) 하나에서 나온다.
"""
import json
import os
import sys

import numpy as np
from scipy.io import wavfile

import synth as S
from synth import SR, Song, chord, voice_near, bass_note, parse_line, midi

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'tools', 'audio_render'))
os.makedirs(OUT, exist_ok=True)

# ------------------------------------------------------------------ 마음역 주제 (F장조)
THEME_A = ("C5:1.5 A4:.5 C5 F5 | E5:1.5 D5:.5 C5:2 | D5 F5 A5 G5:.5 F5:.5 | F5:1.5 D5:.5 C5:2 | "
           "Bb4 D5 G5:1.5 F5:.5 | E5 D5 C5 Bb4 | A4:1.5 C5:.5 F5 A5 | G5:3 r:1")
THEME_B = ("F5:1.5 G5:.5 F5 D5 | E5:1.5 F5:.5 G5:2 | A5 G5 E5 C5 | D5:3 A4 | "
           "Bb4 D5 G5 F5 | E5 G5 C6:1.5 Bb5:.5 | A5:2 F5 D5 | G5:1.5 F5:.5 E5 r")
PROG_A = "F | C/E | Dm | Bb | Gm7 | C7 | F/A Dm | Gm7 C"
PROG_B = "Bb | C | Am | Dm | Gm | C7/E | F/A Bb | Gm7 C7"


def mel(line, start_beat, vel=0.8, shift=0, art=1.0, bpb=4):
    s = line.replace('|', ' ')
    ev = parse_line(s, start_beat, vel)
    tot = sum(float(t.split(':')[1].split('~')[0]) if ':' in t else 1.0 for t in s.split())
    nb = line.count('|') + 1
    assert abs(tot - nb * bpb) < 1e-6, (line[:30], tot, nb)
    return [(b, d * art if d < 2.5 else d, m + shift, v) for (b, d, m, v) in ev]


def prog(song, line, start_bar):
    """'F | C/E | F/A Dm' → song.chords에 (박, 길이, 기호) 추가, 목록 반환."""
    out = []
    for i, bar in enumerate(line.split('|')):
        syms = bar.split()
        L = song.bpb / len(syms)
        for j, s in enumerate(syms):
            out.append((song.beat(start_bar + i, j * L), L, s))
    song.chords.extend(out)
    return out


def chord_at(song, beat):
    for (b, L, s) in song.chords:
        if b <= beat + 1e-6 < b + L:
            return s
    return None


def harmony_below(song, ev, lo=3, hi=9, vel=None, min_len=0.9):
    """가락 아래 화음음(3~9반음 아래 가장 높은 것)으로 둘째 성부를 만든다."""
    out = []
    for (b, d, m, v) in ev:
        seg = [c for c in song.chords if c[0] <= b + 1e-6 < c[0] + c[1]]
        if not seg or d < min_len:
            continue
        s = seg[0][2]
        d = min(d, seg[0][0] + seg[0][1] - b)  # 화음이 바뀌면 둘째 성부도 거기서 멈춤
        _, pcs, _ = chord(s)
        cands = [m - k for k in range(lo, hi + 1) if (m - k) % 12 in pcs]
        if cands:
            out.append((b, d, cands[0], vel if vel is not None else v * 0.6))
    return out


def pad(chs, center, vel, n=None, legato=1.0):
    ev = []
    for (b, L, s) in chs:
        _, pcs, _ = chord(s)
        for m in voice_near(pcs[:n] if n else pcs, center):
            ev.append((b, L * legato, m, vel))
    return ev


def roots(chs, lo, vel, length=None):
    return [(b, length or L, bass_note(chord(s)[2], lo), vel) for (b, L, s) in chs]


def arp(chs, center, vel, step=0.5, shape=(0, 1, 2, 3, 2, 1), span=4, ring=1.0):
    """화음 하나 동안 step 박마다 화음음을 shape 순서로 퉁긴다."""
    ev = []
    for (b, L, s) in chs:
        _, pcs, bpc = chord(s)
        base = voice_near(pcs[:3], center)
        tones = base + [x + 12 for x in base]
        tones = tones[:span + 2]
        k, t = 0, 0.0
        while t < L - 1e-6:
            idx = shape[k % len(shape)]
            ev.append((b + t, step * ring, tones[idx % len(tones)], vel * (1.0 if k == 0 else 0.8)))
            k += 1
            t += step
    return ev


def bars(n_bars_line):
    return n_bars_line.count('|') + 1


# ------------------------------------------------------------------ 1. title
def song_title():
    s = Song('title', 84, 26, intro_bars=2, tail=4.0, rt60=2.3, wet=0.26)
    # 전주: 오르골 펼친화음
    ci = prog(s, "F | C7sus4 C7", 0)
    s.part('mbox', 'musicbox', 1.0, 0.15, 1.0, 'mel').extend(
        mel("F4:.5 A4:.5 C5:.5 F5:.5 A5:.5 C6:.5 A5:.5 F5:.5 | G4:.5 C5:.5 F5:.5 G5:.5 E5:.5 G5:.5 Bb5:.5 C6:.5", 0, 0.55))
    s.part('pad', 'strings', 1.0, -0.2, 1.0).extend(pad(ci[1:], 62, 0.12))
    # A1 (마디 2~9): 오르골이 주제, 하프·첼로가 받침
    a1 = prog(s, PROG_A, 2)
    s.parts['mbox']['ev'].extend(mel(THEME_A, s.beat(2), 0.78))
    s.part('harp', 'harp', 1.0, -0.35, 1.0).extend(arp(a1, 55, 0.42, step=0.5, shape=(0, 1, 2, 3, 2, 1, 2, 1)))
    s.part('cello', 'cello', 1.0, 0.1, 0.8).extend(roots(a1, midi('F2'), 0.42))
    s.parts['pad']['ev'].extend(pad(a1, 62, 0.13))
    # A2 (마디 10~17): 현이 주제를 받는다(바이올린 + 아래 성부), 피아노 펼친화음, 첼레스타 반짝임
    a2 = prog(s, PROG_A, 10)
    va = mel(THEME_A, s.beat(10), 0.72)
    s.part('violin', 'violin', 1.0, 0.1, 1.0, 'mel').extend(va)
    s.part('viola', 'strings', 1.0, -0.15, 1.0).extend(harmony_below(s, va, vel=0.42))
    s.part('piano', 'piano', 1.0, -0.25, 0.9).extend(arp(a2, 57, 0.38, step=1.0, shape=(0, 1, 2, 1)))
    s.parts['cello']['ev'].extend(roots(a2, midi('F2'), 0.5))
    s.parts['pad']['ev'].extend(pad(a2, 64, 0.12))
    s.part('cel', 'celesta', 1.0, 0.4, 1.0).extend(
        [(s.beat(10 + 2 * i), 1, voice_near(chord(chord_at(s, s.beat(10 + 2 * i)))[1][:1], 86)[0], 0.35)
         for i in range(4)])
    # B (마디 18~25): 플루트가 B를 노래, 바이올린이 한 옥타브 아래로 겹침, 하프 펼친화음
    b1 = prog(s, PROG_B, 18)
    fb = mel(THEME_B, s.beat(18), 0.78)
    s.part('flute', 'flute', 1.0, 0.25, 1.0, 'mel').extend(fb)
    s.parts['violin']['ev'].extend([(b, d, m - 12, v * 0.55) for (b, d, m, v) in fb])
    s.parts['viola']['ev'].extend(harmony_below(s, fb, vel=0.36))
    s.parts['harp']['ev'].extend(arp(b1, 55, 0.4, step=0.5, shape=(0, 1, 2, 3, 4, 3, 2, 1)))
    s.parts['cello']['ev'].extend(roots(b1, midi('F2'), 0.5))
    s.parts['pad']['ev'].extend(pad(b1, 64, 0.14))
    # 마지막 두 박: 하프 글리산도(C7 화음음 위로) → 오르골 주제로 돌아감
    g = [midi(x) for x in "C4 E4 G4 Bb4 C5 E5 G5 Bb5 C6".split()]
    s.parts['harp']['ev'].extend([(s.beat(25, 2 + i * 0.22), 0.5, m, 0.32 + 0.03 * i) for i, m in enumerate(g)])
    return s, dict(mel_over=4.0)


# ------------------------------------------------------------------ 2. station
def song_station():
    s = Song('station', 64, 16, tail=4.0, rt60=2.4, wet=0.24)
    pa = prog(s, PROG_A, 0)
    pb = prog(s, PROG_B, 8)
    m_ev = mel(THEME_A, 0, 0.5, shift=-12) + mel(THEME_B, s.beat(8), 0.5, shift=-12)
    # 피아노 오른손: 긴 음은 조금 세게, 짧은 경과음은 여리게
    m_ev = [(b, d, m, 0.42 + 0.06 * min(d, 2)) for (b, d, m, v) in m_ev]
    s.part('pf_mel', 'piano', 1.0, 0.05, 1.0, 'mel').extend(m_ev)
    allc = pa + pb
    s.part('pf_lh', 'piano', 1.0, -0.15, 1.0).extend(
        roots(allc, midi('F2'), 0.3) + [(b + L / 2, L / 2, m, 0.22) for (b, L, sy) in allc if L >= 2
                                        for m in voice_near(chord(sy)[1][:3], 53)])
    s.part('harp', 'harp', 1.0, 0.35, 1.0).extend(arp(allc, 60, 0.26, step=1.0, shape=(0, 1, 2, 3)))
    s.part('pad', 'strings', 1.0, -0.3, 1.0).extend(pad(allc, 60, 0.09))
    return s, dict(mel_over=3.0)


# ------------------------------------------------------------------ 3. field_ch1 (+ tension)
FIELD_C = ("D5 F5 D5 Bb4 | C5 E5 G5:2 | A5 G5:.5 E5:.5 C5:2 | D5 F5 A5:2 | "
           "F5 D5 Bb4 D5 | E5 G5 C6:2 | A5:1.5 G5:.5 F5 C5 | D5:2 F5:2")
FIELD_END = "D5:.5 F5:.5 Bb5 F5 D5 | C5:2 E5 G5"


def field_chords(s):
    c = prog(s, "F | F", 0)
    c += prog(s, PROG_A, 2)
    c += prog(s, "Bb | C | Am | Dm | Bb | C | F/A | Dm", 10)
    c += prog(s, "Bb | C7sus4 C7", 18)
    return c


def song_field():
    s = Song('field_ch1', 100, 20, tail=3.0, rt60=1.6, wet=0.17)
    allc = field_chords(s)
    # 가락: 칩 펄스(주제 A, 통통 끊어서) + 플루트(옥타브 아래로 겹침) → C 부분은 플루트+첼레스타
    ca = mel(THEME_A, s.beat(2), 0.72, art=0.72)
    s.part('chip', 'chip', 1.0, 0.1, 0.7, 'mel').extend(ca)
    s.part('flute', 'flute', 1.0, -0.15, 1.0, 'mel').extend([(b, d, m - 12, 0.32) for (b, d, m, v) in ca])
    fc = mel(FIELD_C, s.beat(10), 0.76)
    s.parts['flute']['ev'].extend(fc)
    s.part('cel', 'celesta', 1.0, 0.3, 1.0, 'mel').extend([(b, d, m, 0.3) for (b, d, m, v) in fc])
    s.parts['chip']['ev'].extend([(b, d * 0.9, m, 0.28) for (b, d, m, v) in harmony_below(s, fc)])
    fe = mel(FIELD_END, s.beat(18), 0.7, art=0.8)
    s.parts['chip']['ev'].extend(fe)
    # 베이스: 1·3박 근음, 2·4박 5도 (기차 걸음)
    bev = []
    for (b, L, sy) in allc:
        r, pcs, bp = chord(sy)
        for k in range(int(L)):
            pc = bp if k % 2 == 0 else (r + 7) % 12
            if k % 2 == 0 and k > 0:
                pc = r
            bev.append((b + k, 0.75, bass_note(pc, midi('E2')), 0.62 if k % 2 == 0 else 0.48))
    s.part('bass', 'bass', 1.0, 0.0, 0.25).extend(bev)
    # 피아노 뒷박(2·4박) 화음
    s.part('pf', 'piano', 1.0, -0.3, 0.8).extend(
        [(b + k, 0.45, m, 0.3) for (b, L, sy) in allc for k in range(int(L)) if (b + k) % 2 == 1
         for m in voice_near(chord(sy)[1][:3], 62)])
    s.part('pad', 'strings', 1.0, 0.3, 1.0).extend(pad(allc, 60, 0.1))
    # 기차 리듬: 셰이커 16분 '칙-카-칙-카', 1·3박 쿵, 2·4박 브러시, 두 마디마다 덜컹-덜컹
    sh, br, th, cl = [], [], [], []
    for bar in range(s.bars):
        for k in range(16):
            sh.append((s.beat(bar, k * 0.25), 0.25, 0, (1.0, 0.42, 0.68, 0.42)[k % 4] * 0.6))
        th += [(s.beat(bar, 0), 1, 0, 0.5), (s.beat(bar, 2), 1, 0, 0.38)]
        br += [(s.beat(bar, 1), 1, 0, 0.6), (s.beat(bar, 3), 1, 0, 0.55)]
        if bar % 2 == 1:
            cl += [(s.beat(bar, 3.5), 0.25, 0, 0.42), (s.beat(bar, 3.75), 0.25, 0, 0.32)]
    s.part('shaker', 'shaker', 1.0, 0.25, 0.3).extend(sh)
    s.part('thump', 'thump', 1.0, 0.0, 0.1).extend(th)
    s.part('brush', 'brush', 1.0, -0.2, 0.4).extend(br)
    s.part('clack', 'clack', 1.0, 0.1, 0.4).extend(cl)
    return s, dict(mel_over=2.5)


def song_tension():
    """field_ch1과 같은 박·같은 길이. 같은 시각에 시작해 음량만 올렸다 내린다."""
    s = Song('tension', 100, 20, tail=3.0, rt60=1.6, wet=0.2)
    allc = field_chords(s)
    # 낮은 현 트레몰로: 화음 베이스음 + 5도
    tr = []
    for (b, L, sy) in allc:
        r, pcs, bp = chord(sy)
        lo = bass_note(bp, midi('E2'))
        tr += [(b, L, lo, 0.55), (b, L, bass_note((r + 7) % 12, lo + 1), 0.4)]
    s.part('trem', 'trem', 1.0, -0.2, 0.8).extend(tr)
    # 시계 똑딱(4분음표)
    tk = []
    for bar in range(s.bars):
        for k in range(4):
            tk.append((s.beat(bar, k), 0.5, 0, 0.5 if k % 2 == 0 else 0.42))
    s.part('tick', 'tick', 1.0, 0.35, 0.3).extend([e for e in tk if (e[0] % 2) == 0])
    s.part('tock', 'tock', 1.0, 0.35, 0.3).extend([e for e in tk if (e[0] % 2) == 1])
    # 높은 현 '한숨': 두 마디마다 화음 5도의 반음 위에서 2박 기대었다가 5도로 내려앉음
    sg = []
    for bar in range(0, s.bars, 2):
        sy = chord_at(s, s.beat(bar))
        r, pcs, bp = chord(sy)
        fifth = bass_note((r + 7) % 12, midi('A4'))
        sg += [(s.beat(bar), 2, fifth + 1, 0.22), (s.beat(bar, 2), 6, fifth, 0.2)]
        sg += [(s.beat(bar), 8, bass_note(r, midi('C5')), 0.14)]
    s.part('high', 'strings', 1.0, 0.25, 1.0, 'rub').extend(sg)
    return s, dict(mel_over=None)


# ------------------------------------------------------------------ 4. calm (Bb장조)
CALM_MEL = ("F5:1.5 D5:.5 F5 Bb5 | A5:1.5 G5:.5 F5:2 | G5 Bb5 D6 C6:.5 Bb5:.5 | Bb5:2 G5:2 | "
            "F5:2 D5 F5 | G5:1.5 F5:.5 Eb5:2 | Eb5:1.5 D5:.5 C5:2 | D5:3 r")
CALM_PROG = "Bb | F/A | Gm | Eb | Bb/D | Eb | Cm7 F | Gm F"


def song_calm():
    s = Song('calm', 60, 8, tail=4.5, rt60=2.6, wet=0.3)
    c = prog(s, CALM_PROG, 0)
    me = mel(CALM_MEL, 0, 0.7)
    s.part('cel', 'celesta', 1.0, 0.15, 1.0, 'mel').extend(me)
    s.part('vln', 'strings', 1.0, -0.1, 1.0).extend(harmony_below(s, me, vel=0.22, min_len=1.4))
    s.part('pad', 'strings', 1.0, -0.25, 1.0).extend(pad(c, 62, 0.13))
    s.part('harp', 'harp', 1.0, 0.35, 1.0).extend(arp(c, 50, 0.3, step=1.0, shape=(0, 1, 2, 3)))
    s.part('cello', 'cello', 1.0, 0.0, 0.8).extend(roots(c, midi('Bb1'), 0.42))
    return s, dict(mel_over=4.0)


SONGS = {'title': song_title, 'station': song_station, 'field_ch1': song_field, 'tension': song_tension,
         'calm': song_calm}
TARGET_LUFS = -15.0
DUCK = 0.8  # 긴장 층이 켜졌을 때 필드 음량 배수(pack.py·audio.js와 같게)


def balance(s, pa, over):
    """가락 성부가 반주보다 over LU 크게 오도록 가락 쪽만 키우거나 줄인다. part별 배수를 돌려준다."""
    melk = [k for k in pa if s.parts[k]['role'] == 'mel']
    acck = [k for k in pa if s.parts[k]['role'] != 'mel']
    if over is None or not melk or not acck:
        return {}, None
    lm = S.lufs(sum(pa[k] for k in melk))
    la = S.lufs(sum(pa[k] for k in acck))
    g = 10 ** ((la + over - lm) / 20)
    return {k: g for k in melk}, dict(mel_lufs_before=round(float(lm), 2), acc_lufs=round(float(la), 2),
                                      mel_gain_db=round(float(20 * np.log10(g)), 2))


EXT = 0.3  # 반복 끝 뒤에 덧붙이는 길이(초)


def render(name):
    """파일 = [처음 재생: 전주+본문, 앞 꼬리 없음] + [반복용 이어짐: 본문 첫 T초를 접은 것 + EXT].
    반복 구간 = [전주+T, 전주+본문+T). 처음 재생 때는 '앞 판의 잔향'이 없는 깨끗한 시작이고,
    반복 때는 끝의 잔향이 시작 위에 겹친다. T(=잔향 꼬리 길이) 뒤에는 두 경우가 표본까지 같으므로 그 자리를 반복점으로 쓴다."""
    s, opt = SONGS[name]()
    intro, body = s.loop_samples()
    T = int(s.tail * SR)
    pa = s.render_parts()
    gains, bal = balance(s, pa, opt['mel_over'])
    for k, g in gains.items():
        pa[k] = pa[k] * g
    x_full = s.mix(pa)
    if intro > 0:
        pb = s.render_parts(min_beat=s.intro_bars * s.bpb)
        for k, g in gains.items():
            pb[k] = pb[k] * g
        x_body = s.mix(pb)[:, intro:]
    else:
        x_body = x_full
    folded = x_body[:, :body].copy()
    tl = min(x_body.shape[1] - body, body)
    folded[:, :tl] += x_body[:, body:body + tl]
    buf = np.concatenate([x_full[:, :intro + body], folded[:, :T + int(EXT * SR)]], axis=1)
    return s, buf, folded, bal, (intro + T, intro + body + T)


def save(name, s, y, bal, loop, gain_db, note=None):
    ls, le = loop
    wavfile.write(os.path.join(OUT, name + '.wav'), SR, (np.clip(y, -1, 1).T * 32767).astype(np.int16))
    meta = dict(name=name, sr=SR, bpm=s.bpm, bpb=s.bpb, bars=s.bars, intro_bars=s.intro_bars,
                loopStart=ls / SR, loopEnd=le / SR, loopStartSamp=ls, loopEndSamp=le,
                length=y.shape[1] / SR, gain_db=round(float(gain_db), 2), balance=bal, note=note,
                chords=s.chords,
                parts={k: dict(instr=p['instr'], role=p['role'], ev=p['ev']) for k, p in s.parts.items()})
    with open(os.path.join(OUT, name + '.json'), 'w') as f:
        json.dump(meta, f, ensure_ascii=False)
    print(f"{name}: {y.shape[1]/SR:.1f}s loop {ls/SR:.2f}-{le/SR:.2f} peak {np.abs(y).max():.3f} "
          f"LUFS(loop) {S.lufs(y[:, ls:le]):.1f} bal {bal}")


def master_gain(folded, buf, target=TARGET_LUFS, peak=0.88):
    """반복 구간 음량을 target LUFS로. 리미터는 쓰지 않는다(반복점 앞뒤 처리가 달라지지 않게) — 피크가 넘으면 대신 낮춤."""
    g = 10 ** ((target - S.lufs(folded)) / 20)
    pk = np.abs(buf).max() * g
    if pk > peak:
        g *= peak / pk
    return g


def main(names):
    if 'field_ch1' in names or 'tension' in names:
        names = [n for n in names if n not in ('field_ch1', 'tension')] + ['field_ch1+tension']
    for name in names:
        if name == 'field_ch1+tension':
            sf, bf, ff, balf, lf = render('field_ch1')
            st, bt, ft, balt, lt = render('tension')
            assert lf == lt and bf.shape == bt.shape
            bt, ft = bt.mean(axis=0, keepdims=True), ft.mean(axis=0, keepdims=True)  # 긴장 층은 모노
            gf = master_gain(ff, bf)
            bf = bf * gf
            # 긴장 층: 필드보다 5 LU 작게. 켜지면 재생기가 필드를 DUCK배로 살짝 낮춘다 → 합쳐도 피크 0.88 안
            gt = 10 ** ((TARGET_LUFS - 5.0 - S.lufs(ft)) / 20)
            while np.abs(bf * DUCK + bt * gt).max() > 0.88:
                gt *= 0.97
            bt = bt * gt
            save('field_ch1', sf, bf, balf, lf, 20 * np.log10(gf))
            save('tension', st, bt, balt, lt, 20 * np.log10(gt),
                 note=dict(duck=DUCK, sum_peak=float(np.abs(bf * DUCK + bt).max())))
        else:
            s, buf, folded, bal, loop = render(name)
            g = master_gain(folded, buf)
            save(name, s, buf * g, bal, loop, 20 * np.log10(g))


if __name__ == '__main__':
    main(sys.argv[1:] or ['title', 'station', 'field_ch1', 'calm'])
