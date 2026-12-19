// Piezas comunes a todas las formas: contexto, formato, faltantes, cifra real.

import { type Monto, codigoMoneda, leerNombreCuenta } from './frase.ts';
import {
  type LibroLeido,
  type LineaLeida,
  SIGNO_EN_CUENTA,
  cuentasMencionadas,
  cuentasQueCasan,
  deCuenta,
  redondear,
  sumar,
} from './libro.ts';
import type { ContextoCasa, Dinero, Faltante, Forma, Idioma, Opciones, Periodo, Real, Resultado } from './tipos.ts';
import { inicioDeMes } from './fechas.ts';


export interface Contexto {
  readonly n: string;
  readonly hoy: string;
  readonly idioma: Idioma;
  readonly t: (es: string, en: string) => string;
  readonly libro: LibroLeido;
  readonly tasas: Opciones['tasas'];
  readonly montos: readonly Monto[];
  /** Contexto de la casa (toque del 19 dic). */
  readonly contexto?: ContextoCasa;
  /** Declaraciones del uso del contexto; las formas las heredan en declaracionesComunes. */
  readonly avisos: string[];
}

/**
 * La moneda por omisión de la casa, si se puede usar: hay una, y todas las líneas
 * legibles del libro están en ella. Si no se puede, devuelve null.
 */
export function monedaPorOmision(ctx: Contexto): string | null {
  const m = ctx.contexto?.monedaPorOmision;
  if (!m) return null;
  const codigo = codigoMoneda(m);
  if (codigo === 'PESOS') return null;
  const monedas = new Set(ctx.libro.lineas.map((l) => l.moneda));
  if (monedas.size > 1 || (monedas.size === 1 && !monedas.has(codigo))) return null;
  return codigo;
}

/** Un monto sin moneda toma la moneda por omisión si se puede; el uso se declara una vez. */
export function conMonedaPorOmision(ctx: Contexto, m: Monto): Monto {
  if (m.moneda !== null) return m;
  const codigo = monedaPorOmision(ctx);
  if (!codigo) {
    if (ctx.contexto?.monedaPorOmision) {
      avisar(ctx, ctx.t(
        `La casa dio ${ctx.contexto.monedaPorOmision} como moneda por omisión, pero el libro no es de esa sola moneda: no se usó.`,
        `The house gave ${ctx.contexto.monedaPorOmision} as the default currency, but the book is not in that single currency: it was not used.`,
      ));
    }
    return m;
  }
  avisar(ctx, ctx.t(
    `El monto ${m.monto} no traía moneda; se usó ${codigo}, la moneda por omisión que dio la casa (el libro es de una sola moneda).`,
    `The amount ${m.monto} had no currency; ${codigo} was used, the default currency given by the house (the book is in a single currency).`,
  ));
  return { ...m, moneda: codigo };
}

export function avisar(ctx: Contexto, texto: string): void {
  if (!ctx.avisos.includes(texto)) ctx.avisos.push(texto);
}

export function fmt(d: Dinero): string {
  const [ent, dec] = Math.abs(d.monto).toFixed(2).split('.');
  return `${d.monto < 0 ? '-' : ''}${ent.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec} ${d.moneda}`;
}

export function falta(ctx: Contexto, forma: Forma, faltantes: Faltante[], supuesto: Record<string, string | number>): Resultado {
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

export function declaracionesComunes(ctx: Contexto): string[] {
  const d: string[] = [...ctx.avisos];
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

export function periodoPorOmision(ctx: Contexto): Periodo {
  return { desde: inicioDeMes(ctx.hoy), hasta: ctx.hoy, origen: 'mes_en_curso_por_omision', texto: '' };
}

export function minFecha(a: string, b: string): string {
  return a < b ? a : b;
}

export function primerMonto(ctx: Contexto): Monto | undefined {
  return ctx.montos.find((m) => !m.porHora);
}

export function faltantesDeMonto(ctx: Contexto, m: Monto | undefined, que: { es: string; en: string }): Faltante[] {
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

export function realDe(ctx: Contexto, lineas: LineaLeida[], moneda: string, mide: string): Real {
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

export function conDiferencia(hip: Dinero, real: Real): Dinero | undefined {
  if (!real.disponible || !real.cifra || real.cifra.moneda !== hip.moneda) return undefined;
  return { monto: redondear(hip.monto - real.cifra.monto), moneda: hip.moneda };
}

export function faltaPeriodoSinInicio(ctx: Contexto, texto: string): Faltante {
  return {
    dato: 'periodo',
    detalle: ctx.t(
      `La frase dice «${texto}» pero no desde cuándo.`,
      `The sentence says "${texto}" but not since when.`,
    ),
  };
}

// ---------------------------------------------------------------- cuenta y saldo (formas 2 y 5)

/**
 * La cuenta de la frase: la nombrada tras «cuenta de…»/«… account», o una cuenta del
 * libro mencionada tal cual. Si no hay una sola, devuelve el faltante.
 */
export function resolverCuenta(
  ctx: Contexto,
  texto: string,
  supuesto: Record<string, string | number>,
): { cuenta: string } | { faltante: Faltante } {
  const { t } = ctx;
  const nombre = leerNombreCuenta(texto);
  if (nombre) {
    supuesto.cuenta_en_frase = nombre;
    const casan = cuentasQueCasan(ctx.libro.lineas, nombre);
    if (casan.length === 1) return { cuenta: casan[0] };
    if (casan.length === 0) {
      return { faltante: { dato: 'cuenta', detalle: t(`La cuenta «${nombre}» no aparece en el libro.`, `The account "${nombre}" is not in the book.`) } };
    }
    return { faltante: { dato: 'cuenta', detalle: t(`«${nombre}» casa con varias cuentas: ${casan.join(', ')}.`, `"${nombre}" matches several accounts: ${casan.join(', ')}.`) } };
  }
  const menc = cuentasMencionadas(ctx.libro.lineas, texto);
  if (menc.length === 1) return { cuenta: menc[0] };
  if (menc.length > 1) {
    return { faltante: { dato: 'cuenta', detalle: t(`La frase nombra varias cuentas: ${menc.join(', ')}.`, `The sentence names several accounts: ${menc.join(', ')}.`) } };
  }
  // Toque del 19 dic: la frase no nombra cuenta; si la casa dio un punto de medida de cuenta, se usa.
  const pm = ctx.contexto?.puntoDeMedida;
  if (pm && 'cuenta' in pm) {
    supuesto.cuenta_del_contexto = pm.cuenta;
    const casan = cuentasQueCasan(ctx.libro.lineas, pm.cuenta);
    if (casan.length === 1) {
      avisar(ctx, t(
        `La frase no dice en qué cuenta; se usó el punto de medida que dio la casa: ${casan[0]}.`,
        `The sentence doesn't say which account; the measuring point given by the house was used: ${casan[0]}.`,
      ));
      return { cuenta: casan[0] };
    }
    return {
      faltante: {
        dato: 'cuenta',
        detalle: casan.length === 0
          ? t(`La frase no dice en qué cuenta, y la del contexto («${pm.cuenta}») no aparece en el libro.`, `The sentence doesn't say which account, and the context's ("${pm.cuenta}") is not in the book.`)
          : t(`La frase no dice en qué cuenta, y la del contexto («${pm.cuenta}») casa con varias: ${casan.join(', ')}.`, `The sentence doesn't say which account, and the context's ("${pm.cuenta}") matches several: ${casan.join(', ')}.`),
      },
    };
  }
  return { faltante: { dato: 'cuenta', detalle: t('La frase no dice en qué cuenta.', "The sentence doesn't say which account.") } };
}

export interface Saldo {
  readonly saldo: number;
  readonly moneda: string;
  readonly lineas: readonly LineaLeida[];
}

/**
 * Saldo de la cuenta según el libro hasta hoy: suma con signo. `signoDado` fija el signo de
 * una línea concreta cuando la frase lo dice (forma 5: lo prestado o comprado sale).
 */
export function saldoCuenta(
  ctx: Contexto,
  cuenta: string,
  signoDado?: { linea: LineaLeida; signo: 1 | -1 },
): Saldo | { faltante: Faltante } {
  const { t } = ctx;
  const lineas = deCuenta(ctx.libro.lineas, cuenta).filter((l) => l.fecha <= ctx.hoy);
  const signo = (l: LineaLeida): 1 | -1 | null =>
    signoDado && l === signoDado.linea ? signoDado.signo : (SIGNO_EN_CUENTA[l.tipo] ?? null);
  const monedas = [...new Set(lineas.map((l) => l.moneda))];
  if (monedas.length !== 1) {
    return {
      faltante: {
        dato: 'saldo',
        detalle:
          monedas.length === 0
            ? t(`El libro no trae líneas de la cuenta ${cuenta} hasta hoy.`, `The book has no lines for the account ${cuenta} up to today.`)
            : t(`La cuenta ${cuenta} trae líneas en varias monedas (${monedas.join(', ')}).`, `The account ${cuenta} has lines in several currencies (${monedas.join(', ')}).`),
      },
    };
  }
  const sinSigno = lineas.filter((l) => signo(l) === null);
  if (sinSigno.length > 0) {
    const tipos = [...new Set(sinSigno.map((l) => l.tipo))].join(', ');
    return {
      faltante: {
        dato: 'saldo',
        detalle: t(
          `La cuenta ${cuenta} trae ${sinSigno.length} línea(s) de tipo ${tipos}, y no sé si suman o restan al saldo.`,
          `The account ${cuenta} has ${sinSigno.length} line(s) of type ${tipos}, and I don't know whether they add to or subtract from the balance.`,
        ),
      },
    };
  }
  const saldo = redondear(lineas.reduce((s, l) => s + (signo(l) as number) * l.monto, 0));
  return { saldo, moneda: monedas[0], lineas };
}

/** Texto común de la declaración de saldo. */
export function declaracionSaldo(ctx: Contexto): string {
  return ctx.t(
    'Saldo según el libro = suma con signo de las líneas de la cuenta hasta hoy (ingreso, venta, remesa recibida y ahorro suman; gasto, abono y remesa enviada restan; «remesa» sin dirección, deuda y préstamo no tienen signo). El libro no trae saldo de apertura: se supone que la cuenta empezó en cero.',
    'Balance per the book = signed sum of the account lines up to today (ingreso, venta, remesa_recibida and ahorro add; gasto, abono and remesa_enviada subtract; undirected remesa, deuda and préstamo have no sign). The book has no opening balance: the account is assumed to start at zero.',
  );
}

/** La moneda con más líneas; empate → orden alfabético. */
export function monedaMayoritaria(lineas: readonly LineaLeida[]): string {
  const cuenta = new Map<string, number>();
  for (const l of lineas) cuenta.set(l.moneda, (cuenta.get(l.moneda) ?? 0) + 1);
  return [...cuenta.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
}
