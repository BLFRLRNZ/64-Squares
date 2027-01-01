# Gira l'app per intero con un browser vero, servita come su GitHub Pages.   python3 sorgenti/prove/giro.py
# MOTORE=webkit usa il motore di Safari. Per l'aspetto c'è temi.py.
from comune import *
motore=lambda g:g.evaluate("document.querySelector('#sfstato').textContent")
# niente che nomini Claude, neppure nelle parti nascoste
CERCA="""()=>{const r=[],w=document.createTreeWalker(document.body,5);while(w.nextNode()){const n=w.currentNode,s=n.nodeType===3?(/SCRIPT|STYLE/.test(n.parentNode.tagName)?'':n.data):[...n.attributes].map(a=>a.value).join(' ');if(/claude|sonnet|opus|haiku/i.test(s))r.push(s.trim().slice(0,80))}return r}"""
def pulita(g,dove):x=g.evaluate(CERCA);ok('niente Claude: '+dove,not x,x)
with sync_playwright() as p:
    print('la prima volta,',MOT);d=tempfile.mkdtemp();c,g=apri(p,profilo=d,benvenuto=True)
    ok('dà il benvenuto','Ti do il' in T(g,'#benvenuto h1'),T(g,'#benvenuto'));pulita(g,'benvenuto');g.click('#benvenuto .pieno');g.wait_for_timeout(300);ok('fa scegliere fra quattro voci',g.locator('#benvenuto .vocer').count()==4);ok('e aspetta che si scelga',g.is_disabled('#benvenuto .pieno'));g.click('#benvenuto .sceglie >> nth=1');g.wait_for_timeout(300);pulita(g,'la voce del benvenuto');g.click('#benvenuto .pieno')
    ok('le voci si scaricano sullo sfondo',attendi(g,lambda:'MB su' in T(g,'#scaricoB'),8),T(g,'#benvenuto'));ok('serve un nome',g.is_disabled('#benvenuto .pieno'));g.fill('#nomeio','  Lucia   Neri ');g.select_option('#paeseio','PT');pulita(g,'il profilo del benvenuto');g.click('#benvenuto .pieno');g.wait_for_timeout(500);ok('e poi si gioca',g.is_hidden('#benvenuto') and 'Ciao Lucia' in T(g,'#mtesto'),T(g,'#mtesto'))
    g.click('#nav [data-c=profilo]');g.wait_for_timeout(300);ok('la pagina del profilo','Lucia Neri' in T(g,'#pagina') and 'Portogallo' in T(g,'#pagina'),T(g,'#pagina'));pulita(g,'profilo');g.click('#nav [data-c=gioca]')
    print('una partita nuova')
    ok('Stockfish completo parte',attendi(g,lambda:'19 completo è pronto' in motore(g),90),motore(g));pulita(g,'gioca')
    g.click('#bd [aria-label^=e2]');g.click('#bd [aria-label^=e4]');ok('il computer risponde',attendi(g,lambda:len(re.findall(r'\S+',T(g,'.mosse')))>1,15),T(g,'.mosse'))
    g.click('#barra >> text=Un indizio');ok('dà un indizio',attendi(g,lambda:'Guarda bene' in T(g,'#mtesto') or len(T(g,'#mtesto'))>30,15),T(g,'#mtesto'))
    ok('avvisa quando la voce è pronta',attendi(g,lambda:g.is_visible('#notizia'),120) and 'può parlare' in T(g,'#notizia'),T(g,'#notizia'));g.click('#notizia p');ok('e l’avviso se ne va con un tocco',not g.is_visible('#notizia'))
    g.click('#nav [data-c=analisi]');ok('alla prima pausa si presenta Casa 65',attendi(g,lambda:g.is_visible('#benvenuto'),8) and T(g,'#benvenuto h1')=='Casa 65' and 'pronta' in T(g,'#scaricoB'),T(g,'#benvenuto') if g.is_visible('#benvenuto') else 'niente');g.wait_for_timeout(600);pulita(g,'Casa 65 si presenta');g.click('text=Più tardi');g.wait_for_timeout(400);g.click('#nav [data-c=gioca]')
    g.click('.nome');g.wait_for_timeout(300);pulita(g,'nuova partita');g.keyboard.press('Escape')
    mosse=T(g,'.mosse');g.evaluate("navigator.serviceWorker.ready.then(()=>1)");g.wait_for_timeout(1500);H.giu=True;ricarica(g);g.wait_for_timeout(2500)
    ok('senza rete si riapre con la stessa partita',T(g,'.mosse')==mosse,T(g,'.mosse'));ok('senza rete parte anche Stockfish',attendi(g,lambda:'pronto' in motore(g),30),motore(g));g.click('#nav [data-c=impara]');g.wait_for_timeout(600);ok('senza rete ci sono i disegni',not g.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length"))
    H.giu=False;H.finti={'index.html':open(RADICE+'/index.html').read().replace('Versione ','Versione di prova '),'sw.js':open(RADICE+'/sw.js').read().replace("VERSIONE = '","VERSIONE = 'prova-")}
    ricarica(g);g.wait_for_timeout(3000);g.click('#nav [data-c=imposta]');ok('una versione nuova arriva subito','di prova' in T(g,'.firma'),T(g,'.firma'));pulita(g,'impostazioni');g.click('#impind [data-k=maestro]');g.click('#versovoce');g.wait_for_timeout(400);pulita(g,'voce');g.click('#lavoce .chiudi');copie=lambda:g.evaluate("caches.keys().then(k=>k.filter(x=>x.startsWith('64squares-')))");ok('le copie vecchie si tolgono',attendi(g,lambda:len(copie())==1 and 'prova' in copie()[0],25),copie());H.finti={}
    ok('nessun errore',not g.err,g.err);c.close()
    print('una partita finita');c,g=apri(p,{'scacchi':partita(OPERA)});attendi(g,lambda:'pronto' in motore(g),60);g.click('#barra >> text=Com’è andata');ok('l’analisi arriva in fondo',attendi(g,lambda:g.locator('.classi').count(),120));ok('vede il sacrificio di donna','Geniale' in T(g,'.fine'),T(g,'.fine'));pulita(g,'com’è andata')
    g.locator('button:visible',has_text='Riguardala').first.click();g.wait_for_timeout(3000);g.click('#barra [aria-label=Pausa]') if g.locator('#barra [aria-label=Pausa]').count() else None
    for _ in range(40):
        if '16. Db8' in T(g,'#mtesto'):break
        g.click('#barra [aria-label="Mossa successiva"]');g.wait_for_timeout(50)
    g.wait_for_timeout(500);ok('commenta la mossa',len(T(g,'#mtesto'))>60,T(g,'#mtesto'));pulita(g,'commento');g.click('#testa [aria-label=Altro]');g.wait_for_timeout(300);pulita(g,'menu');g.keyboard.press('Escape');g.click('[aria-label=Indietro]:visible');g.wait_for_timeout(300);g.click('[aria-label=Indietro]:visible');g.wait_for_timeout(300);ok('la partita è in archivio','Vinta contro' in T(g,'#pagina'),T(g,'#pagina'));pulita(g,'partite')
    g.click('#nav [data-c=impara]');g.wait_for_timeout(300);n=g.locator('.modi button').count()
    for i in range(n):
        g.locator('.modi button').nth(i).click();g.wait_for_timeout(700);pulita(g,'impara '+str(i+1));g.click('[aria-label=Indietro]:visible') if g.locator('[aria-label=Indietro]:visible').count() else g.click('#nav [data-c=impara]');g.wait_for_timeout(300)
        if not g.locator('.modi button').count() or not g.is_visible('.modi'):g.locator('[aria-label=Indietro]:visible').first.click();g.wait_for_timeout(300)
    ok('nessun errore',not g.err,g.err)
    if MOT=='chromium':
        s=c.new_cdp_session(g);s.send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':5});z=[]
        for x,y in((195,250),(195,560),(100,800)):
            P=lambda k:[{'x':x-k,'y':y,'id':0},{'x':x+k,'y':y,'id':1}];s.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':P(20)})
            for k in range(24,92,4):s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':P(k)});time.sleep(.016)
            s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});g.wait_for_timeout(300);z.append(g.evaluate('visualViewport.scale'))
        ok('con due dita non si zooma',z==[1,1,1],z)
        for su in(47,0):
            s.send('Emulation.setSafeAreaInsetsOverride',{'insets':{'top':su,'topMax':su,'bottom':34,'bottomMax':34}});g.evaluate("dispatchEvent(new Event('resize'))");g.click('#nav [data-c=gioca]') if su else None;g.wait_for_timeout(300);y=g.evaluate("document.querySelector('#testa').getBoundingClientRect().top");ok(f'la testata sta sotto l’ora ({su})',y>=su,y)
    c.close()
fine()
