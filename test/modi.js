// Il gioco unico: scelta della modalità, partite in sospeso, stelle, vecchi indirizzi. node test/modi.js [desk|phone] [cartella screenshot]
const{chromium}=require('playwright'),path=require('path'),assert=require('assert');(async()=>{const[,,who='desk',D]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:who==='phone'?{width:390,height:780}:{width:1200,height:780},hasTouch:who==='phone'});let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.stack)});
const U=f=>'file://'+path.join(__dirname,'..',f),ev=(f,a)=>p.evaluate(f,a),ready=async m=>{await p.waitForFunction(m=>typeof GIOCO!=='undefined'&&GIOCO===m&&document.querySelector('.modi'),m,{timeout:20000});await p.waitForTimeout(500)},pick=async m=>{await p.click(`.modi [data-mode=${m}]`);await ready(m)};
const menu=async m=>{assert.equal(await p.locator('.card h1').textContent(),'Svincolo');assert.equal(await p.getAttribute(`.modi [data-mode=${m}]`,'aria-pressed'),'true');assert.equal(await p.locator('.modi button').count(),3);assert(await ev(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.modi button')].every(b=>b.scrollWidth<=b.clientWidth+1)),'larghezza '+m);if(D)await p.screenshot({path:path.join(D,'modi-'+who+'-'+m+'.png')})};
await p.goto(U('index.html'));await ready('strade');await menu('strade');
// una partita per modalità, lasciata a metà
await ev(()=>{play({map:'bologna',seed:3});for(let i=0;i<200;i++)step(.05);save();start(true)});await pick('treni');await menu('treni');
await ev(()=>{newGame('milano',5);S.t=9;hide();save();start(true)});await pick('metro');await menu('metro');
await ev(()=>{newGame('parigi',5);S.t=9;hide();save();start(true)});
assert.equal(await ev(()=>[...document.querySelectorAll('.modi small')].filter(x=>x.textContent.includes('partita salvata')).length),3,'tre partite salvate');
await pick('strade');await p.click('#cont');assert.equal(await ev(()=>S.map),'bologna');await p.click('#menu');await pick('treni');await p.click('#resume');assert.equal(await ev(()=>S.map),'milano');await p.click('#menu');await pick('metro');await p.click('#resume');assert.equal(await ev(()=>S.city),'parigi');
// ricaricando si resta dove si era; stelle contate per modalità
await p.reload();await ready('metro');await ev(()=>{localStorage.setItem('svincolo-stars3-roma','7');localStorage.setItem('svintren-stars2-roma','1');localStorage.setItem('talpa-stars-roma','3');start()});assert.deepEqual(await ev(()=>[...document.querySelectorAll('.modi small')].map(x=>parseInt(x.textContent))),[3,1,2]);
// indirizzi: vecchie pagine, collegamento diretto, indirizzo sbagliato, classico
for(const[f,m]of[['auto.html','strade'],['treni.html','treni'],['metro.html','metro'],['index.html#treni','treni']]){await p.goto('about:blank');await p.goto(U(f)).catch(()=>{});await ready(m)}
await p.goto('about:blank');await p.goto(U('index.html#boh'));await ready('treni');await ev(()=>{location.hash='metro'});await ready('metro');
await p.goto(U('classico.html'));await p.waitForTimeout(400);assert.equal(await p.locator('.modi').count(),0);assert.equal(await ev(()=>TRAINS),false);
assert.equal(errs,0);
// senza memoria del browser e senza 3D le altre modalità restano raggiungibili
const q=await b.newPage();let e2=0;q.on('pageerror',e=>{e2++;console.log(e.stack)});await q.addInitScript(()=>{Object.defineProperty(self,'localStorage',{get(){throw Error('no')}});const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.includes('webgl')?null:g.call(this,t,...a)}});await q.goto(U('index.html'));await q.waitForSelector('.nogl .modi');await q.click('.modi [data-mode=metro]');await q.waitForFunction(()=>GIOCO==='metro'&&document.querySelector('.card .modi'));assert.equal(e2,0);
console.log('ok modalità '+who);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
