
// ---------- la voce: quella di Claude dove c'è, altrimenti quella del telefono se la si accende
const NUM=['','uno','due','tre','quattro','cinque','sei','sette','otto'],LETT={a:'a',b:'bi',c:'ci',d:'di',e:'e',f:'effe',g:'gi',h:'acca'},PAR={C:'cavallo',A:'alfiere',T:'torre',D:'donna',R:'re'};
// i nomi stranieri si scrivono in un modo e si dicono in un altro: così le voci italiane li leggono giusti
const DETTI={Spasskij:'Spaschi',Vasjukov:'Vasiukov',Petrosjan:'Petrosian',Najdorf:'Naidorf',Steinitz:'Stainiz',Zukertort:'Zuchertort',Anderssen:'Andersen',Dufresne:'Dufren',Pillsbury:'Pilsberi',Hastings:'Estings','Čigorin':'Cigorin','Reuben Fine':'Rubin Fain','José Raúl':'Hosé Raul','William Davies Evans':'Uilliam Devis Evans',McDonnell:'Mecdònel','Castellví':'Castelvì','Narcís Vinyoles':'Narsìs Vignòles',Fenollar:'Fenogliàr',Valencia:'Valensia',Rubinstein:'Rubinstain','István Abonyi':'Istvan Abogni',Abonyi:'Abogni','Zsigmond Barász':'Gigmond Baras',Mieses:'Mises','Ruy López':'Rui Lopes','Filippo II':'Filippo secondo',Siegbert:'Sigbert',Jacques:'Giac',Alexander:'Alecsander',Tarrasch:'Tàrrash','Georg Marco':'Gheorg Marco',Horatio:'Orèscio',Chamouillet:'Sciamuié',Westminster:'Uestminster',Cochrane:'Còcran',Moheschunder:'Moesciànder',Bannerjee:'Bànergi','Grünfeld':'Grunfeld',Alekhine:'Alèchin',Fajarowicz:'Faiaròvic',Judit:'Iùdit','Polgár':'Pòlgar',Polugaevskij:'Polugaièvschi',Garry:'Garri',Alexei:'Alecsèi',Shirov:'Scìrov',Angelova:'Anghèlova',Marshall:'Màrsciall',Savielly:'Savièlli',Tartakower:'Tartacòver',Bogoljubov:'Bogoliùbov',Euwe:'Éuve',Feldt:'Feld',Viswanathan:'Visvanàtan',Jadoul:'Giadùl',Michel:'Miscèl',Damaso:'Dàmaso','Ye Jiangchuan':'Ie Giangciuàn','Wang Zili':'Uang Zilì',Wang:'Uang',Wiesbaden:'Visbaden',Kieninger:'Chìninger',Flohr:'Flor',Spielmann:'Spilman','Opočenský':'Opocenschi',Vasilij:'Vasili',Anatolij:'Anatoli','Deep Blue':'Dip Blu','Hostouň':'Ostogn',Karel:'Càrel',Reinisch:'Rainis','Wilkes-Barre':'Uilcs Beri',Pennsylvania:'Pensilvània',Szymon:'Scimon',Winawer:'Vinàver','Café de la Régence':'Cafè de la Regians',Nimzowitsch:'Nimzòvic','Bletchley Park':'Blecli Parc','Milner-Barry':'Milner Beri',Stuart:'Stiùart','Alan Turing':'Alan Tiùring',Churchill:'Cèrcil','Downing Street':'Dàuning Strit','Chess Club':'Cess Clab'},CHID=new RegExp(Object.keys(DETTI).join('|'),'g');
function parlato(t){const q=(a,b)=>LETT[a]+' '+NUM[b],fin=(pr,s)=>(pr?', promuove a '+PAR[pr]:'')+(s==='+'?', scacco':s==='#'?', scacco matto':''),pre='(^|[^A-Za-zÀ-ÿ0-9])',post='(?:=([CATD]))?([+#])?(?![A-Za-z0-9])';
  return tip(t).replace(CHID,x=>DETTI[x]).replace(/[«»"“”]/g,'').replace(/\s*(\?\?|\?!|!!|!\?)/g,'').replace(/O-O-O/g,'arrocco lungo').replace(/O-O/g,'arrocco corto').replace(/(\d+)(?:\.|…)\s*(?=[CATDR]?[a-h1-8]?x?[a-h][1-8]|arrocco)/g,'mossa $1, ')
  .replace(new RegExp(pre+'([CATDR])([a-h]|[1-8])?(x)?([a-h])([1-8])'+post,'g'),(_,p,k,d,x,a,b,pr,s)=>p+PAR[k]+(d?' '+(LETT[d]||NUM[d]):'')+(x?' prende in ':' in ')+q(a,b)+fin(pr,s))
  .replace(new RegExp(pre+'([a-h])x([a-h])([1-8])'+post,'g'),(_,p,c,a,b,pr,s)=>p+'pedone '+LETT[c]+' prende in '+q(a,b)+fin(pr,s))
  .replace(new RegExp(pre+'([a-h])([1-8])'+post,'g'),(_,p,a,b,pr,s)=>p+q(a,b)+fin(pr,s))
  .replace(/\b(pedone|colonna) ([bcdfgh])\b/g,(_,x,a)=>x+' '+LETT[a]).replace(/(\d)\.(\d)(?= pedon)/g,'$1,$2').replace(/[★✓✕→]/g,'').replace(/\s+/g,' ').trim()}
// ---------- le voci che si scaricano: parlano su questo dispositivo, senza Claude e senza rete. Il lavoro lo fa la cartella voce/, che non dipende da questa pagina
const CARTE={sam:['Sam','wk','Voce maschile, calma'],maya:['Maya','wq','Voce femminile, calma'],omar:['Omar','bk','Voce maschile, profonda e lenta'],aliya:['Aliya','bq','Voce femminile, più lenta']},SALUTO='Ciao, sono il tuo maestro di scacchi. Prendiamoci il tempo che serve: guardiamo la posizione con calma, una mossa alla volta.';
const Vm=self.VoceMaestro?VoceMaestro({base:'voce/',lontano:NATIVA?SITO+'voce/':'',cambia:()=>voceCambiata(),interrotta(){if(Reg.on&&Reg.modo==='lib'&&!Reg.ferma)regiaPausa();else zittaVoce()}}):null;let preparo=false,primaV='',usavo=false,provaV='',lettoreV=null,misurata=false;
// chiLib è la voce scelta fra quelle scaricabili, usaLib dice se qui è pronta a parlare. «Calmo» è il passo naturale di queste voci
const chiLib=()=>{const k=String(S.timbro||'');return k.startsWith('lib:')&&CARTE[k.slice(4)]?k.slice(4):''},usaLib=()=>!!Vm&&!!chiLib()&&Vm.sa(),ritmoLib=()=>Math.max(.7,Math.min(1.8,S.ritmo/.9*(Reg.on?Reg.vel:1))),nomeLib=()=>(CARTE[chiLib()]||['La voce'])[0];
function staPreparando(s){preparo=s;document.documentElement.classList.toggle('prepara',s)}
// dice una frase con la voce scaricata: finita, zitta, gesto (serve un tocco) o guasta
async function diLib(x,x0){const t=++telTok;Vm.zitta();if(T&&T.active())T.stop().catch(()=>{});staPreparando(true);const f=Vm.prepara(x,chiLib()),r=await Vm.suona(f,{ritmo:ritmoLib(),parte(){if(t===telTok){staPreparando(false);statoVoce(true);if(x0)luciVoce(x0,{f,pace:Vm.ritmoOra})}}});if(t===telTok){staPreparando(false);statoVoce(false);if(r==='finita')luciFine();esitoLib(r)}return r}
function esitoLib(r){if(r==='gesto'){voceNota='Il telefono fa partire la voce solo dopo un tocco: tocca di nuovo per ascoltare.';vociScelta()}else if(r==='guasta')guastoLib();else if(r==='finita'){if(voceNota)voceNota='';misuraLib()}}
function guastoLib(){voceNota=`La voce di ${nomeLib()} qui non parte`+(Vm.guasta==='memoria'?', perché manca memoria libera':'')+(T?': continuo con quella di Claude.':telVoci.length?': continuo con quella del '+mioTel()+'.':': il commento resta scritto.');mettiSlot();pulsantiVoce();vociScelta()}
// quanto è svelta la voce su questo dispositivo: resta fra i dati della pagina, serve per regolarla
function misuraLib(){if(misurata||!db||!Vm.tempi)return;misurata=true;db.doc('maestro/voce').set({ora:new Date().toISOString(),voce:chiLib(),suoni:+Vm.tempi.suoni.toFixed(2),audio:+Vm.tempi.audio.toFixed(2),esame:JSON.stringify(Vm.esame||{}),nuclei:navigator.hardwareConcurrency||0,browser:navigator.userAgent.slice(0,200)}).catch(()=>{})}
function voceCambiata(){const k=Vm.stato+Vm.guasta+Vm.err,nuovo=k!==primaV,era=primaV;primaV=k;if($('lavoce').open)nuovo?disegnaVoci():avanzaVoci();else altreVoci(nuovo);if(FUORI)avvisaSF();if(!nuovo)return rigaVoce();
  if(usaLib()!==usavo){usavo=usaLib();mettiSlot()}pulsantiVoce();vociScelta();
  if(/^scarico/.test(era)&&Vm.stato==='pronta'){if(!chiLib())S.timbro='lib:sam';voceNota='';S.parla=true;salva();vociScelta();if($('lavoce').open)di(SALUTO,{forza:true,regia:true});else{Vm.apri(chiLib());eccomi()}}}
// se la voce scelta è già qui, si apre poco dopo la pagina: così la prima frase non fa aspettare. Uno scaricamento interrotto riprende da solo
function preparaLib(){if(Vm)Vm.controlla().then(()=>{if(Vm.stato==='assente'&&Vm.inSospeso())Vm.scarica();return attendiSF()}).then(()=>{if(usaLib()&&S.parla&&!document.hidden)Vm.apri(chiLib())})}
if(Vm)document.addEventListener('click',()=>{if(usaLib()&&S.parla)Vm.sblocca()},true);
const mb=x=>Math.ceil(x/1e6),scaricoLib=()=>`${mb(Vm.byte)} MB su ${mb(Vm.peso)}`;
function apriVoci(){rileggiVoci();if(Reg.on&&!Reg.ferma)regiaPausa();for(const d of document.querySelectorAll('dialog[open]'))d.close();chiudiAspetto();$('ritmo').value=String(S.ritmo);if(Vm&&Vm.stato==='controllo')Vm.controlla();vociScelta();$('lavoce').showModal();$('lavoce').scrollTop=0;disegnaVoci()}
// l'anteprima è una breve registrazione della voce: si ascolta senza scaricare niente
function zittaProva(){if(lettoreV)lettoreV.pause();if(provaV){provaV='';if($('lavoce').open)disegnaVoci();altreVoci(true)}}
function anteprima(k){if(provaV===k)return zittaProva();zittaVoce();const a=lettoreV=lettoreV||new Audio();a.onended=a.onerror=zittaProva;a.src=`voce/${k}.mp3`;provaV=k;disegnaVoci();a.play().catch(e=>{if(e.name!=='AbortError'&&provaV===k)zittaProva()})}
function scegliVoce(k){const era=chiLib();S.timbro='lib:'+k;voceNota='';if(Vm)Vm.riprova();cambiaTimbro();disegnaVoci();if(usaLib()){zittaProva();S.parla=true;pulsantiVoce();di(SALUTO,{forza:true,regia:true})}else if(era!==k||provaV!==k){provaV='';anteprima(k)}}
function avanzaVoci(){const p=$('vpacco').querySelector('p'),i=$('vpacco').querySelector('.avanza i');if(p&&Vm&&Vm.stato==='scarico')p.textContent=`Scarico le voci: ${scaricoLib()}. Tieni aperta la pagina: se si chiude, riparto da dove ero.`;if(i&&Vm)i.style.width=Vm.perc*100+'%'}
const carteVoci=()=>{const su=chiLib();return Object.entries(CARTE).map(([k,[nome,p,d]])=>{const r=el('div','vocer'+(su===k?' su':'')),b=bott(null,()=>scegliVoce(k),'sceglie'),i=new Image,a=bott(null,()=>anteprima(k),'prova',provaV===k?'ferma':'play');i.src=`img/i-${p}.webp`;i.alt='';b.append(i,el('b','',nome),el('small','',d));b.setAttribute('role','radio');b.setAttribute('aria-checked',su===k);a.setAttribute('aria-label',provaV===k?'Ferma '+nome:'Ascolta '+nome);r.append(b,a);return r})};
function disegnaVoci(){altreVoci(true);const su=chiLib(),st=Vm?Vm.stato:'senza',n=su?nomeLib():'',q=[],testo=x=>q.push(el('p','',x)),tasto=(t,f,c)=>q.push(bott(t,f,c));
  $('vcarte').replaceChildren(...carteVoci());
  const via=()=>Vm.cancella().then(()=>{voceNota='';mettiSlot();pulsantiVoce();vociScelta()}),scarica=()=>{Vm.sblocca();if(!chiLib()){S.timbro='lib:sam';cambiaTimbro()}Vm.scarica()},barra=()=>{const d=el('div','avanza'),i=el('i');i.style.width=Vm.perc*100+'%';d.append(i);q.push(d)};
  if(st==='senza')testo('Queste voci qui non funzionano: serve un telefono con iOS 16.4 o successivo, o un browser aggiornato.');
  else if(st==='controllo')testo('Controllo se le voci sono già qui…');
  else if(st==='scarico'){testo('');barra();tasto('Ferma',()=>Vm.fermaScarico(),'tenue')}
  else if(st==='assente'){const parte=Vm.perc>.001;
    testo(Vm.err==='rete'?`La rete si è interrotta. Ho già preso ${scaricoLib()}: riparto da lì.`:Vm.err==='spazio'?`Qui non c’è abbastanza spazio: servono ${mb(Vm.peso)} MB liberi.`:Vm.err==='persa'?'Il telefono ha cancellato una parte delle voci per fare spazio: vanno scaricate di nuovo.':Vm.err?`Lo scaricamento si è fermato (${Vm.err}).`:parte?`Ho già preso ${scaricoLib()}: riparto da lì.`:`Per far parlare ${n||'una di queste voci'} si scarica un file solo, che le contiene tutte e quattro: ${mb(Vm.peso)} MB, una volta sola. Poi parlano da qui, ${FUORI?'anche senza rete':'senza usare Claude e senza limiti'}. Meglio col Wi-Fi.`);
    if(parte)barra();tasto(parte?'Riprendi':'Scarica le voci',scarica,'pieno');if(parte)tasto('Cancella quello che ho preso',via,'testo')}
  else{testo(Vm.guasta?(Vm.guasta==='memoria'?`Le voci sono scaricate, ma questo ${mioTel()} non ha abbastanza memoria libera per farle parlare. Chiudi le altre app e riprova.`:`Le voci sono scaricate, ma non partono (${Vm.guasta}).`):`Le quattro voci sono su questo ${mioTel()}, pronte anche senza rete.`+(su?'':' Tocca quella che preferisci.'));
    if(Vm.guasta)tasto('Riprova',()=>{Vm.riprova();if(!chiLib())S.timbro='lib:sam';cambiaTimbro();di(SALUTO,{forza:true,regia:true})},'tenue');tasto(`Cancella le voci scaricate (${mb(Vm.peso)} MB)`,via,'testo')}
  $('vpacco').replaceChildren(...q);avanzaVoci()}
// ---------- la voce
// T è la voce di Claude, telVoci quelle del telefono o del browser. Sul telefono l'altoparlante lo disegna l'app: a ogni apertura parte spento, e solo chi ascolta può accenderlo
let T=null,suono={drawn:false,on:false},staParlando=false,telVoci=[],voceNota='',telTok=0,telU=[],voci=['buttery','airy','glassy','rounded'];
let voceVietata=false,voceLimite=0,voceOk=false,chiamata=null,accennato=false,senzaVoce=false,voceArrivata=null;const vocePronta=new Promise(r=>voceArrivata=()=>{voceOk=true;r()});
const sceltaTel=()=>telVoci.length>0&&String(S.timbro).startsWith('tel:'),usaTel=()=>!usaLib()&&telVoci.length>0&&(!T||sceltaTel()||Date.now()<voceLimite),dellApp=()=>!!T&&suono.drawn&&!sceltaTel()&&!usaLib();
const cePer=()=>!!T||telVoci.length>0||usaLib(),voceOn=()=>dellApp()?suono.on:cePer()&&S.parla,spenta=()=>dellApp()&&!suono.on,mioTel=()=>matchMedia('(pointer:coarse)').matches?'telefono':'computer';
function statoVoce(s){staParlando=s;pulsantiVoce()}
function pulsantiVoce(){const a=$('altop'),on=voceOn(),c=cePer(),prima=document.documentElement.classList.contains('voce-si');a.hidden=!c||dellApp();$('suono').classList.toggle('vuoto',!c);a.innerHTML=svg(on?'suono':'muto');a.classList.toggle('acceso',on);a.setAttribute('aria-label',on?'Spegni la voce del maestro':'Accendi la voce del maestro');a.setAttribute('aria-pressed',on);
  document.documentElement.classList.toggle('voce-si',c);document.documentElement.classList.toggle('parla',staParlando);if(prima!==c&&F[ctx]&&celle.length)tutto()}
// il posto dell'altoparlante dev'essere visibile prima di chiedere all'app di disegnarlo
async function mettiSlot(){if(!T||!T.soundButton)return false;$('suono').classList.remove('vuoto');const r=await T.soundButton(sceltaTel()||usaLib()?null:$('suono'),{tone:tono()}).catch(()=>false);if(r)suono.drawn=true;return r}
// voce spenta: lo dice, indica l'altoparlante e aspetta; appena è acceso fa quello che doveva fare
function chiama(f,muta,no){chiamata={f,muta,no:no||'Vai senza voce',c:ctx};mettiSlot();$('suono').classList.add('chiama');tutto();if(quota()>8)scorri({top:0,behavior:'smooth'})}
function smetti(){chiamata=null;$('suono').classList.remove('chiama')}
function accenna(){if(accennato||!cePer())return;accennato=true;$('suono').classList.add('chiama');setTimeout(()=>{if(!chiamata)$('suono').classList.remove('chiama')},7000)}
const invito=()=>chiamata.attende?{x:'Un attimo, preparo la voce…'}:{tit:'Accendi la voce',x:'Tocca l’altoparlante qui in alto e comincio a parlare. Si spegne da solo ogni volta che la pagina si riapre.',b:[[chiamata.no,()=>{const m=chiamata.muta;smetti();m()}],...(telVoci.length?[['Usa la voce del '+mioTel(),()=>{const f=chiamata.f;S.timbro='tel:'+telVoci[0].name;S.parla=true;smetti();cambiaTimbro();f()}]]:[]),...(Vm&&Vm.stato!=='senza'?[['Scegli un’altra voce',()=>{smetti();tutto();apriVoci()}]]:[])]};
function suonoCambiato(on){const c=chiamata;if(on){S.parla=true;smetti();if(c&&c.f)return c.f();if(!pronto)return}cambiaVoce(on)}
function cambiaTimbro(){if((sceltaTel()||usaLib())&&T&&suono.on&&T.mute)T.mute();if(Vm&&!chiLib())Vm.chiudi();mettiSlot();pulsantiVoce();vociScelta();salva()}
const daToccare=()=>!dellApp()&&(mioTel()==='telefono'||!/Chrome|Chromium|Edg/.test(navigator.userAgent));
const riga=(x,id,passo)=>({text:x.slice(0,1990),language:'it-IT',rate:Math.max(.7,Math.min(1.5,S.ritmo*(Reg.on?Reg.vel:1)*(passo||1))),gapBeforeMs:320,...(voci.includes(S.timbro)?{voice:S.timbro}:{}),...(id?{id}:{})});
function guastoVoce(e){const c=e&&e.code,poi=telVoci.length?': continuo con quella del '+mioTel()+'.':': il commento resta scritto.';
  if(c==='not_granted'){T=null;voceVietata=true;telVoci=[];voceNota='La lettura ad alta voce è spenta per questa pagina: si riaccende dal menu dei permessi dell’artefatto.'}
  else if(c==='unavailable'){T=null;voceNota='La voce di Claude adesso non è disponibile'+poi}
  else if(c==='rate_limited'){voceLimite=Date.now()+Math.max(6e4,e.retryAfterMs||6e5);voceNota='La voce di Claude ha raggiunto il suo limite per ora'+poi}
  else if(c==='busy')voceNota='Il microfono è in uso: quando hai finito tocca di nuovo play.';
  else if(c==='no_gesture')voceNota='Aspetta qualche secondo e tocca di nuovo play.';
  else if(c!=='stopped'){voceLimite=Date.now()+12e4;voceNota='La voce di Claude non risponde'+poi}
  pulsantiVoce();vociScelta()}
const voceTel=()=>telVoci.find(v=>'tel:'+v.name===S.timbro)||telVoci[0];
// il telefono fa partire la sua voce solo dopo un tocco: questo la prepara
function sbloccaTel(){try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}
function diTel(x,x0){return new Promise(ok=>{const t=++telTok,prima=speechSynthesis.speaking||speechSynthesis.pending;speechSynthesis.cancel();const f=x.replace(/([.!?…])\s+/g,'$1\n').split('\n').filter(Boolean);let i=0,g=0,detto='';const chi='tel:'+((voceTel()||{}).name||'');
  const passa=()=>{clearTimeout(g);if(t!==telTok)return ok(false);if(i>=f.length){statoVoce(false);luciFine();return ok(true)}const q=f[i++],u=new SpeechSynthesisUtterance(q),prima_=detto;detto+=q+' ';let fatto=false,da=0;const ancora=n=>{if(t===telTok&&Luci.oro&&Luci.oro.id===chi+t)luciAncora(pesa(prima_+q.slice(0,n)))},dopo=()=>{if(fatto)return;fatto=true;if(da)impara(chi,(performance.now()-da)*u.rate,pesa(q));clearTimeout(g);setTimeout(passa,140)};u.onstart=()=>{da=performance.now();ancora(0)};u.onboundary=e=>{if(e.name!=='sentence'&&e.charIndex>0)ancora(e.charIndex)};u.lang='it-IT';u.voice=voceTel();u.pitch=.85;u.rate=Math.max(.6,S.ritmo*(Reg.on?Reg.vel:1));
    u.onend=dopo;u.onerror=()=>{if(fatto)return;fatto=true;clearTimeout(g);if(t===telTok){telTok++;statoVoce(false)}ok(false)};telU=[u];g=setTimeout(dopo,q.length*140/u.rate+8000);if(i===1&&x0)luciVoce(x0,{id:chi+t,chi,pace:u.rate});speechSynthesis.speak(u)};statoVoce(true);prima?setTimeout(passa,60):passa()})}
// dice un testo; con dopo=true lo mette in coda a quello che sta già dicendo
async function di(x0,o={}){const x=parlato(x0||'');if(!x||(Reg.on&&!o.regia))return;
  if(spenta()){if(o.forza){for(const d of document.querySelectorAll('dialog[open]'))d.close();chiama(()=>{tutto();di(x0,o)},()=>tutto(),'Non ora')}else accenna();return}
  if(!voceOn()&&!o.forza)return;Luci.attesa=performance.now()+4500;
  if(usaLib()){const t=telTok;if(o.dopo)while((staParlando||preparo)&&t===telTok)await aspetta(120);if(t!==telTok||await diLib(x,x0)!=='guasta')return;if(spenta())return accenna()}
  if(T&&!usaTel()){const id='d:'+ ++Luci.conto,chi='claude:'+(S.timbro||''),r=riga(x,id);Luci.riga={id,t:x0,chi,pace:r.rate};try{const z=await(o.dopo&&T.active()?T.add([r]):T.speak([r]));if(z)impara(chi,z.playedMs*r.rate,pesa(x));if(Luci.oro&&Luci.oro.id===id)luciFine()}catch(e){if(e&&e.code==='stopped')return;guastoVoce(e);if(usaTel()&&(voceOn()||o.forza))await diTel(x,x0);else maestro()}}
  else if(telVoci.length){if(o.dopo&&staParlando){const t=telTok;while(staParlando&&t===telTok)await aspetta(120);if(t!==telTok)return}await diTel(x,x0)}}
function zittaVoce(){luciFine();Luci.attesa=0;telTok++;if(Vm)Vm.zitta();if(preparo)staPreparando(false);if(T&&T.active())T.stop().catch(()=>{});if(telVoci.length)speechSynthesis.cancel();if(!T||usaTel()||usaLib())statoVoce(false)}
const testoN=()=>{const n=X().N;return[n.dom?'':n.tit||(n.v&&TIPI[n.v]?TIPI[n.v][1]:''),n.dom?'':n.fb,n.dom?'':n.x,n.voce].filter(Boolean).map(t=>/[.!?…]$/.test(t)?t:t+'.').join(' ')};
// accendere o spegnere la voce non ferma la partita che si sta riguardando
function cambiaVoce(on){if(Reg.on&&!Reg.ferma){const s=Reg.src,k=Reg.vis;regiaAvvia(s,Math.max(0,on?k:k+1))}else if(on)di(testoN()||'Eccomi.');else zittaVoce()}
let rileggiVoci=()=>{};
function vociTelefono(){if(!('speechSynthesis'in window)||!window.speechSynthesis)return;const f=()=>{if(voceVietata)return;const no=/Eddy|Flo|Grand|Reed|Rocko|Sandy|Shelley/i,m=/Luca|Cosimo|Diego|Giuseppe|Rinaldo|Gianni|Calimero|Benigno|Lisandro/i,b=/premium|enhanced|natural|neural|siri|online|migliorata/i,p=v=>(b.test(v.name+v.voiceURI)?4:0)+(m.test(v.name)?2:0)+(v.localService?0:1);
    telVoci=speechSynthesis.getVoices().filter(v=>/^it/i.test(v.lang)&&!no.test(v.name)).sort((a,b)=>p(b)-p(a));pulsantiVoce();vociScelta()};f();rileggiVoci=()=>{if(!telVoci.length)f()};speechSynthesis.addEventListener?.('voiceschanged',f)}
async function collegaVoce(t){T=t;vociTelefono();
  if(T){T.onState(({state,reason})=>{if(T&&!usaTel()&&!usaLib())statoVoce(state==='speaking'||state==='starting');if(reason==='not_granted'||reason==='unavailable')guastoVoce({code:reason})});
    T.onLine&&T.onLine(({id})=>{if(!id)return;const r=Luci.riga;if(r&&r.id===id)luciVoce(r.t,r);else regiaRiga(id)});
    // i millisecondi già sentiti correggono l'orologio delle luci
    T.onPosition&&T.onPosition(({ms,id})=>{const O=Luci.oro;if(!O||!O.id||O.id!==id||O.fermo||ms<O.ms)return;O.um+=(ms-O.ms)*O.v;O.ms=ms;luciAncora(O.um)});
    try{if(await mettiSlot()&&T.onSound){T.onSound(({drawn,on})=>{const prima=suono.on;suono={drawn,on};pulsantiVoce();if(on!==prima)suonoCambiato(on);maestro()});await aspetta(80)}}catch(e){}
    T&&T.voices().then(v=>{if(v&&v.length)voci=v;vociScelta()}).catch(()=>{})}
  pulsantiVoce();vociScelta();voceArrivata();if(Reg.on&&Reg.modo==='muto'&&!Reg.ferma){if(voceOn())cambiaVoce(true);else if(!senzaVoce)accenna()}}
function vociScelta(){const s=$('timbro'),su=chiLib(),gr=(n,L)=>{const g=document.createElement('optgroup');g.label=n;g.append(...L.map(([v,t])=>{const e=el('option','',t);e.value=v;return e}));return g},r=[];
  if(su){const e=el('option','',nomeLib()+', scelta qui sopra');e.value='lib:'+su;r.push(e)}
  if(T)r.push(gr('Claude',[['','Quello che usi con Claude'],...voci.map(v=>[v,Mai(v)])]));if(telVoci.length)r.push(gr('Voce del '+mioTel(),telVoci.map(v=>['tel:'+v.name,v.name.replace(/\s*\(.*?\)/,'')])));
  s.replaceChildren(...r);const val=[...s.options].map(e=>e.value);s.value=val.includes(S.timbro)?S.timbro:val[0]??'';$('vopz').hidden=!cePer()&&!su;s.hidden=s.previousElementSibling.hidden=!T&&!telVoci.length;$('provavoce').hidden=!cePer();
  $('vstato').textContent=voceNota||(usaLib()?'':su&&cePer()?`Per ora parla ${T&&!usaTel()?'Claude':'il '+mioTel()}: ${nomeLib()} comincia appena il file è qui.`:!cePer()?(su?'':'Qui non trovo altre voci: finché non ne scarichi una il maestro scrive soltanto.'):spenta()?'Per sentire il maestro con la voce di Claude tocca l’altoparlante in alto. Si spegne da solo ogni volta che la pagina si riapre.':usaTel()?'Adesso parla il tuo '+mioTel()+(FUORI?'.':', gratis e senza Claude.'):'Adesso parla Claude. In italiano alcuni timbri possono suonare uguali. Se non senti niente, controlla il volume e che il telefono non sia in silenzioso.');rigaVoce()}
function rigaVoce(){$('vriga').textContent=(chiLib()?nomeLib()+(usaLib()?', su questo '+mioTel()+'.':Vm&&Vm.stato==='scarico'?`: scarico, ${Math.round(Vm.perc*100)}%.`:', da scaricare.'):usaTel()?'Quella del '+mioTel()+'.':T?'Quella di Claude.':'Nessuna: il maestro scrive soltanto.').replace(/\.$/,'')}
