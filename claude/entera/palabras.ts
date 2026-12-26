/* CUÁNDO UNA PREGUNTA QUE EMPIEZA COMO QUIEN SIGUE ES UNA PREGUNTA ENTERA. Sellado antes que el examen. `Hilo` (../hilo-3/pieza.ts) toma por continuación todo lo que empieza por «si gasto», «dime», «con», «para», «do»… Aquí, las que traen dentro su propia pregunta. Se miran sin tildes y en minúscula. */
type A = "es" | "en"; const PIDE = "cuanto|cuanta|cuantos|cuantas|como|alcanza|alcanzaria|puedo|podria|queda|quedaria|cierro|termino";
export const ENTERA: Record<A, string[]> = {
  es: [`(?:y |pero |entonces |ahora )?si (?:gasto|compro) (?=.*(?:${PIDE})).+`, "dime (?:por favor )?(?:cuanto|cuanta|cuantos|cuantas|cual|cuales|cuando|como|quien|si|que|en que|a quien|de que|donde) \\S+ .+", `(?:con|para) \\S+ (?=.*(?:cuanto|cuanta|alcanza|puedo|podria)).+`],
  en: ["do (?:i|we|my|the|they) \\S+.*", "what if i spend (?=.*(?:how much|left|enough|can i|could i|end)).+", "(?:with|for) \\S+ (?=.*(?:how much|enough|can i|could i|do i)).+", "say (?:i|we) (?=.*(?:how much|left|enough|can i)).+"],
};
