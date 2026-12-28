// Forma D1 · el ritmo: «¿Cuánto gasto en café por semana?», «What's my average monthly spend on gas?».
// Ritmo = total de la ventana ÷ días de la ventana × días de la unidad pedida.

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
import { finDeMes } from './fechas.ts';
import { redondear } from './libro.ts';
import { leerClase, leerMonedaFrase, leerUnidades, marcas } from './texto.ts';
import type { Dinero, Faltante, Resultado, Unidad } from './tipos.ts';

/**
 * Días que vale cada unidad en la fórmula de días. Día y semana son exactos; mes = 365/12 y año = 365
 * (ley de la casa, 19 dic). Con ventana de meses completos, el mensual divide entre meses (toque 1) y el
 * anual es el mensual por 12 (toque 2): ninguno de los dos usa esto.
 */
export const DIAS_UNIDAD: Readonly<Record<Unidad, number>> = { dia: 1, semana: 7, mes: 365 / 12, ano: 365 };

/**
 * Toque 1 · ley de la casa (19 dic): si la ventana es de meses completos (empieza un día 1 y termina el
 * último día de un mes, sin recorte), devuelve cuántos meses son; si no, null.
 */
export function mesesCompletos(desde: string, hasta: string): number | null {
  if (desde.slice(8) !== '01' || hasta !== finDeMes(hasta)) return null;
  const n = (Number(hasta.slice(0, 4)) - Number(desde.slice(0, 4))) * 12 + (Number(hasta.slice(5, 7)) - Number(desde.slice(5, 7))) + 1;
  return n >= 1 ? n : null;
}

export const NOMBRE_UNIDAD: Readonly<Record<Unidad, [string, string]>> = {
  dia: ['día', 'day'],
  semana: ['semana', 'week'],
  mes: ['mes', 'month'],
  ano: ['año', 'year'],
};

export function ritmo(ctx: Contexto): Resultado {
  const { t } = ctx;
  const supuesto: Record<string, string | number> = {};
  const unidades = leerUnidades(ctx.n);
  const { clase, porOmision } = leerClase(ctx.n);
  const lv = ventanaUnica(ctx);
  const mf = leerMonedaFrase(ctx.n);
  const mk = marcas(ctx.n, [...unidades.map((u) => u.texto), ...lv.textos, mf?.texto ?? '']);
  supuesto.clase = clase;
  if (mk.length) supuesto.marcas = mk.join(' ');
  if (unidades.length) supuesto.unidad = unidades.map((u) => u.unidad).join(' ');
  if (mf) supuesto.moneda_pedida = mf.moneda;

  // Las cercas, en el orden asentado: primero la clase sin ninguna línea, luego lo que la frase no dice, luego el historial.
  const faltantes: Faltante[] = [];
  const fc = faltaClase(ctx, clase, mk);
  if (fc) faltantes.push(fc);
  if (unidades.length === 0) {
    faltantes.push({ dato: 'unidad', detalle: t('La frase pide un promedio pero no por qué unidad (al día, a la semana, al mes, al año).', "The sentence asks for an average but not per what (per day, week, month, year).") });
  } else if (unidades.length > 1) {
    faltantes.push({
      dato: 'unidad',
      detalle: t(
        `La frase nombra varias unidades (${unidades.map((u) => `«${u.texto}»`).join(', ')}); esta forma usa una.`,
        `The sentence names several units (${unidades.map((u) => `"${u.texto}"`).join(', ')}); this form uses one.`,
      ),
    });
  }
  if ('faltante' in lv) faltantes.push(lv.faltante);
  else {
    supuesto.ventana = `${lv.ventana.desde}…${lv.ventana.hasta}`;
    const fh = faltaHistorial(ctx, lv.ventana);
    if (fh) faltantes.push(fh);
  }
  if (faltantes.length || 'faltante' in lv) return falta(ctx, 'ritmo', faltantes, supuesto);

  const unidad = unidades[0].unidad;
  const v = lv.ventana;
  const todas = lineasDe(ctx, clase, mk);
  const lineas = enVentana(todas, v);
  const s = sumarEnUnaMoneda(ctx, [lineas], mf?.moneda ?? null, todas);
  if ('faltante' in s) return falta(ctx, 'ritmo', [s.faltante], supuesto);

  const total: Dinero = { monto: s.cifras[0].monto, moneda: s.moneda };
  const diasUnidad = DIAS_UNIDAD[unidad];
  // Toque 1 · ley de la casa (19 dic): ritmo mensual con ventana de meses completos = total ÷ meses.
  // Toque 2 · ley de la casa (19 dic): ritmo anual con ventana de meses completos = ritmo mensual × 12
  // (el mensual sin redondear; se redondea solo el resultado). Cualquier otra ventana o unidad: fórmula de días.
  const meses = unidad === 'mes' || unidad === 'ano' ? mesesCompletos(v.desde, v.hasta) : null;
  const division: 'meses' | 'dias' = meses !== null ? 'meses' : 'dias';
  const porMes = meses !== null ? total.monto / meses : null;
  const r: Dinero = {
    monto: redondear(porMes !== null ? (unidad === 'ano' ? porMes * 12 : porMes) : (total.monto / v.dias) * diasUnidad),
    moneda: s.moneda,
  };
  const [ue, ui] = NOMBRE_UNIDAD[unidad];
  const que = queSeMide(ctx, clase, mk);
  supuesto.total_ventana = total.monto;
  supuesto.dias_ventana = v.dias;

  const declaraciones = declaracionesComunes(ctx, s, huboConversion(lineas, s.moneda));
  declaraciones.push(declaracionVentana(ctx, v, lv.recortada));
  declaraciones.push(t(
    mk.length
      ? `Entran las líneas de tipo ${clase} cuya cuenta/destino o nota contiene ${mk.map((w) => `«${w}»`).join(' y ')}.`
      : `Entran todas las líneas de tipo ${clase}: la frase no nombra categoría, destino ni cuenta.`,
    mk.length
      ? `Lines of type ${clase} whose account/destination or note contains ${mk.map((w) => `"${w}"`).join(' and ')} are counted.`
      : `All lines of type ${clase} are counted: the sentence names no category, destination or account.`,
  ));
  if (porOmision) declaraciones.push(t('La frase no dice si es gasto, ingreso o ahorro; se lee como gasto.', "The sentence doesn't say spending, income or saving; it is read as spending."));
  if (meses !== null && unidad === 'mes') {
    declaraciones.push(t(
      `División por meses: la ventana es de ${meses} mes(es) completo(s), así que el ritmo mensual es el total ÷ ${meses} (ley de la casa, 19 dic).`,
      `Division by months: the window is ${meses} full month(s), so the monthly rate is the total ÷ ${meses} (house law, Dec 19).`,
    ));
  } else if (meses !== null) {
    declaraciones.push(t(
      `División por meses: la ventana es de ${meses} mes(es) completo(s), así que el ritmo anual es el total ÷ ${meses} × 12, el ritmo mensual por 12 (ley de la casa, 19 dic).`,
      `Division by months: the window is ${meses} full month(s), so the yearly rate is the total ÷ ${meses} × 12, the monthly rate times 12 (house law, Dec 19).`,
    ));
  } else {
    declaraciones.push(t(
      `División por días: total ÷ ${v.dias} días de la ventana × ${unidad === 'mes' ? '365/12 = 30.4167' : String(diasUnidad)} días por ${NOMBRE_UNIDAD[unidad][0]}${unidad === 'mes' ? ' (la ventana no es de meses completos; ley de la casa, 19 dic)' : unidad === 'ano' ? ' (la ventana no es de meses completos; año = 365 días, ley de la casa, 19 dic)' : ''}.`,
      `Division by days: total ÷ ${v.dias} window days × ${unidad === 'mes' ? '365/12 = 30.4167' : String(diasUnidad)} days per ${NOMBRE_UNIDAD[unidad][1]}${unidad === 'mes' ? ' (the window is not whole months; house law, Dec 19)' : unidad === 'ano' ? ' (the window is not whole months; year = 365 days, house law, Dec 19)' : ''}.`,
    ));
  }
  if (lineas.length === 0) {
    declaraciones.push(t(
      'Ninguna línea de esta categoría cae en la ventana; como el libro cubre la ventana, cuenta como cero.',
      'No line of this category falls in the window; since the book covers the window, it counts as zero.',
    ));
  }

  const diasU = unidad === 'mes' ? '30.4167' : String(diasUnidad);
  const pasos = [
    t(`${que[0].toUpperCase()}${que.slice(1)} del ${v.desde} al ${v.hasta}: ${fmt(total)} (${lineas.length} línea(s))`, `${que[0].toUpperCase()}${que.slice(1)} from ${v.desde} to ${v.hasta}: ${fmt(total)} (${lineas.length} line(s))`),
    meses !== null && unidad === 'ano'
      ? t(`${fmt(total)} ÷ ${meses} meses × 12 = ${fmt(r)} por año`, `${fmt(total)} ÷ ${meses} months × 12 = ${fmt(r)} per year`)
      : meses !== null
      ? t(`${fmt(total)} ÷ ${meses} meses = ${fmt(r)} por mes`, `${fmt(total)} ÷ ${meses} months = ${fmt(r)} per month`)
      : t(`${fmt(total)} ÷ ${v.dias} días × ${diasU} días por ${ue} = ${fmt(r)} por ${ue}`, `${fmt(total)} ÷ ${v.dias} days × ${diasU} days per ${ui} = ${fmt(r)} per ${ui}`),
  ];
  const resumen = t(
    `Ritmo de ${que}: unos ${fmt(r)} por ${ue} (${fmt(total)} del ${v.desde} al ${v.hasta}, ${v.dias} días).`,
    `Rate of ${que}: about ${fmt(r)} per ${ui} (${fmt(total)} from ${v.desde} to ${v.hasta}, ${v.dias} days).`,
  );
  return {
    estado: 'calculado',
    forma: 'ritmo',
    idioma: ctx.idioma,
    clase,
    marcas: mk,
    ritmo: r,
    unidad,
    diasUnidad,
    division,
    ...(meses !== null ? { meses } : {}),
    total: { cifra: total, ventana: v, lineas: lineas.length },
    supuesto,
    pasos,
    declaraciones,
    resumen,
  };
}
