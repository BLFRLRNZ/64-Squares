// 64 Squares senza rete: la pagina, i disegni e i caratteri restano su questo dispositivo.
// Stockfish e le voci non passano da qui: li conserva la pagina, in un posto loro.
// Questo file lo scrive monta.py: a ogni versione cambia l'elenco, e il browser scarica solo quello che è cambiato.
const VERSIONE = '3.47-c98d19a6', MIO = '64squares-', QUI = MIO + VERSIONE;
const FILE = {"index.html":"5df7517585","manifest.webmanifest":"a36765da44","icone/apple-touch-icon.png":"a4de635dde","icone/favicon-32.png":"93a654d618","icone/favicon-48.png":"2b52ca777e","icone/favicon.svg":"d5f39ca378","icone/icona-192.png":"c3c4b4bce3","img/a-bb.webp":"e6c2db741d","img/a-bk.webp":"8bd800c25d","img/a-bn.webp":"cbdf00f4e3","img/a-bp.webp":"5f1b0638ed","img/a-bq.webp":"03dcd8acde","img/a-br.webp":"2da407aa1a","img/a-wb.webp":"8d53dee1e3","img/a-wk.webp":"c239bc0a98","img/a-wn.webp":"ca68ce8d6b","img/a-wp.webp":"e2a2d3f4b6","img/a-wq.webp":"3fbd62c12c","img/a-wr.webp":"59dca3a821","img/acqua-notte.jpg":"c0d9552b80","img/acqua-tramonto.jpg":"af24c85ec0","img/b-bb.webp":"bae296c8ad","img/b-bk.webp":"95599bce98","img/b-bn.webp":"ed02704552","img/b-bp.webp":"780deb8701","img/b-bq.webp":"6b7beed312","img/b-br.webp":"2a25d0a0b2","img/b-wb.webp":"a63bd5c975","img/b-wk.webp":"ebc1f73231","img/b-wn.webp":"91e809234f","img/b-wp.webp":"31feb6ec08","img/b-wq.webp":"f543387d77","img/b-wr.webp":"41ff780dd3","img/casa65.webp":"4ba409c3db","img/cavallo.webp":"7775e8fd8d","img/chi-alekhine.webp":"ca4596961d","img/chi-anderssen.webp":"df28ef8f8b","img/chi-capablanca.webp":"026efb74b4","img/chi-fischer.webp":"643e4e7cf2","img/chi-lasker.webp":"0532838152","img/chi-morphy.webp":"c6c9300cbc","img/chi-polgar.webp":"b327bceaf6","img/chi-steinitz.webp":"7d6a3acb84","img/chi-tal.webp":"d2e74cd962","img/chiaro.jpg":"4b27afb013","img/d-bb-giu.webp":"61b396f6f7","img/d-bb-su.webp":"54ec1c8398","img/d-bk-giu.webp":"0b97ae6a88","img/d-bk-su.webp":"100903526b","img/d-bn-su.webp":"2be728a5eb","img/d-bp-giu.webp":"a49a3dc494","img/d-bp-su.webp":"553e86ef43","img/d-bq-giu.webp":"d0f593e2dc","img/d-bq-su.webp":"5ade8ed2fc","img/d-br-giu.webp":"6c479d8888","img/d-br-su.webp":"f4518797d8","img/d-wb-giu.webp":"b8babd430f","img/d-wb-su.webp":"bd4cc4ddf9","img/d-wk-giu.webp":"cec0ddc150","img/d-wk-su.webp":"887fea456e","img/d-wn-su.webp":"c1f890446f","img/d-wp-giu.webp":"610b0025e1","img/d-wp-su.webp":"8f791f0712","img/d-wq-giu.webp":"1bac3c7b95","img/d-wq-su.webp":"19df186413","img/d-wr-giu.webp":"8762e3ec46","img/d-wr-su.webp":"ef3c4cae54","img/e-bb.webp":"1f58318fe9","img/e-bk.webp":"fdcbb74262","img/e-bn.webp":"c8ea9f3bec","img/e-bp.webp":"b2b28cdfd8","img/e-bq.webp":"cecde58881","img/e-br.webp":"2e984f40ab","img/e-wb.webp":"39698bcc16","img/e-wk.webp":"d1fba2469b","img/e-wn.webp":"e2f86d5d16","img/e-wp.webp":"328e6495b0","img/e-wq.webp":"e2d0ee3247","img/e-wr.webp":"10cd35ff22","img/foto-alekhine.webp":"f7a73eb6a5","img/foto-anderssen.webp":"cbbea441db","img/foto-capablanca.webp":"0674b2a8a3","img/foto-fischer.webp":"16504636da","img/foto-lasker.webp":"21c6dae6c9","img/foto-morphy.webp":"e765e4cec3","img/foto-polgar.webp":"045438dfcb","img/foto-steinitz.webp":"4a6fcb3149","img/foto-tal.webp":"2d6f52acbf","img/g-bb.webp":"41547ed800","img/g-bk.webp":"95a878569e","img/g-bn.webp":"958b538949","img/g-bp.webp":"0724316f16","img/g-bq.webp":"8fc2c7b154","img/g-br.webp":"8f980a7889","img/g-wb.webp":"310992566d","img/g-wk.webp":"a648c2b516","img/g-wn.webp":"f84688bb19","img/g-wp.webp":"8502dbc51d","img/g-wq.webp":"91f7598b26","img/g-wr.webp":"014cae384e","img/giorno.jpg":"b8d03ea50c","img/grafite.jpg":"662edd364c","img/grana.jpg":"79c12bd099","img/i-bb.webp":"72fe008727","img/i-bk.webp":"290503ea2d","img/i-bn.webp":"6ac9e00f00","img/i-bp.webp":"0dc45d69c7","img/i-bq.webp":"a631646782","img/i-br.webp":"4b67a34470","img/i-wb.webp":"aaecf93c09","img/i-wk.webp":"bb68944acc","img/i-wn.webp":"565b0afda4","img/i-wp.webp":"0f1cf65fed","img/i-wq.webp":"18801caa17","img/i-wr.webp":"44a331abbc","img/icona.webp":"4bdc4c97fc","img/incisa.jpg":"c17077e15e","img/l-bb.webp":"d5226cd650","img/l-bk.webp":"4112bbc5d8","img/l-bn.webp":"b7c6f9c1e3","img/l-bp.webp":"e769696ecb","img/l-bq.webp":"5311b6e2d9","img/l-br.webp":"a5fa2397ed","img/l-wb.webp":"0d9ff18ffa","img/l-wk.webp":"c816f7f74f","img/l-wn.webp":"3108632610","img/l-wp.webp":"1bad62a0b4","img/l-wq.webp":"1491240df8","img/l-wr.webp":"4f16acf6e2","img/legno.jpg":"6968c534c5","img/m-bb.webp":"636a5e65eb","img/m-bk.webp":"5bf91b4f60","img/m-bn.webp":"3ff9d52290","img/m-bp.webp":"9ff9e3ad66","img/m-bq.webp":"4340c7a370","img/m-br.webp":"dff9943ffc","img/m-wb.webp":"cdaae57c08","img/m-wk.webp":"dd3bf44e84","img/m-wn.webp":"f2475c1912","img/m-wp.webp":"a5e8504d16","img/m-wq.webp":"de0c772fe8","img/m-wr.webp":"3a1cfdc717","img/marmo.jpg":"790f045a76","img/mattina.jpg":"7ac58e8b98","img/mini-giorno.jpg":"cbcec2e345","img/mini-grafite.jpg":"4c9c64cbea","img/mini-mattina.jpg":"eaf1b39366","img/mini-notte.jpg":"0ce63156fb","img/mini-sera.jpg":"24ae311947","img/mini-tramonto.jpg":"5d9db176e3","img/n-bb.webp":"17d386bf6c","img/n-bk.webp":"7e7e167e90","img/n-bn.webp":"686f0967c8","img/n-bp.webp":"681cef0d79","img/n-bq.webp":"8db34f3318","img/n-br.webp":"6c6ad87690","img/n-wb.webp":"ef0c0b2f23","img/n-wk.webp":"2413f3f8b2","img/n-wn.webp":"7f34230a26","img/n-wp.webp":"eae85577fb","img/n-wq.webp":"ef236dcc88","img/n-wr.webp":"e1fe29e98a","img/notte.jpg":"b0666e176d","img/o-bb.webp":"605c7694e6","img/o-bk.webp":"efe7e035b4","img/o-bn.webp":"9488572a36","img/o-bp.webp":"709bef08cd","img/o-bq.webp":"1d21be71cd","img/o-br.webp":"30c17a962c","img/o-wb.webp":"69289085b7","img/o-wk.webp":"0d2ef122dc","img/o-wn.webp":"b9b95fc5f1","img/o-wp.webp":"90552fa079","img/o-wq.webp":"5fbb532b4e","img/o-wr.webp":"d3795ac486","img/p-bb.webp":"37ae33e7b6","img/p-bk.webp":"a17e1fe89d","img/p-bn.webp":"1ea061b6c0","img/p-bp.webp":"701afa37f1","img/p-bq.webp":"d8f88dc9f2","img/p-br.webp":"fe6ea9a83a","img/p-wb.webp":"af0eac51b4","img/p-wk.webp":"38f5d34d47","img/p-wn.webp":"c2efba7eec","img/p-wp.webp":"f7e50a5e7e","img/p-wq.webp":"786bfa328a","img/p-wr.webp":"b6059e467f","img/prato.png":"fa848513b6","img/r-bk-giu.webp":"fb5a0b8fcf","img/r-bk-su.webp":"d64d187363","img/r-wk-giu.webp":"a94550a6f1","img/r-wk-su.webp":"81c3faceb0","img/riflessi-notte.jpg":"25bad76834","img/riflessi-tramonto.jpg":"c6e4cd9f23","img/s-bb.webp":"8b7b238792","img/s-bk.webp":"b8914a7531","img/s-bn.webp":"23915321f0","img/s-bp.webp":"9fd89f1763","img/s-bq.webp":"00bf06766a","img/s-br.webp":"e7e9feae20","img/s-wb.webp":"719bab43e3","img/s-wk.webp":"a62aee0dcf","img/s-wn.webp":"53122e190b","img/s-wp.webp":"b6da7de5ec","img/s-wq.webp":"6946eaebb1","img/s-wr.webp":"30d1a2d23b","img/scuro.jpg":"7b06ca6093","img/sera.jpg":"95d6bc8a21","img/t-bb.webp":"4dd8dd12f8","img/t-bk.webp":"d39485e289","img/t-bn.webp":"5466317f02","img/t-bp.webp":"e8fe084a89","img/t-bq.webp":"7112d14f65","img/t-br.webp":"538a912e5e","img/t-wb.webp":"80b0ebec25","img/t-wk.webp":"c78323df88","img/t-wn.webp":"7881e66737","img/t-wp.webp":"8def81e47c","img/t-wq.webp":"017fe1d541","img/t-wr.webp":"29ae00f92d","img/tramonto.jpg":"f0e1c9cdb8","img/x-bb.webp":"0d69241bb5","img/x-bk.webp":"b5844fa1b3","img/x-bn.webp":"c8741c03ba","img/x-bp.webp":"d80f9e3ef5","img/x-bq.webp":"f6e750ea6e","img/x-br.webp":"14cfb1d9bc","img/x-wb.webp":"5bfbc94768","img/x-wk.webp":"d3b63abaa5","img/x-wn.webp":"00253bcf5d","img/x-wp.webp":"610f0b390b","img/x-wq.webp":"c1089f388a","img/x-wr.webp":"04ec9b2299","font/archivo.woff2":"69eb2ce59f","font/bodoni-corsivo.woff2":"586a5c9ff7","font/bodoni.woff2":"5b38f2a5b3","font/gabarito.woff2":"3f68614d6f","font/instrument.woff2":"5c3c4825fa","font/newsreader.woff2":"907cf98ac4","font/urbanist.woff2":"14fdf5f059","voce/grafica.js":"6e7482b2c9","voce/indice.json":"c32e965d5d","voce/lavoro.js":"23b1ed1e6f","voce/motore.wasm":"c89408f6ad","voce/testi.json":"2cae355b23","voce/voce.js":"c1f61aa94d","libro/aperture.json":"87ee3acaaa","libro/problemi.json":"575043db7a"};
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
