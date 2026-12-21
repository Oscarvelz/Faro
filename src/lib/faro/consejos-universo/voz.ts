import type { ConsejoUniverso, Idioma } from './tipos.ts';

/**
 * La voz del universo restante: la frase exacta de cada consejo de
 * esta pieza, en espanol y en ingles, bajo las mismas leyes que la
 * voz de los cinco: abre con mayuscula, no inventa totales ni datos
 * que el consejo no trae, cita su fuente verdadera y se abstiene
 * donde el libro no da. Por eso:
 * - Ninguna frase nombra una moneda: las salidas cerradas no la
 *   traen a esta capa, y nombrarla seria inventarla.
 * - La cuenta en dos monedas se dice como parecer, nunca como hecho:
 *   la certeza del auditor manda en la frase.
 * - La fecha invalida se cita tal como esta escrita en la linea,
 *   entre su forma cruda, porque decirla en palabras seria corregirla
 *   en silencio.
 * - El monto roto se dice sin monto cuando el consejo no lo trae.
 * - El programa vencido se dice sin nombre del pago: la proyeccion
 *   de la liquidez no lo trae, y la voz no lo inventa.
 * - La entrada programada se dice como programada: no promete saldo
 *   ni sube ningun libre en la frase.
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

/** Una fecha real del calendario con la forma AAAA-MM-DD. */
function esFechaReal(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

export function fraseConsejoUniverso(consejo: ConsejoUniverso, idioma: Idioma): string {
  const es = idioma === 'es';
  switch (consejo.tipo) {
    case 'categoria_cerca_del_tope': {
      const gastado = cifra(consejo.gastado);
      const tope = cifra(consejo.tope);
      if (consejo.restante > 0) {
        const restante = cifra(consejo.restante);
        return es
          ? `${consejo.categoria} está cerca de su tope: gastaste ${gastado} de ${tope} y te quedan ${restante}.`
          : `${consejo.categoria} is close to its cap: you spent ${gastado} of ${tope} and you have ${restante} left.`;
      }
      return es
        ? `${consejo.categoria} llegó a su tope: gastaste ${gastado} de ${tope}.`
        : `${consejo.categoria} has reached its cap: you spent ${gastado} of ${tope}.`;
    }
    case 'gasto_sin_presupuesto': {
      const gastado = cifra(consejo.gastado);
      return es
        ? `Estás gastando en ${consejo.categoria} sin presupuesto: llevas ${gastado}.`
        : `You are spending on ${consejo.categoria} with no budget: you are at ${gastado} so far.`;
    }
    case 'programa_vencido': {
      const monto = cifra(consejo.monto);
      const fecha = fechaEnPalabras(consejo.fecha, idioma);
      return es
        ? `Un pago programado de ${monto} en ${consejo.cuenta} venció el ${fecha} y sigue sin asentarse.`
        : `A scheduled payment of ${monto} in ${consejo.cuenta} came due on ${fecha} and is still unsettled.`;
    }
    case 'entrada_programada': {
      const monto = cifra(consejo.monto);
      const fecha = fechaEnPalabras(consejo.fecha, idioma);
      return es
        ? `El ${fecha} entra ${monto} a ${consejo.cuenta}: es una entrada programada.`
        : `On ${fecha}, ${monto} comes into ${consejo.cuenta}: it is a scheduled deposit.`;
    }
    case 'integridad_del_libro': {
      const linea = consejo.lineas[0];
      switch (consejo.clase) {
        case 'fecha_invalida':
          return es
            ? `Tu libro trae una línea con una fecha que no existe, la ${linea}: dice ${consejo.fecha}.`
            : `Your book has a line with a date that does not exist, line ${linea}: it says ${consejo.fecha}.`;
        case 'fecha_futura': {
          const fecha = consejo.fecha !== undefined && esFechaReal(consejo.fecha)
            ? fechaEnPalabras(consejo.fecha, idioma)
            : String(consejo.fecha ?? '');
          return es
            ? `Tu libro trae una línea con una fecha que aún no llega, la ${linea}: es del ${fecha}.`
            : `Your book has a line dated in the future, line ${linea}: it is dated ${fecha}.`;
        }
        case 'monto_roto':
          if (consejo.monto === undefined) {
            return es
              ? `Tu libro trae una línea con un monto que no se puede leer: la línea ${linea}.`
              : `Your book has a line with an amount that cannot be read: line ${linea}.`;
          }
          return es
            ? `Tu libro trae una línea con un monto que no se puede contar: la línea ${linea} dice ${cifra(consejo.monto)}.`
            : `Your book has a line with an amount that cannot be counted: line ${linea} says ${cifra(consejo.monto)}.`;
        case 'remesa_sin_direccion': {
          const monto = consejo.monto !== undefined ? cifra(consejo.monto) : '';
          const fecha = consejo.fecha !== undefined && esFechaReal(consejo.fecha) ? fechaEnPalabras(consejo.fecha, idioma) : '';
          return es
            ? `Tu libro trae una remesa que no dice si entró o salió: ${monto} el ${fecha}, en la línea ${linea}.`
            : `Your book has a remittance that does not say whether it came in or went out: ${monto} on ${fecha}, on line ${linea}.`;
        }
        case 'cuenta_en_dos_monedas':
          /* CURA DEL ASIENTO (Constructor, 2026-12-21,
           * declarada al Juez ❄️): la copia sellada
           * interpolaba la cuenta sin mirar si la línea
           * la nombra, y sin cuenta la frase servía la
           * palabra «undefined» (fila UF-09 del banco de
           * precisión v2). Sin cuenta, la frase nombra la
           * línea, como las demás clases de la
           * integridad, y no inventa ninguna. */
          if (consejo.cuenta === undefined) {
            return es
              ? `Parece que la línea ${linea} aparece en dos monedas: puede ser un error al escribirla.`
              : `It seems line ${linea} appears in two currencies: it may be a typing slip.`;
          }
          return es
            ? `Parece que ${consejo.cuenta} aparece en dos monedas: puede ser un error al escribirla.`
            : `It seems ${consejo.cuenta} appears in two currencies: it may be a typing slip.`;
        case 'prestamo_sin_nombre': {
          const monto = consejo.monto !== undefined ? cifra(consejo.monto) : '';
          const fecha = consejo.fecha !== undefined && esFechaReal(consejo.fecha) ? fechaEnPalabras(consejo.fecha, idioma) : '';
          return es
            ? `Tu libro trae un préstamo que no dice a quién: ${monto} el ${fecha}, en la línea ${linea}.`
            : `Your book has a loan that does not name who it is for: ${monto} on ${fecha}, on line ${linea}.`;
        }
      }
    }
    case 'meta_cumplida': {
      const ahorrado = cifra(consejo.ahorrado);
      const objetivo = cifra(consejo.objetivo);
      return es
        ? `Cumpliste ${consejo.nombre}: llevas ${ahorrado} de ${objetivo}.`
        : `You reached ${consejo.nombre}: you have ${ahorrado} of ${objetivo}.`;
    }
    case 'tarjeta_con_saldo_a_favor': {
      const aFavor = cifra(consejo.aFavor);
      return es
        ? `En ${consejo.cuenta} abonaste de más: ${aFavor} van a tu favor.`
        : `In ${consejo.cuenta} you overpaid: ${aFavor} stands in your favor.`;
    }
  }
}
