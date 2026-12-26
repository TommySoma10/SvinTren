// Costruzione: prezzi, tratti, incroci, fermate, treni, annullamento.
let tool='road',net='road',undo=[],stroke=null,sel=-1;
const ground=(a,b)=>Math.max(TCOST[ter[a]],TCOST[ter[b]]);
const price=(a,b,T=ROAD[0],m=1)=>Math.round((T.per?T.fix+T.per*dist(a,b):ground(a,b)*m+(T.add||0))*S.disc);
const roadCost=e=>price(e.a,e.b,ROAD[e.t]),railCost=e=>price(e.a,e.b,RAIL[e.t],1.3);
const snap=()=>({e:JSON.stringify(S.e),n:JSON.stringify(S.n),r:JSON.stringify(S.r),st:JSON.stringify(S.st),bs:JSON.stringify(S.bs),m:0});
function pay(c){c=Math.round(c);if(S.money<c){say('Fondi insufficienti: servono '+c);Kit.fx('no');return false}Kit.fx('build');S.money-=c;stroke.m+=c;stroke.ch=true;return true}
function refund(c){c=Math.round(c);S.money+=c;stroke.m-=c;stroke.ch=true}
const TIER={road:0,viale:1,sup:2,auto:3,fly:4,tun:5},RTIER={bin:0,dop:1,av:2,rfly:3,rtun:4};
const isLong=()=>['fly','tun','rfly','rtun'].includes(tool),isTap=()=>['round','light','stop','train','bstop','bus','tram','linea','lot','nav','neg'].includes(tool),isDel=()=>tool.endsWith('del');
function link(a,b){const k=key(a,b);if(tool==='elet'){const r=S.r[k];if(!r)return say('I fili vanno sopra i binari: prima serve il binario');if(!r.el&&pay(ELET*Math.max(1,r.L)*S.disc))r.el=1;return changed()}if(tool in RTIER)return linkRail(a,b,k);let e=S.e[k];
 if(tool==='one'){if(!e)return;if(occ[a]||occ[b])return say('Davanti agli edifici serve il doppio senso');const w=e.a===a?1:-1;if(e.w!==w&&pay(COST.one*S.disc))e.w=w;return changed()}
 if(tool==='rails'){if(!e)return say('Il tram corre sulle strade: prima serve la strada');if(e.t===2||e.t===3)return say('Niente tram su superstrade e autostrade');if(!e.tram&&pay(TRAMCOST*Math.max(1,e.L)*S.disc))e.tram=1;return changed()}
 if(S.r[k])return say('Qui passa già la ferrovia');if(S.st[a]||S.st[b])return say('Qui c\'è una fermata');
 let t=TIER[tool];if(t>1){if(occ[a]||occ[b]){t=0;if(!e)say('Davanti agli edifici resta una strada normale')}else if(ter[a]===MOUNT||ter[b]===MOUNT){t=1;say('In montagna '+ROAD[TIER[tool]].n+' non passa: usa una galleria')}}
 if(!e){if(pay(price(a,b,ROAD[t])))S.e[k]={a:Math.min(a,b),b:Math.max(a,b),t,w:0,h:0,L:1},S.used|=1<<t}
 else if(t>e.t){if(pay((ROAD[t].add-ROAD[e.t].add)*S.disc)){e.t=t;S.used|=1<<t;if(t>1)delete e.tram}}
 else if(tool==='road'&&e.w){e.w=0;stroke.ch=true}
 changed()}
function linkRail(a,b,k){if(occ[a]||occ[b])return say('I binari non entrano negli edifici: metti una fermata vicino');if(S.e[k])return say('Qui c\'è già una strada: incrociala, non seguirla');
 const t=RTIER[tool],e=S.r[k];if(t===2&&(ter[a]===MOUNT||ter[b]===MOUNT))return say('L\'alta velocità non sale in montagna: usa una galleria');
 if(!e){if(pay(price(a,b,RAIL[t],1.3)))S.r[k]={a:Math.min(a,b),b:Math.max(a,b),t,L:1},S.used|=1<<t}else if(t>e.t){if(pay((RAIL[t].add-RAIL[e.t].add)*S.disc))e.t=t,S.used|=1<<t}
 changed()}
// Opere lunghe: cavalcavia, ponti, viadotti e gallerie vanno da un punto all'altro senza toccare ciò che c'è in mezzo
function longCheck(a,b){const L=dist(a,b),up=tool==='fly'||tool==='rfly';if(a<0||b<0||a===b)return'';if(L<1.9)return'Serve una distanza di almeno 2 caselle';if(L>8.1)return'Al massimo 8 caselle';
 for(const i of[a,b]){if(occ[i])return'Parti e arriva accanto agli edifici, non sopra';if(ter[i]===WATER||ter[i]===MOUNT)return'Gli estremi vanno sulla terraferma';if(tool[0]!=='r'&&S.st[i])return'Qui c\'è una fermata'}
 if(up)for(let q=.2;q<L;q+=.25){const i=hexAt(px(a)+(px(b)-px(a))*q/L,py(a)+(py(b)-py(a))*q/L);if(i>=0&&ter[i]===MOUNT)return'La montagna è troppo alta: usa una galleria'}
 return S.e[key(a,b)]||S.r[key(a,b)]?'Esiste già un collegamento':null}
function longLink(a,b){const no=longCheck(a,b);if(no!==null){if(no)say(no);return}const r=tool in RTIER,t=r?RTIER[tool]:TIER[tool],T=(r?RAIL:ROAD)[t];
 if(pay(price(a,b,T))){(r?S.r:S.e)[key(a,b)]={a:Math.min(a,b),b:Math.max(a,b),t,w:0,h:0,L:dist(a,b)};S.used|=1<<t;changed()}}
function erase(i,tap){if(S.perm)return;if(tool==='bdel'){if(tap&&S.bs[i]){delete S.bs[i];refund(BSTOP*.7*S.disc)}else for(const{e}of adj[i])if(e.tram){delete e.tram;refund(TRAMCOST*Math.max(1,e.L)*.7*S.disc)}return changed()}const old=stroke.m;if(tool==='rdel'){if(tap&&S.st[i]){delete S.st[i];refund(COST.stop*.7*S.disc);return changed()}for(const{e}of radj[i]){refund((railCost(e)+(e.el?ELET*e.L*S.disc:0))*.7);delete S.r[key(e.a,e.b)]}}
 else{if(tap&&S.n[i]){refund(COST[S.n[i].k]*.5*S.disc);delete S.n[i];return changed()}for(const{e}of adj[i]){refund(roadCost(e)*.7);delete S.e[key(e.a,e.b)]}}if(stroke.m!==old)S.used|=256;changed()}
function control(i,k){
 if(k==='linea'){if(!S.st[i])return say('Tocca una fermata per metterla sulla linea, o toglierla');let l=S.ln.find(l=>l.u===lsel);if(!l){l=newLine();lsel=l.u}toggleStop(l,i);say(lname(l)+': '+(l.s.map(s=>S.st[s].l).join(' ')||'nessuna fermata'));return}
 if(k==='lot'){const b=occ[i];if(!b||b.k<0)return say('Il parcheggio si amplia toccando un luogo: officina, mercato, scuola');if(b.lot===8)return say('Questo parcheggio è già al massimo');if(pay(COST.lot*S.disc)){b.lot=8;stroke.lot=i;say('Parcheggio raddoppiato: 8 posti');changed()}return}
 if(k==='bstop'){if(S.bs[i])return;if(!deg[i]||occ[i])return say('La fermata va su una strada, non davanti alla porta');if(adj[i].some(x=>x.e.t===2||x.e.t===3))return say('Niente fermate su superstrade e autostrade');if(pay(BSTOP*S.disc)){S.bs[i]={q:3,l:letter(S.bs)};changed()}return}
 if(k==='bus'||k==='tram'){if(!S.bs[i])return say('Tocca una fermata per metterci '+(k==='bus'?'un autobus':'un tram'));if(k==='tram'&&!adj[i].some(x=>x.e.tram))return say('Qui mancano i binari del tram');if(pay(BUS[k].c*S.disc)){S.uid=(S.uid||0)+1;stroke.train=S.uid;S.bus.push({u:S.uid,k,at:i,w:.5,cargo:0,seen:{}});say(BUS[k].n+' in servizio');Kit.fx('train');ui()}return}
 if(k==='stop'){if(S.st[i])return;if(!rdeg[i])return say('La fermata va su un binario');if(deg[i])return say('Non sopra un passaggio a livello');if(ter[i]===WATER||ter[i]===MOUNT)return say('Serve terreno solido');if(pay(COST.stop*S.disc)){S.st[i]=newStop();changed()}return}
 if(k==='nav'||k==='neg'){const s=S.st[i],nv=k==='nav';if(!s)return say('Tocca una fermata');if(s[k])return say(nv?'Qui la navetta passa già':'Qui i negozi ci sono già');if(pay(EXTRA[k]*S.disc)){s[k]=1;say(`Fermata ${s.l}: ${nv?'la navetta raccoglie gente più lontano':'aprono i negozi, 3 fondi in più per ogni arrivo'}`);changed()}return}
 if(k==='train'){if(!S.st[i])return say('Tocca una fermata per metterci un treno');if(pay(COST.train*S.disc)){buyTrain(i);stroke.train=S.uid;Kit.fx('train');say('Treno in servizio');ui()}return}
 if(occ[i]||deg[i]<3)return say('Serve un incrocio con almeno tre strade');if(S.n[i]?.k===k){if(k==='light'){sel=i;panel()}return}
 if(pay(COST[k]*S.disc)){S.used|=k==='light'?64:128;S.n[i]=k==='light'?{k,len:4,auto:true}:{k};delete nodeT[i];sel=k==='light'?i:-1;panel();changed()}}
function changed(){index();reroute();checkTrains();checkBus();ui()}
function doUndo(){if(S.perm)return say('Modalità indelebile: non si torna indietro');const u=undo.pop();if(!u)return say('Niente da annullare');for(const k of['e','n','r','st','bs']){const old=S[k];S[k]=JSON.parse(u[k]);if(k==='st')for(const i in S.st)S.st[i].p=old[i]?.p||[]}const bs=new Set(S.b.filter(b=>b.at>u.t).map(b=>b.i));
 for(const o of[S.e,S.r])for(const k in o)if(bs.has(o[k].a)||bs.has(o[k].b))delete o[k];if(u.lot!=null){const b=S.b.find(b=>b.i===u.lot);if(b)delete b.lot}if(u.train){S.tr=S.tr.filter(t=>t.u!==u.train);S.bus=S.bus.filter(t=>t.u!==u.train);cars=cars.filter(c=>c.bus!==u.train)}S.money=Math.max(0,S.money+u.m);sel=-1;panel();changed()}
function finish(){if(stroke?.ch){stroke.t=S.t;undo.push(stroke);if(undo.length>40)undo.shift()}stroke=null;lastHex=-1;aim=-1}
