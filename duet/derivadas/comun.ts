// Piezas comunes a las tres formas: contexto, formato, ventana, faltantes, cifras.

import { diferenciaDias } from './fechas.ts';
import { type LibroLeido, type LineaLeida, casaMarcas, monedaObjetivo, sumar } from './libro.ts';
import { type PeriodoLeido, RE_PERIODO_ELIPTICO, RE_PERIODO_NO_RESUELTO, leerPeriodos, ventanaTresMeses } from './periodo.ts';
import type { Clase, Dinero, Faltante, Forma, Idioma, Opciones, Resultado, Ventana } from './tipos.ts';

export interface Contexto {
  readonly n: string;
  readonly hoy: string;
  readonly idioma: Idioma;
  readonly t: (es: string, en: string) => string;
  readonly libro: LibroLeido;
  readonly tasas: Opciones['tasas'];
}

export function fmt(d: Dinero): string {
  const [ent, dec] = Math.abs(d.monto).toFixed(2).split('.');
  return `${d.monto < 0 ? '-' : ''}${ent.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec} ${d.moneda}`;
}

export const NOMBRE_CLASE: Readonly<Record<Clase, [string, string]>> = {
  gasto: ['gasto', 'spending'],
  ingreso: ['ingreso', 'income'],
  ahorro: ['ahorro', 'saving'],
};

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

/** Lo que se busca, en palabras: «gasto de «café»» o «todo el gasto». */
export function queSeMide(ctx: Contexto, clase: Clase, marcas: readonly string[]): string {
  const [es, en] = NOMBRE_CLASE[clase];
  return marcas.length
    ? ctx.t(`${es} de «${marcas.join(' ')}»`, `${en} on "${marcas.join(' ')}"`)
    : ctx.t(`todo el ${es}`, `all ${en}`);
}

/** Las líneas de la clase que casan con las marcas, con fecha hasta hoy. La clase es el tipo exacto de la línea. */
export function lineasDe(ctx: Contexto, clase: Clase, marcas: readonly string[]): LineaLeida[] {
  return ctx.libro.lineas.filter((l) => l.tipo === clase && l.fecha <= ctx.hoy && casaMarcas(l, marcas));
}

export function enVentana(lineas: readonly LineaLeida[], v: Ventana): LineaLeida[] {
  return lineas.filter((l) => l.fecha >= v.desde && l.fecha <= v.hasta);
}

/** Cerca primera: sin ninguna línea de la clase y las marcas en todo el libro, falta ese dato (gasto, ingreso o ahorro). */
export function faltaClase(ctx: Contexto, clase: Clase, marcas: readonly string[]): Faltante | null {
  if (lineasDe(ctx, clase, marcas).length > 0) return null;
  return {
    dato: clase,
    detalle: ctx.t(
      `El libro no trae ningún ${queSeMide(ctx, clase, marcas).replace(/^todo el /, '')}, en ninguna fecha.`,
      `The book has no ${queSeMide(ctx, clase, marcas).replace(/^all /, '')} on any date.`,
    ),
  };
}

/** Arma la ventana: recorta su fin a hoy (y lo dice). */
export function armarVentana(ctx: Contexto, desde: string, hasta: string, origen: Ventana['origen'], texto: string): { ventana: Ventana; recortada: boolean } {
  const recortada = hasta > ctx.hoy;
  const fin = recortada ? ctx.hoy : hasta;
  return { ventana: { desde, hasta: fin, dias: diferenciaDias(desde, fin) + 1, origen, texto }, recortada };
}

export function ventanaPorOmision(ctx: Contexto): Ventana {
  const { desde, hasta } = ventanaTresMeses(ctx.hoy);
  return armarVentana(ctx, desde, hasta, 'tres_meses_por_omision', '').ventana;
}

/** La primera fecha del libro (cualquier tipo, hasta hoy), o null si el libro está vacío. */
export function primeraFecha(ctx: Contexto): string | null {
  return ctx.libro.lineas.reduce<string | null>((a, l) => (l.fecha <= ctx.hoy && (a === null || l.fecha < a) ? l.fecha : a), null);
}

/** La ventana está cubierta si el libro empieza en su primer día o antes. */
export function faltaHistorial(ctx: Contexto, v: Ventana): Faltante | null {
  const primera = primeraFecha(ctx);
  if (primera !== null && primera <= v.desde) return null;
  return {
    dato: 'historial',
    detalle: ctx.t(
      `La ventana va del ${v.desde} al ${v.hasta}, y el libro ${primera ? `empieza el ${primera}` : 'está vacío'}: no la cubre entera.`,
      `The window runs from ${v.desde} to ${v.hasta}, and the book ${primera ? `starts on ${primera}` : 'is empty'}: it doesn't cover it fully.`,
    ),
  };
}

export type LecturaVentana =
  | { readonly ventana: Ventana; readonly recortada: boolean; readonly textos: readonly string[] }
  | { readonly faltante: Faltante; readonly textos: readonly string[] };

/**
 * D1 y D2: una sola ventana. La de la frase si nombra un periodo; ninguna → los tres meses
 * completos antes del mes de hoy; un periodo que no se fija, uno elíptico o dos periodos → falta el periodo.
 */
export function ventanaUnica(ctx: Contexto, excluir: readonly string[] = []): LecturaVentana {
  // Tajada 2: los trozos de horizonte o fecha de meta se quitan antes de leer la ventana. Sin `excluir`
  // (las formas D1 y D2) la lectura es la misma de la tajada 1.
  let n = ctx.n;
  for (const x of excluir) if (x) n = n.split(x).join(' ');
  const ps = leerPeriodos(n, ctx.hoy);
  const textos = ps.map((p) => p.texto);
  const nr = RE_PERIODO_NO_RESUELTO.exec(n);
  if (nr) {
    return { textos: [...textos, nr[0]], faltante: { dato: 'periodo', detalle: ctx.t(`«${nr[0]}» no se puede fijar en fechas.`, `"${nr[0]}" can't be pinned to dates.`) } };
  }
  const el = RE_PERIODO_ELIPTICO.exec(n);
  if (el) {
    return { textos: [...textos, el[0]], faltante: { dato: 'periodo', detalle: ctx.t(`«${el[0]}» no dice qué periodo.`, `"${el[0]}" doesn't say which period.`) } };
  }
  if (ps.length > 1) {
    return {
      textos,
      faltante: {
        dato: 'periodo',
        detalle: ctx.t(
          `La frase nombra ${ps.length} periodos (${textos.map((x) => `«${x}»`).join(', ')}); esta forma usa uno solo.`,
          `The sentence names ${ps.length} periods (${textos.map((x) => `"${x}"`).join(', ')}); this form uses only one.`,
        ),
      },
    };
  }
  if (ps.length === 1) {
    const p: PeriodoLeido = ps[0];
    return { ...armarVentana(ctx, p.desde, p.hasta, 'frase', p.texto), textos };
  }
  return { ventana: ventanaPorOmision(ctx), recortada: false, textos };
}

export type Suma =
  | { readonly cifras: readonly Dinero[]; readonly moneda: string; readonly porque: 'frase' | 'unica' | 'mayoritaria' }
  | { readonly faltante: Faltante };

/**
 * Suma varios grupos de líneas en una misma moneda: la de la frase, la única, o la mayoritaria
 * de todas las líneas del cálculo (si el cálculo no tiene líneas, la de `respaldo`). Monedas
 * distintas solo se juntan con su tasa dada; si falta, se nombra el par exacto.
 */
export function sumarEnUnaMoneda(
  ctx: Contexto,
  grupos: readonly (readonly LineaLeida[])[],
  monedaFrase: string | null,
  respaldo: readonly LineaLeida[],
): Suma {
  const todas = grupos.flat();
  const obj = monedaObjetivo(todas, monedaFrase) ?? monedaObjetivo(respaldo, null);
  if (!obj) {
    return { faltante: { dato: 'tasa', detalle: ctx.t('No hay ninguna línea de la que tomar la moneda.', 'There is no line to take the currency from.') } };
  }
  const sinTasa = new Set<string>();
  const cifras: Dinero[] = [];
  for (const g of grupos) {
    const s = sumar(g, obj.moneda, ctx.tasas);
    s.sinTasa.forEach((p) => sinTasa.add(p));
    cifras.push({ monto: s.total ?? NaN, moneda: obj.moneda });
  }
  if (sinTasa.size) {
    return {
      faltante: {
        dato: 'tasa',
        detalle: ctx.t(
          `Las líneas del cálculo vienen en varias monedas; para sumarlas en ${obj.moneda} falta la tasa ${[...sinTasa].join(', ')}.`,
          `The lines in the calculation come in several currencies; to add them up in ${obj.moneda} the rate ${[...sinTasa].join(', ')} is missing.`,
        ),
      },
    };
  }
  return { cifras, moneda: obj.moneda, porque: obj.porque };
}

export function declaracionesComunes(ctx: Contexto, moneda: { moneda: string; porque: 'frase' | 'unica' | 'mayoritaria' }, usoTasas: boolean): string[] {
  const d: string[] = [];
  const { t } = ctx;
  if (ctx.libro.descartadas > 0) {
    d.push(t(
      `${ctx.libro.descartadas} línea(s) del libro sin fecha, monto o moneda válidos quedaron fuera de toda cifra.`,
      `${ctx.libro.descartadas} book line(s) without a valid date, amount or currency were left out of every figure.`,
    ));
  }
  const futuras = ctx.libro.lineas.filter((l) => l.fecha > ctx.hoy).length;
  if (futuras > 0) {
    d.push(t(`${futuras} línea(s) con fecha posterior a hoy (${ctx.hoy}) quedaron fuera.`, `${futuras} line(s) dated after today (${ctx.hoy}) were left out.`));
  }
  if (moneda.porque === 'frase') d.push(t(`Cifras en ${moneda.moneda}, la moneda que pide la frase.`, `Figures in ${moneda.moneda}, the currency the sentence asks for.`));
  if (moneda.porque === 'mayoritaria') {
    d.push(t(
      `Las líneas traen varias monedas; se suma en ${moneda.moneda}, la que más líneas trae, con las tasas dadas tal cual (sin invertir ni encadenar).`,
      `The lines come in several currencies; they are added in ${moneda.moneda}, the one with the most lines, using the given rates as they are (never inverted or chained).`,
    ));
  } else if (usoTasas) {
    d.push(t('Las tasas dadas se usan tal cual: nunca se invierten ni se encadenan.', 'Given rates are used as they are: never inverted or chained.'));
  }
  d.push(t('Montos redondeados a dos decimales; porcentajes a un decimal.', 'Amounts rounded to two decimals; percentages to one decimal.'));
  return d;
}

export function declaracionVentana(ctx: Contexto, v: Ventana, recortada: boolean): string {
  const { t } = ctx;
  const base = v.origen === 'frase'
    ? t(`Ventana: «${v.texto}», del ${v.desde} al ${v.hasta} (${v.dias} días).`, `Window: "${v.texto}", from ${v.desde} to ${v.hasta} (${v.dias} days).`)
    : t(
      `Ventana declarada: los tres meses completos antes del mes de hoy, del ${v.desde} al ${v.hasta} (${v.dias} días).`,
      `Declared window: the three full months before the current month, from ${v.desde} to ${v.hasta} (${v.dias} days).`,
    );
  return recortada
    ? base + t(' El periodo sigue después de hoy; la ventana se corta en hoy.', ' The period runs past today; the window stops at today.')
    : base;
}

/** ¿Usó alguna línea una tasa? (hay más de una moneda entre las líneas sumadas) */
export function huboConversion(lineas: readonly LineaLeida[], moneda: string): boolean {
  return lineas.some((l) => l.moneda !== moneda);
}
