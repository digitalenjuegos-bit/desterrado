/* Reparto en «realidades» de hasta 4 guerreros. Sin pantalla ni red (node qa/logica-test.mjs).
   Lo escribe la página del docente en sala/viva/eq = { <jid>: "realidad|lugar|color" }. El lugar decide quién es cada guerrero. */
export const CUPO = 4;
const R = [['Cóndor', '#f0a83a'], ['Ceiba', '#4fb86a'], ['Volcán', '#ef6350'], ['Manglar', '#38b6a6'], ['Páramo', '#9a86e8'], ['Colibrí', '#ec6fae'], ['Río', '#4aa3ee'], ['Quinua', '#d9c04a']];
export const realidad = g => { const [n, color] = R[g % R.length]; return { nombre: n + (g < R.length ? '' : ' ' + (1 + Math.floor(g / R.length))), color }; };
export const leerLugar = t => { const a = String(t || '').split('|').map(Number); return a.length === 3 && a.every(n => Number.isInteger(n) && n >= 0) && a[1] < CUPO ? { g: a[0], s: a[1] } : null; };
export function repartir(jugadores, ya = {}, azar = Math.random) {
  const L = [], sale = {}; for (const id in ya) { const q = leerLugar(ya[id]); if (q) L.push(q); }
  const nuevos = jugadores.filter(j => !leerLugar(ya[j.id])); for (let i = nuevos.length - 1; i > 0; i--) { const k = Math.floor(azar() * (i + 1)); [nuevos[i], nuevos[k]] = [nuevos[k], nuevos[i]]; }
  const en = g => L.filter(x => x.g === g), pon = (j, g) => { const s = [0, 1, 2, 3].find(k => !en(g).some(x => x.s === k)); L.push({ g, s }); sale[j.id] = g + '|' + s + '|' + s; };
  if (!L.length) { const T = Math.max(1, Math.ceil(nuevos.length / CUPO)); nuevos.forEach((j, i) => pon(j, i % T)); return sale; }
  /* llegan tarde: a la realidad con menos gente; si todas están llenas, se abre otra */
  for (const j of nuevos) { const gs = [...new Set(L.map(x => x.g))], g = gs.filter(q => en(q).length < CUPO).sort((a, b) => en(a).length - en(b).length || a - b)[0]; pon(j, g ?? Math.max(...gs) + 1); }
  return sale;
}
/* Cada realidad con su gente y su aporte promedio (solo para el dibujo de la sala: el ranking y el podio son individuales) */
export function grupos(jugadores, eq = {}) {
  const T = new Map(); jugadores.forEach(j => { const q = leerLugar(eq[j.id]); if (!q) return; if (!T.has(q.g)) T.set(q.g, []); T.get(q.g).push({ ...j, s: q.s }); });
  return [...T].map(([g, gente]) => ({ g, ...realidad(g), gente: gente.sort((a, b) => a.s - b.s), aporte: gente.reduce((n, j) => n + Math.floor((+j.puntos || 0) / 1e6), 0), prog: Math.max(0, ...gente.map(j => j.prog || 0)) })).sort((a, b) => a.g - b.g);
}
/* Obra del consejo: la más votada; si empatan, la que votó el lugar más bajo. votos: [[lugar, opción]] */
export function elegida(votos) { const v = votos.filter(x => x[1] === 0 || x[1] === 1).sort((a, b) => a[0] - b[0]), n = [0, 0]; v.forEach(x => n[x[1]]++); return !v.length ? -1 : n[0] === n[1] ? v[0][1] : n[0] > n[1] ? 0 : 1; }
