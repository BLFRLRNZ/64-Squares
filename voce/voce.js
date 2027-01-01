// La voce del maestro, dalla parte della pagina: scaricarla, tenerla, farla parlare. Il lavoro pesante lo fa lavoro.js, in tre lavoratori.
// Non dipende da Scacchi né da Claude: in un'altra pagina basta la cartella «voce» e, in indice.json, gli indirizzi dei pezzi.
//   const v = VoceMaestro({ base: 'voce/', cambia() { … } });   (con «lontano» i pezzi, che pesano, si prendono da un altro indirizzo)
//   await v.controlla(); v.scarica(); const f = v.prepara('Buongiorno.', 'sam'); await v.suona(f);
'use strict';
self.VoceMaestro = function (op = {}) {
  const base = new URL(op.base || 'voce/', document.baseURI).href;
  // quanto è svelta ogni voce, in lettere al secondo: serve a prevedere quanto dura una frase
  const LETTERE = { sam: 13.4, omar: 10, maya: 11.8, aliya: 10.1 };
  // stato: controllo, assente, scarico, pronta (sul dispositivo), apro, viva (in memoria), senza (questo browser non può)
  const V = { stato: 'controllo', perc: 0, peso: 0, byte: 0, err: '', guasta: '', ritmoOra: 1, ferma: false, parla: null };
  let I = null, scaricatore = null, S = null, A = null, apertura = null, conto = 0;
  const avvisa = () => op.cambia && op.cambia(V), stato = (s, x) => { V.stato = s; Object.assign(V, x); avvisa(); };
  const aspetta = ms => new Promise(r => setTimeout(r, ms));

  // piccoli promemoria su questo dispositivo
  const segno = (n, v) => { const k = 'scacchi-voce-' + n; try { if (v === undefined) return +localStorage.getItem(k) || 0; v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} return 0; };

  // ---------- l'archivio
  let db = null;
  const apriDb = () => db || (db = new Promise((ok, no) => { const r = indexedDB.open('scacchi-voce', 1); r.onupgradeneeded = () => r.result.createObjectStore('pezzi'); r.onsuccess = () => { r.result.onclose = () => { db = null; }; ok(r.result); }; r.onerror = () => { db = null; no(r.error); }; }));
  const archivio = async (modo, f) => { const d = await apriDb(); return new Promise((ok, no) => { const t = d.transaction('pezzi', modo), r = f(t.objectStore('pezzi')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
  const pezzi = () => ['suoni', 'audio'].flatMap(n => I[n].pezzi.map((p, k) => ({ ...p, k: n + '-' + String(k).padStart(2, '0'), u: new URL(p.u, op.lontano || base).href })));
  async function mancano() { const c = new Set(await archivio('readonly', s => s.getAllKeys())); return pezzi().filter(p => !c.has(I.tag + p.k)); }
  const conta = m => { const t = pezzi().reduce((a, p) => a + p.testo, 0); V.byte = V.peso * (V.perc = 1 - m.reduce((a, p) => a + p.testo, 0) / t); };

  // guarda che cosa c'è già qui
  async function controlla() {
    try {
      if (typeof WebAssembly === 'undefined' || typeof indexedDB === 'undefined' || typeof DecompressionStream === 'undefined' || !simd()) return stato('senza');
      if (!I) { const r = await fetch(base + 'indice.json'); if (!r.ok) throw Error('indice ' + r.status); I = await r.json(); V.peso = I.suoni.peso + I.audio.peso; }
      const m = await mancano(); conta(m); stato(m.length ? 'assente' : 'pronta');
    } catch (e) { stato('senza', { err: String((e && e.message) || e) }); }
  }
  // il motore usa le istruzioni a quattro corsie: iPhone con iOS 16.4 o successivo
  const simd = () => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } };

  let sorgente = null;
  async function lavoratore() {
    if (!sorgente) sorgente = Promise.all(['grafica.js', 'lavoro.js'].map(f => fetch(base + f).then(r => { if (!r.ok) throw Error('lavoro ' + r.status); return r.text(); }))).then(t => URL.createObjectURL(new Blob([t.join('\n')], { type: 'text/javascript' }))).catch(e => { sorgente = null; throw e; });
    return new Worker(await sorgente);
  }

  // ---------- scaricare: si può fermare e riprendere, e si riparte dai pezzi già presi
  async function scarica() {
    if (V.stato === 'scarico' || !I) return false;
    segno('scarica', 1); stato('scarico', { err: '' });
    try {
      const m = await mancano(), t = pezzi().reduce((a, p) => a + p.testo, 0), gia = t - m.reduce((a, p) => a + p.testo, 0);
      conta(m); avvisa();
      if (m.length) {
        // qui dentro non c'è spazio per tutto? meglio saperlo subito
        const e = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate().catch(() => null) : null;
        if (e && e.quota && e.quota - (e.usage || 0) < m.reduce((a, p) => a + p.byte, 0) * 1.02) throw Object.assign(Error('spazio'), { name: 'QuotaExceededError' });
        const w = scaricatore = await lavoratore();
        await new Promise((ok, no) => {
          w.onerror = e => { e.preventDefault && e.preventDefault(); no(Error(e.message || 'lavoratore')); };
          w.onmessage = ({ data: d }) => { if (d.avanza != null) { V.perc = Math.min(1, (gia + d.avanza) / t); V.byte = V.perc * V.peso; avvisa(); } if (d.finito) ok(); if (d.rotto) no(Object.assign(Error(d.rotto.testo), { name: d.rotto.nome })); };
          w.postMessage({ mestiere: 'scarico', lista: m, tag: I.tag });
        });
      }
      if ((await mancano()).length) throw Object.assign(Error('spazio'), { name: 'QuotaExceededError' });
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      V.perc = 1; V.guasta = ''; prova(0); segno('scarica', 0); stato('pronta'); return true;
    } catch (e) {
      const m = await mancano().catch(() => pezzi()); conta(m);
      if (!/rete|fetch|load|network|metà/i.test(e.message || '')) segno('scarica', 0);
      stato('assente', { err: e.name === 'AbortError' ? '' : e.name === 'QuotaExceededError' ? 'spazio' : /rete|fetch|load|network|metà/i.test(e.message || '') ? 'rete' : String(e.message || e) }); return false;
    } finally { if (scaricatore) scaricatore.terminate(); scaricatore = null; }
  }
  const ferma = () => { if (scaricatore) scaricatore.postMessage({ ferma: true }); };
  async function cancella() { zitta(); chiudi(); await archivio('readwrite', s => s.clear()).catch(() => {}); if (I) conta(pezzi()); V.guasta = ''; stato('assente', { err: '' }); }

  // ---------- aprire: 470 MB di memoria. Se la pagina muore tre volte di fila proprio mentre apre, questo telefono non la regge
  const prova = v => segno('prova', v);
  const sa = () => /pronta|apro|viva/.test(V.stato) && !V.guasta;
  function apri(voce) {
    if (V.stato === 'viva') return Promise.resolve(true);
    if (apertura) return apertura;
    if (V.stato !== 'pronta') return Promise.resolve(false);
    if (prova() > 2) { V.guasta = 'memoria'; avvisa(); return Promise.resolve(false); }
    prova(prova() + 1); stato('apro', { perc: 0 });
    return apertura = (async () => {
      let fatto = 0, s = null, a = null;
      try {
        [s, a] = await Promise.all([lavoratore(), lavoratore()]);
        const c = new MessageChannel(), via = (w, d, t) => new Promise((ok, no) => {
          w.onerror = e => { e.preventDefault && e.preventDefault(); no(Error(e.message || 'lavoratore')); };
          w.onmessage = ({ data: m }) => { if (m.carico) { fatto += m.carico; V.perc = fatto / V.peso; avvisa(); } if (m.esame) V.esame = m.esame; if (m.pronto) ok(); if (m.rotto) no(Object.assign(Error(m.rotto.testo), { name: m.rotto.nome })); };
          w.postMessage(d, t);
        });
        const di = n => ({ peso: I[n].peso, pezzi: I[n].pezzi.length, indice: I[n].indice }), comune = { motore: base + 'motore.wasm', tag: I.tag };
        await Promise.all([
          via(s, { mestiere: 'suoni', ...comune, nome: 'suoni', parte: di('suoni'), testi: base + 'testi.json', gettoni: I.gettoni, righe: I.righe, voce: voce || '', porta: c.port1 }, [c.port1]),
          via(a, { mestiere: 'audio', ...comune, nome: 'audio', parte: di('audio'), grafica: op.grafica || '', porta: c.port2 }, [c.port2])]);
        S = s; A = a;
        for (const w of [s, a]) { w.onmessage = ({ data }) => arriva(data); w.onerror = e => { e.preventDefault && e.preventDefault(); rotta(String(e.message || 'lavoratore')); }; }
        stato('viva', { perc: 1 }); setTimeout(() => prova(0), 8000); return true;
      } catch (e) {
        if (s) s.terminate(); if (a) a.terminate(); prova(0);
        const manca = /manca un pezzo|pezzi sbagliati/.test(e.message || ''); if (manca) await archivio('readwrite', q => q.clear()).catch(() => {});
        V.guasta = manca ? '' : e.name === 'RangeError' || /memor/i.test(e.message || '') ? 'memoria' : String(e.message || e);
        if (manca) conta(pezzi()); stato(manca ? 'assente' : 'pronta', { err: manca ? 'persa' : '' }); return false;
      } finally { apertura = null; }
    })();
  }
  function chiudi() { if (S) S.terminate(); if (A) A.terminate(); S = A = null; for (const f of frasi.values()) if (!f.fine) finisci(f, 'chiusa'); if (V.stato === 'viva') stato('pronta'); }
  function rotta(t) { V.guasta = /memor/i.test(t) ? 'memoria' : t; for (const f of frasi.values()) if (!f.fine) finisci(f, V.guasta); chiudi(); avvisa(); }

  // ---------- le frasi: ognuna arriva a pezzetti, e le ultime restano pronte per essere riascoltate
  const frasi = new Map();
  let svelta = segno('passo') || 1; // secondi di voce fatti in un secondo
  const sveglia = f => { const L = f.chi; f.chi = []; for (const g of L) g(); };
  const finisci = (f, guasta) => { f.fine = true; if (guasta) { f.guasta = guasta; frasi.delete(f.chiave); } sveglia(f); f.fatta(!guasta); };
  const attendi = f => new Promise(r => f.chi.push(r));
  function prepara(testo, voce = 'sam', lingua = 'it') {
    const chiave = voce + '|' + testo, gia = frasi.get(chiave);
    if (gia) { frasi.delete(chiave); frasi.set(chiave, gia); return gia; }
    const f = { id: ++conto, chiave, testo, voce, seg: [], voce: new Float32Array(72000), n: 0, arrivi: 0, inizio: 0, ultimo: 0, primo: 0, dur: 0, stima: testo.length / (LETTERE[voce] || 12) + .4, fine: false, guasta: '', chi: [] };
    f.pronta = new Promise(r => { f.fatta = r; }); frasi.set(chiave, f);
    // si tengono le ultime frasi, non più di un paio di minuti di voce
    let t = 0; for (const [k, q] of [...frasi].reverse()) { t += q.dur; if (q !== f && q.fine && q !== V.parla && (t > 120 || frasi.size > 24)) frasi.delete(k); }
    apri(voce).then(ok => { if (f.fine) return; if (!ok) return finisci(f, V.guasta || 'assente'); S.postMessage({ di: { id: f.id, testo, voce, lingua } }); });
    return f;
  }
  const trova = id => { for (const f of frasi.values()) if (f.id === id) return f; };
  function arriva(m) {
    if (m.esame) { V.esame = m.esame; return; }
    if (m.vel) { const v = 1 / Math.max(m.vel.suoni, m.vel.audio, .05); svelta = svelta * .5 + v * .5; V.svelta = svelta; V.tempi = m.vel; segno('passo', svelta.toFixed(2)); return; }
    const f = trova(m.id); if (!f) return;
    if (m.fine) prova(0);
    if (m.voce) { const d = new Int16Array(m.voce); if (f.n + d.length > f.voce.length) { const q = new Float32Array(Math.max(f.voce.length * 2, f.n + d.length)); q.set(f.voce.subarray(0, f.n)); f.voce = q; } for (let i = 0; i < d.length; i++) f.voce[f.n + i] = d[i] / 32768; f.n += d.length; f.seg.push(d.length); f.dur = f.n / 24000; f.ultimo = performance.now(); if (!f.arrivi++) { f.inizio = f.ultimo; f.primo = f.dur; } sveglia(f); }
    if (m.fine) { if (m.utili != null) f.n = Math.min(f.n, m.utili); f.voce = f.voce.slice(0, f.n); f.dur = f.n / 24000; finisci(f, f.n ? '' : 'muta'); }
    if (m.guasta) { finisci(f, m.guasta); rotta(m.guasta); }
  }
  // lascia perdere quello che non è ancora finito
  function lascia() { const L = [...frasi.values()].filter(f => !f.fine); if (!L.length) return; const via = L.map(f => f.id); if (S) S.postMessage({ via }); if (A) A.postMessage({ via }); for (const f of L) finisci(f, 'lasciata'); }

  // ---------- suonare: un flusso solo, senza stacchi. La voce arriva a pezzetti e si accoda al campione giusto; il ritmo cambia senza cambiare l'altezza
  // il telefono lascia partire l'audio solo se il primo avvio nasce da un tocco: da lì in poi resta sbloccato
  let ctx = null, giro = 0, corsa = null, riposo = 0, sbloccato = false, curo = false;
  function contesto() {
    if (ctx && ctx.state !== 'closed') return ctx;
    // così la voce si sente anche con il telefono in silenzioso, come un video
    try { navigator.audioSession.type = 'playback'; } catch (e) {}
    if (mela && !(navigator.audioSession && navigator.audioSession.type === 'playback')) silenziatore();
    const C = self.AudioContext || self.webkitAudioContext, c = ctx = new C({ latencyHint: 'playback' });
    // una telefonata, un'altra app che prende l'audio: se il flusso si ferma da solo lo si dice alla pagina
    c.onstatechange = () => { if (c !== ctx) return; if (V.ferma && c.state === 'running') return void c.suspend(); if (V.parla && corsa && corsa.partita && !V.ferma && !curo && !document.hidden && c.state !== 'running') { V.ferma = true; if (op.interrotta) op.interrotta(); } };
    return c;
  }
  // sugli iPhone senza navigator.audioSession lo stesso effetto si ottiene con un lettore che suona silenzio finché si parla
  const mela = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
  let lettoreMuto = null; const sottofondo = si => { if (lettoreMuto) si ? lettoreMuto.play().catch(() => {}) : lettoreMuto.pause(); };
  function silenziatore() { if (lettoreMuto) return; const n = 4800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), t = (p, x) => [...x].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0))); t(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 24000, true); v.setUint32(28, 48000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, n * 2, true); const a = lettoreMuto = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); a.loop = true; a.play().catch(() => { lettoreMuto = null; }); }
  const accendi = async c => { sottofondo(true); if (c.state === 'running') return true; await Promise.race([c.resume().catch(() => {}), aspetta(1200)]); return c.state === 'running'; };
  function sblocca() {
    if (sbloccato && ctx && ctx.state !== 'closed') return;
    const c = contesto();
    try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, c.sampleRate); s.connect(c.destination); s.start(0); c.resume().then(() => { sbloccato = true; addormenta(1500); }, () => {}); } catch (e) {}
  }
  // se nessuno parla per un po' il flusso si addormenta, così non disturba la musica delle altre app
  function addormenta(ms = 12000) { clearTimeout(riposo); riposo = setTimeout(() => { if (ctx && !V.parla && ctx.state === 'running') ctx.suspend().catch(() => {}); if (!V.parla) sottofondo(false); }, ms); }

  // da 24000 campioni al secondo a quelli del telefono, con un filtro che non sporca gli acuti
  const FASI = 256, GAMBE = 32; let filtro = null, filtroR = 0;
  function faiFiltro(R) { filtroR = R; const t = new Float32Array(FASI * GAMBE), fc = .47 * Math.min(1, R / 24000); for (let f = 0; f < FASI; f++) { let s = 0; for (let k = 0; k < GAMBE; k++) { const x = k - GAMBE / 2 + 1 - f / FASI, y = x === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * x) / (Math.PI * x), z = (x + GAMBE / 2) / GAMBE, w = z <= 0 || z >= 1 ? 0 : .42 - .5 * Math.cos(2 * Math.PI * z) + .08 * Math.cos(4 * Math.PI * z); s += t[f * GAMBE + k] = y * w; } for (let k = 0; k < GAMBE; k++) t[f * GAMBE + k] /= s; } return t; }
  // una frase in corsa: legge la voce già arrivata, la stira se serve, e la mette in fila nel flusso
  const N = 720, H = 360, D = 216, HANN = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)); // pezzi di 30 ms, sovrapposti a metà
  function faiCorsa(c, f, inizio = 0) {
    const R = c.sampleRate, passo = 24000 / R, g = c.createGain(); g.connect(c.destination); if (filtroR !== R) filtro = faiFiltro(R);
    const K = { partita: false, affamata: false, fine: 0, finita: false }, vivi = new Set();
    let a = inizio, nat = inizio, primo = true, coda = new Float32Array(H), st = new Float32Array(48000), sn = GAMBE / 2 - 1, da = 0, pos = GAMBE / 2 - 1, i0 = 0, esaurita = false;
    const x = i => i < f.n ? f.voce[i] : 0;
    // dove attaccare il prossimo pezzo: il punto, vicino a quello ideale, in cui l'onda continua meglio quella di prima
    function cerca(ideale) {
      const v = f.voce, lo = Math.max(0, Math.round(ideale) - D), hi = Math.min(f.n - N, Math.round(ideale) + D); if (hi <= lo) return Math.max(0, Math.min(nat, f.n - 1));
      let m = nat, mv = -1e30; const giudica = (s, q) => { let r = 0, e = 1; for (let i = 0; i < H; i += q) { const y = v[s + i]; r += v[nat + i] * y; e += y * y; } return r / Math.sqrt(e); };
      for (let s = lo; s <= hi; s += 6) { const r = giudica(s, 3); if (r > mv) { mv = r; m = s; } }
      mv = -1e30; for (let s = Math.max(lo, m - 5), z = Math.min(hi, m + 5); s <= z; s++) { const r = giudica(s, 1); if (r > mv) { mv = r; m = s; } }
      return m;
    }
    // aggiunge 15 ms di voce stirata; falso se manca ancora voce da leggere
    function pezzo() {
      const r = V.ritmoOra, ideale = a; if (!f.fine && ideale + D + N > f.n) return false;
      if (nat >= f.n && f.fine) { if (!esaurita) { spingi(coda); esaurita = true; } return false; }
      const s = primo || r === 1 || Math.abs(ideale - nat) < 1 ? nat : nat + N > f.n ? nat : cerca(ideale), o = new Float32Array(H), z = coda; coda = new Float32Array(H);
      for (let i = 0; i < H; i++) { o[i] = primo ? x(s + i) : z[i] + x(s + i) * HANN[i]; coda[i] = x(s + H + i) * HANN[H + i]; }
      primo = false; nat = s + H; a = (r === 1 ? s : ideale) + H * r; spingi(o); return true;
    }
    function spingi(o) { if (sn + o.length > st.length) { const via = Math.max(0, Math.floor(pos) - GAMBE); st.copyWithin(0, via, sn); sn -= via; pos -= via; } if (sn + o.length > st.length) { const q = new Float32Array(st.length * 2); q.set(st.subarray(0, sn)); st = q; } st.set(o, sn); sn += o.length; }
    // un blocco per il flusso: al massimo m campioni del telefono
    function blocco(m) {
      while (!esaurita && (sn - GAMBE / 2 - pos) / passo < m) if (!pezzo()) break;
      if (esaurita && !K.finita) { K.finita = true; spingi(new Float32Array(GAMBE)); }
      const n = Math.min(m, Math.floor((sn - GAMBE / 2 - 1 - pos) / passo)); if (n <= 0) return null;
      const y = new Float32Array(n);
      for (let i = 0; i < n; i++) { const p = pos + i * passo, b = Math.floor(p), h = Math.floor((p - b) * FASI + .5), q = h === FASI ? 1 : 0, t = (h === FASI ? 0 : h) * GAMBE, l = b + q - GAMBE / 2 + 1; let v = 0; for (let k = 0; k < GAMBE; k++) v += st[l + k] * filtro[t + k]; y[i] = v; }
      pos += n * passo; return y;
    }
    // tiene pronta la voce per il prossimo secondo; se la voce tarda, aspetta di averne un po' prima di riprendere
    K.riempi = () => {
      const lontano = document.hidden ? 3 : 1; let messi = 0;
      if (K.affamata && !puo(f, nat / 24000)) return 0; K.affamata = false;
      for (;;) {
        const ora = c.currentTime; if (i0 && i0 / R - ora > lontano) break;
        const y = blocco(Math.round(R * .12)); if (!y) { if (!K.finita && i0 && i0 / R - ora < .03) K.affamata = true; break; }
        if (!i0 || i0 / R < ora + .008) i0 = Math.ceil((ora + (i0 ? .05 : .07)) * R);
        const b = c.createBuffer(1, y.length, R); b.getChannelData(0).set(y);
        const s = c.createBufferSource(); s.buffer = b; s.connect(g); s.onended = () => { vivi.delete(s); s.disconnect(); }; vivi.add(s); s.start(i0 / R); i0 += y.length; messi++;
        K.partita = true; K.fine = i0 / R;
      }
      return messi;
    };
    K.letto = () => nat;
    K.ferma = () => { try { const t = c.currentTime; g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + .02); } catch (e) {} const L = [...vivi]; vivi.clear(); setTimeout(() => { for (const s of L) { s.onended = null; try { s.stop(); } catch (e) {} s.disconnect(); } g.disconnect(); }, 60); };
    return K;
  }
  function basta() { giro++; V.parla = null; V.ferma = false; if (corsa) corsa.ferma(); corsa = null; addormenta(); }
  function zitta() { basta(); lascia(); }
  function pausa() { V.ferma = true; if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }
  function riprendi() { V.ferma = false; if (ctx && V.parla) ctx.resume().catch(() => {}); }
  function ritmo(r) { V.ritmoOra = r; }
  // si parte (o si riparte, se la voce era rimasta indietro) quando quello che manca arriverà in tempo, senza buchi. La velocità è la più bassa fra quella solita e quella di adesso
  const puo = (f, letto = 0) => {
    if (f.fine) return true;
    const adesso = f.arrivi > 3 ? (f.dur - f.primo) / Math.max(.05, (f.ultimo - f.inizio) / 1000) : 9, g = Math.min(1, .92 * Math.min(svelta, adesso) / V.ritmoOra), pronta = f.dur - letto;
    return pronta > (letto ? .55 : .3) && pronta >= (Math.max(f.stima, f.dur + .4) - letto) * (1 - g) - (letto ? 0 : .15);
  };
  // risponde: finita, zitta (interrotta), gesto (serve un tocco), guasta
  async function suona(f, o = {}) {
    basta(); clearTimeout(riposo); const t = giro, mia = () => t === giro; V.parla = f; if (o.ritmo) ritmo(o.ritmo);
    while (mia() && !puo(f)) await attendi(f);
    if (!mia()) return 'zitta';
    if (f.guasta) { V.parla = null; return f.guasta === 'lasciata' || f.guasta === 'chiusa' ? 'zitta' : f.guasta === 'muta' ? 'finita' : 'guasta'; }
    while (mia() && V.ferma) await aspetta(50);
    if (!mia()) return 'zitta';
    let c = contesto(), K = null, detto = false, visto = -1, quando = performance.now(), tentativi = 0;
    if (!await accendi(c)) { if (!mia()) return 'zitta'; if (!V.ferma) { sbloccato = false; basta(); return 'gesto'; } }
    if (!mia()) return 'zitta';
    K = corsa = faiCorsa(c, f);
    for (;;) {
      if (!mia()) return 'zitta';
      if (V.ferma || document.hidden && c.state !== 'running') { quando = performance.now(); await aspetta(60); continue; }
      if (c.state === 'running') K.riempi(); else c.resume().catch(() => {});
      if (K.partita && !detto) { detto = true; if (o.parte) o.parte(); }
      const ora = c.currentTime;
      if (K.finita && ora >= K.fine + Math.min(.3, c.outputLatency || c.baseLatency || 0)) break;
      // l'orologio del flusso non cammina più: prima lo si sveglia, poi se ne fa uno nuovo
      if (ora !== visto) { visto = ora; quando = performance.now(); }
      else if (performance.now() - quando > 1600) { quando = performance.now(); if (++tentativi > 3) { sbloccato = false; basta(); return 'gesto'; }
        curo = true;
        if (tentativi === 1) { await Promise.race([c.suspend().catch(() => {}), aspetta(500)]); await accendi(c); curo = false; }
        else { const via = c, n = K.letto(); K.ferma(); ctx = null; via.close().catch(() => {}); c = contesto(); const ok = await accendi(c); curo = false; if (!mia()) return 'zitta'; if (!ok) { sbloccato = false; basta(); return 'gesto'; } K = corsa = faiCorsa(c, f, n); }
      }
      await (K.affamata || !K.partita ? Promise.race([attendi(f), aspetta(80)]) : aspetta(70));
    }
    V.parla = null; corsa = null; addormenta(); if (detto) prova(0); return 'finita';
  }
  addEventListener('pagehide', () => prova(0));
  // quando l'app va dietro alle altre si libera la memoria, se nessuno sta parlando
  document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(() => { if (document.hidden && !V.parla && V.stato === 'viva') chiudi(); }, 4000); });

  return Object.assign(V, { controlla, scarica, fermaScarico: ferma, cancella, sa, apri, chiudi, prepara, suona, zitta, pausa, riprendi, ritmo, sblocca, inSospeso: () => segno('scarica') > 0, riprova() { prova(0); V.guasta = ''; avvisa(); } });
};
