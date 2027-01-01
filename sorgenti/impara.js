
// ---------- le lezioni
const TUTTE=CORSO.flatMap(c=>c.l.map(l=>({...l,cap:c.c}))),lezione=id=>TUTTE.find(l=>l.id===id),IN=n=>{C.impara.N=n;return n},QI=()=>C.impara;
// una lezione aperta dalla fine di una partita, quando si esce, riporta a quella partita
let dallaPartita=false;function esciL(){const p=dallaPartita&&!!A;dallaPartita=false;chiudiI();if(p){ctx='analisi';notaSe()}tutto();scorri(0,0)}
function apri(id){zitto();regiaFerma();zittaVoce();dallaPartita=ctx==='analisi'&&!!A||!!L&&dallaPartita;chiudiI();ctx='impara';L={l:lezione(id)};uso('lezione',id);passo(0);scorri(0,0)}
function chiudiI(){regiaFerma();if(K)clearInterval(K.t);if(Z&&Z.t)clearInterval(Z.t);spegniQ(Gg);L=Z=K=O=Gg=null;sel=-1;Object.assign(QI(),{N:{},frecce:[],segni:[],chat:[]})}
function passo(k){zitto();zittaVoce();const l=L.l,q=l.p[k],p=M.foto(q.f);let da=-1;if(q.prendi||q.stelle)da=p.b.findIndex(x=>x&&x===x.toUpperCase()&&x!=='P');
  L={l,k,q,p,fen:q.f,j:0,n:0,pz:da,stelle:q.stelle?[...q.stelle]:[],fatto:!(q.s||q.prendi||q.stelle||q.gioca||q.q),fermo:false,ult:null,ind:0,fb:'',tono:'',nera:!!q.nera||!p.w&&!q.q};sel=-1;QI().frecce=(q.a||[]).map(u=>[u,'no']);QI().segni=q.k||[];testoLez();tutto();di(q.x)}
function testoLez(){const q=L.q,ult=L.k===L.l.p.length-1;IN({x:q.x,fb:L.fb,tono:L.tono,b:[]});if(q.q&&!L.fatto){QI().N.quiz=1;QI().N.b=q.q.map(([t,ok,r])=>[t,()=>{if(ok)completa(r);else{nota(r,'no');tutto()}}])}
  const tl=TEMAL[L.l.id];const st=STORIE.find(s=>s.poi[2]===L.l.id);if(L.fatto&&ult)QI().N.b=[...(st?[['Ascolta tutta la storia',()=>{dallaPartita=false;apriG(st.id)}]]:[]),...(tl&&PROB.some(x=>x.t.includes(tl))?[['Problemi: '+nomeT(tl),()=>{dallaPartita=false;apriProb('prob',{tema:tl})}]]:[]),['Tutte le lezioni',()=>{dentro='lezioni';dallaPartita=false;chiudiI();tutto();scorri(0,0)}]]}
const nota=(t,c)=>{L.fb=t;L.tono=c;testoLez();if(c&&t)di(t)};
function completa(t){L.fatto=true;L.fb=t;L.tono='si';if(L.k===L.l.p.length-1){prog.fatte[L.l.id]=1;uso('lezione-fine',L.l.id)}testoLez();tutto();di(t)}
function dopoLez(){if(L.k<L.l.p.length-1)return passo(L.k+1);const n=TUTTE[TUTTE.findIndex(l=>l.id===L.l.id)+1];if(n)apri(n.id);else{chiudiI();tutto()}}
function mettiL(u,libera){const d=M.dopo(L.fen,u);L.fen=libera?d.fen.replace(' b ',' w '):d.fen;L.p=libera?M.foto(L.fen):d;L.ult=u;return d}
async function muoviL(u){const q=L.q,me=L,arr=u.slice(2,4);QI().frecce=[];QI().segni=[];L.ind=0;
  if(q.prendi||q.stelle){const n=q.prendi||q.n;mettiL(u,true);L.pz=ic(arr);L.n++;L.stelle=L.stelle.filter(c=>c!==arr);const neri=L.p.b.filter(x=>x&&x!==x.toUpperCase()).length,resta=q.prendi?neri:L.stelle.length;
    if(!resta)completa(L.n<=n?q.ok:`Ce l'hai fatta in ${L.n} mosse. Si può in ${n}: se vuoi, ricomincia.`);else nota(`Mossa ${L.n}.${q.prendi?' Ne restano '+neri+'.':''}`,'');return tutto(true)}
  if(q.s){const s=q.s[L.j],d=M.dopo(L.fen,u);
    if(!(s==='#'?d.fine==='matto':s.split('|').includes(u))){const r=!d.fine&&d.sc?M.dopo(d.fen,d.leg[0].u).san:'';
      nota(q.non&&q.non[u]||(d.fine==='stallo'?'Così è stallo: '+col(d.w)+' non è sotto scacco ma non ha mosse. Patta!':s==='#'?(r?`È scacco, ma non matto: ${col(d.w)} si salva con ${r}.`:q.no||'Per il matto serve uno scacco: questa mossa non lo dà.'):q.no||'Non è questa. Prova ancora.'),'no');return tutto()}
    mettiL(u);L.j++;const r=q.s[L.j];if(!r){completa(q.ok);return tutto(true)}
    L.fermo=true;nota('Giusto. E adesso?','si');tutto(true);await aspetta(700);if(L!==me||ctx!=='impara')return;mettiL(r);L.j++;L.fermo=false;return tutto(true)}
  const d=mettiL(u);if(d.fine==='matto'){completa(q.ok);return tutto(true)}if(q.gioca==='donna'&&u.length>4&&!d.leg.some(m=>nc(m.t)===arr)){completa(q.ok);return tutto(true)}
  const persa=t=>{L.fermo=L.perso=true;nota(t,'no');tutto(true)};
  if(d.fine)return persa(d.fine==='stallo'?'Stallo! Il nero non ha mosse e non è sotto scacco: patta. Succede a tutti, riprova.':'Patta: non hai più pezzi per vincere. Riprova.');
  L.fermo=true;nota('','');tutto(true);const[r]=await Promise.all([calcola({tipo:'gioca',fen:L.fen,liv:'3',ms:220}),aspetta(450)]);if(L!==me||!r||ctx!=='impara')return;const e=mettiL(r);L.fermo=false;
  if(e.fine||!e.b.some(x=>x==='P'||x==='Q'||x==='R'))return persa(q.gioca==='donna'?'Il nero ha fermato il pedone. Riprova: il re deve aprirgli la strada.':'Il pezzo è perso, così è patta. Riprova.');tutto(true)}
function catena(fen,da){const p=M.foto(fen);if(!p.b.some(x=>x&&x!==x.toUpperCase()))return[];for(const m of p.leg.filter(m=>m.f===da&&m.c)){const r=catena(M.dopo(fen,m.u).fen.replace(' b ',' w '),m.t);if(r)return[m.u,...r]}return null}
async function indizioL(){const q=L.q,me=L;let u='';L.ind++;
  if(q.prendi){const r=catena(L.fen,L.pz);if(!r){nota('Da qui ci vuole una mossa in più: puoi continuare, o ricominciare.','');return tutto()}u=r[0]}
  else if(q.stelle){const t=ic(L.stelle[0]),dist=i=>Math.max(Math.abs((i&7)-(t&7)),Math.abs((i>>3)-(t>>3)));u=LEZ.mosse(L.p).slice().sort((a,b)=>dist(a.t)-dist(b.t))[0].u}
  else if(q.s){const s=q.s[L.j];u=s==='#'?L.p.leg.find(m=>M.dopo(L.fen,m.u).fine==='matto').u:s.split('|')[0]}
  else{const a=await calcola({tipo:'analizza',fen:L.fen,ms:700,mpv:1});if(L!==me||!a||L.fermo||ctx!=='impara')return;u=a.linee[0].pv[0].u;L.ind=2}
  if(L.ind<2){QI().segni=[u.slice(0,2)];QI().frecce=[];nota(`Muovi ${ART[L.p.b[ic(u)].toLowerCase()]} in ${u.slice(0,2)}. Ancora un indizio e ti mostro dove.`,'')}else{QI().segni=[];QI().frecce=[[u,'si']]}tutto()}
const LEZ={ora:()=>L.p,girata:()=>L.nera,ultima:()=>L.ult,mosse:p=>L.pz>=0?p.leg.filter(m=>m.f===L.pz):p.leg,puoi:()=>!L.fatto&&!L.fermo&&!!(L.q.s||L.q.prendi||L.q.stelle||L.q.gioca),muovi:muoviL,stelle:()=>L.stelle,bloccato(t){nota(t+'.','no');tutto()},
  testa:()=>titolo(L.l.t,L.l.cap,`${L.k+1} di ${L.l.p.length}`,esciL),barra:()=>{const da=['Ricomincia','ric',()=>passo(L.k),0,'tondo'],ch=parlo()?[['Chiedi',0,()=>apriChiedi(true),0,'sc']]:[];return L.fatto?[[L.k===L.l.p.length-1?'Prossima lezione':'Avanti',0,dopoLez,0,'pr'],...ch,da]:L.perso?[['Ricomincia',0,()=>passo(L.k),0,'pr'],...ch]:[['Indizio','aiuto',indizioL,!LEZ.puoi(),'pr'],...ch,da]},
  spunti:()=>['Spiegamelo in un altro modo'],fen:()=>L.fen,async fatti(){const q=L.q,s=q.s&&(q.s[L.j]==='#'?L.p.leg.filter(m=>M.dopo(L.fen,m.u).fine==='matto').map(m=>m.u):(q.s[L.j]||'').split('|')).filter(u=>L.p.leg.some(m=>m.u===u)).map(u=>M.dopo(L.fen,u).san).join(' oppure ');
    return[`Lezione «${L.l.t}», capitolo «${L.l.cap}».`,'Testo dell’esercizio: '+q.x,'Muove il '+(L.p.w?'bianco':'nero')+'.',...pezziTesto(L.fen),...(s?['Soluzione: '+s]:[]),...(q.q?['Risposta giusta: '+q.q.find(x=>x[1])[0]+'. '+q.q.find(x=>x[1])[2]]:[]),...(L.fatto?['L’esercizio è già risolto. '+(q.ok||'')]:[])].join('\n')}};

const qui=()=>L?LEZ:Z?PRO:K?COO:O?APE:Gg?GIG:null;
F.impara={pagina:()=>!qui(),chiudi(){dentro='';chiudiI()},entra(){dentro=''},ora:()=>qui().ora(),girata:()=>qui().girata(),ultima:()=>qui().ultima(),mosse:p=>qui().mosse(p),puoi:()=>qui().puoi(),muovi:u=>qui().muovi(u),stelle:()=>qui().stelle?qui().stelle():[],tocco:i=>qui().tocco?qui().tocco(i):false,bloccato:t=>qui().bloccato(t),
  testa:()=>qui().testa(),piede:()=>qui().piede?qui().piede():stato('Il maestro'),barra:()=>qui().barra(),quadro:()=>null,spunti:()=>qui().spunti(),riserbo:()=>' Se l’esercizio non è ancora risolto non rivelare la soluzione, a meno che la domanda la chieda in modo esplicito: dai un indizio.',fenProva:()=>qui().fen(),fatti:()=>qui().fatti(),
  elenco:()=>dentro==='lezioni'?pagLezioni():dentro==='aperture'?pagAperture():/^fam:/.test(dentro)&&LB.stato==='si'?pagFamiglia(LB.fam[dentro.slice(4)]):dentro==='problemi'?pagProblemi():dentro==='corsa'?pagCorsa():dentro==='coordinate'?pagCoord():/^chi:/.test(dentro)?pagChi(dentro.slice(4)):/^ori:/.test(dentro)?pagOri(dentro.slice(4)):pagImparaG(),
  conBarra:()=>!!qui().conBarra&&qui().conBarra(),val:()=>qui().val?qui().val():null};
let dentro='';const entraIn=d=>{if(d!=='aperture'||!/^fam/.test(dentro))cercato='';dentro=d;tutto();scorri(0,0)};
// negli elenchi e nelle finestre i pezzi sono sempre quelli incisi: fanno parte delle pagine disegnate, non della scacchiera
const tassello=(x,s)=>{const k=el('span','tassello'+(s?' s':''));k.dataset.pezzi='incisi';if(ICO[x])k.innerHTML=svg(x);else k.append(pezzo(x));return k};
const rigaI=(ic,t,d,x,f,s)=>{const b=bott(null,f,'riga'),q=el('span');q.append(el('b','',t),el('small','',d));b.append(tassello(ic,s),q);if(x)b.append(el('em',/fatta|a memoria/.test(x)?'fatta':'',x));return b};
// la lezione da cui ripartire: quella che serve dopo l'ultima partita, altrimenti la prossima del corso
function prossimaLez(){const g=[...ARCH.values()].filter(g=>g.nv>=3&&g.mode!=='0').sort((a,b)=>b.d<a.d?-1:1)[0],id=g&&(g.lez||[]).find(id=>lezione(id)&&!prog.fatte[id]);if(id){const ko=Object.keys(g.note||{}).map(Number).filter(n=>(n%2===0)===(g.me==='w')&&MALE.test(g.note[n].v)).sort((a,b)=>g.note[b].l-g.note[a].l)[0];return{l:lezione(id),da:ko==null?null:[M.partita(INIZIO,g.mosse)[ko+1].fen,g.note[ko].r?[g.note[ko].r]:[],g.note[ko].r?[]:[g.mosse[ko].slice(2,4)]],x:`Te la consiglio dopo la partita contro ${chiE(g,g.me!=='w')}.`+(ko==null?'':` Il momento più caro, alla mossa ${1+(ko>>1)}: ${g.note[ko].x[0].toLowerCase()+g.note[ko].x.slice(1)}`)}}
  const l=TUTTE.find(l=>!prog.fatte[l.id])||TUTTE[0],n=TUTTE.filter(l=>prog.fatte[l.id]).length;return{l,x:n>=TUTTE.length?'Hai finito tutte le lezioni. Da qui puoi ripassare.':n?`${n} lezioni fatte su ${TUTTE.length}. Si riparte da qui.`:'Si parte da qui, con calma. Se sai già muovere i pezzi, vai alle lezioni e comincia da «Contare i pezzi».'}}
// i modi di allenarsi: nome, che cosa si fa, a che punto sei
const fatte_=(n,tot,una,tante)=>`${n} ${n===1?una:tante} su ${tot}`;
function modi(){const n=TUTTE.filter(l=>prog.fatte[l.id]).length,a=STUDIO.filter(s=>prog.studi[s.id]).length,e=miei().length,c=Math.max(0,...Object.values(prog.coord));return[
  ['lezioni','Tutte le lezioni','Dai pezzi ai finali, con calma',n?fatte_(n,TUTTE.length,'fatta','fatte'):TUTTE.length+' lezioni',()=>entraIn('lezioni')],
  ['problemi','Problemi','Per tema, per difficoltà, o su misura',daRif().length>4?daRif().length+' da rifare':prog.risolti?`${prog.risolti} risolt${prog.risolti===1?'o':'i'}, livello ${prog.pr}`:QUANTIP+' problemi',()=>entraIn('problemi')],
  ['aperture','Aperture','Come sono nate, e come si giocano',daRip().length?daRip().length+' da ripassare':a?fatte_(a,STUDIO.length,'vista','viste'):QUANTE+' aperture',()=>entraIn('aperture')],
  ['errori','I tuoi errori','Le mosse sbagliate, da rifare',e?e+' da ripassare':'Nessuno, per ora',()=>apriProb('miei')],
  ['corsa','Corsa a tempo','Quanti ne risolvi prima di tre errori',Math.max(recordC(3),recordC(5),recordC(0))?'Record: '+Math.max(recordC(3),recordC(5),recordC(0)):'',()=>entraIn('corsa')],
  ['coordinate','Coordinate','Le case e i salti del cavallo, a colpo d’occhio',c?'Record: '+c:'',()=>entraIn('coordinate')],
  ['libera','Scacchiera libera','Muovi tutti e due i colori e il motore ti segue','',()=>{chiudiI();apriAnalisi({id:'libera',mosse:[],me:'w',mode:'0'},{libera:true})}]]}
function pagLezioni(){const n=TUTTE.filter(l=>prog.fatte[l.id]).length,pr=TUTTE.find(l=>!prog.fatte[l.id]),cap=pr?pr.cap:'',f=el('div','foglio');f.append(Object.assign(el('div','sez')));f.firstChild.append(el('p','',n?`${n} fatte su ${TUTTE.length}.`:'Se sai già muovere i pezzi, parti da «Contare i pezzi».'));
  for(const x of CORSO){const d=document.createElement('details'),s=document.createElement('summary'),k=x.l.filter(y=>prog.fatte[y.id]).length,q=el('div','sez');d.open=aperti.has(x.c)||(!aperti.size&&x.c===cap);d.ontoggle=()=>{d.open?aperti.add(x.c):aperti.delete(x.c);velo()};s.append(el('h2','',x.c),el('span','',`${k} di ${x.l.length}`));d.append(s);x.l.forEach((y,i)=>d.append(rigaI(y.g,y.t,y.p.length===1?'Un esercizio':y.p.length+' esercizi',prog.fatte[y.id]?'fatta':'',()=>apri(y.id),i%2)));q.append(d);f.append(q)}return[testaP('Lezioni',()=>entraIn('')),f]}
const aperti=new Set();
