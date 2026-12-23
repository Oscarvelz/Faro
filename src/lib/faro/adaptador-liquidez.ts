/* EL ADAPTADOR DEL MÓDULO DE LIQUIDEZ COMPROMETIDA
 * (Círculo ❄️, asiento 2026-12-20): la casa habla con
 * este adaptador, nunca con los internos del módulo. El
 * módulo (liquidez/, construido por el relevo de Duet
 * contra su banco cerrado v1.2 y verificado por el
 * Juez ❄️ en su v2) no se edita: recibe el libro plano
 * y un día de pregunta, y separa por cuenta el saldo de
 * lo ya comprometido por programas en la ventana.
 *
 * LA PROYECCIÓN (el libro de Faro → la entrada):
 * - Los movimientos: las líneas de todos los meses
 *   hasta hoy, con la fecha y el monto en mayores de
 *   los adaptadores hermanos y el tipo por la ley de
 *   signos del propio módulo (ingreso y ahorro suman;
 *   gasto y abono restan; la compra con tarjeta es
 *   compra_credito y no es saldo; el abono de un
 *   préstamo o de un préstamo dado es «abono» contra la
 *   cuenta de la línea, nunca contra el prestamista,
 *   que no es una cuenta con saldo en esta pieza). La
 *   cuenta es la cuenta nombrada de la
 *   línea (sourceId por el nombrador; la tarjeta por su
 *   id cuando la línea la trae).
 * - Las transferencias entre cuentas propias van como
 *   UNA línea «mover» con cuenta origen y «hacia» la
 *   cuenta destino: el módulo debita el origen y
 *   acredita el destino sin leer dirección en el texto.
 *   Las de moneda cruzada no se proyectan (declarado).
 * - Los programas: cada línea recurrente viva con
 *   cuenta nombrada aporta su próximo vencimiento (su
 *   nextDue) como una línea «programa» cuando cae
 *   dentro de la ventana; la dirección va en la nota
 *   con la palabra de la casa que el módulo lee
 *   («salida» lo que sale, «entrada» lo que entra), el
 *   canal que la especificación declara para cuando el
 *   libro no guarda la dirección en un campo propio.
 *   Un vencimiento ya pasado entra igual: el módulo lo
 *   marca vencido.
 * - La ventana: de hoy a hoy + 30 días. La moneda de
 *   reporte: la de exhibición del libro. Las tasas no
 *   se alimentan (el libro no guarda una tasa general
 *   por cuenta): la cuenta en otra moneda sin tasa sale
 *   entera por su falta «tasa», como el contrato manda.
 *
 * LAS ABSTENCIONES DECLARADAS: las líneas sin cuenta
 * nombrada no forman posición (la pieza mide la
 * liquidez por cuenta; el flujo sin cuenta es tierra
 * de otras lecturas de la casa), y los compromisos que
 * no son el nextDue de una línea recurrente (las cuotas
 * con calendario propio de una deuda) quedan fuera,
 * como la cerca 2 del banco manda en esta versión.
 *
 * El asiento corre EN SOMBRA (el módulo solo lee el
 * libro: vara ligera con sombra): computa y devuelve;
 * ninguna rama responde con él y ninguna superficie lo
 * muestra. */
import type { LedgerState, Line } from "./types.ts";
import { roleOf } from "./engine.ts";
import { onceNamed } from "./live-book.ts";
import { loansOf } from "./loans.ts";
import { lentOf } from "./debts.ts";
import { liquidezComprometida } from "./liquidez/index.ts";
import type { Linea, ResultadoLiquidez } from "./liquidez/tipos.ts";

export type SombraLiquidez = {
  cuentas: number;
  descubiertas: number;
  comprometido: number;
  faltas: number;
};

function fechaDe(l: Line): string {
  return l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn.slice(0, 10) : `${l.monthKey}-01`;
}

function mas30(hoy: string): string {
  const [y, m, d] = hoy.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + 30));
  return t.toISOString().slice(0, 10);
}

export function liquidezSombra(state: LedgerState, hoy: string, nombreDe: (id: string) => string, hastaDada?: string): { sombra: SombraLiquidez; resultado: ResultadoLiquidez } {
  const hasta = hastaDada ?? mas30(hoy);
  return onceNamed(state, `liquidez|${hoy}|${hasta}`, [nombreDe], (de) => liquidezFresca(state, hoy, de, hastaDada));
}

function liquidezFresca(state: LedgerState, hoy: string, nombreDe: (id: string) => string, hastaDada?: string): { sombra: SombraLiquidez; resultado: ResultadoLiquidez } {
  /* La ventana de siempre es hoy + 30 días; el parque
   * de los consejos corre la suya hasta el fin del mes
   * de la pregunta, como su especificación manda, y la
   * pasa por este parámetro sin tocar la de la sombra. */
  const hasta = hastaDada ?? mas30(hoy);
  const prestamos = new Map(loansOf(state).map((l) => [l.id, l]));
  const dados = new Map(lentOf(state).map((l) => [l.id, l]));
  const lineas: Linea[] = [];
  const meses = state.months ?? {};
  for (const key of Object.keys(meses)) {
    for (const l of meses[key]?.lines ?? []) {
      if (!l) continue;
      const monto = l.amountMinor / 100;
      const nota = [l.concept, l.note].filter((s) => s && s.trim()).join(" ");
      if (l.xfer) {
        if (l.srcCurrency && l.srcCurrency !== l.currency) continue;
        const origen = l.sourceId ? nombreDe(l.sourceId) : "";
        const destino = l.cardId ? nombreDe(l.cardId) : "";
        if (!origen || !destino) continue;
        lineas.push({ fecha: fechaDe(l), monto, moneda: l.currency, tipo: "mover", cuenta: origen, hacia: destino, nota });
        continue;
      }
      if (!l.active) continue;
      const cuenta = l.sourceId ? nombreDe(l.sourceId) : (l.cardId ? nombreDe(l.cardId) : "");
      if ((l.loanId && prestamos.has(l.loanId)) || (l.lentId && dados.has(l.lentId))) {
        /* El abono sale de la cuenta de la línea, no del
         * prestamista: el prestamista no es una cuenta
         * con saldo en esta pieza (su principal no es un
         * saldo; proyectarlo contra sus abonos leía un
         * saldo negativo que el libro no dice). Sin
         * cuenta nombrada, el abono no forma posición. */
        if (cuenta) lineas.push({ fecha: fechaDe(l), monto, moneda: l.currency, tipo: "abono", cuenta, nota });
      } else if (cuenta) {
        let tipo = "gasto";
        if (l.kind.startsWith("income")) tipo = "ingreso";
        else if (roleOf(state.structure, l.categoryId) === "savings") tipo = "ahorro";
        else if (l.cardId) tipo = "compra_credito";
        lineas.push({ fecha: fechaDe(l), monto, moneda: l.currency, tipo, cuenta, nota });
      }
      if (l.recurring && cuenta && l.nextDue && l.nextDue <= hasta) {
        const sale = !l.kind.startsWith("income");
        lineas.push({
          fecha: l.nextDue,
          monto,
          moneda: l.currency,
          tipo: "programa",
          cuenta,
          nota: `${nota} ${sale ? "salida" : "entrada"}`.trim(),
        });
      }
    }
  }
  const resultado = liquidezComprometida(lineas, { hoy, hasta, moneda: state.settings.display });
  return {
    sombra: {
      cuentas: resultado.porCuenta.length,
      descubiertas: resultado.porCuenta.filter((c) => c.estado === "descubierta").length,
      comprometido: resultado.totales.comprometido,
      faltas: resultado.faltas.length,
    },
    resultado,
  };
}
