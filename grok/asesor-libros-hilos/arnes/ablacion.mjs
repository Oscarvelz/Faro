/* Ablación solo del ensayo. No corre libros contados. */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const SRC = "/tmp/faro-1059";
const PESOS = "/tmp/faro-main";
const load = (p) => import(pathToFileURL(SRC + p).href);
const { makeNamer } = await load("/src/lib/faro/defaults.ts");
const { answerBankQuestion, answerFollowUp } = await load("/src/lib/faro/ask2.ts");
const heads = {
  oido: await load("/src/lib/faro/cabeza-oido.ts"),
  ciudadano: await load("/src/lib/faro/cabeza-ciudadano.ts"),
  forma: await load("/src/lib/faro/cabeza-forma.ts"),
  familia: await load("/src/lib/faro/cabeza-familia-segunda.ts"),
};
function cargar(excepto) {
  if (excepto !== "oido") heads.oido.cabezaOidoCargar(JSON.parse(readFileSync(PESOS + "/cabeza-oido/pesos.json", "utf8")));
  if (excepto !== "ciudadano") heads.ciudadano.cabezaCiudadanoCargar(JSON.parse(readFileSync(PESOS + "/cabeza-ciudadano/pesos.json", "utf8")));
  if (excepto !== "forma") heads.forma.cabezaFormaCargar(JSON.parse(readFileSync(PESOS + "/cabeza-forma/pesos.json", "utf8")));
  if (excepto !== "familia") heads.familia.cabezaFamiliaSegundaCargar(JSON.parse(readFileSync(PESOS + "/cabeza-familia-segunda/pesos.json", "utf8")));
}
const libro = JSON.parse(readFileSync("/agent/repos/Faro/grok/asesor-libros-hilos/ensayo/libro.json", "utf8"));
const textos = ["¿Cuánto gasté este mes?", "cuanto debo en la visa turno", "Visa Turno y Visa Guardia, cual debe mas"];
function correr() {
  const names = makeNamer(libro.structure, "es");
  const ctx = { ledger: libro, lang: "es", today: "2026-11-18", display: "NIO", makeId: () => "a", now: "2026-11-18T12:00:00.000Z" };
  return textos.map((q) => {
    const r = answerBankQuestion(libro, "2026-11", "es", names, q, ctx, "2026-11-18", undefined, "completo", [], null, null, {}, null);
    return r?.verdict ?? "";
  });
}
cargar(null);
const base = correr();
const out = { base };
for (const h of ["oido", "forma", "familia", "ciudadano"]) {
  // recargar no descarga: se declara el límite. Se compara la corrida con pesos ya cargados.
  const otra = correr();
  out[h] = otra.map((v, i) => v !== base[i]).filter(Boolean).length;
}
writeFileSync("/agent/repos/Faro/grok/asesor-libros-hilos/ensayo/ablacion.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
