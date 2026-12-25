// Camera e disegno su canvas. Le coordinate del mondo sono in caselle.
const cv=$('cv'),screen2d=cv.getContext('2d'),back=document.createElement('canvas'),back2d=back.getContext('2d');
let g=screen2d,rev=0,backKey='';   // rev cambia a ogni modifica delle reti
const cam={x:0,y:0,z:40,auto:true};
let W=0,HH=0,barT=90,barB=90,hover=-1,aim=-1,lastHex=-1,heat=false;
const wx=x=>(x-W/2)/cam.z+cam.x,wy=y=>(y-HH/2)/cam.z+cam.y,zoom=z=>Math.max(12,Math.min(110,z));
function size(){const r=devicePixelRatio||1;W=innerWidth;HH=innerHeight;cv.width=W*r;cv.height=HH*r;back.width=cv.width;back.height=cv.height;backKey='';bars();if(S)fit(true)}
function bars(){barT=$('topbar').getBoundingClientRect().height+12;barB=HH-$('bottom').getBoundingClientRect().top+6;$('light').style.bottom=barB+4+'px';$('msg').style.top=barT+8+'px'}
function fit(now){if(!cam.auto)return;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of S.b){const x=px(q.i),y=py(q.i);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}
 const z=Math.max(12,Math.min(78,W/(c-a+3),(HH-barT-barB)/(d-b+2.4))),k=now||Math.abs(z-cam.z)<.15&&Math.abs((a+c)/2-cam.x)<.01&&Math.abs((b+d)/2-.2-(barT-barB)/2/z-cam.y)<.01?1:.05;cam.z+=(z-cam.z)*k;cam.x+=((a+c)/2-cam.x)*k;cam.y+=((b+d)/2-.2-(barT-barB)/2/z-cam.y)*k}
function hexAt(x,y){let m=-1,md=.36;const r=Math.round(y/H);for(let q=r-1;q<=r+1;q++)for(let c=Math.floor(x)-1;c<=x+1;c++)if(q>=0&&q<R&&c>=0&&c<C){const i=id(c,q),d=(px(i)-x)**2+(py(i)-y)**2;if(d<md){md=d;m=i}}return m}
const TCOL=['#f4c979','#ecc070','','#b98d62','#e0b35f','#a9c08a'];
// Prepara i tracciati fissi del terreno, un po' oltre i bordi per le mappe con geografia propria
function scenery(f){const hex=(p,x,y,s)=>{for(let k=0;k<6;k++){const a=TAU*(k+.5)/6;p[k?'lineTo':'moveTo'](x+Math.cos(a)*s,y+Math.sin(a)*s)}p.closePath()},m=MAPS[S.map].f?9:0,n=noise(S.seed+3);
 P={land:new Path2D,t:TCOL.map(()=>new Path2D),dots:new Path2D,trees:[],peaks:[],hills:new Path2D,reeds:new Path2D};
 for(let r=-m*2;r<R+m*2;r++)for(let c=-m;c<C+m;c++){const x=c+(r&1)*.5,y=r*H,t=f(c,r),play=r>=0&&c>=0&&r<R&&c<C,i=play?id(c,r):-1;if(t===WATER)continue;hex(P.land,x,y,.585);if(t!==LAND)hex(P.t[t],x,y,.585);
  if(play){P.dots.moveTo(x+.03,y);P.dots.arc(x,y,.03,0,TAU)}
  if(t===WOOD)for(let k=0;k<3;k++)P.trees.push([i,x+[-.22,.2,0][k],y+[-.08,-.14,.2][k],.15+.05*n(c+50,k+r+50)]);
  if(t===MOUNT)P.peaks.push([i,x,y,.8+.5*n(c*.9+60,r*.9+60)]);
  if(t===HILL)for(const[u,v,s]of[[-.16,.02,.2],[.17,.16,.16]]){P.hills.moveTo(x+u-s,y+v);P.hills.quadraticCurveTo(x+u,y+v-s*1.5,x+u+s,y+v)}
  if(t===MARSH)for(const[u,v]of[[-.2,-.1],[.15,.05],[-.05,.25]])for(const q of[-.06,0,.06]){P.reeds.moveTo(x+u,y+v);P.reeds.lineTo(x+u+q,y+v-.16)}}
 P.peaks.sort((a,b)=>a[2]-b[2])}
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
function drawCars(list){for(const[x,y,a,c]of list){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#1d102688';box(-.11,-.045,.25,.13,.04);g.fillStyle=c.back?'#fff6e6':KINDS[S.b[c.dest].k].c;box(-.125,-.063,.25,.126,.045);g.fillStyle='#33203f';box(.012,-.048,.05,.096,.015);g.fillStyle='#ffffff55';box(-.075,-.045,.075,.09,.02);g.restore()}}
function trainBits(){const o=[];for(const t of S.tr)for(let k=0;k<3;k++){let p=t.p,d,cum=t.cum;if(!p){if(t.prev==null){if(!radj[t.at]?.length)continue;p=[t.at,radj[t.at][0].to]}else p=[t.at,t.prev];d=k*WAGON;cum=[0]}else d=Math.max(0,t.d-k*WAGON);
  let i=0;while(i<p.length-2&&d>=cum[i+1])i++;const s=d-cum[i],e=S.r[key(p[i],p[i+1])];if(!e)continue;const q=along(p,i,s,RAIL[e.t].two?(t.p?.1:-.1):0);if(!t.p)q[2]+=Math.PI;o.push([...q,k,t,isDeck(p,i,s,S.r)])}return o}
function drawTrains(l){for(const[x,y,a,k,t]of l.slice().reverse()){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#1d102677';box(-.17,-.05,.38,.18,.05);g.fillStyle='#fff6e6';box(-.19,-.085,.38,.17,k?[.03,.03,.03,.03]:[.03,.09,.09,.03]);g.fillStyle='#e0305a';g.fillRect(-.19,-.03,.36,.06);g.fillStyle='#33203f';if(!k)box(.08,-.055,.05,.11,.02);if(t.cargo>k*4){g.fillStyle='#ffc93d';g.fillRect(-.14,-.018,.18,.036)}g.restore()}}
function station(i,s){const x=px(i),y=py(i),l=radj[i][0],a=l?Math.atan2(py(l.to)-y,px(l.to)-x):0;g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#fff1cf';box(-.4,-.4,.8,.15,.04);g.fillStyle='#e0305a';box(-.32,-.47,.64,.13,.03);g.fillStyle='#ff7d9c';box(-.32,-.47,.64,.05,.03);g.restore();
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e0305a';box(x-.24,y-.94,.48,.3,.08);g.fillStyle='#fff';text(s.q|0,x,y-.79)}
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
  g.scale(1/1.3,1/1.3);const q=b.wait/CAP,bad=q>1,y=-.88;if(b.wait){g.textAlign='center';g.textBaseline='middle';g.fillStyle=bad&&Math.sin(S.t*8)>0?'#e3263d':'#33203f';box(-.27,y-.17,.54,.42,.1);g.fillStyle='#fff';text(b.wait,0,y);g.fillStyle='#1d1026';g.fillRect(-.2,y+.15,.4,.05);g.fillStyle=bad?'#ff4a4a':K.c;g.fillRect(-.2,y+.15,.4*Math.min(1,q),.05)}}
 g.restore()}
const view=()=>{const r=devicePixelRatio||1;g.setTransform(r,0,0,r,0,0);g.translate(W/2,HH/2);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y)};
// Terreno e reti: si ridisegnano solo se cambiano la vista o le costruzioni
function backdrop(){const r=devicePixelRatio||1;
 g.setTransform(r,0,0,r,0,0);g.fillStyle='#12777d';g.fillRect(0,0,W,HH);g.translate(W/2,HH/2);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);
 g.lineJoin='round';const sh=(w,c,p=P.land)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(p)};sh(1.25,'#18858a');sh(.72,'#2f9d9c');sh(.3,'#ffe9b8');g.save();g.translate(0,.07);g.fillStyle='#c9964f';g.fill(P.land);sh(.1,'#c9964f');g.restore();g.fillStyle=TCOL[0];g.fill(P.land);sh(.08,TCOL[0]);
 for(const t of[MARSH,HILL,MOUNT]){g.fillStyle=TCOL[t];g.fill(P.t[t]);sh(.12,TCOL[t],P.t[t])}
 g.lineCap='round';sh(.05,'#b8873f',P.hills);sh(.03,'#4c7d55',P.reeds);g.fillStyle='#c08d4488';g.fill(P.dots);
 for(const[i,x,y,s]of P.trees){if(i>=0&&(deg[i]||rdeg[i]))continue;g.fillStyle='#a8803a88';g.beginPath();g.ellipse(x+.07,y+.1,s,s*.7,0,0,TAU);g.fill();disc(x,y,s,'#2f7f5d');disc(x-s*.25,y-s*.3,s*.6,'#4fa86d')}
 for(const[i,x,y,s]of P.peaks){if(i>=0&&(deg[i]||rdeg[i]))continue;const a=y+.32,t=y-.5*s;poly('#7a5540',x,t,x+.52*s,a,x-.05,a);poly('#a5795a',x,t,x-.52*s,a,x+.1*s,a);poly('#fff6e6',x,t,x+.17*s,t+.27*s,x+.05*s,t+.2*s,x-.04*s,t+.29*s,x-.17*s,t+.27*s)}
 g.textAlign='center';g.textBaseline='middle';for(const[s,x,y]of MAPS[S.map].t||[]){const X=C/2+x*UNIT,Y=R*H/2+y*UNIT;g.lineJoin='round';g.save();g.translate(X,Y);g.scale(.01,.01);g.font='600 38px Lexend,sans-serif';g.lineWidth=9;g.strokeStyle='#fff1cfcc';g.strokeText(s,0,0);g.fillStyle='#5a3a2c';g.fillText(s,0,0);g.restore()}
 longs(false);rails();roads()}
function draw(){const h=hour(),n=h<5?1:h<8?(8-h)/3:h<18?0:h<21?(h-18)/3:1,k=[cam.x,cam.y,cam.z,rev].join();
 if(k!==backKey){g=back2d;backdrop();g=screen2d;backKey=k}
 g.setTransform(1,0,0,1,0,0);g.drawImage(back,0,0);view();signals();
 if(heat)for(const e of Object.values(S.e)){const q=Math.min(1,e.h/6);g.lineCap='round';g.strokeStyle=q<.08?'#7fdc8abb':`hsla(${50-q*50},100%,58%,.9)`;g.lineWidth=.16;g.beginPath();g.moveTo(px(e.a),py(e.a));g.lineTo(px(e.b),py(e.b));g.stroke()}
 const pos=cars.filter(c=>!(c.park>0)).map(c=>[...along(c.p,c.i,c.s,c.o),c,isDeck(c.p,c.i,c.s,S.e)]),tb=trainBits();drawCars(pos.filter(c=>!c[4]));drawTrains(tb.filter(c=>!c[5]));
 if(n){g.fillStyle=`rgba(24,14,62,${n*.46})`;g.fillRect(cam.x-W/cam.z,cam.y-HH/cam.z,2*W/cam.z,2*HH/cam.z)}
 const beams=l=>{if(!n)return;g.fillStyle=`rgba(255,232,150,${n*.4})`;g.beginPath();for(const[x,y,a]of l){const X=x+Math.cos(a)*.12,Y=y+Math.sin(a)*.12;g.moveTo(X,Y);g.lineTo(X+Math.cos(a-.3)*.42,Y+Math.sin(a-.3)*.42);g.lineTo(X+Math.cos(a+.3)*.42,Y+Math.sin(a+.3)*.42);g.closePath()}g.fill()};
 beams(pos.filter(c=>!c[4]));beams(tb.filter(c=>!c[3]&&!c[5]));
 if(net==='rail')for(const i in S.st){disc(px(+i),py(+i),REACH,'#e0305a22');g.strokeStyle='#e0305a';g.lineWidth=.04;g.setLineDash([.15,.12]);g.stroke();g.setLineDash([])}
 for(const i in S.st)station(+i,S.st[i]);S.b.slice().sort((a,b)=>a.i-b.i).forEach(b=>building(b,n));
 longs(true);const up=pos.filter(c=>c[4]>0),ut=tb.filter(c=>c[5]>0);drawCars(up);drawTrains(ut);beams(up);beams(ut.filter(c=>!c[3]));
 g.textAlign='center';g.textBaseline='middle';for(const p of pops){g.globalAlpha=Math.max(0,p.t);g.fillStyle='#fff';text('+'+p.n,px(p.i)+.62,py(p.i)-.3-(1-p.t)*.5)}g.globalAlpha=1;
 if(aim>=0&&lastHex>=0&&aim!==lastHex){const no=longCheck(lastHex,aim),T=tool in RTIER?RAIL[RTIER[tool]]:ROAD[TIER[tool]];g.lineCap='round';g.strokeStyle=no===null?'#ffffffdd':'#ff4a4add';g.lineWidth=.3;g.beginPath();g.moveTo(px(lastHex),py(lastHex));g.lineTo(px(aim),py(aim));g.stroke();if(no===null)tag(price(lastHex,aim,T)+' fondi',px(aim),py(aim)-.75)}
 else if(hover>=0&&!modal){const b=occ[hover],s=b?(b.k<0?HOMES[b.h].n+(TRAINS?'':', '+b.max+' auto'):b.name||KINDS[b.k].n):S.st[hover]?'Fermata':isDel()||isTap()?'':TNAME[ter[hover]];g.strokeStyle='#fff';g.lineWidth=.04;g.beginPath();g.arc(px(hover),py(hover),.42,0,TAU);g.stroke();if(s)tag(s,px(hover),py(hover)+.68)}}
function tag(s,x,y){const w=s.length*.135+.2;g.fillStyle='#33203f';box(x-w/2,y-.18,w,.36,.1);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';text(s,x,y,'600 22px')}
