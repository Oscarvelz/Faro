/* EL ADAPTADOR DEL AUDITOR DE CONSISTENCIA (Círculo ❄️,
 * asiento 2026-12-20): la casa habla con este adaptador,
 * nunca con los internos del módulo. El módulo
 * (auditor/, rama grok/consistencia-v6, byte a byte) no
 * se edita: recibe líneas planas y devuelve hallazgos.
 *
 * LA PROYECCIÓN (el libro de Faro → LineaLibro[]):
 * - Cada línea activa de cada mes entra una vez. La
 *   fecha es la de la casa: bookedOn cuando cae en su
 *   mes; si no, el día 1 del mes (la regla de ask2).
 * - El monto va en unidades mayores (amountMinor / 100),
 *   exacto en las dos monedas del libro; el auditor no
 *   convierte nunca y este adaptador tampoco.
 * - tipo: ingreso (income-*), gasto (expense-*,
 *   purchase, subscription), ahorro (la categoría es de
 *   papel de ahorros), abono (la línea trae loanId o
 *   lentId: su cuenta es el prestamista o la persona,
 *   para que el cubo de la clase 11 cierre contra su
 *   principal).
 * - Los principales entran de sus estructuras: cada
 *   préstamo recibido como «deuda» en takenOn por su
 *   bruto, a nombre del prestamista; cada préstamo dado
 *   como «prestamo» en startedOn, a nombre de la
 *   persona (loansOf / lentOf, sin filtrar archivados:
 *   el auditor mira el libro como está).
 * - Las transferencias entre cuentas propias (xfer) se
 *   emiten como las dos piernas «mover» SOLO cuando las
 *   dos puntas se nombran y las dos monedas son la de
 *   la línea: la pierna de salida nombra el destino tras
 *   «a» y la de entrada nombra el origen tras «de», la
 *   convención de pares del propio auditor.
 *
 * LAS ABSTENCIONES DECLARADAS DE ESTE ASIENTO (la vara
 * lo pide en el LEEME): no se alimentan los dichos
 * (clases 13 y 14 en silencio hasta que sus lectores
 * sienten) ni los programas recurrentes (clase 15 en
 * silencio hasta el lector de programas); las compras
 * con tarjeta entran como gasto y su cubo de deuda no
 * se proyecta (los pagos a tarjeta son xfer, no abonos:
 * el cubo no cerraría); las transferencias con moneda
 * cruzada (srcCurrency distinta) no emiten piernas; una
 * transferencia sin las dos puntas nombradas tampoco.
 * El asiento corre EN SOMBRA: computa y devuelve; nada
 * lo muestra y ninguna rama responde con él. */
import type { LedgerState, Line } from "./types.ts";
import { roleOf } from "./engine.ts";
import { onceNamed } from "./live-book.ts";
import { loansOf } from "./loans.ts";
import { lentOf } from "./debts.ts";
import { auditarLibro } from "./auditor/auditarLibro.ts";
import type { Hallazgo, LineaLibro } from "./auditor/tipos.ts";

export type SombraAuditor = {
  total: number;
  clases: Record<string, number>;
  proyectadas: number;
  xferSinPar: number;
  xferCruzadas: number;
};

function fechaDe(l: Line): string {
  return l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn.slice(0, 10) : `${l.monthKey}-01`;
}

/* Una pregunta al Asesor proyecta y audita el mismo libro desde cinco piezas; el libro abierto lo hace una vez. Quien
 * recibe la lista recibe su copia. */
export function proyectarLibro(state: LedgerState, nombreDe: (id: string) => string): { lineas: LineaLibro[]; xferSinPar: number; xferCruzadas: number } {
  const p = onceNamed(state, "proyectado", [nombreDe], (de) => proyectar(state, de));
  return { ...p, lineas: [...p.lineas] };
}

function proyectar(state: LedgerState, nombreDe: (id: string) => string): { lineas: LineaLibro[]; xferSinPar: number; xferCruzadas: number } {
  const out: LineaLibro[] = [];
  let xferSinPar = 0;
  let xferCruzadas = 0;
  const prestamos = new Map(loansOf(state).map((l) => [l.id, l]));
  const dados = new Map(lentOf(state).map((l) => [l.id, l]));
  const meses = state.months ?? {};
  for (const key of Object.keys(meses)) {
    for (const l of meses[key]?.lines ?? []) {
      if (!l) continue;
      const monto = l.amountMinor / 100;
      const nota = [l.concept, l.note].filter((s) => s && s.trim()).join(" ");
      if (l.xfer) {
        if (l.srcCurrency && l.srcCurrency !== l.currency) { xferCruzadas++; continue; }
        const origen = l.sourceId ? nombreDe(l.sourceId) : "";
        const destino = l.cardId ? nombreDe(l.cardId) : "";
        if (!origen || !destino) { xferSinPar++; continue; }
        out.push({ fecha: fechaDe(l), tipo: "mover", monto, moneda: l.currency, cuenta: origen, nota: `${nota} a ${destino}`.trim() });
        out.push({ fecha: fechaDe(l), tipo: "mover", monto, moneda: l.currency, cuenta: destino, nota: `${nota} de ${origen}`.trim() });
        continue;
      }
      if (!l.active) continue;
      if (l.loanId && prestamos.has(l.loanId)) {
        out.push({ fecha: fechaDe(l), tipo: "abono", monto, moneda: l.currency, cuenta: prestamos.get(l.loanId)!.lender, nota });
        continue;
      }
      if (l.lentId && dados.has(l.lentId)) {
        out.push({ fecha: fechaDe(l), tipo: "abono", monto, moneda: l.currency, cuenta: dados.get(l.lentId)!.person, nota });
        continue;
      }
      let tipo = "gasto";
      if (l.kind.startsWith("income")) tipo = "ingreso";
      else if (roleOf(state.structure, l.categoryId) === "savings") tipo = "ahorro";
      out.push({ fecha: fechaDe(l), tipo, monto, moneda: l.currency, cuenta: l.sourceId ? nombreDe(l.sourceId) : "", nota });
    }
  }
  for (const p of prestamos.values()) {
    out.push({ fecha: p.takenOn, tipo: "deuda", monto: p.amountMinor / 100, moneda: p.currency, cuenta: p.lender, nota: p.note || "prestamo" });
  }
  for (const d of dados.values()) {
    out.push({ fecha: d.startedOn, tipo: "prestamo", monto: d.amountMinor / 100, moneda: d.currency, cuenta: d.person, nota: d.note || "prestamo" });
  }
  return { lineas: out, xferSinPar, xferCruzadas };
}

export function auditarSombra(state: LedgerState, hoy: string, nombreDe: (id: string) => string): { sombra: SombraAuditor; hallazgos: Hallazgo[] } {
  const a = onceNamed(state, `auditado|${hoy}`, [nombreDe], (de) => auditar(state, hoy, de));
  return { sombra: { ...a.sombra, clases: { ...a.sombra.clases } }, hallazgos: [...a.hallazgos] };
}

function auditar(state: LedgerState, hoy: string, nombreDe: (id: string) => string): { sombra: SombraAuditor; hallazgos: Hallazgo[] } {
  const { lineas, xferSinPar, xferCruzadas } = proyectarLibro(state, nombreDe);
  const hallazgos = auditarLibro(lineas, { hoy });
  const clases: Record<string, number> = {};
  for (const h of hallazgos) clases[h.clase] = (clases[h.clase] ?? 0) + 1;
  return {
    sombra: { total: hallazgos.length, clases, proyectadas: lineas.length, xferSinPar, xferCruzadas },
    hallazgos,
  };
}
