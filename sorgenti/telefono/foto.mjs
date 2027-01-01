// Le foto dell'app sui telefoni simulati, e le prove che si fanno solo lì.   node foto.mjs android|iphone app.squares64[.giro] cartella   (l'app dev'essere quella col giro, già installata)
// Legge dal registro quello che dice giro.js, fotografa lo schermo, tocca e preme indietro quando glielo chiede
import { spawn, execFileSync } from 'node:child_process'; import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs'; import { join } from 'node:path';
const [, , che, id, dove = 'foto'] = process.argv, android = che === 'android'; mkdirSync(dove, { recursive: true });
const adb = (...x) => execFileSync('adb', x, { maxBuffer: 64e6 }), sim = (...x) => execFileSync('xcrun', ['simctl', ...x], { maxBuffer: 64e6 }), dorme = ms => new Promise(r => setTimeout(r, ms));
const esito = join(dove, 'esito.txt'); writeFileSync(esito, ''); const nota = x => { console.log(x); appendFileSync(esito, x + '\n'); };
let n = 0; const scatta = nome => { const f = join(dove, `${String(++n).padStart(2, '0')}-${nome}.png`); try { android ? writeFileSync(f, adb('exec-out', 'screencap', '-p')) : sim('io', 'booted', 'screenshot', f); } catch (e) { nota('NO foto ' + nome + ': ' + e.message.slice(0, 120)); } };
function giro(ms) { return new Promise(si => { let buf = '', chiuso = false; const p = android ? spawn('adb', ['logcat', '-v', 'raw', '-T', '1']) : spawn('xcrun', ['simctl', 'launch', '--console-pty', '--terminate-running-process', 'booted', id]);
    const fine = c => { if (chiuso) return; chiuso = true; clearTimeout(t); p.kill(); si(c); }, t = setTimeout(() => { nota('NO tempo scaduto'); scatta('fermo'); fine(false); }, ms);
    const leggi = d => { buf += d; const L = buf.split('\n'); buf = L.pop(); for (const l of L) { const m = /GIRO (\S+) ?(.*?)(?:\s*$|["'])/.exec(l); if (!m) { if (/FATAL EXCEPTION|Process: app\.squares64|Fatal error/.test(l)) nota('GUASTO ' + l.slice(0, 200)); continue; } const [, c, x] = m;
        if (c === 'FOTO') scatta(x.trim()); else if (c === 'TOCCA' && android) adb('shell', 'input', 'tap', ...x.trim().split(' ')); else if (c === 'INDIETRO' && android) adb('shell', 'input', 'keyevent', '4'); else nota(c + ' ' + x); if (c === 'FINE') fine(true); } };
    p.stdout.on('data', leggi); p.stderr.on('data', leggi); if (android) setTimeout(() => adb('shell', 'am', 'start', '-n', `${id}/app.squares64.MainActivity`), 800); }); }
const ok = await giro(300000);
if (android && ok) { // l'app va dietro, e la copia di riserva dev'essere scritta; poi si svuota l'archivio della pagina, come fa il telefono quando manca spazio, e si riapre
  try { adb('shell', 'input', 'keyevent', '3'); await dorme(4000); nota('dietro: ' + String(adb('logcat', '-d', '-v', 'raw', '-t', '400')).split('\n').filter(l => /GIRO|Filesystem|copia di riserva/.test(l)).slice(-6).join(' | ').slice(0, 700)); const L = String(adb('shell', 'run-as', id, 'ls', 'files')); nota((/copia-[ab]\.json/.test(L) ? 'OK' : 'NO') + ' copia di riserva scritta: ' + L.trim().split(/\s+/).join(' '));
    adb('shell', 'am', 'force-stop', id); await dorme(800); adb('shell', 'run-as', id, 'rm', '-rf', 'app_webview'); nota('archivio svuotato'); if (!await giro(60000)) nota('NO copia di riserva: non è tornata'); } catch (e) { nota('NO copia di riserva: ' + e.message.slice(0, 200)); } }
process.exit(0);
