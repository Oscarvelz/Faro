// Forma C1 · dos frentes en un periodo: «¿Gasté más en comida o en transporte?», «¿Entró más por el sueldo
// o por las ventas?», «Did I spend more on food or on gas?». Los dos totales salen de la misma ventana
// declarada (la de la frase, o los tres meses completos antes del mes de hoy) y las dos cifras se declaran siempre.

import {
  type Contexto,
  type LadoFrase,
  type LecturaPeriodo,
  comparar,
  declaracionesComunes,
  declararMoneda,
  declararVentana,
  enVentana,
  falta,
  faltaHistorial,
  fmt,
  monedaComun,
  ventanaFrentes,
} from './comun.ts';
import { type LineaLeida, casaMarcas, sumar } from './libro.ts';
import type { Clase, Faltante, Lado, Resultado } from './tipos.ts';

/** Los tipos de línea de cada clase. Ingreso: lo que entra (ingreso, venta, remesa recibida); ver LEEME, decisiones. */
export const TIPOS_CLASE: Readonly<Record<Clase, readonly string[]>> = {
  gasto: ['gasto'],
  ahorro: ['ahorro'],
  ingreso: ['ingreso', 'venta', 'remesa_recibida'],
};

/** Un frente de ingreso que nombra un tipo de línea: «las ventas» casa con las líneas `venta`. */
const FRENTE_TIPO: Readonly<Record<string, string>> = {
  venta: 'venta', ventas: 'venta', sale: 'venta', sales: 'venta',
  remesa: 'remesa_recibida', remesas: 'remesa_recibida', remittance: 'remesa_recibida', remittances: 'remesa_recibida',
};

const NOMBRE: Readonly<Record<Clase, [string, string]>> = {
  gasto: ['gasto', 'spending'],
  ingreso: ['ingreso', 'income'],
  ahorro: ['ahorro', 'saving'],
};

export function casaFrente(l: LineaLeida, clase: Clase, marcas: readonly string[]): boolean {
  if (!TIPOS_CLASE[clase].includes(l.tipo)) return false;
  if (clase === 'ingreso' && marcas.length === 1 && FRENTE_TIPO[marcas[0]]) {
    return l.tipo === FRENTE_TIPO[marcas[0]] || casaMarcas(l, marcas);
  }
  return casaMarcas(l, marcas);
}

export function frentes(
  ctx: Contexto,
  lados: readonly [LadoFrase, LadoFrase],
  clase: Clase,
  claseOmision: boolean,
  per: LecturaPeriodo,
  supuesto: Record<string, string | number>,
): Resultado {
  const { t } = ctx;
  const [es, en] = NOMBRE[clase];
  supuesto.clase = clase;
  const faltantes: Faltante[] = [];

  // Cerca primera (ley de la casa): un frente sin ninguna línea de su clase en todo el libro → falta ese dato, lado por lado.
  const delLibro = lados.map((ld) => ctx.libro.lineas.filter((l) => l.fecha <= ctx.hoy && casaFrente(l, clase, ld.marcas)));
  delLibro.forEach((ls, i) => {
    if (ls.length === 0) {
      faltantes.push({
        dato: clase,
        lado: i === 0 ? 'a' : 'b',
        detalle: t(
          `El libro no trae ningún ${es} de «${lados[i].nombre}», en ninguna fecha.`,
          `The book has no ${en} on "${lados[i].nombre}" on any date.`,
        ),
      });
    }
  });
  if (per.faltante) faltantes.push(per.faltante);
  const v = per.faltante ? null : ventanaFrentes(ctx, per);
  if (v) {
    const h = faltaHistorial(ctx, v.ventana);
    if (h) faltantes.push(h);
  }
  if (faltantes.length || !v) return falta(ctx, 'frentes', faltantes, supuesto);

  const { ventana, recortada } = v;
  const enV = delLibro.map((ls) => enVentana(ls, ventana));
  const todas = [...enV[0], ...enV[1]];
  const m = monedaComun(ctx, todas);
  const sumas = enV.map((ls) => sumar(ls, m.moneda, ctx.tasas));
  sumas.forEach((s, i) => {
    if (s.total === null) {
      faltantes.push({
        dato: 'tasa',
        lado: i === 0 ? 'a' : 'b',
        detalle: t(
          `«${lados[i].nombre}» trae líneas en otra moneda: falta la tasa ${s.sinTasa.join(', ')}.`,
          `"${lados[i].nombre}" has lines in another currency: missing the ${s.sinTasa.join(', ')} rate.`,
        ),
      });
    }
  });
  if (faltantes.length) return falta(ctx, 'frentes', faltantes, supuesto);

  const ladosR: Lado[] = lados.map((ld, i) => ({
    nombre: ld.nombre,
    marcas: ld.marcas,
    cifra: { monto: sumas[i].total as number, moneda: m.moneda },
    lineas: enV[i].length,
    registro: enV[i].length > 0 ? 'libro' : 'cero_en_ventana',
  }));
  const pasos = ladosR.map((l) =>
    t(
      `${l.nombre}: ${l.lineas} línea(s) de ${es} del ${ventana.desde} al ${ventana.hasta} = ${fmt(l.cifra)}.`,
      `${l.nombre}: ${l.lineas} ${en} line(s) from ${ventana.desde} to ${ventana.hasta} = ${fmt(l.cifra)}.`,
    ),
  );
  const declaraciones = [...declaracionesComunes(ctx), ...declararVentana(ctx, ventana, recortada, false)];
  if (claseOmision) {
    declaraciones.push(t('La frase no dice si es gasto, ingreso o ahorro: se compara el gasto (supuesto declarado).', "The sentence doesn't say spending, income or saving: spending is compared (declared assumption)."));
  }
  if (clase === 'ingreso') {
    declaraciones.push(t(
      'Ingreso = líneas de tipo ingreso, venta y remesa recibida; un frente que nombra «ventas» o «remesas» casa también por el tipo de la línea. La remesa sin dirección no tiene signo y no entra (supuesto declarado, sin ley de la casa para esta forma).',
      'Income = lines of type ingreso, venta and remesa_recibida; a front naming "sales" or "remittances" also matches by line type. An undirected remesa has no sign and is left out (declared assumption, no house law for this form).',
    ));
  }
  declaraciones.push(t(
    'Cada frente casa con las líneas cuya cuenta/destino o nota contienen todas sus palabras (palabra entera, singular o plural).',
    'Each front matches the lines whose account/destination or note contain all its words (whole word, singular or plural).',
  ));
  ladosR.forEach((l) => {
    if (l.registro === 'cero_en_ventana') {
      declaraciones.push(t(
        `«${l.nombre}» tiene líneas en el libro pero ninguna en la ventana cubierta: su cifra es cero.`,
        `"${l.nombre}" has lines in the book but none in the covered window: its figure is zero.`,
      ));
    }
  });
  declaraciones.push(...declararMoneda(ctx, m, todas));
  return comparar(ctx, 'frentes', clase, ladosR[0], ladosR[1], ventana, supuesto, pasos, declaraciones, [es, en]);
}
