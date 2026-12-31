# Gira l'app per intero con un browser vero, servita come su GitHub Pages.   python3 sorgenti/prove/giro.py
# MOTORE=webkit usa il motore di Safari. Serve Playwright per Python.
import json,os,re,shutil,sys,tempfile,threading,http.server,time
from playwright.sync_api import sync_playwright
RADICE=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));MOT=os.environ.get('MOTORE','chromium')
OPERA='e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8'.split()
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1';giu=False;lento=0;finti={};extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.webmanifest':'application/manifest+json','.wasm':'application/wasm','.webp':'image/webp','.woff2':'font/woff2','.js':'text/javascript'}
    def log_message(s,*a):pass
    def translate_path(s,p):p=p.split('?')[0];return RADICE+p[11:] if p.startswith('/64-Squares/') else RADICE+'/__no__'
    def do_GET(s):
        if H.giu:s.close_connection=True;s.connection.close();return
        time.sleep(H.lento);f=s.path.split('?')[0].rsplit('/',1)[1] or 'index.html'
        try:
            if f in H.finti:b=H.finti[f].encode();s.send_response(200);s.send_header('Content-Type',s.guess_type(f));s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b);return
            super().do_GET()
        except(BrokenPipeError,ConnectionResetError):pass
class Server(http.server.ThreadingHTTPServer):
    daemon_threads=True
    def handle_error(s,*a):pass
sv=Server(('127.0.0.1',0),H);threading.Thread(target=sv.serve_forever,daemon=True).start();CASA=f'http://localhost:{sv.server_port}/64-Squares/';male=[]
def ok(nome,si,che=''):
    print('  ok ' if si else '  NO ',nome,'' if si else '→ '+str(che)[:300]);si or male.append(nome)
def apri(p,mosse=None,profilo=None,w=390,h=844):
    c=getattr(p,MOT).launch_persistent_context(profilo or tempfile.mkdtemp(),viewport={'width':w,'height':h},device_scale_factor=2,locale='it-IT',has_touch=True,is_mobile=True);c.set_default_timeout(9000);g=c.new_page();g.err=[]
    g.on('pageerror',lambda e:g.err.append(str(e)));g.on('console',lambda m:m.type=='error' and not H.giu and not(MOT=='webkit' and CADUTA.search(m.text)) and g.err.append(m.text+' '+str((m.location or {}).get('url'))[-50:]))
    if mosse:c.add_init_script("if(!localStorage.getItem('scacchi'))localStorage.setItem('scacchi',JSON.stringify({v:3,ctx:'gioca',prog:{},S:{nv:3,id:'prova',mosse:%s,mode:'2',me:'w',coach:'errori',voce:'motore',note:{},stile:1}}))"%json.dumps(mosse))
    g.goto(CASA);g.wait_for_timeout(1500);return c,g
# il motore di Safari per Linux ogni tanto cade quando la rete va via di colpo (è la sua libreria di rete, che sull'iPhone non c'è): si riprova
CADUTA=re.compile('internal error|Blob loading failed')
def ricarica(g):
    for volta in range(4):
        try:return g.reload()
        except Exception as e:
            if MOT!='webkit' or volta==3 or not CADUTA.search(str(e)):raise
            g.wait_for_timeout(300)
T=lambda g,s:g.inner_text(s).replace('\n',' | ').replace('\u00a0',' ')
def attendi(g,f,s=60):
    t=time.time()
    while time.time()-t<s:
        if f():return True
        g.wait_for_timeout(250)
    return False
motore=lambda g:g.evaluate("document.querySelector('#sfstato').textContent")
# niente che nomini Claude, neppure nelle parti nascoste
CERCA="""()=>{const r=[],w=document.createTreeWalker(document.body,5);while(w.nextNode()){const n=w.currentNode,s=n.nodeType===3?(/SCRIPT|STYLE/.test(n.parentNode.tagName)?'':n.data):[...n.attributes].map(a=>a.value).join(' ');if(/claude|sonnet|opus|haiku/i.test(s))r.push(s.trim().slice(0,80))}return r}"""
def pulita(g,dove):x=g.evaluate(CERCA);ok('niente Claude: '+dove,not x,x)
with sync_playwright() as p:
    print('una partita nuova,',MOT);d=tempfile.mkdtemp();c,g=apri(p,profilo=d)
    ok('Stockfish completo parte',attendi(g,lambda:'19 completo è pronto' in motore(g),90),motore(g));pulita(g,'gioca')
    g.click('#bd [aria-label^=e2]');g.click('#bd [aria-label^=e4]');ok('il computer risponde',attendi(g,lambda:len(re.findall(r'\S+',T(g,'.mosse')))>1,15),T(g,'.mosse'))
    g.click('#barra >> text=Un indizio');ok('dà un indizio',attendi(g,lambda:'Guarda bene' in T(g,'#mtesto') or len(T(g,'#mtesto'))>30,15),T(g,'#mtesto'));g.click('.nome');g.wait_for_timeout(300);pulita(g,'nuova partita');g.keyboard.press('Escape')
    mosse=T(g,'.mosse');g.evaluate("navigator.serviceWorker.ready.then(()=>1)");g.wait_for_timeout(1500);H.giu=True;ricarica(g);g.wait_for_timeout(2500)
    ok('senza rete si riapre con la stessa partita',T(g,'.mosse')==mosse,T(g,'.mosse'));ok('senza rete parte anche Stockfish',attendi(g,lambda:'pronto' in motore(g),30),motore(g));g.click('#nav [data-c=impara]');g.wait_for_timeout(600);ok('senza rete ci sono i disegni',not g.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length"))
    H.giu=False;H.finti={'index.html':open(RADICE+'/index.html').read().replace('Versione ','Versione di prova '),'sw.js':open(RADICE+'/sw.js').read().replace("VERSIONE = '","VERSIONE = 'prova-")}
    ricarica(g);g.wait_for_timeout(3000);g.click('#nav [data-c=imposta]');ok('una versione nuova arriva subito','di prova' in T(g,'.firma'),T(g,'.firma'));pulita(g,'impostazioni');g.click('#versovoce');g.wait_for_timeout(400);pulita(g,'voce');g.click('#lavoce .chiudi');copie=lambda:g.evaluate("caches.keys().then(k=>k.filter(x=>x.startsWith('64squares-')))");ok('le copie vecchie si tolgono',attendi(g,lambda:len(copie())==1 and 'prova' in copie()[0],25),copie());H.finti={}
    ok('nessun errore',not g.err,g.err);c.close()
    print('una partita finita');c,g=apri(p,OPERA);attendi(g,lambda:'pronto' in motore(g),60);g.click('#barra >> text=Com’è andata');ok('l’analisi arriva in fondo',attendi(g,lambda:g.locator('.classi').count(),120));ok('vede il sacrificio di donna','Geniale' in T(g,'.fine'),T(g,'.fine'));pulita(g,'com’è andata')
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
print('TUTTO BENE' if not male else 'DA GUARDARE: '+'; '.join(male));sys.exit(bool(male))
