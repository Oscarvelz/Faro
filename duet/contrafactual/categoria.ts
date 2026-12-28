// Forma 7 · El hecho negado por categoría y periodo: «si no hubiera gastado en
// restaurantes en noviembre…». El conjunto negado son las líneas de gasto asentadas que
// casan con las marcas dentro del periodo de la frase; se devuelven a la cuenta nombrada,
// o se suman como ahorro. Frontera con la forma 5: con monto en la frase manda la 5;
// sin monto, con categoría y periodo, manda la 7 (ver LEEME).

import {
  type Contexto,
  avisar,
  declaracionSaldo,
  declaracionesComunes,
  falta,
  fmt,
  monedaMayoritaria,
  resolverCuenta,
  saldoCuenta,
} from './comun.ts';
import { type Rango, RE_VERBO_AHORRO, RE_VERBO_GASTO, contienePalabra, leerNombreCuenta, normalizar, terminos } from './frase.ts';
import { type LineaLeida, enRango, esDeCuenta, redondear, sumar } from './libro.ts';
import type { Dinero, Faltante, Forma, Real, Resultado } from './tipos.ts';

export interface EntradaCategoria {
  /** La cláusula del supuesto («gastado en restaurantes en noviembre»). */
  readonly texto: string;
  /** La frase sin la cláusula (donde vive la pregunta). */
  readonly resto: string;
  readonly verbo: RegExp;
  readonly rango: Rango | null;
  /** El trozo de periodo que la frase nombra y no se puede fijar en fechas. */
  readonly noResuelto: string | null;
  /** Sin periodo en la frase: cuántas líneas casan con las marcas (la clase que se nombra). */
  readonly clase?: number;
}

export function categoriaNegada(ctx: Contexto, e: EntradaCategoria): Resultado {
  const { t } = ctx;
  const forma: Forma = 'categoria_negada';
  const marcas = terminos(e.texto, [e.rango?.texto ?? '', e.noResuelto ?? ''], e.verbo);
  const supuesto: Record<string, string | number> = {};
  if (marcas.length) supuesto.marcas = marcas.join(' ');

  const faltantes: Faltante[] = [];
  if (marcas.length === 0) {
    faltantes.push({ dato: 'hecho', detalle: t('La frase no dice en qué categoría o destino fue el gasto.', "The sentence doesn't say what category or destination the spending was.") });
  }
  if (!e.rango) {
    faltantes.push({
      dato: 'periodo',
      detalle: e.noResuelto
        ? t(`La frase dice «${e.noResuelto}», y eso no se puede fijar en fechas.`, `The sentence says "${e.noResuelto}", which can't be pinned to dates.`)
        : t(
            `La frase no dice en qué periodo, y ${marcas.map((w) => `«${w}»`).join(' ')} nombra ${e.clase ?? 'varias'} líneas de gasto: falta el periodo (un mes, el mes pasado, este año…).`,
            `The sentence doesn't say what period, and ${marcas.map((w) => `"${w}"`).join(' ')} names ${e.clase ?? 'several'} spending lines: the period is missing (a month, last month, this year…).`,
          ),
    });
  }
  if (faltantes.length || !e.rango) return falta(ctx, forma, faltantes, supuesto);

  const desde = e.rango.desde;
  const hasta = e.rango.hasta < ctx.hoy ? e.rango.hasta : ctx.hoy;
  supuesto.periodo = `${desde}…${hasta}`;
  const negadas = ctx.libro.lineas.filter(
    (l) => l.tipo === 'gasto' && enRango(l, desde, hasta) && marcas.every((w) => contienePalabra(normalizar(`${l.cuenta} ${l.nota}`), w)),
  );
  const nombreCategoria = marcas.map((w) => `«${w}»`).join(' ');
  if (negadas.length === 0) {
    return falta(ctx, forma, [{
      dato: 'hecho',
      detalle: t(
        `El libro no trae gasto de ${nombreCategoria} en el periodo «${e.rango.texto}» (del ${desde} al ${hasta}).`,
        `The book has no spending on ${nombreCategoria} in the period "${e.rango.texto}" (from ${desde} to ${hasta}).`,
      ),
    }], supuesto);
  }
  supuesto.lineas_negadas = negadas.length;
  const declaraciones = declaracionesComunes(ctx);
  declaraciones.push(
    t(
      `El conjunto negado son las ${negadas.length} línea(s) de tipo gasto del ${desde} al ${hasta} cuya cuenta/destino o nota contiene ${nombreCategoria}.`,
      `The negated set is the ${negadas.length} line(s) of type gasto from ${desde} to ${hasta} whose account/destination or note contains ${nombreCategoria}.`,
    ),
  );
  declaraciones.push(t('Sin intereses ni efectos en cadena: solo se devuelven los montos de esas líneas.', 'No interest or knock-on effects: only the amounts of those lines are returned.'));
  const periodo = { desde, hasta, origen: 'frase' as const, texto: e.rango.texto };

  // ¿Dónde se mide? Cuenta nombrada, ahorro o gasto; si la frase calla, el punto de medida de la casa.
  const objetivoFrase: 'ahorro' | 'gasto' | null = RE_VERBO_AHORRO.test(e.resto) ? 'ahorro' : RE_VERBO_GASTO.test(e.resto) ? 'gasto' : null;
  const pm = ctx.contexto?.puntoDeMedida;
  if (leerNombreCuenta(e.resto) !== null || (!objetivoFrase && pm && 'cuenta' in pm)) {
    const rc = resolverCuenta(ctx, e.resto, supuesto);
    if ('faltante' in rc) return falta(ctx, forma, [rc.faltante], supuesto);
    const cuenta = rc.cuenta;
    supuesto.cuenta = cuenta;
    const fuera = negadas.filter((l) => !esDeCuenta(l, cuenta));
    if (fuera.length) {
      const donde = [...new Set(fuera.map((l) => l.cuenta || '—'))].join(', ');
      return falta(ctx, forma, [{
        dato: 'cuenta',
        detalle: t(
          `${fuera.length} de las ${negadas.length} líneas de ${nombreCategoria} están asentadas en ${donde}, no en ${cuenta}; el libro no dice si salieron de ${cuenta}.`,
          `${fuera.length} of the ${negadas.length} lines for ${nombreCategoria} are recorded under ${donde}, not ${cuenta}; the book doesn't say whether they left ${cuenta}.`,
        ),
      }], supuesto);
    }
    const s = saldoCuenta(ctx, cuenta);
    if ('faltante' in s) return falta(ctx, forma, [s.faltante], supuesto);
    const devuelto: Dinero = { monto: redondear(negadas.reduce((a, l) => a + l.monto, 0)), moneda: s.moneda };
    const real: Real = {
      disponible: true,
      cifra: { monto: s.saldo, moneda: s.moneda },
      mide: t(`saldo de ${cuenta} según el libro hasta ${ctx.hoy}`, `balance of ${cuenta} per the book up to ${ctx.hoy}`),
      lineas: s.lineas.length,
    };
    const hip: Dinero = { monto: redondear(s.saldo + devuelto.monto), moneda: s.moneda };
    declaraciones.push(declaracionSaldo(ctx));
    return {
      estado: 'calculado',
      forma,
      idioma: ctx.idioma,
      hipotetica: hip,
      real,
      diferencia: devuelto,
      periodo,
      supuesto,
      pasos: [
        t(`Gasto de ${nombreCategoria} del ${desde} al ${hasta}: ${fmt(devuelto)} (${negadas.length} línea(s))`, `Spending on ${nombreCategoria} from ${desde} to ${hasta}: ${fmt(devuelto)} (${negadas.length} line(s))`),
        t(`Saldo de ${cuenta} en el libro: ${fmt(real.cifra!)} (${real.lineas} línea(s))`, `Balance of ${cuenta} in the book: ${fmt(real.cifra!)} (${real.lineas} line(s))`),
        `${fmt(real.cifra!)} + ${fmt(devuelto)} = ${fmt(hip)}`,
      ],
      declaraciones,
      resumen: t(
        `Sin ese gasto tendrías ${fmt(hip)} en ${cuenta}; según el libro hoy hay ${fmt(real.cifra!)}.`,
        `Without that spending you would have ${fmt(hip)} in ${cuenta}; per the book there is ${fmt(real.cifra!)} today.`,
      ),
    };
  }

  let objetivo = objetivoFrase;
  if (!objetivo && pm && 'medida' in pm) {
    objetivo = pm.medida;
    avisar(ctx, t(
      `La frase no dice dónde medirlo; se usó el punto de medida que dio la casa: lo ${pm.medida === 'ahorro' ? 'ahorrado' : 'gastado'}.`,
      `The sentence doesn't say where to measure it; the measuring point given by the house was used: ${pm.medida === 'ahorro' ? 'savings' : 'spending'}.`,
    ));
  }
  if (!objetivo) {
    return falta(ctx, forma, [{
      dato: 'cuenta',
      detalle: t(
        'La frase no dice dónde medirlo: en qué cuenta, o si es lo ahorrado o lo gastado.',
        "The sentence doesn't say where to measure it: which account, or whether it's savings or spending.",
      ),
    }], supuesto);
  }
  supuesto.objetivo = objetivo;
  const moneda = monedaMayoritaria(negadas);
  const sumaNegadas = sumar(negadas, moneda, ctx.tasas);
  const lineasObjetivo: LineaLeida[] = ctx.libro.lineas.filter((l) => l.tipo === objetivo && enRango(l, desde, ctx.hoy));
  const sumaReal = sumar(lineasObjetivo, moneda, ctx.tasas);
  if (sumaNegadas.total === null || sumaReal.total === null) {
    const pares = [...new Set([...sumaNegadas.sinTasa, ...sumaReal.sinTasa])].join(', ');
    return falta(ctx, forma, [{
      dato: 'tasa',
      detalle: t(`Para sumar en ${moneda} falta la tasa ${pares}.`, `To add up in ${moneda} the rate ${pares} is missing.`),
    }], supuesto);
  }
  const devuelto: Dinero = { monto: sumaNegadas.total, moneda };
  const real: Real = {
    disponible: true,
    cifra: { monto: sumaReal.total, moneda },
    mide:
      objetivo === 'ahorro'
        ? t(`ahorro registrado en el libro del ${desde} al ${ctx.hoy}`, `savings recorded in the book from ${desde} to ${ctx.hoy}`)
        : t(`gasto registrado en el libro del ${desde} al ${ctx.hoy}`, `spending recorded in the book from ${desde} to ${ctx.hoy}`),
    lineas: sumaReal.lineas,
  };
  const hip: Dinero = {
    monto: redondear(objetivo === 'ahorro' ? sumaReal.total + devuelto.monto : sumaReal.total - devuelto.monto),
    moneda,
  };
  declaraciones.push(
    t(`La cifra real cubre desde el inicio del periodo (${desde}) hasta hoy (${ctx.hoy}).`, `The real figure covers from the start of the period (${desde}) to today (${ctx.hoy}).`),
  );
  if (objetivo === 'ahorro') {
    declaraciones.push(
      t('Se supone que lo no gastado habría quedado ahorrado.', 'What was not spent is assumed to have been saved.'),
    );
  }
  return {
    estado: 'calculado',
    forma,
    idioma: ctx.idioma,
    hipotetica: hip,
    real,
    diferencia: { monto: redondear(hip.monto - sumaReal.total), moneda },
    periodo,
    supuesto,
    pasos: [
      t(`Gasto de ${nombreCategoria} del ${desde} al ${hasta}: ${fmt(devuelto)} (${negadas.length} línea(s))`, `Spending on ${nombreCategoria} from ${desde} to ${hasta}: ${fmt(devuelto)} (${negadas.length} line(s))`),
      t(`${objetivo === 'ahorro' ? 'Ahorro' : 'Gasto'} real en el libro: ${fmt(real.cifra!)} (${real.lineas} línea(s))`, `Real ${objetivo === 'ahorro' ? 'savings' : 'spending'} in the book: ${fmt(real.cifra!)} (${real.lineas} line(s))`),
      objetivo === 'ahorro' ? `${fmt(real.cifra!)} + ${fmt(devuelto)} = ${fmt(hip)}` : `${fmt(real.cifra!)} − ${fmt(devuelto)} = ${fmt(hip)}`,
    ],
    declaraciones,
    resumen:
      objetivo === 'ahorro'
        ? t(`Sin ese gasto habrías ahorrado ${fmt(hip)}; en el libro aparecen ${fmt(real.cifra!)} ahorrados desde ${desde}.`, `Without that spending you would have saved ${fmt(hip)}; the book shows ${fmt(real.cifra!)} saved since ${desde}.`)
        : t(`Sin ese gasto habrías gastado ${fmt(hip)}; en el libro aparecen ${fmt(real.cifra!)} gastados desde ${desde}.`, `Without that spending you would have spent ${fmt(hip)}; the book shows ${fmt(real.cifra!)} spent since ${desde}.`),
  };
}
