// Le statistiche anche senza rete: si riaprono con gli ultimi numeri visti. Per i file di qui prima la rete, così è sempre l'ultima versione; i disegni e i caratteri di 64 Squares, che non cambiano, prima la copia.
// Il nome della copia non deve cominciare con «64squares-»: quelle le butta il sw.js dell'app
const QUI = '64statistiche-1', base = new URL('./', self.location).href, app = new URL('../', self.location).href;
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const q = e.request, u = q.url.split(/[?#]/)[0], mio = u.startsWith(base);
  if (q.method !== 'GET' || !mio && !/^(img|font)\//.test(u.startsWith(app) ? u.slice(app.length) : '')) return;
  e.respondWith((async () => {
    const c = await caches.open(QUI), qui = await c.match(u), rete = () => fetch(u, { cache: mio ? 'no-cache' : 'default' }).then(r => { if (r.ok) c.put(u, r.clone()); return r; });
    if (!qui) return rete();
    return mio ? Promise.race([rete().then(r => r.ok ? r : qui, () => qui), new Promise(r => setTimeout(r, 3000, qui))]) : qui;
  })());
});
