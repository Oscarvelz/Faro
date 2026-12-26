/**
 * FARO — Captura Inteligente, Ola 2: el intérprete de lenguaje natural
 * (mapa F2). Puro, sin DOM: convierte una frase («Almuerzo, $300», «pagué
 * 200 de luz y 150 de agua», «Me pagaron 500 dólares de la remesa») en
 * borradores de la bandeja. Es una gramática de patrones sobre las piezas
 * de la casa — las reglas por comercio de bankbook, el voto por historial
 * de quickadd (suggestHome), el lector de fechas de receiptparse — con
 * condiciones de disparo y de silencio por patrón: lo que no se puede
 * saber NO se inventa; nace nulo y la mesa lo pregunta (missing), y lo
 * adivinado nace marcado (unsure). Jamás guarda: solo la mesa escribe.
 *
 * Los lectores de montos de recibos piden decimales ($22.04); la frase
 * viva trae enteros ($300), así que el monto de frase tiene su lector
 * propio aquí, con la misma disciplina: primero lo firmado (signo o
 * nombre de moneda), después lo desnudo con contexto de dinero, y las
 * palabras-número solo cuando la frase las sostiene.
 */
import { findRule, importBook, merchantKey, splitTarget } from "./bankbook.ts";
import { datesLoose } from "./receiptparse.ts";
import { findDup, validateDraft } from "./drafts.ts";
import { suggestHome } from "./quickadd.ts";
import { normName } from "./subs.ts";
import { displayName } from "./defaults.ts";
import type { Currency, Draft, Lang, LedgerState } from "./types.ts";

export type ParseCtx = {
  ledger: LedgerState;
  lang: Lang;
  today: string;               // YYYY-MM-DD
  display: Currency;           // la moneda de vista: el monto sin señal cae aquí, en ámbar
  makeId: () => string;
  now: string;                 // ISO — createdAt de los borradores
};

/** El plegado 1:1 de la casa para frases: minúsculas y sin acentos, carácter
 * a carácter, SIN cambiar longitudes — los tramos hallados sobre el texto
 * plegado sirven tal cual sobre la frase original (que conserva sus
 * acentos en el concepto). */
const ACCENT: Record<string, string> = { "á": "a", "é": "e", "í": "i", "ó": "o", "ú": "u", "ü": "u", "ñ": "n", "Á": "A", "É": "E", "Í": "I", "Ó": "O", "Ú": "U", "Ü": "U", "Ñ": "N" };
const fold = (s: string) => s.toLowerCase().replace(/[áéíóúüñÁÉÍÓÚÜÑ]/g, (c) => ACCENT[c] ?? c);
/** Un patrón tolerante a acentos para tachar palabras de la frase viva:
 * cada vocal se abre a su clase acentuada (compre → compr[eé]). */
const wordRe = (w: string) => w.replace(/[aeiou]/g, (v) => ({ a: "[aá]", e: "[eé]", i: "[ií]", o: "[oó]", u: "[uúü]" }[v] ?? v)).replace(/n(?![a-z])/g, "[nñ]");
const pad = (n: number) => String(n).padStart(2, "0");

function shiftDay(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/* ------------------------------------------------------------------ montos */

/** Un monto hallado en la frase, con su tramo para poder tacharlo del concepto. */
type MoneyHit = { minor: number; currency: Currency | "EUR" | ""; from: number; to: number; signed: boolean };

const NUM = String.raw`\d{1,3}(?:[.,\s]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?`;
const toMinor = (txt: string): number | null => {
  const t = txt.replace(/\s/g, "");
  const m = /^(\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,](\d{1,2}))?$/.exec(t);
  if (!m) return null;
  const whole = Number(m[1].replace(/[.,]/g, ""));
  const cents = m[2] ? Number(m[2].padEnd(2, "0")) : 0;
  if (!Number.isFinite(whole)) return null;
  return whole * 100 + cents;
};

/** Palabras-número ES/EN: un parser acotado (unidades, decenas, cientos,
 * mil, millón) que solo compone secuencias pegadas y devuelve su valor y
 * su tramo. «trescientos» → 300; «two hundred fifty» → 250. */
const WORD_VAL: Record<string, number> = {
  cero: 0, uno: 1, un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
  veinte: 20, veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
  treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90,
  cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400,
  quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900,
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
};
const wordNumbers = (seg: string): { minor: number; from: number; to: number }[] => {
  const words = [...seg.matchAll(/[a-z]+/g)].map((m) => ({ w: m[0], at: m.index ?? 0, to: (m.index ?? 0) + m[0].length }));
  const out: { minor: number; from: number; to: number }[] = [];
  let i = 0;
  while (i < words.length) {
    if (!(words[i].w in WORD_VAL) && words[i].w !== "mil" && words[i].w !== "thousand" && words[i].w !== "millon" && words[i].w !== "million") { i++; continue; }
    let total = 0, chunk = 0, j = i, last = -1;
    while (j < words.length) {
      const w = words[j].w;
      if (w === "y" || w === "and") { j++; continue; }
      if (w === "mil" || w === "thousand") { chunk = (chunk || 1) * 1000; j++; last = j - 1; continue; }
      if (w === "millon" || w === "million" || w === "millones") { chunk = (chunk || 1) * 1000000; j++; last = j - 1; continue; }
      if (w in WORD_VAL) {
        const v = WORD_VAL[w];
        if (v === 100 && (words[j - 1]?.w === "a" || chunk > 0 && chunk < 100)) chunk = (chunk || 1) * 100;
        else chunk += v;
        j++; last = j - 1; continue;
      }
      break;
    }
    total += chunk;
    if (last >= i && total > 0) out.push({ minor: total * 100, from: words[i].at, to: words[last].to });
    i = Math.max(last + 1, i + 1);
  }
  return out;
};

const CUR_WORDS: [RegExp, Currency | "EUR"][] = [
  // OLA 789: «bucks» es el dólar de la calle en inglés — sin
  // esta palabra, «50 bucks» no leía monto y el chequeo moría.
  [/\b(dolares|dollar|dollars|bucks|usd|us\$)\b/, "USD"],
  [/\b(cordobas|nio|c\$)\b/, "NIO"],
  // Oscar (2026-11-20): en Nicaragua «pesos» ES el córdoba en el habla
  // diaria («me compré 200 pesos de caramelo»). Faro solo procesa USD y
  // NIO, así que «pesos» a secas — con o sin «nicaragüenses» — es NIO;
  // sin esta regla la palabra desconocida se tragaba hasta el monto.
  [/\bpesos\b/, "NIO"],
  [/\b(euros?|eur)\b/, "EUR"],
];

/** Los montos de UN segmento, en orden de confianza: firmado con signo,
 * firmado con nombre de moneda, palabra-número con moneda, desnudo con
 * decimales, entero desnudo en ranura de dinero. Lo firmado manda: un
 * conteo («3 tacos») jamás le gana a un monto firmado de la misma frase. */
function moneyIn(seg: string, folded: string): MoneyHit[] {
  // Todo patrón corre sobre el texto PLEGADO (ASCII puro): los \b de
  // JavaScript no son de fiar junto a vocales acentuadas, y el plegado de
  // la casa es 1:1 — los tramos sirven tal cual sobre la frase viva.
  seg = folded;
  const hits: MoneyHit[] = [];
  const taken: [number, number][] = [];
  const free = (a: number, b: number) => !taken.some(([x, y]) => a < y && b > x);
  const push = (h: MoneyHit) => { if (free(h.from, h.to) && h.minor > 0) { hits.push(h); taken.push([h.from, h.to]); } };
  // 1 · signo pegado: $300 · C$1,200 · $22.04
  for (const m of seg.matchAll(new RegExp(String.raw`(US\$|C\$|\$)\s?(${NUM})`, "gi"))) {
    const v = toMinor(m[2]); if (v == null) continue;
    push({ minor: v, currency: /c\$/i.test(m[1]) ? "NIO" : "USD", from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, signed: true });
  }
  // 2 · número seguido de nombre de moneda: 300 dólares · 500 cordobas · 20 euros
  for (const m of seg.matchAll(new RegExp(String.raw`(${NUM})\s*(d[oó]lares|dollars?|bucks|usd|c[oó]rdobas|nio|euros?|eur|pesos(\s+nicaragu\w*)?)\b`, "gi"))) {
    const v = toMinor(m[1]); if (v == null) continue;
    const cur = CUR_WORDS.find(([re]) => re.test(fold(m[2])))?.[1] ?? "";
    push({ minor: v, currency: cur, from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, signed: true });
  }
  // 3 · nombre de moneda antes del número: dólares 300
  for (const m of seg.matchAll(/\b(d[oó]lares|dollars?|bucks|c[oó]rdobas|euros?|pesos)\s+(\d[\d.,\s]*\d|\d)/gi)) {
    const v = toMinor(m[2]); if (v == null) continue;
    const cur = CUR_WORDS.find(([re]) => re.test(fold(m[1])))?.[1] ?? "";
    push({ minor: v, currency: cur, from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, signed: true });
  }
  if (hits.length) return hits.sort((a, b) => a.from - b.from);
  // 4 · palabras-número, solo si van pegadas a una moneda o la frase trae verbo de dinero
  const wn = wordNumbers(folded);
  if (wn.length) {
    const withCur = wn.filter((h) => CUR_WORDS.some(([re]) => re.test(folded.slice(h.to, h.to + 24))) || CUR_WORDS.some(([re]) => re.test(folded.slice(Math.max(0, h.from - 12), h.from))));
    const pool = withCur.length ? withCur : (SIGN_ANY.test(folded) ? wn : []);
    for (const h of pool) {
      const near = folded.slice(h.to, h.to + 24) + folded.slice(Math.max(0, h.from - 12), h.from);
      const cur = CUR_WORDS.find(([re]) => re.test(near))?.[1] ?? "";
      push({ minor: h.minor, currency: cur, from: h.from, to: h.to, signed: withCur.length > 0 });
    }
    if (hits.length) return hits.sort((a, b) => a.from - b.from);
  }
  // 5 · desnudo con decimales (22.04 suelto) y 6 · entero en ranura de dinero
  /* LA CIFRA COMPUESTA Y LA «k» (lector de montos, 2026-12-26):
   * la forma desnuda leía la cola de la cifra compuesta
   * («1,250.50» → 250.50, el monto del delegado salía otro) y
   * la «k» pegada no se oía («16.5k» no daba monto). La
   * compuesta se lee entera primero; la «k» multiplica por
   * mil en las dos ranuras desnudas. */
  for (const m of seg.matchAll(/(?:\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})|\d+[.,]\d{1,2})k?\b/g)) {
    const conK = /k$/i.test(m[0]);
    const v = toMinor(conK ? m[0].slice(0, -1) : m[0]); if (v == null) continue;
    push({ minor: conK ? v * 1_000 : v, currency: "", from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, signed: false });
  }
  if (!hits.length) {
    // La ranura de dinero del entero desnudo: NO es fecha («5 de mayo»), NO
    // es hora («3:30») y NO es conteo («3 tacos»: entero pegado a un nombre
    // contable, sin verbo de dinero ni preposición que lo sostenga). Es
    // monto si una preposición de dinero lo enmarca («200 de luz», «por
    // 300») o si es el único número y no está en posición de conteo.
    const ints = [...seg.matchAll(/\b\d[\d.,]*k?\b/g)].filter((m) => {
      const at = m.index ?? 0;
      const after = folded.slice(at + m[0].length, at + m[0].length + 16);
      return !/^\s*(de\s+)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)\b/.test(after)
        && !/^\s*:\d{2}/.test(seg.slice(at + m[0].length));
    });
    const slot = (m: RegExpMatchArray): "strong" | "plain" | "count" => {
      const at = m.index ?? 0;
      const before = folded.slice(Math.max(0, at - 6), at);
      const after = folded.slice(at + m[0].length, at + m[0].length + 16);
      if (/\bde\s*$/.test(after.slice(0, 4)) || /^\s+de\b/.test(after) || /\b(de|por)\s*$/.test(before)) return "strong";
      /* OLA 800 (clase 5): la ranura inglesa del entero
       * desnudo — "spend 300 on a party" moría porque la
       * lista de preposiciones que sostienen el monto era
       * solo española («en»); el «on», el «for» y el «in»
       * ingleses sostienen el monto igual ("paid 300 for…",
       * "spent 300 in…"). */
      if (/^\s+(en|a|al|del|por|para|con|hoy|ayer|manana|on|for|in)\b/.test(after) || /^\s*$/.test(after) || /^\s*[,.;)]/.test(after)) return "plain";
      if (/^\s+[a-z]/.test(after)) return "count";
      return "plain";
    };
    const strong = ints.filter((m) => slot(m) === "strong");
    const pick = strong.length === 1 ? strong[0]
      : strong.length === 0 && ints.length === 1 && slot(ints[0]) !== "count" ? ints[0]
      : null;
    if (pick) {
      const conK = /k$/i.test(pick[0]);
      const v = toMinor(conK ? pick[0].slice(0, -1) : pick[0]);
      if (v != null) push({ minor: conK ? v * 1_000 : v, currency: "", from: pick.index ?? 0, to: (pick.index ?? 0) + pick[0].length, signed: false });
    }
  }
  return hits.sort((a, b) => a.from - b.from);
}

/* ------------------------------------------------------------------ signo */

const SIGN_IN: [RegExp, string][] = [
  [/\bme pagaron\b/, "me pagaron"], [/\bme depositaron\b/, "me depositaron"], [/\bme transfirieron\b/, "me transfirieron"],
  [/\bme reembolsaron\b/, "me reembolsaron"], [/\brecibi\b/, "recibi"], [/\bme ingreso\b/, "me ingreso"],
  [/\bsalario\b/, "salario"], [/\bquincena\b/, "quincena"], [/\bgot paid\b/, "got paid"], [/\bwas paid\b/, "was paid"],
  [/\breceived\b/, "received"], [/\bi earned\b/, "i earned"], [/\bpaycheck\b/, "paycheck"], [/\bsalary\b/, "salary"],
  [/\bcobre\b(?!\s+el\s+(?:recibo|luz|agua))/, "cobre"],
  /* ESCUDRIÑIO · FRENTE A (2026-12-04): vender es ENTRADA — «vendí
   * un reloj por 500 pesos» no traía verbo de entrada y su tramo
   * salía como gasto con el concepto del tramo vecino: el ingreso
   * no solo se perdía, se invertía. */
  [/\bvend[ií]\b/, "vendi"], [/\bvendio\b/, "vendio"], [/\bsold\b/, "sold"],
];
const SIGN_OUT: [RegExp, string][] = [
  [/\bme cobraron\b/, "me cobraron"], [/\bpague\b/, "pague"], [/\bpago de\b/, "pago de"], [/\bgaste\b/, "gaste"],
  [/\bcompre\b/, "compre"], [/\bme costo\b/, "me costo"], [/\bcosto\b/, "costo"],
  [/\bpaid\b/, "paid"], [/\bspent\b/, "spent"], [/\bbought\b/, "bought"], [/\bwas charged\b/, "was charged"], [/\bit cost\b/, "it cost"],
];
const SIGN_ANY = /\b(pague|gaste|compre|recibi|cobre|me pagaron|vend[ií]|vendio|sold|paid|spent|bought|received)\b/;

function signIn(folded: string): { sign: "in" | "out" | null; verb: string } {
  // la entrada se pregunta primero: «me pagaron» contiene la raíz de «pagar»
  for (const [re, word] of SIGN_IN) if (re.test(folded)) return { sign: "in", verb: word };
  for (const [re, word] of SIGN_OUT) if (re.test(folded)) return { sign: "out", verb: word };
  return { sign: null, verb: "" };
}

/* ------------------------------------------------------------------ día */

const WEEKDAYS: Record<string, number> = {
  domingo: 0, sunday: 0, lunes: 1, monday: 1, martes: 2, tuesday: 2, miercoles: 3, wednesday: 3,
  jueves: 4, thursday: 4, viernes: 5, friday: 5, sabado: 6, saturday: 6,
};

function dayIn(folded: string, today: string, pastTense: boolean): { day: string; span: [number, number] | null } {
  const rel: [RegExp, number][] = [
    [/\banteayer\b|\bday before yesterday\b/, -2],
    [/\bayer\b|\byesterday\b/, -1],
    [/\bhoy\b|\btoday\b/, 0],
    [/\bmanana\b|\btomorrow\b/, 1],
  ];
  for (const [re, delta] of rel) {
    const m = re.exec(folded);
    if (m) return { day: shiftDay(today, delta), span: [m.index, m.index + m[0].length] };
  }
  const next = /\b(proximo|siguiente|next)\s+(domingo|lunes|martes|miercoles|jueves|viernes|sabado|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/.exec(folded);
  const plain = /\b(?:el|la|on|last|pasado)\s+(domingo|lunes|martes|miercoles|jueves|viernes|sabado|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/.exec(folded)
    ?? /\b(domingo|lunes|martes|miercoles|jueves|viernes|sabado|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\s+(pasado|past)\b/.exec(folded);
  const dow = new Date(`${today}T12:00:00Z`).getUTCDay();
  if (next) {
    const target = WEEKDAYS[next[2]]!;
    let delta = (target - dow + 7) % 7;
    if (delta === 0) delta = 7;
    return { day: shiftDay(today, delta), span: [next.index, next.index + next[0].length] };
  }
  if (plain) {
    const target = WEEKDAYS[plain[1]]!;
    let delta = (dow - target + 7) % 7;
    if (pastTense || /pasado|past|last/.test(plain[0])) { if (delta === 0) delta = 0; }
    return { day: shiftDay(today, -delta), span: [plain.index, plain.index + plain[0].length] };
  }
  const loose = datesLoose(folded, today);
  if (loose.length) {
    let day = loose[0];
    // fecha explícita muy futura con verbo en pasado: era del año pasado
    if (pastTense && day > shiftDay(today, 45)) day = shiftDay(day, -365);
    const at = folded.indexOf(day.slice(8));
    return { day, span: at >= 0 ? [at, at + 2] : null };
  }
  return { day: today, span: null };
}

/* ------------------------------------------------------------------ concepto */

const FILLER_EDGE = /^[\s,;:.\-—]+|[\s,;:.\-—]+$/g;
function cleanConcept(seg: string, cuts: [number, number][], verb: string): string {
  let out = "";
  let pos = 0;
  const sorted = [...cuts].sort((a, b) => a[0] - b[0]);
  for (const [a, b] of sorted) { if (a > pos) out += seg.slice(pos, a) + " "; pos = Math.max(pos, b); }
  out += seg.slice(pos);
  let c = out.replace(/\s+/g, " ").replace(FILLER_EDGE, "");
  // Los bordes de palabra aquí son miradas con la clase de letras de la
  // casa (con acentos): el \b de JavaScript calla junto a una vocal
  // acentuada y el verbo quedaría vivo en el concepto («Pagué de luz»).
  const LB = "(?<![a-záéíóúüñ])";
  const RB = "(?![a-záéíóúüñ])";
  if (verb) c = c.replace(new RegExp(`${LB}${wordRe(verb).replace(/ /g, "\\s+")}${RB}`, "i"), " ");
  /* ESCUDRIÑIO · FRENTE A (2026-12-04): la limpieza vieja quitaba
   * artículos y preposiciones pero dejaba los verbos del RELATO y
   * los rellenos dentro del concepto («Tambien boleto avion
   * nicaragua port», «Fui tienda compra pan»). Fuera los verbos de
   * narración en cualquier tiempo (comprar, vender, pagar, gastar,
   * ir) y los rellenos (además, también, luego, entonces): el
   * concepto queda en su núcleo de nombre. Los nombres que se
   * parecen («compra», «venta», «pago» como sustantivos) no están
   * en la lista y no se tocan. */
  c = c.replace(new RegExp(`${LB}(${wordRe("ademas")}|${wordRe("tambien")}|luego|entonces|also|then|${wordRe("fui")}|${wordRe("fue")}|${wordRe("comprar")}|${wordRe("compre")}|${wordRe("compro")}|${wordRe("vend[ií]")}|${wordRe("vendio")}|${wordRe("vender")}|${wordRe("pague")}|${wordRe("gaste")}|comprando|vendiendo)${RB}`, "gi"), " ");
  c = c
    .replace(new RegExp(`${LB}(me|le|se|i|the|a|an)${RB}`, "gi"), " ")
    .replace(/\s+/g, " ")
    .trim()
    /* ESCUDRIÑIO · FRENTE A: el relleno retirado puede dejar su
     * coma al frente («Además, un boleto…») y esa coma bloqueaba
     * el corte del artículo inicial — el borde se limpia antes. */
    .replace(FILLER_EDGE, "")
    .replace(/^((en|de|del|a|por|para|con|of|on|in|at|for)\s+)?(el|la|los|las|un|una|the)\s+/i, "")
    .replace(/^(en|de|del|a|por|para|con|of|on|in|at|for)\s+/i, "")
    .replace(/\s+(en|de|del|por|para|con)\s*$/i, "")
    .replace(new RegExp(`${LB}(${wordRe("cordobas")}|${wordRe("dolares")}|dollars?|euros?|pesos(\\s+nicaragu\\w*)?)${RB}`, "gi"), " ")
    .replace(/\s+/g, " ")
    .replace(FILLER_EDGE, "")
    .trim();
  /* El marco del mandado: «fui a la tienda a comprar pan» — la
   * tienda es el lugar del relato, no la cosa; con el marco en el
   * tramo, su nombre sale del concepto (al final de la cadena,
   * cuando el concepto ya quedó en su núcleo). */
  if (/\b(fui|fue)\s+a\s+la\s+tienda\b/i.test(seg)) c = c.replace(/^tienda\s+/i, "");
  if (!c) return "";
  // mayúscula inicial sin romper las marcas con forma propia (eBay, iPhone)
  return /^[a-z][A-Z]/.test(c) ? c : c[0].toUpperCase() + c.slice(1);
}

/* ------------------------------------------------------------------ la frase */

/** Parte la frase SOLO cuando cada lado trae su propio monto firmado o
 * desnudo: «pagué 200 de luz y 150 de agua» → dos. Si no se puede partir
 * con seguridad, no se parte: un borrador con la frase entera. */
function splitSegments(raw: string): string[] {
  const parts = raw.split(/\s*(?:;|\by\b|\band\b)\s*/i).filter((p) => p.trim().length > 0);
  if (parts.length < 2) return [raw];
  const ok = parts.every((p) => moneyIn(p, fold(p)).length >= 1);
  return ok ? parts : [raw];
}

function draftFromSegment(seg: string, raw: string, ctx: ParseCtx, sharedSign: "in" | "out" | null, forced?: MoneyHit): Draft {
  const folded = fold(seg);
  const money = forced ? [forced] : moneyIn(seg, folded);
  const own = signIn(folded);
  const sign = own.sign ?? sharedSign;
  const pastTense = sign != null;
  const { day, span: daySpan } = dayIn(folded, ctx.today, pastTense);
  const cuts: [number, number][] = money.map((h) => {
    /* ESCUDRIÑIO · FRENTE A: el corte del monto se extiende sobre
     * la preposición que lo enmarca («blazer POR $35»): sin esto el
     * concepto quedaba con el resto («Blazer por», y en la captura
     * original, «port»). */
    const before = seg.slice(0, h.from);
    const m = /\b(por|de|en|a|for|of|on|in|at)\s+$/i.exec(before);
    return [m ? h.from - m[0].length : h.from, h.to] as [number, number];
  });
  if (daySpan) cuts.push(daySpan);
  const concept = cleanConcept(seg, cuts, own.verb);

  const unsure: string[] = [];
  let amountMinor: number | null = null;
  let currency: Currency | null = null;
  if (money.length === 1) {
    amountMinor = money[0].minor;
    if (money[0].currency === "EUR") { currency = null; unsure.push("currency"); }
    else if (money[0].currency) currency = money[0].currency;
    else { currency = ctx.display; unsure.push("currency"); }
    if (!money[0].signed && money[0].currency === "") { /* desnudo con contexto: el monto se leyó, la moneda es la de vista */ }
  } else if (money.length > 1) {
    // dos montos en un solo segmento que no se pudo partir: no se elige
    amountMinor = null;
    unsure.push("amount");
  }
  if (sign == null) { /* missing lo dice validateDraft */ }

  const st = ctx.ledger.structure;
  let book: Draft["book"] = sign === "in" ? "income-variable" : "expense-variable";
  let cat: string | undefined;
  let sub: string | undefined;
  let store: string | undefined;
  let homeSure = false;

  const rule = findRule(importBook(ctx.ledger).rules, merchantKey(concept));
  if (rule && concept) {
    const t = splitTarget(rule.target);
    book = t.kind; cat = t.categoryId || undefined; sub = t.subId || undefined;
    homeSure = true;
  } else if (concept) {
    const storeHit = st.catalog.find((s) => s.kind === "store" && !s.hidden
      && normName(concept).includes(normName(displayName(s, ctx.lang))));
    if (storeHit && sign !== "in") { store = storeHit.id; book = "purchase"; }
    const home = sign ? suggestHome(ctx.ledger, concept, sign) : null;
    if (home) {
      cat = home.c || undefined; sub = home.s || undefined;
      if (!store) {
        const catObj = st.categories.find((c) => c.id === home.c);
        if (catObj) book = sign === "in" ? (catObj.group === "fixed" ? "income-fixed" : "income-variable") : (catObj.group === "fixed" ? "expense-fixed" : "expense-variable");
      }
      homeSure = true;
    }
  }
  if (!homeSure) unsure.push("book");

  const draft: Draft = {
    id: ctx.makeId(), source: "text", kind: "line",
    raw, createdAt: ctx.now,
    day, sign,
    amountMinor, currency,
    concept, note: "",
    book, cat, sub, store,
    unsure, missing: [],
  };
  const dup = findDup(draft, ctx.ledger);
  if (dup) draft.dupOf = dup.id;
  draft.missing = validateDraft(draft).missing;
  return draft;
}

/** La lista en bache (Ola 3, mapa F4): una compra por línea, con o sin
 * monto. Cada línea no vacía pasa por el mismo intérprete de la frase y
 * sus borradores nacen hermanos de lista (source "list", su `raw` es la
 * línea). La numeración y las viñetas son muebles de la lista, no del
 * concepto: se retiran antes de interpretar. El sentido del bache lo
 * declara quien pega la lista en la hoja, una vez: se aplica SOLO a las
 * líneas que no traen su propio verbo — la línea con verbo conserva el
 * suyo, como en la frase. La lista-plan no nace aquí: espera su estudio
 * (D6); toda línea de esta puerta es un movimiento por revisar. */
export function parseList(raw: string, ctx: ParseCtx, batchSign: "in" | "out"): Draft[] {
  const out: Draft[] = [];
  for (const lineRaw of raw.normalize("NFC").split(/\r?\n/)) {
    const line = lineRaw.replace(/^\s*(?:\d{1,3}[.)]|[-*•·])\s+/, "").trim();
    if (!line) continue;
    for (const d of parsePhrase(line, ctx)) {
      const stamped: Draft = { ...d, source: "list" };
      if (stamped.sign == null) {
        stamped.sign = batchSign;
        stamped.missing = validateDraft(stamped).missing;
      }
      out.push(stamped);
    }
  }
  return out;
}

/* --------------------------------------------------- frente A: unir, luego cortar */

/* ESCUDRIÑIO · FRENTE A (2026-12-04): LA ANOTACIÓN LARGA. La
 * disciplina vieja cortaba la frase por las «y» antes de unir cada
 * concepto con su monto, y el dictado largo se deshacía: los tramos
 * sin «y» se pegaban al vecino, un ingreso entero salía como gasto
 * del tramo anterior y la moneda de un tramo teñía al siguiente.
 * La disciplina nueva: primero UNIR — se buscan todos los montos
 * del texto entero, cada uno con su moneda firmada en su tramo —
 * y después CORTAR: cada tramo va del fin del anterior a la
 * primera frontera de cláusula (coma, punto, punto y coma o «y»)
 * que sigue a su monto y precede al monto siguiente. Un punto
 * dentro de un par no lo parte, porque el corte nunca cae entre
 * el concepto y su monto: cae después del monto. */

/** Los montos del texto ENTERO, con la disciplina de moneyIn pero
 * a escala de dictado: lo firmado manda igual; el entero desnudo
 * solo entra con marco fuerte («por 30», «200 de luz») — todos los
 * que lo traigan, no uno solo — y la palabra-número entra con su
 * moneda cerca, o enmarcada («dos de antojos») cuando el texto ya
 * trae dinero firmado o un verbo de dinero que la sostiene. */
function moneyInText(folded: string): MoneyHit[] {
  const hits: MoneyHit[] = [];
  const taken: [number, number][] = [];
  const free = (a: number, b: number) => !taken.some(([x, y]) => a < y && b > x);
  const push = (h: MoneyHit) => { if (free(h.from, h.to) && h.minor > 0) { hits.push(h); taken.push([h.from, h.to]); } };
  for (const m of folded.matchAll(new RegExp(String.raw`(US\$|C\$|\$)\s?(${NUM})`, "gi"))) {
    const v = toMinor(m[2]); if (v == null) continue;
    push({ minor: v, currency: /c\$/i.test(m[1]) ? "NIO" : "USD", from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, signed: true });
  }
  for (const m of folded.matchAll(new RegExp(String.raw`(${NUM})\s*(d[oó]lares|dollars?|bucks|usd|c[oó]rdobas|nio|euros?|eur|pesos(\s+nicaragu\w*)?)\b`, "gi"))) {
    const v = toMinor(m[1]); if (v == null) continue;
    const cur = CUR_WORDS.find(([re]) => re.test(fold(m[2])))?.[1] ?? "";
    push({ minor: v, currency: cur, from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, signed: true });
  }
  for (const m of folded.matchAll(/\b(d[oó]lares|dollars?|bucks|c[oó]rdobas|euros?|pesos)\s+(\d[\d.,\s]*\d|\d)/gi)) {
    const v = toMinor(m[2]); if (v == null) continue;
    const cur = CUR_WORDS.find(([re]) => re.test(fold(m[1])))?.[1] ?? "";
    push({ minor: v, currency: cur, from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, signed: true });
  }
  // desnudo con decimales
  /* La compuesta entera y la «k», como en moneyIn (lector de
   * montos, 2026-12-26): este lector del texto entero partía
   * «1,250.50» por la cola igual que su gemelo de segmento. */
  for (const m of folded.matchAll(/(?:\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})|\d+[.,]\d{1,2})k?\b/g)) {
    const conK = /k$/i.test(m[0]);
    const v = toMinor(conK ? m[0].slice(0, -1) : m[0]); if (v == null) continue;
    push({ minor: conK ? v * 1_000 : v, currency: "", from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, signed: false });
  }
  // enteros desnudos con marco fuerte
  const strong: MoneyHit[] = [];
  for (const m of folded.matchAll(/\b\d[\d.,]*k?\b/g)) {
    const at = m.index ?? 0;
    if (!free(at, at + m[0].length)) continue;
    const after = folded.slice(at + m[0].length, at + m[0].length + 16);
    if (/^\s*(de\s+)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)\b/.test(after)) continue;
    if (/^\s*:\d{2}/.test(folded.slice(at + m[0].length))) continue;
    const before = folded.slice(Math.max(0, at - 6), at);
    const isStrong = /\b(de|por)\s*$/.test(before) || /^\s+de\b/.test(after);
    if (!isStrong) continue;
    const conK = /k$/i.test(m[0]);
    const v = toMinor(conK ? m[0].slice(0, -1) : m[0]); if (v == null) continue;
    strong.push({ minor: conK ? v * 1_000 : v, currency: "", from: at, to: at + m[0].length, signed: false });
  }
  for (const h of strong) push(h);
  // palabras-número
  const wn = wordNumbers(folded);
  for (const h of wn) {
    if (!free(h.from, h.to)) continue;
    /* La moneda tiene que ABRAZAR a la palabra-número (±10): con
     * la ventana ancha, el artículo «un» de «vendí un reloj por
     * 500 pesos» se leía como el número uno con la moneda del
     * monto verdadero, y nacía un movimiento fantasma de $1. */
    const near = folded.slice(h.to, h.to + 10) + folded.slice(Math.max(0, h.from - 10), h.from);
    const cur = CUR_WORDS.find(([re]) => re.test(near))?.[1] ?? "";
    const framed = /^\s+de\s/.test(folded.slice(h.to, h.to + 6));
    if (cur || (framed && (hits.length > 0 || SIGN_ANY.test(folded)))) {
      push({ minor: h.minor, currency: cur, from: h.from, to: h.to, signed: cur !== "" });
    }
  }
  return hits.sort((a, b) => a.from - b.from);
}

/** Las fronteras de cláusula del texto: comas, puntos, punto y
 * coma y las conjunciones «y/e/and», con su tramo. */
function clauseBounds(folded: string): { at: number; end: number }[] {
  const out: { at: number; end: number }[] = [];
  for (const m of folded.matchAll(/[,;.]/g)) out.push({ at: m.index ?? 0, end: (m.index ?? 0) + 1 });
  for (const m of folded.matchAll(/\s+(y|e|and)\s+/gi)) out.push({ at: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  return out.sort((a, b) => a.at - b.at);
}

/** La cuenta de control del Frente A: ¿trae el texto un verbo de
 * dinero cuyo movimiento no se formó (un borrador sin monto)?
 * La superficie lo dice en voz alta en vez de ofrecer el asiento
 * en silencio. */
export function unformedMoneyPart(raw: string, drafts: Draft[]): boolean {
  if (!SIGN_ANY.test(fold(raw))) return false;
  return drafts.some((d) => d.amountMinor == null);
}

/** La entrada del intérprete: una frase → uno o más borradores hermanos. */
export function parsePhrase(raw: string, ctx: ParseCtx): Draft[] {
  // NFC primero: el teclado del teléfono compone los acentos (á = un
  // carácter); un texto descompuesto (á = a + ´) rompería los patrones.
  const text = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!text) return [];
  const folded = fold(text);
  const hits = moneyInText(folded);
  if (!hits.length) {
    // Sin montos: el camino de siempre (un borrador que la mesa
    // interroga, o la partición segura por «y» si aparece).
    const segments = splitSegments(text);
    const headSign = signIn(fold(segments[0])).sign;
    return segments.map((seg) => draftFromSegment(seg, text, ctx, segments.length > 1 ? headSign : null));
  }
  /* Unir, luego cortar: un tramo por monto, en el orden del texto. */
  const bounds = clauseBounds(folded);
  const spans: { from: number; to: number; hit: MoneyHit }[] = [];
  let cursor = 0;
  hits.forEach((hit, i) => {
    const next = hits[i + 1];
    let to = text.length;
    let endAt = text.length;
    if (next) {
      /* La frontera que corta es la primera tras el monto y antes
       * del monto siguiente — SALVO que la cláusula que sigue a la
       * frontera traiga el verbo de ESTE movimiento y ningún monto
       * («$300 en eBay, me compré un celular nuevo»): esa cláusula
       * es narración del mismo movimiento y el corte pasa de largo. */
      const cands = bounds.filter((x) => x.at >= hit.to && x.at < next.from);
      for (let ci = 0; ci < cands.length; ci++) {
        const b = cands[ci];
        /* la cláusula que sigue a la frontera llega hasta la
         * frontera siguiente o hasta el FIN del monto siguiente
         * (su frase de moneda es parte de su cláusula: «…reloj
         * por 500 pesos» — cortar la mirada en el inicio del
         * monto la dejaba sin monto y la frontera se saltaba). */
        const clauseEnd = ci + 1 < cands.length ? cands[ci + 1].at : next.to;
        const clause = folded.slice(b.end, clauseEnd);
        const clauseHasHit = hits.some((h) => h.from >= b.end && h.from < clauseEnd);
        if (!clauseHasHit && SIGN_ANY.test(clause)) continue;
        to = b.at; endAt = b.end;
        break;
      }
      if (to === text.length) { to = next.from; endAt = next.from; }
    }
    const from = cursor;
    spans.push({ from, to, hit });
    cursor = endAt;
    // la conjunción que abre el tramo siguiente no es concepto
    while (cursor < text.length && /[\s,;.]+/.test(text[cursor])) cursor++;
    const conj = /^(y|e|and)\s+/i.exec(text.slice(cursor));
    if (conj && next) cursor += conj[0].length;
  });
  const headSign = signIn(fold(text.slice(spans[0].from, spans[0].to))).sign;
  const drafts = spans.map((s) => {
    const seg = text.slice(s.from, s.to);
    // el golpe forzado va en coordenadas del tramo
    const forced: MoneyHit = { ...s.hit, from: s.hit.from - s.from, to: s.hit.to - s.from };
    return draftFromSegment(seg, text, ctx, spans.length > 1 ? headSign : null, forced);
  });
  /* La cuenta de control: una oración con verbo de dinero y SIN
   * monto no desaparece — nace como borrador sin monto, en su
   * orden, y la mesa pregunta por él. */
  const sentences = text.split(/(?<=[.;])\s+/);
  let offset = 0;
  const extras: { at: number; d: Draft }[] = [];
  for (const sent of sentences) {
    const sFrom = offset; offset += sent.length + 1;
    if (!SIGN_ANY.test(fold(sent))) continue;
    /* cubierta = la oración trae su propio MONTO (no basta que un
     * tramo la abarque: el tramo del último monto llega al fin del
     * texto y se tragaría la oración sin monto que le sigue), o es
     * la narración de un movimiento cuyo monto viene en la oración
     * siguiente («…un boleto para Nicaragua. Por 750, …»: el punto
     * movido no parte el par, y su verbo ya formó el movimiento). */
    const covered = hits.some((h) => h.from >= sFrom && h.from < sFrom + sent.length)
      || spans.some((s) => s.from <= sFrom && s.hit.from >= sFrom + sent.length);
    if (covered) continue;
    extras.push({ at: sFrom, d: draftFromSegment(sent, text, ctx, null) });
  }
  if (!extras.length) return drafts;
  const merged = [...drafts];
  for (const e of extras) {
    const idx = spans.findIndex((s) => s.from > e.at);
    if (idx === -1) merged.push(e.d); else merged.splice(idx, 0, e.d);
  }
  return merged;
}
