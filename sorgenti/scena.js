// ---------- l'aspetto. L'interfaccia è una sola: un tema cambia lo sfondo, i colori, la scacchiera e i pezzi, e non sposta niente.
// Tutto quello che dipende dal tema sta in colori.css; caratteri e andamento sono scelte a parte, e un tema non le tocca
const STILE={grafite:['Grafite',{sfondo:'grafite',tavola:'vetro',pezzi:'incisi'}],museo:['Museo',{sfondo:'neve',tavola:'marmo',pezzi:'marmo'}],circolo:['Circolo',{sfondo:'bosco',tavola:'classica',pezzi:'argilla',panno:'verde'}],insegna:['Neon',{sfondo:'prugna',tavola:'neon',pezzi:'neon'}],sala:['Sala giochi',{sfondo:'abisso',tavola:'prato',pezzi:'pixel'}],officina:['Officina',{sfondo:'nero',tavola:'classica',pezzi:'metallo',panno:'blu'}],salotto:['Salotto',{sfondo:'vino',tavola:'legno',pezzi:'grazie'}],figure:['Figure',{sfondo:'neve',tavola:'classica',pezzi:'geometrici',panno:'corallo'}],intarsio:['Intarsio',{sfondo:'luce',tavola:'legno',pezzi:'bosso'}],orizzonte:['Orizzonte',{sfondo:'mare',tavola:'vetro',pezzi:'porcellana'}],manifesto:['Manifesto',{sfondo:'colore',tavola:'colore',pezzi:'sagome'}]};
const PARTI={sfondo:['Menu e sfondo',{grafite:'Grafite',nero:'Nero',abisso:'Blu notte',bosco:'Bosco',vino:'Vino',prugna:'Viola',neve:'Neve',luce:'Finestra',mare:'Mare',colore:'Colore'}],tavola:['Scacchiera',{vetro:'Vetro',classica:'Classica',marmo:'Marmo',legno:'Legno',carta:'Carta',neon:'Neon',prato:'Prato',colore:'Piatta'}],pezzi:['Pezzi',{incisi:'Incisi',sagome:'Sagome',grazie:'Con le grazie',marmo:'Marmo',metallo:'Metallo',argilla:'Argilla',geometrici:'Figure',neon:'Neon',pixel:'Pixel',bosso:'Legno',porcellana:'Porcellana',primi:'Originali'}],caratteri:['Caratteri',{stampa:'Da libro',classici:'Classici',morbidi:'Morbidi',forti:'Forti'}],andamento:['Andamento',{monti:'Montagne',tarsia:'Intarsio',acqua:'Mare',colore:'Due colori'}]};
// le varianti di uno sfondo o di una scacchiera, e sotto quale nome si salvano
const VARIE={luce:{giorno:'Giorno',sera:'Sera'},mare:{auto:'Cambia da sola',mattina:'Mattina',tramonto:'Tramonto',notte:'Notte'},tinta:{auto:'Cambia da sola',rosso:'Rosso',blu:'Blu',verde:'Verde',arancio:'Arancio',viola:'Viola'},panno:{verde:'Verde',blu:'Blu',marrone:'Marrone',grigio:'Grigio',viola:'Viola',corallo:'Corallo'}},VARIA={luce:'luce',mare:'mare',colore:'tinta'};
const BASE_ASPETTO={...STILE.grafite[1],caratteri:'stampa',andamento:'monti',luce:'giorno',mare:'auto',tinta:'auto',panno:'verde'},ORE={gioca:'mattina',analisi:'tramonto',impara:'notte'},TINTE={gioca:'rosso',analisi:'blu',impara:'verde'},CAMPI={rosso:'#f2502f',blu:'#5b74ff',verde:'#17a06f',arancio:'#f0922b',viola:'#9370f2'},ROSA='#ffcbd6',NERO='#22090f';
const tintaDi=(a,c)=>a.tinta==='auto'?TINTE[c]||TINTE.gioca:a.tinta,scenaDi=(a,c)=>a.sfondo==='luce'?a.luce:a.sfondo==='mare'?(a.mare==='auto'?ORE[c]||ORE.gioca:a.mare):a.sfondo==='colore'?tintaDi(a,c):a.sfondo;
// le lavagne: lo sfondo di Grafite, in altri colori. Sono scure tutte
const LAVAGNE=/^(grafite|abisso|bosco|vino|prugna)$/,BUIE=/^(sera|notte|grafite|nero|abisso|bosco|vino|prugna)$/;
const buono=a=>{const r={...BASE_ASPETTO};for(const k in r)if(a&&typeof a[k]==='string'&&(PARTI[k]?PARTI[k][1][a[k]]:VARIE[k][a[k]]))r[k]=a[k];return r},puro=a=>Object.keys(STILE).find(k=>Object.entries(STILE[k][1]).every(([p,v])=>a[p]===v));
// fino alla 1.2 un tema portava con sé caratteri e andamento: la prima volta tornano quelli dell'interfaccia, poi restano come li si sceglie
const comune=a=>a&&{...buono(a),caratteri:BASE_ASPETTO.caratteri,andamento:BASE_ASPETTO.andamento};
// fino alla 2.3 la scacchiera di partenza era quella di carta: chi l'aveva così com'era passa a quella di vetro, una volta sola
const alVetro=a=>a.sfondo==='grafite'&&a.tavola==='carta'&&a.pezzi==='incisi'?{...a,tavola:'vetro'}:a;
S.aspetto=buono(null); // finché non si leggono i dati salvati vale lo stile di partenza
// l'inchiostro è chiaro? Sotto la scacchiera, e in cima alla pagina: di mattina il cielo è chiaro e il mare scuro. Accanto alla scacchiera,
// su uno schermo largo, di mattina c'è solo cielo
const scena_=()=>document.documentElement.dataset.scena||'',soloCielo=()=>scena_()==='mattina'&&largo()&&document.documentElement.dataset.modo!=='pagina',scuro=()=>BUIE.test(scena_())||scena_()==='mattina'&&!soloCielo(),scuroSu=()=>BUIE.test(scena_()),tono=()=>scuroSu()?'dark':'light';
// scrive le scelte sulla pagina: il resto lo fa lo stile
function vesti(){const a=S.aspetto,d=document.documentElement.dataset,s=scenaDi(a,ctx),prima=d.scena;d.scena=s;d.tavola=a.tavola;d.panno=a.panno;d.tinta=tintaDi(a,ctx);d.caratteri=a.caratteri;d.andamento=a.andamento;cielo(s);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=CIMA[s]||CAMPI[s];
  Pezzi.prepara(a.pezzi).then(ok=>{if(S.aspetto.pezzi===a.pezzi){if(ok){d.pezzi=a.pezzi;delete d.glifi}else d.glifi=1}});
  if(prima!==s&&suono.drawn)mettiSlot()}
// il colore in cima a ogni sfondo, per la barra di stato del telefono
const CIMA={grafite:'#44494f',nero:'#000000',abisso:'#25395c',bosco:'#2a4539',vino:'#552836',prugna:'#332959',neve:'#e6ebee',giorno:'#f3f3ec',sera:'#4c382a',mattina:'#8bc4d8',tramonto:'#71a4be',notte:'#081b2c'};
// il cielo nuovo sfuma sopra quello di prima
const FOTO={giorno:1,sera:1,mattina:1,tramonto:1,notte:1},fotoDi=s=>LAVAGNE.test(s)?'grafite':FOTO[s]?s:'';
function cielo(s){const v=$('scena'),u=v.querySelectorAll('.cielo'),ult=u[u.length-1];if(ult&&ult.dataset.s===s)return;const n=el('div','cielo');n.dataset.s=s;v.insertBefore(n,$('onda'));if(!ult)return;const via=()=>{for(const x of u)x.remove()};
  const entra=()=>{if(!n.isConnected)return;if(!n.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return via();n.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'}).onfinish=via};if(!fotoDi(s))return entra();n.style.opacity=0;const i=new Image;i.src='img/'+fotoDi(s)+'.jpg';Promise.race([i.decode().catch(()=>{}),aspetta(260)]).then(()=>{n.style.opacity='';entra()})}
// gli altri momenti dello stesso sfondo si caricano dopo, con calma
setTimeout(()=>{if(S.aspetto.sfondo==='mare'&&S.aspetto.mare==='auto')for(const s of['mattina','tramonto','notte'])new Image().src='img/'+s+'.jpg'},3500);
// misure che lo stile da solo non sa: quanto è larga la scacchiera, e dove il cielo incontra il mare o un colore l'altro
let misTok=0;const largo=()=>innerWidth>=860||innerWidth>=640&&innerWidth>innerHeight;
// posizione nella pagina, anche quando la pagina è rimpicciolita nell'anteprima
const bordi=()=>{const s=getComputedStyle(document.body),n=k=>parseFloat(s.getPropertyValue(k))||0;return n('--tetto')+Math.max(0,n('--safe')-23)};
const cima=e=>{let y=0;for(;e&&e!==$('app');e=e.offsetParent)y+=e.offsetTop;return y};
// la scacchiera è larga quanto lo schermo. Quanto spazio serve a tutto il resto: per stare comodi, e al minimo. Se lo schermo è basso si stringono
// la testata, i tasti e la barra in fondo (la classe «basso»); solo se non basta neanche così si stringe anche la scacchiera
const RESTO={gioca:[312,222],rete:[330,258],esercizio:[332,250],replay:[338,266]};
// dove il cielo incontra il mare, o un colore l'altro: a metà della scacchiera, ai piedi dei due re, dietro il primo foglio della pagina
function confine(pag){if(soloCielo())return innerHeight-RIVA;const q=pag&&$(ctx==='imposta'?'imposta':'pagina'),re=pag&&q.querySelector('.re2'),e=re||(pag?q.querySelector('.prima,.copertina,.capitoli,.foglio'):document.querySelector('.tela'));return!e?200:cima(e)+(re?re.offsetHeight-2:Math.min(e.offsetHeight/2,pag?150:9999))}
function misura(){const r=document.documentElement,pag=$('schermo').hidden,w=r.clientWidth,h=innerHeight,u=h-bordi(),lg=largo();
  if(!pag){const[comodo,minimo]=RESTO[ctx==='rete'?ctx:r.dataset.modo]||RESTO.gioca;r.classList.toggle('basso',!lg&&u-w<comodo);let l=lg?Math.max(280,Math.min(760,w*.54,u-190)):Math.max(280,u-minimo);if(!lg&&l>w-24)l=w;r.style.setProperty('--lato',Math.round(l)+'px')}
  // le mosse stanno sotto la scacchiera se ce n'è il posto; altrimenti si trovano scorrendo
  r.classList.toggle('confila',!pag&&$('fila').childElementCount>0&&$('fila').offsetHeight>=40);trabocca=!pag&&$('schermo').offsetHeight>h+4;r.style.setProperty('--alto',Math.max(h,$('tavolo').offsetHeight)+'px');r.style.setProperty('--confine',Math.round(confine(pag))+'px');prova(mareggia)}
// un disegno che non riesce non deve mai fermare la partita
const prova=f=>{try{f()}catch(e){console.warn('disegno',e)}},disegni=q=>{for(const c of q.querySelectorAll('canvas'))if(c.traccia)prova(c.traccia)};
const rimisura=()=>{cancelAnimationFrame(misTok);misTok=requestAnimationFrame(()=>{misura();velo()})};

// ---------- l'andamento della partita: legno intarsiato, livello del mare, due colori
const Onde=(()=>{const IMG={},tela=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
  const img=(n,poi)=>{let i=IMG[n];if(!i){i=IMG[n]=new Image;i.poi=new Set;i.onload=()=>{i.ok=true;for(const f of i.poi)f();i.poi.clear()};i.src='img/'+n+'.jpg'}if(!i.ok&&poi)i.poi.add(poi);return i};
  // una curva dolce che passa per tutte le mosse senza inventare onde
  function curva(v,W,x0,x1,y0,y1,s){const n=v.length,X=v.map((_,i)=>x0+(x1-x0)*i/Math.max(1,n-1)),Y=v.map(a=>(y0+y1)/2-a/100*(y1-y0)/2),q=new Float32Array(W),d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(Y[i+1]-Y[i])/(X[i+1]-X[i]);for(let i=0;i<n;i++)m[i]=i===0?d[0]||0:i===n-1?d[n-2]||0:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
    for(let x=0,k=0;x<W;x++){if(x<=X[0])q[x]=Y[0];else if(x>=X[n-1])q[x]=Y[n-1];else{while(x>X[k+1])k++;const h=X[k+1]-X[k],t=(x-X[k])/h,a=t*t,b=a*t;q[x]=(2*b-3*a+1)*Y[k]+(b-2*a+t)*h*m[k]+(3*a-2*b)*Y[k+1]+(b-a)*h*m[k+1]}}
    const R=Math.max(1,Math.round(s));let p=q;for(let g=0;g<3;g++){const o=new Float32Array(W);let t=0;for(let i=-R;i<=R;i++)t+=p[Math.max(0,Math.min(W-1,i))];for(let x=0;x<W;x++){o[x]=t/(2*R+1);t+=p[Math.min(W-1,x+R+1)]-p[Math.max(0,x-R)]}p=o}return p}
  const sotto=(g,q,W,H)=>{g.beginPath();g.moveTo(0,H);for(let x=0;x<W;x+=1)g.lineTo(x,q[x]);g.lineTo(W,q[W-1]);g.lineTo(W,H);g.closePath()};
  // l'acqua è appesa alla curva, colonna per colonna
  function versa(g,i,q,W,H,fondo,scala,col){g.fillStyle=col;sotto(g,q,W,H);g.fill();if(!i.ok)return;const iw=i.naturalWidth,ih=i.naturalHeight,p=2,k=iw/(390*scala);for(let x=0;x<W;x+=p){let u=(x*k)%(2*iw);if(u>iw-p*k)u=Math.max(0,2*iw-p*k-u);g.drawImage(i,u,0,Math.max(1,p*k),ih,x,q[x],p,fondo)}}
  const CO={tramonto:{fondo:'#142f49',luce:'255,241,196',disco:'#fffbea',r:14,al:175,f:.92},notte:{fondo:'#061a2a',luce:'207,230,223',disco:'#f7f8ef',r:10,al:110,f:.50}};
  let masch=null;const conoLuce=()=>{if(masch)return masch;const c=masch=tela(360,300),g=c.getContext('2d'),d=g.createImageData(360,300);for(let y=0;y<300;y++)for(let x=0;x<360;x++)d.data[(y*360+x)*4+3]=255*Math.exp(-(((x-180)/(26+150*y/300))**2))*Math.min(1,(300-y)/60);g.putImageData(d,0,0);return c};
  // le montagne: righe sottili sotto il profilo, più fitte dove il terreno scende, come nelle vecchie incisioni
  let grana=null;const caso1=x=>{if(!grana){let s=7919;grana=Float32Array.from({length:4096},()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return((s^s>>>14)>>>0)/2147483648-1})}const i=Math.floor(x),f=x-i,t=f*f*(3-2*f);return grana[i&4095]*(1-t)+grana[i+1&4095]*t},caso2=(x,y)=>{const i=Math.floor(y),f=y-i,t=f*f*(3-2*f);return caso1(x+i*61.7)*(1-t)+caso1(x+(i+1)*61.7)*t};
  const INCH={carta:[35,39,42],scuro:[238,233,221]};
  function monti(k,q,w,h,D,o){const[r,g,b]=INCH[o.carta?'carta':o.ink||'scuro'],im=k.createImageData(w,h),d=im.data,p=(o.piccolo?2.7:3.15)*D,aa=2.6/p,R=Math.max(1,Math.round(2*D)),W=w/D;for(let x=0;x<w;x++)q[x]+=(caso1(x/D*.13)*1.5+caso1(x/D*.47+500)*.7)*D;
    for(let x=0;x<w;x++){const X=x/D,pen=(q[Math.min(w-1,x+R)]-q[Math.max(0,x-R)])/(2*R),om=Math.max(.12,Math.min(.9,.36+pen+.24*caso1(X*.1+900))),so=Math.sin(X/13),q0=q[x];
      for(let y=Math.max(0,Math.floor(q0-2*D));y<h;y++){const e=y-q0;let v=Math.max(0,Math.min(1,D-Math.abs(e)+.5));if(e>0&&v<1){const pr=Math.min(1,e/(h*.62)),f=(e+caso2(X*.2,y/D*.2)*.7*D+6*D*pr*so)/p,t=Math.abs(f-Math.floor(f)-.5)*2;v=Math.max(v,Math.min(1,Math.max(0,(om*(1-.72*pr)-t)/aa+.5)))}
        if(v>0){const i=(y*w+x)*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255*v}}}k.putImageData(im,0,0);
    for(const z of o.bandiere||[])pianta(k,q,z,D,o,w)}
  // una bandiera piantata sul profilo, dove è successo qualcosa
  function pianta(k,q,i,D,o,w){const n=o.v.length,x=Math.round((o.x0+(o.x1-o.x0)*i/Math.max(1,n-1))*D),y=q[Math.max(0,Math.min(w-1,x))],a=(o.palo||19)*D,s=x>w-16*D?-1:1,ink=INCH[o.carta?'carta':o.ink||'scuro'],col='rgb('+ink+')';k.strokeStyle=col;k.lineWidth=1.8*D;k.lineCap='round';k.beginPath();k.moveTo(x,y);k.lineTo(x,y-a);k.stroke();k.fillStyle=o.carta||o.ink==='carta'?'#84280f':'#ff9779';k.beginPath();k.moveTo(x,y-a-D);k.lineTo(x+s*13*D,y-a+4.6*D);k.lineTo(x,y-a+10*D);k.fill();k.fillStyle=col;k.beginPath();k.arc(x,y,2.5*D,0,7);k.fill()}
  // o: tela, larghezza e altezza in px, valori, posto (mossa anche a metà strada), stile, ora, tinta, aperto (senza cornice), x0 x1 y0 y1, fondo
  function dipingi(o){const{c,W,H,v,stile}=o,D=o.dpr||Math.min(2,devicePixelRatio||1),w=Math.round(W*D),h=Math.round(H*D);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d'),rifai=()=>{c.base=null;dipingi(o)};
    const ch=[W,H,D,stile,o.ora,o.tinta,o.aperto,o.x0,o.x1,o.y0,o.y1,o.fondo,o.carta,o.ink,(o.bandiere||[]).join('.'),v.join()].join('|');
    if(!c.base||c.ch!==ch){c.ch=ch;const b=c.base={q:curva(v,w,o.x0*D,o.x1*D,o.y0*D,o.y1*D,(o.liscia||4)*D)},t=b.a=tela(w,h),k=t.getContext('2d'),{q}=b;
      if(stile==='tarsia'){const s=img('scuro',rifai),l=img('chiaro',rifai),metti=(i,f)=>{if(i.ok)k.drawImage(i,0,0,i.naturalWidth,i.naturalHeight,0,0,Math.max(w,h*5),h);else{k.fillStyle=f;k.fillRect(0,0,w,h)}};metti(s,'#33201a');k.save();sotto(k,q,w,h);k.clip();metti(l,'#e4c592');k.restore();
        const linea=(dy,l,f)=>{k.beginPath();for(let x=0;x<w;x++)x?k.lineTo(x,q[x]+dy):k.moveTo(x,q[x]+dy);k.lineWidth=l;k.strokeStyle=f;k.lineJoin='round';k.stroke()};linea(1.1*D,1.6*D,'rgba(60,32,12,.45)');const o_=k.createLinearGradient(0,0,w,0);[['#c48f45',0],['#f0cb85',.3],['#d8a457',.55],['#f3d293',.8],['#c9954a',1]].forEach(([x,p])=>o_.addColorStop(p,x));linea(0,1.7*D,o_)}
      else if(stile==='monti')monti(k,q,w,h,D,o);
      else if(stile==='colore'){if(!o.aperto){k.fillStyle=CAMPI[o.tinta];k.fillRect(0,0,w,h)}k.fillStyle=ROSA;sotto(k,q,w,h);k.fill()}
      else{const O_=CO[o.ora],acq=img('acqua-'+o.ora,rifai),rif=img('riflessi-'+o.ora,rifai),f=(o.fondo||300)*D;if(!o.aperto){const s=img(o.ora,rifai);b.ciel=tela(w,h);const z=b.ciel.getContext('2d');if(s.ok)z.drawImage(s,0,s.naturalHeight*.42,s.naturalWidth,s.naturalHeight*.58,0,0,w,h);else{z.fillStyle=o.ora==='notte'?'#123a4b':'#fcb794';z.fillRect(0,0,w,h)}}
        versa(k,acq,q,w,h,f,D,O_.fondo);b.r=tela(w,h);versa(b.r.getContext('2d'),rif,q,w,h,f,D,O_.fondo);b.t=tela(w,h)}}
    const b=c.base,n=v.length,px=Math.max(0,Math.min(w-1,(o.x0+(o.x1-o.x0)*(n>1?o.posto/(n-1):o.posto))*D)),py=b.q[Math.round(px)];g.clearRect(0,0,w,h);
    if(b.r){const O_=CO[o.ora],k=o.piccolo?.5:1,fz=o.nudo?O_.f*.36:O_.f,ys=py-(o.ora==='notte'?16:3)*D*k;if(b.ciel)g.drawImage(b.ciel,0,0);const R=O_.al*D*k,gr=g.createRadialGradient(px,ys,0,px,ys,R);gr.addColorStop(0,`rgba(${O_.luce},${fz})`);gr.addColorStop(.28,`rgba(${O_.luce},${fz*.42})`);gr.addColorStop(1,`rgba(${O_.luce},0)`);g.fillStyle=gr;g.fillRect(px-R,ys-R,2*R,2*R);if(!o.nudo){g.fillStyle=O_.disco;g.beginPath();g.arc(px,ys,O_.r*D*k,0,7);g.fill()}
      g.drawImage(b.a,0,0);const t=b.t.getContext('2d');t.globalCompositeOperation='source-over';t.clearRect(0,0,w,h);t.drawImage(conoLuce(),px-180*D*k,py-2*D,360*D*k,Math.min(300,o.fondo||300)*D);t.globalCompositeOperation='source-in';t.drawImage(b.r,0,0);g.globalAlpha=o.nudo?.32:o.calmo?.5:1;g.drawImage(b.t,0,0);g.globalAlpha=1}
    else{g.drawImage(b.a,0,0);if(stile==='colore'&&o.segno!==false){g.fillStyle=NERO;g.beginPath();g.arc(px,py,(o.piccolo?4:7.5)*D,0,7);g.fill()}}
    return{x:px/D,y:py/D}}
  return{dipingi,img}})();
// il posto della mossa scorre invece di saltare
const Posto={v:0,a:0,t:0};
function scorriPosto(a,f){if(Posto.a===a&&!Posto.t){f();return}Posto.a=a;const da=Posto.v,t0=performance.now(),dur=Math.abs(a-da)>12||matchMedia('(prefers-reduced-motion:reduce)').matches?0:420;cancelAnimationFrame(Posto.t);const passo=t=>{const k=dur?Math.min(1,(t-t0)/dur):1,e=1-(1-k)**3;Posto.v=da+(a-da)*e;Posto.t=k<1?requestAnimationFrame(passo):0;f()};passo(t0)}
const replay=()=>ctx==='analisi'&&!!A&&!A.libera&&A.tab==='commento',conGraf=()=>replay()&&!A.prova&&!chiede&&!(chiamata&&chiamata.c===ctx);
// il legno e i colori dicono bianco e nero; le montagne salgono quando sta vincendo chi gioca
const verso=g=>S.aspetto.andamento==='monti'&&g.me==='b'&&g.mode!=='0'?-1:1,valori=a=>{const s=verso(a.g),v=a.val.map(x=>s*(x||0)),n=a.pp.length;while(v.length<n)v.push(v.length?v[v.length-1]:0);return v};
// al tramonto e di notte in fondo allo schermo c'è il mare: sta fermo mentre la pagina scorre, dietro ai tasti. Dove in fondo non ci sono tasti
// ma scritte, resta più basso
function mareggia(){const c=$('onda'),r=document.documentElement,s=r.dataset.scena,notte=s==='notte';c.hidden=!notte&&s!=='tramonto';if(c.hidden)return;
  const W=r.clientWidth,riva=(r.dataset.tab==='fine'||largo()&&/replay|esercizio/.test(r.dataset.modo)?28:RIVA)+Math.max(0,(parseFloat(getComputedStyle(document.body).getPropertyValue('--sotto'))||0)-23),H=riva+210;c.style.height=H+'px';r.style.setProperty('--riva',riva+'px');Onde.dipingi({c,W,H,v:[0,0],stile:'acqua',ora:s,aperto:true,x0:0,x1:W,y0:210,y1:210,fondo:notte?Math.max(120,riva*1.7):riva*6,nudo:notte,calmo:true,posto:notte?.74:.70})}
const RIVA=84;
// il grafico nella pagina: una striscia sopra i tasti
function andamento(){const b=$('andamento'),si=conGraf();b.hidden=!si;if(!si)return;const a=S.aspetto,n=A.pp.length,k=Math.min(A.i,n-1);b.setAttribute('aria-valuemax',n-1);b.setAttribute('aria-valuenow',k);b.setAttribute('aria-valuetext',k?num(k-1)+A.pp[k].san+', '+(F.analisi.val()?.t||''):'inizio della partita');
  let c=b.querySelector('canvas');if(!c){c=document.createElement('canvas');b.append(c,el('i'))}const W=b.clientWidth,H=b.clientHeight,ora=scenaDi(a,ctx)==='notte'?'notte':'tramonto';
  const mt=a.andamento==='monti',o={c,W,H,v:valori(A),stile:a.andamento,ora,tinta:tintaDi(a,ctx),x0:mt?12:0,x1:mt?W-18:W,y0:mt?24:a.andamento==='acqua'?16:6,y1:mt?H-8:H-6,fondo:H*1.15,liscia:2.5,piccolo:!mt,ink:scuro()?'scuro':'carta',palo:13,bandiere:mt?sbagliE(A):null};scorriPosto(k,()=>{const p=Onde.dipingi({...o,posto:Posto.v});b.style.setProperty('--qui',p.x+'px');b.style.setProperty('--quy',p.y+'px')})}
{const b=$('andamento');let giu=false,ult=-1;const va=e=>{if(!A)return;const q=b.getBoundingClientRect(),m=S.aspetto.andamento==='monti'?15:0,n=A.pp.length-1,i=Math.max(0,Math.min(n,Math.round((e.clientX-q.left-m)/(q.width-2*m)*n)));if(i!==ult){ult=i;vaiI(i)}};
  b.onpointerdown=e=>{giu=true;ult=-1;try{b.setPointerCapture(e.pointerId)}catch(x){}va(e)};b.onpointermove=e=>{if(giu)va(e)};b.onpointerup=b.onpointercancel=()=>{giu=false};b.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d&&A){e.preventDefault();e.stopPropagation();vaiI(Math.max(0,Math.min(A.pp.length-1,A.i+d)))}}}
