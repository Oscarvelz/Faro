import {
  avanzarMeses,
  diaSemanaNumero,
  esFechaIsoValida,
  fechaEnMesIso,
  partesIso,
  sumarDiasIso,
} from './fecha.ts';
import {
  claveNormalizada,
  monedaNormalizada,
  montoEstaRoto,
  normalizarTipo,
  textoObservado,
} from './normalizar.ts';
import type {
  DiaSemanaPrograma,
  Hallazgo,
  LineaLibro,
  ProgramaRecurrenteEntrada,
  RitmoProgramaRecurrente,
} from './tipos.ts';
import { TIPOS_MOVIMIENTO } from './tipos.ts';

const MOVIMIENTOS = new Set(TIPOS_MOVIMIENTO);
const GRACIA_DIAS = 10;
const TOPE_HALLAZGOS_POR_PROGRAMA = 24;
const TOPE_PERIODOS = 20000;

const DIA_SEMANA: Readonly<Record<DiaSemanaPrograma, number>> = {
  domingo: 0,
  lunes: 1,
  martes: 2,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
};

type HechoCandidato = {
  indice: number;
  fecha: string;
  monto: number;
  moneda: string;
  cuentaClave: string;
  notaClave: string;
};

type SerieDebida = {
  primera: string;
  siguiente: (actual: string, paso: number) => string;
};

function cadaEnteroPositivo(cada: unknown): cada is number {
  return typeof cada === 'number' && Number.isInteger(cada) && cada >= 1;
}

function montosCasan(a: number, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= 0.01 + 1e-9;
}

function compararFechaIndice(
  a: { fecha: string; indice: number },
  b: { fecha: string; indice: number },
): number {
  if (a.fecha !== b.fecha) return a.fecha < b.fecha ? -1 : 1;
  return a.indice - b.indice;
}

function recolectarHechos(lineas: readonly LineaLibro[]): HechoCandidato[] {
  const out: HechoCandidato[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    if (!MOVIMIENTOS.has(normalizarTipo(linea.tipo))) continue;
    if (!esFechaIsoValida(linea.fecha)) continue;
    if (montoEstaRoto(linea.monto)) continue;
    out.push({
      indice: i,
      fecha: linea.fecha,
      monto: linea.monto,
      moneda: monedaNormalizada(linea.moneda),
      cuentaClave: claveNormalizada(linea.cuenta),
      notaClave: claveNormalizada(linea.nota),
    });
  }
  return out;
}

function identidadCoincide(sujetoClave: string, hecho: HechoCandidato): boolean {
  if (sujetoClave === '') return false;
  if (hecho.cuentaClave === sujetoClave) return true;
  return hecho.notaClave.includes(sujetoClave);
}

function hechoElegible(
  fechaDebida: string,
  siguienteDebida: string | null,
  moneda: string,
  cantidad: number,
  sujetoClave: string,
  hecho: HechoCandidato,
): boolean {
  if (hecho.fecha < fechaDebida) return false;
  const limite = sumarDiasIso(fechaDebida, GRACIA_DIAS);
  if (hecho.fecha > limite) return false;
  if (siguienteDebida !== null && !(hecho.fecha < siguienteDebida)) return false;
  if (hecho.moneda !== moneda) return false;
  if (!montosCasan(hecho.monto, cantidad)) return false;
  return identidadCoincide(sujetoClave, hecho);
}

function ritmoValido(ritmo: RitmoProgramaRecurrente | undefined): ritmo is RitmoProgramaRecurrente {
  if (!ritmo || typeof ritmo !== 'object') return false;
  if (
    ritmo.unidad !== 'dia' &&
    ritmo.unidad !== 'semana' &&
    ritmo.unidad !== 'mes' &&
    ritmo.unidad !== 'anio'
  ) {
    return false;
  }
  return cadaEnteroPositivo(ritmo.cada);
}

function avanzarPorRitmo(fecha: string, ritmo: RitmoProgramaRecurrente, diaAncla: number): string {
  const p = partesIso(fecha);
  if (!p) return fecha;
  if (ritmo.unidad === 'dia') return sumarDiasIso(fecha, ritmo.cada);
  if (ritmo.unidad === 'semana') return sumarDiasIso(fecha, ritmo.cada * 7);
  if (ritmo.unidad === 'mes') {
    const next = avanzarMeses(p.anio, p.mes, ritmo.cada);
    return fechaEnMesIso(next.anio, next.mes, diaAncla);
  }
  return fechaEnMesIso(p.anio + ritmo.cada, p.mes, diaAncla);
}

function primeraDiaMes(desde: string, diaAncla: number, unidad: 'mes' | 'anio'): string | null {
  const p = partesIso(desde);
  if (!p) return null;
  if (unidad === 'anio') {
    const este = fechaEnMesIso(p.anio, p.mes, diaAncla);
    if (este >= desde) return este;
    return fechaEnMesIso(p.anio + 1, p.mes, diaAncla);
  }
  const este = fechaEnMesIso(p.anio, p.mes, diaAncla);
  if (este >= desde) return este;
  const next = avanzarMeses(p.anio, p.mes, 1);
  return fechaEnMesIso(next.anio, next.mes, diaAncla);
}

function primeraDiaSemana(desde: string, dia: DiaSemanaPrograma): string | null {
  const objetivo = DIA_SEMANA[dia];
  if (objetivo === undefined) return null;
  const actual = diaSemanaNumero(desde);
  if (actual < 0) return null;
  const delta = (objetivo - actual + 7) % 7;
  return sumarDiasIso(desde, delta);
}

function serieDe(programa: ProgramaRecurrenteEntrada): SerieDebida | null {
  if (!ritmoValido(programa.ritmo)) return null;
  const ancla = programa.ancla;
  if (ancla === null || ancla === undefined) return null;

  if (ancla.tipo === 'fecha_inicio') {
    if (!esFechaIsoValida(ancla.fecha)) return null;
    const partes = partesIso(ancla.fecha);
    if (!partes) return null;
    if (programa.desde !== undefined && !esFechaIsoValida(programa.desde)) return null;
    const diaAncla = partes.dia;
    const ritmo = programa.ritmo;
    return {
      primera: ancla.fecha,
      siguiente: (actual) => avanzarPorRitmo(actual, ritmo, diaAncla),
    };
  }

  if (ancla.tipo === 'dia_mes') {
    if (programa.ritmo.unidad !== 'mes' && programa.ritmo.unidad !== 'anio') return null;
    if (!Number.isInteger(ancla.dia) || ancla.dia < 1 || ancla.dia > 31) return null;
    if (!esFechaIsoValida(programa.desde)) return null;
    const primera = primeraDiaMes(programa.desde, ancla.dia, programa.ritmo.unidad);
    if (!primera) return null;
    const ritmo = programa.ritmo;
    const diaAncla = ancla.dia;
    return {
      primera,
      siguiente: (actual) => avanzarPorRitmo(actual, ritmo, diaAncla),
    };
  }

  if (ancla.tipo === 'dia_semana') {
    if (programa.ritmo.unidad !== 'semana') return null;
    if (!esFechaIsoValida(programa.desde)) return null;
    const primera = primeraDiaSemana(programa.desde, ancla.dia);
    if (!primera) return null;
    const ritmo = programa.ritmo;
    return {
      primera,
      siguiente: (actual) => sumarDiasIso(actual, ritmo.cada * 7),
    };
  }

  return null;
}

function detalleSinHecho(
  sujeto: string,
  fechaDebida: string,
  cantidad: number,
  moneda: string,
): string {
  const monedaTxt = moneda === '' ? '«»' : moneda;
  return `Programa recurrente ${textoObservado(sujeto)}: período con fecha debida ${fechaDebida} sin línea registrada por ${cantidad} ${monedaTxt} (gracia de 10 días vencida).`;
}

function hallazgosDePrograma(
  programa: ProgramaRecurrenteEntrada,
  hechos: readonly HechoCandidato[],
  hoy: string,
): Hallazgo[] {
  if (!programa || typeof programa !== 'object') return [];
  if (montoEstaRoto(programa.cantidad)) return [];
  const serie = serieDe(programa);
  if (!serie) return [];

  const sujeto = typeof programa.sujeto === 'string' ? programa.sujeto : '';
  const sujetoClave = claveNormalizada(sujeto);
  const moneda = monedaNormalizada(programa.moneda);
  const desdeFiltro =
    programa.ancla &&
    programa.ancla.tipo === 'fecha_inicio' &&
    programa.desde !== undefined &&
    esFechaIsoValida(programa.desde) &&
    programa.desde > programa.ancla.fecha
      ? programa.desde
      : null;

  const usados = new Set<number>();
  const hallazgos: Hallazgo[] = [];
  let fecha = serie.primera;
  let pasos = 0;

  while (fecha <= hoy && pasos < TOPE_PERIODOS) {
    pasos += 1;
    const siguiente = serie.siguiente(fecha, pasos);
    const siguienteDebida = siguiente > fecha ? siguiente : null;
    const cobra = desdeFiltro === null || fecha >= desdeFiltro;
    if (cobra) {
      let pareja: HechoCandidato | undefined;
      for (const hecho of hechos) {
        if (usados.has(hecho.indice)) continue;
        if (!hechoElegible(fecha, siguienteDebida, moneda, programa.cantidad, sujetoClave, hecho)) {
          continue;
        }
        pareja = hecho;
        break;
      }
      if (pareja) {
        usados.add(pareja.indice);
      } else {
        const vence = sumarDiasIso(fecha, GRACIA_DIAS);
        if (hoy > vence && hallazgos.length < TOPE_HALLAZGOS_POR_PROGRAMA) {
          hallazgos.push({
            clase: 'programa_recurrente_sin_hecho',
            severidad: 'sospecha',
            lineas: [],
            detalle: detalleSinHecho(sujeto, fecha, programa.cantidad, moneda),
          });
        }
      }
    }
    if (siguienteDebida === null) break;
    fecha = siguienteDebida;
  }

  return hallazgos;
}

/**
 * Clase 15: programa recurrente con fecha debida computable, gracia de 10 días
 * vencida (`hoy > fechaDebida + 10`) y sin hecho 1 a 1 en
 * `[fechaDebida, mínimo(fechaDebida+10, siguienteDebida))`.
 * Sin `hoy` válido no emite. Sin ancla computable no cobra.
 */
export function hallazgosProgramaRecurrenteSinHecho(
  lineas: readonly LineaLibro[],
  programas: readonly ProgramaRecurrenteEntrada[] | undefined,
  hoy: string,
): Hallazgo[] {
  if (!esFechaIsoValida(hoy)) return [];
  if (!programas || programas.length === 0) return [];
  const hechos = recolectarHechos(lineas).slice().sort(compararFechaIndice);
  const hallazgos: Hallazgo[] = [];
  for (const programa of programas) {
    hallazgos.push(...hallazgosDePrograma(programa, hechos, hoy));
  }
  return hallazgos;
}

export { TOPE_HALLAZGOS_POR_PROGRAMA };
