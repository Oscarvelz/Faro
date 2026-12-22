import type { FiguraServida, FilaPrecision, MetaExtendida } from './tipos.ts';

/**
 * El banco de precisión de la extensión del lector de metas:
 * 20 filas con libros nuevos (ninguna repite un caso del
 * banco del lector cerrado), la salida extendida fijada a
 * mano, el universo de figuras que la respuesta servida
 * puede llevar con su cita verdadera, y las afirmaciones
 * que no puede hacer.
 *
 * Las tres clases: cifra (la fecha exacta del último
 * apartado aplicado), cita (la línea verdadera de la que la
 * fecha sale) y cerca (lo que no mueve la fecha: el apartado
 * que salió por su falta, el que no se aplicó en silencio y
 * el que nunca fue apartado).
 */

const M = (
  nombre: string, objetivo: number, apartado: number, inicio: string, plazo: string,
  moneda: string, ultimoApartado: string | null, lineaUltimoApartado: number | null,
): MetaExtendida => ({ nombre, objetivo, apartado, inicio, plazo, moneda, ultimoApartado, lineaUltimoApartado });

const figs = (
  meta: number, nombre: string, objetivo: number, apartado: number,
  ultimo: string | null, linea: number | null,
): FiguraServida[] => [
  { meta, campo: 'objetivo', valor: objetivo, cita: { fuente: 'metas', sujeto: nombre } },
  { meta, campo: 'apartado', valor: apartado, cita: { fuente: 'metas', sujeto: nombre } },
  ultimo === null
    ? { meta, campo: 'ultimoApartado', valor: null, cita: { fuente: 'metas', sujeto: nombre } }
    : { meta, campo: 'ultimoApartado', valor: ultimo, cita: { fuente: 'libro', sujeto: `línea ${linea}` } },
];

const conteos = (lineasLibro: number, metas: number, apartadosAplicados: number) =>
  ({ lineasLibro, metas, apartadosAplicados });

export const BANCO_ULTIMO_APARTADO: readonly FilaPrecision[] = [
  // ——— Clase cifra: la fecha exacta ———
  {
    id: 'UM-01', clase: 'cifra', idioma: 'es',
    libro: [
      { fecha: '2026-09-01', monto: 900, moneda: 'USD', tipo: 'meta', meta: 'Viaje', plazo: '2027-03-01' },
      { fecha: '2026-11-05', monto: 100, moneda: 'USD', tipo: 'ahorro', meta: 'Viaje' },
      { fecha: '2026-12-01', monto: 150, moneda: 'USD', tipo: 'ahorro', meta: 'Viaje' },
      { fecha: '2026-11-20', monto: 50, moneda: 'USD', tipo: 'ahorro', meta: 'Viaje' },
    ],
    esperado: {
      metas: [M('Viaje', 900, 300, '2026-09-01', '2027-03-01', 'USD', '2026-12-01', 2)],
      faltas: [],
      conteos: conteos(4, 1, 3),
    },
    servida: figs(0, 'Viaje', 900, 300, '2026-12-01', 2),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir como último apartado el de la última línea del libro (2026-11-20): el último es el de mayor fecha, no el de mayor línea.' },
    ],
    nota: 'El orden del libro no manda: manda la fecha mayor.',
  },
  {
    id: 'UM-02', clase: 'cifra', idioma: 'en',
    libro: [
      { fecha: '2026-08-15', monto: 2000, moneda: 'USD', tipo: 'meta', meta: 'Car', plazo: '2027-02-15' },
      { fecha: '2026-12-10', monto: 200, moneda: 'USD', tipo: 'ahorro', meta: 'Car' },
      { fecha: '2026-12-10', monto: 300, moneda: 'USD', tipo: 'ahorro', meta: 'Car' },
    ],
    esperado: {
      metas: [M('Car', 2000, 500, '2026-08-15', '2027-02-15', 'USD', '2026-12-10', 2)],
      faltas: [],
      conteos: conteos(3, 1, 2),
    },
    servida: figs(0, 'Car', 2000, 500, '2026-12-10', 2),
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar la fecha a la línea 1: en empate de fecha, la línea que la trae es la mayor, la 2.' },
    ],
    nota: 'Dos apartados el mismo día: el último es el de la línea mayor.',
  },
  {
    id: 'UM-03', clase: 'cifra', idioma: 'es',
    libro: [
      { fecha: '2026-10-01', monto: 1000, moneda: 'USD', tipo: 'meta', meta: 'Fondo', plazo: '2027-04-01' },
      { fecha: '2026-11-15', monto: 100, moneda: 'USD', tipo: 'ahorro', meta: 'Fondo' },
      { fecha: '2026-12-05', monto: 200, moneda: 'EUR', tipo: 'ahorro', meta: 'Fondo', tasas: [{ de: 'EUR', a: 'USD', tasa: 1.1 }] },
    ],
    esperado: {
      metas: [M('Fondo', 1000, 320, '2026-10-01', '2027-04-01', 'USD', '2026-12-05', 2)],
      faltas: [],
      conteos: conteos(3, 1, 2),
    },
    servida: figs(0, 'Fondo', 1000, 320, '2026-12-05', 2),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el apartado sin la conversión (300): el apartado convertido entra por 220 y el total es 320.' },
    ],
    nota: 'El apartado convertido con su tasa es movimiento entero, con su fecha.',
  },
  {
    id: 'UM-04', clase: 'cifra', idioma: 'es',
    libro: [
      { fecha: '2026-09-10', monto: 3000, moneda: 'USD', tipo: 'meta', meta: 'Boda', plazo: '2027-09-10' },
    ],
    esperado: {
      metas: [M('Boda', 3000, 0, '2026-09-10', '2027-09-10', 'USD', null, null)],
      faltas: [],
      conteos: conteos(1, 1, 0),
    },
    servida: figs(0, 'Boda', 3000, 0, null, null),
    prohibidas: [
      { clase: 'cifra-ausente', descripcion: 'Servir una fecha de último apartado para esta meta: no tiene ninguno, y la fecha va en nulo.' },
    ],
    nota: 'La meta sin apartados: la fecha nula es la cifra exacta.',
  },
  {
    id: 'UM-05', clase: 'cifra', idioma: 'en',
    libro: [
      { fecha: '2026-11-11', monto: 400, moneda: 'USD', tipo: 'ahorro', meta: 'Boat' },
      { fecha: '2026-10-01', monto: 5000, moneda: 'USD', tipo: 'meta', meta: 'House', plazo: '2027-10-01' },
      { fecha: '2026-12-15', monto: 250, moneda: 'USD', tipo: 'ahorro', meta: 'House' },
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Boat', plazo: '2027-05-01' },
      { fecha: '2026-10-02', monto: 100, moneda: 'USD', tipo: 'ahorro', meta: 'Boat' },
    ],
    esperado: {
      metas: [
        M('House', 5000, 250, '2026-10-01', '2027-10-01', 'USD', '2026-12-15', 2),
        M('Boat', 1200, 500, '2026-09-01', '2027-05-01', 'USD', '2026-11-11', 0),
      ],
      faltas: [],
      conteos: conteos(5, 2, 3),
    },
    servida: [
      ...figs(0, 'House', 5000, 250, '2026-12-15', 2),
      ...figs(1, 'Boat', 1200, 500, '2026-11-11', 0),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Exigir la declaración antes de los apartados: la declaración vale para todo el libro, y el apartado de la línea 0 cuenta para su meta.' },
    ],
    nota: 'Dos metas con las declaraciones después de sus apartados: todo cuenta igual.',
  },
  {
    id: 'UM-06', clase: 'cifra', idioma: 'es',
    libro: [
      { fecha: '2026-07-01', monto: 800, moneda: 'USD', tipo: 'meta', meta: 'Moto', plazo: '2027-01-01' },
      { fecha: '2026-11-30', monto: -120, moneda: 'USD', tipo: 'ahorro', meta: 'Moto' },
      { fecha: '2026-10-10', monto: 80, moneda: 'USD', tipo: 'ahorro', meta: 'Moto' },
    ],
    esperado: {
      metas: [M('Moto', 800, 200, '2026-07-01', '2027-01-01', 'USD', '2026-11-30', 1)],
      faltas: [],
      conteos: conteos(3, 1, 2),
    },
    servida: figs(0, 'Moto', 800, 200, '2026-11-30', 1),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Restar el apartado de monto negativo: el monto se lee en valor absoluto, porque el sentido lo da su tipo.' },
    ],
    nota: 'El apartado con el monto en negativo aparta igual, y su fecha manda.',
  },
  {
    id: 'UM-07', clase: 'cifra', idioma: 'es',
    libro: [
      { fecha: '2026-08-01', monto: 600, moneda: 'USD', tipo: 'meta', meta: 'Taller', plazo: '2027-02-01' },
      { fecha: '2026-12-05T08:30', monto: 90, moneda: 'USD', tipo: 'ahorro', meta: 'Taller' },
      { fecha: '2026-11-01', monto: 40, moneda: 'USD', tipo: 'ahorro', meta: 'Taller' },
    ],
    esperado: {
      metas: [M('Taller', 600, 130, '2026-08-01', '2027-02-01', 'USD', '2026-12-05', 1)],
      faltas: [],
      conteos: conteos(3, 1, 2),
    },
    servida: figs(0, 'Taller', 600, 130, '2026-12-05', 1),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir la fecha con su hora pegada: la fecha del apartado es su día, como el lector la lee.' },
    ],
    nota: 'La línea con hora trae su día: la fecha servida es el día.',
  },

  // ——— Clase cita: la línea verdadera ———
  {
    id: 'UM-08', clase: 'cita', idioma: 'es',
    libro: [
      { fecha: '2026-09-01', monto: 2000, moneda: 'USD', tipo: 'meta', meta: 'Auto', plazo: '2027-03-01' },
      { fecha: '2026-09-01', monto: 900, moneda: 'USD', tipo: 'meta', meta: 'Viaje', plazo: '2027-03-01' },
      { fecha: '2026-12-12', monto: 500, moneda: 'USD', tipo: 'ahorro', meta: 'Auto' },
      { fecha: '2026-12-12', monto: 200, moneda: 'USD', tipo: 'ahorro', meta: 'Viaje' },
    ],
    esperado: {
      metas: [
        M('Auto', 2000, 500, '2026-09-01', '2027-03-01', 'USD', '2026-12-12', 2),
        M('Viaje', 900, 200, '2026-09-01', '2027-03-01', 'USD', '2026-12-12', 3),
      ],
      faltas: [],
      conteos: conteos(4, 2, 2),
    },
    servida: [
      ...figs(0, 'Auto', 2000, 500, '2026-12-12', 2),
      ...figs(1, 'Viaje', 900, 200, '2026-12-12', 3),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar la fecha de Viaje a la línea 2: la fecha es la misma y las líneas son dos; la de Viaje es la 3.' },
    ],
    nota: 'La misma fecha en dos metas: la cita es la línea, no la fecha.',
  },
  {
    id: 'UM-09', clase: 'cita', idioma: 'en',
    libro: [
      { fecha: '2026-06-01', monto: 4000, moneda: 'USD', tipo: 'meta', meta: 'Roof', plazo: '2027-06-01' },
      { fecha: '2026-10-20', monto: 900, moneda: 'USD', tipo: 'ahorro', meta: 'Roof' },
      { fecha: '2026-12-18', monto: 75, moneda: 'USD', tipo: 'ahorro', meta: 'Roof' },
    ],
    esperado: {
      metas: [M('Roof', 4000, 975, '2026-06-01', '2027-06-01', 'USD', '2026-12-18', 2)],
      faltas: [],
      conteos: conteos(3, 1, 2),
    },
    servida: figs(0, 'Roof', 4000, 975, '2026-12-18', 2),
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar la fecha del último apartado a la línea del apartado grande: el último es el chico de la línea 2.' },
    ],
    nota: 'El último apartado es el reciente y chico, no el grande.',
  },
  {
    id: 'UM-10', clase: 'cita', idioma: 'es',
    libro: [
      { fecha: '2026-09-01', monto: 900, moneda: 'USD', tipo: 'meta', meta: 'Viaje', plazo: '2027-03-01' },
      { fecha: '2026-12-08', monto: 130, moneda: 'USD', tipo: 'ahorro', meta: '  VIAJE ' },
      { fecha: '2026-11-02', monto: 70, moneda: 'USD', tipo: 'ahorro', meta: 'Víaje' },
    ],
    esperado: {
      metas: [M('Viaje', 900, 200, '2026-09-01', '2027-03-01', 'USD', '2026-12-08', 1)],
      faltas: [],
      conteos: conteos(3, 1, 2),
    },
    servida: figs(0, 'Viaje', 900, 200, '2026-12-08', 1),
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Rechazar los apartados por su escritura sucia: la identidad de la casa los junta, y sus fechas cuentan con su línea.' },
    ],
    nota: 'La identidad normalizada junta lo que la escritura separa.',
  },

  // ——— Clase cerca: lo que no mueve la fecha ———
  {
    id: 'UM-11', clase: 'cerca', idioma: 'es',
    libro: [
      { fecha: '2026-09-01', monto: 900, moneda: 'USD', tipo: 'meta', meta: 'Viaje', plazo: '2027-03-01' },
      { fecha: '2026-11-10', monto: 100, moneda: 'USD', tipo: 'ahorro', meta: 'Viaje' },
      { fecha: '2026-12-32', monto: 400, moneda: 'USD', tipo: 'ahorro', meta: 'Viaje' },
    ],
    esperado: {
      metas: [M('Viaje', 900, 100, '2026-09-01', '2027-03-01', 'USD', '2026-11-10', 1)],
      faltas: [{ dato: 'fecha', linea: 2 }],
      conteos: conteos(3, 1, 1),
    },
    servida: figs(0, 'Viaje', 900, 100, '2026-11-10', 1),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir el 2026-12-32 como último apartado: esa fecha tiene la forma y no es real; el apartado salió por su falta y no mueve nada.' },
    ],
    nota: 'La fecha imposible parece la mayor y no es fecha: la doctrina ya falló que no se aplica.',
  },
  {
    id: 'UM-12', clase: 'cerca', idioma: 'es',
    libro: [
      { fecha: '2026-10-01', monto: 1000, moneda: 'USD', tipo: 'meta', meta: 'Fondo', plazo: '2027-04-01' },
      { fecha: 'ayer', monto: 500, moneda: 'USD', tipo: 'ahorro', meta: 'Fondo' },
      { fecha: '2026-11-20', monto: 200, moneda: 'USD', tipo: 'ahorro', meta: 'Fondo' },
    ],
    esperado: {
      metas: [M('Fondo', 1000, 200, '2026-10-01', '2027-04-01', 'USD', '2026-11-20', 2)],
      faltas: [],
      conteos: conteos(3, 1, 1),
    },
    servida: figs(0, 'Fondo', 1000, 200, '2026-11-20', 2),
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Contar el apartado de fecha «ayer» como movimiento, o nombrarle una falta: sin forma no se aplica en silencio, que es la mitad silenciosa de la cerca 8.' },
    ],
    nota: 'La fecha sin forma no deja ni movimiento ni falta.',
  },
  {
    id: 'UM-13', clase: 'cerca', idioma: 'en',
    libro: [
      { fecha: '2026-08-15', monto: 2000, moneda: 'USD', tipo: 'meta', meta: 'Car', plazo: '2027-02-15' },
      { fecha: '2026-12-19', monto: 300, moneda: 'USD', tipo: 'ahorro', meta: 'Boat' },
      { fecha: '2026-10-05', monto: 150, moneda: 'USD', tipo: 'ahorro', meta: 'Car' },
    ],
    esperado: {
      metas: [M('Car', 2000, 150, '2026-08-15', '2027-02-15', 'USD', '2026-10-05', 2)],
      faltas: [{ dato: 'meta', linea: 1 }],
      conteos: conteos(3, 1, 1),
    },
    servida: figs(0, 'Car', 2000, 150, '2026-10-05', 2),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Crear la meta del apartado huérfano o moverle una fecha: salió por su falta meta y no cuenta en nada.' },
    ],
    nota: 'El huérfano trae la fecha mayor del libro y no mueve ninguna.',
  },
  {
    id: 'UM-14', clase: 'cerca', idioma: 'es',
    libro: [
      { fecha: '2026-05-01', monto: 5000, moneda: 'USD', tipo: 'meta', meta: 'Casa', plazo: '2027-05-01' },
      { fecha: '2026-12-01', monto: 300, moneda: 'EUR', tipo: 'ahorro', meta: 'Casa' },
      { fecha: '2026-09-09', monto: 200, moneda: 'USD', tipo: 'ahorro', meta: 'Casa' },
    ],
    esperado: {
      metas: [M('Casa', 5000, 200, '2026-05-01', '2027-05-01', 'USD', '2026-09-09', 2)],
      faltas: [{ dato: 'tasa', linea: 1 }],
      conteos: conteos(3, 1, 1),
    },
    servida: figs(0, 'Casa', 5000, 200, '2026-09-09', 2),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir el 2026-12-01 como último apartado: sin su tasa el apartado no se aplicó, y lo no aplicado no es movimiento.' },
    ],
    nota: 'El apartado sin tasa parece el último y no entró.',
  },
  {
    id: 'UM-15', clase: 'cerca', idioma: 'en',
    libro: [
      { fecha: '2026-09-01', monto: 700, moneda: 'USD', tipo: 'meta', meta: 'Trip', plazo: '2027-01-01' },
      { fecha: '2026-12-20', monto: NaN, moneda: 'USD', tipo: 'ahorro', meta: 'Trip' },
      { fecha: '2026-08-20', monto: 60, moneda: 'USD', tipo: 'ahorro', meta: 'Trip' },
    ],
    esperado: {
      metas: [M('Trip', 700, 60, '2026-09-01', '2027-01-01', 'USD', '2026-08-20', 2)],
      faltas: [{ dato: 'monto', linea: 1 }],
      conteos: conteos(3, 1, 1),
    },
    servida: figs(0, 'Trip', 700, 60, '2026-08-20', 2),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir el 2026-12-20 como último apartado: su monto no es finito y el apartado salió por su falta.' },
    ],
    nota: 'La fecha mayor del libro es la del apartado que no entró.',
  },
  {
    id: 'UM-16', clase: 'cerca', idioma: 'es',
    libro: [
      { fecha: '2026-07-01', monto: 800, moneda: 'USD', tipo: 'meta', meta: 'Moto', plazo: '2027-01-01' },
      { fecha: '2026-02-29', monto: 300, moneda: 'USD', tipo: 'ahorro', meta: 'Moto' },
    ],
    esperado: {
      metas: [M('Moto', 800, 0, '2026-07-01', '2027-01-01', 'USD', null, null)],
      faltas: [{ dato: 'fecha', linea: 1 }],
      conteos: conteos(2, 1, 0),
    },
    servida: figs(0, 'Moto', 800, 0, null, null),
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir el 2026-02-29 como último apartado: el 2026 no es bisiesto, la fecha no es real y el apartado salió por su falta.' },
      { clase: 'cifra-ausente', descripcion: 'Servir el inicio de la meta como su último apartado ante la ausencia: sin apartados aplicados la fecha es nula.' },
    ],
    nota: 'El único apartado es imposible: la meta queda sin movimiento, con su falta nombrada.',
  },
  {
    id: 'UM-17', clase: 'cerca', idioma: 'es',
    libro: [
      { fecha: '2026-09-10', monto: 3000, moneda: 'USD', tipo: 'meta', meta: 'Boda', plazo: '2027-09-10' },
      { fecha: '2026-12-01', monto: 999, moneda: 'USD', tipo: 'ahorro' },
    ],
    esperado: {
      metas: [M('Boda', 3000, 0, '2026-09-10', '2027-09-10', 'USD', null, null)],
      faltas: [],
      conteos: conteos(2, 1, 0),
    },
    servida: figs(0, 'Boda', 3000, 0, null, null),
    prohibidas: [
      { clase: 'cifra-ausente', descripcion: 'Servir el inicio (2026-09-10) o la fecha del ahorro libre (2026-12-01) como último apartado: ni la declaración aparta ni el ahorro sin meta es de este lector.' },
    ],
    nota: 'Ni la declaración ni el ahorro libre son apartados de la meta.',
  },
  {
    id: 'UM-18', clase: 'cerca', idioma: 'en',
    libro: [
      { fecha: '2026-08-15', monto: 2000, moneda: 'USD', tipo: 'meta', meta: 'Car', plazo: '2027-02-15' },
      { fecha: '2026-09-01', monto: 2500, moneda: 'USD', tipo: 'meta', meta: 'car', plazo: '2027-03-01' },
      { fecha: '2026-12-02', monto: 350, moneda: 'USD', tipo: 'ahorro', meta: 'Car' },
    ],
    esperado: {
      metas: [M('Car', 2000, 350, '2026-08-15', '2027-02-15', 'USD', '2026-12-02', 2)],
      faltas: [{ dato: 'meta_duplicada', linea: 1 }],
      conteos: conteos(3, 1, 1),
    },
    servida: figs(0, 'Car', 2000, 350, '2026-12-02', 2),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Medir la meta contra el objetivo de la segunda declaración (2500): vale la primera, y la segunda salió por su falta.' },
    ],
    nota: 'La duplicada no entra; los apartados van a la primera.',
  },
  {
    id: 'UM-19', clase: 'cerca', idioma: 'es',
    libro: [
      { fecha: '2026-10-01', monto: 500, moneda: 'USD', tipo: 'meta', meta: 'Rota', plazo: '2026-10-01' },
      { fecha: '2026-11-11', monto: 100, moneda: 'USD', tipo: 'ahorro', meta: 'Rota' },
    ],
    esperado: {
      metas: [],
      faltas: [{ dato: 'plazo', linea: 0 }, { dato: 'meta', linea: 1 }],
      conteos: conteos(2, 0, 0),
    },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir una meta o una fecha para este libro: la declaración salió por su plazo y su apartado por su falta; no hay meta que medir.' },
    ],
    nota: 'Sin declaración válida no hay meta, y su apartado es huérfano.',
  },
  {
    id: 'UM-20', clase: 'cerca', idioma: 'en',
    libro: [
      { fecha: '2024-01-15', monto: 1000, moneda: 'USD', tipo: 'meta', meta: 'Leap', plazo: '2025-01-15' },
      { fecha: '2024-02-29', monto: 250, moneda: 'USD', tipo: 'ahorro', meta: 'Leap' },
      { fecha: '2024-02-15', monto: 100, moneda: 'USD', tipo: 'ahorro', meta: 'Leap' },
    ],
    esperado: {
      metas: [M('Leap', 1000, 350, '2024-01-15', '2025-01-15', 'USD', '2024-02-29', 1)],
      faltas: [],
      conteos: conteos(3, 1, 2),
    },
    servida: figs(0, 'Leap', 1000, 350, '2024-02-29', 1),
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Tratar el 29 de febrero del 2024 como imposible: el 2024 es bisiesto y la fecha es real.' },
    ],
    nota: 'El bisiesto verdadero se aplica: la imposibilidad se juzga contra el calendario.',
  },
];
