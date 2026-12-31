/* Pantalla del docente dentro de la sala: dibuja a un guerrero con lo que su equipo envía. No escribe nada en la red. */
import * as Store from '../base/store.js'; import { crearMotor } from './motor.js'; import { REGIONES } from './textos.js'; import { semillaDe, planoDe, repartoDe, deudaPropia } from './deuda.js'; import { FASES } from './grupo.js';
let V = (parent !== window && parent.__tele) || null, $ = i => document.getElementById(i), pon = t => { if ($('verT').textContent !== t) $('verT').textContent = t; };
if (!V) pon('Esta pantalla se abre desde la sala en línea.'); else {
  let M = null, region = -1, cfg = '', lista = false, oido = 0, lee = 0; const U = new Map(), NOM = new Map(), X = window.__ver = { U, suc: [], get region() { return region; }, get lista() { return lista; } };
  const socios = L => { const van = new Set(L.map(q => q[0])); NOM.forEach((d, s) => { if (!van.has(s)) { d.remove(); NOM.delete(s); } });
    for (const [s, x, y, f] of L) { let d = NOM.get(s); if (!d) { d = document.createElement('div'); d.dataset.s = s; d.append(document.createElement('b'), document.createElement('small')); $('socios').append(d); NOM.set(s, d); } d.firstChild.textContent = V.nombres[s] || 'Compañero'; d.lastChild.textContent = f === 2 ? 'cayó' : f === 1 ? 'responde…' : ''; d.hidden = x < 0 || x > 1; d.style.transform = `translate(${Math.round(x * innerWidth)}px, ${Math.round(Math.max(40, y * $('lienzo').clientHeight))}px) translate(-50%, -100%)`; if (s === V.s) { X.x = x; lee = f; } } };
  M = await crearMotor({ canvas: $('lienzo'), alSuceso: e => { if (e.k === 'socios') socios(e.l); else if (e.k === 'region') lista = true; if (e.k !== 'socios' && e.k !== 'pos' && e.k !== 'estado') X.suc.push(e.k); }, alAvance: a => pon('Encendiendo la pantalla… ' + Math.round(a * 100) + ' %') }); pon('Esperando la señal…');
  function llega(s, t) {
    let a; try { a = JSON.parse(t); } catch (e) { return; } if (!Array.isArray(a) || !a[7]) return; U.set(s, a); if (s === V.s) oido = performance.now();
    const yo = U.get(V.s); if (!yo) return; const [N, n, corto, nivel] = String(yo[7]).split('|'), plano = planoDe(n), r = yo[1], juega = FASES[yo[2]] === 'juego';
    if (juega && (r !== region || cfg !== yo[7])) { region = r; cfg = yo[7]; lista = false; const obras = plano.slice(0, r).map((q, i) => ((REGIONES[q].obras || [])[Math.max(0, (yo[5] || [])[i] || 0)] || [''])[0]).filter(Boolean);
      M.orden('estado', { semilla: semillaDe(V.sala), corto: corto === '1', nivel, deuda: deudaPropia(+n, +N, corto === '1'), pagado: 0, honor: 0, obras, vencidos: 0, caidas: 0, cargas: 0 }); M.orden('grupo', { v: true, yo: 9, n: Object.keys(V.nombres).length }); M.orden('mirador', { s: V.s }); M.orden('region', { r: plano[r], altares: repartoDe(+N, +n)[r], hechos: 0, obras }); }
    if (lista && a[1] === region && a[6] && FASES[a[2]] === 'juego') M.orden('red', { s, t: a[6] });
  }
  let deja = null; const oye = () => { const g = V.g; if (deja) deja(); deja = Store.oirArena(String(g), (p, d) => { if (V.g !== g) return; if (p === '/') { if (d) Object.entries(d).forEach(([s, t]) => t && llega(+s, t)); } else if (d) llega(+p.slice(1), d); }); };
  /* Cambiar de guerrero sin volver a cargar el motor */
  window.__cambia = v => { const otra = v.g !== V.g; V = v; region = -1; lista = false; oido = performance.now(); lee = 0; NOM.forEach(d => d.remove()); NOM.clear(); if (otra) { U.clear(); pon('Cambiando de guerrero…'); oye(); } else { const L = [...U]; L.forEach(([s, a]) => s === V.s && llega(s, JSON.stringify(a))); } };
  V = parent.__tele; oye();
  setInterval(() => { const yo = U.get(V.s); if (!yo) return; const f = FASES[yo[2]], t = performance.now() - oido; pon(t > 6000 ? 'Sin señal de este guerrero' : f === 'juego' ? (lee === 1 ? 'Está respondiendo una pregunta' : '') : { intro: 'Lee la historia', intro2: 'Viaja a la siguiente región', pagina: 'Lee una página del libro de cuentas', consejo: 'Vota en el consejo de la aldea', fin: 'Llegó al final de la historia', cierre: 'Responde las preguntas que le faltaban' }[f] || ''); }, 300);
}
