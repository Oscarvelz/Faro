/* «TU DÍA EN BREVE» (1.3.984) — el resumen diario del Asesor.
 *
 * Pieza de Oscar del 2026-12-21, con el diseño adjudicado en el
 * brief v2 del widget (~/workspace/faro-widget/BRIEF.md), que manda
 * sobre cualquier resumen de chat: el resumen se compone de los
 * mismos bloques calculados que alimentan los avisos y la foto del
 * shell (la ventana de vencimientos de dues.ts, la QUEDA y el ritmo
 * de la foto, la Lectura del Asesor para el colchón), como función
 * pura y probada del libro, y cada línea cita su fuente verdadera
 * con las claves del mapa, como una respuesta.
 *
 * LA REGLA EDITORIAL, en orden de mando (tres líneas como mucho;
 * si una clase no tiene hecho hoy, su sitio queda vacío):
 *  1) lo que vence HOY (desplaza a todo lo demás; si vencen dos
 *     cosas hoy, el resumen ese día es de vencimientos);
 *  2) lo que vence MAÑANA cerrando su cuenta contra QUEDA — sin
 *     esa frase la línea no sale;
 *  3) lo que cambió y rompe el plan (un tope pasado, o el mes
 *     saliéndose al ritmo de hoy);
 *  4) AYER solo con su causa (si ayer fue normal, ayer no sale);
 *  5) la meta o el colchón SOLO si se movieron contra el resumen
 *     anterior; el colchón además solo al cruzar un entero o el
 *     día de cierre del mes.
 * La frase «sobre tu ritmo» no existe en el resumen: eso lo dice
 * la viga con su palabra y lo cobra QUEDA.
 * Día tranquilo: una sola línea («Hoy nada vence…»).
 *
 * El resumen de una fecha se congela en su primera presentación
 * (resumenesDia del libro) y fuera de su fecha vive solo en el
 * historial. Este módulo compone y lee; el nacimiento y la
 * congelación viven en la caja (ask-box.tsx). */

import { readAdvisor } from "./advisor.ts";
import { makeNamer } from "./defaults.ts";
import { duesWindow, type DueEntry } from "./dues.ts";
import { categorySlices, isSpendLine, monthLines, summarize } from "./engine.ts";
import { convertMinor } from "./money.ts";
import type { Line } from "./types.ts";

/** La clave del mes de una fecha ISO: sus primeros siete caracteres. */
const claveDe = (iso: string) => iso.slice(0, 7);

/** La fecha de una línea, con la regla de la casa (la misma de
 * ask2.lineDate y remit-people.dateOf): su bookedOn si cae en su
 * propio mes; si no, el día 1 de su mes. Se repite aquí en tres
 * líneas para no atar este módulo al banco entero. */
function fechaDeLinea(l: Line): string {
  return l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn : `${l.monthKey}-01`;
}
import type { Lang, LedgerState, ResumenDiaAjustes, ResumenDiaGuardado, ResumenDiaLinea } from "./types.ts";
import { buildWidgetSnapshot } from "./widget.ts";

/** Los defectos de la pieza cuando el libro no declara ajustes. */
export const RESUMEN_DIA_DEFECTO: ResumenDiaAjustes = { on: true, hora: "08:00", horaFinde: "08:00", widget: true, ayer: true };

const HORA_OK = /^([01]\d|2[0-3]):[0-5]\d$/;

/** El lector de los ajustes, con desconfianza: cada campo dañado
 * cae a su defecto y los demás quedan. */
export function resumenDiaAjustesDe(state: LedgerState): ResumenDiaAjustes {
  const r = state.settings.resumenDia;
  if (!r) return { ...RESUMEN_DIA_DEFECTO };
  return {
    on: typeof r.on === "boolean" ? r.on : RESUMEN_DIA_DEFECTO.on,
    hora: typeof r.hora === "string" && HORA_OK.test(r.hora) ? r.hora : RESUMEN_DIA_DEFECTO.hora,
    horaFinde: typeof r.horaFinde === "string" && HORA_OK.test(r.horaFinde) ? r.horaFinde : RESUMEN_DIA_DEFECTO.horaFinde,
    widget: typeof r.widget === "boolean" ? r.widget : RESUMEN_DIA_DEFECTO.widget,
    ayer: typeof r.ayer === "boolean" ? r.ayer : RESUMEN_DIA_DEFECTO.ayer,
  };
}

/** La hora de nacimiento de una fecha: la del fin de semana si la
 * fecha cae en sábado o domingo, la de entre semana si no. */
export function horaDeNacimiento(ajustes: ResumenDiaAjustes, fechaISO: string): string {
  const dow = new Date(`${fechaISO}T12:00:00`).getDay();
  return dow === 0 || dow === 6 ? ajustes.horaFinde : ajustes.hora;
}

/** ¿Ya nació el resumen de hoy? Nace a la hora elegida (o después)
 * del día de hoy; antes de la hora, la pieza no nace. */
export function resumenTocaHoy(ajustes: ResumenDiaAjustes, ahora: Date): boolean {
  if (!ajustes.on) return false;
  const fecha = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
  const [h, m] = horaDeNacimiento(ajustes, fecha).split(":").map(Number);
  return ahora.getHours() > h || (ahora.getHours() === h && ahora.getMinutes() >= m);
}

/** El resumen congelado de una fecha, si ya nació. */
export function resumenDeFecha(state: LedgerState, fecha: string): ResumenDiaGuardado | null {
  return (state.resumenesDia ?? []).find((r) => r.fecha === fecha) ?? null;
}

/** El resumen congelado anterior a una fecha (el último por fecha):
 * la vara contra la que «se movió» se mide. */
export function resumenPrevio(state: LedgerState, fecha: string): ResumenDiaGuardado | null {
  const antes = (state.resumenesDia ?? []).filter((r) => r.fecha < fecha).sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
  return antes.length ? antes[antes.length - 1] : null;
}

function addDaysISO(iso: string, d: number): string {
  const t = new Date(`${iso}T12:00:00`);
  t.setDate(t.getDate() + d);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}

function fuenteDeVencimiento(d: DueEntry): string[] {
  return [d.kind === "card" ? "cobros.tarjetas" : d.kind === "loan" ? "cobros.debo" : d.kind === "lent" ? "cobros.mideben" : "cobros.cuotas"];
}

export type ResumenDiaFmt = (minor: number) => string;

/** Compone el resumen de `fecha` (el día destino) desde el libro,
 * tal como el libro está al componer. `previo` es el resumen
 * congelado anterior, o null si nunca nació uno: sin previo, las
 * líneas de movimiento no nacen (no se mide contra el aire). */
export function componerResumenDia(
  state: LedgerState,
  opts: { fecha: string; lang: Lang; fmt: ResumenDiaFmt; previo: ResumenDiaGuardado | null },
): ResumenDiaGuardado {
  const { fecha, lang, fmt, previo } = opts;
  const en = lang === "en";
  const L = (es: string, enT: string) => (en ? enT : es);
  const lineas: ResumenDiaLinea[] = [];
  const key = claveDe(fecha);
  // Los mismos bloques de la foto y los avisos: vencimientos por la
  // ventana de la casa, QUEDA y ritmo por la foto misma.
  const snap = buildWidgetSnapshot(state, lang, { today: fecha, hide: false, lock: false });
  const dues = duesWindow(state, 2, fecha);
  const hoy = dues.filter((d) => d.on === fecha);
  const manana = dues.filter((d) => d.on === addDaysISO(fecha, 1));

  // 1) Lo que vence hoy desplaza a todo; con dos, el día es de
  // vencimientos y la tercera línea queda para lo demás.
  for (const d of hoy.slice(0, 2)) {
    lineas.push({
      texto: d.amt != null
        ? L(`Hoy vence ${d.name}: ${fmt(d.amt)}.`, `Today ${d.name} is due: ${fmt(d.amt)}.`)
        : L(`Hoy vence ${d.name}.`, `Today ${d.name} is due.`),
      fechaHecho: d.on,
      fuente: fuenteDeVencimiento(d),
    });
  }
  // 2) Lo que vence mañana, cerrando su cuenta contra QUEDA. Si el
  // vencimiento es de este mes, su dinero ya salió de la QUEDA
  // (Gastaré lo cuenta); si es del mes que viene, la línea dice lo
  // que quedaría sin apartar. Sin importe no hay cierre y la
  // línea no sale.
  if (lineas.length < 3 && manana.length) {
    const d = manana[0];
    if (d.amt != null) {
      const mismoMes = claveDe(d.on) === key;
      lineas.push({
        texto: mismoMes
          ? L(`${d.name} vence mañana: ${fmt(d.amt)}, ya apartados de tu QUEDA.`, `${d.name} is due tomorrow: ${fmt(d.amt)}, already set aside from your Left.`)
          : L(`${d.name} vence mañana: ${fmt(d.amt)}; sin apartar, te quedarían ${fmt(snap.left - d.amt)}.`, `${d.name} is due tomorrow: ${fmt(d.amt)}; without setting it aside, you would have ${fmt(snap.left - d.amt)} left.`),
        fechaHecho: d.on,
        fuente: fuenteDeVencimiento(d),
      });
    }
  }
  // 3) Lo que rompe el plan: un tope de categoría pasado este mes,
  // o el mes saliéndose de su ingreso al ritmo de hoy (la lectura
  // de ritmo de la foto, con su supuesto en sus cifras).
  if (lineas.length < 3) {
    const namer = makeNamer(state.structure, lang);
    const slices = categorySlices(state, key, namer, lang);
    const gastoPorCategoria = new Map(slices.map((s) => [s.id, s.minor]));
    const { display, rateE4 } = state.settings;
    const rota = state.structure.categories
      .filter((c) => c.capMinor != null)
      .map((c) => ({ name: namer.cat(c.id), spent: gastoPorCategoria.get(c.id) ?? 0, cap: convertMinor(c.capMinor!, (c.capCurrency ?? display) as "USD" | "NIO", display, rateE4) }))
      .find((c) => c.spent > c.cap);
    if (rota) {
      lineas.push({
        texto: L(`${rota.name} ya pasó su tope: ${fmt(rota.spent)} de ${fmt(rota.cap)}.`, `${rota.name} is already over its cap: ${fmt(rota.spent)} of ${fmt(rota.cap)}.`),
        fechaHecho: fecha,
        fuente: ["presupuestos.cuenta"],
      });
    } else if (snap.pace.status === "ready" && snap.pace.verdict === "over" && snap.pace.income > 0) {
      lineas.push({
        texto: L(`Al ritmo de hoy, el mes se pasa: ${fmt(snap.pace.projected)} de ${fmt(snap.pace.income)}.`, `At today's pace, the month runs over: ${fmt(snap.pace.projected)} of ${fmt(snap.pace.income)}.`),
        fechaHecho: fecha,
        fuente: ["estudio.regla"],
      });
    }
  }
  // 4) Ayer, solo con su causa y solo si no fue un día normal: lo
  // normal se mide contra el gasto medio diario del mes hasta
  // ayer; el día que no gastó nada no tiene línea.
  const ajustes = resumenDiaAjustesDe(state);
  if (ajustes.ayer && lineas.length < 3) {
    const ayer = addDaysISO(fecha, -1);
    const keyAyer = claveDe(ayer);
    const lineasAyer = monthLines(state, keyAyer).filter((l) => fechaDeLinea(l) === ayer && isSpendLine(state.structure, l));
    if (lineasAyer.length) {
      const { display, rateE4 } = state.settings;
      const porCategoria = new Map<string, number>();
      let total = 0;
      for (const l of lineasAyer) {
        const v = convertMinor(l.amountMinor, l.currency, display, rateE4);
        total += v;
        porCategoria.set(l.categoryId, (porCategoria.get(l.categoryId) ?? 0) + v);
      }
      const sumAyer = summarize(state, keyAyer, lang);
      const diasDelMes = Math.max(1, Number(ayer.slice(8, 10)));
      const mediaDiaria = sumAyer.spend / diasDelMes;
      if (total > mediaDiaria * 1.5) {
        let mayorId = "";
        let mayor = 0;
        for (const [cid, v] of porCategoria) if (v > mayor) { mayor = v; mayorId = cid; }
        const nombreMayor = categorySlices(state, keyAyer, makeNamer(state.structure, lang), lang).find((s) => s.id === mayorId)?.name ?? mayorId;
        lineas.push({
          texto: L(`Ayer gastaste ${fmt(total)}; lo mayor, ${fmt(mayor)} en ${nombreMayor}.`, `Yesterday you spent ${fmt(total)}; the biggest part, ${fmt(mayor)} on ${nombreMayor}.`),
          fechaHecho: ayer,
          fuente: ["libros.lineas"],
        });
      }
    }
  }
  // 5) La meta o el colchón, solo si se movieron contra el resumen
  // anterior. El colchón se dice en meses enteros y solo al cruzar
  // un entero, o el día de cierre del mes.
  const lectura = readAdvisor(state, key, lang, makeNamer(state.structure, lang));
  const colchonMeses = lectura.essentialsMonthly > 0 ? lectura.cushionStock / lectura.essentialsMonthly : null;
  let metaAhorrado: number | null = null;
  if (lineas.length < 3 && previo) {
    const esCierre = addDaysISO(fecha, 1).slice(5, 7) !== fecha.slice(5, 7);
    if (
      colchonMeses != null && previo.colchonMeses != null &&
      (Math.floor(colchonMeses) !== Math.floor(previo.colchonMeses) || (esCierre && colchonMeses !== previo.colchonMeses))
    ) {
      lineas.push({
        texto: L(`Tu colchón cubre ${Math.floor(colchonMeses)} ${Math.floor(colchonMeses) === 1 ? "mes" : "meses"}.`, `Your cushion covers ${Math.floor(colchonMeses)} ${Math.floor(colchonMeses) === 1 ? "month" : "months"}.`),
        fechaHecho: fecha,
        fuente: ["ahorros.colchon"],
      });
    }
  }
  // Día tranquilo: una sola línea, compuesta de lo que sí se sabe.
  if (!lineas.length) {
    lineas.push({
      texto: L("Hoy nada vence. Tu día está en calma.", "Nothing is due today. Your day is calm."),
      fechaHecho: fecha,
      fuente: ["cobros.cuotas"],
    });
  }
  return { fecha, at: new Date().toISOString(), lineas: lineas.slice(0, 3), colchonMeses, metaAhorrado };
}
