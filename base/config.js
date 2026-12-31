/* ══════════════════════════════════════════════════════════════════════════
   Configuración del juego. Es el ÚNICO archivo de la base que cambia de un
   juego a otro (además del juego en sí).

   Datos en Firebase (rama kart_economia, la única con reglas abiertas):
   · Compartidos por todos los juegos: bancos/, nominas/, nominas_activo,
     docente/claveHash  → un banco Aiken, una nómina y una clave sirven para todos.
   · Propios de cada juego: juegos/<JUEGO.id>/{notas, ajustes, activa, curso_activo}
   ══════════════════════════════════════════════════════════════════════════ */

import { segundos, PREVIO, aporteEn, caidasEn } from '../juego/deuda.js';
import { repartir } from '../juego/realidades.js';
export const JUEGO = {
  id: 'desterrado',          /* minúsculas y guiones; nunca cambiarlo con notas guardadas */
  titulo: 'Desterrado',
  subtitulo: 'Economía IB',
  rankingMax: 10,
  maxPreguntas: 20,
  palabraJugador: 'guerrero',
  palabraJugadores: 'guerreros',
  sala: { orden: 'puntos', reloj: 'visible', adelanto: 7000, rotulo: 'Vas', valor: j => aporteEn(j.puntos) + ' de aporte', detalle: j => aporteEn(j.puntos) + ' de aporte' + (caidasEn(j.puntos) ? ' · ' + caidasEn(j.puntos) + (caidasEn(j.puntos) > 1 ? ' caídas' : ' caída') : ''),
    equipos: repartir,
    duracion: (a, n) => segundos(a, n) + PREVIO, previo: PREVIO,   /* el video de entrada no le quita tiempo a la aventura */
    regla: 'Juegan en realidades de hasta cuatro guerreros, armadas al azar, y todas pagan la misma deuda de la aldea. Cada quien responde sus propias preguntas. En el ranking y el podio cuenta el aporte de cada guerrero: la deuda que ayudó a pagar más su honor. El honor y las monedas de un enemigo son solo para quienes lo golpearon. Cada caída resta 20 puntos de aporte; si empatan, va primero quien cayó menos. La nota sale solo de los aciertos.',
    podio: { dir: 'juego/podio/', figuras: ['ilan', 'ilan-1', 'ilan-2', 'ilan-3'], nombres: { ilan: 'Ilan', 'ilan-1': 'Naira', 'ilan-2': 'Tamo', 'ilan-3': 'Suri' } } },
  metricas: [
    { clave: 'aporte', etiqueta: 'Aporte a la aldea', formato: 'numero', orden: 'desc' },   /* deuda que ayudó a pagar + honor */
    { clave: 'caidas', etiqueta: 'Caídas (vidas completas perdidas)', formato: 'numero', orden: 'asc' },
    { clave: 'jefes', etiqueta: 'Jefes vencidos', formato: 'numero', orden: 'desc' },
    { clave: 'respuesta', etiqueta: 'Tiempo de respuesta', formato: 'tiempo', orden: 'asc' },   /* solo de los aciertos; nunca toca la nota */
    { clave: 'jefes', etiqueta: 'Jefes vencidos', formato: 'numero', orden: 'desc' }
  ],
  ajustesExtra: [
    { clave: 'velocidad', etiqueta: 'Velocidad de respuesta en el ranking (no afecta la nota)', opciones: [['60', 'Cuenta, máximo 60 s por pregunta'], ['90', 'Cuenta, máximo 90 s por pregunta'], ['120', 'Cuenta, máximo 2 min por pregunta'], ['180', 'Cuenta, máximo 3 min por pregunta'], ['no', 'No cuenta']], defecto: '90' },
    { clave: 'regiones', etiqueta: 'Regiones de la aventura, cada una con su jefe (en todas aparecen las mismas preguntas)', opciones: [['5', '5 regiones: historia completa'], ['3', '3 regiones: aventura corta']], defecto: '5' },
    { clave: 'tiempo', etiqueta: 'Reloj de arena: tiempo total para la aventura', opciones: [['auto', 'Automático, según las regiones y el camino'], ...[10, 15, 20, 25, 30, 35, 40].map(m => [String(m), m + ' minutos'])], defecto: 'auto' },
    { clave: 'camino', etiqueta: 'Camino hasta cada jefe', opciones: [['largo', 'Largo: más obstáculos y dos puzles'], ['corto', 'Corto: un puzle por región']], defecto: 'largo' },
    { clave: 'rivales', etiqueta: 'Dificultad de enemigos y jefes (no cambia las preguntas ni la nota)', opciones: [['suave', 'Suave'], ['normal', 'Normal'], ['dificil', 'Difícil']], defecto: 'normal' }
  ]
};

export const FIREBASE_DB_URL_REAL = 'https://coevaluacionhistoria-default-rtdb.firebaseio.com';
export const FIREBASE_ROOT = 'kart_economia';

/* Huella SHA-256 de la clave por defecto del panel. Si el docente cambió la clave
   (pestaña CLAVE, en cualquier juego), vale la del servidor, que es compartida. */
export const TEACHER_KEY_HASH = '7e1d67c1260f8592ee80e0eac8535a2b2aee7c80a92f9be791b7d4acbda7b699';

/* ?db=<url> solo en localhost, para probar con qa/fake-firebase.py sin tocar datos reales */
const LOCAL = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const FIREBASE_DB_URL = (LOCAL && new URLSearchParams(location.search).get('db')) || FIREBASE_DB_URL_REAL;

/* Prefijo de todo lo que se guarda en el navegador: cada juego del mismo sitio
   (digitalenjuegos-bit.github.io) tiene el suyo y no se mezclan. */
export const LS = 'eco_' + JUEGO.id + '_';
/* La sesión del docente sí se comparte entre juegos y con el kart: misma clave, misma pestaña. */
export const SESSION_KEY = 'kart_docente_sesion';
export const LEVELS = ['1BGU', '2BGU', '3BGU'];
