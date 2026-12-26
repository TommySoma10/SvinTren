<img src="img/anteprima.jpg" alt="Svincolo: strade, treni e metro" width="800">

# Svincolo

Un gioco di trasporti per browser, in italiano, con tre modalità. **Gioca qui: https://tommysoma10.github.io/SvinTren/**

Nessuna dipendenza da installare: in locale basta aprire `index.html`. La modalità si sceglie in cima al menu.

| Modalità | Collegamento diretto | Cosa si fa |
| --- | --- | --- |
| **Strade** | [`#strade`](https://tommysoma10.github.io/SvinTren/#strade) | Città 3D da amministrare: strade a mano libera, svincoli, semafori a fasi, rotatorie, autobus e tram, tasse e servizi, carriera in 12 missioni |
| **Treni** | [`#treni`](https://tommysoma10.github.io/SvinTren/#treni) | Solo treni: binario semplice e doppio, alta velocità, viadotti, gallerie, fermate, linee e carrozze |
| **Metro** | [`#metro`](https://tommysoma10.github.io/SvinTren/#metro) | Metropolitana in sezione: si scava fra stazioni a profondità diverse, attraverso terra, argilla, roccia e falda |

Ogni modalità ha regole, stelle, record, sfida del giorno e partita salvata sue: si può lasciare una partita a metà in ognuna e riprenderla.

Per costruire o modificare si preme prima **Costruisci** (o il tasto C) e poi **Fine**. A tasto spento si guarda, si sposta la mappa e si toccano le cose per vederne i dettagli, senza cambiare nulla.

Ogni modalità ha una carriera: 12 missioni in Strade, 8 in Treni e 8 in Metro (`js/missions.js`). Ogni missione porta strumenti nuovi, la prima stella apre la successiva e il grado somma le stelle delle tre modalità. In gioco libero gli strumenti ci sono tutti.

La prima versione di Svincolo, a esagoni, resta in [`classico.html`](https://tommysoma10.github.io/SvinTren/classico.html). `auto.html`, `treni.html` e `metro.html` portano alla modalità giusta.

In Strade le 71 città vere nascono da dati geografici: coste, fiumi, parchi, rilievo, quartieri, strade principali e monumenti sono nella posizione reale, in scala ridotta. Strade minori, campi e ferrovie esistenti sono disegnati sul terreno, e oltre il bordo giocabile la città vera continua. Restano semplificati: i fiumi stretti sono allargati, i monumenti possono spostarsi di poco per stare accanto a una strada.

Treni usa la stessa geografia su una griglia a caselle: fiumi, coste, boschi, viali, ferrovie e quartieri veri. Metro mostra una sezione da ovest a est, con quartieri, monumenti, fiumi e mare nell'ordine vero; le profondità sono inventate. Le partite salvate prima di questa edizione si riaprono sulle mappe di allora.

## Cosa c'è in ogni modalità

- **60 città del mondo**, oltre a quelle italiane e a quelle inventate
- **Regole**: Normale o Classica, o Indelebile, dove ciò che costruisci non si può demolire né annullare
- **Traffico**: Scorrevole, Normale, Intenso, Caos. Ogni livello ha i suoi record
- **Obiettivi**: tre stelle per città
- **Eventi** dal secondo giorno: pioggia, sciopero, partita allo stadio, cantiere
- **Mezzi uno per uno**: tocca un treno, un autobus o un tram per scegliere dove va, fermarlo o venderlo; ai treni si aggiungono carrozze
- **Sfida del giorno**: stessa città e stessa partenza per tutti. La classifica condivisa funziona solo nella pagina su claude.ai
- **Suoni e musica** generati dal browser, senza file. Il tasto M li spegne

In Svincolo classico ogni luogo ha 4 posti auto, ampliabili a 8: quando sono pieni le auto aspettano in strada.

In Treni ogni passeggero ha una meta. I treni viaggiano su linee; dove due linee si incontrano nasce un interscambio, che si amplia con binari, banchine e sottopassi. I treni si compongono: tre locomotive e quattro tipi di carrozza, con peso, posti e tempi di sosta diversi. In Metro le stazioni con più linee diventano grandi interscambi.

Svincolo classico ha anche autobus e tram, nella scheda "Bus e tram".

## Codice

- `js/modes.js`: le tre modalità e i file che caricano
- `js/common.js`: menu delle modalità, traffico, eventi, obiettivi, sfida del giorno, classifica, suoni
- `js/world.js`: le 60 città del mondo nella prima versione disegnata a mano, usata per nomi, partite vecchie e versione a esagoni
- `js/geo.js`: geografia vera per Treni e Metro, generata da `tools/geo.js`
- `city/atlas.js` e `city/suolo/`: geografia vera di Strade, generata da `tools/`; `city/atlas1.js` serve solo alle partite vecchie
- `js/fleet.js`: autobus, tram, gestione dei mezzi, eventi e obiettivi di Treni e di Svincolo classico
- `js/rail.js`: linee, passeggeri, interscambi e carrozze di Treni
- `js/data.js`: terreni, strade, ferrovie, edifici, città e punti d'interesse
- `js/sim.js`: percorsi, auto, treni, domanda
- `js/build.js`: costruzione, prezzi, annullamento
- `js/draw.js`, `js/landmarks.js`: disegno
- `js/backup.js`: codice di salvataggio, per spostare stelle, record e partite su un altro dispositivo
- `js/detail.js` e `js/cave.js`: dettagli grafici di Treni e Metro, solo disegno
- `js/ui.js`: interfaccia e salvataggi di Treni e di Svincolo classico
- `js/metro.js`: tutta la modalità Metro
- `city/`: la modalità Strade. `net.js` terreno e rete, `traffic.js` auto e incroci, `city.js` crescita e conti, `campaign.js` carriera, `view.js`, `models.js`, `landmarks.js` e `loop.js` scena 3D, `ui.js` interfaccia, `atlas.js` dati delle città
- `tools/`: come si rigenera `city/atlas.js`

## Dati e licenze

- Mappe di Strade: dati © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), licenza ODbL, presi da [Overture Maps](https://overturemaps.org). `city/atlas.js` è una base di dati derivata, anch'essa sotto ODbL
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
node test/modi.js desk|phone                # scelta della modalità, partite in sospeso, vecchi indirizzi
node test/carriera.js treni|metro|strade [desk|phone]  # missioni e strumenti nuovi con clic veri
node test/guida.js treni|metro|strade [desk|phone]  # segue solo la freccia della guida fino in fondo
node test/codice.js                         # codice di salvataggio fra due dispositivi, codici rovinati o ostili
node test/missions.js treni|metro [da] [a]  # un giocatore automatico prova le missioni
node test/ui3.js desk|phone                  # Strade: prove con input reali
node test/cities.js [parte parti]           # Strade: tutte le città vere
node test/junctions.js                      # Strade: portata degli incroci
node test/bot3.js torino 6 1 0              # Strade: giocatore automatico, mappa giorni livello missione
node test/ui.js [cartella screenshot] [auto|treni|metro]       # prove con input reali sui tre giochi
node test/extra.js auto|treni|metro         # traffico, sfida, stelle, mezzi, eventi, tutte le città
node test/look.js cartella auto parigi       # partita già avviata, per guardare la grafica
node test/rail.js                           # linee, cambi, carrozze, vecchi salvataggi
node test/board.js                          # classifica con un archivio finto
node test/vecchie.js salvataggio.json     # le partite della prima edizione si riaprono
node test/maps.js                           # geografia di tutte le mappe
node test/levels.js                         # effetto dei livelli di traffico
node test/bot.js roma 15 auto               # giocatore automatico: mappa, giorni, auto|treni
node test/metro-bot.js roma                 # giocatore automatico di Metro
```
