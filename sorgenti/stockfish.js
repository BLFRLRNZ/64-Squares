
// ---------- Stockfish 19 completo: si scarica una volta sola e resta su questo dispositivo
// Stockfish è software libero (GPL v3): github.com/official-stockfish/Stockfish, versione per il web github.com/nmrugg/stockfish.js
const SFV={completo:{n:'Stockfish 19',pezzi:13,peso:99169054},leggero:{n:'Stockfish 19 leggero',pezzi:1,peso:1845971}};
const SF={W:null,quale:'',stato:'',perc:0,err:'',via:null};             // stato: '', controllo, scarico, avvio, pronto, fermo, errore
const sfPronto=()=>SF.stato==='pronto',nomeMotore=()=>sfPronto()?SFV[SF.quale].n:'motore di scacchi';
const Magazzino={db:null,apri(){return this.db||(this.db=new Promise((ok,no)=>{const r=indexedDB.open('scacchi-stockfish',1);r.onupgradeneeded=()=>r.result.createObjectStore('file');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))},
  async fai(modo,f){const d=await this.apri();return new Promise((ok,no)=>{const t=d.transaction('file',modo),r=f(t.objectStore('file'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})},
  leggi(k){return this.fai('readonly',s=>s.get(k)).catch(()=>null)},metti(k,v){return this.fai('readwrite',s=>s.put(v,k))},chiavi(){return this.fai('readonly',s=>s.getAllKeys()).catch(()=>[])}};
const filesSF=q=>[q+'.js',...Array.from({length:SFV[q].pezzi},(_,i)=>`${q}-${String(i).padStart(2,'0')}.wasm`)],chiaveSF=f=>'19.0.2/'+f;
// nell'app vera i file sono già dentro il pacchetto: si leggono da lì, senza farne un'altra copia
async function prendiSF(q){if(NATIVA)return Promise.all(filesSF(q).map(async f=>{const r=await fetch('sf/'+f);if(!r.ok)throw Error('file '+r.status);return r.arrayBuffer()}));const L=filesSF(q),gia=new Set(await Magazzino.chiavi()),manca=L.filter(f=>!gia.has(chiaveSF(f))),out=[];let fatto=SFV[q].peso*(1-manca.filter(f=>/wasm$/.test(f)).length/SFV[q].pezzi);
  if(manca.length){SF.stato='scarico';SF.perc=fatto/SFV[q].peso;avvisaSF()}
  for(const f of L){let b=gia.has(chiaveSF(f))?await Magazzino.leggi(chiaveSF(f)):null;
    if(!b){const c=SF.via=new AbortController(),r=await fetch('sf/'+f,{signal:c.signal});if(!r.ok)throw Error('file '+r.status);const parti=[];if(r.body&&r.body.getReader){const l=r.body.getReader();for(;;){const{done,value}=await l.read();if(done)break;parti.push(value);if(/wasm$/.test(f)){fatto+=value.length;SF.perc=Math.min(1,fatto/SFV[q].peso);avvisaSF()}}}else parti.push(await r.arrayBuffer());
      b=await new Blob(parti).arrayBuffer();await Magazzino.metti(chiaveSF(f),b).catch(()=>{SF.nonResta=true})}out.push(b)}
  return out}
// il programma gira in un worker: riceve i pezzi, li ricompone e parte, senza più usare la rete
function lavoratoreSF(js,pezzi){const w=new Worker(URL.createObjectURL(new Blob([`addEventListener('message',function primo(e){if(!e.data||!e.data.pezzi)return;removeEventListener('message',primo);e.stopImmediatePropagation();const b=new Blob(e.data.pezzi);self.fetch=async()=>new Response(b,{headers:{'Content-Type':'application/wasm'}});(function(){`,js,`\n}).call(self)});`],{type:'text/javascript'})));
  return new Promise((ok,no)=>{const t=setTimeout(()=>{w.terminate();no(Error('tempo scaduto'))},90000);w.onerror=e=>{e.preventDefault();clearTimeout(t);w.terminate();no(Error(e.message||'errore'))};w.onmessage=e=>{if(String(e.data)==='readyok'){clearTimeout(t);ok(w)}};w.postMessage({pezzi},pezzi);w.postMessage('uci');w.postMessage('isready')})}
const provaSF=v=>{try{if(v===undefined)return+localStorage.getItem('scacchi-sf')||0;v?localStorage.setItem('scacchi-sf',v):localStorage.removeItem('scacchi-sf')}catch(e){}return 0};
// chiudere la pagina mentre parte non vuol dire che il telefono non la regge: si conta solo quando muore da sola
addEventListener('pagehide',()=>{if(SF.stato==='avvio'&&SF.conta){SF.conta=false;provaSF(Math.max(0,provaSF()-1))}});
const ricordaNo=v=>{try{if(v===undefined)return!!localStorage.getItem('scacchi-sfno');v?localStorage.setItem('scacchi-sfno',1):localStorage.removeItem('scacchi-sfno')}catch(e){}return false};
// alla prima apertura si scarica da solo; con la rete mobile, quando il browser lo dice, prima chiede
async function iniziaSF(){const q=provaSF()>1?'leggero':'completo';if(NATIVA)return avviaSF(q);const k=new Set(await Magazzino.chiavi().catch(()=>[])),manca=filesSF(q).some(f=>!k.has(chiaveSF(f))),c=navigator.connection;
  if(manca&&ricordaNo()){SF.stato='fermo';return avvisaSF()}if(manca&&q==='completo'&&c&&(c.saveData||c.type==='cellular')){SF.stato='chiede';return avvisaSF()}avviaSF(q)}
async function avviaSF(q){if(SF.stato&&!/fermo|errore/.test(SF.stato))return;
  // se due volte di fila la pagina è morta mentre partiva la versione completa, il telefono non la regge: si passa alla leggera
  if(!q)q=provaSF()>1?'leggero':'completo';SF.err='';SF.stato='controllo';avvisaSF();
  try{if(typeof WebAssembly==='undefined'||typeof indexedDB==='undefined')throw Error('browser troppo vecchio');
    const f=await prendiSF(q);SF.stato='avvio';avvisaSF();if(q==='completo'){provaSF(provaSF()+1);SF.conta=true}
    const w=await lavoratoreSF(new TextDecoder().decode(f[0]),f.slice(1));collegaSF(w,q);if(q==='completo')provaSF(0);if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}
  catch(e){if(e.name==='AbortError'){SF.stato='fermo';return avvisaSF()}if(q==='completo'&&SF.stato==='avvio'){SF.stato='';provaSF(2);return avviaSF('leggero')}SF.stato='errore';SF.err=String(e.message||e);avvisaSF()}}
function collegaSF(w,q){let coda=[],ora=null,guardia=0;SF.W=w;SF.quale=q;SF.stato='pronto';
  const esito=c=>{const l=c.L.filter(Boolean);if(!l.length)return null;const f=c.q.fen||INIZIO;return{prof:c.d,stat:c.stat,nodi:c.n,linee:l.map(x=>({p:x.m?Math.sign(x.m)*(31000-Math.abs(x.m)):x.p,m:x.m,pv:M.linea(f,c.q.mosse||[],x.pv)})).filter(x=>x.pv.length)}};
  const chiudi=r=>{const c=ora;ora=null;clearTimeout(guardia);c.r(r);parti()};
  function parti(){if(ora||!coda.length)return;let i=coda.findIndex(c=>!c.q.vivo);if(i<0)i=0;const c=ora=coda.splice(i,1)[0],q=c.q;c.L=[];c.d=c.n=0;c.stat=M.statica(q.fen||INIZIO,q.mosse||[]);
    const forza=q.tipo==='gioca'&&q.elo;w.postMessage('setoption name UCI_LimitStrength value '+!!forza);if(forza)w.postMessage('setoption name UCI_Elo value '+q.elo);w.postMessage('setoption name MultiPV value '+(q.mpv||1));
    w.postMessage('position '+(q.fen&&q.fen!==INIZIO?'fen '+q.fen:'startpos')+(q.mosse&&q.mosse.length?' moves '+q.mosse.join(' '):''));w.postMessage('go '+(q.prof?'depth '+q.prof+' ':'')+'movetime '+(q.ms||800));
    guardia=setTimeout(()=>muore('non risponde'),(q.ms||800)+12000)}
  function muore(t){w.terminate();SF.stato='errore';SF.err=t;const L=ora?[ora,...coda]:coda;coda=[];ora=null;for(const c of L)c.vecchio();avvisaSF()}
  w.onerror=e=>{e.preventDefault();muore(e.message||'si è fermato')};
  w.onmessage=e=>{const l=String(e.data),c=ora;if(!c)return;
    if(l.startsWith('bestmove')){if(c.q.tipo==='gioca')return chiudi(l.split(' ')[1]);if(c.rifai){c.rifai=false;ora=null;clearTimeout(guardia);coda.push(c);return parti()}return chiudi(esito(c))}
    if(!l.startsWith('info ')||/bound/.test(l))return;const m=/ depth (\d+) .*?(?:multipv (\d+) )?score (cp|mate) (-?\d+).*? nodes (\d+).* pv (.+)$/.exec(l);if(!m)return;const k=(+m[2]||1)-1;c.L[k]={p:m[3]==='cp'?+m[4]:0,m:m[3]==='mate'?+m[4]:0,pv:m[6].trim().split(' ').slice(0,8)};c.n=+m[5];
    if(!k)c.d=+m[1];if(c.z&&c.d>7&&k===Math.min(c.q.mpv||1,c.L.length)-1&&Date.now()-(c.t||0)>220){c.t=Date.now();const r=esito(c);if(r)c.z(r)}};
  SF.calcola=(q,z,vecchio)=>new Promise(r=>{const c={q,z,r,vecchio:()=>vecchio().then(r)};if(!q.vivo&&ora&&ora.q.vivo&&!ora.rifai){ora.rifai=true;w.postMessage('stop')}coda.push(c);parti()});
  SF.svuota=vivo=>{const via=coda.filter(c=>!!c.q.vivo===!!vivo);coda=coda.filter(c=>!!c.q.vivo!==!!vivo);for(const c of via)c.r(null);if(ora&&!!ora.q.vivo===!!vivo){ora.rifai=false;w.postMessage('stop')}};
  An.clear();avvisaSF();if(A&&!A.libera)rifaiA();vivoK='';if(ctx==='analisi')tutto()}
// per chi aspetta: se è già sul dispositivo bastano pochi secondi, se si sta scaricando non si aspetta
const attendiSF=()=>finche(()=>!/controllo|avvio/.test(SF.stato),12000);
const senzaRete=()=>/fetch|network|load failed|rete/i.test(SF.err);
function testoSF(corto){const q=SFV.completo,mb=Math.round(q.peso/1e6);if(corto)return SF.stato==='chiede'?`Sembra che tu sia in rete mobile: scarico Stockfish, ${mb} MB?`:`Scarico Stockfish, ${Math.round(SF.perc*mb)} MB su ${mb}. Succede una volta sola.`;return SF.stato==='scarico'?`Scarico Stockfish completo: ${Math.round(SF.perc*mb)} MB su ${mb}. Succede solo questa volta, poi resta su questo dispositivo.`:SF.stato==='pronto'?(SF.quale==='completo'?'Stockfish 19 completo è pronto'+(NATIVA?', e sta già nell’app.':SF.nonResta?', ma qui non c’è spazio per conservarlo: alla prossima apertura si scarica di nuovo.':' e salvato su questo dispositivo.'):'Questo dispositivo non regge la versione completa: sto usando Stockfish 19 leggero.')
  :SF.stato==='chiede'?`Stockfish completo pesa ${mb} MB e sembra che tu sia in rete mobile. Lo scarico adesso? Succede una volta sola.`:SF.stato==='fermo'?'Stockfish non è ancora scaricato: per ora uso il motore di riserva.':SF.stato==='errore'?(senzaRete()?'Per scaricare Stockfish serve la rete: intanto uso il motore di riserva.':'Stockfish non è partito ('+SF.err+'): uso il motore di riserva.'):'Preparo Stockfish…'}
let sfDetto={};
// in cima alla pagina, finché c'è qualcosa che si scarica: prima Stockfish, poi le voci del maestro. Dopo qualche secondo l'avviso diventa un filo
function avvisaSF(){const s=SF.stato==='scarico',v=FUORI&&!s&&SF.stato!=='chiede'&&!!Vm&&Vm.stato==='scarico',b=$('sfbarra'),k=s?'s':v?'v':'';b.hidden=!k&&SF.stato!=='chiede';if(!b.hidden){if(k&&!sfDetto[k]){sfDetto[k]=1;setTimeout(()=>{sfDetto[k]=2;avvisaSF()},7000)}b.classList.toggle('filo',!!k&&sfDetto[k]===2);b.querySelector('span').textContent=v?`Scarico le voci del maestro, ${scaricoLib()}. Succede una volta sola.`:testoSF(true);b.querySelector('i').style.width=(v?Vm.perc:SF.perc)*100+'%';b.querySelector('.avanza').hidden=!k;$('sfsi').hidden=!!k}
  $('sfstato').textContent=testoSF();const r=$('sfrifai');r.hidden=!(/fermo|errore|scarico|chiede/.test(SF.stato)||sfPronto()&&SF.quale==='leggero');r.textContent=s?'Ferma lo scaricamento':/fermo|chiede/.test(SF.stato)||senzaRete()?'Scarica Stockfish':'Riprova con la versione completa'}
