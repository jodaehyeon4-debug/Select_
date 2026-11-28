/* 마음역 광차 — 오디오 재생기 (WebAudio)
 * window.MDG_AUDIO = { unlock(), play(id,{fade,offset}), stop({fade}), tension(on), sfx(name),
 *                      setVolume({music,sfx}), mute(bool), getVolume(), current(), isReady(id) }
 * - 데이터: window.MDG_AUDIO_DATA (audio_data.js). 없거나 디코딩 실패·AudioContext 없음 → 조용히 아무것도 안 함.
 * - 첫 사용자 입력(pointerdown/touchend/keydown) 전에는 소리를 내지 않는다. 그 전에 play()를 부르면 기억해 두었다가 unlock 때 시작.
 * - 반복: AudioBufferSourceNode loopStart/loopEnd(이음매 없음). 곡 바꿈은 크로스페이드.
 * - field_ch1 은 긴장 층(tension)과 같은 시각에 함께 시작하고, tension(true/false)로 그 층 음량만 올리고 내린다.
 */
(function () {
  'use strict';
  var D = window.MDG_AUDIO_DATA || { tracks: {}, sfx: {} };
  var KEY = 'mdg_audio_v1';
  var st = { music: 0.8, sfx: 0.8, muted: false };
  try {
    var saved = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') {
      if (typeof saved.music === 'number') st.music = clamp(saved.music);
      if (typeof saved.sfx === 'number') st.sfx = clamp(saved.sfx);
      st.muted = !!saved.muted;
    }
  } catch (e) { /* 저장소 막힘: 기본값 */ }

  function clamp(v) { v = +v; return isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.8; }
  function save() { try { window.localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }
  function curve(v) { return v * v; } // 밀대 느낌을 귀에 맞춤

  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, musicBus = null, sfxBus = null, unlocked = false;
  var bufP = {};      // id → Promise<AudioBuffer|null>
  var lru = [];       // 디코딩해 둔 곡 순서(메모리 아끼기)
  var MAX_TRACKS = 3;
  var cur = null;     // {id, src, gain, stem:{src,gain}|null}
  var want = null;    // unlock 전 요청
  var gen = 0, tensionOn = false, lastSfx = {};

  function now() { return ctx ? ctx.currentTime : 0; }
  function ramp(param, to, sec) {
    try {
      var t = now();
      param.cancelScheduledValues(t);
      param.setValueAtTime(param.value, t);
      param.linearRampToValueAtTime(to, t + Math.max(0.01, sec || 0));
    } catch (e) { try { param.value = to; } catch (e2) { } }
  }

  function makeCtx() {
    if (ctx || !AC) return ctx;
    try { ctx = new AC({ sampleRate: 32000, latencyHint: 'interactive' }); } catch (e) { ctx = null; }
    if (!ctx) { try { ctx = new AC(); } catch (e) { ctx = null; return null; } }
    try {
      master = ctx.createGain(); musicBus = ctx.createGain(); sfxBus = ctx.createGain();
      musicBus.connect(master); sfxBus.connect(master); master.connect(ctx.destination);
      applyVol(0);
    } catch (e) { ctx = null; }
    return ctx;
  }
  function applyVol(sec) {
    if (!ctx) return;
    ramp(master.gain, st.muted ? 0 : 1, sec);
    ramp(musicBus.gain, curve(st.music), sec);
    ramp(sfxBus.gain, curve(st.sfx), sec);
  }

  function toAB(url) {
    var s = atob(url.slice(url.indexOf(',') + 1)), n = s.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = s.charCodeAt(i);
    return u.buffer;
  }
  // 디코딩은 32 kHz 오프라인 컨텍스트에서 → 버퍼 표본 위치가 원본과 같아 이음매 조각을 정확히 덮을 수 있다.
  var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, dctx = null;
  function decCtx() {
    if (!dctx && OAC) { try { dctx = new OAC(2, 1, 32000); } catch (e) { dctx = null; OAC = null; } }
    return dctx || ctx;
  }
  function decode(url, patch) {
    return new Promise(function (res) {
      var dc = ctx ? decCtx() : null;
      if (!dc || !url) return res(null);
      var done = false, ok = function (b) { if (!done) { done = true; try { applyPatch(b, patch); } catch (e) { } res(b || null); } },
        bad = function () { if (!done) { done = true; res(null); } };
      try {
        var p = dc.decodeAudioData(toAB(url), ok, bad);
        if (p && p.then) p.then(ok, bad);
      } catch (e) { bad(); }
    });
  }
  /* MP3는 반복 끝과 시작을 따로 부호화해서 뛰는 자리에 아주 작은 어긋남이 생긴다.
   * 이음매 앞뒤 32 ms의 원본(PCM)을 크로스페이드로 덮어 그 어긋남을 없앤다. 위치가 안 맞으면(다른 디코더) 건드리지 않는다. */
  function applyPatch(buf, P) {
    if (!buf || !P || buf.sampleRate !== P.sr) return;
    var nch = buf.numberOfChannels, F = P.fade || 384;
    for (var r = 0; r < P.r.length; r++) {
      var R = P.r[r];
      if (R.at + R.n > buf.length) continue;
      var raw = atob(R.d), pcm = new Float32Array(R.n * P.ch);
      for (var i = 0; i < pcm.length; i++) {
        var v = raw.charCodeAt(2 * i) | (raw.charCodeAt(2 * i + 1) << 8);
        pcm[i] = (v >= 32768 ? v - 65536 : v) / 32767;
      }
      var d0 = buf.getChannelData(0), e = 0, sg = 0;
      for (i = 0; i < R.n; i++) { var q = pcm[i * P.ch], dd = d0[R.at + i] - q; e += dd * dd; sg += q * q; }
      if (sg > 0 && e > 0.25 * sg) continue; // 어긋남이 너무 큼 = 위치가 다름 → 덮지 않음
      for (var c = 0; c < nch; c++) {
        var d = buf.getChannelData(c), sc = Math.min(c, P.ch - 1);
        for (i = 0; i < R.n; i++) {
          var w = 1;
          if (R.at > 0 && i < F) w = i / F;
          if (R.at + R.n < buf.length && i >= R.n - F) w = Math.min(w, (R.n - 1 - i) / F);
          d[R.at + i] = d[R.at + i] * (1 - w) + pcm[i * P.ch + sc] * w;
        }
      }
    }
  }
  function getBuf(kind, id) {
    var k = kind + ':' + id;
    if (!bufP[k]) {
      var tr = kind === 't' ? D.tracks[id] : null;
      bufP[k] = decode(tr ? tr.src : D.sfx[id], tr ? tr.patch : null);
    }
    if (kind === 't') {
      var i = lru.indexOf(id); if (i >= 0) lru.splice(i, 1);
      lru.push(id);
      while (lru.length > MAX_TRACKS) {
        var old = lru.shift();
        if (cur && (cur.id === old || (D.tracks[cur.id] && D.tracks[cur.id].stem === old))) { lru.push(old); break; }
        delete bufP['t:' + old];
      }
    }
    return bufP[k];
  }

  function startSrc(buf, info, at, offset, gainTo, fade) {
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.loop = true;
    var ls = info.loopStart || 0, le = info.loopEnd || buf.duration;
    if (le > buf.duration) le = buf.duration;
    src.loopStart = ls; src.loopEnd = le;
    g.gain.value = 0;
    src.connect(g); g.connect(musicBus);
    var off = offset || 0;
    if (off >= le) off = ls + ((off - ls) % (le - ls));
    try { src.start(at, off); } catch (e) { src.start(at); off = 0; }
    src._t0 = at - off; src._ls = ls; src._le = le;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gainTo, at + Math.max(0.02, fade));
    return { src: src, gain: g };
  }
  function fadeOutNode(n, fade) {
    if (!n) return;
    try {
      ramp(n.gain.gain, 0, fade);
      n.src.stop(now() + Math.max(0.02, fade) + 0.05);
    } catch (e) { }
  }

  function play(id, opt) {
    opt = opt || {};
    var info = D.tracks[id];
    if (!info) return;
    if (!unlocked || !ctx) { want = { id: id, opt: opt }; return; }
    if (cur && cur.id === id && !opt.restart) return;
    var fade = opt.fade == null ? 1.0 : +opt.fade;
    var token = ++gen;
    if (!cur || cur.id !== id) tensionOn = false;
    var ps = [getBuf('t', id)];
    if (info.stem && D.tracks[info.stem]) ps.push(getBuf('t', info.stem));
    Promise.all(ps).then(function (bs) {
      if (token !== gen || !ctx || !bs[0]) return;
      var old = cur;
      var at = now() + 0.04;
      var base = info.gain == null ? 1 : info.gain;
      var main = startSrc(bs[0], info, at, opt.offset, tensionOn && info.duck ? base * info.duck : base, fade);
      var stem = null;
      if (bs[1]) {
        var si = D.tracks[info.stem];
        stem = startSrc(bs[1], si, at, opt.offset, tensionOn ? (si.gain == null ? 1 : si.gain) : 0, fade);
      }
      cur = { id: id, src: main.src, gain: main.gain, stem: stem, info: info };
      if (old) { fadeOutNode({ src: old.src, gain: old.gain }, fade); if (old.stem) fadeOutNode(old.stem, fade); }
    });
  }

  function stop(opt) {
    want = null; gen++;
    var fade = opt && opt.fade != null ? +opt.fade : 0.8;
    if (!cur) return;
    fadeOutNode({ src: cur.src, gain: cur.gain }, fade);
    if (cur.stem) fadeOutNode(cur.stem, fade);
    cur = null; tensionOn = false;
  }

  function tension(on) {
    tensionOn = !!on;
    if (!cur || !cur.stem) return;
    var si = D.tracks[cur.info.stem] || {}, base = cur.info.gain == null ? 1 : cur.info.gain, sec = tensionOn ? 1.5 : 1.0;
    ramp(cur.stem.gain.gain, tensionOn ? (si.gain == null ? 1 : si.gain) : 0, sec);
    if (cur.info.duck) ramp(cur.gain.gain, tensionOn ? base * cur.info.duck : base, sec); // 긴장 층이 들어오면 본곡을 살짝 낮춤
  }

  function sfx(name) {
    if (!ctx || !unlocked || st.muted || !D.sfx[name]) return;
    var t0 = now();
    if (lastSfx[name] != null && t0 - lastSfx[name] < 0.035) return;
    lastSfx[name] = t0;
    getBuf('s', name).then(function (b) {
      if (!b || !ctx || now() - t0 > 0.3) return; // 늦게 풀리면 엇박이 되므로 버림
      try {
        var s = ctx.createBufferSource(); s.buffer = b; s.connect(sfxBus); s.start(0);
      } catch (e) { }
    });
  }

  function unlock() {
    if (!AC) return false;
    if (!makeCtx()) return false;
    try { if (ctx.state === 'suspended' && ctx.resume) ctx.resume(); } catch (e) { }
    if (!unlocked) {
      try { // iOS: 사용자 입력 안에서 소리 한 번(무음) 내야 풀림
        var b = ctx.createBuffer(1, 1, ctx.sampleRate), s = ctx.createBufferSource();
        s.buffer = b; s.connect(ctx.destination); s.start(0);
      } catch (e) { }
      unlocked = true;
      for (var k in D.sfx) getBuf('s', k);
      if (want) { var w = want; want = null; play(w.id, w.opt); }
      removeAuto();
    }
    return true;
  }

  var evs = ['pointerdown', 'touchend', 'mousedown', 'keydown'];
  function auto() { unlock(); }
  function removeAuto() { evs.forEach(function (e) { try { window.removeEventListener(e, auto, true); } catch (x) { } }); }
  evs.forEach(function (e) { try { window.addEventListener(e, auto, true); } catch (x) { } });

  try {
    document.addEventListener('visibilitychange', function () {
      if (!ctx || !unlocked) return;
      try { if (document.hidden) ctx.suspend(); else ctx.resume(); } catch (e) { }
    });
  } catch (e) { }

  window.MDG_AUDIO = {
    unlock: unlock,
    play: play,
    stop: stop,
    tension: tension,
    sfx: sfx,
    setVolume: function (v) {
      v = v || {};
      if (v.music != null) st.music = clamp(v.music);
      if (v.sfx != null) st.sfx = clamp(v.sfx);
      save(); applyVol(0.05);
    },
    mute: function (b) { st.muted = !!b; save(); applyVol(0.15); },
    getVolume: function () { return { music: st.music, sfx: st.sfx, muted: st.muted }; },
    current: function () { return cur ? cur.id : null; },
    isReady: function () { return !!(ctx && unlocked); },
    tracks: function () { return Object.keys(D.tracks); },
    sfxNames: function () { return Object.keys(D.sfx); },
    _ctx: function () { return ctx; },
    _decodeTrack: function (id) { return makeCtx() ? getBuf('t', id) : Promise.resolve(null); }, // 검사용
    _pos: function () { // 듣기 페이지용: 지금 곡 안 위치(초)
      if (!cur || !ctx) return 0;
      var s = cur.src, t = ctx.currentTime - (s._t0 || 0);
      if (t > s._le) t = s._ls + ((t - s._ls) % (s._le - s._ls));
      return Math.max(0, t);
    }
  };
})();
