// Módulo de liquidación del libro de Faro (forma P1): cuándo se acaba una deuda si se le abona a un ritmo fijo.
// La corrección de la v1 suma la forma inversa (`liquidacion_inversa`): dado el plazo, cuánto hay que abonar.
// El espejo del horizonte: el horizonte acaba un saldo que se gasta; la liquidación acaba una deuda que se abona.
// Calcula y declara: nunca asienta, nunca borra, nunca modifica la entrada, nunca enruta, nunca lee el reloj, nunca
// inventa un abono, una tasa ni un interés; lo que falta se nombra.
// Autocontenido: no importa nada de los módulos hermanos (lo copiado está declarado en el LEEME).

import { leerAbono } from './abono.ts';
import { diferenciaDias, fechaISO, sumarMeses } from './fechas.ts';
import {
  type LineaLeida,
  buscarTasa,
  clave,
  cuentasDelLibro,
  entidadesDeDeuda,
  leerLibro,
  lineasDeLaEntidad,
  monedaObjetivo,
  otrasDeLaEntidad,
  redondear,
  sumar,
} from './libro.ts';
import { leerPlazo } from './plazo.ts';
import { cubreVentana, ventanaDelRitmo } from './ritmo.ts';
import {
  RE_CIFRA_FUTURA,
  RE_DEUDA_FUTURA,
  RE_FIN,
  RE_FUTURO,
  RE_INTERES,
  RE_INVERSA,
  RE_LIQUIDA,
  RE_PROYECCION,
  contienePalabra,
  esContrafactual,
  leerIdioma,
  leerMonedaFrase,
  normalizar,
  palabrasDeEntidad,
} from './texto.ts';
import type { Abono, Dinero, Faltante, Idioma, Linea, Opciones, Plazo, Resultado } from './tipos.ts';

export type * from './tipos.ts';

/** Moneda con separador de miles y dos decimales: «1,500.00 USD». (Copia de duet/derivadas/comun.ts.) */
export function fmt(d: Dinero): string {
  const [ent, dec] = Math.abs(d.monto).toFixed(2).split('.');
  return `${d.monto < 0 ? '-' : ''}${ent.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec} ${d.moneda}`;
}

/** La frase de la cerca del interés, en los dos idiomas: va en cada resultado calculado. */
export const SIN_INTERES: readonly [string, string] = [
  'Sin interés: tu libro no registra interés para esta deuda.',
  'Without interest: your book records no interest for this debt.',
];

type T = (es: string, en: string) => string;
type LecturaEntidad = { entidad: string; por: 'frase' | 'unica_del_libro' } | { faltante: Faltante };

/** Resuelve la entidad de la frase contra las deudas del libro. */
function resolverEntidad(n: string, quitar: readonly string[], hastaHoy: readonly LineaLeida[], t: T): LecturaEntidad {
  const entidades = entidadesDeDeuda(hastaHoy);
  // Cada deuda del libro cuenta cuántas palabras de su nombre trae la frase; gana la que más trae.
  const casan = new Map<string, number>();
  for (const e of entidades) {
    const k = clave(e).split(' ').filter(Boolean);
    const c = k.filter((w) => contienePalabra(n, w)).length;
    if (c > 0) casan.set(e, c);
  }
  if (casan.size > 0) {
    const max = Math.max(...casan.values());
    const mejores = [...casan.entries()].filter(([, c]) => c === max).map(([e]) => e);
    if (mejores.length === 1) return { entidad: mejores[0], por: 'frase' };
    return {
      faltante: {
        dato: 'entidad',
        detalle: t(
          `La frase casa con varias deudas del libro: ${mejores.join(', ')}. Falta decir cuál.`,
          `The sentence matches several debts in the book: ${mejores.join(', ')}. Which one is missing.`,
        ),
      },
    };
  }
  // Ninguna deuda casa. ¿Nombra la frase una cuenta o persona del libro que no trae deuda?
  const sinDeuda = cuentasDelLibro(hastaHoy).filter((c) => {
    const k = clave(c).split(' ').filter(Boolean);
    return !entidades.includes(c) && k.length > 0 && k.some((w) => contienePalabra(n, w));
  });
  if (sinDeuda.length) {
    const lista = sinDeuda.join(', ');
    return {
      faltante: {
        dato: 'deuda',
        detalle: t(
          `${lista} está en el libro, pero sin ninguna línea de tipo deuda: no hay deuda que liquidar.`,
          `${lista} is in the book, but with no line of type deuda: there is no debt to pay off.`,
        ),
      },
    };
  }
  const nombradas = palabrasDeEntidad(n, quitar);
  if (nombradas.length) {
    return {
      faltante: {
        dato: 'entidad',
        detalle: t(
          `«${nombradas.join(' ')}» no está en el libro como deuda: ninguna línea de tipo deuda la nombra.`,
          `"${nombradas.join(' ')}" is not in the book as a debt: no line of type deuda names it.`,
        ),
      },
    };
  }
  // La frase no nombra la deuda («mi deuda»): la ley del horizonte (19 dic) para la cuenta no nombrada.
  if (entidades.length === 1) return { entidad: entidades[0], por: 'unica_del_libro' };
  return {
    faltante: {
      dato: 'entidad',
      detalle:
        entidades.length === 0
          ? t('La frase no nombra la deuda y el libro no trae deudas.', 'The sentence names no debt and the book has no debts.')
          : t(
            `La frase no nombra la deuda y el libro trae ${entidades.length} deudas: ${entidades.join(', ')}. Falta decir cuál.`,
            `The sentence names no debt and the book has ${entidades.length} debts: ${entidades.join(', ')}. Which one is missing.`,
          ),
    },
  };
}

/**
 * Responde la pregunta de liquidación sobre el libro.
 * @param libro    Las líneas del libro (no se modifican).
 * @param pregunta La frase de la persona, en español o inglés, con o sin signos.
 * @param opciones `hoy` ('AAAA-MM-DD', obligatorio) y `tasas` dadas.
 */
export function responderLiquidacion(libro: readonly Linea[], pregunta: string, opciones: Opciones): Resultado {
  if (!Array.isArray(libro)) throw new TypeError('libro debe ser una lista de líneas');
  if (typeof pregunta !== 'string') throw new TypeError('pregunta debe ser texto');
  const hoy = typeof opciones?.hoy === 'string' && opciones.hoy.length === 10 ? fechaISO(opciones.hoy) : null;
  if (!hoy) throw new TypeError("opciones.hoy debe ser una fecha 'AAAA-MM-DD'");

  const n = normalizar(pregunta);
  const idioma: Idioma = leerIdioma(n);
  const t: T = (es, en) => (idioma === 'es' ? es : en);
  const fuera = (razon: 'supuesto' | 'horizonte' | 'proyeccion_d4' | 'sin_marca' | 'interes', es: string, en: string): Resultado => ({
    estado: 'no_reconocida',
    idioma,
    razon,
    motivo: t(es, en),
  });

  // 1. El contrafactual sale primero: «si hubiera abonado…» no es un abono fijo desde hoy.
  if (esContrafactual(n)) {
    return fuera(
      'supuesto',
      'La frase trae un supuesto sobre el pasado («si hubiera abonado…», «si dejo de pagar…»): es de los contrafactuales. La liquidación cuenta desde la deuda de hoy hacia adelante.',
      'The sentence carries a supposition about the past ("if I had paid…", "if I stop paying…"): it belongs to the counterfactuals. The payoff counts from today\'s debt forward.',
    );
  }

  // 2. La marca que manda: el fin de una deuda que se abona. Sin ella, la frase no es de este módulo.
  //    La corrección de la v1 suma la marca inversa: la frase pregunta por el abono y trae un plazo; es la
  //    misma familia del otro lado y entra por su marca propia, traiga o no la de la forma directa.
  const mL = RE_LIQUIDA.exec(n);
  const inversa = RE_INVERSA.test(n);
  const forma = inversa ? ('liquidacion_inversa' as const) : ('liquidacion' as const);
  const lp = inversa ? leerPlazo(n, idioma, hoy) : null;
  if (!mL && !inversa) {
    if (RE_FIN.test(n)) {
      return fuera(
        'horizonte',
        'La frase pregunta cuándo se acaba un saldo que se gasta («cuándo se acaba», «hasta cuándo alcanza»): es del horizonte. La liquidación acaba una deuda que se abona («termino de pagarla», «salgo de esta deuda»).',
        'The sentence asks when a balance that is being spent runs out ("when will it run out", "how long will it last"): that is the horizon. The payoff ends a debt that is being paid ("paid off", "clear what I owe").',
      );
    }
    if (RE_DEUDA_FUTURA.test(n) || RE_PROYECCION.test(n) || RE_FUTURO.test(n) || RE_CIFRA_FUTURA.test(n)) {
      return fuera(
        'proyeccion_d4',
        'La frase pide una cifra a una fecha («¿cuánto deberé en marzo?», «a este ritmo, ¿cuánto…?»): es la D4 de las derivadas, la proyección. La liquidación da la fecha en que la deuda llega a cero.',
        'The sentence asks for a figure at a date ("how much will I owe in March?", "at this rate, how much…?"): that is D4 of the derived figures, the projection. The payoff gives the date the debt reaches zero.',
      );
    }
    return fuera(
      'sin_marca',
      'La frase no pregunta por el fin de una deuda que se abona («cuándo termino de pagarla», «en cuántos meses salgo», «paid off», «clear what I owe»).',
      'The sentence does not ask when a debt being paid ends ("cuándo termino de pagarla", "en cuántos meses salgo", "paid off", "clear what I owe").',
    );
  }

  // 3. La cerca del interés: una tasa nombrada no está en el contrato de esta pieza.
  if (RE_INTERES.test(n)) {
    return fuera(
      'interes',
      'La frase nombra una tasa de interés: el interés no está en el contrato de esta pieza. Esta pieza liquida sin interés porque el libro no trae tasas, y calcularlo con una convención inventada (capitalización, base de días, a qué saldo se aplica) sería fabricar la cifra.',
      'The sentence names an interest rate: interest is not in this piece\'s contract. This piece pays off without interest because the book has no rates, and computing it with a made-up convention (compounding, day basis, which balance it applies to) would be fabricating the figure.',
    );
  }

  // 4. Lo que la frase dice: el abono y la moneda pedida. En la inversa el abono es lo que se pregunta:
  //    no se lee de la frase (la cerca del plazo ya dejó fuera la cifra del plazo) y el plazo queda registrado.
  const la = leerAbono(n, idioma);
  const mf = leerMonedaFrase(n);
  const supuesto: Record<string, string | number> = { hoy };
  if (!inversa && la.tipo === 'leido') {
    supuesto.abono = la.monto;
    if (la.moneda) supuesto.moneda_abono = la.moneda;
  }
  if (lp?.tipo === 'leido') {
    supuesto.plazo = lp.texto;
    supuesto.plazo_pagos = lp.pagos;
  }
  if (mf) supuesto.moneda_pedida = mf.moneda;

  const leido = leerLibro(libro);
  const hastaHoy = leido.lineas.filter((l) => l.fecha <= hoy);
  const futuras = leido.lineas.length - hastaHoy.length;

  // 5. La entidad. Va sola: sin ella no hay nada más que mirar.
  const quitar = [mL?.[0] ?? '', inversa ? (RE_INVERSA.exec(n)?.[0] ?? '') : '', lp?.tipo === 'leido' ? lp.texto : '', la.tipo === 'ninguno' ? '' : la.texto, mf?.texto ?? ''];
  const le = resolverEntidad(n, quitar, hastaHoy, t);
  if ('faltante' in le) return falta(idioma, t, [le.faltante], supuesto, forma);
  const entidad = le.entidad;
  supuesto.entidad = entidad;

  // 6. La deuda de hoy: lo registrado menos lo abonado, en la moneda declarada.
  const faltantes: Faltante[] = [];
  const lineas = lineasDeLaEntidad(hastaHoy, entidad);
  const otras = otrasDeLaEntidad(hastaHoy, entidad);
  if (otras.length) {
    const tipos = [...new Set(otras.map((l) => l.tipo || '(sin tipo)'))].join(', ');
    faltantes.push({
      dato: 'deuda',
      detalle: t(
        `${entidad} trae ${otras.length} línea(s) de tipo ${tipos}, y no sé si suben o bajan lo que se debe (la deuda es lo registrado menos lo abonado, como en los módulos hermanos).`,
        `${entidad} has ${otras.length} line(s) of type ${tipos}, and I don't know whether they raise or lower what is owed (the debt is what was recorded minus what was paid, as in the sibling modules).`,
      ),
    });
  }
  const altas = lineas.filter((l) => l.tipo === 'deuda');
  const abonos = lineas.filter((l) => l.tipo === 'abono');
  const mo = monedaObjetivo(lineas, mf?.moneda ?? null);
  const moneda = mo?.moneda ?? 'USD';
  supuesto.moneda = moneda;
  const sR = sumar(altas, moneda, opciones.tasas);
  const sA = sumar(abonos, moneda, opciones.tasas);
  const paresDeuda = [...new Set([...sR.sinTasa, ...sA.sinTasa])];
  if (paresDeuda.length) {
    faltantes.push({
      dato: 'tasa',
      detalle: t(
        `La deuda con ${entidad} trae líneas en otra moneda y se cuenta en ${moneda}: falta la tasa ${paresDeuda.join(', ')} (no se invierte ni se encadena otra).`,
        `The debt with ${entidad} has lines in another currency and is counted in ${moneda}: missing the ${paresDeuda.join(', ')} rate (no other rate is inverted or chained).`,
      ),
    });
  }
  // El abono de la frase en otra moneda necesita su tasa, con su dirección.
  let tasaAbono = 1;
  if (la.tipo === 'leido' && la.moneda && la.moneda !== moneda) {
    const ta = buscarTasa(opciones.tasas, la.moneda, moneda);
    if (ta === null) {
      const par = `${la.moneda}→${moneda}`;
      if (!paresDeuda.includes(par)) {
        faltantes.push({
          dato: 'tasa',
          detalle: t(
            `El abono viene en ${la.moneda} y la deuda se cuenta en ${moneda}: falta la tasa ${par} (no se invierte ni se encadena otra).`,
            `The payment is in ${la.moneda} and the debt is counted in ${moneda}: missing the ${par} rate (no other rate is inverted or chained).`,
          ),
        });
      }
    } else tasaAbono = ta;
  }
  const faltaAbonoFrase: Faltante | null = la.tipo === 'falta' ? { dato: 'abono', detalle: t(la.detalle[0], la.detalle[1]) } : null;
  // En la inversa, el lugar del abono entre las faltas lo ocupa el plazo: sin plazo, con plazo en cero o en
  // pasado sin rueda posible, sale la falta `plazo` con su motivo.
  const faltaPlazo: Faltante | null = !inversa || !lp
    ? null
    : lp.tipo === 'falta'
    ? { dato: 'plazo', detalle: t(lp.detalle[0], lp.detalle[1]) }
    : lp.tipo === 'ninguno'
    ? {
        dato: 'plazo',
        detalle: t(
          'La frase pregunta por el abono pero no trae el plazo: di en cuántos meses («en 12 meses») o el mes en que quieres salir («para salir en diciembre»).',
          'The sentence asks for the payment but names no term: say in how many months ("in 12 months") or the month you want to be done by ("by December").',
        ),
      }
    : null;
  const faltaExtra = inversa ? faltaPlazo : faltaAbonoFrase;
  if (faltantes.length) return falta(idioma, t, faltaExtra ? [...faltantes, faltaExtra] : faltantes, supuesto, forma);

  const registrado: Dinero = { monto: sR.total as number, moneda };
  const abonado: Dinero = { monto: sA.total as number, moneda };
  const deuda: Dinero = { monto: redondear(registrado.monto - abonado.monto), moneda };
  const pasos: string[] = [
    t(
      `Deuda con ${entidad} a hoy (${hoy}): registrado ${fmt(registrado)} − abonado ${fmt(abonado)} = ${fmt(deuda)} (${lineas.length} línea(s)).`,
      `Debt with ${entidad} today (${hoy}): recorded ${fmt(registrado)} − paid ${fmt(abonado)} = ${fmt(deuda)} (${lineas.length} line(s)).`,
    ),
  ];
  const declaraciones: string[] = [
    t(
      `Deuda según el libro = lo registrado (líneas de tipo deuda) menos lo abonado (líneas de tipo abono) de ${entidad}, hasta hoy: las líneas de su cuenta, más los abonos de otra cuenta cuya nota la nombra (la regla de los módulos hermanos: la forma 8 de los contrafactuales, la C2 y la C3 de comparaciones).`,
      `Debt per the book = what was recorded (lines of type deuda) minus what was paid (lines of type abono) for ${entidad}, up to today: the lines of its account, plus payments from another account whose note names it (the rule of the sibling modules: form 8 of the counterfactuals, C2 and C3 of comparisons).`,
    ),
  ];
  const porNota = abonos.filter((l) => clave(l.cuenta) !== clave(entidad));
  if (porNota.length) {
    declaraciones.push(t(
      `${porNota.length} abono(s) de otra cuenta entran porque su nota nombra a ${entidad}: ${porNota.map((l) => `${l.cuenta || '(sin cuenta)'} ${l.fecha} «${l.nota}»`).join('; ')}.`,
      `${porNota.length} payment(s) from another account count because their note names ${entidad}: ${porNota.map((l) => `${l.cuenta || '(no account)'} ${l.fecha} "${l.nota}"`).join('; ')}.`,
    ));
  }
  if (le.por === 'unica_del_libro') {
    declaraciones.push(t(
      `La frase no nombra la deuda; el libro trae una sola, ${entidad}, y se toma esa.`,
      `The sentence names no debt; the book has a single one, ${entidad}, and that one is taken.`,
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
  if (mo?.porque === 'frase') declaraciones.push(t(`Las cifras van en ${moneda}, la moneda que pide la frase.`, `Figures are in ${moneda}, the currency the sentence asks for.`));
  else if (mo?.porque === 'mayoritaria') declaraciones.push(t(`La deuda trae varias monedas; se cuenta en ${moneda}, la de más líneas.`, `The debt has several currencies; it is counted in ${moneda}, the one with most lines.`));
  const otrasMonedas = [...new Set(lineas.map((l) => l.moneda).filter((m) => m !== moneda))];
  if (otrasMonedas.length) {
    declaraciones.push(t(
      `Se convirtió ${otrasMonedas.join(', ')} a ${moneda} solo con las tasas dadas, sin invertir ni encadenar.`,
      `${otrasMonedas.join(', ')} was converted to ${moneda} only with the given rates, never inverted or chained.`,
    ));
  }
  declaraciones.push(t(
    `${SIN_INTERES[0]} Esta pieza liquida sin interés porque el libro no trae tasas: cada abono resta su monto entero.`,
    `${SIN_INTERES[1]} This piece pays off without interest because the book has no rates: each payment subtracts its full amount.`,
  ));

  const base = {
    forma,
    idioma,
    entidad,
    entidadPor: le.por,
    deuda,
    registrado,
    abonado,
    lineasDeuda: lineas.length,
    supuesto,
  };

  // 7. La deuda en cero o a favor: se declara como está, sin pagos inventados.
  if (deuda.monto === 0) {
    const resumen = t(
      `La deuda con ${entidad} ya está en cero a hoy (registrado ${fmt(registrado)}, abonado ${fmt(abonado)}): no hay pagos que hacer.`,
      `The debt with ${entidad} is already at zero today (recorded ${fmt(registrado)}, paid ${fmt(abonado)}): there are no payments to make.`,
    );
    declaraciones.push(t('Sin pagos: la deuda ya está en cero, y un pago ahí sería inventado.', 'No payments: the debt is already at zero, and a payment there would be made up.'));
    return { estado: 'calculado', veredicto: 'ya_en_cero', ...base, pasos, declaraciones, resumen };
  }
  if (deuda.monto < 0) {
    const exceso: Dinero = { monto: -deuda.monto, moneda };
    const resumen = t(
      `La deuda con ${entidad} está a favor a hoy: lo abonado (${fmt(abonado)}) pasa lo registrado (${fmt(registrado)}) por ${fmt(exceso)}. No hay pagos que hacer; el exceso se declara tal cual.`,
      `The debt with ${entidad} is in credit today: what was paid (${fmt(abonado)}) exceeds what was recorded (${fmt(registrado)}) by ${fmt(exceso)}. There are no payments to make; the excess is declared as is.`,
    );
    declaraciones.push(t(
      `Abonado de más: ${fmt(exceso)}. La deuda queda negativa, tal cual la da el libro; no se pone en cero ni se asigna a nada.`,
      `Overpaid: ${fmt(exceso)}. The debt stays negative, as the book gives it; it is not set to zero nor assigned to anything.`,
    ));
    return { estado: 'calculado', veredicto: 'a_favor', ...base, exceso, pasos, declaraciones, resumen };
  }

  // 8. El abono mensual: de la frase, o el ritmo de abonos del libro (la D1, copiada y declarada).
  //    En la inversa: del plazo y la deuda (el cálculo va en el paso 9, en centavos enteros).
  if (faltaAbonoFrase && !inversa) return falta(idioma, t, [faltaAbonoFrase], supuesto, forma);
  if (inversa && faltaPlazo) return falta(idioma, t, [faltaPlazo], supuesto, forma);
  let abono: Abono;
  let plazoLeido: Plazo | null = null;
  if (inversa) {
    const p = lp as Extract<NonNullable<typeof lp>, { tipo: 'leido' }>;
    plazoLeido = {
      pagos: p.pagos,
      origen: p.origen,
      texto: p.texto,
      ...(p.origen === 'mes_nombrado' ? { mes: p.mes, anio: p.anio, rueda: p.rueda } : {}),
    };
    abono = { mensual: { monto: 0, moneda }, origen: 'plazo', plazo: plazoLeido };
    if (p.origen === 'conteo') {
      pasos.push(t(
        `Plazo de la frase: «${p.texto}» = ${p.pagos} pago(s).`,
        `Term from the sentence: "${p.texto}" = ${p.pagos} payment(s).`,
      ));
    } else {
      pasos.push(t(
        `Plazo de la frase: el mes nombrado «${p.texto}» (cae en ${p.anio}): los pagos se cuentan desde el mes siguiente a hoy hasta ese mes inclusive = ${p.pagos} pago(s).`,
        `Term from the sentence: the named month "${p.texto}" (falls in ${p.anio}): payments are counted from the month after today through that month inclusive = ${p.pagos} payment(s).`,
      ));
      if (p.rueda) {
        declaraciones.push(t(
          `El mes nombrado, en el año en curso, no queda después del mes de hoy: el plazo rueda al año siguiente, ${p.anio}, y se declara.`,
          `The named month, in the current year, does not fall after this month: the term rolls to the next year, ${p.anio}, and that is declared.`,
        ));
      }
    }
    declaraciones.push(t(
      'La pregunta es la inversa de la forma directa: dado el plazo, el abono es la deuda entre el número de pagos, redondeado hacia arriba al centavo: hacia abajo quedaría resto pasado el plazo.',
      'The question is the inverse of the direct form: given the term, the payment is the debt divided by the number of payments, rounded up to the cent: rounding down would leave a remainder past the term.',
    ));
  } else if (la.tipo === 'leido') {
    const monedaLeida = la.moneda ?? moneda;
    const mensual: Dinero = { monto: redondear(la.monto * tasaAbono), moneda };
    abono = {
      mensual,
      origen: 'frase',
      leido: { cifra: { monto: la.monto, moneda: monedaLeida }, texto: la.texto, monedaDeLaFrase: la.moneda !== null, tasa: tasaAbono },
    };
    declaraciones.push(t(`El abono sale de la frase: «${la.texto}».`, `The payment comes from the sentence: "${la.texto}".`));
    if (la.moneda === null) {
      declaraciones.push(t(
        `El abono no dice su moneda: se lee en la moneda de la deuda, ${moneda}.`,
        `The payment doesn't name its currency: it is read in the debt's currency, ${moneda}.`,
      ));
    }
    if (tasaAbono !== 1) {
      declaraciones.push(t(
        `El abono viene en ${la.moneda}: ${fmt({ monto: la.monto, moneda: monedaLeida })} × ${tasaAbono} = ${fmt(mensual)}, con la tasa dada ${la.moneda}→${moneda} (sin invertir ni encadenar).`,
        `The payment is in ${la.moneda}: ${fmt({ monto: la.monto, moneda: monedaLeida })} × ${tasaAbono} = ${fmt(mensual)}, with the given ${la.moneda}→${moneda} rate (never inverted or chained).`,
      ));
      pasos.push(t(
        `Abono de la frase: «${la.texto}» = ${fmt({ monto: la.monto, moneda: monedaLeida })} × ${tasaAbono} = ${fmt(mensual)} al mes.`,
        `Payment from the sentence: "${la.texto}" = ${fmt({ monto: la.monto, moneda: monedaLeida })} × ${tasaAbono} = ${fmt(mensual)} a month.`,
      ));
    } else {
      pasos.push(t(`Abono de la frase: «${la.texto}» = ${fmt(mensual)} al mes.`, `Payment from the sentence: "${la.texto}" = ${fmt(mensual)} a month.`));
    }
  } else {
    const v = ventanaDelRitmo(hoy);
    supuesto.ventana_ritmo = `${v.desde}…${v.hasta}`;
    const cv = cubreVentana(leido.lineas, hoy, v);
    if (!cv.cubre) {
      return falta(idioma, t, [{
        dato: 'abono',
        detalle: t(
          `La frase no nombra el abono, y el ritmo de abonos del libro se mide en la ventana de la D1, del ${v.desde} al ${v.hasta} (los tres meses completos antes del mes de hoy); el libro ${cv.primera ? `empieza el ${cv.primera}` : 'está vacío'}: no la cubre entera. Di el abono al mes («200 al mes»).`,
          `The sentence names no payment, and the book's payment rate is measured in the D1 window, ${v.desde} to ${v.hasta} (the three full months before this month); the book ${cv.primera ? `starts on ${cv.primera}` : 'is empty'}: it doesn't cover it fully. Say the monthly payment ("200 a month").`,
        ),
      }], supuesto, forma);
    }
    const enVentana = abonos.filter((l) => l.fecha >= v.desde && l.fecha <= v.hasta);
    const total = sumar(enVentana, moneda, opciones.tasas).total as number;
    const mensual: Dinero = { monto: redondear(total / v.meses), moneda };
    if (!(mensual.monto > 0)) {
      return falta(idioma, t, [{
        dato: 'abono',
        detalle: t(
          `La frase no nombra el abono, y ${entidad} no trae abonos en la ventana del ritmo (del ${v.desde} al ${v.hasta}, los tres meses completos antes del mes de hoy): a un ritmo de cero la deuda no se liquida, y otra ventana cambiaría la pregunta. Di el abono al mes («200 al mes»).`,
          `The sentence names no payment, and ${entidad} has no payments in the rate window (${v.desde} to ${v.hasta}, the three full months before this month): at a zero rate the debt is never paid off, and another window would change the question. Say the monthly payment ("200 a month").`,
        ),
      }], supuesto, forma);
    }
    abono = { mensual, origen: 'ritmo_del_libro', ritmo: { ventana: v, total: { monto: total, moneda }, lineas: enVentana.length } };
    pasos.push(t(
      `Ritmo de abonos del libro: ${fmt({ monto: total, moneda })} abonados a ${entidad} del ${v.desde} al ${v.hasta} (${enVentana.length} línea(s)) ÷ ${v.meses} meses = ${fmt(mensual)} al mes.`,
      `The book's payment rate: ${fmt({ monto: total, moneda })} paid to ${entidad} from ${v.desde} to ${v.hasta} (${enVentana.length} line(s)) ÷ ${v.meses} months = ${fmt(mensual)} a month.`,
    ));
    declaraciones.push(t(
      `La frase no nombra el abono: se toma el ritmo de abonos que el libro trae para ${entidad}, la D1 de las derivadas sobre sus abonos, copiada: la ventana por omisión de la D1, los ${v.meses} meses completos antes del mes de hoy (del ${v.desde} al ${v.hasta}), con la división por meses completos (ley de la casa, 19 dic): total ÷ ${v.meses}. El abono usado es ese ritmo a dos decimales. Los abonos de este mes hasta hoy cuentan en la deuda, no en el ritmo.`,
      `The sentence names no payment: the payment rate the book has for ${entidad} is taken, the D1 of the derived figures over its payments, copied: the D1 default window, the ${v.meses} full months before this month (${v.desde} to ${v.hasta}), divided by whole months (house law, Dec 19): total ÷ ${v.meses}. The payment used is that rate to two decimals. This month's payments up to today count in the debt, not in the rate.`,
    ));
  }

  // 9. Los pagos, en centavos enteros: la deuda entre el abono, hacia arriba; el último, lo que queda.
  const dC = Math.round(deuda.monto * 100);
  let aC: number;
  let completos: number;
  let restoC: number;
  let exacto: boolean;
  let pagos: number;
  if (plazoLeido) {
    // La inversa, en centavos enteros: el abono es la deuda entre el plazo, hacia arriba al centavo;
    // el último pago es lo que queda tras los pagos completos, menor o igual al abono.
    pagos = plazoLeido.pagos;
    aC = Math.ceil(dC / pagos);
    exacto = dC % pagos === 0;
    completos = exacto ? pagos : pagos - 1;
    restoC = dC - completos * aC;
    abono = { ...abono, mensual: { monto: aC / 100, moneda } };
    supuesto.abono = aC / 100;
  } else {
    aC = Math.round(abono.mensual.monto * 100);
    completos = Math.floor(dC / aC);
    restoC = dC - completos * aC;
    exacto = restoC === 0;
    pagos = exacto ? completos : completos + 1;
  }
  const ultimoPago: Dinero = { monto: (exacto ? aC : restoC) / 100, moneda };
  const primerPago = sumarMeses(hoy, 1);
  const fechaUltimoPago = sumarMeses(hoy, pagos);
  if (pagos < 1 || diferenciaDias(hoy, fechaUltimoPago) <= 0) throw new Error('pagos incoherentes'); // no debe pasar nunca
  supuesto.pagos = pagos;

  const cociente = (deuda.monto / abono.mensual.monto).toFixed(2);
  if (plazoLeido) {
    pasos.push(
      exacto
        ? t(
          `Abono = ${fmt(deuda)} ÷ ${pagos} pago(s) = ${fmt(abono.mensual)}: la división es exacta, todos los pagos son iguales.`,
          `Payment = ${fmt(deuda)} ÷ ${pagos} payment(s) = ${fmt(abono.mensual)}: the division is exact, all payments are equal.`,
        )
        : t(
          `Abono = ${fmt(deuda)} ÷ ${pagos} pago(s) = ${(deuda.monto / pagos).toFixed(2)}… → hacia arriba al centavo, ${fmt(abono.mensual)}; último pago = ${fmt(deuda)} − ${fmt(abono.mensual)} × ${completos} = ${fmt(ultimoPago)}, menor que el abono.`,
          `Payment = ${fmt(deuda)} ÷ ${pagos} payment(s) = ${(deuda.monto / pagos).toFixed(2)}… → rounded up to the cent, ${fmt(abono.mensual)}; last payment = ${fmt(deuda)} − ${fmt(abono.mensual)} × ${completos} = ${fmt(ultimoPago)}, less than the payment.`,
        ),
    );
  } else {
    pasos.push(
      exacto
        ? t(`Pagos = ${fmt(deuda)} ÷ ${fmt(abono.mensual)} = ${cociente}: ${pagos} pago(s) de ${fmt(abono.mensual)}, exacto.`, `Payments = ${fmt(deuda)} ÷ ${fmt(abono.mensual)} = ${cociente}: ${pagos} payment(s) of ${fmt(abono.mensual)}, exact.`)
        : t(
          `Pagos = ${fmt(deuda)} ÷ ${fmt(abono.mensual)} = ${cociente} → hacia arriba, ${pagos}: ${completos} de ${fmt(abono.mensual)} (${fmt({ monto: (completos * aC) / 100, moneda })}) y un último de ${fmt(deuda)} − ${fmt({ monto: (completos * aC) / 100, moneda })} = ${fmt(ultimoPago)}.`,
          `Payments = ${fmt(deuda)} ÷ ${fmt(abono.mensual)} = ${cociente} → rounded up, ${pagos}: ${completos} of ${fmt(abono.mensual)} (${fmt({ monto: (completos * aC) / 100, moneda })}) and a last one of ${fmt(deuda)} − ${fmt({ monto: (completos * aC) / 100, moneda })} = ${fmt(ultimoPago)}.`,
        ),
    );
  }
  pasos.push(t(
    `Primer pago = ${hoy} + 1 mes = ${primerPago}; último pago = ${hoy} + ${pagos} mes(es) = ${fechaUltimoPago}.`,
    `First payment = ${hoy} + 1 month = ${primerPago}; last payment = ${hoy} + ${pagos} month(s) = ${fechaUltimoPago}.`,
  ));
  if (!plazoLeido) {
    declaraciones.push(t(
      'Número de pagos = la deuda entre el abono, hacia arriba: los pagos completos cubren lo que cubren, y lo que queda va en un último pago menor. Hacia abajo quedaría deuda sin pagar.',
      'Number of payments = the debt divided by the payment, rounded up: the full payments cover what they cover, and what is left goes in a smaller last payment. Rounding down would leave debt unpaid.',
    ));
  } else if (exacto) {
    declaraciones.push(t(
      'La división del plazo es exacta: todos los pagos son iguales, no hay último pago menor.',
      'The term division is exact: all payments are equal, there is no smaller last payment.',
    ));
  } else {
    declaraciones.push(t(
      `El último pago es lo que queda tras los ${completos} pagos completos: ${fmt(ultimoPago)}, menor que el abono de ${fmt(abono.mensual)}.`,
      `The last payment is what is left after the ${completos} full payments: ${fmt(ultimoPago)}, less than the payment of ${fmt(abono.mensual)}.`,
    ));
  }
  if (completos === 0 && !plazoLeido) {
    declaraciones.push(t(
      `La deuda (${fmt(deuda)}) es menor que el abono (${fmt(abono.mensual)}): basta un solo pago de ${fmt(ultimoPago)}.`,
      `The debt (${fmt(deuda)}) is less than the payment (${fmt(abono.mensual)}): a single payment of ${fmt(ultimoPago)} is enough.`,
    ));
  }
  declaraciones.push(t(
    `Regla del día: el primer pago cae un mes después de hoy (el abono de hoy, si lo hubo, ya está en el libro), y cada pago cae el día ${Number(hoy.slice(8))} de su mes, contado siempre desde hoy (hoy + k meses, no un mes tras otro); en un mes sin ese día, el pago cae en el último día del mes.`,
    `Day rule: the first payment falls one month after today (today's payment, if any, is already in the book), and each payment falls on day ${Number(hoy.slice(8))} of its month, always counted from today (today + k months, not one month after another); in a month without that day, the payment falls on the month's last day.`,
  ));
  if (fechaUltimoPago.slice(8) !== hoy.slice(8)) {
    declaraciones.push(t(
      `El mes del último pago no tiene día ${Number(hoy.slice(8))}: el pago cae el ${fechaUltimoPago}, su último día.`,
      `The month of the last payment has no day ${Number(hoy.slice(8))}: the payment falls on ${fechaUltimoPago}, its last day.`,
    ));
  }
  declaraciones.push(t('Estas fechas son una proyección a abono fijo, no cifras del libro.', 'These dates are a projection at a fixed payment, not figures from the book.'));

  const como = abono.origen === 'frase'
    ? t(`con un abono de ${fmt(abono.mensual)} al mes`, `paying ${fmt(abono.mensual)} a month`)
    : t(`a tu ritmo de abonos de ${fmt(abono.mensual)} al mes`, `at your payment rate of ${fmt(abono.mensual)} a month`);
  const detalle = exacto
    ? t(` de ${fmt(abono.mensual)}`, ` of ${fmt(abono.mensual)}`)
    : completos === 0
    ? t(` de ${fmt(ultimoPago)} (menos que el abono)`, ` of ${fmt(ultimoPago)} (less than the payment)`)
    : t(`: ${completos} de ${fmt(abono.mensual)} y un último de ${fmt(ultimoPago)}`, `: ${completos} of ${fmt(abono.mensual)} and a last one of ${fmt(ultimoPago)}`);
  const resumen = plazoLeido
    ? t(
      `Para terminar de pagar a ${entidad} en ${pagos} pago(s) (su deuda de hoy es ${fmt(deuda)}), el abono es de ${fmt(abono.mensual)} al mes${exacto ? `: ${pagos} pago(s) de ${fmt(abono.mensual)}` : `: ${completos} de ${fmt(abono.mensual)} y un último de ${fmt(ultimoPago)}`}, el último el ${fechaUltimoPago}. ${SIN_INTERES[0]}`,
      `To pay off ${entidad} in ${pagos} payment(s) (its debt today is ${fmt(deuda)}), the payment is ${fmt(abono.mensual)} a month${exacto ? `: ${pagos} payment(s) of ${fmt(abono.mensual)}` : `: ${completos} of ${fmt(abono.mensual)} and a last one of ${fmt(ultimoPago)}`}, the last on ${fechaUltimoPago}. ${SIN_INTERES[1]}`,
    )
    : t(
      `La deuda con ${entidad} es hoy de ${fmt(deuda)}; ${como}, terminas de pagarla en ${pagos} pago(s)${detalle}, el último el ${fechaUltimoPago}. ${SIN_INTERES[0]}`,
      `The debt with ${entidad} is ${fmt(deuda)} today; ${como}, it is paid off in ${pagos} payment(s)${detalle}, the last on ${fechaUltimoPago}. ${SIN_INTERES[1]}`,
    );
  return {
    estado: 'calculado',
    veredicto: 'se_liquida',
    ...base,
    abono,
    ...(plazoLeido ? { plazo: plazoLeido } : {}),
    pagos,
    pagosCompletos: completos,
    ultimoPago,
    exacto,
    primerPago,
    fechaUltimoPago,
    sinInteres: true,
    esProyeccion: true,
    pasos,
    declaraciones,
    resumen,
  };
}

function falta(idioma: Idioma, t: T, faltantes: readonly Faltante[], supuesto: Record<string, string | number>, forma: 'liquidacion' | 'liquidacion_inversa' = 'liquidacion'): Resultado {
  return {
    estado: 'falta_dato',
    forma,
    idioma,
    faltantes,
    supuesto,
    resumen: t(
      `Falta: ${faltantes.map((f) => f.dato).join(', ')}. ${faltantes.map((f) => f.detalle).join(' ')}`,
      `Missing: ${faltantes.map((f) => f.dato).join(', ')}. ${faltantes.map((f) => f.detalle).join(' ')}`,
    ),
  };
}
