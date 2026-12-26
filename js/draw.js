// Camera e disegno su canvas. Le coordinate del mondo sono in caselle.
const cv=$('cv'),screen2d=cv.getContext('2d'),back=document.createElement('canvas'),back2d=back.getContext('2d');
let g=screen2d,rev=0,backKey='',backCam=null,backAt=0;   // rev cambia a ogni modifica delle reti
const EDGE=90;                                  // lo sfondo è più largo dello schermo: spostandosi si ridisegna di rado
const cam={x:0,y:0,z:40,auto:true};
let lastCam='',W=0,HH=0,barT=90,barB=90,hover=-1,aim=-1,lastHex=-1,heat=false;
const wx=x=>(x-W/2)/cam.z+cam.x,wy=y=>(y-HH/2)/cam.z+cam.y,zoom=z=>Math.max(12,Math.min(110,z));
function size(){const r=DPR();W=innerWidth;HH=innerHeight;cv.width=W*r;cv.height=HH*r;back.width=cv.width+2*EDGE*r;back.height=cv.height+2*EDGE*r;backKey='';backCam=null;bars();if(S)fit(true)}
function bars(){barT=$('topbar').getBoundingClientRect().height+12;barB=HH-$('bottom').getBoundingClientRect().top+6;$('light').style.bottom=barB+4+'px';$('msg').style.top=barT+62+'px';Kit.refresh(barT+8)}
function fit(now){if(!cam.auto)return;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of S.b){const x=px(q.i),y=py(q.i);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}
 const z=Math.max(12,Math.min(78,W/(c-a+3),(HH-barT-barB)/(d-b+2.4))),k=now||Math.abs(z-cam.z)<.15&&Math.abs((a+c)/2-cam.x)<.01&&Math.abs((b+d)/2-.2-(barT-barB)/2/z-cam.y)<.01?1:.05;cam.z+=(z-cam.z)*k;cam.x+=((a+c)/2-cam.x)*k;cam.y+=((b+d)/2-.2-(barT-barB)/2/z-cam.y)*k}
function hexAt(x,y){let m=-1,md=.36;const r=Math.round(y/H);for(let q=r-1;q<=r+1;q++)for(let c=Math.floor(x)-1;c<=x+1;c++)if(q>=0&&q<R&&c>=0&&c<C){const i=id(c,q),d=(px(i)-x)**2+(py(i)-y)**2;if(d<md){md=d;m=i}}return m}
// Contorno morbido di un insieme di caselle: segue i lati esterni degli esagoni e smussa gli angoli (Chaikin)
function outline(cells,has){const next=new Map,A=1/Math.sqrt(3),K=(x,y)=>Math.round(x*50)+','+Math.round(y*50),DIR=[[1,0],[.5,H],[-.5,H],[-1,0],[-.5,-H],[.5,-H]],path=new Path2D;
 for(const[x,y]of cells)for(let k=0;k<6;k++){const[u,v]=DIR[k];if(has(x+u,y+v))continue;const a=TAU*(k-.5)/6,b=TAU*(k+.5)/6,p=[x+Math.cos(a)*A,y+Math.sin(a)*A],q=[x+Math.cos(b)*A,y+Math.sin(b)*A];next.set(K(...p),[p,K(...q)])}
 while(next.size){let[k]=next.keys(),l=[];while(next.has(k)){const[p,n]=next.get(k);next.delete(k);l.push(p);k=n}
  for(let it=0;it<3;it++){const o=[];for(let i=0;i<l.length;i++){const p=l[i],q=l[(i+1)%l.length];o.push([p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75])}l=o}
  l.forEach((p,i)=>path[i?'lineTo':'moveTo'](...p));path.closePath()}return path}
// Tratti e caselle che coprirebbero un punto: ciò che vi sta sopra (case, alberi) sparisce quando si costruisce
function under(x,y,q){const e=[],n=[],l=[],r0=Math.floor(y/H);for(let r=r0-1;r<=r0+2;r++)for(let c=Math.floor(x)-2;c<=x+2;c++)if(r>=0&&c>=0&&r<R&&c<C){const i=id(c,r),d=Math.hypot(px(i)-x,py(i)-y);if(d<1.4)l.push(i);if(d<.72+q)n.push(i)}
 for(const a of l)for(const b of l)if(a<b&&dist(a,b)<1.1&&segD(x,y,[[px(a),py(a)],[px(b),py(b)]])<.29+q)e.push(key(a,b));return{e,n}}
const covered=u=>u.e.some(k=>S.e[k]||S.r[k])||u.n.some(i=>occ[i]||S.st[i]);
// Prepara il paesaggio fisso, un po' oltre i bordi per le mappe con geografia propria
function scenery(f){const M=mapOf(S.map),m=M.f?9:3,n=noise(S.seed+3),all=new Map,K=(x,y)=>Math.round(x*2)+','+Math.round(y/H),U=unitOf(C,R);let s=S.seed*97+13;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let r=-m*2;r<R+m*2;r++)for(let c=-m;c<C+m;c++){const x=c+(r&1)*.5,y=r*H;all.set(K(x,y),[x,y,f(c,r),r>=0&&c>=0&&r<R&&c<C?id(c,r):-1])}
 const at=(x,y)=>all.get(K(x,y))?.[2]??WATER,cells=[...all.values()],shape=t=>outline(cells.filter(q=>t(q[2])),(x,y)=>t(at(x,y)));
 P={land:shape(t=>t!==WATER),t:{},dots:new Path2D,trees:[],peaks:[],reeds:new Path2D,waves:new Path2D,boats:[],fields:[],blocks:[],parks:[],lanes:new Path2D,tint:new Path2D,pools:[],ways:[],shine:[]};
 for(const t of[WOOD,HILL,MOUNT,MARSH])P.t[t]=shape(q=>q===t||t===HILL&&q===MOUNT);
 const A=M.at||[0,0],town=(x,y)=>at(x,y)===LAND&&(!M.urb||M.urb((x-C/2)/U,(y-R*H/2)/U))&&Math.hypot((x-C/2)/U-A[0],(y-R*H/2)/U-A[1])<(M.urb?.8:.5)+n(x/3+70,y/3+70)*.4;P.city=outline(cells.filter(q=>town(q[0],q[1])),town);
 const wide=(x,y)=>[[1,0],[-1,0],[.5,H],[-.5,H],[.5,-H],[-.5,-H],[2,0],[-2,0],[0,2*H],[0,-2*H]].every(([u,v])=>at(x+u,y+v)===WATER);
 const tree=(x,y,r,k)=>P.trees.push([under(x,y,r*.5),x,y,r,k]);
 for(const[x,y,t,i]of cells){const z=n(x/3+70,y/3+70),j=()=>rnd()-.5;
  if(t===WATER){if(rnd()<.3){const u=x+j()*.5,v=y+j()*.4;P.waves.moveTo(u-.16,v);P.waves.quadraticCurveTo(u-.08,v-.07,u,v);P.waves.quadraticCurveTo(u+.08,v+.07,u+.16,v)}if(wide(x,y)&&rnd()<.03)P.boats.push([i,x,y,rnd()]);if(P.shine.length<140&&(x*7+y*13|0)%3===0)P.shine.push([x+.2,y-.15]);continue}
  if(i>=0){P.dots.moveTo(x+.03,y);P.dots.arc(x,y,.03,0,TAU)}
  if(t===WOOD)for(let k=0;k<8;k++)tree(x+[-.34,-.08,.2,.4,-.2,.08,.34,-.36][k]+j()*.12,y+[-.28,-.32,-.22,-.04,-.02,.1,.26,.24][k]+j()*.12,.1+.08*rnd(),rnd()<.2?1:0);
  else if(t===MOUNT){P.peaks.push([i,x+j()*.25,y+j()*.12,.75+.75*n(x*.45+60,y*.45+60)]);if(rnd()<.6)P.peaks.push([i,x+j()*.8,y+.24,.35+.25*rnd()])}
  else if(t===HILL){if(rnd()<.5)for(let k=0;k<3;k++)tree(x-.25+k*.17,y+j()*.6,.08+rnd()*.04,0)}
  else if(t===MARSH){for(let k=0;k<4;k++){const u=x+j()*.8,v=y+j()*.7;for(const q of[-.06,0,.06]){P.reeds.moveTo(u,v);P.reeds.lineTo(u+q,v-.16)}}if(rnd()<.5)P.pools.push([x+j()*.3,y+j()*.3,.16+rnd()*.12])}
  else if(town(x,y)){for(const[u,v]of[[1,0],[.5,H]])if(town(x+u,y+v)){P.lanes.moveTo(x,y);P.lanes.lineTo(x+u,y+v);P.ways.push([x,y,u,v])}
   // isolato a rombo fra quattro vie, inclinato come la griglia
   if([[1,0],[.5,H],[1.5,H]].every(([u,v])=>town(x+u,y+v))){const sk=v=>v*.577;if(n(x*.9+20,y*.9)<.2){P.parks.push([under(x+.75,y+H/2,.1),x,y]);for(let k=0;k<6;k++){const v=.24+(k%2)*.36;tree(x+.3+(k/2|0)*.22+sk(v)+j()*.05,y+v,.075+rnd()*.035,0)}}
    else for(const v of[.13,.335,.54]){let u=.14;while(u<.8){const w=Math.min(.87-u,.14+rnd()*.2),h=.15+rnd()*.03;if(w>.09&&rnd()<.92)P.blocks.push([under(x+u+w/2+sk(v+h/2),y+v+h/2,w*.3),x+u+sk(v),y+v,w,h,rnd()]);u+=w+.03}}}}
  else{if(z>.55)P.fields.push([x,y,n(x/3+9,y/3)*4|0,n(x/4+9,y/4)>.5]);if(rnd()<.4)tree(x+j()*.7,y+j()*.7,.08+rnd()*.06,rnd()<.3?1:0);if(z<.4){P.tint.moveTo(x+.7,y);P.tint.arc(x,y,.7,0,TAU)}}}
 // viali e ferrovie della città vera, sotto a quello che si costruisce
 for(const[k,l]of[['av',M.geo?.s],['old',M.geo?.r]]){P[k]=new Path2D;for(const p of l||[])for(let i=0;i<p.length;i+=2)P[k][i?'lineTo':'moveTo'](C/2+p[i]*U/GK,R*H/2+p[i+1]*U/GK)}
 P.meadow=Det.meadow(cells,town,LAND);P.peaks.sort((a,b)=>a[2]-b[2]);P.trees.sort((a,b)=>a[2]-b[2])}
// Punto a mezza casella da a verso b
const half=(a,b)=>{const L=dist(a,b);return[px(a)+(px(b)-px(a))*.5/L,py(a)+(py(b)-py(a))*.5/L]};
const flip=(a,q)=>[2*px(a)-q[0],2*py(a)-q[1]];
// Posizione e angolo lungo un percorso, con gli angoli arrotondati e spostamento a destra
function along(p,i,s,off){const a=p[i],b=p[i+1],L=dist(a,b);let p0,p1,p2,u;
 if(s<.5){p1=[px(a),py(a)];p2=half(a,b);p0=i?half(a,p[i-1]):flip(a,p2);u=.5+s}else if(s>=L-.5){p0=half(b,a);p1=[px(b),py(b)];p2=i+2<p.length?half(b,p[i+2]):flip(b,p0);u=Math.min(1,s-L+.5)}
 else{const an=Math.atan2(py(b)-py(a),px(b)-px(a));return[px(a)+Math.cos(an)*s-Math.sin(an)*off,py(a)+Math.sin(an)*s+Math.cos(an)*off,an]}
 const f=k=>(1-u)**2*p0[k]+2*u*(1-u)*p1[k]+u*u*p2[k],q=k=>(1-u)*(p1[k]-p0[k])+u*(p2[k]-p1[k]),an=Math.atan2(q(1),q(0));return[f(0)-Math.sin(an)*off,f(1)+Math.cos(an)*off,an]}
const box=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},disc=(x,y,r,c)=>{if(c)g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
function poly(c,...p){g.fillStyle=c;g.beginPath();for(let k=0;k<p.length;k+=2)g[k?'lineTo':'moveTo'](p[k],p[k+1]);g.closePath();g.fill()}
function text(s,x,y,f='800 24px'){g.save();g.translate(x,y);g.scale(.01,.01);g.font=f+' Overpass,sans-serif';g.fillText(s,0,1);g.restore()}
// Tracciato di una rete: tratti in superficie e raccordi curvi dove si incontrano due soli tratti
// cut: distanza dal centro a cui la segnaletica si ferma prima di un incrocio (0 = arriva in mezzo)
const STOPL=.45,node=i=>adj[i].length>2||S.n[i]||occ[i];
function trace(links,f,cut=0){g.beginPath();for(let i=0;i<N;i++){const l=links[i];if(!l.length)continue;for(const{to,e}of l)if(to>i&&!e.long&&f(e)&&e.L<1.1){g.moveTo(...half(i,to));g.lineTo(...half(to,i))}
  if(l.length===2&&!occ[i]&&!S.n[i]&&f(l[0].e)&&f(l[1].e)){g.moveTo(...half(i,l[0].to));g.quadraticCurveTo(px(i),py(i),...half(i,l[1].to))}
  else for(const{to,e}of l)if(f(e)){const h=half(i,to),k=cut&&node(i)?cut*2:0;g.moveTo(...h);g.lineTo(px(i)+(h[0]-px(i))*k,py(i)+(h[1]-py(i))*k)}}g.stroke()}
const line=(links,w,c,f=()=>1,cut=0)=>{g.strokeStyle=c;g.lineWidth=w;trace(links,f,cut)};
const wet=e=>e.L<1.1&&(ter[e.a]===WATER||ter[e.b]===WATER),high=e=>e.L<1.1&&(ter[e.a]===MOUNT||ter[e.b]===MOUNT);
function rails(){if(!Object.keys(S.r).length)return;const a=radj,two=e=>RAIL[e.t].two,av=e=>e.t===2;g.lineCap=g.lineJoin='round';
 g.save();g.translate(.04,.09);line(a,.54,'#1b4a6640',wet);g.restore();line(a,.6,'#7f8b92',wet);line(a,.56,'#f4f5f1',wet);
 line(a,.38,'#968f84',e=>!two(e));line(a,.52,'#968f84',two);line(a,.35,'#c9c2b6',e=>!two(e));line(a,.49,'#c9c2b6',two);line(a,.49,'#dfe3e4',av);
 g.lineCap='butt';g.setLineDash([.04,.075]);line(a,.26,'#77675a',e=>!two(e));line(a,.42,'#77675a',e=>two(e)&&!av(e));line(a,.42,'#a9b3b8',av);g.setLineDash([]);g.lineCap='round';
 line(a,.155,'#27323b',e=>!two(e));line(a,.105,'#b3aa9d',e=>!two(e));
 for(const[w,c,d]of[[.33,'#27323b','#27323b'],[.28,'#b3aa9d','#d3d9db'],[.12,'#27323b','#27323b'],[.07,'#dcd6cb','#eef1f1']]){line(a,w,c,e=>two(e)&&!av(e));line(a,w,d,av)}
 g.lineCap='butt';g.setLineDash([.05,.05]);line(a,.05,'#e09a00',high);
 const el=e=>e.el;g.setLineDash([.045,.455]);line(a,.66,'#2e3d49',el);g.setLineDash([]);line(a,.035,'#ffd23f',el)}  // pali e filo elettrico  // cremagliera
const ASF='#5d6872',FAST='#4b5661',HWY='#3b4650';
function roads(){const a=adj,t=(...l)=>e=>l.includes(e.t),big=t(2,3),small=e=>e.t!==2&&e.t!==3;g.lineCap=g.lineJoin='round';
 // ponti, ombre, cordoli
 g.save();g.translate(.05,.11);line(a,.56,'#1b4a6644',e=>wet(e)&&small(e));line(a,.78,'#1b4a6644',e=>wet(e)&&big(e));g.restore();
 line(a,.62,'#7f8b92',e=>wet(e)&&small(e));line(a,.84,'#7f8b92',e=>wet(e)&&big(e));line(a,.62,'#8b8579',high);
 line(a,.54,'#8e989c',small);line(a,.6,'#8e989c',t(1));line(a,.76,'#8e989c',t(2));line(a,.8,'#23683f',t(3));
 line(a,.5,'#f7f6f0',small);line(a,.56,'#f7f6f0',t(1));line(a,.72,'#eef0ee',t(2));line(a,.74,'#3f9a62',t(3));
 // asfalto
 line(a,.4,ASF,small);line(a,.45,ASF,t(1));line(a,.66,FAST,t(2));line(a,.68,HWY,t(3));
 // segnaletica: si interrompe alla linea d'arresto
 g.lineCap='butt';const c=STOPL,land=e=>small(e);
 line(a,.375,'#ffffffb0',e=>e.t===0||e.t>3,c);line(a,.35,ASF,e=>e.t===0||e.t>3,c);line(a,.425,'#ffffffb0',t(1),c);line(a,.4,ASF,t(1),c);
 g.setLineDash([.1,.09]);line(a,.024,'#fff',e=>(e.t===0||e.t>3)&&!e.w,c);g.setLineDash([]);
 line(a,.07,'#fff',e=>e.t===1&&!e.w,c);line(a,.044,'#6bab59',e=>e.t===1&&!e.w,c);
 line(a,.61,'#fff',big,c);line(a,.575,FAST,t(2),c);line(a,.575,HWY,t(3),c);
 g.setLineDash([.13,.12]);line(a,.302,'#fff',big,c);g.setLineDash([]);line(a,.262,FAST,t(2),c);line(a,.262,HWY,t(3),c);
 line(a,.05,'#cfd6d8',t(2),c);line(a,.07,'#fff',t(3),c);line(a,.04,'#3f9a62',t(3),c);
 g.setLineDash([.06,.06]);line(a,.5,'#d9482f',high,c);g.setLineDash([]);line(a,.455,ASF,high,c);g.setLineDash([.1,.09]);line(a,.024,'#fff',e=>high(e)&&!e.w,c);g.setLineDash([]);
 // incroci: strisce pedonali e linee d'arresto
 for(let i=0;i<N;i++){const l=adj[i];if(l.length<3||occ[i])continue;const X=px(i),Y=py(i);for(const{to,e}of l){if(e.L>1.1)continue;const w=e.t===3?.3:e.t===2?.29:.19,inw=!e.w||(e.w>0)===(e.b===i);g.save();g.translate(X,Y);g.rotate(Math.atan2(py(to)-Y,px(to)-X));g.fillStyle='#fff';
   if(e.t<2&&!wet(e)&&!high(e))for(let y=-.165;y<.15;y+=.066)g.fillRect(.362,y,.066,.036);if(inw)g.fillRect(.446,-w,.026,w-.02);
   if(e.t>1&&inw)for(const y of[-.21,-.075])arrow(.62,y,Math.PI,.05);g.restore()}}
 const tr=e=>e.tram;g.lineCap='round';line(a,.225,'#d7dcde',tr);line(a,.185,'#6d7881',tr);line(a,.075,'#d7dcde',tr);line(a,.035,'#6d7881',tr);
 for(const e of Object.values(S.e))if(e.tram&&e.L>1.1){g.strokeStyle='#d7dcde';g.lineWidth=.03;g.beginPath();g.moveTo(px(e.a),py(e.a));g.lineTo(px(e.b),py(e.b));g.stroke()}
 g.fillStyle='#fff';for(const e of Object.values(S.e))if(e.w){const an=Math.atan2(py(e.b)-py(e.a),px(e.b)-px(e.a))+(e.w<0?Math.PI:0),m=(px(e.a)+px(e.b))/2,n=(py(e.a)+py(e.b))/2;arrow(m,n,an,.1)}
}
// Freccia dipinta sull'asfalto
function arrow(x,y,a,s){g.save();g.translate(x,y);g.rotate(a);g.beginPath();[[-1.3,-.18],[.1,-.18],[.1,-.65],[1.3,0],[.1,.65],[.1,.18],[-1.3,.18]].forEach(([u,v],k)=>g[k?'lineTo':'moveTo'](u*s,v*s));g.fill();g.restore()}
// Lotti: giardino e vialetto per le case, piazzale con posti auto per i luoghi
const STALL=.145,lotOf=b=>b.lot||4,stallAt=(b,k)=>[px(b.i)-4*STALL+STALL*(k+.5),py(b.i)+.35,-Math.PI/2],driveAt=(b,k)=>{const p=Math.min(.125,.94/b.max);return[px(b.i)+(k-(b.max-1)/2)*p,py(b.i)+.33]};
function yards(){for(const b of S.b){const x=px(b.i),y=py(b.i),home=b.k<0,w=home?.5:.63,t=home?-.44:-.47;g.fillStyle='#8e989c';box(x-w-.02,y+t-.02,w*2+.04,.98-(home?.06:0)+.04,.1);g.fillStyle=home?'#b9d99b':'#f7f6f0';box(x-w,y+t,w*2,.98-(home?.06:0),.09)}}
function lots(){for(const b of S.b){const x=px(b.i),y=py(b.i);if(TRAINS){Det.yard(b);continue}
 if(b.k<0){const p=Math.min(.125,.94/b.max),w=p*b.max;g.fillStyle='#8b959b';box(x-w/2-.03,y+.17,w+.06,.31,.03);g.fillStyle='#fff';for(let k=0;k<=b.max;k++)g.fillRect(x-w/2+k*p-.006,y+.22,.012,.22);continue}
 const n=lotOf(b);g.fillStyle=ASF;box(x-.59,y-.43,1.18,.94,.06);g.fillStyle='#d9d5ca';box(x-.47,y-.4,.94,.54,.04);g.fillStyle='#fff';for(let k=0;k<=n;k++)g.fillRect(x-4*STALL+k*STALL-.008,y+.2,.016,.29);g.fillRect(x-4*STALL,y+.2,n*STALL,.014);
 if(n<8){g.fillStyle='#a8cf90';box(x+.03,y+.2,.55,.3,.05);for(const u of[.14,.31,.48]){disc(x+u,y+.35,.08,'#4f9a5f');disc(x+u-.02,y+.33,.05,'#74b878')}}}}
// Parti che cambiano a ogni istante: passaggi a livello e semafori
function signals(){
 for(let i=0;i<N;i++)if(deg[i]&&rdeg[i])for(const{to}of adj[i]){const an=Math.atan2(py(to)-py(i),px(to)-px(i));g.save();g.translate(px(i),py(i));g.rotate(an);const down=shut.has(i);g.fillStyle='#fff';g.fillRect(.34,-.2,.035,.4);if(down){g.fillStyle='#ff4a4a';for(let k=0;k<3;k++)g.fillRect(.34,-.2+k*.15,.035,.08)}disc(.36,.25,.045,down?'#ff4a4a':'#35c46f');g.restore()}
 for(const i in S.n){const n=S.n[i],x=px(+i),y=py(+i);if(n.k==='round'){const ring=(r,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};disc(x,y,.47,'#f7f6f0');disc(x,y,.42,ASF);for(const{to}of adj[i]){const a=Math.atan2(py(to)-y,px(to)-x);g.strokeStyle=ASF;g.lineWidth=.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*.5,y+Math.sin(a)*.5);g.stroke();g.strokeStyle='#fff';g.lineWidth=.03;g.setLineDash([.05,.04]);g.beginPath();g.arc(x,y,.42,a-.45,a);g.stroke();g.setLineDash([])}disc(x,y,.185,'#f7f6f0');disc(x,y,.15,'#8cc276');disc(x,y,.075,'#4f9a5f');disc(x-.02,y-.02,.045,'#74b878')}
  else for(const{to}of adj[i]){const a=Math.atan2(py(to)-y,px(to)-x),X=x+Math.cos(a)*.47+Math.sin(a)*.27,Y=y+Math.sin(a)*.47-Math.cos(a)*.27,go=n.g===axis(+i,to)&&!(n.gap>0);g.save();g.translate(X,Y);g.rotate(a);g.fillStyle='#17222c';box(-.1,-.055,.2,.11,.04);disc(-.045,0,.036,go?'#4a5661':'#ff3b30');disc(.045,0,.036,go?'#38e07f':'#4a5661');g.restore()}
  if(+i===sel){g.strokeStyle='#0b57c2';g.lineWidth=.06;g.beginPath();g.arc(x,y,.6,0,TAU);g.stroke()}}}
// Opere lunghe: portali per le gallerie, impalcato con ombra per ponti e viadotti
function longs(deck){for(const[set,rail]of[[S.e,0],[S.r,1]])for(const e of Object.values(set)){if(e.L<1.1)continue;const under=rail?e.t===4:e.t===5;if(under===deck)continue;
  const A=half(e.a,e.b),B=half(e.b,e.a),an=Math.atan2(B[1]-A[1],B[0]-A[0]),l=e.L-1;g.save();g.translate(...A);g.rotate(an);
  if(under){g.strokeStyle='#5d6872aa';g.lineWidth=.04;g.setLineDash([.12,.09]);for(const s of[-.2,.2]){g.beginPath();g.moveTo(.1,s);g.lineTo(l-.1,s);g.stroke()}g.setLineDash([]);for(const x of[0,l]){g.fillStyle='#b9b4a8';box(x-.13,-.33,.26,.66,.08);g.fillStyle='#17222c';box(x-.08,-.22,.16,.44,.05)}}
  else{g.save();g.rotate(-an);g.translate(.1,.24);g.rotate(an);g.fillStyle='#17222c44';g.fillRect(0,-.23,l,.46);g.restore();let sea=0;for(let q=.5;q<l;q+=.5){const i=hexAt(A[0]+Math.cos(an)*q,A[1]+Math.sin(an)*q);if(i>=0&&ter[i]===WATER)sea++}
   g.fillStyle='#7f8b92';g.fillRect(-.06,-.29,l+.12,.58);g.fillStyle='#f7f6f0';g.fillRect(-.06,-.265,l+.12,.53);g.fillStyle=rail?'#c9c2b6':ASF;g.fillRect(-.06,-.2,l+.12,.4);if(!rail){g.fillStyle='#ffffffb0';for(const y of[-.187,.175])g.fillRect(-.06,y,l+.12,.012)}
   if(rail){g.fillStyle='#2a2030';for(const y of[-.15,-.05,.05,.15])g.fillRect(-.06,y-.012,l+.12,.024)}else{g.strokeStyle='#fff';g.lineWidth=.024;g.setLineDash([.1,.09]);g.beginPath();g.moveTo(0,0);g.lineTo(l,0);g.stroke();g.setLineDash([])}
   if(sea>1&&l>1.4)for(const x of[l*.25,l*.75]){g.strokeStyle='#ff6b4a';g.lineWidth=.025;g.beginPath();for(const s of[-.26,.26])for(const k of[-.22,-.12,.12,.22]){g.moveTo(x,s*1.25);g.lineTo(x+l*k,s)}g.stroke();g.fillStyle='#e2472c';g.fillRect(x-.05,-.36,.1,.72)}}
  g.restore()}}
const isDeck=(p,i,s,set)=>{const e=set[key(p[i],p[i+1])];return e&&e.L>1.1&&s>.4&&s<e.L-.4?(set===S.r?e.t===4:e.t===5)?-1:1:0}; // -1 sotto terra, 1 sopraelevato
function carShape(c){g.fillStyle='#0d1f2b55';box(-.115,-.05,.25,.13,.045);g.fillStyle=c;box(-.125,-.063,.25,.126,.045);g.fillStyle='#24323d';box(.012,-.05,.05,.1,.018);box(-.095,-.046,.032,.092,.014);g.fillStyle='#ffffff55';box(-.058,-.046,.066,.092,.02);g.fillStyle='#fff6c4';g.fillRect(.108,-.052,.014,.028);g.fillRect(.108,.024,.014,.028);g.fillStyle='#e23b2e';g.fillRect(-.124,-.05,.012,.026);g.fillRect(-.124,.024,.012,.026)}
function drawCars(list){for(const[x,y,a,c]of list){g.save();g.translate(x,y);g.rotate(a);if(c.bus!=null){const t=S.bus.find(t=>t.u===c.bus);busBody(c.k,VCOL[c.bus%VCOL.length],t?.cargo)}else carShape(c.back?'#f4f6f6':KINDS[S.b[c.dest].k].c);g.restore()}}
const blend=(p,q,u)=>{u=u<0?0:u>1?1:u*u*(3-2*u);let d=q[2]-p[2];d=Math.atan2(Math.sin(d),Math.cos(d));return[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+d*u]};
// Posizione di un'auto: gira attorno alla rotatoria, entra ed esce dal suo posto
function place(c){const q=along(c.p,c.i,c.s,c.o),b=S.b[c.dest];if(c.park>0)return blend(q,stallAt(b,c.st||0),(PARK-c.park)/.7);
 for(const n of[c.p[c.i],c.p[c.i+1]])if(S.n[n]?.k==='round'){const X=px(n),Y=py(n),d=Math.hypot(q[0]-X,q[1]-Y);if(d<.3&&d>.001){q[0]=X+(q[0]-X)/d*.3;q[1]=Y+(q[1]-Y)/d*.3}}
 return c.out>0&&b?blend(stallAt(b,c.st||0),q,1-c.out/.7):q}
function trainBits(){const o=[];for(const t of S.tr)for(let k=0;k<=t.k.length;k++){let p=t.p,d,cum=t.cum;if(!p){if(t.prev==null){if(!radj[t.at]?.length)continue;p=[t.at,radj[t.at][0].to]}else p=[t.at,...(t.past?.length?t.past.slice().reverse():[t.prev])];for(let j=1;j<p.length;j++)if(!S.r[key(p[j-1],p[j])]){p=p.slice(0,j);break}if(p.length<2)continue;cum=[0];for(let j=1;j<p.length;j++)cum[j]=cum[j-1]+S.r[key(p[j-1],p[j])].L;d=Math.min(k*WAGON,cum[p.length-1]-.05)}else d=Math.max(0,t.d-k*WAGON);
  let i=0;while(i<p.length-2&&d>=cum[i+1])i++;const s=d-cum[i],e=S.r[key(p[i],p[i+1])];if(!e)continue;const q=along(p,i,s,RAIL[e.t].two?(t.p?.1:-.1):0);if(!t.p)q[2]+=Math.PI;o.push([...q,k,t,isDeck(p,i,s,S.r)])}return o}
function drawTrains(l){for(const[x,y,a,k,t]of l.slice().reverse()){g.save();g.translate(x,y);g.rotate(a);carBody(t,k);g.restore()}}
function station(i,s){Det.platform(i,s);g.textAlign='center';g.textBaseline='middle';railSign(i,s)}
function building(b,night){const lit=night>.2?'#ffe27a':'#5b7f95',grow=Math.max(.4,Math.min(1,.4+(S.t-b.at)*2)),win=(l,s=.08)=>{g.fillStyle=lit;for(const[x,y]of l)g.fillRect(x,y,s,s)},wall=(x,y,w,h,c='#fff6e6',d='#e2cfae')=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle=d;g.fillRect(x+w*.64,y,w*.36,h)};
 const n=TRAINS||b.k>=0?0:Math.min(b.max,b.idle);for(let k=0;k<n;k++){const[u,v]=driveAt(b,k);g.save();g.translate(u,v);g.rotate(-Math.PI/2);g.scale(.84,.8);carShape(['#e9edee','#8fa3b0','#c9573f','#4d6b86'][(b.i+k)%4]);g.restore()}
 g.save();g.translate(px(b.i),py(b.i));g.scale(grow,grow);
 if(b.k<0){g.translate(0,-.15);g.scale(1.42,1.42);poly('#1d2f2a33',-.2,.2,.24,.2,.42,.32,-.02,.32);
  if(b.h===0){wall(-.23,-.08,.46,.3);poly('#ec7f6a',-.3,-.06,-.13,-.31,.13,-.31,.06,-.06);poly('#c4574a',.06,-.06,.13,-.31,.3,-.06);win([[-.16,.02]],.09);g.fillStyle='#3d4a55';g.fillRect(-.02,.05,.08,.17);Det.house(lit)}
  else if(b.h===1){[['#ffd9b0',-.36],['#f7b7a3',-.12],['#ffe9a8',.12]].forEach(([c,x])=>{g.fillStyle=c;g.fillRect(x,-.12,.24,.34);poly('#c4574a',x-.01,-.1,x+.12,-.3,x+.25,-.1);g.fillStyle=lit;g.fillRect(x+.08,-.05,.08,.08);g.fillStyle='#3d4a55';g.fillRect(x+.08,.08,.08,.14)})}
  else if(b.h===2){wall(-.27,-.38,.54,.6,'#f6d5b3','#d3a880');g.fillStyle='#c4574a';g.fillRect(-.31,-.43,.62,.08);win([-.2,-.05,.1].flatMap(x=>[-.28,-.12,.04].map(y=>[x,y])),.09)}
  else{wall(-.21,-.86,.42,1.08,'#d9ecf0','#9fc0ca');g.fillStyle='#24323d';g.fillRect(-.23,-.9,.46,.06);g.fillRect(-.02,-1.04,.03,.16);win([-.15,-.03,.1].flatMap(x=>[0,1,2,3,4,5,6].map(k=>[x,-.78+k*.13])),.07)}}
 else{const K=KINDS[b.k];g.translate(0,-.17);g.scale(1.3,1.3);poly('#1d2f2a33',-.3,.22,.34,.22,.52,.36,-.1,.36);let door=true;
  if(b.k===8){door=false;landmark(b.form,K,lit)}
  else if(b.k===7){door=false;g.fillStyle=K.d;g.beginPath();g.ellipse(0,.02,.42,.27,0,0,TAU);g.fill();g.fillStyle='#fff6e6';g.beginPath();g.ellipse(0,-.03,.42,.25,0,0,TAU);g.fill();g.fillStyle=K.c;g.beginPath();g.ellipse(0,-.03,.34,.19,0,0,TAU);g.fill();g.fillStyle='#3f9a48';box(-.2,-.12,.4,.18,.03);g.fillStyle='#fff';g.fillRect(-.008,-.12,.016,.18);if(night>.2)for(const s of[-1,1])disc(s*.38,-.22,.04,'#fff6b0')}
  else if(b.k===6){door=false;wall(-.34,-.02,.4,.26);poly(K.c,-.38,-.02,-.28,-.16,.02,-.16,.1,-.02);[['#ff6b4a',.1,.12],['#ffc93d',.24,.12],[K.d,.17,0]].forEach(([c,x,y])=>{g.fillStyle=c;g.fillRect(x,y,.13,.11)});g.strokeStyle=K.d;g.lineWidth=.05;g.beginPath();g.moveTo(.16,.0);g.lineTo(.16,-.42);g.lineTo(.4,-.42);g.moveTo(.16,-.42);g.lineTo(-.02,-.42);g.stroke();g.lineWidth=.02;g.beginPath();g.moveTo(.34,-.42);g.lineTo(.34,-.22);g.stroke();win([[-.28,.05],[-.14,.05]])}
  else if(b.k===5){wall(-.33,-.3,.3,.54,'#d6f1ec','#8fcdc3');wall(-.01,-.5,.32,.74,K.c,K.d);win([-.28,-.17].flatMap(x=>[-.22,-.08,.06].map(y=>[x,y])),.07);win([.04,.15].flatMap(x=>[-.43,-.3,-.17,-.04].map(y=>[x,y])),.07)}
  else{wall(-.34,-.1,.68,.34);
   if(b.k===0){for(let k=0;k<3;k++){const x=-.34+k*.227;poly(K.c,x,-.1,x,-.32,x+.227,-.1)}g.fillStyle=K.d;g.fillRect(.2,-.46,.09,.36);g.fillStyle='#fff6e6';g.fillRect(.2,-.41,.09,.05)}
   else if(b.k===1){poly(K.d,-.34,-.1,-.26,-.34,.26,-.34,.34,-.1);for(let k=0;k<6;k++){g.fillStyle=k%2?'#fff6e6':K.c;box(-.39+k*.13,-.13,.13,.13,[0,0,.06,.06])}}
   else if(b.k===2){g.fillStyle=K.c;g.beginPath();g.arc(0,-.1,.27,Math.PI,0);g.fill();g.fillStyle=K.d;g.beginPath();g.moveTo(0,-.1);g.arc(0,-.1,.27,-1.1,0);g.fill();g.fillRect(-.36,-.13,.72,.05);g.fillStyle=K.c;for(const x of[-.28,-.14,.1,.24])g.fillRect(x,-.08,.045,.32)}
   else if(b.k===3){poly(K.c,-.4,-.08,-.28,-.26,.28,-.26,.4,-.08);wall(-.09,-.42,.18,.34);poly(K.d,-.13,-.42,0,-.56,.13,-.42);disc(0,-.31,.055,'#24323d');disc(0,-.31,.04,'#fff')}
   else{wall(-.22,-.4,.44,.32);g.fillStyle=K.c;g.fillRect(-.24,-.44,.48,.05);g.fillStyle='#e0305a';g.fillRect(-.03,-.35,.06,.2);g.fillRect(-.1,-.28,.2,.06)}
   if(b.k!==2)win([[-.27,.04],[-.13,.04]],.09)}
  if(door){g.fillStyle='#3d4a55';g.fillRect(-.05,.08,.1,.16)}}
 g.restore()}
// Cartellini sopra gli edifici: sempre leggibili, qualunque sia lo zoom
const sign=()=>Math.min(2,Math.max(1,54/cam.z));
function badge(b){if(b.k<0)return;const k=sign(),x=px(b.i),y=py(b.i),K=KINDS[b.k],q=b.wait/S.cap,bad=q>1,on=bad&&Math.sin(S.t*8)>0;g.textAlign='center';g.textBaseline='middle';
 if(b.name){g.save();g.translate(x,y+.56);g.scale(.01*k,.01*k);g.font='800 24px Overpass,sans-serif';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#fff';g.strokeText(b.name,0,14);g.fillStyle='#17222c';g.fillText(b.name,0,14);g.restore()}
 if(!TRAINS){const u=cars.filter(c=>c.park>0&&c.bus==null&&S.b[c.dest]===b).length,full=u>=lotOf(b);g.fillStyle=full?'#e02b20':'#0b57c2';box(x+.4,y-.02,.19,.19,.04);g.fillStyle='#fff';text('P',x+.495,y+.082,'800 16px')}
 if(!b.wait)return;g.save();g.translate(x,y-.7);g.scale(k,k);g.fillStyle='#0d1f2b33';box(-.29,-.36,.6,.35,.09);g.fillStyle=on?'#e02b20':'#fff';box(-.3,-.38,.6,.35,.09);poly(on?'#e02b20':'#fff',-.07,-.04,.07,-.04,0,.05);disc(-.15,-.225,.085,K.c);g.strokeStyle='#17222c40';g.lineWidth=.014;g.stroke();g.fillStyle=on?'#fff':bad?'#c81e14':'#17222c';text(b.wait,.095,-.215,'800 25px');g.fillStyle='#17222c26';g.fillRect(-.23,-.09,.46,.035);g.fillStyle=bad?'#e02b20':q>.6?'#e59a00':'#1f9d57';g.fillRect(-.23,-.09,.46*Math.min(1,q),.035);g.restore()}
const view=()=>{const r=DPR();g.setTransform(r,0,0,r,0,0);g.translate(W/2,HH/2);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y)};
// Terreno e reti: si ridisegnano solo se cambiano la vista o le costruzioni
// Fuori dallo schermo non si disegna
const seen=(x,y,m=1.2)=>Math.abs(x-cam.x)<(W/2+EDGE)/cam.z+m&&Math.abs(y-cam.y)<(HH/2+EDGE)/cam.z+m;
function backdrop(){const r=DPR();
 g.setTransform(r,0,0,r,EDGE*r,EDGE*r);g.fillStyle='#82c3e4';g.fillRect(-EDGE,-EDGE,W+2*EDGE,HH+2*EDGE);g.translate(W/2,HH/2);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);
 g.lineJoin='round';const sh=(w,c,p=P.land)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(p)},free=i=>i<0||!deg[i]&&!rdeg[i]&&!occ[i];
 // mare: fasce di profondità con le loro linee
 for(const[w,c,l]of[[3,'#8ac8e7','#7dbddd'],[1.9,'#97d0ec','#86c4e2'],[.95,'#a9dbf1','#95cfe9']]){sh(w+.035,l);sh(w,c)}g.lineCap='round';sh(.026,'#ffffff80',P.waves);
 sh(.24,'#b9ad86');sh(.2,'#f5eacb');g.fillStyle='#e2ebcf';g.fill(P.land);
 g.save();g.clip(P.land);g.fillStyle='#d8e5bf';g.fill(P.tint);
 const rhomb=(x,y,w,h)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w+h*.577,y+h);g.lineTo(x+h*.577,y+h);g.closePath()};
 for(const[x,y,c,v]of P.fields){if(!seen(x,y))continue;const[u,w]=[['#dbe6bb','#cfdcab'],['#ebe6bf','#e0daae'],['#d4e2b0','#c7d79f'],['#e0e9c6','#d5e0b7']][c]||['#dbe6bb','#cfdcab'];rhomb(x-.77,y-H/2+.02,.97,H-.04);g.fillStyle=u;g.fill();g.strokeStyle=w;g.lineWidth=.02;g.beginPath();for(let k=.12;k<.9;k+=.12)if(v){g.moveTo(x-.77+k,y-H/2+.02);g.lineTo(x-.77+k+.48,y+H/2-.02)}else if(k<.8){const z=k*.577;g.moveTo(x-.77+z,y-H/2+k);g.lineTo(x+.2+z,y-H/2+k)}g.stroke()}
 // città: isolati, parchi e vie minori
 sh(.07,'#cfc8b8',P.city);g.fillStyle='#efeadf';g.fill(P.city);g.lineCap='round';sh(.13,'#dcd5c6',P.lanes);sh(.1,'#fffdf8',P.lanes);
 for(const[u,x,y]of P.parks)if(seen(x,y,1.6)&&!covered(u)){rhomb(x+.21,y+.13,.73,H-.26);g.fillStyle='#b5d79c';g.fill();g.strokeStyle='#efe9d6';g.lineWidth=.03;g.beginPath();g.moveTo(x+.25,y+.18);g.lineTo(x+1.25,y+H-.18);g.stroke()}
 Det.blocks();sh(.2,'#d3ccba',P.av);sh(.15,'#fffaf0',P.av);g.lineCap='butt';sh(.09,'#ffffff90',P.old);g.setLineDash([.2,.14]);sh(.05,'#9d968a',P.old);g.setLineDash([]);g.lineCap='round';
 // rilievi con curve di livello
 const relief=(p,w,l,...c)=>{g.fillStyle=c[c.length-1];g.save();g.clip(p);g.fill(p);c.slice(0,-1).reverse().forEach((q,i,o)=>{const z=w*(o.length-i);sh(z+.05,l,p);sh(z,q,p)});g.restore();sh(.035,l,p)};
 relief(P.t[HILL],.42,'#aebb7c','#d6e0b0','#cad79d','#bfcd8c');relief(P.t[MOUNT],.5,'#989286','#cbc6b8','#bbb5a7','#aca698');
 g.fillStyle='#b4d79d';g.fill(P.t[WOOD]);sh(.035,'#94c07f',P.t[WOOD]);g.fillStyle='#c3dfd0';g.fill(P.t[MARSH]);sh(.035,'#8fbfa8',P.t[MARSH]);for(const[x,y,s]of P.pools){g.fillStyle='#97d0ec';g.beginPath();g.ellipse(x,y,s*1.4,s*.7,0,0,TAU);g.fill()}
 sh(.028,'#5f9a7e',P.reeds);if(cam.z>22)Det.fields(free);g.fillStyle='#5a6b5a55';g.fill(P.dots);g.restore();
 for(const[i,x,y,q]of P.boats){if(!free(i))continue;const d=q<.5?1:-1;g.strokeStyle='#ffffff99';g.lineWidth=.03;g.beginPath();g.moveTo(x-d*.24,y+.1);g.lineTo(x-d*.55,y+.16);g.moveTo(x-d*.24,y+.06);g.lineTo(x-d*.6,y+.03);g.stroke();poly('#35536b',x-.24,y,x+.24,y,x+.15,y+.12,x-.16,y+.12);poly('#fff',x,y-.04,x,y-.46,x+d*.22,y-.04);poly(q*4%1<.5?'#ef6a4c':'#ffc21a',x-d*.03,y-.04,x-d*.03,y-.36,x-d*.17,y-.04)}
 for(const[i,x,y,s]of P.peaks){if(!seen(x,y,1.6)||!free(i))continue;const a=y+.32,t=y-.5*s,w=.52*s;poly('#0000001c',x-w,a,x+w,a,x+w*1.5,a+.1,x-w*.5,a+.1);poly('#7f7a71',x,t,x+w,a,x-.05,a);poly('#b3ada0',x,t,x-w,a,x+.1*s,a);g.strokeStyle='#958f83';g.lineWidth=.022;g.beginPath();for(const k of[.4,.65]){g.moveTo(x-w*k,t+(a-t)*k+.02);g.lineTo(x-w*k*.45,t+(a-t)*Math.min(.95,k+.22))}g.stroke();if(s>(S.geo?1.2:.72))poly('#fff',x,t,x+.17*s,t+.27*s,x+.05*s,t+.2*s,x-.04*s,t+.29*s,x-.17*s,t+.27*s)}
 for(const[u,x,y,s,k]of P.trees){if(!seen(x,y,.5)||covered(u))continue;if(cam.z<25&&!k){disc(x+.03,y+.04,s,'#4a9059');disc(x-s*.2,y-s*.24,s*.66,'#77b97a');continue}g.fillStyle='#2f5b3a33';g.beginPath();g.ellipse(x+.05,y+.06,s,s*.65,0,0,TAU);g.fill();if(k){g.fillStyle='#3c7d56';g.beginPath();g.ellipse(x,y-s*.7,s*.5,s*1.5,0,0,TAU);g.fill();g.fillStyle='#5aa070';g.beginPath();g.ellipse(x-s*.14,y-s*.85,s*.2,s*1.1,0,0,TAU);g.fill()}else{disc(x,y,s,'#4f9a5f');disc(x-s*.2,y-s*.24,s*.66,'#6fb374');disc(x-s*.32,y-s*.4,s*.26,'#97cd92')}}
 longs(false);yards();rails();Det.buffers();if(TRAINS)drawLines();roads();lots();labels()}
// Scritte: ognuna cerca vicino al suo posto un punto libero da strade ed edifici
let labK='',labP=[];
function labels(){const z=Math.max(.27,13/cam.z),k=[rev,z.toFixed(2),S.map,S.seed].join();if(k!==labK){labK=k;labP=[];const U=unitOf(C,R),E=[...Object.values(S.e),...Object.values(S.r)];
  for(const[l,big]of[[mapOf(S.map).areas||AREAS[S.map]||[],0],[mapOf(S.map).t||[],1]])for(const[s,u,v]of l){const X=C/2+u*U,Y=R*H/2+v*U,f=z*(big?1.25:1),w=s.length*f*.27;let best=null,bc=1e9;
   for(const dy of[0,-.43,.43,-.87,.87,1.3,-1.3])for(const dx of[0,-.6,.6,-1.2,1.2]){let c=Math.hypot(dx,dy)*.6;const x=X+dx,y=Y+dy;for(const e of E){const A=[px(e.a),py(e.a)],B=[px(e.b),py(e.b)];if(Math.min(A[0],B[0])>x+w+.4||Math.max(A[0],B[0])<x-w-.4||Math.min(A[1],B[1])>y+.6||Math.max(A[1],B[1])<y-.6)continue;for(let q=-w;q<=w;q+=.3)if(segD(x+q,y,[A,B])<.25+f*.4){c+=1;break}}
    for(const b of S.b)if(Math.abs(px(b.i)-x)<w+.6&&Math.abs(py(b.i)-.15-y)<.85)c+=3;for(const o of labP)if(Math.abs(o[1]-x)<w+o[5]&&Math.abs(o[2]-y)<.4)c+=4;if(c<bc){bc=c;best=[x,y]}}
   labP.push([s,...best,f,big,w])}}
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(const[s,x,y,f,big]of labP){g.save();g.translate(x,y);g.scale(f/38,f/38);g.font=(big?'800':'600')+' 38px Overpass,sans-serif';g.lineWidth=9;g.strokeStyle='#ffffffd9';g.strokeText(s,0,0);g.fillStyle=big?'#2f5d7c':'#5b6660';g.fillText(s,0,0);g.restore()}}
function draw(){const h=hour(),n=h<5?1:h<8?(8-h)/3:h<18?0:h<21?(h-18)/3:1,k=[cam.x,cam.y,cam.z,rev].join();
 const now=performance.now();if(k!==backKey&&(!backCam||backCam.rev!==rev||k===lastCam||now-backAt>600||Math.abs(backCam.x-cam.x)*cam.z>EDGE*.8||Math.abs(backCam.y-cam.y)*cam.z>EDGE*.8||Math.abs(cam.z/backCam.z-1)>.18)){g=back2d;backdrop();g=screen2d;backKey=k;backAt=performance.now();backCam={x:cam.x,y:cam.y,z:cam.z,rev}}lastCam=k;const R_=DPR()*EDGE;
 g.setTransform(1,0,0,1,0,0);if(k===backKey)g.drawImage(back,-R_,-R_);else{const r=DPR(),q=cam.z/backCam.z;g.fillStyle='#82c3e4';g.fillRect(0,0,cv.width,cv.height);g.drawImage(back,((backCam.x-cam.x)*cam.z+W/2*(1-q))*r-R_*q,((backCam.y-cam.y)*cam.z+HH/2*(1-q))*r-R_*q,back.width*q,back.height*q)}view();Det.glints();Det.walkers(n);signals();
 if(heat)for(const e of Object.values(S.e)){const q=Math.min(1,e.h/6);g.lineCap='round';g.strokeStyle=q<.08?'#7fdc8abb':`hsla(${50-q*50},100%,58%,.9)`;g.lineWidth=.16;g.beginPath();g.moveTo(px(e.a),py(e.a));g.lineTo(px(e.b),py(e.b));g.stroke()}
 const pos=cars.map(c=>[...place(c),c,isDeck(c.p,c.i,c.s,S.e)]),tb=trainBits();drawParked();drawCars(pos.filter(c=>!c[4]));drawTrains(tb.filter(c=>!c[5]));
 if(n){g.fillStyle=`rgba(24,14,62,${n*.46})`;g.fillRect(cam.x-W/cam.z,cam.y-HH/cam.z,2*W/cam.z,2*HH/cam.z);Det.lights(n)}
 const beams=l=>{if(!n)return;g.fillStyle=`rgba(255,232,150,${n*.4})`;g.beginPath();for(const[x,y,a]of l){const X=x+Math.cos(a)*.12,Y=y+Math.sin(a)*.12;g.moveTo(X,Y);g.lineTo(X+Math.cos(a-.3)*.42,Y+Math.sin(a-.3)*.42);g.lineTo(X+Math.cos(a+.3)*.42,Y+Math.sin(a+.3)*.42);g.closePath()}g.fill()};
 beams(pos.filter(c=>!c[4]&&!(c[3].park>0)));beams(tb.filter(c=>!c[3]&&!c[5]));
 for(const i in stopsOf()){if(!['stop','bstop','nav'].includes(tool)&&+i!==hover&&!(TRAINS&&+i===stSel))continue;disc(px(+i),py(+i),TRAINS?reachOf(+i):REACH,'#0b57c21f');g.strokeStyle='#0b57c2';g.lineWidth=.04;g.setLineDash([.15,.12]);g.stroke();g.setLineDash([])}
 for(const i in S.st)station(+i,S.st[i]);for(const i in S.bs)busStop(+i,S.bs[i]);S.b.slice().sort((a,b)=>a.i-b.i).forEach(b=>building(b,n));S.b.forEach(badge);
 Det.smoke(n);longs(true);const up=pos.filter(c=>c[4]>0),ut=tb.filter(c=>c[5]>0);drawCars(up);drawTrains(ut);beams(up);beams(ut.filter(c=>!c[3]));
 drawWorks();if(Kit.on('match')&&S.b[S.ev.b]){const b=S.b[S.ev.b];g.strokeStyle='#ffc93d';g.lineWidth=.08;g.beginPath();g.arc(px(b.i),py(b.i),.85+Math.sin(S.t*4)*.06,0,TAU);g.stroke()}
 g.textAlign='center';g.textBaseline='middle';for(const p of pops){g.globalAlpha=Math.max(0,p.t);g.fillStyle='#167a42';text('+'+p.n,px(p.i)+.72,py(p.i)-.3-(1-p.t)*.5,'800 34px')}g.globalAlpha=1;
 if(aim>=0&&lastHex>=0&&aim!==lastHex){const no=longCheck(lastHex,aim),T=tool in RTIER?RAIL[RTIER[tool]]:ROAD[TIER[tool]];g.lineCap='round';g.strokeStyle=no===null?'#0b57c2bb':'#e02b20cc';g.lineWidth=.3;g.beginPath();g.moveTo(px(lastHex),py(lastHex));g.lineTo(px(aim),py(aim));g.stroke();if(no===null)tag(price(lastHex,aim,T)+' fondi',px(aim),py(aim)-.75)}
 else if(hover>=0&&!modal){const b=occ[hover],s=b?(b.k<0?HOMES[b.h].n+(TRAINS?'':', '+b.max+' auto'):(b.name||KINDS[b.k].n)+(TRAINS?'':', '+lotOf(b)+' posti auto')):stopsOf()[hover]?'Fermata '+stopsOf()[hover].l:isDel()||isTap()?'':TNAME[ter[hover]];g.strokeStyle='#0b57c2';g.lineWidth=.05;g.beginPath();g.arc(px(hover),py(hover),.42,0,TAU);g.stroke();if(s)tag(s,px(hover),py(hover)+.68)}Kit.rain(g,W,HH)}
function tag(s,x,y){const k=sign();g.save();g.translate(x,y);g.scale(k,k);const w=s.length*.125+.22;g.fillStyle='#17222c';box(-w/2,-.18,w,.36,.08);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';text(s,0,.01,'600 23px');g.restore()}
