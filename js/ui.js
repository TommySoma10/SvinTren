// Interfaccia, input, salvataggi e ciclo principale.
let paused=false,modal=true,speed=1,msgT=0;
const T=(t,n,c,d,h)=>({t,n,c,d,h});
const TOOLS={road:[
 T('road','Strada','da 6','M4 21 10 3M20 21 14 3M12 5v3M12 12v3M12 19v2','trascina. In acqua diventa un ponte, sui monti una strada a tornanti, lenta'),
 T('viale','Viale','+12','M2 21 8 3M22 21 16 3M10 21l1-18M14 21 13 3','più veloce. Trascina anche sopra una strada'),
 T('sup','Superstrada','+24','M2 21 7 3M22 21 17 3M12 3v18M7 21l2-6M17 21l-2-6','due corsie per senso. Non sale in montagna'),
 T('auto','Autostrada','+42','M2 21 7 3M22 21 17 3M12 3v18M5 14h14M6.5 8h11','due corsie, velocissima, con precedenza agli incroci'),
 T('fly','Cavalcavia','da 52','M2 14h20M5 14V9M19 14V9M2 9h20M7 14v6M17 14v6','trascina da un punto all\'altro, fino a 8 caselle. Sul mare è un ponte sospeso'),
 T('tun','Galleria','da 66','M2 20h20M4 20v-6a8 8 0 0 1 16 0v6M9 20v-5a3 3 0 0 1 6 0v5','trascina da un lato all\'altro, passa sotto a tutto'),
 T('one','Senso unico','4','M3 12h17M13 5l7 7-7 7','trascina nella direzione di marcia'),
 T('round','Rotatoria','70','M19 9a8 8 0 1 0 1 5M20 3v6h-6','tocca un incrocio'),
 T('light','Semaforo','50','M8 2h8v20H8zM12 6.5v.1M12 12v.1M12 17.5v.1','tocca un incrocio, ritocca per regolarlo'),
 T('lot','Parcheggio','45','M4 3h16v18H4zM9.500 17V7h3.500a3 3 0 0 1 0 6H9.500','tocca un luogo per raddoppiare i posti auto. Se sono pieni le auto aspettano in strada'),
 T('del','Demolisci','+70%','M5 5l14 14M19 5 5 19','tocca o trascina sulle strade')],
bus:[
 T('bstop','Fermata',BSTOP,'M6 3v18M6 4h12v7H6M10 7.5h4','tocca una strada. Serve gli edifici nel cerchio'),
 T('bus','Autobus',BUS.bus.c,'M4 5h16v12H4zM4 11h16M8 20v-3M16 20v-3','tocca una fermata. Viaggia nel traffico con '+BUS.bus.seats+' posti'),
 T('rails','Binari tram','+'+TRAMCOST,'M8 2v20M16 2v20M3 8h18M3 16h18','trascina sopra le strade esistenti'),
 T('tram','Tram',BUS.tram.c,'M7 5h10v13H7zM7 11h10M9 2h6M12 2v3M9 21l1-3M15 21l-1-3','tocca una fermata sui binari. '+BUS.tram.seats+' posti e precedenza agli incroci'),
 T('bdel','Rimuovi','+70%','M5 5l14 14M19 5 5 19','tocca una fermata o trascina sui binari del tram')],
rail:[
 T('bin','Binario','da 11','M8 2v20M16 2v20M5 6h14M5 12h14M5 18h14','trascina. Un treno alla volta. Sui monti diventa cremagliera'),
 T('dop','Doppio','+9','M4 2v20M9 2v20M15 2v20M20 2v20M2 8h9M2 16h9M13 8h9M13 16h9','due treni nei due sensi. Trascina anche sopra un binario'),
 T('av','Alta velocità','+29','M3 17h18M4 13c0-5 6-7 16-7v7zM14 6v4h6','velocissima, ma non sale in montagna'),
 T('rfly','Viadotto','da 62','M2 9h20M2 5h20M6 9v12M12 9v12M18 9v12','trascina da un punto all\'altro, fino a 8 caselle'),
 T('rtun','Galleria','da 76','M2 20h20M4 20v-6a8 8 0 0 1 16 0v6M9 20v-5a3 3 0 0 1 6 0v5','trascina da un lato all\'altro, passa sotto a tutto'),
 T('elet','Elettrifica','+9','M13 2 5 13h6l-1 9 9-12h-6z','trascina sui binari: i treni corrono il 30% in più'),
 T('stop','Fermata','55','M4 10h16M6 10 8 4h8l2 6M7 10v11M17 10v11M3 21h18','tocca un binario. Serve gli edifici nel cerchio'),
 T('train','Treno','90','M6 3h12v14H6zM6 11h12M9 21l2-4M15 21l-2-4M9 14v.1M15 14v.1','tocca una fermata: parte con due carrozze sulla linea che passa di lì'),
 T('linea','Linea','gratis','M4 18 9 7l6 9 5-11M4 18v.1M9 7v.1M15 16v.1M20 5v.1','tocca le fermate da mettere sulla linea scelta, ritocca per toglierle'),
 T('nav','Navetta','65','M4 5h16v11H4zM4 10h16M8 19v-3M16 19v-3','tocca una fermata: un bus raccoglie la gente anche più lontano'),
 T('neg','Negozi','60','M4 9l2-5h12l2 5M5 9v11h14V9M4 9h16M9 20v-6h6v6','tocca una fermata: 3 fondi in più per ogni passeggero che arriva'),
 T('rdel','Demolisci','+70%','M5 5l14 14M19 5 5 19','tocca o trascina sui binari')]};
const SAVE=TRAINS?'svintren-save':'svincolo-save';
const POL=[['Fondo straordinario','+130 fondi, subito.',()=>S.money+=130],['Garage in più','Una macchina in più in ogni casa esistente.',()=>S.b.forEach(b=>{if(b.k<0){b.max++;b.idle++}})],['Asfalto nuovo','Le auto viaggiano il 10% più veloci.',()=>S.fast*=1.1],['Assemblea pubblica','+35 punti di pazienza.',()=>S.pat=Math.min(100,S.pat+35)],['Cantieri a sconto','Costruire costa il 20% in meno, per sempre.',()=>S.disc*=.8],['Orari flessibili','La domanda cala del 12%.',()=>S.calm*=.88],['Tariffa di transito','+1 fondo per ogni viaggio.',()=>S.inc++],['Biglietto gratuito','Tutte le fermate si riempiono di passeggeri e ricevi 60 fondi.',()=>{S.money+=60;for(const i in stopsOf())stopsOf()[i].q=24}]].filter(p=>!(TRAINS?['Garage in più','Asfalto nuovo']:[]).includes(p[0]));
// Modalità indelebile: niente demolizioni né annulla, per tutta la partita (S.perm)
const MODEKEY=TRAINS?'svintren-hard':'svincolo-hard',tools=()=>TOOLS[net].filter(o=>!(S?.perm&&o.t.endsWith('del')));
let hard=false;
// Nelle missioni gli strumenti arrivano un po' alla volta
const MSN=typeof MISS!=='undefined',okTool=k=>!MSN||can(k);
function freshMs(){applyMode();cam.auto=true;fit(true);paused=false;ui()}
function applyMode(){$('undo').hidden=!!S.perm;setNet(net)}
if(!TRAINS){$('hint').insertAdjacentHTML('afterend','<div class="box tabs" id="tabs"><button data-n="road">Strade</button><button data-n="bus">Bus e tram</button></div>');$('tabs').onclick=e=>{const n=e.target.dataset.n;if(n)setNet(n)}}
function say(t){$('msg').textContent=t;$('msg').hidden=false;msgT=3.2}
function ui(){if(!S)return;Kit.refresh(barT+8);if(MSN)msTick(barT+8);const h=hour(),m=Math.floor(h%1*6)*10;$('day').textContent='Giorno '+((S.d||0)+1);$('clock').textContent=String(h|0).padStart(2,'0')+':'+String(m).padStart(2,'0');
 $('pat').style.width=S.pat+'%';$('pat').style.background=S.pat<30?'#e02b20':S.pat<60?'#e59a00':'#1f9d57';$('patT').textContent='Pazienza '+Math.ceil(S.pat)+'%'+(S.perm?', indelebile':'');$('money').textContent=Math.floor(S.money);$('trips').textContent=S.trips;
 $('pause').setAttribute('aria-pressed',paused);PAUSE();
 const ks=[...new Set(S.b.filter(b=>b.k>=0).map(b=>b.k))].sort((a,b)=>peak(b,h)-peak(a,h)).slice(0,innerWidth<600?3:4);
 $('keys').innerHTML=ks.map(k=>`<div class="kind" style="--c:${KINDS[k].c};--v:${Math.min(100,peak(k,h)*90+4)|0}%"><i></i>${KINDS[k].n}<u></u></div>`).join('')}
const PAUSE=()=>{const p=$('pause'),k=paused?'Riprendi':'Pausa';if(p.title!==k){p.title=k;p.setAttribute('aria-label',k);p.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paused?'M7 4v16l13-8z':'M8 5v14M16 5v14'}" ${paused?'fill="currentColor"':'stroke-width="4"'}/></svg>`}};
function setTool(t,hint){if(hint)Kit.build(true);tool=t;document.querySelectorAll('#tools button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));if(t!=='light'){sel=-1;panel()}const o=TOOLS[net].find(x=>x.t===t);$('hint').innerHTML=Kit.building?`<span><b>${o.n}</b> ${o.h}</span>`:Kit.HINT;bars()}
function setNet(n){net=n;document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===n)); $('tools').innerHTML=tools().map((o,i)=>`<button data-t="${o.t}" title="${o.n} (tasto ${(i+1)%10})" aria-label="${o.n}, ${okTool(o.t)?o.c:'dalla missione '+whenCan(o.t)}" ${okTool(o.t)?'':'disabled'}><svg viewBox="0 0 24 24"><path d="${o.d}"/></svg><span>${o.n}<br></span><small>${okTool(o.t)?o.c:'Miss. '+whenCan(o.t)}</small></button>`).join('');setTool(TOOLS[n][0].t);bars()}
$('tools').onclick=e=>{const b=e.target.closest('button');if(b)setTool(b.dataset.t,true)};
function panel(){const p=$('light'),n=S?.n[sel];p.hidden=!n||n.k!=='light';if(p.hidden){sel=-1;return}
 p.innerHTML=`<label for="len"><b>Durata del verde</b><b id="lenT">${n.len} s</b></label><input id="len" type="range" min="2" max="10" step="1" value="${n.len}"><div class="row"><button id="auto" aria-pressed="${!!n.auto}">Segue le code</button><button id="ok">Chiudi</button></div>`;
 $('len').oninput=e=>{n.len=+e.target.value;$('lenT').textContent=n.len+' s'};$('auto').onclick=()=>{n.auto=!n.auto;$('auto').setAttribute('aria-pressed',n.auto)};$('ok').onclick=()=>{sel=-1;panel()}}
// ── Puntatore: un dito costruisce, due dita o tasto destro spostano la mappa
const pts=new Map;let moved=false,pinch=null;
function dragTo(i){let guard=40;while(lastHex!==i&&guard--){let best=-1,bd=1e9;for(let d=0;d<6;d++){const j=nb(lastHex,d);if(j>=0){const q=dist(j,i);if(q<bd){bd=q;best=j}}}if(best<0)return;moved=true;if(isDel())erase(best);else link(lastHex,best);lastHex=best}}
cv.addEventListener('pointerdown',e=>{if(modal||!S)return;cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
 if(pts.size===2){finish();const[a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:cam.z,x:wx((a[0]+b[0])/2),y:wy((a[1]+b[1])/2)};return}
 if(e.button){pinch={pan:true,x:wx(e.clientX),y:wy(e.clientY)};return}
 if(!Kit.building){pinch={pan:true,tap:[e.clientX,e.clientY],x:wx(e.clientX),y:wy(e.clientY)};return}
 const i=hexAt(wx(e.clientX),wy(e.clientY));if(i<0)return;hover=i;stroke=snap();moved=false;lastHex=i;if(isTap())control(i,tool)});
cv.addEventListener('pointermove',e=>{if(!S)return;const i=hexAt(wx(e.clientX),wy(e.clientY));hover=e.pointerType==='touch'?-1:i;if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
 if(pinch){let x=e.clientX,y=e.clientY;if(pts.size===2){const[a,b]=[...pts.values()];cam.z=zoom(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d);x=(a[0]+b[0])/2;y=(a[1]+b[1])/2}else if(!pinch.pan)return;if(pinch.tap){if(Math.hypot(x-pinch.tap[0],y-pinch.tap[1])<8)return;pinch.tap=null}cam.auto=false;cam.x=pinch.x-(x-W/2)/cam.z;cam.y=pinch.y-(y-HH/2)/cam.z;return}
 if(lastHex<0||i<0||isTap())return;if(isLong()){aim=i;return}
 if((tool==='one'||tool==='rails'||tool==='elet')&&i!==lastHex&&S.e[key(lastHex,i)]?.L>1.1){link(lastHex,i);lastHex=i;return}
 if(i!==lastHex){if(!moved&&isDel())erase(lastHex);dragTo(i)}});
function up(e,cancel){pts.delete(e.pointerId);if(pts.size)return;if(pinch?.tap&&!cancel)pickVehicle(wx(e.clientX),wy(e.clientY));if(!pinch&&stroke&&!cancel){if(isLong()){if(aim>=0)longLink(lastHex,aim)}else if(!moved&&isDel())erase(lastHex,true);else if(!moved&&!isTap())pickVehicle(wx(e.clientX),wy(e.clientY))}pinch=null;finish()}
cv.addEventListener('pointerup',e=>up(e));cv.addEventListener('pointercancel',e=>up(e,true));cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();const x=wx(e.clientX),y=wy(e.clientY);cam.auto=false;cam.z=zoom(cam.z*Math.exp(-e.deltaY*.0012));cam.x=x-(e.clientX-W/2)/cam.z;cam.y=y-(e.clientY-HH/2)/cam.z},{passive:false});
addEventListener('resize',size);
addEventListener('keydown',e=>{if(modal||e.target.tagName==='INPUT'||e.ctrlKey&&e.key!=='z'||e.metaKey&&e.key!=='z')return;const k=e.key.toLowerCase();if(/^[0-9]$/.test(k)&&Kit.building){const o=tools()[(+k+9)%10];if(o&&okTool(o.t))setTool(o.t,true)}else if(k===' '){e.preventDefault();$('pause').click()}else if(k==='z'){if(Kit.building)doUndo()}else if(k==='t')$('heat')?.click();else if(k==='v')$('speed').click();else if(k==='b'&&!TRAINS)setNet(net==='road'?'bus':'road');else if(k==='f')cam.auto=true});
$('pause').onclick=()=>{paused=!paused;ui()};$('speed').onclick=()=>{speed=speed%3+1;$('speed').textContent=speed+'×'};if($('heat'))$('heat').onclick=()=>{heat=!heat;$('heat').setAttribute('aria-pressed',heat)};$('undo').onclick=doUndo;$('menu').onclick=()=>start(true);
// ── Finestre e salvataggi
function show(html,wide){modal=true;sel=-1;panel();$('card').className='card'+(wide?' wide':'');$('card').innerHTML=html;$('modal').hidden=false;$('modal').scrollTop=0;$('card').querySelector('button')?.focus({preventScroll:true})}
function hide(){modal=false;$('modal').hidden=true}
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
const pack=()=>S&&!S.over?JSON.parse(JSON.stringify(S)):null,save=()=>{const p=pack();if(p&&p.t>0)store(SAVE,JSON.stringify(p))};
function load(p){if(p?.v!==1||!MAPS[p.map])return false;S=p;C=S.C;R=S.R;upgrade();terrain();cars=[];undo=[];nodeT={};vsel=0;Kit.panel('');applyMode();lanes=new Map;S.b.forEach(b=>{b.inc=0;b.idle=b.max});index();checkTrains();checkBus();cam.auto=true;fit(true);paused=true;ui();return true}
const best=(m,p=hard,l=Kit.level)=>+(store(Kit.key(m,p,l))||0);
function thumb(c){const f=terrainOf(c.dataset.p,7,48,34,1),x=c.getContext('2d');x.fillStyle='#97d0ec';x.fillRect(0,0,240,140);x.scale(.71,.71);for(let r=-1;r<35;r++)for(let q=-1;q<50;q++){const t=f(q,r);if(t===WATER)continue;x.fillStyle=['#e6ead6','#9fcb88','','#a59f92','#c6d398','#b9dccb'][t];x.beginPath();x.arc((q+(r&1)*.5+.3)*7,(r*H+.2)*7,4.3,0,TAU);x.fill()}}
const TIME=`La domanda segue l'orologio. Oltre ${CAP} persone (di più con traffico intenso o caos) in attesa la pazienza cala, e a zero hai perso l'incarico.`,FAME='Nelle città vere aprono via via i punti d\'interesse, affollati a metà mattina e nel pomeriggio.';
const HOWA=['Trascina da una casa a un luogo per collegarli. Ogni casa manda le sue auto dove serve.',TIME,'Ogni luogo ha 4 posti auto, che si liberano dopo una breve sosta. Se la P diventa rossa il parcheggio è pieno e la coda arriva in strada: raddoppialo.','Gli incroci rallentano tutti: usa rotatorie, semafori, autostrade e cavalcavia.','In acqua la strada diventa un ponte, sui monti una salita lenta a tornanti: le gallerie costano di più ma corrono.','Nella scheda Bus e tram posi fermate e mezzi: un autobus toglie dieci auto dalla strada, il tram ha la precedenza agli incroci.','Dal secondo giorno arrivano eventi: pioggia, scioperi, partite e cantieri. Il consiglio li annuncia la mattina.',FAME];
const DGRID=TRAINS?[34,34]:[26,26];   // griglia della sfida del giorno, uguale per tutti
const HOWR=['Premi Costruisci (o il tasto C) per aprire gli attrezzi e Fine per chiuderli: a tasto spento trascini la mappa e tocchi per vedere i dettagli.','Coste, fiumi, parchi, viali e quartieri sono quelli veri. Le linee tratteggiate sottili sono le ferrovie esistenti: puoi seguirle o ignorarle.','Posa i binari, metti una fermata vicino alle case e una vicino ai luoghi, poi tocca una fermata con lo strumento Treno.','Ogni fermata serve gli edifici nel cerchio blu. I passeggeri hanno una meta: il colore dei punti dice dove vanno, il numero quanti aspettano. Un luogo senza fermata vicina chiede la metà, ma non dimenticarlo.','Elettrifica fa correre i treni il 30% in più, Navetta allarga il cerchio di una fermata, Negozi porta 3 fondi in più a ogni arrivo.','La prima linea comprende tutte le fermate. Con lo strumento Linea ne crei altre: dove si incontrano nasce un interscambio, e la gente cambia treno da sola.','Se un interscambio è pieno chi deve cambiare resta a bordo. Tocca la fermata per aggiungere binari, banchine e sottopassi.',TIME,`Tocca un treno per comporlo: locomotiva e fino a ${MAXCAR} carrozze di quattro tipi. Più pesa, più accelera piano e fatica in salita. Sul binario semplice passa un treno alla volta, sul doppio uno per senso.`,'Dal secondo giorno arrivano eventi: pioggia, scioperi, partite e cantieri.',FAME];
function start(inGame){save();const has=inGame||!!store(SAVE),cards=()=>Kit.shown().map(([k,m])=>`<button data-m="${k}"><canvas data-p="${k}" width="240" height="140"></canvas><b>${m.n}</b><span class="stars" role="img" aria-label="${Kit.count(Kit.stars(k))} stelle su 3">${Kit.row(k)}</span><span>${m.d}</span>${best(k)?`<span>Record: ${best(k)} viaggi</span>`:''}</button>`).join('');
 show(`<h1>${Kit.logo}Svincolo</h1>${Kit.modes()}<p>${TRAINS?'Una città senza auto: tutti aspettano il treno. Posa i binari e portali dove vogliono andare.':'La città cresce senza chiedere permesso. Tu disegni le strade e fai scorrere il traffico.'}</p>${has?'<button class="go" id="resume">Riprendi la partita</button>':''}${MSN?pages():''}${MSN&&page==='car'?careerHtml():`${Kit.dailyCard()}
 <h3>Regole</h3><div class="row mode"><button id="classic" aria-pressed="${!hard}"><b>Classica</b> Puoi demolire e annullare</button><button id="hard" aria-pressed="${hard}"><b>Indelebile</b> Quello che costruisci resta per sempre. Parti con 80 fondi in più</button></div>${Kit.levels()}${Kit.tabs()}<div class="pick maps">${cards()}</div>`}
 <h3>Come si gioca</h3><ul>${(TRAINS?HOWR:HOWA).map(x=>`<li>${x}</li>`).join('')}</ul>${Kit.sound()}<p class="hint">Mappe delle città: dati © OpenStreetMap contributors (licenza ODbL), via Overture Maps. Altitudini: Terrain Tiles.</p>`,true);if(MSN)wirePages(()=>start(inGame));Kit.wire(()=>start(inGame),d=>{newGame(d.map,d.seed,DGRID,d);hide();say('Sfida del giorno: '+MAPS[d.map].n)});
 $('card').querySelectorAll('canvas').forEach(thumb);for(const[i,v]of[['classic',false],['hard',true]])if($(i))$(i).onclick=()=>{hard=v;store(MODEKEY,v?'1':null);Kit.keep(()=>start(inGame))};
 if(has)$('resume').onclick=()=>{if(!inGame){let p;try{p=JSON.parse(store(SAVE))}catch{}if(!load(p))return}hide();if(!inGame)say('Partita in pausa: premi Riprendi')};
 $('card').querySelectorAll('.maps [data-m]').forEach(b=>b.onclick=()=>{newGame(b.dataset.m);hide();say(TRAINS?'Premi Costruisci, posa i binari fra le case e l\'officina, poi due fermate e un treno':'Trascina dalle case all\'officina')})}
function council(){Kit.fx('day');const r=Kit.rng(S.seed+'c'+S.d),o=POL.map(p=>[r(),p]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);show(`<h2>Giorno ${S.d+1}</h2><p>${S.trips} viaggi finora. Il consiglio versa ${TRAINS?70:40} fondi e approva una delibera: quale?</p><div class="pick">${o.map((p,i)=>`<button data-i="${i}"><b>${p[0]}</b><span>${p[1]}</span></button>`).join('')}</div><h3>Oggi in città</h3><ul>${Kit.forecast()}</ul>`);
 $('card').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{o[b.dataset.i][2]();hide();ui();save()})}
function end(){Kit.fx('end');Kit.check();const b=best(S.map,S.perm,S.lv),rec=S.trips>b;if(rec&&!S.daily&&!S.ms)store(Kit.key(S.map,S.perm,S.lv),S.trips);store(SAVE,null);
 const w=S.b.filter(x=>x.k>=0).sort((a,b)=>b.wait-a.wait)[0];show(`<h2>La città ha perso la pazienza</h2><p>Hai completato <b>${S.trips} viaggi</b> in ${(S.d||0)+1} giorn${S.d?'i':'o'}${S.daily||S.ms?'':rec?'. È il tuo nuovo record su questa mappa':'. Il record è '+b}. Il punto più critico: ${w.name||KINDS[w.k].n.toLowerCase()}, con ${w.wait} persone in attesa.</p>${S.daily?'<h3>Sfida del giorno</h3><div id="board"></div>':''}<h3>Obiettivi</h3>${Kit.goalList()}<div class="row"><button class="go" id="again">Rigioca</button><button id="other">Cambia mappa</button></div>`);
 Kit.wire(()=>{},()=>{});const dy=S.daily&&Kit.daily();$('again').onclick=()=>{if(S.ms)return playMs(msIdx());dy?newGame(dy.map,dy.seed,DGRID,dy):newGame(S.map);hide()};$('other').onclick=()=>start()}
// ── Ciclo
let prev=0,uiT=0;
function frame(now){const dt=Math.min(.05,Math.max(0,(now-prev)/1000));prev=now;if(S){if(!paused&&!modal&&!S.over)for(let k=0;k<speed*2&&!modal;k++)step(dt/2);
 pops.forEach(p=>p.t-=dt);pops=pops.filter(p=>p.t>0);if(!stroke)fit(matchMedia('(prefers-reduced-motion:reduce)').matches);if((uiT-=dt)<0){uiT=.15;ui()}draw()}if(msgT>0&&(msgT-=dt)<=0)$('msg').hidden=true;requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(S&&!modal){paused=true;ui()}}});
function boot(d){Kit.init({id:TRAINS?'svintren':'svincolo',day:DAY,events:EVENTS,goals:(m,p)=>MSN&&/^m\d+$/.test(m)?MISS[+m.slice(1)].g:GOALS(m,p),maps:MAPS,unit:'viaggi',rec:TRAINS?'2':'',size:()=>fleetOf().length,fleet:p=>{fleetK='';fleetPanel(p)},live:fleetLive,onBuild(){if(S)setNet(net)}});hard=!!store(MODEKEY);setNet(TRAINS?'rail':'road');size();const p=Kit.saved(d);if(p&&load(p)){hide();say('Partita in pausa: premi Riprendi')}else{newGame('napoli',7);start()}requestAnimationFrame(frame)}
const hot=self.claude?.hot;hot?.snapshot(()=>({md:Kit.mode,game:pack()}));hot?.ready?hot.ready(boot):boot(hot?.data);
