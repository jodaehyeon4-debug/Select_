"""오디오 검사 → check.md

python3 check.py   (먼저 compose.py, sfx.py, pack.py, node check_browser.js 실행)
귀로 들을 수 없으므로 수치로 본다: 피크·클리핑·LUFS·반복 이음매(Chrome 실제 디코딩·반복 재생)·
필드/긴장 층 맞물림·부딪히는 음(악보)·화음 맞음(크로마)·대역 균형·효과음 세기·용량.
"""
import json
import os

import numpy as np
from scipy import signal
from scipy.io import wavfile

import synth as S
from synth import chord

HERE = os.path.dirname(os.path.abspath(__file__))
REN = os.path.normpath(os.path.join(HERE, '..', '..', 'tools', 'audio_render'))
SR = 32000
TRACKS = ['title', 'station', 'field_ch1', 'tension', 'calm']
SFX = ['lever', 'clack', 'brake', 'whoosh', 'cursor', 'confirm', 'page', 'stamp']
PERC = set(S.PERC)


def wav(name):
    sr, x = wavfile.read(os.path.join(REN, name + '.wav'))
    x = x.astype(np.float64) / 32767
    return (x.T if x.ndim == 2 else x[None, :])


def f32(name):
    return np.fromfile(os.path.join(REN, name), dtype=np.float32).astype(np.float64)


def true_peak(x):
    return max(np.abs(signal.resample_poly(ch, 4, 1)).max() for ch in x)


def db(v):
    return 20 * np.log10(max(v, 1e-12))


def bands(x):
    m = x.mean(axis=0)
    f, P = signal.welch(m, SR, nperseg=8192)
    tot = P.sum()
    edges = [(0, 200), (200, 2000), (2000, 6000), (6000, 16000)]
    return [100 * P[(f >= a) & (f < b)].sum() / tot for a, b in edges], float((f * P).sum() / tot)


# ---------------------------------------------------------------- 악보 검사
def sounding(parts, t):
    out = []
    for pn, p in parts.items():
        if p['instr'] in PERC:
            continue
        for (b, d, m, v) in p['ev']:
            if b <= t + 1e-6 < b + d and v > 0:
                out.append((pn, p['role'], m, b, d))
    return out


def clash_check(meta):
    """가락 음이 시작하는 순간, 함께 울리는 다른 성부와 단2도/장7도(반음)로 부딪히는지 본다.
    0.5박 미만의 경과음은 '스침'으로 따로 센다."""
    parts, chords = meta['parts'], meta['chords']
    hard, passing, ok = [], 0, 0
    ct_dur, all_dur = 0.0, 0.0
    for pn, p in parts.items():
        if p['role'] not in ('mel',):
            continue
        for (b, d, m, v) in p['ev']:
            cs = [c for c in chords if c[0] <= b + 1e-6 < c[0] + c[1]]
            if cs:
                pcs = chord(cs[0][2])[1]
                all_dur += d
                if m % 12 in pcs:
                    ct_dur += d
            others = [o for o in sounding(parts, b) if o[0] != pn and o[1] != 'mel']
            bad = [o for o in others if (m - o[2]) % 12 in (1, 11)]
            if not bad:
                ok += 1
            elif d < 0.75:
                passing += 1
            else:
                hard.append((round(b / meta['bpb'] + 1, 2), pn, m, [(o[0], o[2]) for o in bad][:3], cs[0][2] if cs else None))
    # 반주끼리(가락 제외) 8분음 격자에서 반음 부딪힘
    acc_clash = 0
    rub = 0
    end = meta['bars'] * meta['bpb']
    for k in range(int(end * 2)):
        t = k / 2
        sd = [o for o in sounding(parts, t) if o[1] != 'mel']
        ms = sorted(set(o[2] for o in sd if o[1] != 'rub'))
        rubs = set(o[2] for o in sd if o[1] == 'rub')
        if any((a - b) % 12 in (1, 11) for i, a in enumerate(ms) for b in ms[i + 1:]):
            acc_clash += 1
        if rubs and any((a - b) % 12 in (1, 11) for a in rubs for b in ms + list(rubs) if a != b):
            rub += 1
    return dict(mel_notes=ok + passing + len(hard), clean=ok, passing=passing, hard=hard,
                chord_tone_pct=round(100 * ct_dur / max(all_dur, 1e-9), 1), acc_clash_slots=acc_clash,
                rub_slots=rub, slots=int(end * 2))


def chroma_fit(x, meta):
    """마디·화음 구간마다 소리의 음이름 분포(크로마)와 화음표의 상관."""
    m = x.mean(axis=0)
    spb = 60 / meta['bpm']
    f, t, Z = signal.stft(m, SR, nperseg=8192, noverlap=8192 - 1024)
    P = np.abs(Z) ** 2
    sel = (f > 55) & (f < 2000)
    pc = (np.round(12 * np.log2(f[sel] / 440.0)) + 69) % 12
    res = []
    for (b, L, sym) in meta['chords']:
        a, e = b * spb, (b + L) * spb
        cols = (t >= a + 0.05) & (t < e)
        if not cols.any():
            continue
        prof = np.array([P[sel][pc == k][:, cols].sum() for k in range(12)])
        prof = prof / (prof.sum() + 1e-12)
        tmpl = np.zeros(12)
        tmpl[chord(sym)[1]] = 1
        r = np.corrcoef(prof, tmpl)[0, 1]
        res.append((sym, b, r))
    rs = np.array([r for _, _, r in res])
    worst = min(res, key=lambda z: z[2])
    return dict(mean=round(float(rs.mean()), 3), min=round(float(rs.min()), 3), worst=f"{worst[0]} @마디{worst[1]/meta['bpb']+1:.1f}",
                n=len(res))


# ---------------------------------------------------------------- 이음매
def _hf_click(x, at, sr=SR):
    """at 위치 ±6ms의 6kHz 위 에너지 ÷ 같은 신호 6ms 창들의 99 백분위."""
    h = S.highpass(x, 6000, 4) ** 2
    w = int(0.006 * sr)
    win = np.convolve(h, np.ones(w) / w, mode='same')
    return float(win[at - w:at + w].max() / (np.percentile(win, 99) + 1e-15))


def seam_check(id_, meta, x):
    ls, le = meta['loopStartSamp'], meta['loopEndSamp']
    # (a) 원본 WAV: 반복 끝 뒤 0.3초가 반복 시작 0.3초와 같은지(= 원본에서 이음매가 표본 단위로 이어짐)
    n = x.shape[1] - le
    src_err = np.abs(x[:, le:le + n] - x[:, ls:ls + n]).max()
    # (b) Chrome: 실제 디코딩 + loopStart/loopEnd 반복 재생으로 렌더한 이음매 앞뒤 4초(앞 2초 = loopEnd 직전)
    seam = f32(f'br_{id_}_seam.f32')
    ext = f32(f'br_{id_}_ext.f32')   # 같은 버퍼에서 loopEnd를 그냥 지나가며 이어지는 소리(덧붙인 복사본)
    head = f32(f'br_{id_}_head.f32')
    pre, k = 2 * SR, int(0.28 * SR)
    src = x[0]
    rms = lambda a: np.sqrt(np.mean(a ** 2)) + 1e-12
    # 원본과 비교한 오차: 이음매 직전(보통 재생) vs 이음매 직후(뛴 뒤)
    e_before = db(rms(seam[pre - k:pre] - src[le - k:le]) / rms(src[le - k:le]))
    e_after = db(rms(seam[pre:pre + k] - src[ls:ls + k]) / rms(src[ls:ls + k]))
    w10 = int(0.01 * SR)  # 이음매 ±10ms: 재생기가 원본 PCM으로 덮은 자리
    e_near = db(rms(seam[pre - w10:pre + w10] - np.concatenate([src[le - w10:le], src[ls:ls + w10]]))
                / rms(src[ls:ls + w10]))
    # 튐: 고역 에너지 — 이음매에서(반복 재생) vs 같은 자리를 그냥 지나갈 때(덧붙인 복사본)
    nat = np.concatenate([seam[:pre], ext[pre:pre + k]])
    c_seam = _hf_click(seam[:pre + k], pre)
    c_raw = _hf_click(f32(f'br_{id_}_raw.f32')[:pre + k], pre)  # 이음매 덮기 전(그냥 MP3)
    c_nat = _hf_click(nat, pre)
    # 음량: 이음매 앞뒤 250ms 차이 — 그냥 지나갈 때와 비교
    j_seam = db(rms(seam[pre:pre + 8000]) / rms(seam[pre - 8000:pre]))
    j_nat = db(rms(nat[pre:pre + 8000]) / rms(nat[pre - 8000:pre]))
    # 디코더 밀림: Chrome 디코딩 앞 3초 vs 원본
    ref = src[:len(head)]
    c = signal.correlate(head, ref, mode='full', method='fft')
    lag = int(np.argmax(c) - (len(ref) - 1))
    return dict(src_ext_maxerr=float(src_err), e_before=round(e_before, 1), e_after=round(e_after, 1), e_near=round(e_near, 1),
                c_seam=round(c_seam, 2), c_nat=round(c_nat, 2), c_raw=round(c_raw, 2), j_seam=round(j_seam, 2), j_nat=round(j_nat, 2),
                decoder_lag=lag)


def main():
    out = ['# 마음역 광차 — 오디오 검사 결과', '',
           '자동 생성: `src/audio/check.py`. 소리를 직접 들을 수 없어 수치로 확인했다. '
           '이음매는 **실제 Chrome**(Playwright, `check_browser.js`)에서 MP3를 `decodeAudioData`로 풀고 '
           '`loopStart/loopEnd`로 반복 재생해 렌더한 샘플로 본다.', '']
    br = json.load(open(os.path.join(REN, 'browser_check.json')))
    sizes = json.load(open(os.path.join(REN, 'sizes.json')))
    js_size = os.path.getsize(os.path.join(HERE, 'audio_data.js'))
    metas, xs = {}, {}
    rows = []
    out += ['## 1. 곡 목록·세기', '',
            '| 곡 | 길이(반복) | 빠르기·박 | 피크(원본) | 피크(MP3 디코딩) | 실피크 4× | 클리핑 | 반복 구간 LUFS | MP3 크기 |',
            '|---|---|---|---|---|---|---|---|---|']
    from scipy.io import wavfile as _w
    import subprocess
    for t in TRACKS:
        meta = json.load(open(os.path.join(REN, t + '.json')))
        x = wav(t)
        metas[t], xs[t] = meta, x
        dec = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(REN, t + '.mp3'), '-f', 'f32le', '-'],
                             capture_output=True, check=True).stdout
        dx = np.frombuffer(dec, dtype=np.float32).astype(np.float64)
        ch = 1 if t == 'tension' else 2
        dx = dx.reshape(-1, ch).T
        ls, le = meta['loopStartSamp'], meta['loopEndSamp']
        L = S.lufs(x[:, ls:le]) if x.shape[0] == 2 else S.lufs(x[0, ls:le])
        clip = int((np.abs(x) >= 0.999).sum() + (np.abs(dx) >= 0.999).sum())
        rows.append(dict(t=t, peak=np.abs(x).max(), dpeak=np.abs(dx).max(), tp=true_peak(dx), lufs=L, clip=clip))
        out.append(f"| {t} | {meta['length']:.1f}s ({meta['loopEnd']-meta['loopStart']:.1f}s"
                   f", 반복 {meta['loopStart']:.2f}~{meta['loopEnd']:.2f}s) | {meta['bpm']} BPM {meta['bpb']}/4 · {meta['bars']}마디 | "
                   f"{np.abs(x).max():.3f} | {np.abs(dx).max():.3f} | {true_peak(dx):.3f} | {clip} | {L:.1f} | {sizes[t]/1024:.0f}KB |")
    lu = [r['lufs'] for r in rows if r['t'] != 'tension']
    out += ['', f"- 음악 4곡 LUFS 폭: {min(lu):.2f} ~ {max(lu):.2f} (목표 -15.0, 차이 {max(lu)-min(lu):.2f} LU). "
            f"긴장 층은 {rows[3]['lufs']:.1f} LUFS — 필드와 합쳐도 피크 0.9를 넘지 않게 낮춤.",
            f"- 피크: 모든 곡 원본 ≤ {max(r['peak'] for r in rows):.3f}, MP3 디코딩 후 ≤ {max(r['dpeak'] for r in rows):.3f}, "
            f"4배 오버샘플 실피크 ≤ {max(r['tp'] for r in rows):.3f} (기준 0.9 안팎). 클리핑 표본 합계 {sum(r['clip'] for r in rows)}.",
            "- 재생기에서 곱하는 곡별 기본 음량: station 0.8(대화 뒤), calm 0.9, field_ch1 0.95, title 1.0 — `pack.py` TRACK_GAIN.", '']

    # 이음매
    out += ['## 2. 반복 이음매 (Chrome 실제 디코딩·반복 재생)', '',
            '| 곡 | 원본: 반복 끝 뒤 = 반복 시작? (최대 오차) | 이음매 ±10ms 원본 대비 오차 | 0.28초 구간 원본 대비 오차: 직전 → 직후 (MP3 잡음 수준) | 고역 튐: 반복 재생 / 그냥 지나감 (덮기 전 MP3) | 앞뒤 250ms 음량 차: 반복 / 그냥 | 디코더 밀림 |',
            '|---|---|---|---|---|---|---|']
    seams = {}
    for t in TRACKS:
        s = seam_check(t, metas[t], xs[t])
        seams[t] = s
        out.append(f"| {t} | {s['src_ext_maxerr']:.1e} | {s['e_near']} dB | {s['e_before']} → {s['e_after']} dB | {s['c_seam']} / {s['c_nat']} ({s['c_raw']}) | {s['j_seam']:+.2f} / {s['j_nat']:+.2f} dB | {s['decoder_lag']} 표본 |")
    out += ['', '- 읽는 법: Chrome이 MP3를 풀고(재생기 `audio.js`의 디코딩·이음매 덮기 그대로) loopEnd에서 loopStart로 뛰며 낸 소리를 원본 WAV와 비교했다. '
            '"이음매 ±10ms"가 -40 dB 아래면 뛰는 자리가 원본과 표본 단위로 같다(재생기가 이음매 앞뒤 16 ms를 원본 PCM으로 덮음). '
            '0.28초 구간 오차는 MP3 부호화 잡음 크기(-20~-26 dB, 56 kbps)로 이음매와 무관한 참고값. '
            '고역 튐 = 이음매 ±6 ms의 6 kHz 위 에너지 ÷ 4초 구간 99 백분위 — "반복 재생"이 "그냥 지나감"보다 크지 않으면 딸깍이 없다(field_ch1이 큰 것은 그 자리가 1박 셰이커·쿵이라서, 그냥 지나갈 때도 같음). '
            '음량 차도 그 자리에서 곡이 원래 바뀌는 정도와 같다. 디코더 밀림 0 = Chrome이 LAME 헤더로 MP3 앞 여백을 정확히 지움.',
            '- 파일 짜임: [처음 재생 = 전주+본문, 앞 판 잔향 없음] + [본문 첫 T초에 끝 잔향을 겹친 것 + 0.3초]. 반복 구간 = [전주+T, 끝+T). '
            'T(잔향 꼬리 3~4.5초)가 지나면 두 경우가 표본까지 같으므로(같은 음은 같은 난수로 렌더) 그 자리를 반복점으로 썼다 → 첫 재생은 깨끗하게 시작하고, 반복 때는 잔향이 끊기지 않는다.', '']


    # 필드 + 긴장
    mf, mt = metas['field_ch1'], metas['tension']
    xf, xt = xs['field_ch1'], xs['tension']
    duck = mt['note']['duck']
    summ = xf * duck + xt[0]
    nod = np.abs(xf + xt[0]).max()
    out += ['## 3. field_ch1 + tension 맞물림', '',
            f"- 같은 빠르기·길이: {mf['bpm']}={mt['bpm']} BPM, 반복 {mf['loopStart']}~{mf['loopEnd']}s = {mt['loopStart']}~{mt['loopEnd']}s, "
            f"Chrome 디코딩 길이 {br['decode']['field_ch1']['length']} = {br['decode']['tension']['length']} 표본 → 같은 시각에 시작하면 끝까지 맞물린다.",
            f"- 둘을 다 켰을 때(재생기가 필드를 ×{duck} 낮춤) 피크 {np.abs(summ).max():.3f}, 클리핑 {int((np.abs(summ) >= 0.999).sum())}. 합친 LUFS {S.lufs(summ):.1f} (필드만 {S.lufs(xf):.1f}). 낮추지 않고 더하면 피크 {nod:.3f}.",
            "- 긴장 층 내용: 낮은 현 트레몰로(화음 베이스음+5도, 필드 화음을 그대로 따름) · 시계 똑딱(4분음표) · 높은 현 '한숨'(두 마디마다 화음 5도의 반음 위에서 2박 기대었다가 5도로 내려앉음 — 요청한 '반음 위' 긴장을 풀리는 꼴로만 씀).",
            "- 재생기: `tension(true)` 1.5초에 걸쳐 올림, `tension(false)` 1.0초에 걸쳐 내림. 다른 곡으로 바꾸면 자동으로 꺼짐.", '']

    # 악보
    out += ['## 4. 부딪히는 음 (악보 검사)', '',
            '| 곡 | 가락 음 수 | 깨끗 | 짧은 경과음 스침(<0.75박) | 길게 부딪힘 | 가락 중 화음음 비율(길이) | 반주끼리 반음 부딪힘(8분 격자) | 크로마-화음 상관 평균 / 최저 |',
            '|---|---|---|---|---|---|---|---|']
    hard_all = []
    for t in TRACKS:
        c = clash_check(metas[t])
        ch = chroma_fit(xs[t], metas[t])
        hard_all += [(t,) + h for h in c['hard']]
        extra = f" (의도한 '한숨' 반음 {c['rub_slots']}/{c['slots']}칸)" if c['rub_slots'] else ''
        out.append(f"| {t} | {c['mel_notes']} | {c['clean']} | {c['passing']} | {len(c['hard'])} | {c['chord_tone_pct']}% | {c['acc_clash_slots']}/{c['slots']}{extra} | {ch['mean']} / {ch['min']} ({ch['worst']}) |")
    out += ['']
    if hard_all:
        out += ['길게 부딪힌 음:', ''] + [f"- {h}" for h in hard_all] + ['']
    else:
        out += ['- 0.75박 이상 길게 부딪히는 가락 음 없음.']
    out += ['- 크로마 상관: 마디·화음 구간마다 실제 소리의 음이름 분포와 화음표(구성음=1)의 상관. 0.6 이상이면 소리가 적힌 화음대로 난다. '
            '가락의 비화음음·잔향·배음 때문에 1이 될 수는 없다.', '']

    # 대역
    out += ['## 5. 대역 균형', '', '| 곡 | <200Hz | 200–2k | 2k–6k | >6k | 무게중심 |', '|---|---|---|---|---|---|']
    for t in TRACKS:
        b, cen = bands(xs[t])
        out.append(f"| {t} | {b[0]:.0f}% | {b[1]:.0f}% | {b[2]:.1f}% | {b[3]:.2f}% | {cen:.0f} Hz |")
    out += ['', '- 2 kHz 위가 작아 귀가 피곤하지 않은 쪽(오르골·첼레스타·칩 소리는 배음을 낮춰 둠).', '']
    # 가락 균형
    out += ['## 6. 가락이 또렷한가 (렌더 때 자동 맞춤)', '',
            '| 곡 | 가락 성부 | 반주 대비 목표 | 맞추려고 바꾼 가락 음량 |', '|---|---|---|---|']
    tgt = dict(title=4.0, station=3.0, field_ch1=2.5, calm=4.0)
    for t in TRACKS:
        b = metas[t].get('balance')
        if not b:
            continue
        mp = [k for k, p in metas[t]['parts'].items() if p['role'] == 'mel']
        out.append(f"| {t} | {', '.join(mp)} | +{tgt[t]} LU | {b['mel_gain_db']:+.1f} dB |")
    out += ['']

    # 효과음
    out += ['## 7. 효과음', '', '| 이름 | 길이 | 피크 | 무게중심 | 2–5 kHz 비중 | MP3 |', '|---|---|---|---|---|---|']
    for k in SFX:
        x = wav('sfx_' + k)[0]
        f, P = signal.welch(x, SR, nperseg=1024)
        cen = (f * P).sum() / P.sum()
        hi = 100 * P[(f >= 2000) & (f < 5000)].sum() / P.sum()
        out.append(f"| {k} | {len(x)/SR:.2f}s (Chrome {br['decode']['_sfx'][k]:.2f}s) | {np.abs(x).max():.2f} | {cen:.0f} Hz | {hi:.0f}% | {sizes['sfx_'+k]/1024:.1f}KB |")
    out += ['', '- brake(끼익)는 약 1.1 kHz에서 살짝 미끄러지는 음 + 3.5 kHz 저역통과, 피크 0.42로 작게 — 날카로운 쇳소리 없음. cursor는 0.07초·피크 0.4.',
            '- page·whoosh는 잡음 기반이라 무게중심이 높지만 피크 0.45~0.5로 낮췄다.', '']

    # API
    a = br['api']
    out += ['## 8. 재생기(audio.js) — Chrome에서 눌러 본 결과', '',
            f"- 입력 전: isReady={a['beforeUnlock']['ready']}, play('title') 불러도 current={a['pendingBeforeGesture']} (소리 안 남, 기억만).",
            f"- 첫 클릭 뒤: 자동 unlock → {a['afterGesture']} (기억해 둔 title 시작, AudioContext 32 kHz).",
            f"- play('field_ch1') 크로스페이드 → current={a['field']['cur']}, tension(true/false)·sfx 연타·없는 이름 → 오류 없음.",
            f"- setVolume({{music:0.5, sfx:1.4}}) → {a['volume']} (범위 밖은 0~1로 자름), localStorage 저장값 {a['stored']}.",
            f"- 곡 4번 연달아 바꾼 뒤 current={a['afterSwitches']}, stop 뒤 current={a['afterStop']}. 효과음 버튼 {a['sfxButtons']}개 눌러 봄.",
            f"- 콘솔 오류: {len(a['errors'])}건. AudioContext 없는 브라우저 흉내: unlock()={a['noAudioContext']['unlock']}, 오류 {len(a['noAudioContextErrors'])}건. "
            f"깨진 데이터(디코딩 실패): current={a['badData']['cur']}, 오류 {len(a['badData']['errors'])}건 → 조용히 무시.", '']

    # 용량
    raw = sum(sizes.values())
    out += ['## 9. 용량', '',
            f"- MP3 합계 {raw/1024:.0f}KB (음악 56 kbps(station만 48) 조인트 스테레오 32 kHz, 긴장 층 32 kbps 모노, 효과음 48 kbps 모노, 이음매 무손실 조각 곡당 2곳×32 ms).",
            f"- `audio_data.js`(base64) **{js_size/1e6:.2f}MB** ({js_size:,} 바이트) — 목표 2.5MB 이하.", '']

    # 판정
    ok_peak = all(r['tp'] <= 0.95 and r['clip'] == 0 for r in rows)
    ok_seam = all(s['e_near'] < -40 and s['c_seam'] <= max(1.5, s['c_nat'] * 1.3)
                  and abs(s['j_seam'] - s['j_nat']) < 1.0 and s['decoder_lag'] == 0 and s['src_ext_maxerr'] < 2e-3
                  for s in seams.values())
    ok_lufs = max(lu) - min(lu) < 1.0
    ok_size = js_size <= 2.5e6
    ok_api = not a['errors'] and not a['noAudioContextErrors'] and not a['badData']['errors']
    out += ['## 판정', '',
            f"- 피크·클리핑: {'통과' if ok_peak else '확인 필요'}",
            f"- 반복 이음매: {'통과' if ok_seam else '확인 필요'}",
            f"- 곡별 음량: {'통과' if ok_lufs else '확인 필요'}",
            f"- 부딪히는 음: 길게 부딪힘 {len(hard_all)}건",
            f"- 용량: {'통과' if ok_size else '초과'}",
            f"- 재생기: {'통과' if ok_api else '확인 필요'}", '',
            '## 한계', '',
            '- 사람 귀로 들은 검토가 아니다. 음색의 "따뜻함", 가락의 매력, 믹스 균형은 수치로 다 알 수 없으므로 `listen.html`로 한 번 들어 보고 고칠 점을 받는 것이 좋다.',
            '- MP3 56 kbps라 오르골·첼레스타의 아주 높은 배음(약 11 kHz 위)은 잘린다. 스피커가 작은 태블릿·노트북에서는 차이가 거의 없다.',
            '- iPhone/iPad는 무음(벨소리) 스위치가 켜져 있으면 WebAudio 소리가 나지 않는다(브라우저 제약).',
            '- 디코딩한 곡은 메모리를 많이 쓴다(32 kHz 스테레오 1분 ≈ 15MB). 재생기는 최근 3곡만 풀어 두고 나머지는 버린다.']
    open(os.path.join(HERE, 'check.md'), 'w', encoding='utf8').write('\n'.join(out) + '\n')
    print('\n'.join(out))


if __name__ == '__main__':
    main()
