// Le storie delle aperture, prima di farle sentire: le mosse devono essere legali, i segni | tanti quante le mosse, le domande avere una risposta che si può giocare.
//   node origini.js              controlla tutto
//   node origini.js evans        in più scrive la storia, con ogni mossa al posto del suo segno: si rilegge guardando la scacchiera
const fs=require('fs'),{ORIGINI,STUDIO,M,INIZIO}=new Function(['motore.js','lezioni.js','aperture.js','studio.js','studio2.js','origini.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8')).join('\n')+';return{ORIGINI,STUDIO,INIZIO,M:Motore()}')();
const[,,quale]=process.argv,no=[],uci=t=>t.match(/.{4}/g),num=i=>(1+(i>>1))+(i%2?'…':'.');
for(const s of ORIGINI){const male=t=>no.push(s.id+': '+t),mostra=quale&&s.id.includes(quale)?console.log:()=>{},gioca=(ms,che)=>{const pp=M.partita(INIZIO,ms);if(!pp||pp.length!==ms.length+1||pp.some((p,i)=>i&&!pp[i-1].leg.some(m=>m.u===ms[i-1])))male('una mossa non si può fare, in '+che);return pp};
  const U=uci(s.m),pp=gioca(U,'m'),st=STUDIO.find(x=>x.id===s.ap);if(!st){male('non c’è l’apertura '+s.ap);continue}
  mostra(`\n${s.t}, ${s.dove}. ${s.d}`);let p=0,chiesta=false,fin=null;
  // una domanda: la risposta giusta si gioca, e quelle sbagliate parlano di mosse o di case che esistono
  const domanda=(P,q,dove)=>{for(const u of q.ok)if(!P.leg.some(m=>m.u===u))male('la risposta non si può giocare: '+u+', '+dove);for(const k of Object.keys(q.no||{}).filter(Boolean).flatMap(k=>k.split(' ')))if(!P.leg.some(m=>k.length===2?m.u.startsWith(k):m.u===k))male('risposta a una mossa che non si può fare: '+k+', '+dove);
    mostra('   ? '+q.ok.map(u=>M.dopo(P.fen,u).san).join(' o '),Object.entries(q.no||{}).map(([k,t])=>`\n     ${k.length===4?M.dopo(P.fen,k).san:k||'altro'}: ${t}`).join(''))};
  for(const[k,t,o={}]of s.r){const seg=(t.match(/\|/g)||[]).length,dove='«'+t.slice(0,34)+'…»';if(!o.v&&k!==p+(chiesta?1:0))male(`comincia dalla mossa ${k}, ma si era alla ${p+(chiesta?1:0)}: ${dove}`);if(o.v&&k!==p+(chiesta?1:0))male('variante dal punto sbagliato: '+dove);chiesta=false;let M_=[];
    if(o.v){let f=(o.w?fin:pp[k]).fen;for(const u of o.v){const q=M.foto(f);if(!q.leg.some(m=>m.u===u)){male('variante impossibile: '+u+', '+dove);break}const d=M.dopo(f,u);d.u=u;M_.push(d);f=d.fen}fin=M_[M_.length-1]||fin;if(seg>o.v.length)male('troppi segni: '+dove);p=k}
    else{const n=o.a?o.a-k:seg;if(o.a&&seg)male('o i segni o a: '+dove);M_=Array.from({length:n},(_,i)=>pp[k+1+i]);p=k+n;if(M_.some(x=>!x)){male('più segni che mosse: '+dove);continue}const cs=t.length/13/Math.max(1,n);if(o.a&&cs<.45)male(`troppo in fretta, ${cs.toFixed(2)} secondi a mossa: ${dove}`)}
    let i=0;mostra(`[${num(k)}]`,o.a||o.v&&!seg?t+(M_.length?'  «'+M_.map(x=>x.san).join(' ')+'»':''):t.replace(/\|/g,()=>`{${M_[i++].san}}`));if(o.q){domanda(pp[p],o.q,dove);chiesta=true}}
  if(p!==U.length)male(`il racconto si ferma alla mossa ${p} su ${U.length}`);
  // la parte da giocare: un passo per ogni mossa di chi ascolta, più la fine
  const G=uci(s.gi.m),gp=gioca(G,'gi'),nero=st.c==='b',mie=G.map((u,i)=>[u,i]).filter(([,i])=>(i%2===1)===nero);if(s.gi.x.length!==mie.length+1)male(`passi ${s.gi.x.length-1}, mosse da giocare ${mie.length}`);mostra('--- da giocare, col '+(nero?'nero':'bianco'));
  mie.forEach(([u,i],n)=>{const[t,no_={}]=s.gi.x[n],seg=(t.match(/\|/g)||[]).length;if(seg!==(i?1:0))male('passo '+(n+1)+': segni '+seg);mostra(`[${num(i)}]`,t.replace('|',i?`{${gp[i].san}}`:''));domanda(gp[i],{ok:[u],no:no_},'passo '+(n+1))});mostra('   fine:',s.gi.x[mie.length]);
  if(typeof s.gi.x[mie.length]!=='string')male('manca la fine');for(const k of['chi','ruba','d','dove','fig','fonti'])if(!s[k])male('manca '+k)}
console.log(no.length?no.join('\n'):`${ORIGINI.length} storie, tutto a posto`);process.exitCode=no.length?1:0;
