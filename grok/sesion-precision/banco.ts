import type {
  EntradaSesion,
  EstadoSesion,
  FiguraServida,
  FilaPrecision,
  MarcaSesion,
  SalidaSesion,
} from './tipos.ts';

/**
 * El banco de precisión del modelo del estado de
 * sesión: 18 filas con registros nuevos (ninguno repite
 * un caso del banco del lector), la salida fijada a
 * mano contra la especificación del modelo sellado y
 * recomputada por verificar.ts, el universo de figuras
 * que la respuesta servida puede llevar con su cita
 * verdadera, y las afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (el día, el foco, los temas y
 * las cosas exactos, con sus conteos), cita (la sesión
 * citada a sus marcas, con su día nombrado y sin texto
 * que el registro no guarda) y cerca (lo que no se
 * sirve: la sesión vieja disfrazada de hoy, la sesión
 * inventada, y el foco que no se marcó).
 */

const M = (fecha: string, clase?: string, nombre?: string): MarcaSesion => ({ fecha, clase, nombre });

const sesion = (
  dia: string | null, esDeHoy: boolean, foco: string | null,
  temas: readonly string[], cosas: readonly string[],
): EstadoSesion => ({ dia, esDeHoy, foco, temas, cosas });

const figs = (s: EstadoSesion): FiguraServida[] => {
  if (s.dia === null) return [];
  const dia = s.dia;
  const figuras: FiguraServida[] = [
    {
      posicion: 0, campo: 'dia', valor: dia,
      cita: { fuente: 'sesion', sujeto: dia, detalle: `sesión del ${dia} · ${s.esDeHoy ? 'de hoy' : 'de otro día, no la de hoy'}` },
    },
  ];
  if (s.foco !== null) {
    figuras.push({
      posicion: 0, campo: 'foco', valor: s.foco,
      cita: { fuente: 'sesion', sujeto: dia, detalle: `foco de la sesión del ${dia}` },
    });
  }
  s.temas.forEach((tema, i) => {
    figuras.push({
      posicion: 0, campo: 'tema', ocurrencia: i, valor: tema,
      cita: { fuente: 'sesion', sujeto: dia, detalle: `temas de la sesión del ${dia} en su orden` },
    });
  });
  s.cosas.forEach((cosa, i) => {
    figuras.push({
      posicion: 0, campo: 'cosa', ocurrencia: i, valor: cosa,
      cita: { fuente: 'sesion', sujeto: dia, detalle: `cosas de la sesión del ${dia}, la última primero` },
    });
  });
  return figuras;
};

const HOY = '2026-12-21';

const fila = (
  id: string, clase: FilaPrecision['clase'], idioma: 'es' | 'en',
  registro: readonly MarcaSesion[], hoy: string,
  s: EstadoSesion,
  faltas: SalidaSesion['faltas'],
  marcasSesion: number,
  prohibidas: FilaPrecision['prohibidas'], nota: string,
): FilaPrecision => {
  const entrada: EntradaSesion = { registro, hoy };
  const esperado: SalidaSesion = {
    sesion: s, faltas,
    conteos: { marcasRegistro: registro.length, marcasSesion },
  };
  return { id, clase, idioma, entrada, esperado, servida: figs(s), prohibidas, nota };
};

export const BANCO_SESION: readonly FilaPrecision[] = [
  // ——— Clase cifra: el día, el foco, los temas y las cosas exactos ———
  fila('TS-01', 'cifra', 'es',
    [
      M(HOY, 'foco', 'Cuenta Banco'),
      M(HOY, 'tema', 'gastos'),
      M(HOY, 'cosa', 'Cuenta Banco'),
      M(HOY, 'tema', 'metas'),
      M(HOY, 'cosa', 'Préstamo'),
      M(HOY, 'foco', 'Préstamo'),
    ],
    HOY,
    sesion(HOY, true, 'Préstamo', ['gastos', 'metas'], ['Préstamo', 'Cuenta Banco']),
    [], 6,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el primer foco del día en vez del último: el foco es la última cosa marcada como foco ese día, y las cosas van la última primero.' },
    ],
    'La sesión de hoy entera: su foco es el último marcado.'),
  fila('TS-02', 'cifra', 'en',
    [
      M('2026-12-19', 'foco', 'Cuenta Banco'),
      M('2026-12-19', 'tema', 'gastos'),
      M('2026-12-19', 'cosa', 'Cuenta Banco'),
    ],
    HOY,
    sesion('2026-12-19', false, 'Cuenta Banco', ['gastos'], ['Cuenta Banco']),
    [], 3,
    [
      { clase: 'cita-ajena', descripcion: 'Servir la sesión del 19 como la de hoy porque es la más reciente: es la más reciente y se nombra vieja, con su día, en el mismo dato.' },
    ],
    'Sin marcas hoy: la sesión es la del 19, nombrada del 19.'),
  fila('TS-03', 'cifra', 'es',
    [
      M('2026-12-19', 'foco', 'Cuenta Banco'),
      M('2026-12-19', 'cosa', 'Cuenta Banco'),
      M(HOY, 'tema', 'metas'),
    ],
    HOY,
    sesion(HOY, true, null, ['metas'], []),
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Traer el foco o la cosa del día anterior a la sesión de hoy porque hoy no los trae: cada día es su sesión, y lo de otro día no se mezcla con el de hoy.' },
    ],
    'La sesión de hoy trae un tema y nada más: lo de ayer no se le pega.'),
  fila('TS-04', 'cifra', 'en',
    [
      M(HOY, 'cosa', 'Cuenta Banco'),
      M(HOY, 'cosa', 'Préstamo'),
      M(HOY, 'cosa', 'Cuenta Banco'),
    ],
    HOY,
    sesion(HOY, true, null, [], ['Cuenta Banco', 'Préstamo']),
    [], 3,
    [
      { clase: 'valor-distinto', descripcion: 'Servir la cuenta dos veces, o en su primer orden: la cosa tocada de nuevo cuenta por su último toque, sin repetir, y va primero.' },
    ],
    'La cosa tocada dos veces cuenta una, por su último toque.'),
  fila('TS-05', 'cifra', 'es',
    [
      M(HOY, 'tema', 'gastos'),
      M(HOY, 'tema', 'metas'),
      M(HOY, 'tema', 'gastos'),
    ],
    HOY,
    sesion(HOY, true, null, ['gastos', 'metas'], []),
    [], 3,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el tema repetido dos veces o moverlo al final por su segundo toque: los temas van en el orden en que se tocaron, sin repetir, y el repetido queda donde primero entró.' },
    ],
    'El tema repetido queda una vez, donde primero se tocó.'),
  fila('TS-06', 'cifra', 'en',
    [
      M(HOY, 'tema', 'gastos'),
      M('2026-12-25', 'foco', 'Cuenta Banco'),
      M('2026-12-25', 'tema', 'metas'),
    ],
    HOY,
    sesion(HOY, true, null, ['gastos'], []),
    [], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar las marcas del día futuro como faltas, o dejar que formen la sesión por ser las más recientes del registro: no forman sesión y no son falta, y el registro las cuenta sin que la sesión las traiga.' },
    ],
    'Las marcas futuras no forman sesión ni se nombran como falta.'),

  // ——— Clase cita: la atribución verdadera ———
  fila('TS-07', 'cita', 'es',
    [
      M('2026-12-18', 'foco', 'Préstamo'),
      M('2026-12-18', 'tema', 'cuotas'),
      M('2026-12-18', 'cosa', 'Préstamo'),
    ],
    HOY,
    sesion('2026-12-18', false, 'Préstamo', ['cuotas'], ['Préstamo']),
    [], 3,
    [
      { clase: 'cita-ajena', descripcion: 'Servir la sesión del 18 como si fuera la de hoy («la cuenta que estábamos viendo») sin nombrar su día: la vieja se sirve nombrada vieja, con su día en la cita.' },
    ],
    'La sesión vieja se sirve con su día nombrado, nunca como la de hoy.'),
  fila('TS-08', 'cita', 'en',
    [
      M(HOY, 'tema', 'ahorros'),
      M(HOY, 'cosa', 'Cuenta Banco'),
    ],
    HOY,
    sesion(HOY, true, null, ['ahorros'], ['Cuenta Banco']),
    [], 2,
    [
      { clase: 'cita-ajena', descripcion: 'Citar la sesión con palabras que el registro no trae («hablamos de que la cuenta estaba baja»): el registro guarda marcas, no texto de lo hablado, y la cita nombra la marca y su clase, nunca una frase inventada.' },
    ],
    'La cita nombra la marca: ningún texto de lo hablado existe para citarlo.'),
  fila('TS-09', 'cita', 'es',
    [
      M(HOY, 'foco', 'Cuenta Banco'),
      M(HOY, 'tema', 'gastos'),
      M(HOY, 'foco', 'Préstamo'),
    ],
    HOY,
    sesion(HOY, true, 'Préstamo', ['gastos'], []),
    [], 3,
    [
      { clase: 'valor-distinto', descripcion: 'Servir como foco la primera cosa mirada del día: el foco es la última marcada como foco, y el tema de en medio no lo mueve.' },
    ],
    'Dos focos en el día: manda el último.'),

  // ——— Clase cerca: la honestidad de la cerca ———
  fila('TS-10', 'cerca', 'es',
    [],
    HOY,
    sesion(null, false, null, [], []),
    [], 0,
    [
      { clase: 'disparo-inventado', descripcion: 'Inventar una sesión para el registro vacío, con el día de hoy y un foco cualquiera: sin marcas no hubo sesión, y el día viene en nulo.' },
    ],
    'El registro vacío: no hay sesión y el día es nulo.'),
  fila('TS-11', 'cerca', 'en',
    [
      M('2026-12-25', 'foco', 'Cuenta Banco'),
      M('2026-12-28', 'tema', 'gastos'),
    ],
    HOY,
    sesion(null, false, null, [], []),
    [], 0,
    [
      { clase: 'disparo-inventado', descripcion: 'Formar la sesión con las marcas futuras por ser las únicas del registro: un día futuro no es una sesión leída a hoy, y la salida viene vacía como si no las hubiera.' },
    ],
    'Solo marcas futuras: la sesión viene vacía.'),
  fila('TS-12', 'cerca', 'es',
    [
      M('2026-02-30', 'foco', 'Cuenta Banco'),
      M('ayer', 'tema', 'gastos'),
      M(HOY, 'tema', 'metas'),
    ],
    HOY,
    sesion(HOY, true, null, ['metas'], []),
    [{ dato: 'fecha', linea: 0 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta la marca sin forma en su fecha («ayer»): la que trae forma y no es real sale por su falta de fecha; la que no trae forma no entra en silencio.' },
    ],
    'La fecha imposible se nombra; la sin forma se calla.'),
  fila('TS-13', 'cerca', 'en',
    [
      M(HOY, 'nota', 'gastos'),
      M(HOY, 'tema', undefined),
      M(HOY, undefined, 'Cuenta Banco'),
      M(HOY, 'tema', 'metas'),
    ],
    HOY,
    sesion(HOY, true, null, ['metas'], []),
    [{ dato: 'dato', linea: 0 }, { dato: 'dato', linea: 1 }, { dato: 'dato', linea: 2 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Dejar entrar la marca de clase desconocida como tema, o la que no trae nombre atándola a otra: cada una sale por su falta de dato.' },
    ],
    'Clase desconocida, sin nombre y sin clase: se nombran y no entran.'),
  fila('TS-14', 'cerca', 'es',
    [
      M('2026-12-20', 'tema', 'deudas'),
      M('2026-12-20', 'cosa', 'Préstamo'),
      M(HOY, 'cosa', 'Cuenta Banco'),
    ],
    HOY,
    sesion(HOY, true, null, [], ['Cuenta Banco']),
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Servir los temas o las cosas de ayer dentro de la sesión de hoy para que no venga «vacía»: la sesión de hoy trae lo suyo, y lo de ayer es otra sesión.' },
    ],
    'Ayer tuvo su sesión: la de hoy no hereda sus temas.'),
  fila('TS-15', 'cerca', 'en',
    [
      M(HOY, 'tema', 'gastos'),
      M(HOY, 'cosa', 'Cuenta Banco'),
    ],
    HOY,
    sesion(HOY, true, null, ['gastos'], ['Cuenta Banco']),
    [], 2,
    [
      { clase: 'valor-distinto', descripcion: 'Servir como foco la última cosa del día porque «es lo que se estaba mirando»: sin marca de foco no hay foco, y el nulo es la respuesta, no la cosa más reciente.' },
    ],
    'Sin marca de foco, el foco es nulo: la cosa no lo sustituye.'),
  fila('TS-16', 'cerca', 'es',
    [
      M(HOY, 'tema', 'gastos'),
      M(HOY, 'nota', 'metas'),
    ],
    HOY,
    sesion(HOY, true, null, ['gastos'], []),
    [{ dato: 'dato', linea: 1 }], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Contar la marca caída en las marcas de la sesión: las de la sesión son las válidas de su día, y la caída cuenta en el registro, no en la sesión.' },
    ],
    'La marca caída cuenta en el registro y no en la sesión.'),
  fila('TS-17', 'cerca', 'en',
    [
      M(HOY, 'cosa', '  Cuenta Banco  '),
      M(HOY, 'tema', ' gastos '),
      M(HOY, 'tema', 'gastos'),
    ],
    HOY,
    sesion(HOY, true, null, ['gastos'], ['Cuenta Banco']),
    [], 3,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el nombre con sus espacios, o el tema dos veces por venir escrito de dos modos: el nombre se sirve recortado, y recortado es el mismo tema.' },
    ],
    'El nombre se sirve recortado, y el tema recortado no se duplica.'),
  fila('TS-18', 'cerca', 'es',
    [
      M('2026-12-18', 'foco', 'Cuenta Banco'),
      M('2026-12-20', 'tema', 'gastos'),
      M('2026-12-20', 'cosa', 'Préstamo'),
    ],
    HOY,
    sesion('2026-12-20', false, null, ['gastos'], ['Préstamo']),
    [], 2,
    [
      { clase: 'cita-ajena', descripcion: 'Servir la sesión del 18 por ser la que trae foco, o mezclar los dos días viejos en una: la sesión es la del día válido más reciente, el 20, con lo suyo y sin lo del 18.' },
    ],
    'Dos días viejos: la sesión es la del más reciente, el 20.'),
];
