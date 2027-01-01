# 64 Squares come app vera, per Android e iPhone

È lo stesso sito, dentro il guscio di [Capacitor](https://capacitorjs.com). Il codice dell'app resta uno solo: quello che cambia quando gira nel telefono sta in `sorgenti/nativa.js`, e negli altri file solo dove c'è `NATIVA`.

Che cosa cambia rispetto al sito:

- Stockfish è già nel pacchetto, e non si scarica. Le voci del maestro no (334 MB): si prendono dal sito quando uno le sceglie, come sempre.
- Partite, profilo e progressi stanno nell'archivio dell'app, che il browser non può svuotare. In più `nativa.js` ne tiene una copia in due file (`copia-a.json` e `copia-b.json`), che entrano nel backup del telefono, Google o iCloud: chi cambia telefono ritrova tutto. La chat ha un file suo, `posta.json`, che nel backup non va.
- Il tasto indietro di Android chiude quello che è aperto e torna indietro di una pagina; dalla scacchiera mette via l'app.
- Niente `sw.js`: l'app è già tutta nel telefono. Per questo una versione nuova arriva con un pacchetto nuovo, non da sola.
- **Mancano ancora le notifiche.** Nelle app non passano dal browser: per Android serve un progetto Firebase, per iPhone l'account sviluppatore di Apple. Finché non ci sono, `rigaA` e `avvisoA` (`avvisi.js`) lo dicono.

Gli inviti portano al sito (`SITO`, in cima alla pagina): chi li riceve gioca da lì, o scrive il codice nell'app. Per farli aprire nell'app serve un file nella radice di blfrlrnz.github.io, cioè un altro repository.

## Come nasce

I progetti nativi non stanno qui: si rifanno ogni volta dal modello di Capacitor, e sopra si mette il nostro.

- `package.json`: le versioni di Capacitor, fissate.
- `capacitor.config.json`: nome e identificativo, `app.squares64`. **L'identificativo non si può più cambiare dopo la prima pubblicazione in uno store.**
- `prepara.mjs`: mette in `www/` i file del sito che vanno nell'app.
- `adatta.mjs`: mette nei progetti icone, permessi, versione e firma. Il numero di versione viene da `NUMERO` in `monta.py` (3.46 diventa 3046). Se un aggiornamento di Capacitor cambia il modello, si ferma e dice che cosa non trova.
- `nostro/`: i file interi che prendono il posto di quelli del modello.
- `prova.keystore`: la firma della versione di prova. È pubblica apposta, e vale solo per quella: quella dello store ne avrà una sua, che qui non deve mai stare.

Compila tutto GitHub, con `.github/workflows/app.yml`: parte quando cambia questa cartella, o a mano dalla scheda Actions. Con `[consegna]` nel messaggio del commit l'app di prova finisce anche fra i rilasci, alla voce `prova`, sempre allo stesso indirizzo.

Le versioni Android sono tre, e convivono sullo stesso telefono: `prova` (quella da dare, «64 Squares prova»), `debug` (quella delle foto) e `release` (quella dello store, ancora da firmare).

## Le prove

`giro.js` entra nell'app solo per le foto: la fa girare da sola, tocca i tasti e dice nel registro che cosa va e che cosa no. `foto.mjs` lo ascolta, fotografa e fa quello che una pagina non può fare: toccare lo schermo, premere indietro, mettere via l'app, svuotarle l'archivio per vedere se la copia di riserva torna. Foto ed esito (`esito.txt`) sono fra gli Artifacts dell'esecuzione.
