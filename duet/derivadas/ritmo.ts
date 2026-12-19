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
import { redondear } from './libro.ts';
import { leerClase, leerMonedaFrase, leerUnidades, marcas } from './texto.ts';
import type { Dinero, Faltante, Resultado, Unidad } from './tipos.ts';

/**
 * Días que vale cada unidad. Día y semana son exactos. Mes y año son supuestos declarados
 * (no hay ley de la casa sobre esto; ver LEEME, huecos): mes = 365/12 días, año = 365 días.
 */
export const DIAS_UNIDAD: Readonly<Record<Unidad, number>> = { dia: 1, semana: 7, mes: 365 / 12, ano: 365 };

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
  const r: Dinero = { monto: redondear((total.monto / v.dias) * diasUnidad), moneda: s.moneda };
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
  if (unidad === 'mes') declaraciones.push(t('Un mes vale 365/12 = 30.4167 días (supuesto declarado, no ley de la casa).', 'A month counts as 365/12 = 30.4167 days (declared assumption, not a house law).'));
  if (unidad === 'ano') declaraciones.push(t('Un año vale 365 días (supuesto declarado, no ley de la casa).', 'A year counts as 365 days (declared assumption, not a house law).'));
  if (lineas.length === 0) {
    declaraciones.push(t(
      'Ninguna línea de esta categoría cae en la ventana; como el libro cubre la ventana, cuenta como cero.',
      'No line of this category falls in the window; since the book covers the window, it counts as zero.',
    ));
  }

  const diasU = unidad === 'mes' ? '30.4167' : String(diasUnidad);
  const pasos = [
    t(`${que[0].toUpperCase()}${que.slice(1)} del ${v.desde} al ${v.hasta}: ${fmt(total)} (${lineas.length} línea(s))`, `${que[0].toUpperCase()}${que.slice(1)} from ${v.desde} to ${v.hasta}: ${fmt(total)} (${lineas.length} line(s))`),
    t(`${fmt(total)} ÷ ${v.dias} días × ${diasU} días por ${ue} = ${fmt(r)} por ${ue}`, `${fmt(total)} ÷ ${v.dias} days × ${diasU} days per ${ui} = ${fmt(r)} per ${ui}`),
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
    total: { cifra: total, ventana: v, lineas: lineas.length },
    supuesto,
    pasos,
    declaraciones,
    resumen,
  };
}
