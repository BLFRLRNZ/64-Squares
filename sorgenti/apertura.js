// ---------- l'apertura, solo nella versione per GitHub: nel nero nasce la scacchiera, si accendono tutte le case, e restano il 64 e la scritta. Poi la scacchiera va al suo posto e scopre quella vera, oppure l'annuncio delle novità
// È la prima cosa della pagina, prima dello script dell'app, e copre il suo caricamento: gira da sola mentre il telefono legge il resto. Per questo usa solo opacità e spostamenti, e le attese stanno dentro l'animazione: quelle vere Safari le conta sul filo principale, che in quel momento è occupato
(()=>{const E=document.documentElement,B=document.getElementById('apre'),A=self.Apre={link:/^#(sfida|partita|chat|amici|avvisi)/i.test(location.hash),su:false,pronta:f=>f(),scopri:()=>Promise.resolve()};
  const leggi=(d,k)=>{try{return d.getItem('64squares-'+k)}catch(e){return null}},gia=leggi(sessionStorage,'aperta');let corre=false;try{sessionStorage.setItem('64squares-aperta','1');corre=(JSON.parse(leggi(localStorage,'partite'))||[]).some(g=>g&&g.stato==='gioca'&&g.base>0)}catch(e){}
  // non c'è se la pagina si ricarica, se si arriva da un avviso o da un invito, se c'è una partita con l'orologio che corre, e per chi non vuole animazioni
  if(gia||corre||A.link||!B.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return B.remove();
  const LOGO='xxx.x.x.x...x.x.x...x.x.xxx.xxxxx.x...x.xxx...x.........SQUARESx',D=1100;let H='';for(let i=0;i<64;i++){const x=LOGO[i];H+=`<i class="${((i>>3)+(i&7))%2?'':'c'}${x==='.'?'':' su'}"><b><span>${/[A-Z]/.test(x)?x:''}</span></b><u></u></i>`}
  // qualunque cosa vada storta, l'apertura non deve restare davanti all'app
  const togli=()=>{A.su=false;E.classList.remove('apre');B.remove()};setTimeout(()=>{if(B.isConnected)togli()},9000);
  try{E.classList.add('apre');B.innerHTML='<s></s><div class="tav64">'+H+'</div>';const[fondo,T]=B.children,C=[...T.children],o={duration:D,fill:'both'},caso=n=>Math.random()*n;
  // la stessa onda dell'annuncio, tre volte: le case nascono, si accendono tutte, e si spengono quelle che non servono
  const tutte=C.flatMap((c,i)=>{const d=(i>>3)+(i&7),[b,u]=c.children,su=LOGO[i]!=='.',n=(30+d*23+caso(36))/D,g=(410+d*21+caso(36))/D,v=(770+d*15+caso(30))/D,p=x=>x/D;
    return[c.animate([{opacity:0},{opacity:0,offset:n},{opacity:1,offset:n+p(30)},{opacity:1}],o),b.animate([{opacity:0},{opacity:0,offset:g},{opacity:1,offset:g+p(36)},{opacity:1,offset:v},{opacity:su?1:0,offset:v+p(50)},{opacity:su?1:0}],o),b.firstChild.animate([{opacity:0},{opacity:0,offset:v},{opacity:1,offset:v+p(60)},{opacity:1}],o),
      u.animate([{opacity:0},{opacity:0,offset:n},{opacity:.42,offset:n+p(24)},{opacity:0,offset:n+p(250)},{opacity:0,offset:g},{opacity:.85,offset:g+p(28)},{opacity:0,offset:g+p(300)},{opacity:0}],o)]});
  let pronto=null,saltata=false;A.su=true;const finita=Promise.all(tutte.map(a=>a.finished)).catch(()=>{}),via=()=>{if(pronto){const f=pronto;pronto=null;f()}};
  A.pronta=f=>{pronto=f;finita.then(()=>setTimeout(via,saltata?0:470))};B.onclick=()=>{saltata=true;for(const a of tutte)a.finish();via()};
  // dove va a finire: sopra la scacchiera data, che si scopre casa per casa. Con resta la scacchiera sotto è già uguale a questa, e basta toglierla
  A.scopri=(meta,resta)=>new Promise(fatto=>{const q=T.getBoundingClientRect(),r=meta&&meta.getBoundingClientRect(),va=!!r&&r.width>150&&r.top>-40&&r.bottom<innerHeight+40,M=va?360:0;B.style.pointerEvents='none';setTimeout(()=>E.classList.remove('apre'),150);fondo.animate([{opacity:1},{opacity:0}],{duration:340,easing:'ease-in',fill:'forwards'});
    if(va)T.animate([{transform:'none'},{transform:`translate(${r.left+r.width/2-q.left-q.width/2}px,${r.top+r.height/2-q.top-q.height/2}px) scale(${r.width/q.width})`}],{duration:M,easing:'cubic-bezier(.45,0,.15,1)',fill:'forwards'});
    if(resta)return setTimeout(()=>{B.remove();fatto()},M+30);C.forEach((c,i)=>{const d=Math.max(0,M-90)+((i>>3)+(i&7))*17+caso(30);c.lastChild.animate([{opacity:0},{opacity:.8},{opacity:.5}],{duration:130,delay:d,fill:'forwards'});c.animate([{opacity:1},{opacity:1,offset:.35},{opacity:0}],{duration:230,delay:d,fill:'forwards'})});setTimeout(()=>{B.remove();fatto()},M+14*17+190)});
  }catch(e){togli()}})();
