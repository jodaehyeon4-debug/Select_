"""마음역 광차 — 수식 합성 악기·잔향·믹스 도구 (샘플 없음).

모든 악기는 numpy 덧셈 합성/잡음 필터로 만든다. 곡 스크립트(compose.py)가 이 파일을 쓴다.
"""
import numpy as np
from scipy import signal

SR = 32000
RNG = np.random.default_rng(20261119)


def reseed(key):
    """음 하나마다 같은 난수(위상·잡음)를 쓰게 한다 → 같은 음은 몇 번을 렌더해도 표본까지 같다."""
    global RNG
    import zlib
    RNG = np.random.default_rng(zlib.crc32(key.encode()))

NOTE_PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(name):
    """'C5', 'Bb4', 'F#3' → MIDI 번호."""
    pc = NOTE_PC[name[0]]
    i = 1
    while i < len(name) and name[i] in '#b':
        pc += 1 if name[i] == '#' else -1
        i += 1
    return pc + 12 * (int(name[i:]) + 1)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def parse_line(s, start=0.0, vel=0.8):
    """'C5:1.5 A4:.5 r:1 F5' → [(박, 길이, midi, vel)]. 길이 생략=1박. '~'뒤 숫자는 세기."""
    out, t = [], start
    for tok in s.split():
        v = vel
        if '~' in tok:
            tok, vv = tok.split('~')
            v = float(vv)
        if ':' in tok:
            n, d = tok.split(':')
            d = float(d)
        else:
            n, d = tok, 1.0
        if n != 'r':
            out.append((t, d, midi(n), v))
        t += d
    return out


# ---------------------------------------------------------------- 화음
QUAL = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11],
        'sus4': [0, 5, 7], 'sus2': [0, 2, 7], 'add9': [0, 4, 7, 14], '7sus4': [0, 5, 7, 10], 'dim': [0, 3, 6]}


def chord(sym):
    """'F', 'C/E', 'Gm7', 'Bb/D' → (근음 pc, [구성음 pc], 베이스 pc)."""
    bass = None
    if '/' in sym:
        sym, b = sym.split('/')
        bass = midi(b + '0') % 12
    r = sym[0]
    i = 1
    if len(sym) > 1 and sym[1] in '#b':
        r += sym[1]
        i = 2
    root = midi(r + '0') % 12
    q = sym[i:]
    pcs = [(root + x) % 12 for x in QUAL[q]]
    return root, pcs, (bass if bass is not None else root)


def voice_near(pcs, center, n=None):
    """pc들을 center(midi) 근처 닫힌 자리로."""
    out = []
    for pc in pcs[:n] if n else pcs:
        m = center - ((center - pc) % 12)
        if center - m > 6:
            m += 12
        out.append(m)
    return sorted(out)


def bass_note(pc, lo):
    """lo 이상 가장 낮은 pc."""
    return lo + ((pc - lo) % 12)


# ---------------------------------------------------------------- 기본 조각
def tvec(n):
    return np.arange(n) / SR


def adsr(n, a, d, s, r, hold):
    """hold 초 동안 누르고 r 초 놓기. 길이 n 샘플."""
    t = tvec(n)
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = np.clip(1 - (t - hold) / max(r, 1e-4), 0, 1)
    e = np.where(t > hold, e * rel, e)
    return e


def partial_sum(f, ratios, amps, decays, n, phase_rand=True, detune_cents=0.0):
    t = tvec(n)
    y = np.zeros(n)
    for r, a, dcy in zip(ratios, amps, decays):
        fr = f * r * 2 ** (detune_cents / 1200)
        if fr > 0.45 * SR or a <= 0:
            continue
        ph = RNG.uniform(0, 2 * np.pi) if phase_rand else 0.0
        y += a * np.exp(-t / dcy) * np.sin(2 * np.pi * fr * t + ph)
    return y


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    return signal.lfilter([1 - a], [1, -a], x)


def bandpass(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, min(hi, 0.45 * SR)], btype='band', fs=SR, output='sos')
    return signal.sosfilt(sos, x)


def highpass(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc, btype='high', fs=SR, output='sos'), x)


def lowpass(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, min(fc, 0.45 * SR), btype='low', fs=SR, output='sos'), x)


def noise(n):
    return RNG.standard_normal(n)


# ---------------------------------------------------------------- 악기 (f=Hz, dur=초, v=0..1) → 단음 배열
def music_box(f, dur, v):
    n = int(SR * (2.6 if f < 900 else 1.8))
    k = (523.0 / f) ** 0.5
    y = partial_sum(f, [1, 2.0, 5.40, 8.93], [1.0, 0.06, 0.22 * (0.6 + v), 0.05],
                    [1.7 * k, 0.6 * k, 0.28 * k, 0.12 * k], n)
    att = np.clip(tvec(n) / 0.0015, 0, 1)
    click = bandpass(noise(int(0.004 * SR)), 2500, 7000) * 0.05
    y = y * att
    y[:len(click)] += click
    return y * v


def celesta(f, dur, v):
    n = int(SR * 2.4)
    k = (523.0 / f) ** 0.4
    y = partial_sum(f, [1, 2, 3, 4.0, 6.1], [1.0, 0.18, 0.05, 0.10, 0.03],
                    [1.9 * k, 0.7 * k, 0.5 * k, 0.35 * k, 0.15 * k], n)
    y *= np.clip(tvec(n) / 0.004, 0, 1)
    return y * v * 0.9


def piano(f, dur, v):
    rel = 0.35
    n = int(SR * (min(dur, 4.5) + rel + 0.05))
    B = 0.0004 * (f / 261.0) ** 0.5
    t1 = 3.2 * (261.0 / f) ** 0.55
    y = np.zeros(n)
    nmax = int(0.4 * SR / f)
    for det in (-0.9, 0.9):
        ratios, amps, decs = [], [], []
        for k in range(1, max(2, min(nmax, 28))):
            ratios.append(k * np.sqrt(1 + B * k * k))
            amps.append((1.0 / k ** (1.5 + (1 - v) * 1.2)) * (1 + 0.5 * np.sin(np.pi * k / 7.0)) / 1.5)
            decs.append(t1 / (1 + 0.55 * (k - 1)))
        y += partial_sum(f, ratios, amps, decs, n, detune_cents=det)
    t = tvec(n)
    y *= np.clip(t / 0.003, 0, 1)
    damp = np.where(t > dur, np.exp(-(t - dur) / (rel / 4)), 1.0)
    y *= damp
    ham = lowpass(noise(int(0.012 * SR)), 1800) * 0.015 * v
    y[:len(ham)] += ham * np.exp(-np.arange(len(ham)) / 80)
    return y * v * 0.55


def harp(f, dur, v):
    n = int(SR * (2.4 if f < 400 else 1.8))
    t1 = 2.4 * (220.0 / f) ** 0.4
    nmax = min(14, int(0.4 * SR / f))
    ks = np.arange(1, nmax + 1)
    amps = (1.0 / ks ** 1.6) * np.abs(np.sin(np.pi * ks * 0.18)) / np.sin(np.pi * 0.18)
    decs = t1 / (1 + 0.45 * (ks - 1))
    y = partial_sum(f, ks, amps, decs, n)
    y *= np.clip(tvec(n) / 0.0025, 0, 1)
    return y * v * 0.7


def _saw_bank(f, n, cutoff, detunes=(-7, 0, 7), vib=(5.2, 0.0016, 0.35)):
    t = tvec(n)
    rate, depth, delay = vib
    vibe = depth * np.clip((t - delay) / 0.4, 0, 1) * np.sin(2 * np.pi * rate * t + RNG.uniform(0, 6.28))
    y = np.zeros(n)
    kmax = max(1, int(min(cutoff * 2.2, 0.42 * SR) / f))
    for dc in detunes:
        ff = f * 2 ** (dc / 1200)
        ph_base = 2 * np.pi * np.cumsum(ff * (1 + vibe)) / SR
        for k in range(1, kmax + 1):
            a = (1.0 / k) * np.exp(-(k * ff) / cutoff)
            y += a * np.sin(k * ph_base + RNG.uniform(0, 6.28))
    return y / len(detunes)


def strings(f, dur, v, attack=0.28, release=0.7, bright=1.0):
    n = int(SR * (dur + release + 0.05))
    y = _saw_bank(f, n, 1800 * bright * (0.7 + 0.5 * v))
    y *= adsr(n, attack, 0.6, 0.85, release, dur)
    return y * v * 0.35


def violin_lead(f, dur, v):
    """주제 가락용 현(바이올린 묶음): 조금 더 빠른 활, 비브라토 뚜렷."""
    n = int(SR * (dur + 0.45))
    y = _saw_bank(f, n, 2600 * (0.7 + 0.5 * v), detunes=(-5, 0, 6), vib=(5.6, 0.0035, 0.18))
    y *= adsr(n, 0.07, 0.4, 0.8, 0.4, dur * 0.97)
    return y * v * 0.42


def tremolo_strings(f, dur, v):
    n = int(SR * (dur + 0.5))
    t = tvec(n)
    y = _saw_bank(f, n, 1200, detunes=(-9, 0, 8), vib=(4.5, 0.0008, 0.5))
    trem = 0.55 + 0.45 * np.abs(np.sin(np.pi * 6.0 * t + 0.3 * np.sin(2 * np.pi * 0.7 * t)))
    y *= trem * adsr(n, 0.5, 0.8, 0.9, 0.5, dur)
    return y * v * 0.4


def flute(f, dur, v):
    rel = 0.14
    n = int(SR * (dur + rel + 0.02))
    t = tvec(n)
    vibe = 0.004 * np.clip((t - 0.25) / 0.35, 0, 1) * np.sin(2 * np.pi * 5.0 * t)
    ph = 2 * np.pi * np.cumsum(f * (1 + vibe)) / SR
    y = np.sin(ph) + 0.22 * np.sin(2 * ph + 0.4) + 0.07 * np.sin(3 * ph + 1.1) + 0.025 * np.sin(4 * ph)
    br = bandpass(noise(n), min(f * 1.6, 9000), min(f * 3.5, 14000)) * 0.022  # 숨소리(작게)
    y = y + br
    y *= adsr(n, 0.06, 0.3, 0.88, rel, dur)
    return y * v * 0.5


def chip_pulse(f, dur, v, duty=0.25):
    rel = 0.06
    n = int(SR * (dur + rel + 0.01))
    t = tvec(n)
    vibe = 0.003 * np.clip((t - 0.2) / 0.2, 0, 1) * np.sin(2 * np.pi * 5.5 * t)
    ph = 2 * np.pi * np.cumsum(f * (1 + vibe)) / SR
    y = np.zeros(n)
    kmax = int(6500 / f)
    for k in range(1, kmax + 1):
        a = (2 / (k * np.pi)) * np.sin(k * np.pi * duty) * np.exp(-k * f / 4500)
        y += a * np.sin(k * ph)
    y *= adsr(n, 0.004, 0.12, 0.65, rel, dur)
    return y * v * 0.55


def soft_bass(f, dur, v):
    rel = 0.12
    n = int(SR * (dur + rel + 0.02))
    t = tvec(n)
    ph = 2 * np.pi * f * t
    tri = sum(((-1) ** ((k - 1) // 2)) / (k * k) * np.sin(k * ph) for k in (1, 3, 5, 7)) * 0.81
    y = 0.65 * np.sin(ph) + 0.35 * tri + 0.12 * np.sin(2 * ph)
    y *= adsr(n, 0.008, 0.35, 0.55, rel, dur)
    return y * v * 0.75


def cello_pad(f, dur, v):
    n = int(SR * (dur + 0.8))
    y = _saw_bank(f, n, 900, detunes=(-6, 5), vib=(4.8, 0.002, 0.4))
    y *= adsr(n, 0.35, 0.8, 0.9, 0.8, dur)
    return y * v * 0.45


INSTR = {'musicbox': music_box, 'celesta': celesta, 'piano': piano, 'harp': harp, 'strings': strings,
         'violin': violin_lead, 'trem': tremolo_strings, 'flute': flute, 'chip': chip_pulse,
         'bass': soft_bass, 'cello': cello_pad}


# ---------------------------------------------------------------- 타악 (v=0..1) → 배열
def brush(v, length=0.09):
    n = int(SR * length)
    y = bandpass(noise(n), 2200, 9000) * np.exp(-tvec(n) / (length / 3.2))
    y *= np.clip(tvec(n) / 0.004, 0, 1)
    return y * v * 0.35


def shaker(v):
    n = int(SR * 0.05)
    y = highpass(noise(n), 5200) * np.exp(-tvec(n) / 0.012)
    y *= np.clip(tvec(n) / 0.003, 0, 1)
    return y * v * 0.25


def thump(v):
    n = int(SR * 0.3)
    t = tvec(n)
    f = 48 + 52 * np.exp(-t / 0.025)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09)
    y *= np.clip(t / 0.003, 0, 1)
    return y * v * 0.7


def wood_tick(v, f=2100.0):
    n = int(SR * 0.08)
    t = tvec(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012) + 0.5 * np.sin(2 * np.pi * f * 1.52 * t) * np.exp(-t / 0.006)
    y += bandpass(noise(n), 1500, 6000) * np.exp(-t / 0.003) * 0.3
    return y * v * 0.35


def rail_clack(v):
    n = int(SR * 0.12)
    t = tvec(n)
    y = np.sin(2 * np.pi * 820 * t) * np.exp(-t / 0.018) * 0.5 + np.sin(2 * np.pi * 1730 * t) * np.exp(-t / 0.01) * 0.3
    y += lowpass(noise(n), 2500) * np.exp(-t / 0.008) * 0.4
    y += np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.03) * 0.6
    return y * v * 0.4


def tri_bell(v, f=2637.0):
    n = int(SR * 1.6)
    y = partial_sum(f, [1, 2.76, 5.40], [1, 0.35, 0.12], [0.9, 0.3, 0.12], n)
    return y * np.clip(tvec(n) / 0.002, 0, 1) * v * 0.2


PERC = {'brush': brush, 'shaker': shaker, 'thump': thump, 'tick': wood_tick, 'tock': lambda v: wood_tick(v, 1560.0),
        'clack': rail_clack, 'bell': tri_bell}


# ---------------------------------------------------------------- 잔향
def make_ir(rt60=2.0, predelay=0.018, damp_hz=4500.0, seed=7):
    rng = np.random.default_rng(seed)
    n = int(SR * rt60 * 1.1)
    t = tvec(n)
    irs = []
    for ch in range(2):
        nz = rng.standard_normal(n)
        hi = highpass(nz, 1500) * np.exp(-t * 6.9 / (rt60 * 0.55))
        lo = lowpass(nz, 1500) * np.exp(-t * 6.9 / rt60)
        ir = lowpass(lo + 0.6 * hi, damp_hz)
        ir *= np.clip(t / 0.01, 0, 1)
        ir = np.concatenate([np.zeros(int(predelay * SR) + ch * 37), ir])
        irs.append(ir)
    L = max(len(i) for i in irs)
    irs = [np.pad(i, (0, L - len(i))) for i in irs]
    e = np.sqrt(sum((i ** 2).sum() for i in irs) / 2)
    return [i / e for i in irs]


def reverb(st, ir):
    """st: (2, n) → 젖은 신호 (2, n+len(ir)-1)."""
    return np.stack([signal.fftconvolve(st[0], ir[0]) * 0.7 + signal.fftconvolve(st[1], ir[1]) * 0.3,
                     signal.fftconvolve(st[1], ir[1]) * 0.7 + signal.fftconvolve(st[0], ir[0]) * 0.3])


# ---------------------------------------------------------------- 곡 렌더
class Song:
    def __init__(self, name, bpm, bars, beats_per_bar=4, intro_bars=0, tail=3.5, rt60=2.0, wet=0.22):
        self.name, self.bpm, self.bars, self.bpb = name, bpm, bars, beats_per_bar
        self.intro_bars, self.tail, self.rt60, self.wet = intro_bars, tail, rt60, wet
        self.parts = {}   # part -> dict(instr, events[], gain, pan, send, role)
        self.chords = []  # (박, 길이, 기호)  — 검사용

    @property
    def spb(self):
        return 60.0 / self.bpm

    def part(self, name, instr, gain=1.0, pan=0.0, send=1.0, role='acc'):
        self.parts.setdefault(name, dict(instr=instr, ev=[], gain=gain, pan=pan, send=send, role=role))
        return self.parts[name]['ev']

    def beat(self, bar, b=0.0):
        """bar는 곡 처음(전주 포함) 기준 0부터."""
        return bar * self.bpb + b

    def loop_samples(self):
        intro = int(round(self.intro_bars * self.bpb * self.spb * SR))
        body = int(round((self.bars - self.intro_bars) * self.bpb * self.spb * SR))
        return intro, body

    def render_parts(self, min_beat=None):
        """part별 (2, n) 드라이 스테레오를 돌려준다(접기 전). min_beat가 있으면 그 박부터 시작하는 음만."""
        intro, body = self.loop_samples()
        total = intro + body + int(self.tail * SR)
        out = {}
        for pname, p in self.parts.items():
            mono = np.zeros(total + SR * 6)
            for (b, d, m, v) in p['ev']:
                if min_beat is not None and b < min_beat - 1e-6:
                    continue
                reseed(f"{pname}|{b:.4f}|{m}|{d:.4f}|{v:.4f}")
                s = int(round(b * self.spb * SR))
                if p['instr'] in PERC:
                    y = PERC[p['instr']](v)
                else:
                    y = INSTR[p['instr']](hz(m), d * self.spb, v)
                fm = min(len(y) // 4, int(0.2 * SR))  # 음 버퍼 끝을 부드럽게 닫음(잘림 딸깍 방지)
                y = y.copy()
                y[-fm:] *= np.linspace(1, 0, fm) ** 2
                mono[s:s + len(y)] += y[:max(0, len(mono) - s)]
            mono = mono[:total] * p['gain']
            pan = p['pan']
            gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
            out[pname] = np.stack([mono * gl, mono * gr]) * np.sqrt(2) * 0.7071 * 1.0
        return out

    def mix(self, parts_audio, ir=None):
        intro, body = self.loop_samples()
        total = intro + body + int(self.tail * SR)
        dry = np.zeros((2, total))
        send = np.zeros((2, total))
        for pname, a in parts_audio.items():
            dry += a
            send += a * self.parts[pname]['send']
        if ir is None:
            ir = make_ir(self.rt60)
        wet = reverb(send, ir)[:, :total]
        x = dry + self.wet * wet
        return x

    def fold(self, x):
        """잔향 꼬리를 반복 구간 앞에 겹친다 → 길이 intro+body."""
        intro, body = self.loop_samples()
        y = x[:, :intro + body].copy()
        tail = x[:, intro + body:]
        tl = min(tail.shape[1], body)
        y[:, intro:intro + tl] += tail[:, :tl]
        return y


# ---------------------------------------------------------------- 마스터링
def lufs(x):
    import pyloudnorm as pyln
    meter = pyln.Meter(SR)
    return meter.integrated_loudness(x.T if x.ndim == 2 else x)


def limiter(x, thr=0.86, loop_from=None):
    """부드러운 피크 리미터. loop_from이 있으면 반복 구간을 고리로 보고 앞뒤를 이어서 처리."""
    if loop_from is not None:
        body = x[:, loop_from:]
        pad = SR // 2
        ext = np.concatenate([body[:, -pad:], x, body[:, :pad]], axis=1)
        g = _lim_gain(ext, thr)[pad:pad + x.shape[1]]
    else:
        g = _lim_gain(x, thr)
    return x * g


def _lim_gain(x, thr):
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    pk = np.max(np.abs(x), axis=0)
    look = int(0.006 * SR)
    pk = maximum_filter1d(pk, size=2 * look + 1)
    g = np.minimum(1.0, thr / np.maximum(pk, 1e-9))
    g = maximum_filter1d(-g, size=int(0.05 * SR)) * -1  # 짧은 유지
    g = uniform_filter1d(g, size=int(0.012 * SR))
    return np.minimum(g, 1.0)
