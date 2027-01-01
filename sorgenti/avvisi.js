
// ---------- solo nella versione per GitHub: le notifiche. Arrivano anche con l'app chiusa: le riceve sw.js, e un tocco porta al punto giusto
let guaioA='',occupatoA=false;const avvisiCi=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,byteA=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
// quello che serve a sw.js per dire al server «consegnato» quando l'app è chiusa
const segnaSw=()=>conM(s=>Io.id?s.put({chi:[Io.id,Io.seg],casa:`${RETE.casa}/functions/v1/gioco?forceFunctionRegion=${RETE.zona}`},'io'):s.delete('io'),'readwrite','cose').catch(()=>{});
async function abbonaA(){const{chiave}=await chiamaR('avvisi'),g=await navigator.serviceWorker.ready;let s=await g.pushManager.getSubscription();const k=byteA(chiave);
  if(s&&s.options&&s.options.applicationServerKey&&String(new Uint8Array(s.options.applicationServerKey))!==String(k)){await s.unsubscribe();s=null}if(!s)s=await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});
  const j=s.toJSON(),r=await chiamaR('avvisi',{indirizzo:j.endpoint,p:j.keys.p256dh.replace(/=+$/,''),a:j.keys.auth.replace(/=+$/,'')});if(r.no)throw r;Object.assign(Io,{avvisi:true,avvisiQ:Date.now(),avvisiD:j.endpoint});salvaIo();await segnaSw()}
async function accendiAvvisi(si){if(occupatoA)return;guaioA='';
  if(!si){Io.avvisi=false;salvaIo();tutto();try{const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(s){await chiamaR('avvisi',{indirizzo:s.endpoint,via:true});await s.unsubscribe()}}catch(e){}return}
  if(!avvisiCi()){guaioA=mela&&!installata()?'Sull’iPhone le notifiche funzionano dall’app sulla schermata Home: tocca Condividi, poi «Aggiungi alla schermata Home», aprila da lì e accendile.':'Questo browser non sa ricevere notifiche.';return tutto()}
  // il permesso va chiesto subito, dentro il tocco: dopo un'attesa Safari non lo mostra più
  const chiede_=Notification.requestPermission();occupatoA=true;tutto();try{const p=await chiede_;if(p!=='granted')throw{no:'permesso'};if(!Io.nome)throw{no:'nome'};await iscriviR();await abbonaA();presenteR(true)}
  catch(e){guaioA=e&&e.no==='permesso'?Notification.permission==='denied'?`Le notifiche sono bloccate: riaccendile dalle impostazioni del ${mela?'telefono, in Notifiche, 64 Squares':'browser, per questo sito'}.`:'':e&&e.no||e instanceof TypeError||/arbitro/.test(e&&e.message)?guaioR(e):'Non riesco ad accendere le notifiche su questo dispositivo.'}occupatoA=false;filoR();tutto()}
const rigaA=()=>NATIVA?null:rigaV(!!Io.avvisi,accendiAvvisi,'Notifiche','Quando ti sfidano, ti scrivono, ti chiedono l’amicizia o tocca a te, anche con l’app chiusa',occupatoA),avvisoA=()=>NATIVA?el('p','nota_','Nell’app le notifiche non ci sono ancora: le sfide e i messaggi li trovi aprendola.'):guaioA?el('p','guaio',guaioA):null;
// l'iscrizione ogni tanto scade, o il permesso viene tolto: all'avvio si controlla
async function controllaA(){segnaSw();if(!Io.avvisi||!Io.campana||!avvisiCi())return;if(Notification.permission!=='granted'){Io.avvisi=false;return salvaIo()}try{const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(!s||s.endpoint!==Io.avvisiD||Date.now()-(Io.avvisiQ||0)>3*864e5)await abbonaA()}catch(e){}}
// una notifica toccata: apre la partita o la chat
async function vaiLink(h){if(h==='#amici'&&!Benv.passo){await allineaR();if(Chat.con)chiudiChat();return vaiAmiciR()}if(h==='#avvisi'&&!Benv.passo){Rete.quando=0;await allineaR();return mostraNovi()}const m=/^#(partita|chat)-([0-9a-f-]{36})$/.exec(h||'');if(!m||Benv.passo)return;await allineaR();if(Chat.con)chiudiChat();if(m[1]==='partita')Rete.L.has(m[2])?apriR(m[2]):vaiA('analisi');else{const a=Rete.A.find(a=>a.id===m[2]);a?apriChat(a):vaiA('profilo')}}
if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(typeof d.vai==='string')vaiLink(d.vai);if(d.posta)Chat.letta=rileggiM()});
