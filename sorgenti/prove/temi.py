# L'aspetto: un tema cambia sfondo, colori, scacchiera e pezzi, e non sposta niente.   python3 sorgenti/prove/temi.py [tema …] [--telefono --basso --largo --scacchiere]
#   1. nei fogli di stile: ogni sfondo ha tutti i colori, e nessun tema è nominato fuori da colori.css
#   2. le stesse schermate in tutti i temi: ogni cosa sta nello stesso posto, della stessa misura e nello stesso carattere che in Grafite
#   3. ogni scritta e ogni icona si legge, misurata sui punti veri dello sfondo che ha dietro
#   4. la scacchiera è larga quanto lo schermo e ha gli angoli stondati, qualunque sia, anche sui telefoni bassi
from comune import *
import io
import numpy as np
from PIL import Image
TEMI={'grafite':('grafite',{}),**{s:(s,{}) for s in('nero','abisso','bosco','vino','prugna','neve')},'arancio':('colore',{'tinta':'arancio'}),'viola':('colore',{'tinta':'viola'}),'giorno':('luce',{'luce':'giorno'}),'sera':('luce',{'luce':'sera'}),'mattina':('mare',{'mare':'mattina'}),'tramonto':('mare',{'mare':'tramonto'}),'notte':('mare',{'mare':'notte'}),'rosso':('colore',{'tinta':'rosso'}),'blu':('colore',{'tinta':'blu'}),'verde':('colore',{'tinta':'verde'})}
PORTA={'grafite':('vetro','incisi'),'nero':('classica','metallo'),'abisso':('prato','pixel'),'bosco':('classica','argilla'),'vino':('classica','geometrici'),'prugna':('neon','neon'),'neve':('marmo','marmo'),'luce':('legno','bosso'),'mare':('vetro','porcellana'),'colore':('colore','sagome')}
def aspetto(t,**altro):s,v=TEMI[t];return {'sfondo':s,'tavola':PORTA[s][0],'pezzi':PORTA[s][1],'caratteri':'classici','andamento':'monti',**v,**altro}
# il caso e l'ora fermi, così il maestro dice sempre le stesse cose
FERMO="let s_=7;Math.random=()=>(s_=(s_*16807)%2147483647)/2147483647;const D_=Date,n_=D_.UTC(2027,0,15,10);Date=class extends D_{constructor(...a){a.length?super(...a):super(n_)}static now(){return n_}};"
# ---- 1. i fogli di stile
def fogli():
    leggi=lambda f:re.sub(r'/\*.*?\*/','',open(f'{RADICE}/sorgenti/{f}',encoding='utf-8').read(),flags=re.S);col=leggi('colori.css')
    for f in('stile.css','grafite.css','amico.css'):x=re.findall(r'\[data-(?:sfondo|scena|tinta|tavola)\b[^\]]*\]|\[data-s=[^\]]*\]',leggi(f));ok(f+' non nomina nessun tema',not x,x[:4])
    S={}
    for sel,corpo in re.findall(r'([^{}]*\[data-scena=[^{}]*)\{([^{}]*)\}',col.split('@media')[0]):
        for s in re.findall(r'\[data-scena=(\w+)\]',sel):S.setdefault(s,{}).update(re.findall(r'(--[\w-]+):([^;}]*)',corpo))
    nomi=set(S['grafite'])
    for s,(_,_) in TEMI.items():ok('tutti i colori di '+s,nomi<=set(S.get(s,{})),nomi-set(S.get(s,{})))
    usati=set(re.findall(r'var\((--[\w-]+)',leggi('stile.css')+leggi('grafite.css')+leggi('amico.css')))&nomi;ok('nessun colore di troppo',not nomi-usati-{'--vc','--vs','--cvc','--cvs'},nomi-usati)
# ---- 2. dove sta ogni cosa
DOVE="""()=>{const r=[],FUORI='.bd,.presi,.mini,.mbd,#scena,#onda,#aspscelte,script,style,option,optgroup,svg *,#luci,.q,.pz,#impmini,.casa,#ariga';
 for(const e of document.querySelectorAll('body *')){if(e.closest(FUORI)&&!e.matches('.bd'))continue;const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;const c=getComputedStyle(e);if(c.visibility==='hidden')continue;
  r.push([(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&e.className.baseVal===undefined?'.'+[...e.classList].join('.'):''))+' '+(e.children.length?'':e.textContent.trim().slice(0,24)),Math.round(b.left*2)/2,Math.round((b.top+scrollY)*2)/2,Math.round(b.width*2)/2,Math.round(b.height*2)/2,c.fontSize,c.fontFamily.slice(0,14),c.fontWeight,c.borderRadius,c.padding])}return r}"""
def scarto(a,b):
    if len(a)!=len(b):
        A,B={x[0] for x in a},{x[0] for x in b};return f'{len(b)} cose invece di {len(a)}: {sorted(A^B)[:4]}'
    for x,y in zip(a,b):
        if x[0]!=y[0]:return f'{y[0]!r} al posto di {x[0]!r}'
        if any(abs(p-q)>.6 for p,q in zip(x[1:5],y[1:5])) or x[5:]!=y[5:]:return f'{x[0]}: {x[1:]} → {y[1:]}'
# ---- 3. il contrasto: si fotografa la pagina senza le scritte, e si guarda che cosa c'è sotto a ognuna. La cornice di una medaglia non conta: è un disegno intorno a un altro disegno
SCRITTE="""()=>{const r=[],vis=e=>{for(let x=e;x&&x.nodeType===1;x=x.parentElement){const c=getComputedStyle(x);if(c.visibility==='hidden'||c.display==='none'||+c.opacity<.35)return 0}return 1},su=document.querySelector('dialog[open]')||(document.querySelector('#aspetto').hidden?null:document.querySelector('#aspetto'));
 const W=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=W.nextNode()){const t=n.textContent.trim(),e=n.parentElement;if(!t||e.closest('details:not([open])')&&!e.closest('summary')||e.closest('script,style,.q,select,option,.mini,#scena,.pz,#suono')||su&&!su.contains(e)||!vis(e)||e.closest(':disabled'))continue;const q=document.createRange();q.selectNodeContents(n);const c=getComputedStyle(e);
  for(const b of q.getClientRects()){if(b.width<3||b.height<6)continue;const x=b.left+b.width/2,y=b.top+b.height/2;if(x<0||y<0||x>=innerWidth||b.bottom>innerHeight||b.top<0)continue;const h=document.elementFromPoint(x,y);if(!h||!(e.contains(h)||h.contains(e)))continue;r.push({t:t.slice(0,28),x:b.left,y:b.top,w:b.width,h:b.height,c:c.color,s:parseFloat(c.fontSize),g:+c.fontWeight,k:(e.closest('[id]')||{}).id||''})}}
 for(const e of document.querySelectorAll('button svg')){if(su&&!su.contains(e)||!vis(e)||e.closest(':disabled,.mini,.conio'))continue;const b=e.getBoundingClientRect();if(b.width<8||b.top<0||b.bottom>innerHeight||b.left<0||b.right>innerWidth)continue;const h=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);if(!h||!e.parentElement.contains(h))continue;r.push({t:'icona '+(e.parentElement.getAttribute('aria-label')||e.parentElement.textContent),x:b.left,y:b.top,w:b.width,h:b.height,c:getComputedStyle(e).color,s:99,g:400,k:(e.closest('[id]')||{}).id||''})}return r}"""
VELATE="""()=>{if(document.querySelector('dialog[open]')||!document.querySelector('#aspetto').hidden)return 9999;let y=innerHeight;for(const s of['#nav','#barra','#dialogo','.fine .tasti']){const e=document.querySelector(s);if(!e||e.hidden||!e.offsetHeight||s!=='.fine .tasti'&&!document.documentElement.classList.contains('scorre'))continue;const p=getComputedStyle(e).position;if(p==='fixed'||p==='sticky')y=Math.min(y,e.getBoundingClientRect().top-24)}return y}"""
MUTE='*,*::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;transition:none!important;animation:none!important;text-decoration-color:transparent!important}svg *{stroke:transparent!important;fill:transparent!important}'
def luce(a):v=a/255.;v=np.where(v<=.03928,v/12.92,((v+.055)/1.055)**2.4);return v[...,0]*.2126+v[...,1]*.7152+v[...,2]*.0722
def leggibile(g):
    R=g.evaluate(SCRITTE);lim=g.evaluate(VELATE);st=g.add_style_tag(content=MUTE);g.wait_for_timeout(70);im=np.asarray(Image.open(io.BytesIO(g.screenshot())).convert('RGB')).astype(float);st.evaluate('e=>e.remove()');f=im.shape[1]/g.viewport_size['width'];brutti=[];n=0
    for r in R:
        if r['y']+r['h']>lim and r['k'] not in('nav','barra','dialogo','domanda','chiedi','spunti','chiudi') and not r['t'].startswith(('Riguardala','Rigioca')):continue
        m=[float(x) for x in re.findall(r'[\d.]+',r['c'])];al=m[3] if len(m)>3 else 1;b=im[int(r['y']*f):int((r['y']+r['h'])*f),int(r['x']*f):int((r['x']+r['w'])*f)]
        if not b.size:continue
        n+=1;A,B=luce(np.array(m[:3])*al+b*(1-al)),luce(b);v=float(np.percentile((np.maximum(A,B)+.05)/(np.minimum(A,B)+.05),8));serve=3 if r['s']>=24 or r['s']>=18.5 and r['g']>=600 else 4.5
        if v<serve:brutti.append(f"«{r['t']}» {v:.1f} invece di {serve}")
    return n,brutti
# un profilo, due amici e tre partite a distanza ferme: una col tempo che corre, una sfida mia in attesa, una di un altro
ORA=1800007200000
def lontano(id,**k):return {'id':f'{id}0000000-0000-4000-8000-000000000000','v':3,'stato':'gioca','me':'w','mia':True,'codice':'','salone':'x','scelta':'w','diretta':False,'lui':{'id':'a1','nome':'Bruno Verdi','paese':'CH','foto':0},'mosse':'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5','n':6,'base':600,'inc':5,'tw':512000,'tb':433000,'da':0,'patta':'','ris':'','motivo':'','seguito':'','nata':ORA,'finita':None,'t0':ORA,'invio':None,**k}
# due vocali già arrivati, uno da ascoltare e uno mio, messi nell'archivio della chat
VOCALI="""()=>new Promise(si=>{const r=indexedDB.open('64squares-chat',1);r.onsuccess=()=>{const d=r.result,t=d.transaction('messaggi','readwrite'),s=t.objectStore('messaggi');[false,true].forEach((mia,i)=>s.put({id:901+i,con:'a1',mia,testo:'Messaggio vocale (0:07)',voce:{s:7,o:'2579cfjnqtwzxvurojgfcfjmpswzyvsplifda975'},quando:Date.now()+i,letto:true}));t.oncomplete=()=>{d.close();document.dispatchEvent(new Event('visibilitychange'));si()}}})"""
RETE={'64squares-io':{'nome':'Anna Rossi','paese':'IT','foto':'','dal':'2027-01-01T00:00:00Z','id':'b1','seg':'x','campana':'io-x'},'64squares-amici':[{'id':'a1','nome':'Bruno Verdi','paese':'CH','foto':0,'vinte':3,'perse':1,'patte':2,'ultima':ORA},{'id':'a2','nome':'Carla','paese':'','foto':0,'vinte':0,'perse':0,'patte':0,'ultima':ORA}],
 '64squares-partite':[lontano(1),lontano(2,stato='attesa',me='',codice='K7F3QP',lui=None,mosse='',n=0),lontano(3,stato='attesa',me='',mia=False,diretta=True,scelta='b',lui={'id':'a2','nome':'Carla','paese':'','foto':0},mosse='',n=0),lontano(4,stato='finita',ris='1-0',motivo='matto',base=0,mosse='e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7',n=7,finita=ORA)],'scacchi-vizi':{'a':{'messa':2},'b':{'messa':1},'c':{'forchetta':1}}}
def distanza(g,vedi):
    ferma=lambda ms=420:g.wait_for_timeout(ms);giu=lambda y:(g.evaluate(f'app.scrollTo(0,{y})'),ferma(250));N=lambda c:(g.click(f'#nav [data-c={c}]'),ferma())
    g.click('#aspok');ferma(500);N('profilo');vedi('profilo');giu(9999);vedi('profilo, in fondo');parte(g,'Traguardi');ferma();vedi('i traguardi');giu(700);vedi('il calendario');giu(9999);vedi('le medaglie');parte(g,'Amici');ferma();vedi('gli amici');g.locator('.modulo .panna',has_text='Sfida').first.click();ferma();vedi('sfida un amico');giu(9999);vedi('sfida un amico, in fondo');giu(0);N('analisi');vedi('partite in corso')
    for i,s in enumerate(('la partita a distanza','aspetto un amico','un amico mi sfida')):
        N('analisi');g.locator('.incorso .partita').nth(i).click();ferma();vedi(s)
        if not i:
            g.click('#barra >> text=Patta');ferma();vedi('una conferma');g.click('#conferma .testo');ferma(200);g.locator('.mosse button:visible').nth(2).click();ferma();vedi('una mossa di prima')
    g.evaluate("localStorage.setItem('64squares-aperta',JSON.stringify('40000000-0000-4000-8000-000000000000'))");g.reload();ferma(1200);vedi('la partita a distanza finita')
    parte(g,'Amici');g.locator('.amico_').first.click();ferma(600);vedi('la chat');g.click('#postaf button >> nth=0');ferma(700);vedi('un messaggio non partito');g.evaluate(VOCALI);ferma(500);vedi('i vocali')
    seg=lambda t,nome:(g.locator('#segnc button',has_text=t).click(),ferma(300),vedi(nome));g.click('#postaaltro');ferma(200);g.locator('#voci button',has_text='Segnala').click();ferma();vedi('segnalare qualcuno');seg('Offese','che cosa mandare');g.locator('#segnc button',has_text='Cambia motivo').click();seg('Riguarda un minore','mandare tutta la chat');g.locator('#segnc button',has_text='Cambia motivo').click();seg('Leggi le regole','le regole');g.locator('#segnc button',has_text='Va bene').click();ferma(200);g.click('#postasu')
def primavolta(g,vedi):
    vedi('benvenuto');g.click('#benvenuto .pieno');g.wait_for_timeout(400);g.click('#benvenuto .sceglie >> nth=1');g.wait_for_timeout(400);vedi('scegli la voce');g.click('#benvenuto .piede_ .testo');g.wait_for_timeout(400);g.fill('#nomeio','Anna');vedi('chi sei');g.click('#benvenuto .pieno');g.wait_for_timeout(500);vedi('Casa 65 nel benvenuto')
# ---- le schermate, una dopo l'altra
def giro(g,vedi):
    ferma=lambda ms=420:g.wait_for_timeout(ms);giu=lambda y:(g.evaluate(f'app.scrollTo(0,{y})'),ferma(250));N=lambda c:(g.click(f'#nav [data-c={c}]'),ferma())
    vedi('gioca');g.click('.nome');ferma();vedi('nuova partita');g.keyboard.press('Escape');ferma(150);g.click('#testa [aria-label=Altro]');ferma();vedi('menu');g.keyboard.press('Escape');ferma(150)
    N('analisi');vedi('partite');g.locator('.prima').click();ferma(700);vedi('com’è andata');giu(420);vedi('com’è andata, più giù');giu(9999);vedi('com’è andata, in fondo');giu(0);g.locator('button:visible',has_text='Riguardala').first.click();attendi(g,lambda:g.locator('#barra [aria-label=Pausa],#barra .gira').count(),5);ferma(500)
    if g.locator('#barra [aria-label=Pausa]').count():g.click('#barra [aria-label=Pausa]')
    for _ in range(18):g.click('#barra [aria-label="Mossa successiva"]')
    ferma(900);vedi('commento',False);g.click('#testa [aria-label=Altro]');ferma();g.locator('#voci button',has_text='Analisi del motore').click();ferma(900);vedi('analisi del motore',False)
    while not g.is_visible('#nav'):g.locator('[aria-label=Indietro]:visible').first.click();ferma(250)
    N('impara');vedi('impara');giu(9999);vedi('impara, in fondo');giu(0)
    for x in('Lezioni','Aperture','Coordinate','Problemi'):
        g.locator('.modi button',has_text=x).first.click();ferma(600);vedi(x.lower())
        if x=='Lezioni':giu(9999);vedi('lezioni, in fondo');giu(0);g.locator('#pagina .riga:visible').first.click();ferma(700);vedi('una lezione');g.locator('[aria-label=Indietro]:visible').first.click();ferma(300)
        while not g.locator('.modi button',has_text='Corsa a tempo').count():g.locator('[aria-label=Indietro]:visible').first.click();ferma(300)
    N('imposta');vedi('impostazioni');giu(9999);vedi('impostazioni, in fondo');giu(0)
    for k in('scacchiera','online','account','privacy','app','maestro'):g.click(f'#impind [data-k={k}]');ferma(350);vedi('impostazioni: '+k);k!='maestro' and(g.click('#impsu'),ferma(150))
    g.click('#versovoce');ferma(600);vedi('la voce');g.click('#lavoce .chiudi');ferma(200);g.click('#impsu');ferma(150);g.click('#versoaspetto');ferma(900);vedi('aspetto')
if __name__=='__main__':
    quali=[x for x in sys.argv[1:] if x in TEMI] or list(TEMI);solo=[x[2:] for x in sys.argv[1:] if x.startswith('--')];print('i fogli di stile');fogli()
    with sync_playwright() as p:
        # una partita finita, con la sua analisi: la fa il motore di riserva, che dà sempre le stesse risposte
        c,g=apri(p,{'scacchi':partita(OPERA)},stockfish=False,avvio=FERMO);g.click('#barra >> text=Com’è andata');ok('la partita di prova è analizzata',attendi(g,lambda:g.locator('.classi').count(),120));g.wait_for_timeout(800);ARCH=json.loads(g.evaluate("localStorage.getItem('scacchi-partite')"));c.close()
        for nome,w,h in(('telefono',390,844),('telefono basso',360,620),('schermo largo',1280,800)):
            if solo and nome.split()[-1] not in solo:continue
            print(nome,f'{w}×{h}',MOT);base={}
            for t in(['grafite'] if 'grafite' not in quali else [])+quali:
                c,g=apri(p,{'scacchi':partita(aspetto=aspetto(t)),'scacchi-partite':ARCH,**RETE},w=w,h=h,stockfish=False,avvio=FERMO,scala=1);spostate=[];illeggibili=[];n=0
                def vedi(s,fermo=True):
                    global n
                    if fermo:
                        x=g.evaluate(DOVE)
                        if t=='grafite':base[s]=x
                        else:
                            d=scarto(base[s],x)
                            if d:spostate.append(s+': '+d)
                    k,b=leggibile(g);n+=k;illeggibili.extend(s+': '+x for x in b)
                giro(g,vedi);distanza(g,vedi);c.close();c,g_=apri(p,{'scacchi':partita(aspetto=aspetto(t))},w=w,h=h,stockfish=False,avvio=FERMO,scala=1,benvenuto=True);g_.err+=g.err;g=g_;primavolta(g,vedi)
                if t!='grafite':ok(f'{t}: niente si sposta',not spostate,' ; '.join(spostate[:3]))
                ok(f'{t}: si legge tutto ({n} fra scritte e icone)',not illeggibili,' ; '.join(illeggibili[:6]));ok(f'{t}: nessun errore',not g.err,g.err);c.close()
        if solo and 'scacchiere' not in solo:c=0;fine()
        print('le scacchiere')
        LATO="(()=>{const b=document.querySelector('#bd').getBoundingClientRect(),c=getComputedStyle(document.querySelector('#bd'));return[Math.round(b.width),Math.round(b.height),c.borderTopLeftRadius,c.borderBottomRightRadius,document.documentElement.scrollWidth]})()"
        for w,h in((390,844),(390,664),(375,647),(360,640),(412,785),(430,839)):
            for tav,pez in(('carta','incisi'),('legno','bosso'),('vetro','porcellana'),('colore','sagome'),('classica','metallo'),('marmo','marmo'),('neon','neon'),('prato','pixel')):
                c,g=apri(p,{'scacchi':partita(aspetto=aspetto('grafite',tavola=tav,pezzi=pez),barra=True),'scacchi-partite':ARCH},w=w,h=h,stockfish=False,scala=1,aspetta=700);x=[g.evaluate(LATO)];g.click('#nav [data-c=impara]');g.locator('.invito .pieno').click();g.wait_for_timeout(300);x.append(g.evaluate(LATO))
                ok(f'{tav} su {w}×{h}: larga quanto lo schermo, angoli stondati',all(y==[w,w,'14px','14px',w] for y in x),x);c.close()
    fine()
