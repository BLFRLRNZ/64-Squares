// I nomi per la pagina delle statistiche: legge i sorgenti dell'app e scrive statistiche/nomi.json. Lo chiama monta.py a ogni versione, così una lezione o una storia nuova ha il suo nome anche là
import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';
const QUI=path.dirname(fileURLToPath(import.meta.url)),leggi=f=>fs.readFileSync(path.join(QUI,f),'utf8');
const{CORSO,STUDIO,STORIE,GENTE,ORIGINI,VARIANTI}=new Function(['motore.js','lezioni.js','lezioni2.js','aperture.js','studio.js','studio2.js','storie.js','gente.js','origini.js','varianti.js'].map(leggi).join('')+';return{CORSO,STUDIO,STORIE,GENTE,ORIGINI,VARIANTI}')();
// gli elenchi che stanno in mezzo al codice: si prende solo la loro definizione
const preso=(f,nome,fine)=>{const t=leggi(f),m=new RegExp('const (?:[^\\n]*,)?'+nome+'=([\\[{][\\s\\S]*?[\\]}])'+fine).exec(t);if(!m)throw Error('non trovo '+nome+' in '+f);return new Function('MOD','FUORI','return '+m[1])({},true)};
const TEMI=preso('allenati.js','TEMI',',nomeT'),GRUPPIT=preso('allenati.js','GRUPPIT',';'),AVV=preso('base.js','AVV',';'),PARTI=preso('scena.js','PARTI',';'),CARTE=preso('voce.js','CARTE',',SALUTO'),ESC=preso('allenati.js','ESC',',chiaveK'),TIPIE=preso('punti.js','TIPIE',';');
const tip=s=>String(s).replace(/'/g,'’'),primo=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,tip(Array.isArray(v)?v[0]:v)]));
// lo stesso nome corto che usa l'app (nomeU in repertorio.js)
const corto=n=>n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'").replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
const o={lezioni:CORSO.map(c=>[tip(c.c),c.l.map(l=>[l.id,tip(l.t)])]),storie:STORIE.map(s=>[s.id,tip(s.t),s.g,(s.fig.w?'w':'b')+s.fig.k+(s.fig.giu&&s.fig.k!=='n'?'-giu':'-su')]),gente:Object.fromEntries(GENTE.map(g=>[g.id,tip(g.n)])),
  aperture:[...ORIGINI.flatMap(s=>[[s.id,tip(s.t),'o'],...VARIANTI.filter(v=>v.di===s.id).map(v=>[v.id,tip(s.t+', '+v.t[0].toLowerCase()+v.t.slice(1)),'o'])]),...STUDIO.map(s=>[s.id,tip(s.t),s.g])],famiglie:Object.fromEntries(JSON.parse(fs.readFileSync(path.join(QUI,'../libro/aperture.json'),'utf8')).famiglie.map(n=>[corto(n),tip(n)])),
  temi:GRUPPIT.map(([t,L])=>[tip(t),L.map(k=>[k,tip(TEMI[k][0])])]),avversari:primo(AVV),stili:{...primo(PARTI.sfondo[1]),intarsio:'Intarsio',orizzonte:'Orizzonte',manifesto:'Manifesto'},voci:primo(CARTE),coordinate:primo(ESC),tempi:primo(TIPIE)};
fs.mkdirSync(path.join(QUI,'../statistiche'),{recursive:true});fs.writeFileSync(path.join(QUI,'../statistiche/nomi.json'),JSON.stringify(o)+'\n');
console.log('statistiche:',o.lezioni.reduce((n,c)=>n+c[1].length,0),'lezioni,',o.storie.length,'storie,',o.aperture.length,'aperture,',Object.keys(o.famiglie).length,'famiglie');
