/* Sonido propio, sintetizado con Web Audio (sin archivos). */
import { LS } from '../base/config.js';
const V = (() => { try { return { musica: 0.7, efectos: 0.9, mudo: false, ...JSON.parse(localStorage.getItem(LS + 'vol') || '{}') }; } catch (e) { return { musica: 0.7, efectos: 0.9, mudo: false }; } })();
let c = null, sM, sE, ruido;
export const volumen = k => V[k];
export function ponerVolumen(k, v) { V[k] = v; try { localStorage.setItem(LS + 'vol', JSON.stringify(V)); } catch (e) {} nivel(); }
let baja = 1; const nivel = () => { if (!c) return; sM.gain.setTargetAtTime(V.mudo ? 0 : V.musica * 0.5 * baja, c.currentTime, 0.08); sE.gain.setTargetAtTime(V.mudo ? 0 : V.efectos, c.currentTime, 0.02); };
export const atenuar = v => { if (baja !== v) { baja = v; nivel(); } };
function ac() {
  if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; c = new A(); const l = c.createDynamicsCompressor(); l.connect(c.destination); sM = c.createGain(); sE = c.createGain(); sM.gain.value = sE.gain.value = 0; sM.connect(l); sE.connect(l);
    ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; nivel(); }
  if (c.state === 'suspended') c.resume().catch(() => {}); return c;
}
['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => ac(), { capture: true }));
function tono(f, dur, { t = 'triangle', v = 0.15, a = 0, fin = 0, m = false, cuando = 0 } = {}) {
  if (!c || c.state !== 'running') return; const T = cuando || c.currentTime + a, o = c.createOscillator(), g = c.createGain(); o.type = t; o.frequency.setValueAtTime(f, T); if (fin) o.frequency.exponentialRampToValueAtTime(fin, T + dur);
  g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(v, T + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, T + dur); o.connect(g).connect(m ? sM : sE); o.start(T); o.stop(T + dur + 0.02);
}
function soplo(dur, { f = 1200, fin = 0, q = 1, v = 0.2, a = 0, t = 'bandpass', m = false, cuando = 0 } = {}) {
  if (!c || c.state !== 'running') return; const T = cuando || c.currentTime + a, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido; b.type = t; b.Q.value = q; b.frequency.setValueAtTime(f, T); if (fin) b.frequency.exponentialRampToValueAtTime(fin, T + dur);
  g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(v, T + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, T + dur); s.connect(b).connect(g).connect(m ? sM : sE); s.start(T, Math.random() * 0.4); s.stop(T + dur + 0.02);
}
const arp = (L, d, o) => L.forEach((f, i) => tono(f, d * 2.4, { ...o, a: i * d }));
const S = {
  paso: () => soplo(0.05, { f: 420 + Math.random() * 200, v: 0.05 }), salto: () => { tono(260, 0.13, { fin: 520, v: 0.09 }); soplo(0.1, { f: 900, v: 0.04 }); }, doble: () => tono(400, 0.14, { fin: 800, v: 0.09 }), cae: () => { soplo(0.09, { f: 260, v: 0.16 }); tono(110, 0.08, { v: 0.1 }); },
  esquiva: () => soplo(0.2, { f: 700, fin: 2600, v: 0.15 }), espada1: () => soplo(0.13, { f: 2600, fin: 900, q: 1.6, v: 0.2 }), espada2: () => soplo(0.13, { f: 1200, fin: 3200, q: 1.6, v: 0.2 }), espada3: () => { soplo(0.2, { f: 3400, fin: 600, q: 1.4, v: 0.28 }); tono(1300, 0.12, { t: 'sawtooth', v: 0.02, fin: 700 }); },
  golpe: () => { soplo(0.09, { f: 600, v: 0.34 }); tono(170, 0.12, { t: 'square', v: 0.09, fin: 70 }); }, escudo: () => { tono(1500, 0.18, { t: 'square', v: 0.04 }); tono(2230, 0.24, { v: 0.05 }); }, dolor: () => { tono(300, 0.22, { t: 'sawtooth', v: 0.1, fin: 110 }); soplo(0.1, { f: 400, v: 0.2 }); }, caido: () => arp([392, 330, 262, 196], 0.16, { v: 0.12 }),
  vence: () => { soplo(0.24, { f: 900, fin: 200, v: 0.2 }); tono(520, 0.16, { v: 0.06, fin: 1040 }); }, nada: () => tono(160, 0.12, { t: 'square', v: 0.05, fin: 110 }), honor: () => { soplo(0.4, { f: 500, fin: 3600, v: 0.26 }); arp([523, 784, 1047], 0.05, { v: 0.09 }); }, moneda: () => { tono(1319, 0.06, { t: 'square', v: 0.035 }); tono(1760, 0.16, { t: 'square', v: 0.035, a: 0.055 }); },
  cura: () => arp([659, 880, 1109], 0.07, { v: 0.1 }), llave: () => arp([784, 988, 1175, 1568], 0.07, { v: 0.1 }), cofre: () => { soplo(0.25, { f: 300, v: 0.14 }); arp([523, 659, 784, 1047, 1319], 0.08, { v: 0.1 }); }, palanca: () => { tono(180, 0.08, { t: 'square', v: 0.1 }); tono(130, 0.1, { t: 'square', v: 0.1, a: 0.08 }); }, porton: () => soplo(0.6, { f: 160, v: 0.24, q: 0.6 }), tic: () => tono(900, 0.04, { t: 'square', v: 0.05 }), madera: () => { soplo(0.12, { f: 480, v: 0.3, q: 2 }); tono(140, 0.08, { v: 0.12 }); }, agua: () => soplo(0.4, { f: 900, fin: 240, v: 0.18 }),
  altar: () => arp([392, 587, 784, 1175], 0.09, { v: 0.08, t: 'sine' }), premio: () => arp([523, 659, 784, 1047, 1319, 1568], 0.075, { v: 0.1 }), apagado: () => arp([330, 294], 0.14, { v: 0.09 }), aviso: () => tono(880, 0.09, { t: 'square', v: 0.035 }), tiro: () => soplo(0.12, { f: 1800, fin: 500, v: 0.16 }), sello: () => { tono(620, 0.18, { t: 'sine', v: 0.08, fin: 240 }); }, cuervo: () => { tono(760, 0.1, { t: 'sawtooth', v: 0.04, fin: 480 }); tono(700, 0.12, { t: 'sawtooth', v: 0.04, fin: 420, a: 0.12 }); },
  mazo: () => { tono(90, 0.3, { v: 0.34, fin: 38 }); soplo(0.2, { f: 220, v: 0.34 }); }, alza: () => tono(140, 0.5, { t: 'sawtooth', v: 0.05, fin: 340 }), rugido: () => { tono(95, 0.9, { t: 'sawtooth', v: 0.13, fin: 48 }); soplo(0.9, { f: 240, v: 0.3, q: 0.7 }); }, jefe_cae: () => { tono(200, 0.9, { t: 'sawtooth', v: 0.12, fin: 40 }); soplo(0.8, { f: 700, fin: 90, v: 0.3 }); arp([392, 523, 659, 784, 1047], 0.13, { v: 0.11 }); },
  bien: () => arp([659, 831, 988, 1319], 0.08, { v: 0.11 }), mal: () => arp([311, 262], 0.16, { v: 0.1 }), pagina: () => soplo(0.22, { f: 2200, fin: 900, v: 0.12 })
};
const ult = {}; export function sonar(s) { const n = performance.now(); if (!S[s] || n - (ult[s] || 0) < 35) return; ult[s] = n; ac(); S[s](); }

/* Música: cuatro acordes por tema, bajo, arpegio y melodía; el jefe añade tambor y sube el paso */
const N = m => 440 * 2 ** ((m - 69) / 12);
const T = [
  { p: 0.2, a: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]], m: [76, 0, 74, 72, 0, 69, 72, 0, 72, 0, 71, 69, 0, 65, 69, 0, 74, 0, 71, 67, 0, 71, 74, 0, 71, 0, 67, 64, 0, 0, 0, 0] },
  { p: 0.21, a: [[50, 57, 62], [55, 59, 62], [48, 55, 60], [57, 60, 64]], m: [69, 0, 0, 74, 72, 0, 69, 0, 67, 0, 0, 71, 69, 0, 67, 0, 64, 0, 67, 0, 72, 0, 71, 0, 69, 0, 0, 0, 64, 0, 0, 0] },
  { p: 0.23, a: [[52, 55, 59], [52, 57, 60], [50, 54, 57], [47, 54, 59]], m: [71, 0, 0, 0, 67, 0, 66, 0, 69, 0, 0, 0, 64, 0, 0, 0, 66, 0, 69, 0, 74, 0, 0, 0, 71, 0, 0, 66, 0, 0, 0, 0] },
  { p: 0.22, a: [[48, 55, 60], [56, 60, 63], [53, 56, 60], [55, 59, 62]], m: [75, 0, 74, 0, 72, 0, 0, 67, 72, 0, 0, 68, 0, 0, 0, 0, 77, 0, 75, 0, 72, 0, 0, 68, 74, 0, 71, 0, 67, 0, 0, 0] },
  { p: 0.17, a: [[50, 57, 62], [58, 62, 65], [53, 57, 60], [48, 55, 60]], m: [74, 0, 74, 77, 0, 76, 74, 0, 74, 0, 70, 74, 0, 0, 77, 0, 81, 0, 79, 77, 0, 72, 77, 0, 76, 0, 72, 67, 0, 0, 72, 0] },
  { p: 0.24, a: [[53, 57, 60], [48, 52, 55], [50, 53, 57], [46, 53, 58]], m: [69, 0, 72, 0, 77, 0, 76, 0, 72, 0, 0, 0, 67, 0, 0, 0, 69, 0, 74, 0, 77, 0, 74, 0, 70, 0, 72, 0, 69, 0, 0, 0] }];
let tema = -1, jefe = false, i = 0, sig = 0;
export function musica(n, conJefe = false) { if (n !== tema) i = 0; tema = n; jefe = conJefe; }
setInterval(() => {
  if (!c || c.state !== 'running' || tema < 0) { sig = 0; return; } if (sig < c.currentTime) sig = c.currentTime + 0.05;
  while (sig < c.currentTime + 0.25) { const q = T[tema], p = jefe ? q.p * 0.72 : q.p, k = i % 32, A = q.a[k >> 3], o = { m: true, cuando: sig };
    if (k % 4 === 0 || (jefe && k % 2 === 0)) tono(N(A[0] - 12), p * 3.2, { ...o, v: 0.2 }); tono(N(A[[0, 1, 2, 1][k % 4]] + 12), p * 1.7, { ...o, t: 'triangle', v: 0.05 });
    const m = q.m[k]; if (m && (i % 64 < 32 || k % 2 === 0)) { tono(N(m), p * 3.4, { ...o, t: 'square', v: 0.028 }); tono(N(m), p * 4, { ...o, t: 'sine', v: 0.07 }); }
    if (jefe) { if (k % 4 === 0) { tono(95, 0.14, { ...o, v: 0.34, fin: 42 }); } if (k % 4 === 2) soplo(0.1, { m: true, cuando: sig, f: 1500, v: 0.13 }); } else if (k % 8 === 4) soplo(0.04, { m: true, cuando: sig, f: 5200, v: 0.035 });
    i++; sig += p; }
}, 60);

/* Una pista ya grabada (los videos), por el mismo volumen de la música. sigue(t) la mantiene a la par de la imagen */
export async function pista(datos) {
  if (!ac()) return null; let b; try { b = await c.decodeAudioData(datos); } catch (e) { return null; }
  const g = c.createGain(); g.gain.value = 1.7; g.connect(sM); let f = null, t0 = 0; const calla = () => { if (f) { try { f.stop(); } catch (e) {} f.disconnect(); f = null; } };
  return { calla, para() { if (f) g.gain.setTargetAtTime(0, c.currentTime, 0.1); setTimeout(() => { calla(); g.disconnect(); }, 500); },
    sigue(t) { if (c.state !== 'running') { calla(); return; } if (f && Math.abs(c.currentTime - t0 - t) < 0.16) return; calla(); if (t >= b.duration) return; f = c.createBufferSource(); f.buffer = b; f.connect(g); f.start(0, t); t0 = c.currentTime - t; } };
}
