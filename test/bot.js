// Giocatore automatico: node test/bot.js [mappa] [giorni]. Controlla i conti e misura la difficoltà.
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:760}});p.on('pageerror',e=>console.log('ERR',e.message,e.stack));
await p.goto('file://'+path.join(__dirname,'..',process.argv[4]==='treni'?'treni.html':'auto.html'));
for(const seed of[3,11])for(const train of[process.argv[4]==='treni'])console.log(await p.evaluate(([map,seed,train,days])=>{newGame(map,seed);hide();const conn=new Set,q=(a,b,t)=>{tool=t;stroke=snap();link(a,b);finish()},tap=(i,t)=>{tool=t;stroke=snap();control(i,t);finish()};let peakCars=0,n=0,bad=0;
 // una rete che cresce: aggancia la fermata che copre più edifici scoperti, poi compra treni
 const path=(src,goal,cost)=>{const D=Array(N).fill(1e9),F=Array(N).fill(-1),o=[src];D[src]=0;while(o.length){o.sort((x,y)=>D[x]-D[y]);const a=o.shift();if(a!==src&&goal(a)){const r=[a];while(F[r[r.length-1]]>=0)r.push(F[r[r.length-1]]);return[r,D[a]]}if(a!==src&&occ[a])continue;for(let d=0;d<6;d++){const j=nb(a,d);if(j<0)continue;const c=D[a]+cost(a,j);if(c<D[j]){D[j]=c;F[j]=a;o.push(j)}}}return[null,1e9]};
 const railBot=()=>{const cov=b=>Object.keys(S.st).some(s=>dist(+s,b.i)<=REACH),miss=S.b.filter(b=>!cov(b)),spot=[...Array(N).keys()].filter(i=>!occ[i]&&!S.st[i]&&(ter[i]===0||ter[i]===4)),val=i=>miss.reduce((q,b)=>q+(dist(i,b.i)<=REACH?(b.k<0?1:2):0),0),B=spot.sort((a,b)=>val(b)-val(a))[0];
  if(miss.length&&val(B)>0){const st=Object.keys(S.st).length;if(!st){const A=spot.find(i=>dist(i,B)>2.5&&val(i)>0)??spot.find(i=>dist(i,B)>2.5);const[r]=path(A,i=>i===B,(a,j)=>occ[j]?1e6:price(a,j,RAIL[0],1.3));if(!r)return;for(let k=0;k<r.length-1;k++)q(r[k],r[k+1],'bin');tap(A,'stop');tap(B,'stop');tap(A,'train');return}
   const[r,c]=path(B,i=>rdeg[i]>0,(a,j)=>occ[j]?1e6:price(a,j,RAIL[0],1.3));if((r||rdeg[B])&&c<1e6&&S.money>c+COST.stop+5){if(r&&!rdeg[B])for(let k=0;k<r.length-1;k++)q(r[k],r[k+1],'bin');tap(B,'stop')}if(S.money<c+130)return}
  if(S.money>160&&S.tr.length<Object.keys(S.st).length){tap(+Object.keys(S.st)[n%Object.keys(S.st).length],'train')}else if(S.money>150)for(const k in S.r){const e=S.r[k];if(!e.t&&S.money>60)q(e.a,e.b,'dop')}};
 while(!S.over&&n<75*30*days){step(1/30);n++;if(modal&&!S.over)document.querySelector('#card [data-i]').click();
  if(!train&&n%30==0){for(const b of S.b)if(!conn.has(b.i)){const[r,c]=path(b.i,i=>conn.size?deg[i]>0&&!occ[i]&&!S.st[i]:occ[i],(a,j)=>S.r[key(a,j)]||S.st[j]?1e6:price(a,j));if(r&&c<S.money){for(let k=0;k<r.length-1;k++)q(r[k],r[k+1],'road');conn.add(b.i);conn.add(r[0])}}
   if(n%150==0&&S.money>200){let m=-1,mh=1.5;for(const k in S.e){const e=S.e[k];for(const i of[e.a,e.b])if(e.h>mh&&deg[i]>2&&!S.n[i]&&!occ[i]){mh=e.h;m=i}}if(m>=0)tap(m,n%300?'round':'light');else for(const k in S.e){const e=S.e[k];if(e.h>2&&e.t<3&&S.money>200)q(e.a,e.b,['viale','sup','auto'][e.t])}}
  }
  if(train&&n%90==0)railBot();
  peakCars=Math.max(peakCars,cars.length);if(!S.over)S.b.forEach((b,i)=>{if(b.k<0&&b.idle+cars.filter(c=>c.home===i).length!==b.max||b.k>=0&&b.inc!==cars.filter(c=>c.dest===i&&!c.back).length)bad++})}
 return JSON.stringify({map,seed,train:S.tr.length,over:S.over,day:+(S.t/75).toFixed(1),trips:S.trips,byRail:S.rt,lost:S.lost,money:S.money|0,b:S.b.length,peakCars,bad})},[process.argv[2]||'golfo',seed,train,+process.argv[3]||15]));
await p.evaluate(()=>{hide();});await b.close()})()
