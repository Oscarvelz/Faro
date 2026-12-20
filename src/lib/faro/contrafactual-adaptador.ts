// EL ADAPTADOR DEL CONTRAFACTUAL (integración de la tajada de
// Duet, paso 1 del plan asentado): convierte las líneas reales
// del libro (LedgerState) en las Linea que el módulo de
// contrafactual/ espera, sin tocar el módulo.
//
// LA DOCTRINA DEL SIGNO MANDA: la remesa ENVIADA resta y la
// RECIBIDA suma, y el signo sale de nuestros tipos. La v2
// del módulo ya trae los dos tipos con ese signo
// («remesa_enviada» resta, «remesa_recibida» suma, y la
// «remesa» a secas quedó sin signo conocido), así que el
// adaptador entrega cada remesa con su dirección puesta.
//
// Lo demás: el ingreso es «ingreso» (la base de su forma 4 es
// solo ingreso en esta tajada; las ventas llegan como líneas
// de ingreso y se entregan como «ingreso», declarado en el
// LEEME de la entrega); el apartado a un bolsillo de ahorro
// es «ahorro»; el abono a un préstamo recibido es «abono»;
// el resto de la salida es «gasto». Ninguna línea se entrega
// como «venta».
//
// LAS DEUDAS (tajada 3): las de la casa viven en planes y
// tarjetas, no en líneas, y la forma 8 del módulo las busca
// como líneas «deuda» que los abonos nombran y restan. El
// asiento sigue el contrato del módulo, sin doble cuenta:
// el PRÉSTAMO entra por su monto original (su bruto), porque
// sus abonos ya son líneas «abono» del libro y la forma los
// resta para llegar al saldo de hoy (medido: Banco Nacional
// 12.000 − 21 × 285 = 6.015; Alvin 450 − 3 × 50 = 300); y
// como el módulo casa el abono por el texto, la nota de cada
// abono nombra a su prestamista, que es lo que el libro sabe
// por el loanId de la línea. La TARJETA y la deuda de línea
// entran por su saldo vivo de hoy (el plan ya lo trae neto,
// en la moneda de la vista): contra ellas no hay líneas
// «abono» en el libro (el pago de tarjeta es «gasto»), así
// que nada las resta dos veces.
//
// EL PRÉSTAMO DADO NO ES UNA LÍNEA EN ESTE LIBRO: vive como
// registro en state.lent (la persona, el monto, su fecha) y
// solo sus abonos son líneas. La forma del hecho negado
// busca el hecho entre las líneas, así que el adaptador
// asienta cada registro como una línea «prestamo» con su
// fecha y el nombre de la persona en la nota; la cuenta de
// donde salió no la dice el libro y no se inventa.
//
// Solo entran las líneas vivas (activas, sin descanso, sin
// transferencia), las mismas que lee allLines en ask2. La
// fecha es bookedOn y, si falta, el primer día de su mes. El
// monto va en unidades mayores, en valor absoluto: el signo
// lo da el tipo, como el módulo declara. La cuenta nombra la
// cuenta del catálogo si la línea la trae; si no, el bolsillo
// de su sub; si no, su categoría.

import type { LedgerState, Line } from "./types";
import { roleOf } from "./engine";
import { planDebts } from "./debts";
import { loansOf, loanState } from "./loans";
import type { Linea } from "./contrafactual/tipos";

const REMESAS = new Set(["f-remesas", "v-remesas"]);

function tipoDe(state: LedgerState, l: Line): string {
  const entra = l.kind.startsWith("income");
  if (REMESAS.has(l.categoryId)) return entra ? "remesa_recibida" : "remesa_enviada";
  if (entra) return "ingreso";
  if (roleOf(state.structure, l.categoryId) === "savings") return "ahorro";
  if (l.loanId) return "abono";
  return "gasto";
}

export function adaptarLibro(state: LedgerState, hastaKey: string, nombres: {
  catalogo: (id: string) => string;
  sub: (id: string) => string;
  categoria: (id: string) => string;
}, hoy: string = `${hastaKey}-01`): Linea[] {
  const out: Linea[] = [];
  for (const k of Object.keys(state.months).sort()) {
    if (k > hastaKey) continue;
    for (const l of state.months[k]?.lines ?? []) {
      if (!l.active || l.rest || l.xfer) continue;
      const cuenta = l.sourceId
        ? nombres.catalogo(l.sourceId)
        : l.subId
          ? nombres.sub(l.subId)
          : nombres.categoria(l.categoryId);
      /* El destinatario de la remesa vive en el campo «to»
       * y el módulo casa el hecho por el texto de la cuenta
       * y la nota: sin el nombre ahí, «la remesa a Mamá» no
       * casa con ninguna línea aunque el libro la traiga
       * (medido en el banco del asiento temprano: ES15,
       * ES16 y ES46 salían falta por esta ausencia). */
      const destinatario = l.to
        ? (state.remitPeople ?? []).find((p) => p.id === l.to)?.name
        : undefined;
      /* El abono a un préstamo nombra a su prestamista en la
       * nota (el módulo casa el hecho por el texto de la
       * cuenta y la nota, y el libro sabe el prestamista por
       * el loanId de la línea). */
      const prestamista = l.loanId
        ? loansOf(state).find((p) => p.id === l.loanId)?.lender
        : undefined;
      let nota = destinatario ? `${l.concept} a ${destinatario}` : l.concept;
      if (prestamista && !nota.toLowerCase().includes(prestamista.toLowerCase())) nota = `${nota} · ${prestamista}`;
      out.push({
        fecha: l.bookedOn ?? `${l.monthKey}-01`,
        monto: Math.abs(l.amountMinor) / 100,
        moneda: l.currency,
        tipo: tipoDe(state, l),
        cuenta,
        nota,
      });
    }
  }
  for (const p of state.lent ?? []) {
    out.push({
      fecha: p.startedOn || p.dueOn || `${hastaKey}-01`,
      monto: Math.abs(p.amountMinor) / 100,
      moneda: p.currency,
      tipo: "prestamo",
      nota: `Préstamo a ${p.person}`,
    });
  }
  const prestamos = loansOf(state).filter((p) => !p.archived && loanState(state, p, hoy).left > 0);
  const idsPrestamo = new Set(prestamos.map((p) => p.id));
  for (const p of prestamos) {
    out.push({
      fecha: p.takenOn || hoy,
      monto: Math.abs(p.amountMinor) / 100,
      moneda: p.currency,
      tipo: "deuda",
      cuenta: p.lender,
      nota: p.note ?? "",
    });
  }
  for (const d of planDebts(state, hoy)) {
    if (idsPrestamo.has(d.id)) continue;
    out.push({
      fecha: hoy,
      monto: d.left / 100,
      moneda: state.settings.display,
      tipo: "deuda",
      cuenta: d.name,
      nota: "",
    });
  }
  return out;
}
