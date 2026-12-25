# SvinTren

Tre giochi di gestione dei trasporti per browser, in italiano. Nessuna dipendenza da installare: apri `index.html`.

| Gioco | Pagina | Cosa si fa |
| --- | --- | --- |
| **Svincolo** | `auto.html` | Solo auto: strade, viali, superstrade, autostrade, ponti, cavalcavia, gallerie, semafori, rotatorie, sensi unici |
| **SvinTren** | `treni.html` | Solo treni: binario semplice e doppio, alta velocità, viadotti, gallerie, fermate, treni |
| **Talpa** | `metro.html` | Metropolitana in sezione: si scava fra stazioni a profondità diverse, attraverso terra, argilla, roccia e falda |

Le città vere sono versioni semplificate, disegnate a mano: fiumi, coste, rilievi e monumenti sono al loro posto solo in modo approssimativo.

Ogni gioco ha due modalità: **Classica** e **Indelebile**, dove ciò che costruisci non si può demolire né annullare. I record sono separati.

## Codice

- `js/data.js`: terreni, strade, ferrovie, edifici, città e punti d'interesse
- `js/sim.js`: percorsi, auto, treni, domanda
- `js/build.js`: costruzione, prezzi, annullamento
- `js/draw.js`, `js/landmarks.js`: disegno
- `js/ui.js`: interfaccia e salvataggi di Svincolo e SvinTren
- `js/metro.js`: tutto Talpa

## Prove

Servono Node e Playwright.

```
node test/ui.js [cartella screenshot] [auto|treni|metro]       # prove con input reali sui tre giochi
node test/bot.js roma 15 auto               # giocatore automatico: mappa, giorni, auto|treni
node test/metro-bot.js roma                 # giocatore automatico di Talpa
```
