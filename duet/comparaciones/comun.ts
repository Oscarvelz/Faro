// Piezas comunes a las tres formas: contexto, formato, ventana, faltantes, moneda común y el resultado comparado.
// `fmt`, `armarVentana`, `primeraFecha` y la cerca del historial siguen a los de duet/derivadas/comun.ts
// (rama duet/derivadas-v1, 66f5493); lo demás es nuevo.

import { diferenciaDias } from './fechas.ts';
import { type LibroLeido, type LineaLeida, monedaObjetivo, redondear } from './libro.ts';
import { codigoMoneda } from './texto.ts';
import { RE_PERIODO_ELIPTICO, RE_PERIODO_NO_RESUELTO, leerPeriodos, ventanaTresMeses } from './periodo.ts';
import type { Dinero, Faltante, Forma, Idioma, Lado, Medida, Opciones, Resultado, ResultadoComparado, Ventana } from './tipos.ts';

export interface Contexto {
  readonly n: string;
  readonly hoy: string;
  readonly idioma: Idioma;
  readonly t: (es: string, en: string) => string;
  readonly libro: LibroLeido;
  readonly tasas: Opciones['tasas'];
  /** La moneda que pide la frase («en córdobas»), o null. */
  readonly monedaFrase: string | null;
  readonly sentido: 'mas' | 'menos';
}

/** Lo que el lado trae de la frase. */
export interface LadoFrase {
  readonly nombre: string;
  readonly marcas: readonly string[];
}

export function fmt(d: Dinero): string {
  const [ent, dec] = Math.abs(d.monto).toFixed(2).split('.');
  return `${d.monto < 0 ? '-' : ''}${ent.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec} ${d.moneda}`;
}

/** Orden de los faltantes (ver LEEME): lado; clase o registro; ciudadano o cuenta; deuda o saldo; periodo; historial; tasa. */
const ORDEN: Readonly<Record<Faltante['dato'], number>> = {
  lado: 0, medida: 1, gasto: 2, ingreso: 2, ahorro: 2, registro: 2, ciudadano: 3, cuenta: 3, deuda: 4, saldo: 4, periodo: 5, historial: 6, tasa: 7,
};

export function falta(ctx: Contexto, forma: Forma | null, faltantes: Faltante[], supuesto: Record<string, string | number>): Resultado {
  const orden = faltantes
    .map((f, i) => ({ f, i }))
    .sort((x, y) => ORDEN[x.f.dato] - ORDEN[y.f.dato] || ladoN(x.f.lado) - ladoN(y.f.lado) || x.i - y.i)
    .map((x) => x.f);
  const lista = orden.map((f) => f.detalle).join(' ');
  return {
    estado: 'falta_dato',
    forma,
    idioma: ctx.idioma,
    faltantes: orden,
    supuesto,
    resumen: ctx.t(`No puedo compararlo sin un dato. ${lista}`, `I can't compare it without some data. ${lista}`),
  };
}

function ladoN(l: 'a' | 'b' | null): number {
  return l === 'a' ? 0 : l === 'b' ? 1 : 2;
}

/** La primera fecha del libro (cualquier tipo, hasta hoy), o null si el libro está vacío. */
export function primeraFecha(ctx: Contexto): string | null {
  return ctx.libro.lineas.reduce<string | null>((a, l) => (l.fecha <= ctx.hoy && (a === null || l.fecha < a) ? l.fecha : a), null);
}

/** Arma la ventana; recorta su fin a hoy (y lo dice). */
export function armarVentana(ctx: Contexto, desde: string, hasta: string, origen: Ventana['origen'], texto: string): { ventana: Ventana; recortada: boolean } {
  const recortada = hasta > ctx.hoy;
  const fin = recortada ? ctx.hoy : hasta;
  return { ventana: { desde, hasta: fin, dias: Math.max(0, diferenciaDias(desde, fin) + 1), origen, texto }, recortada };
}

/** La ventana está cubierta si el libro empieza en su primer día o antes. */
export function faltaHistorial(ctx: Contexto, v: Ventana): Faltante | null {
  const primera = primeraFecha(ctx);
  if (primera !== null && primera <= v.desde) return null;
  return {
    dato: 'historial',
    lado: null,
    detalle: ctx.t(
      `La ventana va del ${v.desde} al ${v.hasta}, y el libro ${primera ? `empieza el ${primera}` : 'está vacío'}: no la cubre entera.`,
      `The window runs from ${v.desde} to ${v.hasta}, and the book ${primera ? `starts on ${primera}` : 'is empty'}: it doesn't cover it fully.`,
    ),
  };
}

export interface LecturaPeriodo {
  /** El periodo de la frase, si nombra uno solo. */
  readonly periodo: { desde: string; hasta: string; texto: string } | null;
  /** Lo que falta si el periodo no se puede fijar o hay más de uno. */
  readonly faltante: Faltante | null;
  /** Todos los trozos de periodo de la frase, para quitarlos de los lados. */
  readonly textos: readonly string[];
  /** Cuántos periodos nombra la frase (los que se fijan, más el elíptico). */
  readonly cuantos: number;
}

/** Los periodos de la frase: uno solo, ninguno, o lo que falta («las vacaciones», «el pasado», dos periodos). */
export function leerPeriodo(ctx: Contexto): LecturaPeriodo {
  const ps = leerPeriodos(ctx.n, ctx.hoy);
  const textos = ps.map((p) => p.texto);
  const el = RE_PERIODO_ELIPTICO.exec(ctx.n);
  const cuantos = ps.length + (el ? 1 : 0);
  const nr = RE_PERIODO_NO_RESUELTO.exec(ctx.n);
  if (nr) {
    return { periodo: null, cuantos, textos: [...textos, nr[0]], faltante: { dato: 'periodo', lado: null, detalle: ctx.t(`«${nr[0]}» no se puede fijar en fechas.`, `"${nr[0]}" can't be pinned to dates.`) } };
  }
  if (el && ps.length === 0) {
    return { periodo: null, cuantos, textos: [...textos, el[0]], faltante: { dato: 'periodo', lado: null, detalle: ctx.t(`«${el[0]}» no dice qué periodo.`, `"${el[0]}" doesn't say which period.`) } };
  }
  if (cuantos > 1) {
    const todos = el ? [...textos, el[0]] : textos;
    return {
      periodo: null,
      cuantos,
      textos: todos,
      faltante: {
        dato: 'periodo',
        lado: null,
        detalle: ctx.t(
          `La frase nombra ${cuantos} periodos (${todos.map((x) => `«${x}»`).join(', ')}); esta comparación usa uno solo, el mismo para los dos lados.`,
          `The sentence names ${cuantos} periods (${todos.map((x) => `"${x}"`).join(', ')}); this comparison uses only one, the same for both sides.`,
        ),
      },
    };
  }
  if (ps.length === 1) return { periodo: { desde: ps[0].desde, hasta: ps[0].hasta, texto: ps[0].texto }, faltante: null, textos, cuantos };
  return { periodo: null, faltante: null, textos, cuantos };
}

/** C1: la ventana del periodo de la frase o, sin periodo, los tres meses completos antes del mes de hoy. */
export function ventanaFrentes(ctx: Contexto, p: LecturaPeriodo): { ventana: Ventana; recortada: boolean } {
  if (p.periodo) return armarVentana(ctx, p.periodo.desde, p.periodo.hasta, 'frase', p.periodo.texto);
  const { desde, hasta } = ventanaTresMeses(ctx.hoy);
  return armarVentana(ctx, desde, hasta, 'tres_meses_por_omision', '');
}

/**
 * C2 y C3. Saldo o deuda (`corte` = true): del inicio del libro hasta hoy, o hasta el fin del periodo de la frase.
 * Flujo (prestado, recibido): el periodo de la frase, o del inicio del libro hasta hoy.
 */
export function ventanaLibro(ctx: Contexto, p: LecturaPeriodo, corte: boolean): { ventana: Ventana; recortada: boolean } {
  const inicio = primeraFecha(ctx) ?? ctx.hoy;
  if (p.periodo) {
    return corte
      ? armarVentana(ctx, inicio < p.periodo.hasta ? inicio : p.periodo.hasta, p.periodo.hasta, 'frase', p.periodo.texto)
      : armarVentana(ctx, p.periodo.desde, p.periodo.hasta, 'frase', p.periodo.texto);
  }
  return armarVentana(ctx, inicio, ctx.hoy, 'todo_el_libro', '');
}

export function enVentana(lineas: readonly LineaLeida[], v: Ventana): LineaLeida[] {
  return lineas.filter((l) => l.fecha >= v.desde && l.fecha <= v.hasta);
}

/** La moneda común de la comparación: la de la frase; si no, la única o la mayoritaria de las líneas de los dos lados. */
export function monedaComun(ctx: Contexto, lineas: readonly LineaLeida[]): { moneda: string; porque: 'frase' | 'unica' | 'mayoritaria' | 'sin_lineas' } {
  const m = monedaObjetivo(lineas, ctx.monedaFrase);
  return m ?? { moneda: 'USD', porque: 'sin_lineas' };
}

/** Declaraciones de la moneda común y de las tasas usadas. */
export function declararMoneda(ctx: Contexto, m: { moneda: string; porque: string }, lineas: readonly LineaLeida[]): string[] {
  const out: string[] = [];
  const otras = [...new Set(lineas.map((l) => l.moneda))].filter((x) => x !== m.moneda);
  if (m.porque === 'frase') out.push(ctx.t(`Las dos cifras van en ${m.moneda}, como pide la frase.`, `Both figures are in ${m.moneda}, as the sentence asks.`));
  if (m.porque === 'mayoritaria') {
    out.push(ctx.t(
      `Las líneas traen varias monedas; las dos cifras van en ${m.moneda}, la de más líneas (supuesto declarado, sin ley de la casa).`,
      `The lines come in several currencies; both figures are in ${m.moneda}, the one with most lines (declared assumption, no house law).`,
    ));
  }
  if (m.porque === 'sin_lineas') {
    out.push(ctx.t('Ningún lado trae líneas en la ventana: las dos cifras son cero.', 'Neither side has lines in the window: both figures are zero.'));
  }
  for (const o of otras) {
    const tasa = (ctx.tasas ?? []).find((x) => x.de && x.a && x.tasa > 0 && codigoMoneda(x.de) === o && codigoMoneda(x.a) === m.moneda);
    if (tasa) out.push(ctx.t(`Tasa usada: 1 ${o} = ${tasa.tasa} ${m.moneda} (dada en la entrada; nunca se invierte ni se encadena).`, `Rate used: 1 ${o} = ${tasa.tasa} ${m.moneda} (given in the input; never inverted or chained).`));
  }
  return out;
}

/** La declaración de la ventana. */
export function declararVentana(ctx: Contexto, v: Ventana, recortada: boolean, corte: boolean): string[] {
  const out: string[] = [];
  if (v.origen === 'tres_meses_por_omision') {
    out.push(ctx.t(
      `Ventana por omisión: los tres meses completos antes del mes de hoy, del ${v.desde} al ${v.hasta} (${v.dias} días), la misma para los dos frentes.`,
      `Default window: the three full months before today's month, from ${v.desde} to ${v.hasta} (${v.dias} days), the same for both fronts.`,
    ));
  } else if (v.origen === 'todo_el_libro') {
    out.push(ctx.t(
      `Ventana: todo el libro hasta hoy, del ${v.desde} al ${v.hasta}, la misma para los dos lados (supuesto declarado, sin ley de la casa).`,
      `Window: the whole book up to today, from ${v.desde} to ${v.hasta}, the same for both sides (declared assumption, no house law).`,
    ));
  } else if (corte) {
    out.push(ctx.t(
      `Corte de la frase («${v.texto}»): las líneas del inicio del libro hasta el ${v.hasta}, el mismo corte para los dos lados.`,
      `Cut-off from the sentence ("${v.texto}"): the lines from the start of the book to ${v.hasta}, the same cut-off for both sides.`,
    ));
  } else {
    out.push(ctx.t(
      `Ventana de la frase («${v.texto}»): del ${v.desde} al ${v.hasta} (${v.dias} días), la misma para los dos lados.`,
      `Window from the sentence ("${v.texto}"): from ${v.desde} to ${v.hasta} (${v.dias} days), the same for both sides.`,
    ));
  }
  if (recortada) out.push(ctx.t(`El periodo pasa de hoy: la ventana se corta en hoy (${ctx.hoy}).`, `The period runs past today: the window is cut at today (${ctx.hoy}).`));
  return out;
}

/** Declaraciones comunes: líneas ilegibles y futuras. */
export function declaracionesComunes(ctx: Contexto): string[] {
  const out: string[] = [];
  if (ctx.libro.descartadas > 0) {
    out.push(ctx.t(
      `${ctx.libro.descartadas} línea(s) del libro no se pudieron leer (fecha, monto o moneda) y quedan fuera de toda cifra.`,
      `${ctx.libro.descartadas} book line(s) could not be read (date, amount or currency) and are left out of every figure.`,
    ));
  }
  const futuras = ctx.libro.lineas.filter((l) => l.fecha > ctx.hoy).length;
  if (futuras > 0) {
    out.push(ctx.t(
      `${futuras} línea(s) con fecha después de hoy (${ctx.hoy}) quedan fuera de toda cifra.`,
      `${futuras} line(s) dated after today (${ctx.hoy}) are left out of every figure.`,
    ));
  }
  return out;
}

/** Arma el resultado comparado: mayor, respuesta, diferencia y resumen, con las dos cifras siempre. */
export function comparar(
  ctx: Contexto,
  forma: Forma,
  medida: Medida,
  a: Lado,
  b: Lado,
  ventana: Ventana,
  supuesto: Record<string, string | number>,
  pasos: string[],
  declaraciones: string[],
  queMide: [string, string],
): ResultadoComparado {
  const { t } = ctx;
  const dif = redondear(Math.abs(a.cifra.monto - b.cifra.monto));
  const mayor: 'a' | 'b' | 'empate' = dif === 0 ? 'empate' : a.cifra.monto > b.cifra.monto ? 'a' : 'b';
  const respuesta: 'a' | 'b' | 'empate' = mayor === 'empate' ? 'empate' : ctx.sentido === 'mas' ? mayor : mayor === 'a' ? 'b' : 'a';
  const moneda = a.cifra.moneda;
  const diferencia: Dinero = { monto: dif, moneda };
  const etiqueta = (l: Lado) => `${l.nombre} ${fmt(l.cifra)}${l.registro === 'sin_registro' ? t(' (sin registro en el libro)', ' (no record in the book)') : ''}`;
  const periodo = ventana.origen === 'todo_el_libro'
    ? t(`todo el libro hasta ${ventana.hasta}`, `the whole book up to ${ventana.hasta}`)
    : t(`del ${ventana.desde} al ${ventana.hasta}`, `from ${ventana.desde} to ${ventana.hasta}`);
  let resumen: string;
  if (respuesta === 'empate') {
    resumen = t(
      `Empate en ${queMide[0]}: ${etiqueta(a)} y ${etiqueta(b)}, ${periodo}.`,
      `A tie in ${queMide[1]}: ${etiqueta(a)} and ${etiqueta(b)}, ${periodo}.`,
    );
  } else {
    const gana = respuesta === 'a' ? a : b;
    const otro = respuesta === 'a' ? b : a;
    resumen = t(
      `${ctx.sentido === 'mas' ? 'Más' : 'Menos'} ${queMide[0]}: ${gana.nombre}. ${etiqueta(gana)} contra ${etiqueta(otro)}, diferencia ${fmt(diferencia)}, ${periodo}.`,
      `${ctx.sentido === 'mas' ? 'More' : 'Less'} ${queMide[1]}: ${gana.nombre}. ${etiqueta(gana)} against ${etiqueta(otro)}, difference ${fmt(diferencia)}, ${periodo}.`,
    );
  }
  if (respuesta === 'empate') {
    declaraciones.push(t('El empate es una respuesta, no una falta: las dos cifras son iguales a dos decimales.', 'A tie is an answer, not a gap: both figures are equal to two decimals.'));
  }
  declaraciones.push(t('Montos a dos decimales.', 'Amounts to two decimals.'));
  return {
    estado: 'comparado',
    forma,
    idioma: ctx.idioma,
    medida,
    a,
    b,
    ventana,
    sentido: ctx.sentido,
    mayor,
    respuesta,
    diferencia,
    supuesto,
    pasos,
    declaraciones,
    resumen,
  };
}
