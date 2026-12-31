# 64 Squares: note per chi ci lavora

- `index.html`, `manifest.webmanifest` e `sw.js` li scrive `python3 sorgenti/monta.py`. Si cambiano i file in `sorgenti/`, mai quei tre a mano.
- A ogni versione si alzano `NUMERO` e `DATA` in `monta.py`: si leggono in fondo alle Impostazioni, e servono a capire se il telefono è aggiornato.
- Prima di pubblicare: `python3 sorgenti/prove/giro.py`, e una seconda volta con `MOTORE=webkit` se c'è il motore di Safari.
- Gli stessi sorgenti fanno due versioni. `FUORI` è vero in quella per GitHub, che non ha Claude: né avversario, né spiegazioni, né voce. In `corpo.html` `<!--dentro-->…<!--/-->` resta solo su Claude, `<!--fuori-->…<!--/-->` solo qui. La pagina per Claude esce in `sorgenti/claude/index.html`.
- La pagina dentro Claude può essere cambiata da altre chat: prima di aggiornarla si legge la versione online e si riportano qui le sue modifiche.
- Lo stile definitivo è Grafite. Le scelte stanno tutte in Impostazioni; nei menu ⋯ c'è solo ciò che riguarda la schermata aperta. Una cosa nuova si aggiunge in un posto solo.
- Niente zoom: `touch-action` è in cima a `stile.css`, i gesti di Safari si fermano in `avvio.js`.
- I margini del telefono sono `--tetto` (in alto) e `--safe` (in basso): ogni cosa nuova attaccata a un bordo deve usarli.
- Le altre app dello stesso indirizzo condividono l'archivio del browser: le chiavi di questa cominciano con `scacchi` o `64squares-`, e si cancellano solo quelle.
