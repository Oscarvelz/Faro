// Forma D2 · la parte de un total: «¿Qué porcentaje de mi ingreso se va en la renta?»,
// «What percentage of my spending is food?». Parte y total salen de las mismas líneas y la misma ventana.

import {
  type Contexto,
  NOMBRE_CLASE,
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
import { redondear1 } from './libro.ts';
import { leerBaseTotal, leerClaseParte, leerMonedaFrase, leerUnidades, marcas } from './texto.ts';
import type { Clase, Dinero, Faltante, Resultado } from './tipos.ts';

export function parte(ctx: Contexto): Resultado {
  const { t } = ctx;
  const supuesto: Record<string, string | number> = {};
  const base = leerBaseTotal(ctx.n);
  const lv = ventanaUnica(ctx);
  const mf = leerMonedaFrase(ctx.n);
  const unidades = leerUnidades(ctx.n);
  const quitar = [base?.texto ?? '', ...lv.textos, mf?.texto ?? '', ...unidades.map((u) => u.texto)];
  const resto = base ? ctx.n.split(base.texto).join(' ') : ctx.n;
  const claseParte: Clase = leerClaseParte(resto);
  const mk = marcas(ctx.n, quitar);
  if (base) supuesto.total = base.clase;
  supuesto.parte = claseParte;
  if (mk.length) supuesto.marcas = mk.join(' ');
  if (mf) supuesto.moneda_pedida = mf.moneda;

  const faltantes: Faltante[] = [];
  // 1. La parte: sin categoría cuando parte y total son la misma clase; sin ninguna línea en todo el libro.
  if (base && base.clase === claseParte && mk.length === 0) {
    faltantes.push({
      dato: 'categoria',
      detalle: t(`La frase no dice qué parte del ${NOMBRE_CLASE[base.clase][0]} se mide (renta, comida…).`, `The sentence doesn't say which part of ${NOMBRE_CLASE[base.clase][1]} to measure (rent, food…).`),
    });
  } else {
    const fc = faltaClase(ctx, claseParte, mk);
    if (fc) faltantes.push(fc);
  }
  // 2. El total: la frase no lo nombra, o no está en el libro.
  if (!base) {
    faltantes.push({ dato: 'total', detalle: t('La frase no dice de qué total (de tu ingreso, de tu gasto…).', "The sentence doesn't say of what total (your income, your spending…).") });
  } else if (lineasDe(ctx, base.clase, []).length === 0) {
    faltantes.push({
      dato: 'total',
      detalle: t(`El libro no trae ninguna línea de ${NOMBRE_CLASE[base.clase][0]}: no hay total contra qué dividir.`, `The book has no ${NOMBRE_CLASE[base.clase][1]} lines: there is no total to divide by.`),
    });
  }
  // 3. El periodo; 4. el historial.
  if ('faltante' in lv) faltantes.push(lv.faltante);
  else {
    supuesto.ventana = `${lv.ventana.desde}…${lv.ventana.hasta}`;
    const fh = faltaHistorial(ctx, lv.ventana);
    if (fh) faltantes.push(fh);
  }
  if (faltantes.length || 'faltante' in lv || !base) return falta(ctx, 'parte', faltantes, supuesto);

  const v = lv.ventana;
  const todasParte = lineasDe(ctx, claseParte, mk);
  const todasTotal = lineasDe(ctx, base.clase, []);
  const lp = enVentana(todasParte, v);
  const lt = enVentana(todasTotal, v);
  const s = sumarEnUnaMoneda(ctx, [lp, lt], mf?.moneda ?? null, [...todasParte, ...todasTotal]);
  if ('faltante' in s) return falta(ctx, 'parte', [s.faltante], supuesto);
  const p: Dinero = { monto: s.cifras[0].monto, moneda: s.moneda };
  const tot: Dinero = { monto: s.cifras[1].monto, moneda: s.moneda };
  const queParte = queSeMide(ctx, claseParte, mk);
  const queTotal = queSeMide(ctx, base.clase, []);
  if (!(tot.monto > 0)) {
    return falta(ctx, 'parte', [{
      dato: 'total',
      detalle: t(
        `El ${NOMBRE_CLASE[base.clase][0]} del ${v.desde} al ${v.hasta} es ${fmt(tot)} (${lt.length} línea(s)): no se divide contra cero.`,
        `${NOMBRE_CLASE[base.clase][1][0].toUpperCase()}${NOMBRE_CLASE[base.clase][1].slice(1)} from ${v.desde} to ${v.hasta} is ${fmt(tot)} (${lt.length} line(s)): no division by zero.`,
      ),
    }], supuesto);
  }
  const porcentaje = redondear1((p.monto / tot.monto) * 100);
  supuesto.parte_ventana = p.monto;
  supuesto.total_ventana = tot.monto;

  const declaraciones = declaracionesComunes(ctx, s, huboConversion([...lp, ...lt], s.moneda));
  declaraciones.push(declaracionVentana(ctx, v, lv.recortada));
  declaraciones.push(t(
    `Parte: ${mk.length ? `líneas de tipo ${claseParte} cuya cuenta/destino o nota contiene ${mk.map((w) => `«${w}»`).join(' y ')}` : `todas las líneas de tipo ${claseParte}`}. Total: todas las líneas de tipo ${base.clase}.`,
    `Part: ${mk.length ? `lines of type ${claseParte} whose account/destination or note contains ${mk.map((w) => `"${w}"`).join(' and ')}` : `all lines of type ${claseParte}`}. Total: all lines of type ${base.clase}.`,
  ));
  if (base.clase === 'ingreso') {
    declaraciones.push(t(
      'El total de ingreso cuenta solo líneas de tipo ingreso (no venta ni remesa), como la base de la forma 4 de los contrafactuales; para esta forma no hay ley de la casa (hueco).',
      'The income total counts only lines of type ingreso (not venta or remesa), like the base of counterfactual form 4; there is no house law for this form (gap).',
    ));
  }
  if (porcentaje > 100) {
    declaraciones.push(t('La parte pasa del total: el porcentaje queda sobre 100 tal cual sale.', 'The part exceeds the total: the percentage stays above 100 as computed.'));
  }
  if (lp.length === 0) {
    declaraciones.push(t('Ninguna línea de la parte cae en la ventana; como el libro cubre la ventana, cuenta como cero.', 'No line of the part falls in the window; since the book covers the window, it counts as zero.'));
  }

  const pasos = [
    t(`Parte (${queParte}) del ${v.desde} al ${v.hasta}: ${fmt(p)} (${lp.length} línea(s))`, `Part (${queParte}) from ${v.desde} to ${v.hasta}: ${fmt(p)} (${lp.length} line(s))`),
    t(`Total (${queTotal}) en la misma ventana: ${fmt(tot)} (${lt.length} línea(s))`, `Total (${queTotal}) in the same window: ${fmt(tot)} (${lt.length} line(s))`),
    t(`${fmt(p)} ÷ ${fmt(tot)} × 100 = ${porcentaje.toFixed(1)} %`, `${fmt(p)} ÷ ${fmt(tot)} × 100 = ${porcentaje.toFixed(1)}%`),
  ];
  const resumen = t(
    `El ${queParte.replace(/^todo el /, '')} fue el ${porcentaje.toFixed(1)} % de ${queTotal}: ${fmt(p)} de ${fmt(tot)}, del ${v.desde} al ${v.hasta}.`,
    `${queParte.replace(/^all /, '')[0].toUpperCase()}${queParte.replace(/^all /, '').slice(1)} was ${porcentaje.toFixed(1)}% of ${queTotal}: ${fmt(p)} of ${fmt(tot)}, from ${v.desde} to ${v.hasta}.`,
  );
  return {
    estado: 'calculado',
    forma: 'parte',
    idioma: ctx.idioma,
    clase: claseParte,
    claseTotal: base.clase,
    marcas: mk,
    parte: { cifra: p, ventana: v, lineas: lp.length },
    total: { cifra: tot, ventana: v, lineas: lt.length },
    porcentaje,
    supuesto,
    pasos,
    declaraciones,
    resumen,
  };
}
