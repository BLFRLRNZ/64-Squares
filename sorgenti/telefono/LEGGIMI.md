# 64 Squares come app vera, per Android e iPhone

È lo stesso sito, dentro il guscio di [Capacitor](https://capacitorjs.com). Il codice dell'app resta uno solo: quello che cambia quando gira nel telefono sta in `sorgenti/nativa.js`, e negli altri file solo dove c'è `NATIVA`.

Che cosa cambia rispetto al sito:

- Stockfish è già nel pacchetto, e non si scarica. Le voci del maestro no (334 MB): si prendono dal sito quando uno le sceglie, come sempre.
- Partite, profilo e progressi stanno nell'archivio dell'app, che il browser non può svuotare. In più `nativa.js` ne tiene una copia in due file (`copia-a.json` e `copia-b.json`), che entrano nel backup del telefono, Google o iCloud: chi cambia telefono ritrova tutto. La chat ha un file suo, `posta.json`, che nel backup non va.
- Il tasto indietro di Android chiude quello che è aperto e torna indietro di una pagina; dalla scacchiera mette via l'app.
- Niente `sw.js`: l'app è già tutta nel telefono. Per questo una versione nuova arriva con un pacchetto nuovo, non da sola.
- Le notifiche, su Android, non passano dal browser ma da Firebase: qui sotto c'è come. Su iPhone mancano ancora: serve l'account sviluppatore di Apple. Finché non ci sono, `rigaA` e `avvisoA` (`avvisi.js`) lo dicono.

Gli inviti portano al sito (`SITO`, in cima alla pagina): chi li riceve gioca da lì, o scrive il codice nell'app. Per farli aprire nell'app serve un file nella radice di blfrlrnz.github.io, cioè un altro repository.

## Le notifiche su Android

Il server le prepara e le cifra come quelle del sito, e invece che al browser le dà a Firebase (`server/bussa.ts`). Dentro c'è solo una busta: Google la porta e non la può leggere. Sul telefono:

- `Busta.java` la apre, con le chiavi che stanno solo lì. Non ha niente di Android, così si prova su un computer: `node sorgenti/prove/busta.mjs`.
- `Avvisi.java` la riceve, anche con l'app chiusa, e mostra la notifica. Con l'app davanti non mostra niente: avvisa la pagina, che va a vedere.
- `AvvisiPlugin.java` è il ponte con `avvisi.js`: chiede il permesso, dà l'indirizzo di questo telefono, e dice dove portare chi tocca una notifica. Ad app chiusa il posto arriva dopo il cancelletto, come nel browser (`prepara.mjs`), e l'apertura non c'è.
- `Casa.java` accende Firebase prima di tutto il resto, ma solo per chi ha acceso le notifiche.

I numeri del progetto Firebase non stanno nell'app: li dà il server la prima volta che uno accende le notifiche (`chiavi.android`, in `server/LEGGIMI.md`). Così l'app si compila senza, e il file di Google non finisce nel repository. Le app registrate in Firebase sono due, `app.squares64` e `app.squares64.prova`.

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

`giro.js` entra nell'app solo per le foto: la fa girare da sola, tocca i tasti e dice nel registro che cosa va e che cosa no. `foto.mjs` lo ascolta, fotografa e fa quello che una pagina non può fare: toccare lo schermo, premere indietro, mettere via l'app, aprire la tendina e toccare una notifica, svuotarle l'archivio per vedere se la copia di riserva torna. Le notifiche si provano due volte: una finta, con una busta chiusa dalla pagina, e una vera, se il server ha Firebase. Lì `foto.mjs` fa la parte di un amico che scrive ad app chiusa: passa dal server vero, e i due giocatori di prova alla fine si cancellano. Foto ed esito (`esito.txt`) sono fra gli Artifacts dell'esecuzione.
