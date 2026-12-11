// Mapa estadístico del territorio de entrega (grupos 1 a 7 del acta).
// Tres nubes con peso: entrega, forma y destino. Encima del mapa mandan las
// reglas: la capa del «no» (alcance declarado, nunca invierte la familia) y la
// tabla de choques con las familias viejas. Distancia grande: actúa.
// Distancia corta: pregunta una sola vez. Sin señal: contesta el Asesor.

import { doblar, resolverPalabra } from "./diccionario.ts";
import { detectarDichos, enmascararDichos } from "./dichos.ts";

export type Salida = "tarjeta" | "contestar" | "preguntar" | "bloqueado";

export interface Negacion {
  tipo: "prohibicion" | "exclusion" | "sustitucion" | "alcance" | "destino";
  detalle: string;
}

export interface AnalisisEntrega {
  salida: Salida;
  puntaje: { entrega: number; forma: number; destino: number };
  territorios: string[];
  formaPedida: string | null;
  negaciones: Negacion[];
  viaVariante: boolean; // alguna palabra llegó por el diccionario de variantes
  dichos: string[]; // dichos populares detectados (sus palabras no puntuaron)
  alcance: Alcance; // grupo 4: alcance y completitud declarados
}

export interface Alcance {
  periodo: string | null; // null = sin corte de período, se declara en la tarjeta
  todo: boolean; // «todo» = todo lo anotado y vigente, nunca «todo» a secas
  solo: string | null; // territorio único cuando la frase dice «solo X»
  cantidad: number | null; // «últimos 20»: la capa lo lee y lo declara; callarlo sería prometer el libro entero
  montoMin: number | null; // 1.3.855: «de más de 100», en unidades menores de la moneda que se ve
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export function detectarAlcance(f: string, territorios: string[]): Alcance {
  let periodo: string | null = null;
  // Mes y año juntos nombran un solo corte compuesto («diciembre de
  // 2026»): ni el mes solo ni el año solo dicen lo que la frase dice.
  const mesNombrado = MESES.find((m) => new RegExp(`\\b${m}\\b`).test(f));
  const anioNombrado = f.match(/\bde (\d{4})\b/);
  if (mesNombrado && anioNombrado) periodo = `${mesNombrado}-${anioNombrado[1]}`;
  const ult = f.match(/ultimos\s+(\d+)\s+meses/);
  if (periodo) { /* el corte compuesto manda y la cadena no lo pisa */ }
  else if (/\bmes pasado\b/.test(f)) periodo = "mes-pasado";
  else if (/\beste mes\b/.test(f)) periodo = "este-mes";
  else if (ult) periodo = `ultimos-${ult[1]}-meses`;
  else if (/\bsemana pasada\b/.test(f)) periodo = "semana-pasada";
  else if (/\besta semana\b/.test(f)) periodo = "esta-semana";
  else if (/\bsemana que viene\b/.test(f)) periodo = "semana-que-viene";
  else if (/\bproximo mes\b/.test(f) || /\bmes que viene\b/.test(f)) periodo = "mes-que-viene";
  else if (/\bde hoy\b/.test(f)) periodo = "hoy";
  else if (/\bde ayer\b/.test(f)) periodo = "ayer";
  else if (/\beste ano\b/.test(f)) periodo = "este-ano";
  else if (/\b(?:el|del) ano pasado\b/.test(f)) periodo = "ano-pasado";
  else if (/\bde (\d{4})\b/.test(f)) periodo = `ano-${f.match(/\bde (\d{4})\b/)![1]}`;
  else {
    for (const m of MESES) if (new RegExp(`\\b(?:de|en|desde) ${m}\\b`).test(f)) periodo = m;
  }
  const todo = /\btodo\b/.test(f) || /\btodos\b/.test(f) || /\blibro\b/.test(f);
  let solo: string | null = null;
  const soloM = f.match(/\b(?:solo|unicamente|solamente)\s+(?:mis\s+|las\s+|los\s+|el\s+|la\s+)?([a-zñ]+)/);
  if (soloM) {
    const r = resolverPalabra(soloM[1]);
    if (r && territorios.includes(r.concepto)) solo = r.concepto;
  }
  const cantM = f.match(/\bultimos?\s+(\d+)\b(?!\s+meses)/);
  const cantidad = cantM ? parseInt(cantM[1], 10) : null;
  const montoM = f.match(/\b(?:de\s+)?(?:mas de|mayores? (?:a|de)|over|above|more than)\s+\$?\s*(\d+(?:[.,]\d{1,2})?)\b/);
  const montoMin = montoM ? Math.round(parseFloat(montoM[1].replace(",", ".")) * 100) : null;
  return { periodo, todo, solo, cantidad, montoMin };
}

// Peso por concepto en cada nube. Un concepto suma una sola vez por frase.
const NUBE_ENTREGA: Record<string, number> = {
  exportar: 5, descargar: 4, compartir: 4, enviar: 2, dar: 1,
};
const NUBE_FORMA: Record<string, number> = {
  excel: 5, pdf: 5, archivo: 4, documento: 3, tabla: 3, extracto: 3, csv: 3,
  registro: 2, historial: 2, reporte: 2, copia: 2, lista: 1,
};
const NUBE_DESTINO: Record<string, number> = {
  ia: 4, analizar: 3, computadora: 2, correo: 2,
};
const TERRITORIOS = new Set([
  "gastos", "deudas", "ingresos", "ahorros", "cuentas", "movimientos",
  "presupuestos", "tarjetas",
]);
const FORMAS = new Set(["excel", "pdf", "archivo", "documento", "tabla", "extracto", "csv"]);

export function analizarEntrega(frase: string): AnalisisEntrega {
  const doblada = doblar(frase);
  // La capa de dichos corre primero y enmascara sus tramos: las palabras
  // de una frase hecha no puntúan sueltas en el mapa.
  const dichosDetectados = detectarDichos(doblada);
  const f = enmascararDichos(doblada, dichosDetectados);
  const tokens = f.split(" ").filter(Boolean);
  const conceptos = new Map<string, "exacta" | "variante">();
  for (const t of tokens) {
    const r = resolverPalabra(t);
    if (r && !conceptos.has(r.concepto)) conceptos.set(r.concepto, r.via);
  }
  const puntaje = { entrega: 0, forma: 0, destino: 0 };
  for (const id of conceptos.keys()) {
    puntaje.entrega += NUBE_ENTREGA[id] ?? 0;
    puntaje.forma += NUBE_FORMA[id] ?? 0;
    puntaje.destino += NUBE_DESTINO[id] ?? 0;
  }
  // Giros coloquiales de entrega que viven en más de una palabra:
  // «shoot me the file», «send it over». Suman a la nube de entrega.
  if (/\bshoot me\b/.test(f) || /\bsend (it )?over\b/.test(f) || /\bhit me\b/.test(f) || /\bemail me\b/.test(f)) {
    puntaje.entrega += 4;
  }
  // Guardar solo es entrega con una forma al lado («guárdame eso en un
  // fichero»); «guarda mis ahorros» es de la familia del dinero. Ola 23.
  if (conceptos.has("guardar") && puntaje.forma > 0) puntaje.entrega += 4;
  let territorios = [...conceptos.keys()].filter((c) => TERRITORIOS.has(c));
  // Giro del oficio contable: el libro mayor son los movimientos. Ola 24.
  if (/\blibro mayor\b/.test(f) && !territorios.includes("movimientos")) territorios.push("movimientos");
  // La cuenta de la luz no es una cuenta del libro: es un recibo, y su
  // territorio es gastos. Ola de desconfianza 12.
  if (/\bcuenta de (luz|agua|telefono|internet|gas)\b/.test(f)) {
    territorios = territorios.filter((t) => t !== "cuentas");
    if (!territorios.includes("gastos")) territorios.push("gastos");
  }
  const negaciones: Negacion[] = [];
  let formaPedida: string | null = null;
  for (const id of conceptos.keys()) if (FORMAS.has(id)) formaPedida = id;
  if (!formaPedida && /\bestado de cuenta\b/.test(f)) formaPedida = "extracto";

  // --- Capa del «no»: alcance, nunca inversión de familia ---
  // La prohibición exige CERCANÍA: el «no» tiene que caer sobre el verbo
  // de entrega (a una o dos palabras). Un «no» de otra cláusula («no
  // tengo deudas, exporta mis gastos») no bloquea nada: su alcance es su
  // propia cláusula. Sonda de desconfianza 2026-12-04.
  // La prohibición se reconoce por la FORMA del verbo, no por la sola
  // cercanía del «no». En español la orden negativa vive en subjuntivo
  // (no exportes, no mandes, no compartas, no descargues, no envíes, no
  // pases, no des) o en infinitivo pegado (no exportar, no quiero
  // exportar). El «no» delante de un imperativo afirmativo es discurso,
  // no prohibición: «no, exporta los gastos», «no, no, exporta
  // tranquilo», «¿por qué no exportas...?» son órdenes de entregar.
  // Tanda de desconfianza 4: la regla de cercanía sola bloqueaba las tres.
  const FORMA_NEGATIVA = /^(export|mand|descarg|descargu|pas|envi)es$|^compartas$|^des$/;
  const INFINITIVOS = new Set(["exportar", "mandar", "compartir", "descargar", "enviar", "pasar"]);
  const PUENTE = new Set(["lo", "la", "me", "se", "quiero", "que"]);
  let prohibicion = false;
  tokens.forEach((t, i) => {
    const antes = tokens.slice(Math.max(0, i - 2), i);
    const hayNo = antes.some((a) => a === "no" || a === "nunca" || a === "jamas");
    if (!hayNo) return;
    if (FORMA_NEGATIVA.test(t)) prohibicion = true;
    if (INFINITIVOS.has(t) && antes.every((a) => a === "no" || a === "nunca" || a === "jamas" || PUENTE.has(a))) prohibicion = true;
  });
  // El relevo: «no me mandes el Excel, mándame el PDF» no es una
  // prohibición entera, es una sustitución con el «no» sobre la primera
  // forma. Si tras el verbo bloqueado viene otro verbo de entrega
  // afirmativo con su forma, manda el relevo. Segunda desconfianza.
  const relevo = f.match(/(?:mandame|pasame|enviame|dame)\s+(?:el\s+|la\s+)?(excel|pdf|archivo|documento|tabla)/);
  if (prohibicion && relevo) {
    prohibicion = false;
    negaciones.push({ tipo: "sustitucion", detalle: `relevo: sí ${relevo[1]}` });
    formaPedida = relevo[1];
  }
  if (prohibicion) {
    negaciones.push({ tipo: "prohibicion", detalle: "la entrega queda bloqueada, efecto cero" });
  }
  const excl = f.match(/\bsin\s+(?:la\s+|el\s+|los\s+|las\s+|mis\s+|tus\s+)?([a-zñ]+)\b(?!\s+que\b)/);
  if (excl) {
    const r = resolverPalabra(excl[1]);
    negaciones.push({ tipo: "exclusion", detalle: r ? r.concepto : excl[1] });
  }
  const sust = f.match(/(pdf|excel|archivo|documento|tabla)\s+no\b[^.]*?\b(excel|pdf|archivo|documento|tabla)\b/);
  if (sust) {
    negaciones.push({ tipo: "sustitucion", detalle: `no ${sust[1]}, sí ${sust[2]}` });
    formaPedida = sust[2];
  }
  if (/no\s+todo\b/.test(f)) negaciones.push({ tipo: "alcance", detalle: "no todo: alcance reducido" });
  if (/no\s+es\s+para\s+(otra\s+)?ia\b/.test(f) || /no\s+para\s+otra\s+ia\b/.test(f)) {
    negaciones.push({ tipo: "destino", detalle: "no es para otra IA" });
  }

  // --- Tabla de choques con las familias viejas ---
  const hayNumero = tokens.some((t) => /^[0-9]+$/.test(t));
  const choqueDinero = conceptos.has("enviar") && hayNumero && puntaje.forma === 0;
  // Anotar gana a entregar también con forma nombrada («anota este
  // gasto en Excel» es de la familia de anotar), salvo que haya un
  // verbo de entrega fuerte en la misma frase. Ola 15.
  const choqueAnotar = /\b(reporta|anota|apunta|registra|agrega)\b/.test(f) && (hayNumero || puntaje.forma > 0) && puntaje.entrega < 4;
  const choqueRegistroPersona =
    conceptos.has("registro") && conceptos.has("persona") && puntaje.forma === 0 && puntaje.entrega === 0;

  // --- Decisión ---
  let salida: Salida;
  if (negaciones.some((n) => n.tipo === "prohibicion")) {
    salida = "bloqueado";
  } else if (choqueDinero || choqueAnotar || choqueRegistroPersona) {
    salida = "contestar"; // manda la familia vieja: dinero, anotar, registro de la persona
  } else {
    const total = puntaje.entrega + puntaje.forma + puntaje.destino;
    const esPregunta = /^(cuanto|cuanta|cuantos|cuantas|que|cuando|donde|cual|como)\b/.test(f);
    // La construcción de dar pide forma al lado: el verbo débil con su
    // territorio y sin forma ni destino es distancia corta, y la casa
    // ya falló que la distancia corta pregunta una vez («dame mis
    // gastos», «pásame las deudas»: desempate del banco de
    // construcción). La ola de usuarios lo quiso mover a tarjeta y el
    // banco viejo la corrigió: el fallo asentado manda.
    const construccionDar = conceptos.has("dar") && puntaje.forma >= 2;
    // Un verbo de entrega fuerte (exportar, descargar, compartir) basta solo:
    // que falte la forma no baja la orden a pregunta; la forma se elige en la
    // tarjeta. Los verbos débiles (mandar, dame) sí necesitan compañía.
    // Verbo fuerte SIN nada que entregar no es tarjeta: «descarga la
    // app» no es de este territorio, y «exporta eso» necesita que se
    // nombre qué. Segunda desconfianza.
    const hayContenido = territorios.length > 0 || conceptos.has("datos") || conceptos.has("dinero") || puntaje.forma > 0 || puntaje.destino > 0;
    const verboFuerte = puntaje.entrega >= 4 && hayContenido;
    // Un destino fuerte (otra IA) con contenido nombrado también basta.
    // La construcción de dar («pásame eso a ChatGPT») nombra el contenido
    // por el pronombre: el destino fuerte con dar también basta. Tercera
    // desconfianza.
    const destinoFuerte = puntaje.destino >= 4 && (territorios.length > 0 || conceptos.has("datos") || conceptos.has("dinero") || conceptos.has("dar"));
    // La petición sin verbo («I need my expenses in Excel»): la forma
    // nombrada con su territorio y un verbo de necesidad en inglés es
    // una orden de entrega, no una pregunta. Tercera desconfianza.
    const peticionSinVerbo = puntaje.forma >= 5 && territorios.length > 0 && /\b(need|want)\b/.test(f);
    // La orden elíptica: forma fuerte y territorio, sin verbo y sin
    // forma de pregunta («mis gastos a exel», «mis gastos a Excel,
    // ¿puedes?» no, pero «mis gastos a Excel puedes» sí). El telégrafo
    // del teléfono es una orden, no una duda. Tanda de desconfianza 1.
    const ordenImplicita = puntaje.forma >= 5 && territorios.length > 0 && !esPregunta &&
      !/\b(llevo|tengo|uso|guardo|anoto|apunto|registro)\b/.test(f); // «llevo mis gastos en Excel» es una declaración, no una orden
    // Verbo fuerte sin contenido del libro: si tras el verbo no queda
    // ningún objeto concreto («exporta eso», «descarga»), se pregunta
    // qué. Si el objeto es concreto y no es del libro («descarga la
    // app», «comparte tu ubicación»), no es de este territorio.
    let sinObjetoConcreto = false;
    if (puntaje.entrega >= 4) {
      const iVerbo = tokens.findIndex((t) => /^(export|descarg|compart)/.test(t) || ["exportar", "descargar", "compartir"].includes(resolverPalabra(t)?.concepto ?? ""));
      const relleno = new Set(["por", "favor", "eso", "esto", "lo", "la", "el", "me", "mi", "mis", "tu", "tus", "un", "una", "de", "y"]);
      const resto = tokens.slice(iVerbo + 1).filter((t) => !relleno.has(t));
      sinObjetoConcreto = iVerbo >= 0 && resto.length === 0;
    }
    // LA PREGUNTA VIVA (integración 1.3.839, medida contra los 5,920
    // especímenes de los bancos del Asesor): una pregunta de verdad
    // («¿cómo marco un gasto como compartido?», «am I saving a bigger
    // share?», «how much money have I got altogether?») no se vuelve
    // tarjeta por una variante o por compartir usado como nombre.
    // Solo la atraviesa el verbo de entrega exacto y fuerte
    // (exportar/descargar) o una forma fuerte nombrada: «¿puedes
    // exportar mis gastos?» y «can you export my expenses to Excel?»
    // siguen siendo la orden que son.
    const interrogativa = /[¿?]/.test(frase) || /^(cuanto|cuanta|cuantos|cuantas|que|cuando|donde|cual|como|how|what|when|where|which|am|is|are|will|do|does|did)\b/.test(f);
    const verboExactoFuerte = conceptos.get("exportar") === "exacta" || conceptos.get("descargar") === "exacta";
    if (interrogativa && !verboExactoFuerte && puntaje.forma < 5) salida = "contestar";
    else if (verboFuerte || destinoFuerte || total >= 6 || construccionDar || peticionSinVerbo || ordenImplicita) salida = "tarjeta";
    else if (puntaje.entrega >= 4 && sinObjetoConcreto) salida = "preguntar";
    else if (esPregunta) salida = "contestar";
    else if (total >= 1 && territorios.length > 0) salida = "preguntar";
    else salida = "contestar";
  }

  return {
    salida,
    puntaje,
    territorios,
    formaPedida,
    negaciones,
    viaVariante: [...conceptos.values()].includes("variante"),
    dichos: dichosDetectados.map((d) => d.id),
    alcance: detectarAlcance(f, territorios),
  };
}
