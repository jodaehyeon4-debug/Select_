#!/usr/bin/env node
/* 실제 Chrome에서: (1) audio_data.js의 MP3를 decodeAudioData로 풀고, (2) loopStart/loopEnd로 반복 이음매 앞뒤를
 * OfflineAudioContext로 렌더해 샘플을 뽑고, (3) listen.html에서 MDG_AUDIO API를 눌러 본다.
 * 결과: tools/audio_render/browser_check.json (+ seam_<id>.f32) — check.py가 읽는다. */
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const HERE = __dirname, REN = path.join(HERE, '..', '..', 'tools', 'audio_render');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=user-gesture-required'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('file://' + path.join(HERE, 'listen.html'));

  // (1)(2) 디코딩 + 이음매 렌더
  const dec = await page.evaluate(async () => {
    const D = window.MDG_AUDIO_DATA, out = {};
    const toAB = u => { const s = atob(u.slice(u.indexOf(',') + 1)); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
    const b64 = f => { const u = new Uint8Array(f.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
    const SR = 32000;
    for (const id of Object.keys(D.tracks)) {
      const t = D.tracks[id];
      const raw = await new OfflineAudioContext(2, 1, SR).decodeAudioData(toAB(t.src));       // 덮기 전(그냥 MP3)
      const buf = await MDG_AUDIO._decodeTrack(id);                                           // 재생기가 실제로 쓰는 버퍼(이음매 덮음)
      const pre = 2, post = 2;
      const oc = new OfflineAudioContext(2, SR * (pre + post), SR);
      const s = oc.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = t.loopStart; s.loopEnd = t.loopEnd;
      s.connect(oc.destination); s.start(0, t.loopEnd - pre);
      const r = await oc.startRendering();
      const head = raw.getChannelData(0).slice(0, SR * 3);
      const oc2 = new OfflineAudioContext(2, SR * (pre + post), SR);
      const s2 = oc2.createBufferSource(); s2.buffer = raw; s2.loop = true; s2.loopStart = t.loopStart; s2.loopEnd = t.loopEnd;
      s2.connect(oc2.destination); s2.start(0, t.loopEnd - pre);
      const r2 = await oc2.startRendering();
      const ext = buf.getChannelData(0).slice(Math.round(t.loopEnd * SR) - SR * pre, Math.round(t.loopEnd * SR) + Math.round(SR * 0.28));
      out[id] = { length: buf.length, sr: buf.sampleRate, duration: buf.duration, ch: buf.numberOfChannels,
        seam: b64(r.getChannelData(0)), seamR: b64(r.getChannelData(1)), head: b64(head), ext: b64(ext), raw: b64(r2.getChannelData(0)) };
    }
    out._sfx = {};
    for (const k of Object.keys(D.sfx)) {
      const b = await new OfflineAudioContext(1, 1, SR).decodeAudioData(toAB(D.sfx[k]));
      out._sfx[k] = b.duration;
    }
    return out;
  });

  // (3) API 눌러 보기
  const api = {};
  api.beforeUnlock = await page.evaluate(() => ({ ready: MDG_AUDIO.isReady(), cur: MDG_AUDIO.current() }));
  await page.evaluate(() => MDG_AUDIO.play('title')); // 입력 전 요청 → 기억만
  api.pendingBeforeGesture = await page.evaluate(() => MDG_AUDIO.current());
  await page.mouse.click(5, 5); // 첫 입력 → 자동 unlock → 기억한 title 시작
  await page.waitForTimeout(1500);
  api.afterGesture = await page.evaluate(() => ({ ready: MDG_AUDIO.isReady(), cur: MDG_AUDIO.current(), state: MDG_AUDIO._ctx().state, sr: MDG_AUDIO._ctx().sampleRate }));
  await page.evaluate(() => MDG_AUDIO.play('field_ch1', { fade: 0.5 }));
  await page.waitForTimeout(1500);
  api.field = await page.evaluate(() => ({ cur: MDG_AUDIO.current(), pos: MDG_AUDIO._pos() }));
  await page.evaluate(() => { MDG_AUDIO.tension(true); });
  await page.waitForTimeout(600);
  await page.evaluate(() => { MDG_AUDIO.tension(false); MDG_AUDIO.sfx('lever'); MDG_AUDIO.sfx('cursor'); MDG_AUDIO.sfx('cursor'); MDG_AUDIO.sfx('nope'); MDG_AUDIO.play('nope'); });
  await page.evaluate(() => { MDG_AUDIO.setVolume({ music: 0.5, sfx: 1.4 }); MDG_AUDIO.mute(true); MDG_AUDIO.mute(false); });
  api.volume = await page.evaluate(() => MDG_AUDIO.getVolume());
  api.stored = await page.evaluate(() => localStorage.getItem('mdg_audio_v1'));
  for (const id of ['calm', 'station', 'title', 'field_ch1']) { await page.evaluate(i => MDG_AUDIO.play(i, { fade: 0.3 }), id); await page.waitForTimeout(700); }
  api.afterSwitches = await page.evaluate(() => MDG_AUDIO.current());
  await page.evaluate(() => MDG_AUDIO.stop({ fade: 0.3 }));
  await page.waitForTimeout(500);
  api.afterStop = await page.evaluate(() => MDG_AUDIO.current());
  // 버튼 UI
  const btns = await page.$$('#sfx button');
  for (const b of btns) await b.click();
  api.sfxButtons = btns.length;
  api.errors = errors;

  // AudioContext 없는 브라우저 흉내: 오류 없이 조용해야 함
  const p2 = await browser.newPage();
  const e2 = [];
  p2.on('pageerror', e => e2.push(e.message));
  await p2.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext; window.AudioContext = undefined; });
  await p2.goto('file://' + path.join(HERE, 'listen.html'));
  await p2.mouse.click(5, 5);
  api.noAudioContext = await p2.evaluate(() => { const r = MDG_AUDIO.unlock(); MDG_AUDIO.play('title'); MDG_AUDIO.sfx('lever'); MDG_AUDIO.tension(true); return { unlock: r, cur: MDG_AUDIO.current() }; });
  api.noAudioContextErrors = e2;
  // 데이터 깨짐 흉내: 디코딩 실패 → 조용히
  const p3 = await browser.newPage();
  const e3 = [];
  p3.on('pageerror', e => e3.push(e.message));
  await p3.goto('file://' + path.join(HERE, 'listen.html'));
  await p3.evaluate(() => { MDG_AUDIO_DATA.tracks.calm.src = 'data:audio/mpeg;base64,AAAA'; });
  await p3.mouse.click(5, 5);
  await p3.evaluate(() => MDG_AUDIO.play('calm'));
  await p3.waitForTimeout(800);
  api.badData = { cur: await p3.evaluate(() => MDG_AUDIO.current()), errors: e3 };

  await browser.close();
  for (const id of Object.keys(dec)) if (id !== '_sfx') {
    for (const k of ['seam', 'seamR', 'head', 'ext', 'raw']) {
      fs.writeFileSync(path.join(REN, `br_${id}_${k}.f32`), Buffer.from(dec[id][k], 'base64'));
      delete dec[id][k];
    }
  }
  fs.writeFileSync(path.join(REN, 'browser_check.json'), JSON.stringify({ decode: dec, api }, null, 1));
  console.log(JSON.stringify({ decode: dec, api }, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
