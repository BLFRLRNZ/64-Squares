// La voce del maestro: il corpo del decodificatore sulla scheda grafica (WebGPU), dove c'è: iPhone con iOS 26 o successivo, computer recenti.
// È il grosso del lavoro: circa 30 miliardi di moltiplicazioni per ogni secondo di voce. I conti sono gli stessi di corpo() in motore.wasm;
// lavoro.js prova tutti e due sullo stesso pezzo, controlla che diano la stessa voce e tiene il più svelto. Se qualcosa non va si torna al processore.
'use strict';
const SCOSSA = `struct P { C4: u32, base: u32 }
@group(0) @binding(0) var<storage, read> X: array<vec4f>;
@group(0) @binding(1) var<storage, read_write> Y: array<vec4f>;
@group(0) @binding(2) var<storage, read> A: array<vec4f>;
@group(0) @binding(3) var<uniform> p: P;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3u) {
  let v = X[g.x]; let c = g.x % p.C4; let u = v * A[c];
  // il seno delle schede grafiche perde precisione sui numeri grandi: si riporta l'angolo vicino a zero e si usa un polinomio (al quadrato il segno non conta)
  let y = u - 3.14159265 * round(u * 0.318309886); let q = y * y;
  let s = y * (1.0 - q * (0.166666667 - q * (0.00833333333 - q * (0.000198412698 - q * 0.00000275573192))));
  Y[g.x + p.base * p.C4] = v + A[p.C4 + c] * s * s;
}`;
// matrice per colonne di tempo: quattro uscite per quattro istanti alla volta. I pesi sono a 8 bit, quattro righe intrecciate
const matrice = somma => `struct P { O4: u32, I4: u32, K: u32, base: i32, d: i32 }
@group(0) @binding(0) var<storage, read> X: array<vec4f>;
@group(0) @binding(1) var<storage, read_write> Y: array<vec4f>;
@group(0) @binding(2) var<storage, read> W: array<vec4u>;
@group(0) @binding(3) var<storage, read> B: array<vec4f>;
@group(0) @binding(4) var<uniform> p: P;
@compute @workgroup_size(8, 4) fn main(@builtin(global_invocation_id) g: vec3u) {
  let o = g.x; let t = g.y * 4u; let n = p.I4;
  var a = vec4f(0); var b = a; var c = a; var d = a; var w = o * n * p.K;
  for (var j = 0u; j < p.K; j++) {
    let r = u32(i32(t) + p.base + i32(j) * p.d) * n;
    for (var i = r; i < r + n; i++) {
      let q = W[w]; w++;
      let M = mat4x4f(unpack4x8snorm(q.x), unpack4x8snorm(q.y), unpack4x8snorm(q.z), unpack4x8snorm(q.w));
      a += X[i] * M; b += X[i + n] * M; c += X[i + 2u * n] * M; d += X[i + 3u * n] * M;
    }
  }
  let s = B[o]; let z = B[p.O4 + o]; let y = t * p.O4 + o;
  Y[y] ${somma ? '+=' : '='} a * s + z; Y[y + p.O4] ${somma ? '+=' : '='} b * s + z; Y[y + 2u * p.O4] ${somma ? '+=' : '='} c * s + z; Y[y + 3u * p.O4] ${somma ? '+=' : '='} d * s + z;
}`;
const USCITA = `@group(0) @binding(0) var<storage, read> X: array<vec4f>;
@group(0) @binding(1) var<storage, read_write> Y: array<vec4f>;
@group(0) @binding(2) var<storage, read> W: array<vec4f>;
@compute @workgroup_size(32) fn main(@builtin(global_invocation_id) g: vec3u) {
  let t = g.x * 4u; var a = vec4f(W[168].x);
  for (var j = 0u; j < 7u; j++) { for (var i = 0u; i < 24u; i++) { let w = W[j * 24u + i]; let r = (t + j) * 24u + i; a += vec4f(dot(X[r], w), dot(X[r + 24u], w), dot(X[r + 48u], w), dot(X[r + 72u], w)); } }
  Y[g.x] = clamp(a, vec4f(-1), vec4f(1));
}`;

// memoria è quella del motore; dove[k] = [indirizzo, byte] del pezzo k dei pesi audio, nell'ordine di monta_audio
async function grafica(memoria, dove) {
  const ad = self.navigator && navigator.gpu && await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
  if (!ad) return null;
  const dev = await ad.requestDevice(), G = { morta: '' }, FR = 4;
  dev.lost.then(e => { G.morta = G.morta || 'persa ' + (e && e.reason); });
  dev.onuncapturederror = e => { G.morta = G.morta || String(e.error && e.error.message).slice(0, 200); };
  const U = GPUBufferUsage, ST = U.STORAGE | U.COPY_SRC | U.COPY_DST;
  const vuoto = byte => dev.createBuffer({ size: byte, usage: ST });
  const pieno = (d, uso = U.STORAGE) => { const b = dev.createBuffer({ size: d.byteLength, usage: uso, mappedAtCreation: true }); new Uint8Array(b.getMappedRange()).set(new Uint8Array(d.buffer, d.byteOffset, d.byteLength)); b.unmap(); return b; };
  let k = 145; // i primi 145 pezzi sono della testa
  const f32 = () => { const [p, n] = dove[k++]; return new Float32Array(memoria.buffer, p, n / 4); };
  const pesi = (O, I) => { // scala, matrice, costante
    const s = f32(), [p, n] = dove[k++]; if (n !== O * I) throw Error('pesi ' + n + ' ' + O + ' ' + I);
    const w = new Uint32Array(memoria.buffer, p, n / 4), c = f32(), I4 = I / 4, b = dev.createBuffer({ size: n, usage: U.STORAGE, mappedAtCreation: true }), y = new Uint32Array(b.getMappedRange());
    for (let o = 0, z = 0; o < O; o += 4) { let a = o * I4, d = a + I4, e = d + I4, h = e + I4; for (let i = 0; i < I4; i++) { y[z++] = w[a++]; y[z++] = w[d++]; y[z++] = w[e++]; y[z++] = w[h++]; } }
    b.unmap(); const u = new Float32Array(2 * O); for (let i = 0; i < O; i++) { u[i] = s[i] * 127; u[O + i] = c[i]; }
    return [b, pieno(u)];
  };
  const onda = C => { const a = f32(), i = f32(), u = new Float32Array(2 * C); u.set(a); u.set(i, C); return pieno(u); };
  const programma = async t => dev.createComputePipelineAsync({ layout: 'auto', compute: { module: dev.createShaderModule({ code: t }), entryPoint: 'main' } });
  const [scossa, mat, matS, usc] = await Promise.all([programma(SCOSSA), programma(matrice(false)), programma(matrice(true)), programma(USCITA)]);
  const passi = [], code = []; // passi: [programma, legami, gruppi(T0)]; code: le ultime righe di ogni ingresso, che servono al pezzo dopo
  const lega = (pr, ...b) => dev.createBindGroup({ layout: pr.getBindGroupLayout(0), entries: b.map((x, i) => ({ binding: i, resource: { buffer: x } })) });
  const uni = (...n) => pieno(new Int32Array([...n, 0, 0, 0, 0, 0, 0, 0, 0].slice(0, 8)), U.UNIFORM);
  const snake = (x, y, a, C, base, r) => passi.push([scossa, lega(scossa, x, y, a, uni(C / 4, base)), T => [T * r * C / 256, 1]]);
  const moltiplica = (x, y, [w, b], O, I, K, base, d, r, somma) => { const pr = somma ? matS : mat; passi.push([pr, lega(pr, x, y, w, b, uni(O / 4, I / 4, K, base, d)), T => [O / 32, Math.ceil(T * r / 16)]]); };
  const conCoda = (righe, T, C, r) => { const b = vuoto((righe + T) * C * 4), s = vuoto(righe * C * 4); code.push([b, s, righe * C * 4, r * C * 4]); return b; };
  const T0 = 4 * FR, ingresso = vuoto(T0 * 1536 * 4), H = vuoto(1920 * FR * 96 * 4), H2 = vuoto(1920 * FR * 96 * 4);
  let x = ingresso, C = 768, r = 1;
  for (const su of [8, 5, 4, 3]) {
    const Ci = C * 2, a = onda(Ci), z = conCoda(1, T0 * r, Ci, r); snake(x, z, a, Ci, 1, r);
    const tw = pesi(su * C, 2 * Ci), R = vuoto(T0 * r * su * C * 4); moltiplica(z, R, tw, su * C, Ci, 2, 1, -1, r, false); r *= su;
    for (const d of [1, 3, 9]) {
      const a1 = onda(C), c1 = pesi(C, 7 * C), a2 = onda(C), w2 = pesi(C, C), P = conCoda(6 * d, T0 * r, C, r);
      snake(R, P, a1, C, 6 * d, r); moltiplica(P, H, c1, C, C, 7, 0, d, r, false); snake(H, H2, a2, C, 0, r); moltiplica(H2, R, w2, C, C, 1, 0, 1, r, true);
    }
    x = R; C /= 2;
  }
  { const a = onda(96), z = conCoda(6, 1920 * FR, 96, r); snake(x, z, a, 96, 6, r); const w = f32(), c = f32(), u = new Float32Array(169 * 4); u.set(w); u[672] = c[0]; const Y = G.Y = vuoto(1920 * FR * 4); passi.push([usc, lega(usc, z, Y, pieno(u)), T => [T * r / 128, 1]]); }
  if (k !== dove.length) throw Error('pezzi ' + k);
  const leggi = dev.createBuffer({ size: 1920 * FR * 4, usage: U.MAP_READ | U.COPY_DST });
  G.azzera = () => { const e = dev.createCommandEncoder(); for (const [b, , n] of code) e.clearBuffer(b, 0, n); dev.queue.submit([e.finish()]); };
  // T righe della testa → 480 T campioni
  G.corpo = async (righe, T) => {
    if (G.morta) throw Error(G.morta);
    dev.queue.writeBuffer(ingresso, 0, righe, 0, T * 1536);
    const e = dev.createCommandEncoder(), c = e.beginComputePass();
    for (const [pr, l, g] of passi) { c.setPipeline(pr); c.setBindGroup(0, l); const [a, b] = g(T); c.dispatchWorkgroups(a, b); }
    c.end();
    for (const [b, s, n, riga] of code) { e.copyBufferToBuffer(b, T * riga, s, 0, n); e.copyBufferToBuffer(s, 0, b, 0, n); }
    e.copyBufferToBuffer(G.Y, 0, leggi, 0, T * 480 * 4); dev.queue.submit([e.finish()]);
    await Promise.race([leggi.mapAsync(GPUMapMode.READ, 0, T * 480 * 4), new Promise((_, no) => setTimeout(() => no(Error(G.morta || 'scheda grafica ferma')), 6000))]);
    const o = new Float32Array(leggi.getMappedRange(0, T * 480 * 4)).slice(); leggi.unmap();
    if (G.morta) throw Error(G.morta);
    return o;
  };
  const i = ad.info || {}; G.nome = [i.vendor, i.architecture, i.device, i.description].filter(Boolean).join(' ').slice(0, 80);
  G.chiudi = () => dev.destroy();
  return G;
}
