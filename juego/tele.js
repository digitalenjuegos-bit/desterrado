/* Pantalla en vivo dentro de la sala del docente: se enciende sola al empezar y muestra jugar a un guerrero, junto al ranking.
   En AUTO pasa de uno a otro; al tocar un nombre se queda con ese. Usa ver.html, que redibuja la partida con el mismo motor del juego
   a partir de lo que cada equipo ya envía. TODOS divide la pantalla con una imagen chica de cada quien (base/en-vivo-todos.js). Es solo lectura: no estorba la partida y no muestra preguntas ni respuestas. */
import { leerLugar, realidad } from './realidades.js'; import { crearTodos } from '../base/en-vivo-todos.js';
const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="2" y="6" width="20" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 10v6l5-3z" fill="currentColor"/></svg>', TURNO = 15000;
let caja = null, marco = null, actual = '', auto = true, desde = 0, ultimos = [], sala = null; const todos = crearTodos(id => { auto = false; mostrar(id); });
const lugar = id => leerLugar((sala && sala.eq || {})[id]), $ = q => caja.querySelector(q), pon = (e, t) => { if (e.textContent !== t) e.textContent = t; };
function crear() {
  caja = document.createElement('section'); caja.className = 'ds-tele'; caja.setAttribute('aria-label', 'Partida en vivo');
  caja.innerHTML = '<header><span class="luz">EN VIVO</span><div><h2></h2><p></p></div><button type="button" class="ev-btn azul xs" data-d="-1" aria-label="Jugador anterior">◂</button><button type="button" class="ev-btn azul xs" data-d="1" aria-label="Jugador siguiente">▸</button><button type="button" class="ev-btn xs" data-d="auto"></button><button type="button" class="ev-btn azul xs" data-d="todos"></button><button type="button" class="ev-btn azul xs" data-d="gran">AMPLIAR</button></header><div class="tv"></div>';
  const izq = document.createElement('div'), m = document.getElementById('sMonte'); izq.className = 'ds-izq'; m.before(izq); izq.append(caja, m); $('.tv').append(todos.nodo);
  caja.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const d = b.dataset.d;
    if (d === 'auto') { auto = !auto; desde = Date.now(); rotular(); } else if (d === 'todos') { if (todos.abierto) { todos.cerrar(); const j = ultimos.find(x => x.id === actual) || ultimos.find(x => lugar(x.id)); actual = ''; if (j) mostrar(j.id); } else dividir(); } else if (d === 'gran') { if (document.fullscreenElement === caja) document.exitFullscreen(); else caja.requestFullscreen().catch(() => {}); } else { auto = false; salta(+d); } });
  document.addEventListener('fullscreenchange', () => pon($('[data-d="gran"]'), document.fullscreenElement === caja ? 'REDUCIR' : 'AMPLIAR'));
  document.getElementById('sTabla').addEventListener('click', e => { const li = e.target.closest('li'), b = li && li.querySelector('.ds-tv'); if (!b || b.disabled) return; auto = false; mostrar(b.dataset.id); caja.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  setInterval(() => { if (!caja.hidden && !todos.abierto && auto && Date.now() - desde > TURNO) salta(1); }, 1000);
}
/* AUTO solo pasa por quienes están jugando; con las flechas se llega a cualquiera que tenga lugar */
function salta(d) { const L = ultimos.filter(j => lugar(j.id) && (!auto || j.activo && !j.fin)); if (!L.length) return; const i = L.findIndex(j => j.id === actual); mostrar(L[i < 0 ? 0 : (i + d + L.length) % L.length].id); }
/* La pantalla grande se apaga mientras se ven todas: el equipo del docente no carga dos cosas */
function dividir() { if (marco) marco.remove(); marco = null; todos.pintar(ultimos); todos.abrir(); rotular(); }
function rotular() {
  const T = todos.abierto; caja.classList.toggle('con-todos', T); pon($('[data-d="todos"]'), T ? 'VER UNO' : 'TODOS'); caja.querySelectorAll('[data-d="-1"],[data-d="1"],[data-d="auto"]').forEach(b => { b.hidden = T; });
  if (T) { pon($('h2'), 'Todos los guerreros'); pon($('p'), ultimos.filter(j => j.activo && !j.fin).length + ' jugando · toca una pantalla para verla en grande'); document.querySelectorAll('#sTabla .en-tele').forEach(l => l.classList.remove('en-tele')); return; }
  const j = ultimos.find(x => x.id === actual), q = lugar(actual), b = $('[data-d="auto"]'); pon(b, auto ? 'AUTO: SÍ' : 'AUTO: NO'); b.classList.toggle('verde', auto); b.classList.toggle('gris', !auto); b.setAttribute('aria-pressed', auto); b.title = auto ? 'Cambia de jugador cada 15 segundos' : 'Se queda con este jugador';
  pon($('h2'), j ? j.pos ? j.pos + '.º ' + j.nombre : j.nombre : 'Esperando jugadores'); pon($('p'), j ? (q ? 'Realidad ' + realidad(q.g).nombre + ' · ' : '') + (j.fin ? 'Ya terminó' : j.activo ? 'Activo' : 'Sin señal: se ve lo último que envió') : '');
  document.querySelectorAll('#sTabla li').forEach(li => { const t = li.querySelector('.ds-tv'); li.classList.toggle('en-tele', !!t && t.dataset.id === actual); });
}
function mostrar(id) {
  const q = lugar(id); if (!q) return; todos.cerrar(); desde = Date.now(); if (id === actual && marco) return rotular(); actual = id;
  const nombres = {}; ultimos.forEach(j => { const a = lugar(j.id); if (a && a.g === q.g) nombres[a.s] = j.nombre; }); window.__tele = { g: q.g, s: q.s, sala: sala.id, nombres };
  if (!marco) { marco = document.createElement('iframe'); marco.title = 'Partida en vivo'; marco.tabIndex = -1; marco.src = 'ver.html' + location.search; $('.tv').append(marco); } else marco.contentWindow.__cambia?.(window.__tele);
  rotular();
}
function apagar() { todos.cerrar(false); if (marco) marco.remove(); marco = null; actual = ''; if (document.fullscreenElement === caja) document.exitFullscreen(); }
export function teles(js, s) {
  const otra = sala && s && sala.id !== s.id; ultimos = js; sala = s; const ol = document.getElementById('sTabla'); if (!ol) return; if (!caja) crear(); if (otra) { apagar(); auto = true; }
  js.forEach((j, i) => { const li = ol.children[i]; if (!li) return; let b = li.querySelector('.ds-tv'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'ds-tv'; b.innerHTML = SVG; li.append(b); }
    b.dataset.id = j.id; b.disabled = !lugar(j.id); b.title = 'Ver a ' + j.nombre; b.setAttribute('aria-label', 'Ver en vivo a ' + j.nombre); });
  const juega = !!s && s.estado === 'jugando'; caja.hidden = !juega; if (!juega) { if (marco || todos.abierto) apagar(); return; }
  if (todos.abierto) { todos.pintar(js); return rotular(); }
  const j = js.find(x => x.id === actual); if (!j || !lugar(actual)) { actual = ''; salta(1); } else if (auto && (j.fin || !j.activo) && Date.now() - desde > 4000) salta(1);
  rotular();
}
export function apagaTele() { if (caja) { apagar(); caja.hidden = true; } }
