// Forma D3 · la diferencia entre dos periodos: «¿Cuánto más gasté en gasolina este mes que el mes pasado?»,
// «¿Cuánto menos entró en noviembre que en octubre?». Las dos cifras se computan y se declaran; la diferencia sale de ellas.

import {
  type Contexto,
  armarVentana,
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
} from './comun.ts';
import { redondear } from './libro.ts';
import { RE_PERIODO_ELIPTICO, RE_PERIODO_NO_RESUELTO, leerPeriodos } from './periodo.ts';
import { RE_DIFERENCIA, leerClase, leerMonedaFrase, marcas } from './texto.ts';
import type { Clase, Dinero, Faltante, Resultado, Ventana } from './tipos.ts';

const VERBO: Readonly<Record<Clase, [string, string]>> = {
  gasto: ['gastaste', 'you spent'],
  ingreso: ['entraron', 'came in'],
  ahorro: ['ahorraste', 'you saved'],
};

export function diferencia(ctx: Contexto): Resultado {
  const { t } = ctx;
  const supuesto: Record<string, string | number> = {};
  const m = RE_DIFERENCIA.exec(ctx.n);
  const sentido: 'mas' | 'menos' = m && /^(mas|more)$/.test(m[1] ?? m[2]) ? 'mas' : 'menos';
  const { clase, porOmision } = leerClase(ctx.n);
  const ps = leerPeriodos(ctx.n, ctx.hoy);
  const el = RE_PERIODO_ELIPTICO.exec(ctx.n);
  const nr = RE_PERIODO_NO_RESUELTO.exec(ctx.n);
  const mf = leerMonedaFrase(ctx.n);
  const mk = marcas(ctx.n, [...ps.map((p) => p.texto), el?.[0] ?? '', nr?.[0] ?? '', mf?.texto ?? '']);
  supuesto.clase = clase;
  supuesto.sentido = sentido;
  if (mk.length) supuesto.marcas = mk.join(' ');
  if (mf) supuesto.moneda_pedida = mf.moneda;

  const faltantes: Faltante[] = [];
  const fc = faltaClase(ctx, clase, mk);
  if (fc) faltantes.push(fc);
  const nombrados = ps.map((p) => `«${p.texto}»`).join(', ');
  if (nr) {
    faltantes.push({ dato: 'periodo', detalle: t(`«${nr[0]}» no se puede fijar en fechas.`, `"${nr[0]}" can't be pinned to dates.`) });
  } else if (el) {
    faltantes.push({
      dato: 'periodo',
      detalle: t(
        `«${el[0]}» no dice qué periodo${ps.length ? ` (la frase sí nombra ${nombrados})` : ''}.`,
        `"${el[0]}" doesn't say which period${ps.length ? ` (the sentence does name ${ps.map((p) => `"${p.texto}"`).join(', ')})` : ''}.`,
      ),
    });
  } else if (ps.length !== 2) {
    faltantes.push({
      dato: 'periodo',
      detalle: ps.length < 2
        ? t(
          `La frase compara dos periodos pero nombra ${ps.length === 0 ? 'ninguno' : `solo uno (${nombrados})`}.`,
          `The sentence compares two periods but names ${ps.length === 0 ? 'none' : `only one (${ps.map((p) => `"${p.texto}"`).join(', ')})`}.`,
        )
        : t(`La frase nombra ${ps.length} periodos (${nombrados}); esta forma compara dos.`, `The sentence names ${ps.length} periods; this form compares two.`),
    });
  }
  const resueltos = !nr && !el && ps.length === 2;
  let va: { ventana: Ventana; recortada: boolean } | null = null;
  let vb: { ventana: Ventana; recortada: boolean } | null = null;
  if (resueltos) {
    va = armarVentana(ctx, ps[0].desde, ps[0].hasta, 'frase', ps[0].texto);
    vb = armarVentana(ctx, ps[1].desde, ps[1].hasta, 'frase', ps[1].texto);
    supuesto.periodo_a = `${va.ventana.desde}…${va.ventana.hasta}`;
    supuesto.periodo_b = `${vb.ventana.desde}…${vb.ventana.hasta}`;
    // Un periodo sin líneas cuenta como cero solo si el libro lo cubre.
    for (const v of [va.ventana, vb.ventana]) {
      const fh = faltaHistorial(ctx, v);
      if (fh) faltantes.push(fh);
    }
  }
  if (faltantes.length || !va || !vb) return falta(ctx, 'diferencia', faltantes, supuesto);

  const todas = lineasDe(ctx, clase, mk);
  const la = enVentana(todas, va.ventana);
  const lb = enVentana(todas, vb.ventana);
  const s = sumarEnUnaMoneda(ctx, [la, lb], mf?.moneda ?? null, todas);
  if ('faltante' in s) return falta(ctx, 'diferencia', [s.faltante], supuesto);
  const a: Dinero = { monto: s.cifras[0].monto, moneda: s.moneda };
  const b: Dinero = { monto: s.cifras[1].monto, moneda: s.moneda };
  const d: Dinero = { monto: redondear(a.monto - b.monto), moneda: s.moneda };
  const que = queSeMide(ctx, clase, mk);
  supuesto.cifra_a = a.monto;
  supuesto.cifra_b = b.monto;

  const declaraciones = declaracionesComunes(ctx, s, huboConversion([...la, ...lb], s.moneda));
  declaraciones.push(declaracionVentana(ctx, va.ventana, va.recortada));
  declaraciones.push(declaracionVentana(ctx, vb.ventana, vb.recortada));
  declaraciones.push(t(
    `Diferencia = primer periodo − segundo periodo, en el orden de la frase.`,
    `Difference = first period − second period, in the sentence's order.`,
  ));
  if (va.ventana.dias !== vb.ventana.dias) {
    declaraciones.push(t(
      `Los dos periodos no tienen el mismo largo (${va.ventana.dias} y ${vb.ventana.dias} días); se comparan los totales tal cual.`,
      `The two periods differ in length (${va.ventana.dias} and ${vb.ventana.dias} days); the totals are compared as they are.`,
    ));
  }
  for (const [l, v] of [[la, va.ventana], [lb, vb.ventana]] as const) {
    if (l.length === 0) {
      declaraciones.push(t(`«${v.texto}» no tiene líneas de esta categoría; el libro lo cubre, así que cuenta como cero.`, `"${v.texto}" has no lines of this category; the book covers it, so it counts as zero.`));
    }
  }
  if (porOmision) declaraciones.push(t('La frase no dice si es gasto, ingreso o ahorro; se lee como gasto.', "The sentence doesn't say spending, income or saving; it is read as spending."));

  const pasos = [
    t(`${que[0].toUpperCase()}${que.slice(1)}, «${va.ventana.texto}» (${va.ventana.desde} al ${va.ventana.hasta}): ${fmt(a)} (${la.length} línea(s))`, `${que[0].toUpperCase()}${que.slice(1)}, "${va.ventana.texto}" (${va.ventana.desde} to ${va.ventana.hasta}): ${fmt(a)} (${la.length} line(s))`),
    t(`${que[0].toUpperCase()}${que.slice(1)}, «${vb.ventana.texto}» (${vb.ventana.desde} al ${vb.ventana.hasta}): ${fmt(b)} (${lb.length} línea(s))`, `${que[0].toUpperCase()}${que.slice(1)}, "${vb.ventana.texto}" (${vb.ventana.desde} to ${vb.ventana.hasta}): ${fmt(b)} (${lb.length} line(s))`),
    t(`${fmt(a)} − ${fmt(b)} = ${fmt(d)}`, `${fmt(a)} − ${fmt(b)} = ${fmt(d)}`),
  ];
  const [ve, vi] = VERBO[clase];
  const abs: Dinero = { monto: Math.abs(d.monto), moneda: d.moneda };
  const masMenos = d.monto > 0 ? t('más', 'more') : t('menos', 'less');
  const contra = (d.monto > 0 && sentido === 'menos') || (d.monto < 0 && sentido === 'mas');
  const resumen = d.monto === 0
    ? t(`Lo mismo en los dos periodos: ${fmt(a)} (${que}).`, `The same in both periods: ${fmt(a)} (${que}).`)
    : t(
      `${contra ? 'Al revés de lo que dice la pregunta: ' : ''}${ve[0].toUpperCase()}${ve.slice(1)} ${fmt(abs)} ${masMenos} «${va.ventana.texto}» que «${vb.ventana.texto}» (${fmt(a)} contra ${fmt(b)}, ${que}).`,
      `${contra ? 'The other way round from the question: ' : ''}${vi[0].toUpperCase()}${vi.slice(1)} ${fmt(abs)} ${masMenos} "${va.ventana.texto}" than "${vb.ventana.texto}" (${fmt(a)} against ${fmt(b)}, ${que}).`,
    );
  return {
    estado: 'calculado',
    forma: 'diferencia',
    idioma: ctx.idioma,
    clase,
    marcas: mk,
    a: { cifra: a, ventana: va.ventana, lineas: la.length },
    b: { cifra: b, ventana: vb.ventana, lineas: lb.length },
    diferencia: d,
    sentido,
    supuesto,
    pasos,
    declaraciones,
    resumen,
  };
}
