
// ---------- solo nella versione per GitHub: trovare un avversario del proprio livello. Si sceglie il tempo e ci si mette in fila; l'arbitro mette insieme chi ha un punteggio vicino, e più si aspetta più si allarga.
// Con l'orologio la ricerca vale finché l'app è aperta (Coda.on, e si richiede ogni pochi secondi); a giorni resta anche ad app chiusa (Coda.G) e arriva una notifica. Chi si trova così non diventa amico: niente foto e niente chat, finché uno non lo chiede
const Coda={on:false,base:0,inc:0,dal:0,k:0,t:0,r:null,guaio:'',G:cassetto('attese')||[]},CADENZEQ=[...CADENZE.slice(1),AGIORNI];let sceltaQ=cassetto('scelta-q')||[600,0];
const tipoQ=c=>c[0]?tipoC(c):'Giornaliera',comeQ=c=>c[0]?tipoQ(c)+', '+durataC(c):durataC(c)+' per ogni mossa',FILAE=['bullet','blitz','rapida','classica','libera','giornaliera'];
// con che punteggio si cerca: quello di quel tipo di partita, o del più vicino (la stessa regola dell'arbitro)
const forzaE=t=>{const k=FILAE.indexOf(t.toLowerCase()),d=x=>Math.abs(FILAE.indexOf(x.tipo)-k),e=[...Punti.E].sort((a,b)=>d(a)-d(b)||a.rd-b.rd)[0];return e?e.elo:livelloP()};
const apriCoda=()=>conProfiloR(()=>vaiR({nuova:'coda'})),salvaQ=()=>cassetto('attese',Coda.G.length?Coda.G:null);
async function cominciaQ(c){const g=c[0]&&inCorsoR().find(g=>g.stato==='gioca'&&g.base&&g.n>1);if(g){guaioT=`Prima finisci la partita con ${luiR(g)}: il tempo corre.`;return tutto()}
  sceltaQ=c;cassetto('scelta-q',c);if(Coda.on)await smettiQ([Coda.base,Coda.inc],true);await occupa('coda',async()=>{await iscriviR();const r=await chiamaR('cerca',{base:c[0],inc:c[1]});if(r.no)throw r;if(r.p)return trovatoQ(arrivaR(r.p,{io:true}));
    if(c[0]){Object.assign(Coda,{on:true,base:c[0],inc:c[1],dal:Date.now(),r,guaio:''});clearTimeout(Coda.t);Coda.t=setTimeout(giroQ,4000)}else{Coda.G=[...Coda.G.filter(x=>x.inc!==c[1]),{inc:c[1],nata:Date.now()}];salvaQ();notiziaR('Cerco: ti avviso appena trovo qualcuno')}filoR();svegliaR()})}
// si ripete finché non arriva qualcuno. Dopo un quarto d'ora si smette da soli
async function giroQ(){clearTimeout(Coda.t);if(!Coda.on||document.hidden)return;const k=++Coda.k;if(Date.now()-Coda.dal>9e5){await smettiQ([Coda.base,Coda.inc],true);return notiziaR('Non ho trovato nessuno: a giorni è più facile','Vedi',apriCoda)}
  try{const r=await chiamaR('cerca',{base:Coda.base,inc:Coda.inc});if(k!==Coda.k||!Coda.on)return;if(r.p)return trovatoQ(arrivaR(r.p,{io:true}));if(r.no)throw r;Object.assign(Coda,{r,guaio:''})}catch(e){if(k!==Coda.k)return;Coda.guaio=guaioR(e)}
  if(Coda.on)Coda.t=setTimeout(giroQ,4000);if(ctx==='rete'&&schermoR()==='coda'&&!occupatoR)tutto()}
// smettere: se proprio in quel momento qualcuno mi aveva trovato, la partita c'è
async function smettiQ(c,zitta){if(c[0]){Coda.on=false;Coda.k++;clearTimeout(Coda.t)}else{Coda.G=Coda.G.filter(x=>x.inc!==c[1]);salvaQ()}if(!zitta)tutto();filoR();svegliaR();try{const r=await chiamaR('cerca',{base:c[0],inc:c[1],via:true});if(r.p)trovatoQ(arrivaR(r.p,{io:true}))}catch(e){}}
// trovato: con l'orologio si va subito alla scacchiera, dovunque si sia; a giorni si avvisa e basta
function trovatoQ(g){if(!g||g.visto_)return;g.visto_=true;Rete.quando=0;if(!g.base){Coda.G=Coda.G.filter(x=>x.inc!==g.inc);salvaQ();if(ctx==='rete'&&Rete.nuova==='coda')apriR(g.id);return notiziaR('Ho trovato un avversario: '+(g.lui?g.lui.nome:'eccolo'),'Gioca',()=>apriR(g.id))}
  Coda.on=false;Coda.k++;clearTimeout(Coda.t);for(const d of document.querySelectorAll('dialog[open]'))d.close();chiudiAspetto();if(Chat.con)chiudiChat();apriR(g.id);tocR()}
// chi mette via il telefono esce dalla fila, così nessuno se lo trova davanti e poi non arriva; quando torna si rimette in fila da solo
document.addEventListener('visibilitychange',()=>{if(!Coda.on)return;if(document.hidden){clearTimeout(Coda.t);chiamaR('cerca',{base:Coda.base,inc:Coda.inc,via:true}).then(r=>{if(r.p)trovatoQ(arrivaR(r.p,{io:true}))}).catch(()=>{})}else{Coda.r=null;giroQ()}});
// quelle a giorni come le ricorda l'arbitro
const allineaQ=r=>{if(!r.Q)return;Coda.G=r.Q;salvaQ()};

// ---------- la pagina: il tempo, e poi l'attesa
const tempoQ=ms=>{const s=ms/1000|0;return(s/60|0)+':'+String(s%60).padStart(2,'0')},daQuanto=t=>{const h=(Date.now()-t)/36e5;return h<1?'da poco':h<24?`da ${Math.round(h)} or${Math.round(h)===1?'a':'e'}`:`da ${Math.round(h/24)} giorn${Math.round(h/24)===1?'o':'i'}`};
const pagCodaR=()=>Coda.on?pagAttendoQ():pagScegliQ();
function pagScegliQ(){const c=sceltaQ,q=el('div','modulo'),va=occupatoR==='coda',gia=!c[0]&&Coda.G.some(x=>x.inc===c[1]),b=bott(va?'Un attimo…':gia?'Sto già cercando':'Cerca',()=>cominciaQ(sceltaQ),'pieno'),t=tipoQ(c);b.disabled=!!occupatoR||gia;
  q.append(el('p','et','Il tempo'),sceltaC(c,x=>{sceltaQ=x;cassetto('scelta-q',x);guaioT='';tutto()},CADENZEQ),el('p','',c[0]?`In questo tipo di partita hai ${forzaE(t)} punti: cerco qualcuno lì vicino. Se non c’è, aspettando mi allargo.`:`Hai ${forzaE(t)} punti: cerco qualcuno lì vicino. Non serve restare qui: quando lo trovo ti avviso.`),...[guaioP()].filter(Boolean),b);
  if(!c[0]&&!Io.avvisi)q.append(...[rigaA(),avvisoA()].filter(Boolean));q.append(el('p','nota_','Chi trovi vede il tuo nome, il paese e l’Elo. La foto e la chat restano fra amici.'));if(Coda.G.length){const f=el('div','archivio incorso inmodulo');f.append(el('h2','','Sto cercando'),...righeQ().filter(Boolean));q.append(f)}
  return[copertinaR('Trova un avversario','duello bassa trova',lasciaR,disegno('d-wk-su'),disegno('d-bk-su')),q]}
function pagAttendoQ(){const c=[Coda.base,Coda.inc],q=el('div','modulo'),r=Coda.r,o=el('b','',tempoQ(Date.now()-Coda.dal)),k=el('div','segreto'),lungo=Date.now()-Coda.dal>40000;o.id='quantoq';k.append(o,el('small','',comeQ(c)));
  q.append(k,el('p','dice2',r?`Cerco fra ${Math.max(100,r.elo-r.raggio)} e ${r.elo+r.raggio} punti.`:'Mi rimetto in fila.'));
  q.append(Coda.guaio?el('p','guaio',Coda.guaio):el('p','',!r?'':r.altri?(r.altri===1?'C’è un’altra persona in attesa, ma per ora è lontana dal tuo livello.':`Ci sono altre ${r.altri} persone in attesa, ma per ora sono lontane dal tuo livello.`)+' Aspettando mi allargo.':'Con questo tempo adesso non cerca nessun altro. Resto in attesa: se arriva qualcuno si comincia subito.'));
  for(const x of r&&!r.altri&&r.T||[]){const z=[x.base,x.inc];q.append(el('p','',`Però c’è chi aspetta per una partita ${x.base?(x.inc?'':'da ')+durataC(z):'a giorni, con '+durataC(z)+' per ogni mossa'}: ha ${x.elo} punti.`),bott('Gioca '+(x.base?durataC(z):'a giorni'),()=>cominciaQ(z),'pieno'))}
  q.append(bott('Intanto gioca col computer',lasciaR,'panna'));if(lungo&&r&&!r.altri)q.append(el('p','nota_','A giorni è più facile: lasci la ricerca aperta, chiudi l’app e ti avviso io.'),bott('Cerca a giorni',()=>{smettiQ(c,true);sceltaQ=[0,3];tutto();scorri(0,0)},'testo'));q.append(bott('Smetti di cercare',()=>smettiQ(c),'testo'));return[copertinaR('Cerco…','duello attesa',lasciaR,disegno('d-wk-su'),disegno('d-bk-su')),q]}
setInterval(()=>{const e=Coda.on&&$('quantoq');if(e)e.textContent=tempoQ(Date.now()-Coda.dal)},500);
// le ricerche aperte, fra le partite in corso
const rigaQ=(c,t,f,via)=>{const d=el('div','partita'),b=bott(null,f,'amico_'),s=el('span','dati'),x=bott(null,via,'','x');x.setAttribute('aria-label','Smetti di cercare: '+comeQ(c));s.append(el('span','tp','Cerco un avversario'),el('small','',comeQ(c)+t));b.append(facciaR('','?','media'),s);d.append(b,x);return d};
const righeQ=()=>[Coda.on&&rigaQ([Coda.base,Coda.inc],'',()=>vaiR({nuova:'coda'}),()=>smettiQ([Coda.base,Coda.inc])),...Coda.G.map(x=>rigaQ([0,x.inc],', '+daQuanto(x.nata),()=>{sceltaQ=[0,x.inc];vaiR({nuova:'coda'})},()=>smettiQ([0,x.inc])))];
// ---------- chi si è trovato così: a fine partita gli si può chiedere l'amicizia, o cercarne un altro
const estraneo=g=>!!g&&!!g.trovata&&!!g.lui&&!Rete.A.some(a=>a.id===g.lui.id),chiedeA=g=>Rete.I.includes(g.lui.id)?['Richiesta mandata',()=>ritiraA(g.lui)]:Rete.R.some(x=>x.id===g.lui.id)?['Accetta l’amicizia',()=>rispondiA(g.lui,true)]:['Aggiungi agli amici',()=>chiediA(g.lui)],dopoQ=g=>[['Cercane un altro',()=>{sceltaQ=[g.base,g.inc];apriCoda()}],...(estraneo(g)?[chiedeA(g)]:[])];
$('nw-trova').onclick=()=>{$('dlg').close();apriCoda()};
