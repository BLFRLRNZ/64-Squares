
// ---------- solo nella versione per GitHub: le partite a distanza, quello che si vede. La sfida, l'attesa, l'invito, la partita e gli avvisi
// Stanno tutte in Gioca: ctx vale «rete», e la partita col computer resta da parte com'era. Mentre si gioca in due il maestro tace; dopo riguarda la partita come le altre
C.rete={N:{},frecce:[],segni:[],chat:[]};let avvisoR='',occupatoR='',guaioT='',copiatoR=false;
const sceltaR=Object.assign({colore:'r',t:[0,0]},cassetto('scelta'));
const orologioR=g=>giorniR(g)?durataC([0,g.inc])+' per ogni mossa':!g.base?'Senza orologio':(g.base%3600?`${g.base/60} minut${g.base===60?'o':'i'}`:durataC([g.base,0]))+' a testa'+(g.inc?`, più ${g.inc} second${g.inc===1?'o':'i'} a mossa`:''),colR=l=>l==='w'?'Giochi col bianco':l==='b'?'Giochi col nero':'Colore a caso';
const guaioR=e=>({troppo:'Troppe richieste in poco tempo: riprova più tardi.',sparito:'Non trovo più questo amico: mandagli un link.',nome:'Prima serve un nome nel tuo profilo.',codice:'Questa sfida non c’è più.',preso:`C’è già chi si fa trovare come «${Io.nome}». Cambia un po’ il tuo nome nel Profilo, poi riprova.`,dopo:'L’hai già sfidato tre volte: riprova fra un’ora.',presa:'L’ha già accettata qualcun altro.'})[e&&e.no]||(navigator.onLine===false?'Adesso manca la rete: riprova quando torna.':'Il server delle partite non risponde: riprova fra poco.');
// quanto manca: nelle partite a giorni si contano i giorni, poi le ore, e solo alla fine i minuti
const mancaR=(g,t)=>!giorniR(g)||t<36e5?tempoT(t):t<1296e5?Math.ceil(t/36e5)+(t<=36e5?' ora':' ore'):Math.round(t/864e5)+' giorni',pocoR=(g,t)=>t<(giorniR(g)?216e5:20000);
const scadeR=g=>{const d=new Date(Date.now()+tempoR(g,toccaR(g)));return d.toLocaleDateString('it',{weekday:'long',day:'numeric',month:'long'})+' alle '+d.toLocaleTimeString('it',{hour:'2-digit',minute:'2-digit'})};
const schermoR=()=>{const g=apertaR();return Rete.invito?'invito':Rete.nuova==='amico'?'amico':Rete.nuova||!g?'sfida':g.stato==='attesa'?g.mia?'attesa':'invito':'partita'};
devia=c=>c==='gioca'&&(Rete.nuova||Rete.invito||apertaR())?'rete':c;
// da qui in poi una partita a distanza ha un esito e può andare in archivio, dove il maestro la riguarda dalla parte di chi gioca
const vintaR=g=>g.ris==='½'?'½':(g.ris==='1-0')===(g.me==='w')?'1':'0';
function comeR(g){const v=vintaR(g),chi=v==='1'?'hai vinto':'hai perso';return({matto:'Scacco matto: '+chi,tempo:v==='½'?'Tempo finito, ma è patta':'Tempo finito: '+chi,abbandono:v==='1'?Mai(luiR(g))+' ha lasciato: hai vinto':'Hai lasciato la partita',accordo:'Patta d’accordo',stallo:'Stallo: patta'})[g.motivo]||'Patta: '+(PERCHE[g.motivo]||'nessun vincitore')}
const idR=g=>'r'+g.id.slice(0,13).replace('-',''),mosseR=g=>g.mosse?g.mosse.split(' '):[];
function schedaR(g){const ms=mosseR(g),lui=g.lui?g.lui.nome:'Giocatore';return{id:idR(g),rete:g.id,d:new Date(g.finita||Date.now()).toISOString(),mosse:ms,me:g.me,mode:'amico',bianco:g.me==='w'?Io.nome:lui,nero:g.me==='w'?lui:Io.nome,con:g.lui?g.lui.id:'',ris:g.ris,...(aTempoR(g)?{oro:[g.base,g.inc]}:{}),come:comeR(g),...(g.de!=null&&g.lui?{elo:[g.elo,g.de],eloL:[g.lui.elo,g.lui.de]}:{}),ap:apertura(M.partita(INIZIO,ms)).nome}}
// una volta sola: se poi la si cancella, o se è troppo vecchia per l'archivio, non deve tornare
function archiviaR(g){if(g.n<4||!g.ris||ARCH.has(idR(g)))return;const x=schedaR(g);if(!giaZ(x))salvaPartita(x)}
const rivediR=g=>{if(!SF.stato)iniziaSF();apriAnalisi(ARCH.get(idR(g))||schedaR(g),{tab:'riepilogo'})};

// ---------- aprire e lasciare
function apriR(id){const g=Rete.L.get(id);if(!g)return;regiaFerma();zitto();zittaVoce();if(A)chiudiA();chiede=false;avvisoR=guaioT='';copiatoR=false;sel=-1;Object.assign(Rete,{aperta:id,nuova:false,con:null,invito:null,vista:null,gira:false});ctx='rete';salvaR();notiziaR();tutto();scorri(0,0);filoR();svegliaR();titoloR();if(g.stato!=='finita'&&Date.now()-g.t0>3000)chiediR(g)}
function vaiR(x){regiaFerma();zitto();zittaVoce();if(A)chiudiA();chiede=false;guaioT='';sel=-1;Object.assign(Rete,{aperta:'',nuova:false,con:null,invito:null,vista:null,...x});ctx='rete';salvaR();tutto();scorri(0,0);filoR();svegliaR();titoloR()}
function lasciaR(){Object.assign(Rete,{aperta:'',nuova:false,con:null,invito:null,vista:null});salvaR();ctx='gioca';sel=-1;tutto();scorri(0,0);filoR();svegliaR();titoloR();if(primaVolta())apriBenv('ciao')}
const sfidaR=con=>conProfiloR(()=>{Object.assign(Trova,{q:'',di:'-',L:null,guaio:'',riga:!Io.visibile,avvisi:!Io.avvisi});guaioV='';vaiR({nuova:true,con:con||null})}),conProfiloR=f=>Io.nome?f():apriBenv('profilo',f);
async function occupa(k,f){if(occupatoR)return;occupatoR=k;guaioT='';tutto();try{await f()}catch(e){guaioT=guaioR(e)}occupatoR='';if(ctx==='rete')tutto()}
const creaR=()=>occupa('crea',async()=>{await iscriviR();const[base,inc]=sceltaR.t,r=await chiamaR('sfida',{scelta:sceltaR.colore,base,inc,...(Rete.con?{con:Rete.con.id}:{})});if(r.no)throw r;arrivaR(r.p,{io:true});apriR(r.p.id)});
const accettaR=(x,poi)=>occupa('accetta',async()=>{await iscriviR();const r=await chiamaR('entra',x);if(r.no)throw r;arrivaR(r.p,{io:true});if(poi)poi();apriR(r.p.id)});
async function azioneR(g,fa,x={}){try{const r=await chiamaR(fa,{g:g.id,...x});if(r.p)arrivaR(r.p,{io:true});else if(r.no==='partita')persaR(g)}catch(e){notiziaR(guaioR(e))}}
// il codice si può dettare, scrivere, o incollare con tutto il link
const codiceR=t=>{const x=String(t||'').toUpperCase(),m=/#SFIDA-([A-Z2-9]{6})/.exec(x),y=m?m[1]:x.replace(/[^A-Z0-9]/g,'');return/^[A-HJKMNP-Z2-9]{6}$/.test(y)?y:''},spazia=c=>c.slice(0,3)+' '+c.slice(3),linkR=g=>location.origin+location.pathname+'#sfida-'+g.codice;
async function leggiR(codice){const i={codice,stato:'cerca'};try{const r=await chiamaR('leggi',{codice});if(r.no)Object.assign(i,{stato:'no',no:r.no});else if(!r.s.mia&&r.s.stato!=='attesa')Object.assign(i,{stato:'no',no:r.s.stato==='annullata'?'codice':'presa'});else Object.assign(i,{stato:'ok',s:r.s})}catch(e){Object.assign(i,{stato:'no',no:'rete'})}return i}
async function invitoR(codice){vaiR({invito:{codice,stato:'cerca'}});const i=await leggiR(codice);if(!Rete.invito||Rete.invito.codice!==codice)return;if(i.s&&i.s.mia){await allineaR();if(Rete.L.has(i.s.id))return apriR(i.s.id)}Rete.invito=i;tutto()}

// ---------- le pagine: si comincia dalla sfida
function copertinaR(tit,cls,via,...dis){const c=el('div','copertina carta '+cls),t=el('div');if(via){const b=bott(null,via,'torna','su');b.setAttribute('aria-label','Indietro');c.append(b)}if(tit)t.append(el('h1','',tit));c.append(...dis,t);return c}
const scelteR=(L,su,f,c)=>{const d=el('div',c);d.setAttribute('role','radiogroup');for(const[k,t,fig]of L){const b=bott(null,()=>f(k));if(fig)b.append(fig);b.append(el('span','',t));b.setAttribute('role','radio');b.setAttribute('aria-checked',k===su);d.append(b)}return d},guaioP=()=>guaioT?el('p','guaio',guaioT):null,due_=(...p)=>{const s=el('span','coppia_');s.append(...p.map(pezzo));return s};
function pagSfidaR(){const con=Rete.con,q=el('div','modulo'),salvaS=()=>{cassetto('scelta',sceltaR);tutto()},col=scelteR([['w','Bianco',due_('K')],['r','A caso',due_('K','k')],['b','Nero',due_('k')]],sceltaR.colore,k=>{sceltaR.colore=k;salvaS()},'tre'),va=occupatoR==='crea';col.dataset.pezzi='incisi';
  const oro=sceltaC(sceltaR.t,t=>{sceltaR.t=t;salvaS()},AGIORNI),a_=!sceltaR.t[0]&&sceltaR.t[1]>0,b=bott(va?'Un attimo…':con?'Sfida '+primoR(con.nome):'Crea la sfida',creaR,'pieno');b.disabled=!!occupatoR;
  if(!con)q.append(...cercaR(),el('h2','oppure','Oppure con un link'));q.append(el('p','et','Il tuo colore'),col,el('p','et','Il tempo'),oro,...(a_?[el('p','nota','È il tempo per ogni mossa: ognuno muove quando può, e chi lo supera perde. Potete giocare più partite insieme.')]:[]),...[guaioP()].filter(Boolean),b);
  if(!con){const f=el('form','codice'),i=el('input'),k=bott('Entra',null,'panna');i.type='text';i.id='codice';i.placeholder='K7F 3QP';i.autocomplete='off';i.autocapitalize='characters';i.spellcheck=false;i.maxLength=200;i.setAttribute('aria-label','Codice della sfida');k.type='submit';f.append(i,k);f.onsubmit=e=>{e.preventDefault();const c=codiceR(i.value);if(!c){guaioT='Il codice ha sei segni, per esempio K7F 3QP.';return tutto()}i.blur();conProfiloR(()=>invitoR(c))};q.append(el('p','et','Hai ricevuto un codice?'),f)}
  return[copertinaR(con?'Sfida '+primoR(con.nome):'Sfida un amico','duello bassa',lasciaR,disegno('d-wk-su'),disegno('d-bk-su')),q]}
// la sfida è pronta: si manda il link e si aspetta. L'altro re è ancora un'ombra
function pagAttesaR(g){const c=copertinaR(g.lui?'Aspetto '+luiR(g):'Sfida pronta','duello attesa',()=>vaiA_('gioca'),disegno(g.scelta==='b'?'d-bk-su':'d-wk-su'),disegno(g.scelta==='b'?'d-wk-su':'d-bk-su')),q=el('div','modulo'),k=el('div','segreto'),cop=bott(copiatoR?'Copiato':'Copia il link',()=>copiaR(g),'panna'),m=bott('Manda il link',()=>mandaR(g),'pieno');
  k.append(el('b','',spazia(g.codice)),el('small','','il codice, per chi ha già l’app'));q.append(el('p','dice2',g.lui?`Se è online, ${luiR(g)} la vede subito; se no, appena apre 64 Squares. Puoi mandare anche il link.`:'Manda il link a chi vuoi: appena lo apre, si comincia.'),el('p','come_',colR(g.scelta==='r'?'':g.scelta)+' · '+orologioR(g)));
  q.append(...(navigator.share?[m,cop]:[cop]));q.append(k,...[guaioP()].filter(Boolean),...(Trova.avvisi?[rigaA(),avvisoA()].filter(Boolean):[]),bott('Annulla la sfida',()=>occupa('annulla',async()=>{await azioneR(g,'annulla');lasciaR()}),'testo'));if(!navigator.share)cop.className='pieno';return[c,q]}
const vaiA_=c=>{if(c==='gioca')lasciaR();else vaiA(c)},testoInvito=g=>`Ti sfido a scacchi su 64 Squares! Apri il link e si comincia. (Se hai già l’app, il codice è ${spazia(g.codice)})`;
async function mandaR(g){try{await navigator.share({title:'64 Squares',text:testoInvito(g),url:linkR(g)})}catch(e){if(e.name!=='AbortError')copiaR(g)}}
async function copiaR(g){try{await navigator.clipboard.writeText(linkR(g));copiatoR=true;setTimeout(()=>{copiatoR=false;if(ctx==='rete'&&schermoR()==='attesa')tutto()},2500)}catch(e){guaioT='Non riesco a copiare: tieni premuto il codice e copialo a mano.'}tutto()}
// qualcuno mi sfida: chi è, con che colore gioco, quanto tempo c'è
function cartellino(d){const f=el('div','cartellino');f.append(facciaR(d.src,d.nome,'grande'),el('h1','',d.nome),el('p','',[[bandieraR(d.paese),paeseR(d.paese)].filter(Boolean).join(' '),d.elo!=null&&'Elo '+d.elo].filter(Boolean).join(', ')));return f}
const datiInvito=()=>{const g=!Rete.invito&&apertaR(),s=g?{...g,...g.lui}:Rete.invito.s;return{nome:s.nome||'Un amico',paese:s.paese,elo:s.elo,src:g?voltoR(g.lui):dataR(s.foto),come:colR(s.scelta==='r'?'':altroL(s.scelta))+' · '+orologioR(s)}};
const NIENTE={codice:['Non c’è più','La sfida forse è stata ritirata, oppure nel codice c’è un segno sbagliato.'],presa:['Già presa','Qualcuno l’ha già accettata. Se eri tu, continua da dove l’hai aperta la prima volta; altrimenti chiedi un link nuovo.'],troppo:['Più tardi','Troppe richieste in poco tempo: riprova fra un’ora.'],rete:['Non ci arrivo','Manca la rete, oppure il server delle partite non risponde.']};
function pagInvitoR(){const i=Rete.invito,q=el('div','modulo');if(i&&i.stato!=='ok'){const[t,x]=i.stato==='cerca'?['Un attimo…','Cerco la sfida '+spazia(i.codice)+'.']:NIENTE[i.no]||NIENTE.codice;q.append(el('p','dice2',x));if(i.stato==='no'){if(i.no==='rete')q.append(bott('Riprova',()=>invitoR(i.codice),'pieno'));q.append(bott('Crea tu una sfida',()=>sfidaR(),i.no==='rete'?'panna':'pieno'))}return[copertinaR(t,'duello attesa',lasciaR,disegno('d-wk-su'),disegno('d-bk-su')),q]}
  const d=datiInvito(),g=apertaR(),c=copertinaR('','invitato',lasciaR,cartellino(d)),b=bott(occupatoR==='accetta'?'Un attimo…':'Accetta la sfida',()=>conProfiloR(()=>accettaR(i?{codice:i.codice}:{g:g.id})),'pieno');b.disabled=!!occupatoR;
  q.append(el('h2','','Ti sfida a scacchi'),el('p','come_',d.come),...[guaioP()].filter(Boolean),b,bott('Adesso no',i?lasciaR:()=>{azioneR(g,'annulla');lasciaR()},'testo'));if(!i&&g.lui&&!Rete.A.some(a=>a.id===g.lui.id))q.append(bott('Blocca '+luiR(g),()=>bloccaR(g),'testo'));return[c,q]}

// ---------- la partita
let posK='',posP=null;function posR(g){const ms=[...mosseR(g),...(g.invio?[g.invio.u]:[])],k=ms.join('');if(!posP||posK!==k){posK=k;posP=M.partita(INIZIO,ms)||M.partita(INIZIO,mosseR(g))||M.partita(INIZIO,[])}return posP}
function rigaR(g,l){const io=l===g.me,p=F.rete.ora(),chi=io?{nome:Io.nome||'Tu',paese:Io.paese}:g.lui||{nome:'Giocatore'},d=el('div','giocatore'+(g.stato==='gioca'&&toccaR(g)===l?' tocca':'')),t=el('div','chi_'),b=el('b','',chi.nome),f=bandieraR(chi.paese),q=presi(l==='w',p),s=el('span','bottini');if(f)b.append(el('i','',f));{const e=io?g:g.lui||{},m=eloE(e.elo,g.stato==='finita'?e.de:null);if(m){b.firstChild.replaceWith(el('span','',chi.nome));b.append(m)}}t.append(b);if(q.childElementCount){s.append(q);const n=q.querySelectorAll('.pz').length;s.style.setProperty('--stretta',Math.min(1,150/17/n).toFixed(3));s.style.setProperty('--piccola',Math.max(.7,Math.min(1,150/17/n)).toFixed(3));t.append(s)}else if(!io&&g.stato==='gioca'&&(cheR(g)||assenteR(g)))t.append(el('small','',cheR(g)?'è qui':'non è qui'));
  d.append(facciaR(io?dataR(Io.foto):voltoR(g.lui),chi.nome,!io&&cheR(g)?'qui':''),t);if(g.base||giorniR(g)&&g.stato==='gioca'&&g.n>1&&toccaR(g)===l){const t_=tempoR(g,l),o=el('span','orologio'+(pocoR(g,t_)?' poco':'')+(giorniR(g)?' lungo':''),mancaR(g,t_));o.dataset.l=l;d.append(o)}return d}
function notaR(g){const N={nulla:true},n=luiR(g);if(bancoR()){N.x=notaBanco();return N}if(Rete.vista!=null)return N;
  if(g.stato==='finita'){const s=Rete.L.get(g.seguito);N.tit=comeR(g);N.x=s&&s.stato==='attesa'&&!s.mia?`${n} vuole la rivincita.`:s&&s.stato==='attesa'?`Ho chiesto la rivincita a ${n}: aspetto la risposta.`:g.n>3?'Vediamo com’è andata, mossa per mossa.':''}
  else if(g.stato==='annullata'){N.tit='Partita annullata';N.x='Nessuno ha perso.'}
  else if(pronta_())N.x=`Parte da sola appena ${n} muove. Per toglierla tocca la scacchiera.`;
  else if(g.guasto&&g.invio)N.x='Adesso manca la rete: la tua mossa parte appena torna.';
  else if(g.patta===altroL(g.me))N.x=miaR(g)?'Tocca a te: puoi accettare, oppure continuare.':'';
  else if(g.patta===g.me)N.x=`Hai proposto la patta: ${n} può accettarla, o rispondere con una mossa.`;
  else if(g.n<2&&miaR(g))N.x=g.me==='w'?'Hai il bianco: cominci tu.':`${n} ha cominciato: rispondi con calma.`;
  else if(giorniR(g)&&g.n>1&&miaR(g))N.x=`Hai tempo fino a ${scadeR(g)}.`;
  else if(!miaR(g)&&!g.base&&assenteR(g))N.x=`${n} adesso non è qui. La partita resta dov’è: puoi chiudere l’app e tornare quando vuoi.`;
  if(g.stato==='finita')N.x=[fraseE(g),N.x].filter(Boolean).join(' ');if(guaioT){N.x=guaioT}return N}
F.rete={pagina:()=>schermoR()!=='partita',elenco:()=>({amico:pagAmicoR,sfida:pagSfidaR,attesa:()=>pagAttesaR(apertaR()),invito:pagInvitoR})[schermoR()](),chiudi(){if(schermoR()!=='partita')lasciaR()},
  ora(){const g=apertaR(),P_=g?posR(g):M.partita(INIZIO,[]);if(bancoR())return Banco.P[Banco.i];return P_[Math.min(Rete.vista??P_.length-1,P_.length-1)]},girata(){const g=apertaR();return Rete.gira!==(!!g&&g.me==='b')},ultima:()=>F.rete.ora().u,mosse:p=>p.leg,
  banco:()=>!!bancoR(),anticipo(){const g=apertaR();return g&&g.stato==='gioca'&&!giorniR(g)&&Rete.vista==null&&!miaR(g)&&!bancoR()?g.id:''},
  puoi(){const g=apertaR();if(bancoR())return!Banco.P[Banco.i].fine;return!!g&&miaR(g)&&!g.invio&&Rete.vista==null},conferma(){const g=apertaR();return!bancoR()&&(S.conferma==='si'||S.conferma==='amici'||S.conferma==='giorni'&&!!g&&giorniR(g))},
  scorri(d){if(bancoR())return scorriBanco(d);guardaR((Rete.vista??posR(apertaR()).length-1)+d)},tocco:()=>Rete.vista!=null&&!bancoR()&&(guardaR(posR(apertaR()).length-1),true),fila(){const P_=posR(apertaR());return bancoR()?filaBanco(apertaR()): P_.length<2?null:filaMosse(P_,{},Rete.vista??P_.length-1,guardaR)},muovi(u){if(bancoR())return muoviBanco(u);const g=apertaR();avvisoR=guaioT='';muoviR(g,u);tutto(true);titoloR()},bloccato(t){avvisoR=t;tutto();clearTimeout(F.rete.t);F.rete.t=setTimeout(()=>{avvisoR='';vedi('rete')},3500)},
  testa(){const g=apertaR();C.rete.N=notaR(g);const d=rigaR(g,F.rete.girata()?'w':'b'),b=bott(null,()=>menu([['Gira la scacchiera','flip',()=>{Rete.gira=!Rete.gira;tutto()}],['Gioca contro il computer','gioca',lasciaR]]),'','altro');b.setAttribute('aria-label','Altro');d.append(...[tastoChat(g)].filter(Boolean),b);return d},
  piede(){const g=apertaR(),p=F.rete.ora(),v=Rete.vista,fine=g.stato!=='gioca'&&v==null,t=avvisoR||(sospesa?domandaS():bancoR()?'Scacchiera di prova':pronta_()?'Pronta: '+nomeA():v!=null?(v?'Mossa '+(v+1>>1):'L’inizio'):fine?C.rete.N.tit||'':g.patta===altroL(g.me)?luiR(g)+' propone la patta':miaR(g)?p.sc?'Scacco!':'Tocca a te':'Tocca '+aR(luiR(g))),d=el('div','stato'+(fine?' unito':''));d.append(conSegni(el('p','ascolta turno'+(t.length<15?' corto':t.length<27?' medio':'')),t));return[rigaR(g,F.rete.girata()?'b':'w'),d]},
  barra(){const g=apertaR();if(bancoR())return barraBanco(g);const v=Rete.vista,n=posR(g).length-1,s=Rete.L.get(g.seguito),prima=['Mossa precedente','su',()=>F.rete.scorri(-1),(v??n)<1,'tondo'];if(v!=null)return[prima,['Mossa successiva','giu',()=>F.rete.scorri(1),v>=n,'tondo'],['Torna alla partita',0,()=>guardaR(n),0,'pr']];
    if(g.stato==='gioca'&&g.patta===altroL(g.me))return[['Accetta la patta',0,()=>azioneR(g,'patta',{si:true}),0,'pr'],['Continuo',0,()=>azioneR(g,'patta',{si:false}),0,'sc']];
    if(g.stato==='finita'&&s&&s.stato==='attesa'&&!s.mia)return[['Accetta la rivincita',0,()=>accettaR({g:s.id}),!!occupatoR,'pr'],['No',0,()=>azioneR(s,'annulla'),0,'sc']];
    if(g.stato==='gioca')return[prima,...(provabileR(g)?[['Prova',0,apriBanco,0,'sc']]:[]),['Patta',0,()=>pattaR(g),!!g.patta||g.n<2,'sc'],['Abbandona',0,()=>abbandonaR(g),0,'sc']];
    if(g.stato==='finita')return[...(n?[prima]:[]),...(g.n>3?[['Com’è andata',0,()=>rivediR(g),0,'pr']]:[]),['Rivincita',0,()=>rivincitaR(g),!g.lui||!!occupatoR||!!s&&s.stato==='attesa'&&s.mia,g.n>3?'sc':'pr']];
    return[['Un’altra sfida',0,()=>sfidaR(),0,'pr'],['Al computer',0,lasciaR,0,'sc']]},
  quadro(){const g=apertaR(),P_=posR(g);return P_.length<2&&!bancoR()?null:[el('h3','','Le mosse'),bancoR()?filaBanco(g):filaMosse(P_,{},Rete.vista??P_.length-1,guardaR),el('p','chi',orologioR(g)+'.')]},
  bollo:()=>null,conBarra:()=>false,spunti:()=>[],riserbo:()=>'',fenProva:()=>F.rete.ora().fen,fatti:async()=>''};
function guardaR(i){const n=posR(apertaR()).length-1;if(i<0||i>n)return;sel=-1;Rete.vista=i>=n?null:i;tutto(true);inVista()}
const pattaR=g=>confermaR('Proponi la patta?',`Se ${luiR(g)} accetta, la partita finisce pari.`,'Proponi',()=>azioneR(g,'patta',{si:true})),abbandonaR=g=>confermaR('Vuoi abbandonare?',g.n<2?'La partita è appena cominciata: si annulla e non conta.':`La vittoria va ${aR(luiR(g))}.`,'Abbandona',()=>azioneR(g,'abbandona'));
async function rivincitaR(g){const s=Rete.L.get(g.seguito);if(s&&s.stato==='attesa'&&!s.mia)return accettaR({g:s.id});await occupa('rivincita',async()=>{const r=await chiamaR('rivincita',{g:g.id});if(r.no)throw r;g.seguito=r.p.id;arrivaR(r.p,{io:true});salvaR();if(r.p.stato==='gioca')apriR(r.p.id)})}
// da una partita dell'archivio: se l'arbitro la ricorda ancora è una rivincita, altrimenti una sfida nuova alla stessa persona
function rivincitaDi(g){const s=Rete.L.get(g.rete);if(!s||!s.lui)return sfidaR(Rete.A.find(a=>a.id===g.con));apriR(s.id);rivincitaR(s)}
const confermaR=confermaC;

// ---------- quello che succede mentre guardo, o mentre sono altrove
function eventoR(t,g,e={},o={}){const qui=ctx==='rete'&&Rete.aperta===g.id&&!Chat.con,n=luiR(g),ap=apertaR();if(!t)return titoloR();
  if(/fine|comincia|vecchia/.test(t))Rete.quando=0;if(t==='comincia')setTimeout(allineaR,900); // c'è un amico in più
  if(t==='fine'||t==='vecchia')archiviaR(g);if(t==='vecchia')return;
  if(t==='comincia'){if(!o.io){if(qui||ctx==='rete'&&ap&&ap.seguito===g.id){tocR();apriR(g.id)}else notiziaR(n+' ha accettato la sfida','Gioca',()=>apriR(g.id))}}
  else if(t==='sfida'){if(ctx==='rete'&&ap&&ap.stato==='finita'&&ap.lui&&g.lui&&ap.lui.id===g.lui.id){ap.seguito=g.id;tocR();tutto()}else notiziaR((g.lui?g.lui.nome:'Un amico')+' ti sfida','Vedi',()=>apriR(g.id))}
  else if(t==='annullata'){Rete.L.delete(g.id);salvaR();if(!o.io)notiziaR(g.me?n+' ha annullato la partita':g.mia?n+' per ora dice di no':'La sfida è stata ritirata');if(qui&&g.me)Rete.L.set(g.id,g);if(ctx==='rete')qui&&!g.me?lasciaR():tutto()}
  else if(t==='persa'){if(ctx==='rete')apertaR()?tutto():lasciaR();if(g.stato!=='finita')notiziaR(g.stato==='attesa'?'La sfida non c’è più':'Una partita ferma da troppo tempo è stata tolta')}
  else if(t==='mossa'){const u=prendiA('rete',g.id),p=posR(g).at(-1),parte=u&&partiA(p,u,()=>{if(!miaR(g)||g.invio||posR(g).at(-1).fen!==p.fen)return;muoviR(g,u);if(ctx==='rete'&&Rete.aperta===g.id)tutto(true);titoloR()},x=>{if(qui)setTimeout(()=>F.rete.bloccato(x))});
    if(qui&&!bancoR()){Rete.vista=null;vibraR();tutto(true);suonaMossa(p)}else if(!parte)notiziaR(n+' ha mosso: tocca a te','Vai',()=>{if(qui&&bancoR())chiudiBanco();else apriR(g.id)})}
  else if(t==='fine'){if(qui){Rete.vista=null;avvisoR='';if(!o.io)vibraR();tutto(g.n>e.n&&!o.io);if(!o.io)suonaMossa(posR(g).at(-1));if(!voceOn()){const v=vintaR(g);suonaFine(v==='½'?.5:+v)}di(testoN())}else notiziaR(comeR(g),'Vedi',()=>apriR(g.id));if(!SF.stato)iniziaSF()}
  else if(t==='patta'){if(qui){tocR();tutto()}else notiziaR(n+' propone la patta','Vedi',()=>apriR(g.id))}
  else if(t==='rifiuto'&&!o.io){if(qui)F.rete.bloccato('Niente patta')}
  else if(qui)tutto();svegliaR();titoloR();if(ctx==='analisi'&&F.analisi.pagina()&&!A)tutto()}
quiR=()=>{if(ctx==='rete'&&!F.rete.pagina())tutto();svegliaR()};
// un punto sul tasto Partite quando altrove qualcuno aspetta me
const titoloR=()=>{const b=$('nav').querySelector('[data-c=analisi]');document.title=(inCorsoR().some(miaR)?'Tocca a te · ':'')+'64 Squares';if(b)b.classList.toggle('segnala',inCorsoR().some(g=>(miaR(g)||g.stato==='attesa'&&!g.mia)&&!(ctx==='rete'&&Rete.aperta===g.id)));
  // e uno su Profilo se c'è un messaggio da leggere, o qualcuno che chiede l'amicizia. Il numero sull'icona dell'app li conta tutti
  const n=nuoviTutti()+Rete.R.length,k=$('nav').querySelector('[data-c=profilo]');if(k)k.classList.toggle('segnala',n>0);try{const q=n+inCorsoR().filter(g=>miaR(g)||g.stato==='attesa'&&!g.mia).length;if(navigator.setAppBadge)(q?navigator.setAppBadge(q):navigator.clearAppBadge()).catch(()=>{})}catch(e){}};
let notiziaT=0;function notiziaR(t,l,f){const b=$('notizia'),k=b.querySelector('button');clearTimeout(notiziaT);b.hidden=!t;if(!t)return;b.querySelector('p').textContent=tip(t);k.hidden=!l;k.textContent=l||'';k.onclick=()=>{b.hidden=true;for(const d of document.querySelectorAll('dialog[open]'))d.close();chiudiAspetto();f()};notiziaT=setTimeout(()=>{b.hidden=true},l?9000:5000);if(l)tocR()}
// sta sopra la testata: con un tocco sulla scritta, o spingendolo in su, se ne va
{const b=$('notizia');let y0=0;b.onpointerdown=e=>{y0=e.clientY};b.onpointermove=e=>{if(y0&&e.clientY<y0-14){y0=0;b.hidden=true}};b.onpointercancel=()=>{y0=0};b.onclick=e=>{y0=0;if(!e.target.closest('button'))b.hidden=true}}
// quando dall'altra parte succede qualcosa: due colpi, come a una porta, e il telefono che vibra se sa farlo
const vibraR=()=>{try{if(navigator.vibrate)navigator.vibrate(18)}catch(e){}};function tocR(){vibraR();suona('bussa')}
// lo schermo non si spegne mentre si gioca con l'orologio, o mentre l'altro è qui
let veglia=null;async function svegliaR(){const g=apertaR(),vuole=ctx==='rete'&&!!g&&g.stato==='gioca'&&(g.base>0||cheR(g))&&!document.hidden;try{if(vuole&&!veglia&&navigator.wakeLock){veglia=await navigator.wakeLock.request('screen');veglia.addEventListener('release',()=>{veglia=null})}else if(!vuole&&veglia){const v=veglia;veglia=null;await v.release()}}catch(e){veglia=null}}
document.addEventListener('visibilitychange',svegliaR);
setInterval(()=>{const g=apertaR();if(ctx!=='rete'||!g||!aTempoR(g)||g.stato!=='gioca'||document.hidden)return;for(const o of document.querySelectorAll('#schermo .orologio')){const t=tempoR(g,o.dataset.l),s=mancaR(g,t);if(o.textContent!==s)o.textContent=s;o.classList.toggle('poco',pocoR(g,t))}if(g.base&&miaR(g)&&g.n>1)pocoS(g.id,tempoR(g,g.me),20000)},120);

// ---------- in cima alle partite, quelle ancora aperte
inCorso=()=>{const q=g=>giorniR(g)&&g.stato==='gioca'&&g.n>1?tempoR(g,toccaR(g)):1e12,L_=inCorsoR().sort((a,b)=>miaR(b)-miaR(a)||(q(a)===q(b)?b.t0-a.t0:q(a)-q(b)));if(!L_.length)return null;const f=el('div','archivio incorso');f.append(el('h2','','In corso'));
  for(const g of L_){const b=bott(null,()=>apriR(g.id),'partita'),t=el('span','dati'),mia=miaR(g)||g.stato==='attesa'&&!g.mia;t.append(el('span','tp',g.lui?g.lui.nome:'Sfida aperta'),el('span','contro'+(mia?' tocca':''),g.stato==='attesa'?g.mia?g.lui?'Aspetto la risposta':'Aspetto che qualcuno apra il link':'Ti sfida: accetti?':miaR(g)?'Tocca a te':'Tocca '+aR(luiR(g))),el('small','',g.n>1?'Mossa '+(g.n+2>>1)+(giorniR(g)&&g.stato==='gioca'?', ancora '+mancaR(g,q(g)):g.base?', '+orologioR(g).toLowerCase():''):orologioR(g)));b.append(facciaR(voltoR(g.lui),g.lui?g.lui.nome:'?','media'),t);f.append(b)}return f};
$('nw-amico').onclick=()=>{$('dlg').close();sfidaR()};

// ---------- all'avvio: se c'è un invito nel link si va lì, se è la prima volta c'è il benvenuto, e intanto si rileggono le partite aperte
function avviaR(){notiziaR();facciaNav();titoloR();const x=codiceR(/#sfida-/i.test(location.hash)?location.hash:'');if(location.hash&&/#sfida/i.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
  if(x)Io.nome?invitoR(x):apriBenv('invito',x);else if(primaVolta()&&!inCorsoR().length)apriBenv('ciao');if(!primaVolta())aspetta65();for(const g of Rete.L.values())if(g.stato==='finita')archiviaR(g);if(Io.campana)allineaR().then(titoloR);presenteR();controllaA();filoR();svegliaR();if(/^#((partita|chat)-|amici$)/.test(location.hash)){const h=location.hash;history.replaceState(null,'',location.pathname+location.search);vaiLink(h)}}
addEventListener('hashchange',()=>{if(/^#((partita|chat)-|amici$)/.test(location.hash)){const h=location.hash;history.replaceState(null,'',location.pathname+location.search);return vaiLink(h)}const x=codiceR(/#sfida-/i.test(location.hash)?location.hash:'');if(!x)return;history.replaceState(null,'',location.pathname+location.search);Io.nome?invitoR(x):apriBenv('invito',x)});
