
// ---------- le aperture: il catalogo completo, la spiegazione mossa per mossa, la prova a memoria e il ripasso
// il catalogo (libro/aperture.json, lo scrive libro.js) si legge la prima volta che serve. LB.rad è l'albero delle mosse, LB.per trova un nome dalla posizione
const LB={per:new Map(),rad:null,righe:[],fam:[],stato:'',via:null},nudoS=s=>s.replace(/[+#]/g,''),QUANTE='3.865';
const improntaP=f=>{const s=f.split(' ').slice(0,3).join(' ');let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const gruppoDi=m=>m[0]==='e4'?(m[1]==='e5'?0:1):m[0]==='d4'?(m[1]==='d5'?2:m[1]==='Cf6'?3:4):5;
function montaLibro(d){LB.fam=d.famiglie.map((n,i)=>({n,i,R:[],m:null}));LB.rad={f:{},n:0};let prima=[];
  LB.righe=d.righe.split('\n').map(r=>{const[n,eco,ms,f,v,h]=r.split('|'),m=[...prima.slice(0,+n),...ms.split(' ')],F_=LB.fam[f],x={eco,ms:m,fam:F_,v,h};prima=m;F_.R.push(x);if(!F_.m||m.length<F_.m.ms.length)F_.m=x;
    let z=LB.rad;for(const s of m){const k=nudoS(s);z=z.f[k]||(z.f[k]={f:{},n:0,s});z.n++}if(!z.r)z.r=x;if(!LB.per.has(h))LB.per.set(h,z);return x});for(const x of LB.fam)x.g=gruppoDi(x.m.ms);LB.stato='si'}
const catalogo=()=>LB.via||(LB.stato='',LB.via=fetch('libro/aperture.json').then(r=>{if(!r.ok)throw Error('catalogo');return r.json()}).then(montaLibro).catch(()=>{LB.via=null;LB.stato='no'}));
const nomeR=r=>r.fam.n+(r.v?': '+r.v:''),mosseT=ms=>ms.map((s,i)=>(i%2?'':(i/2+1)+'. ')+s).join(' '),varianti=n=>n===1?'Una variante':n+' varianti';
// dalle mosse in notazione italiana alle caselle
const ucis=t=>{let f=INIZIO;return t.split(' ').map(s=>{const p=M.foto(f),k=nudoS(s),m=p.leg.find(m=>nudoS(M.dopo(f,m.u).san)===k);f=M.dopo(f,m.u).fen;return m.u})};
// la spiegazione scritta a mano di ogni famiglia che ce l'ha
const SPIEGA={'Partita italiana':'italiana','Partita spagnola':'spagnola','Sistema Londra':'londra','Gambetto di donna rifiutato':'gambdonna','Gambetto di donna':'gambdonna','Difesa siciliana':'siciliana','Difesa francese':'francese','Difesa Caro-Kann':'carokann','Difesa est-indiana':'estindiana','Partita scozzese':'scozzese','Gambetto viennese':'viennese','Partita viennese':'viennese','Gambetto di re accettato':'gambettore','Gambetto di re':'gambettore','Partita dei quattro cavalli':'quattrocav','Sistema Colle':'colle','Partita catalana':'catalana','Partita inglese':'inglese','Apertura Réti':'reti','Attacco Trompowsky':'trompowsky','Attacco est-indiano':'estindianoa','Difesa russa (Petrov)':'russa','Difesa Philidor':'philidor','Difesa scandinava':'scandinava','Difesa Alekhine':'alekhine','Difesa Pirc':'pirc','Difesa slava':'slava','Gambetto di donna accettato':'gda','Difesa Nimzo-indiana':'nimzo','Difesa ovest-indiana':'ovestindiana','Difesa Grünfeld':'grunfeld','Difesa olandese':'olandese','Difesa Benoni':'benoni','Gambetto Benko':'benko','Gambetto Benko accettato':'benko'};
const SCRITTI=new Map();for(const s of STUDIO){const S_=s.m.split(' ').map(nudoS);S_.forEach((_,i)=>{const k=S_.slice(0,i+1).join(' ')+'|'+s.c;if(!SCRITTI.has(k))SCRITTI.set(k,s.x[i])})}

// ---- un'apertura sulla scacchiera. o.S mosse, o.t e o.v nome e variante, o.x commenti, o.c da che parte si studia
const sansO=o=>o.pp.slice(1).map(p=>nudoS(p.san));
function lineaO(o,S_){o.ms=ucis(S_.join(' '));o.pp=M.partita(INIZIO,o.ms);o.x=null;o.nomi=null}
// ogni mossa ha il suo commento: quello scritto a mano se la linea è fra quelle spiegate, altrimenti lo trova il maestro guardando la posizione
function testoO(o,k){if(o.s.x&&!o.fuori)return o.s.x[k-1];if(!o.x){const S_=sansO(o),c=o.nera?'b':'w',R=Racconto(M,Occ,ARCHIVIO,{pp:o.pp,mosse:o.ms,me:'0',nomi:apertura(o.pp).nomi,usate:detti,seme:Date.now()&0x7fffffff,stato:{}}),L_=o.pp.slice(1).map(p=>p.san);
    o.x=o.ms.map((u,n)=>{let t='';try{t=R.commenta(n,{v:'libro',l:0,b:u,s:L_[n],x:'',seq:L_.slice(n,n+4).join(' '),ris:L_.slice(n+1,n+5).join(' ')},0,0)}catch(e){console.warn('apertura',e)}return SCRITTI.get(S_.slice(0,n+1).join(' ')+'|'+c)||t||''})}return o.x[k-1]||''}
// il punto dell'albero in cui siamo, anche se ci si è arrivati per un'altra strada
function nodoO(o,i=o.i){if(LB.stato!=='si')return null;let z=LB.rad;for(let k=1;k<=i&&z;k++)z=z.f[nudoS(o.pp[k].san)];return z||LB.per.get(improntaP(o.pp[i].fen))||null}
function nomeO(o){if(LB.stato!=='si'||o.s.x&&!o.fuori)return o.s;if(!o.nomi){o.nomi=[];let r=null;for(let i=0;i<o.pp.length;i++){const z=i&&nodoO(o,i);if(z&&z.r)r=z.r;o.nomi[i]=r}}const r=o.nomi[o.i];return r?{t:r.fam.n,d:Mai(r.v||mosseT(r.ms))}:{t:'Aperture',d:'Scegli la prima mossa'}}
const primoNome=z=>{while(z&&!z.r)z=Object.values(z.f).sort((a,b)=>b.n-a.n)[0];return z&&z.r};
// come può continuare: le mosse del catalogo da qui, dalle più ricche di varianti
function vieO(o){const z=nodoO(o);if(!z)return null;nomeO(o);const qui_=o.nomi&&o.nomi[o.i]||z.r,V=Object.values(z.f).sort((a,b)=>b.n-a.n);if(!V.length)return null;const una=v=>{const r=v.r||primoNome(v),t=!r||!qui_||r.fam!==qui_.fam?r?nomeR(r):'':r.v===qui_.v?'Stessa variante':Mai(qui_.v&&r.v.startsWith(qui_.v+', ')?r.v.slice(qui_.v.length+2):r.v||r.fam.n);return{s:v.s,t,n:v.n,f:()=>{const u=o.pp[o.i].leg.find(m=>nudoS(M.dopo(o.pp[o.i].fen,m.u).san)===nudoS(v.s));if(u)muoviO(u.u)}}};
  const L_=(o.tutte?V:V.slice(0,4)).map(una);if(!o.tutte&&V.length>4)L_.push({s:'…',t:`Altre ${V.length-4}`,n:0,f:()=>{o.tutte=true;notaO();tutto()}});return L_}
function apriO(s,{prova_,da=0,giro}={}){zitto();regiaFerma();zittaVoce();if(!O)posAp=quota();chiudiI();ctx='impara';const o=O={s,i:0,nera:s.c==='b',prova:!!prova_,sb:0,giro:!!giro};lineaO(o,s.m.split(' '));o.i=prova_?0:Math.min(da,o.ms.length);if(LB.stato!=='si')catalogo().then(()=>{if(O===o){o.nomi=null;if(!Reg.on){notaO();tutto()}}});notaO();tutto();scorri(0,0);return o}
let posAp=0;
function apriStudio(id,prova_){uso('apertura',id);const o=apriO(STUDIO.find(x=>x.id===id),{prova_});if(prova_){di(testoN());tocNero()}else regiaParti(sceneO(o),0)}
// una riga del catalogo si apre sulla posizione finale; col play riparte dall'inizio, commentata
const rigaS=r=>({id:'',t:r.fam.n,d:Mai(r.v||mosseT(r.ms)),c:r.ms.length%2?'w':'b',m:r.ms.join(' ')});
function apriRiga(r){uso('catalogo',nomeU(r.fam.n));const o=apriO(rigaS(r),{da:99});di(testoN());return o}
// la linea principale di una famiglia: quella spiegata, se c'è, altrimenti la strada con più varianti
function apriFam(F_){if(SPIEGA[F_.n])return apriStudio(SPIEGA[F_.n]);uso('catalogo',nomeU(F_.n));const S_=[...F_.m.ms];let z=LB.rad;for(const s of S_)z=z.f[nudoS(s)];while(S_.length<10){const v=Object.values(z.f).sort((a,b)=>b.n-a.n)[0];if(!v)break;S_.push(v.s);z=v}const o=apriO({...rigaS(F_.m),m:S_.join(' ')});regiaParti(sceneO(o),0)}
const chiudiO=()=>{const y=posAp;chiudiI();tutto();scorri(0,y)};
const sceneO=o=>({fin:o.ms.length,testo:async k=>k?testoO(o,k):o.s.x?`${o.s.t}. ${o.s.d}. La giochi col ${o.nera?'nero':'bianco'}.`:`${nomeO({...o,i:o.ms.length}).t}. ${o.s.d}.`,mostra(k,x){if(O!==o)return;o.i=k;notaO(x);if(ctx==='impara')tutto(true)},finita(){if(O!==o)return;if(o.s.id){prog.studi[o.s.id]=Math.max(1,prog.studi[o.s.id]||0);uso('apertura-fine',o.s.id)}notaO();if(ctx==='impara')tutto()}});
// ---- a memoria, e il ripasso: chi non sbaglia rivede la linea dopo sempre più giorni, chi sbaglia il giorno dopo
const GIORNI=[1,3,7,16,35,90],oggi=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),chiaveO=o=>o.s.id&&!o.fuori?o.s.id:sansO(o).join(' ')+'|'+(o.nera?'b':'w');
function segnaRip(o){const k=chiaveO(o),n=nomeO({...o,i:o.ms.length}),r=(prog.rip=prog.rip||{})[k]||{l:-1};r.l=o.sb?0:Math.min(GIORNI.length-1,r.l+1);r.q=oggi()+GIORNI[r.l];r.t=n.t;r.d=n.d;r.m=sansO(o).join(' ');r.c=o.nera?'b':'w';prog.rip[k]=r;return GIORNI[r.l]}
const daRip=()=>Object.entries(prog.rip||{}).filter(([,r])=>r.q<=oggi()).sort((a,b)=>a[1].q-b[1].q);
function ripassa(){const[k,r]=daRip()[0]||[];if(!r)return chiudiO();const s=STUDIO.find(s=>s.id===k)||{id:'',t:r.t,d:r.d,c:r.c,m:r.m};apriO(s,{prova_:true,giro:true});di(testoN());tocNero()}
function finitoO(){const o=O;uso('memoria',o.s.id&&!o.fuori?o.s.id:'altra');if(o.s.id&&!o.sb&&!o.fuori)prog.studi[o.s.id]=2;o.tra=segnaRip(o)}
function notaO(x){const o=O,i=o.i,n=o.ms.length;if(o.prova){const mia=(i%2===0)!==o.nera,resta=o.giro?daRip().length:0;IN(i>=n?{tit:o.sb?'Fatto':'Perfetto',tono:'si',x:(o.sb?`Con ${o.sb} ${o.sb===1?'errore':'errori'}.`:'Tutte le mosse a memoria.')+` Te la richiedo ${o.tra===1?'domani':'tra '+o.tra+' giorni'}.`,b:[resta?[`La prossima, ne ${resta===1?'resta una':'restano '+resta}`,ripassa,1]:o.giro?['Ripasso finito',chiudiO,1]:['Giocala adesso',giocaO,1]]}:{tit:mia?'Tocca a te':'',x:i?testoO(o,i):'Gioca le mosse che ricordi. Io rispondo per l’avversario.'});return}
  const v=Reg.on&&!Reg.ferma?null:vieO(o);IN({tit:i?num(i-1)+o.pp[i].san:nomeO(o).t,x:x||(i?testoO(o,i):o.s.x?o.s.d+'.':'Muovi i pezzi, o scegli una mossa: ti dico come si chiama.'),vie:v});if(!Reg.on&&i)valutaO(o)}
// chi sta meglio, nella barra sotto la scacchiera
function valutaO(o){const i=o.i;if(o.pp[i].fine)return;analisi(o.ms.slice(0,i),{mpv:1,ms:500}).then(()=>{if(O===o&&o.i===i&&ctx==='impara')disegna()},()=>{})}
async function tocNero(){const o=O;if(!o||!o.prova||o.i>=o.ms.length||(o.i%2===0)!==o.nera)return;o.fermo=true;await aspetta(650);if(O!==o)return;o.i++;o.fermo=false;if(o.i>=o.ms.length)finitoO();notaO();tutto(true)}
function provaO(altra){const o=O;regiaFerma();zittaVoce();if(altra){o.nera=!o.nera;o.x=null}Object.assign(o,{prova:true,i:0,sb:0,ind:0,fermo:false});QI().frecce=[];QI().segni=[];notaO();tutto();di(testoN());tocNero()}
function riguardaO(){const o=O;Object.assign(o,{prova:false,i:0,giro:false});notaO();regiaParti(sceneO(o),0)}
function muoviO(u){const o=O;QI().frecce=[];QI().segni=[];o.tutte=false;
  // fuori dalla prova si esplora: ogni mossa si può fare, e il nome cambia con lei
  if(!o.prova){regiaFerma();zittaVoce();if(u===o.ms[o.i])o.i++;else{const S_=[...sansO(o).slice(0,o.i),nudoS(M.dopo(o.pp[o.i].fen,u).san)];lineaO(o,S_);o.fuori=true;o.i=S_.length}notaO();tutto(true);return di(testoN())}
  if(u!==o.ms[o.i]){o.sb++;o.ind=(o.ind||0)+1;IN({tit:M.dopo(o.pp[o.i].fen,u).san+' non è la mossa di questa apertura',tono:'no',x:o.ind>1?'Era '+o.pp[o.i+1].san+'.':'Ripensaci.'});if(o.ind>1)QI().frecce=[[o.ms[o.i],'si']];tutto();return di(testoN())}o.ind=0;o.i++;if(o.i>=o.ms.length)finitoO();notaO();tutto(true);if(o.i>=o.ms.length)di(testoN());tocNero()}
// una partita vera che comincia da qui
function giocaO(){const o=O,n=nomeO(o),ms=o.ms.slice(0,o.prova?o.ms.length:o.i);regiaFerma();zittaVoce();apriDlg({ms,t:n.t+(n.d&&!o.s.x?': '+n.d[0].toLowerCase()+n.d.slice(1):'')})}
function menuO(){const o=O;menu([o.prova?null:['Provala a memoria','impara',()=>provaO()],['Provala dalla parte del '+(o.nera?'bianco':'nero'),'flip',()=>provaO(true)],['Giocala da qui','gioca',giocaO],['Gira la scacchiera','flip',()=>{o.giri=!o.giri;tutto()}],o.fuori?['Torna alla linea di prima','undo',()=>{o.fuori=false;lineaO(o,o.s.m.split(' '));o.i=o.ms.length;notaO();tutto()}]:null])}
const APE={ora:()=>O.pp[O.i],girata:()=>O.nera!==!!O.giri,ultima:()=>O.pp[O.i].u,mosse:p=>p.leg,puoi:()=>O.prova?!O.fermo&&O.i<O.ms.length&&(O.i%2===0)!==O.nera:!O.pp[O.i].fine,muovi:muoviO,bloccato(t){QI().N.fb=t+'.';QI().N.tono='no';tutto()},
  conBarra:()=>!O.prova&&!(Reg.on&&!Reg.ferma),val(){const p=O.pp[O.i],r=An.get(O.ms.slice(0,O.i).join(' '))?.r;return r&&r.linee&&r.linee[0]?{p:prob(r.linee[0])*(p.w?1:-1),t:breve(r.linee[0],p.w)}:{p:.04,t:''}},
  testa(){const n=nomeO(O.prova?{...O,i:O.ms.length}:O),m=bott(null,menuO,'','altro');m.setAttribute('aria-label','Altro');return titolo(n.t,O.prova?'A memoria, col '+(O.nera?'nero':'bianco'):n.d,m,chiudiO)},
  barra(){const o=O,va=i=>{regiaFerma();zittaVoce();o.i=i;o.tutte=false;notaO();tutto(true)};return o.prova?[['Indizio','aiuto',()=>{o.sb++;QI().frecce=[[o.ms[o.i],'si']];disegna()},!APE.puoi(),'pr'],['Riguarda',0,riguardaO,0,'sc'],['Ricomincia','ric',()=>provaO(),0,'tondo']]:[['Mossa precedente','su',()=>va(o.i-1),!o.i,'tondo'],tastoPlay(()=>regiaParti(sceneO(o),o.i>=o.ms.length?0:o.i?o.i+1:0)),['Mossa successiva','giu',()=>va(o.i+1),o.i>=o.ms.length,'tondo'],Reg.on&&!Reg.ferma?[String(Reg.vel).replace('.',',')+'×',0,velocita,0,'sc vel_']:['Provala',0,()=>provaO(),o.ms.length<3,'sc']]},
  spunti:()=>O.prova?[]:['Che piano ho dopo?'],fen:()=>O.pp[O.i].fen,async fatti(){const n=nomeO(O),p=O.pp[O.i],a=p.fine?null:await analisi(O.ms.slice(0,O.i));return`Chi impara studia l’apertura «${n.t}», ${n.d}, col ${O.nera?'nero':'bianco'}.\nLinea completa: ${elenco(O.pp,O.ms.length)}\nMosse giocate finora: ${elenco(O.pp,O.i)||'nessuna'}\n`+await quadroPos(p,a)}};

// sulla scacchiera libera: come si chiama quello che si sta giocando
const nomeL=a=>{if(LB.stato!=='si'){if(LB.stato!=='no')catalogo().then(()=>{if(A===a&&LB.stato==='si')tutto()});return''}const pp=a.ramo?a.ramo.pp:[];for(let i=pp.length-1;i>0;i--){const z=LB.per.get(improntaP(pp[i].fen));if(z&&z.r)return nomeR(z.r)}return''};

// ---- le pagine: la ricerca, quelle spiegate, le tue, e tutte per famiglia
const aperteA=new Set(['b']),semplice=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'");let cercato='';
// il nome di una famiglia come lo scrivono i conti: «Difesa russa (Petrov)» diventa difesa-russa-petrov
const nomeU=n=>semplice(n).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
// un elenco che si riempie solo quando lo si apre
function piega(k,t,n,riempi){const d=document.createElement('details'),s=document.createElement('summary');let pieno=false;const fai=()=>{if(!pieno){pieno=true;d.append(...riempi())}};d.open=aperteA.has(k);if(d.open)fai();d.ontoggle=()=>{if(d.open){aperteA.add(k);fai()}else aperteA.delete(k);velo()};s.append(el('h2','',t),el('span','',n));d.append(s);return d}
const pedina=ms=>ms.length%2?'P':'p',rigaC=(r,t,q)=>rigaI(pedina(r.ms),t||nomeR(r),mosseT(r.ms),q||'',()=>apriRiga(r)),statoS=s=>{const r=(prog.rip||{})[s.id];return r&&r.q<=oggi()?'da ripassare':['','vista','a memoria'][prog.studi[s.id]||0]},rigaSt=s=>rigaI(s.c==='w'?'P':'p',s.t,s.d,statoS(s),()=>apriStudio(s.id));
// le aperture delle partite già giocate: il nome più preciso che si trova nel catalogo
const LETTE=new Map();function apDi(g){let r=LETTE.get(g.id);if(r===undefined){r=null;const pp=M.partita(INIZIO,g.mosse.slice(0,24));if(pp)for(const p of pp.slice(1)){const z=LB.per.get(improntaP(p.fen));if(z)r=z.r}LETTE.set(g.id,r)}return r}
function leTue(){const T_=new Map();for(const g of ARCH.values()){if(g.mode==='0'||!g.mosse.length)continue;const r=apDi(g);if(!r)continue;const k=r.fam.n+'|'+r.v.split(', ')[0],t=T_.get(k)||{r,G:[]};if(r.ms.length<t.r.ms.length)t.r=r;t.G.push(g);T_.set(k,t)}return[...T_.values()].sort((a,b)=>b.G.length-a.G.length)}
const comeVa=G=>{const v=G.filter(g=>risultato(g)==='1').length,p=G.filter(g=>risultato(g)==='0').length,x=G.length-v-p;return(G.length===1?'Una partita':G.length+' partite')+': '+[v&&v+(v===1?' vinta':' vinte'),p&&p+(p===1?' persa':' perse'),x&&x+(x===1?' patta':' patte')].filter(Boolean).join(', ')};
function trova(q){const a=semplice(q).trim(),m=a.replace(/\d+\.+\s*/g,'').trim();if(a.length<2)return[];return LB.righe.filter(r=>{r.k=r.k||semplice(nomeR(r)+' '+r.eco);r.km=r.km||r.ms.join(' ').toLowerCase();return a.split(/\s+/).every(w=>r.k.includes(w))||m&&r.km.startsWith(m)}).sort((x,y)=>x.ms.length-y.ms.length||x.k.length-y.k.length)}
function trovate(){const d=$('trovate'),f=$('tuttelea');if(!d)return;const si=cercato.trim().length>1;d.hidden=!si;f.hidden=si;if(!si)return;if(LB.stato!=='si')return d.replaceChildren(el('p','vuoto',LB.stato==='no'?'Il catalogo non si è scaricato: serve la rete, la prima volta.':'Apro il catalogo…'));
  const R=trova(cercato);d.replaceChildren(el('p','',!R.length?'Nessuna apertura con questo nome.':R.length>60?`${R.length} trovate, ecco le prime 60.`:R.length===1?'Una trovata.':R.length+' trovate.'),...R.slice(0,60).map(r=>rigaC(r)));velo()}
function barraCerca(){const d=el('label','cerca'),q=el('input');d.innerHTML=svg('cerca');q.type='search';q.id='cercaap';q.placeholder='Cerca un nome, o delle mosse';q.value=cercato;q.autocomplete='off';q.setAttribute('aria-label','Cerca un’apertura');q.enterKeyHint='search';q.oninput=()=>{cercato=q.value;trovate()};q.onkeydown=e=>{if(e.key==='Enter')q.blur()};d.append(q);return d}
const aspettaLibro=()=>{if(LB.stato!=='si')catalogo().then(()=>{if(ctx==='impara'&&!qui()&&/^(aperture|fam)/.test(dentro)){const a=document.activeElement&&document.activeElement.id==='cercaap';if(a)trovate();else tutto()}})};
function pagAperture(){aspettaLibro();const R=daRip(),pr=STUDIO.find(s=>!prog.studi[s.id])||STUDIO[0],i=el('div','invito'),f=el('div','foglio'),z=el('div','sez'),tr=el('div','sez'),q=el('div','sez'),S_=g=>STUDIO.filter(s=>s.g===g),fatte=L_=>L_.filter(s=>prog.studi[s.id]).length+' di '+L_.length;tr.id='trovate';tr.hidden=true;q.id='tuttelea';
  if(R.length)i.append(el('h2','',R.length===1?'Una da ripassare':R.length+' da ripassare'),el('p','',R.slice(0,3).map(([,r])=>r.t).join(', ')+(R.length>3?' e altre.':'.')),bott('Ripassa',ripassa,'pieno'));else i.append(el('h2','',pr.t),el('p','',pr.d+'. Te la spiego mossa per mossa.'),bott('Guardala commentata',()=>apriStudio(pr.id),'pieno'));
  q.append(el('h2','','Spiegate mossa per mossa'),piega('b','Col bianco',fatte(S_('b')),()=>S_('b').map(rigaSt)),piega('n','Col nero',fatte(S_('n')),()=>S_('n').map(rigaSt)),piega('t','Trappole da conoscere',fatte(S_('t')),()=>S_('t').map(rigaSt)));
  if(LB.stato==='si'){const T_=leTue();if(T_.length)q.append(piega('tue','Quelle che giochi tu',String(T_.length),()=>T_.map(t=>rigaI(pedina(t.r.ms),nomeR(t.r),comeVa(t.G),'',()=>apriRiga(t.r)))));
    q.append(el('h2','capt','Tutte le '+QUANTE),bott('Esplorale sulla scacchiera',()=>apriO({id:'',t:'Aperture',d:'Scegli la prima mossa',c:'w',m:'e4'},{da:0}).fuori=true,'tenue'));
    GRUPPI.forEach(([t,d],g)=>{const F_=LB.fam.filter(x=>x.g===g).sort((a,b)=>b.R.length-a.R.length);q.append(piega('g'+g,t,String(F_.reduce((n,x)=>n+x.R.length,0)),()=>[el('p','',d+'.'),...F_.map(x=>rigaI(pedina(x.m.ms),x.n,mosseT(x.m.ms),x.R.length>1?String(x.R.length):'',()=>x.R.length>1?entraIn('fam:'+x.i):apriRiga(x.m)))]))})}
  else q.append(el('h2','capt','Tutte le '+QUANTE),el('p','vuoto',LB.stato==='no'?'Il catalogo non si è scaricato: serve la rete, la prima volta.':'Apro il catalogo…'));
  z.append(barraCerca());f.append(z,tr,q);if(cercato)requestAnimationFrame(trovate);return[testaP('Aperture',()=>entraIn('')),i,f]}
// una famiglia: l'idea, la linea principale, e le varianti raccolte per ramo
function pagFamiglia(F_){const i=el('div','invito'),f=el('div','foglio'),q=el('div','sez'),rami=new Map(),st=STUDIO.filter(s=>{let z=LB.rad,r=null;for(const x of s.m.split(' ')){z=z&&z.f[nudoS(x)];if(z&&z.r)r=z.r}return r&&r.fam===F_&&s.id!==SPIEGA[F_.n]});
  i.append(el('p','',IDEAF[F_.n]||`${varianti(F_.R.length)} nel catalogo. Comincia con ${mosseT(F_.m.ms)}.`),bott('Guardala commentata',()=>apriFam(F_),'pieno'));if(st.length)q.append(el('h2','','Spiegate mossa per mossa'),...st.map(rigaSt));
  for(const r of F_.R){const[a,...b]=r.v.split(', ');if(!rami.has(a))rami.set(a,[]);rami.get(a).push([r,b.join(', ')])}
  q.append(el('h2',st.length?'capt':'','Le varianti'));for(const[a,L_]of[...rami].sort((x,y)=>(x[0]?1:0)-(y[0]?1:0)||y[1].length-x[1].length)){L_.sort((x,y)=>x[0].ms.length-y[0].ms.length);if(!a){q.append(...L_.map(([r])=>rigaC(r,r===F_.m?'Il punto di partenza':'Con '+num(r.ms.length-1)+r.ms[r.ms.length-1])));continue}
    if(L_.length===1)q.append(rigaC(L_[0][0],Mai(a)+(L_[0][1]?', '+L_[0][1]:'')));else q.append(piega('f'+F_.i+a,Mai(a),String(L_.length),()=>L_.map(([r,b])=>rigaC(r,b?Mai(b):Mai(a)))))}
  f.append(q);return[testaP(F_.n,()=>entraIn('aperture')),i,f]}
