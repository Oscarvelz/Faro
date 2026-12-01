/**
 * 1.3.544 · EL REGISTRO DE LA PERSONA (fallo de Oscar, 2026-12-01).
 *
 * El Asesor reconoce a su usuario por su nombre (la cuenta) y guarda
 * los datos que la persona le comparte sobre sí misma y su gente:
 * su fecha de nacimiento, su edad declarada, y su gente con su
 * parentesco y sus cumpleaños. Hoy Faro guardaba el libro; esta
 * pieza le da memoria de la persona.
 *
 * EL DATO. El registro no es un almacén nuevo: la gente vive en la
 * lista de personas del libro (state.people, la de siempre) con un
 * campo nuevo, el parentesco; y lo propio vive en los ajustes del
 * libro (ownBirthdate / ownAgeDeclared). Todo viaja con el libro a
 * Supabase por la misma sincronización, desde su nacimiento — un
 * teléfono perdido o cambiado no se lleva el registro.
 *
 * LAS DOS PUERTAS ESCRIBEN EL MISMO DATO (la ley de los dos nombres,
 * 1.3.537): la conversación propone y la persona confirma (el motor
 * propone con personSave; la caja guarda al «Sí»), y Ajustes enseña
 * el registro entero junto a los dos nombres, para mirarlo y
 * corregirlo. Lo que se dice hablando se ve en Ajustes al momento,
 * y al revés.
 *
 * NADA SE INVENTA. Una edad solo se calcula de una fecha de
 * nacimiento con año; una edad dicha a viva voz se guarda como
 * declaración, con su día, y se cita como declaración. Un cumpleaños
 * sin año se guarda con el año de relleno de la casa (1904) y se
 * contesta sin edad. Lo que no se ha compartido se contesta con su
 * razón puesta en palabras y la invitación a darlo (ask2, puerta del
 * registro) — jamás con un dato fabricado.
 */
import type { Lang, LedgerState, Person } from "./types";
import { peopleOf } from "./people";
import { NO_YEAR } from "./vcard";

/* ── Los parentescos: la lista cerrada ─────────────────────────────
 * key: la llave guardada en Person.relation. es/en: la palabra con
 * la que el Asesor nombra el parentesco al contestar («tu mamá»).
 * labelEs/labelEn: la palabra del selector de Ajustes. match: las
 * formas con las que la persona lo dice, ya plegadas (sin acentos,
 * minúsculas), como alternativas de regex. El orden de la lista
 * manda: los compuestos (suegra = mother-in-law) van antes que los
 * simples (madre = mother) para que el compuesto gane. */
export type RelationDef = {
  key: string;
  es: string;
  en: string;
  labelEs: string;
  labelEn: string;
  match: string;
};

export const RELATIONS: RelationDef[] = [
  { key: "suegra", es: "suegra", en: "mother-in-law", labelEs: "Suegra", labelEn: "Mother-in-law", match: "suegra|mother in law|mother-in-law" },
  { key: "suegro", es: "suegro", en: "father-in-law", labelEs: "Suegro", labelEn: "Father-in-law", match: "suegro|father in law|father-in-law" },
  { key: "cunada", es: "cuñada", en: "sister-in-law", labelEs: "Cuñada", labelEn: "Sister-in-law", match: "cunada|sister in law|sister-in-law" },
  { key: "cunado", es: "cuñado", en: "brother-in-law", labelEs: "Cuñado", labelEn: "Brother-in-law", match: "cunado|brother in law|brother-in-law" },
  { key: "madrastra", es: "madrastra", en: "stepmother", labelEs: "Madrastra", labelEn: "Stepmother", match: "madrastra|stepmom|stepmother" },
  { key: "padrastro", es: "padrastro", en: "stepfather", labelEs: "Padrastro", labelEn: "Stepfather", match: "padrastro|stepdad|stepfather" },
  { key: "madre", es: "mamá", en: "mom", labelEs: "Madre", labelEn: "Mother", match: "mama|madre|mom|mother" },
  { key: "padre", es: "papá", en: "dad", labelEs: "Padre", labelEn: "Father", match: "papa|padre|dad|father" },
  { key: "hermana", es: "hermana", en: "sister", labelEs: "Hermana", labelEn: "Sister", match: "hermana|sister" },
  { key: "hermano", es: "hermano", en: "brother", labelEs: "Hermano", labelEn: "Brother", match: "hermano|brother" },
  { key: "esposa", es: "esposa", en: "wife", labelEs: "Esposa", labelEn: "Wife", match: "esposa|wife" },
  { key: "esposo", es: "esposo", en: "husband", labelEs: "Esposo", labelEn: "Husband", match: "esposo|husband" },
  { key: "pareja", es: "pareja", en: "partner", labelEs: "Pareja", labelEn: "Partner", match: "pareja|partner" },
  { key: "hija", es: "hija", en: "daughter", labelEs: "Hija", labelEn: "Daughter", match: "hija|daughter" },
  { key: "hijo", es: "hijo", en: "son", labelEs: "Hijo", labelEn: "Son", match: "hijo|son" },
  { key: "abuela", es: "abuela", en: "grandma", labelEs: "Abuela", labelEn: "Grandmother", match: "abuela|grandma|grandmother" },
  { key: "abuelo", es: "abuelo", en: "grandpa", labelEs: "Abuelo", labelEn: "Grandfather", match: "abuelo|grandpa|grandfather" },
  { key: "tia", es: "tía", en: "aunt", labelEs: "Tía", labelEn: "Aunt", match: "tia|aunt" },
  { key: "tio", es: "tío", en: "uncle", labelEs: "Tío", labelEn: "Uncle", match: "tio|uncle" },
  { key: "sobrina", es: "sobrina", en: "niece", labelEs: "Sobrina", labelEn: "Niece", match: "sobrina|niece" },
  { key: "sobrino", es: "sobrino", en: "nephew", labelEs: "Sobrino", labelEn: "Nephew", match: "sobrino|nephew" },
  { key: "nieta", es: "nieta", en: "granddaughter", labelEs: "Nieta", labelEn: "Granddaughter", match: "nieta|granddaughter" },
  { key: "nieto", es: "nieto", en: "grandson", labelEs: "Nieto", labelEn: "Grandson", match: "nieto|grandson" },
  { key: "prima", es: "prima", en: "cousin", labelEs: "Prima", labelEn: "Cousin", match: "prima" },
  { key: "primo", es: "primo", en: "cousin", labelEs: "Primo", labelEn: "Cousin", match: "primo|cousin" },
  { key: "novia", es: "novia", en: "girlfriend", labelEs: "Novia", labelEn: "Girlfriend", match: "novia|girlfriend" },
  { key: "novio", es: "novio", en: "boyfriend", labelEs: "Novio", labelEn: "Boyfriend", match: "novio|boyfriend" },
  { key: "amiga", es: "amiga", en: "friend", labelEs: "Amiga", labelEn: "Friend", match: "amiga" },
  { key: "amigo", es: "amigo", en: "friend", labelEs: "Amigo", labelEn: "Friend", match: "amigo|friend" },
];

/** Todas las formas de decir un parentesco, para las regex de ask2. */
export const RELATION_ALT = RELATIONS.map((r) => r.match).join("|");

export function relationDef(key: string | null | undefined): RelationDef | null {
  if (!key) return null;
  return RELATIONS.find((r) => r.key === key) ?? null;
}

/** El parentesco nombrado en un texto ya plegado, o null. */
export function relationFromText(folded: string): RelationDef | null {
  for (const r of RELATIONS) {
    if (new RegExp(`\\b(?:${r.match})\\b`).test(folded)) return r;
  }
  return null;
}

/** La palabra del parentesco en el idioma de la respuesta. */
export function relationWord(def: RelationDef, lang: Lang): string {
  return lang === "en" ? def.en : def.es;
}

/* ── Lecturas ────────────────────────────────────────────────────── */

export function ownBirthdateOf(state: LedgerState): string {
  const b = state.settings.ownBirthdate ?? "";
  return /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : "";
}

export function ownAgeDeclaredOf(state: LedgerState): { age: number; asOf: string } | null {
  const d = state.settings.ownAgeDeclared;
  return d && Number.isFinite(d.age) && d.age > 0 ? d : null;
}

/** La persona guardada con ese parentesco (la primera activa). */
export function personByRelation(state: LedgerState, key: string): Person | null {
  return peopleOf(state).find((p) => !p.archived && p.relation === key) ?? null;
}

/** La edad cumplida a un día dado, o null si la fecha no trae año. */
export function ageOn(iso: string, today: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const by = Number(iso.slice(0, 4));
  if (by <= NO_YEAR) return null;
  const ty = Number(today.slice(0, 4));
  let age = ty - by;
  if (today.slice(5) < iso.slice(5)) age -= 1;
  return age >= 0 && age < 130 ? age : null;
}

/** ¿La persona tiene un nombre de verdad, o solo la palabra del
 * parentesco con la que nació su ficha (captura de solo cumpleaños)? */
export function personHasRealName(p: Person, lang: Lang): boolean {
  const name = (p.name ?? "").trim();
  if (!name) return false;
  const def = relationDef(p.relation);
  if (!def) return true;
  const low = name.toLowerCase();
  return low !== def.es.toLowerCase() && low !== def.en.toLowerCase()
    && low !== def.labelEs.toLowerCase() && low !== def.labelEn.toLowerCase();
}

/* ── Fechas en palabras ──────────────────────────────────────────── */

const MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MONTHS_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** «13 de diciembre de 1990» / "December 13, 1990"; sin año cuando
 * el año es el de relleno: «13 de diciembre» / "December 13". */
export function dateText(iso: string, lang: Lang): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7));
  const d = Number(iso.slice(8, 10));
  if (lang === "en") {
    const base = `${MONTHS_EN[m - 1][0].toUpperCase()}${MONTHS_EN[m - 1].slice(1)} ${d}`;
    return y > NO_YEAR ? `${base}, ${y}` : base;
  }
  const base = `${d} de ${MONTHS_ES[m - 1]}`;
  return y > NO_YEAR ? `${base} de ${y}` : base;
}

/** Lee una fecha dicha en palabras dentro de un texto PLEGADO:
 * «13 de diciembre», «13 de diciembre de 1990», "december 13",
 * "december 13, 1990". Sin año → el año de relleno. null si no hay. */
export function parseDatePhrase(folded: string): string | null {
  const monthNum = (word: string): number => {
    const es = MONTHS_ES.indexOf(word);
    if (es >= 0) return es + 1;
    const en = MONTHS_EN.indexOf(word);
    return en >= 0 ? en + 1 : 0;
  };
  const build = (d: number, m: number, y: number): string | null => {
    if (d < 1 || d > 31 || m < 1 || m > 12) return null;
    const year = y > 0 ? y : NO_YEAR;
    return `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  };
  let m = folded.match(/\b(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: de (\d{4}))?\b/);
  if (m) return build(Number(m[1]), monthNum(m[2]), m[3] ? Number(m[3]) : 0);
  m = folded.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december) (\d{1,2})(?:,? (\d{4}))?\b/);
  if (m) return build(Number(m[2]), monthNum(m[1]), m[3] ? Number(m[3]) : 0);
  return null;
}

/* ── La propuesta de guardado (la puerta bonita) ───────────────────
 * El motor oye un dato de la persona y PROPONE guardarlo; la caja
 * enseña la pregunta con sus dos chips y solo el «Sí» escribe, por
 * applyPersonSave. La forma es la del renombre de la 1.3.537. */
export type PersonSave =
  | { kind: "own-birth"; date: string }
  | { kind: "own-age"; age: number }
  | { kind: "person-name"; relation: string; name: string }
  | { kind: "person-birth"; relation: string; date: string };

/** La pregunta de confirmación, en primera persona cuando habla de
 * guardar: «¿Guardo que tu mamá se llama Rosa?» */
export function personSaveQuestion(save: PersonSave, lang: Lang): string {
  switch (save.kind) {
    case "own-birth":
      return lang === "en"
        ? `Shall I save your birth date: ${dateText(save.date, lang)}?`
        : `¿Guardo tu fecha de nacimiento: ${dateText(save.date, lang)}?`;
    case "own-age":
      return lang === "en"
        ? `Shall I save that you are ${save.age} years old?`
        : `¿Guardo que tienes ${save.age} años?`;
    case "person-name": {
      const def = relationDef(save.relation);
      const w = def ? relationWord(def, lang) : "";
      return lang === "en"
        ? `Shall I save that your ${w} is called ${save.name}?`
        : `¿Guardo que tu ${w} se llama ${save.name}?`;
    }
    case "person-birth": {
      const def = relationDef(save.relation);
      const w = def ? relationWord(def, lang) : "";
      return lang === "en"
        ? `Shall I save that your ${w}'s birthday is ${dateText(save.date, lang)}?`
        : `¿Guardo que tu ${w} cumple años el ${dateText(save.date, lang)}?`;
    }
  }
}

/** El asiento tras el «Sí»: lo guardado, dicho en una línea. */
export function personSaveDone(save: PersonSave, lang: Lang): string {
  switch (save.kind) {
    case "own-birth":
      return lang === "en"
        ? `Saved: your birth date is ${dateText(save.date, lang)}. It's in your record, in Settings, whenever you want to see it or fix it.`
        : `Guardado: tu fecha de nacimiento es ${dateText(save.date, lang)}. Queda en tu registro, en Ajustes, para cuando quieras verla o corregirla.`;
    case "own-age":
      return lang === "en"
        ? `Saved: you told me you are ${save.age}. When you give me your birth date, I'll always know your exact age.`
        : `Guardado: me dijiste que tienes ${save.age} años. Cuando me des tu fecha de nacimiento, sabré tu edad exacta siempre.`;
    case "person-name": {
      const def = relationDef(save.relation);
      const w = def ? relationWord(def, lang) : "";
      return lang === "en"
        ? `Saved: your ${w} is ${save.name}. It's in your record, in Settings.`
        : `Guardado: tu ${w} se llama ${save.name}. Queda en tu registro, en Ajustes.`;
    }
    case "person-birth": {
      const def = relationDef(save.relation);
      const w = def ? relationWord(def, lang) : "";
      return lang === "en"
        ? `Saved: your ${w}'s birthday is ${dateText(save.date, lang)}. It's in your record, in Settings.`
        : `Guardado: tu ${w} cumple años el ${dateText(save.date, lang)}. Queda en tu registro, en Ajustes.`;
    }
  }
}

/* ── Escrituras (puras; las dos puertas escriben por aquí) ───────── */

export function withOwnBirthdate(state: LedgerState, iso: string): LedgerState {
  return { ...state, settings: { ...state.settings, ownBirthdate: iso || undefined } };
}

export function withOwnAgeDeclared(state: LedgerState, age: number, asOf: string): LedgerState {
  return { ...state, settings: { ...state.settings, ownAgeDeclared: { age, asOf } } };
}

export function upsertPerson(state: LedgerState, person: Person): LedgerState {
  const people = peopleOf(state);
  const i = people.findIndex((p) => p.id === person.id);
  const next = i >= 0 ? people.map((p) => (p.id === person.id ? person : p)) : [...people, person];
  return { ...state, people: next };
}

/** Aplica una propuesta confirmada. La ficha de una persona nace
 * con lo que la captura trae; si la captura fue solo el cumpleaños,
 * la ficha nace con la palabra del parentesco por nombre — es como
 * la persona la llama — y Ajustes deja ponerle el suyo. */
export function applyPersonSave(state: LedgerState, save: PersonSave, makeId: () => string, today: string, lang: Lang): LedgerState {
  switch (save.kind) {
    case "own-birth":
      return withOwnBirthdate(state, save.date);
    case "own-age":
      return withOwnAgeDeclared(state, save.age, today);
    case "person-name": {
      const found = personByRelation(state, save.relation);
      if (found) return upsertPerson(state, { ...found, name: save.name });
      const person: Person = {
        id: makeId(), name: save.name, birthday: "", dates: [], note: "",
        relation: save.relation,
      };
      return upsertPerson(state, person);
    }
    case "person-birth": {
      const found = personByRelation(state, save.relation);
      if (found) return upsertPerson(state, { ...found, birthday: save.date });
      const def = relationDef(save.relation);
      const fallback = def ? (lang === "en" ? def.labelEn : def.labelEs) : "";
      const person: Person = {
        id: makeId(), name: fallback, birthday: save.date, dates: [], note: "",
        relation: save.relation,
      };
      return upsertPerson(state, person);
    }
  }
}
