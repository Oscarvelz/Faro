import type { ConsejoDiferencia, Idioma } from './tipos.ts';

/**
 * La voz de la diferencia sin explicar, bajo las leyes de las voces
 * del parque con la diferencia que su forma declara: aqui cada
 * cifra viaja con su moneda al lado, porque la vista las trae, y la
 * ley de la cita exacta lo manda. El efecto se dice con su signo
 * leido como el modulo lo define: positivo, la posicion gano valor
 * por el movimiento de la tasa; negativo, lo perdio. La posicion
 * incompleta se declara en la frase, porque su efecto se midio
 * sobre lo que entro. Las fechas se dicen en palabras.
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

export function fraseDiferencia(consejo: ConsejoDiferencia, idioma: Idioma): string {
  const es = idioma === 'es';
  const monto = cifra(Math.abs(consejo.efecto));
  const saldo = cifra(consejo.saldoFinal);
  const desde = fechaEnPalabras(consejo.desde, idioma);
  const hasta = fechaEnPalabras(consejo.hasta, idioma);
  const gano = consejo.efecto > 0;
  const base = es
    ? (gano
      ? `En ${consejo.cuenta} hay una diferencia sin explicar: su posición en ${consejo.moneda} ganó ${monto} ${consejo.monedaReporte} por el movimiento de la tasa entre el ${desde} y el ${hasta}, y cierra en ${saldo} ${consejo.moneda}.`
      : `En ${consejo.cuenta} hay una diferencia sin explicar: su posición en ${consejo.moneda} perdió ${monto} ${consejo.monedaReporte} por el movimiento de la tasa entre el ${desde} y el ${hasta}, y cierra en ${saldo} ${consejo.moneda}.`)
    : (gano
      ? `In ${consejo.cuenta} there is an unexplained difference: its position in ${consejo.moneda} gained ${monto} ${consejo.monedaReporte} from the rate movement between ${desde} and ${hasta}, and it closes at ${saldo} ${consejo.moneda}.`
      : `In ${consejo.cuenta} there is an unexplained difference: its position in ${consejo.moneda} lost ${monto} ${consejo.monedaReporte} from the rate movement between ${desde} and ${hasta}, and it closes at ${saldo} ${consejo.moneda}.`);
  if (consejo.completa) return base;
  return es
    ? `${base} La posición quedó parcial: algún movimiento quedó fuera por una falta.`
    : `${base} The position came out partial: some movement was left out by a missing datum.`;
}
