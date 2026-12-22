import type {
  DeudaInteres,
  Falta,
  LineaLibro,
  ResultadoIntereses,
} from './tipos.ts';

/**
 * El lector del modelo propuesto del registro de intereses: un
 * modelo ejecutable en papel, no la pieza de la app. Lee las
 * lineas de tipo 'interes' como lecturas que nombran el cargo de
 * interes de una deuda en su periodo. Una lectura no es un
 * movimiento: el cargo ya vive en el saldo de la deuda por su
 * propia via, y la lectura lo nombra sin sumarlo otra vez.
 *
 * Cercas: la lectura futura no entra y no es falta; la fecha con
 * forma y no real y el monto no finito o negativo salen por su
 * falta; la duplicada del mismo dia, deuda y moneda vale la
 * primera y la segunda se nombra; la cuenta es su identidad
 * normalizada, la forma de la cerca 13 de la casa. No lee el
 * reloj, no muta su entrada y la misma entrada da la misma salida.
 */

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

export function leerIntereses(
  libro: readonly LineaLibro[],
  opciones: { hoy: string; desde: string; hasta: string },
): ResultadoIntereses {
  const { hoy, desde, hasta } = opciones;
  const faltas: Falta[] = [];
  const nombres = new Map<string, string>();
  for (const linea of libro) {
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') continue;
    const identidad = identidadCuenta(linea.cuenta);
    if (!nombres.has(identidad)) nombres.set(identidad, linea.cuenta.trim());
  }

  const posiciones = new Map<string, { identidad: string; moneda: string; lista: { fecha: string; monto: number }[] }>();
  const diasOcupados = new Set<string>();
  let lecturasAplicadas = 0;

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'interes') return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice, detalle: `La lectura de la linea ${indice} no nombra su deuda y no entro en el registro.` });
      return;
    }
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha de la lectura de la linea ${indice} no es un dia real y la lectura no entro.` });
      }
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto) || linea.monto < 0) {
      faltas.push({ dato: 'monto', linea: indice, detalle: `El monto de la lectura de la linea ${indice} no es una cifra finita y no negativa y la lectura no entro.` });
      return;
    }
    const identidad = identidadCuenta(linea.cuenta);
    const clave = clavePosicion(identidad, linea.moneda);
    const claveDia = clave + String.fromCharCode(0) + linea.fecha;
    if (diasOcupados.has(claveDia)) {
      faltas.push({ dato: 'interes_duplicado', linea: indice, detalle: `Ya hay una lectura de ese dia para esa deuda y esa moneda; vale la primera y esta no entro.` });
      return;
    }
    diasOcupados.add(claveDia);
    if (linea.fecha < desde || linea.fecha > hasta) return;
    if (!posiciones.has(clave)) posiciones.set(clave, { identidad, moneda: linea.moneda, lista: [] });
    posiciones.get(clave)!.lista.push({ fecha: linea.fecha, monto: linea.monto });
    lecturasAplicadas += 1;
  });

  const porDeuda: DeudaInteres[] = [];
  const porMoneda = new Map<string, number>();
  for (const entrada of posiciones.values()) {
    const ordenadas = [...entrada.lista].sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
    const total = redondear2(ordenadas.reduce((suma, l) => suma + l.monto, 0));
    porDeuda.push({
      cuenta: nombres.get(entrada.identidad)!,
      moneda: entrada.moneda,
      totalPeriodo: total,
      ultimoCargo: ordenadas[ordenadas.length - 1],
      lecturas: ordenadas.length,
    });
    porMoneda.set(entrada.moneda, redondear2((porMoneda.get(entrada.moneda) ?? 0) + total));
  }
  porDeuda.sort((a, b) => {
    if (a.cuenta !== b.cuenta) return a.cuenta < b.cuenta ? -1 : 1;
    return a.moneda < b.moneda ? -1 : a.moneda > b.moneda ? 1 : 0;
  });
  const totales = [...porMoneda.entries()]
    .map(([moneda, monto]) => ({ moneda, monto }))
    .sort((a, b) => (a.moneda < b.moneda ? -1 : 1));

  return {
    porDeuda,
    totales,
    faltas,
    conteos: { lineasLibro: libro.length, deudas: porDeuda.length, lecturasAplicadas },
  };
}
