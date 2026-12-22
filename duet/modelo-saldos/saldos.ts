import type {
  Falta,
  LineaLibro,
  PosicionSaldo,
  ResultadoSaldos,
} from './tipos.ts';

/**
 * El lector del modelo propuesto del saldo declarado: un modelo
 * ejecutable en papel, no la pieza de la app. Lee las lineas de
 * tipo 'saldo' como lecturas que anclan su cuenta, con la ley de
 * signos de la casa para los movimientos. Una lectura no es un
 * movimiento: no suma por su via; reemplaza lo anterior a su dia
 * y de su dia en adelante el saldo se sigue contando.
 *
 * Cercas: la lectura futura no entra y no es falta; la fecha con
 * forma y no real y el monto no finito salen por su falta; la
 * duplicada del mismo dia, cuenta y moneda vale la primera y la
 * segunda se nombra; la cuenta es su identidad normalizada, la
 * forma de la cerca 13 de la casa. No lee el reloj, no muta su
 * entrada y la misma entrada da la misma salida.
 */

const SUMAN_DIRECTO = new Set(['ingreso', 'ahorro', 'venta', 'remesa_recibida']);
const RESTAN_DIRECTO = new Set(['gasto', 'abono', 'remesa_enviada']);
const POR_DIRECCION = new Set(['prestamo', 'préstamo', 'remesa']);
const POR_LADOS = new Set(['mover', 'transferencia']);

function identidadCuenta(nombre: string): string {
  return nombre.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function clavePosicion(identidad: string, moneda: string): string {
  return identidad + String.fromCharCode(0) + moneda;
}

function conForma(fecha: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha);
}

function esReal(fecha: string): boolean {
  if (!conForma(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const diasMes = [31, (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= diasMes[mes - 1];
}

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** El efecto con signo de una linea de movimiento sobre una cuenta, o 0 si no la toca. */
function efectoEnCuenta(linea: LineaLibro, identidad: string): number {
  const monto = Math.abs(linea.monto);
  if (POR_LADOS.has(linea.tipo)) {
    let efecto = 0;
    if (linea.cuenta !== undefined && identidadCuenta(linea.cuenta) === identidad) efecto -= monto;
    if (linea.hacia !== undefined && identidadCuenta(linea.hacia) === identidad) efecto += monto;
    return efecto;
  }
  if (linea.cuenta === undefined || identidadCuenta(linea.cuenta) !== identidad) return 0;
  if (SUMAN_DIRECTO.has(linea.tipo)) return monto;
  if (RESTAN_DIRECTO.has(linea.tipo)) return -monto;
  if (POR_DIRECCION.has(linea.tipo)) return linea.direccion === 'enviado' ? -monto : monto;
  return 0;
}

interface Lectura {
  readonly fecha: string;
  readonly monto: number;
}

export function leerSaldos(libro: readonly LineaLibro[], opciones: { hoy: string }): ResultadoSaldos {
  const hoy = opciones.hoy;
  const faltas: Falta[] = [];
  const nombres = new Map<string, string>();
  const lecturas = new Map<string, { moneda: string; identidad: string; lista: Lectura[] }>();
  const diasOcupados = new Set<string>();

  // El nombre que se muestra es el de la primera escritura de la
  // identidad en el libro entero, venga de un movimiento o de una
  // lectura, recortado en sus extremos.
  for (const linea of libro) {
    for (const nombre of [linea.cuenta, linea.hacia]) {
      if (nombre === undefined || nombre.trim() === '') continue;
      const identidad = identidadCuenta(nombre);
      if (!nombres.has(identidad)) nombres.set(identidad, nombre.trim());
    }
  }

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'saldo') return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice, detalle: `La lectura de la linea ${indice} no nombra su cuenta y no ancla ninguna.` });
      return;
    }
    const identidad = identidadCuenta(linea.cuenta);
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha de la lectura de la linea ${indice} no es un dia real y la lectura no entro.` });
      }
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) {
      faltas.push({ dato: 'monto', linea: indice, detalle: `El saldo de la lectura de la linea ${indice} no es una cifra y la lectura no entro.` });
      return;
    }
    const clave = clavePosicion(identidad, linea.moneda);
    const claveDia = clave + String.fromCharCode(0) + linea.fecha;
    if (diasOcupados.has(claveDia)) {
      faltas.push({ dato: 'saldo_duplicado', linea: indice, detalle: `Ya hay una lectura de ese dia para esa cuenta y esa moneda; vale la primera y esta no entro.` });
      return;
    }
    diasOcupados.add(claveDia);
    if (!lecturas.has(clave)) lecturas.set(clave, { moneda: linea.moneda, identidad, lista: [] });
    lecturas.get(clave)!.lista.push({ fecha: linea.fecha, monto: linea.monto });
  });

  const saldos: PosicionSaldo[] = [];
  let lecturasAplicadas = 0;
  for (const [clave, entrada] of lecturas) {
    void clave;
    const ordenadas = [...entrada.lista].sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
    const vigente = ordenadas[ordenadas.length - 1];
    lecturasAplicadas += ordenadas.length;
    let hastaLectura = 0;
    let despues = 0;
    for (const linea of libro) {
      if (linea.tipo === 'saldo') continue;
      if (!esReal(linea.fecha) || linea.fecha > hoy) continue;
      if (linea.moneda !== entrada.moneda) continue;
      if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) continue;
      const efecto = efectoEnCuenta(linea, entrada.identidad);
      if (efecto === 0) continue;
      if (linea.fecha <= vigente.fecha) hastaLectura += efecto;
      else despues += efecto;
    }
    saldos.push({
      cuenta: nombres.get(entrada.identidad)!,
      moneda: entrada.moneda,
      declarado: vigente.monto,
      fechaLectura: vigente.fecha,
      diferenciaEnLectura: redondear2(hastaLectura - vigente.monto),
      saldo: redondear2(vigente.monto + despues),
      lecturas: ordenadas.length,
    });
  }
  saldos.sort((a, b) => {
    if (a.cuenta !== b.cuenta) return a.cuenta < b.cuenta ? -1 : 1;
    return a.moneda < b.moneda ? -1 : a.moneda > b.moneda ? 1 : 0;
  });

  return {
    saldos,
    faltas,
    conteos: { lineasLibro: libro.length, posiciones: saldos.length, lecturasAplicadas },
  };
}
