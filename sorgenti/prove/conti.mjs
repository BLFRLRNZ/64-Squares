// Prova i conti delle statistiche, qui: il database vero sta in memoria al posto di Supabase, come in server.mjs.
//   npm i --no-save @electric-sql/pglite     (una volta sola; serve Node 22.18 o più recente)
//   node sorgenti/prove/conti.mjs
// La parte che conta di più è l'ultima: cento telefoni finti per cento giorni, e le persone diverse di ogni periodo confrontate con quelle vere.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import{createHash,randomBytes}from'node:crypto';import{fileURLToPath,pathToFileURL}from'node:url';import{PGlite}from'@electric-sql/pglite';
const S_=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','server'),TMP=fs.mkdtempSync(path.join(os.tmpdir(),'conti-')),leggi=f=>fs.readFileSync(path.join(S_,f),'utf8');
const db=new PGlite();await db.exec('create role anon;create role authenticated;create role service_role;');await db.exec(leggi('schema.sql').replace(/create extension[^;]*;/g,'').replace(/select cron\.[\s\S]*$/,''));
globalThis.fetch=async(u,o)=>{const x=JSON.parse(o.body),f=String(u).split('/rpc/')[1],k=Object.keys(x),T={righe:'jsonb'};try{const r=await db.query(`select public.${f}(${k.map((n,i)=>`${n} => $${i+1}::${T[n]||'text'}`).join(',')}) as r`,k.map(n=>n==='righe'?JSON.stringify(x[n]):x[n]));return new Response(JSON.stringify(r.rows[0].r))}catch(e){return new Response(String(e),{status:400})}};
let gira;globalThis.Deno={env:{get:k=>({SUPABASE_URL:'http://finto',SUPABASE_SECRET_KEYS:'{"default":"segreta"}'})[k]},serve:f=>{gira=f}};const guasti=[],ce=console.error;console.error=(...a)=>{guasti.push(a.join(' '));ce(...a)};
fs.writeFileSync(path.join(TMP,'conti.ts'),leggi('conti.ts'));process.removeAllListeners('warning');process.on('warning',()=>{});await import(pathToFileURL(path.join(TMP,'conti.ts')));
const chiama=async(x,ip='1.2.3.4')=>{const r=await gira(new Request('http://finto/functions/v1/conti',{method:'POST',body:typeof x==='string'?x:JSON.stringify(x),headers:{origin:'http://localhost:8000','x-forwarded-for':ip}}));return{s:r.status,...await r.json()}},lotto=()=>randomBytes(12).toString('hex');
let ok=0,no=0;const v=(n,s,x)=>{s?ok++:(no++,console.log('  NO ',n,'→',JSON.stringify(x)?.slice(0,600)))};
const uno=async q=>(await db.query(q)).rows[0],oggi=(await uno("select to_char((now() at time zone 'Europe/Rome')::date,'YYYY-MM-DD') g")).g,piu=(g,n)=>new Date(+new Date(g)+n*864e5).toISOString().slice(0,10);
const CODICE='K7F3QP9MXW2A';await db.query('insert into accessi (impronta) values ($1)',[createHash('sha256').update(CODICE).digest('hex')]);const vedi=async()=>chiama({fa:'leggi',codice:'k7f3 qp9m xw2a'});let r;

// quello che arriva dai telefoni
r=await chiama({fa:'segna',lotto:lotto(),righe:[[oggi,'lezione','torre',2,0],[oggi,'lezione','*',2,0],[oggi,'app','*',1,0]]});v('segna',r.fatto,r);
r=await chiama({fa:'segna',lotto:lotto(),righe:[[oggi,'lezione','torre',1,31],[oggi,'lezione','*',1,31]]});r=await vedi();v('volte e persone',r.C.lezione.torre.slice(0,8).join()==='3,3,3,3,2,2,2,1',r.C);v('dice da quando',r.dal===oggi&&r.oggi===oggi,r);
const L=lotto(),R=[[oggi,'storia','tredici',1,0]];await chiama({fa:'segna',lotto:L,righe:R});await chiama({fa:'segna',lotto:L,righe:R});r=await vedi();v('lo stesso pacco si conta una volta',r.C.storia.tredici[3]===1&&r.C.storia.tredici[7]===1,r.C.storia);
for(const[n,q]of[['una cosa che non esiste',[oggi,'online','blitz',5,0]],['un giorno che non esiste',['2026-02-31','storia','tredici',1,0]],['un nome strano',[oggi,'storia','<b>',1,0]],['una riga storta','ciao'],['niente',null]]){r=await chiama({fa:'segna',lotto:lotto(),righe:[q]});v('si scarta: '+n,r.no==='richiesta',r)}
r=await chiama({fa:'segna',lotto:lotto(),righe:[[oggi,'storia','tredici',1,0],[oggi,'online','blitz',5,0]]});v('ma il resto passa',r.fatto,r);
r=await chiama({fa:'segna',lotto:lotto(),righe:[[oggi,'storia','fratello',1e9,99],[piu(oggi,-60),'storia','rumore',1,0],[piu(oggi,1),'storia','spalle',1,0]]});r=await vedi();v('i numeri enormi si tagliano, i giorni lontani si saltano, domani vale oggi',r.C.storia.fratello[3]===300&&r.C.storia.fratello[7]===0&&!r.C.storia.rumore&&r.C.storia.spalle[0]===1,r.C.storia);
r=await chiama('{');v('non è una richiesta',r.s===400,r);r=await chiama({fa:'segna',lotto:'x',righe:R});v('senza pacco no',r.no==='richiesta',r);

// chi può leggere
r=await chiama({fa:'leggi',codice:'AAAAAAAAAAAA'},'9.9.9.9');v('codice sbagliato',r.no==='codice'&&!r.C,r);r=await chiama({fa:'leggi'},'9.9.9.9');v('senza codice',r.no==='codice',r);
for(let i=0;i<25;i++)r=await chiama({fa:'leggi',codice:'AAAAAAAAAAAA'},'9.9.9.9');v('dopo venti tentativi si ferma, anche col codice giusto',r.no==='troppo'&&(await chiama({fa:'leggi',codice:CODICE},'9.9.9.9')).no==='troppo',r);v('gli altri no',!!(await vedi()).C);

// le partite fra persone le conta il database
{const id=()=>crypto.randomUUID(),g=async(n,p='IT')=>{const x=id();await db.query("insert into giocatori (id,segreto,nome,cerca,paese,campana,visibile,qui) values ($1,repeat('a',64),$2,$2,$3,$4,true,now())",[x,n,p,'io-'+x]);return x},A=await g('Anna'),B=await g('Bruno','CH'),P=await g('Prova Anna');
 const gioca=async(a,b,base,motivo)=>{const x=id();await db.query("insert into partite (id,salone,creatore,base) values ($1,'s',$2,$3)",[x,a,base]);await db.query("update partite set stato='gioca',bianco=$2,nero=$3 where id=$1",[x,a,b]);await db.query("update partite set stato='finita',ris='1-0',motivo=$2,finita=now() where id=$1",[x,motivo]);return x};
 await gioca(A,B,300,'matto');await gioca(B,A,300,'tempo');const z=await gioca(A,B,0,'accordo');await gioca(A,P,60,'matto');await db.query('delete from partite where id=$1',[z]);await db.query("insert into messaggi (da,a,testo) values ($1,$2,'ciao')",[A,B]);r=await vedi();
 v('partite fra persone',r.C.online['*'][0]===3&&r.C.online.blitz[0]===2&&r.C.online.libera[0]===1&&!r.C.online.bullet,r.C.online);v('come finiscono',r.C['online-fine'].matto[0]===1&&r.C['online-fine'].tempo[0]===1,r.C['online-fine']);v('le sfide, i messaggi, i profili',r.C.sfida['*'][0]===4&&r.C.messaggio['*'][0]===1&&r.C.profilo['*'][0]===2,r.C);
 v('chi c’è adesso',r.O.profili===2&&r.O.qui===2&&JSON.stringify(r.O.paesi)==='[["CH",1],["IT",1]]'&&r.O.elo.reduce((n,x)=>n+x[1],0)===2,r.O);
 // se i conti si rompono, la partita va avanti lo stesso
 await db.exec('alter table conteggi rename to via');const y=await gioca(A,B,180,'matto').catch(e=>String(e));v('un conto rotto non ferma la partita',(await db.query('select stato from partite where id=$1',[y]).catch(()=>({rows:[{}]}))).rows[0].stato==='finita',y);await db.exec('alter table via rename to conteggi')}

// cento telefoni per cento giorni: quello che direbbero, e quello che si ricava dalle somme
{await db.exec('delete from conteggi;delete from presenze');let s=7;const caso=()=>(s=(s*16807)%2147483647)/2147483647,vere=new Map(),righe=[],N=100;
 for(let t=0;t<100;t++){const nasce=caso()*N|0,quanto=.02+caso()*.6;let ultima=null;for(let g=nasce;g<N;g++){if(caso()>quanto)continue;righe.push([piu(oggi,g-N+1),1+(caso()*3|0),ultima==null?0:Math.min(31,g-ultima)]);if(!vere.has(t))vere.set(t,new Set);vere.get(t).add(g);ultima=g}}
 for(const[g,n,da]of righe){await db.query("insert into conteggi values ($1,'app','*',$2) on conflict (giorno,che,cosa) do update set volte=conteggi.volte+excluded.volte",[g,n]);await db.query("insert into presenze values ($1,'app','*',$2,1) on conflict (giorno,che,cosa,da) do update set n=presenze.n+1",[g,da])}
 const fra=(a,b)=>[...vere.values()].filter(x=>[...x].some(g=>g>=N-1-b&&g<=N-1-a)).length,volte=(a,b)=>righe.filter(([g])=>g<=piu(oggi,-a)&&g>=piu(oggi,-b)).reduce((n,x)=>n+x[1],0);r=await vedi();const c=r.C.app['*'];
 const attese=[volte(0,0),volte(0,6),volte(0,29),volte(0,99),fra(0,0),fra(0,6),fra(0,29),fra(0,99),volte(1,1),volte(7,13),volte(30,59),fra(1,1),fra(7,13),fra(30,59)];v('le persone diverse di ogni periodo tornano',c.join()===attese.join(),[c,attese]);
 const mesi=new Map();for(const[t,x]of vere)for(const g of x){const m=piu(oggi,g-N+1).slice(0,7);if(!mesi.has(m))mesi.set(m,new Set);mesi.get(m).add(t)}v('anche mese per mese',r.M.every(([m,,,p])=>mesi.get(m).size===p)&&r.M.length===mesi.size,[r.M,[...mesi].map(([m,x])=>[m,x.size])]);
 v('e giorno per giorno',r.G.length>60&&r.G.every(([g,,n,p])=>[...vere.values()].filter(x=>[...x].some(k=>piu(oggi,k-N+1)===g)).length===p),r.G.slice(0,3));v('chi poteva tornare',r.B[0]===[...vere.values()].filter(x=>Math.min(...x)<N-1).length&&r.B[1]===[...vere.values()].filter(x=>Math.min(...x)<=N-8).length,r.B)}
v('nessun guasto',!guasti.length,guasti);
// da fuori non si legge niente
for(const t of['conteggi','presenze','accessi'])v('chiusa: '+t,!(await uno(`select has_table_privilege('anon','public.${t}','select') s`)).s);for(const f of['segna(text,jsonb,text)','statistiche(text,text)','conteggia(text,text)'])v('chiusa: '+f,!(await uno(`select has_function_privilege('anon','public.${f}','execute') s`)).s);
fs.rmSync(TMP,{recursive:true,force:true});console.log(no?`${no} DA GUARDARE su ${ok+no}`:`TUTTO BENE, ${ok} prove`);process.exit(no?1:0);
