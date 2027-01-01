
// ---------- Casa 65: le partite celebri raccontate a voce. Le storie stanno in storie.js, la voce e i tempi sono quelli della regia
// Una storia è una fila di scene: ognuna parte da una posizione e, mentre la voce parla, può giocare altre mosse (N.passi: a quale lettera, che cosa fare).
// Arrivata a una domanda la regia si ferma e tocca a chi ascolta. Gg è la storia aperta, casa dice quale delle due pagine di Impara si vede
// Lo stesso motore fa andare le origini delle aperture (origini.js), che però stanno nella pagina Aperture: sono quelle che hanno ap
const SERIE='Casa 65';let Gg=null,casa=false,posG=0;
function montaG(s){const U=s.m.match(/.{4}q?/g),pp=M.partita(INIZIO,U),sc=[],sa=sueG(s.g)[0]!==s;let p=0,fin=null;
  for(const[k,t,o={}]of s.r){while(p+1<k)sc.push({p:++p});let x='',v=null,giu;const dove=[];for(const c of t)c==='|'?dove.push(x.length):x+=c;
    // una variante: le mosse senza segno si giocano prima della frase, le altre quando la voce ci arriva. fin è dove si è fermata, per chi la continua (w)
    if(o.v){let f=(o.w?fin:pp[k]).fen;const V=o.v.map(u=>{const P=M.dopo(f,u);P.u=u;f=P.fen;return P}),n=V.length-dove.length;v=n?V[n-1]:o.w?fin:pp[k];for(const P of V.slice(0,Math.max(0,n-1)))sc.push({p:k,v:P});giu=dove.map((i,j)=>({i,P:V[n+j]}));fin=V[V.length-1]||v}
    // le mosse di una scena: dove c'è il segno, oppure distribuite lungo tutta la frase
    else{const n=o.a?o.a-k:dove.length;giu=Array.from({length:n},(_,i)=>({i:o.a?Math.round(x.length*(.08+.84*i/n)):dove[i],P:pp[k+1+i]}));p=k+n}
    sc.push({...o,p:k,v,x,giu})}
  // la parte da giocare di un'apertura: ogni mossa di chi ascolta è una domanda che aspetta quanto serve, e la risposta dell'altro si gioca mentre la voce parla
  let ul=pp[pp.length-1];if(s.gi){const G=M.partita(INIZIO,s.gi.m.match(/.{4}/g)),{x:X,c,da=0,via=''}=s.gi,i0=da+((da%2===1)===(c==='b')?0:1);ul=G[G.length-1];
    // in una variante le prime mosse si sanno già: scorrono da sole, mentre la voce dice da dove si parte
    if(da)sc.push({p:0,l:c,x:via,v:G[0],giu:Array.from({length:da},(_,i)=>({i:Math.round(via.length*(.08+.84*i/da)),P:G[i+1]})),dopo:200});
    X.forEach((t,n)=>{const[a,no={}]=[].concat(t),i=i0+2*n,y=a.indexOf('|'),z={p:0,l:c,x:a.replace('|',''),v:ul,giu:[],dopo:300};if(n<X.length-1)Object.assign(z,{v:G[Math.max(da,i-1)],giu:y<0?[]:[{i:y,P:G[i]}],q:{ok:[s.gi.m.substr(i*4,4)],no,gi:true}});sc.push(z)})}
  return{s,sa,pp,sc,ul,i:0,P:pp[0],u:null,nome:sa,fine:false,q:null,prese:0}}
const durataG=(sc,da=0)=>sc.slice(da).reduce((n,z)=>n+(z.x?z.x.length/13+((z.prima||0)+(z.dopo||0)+250)/1000:.75),0),minutiG=t=>{const m=Math.max(1,Math.round(t/60));return m===1?'1 minuto':m+' minuti'};
// mette in scena la k: posizione, testo e mosse da giocare. Risponde vero se sulla scacchiera è cambiato qualcosa
function mostraG(g,k,x){const z=g.sc[k],prima=g.P;g.i=k;g.fine=false;if(z.n)g.nome=true;g.P=z.v||g.pp[z.p];g.u=g.P===g.pp[0]?null:g.P.u||null;sel=-1;QI().segni=[];QI().frecce=(z.f||[]).map(u=>[u,'si']);
  if(x)IN({x,passi:z.giu.map(q=>({i:q.i,f(){if(Gg!==g||g.i!==k||ctx!=='impara')return;g.P=q.P;g.u=q.P.u;luciPassa();disegna(true)}}))});return g.P!==prima}
const sceneG=(g,da)=>{let fin=g.sc.findIndex((z,i)=>i>=da&&z.q);if(fin<0)fin=g.sc.length-1;return{fin,testo:async k=>{const z=g.sc[k];return z.x?{x:z.x,prima:z.prima||0,dopo:z.dopo||0}:{x:'',muta:true}},
  mostra(k,x){if(Gg!==g)return;const mossa=mostraG(g,k,x);if(ctx==='impara')tutto(mossa)},finita(){if(Gg===g)g.sc[fin].q?chiediG(g):fineG(g)}}};
const raccontaG=(g,k)=>{spegniQ(g);if(!k){g.nome=g.sa;g.prese=0}regiaParti(sceneG(g,k),k)};
let daG='';function apriG(id){const s=[...STORIE,...ORIGINI,...VARIANTI].find(s=>s.id===id),qui_=ctx==='impara'?dentro:'';zitto();regiaFerma();zittaVoce();if(!Gg){if(!L)posG=quota();daG=s.ap?/^(fam|ori):/.test(qui_)?qui_:'aperture':/^chi:/.test(qui_)?qui_:''}chiudiI();ctx='impara';if(!s.ap)casa=true;uso(s.ap?'apertura':'storia',id);const g=Gg=montaG(s);mostraG(g,0,g.sc[0].x);tutto();scorri(0,0);raccontaG(g,0)}
function chiudiG(){const y=posG;if(!Gg.s.ap)casa=true;chiudiI();dentro=daG;tutto();scorri(0,y)}
// ---- la domanda resta scritta finché non si risponde: si prova sulla scacchiera, si chiede di vederla, o si aspetta e il racconto va avanti da solo
const spegniQ=g=>{if(g&&g.q){clearTimeout(g.q.t);g.q=null}},vediG=g=>['Fammela vedere',()=>raccontaG(g,g.i+1),1];
// Quando si sfoglia a mano, o quando si gioca l'apertura (gi), il racconto invece aspetta
const frasiG=(g,n)=>(g.sc[g.i].x.match(/[^.?!]+[.?!]+/g)||[g.sc[g.i].x]).slice(-n).join('').trim(),contaG=(g,k)=>{if(!g.s.ap)uso('storia-mossa',k)};
function chiediG(g,ferma=g.sc[g.i].q.gi){contaG(g,'chiesta');const q=g.q={n:0,t:ferma?0:setTimeout(()=>{if(Gg===g&&g.q===q&&!document.hidden)raccontaG(g,g.i+1)},26000)};IN({tit:'Tocca a te',x:frasiG(g,2),mot:ferma?'':'Muovi tu, o fra poco vado avanti io.',b:[vediG(g)]});tutto()}
async function muoviG(u){const g=Gg,z=g.sc[g.i].q;clearTimeout(g.q.t);zittaVoce();
  if(z.ok.includes(u)){if(!g.q.n)g.prese++;contaG(g,g.q.n?'dopo':'primo');spegniQ(g);g.P=M.dopo(g.P.fen,u);g.u=u;QI().frecce=[];IN({tit:'È proprio quella',tono:'si',nulla:1});tutto(true);const k=g.i+1;await aspetta(z.gi?650:1000);if(Gg===g&&!Reg.on&&!g.q)raccontaG(g,k);return}
  g.q.n++;const dice=k=>{const c=Object.keys(z.no).find(x=>x.split(' ').includes(k));return c&&z.no[c]};let t=dice(u)||dice(u.slice(0,2))||z.no['']||'Così diventa un’altra partita. '+frasiG(g,1);
  // mentre si gioca l'apertura, al secondo sbaglio la mossa si accende
  if(z.gi&&g.q.n>1){t='È questa: guarda le case accese.';QI().frecce=[[z.ok[0],'si']]}IN({tit:'Non è quella',tono:'no',x:t,b:[vediG(g)]});tutto();di(t)}
// ---- la fine: chi era, che cosa rubargli, e da dove continuare
function fineG(g){const s=g.s,Q=g.sc.filter(z=>z.q).length,n=g.prese,voto=n?{fb:n===Q?'Le hai trovate tutte, al primo colpo.':n===1?`Una mossa su ${Q} l’hai trovata al primo colpo.`:`Al primo colpo hai trovato ${n} mosse su ${Q}.`,tono:'si'}:{};g.fine=g.nome=true;g.P=g.ul;g.u=g.ul.u;if(s.ap)prog.studi[s.id]=1;else(prog.casa=prog.casa||{})[s.id]=1;QI().frecce=[];uso(s.ap?'apertura-fine':'storia-fine',s.id);
  // un'apertura finisce con una partita vera, che comincia da lì. I tasti devono vedersi: se sotto la scacchiera c'è poco posto si dice meno
  if(s.ap){const altra=dopoN(s),st=s.di?s.st:s.ap,posto=innerHeight-(innerWidth<640?innerWidth:270);IN({tit:s.t,...voto,x:posto<330&&n?'':s.chi+(posto<446?'':` Da ricordare: ${s.ruba[0].toLowerCase()+s.ruba.slice(1)}`),b:[['Giocala adesso',()=>giocaN(s),1],...(altra?[[`Ascolta ${ilN(altra)}`,()=>apriG(altra.id)]]:[]),...(st?[['Rivedila mossa per mossa',()=>apriStudio(st)]]:[])]});return tutto()}
  const altra=dopoG(s.g),[t,che,id]=s.poi;IN({tit:chiG(s),...voto,x:`${s.dove}, ${s.avv}. Da rubare: ${s.ruba[0].toLowerCase()+s.ruba.slice(1)}`,b:[...(altra?[[`Ascolta «${altra.t}»`,()=>apriG(altra.id),1]]:[]),['Il suo dossier',()=>apriChi(s.g,'dossier')],[t,()=>{if(che==='lez')apri(id);else apriStudio(id)}]]});tutto()}
const primaG=(g,d)=>{for(let i=g.i+d;i>=0&&i<g.sc.length;i+=d)if(g.sc[i].x)return i;return-1};
// avanti e indietro di una scena: se stava raccontando continua da lì, altrimenti si legge
function saltaG(d){const g=Gg,k=g.fine&&d<0?g.sc.length-1:primaG(g,d);if(k<0)return;const va=Reg.on&&!Reg.ferma;if(va)return raccontaG(g,k);spegniQ(g);regiaFerma();zittaVoce();const z=g.sc[k],u=z.giu[z.giu.length-1];tutto(mostraG(g,k,z.x));if(z.q){if(u){g.P=u.P;g.u=u.P.u}return chiediG(g,true)}if(u)luciVoce(z.x,{ms:1500+z.x.length*50})}
const GIG={ora:()=>Gg.P,girata:()=>(Gg.sc[Gg.i].l||Gg.s.c)==='b',ultima:()=>Gg.u,mosse:p=>p.leg,puoi:()=>!!Gg.q,muovi:muoviG,tocco(){if(Gg.q)clearTimeout(Gg.q.t);return false},bloccato(t){Object.assign(QI().N,{tit:t,x:'',tono:'no'});tutto()},
  testa(){const g=Gg,s=g.s;return titolo(s.t,s.ap?s.dove:g.nome?chiG(s)+', '+s.dove:SERIE,g.fine||g.q?null:minutiG(durataG(g.sc,g.i)),chiudiG)},
  barra(){const g=Gg;return[['Scena precedente','su',()=>saltaG(-1),!g.fine&&primaG(g,-1)<0,'tondo'],tastoPlay(()=>raccontaG(g,g.q?g.i+1:g.fine?0:g.i)),['Scena successiva','giu',()=>saltaG(1),g.fine||primaG(g,1)<0,'tondo'],[String(Reg.vel).replace('.',',')+'×',0,velocita,0,'sc vel_']]},
  spunti:()=>[],fen:()=>Gg.P.fen,fatti:async()=>`Chi impara ascolta ${Gg.s.ap?'come è nata un’apertura':'il racconto di una partita celebre'}, «${Gg.s.t}».\n`+await quadroPos(Gg.P,null)};
// ---- chi è già stato scoperto, e che cosa ascoltare dopo
const chiG=s=>GENTE.find(p=>p.id===s.g).n,F65=()=>prog.casa||{},sueG=g=>STORIE.filter(s=>s.g===g),primeG=()=>STORIE.filter(s=>sueG(s.g)[0]===s),noto=g=>sueG(g).length>0&&!!F65()[sueG(g)[0].id],daS=s=>!(s.ap?prog.studi:F65())[s.id];
const dopoG=g=>(g&&noto(g)&&sueG(g).find(daS))||primeG().find(daS)||STORIE.find(daS);
function rigaG(s,nomi){const p=GENTE.find(x=>x.id===s.g),chi=nomi&&noto(s.g),n=sueG(s.g).length,b=bott(null,()=>chi?apriChi(s.g):apriG(s.id),'partita'),k=el('span','quadretto carta'),d=el('span','dati'),z=el('small');k.append(figura(s.fig));
  z.append(el('b','',chi?(n>1?n+' partite e il dossier':'La partita e il dossier'):daS(s)?minutiG(durataG(montaG(s).sc)):s.dove));d.append(el('span','tp',chi?p.n:s.t),el('span','contro',chi?`${s.t}, ${s.dove}`:daS(s)?s.d:Mai(s.avv)),z);b.append(k,d);return b}
// ---- la pagina, accanto alle lezioni
function pagCasa(){const u=dopoG(),v=u||STORIE[0],i=el('div','invito'),f=el('div','archivio modi');
  i.append(el('p','','Sulla scacchiera le case sono sessantaquattro. La sessantacinquesima è quella di chi ci sta seduto davanti. Storie vere: chi le ha giocate lo scopri ascoltando.'),bott((u?'Ascolta':'Riascolta')+` «${v.t}»`,()=>apriG(v.id),'pieno'));
  for(const s of primeG())f.append(rigaG(s,true));return[i,f]}
// ---- la pagina di una persona: le sue partite e il suo dossier
let faccia='partite';const letti=new Set();
function apriChi(g,f='partite'){if(f==='dossier')uso('dossier',g);faccia=f;casa=true;ctx='impara';if(Gg)chiudiI();entraIn('chi:'+g)}
function pagChi(g){const p=GENTE.find(x=>x.id===g),c=el('div','copertina carta chi_'),t=el('div'),su=bott(null,()=>{casa=true;entraIn('')},'','su'),d=el('div','capitoli');su.setAttribute('aria-label','Torna a '+SERIE);t.append(el('h1','',p.n.replace(' ','\n')),el('p','',p.anni));c.append(disegno('chi-'+g,p.alt),su,t);
  for(const[n,v]of[['Partite','partite'],['Dossier','dossier']]){const b=bott(n,()=>{if(faccia===v)return;faccia=v;if(v==='dossier')uso('dossier',g);tutto()});b.setAttribute('aria-pressed',faccia===v);d.append(b)}
  return[c,d,...(faccia==='dossier'?[dossierDi(p)]:sueDi(p))]}
function sueDi(p){const S_=sueG(p.id),u=S_.find(daS),v=u||S_[0],i=el('div','invito'),f=el('div','archivio modi');i.append(el('p','',p.invito),bott((u?'Ascolta':'Riascolta')+` «${v.t}»`,()=>apriG(v.id),'pieno'));for(const s of S_)f.append(rigaG(s));return[i,f]}
// un testo con i rimandi: portano a una storia, a una persona già scoperta o a un'apertura
function rinvii(e,t){for(const x of t.split(/(\[[^\]]+\])/)){const m=/^\[([^|]+)\|(\w+):(\w+)\]$/.exec(x);if(!m){e.append(tip(x));continue}const[,n,k,id]=m,s=k==='s'&&STORIE.find(q=>q.id===id),va=s?()=>apriG(id):k==='g'&&noto(id)?()=>apriChi(id,'dossier'):k==='ap'?()=>apriStudio(id):0;
  const b=va?bott(n,va,'rinvio'):tip(n);if(k!=='s'){e.append(b);continue}const u=el('span','unito');u.append('«',b,'»');e.append(u)}return e}
function dossierDi(p){const f=el('div','foglio dossier'),q=el('div','sez'),r=el('figure'),dl=el('dl'),h=(n,...x)=>{const k=p.id+n,d=document.createElement('details'),s=document.createElement('summary');d.open=letti.has(k);d.ontoggle=()=>{d.open?letti.add(k):letti.delete(k);velo()};s.append(el('h2','',n));d.append(s,...x);return d};
  // il ritratto: la fotografia, se c'è, altrimenti il pezzo inciso della prima storia
  if(p.foto){const i=new Image;i.src='img/'+p.foto[0];i.alt=p.n;r.append(i);if(p.foto[1])r.append(el('figcaption','',p.foto[1]))}else{r.className='inciso';r.append(figura(sueG(p.id)[0].fig))}
  for(const[a,b]of p.scheda)dl.append(el('dt','',a),el('dd','',b));const n=el('div','cifre');for(const[a,b]of p.cifre){const d=el('div');d.append(el('b','',a),el('small','',b));n.append(d)}
  const o=el('ol','anni');for(const[a,t]of p.date){const l=el('li');l.append(el('b','',a),rinvii(el('span'),t));o.append(l)}const u=el('ul','fonti');for(const[t,l]of p.fonti){const li=el('li'),a=el(l?'a':'span','',t);if(l){a.href=l;a.target='_blank';a.rel='noopener'}li.append(a);u.append(li)}
  if(!letti.has(p.id)){letti.add(p.id);letti.add(p.id+p.cap[0][0])}
  q.append(el('h2','nome_',p.intero),el('p','sotto_',Mai(p.chi)+'.'),r,dl,...p.testo.map(t=>rinvii(el('p'),t)),n,...p.cap.map(([t,x])=>h(t,...x.map(y=>rinvii(el('p'),y)))),h('Anno per anno',o),h('Le fonti',u));f.append(q);return f}
