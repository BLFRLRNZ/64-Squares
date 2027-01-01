// ---------- la schermata Aspetto: la scacchiera resta in vista e cambia mentre scegli
let parteA='temi';
const CAMPIONE=[2,6,4,8,5,-6,2,14,9,22,30,24,12,-8,-34,-28,-46,-40,-22,-30,4,18,30,26,44,60,52,72,84,96];
function mescola(m){S.aspetto=buono({...S.aspetto,...m});if(!puro(S.aspetto))S.mix={...S.aspetto};if(ctx==='gioca'&&pronto&&PART().fine&&vista==null)avanti(true);vesti();tutto();disegnaAspetto();chiusoDa=0}
// un tema porta con sé solo queste scelte: caratteri e andamento restano quelli che sono
const soloTema=a=>({sfondo:a.sfondo,tavola:a.tavola,pezzi:a.pezzi,luce:a.luce,mare:a.mare,tinta:a.tinta,panno:a.panno});
const mini=(f,...d)=>{const m=el('span','mini');if(f)m.dataset.f=f;m.append(...d);return m};
const minitav=(a,ctx_,tutti)=>{const b=el('span','mbd'),P_=tutti?['n','','K','','q','','B','','p']:['','k','','N','','p','','Q',''];b.dataset.tavola=a.tavola;b.dataset.pezzi=a.pezzi;b.dataset.panno=a.panno;b.dataset.tinta=tintaDi(a,ctx_);b.dataset.scena=scenaDi(a,ctx_);for(const x of P_){const s=el('span');if(x)s.append(pezzo(x));b.append(s)}return b};
// che cosa diventano i menu: un foglio, due tasti e la barra in fondo, coi colori di quello sfondo
const minimenu=s=>{const m=el('span','menuino');m.dataset.scena=s;m.append(...['foglietto','tastini','barretta'].map(c=>el('i',c)));return m};
const carta=(t,m,su,f)=>{const b=bott(null,f);b.append(m,el('span','',t));b.setAttribute('aria-pressed',!!su);return b};
const gettoni=(v,k,ic)=>{const d=el('div','gettoni');for(const[x,t]of Object.entries(v)){const b=bott(t,()=>mescola({[k]:x}));if(k==='panno'||k==='tinta'&&x!=='auto'){b.dataset[k]=x;b.classList.add('colore_')}b.setAttribute('aria-pressed',S.aspetto[k]===x);d.append(b)}return d};
// sfondo, scacchiera e pezzi presi a caso, purché venga fuori qualcosa di nuovo
function caso(){const una=o=>{const k=Object.keys(o);return k[Math.random()*k.length|0]},P_=['sfondo','tavola','pezzi'];let a;do{a={};for(const k of P_)a[k]=una(PARTI[k][1]);for(const k in VARIE)a[k]=una(VARIE[k])}while(puro(a)||P_.filter(k=>a[k]!==S.aspetto[k]).length<2);return a}
function disegnaAspetto(){if($('aspetto').hidden)return;const a=S.aspetto,tab=[['temi','Temi'],...Object.entries(PARTI).map(([k,[t]])=>[k,t])],p=puro(a),q=$('aspscelte'),c=el('div','carte'),r=[c],su=c.scrollLeft,prima=q.querySelector('.carte')?.scrollLeft||0,stessa=q.dataset.p===parteA;q.dataset.p=parteA;
  $('asparti').replaceChildren(...tab.map(([k,t])=>{const b=bott(t,()=>{parteA=k;disegnaAspetto();const x=$('asparti').querySelector('[aria-selected=true]');x&&x.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})});b.setAttribute('role','tab');b.setAttribute('aria-selected',parteA===k);return b}));
  if(parteA==='temi'){for(const[k,[n,s]]of Object.entries(STILE)){const x=buono({...a,...s});c.append(carta(n,mini(scenaDi(x,ctx),minitav(x,ctx)),p===k,()=>mescola(s)))}
    if(S.mix){const x=buono({...a,...soloTema(buono(S.mix))});c.append(carta('Il tuo mix',mini(scenaDi(x,ctx),minitav(x,ctx)),!p,()=>mescola(soloTema(x))));c.classList.add('quattro')}
    const v=VARIA[a.sfondo],g=v?gettoni(VARIE[v],v):el('div','gettoni');g.append(bott('Mescola a caso',()=>mescola(caso()),'','dado'));r.push(g)}
  else for(const[v,t]of Object.entries(PARTI[parteA][1])){const x={...a,[parteA]:v};let m;
    if(parteA==='sfondo')m=mini(scenaDi(x,ctx),minimenu(scenaDi(x,ctx)));else if(parteA==='tavola'||parteA==='pezzi')m=mini(scenaDi(a,ctx),minitav(x,ctx,true));
    else if(parteA==='caratteri'){const l=el('span','lettere','Cf3'),s=el('span','sotto','Tocca a te');m=mini('tinta',l,s);m.classList.add('scritta');m.dataset.caratteri=v}
    else{const k=document.createElement('canvas'),ora=scenaDi(a,ctx)==='notte'?'notte':'tramonto';m=mini(v==='monti'?'carta':'tinta',k);k.traccia=()=>{const W=k.clientWidth,H=k.clientHeight;if(W)Onde.dipingi({c:k,W,H,v:CAMPIONE,stile:v,ora,carta:v==='monti',tinta:tintaDi(a,ctx),x0:0,x1:W,y0:v==='acqua'?30:22,y1:H-20,fondo:H*.9,liscia:2,piccolo:true,posto:v==='acqua'?10:17})}}
    c.append(carta(t,m,a[parteA]===v,()=>mescola({[parteA]:v})))}
  if(parteA==='sfondo'&&VARIA[a.sfondo])r.push(gettoni(VARIE[VARIA[a.sfondo]],VARIA[a.sfondo]));if((parteA==='tavola'||parteA==='andamento')&&a[parteA]==='colore')r.push(gettoni(VARIE.tinta,'tinta'));if(parteA==='tavola'&&a.tavola==='classica')r.push(gettoni(VARIE.panno,'panno'));
  q.replaceChildren(...r);document.documentElement.style.setProperty('--scala',(innerWidth>=860?(innerWidth-428-52)/innerWidth:Math.max(.3,Math.min(.72,(innerHeight-$('aspetto').offsetHeight-34-bordi())/innerHeight))).toFixed(3));if(stessa)c.scrollLeft=prima;const pr=c.querySelector('[aria-pressed=true]');if(pr&&(pr.offsetLeft+pr.offsetWidth>c.scrollLeft+c.clientWidth-10||pr.offsetLeft<c.scrollLeft))c.scrollLeft=pr.offsetLeft-22;for(const d of q.querySelectorAll('.gettoni')){const b=d.querySelector('[aria-pressed=true]');if(b&&b.offsetLeft+b.offsetWidth>d.scrollLeft+d.clientWidth-10)d.scrollLeft=b.offsetLeft-60}disegni(q)}
let chiusoDa=0,primaDi='';
// per scegliere serve una scacchiera davanti: quella della partita, o quella che si stava riguardando
function apriAspetto(){for(const d of document.querySelectorAll('dialog[open]'))d.close();chiede=false;if(F[ctx].pagina()){primaDi=ctx;ctx=daDove&&!F[daDove].pagina()?daDove:'gioca'}$('aspetto').hidden=$('fuori').hidden=false;document.documentElement.classList.add('aspetta');for(const s in PARTI.pezzi[1])Pezzi.prepara(s);tutto();scorri(0,0);disegnaAspetto();$('aspok').focus({preventScroll:true})}
function chiudiAspetto(){if($('aspetto').hidden)return;$('aspetto').hidden=$('fuori').hidden=true;document.documentElement.classList.remove('aspetta');if(primaDi){ctx=primaDi;primaDi=''}tutto();scorri(0,0)}
$('aspok').onclick=$('fuori').onclick=chiudiAspetto;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('aspetto').hidden){e.preventDefault();chiudiAspetto()}});
