// 64 Squares senza rete: la pagina, i disegni e i caratteri restano su questo dispositivo.
// Stockfish e le voci non passano da qui: li conserva la pagina, in un posto loro.
// Questo file lo scrive monta.py: a ogni versione cambia l'elenco, e il browser scarica solo quello che è cambiato.
const VERSIONE = '__VERSIONE__', MIO = '64squares-', QUI = MIO + VERSIONE;
const FILE = __FILE__;
// questi non si scaricano con l'app: la prima volta che servono, e poi restano
const SE_SERVE = __SE_SERVE__;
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
