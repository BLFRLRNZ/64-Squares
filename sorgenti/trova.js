
// ---------- solo nella versione per GitHub: farsi trovare, cercare per nome, e vedere chi è online
// Di partenza nessuno vede nessuno. Chi accende «Fatti trovare» nel Profilo si cerca per nome e si sfida senza link: di lui si vedono il nome, il paese e se è online. La foto la vede solo chi ci gioca, e lo decide l'arbitro
const Trova={q:'',di:'',L:null,guaio:'',riga:false,n:0,t:0};let guaioV='',occupatoV=false;
// chi si fa trovare è online finché ha l'app aperta: lo ripete ogni minuto, e quando la chiude lo dice, se fa in tempo
function presenteR(si=!document.hidden){if((Io.visibile||Io.avvisi)&&Io.campana&&navigator.onLine!==false)chiamaR('qui',{si}).catch(()=>{})}
setInterval(()=>{if(document.hidden)return;presenteR(true);if(ctx==='profilo'&&Rete.A.length)allineaR();else if($('trovati')&&!Trova.q)trovaR()},60000);document.addEventListener('visibilitychange',()=>presenteR());
async function fattiTrovare(si){if(occupatoV)return;if(!Io.nome)return apriBenv('modifica');occupatoV=true;guaioV='';Io.visibile=si;tutto();
  try{await iscriviR(true,true);if(si&&!Io.visibile)throw Error('arbitro')}catch(e){Io.visibile=!si;guaioV=guaioR(e)}
  occupatoV=false;salvaIo();filoR();if(si)presenteR(true);tutto();return!guaioV}
const rigaV=(su,f,t='Fatti trovare',x='Chi ha l’app può cercarti per nome e sfidarti',occ=occupatoV)=>{const l=el('label','opz'),s=el('span'),i=el('input');i.type='checkbox';i.setAttribute('role','switch');i.checked=su;i.disabled=occ;i.onchange=()=>f(i.checked);s.append(el('b','',t),el('small','',x));l.append(s,i);return l};
const statoV=()=>guaioV?el('p','guaio',guaioV):el('p','nota_',occupatoV?'Un attimo…':Io.visibile?`Sei online: chi cerca «${Io.nome}» ti trova, e vede nome, paese ed Elo. La foto la vede solo chi gioca con te.`:'Adesso non ti vede nessuno. Ti può sfidare solo chi ha un tuo link, e gli amici con cui hai già giocato.');

// ---- la ricerca, in cima a «Sfida un amico». Senza un nome, dice chi è online adesso
async function trovaR(){const n=++Trova.n,q=Trova.q.trim();if(q.length===1){Trova.L=null;Trova.guaio='';return riempiT()}
  try{const r=await chiamaR('trova',{q});if(n!==Trova.n)return;if(r.no)throw r;Object.assign(Trova,{L:r.L,di:q,guaio:''})}catch(e){if(n!==Trova.n)return;Object.assign(Trova,{L:null,guaio:guaioR(e)})}riempiT()}
const rigaT=p=>{const d=el('div','partita'),t=el('span','dati'),k=el('span','tp',p.nome),b=bandieraR(p.paese);if(b)k.append(el('i','',' '+b));if(p.elo!=null)k.append(eloE(p.elo));t.append(k,el('span','contro',p.linea?'È online':'Adesso non è online'));d.append(facciaR(voltoR(p),p.nome,'media'+(p.linea?' qui':'')),t,bott('Sfida',()=>sfidaR(p),'panna'));return d};
function riempiT(z=$('trovati')){if(!z)return;const q=Trova.q.trim(),L=Trova.di===q?Trova.L:null,r=[];if(Trova.guaio)r.push(el('p','guaio',Trova.guaio));
  else if(L&&L.length){if(!q)r.push(el('p','nota_','Online adesso'));r.push(...L.map(rigaT))}
  else if(L)r.push(el('p','nota_',q?`Nessuno si fa trovare come «${q}». Se è un tuo amico, digli di accendere «Fatti trovare» nel suo Profilo, oppure mandagli un link.`:'Adesso non c’è nessun altro online.'));z.replaceChildren(...r);z.hidden=!r.length;velo()}
function cercaR(){const d=el('label','cerca'),i=el('input'),z=el('div','archivio amici'),r=[el('p','et','Cerca per nome'),d,z];d.innerHTML=svg('cerca');i.type='search';i.id='cercar';i.placeholder='Chi vuoi sfidare?';i.value=Trova.q;i.maxLength=24;i.autocomplete='off';i.autocapitalize='words';i.spellcheck=false;i.enterKeyHint='search';i.setAttribute('aria-label','Cerca per nome');
  i.oninput=()=>{Trova.q=i.value;clearTimeout(Trova.t);Trova.t=setTimeout(trovaR,300)};i.onkeydown=e=>{if(e.key==='Enter')i.blur()};d.append(i);z.id='trovati';riempiT(z);
  if(Trova.di!==Trova.q.trim()&&!Trova.guaio)trovaR();if(Trova.riga)r.push(rigaV(!!Io.visibile,fattiTrovare),...[guaioV&&el('p','guaio',guaioV)].filter(Boolean));return r}
// uno sconosciuto che non si vuole più sentire: non mi trova e non mi sfida
const bloccaR=g=>confermaR('Bloccare '+luiR(g)+'?','Non potrà più trovarti né sfidarti, e tu non troverai lui.','Blocca',async()=>{try{const r=await chiamaR('dimentica',{con:g.lui.id});if(r.no)throw r;Rete.L.delete(g.id);lasciaR()}catch(e){notiziaR(guaioR(e))}});
