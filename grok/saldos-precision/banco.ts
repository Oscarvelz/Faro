import type {
  FiguraServida,
  FilaPrecision,
  LineaLibro,
  PosicionSaldo,
} from './tipos.ts';

/**
 * El banco de precisión del modelo de saldos: 19 filas
 * con libros nuevos (ninguno repite un caso del banco
 * del lector), la salida fijada a mano contra la
 * especificación del modelo sellado y recomputada por
 * verificar.ts, el universo de figuras que la respuesta
 * servida puede llevar con su cita verdadera, y las
 * afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (el declarado, la diferencia y
 * el anclado exactos de cada posición), cita (la cuenta,
 * la moneda y el día verdaderos de cada lectura) y cerca
 * (lo que no se sirve: la suma de movimientos como
 * declarado, la diferencia corregida en silencio, la
 * lectura futura como vigente).
 */

const L = (
  fecha: string, tipo: string, monto: number, moneda: string,
  cuenta?: string, extra?: Partial<LineaLibro>,
): LineaLibro => ({ fecha, tipo, monto, moneda, cuenta, ...extra });

const pos = (
  cuenta: string, moneda: string, declarado: number, fechaLectura: string,
  diferenciaEnLectura: number, saldo: number, lecturas: number,
): PosicionSaldo => ({ cuenta, moneda, declarado, fechaLectura, diferenciaEnLectura, saldo, lecturas });

const figs = (i: number, p: PosicionSaldo, hoy: string): FiguraServida[] => {
  const citaLectura = { fuente: 'saldos' as const, sujeto: p.cuenta, detalle: `lectura del ${p.fechaLectura} en ${p.moneda}` };
  return [
    { posicion: i, campo: 'declarado', valor: p.declarado, cita: citaLectura },
    { posicion: i, campo: 'fechaLectura', valor: p.fechaLectura, cita: citaLectura },
    { posicion: i, campo: 'diferencia', valor: p.diferenciaEnLectura, cita: { fuente: 'saldos', sujeto: p.cuenta, detalle: `diferencia en la lectura del ${p.fechaLectura}` } },
    { posicion: i, campo: 'saldo', valor: p.saldo, cita: { fuente: 'saldos', sujeto: p.cuenta, detalle: `saldo anclado al ${hoy}` } },
  ];
};

const HOY = '2026-12-21';

export const BANCO_SALDOS: readonly FilaPrecision[] = [
  // ——— Clase cifra: el declarado, la diferencia y el anclado exactos ———
  {
    id: 'SD-01', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-01', 'ingreso', 1000, 'USD', 'Banco'),
        L('2026-12-05', 'gasto', 250, 'USD', 'Banco'),
        L('2026-12-10', 'saldo', 750, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 750, '2026-12-10', 0, 750, 1)],
      faltas: [],
      conteos: { lineasLibro: 3, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', 750, '2026-12-10', 0, 750, 1), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir la diferencia con el signo cambiado o el declarado como suma de movimientos: el declarado es el de la lectura, y la diferencia es lo que los movimientos suman hasta su día menos él.' },
    ],
    nota: 'La lectura que cuadra: diferencia cero y el anclado igual al declarado.',
  },
  {
    id: 'SD-02', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-02', 'ingreso', 900, 'USD', 'Wallet'),
        L('2026-12-06', 'gasto', 100, 'USD', 'Wallet'),
        L('2026-12-10', 'saldo', 780, 'USD', 'Wallet'),
        L('2026-12-15', 'gasto', 30, 'USD', 'Wallet'),
      ],
    },
    esperado: {
      saldos: [pos('Wallet', 'USD', 780, '2026-12-10', 20, 750, 1)],
      faltas: [],
      conteos: { lineasLibro: 4, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Wallet', 'USD', 780, '2026-12-10', 20, 750, 1), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir la diferencia como −20: los movimientos suman 20 más que el banco hasta la lectura, y el signo es el de esa resta.' },
    ],
    nota: 'El libro suma más que el banco: la diferencia es positiva y se dice.',
  },
  {
    id: 'SD-03', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-10', 'ingreso', 500, 'USD', 'Caja'),
        L('2026-12-10', 'saldo', 500, 'USD', 'Caja'),
        L('2026-12-12', 'gasto', 100, 'USD', 'Caja'),
      ],
    },
    esperado: {
      saldos: [pos('Caja', 'USD', 500, '2026-12-10', 0, 400, 1)],
      faltas: [],
      conteos: { lineasLibro: 3, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Caja', 'USD', 500, '2026-12-10', 0, 400, 1), HOY),
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Contar el ingreso del día de la lectura también después de ella (saldo 900 o 300): ese día ya está dentro de la lectura y no se cuenta dos veces.' },
    ],
    nota: 'El movimiento del mismo día de la lectura vive dentro de ella, no tras ella.',
  },
  {
    id: 'SD-04', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-03', 'gasto', 50, 'USD', 'Banco'),
        L('2026-12-08', 'saldo', -50, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', -50, '2026-12-08', 0, -50, 1)],
      faltas: [],
      conteos: { lineasLibro: 2, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', -50, '2026-12-08', 0, -50, 1), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el declarado sin su signo o en cero: la cuenta declara negativo, tal como el banco lo da.' },
    ],
    nota: 'El saldo declarado negativo se sirve negativo: es un dato, no un error.',
  },
  {
    id: 'SD-05', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-11-20', 'ingreso', 615, 'USD', 'Banco'),
        L('2026-11-30', 'saldo', 600, 'USD', 'Banco'),
        L('2026-12-15', 'saldo', 620, 'USD', 'Banco'),
        L('2026-12-18', 'ingreso', 80, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 620, '2026-12-15', -5, 700, 2)],
      faltas: [],
      conteos: { lineasLibro: 4, posiciones: 1, lecturasAplicadas: 2 },
    },
    servida: figs(0, pos('Banco', 'USD', 620, '2026-12-15', -5, 700, 2), HOY),
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Servir como vigente la lectura de noviembre: la vigente es la última en o antes de hoy, la del 15, y la diferencia se lee contra ella.' },
    ],
    nota: 'Dos lecturas: manda la última, y la diferencia es contra ella.',
  },
  {
    id: 'SD-06', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-01', 'ingreso', 200, 'USD', 'Banco'),
        L('2026-12-05', 'saldo', 200, 'USD', 'Banco'),
        L('2026-12-01', 'ingreso', 36500, 'NIO', 'Banco'),
        L('2026-12-05', 'saldo', 36500, 'NIO', 'Banco'),
      ],
    },
    esperado: {
      saldos: [
        pos('Banco', 'NIO', 36500, '2026-12-05', 0, 36500, 1),
        pos('Banco', 'USD', 200, '2026-12-05', 0, 200, 1),
      ],
      faltas: [],
      conteos: { lineasLibro: 4, posiciones: 2, lecturasAplicadas: 2 },
    },
    servida: [
      ...figs(0, pos('Banco', 'NIO', 36500, '2026-12-05', 0, 36500, 1), HOY),
      ...figs(1, pos('Banco', 'USD', 200, '2026-12-05', 0, 200, 1), HOY),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir las dos posiciones como una sola convertida: cada moneda ancla por su lado, y ninguna tasa entra en esta lectura.' },
    ],
    nota: 'Una cuenta, dos monedas, dos posiciones: el ancla no convierte.',
  },

  // ——— Clase cita: la atribución verdadera ———
  {
    id: 'SD-07', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-02', 'ingreso', 300, 'USD', 'Banco Nacional'),
        L('2026-12-09', 'saldo', 300, 'USD', 'banco nacional'),
      ],
    },
    esperado: {
      saldos: [pos('Banco Nacional', 'USD', 300, '2026-12-09', 0, 300, 1)],
      faltas: [],
      conteos: { lineasLibro: 2, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco Nacional', 'USD', 300, '2026-12-09', 0, 300, 1), HOY),
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Servir la posición con el nombre de la escritura de la lectura («banco nacional») o partirla en dos cuentas: la identidad es la normalizada y el nombre que se muestra es el de la primera escritura del libro.' },
    ],
    nota: 'La misma cuenta escrita de dos maneras es una posición, con el primer nombre.',
  },
  {
    id: 'SD-08', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-01', 'ingreso', 1000, 'USD', 'Banco'),
        L('2026-12-05', 'mover', 400, 'USD', 'Banco', { hacia: 'Caja' }),
        L('2026-12-10', 'saldo', 600, 'USD', 'Banco'),
        L('2026-12-10', 'saldo', 400, 'USD', 'Caja'),
      ],
    },
    esperado: {
      saldos: [
        pos('Banco', 'USD', 600, '2026-12-10', 0, 600, 1),
        pos('Caja', 'USD', 400, '2026-12-10', 0, 400, 1),
      ],
      faltas: [],
      conteos: { lineasLibro: 4, posiciones: 2, lecturasAplicadas: 2 },
    },
    servida: [
      ...figs(0, pos('Banco', 'USD', 600, '2026-12-10', 0, 600, 1), HOY),
      ...figs(1, pos('Caja', 'USD', 400, '2026-12-10', 0, 400, 1), HOY),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Contar el traspaso como dinero nuevo (1,400 entre las dos cuentas): salió de una y entró en la otra, y cada lectura cuadra con su lado.' },
    ],
    nota: 'El traspaso mueve el ancla entre cuentas sin crear dinero.',
  },
  {
    id: 'SD-09', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-01', 'ingreso', 500, 'USD', 'Banco'),
        L('2026-12-06', 'saldo', 450, 'USD', 'Banco'),
        L('2026-12-20', 'gasto', 450, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 450, '2026-12-06', 50, 0, 1)],
      faltas: [],
      conteos: { lineasLibro: 3, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', 450, '2026-12-06', 50, 0, 1), HOY),
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar los 50 como la diferencia de hoy: la diferencia era en la lectura del 6; al 21 el anclado ya cerró en cero por el gasto posterior, y son dos cifras de dos días.' },
    ],
    nota: 'La diferencia lleva la fecha de su lectura, no la de hoy.',
  },

  // ——— Clase cerca: la honestidad de la cerca ———
  {
    id: 'SD-10', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-10', 'ingreso', 700, 'USD', 'Banco'),
        L('2026-12-28', 'saldo', 700, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [],
      faltas: [],
      conteos: { lineasLibro: 2, posiciones: 0, lecturasAplicadas: 0 },
    },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir la lectura del 28 como vigente: es futura, no entra y no es falta; la cuenta queda sin posición, como si la lectura no estuviera.' },
    ],
    nota: 'La lectura futura no ancla nada todavía, y tampoco es una falta.',
  },
  {
    id: 'SD-11', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-01', 'ingreso', 300, 'USD', 'Banco'),
        L('2026-12-05', 'saldo', 300, 'USD', 'Banco'),
        L('2026-12-05', 'saldo', 310, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 300, '2026-12-05', 0, 300, 1)],
      faltas: [{ dato: 'saldo_duplicado', linea: 2 }],
      conteos: { lineasLibro: 3, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', 300, '2026-12-05', 0, 300, 1), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir como declarado el 310 de la segunda lectura: el mismo día, la misma cuenta y la misma moneda valen la primera, y la segunda se nombra por su falta.' },
    ],
    nota: 'Dos lecturas el mismo día: vale la primera y la otra se nombra.',
  },
  {
    id: 'SD-12', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-02-30', 'saldo', 100, 'USD', 'Banco'),
        L('ayer', 'saldo', 100, 'USD', 'Banco'),
        L('2026-12-03', 'ingreso', 200, 'USD', 'Banco'),
        L('2026-12-09', 'saldo', 200, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 200, '2026-12-09', 0, 200, 1)],
      faltas: [{ dato: 'fecha', linea: 0 }],
      conteos: { lineasLibro: 4, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', 200, '2026-12-09', 0, 200, 1), HOY),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta la lectura sin forma de fecha («ayer»): la que tiene forma y no es real sale por su falta; la que no tiene forma no entra en silencio, como manda la cerca de la casa.' },
    ],
    nota: 'La fecha imposible se nombra; la fecha sin forma se calla.',
  },
  {
    id: 'SD-13', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-05', 'saldo', 100, 'USD', undefined),
        L('2026-12-05', 'saldo', NaN, 'USD', 'Banco'),
        L('2026-12-02', 'ingreso', 50, 'USD', 'Banco'),
        L('2026-12-06', 'saldo', 50, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 50, '2026-12-06', 0, 50, 1)],
      faltas: [{ dato: 'cuenta', linea: 0 }, { dato: 'monto', linea: 1 }],
      conteos: { lineasLibro: 4, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', 50, '2026-12-06', 0, 50, 1), HOY),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Anclar una cuenta con la lectura que no la nombra, o con la cifra que no es cifra: cada una sale por su falta y ninguna posición nace de ellas.' },
    ],
    nota: 'La lectura sin cuenta y la de monto roto se nombran y no anclan.',
  },
  {
    id: 'SD-14', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-04', 'ingreso', 900, 'USD', 'Banco'),
        L('2026-12-07', 'gasto', 100, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [],
      faltas: [],
      conteos: { lineasLibro: 2, posiciones: 0, lecturasAplicadas: 0 },
    },
    servida: [],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir los 800 que los movimientos suman como «saldo declarado» de la cuenta: sin lectura no hay declarado; la suma es otra cosa y llamarla declarado es servir otra cifra.' },
    ],
    nota: 'La cuenta sin lectura no aparece: su suma no es un declarado.',
  },
  {
    id: 'SD-15', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-02', 'ingreso', 465, 'USD', 'Banco'),
        L('2026-12-09', 'saldo', 500, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 500, '2026-12-09', -35, 500, 1)],
      faltas: [],
      conteos: { lineasLibro: 2, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', 500, '2026-12-09', -35, 500, 1), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Corregir la diferencia en silencio: servir el anclado como 465 (lo que el libro suma) o la diferencia como cero. El ancla manda con sus 500 y la diferencia de −35 se dice, no se tapa.' },
    ],
    nota: 'El banco declara más que el libro: el anclado sigue al banco y la diferencia se dice.',
  },
  {
    id: 'SD-16', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-05', 'ingreso', 300, 'USD', 'Banco'),
        L('2026-12-10', 'saldo', 300, 'USD', 'Banco'),
        L('2026-12-24', 'ingreso', 999, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 300, '2026-12-10', 0, 300, 1)],
      faltas: [],
      conteos: { lineasLibro: 3, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', 300, '2026-12-10', 0, 300, 1), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Contar la entrada del 24 en el saldo anclado de hoy: es futura, y el anclado llega hasta hoy, no hasta el fin del mes.' },
    ],
    nota: 'El anclado cuenta hasta hoy: lo futuro no entra en ninguna de sus dos sumas.',
  },
  {
    id: 'SD-17', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-03', 'ingreso', 200, 'USD', 'Banco'),
        L('2026-13-01', 'gasto', 40, 'USD', 'Banco'),
        L('2026-12-04', 'ingreso', NaN, 'USD', 'Banco'),
        L('2026-12-09', 'saldo', 200, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 200, '2026-12-09', 0, 200, 1)],
      faltas: [],
      conteos: { lineasLibro: 4, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', 200, '2026-12-09', 0, 200, 1), HOY),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como faltas de este lector los movimientos ilegibles: no suman y no se nombran aquí; las faltas de esta pieza son de las lecturas.' },
    ],
    nota: 'El movimiento de fecha imposible y el de monto roto no suman ni se nombran.',
  },
  {
    id: 'SD-18', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-12-02', 'prestamo', 200, 'USD', 'Banco', { direccion: 'recibido' }),
        L('2026-12-04', 'remesa', 60, 'USD', 'Banco', { direccion: 'enviado' }),
        L('2026-12-09', 'saldo', 140, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 140, '2026-12-09', 0, 140, 1)],
      faltas: [],
      conteos: { lineasLibro: 3, posiciones: 1, lecturasAplicadas: 1 },
    },
    servida: figs(0, pos('Banco', 'USD', 140, '2026-12-09', 0, 140, 1), HOY),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Sumar la remesa enviada o restar el préstamo recibido: los de dirección se leen por su dirección, y con el signo cambiado la diferencia nace falsa.' },
    ],
    nota: 'El préstamo recibido suma y la remesa enviada resta: la dirección es el signo.',
  },
  {
    id: 'SD-19', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      libro: [
        L('2026-11-28', 'ingreso', 100, 'USD', 'Banco'),
        L('2026-12-01', 'saldo', 100, 'USD', 'Banco'),
        L('2026-12-05', 'ingreso', 50, 'USD', 'Banco'),
        L('2026-12-10', 'saldo', 150, 'USD', 'Banco'),
      ],
    },
    esperado: {
      saldos: [pos('Banco', 'USD', 150, '2026-12-10', 0, 150, 2)],
      faltas: [],
      conteos: { lineasLibro: 4, posiciones: 1, lecturasAplicadas: 2 },
    },
    servida: figs(0, pos('Banco', 'USD', 150, '2026-12-10', 0, 150, 2), HOY),
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Leer la diferencia contra la primera lectura: entre las dos lecturas el ingreso de 50 ya quedó dentro de la segunda, y la diferencia vigente es la de la última.' },
    ],
    nota: 'Entre dos lecturas, lo posterior a la primera ya vive en la segunda: no se cuenta dos veces.',
  },
];
