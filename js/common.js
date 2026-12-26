// Parti in comune ai tre giochi: caso ripetibile, traffico, eventi, obiettivi, sfida del giorno, classifica, suoni.
// Oltre 2 punti per pixel l'occhio non vede differenza, il telefono sì: scalda e scatta
const DPR=()=>Math.min(2,devicePixelRatio||1);
const Kit=(()=>{
const el=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return(h^h>>>13)>>>0};
const mix=a=>{let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Caso ripetibile: lo stato vive nella partita, così chi parte uguale trova la stessa città
const rnd=()=>{S.rs=(S.rs+0x6D2B79F5)|0;return mix(S.rs)},rng=seed=>{let a=hash(seed);return()=>{a=(a+0x6D2B79F5)|0;return mix(a)}};
let G={};                                     // descrizione del gioco: {id, name, day, events, goals, maps, unit}

// ── Livelli di traffico. m = domanda, cars = auto in più per casa, cap = tolleranza in più, ev = eventi al giorno
const LV=[{n:'Scorrevole',d:'Domanda ridotta del 40%',m:.6,cars:0,cap:0,money:0,ev:1},{n:'Normale',d:'La città di sempre',m:1,cars:0,cap:0,money:0,ev:1},{n:'Intenso',d:'Il 50% di gente in più, 80 fondi in più',m:1.5,cars:1,cap:3,money:80,ev:1},{n:'Caos',d:'Più del doppio della gente, due eventi al giorno, 180 fondi in più',m:2.1,cars:2,cap:7,money:180,ev:2}];
let level=1;const lv=()=>LV[S?.lv??1],key=(map,perm,l)=>`${G.id}-best${G.rec||''}-${perm?'hard-':''}${l!==1?'lv'+l+'-':''}${map}`;
const fill=s=>{s.lv??=1;s.rs??=hash(s.seed);s.used??=0;s.ev??=null;s.plan??=[];s.cap??=8;return s};
const begin=(s,daily)=>{s.lv=daily?daily.lv:level;s.rs=hash(s.seed+'|'+(s.map||s.city));s.used=0;s.ev=null;s.plan=[];s.cap=8+LV[s.lv].cap;s.money+=LV[s.lv].money;if(daily){s.daily=daily.date;s.perm=false}return s};

// ── Eventi: uno al giorno dal secondo giorno, annunciati la mattina
const on=k=>S.ev?.k===k;
function dawn(){const r=rng(S.seed+':'+S.d+':'+G.id),ks=Object.keys(G.events),n=lv().ev;S.plan=[];for(let i=0;i<n;i++){const k=ks[r()*ks.length|0];S.plan.push({k,at:S.t+G.day*((n>1?.27+i*.36:.3)+r()*(n>1?.08:.32)),len:G.day*(.17+r()*.08)})}}
const clock=t=>String(Math.floor((6+t/G.day*24)%24)).padStart(2,'0')+':00';
const forecast=()=>S.plan.map(p=>`<li><b>${G.events[p.k].n}</b>, verso le ${clock(p.at)}. ${G.events[p.k].d}</li>`).join('');
function tick(){if(S.ev&&S.t>=S.ev.end){const e=S.ev;S.ev=null;G.events[e.k].stop?.(e);badge()}
 if(!S.ev&&S.plan[0]&&S.t>=S.plan[0].at){const p=S.plan.shift();S.ev={k:p.k,from:S.t,end:S.t+p.len};if(G.events[p.k].start?.(S.ev)===false){S.ev=null;return}badge();say(G.events[S.ev.k].n+'. '+G.events[S.ev.k].d);fx('event')}}
function badge(){const b=el('event');b.hidden=!S?.ev;if(S?.ev)b.querySelector('b').textContent=G.events[S.ev.k].n}

// ── Obiettivi: tre stelle per città
const starKey=m=>G.id+'-stars'+(G.rec||'')+'-'+m,stars=m=>+(mem(starKey(m))||0),count=n=>(n&1)+(n>>1&1)+(n>>2&1);
const STAR='M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.200l1.5-7L2 9.400l7-.8z',star=(on,s=20)=>`<svg class="star" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="${STAR}" fill="${on?'#ffc21a':'#e6ebe9'}" stroke="${on?'#c98a00':'#a5b1af'}" stroke-width="1.5"/></svg>`,row=m=>[1,2,4].map(b=>star(stars(m)&b)).join('');
const place=()=>S.ms||S.map||S.city;               // S.ms = missione in corso, con stelle sue
let goalMap='',goals=[];const goalsFor=m=>{const r=rng(m+G.id);return G.goals(m,l=>l[r()*l.length|0])},current=()=>{const m=place();if(m!==goalMap){goalMap=m;goals=goalsFor(m)}return goals};
function check(){const m=place();current().forEach((q,i)=>{const[a,b]=q.v();if(a<b||q.bad?.())return;const old=stars(m);if(old&1<<i)return;mem(starKey(m),old|1<<i);say('Stella conquistata: '+q.n);fx('star');side()});
 if(S.daily&&S.trips>+(mem(G.id+'-daily-'+S.daily)||0))mem(G.id+'-daily-'+S.daily,S.trips)}
const goalList=()=>`<ul class="goals">${current().map((q,i)=>{const m=place(),got=stars(m)&1<<i,[a,b]=q.v(),bad=q.bad?.();return`<li>${star(got,26)}<span>${q.n}<small>${got?'Conquistata':bad?'Non più possibile in questa partita':Math.min(a|0,b)+' su '+b}</small></span></li>`}).join('')}</ul>`;

// ── Sfida del giorno: data italiana, stessa città, stesso seme e stessa griglia per tutti
const date=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'});
function daily(){const d=date(),r=rng(d+G.id),ks=Object.keys(G.maps);return{date:d,map:ks[r()*ks.length|0],seed:r()*999|0,lv:1+(r()*2|0)}}
const scoresIn=()=>({svintren:'scores-treni',talpa:'scores-metro'}[G.id]||'scores');
let db=null,me='',user=null,rows=null,note='',subbed='';
async function connect(){try{const c=self.claude;if(!c?.use)return;[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;me=await user.id()||'';subscribe();board()}catch{db=null}}
function subscribe(){const d=date();if(!db||subbed===d)return;subbed=d;rows=null;const late=setTimeout(()=>{if(!rows){note='La classifica non risponde.';board()}},10000);
 try{db.collection(scoresIn()).where('d','==',d).orderBy('s','desc').limit(20).onSnapshot(async q=>{clearTimeout(late);note='';const l=q.docs.map(x=>({id:x.id,s:Math.floor(Number(x.data().s))||0}));let ps={};try{ps=await user.profiles(l.map(x=>x.id))||{}}catch{}rows=l.map(x=>({...x,n:ps[x.id]?.name||'Qualcuno'}));board()},()=>{clearTimeout(late);note='La classifica non è disponibile.';board()})}catch{clearTimeout(late);note='La classifica non è disponibile.'}}
const mine=()=>+(mem(G.id+'-daily-'+date())||0);
async function send(){const s=mine(),d=date();if(!s||!db||!me)return;note='Invio in corso…';board();try{await db.doc(scoresIn()+'/'+me).set({d,s});note='Punteggio inviato.'}catch{note='Invio non riuscito: serve il permesso di partecipare a questa pagina.'}board()}
function board(){const b=el('board');if(!b)return;b.textContent='';const add=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;b.append(e);return e},s=mine();add('p',s?`Il tuo record di oggi: ${s} ${G.unit}.`:'Oggi non hai ancora giocato la sfida.');
 if(db&&me){if(rows?.length){const o=document.createElement('ol');rows.forEach(r=>{const li=document.createElement('li'),n=document.createElement('span'),v=document.createElement('b');n.textContent=r.n+(r.id===me?' (tu)':'');v.textContent=r.s;li.append(n,v);o.append(li)});b.append(o)}else if(!note)add('p',rows?'Nessun punteggio in classifica: apri tu la giornata.':'Carico la classifica…');
  const got=rows?.find(r=>r.id===me)?.s||0;if(s>got){const x=add('button','Invia in classifica');x.onclick=send;add('small','Il tuo nome e il punteggio saranno visibili a chi può aprire questa pagina.')}}
 else add('small','La classifica condivisa funziona nella pagina su claude.ai, dopo l\'accesso.');if(note)add('small',note)}
const dailyCard=()=>{const d=daily();subscribe();return`<div class="daily"><div><h3>Sfida del giorno</h3><p><b>${G.maps[d.map].n}</b>, traffico ${LV[d.lv].n.toLowerCase()}. Stessa città e stessa partenza per tutti, cambia ogni giorno.</p><button class="go" id="daily">Gioca la sfida</button></div><div id="board"></div></div>`};

// ── Modalità del gioco unico (js/modes.js). Fuori da lì, come in classico.html, non c'è nulla da scegliere
const mode=typeof GIOCO==='undefined'?'':GIOCO;
const MODE=[['strade','Strade','Una città in 3D da amministrare','svincolo-stars3-','svincolo-3d','M7 21L10 3M17 21L14 3M12 5v3M12 11v3M12 17v3'],['treni','Treni','Binari, linee e interscambi','svintren-stars2-','svintren-save','M7 3h10v13H7zM7 10h10M9 21l2-5M15 21l-2-5'],['metro','Metro','Si scava sotto la città','talpa-stars-','talpa-save','M4 20V6l8 9 8-9v14']];
const starsOf=(pre,ms)=>{let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(pre)&&(!ms||/^m\d+$/.test(k.slice(pre.length))))n+=count(+localStorage.getItem(k)||0)}}catch{}return n};
// Grado unico: somma le stelle delle missioni nelle tre modalità
const RANK=[[0,'Stradino'],[7,'Geometra'],[14,'Capo cantiere'],[21,'Ingegnere'],[28,'Assessore'],[35,'Capo della viabilità'],[50,'Direttore dei trasporti'],[70,'Ministro dei trasporti']];
const rank=()=>{const s=MODE.reduce((q,m)=>q+starsOf(m[3],1),0),i=RANK.filter(r=>r[0]<=s).length-1;return{s,n:RANK[i][1],next:RANK[i+1]}},rankHtml=()=>{const r=rank();return`<p class="rank"><b>${r.n}</b> ${r.s===1?'1 stella':r.s+' stelle'} su 84 nelle missioni di Strade, Treni e Metro.${r.next?` A ${r.next[0]} diventi ${r.next[1]}.`:''}</p>`};
const modes=()=>mode?`<div class="modi" role="group" aria-label="Modalità">${MODE.map(([k,n,d,s,v,i])=>{const q=starsOf(s);return`<button data-mode="${k}" aria-pressed="${k===mode}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg><b>${n}</b><span>${d}</span><small>${q===1?'1 stella':q+' stelle'}${mem(v)?', partita salvata':''}</small></button>`}).join('')}</div>`:'';
const wireModes=()=>{const l=[...document.querySelectorAll('.modi button')];for(const b of l)b.onclick=()=>vaiA(b.dataset.mode);if(l.includes(document.activeElement))l.find(b=>b.dataset.mode===mode).focus({preventScroll:true})};
// Lo stato passato da una versione all'altra della pagina vale solo per la modalità che l'ha lasciato
const saved=d=>(d?.md??mode)===mode?d?.game:null;
// ── Tasto Costruisci: finché è spento si guarda e ci si sposta, senza toccare nulla. In classico.html non c'è
let building=!mode;
function build(v,edit){if(!mode)return;const was=building;building=!!v;document.body.classList.toggle('guarda',!building);const b=el('bBuild');if(b){b.setAttribute('aria-pressed',building);b.innerHTML=building?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l6 6L20 6"/></svg>Fine':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l4 4M4 20l1-5L16 4l4 4L9 19z"/></svg>Costruisci';b.title=building?'Smetti di costruire (C)':'Costruisci e modifica (C)'}if(was!==building||v==null)G.onBuild?.(building,edit)}
const HINT='<span><b>Stai guardando</b> Trascina e tocca liberamente. Per costruire o modificare premi Costruisci</span>';
// Nei riquadri, a tasto spento, i comandi che cambiano la rete lasciano il posto a Modifica
function gate(p,sel,again){if(building)return;const l=[...p.querySelectorAll(sel)];if(!l.length)return;l.forEach(e=>e.remove());p.insertAdjacentHTML('beforeend','<div class="row"><button id="goBuild">Modifica</button></div>');el('goBuild').onclick=()=>{build(true,true);again()}}
// ── Menu
// Marchio: tre linee, una per modalità, unite da un nodo di scambio (img/logo.svg)
const logo=mode?'<svg class="logo" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="116" fill="#17222c"/><g fill="none" stroke-linecap="butt"><path d="M299.3 153.0A49 49 0 1 0 256 225A111 111 0 1 1 158.0 388.1" stroke="#ffc21a" stroke-width="24"/><path d="M326.6 138.4A80 80 0 1 0 256 256A80 80 0 1 1 185.4 373.6" stroke="#ff5a45" stroke-width="24"/><path d="M354.0 123.9A111 111 0 1 0 256 287A49 49 0 1 1 212.7 359.0" stroke="#3aa0f0" stroke-width="24"/></g><g transform="translate(326.6 138.4) rotate(-28)"><rect x="-58.0" y="-19.0" width="116" height="38" rx="19.0" fill="#fff" stroke="#17222c" stroke-width="12"/></g><g transform="translate(185.4 373.6) rotate(-28)"><rect x="-58.0" y="-19.0" width="116" height="38" rx="19.0" fill="#fff" stroke="#17222c" stroke-width="12"/></g></svg>':'';
let group='';const keep=f=>{const y=el('modal').scrollTop,id=document.activeElement?.id;f();el('modal').scrollTop=y;if(id)el(id)?.focus({preventScroll:true})};
const levels=()=>`<h3>Traffico</h3><div class="row lv">${LV.map((l,i)=>`<button id="lv${i}" data-lv="${i}" aria-pressed="${i===level}">${l.n}</button>`).join('')}</div><p class="hint">${LV[level].d}. Ogni livello ha i suoi record.</p>`;
const NAMES=()=>({...GROUPS,it:'Italia'}),grpOf=(m,k)=>m.grp||'it';
const tabs=()=>{const l=Object.entries(G.maps),gs=Object.keys(NAMES()).filter(q=>l.some(([k,m])=>grpOf(m)===q));group||=mem(G.id+'-group')||'it';if(!gs.includes(group))group=gs[0];const tot=l.reduce((q,[k])=>q+count(stars(k)),0);return`<h3>Città <small>${l.length} mappe, ${tot} stelle su ${l.length*3}</small></h3><div class="row grp">${gs.map(q=>`<button id="g-${q}" data-g="${q}" aria-pressed="${q===group}">${NAMES()[q]} ${l.filter(([k,m])=>grpOf(m)===q).length}</button>`).join('')}</div>`};
const shown=()=>Object.entries(G.maps).filter(([k,m])=>grpOf(m)===group);
const sound=()=>`<h3>Suono</h3><div class="row"><button id="mus" aria-pressed="${A.music}">Musica</button><button id="sfx" aria-pressed="${A.fx}">Effetti</button></div>${mode?'<h3>Salvataggio</h3><div class="row"><button id="bk">Sposta stelle e partite su un altro dispositivo</button></div>':''}`;
function wire(again,play){const q=s=>el('card').querySelectorAll(s);board();wireModes();q('[data-lv]').forEach(b=>b.onclick=()=>{level=+b.dataset.lv;mem(G.id+'-lv',level);keep(again)});q('[data-g]').forEach(b=>b.onclick=()=>{group=b.dataset.g;mem(G.id+'-group',group);keep(again)});
 for(const[i,k]of[['mus','music'],['sfx','fx']])if(el(i))el(i).onclick=()=>{setAudio(k,!A[k]);el(i).setAttribute('aria-pressed',A[k])};if(el('bk'))el('bk').onclick=()=>Codice.panel(again);if(el('daily'))el('daily').onclick=()=>play(daily())}

// ── Suoni e musica: tutto sintetizzato qui, nessun file
const A={music:mem('kit-music')!=='0',fx:mem('kit-fx')!=='0',c:null};
function setAudio(k,v){A[k]=v;mem('kit-'+k,v?'1':'0');if(v)wake();if(A.c)A.m.gain.setTargetAtTime(A.music?.5:0,A.c.currentTime,.2);side()}
function wake(){if(!A.music&&!A.fx)return;try{if(!A.c){const c=A.c=new(self.AudioContext||self.webkitAudioContext)(),comp=c.createDynamicsCompressor();comp.connect(c.destination);A.f=c.createGain();A.f.gain.value=.55;A.f.connect(comp);A.m=c.createGain();A.m.gain.value=A.music?.5:0;A.m.connect(comp);
  A.e=c.createDelay(1);A.e.delayTime.value=.36;const fb=c.createGain(),wet=c.createGain();fb.gain.value=.35;wet.gain.value=.3;A.e.connect(fb);fb.connect(A.e);A.e.connect(wet);wet.connect(A.m);
  const n=c.createBuffer(1,c.sampleRate,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.n=n;A.t=c.currentTime+.15;A.i=0;setInterval(sched,90)}
  A.c.resume()?.catch?.(()=>{})}catch{A.c=null}}
function tone(f,t,len,type,vol,out,slide){const c=A.c,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.02,len/4));g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);for(const x of[].concat(out))g.connect(x);o.start(t);o.stop(t+len+.05)}
function hiss(t,len,freq,vol,out){const c=A.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=A.n;s.loop=true;f.type='bandpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+len+.05)}
// Un brano per gioco: accordi, passo e timbro diversi. Un motivo di 8 note torna, si varia e poi cambia
const SONG={svincolo:{bpm:104,root:50,ch:[[0,4,7,11],[9,12,16,19],[5,9,12,16],[7,11,14,17]],lead:'triangle',bass:[1,0,0,1,0,0,1,0],hat:[0,0,1,0,0,0,1,1]},svintren:{bpm:118,root:45,ch:[[0,3,7,10],[8,12,15,19],[3,7,10,14],[10,14,17,20]],lead:'sine',bass:[1,0,1,0,1,0,1,0],hat:[1,1,0,1,1,1,0,1]},talpa:{bpm:84,root:43,ch:[[0,3,7,14],[5,8,12,15],[8,12,15,17],[3,7,10,17]],lead:'sine',bass:[1,0,0,0,0,1,0,0],hat:[0,0,0,1,0,0,0,0]}};
let motif=[];function sched(){const c=A.c;if(!c||c.state!=='running'||document.hidden){if(c)A.t=Math.max(A.t,c.currentTime+.1);return}const s=SONG[G.id],beat=30/s.bpm;A.t=Math.max(A.t,c.currentTime);
 while(A.t<c.currentTime+.25){const i=A.i++,b=i%8,bar=i>>3,ch=s.ch[(bar>>1)%4],hz=n=>440*2**((s.root+n-69)/12),night=S&&(h=>h<6||h>20)(hour()),out=A.m;if(bar%8===0&&!b)motif=Array.from({length:8},()=>Math.random()<.55?Math.random()*6|0:-1);
  if(A.music){if(!b&&!(bar&1))ch.forEach((n,k)=>tone(hz(n+12),A.t+k*.03,beat*15,'sine',.05,out));if(s.bass[b])tone(hz(ch[0]-(ch[0]>7?12:0)),A.t,beat*1.7,'triangle',.17,out);
   let m=motif[b];if(bar%4===3&&b>4)m=Math.random()<.5?-1:Math.random()*6|0;if(m>=0&&(!night||b%2===0))tone(hz(ch[m%4]+(m>3?36:24)),A.t,beat*2.4,s.lead,night?.05:.075,[out,A.e]);if(s.hat[b]&&!night)hiss(A.t,.05,7000,.05,out)}
  if(A.fx&&S?.ev?.k==='rain'&&!modal)hiss(A.t,beat*1.8,1400,.05,A.f);A.t+=beat}}
let last={};function fx(k){if(!A.fx||!A.c||A.c.state!=='running')return;const t=A.c.currentTime,o=A.f;if(t-(last[k]||-9)<({trip:.12,build:.05,warn:2.5}[k]||.08))return;last[k]=t;const seq=(l,ty,d,v)=>l.forEach((f,i)=>tone(f,t+i*d,d*2.2,ty,v,o));
 if(k==='trip')seq([[880,988,1175,1319][Math.random()*4|0]],'sine',.09,.1);else if(k==='build'){tone(210,t,.07,'square',.06,o,90);hiss(t,.05,900,.25,o)}else if(k==='no')seq([196,165],'square',.09,.07);else if(k==='star')seq([659,784,988,1319],'triangle',.1,.22);else if(k==='event')seq([523,440],'triangle',.17,.2);else if(k==='day')seq([392,523,659],'triangle',.13,.18);else if(k==='end')seq([440,349,294,220],'triangle',.24,.22);else if(k==='warn')seq([740,740],'square',.13,.05);else if(k==='train')seq([587,440],'sine',.16,.16)}
addEventListener('pointerup',wake,true);addEventListener('keydown',wake,true);document.addEventListener('visibilitychange',()=>{if(A.c)document.hidden?A.c.suspend():A.c.resume()?.catch?.(()=>{})});

// ── Colonna di pulsanti a lato e riquadro della flotta
let open='';
function init(cfg){G=cfg;level=+(mem(G.id+'-lv')??1);if(!LV[level])level=1;const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
 document.body.insertAdjacentHTML('beforeend',`<div id="event" class="box" hidden><b></b><div class="bar"><i></i></div></div><div id="side"><button id="bGoal" aria-expanded="false" aria-label="Obiettivi">${ic(STAR)}<span></span></button><button id="bFleet" aria-expanded="false" aria-label="Mezzi">${ic('M6 3h12v14H6zM6 11h12M9 21l2-4M15 21l-2-4')}<span></span></button><button id="bSnd" aria-label="Suono"></button></div><div id="fleet" class="box" hidden></div>`);
 const m=el('modal');document.body.append(m);if(mode){el('bFleet').insertAdjacentHTML('afterend','<button id="bBuild"></button>');el('bBuild').onclick=()=>build(!building);build(null)}el('bGoal').onclick=()=>panel(open==='goal'?'':'goal');el('bFleet').onclick=()=>panel(open==='fleet'?'':'fleet');el('bSnd').onclick=()=>{const v=!(A.music||A.fx);setAudio('music',v);setAudio('fx',v)};
 addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.ctrlKey&&!e.metaKey&&e.target.tagName!=='INPUT')el('bSnd').click();if(e.key.toLowerCase()==='c'&&!e.ctrlKey&&!e.metaKey&&e.target.tagName!=='INPUT'&&el('modal').hidden)build(!building);if(e.key==='Escape'&&open)panel('')});side();connect()}
function side(){const a=A.music||A.fx,b=el('bSnd');if(!b)return;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9zM${a?'16 9q2 3 0 6M19 6q4 6 0 12':'16 9l5 6M21 9l-5 6'}"/></svg>`;b.setAttribute('aria-pressed',a);b.title=a?'Suono acceso (M)':'Suono spento (M)';if(S)el('bGoal').lastChild.textContent=count(stars(place()))+'/3'}
function panel(k){open=k;const p=el('fleet');p.hidden=!k;el('bGoal').setAttribute('aria-expanded',k==='goal');el('bFleet').setAttribute('aria-expanded',k==='fleet');if(k==='goal'){p.innerHTML=`<header><b>Obiettivi</b><button id="shut">Chiudi</button></header>${goalList()}`;el('shut').onclick=()=>panel('')}else if(k)G.fleet(p)}
let warnT=0;function refresh(top){const e=el('event');e.style.top=top+'px';el('side').style.top=top+'px';el('fleet').style.top=top+'px';if(!S)return;if(S.ev)e.querySelector('i').style.width=Math.max(0,(S.ev.end-S.t)/(S.ev.end-S.ev.from)*100)+'%';badge();el('bFleet').lastChild.textContent=G.size();
 if(!modal&&!S.over)check();if(open==='goal'){const l=goalList(),p=el('fleet').querySelector('.goals');if(p&&p.outerHTML!==l)p.outerHTML=l}else if(open==='fleet')G.live?.();el('bGoal').lastChild.textContent=count(stars(place()))+'/3';if((S.pat??S.air)<30&&!paused&&!modal)fx('warn')}
// Pioggia a schermo, in pixel CSS
function rain(g,W,H){if(!S?.ev||S.ev.k!=='rain')return;const r=DPR(),t=matchMedia('(prefers-reduced-motion:reduce)').matches?0:S.t;g.setTransform(r,0,0,r,0,0);g.fillStyle='#1c3f6633';g.fillRect(0,0,W,H);g.strokeStyle='#d9f0ff77';g.lineWidth=1.4;g.lineCap='round';g.beginPath();for(let i=0;i<150;i++){const x=mix(i*7919)*(W+80),y=(mix(i*104729)*H+t*620*(.8+mix(i)*.5))%(H+30)-15;g.moveTo(x-(y*.12)%40,y);g.lineTo(x-(y*.12)%40-3,y+15)}g.stroke()}
return{HINT,logo,rank,rankHtml,build,gate,get building(){return building},mode,modes,wireModes,saved,rnd,rng,hash,esc,LV,lv,key,fill,begin,on,dawn,forecast,tick,badge,stars,row,count,check,goalList,daily,dailyCard,levels,tabs,shown,sound,wire,keep,fx,init,side,panel,refresh,rain,get level(){return level},get open(){return open}}})();
