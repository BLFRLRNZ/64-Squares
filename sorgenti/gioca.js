
// ---------- la partita
const PART=()=>P[P.length-1],altrui=p=>S.mode!=='0'&&p.w!==(S.me==='w'),segue=()=>S.mode!=='0'&&(S.coach==='errori'||S.coach==='sempre'),rifai=()=>{P=M.partita(INIZIO,S.mosse)},GN=n=>{C.gioca.N=n;return n};
const tocc=()=>vista==null&&!PART().fine&&!pausa;
function targaGioco(w){const p=F.gioca.ora(),due=S.mode==='0',qui=tocc()&&PART().w===w;
  const sub=due?(qui?(p.sc?'scacco! ':'')+'tocca a te':''):qui&&pensa?'sta pensando…':qui&&rotto?S.say||'non ha mosso':qui&&S.mode==='k'?'scrivi «tocca a te» nella chat':S.say?'«'+S.say+'»':'';
  return targa(w,qui&&pronto&&(due||!!pensa),due?(w?'Bianco':'Nero'):AVV[S.mode],sub,p,apriDlg)}
// la riga sotto la scacchiera: a chi tocca, che cosa sta succedendo
function statoGioco(){const p=F.gioca.ora(),io=S.me==='w',mia=tocc()&&(S.mode==='0'||PART().w===io);return stato(avviso||(vista!=null?(vista?'Mossa '+(vista+1>>1):'L’inizio'):!pronto?'Riprendo la partita…':guarda?'Il maestro guarda…':mia?(p.sc?'Scacco!':'Tocca a te'):'Il maestro'),S.mode==='0'?null:presi(io,p))}
function altroGioco(){const p=PART();menu([['Nuova partita','nuova',apriDlg],S.mosse.length>3&&!p.fine?['Riguardala fin qui','play',()=>riguarda()]:null,['Gira la scacchiera','flip',()=>{S.flip=!S.flip;tutto()}]])}
F.gioca={pagina:()=>false,ora:()=>vista!=null?P[vista]:PART(),girata:()=>S.flip,ultima:()=>F.gioca.ora().u,mosse:p=>p.leg,muovi:gioca,chiudi(){},
  puoi:()=>pronto&&vista==null&&!pausa&&!guarda&&!PART().fine&&!altrui(PART()),bloccato:t=>{avviso=t;tutto();clearTimeout(F.gioca.t);F.gioca.t=setTimeout(()=>{avviso='';vedi('gioca')},3500)},
  bollo(){const i=(vista??S.mosse.length)-1,n=S.note[i];return n&&TIPI[n.v]&&segue()?{c:S.mosse[i].slice(2,4),v:n.v}:null},
  conBarra:()=>S.barra,val(){for(let n=S.mosse.length;n>=0&&n>S.mosse.length-3;n--){const q=P[n];if(q.fine)return{p:q.fine==='matto'?(q.w?-1:1):0,t:q.fine==='matto'?'matto':'½'};const a=An.get(S.mosse.slice(0,n).join(' '))?.r;if(a)return{p:prob(a.linee[0])*(q.w?1:-1),t:breve(a.linee[0],q.w)}}return{p:0,t:'0,0'}},
  testa:()=>graf()?testaG():targaGioco(S.flip),piede:()=>graf()?piedeG():S.mode==='0'&&!avviso?targaGioco(!S.flip):statoGioco(),
  barra(){const p=PART(),no=!pronto,G=graf(),altro=['Altro','altro',altroGioco,0,'tondo altro'],ch=[['Chiedi',0,()=>apriChiedi(true),no||guarda,'sc']];
    if(vista!=null)return[['Mossa precedente','su',()=>guardaMossa(vista-1),vista<1,'tondo'],['Mossa successiva','giu',()=>guardaMossa(vista+1),vista>=P.length-1,'tondo'],['Torna alla partita',0,()=>guardaMossa(P.length-1),0,'pr']];
    if(pausa)return[['Riprova',0,annulla,0,'pr'],['Va bene così',0,()=>{pausa=false;C.gioca.frecce=[];zitto();zittaVoce();avanti();tutto()},0,'sc'],...(parlo()?[['Chiedi al maestro','chiedi',()=>apriChiedi(true),0,'tondo']]:[])];
    if(rotto)return[['Fai riprovare Claude',0,()=>{S.say='';avanti();tutto()},0,'pr'],['Cambia',0,apriDlg,0,'sc'],...(G?[]:[altro])];
    if(p.fine)return G?[['Com’è andata',0,()=>riguarda({tab:'riepilogo'}),0,'pr'],['Nuova partita',0,apriDlg,0,'sc']]:[['Riguardala',0,()=>riguarda(),0,'pr'],['Nuova partita',0,apriDlg,0,'sc'],altro];
    if(G)return[passoAiuto===2&&parlo()?['Perché?',0,perche,no,'pr']:[passoAiuto===1?'Mostrala':'Un indizio',0,aiuto,no||altrui(p)||guarda,'pr'],...(parlo()?ch:[['Minacce',0,minacce,no||altrui(p)||guarda,'sc']]),['Annulla la mossa','undo',annulla,no||!S.mosse.length,'tondo undo']];
    return[passoAiuto===2&&parlo()?['Perché?','aiuto',perche,no,'pr']:[passoAiuto===1?'Mostrala':'Indizio','aiuto',aiuto,no||altrui(p)||guarda,'pr'],...(parlo()?ch:[['Minacce',0,minacce,no||altrui(p)||guarda,'sc']]),['Annulla la mossa','undo',annulla,no||!S.mosse.length,'tondo undo'],altro,...(cePer()?[['Ascolta il maestro','voce',ascolta,0,'onde']]:[])]},
  quadro(){if(!S.mosse.length)return null;const h=el('h3','','Le mosse');const r=[h,filaMosse(P,segue()?S.note:{},vista??S.mosse.length,guardaMossa)];if(S.who)r.push(el('p','chi',S.who));return r},
  spunti:()=>PART().fine||vista!=null?[]:[...(pronto&&tocc()&&!guarda&&!altrui(PART())?[['Che cosa minaccia?',minacce]]:[]),'Che piano ho?','Chi sta meglio?'],riserbo:()=>pausa?' Non dire la mossa migliore, a meno che la chieda in modo esplicito.':'',fenProva:()=>pausa?P[P.length-2].fen:F.gioca.ora().fen,
  async fatti(){if(pausa)return quadroErrore(S.mosse,P,S.mosse.length-1,S.note[S.mosse.length-1],S.me);const i=vista??S.mosse.length,p=P[i],a=p.fine?null:await analisi(S.mosse.slice(0,i)),n=S.note[i-1];
    return[S.mode==='0'?'Giocano in due sulla stessa scacchiera.':'Chi impara gioca col '+(S.me==='w'?'bianco':'nero')+'.','Mosse giocate: '+(elenco(P,i)||'nessuna'),p.fine?'La partita è finita. '+esito(p)+'.':'',await quadroPos(p,a),n&&n.x?`Ultima mossa ${p.san}: ${TIPI[n.v][1].toLowerCase()}. ${n.x}`:''].filter(Boolean).join('\n')}};
function guardaMossa(i){if(pausa||guarda||i<0)return;zitto();sel=-1;C.gioca.frecce=[];C.gioca.segni=[];vista=i>=P.length-1?null:i;const n=S.note[i-1];if(vista!=null)GN({v:n&&segue()?n.v:'',tit:i?num(i-1)+P[i].san:'La posizione di partenza',x:n&&segue()?n.x:''});else{GN({});if(PART().fine)avanti(true)}tutto(true);inVista()}
async function quadroErrore(ms,pp,n,v,me){const p=pp[n],a=await analisi(ms.slice(0,n)),d=pp[n+1].fine?null:await analisi(ms.slice(0,n+1),{mpv:1});
  return['Ha mosso il '+(p.w?'bianco':'nero')+(me?(p.w===(me==='w')?', cioè chi impara.':', cioè l’avversario di chi impara.'):'.'),'Mosse giocate prima: '+(elenco(pp,n)||'nessuna'),'Posizione prima della mossa:',...pezziTesto(p.fen),`Mossa giocata: ${pp[n+1].san}. Giudizio: ${v?TIPI[v.v][1].toLowerCase()+'. '+v.x:'non dato'}`,
    ...(d?['Seguito migliore per l’avversario: '+fila(d.linee[0])+' ('+vant(d.linee[0],!p.w)+').']:[]),...(a?['Mossa migliore al suo posto: '+fila(a.linee[0])+' ('+vant(a.linee[0],p.w)+').']:[])].join('\n')}
let RG={id:'',stato:{}};let gestiOra=[];const raccontoGioco=(pp,ms,me)=>{if(RG.id!==S.id)RG={id:S.id,stato:{}};return Racconto(M,Occ,ARCHIVIO,{pp,mosse:ms,me:me||S.me,nomi:apertura(pp).nomi,usate:detti,seme:Date.now()&0x7fffffff,stato:RG.stato})};
const valoreA=(ms,pp,i)=>{const p=pp[i];if(p.fine)return p.fine==='matto'?(p.w?-100:100):0;const k=An.get(ms.slice(0,i).join(' ')),l=k&&k.r&&k.r.linee[0];return l?Math.round(prob(l)*(p.w?100:-100)):null};
// senza Claude il maestro segue la partita da solo: dice che cosa vuole l'avversario, non che cosa giocare
async function seguiMossa(n){const g=giro,ms=S.mosse.slice(),pp=P;GN({x:'Guardo che cosa vuole fare…'});maestro();const v=await giudizio(ms,n,pp,{mpv:2,ms:500},n<apertura(pp).fine);if(g!==giro||S.mosse.length!==ms.length)return;if(v){const k=An.get(ms.join(' '));await arricchisci(v,pp,n+1,k&&k.r&&k.r.linee[0],msNulla());if(g!==giro||S.mosse.length!==ms.length||pausa)return}
  const R=raccontoGioco(pp,ms),t=v?R.segui(n,v,valoreA(ms,pp,n),valoreA(ms,pp,n+1)):'';ricordi('detti',detti);if(C.gioca.N.v||C.gioca.N.tit)return;GN(t?{x:t,gesti:R.gestiDi()}:{});if(ctx!=='gioca')return;vedi('gioca');if(t)di(testoN())}
async function gioca(u){chiede=false;const n=S.mosse.length,me=C.gioca;zitto();zittaVoce();me.frecce=[];passoAiuto=0;if(!n)S.id=nuovoId();S.mosse.push(u);rifai();GN({});
  if(!segue()||PART().fine){if(S.coach!=='no'&&S.mode!=='0')segna(n);avanti();return tutto(true)}
  guarda=true;tutto(true);const g=giro,ms=S.mosse.slice(),pp=P,v=await giudizio(ms,n,pp,{},n<apertura(pp).fine);if(g!==giro)return;guarda=false;
  if(v&&MALE.test(v.v)&&daSolo()){guarda=true;await minacciaRisposta(v,pp[n+1],msNulla());if(g!==giro)return;guarda=false;const R=raccontoGioco(pp,ms),r=R.avverti(n,v,valoreA(ms,pp,n),valoreA(ms,pp,n+1));gestiOra=R.gestiDi();if(r){v.x0=v.x;v.x=r}ricordi('detti',detti)}else gestiOra=[];
  if(v){S.note[n]=v;GN(MALE.test(v.v)||v.v==='ottima'||v.v==='geniale'?{v:v.v,x:v.x,gesti:gestiOra}:v.v==='libro'?{v:v.v,x:apertura(P).nome}:{v:v.v});if(MALE.test(v.v)||v.v==='geniale')di(TIPI[v.v][1]+'. '+v.x);
    if(STOP.test(v.v)){pausa=true;me.frecce=v.r?[[v.r,'no']]:[];vedi('gioca');if(ctx==='gioca')spiegaErrore();return}}
  avanti();vedi('gioca')}
async function segna(n){const g=giro,v=await giudizio(S.mosse.slice(),n,P,{},n<apertura(P).fine);if(g===giro&&v){S.note[n]=v;salva()}}
function spiegaErrore(){const v=S.note[S.mosse.length-1];parla(`Chi impara può ancora ritirare la mossa e ha già letto questa frase: «${v.x}» Non ripeterla, continua da lì. In due o tre frasi spiega che cosa va storto e dai un indizio per cercare una mossa migliore. Non dire qual è la mossa migliore.`,{dopo:true})}
function avanti(muta){pausa=false;fermaAvv();const p=PART();
  if(p.fine){const bene=p.fine==='matto'&&S.mode!=='0'&&p.w!==(S.me==='w');GN({tit:esito(p,S.mode==='0'?'':S.me),tono:bene?'si':'',x:graf()?'Vediamo com’è andata, mossa per mossa.':'Riguardiamola insieme: riparte dalla prima mossa e la commento man mano.'});archivia();if(!muta&&ctx==='gioca')di(testoN());return}
  if(!pronto)return;if(!altrui(p)){if(S.coach!=='no'&&S.mode!=='0')analisi(S.mosse.slice());return}
  if(S.mode==='k')return;if(MOD[S.mode])return void chiediMossa();
  const g=giro;pensa=true;Promise.all([calcola({tipo:'gioca',fen:INIZIO,mosse:S.mosse.slice(),...(S.mode[0]==='s'?{sf:true,liv:'4',elo:+S.mode.slice(1)||0,ms:1200}:{liv:S.mode})}),aspetta(segue()&&/migliore|ottima|geniale/.test(S.note[S.mosse.length-1]?.v)?1250:500)]).then(([u])=>{if(g!==giro||!u)return;pensa=null;risponde(u)})}
function risponde(u){S.mosse.push(u);rifai();if(vista!=null){vista=null;C.gioca.frecce=[]}const p=PART();avanti();vedi('gioca',true);
  if(S.coach==='sempre'&&S.mode!=='0'&&!p.fine&&ctx==='gioca'){if(daSolo())return void seguiMossa(S.mosse.length-1);GN({});parla('L’avversario ha appena giocato '+p.san+'. In massimo tre frasi: di’ che cosa vuole fare con questa mossa e a che cosa conviene pensare adesso. Non dire la mossa migliore.')}}
function fermaAvv(){if(pensa&&pensa.abort)pensa.abort();pensa=null;rotto=false}
function annulla(){if(!S.mosse.length)return;sordo=Date.now()+5000;fermaAvv();zitto();zittaVoce();daCapo();guarda=false;const era=pausa,x=C.gioca.N;pausa=false;C.gioca.frecce=[];vista=null;passoAiuto=0;let n=S.mosse.length-1;while(n>0&&S.mode!=='0'&&(n%2===0)!==(S.me==='w'))n--;
  S.mosse=S.mosse.slice(0,n);for(const k in S.note)if(+k>=n)delete S.note[k];S.say='';rifai();GN(era?{tit:'Cerca un’altra mossa',x:x.x,voce:x.voce}:{});avanti();tutto()}
function nuova(me){chiede=false;sordo=Date.now()+5000;fermaAvv();zitto();zittaVoce();regiaFerma();daCapo();guarda=pausa=false;vista=null;sel=-1;passoAiuto=0;Object.assign(C.gioca,{frecce:[],segni:[],chat:[]});S={...S,id:nuovoId(),mosse:[],note:{},say:'',who:'',me,flip:me==='b'};rifai();GN(saluto());ctx='gioca';avanti();tutto();di(C.gioca.N.x);scrollTo(0,0)}
const saluto=()=>S.coach==='no'?{x:'Buona partita.'}:segue()?{x:'Gioca pure, con calma. Se una mossa ti costa cara ti fermo prima che l’avversario risponda.'}:{x:'Buona partita. Se vuoi un parere, chiedi.'};
async function chiediMossa(){if(!sample){rotto=true;S.say='qui Claude non è disponibile: scegli il computer';return}
  const c=pensa=new AbortController(),p=PART(),g=giro,want=S.mode;
  const prompt='Stai giocando a scacchi contro una persona. Giochi col '+(p.w?'bianco':'nero')+' e tocca a te.\nPosizione (FEN): '+p.fen+'\nMosse finora: '+S.mosse.join(' ')+'\nMosse legali: '+p.leg.map(m=>m.u+' ('+M.dopo(p.fen,m.u).san+')').join(', ')+
  '\nScegli la mossa migliore: controlla prima matti, scacchi, catture e pezzi lasciati in presa. Rispondi solo con JSON: {"mossa":"una delle mosse legali, es. e2e4","frase":"breve commento in italiano, massimo 15 parole"}';
  try{const res=await sample(prompt,{model:want,modelTier:'default',cache:false,signal:c.signal});if(c!==pensa||g!==giro)return;
    const r=JSON.parse(res.text.slice(res.text.indexOf('{'),res.text.lastIndexOf('}')+1)),m=p.leg.find(m=>m.u===String(r.mossa).slice(0,5).toLowerCase());if(!m)throw{code:'bad'};
    pensa=null;S.who=res.modelApplied===want?'Ultima mossa di '+MOD[want]+'.':MOD[want]+' non è disponibile qui: ha mosso un altro Claude, scelto dalla piattaforma.';S.say=String(r.frase||'').slice(0,160);risponde(m.u)}
  catch(e){if(c!==pensa)return;pensa=null;rotto=true;S.say=e.code==='not_granted'||e.code==='sampling_disabled'?'qui non posso giocare, scegli il computer':e.code==='rate_limited'?'troppe richieste o limite raggiunto, riprova più tardi':'non sono riuscito a muovere';vedi('gioca')}}
const consiglia=(f,pv)=>{gestiOra=[];try{const R=raccontoGioco(P,S.mosse.slice(),S.mode==='0'?(PART().w?'w':'b'):S.me),t=R[f](pv.map(z=>z.s));gestiOra=R.gestiDi();ricordi('detti',detti);return t}catch(e){console.warn('consiglio',e);return''}};
async function aiuto(){zitto();zittaVoce();const g=giro,me=C.gioca;GN({x:'Guardo la posizione…'});maestro();const a=await analisi(S.mosse.slice());if(g!==giro||!a||ctx!=='gioca')return;const l=a.linee[0],x=l.pv[0],da=x.u.slice(0,2),k=perdita(l.pv);
  if(!passoAiuto){passoAiuto=1;me.frecce=[];me.segni=[da];const mie=M.fatti(PART().fen).presa.filter(q=>q.w===PART().w);
    GN({tit:'Un indizio',x:consiglia('indizio',l.pv)||(l.m>0?(l.m===1?'C’è scacco matto in una mossa. ':`C’è un matto in ${l.m} mosse. `):PART().sc?'Sei sotto scacco. ':k===0?'C’è qualcosa da prendere. ':mie.length?`Attenzione: ${ART[mie[0].k]} in ${mie[0].c} è in presa. `:'')+`Guarda bene ${ART[x.p]} in ${da}.`})}
  else{me.segni=[];me.frecce=[[x.u,'si']];GN({tit:'Io giocherei '+x.s,x:consiglia('mostra',l.pv)||(l.m>0?(l.m===1?'È scacco matto.':`Porta al matto in ${l.m} mosse.`):k===0?`Guadagna ${UN[x.c]}.`:k>0?`Poi si può guadagnare ${UN[l.pv[k].c]}.`:''),gesti:gestiOra});passoAiuto=2}
  tutto();inVista();di(testoN())}
const perche=()=>{const f=C.gioca.frecce[0];if(!f)return;const s=M.dopo(PART().fen,f[0]).san;passoAiuto=3;tutto();parla(`Spiega in due o tre frasi perché ${s} è una buona mossa qui.`)};
async function minacce(){passoAiuto=0;zitto();zittaVoce();const p=PART(),g=giro,me=C.gioca,avv=col(!p.w);me.frecce=[];me.segni=[];const dice=n=>{GN(n);tutto();inVista();di(testoN())};if(p.sc)return dice({tit:'Sei sotto scacco',x:'Prima pensa al re: spostalo, metti un pezzo in mezzo o cattura chi dà scacco.'});
  GN({x:'Guardo che cosa vuole fare…'});maestro();const f=p.fen.split(' ');f[1]=p.w?'b':'w';f[3]='-';const a=await calcola({tipo:'analizza',fen:f.join(' '),ms:500,mpv:1});if(g!==giro||!a||ctx!=='gioca')return;const l=a.linee[0],x=l.pv[0],c=x.u.slice(2,4),k=perdita(l.pv);let n;const r=consiglia('pericolo',l.pv);if(r){me.frecce=[[r.u,'no']];return dice({tit:r.matto?'C’è una minaccia di matto':'C’è una minaccia',x:r.x,gesti:gestiOra})}
  if(l.m>0&&l.m<4)n={tit:'C’è una minaccia di matto',x:l.m===1?`Se non fai niente, ${avv} dà matto con ${x.s}.`:`Se non fai niente, ${avv} comincia con ${x.s} e dà matto in ${l.m} mosse.`};
  else if(k===0&&l.p>a.stat+60)n={tit:'C’è una minaccia',x:`Se non fai niente, ${avv} prende ${ART[x.c]} in ${c} ${CON[x.p]}.`};
  else if(k>0&&l.p>a.stat+120)n={tit:'C’è una minaccia nascosta',x:`${Mai(avv)} può giocare ${x.s} e poi prendere ${ART[l.pv[k].c]} in ${l.pv[k].u.slice(2,4)}.`};
  else return dice({tit:'Nessuna minaccia immediata',x:'Hai tempo per il tuo piano. Fatti questa domanda prima di ogni mossa.'});me.frecce=[[x.u,'no']];dice(n)}
