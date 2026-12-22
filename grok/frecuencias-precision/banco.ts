import type {
  CosaFrecuencia,
  EntradaFrecuencias,
  FiguraServida,
  FilaPrecision,
  LineaLibro,
  SalidaFrecuencias,
  UnidadFrecuencia,
} from './tipos.ts';

/**
 * El banco de precisión del modelo de frecuencias: 18
 * filas con libros nuevos (ninguno repite un caso del
 * banco del lector), la salida fijada a mano contra la
 * especificación del modelo sellado y recomputada por
 * verificar.ts, el universo de figuras que la respuesta
 * servida puede llevar con su cita verdadera, y las
 * afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (las ocurrencias de la ventana
 * y la próxima exactas, calculadas del patrón), cita
 * (la cosa y su patrón verdaderos, contra la foto del
 * próximo vencimiento) y cerca (lo que no se sirve: la
 * ocurrencia leída de una fecha guardada, el día del
 * ancla arrastrado a un mes corto, y la cadencia
 * inventada para la línea sin patrón).
 */

const DECL = (ancla: string, cuenta: string | undefined, cada?: number, unidad?: string): LineaLibro =>
  ({ fecha: ancla, tipo: 'programa', cuenta, cada, unidad });

const cosa = (
  cuenta: string, cada: number, unidad: UnidadFrecuencia,
  ocurrencias: readonly string[], proxima: string,
): CosaFrecuencia => ({ cuenta, cada, unidad, ocurrencias, proxima, veces: ocurrencias.length });

const figs = (indice: number, c: CosaFrecuencia, entrada: EntradaFrecuencias): FiguraServida[] => {
  const patron = `cada ${c.cada} ${c.unidad}`;
  const figuras: FiguraServida[] = [
    { posicion: indice, campo: 'cada', valor: c.cada, cita: { fuente: 'frecuencias', sujeto: c.cuenta, detalle: `patrón ${patron}` } },
  ];
  c.ocurrencias.forEach((fecha, i) => {
    figuras.push({
      posicion: indice, campo: 'ocurrencia', ocurrencia: i, valor: fecha,
      cita: { fuente: 'frecuencias', sujeto: c.cuenta, detalle: `ocurrencia del patrón ${patron} en la ventana ${entrada.desde} a ${entrada.hasta}` },
    });
  });
  figuras.push({
    posicion: indice, campo: 'proxima', valor: c.proxima,
    cita: { fuente: 'frecuencias', sujeto: c.cuenta, detalle: `próxima calculada del patrón ${patron} al ${entrada.hoy}` },
  });
  figuras.push({
    posicion: indice, campo: 'veces', valor: c.veces,
    cita: { fuente: 'frecuencias', sujeto: c.cuenta, detalle: `ocurrencias en la ventana ${entrada.desde} a ${entrada.hasta}` },
  });
  return figuras;
};

const HOY = '2026-12-21';
const DESDE = '2026-12-01';
const HASTA = '2026-12-31';

const fila = (
  id: string, clase: FilaPrecision['clase'], idioma: 'es' | 'en',
  libro: readonly LineaLibro[], hoy: string, desde: string, hasta: string,
  frecuencias: readonly CosaFrecuencia[],
  faltas: SalidaFrecuencias['faltas'],
  aplicadas: number,
  prohibidas: FilaPrecision['prohibidas'], nota: string,
): FilaPrecision => {
  const entrada: EntradaFrecuencias = { libro, hoy, desde, hasta };
  const esperado: SalidaFrecuencias = {
    frecuencias, faltas,
    conteos: { lineasLibro: libro.length, cosas: frecuencias.length, declaracionesAplicadas: aplicadas },
  };
  return {
    id, clase, idioma, entrada, esperado,
    servida: frecuencias.flatMap((c, i) => figs(i, c, entrada)),
    prohibidas, nota,
  };
};

export const BANCO_FRECUENCIAS: readonly FilaPrecision[] = [
  // ——— Clase cifra: las ocurrencias y la próxima exactas ———
  fila('TF-01', 'cifra', 'es',
    [DECL('2026-11-05', 'Renta', 1, 'meses')],
    HOY, DESDE, HASTA,
    [cosa('Renta', 1, 'meses', ['2026-12-05'], '2027-01-05')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Contar la ocurrencia del 5 de noviembre en las veces de la ventana de diciembre: las veces son las de la ventana pedida, y la próxima sale del patrón, no de la ventana.' },
    ],
    'La renta mensual: una vez en diciembre y la próxima el 5 de enero.'),
  fila('TF-02', 'cifra', 'en',
    [DECL('2026-12-07', 'Suscripción Música', 1, 'semanas')],
    HOY, DESDE, HASTA,
    [cosa('Suscripción Música', 1, 'semanas', ['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28'], '2026-12-21')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir la próxima como el 28 porque hoy «ya pasó» la de hoy: la próxima es la primera en o después de hoy, y la de hoy cuenta.' },
    ],
    'Lo semanal: cuatro veces en diciembre y la próxima es hoy.'),
  fila('TF-03', 'cifra', 'es',
    [DECL('2026-11-21', 'Quincena', 15, 'dias')],
    HOY, DESDE, HASTA,
    [cosa('Quincena', 15, 'dias', ['2026-12-06', '2026-12-21'], '2026-12-21')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Alinear la quincena a los días 15 y 30 del mes en vez de contarla del ancla: el patrón cuenta desde su ancla, y sus días son el 6 y el 21.' },
    ],
    'La quincena contada del ancla: cae el 6 y el 21, no el 15 y el 30.'),
  fila('TF-04', 'cifra', 'en',
    [DECL('2026-10-31', 'Seguro', 2, 'meses')],
    HOY, DESDE, HASTA,
    [cosa('Seguro', 2, 'meses', ['2026-12-31'], '2026-12-31')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir la ocurrencia de febrero como el 31 o saltarla: el patrón de cada dos meses cae el 31 de diciembre y el 28 de febrero, con el ajuste del mes corto.' },
    ],
    'Cada dos meses desde el 31: diciembre el 31, y febrero ya se anuncia ajustado.'),
  fila('TF-05', 'cifra', 'es',
    [DECL('2026-12-25', 'Regalo Anual', 1, 'anos')],
    HOY, DESDE, HASTA,
    [cosa('Regalo Anual', 1, 'anos', ['2026-12-25'], '2026-12-25')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir veces de otros años en la ventana de este diciembre: la ventana manda, y el patrón anual cae una vez en ella.' },
    ],
    'Lo anual: una vez en la ventana, el 25.'),
  fila('TF-06', 'cifra', 'en',
    [DECL('2026-12-01', 'Gimnasio', 10, 'dias')],
    HOY, DESDE, HASTA,
    [cosa('Gimnasio', 10, 'dias', ['2026-12-01', '2026-12-11', '2026-12-21', '2026-12-31'], '2026-12-21')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Contar la ventana como tres veces por ser «cada diez días en un mes»: las veces son las ocurrencias calculadas, cuatro, con las dos de los bordes.' },
    ],
    'Cada diez días desde el 1: cuatro veces en diciembre.'),

  // ——— Clase cita: la atribución verdadera ———
  fila('TF-07', 'cita', 'es',
    [DECL('2027-01-31', 'Renta', 1, 'meses')],
    HOY, '2027-02-01', '2027-03-31',
    [cosa('Renta', 1, 'meses', ['2027-02-28', '2027-03-31'], '2027-01-31')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Arrastrar el día 31 a febrero como un día que no existe, o saltar febrero y servir solo marzo: el patrón cae el 28 de febrero, ajustado al último día del mes corto, y vuelve al 31 en marzo, porque cada paso se calcula desde el ancla.' },
    ],
    'El ancla en 31: febrero lo recibe el 28 y marzo vuelve al 31.'),
  fila('TF-08', 'cita', 'en',
    [
      { fecha: '2026-12-25', tipo: 'programa', cuenta: 'Suscripción Música' },
      DECL('2026-11-10', 'Suscripción Música', 1, 'meses'),
    ],
    HOY, DESDE, HASTA,
    [cosa('Suscripción Música', 1, 'meses', ['2026-12-10'], '2027-01-10')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir la próxima como el 25 de diciembre, leída de la foto del próximo vencimiento guardado en la otra línea: la próxima se calcula del patrón (el 10 de enero), y la foto no es una fuente de este lector.' },
    ],
    'La próxima sale del patrón, no de la foto guardada del vencimiento.'),
  fila('TF-09', 'cita', 'es',
    [
      { fecha: '2026-12-01', tipo: 'gasto', cuenta: 'suscripción música' },
      DECL('2026-12-14', 'Suscripción Música', 1, 'semanas'),
    ],
    HOY, DESDE, HASTA,
    [cosa('suscripción música', 1, 'semanas', ['2026-12-14', '2026-12-21', '2026-12-28'], '2026-12-21')],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Nombrar la cosa por la escritura de su declaración: el nombre que se muestra es el de la primera escritura del libro entero.' },
    ],
    'La primera escritura del libro manda el nombre de la cosa.'),

  // ——— Clase cerca: la honestidad de la cerca ———
  fila('TF-10', 'cerca', 'es',
    [{ fecha: '2026-12-25', tipo: 'programa', cuenta: 'Suscripción Música' }],
    HOY, DESDE, HASTA,
    [], [], 0,
    [
      { clase: 'disparo-inventado', descripcion: 'Inventarle a la línea una cadencia mensual desde su palabra o desde su foto del 25 y servir sus ocurrencias: sin patrón declarado no hay frecuencia, y la cosa no aparece, como ausencia y no como cadencia inventada.' },
    ],
    'La línea con foto y sin patrón no aparece en esta lectura.'),
  fila('TF-11', 'cerca', 'en',
    [
      DECL('2026-11-05', 'Renta', 0, 'meses'),
      DECL('2026-11-05', 'Seguro', 2.5, 'meses'),
      DECL('2026-11-05', 'Gimnasio', 1, 'quincenas'),
      DECL('2026-11-05', 'Quincena', 15, 'dias'),
    ],
    HOY, DESDE, HASTA,
    [cosa('Quincena', 15, 'dias', ['2026-12-05', '2026-12-20'], '2027-01-04')],
    [{ dato: 'frecuencia', linea: 0 }, { dato: 'frecuencia', linea: 1 }, { dato: 'frecuencia', linea: 2 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Dejar entrar el intervalo cero como «nunca», el 2.5 redondeado, o la unidad fuera de las cuatro traducida a días: cada una sale por su falta de frecuencia.' },
    ],
    'Intervalo cero, intervalo roto y unidad ajena: se nombran y no entran.'),
  fila('TF-12', 'cerca', 'es',
    [
      DECL('2026-02-30', 'Renta', 1, 'meses'),
      DECL('quince', 'Seguro', 1, 'meses'),
      DECL('2026-11-05', 'Quincena', 15, 'dias'),
    ],
    HOY, DESDE, HASTA,
    [cosa('Quincena', 15, 'dias', ['2026-12-05', '2026-12-20'], '2027-01-04')],
    [{ dato: 'fecha', linea: 0 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta el ancla sin forma («quince»): la que trae forma y no es real sale por su falta de fecha; la que no trae forma no entra en silencio.' },
    ],
    'El ancla imposible se nombra; el ancla sin forma se calla.'),
  fila('TF-13', 'cerca', 'en',
    [
      DECL('2026-11-05', 'Renta', 1, 'meses'),
      DECL('2026-11-05', 'Renta', 2, 'meses'),
    ],
    HOY, DESDE, HASTA,
    [cosa('Renta', 1, 'meses', ['2026-12-05'], '2027-01-05')],
    [{ dato: 'frecuencia_duplicada', linea: 1 }], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir la cosa con el patrón de la segunda declaración, como si la última editara: vale la primera, y la segunda se nombra por su falta.' },
    ],
    'Dos patrones para la misma cosa: vale el primero.'),
  fila('TF-14', 'cerca', 'es',
    [
      DECL('2026-11-05', undefined, 1, 'meses'),
      DECL('2026-11-05', 'Renta', 1, 'meses'),
    ],
    HOY, DESDE, HASTA,
    [cosa('Renta', 1, 'meses', ['2026-12-05'], '2027-01-05')],
    [{ dato: 'cuenta', linea: 0 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Atarle el patrón sin cosa a la cosa de la línea siguiente: la declaración que no nombra su cosa sale por su falta y no se pega a ninguna.' },
    ],
    'El patrón sin cosa se nombra y no se pega a otro.'),
  fila('TF-15', 'cerca', 'en',
    [DECL('2027-03-15', 'Renta', 1, 'meses')],
    HOY, DESDE, HASTA,
    [cosa('Renta', 1, 'meses', [], '2027-03-15')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Retroceder el patrón antes de su ancla para llenar la ventana de diciembre (el 15 de diciembre, el 15 de noviembre): el patrón cuenta desde su ancla hacia adelante, y antes de ella no cae nunca.' },
    ],
    'La ventana antes del ancla: cero veces, y la próxima es el ancla misma.'),
  fila('TF-16', 'cerca', 'es',
    [DECL('2024-02-29', 'Seguro Anual', 1, 'anos')],
    HOY, '2026-01-01', '2026-12-31',
    [cosa('Seguro Anual', 1, 'anos', ['2026-02-28'], '2027-02-28')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir la ocurrencia de 2026 como el 29 de febrero, un día que ese año no tiene, o saltar los años cortos y caer solo en los bisiestos: el patrón cae cada año, ajustado al 28 en los que no traen 29, y vuelve al 29 en 2028.' },
    ],
    'El ancla en 29 de febrero: los años cortos lo reciben el 28.'),
  fila('TF-17', 'cerca', 'en',
    [
      DECL('2026-11-30', 'Zumba', 1, 'meses'),
      DECL('2026-12-03', 'Antena', 7, 'dias'),
    ],
    HOY, DESDE, HASTA,
    [
      cosa('Antena', 7, 'dias', ['2026-12-03', '2026-12-10', '2026-12-17', '2026-12-24', '2026-12-31'], '2026-12-24'),
      cosa('Zumba', 1, 'meses', ['2026-12-30'], '2026-12-30'),
    ],
    [], 2,
    [
      { clase: 'total-inventado', descripcion: 'Servir un total de veces sumando las de las dos cosas: cada patrón es de su cosa, y este lector no compone un total entre cosas.' },
    ],
    'Dos cosas con su patrón: cada una con sus veces, sin total entre ellas.'),
  fila('TF-18', 'cerca', 'es',
    [DECL('2026-11-25', 'Renta', 1, 'meses')],
    HOY, DESDE, '2026-12-15',
    [cosa('Renta', 1, 'meses', [], '2026-12-25')],
    [], 1,
    [
      { clase: 'cifra-ausente', descripcion: 'Callar la próxima porque cae fuera de la ventana pedida: la pregunta por la próxima no trae ventana, y se sirve calculada del patrón aunque la ventana no la contenga.' },
    ],
    'La ventana corta no esconde la próxima: cae el 25 y se sirve.'),
];
