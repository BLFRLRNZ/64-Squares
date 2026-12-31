// ---------- il maestro senza Claude: l'occhio trova i fatti, le frasi li raccontano
// L'occhio del maestro: dalla posizione e dalle linee del motore ricava che cosa succede e perché. Niente testo, solo fatti controllati.
function Occhio(M){
const V={p:1,n:3,b:3,r:5,q:9,k:0},ic=c=>(8-+c[1])*8+c.charCodeAt(0)-97,nc=i=>'abcdefgh'[i&7]+(8-(i>>3));
const bianco=x=>x===x.toUpperCase(),low=x=>x.toLowerCase(),PZ=(k,w)=>w?k.toUpperCase():k;
const DIR={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};DIR.q=DIR.k=[...DIR.b,...DIR.r];
const CAV=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const va=(s,x,y)=>{const c=(s&7)+x,r=(s>>3)+y;return c<0||c>7||r<0||r>7?-1:r*8+c};
const volta=f=>{const x=f.split(' ');x[1]=x[1]==='w'?'b':'w';x[3]='-';return x.join(' ')};
// chi del colore w guarda la casa s
function guardano(b,s,w){const o=[];for(const[x,y]of CAV){const t=va(s,x,y);if(t>=0&&b[t]===(w?'N':'n'))o.push(t)}
  for(const x of[-1,1]){const t=va(s,x,w?1:-1);if(t>=0&&b[t]===(w?'P':'p'))o.push(t)}
  for(const[x,y]of DIR.q){let t=s,n=0;while((t=va(t,x,y))>=0){n++;const p=b[t];if(!p)continue;if(bianco(p)===w){const k=low(p),or=!x||!y;if(k==='q'||k===(or?'r':'b')||k==='k'&&n===1)o.push(t)}break}}
  return o}
// tutte le case che un pezzo tocca (fino al primo ostacolo compreso)
function tocca(b,s){const x=b[s],k=low(x),w=bianco(x),o=[];if(k==='p'){for(const d of[-1,1]){const t=va(s,d,w?-1:1);if(t>=0)o.push(t)}return o}
  if(k==='n'){for(const[c,r]of CAV){const t=va(s,c,r);if(t>=0)o.push(t)}return o}
  for(const[c,r]of DIR[k]){let t=s;while((t=va(t,c,r))>=0){o.push(t);if(b[t]||k==='k')break}}return o}
// lungo una linea di un pezzo: primo e secondo ostacolo avversario
function raggi(b,s){const k=low(b[s]),w=bianco(b[s]),o=[];if(!/[brq]/.test(k))return o;for(const[x,y]of DIR[k]){let t=s;const v=[];while((t=va(t,x,y))>=0&&v.length<2)if(b[t])v.push(t);if(v.length===2&&v.every(z=>bianco(b[z])!==w))o.push(v)}return o}
// m sta in linea tra a e c?
const tra=(a,m,c)=>{const dx=Math.sign((c&7)-(a&7)),dy=Math.sign((c>>3)-(a>>3));const X=Math.abs((c&7)-(a&7)),Y=Math.abs((c>>3)-(a>>3));if(X&&Y&&X!==Y)return false;let t=a;while((t=va(t,dx,dy))>=0&&t!==c)if(t===m)return true;return false};
const dist=(a,b)=>Math.max(Math.abs((a&7)-(b&7)),Math.abs((a>>3)-(b>>3)));
const mat=b=>b.reduce((s,x)=>s+(x?(bianco(x)?1:-1)*V[low(x)]:0),0),reDi=(b,w)=>b.indexOf(w?'K':'k');
const conta=b=>{const o={w:{p:0,n:0,b:0,r:0,q:0},b:{p:0,n:0,b:0,r:0,q:0}};for(const x of b)if(x&&low(x)!=='k')o[bianco(x)?'w':'b'][low(x)]++;return o};
const pezziSu=b=>b.filter(z=>z&&!/[pk]/i.test(z)).length;
// chi è bloccato davanti al proprio re, e da chi
function inchiodati(b,w){const r=reDi(b,w),o=[];if(r<0)return o;for(const[x,y]of DIR.q){let t=r,p=-1;while((t=va(t,x,y))>=0){const z=b[t];if(!z)continue;if(p<0){if(bianco(z)!==w)break;p=t;continue}if(bianco(z)!==w&&(low(z)==='q'||low(z)===(!x||!y?'r':'b')))o.push({s:p,da:t});break}}return o}
// difensori che possono davvero riprendere in s (quelli inchiodati fuori linea non contano)
function difese(b,s,w){const i=inchiodati(b,w),r=reDi(b,w);return guardano(b,s,w).filter(t=>{const x=i.find(z=>z.s===t);return!x||x.da===s||tra(x.da,s,r)})}
const LET={C:'n',A:'b',T:'r',D:'q',R:'k'};
function trovaM(p,s){if(/^O-O/.test(s)){const lu=s==='O-O-O';return p.leg.find(m=>low(p.b[m.f])==='k'&&(m.t&7)-(m.f&7)===(lu?-2:2))}const x=/^([CATDR])?([a-h])?([1-8])?x?([a-h][1-8])(?:=([CATD]))?$/.exec(s);if(!x)return null;const k=x[1]?LET[x[1]]:'p',t=ic(x[4]),v=p.leg.filter(m=>m.t===t&&low(p.b[m.f])===k&&(!x[2]||(m.f&7)===x[2].charCodeAt(0)-97)&&(!x[3]||8-(m.f>>3)===+x[3])&&(!x[5]||m.pr===LET[x[5]]));return v.length===1?v[0]:null}
function linea(fen,sans){const o=[];let f=fen;for(const s0 of sans){if(!s0)break;const s=s0.replace(/[+#]/g,''),p=M.foto(f),m=trovaM(p,s)||p.leg.find(m=>{const d=M.dopo(f,m.u);return d.san.replace(/[+#]/g,'')===s});if(!m)break;const d=M.dopo(f,m.u);o.push({u:m.u,san:d.san,k:low(p.b[ic(m.u)]),c:m.c,pr:m.pr,da:m.u.slice(0,2),a:m.u.slice(2,4),w:p.w,f,p,d,sc:d.sc,arr:/^O-O/.test(d.san),v:low(p.b[ic(m.u)])==='p'&&m.c&&!p.b[ic(m.u.slice(2,4))]?m.u[2]+m.u[1]:m.u.slice(2,4)});f=d.fen}return o}
// scacco matto in una per chi ha il tratto in questa posizione (mossa nulla inclusa)
// il meglio che w può prendere in c, contando le riprese
function prima(P,c,w){let g=-999;const Q=P.w===w?P:M.foto(volta(P.fen));for(const q of Q.leg)if(q.u.slice(2,4)===c){const v=M.guadagno(Q.fen,q.u);if(v>g)g=v}return g}
function matto1(fen){const p=M.foto(fen);for(const m of p.leg){const d=M.dopo(fen,m.u);if(d.san.endsWith('#'))return{u:m.u,k:low(p.b[ic(m.u)]),pr:m.pr,da:m.u.slice(0,2),a:m.u.slice(2,4),d}}return null}
// ---------- i disegni di matto: q è la posizione finale (il re del colore q.w è matto), x l'ultima mossa
function disegno(q,x){const b=q.b,w=q.w,r=reDi(b,w),me=!w,s=ic(x.a),k=low(b[s]),rg=r>>3,cl=r&7,base=w?7:0,fronte=w?-1:1,ch=guardano(b,r,me),mio=t=>t>=0&&b[t]&&bianco(b[t])===w,suo=(t,z)=>t>=0&&b[t]===PZ(z,me);
  const vicine=DIR.q.map(([a,c])=>va(r,a,c)).filter(t=>t>=0),libere=vicine.filter(t=>!mio(t)),bordo=rg===0||rg===7||cl===0||cl===7;
  const kc=low(b[ch[0]]??''),alf=[],cav=[],tor=[];b.forEach((z,i)=>{if(z&&bianco(z)===me){const l=low(z);if(l==='b')alf.push(i);if(l==='n')cav.push(i);if(l==='r')tor.push(i)}});
  if(ch.length>1)return'doppio';
  if(kc==='n'&&!libere.length)return'affogato';
  if(kc==='n'&&vicine.filter(mio).length>=vicine.length-1&&bordo)return'affogato';
  // corridoio: re sulla sua prima riga, torre o donna sulla riga, davanti i suoi pezzi
  if(/[rq]/.test(kc)&&rg===base&&(ch[0]>>3)===rg&&dist(ch[0],r)>=1){const dav=[-1,0,1].map(c=>va(r,c,fronte)).filter(t=>t>=0);if(dav.every(t=>mio(t)||guardano(b,t,me).length)&&dav.some(mio)&&dav.filter(t=>mio(t)).length>=dav.length-1&&!(dist(ch[0],r)===1&&kc==='q'))return'corridoio'}
  if(kc==='q'&&dist(ch[0],r)===1){const pr=guardano(b,ch[0],me);if((nc(ch[0])==='f7'||nc(ch[0])==='f2')&&nc(r)===(w?'e1':'e8')&&pr.some(t=>low(b[t])==='b'))return'barbiere';
    if(pr.length){const kk=low(b[pr[0]]);return'appoggiata'}}
  if(kc==='r'&&dist(ch[0],r)===1&&cav.some(t=>guardano(b,ch[0],me).includes(t))&&(cl===0||cl===7)&&(rg===0||rg===7))return'arabo';
  if(kc==='r'&&(ch[0]&7)===(r&7)&&(cl===0||cl===7)&&cav.some(t=>nc(t)===(w?(cl?'e2':'d2'):(cl?'e7':'d7'))))return'anastasia';
  if(kc==='b'&&alf.length>1){const o=alf.find(t=>t!==ch[0]);if(o!=null&&vicine.some(t=>!mio(t)&&guardano(b,t,me).includes(o)))return alf.length>1&&vicine.some(mio)&&cl<4&&rg===base?'boden':'due_alfieri'}
  if(kc==='r'&&nc(ch[0])===(w?'d1':'d8')&&nc(r)===(w?'e1':'e8')&&guardano(b,ch[0],me).some(t=>low(b[t])==='b'))return'opera';
  // scala: due torri, o torre e donna, su righe o colonne vicine, re al bordo
  if(/[rq]/.test(kc)&&bordo){const riga=(ch[0]>>3)===rg&&(rg===0||rg===7),col=(ch[0]&7)===cl&&(cl===0||cl===7);const alt=[...tor,...b.map((z,i)=>z===PZ('q',me)?i:-1).filter(i=>i>=0)].filter(t=>t!==ch[0]);
    if(riga&&alt.some(t=>Math.abs((t>>3)-rg)===1&&dist(t,r)>1)||col&&alt.some(t=>Math.abs((t&7)-cl)===1&&dist(t,r)>1))return'scala';
    const R=reDi(b,me);if((riga||col)&&dist(R,r)===2&&pezziSu(b.map(z=>z&&bianco(z)===me?z:''))===1)return kc==='r'?'torre_re':'donna_re'}
  if(k==='p'||kc==='p')return'pedone';if(kc==='n')return'cavallo';if(kc==='b')return'alfiere';if(kc==='r')return'torre';if(kc==='q')return'donna';return''}
// ---------- i motivi tattici dentro una linea: ogni evento dice a quale mossa nasce (i), a quale mossa rende (e) e chi sono i protagonisti
const VR={p:1,n:3,b:3,r:5,q:9,k:99};
const senza=(b,s)=>{const o=b.slice();o[s]='';return o};
// un pezzo è difeso anche da chi sta dietro a un attaccante sulla stessa linea
const difeso=(b,s)=>{const w=bianco(b[s]);if(guardano(b,s,w).length)return true;for(const g of guardano(b,s,!w))if(/[brq]/i.test(b[g])&&guardano(senza(b,g),s,w).length)return true;return false};
const appeso=(b,s)=>!difeso(b,s);
const malposto=(b,s)=>{const w=bianco(b[s]),at=guardano(b,s,!w);return at.length>0&&(appeso(b,s)||at.some(g=>VR[low(b[g])]<VR[low(b[s])]))};
const inMezzo=(a,c)=>{const o=[],dx=Math.sign((c&7)-(a&7)),dy=Math.sign((c>>3)-(a>>3)),X=Math.abs((c&7)-(a&7)),Y=Math.abs((c>>3)-(a>>3));if(X&&Y&&X!==Y||a===c)return o;let t=a;while((t=va(t,dx,dy))>=0&&t!==c)o.push(t);return o};
// il re di w è sotto scacco da chi
const scaccanti=(b,w)=>guardano(b,reDi(b,w),!w);
// intrappolato: tocca al suo colore, nessuna fuga regge
function chiuso(P,s){const b=P.b,w=bianco(b[s]),k=low(b[s]);if(P.w!==w||P.sc||k==='p'||k==='k')return false;if(inchiodati(b,w).some(x=>x.s===s)||!malposto(b,s))return false;for(const m of P.leg){if(m.f!==s)continue;if(m.c&&VR[m.c]>=VR[k])return false;const q=b.slice();q[m.t]=q[s];q[s]='';if(!malposto(q,m.t))return false}return true}
function eventi(L,pr){const E=[],N=L.length;if(!N)return E;const W=L[0].w,Z=[];for(let i=0;i<N;i+=2)Z.push(i);const segna=(t,i,e,o={})=>E.push({t,i,e,...o}),B=i=>L[i].p.b,A=i=>L[i].d.b,I=c=>ic(c);
  const S=(b,s)=>({k:low(b[s]),c:nc(s),w:bianco(b[s])});
  for(const i of Z){const m=L[i],b0=B(i),b1=A(i),s=I(m.a),f=I(m.da),k=m.pr||m.k,r=L[i+1],n=L[i+2],nn=L[i+4],reN=reDi(b1,!W),ch=m.sc?scaccanti(b1,!W):[];
    // ---- doppio attacco del pezzo mosso
    const bersagli=[];for(const t of tocca(b1,s)){const z=b1[t];if(!z||bianco(z)===W)continue;const kk=low(z);if(kk==='k'||VR[kk]>VR[k]||(appeso(b1,t)&&!tocca(b1,t).includes(s)))bersagli.push({k:kk,c:nc(t),w:!W})}
    const seri=bersagli.filter(x=>x.k!=='p'),stretto=!malposto(b1,s),prese=stretto?[]:m.d.leg.filter(q=>q.t===s),sicuro=stretto||!prese.length||!prese.some(q=>M.guadagno(m.d.fen,q.u)>0)||!!(n&&r.a!==m.a&&n.da===m.a&&n.c&&bersagli.some(z=>z.c===n.v)),lg=stretto?{}:{largo:1};
    if(m.san.endsWith('#'));else if(seri.length>1&&sicuro&&k!=='k')segna('forchetta',i,-1,{chi:S(b1,s),mira:seri.sort((x,y)=>VR[y.k]-VR[x.k]),...lg});
    else if(bersagli.length>1&&sicuro&&seri.length>0)segna('doppio',i,-1,{chi:S(b1,s),mira:bersagli.sort((x,y)=>VR[y.k]-VR[x.k])});
    else if(seri.length>1&&sicuro&&k==='k')segna('forchetta',i,-1,{chi:S(b1,s),mira:seri.sort((x,y)=>VR[y.k]-VR[x.k]),...lg});
    // re o donna colpiti insieme a un pezzo, e il pezzo colpito può solo darsi in cambio di chi attacca
    else if(seri.length>1&&r&&n&&r.a===m.a&&n.a===m.a&&seri.some(z=>z.c===r.da)&&k!=='k')segna('forchetta',i,-1,{chi:S(b1,s),mira:seri.sort((x,y)=>VR[y.k]-VR[x.k]),largo:1,darsi:1});
    // ---- scacchi particolari
    if(ch.length>1)segna('scacco_doppio',i,i,{chi:ch.map(t=>S(b1,t))});else if(ch.length===1&&ch[0]!==s&&!m.arr)segna('scacco_scoperta',i,i,{dietro:S(b1,ch[0]),mosso:S(b1,s)});
    // ---- inchiodature che contano: il pezzo inchiodato non può catturare, o non può scappare
    for(const x of inchiodati(b1,!W)){const z=x.s,raggio=[x.da,...inMezzo(x.da,reN)],kz=low(b1[z]);
      for(const t of tocca(b1,z)){const y=b1[t];if(!y||bianco(y)!==W||raggio.includes(t))continue;if(VR[low(y)]>VR[kz]||appeso(b1,t))segna('inchiodato_fermo',i,t===s?i:-1,{chi:S(b1,z),da:S(b1,x.da),dietro:{k:'k',c:nc(reN),w:!W},salva:S(b1,t),nuova:!inchiodati(b0,!W).some(q=>q.s===z&&q.da===x.da)})}
      for(const g of guardano(b1,z,W))if(raggio.includes(g)){const kg=low(b1[g]);if(VR[kz]>VR[kg]||appeso(b1,z)&&!tocca(b1,z).includes(g)&&tocca(b1,z).some(t=>!raggio.includes(t)&&!(b1[t]&&bianco(b1[t])===!W)))segna('inchiodatura',i,-1,{chi:S(b1,g),v:S(b1,z),dietro:{k:'k',c:nc(reN),w:!W},nuova:!inchiodati(b0,!W).some(q=>q.s===z&&q.da===x.da)})}}
    // inchiodatura davanti a un pezzo che vale di più
    for(const g of b1.keys())if(b1[g]&&bianco(b1[g])===W&&/[brq]/i.test(b1[g]))for(const[p1,p2]of raggi(b1,g)){const k1=low(b1[p1]),k2=low(b1[p2]);if(k2==='k'||k1==='k'||k1==='p')continue;if(VR[k2]>VR[k1]&&VR[k2]>VR[low(b1[g])]&&(VR[k1]>=VR[low(b1[g])]||guardano(b1,p1,W).length>guardano(b1,p1,!W).length))segna('inchiodatura_rel',i,-1,{chi:S(b1,g),v:S(b1,p1),dietro:S(b1,p2),nuova:g===s})}
    if(i===0){// ---- pezzo lasciato lì: la prima mossa lo prende e basta
      if(m.c&&m.c!=='p'&&appeso(b0,s)&&!(pr&&pr.c&&VR[pr.c]>=VR[m.c]&&pr.a===m.a)&&(N<4||mat(A(Math.min(2,N-1)))*(W?1:-1)>=mat(b1)*(W?1:-1)))segna('presa',0,0,{v:S(b0,s)})}
    // ---- quello che segue guarda coppie di mosse
    if(!r||!n)continue;const bR=A(i+1),t=I(n.a),fn=I(n.da),kn=n.k,mossoLi=r.a===m.a,cv=n.v||n.a,tv=I(cv);
    // attacco di scoperta: chi cattura era coperto dal pezzo mosso
    if(n.c&&!m.arr&&inMezzo(fn,t).includes(f)&&r.a!==n.a&&n.a!==m.a&&n.da!==m.a)segna('scoperta',i,i+2,{dietro:S(bR,fn),v:S(bR,tv),mosso:S(b1,s)});
    // infilata: il pezzo davanti si sposta, cade quello dietro
    if(n.c&&/[brq]/.test(kn)&&!n.san.endsWith('#')&&r.a!==n.a&&inMezzo(fn,t).includes(I(r.da))&&VR[r.k]>VR[n.c]&&malposto(bR,t))segna('infilata',i,i+2,{chi:S(bR,fn),davanti:{k:r.k,c:r.da,w:!W},v:S(bR,t),nuova:n.da===m.a});
    else if(n.c&&/[brq]/.test(kn)&&!n.san.endsWith('#')&&r.a!==n.a&&inMezzo(fn,t).includes(I(r.da))){if(VR[r.k]>VR[n.c]&&M.guadagno(L[i+1].d.fen,n.u)>=80)segna('infilata',i,i+2,{chi:S(bR,fn),davanti:{k:r.k,c:r.da,w:!W},v:S(bR,t),nuova:n.da===m.a,largo:1});
      else if(VR[r.k]<=VR[n.c]&&r.k!=='p'&&(m.sc||tocca(b1,s).includes(I(r.da)))&&M.guadagno(L[i+1].d.fen,n.u)>=80)segna('scopre',i,i+2,{chi:S(bR,fn),davanti:{k:r.k,c:r.da,w:!W},v:S(bR,t),largo:1,sc:m.sc})}
    // la stessa infilata, ma prima di prendere dietro c'è ancora uno scacco
    if(nn&&nn.c&&n.sc&&/[brq]/.test(nn.k)&&!nn.san.endsWith('#')&&n.a!==nn.da){const t4=I(nn.v),f4=I(nn.da),b3=A(i+3);if(b1[f4]&&bianco(b1[f4])===W&&b1[t4]&&bianco(b1[t4])!==W&&r.k==='k'&&inMezzo(f4,t4).includes(I(r.da))&&nn.v===nn.a&&L[i+3].a!==nn.a&&VR[low(b1[t4])]>=3&&M.guadagno(L[i+3].d.fen,nn.u)>=80)segna('infilata',i,i+4,{chi:S(b1,f4),davanti:{k:'k',c:r.da,w:!W},v:S(b1,t4),nuova:nn.da===m.a,largo:1})}
    // un proprio pezzo inchiodato si libera, e quello che non poteva prendere adesso prende
    if(n.c&&n.da!==m.a&&!m.p.sc&&inchiodati(b0,W).some(z=>z.s===I(casaPrima(L,i,i+2)))&&!m.p.leg.some(q=>q.u===n.u)&&b0[t]&&bianco(b0[t])!==W&&tocca(b0,fn).includes(t))segna('schioda',i,i+2,{chi:S(b0,fn),v:S(b0,t),largo:1});
    // raggi X: due pezzi in fila sulla stessa casa, attraverso quello avversario che riprende
    if(n.c&&r.a===n.a&&r.k!=='k'&&m.a===r.a&&inMezzo(fn,t).includes(I(r.da)))segna('raggi',i,i+2,{chi:S(bR,fn),mezzo:{k:r.k,c:r.da,w:!W},c:m.a});
    // deviazione: il difensore è costretto a lasciare la casa (cattura, promozione o matto)
    const forzata=mossoLi||m.sc,guardiaPrima=tocca(b1,I(r.da)).includes(t),guardiaDopo=tocca(bR,I(r.a)).includes(t),spinta=n.pr&&(t&7)===(I(r.da)&7)&&tocca(b1,I(r.da)).includes(fn);
    if((n.c||n.pr||n.san.endsWith('#'))&&!(n.c&&VR[n.c]>VR[kn])&&(!m.c||VR[m.c]<VR[m.k])&&n.a!==r.a&&n.a!==m.a&&forzata&&(guardiaPrima||spinta)&&!guardiaDopo)segna(n.c||n.pr?'deviazione':'deviazione_matto',i,i+2,{guardia:{k:r.k,c:r.da,w:!W},v:n.c?S(bR,t):null,casa:n.a,riprende:mossoLi,matto:n.san.endsWith('#'),prom:!!n.pr});
    // la stessa cosa dentro uno scambio alla pari: chi riprende lascia il suo posto di guardia
    else if(n.c&&mossoLi&&guardiaPrima&&!guardiaDopo&&n.a!==m.a&&!(VR[n.c]>VR[kn])&&appeso(bR,t))segna('deviazione',i,i+2,{guardia:{k:r.k,c:r.da,w:!W},v:S(bR,t),casa:n.a,riprende:true,largo:1,scambio:1});
    // sovraccarico: come la deviazione, ma il pezzo preso vale più di chi lo prende
    else if(n.c&&VR[n.c]>VR[kn]&&mossoLi&&guardiaPrima&&!guardiaDopo&&n.a!==m.a&&difesaSola(b1,t,I(r.da)))segna('sovraccarico',i,i+2,{guardia:{k:r.k,c:r.da,w:!W},v:S(bR,t),casa:n.a});
    // adescamento: re, donna o torre catturano e finiscono dove li si colpisce
    if(mossoLi&&/[kqr]/.test(r.k)&&guardano(A(i+2),t===s?s:s,W).includes(t)&&(r.k==='k'||nn&&nn.a===m.a))segna('adescamento',i,i+2,{esca:{k:r.k,c:r.da,w:!W},casa:m.a});
    // sgombero: la mossa libera la casa o la linea che serve a un altro pezzo a lunga gittata
    if(!n.c&&(/[brq]/.test(kn)||kn==='p'&&m.da===n.a)&&!m.pr&&m.a!==n.da&&m.a!==n.a&&!L[i+2].p.sc&&(!n.sc||r.k!=='k')&&(m.da===n.a||inMezzo(fn,t).includes(f))&&(!m.c||malposto(b1,s)))segna('sgombero',i,i+2,{chi:{k:kn,c:n.da,w:W},casa:m.da,linea:m.da!==n.a});
    // linea aperta: dopo la presa si libera una colonna o una diagonale, e la mossa dopo passa proprio di lì
    if(mossoLi&&/[brq]/.test(kn)&&n.da!==m.a){const via=inMezzo(fn,t).find(z=>b0[z]&&!bR[z]&&bianco(b0[z])!==W);if(via!=null)segna('apre_linea',i,i+2,{chi:{k:kn,c:n.da,w:W},casa:nc(via),col:(fn&7)===(t&7)?'abcdefgh'[fn&7]:null,diag:(fn&7)!==(t&7)&&(fn>>3)!==(t>>3)})}
    // difensore eliminato
    if(!n.p.sc||true){const cattura=n.c&&kn!=='k'&&VR[n.c]<=VR[kn]&&appeso(bR,t)&&r.a!==n.a,cattL=n.c&&r.a!==n.a&&appeso(bR,t)&&guardano(b0,t,!W).length===1;if((n.san.endsWith('#')||cattura||cattL)&&m.a!==n.da&&b0[s]&&guardano(b0,t,!W).includes(s))segna('difensore',i,i+2,{guardia:S(b0,s),v:n.c?S(bR,t):null,casa:n.a,matto:n.san.endsWith('#'),...(m.sc||m.p.sc||!cattura&&!n.san.endsWith('#')?{largo:1}:{})})}
    if(nn&&nn.c&&(n.c||n.sc)&&(m.c||m.sc)){const t4=I(nn.v),b3=A(i+3),dov=(()=>{let c=nn.v;for(let x=i+3;x>i;x-=2)if(L[x].a===c)c=L[x].da;return c})(),d4=I(dov);if(b1[d4]&&bianco(b1[d4])!==W&&dov!==r.da&&appeso(b3,t4)&&!appeso(b0,d4)){const g=I(r.da);if(mossoLi&&tocca(b1,g).includes(d4)&&(n.a===m.a||!tocca(bR,I(r.a)).includes(d4)))segna('deviazione',i,i+4,{guardia:{k:r.k,c:r.da,w:!W},v:S(b1,d4),casa:nn.a,riprende:true,largo:1,scambio:1});
      else if(m.c&&m.c!=='p'&&guardano(b0,d4,!W).includes(s)&&guardano(b0,d4,!W).length===1)segna('difensore',i,i+4,{guardia:S(b0,s),v:S(b0,d4),casa:nn.a,largo:1})}}
    // un pezzo messo in mezzo per parare lo scacco, e subito perso
    if(m.sc&&r.k!=='k'&&!r.c&&r.k!=='p'&&n.c&&n.a===r.a)segna('frappone',i,i+2,{v:{k:r.k,c:r.a,w:!W},da:r.da,largo:1});
    // scacco a cui si risponde solo dando un pezzo più grosso
    if(m.sc&&mossoLi&&n.c&&n.a===m.a&&VR[r.k]>VR[k]+1&&r.k!=='k')segna('costringe',i,i+2,{v:{k:r.k,c:r.da,w:!W},largo:1,risposte:m.d.leg.length});
    // interferenza: un pezzo si mette tra il difensore e quello che difendeva
    if(n.c||n.san.endsWith('#')){const tt=n.c?tv:t;for(const [chi,casa,bx] of [['noi',s,b0],['loro',I(r.a),b1]]){if(chi==='loro'&&r.k==='k'&&(n.san.endsWith('#')||!m.sc))continue;const dif=guardano(bx,tt,!W).filter(g=>/[brq]/i.test(bx[g])&&inMezzo(g,tt).includes(casa)&&(chi==='noi'||bx[g]===bR[g]));if(dif.length&&(n.san.endsWith('#')&&bx[dif[0]]===bR[dif[0]]||n.c&&appeso(bR,tt))&&!(chi==='noi'&&(m.a===n.a||n.da===m.a&&m.sc)))segna('interferenza',i,i+2,{guardia:S(bx,dif[0]),v:n.c?S(bR,tt):null,casa:nc(casa),chi,autogol:chi==='loro'})}}
    // mossa intermedia: prima di riprendere c'è di meglio
    const prima=i>=2?L[i-1]:pr;if(n.c&&prima&&prima.c&&prima.a===n.a&&m.a!==n.a&&!guardano(b1,t,!W).includes(I(r.da))&&m.p.leg.some(q=>q.u===n.u))segna('intermezzo',i,i+2,{casa:n.a,v:S(b0,t)});
    // pezzo in trappola
    if(n.c&&n.c!=='p'){const q=r.a===n.a?I(r.da):t;if(chiuso(L[i+1].p,q))segna('trappola',i,i+2,{v:S(b1,q),chi:S(b1,s)})}
  }
  const pp=L.findIndex((l,i)=>!(i%2)&&l.pr);if(pp>=0)segna('promozione',pp,pp,{c:L[pp].a,da:L[pp].da,pr:L[pp].pr});
  // sacrificio: un pezzo va dove si può prendere, l'altro lo prende e non si riprende subito alla pari
  for(const i of Z){const m=L[i],r=L[i+1],n=L[i+2];if(!r||r.a!==m.a||!r.c)continue;const costo=VR[m.pr||m.k]-(m.c?VR[m.c]:0);if(costo<2||m.k==='k')continue;if(n&&n.a===m.a&&n.c&&VR[n.c]>=costo-1&&!n.san.endsWith('#'))continue;segna('sacrificio',i,-1,{chi:{k:m.pr||m.k,c:m.a,w:W},per:m.c||'',da:{k:r.k,c:r.da,w:!W},costo})}
  return E}
const casaPrima=(L,j,t)=>{let q=L[t].da;for(let x=t-2;x>=j;x-=2)if(L[x].a===q)q=L[x].da;return q};
const difesaSola=(b,s,g)=>{const x=guardano(b,s,bianco(b[s]));return x.length===1&&x[0]===g};
// ---------- la storia di un colpo: dall'incasso si torna indietro e si tiene solo ciò che lo ha reso possibile
const PESO={scoperta:9.4,forchetta:9.35,trappola:9.3,infilata:9.2,costringe:8.3,frappone:8.35,gia_sotto:6.8,rinforzo:6.3,sovraccarico:9.05,deviazione:9,difensore:8.9,interferenza:8.8,inchiodatura:8.6,raggi:8.5,scopre:8.25,schioda:8.3,apre_linea:7.9,due_compiti:7.8,matto_e:8.4,inchiodatura_rel:8.2,minaccia_matto:8,intermezzo:7.6,scacco_doppio:7.4,doppio:7.2,adescamento:6.6,sgombero:6.4,conta:6.2,scacco_attacco:5.4,attacco:5};
// dove stava, subito dopo la mossa j, il pezzo che muove in t; e quello che in t viene preso
const casaDi=(L,j,t)=>{let q=L[t].da;for(let x=t-2;x>j;x-=2)if(L[x].a===q)q=L[x].da;return q},casaDel=(L,j,t)=>{let c=L[t].v;for(let x=t-1;x>j;x-=2)if(L[x].a===c)c=L[x].da;return c};
const pagaF=(L,j,t,e)=>!!L[t].c&&e.mira.some(z=>z.c===casaDel(L,j,t))&&(casaDi(L,j,t)===L[j].a||L[j+1]&&L[j+1].a===L[j].a&&L[t].a===L[j].a||t===j+2);
function storia(L,E,k,tutte){const utili=new Set([k]),P=[];if(tutte)for(let j=k-2;j>=0;j-=2)utili.add(j);for(let j=k-2;j>=0;j-=2){const v=E.filter(e=>{if(e.i!==j)return false;if(/^(scacco_doppio|scacco_scoperta|sacrificio)$/.test(e.t)||tutte&&(e.t==='promozione'||e.t==='presa'))return true;const dopo=[...utili].filter(t=>t>j);
    if(e.t==='forchetta'||e.t==='doppio')return dopo.some(t=>pagaF(L,j,t,e));
    if(e.t==='inchiodatura'||e.t==='inchiodatura_rel')return dopo.some(t=>L[t].c&&casaDel(L,j,t)===e.v.c);
    if(e.t==='inchiodato_fermo')return e.salva.c===L[j].a||dopo.some(t=>L[t].a===e.salva.c);
    return e.e>j&&utili.has(e.e)});
  if(v.length){utili.add(j);for(const e of v)e.paga=(e.t==='forchetta'||e.t==='doppio')?pagaF(L,j,k,e):/^inchiodatura/.test(e.t)?!!L[k].c&&casaDel(L,j,k)===e.v.c:e.e===k}P.unshift({i:j,m:L[j],ev:v})}return P}
// perché non si può semplicemente riprendere in s: per ogni ripresa che sembra buona, che cosa succede dopo. q è la posizione dopo la presa
function ripresa(q,s){const out=[];for(const m of q.leg){if(m.t!==s)continue;if(M.guadagno(q.fen,m.u)<-20)continue;const d=M.dopo(q.fen,m.u);if(!d||d.fine)return null;const G={k:low(q.b[m.f]),c:nc(m.f),w:q.w},m1=matto1(d.fen);if(m1){out.push({t:'matto',G,x:m1});continue}
    let b=null;for(const z of d.leg){if(!z.c||z.t===s)continue;const g=M.guadagno(d.fen,z.u);if(g>=150&&(!b||g>b.g)&&malposto(d.b,z.t))b={g,k:z.c,c:nc(z.t),da:nc(z.f)}}if(!b)return null;out.push({t:guardano(q.b,ic(b.c),q.w).includes(m.f)?'due_compiti':'altro',G,V:{k:b.k,c:b.c,w:q.w}})}return out.length?out:null}
// ---------- che cosa ottiene chi muove per primo nella linea, e con quale meccanismo. pr è la mossa di prima, se si conosce
// dopo la presa k0, che cos'altro si guadagna lungo la linea e come: un secondo colpo con gli stessi campi del primo
function ancora(r,L,E,k0){const w=r.w,N=L.length;let b=null;for(let t=k0+2;t<N;t+=2){if(!L[t].c||V[L[t].c]<3||L[t].a===L[k0].a&&t===k0+2)continue;const ric=L[t+1]&&L[t+1].a===L[t].a&&L[t+1].c?V[L[t].k]:0,pag=L[t-1].c&&L[t-1].a===L[t].a?V[L[t-1].c]:0;if(V[L[t].c]-ric-pag<2)continue;
    for(const e of E){if(e.i<k0||e.i>t||PESO[e.t]==null||/^(conta|attacco|gia_sotto|rinforzo|intermezzo|frappone|costringe)$/.test(e.t))continue;const ok=(e.t==='forchetta'||e.t==='doppio')?pagaF(L,e.i,t,e):/^inchiodatura/.test(e.t)?e.nuova&&casaDel(L,e.i,t)===e.v.c:e.e===t;if(!ok)continue;const v=PESO[e.t]-(t-k0)*.3-(e.i-k0)*.2;if(b&&b.v>=v)continue;const o={...e};
      if(e.t==='forchetta'||e.t==='doppio'){const c=casaDel(L,e.i,t),z=e.mira.find(q=>q.c===c),a=[z,...e.mira.filter(q=>q.c!==c)].slice(0,2);if(a[1].k==='k'||V[a[1].k]>V[a[0].k])a.reverse();o.mira=a}
      if(e.t==='scoperta'){const M0=L[e.i];o.scacco=M0.sc&&!guardano(M0.d.b,reDi(M0.d.b,!w),w).includes(ic(M0.a));o.conScacco=M0.sc}
      b={v,o,t}}}
  if(!b)return null;const{t,i,e,largo,paga,v:vv,...z}=b.o;return{...z,vev:vv,x:r.x,L,w,E,tipo:t,i,k:b.t,y:L[b.t],m:L[i],passi:[],net:r.net,preso:{k:L[b.t].c,c:L[b.t].v,w:!w,c0:casaDel(L,-1,b.t)}}}
// un pezzo a lunga gittata sostiene la presa in t da dietro a un compagno?
const dietroDi=(b,s,t,w)=>{const k=low(b[s]),or=(s&7)===(t&7)||(s>>3)===(t>>3),di=Math.abs((s&7)-(t&7))===Math.abs((s>>3)-(t>>3));if(!(or&&k!=='b'||di&&k!=='r'))return false;const v=inMezzo(s,t).filter(z=>b[z]);return v.length===1&&bianco(b[v[0]])===w&&tocca(b,v[0]).includes(t)};
const prom0=L=>L.some((l,i)=>!(i%2)&&l.pr);
const memoC=new Map();function colpo(fen,sans,pr){const ch=fen+'|'+sans.join(' ')+'|'+(pr?pr.u+pr.c:'');if(memoC.has(ch))return memoC.get(ch);if(memoC.size>500)memoC.clear();const r=colpo0(fen,sans,pr);if(r&&r.preso&&r.preso.c0&&r.L&&r.L[0]){const z=r.L[0].p.b[ic(r.preso.c0)];if(z&&bianco(z)===r.preso.w&&low(z)!==r.preso.k)r.preso={...r.preso,k:low(z)}}memoC.set(ch,r);return r}
function colpo0(fen,sans,pr){const L=linea(fen,sans);if(!L.length)return null;const w=L[0].w,s=w?1:-1,b0=L[0].p.b,m0=mat(b0),x=L[0],r={x,L,w,tipo:'posizione',tipi:[],net:0,i:0,passi:[]},E=r.E=eventi(L,pr),N=L.length;
  const ult=L[N-1];if(ult.san.endsWith('#')&&ult.w===w){r.tipo='matto';r.n=(N+1)>>1;r.ultima=ult;r.disegno=disegno(ult.d,ult);r.k=N-1;r.passi=storia(L,E,N-1,true);r.fermo=E.find(e=>e.t==='inchiodato_fermo'&&e.i===N-1&&e.salva.c===ult.a)||null;r.tipi=['matto',...new Set(r.passi.flatMap(p=>p.ev.map(e=>e.t)))];const sa=r.passi.find(p=>p.ev.some(e=>e.t==='sacrificio'));if(sa)r.sacrificio=sa.m;return r}
  // guadagno netto, contando se in fondo si può ancora riprendere
  const m=L.map(l=>s*(mat(l.d.b)-m0));let net=m[m.length-1];const f=ult.d;let pend=0;
  if(ult.c){let g=0;for(const q of f.leg)if(q.u.slice(2,4)===ult.a){const v=M.guadagno(f.fen,q.u);if(v>g)g=v}g=Math.round(g/100);pend=ult.w===w?g:0;net+=ult.w===w?-g:g}
  r.net=net;if(net<1){if(N>=7&&L.every((l,i)=>i%2||l.sc)&&L.some((l,i)=>i>1&&l.f.split(' ').slice(0,2).join()===L[i%2].f.split(' ').slice(0,2).join()))r.tipo='perpetuo';return r}
  const prom=L.findIndex((l,i)=>!(i%2)&&l.pr);
  // la cattura che conta: quella col valore più vicino al guadagno
  let k=-1,kd=99,primo=-1;for(let i=0;i<N;i+=2)if(L[i].c){if(i>1&&L[i-1].c&&L[i-1].a===L[i].a&&L[i-2].a===L[i].a&&L[i-2].c)continue;let v=i>0&&L[i-1].c&&L[i-1].a===L[i].a?-V[L[i-1].c]:0,j=i;for(;j<N&&L[j].c&&L[j].a===L[i].a;j++)v+=(j%2?-1:1)*V[L[j].c];if(j===N)v-=pend;if(primo<0&&v>=Math.max(1,.6*net))primo=i;const d=Math.abs(v-net)+(v!==V[L[i].c]?.2:0);if(d<kd-1e-6){k=i;kd=d}}
  if(primo>=0&&primo<k)k=primo;
  if(k>0&&primo<0||k>0&&primo===k){const L1=L[k-1],q0=L.findIndex((l,i)=>!(i%2)&&i<k&&l.c&&l.c!=='p'&&!(L[i+1]&&L[i+1].a===l.a));if(L1.a===L[k].a&&!L1.c&&!L[k-2].sc&&q0>=0&&V[L[q0].c]>=.3*net)k=q0}
  // la prima mossa prende un pezzo che nessuno difende: è quello il colpo, anche se poi cade altro
  if(k>0&&x.c&&x.c!=='p'&&!prom0(L)&&appeso(b0,ic(x.v))&&V[x.c]>=.4*net)k=0;
  if(prom>=0&&(k<0||kd>=2||net-V[L[k].c]>=5||L[prom].a===(L[k]||{}).a)){r.tipo='promozione';r.tipi=['promozione'];r.i=r.k=prom;r.y=L[prom];let q=L[prom].da;for(let j=prom-2;j>=0;j-=2)if(L[j].a===q)q=L[j].da;r.pedone=q;r.passi=storia(L,E,prom);r.m=L[prom];
    // il colpo che apre la strada al pedone
    for(const P of r.passi)for(const e of P.ev)if(/^(deviazione|difensore|sgombero|interferenza|sovraccarico|adescamento)$/.test(e.t)){r.via=e;r.tipi.push(e.t)}return r}
  if(k<0)return r;
  const y=L[k];r.k=k;r.y=y;r.preso={k:y.c,c:y.v,w:!w};const doveEra=i=>casaDel(L,i,k);r.preso.c0=doveEra(-1);
  if(k===0){r.tipo='presa';r.tipi=['presa'];r.riprende=x.d.leg.some(q=>q.u.slice(2,4)===x.a);const t=ic(x.v),d0=guardano(b0,t,!w),d1=difese(b0,t,!w),at=guardano(b0,t,w);r.dif=d0.length;r.att=at.length;
    if(!d0.length&&!r.riprende)r.come='indifeso';else if(!r.riprende&&d0.length>0){r.come='inchiodato';const i=inchiodati(b0,!w).find(z=>d0.includes(z.s));if(i)r.bloccato={k:low(b0[i.s]),c:nc(i.s),da:nc(i.da)};else r.come='protetto_male'}else if(V[x.k]<V[x.c])r.come='vale_meno';else{const no=!(L[1]&&L[1].a===x.a)&&ripresa(x.d,ic(x.a));if(no&&no.length){r.come='trappola_ripresa';r.no=no[0]}else if(at.length>d0.length)r.come='conta';else r.come='altro'}
    if(r.come!=='indifeso'){const z=inchiodati(b0,!w).find(z=>z.s===t&&z.da!==ic(x.da));if(z)r.era={k:low(b0[reDi(b0,!w)]),c:nc(reDi(b0,!w))};}
    r.dopo=ancora(r,L,E,0);r.fermo=E.find(e=>e.t==='inchiodato_fermo'&&e.i===0&&e.salva.c===x.a)||null;return r}
  // il meccanismo: gli eventi che portano dritti all'incasso, il più preciso e il più vicino
  const passi=r.passi=storia(L,E,k),trovati=[],segna=(t,i,v,o={})=>trovati.push({...o,t,i,peso:v-(k-i-2)*.5});
  for(const P of passi)for(const e of P.ev){if(!e.paga||PESO[e.t]==null)continue;const i=P.i,M0=P.m,sac=P.ev.find(z=>z.t==='sacrificio')||null;
    if(e.t==='forchetta'||e.t==='doppio'){const c=doveEra(i),z=e.mira.find(t=>t.c===c),a=[z,...e.mira.filter(t=>t.c!==c)].slice(0,2);if(a[1].k==='k'||V[a[1].k]>V[a[0].k])a.reverse();segna(e.t,i,PESO[e.t],{mira:a,tutti:e.mira,chi:e.chi,sac})}
    else if(e.t==='scoperta')segna('scoperta',i,PESO.scoperta,{dietro:e.dietro,mosso:e.mosso,scacco:M0.sc&&!guardano(M0.d.b,reDi(M0.d.b,!w),w).includes(ic(M0.a)),conScacco:M0.sc,sac});
    else if(/^inchiodatura/.test(e.t))segna(e.t,i,PESO[e.t]-(e.nuova?0:1.8),{chi:e.chi,dietro:e.dietro,gia:!e.nuova,sac});
    else if(e.t==='infilata')segna('infilata',i,PESO.infilata-(e.davanti.k==='k'&&!M0.sc?3:0),{davanti:e.davanti,con2:e.chi,sac});
    else if(e.t==='adescamento')segna('adescamento',i,PESO.adescamento,{esca:e.esca,casa:e.casa,poi:L[i+2],sac});
    else segna(e.t,i,PESO[e.t],{...e,sac})}
  // scacco di scoperta o doppio col pezzo che si muove: il pezzo mosso prende a mani libere
  for(const P of passi){const e=P.ev.find(z=>z.t==='scacco_scoperta'||z.t==='scacco_doppio');if(e&&casaDi(L,P.i,k)===P.m.a&&k===P.i+2&&tocca(P.m.d.b,ic(P.m.a)).includes(ic(doveEra(P.i))))segna(e.t==='scacco_doppio'?'scacco_doppio':'scoperta',P.i,9.38,{dietro:e.dietro||e.chi.find(z=>z.c!==P.m.a),scacco:true,conScacco:true,mosso:{k:P.m.k,c:P.m.a,w}})}
  // scoperta in cui il bersaglio può solo darsi in cambio del pezzo scoperto
  for(const P of passi){const e=P.ev.find(z=>z.t==='scacco_scoperta'),rr=L[P.i+1];if(e&&rr&&rr.c&&rr.a===e.dietro.c&&y.a===rr.a&&k===P.i+2&&tocca(P.m.d.b,ic(e.dietro.c)).includes(ic(rr.da)))segna('scoperta',P.i,9.36,{dietro:e.dietro,mosso:e.mosso,scacco:true,conScacco:true,darsi:1})}
  // un colpo della prima mossa che incassa altrove, lungo la stessa linea
  if(!trovati.length)for(let t=2;t<N;t+=2){if(t===k||!L[t].c||V[L[t].c]<3)continue;for(const e of E){if(e.i!==0||PESO[e.t]==null)continue;const ok=(e.t==='forchetta'||e.t==='doppio')?pagaF(L,0,t,e):/^inchiodatura/.test(e.t)?e.nuova&&casaDel(L,0,t)===e.v.c:e.e===t;if(!ok)continue;const o={...e};if(e.t==='forchetta'||e.t==='doppio'){const c=casaDel(L,0,t),z=e.mira.find(q=>q.c===c),a=[z,...e.mira.filter(q=>q.c!==c)].slice(0,2);if(a[1].k==='k'||V[a[1].k]>V[a[0].k])a.reverse();o.mira=a}if(e.t==='scoperta'){o.scacco=x.sc&&!guardano(x.d.b,reDi(x.d.b,!w),w).includes(ic(x.a));o.conScacco=x.sc}segna(e.t,0,PESO[e.t]-1.2+(k/2)*.5,{...o,kk:t})}}
  // rete più ampia, per i colpi senza un nome preciso
  for(let i=k-2;i>=0;i-=2){const m=L[i],b1=m.d.b,c=doveEra(i),ci=ic(c),rr=L[i+1],mang=rr&&rr.a===m.a&&rr.c;if(!b1[ci]||bianco(b1[ci])===w)continue;const colpita=tocca(b1,ic(m.a)).includes(ci)&&(!mang||rr.da===c);
    if(!m.sc&&(!mang||y.a===m.a)){const mm=matto1(volta(m.d.fen));if(mm)segna(colpita?'matto_e':'minaccia_matto',i,PESO[colpita?'matto_e':'minaccia_matto'],{matto:mm})}
    if(colpita)segna(m.sc?'scacco_attacco':'attacco',i,PESO[m.sc?'scacco_attacco':'attacco'],mang?{darsi:1}:{});
    // si poteva già prendere, ma prima c'è una mossa che non lascia tempo
    if(i===0&&m.a!==y.a&&(m.sc||m.c)&&(L[0].p.leg.some(q=>q.t===ci&&M.guadagno(fen,q.u)>=80)||L[0].p.sc&&b0[ci]&&bianco(b0[ci])!==w&&malposto(b0,ci)))segna('gia_sotto',0,PESO.gia_sotto,{scambio:!!m.c,sc:m.sc});
    // un attaccante in più sulla casa dove poi si prende
    if(!mang&&!colpita||m.sc){const t=ic(y.a),A=B=>guardano(B,t,w).length+(/[brq]/.test(low(B[ic(m.a)]))&&!guardano(B,t,w).includes(ic(m.a))&&dietroDi(B,ic(m.a),t,w)?1:0),a0=guardano(m.p.b,t,w).length,a1=A(b1),df=guardano(b1,t,!w).length;if(t===ci&&a1>a0&&a1>df&&!guardano(m.p.b,t,w).includes(ic(m.da)))segna('rinforzo',i,PESO.rinforzo,{at:a1,df,sc:m.sc})}
    if(m.c&&m.a===y.a){const at=guardano(m.p.b,ci,w).length,df=guardano(m.p.b,ci,!w).length;if(at>df)segna('conta',i,PESO.conta,{at,df})}}
  if(!trovati.some(t=>t.peso>6.5)&&!(L[k+1]&&L[k+1].a===y.a)&&y.d.leg.some(q=>q.t===ic(y.a))){const no=ripresa(y.d,ic(y.a));if(no)segna(no[0].t==='altro'?'dopo_ripresa':'due_compiti',k-2,PESO.due_compiti,{no:no[0]})}
  if(trovati.length){trovati.sort((a,b)=>b.peso-a.peso);const t=trovati[0],{i,e,...z}=t;Object.assign(r,z,{i,tipo:t.t,tipi:[...new Set(trovati.map(z=>z.t))]});delete r.t;delete r.peso;delete r.paga;r.m=L[r.i];if(r.tipo==='costringe'){const fo=E.find(e=>e.i===r.i&&(e.t==='forchetta'||e.t==='doppio'));if(fo)r.anche=fo.mira.slice(0,2)}r.fermo=E.find(e=>e.t==='inchiodato_fermo'&&(e.i===r.i&&e.salva.c===r.m.a||e.i===r.k&&e.salva.c===L[r.k].a))||null;if(t.kk!=null){r.k=t.kk;r.y=L[t.kk];r.preso={k:r.y.c,c:r.y.v,w:!w,c0:casaDel(L,-1,t.kk)}}return r}
  r.tipo=x.c?'scambi':x.sc?'scacco':'attacco_lento';r.tipi=[r.tipo];r.m=x;return r}
// ---------- esche: le prese che a contare gli scambi sembrano guadagnare. Se il motore dice di no, sono avvelenate
function esche(p,no=[]){if(p.fine)return[];const o=[];for(const m of p.leg){if(!m.c||no.includes(m.u))continue;const g=M.guadagno(p.fen,m.u);if(g>=80)o.push({u:m.u,g,k:m.c,da:low(p.b[m.f])})}return o.sort((x,y)=>y.g-x.g||VR[x.da]-VR[y.da]).filter((x,i,L)=>L.findIndex(y=>y.u.slice(2,4)===x.u.slice(2,4))===i).slice(0,2)}
// ---------- pedoni, colonne, re
const colonna=(b,c,w)=>{let n=0;for(let y=0;y<8;y++)if(b[y*8+c]===PZ('p',w))n++;return n},ped=(b,w)=>b.map((z,i)=>z===PZ('p',w)?i:-1).filter(i=>i>=0);
const passato=(b,s,w)=>{const c=s&7,r=s>>3;for(let x=Math.max(0,c-1);x<=Math.min(7,c+1);x++)for(let y=0;y<8;y++)if(b[y*8+x]===PZ('p',!w)&&(w?y<r:y>r))return false;for(let y=0;y<8;y++)if(b[y*8+c]===PZ('p',w)&&(w?y<r:y>r))return false;return true};
const avanza=(s,w)=>w?7-(s>>3):s>>3;                                  // traversa vista da chi muove: 0 la prima, 7 l'ultima
function struttura(b,w){const o={isolati:[],doppi:[],passati:[],arretrati:[],isole:0};let pr=false;for(let c=0;c<8;c++){const n=colonna(b,c,w);if(n&&!pr)o.isole++;pr=!!n;if(n>1)o.doppi.push(c)}
  for(const s of ped(b,w)){const c=s&7;if(!(c&&colonna(b,c-1,w))&&!(c<7&&colonna(b,c+1,w)))o.isolati.push(nc(s));if(passato(b,s,w))o.passati.push(nc(s));
    // arretrato: i vicini sono più avanti e la casa davanti è guardata da un pedone avversario
    const da=va(s,0,w?-1:1);if(da>=0&&!o.isolati.includes(nc(s))&&![-1,1].some(d=>{const x=c+d;if(x<0||x>7)return false;for(let y=0;y<8;y++)if(b[y*8+x]===PZ('p',w)&&(w?y>=(s>>3):y<=(s>>3)))return true;return false})&&guardano(b,da,!w).some(t=>low(b[t])==='p'))o.arretrati.push(nc(s))}
  return o}
// le case intorno al re, con una fila in più davanti
function zona(b,w){const r=reDi(b,w),o=new Set([r]);if(r<0)return[];for(const[x,y]of DIR.q){const t=va(r,x,y);if(t>=0)o.add(t)}for(const x of[-1,0,1]){const t=va(r,x,w?-2:2);if(t>=0)o.add(t)}return[...o]}
const assalto=(b,w)=>{const Z=zona(b,!w);return b.map((z,i)=>z&&bianco(z)===w&&!/[pk]/i.test(z)&&tocca(b,i).some(t=>Z.includes(t))?i:-1).filter(i=>i>=0)};
const arroccato=(b,w)=>{const r=reDi(b,w),c=r&7;return(r>>3)===(w?7:0)&&(c>=6||c<=2)};
const dir=(fen,w)=>{const x=fen.split(' ')[2];return{corto:x.includes(w?'K':'k'),lungo:x.includes(w?'Q':'q')}};
const puoArroccare=(leg,b)=>leg.some(m=>/^(e1g1|e1c1|e8g8|e8c8)$/.test(m.u)&&low(b[m.f])==='k');
const casa=(b,w)=>{const r=w?7:0,o=[];for(const[c,k]of[[1,'n'],[2,'b'],[5,'b'],[6,'n']])if(b[r*8+c]===PZ(k,w))o.push({k,c:nc(r*8+c)});return o};
const nomeCol=c=>'abcdefgh'[c];
// ---------- che cosa fa una mossa, senza giudicarla
const memo=new Map();
function mossa(p,u){const ch=p.fen+u;if(memo.has(ch))return memo.get(ch);if(memo.size>900)memo.clear();
  const e=M.effetti(p.fen,u),d=M.dopo(p.fen,u),da=u.slice(0,2),a=u.slice(2,4),w=p.w,b=p.b,q=d.b,s=ic(a),f=ic(da),k=low(b[f]),o={e,d,da,a,k,w,c:e.c};
  const P0=M.fatti(p.fen),P1=M.fatti(d.fen);o.presa0=P0.presa;o.presa1=P1.presa;o.guad=M.guadagno(p.fen,u);e.attacca=e.attacca.filter(x=>x.k.trim());
  const mie0=P0.presa.filter(x=>x.w===w),mie1=P1.presa.filter(x=>x.w===w);
  o.scappa=mie0.find(x=>x.c===da&&!mie1.some(y=>y.c===a));o.protegge=mie0.filter(x=>x.c!==da&&!mie1.some(y=>y.c===x.c)).sort((x,y)=>V[y.k]-V[x.k])[0];
  o.lascia=mie1.filter(x=>x.c!==a).sort((x,y)=>V[y.k]-V[x.k])[0];o.offre=mie1.find(x=>x.c===a);
  // minacce vere portate dal pezzo mosso (se non lo si può prendere)
  o.minacce=o.offre?[]:e.attacca.filter(x=>x.g>=80).sort((x,y)=>V[y.k]-V[x.k]);
  const T0=k==='p'?[]:tocca(b,f);o.guarda=o.offre?[]:e.attacca.filter(x=>x.g<80&&x.k!=='p'&&!T0.includes(ic(x.c))).sort((x,y)=>V[y.k]-V[x.k]);
  if(/[brq]/.test(k)&&!o.offre)for(const[x,y]of raggi(q,s)){const k1=low(q[x]),k2=low(q[y]);if((k2==='k'||k2==='q'&&V[k]<9||k2==='r'&&k==='b')&&/[nbrq]/.test(k1)&&(k2==='k'||V[k1]<V[k2])){const g=raggi(b,f).some(([x0,y0])=>x0===x&&y0===y);if(!g)o.inchioda={k:k1,c:nc(x),dietro:{k:k2,c:nc(y)}}}
    else if((k1==='k'||k1==='q'&&V[k]<9||k1==='r'&&k==='b')&&/[nbrq]/.test(k2)&&(k1==='k'||V[k1]>V[k2])&&!(k2==='q'&&k==='q'))o.infila={k:k1,c:nc(x),dietro:{k:k2,c:nc(y)}}}
  // attacco di scoperta
  o.scoperta=null;for(let t=0;t<64;t++){const z=q[t];if(!z||bianco(z)===w||low(z)==='p')continue;for(const g of guardano(q,t,w))if(g!==s&&!guardano(b,t,w).includes(g)&&/[brq]/.test(low(q[g]))&&(low(z)==='k'||V[low(z)]>V[low(q[g])]||!guardano(q,t,!w).length))o.scoperta={k:low(z),c:nc(t),dietro:{k:low(q[g]),c:nc(g)}}}
  const col=s&7,rg=s>>3,r=w?7-rg:rg;o.riga=r;
  if(k==='r'){o.aperta=!colonna(q,col,w)&&!colonna(q,col,!w)&&(f&7)!==col;o.semi=!colonna(q,col,w)&&colonna(q,col,!w)>0&&(f&7)!==col;o.settima=r===6&&(w?7-(f>>3):f>>3)!==6;
    for(const[x,y]of[[0,1],[0,-1]]){let t=s;while((t=va(t,x,y))>=0)if(q[t]){if(q[t]===PZ('r',w))o.raddoppia=nc(t);break}}}
  if(k==='p'){o.passato=r>=3&&passato(q,s,w);o.gia=passato(b,f,w);
    o.caccia=[-1,1].map(x=>va(s,x,w?-1:1)).filter(t=>t>=0&&q[t]&&bianco(q[t])!==w&&/[nbrq]/.test(low(q[t]))).map(t=>({k:low(q[t]),c:nc(t)}));o.offreP=[-1,1].map(x=>va(s,x,w?-1:1)).find(t=>t>=0&&low(q[t])==='p'&&bianco(q[t])!==w);if(o.offreP!=null)o.offreP=nc(o.offreP);
    const re=reDi(q,w);o.finestra=r===2&&(re&7)>=5&&(col===7||col===6)&&(re>>3)===(w?7:0)&&!e.c||r===2&&(re&7)<=2&&col<=1&&(re>>3)===(w?7:0)&&!e.c;o.casaA=r===2&&(col===6||col===1)&&!e.c&&q[(w?56:0)+(col===6?5:2)]===PZ('b',w)}
  if(k==='b')o.fianchetto=['b2','g2','b7','g7'].includes(a)&&da!=='a1'&&da!=='h1'&&e.svil;
  if(k==='n'){o.avamposto=r>=4&&r<=5&&col>1&&col<6&&![-1,1].some(x=>{const c=col+x;if(c<0||c>7)return false;for(let y=0;y<8;y++)if(q[y*8+c]===PZ('p',!w)&&(w?y<rg:y>rg))return true;return false})&&guardano(q,s,w).some(t=>low(q[t])==='p');o.bordo=col===0||col===7}
  o.indietro=!e.c&&k!=='p'&&k!=='k'&&(w?rg>(f>>3):rg<(f>>3));
  o.case0=k==='p'?0:T0.filter(t=>!(b[t]&&bianco(b[t])===w)).length;o.case1=k==='p'?0:tocca(q,s).filter(t=>!(q[t]&&bianco(q[t])===w)).length;
  memo.set(ch,o);return o}
// ---------- a che cosa serve una mossa: ogni voce è un fatto verificato sulla scacchiera, con un peso
function scopi(p,u,n=60,o={}){const m=mossa(p,u),{e,d,da,a,k,w,c}=m,b=p.b,q=d.b,s=ic(a),f=ic(da),out=[],piu=(k,v,x={})=>out.push({k,v,...x}),SUO=(k,c)=>({k,c,w:!w}),MIO=(k,c)=>({k,c,w});
  const np=pezziSu(q),don=q.some(z=>low(z)==='q'),fin=np<=4||!don&&np<=6,ap=n<22,col=s&7,rg=s>>3,r=m.riga,volt=!p.sc?M.foto(volta(p.fen)):null,dopoIo=!d.sc&&!d.fine?M.foto(volta(d.fen)):null;
  const reS=reDi(q,!w),reM=reDi(q,w),ripr=d.leg.some(g=>g.u.slice(2,4)===a&&M.guadagno(d.fen,g.u)>=-20),ripresa=!!c&&!!o.rip,RL=o.ris?linea(d.fen,o.ris.split(' ').slice(0,2)):[];
  if(d.fine==='matto')return[{k:'matto',v:20}];
  // linee che si aprono per i propri pezzi, linee che si chiudono agli altri
  const aperti=[];for(let t=0;t<64;t++){const z=q[t];if(!z||t===s||!/[brq]/i.test(z)||b[t]!==z)continue;const A=tocca(b,t),B=tocca(q,t);
    if(bianco(z)===w){if(!A.includes(f))continue;const nuove=B.filter(x=>!A.includes(x)&&!(low(z)==='r'&&(x>>3)===(t>>3)&&(t>>3)===(w?7:0)));if(nuove.length<2)continue;const ult=nuove.filter(x=>q[x]&&bianco(q[x])!==w)[0];aperti.push({t,k:low(z),n:nuove.length,su:ult!=null?SUO(low(q[ult]),nc(ult)):null})}
    else if(!c){const perse=A.filter(x=>!B.includes(x)&&x!==s);if(perse.length>=2&&perse.some(x=>b[x]&&bianco(b[x])===w&&V[low(b[x])]>=3||x===reDi(b,w)||zona(q,w).includes(x)&&!/p/i.test(b[s]||'')))piu('chiude_linea',5.4,{T:SUO(low(z),nc(t))})}}
  if(aperti.length&&!e.arr){const di=aperti.filter(x=>x.k==='b').sort((x,y)=>y.n-x.n)[0],pr=di||aperti.sort((x,y)=>y.n-x.n)[0],alt=aperti.find(x=>x!==pr);const casaB=pr.k==='b'&&(pr.t>>3)===(w?7:0);
    if(!(pr.k==='q'&&n<6&&k!=='p'))piu(alt&&ap?'apre_due':'apre',(pr.k==='b'?ap&&casaB?6:5.3:pr.k==='r'?5.2:4.9)+(pr.su&&V[pr.su.k]>1?.5:0)+(pr.n>4?.2:0),{B:MIO(pr.k,nc(pr.t)),...(alt?{C:MIO(alt.k,nc(alt.t))}:{}),T:pr.su&&pr.su.k!=='p'&&pr.su.k!=='k'?pr.su:null,re:pr.su&&pr.su.k==='k'})}
  // arrocco
  const D=dir(d.fen,w),DS=dir(d.fen,!w);if(!e.arr&&!p.sc){const ora=(D.corto||D.lungo)&&dopoIo&&puoArroccare(dopoIo.leg,q),prima=puoArroccare(p.leg,b);if(ora&&!prima)piu('pronto_arrocco',6.1);else if(!ora&&/[nbq]/.test(k)&&(f>>3)===(w?7:0)&&n<30){const lu=(f&7)<=3,ri=w?56:0,re=lu?[1,2,3].filter(x=>q[ri+x]).length:[5,6].filter(x=>q[ri+x]).length;if((lu?D.lungo:D.corto)&&re===1)piu('verso_arrocco',4.7,{lato:lu?'lungo':'corto'})}
    if(volt&&!d.sc&&(DS.corto||DS.lungo)&&puoArroccare(volt.leg,b)&&!puoArroccare(d.leg,q)&&!ripr&&!m.offre)piu('nega_arrocco',6.5)}
  if(k==='k'&&!e.arr){const D0=dir(p.fen,w);if((D0.corto||D0.lungo)&&don&&n<36)piu('addio_arrocco',p.sc||c?6.4:4)}
  if(d.sc&&(DS.corto||DS.lungo)&&d.leg.length&&d.leg.every(x=>x.f===reS)&&don)piu('toglie_arrocco',8.1);
  if(d.sc&&d.leg.length===1)piu('scacco_unico',7.4,{x:d.leg[0]});
  // difendere, sostenere
  if(k!=='k'||fin){const T1=tocca(q,s),T0=k==='p'?tocca(b,f):tocca(b,f),v=[];for(const t of T1){const z=q[t];if(!z||bianco(z)!==w||low(z)==='k'||T0.includes(t))continue;const at=guardano(q,t,!w);if(!at.length)continue;if(m.protegge&&m.protegge.c===nc(t))continue;const df=guardano(b,t,w).length,kk=low(z);v.push({k:kk,c:nc(t),v:4.7+(kk==='p'&&[27,28,35,36].includes(t)?.7:0)+(V[kk]>1?.4:0)+(df?0:.8)+(at.length>df?.4:0),da:SUO(low(q[at[0]]),nc(at[0])),at:at.length})}
    v.sort((x,y)=>y.v-x.v);if(v[0]&&!m.offre)piu('sostiene',v[0].v,{T:MIO(v[0].k,v[0].c),U:v[0].da})}
  // aggiunge un attaccante su un bersaglio difeso
  if(!m.offre){const v=[];for(const x of e.attacca){if(x.g>=80)continue;const t=ic(x.c);if(k!=='p'&&tocca(b,f).includes(t))continue;const at=guardano(q,t,w).length,df=guardano(q,t,!w).length;if(at>=2&&at+1>=df&&(x.k!=='p'||[27,28,35,36,18,21,42,45,10,13,50,53].includes(t)))v.push({x,at,df,v:5.1+(at>df?.5:0)+(V[x.k]>1?.2:0)})}v.sort((x,y)=>y.v-x.v);if(v[0])piu('preme',v[0].v,{T:SUO(v[0].x.k,v[0].x.c),at:v[0].at,df:v[0].df})}
  // libera un pezzo inchiodato, esce da una linea
  if(!p.sc){const i0=inchiodati(b,w),i1=inchiodati(q,w),x=i0.find(x=>x.s!==f&&!i1.some(y=>y.s===x.s)&&q[x.s]===b[x.s]);if(x&&c&&x.da===s)piu('toglie_inchioda',low(b[x.s])==='p'?4.2:7,{T:MIO(low(b[x.s]),nc(x.s))});else if(x)piu('schioda',low(b[x.s])==='p'?4.3:6.2,{T:MIO(low(b[x.s]),nc(x.s)),U:SUO(low(b[x.da]),nc(x.da))});
    if(/[kq]/.test(k)&&!e.arr&&!c&&!m.scappa){for(let t=0;t<64;t++){const z=b[t];if(!z||bianco(z)===w||!/[br]/i.test(z))continue;let bl=-1;const l0=(()=>{for(const[x,y]of DIR[low(z)]){let g=t,nn=0;while((g=va(g,x,y))>=0){if(g===f)return nn;if(b[g]){nn++;bl=g;if(nn>1)break}}}return-1})(),l1=(()=>{for(const[x,y]of DIR[low(z)]){let g=t,nn=0;while((g=va(g,x,y))>=0){if(g===s)return nn;if(q[g]){nn++;if(nn>1)break}}}return-1})();if(l0===1&&l1<0){/* una torre dietro al suo pedone apre la colonna solo se quel pedone può catturare */if(low(b[bl])==='p'&&bianco(b[bl])!==w&&low(z)==='r'&&(bl&7)===(t&7)&&![-1,1].some(d=>{const c=(bl&7)+d,r=(bl>>3)+(w?1:-1);return c>=0&&c<8&&r>=0&&r<8&&b[r*8+c]&&bianco(b[r*8+c])===w}))continue;piu('esce_linea',5.7,{T:SUO(low(z),nc(t)),chi:k});break}}}}
  // toglie una casa a un pezzo leggero avversario
  if(k==='p'&&!m.offre){const n0=tocca(b,f),v=[];for(const t of tocca(q,s)){if(q[t]||n0.includes(t)||[...guardano(b,t,w)].some(g=>low(b[g])==='p'))continue;for(const g of guardano(q,t,!w)){const z=low(q[g]);if(!/[nb]/.test(z))continue;const R=avanza(t,!w);if(R<3)continue;const B=q.slice();B[t]=B[g];B[g]='';const colpi=tocca(B,t),serve=colpi.some(x=>B[x]&&bianco(B[x])===w&&(V[low(B[x])]>=3||low(B[x])==='k'))||z==='n'&&colpi.some(x=>zona(q,w).includes(x))||z==='b'&&raggi(B,t).some(([x,y])=>/[qk]/i.test(B[y]));v.push({t,g,z,v:(R>=4?5.7:4.8)-(serve?0:1.8)+(m.riga===2&&(col===0||col===7)&&!m.finestra?.5:0)})}}v.sort((x,y)=>y.v-x.v);if(v[0])piu('toglie_casa',v[0].v,{T:SUO(v[0].z,nc(v[0].g)),t:nc(v[0].t)});
    // un cavallo che perde la sua casa naturale
    for(const t of tocca(q,s))if(!q[t]&&!n0.includes(t)&&avanza(t,!w)===2&&((t&7)===2||(t&7)===5)&&guardano(q,t,!w).some(g=>low(q[g])==='n'&&(g>>3)===(w?0:7)))piu('nega_cavallo',5.9,{T:SUO('n',nc(guardano(q,t,!w).find(g=>low(q[g])==='n'))),t:nc(t)})}
  // la spinta che l'altro vorrebbe fare, le case centrali, il sostegno dato prima che serva
  if(k==='p'&&!m.offre&&!c){const n0=tocca(b,f),nuove=tocca(q,s).filter(t=>!n0.includes(t)&&!q[t]),v=[];for(const t of nuove){const su=va(t,0,w?-1:1),su2=va(t,0,w?-2:2),P=PZ('p',!w);const da_=su>=0&&q[su]===P?su:su>=0&&!q[su]&&su2>=0&&q[su2]===P&&(su2>>3)===(w?1:6)?su2:-1;if(da_<0)continue;const bordo_=(t&7)===0||(t&7)===7,colpisce=[-1,1].map(x=>va(t,x,w?1:-1)).filter(x=>x>=0&&q[x]&&bianco(q[x])===w&&V[low(q[x])]>=3)[0];if(bordo_&&colpisce==null)continue;v.push({t,v:colpisce!=null?5.7:4.5,T:colpisce!=null?MIO(low(q[colpisce]),nc(colpisce)):null})}v.sort((x,y)=>y.v-x.v);if(v[0])piu('ferma_spinta',v[0].v,{t:nc(v[0].t),T:v[0].T});
    const ce=nuove.filter(t=>[27,28,35,36].includes(t))[0];if(ce!=null&&!e.centro&&n<24)piu('controlla',4.7,{t:nc(ce)})}
  if(m.casaA&&n<30)piu('fa_posto',5.9);
  if(!m.offre&&k!=='k'&&!c){const T1=tocca(q,s),T0=tocca(b,f),v=T1.filter(t=>q[t]&&bianco(q[t])===w&&!T0.includes(t)&&low(q[t])!=='k'&&!guardano(q,t,!w).length&&([27,28,35,36].includes(t)||/[nb]/i.test(q[t])&&!guardano(b,t,w).length)).sort((x,y)=>V[low(q[y])]-V[low(q[x])]);if(v.length)piu('appoggia',4.45,{T:MIO(low(q[v[0]]),nc(v[0]))})}
  // spazio, catene, centro chiuso, sfondamenti
  if(k==='p'&&!c&&!m.offre){if(r>=4&&!m.passato)piu('spazio',5,{lato:col<3?'sul lato di donna':col>4?'sul lato di re':'al centro'});const dav=va(s,0,w?-1:1);if((col===3||col===4)&&r>=3&&dav>=0&&q[dav]===PZ('p',!w)){const o2=col===3?4:3;if(ped(q,w).some(t=>(t&7)===o2&&q[va(t,0,w?-1:1)]===PZ('p',!w)))piu('chiude_centro',5.8)}
    const die=[-1,1].map(x=>va(s,x,w?1:-1)).find(t=>t>=0&&q[t]===PZ('p',w));if(die!=null&&r>=3&&n>5)piu('catena',4.5,{t:nc(die)})}
  if(k==='p'&&m.passato&&!m.gia)piu('nasce_passato',7.2);
  // catture: che cosa cambia
  if(c){const c0=conta(b),c1=conta(q),x=w?'w':'b',y=w?'b':'w';
    if(c==='b'&&c0[y].b===2&&c1[x].b===2&&(k!=='b'||!ripr))piu('coppia',5.9);else if(k==='b'&&/[n]/.test(c)&&c0[x].b===2&&c0[y].b===2&&d.leg.some(g=>g.u.slice(2,4)===a))piu('cede_coppia',4.9);
    const chiuse=[...new Set([k==='p'?f&7:-1,c==='p'?col:-1])].filter(z=>z>=0&&(colonna(b,z,true)+colonna(b,z,false))>0&&!colonna(q,z,true)&&!colonna(q,z,false));if(chiuse.length){const z=chiuse[0],to=q.map((t,i)=>(i&7)===z&&/[rq]/i.test(t)?i:-1).filter(i=>i>=0),mia=to.find(i=>bianco(q[i])===w),sua=to.find(i=>bianco(q[i])!==w);piu('apre_colonna',5.5+(mia!=null?.6:0),{col:nomeCol(z),T:mia!=null?MIO(low(q[mia]),nc(mia)):sua!=null?SUO(low(q[sua]),nc(sua)):null,mia:mia!=null})}
    else if(k==='p'&&!colonna(q,f&7,w)&&n>4){const z=f&7,to=q.map((t,i)=>(i&7)===z&&t===PZ('r',w)?i:-1).find(i=>i>=0);if(to!=null)piu('semiapre',5.4,{col:nomeCol(z),T:MIO('r',nc(to))})}
    if(k==='p'&&ripresa&&Math.abs(col-3.5)<Math.abs((f&7)-3.5)&&n<50)piu('verso_centro',5);
    if(c==='p'&&arroccato(q,!w)&&dist(s,reS)<=2&&zona(b,!w).includes(s))piu('scopre_re',6.5);
    // il pezzo catturato difendeva qualcosa
    for(const t of m.presa1)if(t.w!==w&&t.c!==a&&V[t.k]>=1&&guardano(b,ic(t.c),!w).includes(s)&&!m.presa0.some(z=>z.w!==w&&z.c===t.c)&&(RL[1]?RL[1].a===t.c&&RL[1].c:!d.leg.some(g=>g.u.slice(2,4)===a))){piu('toglie_difensore',7.1,{T:SUO(t.k,t.c),X:{k:c},sola:!guardano(q,ic(t.c),!w).length});break}
    const st0=struttura(b,!w),st1=struttura(q,!w),iso=st1.isolati.find(z=>!st0.isolati.includes(z));if(iso&&!d.leg.some(g=>g.u.slice(2,4)===a)&&fin)piu('isola',5.2,{T:SUO('p',iso)})}
  // i propri pedoni dopo la mossa
  if(k==='p'&&c&&!ripr){const s0=struttura(b,w),s1=struttura(q,w),dd=s1.doppi.find(z=>!s0.doppi.includes(z));if(dd!=null)piu('si_raddoppia',5.9,{col:nomeCol(dd)});else{const is=s1.isolati.filter(z=>!s0.isolati.includes(z)&&!(z===a&&s0.isolati.includes(da)))[0];if(is&&n<60)piu('si_isola',5.6,{T:MIO('p',is)});else if(s0.doppi.length>s1.doppi.length)piu('aggiusta',5.8)}}
  // pezzi: posto migliore, centro, attacco al re, batterie
  if(/[nbrq]/.test(k)&&!m.offre){const prot=[27,28,35,36].includes(s);if(prot&&(k==='n'||k==='b'||k==='q'&&(fin||n>16))&&!c)piu('centralizza',k==='q'?5.4:5.7,{n:m.case1});if(!c&&m.case1>=m.case0+4&&m.case1>=7)piu('respira',4.6+(m.case1-m.case0>7?.3:0),{n:m.case1});
    const Z=zona(q,!w),z1=tocca(q,s).filter(t=>Z.includes(t)&&t!==reS).length,z0=tocca(b,f).filter(t=>zona(b,!w).includes(t)).length,A=assalto(q,w);if(don&&n>10&&np>5&&z1>z0&&z1>=2&&A.includes(s)&&A.length>=2)piu('verso_re',5.1+.35*Math.min(4,A.length)+(d.sc?-2:0),{n:A.length});
    if(k==='q'||k==='b')for(const[x,y]of DIR.b){let t=s;while((t=va(t,x,y))>=0&&!q[t]);if(t>=0&&q[t]===PZ(k==='q'?'b':'q',w)){let g=k==='q'?t:s,h=k==='q'?s:t;const dx=Math.sign((g&7)-(h&7)),dy=Math.sign((g>>3)-(h>>3));let z=g,mira=null;while((z=va(z,dx,dy))>=0){if(q[z]){mira=bianco(q[z])!==w?z:null;break}}const mz=[];z=g;while((z=va(z,dx,dy))>=0){mz.push(z);if(q[z])break}const cas=mz.find(t=>Z.includes(t)&&(dist(t,reS)===1));if(cas!=null&&(g===s||h===s)&&n>8)piu('batteria',6.2,{t:nc(cas)})}}}
  // torri e donne sulle colonne
  if((k==='r'||k==='q')&&!c){const opp=[];for(const y of[-1,1]){let t=s;while((t=va(t,0,y))>=0)if(q[t]){if(bianco(q[t])!==w&&/[rq]/i.test(q[t]))opp.push(t);break}}if(opp.length&&k==='r'&&low(q[opp[0]])==='r'&&!m.offre&&(f&7)!==col)piu('contende',6.1,{col:nomeCol(col),T:SUO('r',nc(opp[0]))});
    if(k==='r'&&(f&7)!==col)for(const y of[-1,1]){let t=s,vis=0;while((t=va(t,0,y))>=0)if(q[t]){vis++;if(vis===2&&bianco(q[t])!==w&&/[kq]/i.test(q[t])&&n>6){piu('mira_colonna',5.6,{T:SUO(low(q[t]),nc(t)),col:nomeCol(col)});break}if(vis>1)break}}}
  if(/[rq]/.test(k)||e.arr||k!=='p'){const R=q.map((z,i)=>z===PZ('r',w)?i:-1).filter(i=>i>=0),lega=B=>{const R=B.map((z,i)=>z===PZ('r',w)?i:-1).filter(i=>i>=0);return R.length===2&&(R[0]>>3)===(R[1]>>3)&&(R[0]>>3)===(w?7:0)&&guardano(B,R[0],w).includes(R[1])};if(!fin&&n<50&&R.length===2&&lega(q)&&!lega(b))piu('collega',5.3)}
  // pedoni passati: bloccare, spingere da dietro, scortare
  const psS=struttura(q,!w).passati,psM=struttura(q,w).passati;if(k!=='p'){const bl=psS.find(z=>va(ic(z),0,w?1:-1)===s);if(bl&&(np<9||avanza(ic(bl),!w)>=3))piu('blocca',6.4,{T:SUO('p',bl)})}
  if(k!=='p'&&!c){for(const z of psS){const t=ic(z);if(avanza(t,!w)<4)continue;const v=[];for(let x=t;(x=va(x,0,w?1:-1))>=0;)v.push(x);const h=v.find(x=>tocca(q,s).includes(x)&&!tocca(b,f).includes(x));if(h!=null&&s!==v[0]){piu('sorveglia',5.8,{T:SUO('p',z),t:nc(h)});break}}}
  if(k==='r'){for(const z of psM){const t=ic(z);if((t&7)===col&&(w?rg>(t>>3):rg<(t>>3))&&tocca(q,s).includes(t)&&!tocca(b,f).includes(t)&&np<9)piu('dietro',6.4,{T:MIO('p',z)})}for(const z of psS){const t=ic(z);if((t&7)===col&&(w?rg<(t>>3):rg>(t>>3))&&tocca(q,s).includes(t)&&!tocca(b,f).includes(t)&&np<9)piu('dietro_suo',6.3,{T:SUO('p',z)})}
    if(fin&&!d.sc&&!c){const kr=reS>>3,kc=reS&7;if(Math.abs(kr-rg)===1&&(f>>3)!==rg&&(w?rg>=kr:rg<=kr)===true&&[...tocca(q,s)].filter(t=>(t>>3)===rg).length>=5)piu('taglia',5.9,{riga:8-rg});else if(Math.abs(kc-col)===1&&(f&7)!==col&&[...tocca(q,s)].filter(t=>(t&7)===col).length>=5)piu('taglia',5.9,{col:nomeCol(col)})}}
  // finali: il re e i pedoni
  if(fin&&k==='k'&&!e.arr){const solo=np===0;if(solo&&!p.sc){const dx=Math.abs((s&7)-(reS&7)),dy=Math.abs((s>>3)-(reS>>3));if(dx===0&&dy===2||dy===0&&dx===2)piu('opposizione',6.7)}
    const v=[];for(const z of psM){const t=ic(z);if(dist(s,t)===1&&dist(f,t)>1)v.push(['scorta',6.1,MIO('p',z)])}for(const t of[...ped(q,!w)]){const D0=dist(f,t),D1=dist(s,t);if(D1<D0&&D1<=(psS.includes(nc(t))?3:2)&&!p.sc&&!guardano(q,t,!w).some(g=>low(q[g])==='p'))v.push([psS.includes(nc(t))?'insegue':'verso_pedone',(psS.includes(nc(t))?6:5.5)-D1*.15,SUO('p',nc(t)),D1])}v.sort((x,y)=>y[1]-x[1]);if(v[0])piu(v[0][0],v[0][1],{T:v[0][2]})}
  if(k==='p'&&m.passato&&!c){const suoi=q.filter(z=>z&&bianco(z)!==w&&!/[pk]/i.test(z)).length,passi=7-r,pr=(w?0:56)+col;if(!suoi){let libero=true;for(let t=s;(t=va(t,0,w?-1:1))>=0;)if(q[t])libero=false;if(libero&&dist(reS,pr)-1>passi)piu('quadrato',8.7,{n:passi})}}
  // sviluppo
  if(ap||n<30){const c0=casa(b,w).length,c1=casa(q,w).length;if(c0===1&&c1===0&&e.svil)piu('sviluppo_finito',5.9);const s1=casa(q,!w).length;if(e.svil&&n>5&&s1-c1>=2)piu('avanti_sviluppo',5.2,{n:4-c1,n2:4-s1})}
  // cambi: a chi convengono
  const bil=(w?1:-1)*mat(q);if(c&&V[c]>=3&&!m.offre&&Math.abs(V[c]-V[k])<1&&d.leg.some(g=>g.u.slice(2,4)===a)){if((w?1:-1)*mat(b)>=2)piu('semplifica',6);else if((w?1:-1)*mat(b)<=-3)piu('cambio_sotto',5.2)}
  if(!c&&/[nbrq]/.test(k)&&!m.offre){const x=e.attacca.find(x=>x.k===k&&x.g<80&&x.g>-60&&!tocca(b,f).includes(ic(x.c)));if(x&&guardano(q,s,!w).includes(ic(x.c)))piu(k==='q'?'offre_donne':'offre_cambio',k==='q'?6.6:5.6,{T:SUO(x.k,x.c),avanti:(w?1:-1)*mat(b)>=2})}
  // che cosa vorrebbe fare dopo: la mossa che il motore giocherebbe se l'altro passasse
  if(o.mi&&!d.sc&&!d.fine){const L=linea(volta(d.fen),o.mi.split(' ').slice(0,3)),x=L[0];if(x){const nuovo=!p.leg.some(g=>g.u===x.u),stesso=x.da===a;
    if(x.arr){if(!out.some(z=>z.k==='pronto_arrocco'))piu('poi_arrocco',4.6)}
    else if(x.k==='p'&&!x.c&&!x.pr&&/[b-g]/.test(x.a[0])&&(tocca(q,s).includes(ic(x.a))||k==='r'&&(ic(x.da)&7)===col&&tocca(q,s).includes(ic(x.da)))&&k!=='k'&&!guardano(b,ic(x.a),w).includes(f))piu('prepara_spinta',5.9,{x});
    else if(stesso&&!x.c&&k!=='p'&&k!=='k'&&Math.abs((ic(x.a)&7)-col)+Math.abs((ic(x.a)>>3)-rg)>0&&!x.sc)piu('di_passaggio',m.scappa||m.minacce.length?4:5.2,{x});
    else if(x.k==='p'&&!x.c&&!x.pr&&avanza(ic(x.a),w)>=3)piu('poi_spinta',4.2,{x});
    else if(!x.c&&!x.sc&&/[nbrq]/.test(x.k)&&!stesso&&!(/[nb]/.test(x.k)&&avanza(ic(x.a),w)===0)&&(avanza(ic(x.a),w)>=avanza(ic(x.da),w)))piu('poi_pezzo',4.1+(nuovo?.6:0),{x})}}
  return out.sort((x,y)=>y.v-x.v)}
// ---------- che cosa non va in una mossa, guardando solo la scacchiera
function difetti(p,u,n,o={}){const m=mossa(p,u),{e,d,da,a,k,w,c}=m,b=p.b,q=d.b,s=ic(a),f=ic(da),out=[],piu=(k,v,x={})=>out.push({k,v,...x}),SUO=(k,c)=>({k,c,w:!w}),MIO=(k,c)=>({k,c,w});
  const np=pezziSu(q),don=q.some(z=>low(z)==='q'),D0=dir(p.fen,w),D1=dir(d.fen,w),cs=casa(q,w),r=m.riga,col=s&7,reM=reDi(q,w),R=o.ris?linea(d.fen,o.ris.split(' ').slice(0,3)):[],x=R[0];
  // la risposta attacca subito il pezzo mosso: tempo perso
  if(x&&!c){const ex=mossa(x.p,x.u),bers=ex.minacce.find(t=>t.c===a);if(bers&&k!=='p')piu('perde_tempo',7+(x.k==='p'?.4:0),{x,P:SUO(x.k,x.da)});else{const altro=ex.minacce.find(t=>V[t.k]>=3);if(altro&&!x.sc)piu('subisce',6.6,{x,T:MIO(altro.k,altro.c)})}}
  if(k==='k'&&!e.arr&&(D0.corto||D0.lungo)&&don&&!p.sc&&n<40)piu('perde_arrocco',7.6);else if(k==='r'&&(D0.corto&&!D1.corto||D0.lungo&&!D1.lungo)&&don&&n<30&&!p.sc)piu('perde_arrocco_torre',6.6,{lato:D0.corto&&!D1.corto?'corto':'lungo'});
  // pedoni davanti al re
  if(k==='p'&&don&&!c){const re=reDi(b,w),cr=re&7;if(arroccato(b,w)&&Math.abs((f&7)-cr)<=1&&(f>>3)===(w?6:1)){const buchi=tocca(b,f).filter(t=>!q[t]&&!guardano(q,t,w).some(g=>low(q[g])==='p')).map(nc);if(buchi.length)piu('scopre_se',7,{buchi})}
    else if(!arroccato(b,w)&&n<24&&(a==='f3'||a==='f6'||a==='g4'||a==='g5'||a==='f4'&&!w||a==='f5'&&w)===true&&(re>>3)===(w?7:0)&&cr===4)piu(a==='f3'||a==='f6'?'f3':'spinta_ala',6.4)}
  if(/[nbrq]/.test(k)&&!c&&!d.sc&&don&&arroccato(b,w)&&n>14){const Z=zona(b,w).filter(t=>t!==reM),dif=B=>B.map((z,i)=>z&&bianco(z)===w&&/[nbrq]/i.test(z)&&tocca(B,i).some(t=>Z.includes(t))?i:-1).filter(i=>i>=0).length,at=assalto(q,!w).length;if(at>=2&&dif(q)<dif(b)&&dif(q)<=2&&dif(q)<at)piu('lascia_re',6.7,{n:dif(q),at})}
  // stesso pezzo che gira mentre gli altri dormono
  if(n<20&&o.volte>=2&&k!=='p'&&k!=='k'&&cs.length>1&&!c&&!d.sc&&!m.scappa)piu('stesso_pezzo',6.2,{n:o.volte,z:cs});else if(n>5&&n<26&&cs.length>1&&!e.svil&&!e.arr&&!c&&!p.sc)piu('dormono',5.6,{z:cs});
  if(n<14&&k==='q'&&!c)piu('donna_presto',6.3);
  // chiude la strada a un proprio pezzo
  if(!c)for(let t=0;t<64;t++){const z=q[t];if(!z||bianco(z)!==w||t===s||!/[brq]/i.test(z)||b[t]!==z)continue;const A=tocca(b,t),B=tocca(q,t),perse=A.filter(x=>!B.includes(x)&&x!==s).length;if(perse>=3&&A.length>=5&&B.length<A.length-2){piu('chiude_mio',5.8+(low(z)==='b'?.3:0),{B:MIO(low(z),nc(t)),n:perse});break}}
  // pezzo meno attivo, cavallo al bordo
  if(/[nbrq]/.test(k)&&!c&&!m.scappa&&!e.arr){if(k==='n'&&m.bordo)piu('bordo',5.9,{n:m.case1});else if(m.case1<=({n:3,b:5,r:6,q:9})[k]&&(m.case1<=m.case0-3||m.case1<=2&&m.case1<m.case0))piu('passivo',5.5+(m.case1<=2?.5:0),{n:m.case1,n0:m.case0})}
  // pedoni deboli lasciati indietro
  let qF=q;for(const y of R){if(!y.c||y.a!==a)break;qF=y.d.b}if(k==='p'||c){const s0=struttura(b,w),s1=struttura(qF,w),dd=s1.doppi.find(z=>!s0.doppi.includes(z)),is=s1.isolati.find(z=>!s0.isolati.includes(z)&&!(z===a&&s0.isolati.includes(da))),ar=s1.arretrati.find(z=>!s0.arretrati.includes(z));if(dd!=null&&k==='p')piu('si_raddoppia',5.8,{col:nomeCol(dd)});else if(is&&k==='p')piu('si_isola',5.7,{T:MIO('p',is)});else if(ar&&k==='p'&&np>4)piu('arretrato',5.6,{T:MIO('p',ar)})}
  if(don&&c){const Z=zona(qF,w);for(const z of[-1,0,1].map(i=>(reM&7)+i)){if(z<0||z>7||!(colonna(b,z,true)+colonna(b,z,false)))continue;const h=qF.findIndex((x,i)=>x&&(i&7)===z&&bianco(x)!==w&&/[rq]/i.test(x)&&tocca(qF,i).some(t=>(t&7)===z&&Z.includes(t))&&!(b[i]===x&&tocca(b,i).some(t=>(t&7)===z&&Z.includes(t)))&&guardano(qF,i,w).length===0);if(h>=0){piu('apre_re',7.5,{dritto:z===(reM&7),col:nomeCol(z),T:SUO(low(qF[h]),nc(h))});break}}}
  if(k==='p'&&!c&&n>6&&np>6){const v=[];for(const t of tocca(b,f)){if(q[t]||avanza(t,w)>4||avanza(t,w)<2||(t&7)<2||(t&7)>5)continue;const c0=t&7;if([-1,1].some(x=>{const g=c0+x;if(g<0||g>7)return false;for(let y=0;y<8;y++)if(q[y*8+g]===PZ('p',w)&&(w?y>(t>>3):y<(t>>3)))return true;return false}))continue;if(b.some((z,i)=>z&&bianco(z)!==w&&/[nb]/i.test(z)&&(tocca(q,i).includes(t)||low(z)==='n')))v.push(t)}if(v.length)piu('buco',5.6,{t:nc(v[0])})}
  // l'avversario rompe la struttura o il riparo del re con un cambio
  if(x&&x.c&&R[1]&&R[1].a===x.a&&R[1].k==='p'){const s0=struttura(q,w),s1=struttura(R[1].d.b,w),dd=s1.doppi.find(z=>!s0.doppi.includes(z));if(dd!=null)piu(arroccato(q,w)&&Math.abs(dd-(reM&7))<=1&&don?'rompe_riparo':'rompe_pedoni',7.2,{x,col:nomeCol(dd),X:MIO(x.c,x.a)})}
  if(x&&x.c&&R[1]&&R[1].k==='k'&&R[1].a===x.a&&(D1.corto||D1.lungo)&&don)piu('re_in_giro',7.3,{x});
  if(x&&x.sc&&!x.c&&R[1]&&R[1].k==='k'&&(D1.corto||D1.lungo)&&don)piu('scacco_arrocco',7,{x});
  // cede la coppia degli alfieri, cambia un pezzo buono
  if(c==='n'&&k==='b'){const C=conta(b)[w?'w':'b'],S=conta(b)[w?'b':'w'];if(C.b===2&&S.b===2&&np>7)piu('regala_coppia',5.2)}
  if(c&&(w?1:-1)*mat(b)<=-3&&V[c]>=3&&Math.abs(V[c]-V[k])<1&&d.leg.some(g=>g.u.slice(2,4)===a))piu('cambia_sotto',5.9);
  return out.sort((x,y)=>y.v-x.v)}
// ---------- la posizione in pochi numeri, vista da w: quanto spazio hanno i pezzi, com'è messo il re, chi ha pedoni passati, chi tiene il centro
function quadro(P,w){const b=P.b,D=dir(P.fen,w),lato=s=>{const S=struttura(b,s);let mob=0,min=99;b.forEach((z,i)=>{if(!z||bianco(z)!==s||!/[nbrq]/i.test(z))return;const m=tocca(b,i).filter(t=>!(b[t]&&bianco(b[t])===s)&&!guardano(b,t,!s).some(g=>low(b[g])==='p')).length;mob+=low(z)==='q'?Math.min(m,8):m});return{mob,att:assalto(b,!s).length,casa:casa(b,s).length,aCasa:casa(b,s),deb:S.isolati.length+S.doppi.length,pas:S.passati.map(c=>[avanza(ic(c),s),c]).sort((x,y)=>y[0]-x[0]),centro:ped(b,s).filter(i=>((i&7)===3||(i&7)===4)&&avanza(i,s)>=3&&avanza(i,s)<5).map(nc),alf:b.filter(z=>z===PZ('b',s)).length,mat:0}};
  return{io:lato(w),lui:lato(!w),mat:(w?1:-1)*mat(b),arr:arroccato(b,w),puo:D.corto||D.lungo,re:nc(reDi(b,w)),don:b.some(z=>low(z)==='q'),np:pezziSu(b)}}
// ---------- osservazioni sulla posizione, per i momenti tranquilli: w è il colore di cui si parla
function osserva(p,n){const b=p.b,o=[],np=pezziSu(b),don=b.some(z=>low(z)==='q'),fin=np<=4||!don&&np<=6;for(const w of[true,false]){const S=struttura(b,w),piu=(k,v,x={})=>o.push({k,v,w,id:k+(w?'w':'b')+(x.id||''),...x}),MIO=(k,c)=>({k,c,w}),SUO=(k,c)=>({k,c,w:!w});
  for(const c of S.doppi)if(c>0&&c<7||n>30)piu('doppi',5+(Math.abs(c-(reDi(b,w)&7))<=1&&don&&arroccato(b,w)?.6:0),{col:nomeCol(c),id:nomeCol(c)});
  for(const c of S.isolati){const t=ic(c);if((t&7)>0&&(t&7)<7&&!S.passati.includes(c)){const at=guardano(b,t,!w).filter(g=>low(b[g])!=='p').length;piu('isolato',5+(at?.6:0),{T:MIO('p',c),at,id:c})}}
  for(const c of S.arretrati)if(!colonna(b,ic(c)&7,!w)&&np>4)piu('arretrato',5.1,{T:MIO('p',c),col:c[0],id:c});
  for(const c of S.passati)if(avanza(ic(c),w)>=3||fin)piu('passato',5.4+avanza(ic(c),w)*.2,{T:MIO('p',c),id:c});
  for(let i=0;i<64;i++)if(b[i]===PZ('b',w)){const col=(i&7)+(i>>3)&1,m=ped(b,w).filter(t=>((t&7)+(t>>3)&1)===col).length,tot=ped(b,w).length;if(m>=5&&m>=tot-2&&n>16&&tocca(b,i).filter(t=>!(b[t]&&bianco(b[t])===w)).length<=5)piu('alfiere_cattivo',5.3,{B:MIO('b',nc(i)),n:m,id:nc(i)})}
  const c=conta(b),x=w?'w':'b',y=w?'b':'w';if(c[x].b===2&&c[y].b<2&&n>12&&np>4)piu('due_alfieri',4.8);
  if(!fin&&n>14&&n<60&&don){const r=reDi(b,w);if(arroccato(b,w)){const man=[-1,0,1].map(d=>(r&7)+d).filter(z=>z>=0&&z<=7&&!colonna(b,z,w));if(man.length&&assalto(b,!w).length>=2)piu('re_scoperto',5.6,{col:nomeCol(man[0]),n:assalto(b,!w).length})}
    const tr=b.map((z,i)=>z===PZ('r',w)?i:-1).filter(i=>i>=0);if(tr.length===2&&tr.every(i=>(i>>3)===(w?7:0)))for(let z=2;z<6;z++)if(!colonna(b,z,true)&&!colonna(b,z,false)&&!b.some((t,i)=>(i&7)===z&&/[rq]/i.test(t))){piu('colonna_libera',5.2,{col:nomeCol(z),id:nomeCol(z)});break}}
  const cs=casa(b,w).length,cs2=casa(b,!w).length;if(n>11&&n<26&&cs-cs2>=2)piu('indietro_sviluppo',5.5,{n:4-cs,n2:4-cs2,z:casa(b,w)})}
  const c=conta(b);if(c.w.b===1&&c.b.b===1&&np<=6){const A=b.indexOf('B'),B=b.indexOf('b');if(((A&7)+(A>>3)&1)!==((B&7)+(B>>3)&1)&&!c.w.n&&!c.b.n)o.push({k:'alfieri_contrari',v:5.8,w:true,id:'contrari'})}
  return o.sort((x,y)=>y.v-x.v)}
// ---------- perché è matto: chi dà scacco, chi lo sostiene, chi chiude le uscite
function comeMatto(q){const b=q.b,w=q.w,r=reDi(b,w),me=!w,ch=guardano(b,r,me),o={chi:ch.map(t=>({k:low(b[t]),c:nc(t),w:me})),re:nc(r)},vic=DIR.q.map(([x,y])=>va(r,x,y)).filter(t=>t>=0);if(ch.length===1&&dist(ch[0],r)===1){const g=guardano(b,ch[0],me)[0];if(g!=null)o.sostegno={k:low(b[g]),c:nc(g),w:me}}
  const senza=b.slice();senza[r]='';const guard=new Map();for(const t of vic){if(b[t]&&bianco(b[t])===w)continue;for(const g of guardano(senza,t,me))if(!ch.includes(g))guard.set(g,(guard.get(g)||0)+1)}o.guardie=[...guard].filter(([g])=>!(o.sostegno&&o.sostegno.c===nc(g))).sort((x,y)=>y[1]-x[1]).slice(0,2).map(([g])=>({k:low(b[g]),c:nc(g),w:me}));o.propri=vic.filter(t=>b[t]&&bianco(b[t])===w).length;return o}
// una mossa che lascia del materiale quando la mossa migliore non lo lasciava, anche se il risultato non cambia: quanto costa
const cpS=v=>Math.abs(v)>=100?Math.sign(v)*3000:Math.log((1+v/100)/(1-v/100))/.00368;
function svista(p,q,u,N,prima,v0,v1){const w=p.w;if(q.fine||N.b===u||!N.ris||p.leg.length<2||v0==null||v1==null)return null;const mo=mossa(p,u),R=colpo(q.fen,N.ris.split(' '),{u,a:u.slice(2,4),c:mo.c||''});if(!R||/^(matto|posizione|attacco_lento|perpetuo)$/.test(R.tipo))return null;const net=R.net-(mo.c?V[mo.c]:0);if(net<2||R.k-R.i>4||R.i>0&&R.tipo!=='presa')return null;
  const pieno=Math.abs(v0)>=100||Math.abs(v1)>=100,calo=(cpS(v0)-cpS(v1))*(w?1:-1);
  // col vantaggio già grande un pezzo in meno sposta poco il numero: se la mossa migliore il materiale lo teneva, si dice lo stesso, ma più piano
  if(!pieno&&calo<130){if(calo<70||!N.seq)return null;const conta_=(b,s)=>b.reduce((t,z)=>t+(z?(bianco(z)===s?1:-1)*V[low(z)]:0),0),fine=(f,L)=>{const l=linea(f,L);return l.length?l[l.length-1].d.b:null},x=fine(p.fen,N.seq.split(' ')),y=fine(q.fen,N.ris.split(' ').slice(0,7));return x&&y&&conta_(x,w)-conta_(y,w)>=2?{R,net,poco:true}:null}
  const B=N.seq?colpo(p.fen,N.seq.split(' '),prima):null,nb=B?(B.tipo==='matto'?9:B.net):0;if(pieno&&nb<=1-net)return null;return{R,net}}
return{svista,V,ic,nc,guardano,tocca,raggi,tra,dist,mat,linea,colpo,disegno,inchiodati,difese,matto1,volta,conta,low,bianco,reDi,pezziSu,va,DIR,struttura,passato,colonna,avanza,zona,assalto,arroccato,mossa,scopi,difetti,quadro,osserva,comeMatto,casa,ped,eventi,appeso,malposto,difeso,inMezzo,chiuso,storia,ripresa,casaDi,casaDel,esche}}
// L'archivio del maestro. Sintassi: {a|b} a scelta, <tu|lui> secondo chi muove, [tu|lui] secondo l'altro, $X pezzi e case, di:$X preposizione articolata, ~X desinenza o/a.
// $inf $lui $fa: lo stesso scopo all'infinito, detto del pezzo, detto di chi muove.
const FRASI={
// ---------- cornici: una mossa e il suo scopo
s1:['$A va in $c per $inf.','$A in $c: $lui.','Da $c $K $lui.','Da $c $K $lui.','$S <muovi|muove> $K in $c per $ing.','$K in $c serve a $inf.','A che cosa serve $K in $c? A $inf.','L’idea di:$K in $c è $inf.','$S $fa, con:$K in $c.','Con $K in $c $S $fa.','$K in $c, {per|con l’idea di} $inf.','$S <vuoi|vuole> $ing: per questo $K va in $c.','Guarda $K in $c: $lui.','$K {arriva|si sistema} in $c e $lui.','Perché $K in $c? Per $inf.','{Non è una mossa a caso|C’è un motivo}: da $c $K $lui.','Adesso $K $lui, da $c.','$S <porti|porta> $K in $c, e così $fa.','Il compito di:$K in $c è $inf.','In $c $K ha un lavoro preciso: $inf.','$S <scegli|sceglie> $c per $K: da lì $lui.','$K passa in $c e $lui.','Un lavoro per $K, da $c: $inf.'],
s1b:['{Mossa utile|Buona idea|Mossa sensata}: $K in $c $lui.','{Bene|Giusto} $K in $c: $lui.','$K sta bene in $c: $lui.','{Semplice e utile|Logica}: $K in $c, per $inf.','{Una mossa che ha senso|Mossa pulita}: $K in $c $lui.'],
s1p:['$S <spingi|spinge> il pedone in $c per $ing.','Pedone in $c: $lui.','Il pedone in $c $lui.','Con il pedone in $c $S $fa.','Pedone in $c, per $inf.','A che cosa serve il pedone in $c? A $inf.','$S $fa con il pedone in $c.','Il pedone {sale|avanza} in $c e $lui.','Una spinta per $inf: pedone in $c.','L’idea del pedone in $c è $inf.','Il pedone arriva in $c. Lo scopo? $inf.','Perché il pedone in $c? Per $inf.','$S <vuoi|vuole> $ing, e <spingi|spinge> il pedone in $c.','{Un passo di pedone|Un pedone avanti}, in $c, che $lui.','Il pedone va in $c: così $S $fa.','Tocca a un pedone: in $c $lui.'],
s1pb:['{Piccola mossa, ma utile|Un passo solo, ma con un motivo}: il pedone in $c $lui.','{Bene|Giusto} il pedone in $c: $lui.','{Una spinta che serve|Mossa di pedone, ma non sprecata}: in $c $lui.'],
s2:['$A in $c: $lui, e intanto $lui2.','Da $c $K $lui e $lui2.','$K in $c fa due cose: $lui e $lui2.','$A va in $c per $inf e $inf2.','Doppio lavoro per $K in $c: $inf e $inf2.','$S $fa e $fa2, tutto con:$K in $c.','$K in $c $lui. {In più|Nello stesso tempo} $lui2.','Due motivi per $K in $c: $inf e $inf2.','Adesso $K $lui. E già che c’è, $lui2.','Con una mossa sola, $K in $c, $S $fa e $fa2.'],
s2p:['Il pedone in $c $lui, e intanto $lui2.','$S <spingi|spinge> il pedone in $c per $ing e $ing2.','Pedone in $c: $lui e $lui2.','Il pedone in $c fa due cose: $lui e $lui2.','Un pedone, due motivi: in $c $lui e $lui2.','Con il pedone in $c $S $fa. {In più|E intanto} $fa2.'],
coda:['E intanto $lui.','In più $lui.','{E non è tutto|C’è dell’altro}: $lui.','E già che c’è, $lui.','Con la stessa mossa $S $fa.','E così $S $fa.','Nota anche questo: $lui.','Allo stesso tempo $lui.','Senza contare che $lui.','Per di più $lui.','Di passaggio, $lui.','Serve anche a $inf.','C’è anche un secondo motivo: $inf.','Utile anche per $inf.','Da $c $K $lui.','Il secondo scopo è $inf.'],
motivo:['Serve a $inf.','Il motivo è semplice: $inf.','Così $S $fa.','Il senso è $inf.','Perché? Per $inf.','L’idea è $inf.','Lo scopo è chiaro: $inf.','Da $c $K $lui.','In questo modo $S $fa.','Il guadagno? $Inf.'],
coda_f:['E intanto $lui.','Nel frattempo $lui.','E così $S $fa.','Già che c’è, $lui.','Non tutto il male vien per nuocere: $lui.'],
coda_s:['E così $S $fa.','Con la stessa mossa $S $fa.','E intanto $S $fa.','In più $S $fa.','Nello stesso tempo $S $fa.','Un vantaggio in più: così $S $fa.','Serve anche a $ing.','C’è anche un altro motivo: $ing.','Utile anche per $ing.','Per di più $S $fa.','Di passaggio, $S $fa.'],
// ---------- frasi dedicate a uno scopo
d_apre_due:['Un solo passo, e {si aprono due strade|due pezzi respirano}: $B e $C.','Dietro il pedone in $c si liberano $B e $C.'],
d_apre:['Si apre la strada di:$B.','Con $K in $c, $B {torna a vedere|vede} lontano.','$K si sposta e $B {respira|si libera}.'],
d_pronto_arrocco:['{Via libera|Strada libera} per l’arrocco: $K esce in $c.','Con $K in $c l’arrocco è {pronto|a portata di mano}.','Adesso tra re e torre non c’è più nessuno: l’arrocco è possibile.','$K va in $c, e dalla prossima mossa si può arroccare.'],
d_nega_arrocco:['Per ora $R non può arroccare: $K in $c controlla una casa di passaggio.','$R resta al centro: con $K in $c l’arrocco è vietato.'],
d_toglie_arrocco:['Scacco, e $R deve muoversi: niente più arrocco.','$R è costretto a spostarsi, e perde per sempre l’arrocco.','Uno scacco che lascia il segno: da adesso $R non può più arroccare.'],
d_addio_arrocco:['Il re si muove, e da adesso non può più arroccare.','Re in $c: addio arrocco.','Il re va in $c a piedi. L’arrocco non si può più fare.'],
d_scacco_unico:['Scacco, e la risposta è una sola: $MN.','Scacco. L’unica mossa possibile è $MN.','Scacco da $c: $O [puoi|può] soltanto $M.'],
d_sostiene:['$T era sotto tiro: adesso c’è $K a difenderlo da $c.','Un difensore in più per $T: $K, da $c.','$U guardava $T. Adesso $K lo copre.'],
d_preme:['Su $T gli attaccanti adesso sono $at, i difensori $df.','$T è nel mirino: $at contro $df.','Facciamo i conti su:$T: $at all’attacco, $df in difesa.','Si accumula pressione su:$T: $at attaccanti e $df in difesa.'],
d_toglie_casa:['Una mossa di prudenza: $T non può più andare in $t.','Perché quel pedone? Per non vedere $T in $t.','La casa $t adesso è vietata a:$T.','Il pedone in $c sorveglia $t: $T dovrà cercarsi un’altra strada.'],
d_nega_cavallo:['$T uscirebbe volentieri in $t, ma adesso il pedone in $c glielo impedisce.','Così $T perde la sua casa naturale, $t.'],
d_spazio:['Il pedone arriva in $c, e $O [hai|ha] meno spazio $lato.','Pedone in $c: chi ha più spazio muove meglio i pezzi.','Un pedone così avanti {toglie aria|dà fastidio} $lato.'],
d_chiude_centro:['Il centro si chiude: da qui in poi si gioca sui lati.','Pedone in $c, centro bloccato. {Adesso contano i piani|La battaglia si sposta sulle ali}.'],
d_catena:['Il pedone in $c è sostenuto da quello in $t: una piccola catena.','I pedoni in $t e in $c si tengono per mano.'],
d_nasce_passato:['Nasce un pedone passato, in $c: davanti non ha più pedoni avversari.','{Attenzione al|Occhio al} pedone in $c: adesso nessun pedone può fermarlo.','Il pedone in $c è passato: da qui in poi {va scortato|ogni passo conta}.'],
d_coppia:['Nel cambio <resti|$S resta> con due alfieri contro uno.','Due alfieri contro uno: in una posizione aperta {pesano|è un piccolo tesoro}.','$S <tieni|tiene> la coppia degli alfieri, $O [no|no].'],
d_cede_coppia:['In cambio $S <cedi|cede> uno dei due alfieri.','Attenzione al prezzo: un alfiere per un cavallo.'],
d_apre_colonna:['La colonna $col si apre, e $T {è già al posto giusto|ci guarda già}.','Adesso la colonna $col è aperta: {chi la occupa per primo comanda|una torre lì starebbe bene}.','Spariscono i pedoni dalla colonna $col, e $T {ringrazia|entra in gioco}.','Colonna $col aperta: $T ha una strada lunga davanti.'],
d_apre_colonna_v:['Adesso la colonna $col è aperta: {chi la occupa per primo comanda|una torre lì starebbe bene}.','La colonna $col resta senza pedoni: {è il posto delle torri|adesso va conquistata}.'],
d_semiapre:['La colonna $col si libera per $T.','$T adesso {vede|lavora} lungo la colonna $col.'],
d_verso_centro:['$S <riprendi|riprende> verso il centro, come {vuole la regola|consigliano i manuali}.','Ripresa col pedone, verso il centro: di solito è la scelta giusta.'],
d_scopre_re:['Cade un pedone davanti a:$R: {lo scudo si apre|la casa ha una porta in meno}.','$R perde uno dei suoi pedoni di guardia.'],
d_toglie_difensore:['Quel pezzo difendeva $T: adesso $T è nei guai.','Sparisce la guardia di:$T, e la prossima cattura è già pronta.'],
d_isola:['$T resta isolato, senza pedoni vicini che lo aiutino.'],
d_si_raddoppia:['{Il prezzo|Il conto da pagare}: due pedoni sulla stessa colonna, la $col.','Restano due pedoni in fila sulla colonna $col.'],
d_si_isola:['Resta però un pedone isolato: $T.','Un piccolo difetto rimane: $T è isolato.'],
d_aggiusta:['E i pedoni raddoppiati {si sciolgono|non sono più un problema}.','Un sollievo per la struttura: niente più pedoni in fila.'],
d_centralizza:['In $c, in pieno centro, $K controlla $nc.','$K al centro, in $c: da lì arriva dappertutto.','{Gran posto|Che posto}, $c: $K tiene sotto controllo $nc.'],
d_respira:['In $c $K controlla $nc: prima ne vedeva $nzf.','$K cambia vita: da $nzf a $n case controllate.','Da $c $K {lavora di più|vede molto di più}: $nc.'],
d_verso_re:['$K si avvicina a:$R: adesso i pezzi che lo guardano sono $n.','Contro $R lavorano già $n pezzi.','{L’attacco prende forma|Si prepara l’attacco}: $n pezzi guardano le case intorno a:$R.','Un altro pezzo verso $R: siamo a $n.'],
d_batteria:['Donna e alfiere sulla stessa diagonale: il bersaglio è $t.','Occhio alla casa $t: donna e alfiere la guardano insieme.'],
d_contende:['Torre contro torre sulla colonna $col: {nessuno vuole cederla|chi la lascia per primo perde la colonna}.','La colonna $col non è di nessuno: arriva anche questa torre.'],
d_mira_colonna:['Sulla colonna $col, in fondo, c’è $T: la torre lo sa.','La torre si mette di fronte a:$T: per ora c’è un pezzo in mezzo.'],
d_collega:['Le torri adesso si vedono: tra loro non c’è più nessuno.','Torri collegate: adesso si difendono a vicenda.'],
d_blocca:['Come si ferma un pedone passato? Mettendogli un pezzo davanti: $K in $c.','$T correva: adesso trova $K sulla strada.','$K si pianta davanti a:$T.'],
d_dietro:['Le torri stanno bene dietro i pedoni passati: eccola alle spalle di:$T.','Più $T avanza, più la torre alle sue spalle {guadagna spazio|lavora}.'],
d_dietro_suo:['La torre si mette dietro $T: è il posto da cui dà più fastidio.'],
d_taglia:['$R non può più passare: la torre gli chiude la $barr.','La torre alza un muro: la $barr è vietata a:$R.','Tagliato fuori: $R non attraversa più la $barr.'],
d_opposizione:['I due re si guardano a una casa di distanza, e tocca all’altro: si chiama opposizione, e spesso decide il finale.','$S <prendi|prende> l’opposizione: adesso l’altro re deve farsi da parte.'],
d_scorta:['Il re va accanto a:$T: insieme sono difficili da fermare.','$T trova compagnia: il re {lo accompagna|cammina al suo fianco}.'],
d_quadrato:['Facciamo il conto dei passi: $R è troppo lontano, il pedone arriva in fondo da solo.','Nessuno lo prende più: al pedone mancano $n passi, e $R non arriva in tempo.','La corsa è vinta: $R resta fuori, e il pedone diventa donna.'],
d_sviluppo_finito:['Con $K in $c tutti i pezzi leggeri sono in gioco.','Ecco l’ultimo che mancava: cavalli e alfieri sono tutti fuori.','{Sviluppo finito|Tutti al lavoro}: con $K in $c non resta nessuno a casa.'],
d_avanti_sviluppo:['Nel conto dei pezzi leggeri fuori <sei|$S è> in vantaggio: $n contro $n2.','$S <hai|ha> già $n pezzi leggeri in gioco, contro $n2.'],
d_semplifica:['Chi ha più materiale cambia volentieri: ogni scambio {avvicina la vittoria|fa pesare di più il vantaggio}.','Con pezzi in più, cambiare è la strada semplice.','{Giusto cambiare|Bene cambiare}: meno pezzi restano, più conta il vantaggio.'],
d_cambio_sotto:['Ma chi ha meno pezzi di solito evita i cambi.','Con materiale in meno, però, ogni cambio aiuta l’altro.'],
d_offre_donne:['Donna contro donna, in $c: {è un invito al cambio|si cambia?}','$S <proponi|propone> di togliere le donne dalla scacchiera.','La donna in $c cerca il cambio.'],
d_offre_cambio:['$K in $c e $T si guardano: {il cambio è nell’aria|uno dei due può prendere}.','$S <metti|mette> $K davanti a:$T: ci cambiamo?'],
d_chiude_linea:['La linea di:$T si chiude: in mezzo c’è $K.','$T vedeva lontano, adesso trova $K in $c.'],
d_esce_linea:['$K si sposta: era sulla stessa linea di:$T, e non si sa mai.','{Prudenza|Meglio prevenire}: $K lascia la linea di:$T.'],
d_schioda:['$T era bloccat~T da:$U: adesso è di nuovo liber~T.','Fine dell’inchiodatura: $T può muoversi.'],
d_toglie_inchioda:['Sparisce chi teneva ferm~T $T.','E $T, che era inchiodat~T, torna liber~T.'],
d_prepara_spinta:['La spinta in $z è nell’aria: $K in $c la prepara.','Tutto è pronto per il pedone in $z.','$K in $c guarda $z: è lì che vuole andare un pedone.'],
d_di_passaggio:['$K è solo di passaggio in $c: il posto che cerca è $z.','$K va in $c con un’idea in testa: arrivare in $z.','Prossima fermata per $K: $z.','La casa $c è una tappa: $K vuole arrivare in $z.','Da $c $K può passare in $z: è quello il traguardo.'],
poi:['Il passo dopo potrebbe essere $MN.','L’idea successiva è $MN.','E adesso $S <puoi|può> pensare a:$MN.','{Tieni a mente|Da tenere a mente}: tra poco si può $M.','{Il piano|L’idea} per dopo: $MN.','Se nessuno disturba, il prossimo passo è $MN.','Da qui in avanti $S <vuoi|vuole> $M.','{Aspettati|Tra poco arriva}, magari, $MN.','Prossima tappa: $MN.','Il pensiero va già a:$MN.','In vista c’è $MN.'],
esegue:['La minaccia era vera, e nessuno l’ha fermata: $fa.','Promessa mantenuta: $fa.','Quello che si temeva arriva: $fa.','$S <l’avevi preparata|l’aveva preparata> una mossa fa: $fa.'],
contrattacco:['Invece di difendere $T, $S <contrattacchi|contrattacca>: adesso è in pericolo $U.','$T resta sotto tiro, ma $S <rispondi|risponde> a una minaccia con un’altra: nel mirino c’è $U.','La miglior difesa è l’attacco: $K in $c punta $U, e $T può aspettare.'],
intermezzo:['Prima di riprendere in $z, una mossa in mezzo: $fa.','Si poteva riprendere in $z, ma prima c’è di meglio: $fa.','Non riprende subito: in mezzo c’è $fa. {I maestri la chiamano mossa intermedia|Spesso è la risposta più forte}.'],
gambetto:['Il pedone in $t si può prendere: è un’offerta, in cambio di tempo.','$S <lasci|lascia> un pedone in $t, e intanto <guadagni|guadagna> tempo per altro.','$S <offri|offre> il pedone in $t: chi accetta dovrà spendere mosse.'],
avvelenato:['Il pedone in $t è indifeso, ma prenderlo subito non è la mossa migliore.','Attenzione al pedone in $t: sembra gratis, ma prenderlo adesso non conviene.'],
torna:['$K torna da dove era venuto: due mosse, e siamo al punto di prima.','Avanti e indietro: $K torna in $c.'],
simmetria:['La stessa mossa, dall’altra parte: per ora si gioca allo specchio.','$S <copi|copia>: posizione simmetrica.'],
tre_pedoni:['Terza mossa di pedone di fila: i pezzi aspettano ancora.','Ancora un pedone: prima o poi tocca ai pezzi.'],
al_varco:['Presa al varco: il pedone era avanzato di due case, e si cattura come se ne avesse fatta una sola.','Una regola che si dimentica spesso, la presa al varco: via il pedone in $t.','$S <prendi|prende> al varco, in $c: si può fare solo subito, alla mossa dopo.'],
scacco_doppio:['Scacco doppio: il re ha due nemici insieme, e può soltanto muoversi.','Due scacchi in una mossa, da $c e da $z: coprirsi non basta.'],
scacco_scoperto:['Scacco di scoperta: a darlo è $D, che stava dietro.','$K si sposta e lo scacco arriva da:$D.','Il pezzo si leva di mezzo, e $D dà scacco: scoperta.'],
annunciata:['Eccola, la mossa di cui parlavamo: $K in $c.','Detto, fatto: $K va in $c.','Era nell’aria: $K in $c.','Come previsto, $K arriva in $c.'],
// ---------- minacce vere (che cosa succede se nessuno interviene)
m_matto1:['Attenzione, minaccia matto: $fine.','$A in $c, e la prossima sarebbe scacco matto $fine.','Adesso c’è una minaccia di matto, $fine. {Va fermata subito|Non si può ignorare}.','Un pericolo serio: matto $fine, se nessuno se ne accorge.','$S <minacci|minaccia> scacco matto $fine.'],
m_matto:['{Aria di matto|Il re è in pericolo}: la minaccia è $MN, e poi non c’è più scampo.','Si prepara un attacco decisivo: la prossima mossa sarebbe $MN.','$S <minacci|minaccia> un matto in $n mosse: si comincia con $MN.'],
m_forchetta:['Nasconde un’insidia: la forchetta in $z, su $T e su $U.','Occhio alla casa $z: da lì $P attaccherebbe insieme $T e $U.','La vera minaccia è in $z: una forchetta su $T e su $U.'],
m_forchetta_re:['Nasconde un’insidia: uno scacco in $z, che attaccherebbe anche $U.','Occhio alla casa $z: da lì $P darebbe scacco e colpirebbe $U.'],
m_presa:['Adesso è in pericolo $T.','La minaccia riguarda $T: {si può prendere|rischia di cadere}.','Occhio a $T: la prossima mossa potrebbe costargli la vita.','Se nessuno ci pensa, cade $T.','In gioco c’è $T, che adesso si può catturare.'],
m_presa_da:['$D adesso attacca $T.','Occhio a $T: l~T guarda $D.','Si scopre una minaccia: $D contro $T.'],
m_altro:['C’è una minaccia nascosta: con $MN $S <guadagneresti|guadagnerebbe> $netto.','L’idea è $MN, che varrebbe $netto.','Dietro c’è un piano preciso: $M, per guadagnare $netto.'],
para_matto:['E il matto {è parato|non c’è più}.','La minaccia di matto è fermata.','Così il re respira: il matto è sventato.'],
para:['La minaccia è {parata|neutralizzata}.','E la minaccia di prima {svanisce|non c’è più}.'],
// ---------- colpi riusciti: la mossa vince qualcosa, e come
c_matto:['Da qui il matto è forzato: {ancora|mancano} $n mosse.','Comincia la fine: matto in $n, qualunque sia la risposta.','{Il re non ha più scampo|Non c’è più difesa}: matto in $n mosse.'],
c_matto2:['$A in $c, e la prossima è scacco matto $fine.','Non si può più evitare: arriva il matto $fine.'],
c_forchetta:['Forchetta: $K in $c attacca insieme $T e $U.','Da $c $K colpisce due volte, $T e $U: uno dei due cade.','Due bersagli in un colpo: $T e $U. {Non si salvano entrambi|Uno dei due è perso}.','$S <trovi|trova> la forchetta in $c, su $T e su $U.'],
c_forchetta_re:['Scacco e attacco insieme: $K in $c colpisce anche $U.','Il re deve muoversi, e intanto si perde $U: forchetta da $c.','Lo scacco da $c ha un secondo bersaglio, $U.'],
c_infilata:['Infilata: $K in $c attacca $D, e dietro c’è $V.','Da $c $K colpisce $D. Quando si sposta, cade $V.','$D deve scansarsi, e dietro resta $V: si chiama infilata.'],
c_inchiodatura:['Da $c $K inchioda $V davanti a:$D: adesso è in trappola.','$V non può scappare, perché dietro c’è $D: è inchiodat~V.','Inchiodatura: $V copre $D, e per questo {si perde|non si può muovere}.'],
c_scoperta:['$K si sposta e apre la linea di:$D: il bersaglio è $V.','Attacco di scoperta: mentre tutti guardano $K, $D colpisce $V.','Si alza il sipario: dietro $K c’era $D, che adesso punta $V.'],
c_difensore:['$S <elimini|elimina> il difensore: adesso cade $V.','Il pezzo catturato teneva in piedi $Vs, che adesso resta sol~V.','Prima la guardia, poi il bottino: tocca a:$V.'],
c_deviazione:['Un’esca: $G deve lasciare il suo posto, e $Vs resta senza difesa.','$G ha due compiti e non può farli entrambi: cade $V.','$S <distrai|distrae> $G, e {il premio è|così si vince} $V.'],
c_adescamento:['$S <attiri|attira> $E dove serve: è un’esca.','$E viene trascinat~E in $c, ed è lì che arriva il colpo.'],
c_trappola:['$V è in trappola: non ha più case sicure.','Da $c $K attacca $V, che non sa dove andare.','Rete chiusa: $V non scappa più.'],
c_matto_e:['Due minacce in una: il matto $fine e $V.','$O [devi|deve] parare il matto, e intanto si perde $V.'],
c_conta:['In $c i conti tornano: $at attaccanti contro $df.','Contando chi attacca e chi difende, in $c vince $S: $at contro $df.'],
c_attacco:['$V è sotto attacco, e non c’è un buon modo di salvarl~V.','$S <vinci|vince> $V: nessuna difesa basta.'],
c_promozione:['Il pedone in $ped non si ferma più: {tra poco diventa donna|la promozione è vicina}.','Tutto gira intorno al pedone in $ped, che sta per diventare donna.'],
c_altro:['Il conto finale è favorevole: $S <guadagni|guadagna> $netto.','Alla fine dei calcoli $S <resti|resta> con $netto in più.'],
// ---------- mosse normali
apertura:['Eccola: $nome.','{Da qui l’apertura ha un nome|Questa posizione ha un nome}: $nome.','$nome, {un classico|una vecchia conoscenza|strada molto battuta}.','Siamo {entrati|finiti} nella teoria: $nome.','Così nasce $la.','I libri la chiamano $nome.','Riconosci lo schema? È $la.','{Tutto secondo i manuali|Ancora mosse da manuale}: $nome.','$nome.'],
centro:['$S <occupi|occupa> il centro con il pedone in $c.','Pedone in $c, {e il centro comincia ad avere un padrone|per prendere spazio|dove conta di più}.','Un pedone in $c {apre la strada ai pezzi|fa posto a quelli dietro}.','Il centro prima di tutto: pedone in $c.','{Avanza il pedone|Avanti col pedone} in $c: chi tiene il centro si muove meglio.','$S <metti|mette> un piede al centro, in $c.','{Spazio|Terreno} al centro, con il pedone in $c.','{Si comincia a discutere|Discussione aperta} sul centro: pedone in $c.'],
centro_risp:['$S <rispondi|risponde> al centro, in $c.','{Risposta simmetrica|Niente timidezza}: $S <reclami|reclama> una parte del centro.','$S <metti|mette> il pedone in $c: il centro è di tutti e due.','Pedone in $c: il centro {non è gratis|si contende}.','{Niente concessioni|Nessun regalo}: il pedone in $c contende il centro.'],
sviluppo_n:['$A esce in $c.','Fuori il cavallo: da $c {guarda il centro|ha già parecchie case davanti}.','$S <sviluppi|sviluppa> il cavallo in $c{|, senza perdere tempo}.','Un cavallo {in gioco|al lavoro}, in $c.','{Prima i cavalli, dice la vecchia regola|I cavalli escono presto}: eccolo in $c.','{Entra in scena|Si muove} anche il cavallo, in $c.'],
sviluppo_b:['$A esce in $c.','L’alfiere {trova la sua diagonale|prende aria}, da $c.','$S <sviluppi|sviluppa> l’alfiere in $c.','Tocca all’alfiere: in $c.','{In gioco anche l’alfiere|Un altro pezzo in gioco}, in $c.','L’alfiere va in $c, e la prima riga si svuota{| un po’}.'],
bordo:['Cavallo in $c, sul bordo: da lì {vede meno case|ha la metà dei salti}.','Il cavallo finisce ai margini, in $c. Al centro di solito rende di più.','In $c il cavallo sta un po’ in disparte.'],
f7:['L’alfiere in $c punta $f, {il tallone d’Achille|il punto debole} accanto al re.','Da $c l’alfiere guarda $f, che all’inizio difende soltanto il re.','Alfiere in $c: la diagonale arriva dritta in $f.','{Occhio a $f|Attenzione a $f}: l’alfiere in $c lo ha già nel mirino.'],
fianchetto:['L’alfiere si piazza in $c, sulla {diagonale lunga|grande diagonale}.','Fianchetto completato: da $c l’alfiere attraversa tutta la scacchiera.','In $c l’alfiere sembra lontano, ma {vede lontanissimo|la sua diagonale è la più lunga che c’è}.'],
prepara_fianchetto:['Pedone in $c: si prepara una casa per l’alfiere.','{Una mossa di preparazione|Lavori in corso}: dietro il pedone in $c andrà l’alfiere.','$S <fai|fa> posto all’alfiere con il pedone in $c.'],
arrocco:['Arrocco{|,} e il re è {al coperto|al riparo}.','$S <arrocchi|arrocca>: il re si nasconde, la torre si sveglia.','Il re {si mette al sicuro|va in casa}, la torre {entra in gioco|esce dall’angolo}.','{Mossa preziosa|Due cose in una mossa}: re al riparo e torre in gioco.','Arrocco $lato. {Una preoccupazione in meno|Adesso si può pensare ad attaccare}.','Anche il re ha trovato casa.','$S <chiudi|chiude> il re dietro i pedoni. {Ora si gioca|Buona abitudine}.'],
arrocco_lungo:['Arrocco lungo: la torre finisce subito al centro, sulla colonna d.','$S <arrocchi|arrocca> dal lato di donna: {la torre è già attiva|partita più tagliente}.'],
arrocchi_opposti:['Re da una parte e re dall’altra: adesso {si corre ad attaccare|vince chi arriva prima}.','Arrocchi opposti: di solito vuol dire battaglia.'],
arrocco_tardi:['Finalmente l’arrocco: il re era rimasto al centro {troppo a lungo|per un bel po’}.','Meglio tardi che mai: $S <arrocchi|arrocca>.','Alla fine il re si mette al riparo.'],
riprende:['$S <riprendi|riprende>{| subito}.','Ripreso.','Scambio alla pari in $c.','Un pezzo a testa, in $c.','Chiuso il conto in $c.','La ripresa è in $c, {senza sorprese|com’era giusto}.','{Conto pareggiato|Scambio completato}: $A riprende in $c.','$A riprende.','E $S <riprendi|riprende> {con:$K|così}.','{Naturale|Come previsto}, la ripresa in $c.','Si riprende con:$K.','{Un pezzo per uno|Botta e risposta} in $c.'],
presa_scacco:['$A prende in $c, con scacco.','Cattura e scacco insieme: via $T.','Cade $T, e il re è sotto scacco.','$S <prendi|prende> $T, e per giunta è scacco.','Scacco, con cattura in $c.'],
riprende_piu:['$A riprende in $c, e nel cambio {ci guadagna|resta qualcosa}: $netto.','$S <riprendi|riprende>, e alla fine il conto è a favore: $netto.'],
riprende_meno:['$A riprende in $c, ma nel cambio manca $netto.','$S <riprendi|riprende> in $c. Nel conto, però, manca $netto.'],
sacrifica:['Un sacrificio: $K in $c si può prendere, ma in cambio arriva l’iniziativa.','$S <dai|dà> $K per $X: qui contano l’attacco e il tempo, più dei pezzi.','$K per $X: non è una svista, è un investimento.','$S <rinunci|rinuncia> a:$K per tenere l’iniziativa.'],
sacrifica_conto:['Sembra un regalo, ma è un calcolo: $K per $X, e poche mosse dopo il conto torna.','$S <dai|dà> $K per $X, e poi si riprende tutto con gli interessi.','$K per $X: {si può fare perché|funziona perché} le mosse dopo sono forzate.'],
sacrifica_q:['$K in $c si può prendere, ma non è una svista: accettare costa caro$gu.','$S <offri|offre> $K, in $c: il conto torna lo stesso.','$K resta in presa in $c, e va bene così: chi lo prende si mette nei guai$gu.'],
qualita:['Sacrificio di qualità: la torre per $X.','$S <dai|dà> una torre per $X: si chiama sacrificio di qualità.'],
propone_cambio:['$S <proponi|propone> il cambio: $A prende $T.','$A cattura $T, che si può riprendere.','Si cambia: via $T.','$S <catturi|cattura> $T e <accetti|accetta> lo scambio.','{Scambio in arrivo|Si semplifica}: cade $T.','{Un cambio|Uno scambio} in $c: $K per $X.','$K per $X, in $c: a riprendere sarà $RI.','$A prende $X in $c, e $RI può riprendere.','Si cambiano due pezzi in $c: $K e $X.'],
cambio_donne:['Via le donne: {la partita cambia carattere|adesso i re respirano di più}.','$S <cambi|cambia> le donne in $c.','Donna per donna, in $c: {il pericolo di attacchi improvvisi cala|si va verso il finale}.'],
scambio_pedoni:['$S <catturi|cattura> il pedone in $c.','I pedoni si scontrano: preso quello in $c.','Pedone per pedone, {in arrivo|quasi certamente}, in $c.','$S <apri|apre> la posizione prendendo in $c.','{Si rompe la tensione|La tensione si scioglie}: cattura in $c.'],
gratis:['$S <prendi|prende> $T senza dare niente in cambio.','$T cade, e nessuno può riprendere.','{Bottino|Guadagno netto}: $T.','$A prende $X in $c, senza rischi.','Un regalo che non si rifiuta: $T.','Si aggiunge al conto anche $T.','$A {si porta via|raccoglie} $T.','Era $ind~T, e $S <ne approfitti|ne approfitta>: via $T.','{Preso e portato a casa|Incassato}: $T.','Nessuno difendeva $Tz: $K l~T prende.','$T era $sol~T, e $K se l~T porta via.'],
guadagna:['$S <prendi|prende> $T: riprendere si può, ma ci si perde.','$A cattura $T, e il conto resta a favore.','Cade $T. Chi riprende ci rimette.','$T cade, e riprendere non conviene.'],
mangia_meno:['$A cattura $T: {vale meno di quello che prende|un pezzo piccolo per uno grande}.','$K per $X: un buon affare.'],
punisce:['{Eccola, la punizione|Ed ecco il conto}: $A prende $T.','$S <non perdoni|non perdona>: cade $T.','L’errore di prima {si paga subito|costa caro}: via $T.','$S <hai visto|ha visto> tutto, e $T {se ne va|cade}.','Proprio la cattura di cui parlavamo: $T {non c’è più|è pers~T}.'],
punisce_quieta:['$S <trovi|trova> la risposta giusta: $K in $c.','{Punito|Colto in fallo}: $A va in $c, e adesso $dolori.','Ecco la mossa che dava fastidio: $A in $c.','$S <sfrutti|sfrutta> l’occasione con:$K in $c.'],
minaccia:['$A va in $c e minaccia $T.','{Attenzione|Occhio} a $T: da $c $A vuole prenderl~T.','Da $c $A attacca $T, che {non regge|è in pericolo}.','$S <minacci|minaccia> $T, spostando $K in $c.','{Una domanda per|Pressione su} $T: come si salva?','Adesso $T è sotto attacco, per colpa di quella mossa in $c.','$A in $c, con un’idea precisa: prendere $T.','$A non è in $c per caso: punta $T.','In $c, e la prossima cattura sarebbe $T.','Se nessuno interviene, $T {cade|è pers~T}: la mossa in $c lo dice chiaro.','Da $c c’è una minaccia semplice e concreta: $T.','$S <prendi|prende> di mira $T.'],
doppia:['Doppio attacco: da $c $A colpisce $T e $U.','$A ne attacca due insieme, $T e $U.','{Due bersagli|Due piccioni}, una mossa sola: $T e $U.','Forchetta! $T e $U sono {nel mirino|sotto tiro} insieme.'],
caccia:['Il pedone in $c {infastidisce|scaccia} $T.','$S <chiedi|chiede> a $T {che cosa vuole fare|di decidersi}.','Pedone in $c, e $T deve {pensarci|spostarsi o farsi difendere}.','Un colpetto col pedone: $T è attaccat~T.','Il pedone in $c bussa alla porta di:$T.','Pedone in $c: per $T {è ora di decidere|finisce la quiete}.'],
inchioda:['$A in $c inchioda $T: dietro c’è $D.','Inchiodatura: $T {non può muoversi in pace|è bloccat~T}, perché alle sue spalle c’è $D.','Da $c $A blocca $T davanti a:$D.','$T adesso è legat~T: se si sposta, scopre $D.'],
infila:['Da $c $K attacca $T, e dietro c’è $D.','$T deve spostarsi, e alle sue spalle resta $D.'],
scoperta:['$K si sposta e parla chi stava dietro: adesso $D attacca $T.','{Attacco di scoperta|Sipario aperto}: $D guarda $T.','$K si leva di mezzo, e $D attacca $T.'],
scappa:['$U attaccava $K, che se ne va in $c.','Via dalla portata di:$U: $A in $c.','$K era nel mirino di:$U: in $c è al sicuro.','$S <togli|toglie> $K dall’attacco di:$U.','$U minacciava $K: {meglio spostarsi|meglio cambiare aria}, in $c.','$U aveva preso di mira $K, che trova riparo in $c.','$S <metti|mette> in salvo $K, in $c.','$A era sotto attacco: {in $c respira|va in $c}.','Ritirata necessaria: $A in $c.','$A se ne va in $c, {prima che sia tardi|lontano dai guai}.','{Pericolo scampato|Via dal pericolo}: $A va in $c.','In $c $A è al sicuro.','$A cambia aria: $c.','$S <porti|porta> $K lontano dal pericolo, in $c.','Meglio non rischiare: $A va in $c.'],
protegge:['$U minacciava $T: adesso $K l~T difende da $c.','$T era sotto il tiro di:$U: $K in $c ci mette una guardia.','Contro l’attacco di:$U arriva un difensore: $K in $c.','$S <pensi|pensa> a $T, che era in pericolo.','Così $T non è più in presa.','{Buco tappato|Falla chiusa}: adesso $T è a posto.','$A in $c, e $T {è salv~T|può stare tranquill~T}.','Prima le urgenze: $S <copri|copre> $T.','$T era sotto attacco: $K in $c lo difende.'],
scacco:['Scacco da $c.','$A dà scacco in $c.','Scacco! Il re deve {rispondere|muoversi o coprirsi}.','{Uno scacco|Uno scacco per disturbare}, con:$K in $c.','$S <dai|dà> scacco da $c{|, e intanto <guadagni|guadagna> tempo}.','Re sotto tiro: scacco di:$K.','$K in $c, con scacco.','Ancora il re nel mirino, stavolta da $c.','$S <disturbi|disturba> il re con uno scacco in $c.','Scacco: prima di tutto il re dovrà pensare a sé.'],
scacco_minaccia:['Scacco, e insieme c’è $T nel mirino.','$A dà scacco e attacca anche $T.','Scacco da $c. Ma il vero bersaglio è $T.'],
esce_re:['Il re {fa un passo|si sposta} in $c.','Il re esce dallo scacco, in $c.','{Fuori dallo scacco|Via dallo scacco}: re in $c.','Il re {si scansa|si mette} in $c.','Re in $c, e lo scacco è finito.','Il re trova posto in $c.','Una casa sicura, almeno per ora: $c.','Risponde il re, che va in $c.','$S <togli|toglie> il re dalla linea dello scacco.','Qualche passo in più per il re, in $c.'],
esce_copre:['$A si mette in mezzo, in $c.','$S <pari|para> lo scacco con:$K in $c.','{Scudo|Riparo} in $c: $A copre il re.'],
esce_prende:['Lo scacco {si para|si risolve} nel modo più semplice: $S <catturi|cattura> $T.','$S <prendi|prende> chi dava scacco.'],
obbligata:['Non c’era altro.','Mossa obbligata.','Unica mossa possibile.','{Qui non si sceglie|Nessuna scelta}: re in $c.','Era l’unica mossa permessa dalle regole: re in $c.','Il re può andare soltanto in $c.','Una sola casa libera, $c, e il re ci va.'],
promuove:['Il pedone arriva in fondo e diventa $X!','{Traguardo|Missione compiuta}: il pedone è diventato $X.','Ha camminato per tutta la partita, e adesso è $X.'],
passato:['Il pedone passato avanza in $c.','$S <spingi|spinge> il pedone libero in $c: nessun pedone può più fermarlo.','{Ancora un passo|Un altro passo} verso la promozione, in $c.','Il pedone in $c {corre|ha strada libera}. Ogni passo pesa.'],
passato_vicino:['Il pedone è in $c: {mancano|ancora} $q {passi|mosse} al traguardo.','Pedone in $c. {Adesso fa paura|Così vicino, vale quasi un pezzo}.'],
torre_aperta:['La torre {prende|occupa} la colonna aperta.','Torre in $c, su una colonna senza pedoni: {il suo posto ideale|da lì vede lontano}.','$S <porti|porta> la torre dove c’è spazio, in $c.','Le torri vogliono colonne libere, e questa lo è.'],
torre_semi:['La torre in $c {preme|guarda} lungo la colonna.','Torre in $c: davanti a sé ha {solo pedoni avversari|un pedone da infastidire}.','$S <metti|mette> la torre al lavoro in $c.'],
raddoppia:['Le torri si mettono in fila: {insieme pesano il doppio|così si spalleggiano}.','Torri raddoppiate sulla colonna.'],
settima:['La torre {entra|si infila} nella penultima riga, in $c: lì ci sono i pedoni da mangiare.','Torre in $c, {nel cuore dello schieramento|tra i pedoni avversari}.'],
avamposto:['Il cavallo si pianta in $c: nessun pedone può mandarlo via.','Che casa, $c: il cavallo è difeso e nessun pedone può scacciarlo.','Avamposto in $c: il cavallo è sostenuto da un pedone, e nessun altro pedone lo disturba.'],
finestra:['$S <apri|apre> una finestra al re, con il pedone in $c.','Un po’ d’aria per il re: {niente matti a sorpresa sull’ultima riga|precauzione sensata}.','Pedone in $c, {così il re ha una via di fuga|e il re respira}.'],
donna_presto:['La donna esce presto, in $c: {rischia di farsi rincorrere|ogni pezzo che la attacca guadagna un tempo}.','Già fuori la donna. {Potente, ma esposta|Bella, ma c’è chi può disturbarla}.'],
guarda:['$A va in $c e guarda $T, che è difes~T.','Da $c $A tiene d’occhio $T.','$S <punti|punta> $T con:$K, da $c.','{Pressione|Un po’ di pressione} su $T, da $c.','$A si affaccia su $T.','$A in $c: nel mirino c’è $T, per ora difes~T.'],
indietro:['$A torna in $c.','{Passo indietro|Un passo indietro}: $A in $c.','$A si ritira in $c.','Marcia indietro, in $c.'],
re_finale:['Il re si avvicina al centro: nei finali è un pezzo {vero|come gli altri}.','Re in $c. Senza donne in giro {può uscire|non ha più paura}.','Il re si dà da fare, in $c: adesso conta anche lui.','Passo del re, in $c: nei finali ogni casa conta.','Re in $c. {Chi ha il re più attivo spesso ha ragione|Attivo, come dev’essere}.'],
re_muove:['Il re va in $c.','Re in $c.','$S <sposti|sposta> il re in $c.'],
pedone:['Pedone in $c.','Il pedone guadagna terreno, in $c.','$S <muovi|muove> un pedone: $c.','$S <avanzi|avanza> il pedone in $c.','Un piccolo passo: pedone in $c.','{Avanti|Un passo avanti} in $c.'],
rottura:['Pedone contro pedone: $S <sfidi|sfida> quello in $T.','La spinta in $c attacca il pedone in $T.','{Si cerca di aprire la posizione|Aria di battaglia}: il pedone in $c attacca quello in $T.','Tensione tra pedoni: $c contro $T.','Chi prende per primo? I pedoni in $c e in $T si guardano.','$S <provochi|provoca> il pedone in $T.','Il pedone in $T adesso ha un problema: quello arrivato in $c.','Leva di pedone, $c contro $T.'],
sostegno:['Pedone in $c, a puntellare il centro.','$S <rinforzi|rinforza> il centro con il pedone in $c.','{Una mossa solida|Solidità}, pedone in $c.','Pedone in $c: {una base per il centro|fondamenta}.'],
tranquilla:['$A va in $c.','$A in $c.','$S <sposti|sposta> $K in $c.','{Con calma|Senza fretta}, $A in $c.'],
// ---------- mosse forti
unica:['{Grande mossa|Mossa forte|Molto bene}: $fa. {Le alternative perdevano terreno|Tutto il resto era molto peggio}.','C’era una sola strada, e $S <l’hai trovata|l’ha trovata>: $fa.','$fa: {l’unica che teneva insieme la posizione|le alternative erano molto peggiori}.','Questa andava vista: $fa. Ogni altra mossa {costava cara|peggiorava parecchio le cose}.'],
unica_testa:['{Grande mossa|Mossa forte|Molto bene}: $fa.','Questa andava vista: $fa.','C’era una sola strada, e $S <l’hai trovata|l’ha trovata>: $fa.','{Precisa|Precisissima}: $fa.','$fa: {l’unica buona|la mossa che serviva}.'],
unica_minaccia:['Ferma $minaccia: {con ogni altra mossa arrivava|era la cosa più urgente}.','C’era da parare $minaccia, e questa lo fa.','Senza questa arrivava $minaccia.'],
geniale:['Un sacrificio vero! $S <dai|dà> $K in $c, e $S <ci guadagni|ci guadagna>.','{Splendida|Mossa da applausi}: $K in $c si può prendere, ma chi lo fa sta peggio.','$S <offri|offre> $K e <vinci|vince> qualcosa di più grande. Queste mosse si ricordano.'],
geniale_matto:['Se qualcuno lo prende, arriva il matto.','Chi accetta il regalo finisce sotto matto.'],
matto:['Scacco matto.','E questo è scacco matto: $A in $c.','Matto! $A chiude la partita da $c.','$A in $c, e il re non ha più case. Scacco matto.','Fine della storia: scacco matto con $K.'],
matto_pr:['Il pedone arriva in $c, si trasforma in $X, ed è scacco matto.','Promozione e matto nella stessa mossa: $X in $c.'],
mt_corridoio:['È il matto del corridoio: il re è chiuso {dietro i suoi stessi pedoni|dai suoi pezzi}, e sull’ultima riga non c’è difesa.','Ultima riga sguarnita, re senza finestra: il classico matto del corridoio.'],
mt_affogato:['Matto affogato: il re è soffocato dai suoi stessi pezzi.','Il re non ha nemmeno una casa: tutte occupate dai suoi. Si chiama matto affogato.'],
mt_barbiere:['È il matto del barbiere: donna e alfiere insieme, sul punto più debole.','Il vecchio matto del barbiere: attenzione sempre a quella casa accanto al re.'],
mt_appoggiata:['La donna è sostenuta da:$Q: il re non può prenderla.','Donna attaccata al re, con $Q alle spalle: {non c’è via d’uscita|matto da manuale}.'],
mt_scala:['È il matto della scala: una riga la chiude un pezzo, l’altra il secondo.','Due pezzi pesanti fianco a fianco: il re finisce contro il bordo. Matto della scala.'],
mt_arabo:['Torre e cavallo da soli, nell’angolo: si chiama matto arabo.'],
mt_anastasia:['Cavallo e torre insieme sul bordo: è il matto di Anastasia.'],
mt_opera:['Torre sostenuta dall’alfiere, davanti al re: è il matto dell’Opera, quello della partita di Morphy.'],
mt_boden:['I due alfieri si incrociano sul re: è il matto di Boden.'],
mt_due_alfieri:['Due alfieri su diagonali vicine: il re non trova una casa libera.'],
mt_doppio:['Scacco doppio e matto: non si può né prendere né coprire.'],
mt_torre_re:['Re e torre bastano: il re avversario è schiacciato sul bordo.'],
mt_donna_re:['Re e donna insieme: è uno dei matti da sapere a memoria.'],
mt_pedone:['A dare matto è un pedone: capita di rado.'],
mt_guardie:['Le ultime case le {chiude|controlla} $Q.','E $Q {sbarra|toglie} le vie di fuga.','Il re guarda intorno: ogni casa libera è controllata da:$Q.'],
mt_guardie2:['Il re non ha case: le controllano $Q e $U.','Tutto intorno al re ci sono $Q e $U: non resta un’uscita.','$Q e $U chiudono tutte le vie di fuga.'],
mt_solo:['Tutte le case intorno al re sono occupate o controllate.'],
patta:['E così finisce patta: $motivo.','Patta, per $motivo.'],
// ---------- errori: apertura, poi il perché
grave:['Qui la partita {prende un’altra piega|si complica parecchio}.','Questo è un errore {serio|pesante}.','{Ahi|Ahia}.','No, qui <ti è sfuggito qualcosa|qualcosa gli è sfuggito>.','{Fermiamoci un attimo|Guardiamo bene questa}.','Una mossa che costa {cara|tanto}.','{Peccato|Che peccato}.'],
grave_opp:['Un errore {serio|pesante}.','Qui $S <sbagli|sbaglia>.','{Regalo inatteso|Un regalo}.','Questa costerà cara.','{Svista|Una svista bella grossa}.'],
errore:['Qui c’è un errore.','{Non va bene|Questa non funziona}.','{Attenzione|Qui serviva attenzione}.','Una mossa da rivedere.','{Meno bene|Così no}.'],
impre:['Non è la migliore.','{Piccola imprecisione|Un’imprecisione}.','{Si poteva fare meglio|C’era di meglio}.','Mossa {discutibile|un po’ frettolosa}.',''],
p_minaccia:['La minaccia c’era già dalla mossa prima: $O [volevi|voleva] $M.','$O [minacciavi|minacciava] di $M, e questa mossa non lo impedisce.','Prima andava fermata un’altra cosa: $O [volevi|voleva] $M, e adesso [puoi|può] farlo.','L’avviso era già arrivato: la minaccia era $M.'],
p_prima:['{Il colpo arriva in due tempi|Ci vogliono due mosse}: prima $MN, poi $nome.','$O [cominci|comincia] con $MN, e subito dopo arriva $nome.','Prima $MN, e quando la polvere si posa ecco $nome.','Si parte da $MN, ma il colpo vero viene dopo: $nome.'],
p_matto1:['Adesso c’è scacco matto in una mossa: $fine.','$O [puoi|può] dare matto subito, $fine.','Lascia aperta la porta al matto $fine.'],
p_matto2:['Adesso c’è un matto in due: prima $MN, poi la chiusura $fine.','$O [puoi|può] dare matto in due mosse: $MN, e poi matto $fine.','Da qui il re non si salva: $MN, e poi matto $fine.'],
p_matto:['Ora $O [hai|ha] un matto in $n mosse: si comincia con $MN.','Il re non si salva più: $MN, e il matto arriva in $n mosse.','Da qui il matto è forzato, in $n mosse. La prima è $MN.'],
p_corridoio:['Il re è chiuso dietro i suoi pedoni: matto sull’ultima riga, $fine.'],
p_messa:['In $c $K si può prendere{| subito}, $con$rip.','$O [puoi|può] prendere $K in $c $con$rip.','Quella casa era controllata: $K si può prendere $con$rip.','$K finisce dove $O [puoi catturarl~K|può catturarl~K] $con$rip.','Prima di fermarsi in $c bisognava contare chi la controlla: $O [puoi|può] prenderl~K $con$rip.'],
p_ignorata:['$V era già sotto attacco, e lì è rimast~V: $O [puoi|può] prenderl~V $con$rip.','La minaccia c’era già da prima, su $V. Adesso $O [puoi|può] prenderl~V $con$rip.','Intanto $V resta in presa: $O [puoi|può] catturarl~V $con$rip.','$V andava messo al sicuro prima di tutto. Ora si può catturare $con$rip.','<Hai|$S ha> pensato ad altro, ma $V era in pericolo: si può prendere $con$rip.'],
p_sguarnita:['$K difendeva $V. Andando via, {la guardia sparisce|nessuno ci pensa più}, e $V si può prendere $con.','$K era la guardia di:$V: appena si sposta, $V {cade|si perde}.','Il problema è quello che $K lascia indietro: $V, che adesso {non difende più nessuno|resta senza difesa}.'],
p_sguarnita2:['$K era una delle guardie di:$V: senza, i difensori non bastano più, e si può prendere $con.','Togliendo $K dalla difesa di:$V i conti non tornano: adesso si può catturare $con.','$V aveva bisogno di:$K: andando via, chi resta non basta a difenderl~V.'],
p_aperta:['Spostando $K si apre la linea su $V, che adesso si può prendere $con.','$K copriva $V: tolto il coperchio, si perde.'],
p_presa:['$O [puoi|può] prendere $V $con$rip.','$V {cade|si perde}: $O [puoi|può] prenderl~V $con$rip.','Adesso $V si può catturare $con$rip.'],
p_inutile:['A difenderl~V c’è $G, ma è inchiodat~G: non può riprendere.','$G sembra difendere $V, ma non può muoversi: è inchiodat~G.'],
p_numeri:['Su $V contano i numeri: $at attaccanti contro $df.','Gli attaccanti su $V sono $at, i difensori $df: i conti non tornano.'],
p_cambio:['Il cambio non conviene: $O [riprendi|riprende] e <ci perdi|$S ci perde> $netto.','Nel conto degli scambi <ti|gli> manca $netto: $O [riprendi|riprende] $con.','Dare $K per $X non è un affare: $O [riprendi e resti|riprende e resta] avanti.'],
p_forchetta:['C’è una forchetta: $P $verso attacca insieme $T e $U.','$P va in $r e ne attacca due, $T e $U. Non si salvano entrambi.','Con $P in $r $O [colpisci|colpisce] due volte: $T e $U.','Guarda la casa $r: da lì $P attacca $T e $U nello stesso momento.'],
p_forchetta_re:['Scacco e attacco insieme: $P in $r colpisce il re e $U.','Con $P in $r arriva uno scacco, e nello stesso momento cade nel mirino $U.','$P va in $r con scacco e attacca anche $U: il re si sposta, e $U si perde.','Uno scacco che ne vale due: $P in $r attacca il re e $U.'],
p_inchiodatura:['$P in $r inchioda $V davanti a:$D, e poi $V si perde.','Dopo $P in $r, $V non può scappare: dietro c’è $D.','$V e $D sono sulla stessa linea: $P in $r ne approfitta.'],
p_inchiodata:['$V è inchiodat~V davanti a:$D e non può scappare: con $MN $O [vai|va] a prenderl~V.','Un pezzo inchiodato non si difende bene: $V resta fermo davanti a:$D, e cade.'],
p_infilata:['$P in $r attacca $D. Quando si sposta, dietro cade $V.','È un’infilata: $P in $r colpisce $D, e alle sue spalle c’è $V.'],
p_scoperta:['$P si sposta in $r e scopre $D: così si perde $V.','Il pericolo era nascosto: quando $P va in $r, si apre la linea di:$D verso $V.','Basta che $P vada in $r, e $D arriva su $V.'],
p_scoperta_sc:['$P si sposta in $r e lo scacco arriva da dietro, da:$D: intanto cade $V.','Scacco di scoperta: $P va in $r attaccando $V, mentre $D dà scacco.'],
p_difensore:['$O [puoi|può] eliminare il difensore, in $r, e subito dopo prendere $V.','$Vu ha una sola guardia, in $r. Presa quella, cade.'],
p_deviazione:['$G fa due lavori insieme: se riprende in $r, deve abbandonare $V.','Il punto debole è $G, che difende troppe cose: $O [giochi|gioca] in $r, e poi cade $V.','Se $G riprende in $r, $Vs resta senza difesa.'],
p_deviazione_sc:['Con lo scacco in $r $O [costringi|costringe] $G a lasciare $V.','Lo scacco in $r trascina via $G, che difendeva $V.'],
p_adescamento:['$O [puoi|può] attirare $E in $r e prenderl~E lì.','$P in $r è un’esca: se $E la prende, cade in trappola.'],
p_trappola:['$P in $r attacca $V, che non ha più case sicure.','$V è in trappola: dopo $P in $r non sa dove andare.'],
p_matto_e:['$P in $r minaccia insieme il matto e $V: non si può parare tutto.','Dopo $P in $r $S <devi|deve> fermare il matto, e intanto si perde $V.'],
p_conta:['In $r contano i numeri: $at attaccanti contro $df, e alla fine manca $netto.'],
p_intermezzo:['Prima di riprendere $O [hai|ha] una mossa in mezzo, $MN, e il conto cambia.'],
p_attacco:['$P in $r attacca $V, che non si salva più.','Dopo $P in $r $V è attaccat~V, e nessuna difesa basta.','La risposta è $P in $r: $V è sotto tiro, e cade.'],
p_attacco_lento:['La risposta è $P in $r: poche mosse, e $V è pers~V.','Dopo $P in $r $O [conquisti|conquista] $V.'],
p_scacco:['Con lo scacco in $r $O [guadagni|guadagna] tempo e poi [prendi|prende] $V.','C’è uno scacco in $r che costringe il re a muoversi. Poi cade $V.'],
p_scambi:['$O [prendi|prende] in $r, e alla fine degli scambi <hai|$S ha> $netto in meno.','La serie di catture che parte da $r <ti|gli> costa $netto.'],
p_promozione:['Il pedone in $ped corre, e nessuno lo ferma più: tra poco è una donna.','Il pedone in $ped arriva in fondo, e non c’è modo di fermarlo.','Attenzione al pedone in $ped: la strada fino all’ultima riga è libera.'],
p_f3:['Il pedone toglie al cavallo la sua casa migliore, e il re si ritrova più scoperto.'],
p_donna:['La donna così presto in campo diventa un bersaglio.'],
p_sviluppo:['Intanto $z {sono ancora a casa|aspettano ancora}.'],
// ---------- errori di posizione: che cosa non va, visto sulla scacchiera
q_perde_tempo:['$O [rispondi|risponde] con $MN, e $K deve già scappare: un tempo regalato.','Il problema è $MN: attacca subito $K, che dovrà muoversi di nuovo.','In $c $K diventa un bersaglio: arriva $MN, e bisogna spostarl~K ancora.','$K non può restare in $c: $MN l~K caccia subito.'],
q_subisce:['Adesso c’è $MN, che attacca $T e guadagna un tempo.','La risposta scomoda è $MN: $T è attaccat~T e deve pensare a sé.','$O [puoi|può] $M, con un attacco a:$T.'],
q_perde_arrocco:['Muovendo il re {si perde l’arrocco per tutta la partita|se ne va il diritto di arroccare}.','Il re si muove e rinuncia all’arrocco: al centro sarà più esposto.'],
q_perde_arrocco_torre:['La torre si sposta, e da quel lato non si arrocca più.','Muovere la torre adesso toglie l’arrocco dal lato $lato.'],
q_scopre_se:['Quel pedone era uno scudo del re: adesso $buchi {è più debole|resta scoperta}.','Davanti al re si apre un varco, in $buchi.','I pedoni davanti al re conviene lasciarli fermi: ora $buchi è un punto debole.'],
q_f3:['Il pedone toglie al cavallo la sua casa migliore, e il re si ritrova più scoperto.'],
q_spinta_ala:['Spingere sul lato di re, con il re ancora al centro, apre linee pericolose.','Con il re ancora a casa, quella spinta lo lascia più scoperto.'],
q_stesso_pezzo:['È la $n volta che $K si muove, e intanto $z aspettano.','$K ha già fatto $m mosse, mentre $z sono ancora a casa.'],
q_dormono:['Intanto $z {sono ancora a casa|aspettano ancora}.','Ci sono pezzi che non hanno ancora giocato: $z.','Prima conveniva far uscire {tutti|gli altri}: $z sono fermi al via.'],
q_donna_presto:['La donna così presto in campo diventa un bersaglio.','Con la donna fuori così presto, ogni pezzo avversario che la attacca guadagna un tempo.'],
q_chiude_mio:['In $c $K chiude la strada a:$B.','$K si mette proprio davanti a:$B, che adesso vede molto meno.','Il guaio è che $K in $c toglie aria a:$B.'],
q_lascia_re:['Se ne va uno dei pezzi che proteggevano il re: intorno ci sono già $at attaccanti.','Il re resta quasi solo: $at pezzi avversari lo guardano.'],
q_bordo:['Sul bordo il cavallo controlla solo $nc.','In $c, ai margini, il cavallo conta la metà.'],
q_passivo:['In $c $K controlla solo $nc: prima ne vedeva $nzf.','$K perde vista: controllava $ncz, adesso $nc.','In $c $K lavora poco: {vede appena|solo} $nc.'],
q_si_raddoppia:['Restano due pedoni sulla colonna $col, che non si difendono a vicenda.','Due pedoni in fila sulla colonna $col: una debolezza che resta.'],
q_si_isola:['Adesso $T è isolato: nessun pedone può più difenderlo.','$T resta senza compagni ai lati, e andrà difeso dai pezzi.'],
q_arretrato:['$T resta indietro: i pedoni accanto sono già passati e non possono più difenderlo.','Così $T diventa un bersaglio: nessun pedone può più sostenerlo.'],
q_buco:['La casa $t resta scoperta: nessun pedone può più difenderla.','Con questa spinta $t diventa un buco: lì un pezzo avversario starebbe comodo.','I pedoni non tornano indietro: adesso $t non la difende più nessun pedone.'],
q_rompe_riparo:['Il problema è $MN: <riprendi|$S riprende> col pedone, e il re resta scoperto.','Dopo $MN, il pedone che riprende apre la porta di casa al re.'],
q_rompe_pedoni:['Dopo $MN <riprendi|$S riprende> col pedone, e ne restano due in fila sulla colonna $col.','$O [puoi|può] $M, e i pedoni si rovinano: due sulla colonna $col.'],
q_re_in_giro:['Dopo $MN è il re a dover riprendere, e l’arrocco non c’è più.','$O [puoi|può] $M: il re riprende e resta al centro, senza arrocco.'],
q_scacco_arrocco:['C’è $MN: il re deve muoversi e perde l’arrocco.','Lo scacco in $r costringe il re a spostarsi: addio arrocco.'],
q_regala_coppia:['Un alfiere per un cavallo, qui, non è un buon cambio: $O [tieni|tiene] la coppia.','$S <cedi|cede> l’alfiere, e a:$O2 restano tutti e due.'],
q_cambia_sotto:['Con meno pezzi in campo, chi è avanti sta ancora meglio: qui conveniva evitare i cambi.'],
r_scopo:['Adesso $O [puoi|può] $M e $inf.','Così $O [hai|ha] via libera per $M e $inf.','La risposta è $MN, che $lui.','Il guaio è $MN, che $lui.','Lascia spazio a questa idea: $M, per $inf.','$O [ringrazi|ringrazia]: con $MN $fa.','Dopo $MN $O $fa, e [stai|sta] meglio.'],
r_ripresa:['Dopo la ripresa in $c $O $fa.','$O [riprendi|riprende] in $c, e con questo $fa.','Il cambio in $c aiuta l’altra parte: riprendendo, $O $fa.'],
r_mossa:['La risposta più forte è $MN.','Adesso $O [puoi|può] $M, e [stai|sta] meglio.','Così $O [puoi|può] $M senza problemi.'],
// come cambia la partita dopo l'errore
e_vinta_pari:['Una partita quasi vinta torna aperta.','Il vantaggio grande che <avevi|$S aveva> è sfumato.'],
e_meglio_pari:['Il vantaggio {svanisce|se ne va}: adesso si è di nuovo pari.','<Stavi|$S stava> meglio, adesso la partita è in equilibrio.'],
e_meglio_peggio:['<Stavi|$S stava> meglio, e adesso <stai|sta> peggio.','In una mossa si passa dal vantaggio alla difesa.'],
e_pari_peggio:['La partita era in equilibrio: adesso pende [dalla tua parte|dall’altra parte].','Da posizione pari a posizione difficile.','Era pari: adesso $O [stai|sta] meglio.'],
e_peggio_perso:['La posizione era già difficile, e adesso lo è molto di più.','Da qui rimontare diventa dura.'],
e_cala:['Il vantaggio resta, ma più piccolo.','<Stai|$S sta> ancora meglio, però meno di prima.'],
// ---------- occasioni perse
o_matto1:['C’era scacco matto in una mossa: $fine.','Bastava una mossa per chiudere: $fine era matto.'],
o_matto2:['C’era un matto in due: $MN, e poi la chiusura $fine.','La partita si poteva chiudere in due mosse: prima $MN, poi matto $fine.'],
o_matto:['C’era un matto in $n mosse. Il primo passo era $M.','La partita si poteva chiudere: matto in $n, e la prima mossa era $MN.'],
o_presa:['$V era lì da prendere.','Si poteva catturare $V, $con.','$V era in presa, e {nessuno l’ha tolt~V|<non l’hai visto|$S non l’ha visto>}.','<Ti|Gli> è scappat~V $V: si prendeva $con.'],
o_meno:['Si poteva ottenere di più: bastava $M.','Qualcosa si guadagna, ma $M valeva di più.','Qualcosa si guadagna, ma il bottino vero era un altro: bisognava $M.'],
o_forchetta:['C’era una forchetta: $P in $r attaccava insieme $T e $U.','<Ti è sfuggita|Gli è sfuggita> la casa $r: da lì $P colpiva $T e $U.','La forchetta era pronta, in $r: $P su $T e su $U.'],
o_forchetta_re:['C’era uno scacco a doppio effetto: $P in $r attaccava il re e $U.','Con $P in $r arrivava scacco, e insieme $U era sotto tiro.','La casa giusta era $r: scacco, e poi $U.'],
o_scoperta:['Muovendo $P in $r si scopriva $D, e cadeva $V.','Dietro $P c’era $D pronto a colpire $V: bastava spostarsi in $r.'],
o_inchiodatura:['$P in $r inchiodava $V, che poi si poteva vincere.','$V era sulla stessa linea di:$D: $P in $r l~V bloccava.'],
o_infilata:['$P in $r infilava $D, con $V dietro.','Un colpo da non perdere: $P in $r attaccava $D, e dietro cadeva $V.'],
o_difensore:['Bastava catturare in $r la guardia di:$V, e poi prendere anche il resto.','Tolto il difensore in $r, $V era pers~V.'],
o_deviazione:['Con $MN, $G doveva lasciare la difesa di:$V.','$G difendeva $V da solo: con $MN si poteva distrarre.'],
o_adescamento:['Con $MN si attirava $E in una trappola.'],
o_trappola:['Con $MN $V restava senza case: era in trappola.'],
o_matto_e:['$P in $r minacciava insieme matto e $V.'],
o_attacco:['Con $MN si attaccava $V, che non aveva difesa.','$V era il bersaglio: bastava $M.'],
o_promozione:['C’era un pedone da mandare in fondo, quello in $ped: serviva $M.','Il pedone in $ped poteva diventare donna: bisognava $M.'],
o_prima:['C’era un colpo in due tempi: prima $MN, poi $nome.','Serviva un piccolo calcolo: prima $MN, e poi $nome.'],
o_attacco_lento:['Serviva un po’ di pazienza: $M, e poche mosse dopo cadeva $V.','Con $MN si arrivava a prendere $V.','Il bersaglio era $V: si cominciava con $MN.','Si poteva puntare a:$V: il primo passo era $M.'],
o_scambi:['Contando bene gli scambi si guadagnava $netto: il primo passo era $M.','La serie di catture giusta cominciava con $MN, e valeva $netto.','Era il momento di $M: alla fine degli scambi restava $netto in più.'],
o_scacco:['C’era uno scacco da provare, $con in $r: poi cadeva $V.','Lo scacco giusto era in $r: costringeva il re a muoversi, e poi si prendeva $V.'],
o_altro:['C’era un modo per guadagnare $netto: {bisognava|serviva} $M.','Con un po’ di calcolo si poteva guadagnare $netto: il primo passo era $M.'],
// ---------- consiglio
meglio:['Meglio $M$perche.','La mossa giusta era $M$perche.','{Conveniva|Bisognava} $M$perche.','Io avrei scelto {un’altra strada|diversamente}: $M$perche.','Più forte $M$perche.','Al suo posto, era meglio $M$perche.'],
meglio_s:['Meglio $M: $imp.','La mossa giusta era $M, per $ing.','{Conveniva|Bisognava} $M e $ing.','Più forte $M: $imp.','Io avrei scelto di $M, per $ing.','Serviva $M, che $imp.','{La mossa che aiutava|L’idea buona} era $M: $imp.','C’era un’idea migliore: $M, per $ing.','Al suo posto, era meglio $M: $imp.'],
meglio_opp:['Era meglio $M$perche.','$S <dovevi|doveva> $M$perche.','La difesa giusta era $M$perche.','Più forte $M$perche.'],
// ---------- osservazioni per i momenti tranquilli
oss_doppi:['Un dettaglio: <hai|$S ha> due pedoni sulla colonna $col, e uno non può difendere l’altro.','Guarda la colonna $col: <hai|$S ha> due pedoni in fila, più deboli del solito.','I pedoni raddoppiati sulla colonna $col {si fanno sentire più avanti|sono una debolezza da ricordare}.'],
oss_isolato:['$T è isolato: nessun altro pedone può difenderlo.','Un appunto su $T: è isolato, e {andrà difeso dai pezzi|prima o poi diventa un bersaglio}.','Tieni d’occhio $T: ai lati non ha più compagni.'],
oss_arretrato:['$T è rimasto indietro, sulla colonna $col: è lì che si può premere.','Il punto debole è $T: i pedoni accanto sono già avanti e non lo aiutano.'],
oss_passato:['Non perdere di vista $T: è passato, davanti non ha più pedoni.','$T è un pedone passato: {più pezzi si cambiano, più conta|nei finali può valere la partita}.'],
oss_alfiere_cattivo:['$B è chiuso dai suoi stessi pedoni: $n sono sul suo colore di case.','Nota $B: ha quasi tutti i suoi pedoni tra i piedi.'],
oss_due_alfieri:['<Hai|$S ha> ancora tutti e due gli alfieri: più la posizione si apre, più valgono.','La coppia degli alfieri è <tua|di:$S>: conviene aprire il gioco.'],
oss_re_scoperto:['Davanti a:$Rk manca il pedone della colonna $col, e $n pezzi guardano da quella parte.','$Rk è un po’ scoperto: sulla colonna $col non c’è nessun pedone a proteggerlo.'],
oss_colonna_libera:['La colonna $col è aperta e nessuna torre l’ha ancora presa.','Una colonna senza padrone: la $col. {Chi arriva prima con una torre ci guadagna|Una torre lì starebbe benissimo}.'],
oss_indietro_sviluppo:['Il conto dei pezzi leggeri in gioco: <tu ne hai|$S ne ha> $n, l’altra parte $n2.','Sviluppo: <sei|$S è> un passo indietro, $pzn fuori contro $n2.'],
oss_alfieri_contrari:['Gli alfieri viaggiano su colori diversi: {spesso finisce patta|anche con un pedone in più è dura vincere}.'],
// ---------- storie dei pezzi
v_mai_mosso:['$T non si era ancora moss~T.','$T se ne va senza aver mai giocato.'],
v_viaggio:['{Finisce qui|Si ferma qui} il viaggio di:$T: $n mosse in tutto.','$T ne aveva fatta di strada: $n mosse.'],
v_volte:['È già la $n volta che $K si muove.','$K non si ferma mai: siamo a $m mosse.'],
v_pedone:['Era partito dalla casa $da.','Ne ha fatta di strada, da $da.'],
// ---------- il filo del racconto
non_punita:['{E|Ma} $S <non te ne accorgi|non se ne accorge>: $T si poteva prendere.','$S <lasci|lascia> correre: $T era lì.','L’errore di prima passa inosservato: si poteva prendere $T.'],
graziato:['Per fortuna $S non se ne accorge.','{Pericolo passato|Scampata}: $S non approfitta dell’errore.'],
sotto:['Adesso <ti|gli> manca $netto.','Risultato: <hai|$S ha> perso $netto.','{Nel conto dei pezzi|Sulla bilancia} <ti|gli> manca $netto.'],
sopra:['{Adesso|Tirando le somme} <hai|$S ha> $netto di vantaggio.','{Il conto dei pezzi parla chiaro|Sulla bilancia}: $netto di vantaggio.','Materiale alla mano, <hai|$S ha> $netto in più.'],
pari:['I pezzi sono {di nuovo pari|pari}.'],
svolta_me:['{È il momento in cui la partita cambia mano|La partita cambia padrone}: adesso stai meglio tu.','Da qui il vantaggio passa dalla tua parte.','La bilancia si sposta: ora preferirei avere i tuoi pezzi.'],
svolta_lui:['{È il momento in cui la partita cambia mano|La partita cambia padrone}: adesso sta meglio $chi.','Da qui il vantaggio passa di là.','La bilancia si sposta: ora i pezzi migliori li ha $chi.'],
decisa:['A questo punto la partita è {quasi decisa|in salita}: serve un errore di chi sta meglio.'],
richiamo:['{Quel|Il} pezzo perso alla mossa $n {comincia a pesare|si sente ancora}.','Il conto della mossa $n {non è ancora chiuso|continua ad arrivare}: con $netto in meno ogni scambio aiuta chi è avanti.'],
stallo:['Occhio allo stallo: al re avversario $nm.','Con così poche mosse a disposizione, attenzione a non lasciare il re senza case: sarebbe patta.'],
ripetizione:['Questa posizione si è già vista: alla terza volta è patta.','Si torna a una posizione già vista. Se succede ancora, è patta per ripetizione.'],
zugzwang:['E adesso chi deve muovere sta peggio proprio perché deve muovere: si chiama zugzwang.','Zugzwang: qualunque mossa peggiora la posizione, ma passare non si può.'],
fin_pedoni:['Restano soltanto i pedoni e i re: qui ogni passo del re vale una mossa di vantaggio.','Finale di pedoni: {conta il re più vicino|vince spesso il re più attivo}.'],
fin_torri:['Finale di torri: la torre deve restare attiva, e il re vicino ai pedoni.','Torri e pedoni, il finale più comune: chi ha la torre più libera comanda.'],
fin_donne:['Finale di donne: attenzione agli scacchi continui, che salvano tante partite.'],
fin_alfcav:['Alfiere contro cavallo: con i pedoni sui due lati l’alfiere corre di più, in spazi stretti è meglio il cavallo.'],
fin_leggeri:['Pochi pezzi leggeri e pedoni: adesso il re può venire al centro.'],
fin_vince:['$R è rimasto solo: adesso basta il metodo. Si chiude poco alla volta, verso il bordo.','<Ti manca|Manca> solo il matto: re e pezzi insieme, senza fretta, con un occhio allo stallo.'],
finale_donne:['{Via le donne|Le donne sono uscite}: comincia un’altra partita, dove contano i pedoni e i re.'],
finale:['Con pochi pezzi rimasti si entra nel finale.','Restano pochi pezzi: {da qui|adesso} contano i pedoni e i re.','Comincia il finale: {anche il re, adesso, può attaccare|ogni pedone vale di più}.','{Siamo al finale|È il momento del finale}: il re può uscire e dare una mano.'],
mediogioco:['L’apertura è finita: tutti e due hanno arroccato, adesso servono i piani.','Re al sicuro da entrambe le parti: comincia il gioco vero.'],
casa:['Nota una cosa: $z {non si sono ancora mossi|sono ancora al punto di partenza}.','Intanto $z dormono ancora.'],
re_centro:['$R0 è ancora al centro. {Prima o poi si sente|È un rischio che cresce}.'],
ripete2:['È la seconda volta {in questa partita|oggi} che $vizio.','Era già successo alla mossa $prima: $vizio.'],
ripete3:['{Ci risiamo|Di nuovo}: $vizio. {È questa l’abitudine da correggere|Ecco su che cosa lavorare}.','Terza volta che $vizio. {Non è sfortuna, è un’abitudine|Vale più di qualsiasi teoria}: ne riparliamo alla fine.'],
bravo:['{Bene|Bravo occhio|Ben fatto}.','{Giusto|Esatto} così.','Ottima scelta.','{Mi piace|Questa mi piace}.','Proprio quella che avrei giocato.','{Bella|Bella idea}.'],
// ---------- durante la partita: la mossa dell'avversario, senza svelare la risposta
g_mossa:['$A va in $c.','$S <muovi|muove> $K in $c.','$A in $c.'],
g_mossa_c:['$A prende in $c.','$S <catturi|cattura> $T.'],
g_presa:['Qualcosa è rimasto in presa: guarda bene le catture.','C’è un pezzo che nessuno difende abbastanza. Lo vedi?','Prima di muovere passa in rassegna le catture: una è molto buona.'],
g_forchetta:['C’è una casa da cui un tuo pezzo ne attacca due. Cercala.','Due bersagli, una mossa sola: la trovi?','Guarda dove può arrivare ogni tuo pezzo: uno colpisce due volte.'],
g_matto:['Qui c’è qualcosa di grosso: guarda per primi tutti gli scacchi.','Il re avversario è più debole di quanto sembri. Cerca gli scacchi.','Fermati un momento: può essere la mossa decisiva.'],
g_linea:['Due pezzi avversari sono sulla stessa linea: si può sfruttare.','Guarda le linee lunghe, diagonali e colonne: c’è qualcosa.'],
g_scoperta:['Un tuo pezzo ne copre un altro: che cosa succede se si sposta?','Guarda chi c’è dietro ai tuoi pezzi: spostandone uno se ne sveglia un altro.'],
g_difensore:['C’è un pezzo con una sola guardia. E se la guardia sparisse?','Un difensore avversario ha troppo lavoro: si può approfittarne.'],
g_tattica:['Questa mossa ha un punto debole: cerca scacchi e catture.','C’è un’occasione: vale la pena di pensarci qualche secondo in più.','Prima del tuo piano, controlla le mosse che forzano la risposta.'],
g_posizione:['Non è la mossa più precisa: come puoi approfittarne?','Ti lascia un po’ di spazio: quale pezzo puoi migliorare?'],
g_rispondi:['Come rispondi?','Pensaci prima di seguire il tuo piano.','Serve una difesa, o una minaccia più grande.','A te trovare la risposta.'],
g_calma:['Nessun pericolo immediato: continua con il tuo piano.','Hai tempo: migliora il pezzo messo peggio.','Tocca a te, senza fretta.'],
// ---------- inizio e fine
inizio:['{Riguardiamola con calma|Rivediamola insieme}. $gioca','{Eccoci|Bene, si riparte dall’inizio}. $gioca Ti dico quello che vedo, mossa per mossa.','$gioca {Vediamo dove si è decisa|Cerchiamo il momento in cui è cambiata}.','Rimetto i pezzi a posto e si riparte. $gioca'],
fine_vinta:['Hai vinto, {e si è visto perché|bella soddisfazione}.','Partita vinta. {Complimenti|Ben giocata}.','Vittoria tua.'],
fine_persa:['È andata così, {ma c’è parecchio da portarsi a casa|e capita a tutti}.','Partita persa, {ma istruttiva|e proprio per questo utile}.','Stavolta ha vinto l’avversario.'],
fine_patta:['Finisce in parità.','Mezzo punto a testa.'],
fine_altri:['E la partita finisce qui.','Così si chiude.'],
accetta:['Il sacrificio viene accettato: $A prende in $c.','$S <prendi|prende>, ma il conto arriva adesso.','Preso. Era proprio quello che il sacrificio voleva.'],
lode_arrocco:['Hai messo il re al sicuro presto, alla mossa $n.','Bene l’arrocco alla mossa $n: ti ha tolto un pensiero.'],
lode_sviluppo:['Cavalli e alfieri fuori entro la decima mossa: buona apertura.','Sviluppo rapido: alla decima mossa cavalli e alfieri erano già in gioco.'],
lode_unica:['La mossa che mi è piaciuta di più è stata la $n, $M: era l’unica buona.'],
lode_precisa:['Hai giocato con precisione: {nessun errore serio|sbagli veri non ne ho visti}.'],
equilibrio:['Fino alla mossa $n la partita era in equilibrio.','Per $n mosse nessuno dei due ha preso il sopravvento.'],
costo:['Il momento più caro è stato alla mossa $n, con $K in $c. $perche','Se dovessi scegliere una mossa da rigiocare, sceglierei la $n: $K in $c. $perche','La partita si è {spostata|decisa} alla mossa $n, con $K in $c. $perche'],
tornato:['Un problema è tornato $v volte, alle mosse $dove: $vizio.','Alle mosse $dove è successa la stessa cosa: $vizio.'],
abitudine:['Per la prossima, una cosa sola: $x','Porta con te un’abitudine: $x','Su che cosa lavorare? $x'],
ancora:['Non è la prima volta: l’ho visto anche in {altre partite recenti|partite di questi giorni}. Lavoriamoci.'],
migliora:['Nelle partite precedenti ti capitava spesso che $vizio. Stavolta no: {si vede il progresso|bel passo avanti}.']
};
// ---------- gli scopi, all'infinito: il racconto li coniuga da sé
const SCOPI={
apre_b:['aprire la diagonale a:$B','liberare $B','fare strada a:$B','dare aria a:$B','aprire la diagonale a:$B, che adesso guarda $T','lasciare via libera a:$B','fare respirare $B'],
apre_r:['aprire la strada a:$B','dare spazio a:$B','liberare la linea di:$B','aprire la linea di:$B fino a:$T'],
apre_q:['fare strada a:$B','aprire una via a:$B','aprire la linea di:$B fino a:$T'],
apre_due:['aprire la strada a:$B e a:$C','liberare in un colpo $B e $C','dare aria a:$B e a:$C'],
pronto_arrocco:['preparare l’arrocco','sgombrare la strada per l’arrocco','liberare le case dell’arrocco','rendere possibile l’arrocco'],
verso_arrocco:['avvicinare l’arrocco','fare strada all’arrocco','sgombrare un lato per l’arrocco'],
nega_arrocco:['impedire l’arrocco a:$R','tenere $R al centro','vietare l’arrocco a:$R'],
toglie_arrocco:['costringere $R a muoversi, e a rinunciare all’arrocco'],
sostiene:['difendere $T','sostenere $T','dare una mano a:$T','proteggere $T da:$U','coprire $T, che $U teneva sotto tiro','rinforzare $T'],
preme:['aggiungere un attaccante su $T','aumentare la pressione su:$T','mettere altra pressione su:$T'],
toglie_casa:['togliere la casa $t a:$T','impedire a:$T di arrivare in $t','chiudere la porta di $t a:$T','vietare $t a:$T'],
nega_cavallo:['impedire a:$T di uscire in $t','togliere a:$T la sua casa naturale, $t'],
spazio:['guadagnare spazio $lato','prendere terreno $lato','togliere respiro all’altra parte, $lato'],
chiude_centro:['chiudere il centro','bloccare il centro'],
catena:['formare una catena con il pedone in $t'],
nasce_passato:['creare un pedone passato'],
coppia:['conquistare la coppia degli alfieri','tenere la coppia degli alfieri'],
apre_colonna:['aprire la colonna $col a:$T','dare a:$T una colonna libera'],
apre_colonna_v:['aprire la colonna $col'],
semiapre:['aprire la colonna $col a:$T','dare a:$T una colonna su cui premere'],
verso_centro:['portare un pedone verso il centro','rinforzare il centro'],
scopre_re:['aprire un varco davanti a:$R','togliere un pedone allo scudo di:$R'],
toglie_difensore:['togliere la guardia a:$T','eliminare chi difendeva $T','lasciare $Ts senza difesa'],
isola:['isolare $T','lasciare $T senza compagni ai lati'],
aggiusta:['sistemare la struttura dei pedoni'],
centralizza:['occupare una casa centrale','controllare $nc dal centro','piazzarsi in pieno centro'],
respira:['controllare $nc','trovare più spazio, con $nc a disposizione'],
verso_re:['puntare $R','avvicinare un altro pezzo a:$R','guardare le case intorno a:$R','unirsi all’attacco contro $R'],
batteria:['mettere in fila donna e alfiere, con il bersaglio in $t'],
contende:['contendere la colonna $col a:$T','sfidare $T per la colonna $col','opporsi a:$T sulla colonna $col'],
mira_colonna:['puntare $T lungo la colonna $col','mettersi di fronte a:$T, sulla colonna $col'],
collega:['collegare le torri','mettere in contatto le torri','lasciare le torri libere di aiutarsi'],
blocca:['bloccare $T','sbarrare la strada a:$T','fermare la corsa di:$T','piantarsi davanti a:$T'],
dietro:['spingere $T da dietro','sostenere $T da dietro'],
sorveglia:['tenere d’occhio la strada di:$T','controllare la casa $t, sulla strada di:$T','tenere sotto controllo $T, che vuole andare in fondo'],
dietro_suo:['controllare $T da dietro','mettersi alle spalle di:$T'],
taglia:['tagliare la strada a:$R sulla $barr','chiudere $R oltre la $barr'],
opposizione:['prendere l’opposizione'],
scorta:['accompagnare $T','scortare $T','mettersi accanto a:$T'],
verso_pedone:['avvicinarsi a:$T','puntare $T','andare verso $T'],
insegue:['inseguire $T','rincorrere $T','correre verso $T'],
sviluppo_finito:['completare lo sviluppo','finire lo sviluppo dei pezzi leggeri'],
offre_donne:['proporre il cambio delle donne','offrire il cambio delle donne'],
offre_cambio:['proporre il cambio con $T','chiedere il cambio con $T'],
chiude_linea:['chiudere la linea di:$T','sbarrare la strada a:$T','coprire la linea di:$T'],
esce_linea:['uscire dalla linea di:$T','togliersi dalla linea di:$T'],
schioda:['liberare $T dall’inchiodatura','sciogliere l’inchiodatura di:$U','sbloccare $T, che era inchiodat~T'],
toglie_inchioda:['liberare $T, che era inchiodat~T','eliminare chi bloccava $T'],
prepara_spinta:['preparare la spinta in $z','sostenere la spinta in $z','appoggiare il pedone che andrà in $z'],
minaccia_matto1:['minacciare scacco matto $fine','minacciare matto $fine','preparare il matto $fine'],
minaccia:['attaccare $T','minacciare $T','mettere in pericolo $T'],
minaccia_due:['attaccare insieme $T e $U','colpire $T e $U'],
caccia:['scacciare $T','chiedere a:$T che cosa vuole fare','disturbare $T'],
guarda:['mettere pressione su:$T','puntare $T','guardare $T'],
inchioda:['inchiodare $T davanti a:$D','bloccare $T, che ha $D alle spalle'],
infila:['attaccare $T, con $D dietro'],
scappa:['mettere in salvo $K','uscire dal pericolo','togliersi dai guai','togliersi dal pericolo'],
protegge:['mettere al sicuro $T','difendere $T, che era in pericolo','salvare $T'],
arrocco:['mettere al riparo il re','portare il re al sicuro e la torre in gioco'],
centro:['prendere spazio al centro','occupare il centro','farsi valere al centro'],
sviluppo:['mettere in gioco un altro pezzo','sviluppare un pezzo in più','portare un pezzo nuovo in campo'],
torre_aperta:['prendere la colonna aperta','occupare una colonna libera'],
torre_semi:['premere lungo la colonna','lavorare lungo la colonna'],
raddoppia:['raddoppiare le torri','mettere le due torri in fila'],
settima:['entrare nella penultima riga'],
passato:['avvicinare il pedone alla promozione','fare un altro passo verso la promozione','portare avanti il pedone passato'],
avamposto:['occupare una casa da cui nessun pedone può cacciarlo'],
finestra:['aprire una via di fuga al re','dare aria al re'],
fianchetto:['mettere l’alfiere sulla diagonale lunga'],
rottura:['attaccare il pedone in $T','sfidare il pedone in $T'],
prende:['guadagnare $T','portare via $T'],
scacco:['costringere il re a rispondere'],
f7:['puntare $f, accanto al re']
};
// ---------- le aperture: che idea c'è dietro il nome
const IDEE=[
[/siciliana rovesciata/,['È una siciliana a colori invertiti, con un tempo in più per il bianco.']],
[/Gambetto viennese/,['Ecco la spinta in f4: il bianco offre un pedone per aprire la colonna.']],
[/Gambetto di re accettato/,['Il nero prende: adesso il bianco vuole riconquistare quel pedone attaccando.']],
[/Evans accettato/,['Il nero prende, e il bianco guadagna un tempo con il pedone in c3.']],
[/Grand Prix/,['Il bianco punta dritto al re nero, con il pedone in f4 a fare da apripista.']],
[/Caro-Kann classica/,['L’alfiere nero esce in f5 prima di chiudere i pedoni: è il suo vantaggio sulla francese.']],
[/Caro-Kann: variante di cambio/,['Struttura chiara: al bianco la colonna e, al nero la colonna c.']],
[/variante fantasia/,['Il bianco sostiene e4 con il pedone f, a costo di scoprire un po’ il re.']],
[/Sämisch/,['Il pedone in f3 puntella e4: il bianco vuole un centro di pietra.']],
[/Apertura di re/,['Il pedone in e4 apre subito la strada all’alfiere e alla donna.','È la prima mossa più amata da chi vuole attaccare.']],
[/Partita aperta/,['Armi pari al centro: qui i pezzi escono in fretta.','Il centro è diviso a metà, e le partite di questo tipo si aprono presto.']],
[/Partita di cavallo di re/,['Il cavallo attacca subito il pedone in e5: tocca al nero difenderlo.','Una mossa e una domanda: chi difende il pedone in e5?']],
[/Pianissimo/,['Partita paziente: prima tutti i pezzi al loro posto, poi la spinta in d4.','Il pedone in d3 tiene tutto solido: la battaglia arriva più tardi.']],
[/Giuoco Piano/,['Gli alfieri si guardano da lontano: tutti e due puntano la casa accanto al re.','Il bianco di solito prepara d4 con il pedone in c3.']],
[/Partita italiana/,['L’alfiere in c4 guarda f7, che all’inizio difende soltanto il re.','È una delle aperture più antiche: sviluppo rapido e occhi su f7.']],
[/Evans/,['Il bianco regala un pedone per guadagnare tempo e prendersi il centro.','Un pedone in cambio di velocità: l’idea è spingere in c3 e poi in d4.']],
[/Fegatello/,['Il cavallo si sacrifica in f7 per trascinare il re nero al centro.']],
[/Traxler/,['Il nero ignora la minaccia in f7 e contrattacca in f2: posizione da brividi.']],
[/Due cavalli: attacco/,['Cavallo e alfiere puntano insieme f7: il nero deve rispondere con precisione.']],
[/due cavalli/i,['Il nero non si limita a difendere: attacca il pedone in e4.','Contrattacco immediato: il cavallo in f6 guarda e4.']],
[/Difesa ungherese/,['L’alfiere in e7 è prudente: evita le complicazioni.']],
[/Blackburne/,['Attenzione, è una trappola: se il bianco prende in e5, la donna nera arriva in g5.']],
[/Morphy/,['Il pedone in a6 chiede subito all’alfiere che cosa vuole fare.']],
[/Spagnola: variante di cambio/,['Il bianco rovina i pedoni al nero, che in cambio tiene la coppia degli alfieri.']],
[/Marshall/,['Il nero offre un pedone per lanciarsi all’attacco del re bianco.']],
[/berlinese/,['Solida e famosa: spesso porta presto a un finale senza donne.']],
[/Spagnola chiusa/,['Si gioca di manovra, con quasi tutti i pezzi ancora in campo.']],
[/Spagnola aperta/,['Il nero prende in e4 e cerca gioco attivo per i suoi pezzi.']],
[/Schliemann|lettone|elefante|Falkbeer/,['Il nero contrattacca subito al centro: si rischia da tutte e due le parti.']],
[/Steinitz/,['Solida, ma i pezzi neri hanno poco spazio.']],
[/Spagnola: difesa classica/,['L’alfiere nero esce attivo e guarda f2.']],
[/difesa Bird/,['Il nero propone il cambio dei cavalli e cerca un gioco fuori dai soliti schemi.']],
[/spagnola/i,['L’alfiere preme sul cavallo che difende e5: una tensione che può durare a lungo.','La minaccia è lontana, ma vera: togliere il cavallo che difende e5.']],
[/Gambetto scozzese|Göring|danese|Morra/,['Un pedone in cambio di sviluppo rapido e linee aperte.','Il bianco dà un pedone per portare fuori i pezzi più in fretta.']],
[/scozzese/i,['Il bianco apre subito il centro, senza aspettare.','Con la spinta in d4 il gioco si apre presto: contano i pezzi in campo.']],
[/tre cavalli|quattro cavalli/,['Sviluppo simmetrico: prima fuori tutti i cavalli, poi si vede.']],
[/Ponziani/,['Il pedone in c3 prepara d4, ma toglie al cavallo la sua casa.']],
[/Petrov/,['Invece di difendere e5, il nero attacca e4.','Attenzione al dettaglio: il nero, prima di riprendere in e4, deve cacciare il cavallo con d6.']],
[/Philidor/,['Il pedone in d6 difende e5: solido, ma chiude l’alfiere in f8.']],
[/Damiano/,['Difendere con il pedone in f6 indebolisce il re: è una delle difese più rischiose.']],
[/viennese/i,['Il cavallo in c3 prepara spesso la spinta in f4.']],
[/Gambetto di re rifiutato/,['Il nero non prende, e l’alfiere in c5 per ora impedisce l’arrocco corto.']],
[/Gambetto di re/,['Il bianco offre il pedone f per aprire la colonna e attaccare.','Apertura romantica: un pedone in cambio dell’attacco.']],
[/Partita d'alfiere/,['L’alfiere esce prima del cavallo e punta subito f7.']],
[/Partita del centro/,['La donna esce presto, e il nero può attaccarla guadagnando un tempo.']],
[/Parham/,['La donna attacca subito il pedone in e5: aggressiva, ma si espone.']],
[/Alapin/,['Il pedone in c3 prepara d4: il bianco vuole due pedoni al centro.']],
[/Siciliana chiusa/,['Il bianco non apre il centro: prepara un attacco sul lato di re.']],
[/Bowdler/,['L’alfiere guarda f7, ma il nero può chiudergli la strada con e6.']],
[/gambetto dell'ala/,['Il bianco offre il pedone b per togliere di mezzo il pedone c.']],
[/Rossolimo|Mosca/,['Con l’alfiere in b5 il bianco evita le varianti più taglienti.']],
[/dragone/,['L’alfiere nero andrà in g7: sulla diagonale lunga sembra un drago.']],
[/Sveshnikov/,['Il nero caccia il cavallo, ma lascia un buco in d5.']],
[/Najdorf/,['Il pedone in a6 toglie la casa b5 ai pezzi bianchi e prepara la spinta in b5.']],
[/Scheveningen/,['Piccolo centro nero, in d6 e in e6: compatto e difficile da sfondare.']],
[/Taimanov|variante Kan/,['Il nero resta flessibile: decide più tardi dove mettere i pezzi.']],
[/Siciliana aperta|Siciliana classica/,['Il bianco ha più spazio, il nero un pedone centrale in più: partita tesa.']],
[/siciliana/i,['Il nero combatte per il centro da lontano, con il pedone in c5.','Niente simmetria: chi gioca la siciliana cerca la lotta.']],
[/Francese: variante di spinta/,['Il bianco prende spazio con e5: il nero attaccherà la base, in d4.']],
[/Francese: variante di cambio/,['Il cambio dei pedoni libera l’alfiere in c8 e rende tutto simmetrico.']],
[/Francese: variante Tarrasch/,['Il cavallo in d2 evita di farsi inchiodare dall’alfiere in b4.']],
[/Winawer/,['L’alfiere in b4 inchioda il cavallo in c3 e mette pressione su e4.']],
[/Rubinstein/,['Il nero cambia al centro e cerca una posizione semplice e solida.']],
[/francese/i,['Solida, ma l’alfiere in c8 resta chiuso dietro i suoi pedoni.','Il nero prepara d5 e accetta di avere un alfiere un po’ prigioniero.']],
[/Caro-Kann: variante di spinta/,['Il bianco prende spazio, ma l’alfiere nero può uscire in f5.']],
[/Panov/,['Il bianco accetta un pedone isolato al centro in cambio di gioco attivo.']],
[/Caro-Kann/,['Somiglia alla francese, ma qui l’alfiere in c8 può uscire.','Il pedone in c6 prepara d5: una delle difese più solide.']],
[/Scandinava moderna/,['Il nero vuole riprendere in d5 con il cavallo, per non esporre la donna.']],
[/Scandinava: linea/,['Il cavallo in c3 ha guadagnato un tempo sulla donna.']],
[/scandinava/i,['Il nero attacca subito il pedone in e4: in cambio, spesso la donna esce presto.']],
[/austriaco/,['Con il pedone in f4 il bianco prende tutto lo spazio che può.']],
[/Pirc|Difesa moderna/,['Il nero lascia il centro al bianco, per attaccarlo più tardi.']],
[/Alekhine/,['Il nero provoca i pedoni bianchi ad avanzare, per poi attaccarli.']],
[/Nimzowitsch|Owen|St\. George|Borg/,['Strada poco battuta: il nero vuole uscire presto dai libri.']],
[/Gambetto di donna accettato/,['Il nero prende, ma tenersi quel pedone è difficile.']],
[/Gambetto di donna rifiutato|ortodossa/,['Il nero tiene il centro, al prezzo di un alfiere chiuso in c8.']],
[/Gambetto di donna: variante di cambio/,['Con il cambio in d5 si libera l’alfiere in c8, ma la struttura è fissata.']],
[/Gambetto di donna$/,['Non è un vero regalo: il pedone in c4 di solito si recupera.','Il pedone in c4 attacca d5: il bianco vuole il centro.']],
[/Difesa Tarrasch/,['Il nero accetta un pedone isolato per avere i pezzi liberi.']],
[/semislava/,['Solidissima, ma l’alfiere in c8 dovrà aspettare.']],
[/slava/,['Il pedone in c6 sostiene d5 e lascia libero l’alfiere in c8.']],
[/Albin|Budapest|Englund/,['Il nero offre un pedone per giocare subito all’attacco.']],
[/Cigorin/,['Il nero preferisce i pezzi attivi alla solidità dei pedoni.']],
[/Londra/,['L’alfiere esce prima di chiudere i pedoni: uno schema buono quasi contro tutto.','Sistema semplice e robusto: gli stessi sviluppi contro quasi ogni difesa.']],
[/Colle/,['Il bianco costruisce con calma e prepara la spinta in e4.']],
[/Blackmar/,['Un pedone per aprire linee e attaccare: gioco molto diretto.']],
[/Veresov/,['Cavallo in c3 e alfiere in g5: il bianco sogna la spinta in e4.']],
[/Grünfeld/,['Il nero lascia al bianco un grande centro, e poi lo bersaglia.']],
[/Nimzo/,['L’alfiere in b4 inchioda il cavallo e frena la spinta in e4.']],
[/ovest-indiana/,['L’alfiere nero andrà in b7, a guardare la diagonale lunga.']],
[/Bogo/,['Uno scacco per semplificare e sviluppare in fretta.']],
[/catalana/,['L’alfiere in g2 lavora da lontano, su tutta la diagonale.']],
[/Benko/,['Un pedone per due colonne aperte: le torri nere avranno lavoro.']],
[/Benoni/,['Il nero attacca il centro bianco dal lato, con il pedone in c5.']],
[/est-indiana|Attacco est-indiano/i,['L’alfiere va in fianchetto, e il centro si colpisce dopo.','Prima il re al sicuro, poi la spinta al centro.']],
[/Trompowsky|Torre/,['L’alfiere in g5 disturba subito il cavallo in f6.']],
[/Staunton/,['Il bianco offre un pedone per aprire la strada verso il re nero.']],
[/muro di pietra/,['I pedoni neri formano un muro sulle case bianche: solido, ma con un buco in e5.']],
[/olandese|Leningrado/i,['Il pedone in f5 controlla e4, ma scopre un po’ il re.']],
[/indiana/i,['Il cavallo in f6 controlla e4: niente centro grande gratis.']],
[/Sistema|Partita di donna|Apertura di donna/,['Il pedone in d4 è già difeso dalla donna: un centro solido.','Gioco di posizione: il centro si costruisce un passo alla volta.']],
[/simmetrica/,['Per ora il nero copia: tutto si deciderà più avanti.']],
[/inglese/i,['Il bianco controlla d5 da lontano, senza scoprire subito le carte.']],
[/Réti/,['Il bianco controlla il centro con i pezzi, prima di occuparlo con i pedoni.']],
[/From/,['Il nero offre un pedone per attaccare il re, già un po’ scoperto.']],
[/Apertura Bird/,['Il pedone in f4 controlla e5, ma toglie una difesa al re.']],
[/Larsen/,['L’alfiere andrà in b2, a guardare tutta la diagonale lunga.']],
[/Sokolsky|Grob|Ware|Kádas|Durkin|Amar|Barnes|Clemenz|Anderssen|Van|Saragozza|Mieses/,['Una prima mossa insolita: serve soprattutto a uscire dai libri.']],
[/Apertura ungherese/,['Il bianco prepara subito l’alfiere in g2.']]
];
// i vizi: come si raccontano, che cosa allenare, quale lezione aprire
const VIZI={
messa:{t:'un pezzo finisce dove si può catturare',x:'prima di lasciare un pezzo in una casa, guarda chi la controlla. Tutta la scacchiera, non solo lì vicino.',l:['presa']},
ignorata:{t:'una minaccia già in campo resta senza risposta',x:'dopo ogni mossa dell’avversario chiediti che cosa minaccia, prima di pensare al tuo piano.',l:['presa','duemosse']},
sguarnita:{t:'un pezzo si sposta e ne lascia un altro senza difesa',x:'prima di muovere un pezzo, chiediti che cosa stava difendendo.',l:['difensore','presa']},
forchetta:{t:'arriva una forchetta',x:'controlla le case da cui un pezzo avversario può attaccarne due dei tuoi, soprattutto con lo scacco.',l:['forchetta']},
linea:{t:'due pezzi sulla stessa linea finiscono nei guai',x:'fai attenzione quando il re o la donna stanno in fila con un altro tuo pezzo.',l:['inchiodatura','infilata']},
scoperta:{t:'un attacco arriva da dietro un pezzo che si sposta',x:'segui le diagonali e le colonne fino in fondo, anche oltre il primo pezzo.',l:['scoperta']},
matto:{t:'il re resta senza difese',x:'quando i pezzi avversari si avvicinano al re, guarda per primi tutti gli scacchi che possono darti.',l:['corridoio','matto']},
occasione:{t:'un’occasione passa inosservata',x:'prima di ogni mossa cerca scacchi e catture, i tuoi. Bastano cinque secondi.',l:['duemosse','valore']},
cambio:{t:'uno scambio finisce in perdita',x:'prima di catturare, conta chi attacca e chi difende, e comincia dal pezzo che vale meno.',l:['valore','presa']},
attacco:{t:'un attacco nasce due mosse prima',x:'immagina sempre la risposta più fastidiosa dell’avversario, e poi la tua mossa dopo.',l:['duemosse']},
sovraccarico:{t:'un difensore solo deve pensare a troppe cose',x:'quando un pezzo ne difende due, trovagli un aiuto prima che te lo portino via.',l:['difensore']},
tempo:{t:'un pezzo va dove lo si può scacciare subito',x:'prima di mettere un pezzo in una casa, chiediti se un pedone o un cavallo può attaccarlo alla mossa dopo.',l:['apertura','duemosse']},
sviluppo:{t:'i pezzi restano a casa troppo a lungo',x:'nelle prime dieci mosse fai uscire cavalli e alfieri, uno per volta, e arrocca.',l:['apertura']},
re:{t:'il re perde il suo riparo',x:'tieni fermi i pedoni davanti al re e arrocca presto: ogni spinta lì lascia un buco.',l:['corridoio','apertura']},
pedoni:{t:'una spinta di pedone lascia una debolezza',x:'i pedoni non tornano indietro: prima di spingere, guarda quali case non difenderai più.',l:['apertura','colonna']},
posizione:{t:'la mossa scelta è meno utile di un’altra',x:'quando non sai che cosa fare, cerca il tuo pezzo messo peggio e migliora quello.',l:['apertura','colonna']}
};
// ---------- i colpi spiegati mossa per mossa. Queste sono frasi minuscole e senza punto: si montano dentro le cornici
Object.assign(FRASI,{
// che cosa fa la prima mossa di una combinazione (la mossa è già stata nominata)
y_adesca_re:['il re $deve e {finisce|si ritrova} in $c, proprio dove serve','è un’esca per il re, che $deve e {arriva|finisce} in $c','tutto serve a tirare il re in $c','il re $deve, e in $c {diventa un bersaglio|si ritrova sotto tiro}'],
y_adesca:['$X $deve e {finisce|si ritrova} in $c, dove {diventa un bersaglio|si può colpire}','è un’esca per $X','serve ad attirare $X in $c'],
y_devia:['$X $deve e {lascia|abbandona} $V','è un’esca, perché $X $deve e non difende più $V','prendendo in $c, $X {si allontana da:$V|lascia sol~V $V}','$X aveva da difendere $V, ma $deve in $c'],
y_devia_scambio:['$X riprende e così {lascia|non difende più} $V','lo scambio porta via $X dalla difesa di:$V','riprende $X, che però difendeva $V'],
y_devia_matto:['$X $deve, e {la casa $casa resta libera|non controlla più $casa}','$X doveva sorvegliare $casa, ma $deve in $c','è un’esca, che porta $X lontano da $casa'],
y_devia_sc:['$X deve rispondere allo scacco e {lascia|abbandona} $V','lo scacco porta $X lontano da:$V'],
y_devia_sc_matto:['$X si deve spostare, e non controlla più $casa','lo scacco porta via $X dalla casa $casa'],
y_devia_prom:['$X $deve, e {il pedone passa|non può più fermare il pedone}','prendendo in $c, $X lascia correre il pedone','è un’esca, perché $X $deve e la strada per $casa è libera'],
y_devia_prom_sc:['$X deve rispondere allo scacco, e il pedone passa','lo scacco porta $X lontano dal pedone'],
y_difensore:['sparisce $G, che difendeva $V','se ne va $G, {la guardia|il difensore} di:$V','via $G, che teneva in piedi $V'],
y_difensore_matto:['sparisce $G, che controllava $casa','via $G, che teneva d’occhio la casa $casa'],
y_sgombero:['così si libera la casa $casa per $B','la casa $casa serve a:$B: per questo $K se ne va','$K si toglie di mezzo e lascia $casa a:$B'],
y_sgombero_linea:['$K si toglie di mezzo e apre la strada a:$B','così $B ha la strada libera'],
y_interf:['$K si mette in mezzo, e $G non difende più $V','si chiude la linea tra $G e $V'],
y_interf_matto:['$K si mette in mezzo, e $G non controlla più $casa'],
y_interf_loro:['$X va in $t e chiude la linea con cui $G difendeva $V','in $t $X si mette davanti a:$G, che difendeva $V'],
y_interf_loro_matto:['$X va in $t e chiude la linea a:$G, che controllava $casa'],
y_linea:['$X $deve, e così si apre $via per $B','serve ad aprire $via a:$B','$X $deve, e $B {trova|ha} $via libera'],
y_raggi:['$X $deve, ma dietro c’è $B sulla stessa linea','dietro spinge $B: chi prende viene ripreso'],
y_doppio:['è uno scacco doppio, e il re può solo muoversi','lo scacco è doppio, e il re può soltanto scappare'],
y_scoperto:['lo scacco arriva da:$D, che stava dietro','$K si sposta e a dare scacco è $D'],
y_frappone:['$X si mette in mezzo, ma {cade|si perde}','per coprire il re {si sacrifica|finisce in mezzo} $X'],
y_costringe:['si può rispondere solo con:$Xn, che poi cade','$X $deve, e vale molto di più di quello che mangia'],
y_sacrificio:['$X $deve','$X accetta'],
y_scacco_re:['il re va in $t','il re {si sposta|scappa} in $t','il re si rifugia in $t'],
y_scacco_unico:['il re può andare solo in $t','al re resta una sola casa, $t'],
y_scacco_copre:['$X si mette in mezzo','$X copre il re'],
y_scacco_prende:['$X $deve'],
y_riprende:['$X riprende'],
y_minaccia_matto:['la prossima sarebbe matto $fine','dietro c’è la minaccia di matto $fine'],
y_presa:['nessuno l~V difende','$V era lì, senza difesa'],
y_promuove:['nasce una donna','il pedone arriva in fondo e diventa donna'],
// il colpo vero e proprio
x_forchetta:['attacca insieme $T e $U','nasce una forchetta, su $T e su $U','ne attacca due, $T e $U, e {uno dei due cade|non si salvano entrambi}','{tiene sotto tiro|ha nel mirino} sia $T sia $U','è una forchetta, e i bersagli sono $T e $U','ha due bersagli, $T e $U'],
x_forchetta_re:['dà scacco e {intanto|nello stesso momento} attacca $U','{colpisce|attacca} insieme il re e $U','è scacco, e il re si salva: $U no','è scacco, e insieme è sotto tiro $U'],
x_forchetta_re0:['{intanto|insieme} attacca anche $U','il re si salva, $U no','ha un secondo bersaglio, $U','{nello stesso momento|insieme al re} è sotto tiro anche $U','il re si deve muovere, e si perde $U'],
x_forchetta_darsi:['c’è anche $U sotto tiro, che può solo darsi in cambio','insieme al re è attaccat~U $U: il massimo è cambiarl~U in perdita'],
x_scoperta:['{scopre|fa comparire} $D, che {punta|attacca} $V','dietro {compare|c’è} $D, che {punta|attacca} $V','si apre la linea di:$D, e {nel mirino c’è|il bersaglio è} $V','mentre tutti guardano $Pk, $D {attacca|colpisce} $V'],
x_scoperta_c:['intanto si apre la linea di:$D, che punta $V','lo scacco non lascia il tempo di salvare $V, attaccat~V da:$D','il re risponde allo scacco, e $D prende $V'],
x_scoperta_ss:['lo scacco arriva da:$D, e intanto $Pk prende $V','mentre il re risponde allo scacco di:$D, $Pk si porta via $V','a dare scacco è $D, da dietro, e $K è liber~K di prendere $V'],
x_scoperta_darsi:['lo scacco arriva da:$D, che attacca anche $V'],
x_scacco_doppio:['è uno scacco doppio: il re deve scappare, e intanto cade $V','lo scacco è doppio, il re scappa e si perde $V'],
x_infilata:['attacca $D, e quando si sposta cade $V, che sta dietro','$D e $V sono in fila, e quando si sposta chi sta davanti cade chi sta dietro','infila $D, e alle sue spalle si perde $V'],
x_infilata_re:['il re si sposta, e dietro di lui cade $V','il re e $V sono sulla stessa linea, il re si sposta e $V {cade|si perde}','il re deve scansarsi, e scopre $V'],
x_scopre:['$D deve muoversi, e scopre $V','$D si deve spostare, e dietro resta $V'],
x_inchiodatura:['$V è inchiodat~V: dietro c’è $D, e non può scappare','$Sog inchioda $V davanti a:$D, e poi l~V si prende'],
x_inchiodatura_gia:['$V è inchiodat~V davanti a:$D, e non può scappare','$V non si può muovere, perché dietro c’è $D'],
x_difensore:['sparisce $G, {che difendeva|la guardia di} $V, e poi cade anche $V','prima cade $G, che difendeva $V, e poi tocca a $V','tolt~G $G, {nessuno tiene più in piedi|non regge più} $V'],
x_deviazione:['$G $deve e {abbandona|lascia} $V, che cade','$G ha già un compito, difendere $V, e prendendo in $c lo abbandona','è un’esca, perché $G $deve e si perde $V'],
x_deviazione_scambio:['a riprendere è $G, che così {abbandona|lascia} $V','lo scambio allontana $G da:$V, che cade'],
x_deviazione_sc:['$G deve {spostarsi|rispondere allo scacco} e {lascia|abbandona} $V','lo scacco allontana $G da:$V, che cade'],
x_sovraccarico:['$G difende due cose insieme: se riprende in $c, cade $V','$G ha troppo lavoro: prendendo in $c lascia $V'],
x_interferenza:['si mette in mezzo, e $G non difende più $V','si chiude la linea tra $G e $V, che resta senza difesa'],
x_interferenza_loro:['la risposta in $t chiude la linea con cui $G difendeva $V','$Z va in $t, si mette davanti a:$G, e $V resta senza difesa'],
x_raggi:['$X riprende, ma dietro c’era $B sulla stessa linea','dietro c’è $B: chi prende in $c viene ripreso'],
x_trappola:['$V non ha più una casa sicura: è in trappola','$V resta senza case, {ed è pers~V|e cade}','chiude {l’ultima strada|le uscite} a:$V'],
x_matto_e:['minaccia insieme il matto $fine e $V','ci sono due minacce insieme, il matto $fine e $V: {non si parano tutte e due|una riesce}'],
x_minaccia_matto:['la minaccia è il matto $fine, e per fermarlo si perde $V','per parare il matto $fine bisogna dare $V'],
x_adescamento_re:['$E viene attirato in $c, e {così|poi} si perde $V','è un’esca: $E finisce in $c, sotto tiro, e cade $V'],
x_adescamento:['$E viene attirat~E in $c, e lì si perde','è un’esca, e $E finisce in $c, dove cade'],
x_sgombero:['$K si toglie di mezzo, e arriva $B'],
x_apre_linea:['si apre $via per $B, e cade $V','$X $deve, e $via resta aperta per $B: si perde $V'],
x_conta:['in $c gli attaccanti sono $at e i difensori $df','contando chi attacca e chi difende in $c si arriva a $at contro $df'],
x_rinforzo:['c’è un attaccante in più su $V, $at contro $df','su $V gli attaccanti {diventano|adesso sono} $at, e i difensori {restano|sono} $df'],
x_gia_sotto:['$V era già sotto attacco, e così non resta il tempo di salvarl~V','intanto $V è sempre in presa, e nessuno ha il tempo di spostarl~V'],
x_schioda:['$B era inchiodat~B: così si libera, e può prendere $V','cade chi teneva ferm~B $B, che adesso prende $V'],
x_frappone:['per coprire il re deve mettersi in mezzo $V, che cade','$V si mette in mezzo, e si perde'],
x_costringe:['$V deve darsi in cambio','la risposta meno peggio è dare $V'],
x_costringe_unica:['c’è una sola risposta, prendere con:$Vn, che poi cade'],
x_costringe_anche:['attacca insieme $T e $U, e chi l~K prende ci rimette $V','colpisce $T e $U, e prenderl~K costa $V'],
x_due_compiti:['poi arriva $MNy, e $G non può riprendere, perché deve badare a:$W','dopo c’è $MNy, e se $G riprende cade $W','prepara $MNy: $G ha due compiti, e se riprende lascia $W'],
x_due_compiti_matto:['poi arriva $MNy, e se $G riprende è matto $fine','prepara $MNy: riprendere non si può, perché con $G fuori posto arriva il matto $fine'],
x_dopo_ripresa:['poi arriva $MNy, e se $G riprende si perde $W','prepara $MNy, e chi riprende con:$G perde $W'],
x_attacco:['attacca $V, che non trova {una buona difesa|un riparo}','$V è attaccat~V, e nessuna difesa basta','$V è sotto tiro, e non c’è un buon modo di salvarl~V'],
x_scacco_attacco:['{intanto|insieme} attacca anche $V','lo scacco guadagna tempo, e $V resta sotto tiro','il re si salva, $V no'],
x_intermezzo:['la ripresa in $z può aspettare','è una mossa in mezzo, prima di riprendere in $z','si può riprendere in $z anche dopo, e intanto si guadagna qualcosa'],
x_promozione:['il pedone in $ped {non si ferma più|è libero di correre fino in fondo}','la strada del pedone in $ped è libera: diventa donna'],
x_promossa:['nasce una donna','il pedone è arrivato in fondo'],
x_presa_indifeso:['nessuno l~V difende','è lì, senza difesa','{non c’è nessuno a difenderl~V|non ha nessuna guardia}'],
x_presa_inchiodato:['$G dovrebbe riprendere, ma è inchiodat~G','la difesa di:$G è finta, perché è inchiodat~G'],
x_presa_matto:['riprendere non si può: $G si sposta, e arriva il matto $fine','se $G riprende, c’è matto $fine'],
x_presa_compiti:['$G non può riprendere, perché così cade $W','se $G riprende, lascia $W'],
x_presa_conta:['gli attaccanti sono $at, i difensori $df'],
x_presa_meno:['$K vale meno di quello che prende'],
x_presa_era:['$V era inchiodat~V davanti al re, e non poteva scappare','$V non poteva muoversi, inchiodat~V davanti al re'],
x_fermo:['$F non può {prendere|intervenire}, perché è inchiodat~F','$F sembra controllare quella casa, ma è inchiodat~F'],
// come finisce
z_matto2:['poi {la chiusura è|arriva} $matto $fine','e dopo è $mattoN $fine','poi $Zp chiude in $zr: $mattoN'],
z_matto3:['poi $MN2, e infine $matto $fine','dopo c’è $MN2, e la chiusura è $matto $fine','poi $MN2, e $matto arriva $fine'],
z_matto3x:['poi $MN2: $X2. La fine è $matto $fine','dopo $MN2, $X2, e la chiusura è $matto $fine'],
z_scacchi:['da lì è una serie di scacchi, fino a:$matto $fine','il re viene inseguito a suon di scacchi, fino a:$matto $fine'],
z_forzato:['il resto è forzato, fino a:$matto $fine'],
// ---------- cornici che contengono la spiegazione: giocata, persa, subita, minacciata
c_x:['$Fa: $X.','$Fa, e {il motivo è questo|c’è un’idea}: $X.','{Bella|Precisa}, $faM: $X.','$Fa. {Guarda che cosa succede|Ecco l’idea}: $X.','{Colpo tattico|Eccolo, il colpo}: $fa. $Xf.'],
c_x2:['$Fa, ed è l’inizio di un colpo in due tempi: $X. $Y.','$Fa: $X. $Y.','{Si comincia|Il colpo parte} da qui: $fa, e $X. $Y.','$Fa. {Prima cosa|Per cominciare}, $X. $Y.'],
c_sac:['Un sacrificio con un’idea precisa: $fa. $Xf.','$S <dai|dà> $K, ma non è una svista: $X.','$Fa, e {sembra un regalo|pare una follia}. Invece $X.'],
c_sac2:['Un sacrificio con un’idea precisa: $fa. $Xf. $Y.','$S <dai|dà> $K, ma non è una svista: $X. $Y.','$Fa, e {sembra un regalo|pare una follia}. Invece $X. $Y.'],
o_x:['C’era $MN: $X.','{Qui|A questo punto} si poteva $M: $X.','L’occasione era $MN: $X.','<Ti è sfuggito|A:$s è sfuggito> un colpo, $MN: $X.','{Bisognava|Serviva} $M: $X.','Guarda che cosa c’era: $MN. $Xf.'],
o_x2:['C’era un colpo in due tempi. Prima $MN: $X. $Y.','Si poteva cominciare con $MN: $X. $Y.','L’idea era $MN: $X. $Y.','{Serviva un piccolo calcolo|Bisognava guardare un passo più avanti}: $MN, e $X. $Y.','Il colpo cominciava con $MN: $X. $Y.'],
o_sac:['C’era un sacrificio da vedere, $KX: $X.','Qui si poteva sacrificare $K in $r: $X.','Serviva coraggio, $KX: $X.'],
o_sac2:['C’era un sacrificio da vedere, $KX: $X. $Y.','Qui si poteva sacrificare $K in $r: $X. $Y.','Il colpo cominciava con un sacrificio, $KX: $X. $Y.'],
p_x:['Adesso $O [puoi|può] $M: $X.','{La risposta|Il guaio} è $MN: $X.','Arriva $MN: $X.','$O [hai|ha] $MN: $X.','Non si è vista la risposta, $MN: $X.','{Adesso c’è|Ora arriva} $MN. $Xf.'],
p_x2:['Il colpo arriva in due tempi. Prima $MN: $X. $Y.','$O [cominci|comincia] con $MN: $X. $Y.','Si parte da $MN: $X. $Y.','{Il guaio|La risposta} è $MN: $X. $Y.','Adesso c’è $MN, e $X. $Y.'],
p_sac:['$O [puoi|può] sacrificare $Kp in $r: $X.','C’è un sacrificio che funziona, $KX: $X.','Arriva un sacrificio, $KX: $X.'],
p_sac2:['$O [puoi|può] sacrificare $Kp in $r: $X. $Y.','C’è un sacrificio che funziona, $KX: $X. $Y.','Arriva un sacrificio, $KX: $X. $Y.'],
r_minaccia:['La risposta è $MN, e subito dopo si minaccia $MN2: $X.','Adesso c’è $MN, con una minaccia vera: $MN2. $Xf.','Il guaio è $MN: la mossa dopo sarebbe $MN2, e $X.','Dopo $MN bisogna già difendersi: si minaccia $MN2, e $X.'],
r_minaccia_matto:['La risposta è $MN, e la minaccia è il matto $fine.','Dopo $MN bisogna già parare il matto $fine.'],
passo_opp:['Qui $S <sbagli|sbaglia>.','{Passo falso|Un passo falso}.','{Svista|Una svista}.','Questa {non convince|si può punire}.','{Qui il tuo avversario si distrae|Una distrazione}.'],
meglio_altra:['Prendere era giusto, ma toccava a:$K2.','Il pezzo giusto per prendere era $K2.','Si prende, sì, ma con un altro pezzo: toccava a:$K2.','{La stessa presa|Lo stesso bottino}, ma da affidare a:$K2.'],
meglio_gratis:['{Bisognava|Conveniva} $M: non $lo difendeva nessuno.','La mossa giusta era $M: un regalo {così si accetta|da non lasciare lì}.','Al suo posto, era meglio $M: era {gratis|in regalo}.','Meglio $M: non $lo difendeva nessuno.','Più forte $M: era {gratis|un regalo}.','Io avrei scelto di $M: era {gratis|in regalo}.'],
meglio_conto:['{Bisognava|Conveniva} $M: alla fine dei cambi restava in mano $G.','La mossa giusta era $M, che guadagnava $G.','Al suo posto, era meglio $M: si guadagnava $G.','Meglio $M: il conto dei cambi dava $G in più.','Più forte $M: si guadagnava $G.'],
meglio_x:['Meglio $M: minacciava $MN2, e $X.','{Conveniva|Bisognava} $M, con una minaccia vera: $MN2.','Più forte $M: la mossa dopo sarebbe stata $MN2, e $X.','Io avrei scelto di $M, per minacciare $MN2.'],
m_x:['La minaccia è $MN: $X.','Sotto c’è un’idea, $MN: $X.','{Attenzione|Occhio}: la prossima potrebbe essere $MN. $Xf.','$S <vuoi|vuole> $M: $X.','Se nessuno interviene arriva $MN: $X.','{Dietro c’è un’insidia|C’è un tranello}, $MN: $X.'],
m_x2:['La minaccia è in due tempi. Prima $MN: $X. $Y.','{Si prepara|C’è nell’aria} un colpo: prima $MN, e $X. $Y.','Se nessuno interviene arriva $MN: $X. $Y.','Il piano è $MN: $X. $Y.'],
c_matto_x:['Da qui il matto è forzato, in $n mosse: $X. $Y.','Comincia la fine, matto in $n: $X. $Y.','$Fa, e il re non si salva più: $X. $Y.'],
colpo_arriva:['Eccolo, il colpo: $fa.','E il colpo arriva davvero: $fa.','$S <hai visto|ha visto> tutto: $fa.','{Detto, fatto|Come si temeva}: $fa.','Ed ecco $fa, proprio quello di cui parlavamo.'],
o_matto_x:['C’era un matto in $n. Si cominciava con $MN: $X. $Y.','La partita si poteva chiudere in $n mosse: $MN, e $X. $Y.','{C’era|Qui c’era} il matto, in $n mosse. Prima $MN: $X. $Y.'],
p_matto_x:['Adesso c’è un matto in $n. Si comincia con $MN: $X. $Y.','$O [puoi|può] dare matto in $n mosse: $MN, e $X. $Y.','Il re non si salva: $MN, e $X. $Y.'],
m_matto_x:['La minaccia è un matto in $n: $MN, e $X. $Y.','{Il re è in pericolo|Aria di matto}: si minaccia $MN, e $X. $Y.'],
m_breve:['{Nell’aria c’è|Si prepara} un colpo che comincia con $MN.','C’è una minaccia in più tempi, e parte da $MN.','{Sotto|Dietro} questa mossa c’è un colpo, a cominciare da $MN.'],
m_breve_matto:['La minaccia è un matto in $n, a cominciare da $MN.','{Il re è in pericolo|Aria di matto}: in $n mosse, si comincia con $MN.'],
p_gia_detta:['Era la minaccia di prima, e {è rimasta lì|nessuno l’ha fermata}: $MN.','La minaccia di cui parlavamo resta in piedi: $O [puoi|può] $M.','Quella minaccia andava fermata: $O [puoi|può] $M.','$O [avevi preparato|aveva preparato] $MN, e {adesso arriva|niente lo impedisce}.'],
// ---------- trappole e pezzi avvelenati
esca:['$V sembra gratis, ma è {avvelenat~V|un’esca}: se $G l~V prende arriva $MN, e $X.$Y','Attenzione a $V: prenderl~V {è una trappola|costa caro}. Dopo arriva $MN: $X.$Y','Viene voglia di prendere $V. {Meglio di no|Non conviene}: c’è $MN, e $X.$Y','$V è {lì da prendere, ma non è un regalo|un’esca}. Se $G abbocca, arriva $MN: $X.$Y'],
esca_matto:['$V sembra gratis, ma chi l~V prende {finisce sotto matto|perde la partita}: c’è $MN.','$V è un’esca pericolosa: se $G l~V prende, arriva il matto, a cominciare da $MN.'],
resiste:['{Bene|Giusto} non prendere $V: sembrava gratis, ma dopo arrivava $MN, e $X.$Y','$S <non abbocchi|non abbocca>: prendere $V sembrava un affare, ma poi c’era $MN.','$V era un’esca, e $S <non ci sei cascato|non ci è cascato>: dopo la presa arrivava $MN.','C’era una tentazione, prendere $V. {Era una trappola|Costava caro}: arrivava $MN, e $X.$Y'],
resiste_matto:['{Bene|Giusto} non prendere $V: dopo arrivava il matto, a cominciare da $MN.','Prendere $V sembrava un affare, ma portava dritto al matto.'],
abbocca:['$V sembrava gratis. Non lo era.','Era un’esca: $V si poteva prendere, ma non senza pagare.','{La tentazione era forte|Sembrava un regalo}, ma $V era avvelenat~V.','Quando qualcosa sembra gratis, c’è da chiedersi perché.'],
// ---------- semi: quello che conterà tra qualche mossa
seme_solo:['Tieni a mente $T: in questo momento non l~T difende nessuno.','Un dettaglio che {conterà|può pesare}: $T è senza difesa.','Guarda $T: è rimast~T sol~T, e i pezzi soli attirano i colpi.','$T adesso è indifes~T. {Ricordiamocelo|Per ora non succede niente, ma ricordiamocelo}.'],
seme_fila:['Nota una cosa: $T e $U sono sulla stessa linea. {È il posto dove nascono le infilate|Prima o poi qualcuno se ne accorge}.','$T e $U in fila: {una linea da tenere d’occhio|di solito porta guai}.'],
seme_finestra:['$R non ha finestre: davanti ci sono solo i suoi pedoni. L’ultima riga {è un punto debole|va tenuta d’occhio}.','Un pericolo da ricordare: $R è chiuso dietro i suoi pedoni, senza una casa per scappare.'],
torna_solo:['Ecco perché un pezzo senza difesa è un problema: se ne parlava alla mossa $n.','Era proprio $T, che dalla mossa $n non aveva più difese.','Quel pezzo rimasto solo alla mossa $n: ecco il conto.'],
torna_fila:['Erano in fila dalla mossa $n: ecco che cosa succede.'],
torna_finestra:['Il re senza finestra, dalla mossa $n: eccone il prezzo.'],
// ---------- parate con il nome della minaccia
para_x:['Così si ferma $minaccia.','Il pericolo era $minaccia, e {non c’è più|adesso è sventato}.','Mossa di difesa: c’era nell’aria $minaccia.','Prima cosa, fermare $minaccia.','E $minaccia non fa più paura.'],
// ---------- in partita, dopo un errore dell'avversario: dove guardare, senza svelare la mossa
// ---------- in partita, quando chi gioca chiede: gli indizi (h_), la mossa col suo perché, i pericoli (mi_)
h_guarda:['Guarda bene $P.','Comincia da:$P.','La chiave è $P.','Il pezzo da muovere è $P.'],
h_matto1:['C’è scacco matto in una mossa.','Una mossa, e la partita finisce: la vedi?','Il re avversario non ha più case: manca solo lo scacco giusto.'],
h_matto:['C’è un matto in $n mosse: {parti dagli scacchi|guarda per primi gli scacchi}.','Il re avversario non si salva: si può dare matto in $n mosse.'],
h_presa_finta:['Un difensore avversario è inchiodato: {difende solo per finta|protegge solo in apparenza}.','C’è un pezzo che sembra difeso, ma chi lo difende non si può muovere.'],
h_presa_trappola:['C’è una cattura che sembra un cambio alla pari: ma se lui riprende, perde altro.','Guarda le catture fino in fondo: riprendere gli costa caro.'],
h_presa_meno:['Puoi prendere qualcosa che vale più di quello che dai.','C’è un cambio che ti conviene: uno dei suoi pezzi vale più del tuo.'],
h_presa_conta:['Conta attaccanti e difensori: da qualche parte i conti sono dalla tua.','C’è un pezzo attaccato più volte di quante è difeso.'],
h_attacco:['C’è un pezzo avversario senza buone difese: basta metterlo sotto tiro.','Qualcosa dell’avversario è fragile: {attaccalo|si può attaccare}.'],
h_tattica:['C’è un’occasione: controlla scacchi, catture e minacce.','C’è qualcosa di concreto: cerca le mosse che costringono a rispondere.'],
h_presa_x:['Si prende $T: $X.','Cade $T: $X.','Prendi $T: $X.'],
h_cambio_s:['Via $T, e {intanto|in più} $fa.','Prendi $T, e {intanto|in più} $fa.'],
h_presa_s:['Si prende $T, e {intanto|in più} $fa.','Cade $T, e {intanto|in più} $fa.'],
h_presa_0:['Si prende $T, e i conti tornano.','Cade $T, senza rischi.'],
h_scacco:['Prima di tutto il re: {è sotto scacco|va tolto dallo scacco}.','Sei sotto scacco: scappare, coprirsi o prendere?'],
h_att:['C’è un bersaglio da mettere sotto tiro.','Puoi attaccare qualcosa e guadagnare tempo.','Cerca una mossa che fa anche una minaccia.'],
h_arr:['Pensa alla sicurezza del re: {manca poco|è il momento}.','Il re cerca casa: {mettilo al riparo|si può arroccare|è ora di arroccare}.'],
h_sv:['C’è un pezzo che non ha ancora giocato.','Completa lo sviluppo: {qualcuno dorme ancora|manca qualcuno all’appello}.'],
h_lin:['C’è una linea da aprire.','Un tuo pezzo aspetta solo che gli si faccia strada.'],
h_ce:['Pensa al centro.','Il centro {ti aspetta|vale la pena di occuparlo}.'],
h_dif:['Prima di attaccare, sistema le difese: qualcosa di tuo è fragile.','Occhio, qualcosa di tuo ha bisogno di aiuto.'],
h_schioda:['Un tuo pezzo è inchiodato: {si può liberare|vale la pena di liberarlo}.','C’è un’inchiodatura che ti dà fastidio: scioglila.'],
h_unica:['È l’unica mossa.','Non c’è altro da giocare.'],
h_re_sc:['È la casa più sicura per il re.','Lì il re sta meglio che altrove.'],
h_prende_sc:['Toglie di mezzo chi dà scacco.','Prende chi dà scacco: il modo più pulito di rispondere.'],
h_copre_sc:['Si mette in mezzo e ferma lo scacco.','Copre il re senza spostarlo.'],
h_sc:['Un tuo pezzo è in pericolo: {dove lo metti|dove può andare}?','Qualcosa di tuo è sotto attacco: trovagli una casa migliore.'],
h_re:['Il re avversario è il bersaglio: avvicina un altro pezzo.','C’è spazio per attaccare il re.'],
h_to:['Le torri vogliono colonne libere.','C’è una colonna su cui {lavorare|farsi sentire}.'],
h_tc:['C’è una casa che non vuoi lasciare all’avversario.','Togli una casa buona ai suoi pezzi.'],
h_sp:['Prepara la prossima spinta: quale pedone vuoi mandare avanti?','Serve una mossa di preparazione.'],
h_ca:['Un tuo pezzo lavora poco: {dagli più spazio|trovagli un posto migliore}.','Migliora il pezzo messo peggio.'],
h_fin:['È un finale: ogni passo conta.','Pensa ai pedoni: chi arriva prima?'],
h_mt:['Una minaccia di matto guadagna sempre tempo.','Puoi creare una minaccia che non si può ignorare.'],
h_calma:['Niente colpi immediati: {migliora la posizione|basta una mossa solida}.','Nessuna fretta: cerca la mossa che migliora un pezzo.'],
h_prende:['C’è una cattura {da non lasciare lì|da fare}.','Si può prendere: con quale pezzo?'],
h_matto_x:['È matto in $n mosse: $X.','Il matto è forzato, in $n mosse: $X.'],
h_matto_n:['È matto forzato, in $n mosse.','Da lì il re non si salva più: matto in $n mosse.'],
h_sac:['È un sacrificio, ma i conti tornano: $X.','Sembra un regalo, ma è un colpo: $X.'],
h_vince:['Alla fine della combinazione <hai|$S ha> in più $G.','È l’inizio di una combinazione che guadagna $G.'],
h_s:['Così $fa.','L’idea è $ing.','Serve a $ing.'],
h_s2:['Così $fa. E intanto $fa2.','L’idea è $ing. In più $fa2.','Serve a $ing. E poi $fa2.'],
h_cambio:['Il cambio è la cosa più semplice: via $T.','Prendi $T, e la posizione si semplifica.'],
h_solida:['Una mossa solida: non lascia niente in presa e tiene la posizione.','È la più sicura: non concede niente.'],
mi_matto1:['Se non [fai|fa] niente è scacco matto, $fine.','{Attenzione|Pericolo serio}: la prossima può essere scacco matto, $fine.'],
mi_x:['Se non [fai|fa] niente, arriva $MN: $X.','$S pensa a:$MN: $X.','$S ha in mente $MN: $X.','Attenzione a:$MN: $X.'],
mi_x2:['Se non [fai|fa] niente, si comincia con $MN: $X. $Y.','È una minaccia in due tempi. Prima $MN: $X. $Y.','Attenzione a:$MN: $X. $Y.'],
mi_matto_x:['Il re è in pericolo: matto in $n, a cominciare da $MN. $Xf. $Y.','Se non [fai|fa] niente è matto in $n mosse: $MN, e $X. $Y.'],
mi_presa:['Se non [fai|fa] niente, $S prende $V $K1.','$V è in pericolo: si può prendere $K1.'],
mi_presa_x:['Se non [fai|fa] niente, $S prende $V $K1: $X.','$V è in pericolo, si può prendere $K1: $X.'],
mi_altro:['$S può cominciare con $MN, e alla fine guadagna $G.','Attenzione a:$MN: porta a guadagnare $G.'],
g_sovraccarico:['Un suo pezzo ha due compiti. Che cosa succede se lo costringi a sceglierne uno?','Guarda chi difende due cose insieme: è lì che si può colpire.'],
g_sacrificio:['Qui vale la pena di dare qualcosa per avere di più. Che cosa succede se lo prende?','Non fermarti alla prima cattura: guarda che cosa resta scoperto dopo che lui riprende.'],
g_trappola:['Un suo pezzo ha poche case. E se gliele togliessi tutte?','Conta le vie di fuga dei suoi pezzi: a uno ne restano pochissime.'],
g_scacchi:['Comincia dagli scacchi: uno non è solo uno scacco.','Uno scacco può servire a prendere tempo: per colpire che cosa?'],
g_promozione:['Hai un pedone che sogna in grande: può arrivare fino in fondo?','Guarda i tuoi pedoni più avanzati: la strada è più libera di quanto sembra.'],
g_esca:['Occhio alle catture: una sembra gratis e non lo è.','Prima di prendere quello che sembra regalato, chiediti perché è lì.','Non tutto quello che si può prendere va preso: controlla la risposta.'],
g_minaccia:['Attenzione: c’è una minaccia. La vedi?','Prima di tutto guarda che cosa vuole fare lui la prossima volta.'],
// ---------- il ritmo: poche parole quando non serve altro, un respiro prima dei momenti che contano
sv_riprende:['Ripreso.','E si riprende.','Pari e patta.','Un pezzo a testa.','Naturale.'],
sv_obbligata:['Obbligata.','Unica.','Senza scelta.'],
sv_sviluppo:['Altro pezzo in gioco.','Avanti con lo sviluppo.','Tutto regolare.'],
sv_teoria:['Teoria.','Fin qui è tutto da manuale.','Mosse note.'],
sv_niente:['Niente di nuovo.','Con calma.','Si aspetta.','Tranquilla.'],
attesa_lui:['{Adesso attenzione|Occhio adesso}.','Guarda bene la prossima.','E qui succede qualcosa.','La prossima mossa pesa.'],
attesa_tuo:['{Fermati un attimo|Qui fermiamoci}: tocca a te. Che cosa giocheresti?','Qui è il momento di pensare. Cerca scacchi e catture.','Tocca a te, e questa conta.','Prima di andare avanti, prova a cercarla tu.'],
attesa_errore:['Qui serviva un secondo in più.','{Adesso attenzione|Ecco un momento delicato}.','La prossima mossa pesa.','Siamo a un bivio.'],
attesa_altri:['Adesso attenzione.','E qui la partita si decide.','La prossima mossa pesa.','Siamo a un bivio.'],
// ---------- alla fine: quanti colpi visti
bilancio_tutti:['Occasioni tattiche ne hai avute $tot, e le hai viste tutte.','Di colpi ne avevi $tot, e non te n’è scappato nessuno.'],
bilancio:['Colpi tattici a disposizione: $tot. Ne hai {visti|trovati} $si.','Di occasioni tattiche ne hai avute $tot, e ne hai viste $si.'],
bilancio_zero:['C’erano $tot occasioni tattiche, e sono scappate: l’occhio si allena proprio lì.','Le occasioni tattiche c’erano, $tot: è lì che si guadagna di più.'],
bilancio_uno:['L’occasione tattica della partita era alla mossa $n: quella da rivedere è lei.']
});
Object.assign(VIZI,{avvelenato:{t:'una presa che sembrava gratis nascondeva una trappola',x:'quando qualcosa sembra gratis, prima di prenderlo chiediti perché te lo lasciano.',l:['presa','duemosse']}});
{// ---------- quarta lezione: via le cornici che suonavano strane, dentro quelle per le situazioni che il maestro non sapeva nominare
const via=(k,...r)=>{const p=FRASI[k].length;FRASI[k]=FRASI[k].filter(f=>!r.some(x=>f.includes(x)));if(FRASI[k].length!==p-r.length)throw Error('cornici da togliere: '+k+' '+p+' '+FRASI[k].length)},piu=(k,...r)=>FRASI[k].push(...r),al=(k,a,b)=>{const i=FRASI[k].findIndex(f=>f.includes(a));if(i<0)throw Error('non trovo '+k+': '+a);FRASI[k][i]=FRASI[k][i].replace(a,b)};
via('minaccia','per colpa di quella mossa','In $c, e la prossima cattura','la mossa in $c lo dice chiaro','come si salva?','Da $c c’è una minaccia semplice');
piu('minaccia','$S <attacchi|attacca> $T con:$K in $c.','Da $c $K punta $T, che adesso {va difes~T|deve spostarsi o farsi difendere}.','$K in $c attacca $T.');
via('scappa','$A cambia aria','$A era sotto attacco: {in $c respira');al('scappa','{meglio spostarsi|meglio cambiare aria}','meglio spostarsi');piu('scappa','$A era sotto attacco: in $c è al sicuro.');
via('protegge','{Buco tappato|Falla chiusa}','{è salv~T|può stare tranquill~T}');piu('protegge','$K in $c difende $T, che $U attaccava.');
via('esce_re','Qualche passo in più per il re');
via('scambio_pedoni','Pedone per pedone');piu('scambio_pedoni','Si cambia un pedone in $c.','Pedone per pedone, in $c.');
al('sviluppo_b','Tocca all’alfiere: in $c.','Tocca all’alfiere, che esce in $c.');
al('d_apre_due','Un solo passo, e','Una mossa sola, e');al('s1pb','Un passo solo, ma con un motivo','Una mossa semplice, ma con un motivo');via('pedone','Un piccolo passo');
via('s1','Un lavoro per $K, da $c');
via('m_altro','che varrebbe $netto','Dietro c’è un piano preciso');piu('m_altro','$S <minacci|minaccia> $MN, per guadagnare $netto.');
via('m_x','{Attenzione|Occhio}: la prossima potrebbe essere');piu('m_x','{Attenzione|Occhio} a $MN, che può arrivare subito: $X.');
al('p_messa','In $c $K si può prendere{| subito}, $con$rip.','In $c $K si può prendere{| subito} $con$rip.');
al('resiste','<non ci sei cascato|non ci è cascato>','non <ci caschi|ci casca>');
via('presa_scacco','Scacco, con cattura in $c.');
via('riprende_piu','e alla fine il conto è a favore');piu('riprende_piu','$S <riprendi|riprende> in $c, e nel cambio <hai|ha> guadagnato $netto.');
via('sacrifica','$S <rinunci|rinuncia> a:$K per tenere l’iniziativa.');
via('sacrifica_q','il conto torna lo stesso');
via('d_coppia','$S <tieni|tiene> la coppia degli alfieri');
via('attesa_tuo','Prima di andare avanti');piu('attesa_tuo','Prima di vedere la prossima, prova a trovarla: che cosa giocheresti?');
via('bravo','Proprio quella che avrei giocato','{Bella|Bella idea}');piu('bravo','{Ben visto|Vista bene}.','Avrei giocato la stessa mossa.');
piu('d_offre_cambio','$S <proponi|propone> il cambio: $K in $c e $T si guardano.','$K in $c sfida $T: {si cambia?|uno dei due può prendere.}','$S <offri|offre> il cambio con $T, portando $K in $c.');
Object.assign(FRASI,{
// un cambio alla pari che dà scacco non è un guadagno
scambio_scacco:['$S <cambi|cambia> $K con $X in $c, e intanto dà scacco.','Cambio in $c con scacco: $K per $X.','$A prende $X in $c con scacco: si può riprendere, è uno scambio.','Prima lo scambio, e con scacco: via $T.'],
// il pezzo era già perso: prima di cadere si prende qualcosa
disperato:['$K era già pers~K: prima di cadere si porta via $T.','$S non <puoi|può> più salvare $K, e almeno <prendi|prende> $T.','$K cadeva comunque: tanto vale prendere $T.'],
// un pezzo regalato quando la partita è già decisa, o comunque senza che la bilancia si muova
regalo_lui:['Qui $S regala qualcosa.','{Un regalo|Un altro regalo}.','Qui $S si distrae.','{Svista|Una svista}.'],
regalo_su:['Il vantaggio è grande e regge, ma questa è una svista.','La partita resta vinta, però qui <regali|$S regala> qualcosa.','<Resti|$S resta> molto avanti, ma attenzione.','Si vince lo stesso, ma questa non serviva.'],
regalo_giu:['La posizione era già difficile, e così si perde dell’altro.','Qui se ne va ancora qualcosa.','Con la partita già in salita, questa la complica ancora.'],
// il matto c'era, e la partita è vinta lo stesso: va detto comunque
matto_subito:['Però c’era di meglio: scacco matto subito, $fine.','Ma bastava una mossa sola: matto $fine.','Peccato: c’era già il matto, $fine.'],
matto_subito_lui:['Aveva matto in una mossa, $fine, e non l’ha visto.','C’era il matto subito, $fine: è sfuggito.'],
matto_due:['C’era una strada più corta: matto in due, cominciando con $MN.','Si poteva chiudere prima: $MN, e poi matto.'],
// la mossa prepara quella dopo, e quella dopo ha un motivo
idea:['L’idea è $MN2, per $inf2.','Il piano è $MN2: serve a $inf2.','La prossima potrebbe essere $MN2, per $inf2.','$S <prepari|prepara> $MN2, per $ing2.','Dietro c’è un piano: $MN2, per $inf2.'],
s_idea:['$K {va|si sistema} in $c. L’idea è $MN2, per $inf2.','$S <porti|porta> $K in $c e <prepari|prepara> $MN2, per $ing2.','$A in $c, pensando a:$MN2: serve a $inf2.','Con $K in $c $S <prepari|prepara> $MN2, per $ing2.'],
s_ideap:['Pedone in $c, e l’idea è $MN2, per $inf2.','$S <spingi|spinge> il pedone in $c e <prepari|prepara> $MN2, per $ing2.','Il pedone in $c prepara $MN2, per $inf2.'],
// perché proprio questa: per le mosse uniche
perche_scappa:['$U attaccava $K: qui è al sicuro.','Bisognava togliere $K dal tiro di:$U.','$K era sotto attacco, e non poteva restare dov’era.'],
perche_scappa_e:['$U attaccava $K: da qui è al sicuro, e intanto $lui.','Bisognava togliere $K dal tiro di:$U, e così $S $fa.'],
perche_protegge:['Senza questa cadeva $T.','Serviva a difendere $T, che $U attaccava.','$T era in pericolo, e così è difes~T.'],
perche_riprende:['Bisognava riprendere, e questo è il modo giusto.','La ripresa giusta era proprio questa.','C’era più di un modo per riprendere: questo è quello buono.'],
perche_cambio:['È uno scambio, ma era quello giusto.','Lo scambio andava fatto adesso.','È uno scambio: con ogni altra mossa si stava peggio.'],
perche_presa:['Vale $netto, e nessuna presa era altrettanto buona.','Così $S <guadagni|guadagna> $netto.'],
// adesso c'è matto in una, e tocca a chi impara
attesa_matto:['E adesso c’è matto in una mossa. Lo vedi?','Fermati un attimo: c’è scacco matto in una mossa. Qual è?','Tocca a te, e c’è matto in una. Trovalo.'],
// la domanda giusta per la mossa che sta per arrivare
attesa_casa:['Tocca a te. Prima di lasciare un pezzo in una casa, conta chi la controlla.','Prima di muovere, una domanda: la casa d’arrivo è sicura?'],
attesa_minaccia:['Tocca a te. Prima domanda: che cosa minaccia adesso l’avversario?','Prima di muovere, guarda che cosa vuole fare l’avversario.'],
attesa_guardia:['Tocca a te. Attenzione a quale pezzo muovi: qualcuno sta facendo la guardia.','Prima di muovere un pezzo, chiediti che cosa sta difendendo.'],
attesa_occasione:['Tocca a te, e c’è qualcosa da prendere. Cerca scacchi e catture.','Qui c’è un’occasione. Cerca scacchi, catture e minacce.'],
attesa_gratis:['Tocca a te. Se qualcosa sembra gratis, chiediti perché te lo lasciano.'],
// l'avversario ha sbagliato e non se ne approfitta
occasione_persa:['Qui c’era un’occasione.','L’errore di prima si poteva punire.','Ti è sfuggita un’occasione.','Si poteva approfittare della mossa di prima.'],
occasione_persa_lui:['Per fortuna $S non se ne accorge.','$S lascia correre l’occasione.','{Pericolo passato|Scampata}: $S non approfitta dell’errore.'],
punisce_detto:['Proprio la cattura di cui parlavamo: $T {non c’è più|è pers~T}.','Ecco la cattura di cui parlavamo: cade $T.','Si poteva prendere, e $S <prendi|prende>: via $T.'],
esce_copre_e:['$A copre il re in $c, e {intanto|nello stesso tempo} $lui.','$S <pari|para> lo scacco con:$K in $c, e così $fa.','Scudo in $c: $K copre il re e $lui.'],
esce_re_e:['Il re esce dallo scacco in $c, e intanto $lui.','Re in $c: lo scacco è finito, e in più $lui.']
});

// ---------- dopo il primo ascolto
SCOPI.scappa=['togliersi dal tiro di:$U','uscire dal tiro di:$U','allontanarsi da:$U'];SCOPI.schioda=['liberare $T dall’inchiodatura','sbloccare $T, che era inchiodat~T','sciogliere l’inchiodatura di:$T'];
al('p_ignorata','$V andava messo al sicuro','$V andava mess~V al sicuro');al('o_presa','{nessuno l’ha tolt~V|<non l’hai visto|$S non l’ha visto>}','<non l’hai visto|$S non l’ha visto>');
al('protegge','$T era sotto attacco: $K in $c lo difende.','$T era sotto attacco: $K in $c l~T difende.');
via('p_prima','quando la polvere si posa');
via('attesa_errore','Qui serviva un secondo in più');piu('attesa_errore','Prenditi un secondo in più, qui.','Con calma: questa conta.');
Object.assign(FRASI,{
protegge_linea:['$K in $c si mette in mezzo, e $T è al sicuro.','$U attaccava $T: $K in $c chiude la linea.','$S <copri|copre> $T, mettendo $K in $c.'],
decisa_su:['A questo punto la partita è {quasi vinta|dalla tua parte}: basta non avere fretta.','Il vantaggio è grande: da qui in poi conta non regalare niente.'],
decisa_giu:['A questo punto la partita è in salita: serve un errore dell’avversario.','Da qui è dura: conviene complicare le cose e sperare in una svista.'],
decisa_altri:['A questo punto la partita è quasi decisa.','Da qui in poi serve un errore di chi sta meglio.']
});
al('r_scopo','$fa, e [stai|sta] meglio','$fa, e $stm');al('r_mossa','e [stai|sta] meglio','e $stm');
al('scacco','Ancora il re nel mirino, stavolta da $c.','$AN il re nel mirino, stavolta da $c.');al('mangia_meno','$K per $X: un buon affare.','$K per $X: $aff.');piu('mangia_meno','$A prende $T, che vale di più.');
al('geniale','e $S <ci guadagni|ci guadagna>','e ci <guadagni|guadagna>');
al('sotto','Adesso <ti|gli> manca $netto','Adesso $AS manca $netto');al('sotto','<ti|gli> manca $netto.','$AS manca $netto.');via('attesa_altri','Siamo a un bivio');
SCOPI.fianchetto=['occupare la diagonale lunga','prendere la diagonale lunga'];
al('intermezzo','in mezzo c’è $fa.','in mezzo c’è $MN.');al('colpo_arriva','Ed ecco $fa, proprio quello di cui parlavamo.','Ed ecco $MN: ne parlavamo poco fa.');via('attesa_errore','Siamo a un bivio');
SCOPI.passato_p=['avvicinarsi alla promozione','fare un altro passo verso la promozione'];
FRASI.riprende_ancora=['$S <riprendi|riprende> in $c, ma lo scambio non è finito.','$A riprende in $c, e si può riprendere{| ancora}.','Si riprende in $c: il conto si fa alla fine degli scambi.'];
// lo stesso pezzo non si nomina due volte nella stessa frase
al('p_sguarnita','appena si sposta, $V {cade|si perde}','appena si sposta, $v {cade|si perde}');al('p_sguarnita','e $V si può prendere $con','e $v si può prendere $con');
al('p_forchetta_re','il re si sposta, e $U si perde','il re si sposta, e $u si perde');al('p_inchiodatura','e poi $V si perde','e poi $v si perde');
al('y_devia','{si allontana da:$V|lascia sol~V $V}','si allontana da:$V');al('d_toglie_difensore','Quel pezzo difendeva $T: adesso $T è nei guai.','Quel pezzo difendeva $T, che adesso è nei guai.');
al('x_infilata_re','il re si sposta e $V {cade|si perde}','il re si sposta e $Vn {cade|si perde}');al('x_difensore','che difendeva $V, e poi tocca a $V','e poi tocca a:$V, che difendeva');
FRASI.x_difensore=['sparisce $G, {che difendeva|la guardia di} $V, e poi cade anche $Vn','tolt~G $G, {nessuno tiene più in piedi|non regge più} $V'];
FRASI.d_addio_arrocco=['E da adesso non può più arroccare.','Addio arrocco, però.','L’arrocco non si può più fare.'];
FRASI.mt_appoggiata=['$K è sostenut~K da:$Q: il re non può prenderl~K.','$Kn attaccat~K al re, con $Q alle spalle: {non c’è via d’uscita|matto da manuale}.'];
Object.assign(FRASI,{
avv_tattica:['C’era qualcosa da guadagnare: cerca scacchi e catture.','C’era un’occasione: guarda bene scacchi e catture.'],
avv_att:['C’era un bersaglio da mettere sotto tiro.','Si poteva attaccare qualcosa, e guadagnare tempo.'],
avv_dif:['Prima c’era qualcosa di tuo da mettere al sicuro.','Un tuo pezzo aveva bisogno di aiuto.'],
avv_sv:['C’era un pezzo da far uscire.','Lo sviluppo non era finito: si poteva partire da lì.'],
avv_lin:['C’era una linea da aprire per un tuo pezzo.','Un tuo pezzo aspettava solo una strada libera.'],
avv_ce:['C’era da farsi sentire al centro.','Il centro chiedeva attenzione.'],
avv_re:['C’era spazio per avvicinarsi al re avversario.','Il re avversario era il bersaglio giusto.'],
avv_to:['Una torre poteva trovare un posto migliore.','C’era una torre da mettere al lavoro.'],
avv_tc:['Si poteva togliere una buona casa a un pezzo avversario.'],
avv_sp:['C’era una spinta da preparare.','Un pedone aspettava il momento di avanzare.'],
avv_ca:['Un tuo pezzo poteva trovare una casa migliore.'],
avv_fin:['Nel finale contano re e pedoni: guarda lì.'],
avv_mt:['C’era una minaccia di matto da creare.'],
avv_sc:['Un tuo pezzo era sotto attacco: andava messo in salvo.'],
avv_arr:['Il re chiedeva di andare al sicuro.'],
avv_prende:['C’era una cattura migliore.','Prima di muovere, passa in rassegna le catture.'],
avv_calma:['C’era una mossa più solida: quale tuo pezzo lavora meno?'],
svelata:['$Fa: sembra naturale, ma adesso c’è {matto|un matto} in $n mosse.','Sembrava la mossa più ovvia, ma apre la porta a un matto in $n mosse.'],
svelata1:['$Fa: sembra naturale, ma adesso c’è matto in una mossa.'],
sotto_ma:['{Nel conto dei pezzi|Sulla bilancia} $AS manca $netto, eppure {la posizione è migliore|la posizione sorride}.','Con $netto in meno, $S <stai|sta> comunque meglio.'],
sopra_ma:['{Nel conto dei pezzi|Sulla bilancia} <hai|$S ha> $netto in più, eppure <stai|sta> peggio.','$S <hai|ha> $netto in più, ma la posizione dice il contrario.'],
m_sempre:['La minaccia di matto è sempre lì, $fine.','E il matto $fine è ancora nell’aria.'],
x_difensore_c:['$V resta senza guardia, e poi cade','$V perde {la sua guardia|il suo difensore}, e poi cade','non c’è più nessuno a difendere $V, che poi cade'],
y_difensore_c:['$V resta senza guardia','$V perde {la sua guardia|il suo difensore}','nessuno difende più $V'],
y_difensore_matto_c:['nessuno controlla più $casa','la casa $casa resta senza guardia'],
sacrifica_ped:['Un sacrificio in $c: $K per $X.','$S <offri|offre> $K per $X, in $c: non è una svista.','$A prende $T e si lascia riprendere: è un sacrificio.']
});
FRASI.bilancio=['Colpi tattici a disposizione: $tot. Ne hai {$pv|$pt} $sim.','Di occasioni tattiche ne hai avute $tot, e ne hai $vf $si.'];
}
{// ---------- quinta lezione: niente di falso, niente fuori posto
const via=(k,...r)=>{const p=FRASI[k].length;FRASI[k]=FRASI[k].filter(f=>!r.some(x=>f.includes(x)));if(FRASI[k].length!==p-r.length)throw Error('cornici da togliere: '+k+' '+p+' '+FRASI[k].length)},piu=(k,...r)=>FRASI[k].push(...r),al=(k,a,b)=>{const i=FRASI[k].findIndex(f=>f.includes(a));if(i<0)throw Error('non trovo '+k+': '+a);FRASI[k][i]=FRASI[k][i].replace(a,b)};
// chi parla: quello che per l'altro è un timore, per chi impara è un'idea riuscita
al('colpo_arriva','{Detto, fatto|Come si temeva}','{Detto, fatto|<Come previsto|Come si temeva>}');
via('costo','{spostata|decisa}');al('esegue','Quello che si temeva arriva','<L’idea di prima arriva in porto|Quello che si temeva arriva>');
al('m_matto1','Attenzione, minaccia matto: $fine.','<Minacci matto|Attenzione, minaccia matto>: $fine.');al('m_matto1','Un pericolo serio: matto','<Una minaccia seria|Un pericolo serio>: matto');
via('meglio_altra','da affidare a');al('s_idea','$K {va|si sistema} in $c. L’idea è $MN2, per $inf2.','$K {va|si sistema} in $c con un’idea: $MN2, per $inf2.');
FRASI.x_trappola=['$V non ha più una casa sicura: è in trappola','$V resta senza case, {ed è pers~V|e cade}','$V non sa più dove andare: è in trappola'];
FRASI.d_addio_arrocco=['E da adesso non <puoi|può> più arroccare.','Addio arrocco, però.','L’arrocco non si può più fare.'];
SCOPI.caccia_e=['attaccare $T e guadagnare un tempo','mettere in pericolo $T','scacciare $T e guadagnare un tempo'];
al('oss_due_alfieri','<tua|di:$S>: conviene aprire il gioco','<tua: ti conviene|di:$S, a cui conviene> aprire il gioco');
// parole giuste
al('p_ignorata','Intanto $V resta in presa','Qui $V resta in presa');
al('propone_cambio','$S <proponi|propone> il cambio: $A prende $T.','$S <cominci|comincia> il cambio: $A prende $T.');
al('d_toglie_casa','Per non vedere $T in $t.','Per tenere $T lontano da $t.');
al('d_sostiene','$U guardava $T. Adesso $K lo copre.','$U guardava $T: adesso $K lo copre da $c.');
via('e_pari_peggio','Da posizione pari');al('m_breve_matto','in $n mosse, si comincia con $MN','c’è un matto in $n mosse, che comincia con $MN');al('torre_semi','La torre in $c {preme|guarda} lungo la colonna.','La torre in $c ha davanti a sé solo pedoni avversari.');
via('passo_opp','Svista','si distrae');piu('passo_opp','Non è la mossa giusta.');
FRASI.perche_presa=['Andava presa subito: {un’occasione così non torna|alla mossa dopo non c’era più}.','Con ogni altra mossa l’occasione passava.','Così $S <guadagni|guadagna> $netto.'];
Object.assign(FRASI,{
scappa_e_poi:['$U attaccava $K, che se ne va in $c.','$U aveva preso di mira $K, che si sposta in $c.','$S <togli|toglie> $K dall’attacco di:$U: va in $c.'],
paga:['$S <dai|dà> $K per $X in $c, con scacco: {è un prezzo da pagare|costa caro}.','Scacco in $c, ma $K vale più di quello che prende.'],
// presa al varco: la regola che si dimentica di più
p_varco:['$O [puoi|può] prenderlo al varco, in $r: un pedone che avanza di due case si cattura come se ne avesse fatta una sola.','C’è la presa al varco: il pedone in $da cattura in $r, come se quello in $c avesse fatto un passo solo.'],
o_varco:['C’era la presa al varco, in $r: il pedone era avanzato di due case, e si poteva prendere come se ne avesse fatta una sola.','Si poteva prendere al varco, in $r. Vale solo subito: alla mossa dopo non si può più.'],
// non solo l'occasione mancata: intanto qualcosa resta in presa
p_inpiu:['E adesso $O [puoi|può] prendere $V $con.','In più adesso $V è in presa, e si può catturare $con.'],
// la minaccia più semplice, detta in due parole
m_diretta:['E adesso è sotto attacco $T.','Ora $T deve {spostarsi|pensare a sé}.','E la prossima cattura può essere $T.'],
m_scudo:['$T è sotto attacco e non si può spostare: ovunque vada, è matto $fine.','Guarda $T: è sotto tiro, ma se si muove arriva il matto $fine.'],
m_breve_g:['C’è una minaccia in più tempi: si parte da $MN, e alla fine $S <guadagneresti|guadagnerebbe> $G.','{Nell’aria c’è|Si prepara} un colpo: comincia con $MN, e vale $G.','{Sotto|Dietro} questa mossa c’è un colpo, a cominciare da $MN: vale $G.'],
x_presa_altro:['se $G riprende, cade $W','riprendere costa caro, perché cade $W'],
scoperta_c:['$K prende in $c e apre la linea di:$D: {nel mirino c’è|il bersaglio è} $T.','Via $X in $c, e intanto si apre la linea di:$D: attacca $T.','$A prende in $c, e mentre tutti guardano $K $D attacca $T.'],
o_riprende:['C’era $MN: se $G riprende, arriva $MN2, e $X.$Y','<Ti è sfuggita|Gli è sfuggita> $MN: riprendere non si può, perché arriva $MN2, e $X.$Y'],
o_riprende_m:['C’era $MN: se $G riprende, è matto $fine.'],
q_apre_re:['Così si apre la colonna $col, e $T guarda $verso.','La colonna $col si apre proprio davanti a:$R0, e $T {è già lì|la occupa già}.'],
// facciamo il punto
pu_pari:['{Facciamo il punto|Un attimo per guardare la posizione}: {siamo in equilibrio|nessuno dei due sta meglio}.'],
pu_poco_meglio:['Facciamo il punto: stai un po’ meglio.','Un attimo per guardare la posizione: qualcosa in più ce l’hai tu.'],
pu_meglio:['Facciamo il punto: stai meglio.','Un attimo per guardare la posizione: il gioco è dalla tua parte.'],
pu_poco_peggio:['Facciamo il punto: stai un po’ peggio, ma si gioca.','Un attimo per guardare la posizione: l’avversario ha qualcosa in più.'],
pu_peggio:['Facciamo il punto: qui si soffre.','Un attimo per guardare la posizione: l’avversario sta meglio.'],
pu_su:['Hai $netto in più.'],pu_giu:['Ti manca $netto.'],
pu_sviluppo:['Hai più pezzi in gioco.'],pu_sviluppo_no:['Ha più pezzi in gioco di te.'],
pu_re:['{Contro il re avversario lavorano|Verso il re avversario guardano} già $n pezzi.'],pu_re_no:['{Verso|Contro} il tuo re guardano $n pezzi.'],
pu_pedoni:['I suoi pedoni sono più deboli dei tuoi.'],pu_pedoni_no:['I tuoi pedoni sono più deboli dei suoi.'],
pu_pezzi_pari:['Pezzi pari, e {gioco aperto|tutto da decidere}.','Il materiale è lo stesso.'],
pu_pezzo:['Il tuo pezzo che lavora meno è $T: {pensa a dargli una casa migliore|è da lì che si può migliorare}.','Se non sai che cosa fare, guarda $T: lì {ha poche case|vede poco}.'],
p_minaccia_poi:['$O [minacciavi|minacciava] di $M, e questa mossa non lo impedisce: dopo arriva $nome.','L’avviso era già arrivato: $MN, e dopo $nome.'],
p_minaccia_matto1:['La minaccia era il matto $fine, ed è rimasta lì.','C’era da fermare il matto $fine: adesso arriva.'],
c_mancano:['{Ancora|Mancano} $n mosse al matto.','Da qui il matto è forzato.'],
// il perché per contrasto
ct_arrocco:['Dopo $MN $R0 perde l’arrocco e resta al centro.','{Il prezzo è l’arrocco|Così se ne va l’arrocco}: dopo $MN $R0 resta al centro.'],
ct_re:['Dopo $MN i pezzi che guardano $R0 diventano $n.','Dopo $MN $R0 è circondato: lo guardano $n pezzi.'],
ct_passato:['Da qui $O [arrivi|arriva] ad avere un pedone passato in $c.','Dopo $MN nasce un pedone passato per $s2, in $c.'],
ct_passato_no:['<Avevi|$S aveva> la strada per un pedone passato in $c, e così sfuma.'],
ct_sviluppo:['{Il guaio è il tempo|È una questione di tempo}: dopo $MN <ti|gli> $rest a casa $z, e $O [hai|ha] più pezzi in gioco.','Dopo $MN $O [hai|ha] più pezzi in gioco: <ti|gli> $rest ancora a casa $z.'],
ct_centro:['Il centro passa di mano: dopo $MN il pedone in $x comanda.','Dopo $MN $O [hai|ha] il centro, con il pedone in $x.'],
ct_centro2:['Il centro passa di mano: dopo $MN comandano i pedoni in $x e in $y.','Dopo $MN $O [hai|ha] tutto il centro, con i pedoni in $x e in $y.'],
ct_coppia:['Nel giro di poche mosse $O [resti|resta] con la coppia degli alfieri, e a gioco aperto pesa.','Quando finiscono i cambi la coppia degli alfieri ce [l’hai|l’ha] $O.'],
ct_due_pezzi:['Alla fine dei cambi $O [hai|ha] due pezzi leggeri per una torre: di solito valgono di più.','Il conto dei cambi non torna: una torre contro due pezzi leggeri, e {quasi sempre|di solito} i due pezzi lavorano meglio.'],
ct_spazio:['È una questione di spazio: dopo $MN <i tuoi pezzi|i pezzi di:$S> {restano stretti|hanno poche case}, e gli altri respirano.','Dopo $MN <i tuoi pezzi|i pezzi di:$S> restano stretti, e muoverli diventa difficile.'],
ct_deboli:['Dopo $MN <ti|gli> restano $n pedoni deboli, senza altri pedoni che li difendano.'],
// in partita: il matto da fermare, la ripresa, il contrattacco, la mossa che non ha alternative
h_ferma_matto:['Attenzione: l’avversario minaccia matto. {Prima di tutto fermalo|Trova la mossa che lo ferma}.','Prima di pensare al tuo piano guarda il tuo re: c’è un matto da fermare.'],
h_para_matto:['Così fermi il matto $fine.','L’avversario minacciava matto $fine: così non può più.'],
h_para_matto_s:['Così fermi il matto $fine, e intanto $fa.','Il matto $fine non c’è più, e in più $fa.'],
h_riprendi:['Ti ha appena preso qualcosa: {si può riprendere|puoi riprendere}. Con quale pezzo?','Il conto è aperto: c’è da riprendere.'],
h_riprende:['Riprendi $con, e il conto torna.','Si riprende in $c, $con.'],
h_contrattacco:['Non serve difendere $T: attacchi $U, che vale di più.','$T può aspettare: così attacchi $U, e quello costa di più.'],
h_sola:['Qui una mossa sola va bene davvero: cercala con calma.','Non è un momento qualunque: quasi tutte le mosse costano qualcosa.'],
h_sola_x:['Con le altre mosse si perde qualcosa: questa tiene insieme tutto.','È quella che regge meglio: le altre costano.'],
// si può prendere, ma non conviene
p_riprende:['Adesso $O [puoi|può] $M: se $G riprende, arriva $MN2, e $X.$Y','{La risposta|Il guaio} è $MN. Prendere non si può: arriva $MN2, e $X.$Y','C’è $MN, e se $G riprende segue $MN2: $X.$Y'],
p_riprende_m:['Adesso $O [puoi|può] $M: se $G riprende, è matto $fine.','{La risposta|Il guaio} è $MN: riprendere non si può, perché arriva il matto $fine.'],
meglio_riprende:['{Conveniva|Bisognava} $M: se $G riprende, arriva $MN2, e $X.$Y','La mossa giusta era $M. Se $G riprende, c’è $MN2: $X.$Y','Più forte $M: riprendere non si può, perché arriva $MN2, e $X.$Y'],
meglio_riprende_m:['{Conveniva|Bisognava} $M: se $G riprende, è matto $fine.','La mossa giusta era $M: riprendere non si può, perché arriva il matto $fine.'],
ma_matto:['Ma il matto {arriva lo stesso|non si ferma più}.','Non basta: il re non ha più scampo.','Allunga un po’, ma la fine è la stessa.'],
ma_matto1:['Ma non basta: c’è matto $fine.','E adesso c’è matto $fine.'],
// alla fine: la mossa più bella, il momento che ha deciso, quello da rivedere
lode_colpo:['La mossa più bella è stata la $n, $M: $x.','Se devo sceglierne una, la tua mossa migliore è la $n, $M: $x.','La mossa che mi è piaciuta di più è stata la $n, $M: $x.'],
rimonta:['Eri in svantaggio, e l’hai ribaltata: {è la cosa più difficile|vale più di una vittoria facile}.','Alla mossa $n sembrava andata male, e invece no.'],
sfumata:['Alla mossa $n stavi vincendo: {la vittoria era lì|il vantaggio era grande}.'],
decisiva_lui:['La partita si è decisa alla mossa $n: $K in $c è l’errore, e la risposta giusta l’hai trovata, $MN.','Il momento chiave è la mossa $n, $K in $c: dopo la tua risposta, $MN, non c’è più stata storia.'],
decisiva_bella:['La partita si è decisa alla mossa $n: $K in $c è l’errore, e tu l’hai punito con la mossa più bella, $MN. $xf.','Il momento chiave è la mossa $n, $K in $c. La tua risposta è la mossa che mi è piaciuta di più, $MN. $xf.'],
decisiva_lui0:['La partita si è decisa alla mossa $n, quando $S ha messo $K in $c.'],
costo_decisa:['La partita si è {spostata|decisa} alla mossa $n, con $K in $c. $perche','Il momento che ha deciso è la mossa $n, $K in $c. $perche'],
costo_vinta:['Se c’è una mossa da riguardare, è la $n: $K in $c. $perche','Una cosa da rivedere c’è comunque, alla mossa $n: $K in $c. $perche'],
scivolata:['Nessun errore grosso: la partita è scivolata via un po’ alla volta. Il passaggio che pesa di più è la mossa $n, $K in $c. $perche','Non c’è una mossa sola da incolpare. Quella che costa di più è la $n, $K in $c. $perche']
});
SCOPI.ferma_spinta=['frenare la spinta in $t','impedire la spinta in $t','fermare il pedone diretto in $t'];SCOPI.controlla=['controllare la casa centrale $t','sorvegliare $t, al centro','farsi sentire in $t, al centro'];SCOPI.fa_posto=['preparare una casa per l’alfiere','fare posto all’alfiere'];SCOPI.appoggia=['dare sostegno a:$T','tenere $T ben difes~T'];
SCOPI.scopre_attacco=['aprire la linea di:$D, che attacca $T','scoprire $D, che attacca $T'];SCOPI.seguito=['preparare $MN','rendere possibile $MN'];piu('passato_vicino','Il pedone in $c è a $pas dalla promozione.');al('passato_vicino','Pedone in $c. {Adesso fa paura|Così vicino, vale quasi un pezzo}.','Pedone in $c: {adesso fa paura|così vicino, vale quasi un pezzo}.');VIZI.pedoni.x='i pedoni non tornano indietro. Prima di spingere, guarda quali case non difenderai più.';
VIZI.varco={t:'un pedone avanza di due case e si fa prendere al varco',x:'quando spingi un pedone di due case, guarda se accanto c’è un pedone avversario, che può prenderlo al varco.',l:['varco']};
}
Object.assign(FRASI,{
presa_corta:['$S <prendi|prende> $T, ma non dura: dopo $MN cade $V.','$T se ne va, e {però|purtroppo} anche $V: arriva $MN.','$A prende $T, e subito dopo il conto arriva: c’è $MN, e $V non si salva.'],
cambio_e_poi:['Prima si cambiano le donne in $c, poi cade $V.','$S <cambi|cambia> le donne in $c, e {subito dopo|poi} tocca a:$V.','Via le donne in $c, e {adesso|subito dopo} cade anche $V.'],
anche_scacco:['Ed è {anche|pure} scacco.','E intanto è scacco.','Per giunta, è scacco.','E il re è sotto scacco.']});
Object.assign(FRASI,{idea_poi:['L’idea per dopo: $MN2, per $inf2.','Il prossimo passo può essere $MN2, per $inf2.','E alla prossima si può pensare a:$MN2: serve a $inf2.']});
const ARCHIVIO={FRASI,VIZI,SCOPI,IDEE};
// Il racconto: mette insieme i fatti dell'occhio e le frasi, ricorda che cosa ha già detto, che cosa ha annunciato e quali errori tornano
function Racconto(M,O,A,o){
const{FRASI,VIZI,SCOPI,IDEE}=A,{pp,mosse,ris='',me='0',nomi=[],usate={t:0,f:{}},seme=1,vizi:altre={},stato={},futuro=null}=o,{V,ic,nc,low,bianco}=O;
let sd=seme>>>0;const rnd=()=>{sd=sd+0x6D2B79F5>>>0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},uno=a=>a[rnd()*a.length|0],forse=p=>rnd()<p;
// ---------- parole
const NOME={p:'pedone',n:'cavallo',b:'alfiere',r:'torre',q:'donna',k:'re'},PLUR={p:'pedoni',n:'cavalli',b:'alfieri',r:'torri',q:'donne'},UNA={p:'un pedone',n:'un cavallo',b:'un alfiere',r:'una torre',q:'una donna'};
const NUME=['nessuno','uno','due','tre','quattro','cinque','sei','sette','otto','nove','dieci','undici','dodici','tredici','quattordici','quindici','sedici','diciassette','diciotto','diciannove','venti'],num=n=>n>=0&&n<21?NUME[n]:String(n),ORD=['','prima','seconda','terza','quarta','quinta','sesta','settima','ottava','nona','decima','undicesima','dodicesima','tredicesima','quattordicesima','quindicesima'],ord=n=>ORD[n]||n+'ª',numF=n=>n===0?'nessuna':n===1?'una':num(n),caseN=n=>n===0?'nessuna casa':n===1?'una casa':num(n)+' case';
const fem=k=>k==='r'||k==='q',art=k=>k==='b'?'l’alfiere':(fem(k)?'la ':'il ')+NOME[k],mia=w=>me!=='0'&&w===(me==='w');
const np=(k,w,c)=>({g:fem(k),t:(mia(w)?(fem(k)?'la tua ':'il tuo ')+NOME[k]:c&&me!=='0'&&forse(.6)?art(k):art(k)+(fem(k)?(w?' bianca':' nera'):(w?' bianco':' nero')))+(c?' in '+c:'')}),nudo=(k,c)=>({g:fem(k),t:art(k)+(c?' in '+c:'')});
const pez=x=>x&&(x.k==='k'?ilRe(x.w):np(x.k,x.w,x.c)),ilRe=w=>{const t=mia(w)?'il tuo re':'il re '+(w?'bianco':'nero');gesti.push({s:senzaArt(t),re:w});return{g:false,t}};
const PREP={di:['del ','della ','dell’','dello '],a:['al ','alla ','all’','allo '],da:['dal ','dalla ','dall’','dallo '],in:['nel ','nella ','nell’','nello '],su:['sul ','sulla ','sull’','sullo ']};
const prep=(p,t)=>p==='con'?'con '+t:t.startsWith('il ')?PREP[p][0]+t.slice(3):t.startsWith('la ')?PREP[p][1]+t.slice(3):t.startsWith('l’')?PREP[p][2]+t.slice(2):t.startsWith('lo ')?PREP[p][3]+t.slice(3):p+' '+t;
// verbi: dall'infinito alle forme che servono
const IRR={fare:['fai','fa','faceva'],farsi:['ti fai','si fa','si faceva'],darsi:['ti dai','si dà','si dava'],dare:['dai','dà','dava'],tenere:['tieni','tiene','teneva'],sostenere:['sostieni','sostiene','sosteneva'],proporre:['proponi','propone','proponeva'],opporsi:['ti opponi','si oppone','si opponeva'],andare:['vai','va','andava'],uscire:['esci','esce','usciva'],impedire:['impedisci','impedisce','impediva'],unire:['unisci','unisce','univa'],unirsi:['ti unisci','si unisce','si univa'],finire:['finisci','finisce','finiva'],colpire:['colpisci','colpisce','colpiva'],togliersi:['ti togli','si toglie','si toglieva']};
function coniuga(t,f){const i=t.indexOf(' '),v=i<0?t:t.slice(0,i),resto=i<0?'':t.slice(i),n={tu:0,lui:1,imp:2}[f];if(IRR[v])return IRR[v][n]+resto;let b=v,p='';if(/rsi$/.test(v)){b=v.slice(0,-2)+'e';p=n?'si ':'ti '}
  const s=b.slice(0,-3),c=b.slice(-3);let x;if(c==='are')x=n===1?s+'a':n===2?s+'ava':/i$/.test(s)?s:/[cg]$/.test(s)?s+'hi':s+'i';else if(c==='ere')x=n===1?s+'e':n===2?s+'eva':/i$/.test(s)?s:s+'i';else x=n===1?s+'e':n===2?s+'iva':s+'i';return p+x+resto}
const congiunge=t=>t.replace(/(,| e| o)( \S+(?:are|ere|ire))\b/g,'$1$2');
// ---------- riempie una cornice; se manca un pezzo la scarta
function riempi(f,s,tu,tuO){let manca=false,t=f.replace(/<([^<>|]*)\|([^<>|]*)>/g,(_,a,b)=>tu?a:b).replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>tuO?a:b).replace(/\{([^{}]*)\}/g,(_,x)=>uno(x.split('|')));
  t=t.replace(/(?:\b([Dd]i|[Aa]|[Dd]a|[Ii]n|[Ss]u|[Cc]on)[: ])?\$([A-Za-z]+\d?)/g,(_,p,k,o,T_)=>{const v=s[k];if(v==null){manca=true;return''}const x=typeof v==='object'?v.t:String(v);if(!p)return /^MN/.test(k)&&/(?:^|[ ’])(?:è|era|sarebbe|[Dd]opo)(?: subito| anche| proprio| sempre| solo)? $/.test(T_.slice(0,o))?x.replace(/^(?:il |la |l’)(?=(?:cavallo|alfiere|torre|donna|re) in [a-h][1-8]$)/,''):x;const y=prep(p.toLowerCase(),x);return p<'a'?y[0].toUpperCase()+y.slice(1):y}).replace(/~([A-Z])/g,(_,k)=>s[k]&&s[k].g?'a':'o');
  if(manca)return null;t=t.replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').replace(/([.!?])\s*\1+/g,'$1').replace(/,\s*\./g,'.').trim();return t}
const punti2=t=>t.replace(/[^.!?]+/g,f=>{let c=0;return f.replace(/: (se |con (?=.* arriva))?/g,(m,x)=>c++?(x?(x==='se '?', e ':', perché ')+x:', '):m)}),eufonia=t=>punti2(t).replace(/([Cc]olonna )?\b([Aa]) (?=a\p{L})/gu,(m,c,a)=>c?m:a+'d ').replace(/(olonna e) e /g,'$1, e ').replace(/(?<!\p{L})(?<!olonna )([Ee]) (?=e\p{L}|è(?!\p{L}))/gu,'$1d ').replace(/\bmanca (due|tre|quattro|cinque|sei|sette|otto|nove) /g,'mancano $1 ');
const Frase=t=>t.replace(/(^|[.!?]\s+)(\p{Ll})/gu,(_,a,b)=>a+b.toUpperCase());
// ---------- memoria di quello che si è già detto
usate.f=usate.f||{};usate.t=usate.t||0;let cornice='',ora={t:-1,L:[],D:new Set()};const COMUNI=new Set(['pedone','cavallo','alfiere','torre','donna','bianco','nero','bianca','nera','casa','mossa','mosse','questa','questo','adesso','tuo','tua','avversario','colonna','pezzo','pezzi','della','dello','delle','sulla','dalla','nella','alla','prende','prendere','cattura','portare','spingere','perché','quello','quella']),radice=x=>x.slice(0,5);const prima1=t=>t.toLowerCase().split(/[\s,.:!’]+/)[0];
const inizio=t=>t.toLowerCase().split(/[\s,.:!]+/).slice(0,2).join(' '),duo=t=>new Set(t.toLowerCase().replace(/[a-h][1-8]/g,'').split(/[^\p{L}]+/u).filter(x=>x.length>3));
// sceglie, tra più cornici, quella meno sentita; w è chi parla la frase (il colore di «S»)
function scegli(k,B,S,w,apre=true){const tu=mia(w),tuO=mia(!w);let best=null;const vic=detti.slice(-6),ini=vic.map(inizio),par=detti.slice(-9).map(duo);
  B.forEach((f,i)=>{for(let j=0;j<3;j++){let t=riempi(f,S,tu,tuO);if(t==null)continue;if(apre)t=Frase(t);const d=usate.t-(usate.f[k+i]??-999);let p=(d<12?7:d<60?4:d<200?2:d<500?.8:0)+rnd()*1.2;if(t){if(apre){const q=inizio(t);ini.forEach((x,z)=>{if(x===q)p+=2+z*.5;else if(x.split(' ')[0]===q.split(' ')[0])p+=.5});if(ora.t===usate.t&&!/^(il|la|lo|l|i|un|una)$/.test(prima1(t))&&ora.L.includes(prima1(t)))p+=5;if(ora.t===usate.t)for(const x of duo(t))if(!COMUNI.has(x)&&x.length>4&&ora.D.has(radice(x)))p+=1.6}for(const x of duo(t))for(const y of par)if(y.has(x))p+=.12;if(detti.includes(t))p+=9;if((t.match(/, che /g)||[]).length>1)p+=4;const W3=t.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean),v3=new Set();for(let z=0;z+2<W3.length;z++){const x=W3[z]+' '+W3[z+1]+' '+W3[z+2];if(v3.has(x)&&x.length>9){p+=3;break}v3.add(x)}}
    if(!best||p<best.p)best={p,t,i,f}}});
  if(!best)return null;usate.f[k+best.i]=usate.t;return best}
const chiama={};const chi=w=>{if(mia(w))return'';const c=chiama[w];if(c&&c.t===usate.t)return c.n;const n=me==='0'?(w?'il bianco':'il nero'):uno(['l’avversario',w?'il bianco':'il nero','il tuo avversario',w?'il bianco':'il nero']);chiama[w]={t:usate.t,n};return n};
function scrivi(k,s,w,lunga){let B=FRASI[k];if(!B)return'';if(lunga){const C=B.filter(f=>/\$(?:inf|lui|fa|ing|Inf)\.$/.test(f));if(C.length>1)B=C}const tu=mia(w),sog=chi(w),ogg=chi(!w);
  const b=scegli(k,B,{S:sog,O:ogg,O2:mia(!w)?'te':ogg,s:tu?'te':sog,...s},w);if(!b)return'';cornice=b.f;if(ora.t!==usate.t)ora={t:usate.t,L:[],D:new Set()};ora.L.push(prima1(Frase(b.t)));for(const x of duo(b.t))if(!COMUNI.has(x)&&x.length>4)ora.D.add(radice(x));return eufonia(b.t)}
// ---------- nomi delle mosse e dei conti
const con=k=>k==='p'?'col pedone':k==='k'?'col re':'con '+art(k);
function inf0(x){if(cambia(x))return`cambiare ${{q:'le donne',r:'le torri',n:'i cavalli',b:'gli alfieri'}[x.k]} in ${x.a}`;if(x.arr||/^O-O/.test(x.san||''))return/^O-O-O/.test(x.san)?'arroccare dal lato lungo':'arroccare';if(x.pr)return'promuovere il pedone in '+x.a;if(x.c)return x.k==='p'&&x.v&&x.v!==x.a?`prendere al varco in ${x.a}`:`prendere ${art(x.c)} in ${x.a} ${con(x.k)}`;if(x.sc&&x.k!=='k')return`dare scacco ${con(x.k)} in ${x.a}`;return x.k==='p'?`spingere il pedone in ${x.a}`:x.k==='k'?`spostare il re in ${x.a}`:`portare ${art(x.k)} in ${x.a}`}
// i gesti: ogni mossa nominata lascia la sua frase e la strada che fa. La scacchiera la accende quando la voce ci arriva
let gesti=[];const senzaArt=t=>String(t).replace(/^(?:(?:il|lo|la|i|gli|le) |l’)/i,''),gesto=(t,x)=>{if(x&&x.u)gesti.push({s:senzaArt(t),u:x.u,w:x.w!==undefined?x.w:x.d?!x.d.w:null});return t},verso=x=>{if(x&&x.u)gesti.push({casa:x.a||x.u.slice(2,4),k:x.k,u:x.u,w:x.w!==undefined?x.w:x.d?!x.d.w:null})},nomeM=x=>gesto(nomeM0(x),x),inf=x=>gesto(inf0(x),x);
const nomeMo=(mo,n)=>gesto(nomeM0({arr:mo.e.arr,san:pp[n+1].san,pr:mo.e.pr,c:mo.c,a:mo.a,sc:mo.e.sc,k:mo.k,w:mo.w,d:pp[n+1]})+(mo.c&&mo.e.sc?', con scacco':''),{u:mosse[n],a:mo.a,k:mo.k,w:mo.w});
const PARI={q:'delle donne',r:'delle torri',n:'dei cavalli',b:'degli alfieri'},cambia=x=>{const d=x.d&&x.d.b?x.d:null;return!!d&&x.c===x.k&&!!PARI[x.k]&&!x.pr&&O.guardano(d.b,ic(x.a),!(x.w!==undefined?x.w:!d.w)).length>0};
function nomeM0(x){if(cambia(x))return`il cambio ${PARI[x.k]} in ${x.a}`;if(x.arr||/^O-O/.test(x.san||''))return'l’arrocco'+(/^O-O-O/.test(x.san)?' lungo':'');if(x.pr)return'la promozione in '+x.a;if(x.c)return x.k==='p'&&x.v&&x.v!==x.a?`la presa al varco in ${x.a}`:`la cattura ${prep('di',art(x.c))} in ${x.a}`;if(x.sc)return`lo scacco ${con(x.k)} in ${x.a}`;return x.k==='p'?`la spinta in ${x.a}`:`${art(x.k)} in ${x.a}`}
const facc=(k,c,a,arr,sc)=>arr?'l’arrocco':c?`${art(k)} prende ${art(c)} in ${a}`+(sc?' con scacco':''):sc?`lo scacco ${con(k)} in ${a}`:`${art(k)} in ${a}`,fineM=x=>gesto((x.pr?'con la promozione':con(x.k))+' in '+x.a,x);
function saldo(b0,b1,w){const a=O.conta(b0),z=O.conta(b1),x=w?'w':'b',y=w?'b':'w',piu=[],meno=[];let v=0;for(const k of'qrbnp'){const d=(z[x][k]-z[y][k])-(a[x][k]-a[y][k]);v+=d*V[k];if(d>0)piu.push([k,d]);if(d<0)meno.push([k,-d])}
  return{v,t:nomeSaldo(piu,meno,v)}}
function nomeSaldo(piu,meno,v){const n=([k,d])=>d===1?UNA[k]:num(d)+' '+PLUR[k];
  if(piu.length===2&&meno.length&&/[nb]/.test(piu[0][0])&&/[nb]/.test(piu[1][0])&&piu[0][1]+piu[1][1]===2)piu=[['l',2]];if(piu.length===1&&piu[0][0]==='l'&&meno.length<2&&(!meno[0]||meno[0][0]==='p'))return'due pezzi leggeri';if(!meno.length&&piu.length&&piu.length<5){const L=piu.map(n);return L.length<2?L[0]:L.slice(0,-1).join(', ')+' e '+L[L.length-1]}if(piu.length===1&&meno.length===1&&piu[0][0]==='r'&&/[nb]/.test(meno[0][0])&&piu[0][1]===1&&meno[0][1]===1)return'la qualità, cioè una torre per un pezzo leggero';
  if(piu.length===1&&meno.length===1&&meno[0][0]==='p'&&piu[0][0]!=='l')return n(piu[0]);const a=Math.abs(v);return a<1?'':a===1?'un pedone':a===2?'l’equivalente di due pedoni':a<5?'un pezzo':a<8?'l’equivalente di una torre':'l’equivalente di una donna'}
const conto=(b,w)=>{const r=saldo(Array(64).fill(''),b,w);return r.v<0?{v:r.v,t:saldo(Array(64).fill(''),b,!w).t}:r};
const elenca=L=>{const t=L.map(x=>typeof x==='string'?x:art(x.k)+(x.c?' in '+x.c:''));return t.length<2?t.join(''):t.slice(0,-1).join(', ')+' e '+t[t.length-1]};
// ---------- gli scopi diventano parole: una sola variante, in tutte le forme
const COD={apre:z=>'apre_'+z.B.k,apre_colonna:z=>z.mia&&z.T?'apre_colonna':'apre_colonna_v'};
function slotScopo(z,w){const n={...z};for(const k of'TUBCDXP')if(z[k]&&z[k].k)n[k]=z[k].c?pez({w:!w,...z[k]}):nudo(z[k].k);n.R=ilRe(!w);if(typeof z.n==='number'){n.n=num(z.n);n.nc=caseN(z.n)}if(typeof z.n0==='number'){n.n0=num(z.n0);n.nzf=numF(z.n0)}if(typeof z.n2==='number')n.n2=num(z.n2);if(typeof z.at==='number'){n.at=num(z.at);n.df=num(z.df)}
  if(z.x&&z.x.a){n.z=z.x.a;n.M=inf(z.x);n.MN=nomeM(z.x)}if(z.k==='taglia')n.barr=z.riga?'riga '+z.riga:'colonna '+z.col;if(z.sola)n.Ts=n.T;delete n.k;delete n.v;delete n.x;return n}
function scopo(z,w,K,no){const k=COD[z.k]?COD[z.k](z):z.k==='passato'&&K==='p'?'passato_p':z.k;let B=SCOPI[k];if(!B)return null;if(no)B=B.map(f=>no.includes(f.split(' ')[0].replace(/rsi$/,'r'))?'$NIENTE':f);const b=scegli('S'+k,B,{K:K?nudo(K):null,...slotScopo(z,w)},w,false);if(!b)return null;const t=b.t,tu=mia(w);return{k:z.k,inf:t,Inf:t,ing:tu?t.replace(/^(\S+r)si\b/,'$1ti'):t,lui:coniuga2(t,'lui'),fa:coniuga2(t,tu?'tu':'lui'),imp:coniuga2(t,'imp')}}
// «costringere il re a muoversi, e a rinunciare»: si coniuga solo il primo verbo, e i «che …» restano come sono
const coniuga2=(t,f)=>coniuga(t,f).replace(/ e (?!alfiere\b)(\p{L}{2,}(?:are|ere|ire))(?= )/gu,(_,v)=>' e '+coniuga(v,f));
// ---------- stato della storia
const st=stato.chiavi?stato:Object.assign(stato,{ult:-9,mat:0,svolta:-20,casa:false,reC:false,fin:false,chiavi:{},vizi:[],dett:[],oss:{},nOss:-9,annunci:[],minaccia:[],F:[],note:[],detti:[],colpi:[],semi:[],scene:[]}),F=st.F,note=st.note,detti=st.detti;
st.colpi=st.colpi||[];st.semi=st.semi||[];st.scene=st.scene||[];const MALE=/^(impre|mancata|errore|grave)$/,STOP=/^(mancata|errore|grave)$/,BENE=/^(migliore|ottima|geniale|eccellente|libro)$/;
const sentito=(i,c)=>{if(i<0)return false;const z=st.scene[i];if(z)return!!z.x&&(!c||z.x.includes(c));const d=st.dett[i];return!!d&&(!c||(detti[i]||'').includes(c))};
st.val=st.val||[];const segnaVal=(n,a,b)=>{st.val[n]=a;st.val[n+1]=b},decisa=n=>{const a=st.val[n],b=st.val[n+1];return a!=null&&b!=null&&Math.abs(a)>90&&Math.abs(b)>90&&a*b>0};
const cp=v=>Math.abs(v)>=100?Math.sign(v)*3000:Math.log((1+v/100)/(1-v/100))/.00368;
// la vita di ogni pezzo: da dove viene, quante mosse ha fatto
const vite=[];{let v={};pp[0].b.forEach((x,i)=>{if(x)v[nc(i)]={da:nc(i),n:0,ult:-1}});vite.push(v);mosse.forEach((u,n)=>{const y={...v},da=u.slice(0,2),a=u.slice(2,4),x=y[da]||{da,n:0};delete y[da];if(/^O-O/.test(pp[n+1].san)){const r=a[1],lu=a[0]==='c',t=(lu?'a':'h')+r,z=y[t];if(z){delete y[t];y[(lu?'d':'f')+r]=z}}if(low(pp[n].b[ic(da)]||'')==='p'&&!pp[n].b[ic(a)]&&da[0]!==a[0])delete y[a[0]+da[1]];y[a]={da:x.da,n:x.n+1,ult:n};v=y;vite.push(y)})}
const vita=(n,c)=>vite[n]&&vite[n][c]||{da:c,n:0,ult:-1};
const prec=i=>i>0?{u:mosse[i-1],a:mosse[i-1].slice(2,4),c:O.mossa(pp[i-1],mosse[i-1]).c||''}:null;
// ---------- tutti gli scopi di una mossa: quelli dell'occhio più quelli evidenti
const GRUPPO={ferma_spinta:'tc',controlla:'ce',fa_posto:'sv',appoggia:'dif',scopre_attacco:'att',minaccia:'att',caccia:'att',guarda:'att',preme:'att',inchioda:'att',infila:'att',minaccia_due:'att',offre_cambio:'att',offre_donne:'att',rottura:'att',pronto_arrocco:'arr',verso_arrocco:'arr',poi_arrocco:'arr',arrocco:'arr',sviluppo:'sv',sorveglia:'fin',blocca:'fin',insegue:'fin',sviluppo_finito:'sv',avanti_sviluppo:'sv',apre:'lin',apre_due:'lin',apre_colonna:'lin',semiapre:'lin',prepara_spinta:'sp',seguito:'sp',poi_spinta:'sp',poi_pezzo:'sp',di_passaggio:'sp',toglie_casa:'tc',nega_cavallo:'tc',centro:'ce',centralizza:'ce',verso_centro:'ce',spazio:'ce',chiude_centro:'ce',catena:'ce',sostiene:'dif',protegge:'dif',schioda:'dif',scappa:'sc',verso_re:'re',batteria:'re',scopre_re:'re',f7:'re',torre_aperta:'to',torre_semi:'to',raddoppia:'to',contende:'to',mira_colonna:'to',collega:'to',respira:'ca',minaccia_matto1:'mt'};
const NOCATT=/^(ferma_spinta|controlla|fa_posto|appoggia|centro|respira|di_passaggio|spazio|catena|toglie_casa|verso_arrocco|sostiene|chiude_linea|guarda)$/,SOLO_CODA=new Set(['si_raddoppia','si_isola','aggiusta','cede_coppia','avanti_sviluppo','cambio_sotto','semplifica','addio_arrocco','poi_spinta','poi_pezzo','poi_arrocco','toglie_arrocco','scacco_unico','quadrato','matto']);
const arroccoDopo=(w,n)=>{for(let i=n;i<mosse.length;i++)if(pp[i]&&pp[i].w===w&&pp[i+1]&&/^O-O/.test(pp[i+1].san))return/^O-O-O/.test(pp[i+1].san)?'lungo':'corto';return null};
const CONTA_SEMPRE=/^(scopre_attacco|minaccia|minaccia_due|minaccia_matto1|caccia|inchioda|infila|scappa|protegge|prende|semplifica|passato|nasce_passato|quadrato|scorta|insegue|blocca|taglia|offre_donne|offre_cambio|scacco|toglie_difensore|scopre_re|verso_re|settima|arrocco)$/;
function giusto(z,p,n,m,x1){const k=z.k,w=p.w;let v=z.v;
  if((k==='apre'||k==='apre_due')&&n>=6){const usata=x1&&[z.B&&z.B.c,z.C&&z.C.c].includes(x1.da);if(!usata&&!(z.T&&V[z.T.k]>=3))v=Math.min(v,4.2)}
  else if(k==='verso_arrocco'){const f=arroccoDopo(w,n);v=n>22?3:z.lato==='lungo'&&f!=='lungo'||f&&f!==z.lato?0:4.5}
  else if(k==='pronto_arrocco')v=n>30?4.2:5.6;else if(k==='guarda')v=2.4;else if(k==='catena')v=3.4;else if(k==='spazio')v=4.4;
  else if(k==='preme')v=z.at<z.df?4.1:z.at>z.df?5.9:5.4;else if(k==='offre_cambio')v=6.3;else if(k==='offre_donne')v=6.9;else if(k==='verso_re')v=z.n>=3?5.9:4.4;else if(k==='collega')v=n>34?4:5;else if(k==='respira')v=Math.min(v,4.5);
  else if(k==='coppia'||k==='cede_coppia'){if(m.guad>=80||decisa(n))v=0}else if(k==='minaccia'&&V[(z.T||{}).k]>1||k==='caccia')v=Math.max(v,7.2);
  if(decisa(n)&&!CONTA_SEMPRE.test(k))v-=1.7;return v}
function tuttiScopi(p,u,n,o={}){const m=O.mossa(p,u),L=O.scopi(p,u,n,o).filter(z=>z.k!=='matto').map(z=>({...z})),w=p.w,piu=(k,v,x={})=>L.push({k,v,...x}),T=x=>({k:x.k,c:x.c,w:!w});
  for(const z of L){if(z.k==='respira')z.n0=m.case0;if(z.w===undefined)z.w=w}
  if(m.e.arr)piu('arrocco',7);if(m.c&&m.guad>=80&&!m.offre)piu('prende',7.5,{T:{k:m.c,c:m.a,w:!w}});
  const mi=m.minacce;if(mi.length>1&&mi.slice(0,2).every(x=>V[x.k]>=3))piu('minaccia_due',8.4,{T:T(mi[0]),U:T(mi[1])});else if(mi.length)piu(m.k==='p'&&mi[0].k!=='p'?'caccia':'minaccia',V[mi[0].k]>1?7.2:5.8,{T:T(mi[0])});
  if(m.inchioda&&!m.offre)piu('inchioda',7.4,{T:T(m.inchioda),D:T(m.inchioda.dietro)});if(m.infila&&!m.offre)piu('infila',7.6,{T:T(m.infila),D:T(m.infila.dietro)});
  if(m.scappa&&!m.c)piu('scappa',m.k==='p'?4.4:7,{U:{k:m.scappa.dk,c:m.scappa.da,w:!w}});else if(m.protegge&&!m.c)piu('protegge',V[m.protegge.k]>1?7:5.8,{T:{k:m.protegge.k,c:m.protegge.c,w}});
  if(!m.c&&!m.e.arr){if(m.k==='p'&&m.e.centro&&n<18)piu('centro',5.5);if(m.e.svil)piu('sviluppo',5);if(m.aperta)piu('torre_aperta',6.3);else if(m.semi)piu('torre_semi',5.4);if(m.raddoppia)piu('raddoppia',6.6);if(m.settima&&O.pezziSu(m.d.b)<11)piu('settima',6.8);if(m.passato&&m.gia)piu('passato',6.4);if(m.avamposto)piu('avamposto',6.8);if(m.finestra&&n>14)piu('finestra',5.9);if(m.fianchetto&&n<24)piu('fianchetto',6.2);if(m.offreP)piu('rottura',5.6,{Tc:m.offreP});if(m.guarda.length&&/[nbrq]/.test(m.k)&&!L.some(z=>z.T&&z.T.c===m.guarda[0].c))piu('guarda',5,{T:T(m.guarda[0])});
    if(m.k==='b'&&n<18){const f=w?'f7':'f2';if(m.d.b[ic(f)]===(w?'p':'P')&&O.guardano(m.d.b,ic(f),w).includes(ic(m.a)))piu('f7',6,{f})}}
  if(m.scoperta&&!m.c&&m.scoperta.k!=='k'&&V[m.scoperta.k]>=3)piu('scopre_attacco',V[m.scoperta.k]>=5?8.3:7.3,{T:T(m.scoperta),D:{k:m.scoperta.dietro.k,c:m.scoperta.dietro.c,w}});if(m.e.sc)piu('scacco',4.4);
  const x1=o.mi&&!m.d.sc&&!m.d.fine?O.linea(O.volta(m.d.fen),[o.mi.split(' ')[0]])[0]:null;for(const z of L){if(z.k==='rottura')z.T=z.Tc;z.v=giusto(z,p,n,m,x1)}
  return L.filter(z=>z.v>0).sort((a,b)=>b.v-a.v)}
const slotRottura=z=>z;
// due scopi si possono dire insieme se parlano di cose diverse
const insieme=(a,b)=>a!==b&&(GRUPPO[a.k]||a.k)!==(GRUPPO[b.k]||b.k)&&!(a.T&&b.T&&a.T.c&&a.T.c===b.T.c);
// la mossa dopo dello stesso giocatore, se prima di questa non si poteva giocare
function seguito(n,mo){const F=futuro&&futuro[n+2],u=mosse[n+2];if(!F||!u||!pp[n+3]||mo.c||mo.e.arr||mo.e.sc||mo.casaA||pp[n].sc||pp[n+2].sc||STOP.test(F.v)||pp[n].leg.some(g=>g.u===u))return null;const x=O.linea(pp[n+2].fen,[pp[n+3].san])[0];if(!x||x.c||x.arr||x.k==='k'||x.pr)return null;if(x.da===mo.a&&(mo.k==='p'||x.a===mo.da||mo.scappa||pp[n].leg.some(g=>g.u===mo.da+x.a)))return null;return x}
// il pezzo attaccato in c fa da scudo al suo re? Se ovunque vada c'è matto in una, ecco il matto
function scudo(q,c){if(q.sc||q.fine)return null;const L=q.leg.filter(m=>m.u.slice(0,2)===c);if(L.length<2||L.length>14)return null;let y=null;for(const m of L){const d=M.dopo(q.fen,m.u);if(!d||d.sc||d.fine)return null;const z=O.matto1(d.fen);if(!z)return null;y=y||z}return y}
// ---------- che cosa minaccia chi ha appena mosso, dalla mossa nulla del motore
function minacciaDi(n,N){const q=pp[n+1],w=pp[n].w;if(!N.mi||N.mg==null||q.sc||q.fine||N.r===undefined&&!N.ris||(N.ris&&(()=>{const y=O.linea(q.fen,[N.ris.split(' ')[0]])[0];return y&&y.a===mosse[n].slice(2,4)})()))return null;const R=O.colpo(O.volta(q.fen),N.mi.split(' '));if(!R)return null;const x=R.x,o={R,x,u:x.u,san:x.san},gen=/^(scambi|scacco|attacco_lento|posizione|presa|perpetuo)$/.test(R.tipo);
  if(N.mg>=9000&&R.tipo==='matto')return{...o,tipo:R.n===1?'matto1':'matto',n:R.n,v:R.n===1?9.4:R.n<4&&(x.k!=='k'||x.c)?8.6:0};if(N.mg>=9000)return null;
  if(N.mg<110||R.net<1)return null;const mo=O.mossa(pp[n],mosse[n]);
  if(R.tipo==='presa'){const T=R.preso,gia=mo.minacce.some(t=>t.c===T.c),prima=mo.presa0.some(t=>t.w!==w&&t.c===T.c);return{...o,tipo:gia?'gia':prima?'resta':'presa',T,da:x.da!==mo.a?{k:x.k,c:x.da,w}:null,v:gia||prima?0:R.net>=3?7.9:5.6}}
  if(R.i===0&&R.tipo==='forchetta'&&R.net>=2)return{...o,tipo:'forchetta',v:8.2};if(!gen&&R.net>=2&&N.mg>=170)return{...o,tipo:'colpo',v:R.net>=5?8.1:R.net>=3?7.7:7};if(R.net>=3&&N.mg>=220&&(x.c||x.sc)&&R.k-R.i<=2)return{...o,tipo:'altro',v:7.2};return{...o,tipo:'gia',v:0}}
const kd=mo=>mo.e.pr||mo.k;
const nomeMin=m=>m.tipo==='matto1'||m.tipo==='matto'?'il matto '+(m.tipo==='matto1'?fineM(m.x):'in arrivo'):m.tipo==='forchetta'?'la forchetta in '+m.x.a:m.tipo==='colpo'?nomeBreve(m.R)||nomeM(m.x):m.T?'la cattura '+prep('di',art(m.T.k))+' in '+m.T.c:nomeM(m.x);
// ---------- gli slot per un colpo (forchetta, infilata, difensore…); lui=true se chi colpisce è l'avversario di chi muove
function slotColpo(R){const w=R.w,y=R.m||R.x,s={P:np(y.k,w),r:y.a,da:y.da,con:con(y.k),MN:nomeM(y),M:inf(y)};if(R.preso){s.V=np(R.preso.k,!w,R.preso.c0);s.v=nudo(R.preso.k)}
  if(R.mira&&R.mira[1]){s.T=pez({...R.mira[0],w:!w});s.U=pez({...R.mira[1],w:!w})}if(R.davanti)s.D=pez({...R.davanti,w:!w});if(R.dietro)s.D=pez({...R.dietro,w:R.tipo==='scoperta'?w:!w});if(R.guardia)s.G=pez({...R.guardia,w:!w});if(R.esca)s.E=pez({...R.esca,w:!w});if(R.matto)s.fine=fineM(R.matto);if(R.at!=null){s.at=num(R.at);s.df=num(R.df)}if(R.pedone)s.ped=R.pedone;if(R.preso&&R.y&&!O.guardano(R.y.p.b,ic(R.y.v),!w).length)s.Vs=s.V;if(R.guardia&&R.m&&O.guardano(R.m.p.b,ic(R.preso.c0),!w).length===1)s.Vu=s.V;
  if(R.tipo==='forchetta'&&R.mira.some(z=>z.k==='k')){s.reIn=true;const z=R.mira.find(z=>z.k!=='k');s.U=pez({...z,w:!w});s.u=nudo(z.k)}s.verso=y.c?'prende in '+y.a+' e':y.k==='p'?'arriva in '+y.a+' e':'va in '+y.a+' e';return s}
// il nome di un colpo, per dire «prima questo, poi quello»
function nomeColpo(R){const s=slotColpo(R),y=R.m||R.x,P=nudo(y.k).t;switch(R.tipo){case'forchetta':return s.reIn?`lo scacco ${con(y.k)} in ${y.a}, che attacca anche ${s.U.t}`:`la forchetta ${prep('di',P)} in ${y.a}, ${prep('su',s.T.t)} e ${prep('su',s.U.t)}`;case'scoperta':return R.scacco?`lo scacco di scoperta, con ${s.V.t} sotto tiro`:`l’attacco di scoperta ${prep('di',s.D.t)} ${prep('su',s.V.t)}`;case'infilata':return`l’infilata: davanti ${s.D.t}, dietro ${s.V.t}`;case'inchiodatura':return`${s.V.t} resta inchiodat${s.V.g?'a':'o'} e cade`;case'difensore':return`sparisce la guardia ${prep('di',s.V.t)}`;case'deviazione':return`${s.G.t} deve abbandonare ${s.V.t}`;case'trappola':return`${s.V.t} si ritrova in trappola`;case'matto_e':return`una doppia minaccia, il matto e ${s.V.t}`;case'adescamento':return`${s.E.t} finisce nella rete`;case'doppio':return`l’attacco doppio ${prep('di',P)} in ${y.a}, ${prep('su',s.T.t)} e ${prep('su',s.U.t)}`;case'inchiodatura_rel':return`${s.V.t} resta inchiodat${s.V.g?'a':'o'} e cade`;case'sovraccarico':return`${s.G.t} non può difendere tutto, e cade ${s.V.t}`;case'interferenza':return`si chiude la linea tra ${s.G.t} e ${s.V.t}`;case'minaccia_matto':return`la minaccia di matto ${s.fine}`;case'scacco_attacco':return`lo scacco ${con(y.k)} in ${y.a}, che attacca anche ${s.V.t}`;case'scacco_doppio':return'lo scacco doppio';case'promozione':return`la corsa del pedone in ${R.pedone}`;case'conta':return`gli scambi in ${y.a}, dove ${num(R.at)} attaccanti battono ${num(R.df)} in difesa`;default:return s.V?`l’attacco ${prep('a',s.V.t)}`:null}}
// ---------- il colpo raccontato: che cosa ottiene la prima mossa, e che cosa arriva dopo
const clau=(k,o,w)=>{const B=FRASI[k];if(!B)return'';const b=scegli('X'+k,B,{S:chi(w),O:chi(!w),s:mia(w)?'te':chi(w),...o},w,false);return b?eufonia(b.t):''};
const di=(x,w)=>x?pez({k:x.k,c:x.c,w:x.w===undefined?w:x.w}):null,sola=m=>m.d.leg.length===1,viaDi=e=>e.col?'la colonna '+e.col:e.diag?'la diagonale':'la riga '+e.casa[1],nomeX=(m,sac)=>sac?gesto(`il sacrificio ${prep('di',art(m.k))} in ${m.a}`,m):nomeM(m);
// una mossa di passaggio, detta per quello che provoca: la risposta dell'altro e perché serve
const CONTANO=['deviazione_matto','deviazione','sovraccarico','difensore','interferenza','adescamento','apre_linea','sgombero','raggi','scacco_doppio','frappone','costringe','scacco_scoperta','promozione','presa'];
function passo(R,P){const L=R.L,w=R.w,m=P.m,r=L[P.i+1],n=L[P.i+2];if(!r)return'';verso(m);verso(r);const X=pez({k:r.k,c:r.da,w:!w}),deve=r.c&&r.a===m.a?(sola(m)?'deve prendere':'prende'):null,o={K:nudo(m.k),A:np(m.k,w),Pk:nudo(m.k),c:m.a,r:m.a,X,Xn:nudo(r.k),deve,t:r.a,B:n?np(n.k,w):null},ev=P.ev.filter(e=>CONTANO.includes(e.t)).sort((a,b)=>(b.paga?1:0)-(a.paga?1:0)||CONTANO.indexOf(a.t)-CONTANO.indexOf(b.t));
  const cE=e=>e.v&&(m.d.b[ic(e.v.c)]||'').toLowerCase()===e.v.k&&bianco(m.d.b[ic(e.v.c)])===!w,caso={
    deviazione_matto:e=>clau(deve?'y_devia_matto':r.k==='k'?'':'y_devia_sc_matto',{...o,casa:e.casa},w),
    deviazione:e=>e.v&&!cE(e)?clau(deve?'y_devia_matto':r.k==='k'?'':'y_devia_sc_matto',{...o,casa:e.v.c},w):e.v?clau(e.scambio?'y_devia_scambio':deve?'y_devia':'y_devia_sc',{...o,V:di(e.v)},w):clau(deve?'y_devia_prom':'y_devia_prom_sc',{...o,casa:e.casa},w),
    sovraccarico:e=>clau('y_devia',{...o,V:di(e.v)},w),
    difensore:e=>clau((cE(e)?'y_difensore':'y_difensore_matto')+(m.c&&e.guardia&&e.guardia.c===m.a?'_c':''),{...o,G:di(e.guardia),V:di(e.v),casa:e.casa},w),
    interferenza:e=>clau('y_interf'+(e.chi==='loro'?'_loro':'')+(e.v?'':'_matto'),{...o,G:di(e.guardia),V:di(e.v),casa:n&&n.a},w),
    adescamento:()=>deve?clau(r.k==='k'?'y_adesca_re':'y_adesca',o,w):'',
    apre_linea:e=>deve?clau('y_linea',{...o,B:np(e.chi.k,w),via:viaDi(e)},w):'',
    sgombero:e=>e.linea?clau('y_sgombero_linea',o,w):clau('y_sgombero',{...o,casa:e.casa},w),
    raggi:e=>deve?clau('y_raggi',{...o,B:np(e.chi.k,w)},w):'',
    scacco_doppio:()=>clau('y_doppio',o,w),scacco_scoperta:e=>clau('y_scoperto',{...o,D:di(e.dietro)},w),
    frappone:()=>clau('y_frappone',o,w),promozione:()=>m.pr==='q'?clau('y_promuove',o,w):'',presa:e=>clau('y_presa',{...o,V:di(e.v)},w),costringe:()=>deve?clau('y_costringe',sola(m)?o:{...o,Xn:null},w):''};
  for(const e of ev){const t=caso[e.t](e);if(t)return t}
  if(deve)return clau(m.c?'y_riprende':'y_sacrificio',o,w);
  if(m.sc)return r.k==='k'?clau(sola(m)?'y_scacco_unico':'y_scacco_re',o,w):r.c?'':clau('y_scacco_copre',o,w);
  const mm=!m.c&&O.matto1(O.volta(m.d.fen));return mm?clau('y_minaccia_matto',{...o,fine:fineM(mm)},w):''}
// il colpo principale in una frase
// il bersaglio che nella variante cambia casa prima del colpo
const arrivato=(P,R)=>{if(!P||!R.preso||R.i<2||!R.preso.c0)return P;const c=R.i<R.k?O.casaDel(R.L,R.i,R.k):R.preso.c;return c===R.preso.c0||!P.t.endsWith(' in '+c)?P:{...P,t:P.t.slice(0,-(' in '+c).length)+(P.g?', arrivata in ':', arrivato in ')+c}};
function principale(R){const w=R.w,y=R.m||R.x,L=R.L,r=L[R.i+1],V=R.preso?arrivato(pez({k:R.preso.k,c:R.i<R.k?O.casaDel(L,R.i,R.k):R.preso.c,w:!w}),R):null,o={Pk:nudo(y.k),Sk:'',Sog:'',daP:'',K:nudo(y.k),A:np(y.k,w),r:null,rr:y.a,c:y.a,V,Vn:R.preso?nudo(R.preso.k):null,deve:r&&r.c&&r.a===y.a?(sola(y)?'deve prendere':'prende'):null},t=R.tipo,S_=x=>di(x,!w),lì=z=>{const b=L[0].p.b[ic(z.c)];return b&&low(b)===z.k&&bianco(b)===!w?z:{k:z.k,w:!w}};let k='x_'+t;
  switch(t){
    case'forchetta':case'doppio':{const re=R.mira.some(z=>z.k==='k'),e=y&&R.passi.find(p=>p.i===R.i),da=e&&e.ev.some(z=>z.t==='forchetta'&&z.darsi);if(re){o.U=S_(R.mira.find(z=>z.k!=='k'));k=da?'x_forchetta_darsi':y.sc&&!y.c?'x_forchetta_re0':'x_forchetta_re'}else{k='x_forchetta';o.T=S_(R.mira[0]);o.U=S_(R.mira[1])}break}
    case'scoperta':o.D=di(R.dietro,w);k=R.darsi?'x_scoperta_darsi':R.scacco&&O.casaDi(L,R.i,R.k)===y.a?'x_scoperta_ss':y.sc&&!R.scacco?'x_scoperta_c':'x_scoperta';break;
    case'infilata':o.D=S_(R.davanti);if(R.davanti.k==='k')k='x_infilata_re';break;case'scopre':o.D=S_(R.davanti);break;
    case'inchiodatura':case'inchiodatura_rel':o.D=S_(R.dietro);k=R.gia?'x_inchiodatura_gia':'x_inchiodatura';if(R.chi&&!R.gia&&R.chi.c!==y.a)o.Sog=nudo(R.chi.k,R.chi.c);break;
    case'difensore':o.G=S_(R.guardia);if(y.c&&R.guardia.c===y.a)k='x_difensore_c';break;
    case'deviazione':o.G=S_(R.guardia);if(R.scambio)k='x_deviazione_scambio';else if(!o.deve)k='x_deviazione_sc';break;case'sovraccarico':o.G=S_(R.guardia);break;
    case'interferenza':o.G=S_(R.guardia);if(R.chi==='loro'){k='x_interferenza_loro';o.Z=r&&nudo(r.k);o.t=R.casa}break;
    case'raggi':o.B=np(R.chi.k,w);o.X=S_(R.mezzo);break;
    case'matto_e':case'minaccia_matto':o.fine=fineM(R.matto);break;
    case'adescamento':o.E=S_(R.esca);if(R.esca.k==='k')k='x_adescamento_re';break;
    case'sgombero':o.B=R.chi&&np(R.chi.k,w);break;
    case'apre_linea':o.B=np(R.chi.k,w);o.via=viaDi(R);o.X=r&&pez({k:r.k,c:r.da,w:!w});break;
    case'conta':case'rinforzo':if(R.at<2)return'';o.at=num(R.at);o.df=num(R.df);break;
    case'schioda':o.B=di(R.chi,w);break;case'scacco_attacco':if(!(y.sc&&!y.c))k='x_forchetta_re',o.U=V;break;
    case'costringe':if(R.anche&&R.anche.length>1){k='x_costringe_anche';o.T=S_(R.anche[0]);o.U=S_(R.anche[1])}else if(sola(y))k='x_costringe_unica';break;
    case'due_compiti':case'dopo_ripresa':o.G=S_(R.no.G);if(R.no.t==='matto'){k='x_due_compiti_matto';o.fine=fineM(R.no.x)}else o.W=S_(lì(R.no.V));o.rr=R.y.a;o.MNy=nomeM(R.y);break;
    case'intermezzo':o.z=R.casa;break;
    case'promozione':o.ped=R.pedone;if(y.pr)k='x_promossa';break;
    case'presa':{const c=R.come;if(c==='indifeso')k=O.V[y.k]<O.V[R.preso.k]&&O.V[R.preso.k]>=5?'x_presa_meno':'x_presa_indifeso';else if(c==='inchiodato'&&R.bloccato){k='x_presa_inchiodato';o.G=S_(R.bloccato)}else if(c==='trappola_ripresa'){o.G=S_(R.no.G);if(R.no.t==='matto'){k='x_presa_matto';o.fine=fineM(R.no.x)}else{k=R.no.t==='altro'?'x_presa_altro':'x_presa_compiti';o.W=S_(R.no.V)}}else if(c==='conta'&&R.att>1){k='x_presa_conta';o.at=num(R.att);o.df=num(R.dif)}else if(c==='vale_meno'&&R.riprende)k='x_presa_meno';else return'';break}
    case'scambi':case'scacco':case'attacco_lento':case'posizione':case'perpetuo':case'matto':return''}
  return clau(k,o,w)}
const NOMAT={affogato:'affogato',corridoio:'del corridoio',barbiere:'del barbiere',scala:'della scala',arabo:'arabo',anastasia:'di Anastasia',opera:'dell’Opera',boden:'di Boden',doppio:'con lo scacco doppio'};
// quello che la presa ottiene in più: un secondo colpo, un pezzo che non poteva scappare, una guardia inchiodata
function aggiunta(R){const w=R.w;if(R.dopo){const z=principale(R.dopo);if(z){if(R.dopo.i===0)return(/intanto|insieme/.test(z)?uno(['In più ','E poi ']):uno(['E intanto ','In più ','Con la stessa mossa ']))+z+'.';return Frase(uno(['poi arriva','dopo c’è','a quel punto c’è'])+' '+nomeM(R.dopo.m)+': '+z)+'.'}}if(R.era)return Frase(clau('x_presa_era',{V:di(R.preso,!w)},w))+'.';return ferma(R)}
// il difensore che non può intervenire: se è già stato detto inchiodato non si ripete
const ferma=R=>R.fermo&&R.come!=='inchiodato'&&![R.preso&&R.preso.c0,R.preso&&R.preso.c,R.v&&R.v.c,R.davanti&&R.davanti.c].includes(R.fermo.chi.c)?Frase(clau('x_fermo',{F:di(R.fermo.chi,!R.w)},R.w))+'.':'';
// tutta la spiegazione: x è quello che fa la prima mossa, y quello che viene dopo
function spiega(R){if(!R||!R.passi)return null;const L=R.L,w=R.w,P0=R.passi.find(p=>p.i===0),sac=!!P0&&P0.ev.some(e=>e.t==='sacrificio'),poi=(m,t)=>m.ev.some(e=>CONTANO.includes(e.t))?passo(R,m):'';
  if(R.tipo==='matto'){if(R.n<2||R.n>6||!P0)return null;const x=passo(R,P0);if(!x)return null;const u=R.ultima,fz=y=>{const z=ferma(R);return z&&(x+y+z).length<210?y+'. '+z.slice(0,-1):y},nm=NOMAT[R.disegno]?' '+NOMAT[R.disegno]:'',o={fine:fineM(u),matto:{g:false,t:'il matto'+nm},mattoN:'matto'+nm,Zp:nudo(u.pr||u.k),zr:u.a};let y='';
    if(R.n===2&&/matto/.test(x))y=uno(['non c’è modo di fermarlo','nessuna difesa basta']);else if(R.n===2)y=clau('z_matto2',u.pr?{...o,Zp:null}:o,w);else if(R.n===3){const P1=R.passi.find(p=>p.i===2),x2=P1?poi(P1):'';o.MN2=nomeX(L[2],P1&&P1.ev.some(e=>e.t==='sacrificio'));y=x2?clau('z_matto3x',{...o,X2:x2},w):clau('z_matto3',o,w)}else y=clau(L.every((l,i)=>i%2||l.sc)?'z_scacchi':'z_forzato',o,w);
    return{x,y:fz(y),sac}}
  const z=principale(R);if(R.tipo==='presa'){const a=aggiunta(R).replace(/\.$/,'');if(z&&a)return{x:z,y:a,sac};if(z)return{x:z,y:'',sac};return R.dopo&&R.dopo.i===0?{x:principale(R.dopo),y:'',sac}:null}if(!z)return null;if(R.i===0)return{x:z,y:ferma(R).replace(/\.$/,''),sac};const x=P0?passo(R,P0):'';if(!x)return null;
  // in mezzo può esserci un'altra mossa che va spiegata
  const P1=R.passi.find(p=>p.i>0&&p.i<R.i&&p.ev.some(e=>CONTANO.includes(e.t)||e.t==='sacrificio')),x1=P1?passo(R,P1):'';const lega=uno(['poi','a quel punto','e poi','dopo c’è','poi arriva']),ym=`${nomeM(R.m||R.y)}${forse(.7)?': ':', e '}${z}`;return{x,y:x1&&(x+x1+z).length<200?`poi ${nomeX(P1.m,P1.ev.some(e=>e.t==='sacrificio'))}: ${x1}. ${uno(['Infine','Alla fine arriva','E allora'])} ${ym}`:lega+' '+ym,sac}}
// la mette dentro una cornice: c giocata, o persa, p subita, m minacciata. w è chi parla la frase, come in scrivi
function espone(R,ctx,w,o={}){const E=spiega(R);if(!E)return'';const x=R.x,fa=gesto(facc(x.pr||x.k,x.c,x.a,x.arr,x.sc),x),k=ctx+(R.tipo==='matto'?'_matto_x':(E.sac&&FRASI[ctx+'_sac']?'_sac':'_x')+(E.y?'2':''));
  return scrivi(k,{M:inf(x),MN:nomeX(x,E.sac&&R.tipo==='matto'),KX:gesto(art(x.pr||x.k)+' in '+x.a,x),K:nudo(x.k),Kp:nudo(x.k),r:x.a,c:x.a,fa,Fa:Frase(fa),faM:fa,X:E.x,Xf:Frase(E.x),Y:E.y?Frase(E.y):null,n:R.n?num(R.n):null,...o},w)}
// ---------- le esche: prese che sembrano gratis e non lo sono. t={u,s,l}: la presa, e la linea che la punisce
function esca(p,t){const d=M.dopo(p.fen,t.u);if(!d||d.fine)return null;const k=low(p.b[ic(t.u)]),v=low(p.b[ic(t.u.slice(2,4))]||'p'),vc=p.b[ic(t.u.slice(2,4))]?t.u.slice(2,4):t.u[2]+t.u[1],R=O.colpo(d.fen,t.l.split(' '),{u:t.u,a:t.u.slice(2,4),c:v});if(!R)return null;const matto=R.tipo==='matto',vero=matto||R.net>V[v]&&!/^(scambi|scacco|attacco_lento|posizione|perpetuo)$/.test(R.tipo)&&!(R.tipo==='presa'&&(R.preso.c0!==t.u.slice(2,4)||!/inchiodato|trappola/.test(R.come||'')));
  return vero?{R,t,k,v,da:t.u.slice(0,2),c:vc,w:p.w,matto}:null}
function diceEsca(k,E,w){const S0={V:pez({k:E.v,c:E.c,w:!E.w}),G:pez({k:E.k,c:E.da,w:E.w}),MN:nomeM(E.R.x)},sp=E.matto&&E.R.n<2?null:spiega(E.R);if(!E.matto&&!sp&&k==='esca')return'';return scrivi(k+(E.matto?'_matto':''),{...S0,X:sp?sp.x:null,Y:sp&&sp.y&&(sp.x+sp.y).length<170?' '+Frase(sp.y)+'.':''},w)}
// il nome breve di un colpo, per dire che è stato fermato
function nomeBreve(R){const s=slotColpo(R),v=s.V&&s.V.t,y=R.m||R.x;switch(R.tipo){case'forchetta':case'doppio':return`la forchetta in ${y.a}`;case'infilata':case'scopre':return v&&`l’infilata ${prep('su',v)}`;case'scoperta':case'scacco_doppio':return R.scacco?'lo scacco di scoperta':'l’attacco di scoperta';case'trappola':return v&&`la trappola ${v.startsWith('la ')||v.startsWith('il ')||v.startsWith('l’')?'per '+v:v}`;case'inchiodatura':case'inchiodatura_rel':return v&&`l’inchiodatura ${prep('di',v)}`;case'promozione':return'la promozione del pedone';case'matto_e':case'minaccia_matto':return'la minaccia di matto';default:return v?`l’attacco ${prep('a',v)}`:nomeM(R.x)}}
// ---------- semi: un pezzo solo, due pezzi in fila, un re senza finestra. Si dicono prima solo se poi, in partita, contano davvero
let semi=null;function preparaSemi(){if(semi||!futuro||!mosse.every((_,i)=>futuro[i]))return;semi={};let messi=0,ultimo=-9;const stesso=(i,c)=>pp[i].b[ic(c)];
  for(let m=6;m<mosse.length&&messi<3;m++){const N=futuro[m];let R=null,b=0;if(STOP.test(N.v)&&N.ris&&!pp[m+1].fine){R=O.colpo(pp[m+1].fen,N.ris.split(' '),prec(m+1));b=m+1}else if(/migliore|ottima|geniale/.test(N.v)&&N.seq&&mosse[m]===N.b){R=O.colpo(pp[m].fen,N.seq.split(' '),prec(m));b=m}if(!R||!(R.net>=3||R.tipo==='matto'))continue;
    let vero=null,dati=null;const T=R.preso,w=!R.w;
    if(R.tipo==='matto'&&R.disegno==='corridoio'){const re=O.reDi(pp[b].b,w),base=w?7:0,fr=w?-8:8;vero=i=>{const B=pp[i].b;return O.reDi(B,w)===re&&(re>>3)===base&&[-1,0,1].every(d=>{const c=(re&7)+d;return c<0||c>7||B[re+fr+d]===(w?'P':'p')})};dati={t:'finestra',w}}
    else if(/^(infilata|scopre|inchiodatura|inchiodatura_rel)$/.test(R.tipo)&&R.i===0&&T&&!R.gia){const D=R.davanti||R.dietro;if(D&&D.c!==T.c0&&V[T.k]>=3){const z0=pp[b].b[ic(D.c)],z1=pp[b].b[ic(T.c0)];vero=i=>stesso(i,D.c)===z0&&stesso(i,T.c0)===z1&&!O.guardano(pp[i].b,ic(T.c0),!w).length;dati={t:'fila',w,T:{k:D.k,c:D.c,w},U:{k:T.k,c:T.c0,w}}}}
    else if(T&&V[T.k]>=3&&T.k!=='q'&&O.appeso(pp[b].b,ic(T.c0))&&!/^(attacco_lento|scambi|posizione)$/.test(R.tipo)){const z=pp[b].b[ic(T.c0)];if(T.k==='r'&&T.c0===(w?'h1':'h8')||T.k==='r'&&T.c0===(w?'a1':'a8'))continue;vero=i=>stesso(i,T.c0)===z&&O.appeso(pp[i].b,ic(T.c0))&&!O.guardano(pp[i].b,ic(T.c0),!w).length;dati={t:'solo',w,T:{k:T.k,c:T.c0,w}}}
    if(!vero)continue;let n0=-1;for(let i=b-2;i>=Math.max(5,b-9);i--){if(!vero(i))break;n0=i-1}if(n0<3||m-n0<2||n0-ultimo<8)continue;semi[n0]={m,...dati};messi++;ultimo=n0}}
// ---------- l'errore: che cosa succede dopo, che cosa si poteva avere, che cosa fare
const VDIF={perde_tempo:'tempo',subisce:'tempo',dormono:'sviluppo',stesso_pezzo:'sviluppo',donna_presto:'sviluppo',scopre_se:'re',f3:'re',spinta_ala:'re',perde_arrocco:'re',perde_arrocco_torre:'re',rompe_riparo:'re',re_in_giro:'re',apre_re:'re',scacco_arrocco:'re',lascia_re:'re',si_raddoppia:'pedoni',si_isola:'pedoni',arretrato:'pedoni',buco:'pedoni',rompe_pedoni:'pedoni',cambia_sotto:'cambio'};
function slotDifetto(d,mo){const w=mo.w,s={K:nudo(mo.k),A:np(mo.k,w),c:mo.a};for(const k of'TBX')if(d[k]&&d[k].k)s[k]=pez(d[k]);if(d.x){s.M=inf(d.x);s.MN=nomeM(d.x);s.r=d.x.a;s.P=np(d.x.k,!w)}if(d.z)s.z=elenca(d.z);if(d.col)s.col=d.col;if(d.t)s.t=d.t;if(d.lato)s.lato=d.lato;if(d.buchi)s.buchi=d.buchi[0];if(d.k==='apre_re'){s.R0=ilRe(w);s.verso=d.dritto?'dritto verso '+s.R0.t:'dalle parti '+prep('di',s.R0.t)}if(typeof d.at==='number')s.at=num(d.at);if(typeof d.n==='number'){s.n=d.k==='stesso_pezzo'?ord(d.n+1):num(d.n);s.m=num(d.n+1);s.nc=caseN(d.n)}if(typeof d.n0==='number'){s.nzf=numF(d.n0);s.ncz=caseN(d.n0)}return s}
const classe=a=>a>=75?3:a>=30?2:a>=12?1:a>-12?0:a>-30?-1:a>-75?-2:-3;
function esito(v0,v1,w){if(v0==null||v1==null)return'';const s=w?1:-1,a=classe(v0*s),b=classe(v1*s);return a>=3&&b<=1&&b>=-1?'e_vinta_pari':a>=1&&b<=-1?'e_meglio_peggio':a>=1&&b===0?'e_meglio_pari':a===0&&b<=-1?'e_pari_peggio':a<0&&a>-3&&b===-3&&v0*s>-60?'e_peggio_perso':a>=2&&b>=1&&b<a?'e_cala':''}
const tutta=E=>{if(!E.y)return{X:E.x,Xf:Frase(E.x)};const z=E.x+'. '+Frase(E.y);return z.length<190?{X:z,Xf:Frase(z)}:{X:null,Xf:null}};
function consiglio(p,N,w,colpito,n,opp){const L=O.linea(p.fen,[N.s]);const x=L[0];if(!x)return'';const s={M:inf(x),MN:nomeM(x)};
  {const g0=O.mossa(p,mosse[n]);if(x.c&&g0.c&&x.a===g0.a&&x.u!==mosse[n])return scrivi('meglio_altra',{...s,K2:x.k===g0.k?(fem(x.k)?'l’altra ':'l’altro ')+art(x.k).replace(/^(la |il |l’)/,''):art(x.k)},w)}
  {const z=perchePresa(p.fen,x.u,N.sb),t=z&&scrivi(z.s.fine?'meglio_riprende_m':'meglio_riprende',{...s,...z.s},w);if(t)return t}
  if(!opp){const mo=O.mossa(p,x.u);
    // se la mossa giusta salvava proprio il pezzo che si perde, lo dice
    if(colpito&&colpito.preso){const v=colpito.preso;if(mo.da===v.c0&&!mo.offre)return scrivi('meglio',{...s,perche:mo.c?', invece di lasciarl'+(fem(v.k)?'a':'o')+' lì':fem(v.k)?', che la toglieva dal pericolo':', che lo toglieva dal pericolo'},w);if(mo.presa0.some(z=>z.w===w&&z.c===v.c0)&&!mo.presa1.some(z=>z.w===w&&z.c===v.c0))return scrivi('meglio',{...s,perche:', e '+art(v.k)+' in '+v.c0+' era al sicuro'},w)}
    if(x.c){const T=O.colpo(p.fen,(N.seq||'').split(' '),prec(n));if(T&&T.tipo==='presa'&&T.i===0&&T.x.u===x.u&&T.net>=1){const G=saldo(p.b,T.L[T.L.length-1].d.b,w),t=T.dif===0||T.come==='indifeso'?scrivi('meglio_gratis',{...s,lo:fem(x.c)?'la':'lo'},w):G.v>=1&&G.t?scrivi('meglio_conto',{...s,G:G.t},w):'';if(t)return t}}
    const Z=tuttiScopi(p,x.u,n,{ris:(N.seq||'').split(' ').slice(1).join(' '),mi:N.bi}).filter(z=>!SOLO_CODA.has(z.k)&&z.k!=='scacco'&&(z.v>=4.6)&&!(x.c&&(z.k==='prende'||NOCATT.test(z.k))));
    if(N.bg>=9000){const R=O.colpo(O.volta(x.d.fen),(N.bi||'').split(' '));if(R&&R.tipo==='matto'&&R.n===1)Z.unshift({k:'minaccia_matto1',v:9,fine:fineM(R.x)})}
    if(N.bi&&!(N.bg>=9000)&&!x.sc){const T=O.colpo(O.volta(x.d.fen),N.bi.split(' '));if(T&&T.x&&T.tipo!=='matto'&&T.net>=2&&!/^(scambi|scacco|attacco_lento|posizione|perpetuo)$/.test(T.tipo)&&!(st.minaccia[n-2]&&st.minaccia[n-2].u===T.x.u)&&(Z[0]||{v:0}).v<8){const E=spiega(T);if(E)return scrivi('meglio_x',{...s,MN2:nomeM(T.x),...tutta(E)},w)}}
    for(const z of Z.slice(0,3)){const t=scopo(z,w,null,[s.M.split(' ')[0]]);if(t)return scrivi('meglio_s',{...s,...t},w)}}
  return scrivi(opp?'meglio_opp':'meglio',{...s,perche:''},w)}
// la risposta prende qualcosa che nessuno può riprendere: è quello il motivo, anche se poi il conto si aggiusta
function subito(q,N,mo,n,R){if(!N.ris||q.fine||R&&(R.tipo==='matto'||R.net>=1&&!/^(attacco_lento|posizione|scambi)$/.test(R.tipo)))return R;const y=O.linea(q.fen,N.ris.split(' ').slice(0,1))[0];if(!y||!y.c||M.guadagno(q.fen,y.u)<80||mo.c&&y.a===mo.a&&V[mo.c]>=V[y.c])return R;const z=O.colpo(q.fen,[y.san.replace(/[+#]/g,'')],prec(n+1));return z&&z.net>=1&&z.tipo!=='matto'?z:R}
function errore(n,N,v0,v1){const p=pp[n],q=pp[n+1],w=p.w,tu=mia(w),mo=O.mossa(p,mosse[n]),R=subito(q,N,mo,n,N.ris&&!q.fine?O.colpo(q.fen,N.ris.split(' '),prec(n+1)):null),B=(()=>{const B0=N.seq?O.colpo(p.fen,N.seq.split(' '),prec(n)):null,x=B0&&B0.x;if(x&&x.c&&B0.tipo!=='matto'&&B0.net<1&&x.u!==mosse[n]&&M.guadagno(p.fen,x.u)>=80){const z=O.colpo(p.fen,[x.san.replace(/[+#]/g,'')],prec(n));if(z&&z.net>=1&&z.tipo!=='matto')return z}return B0})(),bx=B&&B.x,vivo=v0!=null&&v1!=null&&Math.abs(v0)<97&&Math.abs(v1)<97,calo=vivo?(cp(v0)-cp(v1))*(w?1:-1):null;
  const altraPresa=!!(bx&&bx.c&&mo.c&&bx.a===mo.a&&bx.u!==mosse[n]),preso=mo.c?V[mo.c]:0,netP=R?R.net-(altraPresa?0:preso):0,netB=B?B.net-(altraPresa?preso:0):0,x0=N.x0||N.x||'',mm=(z=>z&&(+z[1]||1)<=6?z:null)(/matto in (\d+)|matto subito/.exec(x0)),dopo=/^Dopo questa mossa/.test(x0),c0=(z=>z&&(+z[1]||1)<=6?z:null)(/scacco matto in una|un matto in (\d+)/.exec(x0));
  const contoNo=!!R&&R.tipo==='presa'&&!!mo.c&&!!R.preso&&R.preso.c0===mo.a&&netP<3&&R.L.length>1&&saldo(p.b,R.L[R.L.length-1].d.b,!w).v<=0,dubP=contoNo||calo!=null&&netP>=1&&calo<Math.min(45*netP,130)||!!R&&R.tipo==='presa'&&R.i===0&&netP<2&&!mo.c&&M.guadagno(q.fen,R.x.u)<80,extra=netB+Math.min(0,netP)>0?netB+Math.max(-9,Math.min(0,netP)):0,dubB=calo!=null&&netB>=1&&calo<Math.min(45*Math.max(1,extra),B.tipo==='presa'&&B.i===0?130:999);
  const s={K:nudo(kd(mo)),A:np(kd(mo),w),c:mo.a},f={n,w,v:N.v,mo,vizio:'posizione',perche:'',meglio:'',occ:'',coda:''},prM=st.minaccia[n-1],stessa=prM&&prM.v>0&&N.r&&prM.u===N.r,opp=!tu&&me!=='0';
  // l'altro aveva appena sbagliato, e dopo questa mossa si torna a prima: non è un danno, è un'occasione persa
  const sm=w?1:-1,vp=n>0&&st.val[n-1]!=null?st.val[n-1]*sm:null;f.persa=vp!=null&&v0!=null&&v1!=null&&v0*sm-vp>=9&&v1*sm>=vp-7;const mattoPerso=B&&B.tipo==='matto'&&B.n<=2&&!(R&&R.tipo==='matto'&&R.n<=2),prima_=mattoPerso||f.persa&&netB>=1&&!dubB&&netP<3&&!(R&&R.tipo==='matto');
  if(!prima_&&R&&(R.tipo==='matto'||mm&&dopo)){const nn=R.tipo==='matto'?R.n:mm[1]?+mm[1]:1;f.vizio='matto';f.colpito=R;
    if(nn===1){const u=R.x,re=O.reDi(q.b,w),fila=(re>>3)===(w?7:0)&&/[rq]/.test(u.k)&&(ic(u.a)>>3)===(re>>3)&&[-1,0,1].every(d=>{const c=(re&7)+d;return c<0||c>7||q.b[(re>>3)*8+(w?-8:8)+c]===(w?'P':'p')});s.fine=fineM(u);f.perche=stessa&&forse(.6)?scrivi('p_minaccia_matto1',{fine:s.fine},w):scrivi(fila?'p_corridoio':'p_matto1',s,w)}
    else{s.n=num(nn);s.MN=nomeM(R.x);if(R.tipo==='matto'&&forse(.85)&&(f.perche=espone(R,'p',w)));else if(nn===2&&R.ultima){s.fine=fineM(R.ultima);f.perche=scrivi('p_matto2',s,w)}else f.perche=scrivi('p_matto',s,w)}f.netP=9}
  else if(!prima_&&!dubP&&R&&netP>=1&&netP<3&&(R.tipo==='attacco_lento'||/^(attacco|scambi|scacco)$/.test(R.tipo)&&R.k-R.i>2)&&!(netB>=2&&!dubB)&&(posizione(f,n,N,v0,v1,opp),f.perche&&!/^r_mossa/.test(f.difetto||'')))f.lento=true;
  else if(!prima_&&!f.lento&&N.v!=='impre'&&!(R&&R.i===0&&netP>=2)&&(()=>{const d=O.difetti(p,mosse[n],n,{ris:N.ris}).find(d=>d.k==='apre_re');if(!d)return false;f.perche=scrivi('q_apre_re',slotDifetto(d,mo),w);if(!f.perche)return false;f.vizio='re';f.difetto='apre_re';return true})());
  else if(!prima_&&!dubP&&R&&netP>=1&&R.tipo!=='posizione'&&(N.v==='mancata'?netP>netB:netP>=netB||netB-netP<2)){const v=R.preso,x=R.x;f.colpito=R;Object.assign(s,slotColpo(R));s.rip=R.riprende?uno([', e riprendere non basta','']):uno([', e non si può riprendere',' senza dare niente in cambio','']);
    const L=R.L,fine=L[L.length-1].d.b;s.netto=saldo(p.b,fine,!w).t;let k=R.tipo,altro='';
    if(k==='presa'){const eraSotto=mo.presa0.some(y=>y.w===w&&y.c===v.c0),da=ic(mo.da),dif=O.guardano(p.b,ic(v.c0),w).includes(da)&&!O.guardano(q.b,ic(v.c0),w).includes(ic(mo.a));
      if(v.c0===mo.a){if(mo.c){k='cambio';s.X=mo.k===mo.c?null:nudo(mo.c)}else k='messa'}else if(eraSotto)k='ignorata';else if(dif)k=R.dif?'sguarnita2':'sguarnita';else if(!O.guardano(p.b,ic(v.c0),!w).includes(ic(x.da)))k='aperta';
      if(R.come==='trappola_ripresa'&&k!=='cambio'&&k!=='messa'){const t=principale(R);if(t)altro=Frase(t)+'.'}else if((R.dopo||R.era)&&k!=='cambio'&&(R.dopo?R.net>=V[R.preso.k]+1||R.dopo.i===0:true))altro=aggiunta(R);else if(R.come==='inchiodato'&&R.bloccato&&k!=='cambio')altro=scrivi('p_inutile',{V:s.V,G:pez({k:R.bloccato.k,c:R.bloccato.c,w})},w);else if(R.come==='conta'&&k!=='cambio'&&k!=='messa'&&R.att>1)altro=scrivi('p_numeri',{V:s.V,at:num(R.att),df:num(R.dif)},w);
      f.vizio=({messa:'messa',cambio:'cambio',ignorata:'ignorata',sguarnita:'sguarnita',sguarnita2:'sguarnita',aperta:'sguarnita',presa:'ignorata'})[k]}
    else{f.vizio=({forchetta:'forchetta',doppio:'forchetta',inchiodatura:'linea',inchiodatura_rel:'linea',infilata:'linea',scopre:'linea',scoperta:'scoperta',scacco_doppio:'scoperta',difensore:'sguarnita',deviazione:'sovraccarico',sovraccarico:'sovraccarico',due_compiti:'sovraccarico',interferenza:'sovraccarico',conta:'cambio',scambi:'cambio',intermezzo:'cambio',matto_e:'matto',minaccia_matto:'matto',gia_sotto:'ignorata'})[k]||'attacco';if(k==='inchiodatura'&&R.gia)k='inchiodata';if(k==='scoperta'&&R.scacco)k='scoperta_sc';if(k==='deviazione'&&!R.riprende)k='deviazione_sc';if(k==='forchetta'&&s.reIn)k='forchetta_re';if(k==='scacco_attacco')k='scacco'}
    if(k==='cambio'&&!s.netto)s.netto='qualcosa';if(R.i===0&&k==='messa'&&x.k==='p'&&x.v!==x.a){k='varco';f.vizio='varco'}
    if(R.i>0&&R.m!==R.x){f.perche=espone(R,'p',w);if(!f.perche){const nm=nomeBreve(R);f.perche=nm?scrivi('p_prima',{MN:nomeM(R.x),nome:nm},w):''}}else if(R.tipo!=='presa'&&(!FRASI['p_'+k]||(R.passi[0]||{ev:[]}).ev.some(e=>e.t==='sacrificio')||forse(.55)))f.perche=espone(R,'p',w);
    if(s.v&&R.preso&&R.preso.k===mo.k&&R.preso.c0!==mo.a)s.v={g:s.v.g,t:(s.v.g?'quella':'quello')+' in '+R.preso.c0};
    if(!f.perche)f.perche=scrivi('p_'+k,s,w)||scrivi('p_attacco',s,w);
    if(stessa&&k!=='ignorata'){const E=spiega(R),d={M:inf(R.x),MN:nomeM(R.x)};const nb=!E&&R.i>0?nomeBreve(R):'';f.perche=prM.spiegata?scrivi('p_gia_detta',d,w):nb?scrivi('p_minaccia_poi',{...d,nome:nb},w):scrivi('p_minaccia',d,w)+' '+(E?Frase(E.x)+'.'+(E.y?' '+Frase(E.y)+'.':''):f.perche);f.vizio='ignorata'}else if(altro)f.perche+=' '+altro;
    // sembrava gratis: è la trappola più comune di tutte
    if(mo.c&&mo.guad>=80&&STOP.test(N.v)&&!(R.tipo==='presa'&&R.preso.c0===mo.a&&!/trappola|inchiodato/.test(R.come||''))&&!(v&&mo.presa0.some(y=>y.w===w&&y.c===v.c0))){f.esca=scrivi('abbocca',{V:pez({k:mo.c,c:mo.k==='p'&&!p.b[ic(mo.a)]?mo.a[0]+mo.da[1]:mo.a,w:!w})},w);f.vizio='avvelenato'}}
  else if(B&&(B.tipo==='matto'||c0&&!dopo)){f.vizio='occasione';f.occasione=B;const nn=B.tipo==='matto'?B.n:+c0[1]||1;s.n=num(nn);s.M=inf(bx);s.MN=nomeM(bx);s.fine=fineM(nn===2&&B.ultima?B.ultima:bx);f.occ=nn>1&&B.tipo==='matto'&&forse(.85)&&espone(B,'o',w)||scrivi(nn===1?'o_matto1':nn===2&&B.ultima?'o_matto2':'o_matto',s,w);f.detta=true}
  else if(!dubB&&B&&netB>=1&&B.tipo!=='posizione'&&extra>=1){f.vizio='occasione';f.occasione=B;Object.assign(s,slotColpo(B));s.netto=saldo(p.b,B.L[B.L.length-1].d.b,w).t||null;s.M=inf(bx);if(B.i===0)s.MN=nomeM(bx);
    let k=B.tipo;if(netP<=-1&&k!=='forchetta'&&(mo.c&&mo.guad>=80||v1!=null&&v1*(w?1:-1)>20))k='meno';else if(B.i>0&&B.m!==B.x){f.occ=espone(B,'o',w);if(!f.occ){const nm=nomeBreve(B);if(nm){k='prima';s.nome=nm;s.MN=nomeM(bx)}}}else if(B.tipo!=='presa'&&(!FRASI['o_'+k]||(B.passi[0]||{ev:[]}).ev.some(e=>e.t==='sacrificio')||forse(.55)))f.occ=espone(B,'o',w);if(k==='scacco_attacco')k='attacco';if(k==='forchetta'&&s.reIn)k='forchetta_re';
    if(!f.occ&&B.tipo==='presa'&&k==='presa'&&/indifeso|trappola_ripresa|inchiodato/.test(B.come)){const t=principale(B);if(t)f.occ=scrivi('o_x',{M:inf(bx),MN:nomeM(bx),X:t,Xf:Frase(t)},w)}
    if(!f.occ&&B.tipo==='presa'&&k==='presa'&&(B.dopo||B.era)){const a=aggiunta(B),b0_=scrivi('o_presa',s,w);if(a&&b0_)f.occ=b0_+' '+a}
    if(!f.occ&&k==='presa'&&B.i===0&&bx.k==='p'&&bx.v!==bx.a)f.occ=scrivi('o_varco',s,w);if(k==='presa'&&N.sb&&N.b===bx.u){const z=perchePresa(p.fen,N.b,N.sb),y=z&&scrivi(z.s.fine?'o_riprende_m':'o_riprende',{M:inf(bx),MN:nomeM(bx),...z.s},w);if(y)f.occ=y}f.occ=f.occ||scrivi('o_'+k,s,w)||scrivi('o_altro',s,w);f.detta=true}
  else if(!riprendere(f,n,N,opp))posizione(f,n,N,v0,v1,opp);
  if(f.detta&&f.occ&&R&&R.tipo==='presa'&&R.i===0&&R.preso&&V[R.preso.k]>=3&&R.net-preso>=2&&!R.L[0].d.fine){const s2=slotColpo(R),y=scrivi('p_inpiu',{...s2,V:R.preso.c0===mo.a?{g:fem(mo.k),t:np(mo.k,w).t}:s2.V},w);if(y)f.occ+=' '+y}
  if(!f.detta)f.meglio=consiglio(p,N,w,f.colpito,n,opp);
  f.netP=dubP?0:Math.max(netP,f.netP||0);f.netB=dubB?0:netB;return f}
// la risposta (o la mossa giusta) si può prendere, ma non conviene: t è la presa con la linea che la punisce
function perchePresa(f0,u,t){if(!t)return null;const d=M.dopo(f0,u);if(!d||d.fine)return null;const E=esca(d,t);if(!E)return null;const sp=E.matto&&E.R.n<2?null:spiega(E.R);if(!sp&&!(E.matto&&E.R.n<2))return null;return{E,s:{G:pez({k:E.k,c:E.k==='k'?undefined:E.da,w:E.w}),MN2:nomeM(E.R.x)+(E.R.x.c&&E.R.x.sc&&!(sp&&/scacco|\bre\b/.test(sp.x))?' con scacco':''),X:sp?sp.x:null,Y:sp&&sp.y&&(sp.x+sp.y).length<150?' '+Frase(sp.y)+'.':'',fine:E.matto&&E.R.n<2?fineM(E.R.x):null}}}
const VIZIO_DI={forchetta:'forchetta',doppio:'forchetta',infilata:'linea',scopre:'linea',inchiodatura:'linea',inchiodatura_rel:'linea',scoperta:'scoperta',scacco_doppio:'scoperta',deviazione:'sovraccarico',sovraccarico:'sovraccarico',difensore:'sguarnita',matto:'matto'};
function riprendere(f,n,N,opp){const q=pp[n+1];if(q.fine||!N.sr||!N.r)return false;const z=perchePresa(q.fen,N.r,N.sr),x=z&&O.linea(q.fen,(N.ris||'').split(' ').slice(0,1))[0];if(!x)return false;f.perche=scrivi(z.s.fine?'p_riprende_m':'p_riprende',{M:inf(x),MN:nomeM(x),...z.s},f.w);if(!f.perche)return false;f.vizio=VIZIO_DI[z.E.R.tipo]||'attacco';f.difetto='riprende';return true}
// come sta, dopo la risposta, chi risponde: meglio, ancora meglio, di nuovo in partita, o sempre peggio ma un po' meno
const comeSta=(v0,v1,O)=>{const tu=mia(O),a=v0==null?0:v0*(O?1:-1),b=v1==null?30:v1*(O?1:-1);return b>12?(a>30?(tu?'stai ancora meglio':'sta ancora meglio'):tu?'stai meglio':'sta meglio'):b>=-12?(tu?'rimetti in piedi la partita':'rimette in piedi la partita'):tu?'recuperi terreno':'recupera terreno'};
// il perché per contrasto: come si ritrova chi ha mosso dopo la risposta, e come si ritrovava giocando bene. Si dice la differenza più grossa, se c'è
function contrasto(n,N,w,forte){const p=pp[n],q=pp[n+1];if(q.fine||!N.ris||!N.seq)return null;const LB=O.linea(q.fen,N.ris.split(' ').slice(0,7)),LA=O.linea(p.fen,N.seq.split(' ').slice(0,LB.length+1));if(LB.length<3||LA.length<4)return null;const fineB=LB[LB.length-1].d,fineA=LA[LA.length-1].d;if(fineA.fine||fineB.fine)return null;
  const a=O.quadro(fineA,w),b=O.quadro(fineB,w),x=LB[0],s={M:inf0(x),MN:nomeM0(x),R0:ilRe(w)},V_=[],piu=(k,v,o={})=>V_.push([k,v,o]);
  if(b.don){const d=b.io.att-a.io.att;if(!b.arr&&!b.puo&&(a.arr||a.puo)&&n<40&&!mosse.slice(0,n+1).some((u,i)=>pp[i].w===w&&/^O-O/.test(pp[i+1].san||'')))piu('arrocco',5.2+Math.max(0,d)*.4);else if(d>=2&&b.io.att>=3)piu('re',3.2+d*.8,{n:num(b.io.att)})}
  const pb=b.lui.pas[0],pa=a.lui.pas[0];if(pb&&pb[0]>=4&&(!pa||pa[0]<pb[0]-1))piu('passato',3.4+pb[0]*.45,{c:pb[1]});
  const pma=a.io.pas[0],pmb=b.io.pas[0];if(pma&&pma[0]>=4&&(!pmb||pmb[0]<pma[0]-1))piu('passato_no',3.2+pma[0]*.4,{c:pma[1]});
  const sv=(b.io.casa-b.lui.casa)-(a.io.casa-a.lui.casa);if(n<26&&sv>=1&&b.io.casa-b.lui.casa>=1)piu('sviluppo',3+sv*.8,{z:elenca(b.io.aCasa),rest:b.io.casa===1?'resta':'restano'});
  const ce=(b.lui.centro.length-b.io.centro.length)-(a.lui.centro.length-a.io.centro.length);if(n<44&&ce>=1&&b.lui.centro.length>b.io.centro.length)piu(b.lui.centro.length>1?'centro2':'centro',2.7+ce*.7,{x:b.lui.centro[0],y:b.lui.centro[1]});
  {const cz=(P,s,k)=>P.b.filter(z=>z&&bianco(z)===s&&k.includes(low(z))).length,im=P=>cz(P,!w,'nb')-cz(P,w,'nb')>=2&&cz(P,w,'r')-cz(P,!w,'r')===1&&cz(P,w,'q')===cz(P,!w,'q');if(im(fineB)&&!im(fineA)&&!im(p))piu('due_pezzi',7)}
  const calo=st.val[n]!=null&&st.val[n+1]!=null?Math.abs(st.val[n]-st.val[n+1]):0;
  if(calo<30&&b.lui.alf===2&&b.io.alf<2&&!(a.lui.alf===2&&a.io.alf<2)&&b.np>4)piu('coppia',3.5);
  const mo_=(a.io.mob-a.lui.mob)-(b.io.mob-b.lui.mob);if(calo<30&&mo_>=9&&b.lui.mob-b.io.mob>=6)piu('spazio',2+mo_*.13);
  const de=(b.io.deb-b.lui.deb)-(a.io.deb-a.lui.deb);if(de>=2&&b.io.deb>=2&&b.io.deb>b.lui.deb)piu('deboli',2.2+de*.5,{n:num(b.io.deb)});
  V_.sort((x,y)=>y[1]-x[1]);for(const[k,v,o]of V_){if(v<3)break;if(st.chiavi['ct'+k]!=null&&st.chiavi['ct'+k]!==n&&Math.abs(n-st.chiavi['ct'+k])<10&&!(st.dett[n]&&st.dett[n].f&&st.dett[n].f.difetto==='ct_'+k))continue;verso(x);const y=scrivi('ct_'+k,{...s,...o},w);if(y){st.chiavi['ct'+k]=n;return{k,t:y,v}}}return null}
// l'errore di posizione: difetti che si vedono sulla scacchiera, la risposta dell'avversario e come cambia la partita
function posizione(f,n,N,v0,v1,opp){const p=pp[n],q=pp[n+1],w=p.w,mo=f.mo,calo=v0!=null&&v1!=null?Math.abs(v0-v1):0,D=O.difetti(p,mosse[n],n,{ris:N.ris,volte:vita(n,mo.da).n}).filter(d=>!(/^(si_raddoppia|si_isola|arretrato|buco|bordo|passivo|regala_coppia|cambia_sotto|stesso_pezzo|dormono|donna_presto|chiude_mio)$/.test(d.k)&&(calo>=32||f.persa&&calo>=14))),C=D.map(d=>({t:'q',d,v:d.v+rnd()*.6-(st.chiavi['q'+d.k]!=null&&n-st.chiavi['q'+d.k]<14?1.6:0)}));
  const RL=N.ris&&!q.fine?O.linea(q.fen,N.ris.split(' ').slice(0,1)):[];if(RL[0]){const y=RL[0],Z=tuttiScopi(q,y.u,n+1,{ris:N.ris.split(' ').slice(1).join(' ')}).filter(z=>!SOLO_CODA.has(z.k)&&!/^poi_|^di_pass|^scacco$|^guarda$|^respira$|^sviluppo$|^prende$|^scappa$/.test(z.k)&&z.v>=(STOP.test(N.v)?6:5.2)&&!(STOP.test(N.v)&&/^(centralizza|respira|collega|apre|apre_due|spazio|catena|toglie_casa|arrocco|pronto_arrocco|verso_arrocco)$/.test(z.k))&&!(y.c&&NOCATT.test(z.k)));const rr=y.a===mo.a&&y.c;for(const z of Z.filter(z=>!(rr&&/^(toglie_inchioda|schioda|toglie_difensore)$/.test(z.k))).slice(0,2))C.push({t:rr?'rr':'r',z,y,v:z.v-.5+rnd()*.6})}
  // la risposta non prende niente, ma prepara un colpo: è quello il motivo
  let TM=null;if(RL[0]&&N.ti&&!RL[0].sc&&!(RL[0].c&&RL[0].d.leg.some(z=>z.c&&z.u.slice(2,4)===RL[0].a))){const T=O.colpo(O.volta(RL[0].d.fen),N.ti.split(' '));if(T&&T.x&&(T.tipo==='matto'?T.n<=2:T.net>=2&&!/^(scambi|scacco|attacco_lento|posizione|perpetuo)$/.test(T.tipo))&&!(st.minaccia[n-1]&&st.minaccia[n-1].u===T.x.u)&&!(T.tipo==='presa'&&(V[T.preso.k]<3||D.some(d=>/^(perde_tempo|subisce)$/.test(d.k)))))TM=T}
  if(TM){const E=TM.tipo==='matto'?null:spiega(TM),o={MN:nomeM(RL[0]),MN2:nomeM(TM.x)};f.perche=TM.tipo==='matto'&&TM.n===1?scrivi('r_minaccia_matto',{...o,fine:fineM(TM.x)},w):E?scrivi('r_minaccia',{...o,...tutta(E)},w):'';if(f.perche){f.difetto='r_colpo';f.minaccia=TM;f.vizio=({forchetta:'forchetta',infilata:'linea',inchiodatura:'linea',scoperta:'scoperta',deviazione:'sovraccarico',difensore:'sguarnita'})[TM.tipo]||(TM.tipo==='matto'?'matto':'attacco');return}}
  C.sort((a,b)=>b.v-a.v);const dico=c=>{if(c.t==='q'){st.chiavi['q'+c.d.k]=n;return scrivi('q_'+c.d.k,slotDifetto(c.d,mo),w)}const z=scopo(c.z.k==='caccia'&&STOP.test(N.v)?{...c.z,k:'caccia_e'}:c.z,!w,c.y.k,[inf(c.y).split(' ')[0]]);return z?scrivi(c.t==='rr'?'r_ripresa':'r_scopo',{M:inf(c.y),MN:nomeM(c.y),c:mo.a,stm:comeSta(v0,v1,!w),...z},w):''};
  const e=esito(v0,v1,w);let k=0;for(const c of C){const t=dico(c);if(!t)continue;if(!k){f.perche=t;f.difetto=c.t==='q'?c.d.k:'r_'+c.z.k;if(c.t==='q'&&VDIF[c.d.k])f.vizio=VDIF[c.d.k];k++;if(c.v<6.2&&C.length>1&&forse(.35))continue;break}if(c.t!==C[0].t||c.t==='q'&&c.d.k!==C[0].d.k)f.perche+=' '+t;break}
  if(e&&(!f.perche||forse(opp?.25:.4)))f.coda=scrivi(e,{},w);
  if(!f.perche){const c=contrasto(n,N,w);if(c){f.perche=c.t;f.difetto='ct_'+c.k;f.vizio=({arrocco:'re',re:'re',sviluppo:'sviluppo',deboli:'pedoni'})[c.k]||'posizione'}}
  if(!f.perche&&RL[0]){const y=RL[0],Z=tuttiScopi(q,y.u,n+1,{ris:N.ris.split(' ').slice(1).join(' ')}).filter(z=>!SOLO_CODA.has(z.k)&&!/^poi_|^di_pass|^scacco$|^guarda$|^respira$|^sviluppo$|^prende$|^scappa$|^centralizza$|^spazio$|^catena$|^tranquilla$/.test(z.k)&&z.v>=4.6&&!(y.c&&NOCATT.test(z.k)));for(const z of Z){const t=dico({t:'r',z,y});if(t){f.perche=t;f.difetto='r_'+z.k;break}}}
  if(!f.perche&&RL[0]&&(!f.coda||opp)){f.difetto='r_mossa';const x=scrivi('r_mossa',{M:inf(RL[0]),MN:nomeM(RL[0]),stm:comeSta(v0,v1,!w)},w);if(f.coda){f.perche=f.coda;f.coda=x}else f.perche=x}
  if(!f.perche&&f.coda){f.perche=f.coda;f.coda='';f.vago=true}}
// ---------- la mossa normale: le frasi dedicate
const GENERICI=new Set(['sviluppo_n','sviluppo_b','centro','centro_risp','sostegno','pedone','tranquilla','indietro','re_muove','re_finale','torre_semi','scacco','esce_re','esce_copre','riprende','propone_cambio','cambio_donne','scambio_pedoni','obbligata','prepara_fianchetto','fianchetto','bordo','passato','raddoppia','rottura','arrocco_tardi','unica','unica_testa','scappa','scappa_e_poi','gratis','guadagna','mangia_meno','torre_aperta','annunciata','accetta','donna_presto','presa_scacco','riprende_piu','riprende_meno','riprende_ancora','esegue','al_varco','scacco_scoperto','torna','simmetria','gambetto','avvelenato','sacrifica','sacrifica_conto','sacrifica_q','qualita']);
// il pezzo appena spostato resta dov'è senza perdersi? Si guarda la risposta del motore, e poi che cosa succede davvero in partita
function regge(n,mo,N){if(mo.k==='p')return false;const q=pp[n+1],w=mo.w,R=N.ris&&!q.fine?O.colpo(q.fen,N.ris.split(' '),prec(n+1)):null;if(R&&R.preso&&R.preso.c0===mo.a&&R.net>=1)return false;for(let i=n+1,c=mo.a;i<Math.min(n+4,mosse.length);i++){const u=mosse[i];if(pp[i].w===w){if(u.slice(0,2)===c)return true}else if(u.slice(2,4)===c)return !(M.guadagno(pp[i].fen,u)>=80)}return true}
function temi(n,N,mo){const p=pp[n],q=pp[n+1],w=p.w,pr=n?note[n-1]:null,um=n?mosse[n-1]:'',o=[],s={A:np(mo.k,w),K:nudo(mo.k),c:mo.a},T=x=>np(x.k,!w,x.c),piu=(k,v,x={})=>o.push([k,v,{...s,...x}]),e=mo.e;
  const donne=q.b.some(z=>low(z)==='q'),pezzi=O.pezziSu(q.b);
  if(nomi[n]&&n>0&&![1,2,3].some(d=>nomi[n+d]))piu('apertura',9.5,{nome:nomi[n].replace(/'/g,'’'),la:/^Due/.test(nomi[n])?null:(/^(Partita|Difesa|Spagnola|Siciliana|Francese|Caro|Scandinava|Pirc|Benoni)/.test(nomi[n])?'la ':/^[AEIOU]/.test(nomi[n])?'l’':'il ')+nomi[n].replace(/'/g,'’')});
  if(e.arr){const re=O.reDi(q.b,!w),alt=O.arroccato(q.b,!w)&&mosse.slice(0,n).some((_,i)=>pp[i].w!==w&&/^O-O/.test(pp[i+1].san));if(alt&&((re&7)>4)!==(e.arr==='corto'))piu('arrocchi_opposti',9.4);piu(n>26?'arrocco_tardi':e.arr==='lungo'?'arrocco_lungo':'arrocco',9,{lato:e.arr})}
  if(e.pr)piu('promuove',10,{X:UNA[e.pr]});if(p.leg.length===1)piu('obbligata',7.6,mo.k==='k'?{}:{c:null});
  const rip=um&&um.slice(2,4)===mo.a&&n>0&&mo.c&&O.mossa(pp[n-1],um).c,morto=!!mo.c&&!rip&&!!mo.offre&&V[mo.k]>V[mo.c]&&mo.presa0.some(z=>z.w===w&&z.c===mo.da)&&!p.leg.some(g=>g.u!==mosse[n]&&g.u.slice(0,2)===mo.da&&!O.mossa(p,g.u).offre),bers=mo.c?{T:np(mo.c,!w,mo.a),X:nudo(mo.c)}:{};
  if(pr&&STOP.test(pr.v)&&pr.r===mosse[n]&&!rip){if(mo.c&&mo.guad>=80)piu(sentito(n-1,mo.a)?'punisce_detto':'punisce',9.2,bers);else if(!mo.c&&!e.arr&&!p.sc&&p.leg.length>1)piu('punisce_quieta',8.2,{dolori:st.val[n+1]!=null&&st.val[n+1]*(w?1:-1)>=30?uno(['sono dolori','la minaccia è seria']):null})}
  const perso=(st.val[n+1]??0)*(w?1:-1)<-45;if(pr&&mo.c&&um.slice(2,4)===mo.a&&(pr.v==='geniale'||perso&&O.mossa(pp[n-1],um).offre&&!O.mossa(pp[n-1],um).c&&/migliore|ottima/.test(pr.v)))piu('accetta',9.6);
  const fa=facc(mo.k,mo.c,mo.a,e.arr,e.sc),mm=st.minaccia[n-2],si=ic(mo.a);
  if(mm&&mm.v>0&&mm.u===mosse[n]&&!p.sc&&!MALE.test(N.v)&&(mo.c?mo.guad>=80:e.sc||mo.minacce.length)&&sentito(n-2,mo.a))piu('esegue',9.25,{fa});
  if(morto)piu('disperato',8.95,bers);
  if(mo.k==='p'&&mo.c==='p'&&!p.b[si])piu('al_varco',9,{t:mo.a[0]+mo.da[1]});
  if(q.sc&&!q.fine){const R=O.reDi(q.b,!w),ch=O.guardano(q.b,R,w);if(ch.length>1)piu('scacco_doppio',9.1,{z:nc(ch.find(x=>x!==si))});else if(ch[0]!==si)piu('scacco_scoperto',8.75,{D:np(low(q.b[ch[0]]),w,nc(ch[0]))})}
  // si poteva riprendere, ma prima c'è una mossa in mezzo
  if(!p.sc&&um&&n>0&&O.mossa(pp[n-1],um).c&&um.slice(2,4)!==mo.a&&/migliore|ottima|geniale/.test(N.v)&&(e.sc||mo.c)&&p.leg.some(z=>z.u.slice(2,4)===um.slice(2,4)&&M.guadagno(p.fen,z.u)>=80))piu('intermezzo',8.3,{z:um.slice(2,4),fa,MN:nomeMo(mo,n)});
  // contrattacco: un proprio pezzo resta in pericolo, ma se ne attacca uno che vale almeno altrettanto
  if(!mo.c&&!e.sc&&BENE.test(N.v)&&mo.lascia&&V[mo.lascia.k]>=3&&mo.presa0.some(z=>z.w===w&&z.c===mo.lascia.c)&&mo.minacce[0]&&V[mo.minacce[0].k]>=V[mo.lascia.k])piu('contrattacco',8.5,{T:np(mo.lascia.k,w,mo.lascia.c),U:T(mo.minacce[0])});
  if(!mo.c&&!p.sc&&n<34&&/eccellente|migliore|libro/.test(N.v)){const x=mo.offre&&mo.k==='p'?mo.a:mo.lascia&&mo.lascia.k==='p'&&!mo.presa0.some(z=>z.w===w&&z.c===mo.lascia.c)?mo.lascia.c:null;if(x&&!mo.minacce.length){const y=N.ris&&O.linea(q.fen,[N.ris.split(' ')[0]])[0];piu(y&&y.c&&y.v===x?'gambetto':'avvelenato',n<16?6.4:5.7,{t:x})}}
  if(n>1&&mosse[n-2]===mo.a+mo.da&&!mo.c&&!mo.scappa&&!p.sc&&mo.k!=='k')piu('torna',6.7);
  if(!w&&n<10&&!mo.c&&um&&mo.da[0]===um[0]&&mo.a[0]===um[2]&&+mo.da[1]===9-um[1]&&+mo.a[1]===9-um[3]&&mosse.slice(0,n-1).every((u,i,L)=>i%2||L[i+1]&&L[i+1][0]===u[0]&&L[i+1][2]===u[2]&&+L[i+1][1]===9-u[1]&&+L[i+1][3]===9-u[3]))piu('simmetria',n>2?6.9:5.6);
  if(p.sc){if(mo.k==='k')piu('esce_re',7);else if(mo.c)piu('esce_prende',7.8,bers);else piu('esce_copre',7.4)}
  if(mo.c){if(mo.c==='q'&&mo.k==='q')piu('cambio_donne',rip?7.4:e.sc?8.4:7.9);if(rip){let i=n;while(i>0&&mosse[i-1].slice(2,4)===mo.a&&O.mossa(pp[i-1],mosse[i-1]).c)i--;const z=saldo(pp[i].b,q.b,w);const segue=N.ris&&O.linea(q.fen,[N.ris.split(' ')[0]])[0],ancora=!!(segue&&segue.c&&segue.a===mo.a);piu(ancora&&z.v!==0?'riprende_ancora':z.v===0||!z.t?'riprende':z.v>0?'riprende_piu':'riprende_meno',e.sc?8.2:7.5,{netto:z.v<0?saldo(pp[i].b,q.b,!w).t:z.t})}else if(mo.k==='r'&&/[nb]/.test(mo.c)&&mo.guad<=-150&&BENE.test(N.v))piu('qualita',9,bers);else if(mo.guad<=-150&&/[nbrq]/.test(mo.k)&&BENE.test(N.v)&&!morto){const y=N.ris&&!q.fine?O.colpo(q.fen,N.ris.split(' ')):null;piu(y&&V[mo.c]-y.net>=0?'sacrifica_conto':'sacrifica',9,bers)}else if(mo.c==='p'&&/[nbrq]/.test(mo.k)&&mo.guad<0&&BENE.test(N.v)&&!morto)piu('sacrifica_ped',8.6,bers);else if(mo.guad>=80&&!mo.offre){const lib=!q.leg.some(z=>z.u.slice(2,4)===mo.a),dif=O.guardano(p.b,ic(mo.a),!w).length;const K_=N.ris&&!q.fine?O.colpo(q.fen,N.ris.split(' '),prec(n+1)):null,cade_=K_&&K_.preso&&K_.preso.c0===mo.a&&K_.net>V[mo.c]&&K_.i>0;if(cade_&&!e.sc)piu('presa_corta',8.1,{...bers,V:np(mo.k,w,mo.a),MN:nomeM(K_.x)});else piu(lib?'gratis':'guadagna',8,{...bers,ind:dif?null:'indifes',sol:dif?null:'sol',Tz:dif?null:bers.T})}else if(mo.guad>=80&&V[mo.k]<V[mo.c])piu('mangia_meno',7.9,{...bers,aff:perso?null:'un buon affare'});else if(mo.c==='p'&&mo.k==='p')piu('scambio_pedoni',6.6);else{const y=N.ris&&O.linea(q.fen,[N.ris.split(' ')[0]])[0];piu('propone_cambio',6.8,{...bers,X:mo.k===mo.c?null:bers.X,RI:y&&y.c&&y.a===mo.a&&y.k!=='k'?np(y.k,!w):null})}}
  if(!mo.c&&mo.offre&&mo.k!=='p'&&BENE.test(N.v)&&(N.ris||'').split(' ').length>1&&!p.sc){const y0=N.ris.split(' ')[0].replace(/[+#]/g,''),pr_=y0.includes('x')&&y0.endsWith(mo.a),K_=pr_&&!q.fine?O.colpo(q.fen,N.ris.split(' '),prec(n+1)):null;if(!pr_||!K_||K_.net<2)piu('sacrifica_q',8.4,{gu:pr_?null:''})}
  if(e.sc&&mo.c&&!rip)piu(mo.guad>=80?'presa_scacco':mo.guad<=-150&&/[nbrq]/.test(mo.k)?'paga':'scambio_scacco',8.15,{...bers,X:nudo(mo.c)});
  if(e.sc){if(mo.minacce[0]&&!mo.c)piu('scacco_minaccia',8.6,{T:T(mo.minacce[0])});else if(!mo.c)piu('scacco',7.7,{AN:pp.slice(Math.max(0,n-9),n+1).some((x,i,L)=>x.sc&&x.w!==w)?'Ancora':null})}
  if(!e.sc&&!mo.c){const m=mo.minacce;if(m.length>1&&m.slice(0,2).every(x=>V[x.k]>=3))piu('doppia',8.8,{T:T(m[0]),U:T(m[1])});else if(m.length&&mo.k==='p'&&m[0].k==='p')piu('rottura',6.3,{T:m[0].c});else if(m.length&&mo.k==='p')piu('caccia',7.2,{T:T(m[0])});else if(m.length)piu('minaccia',V[m[0].k]>1?7.6:6.2,{T:T(m[0])})}
  if(mo.scoperta&&mo.c&&mo.scoperta.k!=='k'&&V[mo.scoperta.k]>V[mo.k]&&BENE.test(N.v))piu('scoperta_c',9.4,{...bers,T:T(mo.scoperta),D:np(mo.scoperta.dietro.k,w,mo.scoperta.dietro.c)});
  if(mo.scoperta&&!mo.c&&mo.scoperta.k!=='k')piu('scoperta',7.9,{T:T(mo.scoperta),D:np(mo.scoperta.dietro.k,w,mo.scoperta.dietro.c)});
  if(mo.inchioda&&!mo.offre)piu('inchioda',7.8,{T:T(mo.inchioda),D:pez({...mo.inchioda.dietro,w:!w})});if(mo.infila&&!mo.offre&&!mo.c)piu('infila',8.1,{T:pez({...mo.infila,w:!w}),D:pez({...mo.infila.dietro,w:!w})});
  if(!mo.c&&!p.sc){if(mo.scappa)piu(regge(n,mo,N)?'scappa':'scappa_e_poi',7.1,{U:np(mo.scappa.dk,!w,mo.scappa.da)});else if(mo.protegge)piu(/[brq]/.test(mo.protegge.dk||'')&&O.tra&&O.tra(ic(mo.protegge.da),ic(mo.a),ic(mo.protegge.c))?'protegge_linea':'protegge',V[mo.protegge.k]>1?7.4:5.9,{T:np(mo.protegge.k,w,mo.protegge.c),U:np(mo.protegge.dk,!w,mo.protegge.da)})}
  if(!mo.c&&!e.arr){const k=mo.k,col='abcdefgh'.indexOf(mo.a[0]);
    if(k==='p'){if(e.centro&&n<14)piu(n%2&&n<8?'centro_risp':'centro',5.9);if(mo.passato&&pezzi<9)mo.riga>=5?piu('passato_vicino',8.1,{pas:mo.riga===6?'un passo':num(7-mo.riga)+' passi',q:num(7-mo.riga),...(mo.riga===6?{q:null}:{})}):piu('passato',6.4);if(mo.finestra&&n>14)piu('finestra',6.1);if(mo.casaA&&n<30)piu('prepara_fianchetto',6.2);
      if(mo.offreP)piu('rottura',5.6,{T:mo.offreP});if((mo.a[0]==='c'||mo.a[0]==='d'||mo.a[0]==='e')&&!e.centro&&n<20)piu('sostegno',4.3);piu('pedone',2.6)}
    if(k==='n'&&e.svil)piu(mo.bordo?'bordo':'sviluppo_n',mo.bordo?6:4.6);if(k==='b'&&e.svil&&!mo.fianchetto)piu('sviluppo_b',4.6);if(k==='b'&&mo.fianchetto&&n<24)piu('fianchetto',6.4);
    if(k==='b'&&n<16){const f=w?'f7':'f2';if(q.b[ic(f)]===(w?'p':'P')&&O.guardano(q.b,ic(f),w).includes(ic(mo.a)))piu('f7',6.3,{f})}
    if(k==='n'&&mo.avamposto)piu('avamposto',7.1);if(k==='q'&&n<9)piu('donna_presto',5.6);
    if(k==='r'){if(mo.settima&&pezzi<11)piu('settima',7.2);if(mo.raddoppia)piu('raddoppia',7);if(mo.aperta)piu('torre_aperta',6.5);else if(mo.semi)piu('torre_semi',5)}
    if(k==='k'&&!p.sc)piu(!donne||pezzi<5?'re_finale':'re_muove',!donne||pezzi<5?4.6:3.2);
    if(mo.guarda.length&&k!=='p'&&k!=='k')piu('guarda',5,{T:T(mo.guarda[0])});if(mo.indietro&&!mo.scappa)piu('indietro',3.6);if(k!=='p'&&k!=='k')piu('tranquilla',3)}
  // le prese che sembrano gratis: quella appena offerta all'altro, e quella a cui si è resistito
  if((st.nEsche||0)<4&&!q.fine){const vecchia=n&&note[n-1]?(note[n-1].tn||[]).filter(z=>z.u!==mosse[n]):[];
    if(!MALE.test(N.v)&&N.tn)for(const z of N.tn){const v0=p.sc?null:M.foto(O.volta(p.fen)),gia=v0&&v0.leg.some(y=>y.u===z.u&&M.guadagno(v0.fen,y.u)>=80);if(gia)continue;const E=esca(q,z);if(E){o.push(['esca',E.matto?8.9:V[E.v]>=3?8.5:7.9,{E}]);break}}
    if(BENE.test(N.v)&&!p.sc)for(const z of vecchia){if(st.chiavi['e'+z.u]!=null)continue;const E=esca(p,z);if(E&&(E.matto||V[E.v]>=3||mia(w)||me==='0')){o.push(['resiste',E.matto?8.4:V[E.v]>=3?8.1:7.3,{E}]);break}}}
  const dec=decisa(n);for(const x of o){const k=x[0];
    if(k==='protegge'||k==='protegge_linea')x[1]=V[mo.protegge.k]>1?8.3:7;else if(/^scappa/.test(k))x[1]=V[mo.k]>1?8.2:6.6;else if(k==='guarda')x[1]=2.4;else if(k==='avvelenato')x[1]=dec?0:4.9;
    else if(k==='esca')x[1]=dec&&!x[2].E.matto?0:x[2].E.matto?8:V[x[2].E.v]>=3?7.6:6.3;else if(k==='resiste'&&dec&&!x[2].E.matto)x[1]=0;else if(k==='gambetto'&&dec)x[1]=0;
    else if(dec&&/^(sviluppo_|centro|bordo|f7|fianchetto|prepara_fianchetto|donna_presto|sostegno|simmetria|torre_semi|finestra|arrocco_tardi)/.test(k)&&!e.arr)x[1]-=1.7;
    else if(/^sacrifica/.test(k)&&(()=>{const s=w?1:-1,a=st.val[n],b=st.val[n+1];return a!=null&&a*s<-85&&b*s<-85})())x[1]=0}
  if(!o.some(x=>x[1]>0))piu('tranquilla',1);return o.filter(x=>x[1]>0)}
// lo scopo in una frase: come testa o come coda
const CODA_D=new Set(['apre_colonna','semiapre','coppia','cede_coppia','si_raddoppia','si_isola','aggiusta','toglie_difensore','scopre_re','preme','semplifica','cambio_sotto','nasce_passato','sviluppo_finito','avanti_sviluppo','collega','schioda','toglie_inchioda','batteria','nega_arrocco','toglie_arrocco','addio_arrocco','isola','verso_centro','scacco_unico','di_passaggio']);
function dedicata(z,w,mo){if(z.k==='apre_due'&&mo.k!=='p')return'';const k=z.k==='apre_colonna'&&!(z.T)?'d_apre_colonna_v':'d_'+z.k;return FRASI[k]?scrivi(k,{A:np(mo.k,w),K:nudo(mo.k),c:mo.a,...slotScopo(z,w)},w):''}
function testaScopo(z,z2,w,mo,N){const b={A:np(mo.k,w),K:nudo(mo.k),c:mo.a},p=mo.k==='p';if(z2&&(FRASI['d_'+z.k]?forse(.6):true)){const a=scopo(z,w,mo.k),c=scopo(z2,w,mo.k);if(a&&c&&!(/,/.test(a.inf)&&/,/.test(c.inf))){const[x,y]=/,/.test(a.inf)?[c,a]:[a,c];const t=scrivi(p?'s2p':'s2',{...b,...x,inf2:y.inf,ing2:y.ing,lui2:y.lui,fa2:y.fa},w);if(t){z2.usato=true;return t}}}
  if(FRASI['d_'+z.k]&&(!SCOPI[COD[z.k]?COD[z.k](z):z.k]||forse(.45))){const t=dedicata(z,w,mo);if(t)return t}const a=scopo(z,w,mo.k);if(!a)return dedicata(z,w,mo);const buona=BENE.test(N.v)&&forse(.22);return scrivi((p?'s1p':'s1')+(buona?'b':''),{...b,...a},w,/,/.test(a.inf))}
const NUDI=new Set(['tranquilla','pedone','indietro','re_muove','unica','sviluppo_n','sviluppo_b','torna','esce_copre','sacrifica','sacrifica_q','avvelenato']);
function codaScopo(z,w,mo,testa,nuda){if(CODA_D.has(z.k)){const t=dedicata(z,w,mo);if(t)return t}if(/^poi_/.test(z.k)&&z.x){if(z.k==='poi_arrocco'&&n0<0)return'';st.annunci.push({u:z.x.u,n:st.n,w});return scrivi('poi',{M:inf(z.x),MN:nomeM(z.x)},w)}const a=scopo(z,w,mo.k);if(!a)return'';return scrivi(st.forzata?'coda_f':nuda&&!SOLO_CODA.has(z.k)?'motivo':/[<$]S|</.test(testa)?'coda_s':'coda',{K:nudo(kd(mo)),c:mo.a,...a},w)}
let n0=0;
function mattoFinale(q){const Q=O.disegno(q,{a:mosse[mosse.length-1].slice(2,4)}),c=O.comeMatto(q),w=q.w,t=[];if(FRASI['mt_'+Q])t.push(scrivi('mt_'+Q,{Q:c.sostegno?pez(c.sostegno):null},!w));if(!t[0]&&c.sostegno)t.push(scrivi('mt_appoggiata',{Q:pez(c.sostegno),K:nudo(c.chi[0].k),Kn:{g:fem(c.chi[0].k),t:NOME[c.chi[0].k]}},!w));if((!t[0]||/^(appoggiata|)$/.test(Q))&&c.guardie.length===1)t.push(scrivi('mt_guardie',{Q:pez(c.guardie[0])},!w));else if(!t[0]&&c.guardie.length===2)t.push(scrivi('mt_guardie2',{Q:pez(c.guardie[0]),U:pez(c.guardie[1])},!w));if(!t.filter(Boolean).length)t.push(scrivi('mt_solo',{},!w));return t.filter(Boolean).join(' ')}
// ---------- il commento di una mossa
function commenta(n,N,v0,v1){usate.t++;note[n]=N;segnaVal(n,v0,v1);st.n=n;preparaSemi();const p=pp[n],q=pp[n+1],w=p.w,tu=mia(w),mo=O.mossa(p,mosse[n]),pr=n?note[n-1]:null,male=MALE.test(N.v),MI=st.minaccia[n]=minacciaDi(n,N),prM=st.minaccia[n-1];let t=[],f=null,tema='',concreto=true;
  const dopoErr=pr&&STOP.test(pr.v),b={A:np(mo.k,w),K:nudo(mo.k),c:mo.a};
  if(q.fine==='matto')t=[mo.e.pr?scrivi('matto_pr',{...b,X:UNA[mo.e.pr]},w):scrivi('matto',b,w),mattoFinale(q)];
  else{
    const SV=!male||N.sv?svista(n,N,mo,v0,v1):null;if(SV){const x=errore(n,{...N,v:'errore'},v0,v1);if(x.perche||x.occ){f=x;f.lieve=true;f.netP=Math.max(f.netP||0,SV.net)}}
    if(male&&!f){f=errore(n,N,v0,v1);F.push(f);const pesa=N.v!=='impre'||f.netP>=1||f.occ;if(!tu&&me!=='0'&&!pesa)f=null}
    if(f){tema='err';const sm=w?1:-1,pr0=f.lieve?(!tu&&me!=='0'?scrivi('regalo_lui',{},w):scrivi(v1*sm>=60?'regalo_su':v1*sm<=-60?'regalo_giu':'impre',{},w)):f.persa&&tu&&!f.netP&&(f.occ||!f.perche)?scrivi('occasione_persa',{},w):N.v==='impre'?(f.occ||f.netP>=1?(forse(.35)?scrivi('impre',{},w):''):scrivi('impre',{},w)):!mia(w)&&f.occ&&(dopoErr||f.persa)?scrivi('occasione_persa_lui',{},w):dopoErr&&tu&&f.occ&&pr.r?'':scrivi(N.v==='grave'?(tu||me==='0'?'grave':f.netP>=2||f.occ?'grave_opp':'passo_opp'):f.occ?'':(tu||me==='0'?'errore':f.netP>=2?'grave_opp':'passo_opp'),{},w);
      t=[f.esca||pr0,f.perche||f.occ,f.coda,tu||me==='0'||N.v!=='impre'&&(forse(.55)||!f.perche&&!f.occ)?f.meglio:''];
      if((tu||me==='0')&&!f.lieve){const k=f.vizio,serio=N.v!=='impre'||f.netP>=3,uguali=st.vizi.filter(x=>x.k===k&&x.w===w);if(serio)st.vizi.push({k,n,w});if(N.v!=='impre'&&k!=='posizione'){if(uguali.length===1&&forse(.8))t.push(scrivi('ripete2',{vizio:VIZI[k].t,prima:1+(uguali[0].n>>1)},w));else if(uguali.length>=2&&!st.chiavi['r3'+k]){st.chiavi['r3'+k]=1;t.push(scrivi('ripete3',{vizio:VIZI[k].t},w))}}}}
    if(f){const lung=()=>t.filter(Boolean).join(' ').split(' ').length;for(const i of[2,4,0])if(lung()>44&&t[i]&&(t[1]||i>1))t[i]='';if(t[3]&&lung()>(N.v==='impre'?34:46)&&t[3].split(' ').length>11&&N.b){const x=O.linea(p.fen,[N.s])[0];if(x)t[3]=scrivi(!tu&&me!=='0'?'meglio_opp':'meglio',{M:inf(x),MN:nomeM(x),perche:''},w)}if(t[3]&&lung()>(N.v==='impre'?38:52)&&t[1])t[3]=''}
    if(f&&!t.filter(Boolean).length)f=null;
    if(!f){[t,tema,concreto]=normale(n,N,mo,MI,prM,v0,v1);
      if(tu&&N.v==='migliore'&&(pr&&STOP.test(pr.v)&&!(mo.c&&V[mo.c]>V[mo.k])||/^(c_|resiste)/.test(tema))&&n-(st.bravo||-9)>9&&forse(.5)&&t.join(' ').split(' ').length<20){st.bravo=n;t.push(scrivi('bravo',{},w))}}}
  // il matto che c'era: si dice sempre, anche se la partita è vinta lo stesso
  if(!q.fine&&!f&&N.b!==mosse[n]&&N.seq){const B=O.colpo(p.fen,N.seq.split(' '),prec(n));if(B&&B.tipo==='matto'&&B.n<=2){const K=N.ris?O.colpo(q.fen,N.ris.split(' '),prec(n+1)):null;if(B.n===1)t.push(scrivi(tu||me==='0'?'matto_subito':'matto_subito_lui',{fine:fineM(B.x)},w));else if(tu&&v1!=null&&Math.abs(v1)<100)t.push(scrivi('matto_due',{MN:nomeM(B.x)},w))}}
  t=t.filter(Boolean);let out=t.join(' ');
  if(q.fine&&q.fine!=='matto')out+=' '+scrivi('patta',{motivo:({stallo:'stallo: nessuna mossa e nessuno scacco',materiale:'mancanza di pezzi per dare matto',ripetizione:'ripetizione della stessa posizione',cinquanta:'la regola delle cinquanta mosse'})[q.fine]},w);
  segnaColpo(n,N,f);
  if(!q.fine){const R0=st.semi.find(z=>z.m===n);if(R0&&(!st.scene[R0.n]||!R0.s||(st.scene[R0.n].x||'').includes(R0.s.slice(0,24)))&&out.split(' ').length<40&&(f||/^(c_|unica)/.test(tema))){const x=scrivi('torna_'+R0.t,{n:1+(R0.n>>1),T:R0.T&&pez(R0.T)},w);if(x)out+=' '+x}}
  if(!q.fine)out+=filo(n,N,v0,v1,mo,f,tema,out,concreto);
  out=out.replace(/\s+/g,' ').trim();detti.push(out);st.dett[n]={tema,f,concreto,forza:f?9:st.forza||0,parti:t.slice(),seme:st.semi.some(z=>z.n===n)};return out}
// un pezzo regalato che la bilancia quasi non sente, perché la partita è già decisa
const svista=(n,N,mo,v0,v1)=>{if(N.sv)return{net:N.sv};const z=N.v==='libro'?null:O.svista(pp[n],pp[n+1],mosse[n],N,prec(n),v0,v1);return z&&!z.poco?z:null};
// le occasioni tattiche di chi impara: quante ne ha avute, quante ne ha viste
function segnaColpo(n,N,f){if(me==='0'||!mia(pp[n].w)||!N.seq)return;const p=pp[n];if(N.sb&&N.b!==mosse[n]&&STOP.test(N.v)&&perchePresa(p.fen,N.b,N.sb)){st.colpi.push({n,visto:false});return}const R=O.colpo(p.fen,N.seq.split(' '),prec(n));if(!R)return;const um=prec(n),rip=um&&um.c&&R.x.a===um.a;if(R.tipo==='matto'?R.n>4:R.net<2||/^(scambi|scacco|attacco_lento|posizione|perpetuo)$/.test(R.tipo)||R.tipo==='presa'&&rip)return;const visto=mosse[n]===N.b||!MALE.test(N.v);if(!visto&&!STOP.test(N.v)&&!(f&&f.occasione))return;st.colpi.push({n,visto})}
const spiegabile=R=>R.passi&&R.passi.length>0&&R.passi[0].i===0&&(R.passi[0].ev.some(e=>CONTANO.includes(e.t)||e.t==='sacrificio')||R.x.sc);
// quali temi possono aprire la frase: se la mossa prende, dà scacco o para uno scacco, prima si dice quello
const TESTA_C=/^(presa_corta|gratis|guadagna|mangia_meno|punisce|punisce_detto|esegue|esce_prende|presa_scacco|scambio_scacco|paga|scoperta_c|al_varco|promuove|accetta|intermezzo|riprende|riprende_piu|riprende_meno|riprende_ancora|propone_cambio|scambio_pedoni|cambio_donne|sacrifica|sacrifica_conto|qualita|disperato|c_\w+|apertura|simmetria)$/,TESTA_S=/^(cambio_donne|scacco|scacco_doppio|scacco_scoperto|scacco_minaccia|presa_scacco|scambio_scacco|paga|esegue|c_\w+|esce_\w+|arrocc\w+|promuove|Stoglie_arrocco|Sscacco_unico|obbligata|apertura)$/,TESTA_P=/^(esce_\w+|obbligata|presa_scacco|scambio_scacco|paga|mangia_meno|riprende\w*|cambio_donne|c_\w+|promuove|disperato|punisce|punisce_detto|al_varco|accetta|sacrifica\w*|gratis|guadagna|scacco_\w+|presa_corta)$/;
// il piano: la mossa che verrebbe dopo, se ha un motivo che si può dire
const PIANI=/^(minaccia|minaccia_due|caccia|rottura|inchioda|infila|offre_donne|offre_cambio|avamposto|torre_aperta|raddoppia|settima|nasce_passato|batteria|blocca|contende|fianchetto|verso_re|minaccia_matto1)$/;
function piano(n,N,mo){const q=pp[n+1],w=pp[n].w;if(!N.mi||q.sc||q.fine||N.mg>=9000)return null;const f=O.volta(q.fen),x=O.linea(f,[N.mi.split(' ')[0]])[0];if(!x||x.arr||x.c||x.sc||x.pr||st.chiavi['idea'+x.u]!=null&&n-st.chiavi['idea'+x.u]<9)return null;
  const Z=tuttiScopi(M.foto(f),x.u,n+2,{}).filter(z=>PIANI.test(z.k)&&z.v>=5.4&&!(z.k==='rottura'&&n>30));if(!Z[0])return null;const prima=pp[n].leg.some(g=>g.u===x.u),aiuta=x.da===mo.a||!prima||O.guardano(q.b,ic(x.a),w).includes(ic(mo.a));return{x,z:Z[0],aiuta,v:Math.min(6.9,Z[0].v*.5+(aiuta?3:1.4))}}
function dicePiano(I,w,mo,testa){const a=scopo(I.z,w,I.x.k);if(!a)return'';const s=scrivi(testa?(mo.k==='p'?'s_ideap':'s_idea'):I.aiuta?'idea':'idea_poi',{A:np(mo.k,w),K:nudo(mo.k),c:mo.a,MN2:nomeM(I.x),inf2:a.inf,ing2:a.ing},w);if(s){st.chiavi['idea'+I.x.u]=st.n;st.annunci.push({u:I.x.u,n:st.n,w})}return s}
// perché proprio questa mossa: un pezzo da togliere dal tiro, uno da difendere, un lavoro da fare
function ragione(mo,S,w,testa,rip,N,n){if(mo.c){if(rip)return scrivi('perche_riprende',{},w);if(mo.guad<80&&V[mo.c]>=3&&Math.abs(V[mo.c]-V[mo.k])<2)return scrivi('perche_cambio',{},w);if(mo.guad>=80&&V[mo.c]>=3)return scrivi('perche_presa',{netto:UNA[mo.c]},w)}
  const buoni=S.filter(z=>!SOLO_CODA.has(z.k)&&!/^(poi_.*|prende|scappa|protegge|scacco|sviluppo|centro|di_passaggio)$/.test(z.k)&&!(mo.c&&NOCATT.test(z.k)));
  if(!mo.c&&mo.scappa){const U=np(mo.scappa.dk,!w,mo.scappa.da),z=buoni.find(z=>z.v>=5&&!(z.T&&z.T.c===mo.scappa.da)),a=z&&scopo(z,w,mo.k),x=a?scrivi('perche_scappa_e',{...a,K:nudo(mo.k),U},w):'';return x||scrivi('perche_scappa',{K:nudo(mo.k),U},w)}
  if(!mo.c&&mo.protegge)return scrivi('perche_protegge',{K:nudo(mo.k),T:np(mo.protegge.k,w,mo.protegge.c),U:np(mo.protegge.dk,!w,mo.protegge.da)},w);
  const z=buoni.find(z=>z.v>=(mo.c?5.8:4.9));return z?codaScopo(z,w,mo,testa,!(mo.c&&mo.guad>=80)):''}
function normale(n,N,mo,MI,prM,v0,v1,gioco){const p=pp[n],q=pp[n+1],w=p.w,b={A:np(mo.k,w),K:nudo(mo.k),c:mo.a},t=[],forte=(N.v==='ottima'||N.v==='geniale')&&p.leg.length>1;let tema='',conc=true;st.forza=0;
  const S=tuttiScopi(p,mosse[n],n,{mi:N.mi,ris:N.ris,rip:n>0&&mosse[n-1].slice(2,4)===mo.a&&!!O.mossa(pp[n-1],mosse[n-1]).c}),rip=n>0&&mosse[n-1].slice(2,4)===mo.a&&!!mo.c&&!!O.mossa(pp[n-1],mosse[n-1]).c,ann=st.annunci.find(a=>a.w===w&&a.u===mosse[n]&&n-a.n<=8&&n>a.n&&sentito(a.n,mo.a));
  if(!gioco){const x=seguito(n,mo);if(x&&!S.some(z=>z.x&&z.x.u===x.u)){S.push({k:x.da===mo.a?'di_passaggio':'seguito',v:x.da===mo.a?5.1:5.7,x,w});S.sort((a,b)=>b.v-a.v)}}
  // la mossa migliore vince qualcosa: si racconta come
  let vince=null,presaE=null;if(/migliore|ottima|geniale|libro/.test(N.v)&&N.seq&&!q.fine){const R=O.colpo(p.fen,N.seq.split(' '),prec(n));if(R&&R.x.u===mosse[n]){const s=w?1:-1,mat0=O.mat(p.b)*s,ev=v1!=null?cp(v1)*s:null;if(R.tipo==='matto'&&R.n>1&&R.n<=6)vince=R;else if(R.tipo==='presa'&&R.dopo&&R.dopo.i===0&&R.net>=2)presaE=R;else if(R.tipo!=='matto'&&R.net>=2&&(R.i===0||spiegabile(R)&&R.L.slice(0,R.i).every((l,i)=>i%2||l.sc||l.c||l.pr))&&!/^(presa|posizione|scambi|attacco_lento|scacco|perpetuo)$/.test(R.tipo)&&(ev==null||ev>=45*(mat0+R.net)-120))vince=R}}
  // sotto matto: qualunque cosa faccia in più, non cambia niente
  const matto_=N.ris&&!q.fine&&v1!=null&&v1*(w?1:-1)<=-100?(R=>R&&R.tipo==='matto'&&R.n<=5?R:null)(O.colpo(q.fen,N.ris.split(' '),prec(n+1))):null;
  // la mossa pareva buona anche al calcolo, e invece dopo c'è un matto: si dice subito
  if(!q.fine&&N.ris&&v0!=null&&v1!=null&&(v0-v1)*(w?1:-1)>18){const R=O.colpo(q.fen,N.ris.split(' '),prec(n+1));if(R&&R.tipo==='matto'&&R.n<=6){st.forza=9;return[[scrivi(R.n===1?'svelata1':'svelata',{Fa:Frase(facc(mo.k,mo.c,mo.a,mo.e.arr,mo.e.sc)),n:num(R.n)},w)],'svelata',true]}}
  const parata=prM&&prM.v>0&&/^(matto1|matto|forchetta|colpo)$/.test(prM.tipo)&&(/^matto/.test(prM.tipo)||(prM.R.i<=0||prM.R.tipo==='promozione')&&!(mo.c&&mo.guad>=80))&&!q.sc&&(()=>{if(N.ris&&!q.fine){const K=O.colpo(q.fen,N.ris.split(' '),prec(n+1));if(K&&K.tipo==='matto')return false}const y=q.leg.find(z=>z.u===prM.u);if(prM.tipo==='matto1')return!O.matto1(q.fen);if(/forchetta|colpo/.test(prM.tipo)&&N.ris&&!q.fine){const R2=O.colpo(q.fen,N.ris.split(' '),prec(n+1));if(R2&&(R2.tipo==='matto'||R2.net-(mo.c?V[mo.c]:0)>=1))return false}if(!y)return true;return(N.ris||'').split(' ')[0].replace(/[+#]/g,'')!==prM.san.replace(/[+#]/g,'')})();
  const fdet=st.dett[n-1]&&st.dett[n-1].f,giaDetto=!!(vince&&fdet&&fdet.colpito&&fdet.perche&&note[n-1].r===mosse[n]&&sentito(n-1));
  let testa='',usato=null;const gia=c=>!!c&&c!==mo.a&&t.join(' ').includes(c);
  st.forzata=false;if(forte){tema='unica';st.forza=9;const fa=facc(mo.k,mo.c,mo.a,mo.e.arr,mo.e.sc);if(N.v==='geniale'){testa=scrivi('geniale',{...b,fa},w)}else testa=scrivi('unica_testa',{fa,...b},w);t.push(testa);
    if(giaDetto){t[0]=scrivi('colpo_arriva',{...b,MN:nomeMo(mo,n),fa},w);const R=vince,x=R.tipo!=='matto'&&!R.i?principale(R):'';if(x&&forse(.5))t.push(Frase(x)+'.');return[t,'c_'+R.tipo,true]}if(vince)t.push(raccontaColpo(vince,w,mo,true));else if(presaE&&aggiunta(presaE)){t.push(aggiunta(presaE));return[t,tema,true]}else if(parata)t.push(scrivi('unica_minaccia',{minaccia:nomeMin(prM)},w));else{const c=ragione(mo,S,w,testa,rip,N,n);if(c)t.push(c);else if(mo.c&&mo.guad>=80)return[t,tema,true]}
    if(t.filter(Boolean).length<2){t[0]=scrivi('unica',{fa,...b},w);conc=false}return[t,tema,conc]}
  // ---------- che cosa dire per primo
  const T=temi(n,N,mo).map(([k,v,s])=>({k,v,s})),pen=(k,v)=>st.chiavi[k]!=null?Math.max(0,1.5-(n-st.chiavi[k])*.12)*(v>=7?.2:1):0,I=!mo.c&&!mo.e.arr&&!p.sc?piano(n,N,mo):null;
  let H=[...T.map(x=>({...x,p:x.v-pen(x.k,x.v)+rnd()*.2})),...(mo.c?[]:S.filter(z=>!SOLO_CODA.has(z.k)&&!T.some(x=>x.k===z.k)&&!/^(prende|sviluppo|centro|scacco|minaccia_due|fa_posto)$/.test(z.k)).map(z=>({z,k:'S'+z.k,p:z.v-pen('S'+z.k,z.v)+rnd()*.2+(z.v>=5?.2:0)})))];
  if(vince)H.push({k:'c_'+vince.tipo,p:9.1,vince});
  if(MI&&MI.v>0&&!vince&&!(p.leg.length===1&&MI.tipo==='altro'))H.push({k:'m_'+MI.tipo,p:MI.v+rnd()*.2,MI});
  if(ann)H.push({k:'annunciata',s:b,p:6.9});if(I&&I.aiuta&&!matto_)H.push({k:'idea',p:I.v+rnd()*.2,I});
  const ok=k=>(!mo.c||TESTA_C.test(k))&&(!mo.e.sc||!!mo.c||TESTA_S.test(k))&&(!p.sc||TESTA_P.test(k)),Hb=H.filter(h=>ok(h.k)&&!(h.k==='punisce_quieta'&&!S.some(z=>z.v>=4.8&&!SOLO_CODA.has(z.k)&&!/^(prende|scacco|sviluppo|scappa)$/.test(z.k))&&!I));if(Hb.length)H=Hb;H.sort((x,y)=>y.p-x.p);
  // con lo scacco parato, il lavoro in più della stessa mossa
  const doppioLavoro=p.sc&&!mo.c&&!matto_?S.find(z=>!SOLO_CODA.has(z.k)&&z.v>=5.4&&!/^(prende|scacco|sviluppo|scappa|centralizza|respira|arrocco|apre|apre_due)$/.test(z.k)):null;
  for(const h of H){let s='';if(h.vince){s=h.vince.tipo==='gia_sotto'&&mo.k==='q'&&mo.c==='q'&&h.vince.preso?scrivi('cambio_e_poi',{c:mo.a,V:np(h.vince.preso.k,!w,h.vince.preso.c0)},w):giaDetto?scrivi('colpo_arriva',{...b,MN:nomeMo(mo,n),fa:facc(mo.k,mo.c,mo.a,mo.e.arr,mo.e.sc)},w):raccontaColpo(h.vince,w,mo)}else if(h.MI)s=raccontaMinaccia(h.MI,w,mo);else if(h.I)s=dicePiano(h.I,w,mo,true);
    else if(h.z){const z2=S.find(z=>insieme(h.z,z)&&!SOLO_CODA.has(z.k)&&!/^(prende|scacco|sviluppo|di_passaggio)$/.test(z.k)&&z.v>=5&&SCOPI[COD[z.k]?COD[z.k](z):z.k]);s=testaScopo(h.z,z2&&forse(z2.v>=6?.8:z2.v>=5.4?.45:.2)?z2:null,w,mo,N);if(z2&&z2.usato)st.chiavi['S'+z2.k]=n;usato=h.z}
    else if(h.k==='esca'||h.k==='resiste'){if(gioco&&h.k==='esca')continue;s=diceEsca(h.k,h.s.E,h.k==='esca'?!w:w);if(s){st.nEsche=(st.nEsche||0)+1;st.chiavi['e'+h.s.E.t.u]=n}}
    else if(/^esce_(re|copre)$/.test(h.k)&&doppioLavoro){const a=scopo(doppioLavoro,w,mo.k);s=a?scrivi(h.k+'_e',{...h.s,...a,A:h.s.A,K:h.s.K,c:h.s.c},w):'';if(s)doppioLavoro.usato=true;else s=scrivi(h.k,h.s,w)}else s=scrivi(h.k,h.s,w);
    if(s&&/^riprende/.test(h.k)&&mo.e.sc&&!/scacco/.test(s))s=s.includes(' in '+mo.a)?s.replace(' in '+mo.a,' in '+mo.a+' con scacco'):s.replace(/\.$/,', con scacco.');
    if(s&&mo.c&&mo.e.sc&&!q.fine&&!/scacc|matto/i.test(s))s=s.includes(' in '+mo.a+'.')?s.replace(' in '+mo.a+'.',' in '+mo.a+', con scacco.'):s+' '+scrivi('anche_scacco',{},w);
    if(s){st.chiavi[h.k]=n;tema=h.k;testa=s;st.forza=h.p;break}}
  const corn=cornice;t.push(testa);if(/^c_matto$/.test(tema)&&vince){if(giaDetto)t.push(scrivi('c_mancano',{n:num(vince.n)},w));return[t,tema,true]}
  if(matto_&&!gioco&&!/matto/i.test(testa)){if(!(st.mattoD!=null&&n-st.mattoD<=4&&sentito(st.mattoD))){st.mattoD=n;t.push(scrivi(matto_.n===1?'ma_matto1':'ma_matto',{fine:fineM(matto_.ultima),n:num(matto_.n)},w))}return[t,tema,true]}
  if(presaE&&/^(gratis|guadagna|mangia_meno|presa_scacco|punisce|punisce_detto|esegue|propone_cambio|scambio_pedoni|riprende|esce_prende)$/.test(tema)){const a=aggiunta(presaE);if(a){t.push(a);return[t,tema,true]}}st.forzata=/^(obbligata|esce_re)$/.test(tema);let par=testa.split(' ').length;
  const gen=GENERICI.has(tema)||/^(apertura|arrocco|caccia|minaccia|guarda|f7|avamposto|settima|finestra|protegge|punisce|punisce_detto|punisce_quieta|inchioda|esce_prende|scoperta|scacco_minaccia|cambio_donne|arrocchi_opposti|promuove|scambio_scacco|disperato)$/.test(tema);
  // l'apertura ha un'idea da raccontare
  if(tema==='apertura'){const i=IDEE.find(([r])=>r.test(nomi[n]));if(i){const x=scegli('I'+i[0].source.slice(0,12),i[1],{},w);if(x){t.push(x.t);return[t,tema,true]}}}
  // ---------- che cosa aggiungere: prima la minaccia vera, poi la minaccia fermata, poi un secondo scopo se pesa, infine il piano
  if(!/^(m_|c_|minaccia|caccia|doppia)/.test(tema)&&par<22&&mo.minacce[0]&&V[mo.minacce[0].k]>=3&&!gia(mo.minacce[0].c)&&!(MI&&/^matto/.test(MI.tipo))&&(/^(riprende|scambio_pedoni|propone_cambio|gratis|guadagna|annunciata|arrocco)/.test(tema)||MI&&MI.x.da!==mo.a)){const T0=mo.minacce[0],K0=scudo(q,T0.c),c=scrivi(K0?'m_scudo':'m_diretta',{T:np(T0.k,!w,T0.c),K:nudo(mo.k),fine:K0?fineM(K0):null},w);if(c){t.push(c);return[t,tema,true]}}
  if(MI&&MI.v>=5.5&&!/^m_|^c_/.test(tema)&&!(tema==='obbligata'&&MI.tipo==='altro')&&par<25&&!gia(MI.T&&MI.T.c)&&!gia(MI.R.preso&&MI.R.preso.c0)&&!gia(MI.x.c?MI.x.a:'')){const c=raccontaMinaccia(MI,w,mo);if(c){t.push(c);st.chiavi['m_'+MI.tipo]=n;return[t,tema,true]}}
  const stessoPezzo=prM&&prM.R&&prM.R.preso&&(/^scappa/.test(tema)&&prM.R.preso.c0===mo.da||tema==='protegge');if(parata&&!stessoPezzo&&!(prM.tipo==='matto'&&(prM.n||9)>2&&!(prM.detta&&sentito(n-1)))&&n-(st.par??-9)>1&&par<22&&!/^m_|^c_/.test(tema)){const c=scrivi(/^matto/.test(prM.tipo)?'para_matto':prM.detta&&sentito(n-1)&&forse(.5)?'para':'para_x',{minaccia:nomeMin(prM)},w);if(c){st.par=n;t.push(c);return[t,tema,true]}}
  const eq={scoperta:'scopre_attacco',scoperta_c:'scopre_attacco',minaccia:'minaccia',caccia:'caccia',doppia:'minaccia_due',guarda:'guarda',inchioda:'inchioda',scappa:'scappa',scappa_e_poi:'scappa',protegge:'protegge',torre_aperta:'torre_aperta',torre_semi:'torre_semi',raddoppia:'raddoppia',settima:'settima',passato:'passato',passato_vicino:'passato',avamposto:'avamposto',finestra:'finestra',fianchetto:'fianchetto',rottura:'rottura',gratis:'prende',guadagna:'prende',mangia_meno:'prende',punisce:'prende',punisce_detto:'prende',f7:'f7',centro:'centro',centro_risp:'centro',arrocco:'arrocco',arrocco_lungo:'arrocco',arrocco_tardi:'arrocco',arrocchi_opposti:'arrocco',c_infilata:'infila',c_inchiodatura:'inchioda',c_forchetta:'minaccia_due',c_attacco:'minaccia',c_scacco_attacco:'minaccia',c_trappola:'minaccia',c_scoperta:'minaccia',c_difensore:'toglie_difensore',c_deviazione:'minaccia',c_matto_e:'minaccia',infila:'infila',scacco_minaccia:'minaccia',sostegno:'centro',sviluppo_n:'sviluppo',sviluppo_b:'sviluppo'}[tema]||(usato?usato.k:tema);
  const cand=S.filter(z=>z.k!==eq&&insieme({k:eq,T:usato&&usato.T||(eq==='minaccia'||eq==='caccia'?{c:(mo.minacce[0]||{}).c}:eq==='protegge'?{c:(mo.protegge||{}).c}:null)},z)&&!/^(prende|scacco|sviluppo|matto|minaccia_due)$/.test(z.k)&&!z.usato&&!/^poi_/.test(z.k)&&!gia(z.T&&z.T.c)&&!(tema==='contrattacco'&&z.k==='scappa')&&!(/^c_/.test(tema)&&/^(att|dif)$/.test(GRUPPO[z.k]||''))&&!(mo.c&&NOCATT.test(z.k))&&!(mo.e.pr&&/^(passato|apre|apre_due|respira|centralizza)$/.test(z.k)));
  const z=cand.find(z=>z.v>=(tema==='punisce_quieta'?4.8:mo.c?5.2:GENERICI.has(tema)?4.6:st.forza>=7.5?5.9:5.4)&&!(z.k==='scappa'&&(V[mo.k]<3||p.sc||/^c_/.test(tema)))&&!(z.k==='respira'&&!/^(tranquilla|sviluppo_|donna_presto|indietro)/.test(tema))&&!(z.k==='fa_posto'&&/fianchetto/.test(tema))&&!(mo.c&&V[mo.c]>=5&&/^(sviluppo_finito|avanti_sviluppo|fianchetto|apre|apre_due|respira|aggiusta|spazio|centro|centralizza|verso_centro)$/.test(z.k))),forte2=z&&z.v>=6.6,voglia=!z||S.some(z=>z.usato)?0:tema==='punisce_quieta'?1:tema==='obbligata'?(forte2?.6:.2):SOLO_CODA.has(z.k)?(par<16?.85:.35):forte2?(par<22?.95:.5):z.v>=5.6?(gen?(par<15?.8:.35):par<12?.45:.12):gen?(par<9?.6:par<13?.25:.05):.06;let detto2=false;
  if(z&&forse(voglia)){const c=codaScopo(z,w,mo,corn,NUDI.has(tema));if(c){t.push(c);st.chiavi['S'+z.k]=n;detto2=true}}
  conc=detto2||tema==='idea'||!GENERICI.has(tema)||/^(annunciata|scappa|scappa_e_poi|rottura|torre_aperta|fianchetto|gratis)$/.test(tema);
  if(I&&!detto2&&tema!=='idea'&&!(tema==='prepara_fianchetto'&&I.x.k==='b')&&par<17&&(tema==='punisce_quieta'||!conc?I.v>=4.2:I.aiuta&&I.v>=6&&st.forza<7&&forse(.5))&&!gia(I.x.a)){const c=dicePiano(I,w,mo,false);if(c){t.push(c);conc=true;return[t,tema,true]}}
  if(!conc){const y=S.find(z=>z.k==='poi_arrocco'||z.k==='poi_spinta'&&n>12);if(y&&!/^(riprende|obbligata)$/.test(tema)&&!decisa(n)&&forse(.45)){const c=codaScopo(y,w,mo,corn);if(c){t.push(c);conc=true}}}
  return[t,tema,conc]}
function raccontaColpo(R,w,mo,nuda){if(nuda){const E=spiega(R);if(E)return Frase(E.x)+'.'+(E.y?' '+Frase(E.y)+'.':'')}else{const E0=R.tipo==='matto'?forse(.8):R.i>0||!FRASI['c_'+R.tipo]||(R.passi[0]||{ev:[]}).ev.some(e=>e.t==='sacrificio')||forse(.5),e=E0&&espone(R,'c',w,{K:nudo(kd(mo)),c:mo.a});if(e)return e}const s={A:np(kd(mo),w),K:nudo(kd(mo)),c:mo.a,...slotColpo(R)};if(R.tipo==='matto'){s.n=num(R.n);s.fine=fineM(R.ultima);return scrivi(R.n===2?'c_matto2':'c_matto',s,w)}s.netto=saldo(R.L[0].p.b,R.L[R.L.length-1].d.b,w).t||null;let k=R.tipo;if(k==='scacco_attacco')k='attacco';if(k==='forchetta'&&s.reIn)k='forchetta_re';return scrivi('c_'+k,s,w)||scrivi('c_altro',s,w)}
function raccontaMinaccia(m,w,mo){const gia=[2,4].map(d=>st.minaccia[st.n-d]).filter(z=>z&&z!==m&&z.u===m.u&&(z.detta||z.taciuta));if(gia.length){m.taciuta=true;if(m.tipo!=='matto1'||gia.length>1||!forse(.5))return'';return scrivi('m_sempre',{fine:fineM(m.x),MN:nomeM(m.x)},w)}m.detta=true;verso(m.x);const b={A:np(kd(mo),w),K:nudo(kd(mo)),c:mo.a},x=m.x,s={...b,M:inf(x),MN:nomeM(x),fine:fineM(x),n:m.n&&num(m.n),z:x.a};if(m.tipo==='colpo'||m.tipo==='matto'||m.tipo==='forchetta'&&forse(.45)){const e=espone(m.R,'m',w,{K:nudo(kd(mo)),c:mo.a});if(e&&e.split(' ').length<=34){m.spiegata=true;return e}if(e){const G=m.R.tipo==='matto'?null:saldo(m.R.L[0].p.b,m.R.L[m.R.L.length-1].d.b,w);return scrivi(m.R.tipo==='matto'?'m_breve_matto':G&&G.v>=1&&G.t?'m_breve_g':'m_breve',{MN:nomeM(x),n:m.n&&num(m.n),G:G&&G.v>=1&&G.t||null},w)}}if(m.tipo==='forchetta')Object.assign(s,slotColpo(m.R),{c:mo.a});if(m.tipo==='presa'){s.T=pez({...m.T,w:!w});if(m.da){s.D=pez(m.da);return scrivi('m_presa_da',s,w)}return scrivi('m_presa',s,w)}if((m.tipo==='altro'||m.tipo==='colpo')&&x.c&&x.p&&M.guadagno(x.f,x.u)>=80){s.T=pez({k:x.c,c:x.v,w:!w});return scrivi('m_presa',s,w)}if(m.tipo==='altro'||m.tipo==='colpo'){s.netto=saldo(m.R.L[0].p.b,m.R.L[m.R.L.length-1].d.b,w).t||null;if(!s.netto||!x.c&&!x.sc)return''}return scrivi('m_'+(m.tipo==='colpo'?'altro':m.tipo)+(m.tipo==='forchetta'&&s.reIn?'_re':''),s,w)}
// ---------- il filo: una sola aggiunta, ogni tanto
function filo(n,N,v0,v1,mo,f,tema,out,conc){const p=pp[n],q=pp[n+1],w=p.w,par=out.split(' ').length,W=me==='0'?true:me==='w',c=conto(q.b,W),quieta=!q.leg.some(m=>m.c&&M.guadagno(q.fen,m.u)>=80),don=q.b.filter(z=>low(z)==='q').length,pzz=O.pezziSu(q.b);let ag='';const Z=semi&&semi[n],dec=decisa(n);
  if(Z&&!f&&par<27){ag=scrivi('seme_'+Z.t,{T:Z.T&&pez(Z.T),U:Z.U&&pez(Z.U),R:ilRe(Z.w)},w);if(ag){st.semi.push({n,...Z,s:ag});st.ult=n;return' '+ag}}
  if(v0!=null&&v1!=null&&f&&!f.coda&&n-st.svolta>12&&Math.sign(v0)!==Math.sign(v1)&&Math.abs(v0)>18&&Math.abs(v1)>30&&Math.abs(v1)<100&&par<44){st.svolta=n;const su=v1>0;ag=me!=='0'&&su===(me==='w')?scrivi('svolta_me',{},W):scrivi('svolta_lui',{chi:su?'il bianco':'il nero'},W)}
  else if(mo.c&&quieta&&(Math.abs(c.v-st.mat)>=3||c.v!==0&&Math.abs(c.v-st.mat)>=2&&Math.abs(c.v)<6||c.v===0&&Math.abs(st.mat)>=2)&&n-(st.mt??-9)>5&&!f&&!/^(accetta|riprende_piu|riprende_meno|riprende_ancora)$/.test(tema)&&par<22&&!(Math.abs(st.mat)>=9&&Math.sign(st.mat)===Math.sign(c.v))){const g=c.v;if(g===0)ag=scrivi('pari',{},W);else{const vW=(v1||0)*(W?1:-1);if(!/^c_|^accetta$/.test(tema)&&!(g<0&&vW>=99))ag=scrivi(g>0?(vW<-25?'sopra_ma':'sopra'):vW>25?'sotto_ma':'sotto',{netto:c.t,AS:mia(W)?'ti':me==='0'?(W?'al bianco':'al nero'):'gli'},W)}st.mat=c.v;st.mt=n}
  else if(!st.fin&&n>20&&(!don&&pzz<9||pzz<5)){st.fin=true;if(par<22)ag=scrivi(!don&&pp[Math.max(0,n-2)].b.some(z=>low(z)==='q')?'finale_donne':'finale',{},w)}
  else if(!st.medio&&n>9&&n<40&&mo.e.arr&&mosse.slice(0,n).some((_,i)=>pp[i].w!==w&&/^O-O/.test(pp[i+1].san))&&!O.casa(q.b,true).length&&!O.casa(q.b,false).length&&par<16&&!dec){st.medio=true;ag=scrivi('mediogioco',{},w)}
  else if(mo.c&&!f&&!dec&&par<15&&n-(st.vit??-9)>9){const y=vita(n,mo.a),T=np(mo.c,!w,mo.a);if(y.n===0&&/[nbrq]/.test(mo.c)&&n>16){st.vit=n;ag=scrivi('v_mai_mosso',{T:nudo(mo.c)},w)}else if(y.n>=5&&mo.c!=='k'){st.vit=n;ag=scrivi('v_viaggio',{T:nudo(mo.c),n:num(y.n)},w)}}
  if(!ag&&!f){const chi=w,fin1=O.pezziSu(q.b),suo=q.b.filter(z=>z&&bianco(z)!==chi&&low(z)!=='k').length;
    const pos=pp[n+1].fen.split(' ').slice(0,3).join(' ');if(n>6&&n-(st.rip??-20)>8&&pp.slice(0,n+1).some(x=>x.fen.split(' ').slice(0,3).join(' ')===pos)){st.rip=n;ag=scrivi('ripetizione',{},w)}
    else if(!q.sc&&!suo&&q.leg.length<=3&&fin1&&n-(st.sta??-20)>7&&par<24){st.sta=n;ag=scrivi('stallo',{nm:q.leg.length===1?'resta una sola mossa':'restano '+num(q.leg.length)+' mosse'},w)}
    else if(N.mg!=null&&N.mg<=-150&&N.mg>-3000&&!fin1&&(v1??0)*(w?1:-1)>25&&!st.zug&&!q.sc){st.zug=1;ag=scrivi('zugzwang',{},w)}
    else if(par<22&&n>24&&!st.tipoF){const c=O.conta(q.b),W0=c.w,B0=c.b,solo=x=>!x.p&&!x.n&&!x.b&&!x.r&&!x.q,k=solo(W0)||solo(B0)?(fin1&&(W0.q+B0.q+W0.r+B0.r)?'vince':''):!fin1?'pedoni':!W0.q&&!B0.q&&W0.r+B0.r>0&&!(W0.n+W0.b+B0.n+B0.b)&&W0.r<2&&B0.r<2&&W0.r&&B0.r?'torri':W0.q===1&&B0.q===1&&fin1===2?'donne':fin1===2&&!W0.q&&!B0.q&&!W0.r&&!B0.r?(W0.b&&B0.n||W0.n&&B0.b?'alfcav':'leggeri'):'';if(k&&quieta){st.tipoF=k;st.fin=true;const Y=k==='vince'?solo(B0):w;ag=scrivi('fin_'+k,{R:ilRe(!Y)},Y)}}
    else if(st.tipoF&&st.tipoF!=='pedoni'&&st.tipoF!=='vince'&&!fin1&&par<22&&quieta){st.tipoF='pedoni';ag=scrivi('fin_pedoni',{},w)}
    if(!ag&&n<16&&n>4&&mo.k==='p'&&!mo.c&&par<14&&!st.chiavi['tp'+w]&&[n-2,n-4].every(i=>i>=0&&low(pp[i].b[ic(mosse[i])]||'')==='p')&&O.casa(q.b,w).length>2){st.chiavi['tp'+w]=n;ag=scrivi('tre_pedoni',{},w)}}
  if(!ag&&(par<13||!conc&&par<18)&&!f&&n-st.ult>(conc?5:1)&&!/^(c_|m_|unica|punisce|esegue|svelata|gratis|guadagna|mangia_meno|scacco_|intermezzo|esca|resiste)/.test(tema)&&!q.sc&&!(futuro&&futuro[n+1]&&STOP.test(futuro[n+1].v))){const cs=O.casa(q.b,W);if(!st.casa&&!dec&&n>15&&n<30&&cs.length>1&&me!=='0'){st.casa=true;ag=scrivi('casa',{z:elenca(cs)},W)}
    else if(!st.reC&&!dec&&n>17&&n<34&&don&&pzz>8&&(()=>{const io=me==='0'?!w:W,k=O.reDi(q.b,io);return k===(io?60:4)&&!mosse.slice(0,n+1).some((u,i)=>pp[i].w===io&&/^O-O/.test(pp[i+1].san))})()){st.reC=true;const io=me==='0'?!w:W;ag=scrivi('re_centro',{R0:mia(io)?'il tuo re':'il re '+(io?'bianco':'nero')},io)}
    else if(!st.rich&&!q.fine&&!/^(c_|matto|unica|ottima)/.test(tema)&&v1!=null&&(W?v1:-v1)<-25&&F.some(f=>mia(f.w)&&f.netP>=3&&f.colpito&&f.colpito.preso&&n-f.n>7&&n-f.n<24)&&c.v<=-3){const f=F.find(f=>mia(f.w)&&f.netP>=3&&n-f.n>7&&n-f.n<24);st.rich=true;if(f)ag=scrivi('richiamo',{n:1+(f.n>>1),netto:c.t},W)}
    else if(!st.decisa&&v1!=null&&Math.abs(v1)>93&&Math.abs(v1)<99&&Math.abs(v0)>90&&n<pp.length-8){st.decisa=true;ag=scrivi(me==='0'?'decisa_altri':(v1>0)===W?'decisa_su':'decisa_giu',{},w)}
    else if(n>9&&!dec&&!q.sc&&quieta&&n-st.nOss>(conc?7:2)){const ridice={doppi:/fila|raddopp|stessa colonna|in colonna/,isolato:/isolat|senza (?:pedoni )?vicini|compagni/,passato:/passato|nessun pedone può|strada libera/,re_scoperto:/scoperto|scudo|riparo/,colonna_libera:/colonna/};const L=O.osserva(q,n).filter(z=>!(ridice[z.k]&&ridice[z.k].test(out))&&!st.oss[z.id]&&!(z.T&&out.includes(z.T.c))&&(z.v+rnd()*.8)>5);for(const z of L){const s={col:z.col,T:pez(z.T),B:pez(z.B),n:num(z.n),n2:num(z.n2),pzn:z.n===0?'nessun pezzo':z.n===1?'un pezzo':num(z.n)+' pezzi',Rk:ilRe(z.w)};if(z.k==='re_scoperto')s.n=z.n===2?'due':num(z.n);ag=scrivi('oss_'+z.k,s,z.w);if(ag){st.oss[z.id]=1;st.nOss=n;break}}}
    if(!ag&&!conc&&!dec&&n<27&&mo.k!=='p'&&mo.k!=='k'){const y=vita(n+1,mo.a);if(y.n>=4&&!st.chiavi['v'+y.da]){st.chiavi['v'+y.da]=n;ag=scrivi('v_volte',{K:nudo(mo.k),n:ord(y.n),m:num(y.n)},w)}}}
  if(!ag&&!f&&me!=='0'&&quieta&&!q.sc&&!dec&&n>=17&&n<70&&n-(st.punto??-30)>=18&&par<14&&v1!=null&&!/^(c_|m_|unica|punisce|esegue|svelata|gratis|guadagna|mangia_meno|scacco|riprende|propone|esca|resiste|minaccia|caccia|doppia|scappa|protegge)/.test(tema)&&!(futuro&&[1,2].some(i=>futuro[n+i]&&STOP.test(futuro[n+i].v)))){ag=punto(n,v1,W,q);if(ag){st.punto=n;st.ult=n;return' '+ag}}
  if(!ag)return'';st.ult=n;return' '+ag}
// chi sta meglio, perché, e quale pezzo si può migliorare: solo cose che si contano sulla scacchiera
function punto(n,v,W,q){const x=v*(W?1:-1),b=q.b,k=x>30?'meglio':x>=12?'poco_meglio':x>-12?'pari':x>-30?'poco_peggio':'peggio',c=conto(b,W),su=x>=12?1:x<=-12?-1:0,S0=O.struttura(b,W),S1=O.struttura(b,!W),R=[],A=O.assalto(b,!W).length,B=O.assalto(b,W).length,ca=O.casa(b,W).length,cb=O.casa(b,!W).length;
  if(c.v>0)R.push([1,3+c.v,scrivi('pu_su',{netto:c.t},W)]);else if(c.v<0)R.push([-1,3-c.v,scrivi('pu_giu',{netto:c.t},W)]);
  if(cb-ca>=2)R.push([1,2.6,scrivi('pu_sviluppo',{},W)]);else if(ca-cb>=2)R.push([-1,2.6,scrivi('pu_sviluppo_no',{},W)]);
  if(A-B>=2&&A>=3)R.push([-1,2.4,scrivi('pu_re_no',{n:num(A)},W)]);else if(B-A>=2&&B>=3)R.push([1,2.4,scrivi('pu_re',{n:num(B)},W)]);
  const d0=S0.isolati.length+S0.doppi.length,d1=S1.isolati.length+S1.doppi.length;if(d1-d0>=2)R.push([1,1.6,scrivi('pu_pedoni',{},W)]);else if(d0-d1>=2)R.push([-1,1.6,scrivi('pu_pedoni_no',{},W)]);
  const buone=R.filter(z=>z[2]&&(su?z[0]===su:true)).sort((a,b)=>b[1]-a[1]);if(!su&&c.v!==0)return'';if(su&&!buone.length&&Math.abs(x)>30)return'';
  // il pezzo messo peggio: quello che vede meno case, se ne vede poche davvero
  let P=null;for(let i=0;i<64;i++){const z=b[i],l=z&&low(z);if(!z||bianco(z)!==W||!/[nbr]/.test(l)||l==='r'&&n<30)continue;const m=O.tocca(b,i).filter(t=>!(b[t]&&bianco(b[t])===W)).length;if(m<=(l==='b'?3:l==='n'?2:3)&&(!P||m<P.m))P={m,k:l,c:nc(i)}}
  const t=[scrivi('pu_'+k,{},W),su&&buone[0]?buone[0][2]:!su&&P?scrivi('pu_pezzi_pari',{},W):'',P&&forse(.8)?scrivi('pu_pezzo',{T:np(P.k,W,P.c)},W):''].filter(Boolean);return t.length>(su?1:2)?t.join(' '):''}
const apri=(chi,col)=>{usate.t++;return scrivi('inizio',{gioca:me==='0'?'':`Giochi col ${me==='w'?'bianco':'nero'}${chi?' contro '+chi:''}.`},true)};
// che cosa ha di bello una mossa, in due parole
const BELLA={forchetta:'una forchetta',doppio:'un doppio attacco',scoperta:'un attacco di scoperta',scacco_doppio:'uno scacco doppio',infilata:'un’infilata',scopre:'un’infilata',inchiodatura:'un’inchiodatura che vince un pezzo',inchiodatura_rel:'un’inchiodatura che vince un pezzo',trappola:'un pezzo avversario finisce in trappola',deviazione:'un difensore portato via dal suo posto',sovraccarico:'un difensore con troppo lavoro',difensore:'via il difensore, e cade il resto',interferenza:'una linea chiusa al momento giusto',adescamento:'un’esca',raggi:'due pezzi in fila sulla stessa casa',matto_e:'due minacce in una',minaccia_matto:'una minaccia di matto che vince un pezzo',costringe:'uno scacco che costa un pezzo',frappone:'uno scacco che costa un pezzo',schioda:'un’inchiodatura sciolta al momento giusto',apre_linea:'una linea aperta al momento giusto',sgombero:'una casa liberata al momento giusto',promozione:'un pedone che non si ferma più'};
function piuBella(mie,V_){let b=null;for(const i of mie){const N=note[i],p=pp[i];if(!N||MALE.test(N.v)||p.leg.length<2||pp[i+1].fine)continue;const R=N.seq&&N.b===mosse[i]?O.colpo(p.fen,N.seq.split(' '),prec(i)):null,mo=O.mossa(p,mosse[i]),sac=R&&R.tipo!=='matto'&&eSac(R);let v=0,x='';
    if(R&&R.tipo==='matto'&&R.n>1&&R.n<6){v=7.2+R.n*.3;x='da lì il matto era forzato, in '+num(R.n)+' mosse'}
    else if(R&&R.net>=2&&BELLA[R.tipo]&&R.i<=2){v=7+(R.net>=5?.6:0)+(N.v==='ottima'?.8:0)+(sac?1.6:0)-R.i*.3;x=sac?'un sacrificio con i conti in ordine':BELLA[R.tipo]}
    else if(N.v==='geniale'){v=9;x='un sacrificio che funziona'}
    else if(N.v==='ottima'&&!(mo.c&&mo.guad>=80)&&!p.sc&&!(i&&mosse[i-1].slice(2,4)===mo.a)){v=5.6;x=V_(i)>25?'l’unica che teneva il vantaggio':V_(i)<-25?'l’unica che teneva viva la partita':'l’unica buona'}
    if(v&&decisa(i)&&!(R&&R.tipo==='matto'))v-=2.4;if(v>=5&&(!b||v>b.v))b={v,x,i}}return b}
function chiudi(val=[]){usate.t++;const W=me!=='b',s=W?1:-1,V_=i=>(val[i]??0)*s,Z=mosse.length,ult=pp[pp.length-1],mie=me==='0'?[]:mosse.map((_,i)=>i).filter(i=>mia(pp[i].w)),ko=F.filter(f=>me==='0'||mia(f.w)).sort((a,b)=>note[b.n].l-note[a.n].l),t=[];let lez=[];
  const vinta=me!=='0'&&(ult.fine==='matto'?!mia(ult.w):!ult.fine&&(ris==='1-0'||ris==='0-1')&&(ris==='1-0')===W),persa=me!=='0'&&!vinta&&(ult.fine==='matto'||!ult.fine&&(ris==='1-0'||ris==='0-1'));
  if(me==='0')t.push(scrivi('fine_altri',{},true));else if(vinta)t.push(scrivi('fine_vinta',{},W));else if(persa)t.push(scrivi('fine_persa',{},W));else if(ult.fine||ris==='½')t.push(scrivi('fine_patta',{},W));
  // come è andata: equilibrio lungo, una rimonta, una vittoria sfuggita
  const eq=val.findIndex((v,i)=>i>8&&Math.abs(v)>=35),peggio=mie.reduce((m,i)=>V_(i)<V_(m)?i:m,mie[0]||0),meglio=mie.reduce((m,i)=>V_(i)>V_(m)?i:m,mie[0]||0);
  if(vinta&&V_(peggio)<=-45)t.push(scrivi('rimonta',{n:1+(peggio>>1)},W));else if(me!=='0'&&!vinta&&V_(meglio)>=60)t.push(scrivi('sfumata',{n:1+(meglio>>1)},W));else if(eq>19)t.push(scrivi('equilibrio',{n:eq>>1},W));
  // il momento che ha deciso: l'ultima mossa dopo la quale non si è più tornati indietro
  const passo_=(chi,su)=>{for(let i=Z-1;i>3;i--){if(pp[i].w!==chi)continue;const a=V_(i)*su,b=V_(i+1)*su;if(a<30&&b>=30&&val.slice(i+1).every((_,k)=>V_(i+1+k)*su>=12))return i}return-1},iV=vinta?passo_(!W,1):-1,B=me!=='0'?piuBella(mie,V_):null,insieme_=B&&iV>=0&&B.i===iV+1&&STOP.test(note[iV].v);
  if(me!=='0'){const ar=mie.find(i=>/^O-O/.test(pp[i+1].san)),dieci=pp[Math.min(20,pp.length-1)];
    if(insieme_);else if(B){const l=O.linea(pp[B.i].fen,[pp[B.i+1].san])[0];t.push(scrivi('lode_colpo',{n:1+(B.i>>1),M:nomeM(l),x:B.x},W))}else if(!persa&&!ko.some(f=>STOP.test(f.v)))t.push(scrivi('lode_precisa',{},W));else if(pp.length>20&&!O.casa(dieci.b,W).length)t.push(scrivi('lode_sviluppo',{},W));else if(ar!=null&&ar<22)t.push(scrivi('lode_arrocco',{n:1+(ar>>1)},W))}
  if(me!=='0'&&st.colpi.length){const c=st.colpi,si=c.filter(x=>x.visto).length,scappata=ko.some(f=>f.vizio==='occasione'||f.v==='mancata'||f.persa&&STOP.test(f.v));if((c.length>1||!c[0].visto)&&!(si===c.length&&scappata))t.push(scrivi(c.length===1?'bilancio_uno':si===c.length?'bilancio_tutti':si?'bilancio':'bilancio_zero',{tot:num(c.length),si:si===1?'una':num(si),sim:si===1?'uno':num(si),pv:si===1?'visto':'visti',pt:si===1?'trovato':'trovati',vf:si===1?'vista':'viste',n:1+(c[0].n>>1)},W))}
  if(vinta){const i=iV;if(i>=0&&note[i]&&STOP.test(note[i].v)){const u=i+1<Z?mosse[i+1]:'',ok=u&&note[i+1]&&!MALE.test(note[i+1].v),l=ok?O.linea(pp[i+1].fen,[pp[i+2].san])[0]:null,mo=O.mossa(pp[i],mosse[i]);t.push(scrivi(l?insieme_?'decisiva_bella':'decisiva_lui':'decisiva_lui0',{n:1+(i>>1),K:nudo(mo.k),c:mo.a,MN:l&&nomeM(l),S:chi(!W),xf:insieme_?Frase(B.x):null},W))}}
  const spiegaKo=f=>{const g=errore(f.n,note[f.n],val[f.n],val[f.n+1]);return[g.perche||g.occ,g.meglio].filter(Boolean).join(' ')},gravi=ko.filter(f=>STOP.test(f.v)),iD=persa?passo_(W,-1):-1;
  const k=gravi.find(f=>f.n===iD)||gravi.find(f=>f.vizio!=='posizione')||gravi[0];
  if(k){t.push(scrivi(vinta?'costo_vinta':persa&&k.n===iD?'costo_decisa':'costo',{n:1+(k.n>>1),K:nudo(k.mo.k),c:k.mo.a,perche:spiegaKo(k)},k.w));
    const cn={},dv={};for(const f of ko)if(f.v!=='impre'||f.netP>=1){cn[f.vizio]=(cn[f.vizio]||0)+note[f.n].l+.2;(dv[f.vizio]=dv[f.vizio]||[]).push(1+(f.n>>1))}const vz=Object.keys(cn).filter(v=>v!=='posizione').sort((a,b)=>cn[b]-cn[a])[0]||k.vizio;if(me!=='0'){if((dv[vz]||[]).length>=2&&vz!=='posizione')t.push(scrivi('tornato',{v:num(dv[vz].length),dove:elenca(dv[vz].sort((a,b)=>a-b).map(String)),vizio:VIZI[vz].t},W));t.push(scrivi('abitudine',{x:VIZI[vz].x},W));lez=VIZI[vz].l;if((altre[vz]||0)>=2)t.push(scrivi('ancora',{},W))}}
  else if(persa&&ko[0]){const f=ko[0];t.push(scrivi('scivolata',{n:1+(f.n>>1),K:nudo(f.mo.k),c:f.mo.a,perche:spiegaKo(f)},f.w));t.push(scrivi('abitudine',{x:VIZI[f.vizio].x},W));lez=VIZI[f.vizio].l}
  if(me!=='0'){const m=Object.keys(altre).find(v=>altre[v]>=3&&v!=='posizione'&&VIZI[v]&&!ko.some(f=>f.vizio===v&&STOP.test(f.v)));if(m&&mie.length>14)t.push(scrivi('migliora',{vizio:VIZI[m].t},W))}
  return{t:t.filter(Boolean).join(' '),lez}}
// in partita: solo che cosa va storto, senza svelare la mossa giusta
const avverti=(n,N,v0,v1)=>{usate.t++;note[n]=N;segnaVal(n,v0,v1);const f=errore(n,N,v0,v1);let h='';if((!f.difetto&&f.vizio==='posizione'||f.difetto==='r_mossa'||f.vizio==='occasione'&&!f.perche)&&N.seq&&N.b!==mosse[n]){const p=pp[n],w=p.w,S=N.seq.split(' '),x=O.linea(p.fen,S.slice(0,1))[0],B=O.colpo(p.fen,S,prec(n));if(x&&B&&veroColpo(B))h=scrivi('avv_tattica',{},w);else if(x&&x.arr)h=scrivi('avv_arr',{},w);else if(x){const Z=tuttiScopi(p,x.u,n,{ris:S.slice(1).join(' ')}).filter(z=>!SOLO_CODA.has(z.k)&&FRASI['avv_'+(GRUPPO[z.k]||'')]&&z.v>=4.4).sort((a,b)=>b.v-a.v)[0];h=scrivi(Z?'avv_'+GRUPPO[Z.k]:x.c?'avv_prende':'avv_calma',{},w)}}const s=pp[n].w?1:-1;return[N.sv&&(v1*s>=60||v1*s<=-60)?scrivi(v1*s>=60?'regalo_su':'regalo_giu',{},pp[n].w):'',f.esca,f.perche,h].filter(Boolean).join(' ')};
const loda=(n,N,v0,v1)=>{usate.t++;note[n]=N;segnaVal(n,v0,v1);st.n=n;const p=pp[n],q=pp[n+1],mo=O.mossa(p,mosse[n]);if(q.fine)return'';const[x]=normale(n,N,mo,null,st.minaccia[n-1],v0,v1,true),t=x.filter(Boolean).join(' ').replace(/\s+/g,' ').trim();detti.push(t);return t};
// quale domanda fare per ogni genere di colpo
const GENERE={presa:'presa',forchetta:'forchetta',doppio:'forchetta',matto:'matto',matto_e:'matto',minaccia_matto:'matto',infilata:'linea',scopre:'linea',inchiodatura:'linea',inchiodatura_rel:'linea',scoperta:'scoperta',scacco_doppio:'scoperta',difensore:'difensore',deviazione:'sovraccarico',sovraccarico:'sovraccarico',due_compiti:'sovraccarico',interferenza:'difensore',trappola:'trappola',promozione:'promozione',scacco:'scacchi',scacco_attacco:'scacchi',gia_sotto:'scacchi',frappone:'scacchi',costringe:'scacchi',rinforzo:'scacchi'};
function segui(n,N,v0,v1){usate.t++;note[n]=N;segnaVal(n,v0,v1);st.n=n;const p=pp[n],q=pp[n+1],w=p.w,mo=O.mossa(p,mosse[n]),MI=st.minaccia[n]=minacciaDi(n,N),t=[];if(q.fine)return'';
  if(STOP.test(N.v)){const R=N.ris?O.colpo(q.fen,N.ris.split(' '),prec(n+1)):null;let k=!R||R.net<1&&R.tipo!=='matto'?'posizione':R.tipo!=='matto'&&(R.passi[0]||{ev:[]}).ev.some(e=>e.t==='sacrificio')?'sacrificio':GENERE[R.tipo]||'tattica';if(k==='scacchi'&&!R.x.sc)k='tattica';if(k==='posizione'&&N.ti&&N.r){const d=M.dopo(q.fen,N.r),T=d&&!d.sc&&!d.fine?O.colpo(O.volta(d.fen),N.ti.split(' ')):null;if(T&&(T.tipo==='matto'?T.n<=3:T.net>=2))k=({forchetta:'forchetta',trappola:'trappola',matto:'matto',scoperta:'scoperta',infilata:'linea',inchiodatura:'linea',deviazione:'sovraccarico',difensore:'difensore',promozione:'promozione'})[T.tipo]||'posizione'}t.push(scrivi(mo.c?'g_mossa_c':'g_mossa',{A:np(mo.k,w),K:nudo(mo.k),c:mo.a,T:mo.c?np(mo.c,!w,mo.a):null},w),scrivi('g_'+k,{},!w))}
  else{const[x,tema]=normale(n,N,mo,MI,st.minaccia[n-1],v0,v1,true);t.push(...x);if(q.sc);else if((N.tn||[]).some(z=>esca(q,z))&&n-(st.gEsca??-20)>5){st.gEsca=n;t.push(scrivi('g_esca',{},!w))}else if(MI&&MI.v>=5.5||/^(minaccia|doppia|caccia|scoperta|c_)/.test(tema))t.push(forse(.6)?scrivi('g_rispondi',{},!w):'');else if(t.join(' ').split(' ').length<16&&!mo.c&&!MI&&n-(st.gCalma??-20)>9&&v1!=null&&v1*(w?-1:1)>=-20&&Math.abs(v1)<85&&!(N.ris&&(()=>{const z=O.colpo(q.fen,N.ris.split(' '),prec(n+1));return z&&(z.tipo==='matto'||z.net>=1)})())&&forse(.5)){st.gCalma=n;t.push(scrivi('g_calma',{},!w))}}
  const out=t.filter(Boolean).join(' ').replace(/\s+/g,' ').trim();detti.push(out);return out}
// ---------- il ritmo: quanto pesa una mossa quando la partita scorre da sola. 0 si gioca e basta, 1 due parole, 2 normale, 3 importante, 4 decisiva
const LEGGERI=new Set(['riprende','riprende_ancora','obbligata','esce_re','esce_copre','tranquilla','pedone','sviluppo_n','sviluppo_b','centro','centro_risp','indietro','re_muove','re_finale','torna','scambio_pedoni','propone_cambio','guarda','sostegno','prepara_fianchetto','simmetria','torre_semi','bordo','passato','rottura','scacco','annunciata']);
// quanto conta la mossa n guardando solo il giudizio: serve anche per quelle che devono ancora arrivare
const svoltaA=n=>{const N=futuro&&futuro[n];if(!N||n>=mosse.length)return 0;const mio_=mia(pp[n].w)||me==='0';if(N.v==='geniale')return 4;if(N.v==='grave')return 4;if(N.v==='mancata')return mio_?4:3;if(N.v==='errore')return mio_?3.5:3;if(N.v==='ottima'&&pp[n].leg.length>1)return 3;return 0};
function peso(n){const N=note[n],d=st.dett[n]||{},p=pp[n],q=pp[n+1],w=p.w,tu=mia(w),f=d.f;if(q.fine)return 4;if(/^(grave|geniale|mancata)$/.test(N.v))return tu||me==='0'||N.v!=='mancata'?4:3;if(N.v==='errore')return 3;if(N.v==='ottima'&&p.leg.length>1)return 3;
  if(f)return f.lieve?(tu?2.5:2.2):f.occasione&&f.occasione.tipo==='matto'?3:f.netP>=2||f.occ&&tu?3:tu||me==='0'?2:1;if(d.seme)return 2.5;const MI=st.minaccia[n],t=d.tema||'',mo=O.mossa(p,mosse[n]),io=tu||me==='0';if(/matto/.test(detti[n]||''))return 3;if(MI&&MI.detta&&MI.v>=7.5)return 3;
  if(t==='obbligata'||t==='riprende')return MI&&MI.detta?2:0;const F=d.forza||0;if(mo.c&&!/^riprende/.test(t)&&mo.guad>=80)return V[mo.c]>=3?3:io?2:1.5;
  if(/^(c_|m_|esca|resiste|esegue|accetta|promuove|sacrifica|qualita|disperato|contrattacco|intermezzo|punisce|scacco_doppio)/.test(t))return 3;if(/^(apertura|arrocco|arrocco_lungo|arrocchi_opposti)$/.test(t))return 2;
  if(st.punto===n)return 2.6;if(F>=8)return io?2.5:2;if(F>=7)return 2;if(F>=6)return io?2:1.5;return d.concreto?(io?1.5:1):.5}
// la versione corta: la ragione prima di tutto, non il cappello
const corta=(n,t)=>{const d=st.dett[n],f=d&&d.f;if(f){const x=f.vago&&f.meglio||f.perche||f.occ||f.meglio;if(x){const y=frasi(x);return y.slice(0,y[1]&&(parole(y[0])<9||/due tempi|due mosse|passo più avanti|[Ss]i parte da|[Cc]ominci|^Prima |riprende\.$/.test(y[0])||/^(Poi|E poi|Dopo|A quel punto|Infine|E allora|Alla fine)(?![\p{L}])/u.test(y[1]))&&parole(y[0]+' '+y[1])<48?2:1).join(' ')}}const y=frasi(t),c=mosse[n].slice(2,4);return y[1]&&(d&&/^c_/.test(d.tema)&&parole(y[0])<13||/\?$/.test(y[0])||!y[0].includes(c)&&(y[1].includes(c)||parole(y[0])<4)&&parole(y[0]+y[1])<26)?y.slice(0,2).join(' '):y[0]};
const parole=t=>t?t.split(/\s+/).length:0,frasi=t=>(t.match(/[^.!?]+[.!?]+(?=\s|$)/g)||[t]).map(x=>x.trim());
// come si dice la mossa n mentre la partita scorre: testo (vuoto = si gioca e basta), silenzio prima, respiro dopo
const domanda=m=>{const F=futuro&&futuro[m],p=pp[m],q=pp[m+1];if(!F||!q)return'attesa_tuo';if(!MALE.test(F.v))return F.seq&&(()=>{const B=O.colpo(p.fen,F.seq.split(' '),prec(m));return B&&(B.tipo==='matto'||B.net>=2)})()?'attesa_occasione':'attesa_tuo';
  const mo=O.mossa(p,mosse[m]),R=F.ris&&!q.fine?O.colpo(q.fen,F.ris.split(' '),prec(m+1)):null,B=F.seq?O.colpo(p.fen,F.seq.split(' '),prec(m)):null,net=R?(R.tipo==='matto'?9:R.net-(mo.c?V[mo.c]:0)):0;if(B&&(B.tipo==='matto'||B.net>=2&&B.net>net))return'attesa_occasione';if(net>=2&&R.tipo!=='matto'&&R.preso){if(mo.c&&mo.guad>=80)return'attesa_gratis';if(R.preso.c0===mo.a)return'attesa_casa';if(mo.presa0.some(z=>z.w===p.w&&z.c===R.preso.c0))return'attesa_minaccia';if(O.guardano(p.b,ic(R.preso.c0),p.w).includes(ic(mo.da)))return'attesa_guardia'}return'attesa_errore'};
const mattoDopo=n=>{const N=note[n],q=pp[n+1];if(!N||!N.ris||q.fine||!mia(q.w))return false;const R=O.colpo(q.fen,N.ris.split(' '),prec(n+1));return!!R&&R.tipo==='matto'&&R.n===1};
const q0c=n=>pp[n+1].sc||!!O.mossa(pp[n],mosse[n]).c;
function scena(n){if(st.scene[n])return st.scene[n];const N=note[n],testo=detti[n]||'',P=peso(n),pr=st.scene[n-1]||{x:' ',p:2,zitte:0,fiato:0},w=pp[n].w,tu=mia(w),teo=n<16&&N.v==='libro',dopo=svoltaA(n+1),mio2=n+1<mosse.length&&mia(pp[n+1].w);
  // fiato: ogni mossa ne dà, ogni parola ne toglie. Chi ha parlato tanto poi tace sulle mosse ovvie
  let fiato=Math.min(26,Math.max(-22,pr.fiato+9)),x=testo,zitte=pr.zitte||0;const lim=(teo?3:2)+(/^(tranquilla|pedone|indietro|re_muove)$/.test((st.dett[n]||{}).tema)&&frasi(testo).length<2?2:0);
  if(P<1){if(zitte<lim&&(fiato<16||P<.5))x='';else x=parole(testo)<=14?testo:corta(n,testo)}
  else if(P<2){if(zitte<lim&&fiato<4)x='';else if(fiato<12||parole(testo)>20)x=corta(n,testo)}
  else if(P<3){if(fiato<-10&&zitte<1&&!tu&&me!=='0')x='';else if(fiato<0&&parole(testo)>18)x=corta(n,testo)}
  if(!x&&testo&&n===mosse.length-1)x=parole(testo)<=20?testo:corta(n,testo);
  // un silenzio prima della mossa che cambia la partita, e la domanda a chi guarda
  let attesa='';if(dopo>=3.5&&n-(st.attesa??-9)>=8&&n>5&&P<4&&(st.nAttese||0)<4){const F=futuro[n+1],k=me==='0'?'attesa_altri':mio2?domanda(n+1):'attesa_lui';usate.t++;attesa=scrivi(k,{},pp[n+1].w);if(attesa){st.attesa=n;st.nAttese=(st.nAttese||0)+1}}
  if(!attesa&&futuro&&mio2&&futuro[n+1]&&mattoDopo(n)&&n-(st.attesaM??-9)>3){usate.t++;attesa=scrivi('attesa_matto',{},pp[n+1].w);if(attesa){st.attesaM=n;x=frasi(x||'').filter(z=>!/matto|scacco/i.test(z)).join(' ')}}
  if(attesa&&!x&&testo&&n!==st.attesaM)x=corta(n,testo);
  const y=[x,attesa].filter(Boolean).join(' '),r={x:y,p:P,prima:pr.attesa?1700:P>=3.5?900:P>=3?350:0,dopo:attesa?0:P>=3.5?1200:P>=3?550:0,zitte:y?0:zitte+1,fiato:Math.max(-24,fiato-parole(y)),attesa:!!attesa};st.scene[n]=r;return r}
// ---------- in partita, quando chi gioca chiede aiuto. sans è la linea migliore da qui, in notazione
// un colpo vero: matto, o qualcosa che si guadagna e che si sa spiegare
const veroColpo=R=>!!R&&!!R.x&&(R.tipo==='matto'||R.net>=1&&!/^(posizione|attacco_lento|scambi|scacco|perpetuo)$/.test(R.tipo));
// il colpo è la ragione della mossa? Un pedone lontano no, e nemmeno un guadagno più piccolo del pezzo che intanto si salva
const ragioneColpo=(R,mo)=>veroColpo(R)&&(R.tipo==='matto'||!(R.net<2&&R.i>0)&&!(mo.scappa&&R.net<V[mo.k]));
// al varco il pedone preso non sta nella casa d'arrivo
const presaIn=(p,x)=>x.k==='p'&&!p.b[ic(x.a)]?x.a[0]+x.da[1]:x.a;
const eSac=R=>R.tipo!=='matto'&&((R.passi||[])[0]||{ev:[]}).ev.some(e=>e.t==='sacrificio');
// il primo indizio dice che cosa cercare e da quale pezzo partire, senza svelare la mossa
// il matto in una che l'altro minaccia, se la mossa giusta lo ferma; e la ripresa di un pezzo appena preso
const daFermare=(p,mo)=>{if(p.sc||mo.d.sc)return null;const m=O.matto1(O.volta(p.fen));return m&&!mo.d.fine&&!O.matto1(mo.d.fen)?m:null},eRipresa=(n,x)=>{const um=prec(n);return!!(um&&um.c&&x.c&&x.a===um.a&&V[x.c]-V[um.c]<2)};
function indizio(sans,o={}){usate.t++;const n=mosse.length,p=pp[n],w=p.w,x=O.linea(p.fen,sans.slice(0,1))[0];if(!x)return'';const R=O.colpo(p.fen,sans,prec(n)),P=pez({k:x.k,c:x.da,w}),mo=O.mossa(p,x.u),mm=!(R&&R.tipo==='matto')&&daFermare(p,mo);let t='';
  if(mm)t=scrivi('h_ferma_matto',{},w);else if(eRipresa(n,x)&&!(R&&(R.tipo==='matto'||R.net-V[prec(n).c]>=2)))t=scrivi('h_riprendi',{},w);
  else if(ragioneColpo(R,mo)){if(R.tipo==='matto')t=scrivi(R.n===1?'h_matto1':'h_matto',{n:num(R.n)},w);else if(R.tipo==='presa'&&R.i===0)t=scrivi(/inchiodato/.test(R.come||'')?'h_presa_finta':/trappola/.test(R.come||'')?'h_presa_trappola':/vale_meno/.test(R.come||'')?'h_presa_meno':/conta/.test(R.come||'')?'h_presa_conta':'g_presa',{},w);else{let g=eSac(R)?'sacrificio':GENERE[R.tipo];if(g==='scacchi'&&!R.x.sc)g='';t=scrivi(g?'g_'+g:/^attacco/.test(R.tipo)?'h_attacco':'h_tattica',{},w)}}
  else if(p.sc)t=scrivi('h_scacco',{},w);
  else{const Z=tuttiScopi(p,x.u,n,{ris:sans.slice(1).join(' ')}).filter(z=>!SOLO_CODA.has(z.k)&&FRASI['h_'+(GRUPPO[z.k]||'')]&&z.v>=4.4).sort((a,b)=>b.v-a.v),g=Z[0]&&GRUPPO[Z[0].k];t=x.arr?scrivi('h_arr',{},w):Z[0]&&Z[0].k==='schioda'?scrivi('h_schioda',{},w):Z[0]&&Z[0].k==='scopre_attacco'?scrivi('g_scoperta',{},w):g&&!(x.c&&!/^(sc|dif|mt)$/.test(g))?scrivi('h_'+g,{},w):scrivi(x.c?'h_prende':o.sola?'h_sola':'h_calma',{},w)}
  let z='';if(!x.arr)for(let i=0;i<5;i++){z=scrivi('h_guarda',{P},w);if(![/guarda/i,/pezzo/i,/comincia|parti/i].some(r=>r.test(t)&&r.test(z)))break}
  const out=[t,z].filter(Boolean).join(' ');detti.push(out);return out}
// la mossa è già scritta nel titolo: qui c'è il perché
function mostra(sans,o={}){usate.t++;const n=mosse.length,p=pp[n],w=p.w,x=O.linea(p.fen,sans.slice(0,1))[0];if(!x)return'';const R=O.colpo(p.fen,sans,prec(n)),mo=O.mossa(p,x.u),mm=!(R&&R.tipo==='matto')&&daFermare(p,mo);let t='';if(p.leg.length===1)t=scrivi('h_unica',{},w);
  else if(mm){const z=tuttiScopi(p,x.u,n,{ris:sans.slice(1).join(' ')}).filter(z=>!SOLO_CODA.has(z.k)&&z.v>=5.4&&!(x.c&&(z.k==='prende'||NOCATT.test(z.k))))[0],s=z&&scopo(z,w,x.k,null);t=scrivi(s?'h_para_matto_s':'h_para_matto',{fine:fineM(mm),fa:s&&s.fa},w)}
  else if(eRipresa(n,x)&&!(R&&(R.tipo==='matto'||R.net-V[prec(n).c]>=2)))t=scrivi('h_riprende',{c:x.a,K:nudo(x.k),con:con(x.k)},w);
  else if(ragioneColpo(R,mo)){if(R.tipo==='matto'&&R.n===1)t='È scacco matto.';else{const E=spiega(R),y=E&&E.y?' '+Frase(E.y)+'.':'';
      if(R.tipo==='matto')t=E?scrivi('h_matto_x',{n:num(R.n),X:E.x},w)+y:scrivi('h_matto_n',{n:num(R.n)},w);else if(E)t=(E.sac?scrivi('h_sac',{X:E.x},w):R.tipo==='presa'&&R.i===0&&x.c?scrivi('h_presa_x',{T:pez({k:x.c,c:presaIn(p,x),w:!w}),X:E.x},w):Frase(E.x)+'.')+y;
      if(!t||t.split(' ').length>60){const G=saldo(p.b,R.L[R.L.length-1].d.b,w);t=R.tipo==='matto'?scrivi('h_matto_n',{n:num(R.n)},w):G.v>=1&&G.t?scrivi('h_vince',{G:G.t},w):''}}}
  // un proprio pezzo resta sotto tiro, ma si attacca di più: è la prima cosa che chiede chi guarda
  if(!t&&!x.c&&!x.sc&&mo.minacce[0]){const T=mo.presa0.filter(z=>z.w===w&&z.c!==mo.da&&V[z.k]>=3&&mo.presa1.some(y=>y.c===z.c)).sort((a,b)=>V[b.k]-V[a.k])[0],U=mo.minacce[0];if(T&&V[U.k]>V[T.k])t=scrivi('h_contrattacco',{T:np(T.k,w,T.c),U:np(U.k,!w,U.c)},w)}
  if(!t){const L3=O.linea(p.fen,sans.slice(0,3))[2],Z0=tuttiScopi(p,x.u,n,{ris:sans.slice(1).join(' ')});if(L3&&!x.c&&!L3.c&&!L3.arr&&!L3.sc&&!L3.pr&&L3.k!=='k'&&L3.da!==x.a&&!p.leg.some(g=>g.u===L3.u))Z0.push({k:'seguito',v:5.2,x:L3,w});const Z=Z0.filter(z=>!SOLO_CODA.has(z.k)&&z.v>=4.4&&!(x.c&&(z.k==='prende'||NOCATT.test(z.k)))).sort((a,b)=>b.v-a.v),q=[],gr=new Set();for(const z of Z){if(gr.has(GRUPPO[z.k]||z.k))continue;const s=scopo(z,w,x.k,null);if(!s)continue;if(q[0]&&(s.inf.match(/[a-h][1-8]/g)||[]).some(c=>q[0].inf.includes(c)))continue;gr.add(GRUPPO[z.k]||z.k);q.push(s);if(q.length>1)break}
    const TP=x.c?pez({k:x.c,c:presaIn(p,x),w:!w}):null,vinta=x.c&&R&&R.tipo==='presa'&&R.net>=1;t=vinta?scrivi(q[0]?'h_presa_s':'h_presa_0',{T:TP,fa:q[0]&&q[0].fa},w):q.length&&x.c&&!p.sc?scrivi('h_cambio_s',{T:TP,fa:q[0].fa},w):q.length?scrivi(q[1]?'h_s2':'h_s',{ing:q[0].ing,fa:q[0].fa,...(q[1]?{fa2:q[1].fa,ing2:q[1].ing}:{})},w):p.sc?scrivi(x.c?'h_prende_sc':x.k==='k'?'h_re_sc':'h_copre_sc',{},w):x.c?scrivi('h_cambio',{T:TP},w):scrivi(o.sola?'h_sola_x':'h_solida',{},w)}
  detti.push(t);return t}
// che cosa succede se chi deve muovere non fa niente: la linea è quella dell'avversario, come se toccasse a lui
function pericolo(sans){usate.t++;const n=mosse.length,p=pp[n],w=!p.w,R=O.colpo(O.volta(p.fen),sans);if(!R||!R.x)return null;const x=R.x,b={M:inf(x),MN:nomeM(x),K:nudo(x.k),c:x.a,fine:fineM(x),n:R.n?num(R.n):null},da=(t,g)=>t?(detti.push(t),{x:t,u:x.u,matto:!!g}):null;
  if(R.tipo==='matto')return da(R.n===1?scrivi('mi_matto1',b,w):espone(R,'mi',w)||scrivi('m_matto',b,w),true);if(!veroColpo(R))return null;
  if(R.tipo==='presa'&&R.i===0){const V=pez({k:R.preso.k,c:R.preso.c0||R.preso.c,w:!w}),E=spiega(R),ovvio=R.come==='indifeso'&&O.V[R.preso.k]>=5&&O.V[x.k]<O.V[R.preso.k];return da(scrivi(E&&!ovvio?'mi_presa_x':'mi_presa',{...b,V,K1:con(x.k),X:E&&E.x},w)+(E&&E.y?' '+Frase(E.y)+'.':''))}
  const e=espone(R,'mi',w);if(e)return da(e);const G=saldo(p.b,R.L[R.L.length-1].d.b,w);return G.v>=1&&G.t?da(scrivi('mi_altro',{...b,G:G.t},w)):null}
// ogni funzione che parla mette da parte i suoi gesti: gestiDi(n) per la mossa n, gestiDi() per l'ultima cosa detta
st.gesti=st.gesti||[];const puliti=()=>{const v=new Set();return gesti.filter(z=>{const k=(z.s||'')+(z.casa||'')+(z.u||'')+z.re;if(v.has(k))return false;v.add(k);return true})},con_=(f,k)=>(...a)=>{gesti=[];const t=f(...a);st.ora=puliti();if(k)st.gesti[a[0]]=st.ora;return t},gestiDi=n=>(n==null?st.ora:st.gesti[n])||[];
return{commenta:con_(commenta,true),scena,peso,espone,avverti:con_(avverti),loda:con_(loda),indizio:con_(indizio),mostra:con_(mostra),pericolo:con_(pericolo),segui:con_(segui),gestiDi,apri,chiudi,errori:F,dett:st.dett,usate}}
