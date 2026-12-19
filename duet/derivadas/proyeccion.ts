// Tajada 2 · Forma D4, la proyección de un frente: «A este ritmo, ¿cuánto gastaré en comida en un año?»,
// «Si sigo así, ¿cuánto gasto en transporte al mes?», «At this rate, how much will I spend on food in a year?».
// La cerca primera: una proyección nunca se sirve como cifra del libro. Todo resultado lleva su base
// (ventana, ritmo, división, horizonte) y una declaración de proyección; sin ellas la cifra no sale.

import {
  type Contexto,
  declaracionVentana,
  declaracionesComunes,
  enVentana,
  falta,
  faltaClase,
  faltaHistorial,
  fmt,
  huboConversion,
  lineasDe,
  queSeMide,
  sumarEnUnaMoneda,
  ventanaUnica,
} from './comun.ts';
import { RE_FUTURO, RE_PROYECCION, VACIAS_PROYECCION, leerHorizonte } from './horizonte.ts';
import { redondear } from './libro.ts';
import { DIAS_UNIDAD, mesesCompletos } from './ritmo.ts';
import { leerClase, leerMonedaFrase, leerUnidades, marcas } from './texto.ts';
import type { BaseProyeccion, Clase, Dinero, Faltante, Horizonte, Resultado, Ventana } from './tipos.ts';

/** La clase de una frase de proyección: los verbos en futuro o en gerundio mandan; si no, la de la D1. */
export function claseProyeccion(n: string): { clase: Clase; porOmision: boolean } {
  if (/\b(gastare|gastaremos|voy a gastar|gastando|will i spend|am i going to spend|i'm going to spend|i will spend|i'll spend|keep spending)\b/.test(n)) return { clase: 'gasto', porOmision: false };
  if (/\b(ahorrare|voy a ahorrar|ahorrando|will i save|keep saving)\b/.test(n)) return { clase: 'ahorro', porOmision: false };
  if (/\b(ganare|voy a ganar|ganando|will i earn|will i make|keep earning)\b/.test(n)) return { clase: 'ingreso', porOmision: false };
  return leerClase(n);
}

/** Las marcas de una frase de proyección: las de la tajada 1, sin las palabras propias de estas formas. */
export function marcasProyeccion(n: string, quitar: readonly string[]): string[] {
  const extra = [RE_PROYECCION.exec(n)?.[0] ?? '', RE_FUTURO.exec(n)?.[0] ?? ''];
  return marcas(n, [...quitar, ...extra]).filter((w) => !VACIAS_PROYECCION.has(w));
}

/**
 * La base de la proyección, con la ley de la D1: horizonte en meses → ritmo mensual (ventana de meses completos:
 * total ÷ meses; otra ventana: total ÷ días × 365/12); horizonte en días → ritmo diario (total ÷ días de la ventana).
 * Devuelve la base y la cifra proyectada sin redondear.
 */
export function armarBase(total: Dinero, lineas: number, v: Ventana, h: Horizonte): { base: BaseProyeccion; proyectado: number } {
  const meses = mesesCompletos(v.desde, v.hasta);
  if (h.tipo === 'meses') {
    const porMes = meses !== null ? total.monto / meses : (total.monto / v.dias) * DIAS_UNIDAD.mes;
    return {
      base: {
        ventana: v,
        total,
        lineas,
        ritmo: { monto: redondear(porMes), moneda: total.moneda },
        ritmoPor: 'mes',
        division: meses !== null ? 'meses' : 'dias',
        ...(meses !== null ? { meses } : {}),
        horizonte: h,
      },
      proyectado: porMes * h.n,
    };
  }
  const porDia = total.monto / v.dias;
  return {
    base: { ventana: v, total, lineas, ritmo: { monto: redondear(porDia), moneda: total.moneda }, ritmoPor: 'dia', division: 'dias', horizonte: h },
    proyectado: porDia * h.n,
  };
}

/**
 * La declaración de proyección. Comprueba que la base esté entera (ventana, ritmo, división, horizonte);
 * si falta una pieza, lanza: la cifra no sale sin su base declarada.
 */
export function declararProyeccion(ctx: Contexto, b: BaseProyeccion): string {
  const ok =
    b && b.ventana && /^\d{4}-\d{2}-\d{2}$/.test(b.ventana.desde) && /^\d{4}-\d{2}-\d{2}$/.test(b.ventana.hasta) && b.ventana.dias > 0 &&
    b.total && Number.isFinite(b.total.monto) && b.ritmo && Number.isFinite(b.ritmo.monto) &&
    (b.ritmoPor === 'mes' || b.ritmoPor === 'dia') && (b.division === 'meses' || b.division === 'dias') &&
    b.horizonte && b.horizonte.n >= 0 && (b.horizonte.tipo === 'meses' || b.horizonte.tipo === 'dias');
  if (!ok) throw new Error('proyección sin base completa: la cifra no sale');
  const { t } = ctx;
  const v = b.ventana;
  const div = b.division === 'meses'
    ? t(`división por meses (${fmt(b.total)} ÷ ${b.meses} meses completos)`, `division by months (${fmt(b.total)} ÷ ${b.meses} full months)`)
    : b.ritmoPor === 'mes'
      ? t(`división por días (${fmt(b.total)} ÷ ${v.dias} días × 365/12)`, `division by days (${fmt(b.total)} ÷ ${v.dias} days × 365/12)`)
      : t(`división por días (${fmt(b.total)} ÷ ${v.dias} días)`, `division by days (${fmt(b.total)} ÷ ${v.dias} days)`);
  const hz = b.horizonte.tipo === 'meses'
    ? t(`${b.horizonte.n} mes(es) («${b.horizonte.texto}»)`, `${b.horizonte.n} month(s) ("${b.horizonte.texto}")`)
    : b.horizonte.hasta
      ? t(`${b.horizonte.n} día(s), de mañana al ${b.horizonte.hasta} («${b.horizonte.texto}»)`, `${b.horizonte.n} day(s), from tomorrow to ${b.horizonte.hasta} ("${b.horizonte.texto}")`)
      : t(`${b.horizonte.n} día(s) («${b.horizonte.texto}»)`, `${b.horizonte.n} day(s) ("${b.horizonte.texto}")`);
  return t(
    `Proyección, no cifra del libro. Base: ventana medida del ${v.desde} al ${v.hasta} (${v.dias} días, ${b.lineas} línea(s), ${fmt(b.total)}); ritmo ${fmt(b.ritmo)} por ${b.ritmoPor === 'mes' ? 'mes' : 'día'}, ${div}; horizonte ${hz}.`,
    `Projection, not a book figure. Basis: measured window ${v.desde} to ${v.hasta} (${v.dias} days, ${b.lineas} line(s), ${fmt(b.total)}); rate ${fmt(b.ritmo)} per ${b.ritmoPor === 'mes' ? 'month' : 'day'}, ${div}; horizon ${hz}.`,
  );
}

export function proyeccion(ctx: Contexto): Resultado {
  const { t } = ctx;
  const supuesto: Record<string, string | number> = {};
  const { clase, porOmision } = claseProyeccion(ctx.n);
  const unidades = leerUnidades(ctx.n);
  const hz = leerHorizonte(ctx.n, ctx.hoy, unidades);
  const textoHz = hz ? ('horizonte' in hz ? hz.horizonte.texto : hz.texto) : '';
  const lv = ventanaUnica(ctx, [textoHz, ...unidades.map((u) => u.texto)]);
  const mf = leerMonedaFrase(ctx.n);
  const mk = marcasProyeccion(ctx.n, [textoHz, ...unidades.map((u) => u.texto), ...lv.textos, mf?.texto ?? '']);
  supuesto.clase = clase;
  if (mk.length) supuesto.marcas = mk.join(' ');
  if (mf) supuesto.moneda_pedida = mf.moneda;

  // Cercas, en el orden del encargo: el frente sin líneas, la ventana (periodo, historial), el horizonte; la tasa al sumar.
  const faltantes: Faltante[] = [];
  const fc = faltaClase(ctx, clase, mk);
  if (fc) faltantes.push(fc);
  if ('faltante' in lv) faltantes.push(lv.faltante);
  else {
    supuesto.ventana = `${lv.ventana.desde}…${lv.ventana.hasta}`;
    const fh = faltaHistorial(ctx, lv.ventana);
    if (fh) faltantes.push(fh);
  }
  if (!hz) {
    faltantes.push({
      dato: 'horizonte',
      detalle: t(
        unidades.length > 1 ? 'La frase nombra varias unidades y ningún horizonte; no sé hasta cuándo proyectar.' : 'La frase no dice hasta cuándo proyectar (en un mes, en un año, hasta marzo…).',
        unidades.length > 1 ? 'The sentence names several units and no horizon; I don\'t know how far to project.' : "The sentence doesn't say how far ahead to project (in a month, in a year, by March…).",
      ),
    });
  } else if ('faltante' in hz) {
    faltantes.push({ dato: 'horizonte', detalle: t(`El horizonte no se resuelve: ${hz.faltante}.`, `The horizon can't be resolved: ${hz.faltante.replace('ya pasó', 'has already passed').replace('no se puede fijar en fechas', "can't be pinned to dates")}.`) });
  } else {
    supuesto.horizonte = hz.horizonte.tipo === 'meses' ? `${hz.horizonte.n} mes(es)` : `${hz.horizonte.n} día(s)`;
  }
  if (faltantes.length || 'faltante' in lv || !hz || !('horizonte' in hz)) return falta(ctx, 'proyeccion', faltantes, supuesto);

  const v = lv.ventana;
  const todas = lineasDe(ctx, clase, mk);
  const lineas = enVentana(todas, v);
  const s = sumarEnUnaMoneda(ctx, [lineas], mf?.moneda ?? null, todas);
  if ('faltante' in s) return falta(ctx, 'proyeccion', [s.faltante], supuesto);
  const total: Dinero = { monto: s.cifras[0].monto, moneda: s.moneda };
  const { base, proyectado } = armarBase(total, lineas.length, v, hz.horizonte);
  const p: Dinero = { monto: redondear(proyectado), moneda: s.moneda };
  const que = queSeMide(ctx, clase, mk);

  // La declaración de proyección va primero; sin ella (base incompleta) declararProyeccion lanza y la cifra no sale.
  const declaraciones = [declararProyeccion(ctx, base), ...declaracionesComunes(ctx, s, huboConversion(lineas, s.moneda))];
  declaraciones.push(declaracionVentana(ctx, v, lv.recortada));
  declaraciones.push(t(
    'Proyección = ritmo × horizonte, sin intereses, sin inflación, sin cambios de precio: supone que el ritmo de la ventana sigue igual.',
    'Projection = rate × horizon, no interest, no inflation, no price changes: it assumes the window\'s rate stays the same.',
  ));
  if (hz.horizonte.tipo === 'dias') {
    declaraciones.push(t('Con horizonte en días (semanas, días o hasta una fecha) se usa el ritmo diario de la ventana.', 'With a horizon in days (weeks, days or up to a date) the window\'s daily rate is used.'));
  }
  if (porOmision) declaraciones.push(t('La frase no dice si es gasto, ingreso o ahorro; se lee como gasto.', "The sentence doesn't say spending, income or saving; it is read as spending."));
  if (lineas.length === 0) declaraciones.push(t('Ninguna línea de esta categoría cae en la ventana; como el libro la cubre, el ritmo es cero.', 'No line of this category falls in the window; since the book covers it, the rate is zero.'));

  const pasos = [
    t(`${que[0].toUpperCase()}${que.slice(1)} del ${v.desde} al ${v.hasta}: ${fmt(total)} (${lineas.length} línea(s))`, `${que[0].toUpperCase()}${que.slice(1)} from ${v.desde} to ${v.hasta}: ${fmt(total)} (${lineas.length} line(s))`),
    base.ritmoPor === 'mes'
      ? base.division === 'meses'
        ? t(`${fmt(total)} ÷ ${base.meses} meses = ${fmt(base.ritmo)} por mes`, `${fmt(total)} ÷ ${base.meses} months = ${fmt(base.ritmo)} per month`)
        : t(`${fmt(total)} ÷ ${v.dias} días × 30.4167 = ${fmt(base.ritmo)} por mes`, `${fmt(total)} ÷ ${v.dias} days × 30.4167 = ${fmt(base.ritmo)} per month`)
      : t(`${fmt(total)} ÷ ${v.dias} días = ${fmt(base.ritmo)} por día`, `${fmt(total)} ÷ ${v.dias} days = ${fmt(base.ritmo)} per day`),
    base.ritmoPor === 'mes'
      ? t(`ritmo mensual × ${hz.horizonte.n} mes(es) = ${fmt(p)}`, `monthly rate × ${hz.horizonte.n} month(s) = ${fmt(p)}`)
      : t(`ritmo diario × ${hz.horizonte.n} día(s) = ${fmt(p)}`, `daily rate × ${hz.horizonte.n} day(s) = ${fmt(p)}`),
  ];
  const resumen = t(
    `Proyección, no cifra del libro: a este ritmo, ${que} ≈ ${fmt(p)} («${hz.horizonte.texto}»), con ${fmt(base.ritmo)} por ${base.ritmoPor === 'mes' ? 'mes' : 'día'} medidos del ${v.desde} al ${v.hasta}.`,
    `Projection, not a book figure: at this rate, ${que} ≈ ${fmt(p)} ("${hz.horizonte.texto}"), at ${fmt(base.ritmo)} per ${base.ritmoPor === 'mes' ? 'month' : 'day'} measured from ${v.desde} to ${v.hasta}.`,
  );
  return {
    estado: 'calculado',
    forma: 'proyeccion',
    idioma: ctx.idioma,
    esProyeccion: true,
    clase,
    marcas: mk,
    proyectada: p,
    base,
    supuesto,
    pasos,
    declaraciones,
    resumen,
  };
}
