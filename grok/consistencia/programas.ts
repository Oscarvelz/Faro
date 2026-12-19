import { esFechaIsoValida, sumarDiasIso } from './fecha.ts';
import {
  claveNormalizada,
  cuentaRecortada,
  monedaNormalizada,
  montosIgualesConHolgura,
  montoEstaRoto,
  normalizarTipo,
  notaRecortada,
  textoObservado,
} from './normalizar.ts';
import type { Hallazgo, LineaLibro } from './tipos.ts';
import { TIPOS_MOVIMIENTO } from './tipos.ts';

const MOVIMIENTOS = new Set(TIPOS_MOVIMIENTO);
const VENTANA_DIAS = 10;

type ProgramaCandidato = {
  indice: number;
  fecha: string;
  monto: number;
  moneda: string;
  cuentaClave: string;
  cuentaEtiqueta: string;
  notaClave: string;
  notaEtiqueta: string;
};

type HechoCandidato = {
  indice: number;
  fecha: string;
  monto: number;
  moneda: string;
  cuentaClave: string;
  notaClave: string;
};

function compararFechaIndice(
  a: { fecha: string; indice: number },
  b: { fecha: string; indice: number },
): number {
  if (a.fecha !== b.fecha) return a.fecha < b.fecha ? -1 : 1;
  return a.indice - b.indice;
}

function recolectarProgramas(lineas: readonly LineaLibro[], hoy: string): ProgramaCandidato[] {
  const out: ProgramaCandidato[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    if (normalizarTipo(linea.tipo) !== 'programa') continue;
    if (!esFechaIsoValida(linea.fecha)) continue;
    if (!(linea.fecha < hoy)) continue;
    if (montoEstaRoto(linea.monto)) continue;
    const cuentaEtiqueta = cuentaRecortada(linea.cuenta);
    const notaEtiqueta = notaRecortada(linea.nota);
    out.push({
      indice: i,
      fecha: linea.fecha,
      monto: linea.monto,
      moneda: monedaNormalizada(linea.moneda),
      cuentaClave: claveNormalizada(cuentaEtiqueta),
      cuentaEtiqueta,
      notaClave: claveNormalizada(notaEtiqueta),
      notaEtiqueta,
    });
  }
  return out;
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

function identidadCoincide(programa: ProgramaCandidato, hecho: HechoCandidato): boolean {
  if (programa.cuentaClave !== '') return hecho.cuentaClave === programa.cuentaClave;
  if (programa.notaClave !== '') return hecho.notaClave.includes(programa.notaClave);
  return false;
}

function hechoElegible(programa: ProgramaCandidato, hecho: HechoCandidato): boolean {
  if (hecho.fecha < programa.fecha) return false;
  const limite = sumarDiasIso(programa.fecha, VENTANA_DIAS);
  if (hecho.fecha > limite) return false;
  if (hecho.moneda !== programa.moneda) return false;
  if (!montosIgualesConHolgura(hecho.monto, programa.monto)) return false;
  return identidadCoincide(programa, hecho);
}

function detalleSinHecho(programa: ProgramaCandidato): string {
  const monedaTxt = programa.moneda === '' ? '«»' : textoObservado(programa.moneda);
  const cabeza = `La línea ${programa.indice} es un programa del ${textoObservado(programa.fecha)} por ${programa.monto} ${monedaTxt}`;
  if (programa.cuentaClave !== '') {
    return `${cabeza} en la cuenta ${textoObservado(programa.cuentaEtiqueta)}, sin hecho de movimiento observado en la ventana de 10 días.`;
  }
  if (programa.notaClave !== '') {
    return `${cabeza} con nota ${textoObservado(programa.notaEtiqueta)}, sin hecho de movimiento observado en la ventana de 10 días.`;
  }
  return `${cabeza}, sin cuenta ni nota observadas, y sin hecho de movimiento emparejable en la ventana de 10 días.`;
}

/**
 * Clase 12: programa con fecha ISO estrictamente anterior a `hoy`, monto finito `> 0`,
 * y sin hecho de movimiento 1 a 1 en `[fecha, fecha+10]`.
 * Fechas inválidas y montos rotos quedan en las clases 3 y 5.
 */
export function hallazgosProgramaVencidoSinHecho(
  lineas: readonly LineaLibro[],
  hoy: string,
): Hallazgo[] {
  const programas = recolectarProgramas(lineas, hoy).slice().sort(compararFechaIndice);
  const hechos = recolectarHechos(lineas).slice().sort(compararFechaIndice);
  const usados = new Set<number>();
  const sinHecho: ProgramaCandidato[] = [];

  for (const programa of programas) {
    let pareja: HechoCandidato | undefined;
    if (programa.cuentaClave !== '' || programa.notaClave !== '') {
      for (const hecho of hechos) {
        if (usados.has(hecho.indice)) continue;
        if (!hechoElegible(programa, hecho)) continue;
        pareja = hecho;
        break;
      }
    }
    if (pareja) usados.add(pareja.indice);
    else sinHecho.push(programa);
  }

  sinHecho.sort((a, b) => a.indice - b.indice);
  return sinHecho.map((programa) => ({
    clase: 'programa_vencido_sin_hecho',
    severidad: 'sospecha',
    lineas: [programa.indice],
    detalle: detalleSinHecho(programa),
  }));
}
