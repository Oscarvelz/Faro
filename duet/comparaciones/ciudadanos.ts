// Forma C2 · dos ciudadanos: «¿Quién me debe más, Carlos o Luis?», «¿A quién le presté más, a Ana o a Pedro?»,
// «Who owes me more, Carlos or Luis?». La deuda o el préstamo de cada uno sale de las líneas con sus marcas, bajo la
// doctrina de signos de los módulos hermanos. Un lado sin líneas se declara sin registro y compara contra cero;
// si ninguno de los dos trae, falta el dato y se nombran los dos.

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
  ventanaLibro,
} from './comun.ts';
import { type LineaLeida, casaCuentaPorPalabras, casaMarcas, clave, sumarConSigno } from './libro.ts';
import type { Faltante, Lado, Medida, Resultado } from './tipos.ts';

type MedidaC2 = 'por_cobrar' | 'prestado' | 'por_pagar' | 'recibido';

interface Regla {
  /** Tipo de línea → signo en la cifra del lado. */
  readonly signos: Readonly<Record<string, 1 | -1>>;
  /** true: es un saldo (lo que se debe hoy o al corte); false: un flujo bruto en la ventana. */
  readonly saldo: boolean;
  readonly nombre: [string, string];
  /** Cómo nombra el resumen la cifra comparada. */
  readonly etiqueta: [string, string];
  readonly regla: [string, string];
}

export const REGLAS_C2: Readonly<Record<MedidaC2, Regla>> = {
  por_cobrar: {
    signos: { prestamo: 1 },
    saldo: true,
    nombre: ['lo que te debe', 'what they owe you'],
    etiqueta: ['deuda contigo', 'debt to you'],
    regla: [
      'Lo que te debe una persona = sus líneas de tipo préstamo hasta el corte. El libro no trae un tipo para lo que la persona te devuelve, así que no se resta nada (hueco declarado en el LEEME).',
      'What a person owes you = their lines of type préstamo up to the cut-off. The book has no type for what the person pays you back, so nothing is subtracted (gap declared in the LEEME).',
    ],
  },
  prestado: {
    signos: { prestamo: 1 },
    saldo: false,
    nombre: ['lo que le prestaste', 'what you lent them'],
    etiqueta: ['préstamo de tu parte', 'lending from you'],
    regla: [
      'Lo que le prestaste = la suma bruta de sus líneas de tipo préstamo en la ventana.',
      'What you lent them = the gross sum of their lines of type préstamo in the window.',
    ],
  },
  por_pagar: {
    signos: { deuda: 1, abono: -1 },
    saldo: true,
    nombre: ['lo que le debes', 'what you owe them'],
    etiqueta: ['deuda tuya', 'debt of yours'],
    regla: [
      'Lo que le debes a una persona = sus líneas de tipo deuda menos sus líneas de tipo abono, hasta el corte (como la forma 8 de los contrafactuales).',
      'What you owe a person = their lines of type deuda minus their lines of type abono, up to the cut-off (as in form 8 of the counterfactuals).',
    ],
  },
  recibido: {
    signos: { deuda: 1 },
    saldo: false,
    nombre: ['lo que te prestó', 'what they lent you'],
    etiqueta: ['préstamo recibido', 'lending to you'],
    regla: [
      'Lo que te prestó = la suma bruta de sus líneas de tipo deuda en la ventana.',
      'What they lent you = the gross sum of their lines of type deuda in the window.',
    ],
  },
};

export function ciudadanos(
  ctx: Contexto,
  lados: readonly [LadoFrase, LadoFrase],
  medida: Medida | null,
  per: LecturaPeriodo,
  supuesto: Record<string, string | number>,
): Resultado {
  const { t } = ctx;
  if (medida === null || !(medida in REGLAS_C2)) {
    return falta(ctx, 'ciudadanos', [{
      dato: 'medida',
      lado: null,
      detalle: t(
        'La frase compara dos personas pero no dice qué se mide (quién te debe, a quién le prestaste, a quién le debes, quién te prestó).',
        "The sentence compares two people but doesn't say what is measured (who owes you, whom you lent to, whom you owe, who lent you).",
      ),
    }], supuesto);
  }
  const r = REGLAS_C2[medida as MedidaC2];
  supuesto.medida = medida;
  const faltantes: Faltante[] = [];
  const tipos = Object.keys(r.signos);

  const porLado = lados.map((ld, i) => {
    const lado: 'a' | 'b' = i === 0 ? 'a' : 'b';
    const delLibro = ld.marcas.length
      ? ctx.libro.lineas.filter((l) => l.fecha <= ctx.hoy && tipos.includes(l.tipo) && casaMarcas(l, ld.marcas))
      : [];
    // Varias personas del libro con ese nombre (como «nombra varias deudas» de la forma 8).
    const cuentas = [...new Set(delLibro.filter((l) => casaCuentaPorPalabras(l, ld.marcas)).map((l) => clave(l.cuenta)))];
    if (cuentas.length > 1) {
      const originales = cuentas.map((k) => delLibro.find((l) => clave(l.cuenta) === k)?.cuenta ?? k);
      faltantes.push({
        dato: 'ciudadano',
        lado,
        detalle: t(`«${ld.nombre}» casa con varias personas del libro: ${originales.join(', ')}.`, `"${ld.nombre}" matches several people in the book: ${originales.join(', ')}.`),
      });
    }
    // En un saldo, otra línea en la cuenta de la persona hace preguntar (como la forma 8): no sé si sube o baja lo que se debe.
    const otras = r.saldo ? ctx.libro.lineas.filter((l) => l.fecha <= ctx.hoy && !tipos.includes(l.tipo) && casaCuentaPorPalabras(l, ld.marcas)) : [];
    if (otras.length) {
      const ts = [...new Set(otras.map((l) => l.tipo))].join(', ');
      faltantes.push({
        dato: 'deuda',
        lado,
        detalle: t(
          `«${ld.nombre}» trae ${otras.length} línea(s) de tipo ${ts}, y no sé si suben o bajan ${r.nombre[0]}.`,
          `"${ld.nombre}" has ${otras.length} line(s) of type ${ts}, and I don't know whether they raise or lower ${r.nombre[1]}.`,
        ),
      });
    }
    return { delLibro, sinRegistro: delLibro.length === 0 && otras.length === 0 };
  });

  if (porLado[0].sinRegistro && porLado[1].sinRegistro) {
    faltantes.push({
      dato: 'registro',
      lado: null,
      detalle: t(
        `Ni «${lados[0].nombre}» ni «${lados[1].nombre}» traen líneas en el libro para ${r.nombre[0]}.`,
        `Neither "${lados[0].nombre}" nor "${lados[1].nombre}" has lines in the book for ${r.nombre[1]}.`,
      ),
    });
  }
  if (per.faltante) faltantes.push(per.faltante);
  const v = per.faltante ? null : ventanaLibro(ctx, per, r.saldo);
  if (v && !r.saldo && v.ventana.origen === 'frase') {
    const h = faltaHistorial(ctx, v.ventana);
    if (h) faltantes.push(h);
  }
  if (faltantes.length || !v) return falta(ctx, 'ciudadanos', faltantes, supuesto);

  const { ventana, recortada } = v;
  const enV = porLado.map((p) => enVentana(p.delLibro, ventana));
  const todas = [...enV[0], ...enV[1]];
  const m = monedaComun(ctx, todas);
  const signo = (l: LineaLeida): 1 | -1 => r.signos[l.tipo] ?? 1;
  const sumas = enV.map((ls) => sumarConSigno(ls, signo, m.moneda, ctx.tasas));
  sumas.forEach((s, i) => {
    if (s.total === null) {
      faltantes.push({
        dato: 'tasa',
        lado: i === 0 ? 'a' : 'b',
        detalle: t(`«${lados[i].nombre}» trae líneas en otra moneda: falta la tasa ${s.sinTasa.join(', ')}.`, `"${lados[i].nombre}" has lines in another currency: missing the ${s.sinTasa.join(', ')} rate.`),
      });
    }
  });
  if (faltantes.length) return falta(ctx, 'ciudadanos', faltantes, supuesto);

  const ladosR: Lado[] = lados.map((ld, i) => ({
    nombre: ld.nombre,
    marcas: ld.marcas,
    cifra: { monto: sumas[i].total as number, moneda: m.moneda },
    lineas: enV[i].length,
    registro: porLado[i].sinRegistro ? 'sin_registro' : enV[i].length > 0 ? 'libro' : 'cero_en_ventana',
  }));
  const pasos = ladosR.map((l) =>
    l.registro === 'sin_registro'
      ? t(`${l.nombre}: sin registro en el libro, compara contra ${fmt(l.cifra)}.`, `${l.nombre}: no record in the book, compared against ${fmt(l.cifra)}.`)
      : t(`${l.nombre}: ${l.lineas} línea(s) = ${fmt(l.cifra)}.`, `${l.nombre}: ${l.lineas} line(s) = ${fmt(l.cifra)}.`),
  );
  const declaraciones = [...declaracionesComunes(ctx), ...declararVentana(ctx, ventana, recortada, r.saldo && ventana.origen === 'frase')];
  declaraciones.push(t(r.regla[0], r.regla[1]));
  declaraciones.push(t(
    'Cada persona casa con las líneas cuya cuenta/destino o nota contienen su nombre (palabra entera).',
    'Each person matches the lines whose account/destination or note contain their name (whole word).',
  ));
  ladosR.forEach((l) => {
    if (l.registro === 'sin_registro') {
      declaraciones.push(t(`«${l.nombre}» no trae líneas en el libro: se declara sin registro y compara contra cero.`, `"${l.nombre}" has no lines in the book: declared as no record and compared against zero.`));
    } else if (l.registro === 'cero_en_ventana') {
      declaraciones.push(t(`«${l.nombre}» tiene líneas en el libro pero ninguna en la ventana: su cifra es cero.`, `"${l.nombre}" has lines in the book but none in the window: its figure is zero.`));
    }
    if (l.cifra.monto < 0) {
      declaraciones.push(t(`En «${l.nombre}» los abonos pasan las deudas: la cifra queda negativa, tal cual la da el libro.`, `For "${l.nombre}" the payments exceed the debts: the figure is negative, as the book gives it.`));
    }
  });
  declaraciones.push(...declararMoneda(ctx, m, todas));
  return comparar(ctx, 'ciudadanos', medida, ladosR[0], ladosR[1], ventana, supuesto, pasos, declaraciones, r.etiqueta);
}
