// Il corso. x testo, f posizione, e uno tra: s mosse giuste (| alternative, # qualsiasi matto), prendi/stelle con n mosse, q domanda, gioca fino al matto o alla promozione
const INIZIO='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const CORSO=[
{c:'I pezzi',d:'Come si muovono',l:[
 {id:'torre',g:'r',t:'La torre',p:[
  {x:'La torre va dritta: avanti, indietro e di lato, per quante case vuole. Una casa è una casella della scacchiera. Cattura i tre pedoni in tre mosse.',f:'8/8/p4p2/8/8/8/5p2/R7 w - - 0 1',prendi:3,ok:'Così. Una torre su una riga vuota arriva dappertutto.'},
  {x:'La torre non salta. Un tuo pezzo le chiude la strada; uno avversario lo può catturare, ma si ferma lì. Prendi i tre pedoni neri.',f:'8/1p4p1/3P4/8/3R2p1/8/8/8 w - - 0 1',prendi:3,ok:'Perfetto: hai trovato la strada libera.'}]},
 {id:'alfiere',g:'b',t:"L'alfiere",p:[
  {x:"L'alfiere va in diagonale. Resta sempre sulle case del suo colore: per questo ne hai due, uno per le chiare e uno per le scure. Cattura i tre pezzi neri.",f:'3n4/8/8/p5p1/8/8/8/2B5 w - - 0 1',prendi:3,ok:'Esatto. Questo alfiere non toccherà mai una casa chiara.'}]},
 {id:'donna',g:'q',t:'La donna',p:[
  {x:'La donna si muove come torre e alfiere insieme: è il pezzo più forte. Quattro pedoni, quattro mosse.',f:'8/p7/3p4/8/8/p5p1/8/3Q4 w - - 0 1',prendi:4,ok:'Vale nove pedoni: non mandarla in giro dove possono attaccarla.'}]},
 {id:'cavallo',g:'n',t:'Il cavallo',p:[
  {x:'Il cavallo fa una L: due case dritto e una di lato. Da d4 può andare in tutte le case segnate. A ogni salto cambia colore di casa.',f:'8/8/8/8/3N4/8/8/8 w - - 0 1',k:['c6','e6','b5','f5','b3','f3','c2','e2']},
  {x:'Prendi i tre pedoni in tre salti.',f:'8/8/5p2/8/4p3/2p5/8/1N6 w - - 0 1',prendi:3,ok:'Bene. Il cavallo dà il meglio al centro, dove ha più salti.'},
  {x:'È l’unico pezzo che salta gli altri. Fai uscire un cavallo dalla posizione di partenza.',f:INIZIO,s:['g1f3|b1c3|g1h3|b1a3'],ok:'Verso il centro, in f3 o in c3, controlla il doppio delle case che avrebbe sul bordo.'}]},
 {id:'re',g:'k',t:'Il re',p:[
  {x:'Il re fa un passo alla volta, in tutte le direzioni. Portalo sulla stella in tre mosse.',f:'8/8/8/8/8/8/1K6/8 w - - 0 1',stelle:['e5'],n:3,ok:'In diagonale si fa prima.'},
  {x:'Il re non può andare dove lo catturerebbero. Uno di questi cavalli è difeso, l’altro no: prendi quello che puoi.',f:'7k/8/8/2p5/3nKn2/8/8/8 w - - 0 1',s:['e4f4'],ok:'Giusto. Il cavallo in d4 è difeso dal pedone c5: lì il re non può entrare.'}]},
 {id:'pedone',g:'p',t:'Il pedone',p:[
  {x:'Il pedone avanza di una casa. Solo dalla partenza può farne due, e non torna mai indietro. Muovilo di due case.',f:'4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',s:['e2e4'],no:'Stavolta fagli fare due passi.',ok:'Ecco il pedone al centro.'},
  {x:'Va dritto ma cattura di lato, in diagonale. Il pedone davanti lo blocca: che cosa può prendere?',f:'4k3/8/8/3np3/4P3/8/8/4K3 w - - 0 1',s:['e4d5'],no:'Il pedone può catturare qualcosa in diagonale.',ok:'Un cavallo per un pedone: ottimo affare.'},
  {x:'Se arriva in fondo diventa un altro pezzo, quasi sempre una donna. Promuovi il tuo.',f:'8/4P1k1/8/8/8/8/8/4K3 w - - 0 1',s:['e7e8q'],no:'Portalo in fondo e scegli la donna.',ok:'Per questo un pedone vicino al traguardo vale molto.'}]}]},
{c:'Le regole',d:'Scacco, matto e mosse speciali',l:[
 {id:'scacco',g:'k',t:'Lo scacco',p:[
  {x:'Sei sotto scacco: la torre attacca il tuo re. Primo modo per uscirne: spostarlo.',f:'4r1k1/8/8/8/8/8/3P1P2/4K3 w - - 0 1',s:['e1d1|e1f1'],ok:'Fuori dalla colonna della torre: al sicuro.'},
  {x:'Secondo modo: mettere un pezzo in mezzo. Qui il re non ha case, usa l’alfiere.',f:'6k1/8/8/8/8/3B4/5PPP/r5K1 w - - 0 1',s:['d3f1'],non:{d3b1:'Lì la torre lo cattura e ti dà di nuovo scacco. Mettilo dove il re lo difende.'},ok:'E in f1 il re lo difende.'},
  {x:'Terzo modo, spesso il migliore: catturare chi dà scacco.',f:'6k1/8/8/8/8/5n2/5PPP/6K1 w - - 0 1',s:['g2f3'],no:'Così ne esci, ma qui c’è un cavallo da prendere gratis.',ok:'Quando sei sotto scacco guarda sempre per primo se puoi catturare.'}]},
 {id:'matto',g:'q',t:'Lo scacco matto',p:[
  {x:'Matto è uno scacco da cui il re non può uscire in nessuno dei tre modi: la partita finisce. Dai matto in una mossa.',f:'7k/8/5K2/8/8/8/8/6Q1 w - - 0 1',s:['#'],ok:'La donna dà scacco e il tuo re la difende: il nero non può prenderla.'},
  {x:'Una torre chiude la settima riga. Trova il matto.',f:'7k/R7/8/8/8/8/8/1R2K3 w - - 0 1',s:['#'],ok:'Due torri insieme tagliano due righe: è il matto della scala.'},
  {x:'La donna e un alfiere puntano la stessa casa, vicina al re. Matto in una.',f:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',s:['#'],ok:'Si chiama matto del barbiere. Più avanti impari a difenderti.'}]},
 {id:'stallo',g:'k',t:'Lo stallo',p:[
  {x:'Tocca al nero. Il re non è sotto scacco. Com’è finita?',f:'7k/8/6Q1/8/8/8/8/4K3 b - - 0 1',q:[['Scacco matto',0,'Per il matto serve lo scacco: qui nessuno attacca il re.'],['Stallo, cioè patta',1,'Sì. Il nero non è sotto scacco ma non ha mosse: è patta, anche se hai una donna in più.'],['Si continua a giocare',0,'Prova a muovere il re nero: ogni casa è controllata dalla donna.']]},
  {x:'Stai vincendo. Dai matto, e attenzione a non lasciare il nero senza mosse.',f:'7k/4Q3/5K2/8/8/8/8/8 w - - 0 1',s:['#'],ok:'Prima di ogni mossa in un finale vinto chiediti: dopo, il mio avversario può muovere?'}]},
 {id:'arrocco',g:'r',t:"L'arrocco",p:[
  {x:'Con l’arrocco muovi re e torre insieme: il re fa due passi verso la torre e lei gli salta accanto. Tocca il re, poi g1.',f:'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 8',s:['e1g1'],non:{e1c1:'Questo è l’arrocco lungo, valido anche lui. Ora prova quello corto, in g1.'},no:'Tocca il re e portalo in g1.',ok:'Il re è al riparo e la torre entra in gioco: due cose utili in una mossa.'},
  {x:'Non puoi arroccare se il re è sotto scacco, se passa per una casa attaccata, o se re o torre si sono già mossi. Da quale lato puoi arroccare qui?',f:'4kr2/8/8/8/8/8/PPP3PP/R3K2R w KQ - 0 1',s:['e1c1'],no:'Arrocca: il re fa due passi, dal lato dove non passa per case attaccate.',ok:'Giusto, dal lato lungo: dall’altro il re passerebbe in f1, attaccata dalla torre.'}]},
 {id:'varco',g:'p',t:'La presa en passant',p:[
  {x:'Il pedone nero ha appena fatto due passi e si è fermato accanto al tuo. Puoi prenderlo come se ne avesse fatto uno solo, ma soltanto adesso.',f:'4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',s:['e5d6'],no:'Prendi in diagonale, in d6: è la casa che il pedone nero ha saltato.',ok:'È la mossa più strana degli scacchi, e ora la conosci.'}]}]},
{c:'Contare i pezzi',d:'Non regalare niente',l:[
 {id:'valore',g:'q',t:'Quanto vale un pezzo',p:[
  {x:'Pedone 1, cavallo 3, alfiere 3, torre 5, donna 9. Il re non ha prezzo. L’alfiere può prendere due pezzi: scegli il più prezioso.',f:'r3k3/7n/8/8/4B3/8/8/4K3 w - - 0 1',s:['e4a8'],non:{e4h7:'Il cavallo vale 3, ma la torre vale 5.'},no:'L’alfiere può catturare qualcosa.',ok:'Cinque punti contro tre.'},
  {x:'La tua torre può prendere l’alfiere in d6. Ti conviene?',f:'6k1/2p2ppp/3b4/8/8/8/5PPP/3R2K1 w - - 0 1',a:['d1d6'],q:[['Sì, guadagno un alfiere',0,'Guarda il pedone c7: dopo la cattura riprende la torre.'],['No, do una torre per un alfiere',1,'Esatto. Il pedone c7 riprende: daresti 5 per avere 3.']]}]},
 {id:'presa',g:'n',t:'Pezzi in presa',p:[
  {x:'Un pezzo è in presa se possono catturarlo senza perderci. Qui il tuo cavallo attacca due pezzi neri, ma solo uno è indifeso. Prendilo.',f:'6k1/1p3p1p/2n3p1/4b1n1/8/5N2/5PPP/6K1 w - - 0 1',s:['f3g5'],non:{f3e5:'L’alfiere è difeso dal cavallo c6: prendi 3 e ne perdi 3.'},no:'Guarda che cosa attacca il cavallo in f3.',ok:'Un cavallo intero, gratis.'},
  {x:'Il pedone h6 attacca il tuo alfiere. È l’errore più comune: fare la propria mossa e dimenticarsene. Mettilo in salvo.',f:'r1bqk2r/ppp2pp1/2np1n1p/2b1p1B1/2B1P3/2NP1N2/PPP2PPP/R2QK2R w KQkq - 0 7',s:['g5h4|g5f6|g5e3|g5d2|g5c1'],non:{g5f4:'In f4 lo prende il pedone e5.',g5h6:'Così lo dai per un pedone: te lo riprendono subito.'},no:'L’alfiere resta attaccato dal pedone: spostalo, o scambialo col cavallo.',ok:'Prima di ogni mossa chiediti: che cosa mi sta attaccando?'},
  {x:'Il pedone e5 è difeso una volta e tu lo attacchi due volte. Se prendi col pezzo giusto, lo guadagni.',f:'r5k1/pp3ppp/2n5/4p3/8/5N2/PP3PPP/4R1K1 w - - 0 1',s:['f3e5'],non:{e1e5:'Il cavallo riprende la torre: dai 5 per 1. Comincia dal pezzo che vale meno.'},no:'Conta chi attacca e chi difende il pedone in e5.',ok:'Se il cavallo nero riprende, la tua torre prende lui. Si cattura sempre prima col pezzo che vale meno.'}]}]},
{c:"L'apertura",d:'Le prime dieci mosse',l:[
 {id:'apertura',g:'p',t:'Le tre regole',p:[
  {x:'Regola uno: occupa il centro. Spingi di due case il pedone davanti al re.',f:INIZIO,s:['e2e4'],no:'Il pedone davanti al re è in e2: portalo in e4.',ok:'Prende spazio e apre la strada alla donna e all’alfiere.'},
  {x:'Regola due: fai uscire i pezzi, prima i cavalli. Sviluppane uno attaccando il pedone e5.',f:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',s:['g1f3'],no:'Quale cavallo può attaccare il pedone in e5?',ok:'Sviluppi un pezzo e intanto minacci qualcosa.'},
  {x:'Ora l’alfiere: puntalo verso f7, il punto più debole del nero, difeso solo dal re.',f:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',s:['f1c4'],non:{f1b5:'È un’altra ottima mossa, la partita spagnola. Per f7 però va in c4.'},no:'Cerca la diagonale che arriva in f7.',ok:'È la partita italiana, una delle aperture più antiche.'},
  {x:'Regola tre: metti il re al sicuro. Arrocca.',f:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',s:['e1g1'],no:'Tocca il re e portalo in g1.',ok:'In quattro mosse hai centro, due pezzi fuori e il re al riparo. Molte partite si vincono così.'}]},
 {id:'barbiere',g:'b',t:'Difendersi dal barbiere',p:[
  {x:'Stavolta hai il nero. Donna e alfiere puntano f7: il bianco minaccia matto. Para la minaccia.',f:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',s:['g7g6|d8e7|d8f6'],non:{g8f6:'Bella mossa di solito, ma la donna prende in f7 ed è matto.'},no:'Attenzione a f7: difendila, o caccia via la donna.',ok:'La mossa più usata è g6: chiude la strada e attacca la donna.'},
  {x:'La donna torna a guardare f7. Para di nuovo, sviluppando un pezzo.',f:'r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 1 4',s:['g8f6'],non:{d8f6:'Regge, ma un cavallo che esce è meglio.',d8e7:'Regge, ma un cavallo che esce è meglio.',f7f5:'Regge, ma indebolisce il re. Cerca un cavallo.'},no:'La donna minaccia ancora f7. Chi può mettersi in mezzo?',ok:'Il tuo cavallo è in gioco, la donna bianca è uscita troppo presto. Stai già bene.'}]},
 {id:'fretta',g:'q',t:'Il re scoperto',p:[
  {x:'Il bianco ha cominciato con f3 e g4, aprendo la strada al suo re. Hai il nero: puniscilo subito.',f:'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2',s:['#'],ok:'È il matto più veloce che esista. All’inizio il pedone f si muove con molta prudenza.'}]}]},
{c:'La tattica',d:'I colpi che vincono i pezzi',l:[
 {id:'forchetta',g:'n',t:'La forchetta',p:[
  {x:'Un pezzo che ne attacca due insieme: l’altro ne può salvare uno solo. Il cavallo è il maestro di questo colpo. Attacca re e torre.',f:'r3k3/pp3ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1',s:['d5c7','e8d7','c7a8'],no:'Cerca una casa da cui il cavallo attacca insieme il re in e8 e la torre in a8.',ok:'Scacco, il re si sposta e la torre è tua.'},
  {x:'Anche un pedone può farla, e fa malissimo perché vale poco.',f:'6k1/ppp2ppp/2n1b3/8/3PP3/8/PP3PPP/6K1 w - - 0 1',s:['d4d5'],no:'Quale pedone può attaccare cavallo e alfiere insieme?',ok:'Uno dei due pezzi è perso.'},
  {x:'La donna la fa con lo scacco. Trova lo scacco che attacca anche la torre in a5.',f:'4k3/8/8/r7/8/8/5PPP/3Q2K1 w - - 0 1',s:['d1e1|d1h5'],non:{d1a4:'È scacco, ma lì la torre ti prende la donna.'},no:'Serve uno scacco che guardi anche la torre in a5.',ok:'Il re deve muoversi e la torre cade.'}]},
 {id:'inchiodatura',g:'b',t:"L'inchiodatura",p:[
  {x:'Un pezzo è inchiodato quando, se si muove, scopre il suo re. Inchioda il cavallo in c6.',f:'4k3/ppp2ppp/2n5/8/8/8/PPP2PPP/4KB2 w - - 0 1',s:['f1b5'],no:'Metti l’alfiere sulla diagonale che passa per c6 e arriva al re.',ok:'Ora il cavallo non può muoversi.'},
  {x:'Un pezzo inchiodato non scappa: attaccalo ancora, con qualcosa che vale poco.',f:'4k3/ppp2ppp/2n5/1B6/3P4/8/PPP2PPP/4K3 w - - 0 1',s:['d4d5'],non:{b5c6:'È solo uno scambio alla pari. Puoi averlo quasi gratis.'},no:'Hai un pedone che può attaccare il cavallo.',ok:'Il cavallo resta lì ad aspettare.'},
  {x:'Vale anche contro la donna. Inchiodala davanti al suo re, con un pezzo difeso.',f:'4k3/pp3ppp/8/4q3/8/8/PP3PPP/R4RK1 w - - 0 1',s:['f1e1|a1e1'],no:'Donna e re neri sono sulla stessa colonna.',ok:'Una torre per una donna: quattro punti guadagnati.'}]},
 {id:'infilata',g:'r',t:"L'infilata",p:[
  {x:'È l’inchiodatura al contrario: davanti c’è il pezzo che vale di più. Il re si sposta e quello dietro cade. Dai lo scacco giusto.',f:'4q3/pp6/8/4k3/8/8/5PPP/R5K1 w - - 0 1',s:['a1e1','e5d6','e1e8'],no:'Re e donna neri sono sulla stessa colonna.',ok:'Hai preso la donna. Cerca sempre re e donna sulla stessa linea.'}]},
 {id:'scoperta',g:'n',t:"L'attacco di scoperta",p:[
  {x:'Un pezzo si sposta e scopre l’attacco di quello dietro. Dietro al tuo cavallo c’è la torre che guarda la donna. Muovilo con scacco.',f:'3q4/ppp2pkp/8/8/3N4/8/PP3PPP/3R2K1 w - - 0 1',s:['d4f5|d4e6'],non:{d4c6:'Attacca la donna, ma senza scacco: lei ti prende la torre ed è matto.'},no:'Senza scacco la donna nera cattura la torre in d1. Dai scacco col cavallo.',ok:'Il nero deve pensare al re, e la torre prende la donna.'}]},
 {id:'difensore',g:'b',t:'Eliminare il difensore',p:[
  {x:'L’alfiere nero in e5 è difeso solo dal cavallo. Togli di mezzo il difensore e l’alfiere resta da solo.',f:'6k1/1p3ppp/2n5/1B2b3/8/8/5PPP/4R1K1 w - - 0 1',s:['b5c6','b7c6','e1e5'],non:{e1e5:'Il cavallo riprende la torre: prima bisogna eliminarlo.'},no:'Chi difende l’alfiere in e5? Catturalo.',ok:'Hai scambiato un pezzo e ne hai guadagnato un altro. Prima di attaccare guarda sempre chi difende.'}]},
 {id:'doppioscacco',g:'n',t:'Lo scacco doppio',p:[
  {x:'Se un pezzo si sposta dando scacco e ne scopre un altro, il re è attaccato due volte: può solo scappare. Trova il matto.',f:'3qkb2/3p1p2/8/8/4N3/8/8/4R1K1 w - - 0 1',s:['#'],ok:'Due scacchi insieme non si parano e non si catturano tutti e due: resta solo la fuga, e qui non ce n’è.'}]},
 {id:'corridoio',g:'r',t:'Il matto del corridoio',p:[
  {x:'Il re è chiuso dietro ai suoi pedoni e nessuno difende l’ultima riga. Matto in una.',f:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',s:['#'],ok:'È il matto che si vede più spesso nelle partite vere.'},
  {x:'Adesso rischi tu: la torre nera vuole andare in d1. Apri una finestra al tuo re.',f:'3r2k1/5ppp/8/8/8/8/PB3PPP/6K1 w - - 0 1',s:['h2h3|h2h4|g2g3|g2g4|g1f1|f2f3|f2f4'],no:'Dopo Td1 il tuo re non avrebbe case. Muovi un pedone davanti a lui.',ok:'Una mossa di pedone, di solito h3, e il problema sparisce per tutta la partita.'}]},
 {id:'duemosse',g:'q',t:'Vedere due mosse avanti',p:[
  {x:'Scacco, risposta, matto. L’ottava riga è difesa una volta, tu la attacchi due volte.',f:'r5k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1',s:['e2e8','a8e8','e1e8'],no:'Guarda le due torri sulla colonna e.',ok:'La prima torre si sacrifica, la seconda dà matto.'},
  {x:'Il matto affogato: il re soffoca tra i suoi pezzi. Comincia dando la donna.',f:'r4r1k/6pp/7N/8/2Q5/8/5PPP/6K1 w - - 0 1',s:['c4g8','f8g8','h6f7'],no:'Dai scacco dove il re non può prendere: il cavallo in h6 ti protegge.',ok:'Uno dei colpi più belli degli scacchi. Il cavallo salta e il re non ha aria.'}]}]},
{c:'Schemi di matto',d:'Sette finali da riconoscere al volo',l:[
 {id:'spalline',g:'q',t:'Il matto delle spalline',p:[
  {x:'Le due torri nere stanno ai lati del re come spalline e gli tolgono le case. La donna fa il resto.',f:'3rkr2/8/8/8/8/7Q/8/6K1 w - - 0 1',s:['#'],ok:'La donna copre le tre case davanti, le torri nere tappano quelle di lato.'}]},
 {id:'anastasia',g:'n',t:'Il matto di Anastasia',p:[
  {x:'Il cavallo in e7 controlla g8 e g6. Porta la torre sulla colonna giusta.',f:'5r2/4Nppk/8/8/8/4R3/5PPP/6K1 w - - 0 1',s:['#'],no:'Il re è sul bordo destro: serve uno scacco lungo la colonna h.',ok:'Cavallo e torre insieme sul bordo: uno schema che torna spesso.'}]},
 {id:'arabi',g:'r',t:'Il matto degli arabi',p:[
  {x:'È uno dei matti più antichi che si conoscano. Il cavallo difende la torre e controlla g8.',f:'7k/R7/5N2/8/8/8/8/6K1 w - - 0 1',s:['#'],ok:'Torre accanto al re, difesa dal cavallo: il re non può prenderla né scappare.'}]},
 {id:'boden',g:'b',t:'Il matto di Boden',p:[
  {x:'Due alfieri che incrociano le diagonali davanti all’arrocco lungo.',f:'2kr4/3p4/8/8/5B2/8/4B3/6K1 w - - 0 1',s:['#'],no:'Un alfiere copre già b8 e c7. L’altro deve dare scacco.',ok:'Le diagonali si incrociano e il re è chiuso dai suoi stessi pezzi.'}]},
 {id:'opera',g:'r',t:"Il matto dell'opera",p:[
  {x:'Parigi, 1858: Paul Morphy la giocò in un palco dell’opera. Due mosse: dai la donna, poi matto.',f:'4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16',s:['b3b8','d7b8','d1d8'],no:'Serve uno scacco che costringa il cavallo a lasciare la colonna d.',ok:'La torre dà matto difesa dall’alfiere. È una delle partite più famose di sempre.'}]},
 {id:'lolli',g:'q',t:'Il matto di Lolli',p:[
  {x:'Un pedone in f6 è una spina nel fianco dell’arrocco. La donna sa dove andare.',f:'6k1/5p1p/5PpQ/8/8/8/8/6K1 w - - 0 1',s:['#'],ok:'Il pedone difende la donna e il re non ha case.'}]},
 {id:'damiano',g:'p',t:'Il matto di Damiano',p:[
  {x:'Stavolta il pedone è in g6. Dove entra la donna?',f:'5rk1/6p1/6P1/7Q/8/8/8/6K1 w - - 0 1',s:['#'],ok:'Donna in h7, difesa dal pedone. Se vedi un tuo pedone in g6 o f6, cerca il matto.'}]}]},
{c:'Giocare con un piano',d:'Che cosa fare quando non c’è niente da prendere',l:[
 {id:'colonna',g:'r',t:'Le colonne aperte',p:[
  {x:'Una colonna senza pedoni è una strada per le torri. Mettine una al lavoro.',f:'r4rk1/pp3ppp/8/8/8/8/PP3PPP/R4RK1 w - - 0 1',s:['a1c1|a1d1|a1e1|f1c1|f1d1|f1e1'],no:'Le colonne c, d ed e sono libere: portaci una torre.',ok:'Chi occupa per primo la colonna aperta di solito comanda.'}]},
 {id:'avamposto',g:'n',t:'Il cavallo al centro',p:[
  {x:'Il nero non ha più i pedoni che potrebbero scacciare un pezzo da d5. Piazza lì il tuo cavallo.',f:'r4rk1/pp3ppp/3p4/4p3/4P3/2N5/PPP2PPP/R4RK1 w - - 0 1',s:['c3d5'],no:'La casa è d5.',ok:'Si chiama avamposto: un cavallo lì vale quasi una torre.'}]},
 {id:'passato',g:'p',t:'Il pedone passato',p:[
  {x:'Un pedone è passato quando nessun pedone avversario può più fermarlo. La torre lo spinge da dietro: fallo correre.',f:'6k1/5ppp/8/8/P7/8/5PPP/R5K1 w - - 0 1',s:['a4a5'],no:'Il pedone libero è quello in a4.',ok:'Più avanza, più pezzi neri deve tenere occupati.'}]},
 {id:'cambiare',g:'q',t:'Quando conviene cambiare',p:[
  {x:'Hai un cavallo in più e nessun attacco in vista. Che cosa conviene fare?',f:'2r3k1/pp1q1ppp/8/8/8/4N3/PP1Q1PPP/2R3K1 w - - 0 1',q:[['Cambiare i pezzi, non i pedoni',1,'Giusto. Meno pezzi restano, più pesa il cavallo in più. I pedoni servono per vincere il finale.'],['Cambiare i pedoni, non i pezzi',0,'Con pochi pedoni il nero può puntare alla patta: un cavallo da solo non dà matto.'],['Evitare tutti i cambi',0,'Così lasci al nero le sue possibilità di complicare la partita.']]}]},
 {id:'reattivo',g:'k',t:'Il re nel finale',p:[
  {x:'Senza donne in giro il re non deve più nascondersi: è un pezzo forte. Portalo verso il centro.',f:'6k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1',s:['g1f1'],no:'Muovi il re, un passo verso il centro.',ok:'Nei finali vince spesso chi porta prima il re al centro.'}]}]},
{c:'I finali',d:'Vincere la partita vinta',l:[
 {id:'scala',g:'r',t:'Matto con due torri',p:[
  {x:'Le torri salgono la scala: una chiude una riga, l’altra dà scacco sulla riga dopo. Gioca fino al matto, io difendo il nero. Se il re si avvicina a una torre, spostala lontano sulla stessa riga.',f:'8/8/8/4k3/8/8/8/R3K2R w - - 0 1',gioca:'matto',ok:'Matto. Con due torri di vantaggio adesso sai chiudere.'}]},
 {id:'donnare',g:'q',t:'Matto con la donna',p:[
  {x:'Con la donna stringi il re verso il bordo, un passo alla volta. Poi avvicina il tuo re e dai matto. Attenzione allo stallo quando il re è nell’angolo.',f:'8/8/8/4k3/8/8/8/3QK3 w - - 0 1',gioca:'matto',ok:'Questo finale capita di continuo: ora non ti scappa più.'}]},
 {id:'torrere',g:'k',t:'Matto con una torre',p:[
  {x:'Più difficile. La torre chiude il re nero in un rettangolo, il tuo re lo spinge indietro. Quando i due re sono uno di fronte all’altro, dai scacco con la torre: deve arretrare.',f:'3k4/8/3K4/8/8/8/8/7R w - - 0 1',s:['#'],no:'I re sono di fronte: serve uno scacco sull’ultima riga.',ok:'È la posizione a cui devi arrivare.'},
  {x:'Ora tutta la strada. Usa gli indizi quando vuoi.',f:'8/8/8/3k4/8/8/8/R3K3 w - - 0 1',gioca:'matto',ok:'Bravura vera: molti si perdono proprio qui.'}]},
 {id:'pedonefin',g:'p',t:'Il pedone che corre',p:[
  {x:'Il re nero è troppo lontano per fermare il pedone? Prova a promuoverlo.',f:'8/8/5k2/1P6/8/8/8/K7 w - - 0 1',gioca:'donna',ok:'Conta i passi: se il pedone arriva prima del re, corri.'},
  {x:'Qui il re nero c’è. La regola è: il tuo re va davanti al pedone, non dietro. Porta il pedone a donna.',f:'4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',gioca:'donna',ok:'Il re ha aperto la strada e il pedone è passato.'}]}]}];
