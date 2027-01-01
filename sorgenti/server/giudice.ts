// 64 Squares: la porta di chi giudica le segnalazioni. Gira su Supabase come funzione «giudice», con verify_jwt spento: si entra col codice delle statistiche, e il database lo controlla a ogni richiesta.
// La chiama la pagina statistiche/: { codice, fa: 'elenco' | 'apri' | 'voce' | 'decidi' | …, … }. Quello che si può fare sta nella funzione giudice di schema.sql; qui si controllano le richieste e si avvisano le persone.
import { bussa, buono, nuovaChiave } from './bussa.ts'

const CASA = Deno.env.get('SUPABASE_URL')!
const CHIAVE: string = (() => { try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default || '' } catch { return '' } })() || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const TESTE = { apikey: CHIAVE, 'Content-Type': 'application/json', ...(CHIAVE.startsWith('eyJ') ? { Authorization: 'Bearer ' + CHIAVE } : {}) }
// deno-lint-ignore no-explicit-any
type P = any
const manda = (via: string, x: unknown) => fetch(CASA + via, { method: 'POST', headers: TESTE, body: JSON.stringify(x) })
async function db(f: string, x: Record<string, unknown>) {
  const r = await manda('/rest/v1/rpc/' + f, x), t = await r.text()
  if (!r.ok) throw Error(f + ' ' + r.status + ' ' + t.slice(0, 300))
  return t ? JSON.parse(t) : null
}
const impronta = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))), (x) => x.toString(16).padStart(2, '0')).join('')
const semplice = (t: unknown) => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const pulisci = (t: unknown, n: number) => [...String(t ?? '').normalize('NFC').replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, (c) => c === '\n' ? c : '').trim()].slice(0, n).join('').trim()
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, MOTIVI = new Set('offese minacce odio sesso minori spam nome gioco altro'.split(' ')), CHE = new Set(['richiamo', 'nome', 'foto', 'chat', 'online'])
const caso = (x: P) => Number.isSafeInteger(x.s) && x.s > 0 ? { s: x.s } : null, giorni = (n: unknown) => Number.isInteger(n) ? Math.max(0, Math.min(3650, n as number)) : 7

// che cosa si può chiedere, e con quali dati. Chi torna null ha chiesto una cosa che non ha senso
const AZIONI: Record<string, (x: P) => P> = {
  elenco: () => ({}),
  cerca: (x) => ({ q: semplice(x.q).slice(0, 24).trim() }),
  persona: (x) => UUID.test(x.g) ? { g: x.g } : null,
  apri: caso, fascicolo: caso,
  voce: (x) => caso(x) && Number.isSafeInteger(x.m) ? { s: x.s, m: x.m } : null,
  tieni: (x) => caso(x) && { s: x.s, si: !!x.si },
  decidi: (x) => caso(x) && (x.esito === 'niente' || CHE.has(x.esito)) ? { s: x.s, esito: x.esito, giorni: giorni(x.giorni), perche: pulisci(x.perche, 500) } : null,
  provvedi: (x) => UUID.test(x.g) && CHE.has(x.che) && MOTIVI.has(x.motivo) ? { g: x.g, che: x.che, motivo: x.motivo, giorni: giorni(x.giorni), perche: pulisci(x.perche, 500) } : null,
  togli: (x) => Number.isSafeInteger(x.p) ? { p: x.p } : null,
  avviso: (x) => buono(x.indirizzo) && /^[\w-]{87}$/.test(x.p) && /^[\w-]{22}$/.test(x.a) ? { indirizzo: x.indirizzo, p: x.p, a: x.a } : null,
}
const PAUSA = Number(Deno.env.get('PAUSA_AVVISI') || 5000)
const chiave = async () => await db('chiave', { p: null, s: null }) || await db('chiave', await nuovaChiave())
// chi ha l'app aperta lo sa subito dal suo canale; agli altri arriva una notifica, che non dice di che cosa si tratta: sullo schermo bloccato la legge chiunque
async function avvisa(g: string, x: P) {
  const campana = await db('campana_di', { g })
  if (!campana) return
  await manda('/realtime/v1/api/broadcast', { messages: [{ topic: campana, event: 'giustizia', payload: {}, private: false }] })
  await new Promise((r) => setTimeout(r, PAUSA))
  const L = await db('avvisi_per', { chi_: g, secondi: Math.ceil(PAUSA / 1000) + 1 }), k = L.length && await chiave()
  for (const v of L) { const s = await bussa(v, k, x, 604800); if (s === 404 || s === 410) await db('avviso_morto', { indirizzo_: v.indirizzo }) }
}

Deno.serve(async (req) => {
  const o = req.headers.get('origin') || '', buona = o === 'https://blfrlrnz.github.io' || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)
  const teste = { 'Access-Control-Allow-Origin': buona ? o : 'https://blfrlrnz.github.io', Vary: 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' }
  const dice = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: teste })
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...teste, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Access-Control-Max-Age': '86400' } })
  if (req.method !== 'POST') return dice({ no: 'metodo' }, 405)
  try {
    const t = await req.text()
    if (t.length > 8000) return dice({ no: 'grande' }, 413)
    let x: P
    try { x = JSON.parse(t) } catch { return dice({ no: 'richiesta' }, 400) }
    const codice = String(x?.codice ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (!/^[A-HJKMNP-Z2-9]{12}$/.test(codice)) return dice({ no: 'codice' })
    const chi = (await impronta(CHIAVE + new Date().toISOString().slice(0, 10) + (req.headers.get('x-forwarded-for') || '').split(',')[0].trim())).slice(0, 24), entra = { impronta_: await impronta(codice), chi }
    // la chiave pubblica per iscriversi alle notifiche, e il modo di togliersi: prima si controlla il codice, come per tutto il resto
    if (x.fa === 'avviso' && (!x.indirizzo || x.via)) {
      const r = await db('giudice', { ...entra, fa: 'elenco', x: {} })
      if (r.no) return dice(r)
      if (x.via && buono(x.indirizzo)) { await db('giudice_morto', { indirizzo_: x.indirizzo }); return dice({ fatto: true }) }
      return dice({ chiave: (await chiave()).p })
    }
    const f = typeof x.fa === 'string' && Object.hasOwn(AZIONI, x.fa) ? AZIONI[x.fa](x) : null
    if (!f) return dice({ no: 'richiesta' }, 400)
    const r = await db('giudice', { ...entra, fa: x.fa, x: f })
    if (r.fatto && r.chi) EdgeRuntime.waitUntil(avvisa(r.chi, { t: '64 Squares', x: x.fa === 'togli' ? 'Un provvedimento sul tuo profilo è stato tolto.' : 'C’è un avviso sul tuo profilo. Tocca per leggerlo.', tag: 'giustizia', u: '#avvisi' }).catch((e) => console.error('avvisa', String(e))))
    if (r.fatto && r.da) EdgeRuntime.waitUntil(avvisa(r.da, { t: 'La tua segnalazione', x: 'L’abbiamo guardata. Tocca per sapere com’è andata.', tag: 'giustizia', u: '#avvisi' }).catch((e) => console.error('avvisa', String(e))))
    return dice(r)
  } catch (e) {
    console.error('guasto', String(e))
    return dice({ no: 'guasto' }, 500)
  }
})
