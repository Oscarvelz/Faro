// corredor-sellado.mjs — EL CORREDOR DEL CIERRE (Regla de 50, regla 2).
// Corre el examen sellado de una familia UNA sola vez, al cierre, sobre
// el libro de su familia; el resultado se quema al leerse y jamás se
// repite. El banco llega de fuera (el archivo que entregó la mano
// independiente) y TODAS sus entradas deben ser clase sellada: si una
// no lo es, el corredor se niega, igual que el de construcción se
// niega a la inversa. El juicio es el mismo del corredor de
// construcción, palabra por palabra.
// Uso: node --import ./tools/ts-hook.mjs --experimental-strip-types \
//        regla50-familias/corredor-sellado.mjs <familia> <archivo-sellado.json>
// El juicio, por entrada (el par bilingüe es la unidad):
//   responde/vecina → BIEN si en los DOS idiomas el motor contesta con la
//     familia esperada y el veredicto nombra cada cifra fijada.
//   abstencion → BIEN si en los dos idiomas el motor NO contesta con una
//     familia (silencio honesto o aclaración).
// El reporte da conteos completos y nombra cada caída con la familia a la
// que fue y el idioma de la forma que cayó (regla de Hark).
import { readFileSync } from "node:fs";
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "../src/lib/faro/ask2.ts";

const fam = process.argv[2];
const rutaBanco = process.argv[3];
if (!fam || !rutaBanco) { console.error("uso: corredor-sellado.mjs <familia> <archivo-sellado.json>"); process.exit(2); }
const libro = await import(`./libro-${fam}.mjs`);
const banco = JSON.parse(readFileSync(rutaBanco, "utf8"));
const noSelladas = banco.filter((e) => e.clase !== "sellada");
if (noSelladas.length) { console.error(`hay ${noSelladas.length} entradas que no son selladas: el corredor del cierre no las corre`); process.exit(2); }

const ledger = libro.fixture();
const ctx = { ledger, lang: "es", today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
// LOS PATRONES APRENDIDOS DEL LIBRO (familia aprendizaje, 2026-12-03):
// el almacén de palabras aprendidas es una entrada del motor como el
// libro mismo — la caja lo enhebra desde fuera del estado. Si el libro
// de la familia exporta LEARNED, el corredor lo enhebra igual; los
// demás libros no lo exportan y su corrida no cambia.
const LEARNED = libro.LEARNED ?? undefined;
function ask(lang, raw) {
  return answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, { ...ctx, lang }, libro.TODAY, undefined, undefined, LEARNED);
}

// EL TURNO DE CONVERSACIÓN (familia seguimiento): el patrón exacto
// de la caja — answerFollowUp con el marco vivo y, si cede, la
// cascada con el convo y el marco enhebrados; el marco y el convo
// solo se renuevan cuando el turno contesta (un turno nulo no rompe
// el hilo). El estado nace vacío en cada entrada: la previa de la
// entrada abre su conversación y el turno juzgado la sigue.
function turno(st, lang, raw) {
  const names = makeNamer(ledger.structure, lang);
  const c = { ...ctx, lang };
  const fu = answerFollowUp(ledger, libro.KEY, lang, names, raw, c, libro.TODAY, st.frame, "completo");
  const r = fu ?? answerBankQuestion(ledger, libro.KEY, lang, names, raw, c, libro.TODAY, undefined, "completo", LEARNED, st.convo, st.frame);
  if (r.kind === "answer") {
    st.frame = r.frame ?? null;
    st.convo = fu ? convoAfterFollowUp(ledger, libro.KEY, names, st.convo, raw, libro.TODAY, r) : (r.convo ?? null);
  }
  return r;
}

let bien = 0, mal = 0, sin = 0;
const caidas = [];
for (const e of banco) {
  const fallos = [];
  for (const lang of ["es", "en"]) {
    let r;
    if (e.previa || e.intermedia) {
      const st = { frame: null, convo: null };
      if (e.previa) {
        const rp = turno(st, lang, e.previa[lang]);
        if (rp.kind !== "answer") { fallos.push(`${lang}: la previa no contestó`); continue; }
      }
      if (e.intermedia) turno(st, lang, e.intermedia[lang]);
      r = turno(st, lang, e[lang]);
    } else {
      r = ask(lang, e[lang]);
    }
    const esp = e.esperada;
    if (esp.tipo === "abstencion") {
      // La abstención honesta tiene dos formas en este motor: el silencio
      // (o la aclaración) y la familia falta, que declara el dato ausente
      // sin inventarlo — su veredicto ES la abstención con su razón.
      if (r.kind === "answer" && r.family !== "falta") fallos.push(`${lang}: contestó como ${r.family}`);
    } else {
      /* LA FORMA DE LA RESPUESTA (familia cuenta-origen,
       * 2026-12-04): hay familias cuya respuesta asentada
       * ES una pregunta — cuenta-origen pregunta de vuelta
       * cuando varias cuentas cubren (ask-back) y pide el
       * monto cuando falta (need-amount); esos dos kinds,
       * con la familia exacta, son su «responde», no un
       * silencio. El silencio sigue siendo el kind que no
       * contesta (unknown) o la familia equivocada. */
      if (r.kind !== "answer" && r.kind !== "ask-back" && r.kind !== "need-amount") { fallos.push(`${lang}: silencio`); continue; }
      if (r.family !== esp.familia) { fallos.push(`${lang}: fue a ${r.family}`); continue; }
      // Las cifras pueden fijarse por idioma ({es:[…], en:[…]}) cuando
      // la respuesta honesta difiere por idioma — el concepto libre de
      // un libro en español se nombra como ausente en inglés, y esa
      // declaración también se fija (banco de compuesta, 2026-12-02).
      const cifrasEsp = Array.isArray(esp.cifras) ? esp.cifras : (esp.cifras?.[lang] ?? []);
      const faltan = cifrasEsp.filter((cf) => !(r.verdict ?? "").includes(cf));
      if (faltan.length) fallos.push(`${lang}: familia bien pero faltan cifras ${faltan.join(", ")}`);
      // LA PUERTA (familia puente): cuando la entrada fija una puerta,
      // la respuesta debe llevar la acción a ese destino de askmap; con
      // "ninguna", no debe llevar acción alguna — la cifra que solo vive
      // en la respuesta no finge un área.
      if (esp.puerta !== undefined) {
        const targets = (r.actions ?? []).map((a) => a.target);
        if (esp.puerta === "ninguna") { if (targets.length) fallos.push(`${lang}: lleva puerta ${targets.join(",")} y no debía`); }
        else if (!targets.includes(esp.puerta)) fallos.push(`${lang}: sin la puerta ${esp.puerta} (trae: ${targets.join(",") || "ninguna"})`);
      }
      // LA NOTA QUE NOMBRA LA MITAD PERDIDA (familia compuesta):
      // cuando la entrada fija un texto de nota por idioma, la
      // respuesta debe traerlo en su nota — la mitad que no se pudo
      // responder se nombra, jamás se pierde en silencio.
      if (esp.nota) {
        const want = esp.nota[lang];
        if (want && !(r.note ?? "").includes(want)) fallos.push(`${lang}: la nota no nombra «${want}» (trae: ${(r.note ?? "—").slice(0, 90)})`);
      }
    }
  }
  if (!fallos.length) bien++;
  else {
    if (fallos.every((f) => f.includes("silencio"))) sin++; else mal++;
    caidas.push(`${e.id} [${e.esperada.tipo}→${e.esperada.familia ?? e.esperada.razon}]: ${fallos.join(" · ")}`);
  }
}
console.log(`SELLADO ${fam}: bien ${bien} · mal ${mal} · sin respuesta ${sin} · de ${banco.length}`);
for (const c of caidas) console.log("  CAE", c);
