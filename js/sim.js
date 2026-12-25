// Stato e simulazione: griglia, percorsi, auto, treni.
const $=i=>document.getElementById(i);
let S=null,C=24,R=17,N=0,ter=[],P={};
let adj=[],out=[],inn=[],deg=[],radj=[],rdeg=[],occ={};      // reti derivate da S.e (strade) e S.r (binari)
let cars=[],lanes=new Map,nodeT={},resv=new Map,shut=new Set,pops=[],disT=0;
const id=(c,r)=>r*C+c,px=i=>i%C+((i/C|0)&1)*.5,py=i=>(i/C|0)*H;
const nb=(i,d)=>{const r=i/C|0,c=i%C,o=r&1,[dc,dr]=[[1,0],[o,-1],[o-1,-1],[-1,0],[o-1,1],[o,1]][d],x=c+dc,y=r+dr;return x<0||y<0||x>=C||y>=R?-1:id(x,y)};
const key=(a,b)=>a<b?a*N+b:b*N+a,dist=(a,b)=>Math.hypot(px(a)-px(b),py(a)-py(b));
const axis=(a,b)=>((Math.round(-Math.atan2(py(b)-py(a),px(b)-px(a))/(TAU/6))%3)+3)%3;
const hour=()=>(6+S.t/DAY*24)%24,today=()=>S.t/DAY;
function terrain(){N=C*R;const f=terrainOf(S.map,S.seed,C,R);ter=[];for(let i=0;i<N;i++)ter[i]=f(i%C,i/C|0);scenery(f)}
function index(){rev++;occ={};S.b.forEach(b=>occ[b.i]=b);const mk=()=>Array.from({length:N},()=>[]);adj=mk();out=mk();inn=mk();radj=mk();
 for(const k in S.e){const e=S.e[k];e.h??=0;e.L??=1;e.k=e.t>3?1:Math.min(TSLOW[ter[e.a]],TSLOW[ter[e.b]]);adj[e.a].push({to:e.b,e});adj[e.b].push({to:e.a,e});if(!TRAINS&&S.ev?.k==='works'&&S.ev.e===k)continue;
  if(e.w>=0){out[e.a].push({to:e.b,e});inn[e.b].push({to:e.a,e})}if(e.w<=0){out[e.b].push({to:e.a,e});inn[e.a].push({to:e.b,e})}}
 for(const k in S.r){const e=S.r[k];e.L??=1;e.k=e.t>2?1:Math.min(TSLOW[ter[e.a]],TSLOW[ter[e.b]]);radj[e.a].push({to:e.b,e});radj[e.b].push({to:e.a,e})}
 deg=adj.map(l=>l.length);rdeg=radj.map(l=>l.length);for(const i in S.n)if(!deg[i])delete S.n[i];for(const i in S.st)if(!rdeg[i])delete S.st[i];for(const i in S.bs)if(!deg[i]||occ[i])delete S.bs[i]}
const upgrade=()=>{S.r??={};S.st??={};S.tr??=[];S.rt??=0;S.bs??={};S.bus??=[];S.b.forEach(b=>b.h??=0);for(const i in S.st)S.st[i].l??=letter(S.st);S.tr.forEach((t,i)=>{t.u??=S.uid=(S.uid||0)+1;t.past??=t.prev!=null?[t.prev]:[]});Kit.fill(S)};
function newGame(map,seed=Math.random()*999|0,grid,daily){[C,R]=grid||(innerWidth<innerHeight?[20,34]:[34,24]);const M=MAPS[map],UNIT=unitOf(C,R);
 S={v:1,map,seed,C,R,perm:hard,t:0,d:0,money:(TRAINS?540:240)+(hard?80:0),pat:100,trips:0,lost:0,b:[],e:{},n:{},r:{},st:{},tr:[],bs:{},bus:[],rt:0,fast:1,disc:1,calm:1,inc:TRAINS?6:INCOME,home:14,dest:46,rad:4.2,over:false};Kit.begin(S,daily);vsel=0;Kit.panel('');
 cars=[];undo=[];sel=-1;nodeT={};lanes=new Map;resv=new Map;shut=new Set;pops=[];terrain();index();
 const tx=M.at?C/2+M.at[0]*UNIT:C/2,ty=M.at?R*H/2+M.at[1]*UNIT:R*H/2-(map==='golfo'?R*.1:0);let bd=1e9;for(let i=0;i<N;i++)if(ter[i]===LAND){const d=(px(i)-tx)**2+(py(i)-ty)**2;if(d<bd){bd=d;S.c=i}}
 while(!spawn(0));for(let k=0;k<3;k++)while(!spawn(-1));applyMode();cam.auto=true;fit(true);paused=false;ui()}
function spawn(k){const free=[],K=KINDS[k];
 for(let i=0;i<N;i++){if(ter[i]!==LAND&&ter[i]!==HILL||occ[i]||deg[i]||rdeg[i]||dist(i,S.c)>S.rad)continue;let land=0,sea=0;for(let d=0;d<6;d++){const j=nb(i,d);if(j>=0)ter[j]===WATER?sea++:ter[j]===MOUNT||land++}
  if(!land||K?.coast&&!sea)continue;let ok=true;for(const b of S.b){const d=dist(i,b.i);if(d<(k>=0&&b.k>=0?3.4:k>=0||b.k>=0?1.9:.9))ok=false}if(ok)free.push(i)}
 if(!free.length){S.rad+=.5;return S.rad>40}
 let h=0;if(k<0){const d=today(),l=[0,0,0];if(d>=1)l.push(1,1);if(d>=3)l.push(2,2);if(d>=5)l.push(3);h=l[Kit.rnd()*l.length|0]}
 const max=k<0?HOMES[h].max+(TRAINS?0:Kit.lv().cars):0;S.b.push({i:free[Kit.rnd()*free.length|0],k,h,wait:0,inc:0,idle:max,max,at:S.t,acc:0});index();return true}
// Un punto d'interesse apre nella casella libera più vicina al suo posto vero
function openPoi(){const UNIT=unitOf(C,R);const L=MAPS[S.map].poi||[],q=L.findIndex(p=>!S.b.some(b=>b.name===p[0])&&dist(near1(p),S.c)<S.rad+3.5&&Math.hypot(px(near1(p))-C/2-p[1]*UNIT,py(near1(p))-R*H/2-p[2]*UNIT)<=3.2);if(q<0)return false;const p=L[q],i=near1(p);if(i<0)return false;
 S.b.push({i,k:8,h:0,name:p[0],form:p[3],wait:0,inc:0,idle:0,max:0,at:S.t,acc:0});index();say('Apre al pubblico: '+p[0]);return true}
function near1(p){const UNIT=unitOf(C,R);let m=0,bd=1e9;for(let i=0;i<N;i++){if(ter[i]!==LAND&&ter[i]!==HILL||occ[i]||deg[i]||rdeg[i]||S.b.some(b=>dist(b.i,i)<(b.k<0?1.5:2.3)))continue;const d=(px(i)-C/2-p[1]*UNIT)**2+(py(i)-R*H/2-p[2]*UNIT)**2;if(d<bd){bd=d;m=i}}return bd<1e9?m:-1}
function openPlace(){if((S.turn=(S.turn||0)+1)%2&&openPoi())return true;const c=KINDS.map((K,k)=>[S.b.filter(b=>b.k===k).length+Kit.rnd()*.5,k]).filter(([,k])=>KINDS[k].day<=today()).sort((a,b)=>a[0]-b[0]);
 for(const[,k]of c)if(spawn(k)){say('Nuova apertura: '+KINDS[k].n);return true}return false}

// ── Percorsi (Dijkstra). rev = distanze verso src
const vel=e=>ROAD[e.t].v*e.k*S.fast*(Kit.on('rain')?.66:1),rvel=e=>RAIL[e.t].v*e.k;
const lk=(a,b,l)=>(a*N+b)*2+l,count=(a,b)=>(lanes.get(lk(a,b,0))?.length||0)+(lanes.get(lk(a,b,1))?.length||0);
function search(src,links,cost,wall){const D=new Float64Array(N).fill(1e9),F=new Int32Array(N).fill(-1),q=[src];D[src]=0;
 while(q.length){let m=0;for(let j=1;j<q.length;j++)if(D[q[j]]<D[q[m]])m=j;const a=q[m];q[m]=q[q.length-1];q.pop();if(a!==src&&wall(a))continue;
  for(const{to,e}of links[a]){const c=D[a]+cost(a,to,e);if(c<D[to]-1e-9){D[to]=c;F[to]=a;q.push(to)}}}return{D,F}}
const tree=(src,rev)=>search(src,rev?inn:out,(a,to,e)=>e.L/vel(e)+(rev?count(to,a):count(a,to))*.45/ROAD[e.t].l+(deg[to]>2?.35:0),i=>occ[i]);
function walk(F,from){const p=[from];let i=from;while(F[i]>=0&&p.length<N)p.push(i=F[i]);return p}
function route(a,b){const t=tree(b,true);return t.D[a]<1e9?walk(t.F,a):null}

// ── Auto
const tail=(a,b,l)=>{const q=lanes.get(lk(a,b,l));return q?.length?q[q.length-1].s-(q[q.length-1].z||0):99};
const clear=(a,b)=>tail(a,b,0)>.3+GAP,nextLane=(a,b,e)=>ROAD[e.t].l<2||tail(a,b,0)>=tail(a,b,1)?0:1;
function put(c){const k=lk(c.p[c.i],c.p[c.i+1],c.l),l=lanes.get(k);l?l.push(c):lanes.set(k,[c])}
function gone(c,lost){if(c.bus!=null){c.dead=true;return}c.dead=true;S.b[c.home].idle++;if(!c.back)S.b[c.dest].inc--;if(lost)S.lost++}
function reroute(){for(const c of cars){if(c.park>0)continue;const has=j=>(j===c.i?adj:out)[c.p[j]].some(x=>x.to===c.p[j+1]&&(c.k!=='tram'||x.e.tram));if(!has(c.i)){gone(c);continue}
  let ok=true;for(let j=c.i+1;j<c.p.length-1;j++)ok&&=has(j);if(ROAD[S.e[key(c.p[c.i],c.p[c.i+1])].t].l<2)c.l=0;
  if(!ok){const at=c.p[c.i+1],q=occ[at]||c.k==='tram'?null:route(at,c.p[c.p.length-1]);if(q)c.p=c.p.slice(0,c.i+1).concat(q);else gone(c)}}cars=cars.filter(c=>!c.dead)}
// Un luogo vicino a una fermata attiva lascia qualche passeggero ai treni
const byRail=d=>S.bus.length&&!Kit.on('strike')&&Object.keys(S.bs).length>1&&Object.keys(S.bs).some(s=>dist(+s,d.i)<=REACH);
function dispatch(){S.b.forEach((d,di)=>{if(d.k<0||d.wait<=d.inc+(byRail(d)?4:0))return;const t=tree(d.i,true);let best=-1,bd=1e8;
  S.b.forEach((h,hi)=>{if(h.k<0&&h.idle>0&&t.D[h.i]<bd&&clear(h.i,t.F[h.i])){bd=t.D[h.i];best=hi}});
  if(best<0)return;const f=S.b[best];if(!route(d.i,f.i))return;f.idle--;d.inc++;const c={p:walk(t.F,f.i),i:0,s:.3,v:0,l:0,o:.095,home:best,dest:di,back:false,park:0,w:0,ok:false};cars.push(c);put(c)})}
function drive(dt){lanes=new Map;for(const c of cars)if(!(c.park>0))put(c);for(const l of lanes.values())l.sort((a,b)=>b.s-a.s);
 if((disT-=dt)<0){disT=.4;dispatch()}
 transit(dt);S.mc=Math.max(S.mc||0,cars.length);
 for(const i in S.n)if(S.n[i].k==='light')phase(+i,S.n[i],dt);
 const ask=new Map;
 for(const l of lanes.values())for(let q=0;q<l.length;q++){const c=l[q],a=c.p[c.i],b=c.p[c.i+1],e=S.e[key(a,b)],last=c.i===c.p.length-2,ne=last?null:S.e[key(b,c.p[c.i+2])];
  let room=9;if(q)room=l[q-1].s-(l[q-1].z||0)-c.s-GAP;else if(last&&c.bus!=null)room=e.L-c.s+.02;else if(ne){c.nl=nextLane(b,c.p[c.i+2],ne);room=e.L-c.s+tail(b,c.p[c.i+2],c.nl)-GAP}
  let v=vel(e)*(c.bus!=null?BUS[c.k].v:1);const junction=!last&&(deg[b]>2||S.n[b]||rdeg[b]);
  if(junction&&!c.ok){room=Math.min(room,e.L-.3-c.s);if(c.s>e.L-.55&&!q)ask.has(b)?ask.get(b).push(c):ask.set(b,[c])}
  if(junction&&c.ok&&S.n[b]?.k!=='light'&&!(e.t>1&&ne.t>1)&&c.s>e.L-.4)v=Math.min(v,1.25*S.fast);
  v=Math.min(v,Math.sqrt(5*Math.max(0,room)));c.v=v<c.v?v:Math.min(v,c.v+(e.t>1?4:2.4)*dt);c.s+=Math.min(c.v*dt,Math.max(0,room));
  c.o+=((ROAD[e.t].l>1?(c.l?.21:.075):.095)-c.o)*Math.min(1,dt*6);
  if(c.v<.12){c.w+=dt;e.h+=dt*.5}else c.w=Math.max(0,c.w-dt*3)}
 for(const[i,l]of ask){if(shut.has(i))continue;const n=S.n[i],st=nodeT[i]??={f:0,l:{}},rank=c=>c.w+(S.e[key(c.p[c.i],i)].t===3?6:0)+(c.k==='tram'?9:0);l.sort((a,b)=>rank(b)-rank(a));
  for(const c of l){const from=c.p[c.i],to=c.p[c.i+2],e=S.e[key(from,i)];if(tail(i,to,c.nl)<=GAP+.02)continue;
   if(n?.k==='light'){const q=from*2+c.l;if(n.gap>0||n.g!==axis(i,from)||S.t<(st.l[q]||0))continue;st.l[q]=S.t+.26;c.ok=true}
   else if(deg[i]<3&&!n)c.ok=true;
   else{if(S.t<st.f)break;st.f=S.t+(n?.k==='round'?.3:ROAD[e.t].hold);c.ok=true;break}}}
 for(const c of cars){if(c.park>0){c.park-=dt;if(c.park<=0){const h=S.b[c.home],d=S.b[c.dest],p=route(d.i,h.i);if(!p){gone(c);continue}if(clear(p[0],p[1])){Object.assign(c,{p,i:0,s:.3,v:0,l:0,ok:false,w:0});put(c)}else c.park=.2}continue}
  const e=S.e[key(c.p[c.i],c.p[c.i+1])];if(c.bus!=null&&c.i===c.p.length-2){if(c.s>=e.L-.06)busArrive(c);continue}
  if(c.s>=e.L-.3&&c.i===c.p.length-2){if(c.back){c.dead=true;S.b[c.home].idle++}else{const d=S.b[c.dest];d.wait=Math.max(0,d.wait-1);d.inc--;c.back=true;c.park=1.2;earn(d,1)}}
  else if(c.s>=e.L){c.s-=e.L;c.i++;c.l=c.nl||0;c.ok=false}
  else if(c.w>40&&c.bus==null)gone(c,true)}
 cars=cars.filter(c=>!c.dead);for(const k in S.e)S.e[k].h*=Math.exp(-dt*.12)}
function earn(d,n){Kit.fx('trip');S.trips+=n;S.money+=S.inc*n;pops.push({i:d.i,t:1,n:S.inc*n})}
function phase(i,n,dt){n.g??=0;n.left??=n.len;n.gap=(n.gap||0)-dt;n.left-=dt;const ax=[...new Set(adj[i].map(x=>axis(i,x.to)))].sort();if(!ax.length)return;
 const q=g=>adj[i].reduce((s,x)=>s+(axis(i,x.to)===g?count(x.to,i):0),0);
 if(n.left<=0||!ax.includes(n.g)||(n.auto&&n.left<n.len-1&&!q(n.g)&&ax.some(q))){let g=ax[(ax.indexOf(n.g)+1)%ax.length];if(n.auto){const o=ax.filter(x=>x!==n.g).sort((a,b)=>q(b)-q(a));if(o.length&&q(o[0]))g=o[0];else if(q(n.g))g=n.g}
  if(g!==n.g)n.gap=.5;n.g=g;n.left=n.len}}

// ── Treni. Un treno prenota tutto il percorso fino alla fermata dopo, così non può nascere uno stallo.
const redge=(a,b)=>S.r[key(a,b)],served=(st,home)=>S.b.filter(b=>(b.k<0)===home&&dist(b.i,st)<=REACH);
const bit=(e,a,b)=>RAIL[e.t].two?(a<b?1:2):3;
const wagons=t=>((t.c||3)-1)*WAGON;
function book(t){for(let j=0;j<t.p.length-1;j++){if(t.cum[j+1]<t.d-wagons(t))continue;const e=redge(t.p[j],t.p[j+1]),k=key(e.a,e.b);resv.set(k,(resv.get(k)||0)|bit(e,t.p[j],t.p[j+1]))}}
function depart(t){if(holds(t,S.st[t.at])){t.w=.5;return}const go=allowed(t),r=search(t.at,radj,(a,b,e)=>e.L/rvel(e),()=>false);let best=null;
 // La meta resta la stessa finché non è raggiunta: se il binario è occupato si aspetta, ma non per sempre
 const can=go.filter(s=>s!==t.at&&r.D[s]<1e9);if(!can.includes(t.goal)){t.goal=null;t.gw=0}
 const l=can.sort((a,b)=>score(t,a)-score(t,b));if(t.goal==null)t.goal=l[0]??null;
 for(const s of (t.gw||0)<9?[t.goal]:l){if(s==null)break;let p=walk(r.F,s).reverse();const cut=p.findIndex((n,j)=>j&&go.includes(n));p=p.slice(0,cut+1);
  if(!p.some((n,j)=>j<p.length-1&&(resv.get(key(n,p[j+1]))||0)&bit(redge(n,p[j+1]),n,p[j+1]))){best=p;t.goal=s;break}}
 if(!best)t.gw=(t.gw||0)+.5;else t.gw=0;
 if(!best){t.w=.5;return}board(t,S.st[t.at]);t.hw=0;
 // La coda resta sui binari già percorsi, se il treno non inverte la marcia
 let past=t.past||[];if(past[past.length-1]===best[1])past=[];let q=past.length;while(q&&redge(past[q-1],past[q]??t.at))q--;past=past.slice(q);
 t.p=[...past,...best];t.cum=[0];for(let j=1;j<t.p.length;j++)t.cum[j]=t.cum[j-1]+redge(t.p[j-1],t.p[j]).L;
 t.i=past.length;t.d=past.length?t.cum[t.i]:Math.min(wagons(t),t.cum[t.cum.length-1]-.05);while(t.i<t.p.length-2&&t.d>=t.cum[t.i+1])t.i++;t.v=0;book(t)}
function arrive(t){const s=t.p[t.p.length-1];t.past=t.p.slice(-5,-1);t.prev=t.p[t.p.length-2];t.at=s;t.p=null;if(t.goal===s)t.goal=null;swap(t,s,S.st[s]);t.w=1.5}
function rail(dt){for(const s in S.st){const st=S.st[s];st.q=Math.min(24,st.q+served(+s,true).reduce((q,b)=>q+b.max,0)*.06*dt)}
 resv=new Map;shut=new Set;for(const t of S.tr)if(t.p){book(t);t.p.forEach((n,j)=>{const g=t.cum[j]-t.d;if(g<1.7&&g>-.3-wagons(t))shut.add(n)})}
 for(const t of S.tr){if(!t.p){if((t.w-=dt)<=0)depart(t);continue}
  const e=redge(t.p[t.i],t.p[t.i+1]),rest=t.cum[t.cum.length-1]-t.d;t.v=Math.min(rvel(e)*(Kit.on('strike')?.5:Kit.on('rain')?.8:1)*(S.ev?.e===key(e.a,e.b)?.25:1),t.v+1.5*dt,Math.sqrt(3.2*Math.max(0,rest))+.12);t.d+=t.v*dt;
  while(t.i<t.p.length-2&&t.d>=t.cum[t.i+1])t.i++;if(rest<=.02)arrive(t)}}
// Dopo una modifica ai binari: i treni senza percorso tornano a una fermata, o vengono rimborsati
function checkTrains(){const st=Object.keys(S.st).map(Number);S.tr=S.tr.filter(t=>{if(t.p?S.st[t.p[t.p.length-1]]&&t.p.every((n,j)=>!j||redge(t.p[j-1],n)):S.st[t.at]){if(t.prev!=null&&!t.p&&!redge(t.prev,t.at))t.prev=null,t.past=[];return true}
  if(!st.length){S.money+=60;return false}Object.assign(t,{p:null,at:st[0],prev:null,past:[],w:1});return true})}

// ── Un passo di simulazione
function step(dt){S.t+=dt;Kit.tick();if(!S.over)S.mt=Math.max(S.mt||0,S.tr.length);const day=today(),h=hour(),m=Kit.lv().m,crowd=Kit.on('match')?S.b[S.ev.b]:null;
 for(const b of S.b)if(b.k>=0&&S.t-b.at>8){b.acc+=dt*(.05+.34*peak(b.k,h))*(1+.2*day+.035*day*day)*S.calm*m*(TRAINS?.27+.08*day:1)+(b===crowd?dt*(TRAINS?.3:.6)*m:0);while(b.acc>=1){b.acc--;b.wait++}}
 let over=0;for(const b of S.b)if(b.wait>S.cap)over+=Math.min(b.wait-S.cap,8)*(b.k===4?1.5:1);
 S.pat=Math.min(100,S.pat+(over?-.16*over-.25:.55)*dt);if(S.pat<=0){S.pat=0;S.over=true;end();return}
 if((S.home-=dt)<0)S.home=spawn(-1)?Math.max(9,17-day*.5)/(.6+.4*m)*(S.b[S.b.length-1].max/2)**.7:2;
 if((S.dest-=dt)<0)S.dest=openPlace()?48+Kit.rnd()*14:2;
 S.rad=Math.min(Math.max(C,R)*.62,S.rad+dt*.02);if(TRAINS)rail(dt);else drive(dt);
 const D=Math.floor((S.t/DAY*24+6)/24);if(D>(S.d||0)){S.d=D;S.money+=40;Kit.dawn();council();save()}}
