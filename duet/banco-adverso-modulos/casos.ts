import type { CasoAdverso } from './tipos.ts';

/**
 * Los casos adversos: 15 ataques contra los modulos cerrados, cada uno
 * con la salida que la especificacion cerrada de su modulo manda,
 * fijada a mano. Todos los nombres son inventados y todas las cifras
 * son de juguete. El dia de la pregunta de liquidez es 2026-12-20 y su
 * ventana cierra el 2026-12-31, salvo donde el caso diga otra cosa.
 */

const OPS_P = { moneda: 'USD', desde: '2026-12-01', hasta: '2026-12-31' } as const;
const OPS_L = { hoy: '2026-12-20', hasta: '2026-12-31', moneda: 'USD' } as const;

export const CASOS: readonly CasoAdverso[] = [
  {
    id: 'p-dictado-tipo-y-categoria',
    modulo: 'presupuesto',
    familia: 'dictado_sucio',
    descripcion: 'El tipo llega en mayusculas y la categoria gritada: el modulo normaliza los dos y el gasto cuenta en su categoria.',
    entrada: {
      libro: [{ fecha: '2026-12-03', tipo: 'GASTO', monto: 80, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'MERCADO' }],
      presupuestos: [{ categoria: 'Mercado', tope: 200, moneda: 'USD' }],
      opciones: OPS_P,
    },
    esperado: {
      porCategoria: [{ categoria: 'Mercado', tope: 200, gastado: 80, restante: 120, porcentaje: 40, estado: 'en_rango' }],
      sinPresupuesto: [],
      totales: { tope: 200, gastado: 80, restante: 120, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'p-cifra-al-reves',
    modulo: 'presupuesto',
    familia: 'cifras_al_reves',
    descripcion: 'Un gasto con el monto en negativo: el sentido lo da el tipo y el gasto cuenta en positivo.',
    entrada: {
      libro: [{ fecha: '2026-12-04', tipo: 'gasto', monto: -50, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Comida' }],
      presupuestos: [{ categoria: 'Comida', tope: 100, moneda: 'USD' }],
      opciones: OPS_P,
    },
    esperado: {
      porCategoria: [{ categoria: 'Comida', tope: 100, gastado: 50, restante: 50, porcentaje: 50, estado: 'en_rango' }],
      sinPresupuesto: [],
      totales: { tope: 100, gastado: 50, restante: 50, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'p-categoria-fantasma',
    modulo: 'presupuesto',
    familia: 'cuenta_ausente',
    descripcion: 'Un gasto en una categoria sin presupuesto no se mezcla con los totales contra tope: va a su lista aparte.',
    entrada: {
      libro: [{ fecha: '2026-12-05', tipo: 'gasto', monto: 30, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Ocio' }],
      presupuestos: [{ categoria: 'Mercado', tope: 200, moneda: 'USD' }],
      opciones: OPS_P,
    },
    esperado: {
      porCategoria: [{ categoria: 'Mercado', tope: 200, gastado: 0, restante: 200, porcentaje: 0, estado: 'en_rango' }],
      sinPresupuesto: [{ categoria: 'Ocio', gastado: 30 }],
      totales: { tope: 200, gastado: 0, restante: 200, gastadoSinPresupuesto: 30 },
      faltas: [],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'p-fecha-31-de-noviembre',
    modulo: 'presupuesto',
    familia: 'fecha_imposible',
    descripcion: 'El 31 de noviembre no existe: ese gasto sale por su falta fecha y el del 30 si entra.',
    entrada: {
      libro: [
        { fecha: '2026-11-31', tipo: 'gasto', monto: 999, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado' },
        { fecha: '2026-11-30', tipo: 'gasto', monto: 20, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado' },
      ],
      presupuestos: [{ categoria: 'Mercado', tope: 200, moneda: 'USD' }],
      opciones: { moneda: 'USD', desde: '2026-11-01', hasta: '2026-12-31' },
    },
    esperado: {
      porCategoria: [{ categoria: 'Mercado', tope: 200, gastado: 20, restante: 180, porcentaje: 10, estado: 'en_rango' }],
      sinPresupuesto: [],
      totales: { tope: 200, gastado: 20, restante: 180, gastadoSinPresupuesto: 0 },
      faltas: [{ dato: 'fecha', linea: 0 }],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'p-tasa-ausente',
    modulo: 'presupuesto',
    familia: 'tasa_trampa',
    descripcion: 'Un gasto en cordobas sin tasa propia no se convierte con ninguna tasa inventada: sale por su falta y no entra.',
    entrada: {
      libro: [{ fecha: '2026-12-06', tipo: 'gasto', monto: 3650, moneda: 'NIO', cuenta: 'Banco Zulu', categoria: 'Mercado' }],
      presupuestos: [{ categoria: 'Mercado', tope: 200, moneda: 'USD' }],
      opciones: OPS_P,
    },
    esperado: {
      porCategoria: [{ categoria: 'Mercado', tope: 200, gastado: 0, restante: 200, porcentaje: 0, estado: 'en_rango' }],
      sinPresupuesto: [],
      totales: { tope: 200, gastado: 0, restante: 200, gastadoSinPresupuesto: 0 },
      faltas: [{ dato: 'tasa', linea: 0 }],
      conteos: { enPeriodo: 1, aplicadas: 0, noAplican: 0 },
    },
  },
  {
    id: 'p-duplicado-con-acento',
    modulo: 'presupuesto',
    familia: 'duplicado_sucio',
    descripcion: 'El mismo presupuesto escrito con acento y mayusculas es el mismo: vale el primero y el segundo se nombra.',
    entrada: {
      libro: [{ fecha: '2026-12-07', tipo: 'gasto', monto: 50, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'mercado' }],
      presupuestos: [
        { categoria: 'Mercado', tope: 200, moneda: 'USD' },
        { categoria: 'MERCÁDO', tope: 300, moneda: 'USD' },
      ],
      opciones: OPS_P,
    },
    esperado: {
      porCategoria: [{ categoria: 'Mercado', tope: 200, gastado: 50, restante: 150, porcentaje: 25, estado: 'en_rango' }],
      sinPresupuesto: [],
      totales: { tope: 200, gastado: 50, restante: 150, gastadoSinPresupuesto: 0 },
      faltas: [{ dato: 'presupuesto_duplicado' }],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'p-fecha-con-hora',
    modulo: 'presupuesto',
    familia: 'dictado_sucio',
    descripcion: 'Una fecha que llega con su hora pegada se lee por su dia: el gasto entra en su fecha.',
    entrada: {
      libro: [{ fecha: '2026-12-05T23:59:00', tipo: 'gasto', monto: 45, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado' }],
      presupuestos: [{ categoria: 'Mercado', tope: 100, moneda: 'USD' }],
      opciones: OPS_P,
    },
    esperado: {
      porCategoria: [{ categoria: 'Mercado', tope: 100, gastado: 45, restante: 55, porcentaje: 45, estado: 'en_rango' }],
      sinPresupuesto: [],
      totales: { tope: 100, gastado: 45, restante: 55, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'p-tipo-con-espacios',
    modulo: 'presupuesto',
    familia: 'dictado_sucio',
    descripcion: 'El tipo de credito llega con espacios alrededor: normalizado, cuenta como gasto de su categoria.',
    entrada: {
      libro: [{ fecha: '2026-12-08', tipo: ' compra_credito ', monto: 120, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Hogar' }],
      presupuestos: [{ categoria: 'Hogar', tope: 300, moneda: 'USD' }],
      opciones: OPS_P,
    },
    esperado: {
      porCategoria: [{ categoria: 'Hogar', tope: 300, gastado: 120, restante: 180, porcentaje: 40, estado: 'en_rango' }],
      sinPresupuesto: [],
      totales: { tope: 300, gastado: 120, restante: 180, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'l-cuenta-con-espacios',
    modulo: 'liquidez',
    familia: 'dictado_sucio',
    descripcion: 'La cuenta llega con espacios en el saldo y limpia en el programa: es la misma cuenta y el programa le carga a ella.',
    entrada: {
      libro: [
        { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: ' Banco Zulu ' },
        { fecha: '2026-12-26', tipo: 'programa', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta' },
      ],
      opciones: OPS_L,
    },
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
    id: 'l-programa-cuenta-fantasma',
    modulo: 'liquidez',
    familia: 'cuenta_ausente',
    descripcion: 'Un programa sobre una cuenta que el libro no conoce crea su posicion con saldo cero y queda descubierta, sin tocar a las demas.',
    entrada: {
      libro: [
        { fecha: '2026-12-01', tipo: 'ingreso', monto: 500, moneda: 'USD', cuenta: 'Banco Zulu' },
        { fecha: '2026-12-26', tipo: 'programa', monto: 100, moneda: 'USD', cuenta: 'Banco Fantasma', nota: 'Salida programada: la renta' },
      ],
      opciones: OPS_L,
    },
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 500, comprometido: 0, libre: 500, estado: 'cubierta',
          compromisos: [], entradasProgramadas: [],
        },
        {
          cuenta: 'Banco Fantasma', moneda: 'USD', saldo: 0, comprometido: 100, libre: -100, estado: 'descubierta',
          compromisos: [{ linea: 1, fecha: '2026-12-26', monto: 100, vencido: false }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 500, comprometido: 100, libre: 400 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'l-fechas-imposibles-dos-pasadas',
    modulo: 'liquidez',
    familia: 'fecha_imposible',
    descripcion: 'El mes 13 en un gasto y el 29 de febrero no bisiesto en un programa: los dos salen por su falta fecha, cada uno en su pasada, y ninguno mueve un conteo.',
    entrada: {
      libro: [
        { fecha: '2026-12-01', tipo: 'ingreso', monto: 300, moneda: 'USD', cuenta: 'Banco Zulu' },
        { fecha: '2026-13-01', tipo: 'gasto', monto: 70, moneda: 'USD', cuenta: 'Banco Zulu' },
        { fecha: '2026-02-29', tipo: 'programa', monto: 100, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta' },
      ],
      opciones: { hoy: '2026-12-20', hasta: '2027-01-31', moneda: 'USD' },
    },
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 300, comprometido: 0, libre: 300, estado: 'cubierta',
          compromisos: [], entradasProgramadas: [],
        },
      ],
      totales: { saldo: 300, comprometido: 0, libre: 300 },
      faltas: [{ dato: 'fecha', linea: 1 }, { dato: 'fecha', linea: 2 }],
      conteos: { lineasLibro: 3, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'l-direccion-gritada-y-ausente',
    modulo: 'liquidez',
    familia: 'dictado_sucio',
    descripcion: 'La direccion gritada en mayusculas se lee y compromete; el programa sin direccion sale por su falta.',
    entrada: {
      libro: [
        { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu' },
        { fecha: '2026-12-26', tipo: 'programa', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'SALIDA PROGRAMADA: LA RENTA' },
        { fecha: '2026-12-27', tipo: 'programa', monto: 150, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Pago' },
      ],
      opciones: OPS_L,
    },
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 1000, comprometido: 200, libre: 800, estado: 'cubierta',
          compromisos: [{ linea: 1, fecha: '2026-12-26', monto: 200, vencido: false }],
          entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1000, comprometido: 200, libre: 800 },
      faltas: [{ dato: 'direccion', linea: 2 }],
      conteos: { lineasLibro: 3, enSaldo: 1, programasEnVentana: 1, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'l-programa-cifra-al-reves',
    modulo: 'liquidez',
    familia: 'cifras_al_reves',
    descripcion: 'Un programa con el monto en negativo compromete su valor: el sentido lo da su direccion, no el signo.',
    entrada: {
      libro: [
        { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu' },
        { fecha: '2026-12-26', tipo: 'programa', monto: -200, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salida programada: la renta' },
      ],
      opciones: OPS_L,
    },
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
    id: 'l-mover-a-cuenta-nueva',
    modulo: 'liquidez',
    familia: 'cuenta_ausente',
    descripcion: 'Un traspaso a una cuenta que no existia la crea con lo que le llega, y el total de la persona no se mueve.',
    entrada: {
      libro: [
        { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu' },
        { fecha: '2026-12-10', tipo: 'mover', monto: 300, moneda: 'USD', cuenta: 'Banco Zulu', hacia: 'Cuenta Nueva' },
      ],
      opciones: OPS_L,
    },
    esperado: {
      porCuenta: [
        {
          cuenta: 'Banco Zulu', moneda: 'USD', saldo: 700, comprometido: 0, libre: 700, estado: 'cubierta',
          compromisos: [], entradasProgramadas: [],
        },
        {
          cuenta: 'Cuenta Nueva', moneda: 'USD', saldo: 300, comprometido: 0, libre: 300, estado: 'cubierta',
          compromisos: [], entradasProgramadas: [],
        },
      ],
      totales: { saldo: 1000, comprometido: 0, libre: 1000 },
      faltas: [],
      conteos: { lineasLibro: 2, enSaldo: 2, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
  {
    id: 'l-tasa-en-cero',
    modulo: 'liquidez',
    familia: 'tasa_trampa',
    descripcion: 'Una tasa dada en cero no es una tasa: la cuenta queda fuera entera, con su falta, y nada se mezcla a medias.',
    entrada: {
      libro: [
        { fecha: '2026-12-01', tipo: 'ingreso', monto: 8000, moneda: 'NIO', cuenta: 'Banco Zulu' },
      ],
      opciones: { hoy: '2026-12-20', hasta: '2026-12-31', moneda: 'USD', tasas: [{ de: 'NIO', a: 'USD', tasa: 0 }] },
    },
    esperado: {
      porCuenta: [],
      totales: { saldo: 0, comprometido: 0, libre: 0 },
      faltas: [{ dato: 'tasa', cuenta: 'Banco Zulu' }],
      conteos: { lineasLibro: 1, enSaldo: 1, programasEnVentana: 0, programasFueraDeVentana: 0, futurasNoPrograma: 0 },
    },
  },
];
