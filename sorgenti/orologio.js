
// ---------- l'orologio: i tipi di partita, e le partite a tempo su questo schermo (contro il computer, contro Claude, in due)
// Una cadenza è [secondi a testa, secondi in più a ogni mossa]. Il terzo numero di ogni tipo dice da quale durata si comincia
const CADENZE=[['Libera',[[0,0]],0],['Bullet',[[60,0],[60,1],[120,1]],0],['Blitz',[[180,0],[180,2],[300,0],[300,3]],2],['Rapida',[[600,0],[600,5],[900,0],[900,10],[1200,0],[1800,0]],0],['Classica',[[2700,0],[3600,0],[5400,30],[7200,0],[10800,0]],1]];
// solo con gli amici, a distanza: [0, giorni] vuol dire quanti giorni ci sono per ogni mossa
const AGIORNI=['Giornaliera',[1,2,3,5,7,14].map(n=>[0,n]),2];
const stessaC=(a,b)=>a[0]===b[0]&&a[1]===b[1],durataC=([b,i])=>!b?i?i+(i===1?' giorno':' giorni'):'Senza orologio':i?b/60+' + '+i:b%3600?b/60+(b===60?' minuto':' minuti'):b/3600+(b===3600?' ora':' ore'),tipoC=c=>{const t=CADENZE.find(x=>x[1].some(y=>stessaC(y,c)));if(t)return t[0];const s=c[0]+40*c[1];return s<180?'Bullet':s<600?'Blitz':s<2700?'Rapida':'Classica'};
const tempoT=ms=>{const s=ms/1000;if(s<10)return'0:0'+(Math.floor(s*10)/10).toFixed(1).replace('.',',');const q=Math.ceil(s),h=q/3600|0,m=q%3600/60|0,z=n=>String(n).padStart(2,'0');return(h?h+':'+z(m):m)+':'+z(q%60)};
// la scelta: sopra il tipo di partita, sotto le sue durate
function sceltaC(su,f,C_=CADENZE){const d=el('div','cadenze'),g=Math.max(0,C_.findIndex(c=>c[1].some(x=>stessaC(x,su)))),riga=(c,L)=>{const r=el('div',c);r.setAttribute('role','radiogroup');for(const[t,si,v]of L){const b=bott(t,()=>f(v));b.setAttribute('role','radio');b.setAttribute('aria-checked',si);r.append(b)}return r};
  d.append(riga('tipi'+(C_.includes(CADENZE[0])&&C_.length<6?'':' sei'),C_.map(([n,L,k],i)=>[n,i===g,i===g?su:L[k]])));if(C_[g][1].length>1)d.append(riga('durate',C_[g][1].map(c=>[durataC(c).replace(/ minut[io]/,' min'),stessaC(c,su),c])));return d}
// S.oro è l'orologio della partita aperta: base e inc, i millisecondi che restano a w e b, da quando corre (da), se è in pausa (ferma), quante mosse c'erano già all'inizio (z)
// Come nelle partite a distanza parte quando hanno mosso tutti e due. Claude non ha fretta: contro di lui corre solo quello di chi gioca
const inTempo=()=>!!S.oro&&!PART().fine,latoC=()=>PART().w?'w':'b',diClaude=l=>S.mode!=='0'&&l!==S.me&&(!!MOD[S.mode]||S.mode==='k');
const nuovoOro=ms=>{const[b,i]=S.tempo||[0,0];return{oro:b?{base:b,inc:i,w:b*1000,b:b*1000,da:null,ferma:false,z:ms?ms.length:0}:null,finita:null}};
const restaC=l=>{const o=S.oro;return Math.max(0,o[l]-(o.da&&!diClaude(l)&&latoC()===l?Date.now()-o.da:0))},partitaC=()=>S.mosse.length-S.oro.z>1;
// si chiama prima di aggiungere la mossa: ferma l'orologio di chi ha mosso e fa partire l'altro. Falso se il tempo era già finito
function battiC(){const o=S.oro;if(!o||S.finita)return true;const l=latoC();if(o.da){const t=restaC(l);if(!diClaude(l)){if(t<=0){scadeC(l);return false}o[l]=t+o.inc*1000}}o.da=S.mosse.length+1-o.z>1?Date.now():null;return true}
// tempo finito: vince l'altro, a meno che col suo materiale non possa dare matto (la stessa regola dell'arbitro)
function scadeC(l){const v=l==='w'?'b':'w',f=PART().b.filter(x=>x&&(x===x.toUpperCase())===(v==='w'));S.oro[l]=0;S.oro.da=null;chiudiC('tempo',f.length>2||f.some(x=>/[pqr]/i.test(x))?v:'½')}
// una partita può finire anche senza che lo dica la scacchiera: per il tempo, perché uno lascia, o d'accordo
function chiudiC(t,v){if(PART().fine)return;zitto();zittaVoce();fermaAvv();daCapo();guarda=pausa=false;vista=null;sel=-1;passoAiuto=0;Object.assign(C.gioca,{frecce:[],segni:[]});if(S.oro){for(const l of'wb')S.oro[l]=restaC(l);S.oro.da=null;S.oro.ferma=false}S.finita={t,v};rifai();avanti();vedi('gioca',true)}
const vinceP=p=>p.fine==='matto'?(p.w?'b':'w'):p.vince||'½';
function pausaC(){const o=S.oro;if(!o||o.ferma||PART().fine)return;for(const l of'wb')o[l]=restaC(l);o.da=null;o.ferma=true;fermaAvv();daCapo();sel=-1;zitto();vedi('gioca');salva()}
function riprendiC(){const o=S.oro;o.ferma=false;o.da=partitaC()?Date.now():null;vista=null;GN({});avanti(true);tutto()}
function confermaC(t,x,si,f){$('conft').textContent=t;$('confx').textContent=tip(x);const b=$('confsi');b.textContent=si;b.onclick=()=>{$('conferma').close();f()};$('conferma').showModal()}
function lasciaC(){const l=S.mode==='0'?latoC():S.me;confermaC('Vuoi abbandonare?',S.mode==='0'?`Tocca ${l==='w'?'al bianco':'al nero'}: se lascia, vince ${l==='w'?'il nero':'il bianco'}.`:'La vittoria va all’avversario. Poi la riguardiamo insieme.','Abbandona',()=>chiudiC('abbandono',l==='w'?'b':'w'))}
const pattaC=()=>confermaC('Patta d’accordo?','La partita finisce pari, se siete d’accordo tutti e due.','Patta',()=>chiudiC('accordo','½'));
// quanto ci mette il computer: più o meno come farebbe una persona con quel tempo, e sempre meno quando gliene resta poco
function passoC(ms){if(!S.oro)return{ms,attesa:0};const r=restaC(latoC()),b=S.oro.base*1000;return{ms:Math.max(60,Math.min(ms||1800,r/28)),attesa:Math.max(120,Math.min(3500,r/14,Math.max(260,b/600)*(.5+Math.random()*1.4)))}}
const orologioC=l=>{if(!S.oro||diClaude(l))return null;const t=restaC(l),o=el('span','orologio'+(S.oro.da&&latoC()===l&&!PART().fine?' va':'')+(t<pocoC()?' poco':''),tempoT(t));o.dataset.l=l;o.setAttribute('aria-label','Tempo del '+(l==='w'?'bianco':'nero'));return o},pocoC=()=>Math.min(20000,S.oro.base*200);
// l'orologio corre solo mentre si guarda la scacchiera: se si cambia pagina, arriva una telefonata o si chiude l'app, va in pausa da solo
setInterval(()=>{if(!S.oro||S.oro.ferma||S.finita||PART().fine)return;if(ctx!=='gioca'){if(S.mosse.length>S.oro.z)pausaC();return}if(document.hidden)return;
  for(const o of document.querySelectorAll('#schermo .orologio')){const t=restaC(o.dataset.l),s=tempoT(t);if(o.textContent!==s)o.textContent=s;o.classList.toggle('poco',t<pocoC())}if(S.oro.da){const l=latoC(),t=restaC(l);if(diClaude(l))return;if(S.mode==='0'||l===S.me)pocoS(S.id+l,t,pocoC());if(t<=0)scadeC(l)}},100);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.oro&&S.mosse.length>S.oro.z)pausaC()});
