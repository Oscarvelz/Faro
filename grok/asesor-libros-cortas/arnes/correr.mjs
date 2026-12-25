/* Reproduce el turno de ask-box.tsx (1.3.1058) en Node.
 * Sesión fresca y libro fresco por pregunta. Hoy viene del mundo, no del reloj.
 * La mente ONNX del oído no corre aquí. */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SRC = process.env.FARO_SRC ?? "/tmp/faro-arnes-1058";
const PESOS = process.env.FARO_PESOS ?? "/agent/repos/Faro";
const libroId = process.argv[2];
const modo = process.argv[3] ?? "contado"; // contado | ensayo
if (!libroId) {
  console.error("uso: node correr.mjs L1|ENSAYO [contado|ensayo]");
  process.exit(2);
}

const root = new URL("../", import.meta.url);
const base = modo === "ensayo" || libroId === "ENSAYO"
  ? new URL("../ensayo/", import.meta.url)
  : new URL(`../libros/${libroId}/`, import.meta.url);

function sha256(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

if (modo === "contado") {
  const sello = readFileSync(new URL("../SELLO.txt", import.meta.url), "utf8");
  const files = [
    [`libros/${libroId}/mundo.json`, `mundo ${libroId}`],
    [`libros/${libroId}/preguntas.json`, `preguntas ${libroId}`],
    [`libros/${libroId}/claves.json`, `claves ${libroId}`],
    ["arnes/juez.py", "juez"],
    ["arnes/correr.mjs", "arnes"],
    ["PRONOSTICO.md", "pronostico"],
  ];
  for (const [rel, label] of files) {
    const hex = sha256(new URL("../" + rel, import.meta.url));
    if (!sello.includes(hex)) {
      console.error("SELLO ROTO", label, hex);
      process.exit(3);
    }
  }
}

const { makeNamer } = await import(pathToFileURL(SRC + "/src/lib/faro/defaults.ts").href);
const { answerBankQuestion, answerFollowUp, classifyBankQuestion } = await import(pathToFileURL(SRC + "/src/lib/faro/ask2.ts").href);
const { alPreguntar, sesionVacia } = await import(pathToFileURL(SRC + "/src/lib/faro/libreta.ts").href);
const { parsePrograma, parseRelato } = await import(pathToFileURL(SRC + "/src/lib/faro/relato.ts").href);
const { parseOrden } = await import(pathToFileURL(SRC + "/src/lib/faro/orden.ts").href);
const { acuseSolo } = await import(pathToFileURL(SRC + "/src/lib/faro/acuse.ts").href);
const { analizarEntrega } = await import(pathToFileURL(SRC + "/src/lib/faro/expediente/mapa-entrega.ts").href);
const { cabezaOidoCargar } = await import(pathToFileURL(SRC + "/src/lib/faro/cabeza-oido.ts").href);
const { cabezaCiudadanoCargar } = await import(pathToFileURL(SRC + "/src/lib/faro/cabeza-ciudadano.ts").href);
const { cabezaFormaCargar } = await import(pathToFileURL(SRC + "/src/lib/faro/cabeza-forma.ts").href);
const { cabezaFamiliaSegundaCargar } = await import(pathToFileURL(SRC + "/src/lib/faro/cabeza-familia-segunda.ts").href);
const { isLedgerDeep } = await import(pathToFileURL(SRC + "/src/lib/faro/defaults.ts").href);

cabezaOidoCargar(JSON.parse(readFileSync(PESOS + "/cabeza-oido/pesos.json", "utf8")));
cabezaCiudadanoCargar(JSON.parse(readFileSync(PESOS + "/cabeza-ciudadano/pesos.json", "utf8")));
cabezaFormaCargar(JSON.parse(readFileSync(PESOS + "/cabeza-forma/pesos.json", "utf8")));
cabezaFamiliaSegundaCargar(JSON.parse(readFileSync(PESOS + "/cabeza-familia-segunda/pesos.json", "utf8")));

const mundo = JSON.parse(readFileSync(new URL("./mundo.json", base), "utf8"));
const libro0 = JSON.parse(readFileSync(new URL("./libro.json", base), "utf8"));
if (!isLedgerDeep(libro0)) {
  console.error("el libro no carga como estado válido");
  process.exit(4);
}
const preguntas = JSON.parse(readFileSync(new URL("./preguntas.json", base), "utf8"));
const HOY = mundo.hoy;
const KEY = HOY.slice(0, 7);
const G = globalThis;
G.__VOTOS ??= {};
G.__CONTAR = true;

const out = [];
for (const pr of preguntas) {
  const st = JSON.parse(JSON.stringify(libro0));
  const lang = pr.idioma === "en" ? "en" : "es";
  const names = makeNamer(st.structure, lang);
  const ctx = { ledger: st, lang, today: HOY, display: st.settings.display, makeId: () => "id", now: `${HOY}T18:00:00.000Z` };
  const clean = pr.texto.trim();
  const antes = JSON.stringify(G.__VOTOS);
  let via = "cascada", r = null, extra = null;
  const ent = analizarEntrega(clean);
  if (ent.salida === "bloqueado") via = "exportacion-bloqueada";
  else if (ent.salida === "tarjeta") via = "exportacion-tarjeta";
  else if (ent.salida === "preguntar" && ent.puntaje.entrega >= 4) via = "exportacion-pregunta";
  let relatoDesnudo = null, relatoAccion = null;
  if (via === "cascada") {
    const cls = classifyBankQuestion(clean);
    if (!cls.isQuestion) {
      const rr = parseRelato(st, KEY, lang, names, clean, HOY);
      if (rr.kind !== "unknown") {
        if (rr.kind === "drafts" && rr.bareOnly) relatoDesnudo = rr;
        else if (rr.kind === "ask" && rr.bareAsk) relatoAccion = rr;
        else { via = "relato"; extra = rr; }
      }
      if (via === "cascada") {
        const pg = (relatoDesnudo || relatoAccion) ? { kind: "unknown" } : parsePrograma(st, KEY, lang, names, clean, HOY);
        if (pg.kind !== "unknown") { via = "programa"; extra = pg; }
      }
      if (via === "cascada" && !relatoDesnudo && !relatoAccion) {
        const or = parseOrden(st, KEY, lang, names, clean, HOY);
        if (or.kind !== "unknown") { via = "orden"; extra = or; }
      }
      if (via === "cascada" && !relatoDesnudo && !relatoAccion && /^(?:crea|crear|create)\s+/i.test(clean)) via = "crear";
    }
  }
  if (via === "cascada") {
    const hilo = alPreguntar(sesionVacia(), ctx.now);
    const fu = answerFollowUp(st, KEY, lang, names, clean, ctx, HOY, null, "completo", []);
    r = fu ?? answerBankQuestion(st, KEY, lang, names, clean, ctx, HOY, undefined, "completo", [], null, null, { advisorName: null, greetPending: false, callIndex: 0, cierreCordial: false }, hilo);
    if (r.kind === "unknown" && relatoDesnudo) { via = "relato-desnudo"; extra = relatoDesnudo; }
    else if (r.kind === "unknown" && relatoAccion) { via = "relato-accion"; extra = relatoAccion; }
    else if (r.kind === "unknown") {
      const ac = acuseSolo(clean);
      if (ac) via = "acuse";
      else {
        const or = parseOrden(st, KEY, lang, names, clean, HOY);
        if (or.kind !== "unknown") { via = "orden-reserva"; extra = or; }
      }
    }
  }
  const despues = JSON.stringify(G.__VOTOS);
  out.push({
    id: pr.id,
    texto: pr.texto,
    idioma: lang,
    via,
    kind: r?.kind ?? null,
    family: r?.family ?? null,
    verdict: r?.verdict ?? null,
    pieces: (r?.pieces ?? []).map((x) => ({ label: x.label, minor: x.minor, currency: x.currency })),
    note: r?.note ?? null,
    source: r?.source ?? null,
    lines: r?.lines ?? null,
    extra: extra ? JSON.stringify(extra) : null,
    cabezasTocadas: antes !== despues,
    crudo: r,
  });
}

writeFileSync(new URL("./respuestas.json", base), JSON.stringify(out, null, 1));
writeFileSync(new URL("./votos.json", base), JSON.stringify(G.__VOTOS, null, 1));
console.log("corridas", out.length, libroId);
