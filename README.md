# SvinTren

Giochi di gestione dei trasporti per browser, in italiano. **Gioca qui: https://tommysoma10.github.io/SvinTren/**

Nessuna dipendenza da installare: in locale basta aprire `index.html`.

| Gioco | Pagina | Cosa si fa |
| --- | --- | --- |
| **Svincolo** | [`auto.html`](https://tommysoma10.github.io/SvinTren/auto.html) | Città 3D da amministrare: strade a mano libera, svincoli, semafori a fasi, rotatorie, autobus e tram, tasse e servizi, carriera in 12 missioni |
| **Svincolo classico** | [`classico.html`](https://tommysoma10.github.io/SvinTren/classico.html) | La prima versione, a esagoni |
| **SvinTren** | [`treni.html`](https://tommysoma10.github.io/SvinTren/treni.html) | Solo treni: binario semplice e doppio, alta velocità, viadotti, gallerie, fermate, treni |
| **Talpa** | [`metro.html`](https://tommysoma10.github.io/SvinTren/metro.html) | Metropolitana in sezione: si scava fra stazioni a profondità diverse, attraverso terra, argilla, roccia e falda |

In Svincolo le 71 città vere nascono da dati geografici: coste, fiumi, parchi, rilievo, quartieri, strade principali e monumenti sono nella posizione reale, in scala ridotta. Restano semplificate: le strade minori mancano, i fiumi stretti sono allargati, i monumenti possono spostarsi di poco per stare accanto a una strada.

Negli altri giochi le città sono versioni semplificate, disegnate a mano: fiumi, coste, rilievi e monumenti sono al loro posto solo in modo approssimativo.

## Cosa c'è in ogni gioco

- **60 città del mondo**, oltre a quelle italiane e a quelle inventate
- **Modalità**: Classica, o Indelebile, dove ciò che costruisci non si può demolire né annullare
- **Traffico**: Scorrevole, Normale, Intenso, Caos. Ogni livello ha i suoi record
- **Obiettivi**: tre stelle per città
- **Eventi** dal secondo giorno: pioggia, sciopero, partita allo stadio, cantiere
- **Mezzi uno per uno**: tocca un treno, un autobus o un tram per scegliere dove va, fermarlo o venderlo; ai treni si aggiungono carrozze
- **Sfida del giorno**: stessa città e stessa partenza per tutti. La classifica condivisa funziona solo nella pagina su claude.ai
- **Suoni e musica** generati dal browser, senza file. Il tasto M li spegne

In Svincolo classico ogni luogo ha 4 posti auto, ampliabili a 8: quando sono pieni le auto aspettano in strada.

In SvinTren ogni passeggero ha una meta. I treni viaggiano su linee; dove due linee si incontrano nasce un interscambio, che si amplia con binari, banchine e sottopassi. I treni si compongono: tre locomotive e quattro tipi di carrozza, con peso, posti e tempi di sosta diversi. In Talpa le stazioni con più linee diventano grandi interscambi.

Svincolo classico ha anche autobus e tram, nella scheda "Bus e tram".

## Codice

- `js/common.js`: traffico, eventi, obiettivi, sfida del giorno, classifica, suoni
- `js/world.js`: le 60 città del mondo
- `js/fleet.js`: autobus, tram, gestione dei mezzi, eventi e obiettivi di Svincolo e SvinTren
- `js/rail.js`: linee, passeggeri, interscambi e carrozze di SvinTren
- `js/data.js`: terreni, strade, ferrovie, edifici, città e punti d'interesse
- `js/sim.js`: percorsi, auto, treni, domanda
- `js/build.js`: costruzione, prezzi, annullamento
- `js/draw.js`, `js/landmarks.js`: disegno
- `js/ui.js`: interfaccia e salvataggi di Svincolo e SvinTren
- `js/metro.js`: tutto Talpa
- `city/`: il nuovo Svincolo. `net.js` terreno e rete, `traffic.js` auto e incroci, `city.js` crescita e conti, `campaign.js` carriera, `view.js`, `models.js`, `landmarks.js` e `loop.js` scena 3D, `ui.js` interfaccia, `atlas.js` dati delle città
- `tools/`: come si rigenera `city/atlas.js`

## Dati e licenze

- Mappe di Svincolo: dati © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), licenza ODbL, presi da [Overture Maps](https://overturemaps.org). `city/atlas.js` è una base di dati derivata, anch'essa sotto ODbL
- Altitudini: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)
- `city/three.min.js`: [three.js](https://threejs.org), licenza MIT

```
node tools/places.js cartella       # coordinate dei monumenti
python tools/fetch.py cartella      # acque, parchi, strade, quartieri
python tools/dem.py cartella        # altitudini
python tools/atlas.py cartella      # scrive city/atlas.js
```

## Prove

Servono Node e Playwright.

```
node test/ui3.js desk|phone                  # Svincolo: prove con input reali
node test/cities.js [parte parti]           # Svincolo: tutte le città vere
node test/junctions.js                      # Svincolo: portata degli incroci
node test/bot3.js torino 6 1 0              # Svincolo: giocatore automatico, mappa giorni livello missione
node test/ui.js [cartella screenshot] [auto|treni|metro]       # prove con input reali sui tre giochi
node test/extra.js auto|treni|metro         # traffico, sfida, stelle, mezzi, eventi, tutte le città
node test/look.js cartella auto parigi       # partita già avviata, per guardare la grafica
node test/rail.js                           # linee, cambi, carrozze, vecchi salvataggi
node test/board.js                          # classifica con un archivio finto
node test/maps.js                           # geografia di tutte le mappe
node test/levels.js                         # effetto dei livelli di traffico
node test/bot.js roma 15 auto               # giocatore automatico: mappa, giorni, auto|treni
node test/metro-bot.js roma                 # giocatore automatico di Talpa
```
