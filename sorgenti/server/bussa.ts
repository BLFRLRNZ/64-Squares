// 64 Squares: le notifiche, come vogliono gli standard del web: RFC 8291 per cifrarle, RFC 8292 per firmarle. Chi le porta (Apple, Google, Mozilla, Microsoft) non può leggerle.
type V = { indirizzo: string; p: string; a: string }
type K = { p: string; s: string }
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const da64 = (t: string) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const byte = (t: string) => new TextEncoder().encode(t)
const unisci = (...L: Uint8Array[]) => { const r = new Uint8Array(L.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of L) { r.set(x, i); i += x.length } return r }
const CURVA = { name: 'ECDH', namedCurve: 'P-256' }, FIRMA = { name: 'ECDSA', namedCurve: 'P-256' }

// si bussa solo ai servizi di notifica veri: l'indirizzo lo dà il telefono, e potrebbe inventarselo
export const buono = (u: unknown): u is string => typeof u === 'string' && u.length < 1000 && /^https:\/\/(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)\/[\x21-\x7e]+$/.test(u)
export async function nuovaChiave(): Promise<K> {
  const k = await crypto.subtle.generateKey(FIRMA, true, ['sign', 'verify']) as CryptoKeyPair
  return { p: b64(await crypto.subtle.exportKey('raw', k.publicKey)), s: JSON.stringify(await crypto.subtle.exportKey('jwk', k.privateKey)) }
}
async function firma(origine: string, k: K) {
  const q = b64(byte(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64(byte(JSON.stringify({ aud: origine, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://blfrlrnz.github.io/64-Squares/' })))
  const c = await crypto.subtle.importKey('jwk', JSON.parse(k.s), FIRMA, false, ['sign'])
  return q + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, c, byte(q)))
}
async function deriva(sale: Uint8Array, chiave: ArrayBuffer | Uint8Array, info: Uint8Array, n: number) {
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sale, info }, await crypto.subtle.importKey('raw', chiave, 'HKDF', false, ['deriveBits']), n * 8))
}
async function cifra(t: string, v: V) {
  const lui = da64(v.p), sale = crypto.getRandomValues(new Uint8Array(16)), mia = await crypto.subtle.generateKey(CURVA, true, ['deriveBits']) as CryptoKeyPair
  const io = new Uint8Array(await crypto.subtle.exportKey('raw', mia.publicKey)), comune = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', lui, CURVA, false, []) }, mia.privateKey, 256)
  const seme = await deriva(da64(v.a), comune, unisci(byte('WebPush: info\0'), lui, io), 32), chiave = await deriva(sale, seme, byte('Content-Encoding: aes128gcm\0'), 16), iv = await deriva(sale, seme, byte('Content-Encoding: nonce\0'), 12)
  const dati = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', chiave, 'AES-GCM', false, ['encrypt']), unisci(byte(t), Uint8Array.of(2)))
  return unisci(sale, Uint8Array.of(0, 0, 16, 0, 65), io, new Uint8Array(dati))
}
// torna il numero della risposta: 404 o 410 vuol dire che quel telefono non c'è più
export async function bussa(v: V, k: K, x: unknown, durata: number) {
  const r = await fetch(v.indirizzo, { method: 'POST', headers: { TTL: String(durata), Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: `vapid t=${await firma(new URL(v.indirizzo).origin, k)}, k=${k.p}` }, body: await cifra(JSON.stringify(x), v) })
  if (r.status >= 400 && r.status !== 404 && r.status !== 410) console.error('bussa', new URL(v.indirizzo).host, r.status, (await r.text()).slice(0, 200))
  return r.status
}
