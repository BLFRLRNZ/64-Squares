# I traguardi del Profilo: le medaglie, il calendario e l'obiettivo della settimana, spostando avanti l'orologio del telefono.   python3 sorgenti/prove/traguardi.py
# Le partite sono quelle di maestro.json, già analizzate, più qualcuna corta scritta apposta. Il server non c'entra
from comune import *
FINE_='hot&&hot.ready?hot.ready(start)';H.finti['index.html']=open(RADICE+'/index.html',encoding='utf-8').read().replace(FINE_,'window.__e=s=>eval(s);'+FINE_)
OROLOGIO="const D_=Date,sp_=()=>+localStorage.getItem('__sposta')||0;Date=class extends D_{constructor(...a){a.length?super(...a):super(D_.now()+sp_())}static now(){return D_.now()+sp_()}};"
# quello che l'app direbbe in cima allo schermo, in fila
SPIA="(()=>{Trag.prova=1;const o=notiziaR;window.__n=[];notiziaR=(...a)=>{if(a[0])window.__n.push(a[0]);o(...a)};const s=$('sfbarra');s.style.display='none'})()"
VERE=json.load(open(RADICE+'/sorgenti/prove/maestro.json',encoding='utf-8'))
def telefono(p,dati=None,w=390,h=844):
    c,g=apri(p,{'scacchi':partita([]),'64squares-io':{'nome':'Anna','paese':'IT','foto':''},**(dati or {})},w=w,h=h,avvio=OROLOGIO,stockfish=False);g.wait_for_function('!!window.__e',timeout=20000);E=lambda s:g.evaluate('s=>__e(s)',s);E(SPIA);return c,g,E
def vera(i,me=None,**x):
    q=VERE[i];n=q['note'];return {'id':f'v{i}','d':'2026-12-20T18:00:00.000Z','mosse':q['mosse'],'me':me or q['me'],'mode':'2','ris':q['ris'],'note':n if isinstance(n,dict) else {str(k):v for k,v in enumerate(n)},'val':q['val'],'nv':4,'mot':'completo','comm':{},'prec':{'w':70,'b':70},'ap':'',**x}
avanti=lambda E,minuti:E(f"localStorage.setItem('__sposta',(+localStorage.getItem('__sposta')||0)+{minuti}*6e4)")
quante=0
def finita(E,g):
    global quante;quante+=1;avanti(E,3);E("(()=>{const g=%s;g.d=new Date().toISOString();salvaPartita(g)})()"%json.dumps({**g,'id':f'n{quante}'}))
# aspetta che i conti siano fatti e fa scorrere gli avvisi
def detto(g,E):
    g.wait_for_timeout(2100)
    for _ in range(20):
        if not E("Detti.length+traC") and E("$('notizia').hidden"):break
        E("$('notizia').hidden=true");g.wait_for_timeout(1150)
    return E("window.__n.splice(0)")
CORTE=[('il matto del barbiere','w','e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7','1-0','lampo'),
 ('matto di pedone col bianco','w','c2c3 e7e6 d1b3 e8e7 g2g4 e7d6 g1h3 d6e5 f2f4 e5e4 d2d3','1-0','lampo pedone'),
 ('matto di pedone col nero','b','e2e3 a7a5 e1e2 c7c5 e2f3 g7g5 f3e4 d7d5 e4e5 f7f6','0-1','lampo pedone'),
 ('matto affogato col nero','b','e2e4 e7e5 g1f3 b8c6 f1c4 c6d4 f3e5 d8g5 e5f7 g5g2 h1f1 g2e4 c4e2 d4f3','0-1','affogato lampo'),
 ('matto affogato col bianco','w','e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 b8d7 d1e2 g8f6 e4d6','1-0','affogato lampo'),
 ('chi lo prende non vince niente','b','e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7','1-0',''),
 ('en passant e promozione a cavallo','w','e2e4 a7a6 e4e5 d7d5 e5d6 a6a5 d6c7 a5a4 c7b8n','1-0','modesto promosso varco'),
 ('en passant dell’altro','b','e2e4 a7a6 e4e5 d7d5 e5d6 a6a5 d6c7 a5a4 c7b8n','1-0',''),
 ('arrocco lungo, e poi vinta','w','d2d4 d7d5 b1c3 b8c6 c1f4 a7a6 d1d2 a6a5 e1c1 a5a4','1-0','lungo'),
 ('arrocco lungo, ma persa','w','d2d4 d7d5 b1c3 b8c6 c1f4 a7a6 d1d2 a6a5 e1c1 a5a4','0-1','')]
if __name__=='__main__':
    with sync_playwright() as p:
        c,g,E=telefono(p);print('le imprese')
        quali=lambda q:' '.join(sorted(E("(()=>{const g=%s,pp=M.partita(INIZIO,g.mosse),s=g.mosse.length>=10?stileT(g,pp):null,i=impreseDi(g,pp,s);return POSTI_I.filter((k,j)=>i>>j&1)})()"%json.dumps(q))))
        for t,me,ms,ris,che in CORTE:x=quali({'id':'x','d':'','mosse':ms.split(),'me':me,'mode':'2','ris':ris,'note':{},'comm':{},'ap':''});ok(t,x==che,x)
        ok('contro una persona','persona' in quali({'id':'x','d':'','mosse':CORTE[0][2].split(),'me':'w','mode':'amico','ris':'1-0','note':{},'comm':{},'ap':''}));x=vera(0);n=next(k for k in range(0 if x['me']=='w' else 1,len(x['mosse']),2));x['note']={**x['note'],str(n):{**x['note'].get(str(n),{}),'v':'geniale'}};ok('la mossa geniale','genio' in quali(x))
        v=vera(0,me='w',ris='1-0');v['val']=[*v['val'][:12],*[-90]*4,*v['val'][16:]];ok('la rimonta','rimonta' in quali(v) and 'rimonta' not in quali({**v,'ris':'0-1'}),quali(v))
        print('chi comincia');g.wait_for_timeout(4500);a=detto(g,E);ok('niente medaglie, e un obiettivo facile',a==[] and E("Trag.o.id")=='gioca' and E("Object.keys(Trag.m).length")==0,[a,E("JSON.stringify(Trag)")])
        for k in range(3):finita(E,vera(k,ris='0-1' if VERE[k]['me']=='w' else '1-0'));a=detto(g,E);ok(f'partita {k+1}',any(('«Fammi vedere»: una su tre','«Fammi vedere»: due su tre','Obiettivo raggiunto: «Fammi vedere»')[k]==x for x in a),a)
        ok('e con l’obiettivo arriva una medaglia',any(x=='Nuova medaglia: «Obiettivi»' for x in a),a);parte(g,'Traguardi');ok('la pagina lo dice','Fatto!' in T(g,'.meta_') and g.locator('.passi_ .fatto_').count()==3,T(g,'.meta_'));ok('la medaglia nuova ha un segno',g.locator('.nuova_').count()==1);ok('sul calendario, oggi c’è un cavallo',g.locator('.giorni_ .oggi_ .pz.wn').count()==1 and 'Oggi: tre partite.'==T(g,'.giorni_ + p'),T(g,'.giorni_ + p'));g.screenshot(path='/tmp/tg1.png')
        avanti(E,3);g.click('.meta_ .pieno');g.wait_for_timeout(300);ok('se ne può avere subito un altro','Fatto!' not in T(g,'.meta_') and 'Quello di prima l’hai raggiunto.' in T(g,'.meta_'),T(g,'.meta_'));parte(g,'Gioco');parte(g,'Traguardi');ok('e il segno se ne va',g.locator('.nuova_').count()==0)
        print('una settimana');avanti(E,3);E("(Trag.o={id:'arrocco',da:minutiT(),q:3},serbaT(),tutto())")
        ar=lambda i:E("(()=>{const g=%s,s=stileT(g,M.partita(INIZIO,g.mosse));return s.ar>0&&s.ar<=10})()"%json.dumps(vera(i)));con=next(i for i in range(3,49) if ar(i));senza=next(i for i in range(3,49) if not ar(i));detto(g,E)
        finita(E,vera(senza));a=detto(g,E);ok('una partita senza arrocco non conta',not any('sicuro' in x for x in a) and E("contaM(Trag.o)")==0,a);finita(E,vera(con));a=detto(g,E);ok('una con l’arrocco sì',any(x=='«Il re al sicuro»: una su tre' for x in a),a)
        g.click('.meta_ .tenue');g.wait_for_timeout(300);ok('cambiarlo a metà chiede conferma','una su tre' in T(g,'#conferma'),T(g,'#conferma'));g.click('#conferma .chiudi');E("nuova('w')");s1=E("C.gioca.N.x");E("nuova('w')");s2=E("C.gioca.N.x");ok('il maestro lo ricorda una volta al giorno','arrocca entro la decima mossa. Sei a una su tre.' in s1 and 'obiettivo' not in s2,[s1,s2])
        avanti(E,7*1440);E("controllaT()");detto(g,E);ok('il settimo giorno vale ancora',E("Trag.o.id")=='arrocco' and E("restanoG(Trag.o)")==0);avanti(E,1440);E("controllaT()");a=detto(g,E);ok('l’ottavo è finita, e dice com’è andata',any(x.startswith('La settimana è finita: «Il re al sicuro», una su tre') for x in a) and E("Trag.o.id")!='arrocco',a);parte(g,'Traguardi');ok('anche nella pagina','Quello di prima si è fermato a una su tre.' in T(g,'.meta_'),T(g,'.meta_'));g.screenshot(path='/tmp/tg2.png')
        print('quello che si studia');prima=E("JSON.stringify(Trag.g[oggi()]||null)");E("(ctx='impara',apriProb('prob',{tema:'m1'}))");g.wait_for_timeout(900);u=E("Z.q.s[0]");tocca2(g,u);g.wait_for_timeout(400);E("(apri(TUTTE[0].id),L.k=L.l.p.length-1,completa('Fatto.'))");g.wait_for_timeout(300);E("apriAnalisi([...ARCH.values()][0],{play:true})");g.wait_for_timeout(1500);E("(regiaFerma(),zittaVoce())");parte(g,'Traguardi');ok('un problema, una lezione e una partita riguardata: un pedone sul calendario',prima=='null' and g.locator('.giorni_ .oggi_ .pz.wp').count()==1 and T(g,'.giorni_ + p')=='Oggi: una partita riguardata, una lezione e un problema.',[prima,T(g,'.giorni_ + p')])
        ok('più indietro non c’è niente da vedere',g.locator('.mese_ button').first.is_disabled());E("(Trag.g[oggi()-50]={l:1},tutto())");g.locator('.mese_ button').first.click();g.wait_for_timeout(200);ok('le settimane prima',g.locator('.giorni_ .pz').count()==1 and 'Un giorno in quelle cinque settimane.' in T(g,'#pagina'),T(g,'#pagina')[:500]);g.locator('.giorni_ button:has(.pz)').click();ok('un giorno toccato dice che cosa si è fatto',T(g,'.giorni_ + p').endswith(': una lezione.'),T(g,'.giorni_ + p'));g.locator('.mese_ button').last.click()
        E("apriMedT('vinte')");g.wait_for_timeout(300);ok('una medaglia si apre, e dice che cosa serve',re.search(r'vinci \d+ partite',T(g,'#medc')) is not None,T(g,'#medc'));g.click('#medaglia .chiudi')
        print('due telefoni');c2,g2,E2=telefono(p);E2("(Trag.g[oggi()-3]={l:2},Trag.g[oggi()]={p:4},Trag.m.genio=[1,20000],Trag.m.obiettivi=[2,20001],Trag.f=[['donna',29000000,1,3]],serbaT())");E2("vuotaZ(%s,true)"%E("JSON.stringify(riempiZ())"));E("vuotaZ(%s,true)"%E2("JSON.stringify(riempiZ())"));a,b=(json.loads(k("JSON.stringify(tragZ())")) for k in(E,E2));ok('arrivano allo stesso punto',a==b,[a,b]);ok('senza perdere niente',a['m']['genio']==[1,20000] and a['m']['obiettivi'][0]==2 and len(a['f'])==3,a)
        E2("svuotaC()");ok('uscendo dall’account non resta niente',E2("JSON.stringify(tragZ())")=='{"g":{},"m":{},"o":null,"f":[],"r":[],"via":0}',E2("JSON.stringify(tragZ())"));ok('nessun errore',not g.err+g2.err,g.err+g2.err);c.close();c2.close()
        print('chi gioca già da un po’');P_=[vera(i,id=f'p{i}',d=time.strftime('%Y-%m-%dT%H:%M:00.000Z',time.gmtime(time.time()-(20-i)*86400))) for i in range(20)];c,g,E=telefono(p,{'scacchi-partite':P_});g.wait_for_timeout(5600);a=detto(g,E);ok('le medaglie già meritate si dicono una volta sola',len(a)==1 and re.match(r'Hai già \w+ medagli[ae]$',a[0]) is not None,a);ricarica(g);g.wait_for_function('!!window.__e',timeout=20000);E(SPIA);g.wait_for_timeout(5600);a=detto(g,E);ok('riaprendo non si ripetono',a==[],a)
        for x,y in((390,844),(360,640)):
            g.set_viewport_size({'width':x,'height':y})
            for k in('Gioco','Traguardi','Amici'):parte(g,k);ok(f'{k} su {x}×{y}: niente esce dallo schermo',g.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#pagina *')].every(e=>{const r=e.getBoundingClientRect();return !r.width||getComputedStyle(e).position==='absolute'||r.right<=innerWidth+1})"))
        ok('nessun errore',not g.err,g.err);c.close()
    fine()
