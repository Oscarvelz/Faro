// Tajada 2 · Forma D5, el alcance de una meta: «¿Llego a mil dólares ahorrados para marzo?»,
// «Si sigo ahorrando así, ¿junto los 2.000 para diciembre?», «Will I reach 1,000 saved by March?».
// Acumulado hasta hoy (del libro) + ritmo de ahorro de la ventana × días hasta la fecha (proyección).
// Tres respuestas: llega (con el margen), no llega (con lo que falta), o falta el dato que lo impide.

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
import { diasDespues, leerCifraMeta, leerFechaLimite } from './horizonte.ts';
import { redondear } from './libro.ts';
import { armarBase, declararProyeccion, marcasProyeccion } from './proyeccion.ts';
import { leerMonedaFrase } from './texto.ts';
import type { Dinero, Faltante, Horizonte, Resultado } from './tipos.ts';

export function meta(ctx: Contexto): Resultado {
  const { t } = ctx;
  const supuesto: Record<string, string | number> = {};
  const clase = 'ahorro' as const;
  const fl = leerFechaLimite(ctx.n, ctx.hoy);
  const textoFecha = fl ? ('noResuelta' in fl ? fl.noResuelta : fl.texto) : '';
  const sinFecha = textoFecha ? ctx.n.split(textoFecha).join(' ') : ctx.n;
  const cm = leerCifraMeta(sinFecha);
  const lv = ventanaUnica(ctx, [textoFecha, cm?.texto ?? '']);
  const mf = leerMonedaFrase(sinFecha);
  const mk = marcasProyeccion(ctx.n, [textoFecha, cm?.texto ?? '', ...lv.textos, mf?.texto ?? '']);
  supuesto.clase = clase;
  if (mk.length) supuesto.marcas = mk.join(' ');
  if (cm) supuesto.meta = cm.monto;
  if (fl && 'fecha' in fl) supuesto.fecha = fl.fecha;

  // Cercas: el ahorro sin líneas, la meta, la fecha, la ventana (periodo, historial); la tasa al sumar.
  const faltantes: Faltante[] = [];
  const fc = faltaClase(ctx, clase, mk);
  if (fc) faltantes.push(fc);
  if (!cm) faltantes.push({ dato: 'meta', detalle: t('La frase no dice la cifra de la meta.', "The sentence doesn't say the goal amount.") });
  if (!fl) {
    faltantes.push({ dato: 'fecha', detalle: t('La frase no dice para cuándo (para marzo, antes de fin de año…).', "The sentence doesn't say by when (by March, by the end of the year…).") });
  } else if ('pasada' in fl) {
    faltantes.push({
      dato: 'fecha',
      detalle: t(`«${fl.texto}» es el ${fl.pasada}, que ya pasó: no se proyecta hacia atrás.`, `"${fl.texto}" is ${fl.pasada}, which has already passed: no projecting backwards.`),
    });
  } else if ('noResuelta' in fl) {
    faltantes.push({ dato: 'fecha', detalle: t(`«${fl.noResuelta}» no se puede fijar en fechas.`, `"${fl.noResuelta}" can't be pinned to dates.`) });
  }
  if ('faltante' in lv) faltantes.push(lv.faltante);
  else {
    supuesto.ventana = `${lv.ventana.desde}…${lv.ventana.hasta}`;
    const fh = faltaHistorial(ctx, lv.ventana);
    if (fh) faltantes.push(fh);
  }
  if (faltantes.length || !cm || !fl || !('fecha' in fl) || 'faltante' in lv) return falta(ctx, 'meta', faltantes, supuesto);

  const v = lv.ventana;
  const todas = lineasDe(ctx, clase, mk);
  const enV = enVentana(todas, v);
  const monedaMeta = cm.moneda ?? mf?.moneda ?? null;
  const s = sumarEnUnaMoneda(ctx, [todas, enV], monedaMeta, todas);
  if ('faltante' in s) return falta(ctx, 'meta', [s.faltante], supuesto);
  const acumulado: Dinero = { monto: s.cifras[0].monto, moneda: s.moneda };
  const totalV: Dinero = { monto: s.cifras[1].monto, moneda: s.moneda };
  const objetivo: Dinero = { monto: cm.monto, moneda: s.moneda };
  const h: Horizonte = { tipo: 'dias', n: diasDespues(ctx.hoy, fl.fecha), texto: fl.texto, hasta: fl.fecha };
  const { base, proyectado } = armarBase(totalV, enV.length, v, h);
  const proyectada: Dinero = { monto: redondear(acumulado.monto + proyectado), moneda: s.moneda };
  const llega = proyectada.monto >= objetivo.monto;
  const dif: Dinero = { monto: redondear(Math.abs(proyectada.monto - objetivo.monto)), moneda: s.moneda };
  const que = queSeMide(ctx, clase, mk);

  const declaraciones = [declararProyeccion(ctx, base), ...declaracionesComunes(ctx, s, huboConversion(todas, s.moneda))];
  declaraciones.push(declaracionVentana(ctx, v, lv.recortada));
  declaraciones.push(t(
    `Acumulado = todo el ${que.replace(/^todo el /, '')} asentado hasta hoy (${acumulado.monto === 0 ? 'ninguna línea' : `${todas.length} línea(s)`}); no se restan retiros: el libro no tiene un tipo de retiro de ahorro.`,
    `Accumulated = all ${que.replace(/^all /, '')} recorded up to today (${todas.length} line(s)); no withdrawals are subtracted: the book has no savings-withdrawal type.`,
  ));
  declaraciones.push(t(
    `Lo que falta se proyecta con el ritmo diario de la ventana × ${h.n} día(s), de mañana al ${fl.fecha}; supone que el ritmo sigue igual.`,
    `The rest is projected at the window's daily rate × ${h.n} day(s), from tomorrow to ${fl.fecha}; it assumes the rate stays the same.`,
  ));
  if ('porOmision' in fl && fl.porOmision.includes('anio')) {
    declaraciones.push(t(`«${fl.texto}» sin año se lee como el próximo de ese nombre: ${fl.fecha.slice(0, 7)}.`, `"${fl.texto}" without a year is read as the next one of that name: ${fl.fecha.slice(0, 7)}.`));
  }
  if ('porOmision' in fl && fl.porOmision.includes('dia')) {
    declaraciones.push(t(`Un mes sin día se lee hasta su último día: ${fl.fecha}.`, `A month without a day is read up to its last day: ${fl.fecha}.`));
  }
  if (!cm.moneda && !mf) declaraciones.push(t(`La meta no trae moneda; se lee en ${s.moneda}, la moneda del ahorro.`, `The goal has no currency; it is read in ${s.moneda}, the savings currency.`));
  if (acumulado.monto >= objetivo.monto) declaraciones.push(t('El ahorro asentado ya alcanza la meta hoy.', 'The recorded savings already reach the goal today.'));

  const pasos = [
    t(`Acumulado hasta hoy (${que}): ${fmt(acumulado)} (${todas.length} línea(s))`, `Accumulated up to today (${que}): ${fmt(acumulado)} (${todas.length} line(s))`),
    t(`Ritmo: ${fmt(totalV)} del ${v.desde} al ${v.hasta} ÷ ${v.dias} días = ${fmt(base.ritmo)} por día`, `Rate: ${fmt(totalV)} from ${v.desde} to ${v.hasta} ÷ ${v.dias} days = ${fmt(base.ritmo)} per day`),
    t(`${fmt(acumulado)} + ritmo diario × ${h.n} día(s) = ${fmt(proyectada)} al ${fl.fecha}`, `${fmt(acumulado)} + daily rate × ${h.n} day(s) = ${fmt(proyectada)} by ${fl.fecha}`),
    llega
      ? t(`${fmt(proyectada)} − ${fmt(objetivo)} = ${fmt(dif)} de margen`, `${fmt(proyectada)} − ${fmt(objetivo)} = ${fmt(dif)} margin`)
      : t(`${fmt(objetivo)} − ${fmt(proyectada)} = ${fmt(dif)} por juntar`, `${fmt(objetivo)} − ${fmt(proyectada)} = ${fmt(dif)} short`),
  ];
  const resumen = llega
    ? t(
      `Proyección, no cifra del libro: llegas. A este ritmo tendrías ${fmt(proyectada)} al ${fl.fecha}, ${fmt(dif)} sobre la meta de ${fmt(objetivo)}.`,
      `Projection, not a book figure: you get there. At this rate you'd have ${fmt(proyectada)} by ${fl.fecha}, ${fmt(dif)} over the ${fmt(objetivo)} goal.`,
    )
    : t(
      `Proyección, no cifra del libro: no llegas. A este ritmo tendrías ${fmt(proyectada)} al ${fl.fecha}; faltarían ${fmt(dif)} para la meta de ${fmt(objetivo)}.`,
      `Projection, not a book figure: you don't get there. At this rate you'd have ${fmt(proyectada)} by ${fl.fecha}; ${fmt(dif)} short of the ${fmt(objetivo)} goal.`,
    );
  return {
    estado: 'calculado',
    forma: 'meta',
    idioma: ctx.idioma,
    esProyeccion: true,
    veredicto: llega ? 'llega' : 'no_llega',
    clase,
    marcas: mk,
    meta: objetivo,
    fecha: fl.fecha,
    acumulado: { cifra: acumulado, lineas: todas.length },
    proyectada,
    ...(llega ? { margen: dif } : { falta: dif }),
    base,
    supuesto,
    pasos,
    declaraciones,
    resumen,
  };
}
