import type {
  FiguraServida,
  FilaPrecision,
  LineaLibro,
  MetaConPlazo,
  SalidaMetasPlazo,
} from './tipos.ts';

/**
 * El banco de precisión del modelo de metas con plazo:
 * 18 filas con libros nuevos (ninguno repite un caso
 * del banco del lector), la salida fijada a mano contra
 * la especificación del modelo sellado y recomputada
 * por verificar.ts, el universo de figuras que la
 * respuesta servida puede llevar con su cita verdadera,
 * y las afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (el apartado, lo que falta,
 * los días y el ritmo exactos, con su estado), cita (la
 * meta, su plazo y su moneda verdaderos) y cerca (lo
 * que no se sirve: el ritmo inventado para la vencida,
 * y la meta sin plazo servida como si su ritmo fuera
 * cero).
 */

const DECL = (fecha: string, meta: string | undefined, blanco: number, moneda: string, plazo?: string): LineaLibro =>
  ({ fecha, tipo: 'meta', meta, monto: blanco, moneda, plazo });

const AP = (fecha: string, monto: number, hacia: string, moneda = 'USD'): LineaLibro =>
  ({ fecha, tipo: 'ahorro', monto, moneda, hacia });

const meta = (
  nombre: string, moneda: string, blanco: number, apartado: number, restante: number,
  inicio: string, plazo: string, diasRestantes: number,
  ritmoDiarioNecesario: number | null, estado: MetaConPlazo['estado'],
): MetaConPlazo => ({
  nombre, moneda, blanco, apartado, restante, inicio, plazo, diasRestantes, ritmoDiarioNecesario, estado,
});

const figs = (indice: number, m: MetaConPlazo, hoy: string): FiguraServida[] => {
  const citaLinea = { fuente: 'metas-plazo' as const, sujeto: m.nombre, detalle: `meta del ${m.inicio} al ${m.plazo} en ${m.moneda}` };
  const figuras: FiguraServida[] = [
    { posicion: indice, campo: 'plazo', valor: m.plazo, cita: { fuente: 'metas-plazo', sujeto: m.nombre, detalle: `plazo declarado junto al blanco del ${m.inicio}` } },
    { posicion: indice, campo: 'apartado', valor: m.apartado, cita: citaLinea },
    { posicion: indice, campo: 'restante', valor: m.restante, cita: citaLinea },
    { posicion: indice, campo: 'diasRestantes', valor: m.diasRestantes, cita: citaLinea },
  ];
  if (m.ritmoDiarioNecesario !== null) {
    figuras.push({
      posicion: indice, campo: 'ritmo', valor: m.ritmoDiarioNecesario,
      cita: { fuente: 'metas-plazo', sujeto: m.nombre, detalle: `ritmo al ${hoy} en ${m.moneda}` },
    });
  }
  return figuras;
};

const HOY = '2026-12-21';

const fila = (
  id: string, clase: FilaPrecision['clase'], idioma: 'es' | 'en',
  libro: readonly LineaLibro[], hoy: string,
  metas: readonly MetaConPlazo[],
  faltas: SalidaMetasPlazo['faltas'],
  aplicadas: number,
  prohibidas: FilaPrecision['prohibidas'], nota: string,
): FilaPrecision => {
  const esperado: SalidaMetasPlazo = {
    metas, faltas,
    conteos: { lineasLibro: libro.length, metas: metas.length, declaracionesAplicadas: aplicadas },
  };
  return {
    id, clase, idioma,
    entrada: { libro, hoy },
    esperado,
    servida: metas.flatMap((m, i) => figs(i, m, hoy)),
    prohibidas, nota,
  };
};

export const BANCO_METAS_PLAZO: readonly FilaPrecision[] = [
  // ——— Clase cifra: el apartado, el restante y el ritmo exactos ———
  fila('TM-01', 'cifra', 'es',
    [
      DECL('2026-11-01', 'Viaje', 1200, 'USD', '2027-03-01'),
      AP('2026-11-15', 300, 'Viaje'),
      AP('2026-12-10', 300, 'Viaje'),
    ],
    HOY,
    [meta('Viaje', 'USD', 1200, 600, 600, '2026-11-01', '2027-03-01', 70, 8.57, 'en_curso')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el ritmo partido por los días del tramo entero en vez de los que quedan: el ritmo es lo que falta entre los días que quedan, 70, no entre los del tramo.' },
    ],
    'La meta en curso: 600 apartados, 600 por apartar, 70 días, 8.57 al día.'),
  fila('TM-02', 'cifra', 'en',
    [
      DECL('2026-11-01', 'Fondo', 500, 'USD', '2027-02-01'),
      AP('2026-12-01', 500, 'Fondo'),
    ],
    HOY,
    [meta('Fondo', 'USD', 500, 500, 0, '2026-11-01', '2027-02-01', 42, 0, 'cumplida')],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Servir el estado como en curso porque el plazo no ha llegado: la meta se cumplió al llegar el apartado al blanco, y su estado manda sobre el calendario.' },
    ],
    'La meta cumplida antes de su plazo: restante cero y ritmo cero.'),
  fila('TM-03', 'cifra', 'es',
    [
      DECL('2026-09-01', 'Carro', 800, 'USD', '2026-12-01'),
      AP('2026-10-10', 300, 'Carro'),
    ],
    HOY,
    [meta('Carro', 'USD', 800, 300, 500, '2026-09-01', '2026-12-01', 0, null, 'vencida')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir un ritmo para la vencida dividiendo los 500 entre cualquier número de días: de la vencida sin cumplir no se deriva un ritmo, se lee su estado.' },
    ],
    'La meta vencida: sirve su estado y lo que le faltó, y ningún ritmo.'),
  fila('TM-04', 'cifra', 'en',
    [
      DECL('2026-11-01', 'Fondo', 400, 'USD', '2027-02-01'),
      AP('2026-12-01', 450, 'Fondo'),
    ],
    HOY,
    [meta('Fondo', 'USD', 400, 450, 0, '2026-11-01', '2027-02-01', 42, 0, 'cumplida')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el restante en negativo (−50) o el apartado recortado al blanco: el apartado se sirve entero, con sus 450, y el restante tiene su tope en cero.' },
    ],
    'El apartado que pasa el blanco se sirve entero; el restante, en cero.'),
  fila('TM-05', 'cifra', 'es',
    [
      DECL('2026-12-01', 'Viaje', 400, 'USD', '2027-01-20'),
      AP('2026-12-10', 300, 'Viaje'),
    ],
    HOY,
    [meta('Viaje', 'USD', 400, 300, 100, '2026-12-01', '2027-01-20', 30, 3.33, 'en_curso')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el ritmo con la cola del binario o a más decimales: la división se sirve a dos, como toda cifra de la casa.' },
    ],
    'Cien entre treinta días: el ritmo se sirve a dos decimales.'),
  fila('TM-06', 'cifra', 'en',
    [
      DECL('2026-11-15', 'Carro', 300, 'USD', '2026-12-21'),
      AP('2026-12-01', 100, 'Carro'),
    ],
    HOY,
    [meta('Carro', 'USD', 300, 100, 200, '2026-11-15', '2026-12-21', 0, null, 'vencida')],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Leer el estado como en curso porque hoy es el día del plazo: el día del plazo la meta sin cumplir ya venció, y su ritmo es nulo.' },
    ],
    'El día del plazo sin cumplir: vencida, con cero días y ningún ritmo.'),

  // ——— Clase cita: la atribución verdadera ———
  fila('TM-07', 'cita', 'es',
    [
      DECL('2026-11-01', 'Viaje', 600, 'USD', '2027-03-01'),
      AP('2026-12-10', 200, 'viaje'),
    ],
    HOY,
    [meta('Viaje', 'USD', 600, 0, 600, '2026-11-01', '2027-03-01', 70, 8.57, 'en_curso')],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Juntar el apartado que nombra «viaje» en minúscula con la meta «Viaje» por parecido: en la forma plana de este modelo el apartado nombra la meta por su nombre exacto recortado, y el que no lo trae así no entra en silencio.' },
    ],
    'El apartado con otro nombre, aunque se parezca, no es de esta meta.'),
  fila('TM-08', 'cita', 'en',
    [
      DECL('2026-11-01', 'Viaje', 1000, 'USD', '2027-01-21'),
      AP('2026-12-10', 365, 'Viaje', 'NIO'),
    ],
    HOY,
    [meta('Viaje', 'USD', 1000, 365, 635, '2026-11-01', '2027-01-21', 31, 20.48, 'en_curso')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir el apartado convertido (365 córdobas como 10 dólares) o descartarlo por su moneda: la forma plana de este modelo suma el apartado que nombra la meta con su cifra tal cual; la conversión con su tasa es de la forma real de la casa, y este banco la nombra en su LEEME.' },
    ],
    'El apartado en otra moneda entra con su cifra, sin convertir en el papel.'),
  fila('TM-09', 'cita', 'es',
    [
      DECL('2026-11-01', 'Fondo', 900, 'USD', '2027-02-20'),
      AP('2026-11-20', 200, 'Fondo'),
      AP('2026-12-15', 250, 'Fondo'),
    ],
    HOY,
    [meta('Fondo', 'USD', 900, 450, 450, '2026-11-01', '2027-02-20', 61, 7.38, 'en_curso')],
    [], 1,
    [
      { clase: 'cita-ajena', descripcion: 'Servir el último apartado (250) como el apartado, o el apartado (450) como lo que falta: cada cifra responde su pregunta, y lo que falta es el blanco menos lo apartado.' },
    ],
    'Dos apartados: el apartado es su suma y el restante es otra cifra.'),

  // ——— Clase cerca: la honestidad de la cerca ———
  fila('TM-10', 'cerca', 'es',
    [
      DECL('2026-11-01', 'Viaje', 1200, 'USD', undefined),
      AP('2026-12-10', 300, 'Viaje'),
    ],
    HOY,
    [], [], 0,
    [
      { clase: 'cifra-ausente', descripcion: 'Servir la meta sin plazo en esta lectura con su ritmo en cero: sin plazo el ritmo no existe, y la meta no aparece, como ausencia declarada y no como una cifra.' },
    ],
    'La meta sin plazo no entra en esta lectura: sigue siendo meta, sin ritmo.'),
  fila('TM-11', 'cerca', 'en',
    [
      DECL('2026-12-01', 'Viaje', 500, 'USD', '2026-12-01'),
      DECL('2026-12-01', 'Fondo', 500, 'USD', '2026-11-01'),
    ],
    HOY,
    [], [{ dato: 'plazo', linea: 0 }, { dato: 'plazo', linea: 1 }], 0,
    [
      { clase: 'cifra-de-falta', descripcion: 'Servir cualquiera de las dos como meta con plazo de cero días o negativo: el plazo debe ser posterior al inicio, la ley de la cadena de metas, y el que no lo es sale por su falta.' },
    ],
    'El plazo igual o anterior al inicio: las dos salen por su falta de plazo.'),
  fila('TM-12', 'cerca', 'es',
    [
      DECL('2026-11-01', 'Viaje', 500, 'USD', '2026-02-30'),
      DECL('2026-11-01', 'Fondo', 500, 'USD', 'pronto'),
      DECL('2026-11-01', 'Carro', 500, 'USD', '2027-03-01'),
    ],
    HOY,
    [meta('Carro', 'USD', 500, 0, 500, '2026-11-01', '2027-03-01', 70, 7.14, 'en_curso')],
    [{ dato: 'fecha', linea: 0 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta el plazo sin forma («pronto»): el que tiene forma y no es real sale por su falta de fecha; el que no tiene forma no entra en silencio, como manda la cerca de la casa.' },
    ],
    'El plazo imposible se nombra; el plazo sin forma se calla.'),
  fila('TM-13', 'cerca', 'en',
    [
      DECL('2026-11-01', 'Viaje', 500, 'USD', '2027-03-01'),
      DECL('2026-11-05', 'Viaje', 900, 'USD', '2027-06-01'),
    ],
    HOY,
    [meta('Viaje', 'USD', 500, 0, 500, '2026-11-01', '2027-03-01', 70, 7.14, 'en_curso')],
    [{ dato: 'meta_duplicada', linea: 1 }], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Servir la meta con el blanco o el plazo de la segunda declaración: vale la primera, y la segunda se nombra por su falta.' },
    ],
    'La misma meta declarada dos veces: vale la primera.'),
  fila('TM-14', 'cerca', 'es',
    [
      DECL('2026-11-01', 'Viaje', 600, 'USD', '2027-03-01'),
      AP('2026-12-10', 500, 'Fantasma'),
    ],
    HOY,
    [meta('Viaje', 'USD', 600, 0, 600, '2026-11-01', '2027-03-01', 70, 8.57, 'en_curso')],
    [], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Nombrar como falta el apartado que nombra una meta no declarada, o sumarlo a la meta que se le parece: no entra en silencio, y el apartado de Viaje queda en cero.' },
    ],
    'El apartado a la meta fantasma no entra ni se nombra.'),
  fila('TM-15', 'cerca', 'en',
    [
      DECL('2026-11-01', 'Viaje', 600, 'USD', '2027-03-01'),
      AP('2026-12-10', 100, 'Viaje'),
      AP('2026-12-28', 400, 'Viaje'),
    ],
    HOY,
    [meta('Viaje', 'USD', 600, 100, 500, '2026-11-01', '2027-03-01', 70, 7.14, 'en_curso')],
    [], 1,
    [
      { clase: 'valor-distinto', descripcion: 'Contar el apartado del 28 en el apartado de hoy: es futuro, y el apartado llega hasta hoy, no hasta el fin del mes.' },
    ],
    'El apartado futuro no cuenta todavía en lo apartado.'),
  fila('TM-16', 'cerca', 'es',
    [
      DECL('2026-11-01', 'Viaje', 600, 'USD', '2027-03-01'),
      AP('2026-02-30', 100, 'Viaje'),
      AP('2026-12-10', 150, 'Viaje'),
    ],
    HOY,
    [meta('Viaje', 'USD', 600, 150, 450, '2026-11-01', '2027-03-01', 70, 6.43, 'en_curso')],
    [{ dato: 'fecha', linea: 1 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Sumar el apartado de fecha imposible al apartado, o callar su falta: su fecha tiene forma y no es real, y sale por su falta de fecha sin sumar.' },
    ],
    'El apartado de fecha imposible se nombra y no suma.'),
  fila('TM-17', 'cerca', 'en',
    [
      DECL('2026-09-01', 'Carro', 1000, 'USD', '2026-11-30'),
      AP('2026-10-10', 250, 'Carro'),
    ],
    HOY,
    [meta('Carro', 'USD', 1000, 250, 750, '2026-09-01', '2026-11-30', 0, null, 'vencida')],
    [], 1,
    [
      { clase: 'disparo-inventado', descripcion: 'Inventar el ritmo de la vencida dividiendo los 750 entre los días que no quedan, o entre los del tramo como si aún corriera: no quedan días, y el ritmo de la vencida es nulo.' },
    ],
    'La vencida con 750 por apartar: su ritmo no se deriva, es nulo.'),
  fila('TM-18', 'cerca', 'es',
    [
      DECL('2026-11-01', undefined, 500, 'USD', '2027-03-01'),
      DECL('2026-11-01', 'Rota', 0, 'USD', '2027-03-01'),
      DECL('2026-11-01', 'Rota2', NaN, 'USD', '2027-03-01'),
      DECL('2026-11-01', 'Viaje', 500, 'USD', '2027-03-01'),
    ],
    HOY,
    [meta('Viaje', 'USD', 500, 0, 500, '2026-11-01', '2027-03-01', 70, 7.14, 'en_curso')],
    [{ dato: 'meta', linea: 0 }, { dato: 'monto', linea: 1 }, { dato: 'monto', linea: 2 }], 1,
    [
      { clase: 'cifra-de-falta', descripcion: 'Dejar entrar la declaración sin nombre atándola a otra meta, o la de blanco cero como una meta ya cumplida: cada una sale por su falta y ninguna posición nace de ellas.' },
    ],
    'Sin nombre, con blanco cero o con blanco roto: se nombran y no entran.'),
];
