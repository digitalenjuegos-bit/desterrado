/* Deuda común de la sala. dx = lo que pagó cada quien; dy = 1000 × deuda por persona + daño al Regente (0 a 100) */
export const deudaPropia = (regiones, N) => 210 * regiones + 12 * N;
let cuota = 0; export const fijarCuota = n => { cuota = n; };
export const deudaDe = js => { const L = js.filter(j => j.activo || j.dx > 0), c = cuota || Math.max(0, ...L.map(j => Math.floor((j.dy || 0) / 1000))); return { total: c * L.length, pagado: L.reduce((n, j) => n + (j.dx || 0), 0) }; };
/* Lo que duran los videos (juego/cine) */
export const DURA = { intro: 62.4, final: 38 }, PREVIO = Math.ceil(DURA.intro);   /* PREVIO: lo que la sala reserva para el video de entrada */
/* Reloj de arena, en segundos: lo que elija el docente o, en automático, según lo largo de la aventura. Nunca pasa de 40 min: la clase se cierra a los 45 */
export const segundos = (a = {}, n = 0) => { a = a || {}; const m = Number(a.tiempo), corto = a.camino === 'corto', tres = String(a.regiones) === '3'; return 60 * (m >= 5 ? Math.min(40, m) : Math.min(40, (tres ? (corto ? 9 : 16) : corto ? 15 : 27) + Math.ceil(n * 0.6))); };
/* Lo que cuenta en el ranking y el podio. Nunca toca la nota */
export const CAIDA = 20, aporteDe = st => Math.max(0, st.pagado + st.honor - CAIDA * st.caidas);
/* La sala ordena por un solo número: aquí van juntos el aporte y los desempates (menos caídas, más jefes, respuesta más rápida) */
export const empaca = ({ aporte, caidas, jefes, seg }) => aporte * 1e6 + (99 - Math.min(99, caidas)) * 1e4 + Math.min(9, jefes) * 1e3 + (999 - Math.max(0, Math.min(999, Math.round(seg))));
export const aporteEn = p => Math.floor((+p || 0) / 1e6), caidasEn = p => 99 - Math.floor((+p || 0) % 1e6 / 1e4), jefesEn = p => Math.floor((+p || 0) % 1e4 / 1e3);
/* Mundo que comparte toda la sala */
export const semillaDe = id => { let h = 7; for (const x of String(id)) h = (h * 31 + x.charCodeAt(0)) >>> 0; return 1 + h % 99999; };
export const planoDe = regiones => +regiones === 3 ? [0, 2, 4] : [0, 1, 2, 3, 4], repartoDe = (N, n) => Array.from({ length: n }, (_, i) => Math.floor(N / n) + (i < N % n ? 1 : 0));
