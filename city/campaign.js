// Carriera: dodici missioni in fila. Ognuna porta strumenti nuovi e tre stelle: la prima apre la missione successiva.
const linked=()=>S.b.filter(b=>b.k==='p'&&b.acc).length,good=n=>S.stat.filter(d=>d.c>=n).length,avgAir=()=>{let q=0,n=0;for(const b of S.b)if(b.k==='r'){q+=airAt(b.x,b.y);n++}return n?q/n:0};
const gPop=n=>({n:`Arriva a ${n.toLocaleString('it-IT')} abitanti`,v:()=>[pop(),n]}),gDays=(d,c)=>({n:`Chiudi ${d} giorni con il consenso almeno al ${c}%`,v:()=>[good(c),d]}),gTrip=n=>({n:`Completa ${n.toLocaleString('it-IT')} viaggi`,v:()=>[S.trips,n]}),gMoney=n=>({n:`Metti da parte ${n.toLocaleString('it-IT')} €`,v:()=>[Math.max(0,S.money),n]}),gRide=n=>({n:`Porta ${n} passeggeri su autobus e tram`,v:()=>[S.rt||0,n]}),gPoi=n=>({n:`Collega ${n} luoghi famosi`,v:()=>[linked(),n]}),
 gAir=(p,a)=>({n:`${p} abitanti con aria pulita, smog sotto ${a}`,v:()=>[avgAir()<a?pop():0,p]}),gFlow=(p)=>({n:`${p} abitanti e traffico almeno all'80%`,v:()=>[(stats.mood?.Traffico||0)>=80?pop():0,p]}),gNoCrash=(p,k)=>({n:`${p} abitanti con meno di ${k} incidenti`,v:()=>[pop(),p],bad:()=>(S.accN||0)>=k&&pop()<p}),gCar=(p,n)=>({n:`${p} abitanti spendendo in strade meno di ${n.toLocaleString('it-IT')} €`,v:()=>[pop(),p],bad:()=>(S.spent||0)>=n&&pop()<p});
const MISS=[
 {map:'torino',n:'Le prime vie',add:['r0','r1','look','zr','del'],new:'Via e Viale',d:'Un paese, una provinciale e poco altro. Traccia nuove vie: le case crescono da sole ai lati.',g:[gPop(150),gTrip(150),gDays(2,65)]},
 {map:'bologna',n:'Chi passa per primo',add:['r2','light','stop','rb','lanes','type'],new:'Corso, semafori, stop, rotatorie, corsie di svolta',d:'Gli incroci iniziano a riempirsi. Decidi tu chi passa e da quale corsia si svolta.',g:[gPop(280),gFlow(260),gNoCrash(280,4)]},
 {map:'firenze',n:'Un posto per tutti',add:['lot','park','one','zc'],new:'Parcheggio, Parco, Senso unico',d:'Strade strette e visitatori: senza posti auto la gente gira a vuoto. Prezzo e posizione li scegli tu.',g:[gPoi(3),gPop(380),gMoney(15000)]},
 {map:'genova',n:'Sopra e sotto',add:['m1','m2','res','zi'],new:'Rialzata, Galleria, Soccorso stradale',d:'Mare davanti, monti dietro. Serve costruire in altezza, e qualcuno che sgomberi gli incidenti.',g:[gPop(420),gTrip(1200),gCar(420,26000)]},
 {map:'londra',n:'In fila alla fermata',add:['stopb','line'],new:'Fermate e autobus',d:'Meno auto, stessa gente. Metti le fermate vicino a case e negozi e uniscile con una linea.',g:[gRide(120),gPop(520),gDays(4,70)]},
 {map:'amburgo',n:'Porto e fabbriche',add:['r3','r5','zn'],new:'Superstrada, Rampa, zone',d:'I camion attraversano il centro. Separa industria e case e porta le merci sulla superstrada.',g:[gPop(600),gFlow(450),gMoney(25000)]},
 {map:'milano',n:'Rotaie in città',add:['rail','tram'],new:'Binari e tram',d:'Un tram porta quanto trenta auto, ma vuole i binari lungo tutta la linea.',g:[gRide(250),gPop(600),gAir(500,16)]},
 {map:'losangeles',n:'Il grande svincolo',add:['r4','multi'],new:'Autostrada, Multipiano',d:'Qui tutti guidano. L\'autostrada non ammette incroci: collegala con rampe e quote diverse.',g:[gPop(700),gTrip(2500),gFlow(550)]},
 {map:'napoli',n:'Conti in rosso',add:['pol'],new:'Politiche cittadine',d:'Il Comune ha 45.000 € di debiti e 9.000 € in cassa. Tasse, tariffe e politiche: rimetti in piedi il bilancio.',money:9000,set:{loan:45000},g:[gMoney(25000),gPop(600),gDays(5,60)]},
 {map:'delhi',n:'Aria da respirare',add:['ztl'],new:'Zona a traffico limitato',d:'Lo smog svuota le case. Parchi, viali, mezzi pubblici e zone chiuse alle auto di passaggio.',lv:2,g:[gAir(600,14),gRide(220),gPop(850)]},
 {map:'tokyo',n:'L\'ora di punta',add:[],new:'Nessun aiuto in più',d:'Traffico da Caos e due eventi al giorno. Tutto quello che sai, tutto insieme.',lv:3,g:[gPop(800),gTrip(3500),gDays(6,60)]},
 {map:'newyork',n:'Metropoli',add:[],new:'Titolo di Capo della viabilità',d:'Isole, ponti e grattacieli. In più, le strade già costruite non si tolgono.',lv:2,perm:true,g:[gPop(1100),gRide(300),gMoney(40000)]}];
const msIdx=()=>S?.ms?+S.ms.slice(1):-1,msDone=i=>!!(Kit.stars('m'+i)&1),msOpen=i=>i===0||msDone(i-1);
// Uno strumento è disponibile? In gioco libero sempre
const can=k=>{const i=msIdx();if(i<0)return true;for(let j=0;j<=i;j++)if(MISS[j].add.includes(k))return true;return false};
const whenCan=k=>MISS.findIndex(m=>m.add.includes(k))+1;
const GOALS=(m,pick)=>/^m\d+$/.test(m)?MISS[+m.slice(1)].g:[pick([gPop(600),gPop(800)]),pick([gRide(300),gPoi(4),gMoney(30000)]),pick([gDays(6,70),gFlow(600),gAir(600,16),gTrip(3000)])];
const career=()=>{let n=0;for(let i=0;i<MISS.length;i++)n+=Kit.count(Kit.stars('m'+i));return n};
const RANK=['Stradino','Geometra','Capo cantiere','Ingegnere','Assessore','Capo della viabilità'],rankN=()=>RANK[Math.min(RANK.length-1,career()/7|0)];
