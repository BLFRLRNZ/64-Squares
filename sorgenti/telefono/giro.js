// Il giro dell'app per le foto e per le prove sui telefoni simulati (foto.mjs): tocca i tasti da sola, e dice nel registro quando c'è qualcosa da fotografare o da controllare.
// Entra nell'app solo con «node prepara.mjs --giro», mai in quella che si dà a qualcuno.
(() => {
  const dice = (...x) => console.log('GIRO ' + x.join(' ')), aspetta = ms => new Promise(r => setTimeout(r, ms)), $ = i => document.getElementById(i);
  const vede = e => !!e && e.getClientRects().length > 0, tasti = (t, dove = document) => [...dove.querySelectorAll('button')].filter(b => vede(b) && (t instanceof RegExp ? t.test(b.textContent) : b.textContent.trim() === t));
  const finche = async (f, ms = 20000) => { for (const fine = Date.now() + ms; Date.now() < fine; await aspetta(120)) { try { const r = f(); if (r) return r; } catch (e) {} } return null; };
  const premi = async (t, dove) => { const b = await finche(() => tasti(t, dove && $(dove) || document).at(-1), 9000); if (!b) { dice('NO', 'non trovo il tasto', t); return false; } b.click(); await aspetta(700); return true; };
  let attesa = null; self.giroFatto = () => attesa && attesa(); // foto.mjs non può rispondere: si aspetta e basta
  const foto = async (n, ms = 2600) => { dice('FOTO', n); await aspetta(ms + (self.Capacitor && self.Capacitor.getPlatform() === 'ios' ? 3500 : 0)); } /* il simulatore dell'iPhone ci mette di più a scattare */, dillo = (ok, x) => dice(ok ? 'OK' : 'NO', x);
  const punto = e => { const r = e.getBoundingClientRect(), d = devicePixelRatio; return [Math.round((r.left + r.width / 2) * d), Math.round((r.top + r.height / 2) * d)]; };
  document.addEventListener('visibilitychange', () => dice('VISTA', document.visibilityState)); for (const k of ['warn', 'error']) { const o = console[k]; console[k] = (...x) => { o.apply(console, x); dice('AVVISO', k, ...x.map(String)); }; }
  addEventListener('error', e => dice('ERRORE', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => dice('ERRORE', 'promessa', e.reason && (e.reason.message || e.reason)));
  const nav = c => { const b = document.querySelector(`#nav button[data-c=${c}]`); if (b) b.click(); return aspetta(900); };
  addEventListener('load', async () => {
    const C = self.Capacitor, android = C && C.getPlatform() === 'android'; dice('INIZIO', C ? C.getPlatform() : 'browser', innerWidth + 'x' + innerHeight, 'dpr', devicePixelRatio, navigator.userAgent.replace(/.*(Chrome\/[\d.]+|Version\/[\d.]+).*/, '$1'));
    // la seconda volta: l'archivio è stato svuotato da fuori, e dev'essere tornato tutto dalla copia di riserva
    const io = JSON.parse(localStorage.getItem('64squares-io') || 'null');
    if (sessionStorage.getItem('64squares-ripreso') && io && io.nome === 'Prova telefono') { dillo(true, 'copia di riserva: profilo ritrovato'); await finche(() => !$('apre'), 12000); await aspetta(1500); await foto('ripreso'); dice('FINE'); return; }
    await aspetta(900); if ($('apre')) await foto('apertura', 900); await finche(() => !$('apre'), 12000); dillo(!document.documentElement.classList.contains('apre'), 'apertura finita');
    if (await finche(() => vede($('benvenuto')), 9000)) {
      await aspetta(900); await foto('benvenuto'); await premi('Cominciamo'); if (await finche(() => tasti('Per ora no')[0], 5000)) { await aspetta(1200); await foto('voci'); await premi('Per ora no'); }
      const n = await finche(() => $('nomeio'), 6000); if (n) { n.value = 'Prova telefono'; n.dispatchEvent(new Event('input', { bubbles: true })); await aspetta(300);
        if (android) { const [x, y] = punto(n); dice('TOCCA', x, y); await aspetta(3500); dillo(innerHeight < screen.height * .75, `tastiera: la pagina si stringe (${innerHeight} di ${screen.height})`); await foto('tastiera'); dice('INDIETRO'); await aspetta(1800); dillo(vede($('benvenuto')), 'indietro chiude solo la tastiera'); }
        await premi('Fatto'); }
      if (await finche(() => tasti('Più tardi')[0], 5000)) { await foto('casa65'); await premi('Più tardi'); } }
    // il motore sta nel pacchetto: dev'essere pronto senza scaricare niente
    const t0 = Date.now(), su = await finche(() => /è pronto/.test($('sfstato').textContent), 90000); dillo(su, 'Stockfish: ' + $('sfstato').textContent.slice(0, 90) + ` (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    await nav('gioca'); await aspetta(900); await foto('gioca'); const b = $('bd'), r = b && b.getBoundingClientRect(); dillo(r && r.width > innerWidth * .9, `scacchiera larga ${r && Math.round(r.width)} su ${innerWidth}`);
    // una mossa vera, e la risposta
    if (b) { const casa = c => { const i = (8 - c[1]) * 8 + c.charCodeAt(0) - 97, q = r.width / 8; return [r.left + (i % 8 + .5) * q, r.top + ((i >> 3) + .5) * q]; }, tocca = ([x, y]) => { const e = document.elementFromPoint(x, y) || b; for (const t of ['pointerdown', 'pointerup', 'click']) e.dispatchEvent(new (t === 'click' ? MouseEvent : PointerEvent)(t, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true, button: 0 })); };
      tocca(casa('e2')); await aspetta(500); tocca(casa('e4')); const ok = await finche(() => (JSON.parse(localStorage.getItem('scacchi')).S.mosse || []).length > 1, 25000); dillo(ok, 'una mossa, e la risposta del computer'); await aspetta(1500); await foto('partita'); }
    await nav('impara'); await foto('impara'); await nav('profilo'); await foto('profilo'); await nav('imposta'); await premi(/^L’app/, 'impind'); await foto('app');
    // indietro, quello di Android: dalla pagina di un gruppo all'indice, poi alla scacchiera
    if (android) { dice('INDIETRO'); await aspetta(1700); dillo($('impt').textContent === 'Impostazioni', 'indietro torna all’indice'); dice('INDIETRO'); await aspetta(1700); dillo(!!document.querySelector('#nav button[data-c=gioca][aria-current], #nav button[data-c=gioca].su, #nav button[data-c=gioca][aria-pressed=true]') || vede($('bd')), 'indietro torna alla scacchiera'); }
    dillo(typeof navigator.share === 'function', 'condividere i link'); dillo(!!crypto.subtle && isSecureContext, 'pagina sicura, con la crittografia'); dillo('mediaDevices' in navigator, 'microfono'); dillo(!!indexedDB && !!self.caches, 'archivi');
    if (C) for (const d of ['LIBRARY', 'LIBRARY_NO_CLOUD']) try { await Promise.race([C.nativePromise('Filesystem', 'writeFile', { path: 'giro.txt', directory: d, data: 'prova', encoding: 'utf8', recursive: true }), new Promise((_, no) => setTimeout(no, 5000, Error('non risponde')))]); const r = await C.nativePromise('Filesystem', 'readFile', { path: 'giro.txt', directory: d, encoding: 'utf8' }); dillo(r.data === 'prova', 'un file in ' + d); } catch (e) { dillo(false, `un file in ${d}: ` + (e && (e.message || JSON.stringify(e)))); }
    for (const [n, u, x] of [['il server delle partite', 'gioco', { fa: 'leggi', codice: 'ZZZZZZ' }], ['le statistiche', 'conti', { fa: 'niente' }]]) try { const r = await fetch(`https://sxuprfbdtvbcxigyeivj.supabase.co/functions/v1/${u}`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(x) }); dillo(true, n + ' risponde: ' + JSON.stringify(await r.json()).slice(0, 60)); } catch (e) { dillo(false, n + ': ' + e.message + ' (origine ' + location.origin + ')'); }
    try { const r = await fetch('https://blfrlrnz.github.io/64-Squares/voce/pezzi/suoni-00.bin', { method: 'HEAD' }); dillo(r.ok, 'le voci si possono scaricare'); } catch (e) { dillo(false, 'voci: ' + e.message); }
    const s = getComputedStyle(document.body); dice('MISURE', 'tetto', s.getPropertyValue('--tetto'), 'safe', s.getPropertyValue('--safe'), 'nav', 'barra da', Math.round($('nav').getBoundingClientRect().top), 'a', Math.round($('nav').getBoundingClientRect().bottom), 'di', innerHeight);
    dice('FINE');
  });
})();
