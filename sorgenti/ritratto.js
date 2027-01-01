// ---------- solo nella versione per GitHub: che cosa dicono le partite di chi gioca. Il registro, i numeri del Profilo, e il ritratto che ne fa il maestro
// L'archivio tiene solo le ultime 25 partite; il registro tiene una riga per ognuna, anche dopo: [quando in minuti, bianco, avversario, 2 vinta 1 patta 0 persa, mezze mosse, precisione x10, apertura, come si è giocato, quanto era analizzata, le imprese riuscite (traguardi.js), e poi la lettura per la scheda (scheda.js)]
// Viaggia nello zaino (account.js): due copie si uniscono riga per riga, e resta la più analizzata
const Segnate=cassetto('registro')||{},valeT=g=>g.mode!=='0'&&!g.bozza&&!!g.ris&&g.mosse.length>=4&&(g.me==='w'||g.me==='b');
// come si è giocato, in numeri piccoli, sempre dal lato di chi usa l'app: a che mossa ha arroccato, ha mosso la donna, sono sparite le donne (0 mai); scacchi dati, catture, matto; quante mosse con ogni pezzo; pezzi leggeri usciti entro la decima;
// la precisione in apertura, a metà e nel finale (0 non si sa); errori, occasioni mancate, mosse belle; 2 una partita rimessa in piedi, 1 una sfuggita di mano; quanti di quegli errori erano gravi. Una cosa nuova va in fondo: le righe già scritte non si spostano
const STT='ar qu dq sc ca mt n b r q k le f1 f2 f3 er mi be ri gr'.split(' ');
function stileT(g,pp){const w=g.me==='w',s=Object.fromEntries(STT.map(k=>[k,0])),usciti=new Set,peso=p=>p.b.reduce((a,x)=>a+(x&&PUNTI[x.toLowerCase()]>1?PUNTI[x.toLowerCase()]:0),0);
  for(let i=w?0:1;i<g.mosse.length;i+=2){const a=pp[i],u=g.mosse[i],k=a.b[ic(u)].toLowerCase(),m=1+(i>>1);if(k==='k'&&Math.abs(u.charCodeAt(0)-u.charCodeAt(2))===2)s.ar=m;if(k==='q'&&!s.qu)s.qu=m;if(k!=='p')s[k]++;if(pp[i+1].sc)s.sc++;if(a.b[ic(u.slice(2))]||k==='p'&&u[0]!==u[2])s.ca++;if(m<=10&&/[nb]/.test(k)&&/[18]/.test(u[1]))usciti.add(u.slice(0,2));
    const v=(g.rip&&g.rip[i]||(g.note||{})[i]||{}).v;if(/^(errore|grave)$/.test(v)){s.er++;if(v==='grave')s.gr++}else if(v==='mancata')s.mi++;else if(/^(geniale|ottima)$/.test(v))s.be++}
  const d=pp.findIndex(p=>!p.b.includes('q')&&!p.b.includes('Q')),fin=pp.findIndex((p,i)=>i>=20&&peso(p)<=26),f=fin<0?g.mosse.length:fin,r=risultato(g);s.dq=d<0?0:1+(d>>1);s.le=usciti.size;s.mt=pp[pp.length-1].fine==='matto'&&r==='1'?1:0;
  if(g.val&&g.val.length>g.mosse.length){const q=(a,b)=>{const n=Math.floor((Math.min(b,g.mosse.length)-a)/2);return n<4?0:Math.round(precisione(valPrima(g,g.val,w),w,a,b)||0)},mie=g.val.slice(10).map(v=>50+(w?1:-1)*v/2);s.f1=q(0,20);s.f2=q(20,f);s.f3=q(f,999);if(mie.length)s.ri=r!=='0'&&Math.min(...mie)<=15?2:r!=='1'&&Math.max(...mie)>=88?1:0}
  return s}
// quanto era analizzata: il numero delle note, e mille se c'era la precisione. Le decine di migliaia dicono com'è fatta la riga: se cambia si alzano, e le partite che ci sono ancora si rileggono
const firmaT=g=>10000+Object.keys(g.note||{}).length+(g.prec?1000:0),perData=()=>Object.entries(Segnate).sort((a,b)=>b[1][0]-a[1][0]);
// il modo di giocare si guarda solo nelle ultime quaranta: delle altre basta com'è andata
function salvaT(){perData().forEach(([id,x],i)=>{if(i>=600)delete Segnate[id];else{if(i>=40)x[7]=0;if(i>=60&&x[10])x.length=10}});cassetto('registro',Segnate)}
function aggiornaT(){let n=0;for(const g of ARCH.values()){if(!valeT(g))continue;const x=Segnate[g.id],k=firmaT(g);if(x&&x[8]>=k)continue;let s=null,i=0;try{const pp=M.partita(INIZIO,g.mosse);if(pp&&g.mosse.length>=10)s=stileT(g,pp);if(pp&&g.mode!=='pgn')i=impreseDi(g,pp,s)}catch(e){console.warn('ritratto',e)}const p=precD(g);n++;
    Segnate[g.id]=[Math.round(Date.parse(g.d)/6e4)||0,g.me==='w'?1:0,g.mode,{1:2,'½':1,0:0}[risultato(g)],g.mosse.length,p==null?0:Math.round(p*10),String(g.ap||'').split(/[:,(]/)[0].trim(),s?STT.map(k=>s[k]):0,k,i,...(x?x.slice(10):[])]}
  if(n)salvaT()}
let traT=0;segnaScheda=()=>{clearTimeout(traT);traT=setTimeout(aggiornaT,2500)};setTimeout(aggiornaT,6000);
const registroZ=()=>Object.fromEntries(perData().slice(0,250).reverse()),unisciT=z=>{for(const k in z||{})if(Array.isArray(z[k])){const a=Segnate[k],b=z[k];if(!a||b[8]>a[8]||b[8]===a[8]&&b[10]&&!a[10])Segnate[k]=b}salvaT()},svuotaT=()=>{for(const k in Segnate)delete Segnate[k];cassetto('registro',null)};
const mieT=()=>perData().map(([id,x])=>({id,t:x[0],k:x[8],w:!!x[1],m:x[2],r:x[3],n:x[4],p:x[5]/10,a:x[6],s:x[7]?Object.fromEntries(STT.map((k,i)=>[k,x[7][i]])):null,L:x[10]&&x[10].length===LET.length?Object.fromEntries(LET.map((k,i)=>[k,x[10][i]])):null}));

// ---------- il ritratto. Ogni frase dice una cosa contata davvero, e si dice solo se il numero si stacca da quello che fa di solito chi gioca a questo livello: il metro viene da 49 partite vere, guardate da tutti e due i lati
// (scacchi ogni venti mosse 1,7, catture 5, errori 2,4; si arrocca sette volte su dieci; la donna esce verso la decima)
const PAROLE='zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove venti ventuno ventidue ventitré ventiquattro venticinque'.split(' '),inP=n=>PAROLE[n]||String(n),unaP=n=>n===1?'una':inP(n),media=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,mezzo=a=>[...a].sort((x,y)=>x-y)[a.length>>1]||0;
function ritrattoT(L,vizio){const G=L.filter(x=>x.s).slice(0,25),N=G.length;if(N<3)return null;
  const mosse=x=>Math.ceil(x.n/2),viste=G.filter(x=>x.s.f1),V=viste.length,ogni20=(k,Q=G)=>media(Q.map(x=>x.s[k]/mosse(x)*20)),somma=k=>G.reduce((a,x)=>a+x.s[k],0),con=f=>G.filter(f).length,suN=(n,t='partite')=>n===N?`in tutte le ultime ${inP(N)} ${t}`:`in ${unaP(n)} ${n===1?'partita':t} su ${inP(N)}`;
  const scacchi=ogni20('sc'),cat=ogni20('ca'),lunghe=Math.round(media(G.map(mosse))),arr=con(x=>x.s.ar),arM=mezzo(G.filter(x=>x.s.ar).map(x=>x.s.ar)),quM=mezzo(G.filter(x=>x.s.qu).map(x=>x.s.qu)),via=con(x=>x.s.dq&&x.s.dq<=20),vinte=con(x=>x.r===2),matti=somma('mt'),su=viste.filter(x=>x.s.ri===2).length,giu=viste.filter(x=>x.s.ri===1).length,err=V?ogni20('er',viste):2.4,manc=V?media(viste.map(x=>x.s.mi)):.44;
  // che cosa riesce meglio e peggio lo dice la scheda (scheda.js), che conta le occasioni. I finali no: su poche partite la precisione nel finale non distingue nemmeno chi è più forte
  const Sk=schedaL(),{su:alto,giu:basso}=estremiL(Sk);
  // che tipo è: vince il tratto che si stacca di più dal solito, misurato in scarti tipici; se non si stacca niente non si inventa
  const Q_=via/N,S_=Math.round(somma('sc')/N),TIPI_=[
    [su>=2?(su/V-.11)/.09:0,{t:'Mai al tappeto',k:'n'},`Non molli: ${inP(su)} partite le hai rimesse in piedi quando sembravano perse.`],
    [S_>1?(scacchi-1.67)/.6:0,{t:'Sempre all’attacco',k:'q'},`Ti piace attaccare: dai scacco in media ${inP(S_)} volte a partita.`+(matti>=3&&matti>=vinte*.6?' E quando vinci, di solito finisce col matto.':'')],
    [via>=3?(Q_-.16)/.2:0,{t:'Poche storie',k:'b'},`Ti piace semplificare: ${suN(via)} le donne erano già sparite alla mossa venti.`],
    [scacchi<=1.3&&lunghe>=32?((1.67-scacchi)/.6+(lunghe-28)/5)/2+.3:0,{t:'Con calma',k:'r'},`Non hai fretta: attacchi poco, e una tua partita dura in media ${lunghe} mosse.`],
    [V>2&&arr>=N*.8&&err<=2?(arr/N-.68)/.3+(2.4-err)/1.6:0,{t:'Prima il re',k:'k'},`Giochi con prudenza: arrocchi ${suN(arr)}, e di errori grossi ne fai pochi.`],
    [(cat-5)/.7,{t:'Corpo a corpo',k:'n'},`Cerchi lo scontro: in media catturi ${inP(Math.round(somma('ca')/N))} pezzi a partita, più di quanto si faccia di solito.`],
    [N>4&&lunghe<=21?(28-lunghe)/6:0,{t:'Tutto e subito',k:'n'},`Le tue partite durano poco: in media ${inP(lunghe)} mosse, e sono già decise.`],
    [quM&&quM<=6?(10-quM)/4*.9:0,{t:'Donna avanti',k:'q'},`La donna è il tuo pezzo: esce presto, di solito già alla mossa ${inP(quM)}.`]].sort((a,b)=>b[0]-a[0])[0],[T,come]=TIPI_[0]>=.9?TIPI_.slice(1):[{t:'Un po’ di tutto',k:'p'},'Nel tuo gioco c’è un po’ di tutto: non attacchi sempre, non aspetti sempre. È un buon punto di partenza.'];
  // che cosa riesce bene, dalla più netta
  const B=[],D=[],re=T.k==='k',dopo5=viste.slice(0,5),prima5=viste.slice(5,15),sale=dopo5.length===5&&prima5.length>=5?media(dopo5.map(x=>x.p))-media(prima5.map(x=>x.p)):0;
  if(sale>=5)B.push([sale/4,`Nelle ultime cinque partite la tua precisione è salita da ${Math.round(media(prima5.map(x=>x.p)))} a ${Math.round(media(dopo5.map(x=>x.p)))}: stai migliorando, e si vede.`]);
  if(alto)B.push([alto.su/80,DICE_L[alto.k].su(alto,Sk.n)]);
  if(!re&&N>3&&arr>=N*.8)B.push([1.1,`Il re lo metti presto al sicuro: arrocchi ${suN(arr)}, di solito alla mossa ${inP(arM)}.`]);
  if(media(G.map(x=>x.s.le))>=3.4)B.push([1,'Cavalli e alfieri li fai uscire subito, come si deve.']);
  if(!re&&V>3&&err<=1.3&&!alto)B.push([1.4,'Errori grossi ne fai pochi: è la cosa che conta di più.']);
  if(V>4&&manc<=.15&&err>1.3&&!alto)B.push([1.2,'Quando l’altro sbaglia te ne accorgi quasi sempre.']);
  if(T.k!=='q'&&matti>=3)B.push([.9,`Il matto lo sai chiudere: l’hai dato ${inP(matti)} volte nelle ultime ${inP(N)} partite.`]);
  if(!B.length&&vinte>=N*.5)B.push([.1,vinte===N?`E intanto vinci: tutte le ultime ${inP(N)}.`:`E intanto vinci: ${inP(vinte)} partite su ${inP(N)}.`]);
  // e che cosa no
  if(giu>=2&&giu>=V*.16&&!(basso&&basso.k==='va'))D.push([1+giu/2,`Quando hai quasi vinto ti rilassi: ${inP(giu)} volte avevi la partita in mano, e ti è sfuggita.`]);
  if(N>3&&arr<=N*.45)D.push([2,(arr?`Ti dimentichi spesso dell’arrocco: l’hai fatto ${suN(arr)}.`:`Nelle ultime ${inP(N)} partite non hai mai arroccato.`)+' È la prima cosa che cambierei.']);
  if(basso)D.push([-basso.su/70,DICE_L[basso.k].giu(basso,Sk.n)]);
  // di questi due si parla solo se non c'è già un errore che torna (vizioR), che dice la stessa cosa e meglio
  if(!vizio&&!basso&&V>3&&manc>=.8)D.push([1.3+manc/3,'Ogni tanto l’altro ti fa un regalo, e tu passi oltre: prima di muovere guarda sempre che cosa ha lasciato.']);
  if(!vizio&&!basso&&V>3&&err>=3.2)D.push([err/2.2,'Lasci ancora qualche pezzo per strada: prima di muovere conta chi attacca e chi difende.']);
  if(T.t!=='Donna avanti'&&quM&&quM<=4)D.push([1.2,'La donna la fai uscire molto presto: da sola la inseguono, e intanto gli altri pezzi restano a casa.']);
  const scegli1=a=>(a.sort((x,y)=>y[0]-x[0])[0]||[])[1];
  // una curiosità: il pezzo che si muove più volentieri, contro quello che fanno tutti
  const tot=somma('n')+somma('b')+somma('r')+somma('q')+somma('k')||1,[pk,pr]=[['n',25.2],['b',24.1],['r',18.5],['q',19.2]].map(([k,m])=>[k,100*somma(k)/tot/m]).sort((a,b)=>b[1]-a[1])[0],pezzo_=pr>=1.3&&pk!==T.k?`Il pezzo che muovi più volentieri è ${{n:'il cavallo',b:'l’alfiere',r:'la torre',q:'la donna'}[pk]}.`:'';
  return{...T,n:N,x:[come,Sk.v&&Sk.n>=8?Sk.L0<300?'In tutto giochi come chi ha meno di 300 punti: è l’inizio, e si sale in fretta.':`In tutto giochi come chi ha ${Sk.L0} punti.`:'',scegli1(B),pezzo_,scegli1(D)].filter(Boolean)}}

// ---------- le parti della pagina. Dove i numeri sono pochi si dice, invece di mostrare un grafico vuoto
const titT=(t,...x)=>{const d=el('div','modulo');d.append(el('h2','',t),...x.filter(Boolean));return d},Ritr={parla:false},vaiImpara=d=>{vaiA('impara');entraIn(d)};
function sezMaestroT(L){const v=vizioR(),R=ritrattoT(L,!!v),c=el('section','ritratto_ carta'),t=el('div'),z=el('div','tasti'),l=v&&v.l.map(lezione).find(Boolean),n=L.filter(x=>x.s).length,passo_=v?`C’è un errore che torna: ${v.t}. È successo ${inP(v.n)} volte nelle ultime ${inP(v.su)} partite. ${Mai(v.x)}`:'';t.append(el('small','','Il maestro su di te'),el('h2','',R?R.t:n?'Primi passi':'Piacere'));c.append(t,figura({k:R?R.k:'p',w:true}));
  const righe=R?R.x:[n?`${n===1?'Ancora due partite':'Ancora una partita'}, e ti dico che cosa ho visto: come attacchi, dove sbagli, che cosa ti riesce bene.`:'Gioca tre partite, e ti dico che cosa ho visto: come attacchi, dove sbagli, che cosa ti riesce bene.'];c.append(el('p','',righe.join(' ')));if(passo_)c.append(el('p','',passo_));
  if(R&&cePer())z.append(bott(Ritr.parla?'Ferma':'Ascolta',async()=>{if(Ritr.parla){zittaVoce();Ritr.parla=false;return tutto()}Ritr.parla=true;tutto();await di([R.t+'.',...righe,passo_].filter(Boolean).join(' '),{forza:true});if(Ritr.parla){Ritr.parla=false;if(ctx==='profilo')tutto()}},'pieno'));
  if(l)z.append(bott('Lezione: '+l.t,()=>{ctx='impara';apri(l.id)},'tenue'));else if(!R)z.append(bott('Gioca',()=>vaiA('gioca'),'pieno'));if(z.childElementCount)c.append(z);return c}
// le ultime venti: l'altezza è la precisione, il colore com'è finita
const COM_T={2:['v','vinta'],1:['x','patta'],0:['p','persa']},conT_=x=>x.m==='amico'?'una persona':AVV[x.m]||'un avversario';
function sezAndamentoT(L){const U=L.filter(x=>x.m!=='pgn').slice(0,20);if(U.length<5)return[];const d=el('div','barre'),g=el('p','nota_ legenda');for(const x of[...U].reverse()){const a=ARCH.get(x.id),b=el(a?'button':'span',COM_T[x.r][0]);b.style.height=(x.p?Math.max(12,Math.min(100,(x.p-30)/.66)):7).toFixed(1)+'%';if(a){b.type='button';b.onclick=()=>apriAnalisi(a,{tab:'riepilogo'});b.setAttribute('aria-label',`${Mai(COM_T[x.r][1])} contro ${conT_(x)}${x.p?', precisione '+conV(x.p):''}`)}d.append(b)}
  for(const[c,t]of[['v','vinta'],['x','patta'],['p','persa']])if(U.some(x=>COM_T[x.r][0]===c)){const s=el('span','',t);s.prepend(el('i',c));g.append(s)}
  let m=0,q=0;for(const x of[...L].reverse())if(x.m!=='pgn'){q=x.r===2?q+1:0;m=Math.max(m,q)}const P_=U.filter(x=>x.p),serie=q>1&&q===m?`Hai vinto le ultime ${inP(q)}: è la tua serie più lunga.`:m>1?`La serie più lunga è di ${inP(m)} vittorie di fila.`+(q>1?` Adesso sei a ${inP(q)}.`:''):'';
  return[titT(`Le ultime ${U.length} partite`,el('p','',P_.length?'Più la colonna è alta, più hai giocato con precisione.'+(P_.length<U.length?' Quelle basse non le abbiamo ancora riguardate.':''):'Le colonne crescono quando riguardiamo una partita insieme: l’altezza è la tua precisione.'),d,g,serie&&el('p','nota_',serie))]}
function sezRisultatiT(L){const V=L.filter(x=>x.m!=='pgn');if(V.length<2)return[];const r=[],lato=(w,t)=>{const G=V.filter(x=>x.w===w);if(!G.length)return null;const d=el('div','lato_'),s=el('span'),b=el('span','striscia_'),v=G.filter(x=>x.r===2).length,x=G.filter(x=>x.r===1).length,k=el('span','pz '+(w?'w':'b')+'k');k.setAttribute('aria-hidden','true');for(const[c,n]of[['v',v],['x',x],['p',G.length-v-x]])if(n){const i=el('i',c);i.style.flexGrow=n;b.append(i)}s.append(el('b','',t),el('small','',`${v} vint${v===1?'a':'e'} su ${G.length}`+(x?`, ${x} patt${x===1?'a':'e'}`:'')),b);d.append(k,s);return d},C_={};
  const due=el('div','lati_');due.dataset.pezzi='incisi';due.append(...[lato(true,'Col bianco'),lato(false,'Col nero')].filter(Boolean));r.push(due);for(const x of V){const k=x.m;(C_[k]=C_[k]||[0,0])[0]++;if(x.r===2)C_[k][1]++}const K_=Object.entries(C_).sort((a,b)=>b[1][0]-a[1][0]).slice(0,5);
  if(K_.length>1){const q=el('div','contro_');for(const[k,[n,v]]of K_){const z=el('div');z.append(el('span','',k==='amico'?'Persone, a distanza':AVV[k]||'Altri'),el('b','',`${v} su ${n}`));q.append(z)}r.push(el('p','nota_','Quante ne vinci, contro chi:'),q)}
  const B=[...ARCH.values()].filter(g=>vale(g)&&risultato(g)==='1'&&g.mosse.length>=20&&precD(g)!=null).sort((a,b)=>precD(b)-precD(a))[0],M_=[titT('Come vanno le partite',...r)];
  if(B){const b=titoloDi(B),x=bott(null,()=>apriAnalisi(B,{tab:'riepilogo'}),'partita'),k=el('span','quadretto carta'),t=el('span','dati'),s=el('small'),f=el('div','archivio bella_');k.append(figura(b));s.append(el('b','',conV(precD(B))+' di precisione'),', '+quando(B.d));t.append(el('span','tp',b.t),el('span','contro',contro(B)),s);x.append(k,t);f.append(x);M_.push(titT('La tua partita più bella'),f)}return M_}
// quelle che si giocano di più, col bianco e col nero. I nomi vengono dal catalogo, che si scarica la prima volta che serve
function sezApertureT(){if(![...ARCH.values()].some(valeT))return[];if(LB.stato!=='si'){if(LB.stato!=='no')catalogo().then(()=>{if(ctx==='profilo')tutto()});return[]}
  const T_=leTue(),due=[['w','Col bianco'],['b','Col nero']].map(([c,t])=>[t,T_.map(x=>({r:x.r,G:x.G.filter(g=>g.me===c)})).filter(x=>x.G.length).sort((a,b)=>b.G.length-a.G.length).slice(0,2)]).filter(x=>x[1].length);if(!due.length)return[];const d=el('div','aperte_');for(const[t,X]of due){d.append(el('p','nota_',t));for(const x of X){const b=bott(null,()=>{vaiA('impara');apriRiga(x.r)},'riga_');b.append(el('b','',nomeR(x.r)),el('small','',comeVa(x.G)));b.insertAdjacentHTML('beforeend',svg('giu'));d.append(b)}}return[titT('Le tue aperture',d)]}
// a che punto si è in Impara
function sezPercorsoT(){const f=el('div','foglio'),z=el('div','sez strada_'),q=(t,n,tot,x,vai)=>{const b=bott(null,vai,'riga_'),s=el('span'),l=el('span','striscia_');s.append(el('b','',t),el('small','',x||`${n} su ${tot}`));if(tot){const i=el('i','v');i.style.width=Math.min(100,100*n/tot)+'%';l.append(i);s.append(l)}b.append(s);b.insertAdjacentHTML('beforeend',svg('giu'));z.append(b)},raccontate=[...ORIGINI,...VARIANTI],dal=Io.dal&&new Date(Io.dal);
  z.append(el('h2','','Il tuo percorso'));q('Lezioni',TUTTE.filter(l=>prog.fatte[l.id]).length,TUTTE.length,'',()=>vaiImpara('lezioni'));q('Problemi risolti',0,0,prog.risolti?`${prog.risolti}, livello ${prog.pr}`:'Nessuno, per ora',()=>vaiImpara('problemi'));q('Storie di '+SERIE,STORIE.filter(s=>F65()[s.id]).length,STORIE.length,'',()=>{casa=true;vaiImpara('')});q('Aperture raccontate',raccontate.filter(s=>prog.studi[s.id]).length,raccontate.length,'',()=>vaiImpara('aperture'));
  if(dal&&!isNaN(dal))z.append(el('p','nota_','Giochi qui da '+dal.toLocaleDateString('it',{month:'long',year:'numeric'})+'.'));f.append(z);return[f]}
