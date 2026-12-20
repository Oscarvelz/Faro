// Módulo de horizonte del libro de Faro (forma H1): la fecha en que el dinero de una cuenta se acaba si sigue saliendo
// a su ritmo de los últimos 30 días. Calcula y declara: nunca asienta, nunca borra, nunca modifica la entrada, nunca
// enruta, nunca lee el reloj, nunca inventa una fecha, una ventana ni una tasa; lo que falta se nombra.
// Autocontenido: no importa nada de los módulos hermanos (lo copiado está declarado en el LEEME).

import { diferenciaDias, fechaISO, sumarDias } from './fechas.ts';
import {
  type LineaLeida,
  TIPOS_POR_DIRECCION,
  clave,
  cuentasDelLibro,
  deCuenta,
  leerLibro,
  monedaObjetivo,
  redondear,
  signoEnCuenta,
  sumar,
  sumarConSigno,
} from './libro.ts';
import { DIAS_UNIDAD, VENTANA_DIAS, mesesCompletos, ventanaDelRitmo } from './ritmo.ts';
import {
  DINERO_SIN_CUENTA,
  RE_CIFRA_FUTURA,
  RE_FIN,
  RE_FUTURO,
  RE_PROYECCION,
  RE_TARJETA,
  contienePalabra,
  esSupuesto,
  leerIdioma,
  leerMonedaFrase,
  normalizar,
  palabrasDeCuenta,
} from './texto.ts';
import type { Dinero, Faltante, Idioma, Linea, Opciones, Resultado, Ritmo } from './tipos.ts';

export type * from './tipos.ts';

/** Moneda con separador de miles y dos decimales: «1,500.00 USD». (Copia de duet/derivadas/comun.ts.) */
export function fmt(d: Dinero): string {
  const [ent, dec] = Math.abs(d.monto).toFixed(2).split('.');
  return `${d.monto < 0 ? '-' : ''}${ent.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec} ${d.moneda}`;
}

/** Tipos que hacen tarjeta: una cuenta cuyas líneas son todas de estos tipos es una tarjeta. */
const TIPOS_TARJETA = new Set(['deuda', 'compra_credito', 'compra_a_credito', 'abono']);

/** ¿La cuenta es una tarjeta? Por su nombre (tarjeta, card, visa, mastercard, amex, crédito) o porque todas sus líneas son de tarjeta. */
export function esTarjeta(cuenta: string, lineas: readonly LineaLeida[]): boolean {
  if (RE_TARJETA.test(normalizar(cuenta))) return true;
  const propias = lineas.filter((l) => clave(l.cuenta) === clave(cuenta));
  return propias.length > 0 && propias.every((l) => TIPOS_TARJETA.has(l.tipo));
}

type Lectura = { cuenta: string; por: 'frase' | 'unica_del_libro' } | { faltante: Faltante };

/** Resuelve la cuenta de la frase contra el libro. */
function resolverCuenta(
  palabras: readonly string[],
  lineas: readonly LineaLeida[],
  t: (es: string, en: string) => string,
): Lectura {
  const cuentas = cuentasDelLibro(lineas);
  const casan = new Map<string, number>();
  for (const c of cuentas) {
    const k = clave(c);
    const n = palabras.filter((w) => contienePalabra(k, w)).length;
    if (n > 0) casan.set(c, n);
  }
  if (casan.size === 1) return { cuenta: [...casan.keys()][0], por: 'frase' };
  if (casan.size > 1) {
    const max = Math.max(...casan.values());
    const mejores = [...casan.entries()].filter(([, n]) => n === max).map(([c]) => c);
    if (mejores.length === 1) return { cuenta: mejores[0], por: 'frase' };
    return {
      faltante: {
        dato: 'cuenta',
        detalle: t(
          `La frase casa con varias cuentas del libro: ${mejores.join(', ')}. Falta decir cuál.`,
          `The sentence matches several accounts in the book: ${mejores.join(', ')}. Which one is missing.`,
        ),
      },
    };
  }
  const nombradas = palabras.filter((w) => !DINERO_SIN_CUENTA.has(w));
  if (nombradas.length > 0) {
    return {
      faltante: {
        dato: 'cuenta',
        detalle: t(
          `«${nombradas.join(' ')}» no está en el libro como cuenta: no hay líneas suyas hasta hoy.`,
          `"${nombradas.join(' ')}" is not in the book as an account: it has no lines up to today.`,
        ),
      },
    };
  }
  // La frase no nombra cuenta («el sueldo», «mi dinero»): juicio declarado en el LEEME.
  const deDinero = cuentas.filter((c) => !esTarjeta(c, lineas));
  if (deDinero.length === 1) return { cuenta: deDinero[0], por: 'unica_del_libro' };
  return {
    faltante: {
      dato: 'cuenta',
      detalle:
        deDinero.length === 0
          ? t('La frase no nombra una cuenta y el libro no trae cuentas de dinero.', 'The sentence names no account and the book has no money accounts.')
          : t(
            `La frase no nombra una cuenta y el libro trae ${deDinero.length} cuentas de dinero: ${deDinero.join(', ')}. Falta decir cuál.`,
            `The sentence names no account and the book has ${deDinero.length} money accounts: ${deDinero.join(', ')}. Which one is missing.`,
          ),
    },
  };
}

/**
 * Responde la pregunta de horizonte sobre el libro.
 * @param libro    Las líneas del libro (no se modifican).
 * @param pregunta La frase de la persona, en español o inglés, con o sin signos.
 * @param opciones `hoy` ('AAAA-MM-DD', obligatorio) y `tasas` dadas.
 */
export function responderHorizonte(libro: readonly Linea[], pregunta: string, opciones: Opciones): Resultado {
  if (!Array.isArray(libro)) throw new TypeError('libro debe ser una lista de líneas');
  if (typeof pregunta !== 'string') throw new TypeError('pregunta debe ser texto');
  const hoy = typeof opciones?.hoy === 'string' && opciones.hoy.length === 10 ? fechaISO(opciones.hoy) : null;
  if (!hoy) throw new TypeError("opciones.hoy debe ser una fecha 'AAAA-MM-DD'");

  const n = normalizar(pregunta);
  const idioma: Idioma = leerIdioma(n);
  const t = (es: string, en: string): string => (idioma === 'es' ? es : en);

  // 1. El supuesto sale primero: con él la pregunta no es «a su ritmo».
  if (esSupuesto(n)) {
    return {
      estado: 'no_reconocida',
      idioma,
      razon: 'supuesto',
      motivo: t(
        'La frase trae un supuesto («si hubiera…», «si gasto…», «what if…»): el horizonte solo responde al ritmo que la cuenta trae.',
        'The sentence carries a supposition ("if I had…", "if I spend…", "what if…"): the horizon only answers at the rate the account already has.',
      ),
    };
  }

  // 2. La marca que manda: la pregunta por el fin del saldo. Sin ella, la frase no es de este módulo.
  const mFin = RE_FIN.exec(n);
  if (!mFin) {
    const d4 = RE_PROYECCION.test(n) || RE_FUTURO.test(n) || RE_CIFRA_FUTURA.test(n);
    return {
      estado: 'no_reconocida',
      idioma,
      razon: d4 ? 'proyeccion_d4' : 'sin_marca',
      motivo: d4
        ? t(
          'La frase pide una cifra a una fecha («¿cuánto tendré…?», «a este ritmo, ¿cuánto…?»): es la D4 de las derivadas. El horizonte da la fecha en que una cifra se acaba.',
          'The sentence asks for a figure at a date ("how much will I have…?", "at this rate, how much…?"): that is D4 of the derived figures. The horizon gives the date a figure runs out.',
        )
        : t(
          'La frase no pregunta por el fin del saldo («cuándo se acaba», «para cuánto alcanza», «hasta cuándo», «how long will it last», «when does it run out»).',
          'The sentence does not ask when the balance ends ("cuándo se acaba", "para cuánto alcanza", "hasta cuándo", "how long will it last", "when does it run out").',
        ),
    };
  }

  const mRitmo = RE_PROYECCION.exec(n);
  const mf = leerMonedaFrase(n);
  // La marca del fin no se quita entera: en inglés abraza la cuenta («how long will the money in my Chase account last»);
  // sus palabras ya son vacías. Se quitan la marca de ritmo y la moneda pedida.
  const palabras = palabrasDeCuenta(n, [mRitmo?.[0] ?? '', mf?.texto ?? '']);
  const supuesto: Record<string, string | number> = { hoy };
  if (palabras.length) supuesto.palabras = palabras.join(' ');
  if (mf) supuesto.moneda_pedida = mf.moneda;

  const motivoTarjeta = (quien: string): Resultado => ({
    estado: 'no_reconocida',
    idioma,
    razon: 'tarjeta',
    motivo: t(
      `${quien} es una tarjeta: lo que trae es deuda y compras a crédito, que no son saldo de una cuenta de dinero, y no hay saldo que se acabe. Se declara fuera de este módulo.`,
      `${quien} is a card: what it holds is debt and credit purchases, which are not the balance of a money account, so there is no balance to run out. Declared outside this module.`,
    ),
  });

  // 3. Una tarjeta nombrada en la frase sale antes de buscarla.
  if (RE_TARJETA.test(palabras.join(' '))) return motivoTarjeta(t(`«${palabras.join(' ')}»`, `"${palabras.join(' ')}"`));

  const leido = leerLibro(libro);
  const hastaHoy = leido.lineas.filter((l) => l.fecha <= hoy);
  const futuras = leido.lineas.length - hastaHoy.length;

  // 4. La cuenta.
  const lc = resolverCuenta(palabras, hastaHoy, t);
  if ('faltante' in lc) return falta(idioma, t, [lc.faltante], supuesto);
  const cuenta = lc.cuenta;
  supuesto.cuenta = cuenta;
  if (esTarjeta(cuenta, hastaHoy)) return motivoTarjeta(cuenta);

  // 5. El signo de cada línea; las de tipo sin signo dicho se nombran; las de deuda o compra a crédito no entran.
  const k = clave(cuenta);
  const propias = deCuenta(hastaHoy, cuenta);
  const faltantes: Faltante[] = [];
  const sinSigno = propias.filter((l) => signoEnCuenta(l, k) === null);
  const fuera = propias.filter((l) => signoEnCuenta(l, k) === 'fuera');
  const cuentan = propias.filter((l) => {
    const s = signoEnCuenta(l, k);
    return s === 1 || s === -1;
  });
  const signo = (l: LineaLeida): 1 | -1 => signoEnCuenta(l, k) as 1 | -1;
  if (sinSigno.length) {
    // TOQUE de signos: préstamo, remesa y mover sin dirección se nombran citando la ley; otro tipo, como antes.
    const porDir = sinSigno.filter((l) => TIPOS_POR_DIRECCION.has(l.tipo));
    const otros = sinSigno.filter((l) => !TIPOS_POR_DIRECCION.has(l.tipo));
    const lista = (ls: readonly LineaLeida[]) => [...new Set(ls.map((l) => l.tipo || '(sin tipo)'))].join(', ');
    const partes: string[] = [];
    if (porDir.length) {
      partes.push(t(
        `La cuenta ${cuenta} trae ${porDir.length} línea(s) de tipo ${lista(porDir)} sin palabra de dirección: la dirección no se adivina (ley de la casa, 19 dic: el préstamo, la remesa y el mover firman por dirección leída de la propia línea; el mover, por su campo «hacia» o por una marca de dirección).`,
        `The account ${cuenta} has ${porDir.length} line(s) of type ${lista(porDir)} with no direction word: the direction is not guessed (house law, Dec 19: loans, remittances and moves sign by the direction read from the line itself; a move, by its «hacia» field or a direction mark).`,
      ));
    }
    if (otros.length) {
      partes.push(t(
        `La cuenta ${cuenta} trae ${otros.length} línea(s) de tipo ${lista(otros)}, y la casa no ha dicho si suman o restan al saldo.`,
        `The account ${cuenta} has ${otros.length} line(s) of type ${lista(otros)}, and the house has not said whether they add to or subtract from the balance.`,
      ));
    }
    faltantes.push({ dato: 'signo', detalle: partes.join(' ') });
  }

  // 6. La moneda y el saldo a hoy.
  const mo = monedaObjetivo(cuentan, mf?.moneda ?? null);
  const moneda = mo?.moneda ?? cuentan[0]?.moneda ?? 'USD';
  const s = sumarConSigno(cuentan, signo, moneda, opciones.tasas);
  if (s.total === null) {
    faltantes.push({
      dato: 'tasa',
      detalle: t(
        `La cuenta ${cuenta} trae líneas en otra moneda y se suma en ${moneda}: falta la tasa ${s.sinTasa.join(', ')} (no se invierte ni se encadena otra).`,
        `The account ${cuenta} has lines in another currency and is summed in ${moneda}: missing the ${s.sinTasa.join(', ')} rate (no other rate is inverted or chained).`,
      ),
    });
  }
  if (faltantes.length) return falta(idioma, t, faltantes, supuesto);

  const saldo: Dinero = { monto: s.total as number, moneda };
  const pasos: string[] = [
    t(
      `Saldo a hoy (${hoy}) de ${cuenta}: ${cuentan.length} línea(s) con su signo = ${fmt(saldo)}.`,
      `Balance today (${hoy}) of ${cuenta}: ${cuentan.length} line(s) with their sign = ${fmt(saldo)}.`,
    ),
  ];
  const declaraciones: string[] = [
    t(
      'Saldo según el libro = suma con signo de las líneas de la cuenta hasta hoy (ley de signos de la casa, 19 dic): ingreso, ahorro, venta, remesa recibida, préstamo recibido y mover de entrada suman; gasto, abono, remesa enviada, préstamo dado y mover de salida restan; préstamo, remesa y mover firman por la dirección de la propia línea. El libro no trae saldo de apertura: se supone que la cuenta empezó en cero.',
      'Balance per the book = signed sum of the account lines up to today (house sign law, Dec 19): ingreso, ahorro, venta, received remittance, received loan and incoming move add; gasto, abono, sent remittance, given loan and outgoing move subtract; loans, remittances and moves sign by the direction of the line itself. The book has no opening balance: the account is assumed to start at zero.',
    ),
  ];
  if (lc.por === 'unica_del_libro') {
    declaraciones.push(t(
      `La frase no nombra una cuenta; el libro trae una sola cuenta de dinero, ${cuenta}, y se toma esa.`,
      `The sentence names no account; the book has a single money account, ${cuenta}, and that one is taken.`,
    ));
  }
  if (fuera.length) {
    declaraciones.push(t(
      `${fuera.length} línea(s) de deuda o compra a crédito de ${cuenta} no entran: no son saldo de una cuenta de dinero.`,
      `${fuera.length} debt or credit-purchase line(s) of ${cuenta} are left out: they are not the balance of a money account.`,
    ));
  }
  if (futuras > 0) {
    declaraciones.push(t(
      `${futuras} línea(s) del libro con fecha después de hoy no entran en ninguna cifra.`,
      `${futuras} line(s) in the book dated after today are left out of every figure.`,
    ));
  }
  if (leido.descartadas > 0) {
    declaraciones.push(t(
      `${leido.descartadas} línea(s) del libro no se pudieron leer (fecha, monto o moneda inválidos) y no entran.`,
      `${leido.descartadas} line(s) in the book could not be read (invalid date, amount or currency) and are left out.`,
    ));
  }
  const otras = [...new Set(cuentan.map((l) => l.moneda).filter((m) => m !== moneda))];
  if (mo?.porque === 'frase') declaraciones.push(t(`Las cifras van en ${moneda}, la moneda que pide la frase.`, `Figures are in ${moneda}, the currency the sentence asks for.`));
  else if (mo?.porque === 'mayoritaria') declaraciones.push(t(`La cuenta trae varias monedas; se suma en ${moneda}, la de más líneas.`, `The account has several currencies; it is summed in ${moneda}, the one with most lines.`));
  if (otras.length) {
    declaraciones.push(t(
      `Se convirtió ${otras.join(', ')} a ${moneda} solo con las tasas dadas, sin invertir ni encadenar.`,
      `${otras.join(', ')} was converted to ${moneda} only with the given rates, never inverted or chained.`,
    ));
  }

  const base = { forma: 'horizonte' as const, idioma, cuenta, cuentaPor: lc.por, saldo, lineasSaldo: cuentan.length, supuesto };

  // 7. El saldo ya en cero o debajo: se declara tal cual, sin proyectar.
  if (saldo.monto <= 0) {
    const resumen = saldo.monto === 0
      ? t(`El dinero de ${cuenta} ya está en cero a hoy, con estas líneas: no hay fecha que proyectar.`, `The money in ${cuenta} is already at zero today, with these lines: there is no date to project.`)
      : t(`El dinero de ${cuenta} ya está bajo cero a hoy (${fmt(saldo)}), con estas líneas: no hay fecha que proyectar.`, `The money in ${cuenta} is already below zero today (${fmt(saldo)}), with these lines: there is no date to project.`);
    return { estado: 'calculado', veredicto: 'ya_en_cero', ...base, pasos, declaraciones, resumen };
  }

  // 8. El ritmo: el neto de salida de los últimos 30 días corridos, hoy dentro.
  const ventana = ventanaDelRitmo(hoy);
  const enVentana = cuentan.filter((l) => l.fecha >= ventana.desde && l.fecha <= ventana.hasta);
  supuesto.ventana = `${ventana.desde}…${ventana.hasta}`;
  if (enVentana.length === 0) {
    return falta(idioma, t, [{
      dato: 'ritmo',
      detalle: t(
        `La cuenta ${cuenta} no tiene ningún movimiento en los últimos ${VENTANA_DIAS} días (${ventana.desde} al ${ventana.hasta}): no hay ritmo, y no se mide con otra ventana.`,
        `The account ${cuenta} has no movement in the last ${VENTANA_DIAS} days (${ventana.desde} to ${ventana.hasta}): there is no rate, and no other window is used.`,
      ),
    }], supuesto);
  }
  const ent = sumar(enVentana.filter((l) => signo(l) === 1), moneda, opciones.tasas).total as number;
  const sal = sumar(enVentana.filter((l) => signo(l) === -1), moneda, opciones.tasas).total as number;
  const neto = redondear(sal - ent);
  const diarioExacto = neto / VENTANA_DIAS;
  const ritmo: Ritmo = {
    ventana,
    entradas: { monto: ent, moneda },
    salidas: { monto: sal, moneda },
    neto: { monto: neto, moneda },
    diario: { monto: redondear(diarioExacto), moneda },
    lineas: enVentana.length,
  };
  pasos.push(t(
    `Ventana ${ventana.desde} al ${ventana.hasta} (${VENTANA_DIAS} días, hoy dentro): ${enVentana.length} línea(s); salidas ${fmt(ritmo.salidas)} − entradas ${fmt(ritmo.entradas)} = neto de salida ${fmt(ritmo.neto)}.`,
    `Window ${ventana.desde} to ${ventana.hasta} (${VENTANA_DIAS} days, today included): ${enVentana.length} line(s); outflows ${fmt(ritmo.salidas)} − inflows ${fmt(ritmo.entradas)} = net outflow ${fmt(ritmo.neto)}.`,
  ));
  pasos.push(t(
    `Ritmo neto diario = ${fmt(ritmo.neto)} ÷ ${VENTANA_DIAS} = ${fmt(ritmo.diario)} al día.`,
    `Daily net rate = ${fmt(ritmo.neto)} ÷ ${VENTANA_DIAS} = ${fmt(ritmo.diario)} a day.`,
  ));
  declaraciones.push(t(
    `Ventana del ritmo: los ${VENTANA_DIAS} días corridos hasta hoy, del ${ventana.desde} al ${ventana.hasta}, los dos extremos dentro (nota de la casa, 19 dic).`,
    `Rate window: the ${VENTANA_DIAS} calendar days up to today, ${ventana.desde} to ${ventana.hasta}, both ends included (house note, Dec 19).`,
  ));
  declaraciones.push(t(
    `División por días (ley del ritmo de la casa, 19 dic): ritmo diario = neto ÷ ${VENTANA_DIAS} días × ${DIAS_UNIDAD.dia} día. La división por meses solo da ritmos mensuales y anuales, que esta forma no entrega.`,
    `Division by days (house rate law, Dec 19): daily rate = net ÷ ${VENTANA_DIAS} days × ${DIAS_UNIDAD.dia} day. Division by months only gives monthly and annual rates, which this form does not deliver.`,
  ));
  const mc = mesesCompletos(ventana.desde, ventana.hasta);
  if (mc !== null) {
    declaraciones.push(t(
      `La ventana coincide con un mes completo; el ritmo diario igual va por días (÷ ${VENTANA_DIAS}).`,
      `The window matches a full month; the daily rate still goes by days (÷ ${VENTANA_DIAS}).`,
    ));
  }

  // 9. El ritmo que no es de salida: no hay fecha.
  if (neto <= 0) {
    const resumen = neto === 0
      ? t(
        `A este ritmo, con estas líneas, el dinero de ${cuenta} no se acaba: en los últimos ${VENTANA_DIAS} días entró lo mismo que salió (ritmo neto 0.00 ${moneda} al día). Saldo ${fmt(saldo)}.`,
        `At this rate, with these lines, the money in ${cuenta} does not run out: in the last ${VENTANA_DIAS} days as much came in as went out (net rate 0.00 ${moneda} a day). Balance ${fmt(saldo)}.`,
      )
      : t(
        `A este ritmo, con estas líneas, el dinero de ${cuenta} no se acaba: en los últimos ${VENTANA_DIAS} días entró más de lo que salió (gana ${fmt({ monto: -ritmo.diario.monto, moneda })} al día). Saldo ${fmt(saldo)}.`,
        `At this rate, with these lines, the money in ${cuenta} does not run out: in the last ${VENTANA_DIAS} days more came in than went out (it gains ${fmt({ monto: -ritmo.diario.monto, moneda })} a day). Balance ${fmt(saldo)}.`,
      );
    declaraciones.push(t('Sin fecha: a un ritmo que no es de salida no se acaba, y una fecha ahí sería inventada.', 'No date: at a rate that is not an outflow it does not run out, and a date there would be made up.'));
    return { estado: 'calculado', veredicto: 'no_se_acaba', ...base, ritmo, pasos, declaraciones, resumen };
  }

  // 10. Los días y la fecha.
  const cociente = (saldo.monto * VENTANA_DIAS) / neto; // = saldo ÷ ritmo diario sin redondear
  const dias = Math.floor(cociente + 1e-9);
  const fecha = sumarDias(hoy, dias);
  const diasExactos = redondear(cociente);
  pasos.push(t(
    `Días que alcanza = ${fmt(saldo)} ÷ ${fmt(ritmo.diario)} al día = ${diasExactos.toFixed(2)} → ${dias} día(s) completos.`,
    `Days it lasts = ${fmt(saldo)} ÷ ${fmt(ritmo.diario)} a day = ${diasExactos.toFixed(2)} → ${dias} full day(s).`,
  ));
  pasos.push(t(`Fecha = ${hoy} + ${dias} día(s) = ${fecha}.`, `Date = ${hoy} + ${dias} day(s) = ${fecha}.`));
  declaraciones.push(t(
    'Redondeo de los días: la parte entera de saldo ÷ ritmo diario, los días completos que el saldo cubre; la cuenta usa el ritmo diario sin redondear (saldo × 30 ÷ neto). La fecha es hoy más esos días: el último día que el saldo cubre entero; al día siguiente ya no alcanza un día de ritmo.',
    'Rounding of the days: the whole part of balance ÷ daily rate, the full days the balance covers; the computation uses the unrounded daily rate (balance × 30 ÷ net). The date is today plus those days: the last day the balance fully covers; the next day it no longer covers a day of the rate.',
  ));
  if (dias === 0) {
    declaraciones.push(t('El saldo no cubre ni un día entero de este ritmo: la fecha es hoy.', 'The balance does not cover even one full day of this rate: the date is today.'));
  }
  declaraciones.push(t('Esta fecha es una proyección a este ritmo, no una cifra del libro.', 'This date is a projection at this rate, not a figure from the book.'));
  if (diferenciaDias(hoy, fecha) !== dias) throw new Error('fecha incoherente'); // no debe pasar nunca
  const resumen = t(
    `A este ritmo, con estas líneas, el dinero de ${cuenta} se acaba el ${fecha}: saldo ${fmt(saldo)}, sale ${fmt(ritmo.diario)} neto al día (últimos ${VENTANA_DIAS} días), alcanza ${dias} día(s).`,
    `At this rate, with these lines, the money in ${cuenta} runs out on ${fecha}: balance ${fmt(saldo)}, ${fmt(ritmo.diario)} net goes out a day (last ${VENTANA_DIAS} days), it lasts ${dias} day(s).`,
  );
  return { estado: 'calculado', veredicto: 'se_acaba', ...base, ritmo, diasExactos, dias, fecha, esProyeccion: true, pasos, declaraciones, resumen };
}

function falta(
  idioma: Idioma,
  t: (es: string, en: string) => string,
  faltantes: readonly Faltante[],
  supuesto: Record<string, string | number>,
): Resultado {
  return {
    estado: 'falta_dato',
    forma: 'horizonte',
    idioma,
    faltantes,
    supuesto,
    resumen: t(
      `Falta: ${faltantes.map((f) => f.dato).join(', ')}. ${faltantes.map((f) => f.detalle).join(' ')}`,
      `Missing: ${faltantes.map((f) => f.dato).join(', ')}. ${faltantes.map((f) => f.detalle).join(' ')}`,
    ),
  };
}
