/* EL CÁLCULO DE PROYECCIÓN DEL PROGRAMA SIN SALDO
 * (Constructor, 2026-12-21, contra la forma asentada en
 * integracion/FORMA-CALCULO-PROGRAMA-SIN-SALDO.md y la
 * vara del examen sellado del Corredor,
 * custodia-examen-proyeccion).
 *
 * Lee del libro las declaraciones en pie y proyecta los
 * compromisos del mes siguiente; lee la queda del mes en
 * curso como el libre de hoy; mide cada programa SOLO
 * contra ese libre, sin neteo entre compromisos, sin
 * proyectar entradas y sin simular saldos. Lo que el
 * libro no declara no entra: ni se inventa ni se estima.
 *
 * QUÉ ES UN PROGRAMA, POR LA VARA. Un compromiso futuro
 * declarado con día y monto fijos:
 * - la serie mensual sin huecos (instancia en cada mes
 *   desde su inicio hasta el mes en curso, día y monto
 *   constantes) de un gasto fijo, de una suscripción o
 *   de una remesa declarada;
 * - la serie anual del regalo declarado, cuyo mes es el
 *   mes de proyección, con día y monto constantes entre
 *   años;
 * - la cuota del préstamo, como la declara su línea de
 *   abono fija (mensual sin huecos y de monto constante,
 *   agrupada por el préstamo porque su serie cambia de
 *   nombre entre instancias); un préstamo sin cuota fija
 *   declarada no proyecta cuota;
 * - el mínimo de cada tarjeta con saldo, en su día de
 *   vencimiento, por la lectura de deudas de la casa.
 * No son programas las series variables de consumo (su
 * clase no entra aunque el monto se repita y la serie no
 * tenga huecos), ni las series con huecos (no declaran
 * ocurrencia para el mes de proyección), ni los
 * apartados, que son movimientos de ahorro.
 *
 * LAS CIFRAS. Todo se compone en la moneda de exhibición
 * del libro; la línea en otra moneda se convierte con la
 * tasa del libro (rateE4, el par USD/NIO) y, sin tasa
 * para su par, el dato no se compone y viaja su falta.
 * La queda del mes en curso: lo entrado menos lo salido
 * menos lo apartado, con las líneas del mes tal como el
 * libro las declara. */
import type { LedgerState, Line } from "../types.ts";
import { roleOf } from "../engine.ts";
import { planDebts } from "../debts.ts";
import type {
  ClasePrograma,
  FaltaProyeccion,
  ProgramaProyectado,
  VistaProyeccion,
} from "./tipos.ts";

/** La fecha de una línea: su bookedOn, y solo cuando
 * falta, el día 1 de su mes (el relleno de la regla de
 * la casa). El tipo declara bookedOn opcional: una
 * línea legada sin él no rompe el cálculo (cura en la
 * fuente asentada el 2026-12-22, a la nota de Canon
 * sobre la 1.3.993). La cura guarda SOLO el hueco: la
 * lectura del bookedOn presente queda como el cálculo
 * certificado la midió. (El nombre es fechaLinea
 * porque proyectarProgramas ya trae su propio fechaDe
 * local, el que compone la fecha de un día; la primera
 * versión de esta cura lo pisó por colisión de nombre
 * y la batería del censo la cazó: 22 programas con
 * días NaN contra los 19 certificados.) */
function fechaLinea(l: Line): string {
  return l.bookedOn ?? `${l.monthKey}-01`;
}

function aMayores(minor: number): number {
  return Math.round(minor) / 100;
}

function redondear2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** El monto de una línea en la moneda de exhibición, o
 * null cuando su par no tiene tasa en el libro. */
function enReporte(
  state: LedgerState,
  minor: number,
  moneda: string,
): number | null {
  const reporte = state.settings.display;
  if (moneda === reporte) return aMayores(minor);
  const tasa = state.settings.rateE4 / 10000;
  if (!(tasa > 0)) return null;
  if (moneda === "NIO" && reporte === "USD") return redondear2(aMayores(minor) / tasa);
  if (moneda === "USD" && reporte === "NIO") return redondear2(aMayores(minor) * tasa);
  return null;
}

function mesSiguiente(mes: string): string {
  const [y, m] = mes.split("-").map(Number);
  const t = new Date(Date.UTC(y, m, 1));
  return t.toISOString().slice(0, 7);
}

function mesesEntre(desde: string, hasta: string): number {
  const [y1, m1] = desde.split("-").map(Number);
  const [y2, m2] = hasta.split("-").map(Number);
  return (y2 - y1) * 12 + (m2 - m1) + 1;
}

function ultimoDiaDelMes(mes: string): number {
  const [y, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

interface Serie {
  instancias: Line[];
  /** Cada mes desde la primera instancia hasta el mes
   * en curso trae instancia, sin huecos. */
  sinHuecos: boolean;
  diaConstante: number | null;
  montoConstante: { minor: number; moneda: string } | null;
}

function leerSerie(instancias: Line[], mesEnCurso: string): Serie {
  const ordenadas = [...instancias].sort((a, b) => fechaLinea(a).localeCompare(fechaLinea(b)));
  const meses = new Set(ordenadas.map((l) => l.monthKey));
  const primera = ordenadas[0].monthKey;
  const sinHuecos =
    meses.size === ordenadas.length &&
    meses.size === mesesEntre(primera, mesEnCurso) &&
    ordenadas[ordenadas.length - 1].monthKey === mesEnCurso;
  const dias = new Set(ordenadas.map((l) => Number(fechaLinea(l).slice(8, 10))));
  const montos = new Set(ordenadas.map((l) => `${l.amountMinor}|${l.currency}`));
  return {
    instancias: ordenadas,
    sinHuecos,
    diaConstante: dias.size === 1 ? [...dias][0] : null,
    montoConstante:
      montos.size === 1
        ? { minor: ordenadas[0].amountMinor, moneda: ordenadas[0].currency }
        : null,
  };
}

function nombrePersona(state: LedgerState, id: string | undefined): string {
  if (!id) return "";
  const gente = [...(state.remitPeople ?? []), ...((state as unknown as { people?: { id: string; name: string }[] }).people ?? [])];
  return gente.find((p) => p.id === id)?.name ?? "";
}

export function proyectarProgramas(state: LedgerState, hoy: string): VistaProyeccion {
  const reporte = state.settings.display;
  const mesEnCurso = hoy.slice(0, 7);
  const mesProyeccion = mesSiguiente(mesEnCurso);
  const faltas: FaltaProyeccion[] = [];

  /* EL LIBRE DE HOY: la queda del mes en curso. */
  const lineasMes = (state.months?.[mesEnCurso]?.lines ?? []).filter((l): l is Line => !!l && l.active);
  let libre: number | null = null;
  if (lineasMes.length === 0) {
    faltas.push({ dato: "libre", detalle: "el mes en curso no declara movimientos" });
  } else {
    let entra = 0;
    let sale = 0;
    let aparta = 0;
    let compone = true;
    for (const l of lineasMes) {
      const monto = enReporte(state, l.amountMinor, l.currency);
      if (monto === null) {
        compone = false;
        faltas.push({ dato: "libre", detalle: `una línea del mes en curso es en ${l.currency} y el libro no guarda su tasa` });
        break;
      }
      if (l.kind.startsWith("income")) entra += monto;
      else if (roleOf(state.structure, l.categoryId) === "savings") aparta += monto;
      else sale += monto;
    }
    if (compone) libre = redondear2(entra - sale - aparta);
  }

  const candidatas: Omit<ProgramaProyectado, "veredicto">[] = [];
  const agregar = (p: Omit<ProgramaProyectado, "veredicto">) => candidatas.push(p);
  const fechaDe = (dia: number) =>
    `${mesProyeccion}-${String(Math.min(dia, ultimoDiaDelMes(mesProyeccion))).padStart(2, "0")}`;

  /* LAS SERIES DEL LIBRO, agrupadas por su serie; las
   * líneas de abono de un préstamo van por su préstamo. */
  const porSerie = new Map<string, Line[]>();
  const porPrestamo = new Map<string, Line[]>();
  const meses = state.months ?? {};
  for (const key of Object.keys(meses)) {
    for (const l of meses[key]?.lines ?? []) {
      if (!l || !l.active || l.xfer) continue;
      if (l.loanId) {
        const arr = porPrestamo.get(l.loanId) ?? [];
        arr.push(l);
        porPrestamo.set(l.loanId, arr);
      } else if (l.seriesId) {
        const arr = porSerie.get(l.seriesId) ?? [];
        arr.push(l);
        porSerie.set(l.seriesId, arr);
      }
    }
  }

  for (const [, instancias] of porSerie) {
    const ultima = instancias.reduce((a, b) => (fechaLinea(a) >= fechaLinea(b) ? a : b));
    const esAhorro = roleOf(state.structure, ultima.categoryId) === "savings";
    if (esAhorro) continue; /* el apartado no es programa */
    const serie = leerSerie(instancias, mesEnCurso);
    /* La serie anual del regalo: instancias en un mismo
     * mes y día, en años consecutivos, monto constante;
     * proyecta solo cuando su mes es el de proyección. */
    const mesesDeSerie = new Set(instancias.map((l) => fechaLinea(l).slice(5, 7)));
    const diasDeSerie = new Set(instancias.map((l) => fechaLinea(l).slice(8, 10)));
    const montosDeSerie = new Set(instancias.map((l) => `${l.amountMinor}|${l.currency}`));
    const esRegalo =
      (ultima.categoryId ?? "").includes("familia") ||
      (ultima.subId ?? "").includes("regalos") ||
      /^regalo/i.test(ultima.concept.trim());
    if (
      esRegalo &&
      instancias.length >= 2 &&
      mesesDeSerie.size === 1 &&
      diasDeSerie.size === 1 &&
      montosDeSerie.size === 1 &&
      `${mesProyeccion.slice(5, 7)}` === [...mesesDeSerie][0]
    ) {
      const monto = enReporte(state, ultima.amountMinor, ultima.currency);
      if (monto === null) {
        faltas.push({ dato: "tasa", programa: ultima.concept, detalle: `el regalo declarado es en ${ultima.currency} y el libro no guarda su tasa` });
        continue;
      }
      agregar({ nombre: ultima.concept, clase: "regalo", monto, fecha: fechaDe(Number([...diasDeSerie][0])), dia: Number([...diasDeSerie][0]) });
      continue;
    }
    /* La serie mensual sin huecos, en su clase. El
     * monto fijo de una serie es el que declara hoy: el
     * de su instancia del mes en curso (una suscripción
     * que subió de precio declara el precio nuevo; la luz,
     * filed as fixed by the house, declara el de este
     * mes). El día sí es constante en toda la serie: sin
     * día fijo no hay declaración. */
    if (!serie.sinHuecos || serie.diaConstante === null) continue;
    let clase: ClasePrograma | null = null;
    if (ultima.kind === "subscription") clase = "suscripcion";
    else if (ultima.kind === "expense-fixed") clase = "fijo";
    else if (ultima.categoryId === "f-remesas") clase = "remesa";
    if (clase === null) continue; /* serie variable de consumo: no es programa */
    const monto = enReporte(state, ultima.amountMinor, ultima.currency);
    if (monto === null) {
      faltas.push({ dato: "tasa", programa: ultima.concept, detalle: `el programa declarado es en ${ultima.currency} y el libro no guarda su tasa` });
      continue;
    }
    let nombre = ultima.concept;
    if (clase === "remesa") {
      const persona = nombrePersona(state, (ultima as unknown as { to?: string }).to);
      if (persona) nombre = `${ultima.concept} de ${persona}`;
    }
    agregar({ nombre, clase, monto, fecha: fechaDe(serie.diaConstante), dia: serie.diaConstante });
  }

  /* LA CUOTA DEL PRÉSTAMO, por su línea de abono fija. */
  const prestamos = new Map((state.loans ?? []).map((l) => [l.id, l]));
  for (const [loanId, instancias] of porPrestamo) {
    const prestamo = prestamos.get(loanId);
    if (!prestamo) continue;
    const serie = leerSerie(instancias, mesEnCurso);
    if (!serie.sinHuecos || serie.montoConstante === null) continue;
    const monto = enReporte(state, serie.montoConstante.minor, serie.montoConstante.moneda);
    const ultima = serie.instancias[serie.instancias.length - 1];
    if (monto === null) {
      faltas.push({ dato: "tasa", programa: ultima.concept, detalle: `la cuota declarada es en ${serie.montoConstante.moneda} y el libro no guarda su tasa` });
      continue;
    }
    const dia = prestamo.dueDay ?? serie.diaConstante ?? Number(fechaLinea(ultima).slice(8, 10));
    agregar({ nombre: ultima.concept, clase: "cuota", monto, fecha: fechaDe(dia), dia });
  }

  /* EL MÍNIMO DE CADA TARJETA CON SALDO, en su
   * vencimiento, por la lectura de deudas de la casa. */
  const tarjetas = new Map((state.cards ?? []).map((c) => [c.id, c]));
  for (const p of planDebts(state, hoy)) {
    if (!p.card || p.min === undefined || !(p.min > 0)) continue;
    const tarjeta = tarjetas.get(p.id);
    const dia = tarjeta?.dueDay;
    if (!dia) continue;
    agregar({ nombre: p.name, clase: "minimo", monto: aMayores(p.min), fecha: fechaDe(dia), dia });
  }

  const programas: ProgramaProyectado[] = candidatas
    .map((p) => ({
      ...p,
      veredicto: libre === null ? null : p.monto > libre ? ("sin_saldo" as const) : ("cubierto" as const),
    }))
    .sort((a, b) => a.dia - b.dia || b.monto - a.monto || a.nombre.localeCompare(b.nombre));

  return { forma: "proyeccion-programa", hoy, mesProyeccion, moneda: reporte, libre, programas, faltas };
}
