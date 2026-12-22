import type { ConsejoMetaSinMovimiento, Idioma } from './tipos.ts';

/**
 * La voz de la meta sin movimiento, bajo las mismas leyes que las
 * voces del parque: abre con mayuscula, no inventa totales ni datos
 * que el consejo no trae y cita su fuente exacta. Aqui la fuente es
 * la fecha del ultimo apartado, dicha con su dia; y cuando la meta
 * nunca recibio uno, la frase lo dice y cita el inicio, que es desde
 * donde el tramo se midio. Ninguna frase nombra una moneda: la
 * salida del lector no la trae a esta capa.
 */

const MESES_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** La cifra como la dice la casa: entera sin centavos colgando, con centavos a dos decimales, miles con coma. */
function cifra(valor: number): string {
  const signo = valor < 0 ? '-' : '';
  const absoluto = Math.abs(valor);
  const entero = Math.floor(absoluto);
  const centavos = Math.round((absoluto - entero) * 100);
  const enteroTexto = String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (centavos === 0) return `${signo}${enteroTexto}`;
  return `${signo}${enteroTexto}.${String(centavos).padStart(2, '0')}`;
}

function fechaEnPalabras(fecha: string, idioma: Idioma): string {
  const anio = fecha.slice(0, 4);
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (idioma === 'es') return `${dia} de ${MESES_ES[mes - 1]} de ${anio}`;
  return `${MESES_EN[mes - 1]} ${dia}, ${anio}`;
}

export function fraseMetaSinMovimiento(consejo: ConsejoMetaSinMovimiento, idioma: Idioma): string {
  const es = idioma === 'es';
  const ahorrado = cifra(consejo.ahorrado);
  const objetivo = cifra(consejo.objetivo);
  const dias = consejo.diasSinMovimiento;
  if (consejo.ultimoApartado !== null) {
    const fecha = fechaEnPalabras(consejo.ultimoApartado, idioma);
    const diasTexto = es ? (dias === 1 ? '1 día' : `${dias} días`) : (dias === 1 ? '1 day' : `${dias} days`);
    return es
      ? `${consejo.nombre} lleva ${diasTexto} sin movimiento: tu último apartado fue el ${fecha} y llevas ${ahorrado} de ${objetivo}.`
      : `${consejo.nombre} has gone ${diasTexto} without a movement: your last set-aside was on ${fecha} and you have ${ahorrado} of ${objetivo}.`;
  }
  const inicio = fechaEnPalabras(consejo.desde, idioma);
  const diasTexto = es ? (dias === 1 ? '1 día' : `${dias} días`) : (dias === 1 ? '1 day' : `${dias} days`);
  return es
    ? `${consejo.nombre} todavía no tiene apartados: empezó el ${inicio}, hace ${diasTexto}, y llevas ${ahorrado} de ${objetivo}.`
    : `${consejo.nombre} has no set-asides yet: it began on ${inicio}, ${diasTexto} ago, and you have ${ahorrado} of ${objetivo}.`;
}
