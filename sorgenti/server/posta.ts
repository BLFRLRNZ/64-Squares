// 64 Squares: le email. Ne parte una sola, quella col codice: per mettere l'email di recupero nell'account, o per scegliere una password nuova.
// Le manda Brevo. La sua chiave sta nei segreti delle funzioni di Supabase, col nome BREVO, e non passa mai da qui né dall'app. Il mittente è quello che su Brevo si chiama «64 Squares»: così l'indirizzo non è scritto nel codice, che è pubblico.
// Finché mancano la chiave o il mittente, il recupero è spento e nell'app non si vede.
const BREVO = 'https://api.brevo.com/v3'
type Da = { email: string; name: string } | null
let mittente: Da = null, letto = 0
const chiave = () => Deno.env.get('BREVO') || ''
const chiedi = (via: string, x?: unknown) => fetch(BREVO + via, { method: x ? 'POST' : 'GET', headers: { 'api-key': chiave(), accept: 'application/json', ...(x ? { 'content-type': 'application/json' } : {}) }, ...(x ? { body: JSON.stringify(x) } : {}), signal: AbortSignal.timeout(9000) })
// che cosa non va si scrive nel registro, ma mai a chi era diretta
const guasto = async (che: string, r: Response) => console.error(che, r.status, await r.json().then((x) => String(x.code || '').slice(0, 60)).catch(() => ''))
// il mittente si rilegge ogni ora; se non c'è ancora, ogni minuto
export async function daChi(): Promise<Da> {
  if (!chiave()) return mittente = null
  if (Date.now() - letto < (mittente ? 3600000 : 60000)) return mittente
  letto = Date.now()
  try {
    const r = await chiedi('/senders')
    if (!r.ok) { await guasto('mittenti', r); return mittente }
    const s = ((await r.json()).senders || []).find((s: { name?: string; active?: boolean }) => s.active && /^\s*64\s*squares\s*$/i.test(String(s.name)))
    mittente = s ? { email: String(s.email), name: '64 Squares' } : null
    if (!s) console.error('mittenti', 'su Brevo non ce n’è uno attivo che si chiami 64 Squares')
  } catch (e) { console.error('mittenti', String(e).slice(0, 120)) }
  return mittente
}
// un indirizzo scritto da una persona, rimesso in ordine; vuoto se non va
export function indirizzo(t: unknown) {
  const e = String(t ?? '').normalize('NFKC').trim().toLowerCase()
  return e.length <= 254 && /^[^\s@<>()[\]\\,;:"']{1,64}@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(e) && !/^\.|\.\.|\.@/.test(e) ? e : ''
}
const pulito = (t: string) => t.replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';')
export async function spedisci(a: string, codice: string, nick: string, recupera: boolean) {
  const da = await daChi()
  if (!da) return false
  const spazi = codice.slice(0, 3) + ' ' + codice.slice(3)
  const che = recupera ? `Serve a scegliere una password nuova per l’account «${nick}».` : `Serve a mettere questa email nell’account «${nick}»: la useremo solo se dimentichi la password.`
  const poi = recupera ? 'Se non l’hai chiesto tu, ignora questa email: senza il codice la password non cambia.' : 'Se non l’hai chiesto tu, ignora questa email: senza il codice non succede niente.'
  const html = `<!DOCTYPE html><html lang="it"><body style="margin:0;background:#e9edef"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background:#2b3034;border-radius:18px"><tr><td style="padding:30px 28px;font-family:Helvetica,Arial,sans-serif;color:#eef1f2">
<p style="margin:0 0 20px;font-family:Georgia,serif;font-size:22px">64 Squares</p><p style="margin:0 0 10px;font-size:16px;line-height:1.45">Il tuo codice è</p><p style="margin:0 0 20px;font-size:38px;font-weight:bold;letter-spacing:4px;color:#f0c866">${spazi}</p>
<p style="margin:0 0 14px;font-size:16px;line-height:1.45">${pulito(che)} Vale un quarto d’ora.</p><p style="margin:0;font-size:14px;line-height:1.45;color:#b4bcc1">${pulito(poi)}</p></td></tr></table></td></tr></table></body></html>`
  try {
    const r = await chiedi('/smtp/email', { sender: da, to: [{ email: a }], subject: `${spazi} è il tuo codice per 64 Squares`, htmlContent: html, textContent: `Il tuo codice per 64 Squares è ${spazi}\n\n${che} Vale un quarto d’ora.\n\n${poi}\n` })
    if (!r.ok) await guasto('posta', r)
    return r.ok
  } catch (e) { console.error('posta', String(e).slice(0, 120)); return false }
}
