/* Arranque del motor (Godot 4.3) dentro de la página. Los archivos van comprimidos y se abren aquí:
   así pesan lo mismo sin depender de que el servidor los comprima. */
import { PESO } from './motor/peso.js';
const AQUI = new URL('./motor/', import.meta.url).href, ALTO = 270;

export async function crearMotor({ canvas, alSuceso, alAvance = () => {} }) {
  let manda = null; const espera = [];
  const puente = window.PuenteJuego = {
    teclas: 0,
    recibir(cb) { manda = cb; espera.splice(0).forEach(t => manda(t)); },
    suceso(t) { try { alSuceso(JSON.parse(t)); } catch (e) { console.error(e); } }
  };
  /* Pantalla de 270 píxeles de alto ampliada un número entero de veces: todos los píxeles del dibujo salen iguales */
  const medir = () => { const w = innerWidth, h = innerHeight, k = Math.max(1, Math.min(4, Math.ceil(Math.max(h / ALTO, w / 480) * Math.min(devicePixelRatio || 1, 1.5) - 0.35)));
    const p = w / h, an = p >= 480 / ALTO ? Math.min(640, Math.round(ALTO * p / 2) * 2) : 480, al = p >= 480 / ALTO ? ALTO : Math.round(480 / p / 2) * 2;
    if (canvas.width !== an * k || canvas.height !== al * k) { canvas.width = an * k; canvas.height = al * k; } };
  medir(); addEventListener('resize', medir);

  await new Promise((s, n) => { const e = document.createElement('script'); e.src = AQUI + 'godot.js'; e.onload = s; e.onerror = () => n(new Error('no se pudo descargar el motor')); document.head.append(e); });
  const real = window.fetch.bind(window), van = {};
  const PZ = { 'desterrado.wasm': ['motor.gz', PESO.wasm, 'application/wasm'], 'desterrado.pck': ['datos.gz?v=' + PESO.version, PESO.pck, 'application/octet-stream'] };
  window.fetch = async (u, o) => { const n = String(u && u.url || u).split('/').pop().split('?')[0], z = PZ[n]; if (!z) return real(u, o);
    const r = await real(AQUI + z[0]); if (!r.ok) throw new Error('falta ' + z[0]);
    let cuerpo = r.body; if (r.headers.get('content-encoding') !== 'gzip') cuerpo = cuerpo.pipeThrough(new DecompressionStream('gzip'));
    const total = PESO.wasm + PESO.pck; van[n] = 0;
    cuerpo = cuerpo.pipeThrough(new TransformStream({ transform(c, k) { van[n] += c.byteLength; alAvance(Math.min(1, Object.values(van).reduce((a, b) => a + b, 0) / total)); k.enqueue(c); } }));
    return new Response(cuerpo, { headers: { 'content-type': z[2] } }); };
  const motor = new window.Engine({ args: ['--audio-driver', 'Dummy'], canvas, canvasResizePolicy: 0, executable: AQUI + 'desterrado', fileSizes: {}, focusCanvas: false, experimentalVK: false, gdextensionLibs: [], ensureCrossOriginIsolationHeaders: false });
  try { await motor.startGame({ mainPack: AQUI + 'desterrado.pck' }); } finally { window.fetch = real; }
  return { orden(k, d = {}) { const t = JSON.stringify({ k, ...d }); manda ? manda(t) : espera.push(t); }, set teclas(v) { puente.teclas = v; }, get teclas() { return puente.teclas; } };
}
