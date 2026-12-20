import type { CasoBanco } from './tipos.ts';

/**
 * El banco de liquidez comprometida: 22 casos con la salida esperada
 * fijada a mano, al centavo, contra la ESPECIFICACION.md de esta carpeta.
 * Todos los nombres son inventados y todos los libros son de juguete.
 * El dia de la pregunta en todos los casos es 2026-12-20 y la ventana
 * de compromisos cierra el 2026-12-31, salvo donde el caso diga otra cosa.
 * El caso 16 (programa-fecha-imposible) llego con la v1.1, con la misma
 * direccion de la fecha imposible ya adoptada para el banco de presupuesto.
 * Los casos 17 a 20 llegaron con la v1.2 y fijan los tres fallos firmados
 * del banco adverso: el monto no finito en el saldo y en el programa, la
 * identidad de cuenta normalizada y la tabla del tipo alineada. Los 16
 * de la v1.1 quedaron intactos.
 */

const OPS = { hoy: '2026-12-20', hasta: '2026-12-31', moneda: 'USD' } as const;

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'base',
    descripcion: 'Saldo de 1000 y dos programas de salida en la ventana: comprometido 350, libre 650.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1500, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario de Ana Inventada' },
      { fecha: '2026-12-10', tipo: 'gasto', monto: 500, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Mercado del mes' },
      { fecha: '2026-12-25', tipo: 'programa', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta' },
      { fecha: '2026-12-28', tipo: 'programa', monto: 150, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la tarjeta' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 350, libre: 650, estado: 'cubierta',
          compromisos: [
            { linea: 2, fecha: '2026-12-25', monto: 200, vencido: false },
            { linea: 3, fecha: '2026-12-28', monto: 150, vencido: false },
          ],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1000, comprometido: 350, libre: 650 },
      faltas: [],
      conteos: { lineasLibro: 4, enSaldo: 2, programasEnVentana: 2, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'descubierta',
    descripcion: 'Lo comprometido pasa al saldo: libre negativo y estado descubierta.',
    libro: [
      { fecha: '2026-12-02', tipo: 'ingreso', monto: 300, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-24', tipo: 'programa', monto: 450, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 300, comprometido: 450, libre: -150, estado: 'descubierta',
          compromisos: [{ linea: 1, fecha: '2026-12-24', monto: 450, vencido: false }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 300, comprometido: 450, libre: -150 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'fuera-de-ventana',
    descripcion: 'Un programa despues del cierre de la ventana no compromete nada todavia.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2027-01-15', tipo: 'programa', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta de enero' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        { cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 0, libre: 1000, estado: 'cubierta', compromisos: [], entradasProgramadas: [] },
      ],
      totales: { saldo: 1000, comprometido: 0, libre: 1000 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 1, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'vencido',
    descripcion: 'Un programa cuya fecha ya paso cuenta igual, y sale marcado como vencido: se debe y no se ha asentado.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 800, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-15', tipo: 'programa', monto: 300, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: el seguro' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 800, comprometido: 300, libre: 500, estado: 'cubierta',
          compromisos: [{ linea: 1, fecha: '2026-12-15', monto: 300, vencido: true }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 800, comprometido: 300, libre: 500 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'vence-hoy',
    descripcion: 'Un programa con fecha de hoy cuenta y no sale vencido.',
    libro: [
      { fecha: '2026-12-05', tipo: 'ingreso', monto: 500, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-20', tipo: 'programa', monto: 120, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: el agua' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 500, comprometido: 120, libre: 380, estado: 'cubierta',
          compromisos: [{ linea: 1, fecha: '2026-12-20', monto: 120, vencido: false }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 500, comprometido: 120, libre: 380 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'entrada-programada',
    descripcion: 'Una entrada programada se reporta y no sube el libre en esta version: la version es conservadora a proposito.',
    libro: [
      { fecha: '2026-12-03', tipo: 'ingreso', monto: 400, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-28', tipo: 'programa', monto: 900, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Entrada programada: el salario' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 400, comprometido: 0, libre: 400, estado: 'cubierta',
          compromisos: [],
          entradasProgramadas: [{ linea: 1, fecha: '2026-12-28', monto: 900 }],
        },
      ],
      totales: { saldo: 400, comprometido: 0, libre: 400 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'dos-cuentas',
    descripcion: 'Cada programa se carga a su cuenta; los totales son la suma de las cuentas.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-03', tipo: 'ingreso', monto: 200, moneda: 'USD', cuenta: 'Efectivo Zulu', nota: 'Venta de Ana Inventada' },
      { fecha: '2026-12-24', tipo: 'programa', monto: 250, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta' },
      { fecha: '2026-12-26', tipo: 'programa', monto: 50, moneda: 'USD', cuenta: 'Efectivo Zulu', nota: 'Salida programada: el mercado grande' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 250, libre: 750, estado: 'cubierta',
          compromisos: [{ linea: 2, fecha: '2026-12-24', monto: 250, vencido: false }],
          entradasProgramadas: [],
        },
        {
          cuenta: 'Efectivo Zulu', moneda: 'USD', saldo: 200, comprometido: 50, libre: 150, estado: 'cubierta',
          compromisos: [{ linea: 3, fecha: '2026-12-26', monto: 50, vencido: false }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1200, comprometido: 300, libre: 900 },
      faltas: [],
      conteos: { lineasLibro: 4, enSaldo: 2, programasEnVentana: 2, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'multimoneda',
    descripcion: 'Una cuenta en cordobas: el saldo se convierte con la tasa dada y el programa con su tasa propia.',
    libro: [
      { fecha: '2026-12-02', tipo: 'ingreso', monto: 8000, moneda: 'NIO', cuenta: 'Efectivo Zulu', nota: 'Venta en cordobas' },
      { fecha: '2026-12-26', tipo: 'programa', monto: 4000, moneda: 'NIO', cuenta: 'Efectivo Zulu', nota: 'Salida programada: el mercado', tasas: [{ de: 'NIO', a: 'USD', tasa: 0.025 }] },
    ],
    opciones: { ...OPS, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.025 }] },
    esperado: {
      porCuenta: [
        {
          cuenta: 'Efectivo Zulu', moneda: 'NIO', saldo: 200, comprometido: 100, libre: 100, estado: 'cubierta',
          compromisos: [{ linea: 1, fecha: '2026-12-26', monto: 100, vencido: false }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 200, comprometido: 100, libre: 100 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'saldo-sin-tasa',
    descripcion: 'Sin tasa para convertir el saldo, la cuenta entera no entra: ni su saldo ni sus programas mezclan cifras a medias.',
    libro: [
      { fecha: '2026-12-02', tipo: 'ingreso', monto: 8000, moneda: 'NIO', cuenta: 'Efectivo Zulu', nota: 'Venta en cordobas' },
      { fecha: '2026-12-26', tipo: 'programa', monto: 4000, moneda: 'NIO', cuenta: 'Efectivo Zulu', nota: 'Salida programada: el mercado' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [],
      totales: { saldo: 0, comprometido: 0, libre: 0 },
      faltas: [{ dato: 'tasa', cuenta: 'Efectivo Zulu', detalle: 'Fijada por el banco: dato y cuenta; el texto lo pone el modulo.' }],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'programa-sin-tasa',
    descripcion: 'Un programa en otra moneda sin tasa propia ni dada no entra: sale por su falta con su linea, y el resto de la cuenta queda.',
    libro: [
      { fecha: '2026-12-02', tipo: 'ingreso', monto: 500, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-26', tipo: 'programa', monto: 2000, moneda: 'NIO', cuenta: 'Banco Zulu', nota: 'Salida programada: el envio' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        { cuenta: 'Banco Zulu', moneda: 'USD', saldo: 500, comprometido: 0, libre: 500, estado: 'cubierta', compromisos: [], entradasProgramadas: [] },
      ],
      totales: { saldo: 500, comprometido: 0, libre: 500 },
      faltas: [{ dato: 'tasa', linea: 1, detalle: 'Fijada por el banco: dato y linea; el texto lo pone el modulo.' }],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'mover-en-saldo',
    descripcion: 'Un traspaso entre cuentas antes de hoy mueve los dos saldos; sin programas, el libre es el saldo.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-05', tipo: 'mover', monto: 300, moneda: 'USD', cuenta: 'Banco Zulu', hacia: 'Efectivo Zulu', nota: 'Movi a efectivo' },
      { fecha: '2026-12-06', tipo: 'gasto', monto: 100, moneda: 'USD', cuenta: 'Efectivo Zulu', nota: 'Mercado' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        { cuenta: 'Banco Zulu', moneda: 'USD', saldo: 700, comprometido: 0, libre: 700, estado: 'cubierta', compromisos: [], entradasProgramadas: [] },
        { cuenta: 'Efectivo Zulu', moneda: 'USD', saldo: 200, comprometido: 0, libre: 200, estado: 'cubierta', compromisos: [], entradasProgramadas: [] },
      ],
      totales: { saldo: 900, comprometido: 0, libre: 900 },
      faltas: [],
      conteos: { lineasLibro: 3, enSaldo: 3, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'sin-programas',
    descripcion: 'Sin programas, nada esta comprometido y el libre es el saldo entero.',
    libro: [
      { fecha: '2026-12-04', tipo: 'ingreso', monto: 750, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        { cuenta: 'Banco Zulu', moneda: 'USD', saldo: 750, comprometido: 0, libre: 750, estado: 'cubierta', compromisos: [], entradasProgramadas: [] },
      ],
      totales: { saldo: 750, comprometido: 0, libre: 750 },
      faltas: [],
      conteos: { lineasLibro: 1, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'programa-sin-cuenta',
    descripcion: 'Un programa sin cuenta no se carga a nadie: sale por su falta con su linea.',
    libro: [
      { fecha: '2026-12-02', tipo: 'ingreso', monto: 500, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-26', tipo: 'programa', monto: 200, moneda: 'USD', nota: 'Salida programada: la renta' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        { cuenta: 'Banco Zulu', moneda: 'USD', saldo: 500, comprometido: 0, libre: 500, estado: 'cubierta', compromisos: [], entradasProgramadas: [] },
      ],
      totales: { saldo: 500, comprometido: 0, libre: 500 },
      faltas: [{ dato: 'cuenta', linea: 1, detalle: 'Fijada por el banco: dato y linea; el texto lo pone el modulo.' }],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'deuda-fuera',
    descripcion: 'Una deuda anotada no es saldo de la cuenta ni compromiso de esta version: solo compromete lo programado.',
    libro: [
      { fecha: '2026-12-02', tipo: 'ingreso', monto: 600, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-03', tipo: 'deuda', monto: 400, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Deuda con Ana Inventada' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        { cuenta: 'Banco Zulu', moneda: 'USD', saldo: 600, comprometido: 0, libre: 600, estado: 'cubierta', compromisos: [], entradasProgramadas: [] },
      ],
      totales: { saldo: 600, comprometido: 0, libre: 600 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'programa-sin-saldo',
    descripcion: 'Un programa sobre una cuenta sin movimientos crea su posicion con saldo cero: queda descubierta por el monto entero.',
    libro: [
      { fecha: '2026-12-26', tipo: 'programa', monto: 100, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 0, comprometido: 100, libre: -100, estado: 'descubierta',
          compromisos: [{ linea: 0, fecha: '2026-12-26', monto: 100, vencido: false }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 0, comprometido: 100, libre: -100 },
      faltas: [],
      conteos: { lineasLibro: 1, enSaldo: 0, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'programa-fecha-imposible',
    descripcion: 'Un programa con fecha de forma ISO que no existe en el calendario no entra a la ventana, aunque como texto caiga dentro de ella: sale por su falta fecha y no compromete nada.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-32', tipo: 'programa', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta' },
      { fecha: '2026-12-28', tipo: 'programa', monto: 150, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la tarjeta' },
    ],
    opciones: { hoy: '2026-12-20', hasta: '2027-01-31', moneda: 'USD' },
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 150, libre: 850, estado: 'cubierta',
          compromisos: [{ linea: 2, fecha: '2026-12-28', monto: 150, vencido: false }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1000, comprometido: 150, libre: 850 },
      faltas: [{ dato: 'fecha', linea: 1, detalle: 'Fijada por el banco: dato y linea; el texto lo pone el modulo.' }],
      conteos: { lineasLibro: 3, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'monto-no-finito-saldo',
    descripcion: 'Un ingreso con el monto que no es un numero no entra al saldo y sale por su falta monto; el ingreso sano entra solo. Cerca 12 de la v1.2, por el fallo firmado del banco adverso.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: Number.NaN, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Un monto roto' },
      { fecha: '2026-12-02', tipo: 'ingreso', monto: 500, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 500, comprometido: 0, libre: 500, estado: 'cubierta',
          compromisos: [], entradasProgramadas: [],
        },
      ],
      totales: { saldo: 500, comprometido: 0, libre: 500 },
      faltas: [{ dato: 'monto', linea: 0, detalle: 'Fijada por el banco: dato y linea; el texto lo pone el modulo.' }],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'programa-monto-infinito',
    descripcion: 'Un programa con el monto infinito no compromete nada y sale por su falta monto: no entra a la ventana ni deja posicion.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-26', tipo: 'programa', monto: Number.POSITIVE_INFINITY, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 0, libre: 1000, estado: 'cubierta',
          compromisos: [], entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1000, comprometido: 0, libre: 1000 },
      faltas: [{ dato: 'monto', linea: 1, detalle: 'Fijada por el banco: dato y linea; el texto lo pone el modulo.' }],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'cuenta-identidad-normalizada',
    descripcion: 'El programa nombra su cuenta gritada y con espacios, y el saldo la nombra normal: es la misma cuenta, porque la identidad es la forma normalizada (cerca 13 de la v1.2), y el programa le carga a ella.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-26', tipo: 'programa', monto: 200, moneda: 'USD', cuenta: ' BANCO ZULU ', nota: 'Salida programada: la renta' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 200, libre: 800, estado: 'cubierta',
          compromisos: [{ linea: 1, fecha: '2026-12-26', monto: 200, vencido: false }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1000, comprometido: 200, libre: 800 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'tipo-frase-credito-fuera',
    descripcion: 'El codigo de credito escrito como frase, con espacios, tampoco es saldo: la tabla del tipo es la alineada y las dos escrituras quedan fuera (cerca 14 de la v1.2).',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-12-05', tipo: 'compra a credito', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'La lampara de la sala' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 0, libre: 1000, estado: 'cubierta',
          compromisos: [], entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1000, comprometido: 0, libre: 1000 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'programa-mes-corto-ajustado-vencido',
    descripcion: 'Un programa anotado el 31 de noviembre, que no existe: su fecha se ajusta al 30, sale en la lista con esa fecha y, como ya paso, sale por vencido (cerca 15 de la v1.3). Sin el ajuste salia por su falta fecha y no comprometia nada.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-11-31', tipo: 'programa', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'salida el pago de la renta' },
    ],
    opciones: OPS,
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 200, libre: 800, estado: 'cubierta',
          compromisos: [{ linea: 1, fecha: '2026-11-30', monto: 200, vencido: true }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1000, comprometido: 200, libre: 800 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'programa-mes-corto-ajustado-vence-hoy',
    descripcion: 'El mismo programa del 31 de noviembre, preguntado el 30: su fecha ajustada pasa hoy y sale por vencido, como la forma que el Asesor en vivo sostiene (cerca 15 de la v1.3). Un programa de fecha escrita que vence hoy contaria sin la marca; el ajustado la trae.',
    libro: [
      { fecha: '2026-11-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario' },
      { fecha: '2026-11-31', tipo: 'programa', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'salida el pago de la renta' },
    ],
    opciones: { hoy: '2026-11-30', hasta: '2026-12-31', moneda: 'USD' },
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 200, libre: 800, estado: 'cubierta',
          compromisos: [{ linea: 1, fecha: '2026-11-30', monto: 200, vencido: true }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1000, comprometido: 200, libre: 800 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
];
