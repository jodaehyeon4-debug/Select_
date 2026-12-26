#!/usr/bin/env node
/* 픽셀판 index_px.html 만들기(v4 액자 구조, 1장 전체). 대본 = text/ch1_v4.json.
 * 데이터는 build.js 가 만든 index.html 의 game-data 를 그대로 가져온다(데이터 합치기 규칙을 한 곳에만 둠).
 * 그림: 02_build/images/px/{bg_platform_dusk,dalbi_face}.png + px/field/*.png → sheet.py atlas
 * 글꼴: src/px/galmuri.css (pixtools/fontpack.py --ks) */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const G = __dirname, SRC = path.join(G, 'src'), PXS = path.join(SRC, 'px'), IMG = path.join(G, '..', 'images', 'px');
cp.execFileSync('node', [path.join(G, 'build.js')], { stdio: 'inherit' });
const idx = fs.readFileSync(path.join(G, 'index.html'), 'utf8');
const m = idx.match(/<script type="application\/json" id="game-data">([\s\S]*?)<\/script>/);
// 대본(v4): text/ch1_v4.json(tools/parse_script.py 가 만듦) → window.SCRIPT_V4
const SCP = path.join(G, '..', 'text', 'ch1_v4.json');
try { cp.execFileSync('python3', [path.join(G, 'tools', 'parse_script.py')], { stdio: 'inherit' }); } catch (e) { console.warn('대본 변환 실패:', e.message); }
// 12/01: 도트 글꼴에 한자가 없어 네모로 깨짐 → 괄호 속 한자 표기((親親爲大)·(正)·(權))는 화면 글에서 뺌
const noHanja = t => t.replace(/\s?\((?:[\u4e00-\u9fff]+\s*)+\)/g, '').replace(/\(([\u4e00-\u9fff]+),\s*/g, '(');
const script = noHanja(fs.existsSync(SCP) ? fs.readFileSync(SCP, 'utf8') : '{}');
// 컷신(v5): text/cuts_v5.json → window.CUTS(src/px/cut.js 가 재생). 컷신 그림: images/px/cut/*.png → 아틀라스 같은 이름
const CUP = path.join(G, '..', 'text', 'cuts_v5.json'); const cuts = fs.existsSync(CUP) ? fs.readFileSync(CUP, 'utf8') : '{}';
// 데이터: 대본이 대신하는 옛 글 키(도입·장 열기·결과 장면·동승·간이역·콜백·나눔 질문)는 빼고, 남은 글의 옛 이름도 화면에 안 나가게
const OLD = /또르|달비|한지수|한 반장/;
let data = noHanja(m ? m[1] : '');
try {
  const dj = JSON.parse(data); const tx = dj.texts || {};
  Object.keys(tx).forEach(k => { if (/^(intro|open|scene|ride|station|cb|teacher|ending|regrab)\./.test(k) || OLD.test(tx[k])) delete tx[k]; });
  (dj.modules || []).forEach(md => { if (OLD.test(md.text || '')) md.text = ''; });
  data = JSON.stringify(dj).replace(/<\//g, '<\\/').replace(/또르/g, '5호 광차').replace(/달비|한지수/g, '노진수').replace(/한 반장/g, '노 소장');
} catch (e) { console.warn('데이터 정리 실패:', e.message); }
const field = ['tok_worker1_idle4', 'tok_worker2_idle4', 'dalbi_field_idle4', 'apprentice_idle4', 'lever', 'ttor_top_v3', 'horizon_ch1', 'tok_worker1', 'tok_worker2', 'dalbi_field'].map(n => path.join(IMG, 'field', n + '.png'));
// 철학자 얼굴(있는 것만): px/phil/<id>.png → 아틀라스 이름 phil_<id>
try { cp.execFileSync('python3', [path.join(G, 'tools', 'make_phil.py')], { stdio: 'inherit' }); } catch (e) { console.warn('철학자 얼굴 변환 건너뜀:', e.message); }
const PHD = path.join(IMG, 'phil_face'), STG = path.join(G, 'tools', 'atlas_in'); fs.mkdirSync(STG, { recursive: true });
fs.readdirSync(STG).forEach(f => fs.unlinkSync(path.join(STG, f)));
const phil = (fs.existsSync(PHD) ? fs.readdirSync(PHD) : []).filter(f => /^[a-z_]+\.png$/.test(f) && !/_dense|_x4/.test(f)).map(f => { const d = path.join(STG, 'phil_' + f); fs.copyFileSync(path.join(PHD, f), d); return d; });
console.log('철학자 얼굴:', phil.map(f => path.basename(f, '.png')).join(', ') || '없음');
// v3 옆모습 그림(tools/side_assets.py 가 만든 것, 있는 것만): 배경 3겹·손수레 4칸·사람 숨쉬기 4칸·육교·대합실
const SIDE = path.join(IMG, 'side');
// 인물은 축척 통일판(s_*: 어른 36·어린이 29·노인 34칸, tools/side_assets.py fit), 손수레도 기관사 키 36에 맞춘 판(_s)
const sideNames = ['npc_no_idle2', 'npc_soeun_idle2', 'npc_seoyun_idle2', 'npc_granny_idle2', 'npc_siwoo_idle2', 'st4_sky', 'st4_main', 'signal3', 'sj_sky', 'sj_main', 'jr_sky', 'jr_main', 'v4_sky', 'v4_hills', 'v4_meadow', 'v4_footbridge', 'v4_room', 'v2_handcar4', 'v2_handcar_empty', 'v2_driver', 'pr_halt', 'pr_wall', 'pr_window', 'pr_court', 'pr_clinic', 'pr_buffer', 'pr_lever3']
  .concat(['w1', 'w2', 'jisu', 'v_basket', 'v_cane', 'v_ball', 'v_apron', 'v_pack', 'p_doctor', 'p_judge', 'p_nurse', 'p_master'].map(n => 'v2_' + n + '_idle4'));
const side = sideNames.map(n => path.join(SIDE, n + '.png')).filter(f => fs.existsSync(f));
console.log('옆모습 그림:', side.length + '/' + sideNames.length);
try { cp.execFileSync('python3', [path.join(G, 'tools', 'face_crop.py')], { stdio: 'ignore' }); } catch (e) { console.warn('얼굴 자르기 검사 실패:', e.message); }
const faceCrop = fs.existsSync(path.join(G, 'tools', 'face_crop.json')) ? fs.readFileSync(path.join(G, 'tools', 'face_crop.json'), 'utf8') : '{}';
const sideInfo = fs.existsSync(path.join(SIDE, 'side_info.json')) ? fs.readFileSync(path.join(SIDE, 'side_info.json'), 'utf8') : '{}';
// 논쟁 표정 초상(있는 것만): px/phil_argue/<id>.png → arg_<id>
const ARG = path.join(IMG, 'phil_argue'); const arg = (fs.existsSync(ARG) ? fs.readdirSync(ARG) : []).filter(f => /^[a-z_]+\.png$/.test(f)).map(f => { const d = path.join(STG, 'arg_' + f); fs.copyFileSync(path.join(ARG, f), d); return d; });
console.log('논쟁 초상:', arg.length);
// 현실 장면 그림(있는 것만): images/px/real/bg_real_*.png → 같은 이름. 없으면 real.js 코드 자리그림
const REALD = path.join(IMG, 'real'); const realBg = (fs.existsSync(REALD) ? fs.readdirSync(REALD) : []).filter(f => /^bg_real_[a-z_]+\.png$/.test(f)).map(f => path.join(REALD, f));
console.log('현실 배경 그림:', realBg.map(f => path.basename(f, '.png')).join(', ') || '없음(자리그림)');
const CUTD = path.join(IMG, 'cut'); const cutImg = (fs.existsSync(CUTD) ? fs.readdirSync(CUTD) : []).filter(f => /^[a-z0-9_]+\.png$/.test(f)).map(f => path.join(CUTD, f));
console.log('컷신 그림:', cutImg.length);
// v5 얼굴창(images/px/face/face_<키>.png, 40×40 자리 얼굴 — tools/npc_assets.py. Argon 얼굴이 오면 같은 이름으로)
const FACED = path.join(IMG, 'face'); const faces = (fs.existsSync(FACED) ? fs.readdirSync(FACED) : []).filter(f => /^face_[a-z_]+\.png$/.test(f)).map(f => path.join(FACED, f));
console.log('얼굴창:', faces.length);
const files = [path.join(IMG, 'bg_platform_dusk.png')].concat(faces).concat(field).concat(phil).concat(side).concat(arg).concat(realBg).concat(cutImg);
const atlasOut = path.join(G, 'tools', 'atlas_px');
// v5.4 2·3장 실내 무대 그림(tools/bake_room.py → tools/room_assets.js = window.ROOM_ASSETS)
try { cp.execFileSync('python3', [path.join(G, 'tools', 'bake_room.py')], { stdio: 'inherit' }); } catch (e) { console.warn('실내 무대 굽기 실패:', e.message); }
const roomJs = fs.existsSync(path.join(G, 'tools', 'room_assets.js')) ? fs.readFileSync(path.join(G, 'tools', 'room_assets.js'), 'utf8') : '';
cp.execFileSync('python3', ['/home/claude/pixtools/sheet.py', 'atlas', atlasOut].concat(files), { stdio: 'inherit' });
// 글자 아틀라스(빌드 때, 기기마다 같은 모양): 데이터·화면 문구의 모든 글자 + KS 한글 2350자
cp.execFileSync('python3', [path.join(G, 'tools', 'glyph_atlas.py'), path.join(G, 'tools', 'glyphs'), path.join(G, 'index.html'), path.join(G, '..', 'data', 'stats_research.json'), SCP, CUP].concat(['strings.js', 'flow.js', 'kit.js', 'real.js', 'cut.js', 'side45.js', 'sets5.js', 'life.js', 'side_room.js', 'tutorial.js', 'book.js'].map(f => path.join(PXS, f))).concat([path.join(PXS, 'director', 'director.js')]).concat(fs.readdirSync(path.join(PXS, 'director', 'scenes')).filter(f => /\.js$/.test(f)).map(f => path.join(PXS, 'director', 'scenes', f))), { stdio: 'inherit' });
const glyphs = 'window.GLYPHS = {img: "data:image/png;base64,' + fs.readFileSync(path.join(G, 'tools', 'glyphs.png')).toString('base64') + '", tab: ' + fs.readFileSync(path.join(G, 'tools', 'glyphs.json'), 'utf8') + '};';
const SRP = path.join(G, '..', 'data', 'stats_research.json'); const statsR = (fs.existsSync(SRP) ? fs.readFileSync(SRP, 'utf8') : '{}').replace(/\(어린이판은 '또르'\)/g, '').replace(/또르/g, '5호 광차');
const guard = s => s.replace(/<\/script/gi, '<\\/script');
// 소리(있으면): src/audio/*.js 를 화면 계층보다 먼저 넣음 → window.MDG_AUDIO
const AUD = path.join(SRC, 'audio'); const audioFile = f => fs.existsSync(path.join(AUD, f)) ? guard(fs.readFileSync(path.join(AUD, f), 'utf8')) : ''; // 소리 없는 빌드도 돌게
const px = ['screen.js', 'strings.js', 'kit.js', 'stage.js', 'side.js', 'side45.js', 'sets5.js', 'life.js', 'side_room.js', 'real.js', 'cut.js', 'tutorial.js', 'flow.js', 'book.js'].map(f => fs.readFileSync(path.join(PXS, f), 'utf8')).join('\n');
// v5.3 연출 장면(Director): build_dir.js 가 만든 그림 묶음(tools/dir_atlas.*, assets_src/dir/*.json)을 그대로 읽어 넣음 — 그림을 고쳤으면 먼저 node build_dir.js
const DIRD = path.join(PXS, 'director'), DAS = path.join(G, 'assets_src', 'dir');
const dirScenes = fs.readdirSync(path.join(DIRD, 'scenes')).filter(f => /\.js$/.test(f)).sort().map(f => path.join(DIRD, 'scenes', f));
const drd = f => JSON.parse(fs.readFileSync(path.join(DAS, f), 'utf8'));
const dirAssets = { img: 'data:image/png;base64,' + fs.readFileSync(path.join(G, 'tools', 'dir_atlas.png')).toString('base64'), frames: JSON.parse(fs.readFileSync(path.join(G, 'tools', 'dir_atlas.json'), 'utf8')), sheets: {}, bgs: drd('bgs.json') };
['hero', 'jaemin', 'seoyun', 'owner', 'mom', 'no', 'hero_d', 'hero_a', 'hero_a_hat', 'hero_ah', 'jaemin_a', 'seoyun_a', 'hero_a_bed', 'soeun', 'hero_in', 'siwoo', 'ocj', 'yoon', 'jaemin_b', 'fx'].forEach(n => { dirAssets.sheets[n] = drd(n + '.json'); });
const dirJs = [path.join(DIRD, 'director.js')].concat(dirScenes).map(f => fs.readFileSync(f, 'utf8')).join('\n');
const html = fs.readFileSync(path.join(PXS, 'shell_px.html'), 'utf8')
  .replace('/*FONT*/', () => fs.readFileSync(path.join(PXS, 'galmuri.css'), 'utf8'))
  .replace('/*DATA*/', () => data)
  .replace('/*CORE*/', () => guard(fs.readFileSync(path.join(SRC, 'core.js'), 'utf8')))
  .replace('/*ATLAS*/', () => guard(fs.readFileSync(atlasOut + '.js', 'utf8')) + '\nwindow.SIDE_INFO = ' + sideInfo + ';\nwindow.FACE_CROP = ' + faceCrop + ';\nwindow.STATS_RESEARCH = ' + statsR + ';\nwindow.SCRIPT_V4 = ' + script + ';\nwindow.CUTS = ' + cuts + ';\nwindow.DIR_ASSETS = ' + JSON.stringify(dirAssets) + ';\n' + 'window.DIR_SFX = ' + JSON.stringify(dirSfx()) + ';\n' + roomJs + glyphs)
  .replace('/*AUDIO_DATA*/', () => audioFile('audio_data.js'))
  .replace('/*AUDIO*/', () => audioFile('audio.js'))
  .replace('/*PX*/', () => guard(px + '\n' + dirJs));
fs.writeFileSync(path.join(G, 'index_px.html.tmp'), html); fs.renameSync(path.join(G, 'index_px.html.tmp'), path.join(G, 'index_px.html')); // 시험 중에 읽혀도 반쯤 쓴 파일이 안 보이게
console.log('index_px.html', (html.length / 1024).toFixed(1) + 'KB');

// BAZE(ElevenLabs)로 만든 효과음 mp3 → base64 (scenes/peak*.js 의 D.SMP 가 재생)
function dirSfx() { const d = require('path').join(__dirname, 'src', 'px', 'director', 'sfx'); const o = {}; if (require('fs').existsSync(d)) require('fs').readdirSync(d).filter(f => /\.mp3$/.test(f)).forEach(f => { o[f.replace(/\.mp3$/, '')] = require('fs').readFileSync(require('path').join(d, f)).toString('base64'); }); return o; }
