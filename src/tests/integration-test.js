const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const elems=new Map(),storage=new Map(),pending=[];
function ctx(){let c={createLinearGradient:()=>({addColorStop(){}}),measureText:()=>({width:30})};return new Proxy(c,{get(t,k){if(k in t)return t[k];return ()=>{};},set(t,k,v){t[k]=v;return true;}})}
function el(id){if(elems.has(id))return elems.get(id);const o={id,style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false;}},children:[],innerHTML:'',textContent:'',width:320,height:480,naturalWidth:320,naturalHeight:480,lastChild:{textContent:''},onclick:null,
 querySelector(s){return el(s)},querySelectorAll(){return[]},addEventListener(){},appendChild(){},remove(){},getContext(){return ctx()},getBoundingClientRect(){return {width:390,height:600,left:0,top:0,bottom:600}},setAttribute(){},click(){this.onclick?.()},offsetWidth:10};elems.set(id,o);return o;}
const document={hidden:false,querySelector:el,querySelectorAll:()=>[],addEventListener(){},head:el('head'),createElement:s=>el(s+Math.random())};
const sandbox={document,window:{devicePixelRatio:1,addEventListener(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},navigator:{},performance:{now:()=>Date.now()},requestAnimationFrame:()=>0,setTimeout:(f,d)=>{pending.push(f);return pending.length},clearTimeout(){},setInterval:()=>0,clearInterval(){},Image:class{constructor(){this.width=100;this.height=100;this.naturalWidth=100;this.naturalHeight=100}},console,Math,Date};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,'../source/core.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../source/game.js'),'utf8'),sandbox);
const E=s=>vm.runInContext(s,sandbox);
E('for(const k of Object.keys(A)){IM[k]={width:100,height:100,naturalWidth:100,naturalHeight:100}};S.set.music=0;S.set.sound=0;S.set.vib=0');
const out=[];
function check(name,code){try{let result=E(code);assert.equal(result,true,name);out.push('PASS '+name);}catch(e){out.push('FAIL '+name+' '+e.stack);process.exitCode=1;}}
check('dificil default and curated onboarding','S.set.diff==="dificil"&&[1,2,3,15].every(n=>makeLevel(n).seed==="C"+n)');
check('launch has independent level save','startGame("level");G.lv.seed==="C1"&&S.rounds.level.snap.s.left===G.s.left');
check('exact undo after legal move',`(()=>{const before=encodeState(G.s),old=S.inv.undo;tapArrow(G.lv.solution[0]);if(G.s.left>=before.left)return false;return restoreUndo()&&JSON.stringify(encodeState(G.s))===JSON.stringify(before)&&S.inv.undo===old-1&&G.usedHelp;})()`);
check('exact undo after crash',`(()=>{const i=G.lv.arrows.find(a=>!canExit(G.lv,G.s,a.id)?.ok).id;const h=G.hearts;tapArrow(i);return G.hearts===h-1&&restoreUndo()&&G.hearts===h;})()`);
check('mode switch preserves campaign',`(()=>{const v=JSON.stringify(S.rounds.level.snap.s);G=null;startGame("zen");return !!S.rounds.zen&&!!S.rounds.level&&resumeActive("level")&&JSON.stringify(encodeState(G.s))===v;})()`);
check('undo preserves coins and inventory from a different mode',`(()=>{S=clone(DEF);startGame("level");tapArrow(G.lv.solution[0]);const base=S.coins;G=null;startGame("zen");S.coins+=77;S.inv.hint+=2;persistRound();resumeActive("level");return restoreUndo()&&S.coins===base+77&&S.inv.hint===5;})()`);
check('exact typed-array and gate serialization',`(()=>{let l=makeLevel(120),s=newState(l);doExit(l,s,l.solution[0]);let l2=decodeLevel(encodeLevel(l)),s2=decodeState(encodeState(s));return JSON.stringify(freeMoves(l,s))===JSON.stringify(freeMoves(l2,s2))&&l2.gates instanceof Set;})()`);
check('clear wins pays once',`(()=>{S=clone(DEF);startGame("level");while(G.s.left){tapArrow(solve(G.lv,G.s)[0]);}const before=S.coins;winLevel();return S.level===2&&S.coins===before&&!S.rounds.level;})()`);
check('first mural finishes in 8 levels',`muralInfo(1).count===0&&muralInfo(8).count===14&&muralInfo(9).base===1&&muralInfo(9).count===0&&muralInfo(25).base===2`);
check('daily date and once-only reward',`(()=>{const d="2026-12-01";S=clone(DEF);startGame("daily",null,d);while(G.s.left){tapArrow(solve(G.lv,G.s)[0]);}const first=S.coins;startGame("daily",null,d);while(G.s.left){tapArrow(solve(G.lv,G.s)[0]);}return S.daily[d]>0&&S.coins===first;})()`);
check('bonus challenge paid and stored',`(()=>{S=clone(DEF);S.level=15;startGame("level");while(G.s.left){tapArrow(solve(G.lv,G.s)[0]);}return S.bonusWins===1&&S.medals[15]==="clean"&&S.level===16;})()`);
check('wardrobe has accessible real selections','Object.keys(PALETTES).length===5&&S.skins.classic===1');
check('fog first tap is free',`(()=>{S=clone(DEF);S.level=100;startGame("level");const id=[...G.fog.keys()][0],h=G.hearts,n=G.s.left;if(id===undefined)return false;tapArrow(id);return G.hearts===h&&G.s.left===n&&!G.fog.has(id);})()`);
check('rotate blocked board recovery',`(()=>{for(let n=30;n<260;n++){let l=makeLevel(n);if(!l.rotIds.length)continue;for(let seed=0;seed<6;seed++){S=clone(DEF);S.level=n;startGame("level",l);const r=mulberry32(n*123+seed);while(G.s.left&&!G.over){const f=freeMoves(l,G.s);if(!f.length)return !!G.rewind&&restoreUndo(true)&&freeMoves(l,G.s).length>0;tapArrow(f[(r()*f.length)|0]);}}}return false;})()`);
console.log(out.join('\n'));console.log('RESULT',out.filter(x=>x.startsWith('PASS')).length+'/'+out.length);
