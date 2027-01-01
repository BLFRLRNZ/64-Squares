
// ---------- navigazione e impostazioni
for(const[c,t,i,f]of[['gioca','Gioca','gioca',()=>vaiA('gioca')],['analisi','Partite','partite',()=>vaiA('analisi')],['impara','Impara','impara',()=>vaiA('impara')],...(FUORI?[['profilo','Profilo','io',()=>vaiA('profilo')]]:[]),['imposta','Impostazioni','imposta',()=>{if(ctx!=='imposta')daDove='';vaiA('imposta')}]]){const b=bott(t,f,'',i);b.dataset.c=c;$('nav').append(b)}
// tutte le scelte stanno in una pagina sola: dalla barra in fondo, o dal menu di una partita riguardata, e allora «indietro» riporta lì
F.imposta={pagina:()=>true,elenco:()=>[],chiudi(){},spunti:()=>[]};
let daDove='';function apriImp(){daDove=ctx==='imposta'?'':ctx;vaiA('imposta')}
function disegnaImposta(){const a=S.aspetto,k=puro(a),val=(i,v=S[i])=>{const s=$(i);s.value=v;s.parentNode.querySelector('small').textContent=s.selectedOptions[0]?s.selectedOptions[0].textContent:''};$('impsu').hidden=!daDove;$('impsu').parentNode.classList.toggle('dentro',!!daDove);
  $('ariga').textContent=k?STILE[k][0]:'Il tuo mix';$('impmini').replaceChildren(mini(scenaDi(a,'gioca'),minitav(a,'gioca')));val('coach');val('conferma_',FUORI||S.conferma==='si'?S.conferma:'no');if(!FUORI)val('voce');$('barval').checked=S.barra;for(const k of['suoni','anticipo'])$(k).checked=S[k]!==false;rigaVoce();if(FUORI)disegnaFuori()}
$('impsu').innerHTML=svg('su');$('impsu').onclick=()=>{const c=daDove;daDove='';vaiA(c||'gioca')};for(const o of document.querySelectorAll('button.opz'))o.insertAdjacentHTML('beforeend',svg('giu'));for(const o of document.querySelectorAll('.opz select'))o.insertAdjacentHTML('beforebegin',svg('scegli'));
// la nuova partita: chi scegli qui conta da quando cominci; la partita in corso cambia avversario solo se lo chiedi
const inGioco=()=>S.mosse.length>0&&!PART().fine;
function testoDlg(){const m=$('md').value,t=S.tempo||[0,0];$('dlgtempo').replaceChildren(sceltaC(t,c=>{S.tempo=c;testoDlg();salva()}));$('dlgnota').hidden=!t[0];$('dlgnota').textContent=t[0]?(MOD[m]||m==='k'?'L’orologio corre solo per te. ':t[1]?`${t[1]} second${t[1]===1?'o':'i'} in più a ogni mossa. `:'')+'Mentre giochi il maestro tace.':'';$('nw-no').textContent=!inGioco()?'Annulla':m===S.mode?'Continua questa partita':m==='0'?'Continua questa in due':'Continua questa contro '+AVV[m]}
// si può cominciare da un'apertura: da = le mosse già fatte e come si chiama
let daAp=null;function apriDlg(da){daAp=da&&da.ms&&da.ms.length?da:null;$('dlgda').hidden=!daAp;$('dlgda').textContent=daAp?'Si comincia da: '+daAp.t+'.':'';$('md').value=S.mode;testoDlg();$('dlg').showModal()}
function cambiaAvv(m){fermaAvv();daCapo();guarda=false;S.mode=m;S.say='';S.who='';if(!pausa)avanti(true);tutto()}
$('md').onchange=testoDlg;$('nw-no').onclick=()=>{const m=$('md').value;$('dlg').close();if(inGioco()&&m!==S.mode)cambiaAvv(m)};
$('versoaspetto').onclick=apriAspetto;$('versovoce').onclick=apriVoci;$('chiudi').innerHTML=svg('x');$('chiudi').onclick=()=>apriChiedi(false);$('chiedi').querySelector('[type=submit]').innerHTML=svg('invia');
for(const d of document.querySelectorAll('dialog')){d.addEventListener('click',e=>{if(e.target===d)d.close()});for(const b of d.querySelectorAll('.chiudi'))b.onclick=()=>d.close()}
$('lavoce').addEventListener('close',()=>{zittaProva();salva();if(!F[ctx].pagina())maestro()});
$('app').addEventListener('scroll',velo,{passive:true});addEventListener('resize',()=>{rimisura();if(!F[ctx].pagina())prova(andamento);disegni($('tavolo'));if(!$('aspetto').hidden)disegnaAspetto()});new ResizeObserver(rimisura).observe($('schermo'));document.fonts&&document.fonts.ready.then(rimisura);
$('altop').onclick=()=>{S.parla=!S.parla;smetti();pulsantiVoce();cambiaVoce(voceOn());if(!S.parla&&Vm)Vm.chiudi();tutto()};
$('provavoce').onclick=()=>di(SALUTO,{forza:true,regia:true});
$('timbro').onchange=e=>{S.timbro=e.target.value;voceNota='';zittaVoce();cambiaTimbro();if($('lavoce').open)disegnaVoci();$('provavoce').click()};$('ritmo').onchange=e=>{S.ritmo=+e.target.value;if(T&&T.setRate)T.setRate(S.ritmo).catch(()=>{});$('provavoce').click();salva()};
for(const c of'wb')$('nw-'+c).onclick=()=>{S.mode=$('md').value;$('dlg').close();if(A)chiudiA();const d=daAp;if(d)chiudiI();nuova(c,d&&d.ms)};$('pg-w').onclick=()=>importa('w');$('pg-b').onclick=()=>importa('b');
$('coach').onchange=e=>{S.coach=e.target.value;if(pausa&&!segue()){pausa=false;C.gioca.frecce=[];avanti(true)}else if(!S.mosse.length)GN(saluto());tutto()};
if(!FUORI)$('voce').onchange=e=>{S.voce=e.target.value;zitto();for(const c in C)C[c].N.chi='';if(A){A.guasto=false;if(A.g.mosse.length)commentaTutta(A)}tutto()};const fermaSF=()=>{ricordaNo(true);if(SF.via)SF.via.abort();if(SF.stato==='chiede'){SF.stato='fermo';avvisaSF()}};$('sfrifai').onclick=()=>{if(SF.stato==='scarico')return fermaSF();provaSF(0);ricordaNo(false);if(SF.W){SF.W.terminate();SF.W=null}SF.stato='';avviaSF('completo')};$('sfno').onclick=()=>/scarico|chiede/.test(SF.stato)?fermaSF():Vm&&Vm.fermaScarico();$('sfsi').onclick=()=>{ricordaNo(false);sfDetto={};SF.stato='';avviaSF('completo')};
$('barval').onchange=e=>{S.barra=e.target.checked;tutto()};$('conferma_').onchange=e=>{S.conferma=e.target.value;tutto()};
$('suoni').onchange=e=>{S.suoni=e.target.checked;svegliaS();suona('mossa');salva()};$('anticipo').onchange=e=>{S.anticipo=e.target.checked;Antic=null;salva()};
$('chiedi').onsubmit=e=>{e.preventDefault();const t=$('domanda').value;$('domanda').value='';$('domanda').blur();if(!t.trim())return;chiede=false;tutto();chiedi(t)};
addEventListener('keydown',()=>{document.documentElement.dataset.tasti=''},true);addEventListener('pointerdown',()=>{delete document.documentElement.dataset.tasti},true);
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,dialog')||e.metaKey||e.ctrlKey)return;if(sospesa&&/^(Enter|Escape)$/.test(e.key)){e.preventDefault();return e.key==='Enter'?confermaS():annullaS()}const f=ctx==='analisi'&&A&&!A.ramo&&!A.prova&&!A.libera,d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,g=F[ctx];if(d&&(f||g.scorri&&!g.pagina())){e.preventDefault();f?vaiI(A.i+d):g.scorri(d)}});

// niente zoom, né con le dita né col doppio tocco: la pagina si comporta come un'app (il resto lo fa touch-action, in cima allo stile)
// su iPhone, chiusa la tastiera, lo schermo dell'app può restare spostato o più corto di prima: lo si rimette a posto. Più corto resta finché qualcosa di grande quanto lo schermo non si spegne e riaccende
let altoMax=0,largoMax=0;const staScrivendo=()=>{const e=document.activeElement;return!!e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)};
function riaggancia(){const v=window.visualViewport;if(innerWidth!==largoMax){largoMax=innerWidth;altoMax=0}altoMax=Math.max(altoMax,innerHeight);if(staScrivendo())return;if(window.scrollY||v&&v.offsetTop>0)window.scrollTo(0,0);
  if(navigator.standalone===true&&innerHeight<altoMax-4){const a=$('app'),y=a.scrollTop;a.style.display='none';void a.offsetHeight;a.style.display='';a.scrollTop=y;rimisura()}fasciaVuota()}
// se l'app installata crede ancora lo schermo più corto di quello che è (stile.css, in cima), sotto c'è già una fascia vuota: non se ne aggiunge un'altra
function fasciaVuota(){if(navigator.standalone!==true||staScrivendo())return;const[a,b]=[screen.width,screen.height].sort((x,y)=>x-y),k=(innerWidth>innerHeight?a:b)-innerHeight,z=document.body.style;if(k>8&&k<90)z.setProperty('--safe',`max(0px,env(safe-area-inset-bottom,0px) - ${k}px)`);else z.removeProperty('--safe')}
riaggancia();addEventListener('resize',fasciaVuota);for(const e of['focusout','visibilitychange','pageshow'])addEventListener(e,()=>{for(const t of[80,400,900])setTimeout(riaggancia,t)});if(window.visualViewport)visualViewport.addEventListener('resize',()=>setTimeout(riaggancia,120));
for(const e of['gesturestart','gesturechange'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});

// ---------- salvare e riprendere
const snap=()=>({v:3,S,ctx:ctx==='imposta'?daDove||'gioca':ctx==='rete'?'gioca':ctx,prog,a:A&&!A.libera?[A.g.id,A.i]:null,l:L?[L.l.id,L.k]:null});
let scrive=false,poi=null,sordo=0,inviato='',inviatoP='';const scritti=new Set();
function scriviDoc(j){if(scrive){poi=j;return}scrive=true;const d=JSON.parse(j);scritti.add(d.mosse.join(' '));db.doc('partita/corrente').set(d).catch(()=>{}).then(()=>{scrive=false;if(poi){const x=poi;poi=null;scriviDoc(x)}})}
function salva(){try{localStorage.setItem('scacchi',JSON.stringify(snap()))}catch(e){}if(!db||!pronto)return;const p=PART();
  const stato=p.fine?esito(p):altrui(p)?(S.mode==='k'?'Tocca a Claude: scrivi «tocca a te» in chat':'Muove l’avversario'):'Muove il '+(p.w?'bianco':'nero');
  const doc={nv:3,id:S.id,mosse:S.mosse,me:S.me,flip:S.flip,commento:S.say,chi:S.who,fen:p.fen,stato,legali:p.leg.map(m=>m.u),note:S.note,oro:S.oro,finita:S.finita};for(const k of PREF)doc[k]=S[k];const j=JSON.stringify(doc);if(j!==inviato){inviato=j;scriviDoc(j)}
  const f=JSON.stringify(prog);if(f!==inviatoP){const primo=!inviatoP;inviatoP=f;if(!primo||Object.keys(prog.fatte).length)db.doc('maestro/progressi').set(JSON.parse(f)).catch(()=>{})}}
const maxK=(a={},b={})=>{const o={...a};for(const k in b)o[k]=Math.max(o[k]||0,b[k]||0);return o},piuT=(a={},b={})=>{const o={...a};for(const k in b)if(!o[k]||b[k][1]>=o[k][1])o[k]=b[k];return o};
const unisci=(a,b)=>({...a,...b,fatte:{...a.fatte,...b.fatte},coord:maxK(a.coord,b.coord),corse:maxK(a.corse,b.corse),temi:piuT(a.temi,b.temi),rifai:{...a.rifai,...b.rifai},corsa:Math.max(a.corsa||0,b.corsa||0),studi:{...a.studi,...b.studi},casa:{...a.casa,...b.casa},rip:{...a.rip,...b.rip},ripresi:{...a.ripresi,...b.ripresi},visti:b.visti&&b.visti.length?b.visti:a.visti||[]});
function carica(d){ // legge anche i salvataggi delle versioni di prima
  const ms=(d.mosse||d.moves||[]).map(m=>typeof m==='string'?m:nc(m.f)+nc(m.t)+(m.pr||'')),p=M.partita(INIZIO,ms);if(!p)return;let mode=String(d.mode??NUOVO.mode);if(mode==='c'||mode==='x')mode=NUOVO.mode;const note={};for(const k in d.note||{}){const n={...d.note[k]};if(n.v==='bella')n.v='ottima';if(TIPI[n.v])note[k]=n}
  const q={},gia=S;for(const k of PREF)if(d[k]!==undefined)q[k]=d[k];S={...NUOVO,...q,id:d.id||(ms.length?impronta(ms.join('')+mode):''),mosse:ms,mode:AVV[mode]||mode==='0'?mode:'2',me:d.me==='b'?'b':'w',flip:!!d.flip,say:d.say||d.commento||'',who:d.who||d.chi||'',note,finita:d.finita||null,oro:d.oro?{...d.oro,da:null,ferma:!d.finita&&ms.length>(d.oro.z||0)}:null};S.aspetto=buono(S.aspetto);S.mix=S.mix?buono(S.mix):null;if(!d.stile){S.mix=gia.mix||S.mix||(d.aspetto&&!puro(S.aspetto)?S.aspetto:null);S.aspetto=buono(gia.aspetto)}if(!(d.stile>1)){S.aspetto=comune(S.aspetto);S.mix=comune(S.mix)}if(!(d.stile>2))S.aspetto=alVetro(S.aspetto);S.stile=3;P=p;if(S.finita)rifai()}
// un salvataggio di prima di Grafite non cambia lo stile: vale quello che c'è già qui, che di partenza è Grafite
function remoto(d){const r=d.mosse||[];if(!pronto||r.length<=S.mosse.length||Date.now()<sordo&&scritti.has(r.join(' '))||S.mosse.some((x,i)=>r[i]!==x))return;const p=M.partita(INIZIO,[...r]);if(!p)return;fermaAvv();daCapo();guarda=pausa=false;vista=null;C.gioca.frecce=[];S.mosse=[...r];if(S.oro)S.oro.da=Date.now();S.say=d.commento||'';S.who='';P=p;GN({});avanti();vedi('gioca',true)}
// tra due copie della stessa partita vale quella con più commenti e giudizi
const ricca=g=>Object.keys(g.comm||{}).length*100+Object.keys(g.note||{}).length+(g.nv>3?.5:0);
function leggiArch(L){for(const g of L)if(g&&g.id&&Array.isArray(g.mosse)){const h=ARCH.get(g.id);if(!h||ricca(g)>ricca(h)&&!(A&&A.g===h))ARCH.set(g.id,JSON.parse(JSON.stringify(g)))}}
function start(d){let x=d&&(d.S||d.moves)?d:null;if(!x)try{x=JSON.parse(localStorage.getItem('scacchi'))}catch(e){}try{leggiArch(JSON.parse(localStorage.getItem('scacchi-partite'))||[])}catch(e){}
  if(x){if(x.prog)prog=unisci(prog,x.v===3?x.prog:{fatte:x.prog});if(x.S||x.moves)carica(x.S||x)}S.aspetto=buono(S.aspetto);vesti();GN(S.mosse.length?{}:saluto());
  if(x&&x.ctx==='impara'&&x.l&&lezione(x.l[0])){ctx='impara';L={l:lezione(x.l[0])};passo(Math.min(x.l[1],L.l.p.length-1))}else if(x&&x.ctx==='analisi'&&x.a&&ARCH.has(x.a[0])){apriAnalisi(ARCH.get(x.a[0]));vaiI(x.a[1])}else if(x&&F[x.ctx])ctx=x.ctx;ctx=devia(ctx);pulsantiVoce();tutto();collega();if(!primaVolta())iniziaSF();preparaLib();if(FUORI)avviaR()}
function collega(){const usa=n=>!FUORI&&window.claude&&window.claude.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
  const via=()=>{if(pronto)return;pronto=true;if(!S.mosse.length)GN(saluto());else if(/^(Gioca pure|Buona partita)/.test(C.gioca.N.x||''))GN({});avanti(true);tutto()};let sm=null,arrivato=false;setTimeout(via,8000);
  usa('sample').then(async s=>{sample=s;arrivato=true;if(!s&&MOD[S.mode]&&!S.mosse.length)S.mode='2';if(s)attrezzi=!!(await s.limits().catch(()=>null))?.tools;if(sm)sm();else if(pronto){if(rotto&&s){S.say='';avanti(true)}if(A&&A.g.mosse.length)commentaTutta(A);tutto()}});
  usa('tts').then(collegaVoce);
  usa('db').then(y=>{db=y;const vai=()=>arrivato?via():sm=via;if(!db)return vai();
    db.doc('maestro/progressi').get().then(s=>{if(s.exists){const d=s.data();prog=unisci({...prog,...JSON.parse(JSON.stringify(d))},prog);if(d.pr)prog.pr=d.pr;if(pronto)tutto()}}).catch(()=>{});
    db.collection('partite').orderBy('d','desc').limit(60).get().then(s=>{leggiArch(s.docs.map(x=>x.data()));archLetto=true;if(archPoi)archivia();if(ctx!=='gioca'&&F[ctx].pagina())tutto()}).catch(()=>{});let prima=true;
    db.doc('partita/corrente').onSnapshot(s=>{if(prima){prima=false;const d=s.exists&&s.data();if(d&&d.mosse&&!pronto){carica(JSON.parse(JSON.stringify(d)));vesti()}vai()}else if(s.exists)remoto(s.data())},vai)})}
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>JSON.parse(JSON.stringify(snap())));
hot&&hot.ready?hot.ready(start):start(hot&&hot.data||{});
