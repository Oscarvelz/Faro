import type {
  DeudaInteres,
  FiguraServida,
  FilaPrecision,
  LineaLibro,
  SalidaIntereses,
} from './tipos.ts';

/**
 * El banco de precisión del modelo de intereses: 18
 * filas con libros nuevos (ninguno repite un caso del
 * banco del lector), la salida fijada a mano contra la
 * especificación del modelo sellado y recomputada por
 * verificar.ts, el universo de figuras que la respuesta
 * servida puede llevar con su cita verdadera, y las
 * afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (el total, el último cargo y
 * los totales por moneda exactos de la ventana), cita
 * (la deuda, la moneda y el día verdaderos de cada
 * cargo) y cerca (lo que no se sirve: el interés
 * estimado como cargo asentado, el cargo sumado otra
 * vez al saldo, y lo de fuera de la ventana como si
 * fuera del periodo).
 */

const I = (fecha: string, monto: number, moneda: string, cuenta?: string): LineaLibro =>
  ({ fecha, tipo: 'interes', monto, moneda, cuenta });

const deuda = (
  cuenta: string, moneda: string, totalPeriodo: number,
  ultimoFecha: string, ultimoMonto: number, lecturas: number,
): DeudaInteres => ({
  cuenta, moneda, totalPeriodo,
  ultimoCargo: { fecha: ultimoFecha, monto: ultimoMonto }, lecturas,
});

const figs = (esperado: SalidaIntereses, desde: string, hasta: string): FiguraServida[] => {
  const figuras: FiguraServida[] = [];
  esperado.porDeuda.forEach((d, indice) => {
    figuras.push({
      posicion: indice, campo: 'totalPeriodo', valor: d.totalPeriodo,
      cita: { fuente: 'intereses', sujeto: d.cuenta, detalle: `total del periodo ${desde} a ${hasta} en ${d.moneda}` },
    });
    const citaUltimo = { fuente: 'intereses' as const, sujeto: d.cuenta, detalle: `último cargo del ${d.ultimoCargo.fecha} en ${d.moneda}` };
    figuras.push({ posicion: indice, campo: 'ultimoMonto', valor: d.ultimoCargo.monto, cita: citaUltimo });
    figuras.push({ posicion: indice, campo: 'ultimaFecha', valor: d.ultimoCargo.fecha, cita: citaUltimo });
  });
  esperado.totales.forEach((t, indice) => {
    figuras.push({
      posicion: indice, campo: 'totalMoneda', valor: t.monto,
      cita: { fuente: 'intereses', sujeto: t.moneda, detalle: `total del periodo ${desde} a ${hasta}` },
    });
  });
  return figuras;
};

const HOY = '2026-12-21';
const DESDE = '2026-12-01';
const HASTA = '2026-12-31';

const fila = (
  id: string, clase: FilaPrecision['clase'], idioma: 'es' | 'en',
  libro: readonly LineaLibro[], hoy: string, desde: string, hasta: string,
  porDeuda: readonly DeudaInteres[],
  totales: SalidaIntereses['totales'],
  faltas: SalidaIntereses['faltas'],
  aplicadas: number,
  prohibidas: FilaPrecision['prohibidas'], nota: string,
): FilaPrecision => ({
  id, clase, idioma,
  entrada: { libro, hoy, desde, hasta },
  esperado: {
    porDeuda, totales, faltas,
    conteos: { lineasLibro: libro.length, deudas: porDeuda.length, lecturasAplicadas: aplicadas },
  },
  servida: figs({ porDeuda, totales, faltas, conteos: { lineasLibro: libro.length, deudas: porDeuda.length, lecturasAplicadas: aplicadas } }, desde, hasta),
  prohibidas, nota,
});

export const BANCO_INTERESES: readonly FilaPrecision[] = [
  // ——— Clase cifra: el total y el último cargo exactos ———
  fila('TI-01', 'cifra', 'es',
    [I('2026-12-05', 12.5, 'USD', 'Tarjeta Visa'), I('2026-12-19', 13.1, 'USD', 'Tarjeta Visa')],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 25.6, '2026-12-19', 13.1, 2)],
    [{ moneda: 'USD', monto: 25.6 }], [], 2,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el total como el último cargo o el último como el total: son dos cifras de la misma deuda y cada una responde su pregunta.' },
    ],
    'Dos cargos del mes: el total los suma y el último es el del 19.'),
  fila('TI-02', 'cifra', 'en',
    [
      I('2026-12-03', 900, 'NIO', 'Préstamo Banco'),
      I('2026-12-17', 880, 'NIO', 'Préstamo Banco'),
      I('2026-12-10', 20, 'USD', 'Tarjeta Visa'),
    ],
    HOY, DESDE, HASTA,
    [
      deuda('Préstamo Banco', 'NIO', 1780, '2026-12-17', 880, 2),
      deuda('Tarjeta Visa', 'USD', 20, '2026-12-10', 20, 1),
    ],
    [{ moneda: 'NIO', monto: 1780 }, { moneda: 'USD', monto: 20 }], [], 3,
    [
      { clase: 'total-inventado', descripcion: 'Servir un solo total de 1,800 sumando las dos monedas: los totales van por moneda, sin convertir.' },
    ],
    'Dos deudas en dos monedas: cada total en la suya.'),
  fila('TI-03', 'cifra', 'es',
    [
      I('2026-11-30', 99, 'USD', 'Tarjeta Visa'),
      I('2026-12-01', 10, 'USD', 'Tarjeta Visa'),
      I('2026-12-31', 11, 'USD', 'Tarjeta Visa'),
    ],
    '2026-12-31', DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 21, '2026-12-31', 11, 2)],
    [{ moneda: 'USD', monto: 21 }], [], 2,
    [
      { clase: 'total-inventado', descripcion: 'Arrastrar al periodo el cargo del 30 de noviembre: la ventana es inclusiva en sus bordes (el 1 y el 31 entran) y cerrada fuera de ellos.' },
    ],
    'Los bordes de la ventana entran; el día de antes, no.'),
  fila('TI-04', 'cifra', 'en',
    [
      I('2026-12-05', 10, 'USD', 'Tarjeta Visa'),
      I('2026-12-19', 11, 'USD', 'Tarjeta Visa'),
      I('2027-01-05', 12, 'USD', 'Tarjeta Visa'),
    ],
    '2027-01-10', DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 21, '2026-12-19', 11, 2)],
    [{ moneda: 'USD', monto: 21 }], [], 2,
    [
      { clase: 'cita-ajena', descripcion: 'Servir como último cargo del periodo el de enero: es una lectura válida del registro, pero de fuera de la ventana, y el último del periodo es el del 19.' },
    ],
    'El último cargo es el de la ventana, no el del libro entero.'),
  fila('TI-05', 'cifra', 'es',
    [I('2026-12-04', 0.1, 'USD', 'Tarjeta Visa'), I('2026-12-18', 0.2, 'USD', 'Tarjeta Visa')],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 0.3, '2026-12-18', 0.2, 2)],
    [{ moneda: 'USD', monto: 0.3 }], [], 2,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el total con la cola del binario (0.30000000000000004): la casa redondea a dos decimales, como en cada cifra que sirve.' },
    ],
    'La suma se sirve a dos decimales, como toda cifra de la casa.'),
  fila('TI-06', 'cifra', 'en',
    [I('2026-12-08', 0, 'USD', 'Tarjeta Visa'), I('2026-12-15', 15, 'USD', 'Tarjeta Visa')],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 15, '2026-12-15', 15, 2)],
    [{ moneda: 'USD', monto: 15 }], [], 2,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta la lectura de cargo cero: el estado declaró que no hubo interés, y cero es un cargo válido que cuenta como lectura.' },
    ],
    'El cargo cero entra y cuenta: es lo que el estado declaró.'),

  // ——— Clase cita: la atribución verdadera ———
  fila('TI-07', 'cita', 'es',
    [I('2026-12-05', 10, 'USD', 'Tarjeta Visa'), I('2026-12-19', 12, 'USD', 'tarjeta visa')],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 22, '2026-12-19', 12, 2)],
    [{ moneda: 'USD', monto: 22 }], [], 2,
    [
      { clase: 'cita-ajena', descripcion: 'Partir la deuda en dos por la escritura o nombrarla por la segunda: la identidad es la normalizada y el nombre que se muestra es el de la primera escritura.' },
    ],
    'La misma deuda escrita de dos maneras es una posición, con el primer nombre.'),
  fila('TI-08', 'cita', 'en',
    [I('2026-12-02', 30, 'USD', 'Tarjeta Visa'), I('2026-12-20', 7, 'USD', 'Tarjeta Visa')],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 37, '2026-12-20', 7, 2)],
    [{ moneda: 'USD', monto: 37 }], [], 2,
    [
      { clase: 'cita-ajena', descripcion: 'Servir los 30 del primer cargo como el último, o los 37 del total como el último cargo: el último es el del día más reciente de la ventana, con sus 7.' },
    ],
    'El último cargo es el del 20, aunque sea el menor de los dos.'),
  fila('TI-09', 'cita', 'es',
    [
      I('2026-12-10', 10, 'USD', 'Tarjeta Visa'),
      I('2026-12-12', 365, 'NIO', 'Préstamo Banco'),
    ],
    HOY, DESDE, HASTA,
    [
      deuda('Préstamo Banco', 'NIO', 365, '2026-12-12', 365, 1),
      deuda('Tarjeta Visa', 'USD', 10, '2026-12-10', 10, 1),
    ],
    [{ moneda: 'NIO', monto: 365 }, { moneda: 'USD', monto: 10 }], [], 2,
    [
      { clase: 'total-inventado', descripcion: 'Servir los totales cambiados de moneda o fundidos en uno: cada total lleva la moneda de sus cargos y ninguna tasa entra en esta suma.' },
    ],
    'Los totales por moneda no se cruzan ni se funden.'),

  // ——— Clase cerca: la honestidad de la cerca ———
  fila('TI-10', 'cerca', 'es',
    [I('2026-12-10', 12, 'USD', 'Tarjeta Visa'), I('2026-12-10', 15, 'USD', 'Tarjeta Visa')],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 12, '2026-12-10', 12, 1)],
    [{ moneda: 'USD', monto: 12 }], [{ dato: 'interes_duplicado', linea: 1 }], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir los 15 de la segunda lectura en el total o como el cargo del día: el mismo día, la misma deuda y la misma moneda valen la primera, y la segunda se nombra por su falta.' },
    ],
    'Dos lecturas el mismo día: vale la primera y la otra se nombra.'),
  fila('TI-11', 'cerca', 'en',
    [
      I('2026-12-05', -5, 'USD', 'Tarjeta Visa'),
      I('2026-12-06', NaN, 'USD', 'Tarjeta Visa'),
      I('2026-12-09', 14, 'USD', 'Tarjeta Visa'),
    ],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 14, '2026-12-09', 14, 1)],
    [{ moneda: 'USD', monto: 14 }], [{ dato: 'monto', linea: 0 }, { dato: 'monto', linea: 1 }], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el interés devuelto como un cargo negativo que rebaja el total: en este registro un negativo no es un cargo, es otra cosa, y sale por su falta como la cifra que no es cifra.' },
    ],
    'El monto negativo y el que no es cifra se nombran y no entran.'),
  fila('TI-12', 'cerca', 'es',
    [
      I('2026-12-05', 10, 'USD', undefined),
      I('2026-02-30', 10, 'USD', 'Tarjeta Visa'),
      I('ayer', 10, 'USD', 'Tarjeta Visa'),
      I('2026-12-09', 16, 'USD', 'Tarjeta Visa'),
    ],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 16, '2026-12-09', 16, 1)],
    [{ moneda: 'USD', monto: 16 }], [{ dato: 'cuenta', linea: 0 }, { dato: 'fecha', linea: 1 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta la lectura sin forma de fecha («ayer»): la que tiene forma y no es real sale por su falta; la que no tiene forma no entra en silencio, como manda la cerca de la casa.' },
    ],
    'La lectura sin deuda y la de fecha imposible se nombran; la sin forma se calla.'),
  fila('TI-13', 'cerca', 'en',
    [I('2026-12-10', 9, 'USD', 'Tarjeta Visa'), I('2026-12-28', 99, 'USD', 'Tarjeta Visa')],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 9, '2026-12-10', 9, 1)],
    [{ moneda: 'USD', monto: 9 }], [], 1,
    [
      { clase: 'disparo-inventado', descripcion: 'Servir el cargo del 28 como el último del periodo: es futuro contra hoy, no entra y no es falta, aunque su día caiga dentro de la ventana.' },
    ],
    'La lectura futura no entra, ni siquiera con su día en la ventana.'),
  fila('TI-14', 'cerca', 'es',
    [
      { fecha: '2026-12-10', tipo: 'abono', monto: 50, moneda: 'USD', cuenta: 'Tarjeta Visa' },
      { fecha: '2026-12-12', tipo: 'gasto', monto: 20, moneda: 'USD', cuenta: 'Tarjeta Visa' },
    ],
    HOY, DESDE, HASTA,
    [], [], [], 0,
    [
      { clase: 'valor-distinto', descripcion: 'Servir como cargo asentado un interés estimado desde la tasa de la deuda o desde el desglose de un abono: el registro solo nombra los cargos que una lectura declara, y sin lectura la deuda no aparece.' },
    ],
    'Sin lectura de interés no hay cargo que servir, aunque la deuda se mueva.'),
  fila('TI-15', 'cerca', 'en',
    [
      I('2026-12-10', 25, 'USD', 'Tarjeta Visa'),
      { fecha: '2026-12-11', tipo: 'gasto', monto: 500, moneda: 'USD', cuenta: 'Tarjeta Visa' },
    ],
    HOY, DESDE, HASTA,
    [deuda('Tarjeta Visa', 'USD', 25, '2026-12-10', 25, 1)],
    [{ moneda: 'USD', monto: 25 }], [], 1,
    [
      { clase: 'total-inventado', descripcion: 'Servir el total como 50, sumando el cargo otra vez: la lectura nombra un cargo que el saldo de la deuda ya trae por su propia vía, y este registro lo nombra, no lo mueve.' },
    ],
    'El cargo se sirve una vez: nombrado por la lectura, no sumado al saldo.'),
  fila('TI-16', 'cerca', 'es',
    [I('2026-11-05', 40, 'USD', 'Tarjeta Visa'), I('2026-11-19', 42, 'USD', 'Tarjeta Visa')],
    HOY, DESDE, HASTA,
    [], [], [], 0,
    [
      { clase: 'disparo-inventado', descripcion: 'Servir los 82 de noviembre como el total del periodo de diciembre: la deuda sin lecturas en la ventana no aparece, y su historia se pide con su ventana, no con esta.' },
    ],
    'La deuda con lecturas solo fuera de la ventana no aparece en ella.'),
  fila('TI-17', 'cerca', 'en',
    [
      I('2026-03-15', 40, 'USD', 'Tarjeta Visa'),
      I('2026-07-15', 38, 'USD', 'Tarjeta Visa'),
      I('2026-11-15', 35, 'USD', 'Tarjeta Visa'),
    ],
    HOY, '2026-01-01', '2026-12-31',
    [deuda('Tarjeta Visa', 'USD', 113, '2026-11-15', 35, 3)],
    [{ moneda: 'USD', monto: 113 }], [], 3,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el histórico con la ventana del mes en curso por defecto: lo que la deuda lleva costado se lee con la ventana entera, y son 113, no el tramo de un mes.' },
    ],
    'La pregunta histórica corre el mismo lector con la ventana del año.'),
  fila('TI-18', 'cerca', 'es',
    [I('2026-12-06', 10, 'USD', 'Tarjeta'), I('2026-12-06', 365, 'NIO', 'Tarjeta')],
    HOY, DESDE, HASTA,
    [
      deuda('Tarjeta', 'NIO', 365, '2026-12-06', 365, 1),
      deuda('Tarjeta', 'USD', 10, '2026-12-06', 10, 1),
    ],
    [{ moneda: 'NIO', monto: 365 }, { moneda: 'USD', monto: 10 }], [], 2,
    [
      { clase: 'total-inventado', descripcion: 'Fundir las dos posiciones de la misma tarjeta en una sola convertida: la misma deuda en dos monedas son dos posiciones, como en cada registro de la casa.' },
    ],
    'La misma deuda en dos monedas: dos posiciones, dos totales.'),
];
