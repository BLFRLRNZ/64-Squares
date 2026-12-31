
// ---------- solo nella versione per GitHub: il punteggio Elo. Uno per ogni tipo di partita, come su chess.com. Lo tiene l'arbitro, e cambia solo con le partite fra persone: il computer non conta
// La prima volta si parte dal livello scelto qui, o da quello che il maestro ha visto nelle partite; poi un tipo nuovo parte dal punteggio di quello più vicino
const LIVELLI=[[400,'Comincio adesso'],[800,'Principiante'],[1200,'Intermedio'],[1600,'Avanzato'],[2000,'Esperto']],TIPIE={libera:'Libera',bullet:'Bullet',blitz:'Blitz',rapida:'Rapida',classica:'Classica',giornaliera:'Giornaliera'};
const Punti=Object.assign({E:[],livello:null},cassetto('punti'));
const livelloP=()=>{if(Io.livello)return Io.livello;if(Punti.livello)return Punti.livello;const v=visto();return v?LIVELLI.reduce((a,b)=>Math.abs(b[0]-v.v)<Math.abs(a[0]-v.v)?b:a)[0]:800};
// il più sicuro dei miei punteggi, per la stima di fine partita
eloMio=()=>{const e=Punti.E.reduce((a,b)=>!a||b.n>a.n?b:a,null);return e?[e.elo,Math.hypot(e.rd,200)]:null};
const vistoE=()=>{const v=visto();return v?[el('p','nota_',`E contro chiunque, computer compreso? Nelle ultime ${v.n} partite che abbiamo riguardato hai giocato più o meno da ${v.v} punti.`)]:[]};
function puntiR(r){if(!r.E)return;Object.assign(Punti,{E:r.E,livello:r.livello});cassetto('punti',Punti);if(!r.E.length&&r.livello==null&&!Io.daMandare)iscriviR(true).catch(()=>{})}
const segnoE=d=>d>0?'+'+d:d<0?'−'+-d:'=',eloE=(e,d)=>e==null?null:el('em','',e+(d==null?'':' ('+segnoE(d)+')'));
const fraseE=g=>g.de==null?'':g.de?`Il tuo Elo ${g.de>0?'sale':'scende'} di ${Math.abs(g.de)} punt${Math.abs(g.de)===1?'o':'i'}: ${g.elo}.`:`Il tuo Elo resta ${g.elo}.`;
// da dove si parte: si può dire finché non c'è ancora nessun punteggio
const scelteE=(su,f)=>{const d=el('div','cadenze'),r=el('div','durate');r.setAttribute('role','radiogroup');for(const[v,t]of LIVELLI){const b=bott(t,()=>f(v));b.setAttribute('role','radio');b.setAttribute('aria-checked',v===su);r.append(b)}d.append(r);return d};
function livelloR(v){Io.livello=v;if(Io.campana)Io.daMandare=true;salvaIo();tutto();if(Io.campana)iscriviR().catch(()=>{})}
function sezElo(){if(!Punti.E.length){const v=livelloP();return[el('p','','Cambia solo con le partite contro persone vere: il computer non conta. Per cominciare, come giochi?'),scelteE(v,livelloR),el('p','nota_',`Parti da ${v} punti. Nelle prime partite cambia in fretta, poi si assesta.`),...vistoE()]}
  const d=el('div','eloR');for(const e of Punti.E){const r=el('div'),t=el('span');t.append(el('b','',TIPIE[e.tipo]||e.tipo),el('small','',e.n+(e.n===1?' partita':' partite')+(e.n>1?', al massimo '+e.massimo:'')));r.append(t,el('strong','',e.elo));d.append(r)}
  return[d,el('p','nota_','Cambia solo con le partite contro persone vere.'+(Punti.E.some(e=>e.rd>110)?' All’inizio si muove in fretta, poi si assesta.':'')),...vistoE()]}
// nel modulo del profilo
function campoE(){if(Punti.E.length)return[];const p=el('label','campo','Come giochi'),s=el('select');s.id='livelloio';for(const[v,t]of LIVELLI){const o=el('option','',`${t} (${v} punti Elo)`);o.value=v;s.append(o)}s.value=Modulo.livello||livelloP();s.onchange=()=>{Modulo.livello=+s.value};p.append(s);return[p]}
