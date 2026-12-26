// Dati del gioco: terreni, strade, ferrovie, edifici, mappe.
const TAU=Math.PI*2,H=Math.sqrt(3)/2;
// Due giochi con la stessa mappa: 'auto' = solo strade, 'treni' = solo ferrovie
const MODE=document.documentElement.dataset.mode||'auto',TRAINS=MODE==='treni';
const DAY=75,CAP=8,GAP=.32,INCOME=2;          // secondi per giorno, soglia d'attesa, distanza fra auto, fondi a viaggio
const SEATS=12,WAGON=.42,REACH=2.1;           // posti per treno, passo dei vagoni, raggio di una fermata

// Terreni: costo di un tratto e rallentamento per chi ci passa in superficie
const LAND=0,WOOD=1,WATER=2,MOUNT=3,HILL=4,MARSH=5;
const TCOST=[6,14,32,20,11,18],TSLOW=[1,1,1,.5,.8,.85];
const TNAME=['','bosco','ponte','strada di montagna','collina','palude'];

// Strade: add = sovrapprezzo, v = velocità, l = corsie per senso, hold = secondi per passare un incrocio libero
const ROAD=[{n:'Strada',add:0,v:1.15,l:1,hold:.8},{n:'Viale',add:12,v:2,l:1,hold:.7},{n:'Superstrada',add:24,v:2.5,l:2,hold:.5},{n:'Autostrada',add:42,v:3.4,l:2,hold:.32},{n:'Cavalcavia',v:2.4,l:1,hold:.6,fix:20,per:16},{n:'Galleria',v:2.2,l:1,hold:.6,fix:26,per:20}];
// Ferrovie: two = un treno per senso, altrimenti il binario è di un treno alla volta
const RAIL=[{n:'Binario',add:3,v:1.7},{n:'Doppio binario',add:12,v:2,two:1},{n:'Alta velocità',add:32,v:4.2,two:1},{n:'Viadotto',v:2.6,two:1,fix:24,per:19},{n:'Galleria',v:2.6,two:1,fix:30,per:23}];
const PARK=2.2,HALT=.57;                         // secondi di sosta in un posto auto, distanza dall'incrocio a cui ci si ferma
const ELET=9,EXTRA={nav:65,neg:60},NAVR=3.2;                 // fili a tratto, navetta e negozi in fermata, raggio con la navetta
const COST={lot:45,one:4,round:70,light:50,stop:55,train:90};

const HOMES=[{n:'Casa',max:2},{n:'Schiera',max:3},{n:'Palazzo',max:5},{n:'Torre',max:8}];
// Luoghi: p = picchi [ora, ampiezza in ore, intensità], day = giorno di sblocco
const KINDS=[
 {n:'Officina',c:'#ff6b4a',d:'#b83c25',p:[[8.5,2.6,1]],day:0},{n:'Mercato',c:'#ffc21a',d:'#c78a12',p:[[13.5,3,1]],day:0},{n:'Teatro',c:'#b388f5',d:'#6d3fae',p:[[20.5,2.4,1]],day:0},
 {n:'Scuola',c:'#4fb0ff',d:'#1f6fb5',p:[[8,1.1,1.2],[13.5,1.1,1]],day:1},{n:'Ospedale',c:'#ff7d9c',d:'#c03a5e',p:[[12,99,.42]],day:2},{n:'Uffici',c:'#45d3c0',d:'#178072',p:[[9,1.6,1.1],[15,1.6,.7]],day:2},
 {n:'Porto',c:'#8fa2ff',d:'#4152b8',p:[[4.5,3,1],[17,2,.6]],day:3,coast:1},{n:'Stadio',c:'#8bdc6a',d:'#3f8f35',p:[[20.5,1.1,1.8]],day:4},
 {n:'Monumento',c:'#ffb27a',d:'#a85a2c',p:[[11,2.2,.9],[16.5,2.6,1]],day:99}];
const peak=(k,h)=>Math.max(...KINDS[k].p.map(([m,w,a])=>{let d=Math.abs(h-m);d=Math.min(d,24-d);return a*Math.exp(-(d*d)/(2*w*w))}));

// ── Geografia. Unità: 1 = metà del lato corto della mappa, x verso est, y verso sud.
const segD=(x,y,p)=>{let m=9;for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-u*t,y-b-v*t))}return m};
const inside=(x,y,p)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r};
const near=(x,y,a,b,r)=>Math.hypot(x-a,y-b)<r;
const coast=(x,p)=>{for(let i=0;i<p.length-1;i++)if(x<=p[i+1][0])return p[i][1]+(p[i+1][1]-p[i][1])*Math.max(0,(x-p[i][0])/(p[i+1][0]-p[i][0]));return p[p.length-1][1]};
let RIVER=.08;   // mezza larghezza dei fiumi, più sottile sulla griglia fitta
const TEVERE=[[.25,-1.8],[.2,-1],[.08,-.8],[-.25,-.72],[-.4,-.55],[-.2,-.38],[-.28,-.2],[-.5,-.08],[-.35,.1],[-.22,.25],[-.3,.5],[-.15,.7],[-.4,.95],[-.7,1.1],[-.9,1.8]],ANIENE=[[.2,-1],[.6,-.8],[1,-.72],[1.9,-.5]];
const VENEZIA=[[-1.05,-.35],[-.5,-.6],[.1,-.55],[.55,-.4],[1,-.1],[1.12,.15],[.8,.28],[.45,.16],[.2,.27],[-.2,.36],[-.7,.3],[-1.05,.08]],MESTRE=[[-2,-2],[0,-2],[-.3,-1.15],[-1.1,-.85],[-1.35,-.4],[-1.5,.5],[-2,1]],CANALE=[[-1.05,-.2],[-.55,-.3],[-.1,-.28],[-.05,-.1],[-.45,0],[-.35,.17],[.1,.2],[.3,.3]];
const NAPOLI=[[-1.9,.3],[-1.3,.2],[-1.05,.35],[-.85,.72],[-.65,.35],[-.35,.3],[-.1,.42],[.1,.2],[.45,.3],[.8,.6],[1.05,.95],[1.2,1.8]],GENOVA=[[-1.9,.6],[-.9,.48],[-.35,.33],[-.1,.2],[.1,.42],[.5,.52],[1,.62],[1.9,.8]];
const SICILIA=[[-2,-.95],[-.6,-.85],[.35,-.72],[.1,-.35],[-.15,.1],[-.35,.6],[-.7,1.8],[-2,1.8]],CALABRIA=[[2.2,-1.1],[1.1,-.95],[.75,-.72],[.55,-.5],[.45,.05],[.35,.5],[.5,1],[.55,1.8],[2.2,1.8]];
const PO=[[-.1,1.8],[.1,.8],[.2,.3],[.35,-.1],[.7,-.35],[1.2,-.5],[1.9,-.45]],DORA=[[-1.9,-.1],[-.9,-.15],[-.2,-.27],[.5,-.25]],STURA=[[-1.9,-1.05],[-.5,-.8],[.3,-.6],[.8,-.4]];
// real: la funzione riceve (x, y, rumore 0..1) e dice il terreno; at = punto di partenza; t = scritte sulla mappa
const MAPS={
 roma:{n:'Roma',d:'Il Tevere e le sue anse, con l\'Aniene a nord.',real:1,poi:[['Colosseo',0.15,0.3,'arena'],['Fontana di Trevi',0.08,-0.12,'fountain'],['San Pietro',-0.72,-0.2,'dome'],['Castel Sant\'Angelo',-0.62,0.02,'castle'],['Eur',0.0,0.92,'tower']],at:[.2,0],t:[['Tevere',-.55,.62],['Aniene',.85,-.88],['Monte Mario',-.75,-.62],['Appia Antica',.55,.8]],
  f:(x,y,n)=>Math.min(segD(x,y,TEVERE),segD(x,y,ANIENE))<RIVER?WATER:near(x,y,-.75,-.6,.17)?MOUNT:near(x,y,-.75,-.6,.33)||near(x,y,-.62,.2,.16)?HILL:near(x,y,.02,-.5,.15)||near(x,y,-.95,.28,.2)||near(x,y,.55,.8,.24)||n>.78?WOOD:x<-1&&y>.75?MARSH:LAND},
 venezia:{n:'Venezia',d:'Isole, barene e canali: qui si vive di ponti.',real:1,poi:[['San Marco',0.42,0.05,'tower'],['Rialto',-0.1,-0.45,'bridge'],['Arsenale',0.85,0.05,'castle'],['Redentore',-0.3,0.58,'dome'],['Lido',1.15,0.75,'arena']],at:[.35,-.1],t:[['Canal Grande',-.5,-.42],['Giudecca',-.3,.62],['Lido',1.15,.6],['Murano',.35,-.86],['Mestre',-1.4,-.7]],
  f:(x,y,n)=>inside(x,y,MESTRE)?(x+y>-1.75&&n>.4?MARSH:LAND):inside(x,y,VENEZIA)?(segD(x,y,CANALE)<.07?WATER:LAND):segD(x,y,[[-.8,.55],[.15,.6]])<.11||near(x,y,.38,-.86,.2)||segD(x,y,[[1.4,-.1],[1,1.2]])<.12?LAND:n>.82?MARSH:WATER},
 napoli:{n:'Napoli',d:'Il golfo a sud e il Vesuvio che chiude la strada a est.',real:1,poi:[['Piazza Plebiscito',-0.15,0.18,'dome'],['Capodimonte',0.15,-0.5,'museum'],['Castel dell\'Ovo',-0.12,0.36,'castle'],['Certosa di San Martino',-0.38,0.0,'church'],['Pompei',1.35,0.7,'arena']],at:[.1,-.05],t:[['Vesuvio',1.15,.08],['Posillipo',-.9,.32],['Vomero',-.55,-.08],['Golfo di Napoli',.1,.85]],
  f:(x,y,n)=>y>coast(x,NAPOLI)?WATER:near(x,y,1.15,.08,.27)||near(x,y,-.6,-.15,.12)?MOUNT:near(x,y,1.15,.08,.42)||near(x,y,-.6,-.12,.26)||near(x,y,-.88,.35,.2)?HILL:near(x,y,-1.3,-.1,.18)||near(x,y,0,-.55,.14)||n>.78?WOOD:LAND},
 genova:{n:'Genova',d:'Una striscia di città fra monti e mare. Le gallerie valgono oro.',real:1,poi:[['Acquario',0.0,0.12,'museum'],['Lanterna',-0.65,0.32,'lighthouse'],['Palazzo Ducale',0.2,0.25,'castle'],['Boccadasse',0.85,0.5,'church']],at:[-.1,.02],t:[['Val Polcevera',-.5,-.75],['Val Bisagno',.42,-.62],['Mar Ligure',.1,.85],['Porto antico',-.1,.42]],
  f:(x,y,n)=>{const c=coast(x,GENOVA)-y,v=Math.min(Math.abs(x+.5-y*.05),Math.abs(x-.4-y*.08));return c<0?WATER:v<.13||c<.42?LAND:c<.58||v<.24?(n>.55?WOOD:HILL):MOUNT}},
 torino:{n:'Torino',d:'Tre fiumi che convergono e la collina oltre il Po.',real:1,poi:[['Mole Antonelliana',0.12,-0.05,'tower'],['Palazzo Reale',-0.08,-0.1,'castle'],['Valentino',0.02,0.4,'museum'],['Lingotto',-0.12,0.8,'arena'],['Superga',1.1,-0.1,'dome']],at:[-.25,.15],t:[['Po',.35,.5],['Dora Riparia',-1,-.28],['Stura',-.6,-.95],['Collina',.95,.3]],
  f:(x,y,n)=>Math.min(segD(x,y,PO),segD(x,y,DORA),segD(x,y,STURA))<RIVER?WATER:near(x,y,.85,.25,.2)||near(x,y,1.3,.35,.2)||near(x,y,.6,.95,.17)?MOUNT:x>coast(-y,[[-1.8,-.1],[-.8,.1],[-.3,.2],[.1,.35],[.35,.7],[.5,1.2],[.52,1.9]])&&y>-.4&&n>.25?HILL:n>.76?WOOD:LAND},
 messina:{n:'Stretto di Messina',d:'Due sponde, monti alle spalle e il ponte da fare davvero.',real:1,poi:[['Duomo di Messina',-0.35,-0.05,'church'],['Torre Faro',0.12,-0.65,'lighthouse'],['Villa San Giovanni',0.72,-0.42,'fountain'],['Bronzi di Riace',0.62,0.55,'museum']],at:[-.4,-.05],t:[['Sicilia',-1,-.62],['Calabria',1.2,-.62],['Stretto di Messina',.12,.75],['Aspromonte',1.25,.2],['Peloritani',-1.1,.3]],
  f:(x,y,n)=>{const s=inside(x,y,SICILIA),c=inside(x,y,CALABRIA);if(!s&&!c)return WATER;const d=s?segD(x,y,[[-1.05,-.2],[-1.3,1.4]]):segD(x,y,[[1.25,-.1],[1.3,1.4]]);return d<.2?MOUNT:d<.36?HILL:n>.74?WOOD:LAND}},
 milano:{n:'Milano',d:'Navigli, Lambro e tanta pianura: qui il problema è la folla.',real:1,poi:[['Duomo',.02,.02,'church'],['Castello Sforzesco',-.25,-.22,'castle'],['San Siro',-.98,-.25,'arena'],['Hangar Bicocca',.25,-.8,'museum'],['Darsena',-.32,.3,'bridge']],at:[.1,.1],t:[['Naviglio Grande',-1,.68],['Martesana',.65,-.72],['Lambro',1.15,.3]],
  f:(x,y,n)=>Math.min(segD(x,y,[[-.15,.38],[-.8,.45],[-1.9,.8]]),segD(x,y,[[-.15,.38],[-.25,1.8]]),segD(x,y,[[.3,-.45],[.9,-.6],[1.9,-1]]),segD(x,y,[[1.1,-1.8],[.95,0],[1.15,1.8]]))<.072?WATER:near(x,y,-.35,-.35,.12)||near(x,y,1.35,-.2,.22)||n>.76?WOOD:y>.8&&n>.5?MARSH:LAND},
 firenze:{n:'Firenze',d:'L\'Arno in mezzo e colline da ogni lato.',real:1,poi:[['Santa Maria del Fiore',.1,-.2,'dome'],['Ponte Vecchio',-.05,-.05,'bridge'],['Palazzo Pitti',-.1,.3,'museum'],['Santa Croce',.38,.02,'church'],['Piazzale Michelangelo',.5,.52,'fountain']],at:[.1,-.25],t:[['Arno',-.8,.03],['Fiesole',.75,-.82],['Colli',.1,.8]],
  f:(x,y,n)=>segD(x,y,[[1.9,.35],[1,.22],[.5,.25],[.1,.12],[-.3,.05],[-.8,-.1],[-1.9,-.05]])<RIVER?WATER:near(x,y,.75,-.95,.24)||near(x,y,.2,1.02,.2)||y<-1.15||y>1.25?MOUNT:y<-.62+x*-.08||y>.55-x*.05?(n>.62?WOOD:HILL):n>.78?WOOD:LAND},
 bologna:{n:'Bologna',d:'Pianura a nord, colli a sud, il Reno a ovest.',real:1,poi:[['Due Torri',.08,0,'tower'],['San Petronio',-.12,.08,'church'],['San Luca',-.5,.45,'dome'],['Fiera',.3,-.55,'arena'],['Archiginnasio',.0,.3,'museum']],at:[0,-.1],t:[['Reno',-.72,-.5],['Colli bolognesi',.35,.7]],
  f:(x,y,n)=>segD(x,y,[[-.9,-1.8],[-.85,-.4],[-1,.3],[-.9,1.8]])<RIVER||segD(x,y,[[1.05,1.8],[1,.2],[1.25,-1.8]])<.07?WATER:y>.8+n*.15&&Math.abs(x)<.85?MOUNT:y>.45+n*.15?(n>.6?WOOD:HILL):y<-.75&&n>.55?MARSH:n>.77?WOOD:LAND},
 palermo:{n:'Palermo',d:'La Conca d\'Oro, fra il mare e Monte Pellegrino.',real:1,poi:[['Teatro Massimo',0,-.1,'dome'],['Cattedrale',-.15,.12,'church'],['Palazzo dei Normanni',-.35,.25,'castle'],['Orto botanico',.25,.35,'museum'],['Mondello',-.3,-.85,'fountain']],at:[-.1,0],t:[['Monte Pellegrino',.15,-.72],['Conca d\'Oro',-.5,.6],['Mar Tirreno',1,-.35]],
  f:(x,y,n)=>x>coast(y,[[-1.8,.1],[-.8,.52],[-.5,.38],[-.1,.3],[.3,.6],[.7,1.05],[1.8,1.9]])?WATER:near(x,y,.15,-.72,.2)||x<-.95-n*.15||y>1.15?MOUNT:x<-.75||near(x,y,.15,-.72,.32)?HILL:n>.76?WOOD:LAND},
 trieste:{n:'Trieste',d:'Il mare da una parte, il Carso dall\'altra e poco spazio in mezzo.',real:1,poi:[['Piazza Unità',0,0,'fountain'],['San Giusto',.2,.15,'church'],['Miramare',-.28,-.72,'castle'],['Faro della Vittoria',-.02,-.4,'lighthouse'],['Porto Vecchio',.12,-.22,'museum']],at:[.15,.05],t:[['Golfo di Trieste',-.95,.1],['Carso',.95,-.2]],
  f:(x,y,n)=>x<coast(y,[[-1.8,-1],[-.6,-.38],[-.1,-.16],[.1,-.3],[.4,0],[.8,-.1],[1.8,-.2]])?WATER:near(x,y,.95,.0,.28)||near(x,y,1.1,-.75,.25)?MOUNT:x>.6+n*.1?(n>.55?WOOD:HILL):n>.8?WOOD:LAND},
 golfo:{n:'Golfo',d:'Una baia larga al centro: la aggiri o paghi il ponte?'},fiume:{n:'Due sponde',d:'Un fiume divide la città e ogni ponte diventa un imbuto.'},isole:{n:'Isolotti',d:'Poca terra e tanti canali.'},
 passo:{n:'Passo alto',d:'Due valli separate dai monti: tornanti lenti o gallerie care.',real:0,at:[-.75,0],t:[],
  f:(x,y,n)=>{const d=Math.abs(x-.05+Math.sin(y*2.4)*.18);return d<.2+n*.12?(d<.09&&near(x,y,x,.45,.1)?HILL:MOUNT):d<.42?HILL:near(x,y,.95,.55,.22)?WATER:n>.74?WOOD:LAND}},
 delta:{n:'Delta',d:'Rami d\'acqua e paludi, dove ogni metro costa.',real:0,at:[-.45,-.6],t:[],
  f:(x,y,n)=>{const a=[[-.2,-1.9],[-.1,-.75]];return y>.95+n*.2?WATER:Math.min(segD(x,y,a),segD(x,y,[a[1],[-.9,1.3]]),segD(x,y,[a[1],[.05,1.3]]),segD(x,y,[a[1],[1,1.2]]))<RIVER?WATER:y>.1&&n>.42?MARSH:n>.76?WOOD:LAND}}};
function noise(seed){const h=(x,y)=>{const n=Math.sin(x*127.1+y*311.7+seed*74.7)*43758.5453;return n-Math.floor(n)};
 return(x,y)=>{const a=Math.floor(x),b=Math.floor(y),s=t=>t*t*(3-2*t),u=s(x-a),v=s(y-b);return(h(a,b)*(1-u)+h(a+1,b)*u)*(1-v)+(h(a,b+1)*(1-u)+h(a+1,b+1)*u)*v}}
// Caselle per unità geografica. Le partite salvate prima usano la griglia 24×17 (o 14×24)
const unitOf=(C,R)=>Math.min(C,R)<18?7.2:10;
// Restituisce una funzione (colonna, riga) → terreno
function terrainOf(map,seed,C,R,geo){const M=mapOf(map,geo),UNIT=unitOf(C,R),n=noise(seed),m=noise(seed+9);
 return(c,r)=>{RIVER=UNIT<8?.08:.062;const X=c+(r&1)*.5,Y=r*H,x=X/C*2-1,y=Y/(R*H)*2-1;
  if(M.f)return M.f((X-C/2)/UNIT,(Y-R*H/2)/UNIT,n(X/2.6+40,Y/2.6+40));
  const f=n(X/3.2,Y/3.2)-.5;let w;
  if(map==='golfo')w=Math.hypot((x-.1)*1.7,(y-.75)*1.05)<.72+f*.45;
  else if(map==='fiume'){const u=C>R?x:y,v=C>R?y:x;w=Math.abs(u-Math.sin(v*2.6+seed)*.22)<.12+f*.08}
  else w=n(X/2.7,Y/2.7)<.4;
  return w||Math.max(Math.abs(x),Math.abs(y))+f*.25>1?WATER:m(X/2.3,Y/2.3)>.7?WOOD:LAND}}
// Quartieri: scritte piccole, posizioni indicative
const AREAS={
 roma:[['Prati',-.52,-.3],['Parioli',.32,-.62],['Esquilino',.52,.06],['Trastevere',-.5,.34],['Garbatella',.06,.68],['Tuscolano',.8,.42]],
 venezia:[['Castello',.75,-.12],['Dorsoduro',-.72,.2],['Cannaregio',.1,-.46],['San Polo',-.2,-.17]],
 napoli:[['Chiaia',-.42,.2],['Sanità',.18,-.28],['Fuorigrotta',-1.05,.12],['Poggioreale',.6,-.2],['San Giovanni',.62,.22]],
 genova:[['Sampierdarena',-.85,.26],['Marassi',.45,-.2],['Albaro',.68,.34],['Castelletto',-.04,-.12],['Sestri',-1.3,.36]],
 torino:[['San Salvario',.0,.24],['Mirafiori',-.6,.82],['Barriera di Milano',.3,-.46],['Crocetta',-.4,.3],['Lucento',-.8,-.45]],
 messina:[['Ganzirri',-.02,-.56],['Reggio Calabria',.78,.82],['Gazzi',-.55,.35],['Catona',.72,.0]],
 milano:[['Brera',.08,-.24],['Isola',-.02,-.5],['Porta Romana',.36,.3],['Lambrate',.72,-.12],['Bovisa',-.45,-.82],['Rogoredo',.6,.74],['Lorenteggio',-.85,.18]],
 firenze:[['Oltrarno',-.4,.26],['Campo di Marte',.72,-.16],['Rifredi',-.42,-.46],['Novoli',-.95,-.36],['Gavinana',.85,.42]],
 bologna:[['Navile',-.1,-.72],['San Donato',.6,-.22],['Santo Stefano',.38,.24],['Saragozza',-.42,.2],['Savena',.68,.42]],
 palermo:[['Kalsa',.14,.22],['Zisa',-.45,.02],['Libertà',-.15,-.36],['Brancaccio',.36,.68],['Noce',-.55,-.25]],
 trieste:[['Barcola',-.14,-.56],['Opicina',.6,-.72],['Servola',.25,.62],['Cattinara',.55,.32]]};
// Le città del mondo diventano mappe come le altre
for(const w of WORLD){AREAS[w.id]=w.areas;MAPS[w.id]={n:w.n,d:w.d,real:1,grp:w.grp,at:w.at,poi:w.poi,t:[],q:w.q,
 f(x,y,n){const q=w.q,on=l=>l.some(([a,b,r])=>near(x,y,a,b,r+(n-.5)*.05)),wide=RIVER*1.35;if(q.S.some(p=>inside(x,y,p))&&!q.L.some(p=>inside(x,y,p)))return WATER;if(q.R.some(p=>segD(x,y,p)<RIVER)||q.B.some(p=>segD(x,y,p)<wide)&&!q.L.some(p=>inside(x,y,p)))return WATER;
  return on(q.M)?MOUNT:on(q.H)?HILL:on(q.P)?MARSH:on(q.W)||n>.79?WOOD:LAND}}}
// Geografia vera, da js/geo.js: stesse regole, terreno e luoghi presi dai dati. 1 unità = 375 m di gioco, una casella 37,5
const GK=375,GFORM={colosseo:'arena',stadium:'arena',mole:'tower',redtower:'tower',spires:'church',belltower:'tower',oldbridge:'bridge',stonebridge:'bridge',archbridge:'bridge',suspension:'bridge',rialto:'bridge',arch:'castle',gate:'castle',palace:'castle',japcastle:'pagoda',clock:'tower',twotowers:'tower',eiffel:'tower',tvtower:'tower',obelisk:'tower',christ:'tower',liberty:'tower',galata:'tower',minaret:'mosque',sagrada:'church',opera:'dome',rotunda:'dome',pearl:'tower',atomium:'fountain',wheel:'fountain',windmill:'lighthouse',burj:'skyscraper',empire:'skyscraper',transam:'skyscraper',petronas:'skyscraper',t101:'skyscraper',sands:'skyscraper',peak:'fountain',station:'museum',temple:'museum'};
const GMAP={},hasGeo=k=>typeof GEO!=='undefined'&&!!GEO[k];
function mapOf(k,geo=S?.geo){if(!geo||!hasGeo(k))return MAPS[k];if(GMAP[k])return GMAP[k];const G=GEO[k],w=158,h=127,t=new Uint8Array(w*h),b=atob(G.t);let n=0;for(let i=0;i<b.length;i++){const q=b.charCodeAt(i);for(let j=q&31;j--;)t[n++]=q>>5}
 const at=(x,y)=>t[Math.max(0,Math.min(h-1,Math.round((y*GK+1011.36)/16)))*w+Math.max(0,Math.min(w-1,Math.round((x*GK+1260)/16)))],u=([s,x,y,f])=>[s,x/GK,y/GK,GFORM[f]||f];
 return GMAP[k]={...MAPS[k],at:[0,0],geo:G,f:(x,y)=>{const q=at(x,y);return q===6?LAND:q},urb:(x,y)=>at(x,y)===6,poi:G.p.map(u),areas:G.a.map(u),t:G.w.map(u)}}
for(const k in MAPS)MAPS[k].grp??=MAPS[k].real?'it':'fa';
