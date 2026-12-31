
// ---------- solo nella versione per GitHub: la scacchiera di prova, nelle partite dove l'orologio non corre. È la stessa scacchiera: si muovono i pezzi di tutti e due, avanti e indietro, e non parte niente.
// Il motore tace: si prova con la propria testa. Banco dice su quale partita è aperta, da quale mossa (da), le posizioni provate (P, la prima è quella vera) e quale si vede (i)
let Banco=null;const bancoR=()=>{const g=apertaR();return Banco&&g&&Banco.g===g.id&&g.stato==='gioca'?Banco:null},provabileR=g=>g.stato==='gioca'&&!g.base;
function apriBanco(){const g=apertaR(),P_=posR(g),i=Rete.vista??P_.length-1;sel=-1;avvisoR='';Banco={g:g.id,da:i,P:[P_[i]],i:0};tutto()}
const chiudiBanco=()=>{Banco=null;sel=-1;Rete.vista=null;tutto()},scorriBanco=d=>{const B=Banco,i=B.i+d;if(i<0||i>=B.P.length)return;B.i=i;sel=-1;tutto(true)};
function muoviBanco(u){const B=Banco;B.P=[...B.P.slice(0,B.i+1),M.partita(B.P[B.i].fen,[u])[1]];B.i++;tutto(true)}
// la prima mossa provata si può giocare davvero, se tocca a me e si era partiti dalla posizione di adesso
function barraBanco(g){const B=Banco,p=B.P[1],si=p&&miaR(g)&&!g.invio&&B.da===posR(g).length-1;return[['Mossa precedente','su',()=>scorriBanco(-1),!B.i,'tondo'],['Mossa successiva','giu',()=>scorriBanco(1),B.i>=B.P.length-1,'tondo'],...(si?[['Gioca '+p.san,0,()=>{chiudiBanco();proponi(p.u)},0,'pr'],['Esci',0,chiudiBanco,0,'sc']]:[['Torna alla partita',0,chiudiBanco,0,'pr']])]}
const notaBanco=()=>{const p=Banco.P[Banco.i];return p.fine?esito(p)+'.':Banco.i?'Adesso muove '+col(p.w)+'.':'Muovi i pezzi di tutti e due: qui non parte niente.'};
// le mosse vere, e dopo quelle provate
function filaBanco(g){const B=Banco,d=filaMosse([...posR(g).slice(0,B.da+1),...B.P.slice(1)],{},B.da+B.i,i=>{if(i<B.da){Banco=null;return guardaR(i)}B.i=i-B.da;sel=-1;tutto(true)});[...d.querySelectorAll('button')].slice(B.da).forEach(b=>b.classList.add('provata'));return d}
