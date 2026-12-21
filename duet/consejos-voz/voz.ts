import type { Consejo, Idioma } from './tipos.ts';

/**
 * La voz de cada consejo: la frase exacta que el Asesor dira cuando el
 * consejo sirva, en espanol y en ingles.
 *
 * La voz obedece las leyes de la casa: abre con mayuscula, no inventa
 * totales ni datos que el consejo no trae, cita su fuente verdadera y
 * se abstiene donde el libro no da. Por eso:
 * - Ninguna frase nombra una moneda: la salida cerrada de los consejos
 *   no la trae, y nombrarla seria inventarla. Las cifras van sin
 *   simbolo, con sus centavos cuando los hay y enteras cuando no.
 * - El duplicado de certeza sospecha se dice como parecer, nunca como
 *   hecho: la certeza del auditor manda en la frase.
 * - El duplicado cuya primera linea no nombra cuenta se dice sin
 *   cuenta: se nombra el cobro por su monto, su fecha y sus lineas.
 * - La categoria con el porcentaje en nulo se dice sin porcentaje.
 * - La meta vencida se dice sin dia: el consejo no trae la fecha
 *   limite, y la voz no la reconstruye.
 * - El saldo ya negativo sin compromisos se dice sin dia de cruce,
 *   porque no lo hay; con compromisos, las dos senales se dicen, cada
 *   una en su pregunta, como la lectura firmada las fijo.
 * - Las fechas se dicen en palabras, en el idioma de la frase.
 *
 * La voz no decide disparos: recibe el consejo ya disparado por la
 * pieza cerrada (duet/consejos) y lo dice. No lee el reloj y la misma
 * entrada da la misma frase.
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

/** La fecha en palabras, en el idioma de la frase. */
function fechaEnPalabras(fecha: string, idioma: Idioma): string {
  const anio = fecha.slice(0, 4);
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (idioma === 'es') return `${dia} de ${MESES_ES[mes - 1]} de ${anio}`;
  return `${MESES_EN[mes - 1]} ${dia}, ${anio}`;
}

/** La lista de lineas del duplicado, unida como se dice: «2 y 5», «2 and 5». */
function lineasEnPalabras(lineas: readonly number[], idioma: Idioma): string {
  const union = idioma === 'es' ? ' y ' : ' and ';
  if (lineas.length <= 2) return lineas.join(union);
  return `${lineas.slice(0, -1).join(', ')}${union}${lineas[lineas.length - 1]}`;
}

export function fraseConsejo(consejo: Consejo, idioma: Idioma): string {
  const es = idioma === 'es';
  switch (consejo.tipo) {
    case 'saldo_negativo': {
      const falta = cifra(-consejo.libre);
      const saldo = cifra(consejo.saldo);
      const comprometido = cifra(consejo.comprometido);
      if (consejo.yaNegativo && consejo.fechaCruce === null) {
        return es
          ? `En ${consejo.cuenta} tu saldo ya es negativo: está en ${saldo} y te faltan ${falta} para fin de mes.`
          : `In ${consejo.cuenta} your balance is already negative: it stands at ${saldo} and you are ${falta} short by month's end.`;
      }
      if (consejo.yaNegativo) {
        const fecha = fechaEnPalabras(consejo.fechaCruce as string, idioma);
        return es
          ? `En ${consejo.cuenta} tu saldo ya es negativo: está en ${saldo}, los compromisos suman ${comprometido} y te faltan ${falta}; el primer compromiso cae el ${fecha}.`
          : `In ${consejo.cuenta} your balance is already negative: it stands at ${saldo}, your commitments add up to ${comprometido}, and you are ${falta} short; the first commitment falls on ${fecha}.`;
      }
      const fecha = fechaEnPalabras(consejo.fechaCruce as string, idioma);
      return es
        ? `En ${consejo.cuenta} te faltan ${falta} para fin de mes: tu saldo es ${saldo}, los compromisos suman ${comprometido} y el cruce es el ${fecha}.`
        : `In ${consejo.cuenta} you are ${falta} short by month's end: your balance is ${saldo}, your commitments add up to ${comprometido}, and the crossing falls on ${fecha}.`;
    }
    case 'categoria_disparada': {
      const gastado = cifra(consejo.gastado);
      const tope = cifra(consejo.tope);
      if (consejo.porcentaje === null) {
        return es
          ? `${consejo.categoria} va pasada: gastaste ${gastado} y su tope es ${tope}.`
          : `${consejo.categoria} is over: you spent ${gastado} and its cap is ${tope}.`;
      }
      const exceso = cifra(consejo.exceso);
      const porcentaje = cifra(consejo.porcentaje);
      return es
        ? `${consejo.categoria} va pasada de su presupuesto: gastaste ${gastado} de un tope de ${tope}, ${exceso} por encima, el ${porcentaje} por ciento.`
        : `${consejo.categoria} is over its budget: you spent ${gastado} against a cap of ${tope}, ${exceso} over, ${porcentaje} percent.`;
    }
    case 'meta_atrasada': {
      const ahorrado = cifra(consejo.ahorrado);
      const objetivo = cifra(consejo.objetivo);
      const atraso = cifra(consejo.atraso);
      if (consejo.vencida) {
        return es
          ? `${consejo.nombre} ya venció y no se cumplió: llevas ${ahorrado} de ${objetivo} y te faltan ${atraso}.`
          : `${consejo.nombre} has already come due unmet: you have ${ahorrado} of ${objetivo} and you are ${atraso} short.`;
      }
      const esperado = cifra(consejo.esperado);
      const ritmo = cifra(consejo.ritmoDiario as number);
      const dias = consejo.diasRestantes;
      const diasTexto = es
        ? (dias === 1 ? '1 día' : `${dias} días`)
        : (dias === 1 ? '1 day' : `${dias} days`);
      return es
        ? `${consejo.nombre} va atrasada: llevas ${ahorrado} de ${objetivo} y a su ritmo hoy deberías llevar ${esperado}; te faltan ${atraso} y el ritmo que falta es ${ritmo} por día, con ${diasTexto} por delante.`
        : `${consejo.nombre} is behind: you have ${ahorrado} of ${objetivo} and at its pace you should have ${esperado} by today; you are ${atraso} short and the pace you are missing is ${ritmo} a day, with ${diasTexto} to go.`;
    }
    case 'cobro_duplicado': {
      const monto = cifra(consejo.monto);
      const fecha = fechaEnPalabras(consejo.fecha, idioma);
      const lineas = lineasEnPalabras(consejo.lineas, idioma);
      const enCuenta = consejo.cuenta !== '';
      if (consejo.certeza === 'hecho') {
        return es
          ? (enCuenta
            ? `Hay un cobro duplicado: ${monto} en ${consejo.cuenta} el ${fecha}, en las líneas ${lineas} del libro.`
            : `Hay un cobro duplicado: ${monto} el ${fecha}, en las líneas ${lineas} del libro.`)
          : (enCuenta
            ? `There is a duplicate charge: ${monto} in ${consejo.cuenta} on ${fecha}, on lines ${lineas} of the book.`
            : `There is a duplicate charge: ${monto} on ${fecha}, on lines ${lineas} of the book.`);
      }
      return es
        ? (enCuenta
          ? `Parece un cobro duplicado: ${monto} en ${consejo.cuenta} el ${fecha}, en las líneas ${lineas} del libro.`
          : `Parece un cobro duplicado: ${monto} el ${fecha}, en las líneas ${lineas} del libro.`)
        : (enCuenta
          ? `There seems to be a duplicate charge: ${monto} in ${consejo.cuenta} on ${fecha}, on lines ${lineas} of the book.`
          : `There seems to be a duplicate charge: ${monto} on ${fecha}, on lines ${lineas} of the book.`);
    }
    case 'tarjeta_cerca_del_corte': {
      const fecha = fechaEnPalabras(consejo.fechaCorte, idioma);
      const saldo = cifra(consejo.saldo);
      const dias = consejo.diasParaCorte;
      const cuando = es
        ? (dias === 0 ? 'hoy' : dias === 1 ? 'en 1 día' : `en ${dias} días`)
        : (dias === 0 ? 'today' : dias === 1 ? 'in 1 day' : `in ${dias} days`);
      return es
        ? `${consejo.cuenta} corta el ${fecha} (${cuando}) y su saldo es ${saldo}.`
        : `${consejo.cuenta} closes on ${fecha} (${cuando}) and its balance is ${saldo}.`;
    }
  }
}
