/* EL ADAPTADOR DEL MÓDULO DE PRESUPUESTO POR CATEGORÍA
 * (Círculo ❄️, asiento 2026-12-20): la casa habla con
 * este adaptador, nunca con los internos del módulo. El
 * módulo (presupuesto/, construido por el relevo de
 * la casa contra su banco cerrado v1.1 y verificado por el
 * Juez ❄️) no se edita: recibe líneas planas con
 * categoría, los topes y el periodo, y dice por
 * categoría cuánto se gastó, cuánto queda y en qué
 * estado está el tope, nombrando lo que no pudo contar.
 *
 * LA PROYECCIÓN (el libro de Faro → la entrada):
 * - Las líneas del mes de la pregunta, con la misma
 *   fecha y el mismo monto en mayores del adaptador del
 *   auditor. El tipo: «compra_credito» cuando la línea
 *   es una compra o gasto con tarjeta (cardId), porque
 *   la regla firmada del banco las cuenta como gasto;
 *   «gasto» en lo demás que sale; «ahorro» en el papel
 *   de ahorros (el módulo lo cuenta como no aplicable);
 *   «ingreso» lo que entra. Las transferencias y los
 *   abonos no se proyectan: no son gasto de categoría.
 * - categoria: el nombre de la categoría de la línea,
 *   por el nombrador de la casa. La misma fuente nombra
 *   los topes, así que las dos orillas coinciden por
 *   construcción.
 * - Los topes: las categorías del libro con capMinor
 *   fijado por la persona (el presupuesto de la
 *   categoría, vivo desde la 1.3.522), en mayores, con
 *   su capCurrency. Los sobres NO son esta pieza: son
 *   otro sistema con su propio conteo, vivo desde la
 *   948, y no se mezclan.
 * - El periodo: el mes de la pregunta, de su día 1 a su
 *   último día. La moneda de reporte: la de exhibición
 *   del libro (settings.display).
 * - tasas: las líneas del libro no guardan una tasa por
 *   movimiento (la única tasa por operación vive en los
 *   abonos cruzados a tarjeta, que no son gasto de
 *   categoría): el campo no se alimenta, y el gasto en
 *   otra moneda sale por su falta «tasa», nombrado por
 *   el módulo, como su contrato manda. Declarado.
 *
 * El asiento corre EN SOMBRA (el módulo solo lee el
 * libro: vara ligera con sombra, como manda el Libro de
 * Integración): computa y devuelve; ninguna rama
 * responde con él y ninguna superficie lo muestra. Su
 * forma de hablar se decide sobre su cuenta en suelo
 * vivo. */
import type { LedgerState } from "./types.ts";
import { roleOf } from "./engine.ts";
import { presupuestoPorCategoria } from "./presupuesto/index.ts";
import type { Linea, Presupuesto, ResultadoPresupuesto } from "./presupuesto/tipos.ts";

export type SombraPresupuesto = {
  conTope: number;
  pasadas: number;
  cerca: number;
  faltas: number;
  gastadoSinPresupuesto: number;
};

function ultimoDia(key: string): string {
  const [y, m] = key.split("-").map(Number);
  const d = [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  return `${key}-${String(d).padStart(2, "0")}`;
}

export function presupuestoSombra(state: LedgerState, key: string, nombreCat: (id: string) => string, nombreCuenta: (id: string) => string): { sombra: SombraPresupuesto; resultado: ResultadoPresupuesto } {
  const lineas: Linea[] = [];
  for (const l of state.months[key]?.lines ?? []) {
    if (!l || !l.active || l.xfer || l.loanId || l.lentId) continue;
    let tipo = "gasto";
    if (l.kind.startsWith("income")) tipo = "ingreso";
    else if (roleOf(state.structure, l.categoryId) === "savings") tipo = "ahorro";
    else if (l.cardId) tipo = "compra_credito";
    lineas.push({
      fecha: l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn.slice(0, 10) : `${l.monthKey}-01`,
      monto: l.amountMinor / 100,
      moneda: l.currency,
      tipo,
      cuenta: l.sourceId ? nombreCuenta(l.sourceId) : "",
      nota: [l.concept, l.note].filter((s) => s && s.trim()).join(" "),
      categoria: nombreCat(l.categoryId),
    });
  }
  const presupuestos: Presupuesto[] = [];
  for (const cat of state.structure.categories ?? []) {
    if (cat.capMinor == null) continue;
    presupuestos.push({ categoria: nombreCat(cat.id), tope: cat.capMinor / 100, moneda: cat.capCurrency ?? state.settings.display });
  }
  const resultado = presupuestoPorCategoria(lineas, presupuestos, {
    moneda: state.settings.display,
    desde: `${key}-01`,
    hasta: ultimoDia(key),
  });
  return {
    sombra: {
      conTope: resultado.porCategoria.length,
      pasadas: resultado.porCategoria.filter((c) => c.estado === "pasado").length,
      cerca: resultado.porCategoria.filter((c) => c.estado === "cerca_del_tope" || c.estado === "en_el_tope").length,
      faltas: resultado.faltas.length,
      gastadoSinPresupuesto: resultado.totales.gastadoSinPresupuesto,
    },
    resultado,
  };
}
