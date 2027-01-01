
// ---------- solo nella versione per GitHub: i vocali della chat. Il formato è uno solo, Opus dentro Ogg, come su WhatsApp: chi registra e chi ascolta usa i due componenti in vocali/, non quello che sa fare il telefono, e così iPhone e Android si capiscono sempre. Si caricano quando si apre una chat, e poi restano qui
// L'audio non sta dentro al messaggio: è fra le «cose» dell'archivio della chat, con la chiave voce:numero, e si legge solo per ascoltarlo. Ce lo mette anche sw.js, se il vocale arriva con una notifica. Il server lo tiene finché questo telefono non dice di averlo salvato
Object.assign(ICO,{microfono:'<rect x="9" y="3" width="6" height="11.500" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',cestino:'<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400L17.500 7M10.200 10.500v5.500M13.800 10.500v5.500"/>'});
const MAXV=60,RIGHEV=40,durataV=s=>(s/60|0)+':'+String(Math.floor(s%60)).padStart(2,'0'),chiaveV=id=>'voce:'+id,nomeVoc=s=>`Messaggio vocale (${durataV(s)})`;
const daTestoV=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),inTestoV=d=>{let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode(...d.subarray(i,i+32768));return btoa(s)};
// l'audio di un vocale: quello appena registrato, quello già salvato qui, o lo si va a prendere. Solo quando è salvato si dice al server che può buttarlo
const arrivoV=new Map,salvaVoce=(id,d)=>conM(s=>s.put(d,chiaveV(id)),'readwrite','cose');
function audioDi(m){if(m.v)return Promise.resolve(m.v.d);let p=arrivoV.get(m.id);if(!p){p=(async()=>{let d=await conM(s=>s.get(chiaveV(m.id)),'readonly','cose').catch(()=>null);if(!d&&!m.mia){const r=await chiamaR('senti',{quale:m.id});if(r.no)throw r;d=daTestoV(r.d);await salvaVoce(m.id,d)}if(!d)throw{no:'sparito'};return d})().finally(()=>arrivoV.delete(m.id));arrivoV.set(m.id,p)}return p}
// un vocale arrivato si prende subito. Chi ha un account può avere l'app aperta su due telefoni: prima di farlo buttare si lascia il tempo di prenderlo anche all'altro
function prendiV(id){const m=[...Chat.tutti.values()].flat().find(m=>m.id===id);if(!m)return;audioDi(m).then(()=>setTimeout(()=>chiamaR('ricevuti',{quali:[id]}).catch(()=>{}),Io.nick?15000:0),e=>{if(e&&e.no==='sparito')persoV(m)})}
function persoV(m){if(m.perso)return;m.perso=true;conM(s=>s.put(m)).catch(()=>{});aggiornaM()}
const svuotaM=()=>Promise.all([conM(s=>s.clear()),conM(s=>s.delete(IDBKeyRange.bound('voce:','voce;')),'readwrite','cose')]).then(rileggiM,()=>{});

// ---- ascoltare: un lettore solo per tutti. L'audio si apre qui e diventa un suono qualunque, che il telefono fa sentire anche col silenzioso
let apreV=null;const apritoreV=()=>apreV||(apreV=new Promise((si,no)=>{const s=el('script');s.src='vocali/ascolta.js';s.onload=()=>si(self['ogg-opus-decoder'].OggOpusDecoder);s.onerror=()=>{apreV=null;s.remove();no(Error('rete'))};document.head.append(s)}));
async function suonoV(d){const D=await apritoreV(),x=new D({sampleRate:24000});try{await x.ready;const r=await x.decodeFile(d),n=r.samplesDecoded,c=r.channelData[0];if(!n)throw Error('vuoto');const h=r.sampleRate,b=new DataView(new ArrayBuffer(44+n*2)),t=(i,s)=>{for(let k=0;k<4;k++)b.setUint8(i+k,s.charCodeAt(k))};
  t(0,'RIFF');b.setUint32(4,36+n*2,true);t(8,'WAVE');t(12,'fmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,h,true);b.setUint32(28,h*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);t(36,'data');b.setUint32(40,n*2,true);for(let i=0;i<n;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,c[i]))*32767,true);return new Blob([b.buffer],{type:'audio/wav'})}finally{x.free()}}
const MUTOV='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQgAAAAAAAAAAAAAAA==',Ascolto={a:null,id:0,con:'',vel:1,tok:0,pronti:new Map,prepara:false,giro:0};
function lettoreA(){if(Ascolto.a)return Ascolto.a;const a=Ascolto.a=new Audio();a.preload='auto';a.onplay=a.onpause=()=>{if(!Ascolto.prepara)segnaA()};
  // finito uno, parte quello dopo, se non è ancora stato ascoltato
  a.onended=()=>{if(!Ascolto.id||Ascolto.prepara)return;const L=Chat.tutti.get(Ascolto.con)||[],d=L[L.findIndex(m=>m.id===Ascolto.id)+1];fermaA();if(d&&d.voce&&!d.mia&&!d.sentito&&!d.perso)ascoltaV(d)};return a}
function fermaA(){Ascolto.tok++;if(!Ascolto.id)return;Object.assign(Ascolto,{id:0,con:'',prepara:false});Ascolto.a.pause();segnaA()}
// chi sta parlando smette: il maestro, un racconto, un altro vocale
function zittiV(){fermaA();if(Reg.on&&!Reg.ferma)regiaPausa();zittaVoce();zittaProva()}
// da: da che punto, fra 0 e 1. Toccando quello che sta andando si ferma, e poi riprende
async function ascoltaV(m,da){const a=lettoreA(),P=Ascolto;if(m.perso)return;
  if(P.id===m.id){if(P.prepara)return;if(da!=null&&a.duration){a.currentTime=da*a.duration;passoA();if(!a.paused)return}return a.paused?a.play().catch(()=>{}):a.pause()}
  zittiV();const t=P.tok;Object.assign(P,{id:m.id,con:m.con,prepara:true});segnaA();
  // il telefono lascia suonare solo dopo un tocco: mentre la voce si prepara parte un silenzio, e il permesso resta
  let u=P.pronti.get(m.id);if(!u){a.src=MUTOV;a.play().catch(()=>{})}
  try{if(!u){u=URL.createObjectURL(await suonoV(await audioDi(m)));P.pronti.set(m.id,u);if(P.pronti.size>6){const k=P.pronti.keys().next().value;URL.revokeObjectURL(P.pronti.get(k));P.pronti.delete(k)}}
    if(t!==P.tok)return;a.src=u;a.defaultPlaybackRate=a.playbackRate=P.vel;if(da){await new Promise(r=>{a.onloadedmetadata=r;setTimeout(r,1200)});if(t!==P.tok)return;if(a.duration)a.currentTime=da*a.duration}
    P.prepara=false;await a.play();if(!m.mia&&!m.sentito){m.sentito=true;conM(s=>s.put(m)).catch(()=>{})}segnaA()}
  catch(e){if(t!==P.tok)return;fermaA();if(e&&e.no==='sparito')return persoV(m);notiziaR(e&&e.name==='NotAllowedError'?'Tocca di nuovo per ascoltare':navigator.onLine===false||e instanceof TypeError||e&&e.name==='AbortError'?'Senza rete non riesco a prendere questo vocale':'Questo vocale non si apre')}}
const velocitaV=()=>{const P=Ascolto;P.vel=P.vel===1?1.5:P.vel===1.5?2:1;if(P.a)P.a.defaultPlaybackRate=P.a.playbackRate=P.vel;segnaA()};
// la riga che sta andando: quanto si è sentito, e il tasto
function passoA(){const P=Ascolto,a=P.a,b=P.id&&$('postal').querySelector(`.vocale[data-v="${P.id}"]`);if(!b||P.prepara)return;const q=a.duration?a.currentTime/a.duration:0;b.style.setProperty('--p',(q*100).toFixed(2)+'%');b.querySelector('.vtempo').textContent=durataV(a.currentTime)}
function segnaA(){const P=Ascolto,a=P.a;cancelAnimationFrame(P.giro);for(const b of $('postal').querySelectorAll('.vocale[data-v]')){const su=+b.dataset.v===P.id,va=su&&(P.prepara||!a.paused),k=b.querySelector('.vtasto'),q=b.querySelector('.vvel'),n=b.querySelector('.vnuovo');b.classList.toggle('attivo',su);b.classList.toggle('prepara',su&&P.prepara);
    if(k.dataset.i!==String(va)){k.dataset.i=va;k.innerHTML=svg(va?'pausa':'play');k.setAttribute('aria-label',(va?'Ferma il vocale, ':'Ascolta il vocale, ')+k.dataset.s+' secondi')}q.hidden=!su;q.textContent=String(P.vel).replace('.',',')+'×';if(su&&n)n.remove();if(!su){b.style.removeProperty('--p');b.querySelector('.vtempo').textContent=durataV(+k.dataset.s)}}
  const giro=()=>{passoA();P.giro=requestAnimationFrame(giro)};if(P.id&&!P.prepara){passoA();if(!a.paused)giro()}}
// com'è fatto: il tasto, l'onda, quanto dura. Se non è partito si tocca tutto per riprovare
const rigaV_=o=>[...o].map((c,i)=>{const h=3+parseInt(c,36)/35*23;return`M${2+i*4} ${(15-h/2).toFixed(1)}v${h.toFixed(1)}`}).join(''),ondaE=o=>{const d=el('div','vonda');d.innerHTML=(s=>s+s)(`<svg viewBox="0 0 ${RIGHEV*4} 30" aria-hidden="true"><path d="${rigaV_(o.replace(/[^0-9a-z]/g,'').slice(0,RIGHEV))}"/></svg>`);return d};
function fumettoV(m){const g=m.guasto,b=el(g?'button':'div','fumetto vocale'+(m.mia?' mio':'')+(g?' guasto':'')),c=el('div','vcorpo'),s=m.voce.s,giu=el('div','vgiu');if(m.perso){b.append(el('span','','Questo vocale non c’è più'),el('small','',oraM(m.quando)));return b}
  const o=ondaE(String(m.voce.o||''));giu.append(el('span','vtempo',durataV(s)));if(g)giu.append(el('small','',g+' Tocca per riprovare.'));else{b.dataset.v=m.id;const k=bott(null,()=>ascoltaV(m),'vtasto','play'),q=bott(null,velocitaV,'vvel');k.dataset.s=s;k.dataset.i='';q.hidden=true;q.setAttribute('aria-label','Velocità');if(!m.mia&&!m.sentito){const n=el('i','vnuovo');n.title='Da ascoltare';giu.append(n)}giu.append(q,el('small','',m.viaggia?'Parte…':oraM(m.quando)));b.append(k);
    const dove=e=>{const r=o.getBoundingClientRect();return Math.max(0,Math.min(.995,(e.clientX-r.left)/r.width))};o.onclick=e=>ascoltaV(m,dove(e));o.onpointermove=e=>{const a=Ascolto.a;if(e.buttons&&Ascolto.id===m.id&&!Ascolto.prepara&&a.duration){a.currentTime=dove(e)*a.duration;passoA()}}}
  c.append(o,giu);b.append(c);if(g){b.type='button';b.onclick=()=>{const L=Chat.tutti.get(m.con)||[];L.splice(L.indexOf(m),1);mandaV(Chat.con,m.v)}}return b}

// ---- mandare: si vede subito, e intanto viaggia
const NOV={sparito:'Non è più fra i tuoi amici.',troppo:'Troppi messaggi in poco tempo.',fila:'Ha già venti tuoi vocali da ascoltare.',pieno:'Il server adesso è pieno.',fermo:'La tua chat è spenta.'};
async function mandaV(a,v){if(!a||!v)return;const m={id:-Date.now(),con:a.id,mia:true,testo:nomeVoc(v.s),voce:{s:v.s,o:v.o},quando:Date.now(),letto:true,viaggia:true,v};mettiM(a.id,m);const vede=()=>{if(Chat.con&&Chat.con.id===a.id){disegnaChat();giuC()}};vede();
  try{const r=await chiamaR('vocale',{con:a.id,s:v.s,o:v.o,d:inTestoV(v.d)});if(r.no)throw r;const era=m.id;Object.assign(m,{id:r.m.id,quando:r.m.quando,voce:r.m.voce||m.voce,f:r.m.f,viaggia:false});if(Ascolto.id===era)Ascolto.id=m.id;const u=Ascolto.pronti.get(era);if(u){Ascolto.pronti.delete(era);Ascolto.pronti.set(m.id,u)}
    await salvaVoce(m.id,v.d).then(()=>conM(s=>s.put({...m,viaggia:undefined,v:undefined}))).then(()=>{delete m.v}).catch(()=>{})}
  catch(e){m.viaggia=false;m.guasto=e&&e.no==='muto'?primoR(a.nome)+' ha spento la chat.':NOV[e&&e.no]||'Non è partito.'}vede()}

// ---- registrare. Un tocco sul microfono e si parla a mani libere, poi si manda o si butta; oppure lo si tiene premuto: lasciandolo parte, scorrendo via si annulla
// st: prepara (il permesso, il componente), registra, chiude, pronto (fermo: un minuto è passato, o l'app è andata in secondo piano). x sono i fili del microfono, L quanto è forte la voce ogni cinquanta millesimi
const Mic={st:'',tok:0,con:null,x:null,L:[],t0:0,dito:null,salta:false,fine:null},micCi=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&self.AudioWorkletNode&&self.WebAssembly);
function spegniMic(x){if(!x)return;clearInterval(x.k);if(x.s)for(const t of x.s.getTracks()){t.onended=null;t.stop()}if(x.n)x.n.port.postMessage({command:'close'});if(x.c&&x.c.state!=='closed')x.c.close().catch(()=>{});if(x.luce){x.luce.release().catch(()=>{});x.luce=null}}
async function accendiMic(){const a=Chat.con;if(Mic.st||!a)return;const t=++Mic.tok,x=Mic.x={P:[],pos:0},vivo=()=>{if(t!==Mic.tok)throw 0};Object.assign(Mic,{st:'prepara',con:a,L:[],fine:null});disegnaMic();zittiV();
  try{x.s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});vivo();
    // il contesto nasce dopo il microfono: l'iPhone può cambiargli la frequenza, e uno nato prima suonerebbe storto
    const c=x.c=new(self.AudioContext||self.webkitAudioContext)();await Promise.all([Promise.race([c.resume(),aspetta(1500)]),c.audioWorklet.addModule('vocali/registra.js')]);vivo();if(c.state!=='running')throw Error('sospeso');
    const n=x.n=new AudioWorkletNode(c,'encoder-worklet',{numberOfOutputs:0,channelCount:1,channelCountMode:'explicit'}),q=c.createMediaStreamSource(x.s),z=c.createGain();x.m=c.createAnalyser();x.m.fftSize=1024;x.b=new Float32Array(1024);z.gain.value=0;
    await new Promise((si,no)=>{const k=setTimeout(()=>no(Error('lento')),6000);n.port.onmessage=({data:d})=>{if(d.message==='ready'){clearTimeout(k);si()}else if(d.message==='page'){x.P.push(d.page);x.pos=d.samplePosition}else if(d.message==='done'&&x.fatto)x.fatto()};
      n.port.postMessage({command:'init',originalSampleRate:c.sampleRate,encoderSampleRate:24000,encoderBitRate:20000,encoderApplication:2048,encoderComplexity:5,resampleQuality:4,numberOfChannels:1,maxFramesPerPage:40})});vivo();
    n.port.postMessage({command:'getHeaderPages'});q.connect(n);q.connect(x.m);x.m.connect(z);z.connect(c.destination);for(const k of x.s.getAudioTracks())k.onended=()=>fermaMic();
    Mic.st='registra';Mic.t0=performance.now();x.k=setInterval(misuraMic,50);vibraR();disegnaMic();if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{if(Mic.x===x&&Mic.st==='registra')x.luce=l;else l.release()}).catch(()=>{})}
  catch(e){spegniMic(x);if(t!==Mic.tok)return;Mic.st='';Mic.x=Mic.dito=null;disegnaMic();const n=e&&e.name;notiziaR(n==='NotAllowedError'||n==='SecurityError'?'Senza il microfono non posso registrare. Se l’hai bloccato, riaccendilo nelle impostazioni del '+mioTel():n==='NotFoundError'?'Qui non trovo nessun microfono':navigator.onLine===false?'Senza rete non posso registrare':'Il microfono non parte. Chiudi l’app, riaprila e riprova')}}
function misuraMic(){const x=Mic.x;if(!x||Mic.st!=='registra')return;x.m.getFloatTimeDomainData(x.b);let q=0;for(const v of x.b)q+=v*v;Mic.L.push(Math.sqrt(q/x.b.length));if(performance.now()-Mic.t0>=MAXV*1000)return fermaMic();righeMic()}
// l'onda da mandare: quaranta righe, ognuna alta quanto il momento più forte del suo pezzetto
const ondaV=L=>{const B=Array.from({length:RIGHEV},(_,i)=>{const a=Math.floor(i*L.length/RIGHEV),b=Math.max(a+1,Math.floor((i+1)*L.length/RIGHEV));return Math.max(0,...L.slice(a,b))}),m=Math.max(.004,...B);return B.map(v=>Math.round(35*(v/m)**.7).toString(36)).join('')};
function fermaMic(){if(Mic.st!=='registra')return Mic.fine;const x=Mic.x,L=Mic.L;Mic.st='chiude';clearInterval(x.k);disegnaMic();return Mic.fine=(async()=>{await aspetta(120);await Promise.race([new Promise(r=>{x.fatto=r;x.n.port.postMessage({command:'done'})}),aspetta(3000)]);spegniMic(x);
  let n=0;for(const p of x.P)n+=p.length;const d=new Uint8Array(n);n=0;for(const p of x.P){d.set(p,n);n+=p.length}if(Mic.x===x&&Mic.st==='chiude'){Mic.st='pronto';disegnaMic()}return{d,s:Math.max(1,Math.min(MAXV,Math.round(x.pos/48000))),o:ondaV(L),muto:!x.pos||!(Math.max(0,...L)>1e-5)}})()}
function buttaMic(){if(!Mic.st)return;Mic.tok++;const x=Mic.x;Object.assign(Mic,{st:'',x:null,dito:null,fine:null});spegniMic(x);disegnaMic()}
async function mandaMic(){if(Mic.st==='prepara')return;const a=Mic.con,f=fermaMic();if(!f)return buttaMic();Object.assign(Mic,{st:'',x:null,dito:null,fine:null});disegnaMic();const v=await f;if(v.muto)return notiziaR('Dal microfono non è arrivato niente. Chiudi l’app, riaprila e riprova');delete v.muto;mandaV(a,v)}
const secondiMic=()=>Mic.st==='registra'?(performance.now()-Mic.t0)/1000:Mic.L.length/20;
function righeMic(){const v=$('postav'),s=v.querySelector(':scope>svg'),q=secondiMic(),n=Math.max(4,Math.floor((s.clientWidth||120)/4)),L=Mic.L.slice(-n*2);v.querySelector('b').textContent=durataV(q);let p='';for(let i=0,k=Math.ceil(L.length/2);i<k;i++){const h=3+Math.min(1,(Math.max(L[i*2],L[i*2+1]||0)/.16)**.6)*23;p+=`M${(s.clientWidth||120)-2-(k-1-i)*4} ${(15-h/2).toFixed(1)}v${h.toFixed(1)}`}s.firstChild.setAttribute('d',p||'M0 0')}
function disegnaMic(){const b=$('postas').querySelector('[type=submit]'),v=$('postav'),on=!!Mic.st,mano=!!Mic.dito&&/prepara|registra/.test(Mic.st),i=on&&!mano||$('postax').value.trim()||!micCi()?'invia':'microfono';if(b.dataset.i!==i){b.dataset.i=i;b.innerHTML=svg(i)}b.setAttribute('aria-label',on?'Manda il vocale':i==='invia'?'Invia':'Registra un vocale');b.classList.toggle('preme',mano);v.hidden=!on;
  if(!on)return;const d=mano?'Scorri per annullare':Mic.st==='pronto'&&Mic.L.length>=MAXV*19?'Un minuto: è il massimo':Mic.st==='prepara'?'Accendo il microfono…':'';v.className=Mic.st+(mano?' tieni':'')+(d?' detto':'');v.querySelector('span').textContent=d;v.style.removeProperty('--dx');righeMic()}
// il dito sul microfono
function ditoMic(b){b.oncontextmenu=e=>e.preventDefault();let tS=0;b.onpointerdown=e=>{e.preventDefault();clearTimeout(tS);Mic.salta=false;if(e.button||Mic.st||$('postax').value.trim()||!micCi())return;Mic.salta=true;Mic.dito={id:e.pointerId,x:e.clientX,t:performance.now()};try{b.setPointerCapture(e.pointerId)}catch(_){}accendiMic()};
  b.onpointermove=e=>{const d=Mic.dito;if(!d||d.id!==e.pointerId)return;const q=Math.max(0,d.x-e.clientX);if(q>110){buttaMic();return vibraR()}$('postav').style.setProperty('--dx',-q+'px')};
  const su=(e,via)=>{const d=Mic.dito;tS=setTimeout(()=>{Mic.salta=false},350);if(!d||d.id!==e.pointerId)return;Mic.dito=null;if(!via&&Mic.st==='registra'&&performance.now()-d.t>500&&performance.now()-Mic.t0>700)return mandaMic();disegnaMic()};b.onpointerup=e=>su(e);b.onpointercancel=e=>su(e,true)}
{const v=$('postav'),k=bott(null,buttaMic,'','cestino');k.setAttribute('aria-label','Butta il vocale');k.onpointerdown=e=>e.preventDefault();v.append(k,el('i'),el('b','','0:00'));v.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><path/></svg>');v.append(el('span'));ditoMic($('postas').querySelector('[type=submit]'))}
// in secondo piano il telefono spegne il microfono: quello che c'è si tiene, e si può ancora mandare
document.addEventListener('visibilitychange',()=>{if(document.hidden)fermaMic()});
// i due componenti si preparano appena si apre una chat: così il primo vocale non fa aspettare
let caldoV=false;function scaldaV(){if(caldoV||!micCi())return;caldoV=true;setTimeout(()=>{apritoreV().catch(()=>{caldoV=false});fetch('vocali/registra.js').catch(()=>{caldoV=false})},700)}
