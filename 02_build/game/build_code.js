#!/usr/bin/env node
/* 코드만 다시 넣기: 그림·데이터·글꼴 묶음은 이미 만든 index_px.html · director_test.html 것을 그대로 두고 src/px 코드(마지막 <script>)만 바꾼다.
 * 그림 도구(pixtools)가 없는 곳에서도 돌아감. 그림을 고쳤으면 build_dir.js → build_px.js 를 쓸 것.
 * 끝나면 루트 index.html · director.html 로 복사하고, 글자 아틀라스에 없는 글자가 있으면 알려 준다. */
'use strict';
const fs = require('fs'), path = require('path');
const G = __dirname, PXS = path.join(G, 'src', 'px'), DIRD = path.join(PXS, 'director'), ROOT = path.join(G, '..', '..');
const read = f => fs.readFileSync(f, 'utf8');
const guard = s => s.replace(/<\/script/gi, '<\\/script');
const PX = /\['screen\.js'[^\]]*\]/.exec(read(path.join(G, 'build_px.js')))[0].replace(/'/g, '"');
const px = JSON.parse(PX).map(f => read(path.join(PXS, f))).join('\n');
const scenes = fs.readdirSync(path.join(DIRD, 'scenes')).filter(f => /\.js$/.test(f)).sort().map(f => read(path.join(DIRD, 'scenes', f)));
const dirJs = [read(path.join(DIRD, 'director.js'))].concat(scenes).join('\n');
function put(file, code, out) {
  const h = read(file); const a = h.lastIndexOf('<script>') + 8, b = h.lastIndexOf('</script>');
  const n = h.slice(0, a) + code + h.slice(b); fs.writeFileSync(file, n); fs.copyFileSync(file, path.join(ROOT, out)); return h === n;
}
const same = put(path.join(G, 'index_px.html'), guard(px + '\n' + dirJs), 'index.html');
// 연출 시범판: director.js 와 장면만 같은 자리에서 바꿈
const df = path.join(G, 'director_test.html'); let d = read(df); const d0 = d;
const kitJs = ['screen.js', 'kit.js'].map(f => read(path.join(PXS, f))).join('\n') + '\n'; const from = d.lastIndexOf('<script>') + 8; // 화면 계층(screen·kit)도 함께 새로 넣음
if (d.slice(from, from + 4000).indexOf(kitJs.split('\n')[0]) < 0) throw new Error('director_test.html: 코드 자리를 못 찾음');
 const harness = read(path.join(DIRD, 'test_harness.js')).split('\n')[0]; const to = d.indexOf(harness, from);
if (from > 0 && to > from) { d = d.slice(0, from) + guard(kitJs + dirJs) + '\n' + d.slice(to); fs.writeFileSync(df, d); fs.copyFileSync(df, path.join(ROOT, 'director.html')); } else console.warn('director_test.html: 코드 자리를 못 찾음');
const tab = JSON.parse(read(path.join(G, 'tools', 'glyphs.json'))); const have = tab.R || tab.tab.R; const miss = new Set();
for (const m of px.matchAll(/'((?:[^'\\\n]|\\.)*[가-힣](?:[^'\\\n]|\\.)*)'/g)) for (const ch of m[1]) if (!have[ch] && ch > ' ') miss.add(ch);
console.log('index_px.html', same ? '(바뀐 것 없음)' : '갱신', '| director_test.html', d === d0 ? '(바뀐 것 없음)' : '갱신', '| 없는 글자:', [...miss].join('') || '없음');
