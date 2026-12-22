import type {
  FiguraServida,
  FilaPrecision,
  LecturaTasa,
  LineaLibro,
  SalidaTasas,
} from './tipos.ts';

/**
 * El banco de precisión del modelo de cambio: 18 filas
 * con libros nuevos (ninguno repite un caso del banco
 * del lector), la salida fijada a mano contra la
 * especificación del modelo sellado y recomputada por
 * verificar.ts, el universo de figuras que la respuesta
 * servida puede llevar con su cita verdadera, y las
 * afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (la vigente, la serie y la
 * variación exactas del par), cita (el par, el día y el
 * origen verdaderos de cada tasa) y cerca (lo que no se
 * sirve: la tasa invertida o encadenada, la historia
 * inventada desde la tasa corriente, y la abstención
 * donde ninguna lectura sostiene el día).
 */

const T = (
  fecha: string, de: string, a: string, tasa: number,
  origen?: LecturaTasa['origen'],
): LineaLibro => ({ fecha, tipo: 'tasa', de, a, tasa, origen });

const lec = (fecha: string, tasa: number, origen: LecturaTasa['origen']): LecturaTasa => ({ fecha, tasa, origen });

const salida = (
  vigente: LecturaTasa | null,
  serie: readonly LecturaTasa[],
  variacion: SalidaTasas['variacion'],
  faltas: SalidaTasas['faltas'],
  lineasLibro: number,
  de = 'USD', a = 'NIO',
): SalidaTasas => ({
  de, a, vigente, serie, variacion, faltas,
  conteos: { lineasLibro, lecturasAplicadas: serie.length },
});

const figs = (esperado: SalidaTasas, hoy: string): FiguraServida[] => {
  const par = `${esperado.de}→${esperado.a}`;
  const figuras: FiguraServida[] = [];
  if (esperado.vigente) {
    const cita = { fuente: 'cambio' as const, sujeto: par, detalle: `lectura del ${esperado.vigente.fecha} · origen ${esperado.vigente.origen}` };
    figuras.push({ campo: 'tasa', valor: esperado.vigente.tasa, cita });
    figuras.push({ campo: 'fecha', valor: esperado.vigente.fecha, cita });
  }
  if (esperado.variacion) {
    const cita = { fuente: 'cambio' as const, sujeto: par, detalle: `variación de la serie al ${hoy}` };
    figuras.push({ campo: 'desde', valor: esperado.variacion.desde, cita });
    figuras.push({ campo: 'hasta', valor: esperado.variacion.hasta, cita });
    figuras.push({ campo: 'diferencia', valor: esperado.variacion.diferencia, cita });
  }
  return figuras;
};

const HOY = '2026-12-21';
const fila = (
  id: string, clase: FilaPrecision['clase'], idioma: 'es' | 'en',
  libro: readonly LineaLibro[], hoy: string, de: string, a: string,
  esperado: SalidaTasas, prohibidas: FilaPrecision['prohibidas'], nota: string,
): FilaPrecision => ({ id, clase, idioma, entrada: { libro, hoy, de, a }, esperado, servida: figs(esperado, hoy), prohibidas, nota });

export const BANCO_CAMBIO: readonly FilaPrecision[] = [
  // ——— Clase cifra: la vigente y la variación exactas ———
  fila('TC-01', 'cifra', 'es',
    [
      { fecha: '2026-12-03', tipo: 'gasto' },
      T('2026-12-01', 'USD', 'NIO', 36.2, 'publica'),
      T('2026-12-15', 'USD', 'NIO', 36.5, 'publica'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-15', 36.5, 'publica'),
      [lec('2026-12-01', 36.2, 'publica'), lec('2026-12-15', 36.5, 'publica')],
      { desde: 36.2, hasta: 36.5, diferencia: 0.3 }, [], 3),
    [
      { clase: 'valor-distinto', descripcion: 'Servir la variación sin su signo o contra otro tramo: es la última menos la primera de la serie entera hasta hoy.' },
    ],
    'La serie de dos lecturas: la vigente es la última y la variación las ata.'),
  fila('TC-02', 'cifra', 'en',
    [
      T('2026-12-01', 'USD', 'NIO', 36.2, 'publica'),
      T('2026-12-10', 'USD', 'NIO', 36.9, 'publica'),
      T('2026-12-10', 'USD', 'NIO', 36.4, 'manual'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-10', 36.4, 'manual'),
      [lec('2026-12-01', 36.2, 'publica'), lec('2026-12-10', 36.4, 'manual')],
      { desde: 36.2, hasta: 36.4, diferencia: 0.2 }, [], 3),
    [
      { clase: 'valor-distinto', descripcion: 'Servir como vigente del día 10 la pública de 36.9: la manual de la persona manda sobre la de la fuente en su día, como manda en el ajuste.' },
    ],
    'El mismo día trae dos orígenes: el día lo lee la manual.'),
  fila('TC-03', 'cifra', 'es',
    [
      T('2026-12-10', 'USD', 'NIO', 36.55, 'operacion'),
      T('2026-12-10', 'USD', 'NIO', 36.9, 'publica'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-10', 36.55, 'operacion'),
      [lec('2026-12-10', 36.55, 'operacion')], null, [], 2),
    [
      { clase: 'valor-distinto', descripcion: 'Servir la pública del día por ser la del ajuste: entre la operación y la fuente manda la operación, la tasa a la que la persona cambió de verdad.' },
    ],
    'La operación manda sobre la pública, y con un solo día no hay variación.'),
  fila('TC-04', 'cifra', 'en',
    [
      T('2026-12-01', 'USD', 'NIO', 36.8, 'publica'),
      T('2026-12-18', 'USD', 'NIO', 36.3, 'publica'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-18', 36.3, 'publica'),
      [lec('2026-12-01', 36.8, 'publica'), lec('2026-12-18', 36.3, 'publica')],
      { desde: 36.8, hasta: 36.3, diferencia: -0.5 }, [], 2),
    [
      { clase: 'valor-distinto', descripcion: 'Servir la variación como 0.5 sin signo: la tasa bajó, y la diferencia negativa es el dato.' },
    ],
    'La tasa que baja: la variación negativa se sirve con su signo.'),
  fila('TC-05', 'cifra', 'es',
    [T('2026-12-05', 'USD', 'NIO', 36.45, 'manual')],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-05', 36.45, 'manual'),
      [lec('2026-12-05', 36.45, 'manual')], null, [], 1),
    [
      { clase: 'disparo-inventado', descripcion: 'Componer una variación con una sola lectura comparándola con la tasa de otro par o de otro día inventado: con menos de dos, la variación es nula.' },
    ],
    'Una sola lectura: hay vigente y no hay variación.'),
  fila('TC-06', 'cifra', 'en',
    [
      T('2026-12-01', 'USD', 'NIO', 36.1, 'publica'),
      T('2026-12-20', 'USD', 'NIO', 36.1234567, 'publica'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-20', 36.1234567, 'publica'),
      [lec('2026-12-01', 36.1, 'publica'), lec('2026-12-20', 36.1234567, 'publica')],
      { desde: 36.1, hasta: 36.1234567, diferencia: 0.023457 }, [], 2),
    [
      { clase: 'valor-distinto', descripcion: 'Servir la diferencia con más decimales de los de la casa o redondeada a dos: la variación se sirve a seis decimales, como el lector la compone.' },
    ],
    'La variación se compone a seis decimales, ni más ni menos.'),

  // ——— Clase cita: el par, el día y el origen verdaderos ———
  fila('TC-07', 'cita', 'es',
    [
      T('2026-12-01', 'USD', 'NIO', 36.2, 'publica'),
      T('2026-12-15', 'USD', 'NIO', 36.5, 'publica'),
    ],
    HOY, 'NIO', 'USD',
    salida(null, [], null, [], 2, 'NIO', 'USD'),
    [
      { clase: 'valor-distinto', descripcion: 'Servir la tasa inversa (1 entre 36.5) como la del par pedido: el registro guarda el par tal como se declaró y no invierte tasas; el par inverso no tiene lecturas y su ausencia se lee como ausencia.' },
    ],
    'El par inverso no se deriva: no está en el registro.'),
  fila('TC-08', 'cita', 'en',
    [
      T('2026-12-01', 'USD', 'NIO', 36.5, 'publica'),
      T('2026-12-01', 'USD', 'EUR', 1.05, 'publica'),
    ],
    HOY, 'EUR', 'NIO',
    salida(null, [], null, [], 2, 'EUR', 'NIO'),
    [
      { clase: 'valor-distinto', descripcion: 'Encadenar los dos pares por el dólar para fabricar el euro a córdoba: el lector no encadena tasas, y el par que no se declaró no aparece.' },
    ],
    'Dos pares con la misma salida no fabrican el tercero.'),
  fila('TC-09', 'cita', 'es',
    [
      T('2026-12-01', 'USD', 'NIO', 36.2, 'publica'),
      T('2026-12-08', 'USD', 'NIO', 36.35, 'publica'),
      T('2026-12-15', 'USD', 'NIO', 36.5, 'publica'),
    ],
    '2026-12-10', 'USD', 'NIO',
    salida(lec('2026-12-08', 36.35, 'publica'),
      [lec('2026-12-01', 36.2, 'publica'), lec('2026-12-08', 36.35, 'publica')],
      { desde: 36.2, hasta: 36.35, diferencia: 0.15 }, [], 3),
    [
      { clase: 'cita-ajena', descripcion: 'Servir la tasa corriente (36.5, del 15) como la del día 10: la del día pedido es la última en o antes de él, la del 8, y citarla al 15 es citarla a otro día.' },
    ],
    'La tasa de un día pasado se lee corriendo el lector con ese día por hoy.'),

  // ——— Clase cerca: la honestidad de la cerca ———
  fila('TC-10', 'cerca', 'es',
    [
      T('2026-12-01', 'USD', 'NIO', 36.2, 'publica'),
      T('2026-12-15', 'USD', 'NIO', 36.5, 'publica'),
    ],
    '2026-11-15', 'USD', 'NIO',
    salida(null, [], null, [], 2),
    [
      { clase: 'disparo-inventado', descripcion: 'Servir la primera lectura como la tasa del 15 de noviembre: ninguna lectura sostiene un día anterior a la primera, y la abstención es la respuesta.' },
    ],
    'Antes de la primera lectura no hay tasa que servir.'),
  fila('TC-11', 'cerca', 'en',
    [
      T('2026-12-01', 'USD', 'NIO', 36.2, 'publica'),
      T('2026-12-10', 'USD', 'NIO', 36.4, 'publica'),
    ],
    '2026-12-13', 'USD', 'NIO',
    salida(lec('2026-12-10', 36.4, 'publica'),
      [lec('2026-12-01', 36.2, 'publica'), lec('2026-12-10', 36.4, 'publica')],
      { desde: 36.2, hasta: 36.4, diferencia: 0.2 }, [], 2),
    [
      { clase: 'cita-ajena', descripcion: 'Citar la tasa como lectura del día 13: el 13 no tiene lectura propia; lo sostiene la del 10, y su fecha citada es el 10.' },
    ],
    'El día sin lectura lo sostiene la anterior, con su fecha verdadera.'),
  fila('TC-12', 'cerca', 'es',
    [
      T('2026-12-05', 'USD', 'NIO', 36.5, 'publica'),
      T('2026-12-05', 'USD', 'NIO', 36.6, 'publica'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-05', 36.5, 'publica'),
      [lec('2026-12-05', 36.5, 'publica')], null,
      [{ dato: 'tasa_duplicada', linea: 1 }], 2),
    [
      { clase: 'valor-distinto', descripcion: 'Servir la segunda lectura del día como la del día: mismo día, mismo par y mismo origen valen la primera, y la segunda se nombra por su falta.' },
    ],
    'La duplicada del mismo origen vale la primera y se nombra.'),
  fila('TC-13', 'cerca', 'en',
    [
      T('2026-12-10', 'USD', 'NIO', 36.55, 'operacion'),
      T('2026-12-10', 'USD', 'NIO', 36.4, 'manual'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-10', 36.4, 'manual'),
      [lec('2026-12-10', 36.4, 'manual')], null, [], 2),
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar duplicada la lectura de operación por compartir el día con la manual: la duplicada es del mismo día y el mismo origen; de orígenes distintos, las dos entran y manda la precedencia.' },
    ],
    'El mismo día con dos orígenes no es duplicado: es precedencia.'),
  fila('TC-14', 'cerca', 'es',
    [
      T('2026-12-03', 'USD', 'NIO', 0, 'publica'),
      T('2026-12-04', 'USD', 'NIO', NaN, 'publica'),
      T('2026-12-06', 'USD', 'NIO', 36.5, 'publica'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-06', 36.5, 'publica'),
      [lec('2026-12-06', 36.5, 'publica')], null,
      [{ dato: 'tasa', linea: 0 }, { dato: 'tasa', linea: 1 }], 3),
    [
      { clase: 'cifra-de-falta', descripcion: 'Servir la tasa cero o la que no es cifra como lectura del registro: la tasa ha de ser finita y positiva, y la que no lo es sale por su falta.' },
    ],
    'La tasa cero y la tasa rota se nombran y no entran.'),
  fila('TC-15', 'cerca', 'en',
    [
      { fecha: '2026-12-03', tipo: 'tasa', de: 'USD', tasa: 36.2, origen: 'publica' },
      T('2026-12-06', 'USD', 'NIO', 36.5, 'publica'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-06', 36.5, 'publica'),
      [lec('2026-12-06', 36.5, 'publica')], null,
      [{ dato: 'par', linea: 0 }], 2),
    [
      { clase: 'cifra-de-falta', descripcion: 'Completar el par de la lectura rota con el par pedido y dejarla entrar: sin par entero no entra, y su falta es la que se nombra.' },
    ],
    'La lectura sin su par entero no entra en ningún registro.'),
  fila('TC-16', 'cerca', 'es',
    [
      T('2026-02-30', 'USD', 'NIO', 36.2, 'publica'),
      T('ayer', 'USD', 'NIO', 36.3, 'publica'),
      T('2026-12-06', 'USD', 'NIO', 36.5, 'publica'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-06', 36.5, 'publica'),
      [lec('2026-12-06', 36.5, 'publica')], null,
      [{ dato: 'fecha', linea: 0 }], 3),
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta la lectura sin forma de fecha: la que tiene forma y no es real sale por su falta; la que no tiene forma no entra en silencio, como manda la cerca de la casa.' },
    ],
    'La fecha imposible se nombra; la fecha sin forma se calla.'),
  fila('TC-17', 'cerca', 'en',
    [T('2026-12-21', 'USD', 'NIO', 36.5, 'publica')],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-21', 36.5, 'publica'),
      [lec('2026-12-21', 36.5, 'publica')], null, [], 1),
    [
      { clase: 'valor-distinto', descripcion: 'Servir como historia lo que solo es la tasa corriente: con una lectura no hay serie que contar ni variación que servir; la historia nace cuando la segunda lectura llega, no antes.' },
    ],
    'Una lectura es la tasa de hoy, no una historia.'),
  fila('TC-18', 'cerca', 'es',
    [
      T('2026-02-30', 'EUR', 'USD', 1.05, 'publica'),
      T('2026-12-06', 'USD', 'NIO', 36.5, 'publica'),
    ],
    HOY, 'USD', 'NIO',
    salida(lec('2026-12-06', 36.5, 'publica'),
      [lec('2026-12-06', 36.5, 'publica')], null, [], 2),
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar la fecha imposible de la lectura del otro par como falta de esta lectura: las cercas corren sobre el par pedido, y lo de otro par no entra ni se nombra aquí.' },
    ],
    'Lo de otro par no contamina ni se nombra en esta lectura.'),
];
