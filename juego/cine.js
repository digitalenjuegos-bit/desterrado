/* Videos de entrada y final (juego/cine/*.mp4, sin letras ni sonido). Se hacen con la carpeta cine/.
   La imagen va muda para que ningún celular la bloquee; el sonido sale por el mismo volumen del juego. Las letras son de la página: en vertical van debajo de la imagen.
   Si el video no llega a tiempo o el equipo pide menos movimiento, devuelve false y el juego cuenta la historia con tarjetas. */
import { pista } from './sonido.js';
export const LETRAS = {
  "intro": [
  [ 0.6, 6.9, "Valdeoro lo tenía todo: bosque, agua, grano y una moneda en la que se confiaba." ],
  [ 7.38, 11.82, "La gobernaba Auria, la civilización más poderosa del reino." ],
  [ 12.6, 18.96, "Un invierno los graneros amanecieron vacíos y la aldea, endeudada." ],
  [ 19.44, 22.68, "Auria buscó un culpable…" ],
  [ 22.92, 26.22, "…y señaló al más joven de los guerreros: Ilan." ],
  [ 27.3, 30.96, "Lo desterraron sin escucharlo." ],
  [ 31.68, 34.68, "Perdió su casa, y nadie salió a despedirlo." ],
  [ 35.16, 38.82, "Gritó hasta quedarse sin voz: él no había hecho nada." ],
  [ 39.36, 41.88, "Pero alguien arrancó las páginas del libro de cuentas…" ],
  [ 42.12, 46.02, "…y las repartió entre quienes se beneficiaron." ],
  [ 46.56, 50.16, "Le dolía todo. Aun así, se levantó." ],
  [ 50.88, 55.02, "Ilan vuelve por la verdad y por su honor." ]
  ],
  "final": [
  [ 4.2, 7.62, "El Regente de Auria cae, y suelta la última página." ],
  [ 8.16, 13.02, "El libro de cuentas está completo: ya se sabe quién administró mal lo de todos." ],
  [ 13.56, 17.82, "El camino del destierro es ahora el camino a casa." ],
  [ 18.6, 21.6, "Valdeoro lo espera en la plaza." ],
  [ 22.2, 26.22, "El destierro terminó." ],
  [ 26.88, 30.36, "La verdad se supo. Ilan recobró su honor y sabe cuánto vale." ]
  ]
};
const RUTA = q => new URL('./cine/' + q, import.meta.url).href, lista = {};
/* Empieza a bajar antes de que haga falta */
export function prepara(q) {
  if (lista[q]) return lista[q]; const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.disablePictureInPicture = true; v.preload = 'auto'; v.src = RUTA(q + '.mp4'); v.load();
  return lista[q] = { v, son: fetch(RUTA(q + '.mp3')).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null) };
}
let corta = null;
/* Cierra lo que se esté viendo (la sala terminó, se acabó la hora) */
export const cierraCine = () => { if (corta) corta(); };
export function proyecta(q, { quieto = false, detenido = () => false } = {}) {
  if (quieto) return Promise.resolve(false);
  return new Promise(fin => {
    const { v, son } = prepara(q), c = document.createElement('div'), s = document.createElement('p'), b = document.createElement('button'); let listo = false, sono = null, ult = -1, quietoDesde = performance.now(), T = 0;
    c.id = 'cine'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', q === 'intro' ? 'Video de entrada' : 'Video final'); b.type = 'button'; b.textContent = 'SALTAR ▸'; s.setAttribute('aria-live', 'polite'); c.append(v, s, b); document.body.append(c);
    const acaba = r => { if (listo) return; listo = true; corta = null; clearInterval(T); removeEventListener('keydown', tecla, true); if (sono) sono.para(); v.pause(); c.classList.add('sale'); setTimeout(() => { c.remove(); v.removeAttribute('src'); v.load(); delete lista[q]; }, 380); fin(r); };
    const tecla = e => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) acaba(true); } };
    corta = () => acaba(true); b.addEventListener('click', () => acaba(true)); addEventListener('keydown', tecla, true); v.addEventListener('ended', () => acaba(true)); v.addEventListener('error', () => acaba(false));
    son.then(d => d && !listo ? pista(d) : null).then(p => { if (!p) return; if (listo) p.para(); else sono = p; });
    v.currentTime = 0; const anda = () => v.play().catch(() => {}); anda();
    T = setInterval(() => {
      const t = v.currentTime, quieta = document.hidden || detenido(); if (quieta) { if (!v.paused) v.pause(); if (sono) sono.calla(); quietoDesde = performance.now(); return; } if (v.paused && !v.ended) anda();
      if (t !== ult) { ult = t; quietoDesde = performance.now(); if (sono) sono.sigue(t); } else { const e = performance.now() - quietoDesde; if (sono && e > 260) sono.calla(); if (e > 7000) return acaba(t > 1); }
      const l = LETRAS[q].find(x => t >= x[0] && t < x[1]), x = l ? l[2] : ''; if (s.textContent !== x) s.textContent = x; s.classList.toggle('ve', !!x);
    }, 80);
  });
}
