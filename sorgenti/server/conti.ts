// 64 Squares: i conti, per le statistiche. Gira su Supabase come funzione «conti», con verify_jwt spento: quello che arriva si controlla qui.
// L'app manda le somme fatte sul telefono: { fa: 'segna', lotto, righe }. La pagina statistiche/ le legge, col suo codice: { fa: 'leggi', codice }.
// Non c'è niente che dica chi è stato, e non ci deve mai essere: né un nome, né un numero, né l'indirizzo. Le tabelle stanno in schema.sql.
const CASA = Deno.env.get('SUPABASE_URL')!
const CHIAVE: string = (() => { try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default || '' } catch { return '' } })() || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const TESTE = { apikey: CHIAVE, 'Content-Type': 'application/json', ...(CHIAVE.startsWith('eyJ') ? { Authorization: 'Bearer ' + CHIAVE } : {}) }
async function db(f: string, x: Record<string, unknown>) {
  const r = await fetch(CASA + '/rest/v1/rpc/' + f, { method: 'POST', headers: TESTE, body: JSON.stringify(x) })
  const t = await r.text()
  if (!r.ok) throw Error(f + ' ' + r.status + ' ' + t.slice(0, 300))
  return t ? JSON.parse(t) : null
}
const impronta = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))), (x) => x.toString(16).padStart(2, '0')).join('')

// che cosa può contare un telefono (sorgenti/conta.js). Le partite a distanza non ci sono: quelle le conta il database da solo
const CHE = new Set(('app minuti ora dove come voce maestro stile torna benvenuto lezione lezione-fine storia storia-fine storia-mossa dossier apertura apertura-fine memoria catalogo ' +
  'problema tema tema-primo corsa coordinate errori libera partita partita-via partita-vinta partita-persa partita-patta due tempo rivista incollata').split(' '))
const giorno = (g: unknown) => typeof g === 'string' && /^\d{4}-\d\d-\d\d$/.test(g) && !isNaN(+new Date(g)) && new Date(g).toISOString().slice(0, 10) === g
const intero = (n: unknown, a: number) => Number.isInteger(n) ? Math.max(0, Math.min(a, n as number)) : 0
// una riga: [giorno, che, cosa, volte, da quanti giorni mancava]. Quelle che non tornano si saltano
const riga = (r: unknown) => Array.isArray(r) && giorno(r[0]) && CHE.has(r[1]) && typeof r[2] === 'string' && /^(\*|[a-z0-9][a-z0-9-]{0,39})$/.test(r[2])
  ? [{ g: r[0], c: r[1], q: r[2], v: intero(r[3], r[1] === 'minuti' ? 1440 : 300), d: Number.isInteger(r[4]) && r[4] >= 0 && r[4] <= 31 ? r[4] : null }] : []

const AZIONI: Record<string, (x: any, chi: () => Promise<string>) => Promise<unknown>> = {
  async segna(x, chi) {
    const righe = Array.isArray(x.righe) ? x.righe.slice(0, 400).flatMap(riga) : []
    if (typeof x.lotto !== 'string' || !/^[0-9a-f]{16,40}$/.test(x.lotto) || !righe.length) return { no: 'richiesta' }
    return db('segna', { lotto: x.lotto, righe, chi: await chi() })
  },
  async leggi(x, chi) {
    const codice = String(x.codice ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (!/^[A-HJKMNP-Z2-9]{12}$/.test(codice)) return { no: 'codice' }
    return db('statistiche', { impronta_: await impronta(codice), chi: await chi() })
  },
}

Deno.serve(async (req) => {
  const o = req.headers.get('origin') || '', buona = /^(https:\/\/blfrlrnz\.github\.io|https:\/\/localhost|capacitor:\/\/localhost|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/.test(o) // il sito, l'app per Android, quella per iPhone, e le prove
  const teste = { 'Access-Control-Allow-Origin': buona ? o : 'https://blfrlrnz.github.io', Vary: 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' }
  const dice = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: teste })
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...teste, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Access-Control-Max-Age': '86400' } })
  if (req.method !== 'POST') return dice({ no: 'metodo' }, 405)
  try {
    const t = await req.text()
    if (t.length > 60000) return dice({ no: 'grande' }, 413)
    let x: any
    try { x = JSON.parse(t) } catch { return dice({ no: 'richiesta' }, 400) }
    const f = x && typeof x.fa === 'string' && Object.hasOwn(AZIONI, x.fa) ? AZIONI[x.fa] : null
    if (!f) return dice({ no: 'richiesta' }, 400)
    // chi esagera si ferma per indirizzo, ma dell'indirizzo resta solo un'impronta che cambia ogni giorno, e si butta dopo due
    const chi = async () => (await impronta(CHIAVE + new Date().toISOString().slice(0, 10) + (req.headers.get('x-forwarded-for') || '').split(',')[0].trim())).slice(0, 24)
    return dice(await f(x, chi))
  } catch (e) {
    console.error('guasto', String(e))
    return dice({ no: 'guasto' }, 500)
  }
})
