
// ---------- le mani: come si muovono i pezzi, su tutte le scacchiere dell'app. Con due tocchi, o trascinandoli. Qui stanno anche il pedone che arriva in fondo e la mossa in anticipo,
// che si prepara mentre tocca all'altro e parte da sola. Tutto passa da mossaM: è lei che la gioca (proponi), la prepara (Antic) o dice che non si può.
// Una schermata dove ci si può preparare ha anticipo(), che risponde quale partita è, o niente se adesso non è il momento
let Antic=null;
const modoM=()=>{const f=F[ctx];return f.pagina()?'':f.puoi()?'gioco':S.anticipo!==false&&f.anticipo&&f.anticipo()?'prima':''};
// c'è un mio pezzo da prendere, in questa casa?
const mioM=(i,m=modoM())=>{if(!m)return false;const p=F[ctx].ora(),x=(sospesa?sospesa.p:p).b[i];return!!x&&(x===x.toUpperCase())===(m==='prima'?!p.w:p.w)};
// dove potrebbe andare un pezzo dopo la mossa dell'altro. Quelli in mezzo possono spostarsi, o essere presi: quindi non contano
function prime(p,i){const x=p.b[i];if(!x)return[];const w=x===x.toUpperCase(),k=x.toLowerCase(),r=i>>3,c=i&7,o=[],va=(a,b)=>{const R=r+a,C=c+b;if(R<0||R>7||C<0||C>7)return false;const t=R*8+C;o.push({f:i,t,c:p.b[t]&&(p.b[t]===p.b[t].toUpperCase())!==w?p.b[t].toLowerCase():'',pr:k==='p'&&(R===0||R===7)?'q':'',u:nc(i)+nc(t)});return true},DR=[[1,0],[-1,0],[0,1],[0,-1]],DG=[[1,1],[1,-1],[-1,1],[-1,-1]];
  if(k==='p'){const d=w?-1:1;va(d,0);if(r===(w?6:1))va(2*d,0);va(d,1);va(d,-1)}else if(k==='n')for(const[a,b]of[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]])va(a,b);
  else if(k==='k'){for(const[a,b]of[...DR,...DG])va(a,b);const d=p.fen.split(' ')[2];if(d.includes(w?'K':'k'))va(0,2);if(d.includes(w?'Q':'q'))va(0,-2)}
  else for(const[a,b]of k==='r'?DR:k==='b'?DG:[...DR,...DG])for(let n=1;va(a*n,b*n);n++);
  return o}
// le mosse di un pezzo, giocate o preparate
const dovePuo=(i,m=modoM())=>m==='gioco'?F[ctx].mosse(F[ctx].ora()).filter(x=>x.f===i):m==='prima'?prime(F[ctx].ora(),i):[];
function mossaM(da,a,giu){const L=dovePuo(da),k=F[ctx].ora().b[da];let ms=L.filter(m=>m.t===a);
  // il re lasciato sulla sua torre vuol dire arrocco
  if(!ms.length&&giu&&/k/i.test(k||'')&&/r/i.test(F[ctx].ora().b[a]||''))ms=L.filter(m=>m.t===da+(a>da?2:-2)&&(a>>3)===(da>>3));
  if(!ms.length)return false;if(ms[0].pr)promuoviM(da,ms[0].t,giu);else faiM(ms[0].u,giu);return true}
// mentre si sceglieva può essere cambiato qualcosa: si guarda di nuovo
function faiM(u,giu){const m=modoM(),ok=dovePuo(ic(u),m).some(x=>m==='gioco'?x.u===u:x.t===ic(u.slice(2)));sel=-1;X().segni=[];if(!ok)return tutto();if(m==='prima'){Antic={c:ctx,g:F[ctx].anticipo(),fen:F[ctx].ora().fen,u};suona('mossa',.35);return tutto()}if(giu)giaVista=u;proponi(u);giaVista=''}
function bloccatoM(i){const f=F[ctx],p=f.ora(),x=p.b[i];if(f.mosse(p).some(m=>m.f===i))return false;sel=-1;f.bloccato(p.sc?'Sei sotto scacco: '+ART[x.toLowerCase()]+' non può aiutare':M.fatti(p.fen).inch.some(q=>q.c===nc(i))?'Questo pezzo è inchiodato: scoprirebbe il re':'Questo pezzo è bloccato, non ha mosse');return true}
function tocca(i){const f=F[ctx];if(f.tocco&&f.tocco(i))return;const m=modoM();if(!m)return;
  // con una mossa da confermare un tocco sulla scacchiera ci ripensa: il pezzo torna al suo posto, e resta scelto se è lui che si è toccato
  if(sospesa){const u=sospesa.u,da=i===ic(u.slice(2,4))?ic(u):i;sospesa=null;sel=f.mosse(f.ora()).some(m=>m.f===da)?da:-1;return tutto()}
  // lo stesso con quella pronta: un tocco la toglie
  if(pronta_()){const da=ic(Antic.u);Antic=null;sel=mioM(i,m)&&i!==da?i:-1;return tutto()}
  if(sel>=0&&mossaM(sel,i))return;X().segni=[];sel=mioM(i,m)&&sel!==i?i:-1;if(sel<0||m==='prima'||!bloccatoM(i))disegna()}

// ---------- la mossa in anticipo: si vede sulla scacchiera finché l'altro non muove
const pronta_=()=>!!Antic&&Antic.c===ctx&&!!F[ctx].anticipo&&Antic.g===F[ctx].anticipo(),scadutaA=()=>{if(Antic&&Antic.c===ctx&&!pronta_())Antic=null};
// come si chiama: è una mossa che forse adesso non si potrebbe fare, quindi la sigla la si scrive da qui
const nomeA=()=>{const u=Antic.u,b=M.foto(Antic.fen).b,x=b[ic(u)],k=x.toLowerCase(),a=u.slice(2,4);return k==='k'&&Math.abs(ic(u)%8-ic(a)%8)===2?(a[0]==='g'?'O-O':'O-O-O'):k==='p'?(u[0]!==a[0]?u[0]+'x':'')+a+(u[4]?'='+SIGLE[u[4]]:''):SIGLE[k]+a},SIGLE={k:'R',q:'D',r:'T',b:'A',n:'C'};
// l'altro ha mosso. prendiA dà la mossa pronta di quella partita e la toglie; partiA la gioca se nella posizione nuova si può, un attimo dopo, così si vede che cosa ha fatto lui
const prendiA=(c,g)=>{const q=Antic;if(!q||q.c!==c||q.g!==g)return'';Antic=null;return q.u};
function partiA(p,u,gioca,no){if(!p.fine&&p.leg.some(m=>m.u===u)){setTimeout(gioca,170);return true}if(!p.fine)no('La mossa pronta non si può più fare');return false}

// ---------- trascinare: il pezzo segue il dito, un poco più su e più grande perché si veda, e la casa dove andrebbe si accende. Lasciato dove non può andare torna al suo posto
const Presa={id:-1,da:-1,su:-1,via:false,torna:-1,dito:false,finita:-1e4,x0:0,y0:0,r:null,e:null,o:null,k:'',dove:''};
const casaM=(x,y)=>{const r=Presa.r,c=Math.floor((x-r.left)/r.width*8),q=Math.floor((y-r.top)/r.height*8),v=q*8+c;return c<0||c>7||q<0||q>7?-1:F[ctx].girata()?63-v:v},cellaM=i=>celle[F[ctx].girata()?63-i:i];
function alzaM(){const f=F[ctx],m=modoM();let da=Presa.da;if(!mioM(da,m)||f.tocco&&f.tocco(da)){Presa.id=-1;return false}
  if(sospesa){if(da===ic(sospesa.u.slice(2,4)))da=ic(sospesa.u);sospesa=null;tutto()}else if(pronta_()){Antic=null;tutto()}
  X().segni=[];if(m==='gioco'&&bloccatoM(da)){Presa.id=-1;Presa.finita=performance.now();return false}
  Object.assign(Presa,{da,k:f.ora().b[da],via:true,su:-1,e:el('div','q mano'),o:el('i','alone')});Presa.e.append(pezzo(Presa.k));Presa.o.hidden=true;$('bd').append(Presa.o,Presa.e);sel=da;disegna();return true}
function portaM(x,y){const r=Presa.r,l=r.width/8,i=casaM(x,y);Presa.dove=`translate(${x-r.left-l/2}px,${y-r.top-l/2-(Presa.dito?l*.92:0)}px) scale(${Presa.dito?1.55:1.14})`;Presa.e.style.transform=Presa.dove;if(i!==Presa.su){Presa.su=i;sopraM()}}
// la casa sotto il dito, se ci si può andare
function sopraM(){for(const e of celle)e.classList.remove('sopra');const i=Presa.su,si=Presa.via&&i>=0&&i!==Presa.da&&dovePuo(Presa.da).some(m=>m.t===i),o=Presa.o;if(o)o.hidden=!si||!Presa.dito;if(!si)return;const v=F[ctx].girata()?63-i:i;cellaM(i).classList.add('sopra');o.style.left=((v&7)-.55)*12.5+'%';o.style.top=((v>>3)-.55)*12.5+'%'}
function posaM(a){const P_=Presa,{da,e,o,dove}=P_;Object.assign(P_,{id:-1,via:false,finita:performance.now(),e:null,o:null});o.remove();for(const c of celle)c.classList.remove('sopra');
  if(a>=0&&a!==da&&mioM(da)&&mossaM(da,a,true)){e.remove();disegna();return}
  // rimesso dov'era resta scelto: si può finire con un tocco
  sel=a===da&&mioM(da)?da:-1;P_.torna=da;const v=F[ctx].girata()?63-da:da,l=P_.r.width/8,via=()=>{e.remove();if(P_.torna===da)P_.torna=-1;if(!F[ctx].pagina())disegna()};disegna();if(!e.animate||calma())return via();const g=e.animate([{transform:dove},{transform:`translate(${(v&7)*l}px,${(v>>3)*l}px)`}],{duration:130,easing:'ease-out'});g.onfinish=g.oncancel=via}
const mollaM=()=>{if(Presa.via)posaM(-1);Presa.id=-1};
{const b=$('bd');b.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary)return;mollaM();const v=celle.indexOf(e.target.closest('.q'));if(v<0)return;const i=F[ctx].girata()?63-v:v;if(mioM(i))Object.assign(Presa,{id:e.pointerId,da:i,x0:e.clientX,y0:e.clientY,dito:e.pointerType!=='mouse',r:b.getBoundingClientRect()})});
  // un pezzo mio non fa scorrere la pagina: il resto della scacchiera sì (touch-action, in stile.css)
  b.addEventListener('touchmove',e=>{if(Presa.id>=0&&e.cancelable)e.preventDefault()},{passive:false});b.addEventListener('contextmenu',e=>e.preventDefault());
  // il tocco che il telefono manda dopo un trascinamento non conta
  b.addEventListener('click',e=>{if(performance.now()-Presa.finita<80){e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('pointermove',e=>{if(e.pointerId!==Presa.id)return;if(!Presa.via&&(Math.hypot(e.clientX-Presa.x0,e.clientY-Presa.y0)<(Presa.dito?7:4)||!alzaM()))return;portaM(e.clientX,e.clientY)});
  document.addEventListener('pointerup',e=>{if(e.pointerId!==Presa.id)return;Presa.id=-1;if(Presa.via)posaM(casaM(e.clientX,e.clientY))});
  document.addEventListener('pointercancel',e=>{if(e.pointerId===Presa.id)mollaM()});addEventListener('blur',mollaM);document.addEventListener('visibilitychange',()=>{if(document.hidden)mollaM()})}

// ---------- il pedone in fondo: si propone la donna, proprio dove arriva; il tastino a fianco apre gli altri pezzi. Toccando fuori ci si ripensa
function promuoviM(da,a,giu){let scelto=false;const w=F[ctx].ora().b[da]==='P',d=$('prm'),q=$('prs'),x=k=>w?k.toUpperCase():k,b=(k,c)=>{const t=el('button',c);t.type='button';t.append(pezzo(x(k)));t.setAttribute('aria-label',Mai(ART[k].replace(/^(la |il |l')/,'')));t.onclick=()=>{scelto=true;d.close();faiM(nc(da)+nc(a)+k,giu)};return t};
  const v=F[ctx].girata()?63-a:a,destra=(v&7)>3,altri=el('button','altri');altri.type='button';altri.setAttribute('aria-label','Altri pezzi');altri.append(...['n','b','r'].map(k=>pezzo(x(k))));
  const posto=()=>{const r=cellaM(a).getBoundingClientRect(),z=q.firstChild.getBoundingClientRect(),k=d.getBoundingClientRect(),st=parseFloat(getComputedStyle(document.body).getPropertyValue('--tetto'))||0;d.style.left=Math.max(8,Math.min(innerWidth-k.width-8,r.left+r.width/2-(z.left+z.width/2-k.left)))+'px';d.style.top=Math.max(8+st,Math.min(innerHeight-k.height-8,r.top+r.height/2-(z.top+z.height/2-k.top)))+'px'};
  altri.onclick=()=>{q.replaceChildren(b('q','donna'),b('r'),b('b'),b('n'));posto()};q.classList.toggle('destra',destra);q.replaceChildren(b('q','donna'),altri);d.onclose=()=>{if(scelto)return;sel=-1;if(!F[ctx].pagina())disegna()};d.showModal();posto()}
