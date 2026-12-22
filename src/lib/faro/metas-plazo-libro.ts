/* LA META CON PLAZO EN LA FORMA REAL DEL LIBRO
 * (Paso 3, frente del cubo 2, primer corte, 2026-12-22).
 *
 * El modelo sellado en ❄️ (duet/modelo-metas-plazo-v1, en
 * src/lib/faro/metas-plazo/) lee un libro plano: la declaración
 * de la meta con su blanco y su plazo, y los apartados que la
 * nombran. La casa lo construye en su forma real: la declaración
 * es la línea de ahorro que lleva el blanco (targetMinor), el
 * plazo vive en esa misma línea (Line.plazo), y el apartado de
 * la serie se suma con la ley del stock de ahorros de la casa
 * (la foto manda y los depósitos posteriores suman, cada línea
 * convertida a la moneda de muestra con la tasa del libro) más
 * las cercas del modelo, que el stock no trae: la fecha con
 * forma y no real sale por su falta y no suma, y el apartado
 * futuro no cuenta. Las fórmulas y los nombres de las faltas
 * son los del modelo; la lectura no muta el libro.
 *
 * Mapeos declarados, donde la forma real no es la plana:
 * - El apartado en otra moneda se convierte con la tasa del
 *   libro: el banco de precisión lo nombra en su LEEME como la
 *   ley de la forma real de la casa (el papel suma tal cual).
 * - La identidad de la meta es su serie, no su nombre: dos
 *   series con el mismo nombre caen en la cerca de duplicada
 *   del modelo, y el apartado de una serie no entra en otra
 *   aunque el nombre se parezca. */
import type { LedgerState, Line } from "./types.ts";
import { convertMinor } from "./money.ts";

export type MetaPlazoPosicion = {
  nombre: string;
  moneda: string;
  blanco: number;
  apartado: number;
  restante: number;
  inicio: string;
  plazo: string;
  diasRestantes: number;
  ritmoDiarioNecesario: number | null;
  estado: "cumplida" | "en_curso" | "vencida";
  serie: string;
};

export type MetaPlazoFalta = {
  dato: "meta" | "fecha" | "monto" | "plazo" | "meta_duplicada";
  detalle: string;
};

export type SombraMetasPlazo = {
  posiciones: number;
  faltas: number;
  declaraciones: number;
};

const FORMA_FECHA = /^\d{4}-\d{2}-\d{2}$/;

function esReal(fecha: string): boolean {
  if (!FORMA_FECHA.test(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const diasMes = [31, (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= diasMes[mes - 1];
}

function diasEntre(desde: string, hasta: string): number {
  const a = Date.UTC(Number(desde.slice(0, 4)), Number(desde.slice(5, 7)) - 1, Number(desde.slice(8, 10)));
  const b = Date.UTC(Number(hasta.slice(0, 4)), Number(hasta.slice(5, 7)) - 1, Number(hasta.slice(8, 10)));
  return Math.round((b - a) / 86_400_000);
}

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** La fecha de la línea por la regla de la casa. */
function fechaLinea(l: Line): string {
  return l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn : `${l.monthKey}-01`;
}

/** El día que el stock mira para ordenar foto y depósitos: la
 * fecha de asiento si es del mes; si no, ninguno. */
function diaStock(l: Line): string {
  return l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn : "";
}

function rolDe(state: LedgerState, categoryId: string): string {
  return state.structure.categories.find((c) => c.id === categoryId)?.role ?? "";
}

type Vista = { l: Line; month: string; fecha: string };

/** La lectura de las metas con plazo del libro, a hoy. */
export function leerMetasPlazoLibro(
  state: LedgerState,
  hoy: string,
  nombreDe: (id: string) => string,
): { posiciones: MetaPlazoPosicion[]; faltas: MetaPlazoFalta[]; declaraciones: number } {
  const faltas: MetaPlazoFalta[] = [];
  const hoyKey = hoy.slice(0, 7);
  const { display, rateE4 } = state.settings;
  // La caminata del libro, una sola vez, en su orden: las líneas
  // de ahorro vivas hasta el mes de hoy, con su serie.
  const porSerie = new Map<string, Vista[]>();
  const meses = Object.keys(state.months).sort();
  for (const key of meses) {
    if (key > hoyKey) continue;
    for (const l of state.months[key].lines) {
      if (!l.active || l.rest) continue;
      if (rolDe(state, l.categoryId) !== "savings") continue;
      const sid = l.seriesId || l.id;
      const arr = porSerie.get(sid) ?? [];
      arr.push({ l, month: key, fecha: fechaLinea(l) });
      porSerie.set(sid, arr);
    }
  }
  const nombresVistos = new Set<string>();
  const posiciones: MetaPlazoPosicion[] = [];
  let declaraciones = 0;
  for (const [sid, vistas] of porSerie) {
    // La declaración de la serie: su primera línea con blanco.
    const declV = vistas.find((v) => v.l.targetMinor !== undefined && Number.isFinite(v.l.targetMinor));
    if (!declV) continue;
    declaraciones++;
    const decl = declV.l;
    const nombre = (decl.note ?? "").trim() || (decl.concept ?? "").trim() || nombreDe(decl.subId ?? decl.categoryId);
    if (!nombre) {
      faltas.push({ dato: "meta", detalle: `La declaración de la serie ${sid} no nombra su meta y no entró en esta lectura.` });
      continue;
    }
    const inicio = declV.fecha;
    if (!esReal(inicio)) {
      if (FORMA_FECHA.test(inicio)) {
        faltas.push({ dato: "fecha", detalle: `La fecha de la declaración de la meta «${nombre}» no es un día real y la meta no entró en esta lectura.` });
      }
      continue;
    }
    if (typeof decl.targetMinor !== "number" || !Number.isFinite(decl.targetMinor) || decl.targetMinor <= 0) {
      faltas.push({ dato: "monto", detalle: `El blanco de la meta «${nombre}» no es una cifra finita y positiva y la meta no entró en esta lectura.` });
      continue;
    }
    if (decl.plazo === undefined) continue; // La meta sin plazo no aparece en esta lectura: su ritmo no existe, declarado.
    if (!esReal(decl.plazo)) {
      if (FORMA_FECHA.test(decl.plazo)) {
        faltas.push({ dato: "fecha", detalle: `El plazo de la meta «${nombre}» no es un día real y la meta no entró en esta lectura.` });
      }
      continue;
    }
    if (decl.plazo <= inicio) {
      faltas.push({ dato: "plazo", detalle: `El plazo de la meta «${nombre}» no es posterior a su inicio y la meta no entró en esta lectura.` });
      continue;
    }
    if (nombresVistos.has(nombre)) {
      faltas.push({ dato: "meta_duplicada", detalle: `La meta «${nombre}» ya estaba declarada; vale la primera y esta no entró.` });
      continue;
    }
    nombresVistos.add(nombre);
    // El apartado de la serie, con la ley del stock y las cercas
    // del modelo: la última foto manda; los depósitos tras ella
    // suman; la fecha imposible se nombra y no suma; el futuro
    // no cuenta.
    let fotoIdx = -1;
    let fotoMinor = 0;
    let fotoMonth = "";
    let fotoDia = "";
    vistas.forEach((v, i) => {
      if (typeof v.l.balanceMinor === "number" && Number.isFinite(v.l.balanceMinor) && esReal(v.fecha)) {
        fotoIdx = i;
        fotoMinor = convertMinor(v.l.balanceMinor, v.l.balanceCurrency || v.l.currency, display, rateE4);
        fotoMonth = v.month;
        fotoDia = diaStock(v.l);
      }
    });
    let apartadoMinor = fotoIdx >= 0 ? fotoMinor : 0;
    vistas.forEach((v, i) => {
      if (i === fotoIdx) return;
      if (typeof v.l.balanceMinor === "number" && Number.isFinite(v.l.balanceMinor)) return; // una foto superada ya está dentro de la última
      if (!esReal(v.fecha)) {
        if (FORMA_FECHA.test(v.fecha)) {
          faltas.push({ dato: "fecha", detalle: `La fecha del apartado de la meta «${nombre}» no es un día real y el apartado no entró.` });
        }
        return;
      }
      if (v.fecha > hoy) return;
      if (fotoIdx >= 0) {
        const dia = diaStock(v.l);
        const trasFoto = v.month > fotoMonth || (v.month === fotoMonth && dia !== "" && fotoDia !== "" && dia > fotoDia);
        if (!trasFoto) return;
      }
      if (typeof v.l.amountMinor !== "number" || !Number.isFinite(v.l.amountMinor)) return;
      apartadoMinor += convertMinor(v.l.amountMinor, v.l.currency, display, rateE4);
    });
    const moneda = decl.currency;
    const blanco = redondear2(decl.targetMinor / 100);
    const apartado = redondear2(convertMinor(apartadoMinor, display, moneda, rateE4) / 100);
    const restante = redondear2(Math.max(0, blanco - apartado));
    const diasRestantes = Math.max(0, diasEntre(hoy, decl.plazo));
    const cumplida = apartado >= blanco;
    const vencida = !cumplida && hoy >= decl.plazo;
    posiciones.push({
      nombre,
      moneda,
      blanco,
      apartado,
      restante,
      inicio,
      plazo: decl.plazo,
      diasRestantes,
      ritmoDiarioNecesario: vencida ? null : diasRestantes > 0 ? redondear2(restante / diasRestantes) : 0,
      estado: cumplida ? "cumplida" : vencida ? "vencida" : "en_curso",
      serie: sid,
    });
  }
  return { posiciones, faltas, declaraciones };
}

/** La sombra del corte: la lectura contada, sin servir nada por sí misma. */
export function metasPlazoSombra(
  state: LedgerState,
  hoy: string,
  nombreDe: (id: string) => string,
): { sombra: SombraMetasPlazo; posiciones: MetaPlazoPosicion[]; faltas: MetaPlazoFalta[] } {
  const r = leerMetasPlazoLibro(state, hoy, nombreDe);
  return {
    sombra: { posiciones: r.posiciones.length, faltas: r.faltas.length, declaraciones: r.declaraciones },
    posiciones: r.posiciones,
    faltas: r.faltas,
  };
}
