import { aliasShapeOk } from "./asklearn.ts";
import { migrateAutopayConfigMonths } from "./autopay.ts";
import { BCN_AS_OF, BCN_RATE_E4 } from "./money";
import type {
  CatalogItem,
  Category,
  Currency,
  Lang,
  LedgerState,
  Line,
  Named,
  NoticeRule,
  PassiveRecord,
  PurchaseCat,
  Settings,
  Structure,
  StructureBase,
  Sub,
  TemplateId,
  ThemeId,
  Tombstone,
} from "./types";
import { DEFAULT_SHORTCUTS } from "./types";

type Lab = Record<string, { es: string; en: string }>;

export const LABELS: Lab = {
  "f.casa": { es: "Casa", en: "Home" },
  "f.casa.renta": { es: "Renta", en: "Rent" },
  "f.casa.hipoteca": { es: "Hipoteca", en: "Mortgage" },
  "f.casa.servicios": { es: "Servicios", en: "Utilities" },
  "f.casa.gas": { es: "Gas", en: "Gas" },
  "f.casa.youtube": { es: "Youtube", en: "YouTube" },
  "f.casa.celular": { es: "Celular", en: "Mobile" },
  "f.casa.telefono": { es: "Teléfono fijo", en: "Landline" },
  "f.casa.agua": { es: "Agua", en: "Water" },
  "f.casa.predial": { es: "Predial", en: "Property tax" },
  "f.casa.internet": { es: "Internet", en: "Internet" },
  "f.casa.otros": { es: "Otros", en: "Other" },
  "f.transporte": { es: "Transporte", en: "Transport" },
  "f.transporte.gasolina": { es: "Gasolina", en: "Fuel" },
  "f.transporte.publico": { es: "Público", en: "Transit" },
  "f.transporte.electrico": { es: "Eléctrico", en: "Electric" },
  "f.familia": { es: "Familia", en: "Family" },
  "f.familia.colegiaturas": { es: "Colegiaturas", en: "Tuition" },
  "f.familia.hijo1": { es: "Hijo 1", en: "Child 1" },
  "f.familia.hijo2": { es: "Hijo 2", en: "Child 2" },
  "f.familia.otros": { es: "Otros", en: "Other" },
  "f.familia.formativas": { es: "Formativas", en: "Activities" },
  "f.familia.funeraria": { es: "Funeraria", en: "Funeral" },
  "f.seguros": { es: "Seguros", en: "Insurance" },
  "f.seguros.auto": { es: "Auto", en: "Auto" },
  "f.seguros.vida": { es: "Vida", en: "Life" },
  "f.seguros.medico": { es: "Médico", en: "Medical" },
  "f.ahorro": { es: "Ahorro", en: "Savings" },
  "f.ahorro.meta": { es: "Meta", en: "Goal" },
  "f.ahorro.retiro": { es: "Retiro", en: "Retirement" },
  "f.ahorro.emergencia": { es: "Emergencia", en: "Emergency" },
  "f.remesas": { es: "Remesas", en: "Remittances" },
  "f.remesas.envios": { es: "Envíos", en: "Transfers" },
  "f.creditos": { es: "Créditos", en: "Credit" },
  "f.creditos.tarjetas": { es: "Tarjetas", en: "Cards" },
  "f.creditos.automotriz": { es: "Automotriz", en: "Auto loan" },
  "f.creditos.consumo": { es: "Consumo", en: "Consumer" },
  "f.creditos.personal": { es: "Personal", en: "Personal" },
  "f.alimentos": { es: "Alimentos", en: "Food" },
  "f.alimentos.despensa": { es: "Despensa", en: "Groceries" },
  "f.alimentos.higiene": { es: "Higiene", en: "Toiletries" },
  "f.mascotas": { es: "Mascotas", en: "Pets" },
  "f.mascotas.alimento": { es: "Alimento", en: "Food" },
  "f.mascotas.otros": { es: "Otros", en: "Other" },
  "f.negocio": { es: "Negocio", en: "Business" },
  "f.negocio.local": { es: "Renta local", en: "Shop rent" },
  "f.negocio.inventario": { es: "Inventario", en: "Inventory" },
  "f.negocio.impuestos": { es: "Impuestos", en: "Taxes" },
  "f.negocio.nomina": { es: "Nómina", en: "Payroll" },
  "v.casa": { es: "Casa", en: "Home" },
  "v.casa.reparaciones": { es: "Reparaciones", en: "Repairs" },
  "v.casa.mantenimiento": { es: "Mantenimiento", en: "Maintenance" },
  "v.casa.mejora": { es: "Mejora", en: "Improvement" },
  "v.transporte": { es: "Transporte", en: "Transport" },
  "v.transporte.mantenimiento": { es: "Mantenimiento", en: "Maintenance" },
  "v.transporte.estacionamiento": { es: "Estacionamiento", en: "Parking" },
  "v.transporte.taxi": { es: "Taxi", en: "Taxi" },
  "v.transporte.tenencia": { es: "Tenencia", en: "Registration" },
  "v.mascotas": { es: "Mascotas", en: "Pets" },
  "v.mascotas.vet": { es: "Veterinario", en: "Vet" },
  "v.mascotas.juguetes": { es: "Juguetes", en: "Toys" },
  "v.entretenimiento": { es: "Entretenimiento", en: "Entertainment" },
  "v.entretenimiento.eventos": { es: "Eventos", en: "Events" },
  "v.entretenimiento.restaurantes": { es: "Restaurantes", en: "Restaurants" },
  "v.entretenimiento.fiestas": { es: "Fiestas", en: "Parties" },
  "v.entretenimiento.xuper": { es: "XUPER TV", en: "XUPER TV" },
  "v.entretenimiento.tv": { es: "TV paga", en: "Paid TV" },
  "v.viajes": { es: "Viajes", en: "Travel" },
  "v.viajes.hotel": { es: "Hotel", en: "Hotel" },
  "v.viajes.transporte": { es: "Transporte", en: "Transport" },
  "v.viajes.comidas": { es: "Comidas", en: "Meals" },
  "v.viajes.regalos": { es: "Regalos", en: "Gifts" },
  "v.viajes.entretenimiento": { es: "Entretenimiento", en: "Entertainment" },
  "v.personales": { es: "Personales", en: "Personal" },
  "v.personales.ropa": { es: "Ropa", en: "Clothes" },
  "v.personales.salud": { es: "Salud", en: "Health" },
  "v.personales.belleza": { es: "Belleza", en: "Grooming" },
  "v.personales.lavanderia": { es: "Lavandería", en: "Laundry" },
  "v.personales.otros": { es: "Otros", en: "Other" },
  "v.familia": { es: "Familia", en: "Family" },
  "v.familia.libros": { es: "Libros", en: "Books" },
  "v.familia.juguetes": { es: "Juguetes", en: "Toys" },
  "v.hormiga": { es: "Gastos hormiga", en: "Leak spending" },
  "v.hormiga.cafe": { es: "Cigarros / café", en: "Cigarettes / coffee" },
  "v.hormiga.dulces": { es: "Bebidas / dulces", en: "Drinks / sweets" },
  "v.remesas": { es: "Remesas", en: "Remittances" },
  "v.remesas.envios": { es: "Envíos", en: "Transfers" },
  "v.estudio": { es: "Estudio", en: "Study" },
  "v.estudio.matricula": { es: "Matrícula", en: "Tuition" },
  "v.estudio.materiales": { es: "Materiales", en: "Materials" },
  "v.estudio.herramientas": { es: "Herramientas", en: "Tools" },
  "p.ropa": { es: "Ropa", en: "Clothes" },
  "p.tech": { es: "Tecnología", en: "Technology" },
  "p.gadget": { es: "Gadgets", en: "Gadgets" },
  "p.hogar": { es: "Hogar", en: "Home" },
  "p.otros": { es: "Otros", en: "Other" },
  "p.ia": { es: "Inteligencia artificial", en: "Artificial intelligence" },
  "c.temu": { es: "Temu", en: "Temu" },
  "c.shein": { es: "Shein", en: "Shein" },
  "c.ebay": { es: "eBay", en: "eBay" },
  "c.aliexpress": { es: "AliExpress", en: "AliExpress" },
  "c.amazon": { es: "Amazon", en: "Amazon" },
  "c.grok": { es: "Grok", en: "Grok" },
  "c.gemini": { es: "Gemini", en: "Gemini" },
  "c.chatgpt": { es: "ChatGPT", en: "ChatGPT" },
  "c.claude": { es: "Claude", en: "Claude" },
  "c.meta": { es: "Muse", en: "Muse" },
  "c.metropcs": { es: "MetroPCS", en: "MetroPCS" },
  "c.styling": { es: "AI Styling", en: "AI Styling" },
  "c.googleone": { es: "Google One", en: "Google One" },
  "c.eleven": { es: "ElevenReader", en: "ElevenReader" },
  "c.groksub": { es: "Grok", en: "Grok" },
  "c.primerica": { es: "Primerica", en: "Primerica" },
};

export function displayName(item: { nameKey: string; customName: string }, lang: Lang): string {
  const custom = item.customName.trim();
  if (custom) return custom;
  return LABELS[item.nameKey]?.[lang] ?? item.nameKey;
}

function sub(key: string, order: number): Sub {
  return { id: key, nameKey: key, customName: "", icon: "Circle", hidden: false, order };
}

function category(
  id: string,
  group: "fixed" | "variable",
  role: string,
  icon: string,
  order: number,
  subs: string[],
): Category {
  const prefix = group === "fixed" ? "f" : "v";
  return {
    id,
    nameKey: `${prefix}.${id}`,
    customName: "",
    icon,
    hidden: false,
    order,
    group,
    role,
    subs: subs.map((s, i) => sub(`${prefix}.${id}.${s}`, i)),
  };
}

function purchase(id: string, icon: string, order: number): PurchaseCat {
  return { id, nameKey: `p.${id}`, customName: "", icon, hidden: false, order };
}

function item(
  id: string,
  kind: CatalogItem["kind"],
  icon: string,
  order: number,
  urlTemplate = "",
): CatalogItem {
  return { id, nameKey: `c.${id}`, customName: "", icon, hidden: false, order, kind, urlTemplate };
}

export function defaultStructure(): Structure {
  return {
    base: "completa",
    categories: [
      category("casa", "fixed", "housing", "Home", 0, ["renta", "hipoteca", "servicios", "gas", "youtube", "celular", "telefono", "agua", "predial", "internet", "otros"]),
      category("transporte", "fixed", "transport", "Car", 1, ["gasolina", "publico", "electrico"]),
      category("familia", "fixed", "family", "Users", 2, ["colegiaturas", "hijo1", "hijo2", "otros", "formativas", "funeraria"]),
      category("seguros", "fixed", "insurance", "Shield", 3, ["auto", "vida", "medico"]),
      category("ahorro", "fixed", "savings", "PiggyBank", 4, ["meta", "retiro", "emergencia"]),
      category("remesas", "fixed", "remittance", "Send", 5, ["envios"]),
      category("creditos", "fixed", "debt", "CreditCard", 6, ["tarjetas", "automotriz", "consumo", "personal"]),
      category("alimentos", "fixed", "food", "Utensils", 7, ["despensa", "higiene"]),
      category("mascotas", "fixed", "pets", "PawPrint", 8, ["alimento", "otros"]),
      category("casa", "variable", "housing", "Home", 0, ["reparaciones", "mantenimiento", "mejora"]),
      category("transporte", "variable", "transport", "Car", 1, ["mantenimiento", "estacionamiento", "taxi", "tenencia"]),
      category("mascotas", "variable", "pets", "PawPrint", 2, ["vet", "juguetes"]),
      category("entretenimiento", "variable", "leisure", "Film", 3, ["eventos", "restaurantes", "fiestas", "xuper", "tv"]),
      category("viajes", "variable", "travel", "Plane", 4, ["hotel", "transporte", "comidas", "regalos", "entretenimiento"]),
      category("personales", "variable", "personal", "Shirt", 5, ["ropa", "salud", "belleza", "lavanderia", "otros"]),
      category("familia", "variable", "family", "Users", 6, ["libros", "juguetes"]),
      category("hormiga", "variable", "petty", "Coffee", 7, ["cafe", "dulces"]),
      category("remesas", "variable", "remittance", "Send", 8, ["envios"]),
    ].map((c, i) => ({ ...c, id: `${c.group === "fixed" ? "f" : "v"}-${c.id}`, order: i })),
    purchases: [
      purchase("ropa", "Shirt", 0),
      purchase("tech", "Laptop", 1),
      purchase("gadget", "Smartphone", 2),
      purchase("hogar", "Home", 3),
      purchase("otros", "Package", 4),
      purchase("ia", "Bot", 5),
    ],
    catalog: [
      item("temu", "store", "brand:temu", 0, "https://www.temu.com/search_result.html?search_key={code}"),
      item("shein", "store", "brand:shein", 1, "https://us.shein.com/pdsearch/{code}/"),
      item("ebay", "store", "brand:ebay", 2, "https://www.ebay.com/itm/{code}"),
      item("aliexpress", "store", "brand:aliexpress", 3, "https://www.aliexpress.com/item/{code}.html"),
      item("amazon", "store", "brand:amazon", 4, "https://www.amazon.com/dp/{code}"),
      item("grok", "ai", "brand:grok", 0, "https://grok.com"),
      item("gemini", "ai", "brand:gemini", 1, "https://gemini.google.com"),
      item("chatgpt", "ai", "brand:chatgpt", 2, "https://chatgpt.com"),
      item("claude", "ai", "brand:claude", 3, "https://claude.ai"),
      item("meta", "ai", "brand:muse", 4, "https://muse.ai"),
      item("metropcs", "sub", "Smartphone", 0),
      item("styling", "sub", "Palette", 1),
      item("googleone", "sub", "Cloud", 2, "https://one.google.com"),
      item("eleven", "sub", "AudioLines", 3),
      item("groksub", "sub", "brand:grok", 4, "https://grok.com"),
      item("primerica", "ins", "brand:primerica", 0),
    ],
  };
}

/** Default categories missing from a ledger (by id), e.g. to put back what the user deleted.
 *  With a group, only that group's missing (1.3.187, E-8: each group header carries its own
 *  restore, so the affordance lives where the absence is). */
export function missingDefaults(structure: Structure, group?: Category["group"]): Category[] {
  const have = new Set(structure.categories.map((c) => c.id));
  return defaultStructure().categories.filter((c) => !have.has(c.id) && (group === undefined || c.group === group));
}

/** Puts every missing default category back (at the end of its group); never touches the user's own ones or any line. */
export function restoreDefaultCategories(state: LedgerState, group?: Category["group"]): LedgerState {
  const add = missingDefaults(state.structure, group);
  if (!add.length) return state;
  const next = [...state.structure.categories];
  // The end of the group, truly: `order` runs across the whole book (fixed first), so a
  // restored variable must land past the group's own maximum — counting the group's
  // members put it at the TOP of the variable group (found by the 1.3.187 E-8 bench).
  for (const c of add) next.push({ ...c, order: next.filter((x) => x.group === c.group).reduce((m, x) => Math.max(m, x.order), -1) + 1 });
  return { ...state, structure: { ...state.structure, categories: next } };
}

/**
 * LA PUERTA DE CATEGORÍAS (1.3.529 — el mecanismo de elección al entrar,
 * copiado entero por regla de Oscar de la puerta de Lukas, con el catálogo
 * y la forma de Faro): la persona entra a un libro recién nacido, apaga las
 * categorías del catálogo que no va a usar y crea las suyas; al continuar,
 * el libro se queda SOLO con las encendidas más las creadas. Las reglas,
 * leídas del mecanismo: (1) todas vienen encendidas — apagar es la decisión;
 * (2) las creadas a mano durante la puerta ya viven en el libro y NUNCA se
 * podan (no son del catálogo: ningún id suyo está en defaultStructure);
 * (3) si apaga TODAS las del catálogo, nace el catálogo completo — vacío no
 * significa vacío. La poda es una cirugía de estructura como cualquier otra
 * de esta casa: no toca líneas, ni compras, ni el catálogo de tiendas.
 */
export function birthChoiceStructure(structure: Structure, offIds: readonly string[]): Structure {
  const defaults = defaultStructure().categories;
  const defIds = new Set(defaults.map((c) => c.id));
  const off = new Set(offIds.filter((id) => defIds.has(id)));
  if (off.size === 0) return structure;
  const on = defaults.filter((c) => !off.has(c.id)).length;
  if (on === 0) return structure; // todas apagadas: nace el catálogo completo
  return { ...structure, categories: structure.categories.filter((c) => !off.has(c.id)) };
}

/** El número del botón de la puerta: cuántas categorías nacerán si la
 *  persona continúa ahora — las encendidas del catálogo (o el catálogo
 *  entero si apagó todas) más las que creó en la puerta. */
export function birthChoiceCount(structure: Structure, offIds: readonly string[]): number {
  const defaults = defaultStructure().categories;
  const defIds = new Set(defaults.map((c) => c.id));
  const off = new Set(offIds.filter((id) => defIds.has(id)));
  const created = structure.categories.filter((c) => !defIds.has(c.id)).length;
  const on = defaults.filter((c) => !off.has(c.id)).length;
  return (on === 0 ? defaults.length : on) + created;
}

/** 1.3.86: Remesas (fixed and variable) added once to ledgers made before it existed. The "remesas" seed flag keeps a deleted one deleted. */
export function withRemesas(state: LedgerState): { ledger: LedgerState; added: boolean } {
  const seeds = state.settings.seeds ?? [];
  if (seeds.includes("remesas")) return { ledger: state, added: false };
  const want = defaultStructure().categories.filter((c) => c.role === "remittance" && !state.structure.categories.some((x) => x.id === c.id));
  const categories = [...state.structure.categories];
  for (const c of want) categories.push({ ...c, order: categories.filter((x) => x.group === c.group).length });
  return {
    added: true,
    ledger: { ...state, structure: { ...state.structure, categories }, settings: { ...state.settings, seeds: [...seeds, "remesas"] }, revision: state.revision + 1, updatedAt: new Date().toISOString() },
  };
}

/** 1.3.271: la pieza de fábrica del seguro de vida (Primerica, kind "ins", SIN
 *  importe — el importe es del usuario o no es) llega una sola vez a los libros
 *  anteriores a esta versión. La bandera "segurodevida" guarda la soberanía:
 *  una pieza borrada por el usuario no vuelve jamás por esta vía. Los libros
 *  nuevos nacen con la pieza en defaultStructure y con la bandera puesta. El
 *  libro de ejemplo NO pasa por aquí (el proveedor lo salta): el ejemplo es
 *  provincia de la línea de Estructura. */
export function withSeguroDeVida(state: LedgerState): { ledger: LedgerState; added: boolean } {
  const seeds = state.settings.seeds ?? [];
  if (seeds.includes("segurodevida")) return { ledger: state, added: false };
  const piece = defaultStructure().catalog.find((c) => c.kind === "ins");
  const has = !!piece && state.structure.catalog.some((c) => c.id === piece.id);
  const catalog = piece && !has ? [...state.structure.catalog, piece] : state.structure.catalog;
  return {
    added: !has && !!piece,
    ledger: { ...state, structure: { ...state.structure, catalog }, settings: { ...state.settings, seeds: [...seeds, "segurodevida"] }, revision: state.revision + 1, updatedAt: new Date().toISOString() },
  };
}

export function defaultSettings(lang: Lang, theme: ThemeId): Settings {
  // El modo (Settings.mode) nace AUSENTE a propósito: ausente = Completo (el Faro de
  // siempre) y la pantalla inicial de elección es quien lo escribe en una cuenta
  // nueva — un default aquí le robaría a esa pantalla su única pregunta.
  return {
    lang,
    theme,
    display: "NIO",
    rateE4: BCN_RATE_E4,
    rateSource: "BCN",
    rateAsOf: BCN_AS_OF,
    savingsGoalPct: 20,
    debtGreenPct: 30,
    debtYellowPct: 40,
    emergencyMonths: 3,
    shortcuts: { ...DEFAULT_SHORTCUTS },
    gestures: {},
    seeds: ["remesas", "segurodevida"],
  };
}

export function createInitial(lang: Lang = "es", theme: ThemeId = "claro"): LedgerState {
  return {
    v: 1,
    structure: defaultStructure(),
    months: {},
    settings: defaultSettings(lang, theme),
    audit: [],
    revision: 1,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * The namer the naming surfaces (Asesor, Insights, advice) must use (contrato, regla 2):
 * a hidden category, subconcept or purchase yields NO name, so labels fall back to the line's
 * own concept or to «Otros» instead of naming what the user folded away. The line's own
 * concept is never touched — only the structure's names follow visibility.
 */
export function visibleNamer(structure: Structure, names: ReturnType<typeof makeNamer>): ReturnType<typeof makeNamer> {
  const hiddenCats = new Set(structure.categories.filter((c) => c.hidden).map((c) => c.id));
  const hiddenSubs = new Map<string, boolean>();
  for (const c of structure.categories) for (const s of c.subs) hiddenSubs.set(s.id, c.hidden || s.hidden);
  const hiddenPurchases = new Set(structure.purchases.filter((p) => p.hidden).map((p) => p.id));
  return {
    cat: (id: string) => (hiddenCats.has(id) ? "" : names.cat(id)),
    sub: (id: string) => (hiddenSubs.get(id) ? "" : names.sub(id)),
    purchase: (id: string) => (hiddenPurchases.has(id) ? "" : names.purchase(id)),
    catalog: names.catalog,
  };
}

/**
 * The list face of the same contract (manual, Estructura): hiding never deletes or moves a
 * cent — the entries keep counting in every total — but they stop appearing in LISTS
 * (Central's board, the Libros books, Compras, Cuotas). A line belongs to a list only when
 * its category and its subconcept are both shown; a purchase, when its purchase category
 * and its store are both shown. Totals, balances and the engine never consult this.
 */
export function lineListVisible(structure: Structure, line: Line): boolean {
  if (line.kind === "purchase") {
    const purchase = structure.purchases.find((p) => p.id === line.categoryId);
    if (purchase?.hidden) return false;
    if (line.storeId) {
      const store = structure.catalog.find((c) => c.id === line.storeId);
      if (store?.hidden) return false;
    }
    return true;
  }
  const cat = structure.categories.find((c) => c.id === line.categoryId);
  if (!cat) return true;
  if (cat.hidden) return false;
  if (line.subId) {
    const sub = cat.subs.find((s) => s.id === line.subId);
    if (sub?.hidden) return false;
  }
  return true;
}

/**
 * Every month bucket with one subcategory's lines taken out — the whole of what
 * "retire a sub's lines" means. There is no second store: a line's history charges ride
 * inside the line, its series is just lines sharing a seriesId, so removing the lines
 * retires both with them. Shared by the Desk bank-row bin (dropAccount) and, since
 * 1.3.178, by the Estructura tree bin, so both controls retire exactly the same set.
 */
export function dropSubLines(months: LedgerState["months"], subId: string): LedgerState["months"] {
  const after = Object.fromEntries(Object.entries(months).map(([month, bucket]) => [month, { lines: bucket.lines.filter((line) => line.subId !== subId) }]));
  // OLA 25 (G25-1): el retiro por subcategoría también compone el paso
  // de migración (en su forma de meses): si entre las líneas retiradas
  // iba la portadora de una serie cuya otra instancia vive bajo otra
  // subcategoría, la instrucción de la serie queda estampada en ella —
  // ninguna ruta que quita líneas deja la migración a la memoria de
  // quien la escribe.
  return migrateAutopayConfigMonths(months, after);
}

export type SubLinesSummary = { count: number; totals: { currency: Currency; minor: number }[] };

/**
 * What a subcategory still holds, for the delete confirmation (1.3.178): how many lines
 * name it, across every month, and what they total per currency — never merged, never
 * converted. A line reads at its balance when it carries one (a bank account's money is
 * its balance; its amount is only the opening), else at its amount, each in its own
 * currency — the same reading the account editors use.
 */
function sumLines(ledger: LedgerState, pick: (line: Line) => boolean): SubLinesSummary {
  let count = 0;
  const byCurrency = new Map<Currency, number>();
  for (const bucket of Object.values(ledger.months)) {
    for (const line of bucket.lines) {
      if (!pick(line)) continue;
      count += 1;
      const carried = line.balanceMinor != null;
      const minor = carried ? (line.balanceMinor as number) : line.amountMinor;
      const currency = carried ? line.balanceCurrency : line.currency;
      byCurrency.set(currency, (byCurrency.get(currency) ?? 0) + minor);
    }
  }
  const totals = (["NIO", "USD"] as Currency[])
    .filter((currency) => byCurrency.has(currency))
    .map((currency) => ({ currency, minor: byCurrency.get(currency) as number }));
  return { count, totals };
}

export function subLinesSummary(ledger: LedgerState, subId: string): SubLinesSummary {
  return sumLines(ledger, (line) => line.subId === subId);
}

/**
 * What hangs from a Catalog piece, for its delete confirmation (1.3.187, R-4): how many
 * lines name it — purchases by storeId, services by providerId — across every month,
 * and what they total per currency, read exactly like subLinesSummary (a balance when
 * the line carries one, else its amount; never merged, never converted). Deleting the
 * piece does NOT delete these lines; the warning says what they keep and what they lose.
 */
export function catalogLinesSummary(ledger: LedgerState, itemId: string): SubLinesSummary {
  return sumLines(ledger, (line) => line.storeId === itemId || line.providerId === itemId);
}

/** The identity a Catalog piece is replaced WITH (congruency pass, Oscar 2026-11-11): the palette's new job. */
export type ReplaceTarget = Pick<CatalogItem, "nameKey" | "customName" | "icon" | "kind" | "urlTemplate">;

/**
 * Replace a Catalog piece (Oscar 2026-11-11: the user decides AT THE MOMENT, never a fixed law).
 * - "merge": the piece keeps its id (and its place and hidden state) and takes the target's face — every
 *   purchase that named it now names the new item; nothing is lost.
 * - "fresh": the slot keeps its place and hidden state but is born again under a NEW id — the old
 *   purchases keep their lines but lose the name, exactly like today's delete leaves them.
 * With no purchases hanging from the piece the two modes agree, so the UI only asks when there are some.
 */
export function replaceCatalogItem(
  structure: Structure,
  itemId: string,
  target: ReplaceTarget,
  mode: "merge" | "fresh",
  newId: () => string,
): Structure {
  return {
    ...structure,
    catalog: structure.catalog.map((item) => {
      if (item.id !== itemId) return item;
      if (mode === "merge") return { ...item, ...target };
      return { ...target, id: newId(), hidden: item.hidden, order: item.order };
    }),
  };
}

/** What a Catalog piece can be replaced with: the factory pieces of its OWN kind that the book does not already carry. */
export function replaceCandidates(structure: Structure, item: CatalogItem): CatalogItem[] {
  const carried = new Set(structure.catalog.map((c) => c.id));
  return defaultStructure().catalog.filter((c) => c.kind === item.kind && !carried.has(c.id));
}

export function makeNamer(structure: Structure, lang: Lang) {
  const cat = (id: string) => {
    const found = structure.categories.find((c) => c.id === id);
    return found ? displayName(found, lang) : "";
  };
  const subName = (id: string) => {
    for (const c of structure.categories) {
      const s = c.subs.find((x) => x.id === id);
      if (s) return displayName(s, lang);
    }
    return "";
  };
  const purchaseName = (id: string) => {
    const p = structure.purchases.find((x) => x.id === id);
    return p ? displayName(p, lang) : "";
  };
  const catalog = (id: string) => {
    const c = structure.catalog.find((x) => x.id === id);
    return c ? displayName(c, lang) : "";
  };
  return { cat, sub: subName, purchase: purchaseName, catalog };
}

function mapSubs(cat: Category, ids: string[], hidden: boolean, userVis: Record<string, boolean>): Category {
  return {
    ...cat,
    subs: cat.subs.map((s) => (ids.some((id) => s.id.endsWith(`.${id}`)) && !(s.id in userVis) ? { ...s, hidden } : s)),
  };
}

/**
 * Records visibility the user set by hand (the eyes in Estructura, the pickers' hide), by category/sub id.
 * Templates read the record and never override it: what the user hid stays hidden, what they showed stays shown.
 */
export function markUserVis(structure: Structure, ids: string[], hidden: boolean): Structure {
  if (!ids.length) return structure;
  const userVis = { ...(structure.userVis ?? {}) };
  for (const id of ids) userVis[id] = hidden;
  return { ...structure, userVis };
}

/** Lo que la tarjeta de una categoría puede tener PREPARADO (1.3.188, R-6):
 *  el nombre, la visibilidad de la categoría, la de sus subconceptos, los
 *  renombres de subconcepto y las subcategorías nuevas — todo ya recortado. */
export interface CardEdits {
  name?: string;
  catHidden?: boolean;
  subHidden?: Record<string, boolean>;
  subNames?: Record<string, string>;
  newSubs?: string[];
  /** EL PRESUPUESTO (1.3.522): el tope preparado de la tarjeta —
   * {minor, currency} lo fija o lo cambia, null lo quita; ausente
   * no lo toca. Viaja en el MISMO commit del Guardar. */
  cap?: { minor: number; currency: string } | null;
}

/** 1.3.188 (R-6 de la auditoría de Estructura, cierra E-6): el ÚNICO commit del
 *  Guardar de la tarjeta. Aplica de una vez todo lo preparado — nombre,
 *  visibilidad de categoría y subconceptos (por el camino markUserVis de
 *  siempre, cada id con SU valor, como N toques de ojo habrían dejado el
 *  libro), renombres y altas — para que un solo Deshacer lo revierta entero.
 *  Sin nada preparado devuelve la misma estructura. `nextSuffix` da el sufijo
 *  de id de cada alta, como hacía el alta de siempre (`${catId}.${uid}`), para
 *  que la función siga siendo pura y cercable en pruebas. */
export function applyCardEdits(structure: Structure, catId: string, edits: CardEdits, nextSuffix: () => string): Structure {
  const subHidden = edits.subHidden ?? {};
  const subNames = edits.subNames ?? {};
  const newSubs = (edits.newSubs ?? []).map((n) => n.trim()).filter(Boolean);
  const hiddenIds = Object.keys(subHidden);
  if (edits.name === undefined && edits.catHidden === undefined && edits.cap === undefined && !hiddenIds.length && !Object.keys(subNames).length && !newSubs.length) return structure;
  let out: Structure = {
    ...structure,
    categories: structure.categories.map((c) => {
      if (c.id !== catId) return c;
      const subs = c.subs.map((x) => {
        const hidden = x.id in subHidden ? subHidden[x.id]! : x.hidden;
        const customName = x.id in subNames ? subNames[x.id]! : x.customName;
        return hidden === x.hidden && customName === x.customName ? x : { ...x, hidden, customName };
      });
      for (const n of newSubs) subs.push({ id: `${c.id}.${nextSuffix()}`, nameKey: "", customName: n, icon: "Circle", hidden: false, order: subs.length });
      return {
        ...c,
        ...(edits.name !== undefined ? { customName: edits.name } : {}),
        ...(edits.catHidden !== undefined ? { hidden: edits.catHidden } : {}),
        ...(edits.cap !== undefined ? (edits.cap === null ? { capMinor: undefined, capCurrency: undefined } : { capMinor: edits.cap.minor, capCurrency: edits.cap.currency }) : {}),
        subs,
      };
    }),
  };
  if (hiddenIds.length) {
    out = markUserVis(out, hiddenIds.filter((id) => subHidden[id]), true);
    out = markUserVis(out, hiddenIds.filter((id) => !subHidden[id]), false);
  }
  if (edits.catHidden !== undefined) out = markUserVis(out, [catId], edits.catHidden);
  return out;
}

/** 1.3.188 (R-7, cierra E-7): los renglones del subtítulo de la fila del árbol —
 *  cada subconcepto con su nombre visible y su estado, para que la fila pinte
 *  los ocultos atenuados en vez de anunciarlos como si vivieran. La fila sigue
 *  siendo el mapa completo: ningún nombre se quita. */
export function treeSubLine(cat: Category, lang: Lang): { id: string; name: string; hidden: boolean }[] {
  return cat.subs.map((sub) => ({ id: sub.id, name: displayName(sub, lang), hidden: !!sub.hidden }));
}

export function applyTemplate(structure: Structure, id: TemplateId): Structure {
  const userVis = structure.userVis ?? {};
  let categories = structure.categories.map((c) => ({ ...c, subs: c.subs.map((s) => ({ ...s })) }));
  const touch = (catId: string, fn: (c: Category) => Category) => {
    categories = categories.map((c) => (c.id === catId ? fn(c) : c));
  };
  if (id === "soltero") {
    touch("f-familia", (c) => mapSubs(c, ["colegiaturas", "hijo1", "hijo2", "formativas", "funeraria"], true, userVis));
    // D-6 (1.3.139): Soltero cubre la rama de familia ENTERA — la variable (libros, juguetes)
    // ya no queda visible a medias, que era el riesgo R-7 de la asesoría.
    touch("v-familia", (c) => mapSubs(c, ["libros", "juguetes"], true, userVis));
  }
  if (id === "familia") {
    const showBranch = (c: Category): Category => ({
      ...c,
      hidden: c.id in userVis ? c.hidden : false,
      subs: c.subs.map((s) => (s.id in userVis ? s : { ...s, hidden: false })),
    });
    touch("f-familia", showBranch);
    touch("v-familia", showBranch);
  }
  if (id === "estudiante") {
    touch("f-casa", (c) => mapSubs(c, ["hipoteca", "predial"], true, userVis));
    touch("f-seguros", (c) => mapSubs(c, ["vida"], true, userVis));
  }
  let next: Structure = { ...structure, categories };
  if (id === "estudiante" && !next.categories.some((c) => c.id === "v-estudio" || c.nameKey === "v.estudio")) {
    const cat = category("estudio", "variable", "study", "GraduationCap", next.categories.length, ["matricula", "materiales", "herramientas"]);
    next = { ...next, categories: [...next.categories, { ...cat, id: "v-estudio" }] };
  }
  if (id === "negocio" && !next.categories.some((c) => c.id === "f-negocio" || c.nameKey === "f.negocio")) {
    const cat = category("negocio", "fixed", "business", "Briefcase", next.categories.length, ["local", "inventario", "impuestos", "nomina"]);
    next = { ...next, categories: [...next.categories, { ...cat, id: "f-negocio" }] };
  }
  // The base is recorded in the same returned structure as the patch itself: one commit,
  // one undo — Deshacer restores the flags and the base together (asesoría §3.1).
  return { ...next, base: id };
}

const BASE_NAMES: Record<StructureBase, { es: string; en: string }> = {
  completa: { es: "Completa", en: "Complete" },
  soltero: { es: "Soltero", en: "Single" },
  familia: { es: "Familia", en: "Family" },
  estudiante: { es: "Estudiante", en: "Student" },
  negocio: { es: "Negocio", en: "Business" },
};

/** Display name of a registered base (for the status line and the selector). */
export function baseName(base: StructureBase, lang: Lang): string {
  return BASE_NAMES[base][lang];
}

/**
 * The truthful status line under the template selector (replaces the old fixed Familia note):
 * the registered base — or that none is registered — plus, when the user's hand has set
 * visibility (userVis), that those adjustments stand and the templates respect them.
 */
export function structureStatusLine(structure: Structure, lang: Lang): string {
  const hand = Object.keys(structure.userVis ?? {}).length;
  const handEs = hand === 1 ? "1 ajuste tuyo" : `${hand} ajustes tuyos`;
  const handEn = hand === 1 ? "1 adjustment of yours" : `${hand} adjustments of yours`;
  if (!structure.base) {
    if (lang === "es") return hand ? `Sin base registrada · ${handEs}.` : "Sin base registrada: ninguna plantilla se ha aplicado a este libro.";
    return hand ? `No base registered · ${handEn}.` : "No base registered: no template has been applied to this book.";
  }
  const name = baseName(structure.base, lang);
  if (lang === "es") return hand ? `Base: ${name} · ${handEs}: ninguna plantilla los cambia.` : `Base: ${name}${structure.base === "completa" ? " — todo visible" : ""}.`;
  return hand ? `Base: ${name} · ${handEn}: no template changes them.` : `Base: ${name}${structure.base === "completa" ? " — everything visible" : ""}.`;
}

export function templateBlurb(id: TemplateId, lang: Lang): string {
  const copy: Record<TemplateId, { es: string; en: string }> = {
    soltero: {
      es: "Oculta colegiaturas, hijos, formativas, funeraria, libros y juguetes. No borra movimientos.",
      en: "Hides tuition, children, activities, funeral, books, and toys. It does not delete entries.",
    },
    familia: {
      es: "Vuelve a mostrar la rama de familia, fija y variable. Lo que ocultaste tú se queda oculto.",
      en: "Shows the family branch again, fixed and variable. What you hid yourself stays hidden.",
    },
    estudiante: {
      es: "Oculta hipoteca, predial y seguro de vida, y agrega Estudio si no existe.",
      en: "Hides mortgage, property tax, and life insurance, and adds Study if missing.",
    },
    negocio: {
      es: "Agrega Negocio con renta del local, inventario, impuestos y nómina, si no existe.",
      en: "Adds Business with shop rent, inventory, taxes, and payroll, if missing.",
    },
  };
  return copy[id][lang];
}

/**
 * One-line concrete example per starting point (Oscar's amendment, 2026-11-07): where a structure
 * is chosen, each option says in plain words what it actually does — never an abstract slogan.
 */
export function templateExample(id: TemplateId, lang: Lang): string {
  const copy: Record<TemplateId, { es: string; en: string }> = {
    soltero: {
      es: "Sin hijos en casa: esconde colegiaturas, hijos, funeraria y los libros y juguetes de familia.",
      en: "No kids at home: it hides tuition, children, funeral, and the family's books and toys.",
    },
    familia: {
      es: "Vuelve a mostrar toda la rama de familia: colegiaturas, hijos, libros y juguetes.",
      en: "It shows the whole family branch again: tuition, children, books and toys.",
    },
    estudiante: {
      es: "Estudias y no tienes casa propia: agrega Estudio y esconde hipoteca, predial y seguro de vida.",
      en: "You're studying and don't own a home: it adds Study and hides mortgage, property tax and life insurance.",
    },
    negocio: {
      es: "Vendes por tu cuenta: agrega Negocio con local, inventario, impuestos y nómina.",
      en: "You sell on your own: it adds Business with shop rent, inventory, taxes and payroll.",
    },
  };
  return copy[id][lang];
}

/**
 * The computed preview of applying a template to THIS ledger (asesoría §3.3, D-5): the real diff —
 * what will hide, what will show, what will be added, what the user's hand protects — with the
 * recorded-line count spoken plainly for anything about to hide. No generic blurb: if the diff is
 * empty, the preview says so and there is nothing to confirm.
 */
export function templatePreview(state: LedgerState, id: TemplateId, lang: Lang): { body: string; empty: boolean } {
  const cur = state.structure;
  const real = applyTemplate(cur, id);
  const raw = applyTemplate({ ...cur, userVis: {} }, id);
  const byId = (s: Structure) => new Map(s.categories.map((c) => [c.id, c]));
  const curCats = byId(cur);
  const realCats = byId(real);
  const rawCats = byId(raw);
  const hide: string[] = [];
  const show: string[] = [];
  const add: string[] = [];
  const kept: string[] = [];
  const hidingSubs = new Map<string, Set<string>>(); // catId -> subIds about to hide
  const hidingCats = new Set<string>();
  for (const rc of real.categories) {
    const cc = curCats.get(rc.id);
    if (!cc) {
      add.push(displayName(rc, lang));
      continue;
    }
    const rawC = rawCats.get(rc.id);
    if (cc.hidden !== rc.hidden) (rc.hidden ? hide : show).push(displayName(rc, lang));
    else if (rawC && rawC.hidden !== cc.hidden) kept.push(displayName(rc, lang));
    if (!cc.hidden && rc.hidden) hidingCats.add(rc.id);
    for (const rs of rc.subs) {
      const cs = cc.subs.find((s) => s.id === rs.id);
      if (!cs) continue;
      const rawS = rawC?.subs.find((s) => s.id === rs.id);
      if (cs.hidden !== rs.hidden) {
        (rs.hidden ? hide : show).push(displayName(rs, lang));
        if (rs.hidden) {
          const set = hidingSubs.get(rc.id) ?? new Set<string>();
          set.add(rs.id);
          hidingSubs.set(rc.id, set);
        }
      } else if (rawS && rawS.hidden !== cs.hidden) kept.push(displayName(rs, lang));
    }
  }
  // 1.3.227 (Oscar: «las estructuras no cambian a la primera»): el vacío del
  // diff de VISIBILIDAD no es el vacío del cambio — elegir una base distinta
  // ES un cambio (la base queda registrada y manda sobre la línea de estado
  // y las plantillas futuras), y esta vista previa lo negaba: con el diff
  // visible vacío, la ventana se volvía un «Entendido» sin salida y la base
  // nunca se aplicaba, por más veces que lo intentara. showAllPreview ya
  // contaba la base desde la 1.3.187; esta función, mayor, nunca recibió la
  // corrección. Ahora las dos cuentan lo mismo.
  const baseChanges = cur.base !== id;
  const empty = !hide.length && !show.length && !add.length && !baseChanges;
  const lines: string[] = [];
  if (empty) lines.push(lang === "es" ? "No cambiaría nada en tu estructura." : "It would change nothing in your structure.");
  else if (!hide.length && !show.length && !add.length) lines.push(lang === "es" ? `Nada se oculta ni se muestra: solo cambia la base a ${baseName(id, lang)}.` : `Nothing hides or shows: only the base changes to ${baseName(id, lang)}.`);
  if (hide.length) lines.push(lang === "es" ? `Se oculta: ${hide.join(", ")}.` : `Hides: ${hide.join(", ")}.`);
  if (show.length) lines.push(lang === "es" ? `Se muestra: ${show.join(", ")}.` : `Shows: ${show.join(", ")}.`);
  if (add.length) lines.push(lang === "es" ? `Se agrega: ${add.join(", ")}.` : `Adds: ${add.join(", ")}.`);
  // What is about to hide and holds recorded lines: the count, spoken plainly (amendment 4 —
  // changing templates never moves data; hidden lines keep counting and come back on show).
  const allLines = Object.values(state.months).flatMap((m) => m.lines);
  for (const [catId, subIds] of hidingSubs) {
    const cat = curCats.get(catId);
    if (!cat) continue;
    const n = allLines.filter((l) => subIds.has(l.subId)).length;
    if (!n) continue;
    const name = displayName(cat, lang);
    lines.push(
      lang === "es"
        ? `Tienes ${n} ${n === 1 ? "movimiento" : "movimientos"} en ${name}: seguirán contando y reaparecerán cuando vuelvas a mostrar la rama.`
        : `You have ${n} ${n === 1 ? "entry" : "entries"} in ${name}: they will keep counting and will reappear when you show the branch again.`,
    );
  }
  for (const catId of hidingCats) {
    const cat = curCats.get(catId);
    if (!cat || hidingSubs.has(catId)) continue;
    const n = allLines.filter((l) => l.categoryId === catId).length;
    if (!n) continue;
    const name = displayName(cat, lang);
    lines.push(
      lang === "es"
        ? `Tienes ${n} ${n === 1 ? "movimiento" : "movimientos"} en ${name}: seguirán contando y reaparecerán cuando vuelvas a mostrar la rama.`
        : `You have ${n} ${n === 1 ? "entry" : "entries"} in ${name}: they will keep counting and will reappear when you show the branch again.`,
    );
  }
  if (kept.length) lines.push(lang === "es" ? `Protegido por ti (no cambia): ${kept.join(", ")}.` : `Protected by you (unchanged): ${kept.join(", ")}.`);
  return { body: lines.join("\n"), empty };
}

/**
 * «Mostrar todo» (1.3.187, R-3 — the full variant, Oscar's approved package): the base
 * becomes Completa in one stroke. Every category and subcategory shows again — what
 * templates hid AND what the user's own hand hid — and the hand registry (userVis) is
 * cleared with it, so the base status line returns to its zero-adjustment form. This is
 * the user's own explicit act, confirmed after the honest preview below: no template
 * overrides the hand here; the hand itself lets go. Templates only ever hide and add —
 * nothing structural is undone: categories a template added (Estudio, Negocio) stay,
 * exactly as they do when switching between templates today. Purchases and the Catalog
 * are not part of the base and are not touched. One commit; Undo restores the exact
 * prior structure, registry included.
 */
export function showAllStructure(structure: Structure): Structure {
  return {
    ...structure,
    categories: structure.categories.map((c) => ({ ...c, hidden: false, subs: c.subs.map((s) => ({ ...s, hidden: false })) })),
    userVis: {},
    base: "completa",
  };
}

/** One-line concrete example for the «Completa» card, in the family of templateExample. */
export function showAllExample(lang: Lang): string {
  return lang === "es"
    ? "Muestra todo otra vez: cada categoría y subconcepto, incluidos tus ajustes a mano."
    : "Shows everything again: every category and subcategory, including your own adjustments.";
}

/**
 * The honest preview of «Mostrar todo» on THIS ledger, in templatePreview's family: how
 * many hidden categories will reappear (named), how many hidden subcategories, that the
 * base becomes Completa, and — when the hand has adjustments standing — that they reset,
 * with the warning said out loud: afterwards a template can change those pieces again.
 * Nothing here promises a restore the action does not perform.
 */
export function showAllPreview(state: LedgerState, lang: Lang): { body: string; empty: boolean } {
  const cur = state.structure;
  const hiddenCats = cur.categories.filter((c) => c.hidden);
  const hiddenSubs = cur.categories.flatMap((c) => c.subs).filter((s) => s.hidden);
  const hand = Object.keys(cur.userVis ?? {}).length;
  const baseChanges = cur.base !== "completa";
  const empty = !hiddenCats.length && !hiddenSubs.length && !hand && !baseChanges;
  const lines: string[] = [];
  if (empty) lines.push(lang === "es" ? "No cambiaría nada en tu estructura." : "It would change nothing in your structure.");
  if (hiddenCats.length) lines.push(lang === "es" ? `Se muestra: ${hiddenCats.map((c) => displayName(c, lang)).join(", ")}.` : `Shows: ${hiddenCats.map((c) => displayName(c, lang)).join(", ")}.`);
  if (hiddenSubs.length) {
    lines.push(lang === "es"
      ? hiddenSubs.length === 1 ? "Vuelve a mostrarse 1 subconcepto oculto." : `Vuelven a mostrarse ${hiddenSubs.length} subconceptos ocultos.`
      : hiddenSubs.length === 1 ? "1 hidden subcategory shows again." : `${hiddenSubs.length} hidden subcategories show again.`);
  }
  if (baseChanges) {
    lines.push(cur.base
      ? (lang === "es" ? "La base vuelve a ser Completa." : "The base becomes Complete again.")
      : (lang === "es" ? "La base queda registrada: Completa." : "The base is registered: Complete."));
  }
  if (hand) {
    lines.push(lang === "es" ? `Tus ajustes a mano (${hand}) se reinician.` : `Your own adjustments (${hand}) are reset.`);
    lines.push(lang === "es"
      ? "Ojo: también se deshace lo que tu mano había fijado — una plantilla podrá volver a cambiar esas piezas. Nada se borra y ningún movimiento se toca."
      : "Careful: what your hand had set is undone too — a template will be able to change those pieces again. Nothing is deleted and no entry is touched.");
  }
  return { body: lines.join("\n"), empty };
}

export function moveNamed<T extends Named>(items: T[], id: string, dir: -1 | 1): T[] {
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const i = sorted.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= sorted.length) return items;
  const next = [...sorted];
  const a = next[i];
  const b = next[j];
  if (!a || !b) return items;
  next[i] = b;
  next[j] = a;
  return next.map((item, idx) => ({ ...item, order: idx }));
}

export function isLedger(x: unknown): x is LedgerState {
  if (!x || typeof x !== "object") return false;
  const o = x as Partial<LedgerState>;
  // PREJUDICE PJ-10: the revision must be an integer the server can hold —
  // faro_push's parameter is a Postgres integer. A finite 3e9 used to pass as
  // "a number", then every push died on the server forever, unexplained, and
  // the pack counted as valid so quarantine never fired.
  return o.v === 1 && !!o.structure && !!o.months && !!o.settings
    && typeof o.revision === "number" && Number.isInteger(o.revision)
    && o.revision >= 0 && o.revision <= 2147483647;
}

/**
 * isLedgerDeep — la validación con dientes de la oleada 2 del corazón (1.3.166). isLedger solo
 * comprueba presencia; un libro con un campo corrupto (months[mk].lines = "corrupt-string") lo
 * pasaba, explotaba en el arranque y la cuarentena se negaba a apartarlo — el libro entero se
 * sustituía en silencio por uno nuevo (auditoría del corazón, C1). Esta versión comprueba, a
 * nivel de campo, las formas que los motores y el provider desreferencian de verdad: buckets con
 * `lines` como array de objetos-línea, las categorías de la estructura, los ajustes que se leen
 * al arrancar y el bloque imports. Los campos opcionales modernos NO se exigen: un libro de
 * forma vieja (sin people/imports/loans/cards/…) sigue siendo un libro válido y jamás debe ir a
 * cuarentena. Si algo separa «dañado» de «nuevo/vacío», gana siempre la preservación.
 */
const isObjD = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isStrD = (v: unknown): v is string => typeof v === "string";
const isFinD = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
/** OLA 29 (Familia 3, G29-2) — el parser de fecha viejo (`isDateStrD`, de
 * G25-3: «lo que new Date entiende») se RETIRA: su único consumidor que
 * quedaba era noticeRuleShapeOk, y la casa juzga ya TODA fecha con la ida
 * y vuelta de isIsoDateStrD — un 30 de febrero, que Date normaliza sin
 * quejarse, no pasa ninguna puerta (ni deseos, ni reglas de avisos, ni
 * lápidas). Un parser menos, una sola ley de fecha. */
/** OLA 26 (G26-2): una fecha juzgada en la DIMENSIÓN DE SUS LECTORES.
 * Los lectores de las fechas del deseo no «parsean» en abstracto: la
 * cuenta del año CORTA el texto (`closedAt.slice(0, 4)` contra el año)
 * y las comparaciones ordenan por el prefijo ISO — una fecha parseable
 * pero no ISO («Nov 21, 2026») pasaba la puerta vieja y desaparecía de
 * su cuenta del año en silencio. El juicio exige la forma que los
 * lectores suponen: prefijo AAAA-MM-DD y fecha real. Los deseos de la
 * casa nacen ISO (`toISOString()` en waitlist.ts), así que toda forma
 * buena, en cualquier estado del deseo, sigue entrando entera. */
const isIsoDateStrD = (v: unknown): v is string => {
  if (typeof v !== "string") return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
  if (!m) return false;
  if (Number.isNaN(new Date(v).getTime())) return false;
  // OLA 28 (Familia 8, G28-7): LA IDA Y VUELTA. «Fecha real» no es
  // «texto que Date acepta»: Date NORMALIZA lo imposible (el 30 de
  // febrero se lee como 2 de marzo y pasaba la puerta, para luego
  // ordenarse y contarse como si fuera el 30). El juicio recompone
  // la fecha desde sus piezas y exige que vuelva la misma: el 30 de
  // febrero y el 29 de febrero de un año no bisiesto mueren aquí; el
  // 29 bisiesto y toda fecha verdadera pasan enteros.
  const back = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return back.getUTCFullYear() === Number(m[1]) && back.getUTCMonth() === Number(m[2]) - 1 && back.getUTCDate() === Number(m[3]);
};
/** OLA 28 (Familia 7, G28-6): EL JUEZ ÚNICO DE LA REGLA DE AVISOS —
 * la ley entera de la forma de una NoticeRule, en un solo sitio,
 * para que la puerta del libro (isLedgerDeep, abajo) y el lector
 * (noticeRulesOf en notices.ts) juzguen lo mismo. La puerta vieja
 * juzgaba el TEXTO (cuatro `typeof string`) y el lector juzgaba la
 * IDENTIDAD a medias (dos campos): la regla TODA VACÍA pasaba la
 * puerta y vivía en el libro sin poder ser de nadie, y un `at` que
 * no es fecha pasaba sin juicio. La ley: llave y app presentes (no
 * vacías — una regla sin llave ni app no silencia nada y no es de
 * nadie), etiqueta texto, y `at` juzgado como fecha. OLA 29 (Familia 3,
 * G29-2): el juicio de `at` es la IDA Y VUELTA de isIsoDateStrD — la
 * misma ley que los deseos y las lápidas; antes este juez usaba el
 * parser viejo (isDateStrD, retirado con esta cura) y un 30 de febrero
 * pasaba las dos puertas de las reglas mientras moría en un deseo. */
export function noticeRuleShapeOk(r: unknown): r is NoticeRule {
  if (!isObjD(r)) return false;
  if (!isStrD(r.key) || r.key === "" || !isStrD(r.app) || r.app === "") return false;
  if (!isStrD(r.label)) return false;
  if (!isIsoDateStrD(r.at)) return false;
  return true;
}
/** OLA 29 (Familia 2, G29-1) — EL JUEZ ÚNICO DE LA LÁPIDA: la ley entera
 * de la forma de una Tombstone, en un solo sitio, para que ninguna puerta
 * pueda discrepar con otra. Antes la puerta del libro y el lector
 * juzgaban id/at/by con tres «typeof string»: una lápida con at «basura»
 * o «zzzz» pasaba las dos puertas y ganaba la unión de la fusión por
 * orden de TEXTO contra la lápida legítima, y una con by «» seguía activa
 * y mataba la línea editada por su dueño. La forma: id no vacío, by no
 * vacío (una lápida sin firmante no es un hecho firmado — es un rumor) y
 * at juzgado como fecha real con la ida y vuelta de la Familia 8 de la
 * Ola 28 (el 30 de febrero y el texto libre mueren; el ISO completo del
 * reloj pasa). Lo usan las tres puertas: la del libro (isLedgerDeep,
 * abajo), el lector (tombstonesOf en fuse.ts) y el escritor
 * (withTombstone rehúsa acuñar lo que la puerta rehusaría). */
export function tombstoneShapeOk(r: unknown): r is Tombstone {
  if (!isObjD(r)) return false;
  if (!isStrD(r.id) || r.id === "") return false;
  if (!isIsoDateStrD(r.at)) return false;
  if (!isStrD(r.by) || r.by === "") return false;
  return true;
}
/** OLA 30 (Familia 5, G30-3) — EL JUEZ ÚNICO DEL REGISTRO PASIVO: la
 * Pieza C8 juzgaba el CONTENEDOR y la cara desreferenciaba el
 * CONTENIDO: la puerta pedía months como objeto y categories como
 * lista, y dentro cabía todo — un mes con lines «corrupt» pasaba las
 * dos puertas (la del libro y el lector de exit.ts, que además
 * discrepan: months como LISTA moría en la puerta y vivía en el
 * lector) y passiveMonths llamaba .reduce sobre el texto (TypeError
 * al pintar); una línea null rompía igual; un amountMinor de texto
 * nacía el total del folio como TEXTO («0100»); una categoría null
 * rompía la expresión de la cara; un at basura rompía dayLabel. La
 * ley: el juez juzga LO QUE LA CARA DESREFERENCIA, con la vara de la
 * casa — months como MAPA (objeto, no lista: la puerta y el lector
 * dicen lo mismo porque son el mismo juez), cada mes un objeto con
 * lines como lista de líneas juzgadas con la vara de las líneas del
 * libro (id/kind/concept/currency texto, amountMinor finito, y los
 * opcionales en su dimensión), las categorías como objetos con id y
 * nombre, y at con la ida y vuelta de la ley única de fecha. Lo usan
 * las tres puertas: la del libro (isLedgerDeep, abajo), el lector
 * (passiveRecordsOf en exit.ts) y el escritor (withPassiveRecord
 * rehúsa guardar lo que la puerta rehusaría). */
export function passiveRecordShapeOk(r: unknown): r is PassiveRecord {
  if (!isObjD(r)) return false;
  if (!isStrD(r.id) || r.id === "" || !isStrD(r.owner)) return false;
  if (!isIsoDateStrD(r.at)) return false;
  if (!isObjD(r.months)) return false;
  for (const bucket of Object.values(r.months as Record<string, unknown>)) {
    if (!isObjD(bucket) || !Array.isArray(bucket.lines)) return false;
    for (const l of bucket.lines as unknown[]) {
      if (!isObjD(l)) return false;
      if (!isStrD(l.id) || !isStrD(l.kind) || !isStrD(l.concept) || !isStrD(l.currency)) return false;
      if (!isFinD(l.amountMinor)) return false;
      if (l.balanceMinor !== undefined && l.balanceMinor !== null && !isFinD(l.balanceMinor)) return false;
      if (l.aprBps !== undefined && !isFinD(l.aprBps)) return false;
      if (l.by !== undefined && !isStrD(l.by)) return false;
      if (l.byName !== undefined && !isStrD(l.byName)) return false;
      // El blanco de la meta (2026-12-07): si está, es un número finito.
      if (l.targetMinor !== undefined && !isFinD(l.targetMinor)) return false;
      // El plazo de la meta (2026-12-22): si está, es una cadena.
      if (l.plazo !== undefined && !isStrD(l.plazo)) return false;
    }
  }
  if (!Array.isArray(r.categories)) return false;
  for (const cat of r.categories as unknown[]) {
    if (!isObjD(cat) || !isStrD(cat.id) || !isStrD(cat.name)) return false;
  }
  return true;
}
/** OLA 25 (G25-3): las horas de espera caben en su aritmética — la
 * desreferencia suma `waitHours * 3600_000` al ahora y llama a
 * `toISOString()` (renewWish): fuera del rango de Date (±8.64e15 ms)
 * eso es un RangeError, no una fecha. «Finito» era más débil que la
 * desreferencia; el juicio deja sitio al propio ahora que se suma. */
const isWaitHoursD = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && Math.abs(v * 3600_000) < 8.64e15 - Date.now();

export function isLedgerDeep(x: unknown): x is LedgerState {
  if (!isLedger(x)) return false;
  const s = x as unknown as Record<string, unknown>;
  if (!isStrD(s.updatedAt)) return false;
  // months: objeto de buckets; cada bucket un objeto con lines = array de objetos-línea.
  if (!isObjD(s.months)) return false;
  for (const bucket of Object.values(s.months as Record<string, unknown>)) {
    if (!isObjD(bucket) || !Array.isArray(bucket.lines)) return false;
    for (const l of bucket.lines as unknown[]) {
      if (!isObjD(l)) return false;
      if (!isStrD(l.id) || !isStrD(l.kind) || !isStrD(l.concept) || !isStrD(l.currency)) return false;
      if (!isFinD(l.amountMinor)) return false;
      // PREJUDICE PJ-6: balanceMinor and aprBps are dereferenced as numbers by the
      // walks (a string balance posed as a series snapshot and silently zeroed its
      // pocket; debts.ts multiplies aprBps raw). Present = null or a finite number.
      if (l.balanceMinor !== undefined && l.balanceMinor !== null && !isFinD(l.balanceMinor)) return false;
      if (l.aprBps !== undefined && !isFinD(l.aprBps)) return false;
      // La firma de la Pieza C4: si está, es texto (la cuenta y el nombre congelado).
      if (l.by !== undefined && !isStrD(l.by)) return false;
      if (l.byName !== undefined && !isStrD(l.byName)) return false;
      // El blanco de la meta (2026-12-07): si está, es un número finito.
      if (l.targetMinor !== undefined && !isFinD(l.targetMinor)) return false;
      // El plazo de la meta (2026-12-22): si está, es una cadena.
      if (l.plazo !== undefined && !isStrD(l.plazo)) return false;
      // El dinero y el reflejo (Pieza C6, 1.3.396): si están, su forma.
      if (l.fundedBy !== undefined && !isStrD(l.fundedBy)) return false;
      if (l.declaredAccount !== undefined && !isStrD(l.declaredAccount)) return false;
      if (l.declaration !== undefined && typeof l.declaration !== "boolean") return false;
      if (l.mirrorOf !== undefined && (!isObjD(l.mirrorOf) || !isStrD((l.mirrorOf as { book?: unknown }).book) || !isStrD((l.mirrorOf as { line?: unknown }).line))) return false;
    }
  }
  // structure: las categorías que nombran y ordenan todo lo demás.
  if (!isObjD(s.structure)) return false;
  const st = s.structure;
  if (!Array.isArray(st.categories)) return false;
  for (const c of st.categories as unknown[]) {
    if (!isObjD(c) || !isStrD(c.id) || !Array.isArray(c.subs)) return false;
    // PREJUDICE PJ-1: a sub is an object with a string id (the engines join money
    // to subs by id; an id-less sub misfiles silently) and, when it carries an
    // icon, the icon is a string (the vault test reads it as one).
    for (const sub of c.subs as unknown[]) {
      if (!isObjD(sub) || !isStrD(sub.id)) return false;
      if (sub.icon !== undefined && !isStrD(sub.icon)) return false;
    }
  }
  if (st.purchases !== undefined && !Array.isArray(st.purchases)) return false;
  if (st.catalog !== undefined && !Array.isArray(st.catalog)) return false;
  // settings: los campos que el provider lee al arrancar (idioma, tema, moneda, tipo de cambio).
  if (!isObjD(s.settings)) return false;
  const set = s.settings;
  if (!isStrD(set.lang) || !isStrD(set.theme) || !isStrD(set.display)) return false;
  if (!isFinD(set.rateE4)) return false;
  // guideNeedsPct / guideWantsPct / guideSavePct (la guía del libro,
  // 1.3.422): si están, son números finitos — la suma y el reparto los
  // juzga guideOf al leer, nunca la puerta (un trío que no suma 100 cae
  // a la clásica al leerse, sin mandar el libro a cuarentena).
  if (set.guideNeedsPct !== undefined && !isFinD(set.guideNeedsPct)) return false;
  if (set.guideWantsPct !== undefined && !isFinD(set.guideWantsPct)) return false;
  if (set.guideSavePct !== undefined && !isFinD(set.guideSavePct)) return false;
  // trashDays (la retención de la Papelera, 2026-12-05): si está, es un
  // número finito — la purga lo lee con desconfianza en papelera.ts.
  if (set.trashDays !== undefined && !isFinD(set.trashDays)) return false;
  // guestCur / guestRate (la invitada, 1.3.344): si están, tienen su forma —
  // la capa que pinta desreferencia guestRate.per sin red al convertir.
  if (set.guestCur !== undefined && !isStrD(set.guestCur)) return false;
  if (set.guestRate !== undefined) {
    if (!isObjD(set.guestRate) || !isFinD(set.guestRate.per) || !isStrD(set.guestRate.asOf) || !isStrD(set.guestRate.source)) return false;
  }
  // resumenDia (Tu día en breve, 1.3.984): si está, tiene su forma —
  // el interruptor y las dos horas como cadenas «HH:MM»; el lector
  // (resumenDiaAjustesDe) además cae a los defectos con desconfianza.
  if (set.resumenDia !== undefined) {
    const r = set.resumenDia as Record<string, unknown>;
    if (!isObjD(r)) return false;
    if (r.on !== undefined && typeof r.on !== "boolean") return false;
    if (r.widget !== undefined && typeof r.widget !== "boolean") return false;
    if (r.ayer !== undefined && typeof r.ayer !== "boolean") return false;
    if (r.hora !== undefined && !isStrD(r.hora)) return false;
    if (r.horaFinde !== undefined && !isStrD(r.horaFinde)) return false;
  }
  // audit e imports: si están, tienen que tener su forma (su ausencia es forma vieja, válida).
  if (s.audit !== undefined && !Array.isArray(s.audit)) return false;
  // restingSpans (el descanso, descanso.ts): si está, es una lista — las entradas se leen con
  // desconfianza en spansOf, así que aquí no se exige más forma y un registro dañado jamás
  // manda el libro entero a cuarentena.
  if (s.restingSpans !== undefined && !Array.isArray(s.restingSpans)) return false;
  // envelopes y envelopeEvents (los sobres, 1.3.948): si están, son
  // listas — las entradas se leen con desconfianza en sobre.ts, así que
  // aquí no se exige más forma y un registro dañado jamás manda el
  // libro entero a cuarentena.
  if (s.envelopes !== undefined && !Array.isArray(s.envelopes)) return false;
  if (s.envelopeEvents !== undefined && !Array.isArray(s.envelopeEvents)) return false;
  // accountSnaps (el saldo declarado de las cuentas, Paso 3 corte
  // SALDOS, 2026-12-22): si está, es un objeto de listas de lecturas —
  // cada lectura con su día como cadena, su saldo como número finito y
  // su moneda como cadena, que son los campos que el lector de saldos
  // desreferencia sin red. Su ausencia es forma vieja, válida.
  if (s.accountSnaps !== undefined) {
    if (!isObjD(s.accountSnaps)) return false;
    for (const lista of Object.values(s.accountSnaps as Record<string, unknown>)) {
      if (!Array.isArray(lista)) return false;
      for (const snap of lista as unknown[]) {
        if (!isObjD(snap) || !isStrD(snap.on) || !isFinD(snap.balanceMinor) || !isStrD(snap.currency)) return false;
      }
    }
  }
  if (s.imports !== undefined) {
    if (!isObjD(s.imports)) return false;
    if (!Array.isArray(s.imports.sources) || !Array.isArray(s.imports.rules) || !isObjD(s.imports.maps)) return false;
  }
  // drafts (la bandeja, Ola 1 de Captura Inteligente): si está, es una lista de
  // borradores con su forma — los campos que la mesa y los totales del bache
  // desreferencian sin red (id, concepto, día, y los estados como listas). Un
  // borrador dañado no manda el libro a cuarentena por más campos: los
  // opcionales se leen con desconfianza en drafts.ts, como el descanso.
  // KIND (cura de la ola 23, G23-4): el kind se juzga como el id — el tipo
  // lo exige desde antes de que los planes existieran (nació «reservado»)
  // y todo productor lo estampa, así que un borrador sin kind no es forma
  // vieja: es daño. Sin este juicio, los lectores de igualdad estricta
  // (draftTotals, la bandeja, la mesa, planRows) lo evaporaban de AMBAS
  // librerías en silencio: el paquete entraba y el borrador no existía.
  if (s.drafts !== undefined) {
    if (!Array.isArray(s.drafts)) return false;
    for (const d of s.drafts as unknown[]) {
      if (!isObjD(d)) return false;
      if (!isStrD(d.id) || !isStrD(d.concept) || !isStrD(d.day)) return false;
      if (d.kind !== "line" && d.kind !== "plan") return false;
      if (!Array.isArray(d.unsure) || !Array.isArray(d.missing)) return false;
      if (d.amountMinor !== undefined && d.amountMinor !== null && !isFinD(d.amountMinor)) return false;
    }
  }
  // trash (la papelera espejo, cosecha): si está, es una lista de entradas
  // con su forma — la línea entera como objeto con id, su mes y su fecha de
  // borrado como texto. El pliegue de la papelera desreferencia esos campos
  // sin red (e.line.id, e.monthKey, e.deletedAt), así que la puerta los
  // exige; el resto de la línea se lee con desconfianza, como el descanso.
  if (s.trash !== undefined) {
    if (!Array.isArray(s.trash)) return false;
    for (const e of s.trash as unknown[]) {
      if (!isObjD(e)) return false;
      if (!isObjD(e.line) || !isStrD(e.line.id)) return false;
      if (!isStrD(e.monthKey) || !isStrD(e.deletedAt)) return false;
    }
  }
  // plans (la lista-plan, 1.3.357): si está, es una lista de registros con
  // su forma — el juicio es de FORMA, no de presencia (cura de la ola 23,
  // G23-4): cada plan es un objeto con id de texto; closedAt, si está, es
  // texto (su AUSENCIA no es daño ni se lee como cerrado: cerrado se lee
  // de una fecha real, y ese juicio vive en los predicados de plan.ts);
  // name/createdAt, si están, son texto; rows, si está, es una lista. Una
  // entrada nula o sin id sí es daño: livePlans la desreferenciaba sin red
  // y tumbaba la bandeja entera al pintarla.
  if (s.plans !== undefined) {
    if (!Array.isArray(s.plans)) return false;
    for (const p of s.plans as unknown[]) {
      if (!isObjD(p)) return false;
      if (!isStrD(p.id)) return false;
      if (p.closedAt !== undefined && !isStrD(p.closedAt)) return false;
      if (p.name !== undefined && !isStrD(p.name)) return false;
      if (p.createdAt !== undefined && !isStrD(p.createdAt)) return false;
      if (p.rows !== undefined && !Array.isArray(p.rows)) return false;
    }
  }
  // wishes (la lista de espera, 5c): la puerta juzga la FORMA ENTERA del
  // deseo — cada campo que waitlist.ts desreferencia sin red (cura de la
  // ola 24, G24-1), y en la DIMENSIÓN en que se desreferencia (cura de
  // la ola 25, G25-3: las fechas como fechas, las horas de espera en el
  // rango de su aritmética — ver el juicio dentro del bucle). La delegación anterior («se leen con desconfianza en
  // waitlist.ts») era más estrecha que las desreferencias reales: un deseo
  // sin closedAt tumbaba la cuenta del año al pintar (closedAt.slice), sin
  // waitHours rompía renewWish (RangeError) y pintaba NaN en el anillo,
  // sin renewals corrompía su contador a NaN y perdía el camino a
  // permanent para siempre — y todo deseo que el filtro wishesOf no
  // reconocía SE EVAPORABA del libro en la primera mutación vecina que
  // reescribía la lista desde el filtro. La clase de evaporación muere
  // aquí, en la puerta: lo que la puerta no reconoce no entra. El juicio
  // sigue la vara de la casa (la familia 9 de la cura 23): los campos que
  // el tipo Wish exige se exigen con su tipo; los opcionales (link, look)
  // se juzgan cuando están. Una entrada que NO es objeto (nula, un número)
  // no porta dato alguno: wishesOf la filtra al leer y ningún lector la
  // desreferencia — se tolera, como el control W5 de Guardián clavó; un
  // OBJETO con forma rota sí es daño, porque los lectores lo desreferencian.
  if (s.wishes !== undefined) {
    if (!Array.isArray(s.wishes)) return false;
    for (const w of s.wishes as unknown[]) {
      if (!isObjD(w)) continue;
      if (!isStrD(w.id) || !isStrD(w.concept) || !isStrD(w.store) || !isStrD(w.currency)) return false;
      if (!isStrD(w.createdAt) || !isStrD(w.dueAt) || !isStrD(w.askedAt) || !isStrD(w.closedAt)) return false;
      // OLA 25 (G25-3): el juicio sube a la DIMENSIÓN de la desreferencia.
      // dueAt y createdAt se leen como FECHAS (isRipe/remainingMs hacen
      // `new Date(w.dueAt).getTime()`; la cuenta del año corta y compara
      // closedAt como fecha): un texto no parseable pasaba como texto y
      // producía NaN pintado y una pregunta que jamás llegaba. closedAt
      // admite su forma viva del deseo que espera — la cadena vacía —
      // o una fecha parseable. Y waitHours se desreferencia como
      // aritmética de fechas que termina en toISOString(): debe caber
      // en el rango de Date (isWaitHoursD), no solo ser finito — 3e9
      // horas es finito y rompía renewWish con RangeError.
      // OLA 26 (G26-2): createdAt, dueAt y closedAt se juzgan como
      // fechas ISO (isIsoDateStrD), la forma que sus lectores cortan y
      // comparan — «Nov 21, 2026» ya no entra, y la cuenta del año no
      // vuelve a perder un deseo por su grafía.
      if (!isIsoDateStrD(w.createdAt) || !isIsoDateStrD(w.dueAt)) return false;
      if (w.closedAt !== "" && !isIsoDateStrD(w.closedAt)) return false;
      if (w.amountMinor !== null && !isFinD(w.amountMinor)) return false;
      if (!isWaitHoursD(w.waitHours) || !isFinD(w.renewals)) return false;
      if (typeof w.permanent !== "boolean") return false;
      if (w.status !== "waiting" && w.status !== "left" && w.status !== "bought") return false;
      if (w.link !== undefined && !isStrD(w.link)) return false;
      if (w.look !== undefined) {
        if (!isObjD(w.look) || !isFinD(w.look.priceMinor) || !isStrD(w.look.currency) || !isStrD(w.look.at) || !isStrD(w.look.forDue)) return false;
      }
    }
  }
  // waitHours (el plazo de la espera): si está, es un número finito.
  if (set.waitHours !== undefined && !isFinD(set.waitHours)) return false;
  // logbook (la Bitácora, 1.3.367): un documento congelado, no dinero —
  // ningún motor lo desreferencia para calcular, así que la puerta juzga
  // solo la forma del contenedor (objeto con sus dos registros como
  // objetos): una foto dañada jamás manda el libro entero a cuarentena,
  // como el descanso. Las entradas se leen con desconfianza en
  // bitacora.ts (logbookOf filtra lo que no reconoce) — y lo que el
  // filtro no reconoce NO SE PINTA, pero TAMPOCO SALE DEL LIBRO.
  // OLA 26 (Familia 9; fallo de Oscar, 2026-11-21 23:41 EST: «No, esa
  // intención no vale. Hay que curarla. ¿Cómo vamos a perder algo en
  // silencio? Eso va en contra de nuestras reglas.»): la redacción
  // anterior de este comentario declaraba diseño la evaporación — las
  // recetas que reescriben el logbook (settleLogbook, markEditionSeen)
  // lo reconstruían DESDE el filtro y toda entrada tolerada-no-
  // reconocida desaparecía del libro persistido en el primer
  // asentamiento vecino (medido por el Guardián, OBS-26-G1). Esa
  // declaración queda rechazada por el fallo: desde esta cura las
  // recetas parten del libro crudo y conservan lo no reconocido
  // intacto y en su sitio, la misma doctrina que la puerta de deseos
  // desde la Cura 24 (G24-1: nada se evapora al reescribir). Tolerar
  // en la puerta y perder al reescribir eran dos doctrinas en guerra;
  // manda la de conservar.
  if (s.logbook !== undefined) {
    if (!isObjD(s.logbook)) return false;
    if (s.logbook.months !== undefined && !isObjD(s.logbook.months)) return false;
    if (s.logbook.editions !== undefined && !isObjD(s.logbook.editions)) return false;
  }
  // askPresets (las preguntas predeterminadas, 1.3.369): si está, es una
  // lista de entradas con id y texto de texto — la caja las pinta sin red
  // en su fila, así que la forma se juzga entera, como los planes. El
  // lector (askPresetsOf) además filtra con desconfianza.
  if (s.askPresets !== undefined) {
    if (!Array.isArray(s.askPresets)) return false;
    for (const p of s.askPresets as unknown[]) {
      if (!isObjD(p)) return false;
      if (!isStrD(p.id) || !isStrD(p.text)) return false;
    }
  }
  // resumenesDia (Tu día en breve, 1.3.984): si está, es la lista de
  // los resúmenes congelados, uno por fecha, cada uno con su fecha,
  // su hora de nacimiento y sus líneas con su procedencia; la forma
  // se juzga entera y el lector filtra con desconfianza.
  if (s.resumenesDia !== undefined) {
    if (!Array.isArray(s.resumenesDia)) return false;
    for (const r of s.resumenesDia as unknown[]) {
      if (!isObjD(r)) return false;
      if (!isStrD(r.fecha) || !isStrD(r.at)) return false;
      if (!Array.isArray(r.lineas)) return false;
      for (const ln of r.lineas as unknown[]) {
        if (!isObjD(ln) || !isStrD(ln.texto) || !isStrD(ln.fechaHecho)) return false;
        if (!Array.isArray(ln.fuente)) return false;
      }
    }
  }
  // askPatterns (los patrones aprendidos del Asesor, 1.3.383): si
  // está, es una lista de patrones palabra → ciudadano con su conteo;
  // la forma se juzga entera, como las predeterminadas, y el lector
  // (askPatternsOf) además filtra con desconfianza. Un patrón con
  // dígitos en la palabra jamás pasa: la cerca de asklearn vive
  // también aquí, en la puerta del libro.
  // OLA 27 (Familia 1): la forma la juzga EL JUEZ ÚNICO de asklearn
  // (aliasShapeOk) — la ley entera del escritor: palabra ya plegada,
  // no vacía, con su largo; ciudadano presente; contadores finitos y
  // no negativos. Esta puerta juzgaba antes con `typeof` y dejaba
  // pasar la palabra vacía (cuyo regex casa en cualquier borde), la
  // palabra sin plegar (zombi que jamás dispara) y el `targetId`
  // vacío que el lector sí rechazaba: las dos puertas discrepan
  // nunca más, porque son la misma ley. La unicidad de la palabra NO
  // se juzga aquí: la resuelve el lector con la ley del escritor (la
  // última corrección manda) — un libro con una palabra repetida no
  // está dañado, y la preservación gana a la cuarentena.
  if (s.askPatterns !== undefined) {
    if (!Array.isArray(s.askPatterns)) return false;
    for (const p of s.askPatterns as unknown[]) {
      if (!aliasShapeOk(p)) return false;
    }
  }
  // askRecord (Tus preguntas, 1.3.923): si está, es la lista de
  // entradas del registro con su forma entera — pregunta y respuesta
  // literales en texto, la clave con su familia, y las cifras con
  // rótulo y monto finito. Una entrada torcida tumba el pack entero,
  // como toda corrupción de campo desde la 1.3.166: el registro es
  // memoria citada, y una memoria torcida no se repara en silencio.
  if (s.askRecord !== undefined) {
    if (!Array.isArray(s.askRecord)) return false;
    for (const e of s.askRecord as unknown[]) {
      if (!isObjD(e)) return false;
      if (!isStrD(e.id) || !isStrD(e.at) || !isStrD(e.day) || !isStrD(e.q) || !isStrD(e.verdict)) return false;
      if (e.note !== null && e.note !== undefined && !isStrD(e.note)) return false;
      if (!isObjD(e.key) || !isStrD((e.key as { family?: unknown }).family) || !Array.isArray((e.key as { source?: unknown }).source)) return false;
      if (!Array.isArray(e.figures)) return false;
      for (const f of e.figures as unknown[]) {
        if (!isObjD(f) || !isStrD((f as { label?: unknown }).label) || !isFinD((f as { minor?: unknown }).minor)) return false;
      }
      if (e.currency !== undefined && e.currency !== null && e.currency !== "NIO" && e.currency !== "USD") return false;
      if (e.pinned !== undefined && typeof e.pinned !== "boolean") return false;
    }
  }
  if (s.askRecordGone !== undefined) {
    if (!Array.isArray(s.askRecordGone)) return false;
    for (const g of s.askRecordGone as unknown[]) {
      if (!isObjD(g) || !isStrD((g as { day?: unknown }).day) || !isFinD((g as { n?: unknown }).n)) return false;
    }
  }
  if (s.askRecordKeepDays !== undefined && !isFinD(s.askRecordKeepDays)) return false;
  if (s.askRecordCleaned !== undefined) {
    if (!isObjD(s.askRecordCleaned) || !isStrD((s.askRecordCleaned as { at?: unknown }).at) || !isFinD((s.askRecordCleaned as { n?: unknown }).n)) return false;
  }
  // noticeRules (las formas silenciadas de la billetera, Ola 8): si
  // está, es una lista de reglas con su llave, su app y su etiqueta —
  // la forma se juzga entera y el lector (noticeRulesOf) además filtra
  // con desconfianza.
  // OLA 28 (Familia 7, G28-6): la forma la juzga EL JUEZ ÚNICO
  // (noticeRuleShapeOk, arriba) — la misma ley que el lector aplica:
  // los cuatro campos en su dimensión, la regla toda vacía fuera y
  // `at` como fecha. Esta puerta juzgaba antes cuatro `typeof` y
  // dejaba vivir en el libro una regla que no era de nadie.
  if (s.noticeRules !== undefined) {
    if (!Array.isArray(s.noticeRules)) return false;
    for (const r of s.noticeRules as unknown[]) {
      if (!noticeRuleShapeOk(r)) return false;
    }
  }
  // tombstones (las lápidas del libro compartido, Pieza C3): si está,
  // es una lista de hechos firmados — id, cuándo, quién — y nada más;
  // la fusión las lee con desconfianza además de esta puerta. OLA 29
  // (Familia 2, G29-1): la puerta juzga con el juez único
  // tombstoneShapeOk — id y firmante no vacíos y la fecha con ida y
  // vuelta; juzgarlas con tres «typeof string» dejaba pasar lápidas
  // con at «basura» que ganaban la unión por orden de texto y lápidas
  // sin firmante que seguían matando líneas.
  if (s.tombstones !== undefined) {
    if (!Array.isArray(s.tombstones)) return false;
    for (const t of s.tombstones as unknown[]) {
      if (!tombstoneShapeOk(t)) return false;
    }
  }
  // funding (el mapa de financiación, Pieza C6): si está, es un mapa
  // categoría → cuenta de persona, y nada más.
  if (s.funding !== undefined) {
    if (!isObjD(s.funding)) return false;
    for (const v of Object.values(s.funding as Record<string, unknown>)) if (!isStrD(v)) return false;
  }
  // passiveRecords (los registros pasivos de las salidas, Pieza C8):
  // si está, es una lista de folios congelados juzgados por su
  // CONTENIDO. OLA 30 (Familia 5, G30-3): la forma la juzga EL JUEZ
  // ÚNICO (passiveRecordShapeOk, arriba) — la misma ley que el lector
  // y el escritor aplican: esta puerta juzgaba el contenedor con
  // cuatro comprobaciones y dejaba vivir dentro lo que la cara luego
  // rompía al desreferenciar.
  if (s.passiveRecords !== undefined) {
    if (!Array.isArray(s.passiveRecords)) return false;
    for (const r of s.passiveRecords as unknown[]) {
      if (!passiveRecordShapeOk(r)) return false;
    }
  }
  return true;
}
