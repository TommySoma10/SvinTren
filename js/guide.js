// Primi minuti guidati: nella prima missione una freccia mostra dove premere e che cosa trascinare.
// Guarda soltanto lo stato della partita: gli strumenti e le regole restano quelli di sempre. Si salta quando si vuole.
const Guida=(()=>{
const KEY='gioco-guida-'+GIOCO,seen=()=>!!store(KEY),spd=()=>GIOCO==='strade'?speed_:speed,q=s=>document.querySelector(s);
const press=(t,s,done)=>({t,at:()=>({el:q(s)}),done}),
 BUILD=press('Premi <b>Costruisci</b>: si aprono gli attrezzi.','#bBuild',()=>Kit.building),
 END=press('Hai finito di costruire: premi <b>Fine</b>. Ora puoi guardare e toccare tutto senza cambiare nulla.','#bBuild',()=>!Kit.building),
 TIME=t=>({done:()=>!paused&&spd()>1,get:()=>paused?{t:'La partita è in pausa: premi <b>Riprendi</b>.',el:q('#pause')}:{t:t+'Tocca qui per <b>far correre il tempo</b>.',el:q('#speed')}}),
 GOAL={t:'Questo è il traguardo della missione. Quando lo raggiungi si apre la prossima. Buon lavoro!',at:()=>({el:q('#goalbar')}),ok:1};
// Passo da fare a tasto acceso e con uno strumento scelto: se manca, la freccia torna lì
const work=(t,id,sel,name,at,done)=>({done,get:()=>!Kit.building?{t:'Premi di nuovo <b>Costruisci</b> per andare avanti.',el:q('#bBuild')}:id&&tool!==id?{t:`Scegli <b>${name}</b>.`,el:q(sel)||q('[data-c=strade]')}:{t,...at()}});
const inBox=(x,y,m=0)=>{const b=q('#bottom').getBoundingClientRect(),t=q('#topbar').getBoundingClientRect(),s=q('#side').getBoundingClientRect();return x>34&&x<innerWidth-34&&y>t.bottom+58&&y<b.top-24-m&&!(x>s.left-26&&y<s.bottom+26)};
let memo={};const once=(k,f,good)=>{const m=memo[k];if(m&&(m.at>performance.now()-400||m.v&&good(m.v)))return m.v;memo[k]={v:f(),at:performance.now()};return memo[k].v};
const STEPS={
strade(){const P=v=>project(v[0],v[1],drawH(v[0],v[1])),vis=v=>inBox(...P(v)),good=l=>vis(l[0])&&vis(l[1]);
 // una via nuova che parte dalla strada già presente, su un terreno dove si può davvero costruire
 const find=()=>{let best=null,bs=1e9;for(const i in S.ed){const g=G_[i];for(let s=20;s<g.L-20;s+=22){const a=at(g,s);if(!vis(a))continue;for(const d of[1,-1])for(const len of[120,90,65,48]){const b=[a[0]-a[4]*d*len,a[1]+a[3]*d*len];if(!vis(b))continue;const f=P(a),z=P(b),c=Math.hypot((f[0]+z[0]-innerWidth)/2,(f[1]+z[1]-innerHeight)/2)-len+(innerWidth<700?Math.max(0,Math.max(f[1],z[1])-innerHeight*.52)*12:0);if(c>=bs)continue;const r=plan([[a[0],a[1]],b],0,0);if(!r||r.err||r.cost>S.money||!r.A)continue;bs=c;best=[[a[0],a[1]],b]}}}if(!best&&!document.body.matches(':active')){cam.tx=S.cx;cam.ty=S.cy;cam.td=cam.td>500?330:cam.td*1.18}return best};
 return[BUILD,work('Parti dalla strada, tieni premuto e <b>trascina verso i campi</b>. Poi lascia: nasce una via.','r0','[data-t=r0]','Via',()=>{const l=once('via',find,good);return l?{a:P(l[0]),b:P(l[1])}:{}},()=>S.spent>0),END,
 TIME('Le case crescono da sole ai lati della via. '),{t:'La città chiede case, negozi o industria: la barra più lunga è quella che manca di più.',at:()=>({el:q('.box.now')}),ok:1},GOAL]},
treni(){const P=i=>[(px(i)-cam.x)*cam.z+W/2,(py(i)-cam.y)*cam.z+HH/2],free=i=>i>=0&&!occ[i]&&!deg[i]&&ter[i]!==WATER&&ter[i]!==MOUNT,serve=(i,home)=>S.b.some(b=>(b.k<0)===home&&dist(b.i,i)<=REACH);
 const straight=(a,b)=>{const L=dist(a,b);let c=0,o=a;for(let s=0;s<=L;s+=.1){const i=hexAt(px(a)+(px(b)-px(a))*s/L,py(a)+(py(b)-py(a))*s/L);if(!free(i))return 1e9;if(i!==o){c+=price(o,i,RAIL[0],1.3);o=i}}return c};
 const find=()=>{const A=[],B=[];for(let i=0;i<N;i++)if(free(i)&&inBox(...P(i))){if(serve(i,true))A.push([i,S.b.filter(b=>b.k<0&&dist(b.i,i)<=REACH).length]);if(serve(i,false))B.push(i)}let best=null,bs=1e9;for(const[a,n]of A)for(const b of B){const L=dist(a,b);if(L<2.9||L>14)continue;const v=L-n*3;if(v>=bs)continue;if(straight(a,b)<=S.money-215){bs=v;best=[a,b]}}if(!best)cam.auto=true;return best};
 const net=()=>{const l=[];for(let i=0;i<N;i++)if(rdeg[i]&&ter[i]!==WATER&&ter[i]!==MOUNT)l.push(i);const H=l.filter(i=>serve(i,true)),O=l.filter(i=>serve(i,false));let m=null,bd=2.4;for(const a of H)for(const b of O)if(joined(a,b)){const d=dist(a,b);if(d>bd){bd=d;m=[a,b]}}return m},pair=()=>once('net'+rev,net,()=>true);
 const stops=h=>Object.keys(S.st).map(Number).filter(s=>serve(s,h)),two=()=>stops(true).some(a=>stops(false).some(b=>a!==b&&joined(a,b)));
 const spot=home=>()=>{const p=pair();return p?{p:P(p[home?0:1])}:{}};
 return[BUILD,work('Tieni premuto e <b>trascina dalle case all\'officina</b>: dove passi nasce il binario.','bin','[data-t=bin]','Binario',()=>{const l=once('bin',find,l=>inBox(...P(l[0]))&&inBox(...P(l[1])));return l?{a:P(l[0]),b:P(l[1])}:{}},()=>!!pair()),
 work('Tocca il binario <b>vicino alle case</b>: qui la gente sale.','stop','[data-t=stop]','Fermata',spot(true),()=>two()||stops(true).length>0),
 work('Ora una fermata <b>vicino all\'officina</b>: è lì che vogliono andare.','stop','[data-t=stop]','Fermata',spot(false),two),
 work('Tocca una <b>fermata</b>: il treno parte da lì e fa avanti e indietro.','train','[data-t=train]','Treno',()=>{const s=stops(true)[0];return s==null?{}:{p:P(s)}},()=>S.tr.length>0),END,
 TIME('Il numero sul cartello dice quanti aspettano. '),GOAL]},
metro(){const P=i=>[(S.st[i].x-cam.x)*cam.z,(S.st[i].y-cam.y)*cam.z],line=()=>S.ln[0].s,clear=(a,b)=>S.st.every((s,i)=>{if(i===a||i===b)return true;const A=S.st[a],B=S.st[b],u=B.x-A.x,v=B.y-A.y,t=Math.max(0,Math.min(1,((s.x-A.x)*u+(s.y-A.y)*v)/(u*u+v*v)));return Math.hypot(A.x+u*t-s.x,A.y+v*t-s.y)>Math.max(1.4,22/cam.z)});
 const pick=(from,to,left=0)=>{let m=null,c=1e9;for(const a of from)for(const b of to)if(a!==b&&clear(a,b)){const d=digCost(S.st[a],S.st[b]);if(d<c&&d<=S.money-left){c=d;m=[a,b]}}return m},all=()=>S.st.map((s,i)=>i),more=()=>{const l=line();return l.length?pick([l[l.length-1],l[0]],all().filter(i=>!l.includes(i))):null},show=l=>l?{a:P(l[0]),b:P(l[1])}:{};
 return[BUILD,work('Tieni premuto e <b>trascina da una stazione all\'altra</b>: la galleria si scava da sola, e il primo treno è compreso.','','','',()=>show(pick(all(),all())),()=>line().length>1),
 work('Per allungare la linea <b>riparti da un capo</b>, quello col cerchio tratteggiato, e trascina fino alla prossima stazione.','','','',()=>show(more()),()=>line().length>2||!more()),END,
 {t:'Il colore di ogni passeggero dice dove vuole andare. Qui vedi le mete più richieste in questo momento.',at:()=>({el:q('#nowbox')}),ok:1},
 TIME(''),GOAL]}}[GIOCO]();
// ── Disegno: bersaglio cerchiato, freccia che indica, riquadro con il testo
document.body.insertAdjacentHTML('beforeend','<svg id="gdraw" aria-hidden="true" hidden><path class="ln0"/><path class="ln1"/><circle class="b0"/><circle class="a0"/><rect class="r0"/><circle class="dot" r="9"/><g class="ar"><path d="M0 0L-15 -21H-6V-46H6V-21H15Z"/></g></svg><div id="guida" role="region" aria-label="Guida" hidden><header><small></small><button id="gskip">Salta</button></header><p aria-live="polite"></p><button class="go2" id="gok"></button></div>');
const svg=q('#gdraw'),box=q('#guida'),el=c=>svg.querySelector('.'+c),still=matchMedia('(prefers-reduced-motion:reduce)');let shown='',now=null;
const active=()=>S?.ms==='m0'&&!S.over&&!modal&&(S.gg||!seen()&&!(Kit.stars('m0')&1));
function close(){store(KEY,'1');delete S.gg;memo={};save()}
function next(){S.gd=(S.gd||0)+1;memo={};if(S.gd>=STEPS.length)close()}
function draw(t){let o=null;if(active()){let i=S.gd||0;while(i<STEPS.length&&!STEPS[i].ok&&STEPS[i].done())i++;if(i!==(S.gd||0)){S.gd=i;memo={}}if(i>=STEPS.length)close();else{const s=STEPS[i];o={i,ok:s.ok,...(s.get?s.get():{t:s.t,...s.at()})}}}
 now=o;svg.toggleAttribute('hidden',!o);box.hidden=!o;document.body.classList.toggle('guidata',!!o);if(!o){shown='';return}
 const k=o.i+o.t;if(k!==shown){shown=k;box.querySelector('small').textContent=`Guida, passo ${o.i+1} di ${STEPS.length}`;box.querySelector('p').innerHTML=o.t;const e=o.i===STEPS.length-1;q('#gok').hidden=!o.ok;q('#gok').textContent=e?'Si comincia':'Ho capito';q('#gskip').style.visibility=e?'hidden':''}
 // rettangolo del bersaglio
 let R=null,f=null;if(o.el){const r=o.el.getBoundingClientRect();if(r.width)R=[r.left-4,r.top-4,r.right+4,r.bottom+4]}else if(o.a){f=o.a;R=[Math.min(o.a[0],o.b[0])-28,Math.min(o.a[1],o.b[1])-28,Math.max(o.a[0],o.b[0])+28,Math.max(o.a[1],o.b[1])+28]}else if(o.p){f=o.p;R=[f[0]-26,f[1]-26,f[0]+26,f[1]+26]}
 const set=(c,a)=>{const e=el(c);e.toggleAttribute('hidden',!a);if(a)for(const k in a)e.setAttribute(k,a[k])},T=still.matches?0:t/1000,pul=still.matches?0:Math.sin(t/220)*3;
 set('r0',o.el&&R&&{x:R[0]-pul/2,y:R[1]-pul/2,width:R[2]-R[0]+pul,height:R[3]-R[1]+pul,rx:14});set('a0',f&&{cx:f[0],cy:f[1],r:22+pul});set('b0',o.b&&{cx:o.b[0],cy:o.b[1],r:22-pul});
 const d=o.b&&`M${o.a[0]} ${o.a[1]}L${o.b[0]} ${o.b[1]}`;set('ln0',d&&{d});set('ln1',d&&{d});const u=still.matches?1:Math.min(1,(T%2.2)/1.5);set('dot',d&&{cx:o.a[0]+(o.b[0]-o.a[0])*u,cy:o.a[1]+(o.b[1]-o.a[1])*u});
 // il riquadro va dove copre meno: mai sopra il bersaglio, il più lontano possibile dalle altre barre
 const w=box.offsetWidth,h=box.offsetHeight,VW=innerWidth,VH=innerHeight;if(!R){box.style.transform=`translate(${(VW-w)/2|0}px,${VH*.4|0}px)`;set('ar',null);return}
 const cx=(R[0]+R[2])/2,cy=(R[1]+R[3])/2,G=62,cl=(x,y)=>[Math.max(10,Math.min(VW-w-10,x)),Math.max(10,Math.min(VH-h-10,y))],over=(p,r)=>Math.max(0,Math.min(p[0]+w,r[2])-Math.max(p[0],r[0]))*Math.max(0,Math.min(p[1]+h,r[3])-Math.max(p[1],r[1]));
 const obs=[...document.querySelectorAll('.top .box,#side button,.bottom .box,#msg,#fleet,#goalbar,#event')].map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left,r.top,r.right,r.bottom]);
 const C=[cl(cx-w/2,R[1]-G-h),cl(cx-w/2,R[3]+G),cl(R[0]-G-w,cy-h/2),cl(R[2]+G,cy-h/2),...[0,1,2,3,4,5,6,7,8].flatMap(j=>[cl(10,VH*(.12+j*.08)),cl(VW-w-76,VH*(.12+j*.08))])],keep=o.b?Array.from({length:9},(_,j)=>{const x=o.a[0]+(o.b[0]-o.a[0])*j/8,y=o.a[1]+(o.b[1]-o.a[1])*j/8;return[x-30,y-30,x+30,y+30]}):[R],cost=(p,i)=>keep.reduce((s,r)=>s+over(p,r),0)*20+Math.hypot(p[0]+w/2-cx,p[1]+h/2-cy)*4+obs.reduce((s,r)=>s+over(p,r),0)*3+i*40;
 let bp=C[0],bc=1e12;C.forEach((p,i)=>{const c=cost(p,i)+(box.dataset.i==i&&box.dataset.k===k?-60:0);if(c<bc){bc=c;bp=p;box.dataset.n=i}});box.dataset.i=box.dataset.n;box.dataset.k=k;box.style.transform=`translate(${bp[0]|0}px,${bp[1]|0}px)`;
 // freccia dal riquadro verso il bersaglio
 const bx=Math.max(bp[0]+20,Math.min(bp[0]+w-20,f?f[0]:cx)),by=Math.max(bp[1],Math.min(bp[1]+h,f?f[1]:cy)),tx=f?f[0]:Math.max(R[0],Math.min(R[2],bx)),ty=f?f[1]:Math.max(R[1],Math.min(R[3],by)),an=Math.atan2(ty-by,tx-bx),D=Math.hypot(tx-bx,ty-by),off=(f?27:2)+(still.matches?0:4+Math.sin(t/160)*4);
 set('ar',D>34&&{transform:`translate(${tx-Math.cos(an)*off} ${ty-Math.sin(an)*off}) rotate(${an*180/Math.PI-90}) scale(${Math.max(.6,Math.min(1,(D-off)/48))})`})}
q('#gok').onclick=next;q('#gskip').onclick=close;
const loop=t=>{try{draw(t)}finally{requestAnimationFrame(loop)}};requestAnimationFrame(loop);
return{seen,replay(){S.gg=1;S.gd=0;memo={}},get now(){return now},steps:STEPS.length}})();
