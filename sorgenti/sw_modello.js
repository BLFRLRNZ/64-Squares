// 64 Squares senza rete: la pagina, i disegni e i caratteri restano su questo dispositivo.
// Stockfish e le voci non passano da qui: li conserva la pagina, in un posto loro.
// Questo file lo scrive monta.py: a ogni versione cambia l'elenco, e il browser scarica solo quello che è cambiato.
const VERSIONE = '__VERSIONE__', MIO = '64squares-', QUI = MIO + VERSIONE;
const FILE = __FILE__;
const base = new URL('./', self.location).href, chiave = f => base + f + '?v=' + FILE[f];

addEventListener('install', e => e.waitUntil((async () => {
  const nuova = await caches.open(QUI), prima = await Promise.all((await caches.keys()).filter(k => k.startsWith(MIO) && k !== QUI).map(k => caches.open(k)));
  const metti = async f => {
    for (const c of prima) { const r = await c.match(chiave(f)); if (r) return nuova.put(chiave(f), r); }
    const r = await fetch(base + f, { cache: 'no-cache' }); if (!r.ok) throw Error(f + ' ' + r.status); return nuova.put(chiave(f), r);
  };
  const lista = Object.keys(FILE); let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < lista.length) await metti(lista[i++]); }));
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

addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || !u.href.startsWith(base) || q.headers.has('range')) return;
  const f = u.href.slice(base.length).split(/[?#]/)[0];
  if (q.mode === 'navigate' && (f === '' || f === 'index.html')) return e.respondWith(pagina());
  if (f in FILE && f !== 'index.html') e.respondWith(file(f, q));
});
