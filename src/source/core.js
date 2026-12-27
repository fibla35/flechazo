
/*CORE-START*/
// ===== Flechazo · núcleo: reglas, generador hacia atrás y resolutor (sin DOM) =====
const DX=[0,1,0,-1], DY=[-1,0,1,0]; // 0 arriba, 1 derecha, 2 abajo, 3 izquierda
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash32(s){s=String(s);let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return h>>>0;}
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=(rng()*(i+1))|0;const t=a[i];a[i]=a[j];a[j]=t;}return a;}

const SHAPES=['heart','star','diamond','house','circle','cross','ring'];
function shapeMask(shape,W,H){
  const m=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=((x+0.5)/W)*2-1, v=((y+0.5)/H)*2-1; let ok=true;
    switch(shape){
      case 'heart':{const X=u*1.22,Y=-v*1.25+0.22;const a=X*X+Y*Y-1;ok=a*a*a-X*X*Y*Y*Y<=0.02&&!(v<-0.6&&Math.abs(u)<0.22);break;}
      case 'diamond':ok=Math.abs(u)+Math.abs(v)<=1.1;break;
      case 'circle':ok=u*u+v*v<=1.12;break;
      case 'ring':{const r=u*u+v*v;ok=r<=1.12&&r>=0.14;break;}
      case 'cross':ok=Math.abs(u)<0.45||Math.abs(v)<0.45;break;
      case 'house':ok=v>-0.2?Math.abs(u)<=0.86:Math.abs(u)<=(v+1.08)*1.05;break;
      case 'star':{const ang=Math.atan2(v,u)+Math.PI/2;const r=Math.hypot(u,v);const k=(Math.cos(5*ang)+1)/2;ok=r<=0.6+0.48*Math.pow(k,1.4);break;}
    }
    m[y*W+x]=ok?1:0;
  }
  return m;
}

// Curva de dificultad por número de nivel (1..∞)
function levelParams(n){
  const rng=mulberry32(hash32('p'+n));
  const boss=n%50===0, hard=!boss&&n%10===0;
  const p={n,boss,hard,shape:'rect',longP:0,maxLen:2,bombs:0,ice:0,portal:false,rot:0,chain:0,lock:0,star:false,mirrors:0,walls:0,fog:0,gates:0,boxes:0,cd:0,intro:null};
  if(n<=10&&n!==8){
    const T=[[4,5,.5],[5,5,.6],[5,6,.64],[5,6,.66],[6,6,.68],[6,7,.7],[6,7,.72],[7,7,.74],[7,8,.74],[7,8,.76]][n-1];
    p.W=T[0];p.H=T[1];p.fill=T[2];
    if(n>=5)p.longP=n===5?.35:.22;
    return p;
  }
  const t=Math.max(0,Math.min(1,(n-10)/500)), saw=(n%10)/10;
  let W=7+Math.round(t*4+saw*0.5), H=W+1+Math.round(t*3);
  if(hard){W+=1;H+=1;} if(boss){W+=1;H+=2;}
  p.fill=Math.min(0.9,0.7+0.14*t+0.03*saw+(hard?0.03:0)+(boss?0.05:0));
  p.longP=Math.min(0.5,0.2+0.3*t); p.maxLen=t>0.3?4:3;
  if(n===15||(n>20&&n%7===3)){p.shape=n===15?'heart':SHAPES[(rng()*SHAPES.length)|0];W+=1;H+=1;}
  p.W=Math.min(12,W);p.H=Math.min(15,H);
  const intro={8:'bomb',12:'ice',20:'portal',30:'rot',40:'mirror',55:'chain',65:'lock',75:'star',90:'walls',100:'fog',120:'gates',140:'boxes',160:'cd'}[n];
  if(intro){p.intro=intro;if(n===8){p.W=6;p.H=7;p.fill=.68;p.longP=.22;}else if(n===12){p.W=7;p.H=8;p.fill=.70;}if(intro==='bomb')p.bombs=2;if(intro==='ice')p.ice=3;if(intro==='portal')p.portal=true;if(intro==='rot')p.rot=1;
    if(intro==='chain')p.chain=1;if(intro==='lock')p.lock=1;if(intro==='star')p.star=true;if(intro==='mirror')p.mirrors=2;
    if(intro==='walls')p.walls=3;if(intro==='fog')p.fog=4;if(intro==='gates')p.gates=1;if(intro==='boxes')p.boxes=2;if(intro==='cd')p.cd=1;return p;}
  if(n>8&&rng()<0.35)p.bombs=1+(rng()<0.3?1:0);
  if(n>12&&rng()<0.4)p.ice=1+((rng()*(2+t*4))|0);
  if(n>20&&rng()<0.25)p.portal=true;
  if(n>30&&rng()<0.3)p.rot=1+(rng()<0.25+t*0.3?1:0);
  if(n>55&&rng()<0.25)p.chain=1+(rng()<0.25?1:0);
  if(n>65&&rng()<0.22)p.lock=1;
  if(n>75&&rng()<0.2)p.star=true;
  if(n>40&&rng()<0.25)p.mirrors=1+((rng()*2)|0);
  if(n>90&&rng()<0.3)p.walls=2+((rng()*3)|0);
  if(n>100&&rng()<0.3)p.fog=2+((rng()*4)|0);
  if(n>120&&rng()<0.22)p.gates=1+(rng()<.3?1:0);
  if(n>140&&rng()<0.25)p.boxes=1+(rng()<.4?1:0);
  if(n>160&&rng()<0.22)p.cd=1+(rng()<.25?1:0);
  if(boss&&n>8)p.bombs=Math.max(p.bombs,1);
  // equilibrio: como mucho 3 tipos de elementos especiales a la vez
  const kinds=['bombs','ice','portal','rot','chain','lock','star','mirrors','walls','fog','gates','boxes','cd'].filter(k=>p[k]);
  if(kinds.length>3){shuffle(kinds,rng);for(const k of kinds.slice(3))p[k]=k==='portal'||k==='star'?false:0;}
  return p;
}
function dailyParams(ds){
  const r=mulberry32(hash32('dp'+ds)), t=0.3+r()*0.35;
  const W=7+((r()*2.5)|0), H=W+1+((r()*2)|0);
  const p={n:0,daily:true,W:Math.min(10,W),H:Math.min(12,H),fill:0.78+0.1*t,longP:0.35,maxLen:3,
    shape:r()<0.3?SHAPES[(r()*SHAPES.length)|0]:'rect',bombs:0,ice:0,portal:false,rot:0,chain:0,lock:0,star:false,mirrors:0};
  if(p.shape!=='rect'){p.W=Math.min(10,p.W+1);p.H=Math.min(12,p.H+1);}
  const k=(r()*11)|0;
  if(k===8)p.walls=3;if(k===9)p.gates=1;if(k===10){p.boxes=2;p.fog=3;}
  if(k===0)p.bombs=2;if(k===1)p.ice=3;if(k===2)p.portal=true;if(k===3)p.rot=2;if(k===4)p.chain=2;if(k===5)p.lock=1;if(k===6)p.mirrors=2;if(k===7){p.star=true;p.ice=2;}
  if(r()<0.4)p.bombs+=1;
  return p;
}
function zenParams(seed){
  const r=mulberry32(hash32('zp'+seed)), W=5+((r()*4)|0);
  const p={n:0,zen:true,W,H:Math.min(12,W+((r()*3)|0)),fill:0.7+r()*0.15,longP:0.3,maxLen:3,
    shape:r()<0.3?SHAPES[(r()*SHAPES.length)|0]:'rect',bombs:0,ice:0,portal:false,rot:0,chain:0,lock:0,star:false,mirrors:0};
  if(p.shape!=='rect'){p.W++;p.H++;}
  return p;
}

function buildPM(N,portal){const pm=new Int16Array(N).fill(-1);if(portal){pm[portal[0]]=portal[1];pm[portal[1]]=portal[0];}return pm;}

// Recorre el camino desde la cabeza. pts: casillas recorridas (-1 = salto de portal)
const MIR=[[1,0,3,2],[3,2,1,0]]; // espejo '/' y '\'
const exitKey=(W,H,x,y)=>y<0?'T'+x:y>=H?'B'+x:x<0?'L'+y:'R'+y;
function trace(W,H,pm,mm,occ,h,d,ext){
  let x=h%W,y=(h/W)|0,jumps=0,bounces=0;const pts=[];
  for(let g=0;g<300;g++){
    x+=DX[d];y+=DY[d];
    if(x<0||y<0||x>=W||y>=H){const key=exitKey(W,H,x,y);if(ext&&ext.gates&&!ext.gOpen&&ext.gates.has(key))return{ok:false,blocker:-3,gate:key,pts,jumps,bounces};return{ok:true,pts,jumps,bounces,dir:d,exit:key};}
    const i=y*W+x;
    if(pm[i]>=0){pts.push(i);if(++jumps>2)return{ok:false,blocker:-1,pts,jumps,bounces};const j=pm[i];pts.push(-1,j);x=j%W;y=(j/W)|0;continue;}
    if(mm&&mm[i]>=0){pts.push(i);d=MIR[mm[i]][d];if(++bounces>8)return{ok:false,blocker:-1,pts,jumps,bounces};continue;}
    if(ext&&ext.wm[i]>=0&&ext.wh[ext.wm[i]]>0)return{ok:false,blocker:-2,wall:ext.wm[i],pts,jumps,bounces};
    if(occ[i]>=0)return{ok:false,blocker:occ[i],pts,jumps,bounces};
    pts.push(i);
  }
  return{ok:false,blocker:-1,pts,jumps,bounces};
}
function buildWM(N,walls){const wm=new Int16Array(N).fill(-1);if(walls)walls.forEach((c,i)=>wm[c]=i);return wm;}
function buildMM(N,mirrors){const mm=new Int8Array(N).fill(-1);if(mirrors)for(const[c,t]of mirrors)mm[c]=t;return mm;}

function finalize(lv){
  const W=lv.W,H=lv.H,N=W*H;lv.N=N;lv.pm=buildPM(N,lv.portal);lv.mm=buildMM(N,lv.mirrors);lv.wm=buildWM(N,lv.walls);if(lv.swId==null)lv.swId=-1;
  const occ=new Int16Array(N).fill(-1);for(const a of lv.arrows)for(const c of a.cells)occ[c]=a.id;lv.occ0=occ;
  for(const a of lv.arrows){
    const s4=new Set(),s8=new Set();
    for(const c of a.cells){const x=c%W,y=(c/W)|0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;
        if(nx<0||ny<0||nx>=W||ny>=H)continue;const o=occ[ny*W+nx];if(o<0||o===a.id)continue;s8.add(o);if(!dx||!dy)s4.add(o);}}
    a.nb=[...s4];a.nb8=[...s8];
  }
}
function indexLv(lv){lv.byK=lv.arrows.slice().sort((a,b)=>a.k-b.k);lv.rotIds=lv.arrows.filter(a=>a.rot).map(a=>a.id);}

// Generación hacia atrás: cada flecha se coloca con camino libre → el orden inverso es una solución
function tryGen(p,rng){
  const W=p.W,H=p.H,N=W*H;
  const mask=p.shape==='rect'?new Uint8Array(N).fill(1):shapeMask(p.shape,W,H);
  const act=[];for(let i=0;i<N;i++)if(mask[i])act.push(i);
  let portal=null;
  if(p.portal){
    for(let k=0;k<80;k++){const a=act[(rng()*act.length)|0],b=act[(rng()*act.length)|0];
      const ax=a%W,ay=(a/W)|0,bx=b%W,by=(b/W)|0;
      if(ax!==bx&&ay!==by&&Math.abs(ax-bx)+Math.abs(ay-by)>=Math.max(3,(W+H)/3)){portal=[a,b];break;}}
    if(!portal)return null;
  }
  let mirrors=null;
  if(p.mirrors){mirrors=[];const taken=new Set(portal||[]);
    for(let k=0;k<60&&mirrors.length<p.mirrors;k++){const c=act[(rng()*act.length)|0],x=c%W,y=(c/W)|0;
      if(taken.has(c)||x===0||y===0||x===W-1||y===H-1)continue;taken.add(c);mirrors.push([c,(rng()*2)|0]);}
    if(!mirrors.length)return null;}
  const taken=new Set((portal||[]).concat(mirrors?mirrors.map(m=>m[0]):[]));
  const pick=(cnt,edgeOk)=>{const out=[];for(let k=0;k<80&&out.length<cnt;k++){const c=act[(rng()*act.length)|0],x=c%W,y=(c/W)|0;
    if(taken.has(c)||(!edgeOk&&(x===0||y===0||x===W-1||y===H-1)))continue;taken.add(c);out.push(c);}return out;};
  const walls=p.walls?pick(p.walls,true):null,boxes=p.boxes?pick(p.boxes,false):null;
  if(p.boxes&&!boxes.length)return null;
  const boxSet=new Set(boxes||[]);
  const pm=buildPM(N,portal),mm=buildMM(N,mirrors),wm=buildWM(N,walls),occ=new Int16Array(N).fill(-1),arrows=[];
  const ext={wm,wh:new Int8Array(walls?walls.length:0).fill(2),gates:null,gOpen:true};
  let filled=0,usedPortal=false,usedMirror=false,usedBox=false;
  const avail=act.length-taken.size,target=Math.max(3,Math.round(avail*p.fill));
  const free=i=>mask[i]&&occ[i]<0&&!taken.has(i);
  const bias=p.bias||0,cov=new Int16Array(N);
  const place=(cells,d)=>{const id=arrows.length;for(const c of cells)occ[c]=id;
    const r=trace(W,H,pm,mm,occ,cells[0],d,ext);
    if(!r.ok){for(const c of cells)occ[c]=-1;return false;}
    if(r.jumps)usedPortal=true;if(r.bounces)usedMirror=true;if(boxes&&r.pts.some(c=>boxSet.has(c)))usedBox=true;for(const c of r.pts)if(c>=0)cov[c]++;arrows.push({id,cells,dir:d});filled+=cells.length;return true;};
  let tries=0;const maxTries=avail*30;
  // dificultad: con «bias» las flechas nuevas se colocan sobre los caminos de otras (cadenas de bloqueos más largas)
  const bodyFor=(h,d,L)=>{const cells=[h];let x=h%W,y=(h/W)|0;for(let i=1;i<L;i++){x-=DX[d];y-=DY[d];if(x<0||y<0||x>=W||y>=H)break;const c=y*W+x;if(!free(c))break;cells.push(c);}return cells;};
  const probe=(cells,d)=>{for(const c of cells)occ[c]=9999;const r=trace(W,H,pm,mm,occ,cells[0],d,ext);for(const c of cells)occ[c]=-1;return r.ok?r.pts.length+1:0;};
  while(filled<target&&tries<maxTries){
    tries++;let h;
    if(rng()<bias){let best=-1;for(let k=0;k<6;k++){const c=act[(rng()*act.length)|0];if(!free(c))continue;if(best<0||cov[c]>cov[best]||(cov[c]===cov[best]&&rng()<.5))best=c;}if(best<0)continue;h=best;}
    else{h=act[(rng()*act.length)|0];if(!free(h))continue;}
    let L=1;if(rng()<p.longP)L=2+((rng()*(p.maxLen-1))|0);
    let d=(rng()*4)|0,cells;
    if(rng()<bias){let bl=0,bd=-1,bc=null;for(const dd of shuffle([0,1,2,3],rng)){const cc=bodyFor(h,dd,L),len=probe(cc,dd);if(len>bl){bl=len;bd=dd;bc=cc;}}if(bd<0)continue;d=bd;cells=bc;}
    else cells=bodyFor(h,d,L);
    if(L>1&&cells.length<2&&rng()<0.7)continue;
    place(cells,d);
  }
  if(filled<target){const order=shuffle(act.slice(),rng);
    for(const h of order){if(filled>=target)break;if(!free(h))continue;for(const d of shuffle([0,1,2,3],rng))if(place([h],d))break;}}
  if(arrows.length<3)return null;
  if(p.portal&&!usedPortal)return null;
  if(p.mirrors&&!usedMirror)return null;
  if(p.boxes&&!usedBox)return null;
  const n=arrows.length;for(const a of arrows){a.k=n-1-a.id;a.rot=false;a.bomb=false;a.ice=false;a.chain=-1;a.lock=-1;a.key=false;a.star=false;a.fog=false;a.cd=0;a.sw=false;}
  const lv={W,H,mask,portal,mirrors,walls,boxes,arrows,p,swId:-1,gates:null};finalize(lv);
  const plain=a=>!a.rot&&!a.bomb&&!a.ice&&a.chain<0&&a.lock<0&&!a.key&&!a.star;
  const byK=arrows.slice().sort((a,b)=>a.k-b.k),hx=a=>a.cells[0]%W,hy=a=>(a.cells[0]/W)|0;
  const singles=shuffle(arrows.filter(a=>a.cells.length===1),rng);
  for(let i=0;i<p.rot&&singles.length;i++){const a=singles.pop();a.rot=true;a.dir=((a.dir-a.k)%4+4)%4;}
  for(let i=0;i<p.bombs&&singles.length;i++){let j=singles.findIndex(a=>a.nb8.length>=2);if(j<0)j=singles.length-1;singles.splice(j,1)[0].bomb=true;}
  if(p.ice){const c=shuffle(arrows.filter(a=>!a.rot&&!a.bomb&&a.nb.some(b=>arrows[b].k<a.k)),rng);for(let i=0;i<p.ice&&i<c.length;i++)c[i].ice=true;}
  if(p.star){const a=byK[n-1];if(plain(a)&&!arrows.some(b=>b.bomb&&b.nb8.includes(a.id)))a.star=true;}
  for(let c=0;c<p.chain;c++){let best=null;
    for(let i=0;i+1<n;i++){const a=byK[i],b=byK[i+1];if(!plain(a)||!plain(b))continue;const dd=Math.abs(hx(a)-hx(b))+Math.abs(hy(a)-hy(b));
      if(dd<=3&&(!best||dd<best[2]||(dd===best[2]&&rng()<.3)))best=[a,b,dd];}
    if(best){best[0].chain=best[1].id;best[1].chain=best[0].id;}}
  if(p.lock){const cands=[];for(const L of byK){if(!plain(L)||L.k<3)continue;for(const K of byK){if(K.k>=L.k-1)break;if(!plain(K))continue;
      const dd=Math.abs(hx(K)-hx(L))+Math.abs(hy(K)-hy(L));if(dd>=2&&dd<=6)cands.push([K,L]);}}
    if(cands.length){const[K,L]=cands[(rng()*cands.length)|0];K.key=true;L.lock=K.id;}}
  if(p.cd){const c=shuffle(byK.filter(a=>plain(a)&&a.k>=2&&a.k<=n*.5),rng);for(let i=0;i<p.cd&&i<c.length;i++)c[i].cd=c[i].k+3+((rng()*3)|0);if(!c.length)return null;}
  if(p.fog){const c=shuffle(arrows.slice(),rng);for(let i=0;i<p.fog&&i<c.length;i++)c[i].fog=true;}
  if(p.rot&&!arrows.some(a=>a.rot))return null;
  if(p.chain&&!arrows.some(a=>a.chain>=0))return null;
  if(p.lock&&!arrows.some(a=>a.lock>=0))return null;
  if(p.star&&!arrows.some(a=>a.star))return null;
  if(p.bombs&&!arrows.some(a=>a.bomb))return null;
  if(p.ice&&!arrows.some(a=>a.ice))return null;
  indexLv(lv);
  if(p.gates){ // compuertas: salidas que solo usan flechas posteriores al interruptor
    const st=newState(lv),minK=new Map(),used=(t,k)=>{if(t&&t.exit)minK.set(t.exit,Math.min(minK.has(t.exit)?minK.get(t.exit):1e9,k));};
    for(const a of lv.byK){if(!st.alive[a.id])continue;const t=canExit(lv,st,a.id);if(!t||!t.ok)return null;used(t,a.k);if(t.partnerTrace)used(t.partnerTrace,a.k);doExit(lv,st,a.id);}
    const sws=shuffle(lv.byK.filter(a=>plain(a)&&!a.cd&&a.k>=Math.floor(n*.15)&&a.k<=Math.floor(n*.5)),rng);
    for(const S of sws){const keys=shuffle([...minK].filter(([k2,m])=>m>S.k).map(e=>e[0]),rng);
      if(keys.length){S.sw=true;lv.swId=S.id;lv.gates=new Set(keys.slice(0,p.gates));break;}}
    if(lv.swId<0)return null;
  }
  return lv;
}

// ===== Estado de partida =====
function newState(lv){return{alive:new Uint8Array(lv.arrows.length).fill(1),occ:lv.occ0.slice(),moves:0,left:lv.arrows.length,wh:new Int8Array(lv.walls?lv.walls.length:0).fill(2)};}
function cloneState(s){return{alive:s.alive.slice(),occ:s.occ.slice(),moves:s.moves,left:s.left,wh:s.wh.slice()};}
function curDir(a,s){return a.rot?(a.dir+s.moves)%4:a.dir;}
function isFrozen(a,s){if(!a.ice||!a.nb.length)return false;for(const b of a.nb)if(!s.alive[b])return false;return true;}
function isLocked(a,s){return a.lock>=0&&s.alive[a.lock]===1;}
function blockedState(a,s){return isFrozen(a,s)||isLocked(a,s);}
const gatesOpen=(lv,s)=>lv.swId<0||!s.alive[lv.swId];
function traceOne(lv,s,a){return trace(lv.W,lv.H,lv.pm,lv.mm,s.occ,a.cells[0],curDir(a,s),{wm:lv.wm,wh:s.wh,gates:lv.gates,gOpen:gatesOpen(lv,s)});}
function canExit(lv,s,id){const a=lv.arrows[id];if(!s.alive[id]||blockedState(a,s))return null;
  if(a.chain>=0&&s.alive[a.chain]){const b=lv.arrows[a.chain];if(blockedState(b,s))return{ok:false,blocker:-1,pts:[],jumps:0,chainBlocked:true};
    for(const c of b.cells)s.occ[c]=-1;const ta=traceOne(lv,s,a);for(const c of b.cells)s.occ[c]=b.id;
    for(const c of a.cells)s.occ[c]=-1;const tb=traceOne(lv,s,b);for(const c of a.cells)s.occ[c]=a.id;
    if(!ta.ok)return ta;if(!tb.ok){tb.partner=true;return tb;}ta.partnerTrace=tb;return ta;}
  return traceOne(lv,s,a);}
function removeArrow(lv,s,id){s.alive[id]=0;s.left--;for(const c of lv.arrows[id].cells)s.occ[c]=-1;}
function doExit(lv,s,id){removeArrow(lv,s,id);const boom=[],a=lv.arrows[id];
  if(a.chain>=0&&s.alive[a.chain]){removeArrow(lv,s,a.chain);boom.push(a.chain);}
  if(a.bomb)for(const b of a.nb8)if(s.alive[b]){removeArrow(lv,s,b);boom.push(b);}
  s.moves++;return boom;}
function freeMoves(lv,s){const r=[];for(const a of lv.arrows){if(!s.alive[a.id])continue;const t=canExit(lv,s,a.id);if(t&&t.ok)r.push(a.id);}return r;}

// Resolutor: voraz exacto sin giratorias (las jugadas solo liberan); DFS con memoria si hay giratorias
function solve(lv,s0,limit=40000){
  const seq=[];let nodes=0;const memo=new Set();
  const greedy=(st)=>{const out=[];
    while(st.left>0){let f=-1;for(const a of lv.byK){if(!st.alive[a.id])continue;const t=canExit(lv,st,a.id);if(t&&t.ok){f=a.id;break;}}
      if(f<0)return null;out.push(f);doExit(lv,st,f);}return out;};
  const rec=(st)=>{
    if(st.left===0)return true;
    if(!lv.rotIds.some(i=>st.alive[i])){const g=greedy(cloneState(st));if(g){seq.push(...g);return true;}return false;}
    if(++nodes>limit)return false;
    let key=String(st.moves&3);for(let i=0;i<st.alive.length;i++)key+=st.alive[i];
    if(memo.has(key))return false;memo.add(key);
    for(const a of lv.byK){if(!st.alive[a.id])continue;const t=canExit(lv,st,a.id);if(!(t&&t.ok))continue;
      const st2=cloneState(st);doExit(lv,st2,a.id);seq.push(a.id);if(rec(st2))return true;seq.pop();if(nodes>limit)return false;}
    return false;
  };
  return rec(s0?cloneState(s0):newState(lv))?seq:null;
}

// dureza = media de flechas libres / flechas que quedan a lo largo de la solución (menos = más difícil)
function hardness(lv){const s=newState(lv);let sum=0,k=0;for(const id of lv.solution){if(!s.alive[id])continue;sum+=freeMoves(lv,s).length/s.left;k++;doExit(lv,s,id);}return k?sum/k:1;}
function generateLevel(p,seed){
  let best=null,got=0;const want=p.cands||1;
  for(let at=0;at<60;at++){const lv=tryGen(p,mulberry32(hash32(seed+'#'+at)));if(!lv)continue;
    const sol=solve(lv);if(!sol)continue;lv.solution=sol;lv.seed=seed;lv.attempt=at;
    if(want>1)lv.hard=hardness(lv);if(!best||lv.hard<best.hard)best=lv;if(++got>=want)break;}
  if(best)return best;
  const q=Object.assign({},p,{bombs:0,ice:0,rot:0,portal:false});
  for(let at=0;at<300;at++){const lv=tryGen(q,mulberry32(hash32(seed+'#f'+at)));
    if(lv){const sol=solve(lv);if(sol){lv.solution=sol;lv.seed=seed;lv.fallback=true;return lv;}}}
  const safe={...p,shape:'rect',bombs:0,ice:0,portal:false,rot:0,chain:0,lock:0,star:false,mirrors:0,walls:0,fog:0,gates:0,boxes:0,cd:0,fill:.62};
  for(let at=0;at<50;at++){const lv=tryGen(safe,mulberry32(hash32(seed+'#safe'+at)));if(lv){const sol=solve(lv);if(sol){lv.solution=sol;lv.seed=seed;lv.fallback=true;return lv;}}}
  throw new Error('No se pudo generar '+seed);
}
const DIFFS={facil:{size:-1,fill:-.06,bias:0,cands:1},normal:{size:0,fill:0,bias:.35,cands:1},dificil:{size:1,fill:.03,bias:.75,cands:2},experto:{size:1,fill:.05,bias:.95,cands:4}};
function applyDiff(p,diff){const D=DIFFS[diff]||DIFFS.normal,q=Object.assign({},p);
  if(!p.n||p.n>10){q.W=Math.max(4,Math.min(12,p.W+D.size));q.H=Math.max(5,Math.min(15,p.H+D.size));}
  q.fill=Math.max(.4,Math.min(.92,p.fill+D.fill));q.bias=(p.n&&p.n<=3)?0:D.bias;q.cands=D.cands;q.diff=diff;return q;}
const CURATED={
  1:{W:4,H:5,rows:['....','.>v.','..v.','.>v.','....']},
  2:{W:5,H:5,rows:['..v..','.>v>.','..>v.','.^.v.','.....']},
  3:{W:5,H:6,rows:['..v..','.>v>.','..>v.','.^.v.','.>..>','.....']},
  15:{W:7,H:8,rows:['..v.v..','.>v.v>.','..>v>..','.>v.v>.','..>v>..','.^.v.^.','.>...>.','...v...']}
};
function curatedLevel(n,diff){const b=CURATED[n];if(!b)return null;const p=applyDiff(levelParams(n),diff),W=b.W,H=b.H,mask=new Uint8Array(W*H).fill(1),arrows=[];p.W=W;p.H=H;p.shape='rect';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let dir='^>v<'.indexOf(b.rows[y][x]);if(dir>=0)arrows.push({id:arrows.length,cells:[y*W+x],dir,k:arrows.length,rot:false,bomb:false,ice:false,chain:-1,lock:-1,key:false,star:false,fog:false,cd:0,sw:false});}
  const lv={W,H,mask,arrows,p,portal:null,mirrors:null,walls:null,boxes:null,gates:null,swId:-1};finalize(lv);indexLv(lv);const sol=solve(lv);if(!sol)return null;lv.solution=sol;lv.seed='C'+n;return lv;
}
function makeLevel(n,diff='normal'){return curatedLevel(n,diff)||generateLevel(applyDiff(levelParams(n),diff),'L2-'+n+'_'+diff);}
function makeDaily(ds){return generateLevel(applyDiff(dailyParams(ds),'dificil'),'D'+ds);}
function makeZen(seed){return generateLevel(zenParams(seed),'Z'+seed);}
/*CORE-END*/

