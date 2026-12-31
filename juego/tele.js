/* Un ícono de TV por jugador en la sala del docente. Abre ver.html, que redibuja su partida con el mismo motor del juego
   a partir de lo que su equipo ya envía. Es solo lectura: nadie se entera, no estorba la partida y no muestra preguntas ni respuestas. */
import { leerLugar, realidad } from './realidades.js';
const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="2" y="6" width="20" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 10v6l5-3z" fill="currentColor"/></svg>';
let capa = null, marco = null, actual = '', ultimos = [], sala = null, foco = null;
const lugar = id => leerLugar((sala && sala.eq || {})[id]);
export function teles(js, s) {
  ultimos = js; sala = s; const ol = document.getElementById('sTabla'); if (!ol) return;
  js.forEach((j, i) => { const li = ol.children[i]; if (!li) return; let b = li.querySelector('.ds-tv'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'ds-tv'; b.innerHTML = SVG; b.addEventListener('click', () => { foco = b; abrir(b.dataset.id); }); li.append(b); }
    b.dataset.id = j.id; b.disabled = !lugar(j.id); b.title = 'Ver a ' + j.nombre; b.setAttribute('aria-label', 'Ver en vivo a ' + j.nombre); });
  if (capa && !capa.hidden) rotular();
}
function rotular() { const j = ultimos.find(x => x.id === actual), q = lugar(actual); if (!j) return; capa.querySelector('h2').textContent = j.nombre; capa.querySelector('p').textContent = (q ? 'Realidad ' + realidad(q.g).nombre + ' · ' : '') + (j.fin ? 'Ya terminó' : j.activo ? 'Activo' : 'Sin señal: se ve lo último que envió'); }
function abrir(id) {
  const q = lugar(id); if (!q) return; actual = id;
  if (!capa) { capa = document.createElement('div'); capa.className = 'ds-tele'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', 'Partida en vivo'); capa.innerHTML = '<div><header><div><h2></h2><p></p></div><button type="button" class="ev-btn azul" data-d="-1">◂ ANTERIOR</button><button type="button" class="ev-btn azul" data-d="1">SIGUIENTE ▸</button><button type="button" class="ev-btn rojo" data-d="0">CERRAR</button></header><section></section></div>'; document.body.append(capa);
    capa.addEventListener('click', e => { if (e.target === capa) return cerrar(); const b = e.target.closest('[data-d]'); if (!b) return; const d = +b.dataset.d; if (!d) return cerrar(); const L = ultimos.filter(j => lugar(j.id)), i = L.findIndex(j => j.id === actual); if (L.length) abrir(L[(i + d + L.length) % L.length].id); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !capa.hidden) cerrar(); }); }
  capa.hidden = false; rotular(); const nombres = {}; ultimos.forEach(j => { const a = lugar(j.id); if (a && a.g === q.g) nombres[a.s] = j.nombre; });
  if (marco) marco.remove(); marco = document.createElement('iframe'); marco.title = 'Partida en vivo'; marco.src = 'ver.html' + location.search; capa.querySelector('section').append(marco);
  window.__tele = { g: q.g, s: q.s, sala: sala.id, nombres }; capa.querySelector('[data-d="0"]').focus();
}
function cerrar() { capa.hidden = true; if (marco) { marco.remove(); marco = null; } if (foco && foco.isConnected) foco.focus(); }
