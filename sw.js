// 64 Squares senza rete: la pagina, i disegni e i caratteri restano su questo dispositivo.
// Stockfish e le voci non passano da qui: li conserva la pagina, in un posto loro.
// Questo file lo scrive monta.py: a ogni versione cambia l'elenco, e il browser scarica solo quello che è cambiato.
const VERSIONE = '3.37-407f13d8', MIO = '64squares-', QUI = MIO + VERSIONE;
const FILE = {"index.html":"f61d8a1e1d","manifest.webmanifest":"0d8fe9c5fa","icone/apple-touch-icon.png":"a4de635dde","icone/favicon-32.png":"93a654d618","icone/favicon-48.png":"2b52ca777e","icone/favicon.svg":"d5f39ca378","icone/icona-192.png":"c3c4b4bce3","img/acqua-notte.jpg":"c0d9552b80","img/acqua-tramonto.jpg":"af24c85ec0","img/casa65.webp":"4ba409c3db","img/cavallo.webp":"7775e8fd8d","img/chi-alekhine.webp":"ca4596961d","img/chi-anderssen.webp":"df28ef8f8b","img/chi-capablanca.webp":"026efb74b4","img/chi-fischer.webp":"643e4e7cf2","img/chi-lasker.webp":"0532838152","img/chi-morphy.webp":"c6c9300cbc","img/chi-polgar.webp":"b327bceaf6","img/chi-steinitz.webp":"7d6a3acb84","img/chi-tal.webp":"d2e74cd962","img/chiaro.jpg":"4b27afb013","img/d-bb-giu.webp":"61b396f6f7","img/d-bb-su.webp":"54ec1c8398","img/d-bk-giu.webp":"0b97ae6a88","img/d-bk-su.webp":"100903526b","img/d-bn-su.webp":"2be728a5eb","img/d-bp-giu.webp":"a49a3dc494","img/d-bp-su.webp":"553e86ef43","img/d-bq-giu.webp":"d0f593e2dc","img/d-bq-su.webp":"5ade8ed2fc","img/d-br-giu.webp":"6c479d8888","img/d-br-su.webp":"f4518797d8","img/d-wb-giu.webp":"b8babd430f","img/d-wb-su.webp":"bd4cc4ddf9","img/d-wk-giu.webp":"cec0ddc150","img/d-wk-su.webp":"887fea456e","img/d-wn-su.webp":"c1f890446f","img/d-wp-giu.webp":"610b0025e1","img/d-wp-su.webp":"8f791f0712","img/d-wq-giu.webp":"1bac3c7b95","img/d-wq-su.webp":"19df186413","img/d-wr-giu.webp":"8762e3ec46","img/d-wr-su.webp":"ef3c4cae54","img/foto-alekhine.webp":"f7a73eb6a5","img/foto-anderssen.webp":"cbbea441db","img/foto-capablanca.webp":"0674b2a8a3","img/foto-fischer.webp":"16504636da","img/foto-lasker.webp":"21c6dae6c9","img/foto-morphy.webp":"e765e4cec3","img/foto-polgar.webp":"045438dfcb","img/foto-steinitz.webp":"4a6fcb3149","img/foto-tal.webp":"2d6f52acbf","img/giorno.jpg":"b8d03ea50c","img/grafite.jpg":"662edd364c","img/grana.jpg":"79c12bd099","img/i-bb.webp":"72fe008727","img/i-bk.webp":"290503ea2d","img/i-bn.webp":"6ac9e00f00","img/i-bp.webp":"0dc45d69c7","img/i-bq.webp":"a631646782","img/i-br.webp":"4b67a34470","img/i-wb.webp":"aaecf93c09","img/i-wk.webp":"bb68944acc","img/i-wn.webp":"565b0afda4","img/i-wp.webp":"0f1cf65fed","img/i-wq.webp":"18801caa17","img/i-wr.webp":"44a331abbc","img/icona.webp":"4bdc4c97fc","img/incisa.jpg":"c17077e15e","img/l-bb.webp":"d5226cd650","img/l-bk.webp":"4112bbc5d8","img/l-bn.webp":"b7c6f9c1e3","img/l-bp.webp":"e769696ecb","img/l-bq.webp":"5311b6e2d9","img/l-br.webp":"a5fa2397ed","img/l-wb.webp":"0d9ff18ffa","img/l-wk.webp":"c816f7f74f","img/l-wn.webp":"3108632610","img/l-wp.webp":"1bad62a0b4","img/l-wq.webp":"1491240df8","img/l-wr.webp":"4f16acf6e2","img/legno.jpg":"6968c534c5","img/mattina.jpg":"7ac58e8b98","img/mini-giorno.jpg":"cbcec2e345","img/mini-grafite.jpg":"4c9c64cbea","img/mini-mattina.jpg":"eaf1b39366","img/mini-notte.jpg":"0ce63156fb","img/mini-sera.jpg":"24ae311947","img/mini-tramonto.jpg":"5d9db176e3","img/notte.jpg":"b0666e176d","img/p-bb.webp":"37ae33e7b6","img/p-bk.webp":"a17e1fe89d","img/p-bn.webp":"1ea061b6c0","img/p-bp.webp":"701afa37f1","img/p-bq.webp":"d8f88dc9f2","img/p-br.webp":"fe6ea9a83a","img/p-wb.webp":"af0eac51b4","img/p-wk.webp":"38f5d34d47","img/p-wn.webp":"c2efba7eec","img/p-wp.webp":"f7e50a5e7e","img/p-wq.webp":"786bfa328a","img/p-wr.webp":"b6059e467f","img/r-bk-giu.webp":"fb5a0b8fcf","img/r-bk-su.webp":"d64d187363","img/r-wk-giu.webp":"a94550a6f1","img/r-wk-su.webp":"81c3faceb0","img/riflessi-notte.jpg":"25bad76834","img/riflessi-tramonto.jpg":"c6e4cd9f23","img/s-bb.webp":"8b7b238792","img/s-bk.webp":"b8914a7531","img/s-bn.webp":"23915321f0","img/s-bp.webp":"9fd89f1763","img/s-bq.webp":"00bf06766a","img/s-br.webp":"e7e9feae20","img/s-wb.webp":"719bab43e3","img/s-wk.webp":"a62aee0dcf","img/s-wn.webp":"53122e190b","img/s-wp.webp":"b6da7de5ec","img/s-wq.webp":"6946eaebb1","img/s-wr.webp":"30d1a2d23b","img/scuro.jpg":"7b06ca6093","img/sera.jpg":"95d6bc8a21","img/tramonto.jpg":"f0e1c9cdb8","font/archivo.woff2":"69eb2ce59f","font/bodoni-corsivo.woff2":"586a5c9ff7","font/bodoni.woff2":"5b38f2a5b3","font/gabarito.woff2":"3f68614d6f","font/instrument.woff2":"5c3c4825fa","font/newsreader.woff2":"907cf98ac4","font/urbanist.woff2":"14fdf5f059","voce/grafica.js":"6e7482b2c9","voce/indice.json":"c32e965d5d","voce/lavoro.js":"23b1ed1e6f","voce/motore.wasm":"c89408f6ad","voce/testi.json":"2cae355b23","voce/voce.js":"d84927b53f","libro/aperture.json":"87ee3acaaa","libro/problemi.json":"575043db7a"};
// questi non si scaricano con l'app: la prima volta che servono, e poi restano
const SE_SERVE = {"vocali/ascolta.js":"c5055d3410","vocali/registra.js":"c3a64a87b2"};
const base = new URL('./', self.location).href, chiave = f => base + f + '?v=' + (FILE[f] || SE_SERVE[f]);

addEventListener('install', e => e.waitUntil((async () => {
  const nuova = await caches.open(QUI), prima = await Promise.all((await caches.keys()).filter(k => k.startsWith(MIO) && k !== QUI).map(k => caches.open(k)));
  const metti = async f => {
    for (const c of prima) { const r = await c.match(chiave(f)); if (r) return nuova.put(chiave(f), r); }
    const r = await fetch(base + f, { cache: 'no-cache' }); if (!r.ok) throw Error(f + ' ' + r.status); return nuova.put(chiave(f), r);
  };
  const lista = Object.keys(FILE); let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < lista.length) await metti(lista[i++]); }));
  for (const f in SE_SERVE) for (const c of prima) { const r = await c.match(chiave(f)); if (r) { await nuova.put(chiave(f), r); break; } }
})()));
// la versione nuova prende il posto della vecchia quando lo dice la pagina: mai mentre si sta aprendo, o Safari può mostrare un errore
addEventListener('message', e => { if (e.data === 'subentra') skipWaiting(); });

// le altre app dello stesso indirizzo hanno le loro copie: si tolgono solo quelle vecchie di 64 Squares
addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(MIO) && k !== QUI) await caches.delete(k);
  await clients.claim();
})()));

const salvato = async f => (await caches.open(QUI)).match(chiave(f)), salva = async (f, r) => { if (r.ok) await (await caches.open(QUI)).put(chiave(f), r.clone()); return r; };
// la pagina: prima la rete, così è sempre l'ultima versione; se la rete manca o è lenta, quella salvata
async function pagina() {
  const rete = fetch(base + 'index.html', { cache: 'no-cache' }).then(r => salva('index.html', r).catch(() => r)), qui = await salvato('index.html').catch(() => null);
  if (!qui) return rete;
  return Promise.race([rete.then(r => r.ok ? r : qui, () => qui), new Promise(r => setTimeout(r, 2500, qui))]);
}
const file = async (f, q) => await salvato(f).catch(() => null) || fetch(q).then(r => salva(f, r).catch(() => r));

// ---- le notifiche delle partite a distanza. Un messaggio arrivato mentre l'app è chiusa si salva qui, nell'archivio della chat (lo stesso di chat.js), e poi si dice al server che può buttarlo. Di un vocale si va a prendere anche l'audio (vocali.js): se non arriva, non si dice niente, e ci pensa l'app quando si apre
const archivio = () => new Promise((si, no) => { const r = indexedDB.open('64squares-chat', 1); r.onupgradeneeded = () => { r.result.createObjectStore('messaggi', { keyPath: 'id' }); r.result.createObjectStore('cose'); }; r.onsuccess = () => si(r.result); r.onerror = () => no(r.error); });
const con = (d, che, modo, f) => new Promise((si, no) => { const t = d.transaction(che, modo), q = f(t.objectStore(che)); t.oncomplete = () => si(q.result); t.onabort = t.onerror = () => no(t.error); });
async function conserva(m) {
  const d = await archivio();
  try {
    if (!await con(d, 'messaggi', 'readonly', s => s.get(m.id))) await con(d, 'messaggi', 'readwrite', s => s.put({ id: m.id, con: m.da, mia: false, testo: m.testo, quando: m.quando, letto: false, ...(m.voce ? { voce: m.voce } : {}), ...(m.f ? { f: m.f } : {}) }));
    const io = await con(d, 'cose', 'readonly', s => s.get('io')), chiama = x => fetch(io.casa, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ io: io.chi, ...x }) });
    let qui = !!io;
    if (io && m.voce && !await con(d, 'cose', 'readonly', s => s.get('voce:' + m.id))) {
      const r = await chiama({ fa: 'senti', quale: m.id }).then(r => r.json()).catch(() => ({}));
      if (r.d) await con(d, 'cose', 'readwrite', s => s.put(Uint8Array.from(atob(r.d), c => c.charCodeAt(0)), 'voce:' + m.id)); else qui = false;
    }
    if (qui) await chiama({ fa: 'ricevuti', quali: [m.id] });
  } finally { d.close(); }
  for (const c of await clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage({ posta: true });
}
addEventListener('push', e => {
  let x = {}; try { x = e.data.json(); } catch (_) {}
  e.waitUntil(Promise.all([
    registration.showNotification(x.t || '64 Squares', { body: x.x || '', tag: x.tag || 'scacchi', renotify: true, lang: 'it', icon: base + 'icone/icona-192.png', data: x.u || '' }).then(async () => { if (navigator.setAppBadge) await navigator.setAppBadge((await registration.getNotifications()).length || 1); }).catch(() => {}),
    x.m || x.v ? conserva(x.m || x.v).catch(() => {}) : null,
  ]));
});
addEventListener('notificationclick', e => {
  const u = e.notification.data || ''; e.notification.close();
  e.waitUntil((async () => {
    const L = (await clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(c => c.url.startsWith(base)), c = L.find(c => c.focused) || L[0];
    if (!c) return clients.openWindow(base + u);
    c.postMessage({ vai: u }); return c.focus();
  })());
});

addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || !u.href.startsWith(base) || q.headers.has('range')) return;
  const f = u.href.slice(base.length).split(/[?#]/)[0];
  if (q.mode === 'navigate' && (f === '' || f === 'index.html')) return e.respondWith(pagina());
  if ((f in FILE || f in SE_SERVE) && f !== 'index.html') e.respondWith(file(f, q));
});
