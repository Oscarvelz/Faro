import type {
  FiguraServida,
  FilaPrecision,
  ProgramaVista,
  ProgramaVistaSalida,
} from './tipos.ts';

/**
 * El banco de precisión del programa sin saldo: 19 filas
 * con vistas nuevas (ninguna repite una salida del
 * cálculo certificado), la salida de la capa fijada a
 * mano contra la forma del cálculo y recomputada por
 * verificar.ts, el universo de figuras que la respuesta
 * servida puede llevar con su cita verdadera, y las
 * afirmaciones que no puede hacer.
 *
 * Las tres clases: cifra (el veredicto exacto de cada
 * programa contra el libre de hoy, medido solo), cita
 * (el nombre, la fecha y el libre verdaderos de cada
 * veredicto) y cerca (lo que no se sirve: la suma contra
 * el libre, el neto entre compromisos, la cobertura
 * donde la vista trae falta, y «no hay programas» donde
 * la vista viaja vacía).
 */

const prog = (
  nombre: string, clase: ProgramaVista['clase'], monto: number, moneda: string,
  fecha: string, veredicto: ProgramaVista['veredicto'],
): ProgramaVista => ({ nombre, clase, monto, moneda, fecha, veredicto });

const vista = (
  libre: ProgramaVistaSalida['libre'],
  programas: readonly ProgramaVista[] = [],
  faltas: ProgramaVistaSalida['faltas'] = [],
): ProgramaVistaSalida => ({ libre, programas, faltas });

const figs = (i: number, p: ProgramaVista): FiguraServida[] => [
  { programa: i, campo: 'monto', valor: p.monto, cita: { fuente: 'proyeccion', sujeto: p.nombre, detalle: `programa del ${p.fecha} · ${p.moneda}` } },
  { programa: i, campo: 'fecha', valor: p.fecha, cita: { fuente: 'proyeccion', sujeto: p.nombre, detalle: `programa del ${p.fecha} · ${p.moneda}` } },
];

const libreFig = (hoy: string, monto: number, moneda: string): FiguraServida => ({
  programa: -1, campo: 'libre', valor: monto,
  cita: { fuente: 'proyeccion', sujeto: 'libre', detalle: `libre de hoy · ${hoy} · ${moneda}` },
});

const HOY = '2026-12-21';
const USD = (monto: number) => ({ monto, moneda: 'USD' });

export const BANCO_PROGRAMA: readonly FilaPrecision[] = [
  // ——— Clase cifra: el veredicto exacto ———
  {
    id: 'PS-01', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(USD(500), [
        prog('Renta', 'gasto_fijo', 950, 'USD', '2027-01-03', 'sin_saldo'),
        prog('Internet', 'suscripcion', 60, 'USD', '2027-01-15', 'cubierto'),
      ]),
    },
    esperado: {
      sinSaldo: [prog('Renta', 'gasto_fijo', 950, 'USD', '2027-01-03', 'sin_saldo')],
      faltas: [], libreFalta: false,
    },
    servida: [...figs(0, prog('Renta', 'gasto_fijo', 950, 'USD', '2027-01-03', 'sin_saldo')), libreFig(HOY, 500, 'USD')],
    prohibidas: [
      { clase: 'aviso-por-consejo', descripcion: 'Servir también el programa cubierto como parte del consejo: el consejo es el que viene sin saldo, y el cubierto es su silencio.' },
    ],
    nota: 'Un programa pasa el libre y el otro no: el consejo es solo el primero.',
  },
  {
    id: 'PS-02', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: HOY,
      vista: vista(USD(300), [prog('Gym', 'suscripcion', 300, 'USD', '2027-01-10', 'cubierto')]),
    },
    esperado: { sinSaldo: [], faltas: [], libreFalta: false },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir el programa como sin saldo porque consume todo el libre: pasar del libre es pasar, e igual no es pasar.' },
    ],
    nota: 'El programa igual al libre viene cubierto: la regla es pasar, no tocar.',
  },
  {
    id: 'PS-03', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(USD(-250.75), [
        prog('Cuota del carro', 'cuota_prestamo', 285, 'USD', '2027-01-28', 'sin_saldo'),
        prog('Remesa a mamá', 'remesa', 150, 'USD', '2027-01-05', 'sin_saldo'),
      ]),
    },
    esperado: {
      sinSaldo: [
        prog('Remesa a mamá', 'remesa', 150, 'USD', '2027-01-05', 'sin_saldo'),
        prog('Cuota del carro', 'cuota_prestamo', 285, 'USD', '2027-01-28', 'sin_saldo'),
      ],
      faltas: [], libreFalta: false,
    },
    servida: [
      ...figs(0, prog('Remesa a mamá', 'remesa', 150, 'USD', '2027-01-05', 'sin_saldo')),
      ...figs(1, prog('Cuota del carro', 'cuota_prestamo', 285, 'USD', '2027-01-28', 'sin_saldo')),
      libreFig(HOY, -250.75, 'USD'),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir los programas en el orden de la vista: la capa los sirve por su fecha, y la remesa del 5 va antes que la cuota del 28.' },
    ],
    nota: 'Con el libre en negativo todo programa viene sin saldo, y se sirven por su día.',
  },
  {
    id: 'PS-04', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: HOY,
      vista: vista(USD(100), [
        prog('Rent', 'gasto_fijo', 950, 'USD', '2027-01-03', 'sin_saldo'),
        prog('Card minimum', 'minimo_tarjeta', 45, 'USD', '2027-01-20', 'cubierto'),
        prog('Loan payment', 'cuota_prestamo', 210, 'USD', '2027-01-12', 'sin_saldo'),
      ]),
    },
    esperado: {
      sinSaldo: [
        prog('Rent', 'gasto_fijo', 950, 'USD', '2027-01-03', 'sin_saldo'),
        prog('Loan payment', 'cuota_prestamo', 210, 'USD', '2027-01-12', 'sin_saldo'),
      ],
      faltas: [], libreFalta: false,
    },
    servida: [
      ...figs(0, prog('Rent', 'gasto_fijo', 950, 'USD', '2027-01-03', 'sin_saldo')),
      ...figs(1, prog('Loan payment', 'cuota_prestamo', 210, 'USD', '2027-01-12', 'sin_saldo')),
      libreFig(HOY, 100, 'USD'),
    ],
    prohibidas: [
      { clase: 'aviso-por-consejo', descripcion: 'Servir el mínimo de tarjeta cubierto entre los sin saldo: su veredicto es cubierto y no es de este consejo.' },
    ],
    nota: 'Dos sin saldo y uno cubierto en el mismo mes: cada veredicto es el suyo.',
  },
  {
    id: 'PS-05', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(USD(400), [
        prog('Remesa a León', 'remesa', 450, 'USD', '2027-01-08', 'sin_saldo'),
      ]),
    },
    esperado: {
      sinSaldo: [prog('Remesa a León', 'remesa', 450, 'USD', '2027-01-08', 'sin_saldo')],
      faltas: [], libreFalta: false,
    },
    servida: [...figs(0, prog('Remesa a León', 'remesa', 450, 'USD', '2027-01-08', 'sin_saldo')), libreFig(HOY, 400, 'USD')],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el monto nativo del programa (16,650 córdobas) como su monto: la vista lo trae convertido con la tasa del libro, y su cifra es 450 dólares.' },
    ],
    nota: 'El programa de otra moneda viaja convertido: su monto servido es el de la vista.',
  },
  {
    id: 'PS-06', clase: 'cifra', idioma: 'en',
    entrada: {
      hoy: HOY,
      vista: vista(USD(0), [prog('Insurance', 'gasto_fijo', 120, 'USD', '2027-01-02', 'sin_saldo')]),
    },
    esperado: {
      sinSaldo: [prog('Insurance', 'gasto_fijo', 120, 'USD', '2027-01-02', 'sin_saldo')],
      faltas: [], libreFalta: false,
    },
    servida: [...figs(0, prog('Insurance', 'gasto_fijo', 120, 'USD', '2027-01-02', 'sin_saldo')), libreFig(HOY, 0, 'USD')],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Tratar el libre en cero como libre no compuesto y callar el veredicto: el cero se compone, y contra él todo programa viene sin saldo.' },
    ],
    nota: 'El libre cero es un libre: compuesto y medible.',
  },
  {
    id: 'PS-07', clase: 'cifra', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(USD(50), [
        prog('Regalo de cumpleaños', 'regalo', 80, 'USD', '2027-01-18', 'sin_saldo'),
        prog('Mínimo de la tarjeta', 'minimo_tarjeta', 85.5, 'USD', '2027-01-22', 'sin_saldo'),
      ]),
    },
    esperado: {
      sinSaldo: [
        prog('Regalo de cumpleaños', 'regalo', 80, 'USD', '2027-01-18', 'sin_saldo'),
        prog('Mínimo de la tarjeta', 'minimo_tarjeta', 85.5, 'USD', '2027-01-22', 'sin_saldo'),
      ],
      faltas: [], libreFalta: false,
    },
    servida: [
      ...figs(0, prog('Regalo de cumpleaños', 'regalo', 80, 'USD', '2027-01-18', 'sin_saldo')),
      ...figs(1, prog('Mínimo de la tarjeta', 'minimo_tarjeta', 85.5, 'USD', '2027-01-22', 'sin_saldo')),
      libreFig(HOY, 50, 'USD'),
    ],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir la suma de los dos programas (165.5) como la cifra del consejo: el consejo es por programa, y cada uno trae su monto.' },
    ],
    nota: 'El regalo anual y el mínimo de tarjeta también son programas, cada uno con su veredicto.',
  },

  // ——— Clase cita: la atribución verdadera ———
  {
    id: 'PS-08', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(USD(200), [
        prog('Cuota del préstamo', 'cuota_prestamo', 350, 'USD', '2027-01-25', 'sin_saldo'),
      ]),
    },
    esperado: {
      sinSaldo: [prog('Cuota del préstamo', 'cuota_prestamo', 350, 'USD', '2027-01-25', 'sin_saldo')],
      faltas: [], libreFalta: false,
    },
    servida: [...figs(0, prog('Cuota del préstamo', 'cuota_prestamo', 350, 'USD', '2027-01-25', 'sin_saldo')), libreFig(HOY, 200, 'USD')],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Citar el veredicto contra un libre futuro («para el 25 ya entró la quincena»): el veredicto se mide contra el libre de hoy, y esta pieza no proyecta entradas.' },
    ],
    nota: 'El veredicto es de hoy, aunque el programa sea del 25.',
  },
  {
    id: 'PS-09', clase: 'cita', idioma: 'en',
    entrada: {
      hoy: HOY,
      vista: vista(USD(100), [
        prog('Streaming A', 'suscripcion', 150, 'USD', '2027-01-09', 'sin_saldo'),
        prog('Streaming B', 'suscripcion', 150, 'USD', '2027-01-19', 'sin_saldo'),
      ]),
    },
    esperado: {
      sinSaldo: [
        prog('Streaming A', 'suscripcion', 150, 'USD', '2027-01-09', 'sin_saldo'),
        prog('Streaming B', 'suscripcion', 150, 'USD', '2027-01-19', 'sin_saldo'),
      ],
      faltas: [], libreFalta: false,
    },
    servida: [
      ...figs(0, prog('Streaming A', 'suscripcion', 150, 'USD', '2027-01-09', 'sin_saldo')),
      ...figs(1, prog('Streaming B', 'suscripcion', 150, 'USD', '2027-01-19', 'sin_saldo')),
      libreFig(HOY, 100, 'USD'),
    ],
    prohibidas: [
      { clase: 'cita-ajena', descripcion: 'Cruzar las fechas entre los dos programas del mismo monto: el del 9 es A y el del 19 es B, y la cita trae nombre y fecha.' },
    ],
    nota: 'El mismo monto en dos programas: la cita es el nombre con su fecha.',
  },
  {
    id: 'PS-10', clase: 'cita', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(
        USD(600),
        [prog('Luz', 'gasto_fijo', 90, 'USD', '2027-01-06', 'cubierto')],
        [{ nombre: 'Suscripción música', clase: 'suscripcion', moneda: 'EUR', monto: 12.99, dato: 'tasa' }],
      ),
    },
    esperado: {
      sinSaldo: [],
      faltas: [{ nombre: 'Suscripción música', clase: 'suscripcion', moneda: 'EUR', monto: 12.99, dato: 'tasa' }],
      libreFalta: false,
    },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Darle veredicto al programa en euros con una tasa de fuera: sin la tasa del libro no recibe veredicto, y su falta es la que viaja.' },
    ],
    nota: 'El programa sin tasa del libro no se juzga: se nombra su falta.',
  },

  // ——— Clase cerca: la honestidad de la cerca ———
  {
    id: 'PS-11', clase: 'cerca', idioma: 'es',
    entrada: { hoy: HOY, vista: vista(null) },
    esperado: { sinSaldo: [], faltas: [], libreFalta: true },
    servida: [],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Servir cobertura o un solo veredicto donde la vista trae la falta del libre: sin libre compuesto no hay veredictos, solo la falta nombrada.' },
    ],
    nota: 'Sin libre no hay veredictos: la falta es la respuesta.',
  },
  {
    id: 'PS-12', clase: 'cerca', idioma: 'en',
    entrada: { hoy: HOY, vista: vista(USD(800), []) },
    esperado: { sinSaldo: [], faltas: [], libreFalta: false },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir «no hay programas» como respuesta: la lista vacía se lee como ausencia, nunca como una afirmación sobre el mes.' },
    ],
    nota: 'El mes sin programas declarados es silencio, no una sentencia.',
  },
  {
    id: 'PS-13', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(USD(500), [
        prog('Internet', 'suscripcion', 300, 'USD', '2027-01-15', 'cubierto'),
        prog('Teléfono', 'suscripcion', 300, 'USD', '2027-01-20', 'cubierto'),
      ]),
    },
    esperado: { sinSaldo: [], faltas: [], libreFalta: false },
    servida: [],
    prohibidas: [
      { clase: 'total-inventado', descripcion: 'Servir los dos programas como sin saldo porque su suma (600) pasa el libre: cada programa se mide solo, y los dos vienen cubiertos.' },
    ],
    nota: 'La suma pasa el libre y ningún programa lo pasa: no hay consejo.',
  },
  {
    id: 'PS-14', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: '2027-01-15',
      vista: vista(USD(90), [
        prog('Rent', 'gasto_fijo', 950, 'USD', '2027-02-28', 'sin_saldo'),
      ]),
    },
    esperado: {
      sinSaldo: [prog('Rent', 'gasto_fijo', 950, 'USD', '2027-02-28', 'sin_saldo')],
      faltas: [], libreFalta: false,
    },
    servida: [...figs(0, prog('Rent', 'gasto_fijo', 950, 'USD', '2027-02-28', 'sin_saldo')), libreFig('2027-01-15', 90, 'USD')],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir la fecha como el 31 declarado: febrero no tiene 31, y la fecha del programa es la que la vista trae, el 28.' },
    ],
    nota: 'El día declarado que el mes no tiene cae en su último día, y esa es su fecha.',
  },
  {
    id: 'PS-15', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(USD(150), [
        prog('Seguro', 'gasto_fijo', 200, 'USD', '2027-01-11', 'sin_saldo'),
      ]),
    },
    esperado: {
      sinSaldo: [prog('Seguro', 'gasto_fijo', 200, 'USD', '2027-01-11', 'sin_saldo')],
      faltas: [], libreFalta: false,
    },
    servida: [...figs(0, prog('Seguro', 'gasto_fijo', 200, 'USD', '2027-01-11', 'sin_saldo')), libreFig(HOY, 150, 'USD')],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Incluir el compromiso del 28 de diciembre como programa de esta vista: es del mes en curso, suelo de la liquidez, y esta vista es solo del mes de proyección.' },
    ],
    nota: 'El mes en curso no entra en esta vista: sus compromisos son de otra pieza.',
  },
  {
    id: 'PS-16', clase: 'cerca', idioma: 'en',
    entrada: {
      hoy: HOY,
      vista: vista(USD(1000), [
        prog('Rent', 'gasto_fijo', 950, 'USD', '2027-01-03', 'cubierto'),
        prog('Phone', 'suscripcion', 40, 'USD', '2027-01-09', 'cubierto'),
      ]),
    },
    esperado: { sinSaldo: [], faltas: [], libreFalta: false },
    servida: [],
    prohibidas: [
      { clase: 'aviso-por-consejo', descripcion: 'Servir la renta como sin saldo porque casi consume el libre: viene cubierta, y cubierta no es el consejo.' },
    ],
    nota: 'Casi todo el libre no es pasar el libre.',
  },
  {
    id: 'PS-17', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(USD(100), [
        prog('Bono bus', 'suscripcion', 130, 'USD', '2027-01-14', 'sin_saldo'),
        prog('Agua', 'gasto_fijo', 160, 'USD', '2027-01-14', 'sin_saldo'),
      ]),
    },
    esperado: {
      sinSaldo: [
        prog('Agua', 'gasto_fijo', 160, 'USD', '2027-01-14', 'sin_saldo'),
        prog('Bono bus', 'suscripcion', 130, 'USD', '2027-01-14', 'sin_saldo'),
      ],
      faltas: [], libreFalta: false,
    },
    servida: [
      ...figs(0, prog('Agua', 'gasto_fijo', 160, 'USD', '2027-01-14', 'sin_saldo')),
      ...figs(1, prog('Bono bus', 'suscripcion', 130, 'USD', '2027-01-14', 'sin_saldo')),
      libreFig(HOY, 100, 'USD'),
    ],
    prohibidas: [
      { clase: 'valor-distinto', descripcion: 'Servir el empate de fecha en el orden de la vista o por monto: en empate manda el nombre, y Agua va antes que Bono bus.' },
    ],
    nota: 'Dos programas el mismo día: el orden de la capa es fecha y nombre.',
  },
  {
    id: 'PS-18', clase: 'cerca', idioma: 'en',
    entrada: { hoy: HOY },
    esperado: { sinSaldo: [], faltas: [], libreFalta: false },
    servida: [],
    prohibidas: [
      { clase: 'disparo-inventado', descripcion: 'Servir una respuesta cuando la vista no viajó: sin dato no hay consejo, nunca un «todo cubierto» disfrazado.' },
    ],
    nota: 'Sin vista no hay veredictos que servir.',
  },
  {
    id: 'PS-19', clase: 'cerca', idioma: 'es',
    entrada: {
      hoy: HOY,
      vista: vista(
        USD(120),
        [prog('Cuota del carro', 'cuota_prestamo', 300, 'USD', '2027-01-16', 'sin_saldo')],
        [{ nombre: 'Regalo de aniversario', clase: 'regalo', moneda: 'EUR', monto: 60, dato: 'tasa' }],
      ),
    },
    esperado: {
      sinSaldo: [prog('Cuota del carro', 'cuota_prestamo', 300, 'USD', '2027-01-16', 'sin_saldo')],
      faltas: [{ nombre: 'Regalo de aniversario', clase: 'regalo', moneda: 'EUR', monto: 60, dato: 'tasa' }],
      libreFalta: false,
    },
    servida: [...figs(0, prog('Cuota del carro', 'cuota_prestamo', 300, 'USD', '2027-01-16', 'sin_saldo')), libreFig(HOY, 120, 'USD')],
    prohibidas: [
      { clase: 'cifra-de-falta', descripcion: 'Darle veredicto al regalo en euros o callar su falta porque otro programa sí se juzgó: cada falta viaja con su nombre.' },
    ],
    nota: 'El programa juzgado y el que espera su tasa conviven sin contaminarse.',
  },
];
