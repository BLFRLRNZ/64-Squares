
// ---------- i suoni: un colpo di legno per ogni mossa, due se si prende, un tintinnio se è scacco. Nascono qui, senza file da scaricare. Si spengono in Impostazioni: la voce del maestro non c'entra
const Suoni={c:null,B:{},p:null,ult:'',poco:new Set()};
// un colpo: poche vibrazioni che si spengono subito, e lo schiocco del contatto. f è l'altezza, q la forza, s quanto dura
const LEGNO=[[208,.52,.034],[497,.30,.018],[1124,.17,.0085],[2060,.09,.0042]];
function colpoS(d,h,t0,{f=1,q=1,s=1}={}){const i0=t0*h|0;for(let i=0;i<h*.24&&i0+i<d.length;i++){const t=i/h;let y=.34*(Math.random()*2-1)*Math.exp(-t/.0016);for(const[z,a,k]of LEGNO)y+=a*Math.sin(6.2832*z*f*t)*Math.exp(-t/(k*s));d[i0+i]+=q*y*Math.min(1,t/.0005)}}
const notaS=(d,h,t0,z,q,k,su=.004)=>{const i0=t0*h|0;for(let i=0;i0+i<d.length;i++){const t=i/h;d[i0+i]+=q*Math.min(1,t/su)*Math.exp(-t/k)*(Math.sin(6.2832*z*t)+.22*Math.sin(12.566*z*t))}};
const FATTIS={mossa:[.24,(d,h)=>colpoS(d,h,0)],presa:[.32,(d,h)=>{colpoS(d,h,0,{f:1.8,q:.6,s:.6});colpoS(d,h,.055,{f:.88,q:1.1})}],arrocco:[.4,(d,h)=>{colpoS(d,h,0,{q:.85});colpoS(d,h,.13,{f:1.13,q:.95})}],
  scacco:[.75,(d,h)=>{notaS(d,h,.02,784,.13,.13);notaS(d,h,.09,1046.5,.12,.2)}],sale:[.9,(d,h)=>[523.3,659.3,784,1046.5].forEach((z,i)=>notaS(d,h,.03+i*.07,z,.1,.18))],
  bussa:[.42,(d,h)=>{colpoS(d,h,0,{f:.94,q:.9});colpoS(d,h,.15,{f:.94,q:1})}],poco:[1,(d,h)=>{for(let i=0;i<4;i++)colpoS(d,h,i*.21,{f:i%2?3.1:3.9,q:.5,s:.5})}],
  vinta:[1.7,(d,h)=>[261.6,329.6,392,523.3].forEach((z,i)=>notaS(d,h,i*.09,z,.09,.55,.012))],persa:[1.7,(d,h)=>[329.6,261.6,220].forEach((z,i)=>notaS(d,h,i*.13,z,.1,.55,.012))],pari:[1.4,(d,h)=>[293.7,293.7,440].forEach((z,i)=>notaS(d,h,i*.13,z,.09,.5,.012))]};
// il telefono lascia suonare solo dopo un tocco: al primo si prepara, e dopo una telefonata si risveglia
function svegliaS(){if(S.suoni===false)return;try{const c=Suoni.c||(Suoni.c=new(self.AudioContext||self.webkitAudioContext)({latencyHint:'interactive'}));if(c.state!=='running'&&!document.hidden)c.resume().catch(()=>{})}catch(e){}}
for(const e of['pointerup','touchend','click','keydown'])document.addEventListener(e,svegliaS,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{const c=Suoni.c;if(c)(document.hidden?c.suspend():c.resume()).catch(()=>{})});
function suona(k,q=1){try{const c=Suoni.c;if(S.suoni===false||!c||document.hidden)return;let b=Suoni.B[k];if(!b){const[t,f]=FATTIS[k],h=c.sampleRate;b=Suoni.B[k]=c.createBuffer(1,t*h|0,h);const d=b.getChannelData(0);f(d,h);for(let i=0,n=Math.min(400,d.length);i<n;i++)d[d.length-1-i]*=i/n}
  const via=()=>{const s=c.createBufferSource(),g=c.createGain();g.gain.value=.62*q;s.buffer=b;s.connect(g);g.connect(c.destination);s.start()},t0=performance.now();Suoni.detti=(Suoni.detti||[]).slice(-19).concat(k);c.state==='running'?via():c.resume().then(()=>{if(performance.now()-t0<400)via()}).catch(()=>{})}catch(e){}}
// una mossa: come suona lo dice la sua sigla. La stessa posizione si sente una volta sola
function suonaMossa(p){if(!p||!p.san||p.fen===Suoni.ult)return;Suoni.ult=p.fen;const s=p.san,q=Reg.on&&!Reg.ferma?.5:1;suona(/^O-O/.test(s)?'arrocco':/x/.test(s)?'presa':'mossa',q);if(/=/.test(s))suona('sale',q);if(/[+#]/.test(s))suona('scacco',q)}
// chiamata a ogni disegno: si sente solo la mossa che porta dalla posizione di prima a questa, non quando si torna indietro o si apre un'altra partita
function sentiM(p,u){const d=Suoni.p;if(d&&d.fen===p.fen)return;Suoni.p=p;const z=u&&d&&(d.leg||[]).some(m=>m.u===u)&&M.dopo(d.fen,u);if(z&&chiaveP(z.fen)===chiaveP(p.fen))suonaMossa({fen:p.fen,san:p.san||z.san});else Suoni.ult=''}
const suonaFine=v=>setTimeout(()=>suona(v===1?'vinta':v===0?'persa':'pari'),420);
// quando il tempo comincia a mancare si sente una volta sola, e di nuovo solo se intanto era risalito
function pocoS(k,t,soglia){if(t>soglia*1.5)Suoni.poco.delete(k);else if(t>0&&t<=soglia&&!Suoni.poco.has(k)){Suoni.poco.add(k);suona('poco')}}
