// Le statistiche anche senza rete: si riaprono con gli ultimi numeri visti. Per i file di qui prima la rete, così è sempre l'ultima versione; i disegni e i caratteri di 64 Squares, che non cambiano, prima la copia.
// Il nome della copia non deve cominciare con «64squares-»: quelle le butta il sw.js dell'app
const QUI = '64statistiche-2', base = new URL('./', self.location).href, app = new URL('../', self.location).href;
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('64statistiche-') && k !== QUI) await caches.delete(k); await clients.claim(); })()));
// una segnalazione nuova: la notifica dice di che cosa si tratta, non di chi, e un tocco apre il caso
addEventListener('push', e => {
  let x = {}; try { x = e.data.json(); } catch (_) {}
  e.waitUntil(registration.showNotification(x.t || 'Una segnalazione nuova', { body: x.x || '', tag: x.tag || 'caso', renotify: true, lang: 'it', icon: base + 'icona-192.png', data: x.u || '' }).then(async () => { if (navigator.setAppBadge) await navigator.setAppBadge((await registration.getNotifications()).length || 1); }).catch(() => {}));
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
  const q = e.request, u = q.url.split(/[?#]/)[0], mio = u.startsWith(base);
  if (q.method !== 'GET' || !mio && !/^(img\/|font\/|vocali\/ascolta)/.test(u.startsWith(app) ? u.slice(app.length) : '')) return;
  e.respondWith((async () => {
    const c = await caches.open(QUI), qui = await c.match(u), rete = () => fetch(u, { cache: mio ? 'no-cache' : 'default' }).then(r => { if (r.ok) c.put(u, r.clone()); return r; });
    if (!qui) return rete();
    return mio ? Promise.race([rete().then(r => r.ok ? r : qui, () => qui), new Promise(r => setTimeout(r, 3000, qui))]) : qui;
  })());
});
