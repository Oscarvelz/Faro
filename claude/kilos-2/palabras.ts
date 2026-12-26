/* EL VOCABULARIO que `kilos-2` añade a ../kilos, sellado antes del examen y de la pieza. */
type A = "es" | "en"; type R = Record<A, string>;
/** Un solo envase o una sola docena dicha con artículo: es la forma de nombrar la cosa, no una cantidad. */
export const UNO: R = { es: "un[oa]?", en: "an?|one" };
/** Verbos de esfuerzo en primera persona: lo que se corre, se baja o se bebe no es dinero. */
export const HAGO: R = { es: "corro|camino|nado|pedaleo|ando|recorro|bajo|pierdo|subo|aumento|engordo|levanto|cargo|bebo|manejo|troto|corri|camine|nade|baje|perdi|levante|bebi", en: "i (?:run|walk|swim|bike|cycle|hike|jog|ride|lose|drop|gain|lift|carry|drink|drive|ran|walked|swam|biked|lost|gained|lifted|drank|drove)" };
/** Lo que une dos cantidades en la misma compra. */
export const UNE: R = { es: "y|e|más|mas|con|,", en: "and|plus|with|," };
