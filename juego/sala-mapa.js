/* Dibujo de la sala para proyectar: cada realidad en su fila, según cuánto recorrió, y arriba la deuda común de la aldea.
   Contrato de base/sala-docente.js: { montar(caja), pintar(jugadores, sala, tono), limpiar() } */
import { grupos } from './realidades.js'; import { teles, apagaTele } from './tele.js'; import { asistencia } from './asistencia.js'; import { videoSala, apagaVideo } from './sala-video.js'; import { deudaDe } from './deuda.js';
export const tonoDe = p => ({ ilan: '#e2503f', 'ilan-1': '#4fa3ea', 'ilan-2': '#dc9a18', 'ilan-3': '#5cc268' })[p] || '';
export function crearMapaSala() {
  let caja = null, barra = null; const F = new Map(), pon = (e, x) => { if (e.textContent !== x) e.textContent = x; };
  return {
    montar(c) { caja = c; c.textContent = ''; c.classList.add('ds-mapa'); barra = document.createElement('div'); barra.className = 'deuda'; barra.innerHTML = '<b></b><i><u></u></i>'; c.append(barra); }, limpiar() { apagaTele(); apagaVideo(); F.forEach(f => f.remove()); F.clear(); },
    pintar(js, sala) {
      asistencia(js, sala); videoSala(js, sala); teles(js, sala);
      const L = grupos(js, (sala && sala.eq) || {}), van = new Set(L.map(t => t.g)), D = deudaDe(js); F.forEach((f, g) => { if (!van.has(g)) { f.remove(); F.delete(g); } });
      pon(barra.firstChild, D.total ? 'Deuda de la aldea pagada entre todos: ' + Math.round(100 * D.pagado / D.total) + ' %' : 'Deuda de la aldea'); barra.querySelector('u').style.width = (D.total ? 100 * D.pagado / D.total : 0) + '%';
      L.forEach(t => {
        let f = F.get(t.g); if (!f) { f = document.createElement('div'); f.className = 'fila'; f.innerHTML = '<div class="quien"><b></b><small></small></div><div class="pista"></div><div class="pts"></div>'; f.style.setProperty('--c', t.color); f.caras = new Map(); F.set(t.g, f); caja.append(f); }
        pon(f.querySelector('b'), 'Realidad ' + t.nombre); pon(f.querySelector('small'), t.gente.map(j => j.nombre).join(', ')); pon(f.querySelector('.pts'), String(t.aporte));
        const pista = f.querySelector('.pista'), ya = new Set(t.gente.map(j => j.id)); f.caras.forEach((c, id) => { if (!ya.has(id)) { c.remove(); f.caras.delete(id); } });
        t.gente.forEach((j, i) => { let c = f.caras.get(j.id); if (!c) { c = document.createElement('div'); c.className = 'cara'; c.style.backgroundImage = 'url("' + new URL('./podio/ilan' + (j.s ? '-' + j.s : '') + '.webp', import.meta.url).href + '")'; f.caras.set(j.id, c); pista.append(c); } c.style.left = 5 + 88 * Math.min(1, j.llegada > 0 ? 1 : j.prog) + (i - t.gente.length / 2) * 2 + '%'; c.style.opacity = j.activo ? 1 : 0.4; c.title = j.nombre; });
      });
    }
  };
}
