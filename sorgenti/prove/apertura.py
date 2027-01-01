# L'apertura, e l'annuncio delle novità: quando ci sono, quando no, e che alla fine l'app sia libera.   python3 sorgenti/prove/apertura.py
from comune import *
GIOCO='e2e4 e7e5 g1f3 b8c6 f1c4 f8c5'.split();IO={'64squares-io':{'nome':'Anna','paese':'IT','foto':''}};VISTO={'64squares-annuncio':'2027'}
DOVE="(()=>({apre:!!document.getElementById('apre'),annuncio:!!document.getElementById('annuncio'),nero:document.documentElement.classList.contains('apre'),visto:localStorage.getItem('64squares-annuncio'),ferma:document.getElementById('app').inert}))()"
OGGI="const D_=Date;Date=class extends D_{constructor(...a){a.length?super(...a):super(%s)}static now(){return %s}};"
def giorno(d):return OGGI%((f'{d}',)*2)
def apre(p,nome,atteso,dati=None,dopo=3600,**x):
    c,g=apri(p,{'scacchi':partita(GIOCO),**IO,**(dati or {})},stockfish=False,apertura=True,aspetta=dopo,w=440,h=956,**x);r=g.evaluate(DOVE);ok(nome,all(r[k]==v for k,v in atteso.items()) and not g.err,[r,g.err]);return c,g
CAPO=giorno('D_.UTC(2027,0,1,12)+performance.now()')
with sync_playwright() as p:
    c,g=apri(p,{'scacchi':partita(GIOCO),**IO,**VISTO},stockfish=False,apertura=True,aspetta=0,avvio=CAPO,w=440,h=956);g.wait_for_function('!!self.Apre');ok('si comincia dal nero, con la scacchiera',g.evaluate("Apre.su&&document.querySelectorAll('.tav64>i').length===64&&getComputedStyle(document.querySelector('#apre>s')).backgroundColor==='rgb(0, 0, 0)'"))
    t=time.time();g.wait_for_function("!document.getElementById('apre')",timeout=9000);ok('dura poco',time.time()-t<4,round(time.time()-t,1));r=g.evaluate(DOVE);ok('poi l’app è libera',not r['annuncio'] and not r['nero'] and not r['ferma'] and not g.err,[r,g.err]);tocca2(g,'d2d3');g.wait_for_timeout(300);ok('e si gioca','d3' in g.evaluate("JSON.parse(localStorage.getItem('scacchi')).S.mosse.join()"))
    ricarica(g);g.wait_for_timeout(700);ok('ricaricando la pagina non c’è',not g.evaluate(DOVE)['apre']);c.close()
    c,g=apri(p,{'scacchi':partita(GIOCO),**IO,**VISTO},stockfish=False,apertura=True,aspetta=0,avvio=CAPO);g.wait_for_function('!!(self.Apre&&Apre.su)');g.wait_for_timeout(250);g.mouse.click(190,420);t=time.time();g.wait_for_function("!document.getElementById('apre')",timeout=9000);ok('con un tocco finisce subito',time.time()-t<2.2,round(time.time()-t,1));c.close()
    c,g=apre(p,'su un’altra pagina finisce lo stesso',dict(apre=False,annuncio=False,nero=False),{**VISTO,'scacchi':{**partita(GIOCO),'ctx':'impara'}},avvio=CAPO);c.close()
    c,g=apre(p,'la prima volta c’è il benvenuto, non l’annuncio',dict(apre=False,annuncio=False,nero=False,visto=None),avvio=CAPO,benvenuto=True);ok('e si vede',g.is_visible('#benvenuto'));c.close()
    corre={'64squares-partite':[{'id':'x1','stato':'gioca','base':300,'inc':0,'mosse':[],'io':'w','lui':{'nome':'Prova Bo'}}]}
    c,g=apre(p,'con una partita a orologio in corso niente apertura e niente annuncio',dict(apre=False,annuncio=False,visto=None),corre,dopo=900,avvio=CAPO);c.close()
    c,g=apre(p,'dal 16 gennaio l’annuncio non c’è più',dict(apre=False,annuncio=False,visto=None),avvio=giorno('D_.UTC(2027,0,16,12)+performance.now()'));c.close()
    c,g=apre(p,'chi l’app la usava già vede l’annuncio',dict(apre=False,annuncio=True,nero=False,visto=None,ferma=True),avvio=CAPO);g.wait_for_function("document.querySelectorAll('.an-sotto p').length>2",timeout=15000);g.click('.an-tav',position={'x':30,'y':30});g.wait_for_timeout(900)
    n=g.evaluate("[document.querySelectorAll('.an-sotto p').length,document.querySelectorAll('.an-sotto h3').length,document.querySelector('#annuncio').scrollWidth]");ok('un tocco le mostra tutte',n==[27,5,440],n);g.click('#annuncio .pieno');g.wait_for_timeout(500);r=g.evaluate(DOVE);ok('«Giochiamo» lo toglie, e non torna',not r['annuncio'] and not r['ferma'] and r['visto']=='"2027"' and not g.err,[r,g.err]);g.evaluate("sessionStorage.clear()");ricarica(g);g.wait_for_timeout(3600);ok('neanche alla prossima apertura',not g.evaluate(DOVE)['annuncio']);c.close()
    c,g=apri(p,{'scacchi':partita(GIOCO),**IO},stockfish=False,apertura=True,aspetta=0,avvio=CAPO);g.wait_for_function("!!document.getElementById('annuncio')",timeout=9000);g.wait_for_function("!document.querySelector('.an-sotto p:nth-of-type(27)')||1");t=time.time();g.wait_for_function("document.querySelectorAll('.an-sotto p').length===27",timeout=60000);ok('da solo arriva in fondo in meno di quaranta secondi',time.time()-t<40 and not g.err,[round(time.time()-t),g.err]);c.close()
fine()
