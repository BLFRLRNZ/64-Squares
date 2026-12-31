// La voce del maestro: la parte pesante, fuori dalla pagina. Questo file fa tre mestieri, uno per lavoratore:
//   scarico  prende i pezzi della voce, li controlla e li conserva su questo dispositivo
//   suoni    legge il testo e sceglie i suoni, un fotogramma (80 millesimi di secondo) alla volta
//   audio    trasforma i suoni in voce e la consegna man mano, tutta di seguito (con grafica.js, se la scheda grafica lo permette)
// Modello: Libra-TTS di Ekam Brar, nato da Qwen3-TTS di Alibaba (tutti e due Apache 2.0, vedi licenza.txt).
// I pesi sono stati compressi a 8 bit; il motore (motore.wasm) è scritto apposta per questa voce.
'use strict';
const CAMPIONI = 24000;

// ---------- l'archivio sul dispositivo
const apriArchivio = () => new Promise((ok, no) => {
  const r = indexedDB.open('scacchi-voce', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('pezzi');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error || Error('archivio chiuso'));
});
const archivio = (d, modo, f) => new Promise((ok, no) => {
  const t = d.transaction('pezzi', modo), r = f(t.objectStore('pezzi'));
  t.oncomplete = () => ok(r && r.result);
  t.onerror = t.onabort = () => no(t.error || Error('archivio'));
});
const aspetta = ms => new Promise(r => setTimeout(r, ms));

// ---------- scarico
// ogni pezzo è un JSON: i dati stanno in "dati", compressi senza perdita e scritti in base64. Se nell'indice è «nudo», il file sono direttamente i dati compressi
const T64 = new Uint8Array(256);
'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('').forEach((c, i) => T64[c.charCodeAt(0)] = i);
async function apriPezzo(b, byte) {
  const a = new TextDecoder().decode(b.subarray(0, 300)).indexOf('"dati":"') + 8, z = b.length - 2;
  if (a < 8) throw Error('pezzo rovinato');
  const uguali = b[z - 1] === 61 ? (b[z - 2] === 61 ? 2 : 1) : 0, n = (z - a) / 4 * 3 - uguali, o = new Uint8Array(n);
  for (let i = a, j = 0; i < z; i += 4) {
    const v = T64[b[i]] << 18 | T64[b[i + 1]] << 12 | T64[b[i + 2]] << 6 | T64[b[i + 3]];
    o[j++] = v >> 16; if (j < n) o[j++] = v >> 8; if (j < n) o[j++] = v;
  }
  return sgonfia(o, byte);
}
async function sgonfia(o, byte) {
  const x = await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  if (x.byteLength !== byte) throw Error('pezzo rovinato');
  return x;
}
let fermaScarico = null;
async function scarico({ lista, tag }) {
  const d = await apriArchivio(), via = new AbortController(), ricevuti = {};
  let i = 0, ultimo = 0;
  fermaScarico = () => via.abort();
  const avanza = () => { const o = Date.now(); if (o - ultimo < 120) return; ultimo = o; let s = 0; for (const k in ricevuti) s += ricevuti[k]; postMessage({ avanza: s }); };
  const pezzo = async p => {
    ricevuti[p.k] = 0;
    const r = await fetch(p.u, { signal: via.signal });
    if (!r.ok) throw Error('rete ' + r.status);
    const b = new Uint8Array(p.testo); let n = 0;
    if (r.body && r.body.getReader) {
      const l = r.body.getReader();
      for (;;) { const { done, value } = await l.read(); if (done) break; if (n + value.length > b.length) throw Error('pezzo rovinato'); b.set(value, n); n += value.length; ricevuti[p.k] = n; avanza(); }
    } else { const v = new Uint8Array(await r.arrayBuffer()); if (v.length > b.length) throw Error('pezzo rovinato'); b.set(v); n = v.length; }
    if (n !== b.length) throw Error('pezzo a metà');
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
    if (h !== p.sha) throw Error('pezzo rovinato');
    const x = await (p.nudo ? sgonfia : apriPezzo)(b, p.byte);
    await archivio(d, 'readwrite', s => s.put(x, tag + p.k));
    ricevuti[p.k] = p.testo; ultimo = 0; avanza();
  };
  // tre pezzi per volta; se la rete cade si riprova, con calma, quattro volte
  const uno = async () => {
    while (i < lista.length) {
      const p = lista[i++];
      for (let volta = 0; ; volta++) {
        try { await pezzo(p); break; }
        catch (e) { ricevuti[p.k] = 0; if (via.signal.aborted || (e && e.name === 'QuotaExceededError') || volta > 3) { via.abort(); throw e; } await aspetta(700 * 2 ** volta); }
      }
    }
  };
  const esiti = await Promise.allSettled([uno(), uno(), uno()]), male = esiti.filter(e => e.status === 'rejected').map(e => e.reason);
  if (!male.length) return postMessage({ finito: true });
  const e = male.find(e => e && e.name === 'QuotaExceededError') || male.find(e => e && e.name !== 'AbortError') || male[0];
  postMessage({ rotto: { nome: (e && e.name) || '', testo: String((e && e.message) || e) } });
}

// ---------- il motore: i pezzi passano uno alla volta dall'archivio alla sua memoria, così non se ne tiene mai una seconda copia
async function monta({ motore, tag, nome, parte }) {
  const d = await apriArchivio(), r = await fetch(motore);
  if (!r.ok) throw Error('motore ' + r.status);
  const mod = await WebAssembly.compile(await r.arrayBuffer());
  const { exports: E } = await WebAssembly.instantiate(mod, { m: { log: Math.log, cos: Math.cos, sin: Math.sin, pow: Math.pow } });
  // tutta la memoria si chiede in una volta sola: farla crescere dopo, su certi telefoni, vorrebbe dire copiarla
  const tutta = E.alloca(parte.peso + (nome === 'suoni' ? 53e6 : 20e6)) >>> 0;
  if (!tutta) throw RangeError('memoria');
  E.libera(tutta);
  const p = E.alloca(parte.peso) >>> 0;
  let o = 0, prossimo = null;
  const leggi = k => archivio(d, 'readonly', s => s.get(tag + nome + '-' + String(k).padStart(2, '0')));
  for (let k = 0; k < parte.pezzi; k++) {
    const x = await (prossimo || leggi(k));
    prossimo = k + 1 < parte.pezzi ? leggi(k + 1) : null;
    if (prossimo) prossimo.catch(() => {});
    if (!x || !x.byteLength) throw Error('manca un pezzo');
    new Uint8Array(E.memory.buffer, p + o, x.byteLength).set(new Uint8Array(x));
    o += x.byteLength;
    postMessage({ carico: x.byteLength });
  }
  d.close();
  if (o !== parte.peso) throw Error('pezzi sbagliati');
  const a = E.alloca(4 * parte.indice.length) >>> 0;
  if (!a) throw RangeError('memoria');
  new Uint32Array(E.memory.buffer, a, parte.indice.length).set(parte.indice.map(x => p + x));
  return { E, a, p };
}
// lascia passare i messaggi in arrivo senza perdere tempo
const canale = new MessageChannel();
let sveglia = null;
canale.port1.onmessage = () => { const f = sveglia; sveglia = null; if (f) f(); };
const respira = () => new Promise(r => { sveglia = r; canale.port2.postMessage(0); });

// ---------- dal testo ai gettoni (BPE di Qwen, con un elenco ridotto a italiano e inglese) e al copione di una frase
const VOCI = ['nina', 'sofia', 'aliya', 'omar', 'jon', 'bob', 'maya', 'sam'], STILE = 'calm and soothing';
function lettore(G) {
  const pos = new Map(G.sim.map((s, i) => [s, i])), fus = new Map(), by = [], mem = new Map(), enc = new TextEncoder();
  for (let i = 0, r = 0; i < G.fus.length; i += 3, r++) fus.set(G.fus[i] * 65536 + G.fus[i + 1], [r, G.fus[i + 2]]);
  const buoni = i => i > 32 && i < 127 || i > 160 && i < 173 || i > 173;
  for (let i = 0, n = 0; i < 256; i++) by[i] = String.fromCharCode(buoni(i) ? i : 256 + n++);
  const RE = /(?:'s|'t|'re|'ve|'m|'ll|'d)|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/giu;
  function bpe(w) {
    const gia = mem.get(w); if (gia) return gia;
    const p = [...enc.encode(w)].map(b => pos.get(by[b])).filter(x => x !== undefined);
    for (;;) {
      let m = 1e9, k = -1, c = 0;
      for (let i = 0; i + 1 < p.length; i++) { const f = fus.get(p[i] * 65536 + p[i + 1]); if (f && f[0] < m) { m = f[0]; k = i; c = f[1]; } }
      if (k < 0) break; p.splice(k, 2, c);
    }
    mem.set(w, p); return p;
  }
  const gettoni = t => (t.normalize('NFC').replace(/[’‘]/g, "'").match(RE) || []).flatMap(bpe);
  // gettoni fissi: 0 pausa, 1 inizio, 2 fine, 3 im_start, 4 im_end, 5 user, 6 assistant, 7 a capo
  // righe fisse dopo i 2048 suoni: pad, bos, think, think_bos, think_eos, italiano, inglese, poi le voci
  const R = k => 2048 + k;
  return (t, voce, lingua) => {
    const o = [], p = (a, b = -1) => o.push([a, b]);
    p(3); p(5); p(7); for (const s of gettoni(STILE)) p(s); p(4); p(7); p(3); p(6); p(7);
    const fisse = o.length + 6;
    p(0, R(2)); p(0, R(3)); p(0, R(lingua === 'en' ? 6 : 5)); p(0, R(4)); p(0, R(7 + VOCI.indexOf(voce))); p(1, R(0));
    for (const s of gettoni(t)) p(s, R(0));
    p(2, R(0)); p(0, R(1));
    return { posti: o, fisse };
  };
}
// i discorsi lunghi si dicono a frasi intere, al massimo duecento caratteri per volta
function spezza(t) {
  const f = t.match(/[^.!?…]+[.!?…]*[»”"]?\s*/g) || [t], o = [];
  for (let x of f) {
    while (x.length > 230) { let k = Math.max(x.lastIndexOf(', ', 210), x.lastIndexOf('; ', 210), x.lastIndexOf(': ', 210)); if (k < 60) k = x.lastIndexOf(' ', 210); if (k < 1) k = 210; o.push(x.slice(0, k + 1)); x = x.slice(k + 1); }
    if (o.length && o[o.length - 1].length + x.length <= 200) o[o.length - 1] += x; else o.push(x);
  }
  return o.map(x => x.trim()).filter(x => /[\p{L}\p{N}]/u.test(x));
}
const seme = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0) % 1000003 + 1; };

// ---------- suoni
async function suoni(m) {
  const { E, a } = await monta(m), I = m.parte;
  if (E.monta(a, 420, m.gettoni, m.righe) !== I.indice.length) throw Error('motore e pesi non vanno insieme');
  const rg = await fetch(m.testi); if (!rg.ok) throw Error('testi ' + rg.status);
  const copione = lettore(await rg.json()), porta = m.porta, coda = [], tolti = new Set();
  let fissa = '', gira = false;
  // l'inizio è sempre uguale per la stessa voce: si legge una volta sola
  async function inizio(c, chi) { if (fissa === chi) return E.riavvolgi(c.fisse); fissa = ''; for (let k = 0; k < c.fisse; k++) { E.copione(c.posti[k][0], c.posti[k][1], 0); if (k % 3 === 2) await respira(); } fissa = chi; }
  async function dici(j) {
    const via = () => tolti.has(j.id), parti = spezza(j.testo), chi = j.voce + j.lingua;
    let ms = 0, fatti = 0;
    if (!parti.length) return porta.postMessage({ id: j.id, inizio: true, codici: new Int16Array(0), n: 0, fine: true, voce: j.voce, ms: 0 });
    for (const [h, t] of parti.entries()) {
      let t0 = performance.now();
      const c = copione(t, j.voce, j.lingua);
      E.inizia(seme(j.voce + t), .5); await inizio(c, chi);
      for (let k = c.fisse; k < c.posti.length; k++) { E.copione(c.posti[k][0], c.posti[k][1], k === c.posti.length - 1 ? 1 : 0); if (k % 3 === 0) { await respira(); if (via()) return; } }
      const max = Math.min(415 - c.posti.length, t.length / 10 * 12.5 * 1.9 + 45 | 0);
      let n = 0, fine = false, primo = true, gruppo = new Int16Array(64), g = 0;
      while (!fine) {
        fine = n >= max || !E.fotogramma();
        if (!fine) { gruppo.set(new Int16Array(E.memory.buffer, E.codici(), 16), g * 16); g++; n++; }
        // si passano all'altro lavoratore a gruppi di quattro
        if (g === 4 || fine) {
          const ora = performance.now(); ms += ora - t0; t0 = ora; fatti += g;
          porta.postMessage({ id: j.id, inizio: primo && !h, capo: primo, codici: gruppo.slice(0, g * 16), n: g, fine: fine && h === parti.length - 1, voce: j.voce, ms, fatti });
          g = 0; primo = false;
        }
        await respira(); if (via()) return;
      }
    }
  }
  async function giro() {
    if (gira) return; gira = true;
    while (coda.length) { const j = coda.shift(); if (tolti.has(j.id)) { tolti.delete(j.id); continue; } try { await dici(j); } catch (e) { postMessage({ id: j.id, guasta: String((e && e.message) || e) }); } tolti.delete(j.id); }
    gira = false;
  }
  self.onmessage = ({ data: q }) => { if (q.di) { coda.push(q.di); giro(); } if (q.via) for (const id of q.via) tolti.add(id); };
  // si scalda sulla voce scelta, così la prima frase arriva prima
  if (m.voce) { const c = copione('Ciao.', m.voce, 'it'); E.inizia(1, .5); await inizio(c, m.voce + 'it'); }
  postMessage({ pronto: true });
}

// ---------- audio
// quattro fotogrammi di voce vera e ben forte (nel silenzio i modi non si possono confrontare), per provare la scheda grafica
const CAMPIONE = [1456, 1283, 2035, 521, 761, 419, 721, 1799, 198, 1751, 974, 562, 590, 1942, 1770, 524, 455, 500, 1875, 109, 4, 1828, 246, 733, 711, 688, 1444, 959, 120, 1843, 1063, 359, 314, 1457, 1653, 534, 911, 622, 113, 1025, 1049, 1487, 1287, 84, 1524, 1086, 1599, 662, 994, 1774, 631, 2023, 985, 1001, 1203, 199, 1721, 72, 1897, 1668, 964, 43, 716, 1566];
const FORZA = { sam: 1, omar: .7, maya: .87, aliya: .74 }, MUTO = .011, PASSO = 240, LUNGA = 65; // 10 ms per passo: una pausa non supera i 650 ms
async function audio(m) {
  const { E, a, p } = await monta(m);
  E.monta_audio(a);
  const pc = E.alloca(256) >>> 0, coda = [], tolti = new Set(), porta = m.porta;
  // tre modi di fare lo stesso lavoro: ingressi a 12 bit, ingressi a 8 bit (più svelti sui telefoni), scheda grafica. Si provano sullo stesso pezzo e resta il più svelto
  const pezzoDiProva = n => { new Int16Array(E.memory.buffer, pc, 64).set(CAMPIONE); E.audio_zero(); return E.testa(pc, n) >>> 0; };
  const tempo = k => { E.modo(k); pezzoDiProva(1); const t = performance.now(); E.corpo(4); return performance.now() - t; };
  const t12 = [], t8 = []; for (let i = 0; i < 3; i++) { t12.push(tempo(0)); await respira(); t8.push(tempo(1)); await respira(); }
  const m12 = Math.min(...t12), m8 = Math.min(...t8), cpu = Math.min(m12, m8); E.modo(m8 < m12 ? 1 : 0);
  let G = null, esame = { a12: Math.round(m12), a8: Math.round(m8) }; // millesimi di secondo per 80 di voce
  const pezzi = m.parte.indice.map((x, i, L) => [p + x, (i + 1 < L.length ? L[i + 1] : m.parte.peso) - x]);
  if (m.grafica !== 'no' && self.navigator && navigator.gpu) try {
    const g = await grafica(E.memory, pezzi);
    if (!g) esame.gpu = 'assente';
    else { // la scheda grafica deve dare la stessa voce del processore
      const righe = new Float32Array(E.memory.buffer, pezzoDiProva(4), 16 * 1536).slice(); E.modo(0);
      const c = new Float32Array(E.memory.buffer, E.corpo(16) >>> 0, 7680).slice(); E.modo(m8 < m12 ? 1 : 0);
      let x, ms = 1e9; for (let i = 0; i < 3; i++) { g.azzera(); const t = performance.now(); x = await g.corpo(righe, 16); ms = Math.min(ms, performance.now() - t); }
      let e = 0, s = 1e-9; for (let i = 0; i < c.length; i++) { e += (c[i] - x[i]) ** 2; s += c[i] ** 2; }
      esame.gpu = Math.round(ms / 4 * 10) / 10; esame.scheda = g.nome; esame.db = Math.round(10 * Math.log10(e / s));
      if (esame.db < -24 && (ms / 4 < cpu * .85 || m.grafica === 'si')) G = g; else g.chiudi();
    }
  } catch (e) { G = null; esame.gpu = String((e && e.message) || e).slice(0, 160); }
  let persa = 0; // se il telefono ci toglie la scheda grafica (succede passando a un'altra app) si richiede alla frase dopo
  let gira = false, id = -1, voce = '', buf = new Float32Array(CAMPIONI * 12), n = 0, da = 0, w = 0, muti = 0, parla = false, mandati = 0, utili = 0, ms = 0, durata = 0;
  const azzera = q => { id = q.id; voce = q.voce; n = da = w = muti = mandati = utili = ms = durata = 0; parla = false; };
  function aggiungi(x) {
    if (n + x.length > buf.length) { // si butta quello già consegnato; se non basta si allarga
      const resto = buf.subarray(da, n), b = resto.length + x.length > buf.length * .7 ? new Float32Array(buf.length * 2) : buf;
      if (b === buf) buf.copyWithin(0, da, n); else b.set(resto);
      n -= da; w -= da; da = 0; buf = b;
    }
    buf.set(x, n); n += x.length;
  }
  // la voce parte appena c'è, tutta di seguito, silenzi compresi: qui si toglie solo quello all'inizio, quello alla fine e l'eccesso nelle pause troppo lunghe
  function manda(a, b) {
    const l = b - a; if (l <= 0) return; const s = new Int16Array(l), k = (FORZA[voce] || 1) * 32767;
    for (let i = 0; i < l; i++) { const y = buf[a + i] * k; s[i] = y > 32767 ? 32767 : y < -32768 ? -32768 : y; }
    mandati += l; durata = mandati / CAMPIONI; postMessage({ id, voce: s.buffer }, [s.buffer]);
  }
  function taglia() {
    while (w + PASSO <= n) {
      let s = 0; for (let i = w; i < w + PASSO; i++) s += buf[i] * buf[i];
      w += PASSO;
      if (Math.sqrt(s / PASSO) >= MUTO) { if (!parla) { parla = true; da = Math.max(da, w - PASSO - 900); } muti = 0; utili = mandati + w - da; continue; }
      muti++; if (!parla) continue;
      if (muti === LUNGA) { manda(da, w); da = w; } else if (muti > LUNGA) da = Math.max(da, w - 900);
    }
    if (parla && muti <= LUNGA) { manda(da, w); da = w; }
  }
  function chiudi() { w = Math.min(w, n); taglia(); postMessage({ id, fine: true, utili: parla ? Math.min(mandati, utili + 2900) : 0, ms }); }
  async function giro() {
    if (gira) return; gira = true;
    while (coda.length) {
      const q = coda.shift(); if (tolti.has(q.id)) continue;
      try {
        if (q.inizio) { azzera(q); if (!G && persa && persa < 4) try { G = await grafica(E.memory, pezzi); esame.gpu = 'ripresa'; } catch (e) { persa++; } }
        if (q.id !== id) continue;
        if (q.capo) { E.audio_zero(); if (G) G.azzera(); }
        if (q.n) {
          const t = performance.now(); new Int16Array(E.memory.buffer, pc, q.n * 16).set(q.codici);
          const h = E.testa(pc, q.n) >>> 0, T = q.n * 4; let x = null;
          if (G) try { x = await G.corpo(new Float32Array(E.memory.buffer, h, T * 1536), T); } catch (e) { G = null; persa++; esame.gpu = String((e && e.message) || e).slice(0, 160); postMessage({ esame }); }
          aggiungi(x || new Float32Array(E.memory.buffer, E.corpo(T) >>> 0, q.n * 1920)); ms += performance.now() - t;
          taglia();
        }
        if (q.fine) { chiudi(); postMessage({ vel: { suoni: q.ms / Math.max(1, q.fatti * 80), audio: ms / Math.max(1, q.fatti * 80) } }); id = -1; }
      } catch (e) { postMessage({ id: q.id, guasta: String((e && e.message) || e) }); id = -1; }
      await respira();
    }
    gira = false;
  }
  porta.onmessage = ({ data: q }) => { coda.push(q); giro(); };
  self.onmessage = ({ data: q }) => { if (q.via) { for (const i of q.via) tolti.add(i); if (tolti.size > 400) tolti.clear(); } };
  postMessage({ pronto: true, esame });
}

const MESTIERI = { scarico, suoni, audio };
self.onmessage = async ({ data: m }) => {
  if (m.ferma) return fermaScarico && fermaScarico();
  try { await MESTIERI[m.mestiere](m); }
  catch (e) { postMessage({ rotto: { nome: (e && e.name) || '', testo: String((e && e.message) || e) } }); }
};
