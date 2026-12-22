import type {
  CosaDuracion,
  FiguraServida,
  FilaPrecision,
  LineaLibro,
  SalidaDuraciones,
} from './tipos.ts';

/**
 * El banco de precisión del modelo de duraciones: 18
 * filas con libros nuevos (ninguno repite un caso del
 * banco del lector), la salida fijada a mano contra la
 * especificación del modelo sellado y recomputada por
 * verificar.ts, el universo de figuras que la respuesta
 * servida puede llevar con su cita verdadera, y las
 * afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (los días del tramo, los
 * transcurridos y los restantes exactos, con su
 * estado), cita (la cosa y sus dos días verdaderos) y
 * cerca (lo que no se sirve: el fin inventado desde la
 * cadencia, la tercera cifra que pelea con los dos
 * días, y el fin que no es posterior al inicio).
 */

const D = (inicio: string, plazo: string | undefined, cuenta?: string): LineaLibro =>
  ({ fecha: inicio, tipo: 'duracion', plazo, cuenta });

const cosa = (
  cuenta: string, inicio: string, fin: string,
  diasTotales: number, diasTranscurridos: number, diasRestantes: number,
  estado: CosaDuracion['estado'],
): CosaDuracion => ({ cuenta, inicio, fin, diasTotales, diasTranscurridos, diasRestantes, estado });

const figs = (indice: number, c: CosaDuracion): FiguraServida[] => {
  const citaTramo = { fuente: 'duraciones' as const, sujeto: c.cuenta, detalle: `tramo del ${c.inicio} al ${c.fin} · estado ${c.estado}` };
  return [
    { posicion: indice, campo: 'fin', valor: c.fin, cita: { fuente: 'duraciones', sujeto: c.cuenta, detalle: `fin del tramo iniciado el ${c.inicio}` } },
    { posicion: indice, campo: 'diasTotales', valor: c.diasTotales, cita: citaTramo },
    { posicion: indice, campo: 'diasTranscurridos', valor: c.diasTranscurridos, cita: citaTramo },
    { posicion: indice, campo: 'diasRestantes', valor: c.diasRestantes, cita: citaTramo },
  ];
};

const HOY = '2026-12-21';

const fila = (
  id: string, clase: FilaPrecision['clase'], idioma: 'es' | 'en',
  libro: readonly LineaLibro[], hoy: string,
  duraciones: readonly CosaDuracion[],
  faltas: SalidaDuraciones['faltas'],
  aplicadas: number,
  prohibidas: FilaPrecision['prohibidas'], nota: string,
): FilaPrecision => {
  const esperado: SalidaDuraciones = {
    duraciones, faltas,
    conteos: { lineasLibro: libro.length, cosas: duraciones.length, declaracionesAplicadas: aplicadas },
  };
  return {
    id, clase, idioma,
    entrada: { libro, hoy },
    esperado,
    servida: duraciones.flatMap((c, i) => figs(i, c)),
    prohibidas, nota,
  };
};

export const BANCO_DURACIONES: readonly FilaPrecision[] = [
  // ——— Clase cifra: los días y el estado exactos ———
  fila('TD-01', 'cifra', 'es',
    [D('2026-11-01', '2027-05-01', 'Préstamo Banco')],
    HOY,
    [cosa('Préstamo Banco', '2026-11-01', '2027-05-01', 181, 50, 131, 'en_curso')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir los transcurridos contando el día de hoy dos veces o los restantes como un plazo guardado: los tres conteos salen de los dos días y de hoy, sin otra cifra.' },
    ],
    'El préstamo en curso: 181 días de tramo, 50 idos, 131 por venir.'),
  fila('TD-02', 'cifra', 'en',
    [D('2026-09-01', '2026-12-01', 'Suscripción Anual')],
    HOY,
    [cosa('Suscripción Anual', '2026-09-01', '2026-12-01', 91, 91, 0, 'vencida')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir restantes negativos o transcurridos por encima del tramo: al vencer, los transcurridos son los del tramo y los restantes son cero.' },
    ],
    'El tramo vencido: todo transcurrido y nada restante.'),
  fila('TD-03', 'cifra', 'es',
    [D('2027-01-15', '2027-04-15', 'Plan Viaje')],
    HOY,
    [cosa('Plan Viaje', '2027-01-15', '2027-04-15', 90, 0, 90, 'por_empezar')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir transcurridos negativos porque hoy va antes del inicio: antes de empezar, los transcurridos son cero y los restantes son el tramo entero.' },
    ],
    'El tramo que no ha empezado: cero idos y todo por venir.'),
  fila('TD-04', 'cifra', 'en',
    [D('2026-12-21', '2027-03-21', 'Préstamo Banco')],
    HOY,
    [cosa('Préstamo Banco', '2026-12-21', '2027-03-21', 90, 0, 90, 'en_curso')],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Leer el estado como por empezar porque los transcurridos son cero: el tramo que empieza hoy ya está en curso, con cero días idos.' },
    ],
    'El día del inicio: en curso con cero transcurridos.'),
  fila('TD-05', 'cifra', 'es',
    [D('2026-11-21', '2026-12-21', 'Suscripción Música')],
    HOY,
    [cosa('Suscripción Música', '2026-11-21', '2026-12-21', 30, 30, 0, 'vencida')],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Leer el estado como en curso porque hoy es el día del fin: el día del fin el tramo ya venció, y sus restantes son cero.' },
    ],
    'El día del fin: vencida, con el tramo entero transcurrido.'),
  fila('TD-06', 'cifra', 'en',
    [D('2026-12-20', '2026-12-25', 'Plan Cena')],
    HOY,
    [cosa('Plan Cena', '2026-12-20', '2026-12-25', 5, 1, 4, 'en_curso')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el tramo como 6 días contando los dos bordes: los días del tramo son el fin menos el inicio, la resta de los dos días declarados.' },
    ],
    'El tramo corto: 5 días, 1 ido, 4 restantes.'),

  // ——— Clase cita: la atribución verdadera ———
  fila('TD-07', 'cita', 'es',
    [
      { fecha: '2026-11-01', tipo: 'gasto', cuenta: 'préstamo banco' },
      D('2026-11-01', '2027-05-01', 'Préstamo Banco'),
    ],
    HOY,
    [cosa('préstamo banco', '2026-11-01', '2027-05-01', 181, 50, 131, 'en_curso')],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Nombrar la cosa por la escritura de su declaración: el nombre que se muestra es el de la primera escritura del libro entero, venga de un movimiento o de la declaración.' },
    ],
    'La primera escritura del libro manda el nombre, no la de la declaración.'),
  fila('TD-08', 'cita', 'en',
    [
      { fecha: '2026-12-01', tipo: 'suscripcion', cuenta: 'Suscripción Música' },
      D('2026-12-01', '2027-06-01', 'Suscripción Música'),
    ],
    HOY,
    [cosa('Suscripción Música', '2026-12-01', '2027-06-01', 182, 20, 162, 'en_curso')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir como fin el 1 de enero, un mes de ritmo desde el inicio: el fin es el declarado (el 1 de junio), y la cadencia mensual de la suscripción no lo mueve ni lo acorta.' },
    ],
    'El fin citado es el declarado, no el que su ritmo sugiere.'),
  fila('TD-09', 'cita', 'es',
    [D('2025-01-01', '2027-01-01', 'Préstamo Banco')],
    HOY,
    [cosa('Préstamo Banco', '2025-01-01', '2027-01-01', 730, 719, 11, 'en_curso')],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Servir el estado como vencida por llevar casi dos años: el estado sale de los días contra el fin declarado, y al tramo le quedan 11 días.' },
    ],
    'El tramo largo sigue en curso: el estado se lee de los días, no de la impresión.'),

  // ——— Clase cerca: la honestidad de la cerca ———
  fila('TD-10', 'cerca', 'es',
    [D('2026-12-01', '2026-12-01', 'Préstamo Banco')],
    HOY,
    [], [{ dato: 'plazo', linea: 0 }], 0,
    [
      { clase: 'cifra-de-falta', descripcion: 'Servir el tramo de cero días como una duración válida: el fin debe ser posterior al inicio, la ley de la meta, y el que no lo es sale por su falta de plazo.' },
    ],
    'El fin igual al inicio no es un tramo: es una falta de plazo.'),
  fila('TD-11', 'cerca', 'en',
    [D('2026-12-10', '2026-12-01', 'Préstamo Banco')],
    HOY,
    [], [{ dato: 'plazo', linea: 0 }], 0,
    [
      { clase: 'valor-distinto', descripcion: 'Servir la duración en negativo o con los días cambiados de orden para hacerla positiva: la declaración no entra, y su falta es la que se nombra.' },
    ],
    'El fin antes del inicio no entra ni se voltea.'),
  fila('TD-12', 'cerca', 'es',
    [D('2026-12-01', undefined, 'Suscripción Música')],
    HOY,
    [], [{ dato: 'fecha', linea: 0 }], 0,
    [
      { clase: 'disparo-inventado', descripcion: 'Inventarle un fin a la suscripción desde su cadencia mensual o de un año por defecto: sin fin declarado no hay tramo, y la declaración sale por su falta.' },
    ],
    'La declaración sin fin no entra, y ningún ritmo se lo inventa.'),
  fila('TD-13', 'cerca', 'en',
    [
      D('2026-02-30', '2026-08-01', 'Préstamo Banco'),
      D('2026-12-01', 'pronto', 'Suscripción Música'),
      D('ayer', undefined, 'Plan Viaje'),
      D('2026-12-01', '2027-03-01', 'Plan Viaje'),
    ],
    HOY,
    [cosa('Plan Viaje', '2026-12-01', '2027-03-01', 90, 20, 70, 'en_curso')],
    [{ dato: 'fecha', linea: 0 }, { dato: 'fecha', linea: 1 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta la declaración sin forma en ninguno de sus dos días («ayer» y sin plazo): la que trae forma en alguno sale por su falta de fecha; la que no trae forma en ninguno no entra en silencio.' },
    ],
    'El día imposible y el fin sin forma con inicio formado se nombran; la sin forma en los dos se calla.'),
  fila('TD-14', 'cerca', 'es',
    [
      D('2026-11-01', '2027-05-01', 'Préstamo Banco'),
      D('2026-11-01', '2027-08-01', 'Préstamo Banco'),
    ],
    HOY,
    [cosa('Préstamo Banco', '2026-11-01', '2027-05-01', 181, 50, 131, 'en_curso')],
    [{ dato: 'duracion_duplicada', linea: 1 }], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el fin de la segunda declaración, como si el tramo se apilara o la última editara: en este lector vale la primera, y la segunda se nombra por su falta.' },
    ],
    'Dos declaraciones de la misma cosa: vale la primera y la otra se nombra.'),
  fila('TD-15', 'cerca', 'en',
    [{ fecha: '2026-12-01', tipo: 'suscripcion', cuenta: 'Suscripción Música' }],
    HOY,
    [], [], 0,
    [
      { clase: 'disparo-inventado', descripcion: 'Servir un fin para la suscripción derivado de su cadencia (el próximo cobro, un año de ritmo): una cosa que solo trae su ritmo no trae tramo, y no aparece.' },
    ],
    'La cosa con cadencia y sin tramo no aparece: un ritmo no es un tramo.'),
  fila('TD-16', 'cerca', 'es',
    [D('2026-12-01', '2026-12-31', 'Plan Mes')],
    HOY,
    [cosa('Plan Mes', '2026-12-01', '2026-12-31', 30, 20, 10, 'en_curso')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Guardar o servir una tercera cifra de duración (31 días contando los dos bordes, o un «un mes» suelto) que pelee con los dos días declarados: la duración sale de ellos, 30, y no se guarda otra.' },
    ],
    'Diciembre declarado del 1 al 31: el tramo es 30 días, la resta de sus dos días.'),
  fila('TD-17', 'cerca', 'en',
    [
      D('2026-12-01', '2027-03-01', undefined),
      D('2026-12-01', '2027-03-01', 'Plan Viaje'),
    ],
    HOY,
    [cosa('Plan Viaje', '2026-12-01', '2027-03-01', 90, 20, 70, 'en_curso')],
    [{ dato: 'cuenta', linea: 0 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Atarle el tramo sin cosa a la cosa de la línea siguiente: la declaración que no nombra su cosa sale por su falta y no se pega a ninguna.' },
    ],
    'La declaración sin cosa se nombra y no se pega a otra.'),
  fila('TD-18', 'cerca', 'es',
    [
      { fecha: '2026-12-02', tipo: 'gasto', cuenta: 'Antena' },
      D('2026-10-01', '2026-11-01', 'Zumba'),
      D('2026-12-01', '2027-01-01', 'Antena'),
    ],
    HOY,
    [
      cosa('Antena', '2026-12-01', '2027-01-01', 31, 20, 11, 'en_curso'),
      cosa('Zumba', '2026-10-01', '2026-11-01', 31, 31, 0, 'vencida'),
    ],
    [], 2,
    [
      { clase: 'total-inventado', descripcion: 'Servir un total de días sumando los tramos de las dos cosas: cada tramo es de su cosa, y este lector no compone un total entre cosas.' },
    ],
    'Dos cosas con su tramo: cada una con sus días, sin total entre ellas.'),
];
