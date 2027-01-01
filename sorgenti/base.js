const $=i=>document.getElementById(i),V='\uFE0E',G={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
// dove si trova chi legge, e come lo si sposta: scorre #app, non la pagina (il perché è in stile.css)
const quota=()=>document.getElementById('app').scrollTop,scorri=(...a)=>document.getElementById('app').scrollTo(...a);
const tip=t=>String(t).replace(/'/g,'’'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=tip(x);return e};
// FUORI vale vero nella versione per GitHub, che vive da sola: lì Claude non c'è, né come avversario né per le spiegazioni o la voce
const MOD=FUORI?{}:{'claude-fable-5-2':'Claude Fable 5.2','claude-opus-5-6':'Claude Opus 5.6','claude-sonnet-5-6':'Claude Sonnet 5.6','claude-haiku-5-5':'Claude Haiku 5.5'};
const AVV={...MOD,...(FUORI?{}:{k:'Claude dalla chat'}),p:'Computer principiante',1:'Computer facile',2:'Computer medio',3:'Computer difficile',4:'Computer esperto',s1500:'Stockfish 1500',s2000:'Stockfish 2000',s2500:'Stockfish 2500',smax:'Stockfish al massimo'};
const ART={p:'il pedone',n:'il cavallo',b:"l'alfiere",r:'la torre',q:'la donna',k:'il re'},CON={p:'col pedone',n:'col cavallo',b:"con l'alfiere",r:'con la torre',q:'con la donna',k:'col re'},UN={p:'un pedone',n:'un cavallo',b:'un alfiere',r:'una torre',q:'la donna'};
const PUNTI={p:1,n:3,b:3,r:5,q:9};
// tipi di mossa: segno, nome, colore del bollino
const TIPI={geniale:['!!','Geniale','#0f7f77'],ottima:['!','Grande mossa','#3f6cc0'],migliore:['★','Migliore','#3a7a36'],eccellente:['✓','Eccellente','#477d34'],buona:['✓','Buona','#5f7a46'],libro:['≡','Da manuale','#836440'],obbligata:['→','Obbligata','#6b6b6b'],impre:['?!','Imprecisione','#9a6500'],mancata:['✕','Occasione mancata','#c23f2c'],errore:['?','Errore','#b5520d'],grave:['??','Errore grave','#c62f35']};
const FORTE=/^(geniale|ottima|impre|mancata|errore|grave)$/,MALE=/^(impre|mancata|errore|grave)$/,STOP=/^(mancata|errore|grave)$/;
const nc=i=>'abcdefgh'[i&7]+(8-(i>>3)),ic=c=>(8-+c[1])*8+c.charCodeAt(0)-97,col=w=>w?'il bianco':'il nero',Mai=t=>t[0].toUpperCase()+t.slice(1),aspetta=ms=>new Promise(r=>setTimeout(r,ms));
const pz=(k,w)=>ART[k]+' '+(k==='r'||k==='q'?(w?'bianca':'nera'):(w?'bianco':'nero')),num=i=>(1+(i>>1))+(i%2?'… ':'. ');
const ICO={telefono:'<rect x="7" y="3.500" width="10" height="17" rx="2.500"/><path d="M11 17.500h2"/>',cerca:'<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>',partite:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 4v16M4 12h16"/><path d="M4.500 4.500h7v7h-7zM12.500 12.500h7v7h-7z" fill="currentColor" stroke="none"/>',scegli:'<path d="m6 9 6 6 6-6"/>',voce:'<path d="M4 10v4"/><path d="M8 7v10"/><path d="M12 4v16"/><path d="M16 8v8"/><path d="M20 10.500v3"/>',altro:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',chiedi:'<path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4 19.500l1.400-4.600A7.500 7.500 0 1 1 20 11.500Z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',tavolozza:'<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.300 0 1.900-.8 1.900-1.700 0-1.300-1-1.500-1-2.600 0-.9.700-1.500 1.700-1.500h2.200c2.200 0 3.700-1.500 3.700-3.800 0-4.200-3.900-7.400-8.500-7.400Z"/><path d="M7.500 11h.01M10.500 7.500h.01M15 8h.01" stroke-width="2.800"/>',dado:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.600"/>',gioca:'<path d="M7 20h10M8.300 20c0-4 4.700-5 4.700-8.500 0-1-.6-1.500-1.300-1.500-1.200 0-1.700 1.500-3.200 1.500-1 0-1.500-.7-1.500-1.500 0-1.500 2.500-2 3.500-5l1.500 1.300c3.200.4 4.500 3.200 4.500 6.700 0 3-.5 5-.5 7"/>',analisi:'<path d="M4 17l5-6 4 3.500L20 6M15.500 6H20v4.500"/>',impara:'<path d="M12 7c-1.800-1.500-4.300-2-8-2v13c3.700 0 6.200.5 8 2 1.800-1.500 4.300-2 8-2V5c-3.700 0-6.200.5-8 2zM12 7v13"/>',undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a5 5 0 0 1 0 10h-4"/>',flip:'<path d="M7 5v14M4 16l3 3 3-3M17 19V5M14 8l3-3 3 3"/>',aiuto:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.3 1 2.2h5.2c0-.9.4-1.7 1-2.2A6 6 0 0 0 12 3Z"/>',occhio:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',nuova:'<path d="M12 5v14M5 12h14"/>',su:'<path d="m15 5-7 7 7 7"/>',giu:'<path d="m9 5 7 7-7 7"/>',ric:'<path d="M20 11a8 8 0 1 0-2.3 6.2M20 5v6h-6"/>',inizio:'<path d="m18 5-7 7 7 7M6 5v14"/>',play:'<path d="M8 5v14l11-7Z" fill="currentColor"/>',pausa:'<path d="M9 5v14M15 5v14" stroke-width="3"/>',stella:'<path d="m5 5 7 7-7 7M12 5l7 7-7 7"/>',suono:'<path d="M4 9.5v5h3.5L12 18V6L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',muto:'<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500Z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>',ferma:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',imposta:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',invia:'<path d="M12 19V5M6 11l6-6 6 6"/>',carta:'<path d="M7 3h7l4 4v14H7ZM10 12h5M10 16h5"/>',griglia:'<path d="M4 4h16v16H4ZM12 4v16M4 12h16"/>',tempo:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2.500M10 2h4"/>',mirino:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',libro:'<path d="M12 6c-2-1.500-5-2-8-1.500v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500v-13C17 4 14 4.500 12 6ZM12 6v13"/>'};
const svg=i=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[i]}</svg>`;
const bott=(t,f,c,ic)=>{const b=el('button',c||'');b.type='button';if(ic)b.innerHTML=svg(ic);if(t!=null)b.append(el('span','',t));b.onclick=f;return b};
const M=Motore();

// ---------- stato
const NUOVO={nv:3,id:'',mosse:[],mode:FUORI?'1':'claude-sonnet-5-6',me:'w',flip:false,say:'',who:'',note:{},rip:null,tmp:null,coach:'errori',voce:FUORI?'motore':'claude-sonnet-5-6',aspetto:null,parla:true,tel:false,timbro:'',ritmo:.9,barra:false,tempo:[0,0],conferma:'giorni',suoni:true,anticipo:true,oro:null,finita:null,stile:3};
const PREF=['mode','coach','voce','aspetto','parla','tel','timbro','ritmo','barra','tempo','conferma','suoni','anticipo','stile'];
let S={...NUOVO},P=M.partita(INIZIO,[]),ctx='gioca',sel=-1,pronto=false,sample=null,db=null,attrezzi=false;
let vista=null,pausa=false,guarda=false,pensa=null,rotto=false,avviso='',passoAiuto=0,giro=0;                       // la partita in corso
let A=null,L=null,Z=null,K=null,O=null;                                                                             // analisi, lezione, problemi, coordinate, aperture
const zeroP=()=>({fatte:{},pr:800,visti:[],corsa:0,coord:{},studi:{},rip:{},ripresi:{}});let prog=zeroP();
const C={gioca:{N:{},frecce:[],segni:[],chat:[]},analisi:{N:{},frecce:[],segni:[],chat:[]},impara:{N:{},frecce:[],segni:[],chat:[]},imposta:{N:{},frecce:[],segni:[],chat:[]}},X=()=>C[ctx],F={};
const vedi=(c,anima)=>{if(ctx===c)tutto(anima);else salva()};
// i posti dove la versione per GitHub aggiunge il profilo, l'account, il benvenuto, le partite a distanza, il registro delle partite, i traguardi e i conti per le statistiche (rete, amico, profilo, ritratto, benvenuto, account, conta, traguardi). Dentro Claude restano così, e non fanno niente
let uso=()=>{},devia=c=>c,inCorso=()=>null,primaVolta=()=>false,perNome=()=>'',segnaConto=()=>{},segnaScheda=()=>{},impreseDi=()=>0,ricordaMeta=()=>'',letturaP=()=>null,segnaTolta=()=>{},altreVoci=()=>{},eccomi=()=>{},eloMio=()=>null,nuovePartite=0;
// le partite dove l'avversario ha un nome suo: quelle incollate e quelle con un amico
const conNomi=g=>g.mode==='pgn'||g.mode==='amico';
const nuovoId=()=>'p'+Date.now().toString(36),impronta=t=>{let h=0;for(const c of t)h=Math.imul(h,31)+c.charCodeAt(0)|0;return'g'+(h>>>0).toString(36)};
const FINI={matto:'Scacco matto',stallo:'Stallo',materiale:'Patta',cinquanta:'Patta',ripetizione:'Patta'},PERCHE={stallo:'nessuna mossa e nessuno scacco',materiale:'non ci sono più pezzi per dare matto',cinquanta:'cinquanta mosse senza catture',ripetizione:'la stessa posizione tre volte'};
const esito=(p,me)=>p.fine==='tempo'?'Tempo finito: '+(p.vince==='½'?'patta, mancano i pezzi per dare matto':me?(p.vince===me?'hai vinto':'hai perso'):'vince '+col(p.vince==='w')):p.fine==='abbandono'?(me?(p.vince===me?'L’avversario ha lasciato: hai vinto':'Hai lasciato la partita'):Mai(col(p.vince==='b'))+' ha lasciato: vince '+col(p.vince==='w')):p.fine==='accordo'?'Patta d’accordo':FINI[p.fine]+': '+(p.fine==='matto'?(me&&(p.w?'b':'w')===me?'hai vinto':'vince '+col(!p.w)):PERCHE[p.fine]);

// ---------- i motori nei worker, con riserva nella pagina
function Operaio(Motore,manda){const m=Motore();let coda=[],va=false,basta=false;
  async function gira(){if(va)return;va=true;while(coda.length){const q=coda.shift();basta=false;let r=null;try{r=await(q.tipo==='gioca'?m.scegli(q):m.analizza(q,()=>basta,q.parz?z=>manda({id:q.id,z}):null))}catch(e){}manda({id:q.id,r})}va=false}
  return q=>{if(q.tipo==='svuota'){for(const x of coda)manda({id:x.id,r:null});coda=[];basta=true;return}coda.push(q);gira()}}
function creaMotore(){let idq=0,invia;const att=new Map(),torna=d=>{const x=att.get(d.id);if(!x)return;if(d.z){x.z&&x.z(d.z);return}att.delete(d.id);x.r(d.r)};
  const riserva=()=>{const h=Operaio(Motore,torna);invia=q=>h({...q,ms:Math.min(q.ms||300,300)});for(const x of[...att.values()])invia(x.q)};
  try{const w=new Worker(URL.createObjectURL(new Blob(['const Motore='+Motore+';const h=('+Operaio+')(Motore,d=>postMessage(d));onmessage=e=>h(e.data)'],{type:'text/javascript'})));
    w.onmessage=e=>torna(e.data);w.onerror=e=>{e.preventDefault();w.terminate();riserva()};invia=q=>w.postMessage(q)}catch(e){riserva()}
  return{calcola:(q,z)=>new Promise(r=>{q={...q,id:++idq,parz:!!z};att.set(q.id,{r,q,z});invia(q)}),svuota:()=>invia({tipo:'svuota'})}}
const W1=creaMotore();let W2=null;
// l'analisi passa a Stockfish appena è pronto; il motore di riserva resta per i livelli facili e finché Stockfish non c'è
const dueRe=f=>{const a=f.split(' ')[0];return a.split('K').length===2&&a.split('k').length===2};
const calcola=(q,z)=>sfPronto()&&(q.tipo==='analizza'||q.sf)&&dueRe(q.fen||INIZIO)?SF.calcola(q,z,()=>W1.calcola(q,z)):W1.calcola(q,z);
const An=new Map();
function analisi(ms,o={}){const k=ms.join(' '),c=An.get(k),mpv=o.mpv||3;if(c&&c.mpv>=mpv)return c.p;
  const p=calcola({tipo:'analizza',fen:INIZIO,mosse:ms,ms:900,...o,mpv}).then(r=>{if(!r)An.delete(k);else{const q=An.get(k);if(q)q.r=r}return r});An.set(k,{p,mpv});return p}
const daCapo=()=>{giro++;W1.svuota();if(SF.svuota)SF.svuota()};

// ---------- il giudizio su una mossa
const prob=l=>l.m?(l.m>0?1:-1):2/(1+Math.exp(-.00368*l.p))-1,vince=l=>50+50*prob(l);
function perdita(pv){let s=0;const c=[];for(const[i,x]of pv.entries()){if(!x.c){if(i>3)break;continue}s+=(i%2?-1:1)*PUNTI[x.c];if(!(i%2))c.push(i)}
  return s>0&&c.length?c.reduce((m,i)=>Math.abs(PUNTI[pv[i].c]-s)<Math.abs(PUNTI[pv[m].c]-s)?i:m):-1}
function motivo(a,d,p0,p1,b,mia,v){const av=col(!p0.w),l=d&&d.linee[0];
  if(p1.fine)return'Così è patta. '+(b.m>0||b.p>200?'La posizione era vinta.':'');
  if(l.m>0)return l.m===1?`Dopo questa mossa ${av} dà matto subito.`:`Dopo questa mossa ${av} può dare matto in ${l.m} mosse.`;
  const colpito=mia.m<=0&&mia.p<a.stat-70,mancato=b.m>0||b.p>a.stat+70;
  if(v!=='mancata'&&(colpito||!mancato)){const x=l.pv[0],k=perdita(l.pv);
    if(k===0){const q=M.dopo(p1.fen,x.u),r=q.leg.some(m=>nc(m.t)===x.u.slice(2,4));return`${Mai(av)} può prendere ${ART[x.c]} in ${x.u.slice(2,4)} ${CON[x.p]}${r?', e anche riprendendo ci si perde':' senza che si possa riprendere'}.`}
    if(k>0)return`Dopo ${x.s} ${av} attacca e conquista ${ART[l.pv[k].c]} in ${l.pv[k].u.slice(2,4)}.`;
    if(colpito)return`Dopo ${x.s} la posizione peggiora ${v==='impre'?'un po’':'parecchio'}.`}
  if(b.m>0)return b.m===1?'C’era scacco matto in una mossa.':`C’era un matto in ${b.m} mosse.`;
  const k=perdita(b.pv);if(k===0)return`Si poteva prendere ${ART[b.pv[0].c]} in ${b.pv[0].u.slice(2,4)}.`;if(k>0)return`C’era una mossa che guadagnava ${UN[b.pv[k].c]}.`;
  return'C’era una mossa più forte.'}
// Stockfish dà solo un numero: quanto vale la posizione. L'etichetta la mettiamo noi, da quanta probabilità di vincere si perde rispetto alla mossa migliore (qui da -1 a 1, il doppio dei punti attesi di chess.com).
// Fino a «errore» i limiti sono quelli di chess.com: eccellente fino a 0,02 punti attesi, buona fino a 0,05, imprecisione fino a 0,10. Precisione e abilità non guardano le etichette
function valutaMossa(a,d,u,p0,p1,libro){const b=a.linee[0],mia=d?{p:-d.linee[0].p,m:-d.linee[0].m}:p1.fine==='matto'?{p:0,m:1}:{p:0,m:0},top=u===b.pv[0].u||p1.fine==='matto';
  const l=top?0:Math.max(0,prob(b)-prob(mia)),alt=a.linee[1]?prob(b)-prob(a.linee[1]):0;let v=l<.04?'eccellente':l<.1?'buona':l<.2?'impre':l<.35?'errore':'grave';
  if(!top){if(mia.m<0&&mia.m>=-3&&!(b.m<0)&&v!=='grave')v='errore';if(b.m>0&&b.m<3&&!(mia.m>0)&&/ecc|buo/.test(v))v='impre';if(b.m<0&&mia.m<0&&mia.m>=-2&&b.m<=mia.m-3)v='impre';
    if(l>=.2&&prob(b)>=.5&&prob(mia)>-.15)v='mancata'}
  else{v='migliore';const rip=p0.u&&p0.u.slice(2,4)===u.slice(2,4);if(p0.leg.length>4&&!rip&&!p1.fine){const da=M.guadagno(p0.fen,u)<=-200;if(da&&prob(mia)>=-.05&&alt>.08&&(!a.linee[1]||prob(a.linee[1])<.9))v='geniale';else if(alt>.3)v='ottima'}}
  if(libro&&!STOP.test(v))v='libro';else if(p0.leg.length===1)v='obbligata';
  const n={v,l:Math.round(l*100)/100,b:b.pv[0].u,s:b.pv[0].s,x:MALE.test(v)?motivo(a,d,p0,p1,b,mia,v):v==='ottima'?'Le altre erano molto peggiori.':v==='geniale'?'Lascia un pezzo in presa e ci guadagna.':'',seq:b.pv.slice(0,8).map(x=>x.s).join(' ')};
  if(d){n.ris=d.linee[0].pv.slice(0,8).map(x=>x.s).join(' ');if(MALE.test(v))n.r=d.linee[0].pv[0].u}return n}
async function giudizio(ms,n,pp,o={},libro=false){const a=await analisi(ms.slice(0,n),o);if(!a)return null;const q=pp[n+1];
  const d=q.fine?null:await analisi(ms.slice(0,n+1),o.ms?o:{mpv:1,ms:1500,prof:Math.max(4,a.prof-1)});if(!q.fine&&!d)return null;return regala(valutaMossa(a,d,ms[n],pp[n],q,libro),a,d,pp,ms,n)}
// quando la partita è già decisa anche un pezzo regalato cambia poco le probabilità: ma chi lascia un pezzo non ha giocato una buona mossa, e glielo si dice. n.sv è quanto materiale costa
function regala(N,a,d,pp,ms,n){const b=a.linee[0],y=d&&d.linee[0];if(!y||!/^(eccellente|buona|impre)$/.test(N.v)||y.m<0||b.m<0&&y.m>0)return N;const s=pp[n].w?100:-100,u=ms[n-1],R=Occ.svista(pp[n],pp[n+1],ms[n],N,n?{u,a:u.slice(2,4),c:Occ.mossa(pp[n-1],u).c||''}:null,prob(b)*s,-prob(y)*s);
  if(R&&!(R.poco&&N.v==='impre')){N.v=R.net>2&&!R.poco?'errore':'impre';N.sv=R.net;N.x=motivo(a,d,pp[n],pp[n+1],b,{p:-y.p,m:-y.m},N.v);N.r=y.pv[0].u}return N}
const vant=(l,w)=>{const c=w?l.p:-l.p,a=Math.abs(c);return l.m?`${col(l.m>0?w:!w)} dà matto in ${Math.abs(l.m)}`:a<45?'posizione in equilibrio':`${a<130?'leggero vantaggio':a<300?'vantaggio':'vantaggio decisivo'} del ${c>0?'bianco':'nero'}, circa ${(a/100).toFixed(1)} pedoni`};
const breve=(l,w)=>{const s=(l.m||l.p)*(w?1:-1);return l.m?(s>0?'':'−')+'M'+Math.abs(l.m):(s>0?'+':s<0?'−':'')+(Math.abs(l.p)/100).toFixed(1).replace('.',',')};
const fila=l=>l.pv.slice(0,5).map(x=>x.s).join(' '),elenco=(pp,n)=>pp.slice(1,n+1).map((p,i)=>(i%2?'':(i/2+1)+'. ')+p.san).join(' ');

// ---------- il libro delle aperture: posizione → nome
const APRI=new Map(),chiaveP=f=>f.split(' ').slice(0,3).join(' ');
function leggiLibro(){if(APRI.size)return;for(const r of LIBRO.split('\n')){const[n,m]=r.split('|'),pp=M.partita(INIZIO,m.match(/..../g));pp.forEach((p,i)=>{const k=chiaveP(p.fen);if(i===pp.length-1)APRI.set(k,n);else if(!APRI.has(k))APRI.set(k,'')})}}
function apertura(pp){leggiLibro();const nomi=[];let ult='',dentro=true,fine=0;for(let i=1;i<pp.length&&i<31;i++){const n=APRI.get(chiaveP(pp[i].fen));if(n===undefined)dentro=false;else if(n&&n!==ult){ult=n;nomi[i-1]=n}if(dentro)fine=i}return{nome:ult,nomi,fine}}
