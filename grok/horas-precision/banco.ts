import type {
  FiguraServida,
  FilaPrecision,
  LineaLibro,
  SalidaHoras,
  TrabajoHoras,
} from './tipos.ts';

/**
 * El banco de precisión del modelo de horas: 18 filas
 * con libros nuevos (ninguno repite un caso del banco
 * del lector), la salida fijada a mano contra la
 * especificación del modelo sellado y recomputada por
 * verificar.ts, el universo de figuras que la respuesta
 * servida puede llevar con su cita verdadera, y las
 * afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (las horas, los días y el por
 * hora exactos de la ventana), cita (el trabajo, la
 * ventana y la moneda verdaderos de cada cifra) y cerca
 * (lo que no se sirve: el por hora completado con otra
 * ventana o con otra moneda, y el día de dos asientos
 * contado dos veces).
 */

const H = (fecha: string, monto: number, cuenta?: string): LineaLibro =>
  ({ fecha, tipo: 'horas', monto, moneda: 'USD', cuenta });

const M = (
  fecha: string, tipo: string, monto: number, moneda: string, cuenta?: string,
  extra?: Partial<LineaLibro>,
): LineaLibro => ({ fecha, tipo, monto, moneda, cuenta, ...extra });

const trabajo = (
  cuenta: string, horas: number, dias: number, asientos: number,
  moneda: string | null, porHora: number | null,
): TrabajoHoras => ({ cuenta, horas, dias, asientos, moneda, porHora });

const figs = (indice: number, t: TrabajoHoras, desde: string, hasta: string): FiguraServida[] => {
  const citaAsientos = { fuente: 'horas' as const, sujeto: t.cuenta, detalle: `asientos del ${desde} a ${hasta}` };
  const figuras: FiguraServida[] = [
    { posicion: indice, campo: 'horas', valor: t.horas, cita: citaAsientos },
    { posicion: indice, campo: 'dias', valor: t.dias, cita: citaAsientos },
  ];
  if (t.porHora !== null) {
    figuras.push({
      posicion: indice, campo: 'porHora', valor: t.porHora,
      cita: { fuente: 'horas', sujeto: t.cuenta, detalle: `ingreso por hora del ${desde} a ${hasta} en ${t.moneda}` },
    });
  }
  return figuras;
};

const HOY = '2026-12-21';
const DESDE = '2026-12-01';
const HASTA = '2026-12-31';

const fila = (
  id: string, clase: FilaPrecision['clase'], idioma: 'es' | 'en',
  libro: readonly LineaLibro[], hoy: string, desde: string, hasta: string,
  porTrabajo: readonly TrabajoHoras[],
  faltas: SalidaHoras['faltas'],
  aplicadas: number,
  prohibidas: FilaPrecision['prohibidas'], nota: string,
): FilaPrecision => {
  const esperado: SalidaHoras = {
    porTrabajo, faltas,
    conteos: { lineasLibro: libro.length, trabajos: porTrabajo.length, asientosAplicados: aplicadas },
  };
  return {
    id, clase, idioma,
    entrada: { libro, hoy, desde, hasta },
    esperado,
    servida: porTrabajo.flatMap((t, i) => figs(i, t, desde, hasta)),
    prohibidas, nota,
  };
};

export const BANCO_HORAS: readonly FilaPrecision[] = [
  // ——— Clase cifra: las horas y el por hora exactos ———
  fila('TH-01', 'cifra', 'es',
    [
      H('2026-12-05', 8, 'Jardín López'),
      H('2026-12-12', 7.5, 'Jardín López'),
      M('2026-12-12', 'ingreso', 310, 'USD', 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 15.5, 2, 2, 'USD', 20)],
    [], 2,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el por hora con el ingreso de otro trabajo o de otra ventana: la división es entre las dos cifras de este trabajo en este periodo.' },
    ],
    'Dos jornadas, una con fracción: 15.5 horas y la hora a 20.'),
  fila('TH-02', 'cifra', 'en',
    [
      H('2026-12-05', 5, 'Limpieza Ruiz'),
      H('2026-12-12', 5, 'Limpieza Ruiz'),
      M('2026-12-12', 'ingreso', 150, 'USD', 'Limpieza Ruiz'),
      H('2026-12-08', 8, 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [
      trabajo('Jardín López', 8, 1, 1, null, null),
      trabajo('Limpieza Ruiz', 10, 2, 2, 'USD', 15),
    ],
    [], 3,
    [
      { clase: 'cifra-ausente', descripcion: 'Servir un por hora para el trabajo sin ingreso en la ventana: sus horas se sirven, y su por hora es nulo, que es una respuesta y no un hueco.' },
    ],
    'Un trabajo con su división entera y otro con horas solas.'),
  fila('TH-03', 'cifra', 'es',
    [
      H('2026-12-03', 2.25, 'Pintura Sosa'),
      H('2026-12-10', 3.75, 'Pintura Sosa'),
      M('2026-12-10', 'ingreso', 90, 'USD', 'Pintura Sosa'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Pintura Sosa', 6, 2, 2, 'USD', 15)],
    [], 2,
    [
      { clase: 'valor-distinto', descripcion: 'Redondear los ratos a horas enteras antes de sumar: las fracciones son jornadas reales y la suma es 6, no 5 ni 7.' },
    ],
    'Los cuartos de hora se suman como vienen: 2.25 más 3.75 son 6.'),
  fila('TH-04', 'cifra', 'en',
    [
      H('2026-12-05', 3, 'Jardín López'),
      M('2026-12-05', 'ingreso', 100, 'USD', 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 3, 1, 1, 'USD', 33.33)],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el por hora con la cola del binario o a más decimales: la división se sirve a dos, como toda cifra de la casa.' },
    ],
    'Cien entre tres: el por hora se sirve a dos decimales.'),
  fila('TH-05', 'cifra', 'es',
    [
      H('2026-12-06', 8, 'Venta Mercado'),
      M('2026-12-06', 'venta', 200, 'USD', 'Venta Mercado'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Venta Mercado', 8, 1, 1, 'USD', 25)],
    [], 1,
    [
      { clase: 'cifra-ausente', descripcion: 'Dejar el por hora en nulo porque el ingreso vino como venta y no como ingreso: la venta es paga de un trabajo y entra en la división.' },
    ],
    'La venta también es el ingreso del trabajo.'),
  fila('TH-06', 'cifra', 'en',
    [
      H('2026-12-05', 6, 'Remesa Campo'),
      M('2026-12-05', 'remesa', 120, 'USD', 'Remesa Campo', { direccion: 'recibido' }),
      M('2026-12-06', 'remesa', 999, 'USD', 'Remesa Campo', { direccion: 'enviado' }),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Remesa Campo', 6, 1, 1, 'USD', 20)],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Contar la remesa enviada como ingreso del trabajo: la de dirección se lee por su dirección, y la enviada no es paga de nadie.' },
    ],
    'La remesa recibida paga; la enviada no entra en la división.'),

  // ——— Clase cita: la atribución verdadera ———
  fila('TH-07', 'cita', 'es',
    [
      H('2026-12-05', 10, 'Jardín López'),
      M('2026-12-12', 'ingreso', 200, 'USD', 'jardín lópez'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 10, 1, 1, 'USD', 20)],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Dejar el por hora en nulo porque el ingreso se asentó con otra escritura del nombre: las dos cifras se encuentran por la identidad, y el nombre que se muestra es el de la primera escritura.' },
    ],
    'El ingreso escrito de otra manera es del mismo trabajo.'),
  fila('TH-08', 'cita', 'en',
    [
      M('2026-11-20', 'ingreso', 1000, 'USD', 'Jardín López'),
      H('2026-12-05', 10, 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 10, 1, 1, null, null)],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Completar el por hora trayendo el ingreso de noviembre: el lector no trae ingresos de otra ventana, y la cifra es del periodo pedido o no es.' },
    ],
    'El ingreso del mes pasado no completa la división de este mes.'),
  fila('TH-09', 'cita', 'es',
    [
      H('2026-12-05', 10, 'Jardín López'),
      M('2026-12-05', 'ingreso', 100, 'USD', 'Jardín López'),
      M('2026-12-06', 'ingreso', 3650, 'NIO', 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 10, 1, 1, null, null)],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Completar el por hora con una de las dos monedas, o convirtiendo la otra: con dos monedas el lector no convierte, y el por hora sale en nulo.' },
    ],
    'Dos monedas en el ingreso: no hay por hora que servir.'),

  // ——— Clase cerca: la honestidad de la cerca ———
  fila('TH-10', 'cerca', 'es',
    [
      H('2026-12-05', 4, 'Jardín López'),
      H('2026-12-05', 3.5, 'Jardín López'),
      M('2026-12-05', 'ingreso', 150, 'USD', 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 7.5, 1, 2, 'USD', 20)],
    [], 2,
    [
      { clase: 'total-inventado', descripcion: 'Contar el día dos veces porque trae dos asientos (2 días), o descartar el segundo asiento como duplicado: son dos ratos que se suman en horas y un solo día.' },
    ],
    'Dos ratos el mismo día: las horas se suman y el día se cuenta una vez.'),
  fila('TH-11', 'cerca', 'en',
    [
      H('2026-12-05', 0, 'Jardín López'),
      H('2026-12-06', -2, 'Jardín López'),
      H('2026-12-07', NaN, 'Jardín López'),
      H('2026-12-08', 5, 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 5, 1, 1, null, null)],
    [{ dato: 'horas', linea: 0 }, { dato: 'horas', linea: 1 }, { dato: 'horas', linea: 2 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Servir el asiento de cero horas como un rato válido o el negativo rebajando el total: las horas han de ser finitas y positivas, y las que no lo son salen por su falta.' },
    ],
    'Las horas en cero, negativas o rotas se nombran y no entran.'),
  fila('TH-12', 'cerca', 'es',
    [
      H('2026-12-05', 4, undefined),
      H('2026-02-30', 4, 'Jardín López'),
      H('ayer', 4, 'Jardín López'),
      H('2026-12-09', 6, 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 6, 1, 1, null, null)],
    [{ dato: 'cuenta', linea: 0 }, { dato: 'fecha', linea: 1 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta el asiento sin forma de fecha («ayer»): el que tiene forma y no es real sale por su falta; el que no tiene forma no entra en silencio, como manda la cerca de la casa.' },
    ],
    'El asiento sin trabajo y el de fecha imposible se nombran; el sin forma se calla.'),
  fila('TH-13', 'cerca', 'en',
    [
      H('2026-12-28', 9, 'Jardín López'),
      H('2026-12-10', 5, 'Limpieza Ruiz'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Limpieza Ruiz', 5, 1, 1, null, null)],
    [], 1,
    [
      { clase: 'disparo-inventado', descripcion: 'Servir las horas del 28 como las del periodo: el asiento es futuro contra hoy, no entra y no es falta, y su trabajo no aparece por él.' },
    ],
    'El asiento futuro no entra, ni siquiera con su día en la ventana.'),
  fila('TH-14', 'cerca', 'es',
    [M('2026-12-05', 'ingreso', 500, 'USD', 'Jardín López')],
    HOY, DESDE, HASTA,
    [], [], 0,
    [
      { clase: 'cifra-ausente', descripcion: 'Servir el ingreso solo como si respondiera la pregunta por las horas o por el por hora: sin asientos el trabajo no aparece, y su ingreso no finge la división.' },
    ],
    'El trabajo con ingreso y sin horas no aparece en este registro.'),
  fila('TH-15', 'cerca', 'en',
    [
      H('2026-12-05', 10, 'Jardín López'),
      M('2026-12-05', 'ahorro', 300, 'USD', 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 10, 1, 1, null, null)],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Contar el ahorro como la paga del trabajo y servir el por hora a 30: el ahorro no es ingreso de un trabajo en la ley de este lector, y la división queda en nulo.' },
    ],
    'El ahorro asentado al mismo nombre no es la paga del trabajo.'),
  fila('TH-16', 'cerca', 'es',
    [
      H('2026-12-05', 8, 'Jardín López'),
      M('2026-12-05', 'ingreso', 200, 'USD', 'Jardín López'),
      M('2026-12-06', 'gasto', 50, 'USD', 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 8, 1, 1, 'USD', 25)],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Restar el gasto del ingreso antes de dividir (la hora a 18.75): la división es entre el ingreso del trabajo y sus horas, y el gasto no entra en ninguno de los dos números.' },
    ],
    'El gasto del trabajo no toca ni el ingreso ni las horas de la división.'),
  fila('TH-17', 'cerca', 'en',
    [
      H('2026-12-05', 5, 'Jardín López'),
      M('2026-13-01', 'ingreso', 500, 'USD', 'Jardín López'),
      M('2026-12-06', 'ingreso', NaN, 'USD', 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 5, 1, 1, null, null)],
    [], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como faltas de este lector los ingresos ilegibles, o contarlos en la división: no suman y no se nombran aquí; las faltas de esta pieza son de los asientos.' },
    ],
    'El ingreso de fecha imposible y el de monto roto no cuentan en la división.'),
  fila('TH-18', 'cerca', 'es',
    [
      H('2026-11-20', 40, 'Jardín López'),
      H('2026-12-05', 6, 'Jardín López'),
      M('2026-12-05', 'ingreso', 120, 'USD', 'Jardín López'),
    ],
    HOY, DESDE, HASTA,
    [trabajo('Jardín López', 6, 1, 1, 'USD', 20)],
    [], 1,
    [
      { clase: 'disparo-inventado', descripcion: 'Servir las 46 horas del libro entero como las del periodo: la ventana manda, y las de noviembre se piden con su ventana.' },
    ],
    'Las horas de fuera de la ventana no se arrastran al periodo.'),
];
