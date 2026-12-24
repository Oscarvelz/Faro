// Módulo de contrafactuales de Faro (tajadas 1 a 3: formas 1 a 8).
// Calcula sobre el libro lo que habría pasado con un supuesto dado. Nunca
// asienta, nunca borra, nunca crea borradores, nunca modifica la entrada,
// nunca lee el reloj, nunca inventa una tasa ni un dato que la frase no trae.

import { diferenciaDias, fechaISO, sumarMeses } from './fechas.ts';
import {
  type Frecuencia,
  leerFrecuencia,
  leerHoras,
  leerMarca,
  leerMontos,
  leerNombreCuenta,
  leerPeriodo,
  leerPorcentaje,
  normalizar,
  partePregunta,
  RE_BASE_INGRESOS,
  RE_TIEMPO_EXTRA,
  RE_VERBO_AHORRO,
  RE_VERBO_DEPOSITO,
  RE_VERBO_GANAR,
  RE_VERBO_GASTO,
} from './frase.ts';
import { buscarTasa, deTipo, enRango, leerLibro, redondear, sumar } from './libro.ts';
import {
  type Contexto,
  type Saldo,
  conDiferencia,
  conMonedaPorOmision,
  declaracionSaldo,
  declaracionesComunes,
  falta,
  faltaPeriodoSinInicio,
  faltantesDeMonto,
  fmt,
  minFecha,
  monedaMayoritaria,
  periodoPorOmision,
  primerMonto,
  realDe,
  resolverCuenta,
  saldoCuenta,
} from './comun.ts';
import { hechoNegado } from './negado.ts';
import { cese } from './cese.ts';
import { abonoDeuda, esAbonoDeuda } from './deuda.ts';
import type { Dinero, Faltante, Forma, Linea, Opciones, Periodo, Real, Resultado } from './tipos.ts';

export type * from './tipos.ts';

/**
 * Responde una pregunta contrafactual sobre el libro.
 * @param libro    Las líneas del libro (no se modifican).
 * @param pregunta La frase de la persona, en español o inglés, con o sin signos.
 * @param opciones `hoy` ('AAAA-MM-DD', obligatorio) y `tasas` disponibles.
 */
export function responderContrafactual(
  libro: readonly Linea[],
  pregunta: string,
  opciones: Opciones,
): Resultado {
  if (!Array.isArray(libro)) throw new TypeError('libro debe ser una lista de líneas');
  if (typeof pregunta !== 'string') throw new TypeError('pregunta debe ser texto');
  const hoy = typeof opciones?.hoy === 'string' && opciones.hoy.length === 10 ? fechaISO(opciones.hoy) : null;
  if (!hoy) throw new TypeError("opciones.hoy debe ser una fecha 'AAAA-MM-DD'");

  const n = normalizar(pregunta);
  const marca = leerMarca(n);
  const idioma = marca.idioma;
  const t = (es: string, en: string): string => (idioma === 'es' ? es : en);

  if (!marca.contrafactual && !marca.cese) {
    return {
      estado: 'no_es_contrafactual',
      idioma,
      motivo: t('La frase no trae la marca «si hubiera…», «si no hubiera…» ni «si dejo de…».', 'The sentence has no "if I had…", "if I hadn\'t…" or "if I stop…" marker.'),
    };
  }
  if (marca.cesePasado) {
    return {
      estado: 'forma_no_reconocida',
      idioma,
      motivo: t(
        'Cese en pasado («si hubiera dejado de…»): fuera de las seis formas de estas tajadas.',
        'Past cessation ("if I had stopped…"): outside the six forms of these slices.',
      ),
    };
  }

  const base: Contexto = {
    n,
    hoy,
    idioma,
    t,
    libro: leerLibro(libro),
    tasas: opciones.tasas,
    montos: leerMontos(n),
    contexto: opciones.contexto,
    avisos: [],
  };
  // Toque del 19 dic: un monto sin moneda toma la moneda por omisión de la casa, si se puede.
  const ctx: Contexto = { ...base, montos: base.montos.map((m) => conMonedaPorOmision(base, m)) };

  return conAvisos(ctx, repartir(ctx, marca.cese, marca.negativa));
}

/** Toque del 19 dic: todo uso del contexto de la casa queda en las declaraciones del resultado. */
function conAvisos(ctx: Contexto, r: Resultado): Resultado {
  if (r.estado !== 'calculado' || ctx.avisos.length === 0) return r;
  const faltan = ctx.avisos.filter((a) => !r.declaraciones.includes(a));
  return faltan.length ? { ...r, declaraciones: [...faltan, ...r.declaraciones] } : r;
}

function repartir(ctx: Contexto, esCese: boolean, esNegativa: boolean): Resultado {
  const { n, idioma, t } = ctx;
  if (esCese) return cese(ctx);
  if (esNegativa) return hechoNegado(ctx);
  if (esAbonoDeuda(n)) return abonoDeuda(ctx);
  const tarifa = ctx.montos.find((m) => m.porHora);
  if (tarifa || RE_TIEMPO_EXTRA.test(n)) return ingresoHipotetico(ctx);
  if (leerPorcentaje(n) !== null) return porcentajeIngresos(ctx);
  if (leerFrecuencia(n) !== null) return ahorroPeriodico(ctx);
  if (ctx.montos.length > 0 && (RE_VERBO_DEPOSITO.test(n) || leerNombreCuenta(n) !== null)) return depositoUnico(ctx);

  return {
    estado: 'forma_no_reconocida',
    idioma,
    motivo: t(
      'Es un contrafactual, pero no casa con ninguna de las ocho formas (ahorro periódico, depósito único, ingreso hipotético, porcentaje de los ingresos, hecho negado, cese, categoría negada, abono a una deuda).',
      'It is a counterfactual, but it matches none of the eight forms (periodic saving, single deposit, hypothetical income, percentage of income, negated fact, cessation, negated category, debt payment).',
    ),
  };
}

// ---------------------------------------------------------------- 1. ahorro periódico

const NOMBRE_FRECUENCIA: Readonly<Record<Frecuencia, [string, string]>> = {
  diaria: ['diaria', 'daily'],
  semanal: ['semanal', 'weekly'],
  catorcenal: ['cada dos semanas', 'every two weeks'],
  quincenal: ['quincenal (cada 15 días)', 'every 15 days'],
  mensual: ['mensual', 'monthly'],
  anual: ['anual', 'yearly'],
};

/** Fechas de cuota: desde, desde + 1 paso, … mientras no pasen de hasta. */
export function contarCuotas(desde: string, hasta: string, f: Frecuencia): number {
  if (hasta < desde) return 0;
  const dias = diferenciaDias(desde, hasta);
  switch (f) {
    case 'diaria':
      return dias + 1;
    case 'semanal':
      return Math.floor(dias / 7) + 1;
    case 'catorcenal':
      return Math.floor(dias / 14) + 1;
    case 'quincenal':
      return Math.floor(dias / 15) + 1;
    case 'mensual':
    case 'anual': {
      const paso = f === 'mensual' ? 1 : 12;
      let k = 0;
      while (sumarMeses(desde, k * paso) <= hasta) k++;
      return k;
    }
  }
}

function ahorroPeriodico(ctx: Contexto): Resultado {
  const { t } = ctx;
  const forma: Forma = 'ahorro_periodico';
  const frec = leerFrecuencia(ctx.n) as Frecuencia;
  const cuota = primerMonto(ctx);
  const per = leerPeriodo(ctx.n, ctx.hoy);
  const supuesto: Record<string, string | number> = { frecuencia: frec };
  if (cuota) supuesto.cuota = cuota.monto;
  if (cuota?.moneda) supuesto.moneda = cuota.moneda;

  const faltantes = faltantesDeMonto(ctx, cuota, { es: 'cuánto se habría guardado', en: 'how much would have been saved' });
  let periodo: Periodo | null = null;
  if (per.rango) periodo = { ...per.rango, origen: 'frase' };
  else if (per.hastaHoy) faltantes.push(faltaPeriodoSinInicio(ctx, per.textoHastaHoy));
  else periodo = periodoPorOmision(ctx);
  if (faltantes.length || !cuota || !cuota.moneda || !periodo) return falta(ctx, forma, faltantes, supuesto);

  const moneda = cuota.moneda;
  const n = contarCuotas(periodo.desde, periodo.hasta, frec);
  const hip: Dinero = { monto: redondear(cuota.monto * n), moneda };
  const hastaReal = minFecha(periodo.hasta, ctx.hoy);
  const ahorros = deTipo(ctx.libro.lineas, 'ahorro').filter((l) => enRango(l, periodo.desde, hastaReal));
  const real = realDe(ctx, ahorros, moneda, t(`ahorro registrado en el libro del ${periodo.desde} al ${hastaReal}`, `savings recorded in the book from ${periodo.desde} to ${hastaReal}`));
  const diferencia = conDiferencia(hip, real);
  const [fes, fen] = NOMBRE_FRECUENCIA[frec];

  const declaraciones = declaracionesComunes(ctx);
  declaraciones.push(t('Sin intereses ni rendimientos.', 'No interest or returns.'));
  declaraciones.push(
    t(
      `Cuotas en ${periodo.desde} y cada paso ${fes} después, mientras no pasen de ${periodo.hasta}.`,
      `Installments on ${periodo.desde} and every ${fen} step after it, up to ${periodo.hasta}.`,
    ),
  );
  declaraciones.push(
    t(
      'La cifra real es la suma de las líneas de tipo «ahorro»; no es el saldo de ninguna cuenta.',
      'The real figure is the sum of lines of type "ahorro"; it is not any account balance.',
    ),
  );
  if (periodo.origen === 'mes_en_curso_por_omision') {
    declaraciones.push(t('La frase no trae periodo: se usó el mes en curso hasta hoy.', 'The sentence has no period: the current month up to today was used.'));
  }
  if (periodo.hasta > ctx.hoy) {
    declaraciones.push(
      t(
        `Las cuotas cuentan hasta ${periodo.hasta} aunque pase de hoy; la cifra real llega solo hasta hoy (${ctx.hoy}).`,
        `Installments count up to ${periodo.hasta} even past today; the real figure only reaches today (${ctx.hoy}).`,
      ),
    );
  }
  supuesto.cuotas = n;

  const pasos = [
    t(`${fmt({ monto: cuota.monto, moneda })} × ${n} cuota(s) = ${fmt(hip)}`, `${fmt({ monto: cuota.monto, moneda })} × ${n} installment(s) = ${fmt(hip)}`),
    real.disponible && real.cifra
      ? t(`Ahorro real en el libro: ${fmt(real.cifra)} (${real.lineas} línea(s))`, `Real savings in the book: ${fmt(real.cifra)} (${real.lineas} line(s))`)
      : t(`Ahorro real: no disponible. ${real.motivo}`, `Real savings: not available. ${real.motivo}`),
  ];
  const resumen = t(
    `Habrías apartado ${fmt(hip)}` + (real.cifra ? `; en el libro aparecen ${fmt(real.cifra)} ahorrados en ese periodo.` : '.'),
    `You would have set aside ${fmt(hip)}` + (real.cifra ? `; the book shows ${fmt(real.cifra)} saved in that period.` : '.'),
  );
  return { estado: 'calculado', forma, idioma: ctx.idioma, hipotetica: hip, real, diferencia, periodo, supuesto, pasos, declaraciones, resumen };
}

// ---------------------------------------------------------------- 2. depósito único

function depositoUnico(ctx: Contexto): Resultado {
  const { t } = ctx;
  const forma: Forma = 'deposito_unico';
  const dep = primerMonto(ctx);
  const per = leerPeriodo(ctx.n, ctx.hoy);
  const supuesto: Record<string, string | number> = {};
  if (dep) supuesto.deposito = dep.monto;
  if (dep?.moneda) supuesto.moneda_deposito = dep.moneda;
  const faltantes = faltantesDeMonto(ctx, dep, { es: 'cuánto se habría metido', en: 'how much would have been put in' });
  const declaraciones = declaracionesComunes(ctx);

  // La cuenta: la nombrada en la frase, o una cuenta del libro mencionada tal cual.
  const rc = resolverCuenta(ctx, ctx.n, supuesto);
  let cuenta: string | null = null;
  let saldo: Saldo | null = null;
  if ('faltante' in rc) faltantes.push(rc.faltante);
  else {
    cuenta = rc.cuenta;
    supuesto.cuenta = cuenta;
    const s = saldoCuenta(ctx, cuenta);
    if ('faltante' in s) faltantes.push(s.faltante);
    else {
      saldo = s;
      supuesto.moneda_cuenta = s.moneda;
    }
  }

  // «Pesos» nunca se vuelve la moneda de la cuenta por sí solo (ley de la casa, 19 dic):
  // queda como PESOS y, sin tasa dada, falta la tasa con su par exacto.
  const monedaDep: string | null = dep?.moneda ?? null;

  let tasa: number | null = null;
  if (monedaDep && saldo) {
    tasa = buscarTasa(ctx.tasas, monedaDep, saldo.moneda);
    if (tasa === null) {
      faltantes.push({
        dato: 'tasa',
        detalle: t(
          `El depósito viene en ${monedaDep} y la cuenta ${cuenta} está en ${saldo.moneda}: falta la tasa ${monedaDep}→${saldo.moneda}.`,
          `The deposit is in ${monedaDep} and the account ${cuenta} is in ${saldo.moneda}: missing the ${monedaDep}→${saldo.moneda} rate.`,
        ),
      });
    }
  }
  if (faltantes.length || !dep || !saldo || !monedaDep || tasa === null || !cuenta) {
    return falta(ctx, forma, faltantes, supuesto);
  }

  const monedaCuenta = saldo.moneda;
  const convertido = redondear(dep.monto * tasa);
  const hip: Dinero = { monto: redondear(saldo.saldo + convertido), moneda: monedaCuenta };
  const real: Real = {
    disponible: true,
    cifra: { monto: saldo.saldo, moneda: monedaCuenta },
    mide: t(`saldo de ${cuenta} según el libro hasta ${ctx.hoy}`, `balance of ${cuenta} per the book up to ${ctx.hoy}`),
    lineas: saldo.lineas.length,
  };
  declaraciones.push(declaracionSaldo(ctx));
  declaraciones.push(t('Sin intereses: la fecha del depósito no cambia la cifra.', 'No interest: the deposit date does not change the figure.'));
  if (tasa !== 1) {
    declaraciones.push(t(`Tasa usada: 1 ${monedaDep} = ${tasa} ${monedaCuenta} (dada en la entrada).`, `Rate used: 1 ${monedaDep} = ${tasa} ${monedaCuenta} (given in the input).`));
  }
  if (per.vezPasada) {
    const ultima = saldo.lineas.reduce<string | null>((a, l) => (a === null || l.fecha > a ? l.fecha : a), null);
    if (ultima) {
      supuesto.fecha_referencia = ultima;
      declaraciones.push(
        t(
          `«La vez pasada» se leyó como la última línea de ${cuenta} (${ultima}).`,
          `"Last time" was read as the last line of ${cuenta} (${ultima}).`,
        ),
      );
    }
  }
  const pasos = [
    t(`Saldo de ${cuenta} en el libro: ${fmt(real.cifra!)} (${real.lineas} línea(s))`, `Balance of ${cuenta} in the book: ${fmt(real.cifra!)} (${real.lineas} line(s))`),
    tasa !== 1
      ? `${fmt({ monto: dep.monto, moneda: monedaDep })} × ${tasa} = ${fmt({ monto: convertido, moneda: monedaCuenta })}`
      : t(`Depósito: ${fmt({ monto: convertido, moneda: monedaCuenta })}`, `Deposit: ${fmt({ monto: convertido, moneda: monedaCuenta })}`),
    `${fmt(real.cifra!)} + ${fmt({ monto: convertido, moneda: monedaCuenta })} = ${fmt(hip)}`,
  ];
  const resumen = t(
    `Tendrías ${fmt(hip)} en ${cuenta}; según el libro hoy hay ${fmt(real.cifra!)}.`,
    `You would have ${fmt(hip)} in ${cuenta}; per the book there is ${fmt(real.cifra!)} today.`,
  );
  return {
    estado: 'calculado',
    forma,
    idioma: ctx.idioma,
    hipotetica: hip,
    real,
    diferencia: { monto: convertido, moneda: monedaCuenta },
    supuesto,
    pasos,
    declaraciones,
    resumen,
  };
}

// ---------------------------------------------------------------- 3. ingreso hipotético

function ingresoHipotetico(ctx: Contexto): Resultado {
  const { t } = ctx;
  const forma: Forma = 'ingreso_hipotetico';
  const tarifa = ctx.montos.find((m) => m.porHora);
  const horas = leerHoras(ctx.n);
  const per = leerPeriodo(ctx.n, ctx.hoy);
  const objetivo: 'ahorro' | 'ingreso' = RE_VERBO_GANAR.test(partePregunta(ctx.n)) ? 'ingreso' : 'ahorro';
  const supuesto: Record<string, string | number> = { objetivo };
  if (tarifa) supuesto.tarifa_hora = tarifa.monto;
  if (tarifa?.moneda) supuesto.moneda = tarifa.moneda;
  if (horas.horas !== null) supuesto.horas = horas.horas;

  const faltantes: Faltante[] = [];
  if (!tarifa) faltantes.push({ dato: 'tarifa', detalle: t('La frase no dice cuánto se gana por hora.', "The sentence doesn't say the hourly rate.") });
  else if (tarifa.moneda === null) faltantes.push(...faltantesDeMonto(ctx, tarifa, { es: '', en: '' }));

  if (horas.horas === null) {
    faltantes.push({ dato: 'horas', detalle: t('La frase no dice cuántas horas de tiempo extra.', "The sentence doesn't say how many overtime hours.") });
  } else if (horas.porUnidad) {
    faltantes.push({
      dato: 'horas',
      detalle: t(
        `Las horas vienen «${horas.porUnidad}» y la frase no dice cuántos días o semanas.`,
        `The hours come "${horas.porUnidad}" and the sentence doesn't say how many days or weeks.`,
      ),
    });
  }
  if (!per.rango) {
    faltantes.push({ dato: 'periodo', detalle: t('La frase no dice cuándo fue el trabajo extra.', "The sentence doesn't say when the extra work happened.") });
  }
  if (faltantes.length || !tarifa || !tarifa.moneda || horas.horas === null || !per.rango) {
    return falta(ctx, forma, faltantes, supuesto);
  }

  const moneda = tarifa.moneda;
  const extra = redondear(horas.horas * tarifa.monto);
  const desde = per.rango.desde;
  const hasta = minFecha(per.hastaHoy ? ctx.hoy : per.rango.hasta, ctx.hoy);
  const lineas = deTipo(ctx.libro.lineas, objetivo).filter((l) => enRango(l, desde, hasta));
  const suma = sumar(lineas, moneda, ctx.tasas);
  if (suma.total === null) {
    return falta(
      ctx,
      forma,
      [
        {
          dato: 'tasa',
          detalle: t(
            `La tarifa viene en ${moneda} y el libro trae ${objetivo} en otra moneda: falta la tasa ${suma.sinTasa.join(', ')}.`,
            `The rate is in ${moneda} and the book has ${objetivo} in another currency: missing rate ${suma.sinTasa.join(', ')}.`,
          ),
        },
      ],
      supuesto,
    );
  }
  const real: Real = {
    disponible: true,
    cifra: { monto: suma.total, moneda },
    mide:
      objetivo === 'ahorro'
        ? t(`ahorro registrado en el libro del ${desde} al ${hasta}`, `savings recorded in the book from ${desde} to ${hasta}`)
        : t(`ingresos registrados en el libro del ${desde} al ${hasta}`, `income recorded in the book from ${desde} to ${hasta}`),
    lineas: suma.lineas,
  };
  const hip: Dinero = { monto: redondear(suma.total + extra), moneda };
  const periodo: Periodo = { desde, hasta, origen: 'frase', texto: per.hastaHoy ? `${per.rango.texto} … ${per.textoHastaHoy}` : per.rango.texto };
  const declaraciones = declaracionesComunes(ctx);
  declaraciones.push(t('Sin impuestos, descuentos ni recargo por hora extra: horas × tarifa tal como la frase la da.', 'No taxes, deductions or overtime premium: hours × rate exactly as the sentence gives it.'));
  if (objetivo === 'ahorro') {
    declaraciones.push(
      t(
        'Se supone que todo lo ganado de más habría quedado guardado; la frase no dice qué parte se habría gastado.',
        'All extra earnings are assumed to have been saved; the sentence does not say how much would have been spent.',
      ),
    );
  }
  declaraciones.push(
    t(
      `La cifra real cubre del inicio del trabajo (${desde}) hasta ${hasta}.`,
      `The real figure covers from the start of the work (${desde}) to ${hasta}.`,
    ),
  );
  const pasos = [
    `${horas.horas} h × ${fmt({ monto: tarifa.monto, moneda })} = ${fmt({ monto: extra, moneda })}`,
    t(`${objetivo === 'ahorro' ? 'Ahorro' : 'Ingreso'} real en el libro: ${fmt(real.cifra!)} (${real.lineas} línea(s))`, `Real ${objetivo === 'ahorro' ? 'savings' : 'income'} in the book: ${fmt(real.cifra!)} (${real.lineas} line(s))`),
    `${fmt(real.cifra!)} + ${fmt({ monto: extra, moneda })} = ${fmt(hip)}`,
  ];
  const resumen = objetivo === 'ahorro'
    ? t(`Habrías ahorrado ${fmt(hip)}: ${fmt(real.cifra!)} que aparecen en el libro más ${fmt({ monto: extra, moneda })} del tiempo extra.`, `You would have saved ${fmt(hip)}: ${fmt(real.cifra!)} in the book plus ${fmt({ monto: extra, moneda })} from overtime.`)
    : t(`Habrías ganado ${fmt(hip)}: ${fmt(real.cifra!)} que aparecen en el libro más ${fmt({ monto: extra, moneda })} del tiempo extra.`, `You would have earned ${fmt(hip)}: ${fmt(real.cifra!)} in the book plus ${fmt({ monto: extra, moneda })} from overtime.`);
  return { estado: 'calculado', forma, idioma: ctx.idioma, hipotetica: hip, real, diferencia: { monto: extra, moneda }, periodo, supuesto, pasos, declaraciones, resumen };
}

// ---------------------------------------------------------------- 4. porcentaje de los ingresos

function porcentajeIngresos(ctx: Contexto): Resultado {
  const { t } = ctx;
  const forma: Forma = 'porcentaje_ingresos';
  const pct = leerPorcentaje(ctx.n) as number;
  const per = leerPeriodo(ctx.n, ctx.hoy);
  const pregunta = partePregunta(ctx.n);
  const comparable: 'gasto' | 'ahorro' | null = RE_VERBO_GASTO.test(pregunta)
    ? 'gasto'
    : RE_VERBO_AHORRO.test(pregunta)
      ? 'ahorro'
      : RE_VERBO_GASTO.test(ctx.n)
        ? 'gasto'
        : RE_VERBO_AHORRO.test(ctx.n)
          ? 'ahorro'
          : null;
  const supuesto: Record<string, string | number> = { porcentaje: pct };
  if (comparable) supuesto.comparable = comparable;

  const faltantes: Faltante[] = [];
  if (!RE_BASE_INGRESOS.test(ctx.n)) {
    faltantes.push({ dato: 'base_del_porcentaje', detalle: t(`La frase no dice de qué es el ${pct}%.`, `The sentence doesn't say what the ${pct}% is of.`) });
  }
  let periodo: Periodo | null = null;
  if (per.rango) periodo = { ...per.rango, origen: 'frase' };
  else if (per.hastaHoy) faltantes.push(faltaPeriodoSinInicio(ctx, per.textoHastaHoy));
  else periodo = periodoPorOmision(ctx);
  if (faltantes.length || !periodo) return falta(ctx, forma, faltantes, supuesto);

  const hasta = minFecha(periodo.hasta, ctx.hoy);
  const ingresos = deTipo(ctx.libro.lineas, 'ingreso').filter((l) => enRango(l, periodo.desde, hasta));
  if (ingresos.length === 0) {
    return falta(
      ctx,
      forma,
      [
        {
          dato: 'base_del_porcentaje',
          detalle: t(`El libro no trae ingresos del ${periodo.desde} al ${hasta}.`, `The book has no income from ${periodo.desde} to ${hasta}.`),
        },
      ],
      supuesto,
    );
  }
  // Moneda del total: la que más líneas de ingreso tiene; empate → orden alfabético.
  const moneda = monedaMayoritaria(ingresos);
  const variasMonedas = new Set(ingresos.map((l) => l.moneda)).size > 1;
  const base = sumar(ingresos, moneda, ctx.tasas);
  if (base.total === null) {
    return falta(
      ctx,
      forma,
      [
        {
          dato: 'tasa',
          detalle: t(
            `Los ingresos vienen en varias monedas; para sumarlos en ${moneda} falta la tasa ${base.sinTasa.join(', ')}.`,
            `Income comes in several currencies; to add it up in ${moneda} the rate ${base.sinTasa.join(', ')} is missing.`,
          ),
        },
      ],
      supuesto,
    );
  }
  supuesto.moneda = moneda;
  supuesto.ingresos = base.total;
  const hip: Dinero = { monto: redondear((base.total * pct) / 100), moneda };
  const real: Real = comparable
    ? realDe(
        ctx,
        deTipo(ctx.libro.lineas, comparable).filter((l) => enRango(l, periodo.desde, hasta)),
        moneda,
        comparable === 'gasto'
          ? t(`gasto registrado en el libro del ${periodo.desde} al ${hasta}`, `spending recorded in the book from ${periodo.desde} to ${hasta}`)
          : t(`ahorro registrado en el libro del ${periodo.desde} al ${hasta}`, `savings recorded in the book from ${periodo.desde} to ${hasta}`),
      )
    : {
        disponible: false,
        mide: '',
        lineas: 0,
        motivo: t('La frase no dice si el porcentaje se compara con lo gastado o con lo ahorrado.', 'The sentence does not say whether to compare with spending or savings.'),
      };
  const diferencia = conDiferencia(hip, real);
  const declaraciones = declaracionesComunes(ctx);
  declaraciones.push(
    t(
      'Ingresos = solo líneas de tipo «ingreso»; ventas y remesas quedan fuera de la base (ley de la casa, 19 dic).',
      'Income = only lines of type "ingreso"; sales (venta) and remittances (remesa) stay out of the base (house law, Dec 19).',
    ),
  );
  if (variasMonedas) {
    declaraciones.push(t(`Los ingresos venían en varias monedas; se sumaron en ${moneda} con las tasas dadas.`, `Income came in several currencies; it was added up in ${moneda} with the given rates.`));
  }
  if (periodo.origen === 'mes_en_curso_por_omision') {
    declaraciones.push(t('La frase no trae periodo: se usó el mes en curso hasta hoy.', 'The sentence has no period: the current month up to today was used.'));
  }
  const pasos = [
    t(`Ingresos del ${periodo.desde} al ${hasta}: ${fmt({ monto: base.total, moneda })} (${base.lineas} línea(s))`, `Income from ${periodo.desde} to ${hasta}: ${fmt({ monto: base.total, moneda })} (${base.lineas} line(s))`),
    `${fmt({ monto: base.total, moneda })} × ${pct}% = ${fmt(hip)}`,
    real.disponible && real.cifra
      ? t(`${comparable === 'gasto' ? 'Gasto' : 'Ahorro'} real en el libro: ${fmt(real.cifra)} (${real.lineas} línea(s))`, `Real ${comparable === 'gasto' ? 'spending' : 'savings'} in the book: ${fmt(real.cifra)} (${real.lineas} line(s))`)
      : t(`Cifra real: no disponible. ${real.motivo}`, `Real figure: not available. ${real.motivo}`),
  ];
  const verboEs = comparable === 'ahorro' ? 'ahorrados' : 'gastados';
  const verboEn = comparable === 'ahorro' ? 'saved' : 'spent';
  const resumen = t(
    `El ${pct}% de tus ingresos son ${fmt(hip)}` + (real.cifra ? `; en el libro aparecen ${fmt(real.cifra)} ${verboEs} en ese periodo.` : '.'),
    `${pct}% of your income is ${fmt(hip)}` + (real.cifra ? `; the book shows ${fmt(real.cifra)} ${verboEn} in that period.` : '.'),
  );
  return { estado: 'calculado', forma, idioma: ctx.idioma, hipotetica: hip, real, diferencia, periodo, supuesto, pasos, declaraciones, resumen };
}

