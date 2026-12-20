import type {
  CasoBanco,
  Compromiso,
  CuentaLiquidez,
  EntradaProgramada,
  FaltaBanco,
  LineaBanco,
  OpcionesBanco,
  ResultadoLiquidez,
  Tasa,
} from './tipos.ts';

/**
 * La cuenta de referencia del banco: recomputa cada caso desde la
 * especificacion, sin leer el esperado, para comprobar que las cifras
 * fijadas a mano en banco.ts son las que la especificacion manda.
 * No es el modulo futuro: su unico oficio es que el banco no se
 * contradiga a si mismo.
 */

function codigoMoneda(moneda: string): string {
  return String(moneda ?? '').trim().toUpperCase();
}

function normalizarTexto(texto: string): string {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function normalizarTipo(tipo: string): string {
  return normalizarTexto(tipo).replace(/[\s-]+/g, '_').replace(/^_+|_+$/g, '');
}

/**
 * La identidad de una cuenta (ESPECIFICACION, cerca 13; v1.2, fallo
 * firmado del banco adverso): su nombre recortado, con los espacios
 * internos corridos colapsados a uno solo, sin acentos y en minusculas.
 * Dos escrituras con la misma identidad son la misma cuenta.
 */
function identidadCuenta(cuenta: string | undefined): string {
  return normalizarTexto(String(cuenta ?? '').trim().replace(/\s+/g, ' '));
}

function clavePosicion(cuenta: string | undefined, moneda: string): string {
  return identidadCuenta(cuenta) + String.fromCharCode(0) + codigoMoneda(moneda);
}

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Una fecha con la forma AAAA-MM-DD que ademas existe en el calendario (cerca 11). */
/**
 * El ajuste al mes corto de la fecha de un programa (cerca 15): si la
 * fecha tiene la forma y su dia pasa del ultimo dia de su mes sin
 * pasar de 31, se desplaza a ese ultimo dia; en cualquier otro caso
 * queda como esta escrita.
 */
function ajustarAlMesCorto(fecha: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return fecha;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return fecha;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const ultimo = dias[mes - 1];
  if (dia <= ultimo) return fecha;
  return `${fecha.slice(0, 8)}${String(ultimo).padStart(2, '0')}`;
}

function esFechaReal(fecha: string): boolean {
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

function buscarTasa(tasas: readonly Tasa[] | undefined, de: string, a: string): number | null {
  const desde = codigoMoneda(de);
  const hacia = codigoMoneda(a);
  for (const t of tasas ?? []) {
    if (codigoMoneda(t.de) === desde && codigoMoneda(t.a) === hacia && Number.isFinite(t.tasa) && t.tasa > 0) {
      return t.tasa;
    }
  }
  return null;
}

/**
 * La ley de signos de saldo de la casa (la de los modulos hermanos):
 * suman ingreso, ahorro, venta y remesa recibida; restan gasto, abono y
 * remesa enviada; prestamo, remesa y mover firman por direccion leida de
 * la propia linea; deuda y compra a credito no son saldo de una cuenta
 * de dinero. Las palabras de direccion son las de la casa.
 */
const SIGNO_FIJO: Readonly<Record<string, 1 | -1>> = {
  ingreso: 1,
  ahorro: 1,
  venta: 1,
  remesa_recibida: 1,
  gasto: -1,
  abono: -1,
  remesa_enviada: -1,
};

const FUERA_DEL_SALDO = new Set(['deuda', 'compra_credito', 'compra_a_credito']);

const DIRECCION: Readonly<Record<string, { entra: RegExp; sale: RegExp }>> = {
  prestamo: {
    entra: /\b(me prestaron|nos prestaron|me presto|nos presto|recibi (un |el )?prestamo|prestamo recibido|pedi prestado|i borrowed|we borrowed|a loan i took|loan i took|i took (out )?a loan|took out a loan|loan received)\b/,
    sale: /\b(preste|prestamo dado|di (un |el )?prestamo|di prestado|i lent|we lent|lent to|i loaned|loaned to|loan given|gave a loan)\b/,
  },
  remesa: {
    entra: /\b(recibida|recibido|recibi|me enviaron|nos enviaron|me mandaron|nos mandaron|me envio|me mando|me llego|received|sent me|sent us|i got|we got|incoming)\b/,
    sale: /\b(enviada|enviado|envie|enviamos|mandada|mandado|mande|mandamos|i sent|we sent|sent to|outgoing)\b/,
  },
  mover: {
    entra: /\b(entrada|recibi|me pasaron|llego de|entro de|received|moved in|transfer in|incoming)\b/,
    sale: /\b(salida|envie|mande|pase a|movi a|transferi a|i sent|sent to|moved to|transfer out|outgoing)\b/,
  },
};

function direccionDeLinea(linea: LineaBanco, familia: string): 1 | -1 | null {
  const tabla = DIRECCION[familia];
  if (!tabla) return null;
  const texto = normalizarTexto(`${linea.tipo.replace(/_/g, ' ')} ${linea.nota ?? ''}`);
  const entra = tabla.entra.test(texto);
  const sale = tabla.sale.test(texto);
  if (entra === sale) return null;
  return entra ? 1 : -1;
}

interface Posicion {
  clave: string;
  cuenta: string;
  moneda: string;
  saldoNativo: number;
  saldo: number;
  compromisos: Compromiso[];
  entradas: EntradaProgramada[];
  excluida: boolean;
}

export function calcularLiquidez(
  libro: readonly LineaBanco[],
  opciones: OpcionesBanco,
): ResultadoLiquidez {
  const reporte = codigoMoneda(opciones.moneda);
  const faltas: FaltaBanco[] = [];
  const posiciones = new Map<string, Posicion>();
  let enSaldo = 0;
  let programasEnVentana = 0;
  let programasFueraDeVentana = 0;
  let futurasNoPrograma = 0;

  const posicionDe = (cuentaCruda: string | undefined, moneda: string): Posicion => {
    const cuenta = String(cuentaCruda ?? '').trim();
    const clave = clavePosicion(cuentaCruda, moneda);
    let p = posiciones.get(clave);
    if (!p) {
      p = {
        clave,
        cuenta,
        moneda: codigoMoneda(moneda),
        saldoNativo: 0,
        saldo: 0,
        compromisos: [],
        entradas: [],
        excluida: false,
      };
      posiciones.set(clave, p);
    }
    return p;
  };

  // Primera pasada: saldos a hoy, por cuenta y moneda.
  const saldosNativos = new Map<string, number>();
  libro.forEach((linea, indice) => {
    const fecha = String(linea.fecha ?? '').slice(0, 10);
    const tipo = normalizarTipo(linea.tipo);
    if (tipo === 'programa') return;
    if (/^\d{4}-\d{2}-\d{2}$/.test(fecha) && !esFechaReal(fecha)) {
      faltas.push({
        dato: 'fecha',
        linea: indice,
        detalle: `La fecha ${fecha} de la linea ${indice} no es una fecha real del calendario; la linea no entro.`,
      });
      return;
    }
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) {
      faltas.push({
        dato: 'monto',
        linea: indice,
        detalle: `El monto de la linea ${indice} no es un numero finito; la linea no entro.`,
      });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha > opciones.hoy) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(fecha) && fecha > opciones.hoy) futurasNoPrograma++;
      return;
    }
    if (FUERA_DEL_SALDO.has(tipo)) return;
    const esMover = (tipo === 'mover' || tipo === 'transferencia') && String(linea.hacia ?? '').trim() !== '';
    if (esMover) {
      const claveOrigen = clavePosicion(linea.cuenta, linea.moneda);
      const claveDestino = clavePosicion(linea.hacia, linea.moneda);
      saldosNativos.set(claveOrigen, (saldosNativos.get(claveOrigen) ?? 0) - Math.abs(linea.monto));
      saldosNativos.set(claveDestino, (saldosNativos.get(claveDestino) ?? 0) + Math.abs(linea.monto));
      posicionDe(linea.cuenta, linea.moneda);
      posicionDe(linea.hacia, linea.moneda);
      enSaldo++;
      return;
    }
    let signo: 1 | -1 | null;
    if (tipo in SIGNO_FIJO) signo = SIGNO_FIJO[tipo];
    else if (tipo === 'remesa' || tipo === 'prestamo') signo = direccionDeLinea(linea, tipo);
    else if (tipo === 'mover' || tipo === 'transferencia') signo = direccionDeLinea(linea, 'mover');
    else signo = null;
    if (signo === null) return;
    const clave = clavePosicion(linea.cuenta, linea.moneda);
    saldosNativos.set(clave, (saldosNativos.get(clave) ?? 0) + signo * Math.abs(linea.monto));
    posicionDe(linea.cuenta, linea.moneda);
    enSaldo++;
  });

  // Conversion de saldos a la moneda de reporte.
  for (const p of posiciones.values()) {
    p.saldoNativo = saldosNativos.get(p.clave) ?? 0;
    if (p.moneda === reporte) {
      p.saldo = p.saldoNativo;
    } else {
      const tasa = buscarTasa(opciones.tasas, p.moneda, reporte);
      if (tasa === null) {
        p.excluida = true;
        faltas.push({
          dato: 'tasa',
          cuenta: p.cuenta,
          detalle: `Falta la tasa de ${p.moneda} a ${reporte} para el saldo de ${p.cuenta}; la cuenta no entro.`,
        });
      } else {
        p.saldo = p.saldoNativo * tasa;
      }
    }
  }

  const convertirMonto = (linea: LineaBanco, indice: number): number | null => {
    if (codigoMoneda(linea.moneda) === reporte) return Math.abs(linea.monto);
    const propia = buscarTasa(linea.tasas, linea.moneda, reporte);
    if (propia !== null) return Math.abs(linea.monto) * propia;
    const dada = buscarTasa(opciones.tasas, linea.moneda, reporte);
    if (dada !== null) return Math.abs(linea.monto) * dada;
    faltas.push({
      dato: 'tasa',
      linea: indice,
      detalle: `Falta la tasa de ${codigoMoneda(linea.moneda)} a ${reporte} para la linea ${indice}; no entro.`,
    });
    return null;
  };

  // Segunda pasada: programas.
  libro.forEach((linea, indice) => {
    if (normalizarTipo(linea.tipo) !== 'programa') return;
    let fecha = String(linea.fecha ?? '').slice(0, 10);
    let ajustada = false;
    if (/^\d{4}-\d{2}-\d{2}$/.test(fecha) && !esFechaReal(fecha)) {
      // La cerca 15: la fecha del programa que cae en un mes corto se
      // ajusta a su ultimo dia antes de juzgarla; la que no se puede
      // ajustar sigue saliendo por su falta fecha.
      const desplazada = ajustarAlMesCorto(fecha);
      if (desplazada !== fecha) {
        fecha = desplazada;
        ajustada = true;
      } else {
        faltas.push({
          dato: 'fecha',
          linea: indice,
          detalle: `La fecha ${fecha} del programa de la linea ${indice} no es una fecha real del calendario; no entro.`,
        });
        return;
      }
    }
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) {
      faltas.push({
        dato: 'monto',
        linea: indice,
        detalle: `El monto del programa de la linea ${indice} no es un numero finito; no entro.`,
      });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha > opciones.hasta) {
      programasFueraDeVentana++;
      return;
    }
    const cuenta = String(linea.cuenta ?? '').trim();
    if (cuenta === '') {
      faltas.push({
        dato: 'cuenta',
        linea: indice,
        detalle: `El programa de la linea ${indice} no nombra su cuenta; no se cargo a nadie.`,
      });
      return;
    }
    const clave = clavePosicion(cuenta, linea.moneda);
    const existente = posiciones.get(clave);
    if (existente?.excluida) return;
    const direccion = direccionDeLinea(linea, 'mover');
    if (direccion === null) {
      faltas.push({
        dato: 'direccion',
        linea: indice,
        detalle: `El programa de la linea ${indice} no dice si entra o sale; no entro.`,
      });
      return;
    }
    const monto = convertirMonto(linea, indice);
    if (monto === null) return;
    // La posicion se crea solo cuando el programa entra de verdad: un
    // programa que sale por una falta no deja una posicion vacia detras.
    const posicion = existente ?? posicionDe(cuenta, linea.moneda);
    if (direccion === 1) {
      posicion.entradas.push({ linea: indice, fecha, monto: redondear2(monto) });
    } else {
      posicion.compromisos.push({
        linea: indice,
        fecha,
        monto: redondear2(monto),
        // La cerca 15: el compromiso de fecha ajustada que ya paso, o
        // que pasa hoy, sale por vencido; el de fecha escrita sigue la
        // regla de siempre, vencido solo si su fecha es anterior a hoy.
        vencido: ajustada ? fecha <= opciones.hoy : fecha < opciones.hoy,
      });
      programasEnVentana++;
    }
  });

  const porCuenta: CuentaLiquidez[] = [];
  let totalSaldo = 0;
  let totalComprometido = 0;
  for (const p of posiciones.values()) {
    if (p.excluida) continue;
    const comprometido = p.compromisos.reduce((s, c) => s + c.monto, 0);
    const saldo = redondear2(p.saldo);
    const comprometidoR = redondear2(comprometido);
    porCuenta.push({
      cuenta: p.cuenta,
      moneda: p.moneda,
      saldo,
      comprometido: comprometidoR,
      libre: redondear2(saldo - comprometidoR),
      estado: saldo - comprometidoR < 0 ? 'descubierta' : 'cubierta',
      compromisos: [...p.compromisos].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0)),
      entradasProgramadas: [...p.entradas].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0)),
    });
    totalSaldo += saldo;
    totalComprometido += comprometidoR;
  }

  return {
    porCuenta,
    totales: {
      saldo: redondear2(totalSaldo),
      comprometido: redondear2(totalComprometido),
      libre: redondear2(totalSaldo - totalComprometido),
    },
    faltas,
    conteos: {
      lineasLibro: libro.length,
      enSaldo,
      programasEnVentana,
      programasFueraDeVentana,
      futurasNoPrograma,
    },
  };
}

/** Compara la cuenta de referencia contra el esperado fijado a mano, campo por campo. */
export function verificarCaso(caso: CasoBanco): readonly string[] {
  const obtenido = calcularLiquidez(caso.libro, caso.opciones);
  const fallos: string[] = [];
  const igual = (campo: string, a: unknown, b: unknown) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      fallos.push(`${campo}: esperado ${JSON.stringify(b)}, obtenido ${JSON.stringify(a)}`);
    }
  };
  igual('porCuenta', obtenido.porCuenta, caso.esperado.porCuenta);
  igual('totales', obtenido.totales, caso.esperado.totales);
  igual('conteos', obtenido.conteos, caso.esperado.conteos);
  const faltasObtenidas = obtenido.faltas.map((f) => ({ dato: f.dato, linea: f.linea ?? null, cuenta: f.cuenta ?? null }));
  const faltasEsperadas = caso.esperado.faltas.map((f) => ({ dato: f.dato, linea: f.linea ?? null, cuenta: f.cuenta ?? null }));
  igual('faltas', faltasObtenidas, faltasEsperadas);
  return fallos;
}

export function verificarBanco(casos: readonly CasoBanco[]): { caso: string; fallos: readonly string[] }[] {
  return casos
    .map((caso) => ({ caso: caso.id, fallos: verificarCaso(caso) }))
    .filter((r) => r.fallos.length > 0);
}
