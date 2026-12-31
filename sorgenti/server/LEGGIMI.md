# Le partite a distanza: il server

Sta su Supabase, nel progetto `64-squares` (piano gratuito, Francoforte). È fatto di tre pezzi:

- `schema.sql`: le tabelle e le funzioni del database. Da fuori non le può leggere né scrivere nessuno: le usa solo l'arbitro.
- `index.ts`: l'arbitro, la funzione `gioco`. Riconosce chi chiama, controlla che ogni mossa sia permessa e che tocchi a lui, tiene il tempo e avvisa l'altro.
- `motore.js`: le regole, le stesse dell'app. Lo scrive `monta.py` da `sorgenti/motore.js`, non si tocca a mano.

L'app non ha nessuna chiave segreta: in `sorgenti/rete.js` c'è solo quella pubblica, fatta per stare nelle pagine.

Per cambiare l'arbitro si modifica `index.ts`, si prova, lo si mette su GitHub e poi si aggiorna la funzione `gioco`, con `verify_jwt` spento (chi chiama lo controlla lui). La funzione è una riga sola, `import 'https://raw.githubusercontent.com/BLFRLRNZ/64-Squares/<commit>/sorgenti/server/index.ts'`: così su Supabase gira proprio il file che sta qui. Prima si aggiorna l'arbitro e poi l'app, se l'app ha bisogno di qualcosa di nuovo. Se cambiano le regole, prima si mettono su GitHub e poi in cima a `index.ts` si scrive il commit nuovo.
Per cambiare il database si aggiunge una migrazione e si riporta qui la modifica.
`node sorgenti/prove/server.mjs` prova l'arbitro per intero su un database in memoria (serve `npm i --no-save @electric-sql/pglite`). `python3 sorgenti/prove/amico.py` fa giocare due telefoni passando dal server vero, e alla fine cancella i due giocatori.

Quello che resta sul server: nome, foto e paese di chi gioca a distanza o si fa trovare, quando ha avuto l'app aperta l'ultima volta, chi ha bloccato, e le mosse delle sue partite. Le partite finite si cancellano dopo un mese, i profili dopo sei mesi che nessuno li usa, e chiunque può cancellare il suo dall'app.
