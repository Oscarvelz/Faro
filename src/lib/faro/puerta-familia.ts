/* LA PUERTA POR CLASE DE FAMILIA (territorio
 * despachado el 2026-12-21, sobre el acta de
 * precisión 2 del Corredor: la cabeza entera
 * queda en segunda opinión, desacuerdo 15,5%,
 * y tres clases abren candidatura de puerta al
 * piso del 50% por sus propias filas: deudas
 * 0 de 69, comparar 0 de 35, capacidades 0 de 5
 * con su muestra chica declarada).
 *
 * Este módulo es la mitad pura de la puerta: lee
 * el turno que la cascada dejó en silencio y,
 * cuando el voto fuerte de la cabeza cae en una
 * clase candidata, extrae del turno lo que la
 * puerta de esa familia necesita (la entidad,
 * los dos lados, el monto) y devuelve la
 * pregunta canónica de esa puerta, que la casa
 * ya responde con su voz y sus cifras. Ninguna
 * cifra nace aquí: la respuesta servida es la de
 * la puerta, y el asiento solo la acepta si la
 * familia que responde es la de la clase.
 *
 * La disciplina es la de la vara sellada: el
 * daño manda. Cada lector se abstiene ante
 * cualquier extracción que no sea entera y sin
 * rival: abstenerse cuesta resolución y nunca
 * cuesta daño. Lo que no se construye no se
 * sirve: historia, ahorros, meta, síntesis,
 * recencia, conteo, promedio, contrafactual y
 * relator quedan en segunda opinión. */

import type { LedgerState } from "./types.ts";
import { planDebts } from "./debts.ts";

export type PlanPuerta =
  | { tipo: "pregunta"; texto: string }
  | { tipo: "honesta"; entidad: string }
  | null;

/* El veredicto de la certificación (Corredor,
 * 2026-12-21, unanimidad de las tres sillas):
 * DEUDAS SUBE (resolución 63 de 100) y COMPARAR
 * SUBE (66 de 100); CAPACIDADES QUEDA en segunda
 * opinión por medida (39 de 120, el 32,5%, su
 * intervalo sin tocar el piso ni en su tope; en
 * el examen su asiento no cambió ni una fila,
 * porque los votos de sus filas corrieron bajo
 * el umbral). Daño del asiento: 0 de 365. La
 * pieza viaja como se midió, con las dos clases
 * sirviendo y capacidades votando en sombra
 * dentro de la misma pieza: su lector queda
 * escrito y sin servir, a la espera de su
 * propia medida futura. */
export const CLASES_QUE_SIRVEN = new Set(["deudas", "comparar"]);
export const PISO_VOTO_FUERTE = 0.7;

function pliega(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[¿?¡!.,;:()"«»]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface CensoDeudas {
  tarjetas: string[];   // nombres tal como el libro los escribe
  entidades: string[];  // préstamos y demás deudas con nombre
  personas: string[];   // gente del libro
}

function censoDeudas(state: LedgerState, today: string): CensoDeudas {
  const tarjetas: string[] = [];
  const entidades: string[] = [];
  for (const d of planDebts(state, today)) {
    if (d.left <= 0) continue;
    (d.card ? tarjetas : entidades).push(d.name);
  }
  const personas: string[] = [];
  for (const p of state.people ?? []) personas.push(p.name);
  for (const p of state.remitPeople ?? []) personas.push(p.name);
  return { tarjetas, entidades, personas };
}

function buscaNombre(texto: string, nombres: string[]): string | null {
  let mejor: string | null = null;
  for (const n of nombres) {
    const f = pliega(n);
    if (f && texto.includes(f) && (!mejor || f.length > pliega(mejor).length)) mejor = n;
  }
  return mejor;
}

const PALABRAS_PAGADO = /\b(pagad\w*|pagando|abonad\w*|abonando|pague|devuel\w*|devolv\w*|paid|payed|repaid|paying back|paid back)\b/;
const PARENTESCO = "(papa|mama|hermano|hermana|cunado|cunada|vecino|vecina|compadre|comadre|primo|prima|tio|tia|esposo|esposa|novio|novia|jefe|amigo|amiga|suegro|suegra|hijo|hija)";

/* — DEUDAS: la entidad y el modo (lo que queda,
 * lo pagado, el total). La puerta de deudas
 * responde sus canónicas con la cifra del libro;
 * a la persona que el libro no guarda la puerta
 * misma le contesta honesta. El banco o la
 * tarjeta con nombre ajeno es otro suelo: la
 * puerta empareja ese nombre con el préstamo
 * que sí guarda y serviría una cifra falsa, así
 * que la honesta de ese caso la compone este
 * asiento con la forma de la puerta.
 *
 * La lección del par de campo (59 distintos,
 * adjudicados uno a uno en el acta): el lector
 * NO tiene total de reserva. El voto de la
 * cabeza mira la cadena entera y este lector
 * solo ve el turno suelto, así que servir el
 * total a todo lo que no se extrae contesta
 * otra pregunta en los turnos que cuelgan de un
 * contexto. La puerta sirve solo lo que el
 * turno mismo nombra entero: la entidad, el
 * agregado, la persona, el total pedido en
 * positivo. Todo lo demás se abstiene. */
export function planDeudas(state: LedgerState, raw: string, lang: "es" | "en", today: string): PlanPuerta {
  const texto = pliega(raw);
  /* lo que esta puerta no sirve: la fecha de
   * vencimiento es de la agenda, la cuota y el
   * conteo de meses son otras preguntas, y el
   * dinero que el usuario prestó corre en
   * dirección contraria a esta familia */
  if (/\b(cuando|when|vence|vencen|due date|cuota|cuotas|mensualidad|monthly payment|installments|cuantos meses|how many months)\b/.test(texto)) return null;
  if (/\b(preste|le preste|prestado a|me debe|me deben|lent|loaned|pay back|paid back)\b/.test(texto) && !/\b(le debo|i owe)\b/.test(texto)) return null;
  const censo = censoDeudas(state, today);
  const pagado = PALABRAS_PAGADO.test(texto);
  const es = lang === "es";

  /* la pregunta por la persona: «le debo a X» */
  const mPersona = texto.match(/\b(?:le debo a|debo a|i owe)\s+([a-zñ ]+)$/);
  if (mPersona) {
    const nombrePlegado = mPersona[1].trim();
    if (/\b(banco|bank|tarjeta|card)\b/.test(nombrePlegado)) {
      const propia = nombrePropioAjeno(raw);
      return propia ? { tipo: "honesta", entidad: propia } : null;
    }
    const nombre = nombreComoEscrito(raw, nombrePlegado);
    return { tipo: "pregunta", texto: es ? `¿cuánto le debo a ${nombre}?` : `how much do I owe ${nombre}?` };
  }
  /* el parentesco en español: la puerta lo
   * contesta honesta con su propia forma; en
   * inglés la puerta contesta el total, que es
   * otra pregunta, y el asiento se abstiene */
  if (es) {
    const mPar = texto.match(new RegExp(`\\b(?:a|con) mi ${PARENTESCO}\\b`)) ??
      texto.match(/\b(?:a|con) la (sra|senora|mujer) de [a-zñ ]+$/);
    if (mPar) {
      const frase = nombreComoEscrito(raw, mPar[0].replace(/^(a|con)\s+/, ""));
      return { tipo: "pregunta", texto: `¿cuánto le debo a ${frase}?` };
    }
  }

  const tarjeta = buscaNombre(texto, censo.tarjetas);
  if (tarjeta) {
    if (pagado) return null; /* lo pagado por tarjeta no tiene canónica fiel */
    return { tipo: "pregunta", texto: es ? `¿cuánto debo de la ${tarjeta}?` : `how much do I owe on the ${tarjeta}?` };
  }
  const entidad = buscaNombre(texto, censo.entidades);
  if (entidad) {
    if (pagado) return null;
    return { tipo: "pregunta", texto: es ? `¿cuánto debo del ${entidad}?` : `how much do I owe on the ${entidad}?` };
  }

  /* el nombre ajeno con forma de banco: hace
   * falta el nombre propio, con su mayúscula en
   * el turno crudo; «bank debt» y sus primos
   * genéricos no son un banco */
  const propia = nombrePropioAjeno(raw);
  if (propia) return { tipo: "honesta", entidad: propia };

  /* LA CERCA DEL TOTAL (cuenta de la base del
   * Corredor, 2026-12-21): el turno que nombra las
   * dos clases juntas («total owed on cards and
   * loans») pide la suma de las dos, que es el
   * total; reducirlo a la primera clase servía la
   * parte por el todo en cuanto la puerta de
   * deudas dejó de disfrazarla con su total de
   * reserva. Las dos clases genéricas nombradas
   * componen el total, y su canónica es la del
   * total. (Las entidades con nombre ya se
   * resolvieron arriba; aquí solo llegan las
   * clases desnudas.) */
  if (/\b(tarjetas|cards)\b/.test(texto) && /\b(prestamos|prestamo|loans|loan)\b/.test(texto)) {
    if (pagado) return null;
    return { tipo: "pregunta", texto: es ? "¿cuánto debo en total?" : "how much do I owe in total?" };
  }
  if (/\b(tarjetas|cards)\b/.test(texto)) {
    if (pagado) return null;
    return { tipo: "pregunta", texto: es ? "¿cuánto debo en tarjetas?" : "how much do I owe on cards?" };
  }
  if (/\b(prestamos|prestamo|loans|loan)\b/.test(texto)) {
    if (pagado) return { tipo: "pregunta", texto: es ? "¿cuánto he pagado en préstamos?" : "how much have I paid on my loans?" };
    return { tipo: "pregunta", texto: es ? "¿cuánto queda del préstamo?" : "how much is left on the loan?" };
  }
  if (pagado) return null;
  /* el total solo cuando el turno lo pide en
   * positivo: la palabra total, la forma desnuda
   * de la pregunta, o el inventario de deudas
   * pendientes; un alcance («a la gente», «a los
   * bancos») pide un subtotal que no es este */
  if (/\b(a la gente|a las personas|to people|to banks|a los bancos|a mi familia|to my family)\b/.test(texto)) return null;
  if (/\btotal\b|altogether|todo lo que debo|all (my|the) debts/.test(texto)) {
    return { tipo: "pregunta", texto: es ? "¿cuánto debo en total?" : "how much do I owe in total?" };
  }
  if (/^(cuanto|que tanto) (debo|deuda|deudas)( en)?( pendientes?)?$|^what debts do i (still )?have$|^how much do i owe$|^cuanto debo$/.test(texto)) {
    return { tipo: "pregunta", texto: es ? "¿cuánto debo en total?" : "how much do I owe in total?" };
  }
  return null;
}

/* El nombre propio ajeno tras «banco» o «bank»,
 * leído del turno crudo con su mayúscula: sin
 * mayúscula no hay nombre, y las palabras
 * genéricas del oficio no cuentan como nombre. */
function nombrePropioAjeno(raw: string): string | null {
  const m = raw.match(/\b(?:banco|bank)\s+(?:de\s+)?([A-ZÁÉÍÓÚÑ][\wáéíóúñ]*(?:\s+[A-ZÁÉÍÓÚÑ][\wáéíóúñ]*)*)/);
  if (!m) return null;
  const nombre = m[1].replace(/[¿?¡!.,;:]+$/, "").trim();
  if (!nombre || /^(debt|loan|account|card|the)$/i.test(nombre)) return null;
  return nombre;
}

/* El nombre tal como el usuario lo escribió,
 * para citarlo en la canónica o en la honesta:
 * se busca su forma plegada en el turno crudo. */
function nombreComoEscrito(raw: string, plegado: string): string {
  const crudo = raw.replace(/[¿?¡!.,;:()"«»]/g, " ").replace(/\s+/g, " ").trim();
  const partes = plegado.split(" ").filter(Boolean);
  const tokens = crudo.split(" ");
  for (let i = 0; i + partes.length <= tokens.length; i++) {
    const ventana = tokens.slice(i, i + partes.length).join(" ");
    if (pliega(ventana) === plegado) return ventana;
  }
  return plegado.replace(/\b\w/g, (c) => c.toUpperCase());
}

const MESES: [string, string][] = [
  ["enero", "january"], ["febrero", "february"], ["marzo", "march"], ["abril", "april"],
  ["mayo", "may"], ["junio", "june"], ["julio", "july"], ["agosto", "august"],
  ["septiembre", "september"], ["octubre", "october"], ["noviembre", "november"], ["diciembre", "december"],
];

/* — COMPARAR: los dos lados y la dimensión. La
 * puerta compara gasto; otra dimensión se
 * abstiene. Los lados fieles son las categorías
 * del catálogo, los meses y los dos periodos
 * cortos; un lado de tarjeta o de cuenta se
 * abstiene, porque la puerta no lo compara. */
export function planComparar(
  /* ENMIENDA DE CANON (1.3.987, solo tipos): la firma
   * declaraba las categorías sin su nombre en inglés,
   * que el cuerpo ya usa y que su único llamante
   * (categoriasParaComparar, en ask2.ts) ya entrega.
   * La firma se ensancha a lo que el cuerpo supone;
   * el comportamiento no cambia en nada. */
  categorias: { id: string; nombre: string; en: string }[],
  raw: string,
  lang: "es" | "en",
): PlanPuerta {
  const texto = pliega(raw);
  if (/\b(entro|entradas|ingres\w*|recib\w*|income|earned|ahorr\w*|saved|saving)\b/.test(texto)) return null;
  const es = lang === "es";
  type Lado = { tipo: "categoria" | "mes" | "periodo"; nombre: string; en: string };
  const lados: Lado[] = [];

  const esteMes = /\beste mes\b|\bthis month\b/.test(texto);
  const mesPasado = /\bmes pasado\b|\blast month\b/.test(texto);
  if (esteMes && mesPasado) {
    return { tipo: "pregunta", texto: es ? "¿gasté más este mes o el mes pasado?" : "did I spend more this month or last month?" };
  }
  for (const [mesEs, mesEn] of MESES) {
    if (new RegExp(`\\b${mesEs}\\b`).test(texto)) lados.push({ tipo: "mes", nombre: mesEs, en: mesEn });
    else if (new RegExp(`\\b${mesEn}\\b`).test(texto)) lados.push({ tipo: "mes", nombre: mesEs, en: mesEn });
  }
  if (lados.length !== 2) {
    lados.length = 0;
    const halladas: { id: string; nombre: string; en: string }[] = [];
    for (const c of categorias) {
      if (c.nombre && texto.includes(pliega(c.nombre)) && !halladas.some((h) => pliega(h.nombre) === pliega(c.nombre))) halladas.push(c);
    }
    /* las categorías se buscan de dos en dos sin
     * repetir y sin que una contenga a la otra */
    const unicas = halladas.filter((c, i) => !halladas.some((o, j) => j !== i && pliega(o.nombre).includes(pliega(c.nombre)) && pliega(o.nombre) !== pliega(c.nombre)));
    if (unicas.length === 2) {
      const [a, b] = unicas;
      return { tipo: "pregunta", texto: es ? `¿qué gasté más, en ${a.nombre} o en ${b.nombre}?` : `what did I spend more on, ${a.en} or ${b.en}?` };
    }
    return null;
  }
  const [a, b] = lados;
  return { tipo: "pregunta", texto: es ? `¿gasté más en ${a.nombre} o en ${b.nombre}?` : `did I spend more in ${a.en} or ${b.en}?` };
}

/* — CAPACIDADES: el monto, o la entidad con su
 * verbo. Con monto, la factibilidad da el
 * veredicto y la meta da la falta, cada una con
 * su canónica probada. Sin monto, la entidad del
 * libro o la nombrada va a la puerta que
 * corresponde a su verbo, y la puerta misma
 * compone su pedido o su honesta; sin monto y
 * sin entidad, el asiento se abstiene. */
export function planCapacidades(state: LedgerState, raw: string, lang: "es" | "en", today: string): PlanPuerta {
  const texto = pliega(raw);
  const es = lang === "es";
  const falta = /\b(falta|faltan|falto|short|missing)\b/.test(texto);
  const mMonto = texto.match(/\$\s*([\d][\d.,]*)/) ?? texto.match(/\b([\d][\d.,]*)\s*(dolares|dollars|pesos|usd|bucks)\b/);
  if (mMonto) {
    const monto = mMonto[1].replace(/[.,]$/, "");
    if (falta) return { tipo: "pregunta", texto: es ? `¿cuánto me falta para $${monto}?` : `how much am I short for $${monto}?` };
    return { tipo: "pregunta", texto: es ? `¿puedo pagar $${monto}?` : `can I afford $${monto}?` };
  }
  const censo = censoDeudas(state, today);
  const entidad = buscaNombre(texto, [...censo.tarjetas, ...censo.entidades]);
  const mPara = texto.match(/\bpara\s+(?:pagar\s+)?(?:la\s+|el\s+|un\s+|una\s+)?([a-zñ ]+)$/) ??
    texto.match(/\b(?:pagar|pay)\s+(?:la\s+|el\s+|the\s+)?([a-zñ ]+)$/);
  const frase = entidad ?? (mPara ? nombreComoEscrito(raw, mPara[1].trim()) : null);
  if (!frase) return null;
  if (falta) return { tipo: "pregunta", texto: es ? `¿cuánto me falta para ${frase}?` : `how much am I short for ${frase}?` };
  if (/\b(alcanza|pagar|pago|afford|pay)\b/.test(texto)) {
    return { tipo: "pregunta", texto: es ? `¿me alcanza para pagar la ${frase}?` : `can I afford the ${frase}?` };
  }
  return null;
}
