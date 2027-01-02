// La medida misma, igual en la casa (tiempo.mjs) y en el teléfono (telefono.html). Solo usa el libro de prueba de la casa, inventado.
export const FRASES = [
  ["es", "¿Cuánto me queda este mes?"], ["es", "¿Cuánto gasto en promedio al mes?"], ["es", "¿Puedo comprar una cocina de 800?"],
  ["es", "¿Cuánto debo?"], ["es", "¿Cuánto gasté este mes?"], ["es", "¿Gasté más que el mes pasado?"],
  ["es", "Si me quedo sin trabajo, ¿cuánto me duran los ahorros?"], ["es", "¿Cuánto gasté en comida?"], ["es", "¿Cuánto le mandé a Primo Diego este año?"],
  ["es", "Hola"], ["en", "How much can I spend today?"], ["en", "How much came in this month?"], ["en", "How am I doing on the 50/30/20 rule?"],
  ["en", "What percentage of my income do I save?"], ["en", "What is due this week?"],
];
export function unaSolaMoneda(libro) {
  const l = structuredClone(libro);
  for (const m of Object.values(l.months)) for (const x of m.lines) if (x.currency === "NIO") { x.currency = "USD"; x.amountMinor = 50000; }
  return l;
}
export const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

export function preguntador({ ask, prueba, makeNamer }, libro) {
  const nombres = { es: makeNamer(libro.structure, "es"), en: makeNamer(libro.structure, "en") };
  const { HOY_PRUEBA: hoy, KEY_PRUEBA: key } = prueba;
  return (lang, q) => ask.answerBankQuestion(libro, key, lang, nombres[lang], q,
    { ledger: libro, lang, today: hoy, display: libro.settings.display, makeId: () => "q", now: `${hoy}T12:00:00.000Z` }, hoy);
}
/** Cada frase, `vueltas` veces sin la segunda vuelta y otras tantas con ella, alternando quién va primero. Devuelve la mediana de cada una. */
export async function mide(preguntar, vueltas, respiro = async () => {}) {
  const una = (sin, l, q) => { globalThis.__SIN_AVISO = sin; const t = performance.now(); preguntar(l, q); return performance.now() - t; };
  for (const [l, q] of FRASES) { una(true, l, q); una(false, l, q); await respiro(); }
  const t = FRASES.map(() => ({ antes: [], despues: [] }));
  for (let v = 0; v < vueltas; v++) for (const [i, [l, q]] of FRASES.entries()) {
    for (const sin of v % 2 ? [true, false] : [false, true]) t[i][sin ? "antes" : "despues"].push(una(sin, l, q));
    await respiro(v, i);
  }
  const filas = t.map((x, i) => ({ q: FRASES[i][1], antes: mediana(x.antes), despues: mediana(x.despues) }));
  const s = (k) => filas.reduce((a, f) => a + f[k], 0) / filas.length;
  return { antes: s("antes"), despues: s("despues"), razon: s("despues") / s("antes"), peor: Math.max(...filas.map((f) => f.despues)), filas };
}
