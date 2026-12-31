
// ---------- la scacchiera
const celle=[];for(let v=0;v<64;v++){const e=el('button','q');e.type='button';e.onclick=()=>tocca(F[ctx].girata()?63-v:v);$('bd').append(e);celle.push(e)}
const pezzo=x=>{const w=x===x.toUpperCase(),k=x.toLowerCase(),s=el('i','pz '+(w?'w':'b')+k);s.dataset.g=G[k]+V;s.setAttribute('aria-hidden','true');return s};
// la stellina si accende come un'insegna: un tremolio, poi luce ferma
let neonK='';const accendiNeon=(e,dopo)=>e.animate&&e.animate([{opacity:0,filter:'brightness(.6)'},{opacity:1,filter:'brightness(1.8)',offset:.24},{opacity:.4,filter:'brightness(.7)',offset:.42},{opacity:1,filter:'brightness(1.5)',offset:.64},{opacity:1,filter:'none'}],{duration:520,delay:dopo,easing:'linear',fill:'backwards'});
// la mossa da confermare: sulla scacchiera si vede già, ma parte solo col tasto. Se intanto la posizione cambia, o si guarda altro, non c'è più
let sospesa=null,giaVista='';
function proponi(u){const f=F[ctx],p=f.ora();if(!f.conferma||!f.conferma())return f.muovi(u);sospesa={c:ctx,da:p.fen,u,p:M.partita(p.fen,[u])[1]};tutto(true)}
function confermaS(){const q=sospesa;sospesa=null;if(!q)return;giaVista=q.u;F[ctx].muovi(q.u);giaVista=''}
const annullaS=()=>{sospesa=null;tutto()},scadutaS=()=>{const f=F[ctx];if(sospesa&&(sospesa.c!==ctx||f.pagina()||!f.puoi()||f.ora().fen!==sospesa.da))sospesa=null},domandaS=()=>'Confermi '+sospesa.p.san+'?';
function disegna(anima){const f=F[ctx],p=sospesa?sospesa.p:f.ora(),g=f.girata(),tg=sel<0?[]:f.mosse(p).filter(m=>m.f===sel),u=sospesa?sospesa.u:f.ultima(),da=u?ic(u):-1,a=u?ic(u.slice(2)):-1,st=f.stelle?f.stelle():[],{segni,frecce}=sospesa?{segni:[],frecce:[]}:X();
  celle.forEach((e,v)=>{const i=g?63-v:v,x=p.b[i],m=tg.find(m=>m.t===i),s=st.includes(nc(i));
    e.className='q '+(((i>>3)+(i&7))%2?'d':'l')+(i===da||i===a?' last':'')+(segni.includes(nc(i))?' segno':'')+(p.sc&&p.re===i?' chk':'')+(sel===i?' sel':'')+(m?' tg'+(m.c?' cap':''):'');
    const k=x+s+g+v;if(e.dataset.k!==k){e.dataset.k=k;e.replaceChildren();if(x)e.append(pezzo(x));else if(s)e.append(el('span','stella','★'+V));
      if(v%8===0)e.append(el('span','co r',8-(i>>3)));if(v>55)e.append(el('span','co f','abcdefgh'[i&7]));e.setAttribute('aria-label',nc(i)+(x?', '+ART[x.toLowerCase()].replace(/^(il |la |l')/,'')+(x===x.toUpperCase()?' bianco':' nero'):''))}});
  if(anima&&u&&u!==giaVista&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const va=g?63-a:a,vd=g?63-da:da,s=celle[va].querySelector('.pz'),w=celle[0].getBoundingClientRect().width;
    if(s&&s.animate){celle[va].style.zIndex=2;s.animate([{transform:`translate(${((vd&7)-(va&7))*w}px,${((vd>>3)-(va>>3))*w}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.3,.1,.2,1)'}).onfinish=()=>celle[va].style.zIndex=''}}
  luciSegui(frecce,p,g);
  const b=!sospesa&&f.bollo&&f.bollo(),B=$('bollo'),kb=b?p.fen+b.v:'';$('bd').classList.toggle('sbaglio',!!b&&MALE.test(b.v));B.hidden=!b;if(b){const i=ic(b.c),v=g?63-i:i;B.textContent=TIPI[b.v][0];B.style.setProperty('--cc',TIPI[b.v][2]);B.dataset.v=/geniale|ottima/.test(b.v)?'bella':VERSO(b.v);B.dataset.t=b.v;B.style.left=Math.min(96,((v&7)+1)*12.5)+'%';B.style.top=Math.max(3.4,(v>>3)*12.5)+'%'}
  if(kb!==neonK){neonK=kb;if(b&&b.v==='migliore'&&!calma())accendiNeon(B,anima?190:0)}
  const e=f.val&&f.val(),q=$('valuta'),viva=!!(f.conBarra&&f.conBarra());q.classList.toggle('viva',viva);if(viva&&e)q.firstChild.style.width=50+e.p*50+'%'}
// ---------- le luci: al posto delle frecce le case si accendono una dopo l'altra, dal pezzo fino a quella d'arrivo, che resta accesa
// oro le mosse di chi gioca, rosso quelle dell'avversario. Quando il maestro parla, ogni strada si accende mentre lui la nomina
const Luci={k:'',F:[],tm:[],vive:[],oro:null,g:false,giri:0,attesa:0,conto:0},CASE=/((?:[CATDR][a-h]?[1-8]?x?|[a-h]x)?[a-h][1-8](?![0-9a-z])[+#]?)/g;
const calma=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// le case attraversate: dritte per tutti, a elle per il cavallo
function percorso(u){const a=ic(u.slice(0,2)),b=ic(u.slice(2,4)),dx=(b&7)-(a&7),dy=(b>>3)-(a>>3),ax=Math.abs(dx),ay=Math.abs(dy),sx=Math.sign(dx),sy=Math.sign(dy);if(a===b)return[a];
  if(ax*ay===2)return ay>ax?[a,a+sy*8,a+sy*16,b]:[a,a+sx,a+sx*2,b];if(dx&&dy&&ax!==ay)return[a,b];return Array.from({length:Math.max(ax,ay)+1},(_,i)=>a+i*(sy*8+sx))}
// di chi è la mossa, visto da chi gioca. In due, o senza sapere chi è chi, resta il colore di chi la propone
function tintaL(u,t,w){if(t==='az')return t;const me=ctx==='gioca'?(S.mode==='0'?'':S.me):ctx==='analisi'?(!A||A.g.mode==='0'||A.libera?'':A.g.me):F.impara.girata()?'b':'w';if(!me)return t||'si';
  if(w==null){const p=F[ctx].ora(),x=p.b[ic(u)];w=x?x===x.toUpperCase():!p.w}return w===(me==='w')?'si':'no'}
const lume=(i,c)=>{const v=Luci.g?63-i:i,e=el('i','lu '+c);e.style.left=(v&7)*12.5+'%';e.style.top=(v>>3)*12.5+'%';$('luci').append(e);return e},adesso=e=>+getComputedStyle(e).opacity;
const verso_=(e,o,ms=280)=>e.animate([{opacity:adesso(e)},{opacity:o}],{duration:ms,fill:'forwards',easing:'ease-out'}),abbassa=x=>{if(x.bassa)return;x.bassa=true;verso_(x.meta,.4);verso_(x.da,0)},alza=x=>{x.bassa=false;verso_(x.meta,1);verso_(x.da,.36)},spegniVia=x=>{Luci.vive=Luci.vive.filter(y=>y!==x);for(const e of[x.meta,x.da])verso_(e,0,420).onfinish=()=>e.remove()};
// una strada: passo è il tempo di una casa; con sola le altre si abbassano, tranne quelle che contano davvero. Risponde quanto ci mette
function scia(u,t,{passo=125,sola=true}={}){const via=percorso(u),n=via.length-1,ferma=calma(),gia=Luci.vive.find(x=>x.u===u);if(sola)for(const x of Luci.vive)if(x!==gia&&!Luci.F.some(f=>f[0]===x.u))abbassa(x);
  if(!ferma)via.slice(1,-1).forEach((i,k)=>{const e=lume(i,t);e.animate([{opacity:0},{opacity:1,offset:.2},{opacity:.9,offset:.42},{opacity:0}],{delay:(k+1)*passo,duration:passo*2.6+460,easing:'ease-out'}).onfinish=()=>e.remove()});
  const dopo=ferma?0:n*passo;
  if(gia){gia.bassa=false;gia.da.animate([{opacity:adesso(gia.da)},{opacity:1,offset:.25},{opacity:.36}],{duration:dopo+720,fill:'forwards',easing:'ease-out'});gia.meta.animate([{opacity:adesso(gia.meta),transform:'none'},{opacity:1,transform:'scale(1.1)',offset:.45},{opacity:1,transform:'none'}],{delay:dopo,duration:460,fill:'forwards',easing:'ease-out'})}
  else{const da=lume(via[0],t),meta=lume(via[n],t+' meta');da.animate([{opacity:0},{opacity:1,offset:.25},{opacity:.36}],{duration:dopo+720,fill:'forwards',easing:'ease-out'});
    meta.animate([{opacity:0,transform:'scale(.55)'},{opacity:1,transform:'scale(1.1)',offset:.5},{opacity:1,transform:'none'}],{delay:dopo,duration:460,fill:'both',easing:'cubic-bezier(.2,.8,.3,1)'});Luci.vive.push({u,t,da,meta})}
  // nell'arrocco si muove anche la torre
  const re=ic(u)%8===4&&/[gc]/.test(u[2])&&u[1]===u[3]&&/k/i.test(F[ctx].ora().b[ic(u)]||'');if(re)scia((u[2]==='g'?'h':'a')+u[1]+(u[2]==='g'?'f':'d')+u[1],t,{passo,sola:false});return dopo+460}
// un pezzo nominato: la sua casa si illumina un attimo
function lampo(c,ms=1200){const x=Luci.vive.find(x=>x.u.slice(2,4)===c&&!x.bassa);if(x)return void x.meta.animate([{transform:'none'},{transform:'scale(1.12)'},{transform:'none'}],{duration:460,easing:'ease-out'});
  const e=lume(ic(c),'eco');e.animate([{opacity:0},{opacity:1,offset:.16},{opacity:.92,offset:.7},{opacity:0}],{duration:ms,easing:'ease-in-out'}).onfinish=()=>e.remove()}
const fraPoco=(f,ms)=>Luci.tm.push(setTimeout(f,ms)),luciZitte=()=>{Luci.tm.forEach(clearTimeout);Luci.tm=[]};
function luciSpegni(){luciZitte();if(Luci.oro)clearInterval(Luci.oro.giro);Luci.oro=null;Luci.vive=[];Luci.giri=0;$('luci').replaceChildren()}
// le mosse che contano, una dopo l'altra; se nessuno parla la strada si ripete ancora un paio di volte
function luciGiro(){let t=0;for(const[u,k]of Luci.F){fraPoco(()=>scia(u,tintaL(u,k),{sola:false}),t);t+=percorso(u).length*125+430}if(Luci.F.length&&Luci.giri<2&&!calma()){Luci.giri++;fraPoco(()=>{if(!Luci.oro)luciGiro()},t+3800)}}
// a ogni disegno: se è cambiata la posizione, il testo o le mosse da mostrare, si ricomincia
function luciSegui(M_,p,g){const N=X().N,k=[ctx,p.fen,g,M_.join(),N.x||''].join('|');if(k===Luci.k)return;Luci.k=k;Luci.g=g;luciSpegni();Luci.F=M_;if(M_.length||(N.gesti||[]).length)fraPoco(luciLeggi,300)}
// la posizione cambia a metà di un racconto: le case si spengono, il discorso no
function luciPassa(){$('luci').replaceChildren();Luci.vive=[];Luci.k=[ctx,F[ctx].ora().fen,F[ctx].girata(),X().frecce.join(),X().N.x||''].join('|')}
// nessuna voce: le strade seguono chi legge. Se la voce sta per partire la si aspetta
function luciLeggi(){if(Luci.oro)return;if(Reg.on&&Reg.modo!=='muto'||performance.now()<Luci.attesa)return void fraPoco(luciLeggi,300);const t=X().N.x||'';if(ctx!=='impara'&&cueDi(t).some(q=>q.u))luciVoce(t,{ms:700+t.length*46,legge:true});else luciGiro()}
// le mosse e le case nominate in un testo, in ordine. La mossa si riconosce dalla frase lasciata dal racconto, poi dalla notazione, poi dalla casa d'arrivo
const sanU=s=>{const z=s.replace(/[+#]/g,''),L=[F[ctx].ora()];if(ctx==='analisi'&&A&&A.i&&!A.ramo&&!A.prova&&!A.libera)L.push(A.pp[A.i-1]);for(const p of L)for(const m of p.leg||[])if(M.dopo(p.fen,m.u).san.replace(/[+#]/g,'')===z)return{u:m.u,w:p.w};return null},NOMI_L={pedone:'p',cavallo:'n',alfiere:'b',torre:'r',donna:'q',re:'k'};
function cueDi(t){const N=X().N,G=N.gesti||[],p=F[ctx].ora(),low=tip(t).toLowerCase(),o=[],libero=(i,j)=>!o.some(q=>i<q.j&&j>q.i),ult=F[ctx].ultima(),metti=(i,j,u,w)=>o.push(u===ult?{i,j,c:u.slice(2,4)}:{i,j,u,w});
  for(const z of G.filter(z=>z.s).sort((a,b)=>b.s.length-a.s.length)){const s=z.s.toLowerCase();for(let i=-1;(i=low.indexOf(s,i+1))>=0;){const j=i+s.length;if(!libero(i,j)||/[\p{L}\d]/u.test(low[j]||'')||/\p{L}/u.test(low[i-1]||''))continue;if(z.u)metti(i,j,z.u,z.w);else{const r=p.b.indexOf(z.re?'K':'k');if(r>=0)o.push({i,j,c:nc(r)})}}}
  const resta=Luci.F.map(f=>f[0]).filter(u=>!o.some(q=>q.u===u)),R=G.filter(z=>z.casa);
  for(const m of tip(t).matchAll(CASE)){const i=m.index,j=i+m[0].length;if(!libero(i,j)||/[\p{L}\d]/u.test(low[i-1]||''))continue;const nudo=m[0].replace(/[+#]/,''),c=nudo.slice(-2);if(nudo.length>2){const z=sanU(nudo);z?metti(i,j,z.u,z.w):o.push({i,j,c});continue}
    const k=resta.findIndex(u=>u.slice(2,4)===c);if(k>=0){metti(i,j,resta.splice(k,1)[0]);continue}
    const chi=(/(pedone|cavallo|alfiere|torre|donna|re)(?: \p{L}+)? in $/u.exec(low.slice(0,i))||[])[1],h=R.findIndex(z=>z.casa===c&&(!chi||NOMI_L[chi]===z.k&&(p.b[ic(c)]||'').toLowerCase()!==z.k));if(h>=0){const z=R.splice(h,1)[0];metti(i,j,z.u,z.w)}else o.push({i,j,c})}
  return o.sort((a,b)=>a.i-b.i)}
// ---------- l'orologio della voce: il testo pesa in lettere e pause, e ogni voce impara da sola quanto è svelta
const pesa=s=>{let p=0;for(const c of s)p+=/[\p{L}\p{N}]/u.test(c)?1:/[,;]/.test(c)?4:/[.:!?…]/.test(c)?7:.5;return p};let passiV=null;
const passoV=k=>((passiV=passiV||ricordi('passi')||{})[k]||(/^tel/.test(k||'')?72:68)),impara=(k,ms,tot)=>{const z=ms/tot;if(!(ms>700&&tot>14&&z>24&&z<220))return;passoV(k);passiV[k]=+(passiV[k]?passiV[k]*.65+z*.35:z).toFixed(1);ricordi('passi',passiV)};
const luciDove=()=>{const O=Luci.oro;return O.fermo?O.u0:O.u0+(performance.now()-O.t0)*O.v},luciAncora=u=>{const O=Luci.oro;O.u0=u;O.t0=performance.now()};
// t è il testo come sta scritto. o.ms la durata, se è nota; o.f la frase della voce scaricata; altrimenti o.chi e o.pace, cioè quale voce e quanto svelta
function luciVoce(t,o={}){luciZitte();if(Luci.oro)clearInterval(Luci.oro.giro);Luci.oro=null;Luci.attesa=0;if(!t||F[ctx].pagina()||ctx==='analisi'&&A&&(A.fin||!A.i)&&!A.ramo&&!A.prova&&!A.libera)return;
  const cue=cueDi(t),dove=i=>pesa(parlato(t.slice(0,i))),tot=pesa(parlato(t))||1,durata=()=>(o.f.fine?o.f.dur:Math.max(o.f.dur,o.f.stima||0))*1000||1,v=o.f?tot/durata()*(o.pace||1):o.ms?tot/o.ms:(o.pace||1)/passoV(o.chi),ev=[];
  for(const q of cue){const a=dove(q.i),b=dove(q.j);
    // la strada arriva in fondo proprio quando la voce dice la casa
    if(q.u){const n=percorso(q.u).length-1,passo=Math.max(90,Math.min(185,(b-a)/v/n));ev.push({p:Math.max(a-1,b-3-passo*n*v),f(){scia(q.u,tintaL(q.u,'si',q.w),{passo});if(!o.legge)segnaTesto(t,q)}})}else if(!o.legge)ev.push({p:b-3,f(){lampo(q.c);segnaTesto(t,q)}})}
  // le mosse che si giocano mentre la voce racconta
  for(const z of X().N.passi||[])ev.push({p:dove(z.i),f:z.f});ev.sort((a,b)=>a.p-b.p);
  // chi legge in silenzio non aspetta: la prima strada parte quasi subito
  Luci.oro={ev,k:0,tot,v,u0:o.legge&&ev[0]?Math.max(0,ev[0].p-250*v):0,t0:performance.now(),fermo:false,id:o.id,f:o.f,durata,pace:o.pace||1,ms:0,um:0,giro:setInterval(luciBatti,45)};if(Luci.F.length&&!cue.some(q=>q.u))luciGiro();luciBatti()}
function luciBatti(){const O=Luci.oro;if(!O||O.fermo)return;if(O.f&&O.f.fine&&!O.giusta){const u=luciDove();O.giusta=true;O.v=O.tot/O.durata()*O.pace;luciAncora(u)}const u=luciDove();while(O.k<O.ev.length&&O.ev[O.k].p<=u)O.ev[O.k++].f();if(u>=O.tot)luciFine()}
// finito il discorso restano accese le mosse che contano: quella da temere e quella giusta. Se non ce ne sono, resta l'ultima nominata
function luciFine(){const O=Luci.oro;if(!O)return;clearInterval(O.giro);Luci.oro=null;if(!Luci.F.length)return;let t=0;for(const[u,k]of Luci.F){const x=Luci.vive.find(x=>x.u===u);if(x)alza(x);else{fraPoco(()=>scia(u,tintaL(u,k),{sola:false}),t);t+=percorso(u).length*125+300}}for(const x of[...Luci.vive])if(!Luci.F.some(f=>f[0]===x.u))spegniVia(x)}
function luciPausa(f){const O=Luci.oro;if(!O||O.fermo===f)return;if(f){O.u0=luciDove();O.fermo=true}else{O.t0=performance.now();O.fermo=false}}
// mentre la voce dice una casa, si accende anche nel testo
function segnaTesto(t,q){const e=document.querySelector('#mtesto .dx'),x=X().N.x||'',da=t.indexOf(x);if(!e||!x||da<0||q.i<da)return;const n=[...tip(x).slice(0,q.j-da).matchAll(CASE)].length-1,s=e.querySelectorAll('.casa')[n];if(!s)return;s.classList.add('on');setTimeout(()=>s.classList.remove('on'),1300)}
// toccare una casa nel testo rifà vedere la strada
function luciTocca(t,i,c){const q=cueDi(t).find(q=>i>=q.i&&i<q.j);luciZitte();if(!q||!q.u)return lampo(c,2600);const ms=scia(q.u,tintaL(q.u,'si',q.w));fraPoco(()=>{if(!Luci.oro&&Luci.F.length)for(const x of[...Luci.vive])Luci.F.some(f=>f[0]===x.u)?alza(x):spegniVia(x)},ms+2600)}
// i pezzi presi da una parte, col vantaggio
function presi(w,p){const c=el('span','presi'),ini={p:8,n:2,b:2,r:2,q:1};let pt=0;for(const k of'qrbnp'){const h=x=>p.b.filter(y=>y===x).length,suo=w?k:k.toUpperCase(),mio=w?k.toUpperCase():k;pt+=(h(mio)-h(suo))*PUNTI[k];for(let i=h(suo);i<ini[k];i++)c.append(pezzo(suo))}if(pt>0)c.append(el('em','','+'+pt));return c}
// la riga del maestro: dice a chi tocca, e toccandola si riascolta
const ascolta=()=>{if(staParlando||preparo){if(Reg.on)regiaPausa();else zittaVoce();return}di(testoN(),{forza:true})};
const titN=N=>N.tit||(N.v&&TIPI[N.v]?TIPI[N.v][1]:'');
function stato(t,pr){const u=t!==avviso&&(/^(Il maestro|L’inizio)$/.test(t)||!!X().N.tit),z=u?titN(X().N):'';if(u)t=z;const d=el('div','stato'+(X().N.tit?' piano':'')+(u?' unito':'')+(t?'':' solo')+(u&&!X().N.tit&&MALE.test(X().N.v||'')?' male':'')),b=bott(t,ascolta,'ascolta'+(t.length<15?' corto':t.length<27?' medio':''),'voce');b.disabled=!cePer();if(cePer())b.setAttribute('aria-label',(t?t+'. ':'')+'Ascolta il maestro');if(/[+#=-]/.test(t)){const z=b.querySelector('span');z.textContent='';conSegni(z,t)}d.append(b);if(pr)d.append(pr);return d}
function titolo(t,sub,dx,f){const d=el('div','titolo'),b=bott(null,f,'','su'),h=el('div');b.setAttribute('aria-label','Indietro');if(t)h.append(el('h2','',t));if(sub)h.append(el('small','',sub));
  d.append(b,h);if(dx!=null)d.append(typeof dx==='string'?el('span','',dx):dx);return d}
// la testata: chi gioca o il titolo della partita, e il menu
function insegna(t,sub,f,via,menu_,al){const d=el('div','insegna'+(via?' dentro':''));if(via){const b=bott(null,via,'','su');b.setAttribute('aria-label','Indietro');d.append(b)}
  const c=f?bott(null,f,'nome'):el('div','nome'),b=el('b',al||'',t);c.append(b);if(f)b.insertAdjacentHTML('beforeend','<svg class="giu" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>');if(sub)c.append(typeof sub==='string'?el('small','',sub):sub);d.append(c);
  if(menu_){const m=bott(null,menu_,'','altro');m.setAttribute('aria-label','Altro');d.append(m)}return d}
function barra(B){const z=B.some(b=>/gira/.test(b[4]||'')),n=B.reduce((n,b)=>n+(/solo|gira|tondo/.test(b[4]||'')?4:String(b[0]).length),0);$('barra').classList.toggle('trasporto',z);$('barra').classList.toggle('fitta',n>21);$('barra').classList.toggle('stipata',!z&&n>24);$('barra').replaceChildren(...B.map(([t,i,f,dis,c])=>{const muto=/solo|gira|tondo/.test(c||''),b=bott(muto?null:t,f,c,i);if(muto||/vel/.test(c||''))b.setAttribute('aria-label',/vel/.test(c)?'Velocità '+t:t);b.disabled=!!dis;return b}))}
function menu(v){$('voci').replaceChildren(...v.filter(Boolean).map(([t,i,f,dis])=>{const b=bott(t,()=>{$('menu').close();f()},'',i);b.disabled=!!dis;return b}));$('menu').showModal()}
const inVista=()=>{if(quota()>16)scorri({top:0,behavior:'smooth'})};
function ricco(e,t){e.replaceChildren();let da=0;for(const[i,x]of tip(t).split(CASE).entries()){const qui=da;da+=x.length;
  if(!(i%2)){e.append(x);continue}const c=x.replace(/[+#]/,'').slice(-2),b=el('span','casa',x);b.role='button';b.tabIndex=0;b.onclick=()=>{luciTocca(t,qui,c);inVista()};b.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();b.onclick()}};e.append(b)}return e}
let pv=null,chiede=false;const VERSO=v=>v==='impre'?'me':MALE.test(v)?'no':/geniale|ottima|migliore|eccellente|buona/.test(v)?'si':'k2',parlo=()=>!!sample&&S.voce!=='motore';
function maestro(){if(!replay()&&!F[ctx].pagina())$('piede').replaceChildren(...[F[ctx].piede()].flat().filter(Boolean));const inv=!!chiamata&&chiamata.c===ctx,N=inv?invito():X().N,r=[],rep=replay(),lun=[N.fb,N.x,N.dom,N.voce].filter(Boolean).join(' ').length,tit=titN(N),unito=!rep&&!inv&&!!$('piede').querySelector('.unito');pv=null;
  // da solo il maestro parla in grande; con un titolo o un discorso lungo il testo torna di misura normale
  const voce=rep||tit||N.fb||lun>200?'':lun<=104?'dice1':'dice2';
  if(tit&&rep&&!inv)r.push(capoG(tit,N));else if(tit&&!unito){const h=el('p','giud '+(N.tono||'')+(tit.length<13?' breve':'')+(!N.tit&&MALE.test(N.v||'')?' male':''),tit);if(N.v&&N.tit&&TIPI[N.v]){const e=el('em','',TIPI[N.v][1]);e.style.setProperty('--cv',`var(--${VERSO(N.v)})`);h.append(e)}if(rep){const d=el('div','capo');d.append(h);r.push(d)}else r.push(h)}
  if(N.fb)r.push(ricco(el('p','resp '+(N.tono||'')),N.fb));if(N.x)r.push(ricco(el('p',(voce+' dx').trim()),N.x));
  if(N.prog!=null){const a=el('div','avanza'),i=el('i');i.style.width=N.prog*100+'%';a.append(i);r.push(a)}
  if(N.dom)r.push(el('p','dom',N.dom));if(N.att)r.push(el('p','attesa','Ci penso…'));
  if(N.voce){pv=el('p',voce);pv.style.whiteSpace='pre-line';ricco(pv,N.voce);r.push(pv)}if(N.err)r.push(el('p','attesa',N.err));if(/altro Claude/.test(N.chi||''))r.push(el('p','motorino','Ha risposto un altro Claude, scelto dalla piattaforma.'));if(N.mot&&!(rep&&(Reg.on&&!Reg.ferma||!largo()&&innerHeight<790)))r.push(ricco(el('p','motorino'),N.mot));
  if(!r.length&&!N.nulla&&!(unito&&tit))r.push(el('p','dice2','Prima di ogni mossa chiediti: che cosa mi sta attaccando?'));
  // se la voce manca, si dice perché
  const muta=Reg.on&&(voceNota||voceOk&&!cePer()&&'Qui non trovo nessuna voce: il commento resta scritto.')||!Reg.on&&/di nuovo play/.test(voceNota)&&voceNota;if(muta)r.push(el('p','motorino',muta));
  const az=[...(N.b||[])],va=Reg.on&&!Reg.ferma;for(const id of N.lez||[]){const l=lezione(id);if(l)az.push(['Lezione: '+l.t,()=>apri(id)])}
  // nella partita commentata lo spazio è del commento: le azioni stanno nel quarto tasto e nel menu
  if(!inv&&rep&&A.i&&!A.fin&&!A.prova&&!A.ramo&&N.prog==null)az.length=0;
  else if(!inv&&rep&&parlo()&&N.prog==null&&!chiede&&A.i)az.push(['Chiedi',()=>apriChiedi(true)]);
  $('azioni').className=N.quiz?'quiz':N.vie&&!az.length?'vie':'';$('azioni').replaceChildren(...N.vie&&!az.length?N.vie.map(v=>{const b=bott(null,v.f);b.append(el('b','',v.s),el('span','',v.t));if(v.n>1)b.append(el('em','',v.n));return b}):(rep&&va?[]:az).map(([t,f,p])=>bott(t,f,p?'pr':'')));$('mtesto').classList.toggle('lungo',lun>150);$('mtesto').replaceChildren(...r);
  $('dialogo').hidden=!chiede||!parlo();$('spunti').replaceChildren(...(chiede&&!N.att?F[ctx].spunti():[]).map(t=>Array.isArray(t)?bott(t[0],()=>{chiede=false;tutto();t[1]()}):bott(t,()=>chiedi(t))))}
function apriChiedi(si){chiede=si;tutto();if(si)$('domanda').focus({preventScroll:true})}
// le mosse in fila, come nei libri
function filaMosse(pp,note,cor,f){const d=el('div','mosse');let ora=null;pp.slice(1).forEach((p,i)=>{const b=bott(null,()=>f(i+1)),n=note[i];b.textContent=p.san;if(n&&FORTE.test(n.v)){const s=el('i','',TIPI[n.v][0]);s.style.setProperty('--cv',`var(--${VERSO(n.v)})`);b.append(s)}if(cor===i+1){b.setAttribute('aria-current','true');ora=b}if(i%2)d.append(b,' ');else{const w=el('span','coppia');w.append(el('span','num',(i/2+1)+'.'),b);d.append(w,' ')}});
  if(ora)requestAnimationFrame(()=>{d.scrollTop=ora.offsetTop-Math.min(110,(d.clientHeight-ora.offsetHeight)/2)});return d}
// il velo dietro ai tasti serve solo mentre la pagina ci passa sotto: quando i tasti sono fermi al loro posto non deve coprire le scritte vicine
let trabocca=false;const attaccati=(e,fondo)=>e.classList.toggle('velata',fondo-e.getBoundingClientRect().bottom>1.5),velo=()=>{const d=document.documentElement,D=d.dataset,s=$('schermo'),t=document.querySelector('.fine .tasti'),n=t&&t.nextElementSibling;
  d.classList.toggle('scorre',$('app').scrollHeight-$('app').clientHeight-quota()>10&&(D.modo==='pagina'||D.tab==='altro'||quota()>6||trabocca));
  if(!s.hidden){const f=s.getBoundingClientRect().bottom-parseFloat(getComputedStyle(s).paddingBottom);attaccati($('barra'),f);attaccati($('dialogo'),f)}
  if(n)attaccati(t,n.getBoundingClientRect().top-parseFloat(getComputedStyle(n).marginTop))};
function tutto(anima){scadutaS();const f=F[ctx],pag=!!f.pagina(),d=document.documentElement,D=d.dataset,cambia=D.modo;D.modo=pag?'pagina':ctx==='gioca'||ctx==='rete'?'gioca':ctx==='analisi'&&!A.libera?'replay':'esercizio';D.tab=pag?ctx==='analisi'&&A?'fine':'':ctx==='analisi'&&!A.libera&&A.tab!=='commento'&&!A.ramo&&!A.prova?'altro':'';D.qui=ctx;d.classList.toggle('racconto',ctx==='impara'&&!!Gg);if(cambia!==D.modo)chiede=false;
  const posto=ctx==='rete'?'gioca':ctx;for(const b of $('nav').children)b.dataset.c===posto?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');if(D.scena!==scenaDi(S.aspetto,ctx)||D.tinta!==tintaDi(S.aspetto,ctx))vesti();
  $('schermo').hidden=pag;$('pagina').hidden=!pag||ctx==='imposta';$('imposta').hidden=ctx!=='imposta';if(pag){if(Luci.k){Luci.k='';luciSpegni()}if(ctx==='imposta')disegnaImposta();$('quadro').replaceChildren();$('andamento').hidden=true;$('fila').replaceChildren();$('pagina').replaceChildren(...f.elenco().filter(Boolean));disegni($('pagina'))}
  else{disegna(anima);$('testa').replaceChildren(...[f.testa()].flat().filter(Boolean));$('piede').replaceChildren(...[f.piede()].flat().filter(Boolean));$('barra').hidden=chiede&&parlo()&&D.modo!=='replay';barra(sospesa?[['Conferma',0,confermaS,0,'pr'],['Annulla',0,annullaS,0,'sc']]:f.barra());$('fila').replaceChildren(...[f.fila&&f.fila()].filter(Boolean));
    const q=[f.quadro()].flat().filter(Boolean);$('quadro').className=q.length?'foglio':'';$('quadro').replaceChildren(...q);disegni($('quadro'));$('maestro').hidden=!!(f.muto&&f.muto());maestro();prova(andamento)}
  misura();velo();salva()}
function vaiA(c){c=devia(c);if(c===ctx){if(c!=='gioca'){F[c].chiudi();tutto();scorri(0,0)}return}zitto();regiaFerma();zittaVoce();sel=-1;ctx=c;F[c].entra&&F[c].entra();tutto();scorri(0,0)}
function tocca(i){const f=F[ctx];if(f.tocco)if(f.tocco(i))return;if(!f.puoi())return;const p=f.ora(),q=f.mosse(p),ms=q.filter(m=>m.f===sel&&m.t===i);
  // con una mossa da confermare un tocco sulla scacchiera ci ripensa: il pezzo torna al suo posto, e resta scelto se è lui che si è toccato
  if(sospesa){const u=sospesa.u,da=i===ic(u.slice(2,4))?ic(u):i;sospesa=null;sel=q.some(m=>m.f===da)?da:-1;return tutto()}
  if(ms.length>1)return promuovi(ms);if(ms.length){sel=-1;X().segni=[];return proponi(ms[0].u)}
  const x=p.b[i],mio=x&&(x===x.toUpperCase())===p.w;X().segni=[];sel=mio&&sel!==i?i:-1;
  if(sel>=0&&!q.some(m=>m.f===i)){sel=-1;return f.bloccato(p.sc?'Sei sotto scacco: '+ART[x.toLowerCase()]+' non può aiutare':M.fatti(p.fen).inch.some(q=>q.c===nc(i))?'Questo pezzo è inchiodato: scoprirebbe il re':'Questo pezzo è bloccato, non ha mosse')}disegna()}
function promuovi(ms){$('prs').replaceChildren(...ms.map(m=>{const b=el('button');b.type='button';b.append(pezzo(F[ctx].ora().w?m.pr.toUpperCase():m.pr));b.setAttribute('aria-label',ART[m.pr]);b.onclick=()=>{$('prm').close();sel=-1;proponi(m.u)};return b}));$('prm').showModal()}

// ---------- le parole del maestro
const REGOLE=`Sei un maestro di scacchi che insegna a chi sta imparando. Parli italiano, dai del tu, sei calmo, paziente, concreto e sincero: se una mossa è sbagliata lo dici, senza complimenti a vuoto.
Regole:
- I fatti qui sotto vengono da un motore di scacchi e sono esatti. Basati su quelli: non inventare mosse, minacce, catture o varianti che non compaiono. Se una cosa non risulta dai fatti, dillo. Non nominare il motore né i numeri della valutazione: parla come un maestro.
- Le tue parole verranno anche lette ad alta voce: frasi brevi e distese, parole semplici, solo testo semplice, niente elenchi, parentesi, titoli o grassetti. Se usi un termine tecnico, spiegalo in poche parole.
- Nomina i pezzi per intero con la loro casa, per esempio «il cavallo in f3»: chi ascolta li cerca sulla scacchiera.
- Rivolgendoti a chi impara evita parole che cambiano tra maschile e femminile, come «sei rimasto», «sei stato bravo», «sei sicuro»: scrivi «hai perso l'alfiere», «ottimo lavoro».`;
const ERR=c=>c==='rate_limited'?'Troppe domande, o limite di utilizzo raggiunto: riprova più tardi.':c==='not_granted'||c==='sampling_disabled'?'Per farmi parlare serve il permesso di usare Claude in questa pagina.':'Non sono riuscito a rispondere. Riprova.';
const pulisci=t=>t.replace(/\n?\s*LEZIONI:[^\n]*/i,'').replace(/\*\*|__|^#+ /gm,'').trim();
function pezziTesto(fen){const f=M.fatti(fen);return['Bianco: '+f.bianco,'Nero: '+f.nero,f.presa.length?'Pezzi in presa: '+f.presa.map(x=>`${pz(x.k,x.w)} in ${x.c}, attaccato ${CON[x.dk]} da ${x.da}, ${x.dif?'difeso ma non abbastanza':'indifeso'}`).join('; '):'Nessun pezzo è in presa.',...(f.inch.length?['Inchiodati al proprio re: '+f.inch.map(x=>pz(x.k,x.w)+' in '+x.c).join(', ')]:[])]}
async function quadroPos(p,a){return['Tocca al '+(p.w?'bianco':'nero')+(p.sc?', che è sotto scacco.':'.'),...pezziTesto(p.fen),...(a?['Valutazione: '+vant(a.linee[0],p.w)+'.','Mosse migliori per chi muove: '+a.linee.map((l,k)=>`${k+1}) ${fila(l)} (${vant(l,p.w)})`).join('; '),'Mosse legali: '+p.leg.map(m=>M.dopo(p.fen,m.u).san).join(', ')]:[])].join('\n')}
let vc=null;function zitto(){if(vc)vc.abort();vc=null;for(const c in C)C[c].N.att=false}
async function parla(compito,o={}){if(!sample||S.voce==='motore')return;zitto();const c=vc=new AbortController(),cx=X(),q=cx.N;q.att=true;q.voce='';q.err='';const mostra=()=>{if(X().N===q)maestro()};mostra();
  try{const fatti=await(o.fatti||F[ctx].fatti)();if(c!==vc)return;
    const prompt=[REGOLE,'FATTI\n'+fatti,...(o.chat&&cx.chat.length?['CONVERSAZIONE FINORA\n'+cx.chat.slice(-3).map(x=>'Chi impara: '+x.q+'\nMaestro: '+x.a).join('\n')]:[]),'COMPITO\n'+compito].join('\n\n');
    const op={model:S.voce,modelTier:'default',cache:false,signal:c.signal,onText:({text})=>{if(c!==vc)return;const t=pulisci(text);if(!t)return;const prima=!q.voce;q.att=false;q.voce=t;prima||!pv?mostra():X().N===q&&ricco(pv,t)}};
    if(o.prova&&attrezzi)op.tools=[provaStrumento(o.prova)];
    const r=await sample(prompt,op);if(c!==vc)return;vc=null;q.att=false;q.voce=pulisci(r.text);q.chi=r.modelApplied===S.voce?'con '+MOD[S.voce]:'con un altro Claude, scelto dalla piattaforma';if(o.fine)o.fine(r.text,q);mostra();if(X().N===q)di(q.voce,{dopo:o.dopo});return q.voce}
  catch(e){if(c!==vc)return;vc=null;q.att=false;q.voce=e.text?pulisci(e.text):'';q.err=ERR(e.code);mostra()}}
function provaStrumento(fen){return{name:'prova_mossa',description:'Controlla col motore una mossa legale nella posizione attuale. Restituisce il seguito migliore e la valutazione. Usalo quando chi impara chiede di una mossa che non è tra quelle analizzate.',inputSchema:{type:'object',properties:{mossa:{type:'string',description:'notazione italiana come Cf3, oppure casa di partenza e di arrivo come g1f3'}},required:['mossa']},
  execute:async({mossa})=>{const t=String(mossa).replace(/[+#\s]/g,''),p=M.foto(fen),m=p.leg.find(m=>m.u===t.toLowerCase()||M.dopo(fen,m.u).san.replace(/[+#]/g,'')===t);if(!m)throw new Error('mossa non legale in questa posizione');const d=M.dopo(fen,m.u);if(d.fine)return d.san+': '+d.fine;const a=await calcola({tipo:'analizza',fen:d.fen,ms:500,mpv:1});return a?`${d.san}, poi ${fila(a.linee[0])}: ${vant(a.linee[0],d.w)}`:'motore occupato'}}}
async function chiedi(t){t=t.trim();if(!t||!sample||S.voce==='motore')return;regiaFerma();const cx=X(),n=cx.N,f=F[ctx];cx.N={v:n.v,tit:n.tit,tono:n.tono,x:n.x,fb:n.fb,b:n.b,lez:n.lez,mot:n.mot,dom:t};
  const a=await parla(`Domanda di chi impara: «${t}»\nRispondi in massimo quattro frasi.${f.riserbo()}`,{chat:true,prova:f.fenProva()});if(a)cx.chat.push({q:t,a})}
