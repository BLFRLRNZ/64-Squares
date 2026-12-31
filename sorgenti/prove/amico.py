# Due telefoni che giocano fra loro, passando dal server vero.   python3 sorgenti/prove/amico.py
# CASA=https://blfrlrnz.github.io/64-Squares/ prova quella pubblicata invece di questa. Serve la rete. I due giocatori di prova si cancellano alla fine. Le regole dell'arbitro, una per una, le prova server.mjs.
from comune import *
SERVER=re.search(r"https://\w+\.supabase\.co",open(RADICE+'/sorgenti/rete.js',encoding='utf-8').read()).group(0)
di=lambda g,s='#maestro':T(g,s);due=lambda g:g.locator('#testa .giocatore').count()>0
def muovi(g,u):g.click(f'#bd [aria-label^={u[:2]}]');g.click(f'#bd [aria-label^={u[2:4]}]')
def giocano(x,y,mosse):
    for i,u in enumerate(mosse):
        g=[x,y][i%2]
        if not attendi(g,lambda:re.search('Tocca a te|Scacco!',di(g,'#piede')),15):return ok('arriva la mossa prima di '+u,False,di(g))
        muovi(g,u);g.wait_for_timeout(120)
# prima si chiude l'app: se resta aperta, trovando il profilo cancellato lo rifà
def cancella(g):
    io=json.loads(g.evaluate("localStorage.getItem('64squares-io')")or'{}');g.goto('about:blank')
    if not io.get('id'):return'chi'
    fa=lambda x:g.context.request.post(SERVER+'/functions/v1/gioco',headers={'Content-Type':'text/plain'},data=json.dumps({'io':[io['id'],io['seg']],'fa':x})).json()
    fa('cancella');return fa('mie').get('no')
in_viaggio=lambda g:g.evaluate("""async s=>{const io=JSON.parse(localStorage.getItem('64squares-io'));return(await(await fetch(s+'/functions/v1/gioco',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({io:[io.id,io.seg],fa:'mie'})})).json()).M.length}""",SERVER)
# gli errori che vengono solo dall'aver staccato la rete apposta non contano
guai=lambda g:[e for e in g.err if not re.search('WebSocket|ERR_INTERNET|ERR_NETWORK',e)]
with sync_playwright() as p:
    io={'nome':'Prova Anna','paese':'IT','foto':'','dal':'2026-12-31T00:00:00Z'}
    ca,A=apri(p,{'64squares-io':io},rete=True,stockfish=False);cb,B=apri(p,rete=True,stockfish=False,benvenuto=True)
    try:
        print('la sfida');A.click('.nome');A.click('#nw-amico');A.wait_for_timeout(300);A.click('.tre button >> nth=0');A.click('.modulo .tipi button >> text=Blitz');A.click('.modulo .pieno');A.wait_for_selector('.segreto',timeout=15000);cod=re.sub(r'\W','',T(A,'.segreto b'));ok('c’è un codice da mandare',len(cod)==6,cod)
        B.evaluate(f"location.hash='#sfida-{cod}'");ok('chi apre il link vede chi lo sfida',attendi(B,lambda:'Prova Anna' in T(B,'#benvenuto'),15),T(B,'#benvenuto'));ok('e deve dire chi è',B.is_disabled('#benvenuto .pieno'));B.fill('#nomeio','Prova Marco');B.click('#benvenuto .pieno')
        ok('si comincia, su tutti e due',attendi(B,lambda:due(B),15) and attendi(A,lambda:due(A),15),di(A));ok('ognuno vede il nome dell’altro','Prova Marco' in T(A,'#testa') and 'Prova Anna' in T(B,'#testa'))
        print('la chat');A.click('#testa [aria-label^="Scrivi a"]');A.fill('#postax','Buona fortuna!');A.click('#postas button');ok('un messaggio arriva subito',attendi(B,lambda:B.is_visible('#notizia') and 'Buona fortuna!' in T(B,'#notizia'),15));B.click('#notizia button');B.wait_for_timeout(300);B.click('#postaf button >> nth=0');ok('e torna la risposta',attendi(A,lambda:T(A,'#postal').count('|')>=4,15),T(A,'#postal'));A.click('#postasu');B.click('#postasu');ok('sul server non resta niente',attendi(A,lambda:in_viaggio(A)==0 and in_viaggio(B)==0,8))
        print('la partita');giocano(A,B,'e2e4 e7e5 d1h5 b8c6'.split());ok('le mosse arrivano',attendi(A,lambda:'Tocca a te' in di(A,'#piede'),15),di(A))
        A.click('#barra >> text=Patta');A.click('#confsi');ok('la patta si propone',attendi(B,lambda:'propone la patta' in di(B),15),di(B));B.click('#barra >> text=Continuo');ok('e si può dire di no',attendi(A,lambda:'Niente patta' in di(A,'#piede'),15),di(A,'#piede'))
        ca.set_offline(True);muovi(A,'f1c4');A.wait_for_timeout(1500);ok('senza rete la mossa aspetta','manca la rete' in di(A),di(A));ca.set_offline(False);ok('e parte da sola quando torna',attendi(B,lambda:'Tocca a te' in di(B,'#piede'),25),di(B))
        A.click('#nav [data-c=impara]');A.wait_for_timeout(300);muovi(B,'g8f6');ok('chi è altrove viene avvisato',attendi(A,lambda:A.is_visible('#notizia') and 'tocca a te' in T(A,'#notizia'),15),T(A,'#tavolo'));A.click('#notizia button');A.wait_for_timeout(300);ricarica(A);A.wait_for_timeout(1500);ok('riaprendo l’app si ritrova la partita',due(A),di(A,'#testa'))
        attendi(A,lambda:'Tocca a te' in di(A,'#piede'),15);muovi(A,'h5f7');ok('il matto lo vedono tutti e due',attendi(A,lambda:'hai vinto' in di(A),15) and attendi(B,lambda:'ha vinto' in di(B) or 'hai perso' in di(B),15),di(A)+' / '+di(B))
        print('dopo');B.click('#nav [data-c=analisi]');ok('la partita è subito fra le mie',attendi(B,lambda:'Persa contro Prova Anna' in T(B,'#pagina'),8),T(B,'#pagina'));B.click('#nav [data-c=gioca]');A.click('#barra >> text=Com’è andata');ok('il maestro la riguarda',attendi(A,lambda:A.locator('.classi').count()>0,120));A.click('[aria-label=Indietro]:visible');A.click('#nav [data-c=profilo]');ok('nel profilo c’è l’amico, col punteggio',attendi(A,lambda:'Prova Marco' in T(A,'#pagina'),10),T(A,'#pagina'))
        B.click('#barra >> text=Rivincita');ok('la rivincita arriva',attendi(A,lambda:A.is_visible('#notizia') and 'ti sfida' in T(A,'#notizia'),15),T(A,'#tavolo'));A.click('#notizia button');A.wait_for_timeout(300);A.locator('button:visible',has_text='Accetta').first.click();ok('e si rigioca',attendi(B,lambda:'Tocca a' in di(B,'#piede'),15),di(B))
        ok('nessun errore',not guai(A) and not guai(B),guai(A)+guai(B))
    finally:ok('dei due giocatori di prova non resta niente',cancella(A)=='chi' and cancella(B)=='chi')
    ca.close();cb.close()
fine()
