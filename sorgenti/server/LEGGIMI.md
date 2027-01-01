# Le partite a distanza: il server

Sta su Supabase, nel progetto `64-squares` (piano gratuito, Francoforte). È fatto di sette pezzi:

- `schema.sql`: le tabelle e le funzioni del database. Da fuori non le può leggere né scrivere nessuno: le usa solo l'arbitro.
- `index.ts`: l'arbitro, la funzione `gioco`. Riconosce chi chiama, controlla che ogni mossa sia permessa e che tocchi a lui, tiene il tempo e avvisa l'altro.
- `bussa.ts`: le notifiche. Le cifra e le firma come vogliono gli standard del web, e le manda ai servizi di Apple, Google, Mozilla e Microsoft. La chiave per firmare se l'è fatta il server da solo la prima volta e sta nella tabella `chiavi`: se si perde, tutti devono riaccendere le notifiche. Quelle dell'app per Android le dà a Firebase.
- `posta.ts`: le email. Ne parte una sola, quella col codice per recuperare la password, e la manda Brevo.
- `motore.js`: le regole, le stesse dell'app. Lo scrive `monta.py` da `sorgenti/motore.js`, non si tocca a mano.
- `conti.ts`: la funzione `conti`, per le statistiche. È separata dall'arbitro: se si rompe una, l'altra va avanti.
- `giudice.ts`: la funzione `giudice`, da cui passa chi giudica le segnalazioni, nell'app delle statistiche.

L'app non ha nessuna chiave segreta: in `sorgenti/rete.js` c'è solo quella pubblica, fatta per stare nelle pagine.

Per cambiare l'arbitro si modifica `index.ts`, si prova, lo si mette su GitHub e poi si aggiorna la funzione `gioco`, con `verify_jwt` spento (chi chiama lo controlla lui). La funzione è una riga sola, `import 'https://raw.githubusercontent.com/BLFRLRNZ/64-Squares/<commit>/sorgenti/server/index.ts'`: così su Supabase gira proprio il file che sta qui. Prima si aggiorna l'arbitro e poi l'app, se l'app ha bisogno di qualcosa di nuovo. Se cambiano le regole, prima si mettono su GitHub e poi in cima a `index.ts` si scrive il commit nuovo.
Per cambiare il database si aggiunge una migrazione e si riporta qui la modifica.
`node sorgenti/prove/server.mjs` prova l'arbitro per intero su un database in memoria (serve `npm i --no-save @electric-sql/pglite`). `python3 sorgenti/prove/account.py` usa lo stesso arbitro in memoria per provare un account su più telefoni. `python3 sorgenti/prove/amico.py` fa giocare due telefoni passando dal server vero, e alla fine cancella i due giocatori.

La chat sta sui telefoni. Nella tabella `messaggi` ci sono solo quelli in viaggio: quando il telefono di chi riceve li ha salvati (l'app aperta, o `sw.js` se arrivano con la notifica) chiama `ricevuti`, e si cancellano. Una notifica parte solo se nei cinque secondi dopo il fatto il telefono non ha risposto di avere l'app aperta (`qui`).

Nell'app per Android le notifiche le porta Firebase: l'indirizzo comincia con `fcm:`, e dentro al messaggio c'è la stessa busta cifrata, senza il testo della chat per intero, che l'app prende quando si apre. Si accendono da sole, nell'app già installata, quando ci sono due cose:

- nei segreti delle funzioni di Supabase, col nome `FIREBASE`, il file JSON dell'account di servizio (console di Firebase, Impostazioni progetto, Account di servizio, Genera nuova chiave privata). È la chiave per mandare, ed è segreta;
- in `chiavi.android` i numeri che servono ai telefoni per iscriversi, presi da `google-services.json`: `{"progetto": project_id, "numero": project_number, "chiave": current_key, "app": {"app.squares64": mobilesdk_app_id, "app.squares64.prova": …}}`. Non sono segreti, ma stanno lì e non nel codice, che è pubblico.

`bussa.ts` lo usano `gioco` e `giudice`: se cambia, si aggiornano tutte e due.

I vocali fanno la stessa strada, con l'audio a parte. `vocale` mette in `messaggi` quanto dura e com'è fatta l'onda, e in `vocali` l'audio (Opus dentro Ogg, in base64, al massimo un minuto: circa 200 KB). L'avviso dice solo che c'è: il telefono lo prende con `senti`, lo salva, e solo allora chiama `ricevuti`, che li cancella tutti e due. Per questo `mie` li consegna solo a chi manda `voci`: un'app rimasta a una versione di prima direbbe di averli ricevuti senza saperli ascoltare. In viaggio ce ne possono essere venti da un amico a un altro e mille in tutto.

Le richieste di amicizia stanno in `richieste` finché l'altro non risponde. Se accetta diventano due righe in `amici`; se dice di no restano segnate con `no`, così chi le ha mandate non può insistere e non sa di essere stato rifiutato. Dopo un mese si cancellano.

Chi cerca un avversario sta in `attese`, una riga per ogni tempo a cui vuole giocare. `cerca` guarda se c'è qualcuno col punteggio vicino: se c'è comincia la partita (con `trovata`), se no lascia in fila chi ha chiesto. La distanza ammessa la dice `raggio`: con l'orologio 80 punti più 5 ogni secondo, a giorni 300 più 100 ogni ora, facendo la media fra i due. Un blocco per ogni tempo (`pg_advisory_xact_lock`) fa sì che due che si cercano nello stesso momento comincino una partita sola. Chi viene trovato mentre aspetta lo sa dal canale degli avvisi e, se si perde, dalla domanda dopo. Le righe con l'orologio che nessuno ripete da 18 secondi non contano, quelle a giorni durano una settimana.

## Le segnalazioni

Il server i messaggi non li conserva, quindi le prove le manda il telefono di chi segnala. Perché nessuno se le possa inventare, ogni messaggio parte con un sigillo (`sigilla` in `index.ts`): una firma HMAC su numero, mittente, destinatario, ora, testo e, per i vocali, l'impronta dell'audio. La chiave è ricavata da quella delle notifiche, in `chiavi`, e non esce mai dal server. Quando un messaggio viene segnalato il sigillo si rifà: se torna, è passato davvero di qui, parola per parola. I messaggi scritti prima della 3.32 non ce l'hanno, e chi giudica lo vede.

`segnala` apre la segnalazione e avvisa chi giudica; `prove` manda i messaggi, a gruppi; `reperto` l'audio dei vocali. Di solito sono i messaggi scelti da chi segnala. Nei casi gravi (`GRAVI`: minacce, contenuti sessuali, minori) può mandare la chat intera, e si tengono da parte anche gli indirizzi delle notifiche dei due, che servono alla polizia per risalire a un telefono: si vedono solo nel fascicolo.

Chi giudica entra dalla pagina `statistiche/`, sezione Casi, con lo stesso codice delle statistiche: la funzione `giudice` del database controlla il codice e fa tutto il resto. I provvedimenti stanno in `provvedimenti`: richiamo, nome o foto tolti, chat spenta, sospensione dall'online (con una durata, o per sempre). L'arbitro li controlla prima delle azioni elencate in `FERMI`; le partite già aperte si finiscono. Chi li riceve lo viene a sapere da `mie` (`J.P`), col motivo; chi ha segnalato sa solo se c'è stato un provvedimento o no (`J.S`).

Le segnalazioni chiuse si cancellano dopo sei mesi con le loro prove (`scadute`). Quelle gravi restano finché chi giudica non spegne «Conserva le prove». Chi cancella il suo profilo non cancella le segnalazioni che lo riguardano: lì resta com'era in quel momento.

La funzione `giudice` si aggiorna come l'arbitro, con una riga sola e `verify_jwt` spento.

L'account (`sorgenti/account.js`) è un nickname e una password messi sopra a un profilo che c'è già. Il telefono ricava dalla password una chiave (PBKDF2, 600.000 giri, col nickname come sale) e manda solo quella; qui se ne conserva l'impronta, nella tabella `account`. Nessuno la può leggere: se si dimentica se ne sceglie una nuova, da un telefono dove si è dentro o con l'email. Chi entra porta un segreto nuovo, e la sua impronta va in `telefoni` (al massimo otto): `riconosci` accetta quello e quello del primo telefono, che sta in `giocatori`. Cambiare la password toglie tutti gli altri telefoni. I tentativi sbagliati li ferma `frena`, per nickname e per indirizzo.

Nella tabella `zaini` c'è quello che segue l'account: lezioni, problemi, conti e ultime partite, in un testo compresso che il server non apre. Ha un numero di versione: chi scrive partendo da una vecchia riceve quella nuova, le unisce e riprova. In `ieri` resta com'era l'ultima volta del giorno prima, per rimediare a un errore.

L'email per recuperare la password è facoltativa (azione `posta`). L'indirizzo non si conserva: in `account.posta` c'è un'impronta fatta con una chiave del server, e quando serve l'indirizzo lo riscrive chi vuole il codice. Il codice ha sei cifre, vale un quarto d'ora e cinque tentativi, e sta in `codici`, anche lui come impronta. Chi lo scrive giusto riceve il nickname, che al telefono serve per ricavare la chiave, e un gettone per mettere la password nuova; gli altri telefoni escono. Se un'email non è in nessun account non lo si dice. Partono al massimo tre codici all'ora per indirizzo, e 250 al giorno in tutto: il piano gratuito di Brevo si ferma a 300.
Tutto questo si accende da solo, nell'app già installata, quando ci sono due cose: nei segreti delle funzioni di Supabase la chiave API di Brevo, col nome `BREVO`, e su Brevo un mittente attivo che si chiami «64 Squares». Se la chiave manca, l'app non mostra niente. Le funzioni di Supabase non chiamano sempre dallo stesso indirizzo: su Brevo va spento il blocco degli indirizzi sconosciuti (Security, Authorized IPs).

Il punteggio Elo lo tiene il database da solo (la funzione `conta`, che scatta quando una partita comincia o finisce): uno per ogni tipo di partita, col metodo Glicko, come su chess.com. Non serve chiamarlo dall'arbitro, che si limita a farlo vedere.

Quello che resta sul server: nome, foto e paese di chi gioca a distanza o si fa trovare, i suoi punteggi Elo e il livello da cui è partito, quando ha avuto l'app aperta l'ultima volta, chi ha bloccato, con che tempo sta cercando un avversario, l'indirizzo delle sue notifiche, e le mosse delle sue partite. Per chi ha un account, anche il nickname, l'impronta della chiave, quella dell'email se l'ha messa, e lo zaino. Le partite finite si cancellano dopo un mese, i profili dopo sei mesi che nessuno li usa (due anni se hanno un account), e chiunque può cancellare il suo dall'app.

## Le statistiche

L'app conta sul telefono (`sorgenti/conta.js`) e manda solo somme a `conti`; la pagina `statistiche/` le legge con un codice. Le partite fra persone, le sfide, i messaggi e i profili li conta il database da solo, quando succedono (la funzione `registra`): un telefono non può inventarsi una partita a distanza.

Nelle tabelle `conteggi` e `presenze` non c'è niente che parli di una persona: né un nome, né un numero, né un indirizzo. Per dire quante persone diverse ci sono in un periodo, il telefono manda da quanti giorni non faceva quella cosa, e si contano quelli che l'ultima volta erano venuti prima. Va bene per periodi fino a 31 giorni, e per «da sempre».

Per contare una cosa nuova: si chiama `uso('famiglia', 'quale')` nell'app, si aggiunge la famiglia all'elenco `CHE` in `conti.ts`, e la si fa vedere in `statistiche/app.js`. La funzione si aggiorna come l'arbitro, con una riga sola: `import 'https://raw.githubusercontent.com/BLFRLRNZ/64-Squares/<commit>/sorgenti/server/conti.ts'`, e `verify_jwt` spento.

Il codice per aprire la pagina è di dodici segni (niente I, L, O, 0 e 1), e qui se ne conserva solo l'impronta, nella tabella `accessi`. Per darne uno nuovo, dal pannello SQL di Supabase: `insert into accessi (impronta, nome) values (encode(sha256('CODICEDIDODICI'::bytea), 'hex'), 'di chi è')`. Per toglierne uno si cancella la sua riga.

`node sorgenti/prove/conti.mjs` prova tutto su un database in memoria, come `server.mjs`.
