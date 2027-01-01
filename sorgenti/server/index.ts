// 64 Squares: l'arbitro delle partite a distanza. Gira su Supabase come funzione «gioco», con verify_jwt spento: chi chiama lo riconosce lei.
// Ogni richiesta è un POST con un testo JSON: { io: [numero, segreto], fa: 'mossa', … }. Risponde { p: partita }, { L: partite } oppure { no: motivo }.
// Le regole sono quelle dell'app (motore.js), prese da GitHub a un commit preciso. Le tabelle e le funzioni del database stanno in schema.sql.
import { INIZIO, Motore } from 'https://raw.githubusercontent.com/BLFRLRNZ/64-Squares/f08568c86e4ecc7e7f41ad442064af7d3ad70e58/sorgenti/server/motore.js'
import { bussa, buono, conApp, diApp, nuovaChiave } from './bussa.ts'
import { daChi, indirizzo, spedisci } from './posta.ts'

const CASA = Deno.env.get('SUPABASE_URL')!
const CHIAVE: string = (() => { try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default || '' } catch { return '' } })() || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const TESTE = { apikey: CHIAVE, 'Content-Type': 'application/json', ...(CHIAVE.startsWith('eyJ') ? { Authorization: 'Bearer ' + CHIAVE } : {}) }
const M = Motore()
// l'audio di un vocale: Opus dentro Ogg, in base64
const eVoce = (d: unknown): d is string => typeof d === 'string' && d.length <= VOCE && d.length >= 200 && /^[A-Za-z0-9+/]+={0,2}$/.test(d) && /^OggS[^]{24}OpusHead$/.test(atob(d.slice(0, 48)))
// quanto può pesare una richiesta, quanto uno zaino e quanto un vocale (un minuto, in base64)
const PESO = 90000, ZAINO = 120000, VOCE = 250000
const manda = (via: string, x: unknown) => fetch(CASA + via, { method: 'POST', headers: TESTE, body: JSON.stringify(x) })
async function db(f: string, x: Record<string, unknown>) {
  const r = await manda('/rest/v1/rpc/' + f, x)
  const t = await r.text()
  if (!r.ok) throw Error(f + ' ' + r.status + ' ' + t.slice(0, 300))
  return t ? JSON.parse(t) : null
}

const esa = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
const caso = (n: number) => crypto.getRandomValues(new Uint8Array(n))
const impronta = async (t: string) => esa(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))))
// sei segni facili da dettare al telefono: niente 0 e O, niente 1, I e L
const SEGNI = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const nuovoCodice = () => { let s = ''; while (s.length < 6) for (const x of caso(12)) if (x < 248 && s.length < 6) s += SEGNI[x % 31]; return s }

// il nome per la ricerca: senza accenti, maiuscole e segni
const semplice = (t: unknown) => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, ESA64 = /^[0-9a-f]{64}$/
// il nickname per entrare: da 3 a 20 fra lettere senza accenti, numeri, punto e trattini. Maiuscole e minuscole sono la stessa cosa
const NICK = /^[a-z0-9][a-z0-9._-]{2,19}$/i
type P = any
const altro = (l: string) => (l === 'w' ? 'b' : 'w'), tocca = (p: P) => (p.n % 2 ? 'b' : 'w')
const lato = (p: P, io: string) => (p.bianco === io ? 'w' : p.nero === io ? 'b' : '')
const vinta = (l: string) => (l === 'w' ? '1-0' : '0-1')

// la partita vista da uno dei due: dell'altro si dicono solo il numero, il nome, il paese e se c'è una foto
function vista(p: P, io: string) {
  const me = lato(p, io), lui = me ? (me === 'w' ? p.N : p.B) : p.creatore === io ? p.I : p.C
  return {
    id: p.id, v: p.v, stato: p.stato, me, mia: p.creatore === io, codice: p.creatore === io && p.stato === 'attesa' ? p.codice || '' : '', salone: p.salone, scelta: p.scelta, diretta: !!p.invitato, trovata: !!p.trovata,
    // la foto è per gli amici: chi si è trovato con la ricerca non la vede
    lui: lui ? { id: lui.id, nome: lui.nome, paese: lui.paese, foto: p.trovata ? 0 : lui.foto_n, elo: (me ? p['e' + altro(me)] : p.creatore === io ? null : p.ec) ?? null, de: (me && p['d' + altro(me)]) ?? null } : null,
    // il mio punteggio Elo in questo tipo di partita e, alla fine, di quanto è cambiato: li calcola il database
    elo: (me ? p['e' + me] : p.creatore === io ? p.ec : null) ?? null, de: (me && p['d' + me]) ?? null, mosse: p.mosse, n: p.n, base: p.base, inc: p.inc, tw: p.tw, tb: p.tb, da: p.da, patta: p.patta, ris: p.ris, motivo: p.motivo,
    seguito: p.seguito || '', nata: p.nata, finita: p.finita,
  }
}
// un avviso sul canale di qualcuno. Se si perde non succede niente: l'app rilegge tutto quando si riapre
const suona = (messages: P[]) => EdgeRuntime.waitUntil(manda('/realtime/v1/api/broadcast', { messages }).then(async (r) => { if (!r.ok) console.error('avviso', r.status, (await r.text()).slice(0, 200)) }, (e) => console.error('avviso', String(e))))
// avvisa quelli che non hanno fatto la richiesta, e chi l'ha fatta se ha un altro telefono collegato. prima è com'era la partita: serve a capire che cosa è successo
function annuncia(p: P, chi: string, prima: P) {
  const L = [p.B, p.N, p.C, p.I].filter((x, i, a) => x && (x.id !== chi || x.tel) && a.findIndex((y) => y && y.id === x.id) === i)
  if (L.length) suona(L.map((x) => ({ topic: x.campana, event: 'partita', payload: { p: vista(p, x.id), ...(x.id === chi ? { io: true } : {}) }, private: false })))
  for (const x of L) if (x.avvisi && x.id !== chi) { const q = notizia(p, x.id, prima); if (q) chiamalo(x, { ...q, tag: 'p-' + p.id, u: '#partita-' + p.id }, p.base && p.stato === 'gioca' ? Math.min(86400, Math.max(60, resta(p) / 1000 | 0)) : 172800) }
}
// ---- le notifiche: chi ha l'app aperta risponde all'avviso in pochi secondi. Se non lo fa, si bussa al suo telefono
const PAUSA = Number(Deno.env.get('PAUSA_AVVISI') || 5000)
let firmaAvvisi: P = null, lettaAvvisi = 0
// la chiave delle notifiche e, per l'app Android, i numeri del progetto Firebase: finché mancano si riguarda ogni minuto, così si accende da sola quando arrivano
async function chiaveAvvisi() {
  if (firmaAvvisi && (firmaAvvisi.android || !conApp() || Date.now() - lettaAvvisi < 60000)) return firmaAvvisi
  lettaAvvisi = Date.now()
  return firmaAvvisi = (await db('chiave', { p: null, s: null })) || await db('chiave', await nuovaChiave())
}
function chiamalo(chi: P, x: P, durata: number) {
  EdgeRuntime.waitUntil((async () => {
    await new Promise((r) => setTimeout(r, PAUSA))
    const L = await db('avvisi_per', { chi_: chi.id, secondi: Math.ceil(PAUSA / 1000) + 1 }), k = L.length && await chiaveAvvisi()
    for (const v of L) { const s = await bussa(v, k, x, durata); if (s === 404 || s === 410) await db('avviso_morto', { indirizzo_: v.indirizzo }) }
  })().catch((e) => console.error('bussa', String(e))))
}
// ---- il sigillo. Ogni messaggio parte con una firma che solo il server sa fare: dice chi l'ha scritto, a chi, quando e che cosa. I messaggi qui non restano, ma se un giorno qualcuno ne segnala uno, la firma dice se è passato davvero di qui, parola per parola
let chiaveSigillo: CryptoKey | null = null
async function sigilla(m: P, da: string, a: string) {
  chiaveSigillo ||= await crypto.subtle.importKey('raw', new TextEncoder().encode('sigillo:' + (await chiaveAvvisi())!.s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return esa(new Uint8Array(await crypto.subtle.sign('HMAC', chiaveSigillo, new TextEncoder().encode(JSON.stringify([m.id, da, a, m.quando, m.testo, m.voce ? [m.voce.s, m.voce.o, m.voce.h || ''] : 0]))))).slice(0, 40)
}
// un'impronta che sa rifare solo il server: dell'email di recupero, e dei codici che ci si mandano, nel database resta questa
let chiavePosta: CryptoKey | null = null
async function segno(che: string, t: string) {
  chiavePosta ||= await crypto.subtle.importKey('raw', new TextEncoder().encode('posta:' + (await chiaveAvvisi())!.s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return esa(new Uint8Array(await crypto.subtle.sign('HMAC', chiavePosta, new TextEncoder().encode(che + ':' + t))))
}
const seiCifre = () => { const n = new Uint32Array(1); do crypto.getRandomValues(n); while (n[0] >= 4294000000); return String(n[0] % 1000000).padStart(6, '0') }
// un testo scritto da una persona: senza segni invisibili, e non più lungo di n
const pulisci = (t: unknown, n: number) => [...String(t ?? '').normalize('NFC').replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, (c) => c === '\n' ? c : '').replace(/\n{3,}/g, '\n\n').trim()].slice(0, n).join('').trim()
// perché si segnala qualcuno. Nei casi gravi si può mandare la chat intera, e chi giudica la può portare alla polizia. Le stesse parole stanno nell'app (giustizia.js) e nelle statistiche
const MOTIVI: P = { offese: 'Offese o insulti', minacce: 'Minacce o molestie', odio: 'Odio o discriminazione', sesso: 'Contenuti a sfondo sessuale', minori: 'Riguarda un minore', spam: 'Pubblicità o truffe', nome: 'Nome o foto non adatti', gioco: 'Scorretto in partita', altro: 'Altro' }
const GRAVI = new Set(['minacce', 'sesso', 'minori'])
const primo = (l: P) => String(l?.nome || '').split(' ')[0] || 'L’altro', orologio = (ms: number) => { const s = Math.max(0, ms / 1000 | 0); return (s >= 3600 ? (s / 3600 | 0) + ':' + String((s % 3600) / 60 | 0).padStart(2, '0') : s / 60 | 0) + ':' + String(s % 60).padStart(2, '0') }
const giorni = (n: number) => n === 1 ? 'un giorno' : n + ' giorni', comeSiGioca = (p: P) => p.base ? (p.base < 60 ? p.base + ' secondi' : p.base === 60 ? 'Un minuto' : Math.round(p.base / 60) + ' minuti') + ' a testa' : p.inc ? Mai(giorni(p.inc)) + ' per ogni mossa' : 'Senza orologio', Mai = (t: string) => t[0].toUpperCase() + t.slice(1)
const PERCHE: P = { matto: 'Scacco matto.', tempo: 'Tempo finito.', accordo: 'Patta d’accordo.', stallo: 'Stallo.', ripetizione: 'La stessa posizione tre volte.', cinquanta: 'Cinquanta mosse senza catture.', materiale: 'Non ci sono più pezzi per dare matto.' }
// che cosa c'è da dirgli, se c'è: una sfida, una risposta, una mossa, come è finita
function notizia(p: P, chi: string, prima: P) {
  const me = lato(p, chi), lui = me ? (me === 'w' ? p.N : p.B) : p.C, n = primo(lui)
  if (p.stato === 'attesa') return p.invitato === chi && !prima ? { t: (lui?.nome || 'Un amico') + ' ti sfida a scacchi', x: comeSiGioca(p) + '. Tocca per rispondere.' } : null
  if (p.stato === 'gioca') {
    if (!prima) return { t: p.trovata ? 'Ho trovato un avversario: ' + n : n + ' ha accettato la sfida', x: me === 'w' ? 'Hai il bianco: cominci tu.' : `Hai il nero: comincia ${n}.` }
    if (p.patta === altro(me) && prima.patta !== p.patta) return { t: n + ' propone la patta', x: 'Tocca per rispondere.' }
    if (p.n > prima.n && tocca(p) === me) return { t: 'Tocca a te', x: `${n} ha giocato ${M.partita(INIZIO, mosse(p)).at(-1).san}.` + (p.base ? ` Ti restano ${orologio(p['t' + me])}.` : p.inc ? ` Hai ${giorni(p.inc)}.` : '') }
    return null
  }
  if (p.stato !== 'finita' || prima && prima.stato === 'finita') return null
  return { t: p.ris === '½' ? 'Patta con ' + n : (p.ris === '1-0') === (me === 'w') ? 'Hai vinto contro ' + n : 'Ha vinto ' + n, x: (p.motivo === 'abbandono' ? n + ' ha lasciato la partita.' : PERCHE[p.motivo] || '') + ' Tocca per rivederla col maestro.' }
}
const mosse = (p: P): string[] => (p.mosse ? p.mosse.split(' ') : [])
// quanto resta a chi deve muovere. Con base 0 e inc maggiore di 0 la partita è a giorni: inc dice quanti per ogni mossa, e a ogni mossa si riparte da capo
const resta = (p: P) => (p.base ? p['t' + tocca(p)] : p.inc ? p.inc * 864e5 : Infinity) - p.da
// tempo finito: vince l'altro, a meno che col suo materiale non possa dare matto
function scaduta(p: P, grazia: number) {
  if (p.stato !== 'gioca' || p.n < 2 || resta(p) > -grazia) return null
  const l = tocca(p), v = altro(l)
  const q = M.partita(INIZIO, mosse(p)), forza = q[q.length - 1].b.filter((x: string) => x && (x === x.toUpperCase()) === (v === 'w'))
  return { stato: 'finita', ris: forza.length > 2 || forza.some((x: string) => /[pqr]/i.test(x)) ? vinta(v) : '½', motivo: 'tempo', patta: '', ['t' + l]: 0 }
}
// legge la partita, decide che cosa cambia e lo scrive; se intanto è cambiata, ricomincia da capo
async function cambia(io: string, seg: string, g: string, f: (p: P, l: string) => P) {
  for (let k = 0; k < 4; k++) {
    const p = await db('prendi', { io, seg, g })
    if (p.no) return p
    const x = scaduta(p, f === solo ? 700 : 1200) || f(p, lato(p, io))
    if (!x) return { p: vista(p, io) }
    if (x.no) return { no: x.no, p: vista(p, io) }
    const r = await db('scrivi', { g, da: p.v, x })
    if (r) { annuncia(r, io, p); return { p: vista(r, io) } }
  }
  return { no: 'occupata' }
}
// chi chiede solo com'è la partita non cambia niente, a meno che il tempo dell'altro sia finito
const solo = (_p: P, _l: string): P => null
const finisce = (ris: string, motivo: string) => ({ stato: 'finita', ris, motivo, patta: '' })

const AZIONI: Record<string, (io: string, seg: string, x: P, chi: () => Promise<string>) => Promise<P>> = {
  async profilo(io, seg, x, chi) {
    const nome = [...String(x.nome ?? '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 24).join('').trim(), paese = /^[A-Z]{2}$/.test(x.paese) ? x.paese : ''
    if (!nome) return { no: 'nome' }
    const cambia = x.foto !== undefined, foto = x.foto || null
    // solo JPEG piccoli: la foto la rimpicciolisce il telefono prima di mandarla
    if (foto && !(typeof foto === 'string' && foto.length <= 64000 && foto.startsWith('/9j/') && /^[A-Za-z0-9+/]+={0,2}$/.test(foto))) return { no: 'foto' }
    // chi vuole farsi trovare ha un nome tutto suo; se è già preso, l'app lo dice e lo si cambia
    const cerca = semplice(nome), fermo = await db('fermo', { io }), visibile = fermo.online ? false : typeof x.visibile === 'boolean' ? x.visibile : null
    // un nome tolto da chi giudica non si rimette
    if (fermo.nomi.includes(cerca)) return { no: 'vietato' }
    if (visibile && cerca.length < 2) return { no: 'preso' }
    const dati = { io, seg, nome_: nome, paese_: paese, cambia, foto_: foto, campana_: 'io-' + esa(caso(20)), chi: await chi() }
    // mentre il database si aggiorna può non conoscere ancora la forma nuova: il profilo si salva lo stesso, senza farsi trovare
    const r = await db('profilo', { ...dati, cerca_: cerca, visibile_: visibile }).catch((e) => { if (!String(e).includes('profilo 404')) throw e; return db('profilo', dati) })
    if (r.no) return r
    if (Number.isInteger(x.livello) && x.livello >= 100 && x.livello <= 2400) await db('livello', { io, seg, l: x.livello })
    return { nome: r.nome, paese: r.paese, foto_n: r.foto_n, campana: r.campana, visibile: r.visibile }
  },
  async sfida(io, seg, x) {
    const con = UUID.test(x.con) ? x.con : null, scelta = /^[wbr]$/.test(x.scelta) ? x.scelta : 'r', base = Math.max(0, Math.min(10800, x.base | 0)), inc = Math.max(0, Math.min(base ? 180 : 14, x.inc | 0))
    for (let k = 0; k < 5; k++) {
      const r = await db('sfida', { io, seg, codice_: nuovoCodice(), salone_: 'sala-' + esa(caso(20)), scelta_: scelta, base_: base, inc_: inc, con_: con })
      if (r.no === 'codice') continue
      if (r.no) return r
      annuncia(r, io, null)
      return { p: vista(r, io) }
    }
    return { no: 'occupata' }
  },
  // per nome fra chi si fa trovare; senza un nome, chi è in linea adesso
  async trova(io, seg, x, chi) {
    const q = semplice(x.q).slice(0, 24).trim()
    if (q.length === 1) return { L: [] }
    const r = await db('trova', { io: io || null, seg, q, chi: await chi() })
    if (r.no || !r.L.length) return r
    const e = await db('elo_di', { x: r.L.map((p: P) => p.id) })
    return { L: r.L.map((p: P) => ({ ...p, elo: e[p.id] ?? null })) }
  },
  qui: (io, seg, x) => db('presente', { io, seg, si: x.si !== false }),
  async leggi(io, _seg, x, chi) {
    const codice = String(x.codice || '').toUpperCase()
    if (!/^[A-Z2-9]{6}$/.test(codice)) return { no: 'codice' }
    if (await db('frena', { k: 'leggi:' + (await chi()), ogni: 3600, massimo: 240 })) return { no: 'troppo' }
    const r = await db('leggi', { codice_: codice, io: io || null })
    return r.no ? r : { s: r }
  },
  async entra(io, seg, x, chi) {
    const codice = x.codice ? String(x.codice).toUpperCase() : null
    if (codice ? !/^[A-Z2-9]{6}$/.test(codice) : !UUID.test(x.g)) return { no: 'codice' }
    if (codice && await db('frena', { k: 'leggi:' + (await chi()), ogni: 3600, massimo: 240 })) return { no: 'troppo' }
    const r = await db('entra', { io, seg, codice_: codice, g: codice ? null : x.g })
    if (r.no) return r
    if (r.stato === 'gioca' && r.n === 0) annuncia(r, io, null)
    return { p: vista(r, io) }
  },
  // ---- trovare un avversario del proprio livello: stesso tempo, punteggio vicino. Con l'orologio il telefono lo richiama finché aspetta, a giorni basta una volta. con via si smette
  async cerca(io, seg, x) {
    const base = Math.max(0, Math.min(10800, x.base | 0)), inc = Math.max(0, Math.min(base ? 180 : 14, x.inc | 0))
    if (!base && !inc) return { no: 'richiesta' }
    const r = await db(x.via ? 'smetti' : 'cerca', { io, seg, base_: base, inc_: inc, ...(x.via ? {} : { salone_: 'sala-' + esa(caso(20)) }) })
    if (!r.p) return r
    if (r.nuova) annuncia(r.p, io, null)
    return { p: vista(r.p, io) }
  },
  stato: (io, seg, x) => cambia(io, seg, x.g, solo),
  mossa: (io, seg, x) => cambia(io, seg, x.g, (p, l) => {
    if (p.stato !== 'gioca') return { no: 'finita' }
    if (p.n !== x.n || tocca(p) !== l) return { no: 'cambiata' }
    if (typeof x.u !== 'string' || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(x.u)) return { no: 'vietata' }
    const t: P = {}
    if (p.base && p.n > 1) {
      // la rete non si paga: il telefono dice quanto ci ha pensato, e gli si crede fino a un secondo
      const usato = Math.max(0, p.da - 1000, Math.min(p.da, Number.isFinite(x.ms) ? x.ms : p.da)), r = p['t' + l] - usato
      if (r <= 0) return scaduta({ ...p, da: 1e9 }, 0)
      t['t' + l] = Math.round(r + p.inc * 1000)
    }
    const L = [...mosse(p), x.u], q = M.partita(INIZIO, L)
    if (!q) return { no: 'vietata' }
    const u = q[q.length - 1], y = { ...t, n: L.length, mosse: L.join(' '), patta: p.patta === l ? l : '' }
    return u.fine ? { ...y, ...finisce(u.fine === 'matto' ? vinta(l) : '½', u.fine) } : y
  }),
  patta: (io, seg, x) => cambia(io, seg, x.g, (p, l) => p.stato !== 'gioca' ? { no: 'finita' } : x.si ? p.patta === altro(l) ? finisce('½', 'accordo') : p.patta === l ? null : { patta: l } : p.patta ? { patta: '' } : null),
  // chi lascia prima che si cominci davvero non perde: la partita si annulla
  abbandona: (io, seg, x) => cambia(io, seg, x.g, (p, l) => p.stato !== 'gioca' ? { no: 'finita' } : p.n < 2 ? { stato: 'annullata', motivo: 'abbandono' } : finisce(vinta(altro(l)), 'abbandono')),
  annulla: (io, seg, x) => cambia(io, seg, x.g, (p) => p.stato === 'attesa' ? { stato: 'annullata' } : p.stato === 'annullata' ? null : { no: 'cominciata' }),
  async rivincita(io, seg, x) {
    let r = await db('rivincita', { io, seg, g: x.g, salone_: 'sala-' + esa(caso(20)) })
    if (!r.no && r.stato === 'attesa' && r.creatore !== io) r = await db('entra', { io, seg, codice_: null, g: r.id })
    if (r.no) return r
    if (r.n === 0) annuncia(r, io, null)
    return { p: vista(r, io) }
  },
  // i vocali si consegnano solo a chi sa che farsene (voci): un'app rimasta indietro direbbe di averli, e si perderebbero. Restano qui finché non si aggiorna
  async mie(io, seg, x) {
    const [r, e, J] = await Promise.all([db('mie', { io, seg }), db('punti', { io, seg }), db('giustizia', { io, seg })])
    if (r.no) return r
    const eR = r.R?.length ? await db('elo_di', { x: r.R.map((p: P) => p.id) }) : {}
    // le partite finite per il tempo mentre nessuno guardava si chiudono adesso
    const L = await Promise.all(r.L.map(async (p: P) => scaduta(p, 700) ? (await cambia(io, seg, p.id, solo)).p || vista(p, io) : vista(p, io)))
    return { L, A: r.A.map((a: P) => ({ id: a.id, nome: a.nome, paese: a.paese, foto: a.foto_n, linea: !!a.linea, elo: e.A?.[a.id] ?? null, muto: a.chat === false, vinte: a.vinte, perse: a.perse, patte: a.patte, ultima: a.ultima })), campana: r.campana, visibile: !!r.visibile, chat: r.chat !== false, M: await Promise.all((r.M || []).filter((m: P) => x.voci || !m.voce).map(async (m: P) => ({ ...m, f: await sigilla(m, m.da, io) }))), J, E: e.E || [], livello: e.livello ?? null, conto: r.conto || null,
      R: (r.R || []).map((p: P) => ({ id: p.id, nome: p.nome, paese: p.paese, elo: eR[p.id] ?? null })), I: r.I || [], Q: r.Q || [] }
  },
  volto: (io, seg, x) => db('volto', { io, seg, con_: x.con }),
  dimentica: (io, seg, x) => db('dimentica', { io, seg, con_: x.con }),
  // ---- le amicizie: si chiede a chi si fa trovare; si risponde con si vero o falso; con via si ritira la propria richiesta
  async amicizia(io, seg, x) {
    const r = await db('amicizia', { io, seg, con_: x.con, si: typeof x.si === 'boolean' ? x.si : null, ritira: !!x.via })
    if (r.no || !r.a) return r
    suona([{ topic: r.a.campana, event: 'amicizia', payload: { amici: !!r.amici, da: { id: r.da.id, nome: r.da.nome, paese: r.da.paese, foto: r.amici ? r.da.foto_n : 0 } }, private: false }])
    if (r.a.avvisi) chiamalo(r.a, { ...(r.amici ? { t: 'Tu e ' + r.da.nome + ' siete amici', x: 'Ora potete sfidarvi e scrivervi.' } : { t: r.da.nome + ' ti chiede l’amicizia', x: 'Tocca per rispondere.' }), tag: 'a-' + io, u: '#amici' }, 1209600)
    return r.amici ? { amici: true } : { chiesta: true }
  },
  // ---- l'account: nickname e password, per ritrovarsi su un altro telefono. La password non arriva mai qui: il telefono manda una chiave ricavata da lei, e al database va solo l'impronta
  async account(io, seg, x) {
    if (typeof x.nick !== 'string' || !NICK.test(x.nick)) return { no: 'nick' }
    if (!ESA64.test(x.chiave)) return { no: 'richiesta' }
    return db('metti_account', { io, seg, nick_: x.nick, chiave_: await impronta('account:' + x.chiave), tieni_: typeof x.avvisi === 'string' ? x.avvisi : null })
  },
  // chi entra porta il segreto nuovo di questo telefono. Torna tutto quello che serve per ripartire
  async accedi(_io, _seg, x, chi) {
    if (!ESA64.test(x.segreto) || !ESA64.test(x.chiave)) return { no: 'richiesta' }
    if (typeof x.nick !== 'string' || !NICK.test(x.nick)) return { no: 'password' }
    return db('entra_account', { nick_: x.nick, chiave_: await impronta('account:' + x.chiave), seg_: await impronta(x.segreto), ind: await chi() })
  },
  esci: (io, seg) => db('esci_account', { io, seg }),
  // ---- l'email per recuperare la password, facoltativa. L'indirizzo qui non resta: lo riscrive chi ha bisogno del codice, e si confronta l'impronta
  // senza che: si può usare? e questo account ne ha già una? metti e conferma: la si aggiunge; togli; recupera, codice e rimetti: una password nuova, da un telefono qualsiasi
  async posta(io, seg, x, chi) {
    const accesa = !!(await daChi())
    if (!x.che) return { accesa, ...(io ? { messa: await db('ha_posta', { io, seg }) } : {}) }
    if (/^(metti|conferma|togli)$/.test(x.che) && !io) return { no: 'richiesta' }
    if (x.che === 'togli') return db('metti_posta', { io, seg, posta_: null, codice_: null })
    if (x.che === 'rimetti') return ESA64.test(x.gettone) && ESA64.test(x.chiave) && ESA64.test(x.segreto) ? db('rimetti_account', { gettone_: await impronta(x.gettone), chiave_: await impronta('account:' + x.chiave), seg_: await impronta(x.segreto) }) : { no: 'richiesta' }
    const e = indirizzo(x.email)
    if (!e) return { no: 'email' }
    const p = await segno('posta', e)
    if (x.che === 'metti' || x.che === 'recupera') {
      if (!accesa) return { no: 'spenta' }
      const c = seiCifre(), r = await db('nuovo_codice', { io: x.che === 'metti' ? io : null, seg, posta_: p, codice_: await segno('codice', p + c), ind: await chi() })
      if (r.no) return r
      if (x.che === 'metti') return await spedisci(e, c, r.nick, false) ? { mandato: true } : { no: 'posta' }
      // se con quell'indirizzo non c'è nessun account non lo si dice: la risposta è la stessa
      if (r.nick) EdgeRuntime.waitUntil(spedisci(e, c, r.nick, true))
      return { mandato: true }
    }
    if (!/^\d{6}$/.test(x.codice)) return { no: 'codice' }
    const c = await segno('codice', p + x.codice)
    if (x.che === 'conferma') return db('metti_posta', { io, seg, posta_: p, codice_: c })
    if (x.che === 'codice') { const g = esa(caso(32)), r = await db('apri_codice', { posta_: p, codice_: c, gettone_: await impronta(g), ind: await chi() }); return r.no ? r : { nick: r.nick, gettone: g } }
    return { no: 'richiesta' }
  },
  // lo zaino: senza d si legge, con d si scrive. Che cosa c'è dentro lo sa solo il telefono
  async zaino(io, seg, x) {
    if (x.d !== undefined && !(typeof x.d === 'string' && /^[gj][\x20-\x7e]*$/.test(x.d) && x.d.length <= ZAINO)) return { no: 'grande' }
    return db('zaino', { io, seg, v_: Number.isSafeInteger(x.v) && x.v > 0 ? x.v : 0, d_: x.d ?? null })
  },
  async cancella(io, seg) {
    const r = await db('cancella', { io, seg })
    if (r.no) return r
    for (const p of r.L) annuncia(p, io, { stato: 'gioca' })
    return { fatto: true }
  },
  // ---- la chat: fra amici, cioè fra chi ha già giocato insieme o si è chiesto l'amicizia. Il server fa solo da postino: tiene il messaggio finché il telefono dell'altro non dice di averlo, poi lo butta
  async scrivi(io, seg, x) {
    const testo = pulisci(x.testo, 500)
    if (!testo) return { no: 'vuoto' }
    const r = await db('scrive', { io, seg, con_: x.con, testo_: testo })
    if (r.no) return r
    r.m.f = await sigilla(r.m, io, x.con)
    suona([{ topic: r.a.campana, event: 'messaggio', payload: { m: r.m, da: { id: r.da.id, nome: r.da.nome, paese: r.da.paese, foto: r.da.foto_n } }, private: false }])
    if (r.a.avvisi) chiamalo(r.a, { t: r.da.nome, x: testo.slice(0, 180), tag: 'm-' + io, u: '#chat-' + io, m: r.m }, 1209600)
    return { m: r.m }
  },
  // un vocale: Opus dentro Ogg, lo stesso formato su tutti i telefoni. s dice quanti secondi dura, o com'è fatta l'onda, d è l'audio. L'avviso dice solo che c'è: il telefono lo viene a prendere con senti, lo salva, e solo allora dice di averlo
  async vocale(io, seg, x) {
    const s = x.s, d = x.d
    if (!Number.isInteger(s) || s < 1 || s > 60 || typeof x.o !== 'string' || !/^[0-9a-z]{1,64}$/.test(x.o)) return { no: 'richiesta' }
    if (!eVoce(d)) return { no: 'voce' }
    const testo = `Messaggio vocale (${orologio(s * 1000)})`
    const r = await db('vocale', { io, seg, con_: x.con, testo_: testo, voce_: { s, o: x.o, h: await impronta(d) }, dati_: d })
    if (r.no) return r
    r.m.f = await sigilla(r.m, io, x.con)
    suona([{ topic: r.a.campana, event: 'vocale', payload: { m: r.m, da: { id: r.da.id, nome: r.da.nome, paese: r.da.paese, foto: r.da.foto_n } }, private: false }])
    if (r.a.avvisi) chiamalo(r.a, { t: r.da.nome, x: '🎤 ' + testo, tag: 'm-' + io, u: '#chat-' + io, v: r.m }, 1209600)
    return { m: r.m }
  },
  senti: async (io, seg, x) => Number.isSafeInteger(x.quale) ? db('senti', { io, seg, quale: x.quale }) : { no: 'richiesta' },
  ricevuti: (io, seg, x) => db('ricevuti', { io, seg, quali: (Array.isArray(x.quali) ? x.quali : []).filter(Number.isSafeInteger).slice(0, 300) }),
  parla: (io, seg, x) => db('parla', { io, seg, si: !!x.si }),
  // ---- le segnalazioni. Le prove le manda il telefono di chi segnala, a pezzi: prima la segnalazione, poi i messaggi, poi l'audio dei vocali. A chi giudica arriva un avviso che dice di che cosa si tratta, non di chi (giudice.ts)
  async segnala(io, seg, x) {
    if (typeof x.motivo !== 'string' || !Object.hasOwn(MOTIVI, x.motivo)) return { no: 'richiesta' }
    const grave = GRAVI.has(x.motivo), r = await db('segnala', { io, seg, con_: x.con, motivo_: x.motivo, grave_: grave, intera_: grave && !!x.intera, nota_: pulisci(x.nota, 500) })
    if (r.no) return r
    if (r.G.length) EdgeRuntime.waitUntil((async () => {
      const k = (await chiaveAvvisi())!
      for (const v of r.G) { const s = await bussa(v, k, { t: grave ? 'Segnalazione grave' : 'Una segnalazione nuova', x: MOTIVI[x.motivo] + '. Tocca per guardarla.', tag: 'caso-' + r.s, u: '#caso-' + r.s }, 604800); if (s === 404 || s === 410) await db('giudice_morto', { indirizzo_: v.indirizzo }) }
    })().catch((e) => console.error('giudici', String(e))))
    return { s: r.s }
  },
  // i messaggi, fino a trecento per volta. vero dice se il sigillo torna: se no la prova si tiene lo stesso, ma chi giudica lo vede
  async prove(io, seg, x) {
    if (!Number.isSafeInteger(x.s)) return { no: 'richiesta' }
    const L = await Promise.all((Array.isArray(x.L) ? x.L : []).slice(0, 300).filter((m: P) => m && Number.isSafeInteger(m.id) && m.id > 0 && Number.isSafeInteger(m.quando) && typeof m.testo === 'string' && m.testo && [...m.testo].length <= 500).map(async (m: P) => {
      const v = m.voce, voce = v && Number.isInteger(v.s) && /^[0-9a-z]{1,64}$/.test(v.o) ? { s: v.s, o: v.o, h: ESA64.test(v.h) ? v.h : '' } : null, p = { id: m.id, mia: !!m.mia, testo: m.testo, quando: m.quando, voce, scelta: !!m.scelta }
      return { ...p, vero: typeof m.f === 'string' && m.f === await sigilla(p, p.mia ? io : x.con, p.mia ? x.con : io) }
    }))
    return L.length ? db('prova', { io, seg, s_: x.s, con_: x.con, x: L }) : { no: 'vuoto' }
  },
  async reperto(io, seg, x) {
    if (!Number.isSafeInteger(x.s) || !Number.isSafeInteger(x.m) || !eVoce(x.d)) return { no: 'richiesta' }
    return db('reperto', { io, seg, s_: x.s, m_: x.m, h_: await impronta(x.d), dati_: x.d })
  },
  // ha letto i provvedimenti presi su di lui (P), o com'è andata con quello che aveva segnalato (S)
  saputo: (io, seg, x) => db('saputo', { io, seg, p: (Array.isArray(x.P) ? x.P : []).filter(Number.isSafeInteger).slice(0, 50), s: (Array.isArray(x.S) ? x.S : []).filter(Number.isSafeInteger).slice(0, 50) }),
  // ---- le notifiche: senza indirizzo si chiede la chiave pubblica (e, se Firebase c'è, i numeri che servono all'app per Android), con l'indirizzo ci si iscrive, con via ci si toglie
  async avvisi(io, seg, x) {
    if (!x.indirizzo) { const k = await chiaveAvvisi(); return { chiave: k.p, ...(k.android && conApp() ? { android: k.android } : {}) } }
    const [p, a] = x.via ? [null, null] : [x.p, x.a]
    if (!io) return { no: 'richiesta' }
    if (!buono(x.indirizzo) && !(diApp(x.indirizzo) && (x.via || conApp())) || !x.via && !(/^[\w-]{87}$/.test(p) && /^[\w-]{22}$/.test(a))) return { no: 'indirizzo' }
    return db('avviso', { io, seg, indirizzo_: x.indirizzo, p, a })
  },
  // la chiama il database da solo, qualche volta al giorno
  async pulizia() { return await db('frena', { k: 'pulizia', ogni: 3600, massimo: 3 }) ? { no: 'troppo' } : { fatto: await db('pulizia', {}), scadute: await db('scadute', {}) } },
}
const LIBERE = new Set(['leggi', 'trova', 'accedi', 'posta', 'avvisi', 'pulizia']), CON_G = new Set(['stato', 'mossa', 'patta', 'abbandona', 'annulla', 'rivincita']), CON_AMICO = new Set(['volto', 'dimentica', 'amicizia', 'scrivi', 'vocale', 'segnala', 'prove'])
// che cosa non può fare chi ha un provvedimento addosso: senza chat non scrive, sospeso non comincia niente con nessuno. Le partite già aperte le finisce, per rispetto dell'altro
const FERMI: P = { scrivi: 'chat', vocale: 'chat', sfida: 'online', entra: 'online', cerca: 'online', rivincita: 'online', amicizia: 'online' }
// le richieste che possono pesare di più
const GRANDI: P = { zaino: ZAINO, vocale: VOCE, prove: VOCE, reperto: VOCE }

Deno.serve(async (req) => {
  const o = req.headers.get('origin') || '', buona = /^(https:\/\/blfrlrnz\.github\.io|https:\/\/localhost|capacitor:\/\/localhost|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/.test(o) // il sito, l'app per Android, quella per iPhone, e le prove
  const teste = { 'Access-Control-Allow-Origin': buona ? o : 'https://blfrlrnz.github.io', Vary: 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' }
  const dice = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: teste })
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...teste, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Access-Control-Max-Age': '86400' } })
  if (req.method !== 'POST') return dice({ no: 'metodo' }, 405)
  if (+(req.headers.get('content-length') || 0) > VOCE + 1000) return dice({ no: 'grande' }, 413)
  try {
    const t = await req.text()
    if (t.length > VOCE + 1000) return dice({ no: 'grande' }, 413)
    let x: P
    try { x = JSON.parse(t) } catch { return dice({ no: 'richiesta' }, 400) }
    if (t.length > (Object.hasOwn(GRANDI, String(x?.fa)) ? GRANDI[x.fa] + 1000 : PESO)) return dice({ no: 'grande' }, 413)
    const f = x && typeof x.fa === 'string' && Object.hasOwn(AZIONI, x.fa) ? AZIONI[x.fa] : null
    if (!f) return dice({ no: 'richiesta' }, 400)
    const [io, segreto] = Array.isArray(x.io) ? x.io : [], noto = typeof io === 'string' && UUID.test(io) && typeof segreto === 'string' && /^[0-9a-f]{64}$/.test(segreto)
    if (!noto && !LIBERE.has(x.fa) || CON_G.has(x.fa) && !UUID.test(x.g) || CON_AMICO.has(x.fa) && !UUID.test(x.con)) return dice({ no: 'richiesta' }, 400)
    // chi chiama senza essere conosciuto si conta per indirizzo, ma dell'indirizzo resta solo un'impronta che cambia ogni giorno
    const chi = async () => (await impronta(CHIAVE + new Date().toISOString().slice(0, 10) + (req.headers.get('x-forwarded-for') || '').split(',')[0].trim())).slice(0, 24)
    const seg = noto ? await impronta(segreto) : '', che = noto && !(x.via && /^(cerca|amicizia)$/.test(x.fa)) && !(x.fa === 'amicizia' && x.si === false) && FERMI[x.fa]
    if (che) { const g = await db('giustizia', { io, seg }); if (g[che]) return dice({ no: 'fermo', che, fino: g[che] }) }
    return dice(await f(noto ? io : '', seg, x, chi))
  } catch (e) {
    console.error('guasto', String(e))
    return dice({ no: 'guasto' }, 500)
  }
})
