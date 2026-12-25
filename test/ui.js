// Prova con input reali: tre giochi, opere, annulla, ripresa, schermi piccoli. node test/ui.js [cartella screenshot] [auto|treni|metro]
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');(async()=>{const D=process.argv[2],only=process.argv[3],run=n=>!only||only===n,b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:760}});p.setDefaultTimeout(8000);let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.stack)});
const shot=n=>D&&p.screenshot({path:path.join(D,n+'.png')}),ev=(f,a)=>p.evaluate(f,a),at=i=>ev(i=>[(px(i)-cam.x)*cam.z+W/2,(py(i)-cam.y)*cam.z+HH/2],i);
const drag=async(a,c)=>{await p.mouse.move(...await at(a));await p.mouse.down();await p.mouse.move(...await at(c),{steps:4});await p.mouse.up()},tap=async(t,i)=>{await p.click(`[data-t=${t}]`);await p.mouse.click(...await at(i))};
const fits=async n=>{for(const w of[360,390,720,1200]){await p.setViewportSize({width:w,height:780});await p.waitForTimeout(100);assert.deepEqual(await ev(()=>[...document.querySelectorAll('.box,.box button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight||e.scrollWidth>e.clientWidth+1)}).map(e=>e.id||e.textContent)),[],n+w);if(w===390)await shot(n+w)}};
if(run('auto')){await p.goto('file://'+path.join(__dirname,'..','auto.html'));await p.waitForTimeout(400);await shot('menu');assert.equal(await p.locator('[data-m]').count(),16);
await p.click('[data-m=genova]');await p.keyboard.press('Space');await ev(()=>{newGame('genova',7);paused=true;S.money=5000;cam.auto=false;cam.z=46;cam.x=12;cam.y=7.6;
 S.b=[[6,-1,0],[7,-1,1],[8,0],[10,3],[12,-1,2],[13,-1,3],[15,4],[17,5],[19,7],[20,-1,0]].map(([c,k,h=0],j)=>({i:id(c,ter[id(c,7+j%2)]===0?7+j%2:8),k,h,wait:0,inc:0,idle:k<0?HOMES[h].max:0,max:k<0?HOMES[h].max:0,at:0,acc:0}));index()});
const f=await ev(()=>{const free=i=>i>=0&&ter[i]===0&&!occ[i];for(let i=0;i<N;i++)if(free(i))for(let L=5;L<8;L++){const j=i+L;if((j/C|0)!==(i/C|0)||!free(j))continue;let m=0;for(let k=i+1;k<j;k++)if(ter[k]===3)m++;if(m>1)return[i,j]}});
await p.click('[data-t=tun]');await drag(...f);assert.equal(await ev(()=>Object.values(S.e).filter(e=>e.t===5).length),1,'galleria');
await p.click('[data-t=fly]');await ev(()=>{hover=-1});await p.keyboard.press('z');assert.equal(await ev(()=>Object.keys(S.e).length),0,'annulla');await p.click('[data-t=tun]');await drag(...f);
const bs=await ev(()=>S.b.map(b=>b.i));await p.click('[data-t=road]');for(let i=0;i<9;i++)await drag(bs[i],bs[i+1]);
const j=await ev(()=>{for(let i=0;i<N;i++)if(deg[i]>2&&!occ[i])return i;return -1});if(j>=0){await tap('light',j);assert(await p.isVisible('#light'));await p.click('#ok')}
await p.keyboard.press('Space');await p.click('#speed');await p.click('#speed');await p.waitForTimeout(9000);await shot('genova');console.log(await ev(()=>({trips:S.trips,cars:cars.length,t:S.t})));
const m0=await ev(()=>{if(!modal)paused=true;S.d??=0;save();return S.trips});if(await p.isVisible('#modal'))await p.click('#card [data-i]');await p.reload();await p.click('#resume');assert.equal(await ev(()=>S.trips),m0,'ripresa');
// salvataggio della prima versione
await ev(()=>{localStorage.setItem('svincolo-save',JSON.stringify({v:1,map:'golfo',seed:7,C:24,R:17,t:30,money:99,pat:80,trips:5,lost:0,b:[{i:180,k:0,wait:1,inc:0,idle:2,max:2,at:0,acc:0},{i:184,k:-1,wait:0,inc:0,idle:2,max:2,at:0,acc:0}],e:{},n:{},fast:1,disc:1,calm:1,inc:2,home:5,dest:9,rad:5,over:false,uid:1}))});
assert(await ev(()=>load(JSON.parse(localStorage.getItem('svincolo-save')))),'vecchio salvataggio');
for(const m of['roma','milano','firenze','palermo','trieste','bologna']){await ev(m=>{hide();newGame(m,7);paused=true;S.rad=12;S.t=300;for(let i=0;i<5;i++)openPoi();for(let i=0;i<9;i++)spawn(-1);S.t=18+75*4;$('msg').hidden=true;cam.auto=false;cam.z=40;cam.x=C/2;cam.y=R*H/2-.3},m);await p.waitForTimeout(120);await shot('m-'+m)}
await fits('auto')}
// ── solo treni
if(run('treni')){await p.goto('file://'+path.join(__dirname,'..','treni.html'));await p.setViewportSize({width:1200,height:760});await p.waitForTimeout(200);await p.click('[data-m=genova]');
await ev(()=>{newGame('genova',7);paused=true;S.money=5000;S.home=S.dest=999;cam.auto=false;cam.z=46;cam.x=12;cam.y=7.6;const f=[...Array(N).keys()].filter(i=>ter[i]===0&&(i/C|0)===8);S.b=[[1,-1,2],[2,0],[8,3],[9,-1,3],[f.length-1,8]].filter(q=>f[q[0]]!=null).map(([q,k,h=0])=>({i:f[q],k,h,name:k===8?'Acquario':undefined,form:'museum',wait:k<0?0:6,inc:0,idle:0,max:k<0?8:0,at:-20,acc:0}));index()});
const rr=await ev(()=>{for(let r=9;r>3;r--)for(let c=3;c<14;c++){let ok=true;for(let k=0;k<9;k++){const i=id(c+k,r);if(occ[i]||ter[i]===2||ter[i]===3)ok=false}if(ok)return[id(c,r),id(c+8,r),id(c+4,r)]}});
await p.click('[data-t=dop]');await drag(rr[0],rr[1]);for(const i of rr)await tap('stop',i);await tap('train',rr[0]);await tap('train',rr[1]);assert.deepEqual(await ev(()=>[Object.keys(S.st).length,S.tr.length,Object.values(S.r).filter(e=>e.t===1).length]),[3,2,8]);
await p.keyboard.press('Space');await p.click('#speed');await p.click('#speed');await p.waitForTimeout(6000);await shot('treni');console.log('treni',await ev(()=>({trips:S.trips,cars:cars.length,t:S.t|0})));assert(await ev(()=>S.trips>0));
await ev(()=>{paused=true;save()});await p.reload();await p.click('#resume');assert.equal(await ev(()=>S.tr.length),2);await fits('treni')}
// ── metropolitana
if(run('metro')){await p.goto('file://'+path.join(__dirname,'..','metro.html'));await p.setViewportSize({width:1200,height:760});await p.waitForTimeout(300);await shot('metro-menu');await p.click('[data-c=roma]');
await ev(()=>{newGame('roma',7);paused=true;S.money=3000;while(S.st.length<9&&addStation());S.st.forEach(s=>s.at=-9);routes()});const sp=i=>ev(i=>[(S.st[i].x-cam.x)*cam.z,(S.st[i].y-cam.y)*cam.z],i),dig=async(...l)=>{await p.mouse.move(...await sp(l[0]));await p.mouse.down();for(const i of l.slice(1))await p.mouse.move(...await sp(i),{steps:2});await p.mouse.up()};
await dig(0,1);const one=await ev(()=>S.ln[0].s.length);assert(one>=2,'scavo');await p.keyboard.press('z');assert.equal(await ev(()=>S.ln[0].s.length),0);assert.equal(await ev(()=>S.money),3000);
await ev(()=>{const o=S.st.map((s,i)=>i).sort((a,b)=>S.st[a].x-S.st[b].x),mk=(j,l)=>{cur=j;for(let i=1;i<l.length;i++){drag={last:l[i-1],end:i>1?1:-1,u:snap(),ch:false};extend(l[i]);drop()}};mk(0,o.filter((_,i)=>i%2===0));mk(1,[o[0],...o.filter((_,i)=>i%2),o[8]])});
await p.click('[data-a=train]');await p.click('[data-a=car]');assert.equal(await ev(()=>S.ln[1].tr.length),2);await p.click('[data-l=new]');assert.equal(await ev(()=>S.ln.length),3);
await p.keyboard.press('Space');await p.click('#speed');await p.click('#speed');await p.waitForTimeout(8000);await shot('metro');console.log('metro',await ev(()=>({trips:S.trips,air:S.air,t:S.t|0})));assert(await ev(()=>S.trips>0));
await ev(()=>{paused=true;save()});await p.reload();await p.click('#resume');assert.equal(await ev(()=>S.ln.length),3);await ev(()=>newGame('napoli',7));await fits('metro')}
assert.equal(errs,0);console.log('ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)})
