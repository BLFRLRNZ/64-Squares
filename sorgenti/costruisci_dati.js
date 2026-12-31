const fs=require('fs');const {Motore,INIZIO}=new Function(fs.readFileSync('motore.js','utf8')+fs.readFileSync('lezioni.js','utf8')+';return{Motore,INIZIO}')();const M=Motore();
const uci=(t,dove)=>{let f=INIZIO;return t.trim().split(/\s+/).map(s=>{const p=M.foto(f),m=p.leg.find(m=>M.dopo(f,m.u).san.replace(/[+#]/g,'')===s.replace(/[+#]/g,''));if(!m)throw new Error(dove+': mossa non valida '+s);const d=M.dopo(f,m.u);if(/[+#]/.test(s)&&d.san!==s)throw new Error(dove+': '+s+' non è '+d.san);f=d.fen;return m.u})};
const L=fs.readFileSync('aperture.txt','utf8').trim().split('\n').map(r=>{const[n,m]=r.split('|');return n+'|'+uci(m,n).join('')});
fs.writeFileSync('aperture.js','// Libro delle aperture: nome|mosse di quattro caratteri\nconst LIBRO=`'+L.join('\n')+'`;\n');
const {STUDIO}=new Function(fs.readFileSync('studio.js','utf8')+';return{STUDIO}')();for(const s of STUDIO){const n=uci(s.m,s.t).length;if(n!==s.x.length)console.log(s.t,'mosse',n,'commenti',s.x.length)}
console.log(L.length,'aperture',STUDIO.length,'studi');
