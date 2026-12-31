/* Seguimiento de la clase, solo en la página del docente (sala.html): quién está activo, quién terminó, quién se retiró y quién no ingresó.
   Compara la nómina del curso con la sala. Un estudiante sin señal durante 45 s cuenta como retirado; si vuelve, pasa otra vez a activo. */
import { loadNomina } from '../base/nomina.js'; import { idJugador } from '../base/sala.js'; import * as L from '../base/logic.js';
export function estados(nomina, js, curso, desde, ahora) {
  const dentro = new Map(js.map(j => [j.id, j])), G = { activos: [], terminaron: [], retirados: [], ausentes: [] };
  js.forEach(j => { if (j.activo || j.fin) desde.delete(j.id); else if (!desde.has(j.id)) desde.set(j.id, ahora); (j.fin ? G.terminaron : j.activo ? G.activos : G.retirados).push({ nombre: j.nombre, min: desde.has(j.id) ? Math.floor((ahora - desde.get(j.id)) / 60000) : 0 }); });
  Object.keys(nomina || {}).filter(c => !curso || c === curso).forEach(c => { const l = nomina[c].map(n => { const p = L.parseName(n); return { id: idJugador(c, p.lastname, p.name), nombre: L.shortName({ student_name: p.name, student_lastname: p.lastname }) }; }); if (curso || l.some(x => dentro.has(x.id))) G.ausentes.push(...l.filter(x => !dentro.has(x.id))); });
  Object.values(G).forEach(l => l.sort((a, b) => a.nombre.localeCompare(b.nombre))); return G;
}
let nomina = null, pide = null, caja = null, tira = null, txt = ''; const desde = new Map();
export function asistencia(js, sala) {
  if (!pide) pide = loadNomina().then(n => { nomina = n.roster || {}; }).catch(() => { setTimeout(() => { pide = null; }, 5000); });
  if (!caja) { caja = document.createElement('section'); caja.className = 'ds-asis'; caja.setAttribute('aria-label', 'Seguimiento de participantes'); document.getElementById('sVivo').append(caja); tira = document.createElement('p'); tira.className = 'ds-tira'; const r = document.getElementById('sRegla'); (r || caja).before(tira); }
  const G = estados(nomina, js, sala && sala.curso, desde, Date.now()), k = JSON.stringify([G, !!nomina]); if (k === txt) return; txt = k;
  tira.replaceChildren(...[['activos', 'activos'], ['terminaron', 'terminaron'], ['retirados', 'se retiraron'], ['ausentes', 'no ingresaron']].map(([q, t]) => { const x = document.createElement('span'); x.className = q; x.textContent = (q === 'ausentes' && !nomina ? '…' : G[q].length) + ' ' + t; return x; }));
  caja.replaceChildren(...[['activos', 'Activos'], ['terminaron', 'Terminaron'], ['retirados', 'Se retiraron'], ['ausentes', 'No ingresaron']].map(([q, t]) => { const d = document.createElement('div'); d.className = q; const h = document.createElement('h3'); h.textContent = t + ' · ' + (q === 'ausentes' && !nomina ? '…' : G[q].length); d.append(h, ...G[q].map(x => { const s = document.createElement('span'); s.textContent = x.nombre + (q === 'retirados' ? (x.min ? ' · hace ' + x.min + ' min' : ' · recién') : ''); return s; })); return d; }));
}
