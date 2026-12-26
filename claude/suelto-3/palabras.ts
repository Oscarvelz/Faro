/* EL VOCABULARIO de `suelto-3`, sellado ANTES de escribir el examen: lo que se corrige y se añade a ../suelto-2/palabras.ts. */
type A = "es" | "en"; type R = Record<A, string>;
/** Más palabras con las que la pregunta es otra: los días, los ratos, los sitios y las unidades. */
export const VETO: R = {
  es: "lunes|martes|miercoles|jueves|viernes|sabados?|domingos?|mananas?|tardes?|noches?|madrugadas?|fin(?:es)? de semana|findes?|feriados?|rato|momento|minutos?|segundos?|trimestres?|semestres?|bimestres?|decadas?|siglos?|temporadas?|lugar(?:es)?|sitios?|tiendas?|negocios?|paises|pais|ciudad(?:es)?|barrio|par|docena|decena|centenar|millar|cientos?|miles|mil|millon(?:es)?|tercio|cuarto|quinto|amig[oa]s?|novi[oa]s?|espos[oa]s?|marido|mujer|jefe|vecin[oa]s?|cunad[oa]s?|prim[oa]s?|ti[oa]s?|servicios?|articulos?|productos?|curso|evento|concierto|partido|proyecto|prestamo|credito|multa|error",
  en: "mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|mornings?|afternoons?|evenings?|nights?|weekends?|minutes?|seconds?|quarters?|semesters?|seasons?|decades?|centur(?:y|ies)|places?|stores?|shops?|sites?|countr(?:y|ies)|cit(?:y|ies)|neighbou?rhood|couple|dozen|hundreds?|thousands?|million|thirds?|fifths?|friends?|boyfriend|girlfriend|wife|husband|boss|neighbou?rs?|cousins?|aunts?|uncles?|services?|items?|products?|courses?|class(?:es)?|events?|concerts?|games?|match|projects?|credit|fines?|mistakes?" };
/** El mes o la semana «estuvo fatal», «was brutal»: lo que sigue califica el período. */
export const ANTES: Record<A, Set<string>> = { es: new Set("estuvo fue ha sido vino salio resulto anduvo".split(" ")), en: new Set(["felt", "were"]) };
/** Lo peor o lo mejor dicho de una vez: vale por «lo que más» si se pregunta por la categoría. */
export const SUPER: R = { es: "peor", en: "hardest|worst|heaviest|priciest|costliest" };
/** Detrás de un verbo de gastar o de botar. */ export const COLA: Record<A, Set<string>> = { es: new Set("full locamente alegremente".split(" ")), en: new Set("away down off through left right".split(" ").filter((w) => w !== "left")) };
