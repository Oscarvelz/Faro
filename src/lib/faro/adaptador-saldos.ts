/* EL ADAPTADOR DEL SALDO DECLARADO (Paso 3, corte SALDOS,
 * 2026-12-22): la casa habla con este adaptador, nunca con los
 * internos del módulo. El módulo (saldos/, el modelo sellado del
 * Círculo ❄️, rama duet/modelo-saldos-v1, byte a byte) no se
 * edita: recibe líneas planas y devuelve posiciones y faltas.
 *
 * LA PROYECCIÓN (el libro de Faro → LineaLibro[]), en la vista
 * de la cuenta, que no es la vista del auditor:
 * - Cada línea activa y no apartada de cada mes entra una vez,
 *   con la fecha de la casa (bookedOn en su mes; si no, el día 1).
 * - Su cuenta es la cuenta por la que el dinero se movió
 *   (sourceId, por su nombre): también en los abonos a préstamo
 *   o a lo prestado, que en esta vista salen de su cuenta — el
 *   auditor los nombra por el prestamista porque su cubo cierra
 *   contra el principal; aquí la posición es la de la cuenta.
 * - tipo: ingreso (income-*), ahorro (la categoría es de papel
 *   de ahorros), abono (la línea trae loanId o lentId), gasto lo
 *   demás — la ley de signos del módulo hace el resto.
 * - Las transferencias entre cuentas propias (xfer) entran como
 *   UNA línea «mover» con sus dos puntas (cuenta y hacia) solo
 *   cuando las dos se nombran y la moneda es una sola; la que no,
 *   no entra y se cuenta (xferSinPar). La cruzada de moneda
 *   tampoco entra y se cuenta (xferCruzadas).
 * - Los principales de préstamo no entran: el libro no nombra
 *   la cuenta que recibió el dinero de un préstamo, y esta vista
 *   no la inventa (abstención declarada).
 * - Las lecturas del saldo declarado (accountSnaps del libro)
 *   entran como líneas de tipo «saldo», una por lectura, con su
 *   cuenta por nombre, su moneda y su día: el módulo las juzga
 *   con sus cercas (duplicada, fecha, monto, cuenta) y ancla
 *   con la vigente.
 *
 * El asiento corre primero EN SOMBRA: computa y devuelve; el
 * servicio de sus frases es su propio asiento. */
import type { LedgerState, Line } from "./types.ts";
import { roleOf } from "./engine.ts";
import { leerSaldos } from "./saldos/index.ts";
import type { LineaLibro, ResultadoSaldos } from "./saldos/tipos.ts";
import { lecturasDeCuenta } from "./saldos-libro.ts";

export type SombraSaldos = {
  posiciones: number;
  lecturasAplicadas: number;
  faltas: number;
  proyectadas: number;
  xferSinPar: number;
  xferCruzadas: number;
};

function fechaDe(l: Line): string {
  return l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn.slice(0, 10) : `${l.monthKey}-01`;
}

export function proyectarParaSaldos(state: LedgerState, nombreDe: (id: string) => string): { lineas: LineaLibro[]; xferSinPar: number; xferCruzadas: number } {
  const out: LineaLibro[] = [];
  let xferSinPar = 0;
  let xferCruzadas = 0;
  const meses = state.months ?? {};
  for (const key of Object.keys(meses)) {
    for (const l of meses[key]?.lines ?? []) {
      if (!l || l.rest) continue;
      const monto = l.amountMinor / 100;
      if (l.xfer) {
        if (l.srcCurrency && l.srcCurrency !== l.currency) { xferCruzadas++; continue; }
        const origen = l.sourceId ? nombreDe(l.sourceId) : "";
        const destino = l.cardId ? nombreDe(l.cardId) : "";
        if (!origen || !destino) { xferSinPar++; continue; }
        out.push({ fecha: fechaDe(l), tipo: "mover", monto, moneda: l.currency, cuenta: origen, hacia: destino });
        continue;
      }
      if (!l.active) continue;
      let tipo = "gasto";
      if (l.kind.startsWith("income")) tipo = "ingreso";
      else if (l.loanId || l.lentId) tipo = "abono";
      else if (roleOf(state.structure, l.categoryId) === "savings") tipo = "ahorro";
      out.push({ fecha: fechaDe(l), tipo, monto, moneda: l.currency, cuenta: l.sourceId ? nombreDe(l.sourceId) : "" });
    }
  }
  for (const cuentaId of Object.keys(state.accountSnaps ?? {})) {
    const nombre = nombreDe(cuentaId);
    for (const snap of lecturasDeCuenta(state, cuentaId)) {
      out.push({ fecha: snap.on, tipo: "saldo", monto: snap.balanceMinor / 100, moneda: snap.currency, cuenta: nombre });
    }
  }
  return { lineas: out, xferSinPar, xferCruzadas };
}

export function saldosSombra(state: LedgerState, hoy: string, nombreDe: (id: string) => string): { sombra: SombraSaldos; resultado: ResultadoSaldos } {
  const { lineas, xferSinPar, xferCruzadas } = proyectarParaSaldos(state, nombreDe);
  const resultado = leerSaldos(lineas, { hoy });
  return {
    sombra: {
      posiciones: resultado.saldos.length,
      lecturasAplicadas: resultado.conteos.lecturasAplicadas,
      faltas: resultado.faltas.length,
      proyectadas: lineas.length,
      xferSinPar,
      xferCruzadas,
    },
    resultado,
  };
}
