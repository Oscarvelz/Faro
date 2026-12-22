import type { ConsejoProgramaSinSaldo, Idioma } from './tipos.ts';

/**
 * La voz del programa que viene sin saldo, bajo las leyes de las
 * voces del parque: abre con mayuscula, no inventa totales ni datos
 * que el consejo no trae y cita su fuente verdadera. El veredicto
 * es del calculo y la frase lo dice contra el libre que lo
 * sostiene, con cada cifra y su moneda nombrada, porque la vista
 * las trae. La clase viaja tal como el libro la nombra: es un
 * nombre del libro, no una palabra de la voz, y en ingles viaja
 * igual, como viajan los nombres. Las fechas se dicen en palabras.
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

export function fraseProgramaSinSaldo(consejo: ConsejoProgramaSinSaldo, idioma: Idioma): string {
  const es = idioma === 'es';
  const monto = cifra(consejo.monto);
  const libre = cifra(consejo.libre);
  const fecha = fechaEnPalabras(consejo.fecha, idioma);
  return es
    ? `${consejo.nombre} viene sin saldo que lo cubra: son ${monto} ${consejo.moneda} de ${consejo.clase} el ${fecha}, y el libre de hoy es ${libre} ${consejo.moneda}.`
    : `${consejo.nombre} comes with no balance to cover it: it is ${monto} ${consejo.moneda} of ${consejo.clase} on ${fecha}, and today's free balance is ${libre} ${consejo.moneda}.`;
}
