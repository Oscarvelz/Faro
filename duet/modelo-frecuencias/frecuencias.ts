import type {
  CosaFrecuencia,
  Falta,
  LineaLibro,
  ResultadoFrecuencias,
  UnidadFrecuencia,
} from './tipos.ts';

/**
 * El lector del modelo propuesto de la frecuencia declarada: un
 * modelo ejecutable en papel, no la pieza de la app. Lee el
 * patron de cada cosa que se repite (su intervalo, su unidad y
 * su ancla) y calcula sus fechas al leerse: ninguna fecha se
 * guarda por separado, para que ninguna foto pelee con la regla.
 *
 * En meses y anos el patron cae en el dia del ancla, ajustado al
 * ultimo dia del mes corto, la ley que el lector de corte de esta
 * linea ya cerro. No lee el reloj, no muta su entrada y la misma
 * entrada da la misma salida.
 */

const UNIDADES: readonly string[] = ['dias', 'semanas', 'meses', 'anos'];

function identidadCuenta(nombre: string): string {
  return nombre.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function conForma(fecha: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha);
}

function ultimoDiaDelMes(anio: number, mes: number): number {
  return [31, (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1];
}

function esReal(fecha: string): boolean {
  if (!conForma(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  return dia <= ultimoDiaDelMes(anio, mes);
}

function diasEntre(desde: string, hasta: string): number {
  const a = Date.UTC(Number(desde.slice(0, 4)), Number(desde.slice(5, 7)) - 1, Number(desde.slice(8, 10)));
  const b = Date.UTC(Number(hasta.slice(0, 4)), Number(hasta.slice(5, 7)) - 1, Number(hasta.slice(8, 10)));
  return Math.round((b - a) / 86_400_000);
}

function sumarDias(fecha: string, dias: number): string {
  const t = new Date(Date.UTC(Number(fecha.slice(0, 4)), Number(fecha.slice(5, 7)) - 1, Number(fecha.slice(8, 10))) + dias * 86_400_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

function sumarMeses(fecha: string, meses: number): string {
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  const total = (anio * 12 + (mes - 1)) + meses;
  const nuevoAnio = Math.floor(total / 12);
  const nuevoMes = (total % 12) + 1;
  const nuevoDia = Math.min(dia, ultimoDiaDelMes(nuevoAnio, nuevoMes));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${nuevoAnio}-${pad(nuevoMes)}-${pad(nuevoDia)}`;
}

/** La fecha del patron en su paso k, contando desde el ancla. */
function fechaEnPaso(ancla: string, cada: number, unidad: UnidadFrecuencia, k: number): string {
  if (unidad === 'dias') return sumarDias(ancla, k * cada);
  if (unidad === 'semanas') return sumarDias(ancla, k * cada * 7);
  if (unidad === 'meses') return sumarMeses(ancla, k * cada);
  return sumarMeses(ancla, k * cada * 12);
}

export function leerFrecuencias(
  libro: readonly LineaLibro[],
  opciones: { hoy: string; desde: string; hasta: string },
): ResultadoFrecuencias {
  const { hoy, desde, hasta } = opciones;
  const faltas: Falta[] = [];
  const nombres = new Map<string, string>();
  for (const linea of libro) {
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') continue;
    const identidad = identidadCuenta(linea.cuenta);
    if (!nombres.has(identidad)) nombres.set(identidad, linea.cuenta.trim());
  }

  const declaradas = new Set<string>();
  const frecuencias: CosaFrecuencia[] = [];
  let declaracionesAplicadas = 0;

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'programa' || linea.cada === undefined) return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice, detalle: `La declaracion de la linea ${indice} no nombra su cosa y no entro.` });
      return;
    }
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `El ancla de la declaracion de la linea ${indice} no es un dia real y la declaracion no entro.` });
      }
      return;
    }
    if (
      typeof linea.cada !== 'number' || !Number.isInteger(linea.cada) || linea.cada <= 0
      || linea.unidad === undefined || !UNIDADES.includes(linea.unidad)
    ) {
      faltas.push({ dato: 'frecuencia', linea: indice, detalle: `El intervalo o la unidad de la declaracion de la linea ${indice} no son una frecuencia valida y la declaracion no entro.` });
      return;
    }
    const identidad = identidadCuenta(linea.cuenta);
    if (declaradas.has(identidad)) {
      faltas.push({ dato: 'frecuencia_duplicada', linea: indice, detalle: `Esa cosa ya trae su frecuencia declarada; vale la primera y esta no entro.` });
      return;
    }
    declaradas.add(identidad);
    declaracionesAplicadas += 1;

    const unidad = linea.unidad as UnidadFrecuencia;
    const ocurrencias: string[] = [];
    let proxima: string | null = null;
    for (let k = 0; k < 20000; k += 1) {
      const fecha = fechaEnPaso(linea.fecha, linea.cada, unidad, k);
      if (proxima === null && fecha >= hoy) proxima = fecha;
      if (fecha >= desde && fecha <= hasta) ocurrencias.push(fecha);
      if (fecha > hasta && proxima !== null) break;
    }
    frecuencias.push({
      cuenta: nombres.get(identidad)!,
      cada: linea.cada,
      unidad,
      ocurrencias,
      proxima: proxima ?? linea.fecha,
      veces: ocurrencias.length,
    });
  });
  frecuencias.sort((a, b) => (a.cuenta < b.cuenta ? -1 : a.cuenta > b.cuenta ? 1 : 0));

  return {
    frecuencias,
    faltas,
    conteos: { lineasLibro: libro.length, cosas: frecuencias.length, declaracionesAplicadas },
  };
}
