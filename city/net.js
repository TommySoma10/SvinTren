// Terreno e rete stradale a forma libera. Unità: metri. x verso est, y verso sud, z in alto.
const GS=8;                                          // passo del terreno
// Misure della mappa: UG metri per unità geografica, WX e WY mezza mappa giocabile, EX ed EY fin dove arriva il paesaggio
let UG,WX,WY,EX,EY;const AC=40;let AW=0,AH=0;
// Le partite della prima edizione (senza S.big) si riaprono sulla loro mappa più piccola
function setSize(big){[UG,WX,WY]=big?[525,900,645]:[350,600,430];const k=big?1.4:1.55;EX=WX*k;EY=WY*k*1.12;AW=Math.ceil(WX*2/AC);AH=Math.ceil(WY*2/AC)}setSize(1);
const LW=3.4;                                        // larghezza di una corsia
// l = corsie per senso, med = spartitraffico, sw = marciapiede, v = velocità (m/s), c = costo al metro, m = manutenzione, front = edifici ai lati
const RT=[
 {n:'Via',l:1,med:0,sh:.5,sw:2.2,v:10,c:14,m:.7,front:1,rank:1,d:'50 km/h. Gli edifici crescono ai lati'},
 {n:'Viale',l:1,med:2.6,sh:.6,sw:3.2,v:13,c:24,m:1.1,front:1,rank:2,d:'Alberato, più veloce e più silenzioso'},
 {n:'Corso',l:2,med:1.6,sh:.5,sw:3,v:14.5,c:38,m:1.7,front:1,rank:3,d:'Due corsie per senso, con edifici ai lati'},
 {n:'Superstrada',l:2,med:1.6,sh:1.4,sw:0,v:23,c:56,m:2.4,front:0,rank:4,d:'90 km/h, niente edifici né marciapiedi'},
 {n:'Autostrada',l:3,med:2.4,sh:2.2,sw:0,v:32,c:92,m:3.8,front:0,rank:5,d:'Tre corsie per senso. Entraci con le rampe'},
 {n:'Rampa',l:1,med:0,sh:1.2,sw:0,v:15,c:26,m:1,front:0,rank:2,one:1,d:'Senso unico: collega strade a quote diverse'}];
const MODES=[{n:'A terra',d:'segue il terreno, sull\'acqua diventa ponte',f:1},{n:'Rialzata',d:'passa sopra a tutto, sale e scende da sola',f:2.6},{n:'Galleria',d:'passa sotto a città e montagne',f:3.6}];
const halfW=(t,dir)=>{const r=RT[t];return r.one?LW/2+r.sh+.4:r.med/2+r.l*LW+r.sh};
const lanesOf=(e,d)=>{const r=RT[e.t];return r.one?(d===e.dir?1:0):e.dir?(d===e.dir?r.l*2:0):r.l};
// Distanza di una corsia dall'asse, a destra della marcia. 0 = la più a sinistra
const laneOff=(e,d,i)=>{const r=RT[e.t];if(r.one)return 0;if(e.dir){const n=r.l*2;return(i-(n-1)/2)*(LW+r.med/n)}return r.med/2+(i+.5)*LW};
let S=null;                                          // la partita
// ── Terreno
let TW=0,TH=0,HT=null,TT=null;                       // colonne, righe, quote naturali, tipo di suolo
function ownF(map,seed){const M=MAPS[map],n=noise(seed),m=noise(seed+9);RIVER=.062;return M.f||((x,y)=>{const f=n(x*3.1+9,y*3.1+9)-.5,u=x/1.7,v=y/1.25;let w;if(map==='golfo')w=Math.hypot((u-.1)*1.7,(v-.75)*1.05)<.72+f*.45;else if(map==='fiume')w=Math.abs(v-Math.sin(u*2.6+seed)*.22)<.1+f*.06;else w=n(x*2.4+4,y*2.4+4)<.36;return w||Math.max(Math.abs(u),Math.abs(v))+f*.25>1.35?WATER:m(x*4.3+3,y*4.3+3)>.7?WOOD:LAND});}
// Città vere: dati di city/atlas.js (OpenStreetMap). Ritorna {suolo, quote, strade, quartieri, acque, luoghi}
const REAL={};function real(map,old=S&&!S.big&&S.map===map){const A=(old?self.ATLAS1:typeof ATLAS==='undefined'?null:ATLAS)?.[map],id=map+(old?1:'');if(!A)return null;if(REAL[id])return REAL[id];const w=Math.ceil(EX*2/GS)+1,h=Math.ceil(EY*2/GS)+1,t=new Uint8Array(w*h),b=atob(A.t);let k=0;for(let i=0;i<b.length;i++){const q=b.charCodeAt(i);for(let n=q&31;n--;)t[k++]=q>>5}const H8=Uint8Array.from(atob(A.h),c=>c.charCodeAt(0)),hw=Math.ceil(w/3),hh=Math.ceil(h/3),z=(c,r)=>{c=Math.min(hw-1.001,c/3);r=Math.min(hh-1.001,r/3);const i=c|0,j=r|0,u=c-i,v=r-j,q=j*hw+i;return((H8[q]*(1-u)+H8[q+1]*u)*(1-v)+(H8[q+hw]*(1-u)+H8[q+hw+1]*u)*v)/2};
 return REAL[id]={w,h,t,z,s:A.s,m:A.m,area:A.a,water:A.w,poi:A.p.map(p=>[p[0],Math.max(42-WX,Math.min(WX-42,p[1])),Math.max(42-WY,Math.min(WY-42,p[2])),p[3]]),r:A.r.map(r=>({n:r[0],c:r[1],p:r.slice(2).reduce((o,v,i)=>(i%2?o[o.length-1].push(v):o.push([v]),o),[])}))}}
const poiOf=m=>real(m)?.poi||(MAPS[m].poi||[]).map(p=>[p[0],p[1]*UG,p[2]*UG,p[3]]),areaOf=m=>real(m)?.area||(AREAS[m]||[]).map(a=>[a[0],a[1]*UG,a[2]*UG]);
function makeTerrain(){const n=noise(S.seed),m=noise(S.seed+9),big=noise(S.seed+31),base=[2.6,4,-7,40,15,1.3];TW=Math.ceil(EX*2/GS)+1;TH=Math.ceil(EY*2/GS)+1;let h=new Float32Array(TW*TH);TT=new Uint8Array(TW*TH);
 const Q=real(S.map),own=Q?0:ownF(S.map,S.seed);
 for(let r=0;r<TH;r++)for(let c=0;c<TW;c++){const X=-EX+c*GS,Y=-EY+r*GS,x=X/UG,y=Y/UG,k=r*TW+c,t=Q?Q.t[k]:own(x,y,n(x*3.85+40,y*3.85+40)),q=big(X/90+50,Y/90+50);TT[k]=t;if(Q){h[k]=t===WATER?-7:2.7+Q.z(c,r)+q*.8;continue}h[k]=base[t]+(t===MOUNT?(q-.35)*52+m(X/26,Y/26)*18:t===HILL?(q-.4)*14:t===WATER?0:q*1.6)}
 const blur=(R)=>{for(const[dx,dy]of[[1,0],[0,1]]){const o=new Float32Array(h.length);for(let r=0;r<TH;r++)for(let c=0;c<TW;c++){let s=0,w=0;for(let i=-R;i<=R;i++){const C=c+i*dx,Q=r+i*dy;if(C<0||Q<0||C>=TW||Q>=TH)continue;s+=h[Q*TW+C];w++}o[r*TW+c]=s/w}h=o}};Q||blur(2);blur(1);const rg=Q?.45:1;for(let r=0;r<TH;r++)for(let c=0;c<TW;c++){const k=r*TW+c;if(h[k]>13){const X=c*GS,Y=r*GS,a=Math.abs(m(X/34+7,Y/34)-.5)*2;h[k]+=Math.min(1,(h[k]-13)/26)*rg*((.45-a)*15+(n(X/11,Y/11)-.5)*6)}}HT=h}
const cell=(x,y)=>{const c=Math.max(0,Math.min(TW-1.001,(x+EX)/GS)),r=Math.max(0,Math.min(TH-1.001,(y+EY)/GS));return[c,r]};
const samp=(a,x,y)=>{const[c,r]=cell(x,y),i=c|0,j=r|0,u=c-i,v=r-j,k=j*TW+i;return(a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+TW]*(1-u)+a[k+TW+1]*u)*v};
const landH=(x,y)=>samp(HT,x,y),soil=(x,y)=>{const[c,r]=cell(x,y);return TT[Math.round(r)*TW+Math.round(c)]},isWet=(x,y)=>landH(x,y)<.55,inMap=(x,y)=>Math.abs(x)<WX&&Math.abs(y)<WY;
const deckH=(x,y)=>Math.max(landH(x,y),isWet(x,y)?3.4:.7);
// ── Rete. Salvati: S.nd {id:{x,y,lv,ct,...}}, S.ed {id:{a,b,t,dir,mode,p:[[x,y]…],z}}. Il resto si ricava
let G_={};                                           // id tratto → geometria
let adjN={};                                         // id nodo → bracci in ordine d'angolo
const uid=()=>(S.uid=(S.uid||0)+1);
const hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function resample(p,step=4){const o=[p[0]];let acc=0;for(let i=1;i<p.length;i++){let a=p[i-1],b=p[i],L=hyp(a,b);while(acc+L>=step){const u=(step-acc)/L;a=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];o.push(a);L=hyp(a,b);acc=0}acc+=L}const e=p[p.length-1];if(hyp(o[o.length-1],e)<step*.45&&o.length>1)o.pop();o.push(e);return o}
const plen=p=>{let s=0;for(let i=1;i<p.length;i++)s+=hyp(p[i-1],p[i]);return s};
// Il gesto della mano diventa una curva pulita: quasi dritta → dritta
function tidy(raw){const a=raw[0],b=raw[raw.length-1],L=hyp(a,b);if(L<1)return[a,b];const nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;let dev=0;for(const p of raw)dev=Math.max(dev,Math.abs((p[0]-a[0])*nx+(p[1]-a[1])*ny));if(dev<Math.max(4,L*.05))return[a,b];
 let p=resample(raw,6);const it=Math.min(90,12+p.length*1.6);for(let k=0;k<it;k++){const q=p.map(v=>v.slice());for(let i=1;i<p.length-1;i++){q[i][0]=(p[i-1][0]+p[i][0]*2+p[i+1][0])/4;q[i][1]=(p[i-1][1]+p[i][1]*2+p[i+1][1])/4}p=q}return resample(p,5)}
const ramp=L=>Math.min(46,L*.46);
function levelAt(la,lb,mode,s,L){if(mode===1||mode===2){const T=mode===1?1:-1,R=ramp(L);return T+(la-T)*(1-smooth(s/R))+(lb-T)*(1-smooth((L-s)/R))}return la+(lb-la)*smooth(s/L)}
const nodeZ=n=>Math.max(landH(n.x,n.y),isWet(n.x,n.y)?3.4:.7)+(n.lv||0)*7.5;
// Profilo e geometria di un tratto
function shape(p,A,B,mode){p=resample(p,4);const c=[0];for(let i=1;i<p.length;i++)c[i]=c[i-1]+hyp(p[i-1],p[i]);const L=c[c.length-1],la=A.lv||0,lb=B.lv||0,za=nodeZ(A)-la*7.5,zb=nodeZ(B)-lb*7.5,lv=c.map(s=>levelAt(la,lb,mode,s,L));let g=p.map(q=>deckH(q[0],q[1]));
 let dep=7.5;if(mode===2){const lin=g.map((v,i)=>za+(zb-za)*c[i]/L);dep=1;g.forEach((v,i)=>{if(lv[i]<-.55)dep=Math.max(dep,Math.min(9,(lin[i]-landH(...p[i])+8)))});g=lin}else for(let k=0;k<170;k++){if(k>16&&!(k%12)){let q=0;for(let i=1;i<g.length;i++)q=Math.max(q,Math.abs(g[i]-g[i-1])/(c[i]-c[i-1]));if(q<.15)break}const o=g.slice();for(let i=1;i<g.length-1;i++)o[i]=(g[i-1]+g[i]*2+g[i+1])/4;g=o}
 const da=za-g[0],db=zb-g[g.length-1],Dd=Math.max(12,Math.min(70,L*.5,28+Math.max(Math.abs(da),Math.abs(db))*9));return{P:p,c,L,lv,z:g.map((v,i)=>v+(mode===2?0:da*(1-smooth(c[i]/Dd))+db*(1-smooth((L-c[i])/Dd)))+lv[i]*dep)}}
const at=(g,s)=>{s=Math.max(0,Math.min(g.L,s));let i=Math.min(g.c.length-2,Math.max(0,s/4|0));while(i>0&&g.c[i]>s)i--;while(i<g.c.length-2&&g.c[i+1]<s)i++;const u=(s-g.c[i])/Math.max(.001,g.c[i+1]-g.c[i]),a=g.P[i],b=g.P[i+1],l=Math.max(.001,hyp(a,b));return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,g.z[i]+(g.z[i+1]-g.z[i])*u,(b[0]-a[0])/l,(b[1]-a[1])/l,g.lv[i]+(g.lv[i+1]-g.lv[i])*u]};
const nearOn=(g,x,y)=>{let bd=1e9,bs=0;for(let i=0;i<g.P.length-1;i++){const a=g.P[i],b=g.P[i+1],u=b[0]-a[0],v=b[1]-a[1],q=u*u+v*v||1,t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/q)),d=Math.hypot(x-a[0]-u*t,y-a[1]-v*t);if(d<bd){bd=d;bs=g.c[i]+Math.sqrt(q)*t}}return[bd,bs]};
let netV=0;                                          // cambia a ogni modifica della rete
function buildNet(){netV++;G_={};adjN={};for(const i in S.nd)adjN[i]=[];for(const i in S.ed){const e=S.ed[i];e.id=+i;const g=G_[i]=shape(e.p,S.nd[e.a],S.nd[e.b],e.mode);g.h=halfW(e.t);g.ta=g.tb=0;adjN[e.a].push({e,out:1});adjN[e.b].push({e,out:-1})}
 for(const i in S.nd){if(!adjN[i].length){delete S.nd[i];delete adjN[i];continue}const l=adjN[i];for(const a of l){const g=G_[a.e.id],q=at(g,a.out>0?Math.min(9,g.L/2):g.L-Math.min(9,g.L/2)),n=S.nd[i];a.an=Math.atan2(q[1]-n.y,q[0]-n.x);a.h=g.h;a.n=+i}l.sort((a,b)=>a.an-b.an);
  // arretramento dei bracci: dove i bordi si incontrano
  for(let k=0;k<l.length;k++){let t=l.length>1?.6:0;for(const j of l.length>1?[(k+1)%l.length,(k+l.length-1)%l.length]:[]){const a=l[k],b=l[j];let th=Math.abs(b.an-a.an);if(th>Math.PI)th=TAU-th;if(l.length===2&&th>2.6){t=Math.max(t,Math.abs(a.h-b.h)>1?5:.6);continue}if(th<2.9)t=Math.max(t,(b.h+a.h*Math.cos(th))/Math.max(.2,Math.sin(th))+(S.nd[i].rb?.8:3.2))}l[k].tr=Math.min(26,t)}}
 for(const i in S.ed){const e=S.ed[i],g=G_[i],A=adjN[e.a].find(x=>x.e===e&&x.out>0),B=adjN[e.b].find(x=>x.e===e&&x.out<0),k=Math.min(1,(g.L-3)/(A.tr+B.tr+.01));g.ta=A.tr*=k;g.tb=B.tr*=k;g.Lu=g.L-g.ta-g.tb}
 for(const i in S.nd)S.nd[i].mv=null}
// Posizione su un tratto: d = verso, s = metri dalla linea di partenza, off = distanza a destra dell'asse
function onEdge(e,d,s,off){const g=G_[e.id],q=at(g,d>0?g.ta+s:g.L-g.tb-s),dx=q[3]*d,dy=q[4]*d;return[q[0]-dy*off,q[1]+dx*off,q[2],dx,dy,q[5]]}
// ── Ricerca sotto il puntatore: nodo, tratto o porta di un edificio
function snapAt(x,y,r=11,up=true){let best=null,bd=r;for(const i in S.nd){const n=S.nd[i],d=Math.hypot(n.x-x,n.y-y)-(n.lv||0)*.5;if(d<bd){bd=d;best={k:'n',id:+i,x:n.x,y:n.y,lv:n.lv||0}}}if(best)return best;
 for(const b of S.b)if(b.door){const d=Math.hypot(b.door[0]-x,b.door[1]-y);if(d<bd+5){bd=d;best={k:'d',b,x:b.door[0],y:b.door[1],lv:0}}}if(best)return best;
 let bl=-9;for(const i in S.ed){const g=G_[i],[d,s]=nearOn(g,x,y);if(d<Math.max(r*.6,g.h+4)){const q=at(g,s);if(q[5]>bl+.3||d<bd&&Math.abs(q[5]-bl)<=.3){if(q[5]<-.3)continue;bl=q[5];bd=d;best={k:'e',id:+i,s,x:q[0],y:q[1],lv:Math.round(q[5])}}}}return best}
const edgeAt=(x,y,r=10)=>{let b=null,bl=-9,bd=r;for(const i in S.ed){const g=G_[i],[d,s]=nearOn(g,x,y),q=at(g,s);if(d<Math.max(r*.5,g.h)&&(q[5]>bl+.3||d<bd)){bl=q[5];bd=d;b={e:S.ed[i],s,d}}}return b};
// ── Progetto di una strada: percorso, costo, ostacoli. Non cambia nulla finché non si costruisce
const terrF=(x,y)=>{const t=soil(x,y);return isWet(x,y)?2.4:t===MOUNT?1.9:t===HILL?1.3:t===WOOD?1.15:t===MARSH?1.4:1};
function plan(raw,t,mode){if(raw.length<2)return null;let A=snapAt(...raw[0]),B=snapAt(...raw[raw.length-1]);if(A&&B&&A.k==='n'&&B.k==='n'&&A.id===B.id)B=null;const p0=A?[A.x,A.y]:raw[0],p1=B?[B.x,B.y]:raw[raw.length-1],p=tidy([p0,...raw.slice(1,-1),p1]);if(plen(p)<9)return null;
 const free=mode===1&&RT[t].rank>2?1:0,nA={x:p0[0],y:p0[1],lv:A?A.lv:free},nB={x:p1[0],y:p1[1],lv:B?B.lv:free},g=shape(p,nA,nB,mode),R={A,B,nA,nB,p,g,t,mode,err:null,hit:[],b:[]},h=halfW(t),L=g.L;let cost=0,steep=0,minR=1e9;
 if(L<14)R.err='Troppo corta';if(L>620)R.err='Troppo lunga: dividila in due';
 for(let i=1;i<g.P.length;i++){const q=g.P[i],dl=g.c[i]-g.c[i-1],up=g.lv[i];cost+=dl*RT[t].c*(up>.35?2.6:up<-.35?3.4:terrF(q[0],q[1]));steep=Math.max(steep,Math.abs(g.z[i]-g.z[i-1])/dl);if(!inMap(q[0],q[1])&&!(A?.ext||B?.ext))R.err='Fuori dalla mappa';if(i>1){const a=g.P[i-2],b=g.P[i-1];let k=Math.atan2(q[1]-b[1],q[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0]);k=Math.abs(Math.atan2(Math.sin(k),Math.cos(k)));if(k>.001)minR=Math.min(minR,dl/k)}}
 if(minR<h*1.05&&g.P.length>4)R.err='Curva troppo stretta';if(steep>.34)R.err='Troppo ripida: serve una galleria o un giro più largo';R.cost=Math.round(cost*S.disc);
 // incroci con le strade alla stessa quota
 for(const i in S.ed){const e=S.ed[i],G=G_[i];let last=-99;for(let a=0;a<g.P.length-1;a++)for(let b=0;b<G.P.length-1;b++){const p1=g.P[a],p2=g.P[a+1],q1=G.P[b],q2=G.P[b+1];if(Math.max(p1[0],p2[0])<Math.min(q1[0],q2[0])||Math.min(p1[0],p2[0])>Math.max(q1[0],q2[0])||Math.max(p1[1],p2[1])<Math.min(q1[1],q2[1])||Math.min(p1[1],p2[1])>Math.max(q1[1],q2[1]))continue;
   const D=(p2[0]-p1[0])*(q2[1]-q1[1])-(p2[1]-p1[1])*(q2[0]-q1[0]);if(Math.abs(D)<1e-6)continue;const u=((q1[0]-p1[0])*(q2[1]-q1[1])-(q1[1]-p1[1])*(q2[0]-q1[0]))/D,v=((q1[0]-p1[0])*(p2[1]-p1[1])-(q1[1]-p1[1])*(p2[0]-p1[0]))/D;if(u<0||u>1||v<0||v>1)continue;
   const s=g.c[a]+u*(g.c[a+1]-g.c[a]),se=G.c[b]+v*(G.c[b+1]-G.c[b]);if(s<9&&A||s>L-9&&B){if((s<9?A:B).k!=='e'||+(s<9?A:B).id===e.id||true)continue}const dl=Math.abs(at(g,s)[5]-at(G,se)[5]);if(dl>.72)continue;if(dl>.3){R.err='Qui le quote non bastano: sali o scendi prima';continue}if(s-last<16)continue;last=s;R.hit.push({s,e:e.id,se})}}
 R.hit.sort((a,b)=>a.s-b.s);R.hit=R.hit.filter((q,i,l)=>!i||q.s-l[i-1].s>11);
 if(RT[t].rank>=5&&R.hit.length)R.err='L\'autostrada non ha incroci a raso: passaci sopra o sotto';for(const q of R.hit)if(RT[S.ed[q.e].t].rank>=5)R.err='Un\'autostrada non si attraversa a raso: usa Rialzata o Galleria';
 // troppo vicina e quasi parallela a un'altra strada
 for(const i in S.ed){const G=G_[i];let bad=0;for(let k=2;k<g.P.length-2;k++){const s=g.c[k];if(A&&s<34||B&&s>L-34)continue;if(R.hit.some(q=>Math.abs(q.s-s)<26))continue;const[d,se]=nearOn(G,...g.P[k]);if(d<(h+G.h)*.8&&Math.abs(at(G,se)[5]-g.lv[k])<.6)bad++}if(bad>3){R.err='Troppo vicina a un\'altra strada';break}}
 // angolo fra i bracci
 for(const[X,k,far]of[[A,0,Math.min(2,g.P.length-1)],[B,g.P.length-1,Math.max(0,g.P.length-3)]]){if(!X||X.k==='d')continue;const an=Math.atan2(g.P[far][1]-g.P[k][1],g.P[far][0]-g.P[k][0]);let l=[];if(X.k==='n'){l=(adjN[X.id]||[]).map(q=>q.an);if(l.length>=5)R.err='Qui arrivano già cinque strade'}else{const q=at(G_[X.id],X.s),z=Math.atan2(q[4],q[3]);l=[z,z+Math.PI]}const lim=RT[t].one?.2:.5;for(const z of l)if(Math.abs(Math.atan2(Math.sin(an-z),Math.cos(an-z)))<lim)R.err='Angolo troppo stretto con la strada vicina'}
 for(const b of S.b){let d=1e9;for(let i=0;i<g.P.length;i++){if(Math.abs(g.lv[i])>.62&&!(g.lv[i]>0&&b.k==='p'))continue;d=Math.min(d,rectDist(b,...g.P[i]))}if(d<h+RT[t].sw*.6){if(b.k==='p'||b.k==='s'){if(!(A?.b===b||B?.b===b)&&d<h)R.err='C\'è di mezzo: '+(b.name||SV[b.sv].n)}else R.b.push(b)}}
 R.cost+=R.b.reduce((q,b)=>q+150*b.lv,0);if(!R.err&&S.money<R.cost)R.err='Servono '+eur(R.cost);return R}
function rectDist(b,x,y){const c=Math.cos(b.an),s=Math.sin(b.an),u=(x-b.x)*c+(y-b.y)*s,v=-(x-b.x)*s+(y-b.y)*c;return Math.hypot(Math.max(0,Math.abs(u)-b.w/2),Math.max(0,Math.abs(v)-b.h/2))}
function splitEdge(id,s){const e=S.ed[id],g=G_[id];if(s<7)return e.a;if(s>g.L-7)return e.b;const q=at(g,s),n=uid();S.nd[n]={x:q[0],y:q[1],lv:Math.round(q[5])};const cut=g.P.filter((p,i)=>g.c[i]<s-1),rest=g.P.filter((p,i)=>g.c[i]>s+1),r=v=>[+v[0].toFixed(2),+v[1].toFixed(2)],mk=(a,b,p,o)=>{const k=uid();S.ed[k]={...e,id:k,a,b,p:p.map(r),...o};return k};
 mk(e.a,n,[...cut,[q[0],q[1]]],{tt:null,mk:{a:e.mk?.a}});mk(n,e.b,[[q[0],q[1]],...rest],{tt:null,mk:{b:e.mk?.b}});delete S.ed[id];buildNet();return n}
function build(R){const back=[];for(const b of R.b)razeB(b);const end=(X,n)=>{if(X?.k==='n')return X.id;if(X?.k==='e'){const h=edgeAt(X.x,X.y);return h?splitEdge(h.e.id,h.s):null}const k=uid();S.nd[k]={x:+n.x.toFixed(2),y:+n.y.toFixed(2),lv:n.lv};adjN[k]=[];return k};
 const ids=[[0,end(R.A,R.nA)]];for(const q of R.hit){const p=at(R.g,q.s);let bk=null,bd=14;for(const i in S.ed){const[d,s]=nearOn(G_[i],p[0],p[1]);if(d<bd&&Math.abs(at(G_[i],s)[5]-p[5])<.4){bd=d;bk=[+i,s]}}if(bk)ids.push([q.s,splitEdge(...bk)])}ids.push([R.g.L,end(R.B,R.nB)]);
 for(let k=1;k<ids.length;k++){const[s0,a]=ids[k-1],[s1,b]=ids[k];if(a===b||!S.nd[a]||!S.nd[b])continue;const mid=R.g.P.filter((p,i)=>R.g.c[i]>s0+2&&R.g.c[i]<s1-2).map(v=>[+v[0].toFixed(2),+v[1].toFixed(2)]),A=S.nd[a],B=S.nd[b],id=uid();S.ed[id]={id,a,b,t:R.t,dir:RT[R.t].one?1:0,mode:R.mode&&s1-s0<46?0:R.mode,p:[[A.x,A.y],...mid,[B.x,B.y]],z:0,nm:guideName(at(R.g,(s0+s1)/2))||streetName()};back.push(id)}
 buildNet();return back}
// ── Rotatoria: un anello vero di tratti a senso unico al posto dell'incrocio
function roundabout(i){const n=S.nd[i],l=adjN[i];if(!l||l.length<3)return'Serve un incrocio con almeno tre strade';if(l.some(a=>RT[a.e.t].rank>=5))return'Non sulle autostrade';if(l.some(a=>a.e.ring))return'Qui c\'è già una rotatoria';const hm=Math.max(...l.map(a=>a.h));let r=Math.max(17,hm*1.5+9);for(const a of l)if(G_[a.e.id].L<r+16)return'Le strade vicine sono troppo corte: servono almeno '+Math.round(r+16)+' metri';
 for(let k=0;k<l.length;k++){let d=l[(k+1)%l.length].an-l[k].an;if(d<=0)d+=TAU;r=Math.max(r,(l[k].h+l[(k+1)%l.length].h+3)/d)}if(r>34)return'Due strade arrivano troppo vicine fra loro';for(const a of l)if(G_[a.e.id].L<r+12)return'Le strade vicine sono troppo corte';
 for(const b of S.b)if(rectDist(b,n.x,n.y)<r+5){if(b.k==='p'||b.k==='s')return'C\'è di mezzo un edificio importante'}for(const b of S.b.filter(b=>rectDist(b,n.x,n.y)<r+5))razeB(b);
 const big=l.some(a=>RT[a.e.t].l>1);const ids=[];for(const a of l){const g=G_[a.e.id];let s=0;for(let q=0;q<g.L;q+=.5){const p=at(g,a.out>0?q:g.L-q);if(Math.hypot(p[0]-n.x,p[1]-n.y)>=r){s=q;break}}const p=at(g,a.out>0?s:g.L-s),k=uid(),an=Math.atan2(p[1]-n.y,p[0]-n.x);S.nd[k]={x:n.x+Math.cos(an)*r,y:n.y+Math.sin(an)*r,lv:n.lv||0,rb:i};const keep=g.P.filter((v,j)=>a.out>0?g.c[j]>s+1.5:g.c[j]<g.L-s-1.5).map(v=>v.slice());if(a.out>0){a.e.a=k;a.e.p=[[S.nd[k].x,S.nd[k].y],...keep]}else{a.e.b=k;a.e.p=[...keep,[S.nd[k].x,S.nd[k].y]]}ids.push([an,k])}
 ids.sort((a,b)=>b[0]-a[0]);ids.forEach(([an,k],j)=>{let[a2,k2]=ids[(j+1)%ids.length];while(a2>=an)a2-=TAU;const p=[],m=Math.max(2,Math.ceil((an-a2)*r/4));for(let q=0;q<=m;q++){const z=an+(a2-an)*q/m;p.push([+(n.x+Math.cos(z)*r).toFixed(2),+(n.y+Math.sin(z)*r).toFixed(2)])}const id=uid();S.ed[id]={id,a:k,b:k2,t:big?0:5,dir:1,mode:0,p,z:0,ring:i}});
 (S.rb??=[]).push({i:+i,x:n.x,y:n.y,r,cap:Math.max(l.length,Math.round(r*(big?.55:.32)))});delete S.nd[i];buildNet();return null}
const STREET=['Garibaldi','Mazzini','Verdi','Dante','Manzoni','dei Mille','Roma','Cavour','del Mercato','dei Tigli','della Fonte','Galilei','Volta','dei Fabbri','del Porto','San Marco','Santa Lucia','dei Platani','Colombo','Marconi','della Pace','del Forno','Leopardi','Petrarca','delle Rose','dell\'Orto','Bellini','Rossini','Puccini','del Mulino','Vespucci','dei Pini','della Stazione','Matteotti','Gramsci','delle Vigne','Fermi','Meucci','dei Glicini','del Sole'];
const streetName=()=>real(S.map)?.s.length?'#'+real(S.map).s[(S.sn=(S.sn||0)+1)*5%real(S.map).s.length]:STREET[(S.sn=(S.sn||0)+1)*7%STREET.length];
const clean=n=>(n||'').replace('#','');
const ename=e=>e.ring?'Rotatoria':e.nm?.[0]==='#'&&e.t!==5?clean(e.nm):RT[e.t].n+(RT[e.t].rank>=4?' '+(RT[e.t].rank===5?'A':'SS ')+(e.id%89+1):e.t===5?'':' '+(e.nm||''));

// ── Tracciati veri: le strade della città reale non ancora costruite
function guideName(q){const l=real(S.map)?.r;if(!l)return null;for(const r of l)if(polyD(r.p,q[0],q[1])<13)return'#'+r.n;return null}
const polyD=(p,x,y)=>{let d=1e9;for(let i=1;i<p.length;i++){const a=p[i-1],u=p[i][0]-a[0],v=p[i][1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));d=Math.min(d,Math.hypot(x-a[0]-u*t,y-a[1]-v*t))}return d};
let gdV=-1,gdM='',gdL=[];
// Pezzi ancora liberi di ogni tracciato, allungati quanto basta per agganciarsi alle strade vicine
function guides(){const Q=real(S.map);if(!Q)return[];if(gdV===netV&&gdM===S.map)return gdL;gdV=netV;gdM=S.map;gdL=[];const E=Object.keys(S.ed).map(i=>[S.ed[i],G_[i]]);Q.r.forEach((r,i)=>{const p=resample(r.p,5),busy=p.map(q=>E.some(([e,g])=>nearOn(g,q[0],q[1])[0]<g.h+7&&e.mode!==2));for(let k=0;k<busy.length;){let j=k;while(j<busy.length&&busy[j]===busy[k])j++;if(busy[k]&&k&&j<busy.length&&(j-k)*5<48)busy.fill(false,k,j);k=j}let a=-1;const cut=(a,b)=>{if((b-a)*5<44)return;for(let s=a;s<b;s+=110){const z=b-s<130?b:s+110,l=p.slice(Math.max(0,s-(s===a?4:0)),Math.min(p.length,z+(z===b?5:1)));gdL.push({i,n:r.n,c:r.c,t:[0,1,2,3,3][r.c],p:l});if(z===b)break}};busy.push(true);busy.forEach((v,k)=>{if(!v&&a<0)a=k;if(v&&a>=0){cut(a,k-1);a=-1}})});return gdL}
const nearGuide=(x,y,R=20)=>{let b=null,bd=R;for(const g of guides()){const d=polyD(g.p,x,y);if(d<bd){bd=d;b=g}}return b};
