/* ============================================================================
 * arnes/correr-v2.mjs — SUCESOR DECLARADO de correr.mjs, hecho despues de la corrida.
 * Solo captura mas de lo que la tarjeta pinta: monto de cada pieza, nota, boton
 * de registrar y puertas. No cambia ninguna decision; cotejo-v2.py lo comprueba
 * campo por campo contra respuestas.json.
 * Puerto fiel de ask-box.tsx (Faro 1.3.1059, líneas 440-1090)
 *
 * Uso:
 *   node arnes/correr.mjs <carpeta_libro> <salida.json> [--sin-cabeza <cabeza>]
 *
 * Reglas:
 * - Usa la copia instrumentada /workspace/faro-arnes-1059 (sin tocar faro-src-1059).
 * - Rechaza cualquier libro contado (M1..M6 o bajo libros/) salvo que exista
 *   SELLO.txt en esa carpeta y coincidan todos los sha256 (mundo, libro,
 *   turnos, claves y este arnés).
 * - Libro y sesión frescos por hilo (y por turno cuando hilo === null).
 * - IDs y reloj deterministas (+1 minuto por turno): dos corridas producen
 *   exactamente los mismos bytes.
 * ============================================================================ */

import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
const ARNES_SRC_ROOT = process.env.FARO_ARNES_SRC ?? "/workspace/faro-arnes-1188";
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const mapped = new URL("file://" + ARNES_SRC_ROOT + "/src/" + specifier.slice(2)).href;
      try {
        return nextResolve(mapped, context);
      } catch {
        return nextResolve(mapped + ".ts", context);
      }
    }
    try {
      return nextResolve(specifier, context);
    } catch (err) {
      if ((specifier.startsWith("./") || specifier.startsWith("../")) && !specifier.endsWith(".ts") && !specifier.endsWith(".js") && !specifier.endsWith(".mjs")) {
        return nextResolve(specifier + ".ts", context);
      }
      throw err;
    }
  },
});

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const SELF_PATH = fileURLToPath(import.meta.url);
const SRC = process.env.FARO_ARNES_SRC ?? "/workspace/faro-arnes-1188";
const PESOS_DIR = process.env.FARO_PESOS_DIR ?? join(SRC, "public");

const HEAD_NAMES = ["oido", "forma", "familia-segunda", "ciudadano", "oido-chico", "oido-4"];

function parseArgs(argv) {
  const pos = [];
  let sinCabeza = null;
  let libroArg = null;
  let mundoArg = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--sin-cabeza") sinCabeza = argv[++i] ?? null;
    else if (argv[i] === "--libro") libroArg = argv[++i] ?? null;
    else if (argv[i] === "--mundo") mundoArg = argv[++i] ?? null;
    else pos.push(argv[i]);
  }
  if (pos.length < 2) {
    console.error("Uso: node arnes/correr.mjs <carpeta_usuario> <salida.json> [--libro <ruta>] [--mundo <ruta>] [--sin-cabeza <cabeza>]");
    process.exit(2);
  }
  if (sinCabeza && !HEAD_NAMES.includes(sinCabeza)) {
    console.error(`Cabeza desconocida: ${sinCabeza}. Válidas: ${HEAD_NAMES.join(", ")}`);
    process.exit(2);
  }
  return { carpeta: resolve(pos[0]), salida: resolve(pos[1]), sinCabeza, libroArg, mundoArg };
}

function sha256File(p) {
  return createHash("sha256").update(readFileSync(p)).digest("hex");
}

function checkSealIfCounted(carpeta, libroPath, mundoPath, turnosPath) {
  const base = basename(carpeta);
  const isEnsayo = base === "ensayo" || carpeta.includes("/ensayo/");
  const isCounted = !isEnsayo && (/^U\d\d$/i.test(base) || carpeta.includes("/usuarios/"));
  if (!isCounted) return;
  const rootDir = resolve(HERE, "..");
  const selloPath = join(rootDir, "SELLO.txt");
  if (!existsSync(selloPath)) {
    console.error(`BLOQUEADO: falta SELLO.txt en ${rootDir}. No se corre el Asesor sin sello.`);
    process.exit(5);
  }
  const lines = readFileSync(selloPath, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  const map = new Map();
  for (const line of lines) {
    const m = line.match(/^([a-f0-9]{64})\s+(.+)$/i);
    if (m) map.set(m[2].trim(), m[1].toLowerCase());
  }
  const required = [
    ["libro/mundo.json", mundoPath],
    ["libro/libro.json", libroPath],
    [`usuarios/${base}/turnos.json`, turnosPath],
    [`usuarios/${base}/claves.json`, join(carpeta, "claves.json")],
    ["arnes/correr.mjs", join(HERE, "correr.mjs")],
  ];
  for (const [label, p] of required) {
    if (!existsSync(p)) {
      console.error(`BLOQUEADO: falta ${label} (${p}).`);
      process.exit(5);
    }
    const expected = map.get(label);
    const actual = sha256File(p);
    if (!expected || expected !== actual) {
      console.error(`BLOQUEADO: SELLO.txt no coincide para ${label} (esperado=${expected ?? "ausente"}, actual=${actual}).`);
      process.exit(5);
    }
  }
}

const { carpeta, salida, sinCabeza, libroArg, mundoArg } = parseArgs(process.argv.slice(2));
const rootDir = resolve(HERE, "..");
const mundoPath = mundoArg ? resolve(mundoArg) : (existsSync(join(carpeta, "mundo.json")) ? join(carpeta, "mundo.json") : join(rootDir, "libro", "mundo.json"));
const libroPath = libroArg ? resolve(libroArg) : (existsSync(join(carpeta, "libro.json")) ? join(carpeta, "libro.json") : join(rootDir, "libro", "libro.json"));
const turnosPath = join(carpeta, "turnos.json");

const mundo = JSON.parse(readFileSync(mundoPath, "utf8"));
checkSealIfCounted(carpeta, libroPath, mundoPath, turnosPath);
const libroBase = JSON.parse(readFileSync(libroPath, "utf8"));
const turnos = JSON.parse(readFileSync(turnosPath, "utf8"));

// Head telemetry + true ablation hook installed BEFORE importing app modules
function emptyHeadStats() {
  return {
    oido: { llamadas: 0, votos: 0, abstenciones: 0, detalle: [] },
    forma: { llamadas: 0, votos: 0, abstenciones: 0, detalle: [] },
    "familia-segunda": { llamadas: 0, votos: 0, abstenciones: 0, detalle: [] },
    ciudadano: { llamadas: 0, votos: 0, abstenciones: 0, detalle: [] },
    "oido-chico": { llamadas: 0, votos: 0, abstenciones: 0, detalle: [] },
    "oido-4": { llamadas: 0, votos: 0, abstenciones: 0, detalle: [] },
  };
}
let turnHeadStats = emptyHeadStats();
const totalHeadStats = emptyHeadStats();

globalThis.__FARO_HEADS__ = {
  disabled: sinCabeza ? { [sinCabeza]: true } : {},
  record(head, voted, value) {
    for (const bucket of [turnHeadStats[head], totalHeadStats[head]]) {
      bucket.llamadas += 1;
      if (voted) bucket.votos += 1;
      else bucket.abstenciones += 1;
      if (bucket === turnHeadStats[head]) bucket.detalle.push(value);
    }
  },
};

const load = (p) => import(pathToFileURL(SRC + p).href);
const { formatMoney: __fmtMoney } = await load("/src/lib/faro/money.ts");
const { makeNamer, isLedgerDeep } = await load("/src/lib/faro/defaults.ts");
if (!isLedgerDeep(libroBase)) {
  console.error(`ERROR: ${libroPath} no pasa isLedgerDeep de 1.3.1188.`);
  process.exit(4);
}

const ask2 = await load("/src/lib/faro/ask2.ts");
const { answerBankQuestion, answerFollowUp, classifyBankQuestion, convoAfterFollowUp, convoTurnoMuerto } = ask2;
const { alPreguntar, sesionVacia, aplicarTurno, esAfirmacion, esCancelacion, esNegacion, registrarActoDeTarjeta } = await load("/src/lib/faro/libreta.ts");
const { cargarChico, cargarOido4, antesDelMotor, despuesDelMotor, vale, dicho } = await load("/src/lib/faro/oidos-limpios.js");
const { parsePrograma, parseRelato, parseRelatoRespuesta } = await load("/src/lib/faro/relato.ts");
const { parseOrden, parseOrdenRespuesta, esRefinamientoOrden } = await load("/src/lib/faro/orden.ts");
const { crearInicio, crearRespuesta, crearDesdeRelato } = await load("/src/lib/faro/crear.ts");
const { settleRelatoDrafts } = await load("/src/lib/faro/relato-settle.ts");
const { settleProgramaDrafts } = await load("/src/lib/faro/programa-settle.ts");
const { applyOrdenDraft } = await load("/src/lib/faro/orden-settle.ts");
const { applyCrearDraft, locatePendingLine, rawNameFor } = await load("/src/lib/faro/crear-settle.ts");
const { acuseSolo, acuseLine } = await load("/src/lib/faro/acuse.ts");
const { analizarEntrega } = await load("/src/lib/faro/expediente/mapa-entrega.ts");
const { planExpediente, ajustarPlan } = await load("/src/lib/faro/expediente/canon.ts");
const { cleanAdvisorName, renameQuestion, renameAskBack } = await load("/src/lib/faro/advisorname.ts");
const { askPatternsOf, forgetAlias, touchAlias, aliasIn } = await load("/src/lib/faro/asklearn.ts");
const { foldQ } = await load("/src/lib/faro/lexicon.ts");
const { cabezaOidoCargar } = await load("/src/lib/faro/cabeza-oido.ts");
const { cabezaCiudadanoCargar } = await load("/src/lib/faro/cabeza-ciudadano.ts");
const { cabezaFormaCargar } = await load("/src/lib/faro/cabeza-forma.ts");
const { cabezaFamiliaSegundaCargar } = await load("/src/lib/faro/cabeza-familia-segunda.ts");

// Load weights ONLY for non-ablated heads (double guarantee of real ablation)
const loaders = {
  oido: cabezaOidoCargar,
  ciudadano: cabezaCiudadanoCargar,
  forma: cabezaFormaCargar,
  "familia-segunda": cabezaFamiliaSegundaCargar,
};
for (const h of ["oido", "forma", "familia-segunda", "ciudadano"]) {
  if (sinCabeza === h) continue;
  loaders[h](JSON.parse(readFileSync(join(PESOS_DIR, `cabeza-${h}`, "pesos.json"), "utf8")));
}
if (sinCabeza !== "oido-chico") {
  cargarChico(JSON.parse(readFileSync(join(PESOS_DIR, "oido-chico-2", "pesos.json"), "utf8")));
}
if (sinCabeza !== "oido-4") {
  cargarOido4(JSON.parse(readFileSync(join(PESOS_DIR, "oido-4", "pesos.json"), "utf8")));
}

function esAfirmacionTarjeta(raw) {
  if (esAfirmacion(raw)) return true;
  const f = foldQ(raw).replace(/[.!¡¿?]+$/g, "").trim();
  return /^(si{2,}|si anotalo|si anotarlo|dale si|si dale|si porfa|si por favor)$/.test(f);
}
const COLAS_CORRECCION = ["por favor", "de verdad", "nada mas", "porfa", "porfis", "xfa", "pls", "please", "eso", "seguro", "urgente", "ayuda", "lol", "jaja", "ahi", "pues", "bro", "mijo"];
const RELLENO_CONCEPTO = new Set(["en", "de", "del", "el", "la", "los", "las", "un", "una", "al", "a"]);
const NO_CONCEPTO = new Set(["cuanto", "cuanta", "cuantos", "cuantas", "que", "cual", "cuales", "ayer", "anteayer", "antier", "hoy", "manana", "dolares", "dollar", "dollars", "usd", "cordobas", "pesos", "gaste", "pague", "compre", "eche", "recibi", "cobre", "si", "no"]);
function correccionDeTarjeta(raw, monedaBorrador) {
  if (/[?¿]/.test(raw)) return null;
  const f0 = foldQ(raw).trim();
  if (/\b(cuanto|cuanta|cuantos|cuantas|cual|cuales)\b/.test(f0)) return null;
  if (esAfirmacionTarjeta(raw) || esNegacion(raw)) return null;
  let f = f0.replace(/(\d),(\d)/g, "$1§$2").replace(/,/g, " ").replace(/\s+/g, " ").replace(/[.!¡]+$/g, "").trim();
  for (;;) {
    const cola = COLAS_CORRECCION.find((c) => f === c || f.endsWith(` ${c}`));
    if (!cola || f === cola) break;
    f = f.slice(0, f.length - cola.length).trim();
  }
  const m = f.match(/^(?:(no)\s+)?(fueron|fue|era|eran|son|es|espera)\s+(.+)$/)
    ?? f.match(/^(perdon|perrdon)\s+(?:fueron|fue|era|eran|son|es)\s+(.+)$/)
    ?? f.match(/^mejor\s+(?:dicho\s+)?(.+)$/)
    ?? f.match(/^espera\s+(.+)$/);
  if (!m) return null;
  const resto = (m[3] ?? m[2] ?? m[1]).replace(/§/g, ",").trim();
  if (!resto) return null;
  const dias = resto === "ayer" ? -1 : resto === "anteayer" || resto === "antier" ? -2 : resto === "hoy" ? 0 : null;
  if (dias !== null) return { campo: "fecha", dias };
  const cifra = resto.match(/^\$?\s*(\d+(?:[.,]\d{1,2})?)\s*(dolares|dollar|dollars|usd|cordobas|pesos)?$/);
  if (cifra) {
    const monedaNombrada = cifra[2] === "cordobas" ? "NIO" : cifra[2] ? "USD" : null;
    if (monedaNombrada && monedaNombrada !== monedaBorrador) return null;
    return { campo: "monto", minor: Math.round(parseFloat(cifra[1].replace(",", ".")) * 100) };
  }
  if (/\d/.test(resto)) return null;
  const cabezaTokens = f.slice(0, f.length - resto.replace(/,/g, "§").length).trim().split(/\s+/).filter(Boolean).length;
  const crudos = raw.replace(/[.!¡¿?,]+/g, " ").split(/\s+/).filter(Boolean);
  let palabras = crudos.slice(cabezaTokens);
  while (palabras.length && RELLENO_CONCEPTO.has(foldQ(palabras[0]))) palabras = palabras.slice(1);
  while (palabras.length && COLAS_CORRECCION.includes(foldQ(palabras[palabras.length - 1]))) palabras = palabras.slice(0, -1);
  if (palabras.length < 1 || palabras.length > 3) return null;
  if (palabras.some((p) => NO_CONCEPTO.has(foldQ(p)) || /\d/.test(p))) return null;
  const nombre = palabras.join(" ");
  return { campo: "concepto", concepto: nombre.charAt(0).toUpperCase() + nombre.slice(1) };
}
function fechaCorrida(iso, dias) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}
const ACUSE_COLA = new Set(["pues", "eso", "ahi", "jaja", "lol", "pls", "ayuda", "urgente", "mijo", "seguro", "verdad", "de", "nada", "mas", "para", "saber", "porfa", "porfis", "favor", "por"]);
function acuseLimpio(q) {
  const toks = foldQ(q).replace(/[¿?¡!.,;:]+/g, " ").split(" ").filter(Boolean);
  while (toks.length && ACUSE_COLA.has(toks[toks.length - 1])) toks.pop();
  return toks.join(" ");
}
function esCancelacionTarjeta(q) {
  if (esCancelacion(q)) {
    const f = acuseLimpio(q);
    if (/^(olvidalo|olvida eso|cancela eso|cancela|dejalo|forget it|cancel it|never mind|stop)$/.test(f)) return true;
  }
  const f = acuseLimpio(q);
  return /^(no lo anotes|no mejor no lo anotes|mejor no|cancela eso|ya no dejalo|lla no dejalo|descartalo|descarta eso)$/.test(f);
}
function esVerificacionTarjeta(q) {
  const f = acuseLimpio(q);
  return /^((ya|lla) )?(quedo|queedo) (bien |bein )?anotado$/.test(f)
    || /^lo anota(ste|sre|te)$/.test(f)
    || /^se (guardo|gyardo)$/.test(f)
    || /^did it (post|save)$/.test(f)
    || /^is it posted$/.test(f);
}
function conOidosInstrumentado(q, lang, hoy, libro, banco) {
  const plano = (r2) => ({ kind: r2.kind, v: r2.verdict });
  const x = sinCabeza === "oido-chico" ? null : antesDelMotor(q, lang, hoy, libro);
  if (sinCabeza !== "oido-chico") globalThis.__FARO_HEADS__.record("oido-chico", x !== null, x ? x.familia : null);
  if (x) {
    const y2 = banco(x.pregunta);
    if (y2.kind === "answer") return y2;
  }
  const r = banco(q);
  const z3 = sinCabeza === "oido-4" ? null : despuesDelMotor(q, lang, hoy, libro, plano(r));
  if (sinCabeza !== "oido-4") globalThis.__FARO_HEADS__.record("oido-4", z3 !== null, z3 ? `${z3.quien}:${z3.familia}` : null);
  if (!z3) return r;
  const y = banco(z3.pregunta);
  return vale(z3, plano(y), lang) ? { ...y, verdict: dicho(z3.pregunta, lang, y.verdict) } : r;
}

const HOY = mundo.hoy;
const KEY = HOY.slice(0, 7);
const L = (lang, es, en) => (lang === "es" ? es : en);
const CANCEL_RE = /^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i;
const CREA_RE = /^(?:crea|crear|create)\s+(?:una?\s+|la\s+|the\s+)?(?:categor[ií]a|subcategor[ií]a|category|subcategory)?\s*(?:llamada\s+|named\s+|called\s+)?["«"]?(.+?)["»"]?$/i;

// Deterministic ID and clock generators (reset per hilo for complete isolation)
let uidSeq = 0;
let turnMinute = 0;
function makeClockIso() {
  const d = new Date(`${HOY}T12:00:00.000Z`);
  d.setUTCMinutes(d.getUTCMinutes() + turnMinute);
  return d.toISOString();
}
globalThis.__FARO_UID__ = () => `arnes-${String(++uidSeq).padStart(6, "0")}`;
globalThis.__FARO_NOW__ = () => makeClockIso();

function freshSession() {
  uidSeq = 0;
  turnMinute = 0;
  return {
    ledger: structuredClone(libroBase),
    mode: "completo",
    frame: null,
    convo: null,
    hiloRef: sesionVacia(),
    acuseRef: null,
    relato: null,
    relatoRaw: "",
    programa: null,
    programaRaw: "",
    orden: null,
    ordenRaw: "",
    crear: null,
    expediente: null,
    expCorte: null,
    expQue: false,
    pendingNameAsk: false,
    pendingRename: null,
    pendingPersonSave: null,
    advisorName: null,
    greetSpent: false,
    tratoCount: 0,
    nameCallCount: 0,
    namedFarewell: false,
  };
}

function serializeRelatoDraft(d) {
  return {
    origen: "relato",
    op: d.op,
    monto: d.amountMinor,
    moneda: d.currency,
    concepto: d.concept,
    categoria: d.categoryId || null,
    subcategoria: d.subId || null,
    desde: d.from?.id ?? null,
    desdeEtiqueta: d.from?.label ?? null,
    hacia: d.to?.id ?? null,
    haciaEtiqueta: d.to?.label ?? null,
    fecha: d.date,
    duplicado: d.duplicate ?? null,
    tarjeta: d.cardId ?? null,
    montoOrigen: d.srcMinor ?? null,
    monedaOrigen: d.srcCurrency ?? null,
    estimado: Boolean(d.estimated),
    ladoDeuda: d.debtSide ?? null,
    prestamo: d.loanId ?? null,
    meDeben: d.lentId ?? null,
    saldoRestante: d.debtLeftMinor ?? null,
    monedaDeuda: d.debtCurrency ?? null,
  };
}

function serializeProgramaDraft(d) {
  return {
    origen: "programa",
    op: "programar",
    subOp: d.op,
    clase: d.clase,
    monto: d.amountMinor,
    moneda: d.currency,
    concepto: d.concept,
    categoria: d.categoryId || null,
    subcategoria: d.subId || null,
    tarjeta: d.cardId ?? null,
    cadencia: d.cadence,
    fecha: d.firstDate,
    duplicado: d.duplicate ?? null,
  };
}

function serializeOrdenDraft(o) {
  if (o.op === "archivar") {
    return {
      origen: "orden",
      op: "archivar",
      linea: o.lineId,
      mes: o.monthKey,
      concepto: o.concept,
      monto: o.amountMinor,
      moneda: o.currency,
      fecha: o.date,
      yaArchivada: o.alreadyArchived,
    };
  }
  if (o.op === "corregir-monto") {
    return {
      origen: "orden",
      op: "corregir-monto",
      linea: o.lineId,
      mes: o.monthKey,
      concepto: o.concept,
      antes: o.fromMinor,
      despues: o.toMinor,
      monto: o.toMinor,
      moneda: o.currency,
    };
  }
  if (o.op === "corregir-fecha") {
    return {
      origen: "orden",
      op: "corregir-fecha",
      linea: o.lineId,
      mes: o.monthKey,
      concepto: o.concept,
      antes: o.fromDate,
      despues: o.toDate,
      fecha: o.toDate,
    };
  }
  if (o.op === "tope") {
    return {
      origen: "orden",
      op: "tope",
      categoria: o.categoryId,
      concepto: o.categoryName,
      antes: o.fromMinor,
      monedaAntes: o.fromCurrency,
      despues: o.toMinor,
      monto: o.toMinor,
      moneda: o.currency,
    };
  }
  if (o.op === "ajuste") {
    return {
      origen: "orden",
      op: "ajuste",
      ajuste: o.setting,
      valor: o.value,
      antes: o.fromText,
      despues: o.toText,
    };
  }
  return { origen: "orden", ...o };
}

function serializeCrearDraft(d) {
  return {
    origen: "crear",
    op: "crear-categoria",
    concepto: d.nombre,
    tipo: d.tipo,
    padreId: d.padreId || null,
    esSub: d.esSub,
  };
}

function lineasMap(st) {
  const m = new Map();
  for (const [mk, bucket] of Object.entries(st.months ?? {})) {
    for (const ln of bucket.lines ?? []) m.set(ln.id, { monthKey: mk, ...ln });
  }
  return m;
}

function byIdMap(arr) {
  const m = new Map();
  for (const item of arr ?? []) if (item && item.id != null) m.set(item.id, item);
  return m;
}

function eqJson(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function diffById(cambios, antesArr, despuesArr, prefix) {
  const a = byIdMap(antesArr);
  const b = byIdMap(despuesArr);
  for (const [id, item] of b) {
    if (!a.has(id)) cambios.push({ zona: prefix, tipo: `${prefix}_agregado`, id, antes: null, despues: item });
    else if (!eqJson(a.get(id), item)) cambios.push({ zona: prefix, tipo: `${prefix}_modificado`, id, antes: a.get(id), despues: item });
  }
  for (const [id, item] of a) {
    if (!b.has(id)) cambios.push({ zona: prefix, tipo: `${prefix}_quitado`, id, antes: item, despues: null });
  }
}

function diffLibro(antes, despues) {
  const cambios = [];

  // 1. Lines (months.*.lines — includes expenses, income, transfers, card payments, loan/lent payments, recurring/scheduled)
  const la = lineasMap(antes);
  const lb = lineasMap(despues);
  for (const [id, ln] of lb) {
    if (!la.has(id)) {
      const esPagoTarjeta = Boolean(ln.cardId);
      const esProgramada = Boolean(ln.recurring);
      cambios.push({
        zona: esPagoTarjeta ? "card_payments" : esProgramada ? "schedules" : "lines",
        tipo: "linea_agregada",
        id,
        antes: null,
        despues: ln,
      });
    } else if (!eqJson(la.get(id), ln)) {
      const prev = la.get(id);
      const esPagoTarjeta = Boolean(ln.cardId || prev.cardId);
      const esProgramada = Boolean(ln.recurring || prev.recurring);
      cambios.push({
        zona: esPagoTarjeta ? "card_payments" : esProgramada ? "schedules" : "lines",
        tipo: "linea_modificada",
        id,
        antes: prev,
        despues: ln,
      });
    }
  }
  for (const [id, ln] of la) {
    if (!lb.has(id)) {
      const esPagoTarjeta = Boolean(ln.cardId);
      const esProgramada = Boolean(ln.recurring);
      cambios.push({
        zona: esPagoTarjeta ? "card_payments" : esProgramada ? "schedules" : "lines",
        tipo: "linea_quitada",
        id,
        antes: ln,
        despues: null,
      });
    }
  }

  // 2. Cards, Loans, Lent
  diffById(cambios, antes.cards, despues.cards, "cards");
  diffById(cambios, antes.loans, despues.loans, "loans");
  diffById(cambios, antes.lent, despues.lent, "lent");

  // 3. Account snaps
  const sa = antes.accountSnaps ?? {};
  const sb = despues.accountSnaps ?? {};
  for (const acctId of new Set([...Object.keys(sa), ...Object.keys(sb)])) {
    if (!eqJson(sa[acctId] ?? [], sb[acctId] ?? [])) {
      cambios.push({
        zona: "accountSnaps",
        tipo: "saldo_cuenta_modificado",
        id: acctId,
        antes: sa[acctId] ?? [],
        despues: sb[acctId] ?? [],
      });
    }
  }

  // 4. Structure: categories (including caps), subs, goals, catalog
  const ca = byIdMap(antes.structure?.categories);
  const cb = byIdMap(despues.structure?.categories);
  for (const [id, cat] of cb) {
    if (!ca.has(id)) {
      cambios.push({ zona: "structure", tipo: "categoria_agregada", id, antes: null, despues: cat });
    } else {
      const prev = ca.get(id);
      if (prev.capMinor !== cat.capMinor || prev.capCurrency !== cat.capCurrency) {
        cambios.push({
          zona: "caps",
          tipo: "tope_modificado",
          id,
          antes: { capMinor: prev.capMinor ?? null, capCurrency: prev.capCurrency ?? null },
          despues: { capMinor: cat.capMinor ?? null, capCurrency: cat.capCurrency ?? null },
        });
      }
      diffById(cambios, prev.subs, cat.subs, "subcategoria");
      const prevRest = { ...prev, subs: undefined, capMinor: undefined, capCurrency: undefined };
      const catRest = { ...cat, subs: undefined, capMinor: undefined, capCurrency: undefined };
      if (!eqJson(prevRest, catRest)) {
        cambios.push({ zona: "structure", tipo: "categoria_modificada", id, antes: prevRest, despues: catRest });
      }
    }
  }
  for (const [id, cat] of ca) {
    if (!cb.has(id)) cambios.push({ zona: "structure", tipo: "categoria_quitada", id, antes: cat, despues: null });
  }
  diffById(cambios, antes.structure?.goals, despues.structure?.goals, "goals");
  diffById(cambios, antes.structure?.catalog, despues.structure?.catalog, "catalog");

  // 5. Settings (per key)
  const seta = antes.settings ?? {};
  const setb = despues.settings ?? {};
  for (const k of new Set([...Object.keys(seta), ...Object.keys(setb)])) {
    if (!eqJson(seta[k], setb[k])) {
      cambios.push({ zona: "settings", tipo: "ajuste_modificado", id: k, antes: seta[k] ?? null, despues: setb[k] ?? null });
    }
  }

  // 6. Archive / Trash
  const ta = antes.trash ?? [];
  const tb = despues.trash ?? [];
  if (!eqJson(ta, tb)) {
    const mapTa = new Map(ta.map((t) => [t.line?.id ?? JSON.stringify(t), t]));
    const mapTb = new Map(tb.map((t) => [t.line?.id ?? JSON.stringify(t), t]));
    for (const [id, t] of mapTb) {
      if (!mapTa.has(id)) cambios.push({ zona: "archive", tipo: "archivo_agregado", id, antes: null, despues: t });
      else if (!eqJson(mapTa.get(id), t)) cambios.push({ zona: "archive", tipo: "archivo_modificado", id, antes: mapTa.get(id), despues: t });
    }
    for (const [id, t] of mapTa) {
      if (!mapTb.has(id)) cambios.push({ zona: "archive", tipo: "archivo_quitado", id, antes: t, despues: null });
    }
  }

  // 7. askPatterns
  const pa = new Map((antes.askPatterns ?? []).map((p) => [p.word, p]));
  const pb = new Map((despues.askPatterns ?? []).map((p) => [p.word, p]));
  for (const [w, p] of pb) {
    if (!pa.has(w)) cambios.push({ zona: "askPatterns", tipo: "patron_agregado", id: w, antes: null, despues: p });
    else if (!eqJson(pa.get(w), p)) cambios.push({ zona: "askPatterns", tipo: "patron_modificado", id: w, antes: pa.get(w), despues: p });
  }
  for (const [w, p] of pa) {
    if (!pb.has(w)) cambios.push({ zona: "askPatterns", tipo: "patron_quitado", id: w, antes: p, despues: null });
  }

  // 8. Remaining LedgerState zones
  for (const z of ["drafts", "plans", "wishes", "people", "envelopes", "restingSpans", "askPresets"]) {
    if (!eqJson(antes[z] ?? [], despues[z] ?? [])) {
      diffById(cambios, antes[z] ?? [], despues[z] ?? [], z);
    }
  }
  if (!eqJson(antes.debtPlan ?? null, despues.debtPlan ?? null)) {
    cambios.push({ zona: "debtPlan", tipo: "plan_deudas_modificado", id: "debtPlan", antes: antes.debtPlan ?? null, despues: despues.debtPlan ?? null });
  }

  return cambios;
}

function computeCrearOffer(ses, lang, names) {
  if (!ses.relato || ses.relato.kind !== "drafts" || ses.crear) return null;
  const cand = ses.relato.drafts.find(
    (d) => !d.duplicate && !d.categoryId && d.op !== "mover" && d.op !== "abono" && d.op !== "prestamo" && !d.lentId && !d.loanId
  );
  if (!cand) return null;
  const step = crearDesdeRelato(ses.ledger, lang, names, cand, rawNameFor(ses.relatoRaw, cand.concept) ?? undefined);
  return step ? { step, draft: cand } : null;
}

function describeExpediente(plan, lang) {
  const terr = (plan.territorios ?? []).join(", ");
  const forma = plan.formaPedida ? ` (${plan.formaPedida})` : "";
  const anon = plan.sinNombres ? (lang === "es" ? " sin nombres" : " anonymized") : "";
  return lang === "es"
    ? `Tarjeta de exportación lista: alcance=${plan.scope}, clave=${plan.key}, territorios=[${terr}]${forma}${anon}`
    : `Export card ready: scope=${plan.scope}, key=${plan.key}, territories=[${terr}]${forma}${anon}`;
}

function runTurn(ses, turn) {
  turnHeadStats = emptyHeadStats();
  turnMinute += 1;
  const nowIso = makeClockIso();
  const lang = turn.idioma === "en" ? "en" : "es";
  const clean = String(turn.texto ?? "").trim();
  const ledgerAntes = structuredClone(ses.ledger);
  const names = makeNamer(ses.ledger.structure, lang);
  const display = ses.ledger.settings?.display ?? mundo.display ?? "NIO";
  const ctx = () => ({
    ledger: ses.ledger,
    lang,
    today: HOY,
    display,
    makeId: globalThis.__FARO_UID__,
    now: nowIso,
  });

  const out = {
    id: turn.id,
    hilo: turn.hilo ?? null,
    idioma: lang,
    texto: clean,
    confirmar: Boolean(turn.confirmar),
    tocaCrear: Boolean(turn.tocaCrear),
    via: "",
    kind: "",
    family: null,
    verdict: null,
    pieces: [],
    echo: null,
    question: null,
    filas: [],
    duplicadosBorrador: false,
    offer: null,
    oidoGrande: false,
    confirmado: null,
    toast: null,
    cabezas: null,
    diffLibro: [],
  };

  function finish() {
    // crearOffer is ONLY an offer unless turn.tocaCrear is true
    const offer = computeCrearOffer(ses, lang, names);
    if (offer) {
      out.offer = {
        concepto: offer.draft.concept,
        stepKind: offer.step.kind,
        question: offer.step.kind === "pregunta" ? offer.step.question : null,
        echo: offer.step.kind === "draft" ? offer.step.echo : null,
        text: offer.step.kind === "usar" ? offer.step.text : null,
      };
      if (turn.tocaCrear) {
        ses.crear = {
          step: offer.step,
          propuesta: offer.step.kind === "pregunta" ? offer.step.propuesta : null,
          pending: offer.draft,
        };
        out.via = "crear-oferta";
        out.kind = offer.step.kind;
        if (offer.step.kind === "pregunta") out.question = offer.step.question;
        else if (offer.step.kind === "draft") {
          out.echo = offer.step.echo;
          out.filas = [serializeCrearDraft(offer.step.draft)];
        } else if (offer.step.kind === "usar") {
          out.verdict = offer.step.text;
        }
      }
    }

    // Confirm button taps (lines 1003-1088)
    if (turn.confirmar) {
      if (ses.crear?.step.kind === "draft") {
        const { draft } = ses.crear.step;
        const pending = ses.crear.pending;
        const fixedId = `${draft.esSub ? "s" : "c"}-${globalThis.__FARO_UID__().slice(0, 8)}`;
        const beforeConfirm = ses.ledger;
        const applied = applyCrearDraft(ses.ledger, names, draft, pending, fixedId);
        ses.ledger = applied.state;
        if (pending && ses.relato?.kind === "drafts" && ses.relato.drafts.includes(pending)) {
          const outLoc = applyCrearDraft(beforeConfirm, names, draft, null, fixedId);
          if (outLoc.categoryId) {
            ses.relato = {
              ...ses.relato,
              drafts: ses.relato.drafts.map((d) => (d === pending ? { ...d, categoryId: outLoc.categoryId, subId: outLoc.subId } : d)),
            };
          }
        }
        ses.crear = null;
        out.confirmado = "crear";
        out.toast = L(lang, `«${draft.nombre}» ya está en tu estructura.`, `"${draft.nombre}" is in your structure now.`);
      } else if (ses.relato?.kind === "drafts") {
        const drafts = ses.relato.drafts;
        ses.ledger = settleRelatoDrafts(ses.ledger, drafts, lang);
        ses.relato = null;
        out.confirmado = "relato";
        out.toast = L(lang, "Quedó asentado en tu libro.", "It's posted in your book.");
      } else if (ses.programa?.kind === "schedules") {
        const drafts = ses.programa.drafts;
        ses.ledger = settleProgramaDrafts(ses.ledger, drafts);
        ses.programa = null;
        out.confirmado = "programa";
        out.toast = L(lang, "Quedó programado en tu libro.", "It's scheduled in your book.");
      } else if (ses.orden?.kind === "order") {
        const o = ses.orden.order;
        if (o.op === "ajuste" && o.setting === "mode") {
          ses.mode = o.value;
          out.toast = L(lang, "Quedó cambiado.", "It's changed.");
        } else {
          ses.ledger = applyOrdenDraft(ses.ledger, o);
          out.toast = o.op === "archivar"
            ? L(lang, "Quedó en el Archivo.", "It's in the Archive now.")
            : o.op === "ajuste"
              ? L(lang, "Quedó cambiado.", "It's changed.")
              : o.op === "tope"
                ? L(lang, "Quedó fijado el presupuesto.", "The budget is set.")
                : L(lang, "Quedó corregido en tu libro.", "It's corrected in your book.");
        }
        ses.orden = null;
        out.confirmado = "orden";
      } else {
        out.confirmado = "nada-abierto";
      }
    }

    out.duplicadosBorrador = out.filas.some((f) => Boolean(f.duplicado));
    out.cabezas = turnHeadStats;
    out.diffLibro = diffLibro(ledgerAntes, ses.ledger);
    return out;
  }

  // 1. Crear dialogue (lines 470-498)
  if (ses.crear?.propuesta) {
    if (CANCEL_RE.test(clean)) {
      ses.crear = null;
      out.via = "crear-cancel";
      out.kind = "cancel";
      out.toast = L(lang, "Dejado así: no creo nada.", "Left as is: I won't create anything.");
      return finish();
    }
    const step = crearRespuesta(ses.ledger, lang, names, ses.crear.propuesta, clean);
    if (step.kind === "usar" && ses.crear.pending) {
      const pd = ses.crear.pending;
      const catId = step.categoryId || ses.ledger.structure.categories.find((c) => c.subs.some((s) => s.id === step.subId))?.id || "";
      if (ses.relato?.kind === "drafts" && ses.relato.drafts.includes(pd)) {
        ses.relato = {
          ...ses.relato,
          drafts: ses.relato.drafts.map((d) => (d === pd ? { ...d, categoryId: catId, subId: step.subId } : d)),
        };
      } else {
        ses.ledger = locatePendingLine(ses.ledger, pd, catId, step.subId);
      }
    }
    ses.crear = { step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending: ses.crear.pending };
    out.via = "crear-respuesta";
    out.kind = step.kind;
    if (step.kind === "pregunta") out.question = step.question;
    else if (step.kind === "draft") {
      out.echo = step.echo;
      out.filas = [serializeCrearDraft(step.draft)];
    } else if (step.kind === "usar") {
      out.verdict = step.text;
    }
    return finish();
  }

  // 2. Relato continuation (lines 511-522)
  if (ses.relato?.kind === "ask" && ["concepto", "monto", "accion", "origen", "destino"].includes(ses.relato.missing)) {
    const esPregunta = classifyBankQuestion(clean).isQuestion;
    const solo = parseRelato(ses.ledger, KEY, lang, names, clean, HOY);
    if (!esPregunta && solo.kind === "unknown" && !CANCEL_RE.test(clean)) {
      const rr = parseRelatoRespuesta(ses.ledger, KEY, lang, names, ses.relatoRaw, ses.relato.missing, clean, HOY);
      if (rr.kind !== "unknown") {
        ses.relato = rr;
        out.via = "relato-respuesta";
        out.kind = rr.kind;
        if (rr.kind === "drafts") {
          out.echo = rr.echo;
          out.filas = rr.drafts.map(serializeRelatoDraft);
        } else if (rr.kind === "ask") {
          out.question = rr.question;
          out.family = `ask:${rr.missing}`;
        }
        return finish();
      }
    }
  }

  // 3. Programa continuation (lines 529-541)
  if (ses.programa?.kind === "ask") {
    const esPregunta = classifyBankQuestion(clean).isQuestion;
    const solo = parsePrograma(ses.ledger, KEY, lang, names, clean, HOY);
    if (!esPregunta && (solo.kind === "unknown" || solo.kind === "ask") && !CANCEL_RE.test(clean)) {
      const pr2 = parsePrograma(ses.ledger, KEY, lang, names, `${ses.programaRaw} ${clean}`, HOY);
      if (pr2.kind !== "unknown") {
        ses.programa = pr2;
        ses.programaRaw = `${ses.programaRaw} ${clean}`;
        out.via = "programa-respuesta";
        out.kind = pr2.kind;
        if (pr2.kind === "schedules") {
          out.echo = pr2.echo;
          out.filas = pr2.drafts.map(serializeProgramaDraft);
        } else if (pr2.kind === "ask") {
          out.question = pr2.question;
          out.family = `ask:${pr2.missing}`;
        }
        return finish();
      }
    }
  }

  // 4. Orden continuation / refinement (lines 555-566)
  if (ses.orden?.kind === "ask" || (ses.orden?.kind === "order" && esRefinamientoOrden(clean))) {
    const esPregunta = classifyBankQuestion(clean).isQuestion;
    const solo = parseOrden(ses.ledger, KEY, lang, names, clean, HOY);
    if (!esPregunta && solo.kind === "unknown" && !CANCEL_RE.test(clean)) {
      const or2 = parseOrdenRespuesta(ses.ledger, KEY, lang, names, ses.ordenRaw, clean, HOY);
      if (or2.kind !== "unknown" && (or2.kind !== "ask" || (ses.orden.kind === "ask" && or2.missing !== ses.orden.missing))) {
        if (or2.kind === "ask") ses.ordenRaw = `${ses.ordenRaw} ${clean}`;
        ses.orden = or2;
        out.via = "orden-respuesta";
        out.kind = or2.kind;
        if (or2.kind === "order") {
          out.echo = or2.echo;
          out.filas = [serializeOrdenDraft(or2.order)];
        } else if (or2.kind === "ask") {
          out.question = or2.question;
          out.family = `ask:${or2.missing}`;
        } else if (or2.kind === "found" || or2.kind === "note") {
          out.verdict = or2.text;
        }
        return finish();
      }
    }
  }

  // 5. pendingNameAsk turn (lines 571-589)
  if (ses.pendingNameAsk) {
    ses.pendingNameAsk = false;
    if (!/[?]/.test(clean) && clean.split(/\s+/).length <= 3) {
      const cand = cleanAdvisorName(clean);
      out.via = "nombre-asesor";
      out.kind = "answer";
      out.family = "meta";
      if (cand) {
        out.verdict = renameQuestion(lang, cand);
        ses.pendingRename = { name: cand };
      } else {
        out.verdict = renameAskBack(lang);
        ses.pendingNameAsk = true;
      }
      return finish();
    }
  }

  // 5b. Live card correction, written yes/no, cancel, verify (ask-box.tsx 1.3.1188)
  function resumenTarjetaViva() {
    if (ses.relato?.kind === "drafts") return ses.relato.drafts.map((d) => `${d.concept} (${__fmtMoney(d.amountMinor, d.currency, lang)})`).join(", ");
    if (ses.programa?.kind === "schedules") return ses.programa.drafts.map((d) => `${d.concept} (${__fmtMoney(d.amountMinor, d.currency, lang)})`).join(", ");
    if (ses.orden?.kind === "order") return ses.orden.echo ?? ses.orden.order.op;
    return null;
  }
  if (ses.relato?.kind === "drafts" || ses.programa?.kind === "schedules" || ses.orden?.kind === "order") {
    if (ses.relato?.kind === "drafts" && ses.relato.drafts.length === 1) {
      const cor = correccionDeTarjeta(clean, ses.relato.drafts[0].currency);
      if (cor) {
        const d = { ...ses.relato.drafts[0] };
        if (cor.campo === "monto") d.amountMinor = cor.minor;
        else if (cor.campo === "fecha") d.date = fechaCorrida(HOY, cor.dias);
        else d.concept = cor.concepto;
        ses.relato = { ...ses.relato, drafts: [d], projected: null };
        out.via = "correccion-tarjeta";
        out.kind = "drafts";
        out.echo = ses.relato.echo;
        out.filas = ses.relato.drafts.map(serializeRelatoDraft);
        return finish();
      }
    }
    if (ses.programa?.kind === "schedules" && ses.programa.drafts.length === 1) {
      const cor = correccionDeTarjeta(clean, ses.programa.drafts[0].currency);
      if (cor) {
        const d = { ...ses.programa.drafts[0] };
        if (cor.campo === "monto") d.amountMinor = cor.minor;
        else if (cor.campo === "fecha") d.firstDate = fechaCorrida(HOY, cor.dias);
        else d.concept = cor.concepto;
        ses.programa = { ...ses.programa, drafts: [d] };
        out.via = "correccion-tarjeta";
        out.kind = "schedules";
        out.echo = ses.programa.echo;
        out.filas = ses.programa.drafts.map(serializeProgramaDraft);
        return finish();
      }
    }
    if (esAfirmacionTarjeta(clean)) {
      const vivaDesc = resumenTarjetaViva();
      out.via = "afirmacion-tarjeta";
      if (ses.relato?.kind === "drafts") {
        const drafts = ses.relato.drafts.filter((d) => !d.duplicate);
        ses.ledger = settleRelatoDrafts(ses.ledger, drafts, lang);
        ses.acuseRef = vivaDesc;
        ses.relato = null;
        out.kind = "confirmado-escrito";
        out.confirmado = "relato-escrito";
        out.verdict = `Confirmado por escrito: ${vivaDesc}`;
      } else if (ses.programa?.kind === "schedules") {
        const drafts = ses.programa.drafts.filter((d) => !d.duplicate);
        ses.ledger = settleProgramaDrafts(ses.ledger, drafts);
        ses.acuseRef = vivaDesc;
        ses.programa = null;
        out.kind = "confirmado-escrito";
        out.confirmado = "programa-escrito";
        out.verdict = `Confirmado por escrito: ${vivaDesc}`;
      } else if (ses.orden?.kind === "order") {
        ses.ledger = applyOrdenDraft(ses.ledger, ses.orden.order);
        ses.acuseRef = vivaDesc;
        ses.orden = null;
        out.kind = "confirmado-escrito";
        out.confirmado = "orden-escrita";
        out.verdict = `Confirmado por escrito: ${vivaDesc}`;
      }
      return finish();
    }
    if (esNegacion(clean)) {
      ses.relato = null;
      ses.programa = null;
      ses.orden = null;
      out.via = "negacion-tarjeta";
      out.kind = "descartado";
      out.verdict = "";
      return finish();
    }
  }
  {
    const viva = resumenTarjetaViva();
    if (viva !== null && esCancelacionTarjeta(clean)) {
      ses.relato = null;
      ses.programa = null;
      ses.orden = null;
      ses.acuseRef = null;
      out.via = "acuse-cancelacion";
      out.kind = "answer";
      out.family = "meta";
      out.verdict = L(lang, `Listo, lo descarté: no quedó anotado. Era ${viva}.`, `Done, I dropped it: nothing was posted. It was ${viva}.`);
      return finish();
    }
    if (esVerificacionTarjeta(clean)) {
      out.via = "acuse-verificacion";
      out.kind = "answer";
      out.family = "meta";
      if (viva !== null) out.verdict = L(lang, `No, todavía no: sigue en borrador, sin asentar: ${viva}.`, `No, not yet: it's still a draft, not posted: ${viva}.`);
      else if (ses.acuseRef) out.verdict = L(lang, `Sí, quedó anotado: ${ses.acuseRef}.`, `Yes, it's posted: ${ses.acuseRef}.`);
      else out.verdict = L(lang, "No quedó nada anotado: no hay ningún borrador pendiente ni nada recién asentado.", "Nothing was posted: there's no draft pending and nothing just posted.");
      return finish();
    }
  }

  // Clear open drafts on new turn (lines 590-603)
  ses.pendingRename = null;
  ses.pendingPersonSave = null;
  ses.relato = null;
  ses.programa = null;
  ses.orden = null;
  if (!ses.crear?.propuesta) ses.crear = null;

  // 6. Expediente live scope adjustment (lines 606-610)
  if (ses.expediente) {
    const ajustado = ajustarPlan(ses.expediente, clean, HOY);
    if (ajustado) {
      ses.expediente = ajustado;
      out.via = "exportacion-ajuste";
      out.kind = "tarjeta";
      out.verdict = describeExpediente(ajustado, lang);
      return finish();
    }
  }
  ses.expediente = null;
  ses.expCorte = null;
  ses.expQue = false;

  // 7. Exportacion / Expediente (lines 620-644)
  {
    const ent = analizarEntrega(clean);
    if (ent.salida === "bloqueado") {
      ses.frame = null;
      ses.convo = null;
      out.via = "exportacion";
      out.kind = "answer";
      out.family = "meta";
      out.verdict = L(lang, "Entendido: no exporto nada. Tu libro se queda en tu teléfono.", "Understood: I export nothing. Your book stays on your phone.");
      return finish();
    }
    if (ent.salida === "tarjeta") {
      const plan = planExpediente(ent, HOY);
      ses.frame = null;
      ses.convo = null;
      out.via = "exportacion";
      if (plan.ok) {
        ses.expediente = plan.plan;
        out.kind = "tarjeta";
        out.verdict = describeExpediente(plan.plan, lang);
      } else if (plan.falta === "corte") {
        ses.expCorte = ent;
        out.kind = "ask-corte";
        out.question = L(lang, "¿De qué período quieres la exportación?", "Which period do you want to export?");
      } else {
        out.kind = "answer";
        out.family = "meta";
        out.verdict = L(
          lang,
          "Eso no lo lleva la hoja de exportación como territorio propio. Puedo preparar tus ingresos, tus gastos, lo apartado y tus deudas: dime cuál y te lo dejo listo.",
          "The export sheet does not carry that as its own territory. I can prepare your income, your spending, what you set aside and your debts: name one and I will have it ready."
        );
      }
      return finish();
    }
    if (ent.salida === "preguntar" && ent.puntaje.entrega >= 4) {
      ses.frame = null;
      ses.convo = null;
      ses.expQue = true;
      out.via = "exportacion";
      out.kind = "ask-que";
      out.question = L(lang, "¿Qué quieres exportar?", "What do you want to export?");
      return finish();
    }
  }

  // 8. Relato / Programa / Orden / Crear direct doors (lines 660-725)
  let relatoDesnudo = null;
  let relatoAccion = null;
  {
    const cls = classifyBankQuestion(clean);
    if (!cls.isQuestion) {
      const rr = parseRelato(ses.ledger, KEY, lang, names, clean, HOY);
      if (rr.kind !== "unknown") {
        if (rr.kind === "drafts" && rr.bareOnly) {
          relatoDesnudo = rr;
        } else if (rr.kind === "ask" && rr.bareAsk) {
          relatoAccion = rr;
        } else {
          if (rr.kind === "drafts") ses.hiloRef = registrarActoDeTarjeta(ses.hiloRef, clean, nowIso);
          ses.acuseRef = null;
          ses.relato = rr;
          ses.relatoRaw = clean;
          ses.frame = null;
          ses.convo = null;
          out.via = "relato";
          out.kind = rr.kind;
          if (rr.kind === "drafts") {
            out.echo = rr.echo;
            out.filas = rr.drafts.map(serializeRelatoDraft);
          } else if (rr.kind === "ask") {
            out.question = rr.question;
            out.family = `ask:${rr.missing}`;
          }
          return finish();
        }
      }

      const pr = (relatoDesnudo || relatoAccion) ? { kind: "unknown" } : parsePrograma(ses.ledger, KEY, lang, names, clean, HOY);
      if (pr.kind !== "unknown") {
        ses.programa = pr;
        ses.programaRaw = clean;
        ses.frame = null;
        ses.convo = null;
        out.via = "programa";
        out.kind = pr.kind;
        if (pr.kind === "schedules") {
          out.echo = pr.echo;
          out.filas = pr.drafts.map(serializeProgramaDraft);
        } else if (pr.kind === "ask") {
          out.question = pr.question;
          out.family = `ask:${pr.missing}`;
        }
        return finish();
      }

      if (!relatoDesnudo && !relatoAccion) {
        const orr = parseOrden(ses.ledger, KEY, lang, names, clean, HOY);
        if (orr.kind !== "unknown") {
          ses.orden = orr;
          ses.ordenRaw = clean;
          ses.frame = null;
          ses.convo = null;
          out.via = "orden";
          out.kind = orr.kind;
          if (orr.kind === "order") {
            out.echo = orr.echo;
            out.filas = [serializeOrdenDraft(orr.order)];
          } else if (orr.kind === "ask") {
            out.question = orr.question;
            out.family = `ask:${orr.missing}`;
          } else if (orr.kind === "found" || orr.kind === "note") {
            out.verdict = orr.text;
          }
          return finish();
        }
      }

      if (!relatoDesnudo && !relatoAccion) {
        const cm = clean.match(CREA_RE);
        const nombre = cm?.[1]?.trim() ?? "";
        if (cm && nombre && !/\d/.test(nombre)) {
          const step = crearInicio(ses.ledger, lang, names, nombre);
          ses.crear = { step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending: null };
          ses.frame = null;
          ses.convo = null;
          out.via = "crear";
          out.kind = step.kind;
          if (step.kind === "pregunta") out.question = step.question;
          else if (step.kind === "draft") {
            out.echo = step.echo;
            out.filas = [serializeCrearDraft(step.draft)];
          } else if (step.kind === "usar") {
            out.verdict = step.text;
          }
          return finish();
        }
      }
    }
  }

  // 9. Follow-up & Bank cascade (lines 744-766)
  const patterns = askPatternsOf(ses.ledger);
  ses.hiloRef = alPreguntar(ses.hiloRef, nowIso);
  const fu = answerFollowUp(ses.ledger, KEY, lang, names, clean, ctx(), HOY, ses.frame, ses.mode, patterns);
  const banco = (frase) => answerBankQuestion(
    ses.ledger,
    KEY,
    lang,
    names,
    frase,
    ctx(),
    HOY,
    undefined,
    ses.mode,
    patterns,
    ses.convo,
    ses.frame,
    {
      advisorName: ses.advisorName,
      greetPending: false,
      callIndex: ses.nameCallCount + ses.tratoCount,
      cierreCordial: ses.namedFarewell,
    },
    ses.hiloRef
  );
  const r = fu ?? conOidosInstrumentado(clean, lang, HOY, ses.ledger, banco);
  ses.hiloRef = aplicarTurno(ses.hiloRef, clean, nowIso, { respondido: r.kind === "answer" });
  if (!fu && r.kind === "answer" && r.family === "social") ses.tratoCount += 1;

  // 10. Bare relato fallbacks (lines 771-791)
  if (relatoDesnudo && r.kind === "unknown") {
    ses.relato = relatoDesnudo;
    ses.relatoRaw = clean;
    ses.frame = null;
    ses.convo = null;
    out.via = "relato-desnudo";
    out.kind = relatoDesnudo.kind;
    out.echo = relatoDesnudo.echo;
    out.filas = relatoDesnudo.drafts.map(serializeRelatoDraft);
    return finish();
  }
  if (relatoAccion && r.kind === "unknown") {
    ses.relato = relatoAccion;
    ses.relatoRaw = clean;
    ses.frame = null;
    ses.convo = null;
    out.via = "relato-accion";
    out.kind = relatoAccion.kind;
    out.question = relatoAccion.question;
    out.family = `ask:${relatoAccion.missing}`;
    return finish();
  }

  // 11. Answer side-effects on pendingNameAsk/rename (lines 830-838)
  if (r.kind === "answer") {
    ses.greetSpent = true;
    if (r.rename) {
      if (r.rename.name) ses.pendingRename = { name: r.rename.name };
      else ses.pendingNameAsk = true;
    }
    if (r.personSave) ses.pendingPersonSave = r.personSave;
  }

  // 12. Acuse without action (lines 849-860)
  if (r.kind === "unknown") {
    const ac = acuseSolo(clean);
    if (ac) {
      const line = acuseLine(ac, lang, ses.tratoCount);
      if (line) ses.tratoCount += 1;
      out.via = "acuse";
      out.kind = "acuse";
      out.verdict = line ?? "";
      out.oidoGrande = false;
      return finish();
    }
  }

  // 13. Reserve orden door (lines 861-869) — does NOT clear frame/convo
  if (r.kind === "unknown") {
    const orr = parseOrden(ses.ledger, KEY, lang, names, clean, HOY);
    if (orr.kind !== "unknown") {
      ses.orden = orr;
      ses.ordenRaw = clean;
      out.via = "orden-reserva";
      out.kind = orr.kind;
      out.oidoGrande = false;
      if (orr.kind === "order") {
        out.echo = orr.echo;
        out.filas = [serializeOrdenDraft(orr.order)];
      } else if (orr.kind === "ask") {
        out.question = orr.question;
        out.family = `ask:${orr.missing}`;
      } else if (orr.kind === "found" || orr.kind === "note") {
        out.verdict = orr.text;
      }
      return finish();
    }
  }

  // 14. Cascade outcome: unknown -> oidoGrande + turno muerto (lines 870-885)
  out.via = fu ? "seguimiento" : "cascada";
  out.kind = r.kind;
  out.family = r.family ?? null;
  if (r.kind === "answer" || r.kind === "ask-back") {
    out.verdict = r.verdict ?? "";
    out.pieces = (r.pieces ?? r.options ?? []).map((p) => ({
      label: p.label ?? "",
      value: p.value ?? (typeof p.minor === "number" ? __fmtMoney(p.minor, ses.ledger.settings?.display ?? mundo.display ?? "NIO", lang) : ""),
      minor: p.minor ?? null,
    }));
    // v2: lo que la tarjeta tambien pinta y la v1 no guardaba
    out.nota = r.note ?? null;
    out.registrar = r.draft ? { amountMinor: r.draft.amountMinor, currency: r.draft.currency, concept: r.draft.concept } : null;
    out.acciones = (r.actions ?? []).slice(0, 3).map((x) => x.label);
  }

  if (r.kind === "unknown") {
    out.oidoGrande = true;
    const muerto = convoTurnoMuerto(clean);
    if (muerto) {
      ses.frame = null;
      ses.convo = muerto;
    }
  } else if (r.kind === "answer") {
    ses.frame = r.frame ?? null;
    if (fu) ses.convo = convoAfterFollowUp(ses.ledger, KEY, names, ses.convo, clean, HOY, r);
    else ses.convo = r.convo ?? null;

    if (r.forgetWord) {
      const live = askPatternsOf(ses.ledger);
      const next = forgetAlias(live, r.forgetWord);
      if (next.length !== live.length) ses.ledger = { ...ses.ledger, askPatterns: next };
    } else {
      const hit = aliasIn(patterns, foldQ(clean));
      if (hit) ses.ledger = { ...ses.ledger, askPatterns: touchAlias(askPatternsOf(ses.ledger), hit.word) };
    }
  }

  return finish();
}

// Run all turns: fresh ledger + session per hilo; hilo === null -> fresh per turn
const sesiones = new Map();
const resultados = [];
for (const turn of turnos) {
  let ses;
  if (turn.hilo == null || turn.hilo === "") {
    ses = freshSession();
  } else {
    if (!sesiones.has(turn.hilo)) sesiones.set(turn.hilo, freshSession());
    ses = sesiones.get(turn.hilo);
  }
  resultados.push(runTurn(ses, turn));
}

const payload = {
  versionApp: "1.3.1188",
  mundo: mundo.id ?? basename(carpeta),
  hoy: HOY,
  sinCabeza: sinCabeza ?? null,
  totalTurnos: resultados.length,
  resumenCabezas: {
    oido: { llamadas: totalHeadStats.oido.llamadas, votos: totalHeadStats.oido.votos, abstenciones: totalHeadStats.oido.abstenciones },
    forma: { llamadas: totalHeadStats.forma.llamadas, votos: totalHeadStats.forma.votos, abstenciones: totalHeadStats.forma.abstenciones },
    "familia-segunda": { llamadas: totalHeadStats["familia-segunda"].llamadas, votos: totalHeadStats["familia-segunda"].votos, abstenciones: totalHeadStats["familia-segunda"].abstenciones },
    ciudadano: { llamadas: totalHeadStats.ciudadano.llamadas, votos: totalHeadStats.ciudadano.votos, abstenciones: totalHeadStats.ciudadano.abstenciones },
    "oido-chico": { llamadas: totalHeadStats["oido-chico"].llamadas, votos: totalHeadStats["oido-chico"].votos, abstenciones: totalHeadStats["oido-chico"].abstenciones },
    "oido-4": { llamadas: totalHeadStats["oido-4"].llamadas, votos: totalHeadStats["oido-4"].votos, abstenciones: totalHeadStats["oido-4"].abstenciones },
  },
  turnos: resultados,
};

writeFileSync(salida, JSON.stringify(payload, null, 2) + "\n", "utf8");
