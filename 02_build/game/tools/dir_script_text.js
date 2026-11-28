// 연출 장면의 대사 글 모으기 → JSON {sceneId: [글...]}
const fs=require('fs'),path=require('path');
const G='/home/claude/pipeline/moral-dilemma/02_build/game/src/px/director';
const stub=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:(k==='then'?undefined:stub()),apply:()=>stub(),construct:()=>stub()});
global.window={PX:stub(),Director:{scenes:{}}};global.document=stub();global.PX=window.PX;
const vm=require('vm');
const files=fs.readdirSync(G+'/scenes').filter(f=>f.endsWith('.js'));
for(const f of files){try{vm.runInThisContext(fs.readFileSync(G+'/scenes/'+f,'utf8'),{filename:f});}catch(e){console.error('load',f,e.message);}}
const D=window.Director;const out={};
const w11=process.argv[2]||'A';
function walk(b,acc){if(!b)return;if(Array.isArray(b)){b.forEach(x=>walk(x,acc));return;}
 if(typeof b!=='object')return;
 if(b.say){const s=b.say;const t=typeof s==='string'?s:s.text;if(t)acc.push(t);}
 if(b.cases)Object.values(b.cases).forEach(x=>walk(x,acc));
 if(b.choice&&b.choice.prompt)acc.push('[고르기]'+b.choice.prompt);
}
for(const id of Object.keys(D.scenes)){const def=D.scenes[id];let sc;
 try{sc=typeof def==='function'?def({mode:(process.argv[3]||(/@adult/.test(id)?'adult':'kid')),nick:'별명',vars:{'w1-1':w11}}):def;}catch(e){out[id]=['ERR '+e.message];continue;}
 const acc=[];walk(sc.beats,acc);out[id]=acc;}
fs.writeFileSync('/tmp/dirtext_'+w11+(process.argv[3]?'_'+process.argv[3]:'')+'.json',JSON.stringify(out,null,1));
console.log(Object.keys(out).length,'scenes', Object.entries(out).filter(([k,v])=>v[0]&&v[0].startsWith('ERR')).map(([k,v])=>k+':'+v[0]).join('\n'));
