/* ══════════════════════════════════════════════════════════════════════════
   DESTERRADO · flujo de la partida. La nota la lleva la base (base/estudiante.js) y sale solo de los aciertos.
   Godot (carpeta godot/) mueve la aventura; aquí viven preguntas, historia, consejo de la aldea, sonido y cierre.
   Caer nunca quita preguntas; las que falten se responden al final.
   ══════════════════════════════════════════════════════════════════════════ */
import { crearVelocidad } from '../base/velocidad.js';
import { iniciarEvaluacion } from '../base/estudiante.js';
import { avisoTiempo } from '../base/candado.js';
import { LS } from '../base/config.js';
import { crearMotor } from './motor.js';
import { sonar, musica, volumen, ponerVolumen, atenuar } from './sonido.js';
import * as Store from '../base/store.js';
import { entrarSala, salidaComun, avisoCerrada } from '../base/sala.js';
import { tableroSala, tarjetaSala } from '../base/sala-hud.js';
import { podioEnJuego } from '../base/podio.js';
import { realidad, leerLugar } from './realidades.js';
import { crearGrupo } from './grupo.js';
import { DURA, PREVIO, deudaPropia, fijarCuota, deudaDe, segundos, aporteDe, CAIDA, empaca, semillaDe, planoDe, repartoDe } from './deuda.js';
import { INTRO, REGIONES, FINALES, AVISOS, ANIMO } from './textos.js';
import { prepara, proyecta, cierraCine } from './cine.js';

const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const pon = (e, t) => { if (e.textContent !== t) e.textContent = t; }, tactil = () => document.body.classList.contains('tactil');
document.body.classList.toggle('tactil', matchMedia('(pointer: coarse)').matches); addEventListener('touchstart', () => { document.body.classList.add('tactil'); franja(); }, { once: true, passive: true });
const prefs = (() => { try { return { suave: matchMedia('(prefers-reduced-motion: reduce)').matches, grande: false, ...JSON.parse(localStorage.getItem(LS + 'prefs') || '{}') }; } catch (e) { return { suave: false, grande: false }; } })();

/* ══════════ Motor ══════════ */
let M = null, S = null, st = null, vel = null, N = 0, plano = [], reparto = [];
let docente = false, cerrada = false, terminado = false, pregunta = false, menuOn = false, enRegion = false, jefeOn = false, bits = 0, prog = 0;
const respondidas = new Set(), sucesos = [];
let sala = null, comun = false, vista = null, lugar = null, grupo = null, gente = new Map(), leeT = false, mirando = false, voto = -1, decide = -1, chip = null, regente = 0;
const motorListo = crearMotor({ canvas: $('lienzo'), alSuceso: e => { try { suceso(e); } catch (x) { console.error(x); } }, alAvance: a => pon($('carga'), a < 1 ? 'Preparando la aventura… ' + Math.round(a * 100) + ' %' : 'Casi listo…') })
  .then(m => { M = m; $('carga').hidden = true; aplicar(); }).catch(e => { console.warn('Motor no disponible:', e.message); pon($('carga'), 'Este equipo no pudo abrir la aventura. Puedes responder tus preguntas igual.'); });
const orden = (k, d) => { if (M) M.orden(k, d); };
const altoJ = () => $('lienzo').clientHeight || innerHeight; addEventListener('resize', () => { soltar(); setTimeout(() => pausar(), 60); }); let pausaT = null; const pausar = () => { const lee = pregunta || menuOn || mirando, junto = grupo && !grupo.solo, v = docente || cerrada || terminado || (!junto && lee) || document.hidden, l = !!(junto && lee); if (l !== leeT) { leeT = l; soltar(); orden('lee', { v: l }); atenuar(l ? 0.45 : 1); } if (v !== pausaT) { pausaT = v; soltar(); orden('pausa', { v }); atenuar(document.hidden || docente || cerrada ? 0 : v ? 0.45 : 1); } };
function aplicar() { document.body.classList.toggle('grande', prefs.grande); orden('suave', { v: prefs.suave }); try { localStorage.setItem(LS + 'prefs', JSON.stringify(prefs)); } catch (e) {} } aplicar();

/* ══════════ Tarjetas ══════════ */
/* Quien venía atacando no responde sin querer: durante un instante la tarjeta ignora clics y teclas, y la barra espaciadora no cierra nada */
const LEER = 800; let desde = 0, seguir = null, botones = null, quietaT = 0;
const quieta = ms => { desde = performance.now() + ms; $('card').classList.add('quieta'); clearTimeout(quietaT); quietaT = setTimeout(() => $('card').classList.remove('quieta'), ms); };
const boton = (t, c, f) => { const b = el('button', 'ev-btn ' + c, t); b.type = 'button'; b.addEventListener('keydown', e => { if (e.code === 'Space') e.preventDefault(); }); b.addEventListener('keyup', e => { if (e.code === 'Space') e.preventDefault(); }); b.addEventListener('click', f); return b; };
function tarjeta(titulo, abajo = false) { soltar(); botones = seguir = null; const c = $('card'); c.textContent = ''; c.scrollTop = 0; if (titulo) c.append(el('h2', null, titulo)); $('capa').classList.toggle('abajo', abajo); $('capa').hidden = false; quieta(LEER); return c; }
const cerrar = () => { $('capa').hidden = true; seguir = botones = null; };
const pie = (c, ...b) => { const p = el('div', 'ds-pie'); p.append(...b); c.append(p); seguir = b[b.length - 1]; };
/* Una tarjeta de historia; se resuelve al tocar SEGUIR */
const contar = (titulo, texto, rotulo = 'SEGUIR ▸', extra = null) => new Promise(s => { const c = tarjeta(titulo, true); c.append(el('p', 'ds-tx', texto)); if (extra) c.append(extra); pie(c, el('span'), boton(rotulo, 'verde', () => { cerrar(); s(); })); sonar('pagina'); });

/* Ilan en primer plano, con lo que siente en ese momento de la historia */
const siente = ([cara, texto]) => { const d = el('div', 'ds-siente'), i = el('img'); i.src = 'juego/caras/' + cara + '.webp'; i.alt = ''; d.append(i, el('p', null, texto)); return d; };

/* ══════════ Letreros ══════════ */
/* Celular: ningún texto encima de la escena. Todo sale en una franja junto a los controles, de a uno y por orden de importancia; sin mensajes, muestra lo que falta en la región */
const voces = { cartel: '', aviso: '', globo: '', guia: '' };
function franja(q, t) { if (q) voces[q] = t || ''; const m = tactil(), casa = m ? $('juego') : document.querySelector('.ds-izq'), x = voces.cartel || voces.aviso || voces.globo || voces.guia; if ($('metas').parentNode !== casa) casa.append($('metas')); pon($('franja'), x); $('franja').hidden = !m || !x; $('juego').classList.toggle('habla', m && !!x); }
let avT = 0, caT = 0, glT = 0; function avisar(t, ms = 3200) { franja('aviso', t); pon($('aviso'), t); $('aviso').classList.add('show'); clearTimeout(avT); avT = setTimeout(() => { $('aviso').classList.remove('show'); franja('aviso'); }, ms); }
function cartel(a, b, c = '', ms = 3200) { franja('cartel', b + (c ? (/[.!]$/.test(b) ? ' ' : '. ') + c : '')); const [x, y, z] = $('cartel').children; pon(x, a); pon(y, b); pon(z, c); $('cartel').classList.toggle('bajo', jefeOn); $('cartel').classList.add('show'); clearTimeout(caT); caT = setTimeout(() => { $('cartel').classList.remove('show'); franja('cartel'); }, ms); }

/* ══════════ Lo que cuenta Godot ══════════ */
let sitio = null;
function suceso(e) {
  if (e.k !== 'red' && e.k !== 'socios' && e.k !== 'mira' && e.k !== 'pos' && e.k !== 'estado' && e.k !== 'sitio' && e.k !== 'son') { sucesos.push(e); if (sucesos.length > 80) sucesos.shift(); }
  if (e.k === 'red') { if (grupo && st && st.fase === 'juego') grupo.manda(e.t); return; } if (e.k === 'socios') return socios(e.l);
  if (e.k === 'son') return sonar(e.s); if (e.k === 'mira') { X.mira = e; return; } if (!st) return;
  switch (e.k) {
    case 'pos': X.pos = e; detras(e); prog = e.prog; hud(); break;
    case 'estado': X.vivo = e; for (const k of ['pagado', 'honor', 'vencidos', 'caidas', 'cargas']) st[k] = e[k]; break;
    case 'meta': metas.forEach(m => { if (m[0] === e.id) m[2] = true; }); hud(); break;
    case 'region': metas = e.metas || []; altaresR = e.altares || 0; enRegion = true; leeT = false; pausaT = null; pausar(); jefeOn = false; $('nomJefe').hidden = true; $('juego').hidden = false; { const R = REGIONES[e.r]; cartel('REGIÓN ' + (st.r + 1) + ' DE ' + plano.length, R.nombre, R.idea, 4200); musica(e.r); } hud(); break;
    case 'altar': abrirPregunta(true); break;
    case 'sigue': st.hechos = e.hechos; st.vivos = e.vivos; guardar(); break;
    case 'jefe': jefeOn = true; if (ultima() && !prefs.suave) prepara('final'); st.sabe = true; $('guia').hidden = true; franja('guia'); { const R = REGIONES[e.r]; cartel('¡JEFE!', R.jefe, R.truco, 5200); $('nomJefe').hidden = false; pon($('nomJefe'), R.jefe); musica(e.r, true); } break;
    case 'vence': jefeOn = false; $('nomJefe').hidden = true; cartel('¡VICTORIA!', REGIONES[e.r].jefe + ' cayó', 'Recoge la página del libro de cuentas.', 3600); musica(e.r); break;
    case 'pagina': trasJefe(); break;
    case 'caido': cartel('', ANIMO[(X.cae = (X.cae ?? -1) + 1) % ANIMO.length], 'Caíste. ' + (grupo && !grupo.solo ? 'Te levantas junto a tus compañeros.' : 'Te levantas junto al último altar.') + ' Tu aporte baja ' + CAIDA + '; tu nota no cambia.', 2200); guardar(); break;
    case 'vuelve': guardar(); break;
    case 'combo': if (e.n) pon($('combo'), 'COMBO ' + e.n); $('combo').classList.toggle('ve', !!e.n); break;
    case 'sincarga': avisar('Sin golpes de honor: acierta en un altar o sigue luchando.'); break;
    case 'aviso': if (e.t === 'heraldo' && performance.now() - (X.her || -9e4) < 15000) break; if (e.t === 'heraldo') X.her = performance.now(); if (e.t === 'color' && (X.col = (X.col || 0) + 1) > 2) break; if (e.t === 'suelto' && (X.sue = (X.sue || 0) + 1) > 3) break; if (e.t !== 'escudo' || (X.esc = (X.esc || 0) + 1) < 4) avisar(AVISOS[e.t], 4000); break;
    case 'cerca': clearTimeout(glT); if (!e.v) { sitio = null; $('globo').hidden = true; franja('globo'); } else { sitio = e; const R = REGIONES[e.r]; pon($('globo'), e.t === 'aldeano' ? R.aldeano : e.t === 'mural' ? 'Recuerda este orden, de izquierda a derecha, y golpea así los faroles.' : e.t === 'puerta_losas' ? 'Cerrada. Pisa las tres losas antes de que se apaguen. Encendidas: ' + e.n + ' de 3.' : e.t === 'puerta_campanas' ? 'Cerrada. Golpea los faroles en el orden de la placa. Vas en ' + e.n + '.' : e.t === 'cofre' ? (e.llave ? '¡Se abre!' : 'Cerrado. Busca la llave dorada en lo alto.') : tactil() ? 'Golpea la palanca con ESPADA' : 'Golpea la palanca con la espada'); $('globo').hidden = false; ubicar(e); franja('globo', $('globo').textContent); if (e.t === 'aldeano') glT = setTimeout(() => franja('globo'), 7000); } break;
    case 'sitio': if (sitio) ubicar(e); break;
  }
}
/* Si el guerrero queda detrás de la cruz o de los botones, estos se aclaran */
function detras(e) { if (!tactil()) return; const x = e.sx * innerWidth, y = e.sy * altoJ(); for (const i of ['cruz', 'rombo']) { const r = $(i).getBoundingClientRect(); $(i).classList.toggle('claro', x > r.left - 30 && x < r.right + 30 && y > r.top - 30 && y < r.bottom + 30); } }
function ubicar(e) { const g = $('globo'), w = g.offsetWidth / 2 + 8; g.style.transform = `translate(${Math.round(Math.max(w, Math.min(innerWidth - w, e.x * innerWidth)))}px, ${Math.round(Math.max(g.offsetHeight + 70, e.y * altoJ()))}px) translate(-50%, -100%)`; }
/* Lo que pide la región y lo que ya cumpliste, siempre a la vista */
let metas = [], altaresR = 0; const METAS = { losas: 'Losas', campanas: 'Faroles', cerco: 'Emboscada' };
function lista() { const h = Math.min(st.hechos, altaresR), L = [[altaresR > 1 ? 'Altares ' + h + ' de ' + altaresR : 'Altar', h >= altaresR], ...metas.map(m => [METAS[m[1]], m[2]]), ['Jefe', st.jefes > st.r]], t = L.map(q => q.join()).join(); if ($('metas').dataset.t === t) return; $('metas').dataset.t = t; $('metas').replaceChildren(...L.map(([a, ya]) => { const s = el('span', ya ? 'ya' : '', (ya ? '✓ ' : '') + a); s.setAttribute('aria-label', a + (ya ? ': cumplido' : ': pendiente')); return s; })); }
function hud() { lista(); pon($('zona'), REGIONES[plano[st.r]].nombre); $('ruta').firstElementChild.style.width = Math.round((st.r + prog) / plano.length * 100) + '%'; pon($('preg'), 'Preguntas ' + respondidas.size + ' de ' + N); }

/* ══════════ Sala en línea: realidades de hasta 4 guerreros ══════════ */
const aporte = () => aporteDe(st), ultima = () => st.r === plano.length - 1, danoRegente = () => !ultima() ? 0 : st.jefes > st.r ? 100 : jefeOn && X.vivo && X.vivo.jefe >= 0 ? Math.round(100 * (1 - X.vivo.jefe)) : 0;
const miPos = () => ({ lugar: st.r, dx: st.pagado, dy: 1000 * st.deuda + danoRegente(), puntos: empaca({ aporte: aporte(), caidas: st.caidas, jefes: st.jefes, seg: (vel.metrica() || {}).respuesta || 999 }), prog: st.completo ? 1 : (st.r + prog) / plano.length, llegada: st.completo ? 1 : 0 });
function alSala(s) {
  vista = s; if (!s) return; if (s.video.startsWith('no')) corte.ya(s.video); const q = s.eq ? leerLugar(s.eq[sala.yoId]) : null, D = deudaDe(s.jugadores), yo = s.jugadores.find(j => j.id === sala.yoId);
  if (D.total) orden('comun', { total: D.total, otros: Math.max(0, Math.round(D.pagado - (yo ? yo.dx : 0))) }); if (!q) return;
  gente = new Map(); let R = 0; for (const j of s.jugadores) { const a = leerLugar(s.eq[j.id]); if (!a || j.id === sala.yoId) continue; if (a.g === q.g) gente.set(a.s, j.nombre); else R = Math.max(R, (j.dy || 0) % 1000); }
  /* el Regente es el mismo en todas las realidades: lo que otra le quita, aquí también lo debilita */
  if (R > regente) { if (jefeOn && ultima() && !cerrada) { orden('ayuda', { v: (R - regente) * 0.003 }); avisar('¡Otra realidad golpea al Regente! Aquí también pierde fuerza.'); } regente = R; }
  if (!lugar && !terminado && !cerrada) { lugar = q; conectar(); }
}
function conectar() {
  const n = realidad(lugar.g); st.realidad = lugar.g;
  grupo = crearGrupo({ ruta: String(lugar.g), cfg: [N, plano.length, S.ajustes.camino === 'corto' ? 1 : 0, S.ajustes.rivales || 'normal'].join('|'), yo: lugar.s, oir: Store.oirArena, guardar: Store.saveArena, mio: () => ({ r: st.r, fase: st.fase, voto, decide, obras: st.obras.map((k, i) => (REGIONES[plano[i]].obras || []).findIndex(o => o[0] === k)) }), alTexto: (s, t) => { if (enRegion) orden('red', { s, t }); },
    alEntrar: s => { avisar((gente.get(s) || 'Un guerrero') + ' está en tu realidad'); pausar(); }, alSalir: s => { orden('sale', { s }); avisar((gente.get(s) || 'Un guerrero') + ' se desconectó. Puedes seguir.'); pausar(); } });
  enviaGrupo(); const L = [...gente.values()]; if (L.length) cartel('TU REALIDAD', n.nombre, 'Con ' + L.join(', ').replace(/, ([^,]*)$/, ' y $1') + '.', 4200);
}
const enviaGrupo = () => orden('grupo', { v: !!grupo, yo: lugar ? lugar.s : 0, n: lugar ? 1 + gente.size : 1 });
const NOM = new Map(); function socios(L) {
  const van = new Set(L.map(q => q[0])); NOM.forEach((d, s) => { if (!van.has(s)) { d.remove(); NOM.delete(s); } });
  for (const [s, x, y, f] of L) { let d = NOM.get(s); if (!d) { d = el('div'); d.append(el('b'), el('small')); d.dataset.s = s; $('socios').append(d); NOM.set(s, d); } pon(d.firstChild, (x < 0.02 ? '◂ ' : '') + (gente.get(s) || 'Compañero') + (x > 0.98 ? ' ▸' : '')); pon(d.lastChild, f === 2 ? 'cayó' : f === 1 ? 'responde…' : ''); const w = d.offsetWidth / 2 + 6; d.style.transform = `translate(${Math.round(Math.max(w, Math.min(innerWidth - w, x * innerWidth)))}px, ${Math.round(Math.max(70, Math.min(innerHeight - 20, y * altoJ())))}px) translate(-50%, -100%)`; }
}
/* Quien se quedó atrás (llegó tarde, perdió internet o se le cruzó una pregunta) alcanza a su grupo */
let atras = 0, alcanza = false; setInterval(() => {
  if (!grupo || cerrada || terminado || st.fase !== 'juego' || !enRegion || pregunta || menuOn || !$('capa').hidden) { atras = 0; return; }
  const L = [...grupo.G.values()], mas = L.filter(q => q.r > st.r && q.fase === 'juego').sort((a, b) => b.r - a.r)[0], listo = L.some(q => q.r === st.r && q.fase !== 'juego' && q.fase !== 'intro') || L.some(q => q.r > st.r); if (!mas && !listo) { atras = 0; return; }
  if (L.some(q => q.r === st.r && q.fase === 'juego') || (++atras < 6 && !alcanza)) return;
  /* antes de alcanzarlos responde lo que le faltó en esta región: nadie avanza sin contestar */
  if (st.hechos < altaresR && respondidas.size < N) { if (!alcanza) avisar('Antes de alcanzar a tu grupo, responde lo que te falta aquí.', 5000); alcanza = true; abrirPregunta(true, true); return; } atras = 0; alcanza = false;
  if (mas) { st.r = mas.r; st.obras = mas.obras.slice(0, mas.r).map((k, i) => (REGIONES[plano[i]].obras || [])[Math.max(0, k)][0]); st.hechos = st.vivos = 0; enRegion = false; avisar('Alcanzas a tu grupo.', 4000); irRegion(); } else trasJefe();
}, 1000);

/* ══════════ Reloj de arena ══════════ */
let dura = 0, finArena = false, avisos = 0;
/* En la sala el reloj queda quieto en el tiempo completo mientras se proyecta el video, y baja desde que empieza la aventura */
const queda = () => comun ? Math.max(0, (corte.dura && !(vista && vista.video) ? corte.dura : vista && vista.dura || sala.dura || dura) - Math.max(corte.no ? 0 : PREVIO, (sala.hora() - sala.inicio) / 1000)) : Math.max(0, dura - st.relojMs / 1000);
function arena() {
  if (!st || terminado || cerrada) return; const q = queda(), t = Math.max(1, dura), p = Math.min(1, q / t), A = $('arena'), s = Math.ceil(q); A.hidden = false; pon($('arenaT'), Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'));
  $('arArriba').setAttribute('y', 13 - 9 * p); $('arArriba').setAttribute('height', 9 * p); $('arAbajo').setAttribute('y', 25 - 9 * (1 - p)); $('arAbajo').setAttribute('height', 9 * (1 - p)); $('arHilo').style.display = q > 0 && !pausaT ? '' : 'none'; A.classList.toggle('poco', q <= 60);
  const nivel = q <= 60 ? 2 : q <= 300 && t > 420 ? 1 : 0; if (nivel > avisos) { avisos = nivel; if (enRegion) { avisar(nivel === 2 ? '¡Queda un minuto de arena!' : 'Quedan cinco minutos de arena.', 4500); sonar('aviso'); } }
  /* en la sala el final lo da la sala, igual para todos; por cuenta propia termina la aventura, pero nunca las preguntas */
  if (q <= 0 && !comun && !finArena && !['cierre', 'fin'].includes(st.fase) && !pregunta) seAcabo();
}
async function seAcabo() {
  finArena = true; cierraCine(); enRegion = false; menuOn = false; $('capa2').hidden = true; soltar(); st.fase = 'cierre'; guardar(); $('juego').hidden = true; pausar(); const f = N - respondidas.size;
  await contar('SE ACABÓ LA ARENA', 'El tiempo de la aventura terminó y tu aporte a la aldea quedó registrado.' + (f ? ' Te ' + (f > 1 ? 'faltan ' + f + ' preguntas' : 'falta una pregunta') + ': respóndelas con calma, tu nota depende de ellas.' : ''), f ? 'RESPONDER ▸' : 'VER MI RESULTADO ▸'); if (!cerrada) finalizar();
}

/* ══════════ Celular ══════════ */
/* El iPhone amplía la página con toques rápidos o con dos dedos (botón y flecha) y no la devuelve a su tamaño */
const VISTA = document.querySelector('meta[name=viewport]'), VISTA0 = VISTA.content; let zoomT = 0;
const alTamano = () => { if (window.visualViewport && visualViewport.scale > 1.02) { VISTA.content = VISTA0 + ',minimum-scale=1,user-scalable=no'; setTimeout(() => { VISTA.content = VISTA0; }, 400); } };
document.addEventListener('touchstart', x => { if (!enRegion || !x.cancelable || !x.target.closest || x.target.closest('.ds-mas, .ev-overlay, #portada, #final, .podio')) return; x.preventDefault(); document.body.classList.add('tactil'); if (Date.now() - zoomT > 1500) { zoomT = Date.now(); alTamano(); } }, { passive: false });
['gesturestart', 'gesturechange'].forEach(e => document.addEventListener(e, x => { if (enRegion) x.preventDefault(); }, { passive: false }));
document.addEventListener('touchmove', x => { if (enRegion && x.touches.length > 1 && x.cancelable) x.preventDefault(); }, { passive: false });
/* La muesca tapa los bordes: los corazones y la deuda, que dibuja el motor, se corren lo mismo que los botones */
let mgT = ''; function margen() { const b = getComputedStyle($('borde')), i = parseFloat(b.paddingLeft) / innerWidth || 0, d = parseFloat(b.paddingRight) / innerWidth || 0, t = i + '|' + d; if (M && t !== mgT) { mgT = t; orden('margen', { i, d }); } }
addEventListener('resize', () => setTimeout(margen, 80)); setInterval(margen, 2000);

/* ══════════ Controles ══════════ */
const TECLAS = { ArrowLeft: 1, KeyA: 1, ArrowRight: 2, KeyD: 2, ArrowUp: 20, KeyW: 20, ArrowDown: 8, KeyS: 8, Space: 16, KeyJ: 32, KeyX: 32, KeyL: 64, ShiftLeft: 64, ShiftRight: 64, KeyC: 64, KeyK: 128, KeyZ: 128 };
const puestas = new Map(), usadas = { mover: 0, salto: 0, espada: 0, esquiva: 0 };
const juegoVivo = () => enRegion && $('capa').hidden && $('capa2').hidden && !docente && !cerrada && !terminado && !menuOn && !mirando;
const mandar = () => { bits = 0; for (const v of puestas.values()) bits |= v; if (M) M.teclas = bits; if (bits && st && !st.sabe) { if (bits & 3) usadas.mover = 1; if (bits & 16) usadas.salto = 1; if (bits & 32) usadas.espada = 1; if (bits & 64) usadas.esquiva = 1; guiar(); } };
function soltar() { puestas.clear(); bits = 0; $('tactil').querySelectorAll('.on').forEach(b => b.classList.remove('on')); if (M) M.teclas = 0; }
addEventListener('keydown', e => {
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || !st || docente || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$('capa2').hidden) { if (e.code === 'Escape') $('capa2').hidden = true; return; }
  if (!$('capa').hidden) { if (performance.now() < desde || e.repeat) { if (e.code === 'Enter' || e.code === 'Space') e.preventDefault(); return; }
    if (botones && /^(Digit|Numpad)[1-4]$/.test(e.code)) { const b = botones[+e.code.slice(-1) - 1]; if (b && !b.disabled) b.click(); } else if (seguir && e.code === 'Enter' && document.activeElement !== seguir) { e.preventDefault(); seguir.click(); } return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) menu(); return; }
  const b = TECLAS[e.code]; if (b && juegoVivo()) { e.preventDefault(); if (!e.repeat) { puestas.set(e.code, b); mandar(); } } });
addEventListener('keyup', e => { if (puestas.delete(e.code)) mandar(); }); addEventListener('blur', soltar);
$('lienzo').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && juegoVivo()) { puestas.set('raton', 32); mandar(); } }); addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && puestas.delete('raton')) mandar(); });
/* Cruz: el pulgar puede deslizarse de una dirección a otra sin levantarse; en diagonal valen las dos */
{ const cruz = $('cruz'); let dedo = null;
  const lee = e => { if (!juegoVivo()) return; const r = cruz.getBoundingClientRect(), x = e.clientX - r.x - r.width / 2, y = e.clientY - r.y - r.height / 2, X = Math.abs(x), Y = Math.abs(y); let b = 0;
    if (Math.hypot(x, y) > r.width * 0.09) { if (X >= Y * 0.6) b |= x < 0 ? 1 : 2; if (Y > X * 1.2) b |= y < 0 ? 20 : 8; }
    if ((puestas.get('cruz') || 0) === b) return; if (b) puestas.set('cruz', b); else puestas.delete('cruz'); cruz.querySelectorAll('[data-b]').forEach(q => q.classList.toggle('on', (b & +q.dataset.b) === +q.dataset.b)); mandar(); };
  cruz.addEventListener('pointerdown', e => { e.preventDefault(); if (dedo !== null && dedo !== e.pointerId && puestas.has('cruz')) return; dedo = e.pointerId; try { cruz.setPointerCapture(dedo); } catch (x) {} lee(e); });
  cruz.addEventListener('pointermove', e => { if (e.pointerId === dedo) lee(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cruz.addEventListener(n, e => { if (e.pointerId !== dedo) return; dedo = null; cruz.querySelectorAll('.on').forEach(q => q.classList.remove('on')); if (puestas.delete('cruz')) mandar(); })); cruz.addEventListener('contextmenu', e => e.preventDefault()); }
$('tactil').querySelectorAll('button').forEach(b => { const k = 't' + b.dataset.b, no = () => { b.classList.remove('on'); if (puestas.delete(k)) mandar(); }; b.addEventListener('pointerdown', e => { e.preventDefault(); if (!juegoVivo()) return; b.classList.add('on'); puestas.set(k, +b.dataset.b); mandar(); try { b.setPointerCapture(e.pointerId); } catch (x) {} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, no)); b.addEventListener('contextmenu', e => e.preventDefault()); });
document.addEventListener('visibilitychange', () => { pausar(); if (st && document.hidden) guardar(); });
function guiar() { const g = $('guia'), t = tactil(), L = [['mover', t ? '◀ ▶' : '← →', 'moverte'], ['salto', t ? 'SALTO' : 'Espacio', 'saltar; otra vez en el aire, doble salto'], ['espada', t ? 'ESPADA' : 'J', 'espada, hasta tres seguidas'], ['esquiva', t ? 'ESQUIVA' : 'L', 'esquivar sin daño']].filter(q => !usadas[q[0]]).slice(0, 2); if (!L.length || st.tiempoMs > 60000) st.sabe = true; g.hidden = !!st.sabe; franja('guia', st.sabe || !L.length ? '' : L[0][1] + ': ' + L[0][2]); g.replaceChildren(...L.map(([, a, b]) => { const s = el('span'); s.append(el('kbd', null, a), ' ' + b); return s; })); }

/* ══════════ Menú, ajustes y ayuda ══════════ */
function capa2(titulo, ...h) { const c = $('card2'); c.textContent = ''; c.append(el('h2', null, titulo), ...h); const b = boton('LISTO', 'verde', () => { $('capa2').hidden = true; }); const p = el('div', 'ds-pie'); p.append(el('span'), b); c.append(p); $('capa2').hidden = false; b.focus(); }
function verAjustes() {
  const fila = (t, i) => { const l = el('label', 'ds-aj'); l.append(el('span', null, t), i); return l; }, rango = k => { const i = el('input'); i.type = 'range'; i.max = 100; i.value = volumen(k) * 100; i.addEventListener('input', () => { ponerVolumen(k, i.value / 100); }); i.addEventListener('change', () => sonar('moneda')); return i; }, caja = k => { const i = el('input'); i.type = 'checkbox'; i.checked = prefs[k]; i.addEventListener('change', () => { prefs[k] = i.checked; aplicar(); }); return i; };
  capa2('AJUSTES', fila('Música', rango('musica')), fila('Efectos', rango('efectos')), fila('Sin sacudidas', caja('suave')), fila('Letra grande', caja('grande')));
}
function verComo() {
  const t = el('table', 'ds-teclas'); [['← → o A D', '◀ ▶', 'Moverte'], ['Espacio, ↑ o W', 'SALTO', 'Saltar; otra vez en el aire, doble salto'], ['↓ o S', '▼', 'Agacharte: los virotes y discos altos pasan por encima'], ['↓ + Espacio', '▼ + SALTO', 'Bajar de una repisa'], ['J, X o clic', 'ESPADA', 'Hasta tres tajos seguidos; el tercero rompe escudos'], ['L, C o Mayús', 'ESQUIVA', 'Pasar a través de un ataque sin daño'], ['K o Z', 'HONOR', 'Golpe de honor: gasta un rombo'], ['↓ + J', '▼ + ESPADA', 'Barrida por debajo del escudo. ESPADA otra vez: lo lanzas al aire y subes con él'], ['J en el aire', 'ESPADA en el aire', 'Dos tajos seguidos sin tocar el suelo'], ['↓ + J en el aire', '▼ + ESPADA en el aire', 'Caída en picada: rebotas sobre el enemigo'], ['L y enseguida J', 'ESQUIVA y ESPADA', 'Estocada en carrera: atraviesa la fila'], ].filter(f => !tactil() || f[1]).forEach(f => { const r = el('tr'); const a = el('td'); a.append(el('kbd', null, tactil() ? f[1] : f[0])); r.append(a, el('td', null, f[2])); t.append(r); });
  capa2('CÓMO JUGAR', t, el('p', 'ds-exp', 'Cada altar guarda una pregunta y un muro de luz cierra el paso hasta que respondas. Si aciertas recuperas vida, ganas un golpe de honor y baja la deuda de la aldea; si fallas, sigues igual. Las monedas también pagan la deuda. En grupo, el honor y las monedas de un enemigo son solo para quienes lo golpearon. Si caes, vuelves al último altar: no pierdes preguntas ni nota.'));
}
$('comoB').addEventListener('click', verComo); $('ajB').addEventListener('click', verAjustes);
const verMudo = () => $('mudo').classList.toggle('off', volumen('mudo')); verMudo(); $('mudo').addEventListener('click', e => { ponerVolumen('mudo', !volumen('mudo')); verMudo(); e.currentTarget.blur(); }); $('pausa').addEventListener('click', e => { e.currentTarget.blur(); menu(); });
function menu() {
  if (!juegoVivo()) return; const c = tarjeta('PAUSA'); menuOn = true; pausar(); guardar(); const f = el('div', 'ds-menu'), falta = N - respondidas.size, sale = () => { menuOn = false; cerrar(); pausar(); }, s = boton('SEGUIR JUGANDO ▸', 'verde', sale);
  f.append(s, boton('CÓMO JUGAR', 'azul', verComo), boton('AJUSTES', 'azul', verAjustes), boton(falta ? 'DEJAR LA AVENTURA Y RESPONDER LO QUE FALTA (' + falta + ')' : 'TERMINAR Y VER MI RESULTADO', 'gris', () => { sale(); st.fase = 'cierre'; enRegion = false; guardar(); finalizar(); }), el('p', 'ds-nota', 'Dejar la aventura no baja tu nota: sale solo de tus aciertos.')); c.append(f); seguir = s; quieta(150);
}

/* ══════════ Preguntas ══════════ */
function abrirPregunta(altar, alcance = false) {
  if (terminado || cerrada || !$('capa').hidden) return; const p = S.preguntas.find(x => !respondidas.has(x.pos)); if (!p) { if (altar) orden('premio', { ok: true, racha: st.racha }); return; }
  const c = tarjeta(null); pregunta = true; pausar(); const ops = el('div', 'ds-ops');
  const L = p.options.map((o, i) => { const b = el('button', 'ds-op'); b.type = 'button'; b.append(el('b', null, 'ABCD'[i]), el('span', null, o)); b.addEventListener('click', e => { if (e.isTrusted && performance.now() < desde) return; responder(p, i, altar, alcance); }); ops.append(b); return b; });
  c.append(vel.reloj(p.pos), el('h2', null, (altar ? 'ALTAR · ' : '') + 'PREGUNTA ' + (respondidas.size + 1) + ' DE ' + N), el('p', 'ds-q', p.q), ops); botones = L;
}
function responder(p, i, altar, alcance) {
  if (cerrada || terminado || respondidas.has(p.pos)) return; const r = vel.contar(() => S.responder(p.pos, i)); respondidas.add(p.pos); st.racha = r.ok ? st.racha + 1 : 0; st.mejor = Math.max(st.mejor, st.racha); sonar(r.ok ? 'bien' : 'mal');
  botones.forEach((b, k) => { b.disabled = true; if (k === r.correctaIdx) b.classList.add('ok'); else if (k === i) b.classList.add('bad'); }); botones = null; const c = $('card');
  c.append(el('p', 'ds-fb' + (r.ok ? '' : ' bad'), r.ok ? '¡Correcto!' + (altar ? ' El altar te cura, te da ' + (st.racha > 1 ? 'dos golpes' : 'un golpe') + ' de honor y baja la deuda de la aldea.' : '') : 'No era esa. La correcta es la ' + 'ABCD'[r.correctaIdx] + '.' + (altar ? ' Recuperas un corazón y el camino sigue.' : ''))); if (r.explicacion) c.append(el('p', 'ds-exp', r.explicacion.replace(/\*\*/g, '')));
  /* el premio se entrega y se guarda en este mismo instante; la aventura espera a que se cierre la tarjeta */
  if (alcance) { st.hechos++; if (r.ok) st.vivos = (st.vivos || 0) + 1; }
  if (altar) orden('premio', { ok: r.ok, racha: st.racha }); else if (r.ok) st.honor += 15; guardar(); hud();
  pie(c, el('span'), boton(altar ? 'SEGUIR ▸' : respondidas.size < N ? 'SIGUIENTE ▸' : 'VER MI RESULTADO ▸', 'verde', () => { cerrar(); pregunta = false; pausar(); if (!altar) finalizar(); })); quieta(450); seguir.scrollIntoView({ block: 'nearest' });
}

/* ══════════ Entre región y región: página, consejo y aldea ══════════ */
const enviaEstado = () => orden('estado', { corto: S.ajustes.camino === 'corto', semilla: st.semilla, nivel: S.ajustes.rivales || 'normal', deuda: st.deuda, pagado: st.pagado, honor: st.honor, obras: st.obras, vencidos: st.vencidos, caidas: st.caidas, cargas: st.cargas });
const irRegion = () => { voto = decide = -1; st.fase = 'juego'; NOM.forEach(d => d.remove()); NOM.clear(); if (comun) enviaGrupo(); guardar(); orden('region', { r: plano[st.r], altares: reparto[st.r], hechos: st.hechos, vivos: st.vivos ?? st.hechos, obras: st.obras }); guiar(); };
async function trasJefe() {
  if (st.fase !== 'juego' || finArena) return; st.jefes = st.r + 1; st.fase = 'pagina'; guardar(); enRegion = false; soltar(); await pagina();
}
async function pagina() {
  const q = plano[st.r], R = REGIONES[q]; await contar('PÁGINA ' + (st.r + 1) + ' DEL LIBRO DE CUENTAS', R.pagina, undefined, siente(R.siente)); if (cerrada) return;
  if (R.obras && st.r < plano.length - 1) { st.fase = 'consejo'; guardar(); await consejo(); } else await finHistoria();
}
async function consejo() {
  const R = REGIONES[plano[st.r]]; enRegion = false; $('juego').hidden = true; orden('aldea', { obras: st.obras }); musica(5);
  voto = decide = -1; let i = await new Promise(s => { const c = tarjeta('CONSEJO DE LA ALDEA', true); c.append(el('p', 'ds-exp', 'Los recursos alcanzan para una sola obra. ¿En qué los usamos?')); const g = el('div', 'ds-obras'); R.obras.forEach((o, i) => { const b = el('button'); b.type = 'button'; b.append(el('b', null, o[1]), o[2], el('em', null, o[3])); b.addEventListener('click', e => { if (e.isTrusted && performance.now() < desde) return; cerrar(); s(i); }); g.append(b); }); c.append(g); botones = [...g.children]; });
  if (cerrada) return; const mio = i; voto = i;
  if (grupo && !grupo.solo) { const c = tarjeta('CONSEJO DE LA ALDEA', true); c.append(el('p', 'ds-tx', 'Votaste por: ' + R.obras[i][1].toLowerCase() + '. Esperando el voto de tu grupo…')); const v = await grupo.consejo(); cerrar(); if (cerrada) return; if (v === 0 || v === 1) i = v; }
  decide = i; if (grupo) grupo.manda(''); const k = R.obras[i], otra = R.obras[1 - i]; st.obras.push(k[0]); st.r++; st.hechos = st.vivos = 0; st.fase = 'intro2'; guardar(); orden('aldea', { obras: st.obras, nueva: k[0] }); sonar('premio');
  await contar(k[1].toUpperCase(), (mio !== i ? 'Tu grupo eligió otra obra. ' : '') + 'La aldea construye: ' + k[1].toLowerCase() + '. A cambio renuncia a: ' + otra[1].toLowerCase() + '. Ese es su costo de oportunidad.', 'CONTINUAR EL VIAJE ▸'); if (cerrada) return; irRegion();
}
async function finHistoria() {
  st.fase = 'fin'; st.completo = true; guardar(); $('juego').hidden = true; orden('aldea', { obras: st.obras, fiesta: true }); if (!st.vioFinal) { musica(-1); await proyecta('final', { quieto: prefs.suave, detenido: () => docente || mirando }); if (cerrada || terminado) return; st.vioFinal = true; guardar(); } musica(5); const D = comun && vista ? deudaDe(vista.jugadores) : null, p = D && D.total ? D.pagado / D.total : st.pagado / st.deuda, F = FINALES.find(f => p >= f[0]);
  await contar(F[1], F[2], respondidas.size < N ? 'RESPONDER LO QUE FALTA ▸' : 'VER MI RESULTADO ▸', el('p', 'ds-exp', (D ? 'Deuda pagada entre todos: ' : 'Deuda pagada: ') + Math.round(p * 100) + ' %.' + (D ? ' Tu aporte a la aldea: ' + aporte() + '.' : ''))); if (cerrada) return; st.fase = 'cierre'; guardar(); finalizar();
}

/* ══════════ Cierre ══════════ */
const guardar = () => { if (S && st && !terminado && !cerrada) S.guardarEstado(st); };
function cerrarPartida(porHora = true) {
  if (terminado || cerrada) return; if (respondidas.size >= N) { cerrar(); finalizar(); return; }
  vel.interrumpir(); guardar(); cerrada = true; cierraCine(); cerrar(); $('capa2').hidden = true; soltar(); pausar(); musica(-1); if (grupo) grupo.cerrar(); if (chip) chip.quitar(); if (porHora) avisoTiempo(respondidas.size, N); else { avisoCerrada('Tu docente cerró la sala. Tu avance quedó guardado: respondiste ' + respondidas.size + ' de ' + N + ' preguntas. Todavía no tienes nota; si tu docente te lo indica, vuelve a entrar con tu nombre y continúas donde ibas.'); S.esperarNota(); }
}
async function finalizar() {
  if (terminado || cerrada) return; if (respondidas.size < N) { $('juego').hidden = true; abrirPregunta(false); return; }
  guardar(); terminado = true; cerrar(); $('capa2').hidden = true; soltar(); const seg = Math.round(st.tiempoMs / 1000), tx = Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0'), pg = Math.round(100 * st.pagado / st.deuda);
  if (grupo) grupo.cerrar(); if (chip) chip.quitar(); const fin = sala ? sala.terminar() : null;   /* en paralelo: no demora ni condiciona la nota */
  const res = await S.terminar({ metricas: { ...vel.metrica(), aporte: aporte(), caidas: st.caidas, honor: st.honor, jefes: st.jefes, timeMs: Math.round(st.tiempoMs) } });
  $('juego').hidden = true; pausar(); musica(-1); document.body.classList.add('en-final');
  S.mostrarResumen($('final'), res, { titulo: st.completo ? '¡RECUPERASTE TU HONOR!' : 'AVENTURA TERMINADA', subtitulo: st.jefes ? 'Venciste a ' + plano.slice(0, st.jefes).map(q => REGIONES[q].jefe).join(', ').replace(/, ([^,]*)$/, ' y $1') + '.' : 'Respondiste todas las preguntas.',
    datos: [[aporte(), 'Aporte a la aldea'], [st.jefes + ' de ' + plano.length, 'Jefes vencidos'], [pg + ' %', 'Deuda pagada']],
    extras: [['Aporte a la aldea (deuda pagada + honor, menos ' + CAIDA + ' por caída)', aporte()], ['Caídas', st.caidas], ['Puntos de honor', st.honor], ['Jefes vencidos', st.jefes + ' de ' + plano.length], ['Deuda de la aldea pagada', pg + ' %'], ['Obras elegidas', st.obras.map(k => REGIONES.flatMap(R => R.obras || []).find(o => o[0] === k)[1]).join(', ') || 'Ninguna'], ['Enemigos vencidos', st.vencidos], ...(vel.activa ? [['Tiempo de respuesta (aciertos)', vel.texto()]] : []), ['Tiempo de aventura', tx]] });
  if (fin) fin.then(s => { const t = tarjetaSala(s, sala); if (t) $('final').append(t); }).catch(() => {});
}

/* ══════════ Arranque ══════════ */
const X = { get bits() { return bits; }, sucesos, get M() { return M; }, get S() { return S; }, get st() { return st; }, get N() { return N; }, get plano() { return plano; }, get reparto() { return reparto; }, get sala() { return sala; }, get grupo() { return grupo; }, get lugar() { return lugar; }, get gente() { return gente; }, get vista() { return vista; }, get terminado() { return terminado; }, get cerrada() { return cerrada; }, orden, respondidas };
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__ds = X;   /* accesos de prueba: solo en esta computadora */
S = await iniciarEvaluacion({ raiz: $('inicio'),
  reglasExtra: 'Avanza, salta y usa tu espada. Cada altar guarda una pregunta y no se puede pasar sin responderla: si aciertas recuperas vida, ganas un golpe de honor y baja la deuda de la aldea. Si caes, vuelves al último altar: nunca pierdes preguntas.',
  alAbrirDocente: () => { docente = true; pausar(); }, alCerrarDocente: () => { docente = false; pausar(); } });
if (!prefs.suave && !(S.estadoGuardado && S.estadoGuardado.fase !== 'intro')) prepara('intro'); await motorListo; N = S.preguntas.length; S.respondidas.forEach(a => respondidas.add(a.pos));
plano = planoDe(S.ajustes.regiones || 5); reparto = repartoDe(N, plano.length);
const previo = S.estadoGuardado, NUEVO = { fase: 'intro', r: 0, hechos: 0, vivos: 0, semilla: 1 + Math.floor(Math.random() * 99999), deuda: deudaPropia(plano.length, N), sala: '', pagado: 0, honor: 0, obras: [], vencidos: 0, caidas: 0, cargas: 1, jefes: 0, racha: 0, mejor: 0, tiempoMs: 0, relojMs: 0, sabe: false, completo: false, regiones: plano.length, N };
sala = S.tarea ? null : await entrarSala({ sesion: S, personaje: 'ilan' }); comun = !!(sala && !sala.solo); const idSala = comun ? String(sala.id) : '';
/* En una sala nueva la aventura empieza de cero, pero las respuestas ya dadas se conservan */
st = Object.assign({}, NUEVO, previo && previo.regiones === plano.length && previo.N === N && (previo.sala || '') === idSala ? previo : {}); st.sala = idSala; if (comun) { st.semilla = semillaDe(idSala); fijarCuota(st.deuda); } vel = crearVelocidad({ sesion: S, st, guardar });
dura = segundos(S.ajustes, N); $('portada').hidden = true; $('capa2').hidden = true; document.body.classList.remove('en-portada'); let reloj = performance.now(); S.alCerrarse(cerrarPartida); guardar();
setInterval(() => { const n = performance.now(), d = n - reloj; reloj = n; if (d < 3000 && !docente && !cerrada && !document.hidden && !$('cine')) st.relojMs += d; arena(); if (enRegion && !pausaT && d < 3000) st.tiempoMs += d; }, 500); setInterval(guardar, 10000); addEventListener('pagehide', guardar);
pausar(); enviaEstado(); aplicar();
/* El docente saltó el video desde su sala: se corta aquí al instante */
const corte = { no: false, dura: 0, deja: null, ya(v) { if (corte.no) return; corte.no = true; corte.dura = +String(v).split('|')[1] || 0; if (st.fase === 'intro') cierraCine(); } };
if (sala) {
  sala.alCerrarse(() => cerrarPartida(false)); if (comun) { chip = tableroSala(sala); corte.deja = Store.oirCampo('video', v => { if (String(v || '').startsWith('no')) corte.ya(v); }); if (sala.salida) await salidaComun(sala, x => sonar(x === 'ya' ? 'premio' : 'moneda')); sala.alCambiar(alSala); }
  sala.mover(miPos); podioEnJuego({ sala, ada: S.examen.titulo || '', curso: S.estudiante.curso, vel, jugando: () => !terminado && !cerrada, ocupado: () => !$('capa').hidden, alAbrir() { mirando = true; pausar(); }, alCerrar() { mirando = false; pausar(); } });
}
if (!M) { st.fase = 'cierre'; finalizar(); }
else if (st.fase === 'intro' && comun) { const t = () => (sala.hora() - sala.inicio) / 1000; if (!corte.no && !cerrada && sala.inicio && t() < DURA.intro - 1) await proyecta('intro', { quieto: prefs.suave, comun: { t } }); if (!cerrada && !terminado) irRegion(); }
else if (st.fase === 'intro') { let i = 0; if (!await proyecta('intro', { quieto: prefs.suave, detenido: () => docente || mirando }) && !cerrada) { musica(5); await new Promise(s => { const ver = () => { const c = tarjeta(INTRO[i][0], true); c.append(el('p', 'ds-tx', INTRO[i][1])); const ult = i === INTRO.length - 1; pie(c, ult ? el('span') : boton('SALTAR HISTORIA', 'gris', () => { cerrar(); s(); }), boton(ult ? 'EMPEZAR ▸' : 'SEGUIR ▸', 'verde', () => { if (ult) { cerrar(); s(); } else { i++; ver(); } })); quieta(250); sonar('pagina'); }; ver(); }); } if (!cerrada && !terminado) irRegion(); }
else { if (respondidas.size) setTimeout(() => avisar('Continúas donde ibas: ' + respondidas.size + ' de ' + N + ' preguntas.'), 4400); ({ juego: irRegion, intro2: irRegion, pagina, consejo, fin: finHistoria }[st.fase] || finalizar)(); }
