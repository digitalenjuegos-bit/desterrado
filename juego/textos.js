/* Toda la historia y los letreros. La economía de cada región va en `idea`, la página del libro y las dos obras. */
export const INTRO = [
  ['EL DESTIERRO', 'La aldea de Valdeoro lo tenía todo: bosque, agua, grano y una moneda en la que se confiaba. La gobernaba Auria, la civilización más poderosa del reino.'],
  ['LA ACUSACIÓN', 'Un invierno, los graneros aparecieron vacíos y la aldea amaneció endeudada. Auria buscó un culpable y señaló al más joven de los guerreros: Ilan.'],
  ['EL LIBRO DE CUENTAS', 'Lo desterraron sin escucharlo. Pero la verdad está escrita: alguien arrancó las páginas del libro de cuentas de la aldea y las repartió entre quienes se beneficiaron.'],
  ['EL REGRESO', 'Ilan vuelve con su espada. Quiere recuperar las páginas, pagar la deuda y demostrar quién administró mal los recursos de todos.']
];
export const REGIONES = [
  { nombre: 'Bosque de los Tocones', idea: 'Un recurso de todos, sin reglas, se agota.', jefe: 'El Capataz de la Tala', truco: 'Salta la sierra a la ida y a la vuelta. Si embiste y choca, queda mareado: ¡golpéalo!',
    aldeano: 'Cada familia cortaba un poco más que la otra. Nadie sembraba, porque el árbol nuevo lo cortaría cualquiera.',
    siente: ['dolor', '«Yo crecí entre estos árboles. Duele verlos así… y más me duele que me culparan.»'],
    pagina: 'El consejo permitió talar sin límite. A cada quien le convenía cortar más, y el costo lo pagó toda la aldea: es la tragedia de los recursos de uso común.',
    obras: [['vivero', 'Vivero comunal', 'Sembrar y poner límites a la tala. El bosque tarda en volver, pero vuelve.', 'Un corazón más'], ['aserradero', 'Aserradero', 'Aprovechar mejor la madera que queda y producir más con ella.', 'Tu espada golpea más fuerte']] },
  { nombre: 'Campos de la Acequia Seca', idea: 'Cuando algo escasea, unos lo reparten y otros lo esconden.', jefe: 'El Acaparador', truco: 'Lanza sacos que rebotan. Cuando salte, aléjate de su sombra y salta la onda del suelo.',
    aldeano: 'Grano sí hubo. Lo guardaron bajo llave para venderlo cuando el hambre subiera el precio.',
    siente: ['rabia', '«¡Mi gente pasó hambre con el granero lleno! Tengo rabia, pero la voy a usar para seguir.»'],
    pagina: 'El grano no faltó: lo retuvieron. Al reducir la oferta, el precio subió y ganaron quienes tenían las llaves del granero.',
    obras: [['acequia', 'Acequia nueva', 'Llevar agua a los campos para aumentar la producción de cada año.', 'Los altares te curan por completo'], ['granero', 'Granero público', 'Guardar reservas en los años buenos para los años malos.', 'Los enemigos sueltan más corazones']] },
  { nombre: 'Minas de la Ceca', idea: 'Más monedas con los mismos bienes: cada moneda compra menos.', jefe: 'El Maestro Acuñador', truco: 'Cada vez caen más monedas gigantes: muévete de las sombras. Salta la onda de su mazo.',
    aldeano: 'Ayer un pan costaba dos monedas. Hoy cuesta seis, y es el mismo pan.',
    siente: ['cansado', '«Estoy cansado. A veces pienso en rendirme. Descanso un momento y doy un paso más.»'],
    pagina: 'Para tapar los gastos acuñaron moneda sin parar. Había más dinero, pero no más pan: los precios subieron y los ahorros perdieron valor.',
    obras: [['ceca', 'Ceca honesta', 'Acuñar solo lo que la producción respalda, para que la moneda conserve su valor.', 'Tus monedas pagan más deuda'], ['herreria', 'Herrería', 'Invertir el metal en herramientas para producir más.', 'Un golpe de honor más']] },
  { nombre: 'Barrio de las Deudas', idea: 'Pedir prestado para invertir ayuda; para gastar, encadena.', jefe: 'El Prestamista', truco: 'Las deudas te siguen y crecen con el tiempo: córtalas pronto con la espada y se vuelven contra él.',
    aldeano: 'Pedimos un préstamo para pagar el préstamo anterior. Ahora trabajamos solo para los intereses.',
    siente: ['firme', '«Caí muchas veces en este camino. Cada vez que me levanto, me da menos miedo.»'],
    pagina: 'Tomaron préstamos para fiestas y palacios, no para producir. Los intereses crecieron más rápido que los ingresos de la aldea.',
    obras: [['caja', 'Caja comunal', 'Ahorrar entre todos para prestarse a un interés justo.', 'Una segunda oportunidad en cada región'], ['escuela', 'Escuela', 'Invertir en capital humano: saber más para producir más.', 'Esquivas más seguido']] },
  { nombre: 'Ciudadela de Auria', idea: 'Administrar es elegir, y rendir cuentas de lo elegido.', jefe: 'El Regente de Auria', truco: 'Usa los golpes de todos los demás jefes. Observa el aviso, esquiva y responde.',
    aldeano: 'El Regente firmó cada permiso, cada moneda y cada préstamo. A ti te culpó porque preguntabas por las cuentas.',
    siente: ['orgullo', '«La verdad salió a la luz. Nunca dejé de defenderla, y hoy sé cuánto valgo.»'],
    pagina: 'La última página lleva la firma del Regente. Bosque, grano, moneda y deuda: cada decisión benefició a unos pocos y nadie rindió cuentas. Ilan es inocente.', obras: null }
];
export const FINALES = [
  [0.9, 'UNA ALDEA LIBRE', 'Con la deuda pagada y las cuentas a la vista, Valdeoro vuelve a decidir su futuro. Auria retira el destierro en la plaza, delante de todos, e Ilan recupera su lugar.'],
  [0.5, 'UNA ALDEA QUE SE LEVANTA', 'Queda deuda, pero ya no crece: hay un plan de pagos y un libro de cuentas abierto. Ilan recupera su honor y ahora cuida las cuentas de todos.'],
  [0, 'EL HONOR RECUPERADO', 'Ilan demostró la verdad y vuelve a casa. La deuda todavía pesa: la aldea tendrá que elegir con cuidado en qué usa sus recursos escasos.']
];
export const AVISOS = {
  llave: 'Tienes la llave. Busca el cofre más adelante.', cofre: '¡Tesoro recuperado! La deuda de la aldea baja.', porton: 'El portón se abre unos segundos. ¡Corre!',
  cerco: '¡Emboscada! Vence a todos para abrir el paso.', libre: '¡Paso libre!',
  color: 'El color regresa: cada acierto devuelve vida a este lugar.',
  suelto: '¡Se soltó y va a responder! Esquiva, o frénalo con la barrida (abajo + espada).', escudo: 'Su escudo detiene los golpes de frente. Pásale por debajo con la barrida (abajo + espada) o usa el tercer tajo seguido.', respiro: 'La caja comunal te da una segunda oportunidad.', deuda: '¡Devolviste la deuda a tiempo!',
  losas: 'Enciende las tres losas a la vez: se apagan en segundos. En grupo, repártanse.', resuelto: '¡Puzle resuelto! Se abre la compuerta.', orden: 'Ese no era el orden. Mira otra vez la placa.', heraldo: 'El estandarte los protege. Vence primero al heraldo.',
  reune: 'Te unes a la pelea de tu grupo.', espera: 'El jefe aguarda: espera a tu grupo unos segundos.'
};
/* Lo que se dice Ilan al caer: reconocer el golpe y volver a levantarse */
export const ANIMO = ['«Me dolió. Respiro… y arriba.»', '«Otra vez en el suelo. Otra vez de pie.»', '«¿Qué falló? Ahora lo hago distinto.»', '«Tengo rabia, pero no me rindo.»', '«Mi aldea me espera. Sigo.»'];
