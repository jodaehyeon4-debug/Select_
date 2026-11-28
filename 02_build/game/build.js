#!/usr/bin/env node
/* 한 파일 index.html 만들기.
 * 데이터 주입: 02_build/data/*.json (chapter1.json 등) + 02_build/text/*.json (Argon 글) 을 합쳐
 *   <script type="application/json" id="game-data"> 안에 넣는다. 없으면 [더미] 데이터로 돈다.
 * 사용: node build.js            (자동 탐색)
 *       node build.js --dummy    (데이터 무시, 더미로)
 */
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, 'src');
const DATA_DIR = path.join(__dirname, '..', 'data');
const TEXT_DIR = path.join(__dirname, '..', 'text');
const rd = f => fs.readFileSync(path.join(SRC, f), 'utf8');

function listJson(dir) { try { return fs.readdirSync(dir).filter(f => /\.json$/i.test(f)).sort().map(f => path.join(dir, f)); } catch (e) { return []; } }
function merge(into, part, src) {
  const arrKeys = ['chapters', 'modules'];
  for (const k of Object.keys(part)) {
    const v = part[k];
    if (k === 'chapters' && Array.isArray(v)) {
      into.chapters = into.chapters || [];
      v.forEach(c => { const i = into.chapters.findIndex(x => +(x.n || x.no || x.chapter) === +(c.n || c.no || c.chapter)); if (i >= 0) into.chapters[i] = Object.assign({}, into.chapters[i], c); else into.chapters.push(c); });
    } else if (k === 'chapter' && v && typeof v === 'object' && !Array.isArray(v)) {
      merge(into, { chapters: [v] }, src);
    } else if (arrKeys.indexOf(k) >= 0 && Array.isArray(v)) {
      into[k] = (into[k] || []).concat(v);
    } else if (Array.isArray(v) && k === 'texts') {
      // Argon 형식 [{id, mode, cond, text}] → cond 가 있으면 modules, 없으면 texts 사전
      into.texts = into.texts || {}; into.modules = into.modules || [];
      v.forEach(m => { if (m.cond || m.slot) into.modules.push(m); else into.texts[m.id + (m.mode && m.mode !== 'both' ? '.' + m.mode : '')] = m.text; });
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      into[k] = Object.assign({}, into[k] || {}, v);
    } else into[k] = v;
  }
  return into;
}
const useDummy = process.argv.indexOf('--dummy') >= 0;
let data = null; const used = [];
if (!useDummy) {
  // 'final'·'다듬' 이 든 글 파일은 초고보다 뒤에 합쳐서 우선하게 한다. *_template.json 은 빈 틀이라 맨 앞
  const rank = f => /template/i.test(f) ? 0 : /final|다듬|polish/i.test(f) ? 2 : 1;
  const files = listJson(DATA_DIR).concat(listJson(TEXT_DIR)).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  files.forEach(f => {
    try {
      const j = JSON.parse(fs.readFileSync(f, 'utf8')); data = data || {};
      const sch = (j && j.schema) || '';
      if (/^mdg-(script|cuts)/.test(sch)) return; // 대본 v4(ch1_v4.json)는 build_px.js 가 따로 넣음
      if (/^mdg-chapter/.test(sch) || (j.ch && j.items && Array.isArray(j.items.kid))) { data.chapterFiles = (data.chapterFiles || []).filter(c => c.ch !== j.ch).concat([j]); if (j.config) data.config = Object.assign({}, data.config || {}, j.config); } // 장 파일의 config(2장 routeThreshold 4 등)도 합침
      else if (/^mdg-facts/.test(sch) || /facts\.json$/.test(f)) data.facts = j;
      else if (/callbacks\.json$/.test(f)) data.callbacks = Array.isArray(j) ? j : (j.callbacks || []);
      else if (Array.isArray(j)) data = merge(data, { modules: j }, f);
      else if (j.modules || j.texts) data = merge(data, j, f);
      else if (j && typeof j === 'object' && Object.values(j).every(v => typeof v === 'string')) data.texts = Object.assign(data.texts || {}, j); // Argon 출력: {키: 글}
      else { console.warn('형식을 몰라 건너뜀:', f); return; }
      used.push(path.relative(path.join(__dirname, '..'), f));
    }
    catch (e) { console.warn('건너뜀(읽기 실패):', f, e.message); }
  });
  if (data && !(data.chapters && data.chapters.length) && !(data.chapterFiles && data.chapterFiles.length)) { console.warn('chapters 가 없어 더미 데이터로 돕니다. (글만 있음)'); data = null; }
}
const json = data ? JSON.stringify(data).replace(/<\//g, '<\\/').replace(new RegExp(String.fromCharCode(0x2028), 'g'), '\\u2028').replace(new RegExp(String.fromCharCode(0x2029), 'g'), '\\u2029') : '';
const guard = s => s.replace(/<\/script/gi, '<\\/script');
let html = rd('shell.html')
  .replace('/*STYLE*/', () => rd('style.css'))
  .replace('/*DATA*/', () => json)
  .replace('/*CORE*/', () => guard(rd('core.js')))
  .replace('/*SKELETON*/', () => guard(rd('plan_skeleton.js')))
  .replace('/*DUMMY*/', () => guard(rd('dummy_data.js')))
  .replace('/*UI*/', () => guard(rd('ui.js')));
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(1) + 'KB', '데이터:', used.length ? used.join(', ') : '[더미]');
