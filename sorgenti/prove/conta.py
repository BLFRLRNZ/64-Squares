# I conti per le statistiche, visti dal telefono: che cosa si conta, quando parte, e che chi non vuole non sia contato.   python3 sorgenti/prove/conta.py
# L'app crede di essere su GitHub, ma i file sono quelli di qui e il server è finto: non arriva niente alle statistiche vere. Il server lo prova conti.mjs.
from comune import *
import mimetypes,datetime
GH='https://blfrlrnz.github.io/64-Squares/';NASCONDI="s=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>s});document.dispatchEvent(new Event('visibilitychange'))}"
def telefono(p,dati={},robot=False):
    c=getattr(p,MOT).launch_persistent_context(tempfile.mkdtemp(),viewport={'width':390,'height':844},device_scale_factor=2,locale='it-IT',timezone_id='Europe/Rome',has_touch=True,is_mobile=True,service_workers='block');c.set_default_timeout(9000);c.arrivi=[];c.risposta={'fatto':True}
    def pagina(r):
        f=RADICE+'/'+(r.request.url[len(GH):].split('?')[0].split('#')[0] or 'index.html')
        r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream') if os.path.isfile(f) and '/sf/' not in f else r.abort()
    def conti(r):
        c.arrivi.append(json.loads(r.request.post_data));r.fulfill(json=c.risposta) if c.risposta else r.abort()
    c.route(re.compile('supabase'),lambda r:r.abort());c.route(re.compile('functions/v1/conti'),conti);c.route(GH+'**',pagina)
    c.add_init_script(('' if robot else "Object.defineProperty(navigator,'webdriver',{get:()=>false});")+"window.WebSocket=class{close(){}send(){}};sessionStorage.setItem('64squares-aperta','1');localStorage.setItem('64squares-annuncio','\"2027\"');if(!localStorage.getItem('64squares-benvenuto')){localStorage.setItem('64squares-benvenuto',1);localStorage.setItem('64squares-casa65',1);const d=%s;for(const k in d)localStorage.setItem(k,JSON.stringify(d[k]))}"%json.dumps(dati))
    g=c.new_page();g.err=[];g.on('pageerror',lambda e:g.err.append(str(e)));g.goto(GH);g.wait_for_timeout(2600);return c,g
# tutto quello che è arrivato, sommato: {'lezione|torre':[volte,[da quanti giorni mancava]]}
def somma(c):
    s={};visti=set()
    for a in c.arrivi:
        if a['lotto'] in visti:continue
        visti.add(a['lotto'])
        for _,che,cosa,v,da in a['righe']:
            x=s.setdefault(che+'|'+cosa,[0,[]]);x[0]+=v
            if da is not None:x[1].append(da)
    return s
oggi_=datetime.date.today().isoformat()
with sync_playwright() as p:
    print('una visita');c,g=telefono(p,{'scacchi':partita('e2e4 e7e5 g1f3 b8c6 f1c4 f8c5'.split())});s=somma(c)
    ok('la visita arriva subito',s.get('app|*')==[1,[0]] and any(k.startswith('ora|') for k in s) and 'dove|*' in s and s.get('come|browser')==[1,[0]],s);ok('col giorno giusto',c.arrivi and all(r[0]==oggi_ for a in c.arrivi for r in a['righe']),c.arrivi[:1])
    g.click('#testa [aria-label=Altro]');g.click('#voci >> text=Abbandona');g.click('#confsi');g.wait_for_timeout(400)
    g.click('#nav [data-c=impara]');g.wait_for_timeout(300);g.click('.modi button >> nth=0');g.wait_for_timeout(300);g.locator('.foglio .riga:visible').first.click();g.wait_for_timeout(400);g.click('[aria-label=Indietro]:visible');g.wait_for_timeout(300);g.locator('.foglio .riga:visible').first.click();g.wait_for_timeout(300);g.click('[aria-label=Indietro]:visible');g.wait_for_timeout(300);g.click('[aria-label=Indietro]:visible')
    g.wait_for_timeout(300);g.click('.capitoli button >> nth=1');g.wait_for_timeout(900);g.click('.invito .pieno');g.wait_for_timeout(500);g.click('[aria-label=Indietro]:visible')
    g.evaluate(NASCONDI,True);g.wait_for_timeout(500);s=somma(c)
    ok('la partita persa',s.get('partita|2')==[1,[0]] and s.get('partita-persa|2')==[1,[0]] and s.get('tempo|libera')==[1,[0]] and 'partita-vinta|*' not in s,s);ok('la lezione, due volte e una persona',s.get('lezione|torre')==[2,[0]] and s.get('lezione|*')==[2,[0]],s);ok('la storia',s.get('storia|spalle',s.get('storia|tredici'))==[1,[0]],s);ok('le scelte',all(k+'|*' in s for k in('voce','maestro','stile')) and 'stile|grafite' in s,s)
    ok('non resta niente da mandare',g.evaluate("(()=>{const u=JSON.parse(localStorage.getItem('64squares-uso'));return!u.l&&!Object.keys(u.q).length})()"));ok('niente che dica chi è',not re.search('Anna|nome|"io"|[0-9a-f]{8}-[0-9a-f]{4}',json.dumps([a['righe'] for a in c.arrivi])))
    print('la rete va e viene');g.evaluate(NASCONDI,False);n=len(c.arrivi);c.risposta=None;g.click('.partita >> nth=0') if g.locator('.partita').count() else None;g.wait_for_timeout(300);g.evaluate("apre=>document.querySelector('#nav [data-c=impara]').click()");g.wait_for_timeout(200)
    g.evaluate("()=>{const u=JSON.parse(localStorage.getItem('64squares-uso'));u.v['app|*']-=3;localStorage.setItem('64squares-uso',JSON.stringify(u))}");g.evaluate(NASCONDI,True);g.wait_for_timeout(300);g.evaluate(NASCONDI,False);g.wait_for_timeout(500);persi=[a['lotto'] for a in c.arrivi[n:]];ok('se non arriva, il pacco resta',g.evaluate("!!JSON.parse(localStorage.getItem('64squares-uso')).l"),persi)
    c.risposta={'fatto':True};g.evaluate(NASCONDI,True);g.wait_for_timeout(500);ok('e riparte lo stesso',len(c.arrivi)>n and c.arrivi[-1]['lotto'] in persi or any(a['lotto'] in persi for a in c.arrivi[-2:]),[a['lotto'] for a in c.arrivi]);s=somma(c);ok('chi torna dopo tre giorni lo dice',s['app|*'][1]==[0,3],s['app|*'])
    print('chi non vuole');g.evaluate(NASCONDI,False);gruppo(g,'privacy');r=g.locator('label.opz',has_text='Statistiche anonime');ok('c’è l’interruttore, ed è acceso',r.locator('input').is_checked());r.click();g.wait_for_timeout(300);ok('spento, dimentica tutto',g.evaluate("localStorage.getItem('64squares-uso')")is None);n=len(c.arrivi);g.click('#nav [data-c=impara]');g.wait_for_timeout(300);g.evaluate(NASCONDI,True);g.wait_for_timeout(400);g.reload();g.wait_for_timeout(2200);ok('e non manda più niente',len(c.arrivi)==n and g.evaluate("localStorage.getItem('64squares-uso')")is None,c.arrivi[n:]);ok('nessun errore',not g.err,g.err);c.close()
    print('le prove automatiche');c,g=telefono(p,robot=True);g.evaluate(NASCONDI,True);g.wait_for_timeout(400);ok('non contano',not c.arrivi,c.arrivi);c.close()
fine()
