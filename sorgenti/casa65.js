
// ---------- Casa 65: le partite celebri raccontate a voce. Le storie stanno in storie.js, la voce e i tempi sono quelli della regia
// Una storia è una fila di scene: ognuna parte da una posizione e, mentre la voce parla, può giocare altre mosse (N.passi: a quale lettera, che cosa fare).
// Arrivata a una domanda la regia si ferma e tocca a chi ascolta. Gg è la storia aperta, casa dice quale delle due pagine di Impara si vede
const SERIE='Casa 65';let Gg=null,casa=false,posG=0;
function montaG(s){const U=s.m.match(/.{4}/g),pp=M.partita(INIZIO,U),sc=[];let p=0;
  for(const[k,t,o={}]of s.r){while(p+1<k)sc.push({p:++p});let x='',v=null;const dove=[];for(const c of t)c==='|'?dove.push(x.length):x+=c;
    // le mosse di una scena: dove c'è il segno, oppure distribuite lungo tutta la frase
    const n=o.a?o.a-k:dove.length,giu=Array.from({length:n},(_,i)=>({i:o.a?Math.round(x.length*(.08+.84*i/n)):dove[i],p:k+1+i}));
    if(o.v){let f=pp[k].fen;const V=o.v.map(u=>{const P=M.dopo(f,u);f=P.fen;return{P,u}});v=V.pop();for(const z of V)sc.push({v:z})}else p=k+n;
    sc.push({...o,p:k,v,x,giu})}
  return{s,pp,sc,i:0,P:pp[0],u:null,nome:false,fine:false,q:null,prese:0}}
const durataG=(sc,da=0)=>sc.slice(da).reduce((n,z)=>n+(z.x?z.x.length/13+((z.prima||0)+(z.dopo||0)+250)/1000:.75),0),minutiG=t=>{const m=Math.max(1,Math.round(t/60));return m===1?'1 minuto':m+' minuti'};
// mette in scena la k: posizione, testo e mosse da giocare. Risponde vero se sulla scacchiera è cambiato qualcosa
function mostraG(g,k,x){const z=g.sc[k],prima=g.P;g.i=k;g.fine=false;if(z.n)g.nome=true;if(z.v){g.P=z.v.P;g.u=z.v.u}else{g.P=g.pp[z.p];g.u=z.p?g.pp[z.p].u:null}sel=-1;QI().segni=[];QI().frecce=(z.f||[]).map(u=>[u,'si']);
  if(x)IN({x,passi:z.giu.map(q=>({i:q.i,f(){if(Gg!==g||g.i!==k||ctx!=='impara')return;g.P=g.pp[q.p];g.u=g.P.u;luciPassa();disegna(true)}}))});return g.P!==prima}
const sceneG=(g,da)=>{let fin=g.sc.findIndex((z,i)=>i>=da&&z.q);if(fin<0)fin=g.sc.length-1;return{fin,testo:async k=>{const z=g.sc[k];return z.x?{x:z.x,prima:z.prima||0,dopo:z.dopo||0}:{x:'',muta:true}},
  mostra(k,x){if(Gg!==g)return;const mossa=mostraG(g,k,x);if(ctx==='impara')tutto(mossa)},finita(){if(Gg===g)g.sc[fin].q?chiediG(g):fineG(g)}}};
const raccontaG=(g,k)=>{spegniQ(g);if(!k){g.nome=false;g.prese=0}regiaParti(sceneG(g,k),k)};
function apriG(id){zitto();regiaFerma();zittaVoce();if(!Gg&&!L)posG=scrollY;chiudiI();ctx='impara';casa=true;const g=Gg=montaG(STORIE.find(s=>s.id===id));mostraG(g,0,g.sc[0].x);tutto();scrollTo(0,0);raccontaG(g,0)}
function chiudiG(){const y=posG;chiudiI();dentro='';casa=true;tutto();scrollTo(0,y)}
// ---- la domanda: si prova sulla scacchiera, si chiede di vederla, o si aspetta e il racconto va avanti da solo
const spegniQ=g=>{if(g&&g.q){clearTimeout(g.q.t);g.q=null}},vediG=g=>['Fammela vedere',()=>raccontaG(g,g.i+1),1];
function chiediG(g){const q=g.q={n:0,t:setTimeout(()=>{if(Gg===g&&g.q===q&&!document.hidden)raccontaG(g,g.i+1)},26000)};IN({tit:'Tocca a te',x:'Muovi il pezzo che sceglieresti. Se non tocchi niente, fra poco vado avanti io.',b:[vediG(g)]});tutto()}
async function muoviG(u){const g=Gg,z=g.sc[g.i].q;clearTimeout(g.q.t);zittaVoce();
  if(z.ok.includes(u)){if(!g.q.n)g.prese++;spegniQ(g);g.P=M.dopo(g.P.fen,u);g.u=u;IN({tit:'È proprio quella',tono:'si',nulla:1});tutto(true);const k=g.i+1;await aspetta(1000);if(Gg===g&&!Reg.on&&!g.q)raccontaG(g,k);return}
  g.q.n++;const t=z.no[u]||z.no[u.slice(0,2)]||z.no[''];IN({tit:'Non è quella',tono:'no',x:t,b:[vediG(g)]});tutto();di(t)}
// ---- la fine: chi era, che cosa rubargli, e da dove continuare
function fineG(g){const s=g.s,P_=g.pp[g.pp.length-1];g.fine=g.nome=true;g.P=P_;g.u=P_.u;(prog.casa=prog.casa||{})[s.id]=1;const altra=STORIE.find(x=>!prog.casa[x.id]),[t,che,id]=s.poi;
  const Q=g.sc.filter(z=>z.q).length,n=g.prese;QI().frecce=[];IN({tit:s.chi,...(n?{fb:n===Q?'Le hai trovate tutte, al primo colpo.':n===1?`Una mossa su ${Q} l’hai trovata al primo colpo.`:`Al primo colpo hai trovato ${n} mosse su ${Q}.`,tono:'si'}:{}),x:`${s.dove}, ${s.avv}. Da rubare: ${s.ruba[0].toLowerCase()+s.ruba.slice(1)}`,b:[...(altra?[[`Ascolta «${altra.t}»`,()=>apriG(altra.id),1]]:[]),[t,()=>{if(che==='lez')apri(id);else apriStudio(id)}]]});tutto()}
const primaG=(g,d)=>{for(let i=g.i+d;i>=0&&i<g.sc.length;i+=d)if(g.sc[i].x)return i;return-1};
// avanti e indietro di una scena: se stava raccontando continua da lì, altrimenti si legge
function saltaG(d){const g=Gg,k=g.fine&&d<0?g.sc.length-1:primaG(g,d);if(k<0)return;const va=Reg.on&&!Reg.ferma;if(va)return raccontaG(g,k);spegniQ(g);regiaFerma();zittaVoce();const z=g.sc[k];tutto(mostraG(g,k,z.x));if(z.giu.length)luciVoce(z.x,{ms:1500+z.x.length*50})}
const GIG={ora:()=>Gg.P,girata:()=>Gg.s.c==='b',ultima:()=>Gg.u,mosse:p=>p.leg,puoi:()=>!!Gg.q,muovi:muoviG,tocco(){if(Gg.q)clearTimeout(Gg.q.t);return false},bloccato(t){Object.assign(QI().N,{tit:t,x:'',tono:'no'});tutto()},
  testa(){const g=Gg,s=g.s;return titolo(s.t,g.nome?s.chi+', '+s.dove:SERIE,g.fine||g.q?null:minutiG(durataG(g.sc,g.i)),chiudiG)},
  barra(){const g=Gg;return[['Scena precedente','su',()=>saltaG(-1),!g.fine&&primaG(g,-1)<0,'tondo'],tastoPlay(()=>raccontaG(g,g.q?g.i+1:g.fine?0:g.i)),['Scena successiva','giu',()=>saltaG(1),g.fine||primaG(g,1)<0,'tondo'],[String(Reg.vel).replace('.',',')+'×',0,velocita,0,'sc vel_']]},
  spunti:()=>[],fen:()=>Gg.P.fen,fatti:async()=>`Chi impara ascolta il racconto di una partita celebre, «${Gg.s.t}».\n`+await quadroPos(Gg.P,null)};
// ---- la pagina, accanto alle lezioni
function pagCasa(){const F_=prog.casa||{},pr=STORIE.find(s=>!F_[s.id]),u=pr||STORIE[0],i=el('div','invito'),f=el('div','archivio modi');
  i.append(el('p','','Sulla scacchiera le case sono sessantaquattro. La sessantacinquesima è quella di chi ci sta seduto davanti. Storie vere: chi le ha giocate lo scopri ascoltando.'),bott((pr?'Ascolta':'Riascolta')+` «${u.t}»`,()=>apriG(u.id),'pieno'));
  for(const s of STORIE){const b=bott(null,()=>apriG(s.id),'partita'),k=el('span','quadretto carta'+(s.gira?' gira_':'')),d=el('span','dati'),z=el('small');k.append(figura(s.fig));z.append(el('b','',F_[s.id]?s.chi+', '+s.dove:minutiG(durataG(montaG(s).sc))));d.append(el('span','tp',s.t),el('span','contro',s.d),z);b.append(k,d);f.append(b)}return[i,f]}
