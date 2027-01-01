
// ---------- solo nella versione per GitHub: farsi trovare, cercare per nome, e vedere chi è online
// Di partenza nessuno vede nessuno. Chi accende «Fatti trovare» nelle Impostazioni si cerca per nome e si sfida senza link: di lui si vedono il nome, il paese e se è online. La foto la vede solo chi ci gioca, e lo decide l'arbitro
const Trova={q:'',di:'',L:null,guaio:'',riga:false,n:0,t:0};let guaioV='',occupatoV=false;
// chi si fa trovare è online finché ha l'app aperta: lo ripete ogni minuto, e quando la chiude lo dice, se fa in tempo
function presenteR(si=!document.hidden){if((Io.visibile||Io.avvisi)&&Io.campana&&navigator.onLine!==false)chiamaR('qui',{si}).catch(()=>{})}
setInterval(()=>{if(document.hidden)return;presenteR(true);if(ctx==='profilo'&&Rete.A.length)allineaR();else if($('trovati')&&!Trova.q)trovaR()},60000);document.addEventListener('visibilitychange',()=>presenteR());
async function fattiTrovare(si){if(occupatoV)return;if(!Io.nome)return apriBenv('modifica');occupatoV=true;guaioV='';Io.visibile=si;tutto();
  try{await iscriviR(true,true);if(si&&!Io.visibile)throw Error('arbitro')}catch(e){Io.visibile=!si;guaioV=guaioR(e)}
  occupatoV=false;salvaIo();filoR();if(si)presenteR(true);tutto();return!guaioV}
const rigaV=(su,f,t='Fatti trovare',x='Chi ha l’app può cercarti per nome, sfidarti e chiederti l’amicizia',occ=occupatoV)=>{const l=el('label','opz'),s=el('span'),i=el('input');i.type='checkbox';i.setAttribute('role','switch');i.checked=su;i.disabled=occ;i.onchange=()=>f(i.checked);s.append(el('b','',t),el('small','',x));l.append(s,i);return l};
const statoV=()=>guaioV?el('p','guaio',guaioV):el('p','nota_',occupatoV?'Un attimo…':Io.visibile?`Sei online: chi cerca «${Io.nome}» ti trova, e vede nome, paese ed Elo. La foto la vede solo chi gioca con te.`:'Adesso non ti vede nessuno. Ti può sfidare solo chi ha un tuo link, e i tuoi amici.');

// ---- la ricerca, in cima a «Sfida un amico». Senza un nome, dice chi è online adesso
async function trovaR(){const n=++Trova.n,q=Trova.q.trim();if(q.length===1){Trova.L=null;Trova.guaio='';return riempiT()}
  try{const r=await chiamaR('trova',{q});if(n!==Trova.n)return;if(r.no)throw r;Object.assign(Trova,{L:r.L,di:q,guaio:''})}catch(e){if(n!==Trova.n)return;Object.assign(Trova,{L:null,guaio:guaioR(e)})}riempiT()}
// accanto a chi non è ancora un amico c'è il tasto per chiederglielo; nella pagina «Aggiungi un amico» è il tasto principale
const rigaT=p=>{const d=el('div','partita'),t=el('span','dati'),k=el('span','tp',p.nome),b=bandieraR(p.paese),am=Rete.A.some(a=>a.id===p.id),lui=Rete.R.some(a=>a.id===p.id),io=Rete.I.includes(p.id),sua=Rete.nuova==='amico',n=primoR(p.nome);if(b)k.append(el('i','',' '+b));if(p.elo!=null)k.append(eloE(p.elo));t.append(k,el('span','contro'+(lui?' tocca':''),lui?'Ti chiede l’amicizia':io?'Richiesta mandata':sua&&am?'Siete già amici':p.linea?'È online':'Adesso non è online'));
  const chiede_=bott(sua||lui?lui?'Accetta':'Aggiungi':null,()=>lui?rispondiA(p,true):chiediA(p),sua||lui?'panna':'piu',sua||lui?'':'aggiungi'),gia=bott(null,()=>ritiraA(p),'piu','chiesto');chiede_.setAttribute('aria-label',(lui?'Accetta l’amicizia di ':'Chiedi l’amicizia a ')+p.nome);gia.setAttribute('aria-label','Richiesta mandata a '+n+': ritirala');
  d.append(facciaR(voltoR(p),p.nome,'media'+(p.linea?' qui':'')),t,...(sua&&!am||lui?[]:[bott('Sfida',()=>sfidaR(p),'panna')]),...(am?[]:[io&&!lui?gia:chiede_]));return am?d:premiG(d,()=>menu([voceSeg(p),['Blocca '+n,'x',()=>bloccaA(p)]]))};
// ---- le richieste di amicizia: quelle che arrivano stanno nel Profilo, sopra agli amici
const rigaRic=p=>{const d=el('div','partita'),t=el('span','dati'),k=el('span','tp',p.nome),b=bandieraR(p.paese),x=bott(null,()=>menu([['Accetta','aggiungi',()=>rispondiA(p,true)],['No, grazie','x',()=>rispondiA(p,false)],['Blocca '+primoR(p.nome),'x',()=>bloccaA(p)],voceSeg(p)]),'','altro');if(b)k.append(el('i','',' '+b));if(p.elo!=null)k.append(eloE(p.elo));t.append(k,el('span','contro tocca','Ti chiede l’amicizia'));x.setAttribute('aria-label','Altro su '+p.nome);d.append(facciaR('',p.nome,'media'),t,bott('Accetta',()=>rispondiA(p,true),'panna'),x);return d};
async function manda_A(p,x){try{await iscriviR();const r=await chiamaR('amicizia',{con:p.id,...x});if(r.no)throw r;return r}catch(e){notiziaR(e&&e.no==='sparito'?primoR(p.nome)+' non si fa più trovare':guaioR(e));return null}}
const ridisegnaA=()=>{titoloR();if($('trovati'))riempiT();else ridisegnaR()};
const chiediA=p=>conProfiloR(async()=>{Rete.I=[...Rete.I,p.id];ridisegnaA();const r=await manda_A(p,{});if(!r){Rete.I=Rete.I.filter(x=>x!==p.id);return ridisegnaA()}if(r.amici)siamoA(p)});
async function rispondiA(p,si){const era=Rete.R;Rete.R=era.filter(x=>x.id!==p.id);ridisegnaA();const r=await manda_A(p,{si});if(!r){Rete.R=era;return ridisegnaA()}if(si)siamoA(p)}
const ritiraA=p=>confermaR('Ritirare la richiesta?',primoR(p.nome)+' non vedrà più che gli hai chiesto l’amicizia.','Ritira',async()=>{if(await manda_A(p,{via:true})){Rete.I=Rete.I.filter(x=>x!==p.id);ridisegnaA()}});
const siamoA=p=>{Rete.quando=0;Rete.I=Rete.I.filter(x=>x!==p.id);allineaR().then(ridisegnaA);notiziaR('Tu e '+primoR(p.nome)+' siete amici','Sfida',()=>sfidaR(Rete.A.find(a=>a.id===p.id)||p))},bloccaA=p=>confermaR('Bloccare '+primoR(p.nome)+'?','Non potrà più trovarti, sfidarti né chiederti l’amicizia.','Blocca',async()=>{try{const r=await chiamaR('dimentica',{con:p.id});if(r.no)throw r;Rete.R=Rete.R.filter(x=>x.id!==p.id);ridisegnaA()}catch(e){notiziaR(guaioR(e))}});
// dal filo: qualcuno me la chiede, oppure ha accettato la mia
function arrivaA(da,amici){if(amici)return siamoA(da);Rete.quando=0;allineaR().then(ridisegnaA);if(!Rete.R.some(x=>x.id===da.id))Rete.R=[da,...Rete.R];ridisegnaA();tocR();notiziaR(primoR(da.nome)+' ti chiede l’amicizia','Vedi',vaiAmiciR)}
// il Profilo, aperto sugli amici
function vaiAmiciR(){if(ctx!=='profilo')vaiA('profilo');requestAnimationFrame(()=>{const e=$('amici');if(e)scorri({top:e.getBoundingClientRect().top+quota()-parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tetto')||0)-14})})}
const cercaAmicoR=()=>conProfiloR(()=>{Object.assign(Trova,{q:'',di:'-',L:null,guaio:'',riga:!Io.visibile,avvisi:false});guaioV='';vaiR({nuova:'amico'})});
function pagAmicoR(){const q=el('div','modulo');q.append(...cercaR('Come si chiama?'),el('p','nota_','Si trova per nome chi ha acceso «Fatti trovare» nelle sue Impostazioni. Gli altri diventano amici giocando: mandagli un link.'),bott('Sfida con un link',()=>sfidaR(),'panna'));return[copertinaR('Nuovo amico','duello bassa',()=>{lasciaR();vaiAmiciR()},disegno('d-wk-su'),disegno('d-bk-su')),q]}
function riempiT(z=$('trovati')){if(!z)return;const q=Trova.q.trim(),L=Trova.di===q?Trova.L:null,r=[];if(Trova.guaio)r.push(el('p','guaio',Trova.guaio));
  else if(L&&L.length){if(!q)r.push(el('p','nota_','Online adesso'));r.push(...L.map(rigaT))}
  else if(L)r.push(el('p','nota_',q?`Nessuno si fa trovare come «${q}». Se è un tuo amico, digli di accendere «Fatti trovare» nelle Impostazioni, oppure mandagli un link.`:'Adesso non c’è nessun altro online.'));z.replaceChildren(...r);z.hidden=!r.length;velo()}
function cercaR(suo='Chi vuoi sfidare?'){const d=el('label','cerca'),i=el('input'),z=el('div','archivio amici'),r=[el('p','et','Cerca per nome'),d,z];d.innerHTML=svg('cerca');i.type='search';i.id='cercar';i.placeholder=suo;i.value=Trova.q;i.maxLength=24;i.autocomplete='off';i.autocapitalize='words';i.spellcheck=false;i.enterKeyHint='search';i.setAttribute('aria-label','Cerca per nome');
  i.oninput=()=>{Trova.q=i.value;clearTimeout(Trova.t);Trova.t=setTimeout(trovaR,300)};i.onkeydown=e=>{if(e.key==='Enter')i.blur()};d.append(i);z.id='trovati';riempiT(z);
  if(Trova.di!==Trova.q.trim()&&!Trova.guaio)trovaR();if(Trova.riga)r.push(rigaV(!!Io.visibile,fattiTrovare),...[guaioV&&el('p','guaio',guaioV)].filter(Boolean));return r}
// uno sconosciuto che non si vuole più sentire: non mi trova e non mi sfida
const bloccaR=g=>confermaR('Bloccare '+luiR(g)+'?','Non potrà più trovarti né sfidarti, e tu non troverai lui.','Blocca',async()=>{try{const r=await chiamaR('dimentica',{con:g.lui.id});if(r.no)throw r;Rete.L.delete(g.id);lasciaR()}catch(e){notiziaR(guaioR(e))}});
