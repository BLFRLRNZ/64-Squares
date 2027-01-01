// 64 Squares sul telefono: mette in www/ i file che finiscono dentro l'app. Sono quelli del sito, già montati da monta.py
//   node prepara.mjs [--prova] [--giro]      --prova: la versione da provare, non conta per le statistiche;  --giro: gira da sola, per le foto (giro.js)
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const qui = dirname(fileURLToPath(import.meta.url)), casa = resolve(qui, '../..'), www = join(qui, 'www'), vuole = x => process.argv.includes('--' + x);
// Stockfish viaggia nel pacchetto. Le voci no, pesano 334 MB: si scaricano dal sito, come sempre, quando uno le sceglie. Il manifesto e sw.js servono solo al browser
const CARTELLE = ['font', 'img', 'libro', 'sf', 'voce', 'vocali'], via = f => /^voce\/pezzi(\/|$)|(^|\/)(LEGGIMI|leggimi)/.test(f);
rmSync(www, { recursive: true, force: true }); mkdirSync(www);
for (const d of CARTELLE) cpSync(join(casa, d), join(www, d), { recursive: true, filter: f => !via(relative(casa, f).replaceAll('\\', '/')) });
mkdirSync(join(www, 'icone')); for (const f of ['favicon-32.png', 'favicon.svg', 'apple-touch-icon.png', 'icona-192.png']) if (existsSync(join(casa, 'icone', f))) cpSync(join(casa, 'icone', f), join(www, 'icone', f));
const numero = /NUMERO,DATA='([\d.]+)'/.exec(readFileSync(join(casa, 'sorgenti/monta.py'), 'utf8'))[1];
let t = readFileSync(join(casa, 'index.html'), 'utf8'); const primo = t.indexOf('<script>');
// se l'app si apre toccando una notifica, il posto dove andare arriva come nel browser: dopo il cancelletto
t = t.slice(0, primo) + `<script>self.APP64=${JSON.stringify({ numero, prova: vuole('prova') })};if(self.AvvisoN){const u=AvvisoN.vai();if(u)location.hash=u}</script>` + (vuole('giro') ? '<script src="giro.js"></script>' : '') + t.slice(primo);
t = t.replace(/<link rel="manifest"[^>]*>\n?/, '');
writeFileSync(join(www, 'index.html'), t); if (vuole('giro')) cpSync(join(qui, 'giro.js'), join(www, 'giro.js'));
let n = 0, peso = 0; const conta = d => { for (const f of readdirSync(d)) { const p = join(d, f), s = statSync(p); if (s.isDirectory()) conta(p); else { n++; peso += s.size; } } }; conta(www);
console.log(`www: ${numero}, ${n} file, ${(peso / 1e6).toFixed(1)} MB${vuole('prova') ? ', in prova' : ''}${vuole('giro') ? ', col giro' : ''}`);
