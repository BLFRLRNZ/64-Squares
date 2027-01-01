
// ---------- le pagine disegnate, uguali in tutti i temi, e il titolo che ogni partita prende dal suo momento più importante
const SEGNI={geniale:'!!',ottima:'!',impre:'?!',mancata:'?',errore:'?',grave:'??'},CHIB=m=>MOD[m]||m==='k'?'Claude':String(m)[0]==='s'?'Stockfish':'il computer';
const breveE=(g,w)=>{const mio_=g.me===(w?'w':'b');return g.mode==='0'?(w?'il bianco':'il nero'):mio_?'tu':conNomi(g)?(g[w?'bianco':'nero']||'').split(/[ ,]/)[0]||(w?'il bianco':'il nero'):CHIB(g.mode)};
const quellaDi=(g,w)=>{const n=breveE(g,w);return n==='tu'?'la tua precisione':n==='il computer'?'quella del computer':/^il /.test(n)?'quella del '+n.slice(3):/^[aeiou]/i.test(n)?'quella di '+n:'quella di '+n};
// chi sta meglio, detto a parole
function chiSta(v,g,fine){const a=Math.abs(v),n=breveE(g,v>0),tu=n==='tu';if(fine&&fine!=='matto')return['patta',''];if(!fine&&a<12)return[g.mode==='0'?'parità':'siete pari',''];
  const c=fine?(tu?'hai vinto':'ha vinto'):a<35?(tu?'stai un po’ meglio':'sta un po’ meglio'):a<62?(tu?'stai meglio':'sta meglio'):a<99.5?(tu?'stai vincendo':'sta vincendo'):tu?'dai matto':'dà matto';return[tu?c:Mai(n)+' '+c,tu||g.mode==='0'&&v>0?'mio':'suo']}
const NOMEP={p:'Il pedone',n:'Il cavallo',b:'L’alfiere',r:'La torre',q:'La donna',k:'Il re'},DIP={p:'di pedone',n:'di cavallo',b:'d’alfiere',r:'di torre',q:'di donna',k:'di re'},ALP={p:'al pedone',n:'al cavallo',b:'all’alfiere',r:'alla torre',q:'alla donna'},fem=k=>k==='r'||k==='q';
// che cosa è costato un errore, letto dal giudizio del motore
function ragione(n){const x=String(n&&(n.x0||n.x)||'').replace(/’/g,"'"),P=s=>({pedone:'p',cavallo:'n',alfiere:'b',torre:'r',donna:'q'})[(/pedone|cavallo|alfiere|torre|donna/.exec(s)||[])[0]];let m;
  if(m=/(?:può prendere|attacca e conquista) (.+?) in ([a-h][1-8])/.exec(x))return{t:'perso',k:P(m[1]),c:m[2]};if(/dà matto subito|può dare matto/.test(x))return{t:'scoperto',k:'k'};if(/C'era (scacco|un) matto/.test(x))return{t:'mancato',k:'k'};
  if(m=/Si poteva prendere (.+?) in ([a-h][1-8])/.exec(x))return{t:'lasciato',k:P(m[1]),c:m[2]};if(m=/guadagnava (.+?)\./.exec(x))return{t:'lasciato',k:P(m[1])};return{t:/è patta/.test(x)?'patta':''}}
function breveR(n,due){const e=ragione(n);return e.t==='perso'&&e.k?(due?'perde ':'perdi ')+(e.k==='p'?'un pedone':ART[e.k]):e.t==='scoperto'?'permette il matto':e.t==='mancato'?'c’era il matto':e.t==='lasciato'&&e.k?(due?'poteva prendere ':'potevi prendere ')+(e.k==='p'?'un pedone':ART[e.k]):e.t==='patta'?'finisce patta':TIPI[n.v][1].toLowerCase()}
// la scacchiera dopo n mosse, senza controlli: basta per sapere quale pezzo sta dove
function pezziA(ms,n){const q=[...'rnbqkbnrpppppppp'+'.'.repeat(32)+'PPPPPPPPRNBQKBNR'];for(let i=0;i<n;i++){const u=ms[i],f=ic(u.slice(0,2)),t=ic(u.slice(2,4)),x=q[f],k=x.toLowerCase();if(k==='p'&&(f&7)!==(t&7)&&q[t]==='.')q[(f>>3)*8+(t&7)]='.';q[t]=u[4]?(x===k?u[4]:u[4].toUpperCase()):x;q[f]='.';if(k==='k'&&Math.abs((f&7)-(t&7))===2){const r=(f>>3)*8,c=t>f;q[r+(c?5:3)]=q[r+(c?7:0)];q[r+(c?7:0)]='.'}}return q}
const comeFinisce=(q,n)=>{let f='';for(let r=0;r<8;r++){f+=(r?'/':'')+q.slice(r*8,r*8+8).join('').replace(/\.+/g,s=>s.length)}return M.foto(f+(n%2?' b':' w')+' - - 0 1').fine};
// ogni partita propone più titoli, dal migliore in giù: si prende il primo che un'altra partita non ha già usato
function momentoT(g){const N=g.note||{},ms=g.mosse,u=ms.length-1,due=g.mode==='0',me=g.me==='w',mia=n=>due||(n%2===0)===me,ris=risultato(g),q=pezziA(ms,ms.length),fine=comeFinisce(q,ms.length),R=[];
  const E=Object.keys(N).map(Number).filter(n=>n<=u&&MALE.test(N[n].v)).sort((a,b)=>N[b].l-N[a].l).map(n=>({...ragione(N[n]),n,w:n%2===0})),L=E.filter(e=>mia(e.n)).slice(0,6);
  // la mossa stessa come titolo: «Il pedone in b4»
  const mossa=n=>{const c=ms[n].slice(2,4),k=pezziA(ms,n)[ic(ms[n].slice(0,2))].toLowerCase();return k==='k'&&Math.abs(ms[n].charCodeAt(0)-ms[n].charCodeAt(2))===2?{t:'L’arrocco',k:'k',w:n%2===0}:{t:NOMEP[k]+' in '+c,k,w:n%2===0}},perduto=e=>({t:NOMEP[e.k]+' perdut'+(fem(e.k)?'a':'o'),k:e.k,w:e.w,giu:true});
  if(fine==='matto'&&(due||ris==='1')){const c=ms[u].slice(2,4),k=q[ic(c)].toLowerCase(),x={k,w:u%2===0};R.push({t:'Matto '+DIP[k],...x},{t:'Matto in '+c,...x})}
  else if(ris==='1')for(const e of E)if(!mia(e.n)&&e.t==='perso'&&e.k&&e.k!=='p')R.push({t:'Caccia '+ALP[e.k],k:e.k,w:e.w,giu:true});
  if(fine==='stallo')R.push({t:'Lo stallo',k:'k',w:u%2!==0});
  // prima i pezzi persi, poi le occasioni, poi il re, e i pedoni per ultimi
  for(const e of L)if(e.t==='perso'&&e.k&&e.k!=='p')R.push(...(e.c===ms[e.n].slice(2,4)?[perduto(e),mossa(e.n)]:[mossa(e.n),perduto(e)]));
  for(const e of L){if(e.t==='mancato')R.push({t:'Il matto mancato',k:'k',w:!e.w},mossa(e.n));else if(e.t==='lasciato'&&e.k&&e.k!=='p')R.push({t:NOMEP[e.k]+' sfuggit'+(fem(e.k)?'a':'o'),k:e.k,w:!e.w},mossa(e.n));else if(e.t==='scoperto')R.push({t:'Il re scoperto',k:'k',w:e.w,giu:true},mossa(e.n))}
  if(ris==='½')R.push({t:'Nessun vincitore',k:'k',w:me});for(const e of L)R.push(e.t==='perso'?perduto(e):mossa(e.n));R.push(mossa(0));if(u>1)R.push(mossa(2));return R}
const TITF=new Map();
function candidati(g){const k=[g.id,Object.keys(g.note||{}).length,g.ris,g.mot,g.mosse.length].join('.');let b=TITF.get(k);if(!b){try{b=momentoT(g)}catch(e){console.warn('titolo',e);b=[{t:'La partita',k:'p',w:true}]}TITF.set(k,b)}return b}
function titoli(){const u=new Set(),r=new Map();for(const g of[...ARCH.values()].sort((a,b)=>a.d<b.d?-1:1))if(g.mosse.length){const c=candidati(g),b=c.find(x=>!u.has(x.t))||c[0];u.add(b.t);r.set(g.id,b)}return r}
const baseT=g=>candidati(g)[0];
const titoloDi=g=>titoli().get(g.id)||baseT(g);
const disegno=(n,alt)=>{const i=new Image;i.decoding='async';i.src='img/'+n+'.webp';i.alt=alt||'';return i},figura=b=>{const i=disegno(`d-${b.w?'w':'b'}${b.k}-${b.giu&&b.k!=='n'?'giu':'su'}`);i.className=b.giu&&b.k!=='n'?'cade':'ritto';i.dataset.k=b.k;return i};
const conV=x=>x==null?'–':Number(x).toFixed(1).replace('.',',');
// gli errori di chi impara, da segnare con una bandiera
const sbagliE=a=>a.g.mosse.map((_,i)=>i).filter(i=>a.note[i]&&mio(a,i)&&STOP.test(a.note[i].v)).sort((x,y)=>a.note[y].l-a.note[x].l).slice(0,5).map(i=>i+1).sort((x,y)=>x-y);
const scheda=k=>{regiaFerma();if(!A)return;A.ramo=A.prova=null;A.tab=k;if(k==='commento')notaSe();if(k==='motore')vivoK='';tutto();scorri(0,0)};

// ---------- la partita
function testaG(){const p=F.gioca.ora(),io=S.mode==='0'||S.me==='w',b=el('span','bottini');for(const x of[!io,io]){const q=presi(x,p);if(q.childElementCount)b.append(q)}const k=Math.min(1,(Math.min(innerWidth,560)-(S.oro?258:164))/({primi:18.5,incisi:15.5,marmo:15.5,metallo:15.5,argilla:15.5}[S.aspetto.pezzi]||17)/(b.querySelectorAll('.pz').length||1));b.style.setProperty('--stretta',k.toFixed(3));b.style.setProperty('--piccola',Math.max(.76,k).toFixed(3));const d=insegna(S.mode==='0'?'Due giocatori':AVV[S.mode],b.childElementCount?b:null,apriDlg,null,altroGioco),o=orologioC(S.flip?'w':'b');if(o)d.insertBefore(o,d.lastChild);return d}
function piedeG(){const q=[],p=F.gioca.ora(),mia=tocc()&&(S.mode==='0'||PART().w===(S.me==='w')),chi=Mai(CHIB(S.mode)),k=S.mode==='k'&&tocc()&&!mia;
  if(S.mode!=='0'&&vista==null&&!avviso){if(k)q.push(el('p','frase','Scrivi «tocca a te» nella chat.'));else if(S.say&&!rotto&&S.mosse.length&&(mia||PART().fine))q.push(el('p','frase','«'+S.say.replace(/[«»]/g,'')+'»'))}
  const o=orologioC(S.flip?'b':'w'),st_=stato(avviso||(sospesa?domandaS():pronta_()?'Pronta: '+nomeA():vista!=null?(vista?'Mossa '+(vista+1>>1):'L’inizio'):!pronto?'Riprendo la partita…':S.oro&&S.oro.ferma&&!PART().fine?'In pausa':guarda?'Il maestro guarda…':rotto&&tocc()?chi+' non ha mosso':mia?S.mode==='0'?(p.sc?'Scacco '+(p.w?'al bianco':'al nero'):p.w?'Tocca al bianco':'Tocca al nero'):p.sc?'Scacco!':'Tocca a te':tocc()?(k?'Tocca a Claude':chi+' pensa…'):'Il maestro'));if(o){const r=el('div','atempo');r.append(st_,o);q.push(r)}else q.push(st_);
  if(rotto&&tocc()&&S.say)q.push(el('p','perche',Mai(S.say)+'.'));return q}
// ---------- la partita riguardata
// nel carattere dei titoli + e - sono fili: si scrivono con quello del testo
const conSegni=(e,t)=>{tip(t).split(/([+#=-])/).forEach((x,i)=>e.append(i%2?el('span','sg',x):x));return e};
function capoG(tit,N){const d=el('div','capo'),h=conSegni(el('p','giud'+(tit.length<15?' breve':'')+(N.tono?' '+N.tono:'')),tit),s=A.i&&!A.fin&&!A.prova&&!A.ramo;if(s&&SEGNI[N.v])h.append(el('span','segno'+(MALE.test(N.v)?' male':''),SEGNI[N.v]));d.append(h);if(s&&A.val[A.i]!=null){const[t,c]=chiSta(A.val[A.i],A.g,A.pp[A.i].fine);d.append(el('span','sta '+c,t))}return d}
function testaAG(){const a=A,gira=['Gira la scacchiera','flip',()=>{a.flip=!a.flip;tutto()}],scelte=['Impostazioni','imposta',apriImp];if(a.libera)return insegna('Scacchiera libera',nomeL(a),null,esciA);
  if(a.prova)return insegna('Trova di meglio','Al posto di '+a.pp[a.prova.n+1].san,null,()=>vaiI(a.prova.n+1));
  if(a.ramo)return insegna('Una variante','Dopo '+(a.ramo.da?num(a.ramo.da-1)+a.pp[a.ramo.da].san:'l’inizio'),null,()=>vaiI(a.i),()=>menu([gira,scelte]));if(a.tab==='motore')return insegna('Analisi del motore','',null,()=>scheda('commento'),()=>menu([gira,scelte]));
  const chiede_=parlo()&&a.i&&!a.fin&&quartoA(a)[0]!=='Chiedi';
  return insegna(intera(a)?titoloDi(a.g.bozza?{...a.g,note:a.note}:a.g).t:a.g.bozza?'La partita in corso':'La partita','',null,a.g.bozza?esciA:()=>scheda('riepilogo'),
    ()=>menu([chiede_?['Chiedi al maestro','chiedi',()=>{regiaFerma();apriChiedi(true)}]:null,['Vai al prossimo momento','stella',momentoDopo,a.i>=a.pp.length-1],['Analisi del motore','analisi',()=>scheda('motore')],gira,scelte]),'corsivo')}
// il quarto tasto: mentre va, la velocità; quando è ferma, la cosa da fare su quella mossa
function quartoA(a){const v=a.note[a.i-1];return a.tab==='motore'?['Commento',0,()=>scheda('commento'),0,'sc']:Reg.on&&!Reg.ferma?[String(Reg.vel).replace('.',',')+'×',0,velocita,0,'sc vel_']:a.fin?['Com’è andata',0,()=>scheda('riepilogo'),0,'sc']:a.i&&v&&MALE.test(v.v)?['Riprova',0,()=>provaA(a.i-1),0,'sc']:a.i&&parlo()?['Chiedi',0,()=>apriChiedi(true),0,'sc']:[String(Reg.vel).replace('.',',')+'×',0,velocita,0,'sc vel_']}
function barraAG(){const a=A;return[['Mossa precedente','su',()=>vaiI(a.i-1),a.i===0,'tondo'],tastoPlay(()=>{a.tab='commento';regiaParti(sceneA(a),a.fin||a.i===a.pp.length-1&&a.i>0?0:a.i?a.i+1:0)}),['Mossa successiva','giu',()=>vaiI(a.i+1),a.i>=a.pp.length-1,'tondo'],quartoA(a)]}

// ---------- com'è andata: il titolo, i due re, le due precisioni, le mosse, le montagne
function pagFine(){const a=A,g=a.g,due=g.mode==='0',ok=intera(a),sx=due||g.me==='w',ris=risultato(g),vSx=due?ris==='1-0':ris==='1',vDx=due?ris==='0-1':ris==='0';
  const r=[insegna('','',null,esciA)],f=el('div','fine');r.push(f);
  f.append(el('h1','',ok?titoloDi(g.bozza?{...g,note:a.note}:g).t:'Com’è andata'),el('p','sotto',PARTfine(a)));
  const re=el('div','re2'),v=scuroSu()?'r':'d';for(const[w,giu,lato]of[[sx,vDx,'sx'],[!sx,vSx,'dx']]){const i=disegno(`${v}-${w?'w':'b'}k-${giu?'giu':'su'}`,`Il re ${w?'bianco':'nero'} ${giu?'coricato':'in piedi'}, inciso a tratto`);i.className=(giu?'cade ':'ritto ')+lato;re.append(i)}f.append(re);
  const n=el('div','numeri');for(const w of[sx,!sx]){const d=el('div');d.append(el('b','',ok?conV(precisione(a.val,w)):'–'),el('small','',quellaDi(g,w)));n.append(d)}f.append(n);
  if(ok){const e=[sx,!sx].map(w=>abilita(g,a.val,a.note,w));if(e[0]||e[1]){const d=el('div','stima'),s=el('span','','Abilità stimata');s.append(el('small','','punti Elo, in questa partita'));d.append(el('b','sx',e[0]||'–'),s,el('b','dx',e[1]||'–'));f.append(d)}}
  // nelle partite fra persone, anche l'Elo di tutti e due e di quanto è cambiato
  if(g.elo&&g.eloL){const d=el('div','stima'),s=el('span','','Punteggio Elo');s.append(el('small','',segnoE(g.elo[1])+' e '+segnoE(g.eloL[1])+' con questa partita'));d.append(el('b','sx',g.elo[0]),s,el('b','dx',g.eloL[0]));f.append(d)}
  if(!ok){const d=el('div','avanza'),i=el('i'),p=el('p','sotto','Controllo le mosse una per una, ci vuole poco.');i.style.width=(a.prog||0)*100+'%';d.append(i);f.append(d,p)}
  else{const c=el('div','classi'),Q=Object.keys(TIPI).map(k=>{const q=w=>g.mosse.filter((_,i)=>a.note[i].v===k&&a.pp[i].w===w).length;return[k,q(sx),q(!sx)]}).filter(x=>x[1]||x[2]),mx=Math.max(...Q.map(x=>Math.max(x[1],x[2])));
    for(const[k,x,y]of Q){const e=el('div','classe'+(STOP.test(k)?' male':'')),un=(n,c)=>{const s=el('span',c+(n?'':' z')),i=el('i');i.style.setProperty('--n',n/mx);s.append(el('b','',n),i);return s};e.append(un(x,'sx'),el('span','',TIPI[k][1]),un(y,'dx'));c.append(e)}f.append(c);
    const st=striscia(valori(a),null,i=>{a.tab='commento';vaiI(i)},sbagliE(a));f.append(st);
    const ko=g.mosse.map((_,i)=>i).filter(i=>mio(a,i)&&MALE.test(a.note[i].v)).sort((x,y)=>a.note[y].l-a.note[x].l).slice(0,4).sort((x,y)=>x-y);if(ko.length){const d=el('div','momenti');for(const i of ko){const b=bott(null,()=>{a.tab='commento';vaiI(i+1)});b.innerHTML='<svg viewBox="0 0 15 18" aria-hidden="true"><path d="M1.500 1v16.500"/><path class="tela_" d="M2 1 14 5.500 2 10z"/></svg>';b.append(el('b','',num(i)+a.pp[i+1].san),el('span','',breveR(a.note[i],due)));d.append(b)}f.append(d)}}
  const t=el('div','tasti');t.append(bott('Riguardala',()=>{a.tab='commento';regiaParti(sceneA(a),0);scorri(0,0)},'pieno'),bott(g.mode==='amico'?'Rivincita':'Rigioca',()=>rigioca(g),'panna'));f.append(t);
  const fn=ok&&daSolo()?finisci(a):null,fin=fn?fn.t:ok&&a.finale,lz=fn?fn.lez.slice(0,2):ok?a.lez:[];if(fin){const d=el('div','detto');d.append(el('h2','','Il maestro dice'),ricco(el('p'),fin));if(lz.length){const z=el('div','az');for(const id of lz)if(lezione(id))z.append(bott('Lezione: '+lezione(id).t,()=>apri(id)));d.append(z)}f.append(d)}
  const lp=ok&&letturaP(a);if(lp)f.append(lp);
  const giu=el('div','infondo');giu.append(bott('Copia le mosse',e=>copiaPgn(a,e.currentTarget),'testo'));if(!g.bozza)giu.append(bott('Togli dall’archivio',e=>togliA(a,e.currentTarget),'testo'));f.append(giu);return r}
function rigioca(g){if(g.mode==='amico')return rivincitaDi(g);const m=AVV[g.mode]||g.mode==='0'?g.mode:S.mode;S.tempo=g.oro||[0,0];if(S.mosse.length>1&&!PART().fine){apriDlg();$('md').value=m;testoDlg();return}S.mode=m;chiudiA();nuova(g.me)}

// ---------- le tue partite: ognuna col suo titolo e il suo disegno
const conT=g=>g.oro&&!g.oro[0]&&g.oro[1]?', '+durataC(g.oro)+' a mossa':g.oro&&g.oro[0]?', '+(g.oro[1]?durataC(g.oro):tipoC(g.oro).toLowerCase()+' da '+durataC(g.oro)):'';
const contro=g=>g.mode==='0'?'Due giocatori'+conT(g):({1:'Vinta',0:'Persa','½':'Patta'}[risultato(g)]?{1:'Vinta',0:'Persa','½':'Patta'}[risultato(g)]+' contro ':'Contro ')+chiE(g,g.me!=='w').split(',').reverse().join(' ').trim()+conT(g),precD=g=>g.mode==='0'||!g.prec?null:g.val&&g.val.length>g.mosse.length?precisione(g.val,g.me==='w'):g.prec[g.me],abiD=g=>g.mode==='0'||!g.prec||!g.val||!g.note?null:g.stima?g.stima[g.me]:abilita(g,g.val,g.note,g.me==='w');
function pagPartite(){const L=[...ARCH.values()].sort((a,b)=>b.d<a.d?-1:1),T=titoli(),r=[testaP('Le tue partite'),inCorso()],u=L[0],apre=g=>apriAnalisi(g,{tab:'riepilogo'});
  if(u){const b=T.get(u.id)||baseT(u),c=bott(null,()=>apre(u),'prima carta'),t=el('span','dati'),p=precD(u);t.append(el('span','tp',b.t),el('span','contro',contro(u)+', '+quando(u.d).replace(/ /g,'\u00a0')));if(p!=null)t.append(el('b','',conV(p)),el('span','','la tua'),el('span','','precisione'));if(abiD(u))t.append(el('b','abi',abiD(u)),el('span','','abilità'),el('span','','stimata'));c.append(t,figura(b));c.setAttribute('aria-label',b.t+'. '+contro(u)+'. Apri la partita');r.push(c)}
  else{const c=el('div','prima carta vuota'),t=el('span','dati');t.append(el('span','tp','Ancora nessuna'),el('span','contro','Qui trovi tutte le partite finite: le riguardiamo insieme, mossa per mossa.'));c.append(t,figura({k:'p',w:true}));r.push(c)}
  const z=el('div','tasti');if(u)z.append(bott('Riguarda l’ultima',()=>apriAnalisi(u,{play:true}),'pieno'));z.append(bott('Incolla una partita',()=>{$('pgne').textContent='';$('pgn').showModal()},'panna'));r.push(z);
  if(L.length>1){const f=el('div','archivio');for(const g of L.slice(1)){const b=T.get(g.id)||baseT(g),x=bott(null,()=>apre(g),'partita'),k=el('span','quadretto carta'),t=el('span','dati'),p=precD(g),s=el('small');k.append(figura(b));if(p!=null)s.append(el('b','',conV(p)+' di precisione'),', ');s.append(quando(g.d));if(abiD(g))s.append(el('br'),el('b','',abiD(g)),' di abilità stimata');t.append(el('span','tp',b.t),el('span','contro',contro(g)),s);x.append(k,t);f.append(x)}r.push(f)}
  if(L.length>2&&!FUORI){const V=L.filter(x=>x.mode!=='0'&&x.ris),pr=V.map(precD).filter(x=>x!=null),c=el('div','cifre'),z=(n,t)=>{const d=el('div');d.append(el('b','',n),el('small','',t));c.append(d)};z(L.length,'partite');z(V.filter(x=>risultato(x)==='1').length,'vinte');if(pr.length)z((pr.reduce((a,b)=>a+b,0)/pr.length).toFixed(1).replace('.',','),'precisione media');r.push(c)}
  return r}
// ---------- impara: il cavallo, la lezione da cui ripartire, e una riga per ogni modo di allenarsi
const FIGURE={lezioni:'wr',problemi:'bq',aperture:'wp',errori:'wb-',corsa:'bn',coordinate:'wk',libera:'bp'};
// in alto la copertina, sotto i due pulsanti: le lezioni e le storie di Casa 65. La copertina cambia con loro
let pronta65=null;function pagImparaG(){const c=el('div','copertina carta'+(casa?' c65':'')),t=el('div'),d=el('div','capitoli');t.append(el('h1','',casa?SERIE:'Impara'));c.append(casa?disegno('casa65','Una donna bianca in piedi e, ai suoi piedi, il re nero caduto'):disegno('cavallo','Un cavallo bianco, inciso a tratto'),t);
  for(const[n,v]of[['Lezioni',false],[SERIE,true]]){const b=bott(n,()=>{if(casa===v)return;casa=v;const h=document.documentElement.classList;h.add('volta');tutto();setTimeout(()=>h.remove('volta'),700)});b.setAttribute('aria-pressed',casa===v);d.append(b)}
  if(!pronta65)pronta65=disegno('casa65');return[c,d,...(casa?pagCasa():pagLez())]}
function pagLez(){const p=prossimaLez(),l=p.l,i=el('div','invito'),f=el('div','archivio modi');i.append(el('h3','',l.t),el('p','',p.x),bott(prog.fatte[l.id]?'Rifai la lezione':'Comincia la lezione',()=>apri(l.id),'pieno'));
  for(const[k,n,x,q,va]of modi()){const z=FIGURE[k],b=bott(null,va,'partita'),k_=el('span','quadretto carta'),d=el('span','dati'),s=el('small');k_.append(figura({w:z[0]==='w',k:z[1],giu:!!z[2]}));d.append(el('span','tp',n),el('span','contro',x));if(q){s.append(el('b','',q));d.append(s)}b.append(k_,d);f.append(b)}
  return[i,f]}
