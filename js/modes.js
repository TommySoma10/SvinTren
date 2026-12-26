// Un gioco, tre modalità. Ogni modalità ha i suoi strumenti a schermo e i suoi file: qui si sceglie quale caricare.
// La modalità sta nell'indirizzo (#strade, #treni, #metro) e nella memoria del browser.
const MODI={
 strade:{css:['city/city.css'],js:['city/three.min.js', 'js/common.js', 'js/backup.js', 'js/world.js', 'js/data.js', 'city/atlas.js', 'city/net.js', 'city/traffic.js', 'city/city.js', 'city/campaign.js', 'city/view.js', 'city/models.js', 'city/landmarks.js', 'city/suolo.js', 'city/loop.js', 'city/ui.js', 'js/guide.js'],html:`
<canvas id="cv" aria-label="Città in 3D: trascina per costruire strade"></canvas><canvas id="ov" aria-hidden="true"></canvas>
<div class="top" id="topbar">
 <div class="box state"><button id="pause" aria-pressed="false"></button><button id="speed" aria-label="Velocità">1×</button><button id="state" title="Perché il consenso sale o scende"><span><b id="clock">06:00</b><b id="day">Giorno 1</b></span><span class="bar"><i id="pat"></i></span><small id="patT">Consenso 70%</small></button></div>
 <div class="box now"><span>La città chiede</span><div class="kind" id="dr" style="--c:#e8705a"><i></i>Case<u></u></div><div class="kind" id="dc" style="--c:#1f8fd6"><i></i>Negozi<u></u></div><div class="kind" id="di" style="--c:#e0a010"><i></i>Industria<u></u></div></div>
 <div class="box nums"><div><b id="money">0 €</b><small id="net"></small></div><div><b id="pop">0</b><small>abitanti</small></div><button id="menu">Menu</button></div>
</div>
<div class="box" id="goalbar" hidden></div>
<div class="bottom" id="bottom"><div id="hint"></div>
 <div class="ln_"><div class="box" id="modes" hidden></div><div class="box tools" id="tools"></div></div>
 <div class="ln_"><div class="box" id="cats"></div><div class="box run"><button id="undo">Annulla</button></div></div></div>
<div id="msg" role="status" hidden></div>
<div id="modal"><div class="card" id="card" role="dialog" aria-modal="true"></div></div>`},
 treni:{css:[],js:['js/common.js', 'js/backup.js', 'js/landmarks.js', 'js/world.js', 'js/geo.js', 'js/data.js', 'js/sim.js', 'js/build.js', 'js/draw.js', 'js/detail.js', 'js/fleet.js', 'js/rail.js', 'js/missions.js', 'js/ui.js', 'js/guide.js'],html:`
<canvas id="cv" aria-label="Mappa della città: trascina per posare binari"></canvas>
<div class="top" id="topbar">
 <div class="box state"><button id="pause" aria-pressed="false"></button><button id="speed" aria-label="Velocità">1×</button><div><p><b id="clock">06:00</b><b id="day">Giorno 1</b></p><div class="bar"><i id="pat"></i></div><small id="patT">Pazienza 100%</small></div></div>
 <div class="box now" id="nowbox"><span>Più richiesti ora</span><div id="keys" style="display:contents"></div></div>
 <div class="box nums"><div><b id="money">0</b><small>fondi</small></div><div><b id="trips">0</b><small>viaggi</small></div><button id="menu">Menu</button></div>
</div>
<div class="box" id="goalbar" hidden></div>
<div class="bottom" id="bottom"><div id="hint"></div><div class="box tools" id="tools"></div>
<div class="box run"><button id="undo">Annulla</button></div></div>
<div class="box" id="light" hidden></div><div id="msg" role="status" hidden></div>
<div id="modal"><div class="card" id="card" role="dialog" aria-modal="true"></div></div>`},
 metro:{css:['metro.css'],js:['js/common.js', 'js/backup.js', 'js/landmarks.js', 'js/world.js', 'js/geo.js', 'js/missions.js', 'js/cave.js', 'js/metro.js', 'js/guide.js'],html:`
<canvas id="cv" aria-label="Sezione del sottosuolo: trascina da una stazione all'altra per scavare"></canvas>
<div class="top" id="topbar">
 <div class="box state"><button id="pause" aria-pressed="false"></button><button id="speed" aria-label="Velocità">1×</button><div><p><b id="clock">06:00</b><b id="day">Giorno 1</b></p><div class="bar"><i id="air"></i></div><small id="airT">Aria 100%</small></div></div>
 <div class="box now" id="nowbox"><span>Più richiesti ora</span><div id="keys" style="display:contents"></div></div>
 <div class="box nums"><div><b id="money">0</b><small>fondi</small></div><div><b id="trips">0</b><small>passeggeri</small></div><button id="menu">Menu</button></div>
</div>
<div class="box" id="goalbar" hidden></div>
<div class="bottom" id="bottom"><div id="hint"></div><div class="box" id="lines"></div><div class="box" id="acts"></div>
<div class="box run"><button id="undo">Annulla</button></div></div>
<div id="msg" role="status" hidden></div><div id="modal"><div class="card" id="card" role="dialog" aria-modal="true"></div></div>`},
};
const GIOCO=(()=>{let m=location.hash.slice(1);if(!MODI[m])try{m=localStorage.getItem('gioco-modo')}catch{}return MODI[m]?m:'strade'})();
// Cambiare modalità ricarica la pagina: la partita in corso resta salvata e si riprende tornando
function vaiA(m){if(!MODI[m]||m===GIOCO)return;try{if(typeof save==='function')save()}catch{}try{localStorage.setItem('gioco-modo',m)}catch{}try{history.replaceState(null,'','#'+m)}catch{location.hash=m}location.reload()}
addEventListener('hashchange',()=>vaiA(location.hash.slice(1)));
try{localStorage.setItem('gioco-modo',GIOCO);if(location.hash.slice(1)!==GIOCO)history.replaceState(null,'','#'+GIOCO)}catch{}
document.documentElement.dataset.mode={strade:'auto',treni:'treni',metro:'metro'}[GIOCO];
document.write(MODI[GIOCO].css.map(f=>`<link rel="stylesheet" href="${f}">`).join('')+MODI[GIOCO].html+MODI[GIOCO].js.map(f=>`<script src="${f}"><\/script>`).join(''));
