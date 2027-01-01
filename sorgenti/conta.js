
// ---------- solo nella versione per GitHub: i conti per le statistiche. Li riceve sorgenti/server/conti.ts e li mostra la cartella statistiche/
// Il telefono conta da sé e manda solo somme: «il 3 gennaio la lezione sulla forchetta è stata aperta due volte». Non c'è un nome, né un numero che dica chi è stato, e non ci deve mai essere.
// Per sapere quante persone sono, senza riconoscerle, il telefono ricorda solo per sé l'ultimo giorno in cui ha fatto ogni cosa; la prima volta di oggi dice da quanti giorni mancava: 0 vuol dire mai prima, 31 più di un mese.
// Chi non vuole essere contato lo spegne dalle Impostazioni, in Privacy e dati (Io.conta). Le prove automatiche non contano. Una cosa nuova da contare va aggiunta anche all'elenco in conti.ts
// Nell'archivio «uso»: q quello che c'è da mandare, l il pacco in viaggio, v l'ultimo giorno di ogni cosa, u l'ultima partita già contata, dal il primo giorno
const contaQui=()=>Io.conta!==false&&!navigator.webdriver&&(NATIVA?!APP_.prova:location.hostname.endsWith('github.io')),leggiU=()=>Object.assign({q:{},l:null,v:{},u:{},dal:0},cassetto('uso'));
// che la famiglia, cosa quale; con id si conta una volta sola di fila per la stessa partita. Ogni cosa conta anche nel totale della sua famiglia, «*»
uso=(che,cosa='*',n=1,id)=>{if(!contaQui())return;const U=leggiU(),g=oggi(),G=new Date(g*864e5).toISOString().slice(0,10);if(id!=null){if(U.u[che]===id)return;U.u[che]=id}
  for(const k of cosa==='*'?['*']:['*',String(cosa)]){const c=che+'|'+k,r=U.q[G+'|'+c]||(U.q[G+'|'+c]=[0,null]),p=U.v[c];r[0]+=n;if(p!==g){r[1]=p==null?0:Math.max(1,Math.min(31,g-p));U.v[c]=g}}cassetto('uso',U)};
// un pacco per volta. Se la risposta si perde si rimanda lo stesso, e il server lo conta una volta sola; se il server dice che è fatto male si butta
let inviaU=false;async function mandaU(){if(inviaU||!contaQui()||navigator.onLine===false)return;let U=leggiU();if(!U.l){const K_=Object.keys(U.q).slice(0,300);if(!K_.length)return;U.l={id:esaR(12),r:K_.map(k=>[...k.split('|'),...U.q[k]])};for(const k of K_)delete U.q[k];cassetto('uso',U)}
  inviaU=true;const id=U.l.id,c=new AbortController(),t=setTimeout(()=>c.abort(),15000);let altro=false;try{const r=await(await fetch(`${RETE.casa}/functions/v1/conti?forceFunctionRegion=${RETE.zona}`,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({fa:'segna',lotto:id,righe:U.l.r}),keepalive:true,signal:c.signal})).json();
    if(r.fatto||r.no==='richiesta'){U=leggiU();if(U.l&&U.l.id===id){U.l=null;cassetto('uso',U)}altro=Object.keys(U.q).length>0}}catch(e){}clearTimeout(t);inviaU=false;if(altro)mandaU()}
// l'app si apre, o ci si torna dopo mezz'ora: una visita. La prima del giorno dice anche da che dispositivo, e se è uno che torna
const doveU=()=>/iPhone|iPod/.test(navigator.userAgent)?'iphone':/iPad/.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1?'ipad':/Android/.test(navigator.userAgent)?'android':'computer';
let viaU=0,giriU=0;function apreU(){if(!contaQui()||document.hidden)return;const U=leggiU(),g=oggi(),n=U.dal?g-U.dal:0,mai=k=>U.v['torna|'+k]==null;if(!U.dal){U.dal=g;cassetto('uso',U)}
  uso('app');uso('ora',String(new Date().getHours()));if(U.v['app|*']!==g){uso('dove',doveU());uso('come',installata()?'installata':'browser');if(n===1)uso('torna','g1');if(n>=7&&mai('s1'))uso('torna','s1');if(n>=30&&mai('m1'))uso('torna','m1')}mandaU()}
// una volta al giorno, quando si lascia l'app: con quali scelte la si usa
function scelteU(){if(!contaQui()||leggiU().v['maestro|*']===oggi())return;uso('voce',S.parla?chiLib()||'telefono':'spenta');uso('maestro',S.coach);uso('stile',S.aspetto.sfondo)}
if(!document.hidden)setTimeout(apreU,1500);setInterval(()=>{if(document.hidden)return;uso('minuti');if(++giriU%3===0){scelteU();mandaU()}},60000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){viaU=Date.now();scelteU();mandaU()}else if(Date.now()-viaU>18e5||contaQui()&&leggiU().v['app|*']!==oggi())apreU()});
// una partita finita. Quelle con un amico le conta il server
{const prima=segnaConto;segnaConto=g=>{prima(g);if(g.mode==='pgn')return uso('incollata');if(g.mode==='amico'||g.bozza||!g.ris)return;if(g.mode==='0')return uso('due');uso('partita',g.mode);uso({1:'partita-vinta',0:'partita-persa'}[risultato(g)]||'partita-patta',g.mode);uso('tempo',(g.oro?tipoC(g.oro):'Libera').toLowerCase())}}
// l'interruttore, nelle Impostazioni
function contami(si){Io.conta=si;salvaIo();if(si)apreU();else cassetto('uso',null);tutto()}
const rigaU=()=>rigaV(Io.conta!==false,contami,'Statistiche anonime','Quante volte si aprono lezioni, storie e partite: solo numeri, senza nome',false);
