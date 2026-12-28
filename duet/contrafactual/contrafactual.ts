// Módulo de contrafactuales de Faro, primera tajada.
// Calcula sobre el libro lo que habría pasado con un supuesto dado. Nunca
// asienta, nunca borra, nunca crea borradores, nunca modifica la entrada,
// nunca lee el reloj, nunca inventa una tasa ni un dato que la frase no trae.

import { diferenciaDias, fechaISO, inicioDeMes, sumarMeses } from './fechas.ts';
import {
  type Frecuencia,
  type Monto,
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
import {
  type LibroLeido,
  type LineaLeida,
  SIGNO_EN_CUENTA,
  buscarTasa,
  cuentasMencionadas,
  cuentasQueCasan,
  deCuenta,
  deTipo,
  enRango,
  leerLibro,
  redondear,
  sumar,
} from './libro.ts';
import type {
  Dinero,
  Faltante,
  Forma,
  Idioma,
  Linea,
  Opciones,
  Periodo,
  Real,
  Resultado,
} from './tipos.ts';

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

  if (!marca.contrafactual) {
    return {
      estado: 'no_es_contrafactual',
      idioma,
      motivo: t('La frase no trae la marca «si hubiera…».', 'The sentence has no "if I had…" marker.'),
    };
  }
  if (marca.negativa) {
    return {
      estado: 'forma_no_reconocida',
      idioma,
      motivo: t(
        'Contrafactual negativo («si no hubiera…»): fuera de las cuatro formas de esta tajada.',
        'Negative counterfactual ("if I hadn\'t…"): outside the four forms of this slice.',
      ),
    };
  }

  const ctx: Contexto = {
    n,
    hoy,
    idioma,
    t,
    libro: leerLibro(libro),
    tasas: opciones.tasas,
    montos: leerMontos(n),
  };

  const tarifa = ctx.montos.find((m) => m.porHora);
  if (tarifa || RE_TIEMPO_EXTRA.test(n)) return ingresoHipotetico(ctx);
  if (leerPorcentaje(n) !== null) return porcentajeIngresos(ctx);
  if (leerFrecuencia(n) !== null) return ahorroPeriodico(ctx);
  if (ctx.montos.length > 0 && (RE_VERBO_DEPOSITO.test(n) || leerNombreCuenta(n) !== null)) return depositoUnico(ctx);

  return {
    estado: 'forma_no_reconocida',
    idioma,
    motivo: t(
      'Es un contrafactual, pero no casa con ninguna de las cuatro formas (ahorro periódico, depósito único, ingreso hipotético, porcentaje de los ingresos).',
      'It is a counterfactual, but it matches none of the four forms (periodic saving, single deposit, hypothetical income, percentage of income).',
    ),
  };
}

// ---------------------------------------------------------------- contexto común

interface Contexto {
  readonly n: string;
  readonly hoy: string;
  readonly idioma: Idioma;
  readonly t: (es: string, en: string) => string;
  readonly libro: LibroLeido;
  readonly tasas: Opciones['tasas'];
  readonly montos: readonly Monto[];
}

function fmt(d: Dinero): string {
  const [ent, dec] = Math.abs(d.monto).toFixed(2).split('.');
  return `${d.monto < 0 ? '-' : ''}${ent.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec} ${d.moneda}`;
}

function falta(ctx: Contexto, forma: Forma, faltantes: Faltante[], supuesto: Record<string, string | number>): Resultado {
  const lista = faltantes.map((f) => f.detalle).join(' ');
  return {
    estado: 'falta_dato',
    forma,
    idioma: ctx.idioma,
    faltantes,
    supuesto,
    resumen: ctx.t(`No puedo calcularlo sin un dato. ${lista}`, `I can't work it out without some data. ${lista}`),
  };
}

function declaracionesComunes(ctx: Contexto): string[] {
  const d: string[] = [];
  if (ctx.libro.descartadas > 0) {
    d.push(
      ctx.t(
        `${ctx.libro.descartadas} línea(s) del libro sin fecha, monto o moneda válidos quedaron fuera de toda cifra.`,
        `${ctx.libro.descartadas} book line(s) without a valid date, amount or currency were left out of every figure.`,
      ),
    );
  }
  return d;
}

function periodoPorOmision(ctx: Contexto): Periodo {
  return { desde: inicioDeMes(ctx.hoy), hasta: ctx.hoy, origen: 'mes_en_curso_por_omision', texto: '' };
}

function minFecha(a: string, b: string): string {
  return a < b ? a : b;
}

function primerMonto(ctx: Contexto): Monto | undefined {
  return ctx.montos.find((m) => !m.porHora);
}

function faltantesDeMonto(ctx: Contexto, m: Monto | undefined, que: { es: string; en: string }): Faltante[] {
  if (!m) return [{ dato: 'monto', detalle: ctx.t(`La frase no dice ${que.es}.`, `The sentence doesn't say ${que.en}.`) }];
  if (m.moneda === null) {
    return [
      {
        dato: 'moneda',
        detalle: ctx.t(
          `El monto ${m.monto} no trae moneda (dólares, córdobas…).`,
          `The amount ${m.monto} has no currency (dollars, córdobas…).`,
        ),
      },
    ];
  }
  return [];
}

function realDe(ctx: Contexto, lineas: LineaLeida[], moneda: string, mide: string): Real {
  const s = sumar(lineas, moneda, ctx.tasas);
  if (s.total === null) {
    return {
      disponible: false,
      mide,
      lineas: s.lineas,
      motivo: ctx.t(`Falta la tasa ${s.sinTasa.join(', ')}.`, `Missing exchange rate ${s.sinTasa.join(', ')}.`),
    };
  }
  return { disponible: true, cifra: { monto: s.total, moneda }, mide, lineas: s.lineas };
}

function conDiferencia(hip: Dinero, real: Real): Dinero | undefined {
  if (!real.disponible || !real.cifra || real.cifra.moneda !== hip.moneda) return undefined;
  return { monto: redondear(hip.monto - real.cifra.monto), moneda: hip.moneda };
}

function faltaPeriodoSinInicio(ctx: Contexto, texto: string): Faltante {
  return {
    dato: 'periodo',
    detalle: ctx.t(
      `La frase dice «${texto}» pero no desde cuándo.`,
      `The sentence says "${texto}" but not since when.`,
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

  // La cuenta: la nombrada en la frase, o una cuenta del libro mencionada tal cual.
  const nombre = leerNombreCuenta(ctx.n);
  let cuenta: string | null = null;
  if (nombre) {
    supuesto.cuenta_en_frase = nombre;
    const casan = cuentasQueCasan(ctx.libro.lineas, nombre);
    if (casan.length === 1) cuenta = casan[0];
    else if (casan.length === 0) {
      faltantes.push({ dato: 'cuenta', detalle: t(`La cuenta «${nombre}» no aparece en el libro.`, `The account "${nombre}" is not in the book.`) });
    } else {
      faltantes.push({ dato: 'cuenta', detalle: t(`«${nombre}» casa con varias cuentas: ${casan.join(', ')}.`, `"${nombre}" matches several accounts: ${casan.join(', ')}.`) });
    }
  } else {
    const menc = cuentasMencionadas(ctx.libro.lineas, ctx.n);
    if (menc.length === 1) cuenta = menc[0];
    else if (menc.length > 1) {
      faltantes.push({ dato: 'cuenta', detalle: t(`La frase nombra varias cuentas: ${menc.join(', ')}.`, `The sentence names several accounts: ${menc.join(', ')}.`) });
    } else {
      faltantes.push({ dato: 'cuenta', detalle: t('La frase no dice en qué cuenta.', "The sentence doesn't say which account.") });
    }
  }

  let saldo: number | null = null;
  let monedaCuenta: string | null = null;
  let lineasCuenta: LineaLeida[] = [];
  if (cuenta) {
    supuesto.cuenta = cuenta;
    lineasCuenta = deCuenta(ctx.libro.lineas, cuenta).filter((l) => l.fecha <= ctx.hoy);
    const monedas = [...new Set(lineasCuenta.map((l) => l.moneda))];
    const sinSigno = lineasCuenta.filter((l) => (SIGNO_EN_CUENTA[l.tipo] ?? null) === null);
    if (monedas.length !== 1) {
      faltantes.push({
        dato: 'saldo',
        detalle: monedas.length === 0
          ? t(`El libro no trae líneas de la cuenta ${cuenta} hasta hoy.`, `The book has no lines for the account ${cuenta} up to today.`)
          : t(`La cuenta ${cuenta} trae líneas en varias monedas (${monedas.join(', ')}).`, `The account ${cuenta} has lines in several currencies (${monedas.join(', ')}).`),
      });
    } else if (sinSigno.length > 0) {
      const tipos = [...new Set(sinSigno.map((l) => l.tipo))].join(', ');
      faltantes.push({
        dato: 'saldo',
        detalle: t(
          `La cuenta ${cuenta} trae ${sinSigno.length} línea(s) de tipo ${tipos}, y no sé si suman o restan al saldo.`,
          `The account ${cuenta} has ${sinSigno.length} line(s) of type ${tipos}, and I don't know whether they add to or subtract from the balance.`,
        ),
      });
    } else {
      monedaCuenta = monedas[0];
      saldo = redondear(lineasCuenta.reduce((s, l) => s + (SIGNO_EN_CUENTA[l.tipo] as number) * l.monto, 0));
      supuesto.moneda_cuenta = monedaCuenta;
    }
  }

  let tasa: number | null = null;
  if (dep?.moneda && monedaCuenta) {
    tasa = buscarTasa(ctx.tasas, dep.moneda, monedaCuenta);
    if (tasa === null) {
      faltantes.push({
        dato: 'tasa',
        detalle: t(
          `El depósito viene en ${dep.moneda} y la cuenta ${cuenta} está en ${monedaCuenta}: falta la tasa ${dep.moneda}→${monedaCuenta}.`,
          `The deposit is in ${dep.moneda} and the account ${cuenta} is in ${monedaCuenta}: missing the ${dep.moneda}→${monedaCuenta} rate.`,
        ),
      });
    }
  }
  if (faltantes.length || !dep || saldo === null || !monedaCuenta || tasa === null || !cuenta) {
    return falta(ctx, forma, faltantes, supuesto);
  }

  const convertido = redondear(dep.monto * tasa);
  const hip: Dinero = { monto: redondear(saldo + convertido), moneda: monedaCuenta };
  const real: Real = {
    disponible: true,
    cifra: { monto: saldo, moneda: monedaCuenta },
    mide: t(`saldo de ${cuenta} según el libro hasta ${ctx.hoy}`, `balance of ${cuenta} per the book up to ${ctx.hoy}`),
    lineas: lineasCuenta.length,
  };
  const declaraciones = declaracionesComunes(ctx);
  declaraciones.push(
    t(
      'Saldo según el libro = suma con signo de las líneas de la cuenta hasta hoy (ingreso, venta, remesa y ahorro suman; gasto y abono restan). El libro no trae saldo de apertura: se supone que la cuenta empezó en cero.',
      'Balance per the book = signed sum of the account lines up to today (ingreso, venta, remesa and ahorro add; gasto and abono subtract). The book has no opening balance: the account is assumed to start at zero.',
    ),
  );
  declaraciones.push(t('Sin intereses: la fecha del depósito no cambia la cifra.', 'No interest: the deposit date does not change the figure.'));
  if (tasa !== 1) {
    declaraciones.push(t(`Tasa usada: 1 ${dep.moneda} = ${tasa} ${monedaCuenta} (dada en la entrada).`, `Rate used: 1 ${dep.moneda} = ${tasa} ${monedaCuenta} (given in the input).`));
  }
  if (per.vezPasada) {
    const ultima = lineasCuenta.reduce<string | null>((a, l) => (a === null || l.fecha > a ? l.fecha : a), null);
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
      ? `${fmt({ monto: dep.monto, moneda: dep.moneda! })} × ${tasa} = ${fmt({ monto: convertido, moneda: monedaCuenta })}`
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
  const cuenta = new Map<string, number>();
  for (const l of ingresos) cuenta.set(l.moneda, (cuenta.get(l.moneda) ?? 0) + 1);
  const moneda = [...cuenta.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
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
      'Ingresos = líneas de tipo «ingreso». Ventas y remesas no entran en la base.',
      'Income = lines of type "ingreso". Sales (venta) and remittances (remesa) are not in the base.',
    ),
  );
  if (cuenta.size > 1) {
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

