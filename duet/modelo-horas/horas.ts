import type {
  Falta,
  LineaLibro,
  ResultadoHoras,
  TrabajoHoras,
} from './tipos.ts';

/**
 * El lector del modelo propuesto del registro de horas: un modelo
 * ejecutable en papel, no la pieza de la app. Lee las lineas de
 * tipo 'horas' como asientos de un trabajo y los junta con el
 * ingreso de ese trabajo en la misma ventana, por la ley de
 * signos de la casa sin el ahorro, que no es paga de un trabajo.
 *
 * El ingreso por hora sale solo cuando la ventana trae los dos
 * numeros en una sola moneda: sin ingreso, con dos monedas o sin
 * horas, sale en nulo y no se inventa. Los asientos del mismo dia
 * se suman: son dos ratos, no un duplicado. No lee el reloj, no
 * muta su entrada y la misma entrada da la misma salida.
 */

const INGRESO_DIRECTO = new Set(['ingreso', 'venta', 'remesa_recibida']);
const POR_DIRECCION = new Set(['prestamo', 'préstamo', 'remesa']);

function identidadCuenta(nombre: string): string {
  return nombre.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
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

export function leerHoras(
  libro: readonly LineaLibro[],
  opciones: { hoy: string; desde: string; hasta: string },
): ResultadoHoras {
  const { hoy, desde, hasta } = opciones;
  const faltas: Falta[] = [];
  const nombres = new Map<string, string>();
  for (const linea of libro) {
    for (const nombre of [linea.cuenta, linea.hacia]) {
      if (nombre === undefined || nombre.trim() === '') continue;
      const identidad = identidadCuenta(nombre);
      if (!nombres.has(identidad)) nombres.set(identidad, nombre.trim());
    }
  }

  const trabajos = new Map<string, { horas: number; dias: Set<string>; asientos: number }>();
  let asientosAplicados = 0;

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'horas') return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice, detalle: `El asiento de la linea ${indice} no nombra su trabajo y no entro en el registro.` });
      return;
    }
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha del asiento de la linea ${indice} no es un dia real y el asiento no entro.` });
      }
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto) || linea.monto <= 0) {
      faltas.push({ dato: 'horas', linea: indice, detalle: `Las horas del asiento de la linea ${indice} no son una cifra finita y positiva y el asiento no entro.` });
      return;
    }
    if (linea.fecha < desde || linea.fecha > hasta) return;
    const identidad = identidadCuenta(linea.cuenta);
    if (!trabajos.has(identidad)) trabajos.set(identidad, { horas: 0, dias: new Set(), asientos: 0 });
    const entrada = trabajos.get(identidad)!;
    entrada.horas += linea.monto;
    entrada.dias.add(linea.fecha);
    entrada.asientos += 1;
    asientosAplicados += 1;
  });

  const porTrabajo: TrabajoHoras[] = [];
  for (const [identidad, entrada] of trabajos) {
    let ingreso = 0;
    const monedas = new Set<string>();
    for (const linea of libro) {
      if (linea.tipo === 'horas') continue;
      if (!esReal(linea.fecha) || linea.fecha > hoy) continue;
      if (linea.fecha < desde || linea.fecha > hasta) continue;
      if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) continue;
      const esIngreso = INGRESO_DIRECTO.has(linea.tipo)
        || (POR_DIRECCION.has(linea.tipo) && linea.direccion !== 'enviado');
      if (!esIngreso) continue;
      if (linea.cuenta === undefined || identidadCuenta(linea.cuenta) !== identidad) continue;
      ingreso += Math.abs(linea.monto);
      monedas.add(linea.moneda);
    }
    const horas = redondear2(entrada.horas);
    const unaMoneda = monedas.size === 1 ? [...monedas][0] : null;
    porTrabajo.push({
      cuenta: nombres.get(identidad)!,
      horas,
      dias: entrada.dias.size,
      asientos: entrada.asientos,
      moneda: unaMoneda,
      porHora: unaMoneda !== null && ingreso > 0 ? redondear2(ingreso / horas) : null,
    });
  }
  porTrabajo.sort((a, b) => (a.cuenta < b.cuenta ? -1 : a.cuenta > b.cuenta ? 1 : 0));

  return {
    porTrabajo,
    faltas,
    conteos: { lineasLibro: libro.length, trabajos: porTrabajo.length, asientosAplicados },
  };
}
