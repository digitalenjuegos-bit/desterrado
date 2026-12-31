/* La realidad en vivo: hasta 4 guerreros en la misma pantalla, cada uno desde su equipo.
   Godot arma y lee el texto de la acción (godot/guiones/red.gd); esto solo lo lleva por sala/arena/<realidad>/<lugar>.
   Texto: [contador, región, fase, voto, decisión, obras, acción, recorrido]. Aquí no viajan preguntas, respuestas ni notas. */
import { elegida } from './realidades.js';
export const CALLA = 5000, FASES = ['juego', 'pagina', 'consejo', 'fin', 'cierre', 'intro', 'intro2'];
export function crearGrupo({ ruta, cfg, yo, oir, guardar, mio, alTexto, alEntrar = () => {}, alSalir = () => {}, ahora = () => performance.now() }) {
  let seq = Date.now() % 1e8, vuelo = 0, ultimo = 0, latido = ahora(), abierto = true; const G = new Map(), base = new Map();
  const manda = accion => { if (!abierto || vuelo > 2) return; vuelo++; ultimo = ahora(); const m = mio(); guardar(ruta + '/' + yo, JSON.stringify([++seq, m.r, FASES.indexOf(m.fase), m.voto, m.decide, m.obras, accion || '', cfg])).catch(() => {}).finally(() => { vuelo--; }); };
  function recibe(s, txt) {
    if (s === yo || !abierto) return; let a; try { a = JSON.parse(txt); } catch (e) { return; } if (!Array.isArray(a) || a.length < 7 || a[7] !== cfg) return;   /* solo comparten mundo quienes tienen el mismo recorrido */
    /* lo primero que llega puede ser de alguien que ya se fue: se espera a que cambie */
    if (!base.has(s)) { base.set(s, a[0]); if (!G.has(s)) return; } if (base.get(s) === a[0]) return; base.set(s, a[0]);
    const nuevo = !G.has(s), q = { s, r: a[1], fase: FASES[a[2]] || 'juego', voto: a[3], decide: a[4], obras: a[5] || [], t: ahora() }; G.set(s, q); if (nuevo) alEntrar(s);
    if (a[6] && q.r === mio().r && mio().fase === 'juego') alTexto(s, a[6]);
  }
  const cerrar = oir(ruta, (p, d) => { if (p === '/') { if (d) Object.entries(d).forEach(([s, t]) => t && recibe(+s, t)); } else if (d) recibe(+p.slice(1), d); });
  const h = setInterval(() => { const t = ahora(); if (t - latido > 2500) G.forEach(q => { q.t = t; }); latido = t;   /* este equipo estuvo dormido: no culpar a los demás */
    G.forEach((q, s) => { if (t - q.t > CALLA) { G.delete(s); alSalir(s); } }); if (t - ultimo > 1200) manda(''); }, 600);
  return { G, manda, get solo() { return !G.size; }, aqui: () => [...G.values()].filter(q => q.r === mio().r), cerrar() { abierto = false; clearInterval(h); cerrar(); },
    /* Consejo: se espera a quienes siguen en esta región; a los 20 s decide con los votos que haya quien tenga el lugar más bajo */
    async consejo(espera = 20000) {
      const t0 = ahora(); manda(''); for (;;) {
        const L = [...G.values()].filter(q => q.r === mio().r || q.r > mio().r), ya = L.find(q => q.r === mio().r ? q.decide >= 0 : q.obras.length > mio().r); if (ya) return ya.r === mio().r ? ya.decide : ya.obras[mio().r];
        const V = L.filter(q => q.voto >= 0), falta = L.some(q => q.voto < 0), t = ahora() - t0; if ((!falta || t > espera) && (V.every(q => q.s > yo) || t > espera + 4000)) return elegida([[yo, mio().voto], ...V.map(q => [q.s, q.voto])]);
        if (!abierto) return mio().voto; await new Promise(f => setTimeout(f, 200)); } } };
}
