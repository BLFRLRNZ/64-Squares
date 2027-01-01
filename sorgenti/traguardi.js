// ---------- solo nella versione per GitHub: i traguardi. Il calendario dei giorni in cui si è giocato o studiato, le medaglie, e l'obiettivo della settimana, che sceglie il maestro
// Nell'archivio «traguardi»: g i giorni (giorno: quante volte ogni cosa, una lettera per cosa: COSE_G), m le medaglie prese (quale: [grado, giorno], e il giorno è 0 se non si sa), o l'obiettivo in corso, f quelli passati, r le partite riguardate, via se il primo conto è già stato fatto.
// Tutto questo viaggia nello zaino. Restano qui nv, le medaglie nuove ancora da guardare, e d, l'ultimo giorno in cui il maestro ha ricordato l'obiettivo
// Questo file sta dopo conta.js: si mette in coda a uso e a segnaScheda, che gli dicono quando è successo qualcosa
const VuotoT=()=>({g:{},m:{},o:null,f:[],r:[],via:0,nv:[],d:0}),Trag=Object.assign(VuotoT(),cassetto('traguardi')),minutiT=()=>Math.ceil(Date.now()/6e4),K_G=()=>Object.keys(Trag.g).map(Number).sort((a,b)=>a-b);
const serbaT=()=>{for(const g of K_G().slice(0,-900))delete Trag.g[g];cassetto('traguardi',Trag)},svuotaTr=()=>{Object.assign(Trag,VuotoT());cassetto('traguardi',null)};
// un giorno è un numero, come in oggi() (repertorio.js): quello di qui, non quello di Greenwich
const giornoDi=ms=>Math.floor((ms-new Date(ms).getTimezoneOffset()*6e4)/864e5),dataG=(g,o)=>new Date(g*864e5).toLocaleDateString('it',{timeZone:'UTC',...o});
const tragZ=()=>({g:Object.fromEntries(K_G().slice(-500).map(g=>[g,Trag.g[g]])),m:Trag.m,o:Trag.o,f:Trag.f,r:Trag.r,via:Trag.via});
// due copie in una: di ogni giorno si tiene il conto più alto, di ogni medaglia il grado più alto e poi la data più vecchia, e vale l'obiettivo dato per ultimo
function unisciTr(z){if(!z)return;for(const g in z.g||{}){const d=Trag.g[g]=Trag.g[g]||{};for(const k in z.g[g])d[k]=Math.max(d[k]||0,z.g[g][k])}
  for(const k in z.m||{}){const a=Trag.m[k],b=z.m[k];if(!a||b[0]>a[0]||b[0]===a[0]&&b[1]&&(!a[1]||b[1]<a[1]))Trag.m[k]=b}
  if(z.o&&(!Trag.o||z.o.da>Trag.o.da||z.o.da===Trag.o.da&&z.o.fatto))Trag.o=z.o;const u=(a,b,k,v)=>[...new Map([...a,...(b||[])].sort((x,y)=>x[v]-y[v]).map(x=>[k(x),x])).values()].sort((x,y)=>x[1]-y[1]).slice(-80);Trag.f=u(Trag.f,z.f,x=>x[0]+x[1],2);Trag.r=u(Trag.r,z.r,x=>x[0],1);Trag.via=Trag.via||z.via||0;serbaT()}

// ---------- il calendario: una scacchiera, e su ogni giorno un pezzo. Il pedone se si è studiato, il cavallo se si è giocato, la donna se si è vinto
const COSE_G=[['n','una partita','partite'],['d','una partita in due','partite in due'],['r','una partita riguardata','partite riguardate'],['l','una lezione','lezioni'],['p','un problema','problemi'],['q','qualche problema',''],['c','una corsa a tempo','corse a tempo'],['o','una prova di coordinate','prove di coordinate'],['a','un’apertura','aperture'],['m','una prova a memoria','prove a memoria'],['s','una storia','storie']];
const CHE_G={'lezione-fine':'l',problema:'p','apertura-fine':'a','storia-fine':'s',memoria:'m',coordinate:'o',corsa:'c',rivista:'r',due:'d'};
{const prima=uso;uso=(che,cosa,n,id)=>{prima(che,cosa,n,id);const k=CHE_G[che],g=oggi();if(!k)return;
  if(k==='r'&&id){const q=Trag.r.find(x=>x[0]===id),p=ARCH.get(id);if(!p||p.mode!=='pgn')Trag.r=[...Trag.r.filter(x=>x!==q),[id,minutiT()]].slice(-80);if(q&&giornoDi(q[1]*6e4)===g)return serbaT()}
  const d=Trag.g[g]=Trag.g[g]||{};d[k]=(d[k]||0)+1;serbaT();controllaT()}}
// le partite di ogni giorno le dice il registro. Si copiano qui perché il registro, dopo seicento, dimentica
function giorniT(){const G={};for(const x of Object.values(Segnate))if(x[2]!=='pgn'&&x[0]){const g=giornoDi(x[0]*6e4),d=G[g]=G[g]||{n:0,v:0};d.n++;if(x[3]===2)d.v++}
  let c=false;for(const g in G){const d=Trag.g[g]=Trag.g[g]||{};for(const k of['n','v'])if(G[g][k]>(d[k]||0)){d[k]=G[g][k];c=true}}if(c)serbaT();return Trag.g}
function serieT(){giorniT();let m=0,q=0,p=-9;for(const g of K_G()){q=g===p+1?q+1:1;p=g;m=Math.max(m,q)}return{lunga:m,ora:p>=oggi()-1?q:0}}
const Cal={m:0,g:null},pzT=(k,w=true)=>{const s=el('span','pz '+(w?'w':'b')+k);s.setAttribute('aria-hidden','true');return s},pezzoG=x=>x.v?'q':x.n||x.d?'n':'p';
const filaT=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
function giornoR_(g,x){const O=oggi(),c=g===O?'Oggi':g===O-1?'Ieri':Mai(dataG(g,{weekday:'long',day:'numeric',month:'long'}));if(!x)return c+(g===O?' ancora niente.':': niente.');
  return c+': '+filaT(COSE_G.filter(([k])=>x[k]&&!(k==='q'&&x.p)).map(([k,uno,tanti])=>x[k]===1||!tanti?uno+(k==='n'&&x.v?' vinta':''):inP(x[k])+' '+tanti+(k==='n'&&x.v?` (${x.v===x.n?'tutte vinte':unaP(x.v)+(x.v===1?' vinta':' vinte')})`:'')))+'.'}
// cinque settimane per volta, fino a questa: così la scacchiera è piena anche il primo del mese. Il giorno uno porta scritto il mese
function sezCalendarioT(){const G=giorniT(),O=oggi(),lun=O-(new Date(O*864e5).getUTCDay()+6)%7,primo=lun-28+35*Cal.m,fine_=primo+34,da=Math.min(O,...K_G()),s=serieT(),t=el('div','mese_'),b=el('div','giorni_'),scelto=Cal.g!=null&&Cal.g>=primo&&Cal.g<=fine_?Cal.g:Cal.m?null:O,ult=Math.min(fine_,O),mesi=[...new Set([primo+3,primo+17,ult].map(g=>dataG(Math.min(g,ult),{month:'long'})))],anno=dataG(ult,{year:'numeric'});
  const gira=k=>()=>{Cal.m+=k;Cal.g=null;tutto()},vai=(i,d,f,no)=>{const x=bott(null,f);x.innerHTML=svg(i);x.setAttribute('aria-label',d);x.disabled=no;return x};
  t.append(vai('su','Le settimane prima',gira(-1),primo<=da),el('b','',Mai(filaT(mesi))+(anno===dataG(O,{year:'numeric'})?'':' '+anno)),vai('giu','Le settimane dopo',gira(1),Cal.m>=0));for(const x of'LMMGVSD')b.append(el('i','',x));
  for(let i=0;i<35;i++){const g=primo+i,x=G[g],uno=dataG(g,{day:'numeric'}),c=bott(null,()=>{Cal.g=g;tutto()},i%2?'scura':'chiara');c.append(el('small','',uno==='1'?'1 '+dataG(g,{month:'short'}):uno));if(x)c.append(pzT(pezzoG(x)));if(g===O)c.classList.add('oggi_');if(g>O)c.disabled=true;if(g===scelto)c.setAttribute('aria-pressed','true');c.setAttribute('aria-label',giornoR_(g,x));b.append(c)}
  const M_=K_G().filter(g=>g>=primo&&g<=fine_).length,l=el('p','nota_ legenda pezzi_');for(const[k,x]of[['p','studio'],['n','partita'],['q','vittoria']]){const z=el('span','',x);z.prepend(pzT(k));l.append(z)}
  const righe=[M_?`${Mai(M_===1?'un giorno':inP(M_)+' giorni')} in ${Cal.m?'quelle':'queste'} cinque settimane.`:'',s.ora>1?`Adesso sei a ${inP(s.ora)} giorni di fila${s.ora>=s.lunga?': la tua serie più lunga':''}.`:'',s.lunga>1&&s.lunga>s.ora?`La serie più lunga è di ${inP(s.lunga)} giorni.`:''].filter(Boolean).join(' ');
  return[titT('Il calendario',t,b,scelto!=null&&el('p','',giornoR_(scelto,G[scelto])),l,righe&&el('p','nota_',righe))]}

// ---------- le medaglie. Quelle «in cammino» cominciano da pedone e possono diventare re: sei gradi, uno per pezzo. Le imprese si vincono una volta sola. Una medaglia presa resta, anche se poi i conti cambiano
const GRADI=['p','n','b','r','q','k'],GRADO={p:'pedone',n:'cavallo',b:'alfiere',r:'torre',q:'donna',k:'re'},unGrado=l=>({p:'un pedone',n:'un cavallo',b:'un alfiere',r:'una torre',q:'una donna',k:'un re'}[GRADI[l-1]]);
const SCALA=['p','1','2','3','4','s'],FORZE=['il Computer principiante','il Computer facile','il Computer medio','il Computer difficile','il Computer esperto','Stockfish, a qualunque forza'],raccontateT=()=>[...ORIGINI,...VARIANTI],metefatte=()=>Trag.f.filter(x=>x[2]>=x[3]).length+(Trag.o&&Trag.o.fatto?1:0);
// quale, nome, le sei soglie, a che punto si è, che cosa serve, dove si va a prenderla
const CAMMINO=[
['partite','Partite',[10,25,50,100,250,500],()=>tuttiC().n,n=>`finisci ${n} partite, contro chi vuoi`],
['vinte','Vittorie',[5,15,30,75,150,300],()=>tuttiC().v,n=>`vinci ${n} partite`],
['forza','Contro il computer',[1,2,3,4,5,6],()=>Math.max(0,...Object.values(Segnate).filter(x=>x[3]===2).map(x=>1+SCALA.indexOf(x[2][0]==='s'?'s':x[2]))),n=>`batti ${FORZE[n-1]}`],
['problemi','Problemi',[10,50,100,250,500,1000],()=>prog.risolti||0,n=>`risolvi ${n} problemi`,['Ai problemi',()=>vaiImpara('problemi')]],
['lezioni','Lezioni',[5,15,30,45,60,TUTTE.length],()=>TUTTE.filter(l=>prog.fatte[l.id]).length,n=>n>=TUTTE.length?'finisci tutte le lezioni':`finisci ${n} lezioni`,['Alle lezioni',()=>vaiImpara('lezioni')]],
['storie','Casa 65',[1,5,10,15,20,STORIE.length],()=>STORIE.filter(s=>F65()[s.id]).length,n=>n===1?'ascolta una storia di Casa 65 fino in fondo':n>=STORIE.length?'ascolta tutte le storie di Casa 65':`ascolta ${n} storie di Casa 65`,['A Casa 65',()=>{casa=true;vaiImpara('')}]],
['aperture','Aperture',[1,4,8,12,18,ORIGINI.length+VARIANTI.length],()=>raccontateT().filter(s=>prog.studi[s.id]).length,n=>n===1?'ascolta come è nata un’apertura, e poi giocala':n>=raccontateT().length?'ascolta e gioca tutte le aperture, con le varianti':`ascolta e gioca ${n} fra aperture e varianti`,['Alle aperture',()=>vaiImpara('aperture')]],
['giorni','Giorni di fila',[3,7,14,30,60,100],()=>serieT().lunga,n=>`gioca o studia per ${n} giorni di fila`],
['obiettivi','Obiettivi',[1,3,6,12,26,52],metefatte,n=>n===1?'raggiungi un obiettivo della settimana':`raggiungi ${n} obiettivi della settimana`]];
// quale, nome, che cosa si fa, il pezzo che la disegna (bianco o nero)
const IMPRESE=[
['lampo','In venti mosse','Dai matto entro la ventesima mossa.','q',true],
['rimonta','Rimonta','Vinci una partita che sembrava persa.','k',true],
['ferma','Mano ferma','Almeno 90 di precisione, in una partita di venti mosse o più.','b',true],
['cinque','Cinque di fila','Vinci cinque partite di fila.','r',true],
['genio','Colpo di genio','Trova una mossa geniale: quella che il maestro segna con due punti esclamativi.','q',false],
['pedone','Il più piccolo','Dai matto con un pedone.','p',false],
['affogato','Senza uscita','Dai il matto affogato: lo scacco è di un cavallo, e il re è chiuso dai suoi stessi pezzi.','n',false],
['promosso','Fino in fondo','Porta un pedone all’ultima traversa.','p',true],
['modesto','Un’altra scelta','Promuovi un pedone, ma non a donna.','n',true],
['varco','Di passaggio','Cattura un pedone en passant.','b',false],
['lungo','Dalla parte lunga','Fai l’arrocco lungo, e poi vinci.','r',false],
['persona','Faccia a faccia','Vinci a distanza, contro una persona.','k',false]];
// quelle riuscite in una partita, in un numero solo: un posto per ognuna. L'ordine non si cambia, quelle nuove vanno in fondo
const POSTI_I='lampo rimonta ferma genio pedone affogato promosso modesto varco lungo persona'.split(' ');
impreseDi=(g,pp,s)=>{const w=g.me==='w',ms=g.mosse,r=risultato(g)==='1',R=new Set,n=Math.ceil((ms.length-(w?0:1))/2),fin=pp[pp.length-1],ult=ms[ms.length-1];
  for(let i=w?0:1;i<ms.length;i+=2){const u=ms[i],k=pp[i].b[ic(u)].toLowerCase();if(u.length>4){R.add('promosso');if(u[4]!=='q')R.add('modesto')}if(k==='p'&&u[0]!==u[2]&&!pp[i].b[ic(u.slice(2))])R.add('varco');if(r&&k==='k'&&u[0]==='e'&&u[2]==='c')R.add('lungo');if(((g.note||{})[i]||{}).v==='geniale')R.add('genio')}
  if(r&&s&&s.ri===2)R.add('rimonta');if(r&&g.mode==='amico')R.add('persona');if(n>=20&&precD(g)>=90)R.add('ferma');
  if(r&&fin.fine==='matto'){const t=ic(ult.slice(2)),re=fin.b.indexOf(w?'k':'K'),dx=Math.abs((re&7)-(t&7)),dy=(re>>3)-(t>>3),k=pp[pp.length-2].b[ic(ult)].toLowerCase();if(n<=20)R.add('lampo');if(k==='p'&&ult.length===4&&dx===1&&dy===(w?-1:1))R.add('pedone');
    if(k==='n'&&dx*Math.abs(dy)===2){let chiuso=true;for(const a of[-1,0,1])for(const b of[-1,0,1]){const f=(re&7)+a,q=(re>>3)+b,c=fin.b[q*8+f];if((a||b)&&f>=0&&f<8&&q>=0&&q<8&&!(c&&(c===c.toLowerCase())===w))chiuso=false}if(chiuso)R.add('affogato')}}
  return POSTI_I.reduce((a,k,i)=>a+(R.has(k)?1<<i:0),0)};
// i giorni di prima che ci fosse il calendario: qualcuno si ritrova nei conti per le statistiche, che di ogni cosa ricordano l'ultima volta (conta.js)
function primaT(){const v=(cassetto('uso')||{}).v||{};for(const k in v){const[che,cosa]=k.split('|'),c=che==='problema'?'q':CHE_G[che];if(!c||cosa==='*'||/^(rivista|due|corsa|coordinate)$/.test(che))continue;const d=Trag.g[v[k]]=Trag.g[v[k]]||{};d[c]=c==='q'?1:(d[c]||0)+1}}
// rifà i conti, segna quello che è nuovo e lo restituisce. La prima volta di tutte non sono novità: sono cose già fatte
function medaglieT(){aggiornaT();const O=oggi(),nuove=[],primo=!Trag.via;let cambia=primo;if(primo){primaT();Trag.via=1}giorniT();for(const[k,,S_,f]of CAMMINO){const n=f(),l=S_.filter(x=>x<=n).length,h=Trag.m[k];if(l>(h?h[0]:0)){Trag.m[k]=[l,primo?0:O];nuove.push([k,h?h[0]:0]);cambia=true}}
  const prende=(k,d)=>{const h=Trag.m[k];if(h&&(!h[1]||h[1]<=d))return;if(!h)nuove.push([k,0]);Trag.m[k]=[1,d];cambia=true};let q=0;for(const x of Object.values(Segnate).filter(x=>x[2]!=='pgn').sort((a,b)=>a[0]-b[0])){const d=giornoDi(x[0]*6e4);POSTI_I.forEach((k,i)=>{if(x[9]>>i&1)prende(k,d)});q=x[3]===2?q+1:0;if(q===5)prende('cinque',d)}
  if(!primo)Trag.nv=[...new Set([...Trag.nv,...nuove.map(x=>x[0])])];if(cambia)serbaT();return primo?[]:nuove}
const nomeMed=k=>(CAMMINO.find(c=>c[0]===k)||IMPRESE.find(c=>c[0]===k))[1];
// ogni medaglia ha la cornice incisa: un giro semplice per il pedone, e poi sempre più lavorata, fino all'alloro e alle stelle del re. Lo zero è quella delle imprese
const Cornici={};function corniceT(n){if(Cornici[n])return Cornici[n];const P=(r,a,x=0,y=0)=>(60+r*Math.cos(a)+x).toFixed(1)+' '+(60+r*Math.sin(a)+y).toFixed(1),G_=Math.PI/180,giro=(k,f)=>Array.from({length:k},(_,i)=>f(i*2*Math.PI/k)).join(''),c=(r,s)=>`<circle cx="60" cy="60" r="${r}" stroke-width="${s}"/>`,tratti=(d,s)=>`<path stroke-width="${s}" d="${d}"/>`,pieno=d=>`<path fill="currentColor" stroke="none" d="${d}"/>`,tacche=(k,a,b,s)=>tratti(giro(k,t=>`M${P(a,t)}L${P(b,t)}`),s),perle=(k,r,q)=>pieno(giro(k,t=>`M${P(r,t,-q)}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0`));
  // l'ombra a tratti sul bordo in basso a destra, come la farebbe un bulino
  const R=45.5,q=7;let om='';for(let t=-30;t<R;t+=1.75){const a=Math.sqrt(R*R-t*t),z=t+q*1.414,b=z<R?Math.sqrt(R*R-z*z):0,l=u=>`${(60+t*.707+u*.707).toFixed(1)} ${(60+t*.707-u*.707).toFixed(1)}`;if(a-b>.8)om+=b?`M${l(-a)}L${l(-b)}M${l(b)}L${l(a)}`:`M${l(-a)}L${l(a)}`}
  // un ramo d'alloro per lato, e le stelle
  const foglie=m=>{let d='';for(let i=0;i<9;i++)for(const v of i===8?[0]:[-1,1]){const a=(110+i*15)*G_,r=41.5,x=60+m*r*Math.cos(a),y=60+r*Math.sin(a),dir=a+Math.PI/2+v*.6,L=11-i*.35,ux=m*Math.cos(dir),uy=Math.sin(dir),p=(s,t)=>`${(x+ux*s-uy*t).toFixed(1)} ${(y+uy*s+ux*t).toFixed(1)}`;d+=`M${p(.6,0)}Q${p(L*.42,3.3)} ${p(L,0)}Q${p(L*.42,-3.3)} ${p(.6,0)}Z`}return d},gambo=m=>'M'+Array.from({length:13},(_,i)=>{const a=(104+i*10.5)*G_;return(60+m*41.5*Math.cos(a)).toFixed(1)+' '+(60+41.5*Math.sin(a)).toFixed(1)}).join('L'),alloro=pieno(foglie(1)+foglie(-1))+tratti(gambo(1)+gambo(-1),.9),stella=(x,y,r)=>'M'+Array.from({length:10},(_,i)=>{const a=(i*36-90)*G_,k=i%2?r*.42:r;return(x+k*Math.cos(a)).toFixed(1)+' '+(y+k*Math.sin(a)).toFixed(1)}).join('L')+'Z';
  const T_=[()=>c(58,2.2)+perle(40,53.4,1.25)+c(48.6,1.1)+tratti(om,.55),()=>c(58,2.2)+c(53.6,.9)+tratti(om,.55),()=>c(58,2.2)+tacche(84,50.6,55.2,.85)+c(49.4,1.1)+tratti(om,.55),()=>c(58,2.2)+perle(34,53.2,1.6)+c(48.6,1.1)+c(46.9,.5)+tratti(om,.55),()=>c(58,2.2)+pieno(giro(26,t=>`M${P(56.9,t-.062)}L${P(52.4,t-.066)}L${P(52.4,t+.066)}L${P(56.9,t+.062)}Z`))+c(50.4,1.5)+c(47.8,.6)+tratti(om,.55),()=>c(58,2.2)+tacche(96,54.6,56.6,.8)+c(53.2,.9)+c(50.2,1.5)+alloro,()=>c(58.4,1.6)+perle(44,54.9,1.2)+c(51.6,1.7)+c(49.2,.55)+alloro+pieno(stella(60,15.5,4.6)+stella(48.6,18.3,3.3)+stella(71.4,18.3,3.3))];
  return Cornici[n]=`<svg viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="currentColor">${T_[n]()}</svg>`}
function conioT(k,w,presa,n,grande){const c=el('span','conio'+(presa?' presa':'')+(n>4?' stretto':'')+(grande?' grande':''));c.dataset.pezzi='incisi';c.innerHTML=corniceT(n);c.append(grande?figura({k,w}):pzT(k,w));return c}
const conioMed=(k,grande)=>{const i=IMPRESE.find(x=>x[0]===k),h=Trag.m[k],l=h?h[0]:0;return i?conioT(i[3],i[4]||!h,!!h,0,grande):conioT(l?GRADI[l-1]:'p',true,!!h,l||1,grande)};
function sezMedaglieT(){const a=el('div','medaglie_'),z=el('div','medaglie_'),fai=(k,t,sotto,c)=>{const h=Trag.m[k],b=bott(null,()=>apriMedT(k),'medaglia_'+(Trag.nv.includes(k)?' nuova_':''));b.append(c,el('b','',t),el('small','',sotto));b.setAttribute('aria-label',`${t}, ${h?sotto||'vinta':'ancora da vincere'+(sotto?', '+sotto:'')}`);return b};
  for(const[k,t,S_,f]of CAMMINO){const h=Trag.m[k],l=h?h[0]:0;a.append(fai(k,t,l>5?'È un re':k==='forza'?(l?'È '+unGrado(l):''):`${Math.min(f(),S_[l]-1)} su ${S_[l]}`,conioMed(k)))}
  for(const[k,t]of IMPRESE){const h=Trag.m[k];z.append(fai(k,t,h&&h[1]?dataG(h[1],{day:'numeric',month:'short',...(oggi()-h[1]<330?{}:{year:'numeric'})}):'',conioMed(k)))}
  return[titT('Le medaglie',el('p','','Ognuna comincia da pedone, e un passo alla volta può diventare re.'),a),titT('Le imprese',el('p','','Si vincono una volta sola. Tocca una medaglia per sapere che cosa serve.'),z)]}
function apriMedT(k){const c=CAMMINO.find(x=>x[0]===k),i=IMPRESE.find(x=>x[0]===k),h=Trag.m[k],z=$('medc'),r=[],l=h?h[0]:0;$('medt').textContent=nomeMed(k);
  if(c){const[,,S_,f,che,dove]=c,s=el('div','scala_'+(k==='forza'?' senza_':''));s.dataset.pezzi='incisi';GRADI.forEach((p,j)=>{const x=el('span',j<l?'fatto_':'');x.append(pzT(p));if(k!=='forza')x.append(el('small','',S_[j]));s.append(x)});
    r.push(conioMed(k,true),el('p','',l>5?'È diventata un re: più su non si va.':l?`Adesso è ${unGrado(l)}. Per farla diventare ${GRADO[GRADI[l]]}, ${che(S_[l])}.`:`Per vincerla, ${che(S_[l])}.`),s);if(l<6&&k!=='forza')r.push(el('p','nota_',`Sei a ${f()}.`));if(l<6&&dove)r.push(bott(dove[0],()=>{$('medaglia').close();dove[1]()},'pieno'))}
  else{r.push(conioMed(k,true),el('p','',i[2]));if(h)r.push(el('p','nota_',h[1]?'Vinta il '+dataG(h[1],{day:'numeric',month:'long',year:'numeric'})+'.':'Già vinta.'))}
  z.replaceChildren(...r);$('medaglia').showModal()}

// ---------- l'obiettivo della settimana. Lo sceglie il maestro da quello che ha contato, dura fino allo stesso giorno della settimana dopo, e si conta da solo
// si: la partita vale; n: si conta in un altro modo; f: si dice al femminile; vista: per saperlo la partita va prima riguardata; ric: come lo ricorda all'inizio di una partita; peso: quanto conta quando sceglie
const vistaT=x=>x.k%10000>=1000,nonCorta=x=>x.n>=30||x.s.mt,finaliT=()=>TUTTE.filter(l=>l.cap==='I finali'),SETTIMANA=10080,fineM=o=>giornoDi(o.da*6e4)+7,chiaveM=o=>o.id+(o.tema?':'+o.tema:''),METET={
gioca:{t:'Fammi vedere',k:'p',f:1,x:q=>`Finisci ${inP(q)} partite, contro chi vuoi: così imparo come giochi.`,si:()=>true},
lezioni:{t:'Si impara',k:'b',f:1,x:q=>`Finisci ${inP(q)} lezioni nuove.`,n:()=>TUTTE.filter(l=>prog.fatte[l.id]).length},
ancora:{t:'Non fermarti',k:'n',f:1,x:q=>`Finisci ${inP(q)} partite, contro chi vuoi.`,si:()=>true},
arrocco:{t:'Il re al sicuro',k:'k',f:1,x:q=>`Arrocca entro la decima mossa, in ${inP(q)} partite.`,si:x=>x.s.ar>0&&x.s.ar<=10,ric:'arrocca entro la decima mossa',peso:1},
pezzi:{t:'Tutti in campo',k:'n',f:1,x:q=>`Entro la decima mossa fai uscire almeno tre pezzi, fra cavalli e alfieri, in ${inP(q)} partite.`,si:x=>x.s.le>=3,ric:'almeno tre pezzi, fra cavalli e alfieri, fuori entro la decima mossa',peso:.9},
donna:{t:'La donna può aspettare',k:'q',f:1,x:q=>`Non muovere la donna nelle prime cinque mosse, in ${inP(q)} partite.`,si:x=>x.n>=20&&(!x.s.qu||x.s.qu>5),ric:'lascia la donna ferma nelle prime cinque mosse',peso:.8},
netta:{t:'Niente regali',k:'r',f:1,x:q=>`Finisci ${inP(q)} partite senza nemmeno un errore grave. Quelle cortissime non contano.`,si:x=>vistaT(x)&&x.s.gr===0&&nonCorta(x),vista:true,ric:'nemmeno un errore grave. Prima di muovere, guarda che cosa resta senza difesa',peso:.75},
occhi:{t:'Occhi aperti',k:'b',f:1,x:q=>`Finisci ${inP(q)} partite senza lasciarti scappare nemmeno un’occasione. Quelle cortissime non contano.`,si:x=>vistaT(x)&&x.s.mi===0&&nonCorta(x),vista:true,ric:'quando l’altro sbaglia, accorgitene. Prima di ogni mossa cerca scacchi e catture',peso:.9},
sicuri:{t:'Niente in presa',k:'r',f:1,x:q=>`Finisci ${inP(q)} partite senza lasciare un pezzo dove l’altro può prenderlo. Quelle cortissime non contano.`,si:x=>x.L&&x.L.l===0&&nonCorta(x),vista:true,ric:'nessun pezzo lasciato in presa. Prima di muovere, guarda che cosa resta senza difesa',peso:.7},
guardia:{t:'In guardia',k:'b',f:1,x:q=>`Finisci ${inP(q)} partite senza farti sorprendere da una minaccia. Quelle cortissime non contano.`,si:x=>x.L&&x.L.mn>1&&x.L.mo===x.L.mn&&nonCorta(x),vista:true,ric:'a ogni mossa dell’altro chiediti che cosa minaccia, prima di pensare alla tua',peso:.7},
tenere:{t:'Fino in fondo',k:'k',f:1,x:q=>`Porta fino alla vittoria ${inP(q)} partite in cui arrivi a un vantaggio netto.`,si:x=>x.L&&x.L.va===2,vista:true,ric:'quando hai un vantaggio, cambia i pezzi e non avere fretta',peso:.5},
puniti:{t:'Nessuno sconto',k:'n',x:q=>`Approfitta di ${inP(q)} errori dell’altro. Li conto nelle partite che riguardiamo insieme.`,n:o=>nelTempo(o).reduce((a,x)=>a+(x.L?x.L.ro:0),0),vista:true,ric:'dopo ogni mossa dell’altro chiediti se ha lasciato qualcosa'},
tema:{t:'A caccia',k:'n',x:(q,o)=>`Risolvi ${inP(q)} problemi del tema «${TEMI[o.tema][0]}», al primo colpo e senza indizi.`,n:o=>((prog.temi||{})[o.tema]||[0])[0]},
finali:{t:'Fino all’ultimo pezzo',k:'k',f:1,x:q=>`Fai ${inP(q)} lezioni nuove del capitolo «I finali».`,n:()=>finaliT().filter(l=>prog.fatte[l.id]).length},
rivedi:{t:'Guardiamola insieme',k:'b',f:1,x:q=>`Riguarda ${inP(q)} delle tue partite con me, mossa per mossa.`,n:o=>Trag.r.filter(x=>x[1]>=o.da).length}};
// l'errore che torna, e quello che lo cura: i problemi di un tema, o un'abitudine
const CURA={messa:['tema','presa'],cambio:['tema','presa'],sguarnita:['tema','devia'],sovraccarico:['tema','devia'],forchetta:['tema','forch'],linea:['tema','inch'],scoperta:['tema','scop'],matto:['tema','corr'],attacco:['tema','m2'],ignorata:['netta'],occasione:['occhi'],sviluppo:['pezzi'],tempo:['pezzi'],re:['arrocco']};
const suM=(id,n,q)=>`${n===1?(METET[id].f?'una':'uno'):inP(n)} su ${inP(q)}`,nelTempo=o=>mieT().filter(x=>x.m!=='pgn'&&x.t>o.da&&giornoDi(x.t*6e4)<=fineM(o)),contaM=o=>{const m=METET[o.id];return Math.max(0,m.n?m.n(o)-(o.b||0):nelTempo(o).filter(x=>(x.s||m.si.length===0)&&m.si(x)).length)},CONTATORI=['rivedi','puniti'],restanoG=o=>fineM(o)-oggi();
function sceltaM(no=[]){const L=mieT().filter(x=>x.m!=='pgn'),S_=L.filter(x=>x.s),da=minutiT(),R=[],via=new Set([...no,...Trag.f.slice(-2).map(x=>x[0])]),ritmo=L.filter(x=>x.t>da-3*SETTIMANA).length/3,quante=Math.max(4,Math.min(9,Math.round(ritmo*1.2)));
  const metti=(v,id,q,x={})=>{const o={id,da,q,...x};if(METET[id].n&&!CONTATORI.includes(id))o.b=METET[id].n(o);R.push([v,o])},scegli_=()=>{const a=R.filter(x=>!via.has(chiaveM(x[1]))).sort((a,b)=>b[0]-a[0])[0];return a?a[1]:null};
  // finché non ha visto tre partite non sa che cosa serve: si comincia a giocare, o a studiare
  const nuove=TUTTE.filter(l=>!prog.fatte[l.id]).length;if(nuove>2)metti(S_.length<3?.8:.06,'lezioni',3);if(S_.length<3){metti(1,'gioca',3);metti(.7,'tema',6,{tema:'m1'});metti(.6,'tema',6,{tema:'presa'});return scegli_()}
  const z=ricordi('vizi')||{},K_=Object.keys(z).slice(-10),c={};for(const k of K_)for(const v in z[k])if(CURA[v])c[v]=(c[v]||0)+z[k][v];const torna=v=>`C’è un errore che torna: ${VIZI[v].t}. È successo ${inP(c[v])} volte nelle ultime ${inP(K_.length)} partite.`,vizi=K_.length>1?Object.keys(c).filter(v=>c[v]>1).sort((a,b)=>c[b]-c[a]):[];
  for(const id of['arrocco','pezzi','donna','netta','occhi','sicuri','guardia']){const m=METET[id],G=S_.filter(x=>!m.vista||vistaT(x)&&x.s.gr!=null&&(x.L||!/^(sicuri|guardia)$/.test(id))).slice(0,12),k=G.filter(m.si).length,r=k/G.length,v=vizi.find(v=>CURA[v][0]===id);if(G.length<3||r>.7)continue;metti((1-r)*m.peso+(v?Math.min(.4,c[v]/K_.length*.4):0),id,Math.max(2,Math.min(5,Math.round((r+.25)*quante))),{p:v?torna(v):k?`Nelle ultime ${inP(G.length)} è successo ${k===1?'una volta sola':inP(k)+' volte'}.`:`Nelle ultime ${inP(G.length)} non è mai successo.`})}
  for(const v of vizi)if(CURA[v][0]==='tema'&&!R.some(x=>x[1].tema===CURA[v][1])&&PROB.some(x=>x.t.includes(CURA[v][1])))metti(.65+Math.min(.5,c[v]/K_.length*.5),'tema',(prog.risolti||0)<20?6:10,{tema:CURA[v][1],p:torna(v)});
  // il punto più basso della scheda (scheda.js) viene prima del resto: un obiettivo fatto apposta, o l'abitudine che in apertura riesce di meno
  const Sk=schedaL(),b=estremiL(Sk).giu;if(b){const p=`Nella tua scheda è la voce più bassa: ${puntiL(b.r)} punti, e in tutto ne hai ${Sk.L0}.`,v=.85+Math.min(.4,-b.su/500),T_=b.k==='co'&&temiL(Sk),via_=id=>{const i=R.findIndex(x=>x[1].id===id);if(i>=0)R.splice(i,1)},q3=Math.max(2,Math.min(4,Math.round(quante*.4)));
    if(b.k==='ap'){const a=R.filter(x=>/^(arrocco|pezzi|donna)$/.test(x[1].id)).sort((x,y)=>y[0]-x[0])[0];if(a){a[0]=Math.max(a[0],v);a[1].p=`Nella tua scheda la voce più bassa è l’apertura: ${puntiL(b.r)} punti, e in tutto ne hai ${Sk.L0}.`}}
    else if(T_&&PROB.some(x=>x.t.includes(T_.t))){const i=R.findIndex(x=>x[1].tema===T_.t);if(i>=0)R.splice(i,1);metti(v,'tema',(prog.risolti||0)<20?6:10,{tema:T_.t,p:T_.x})}else{const id={la:'sicuri',mi:'guardia',va:'tenere',re:'puniti',co:'puniti'}[b.k];via_(id);metti(v,id,id==='puniti'?8:id==='tenere'?2:q3,{p})}}
  const rest=finaliT().filter(l=>!prog.fatte[l.id]).length;if(rest>1)metti(.07,'finali',Math.min(3,rest));
  const u=S_.slice(0,6),cieche=u.filter(x=>!vistaT(x)).length;metti(cieche>2?.6:.1,'rivedi',3,cieche>2?{p:`Delle ultime ${inP(u.length)} ${cieche===u.length?'non ne abbiamo riguardata nessuna':`ne abbiamo riguardat${u.length-cieche===1?'a una sola':'e '+inP(u.length-cieche)}`}: riguardarle serve a non rifare gli stessi errori.`}:{});metti(.05,'ancora',Math.max(3,Math.min(8,Math.round(quante*.9))));
  return scegli_()}
const nuovaM=no=>{const o=sceltaM(no)||sceltaM(no.slice(-1))||sceltaM();if(no.length)o.no=no;Trag.o=o;serbaT();return o},chiudiM=o=>{Trag.f=[...Trag.f,[chiaveM(o),o.da,Math.min(o.fatto?o.q:contaM(o),o.q),o.q]].slice(-80);Trag.o=null};
function metaT(){const o=Trag.o;if(o&&(!METET[o.id]||o.tema&&!TEMI[o.tema]))Trag.o=null;else if(o&&restanoG(o)<0)chiudiM(o);return Trag.o||nuovaM([])}
// se non piace, o se è già raggiunto, il maestro ne dà un altro. Quello lasciato a metà non si segna da nessuna parte
function altraM(){const o=Trag.o,n=contaM(o),k=chiaveM(o),via=()=>{nuovaM([...(o.no||[]),k].slice(-8));tutto()};if(o.fatto||n>=o.q){o.fatto=o.fatto||oggi();chiudiM(o);nuovaM([]);return tutto()}if(!n)return via();confermaR('Cambiare obiettivo?',`Sei già a ${suM(o.id,n,o.q)}: con quello nuovo si ricomincia da zero.`,'Cambia',via)}
// la frase all'inizio di una partita (saluto, in gioca.js): una volta al giorno, e mai con l'orologio
const Ricorda={id:''};ricordaMeta=()=>{if(!S.id||S.oro||Trag.d===oggi()&&Ricorda.id!==S.id)return'';const o=metaT(),m=METET[o.id],n=contaM(o);if(o.fatto||n>=o.q||!m.ric)return'';Ricorda.id=S.id;if(Trag.d!==oggi()){Trag.d=oggi();serbaT()}return` L’obiettivo di questa settimana: ${m.ric}.`+(n?` Sei a ${suM(o.id,n,o.q)}.`:'')};
function sezMetaT(){const o=metaT(),m=METET[o.id],n=Math.min(contaM(o),o.q),c=el('section','ritratto_ carta meta_'),t=el('div'),z=el('div','tasti'),ult=Trag.f[Trag.f.length-1],fatto=n>=o.q,r=restanoG(o),cieche=m.vista||o.id==='rivedi'?[...ARCH.values()].filter(g=>vale(g)&&!g.prec&&(!m.vista||Date.parse(g.d)/6e4>=o.da)).sort((a,b)=>b.d<a.d?-1:1):[];
  t.append(el('small','','L’obiettivo della settimana'),el('h2','',m.t));c.append(t,figura({k:m.k,w:true}),el('p','',m.x(o.q,o)+(o.p&&!fatto?' '+o.p:'')));
  if(o.q<7){const p=el('div','passi_');p.dataset.pezzi='incisi';p.setAttribute('role','img');p.setAttribute('aria-label',`${n} su ${o.q}`);for(let i=0;i<o.q;i++)p.append(el('i',i<n?'fatto_':'')),p.lastChild.append(pzT('p'));c.append(p)}else{const l=el('span','striscia_'),i=el('i','v');i.style.width=100*n/o.q+'%';l.append(i);c.append(l)}
  c.append(el('p','nota_',fatto?'Fatto! Se vuoi te ne do subito un altro.':`${n?Mai(suM(o.id,n,o.q)):'Ancora ness'+(m.f?'una':'uno')}. ${r?'C’è tempo fino a '+dataG(fineM(o),{weekday:'long',day:'numeric',month:'long'}):'Oggi è l’ultimo giorno'}.`+(m.vista?' Una partita conta dopo che l’abbiamo riguardata.':'')));
  const primo=fatto?['Dammene un altro',altraM]:o.id==='tema'?['Ai problemi',()=>{ctx='impara';apriProb('prob',{tema:o.tema})}]:o.id==='finali'?['Alla lezione',()=>{ctx='impara';apri(finaliT().find(l=>!prog.fatte[l.id]).id)}]:cieche.length?[o.id==='rivedi'?'Riguardane una':'Riguarda l’ultima',()=>apriAnalisi(cieche[0],{play:true})]:o.id==='rivedi'&&ARCH.size?['Le tue partite',()=>vaiA('analisi')]:['Gioca',()=>{vaiA('gioca');if(!S.mosse.length||PART().fine)apriDlg()}];
  z.append(bott(...primo,'pieno'));if(!fatto)z.append(bott('Un altro',altraM,'tenue'));c.append(z);if(ult&&ult[2]&&!fatto)c.append(el('p','nota_',ult[2]>=ult[3]?'Quello di prima l’hai raggiunto.':`Quello di prima si è fermato a ${suM(ult[0].split(':')[0],ult[2],ult[3])}.`));return c}
// nella prima parte del Profilo c'è solo una riga che lo ricorda
function rigaMetaT(){const o=metaT(),b=bott(null,()=>vaiParteP('traguardi'),'riga_');b.append(el('small','','L’obiettivo della settimana'),el('b','',`${METET[o.id].t}: ${Math.min(contaM(o),o.q)} su ${o.q}`));b.insertAdjacentHTML('beforeend',svg('giu'));const d=el('div','modulo riga_meta');d.append(b);return d}

// ---------- quando succede qualcosa si dice: una cosa alla volta, e mai sopra a una finestra, alla voce del maestro o a un orologio che corre
const Detti=[];let giraD=0,traC=0,ultimaM=null;const liberoT=()=>$('notizia').hidden&&!Reg.on&&!document.hidden&&!Benv.passo&&!document.querySelector('dialog[open]')&&!(ctx==='gioca'&&S.oro&&!PART().fine)&&!(ctx==='rete'&&schermoR()==='partita'&&!giorniR(apertaR())&&apertaR().stato==='gioca');
function annunciaT(t,l,f,segno){if(navigator.webdriver&&!Trag.prova)return;Detti.push([t,l,f,segno]);if(!giraD)giraD=setInterval(()=>{if(!Detti.length){clearInterval(giraD);giraD=0}else if(liberoT())notiziaR(...Detti.shift())},1100)}
function controllaT(){clearTimeout(traC);traC=setTimeout(()=>{traC=0;const primo=!Trag.via,nuove=medaglieT(),tante=Object.keys(Trag.m).length,vedi_=()=>vaiParteP('traguardi');if(primo&&tante)annunciaT(tante===1?'Hai già una medaglia':`Hai già ${inP(tante)} medaglie`,'Vedi',vedi_);
  for(const[k,era]of nuove){const l=Trag.m[k][0];annunciaT(era?`La medaglia «${nomeMed(k)}» è diventata ${unGrado(l)}`:`Nuova medaglia: «${nomeMed(k)}»`+(l>1?`, ed è già ${unGrado(l)}`:''),'Vedi',()=>{vedi_();apriMedT(k)},conioMed(k))}
  const v=Trag.o,n_=v&&METET[v.id]&&restanoG(v)<0?contaM(v):0,o=metaT(),n=contaM(o),k=o.da+chiaveM(o);if(v&&o!==v&&!v.fatto&&n_)annunciaT(`La settimana è finita: «${METET[v.id].t}», ${suM(v.id,n_,v.q)}. C’è un obiettivo nuovo`,'Vedi',vedi_);
  if(n>=o.q&&!o.fatto){o.fatto=oggi();serbaT();annunciaT(`Obiettivo raggiunto: «${METET[o.id].t}»`,'Vedi',vedi_);controllaT()}else if(ultimaM&&ultimaM[0]===k&&n>ultimaM[1]&&n<o.q&&!/^(tema|puniti)$/.test(o.id))annunciaT(`«${METET[o.id].t}»: ${suM(o.id,n,o.q)}`,'Vedi',vedi_);ultimaM=[k,n];if(ctx==='profilo')tutto()},1700)}
{const prima=segnaScheda;segnaScheda=g=>{prima(g);controllaT()}}setTimeout(controllaT,5500);
