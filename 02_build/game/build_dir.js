#!/usr/bin/env node
/* 연출 엔진(director) 단독 시험 페이지 director_test.html 만들기 — 본 게임 빌드(build_px.js)와 따로 돈다.
 * 1) 도트 그리기 스크립트(tools/draw_dir_*.py) → assets_src/dir/*.png + json  (--no-draw 면 건너뜀)
 * 2) 그림 묶기: sheet.py atlas → tools/dir_atlas.{png,json,js}
 * 3) 글자: glyph_atlas.py(장면 대사 글자 + KS 2350자) → tools/dir_glyphs.*  (본 게임 tools/glyphs.* 는 건드리지 않음)
 * 4) 화면 계층은 본 게임 것을 읽기만: src/px/screen.js·kit.js (+ 소리 src/audio/audio*.js)
 * 열기: director_test.html (#auto = 바로 재생, #scene=dir.shop_enter, #adult, #mute) */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const G = __dirname, PXS = path.join(G, 'src', 'px'), DIR = path.join(PXS, 'director'), AS = path.join(G, 'assets_src', 'dir');
if (process.argv.indexOf('--no-draw') < 0) ['draw_dir_kids.py', 'draw_dir_adults.py', 'draw_dir_adults_young.py', 'draw_dir_fx.py', 'draw_dir_bg.py', 'draw_dir_bg2.py', 'draw_dir_ch1.py', 'draw_dir_cut5.py', 'draw_dir_b34.py', 'draw_dir_b34a.py', 'draw_dir_b45.py', 'draw_dir_open.py', 'draw_dir_adult2.py', 'draw_dir_end.py', 'draw_dir_cut123a.py', 'draw_dir_side.py'].forEach(f => cp.execFileSync('python3', [path.join(G, 'tools', f)], { stdio: 'inherit' }));
const pngs = fs.readdirSync(AS).filter(f => /\.png$/.test(f) && !/_x4|^preview/.test(f)).map(f => path.join(AS, f));
const atlasOut = path.join(G, 'tools', 'dir_atlas');
cp.execFileSync('python3', ['/home/claude/pixtools/sheet.py', 'atlas', atlasOut].concat(pngs), { stdio: 'inherit' });
const rd = f => JSON.parse(fs.readFileSync(path.join(AS, f), 'utf8'));
const atlasPng = fs.readFileSync(atlasOut + '.png').toString('base64');
const assets = { img: 'data:image/png;base64,' + atlasPng, frames: JSON.parse(fs.readFileSync(atlasOut + '.json', 'utf8')), sheets: { hero: rd('hero.json'), jaemin: rd('jaemin.json'), seoyun: rd('seoyun.json'), owner: rd('owner.json'), mom: rd('mom.json'), no: rd('no.json'), hero_d: rd('hero_d.json'), hero_a: rd('hero_a.json'), hero_a_hat: rd('hero_a_hat.json'), hero_ah: rd('hero_ah.json'), jaemin_a: rd('jaemin_a.json'), seoyun_a: rd('seoyun_a.json'), hero_a_bed: rd('hero_a_bed.json'), soeun: rd('soeun.json'), hero_in: rd('hero_in.json'), siwoo: rd('siwoo.json'), ocj: rd('ocj.json'), yoon: rd('yoon.json'), jaemin_b: rd('jaemin_b.json'), fx: rd('fx.json') }, bgs: rd('bgs.json') };
const scenes = fs.readdirSync(path.join(DIR, 'scenes')).filter(f => /\.js$/.test(f)).map(f => path.join(DIR, 'scenes', f));
const gOut = path.join(G, 'tools', 'dir_glyphs');
cp.execFileSync('python3', [path.join(G, 'tools', 'glyph_atlas.py'), gOut, path.join(DIR, 'director.js'), path.join(DIR, 'test_harness.js')].concat(scenes), { stdio: 'inherit' });
const glyphs = 'window.GLYPHS = {img: "data:image/png;base64,' + fs.readFileSync(gOut + '.png').toString('base64') + '", tab: ' + fs.readFileSync(gOut + '.json', 'utf8') + '};';
const guard = s => s.replace(/<\/script/gi, '<\\/script');
const AUD = path.join(G, 'src', 'audio'); const aud = f => fs.existsSync(path.join(AUD, f)) ? guard(fs.readFileSync(path.join(AUD, f), 'utf8')) : '';
const js = [path.join(PXS, 'screen.js'), path.join(PXS, 'kit.js'), path.join(DIR, 'director.js')].concat(scenes).concat([path.join(DIR, 'test_harness.js')]).map(f => fs.readFileSync(f, 'utf8')).join('\n');
const html = fs.readFileSync(path.join(DIR, 'test_shell.html'), 'utf8')
  .replace('/*ASSETS*/', () => 'window.DIR_ASSETS = ' + JSON.stringify(assets) + ';\n' + 'window.DIR_SFX = ' + JSON.stringify(dirSfx()) + ';\n' + glyphs)
  .replace('/*AUDIO_DATA*/', () => aud('audio_data.js'))
  .replace('/*AUDIO*/', () => aud('audio.js'))
  .replace('/*JS*/', () => guard(js));
fs.writeFileSync(path.join(G, 'director_test.html.tmp'), html); fs.renameSync(path.join(G, 'director_test.html.tmp'), path.join(G, 'director_test.html'));
console.log('director_test.html', (html.length / 1024).toFixed(1) + 'KB', '그림', pngs.length + '장');

// BAZE(ElevenLabs)로 만든 효과음 mp3 → base64 (scenes/peak*.js 의 D.SMP 가 재생)
function dirSfx() { const d = require('path').join(__dirname, 'src', 'px', 'director', 'sfx'); const o = {}; if (require('fs').existsSync(d)) require('fs').readdirSync(d).filter(f => /\.mp3$/.test(f)).forEach(f => { o[f.replace(/\.mp3$/, '')] = require('fs').readFileSync(require('path').join(d, f)).toString('base64'); }); return o; }
