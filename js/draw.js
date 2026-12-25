// Camera e disegno su canvas. Le coordinate del mondo sono in caselle.
const cv=$('cv'),screen2d=cv.getContext('2d'),back=document.createElement('canvas'),back2d=back.getContext('2d');
let g=screen2d,rev=0,backKey='';   // rev cambia a ogni modifica delle reti
const cam={x:0,y:0,z:40,auto:true};
let W=0,HH=0,barT=90,barB=90,hover=-1,aim=-1,lastHex=-1,heat=false;
const wx=x=>(x-W/2)/cam.z+cam.x,wy=y=>(y-HH/2)/cam.z+cam.y,zoom=z=>Math.max(12,Math.min(110,z));
function size(){const r=devicePixelRatio||1;W=innerWidth;HH=innerHeight;cv.width=W*r;cv.height=HH*r;back.width=cv.width;back.height=cv.height;backKey='';bars();if(S)fit(true)}
function bars(){barT=$('topbar').getBoundingClientRect().height+12;barB=HH-$('bottom').getBoundingClientRect().top+6;$('light').style.bottom=barB+4+'px';$('msg').style.top=barT+62+'px';Kit.refresh(barT+8)}
function fit(now){if(!cam.auto)return;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of S.b){const x=px(q.i),y=py(q.i);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}
 const z=Math.max(12,Math.min(78,W/(c-a+3),(HH-barT-barB)/(d-b+2.4))),k=now||Math.abs(z-cam.z)<.15&&Math.abs((a+c)/2-cam.x)<.01&&Math.abs((b+d)/2-.2-(barT-barB)/2/z-cam.y)<.01?1:.05;cam.z+=(z-cam.z)*k;cam.x+=((a+c)/2-cam.x)*k;cam.y+=((b+d)/2-.2-(barT-barB)/2/z-cam.y)*k}
function hexAt(x,y){let m=-1,md=.36;const r=Math.round(y/H);for(let q=r-1;q<=r+1;q++)for(let c=Math.floor(x)-1;c<=x+1;c++)if(q>=0&&q<R&&c>=0&&c<C){const i=id(c,q),d=(px(i)-x)**2+(py(i)-y)**2;if(d<md){md=d;m=i}}return m}
const TCOL=['#f4c979','#ecc070','','#b98d62','#e0b35f','#a9c08a'];
// Contorno morbido di un insieme di caselle: segue i lati esterni degli esagoni e smussa gli angoli (Chaikin)
function outline(cells,has){const next=new Map,A=1/Math.sqrt(3),K=(x,y)=>Math.round(x*50)+','+Math.round(y*50),DIR=[[1,0],[.5,H],[-.5,H],[-1,0],[-.5,-H],[.5,-H]],path=new Path2D;
 for(const[x,y]of cells)for(let k=0;k<6;k++){const[u,v]=DIR[k];if(has(x+u,y+v))continue;const a=TAU*(k-.5)/6,b=TAU*(k+.5)/6,p=[x+Math.cos(a)*A,y+Math.sin(a)*A],q=[x+Math.cos(b)*A,y+Math.sin(b)*A];next.set(K(...p),[p,K(...q)])}
 while(next.size){let[k]=next.keys(),l=[];while(next.has(k)){const[p,n]=next.get(k);next.delete(k);l.push(p);k=n}
  for(let it=0;it<3;it++){const o=[];for(let i=0;i<l.length;i++){const p=l[i],q=l[(i+1)%l.length];o.push([p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75])}l=o}
  l.forEach((p,i)=>path[i?'lineTo':'moveTo'](...p));path.closePath()}return path}
// Prepara il paesaggio fisso, un po' oltre i bordi per le mappe con geografia propria
function scenery(f){const M=MAPS[S.map],m=M.f?9:3,n=noise(S.seed+3),all=new Map,K=(x,y)=>Math.round(x*2)+','+Math.round(y/H),U=unitOf(C,R);let s=S.seed*97+13;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let r=-m*2;r<R+m*2;r++)for(let c=-m;c<C+m;c++){const x=c+(r&1)*.5,y=r*H;all.set(K(x,y),[x,y,f(c,r),r>=0&&c>=0&&r<R&&c<C?id(c,r):-1])}
 const at=(x,y)=>all.get(K(x,y))?.[2]??WATER,cells=[...all.values()],shape=t=>outline(cells.filter(q=>t(q[2])),(x,y)=>t(at(x,y)));
 P={land:shape(t=>t!==WATER),t:{},dots:new Path2D,trees:[],peaks:[],hills:new Path2D,reeds:new Path2D,waves:new Path2D,boats:[],fields:[],blocks:[],tufts:new Path2D,tint:new Path2D,pools:[]};
 for(const t of[WOOD,HILL,MOUNT,MARSH])P.t[t]=shape(q=>q===t||t===HILL&&q===MOUNT);
 const wide=(x,y)=>[[1,0],[-1,0],[.5,H],[-.5,H],[.5,-H],[-.5,-H],[2,0],[-2,0],[0,2*H],[0,-2*H]].every(([u,v])=>at(x+u,y+v)===WATER);
 for(const[x,y,t,i]of cells){const z=n(x/3+70,y/3+70),j=()=>rnd()-.5;
  if(t===WATER){if(rnd()<.45){const u=x+j()*.5,v=y+j()*.4;P.waves.moveTo(u-.16,v);P.waves.quadraticCurveTo(u-.08,v-.09,u,v);P.waves.quadraticCurveTo(u+.08,v+.09,u+.16,v)}if(wide(x,y)&&rnd()<.035)P.boats.push([i,x,y,rnd()]);continue}
  if(i>=0){P.dots.moveTo(x+.025,y);P.dots.arc(x,y,.025,0,TAU)}
  if(t===WOOD)for(let k=0;k<6;k++)P.trees.push([i,x+[-.28,.05,.32,-.12,.2,0][k]+j()*.1,y+[-.22,-.3,-.12,.06,.12,.3][k]+j()*.1,.1+.09*rnd(),rnd()<.25?1:0]);
  else if(t===MOUNT){P.peaks.push([i,x+j()*.25,y+j()*.12,.75+.75*n(x*.45+60,y*.45+60)]);if(rnd()<.6)P.peaks.push([i,x+j()*.8,y+.24,.35+.25*rnd()])}
  else if(t===HILL){for(const[u,v,q]of[[-.18,.0,.22],[.18,.18,.17],[.1,-.24,.13]]){const a=x+u+j()*.12,b=y+v+j()*.08;P.hills.moveTo(a-q,b);P.hills.quadraticCurveTo(a,b-q*1.5,a+q,b)}if(rnd()<.4)for(let k=0;k<3;k++)P.trees.push([i,x-.25+k*.14,y+.32+j()*.05,.09,1])}
  else if(t===MARSH){for(let k=0;k<4;k++){const u=x+j()*.8,v=y+j()*.7;for(const q of[-.06,0,.06]){P.reeds.moveTo(u,v);P.reeds.lineTo(u+q,v-.16)}}if(rnd()<.4)P.pools.push([x+j()*.3,y+j()*.3,.16+rnd()*.12])}
  else{const X=(x-C/2)/U,Y=(y-R*H/2)/U,core=M.real?Math.hypot(X-M.at[0],Y-M.at[1]):9;
   if(core<.62+z*.25&&rnd()<.72){for(let k=0;k<5;k++)if(rnd()<.8)P.blocks.push([i,x-.36+(k%3)*.27+j()*.05,y-.3+(k/3|0)*.33+j()*.04,.13+rnd()*.09,.1+rnd()*.1,rnd()])}
   else if(z>.56&&rnd()<.8)P.fields.push([i,x,y,rnd()*3|0,(n(x/5+9,y/5)*4|0)*TAU/12]);
   else{if(rnd()<.35)P.trees.push([i,x+j()*.6,y+j()*.6,.08+rnd()*.07,rnd()<.4?1:0]);for(let k=0;k<2;k++){const u=x+j()*.9,v=y+j()*.8;for(const q of[-.04,.0,.04]){P.tufts.moveTo(u,v);P.tufts.lineTo(u+q,v-.08)}}}
   if(z<.38){P.tint.moveTo(x+.7,y);P.tint.arc(x,y,.7,0,TAU)}}}
 P.peaks.sort((a,b)=>a[2]-b[2]);P.trees.sort((a,b)=>a[2]-b[2])}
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
function text(s,x,y,f='800 24px'){g.save();g.translate(x,y);g.scale(.01,.01);g.font=f+' Lexend,sans-serif';g.fillText(s,0,1);g.restore()}
// Tracciato di una rete: tratti in superficie e raccordi curvi dove si incontrano due soli tratti
function trace(links,f){g.beginPath();for(let i=0;i<N;i++){const l=links[i];if(!l.length)continue;for(const{to,e}of l)if(to>i&&!e.long&&f(e)&&e.L<1.1){g.moveTo(...half(i,to));g.lineTo(...half(to,i))}
  if(l.length===2&&!occ[i]&&!S.n[i]&&f(l[0].e)&&f(l[1].e)){g.moveTo(...half(i,l[0].to));g.quadraticCurveTo(px(i),py(i),...half(i,l[1].to))}
  else for(const{to,e}of l)if(f(e)){g.moveTo(...half(i,to));g.lineTo(px(i),py(i))}}g.stroke()}
const line=(links,w,c,f=()=>1)=>{g.strokeStyle=c;g.lineWidth=w;trace(links,f)};
const wet=e=>e.L<1.1&&(ter[e.a]===WATER||ter[e.b]===WATER),high=e=>e.L<1.1&&(ter[e.a]===MOUNT||ter[e.b]===MOUNT);
function rails(){if(!Object.keys(S.r).length)return;const a=radj,two=e=>RAIL[e.t].two,av=e=>e.t===2;g.lineCap=g.lineJoin='round';
 line(a,.5,'#fff1cf',wet);line(a,.34,'#94818a',e=>!two(e));line(a,.46,'#94818a',two);line(a,.46,'#e9e2ec',av);
 g.lineCap='butt';g.setLineDash([.045,.09]);line(a,.25,'#5d4636',e=>!two(e));line(a,.4,'#5d4636',e=>two(e)&&!av(e));line(a,.4,'#a99db3',av);g.setLineDash([]);g.lineCap='round';
 line(a,.15,'#2a2030',e=>!two(e));line(a,.1,'#94818a',e=>!two(e));
 for(const[w,c,d]of[[.32,'#2a2030','#2a2030'],[.27,'#94818a','#e9e2ec'],[.1,'#2a2030','#2a2030'],[.05,'#94818a','#e9e2ec']]){line(a,w,c,e=>two(e)&&!av(e));line(a,w,d,av)}
 g.lineCap='butt';g.setLineDash([.06,.06]);line(a,.05,'#ffc93d',high);g.setLineDash([])}  // cremagliera
function roads(){const a=adj;g.lineCap=g.lineJoin='round';
 g.save();g.translate(.06,.12);line(a,.5,'#0a4a5388',wet);g.restore();line(a,.54,'#fff1cf',wet);line(a,.52,'#8b6a4c',high);
 g.save();g.translate(.02,.05);line(a,.44,'#a87c4488',e=>!wet(e));line(a,.62,'#a87c4488',e=>!wet(e)&&ROAD[e.t].l>1);g.restore();
 line(a,.4,'#4b3a57');line(a,.46,'#33203f',e=>e.t===1);line(a,.64,'#f3ead9',e=>e.t===2||e.t===3);line(a,.59,'#4b3a57',e=>e.t===2);line(a,.59,'#241531',e=>e.t===3);
 g.lineCap='butt';g.setLineDash([.12,.12]);line(a,.022,'#ffffff77',e=>e.t===0&&!e.w);g.setLineDash([]);
 line(a,.05,'#ffc93d',e=>e.t===1);line(a,.028,'#33203f',e=>e.t===1);
 g.setLineDash([.1,.1]);line(a,.32,'#ffffff88',e=>e.t===2||e.t===3);line(a,.285,'#4b3a57',e=>e.t===2);line(a,.285,'#241531',e=>e.t===3);g.setLineDash([]);line(a,.06,'#fff6e6',e=>e.t===2);line(a,.08,'#4fc27a',e=>e.t===3);
 g.setLineDash([.07,.07]);line(a,.44,'#ff8a3d',high);g.setLineDash([]);line(a,.38,'#4b3a57',high);g.setLineDash([.12,.12]);line(a,.022,'#ffffff77',e=>high(e)&&!e.w);g.setLineDash([]);
 const tr=e=>e.tram;g.lineCap='round';line(a,.24,'#c9b7d6',tr);line(a,.19,'#5a4767',tr);line(a,.07,'#c9b7d6',tr);line(a,.03,'#5a4767',tr);
 for(const e of Object.values(S.e))if(e.tram&&e.L>1.1){g.strokeStyle='#c9b7d6';g.lineWidth=.03;g.beginPath();g.moveTo(px(e.a),py(e.a));g.lineTo(px(e.b),py(e.b));g.stroke()}
 for(const e of Object.values(S.e))if(e.w){const s=e.w,x=(px(e.b)-px(e.a))/e.L*s,y=(py(e.b)-py(e.a))/e.L*s,m=(px(e.a)+px(e.b))/2,n=(py(e.a)+py(e.b))/2;g.strokeStyle='#fff';g.lineWidth=.05;g.beginPath();g.moveTo(m-x*.06-y*.09,n-y*.06+x*.09);g.lineTo(m+x*.06,n+y*.06);g.lineTo(m-x*.06+y*.09,n-y*.06-x*.09);g.stroke()}
}
// Parti che cambiano a ogni istante: passaggi a livello e semafori
function signals(){
 for(let i=0;i<N;i++)if(deg[i]&&rdeg[i])for(const{to}of adj[i]){const an=Math.atan2(py(to)-py(i),px(to)-px(i));g.save();g.translate(px(i),py(i));g.rotate(an);const down=shut.has(i);g.fillStyle='#fff';g.fillRect(.34,-.2,.035,.4);if(down){g.fillStyle='#ff4a4a';for(let k=0;k<3;k++)g.fillRect(.34,-.2+k*.15,.035,.08)}disc(.36,.25,.045,down?'#ff4a4a':'#5dff9b');g.restore()}
 for(const i in S.n){const n=S.n[i],x=px(+i),y=py(+i);if(n.k==='round'){disc(x,y,.38,'#4b3a57');disc(x,y,.16,'#fff1cf');disc(x,y,.12,'#4fa865')}
  else for(const{to}of adj[i]){const a=Math.atan2(py(to)-y,px(to)-x)-.7,X=x+Math.cos(a)*.38,Y=y+Math.sin(a)*.38;disc(X,Y,.075,'#1d1026');disc(X,Y,.05,n.g===axis(+i,to)&&!(n.gap>0)?'#5dff9b':'#ff4a4a')}
  if(+i===sel){g.strokeStyle='#fff';g.lineWidth=.04;g.beginPath();g.arc(x,y,.47,0,TAU);g.stroke()}}}
// Opere lunghe: portali per le gallerie, impalcato con ombra per ponti e viadotti
function longs(deck){for(const[set,rail]of[[S.e,0],[S.r,1]])for(const e of Object.values(set)){if(e.L<1.1)continue;const under=rail?e.t===4:e.t===5;if(under===deck)continue;
  const A=half(e.a,e.b),B=half(e.b,e.a),an=Math.atan2(B[1]-A[1],B[0]-A[0]),l=e.L-1;g.save();g.translate(...A);g.rotate(an);
  if(under){g.strokeStyle='#33203f77';g.lineWidth=.05;g.setLineDash([.12,.12]);for(const s of[-.2,.2]){g.beginPath();g.moveTo(.1,s);g.lineTo(l-.1,s);g.stroke()}g.setLineDash([]);for(const x of[0,l]){g.fillStyle='#cdb9a0';box(x-.13,-.33,.26,.66,.08);g.fillStyle='#1d1026';box(x-.08,-.22,.16,.44,.05)}}
  else{g.save();g.rotate(-an);g.translate(.1,.24);g.rotate(an);g.fillStyle='#1d102644';g.fillRect(0,-.23,l,.46);g.restore();let sea=0;for(let q=.5;q<l;q+=.5){const i=hexAt(A[0]+Math.cos(an)*q,A[1]+Math.sin(an)*q);if(i>=0&&ter[i]===WATER)sea++}
   g.fillStyle='#fff1cf';g.fillRect(-.06,-.26,l+.12,.52);g.fillStyle=rail?'#94818a':'#4b3a57';g.fillRect(-.06,-.2,l+.12,.4);
   if(rail){g.fillStyle='#2a2030';for(const y of[-.15,-.05,.05,.15])g.fillRect(-.06,y-.012,l+.12,.024)}else{g.strokeStyle='#ffffff88';g.lineWidth=.025;g.setLineDash([.12,.12]);g.beginPath();g.moveTo(0,0);g.lineTo(l,0);g.stroke();g.setLineDash([])}
   if(sea>1&&l>1.4)for(const x of[l*.25,l*.75]){g.strokeStyle='#ff6b4a';g.lineWidth=.025;g.beginPath();for(const s of[-.26,.26])for(const k of[-.22,-.12,.12,.22]){g.moveTo(x,s*1.25);g.lineTo(x+l*k,s)}g.stroke();g.fillStyle='#e2472c';g.fillRect(x-.05,-.36,.1,.72)}}
  g.restore()}}
const isDeck=(p,i,s,set)=>{const e=set[key(p[i],p[i+1])];return e&&e.L>1.1&&s>.4&&s<e.L-.4?(set===S.r?e.t===4:e.t===5)?-1:1:0}; // -1 sotto terra, 1 sopraelevato
function drawCars(list){for(const[x,y,a,c]of list){g.save();g.translate(x,y);g.rotate(a);if(c.bus!=null){const t=S.bus.find(t=>t.u===c.bus);busBody(c.k,VCOL[c.bus%VCOL.length],t?.cargo);g.restore();continue}g.fillStyle='#1d102688';box(-.11,-.045,.25,.13,.04);g.fillStyle=c.back?'#fff6e6':KINDS[S.b[c.dest].k].c;box(-.125,-.063,.25,.126,.045);g.fillStyle='#33203f';box(.012,-.048,.05,.096,.015);g.fillStyle='#ffffff55';box(-.075,-.045,.075,.09,.02);g.restore()}}
function trainBits(){const o=[];for(const t of S.tr)for(let k=0;k<(t.c||3);k++){let p=t.p,d,cum=t.cum;if(!p){if(t.prev==null){if(!radj[t.at]?.length)continue;p=[t.at,radj[t.at][0].to]}else p=[t.at,...(t.past?.length?t.past.slice().reverse():[t.prev])];for(let j=1;j<p.length;j++)if(!S.r[key(p[j-1],p[j])]){p=p.slice(0,j);break}if(p.length<2)continue;cum=[0];for(let j=1;j<p.length;j++)cum[j]=cum[j-1]+S.r[key(p[j-1],p[j])].L;d=Math.min(k*WAGON,cum[p.length-1]-.05)}else d=Math.max(0,t.d-k*WAGON);
  let i=0;while(i<p.length-2&&d>=cum[i+1])i++;const s=d-cum[i],e=S.r[key(p[i],p[i+1])];if(!e)continue;const q=along(p,i,s,RAIL[e.t].two?(t.p?.1:-.1):0);if(!t.p)q[2]+=Math.PI;o.push([...q,k,t,isDeck(p,i,s,S.r)])}return o}
function drawTrains(l){for(const[x,y,a,k,t]of l.slice().reverse()){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#1d102677';box(-.17,-.05,.38,.18,.05);g.fillStyle='#fff6e6';box(-.19,-.085,.38,.17,k?[.03,.03,.03,.03]:[.03,.09,.09,.03]);g.fillStyle=colOf(t);g.fillRect(-.19,-.03,.36,.06);g.fillStyle='#33203f';if(!k)box(.08,-.055,.05,.11,.02);if(t.cargo>k*4){g.fillStyle='#ffc93d';g.fillRect(-.14,-.018,.18,.036)}g.restore()}}
function station(i,s){const x=px(i),y=py(i),l=radj[i][0],a=l?Math.atan2(py(l.to)-y,px(l.to)-x):0;g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#fff1cf';box(-.4,-.4,.8,.15,.04);g.fillStyle='#e0305a';box(-.32,-.47,.64,.13,.03);g.fillStyle='#ff7d9c';box(-.32,-.47,.64,.05,.03);g.restore();
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e0305a';box(x-.36,y-.94,.72,.3,.08);g.fillStyle='#fff';text(s.l+' '+(s.q|0),x,y-.79,'800 22px')}
function building(b,night){const lit=night>.2?'#ffe27a':'#5b7f95',grow=Math.max(.4,Math.min(1,.4+(S.t-b.at)*2)),win=(l,s=.08)=>{g.fillStyle=lit;for(const[x,y]of l)g.fillRect(x,y,s,s)},wall=(x,y,w,h,c='#fff6e6',d='#e2cfae')=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle=d;g.fillRect(x+w*.64,y,w*.36,h)};
 g.save();g.translate(px(b.i),py(b.i));g.scale(grow,grow);
 if(b.k<0){poly('#8f6a3a66',-.2,.2,.24,.2,.42,.32,-.02,.32);
  if(b.h===0){wall(-.23,-.08,.46,.3);poly('#ec7f6a',-.3,-.06,-.13,-.31,.13,-.31,.06,-.06);poly('#c4574a',.06,-.06,.13,-.31,.3,-.06);win([[-.16,.02]],.09);g.fillStyle='#4b3a57';g.fillRect(-.02,.05,.08,.17)}
  else if(b.h===1){[['#ffd9b0',-.36],['#f7b7a3',-.12],['#ffe9a8',.12]].forEach(([c,x])=>{g.fillStyle=c;g.fillRect(x,-.12,.24,.34);poly('#c4574a',x-.01,-.1,x+.12,-.3,x+.25,-.1);g.fillStyle=lit;g.fillRect(x+.08,-.05,.08,.08);g.fillStyle='#4b3a57';g.fillRect(x+.08,.08,.08,.14)})}
  else if(b.h===2){wall(-.27,-.38,.54,.6,'#f6d5b3','#d3a880');g.fillStyle='#c4574a';g.fillRect(-.31,-.43,.62,.08);win([-.2,-.05,.1].flatMap(x=>[-.28,-.12,.04].map(y=>[x,y])),.09)}
  else{wall(-.21,-.86,.42,1.08,'#d9ecf0','#9fc0ca');g.fillStyle='#33203f';g.fillRect(-.23,-.9,.46,.06);g.fillRect(-.02,-1.04,.03,.16);win([-.15,-.03,.1].flatMap(x=>[0,1,2,3,4,5,6].map(k=>[x,-.78+k*.13])),.07)}
  const n=TRAINS?0:Math.min(8,b.idle);for(let k=0;k<n;k++)disc((k-(n-1)/2)*.1,.31,.038,'#fff')}
 else{const K=KINDS[b.k];if(b.name){g.textAlign='center';g.textBaseline='middle';g.save();g.scale(.01,.01);g.font='600 27px Lexend,sans-serif';g.lineJoin='round';g.lineWidth=8;g.strokeStyle='#33203f';g.strokeText(b.name,0,58);g.fillStyle='#fff';g.fillText(b.name,0,58);g.restore()}g.scale(1.3,1.3);poly('#8f6a3a66',-.3,.22,.34,.22,.52,.36,-.1,.36);let door=true;
  if(b.k===8){door=false;landmark(b.form,K,lit)}
  else if(b.k===7){door=false;g.fillStyle=K.d;g.beginPath();g.ellipse(0,.02,.42,.27,0,0,TAU);g.fill();g.fillStyle='#fff6e6';g.beginPath();g.ellipse(0,-.03,.42,.25,0,0,TAU);g.fill();g.fillStyle=K.c;g.beginPath();g.ellipse(0,-.03,.34,.19,0,0,TAU);g.fill();g.fillStyle='#3f9a48';box(-.2,-.12,.4,.18,.03);g.fillStyle='#fff';g.fillRect(-.008,-.12,.016,.18);if(night>.2)for(const s of[-1,1])disc(s*.38,-.22,.04,'#fff6b0')}
  else if(b.k===6){door=false;wall(-.34,-.02,.4,.26);poly(K.c,-.38,-.02,-.28,-.16,.02,-.16,.1,-.02);[['#ff6b4a',.1,.12],['#ffc93d',.24,.12],[K.d,.17,0]].forEach(([c,x,y])=>{g.fillStyle=c;g.fillRect(x,y,.13,.11)});g.strokeStyle=K.d;g.lineWidth=.05;g.beginPath();g.moveTo(.16,.0);g.lineTo(.16,-.42);g.lineTo(.4,-.42);g.moveTo(.16,-.42);g.lineTo(-.02,-.42);g.stroke();g.lineWidth=.02;g.beginPath();g.moveTo(.34,-.42);g.lineTo(.34,-.22);g.stroke();win([[-.28,.05],[-.14,.05]])}
  else if(b.k===5){wall(-.33,-.3,.3,.54,'#d6f1ec','#8fcdc3');wall(-.01,-.5,.32,.74,K.c,K.d);win([-.28,-.17].flatMap(x=>[-.22,-.08,.06].map(y=>[x,y])),.07);win([.04,.15].flatMap(x=>[-.43,-.3,-.17,-.04].map(y=>[x,y])),.07)}
  else{wall(-.34,-.1,.68,.34);
   if(b.k===0){for(let k=0;k<3;k++){const x=-.34+k*.227;poly(K.c,x,-.1,x,-.32,x+.227,-.1)}g.fillStyle=K.d;g.fillRect(.2,-.46,.09,.36);g.fillStyle='#fff6e6';g.fillRect(.2,-.41,.09,.05)}
   else if(b.k===1){poly(K.d,-.34,-.1,-.26,-.34,.26,-.34,.34,-.1);for(let k=0;k<6;k++){g.fillStyle=k%2?'#fff6e6':K.c;box(-.39+k*.13,-.13,.13,.13,[0,0,.06,.06])}}
   else if(b.k===2){g.fillStyle=K.c;g.beginPath();g.arc(0,-.1,.27,Math.PI,0);g.fill();g.fillStyle=K.d;g.beginPath();g.moveTo(0,-.1);g.arc(0,-.1,.27,-1.1,0);g.fill();g.fillRect(-.36,-.13,.72,.05);g.fillStyle=K.c;for(const x of[-.28,-.14,.1,.24])g.fillRect(x,-.08,.045,.32)}
   else if(b.k===3){poly(K.c,-.4,-.08,-.28,-.26,.28,-.26,.4,-.08);wall(-.09,-.42,.18,.34);poly(K.d,-.13,-.42,0,-.56,.13,-.42);disc(0,-.31,.055,'#33203f');disc(0,-.31,.04,'#fff')}
   else{wall(-.22,-.4,.44,.32);g.fillStyle=K.c;g.fillRect(-.24,-.44,.48,.05);g.fillStyle='#e0305a';g.fillRect(-.03,-.35,.06,.2);g.fillRect(-.1,-.28,.2,.06)}
   if(b.k!==2)win([[-.27,.04],[-.13,.04]],.09)}
  if(door){g.fillStyle='#4b3a57';g.fillRect(-.05,.08,.1,.16)}
  g.scale(1/1.3,1/1.3);const q=b.wait/S.cap,bad=q>1,y=-.88;if(b.wait){g.textAlign='center';g.textBaseline='middle';g.fillStyle=bad&&Math.sin(S.t*8)>0?'#e3263d':'#33203f';box(-.27,y-.17,.54,.42,.1);g.fillStyle='#fff';text(b.wait,0,y);g.fillStyle='#1d1026';g.fillRect(-.2,y+.15,.4,.05);g.fillStyle=bad?'#ff4a4a':K.c;g.fillRect(-.2,y+.15,.4*Math.min(1,q),.05)}}
 g.restore()}
const view=()=>{const r=devicePixelRatio||1;g.setTransform(r,0,0,r,0,0);g.translate(W/2,HH/2);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y)};
// Terreno e reti: si ridisegnano solo se cambiano la vista o le costruzioni
function backdrop(){const r=devicePixelRatio||1;
 g.setTransform(r,0,0,r,0,0);g.fillStyle='#12777d';g.fillRect(0,0,W,HH);g.translate(W/2,HH/2);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);
 g.lineJoin='round';const sh=(w,c,p=P.land)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(p)},free=i=>i<0||!deg[i]&&!rdeg[i]&&!occ[i];
 sh(2.6,'#14807f');sh(1.7,'#1a8c8b');sh(1,'#2a9a98');sh(.56,'#4bb3aa');g.lineCap='round';sh(.03,'#9fe0d8aa',P.waves);sh(.3,'#ffe9b8');
 g.save();g.translate(0,.08);g.fillStyle='#c9964f';g.fill(P.land);sh(.1,'#c9964f');g.restore();g.fillStyle=TCOL[0];g.fill(P.land);sh(.07,'#fbdc9c');
 g.save();g.clip(P.land);g.fillStyle='#e9b86233';g.fill(P.tint);
 for(const[i,x,y,c,a]of P.fields){if(!free(i))continue;g.save();g.translate(x,y);g.rotate(a);const[u,v]=[['#c9c26a','#aaa950'],['#e6b14c','#cb9335'],['#a8bd68','#88a24c']][c];g.fillStyle=u;box(-.43,-.36,.86,.72,.06);g.strokeStyle=v;g.lineWidth=.035;g.beginPath();for(let k=-.27;k<.3;k+=.135){g.moveTo(-.38,k);g.lineTo(.38,k)}g.stroke();g.restore()}
 for(const[i,x,y,w,h,c]of P.blocks){if(!free(i))continue;g.fillStyle='#b9803f66';g.fillRect(x+.035,y+.045,w,h);g.fillStyle=c<.4?'#e2ab6b':c<.75?'#eabf85':'#d99a63';g.fillRect(x,y,w,h);g.fillStyle='#ffffff30';g.fillRect(x,y,w,h*.45)}
 g.fillStyle='#d9b963';g.fill(P.t[WOOD]);sh(.14,'#d9b963',P.t[WOOD]);g.fillStyle=TCOL[MARSH];g.fill(P.t[MARSH]);sh(.1,'#bccd97',P.t[MARSH]);for(const[x,y,s]of P.pools){g.fillStyle='#4fa9a3';g.beginPath();g.ellipse(x,y,s*1.4,s*.7,0,0,TAU);g.fill()}
 sh(.34,'#e9bc6c',P.t[HILL]);g.fillStyle=TCOL[HILL];g.fill(P.t[HILL]);sh(.05,'#c99a49',P.t[HILL]);sh(.4,'#cfa15c',P.t[MOUNT]);g.fillStyle=TCOL[MOUNT];g.fill(P.t[MOUNT]);sh(.05,'#8f6a48',P.t[MOUNT]);
 sh(.045,'#b8873f',P.hills);sh(.022,'#b98d3e',P.tufts);sh(.03,'#4c7d55',P.reeds);g.fillStyle='#b8813c77';g.fill(P.dots);g.restore();
 for(const[i,x,y,q]of P.boats){if(!free(i))continue;const d=q<.5?1:-1;g.strokeStyle='#ffffff55';g.lineWidth=.035;g.beginPath();g.moveTo(x-d*.24,y+.1);g.lineTo(x-d*.55,y+.16);g.moveTo(x-d*.24,y+.06);g.lineTo(x-d*.6,y+.03);g.stroke();poly('#33203f',x-.24,y,x+.24,y,x+.15,y+.12,x-.16,y+.12);poly('#fff6e6',x,y-.04,x,y-.46,x+d*.22,y-.04);poly(q*4%1<.5?'#ff6b4a':'#ffc93d',x-d*.03,y-.04,x-d*.03,y-.36,x-d*.17,y-.04)}
 for(const[i,x,y,s]of P.peaks){if(!free(i))continue;const a=y+.32,t=y-.5*s,w=.52*s;poly('#00000018',x-w,a,x+w,a,x+w*1.5,a+.1,x-w*.5,a+.1);poly('#7a5540',x,t,x+w,a,x-.05,a);poly('#a5795a',x,t,x-w,a,x+.1*s,a);g.strokeStyle='#8c6249';g.lineWidth=.025;g.beginPath();for(const k of[.4,.65]){g.moveTo(x-w*k,t+(a-t)*k+.02);g.lineTo(x-w*k*.45,t+(a-t)*Math.min(.95,k+.22))}g.stroke();if(s>.72)poly('#fff6e6',x,t,x+.17*s,t+.27*s,x+.05*s,t+.2*s,x-.04*s,t+.29*s,x-.17*s,t+.27*s)}
 for(const[i,x,y,s,k]of P.trees){if(!free(i))continue;g.fillStyle='#8f7a3a66';g.beginPath();g.ellipse(x+.06,y+.07,s,s*.6,0,0,TAU);g.fill();if(k){g.fillStyle='#2b6b51';g.beginPath();g.ellipse(x,y-s*.7,s*.5,s*1.5,0,0,TAU);g.fill();g.fillStyle='#48956a';g.beginPath();g.ellipse(x-s*.14,y-s*.85,s*.2,s*1.1,0,0,TAU);g.fill()}else{disc(x,y,s,'#2f7f5d');disc(x-s*.22,y-s*.28,s*.62,'#4fa86d');disc(x-s*.35,y-s*.42,s*.24,'#7cc487')}}
 const lab=(s,x,y,z,c)=>{const X=C/2+x*unitOf(C,R),Y=R*H/2+y*unitOf(C,R);g.save();g.translate(X,Y);g.scale(z/38,z/38);g.font='600 38px Lexend,sans-serif';g.lineWidth=9;g.strokeStyle='#fff1cfcc';g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()};
 g.textAlign='center';g.textBaseline='middle';for(const[s,x,y]of AREAS[S.map]||[])lab(s,x,y,.29,'#9a6a3c');for(const[s,x,y]of MAPS[S.map].t||[])lab(s,x,y,.42,'#5a3a2c');
 longs(false);rails();roads()}
function draw(){const h=hour(),n=h<5?1:h<8?(8-h)/3:h<18?0:h<21?(h-18)/3:1,k=[cam.x,cam.y,cam.z,rev].join();
 if(k!==backKey){g=back2d;backdrop();g=screen2d;backKey=k}
 g.setTransform(1,0,0,1,0,0);g.drawImage(back,0,0);view();signals();
 if(heat)for(const e of Object.values(S.e)){const q=Math.min(1,e.h/6);g.lineCap='round';g.strokeStyle=q<.08?'#7fdc8abb':`hsla(${50-q*50},100%,58%,.9)`;g.lineWidth=.16;g.beginPath();g.moveTo(px(e.a),py(e.a));g.lineTo(px(e.b),py(e.b));g.stroke()}
 const pos=cars.filter(c=>!(c.park>0)).map(c=>[...along(c.p,c.i,c.s,c.o),c,isDeck(c.p,c.i,c.s,S.e)]),tb=trainBits();drawParked();drawCars(pos.filter(c=>!c[4]));drawTrains(tb.filter(c=>!c[5]));
 if(n){g.fillStyle=`rgba(24,14,62,${n*.46})`;g.fillRect(cam.x-W/cam.z,cam.y-HH/cam.z,2*W/cam.z,2*HH/cam.z)}
 const beams=l=>{if(!n)return;g.fillStyle=`rgba(255,232,150,${n*.4})`;g.beginPath();for(const[x,y,a]of l){const X=x+Math.cos(a)*.12,Y=y+Math.sin(a)*.12;g.moveTo(X,Y);g.lineTo(X+Math.cos(a-.3)*.42,Y+Math.sin(a-.3)*.42);g.lineTo(X+Math.cos(a+.3)*.42,Y+Math.sin(a+.3)*.42);g.closePath()}g.fill()};
 beams(pos.filter(c=>!c[4]));beams(tb.filter(c=>!c[3]&&!c[5]));
 if(net!=='road')for(const i in stopsOf()){disc(px(+i),py(+i),REACH,'#e0305a22');g.strokeStyle='#e0305a';g.lineWidth=.04;g.setLineDash([.15,.12]);g.stroke();g.setLineDash([])}
 for(const i in S.st)station(+i,S.st[i]);for(const i in S.bs)busStop(+i,S.bs[i]);S.b.slice().sort((a,b)=>a.i-b.i).forEach(b=>building(b,n));
 longs(true);const up=pos.filter(c=>c[4]>0),ut=tb.filter(c=>c[5]>0);drawCars(up);drawTrains(ut);beams(up);beams(ut.filter(c=>!c[3]));
 drawWorks();if(Kit.on('match')&&S.b[S.ev.b]){const b=S.b[S.ev.b];g.strokeStyle='#ffc93d';g.lineWidth=.08;g.beginPath();g.arc(px(b.i),py(b.i),.85+Math.sin(S.t*4)*.06,0,TAU);g.stroke()}
 g.textAlign='center';g.textBaseline='middle';for(const p of pops){g.globalAlpha=Math.max(0,p.t);g.fillStyle='#fff';text('+'+p.n,px(p.i)+.62,py(p.i)-.3-(1-p.t)*.5)}g.globalAlpha=1;
 if(aim>=0&&lastHex>=0&&aim!==lastHex){const no=longCheck(lastHex,aim),T=tool in RTIER?RAIL[RTIER[tool]]:ROAD[TIER[tool]];g.lineCap='round';g.strokeStyle=no===null?'#ffffffdd':'#ff4a4add';g.lineWidth=.3;g.beginPath();g.moveTo(px(lastHex),py(lastHex));g.lineTo(px(aim),py(aim));g.stroke();if(no===null)tag(price(lastHex,aim,T)+' fondi',px(aim),py(aim)-.75)}
 else if(hover>=0&&!modal){const b=occ[hover],s=b?(b.k<0?HOMES[b.h].n+(TRAINS?'':', '+b.max+' auto'):b.name||KINDS[b.k].n):stopsOf()[hover]?'Fermata '+stopsOf()[hover].l:isDel()||isTap()?'':TNAME[ter[hover]];g.strokeStyle='#fff';g.lineWidth=.04;g.beginPath();g.arc(px(hover),py(hover),.42,0,TAU);g.stroke();if(s)tag(s,px(hover),py(hover)+.68)}Kit.rain(g,W,HH)}
function tag(s,x,y){const w=s.length*.135+.2;g.fillStyle='#33203f';box(x-w/2,y-.18,w,.36,.1);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';text(s,x,y,'600 22px')}
