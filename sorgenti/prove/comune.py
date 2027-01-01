# Quello che serve a tutte le prove: un server che fa come GitHub Pages, un browser che fa da telefono, e il conto di che cosa non va.
# MOTORE=webkit usa il motore di Safari. Serve Playwright per Python.
import json,os,re,sys,tempfile,threading,http.server,time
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
sv=Server(('127.0.0.1',0),H);threading.Thread(target=sv.serve_forever,daemon=True).start();CASA=os.environ.get('CASA') or f'http://localhost:{sv.server_port}/64-Squares/';male=[]
def ok(nome,si,che=''):
    print('  ok ' if si else '  NO ',nome,'' if si else '→ '+str(che)[:300]);si or male.append(nome)
def fine():
    print('TUTTO BENE' if not male else 'DA GUARDARE: '+'; '.join(male));sys.exit(bool(male))
# il motore di Safari per Linux ogni tanto cade quando la rete va via di colpo (è la sua libreria di rete, che sull'iPhone non c'è): si riprova
CADUTA=re.compile('internal error|Blob loading failed')
# l'arbitro vero col database in memoria (server.mjs): dà la porta. Serve @electric-sql/pglite
def arbitro_finto():
    import socket,subprocess,atexit
    k=socket.socket();k.bind(('127.0.0.1',0));porta=k.getsockname()[1];k.close();q=subprocess.Popen(['node',RADICE+'/sorgenti/prove/server.mjs','--ascolta',str(porta)],stdout=subprocess.PIPE,text=True,cwd=RADICE);atexit.register(q.kill);assert 'pronto' in q.stdout.readline(),'l’arbitro in memoria non parte';return porta
def inoltra(r,porta,ip='1.1.1.1'):
    import urllib.request,urllib.error
    q=r.request
    try:
        try:x=urllib.request.build_opener(urllib.request.ProxyHandler({})).open(urllib.request.Request(f'http://127.0.0.1:{porta}'+re.search(r'/functions/v1/\w+',q.url)[0],data=(q.post_data or '').encode() or None,method=q.method,headers={'origin':q.headers.get('origin',''),'x-forwarded-for':ip}),timeout=20)
        except urllib.error.HTTPError as e:x=e
        r.fulfill(status=x.status if hasattr(x,'status') else x.code,headers=dict(x.headers),body=x.read())
    except Exception as e:
        try:r.abort()
        except Exception:pass
# un altro giocatore senza telefono: parla direttamente con l'arbitro in memoria
class Lui:
    def __init__(s,porta,nome='Prova Marco',**x):
        import uuid,secrets
        s.porta=porta;s.io=[str(uuid.uuid4()),secrets.token_hex(32)];s.r=s.fa('profilo',nome=nome,paese='CH',**x)
    def fa(s,fa,/,**x):
        import urllib.request,urllib.error
        q=urllib.request.Request(f'http://127.0.0.1:{s.porta}/functions/v1/gioco',data=json.dumps({'io':s.io,'fa':fa,**x}).encode(),headers={'origin':'http://localhost:1','x-forwarded-for':'2.2.2.2'})
        try:return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(q,timeout=20).read())
        except urllib.error.HTTPError as e:return json.loads(e.read())
# la casa c della scacchiera, e una mossa fatta con due tocchi
casa=lambda g,c:g.locator(f'#bd .q[aria-label^="{c}"]').first
def tocca2(g,u):casa(g,u[:2]).click();casa(g,u[2:4]).click()
# un gruppo delle Impostazioni: maestro, scacchiera, online, account, privacy, app
def gruppo(g,k):g.evaluate("k=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();const b=x=>document.querySelector(x).click();b('#nav [data-c=gioca]');b('#nav [data-c=imposta]');b(`#impind [data-k=${k}]`)}",k);g.wait_for_timeout(250)
# una parte del Profilo: Gioco, Traguardi, Amici
def parte(g,k):g.evaluate("k=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();document.querySelector('#nav [data-c=gioca]').click();document.querySelector('#nav [data-c=profilo]').click();[...document.querySelectorAll('#partiP button')].find(b=>b.textContent===k).click()}",k);g.wait_for_timeout(250)
# un telefono; «dati» sono le cose salvate la volta prima: {'scacchi':{...},'scacchi-partite':[...]}
def apri(p,dati=None,profilo=None,w=390,h=844,scala=2,stockfish=True,avvio='',aspetta=1500,benvenuto=False,rete=False,arbitro=0,args=None,apertura=False):
    # con WebKit quello che passa dal lavoratore (sw.js) non si può fermare qui: senza rete si toglie il proxy, e con l'arbitro in memoria il lavoratore non c'è. Altrimenti una prova finirebbe sul server vero
    c=getattr(p,MOT).launch_persistent_context(profilo or tempfile.mkdtemp(),viewport={'width':w,'height':h},device_scale_factor=scala,locale='it-IT',has_touch=True,is_mobile=True,**({'args':args} if args else {}),**({} if rete else {'env':{k:v for k,v in os.environ.items() if 'proxy' not in k.lower()}}),**({'service_workers':'block'} if arbitro and MOT=='webkit' else {}),**({'proxy':{'server':os.environ['HTTPS_PROXY'],'bypass':'localhost,127.0.0.1'}} if rete and os.environ.get('HTTPS_PROXY') else {}));c.set_default_timeout(9000);g=c.new_page();g.err=[]
    g.on('pageerror',lambda e:g.err.append(str(e)));g.on('console',lambda m:m.type=='error' and not H.giu and not(MOT=='webkit' and CADUTA.search(m.text)) and(stockfish or '/sf/' not in str((m.location or {}).get('url'))) and(rete or 'supabase.co' not in str((m.location or {}).get('url'))) and g.err.append(m.text+' '+str((m.location or {}).get('url'))[-50:]))
    if not stockfish:c.route('**/sf/**',lambda r:r.abort())
    # di solito il server delle partite a distanza non si tocca: lo prova amico.py
    if not rete:c.route(re.compile(r'supabase\.co/'),lambda r:r.abort());c.add_init_script('window.WebSocket=class{constructor(){setTimeout(()=>this.onclose&&this.onclose(),50)}close(){}send(){}}')
    # o si passa da quello in memoria, che fa partire arbitro_finto()
    if arbitro:c.route(re.compile(r'functions/v1/(gioco|giudice)'),lambda r:inoltra(r,arbitro))
    if not benvenuto:c.add_init_script("localStorage.setItem('64squares-benvenuto',1);localStorage.setItem('64squares-casa65',1)")
    # l'apertura e l'annuncio delle novità li prova apertura.py: le altre cominciano con l'app già aperta
    if not apertura:c.add_init_script("sessionStorage.setItem('64squares-aperta','1');localStorage.setItem('64squares-annuncio','\"2027\"')")
    if avvio:c.add_init_script(avvio)
    if dati:c.add_init_script("if(!localStorage.getItem('scacchi')){const d=%s;for(const k in d)localStorage.setItem(k,JSON.stringify(d[k]))}"%json.dumps(dati))
    g.goto(CASA);g.wait_for_timeout(aspetta);return c,g
partita=lambda mosse=[],**altro:{'v':3,'ctx':'gioca','prog':{},'S':{'nv':3,'id':'prova','mosse':mosse,'mode':'2','me':'w','coach':'errori','voce':'motore','note':{},'stile':3,**altro}}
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
