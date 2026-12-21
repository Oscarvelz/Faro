import type {
  ConsejoSobreRitmo,
  EntradaRitmo,
  Falta,
  ResultadoRitmo,
} from './tipos.ts';

/**
 * El ritmo de gasto por categoria: la segunda pieza del mapa que
 * esperaba entrada, construida entera hasta la firma. El ritmo es el
 * recto de la casa, el de las metas: a hoy, el gasto deberia llevar
 * la parte del tope que va del periodo. El consejo dispara cuando el
 * gasto pasa a ese ritmo por mas que el margen declarado.
 *
 * El umbral es una variable declarada de la entrada y viaja en el
 * consejo: esta pieza no trae su numero, porque ese numero es la ley
 * que Oscar firma, y ninguna silla la produce. Sin un umbral valido
 * la pieza no dispara nada y lo nombra por su falta, para que la
 * firma que falta se vea en la salida en vez de callarse. La
 * categoria pasada calla aqui: es la disparada de los cinco.
 */

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Una fecha real del calendario con la forma AAAA-MM-DD. */
function esFechaReal(fecha: unknown): fecha is string {
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

/** Dias del calendario de una fecha a otra (b menos a). */
function diasEntre(a: string, b: string): number {
  const ua = Date.UTC(Number(a.slice(0, 4)), Number(a.slice(5, 7)) - 1, Number(a.slice(8, 10)));
  const ub = Date.UTC(Number(b.slice(0, 4)), Number(b.slice(5, 7)) - 1, Number(b.slice(8, 10)));
  return Math.round((ub - ua) / 86400000);
}

export function evaluarRitmoCategoria(entrada: EntradaRitmo): ResultadoRitmo {
  const faltas: Falta[] = [];
  const consejos: ConsejoSobreRitmo[] = [];

  const umbralValido = typeof entrada.umbral === 'number' && Number.isFinite(entrada.umbral) && entrada.umbral >= 0;
  if (!umbralValido) {
    faltas.push({
      dato: 'umbral',
      detalle: 'La entrada no trae un umbral valido: es el numero que la firma de la ley da, y sin el este consejo no se dio.',
    });
    return { consejos, faltas, conteos: { disparados: 0 } };
  }
  const periodoValido = esFechaReal(entrada.periodoInicio) && esFechaReal(entrada.periodoFin)
    && entrada.periodoFin > entrada.periodoInicio && esFechaReal(entrada.hoy);
  if (!periodoValido) {
    faltas.push({
      dato: 'periodo',
      detalle: 'El periodo no es valido: sin sus dos fechas reales, con el fin despues del inicio, el ritmo no se midio.',
    });
    return { consejos, faltas, conteos: { disparados: 0 } };
  }
  if (entrada.hoy < entrada.periodoInicio || entrada.hoy > entrada.periodoFin) {
    return { consejos, faltas, conteos: { disparados: 0 } };
  }

  const transcurridos = diasEntre(entrada.periodoInicio, entrada.hoy);
  const totales = diasEntre(entrada.periodoInicio, entrada.periodoFin);
  for (const cat of entrada.categorias) {
    const juzgable = typeof cat.tope === 'number' && Number.isFinite(cat.tope) && cat.tope > 0
      && typeof cat.gastado === 'number' && Number.isFinite(cat.gastado);
    if (!juzgable) continue;
    if (cat.estado === 'pasado') continue;
    const esperado = (cat.tope * transcurridos) / totales;
    const exceso = cat.gastado - esperado;
    if (!(exceso > entrada.umbral * cat.tope)) continue;
    consejos.push({
      tipo: 'categoria_sobre_ritmo',
      categoria: cat.categoria,
      tope: redondear2(cat.tope),
      gastado: redondear2(cat.gastado),
      esperado: redondear2(esperado),
      exceso: redondear2(exceso),
      umbral: entrada.umbral,
    });
  }

  consejos.sort((a, b) => (a.categoria < b.categoria ? -1 : a.categoria > b.categoria ? 1 : 0));
  return { consejos, faltas, conteos: { disparados: consejos.length } };
}
