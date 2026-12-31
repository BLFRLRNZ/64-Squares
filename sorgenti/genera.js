// Crea problemi nuovi.   node sorgenti/genera.js STOCKFISH.js USCITA.txt SECONDI
// Partite fra motori distratti, a partire da un'apertura a caso: dove resta una sola mossa che vince, Stockfish ne verifica tutta la linea e il maestro ne riconosce il tema.
// STOCKFISH.js è quello di npm (stockfish-19-lite-single.js). Ogni riga di USCITA è un problema; poi li mette insieme problemi.js con «node sorgenti/raccogli.js»
const {spawn}=require('child_process'),fs=require('fs'),D=__dirname+'/',leggi=f=>fs.readFileSync(D+f,'utf8');
const {Motore,INIZIO,Occhio}=new Function(leggi('motore.js')+leggi('lezioni.js')+leggi('racconto.js')+';return{Motore,INIZIO,Occhio}')(),M=Motore(),O=Occhio(M);
const [,,SF,out,sec]=process.argv,fine=Date.now()+(+sec)*1000,AP=JSON.parse(leggi('../libro/aperture.json')).righe.split('\n');
let prima=[];const LINEE=AP.map(r=>{const[n,,m]=r.split('|');return prima=[...prima.slice(0,+n),...m.split(' ')]});
const p=spawn('node',[SF]);let buf='',cb;p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);cb&&cb(l)}});
const dico=x=>p.stdin.write(x+'\n');let mpv=0;
const sf=(fen,nodi,n)=>new Promise(r=>{const v=[];cb=l=>{const m=/ multipv (\d+) score (cp|mate) (-?\d+)(.*?) nodes .* pv (.+)$/.exec(l);if(m&&!/bound/.test(m[4])||m&&!v[m[1]-1])v[m[1]-1]={p:m[2]==='cp'?+m[3]:0,m:m[2]==='mate'?+m[3]:0,u:m[5].split(' ')[0],pv:m[5].split(' ')};if(l.startsWith('bestmove'))r(v.filter(Boolean))};if(mpv!==n)dico('setoption name MultiPV value '+(mpv=n));dico('position fen '+fen+'\ngo nodes '+nodi)});
const cp=l=>l.m?(l.m>0?2000:-2000):l.p,prob=l=>l.m?(l.m>0?1:-1):2/(1+Math.exp(-.00368*l.p))-1;
// una mossa sola: la seconda scelta non vince, o non dà matto
const unica=(a,b)=>!b||(a.m>0?!(b.m>0):prob(a)>.48&&prob(a)-prob(b)>.42&&prob(b)<.3);
const m0_=(p,a)=>{const m=p.leg.find(q=>q.u===a.u);return!a.m&&m&&m.c&&M.guadagno(p.fen,a.u)>=250};
async function linea(fen){const s=[];let f=fen,matto=0;for(let k=0;k<6;k++){const[a,b]=await sf(f,k?160000:260000,2);if(!a||!unica(a,b)||matto&&!(a.m>0))break;if(!k)matto=a.m>0?a.m:0;s.push(a.u);const d=M.dopo(f,a.u);if(!d)return null;if(d.fine){if(d.fine!=='matto')return null;return{s,matto,poi:[]}}
    const[r]=await sf(d.fen,120000,1);if(!r)break;const e=M.dopo(d.fen,r.u);if(!e||e.fine)break;s.push(r.u);f=e.fen}
  if(s.length%2===0)s.pop();if(!s.length||matto&&s.length<matto*2-1)return null;
  // come continua dopo la soluzione: serve a riconoscere il tema
  let g=fen;for(const u of s)g=M.dopo(g,u).fen;const[z]=await sf(g,60000,1);return{s,matto,poi:z?z.pv.slice(0,5):[]}}
const NOMI={forchetta:'forch',doppio:'forch',inchiodatura:'inch',inchiodatura_rel:'inch',inchiodato_fermo:'inch',infilata:'infi',raggi:'infi',scoperta:'scop',scacco_scoperta:'scop',scacco_doppio:'scop',deviazione:'devia',sovraccarico:'devia',difensore:'devia',interferenza:'devia',adescamento:'attira',costringe:'attira',sgombero:'sgom',apre_linea:'sgom',intermezzo:'inter',trappola:'trapp',promozione:'promo',sacrificio:'sacr'};
function temi(fen,s,matto,prec,poi){const t=[],L=[];let f=fen;for(const u of[...s,...poi]){const d=M.dopo(f,u);if(!d)break;L.push(d.san);f=d.fen;if(d.fine)break}if(!matto&&L.length%2===0)L.pop();if(matto)t.push('m'+matto);let R=null;try{R=O.colpo(fen,L,prec)}catch(e){}
  if(R){for(const x of R.tipi||[])if(NOMI[x]&&!t.includes(NOMI[x])&&(!matto||matto>1||/scoperta|doppio/.test(x)&&x!=='doppio'))t.push(NOMI[x]);if(R.passi&&R.passi.some(q=>q.ev.some(e=>e.t==='sacrificio'))&&!t.includes('sacr'))t.push('sacr');if(R.tipo==='presa'&&R.come==='indifeso')t.push('presa');if(R.tipo==='matto'&&/corridoio|affogato/.test(R.disegno))t.push(R.disegno==='affogato'?'affo':'corr')}
  if(!matto&&s.some((u,i)=>!(i%2)&&u.length>4)&&!t.includes('promo'))t.push('promo');if(M.foto(fen).b.filter(x=>x&&!/[pk]/i.test(x)).length<=4)t.push('finale');return{t,tipo:R&&R.tipo}}
(async()=>{const visti=new Set();let tot=0,part=0;while(Date.now()<fine){dico('ucinewgame');part++;let pos=M.foto(INIZIO),n=0,persa=0,ultimo=-9,trovati=0,prec=null;
  for(const s of LINEE[Math.random()*LINEE.length|0]){const m=pos.leg.find(m=>M.dopo(pos.fen,m.u).san.replace(/[+#]/g,'')===s.replace(/[+#]/g,''));if(!m)break;prec=m.u;pos=M.dopo(pos.fen,m.u);n++}
  while(n<130&&!pos.fine&&Date.now()<fine){const L=await sf(pos.fen,2500,9);if(!L.length)break;let u;const x=Math.random();
    if(x<.24&&L.length>3)u=L[1+Math.random()*(L.length-1)|0].u;else{const T=75,w=L.map(l=>Math.exp((cp(l)-cp(L[0]))/T)),S=w.reduce((a,b)=>a+b,0);let r=Math.random()*S,i=0;while((r-=w[i])>0&&i<w.length-1)i++;u=L[i].u}
    const era=pos,m=era.leg.find(q=>q.u===u);if(!m)break;pos=M.dopo(era.fen,u);n++;if(!pos||pos.fine)break;
    const[a,b]=await sf(pos.fen,12000,2);if(!a)break;persa=Math.abs(cp(a))>650?persa+1:0;if(persa>9)break;if(!unica(a,b)||pos.leg.length<5||n-ultimo<3||trovati>3)continue;
    if(m.c&&a.u.slice(2,4)===u.slice(2,4)&&!a.m)continue; // semplice ripresa
    if(m0_(pos,a)&&Math.random()<.88)continue; // un pezzo in presa: ne bastano pochi
    const k=pos.fen.split(' ').slice(0,2).join();if(visti.has(k))continue;const l=await linea(pos.fen);if(!l)continue;visti.add(k);const T=temi(pos.fen,l.s,l.matto,u,l.poi);
    // quanto deve cercare il motore, partendo da zero, per vederla
    let d=8.5;for(const[no,x]of[[60,2],[250,3],[1000,4],[4000,5.5],[16000,7]]){dico('ucinewgame');const[c]=await sf(pos.fen,no,1);if(c&&c.u===l.s[0]){d=x;break}}
    const mm=pos.leg.find(q=>q.u===l.s[0]),dd=M.dopo(pos.fen,l.s[0]),quieta=!mm.c&&!dd.sc,r=Math.max(450,Math.min(2400,Math.round((430+95*d+170*((l.s.length-1)/2)+(quieta?230:0)+(T.t.includes('sacr')?180:0)+Math.min(pos.leg.length,45)*4)/10)*10));
    trovati++;ultimo=n;tot++;fs.appendFileSync(out,JSON.stringify({f:pos.fen,p:u,s:l.s.join(' '),r,t:T.t,tipo:T.tipo})+'\n')}
}console.log(tot,'problemi in',part,'partite');p.kill();process.exit()})();
