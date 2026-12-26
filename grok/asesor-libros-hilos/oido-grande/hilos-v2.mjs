#!/usr/bin/env node
import { createHash } from "node:crypto";
/* hilos.mjs — oído grande sobre resultados del arnés de hilos.
 * Uso: node /workspace/oido-run/hilos.mjs <carpeta_resultados> [salida.json]
 * Acepta ensayo/, o una carpeta de libro contado con SELLO.txt valido.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const OIDO = "/workspace/oido-run";
const ARNES = "/workspace/hilos/arnes/correr.mjs";
const JUEZ = "/workspace/hilos/arnes/juez.py";

function die(msg, code = 2) { console.error(msg); process.exit(code); }
const args = process.argv.slice(2);
if (!args.length) die("Uso: node hilos.mjs <carpeta_resultados> [salida.json]");
const carpeta = resolve(args[0]);
const salida = resolve(args[1] ?? join(OIDO, "salida-hilos", basename(carpeta) + ".json"));

function esEnsayo(p) {
  const base = basename(p);
  return base === "ensayo" || p.includes("/ensayo/") || p.endsWith("/ensayo");
}
function esContado(p, mundoId) {
  return !esEnsayo(p);
}

const respPath = join(carpeta, "respuestas.json");
if (!existsSync(respPath)) die("No hay respuestas.json en " + carpeta);
const resultados = JSON.parse(readFileSync(respPath, "utf8"));
if (!Array.isArray(resultados.turnos)) die("respuestas.json no trae turnos");

function buscarLibro() {
  const candidatos = [carpeta];
  for (const c of candidatos) {
    if (existsSync(join(c, "libro.json")) && existsSync(join(c, "mundo.json"))) return c;
  }
  return null;
}
const libroDir = buscarLibro();
if (!libroDir) die("No encuentro libro.json y mundo.json junto a " + carpeta);
const mundo = JSON.parse(readFileSync(join(libroDir, "mundo.json"), "utf8"));
function selloValido(dir) {
  const selloPath = join(dir, "SELLO.txt");
  if (!existsSync(selloPath)) return false;
  const lines = readFileSync(selloPath, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  const map = new Map();
  for (const line of lines) {
    const m = line.match(/^([a-f0-9]{64})\s+(.+)$/i);
    if (m) map.set(m[2].trim(), m[1].toLowerCase());
  }
  const turnos = existsSync(join(dir, "turnos.fuente.json")) ? "turnos.fuente.json" : "turnos.json";
  const required = ["mundo.json", "libro.json", turnos, "claves.json"];
  for (const label of required) {
    const p = join(dir, label);
    if (!existsSync(p)) return false;
    const expected = map.get(label) ?? map.get(label);
    const actual = createHash("sha256").update(readFileSync(p)).digest("hex");
    if (!expected || expected !== actual) return false;
  }
  return true;
}

if (!esEnsayo(carpeta) && !esEnsayo(libroDir)) {
  if (!selloValido(libroDir)) {
    die("BLOQUEADO: libro contado sin SELLO.txt valido. El oido grande solo acepta ensayo/ o una carpeta con sello valido.", 5);
  }
}

const clavesPath = [join(carpeta, "claves.json"), join(libroDir, "claves.json")].find((p) => existsSync(p)) ?? null;
const claves = clavesPath ? JSON.parse(readFileSync(clavesPath, "utf8")) : null;
const turnosFuentePath = existsSync(join(libroDir, "turnos.fuente.json"))
  ? join(libroDir, "turnos.fuente.json")
  : existsSync(join(libroDir, "turnos.json")) ? join(libroDir, "turnos.json") : null;
const turnosFuente = turnosFuentePath ? JSON.parse(readFileSync(turnosFuentePath, "utf8")) : [];
const seccionDe = new Map(turnosFuente.map((t) => [t.id, t.seccion ?? null]));

const correrSrc = readFileSync(ARNES, "utf8");
const marca = "resultados.push(runTurn(ses, turn));";
if (!correrSrc.includes(marca)) die("correr.mjs cambio: no encuentro el bucle de turnos.");
const insercion = [
  "const salidaTurno = runTurn(ses, turn);",
  "resultados.push(salidaTurno);",
  "globalThis.__HILOS_SNAP__ = globalThis.__HILOS_SNAP__ || {};",
  "globalThis.__HILOS_SNAP__[turn.id] = { despues: structuredClone(ses), uid: uidSeq, minuto: turnMinute };",
].join("\n  ");
let lib = correrSrc.replace(marca, insercion);
const parseLine = "const { carpeta, salida, sinCabeza } = parseArgs(process.argv.slice(2));";
if (!lib.includes(parseLine)) die("correr.mjs cambio: no encuentro parseArgs.");
lib = lib.replace(parseLine, "const { carpeta, salida, sinCabeza } = parseArgs(globalThis.__HILOS_ARGV__);");
// v2: la copia temporal lleva dos lineas mas, asi que su propio sha nunca coincide con el sello.
// Se verifica el sha del arnes sellado original, que es el que se copia.
const selfLine = '["arnes/correr.mjs", SELF_PATH]';
if (!lib.includes(selfLine)) die("correr.mjs cambio: no encuentro la guardia del sello.");
lib = lib.replace(selfLine, '["arnes/correr.mjs", ' + JSON.stringify(ARNES) + ']');
lib += "\n" + [
  "globalThis.__HILOS_API__ = {",
  "  runTurn,",
  "  restore(snap) {",
  "    uidSeq = snap.uid;",
  "    turnMinute = snap.minuto;",
  "    return structuredClone(snap.despues);",
  "  },",
  "};",
].join("\n");
const libPath = join(OIDO, ".replay-correr.mjs");
writeFileSync(libPath, lib);

const replayOut = join(OIDO, "salida-hilos", "replay-" + basename(carpeta) + ".json");
mkdirSync(dirname(replayOut), { recursive: true });
globalThis.__HILOS_ARGV__ = [libroDir, replayOut];
await import(pathToFileURL(libPath).href);
const api = globalThis.__HILOS_API__;
const snaps = globalThis.__HILOS_SNAP__ || {};

const { oir, decidir, familiaDelBanco, sha } = await import(pathToFileURL(join(OIDO, "oido.mjs")).href);
const SRC = (process.env.FARO_SRC ?? "/workspace/faro-src-1059") + "/src/lib/faro/";
const { sinMuletillas } = await import(pathToFileURL(SRC + "acuse.ts").href);

function canonDe(fam, lang) {
  return (lang === "en" ? fam.canonical.en : fam.canonical.es)[0];
}

async function escuchar(texto) {
  const f = await oir(sinMuletillas(texto));
  const d = decidir(f);
  const cands = [];
  if (d.modo !== "NO ENTENDI") {
    for (const a of d.familias) {
      const fam = familiaDelBanco(a.familia);
      if (!fam || cands.some((c) => c.fam === fam.id)) continue;
      cands.push({
        oido: a.familia,
        fam: fam.id,
        p: +Number(a.p).toFixed(4),
        pregunta: canonDe(fam, "es"),
        preguntaEn: canonDe(fam, "en"),
      });
    }
  }
  let modo = d.modo;
  if (modo !== "NO ENTENDI" && !cands.length) modo = "NO ENTENDI";
  return { modo, tarjetas: cands, top: f.slice(0, 3).map((a) => [a.familia, +Number(a.p).toFixed(4)]) };
}

function preguntar(snap, texto, lang, id) {
  const ses = api.restore(snap);
  const out = api.runTurn(ses, { id, hilo: null, idioma: lang, texto, confirmar: false, tocaCrear: false });
  return {
    kind: out.kind,
    family: out.family,
    verdict: out.verdict ?? "",
    question: out.question ?? null,
    filas: out.filas ?? [],
    via: out.via,
    diffLibro: out.diffLibro ?? [],
  };
}

function juzgar(clave, respuesta, orden) {
  if (!clave) return { clase: "sin_clave" };
  const payload = JSON.stringify({ clave, respuesta, orden });
  const py = [
    "import json, sys",
    "sys.path.insert(0, " + JSON.stringify(dirname(JUEZ)) + ")",
    "import juez",
    "p = json.loads(sys.stdin.read())",
    "clave = p['clave']",
    "r = p['respuesta']",
    "texto = r.get('verdict') or r.get('question') or ''",
    "if p['orden']:",
    "    diff = {'cambios': r.get('diffLibro') or []}",
    "    print(json.dumps(juez.juzgar_orden(clave, texto, r.get('filas') or [], diff, False), ensure_ascii=False))",
    "else:",
    "    print(json.dumps(juez.juzgar_pregunta(clave, texto), ensure_ascii=False))",
  ].join("\n");
  const res = spawnSync("python3", ["-c", py], { input: payload, encoding: "utf8" });
  if (res.status !== 0) return { clase: "sin_adjudicar", razon: (res.stderr || "").slice(0, 400) };
  try { return JSON.parse(res.stdout); } catch { return { clase: "sin_adjudicar", razon: "juez no devolvio json" }; }
}

const MESES = { enero:"01", febrero:"02", marzo:"03", abril:"04", mayo:"05", junio:"06", julio:"07", agosto:"08", septiembre:"09", setiembre:"09", octubre:"10", noviembre:"11", diciembre:"12", january:"01", february:"02", march:"03", april:"04", june:"06", july:"07", august:"08", september:"09", october:"10", november:"11", december:"12" };
function mesesEn(texto) {
  const s = (texto || "").toLowerCase();
  const out = new Set();
  for (const [nombre, num] of Object.entries(MESES)) {
    if (new RegExp("\\b" + nombre + "\\b").test(s)) out.add(num);
  }
  return out;
}
function pierdePeriodo(textoTurno, respuesta) {
  const pedidos = mesesEn(textoTurno);
  if (!pedidos.size) return false;
  const dichos = mesesEn(respuesta);
  if (!dichos.size) return false;
  for (const m of pedidos) if (dichos.has(m)) return false;
  return true;
}
function pierdeTema(textoTurno, pregunta, respuesta) {
  const t = (textoTurno || "").toLowerCase();
  const dichos = ((respuesta || "") + " " + (pregunta || "")).toLowerCase();
  const temas = [["gasolina","gas"],["peaje","toll","sunpass"],["renta","rent"],["remesa","envio","sent"],["tarjeta","card","mastercard","visa"],["prestamo","loan"],["propina","tip"],["farmacia","pharmacy"],["sedanos","super","grocery"]];
  for (const grupo of temas) {
    if (grupo.some((w) => t.includes(w)) && !grupo.some((w) => dichos.includes(w))) return true;
  }
  return false;
}
function soloPregunta(resp) {
  if (!resp) return false;
  if (resp.kind === "ask-back") return true;
  if ((resp.filas || []).length) return false;
  const texto = (resp.verdict || "") + " " + (resp.question || "");
  return /[?¿]/.test(texto);
}

async function analizarTurno(turno) {
  const lang = turno.idioma === "en" ? "en" : "es";
  const oido = await escuchar(turno.texto);
  const clave = claves ? claves[turno.id] : null;
  const snap = snaps[turno.id];
  const orden = clave?.clase === "orden";
  const tarjetas = [];
  const lista = oido.modo === "NO ENTENDI" ? [] : oido.tarjetas;
  for (let i = 0; i < lista.length; i++) {
    const card = lista[i];
    const pregunta = lang === "en" ? card.preguntaEn : card.pregunta;
    const item = { posicion: i + 1, oido: card.oido, familia: card.fam, pregunta };
    if (snap) {
      const resp = preguntar(snap, pregunta, lang, turno.id + "-c" + (i + 1));
      const juicio = juzgar(clave, resp, orden);
      item.respuesta = { kind: resp.kind, family: resp.family, verdict: resp.verdict, question: resp.question, filas: resp.filas, via: resp.via };
      item.juicio = juicio;
      item.cifraCorrecta = juicio.clase === "bien" || juicio.oido === "oyo bien";
      item.pierdePeriodo = pierdePeriodo(turno.texto, (resp.verdict || "") + " " + (resp.question || ""));
      item.pierdeTema = pierdeTema(turno.texto, pregunta, (resp.verdict || "") + " " + (resp.question || ""));
      item.falsoSeguro = juicio.clase === "falsos";
      item.ordenConTarjetaDePregunta = Boolean(orden && soloPregunta(resp));
    } else {
      item.sinEstado = true;
    }
    tarjetas.push(item);
  }
  return {
    id: turno.id,
    seccion: seccionDe.get(turno.id) ?? turno.seccion ?? null,
    idioma: lang,
    texto: turno.texto,
    kind: turno.kind,
    via: turno.via,
    oidoGrande: Boolean(turno.oidoGrande),
    modo: oido.modo,
    tarjetas,
    top: oido.top,
    algunaCifraCorrecta: tarjetas.some((c) => c.cifraCorrecta),
    posicionCorrecta: tarjetas.find((c) => c.cifraCorrecta)?.posicion ?? null,
  };
}

const llamados = [];
const todos = [];
for (const turno of resultados.turnos) {
  const fila = await analizarTurno(turno);
  todos.push(fila);
  if (turno.oidoGrande) llamados.push(fila);
}

function contar(filas) {
  const modos = { TARJETAS: 0, UNICA: 0, "NO ENTENDI": 0 };
  let conCifra = 0, ordenPregunta = 0, falsos = 0, pierdeP = 0, pierdeT = 0;
  for (const f of filas) {
    modos[f.modo] = (modos[f.modo] ?? 0) + 1;
    if (f.algunaCifraCorrecta) conCifra++;
    if (f.tarjetas.some((c) => c.ordenConTarjetaDePregunta)) ordenPregunta++;
    if (f.tarjetas.some((c) => c.falsoSeguro)) falsos++;
    if (f.tarjetas.some((c) => c.pierdePeriodo)) pierdeP++;
    if (f.tarjetas.some((c) => c.pierdeTema)) pierdeT++;
  }
  return { turnos: filas.length, modos, algunaCifraCorrecta: conCifra, ordenConTarjetaDePregunta: ordenPregunta, falsoSeguro: falsos, pierdePeriodo: pierdeP, pierdeTema: pierdeT };
}
function porSeccion(filas) {
  const g = {};
  for (const f of filas) {
    const s = f.seccion ?? "sin seccion";
    (g[s] ||= []).push(f);
  }
  const out = {};
  for (const [s, xs] of Object.entries(g)) out[s] = contar(xs);
  return out;
}

const mundoId = resultados.mundo ?? mundo.id ?? basename(libroDir);
const informe = {
  herramienta: "hilos.mjs",
  shaOido: sha,
  mundo: mundoId,
  carpeta,
  libro: libroDir,
  claves: clavesPath,
  nota: "La tabla si se hubiera preguntado corre el oido sobre todos los turnos y no afirma que haria la app.",
  llamados: {
    criterio: "oidoGrande === true",
    conteo: contar(llamados),
    porSeccion: porSeccion(llamados),
    turnos: llamados,
  },
  siSeHubieraPreguntado: {
    conteo: contar(todos),
    porSeccion: porSeccion(todos),
    turnos: todos,
  },
  porMundo: { [mundoId]: { llamados: contar(llamados), siSeHubieraPreguntado: contar(todos) } },
};
mkdirSync(dirname(salida), { recursive: true });
writeFileSync(salida, JSON.stringify(informe, null, 2) + "\n");
console.log(JSON.stringify({ salida, mundo: mundoId, shaOido: sha, llamados: informe.llamados.conteo, siSeHubieraPreguntado: informe.siSeHubieraPreguntado.conteo, claves: Boolean(clavesPath) }, null, 2));
