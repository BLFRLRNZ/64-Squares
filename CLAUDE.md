# 64 Squares: note per chi ci lavora

- `index.html`, `manifest.webmanifest` e `sw.js` li scrive `python3 sorgenti/monta.py`. Si cambiano i file in `sorgenti/`, mai quei tre a mano.
- A ogni versione si alzano `NUMERO` e `DATA` in `monta.py`: si leggono in fondo alle Impostazioni, e servono a capire se il telefono è aggiornato.
- Una modifica piccola va online appena è scritta, e poi si guarda solo quello che è cambiato: chi la aspetta non deve aspettare anche le prove. Quelle lunghe servono solo se si tocca ciò che controllano: `prove/giro.py` per motore, voci, uso senza rete e aggiornamenti (con `MOTORE=webkit` usa il motore di Safari); `prove/temi.py` per stile e colori, anche un tema e uno schermo solo (`temi.py mattina --telefono`).
- Gli stessi sorgenti fanno due versioni. `FUORI` è vero in quella per GitHub, che non ha Claude: né avversario, né spiegazioni, né voce. In `corpo.html` `<!--dentro-->…<!--/-->` resta solo su Claude, `<!--fuori-->…<!--/-->` solo qui. La pagina per Claude esce in `sorgenti/claude/index.html`.
- La pagina dentro Claude può essere cambiata da altre chat: prima di aggiornarla si legge la versione online e si riportano qui le sue modifiche.
- L'interfaccia è una sola. Un tema cambia sfondo, colori, scacchiera e pezzi, e non sposta niente: quello che dipende dal tema sta tutto in `sorgenti/colori.css`, e in `stile.css` e `grafite.css` non si nomina nessun tema. Caratteri e andamento sono scelte a parte.
- La scacchiera è larga quanto lo schermo, senza cornice, con gli angoli appena stondati, qualunque sia. Se lo schermo è basso si stringe quello che ha intorno (la classe `basso`, in `misura()`).
- Lo stile definitivo è Grafite. Le scelte stanno tutte in Impostazioni; nei menu ⋯ c'è solo ciò che riguarda la schermata aperta. Una cosa nuova si aggiunge in un posto solo.
- Niente zoom: `touch-action` è in cima a `stile.css`, i gesti di Safari si fermano in `avvio.js`.
- I margini del telefono sono `--tetto` (in alto) e `--safe` (in basso): ogni cosa nuova attaccata a un bordo deve usarli.
- Le altre app dello stesso indirizzo condividono l'archivio del browser: le chiavi di questa cominciano con `scacchi` o `64squares-`, e si cancellano solo quelle.
- Le aperture: `libro/aperture.json` è il catalogo completo e lo scrive `sorgenti/libro.js` (dai dati CC0 di lichess, coi nomi in italiano). Quelle spiegate a mano stanno in `studio.js` e `studio2.js`, un commento per ogni mossa; `repertorio.js` fa la ricerca, l'esplorazione, la prova a memoria e il ripasso (`prog.rip`).
- Le lezioni sono in `lezioni.js` e `lezioni2.js`, che si infila nei capitoli del primo. I problemi: i primi 299 in `problemi.js`, gli altri in `libro/problemi.json`; li crea `genera.js` e li sceglie `raccogli.js`. Il numero di un problema è il suo posto nella fila e sta salvato nei telefoni: i nuovi vanno sempre in fondo. `allenati.js` fa temi, difficoltà, ripasso degli sbagliati (`prog.rifai`), corsa e coordinate.
