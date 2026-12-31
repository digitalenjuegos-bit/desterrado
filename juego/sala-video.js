/* Pantalla del docente: mientras el video de entrada se proyecta en todos los equipos, dice cuánto falta y permite saltarlo para todos a la vez.
   El tiempo que se salta se descuenta de la duración de la partida: el reloj de arena queda igual que si el video hubiera terminado. */
import * as Store from '../base/store.js'; import { relojComun } from '../base/sala.js'; import { DURA, PREVIO } from './deuda.js';
let caja = null, b = null, sala = null, hora = null, hecho = '', n = 0, plan = null; const pon = (e, x) => { if (e.textContent !== x) e.textContent = x; };
function crear() {
  caja = document.createElement('div'); caja.className = 'ds-video'; caja.hidden = true; caja.innerHTML = '<p role="status"></p><button type="button" class="ev-btn amarillo">SALTAR VIDEO</button>'; b = caja.lastChild; document.querySelector('.sala-vivo').before(caja);
  b.addEventListener('click', async () => {
    const s = sala; if (!s || !hora) return; b.disabled = true; pon(b, 'SALTANDO…'); if (!plan || plan.id !== s.id) plan = { id: s.id, dura: s.dura };
    /* desde ahora queda el tiempo completo de la aventura. Primero la duración y luego el aviso, que también la lleva: ningún reloj da un salto */
    const d = plan.dura ? Math.floor(plan.dura - PREVIO + Math.max(0, (hora() - s.inicio) / 1000)) : 0;
    try { if (d) await Store.saveSalaCampo('dura', d); await Store.saveSalaCampo('video', 'no|' + d); hecho = s.id; if (sala && sala.id === s.id) { sala.video = 'no|' + d; if (d) sala.dura = d; } } catch (e) { pon(caja.firstChild, 'No se pudo saltar. Revisa el internet y toca otra vez.'); }
    b.disabled = false; pon(b, 'SALTAR VIDEO'); tic();
  });
  relojComun().then(h => { hora = h; }); setInterval(tic, 250);
}
function tic() {
  const t = sala && hora ? (hora() - sala.inicio) / 1000 : 0, ve = !!sala && !!hora && sala.estado === 'jugando' && sala.inicio > 0 && !sala.video.startsWith('no') && hecho !== sala.id && t < DURA.intro; caja.hidden = !ve; if (!ve || b.disabled) return;
  const q = Math.ceil(DURA.intro - t); pon(caja.firstChild, t < 0 ? 'El video de entrada saldrá en todas las pantallas en ' + Math.ceil(-t) + '…' : 'Video de entrada en ' + (n === 1 ? 'la pantalla de 1 guerrero' : 'las pantallas de ' + n + ' guerreros') + ' · termina en ' + Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0'));
}
export function videoSala(js, s) { if (!document.querySelector('.sala-vivo')) return; if (!caja) crear(); sala = s; n = js.filter(j => j.activo).length; tic(); }
export function apagaVideo() { sala = null; if (caja) caja.hidden = true; }
