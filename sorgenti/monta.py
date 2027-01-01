# 64 Squares: mette insieme i sorgenti e scrive le due versioni dell'app.   python3 sorgenti/monta.py
#   index.html, manifest.webmanifest e sw.js nella cartella principale: la versione per GitHub, che vive da sola e si installa
#     sul telefono. Niente Claude: in JavaScript la costante FUORI vale vero
#   sorgenti/claude/index.html: la pagina che vive dentro Claude, dove si gioca anche contro Claude, che scrive le spiegazioni e
#     presta la voce. Usa le stesse cartelle img, font, sf e voce, tranne voce/indice.json, che là ha gli indirizzi di Claude
# A ogni versione nuova si cambiano NUMERO e DATA: si leggono in fondo alle Impostazioni.
# Nei file HTML <!--dentro-->…<!--/--> resta solo su Claude, <!--fuori-->…<!--/--> solo su GitHub.
import json,re,os,hashlib,subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
NUMERO,DATA='3.47','1 gennaio 2027'
VERSIONE=f'{NUMERO}, {DATA}'
NOME,CASA='64 Squares','https://blfrlrnz.github.io/64-Squares/'
r=lambda f:open(f,encoding='utf-8').read()
cerca="Gioco degli scacchi in italiano con un maestro che parla. Si gioca contro Claude, contro il computer o in due; le partite finite ripartono da sole dalla prima mossa e vengono commentate mossa per mossa. C'è l'analisi con Stockfish 19, con precisione, tipi di mossa e aperture, e un corso con lezioni, problemi, corsa a tempo e coordinate. In Casa 65 le partite più celebri della storia sono raccontate a voce, mossa per mossa, e ogni giocatore ha il suo dossier. Le aperture raccontano come sono nate, e poi si giocano una mossa alla volta. Ogni partita finita ha un titolo e un disegno preso dal suo momento più importante. Lo stile è Grafite, con pezzi incisi a tratto su una scacchiera di vetro; dall'aspetto si scelgono a parte il colore dei menu e dello sfondo, la scacchiera, il disegno dei pezzi, i caratteri e l'andamento."
dice='Scacchi con un maestro che parla: ti ferma quando sbagli, ti spiega perché e poi rivede con te la partita, mossa per mossa. E si sfidano gli amici, ognuno dal suo telefono.'
QUANTIP=f"{r('problemi.js').count(chr(10))-1+(len(json.load(open('../libro/problemi.json'))['righe']) if os.path.exists('../libro/problemi.json') else 0):,}".replace(',','.')
js=''.join(r(f) for f in ['motore.js','lezioni.js','lezioni2.js','aperture.js','studio.js','studio2.js','problemi.js','storie.js','gente.js','origini.js','varianti.js'])
parti=['racconto.js','base.js','stockfish.js','voce.js','pezzi.js','scena.js','tavola.js','suoni.js','mano.js','orologio.js','gioca.js','analisi.js','impara.js','allenati.js','repertorio.js','casa65.js','grafite.js','aspetto.js','avvio.js']
solofuori=['fuori.js','nativa.js','rete.js','amico.js','banco.js','trova.js','punti.js','coda.js','chat.js','vocali.js','giustizia.js','avvisi.js','ritratto.js','scheda.js','profilo.js','benvenuto.js','account.js','conta.js','traguardi.js','annuncio.js']
app=lambda fuori:''.join(r(f) for f in(parti[:-1]+solofuori+parti[-1:] if fuori else parti)).replace('%QUANTIP%',QUANTIP)
# i file finiscono tutti in un solo script: due funzioni con lo stesso nome si cancellano in silenzio, e vince l'ultima. Dentro un blocco severo, invece, node se ne accorge
def nomidoppi(t):
    g=subprocess.run(['node','-e',"const t=require('fs').readFileSync(0,'utf8');try{new Function('\"use strict\";{'+t+'\\n}')}catch(e){console.log(e.message)}"],input=t,capture_output=True,text=True)
    if g.stdout.strip() or g.returncode:raise SystemExit('Non monto niente: '+(g.stdout.strip() or g.stderr)+' (se dice «already been declared», due file usano lo stesso nome)')
for fuori in(True,False):nomidoppi(js+'\n'+app(fuori))
DIS=dict(bosso='l',porcellana='p',sagome='s',incisi='i',marmo='m',metallo='t',argilla='a',geometrici='g',neon='n',pixel='x',grazie='o',bodoni='b',deco='e')
pz=''.join('[data-pezzi='+s+']{'+''.join(f'--{c}{k}:url(img/{DIS[s]}-{c}{k}.webp);' for c in'wb' for k in'kqrbnp')+'}' if s!='primi' else '[data-pezzi=primi]{'+''.join(f'--{c}{k}:var(--primi-{c}{k});' for c in'wb' for k in'kqrbnp')+'}' for s in [*DIS,'primi'])+''.join(f'.pz.{c}{k}{{background-image:var(--{c}{k})}}' for c in'wb' for k in'kqrbnp')
css=lambda fuori:(r('stile.css')+r('grafite.css')+(r('amico.css')+r('apertura.css')+r('annuncio.css') if fuori else '')+r('colori.css')).replace('/*PEZZI*/',pz)
def taglia(t,fuori):
    via='dentro' if fuori else 'fuori';t=re.sub(rf'<!--{via}-->.*?<!--/-->','',t,flags=re.S)
    return re.sub(r'<!--(dentro|fuori|/)-->','',t).replace('{versione}',VERSIONE).replace('{apertura}',r('apertura.js').strip())
# prima di disegnare qualcosa: l'aspetto scelto l'ultima volta, così la pagina non cambia faccia mentre si apre
via='''try{const d=JSON.parse(localStorage.getItem('scacchi')),a=d&&d.S&&d.S.stile&&d.S.aspetto;if(a&&a.sfondo){const e=document.documentElement.dataset,c=d.ctx||'gioca',t=a.tinta==='auto'?{gioca:'rosso',analisi:'blu',impara:'verde'}[c]||'rosso':a.tinta;e.tavola=!(d.S.stile>2)&&a.sfondo==='grafite'&&a.tavola==='carta'&&a.pezzi==='incisi'?'vetro':a.tavola;if(d.S.stile>1){e.caratteri=!(d.S.stile>3)&&a.caratteri==='stampa'?'classici':a.caratteri;e.andamento=a.andamento}e.tinta=t;if(a.pezzi==='primi')delete e.pezzi;else e.pezzi=a.pezzi;e.panno=a.panno||'verde';e.scena=a.sfondo==='luce'?a.luce:a.sfondo==='mare'?a.mare==='auto'?{gioca:'mattina',analisi:'tramonto',impara:'notte'}[c]||'mattina':a.mare:a.sfondo==='colore'?t:a.sfondo}}catch(e){}'''
nota="Per chi la modifica: lo stile è Grafite (grafite: pagine disegnate, titoli delle partite, tasti tondi); con lui stanno insieme l'aspetto a scelta (scena, pezzi, aspetto) e il maestro senza Claude (racconto). Il blocco «la voce» e la regia gestiscono anche l'altoparlante spento del telefono (chiama, regiaParti, guardia): vanno tenuti insieme. Nella regia ogni scena dà una battuta: testo (vuoto = la mossa si gioca in silenzio), silenzio prima, respiro dopo. Le mosse da mostrare (frecce) non sono più frecce: il blocco «le luci» accende le case dal pezzo all'arrivo, a tempo con la voce. L'ordine: in fondo ci sono quattro posti, Gioca, Partite (ctx analisi), Impara e Impostazioni, e il nome del tasto è il nome della pagina. Tutte le scelte stanno solo nella pagina Impostazioni (sezione #imposta); nei menu ⋯ c'è solo ciò che riguarda la schermata aperta. Nella partita riguardata il quarto tasto (quartoA) sta sempre nello stesso posto. Una cosa nuova si aggiunge in un posto solo."
testa=lambda fuori:f'''<title>{NOME}</title>
'''+(f'''<meta name="description" content="{dice}">
<meta name="theme-color" content="#44494f">
<link rel="manifest" href="manifest.webmanifest">
<link rel="preload" href="font/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="icone/favicon-32.png" sizes="32x32"><link rel="icon" href="icone/favicon.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="icone/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="{NOME}"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:type" content="website"><meta property="og:title" content="{NOME}"><meta property="og:description" content="{dice}"><meta property="og:url" content="{CASA}"><meta property="og:image" content="{CASA}icone/anteprima.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="it_IT"><meta name="twitter:card" content="summary_large_image">''' if fuori else f'''<meta name="claude:search" content="{cerca}">''')
pagina=lambda fuori:f'''<!DOCTYPE html>
<!-- {NOME} {VERSIONE}. {'I sorgenti sono nella cartella sorgenti/, e questo file lo scrive monta.py.' if fuori else 'Per cambiarla si parte sempre dalla versione online: più chat ci lavorano. I sorgenti sono anche su github.com/BLFRLRNZ/64-Squares, cartella sorgenti/, e monta.py ne ricava questa pagina e quella per GitHub.'} {nota} -->
<html lang="it" data-scena="grafite" data-tavola="vetro" data-panno="verde" data-pezzi="incisi" data-tinta="rosso" data-caratteri="classici" data-andamento="monti" data-modo="gioca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
{testa(fuori)}
<script>{via}</script>
<style>
{css(fuori)}</style></head><body>
{taglia(r('corpo.html'),fuori)}<script>
const FUORI={'true' if fuori else 'false'},SITO='{CASA}',NATIVA=FUORI&&!!(self.Capacitor&&self.Capacitor.isNativePlatform&&self.Capacitor.isNativePlatform());
{js}{{
{app(fuori)}}}
</script></body></html>
'''
def scrivi(f,t):
    os.makedirs(os.path.dirname(f) or '.',exist_ok=True);open(f,'w',encoding='utf-8').write(t);return len(t.encode())
print('Claude',scrivi('claude/index.html',pagina(False))//1024,'KB')
# le regole per l'arbitro delle partite a distanza, che gira su Supabase: le stesse dell'app (vedi server/LEGGIMI.md)
scrivi('server/motore.js','// Lo scrive monta.py: sono le regole di sorgenti/motore.js, per l\'arbitro delle partite a distanza.\n'+r('motore.js')+'\n'+re.search(r"const INIZIO='[^']+';",r('lezioni.js')).group(0)+'\nexport{Motore,INIZIO};\n')
# ---- la versione per GitHub: la pagina, il manifesto e il lavoratore che la fa andare senza rete
tutti=lambda d:sorted(os.path.join(q,f)[3:] for q,_,F in os.walk('../'+d) for f in F)
print('GitHub',scrivi('../index.html',pagina(True))//1024,'KB')
scrivi('../manifest.webmanifest',json.dumps(dict(name=NOME,short_name=NOME,description=dice,lang='it',dir='ltr',start_url='./',scope='./',display='standalone',background_color='#000000',theme_color='#44494f',categories=['games','education'],icons=[dict(src='icone/icona-192.png',sizes='192x192',type='image/png'),dict(src='icone/icona-512.png',sizes='512x512',type='image/png'),dict(src='icone/maschera-512.png',sizes='512x512',type='image/png',purpose='maskable')],screenshots=[dict(src=f'icone/schermo-{i}.jpg',sizes='780x1688',type='image/jpeg',form_factor='narrow',label=t) for i,t in((1,'La partita'),(2,'Com’è andata'),(3,'Il commento, mossa per mossa'),(4,'Impara')) if os.path.exists(f'../icone/schermo-{i}.jpg')]),ensure_ascii=False,indent=1)+'\n')
# che cosa tenere sul telefono: tutto tranne Stockfish, i pezzi delle voci, le anteprime e ciò che serve solo prima di installarla
via_=re.compile(r'^(sf/|voce/pezzi/|voce/.*\.(mp3|txt)$|font/.*\.txt$|icone/(schermo|schermate|anteprima|maschera|icona-512))')
F={f:hashlib.sha256(open('../'+f,'rb').read()).hexdigest()[:10] for f in['index.html','manifest.webmanifest',*(f for d in('icone','img','font','voce','libro') for f in tutti(d))] if not via_.search(f)}
# i due componenti dei vocali li scarica solo chi apre una chat
S_={f:hashlib.sha256(open('../'+f,'rb').read()).hexdigest()[:10] for f in tutti('vocali') if f.endswith('.js')}
v=hashlib.sha256(json.dumps([F,S_],sort_keys=True).encode()).hexdigest()[:8]
scrivi('../sw.js',r('sw_modello.js').replace('__VERSIONE__',f'{NUMERO}-{v}').replace('__FILE__',json.dumps(F,separators=(',',':'))).replace('__SE_SERVE__',json.dumps(S_,separators=(',',':'))))
# i nomi di lezioni, storie e aperture per la pagina delle statistiche (statistiche/, che è un'app a parte e non si monta). Serve node; se non c'è, restano quelli di prima
try:print(subprocess.run(['node','nomi.mjs'],check=True,capture_output=True,text=True).stdout.strip())
except Exception as e:print('ATTENZIONE, i nomi per le statistiche non sono aggiornati:',getattr(e,'stderr','') or e)
print('senza rete:',len(F),'file',round(sum(os.path.getsize('../'+k) for k in F)/1e6,1),'MB')
