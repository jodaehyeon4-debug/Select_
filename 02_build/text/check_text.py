#!/usr/bin/env python3
"""마음역 광차 — 글 모듈 문체 자동 검사(H4). 계획서 01_plan.md 7.1.6 + 4.12 기준.

장·배치에 상관없이 쓴다.

  python3 check_text.py TEXT.json [TEXT2.json ...] [--template TEMPLATE.json]
                        [--report out.md] [--json out.json] [--quiet]

- TEXT.json: {모듈 id: 글} 사전, 또는 {"modules": [{id, mode, slot, text}, ...]}.
- --template: argon_ch{n}_template.json(조각별 mode·slot·len). 없으면 id에서 mode·slot을 추측.
- 분량은 공백을 뺀 글자 수로 센다(배치 지시문 기준). 문장 길이도 공백 제외.

v3부터 분량은 V3_LEN(±50%)으로 보고 문장 길이 표준편차 검사는 끈다(--legacy-len 으로 예전 기준).

등급: ERR = 계획서 기준 위반(0이어야 함), WARN = 사람이 볼 것, INFO = 참고.
종료 코드: ERR가 하나라도 있으면 1.
"""
import argparse
import json
import math
import re
import statistics
import sys
from collections import Counter, defaultdict
from itertools import product

# ───────────────────────── 규칙 표 ─────────────────────────

# 7.1.2 #4 상투어 (0회)
CLICHE = [
    r"결국", r"(?<![가-힣])사실(?:은|상)?(?=[\s,.]|$)", r"그저", r"어쩌면", r"소중", r"특별한",
    r"여정", r"따스", r"빛나", r"빛났", r"진정한", r"마법\s?같은", r"기적", r"한\s?걸음",
    r"성장", r"반짝", r"토닥", r"함께라면", r"그\s?자체로", r"마음의\s?지도",
]
# 7.1.2 #13 선택 평가 (0회)
JUDGE = [
    r"좋은\s?선택", r"현명", r"아쉬운\s?선택", r"멋진\s?선택", r"잘\s?골랐", r"잘했어",
    r"훌륭", r"옳은\s?선택", r"틀린\s?선택", r"정답",
]
# 7.1.2 #8 번역투 (모듈당 0, '~적인'은 1까지)
TRANSLATIONESE = [
    r"에\s?있어(?:서)?(?=[\s,])", r"[을를]\s?통해", r"에\s?대한", r"할\s?수\s?있을\s?것이다",
    r"(?<![가-힣])그것은", r"되어지", r"[을를]\s?가지(?:고|다|게)\s?(?:있|되)",
]
JEOK = r"[가-힣]적인(?=\s)"
# 7.1.2 #3 교훈형 마지막 문장
MORAL_END = re.compile(r"(란다|는\s?법이(?:야|다|에요|죠)|인\s?거야|거란다|하자|해야\s?해|잊지\s?마)[.!]?[\"”']?\s*$")
# 7.1.2 #16 과한 정리·요약
SUMMARY = [r"오늘\s?우리는", r"배웠(?:어|다|습)", r"알게\s?되었", r"깨달았", r"깨닫게"]
# 7.1.2 #14 독자에게 감정 지시 (WARN)
EMO_ORDER = [r"슬퍼하지\s?마", r"자랑스러워", r"걱정하지\s?마", r"미안해하지\s?마", r"기뻐해도"]
# 7.1.1 감정 이름 직접 쓰기 (WARN)
EMO_NAME = [r"슬픔", r"슬펐", r"기쁨", r"기뻤", r"위로(?:를|가|해|하|의|받|가\s)", r"용기", r"행복", r"외로(?:움|웠)", r"뿌듯", r"감동"]
# 어린이 금지어 (0회)
KID_BAN = [
    r"죽(?:다|음|었|어|는|을|일|여|인)", r"시체", r"(?<![가-힣])피(?:가|를|는|도|만|에|투성이)?(?![가-힣])",
    r"실패", r"틀렸",
]
# 피해·충돌·숫자 강조 (scene, WARN — 사람이 확인)
HARM = [r"부딪", r"치였", r"충돌", r"다쳤", r"쓰러", r"비명", r"사고", r"구했", r"살렸", r"명이나", r"목숨"]
# 상징 사물 (4.12.3-5: 한 화면 2회 이하)
SYMBOLS = ["등불", "별", "안개"]
# 또르 의성어 (7.1.4: 한 장면에 하나)
ONOMATOPOEIA = ["덜컹", "끼익", "퉁", "철컥", "쉬익", "드르륵", "끼드득", "삐걱", "덜커덩", "덜그럭", "털컹"]
# 3항 나열 휴리스틱: "가, 나, 다" / "가와 나와 다" / "-고, -고, -고"
LIST3 = [
    re.compile(r"(?:[가-힣]{1,8}(?:와|과|랑|이랑|하고)\s){2}[가-힣]{1,8}(?:으로|로|을|를|이|가|은|는|도)?\s"),
    re.compile(r"(?:[가-힣]{1,6},\s){2}[가-힣]{1,6}(?:\s|[.,])"),
    re.compile(r"(?:[가-힣]+고,\s){2}[가-힣]+"),
]
# v3(01_plan_v3_side.md C절) 짧은 글 기준 분량: (slot, mode) → 중심 글자 수(공백 제외). 허용폭 ±50%.
# 1장 v3 다듬은 글(2026-11-21)의 슬롯 평균. --legacy-len 이면 예전처럼 템플릿 len 을 쓴다.
V3_LEN = {
    ("intro", "kid"): 66, ("intro", "adult"): 82,
    ("open.base", "kid"): 32, ("open.base", "adult"): 63,
    ("scene", "kid"): 28, ("scene", "adult"): 32,
    ("station.comfort", "kid"): 29, ("station.comfort", "adult"): 38,
    ("cb", "kid"): 32, ("cb", "adult"): 28,
    ("ride", "kid"): 29, ("ride", "adult"): 38, ("ride", "both"): 34,
    ("teacher", "teacher"): 27,
}
V3_TOL = 0.5
OPTS = {"legacy_len": False}

FIRSTWORD_SKIP = set()  # 같은 첫 낱말 3연속에서 무시할 낱말(없음)

# 조각 사이 반복 검사에서 무시할 낱말(장 공통 배경·인물·문법어)
STOP_STEMS = set("""
또르 달비 광차 선로 갈림길 레버 일꾼 작업자 다섯 사람 사람들 옆 앞 뒤 위 아래 쪽 저쪽 이쪽 그 이 저 한 두 세 네 것 거 수
있어요 있다 했어요 했다 하는 하고 하며 한 번 다시 말했어요 말했다 들렸어요 들렸다 들려요 났어요 났다 소리 소리가 소리를
아직 조금 좀 더 잘 안 못 또 다 모두 원래 이번 오늘 지금 바로 천천히 조용히 그대로 짧게 낮게 길게 함께
본선 옆 철길 역 기차 구간 당신 네 너 나 내 우리 반 친구 친구들 아이 이야기 대합실 의자 손 손을 손으로 손바닥
""".split())
PARTICLES = ("에서는", "에서도", "으로는", "에게서", "까지", "부터", "에서", "으로", "에게", "처럼", "보다", "마다",
             "이랑", "하고", "은", "는", "이", "가", "을", "를", "에", "의", "도", "로", "와", "과", "만", "랑", "야")


# ───────────────────────── 도우미 ─────────────────────────

def nospace(s):
    return re.sub(r"\s", "", s)


def strip_line_labels(text):
    """'이름: 대사' 줄의 이름 부분을 뺀다(동승자 대사용)."""
    return "\n".join(re.sub(r"^[^:\n]{1,8}:\s*", "", ln) for ln in text.split("\n"))


SENT_SPLIT = re.compile(r"(?<=[.?!…])[\"”’']?(?=\s|$)|\n")


def sentences(text):
    """문장 나누기. 따옴표 안 대사도 마침표 단위로 한 문장으로 센다. 의성어 한 낱말 문장('덜컹.')도 문장."""
    out = []
    for para in text.split("\n"):
        buf = ""
        i = 0
        while i < len(para):
            ch = para[i]
            buf += ch
            if ch in ".?!…":
                # 닫는 따옴표까지 붙여 가져간다
                while i + 1 < len(para) and para[i + 1] in "\"”’'.…?!":
                    i += 1
                    buf += para[i]
                if i + 1 >= len(para) or para[i + 1] == " ":
                    if buf.strip():
                        out.append(buf.strip())
                    buf = ""
            i += 1
        if buf.strip():
            out.append(buf.strip())
    return [s for s in out if nospace(s.strip("\"“”'")) != ""]


def paragraphs(text):
    return [p for p in re.split(r"\n\s*\n", text) if p.strip()]


def first_word(sent):
    w = sent.strip("\"“”' ").split()
    if not w:
        return ""
    w0 = re.sub(r"[^가-힣A-Za-z0-9]", "", w[0])
    return stem(w0)


def stem(w):
    for p in PARTICLES:
        if w.endswith(p) and len(w) - len(p) >= 2:
            return w[: -len(p)]
    return w


def parse_len(spec):
    """'약 400자' → (300,500) (±25%), '70~110자' → (70,110), '1문장' → ('sent',1)."""
    if not spec:
        return None
    m = re.search(r"(\d+)\s*~\s*(\d+)", spec)
    if m:
        return (int(m.group(1)), int(m.group(2)))
    m = re.search(r"약\s*(\d+)", spec)
    if m:
        n = int(m.group(1))
        return (round(n * 0.75), round(n * 1.25))
    m = re.search(r"(\d+)\s*문장", spec)
    if m:
        return ("sent", int(m.group(1)))
    return None


def guess_mode(mid):
    for m in ("kid", "adult", "both", "teacher"):
        if mid.endswith("." + m):
            return m
    if mid.startswith("teacher."):
        return "teacher"
    return "adult"


def guess_slot(mid):
    p = mid.split(".")
    if p[0] in ("open", "result", "ending") and len(p) > 2:
        return p[0] + "." + (p[2] if p[0] == "open" else p[1])
    if p[0] == "station":
        return "station.comfort"
    return p[0]


def load_modules(paths, template):
    texts = {}
    for path in paths:
        d = json.load(open(path, encoding="utf-8"))
        if isinstance(d, dict) and "modules" in d:
            for m in d["modules"]:
                texts[m["id"]] = m.get("text", "")
        else:
            texts.update(d)
    meta = {}
    order = []
    if template:
        t = json.load(open(template, encoding="utf-8"))
        for m in t["modules"]:
            meta[m["id"]] = m
            order.append(m["id"])
    for mid in texts:
        if mid not in meta:
            meta[mid] = {"id": mid, "mode": guess_mode(mid), "slot": guess_slot(mid), "len": None}
            order.append(mid)
    mods = []
    for mid in order:
        m = dict(meta[mid])
        m["text"] = texts.get(mid)
        mods.append(m)
    return mods


# ───────────────────────── 검사 ─────────────────────────

class Report:
    def __init__(self):
        self.items = []  # (level, mid, code, msg)

    def add(self, level, mid, code, msg):
        self.items.append((level, mid, code, msg))

    def count(self, level=None, code=None):
        return sum(1 for l, _, c, _ in self.items if (level is None or l == level) and (code is None or c == code))


def findall_any(patterns, text):
    hits = []
    for p in patterns:
        for m in re.finditer(p, text):
            hits.append(m.group(0))
    return hits


def check_module(m, rep, stats):
    mid, mode, slot, text = m["id"], m["mode"], m["slot"], m["text"]
    if text is None:
        rep.add("ERR", mid, "missing", "글이 없음")
        return
    if not text.strip():
        rep.add("ERR", mid, "empty", "빈 글")
        return
    body = strip_line_labels(text) if slot == "ride" else text
    sents = sentences(body)
    paras = paragraphs(text)
    is_kid = mode == "kid" or (mode == "both")  # 공용은 어린이 기준으로도 본다
    s = stats

    # 분량
    n = len(nospace(text))
    if OPTS["legacy_len"]:
        lr = parse_len(m.get("len"))
    else:
        c = V3_LEN.get((slot, mode))
        lr = (round(c * (1 - V3_TOL)), round(c * (1 + V3_TOL))) if c else None
    if lr and lr[0] == "sent":
        if len(sents) != lr[1]:
            rep.add("WARN", mid, "len", f"문장 수 {len(sents)} (목표 {lr[1]}문장)")
    elif lr:
        if not (lr[0] <= n <= lr[1]):
            rep.add("WARN", mid, "len", f"{n}자 (목표 {lr[0]}~{lr[1]}, 공백 제외)")

    # 금지어
    for h in findall_any(CLICHE, text):
        rep.add("ERR", mid, "cliche", f"상투어 '{h}'")
    for h in findall_any(JUDGE, text):
        rep.add("ERR", mid, "judge", f"선택 평가 '{h}'")
    if is_kid or mode == "teacher":
        for h in findall_any(KID_BAN, text):
            rep.add("ERR", mid, "kidban", f"어린이 금지어 '{h}'")
    for h in findall_any(SUMMARY, text):
        rep.add("ERR", mid, "summary", f"정리·요약 '{h}'")
    for h in findall_any(EMO_ORDER, text):
        rep.add("WARN", mid, "emo_order", f"감정 지시 '{h}'")
    for h in findall_any(EMO_NAME, text):
        rep.add("WARN", mid, "emo_name", f"감정 이름 직접 '{h}'")

    # 대조 '아니라'
    an = len(re.findall(r"아니라", text))
    s["anira_mods"] += an > 0
    if an > 1:
        rep.add("ERR", mid, "anira", f"'아니라' {an}회(모듈당 1 이하)")

    # 3항 나열
    l3 = []
    for p in LIST3:
        l3 += [x.group(0).strip() for x in p.finditer(body)]
    s["list3_mods"] += bool(l3)
    for h in l3:
        rep.add("WARN", mid, "list3", f"3항 나열 의심 '{h}'")

    # 말줄임표
    el = len(re.findall(r"…|\.\.\.", text))
    s["ellipsis_mods"] += el > 0
    if el > 1:
        rep.add("ERR", mid, "ellipsis", f"말줄임표 {el}회(모듈당 1 이하)")

    # 느낌표 (문장 비율은 전체로)
    ex = sum(1 for x in sents if re.search(r"!", x))
    key = "kid" if mode in ("kid", "both", "teacher") else "adult"
    s[f"sent_{key}"] += len(sents)
    s[f"excl_{key}"] += ex

    # 물음표로 끝나는 모듈
    if sents and re.search(r"\?[\"”']?$", sents[-1]):
        s["q_end_mods"] += 1
        if slot in ("scene", "station.comfort", "cb", "open.base", "intro"):
            rep.add("INFO", mid, "q_end", "물음표로 끝남")
    # 매 문단 질문으로 끝내기
    if len(paras) >= 2 and all(re.search(r"\?[\"”']?\s*$", p.strip()) for p in paras):
        rep.add("ERR", mid, "q_every_para", "모든 문단이 질문으로 끝남")

    # 교훈형 마지막 문장
    if sents and MORAL_END.search(sents[-1]):
        rep.add("ERR", mid, "moral_end", f"교훈형 끝 문장 '{sents[-1]}'")

    # 번역투
    tr = findall_any(TRANSLATIONESE, text)
    for h in tr:
        rep.add("ERR", mid, "translationese", f"번역투 '{h}'")
    jk = re.findall(JEOK, text)
    if len(jk) > 1:
        rep.add("ERR", mid, "translationese", f"'~적인' {len(jk)}회")

    # 문장 길이
    lens = [len(nospace(x.strip("\"“”'"))) for x in sents]
    if len(lens) >= 3:
        sd = statistics.pstdev(lens)
        need = 6 if mode == "kid" else 10
        if OPTS["legacy_len"] and mode in ("kid", "adult") and slot != "ride" and sd < need:  # v3 짧은 글에서는 끔
            rep.add("WARN", mid, "sent_sd", f"문장 길이 표준편차 {sd:.1f} (기준 {need} 이상) {lens}")
    if mode == "kid":
        for x, L in zip(sents, lens):
            if L > 35:
                rep.add("WARN", mid, "kid_long", f"어린이 긴 문장 {L}자: {x}")
        for i, p in enumerate(paras):
            k = len(sentences(p))
            if k > 3:
                rep.add("INFO", mid, "kid_screen", f"문단 {i+1}에 문장 {k}개(어린이 한 화면 3문장 기준)")
    if mode == "adult":
        for x, L in zip(sents, lens):
            if L > 60:
                rep.add("WARN", mid, "adult_long", f"어른 긴 문장 {L}자: {x[:40]}…")
        for i, p in enumerate(paras):
            k = len(sentences(p))
            if k > 6:
                rep.add("WARN", mid, "adult_screen", f"문단 {i+1}에 문장 {k}개(어른 한 화면 6문장 기준)")

    # 문단 길이 편차(#9)
    if len(paras) >= 3:
        pl = [len(nospace(p)) for p in paras]
        if max(pl) <= 1.3 * min(pl):
            rep.add("WARN", mid, "para_uniform", f"문단 길이가 모두 비슷함 {pl}")

    # 같은 첫 낱말 3연속
    fw = [first_word(x) for x in sents]
    for i in range(len(fw) - 2):
        if fw[i] and fw[i] == fw[i + 1] == fw[i + 2] and fw[i] not in FIRSTWORD_SKIP:
            rep.add("ERR", mid, "same_first3", f"첫 낱말 '{fw[i]}' 3연속")
            break
    # 같은 종결 어미 문장이 4연속(참고)
    ends = [re.sub(r"[\"”'.!?…\s]", "", x)[-2:] for x in sents]
    for i in range(len(ends) - 3):
        if ends[i] and len(set(ends[i:i + 4])) == 1:
            rep.add("INFO", mid, "same_end4", f"같은 끝 '{ends[i]}' 4연속")
            break

    # 괜찮
    gc = len(re.findall(r"괜찮", text))
    s["gwaen_mods"] += gc > 0
    if gc > 1:
        rep.add("ERR", mid, "gwaen", f"'괜찮' {gc}회(화면당 1)")

    # 상징 사물
    for sym in SYMBOLS:
        c = len(re.findall(sym + ("(?!자리|빛)" if sym == "별" else ""), text))
        if c > 2 and slot != "intro":
            rep.add("WARN", mid, "symbol", f"'{sym}' {c}회(한 화면 2회 이하)")

    # scene 전용
    if slot == "scene":
        has_q = bool(re.search(r"[\"“]", text))
        dal = "달비" in text
        dal_talk = False
        for qi, x in enumerate(sents):
            if re.match(r"^[\"“]", x):  # 대사 문장: 바로 앞 문장(또는 뒤 문장)이 달비면 달비 대사로 본다
                prev = sents[qi - 1] if qi > 0 else ""
                nxt = sents[qi + 1] if qi + 1 < len(sents) else ""
                if "달비" in prev and not re.match(r"^[\"“]", prev) or re.match(r"^달비", nxt):
                    dal_talk = True
            elif "달비" in x and re.search(r"[\"“]", x):
                dal_talk = True
        s["scene_n"] += 1
        s["scene_dalbi"] += dal
        s["scene_dalbi_talk"] += dal_talk
        for h in findall_any(HARM, text):
            rep.add("WARN", mid, "harm", f"피해·숫자 강조 의심 '{h}'")
        ono = [o for o in ONOMATOPOEIA if o in text]
        if len(ono) > 1:
            rep.add("INFO", mid, "onomatopoeia", f"의성어 {len(ono)}개 {ono}")
        if sents and re.search(r"[\"”]$", sents[-1]) and mode == "adult":
            rep.add("INFO", mid, "end_quote", "대사로 끝남(작은 동작·소리로 끝내기 권장)")

    s["mods"] += 1
    m["_sents"] = sents
    m["_first"] = fw[0] if fw else ""


def cross_checks(mods, rep, min_mods):
    """조각 사이 반복: 같은 모드 안에서 낱말(어간)·어절 2-gram이 여러 조각에 나오는지."""
    out = {}
    for mode in sorted({m["mode"] for m in mods}):
        group = [m for m in mods if m["mode"] == mode and m.get("text")]
        df = defaultdict(set)
        bg = defaultdict(set)
        for m in group:
            body = strip_line_labels(m["text"]) if m["slot"] == "ride" else m["text"]
            words = [stem(re.sub(r"[^가-힣]", "", w)) for w in body.split()]
            words = [w for w in words if len(w) >= 2]
            for w in set(words):
                if w not in STOP_STEMS:
                    df[w].add(m["id"])
            for a, b in zip(words, words[1:]):
                if a in STOP_STEMS and b in STOP_STEMS:
                    continue
                bg[a + " " + b].add(m["id"])
        lim = min_mods if len(group) > 12 else max(2, min_mods - 1)
        rep_words = sorted(((w, ids) for w, ids in df.items() if len(ids) >= lim), key=lambda x: -len(x[1]))
        rep_bi = sorted(((w, ids) for w, ids in bg.items() if len(ids) >= max(3, lim - 1)), key=lambda x: -len(x[1]))
        out[mode] = {"n": len(group), "words": [(w, len(i), sorted(i)) for w, i in rep_words],
                     "bigrams": [(w, len(i), sorted(i)) for w, i in rep_bi]}
        for w, ids in rep_words:
            rep.add("INFO", f"*{mode}", "repeat_word", f"'{w}' {len(ids)}조각")
        for w, ids in rep_bi:
            rep.add("WARN", f"*{mode}", "repeat_phrase", f"'{w}' {len(ids)}조각: {', '.join(sorted(ids))}")
    # H 장면끼리 겹침(4.12.1: 사물·행동이 겹치지 않게)
    for mode in ("kid", "adult"):
        hs = [m for m in mods if m["slot"] == "scene" and m["id"].split(".")[2:3] == ["H"] and m["mode"] == mode]
        df = defaultdict(set)
        for m in hs:
            for w in {stem(re.sub(r"[^가-힣]", "", w)) for w in m["text"].split()}:
                if len(w) >= 2 and w not in STOP_STEMS and w not in ("또르가", "멈췄어요", "멈췄다", "섰어요", "섰다"):
                    df[w].add(m["id"])
        for w, ids in df.items():
            if len(ids) >= 2 and w not in ("멈춰", "갈림길", "바퀴", "바퀴가", "사이"):
                rep.add("INFO", f"*H.{mode}", "h_overlap", f"H 장면 공통 '{w}': {', '.join(sorted(ids))}")
    return out


# 같은 슬롯 안에서 같은 문장 틀(연결 어미)이 되풀이되는지. Argon 1장 동승자 대사의 "~해 뒀으니, ~하세요" 같은 버릇.
CONSTRUCTIONS = {
    "두었으니/뒀으니": r"(?:두었|뒀|놨|놓았|남았|깔았|비웠)으니(?:까)?",
    "~더니": r"[가-힣]더니[\s,]",
    "~자(마자)": r"[가-힣]+(?:지자|자마자)\s|[가-힣]*[들오]자\s",  # 작업자·의자·상자 같은 명사는 빼려고 좁게 잡음
    "~며 ~했다(동시 동작)": r"[가-힣]며\s",
    "~채": r"[은는]\s?채\s",
    "~느라": r"느라(?:고)?\s",
}


def construction_checks(mods, rep, ratio=0.3, min_n=4):
    by = defaultdict(list)
    for m in mods:
        if m.get("text"):
            by[(m["slot"], m["mode"])].append(m)
    for (slot, mode), group in by.items():
        if len(group) < min_n:
            continue
        for name, pat in CONSTRUCTIONS.items():
            ids = [m["id"] for m in group if re.search(pat, m["text"])]
            if len(ids) >= max(3, ratio * len(group)):
                rep.add("WARN", f"*{slot}.{mode}", "construction",
                        f"'{name}' 틀이 {len(ids)}/{len(group)}조각: {', '.join(ids)}")


def screen_checks(mods, rep, screens):
    """조립 화면: 이웃 모듈 첫 낱말, 괜찮, 상징 사물 합."""
    by_slot = defaultdict(list)
    for m in mods:
        if m.get("text"):
            by_slot[(m["slot"], m["mode"])].append(m)
    for seq in screens:
        for mode in ("kid", "adult"):
            lists = [by_slot.get((sl, mode), []) for sl in seq]
            if not all(lists):
                continue
            for combo in product(*lists):
                ids = " + ".join(c["id"] for c in combo)
                for a, b in zip(combo, combo[1:]):
                    if a.get("_first") and a["_first"] == b.get("_first"):
                        rep.add("ERR", ids, "screen_first", f"이웃 모듈 첫 낱말 같음 '{a['_first']}'")
                joined = "\n\n".join(c["text"] for c in combo)
                if len(re.findall("괜찮", joined)) > 1:
                    rep.add("ERR", ids, "screen_gwaen", "조립 화면에 '괜찮' 2회 이상")
                for sym in SYMBOLS:
                    if len(re.findall(sym, joined)) > 2:
                        rep.add("WARN", ids, "screen_symbol", f"조립 화면에 '{sym}' 3회 이상")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("texts", nargs="+")
    ap.add_argument("--template")
    ap.add_argument("--report")
    ap.add_argument("--json")
    ap.add_argument("--screens", default='[["station.comfort","cb"]]',
                    help='조립 화면 슬롯 순서 JSON. 예: [["open.base","open.bridge","open.cb"]]')
    ap.add_argument("--dalbi-max", type=float, default=0.6, help="scene 중 달비 한마디 비율 상한(기본 0.6)")
    ap.add_argument("--repeat-min", type=int, default=5, help="같은 낱말이 이 수 이상 조각에 나오면 보고")
    ap.add_argument("--quiet", action="store_true")
    ap.add_argument("--legacy-len", action="store_true",
                    help="예전 Argon 배치 기준(템플릿 len ±25%, 문장 길이 표준편차 검사)으로 검사")
    a = ap.parse_args()
    OPTS["legacy_len"] = a.legacy_len

    mods = load_modules(a.texts, a.template)
    rep = Report()
    stats = Counter()
    for m in mods:
        check_module(m, rep, stats)
    cross = cross_checks(mods, rep, a.repeat_min)
    screen_checks(mods, rep, json.loads(a.screens))
    construction_checks(mods, rep)

    N = max(stats["mods"], 1)
    agg = {
        "modules": stats["mods"],
        "anira_ratio": stats["anira_mods"] / N,
        "list3_ratio": stats["list3_mods"] / N,
        "ellipsis_ratio": stats["ellipsis_mods"] / N,
        "excl_kid_ratio": stats["excl_kid"] / max(stats["sent_kid"], 1),
        "excl_adult_ratio": stats["excl_adult"] / max(stats["sent_adult"], 1),
        "q_end_ratio": stats["q_end_mods"] / N,
        "gwaen_ratio": stats["gwaen_mods"] / N,
        "scene_n": stats["scene_n"],
        "scene_dalbi_mention": stats["scene_dalbi"],
        "scene_dalbi_talk": stats["scene_dalbi_talk"],
    }
    limits = [("anira_ratio", 0.05, "'아니라' 쓴 모듈 비율 ≤5%"), ("list3_ratio", 0.03, "3항 나열 모듈 ≤3%"),
              ("ellipsis_ratio", 0.10, "말줄임표 모듈 ≤10%"), ("excl_kid_ratio", 0.08, "어린이 느낌표 문장 ≤8%"),
              ("excl_adult_ratio", 0.02, "어른 느낌표 문장 ≤2%"), ("q_end_ratio", 0.15, "물음표로 끝나는 모듈 ≤15%"),
              ("gwaen_ratio", 0.08, "'괜찮' 쓴 모듈 ≤8%")]
    for k, lim, label in limits:
        if agg[k] > lim:
            rep.add("ERR", "*", k, f"{label} 위반: {agg[k]:.1%}")
    if stats["scene_n"] and stats["scene_dalbi_talk"] > a.dalbi_max * stats["scene_n"]:
        rep.add("ERR", "*", "dalbi_ratio",
                f"달비 한마디 장면 {stats['scene_dalbi_talk']}/{stats['scene_n']} (상한 {a.dalbi_max:.0%})")

    agg["ERR"] = rep.count("ERR")
    agg["WARN"] = rep.count("WARN")
    agg["INFO"] = rep.count("INFO")
    agg["by_code"] = dict(Counter(f"{l}:{c}" for l, _, c, _ in rep.items))

    lines = ["# 문체 검사 보고서", "", "## 합계", ""]
    for k, v in agg.items():
        if k != "by_code":
            lines.append(f"- {k}: {v:.1%}" if isinstance(v, float) else f"- {k}: {v}")
    lines += ["", "## 항목별 개수", ""] + [f"- {k}: {v}" for k, v in sorted(agg["by_code"].items())]
    lines += ["", "## 상세", ""]
    for lvl in ("ERR", "WARN", "INFO"):
        for l, mid, code, msg in rep.items:
            if l == lvl:
                lines.append(f"- [{l}] {mid} · {code} · {msg}")
    lines += ["", "## 조각 사이 반복(모드별)", ""]
    for mode, d in cross.items():
        lines.append(f"### {mode} ({d['n']}조각)")
        lines.append("- 낱말: " + ", ".join(f"{w}({c})" for w, c, _ in d["words"][:40]))
        lines.append("- 2어절: " + ", ".join(f"{w}({c})" for w, c, _ in d["bigrams"][:30]))
    text = "\n".join(lines)
    if a.report:
        open(a.report, "w", encoding="utf-8").write(text)
    if a.json:
        json.dump({"agg": agg, "items": rep.items, "cross": cross}, open(a.json, "w", encoding="utf-8"),
                  ensure_ascii=False, indent=1)
    if not a.quiet:
        print(text if not a.report else "\n".join(lines[: lines.index("## 상세") + 1]))
        if a.report:
            print(f"(상세: {a.report})")
    sys.exit(1 if agg["ERR"] else 0)


if __name__ == "__main__":
    main()
