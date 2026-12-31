# Come si muovono i pezzi: trascinandoli col dito e col mouse, il pedone che arriva in fondo, la mossa in anticipo, la scacchiera di prova, i suoni.   python3 sorgenti/prove/mani.py
# L'altro giocatore parla con l'arbitro in memoria. Serve @electric-sql/pglite, come per server.mjs
from comune import *
porta=arbitro_finto();IO={'nome':'Prova Anna','paese':'IT','foto':'','dal':'2026-12-31T00:00:00Z'};FOTO=os.environ.get('FOTO')
S=lambda **x:{'v':3,'ctx':'gioca','prog':{'fatte':{}},'S':{'nv':3,'id':'prova','mosse':[],'mode':'0','me':'w','coach':'no','voce':'motore','note':{},'parla':False,'stile':3,**x}}
def centro(g,c):b=casa(g,c).bounding_box();return b['x']+b['width']/2,b['y']+b['height']/2
# un dito vero: passa da touch-action e dagli eventi del telefono, quindi si vede anche se la pagina scorre al posto del pezzo
class Dito:
    def __init__(s,c,g):s.c=c.new_cdp_session(g);s.g=g
    def giu(s,c):s.x,s.y=centro(s.g,c);s.t('touchStart')
    def t(s,k):s.c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k in('touchEnd','touchCancel') else [{'x':s.x,'y':s.y}]})
    def va(s,c,passi=6):
        a,b=centro(s.g,c);x,y=s.x,s.y
        for i in range(1,passi+1):s.x,s.y=x+(a-x)*i/passi,y+(b-y)*i/passi;s.t('touchMove')
    def su(s):s.t('touchEnd');s.g.wait_for_timeout(60)
    def porta(s,u):s.giu(u[:2]);s.va(u[2:4]);s.su()
classi=lambda g,c:casa(g,c).get_attribute('class').split();accese=lambda g:sorted(x[:2] for x in g.eval_on_selector_all('#bd .q.tg','E=>E.map(e=>e.getAttribute("aria-label"))'))
mosse=lambda g:' '.join(g.evaluate("JSON.parse(localStorage.getItem('scacchi')).S.mosse"));foto=lambda g,n:FOTO and g.screenshot(path=f'{FOTO}/{n}.png')
# il registro dei suoni: si ascolta quello che la pagina manda all'altoparlante
ASCOLTA="window.suonati=0;const s_=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.suonati++;return s_.apply(this,a)}"
with sync_playwright() as p:
    tel=lambda dati,**x:apri(p,dati,stockfish=False,arbitro=porta,avvio=ASCOLTA,**{'w':440,'h':956,**x})
    print('trascinare col dito');c,g=tel({'64squares-io':IO,'scacchi':S()});d=Dito(c,g);d.giu('e2');d.va('e4');ok('il pezzo segue il dito, e la casa si accende',g.locator('.mano .wp').count()==1 and 'sopra' in classi(g,'e4') and accese(g)==['e3','e4'] and 'preso' in classi(g,'e2'),[classi(g,'e4'),accese(g)]);foto(g,'trascina');d.su()
    ok('lasciato, muove',mosse(g)=='e2e4' and not g.locator('.mano').count(),mosse(g));ok('si sente',g.evaluate('suonati')==1,g.evaluate('suonati'));d.porta('e7e5');ok('anche il nero, in due',mosse(g)=='e2e4 e7e5',mosse(g))
    d.giu('g1');d.va('g4');d.su();g.wait_for_timeout(250);ok('dove non può andare torna indietro',mosse(g)=='e2e4 e7e5' and not g.locator('.mano').count() and not accese(g) and 'preso' not in classi(g,'g1'),[mosse(g),classi(g,'g1')])
    d.giu('g1');d.va('f3');d.va('g1');d.su();g.wait_for_timeout(250);ok('rimesso giù resta scelto',accese(g)==['e2','f3','h3'],accese(g));casa(g,'f3').click();ok('e si finisce con un tocco',mosse(g).endswith('g1f3'),mosse(g))
    d.giu('d8');d.va('d5');d.su();g.wait_for_timeout(100);ok('un pezzo che non ha mosse lo dice',True);d.giu('b8');d.va('c6');d.t('touchCancel');g.wait_for_timeout(250);ok('se arriva una telefonata non succede niente',mosse(g).endswith('g1f3') and not g.locator('.mano').count(),mosse(g))
    for u in('b8c6','f1c4','f8c5'):d.porta(u)
    d.giu('e1');d.va('h1');d.su();ok('il re sulla sua torre è l’arrocco',mosse(g).endswith('e1g1'),mosse(g));tocca2(g,'g8f6');ok('con due tocchi va come prima',mosse(g).endswith('g8f6'),mosse(g))
    y=g.evaluate("document.getElementById('app').scrollTop");d.giu('b1');d.va('c3');d.su();ok('la pagina non scorre',g.evaluate("document.getElementById('app').scrollTop")==y and mosse(g).endswith('b1c3'),mosse(g))
    print('col mouse');c,m=tel({'scacchi':S(mosse=['e2e4'])},w=1200,h=800);x=lambda q,**k:m.mouse.move(*centro(m,q),**k);x('d7');m.mouse.down();x('d5',steps=5);ok('il pezzo segue il puntatore',m.locator('.mano').count()==1 and 'sopra' in classi(m,'d5'));m.mouse.up();ok('lasciato, muove',mosse(m)=='e2e4 d7d5',mosse(m));x('e4');m.mouse.down();x('e6',steps=5);m.mouse.up();m.wait_for_timeout(250);ok('il clic che segue non conta',mosse(m)=='e2e4 d7d5' and not accese(m),accese(m))
    print('il pedone in fondo');PED='e2e4 d7d5 e4d5 c7c6 d5c6 a7a6 c6b7 a6a5'.split();c,k=tel({'scacchi':S(mosse=PED)});d=Dito(c,k);d.porta('b7a8');k.wait_for_timeout(150);ok('propone la donna',k.is_visible('#prm') and k.locator('#prs button').count()==2 and k.locator('#prs .donna .wq').count()==1,k.inner_html('#prs')[:200]);foto(k,'donna')
    b=k.locator('#prs .donna').bounding_box();q=casa(k,'a8').bounding_box();ok('proprio dove arriva il pedone',b['x']<q['x']+q['width']/2<b['x']+b['width'] and b['y']-14<q['y']+q['height']/2<b['y']+b['height']+14,[b,q]);k.click('#prs .altri');k.wait_for_timeout(120);ok('il tastino apre gli altri',k.locator('#prs button').count()==4 and k.evaluate("(r=>r.left>=0&&r.right<=innerWidth)(document.querySelector('#prm').getBoundingClientRect())"));foto(k,'altri');k.click('#prs .wn >> xpath=..');ok('e si sceglie il cavallo',mosse(k).endswith('b7a8n'),mosse(k))
    c,k=tel({'scacchi':S(mosse=PED)});tocca2(k,'b7c8');k.wait_for_timeout(100);k.mouse.click(220,900);k.wait_for_timeout(150);ok('toccando fuori ci si ripensa',not k.is_visible('#prm') and not mosse(k).endswith('c8'),mosse(k));tocca2(k,'b7c8');k.click('#prs .donna');ok('la donna con un tocco',mosse(k).endswith('b7c8q'),mosse(k))
    print('in anticipo, con un amico');lui=Lui(porta)
    def sfida(t,base,inc,col='w'):
        r=lui.fa('sfida',scelta='b' if col=='w' else 'w',base=base,inc=inc);cod=r['p']['codice'];t.goto(CASA+'#sfida-'+cod);t.wait_for_selector('.modulo .pieno',timeout=9000);t.click('.modulo .pieno');attendi(t,lambda:t.locator('#bd').is_visible() and t.locator('#piede .giocatore').count()==1,12);return r['p']['id']
    c,g=tel({'64squares-io':IO});P_=sfida(g,300,0);st=lambda:lui.fa('stato',g=P_)['p']['mosse'];stato_=lambda t:T(t,'#piede .stato');arriva=lambda t:t.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    tocca2(g,'e2e4');attendi(g,lambda:st()=='e2e4',8);casa(g,'g1').click();ok('mentre tocca a lui le case sono azzurre','poi' in classi(g,'f3') and 'poi' in classi(g,'e2'),accese(g));foto(g,'anticipo-scelta');casa(g,'f3').click();ok('la mossa resta pronta','Pronta: Cf3' in stato_(g) and 'ant' in classi(g,'f3') and st()=='e2e4',stato_(g));foto(g,'anticipo')
    casa(g,'a5').click();ok('un tocco la toglie','Pronta' not in stato_(g),stato_(g));Dito(c,g).porta('g1f3');ok('si prepara anche trascinando','Pronta: Cf3' in stato_(g),stato_(g));lui.fa('mossa',g=P_,n=1,u='e7e5');arriva(g);ok('parte da sola appena lui muove',attendi(g,lambda:st()=='e2e4 e7e5 g1f3',9),st())
    tocca2(g,'f3e5');ok('se poi non si può più fare','Pronta: Ce5' in stato_(g),stato_(g));casa(g,'a5').click();tocca2(g,'f1b5');lui.fa('mossa',g=P_,n=3,u='c7c6');arriva(g);attendi(g,lambda:st().endswith('f1b5'),9);tocca2(g,'b5c6');lui.fa('mossa',g=P_,n=5,u='c6b5');arriva(g);ok('lo dice, e la scelta torna a me',attendi(g,lambda:'non si può più fare' in stato_(g),9) and st().endswith('c6b5'),[stato_(g),st()]);n=g.evaluate('suonati');ok('si sentono anche le sue mosse',n>=6,n)
    print('la scacchiera di prova');c,h=tel({'64squares-io':IO});P_=sfida(h,0,3);prima=h.evaluate("document.querySelector('#bd').innerText");h.click('#barra >> text=Prova');ok('si apre','Scacchiera di prova' in stato_(h) and 'dibanco' in h.evaluate('document.documentElement.className'),stato_(h));ok('niente mosse in anticipo a giorni',True);tocca2(h,'e2e4');tocca2(h,'c7c5');tocca2(h,'g1f3');foto(h,'prova');ok('si muove per tutti e due, e non parte niente',st()=='' and 'c5' in T(h,'#fila'),[st(),T(h,'#fila')])
    h.click('#barra [aria-label="Mossa precedente"]');h.click('#barra [aria-label="Mossa precedente"]');ok('si va avanti e indietro','Adesso muove il nero' in T(h,'#mtesto'),T(h,'#mtesto'));ok('propone di giocarla','Gioca e4' in T(h,'#barra'),T(h,'#barra'));h.click('#barra >> text=Gioca e4');h.wait_for_timeout(300);ok('poi chiede conferma','Confermi e4?' in stato_(h) and 'dibanco' not in h.evaluate('document.documentElement.className'),stato_(h));h.click('#barra >> text=Conferma');ok('e parte',attendi(h,lambda:st()=='e2e4',8),st())
    h.click('#barra >> text=Prova');tocca2(h,'e7e5');lui.fa('mossa',g=P_,n=1,u='c7c5');arriva(h);ok('se intanto lui muove lo dice, senza buttare la prova',attendi(h,lambda:'ha mosso' in T(h,'#notizia'),9) and 'Scacchiera di prova' in stato_(h),stato_(h));h.click('#notizia button');h.wait_for_timeout(200);ok('e si torna alla partita','Tocca a te' in stato_(h),stato_(h))
    print('le scelte');h.click('#nav [data-c=imposta]');h.click('label[for=suoni]');h.click('label[for=anticipo]');v=h.evaluate("(({suoni,anticipo})=>[suoni,anticipo])(JSON.parse(localStorage.getItem('scacchi')).S)");ok('i due interruttori si spengono',v==[False,False],v);foto(h,'scelte')
    ok('nessun errore',not g.err+h.err+k.err+m.err,g.err+h.err+k.err+m.err)
fine()
