// Prova l'arbitro delle partite a distanza per intero, qui: il database vero sta in memoria al posto di Supabase, e gli avvisi si raccolgono invece di spedirli.
//   npm i --no-save @electric-sql/pglite     (una volta sola; serve Node 22.18 o più recente)
//   node sorgenti/prove/server.mjs
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import{fileURLToPath,pathToFileURL}from'node:url';import{PGlite}from'@electric-sql/pglite';
const S_=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','server'),TMP=fs.mkdtempSync(path.join(os.tmpdir(),'arbitro-')),leggi=f=>fs.readFileSync(path.join(S_,f),'utf8');
const db=new PGlite(),avvisi=[];await db.exec('create role anon;create role authenticated;create role service_role;');await db.exec(leggi('schema.sql').replace(/create extension[^;]*;/g,'').replace(/select cron\.[\s\S]*$/,''));
{const TIPI={cambia:'boolean',visibile_:'boolean',si:'boolean',x:'jsonb',ogni:'int',massimo:'int',base_:'int',inc_:'int',da:'int',io:'uuid',g:'uuid',con_:'uuid'};globalThis.fetch=async(u,o)=>{u=String(u);const x=JSON.parse(o.body);if(u.includes('/realtime/')){avvisi.push(...x.messages);return new Response('',{status:202})}
  const f=u.split('/rpc/')[1],k=Object.keys(x);try{const r=await db.query(`select public.${f}(${k.map((n,i)=>`${n} => $${i+1}::${TIPI[n]||'text'}`).join(',')}) as r`,k.map(n=>n==='x'?JSON.stringify(x[n]):x[n]));return new Response(JSON.stringify(r.rows[0].r),{status:200})}catch(e){return new Response(String(e),{status:400})}}}
let gira;globalThis.Deno={env:{get:k=>({SUPABASE_URL:'http://finto',SUPABASE_SECRET_KEYS:'{"default":"segreta"}'})[k]},serve:f=>{gira=f}};globalThis.EdgeRuntime={waitUntil:p=>p};
fs.writeFileSync(path.join(TMP,'motore.mjs'),leggi('motore.js'));fs.writeFileSync(path.join(TMP,'gioco.ts'),leggi('index.ts').replace(/from 'https:[^']*'/,"from './motore.mjs'"));process.removeAllListeners('warning');process.on('warning',()=>{});await import(pathToFileURL(path.join(TMP,'gioco.ts')));const{Motore,INIZIO}=await import(pathToFileURL(path.join(TMP,'motore.mjs')));
const chiama=async(x,ip='1.2.3.4')=>{const r=await gira(new Request('http://finto/functions/v1/gioco',{method:'POST',body:JSON.stringify(x),headers:{origin:'http://localhost:8000','x-forwarded-for':ip}}));return{s:r.status,...await r.json()}},nuovo=()=>[crypto.randomUUID(),Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex')];

let ok=0,no=0;const v=(n,s,x)=>{s?ok++:(no++,console.log('  NO ',n,'→',JSON.stringify(x)?.slice(0,500)))};
const A=nuovo(),B=nuovo(),Z=nuovo();let r;
r=await chiama({io:A,fa:'mie'});v('sconosciuto',r.no==='chi',r);
r=await chiama({io:A,fa:'profilo',nome:'  Anna \u0000 Rossi ',paese:'IT'});v('profilo',r.nome==='Anna Rossi'&&r.paese==='IT'&&r.campana.startsWith('io-'),r);
r=await chiama({io:[A[0],Z[1]],fa:'profilo',nome:'Ladro',paese:'IT'});v('segreto sbagliato',r.no==='chi',r);
r=await chiama({io:B,fa:'profilo',nome:'Marco 😀',paese:'xx',foto:'/9j/AAAA'});v('foto',r.foto_n===1&&r.paese==='',r);
r=await chiama({io:B,fa:'profilo',nome:'Marco',paese:'CH',foto:'<script>'});v('foto brutta',r.no==='foto',r);
r=await chiama({io:B,fa:'profilo',nome:'Marco',paese:'CH'});v('la foto resta',r.foto_n===1&&r.paese==='CH',r);
r=await chiama({io:B,fa:'profilo',nome:'',paese:'CH'});v('nome vuoto',r.no==='nome',r);
r=await chiama({io:A,fa:'sfida',scelta:'w',base:0});const g=r.p;v('sfida',g.stato==='attesa'&&/^[A-Z2-9]{6}$/.test(g.codice)&&g.mia,r);
r=await chiama({fa:'leggi',codice:g.codice});v('leggi',r.s&&r.s.nome==='Anna Rossi'&&!r.s.mia&&!r.s.id.includes(A[0]),r);
r=await chiama({fa:'leggi',codice:'AAAAAA'});v('codice inesistente',r.no==='codice',r);
r=await chiama({io:A,fa:'entra',codice:g.codice});v('la mia sfida non la prendo io',r.p&&r.p.stato==='attesa',r);
r=await chiama({io:Z,fa:'entra',codice:g.codice});v('senza profilo non si entra',r.no==='chi',r);
avvisi.length=0;r=await chiama({io:B,fa:'entra',codice:g.codice});v('entra',r.p.stato==='gioca'&&r.p.me==='b'&&r.p.lui.nome==='Anna Rossi'&&r.p.codice==='',r);
v('Anna è avvisata',avvisi.length===1&&avvisi[0].payload.p.me==='w'&&avvisi[0].payload.p.lui.nome==='Marco'&&avvisi[0].payload.p.lui.foto===1,avvisi);
await chiama({io:Z,fa:'profilo',nome:'Zoe',paese:'FR'});r=await chiama({io:Z,fa:'entra',codice:g.codice});v('già presa',r.no==='presa',r);
r=await chiama({io:Z,fa:'stato',g:g.id});v('un estraneo non vede',r.no==='partita',r);r=await chiama({io:Z,fa:'mossa',g:g.id,n:0,u:'e2e4'});v('un estraneo non muove',r.no==='partita',r);
r=await chiama({io:B,fa:'mossa',g:g.id,n:0,u:'e7e5'});v('non tocca a lui',r.no==='cambiata',r);
r=await chiama({io:A,fa:'mossa',g:g.id,n:0,u:'e2e5'});v('mossa vietata',r.no==='vietata',r);
avvisi.length=0;r=await chiama({io:A,fa:'mossa',g:g.id,n:0,u:'f2f3'});v('mossa',r.p.n===1&&r.p.mosse==='f2f3'&&avvisi.length===1&&avvisi[0].payload.p.n===1,r);
r=await chiama({io:A,fa:'mossa',g:g.id,n:0,u:'f2f3'});v('la stessa mossa due volte',r.no==='cambiata'&&r.p.n===1,r);
r=await chiama({io:A,fa:'patta',g:g.id,si:true});v('propone patta',r.p.patta==='w',r);
r=await chiama({io:B,fa:'mossa',g:g.id,n:1,u:'e7e5'});v('muovendo la rifiuta',r.p.patta===''&&r.p.n===2,r);
r=await chiama({io:B,fa:'patta',g:g.id,si:true});r=await chiama({io:A,fa:'patta',g:g.id,si:false});v('rifiuta',r.p.patta==='',r);
// una patta proposta e una mossa nello stesso momento: tutte e due vanno a segno
const[x1,x2]=await Promise.all([chiama({io:B,fa:'patta',g:g.id,si:true}),chiama({io:A,fa:'mossa',g:g.id,n:2,u:'g2g4'})]);v('insieme',x2.p.n===3&&!x2.no,[x1,x2]);
avvisi.length=0;r=await chiama({io:B,fa:'mossa',g:g.id,n:3,u:'d8h4'});v('matto',r.p.stato==='finita'&&r.p.ris==='0-1'&&r.p.motivo==='matto'&&r.p.finita>0,r);
r=await chiama({io:A,fa:'mossa',g:g.id,n:4,u:'e2e4'});v('dopo il matto non si muove',r.no==='finita',r);
r=await chiama({io:A,fa:'rivincita',g:g.id});const h=r.p;v('rivincita proposta',h.stato==='attesa'&&h.diretta&&h.mia&&h.scelta==='b'&&h.lui.nome==='Marco',r);
r=await chiama({io:B,fa:'mie'});v('mie',r.L.length===2&&r.campana.startsWith('io-')&&r.L.some(p=>p.diretta&&!p.mia&&p.lui.nome==='Anna Rossi'),r);
r=await chiama({io:B,fa:'rivincita',g:g.id});v('rivincita accettata',r.p.id===h.id&&r.p.stato==='gioca'&&r.p.me==='w',r);
r=await chiama({io:A,fa:'rivincita',g:g.id});v('rivincita già cominciata',r.p.id===h.id&&r.p.stato==='gioca'&&r.p.me==='b',r);
r=await chiama({io:B,fa:'abbandona',g:h.id});v('lasciare prima di cominciare annulla',r.p.stato==='annullata'&&r.p.ris==='',r);
// con l'orologio
r=await chiama({io:A,fa:'sfida',scelta:'b',base:60,inc:5});const k=r.p;v('orologio',k.base===60&&k.tw===60000,r);r=await chiama({io:B,fa:'entra',codice:k.codice});v('colori',r.p.me==='w',r);
await chiama({io:B,fa:'mossa',g:k.id,n:0,u:'e2e4'});r=await chiama({io:A,fa:'mossa',g:k.id,n:1,u:'e7e5'});v('le prime due non costano',r.p.tw===60000&&r.p.tb===60000,r);
const indietro=(id,s)=>db.query(`update partite set dal=dal-interval '${s} seconds' where id=$1`,[id]);
await indietro(k.id,10);r=await chiama({io:B,fa:'mossa',g:k.id,n:2,u:'g1f3',ms:9500});v('dieci secondi, con lo sconto della rete',Math.abs(r.p.tw-55500)<60,r);
await indietro(k.id,10);r=await chiama({io:A,fa:'mossa',g:k.id,n:3,u:'b8c6',ms:1});v('lo sconto è al massimo di un secondo',Math.abs(r.p.tb-56000)<60,r);
await indietro(k.id,55.8);r=await chiama({io:A,fa:'stato',g:k.id});v('sul filo non è ancora finita',r.p.stato==='gioca',r);
avvisi.length=0;await indietro(k.id,1);r=await chiama({io:A,fa:'stato',g:k.id});v('tempo finito',r.p.stato==='finita'&&r.p.ris==='0-1'&&r.p.motivo==='tempo'&&r.p.tw===0&&avvisi.length===1,r);
// a giorni: a ogni mossa si riparte da capo, e se il tempo finisce mentre nessuno guarda lo si scopre rileggendo le partite
{r=await chiama({io:A,fa:'sfida',scelta:'w',base:0,inc:40});v('al massimo quattordici giorni',r.p.base===0&&r.p.inc===14,r);await chiama({io:A,fa:'annulla',g:r.p.id});
r=await chiama({io:A,fa:'sfida',scelta:'w',base:0,inc:3});const j=r.p;r=await chiama({fa:'leggi',codice:j.codice});v('a giorni, anche nell’invito',r.s.base===0&&r.s.inc===3,r);await chiama({io:B,fa:'entra',codice:j.codice});await indietro(j.id,86400*5);r=await chiama({io:A,fa:'mossa',g:j.id,n:0,u:'e2e4'});v('le prime due mosse non hanno scadenza',r.p&&r.p.n===1,r);await chiama({io:B,fa:'mossa',g:j.id,n:1,u:'e7e5'});
await indietro(j.id,86400*2.9);r=await chiama({io:A,fa:'mossa',g:j.id,n:2,u:'g1f3',ms:5});v('al terzo giorno si fa in tempo',r.p.stato==='gioca'&&r.p.n===3&&r.p.da<2000,r);await indietro(j.id,86400*2.9);r=await chiama({io:A,fa:'mie'});v('e l’altro ha di nuovo tre giorni',r.L.find(p=>p.id===j.id).stato==='gioca',r.L);
await indietro(j.id,86400*.2);avvisi.length=0;r=await chiama({io:A,fa:'mie'});const f=r.L.find(p=>p.id===j.id);v('scaduta mentre nessuno guardava',f.stato==='finita'&&f.ris==='1-0'&&f.motivo==='tempo'&&avvisi.length===1,f);r=await chiama({io:B,fa:'mossa',g:j.id,n:3,u:'b8c6'});v('dopo non si muove più',r.no==='finita',r);r=await chiama({io:B,fa:'rivincita',g:j.id});v('la rivincita è a giorni anche lei',r.p.base===0&&r.p.inc===3,r);await chiama({io:B,fa:'annulla',g:r.p.id});await db.query('delete from partite where id=$1',[j.id]);await db.query("update amici set vinte=vinte-(chi=$1)::int,perse=perse-(chi=$2)::int",[A[0],B[0]])}
// la mossa arrivata a tempo scaduto
r=await chiama({io:A,fa:'sfida',scelta:'w',base:30});const t=r.p;await chiama({io:B,fa:'entra',codice:t.codice});await chiama({io:A,fa:'mossa',g:t.id,n:0,u:'e2e4'});await chiama({io:B,fa:'mossa',g:t.id,n:1,u:'e7e5'});await indietro(t.id,40);r=await chiama({io:A,fa:'mossa',g:t.id,n:2,u:'g1f3',ms:100});v('mossa in ritardo',r.p.stato==='finita'&&r.p.motivo==='tempo'&&r.p.ris==='0-1',r);
r=await chiama({io:A,fa:'annulla',g:t.id});v('non si annulla una partita finita',r.no==='cominciata',r);
r=await chiama({io:A,fa:'sfida',scelta:'w'});r=await chiama({io:A,fa:'annulla',g:r.p.id});v('annulla',r.p.stato==='annullata',r);
r=await chiama({io:A,fa:'volto',con:B[0]});v('volto',r.foto==='/9j/AAAA',r);r=await chiama({io:Z,fa:'volto',con:B[0]});v('la foto solo agli amici',r.no==='sparito',r);
r=await chiama({io:A,fa:'mie'});v('il conto con l’amico',r.A.length===1&&r.A[0].nome==='Marco'&&r.A[0].vinte===1&&r.A[0].perse===2&&r.A[0].patte===0&&!r.A[0].campana,r.A);r=await chiama({io:B,fa:'mie'});v('e quello di lui',r.A[0].vinte===2&&r.A[0].perse===1,r.A);
avvisi.length=0;r=await chiama({io:A,fa:'sfida',con:B[0],scelta:'b',base:300});const di=r.p;v('sfida diretta',di.diretta&&di.codice&&di.lui.nome==='Marco'&&avvisi.length===1&&avvisi[0].payload.p.lui.nome==='Anna Rossi'&&!avvisi[0].payload.p.mia,[r,avvisi]);
r=await chiama({io:A,fa:'sfida',con:B[0],scelta:'w'});r=await chiama({io:B,fa:'mie'});v('una sola sfida per amico',r.L.filter(p=>p.stato==='attesa').length===1,r.L);r=await chiama({io:B,fa:'entra',g:r.L.find(p=>p.stato==='attesa').id});v('la accetta',r.p.stato==='gioca'&&r.p.me==='b',r);await chiama({io:B,fa:'abbandona',g:r.p.id});
r=await chiama({io:Z,fa:'sfida',con:B[0]});v('un estraneo non sfida',r.no==='sparito',r);
// accordo e abbandono
r=await chiama({io:A,fa:'sfida',scelta:'w'});const q=r.p;await chiama({io:B,fa:'entra',codice:q.codice});await chiama({io:A,fa:'mossa',g:q.id,n:0,u:'e2e4'});await chiama({io:B,fa:'mossa',g:q.id,n:1,u:'e7e5'});await chiama({io:A,fa:'patta',g:q.id,si:true});r=await chiama({io:B,fa:'patta',g:q.id,si:true});v('patta d’accordo',r.p.ris==='½'&&r.p.motivo==='accordo',r);
r=await chiama({io:A,fa:'sfida',scelta:'w'});const w=r.p;await chiama({io:B,fa:'entra',codice:w.codice});await chiama({io:A,fa:'mossa',g:w.id,n:0,u:'e2e4'});await chiama({io:B,fa:'mossa',g:w.id,n:1,u:'e7e5'});
avvisi.length=0;r=await chiama({io:A,fa:'cancella'});v('cancella il profilo',r.fatto&&avvisi.length===1&&avvisi[0].payload.p.ris==='0-1',[r,avvisi]);r=await chiama({io:A,fa:'mie'});v('non c’è più',r.no==='chi',r);r=await chiama({io:B,fa:'stato',g:w.id});v('l’altro la vede ancora',r.p.stato==='finita'&&r.p.lui===null,r);r=await chiama({io:B,fa:'rivincita',g:w.id});v('rivincita con chi non c’è',r.no==='sparito',r);
// togliere un amico
{const E=nuovo(),F=nuovo();for(const[x,n]of[[E,'E'],[F,'F']])await chiama({io:x,fa:'profilo',nome:n},'7.7.7.7');r=await chiama({io:E,fa:'sfida'});await chiama({io:F,fa:'entra',codice:r.p.codice});await chiama({io:F,fa:'abbandona',g:r.p.id});await chiama({io:E,fa:'sfida',con:F[0]});r=await chiama({io:F,fa:'dimentica',con:E[0]});v('dimentica',r.fatto,r);r=await chiama({io:F,fa:'mie'});v('sparisce anche la sfida',r.A.length===0&&!r.L.some(p=>p.stato==='attesa'),r);r=await chiama({io:E,fa:'sfida',con:F[0]});v('non può più sfidarlo',r.no==='sparito',r);r=await chiama({io:E,fa:'dimentica'});v('dimentica chi?',r.no==='richiesta',r);await chiama({io:E,fa:'cancella'});await chiama({io:F,fa:'cancella'})}
// farsi trovare: la ricerca per nome, chi è in linea, la sfida a uno sconosciuto, i blocchi
{const P=nuovo(),Q=nuovo(),R=nuovo(),ip='6.6.6.6',L=async(io,q)=>(await chiama({io,fa:'trova',q})).L;await chiama({io:P,fa:'profilo',nome:'Maria Rosà',paese:'IT'},ip);await chiama({io:Q,fa:'profilo',nome:'Quinto',paese:'CH'},ip);
r=await chiama({io:P,fa:'mie'});v('di base non ci si fa trovare',r.visibile===false,r);v('chi non vuole non si trova',(await L(Q,'maria')).length===0);r=await chiama({io:Q,fa:'sfida',con:P[0]});v('e non si sfida',r.no==='sparito',r);
r=await chiama({io:P,fa:'profilo',nome:'Maria Rosà',paese:'IT',visibile:true},ip);v('si fa trovare',r.visibile===true,r);r=await L(Q,'MARÌA');v('si trova senza accenti e maiuscole',r.length===1&&r[0].nome==='Maria Rosà'&&!r[0].linea&&r[0].id===P[0]&&!('campana'in r[0]),r);v('anche dal cognome',(await L(Q,'ros')).length===1);v('non a metà parola',(await L(Q,'aria')).length===0);v('con una lettera sola no',(await L(Q,'m')).length===0);v('i segni strani non rompono',(await L(Q,"%_' or 1=1")).length===0);v('non trovo me',(await L(P,'maria')).length===0);
r=await chiama({fa:'trova',q:'maria'});v('cerca anche chi non ha un profilo',r.L.length===1&&r.L[0].foto===0,r);r=await chiama({io:nuovo(),fa:'trova',q:'maria'});v('ma non chi si inventa un numero',r.no==='chi',r);v('non è in linea',(await L(Q,'')).length===0);await chiama({io:P,fa:'qui',si:true});r=await L(Q,'');v('in linea',r.length===1&&r[0].linea,r);await chiama({io:P,fa:'qui',si:false});v('e poi non più',(await L(Q,'')).length===0);await chiama({io:Q,fa:'qui',si:true});v('chi non si fa trovare non è in linea per nessuno',(await L(P,'')).length===0);
r=await chiama({io:R,fa:'profilo',nome:'maria ROSA',paese:'IT',visibile:true},ip);v('un nome è di uno solo',r.no==='preso',r);r=await chiama({io:R,fa:'profilo',nome:'maria ROSA',paese:'IT',visibile:false,foto:'/9j/AAAA'},ip);v('ma senza farsi trovare va bene',r.visibile===false,r);r=await chiama({io:R,fa:'profilo',nome:'😀😀',visibile:true},ip);v('serve un nome che si possa scrivere',r.no==='preso',r);
avvisi.length=0;r=await chiama({io:R,fa:'sfida',con:P[0],scelta:'w'});v('si sfida chi si fa trovare',r.p.stato==='attesa'&&r.p.lui.nome==='Maria Rosà'&&avvisi.length===1&&avvisi[0].payload.p.diretta,r);r=await chiama({io:P,fa:'volto',con:R[0]});v('la foto di uno sconosciuto non si vede',r.no==='sparito',r);
r=await chiama({io:P,fa:'mie'});await chiama({io:P,fa:'annulla',g:r.L[0].id});for(let i=0;i<3;i++)r=await chiama({io:R,fa:'sfida',con:P[0]});v('chi insiste aspetta',r.no==='dopo',r);
await chiama({io:P,fa:'dimentica',con:R[0]});r=await chiama({io:P,fa:'mie'});v('bloccando sparisce la sfida',!r.L.some(p=>p.stato==='attesa'),r.L);await chiama({io:R,fa:'profilo',nome:'Erre',visibile:true},ip);v('bloccato non mi trova',(await L(R,'maria')).length===0);v('e io non trovo lui',(await L(P,'erre')).length===0);
r=await chiama({io:Q,fa:'sfida',con:P[0]});r=await chiama({io:P,fa:'entra',g:r.p.id});v('accettata',r.p.stato==='gioca',r);await chiama({io:P,fa:'qui',si:true});r=await chiama({io:Q,fa:'mie'});v('dell’amico si vede se è in linea',r.A[0].linea===true,r.A);
r=await chiama({io:R,fa:'sfida'});r=await chiama({io:P,fa:'entra',codice:r.p.codice});v('con un link si torna a giocare',r.p.stato==='gioca'&&(await L(R,'maria')).length===1,r);r=await chiama({io:R,fa:'trova',q:'maria'});v('di un amico si sa della foto',r.L[0].foto===0,r);for(const x of[P,Q,R])await chiama({io:x,fa:'cancella'})}
// chi esagera
let n=0;for(let i=0;i<8;i++){r=await chiama({io:B,fa:'sfida',scelta:'r'});n=r.p?n+1:n}r=await chiama({io:B,fa:'mie'});v('al massimo cinque sfide aperte',r.L.filter(p=>p.stato==='attesa').length===5,r.L.length);
for(let i=0;i<85;i++)r=await chiama({io:B,fa:'sfida'});v('troppe sfide',r.no==='troppo',r);for(let i=0;i<22;i++)r=await chiama({io:nuovo(),fa:'profilo',nome:'X'},'9.9.9.9');v('troppi profili',r.no==='troppo',r);
for(const x of[null,[],{},{fa:'boh'},{fa:'constructor'},{fa:'stato',io:B},{fa:'stato',io:B,g:"' or 1=1"},{fa:'mossa',io:[1,2],g:g.id}]){r=await chiama(x);v('richiesta storta '+JSON.stringify(x),r.no==='richiesta'&&r.s===400,r)}
r=await chiama({fa:'pulizia'});v('pulizia',r.fatto&&r.fatto.partite===0,r);await db.query("update partite set dal=dal-interval '60 days',finita=finita-interval '60 days'");await db.query("update giocatori set visto=visto-interval '300 days'");r=await chiama({fa:'pulizia'});v('pulizia vera',r.fatto.partite>5&&r.fatto.persone>5,r);
const c=await db.query('select (select count(*) from partite) p,(select count(*) from giocatori) g');v('tolti i vecchi, non resta niente',c.rows[0].p+c.rows[0].g===0,c.rows[0]);
// una partita lunghissima a caso, tutta passando dal server
const C=nuovo(),D=nuovo();await chiama({io:C,fa:'profilo',nome:'C'},'5.5.5.5');await chiama({io:D,fa:'profilo',nome:'D'},'5.5.5.5');r=await chiama({io:C,fa:'sfida',scelta:'w'});const y=r.p;r=await chiama({io:D,fa:'entra',codice:y.codice});const M=Motore();let ms=[];for(;;){const p=M.partita(INIZIO,ms).at(-1);if(p.fine||ms.length>400)break;const u=p.leg[Math.random()*p.leg.length|0].u;r=await chiama({io:ms.length%2?D:C,fa:'mossa',g:y.id,n:ms.length,u});if(r.no){console.log('NO',r);break}ms.push(u)}v('una partita a caso arriva in fondo',ms.length>400||r.p.stato==='finita',r);
fs.rmSync(TMP,{recursive:true});console.log(no?`DA GUARDARE: ${no} su ${ok+no}`:`TUTTO BENE: ${ok} controlli`);process.exit(no?1:0)
