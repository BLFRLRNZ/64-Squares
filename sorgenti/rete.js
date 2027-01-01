
// ---------- solo nella versione per GitHub: le partite a distanza. Qui sta quello che non si vede: chi sono io, l'arbitro, il filo degli avvisi, le partite aperte
// L'arbitro e il database stanno in sorgenti/server/. La chiave è quella pubblica, fatta per stare nelle pagine: da sola non apre niente
const RETE={casa:'https://sxuprfbdtvbcxigyeivj.supabase.co',chiave:'sb_publishable_qFmGOgPr7n8JX6rl_IpRkQ_xLQptE67',zona:'eu-central-1'};
const cassetto=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('64squares-'+k));v===null?localStorage.removeItem('64squares-'+k):localStorage.setItem('64squares-'+k,JSON.stringify(v))}catch(e){}return null};
// il profilo sta su questo telefono. Il numero e il segreto servono a farsi riconoscere dall'arbitro, e nascono con la prima partita a distanza
const Io=Object.assign({nome:'',paese:'',foto:'',dal:''},cassetto('io')),salvaIo=()=>cassetto('io',Io);
// L le partite aperte e quelle finite da poco, A gli amici con il conto, R chi mi chiede l'amicizia, I a chi l'ho chiesta io, aperta quella che si vede in Gioca
const Rete={R:[],I:[],L:new Map((cassetto('partite')||[]).map(g=>[g.id,g])),A:cassetto('amici')||[],volti:cassetto('volti')||{},aperta:cassetto('aperta')||'',nuova:false,con:null,invito:null,vista:null,gira:false,allineo:null,quando:0};
const salvaR=()=>{cassetto('partite',[...Rete.L.values()].filter(g=>g.stato!=='annullata').sort((a,b)=>b.t0-a.t0).slice(0,40).map(g=>({...g,spedendo:undefined,chiesto:undefined})));cassetto('amici',Rete.A);cassetto('aperta',Rete.aperta||null)};
const esaR=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
const apertaR=()=>Rete.L.get(Rete.aperta)||null,inCorsoR=()=>[...Rete.L.values()].filter(g=>g.stato==='attesa'||g.stato==='gioca');
// ---- a chi tocca, contando anche la mossa che sta ancora viaggiando
const altroL=l=>l==='w'?'b':'w',toccaR=g=>(g.n+(g.invio?1:0))%2?'b':'w',miaR=g=>g.stato==='gioca'&&toccaR(g)===g.me;
// i millisecondi rimasti a una parte. Le prime due mosse non costano tempo
// se base è 0 e inc no, la partita è a giorni: ce ne sono inc per ogni mossa, e a ogni mossa si riparte da capo
const giorniR=g=>!g.base&&g.inc>0,aTempoR=g=>g.base>0||g.inc>0;
function tempoR(g,l){const t=giorniR(g)?g.inc*864e5:g['t'+l];if(g.stato!=='gioca'||!aTempoR(g)||g.n<2)return t;if(g.invio){const x=g.invio;return l===g.me?giorniR(g)?t:Math.max(0,t-x.ms+g.inc*1000):Math.max(0,t-(Date.now()-x.t))}return Math.max(0,l===toccaR(g)?t-g.da-(Date.now()-g.t0):t)}

// ---------- l'arbitro: una richiesta, una risposta. Se la rete manca, l'errore lo raccoglie chi ha chiamato
async function chiamaR(fa,x={},ultima){const corpo=JSON.stringify({io:Io.campana||fa==='profilo'?[Io.id,Io.seg]:undefined,fa,...x}),c=new AbortController(),t=setTimeout(()=>c.abort(),13000+(fa==='senti'?30000:corpo.length/6));let r; // chi pesa, come un vocale, ha più tempo
  try{const q=await fetch(`${RETE.casa}/functions/v1/gioco?forceFunctionRegion=${RETE.zona}`,{method:'POST',headers:{'Content-Type':'text/plain'},body:corpo,signal:c.signal,keepalive:fa==='qui'||fa==='cerca'&&!!x.via||fa==='zaino'&&document.hidden});r=await q.json()}finally{clearTimeout(t)}
  if(!r||r.no==='guasto'||r.no==='occupata'||r.message)throw Error('arbitro');
  // con un account vuol dire che da un altro telefono si è cambiata la password: qui si deve rientrare. Senza, che il profilo è stato cancellato perché non lo si usava da mesi: si rifà uguale
  if(r.no==='chi'&&Io.nick){fuoriC();return r}
  if(r.no==='chi'&&fa!=='profilo'&&!ultima){await iscriviR(true);return chiamaR(fa,x,true)}return r}
// il profilo va sul server solo quando serve: alla prima sfida, e dopo ogni modifica
// chi si fa trovare con un nome già preso: se l'ha appena chiesto glielo si dice (chiesto), altrimenti si salva il resto e si smette di farsi trovare
async function iscriviR(forza,chiesto){const f_=!Io.campana&&cassetto('fermo');if(f_&&f_.online>Date.now())throw{no:'fermo',che:'online',fino:f_.online};if(Io.id&&Io.campana&&!Io.daMandare&&!forza)return;if(!Io.id){Io.id=crypto.randomUUID?crypto.randomUUID():esaR(16).replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12})$/,'$1-$2-4$3-a$4-$5');Io.seg=esaR(32)}
  const manda=()=>chiamaR('profilo',{nome:Io.nome,paese:Io.paese,foto:Io.foto||null,visibile:!!Io.visibile,...(Punti.E.length?{}:{livello:livelloP()})});let r=await manda();if(r.no==='preso'&&!chiesto){Io.visibile=false;r=await manda();if(!r.no)notiziaR(`Il nome «${Io.nome}» è già preso: per ora non ti trova nessuno`,'Vedi',()=>vaiA('profilo'))}if(r.no)throw Object.assign(Error(r.no),{no:r.no});Object.assign(Io,{campana:r.campana,daMandare:false,visibile:!!r.visibile,fn:r.foto_n});salvaIo();if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}

// ---------- una partita come la racconta l'arbitro: vale la più recente, e da quello che è cambiato si capisce che cosa è successo
function arrivaR(p,o={}){const g=Rete.L.get(p.id),t0=Date.now();
  if(!g){const n={...p,t0,invio:null};Rete.L.set(p.id,n);salvaR();filoR();if(!o.io)eventoR(p.stato==='finita'?'vecchia':p.stato==='attesa'&&!p.mia?'sfida':p.trovata&&p.stato==='gioca'&&p.n<2&&(!p.base||Date.now()-p.nata<120000)?'trovato':'',n);return n}
  if(p.v<g.v)return g;const e={stato:g.stato,n:g.n,patta:g.patta,v:g.v,seguito:g.seguito};Object.assign(g,p,{t0,lui:p.lui||g.lui,codice:p.codice||g.codice});if(g.invio&&(g.stato!=='gioca'||g.n!==g.invio.n))g.invio=null;
  const t=e.stato!==g.stato?{gioca:'comincia',finita:'fine',annullata:'annullata'}[g.stato]:g.n>e.n?(g.n%2?'w':'b')!==g.me?'mossa':'altro':g.patta!==e.patta?g.patta===altroL(g.me)?'patta':!g.patta&&e.patta===g.me?'rifiuto':'altro':g.v!==e.v?'altro':'';
  salvaR();filoR();if(t)eventoR(t,g,e,o);return g}
// una partita che sul server non c'è più: era ferma da troppo tempo, o l'ha ritirata chi l'aveva proposta
function persaR(g){if(!Rete.L.delete(g.id))return;if(Rete.aperta===g.id)Rete.aperta='';salvaR();filoR();eventoR('persa',g)}
const chiediR=g=>{g.chiesto=Date.now();return chiamaR('stato',{g:g.id}).then(r=>{if(r.p)arrivaR(r.p);else if(r.no==='partita')persaR(g)}).catch(()=>{})};
// tutte insieme: quando l'app si apre, quando torna la rete, quando il filo si riattacca
function allineaR(){if(!Io.campana)return Promise.resolve();if(Rete.allineo)return Rete.allineo;return Rete.allineo=(async()=>{const r=await chiamaR('mie',{voci:1});if(!r.L)return;Rete.quando=Date.now();if(r.campana!==Io.campana||!Io.daMandare&&!!r.visibile!==!!Io.visibile){Io.campana=r.campana;if(!Io.daMandare)Io.visibile=!!r.visibile;salvaIo()}puntiR(r);const vive=new Set(r.L.map(p=>p.id));Rete.A=r.A||Rete.A;Rete.R=r.R||[];Rete.I=r.I||[];if(r.chat!==undefined&&r.chat!==(Io.chat!==false)){Io.chat=r.chat;salvaIo()}if(r.M&&r.M.length)arrivanoM(r.M);contoR(r.conto);allineaQ(r);giustiziaG(r.J);for(const p of[...r.L].reverse())arrivaR(p);for(const g of inCorsoR())if(!vive.has(g.id))persaR(g);salvaR();filoR();ridisegnaR()})().catch(()=>{}).finally(()=>{Rete.allineo=null})}

// ---------- la mossa: si vede subito, e intanto viaggia. Se la rete manca si riprova finché non arriva, anche riaprendo l'app
function muoviR(g,u){g.invio={n:g.n,u,ms:g.da+Date.now()-g.t0,t:Date.now()};salvaR();spedisciR(g)}
async function spedisciR(g){if(g.spedendo)return;g.spedendo=true;let pausa_=700;
  try{while(g.invio){const x=g.invio;try{const r=await chiamaR('mossa',{g:g.id,n:x.n,u:x.u,ms:x.ms});g.guasto=false;if(r.p)arrivaR(r.p,{io:true});else if(r.no==='partita')return persaR(g);if(g.invio===x){g.invio=null;salvaR();eventoR('altro',g)}}
    catch(e){if(!g.guasto){g.guasto=true;eventoR('altro',g)}await aspetta(pausa_);pausa_=Math.min(8000,pausa_*1.6)}}}finally{g.spedendo=false}}

// ---------- il filo: un collegamento solo, aperto mentre si guarda l'app, se c'è una partita aperta o un amico che potrebbe sfidare. Porta gli avvisi dell'arbitro e dice se l'altro è qui.
// Se cade si riattacca da solo, e quello che si è perso si rilegge; finché manca, ogni tanto si chiede all'arbitro (battitoR)
const Filo={ws:null,pronto:false,saputo:0,n:0,sale:new Map(),qui:new Map(),cuore:0,silenzi:0,tenta:0,t:0};
const manda_=(topic,event,payload,j)=>{const ref=String(++Filo.n);Filo.ws.send(JSON.stringify({topic,event,payload,ref,join_ref:j||(event==='phx_join'?ref:null)}));return ref};
function filoR(){const g=apertaR(),vuole=!!Io.campana&&navigator.onLine!==false&&(inCorsoR().length>0||(Rete.A.length>0||Io.visibile||Io.avvisi||Coda.on||Coda.G.length>0)&&!document.hidden||!!g&&ctx==='rete'&&g.stato==='finita');clearTimeout(Filo.t);
  if(!vuole){if(Filo.ws){const w=Filo.ws;Filo.ws=null;staccaR();w.close()}return}if(!Filo.ws)return attaccaR();if(Filo.ws.readyState===1)saleR()}
function staccaR(){Filo.pronto=false;Filo.saputo=0;clearInterval(Filo.cuore);Filo.sale.clear();Filo.qui.clear()}
function attaccaR(){let w;try{w=Filo.ws=new WebSocket(`${RETE.casa.replace('https','wss')}/realtime/v1/websocket?apikey=${RETE.chiave}&vsn=1.0.0`)}catch(e){return}
  const via=()=>{if(Filo.ws!==w)return;Filo.ws=null;staccaR();Filo.t=setTimeout(filoR,Math.min(30000,800*2**Filo.tenta++)+Math.random()*500);quiR()};w.onclose=w.onerror=via;
  w.onopen=()=>{if(Filo.ws!==w)return;Filo.silenzi=0;saleR();Filo.cuore=setInterval(()=>{if(Filo.silenzi++>1)return w.close();manda_('phoenix','heartbeat',{})},20000)};
  w.onmessage=e=>{if(Filo.ws!==w)return;Filo.silenzi=0;let m;try{m=JSON.parse(e.data)}catch(_){return}const s=Filo.sale.get(m.topic),x=m.payload||{};if(!s)return;
    if(m.event==='broadcast'&&!s.presenza&&Io.avvisi&&!document.hidden)presenteR(true); // l'app è aperta: la notifica non serve
    if(m.event==='phx_reply'&&m.ref===s.j){if(x.status!=='ok')return w.close();if(s.presenza)manda_(m.topic,'presence',{type:'presence',event:'track',payload:{}},s.j);else{Filo.pronto=true;Filo.tenta=0;if(Date.now()-Rete.quando>4000)allineaR()}}
    else if(m.event==='phx_error'||m.event==='phx_close'&&m.ref===s.j)w.close();
    else if(m.event==='broadcast'&&!s.presenza&&x.event==='partita'&&x.payload&&x.payload.p){arrivaR(x.payload.p,x.payload.io?{io:true}:{});if(x.payload.io)ridisegnaR()} // io: l'ho fatto da un altro telefono
    else if(m.event==='broadcast'&&!s.presenza&&x.event==='amicizia'&&x.payload&&x.payload.da)arrivaA(x.payload.da,x.payload.amici)
    else if(m.event==='broadcast'&&!s.presenza&&(x.event==='messaggio'||x.event==='vocale')&&x.payload&&x.payload.m){arrivanoM([x.payload.m],x.payload.da)}
    else if(m.event==='broadcast'&&!s.presenza&&x.event==='giustizia'){Rete.quando=0;allineaR()}
    else if(m.event==='presence_state'){Filo.qui=new Map(Object.entries(x).map(([k,v])=>[k,new Set(v.metas.map(y=>y.phx_ref))]));Filo.saputo=Date.now();quiR();setTimeout(()=>quiR(),2600)}
    else if(m.event==='presence_diff'){for(const k in x.leaves||{}){const q=Filo.qui.get(k);if(q){for(const y of x.leaves[k].metas)q.delete(y.phx_ref);if(!q.size)Filo.qui.delete(k)}}for(const k in x.joins||{}){const q=Filo.qui.get(k)||new Set;for(const y of x.joins[k].metas)q.add(y.phx_ref);Filo.qui.set(k,q)}quiR()}}}
// i canali: il mio, dove arrivano gli avvisi, e la sala della partita che sto guardando, dove si vede chi c'è
function saleR(){const g=apertaR(),vuole=new Map([['realtime:'+Io.campana,'']]);if(g&&g.me&&g.stato!=='annullata')vuole.set('realtime:'+g.salone,g.me);
  for(const[t,s]of Filo.sale)if(!vuole.has(t)){manda_(t,'phx_leave',{},s.j);Filo.sale.delete(t);if(s.presenza){Filo.qui.clear();Filo.saputo=0}}
  for(const[t,k]of vuole)if(!Filo.sale.has(t)){const j=String(Filo.n+1);Filo.sale.set(t,{j,presenza:!!k});manda_(t,'phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:!!k,key:k},postgres_changes:[],private:false}})}}
// l'altro sta guardando questa partita? Appena entrati non lo si sa ancora: prima di dire che non c'è si aspetta un momento
const cheR=g=>!!g&&Filo.qui.has(altroL(g.me)),assenteR=g=>Filo.saputo>0&&Date.now()-Filo.saputo>2500&&!cheR(g);let quiR=()=>{};

// ---------- una volta al secondo: le mosse rimaste qui ripartono, il tempo finito si dice all'arbitro, e se il filo tace si va a vedere
function battitoR(){if(document.hidden||!Rete.L.size)return;for(const q of Rete.L.values())if(q.invio&&!q.spedendo)spedisciR(q);const g=apertaR();if(!g||ctx!=='rete'||!/attesa|gioca/.test(g.stato)||g.invio)return;const muto=Date.now()-Math.max(g.t0,g.chiesto||0);
  if(g.stato==='gioca'&&aTempoR(g)&&g.n>1&&tempoR(g,toccaR(g))<=0?muto>1200:(g.stato==='attesa'||!miaR(g))&&muto>(Filo.pronto?45000:3500))chiediR(g)}
setInterval(battitoR,1000);
// dopo un po' in secondo piano il telefono taglia il filo senza dirlo: al ritorno se ne attacca uno nuovo e si rilegge tutto
let viaDa=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){viaDa=Date.now();return}if(Filo.ws&&Date.now()-viaDa>6000){const w=Filo.ws;Filo.ws=null;staccaR();w.close()}Filo.tenta=0;filoR();if(inCorsoR().length||(Rete.A.length||Io.visibile)&&Date.now()-Rete.quando>20000)allineaR()});addEventListener('online',()=>{Filo.tenta=0;filoR();if(inCorsoR().length)allineaR()});

// ---------- le facce: la foto di un amico si chiede una volta sola, e di nuovo quando la cambia
const cercati=new Set(),fogliR=new Map();
// la stessa foto ha sempre lo stesso indirizzo: così non lampeggia ogni volta che la schermata si ridisegna
function dataR(d){if(!d)return'';let u=fogliR.get(d);if(!u){try{u=URL.createObjectURL(new Blob([Uint8Array.from(atob(d),c=>c.charCodeAt(0))],{type:'image/jpeg'}))}catch(e){u=''}fogliR.set(d,u)}return u}
// le pagine che parlano di amici e partite aperte si rifanno quando arriva una novità, ma non mentre si sta scrivendo
const ridisegnaR=()=>{const e=document.activeElement;if((ctx==='profilo'||ctx==='imposta'||ctx==='analisi'&&!A||ctx==='rete'&&F.rete.pagina())&&!(e&&/INPUT|SELECT/.test(e.tagName)))tutto()};
function voltoR(l){if(!l||!l.foto)return'';const v=Rete.volti[l.id];if((!v||v.n!==l.foto)&&!cercati.has(l.id)){cercati.add(l.id);setTimeout(()=>cercati.delete(l.id),30000);chiamaR('volto',{con:l.id}).then(r=>{if(r.no)return;Rete.volti[l.id]={n:r.foto_n,d:r.foto||''};const T_=Object.keys(Rete.volti);if(T_.length>60)delete Rete.volti[T_[0]];cassetto('volti',Rete.volti);if(ctx==='rete'&&!F.rete.pagina())tutto();else ridisegnaR()}).catch(()=>{})}return dataR(v&&v.d)}
function facciaR(src,nome,c){const e=el('span','faccia'+(c?' '+c:''));e.setAttribute('aria-hidden','true');if(src){const i=new Image;i.alt='';i.decoding='sync';i.src=src;e.append(i)}else e.append(el('b','',([...String(nome||'').trim()][0]||'?').toUpperCase()));return e}
const bandieraR=p=>/^[A-Z]{2}$/.test(p||'')?String.fromCodePoint(...[...p].map(c=>127397+c.charCodeAt(0))):'';let nomiP=null;
const paeseR=p=>{if(!p)return'';try{nomiP=nomiP||new Intl.DisplayNames(['it'],{type:'region'});return nomiP.of(p)||p}catch(e){return p}};
// «Tocca ad Anna», non «Tocca a Anna»; e di un nome lungo si dice solo il primo pezzo
const primoR=n=>String(n||'').trim().split(/\s+/)[0]||'',luiR=g=>primoR(g.lui&&g.lui.nome)||'l’altro',aR=n=>n==='l’altro'?'all’altro':(/^a/i.test(n)?'ad ':'a ')+n;
