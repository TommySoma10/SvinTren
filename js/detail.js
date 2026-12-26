// Dettagli della mappa dei treni: palazzi con altezza, luci, passanti, fumo, marciapiedi delle fermate. Solo disegno, nessuna regola.
const Det=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const shear=.577,quad=(p,a,b,c,d,e,f,h,i)=>{p.moveTo(a,b);p.lineTo(c,d);p.lineTo(e,f);p.lineTo(h,i);p.closePath()};
// Tetti: due falde o terrazza. Tinte tenui, perché case e luoghi del gioco devono restare i più vivaci
const ROOF=[['#dcb29f','#cc9e89'],['#d9cfc1','#c9bdac'],['#c3c9cc','#b1b9bd'],['#e4d3b6','#d5c1a0'],['#d4a596','#c29080']],WALL=['#f3e7d3','#ece7dc','#dfe3e2'];
let memo=null;
// I palazzi si raggruppano per colore: poche passate anche con migliaia di case
function town(){if(memo?.P===P&&memo.rev===rev)return memo;const sh=new Path2D,walls=WALL.map(()=>new Path2D),side=new Path2D,a=ROOF.map(()=>new Path2D),b=ROOF.map(()=>new Path2D),win=new Path2D,lit=new Path2D,top=new Path2D,ways=[];
 for(const[u,x,y,w,h,c]of P.blocks){if(covered(u))continue;const e=.035+((c*37)%1)*.085,k=(c*91|0)%ROOF.length,m=h*shear,yb=y+h,flat=k===2||(c*53)%1<.25;
  quad(sh,x+m,yb,x+w+m,yb,x+w+m+e*.9,yb+e*.55,x+m+e*.9,yb+e*.55);quad(sh,x+w,y,x+w+m,yb,x+w+m+e*.9,yb+e*.55,x+w+e*.9,y+e*.55);
  quad(walls[(c*17|0)%3],x+m,yb-e,x+w+m,yb-e,x+w+m,yb,x+m,yb);quad(side,x+w*.72+m,yb-e,x+w+m,yb-e,x+w+m,yb,x+w*.72+m,yb);
  const Y=y-e;quad(a[k],x,Y,x+w,Y,x+w+m,Y+h,x+m,Y+h);if(flat){if(w>.17)top.rect(x+w*.4+m*.4,Y+h*.3,.05,.04)}else quad(b[k],x+m*.5,Y+h*.5,x+w+m*.5,Y+h*.5,x+w+m,Y+h,x+m,Y+h);
  if(!flat&&(c*29)%1<.5)top.rect(x+w*.25+m*.3,Y+h*.18,.028,.05);
  for(let q=.035,j=0;q<w-.03;q+=.05,j++){const X=x+m+q,W1=yb-e+.014;win.rect(X,W1,.02,.022);if(((c*1000+j*7.3)%1)<.42)lit.rect(X,W1,.022,.024);if(e>.085){win.rect(X,W1+.042,.02,.022);if(((c*777+j*3.1)%1)<.4)lit.rect(X,W1+.042,.022,.024)}}}
 for(const[x,y,u,v]of P.ways){const c=under(x+u/2,y+v/2,-.2);if(!covered(c))ways.push([x,y,u,v])}
 return memo={P,rev,sh,walls,side,a,b,win,lit,top,ways}}
function blocks(){const T=town(),f=(c,p)=>{g.fillStyle=c;g.fill(p)};f('#5d56482e',T.sh);T.walls.forEach((p,i)=>f(WALL[i],p));f('#8a7f6e40',T.side);if(cam.z>26)f('#7f8f9a',T.win);T.a.forEach((p,i)=>f(ROOF[i][0],p));T.b.forEach((p,i)=>f(ROOF[i][1],p));f('#8d857a',T.top)}
// Prati: ciuffi, fiori, covoni e siepi, con un caso proprio per non spostare il resto del paesaggio
function meadow(cells,town,LAND_){let s=S.seed*31+5;const r=()=>(s=(s*16807)%2147483647)/2147483647,o={tuft:new Path2D,fl:[new Path2D,new Path2D],bales:[],barns:[]};
 for(const[x,y,t,i]of cells){if(t!==LAND_||town(x,y))continue;const n=2+r()*3|0;for(let k=0;k<n;k++){const u=x+(r()-.5)*.9,v=y+(r()-.5)*.8;if(r()<.7){o.tuft.moveTo(u-.035,v-.05);o.tuft.lineTo(u,v);o.tuft.lineTo(u+.035,v-.055)}else{const p=o.fl[r()*2|0];for(let q=0;q<3;q++){const a=u+(r()-.5)*.14,b=v+(r()-.5)*.1;p.moveTo(a+.02,b);p.arc(a,b,.02,0,TAU)}}}
  if(r()<.05)o.bales.push([i,x+(r()-.5)*.4,y+(r()-.5)*.3]);else if(r()<.02)o.barns.push([i,x,y])}return o}
function fields(free){const M=P.meadow;g.lineCap='round';g.strokeStyle='#8fb06f';g.lineWidth=.02;g.stroke(M.tuft);g.fillStyle='#fffdf4';g.fill(M.fl[0]);g.fillStyle='#e8b23c';g.fill(M.fl[1]);
 for(const[i,x,y]of M.bales){if(!free(i))continue;for(const[u,v]of[[-.13,0],[.06,-.05],[.02,.1]]){g.fillStyle='#4a5b3a33';g.beginPath();g.ellipse(x+u+.03,y+v+.05,.08,.04,0,0,TAU);g.fill();g.fillStyle='#d9b65f';box(x+u-.07,y+v-.055,.14,.11,.045);g.fillStyle='#ecd083';g.beginPath();g.ellipse(x+u-.05,y+v,.03,.053,0,0,TAU);g.fill()}}
 for(const[i,x,y]of M.barns){if(!free(i))continue;poly('#4a5b3a33',x-.2,y+.14,x+.22,y+.14,x+.32,y+.2,x-.1,y+.2);g.fillStyle='#b9604c';g.fillRect(x-.2,y-.06,.4,.2);g.fillStyle='#9d4d3b';g.fillRect(x+.08,y-.06,.12,.2);poly('#8d9aa0',x-.24,y-.05,x-.14,y-.2,x+.2,y-.2,x+.24,y-.05);poly('#76848b',x-.24,y-.05,x-.2,y-.11,x+.23,y-.11,x+.24,y-.05);g.fillStyle='#f4ead6';g.fillRect(x-.1,y+.01,.11,.13);g.strokeStyle='#9d4d3b';g.lineWidth=.015;g.beginPath();g.moveTo(x-.1,y+.01);g.lineTo(x+.01,y+.14);g.moveTo(x+.01,y+.01);g.lineTo(x-.1,y+.14);g.stroke()}}
// Paraurti dove il binario finisce
function buffers(){for(let i=0;i<N;i++){if(radj[i].length!==1||occ[i])continue;const l=radj[i][0],a=Math.atan2(py(i)-py(l.to),px(i)-px(l.to));g.save();g.translate(px(i),py(i));g.rotate(a);const w=RAIL[l.e.t].two?.2:.13;g.fillStyle='#17222c44';g.fillRect(.17,-w+.03,.08,w*2);g.fillStyle='#fff';g.fillRect(.14,-w,.07,w*2);g.fillStyle='#d8432f';for(let y=-w;y<w-.02;y+=.13)g.fillRect(.14,y,.07,.065);g.restore()}}
// Giardino delle case e piazzale dei luoghi, visti dall'alto dietro e davanti all'edificio
function yard(b){const x=px(b.i),y=py(b.i);if(b.k<0){g.fillStyle='#a6cc87';box(x-.46,y+.13,.92,.33,.05);g.fillStyle='#e9dfca';poly('#e9dfca',x-.02,y+.14,x+.12,y+.14,x+.15,y+.47,x-.05,y+.47);
  for(let k=0;k<8;k++){const u=-.42+k*.12;if(u>-.1&&u<.2)continue;disc(x+u,y+.43,.06,'#4f9a5f');disc(x+u-.012,y+.415,.036,'#74b878')}for(const[u,v,c]of[[-.36,.24,'#ef6a7c'],[-.27,.3,'#ffc93d'],[-.2,.23,'#fff'],[.27,.25,'#ffc93d'],[.36,.31,'#ef6a7c']])disc(x+u,y+v,.024,c)}
 else{g.fillStyle='#ded7c8';box(x-.56,y+.1,1.12,.36,.04);g.strokeStyle='#cbc2b0';g.lineWidth=.012;g.beginPath();for(let u=-.42;u<.5;u+=.14){g.moveTo(x+u,y+.1);g.lineTo(x+u,y+.46)}g.moveTo(x-.56,y+.28);g.lineTo(x+.56,y+.28);g.stroke();
  if(b.k===0)for(const[u,v,c]of[[-.46,.33,'#c98f4e'],[-.33,.35,'#b47a3c'],[-.4,.25,'#dba764']]){g.fillStyle='#17222c33';g.fillRect(x+u+.015,y+v+.02,.1,.08);g.fillStyle=c;g.fillRect(x+u,y+v,.1,.08);g.fillStyle='#8a5a28';g.fillRect(x+u+.045,y+v,.012,.08)}
  else for(const s of[-.44,.44]){g.fillStyle='#b9ad97';box(x+s-.07,y+.3,.14,.11,.03);disc(x+s,y+.32,.075,'#4f9a5f');disc(x+s-.02,y+.3,.045,'#74b878')}}}
// Casetta: tegole, comignolo, infissi, zoccolo. Disegnata nel riquadro già usato dall'edificio
function house(lit){g.strokeStyle='#d66a57';g.lineWidth=.012;g.beginPath();for(const k of[.25,.5,.75]){const y=-.31+k*.25;g.moveTo(-.13-k*.17,y);g.lineTo(.13-k*.07,y)}g.stroke();g.fillStyle='#b9826b';g.fillRect(-.19,-.36,.06,.13);g.fillStyle='#8f5f4c';g.fillRect(-.2,-.375,.08,.025);
 g.fillStyle='#fff';g.fillRect(-.175,.005,.12,.012);g.fillRect(-.175,.11,.12,.016);g.fillRect(-.118,.02,.007,.09);g.fillStyle='#4c8a7a';g.fillRect(-.19,.015,.022,.1);g.fillRect(-.062,.015,.022,.1);g.fillStyle='#cbb691';g.fillRect(-.23,.2,.46,.02);g.fillStyle=lit;g.fillRect(.13,.03,.05,.07);g.fillStyle='#ffc93d';g.fillRect(.035,.13,.014,.014)}
// Marciapiede con pensilina, panchine e la gente in attesa, di fianco al binario
function platform(i,s){const x=px(i),y=py(i),l=radj[i],A=l[0]?.to,B=l.length===2?l[1].to:i,a=l.length?Math.atan2(py(A)-py(B),px(A)-px(B)):0,flip=Math.cos(a)<0?Math.PI:0;g.save();g.translate(x,y);g.rotate(a+flip);
 g.fillStyle='#17222c30';box(-.5,-.56,1.06,.32,.05);g.fillStyle='#8e989c';box(-.52,-.6,1.04,.32,.05);g.fillStyle='#f1eee6';box(-.5,-.58,1,.28,.04);g.strokeStyle='#d8d2c4';g.lineWidth=.01;g.beginPath();for(let u=-.4;u<.5;u+=.1){g.moveTo(u,-.58);g.lineTo(u,-.33)}g.stroke();g.fillStyle='#ffc21a';g.fillRect(-.5,-.335,1,.025);
 g.fillStyle='#17222c3a';box(-.33,-.555,.7,.15,.02);g.fillStyle='#35536b';box(-.35,-.6,.7,.15,.025);g.fillStyle='#4f7390';g.fillRect(-.35,-.6,.7,.07);g.fillStyle='#a9d3e6';for(let u=-.28;u<.3;u+=.14)g.fillRect(u,-.578,.07,.035);g.fillStyle='#8a5a34';for(const u of[-.47,.39])g.fillRect(u,-.53,.08,.035);
 s.p.slice(0,16).forEach((d,k)=>{const u=-.44+(k*.37%1)*.88,v=-.425+(k*.61%1)*.06;disc(u+.012,v+.014,.034,'#17222c40');disc(u,v,.034,KINDS[S.b[d].k].c);disc(u,v-.004,.018,k%3?'#5a3a28':'#f0d2ae')});g.restore()}
// ── Cose che si muovono con il tempo della partita: ferme in pausa
const T=()=>calm.matches?0:S.t;
const SHIRT=['#d8543f','#2f7fc4','#f2f2ee','#3f8f68','#8a5fb8','#e0a02a','#33424e'];
function walkers(n){const w=town().ways;if(cam.z<24||!w.length||S.ev?.k==='rain')return;const t=T(),m=Math.min(90,w.length)*(1-n*.75)|0,x0=cam.x-W/cam.z/2-1,x1=cam.x+W/cam.z/2+1,y0=cam.y-HH/cam.z/2-1,y1=cam.y+HH/cam.z/2+1;
 for(let k=0;k<m;k++){const q=w[(k*7919+S.seed)%w.length];if(q[0]<x0||q[0]>x1||q[1]<y0||q[1]>y1)continue;let u=(t*(.05+(k%5)*.012)+k*.37)%2;const back=u>1;if(back)u=2-u;const L=Math.hypot(q[2],q[3]),o=back?-.034:.034,x=q[0]+q[2]*u-q[3]/L*o,y=q[1]+q[3]*u+q[2]/L*o;disc(x+.01,y+.014,.026,'#17222c38');disc(x,y,.026,SHIRT[k%7]);disc(x,y-.006,.013,k%4?'#5a3a28':'#f0d2ae')}}
function glints(){const t=T();g.lineCap='round';g.lineWidth=.022;for(let k=0;k<P.shine.length;k++){const[x,y]=P.shine[k],a=Math.sin(t*1.3+k*1.7);if(a<.15)continue;g.strokeStyle=`rgba(255,255,255,${a*.6})`;g.beginPath();g.moveTo(x-.1*a,y);g.lineTo(x+.1*a,y);g.stroke()}}
function smoke(n){const t=T();for(const b of S.b){const home=b.k<0&&b.h===0,fab=b.k===0;if(!home&&!fab||home&&(b.i%3||!n))continue;const x=px(b.i)+(fab?.32:-.23),y=py(b.i)-(fab?.79:.68);for(let k=0;k<4;k++){const u=(t*.22+k/4+b.i*.13)%1;disc(x+u*.3+Math.sin(u*5+k)*.03,y-u*.42,(.03+u*.085)*(fab?1.2:.75),`rgba(${n>.5?'150,140,175':'255,255,255'},${(1-u)*.62})`)}}}
// Finestre accese dei palazzi e lampioni agli incroci
function lights(n){if(n<.15)return;g.fillStyle=`rgba(255,220,120,${n*.9})`;g.fill(town().lit);const w=town().ways;for(let k=0;k<w.length;k+=3){const[x,y]=w[k];disc(x,y,.17,`rgba(255,214,120,${n*.13})`);disc(x,y,.028,`rgba(255,240,190,${n})`)}}
return{blocks,meadow,fields,buffers,yard,house,platform,walkers,glints,smoke,lights}})();
