
// ---------- solo dentro l'app vera (sorgenti/telefono): quello che lì fa il telefono, e nel browser il browser. Nel browser questo file non fa niente
// Il ponte col telefono lo mette Capacitor prima di tutto il resto: NATIVA, in cima alla pagina (monta.py), dice se c'è. SITO è l'indirizzo vero: i link da mandare e le voci stanno là
const ponte=(p,f,x={})=>self.Capacitor.nativePromise(p,f,x),ascoltaN=(p,e,f)=>self.Capacitor.nativeCallback(p,'addListener',{eventName:e},f),APP_=self.APP64||{};
if(NATIVA)document.documentElement.dataset.app=self.Capacitor.getPlatform();
// Android non ha il foglio per condividere nelle sue pagine: lo apre l'app
if(NATIVA&&!navigator.share)Object.defineProperty(navigator,'share',{configurable:true,value:x=>ponte('Share','share',{title:x.title,text:x.text,url:x.url,dialogTitle:x.title}).catch(e=>{throw Object.assign(Error(String(e&&e.message||e)),{name:/cancel/i.test(e&&e.message)?'AbortError':'Error'})})});
// l'ora e la batteria, in cima: chiare sugli sfondi scuri, e durante l'apertura, che comincia dal nero
let barraN='';function barreN(){const s=document.documentElement.classList.contains('apre')||scuroSu()?'DARK':'LIGHT';if(s===barraN)return;barraN=s;ponte('SystemBars','setStyle',{style:s}).catch(()=>{})}

// ---------- il tasto indietro di Android: chiude quello che è aperto, poi torna alla pagina di prima, e dalla scacchiera mette via l'app
const viaN=()=>ponte('App','minimizeApp').catch(()=>{});
function indietroN(){const q=s=>[...document.querySelectorAll(s)].filter(e=>!e.disabled&&e.getClientRects().length),D=q('dialog[open]');if($('apre'))return;const an=q('#annuncio button');if(an.length)return an[an.length-1].click();
  if(D.length)return D[D.length-1].close();if(!$('aspetto').hidden)return chiudiAspetto();if(Chat.con)return chiudiChat();
  if(Benv.passo){const b=q('#benvenuto .piede_ button').find(b=>/^(Indietro|Annulla|Più tardi)$/.test(b.textContent));if(b)return b.click();return Benv.passo==='voce'&&!Benv.entrato?passoB('ciao'):Benv.passo==='profilo'&&primaVolta()?passoB(Vm&&Vm.stato!=='senza'?'voce':'ciao'):viaN()}
  if(sospesa)return annullaS();const su=q('[aria-label=Indietro],#impsu');if(su.length)return su[su.length-1].click();if(ctx!=='gioca')return vaiA('gioca');viaN()}

// ---------- la copia di riserva. Quando manca spazio il telefono può svuotare l'archivio delle pagine: partite, profilo e progressi stanno anche in un file dell'app, e tornano da lì
// I file sono due, scritti a turno: se uno resta a metà c'è l'altro. Entrano nel backup del telefono, così chi lo cambia ritrova tutto. La chat ha un file suo, che nel backup non va: deve restare solo qui
const MIEI_N=/^(scacchi|64squares-)/,NO_N=/^scacchi-(sf|sfno|voce-.*)$/,CASSE=['copia-a.json','copia-b.json'],salvaFN=(path,x,directory='LIBRARY')=>ponte('Filesystem','writeFile',{path,directory,data:JSON.stringify(x),encoding:'utf8',recursive:true}),leggiFN=async(path,directory='LIBRARY')=>{try{const r=await ponte('Filesystem','readFile',{path,directory,encoding:'utf8'});return JSON.parse(r.data)}catch(e){return null}};
let turnoN=0,firmaN='',firmaM='',occupatoN=false;
async function copiaN(){if(occupatoN)return;const l={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(MIEI_N.test(k)&&!NO_N.test(k))l[k]=localStorage.getItem(k)}if(!l.scacchi)return;occupatoN=true;
  try{const f=impronta(JSON.stringify(l));if(f!==firmaN){await salvaFN(CASSE[turnoN%2],{v:1,q:Date.now(),l});turnoN++;firmaN=f}
    const M_=(await conM(s=>s.getAll(),'readonly','messaggi').catch(()=>null))||[],g=M_.length+'|'+M_.reduce((a,m)=>Math.max(a,m.id),0)+'|'+M_.filter(m=>m.letto).length;if(g!==firmaM&&(M_.length||firmaM)){await salvaFN('posta.json',{v:1,m:M_},'LIBRARY_NO_CLOUD');firmaM=g}}catch(e){console.warn('copia di riserva',e&&(e.message||e))}occupatoN=false}
// all'apertura, se qui non c'è niente e nei file sì: si rimette a posto e si ricomincia
async function ritrovaN(){const L=(await Promise.all(CASSE.map(f=>leggiFN(f)))).filter(x=>x&&x.v===1&&x.l&&x.l.scacchi).sort((a,b)=>b.q-a.q);if(!L.length)return false;for(const k in L[0].l)if(MIEI_N.test(k))localStorage.setItem(k,L[0].l[k]);
  const p=await leggiFN('posta.json','LIBRARY_NO_CLOUD');if(p&&Array.isArray(p.m))await Promise.all(p.m.map(m=>conM(s=>s.put(m),'readwrite','messaggi').catch(()=>{})));location.reload();return true}

if(NATIVA){let vuoto=false;try{vuoto=!localStorage.getItem('scacchi')&&!localStorage.getItem('64squares-io')&&!sessionStorage.getItem('64squares-ripreso');sessionStorage.setItem('64squares-ripreso','1')}catch(e){}
  ascoltaN('App','backButton',()=>prova(indietroN));if(vuoto)ritrovaN().catch(()=>{});setTimeout(barreN);new MutationObserver(barreN).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-scena']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)copiaN()});ascoltaN('App','pause',()=>copiaN());setInterval(()=>{if(!document.hidden)copiaN()},90000)}
