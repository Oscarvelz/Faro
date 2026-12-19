import { hallazgosAbonoEnOtraMonedaSinCambio } from './cruce.ts';
import { hallazgosDichos } from './dichos.ts';
import { esFechaIsoValida } from './fecha.ts';
import { textoObservado } from './normalizar.ts';
import { hallazgosAbonoQuePasa, hallazgosParesMover } from './pares.ts';
import { hallazgosProgramaVencidoSinHecho } from './programas.ts';
import { hallazgosProgramaRecurrenteSinHecho } from './recurrentes.ts';
import {
  hallazgosCuentaEnDosMonedas,
  hallazgosDuplicadaCercana,
  hallazgosDuplicadaExacta,
  hallazgosFechaFutura,
  hallazgosFechaInvalida,
  hallazgosMontoRoto,
  hallazgosPrestamoSinNombre,
  hallazgosRemesaSinDireccion,
} from './reglas.ts';
import type {
  AnclaProgramaRecurrente,
  ClaseHallazgo,
  DiaSemanaPrograma,
  Dicho,
  DichoDeuda,
  DichoSaldo,
  DireccionDeudaDicha,
  Hallazgo,
  LineaLibro,
  OpcionesAuditoria,
  ProgramaRecurrenteEntrada,
  RitmoProgramaRecurrente,
  SeveridadHallazgo,
} from './tipos.ts';
import { ORDEN_CLASES } from './tipos.ts';

export type {
  AnclaProgramaRecurrente,
  ClaseHallazgo,
  DiaSemanaPrograma,
  Dicho,
  DichoDeuda,
  DichoSaldo,
  DireccionDeudaDicha,
  Hallazgo,
  LineaLibro,
  OpcionesAuditoria,
  ProgramaRecurrenteEntrada,
  RitmoProgramaRecurrente,
  SeveridadHallazgo,
};

const RANGO_CLASE = new Map<ClaseHallazgo, number>(
  ORDEN_CLASES.map((clase, i) => [clase, i]),
);

function compararLineas(a: readonly number[], b: readonly number[]): number {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const av = a[i];
    const bv = b[i];
    if (av === undefined) return -1;
    if (bv === undefined) return 1;
    if (av !== bv) return av - bv;
  }
  return 0;
}

function ordenarHallazgos(hallazgos: Hallazgo[]): Hallazgo[] {
  return hallazgos
    .map((hallazgo, orden) => ({ hallazgo, orden }))
    .sort((a, b) => {
      const ca = RANGO_CLASE.get(a.hallazgo.clase) ?? 99;
      const cb = RANGO_CLASE.get(b.hallazgo.clase) ?? 99;
      if (ca !== cb) return ca - cb;
      const porLineas = compararLineas(a.hallazgo.lineas, b.hallazgo.lineas);
      if (porLineas !== 0) return porLineas;
      return a.orden - b.orden;
    })
    .map((entrada) => entrada.hallazgo);
}

function hallazgoHoyInvalido(hoy: unknown): Hallazgo {
  return {
    clase: 'fecha_invalida',
    severidad: 'hecho',
    lineas: [],
    detalle: `El parámetro «hoy» no es una fecha ISO válida (YYYY-MM-DD). Valor observado: ${textoObservado(hoy)}.`,
  };
}

/**
 * Auditor puro del libro. No lee el reloj, no muta `lineas` y no corrige nada.
 * Si `hoy` no es una fecha ISO real, devuelve un único hallazgo y se detiene.
 */
export function auditarLibro(
  lineas: readonly LineaLibro[],
  opciones: OpcionesAuditoria,
): Hallazgo[] {
  const hoy = opciones?.hoy;
  if (!esFechaIsoValida(hoy)) {
    return [hallazgoHoyInvalido(hoy)];
  }

  const libro = lineas ?? [];
  const hallazgos: Hallazgo[] = [
    ...hallazgosDuplicadaExacta(libro),
    ...hallazgosDuplicadaCercana(libro),
    ...hallazgosFechaInvalida(libro),
    ...hallazgosFechaFutura(libro, hoy),
    ...hallazgosMontoRoto(libro),
    ...hallazgosRemesaSinDireccion(libro),
    ...hallazgosCuentaEnDosMonedas(libro),
    ...hallazgosPrestamoSinNombre(libro),
    ...hallazgosParesMover(libro),
    ...hallazgosAbonoQuePasa(libro),
    ...hallazgosProgramaVencidoSinHecho(libro, hoy),
    ...hallazgosDichos(libro, opciones?.dichos, hoy),
    ...hallazgosProgramaRecurrenteSinHecho(libro, opciones?.programasRecurrentes, hoy),
    ...hallazgosAbonoEnOtraMonedaSinCambio(libro),
  ];
  return ordenarHallazgos(hallazgos);
}
