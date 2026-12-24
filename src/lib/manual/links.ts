/**
 * Faro manual — link map.
 *
 * [[Term]] in any topic text becomes a tappable link. A term points at a TOPIC; the topic's own
 * `go` ({screen, anchor, fold, lens}) says where that is. So a place is described once, in topics.ts,
 * and both "Ir allí" and every [[Term]] that names it land on the same element.
 *
 * Both languages map to the same topic. Matching is exact (case-sensitive), longest first.
 */
import { findTopic, type Go } from "./topics";

export const LINKS: Record<string, string> = {
  // Screens
  Central: "central", Desk: "central",
  Libros: "libros", Books: "libros",
  Estudio: "estudio", Study: "estudio",
  Remesas: "remesas", Remittances: "remesas",
  "Enviar a": "cambio-enviar", "Send to": "cambio-enviar",
  "Remesas por persona": "remesas-personas", "Remittances by person": "remesas-personas",
  Asesor: "asesor", Advisor: "asesor",
  Bandeja: "captura-mesa", Tray: "captura-mesa",
  "Escribir como pienso": "captura-texto", "Write it as I think it": "captura-texto",
  "Pegar una lista": "captura-lista", "Paste a list": "captura-lista",
  "Lista-plan": "lista-plan", "Plan list": "lista-plan",
  "Lista de espera": "lista-espera", "Waiting list": "lista-espera",
  "Bitácora": "bitacora", Logbook: "bitacora",
  "Tu año en Faro": "bitacora", "Your year in Faro": "bitacora",
  "Novedades": "novedades", "What's new": "novedades",
  Avisos: "ventana-avisos", Notices: "ventana-avisos",
  "Registro de la persona": "registro-persona", "Your record": "registro-persona",
  "Acerca de": "novedades", "About": "novedades",
  Widget: "widget-android",
  Ingresos: "ingresos", Income: "ingresos",
  Cuotas: "cuotas", Plans: "cuotas",
  "Libros → Me deben": "deudas", "Books → Owed to me": "deudas",
  "Plan de pago": "plan-pago", "Payoff plan": "plan-pago",
  "Tarjetas de crédito": "tarjetas", "Credit cards": "tarjetas",
  "Preguntar al Asesor": "preguntar-asesor", "Ask the Advisor": "preguntar-asesor",
  "Contarle al Asesor": "asesor-relato", "Telling the Advisor": "asesor-relato",
  "Preguntas a la mano": "preguntas-a-la-mano", "Questions at hand": "preguntas-a-la-mano",
  "Fecha de pago": "tc-fecha", "Due date": "tc-fecha",
  "Actualizar con una captura": "tarjetas-captura", "Update with a screenshot": "tarjetas-captura",
  "Recompensas de tarjetas": "recompensas-tarjetas", "Card rewards": "recompensas-tarjetas",
  Canjear: "recompensas-tarjetas", Redeem: "recompensas-tarjetas",
  "De dónde viene tu dinero": "estudio-ganancias", "Where your money comes from": "estudio-ganancias",
  "Balance neto": "balance-neto", "Net balance": "balance-neto",
  "Mesa de cambio": "mesa-cambio", "Exchange desk": "mesa-cambio",
  Calendario: "calendario", Calendar: "calendario",
  Vista: "vista", View: "vista",
  // Central
  Pagos: "pagos", Payments: "pagos",
  "Semáforo de deuda": "semaforo", "Debt signal": "semaforo",
  "Oportunidad de mejora": "oportunidad", "Room to improve": "oportunidad",
  "Traer recurrentes": "traer-recurrentes", "Bring recurring items": "traer-recurrentes",
  Queda: "queda", Left: "queda",
  "El presupuesto de una categoría": "presupuestos", "A category's budget": "presupuestos",
  "Los sobres": "sobres", Envelopes: "sobres", // 1.3.948 — el sobre y su distinción del tope se enlazan entre temas
  "La estimación sencilla": "presupuestos", "The simple estimate": "presupuestos", // 1.3.1042 — el tema se llama por su título desde la ola de Planes (1.3.1040); presupuesto-fila y sobres lo enlazan por ese nombre
  "Tipos y clases: el plan de una categoría": "sobres", "Types and classes: a category's plan": "sobres", // 1.3.969 — el tema se llama por su escalera desde la integración del paquete de diseño
  "Si apartas": "si-apartas", "If you set aside": "si-apartas",
  "Dónde vive tu ahorro": "donde-vive", "Where your savings live": "donde-vive",
  Esencial: "modos", Essential: "modos",
  Ritmo: "modos", Rhythm: "modos",
  Completo: "modos", Complete: "modos",
  "Puedes gastar hoy": "puedes-gastar-hoy", "What you can spend today": "puedes-gastar-hoy",
  Cuentas: "cuentas", Accounts: "cuentas",
  "Herramientas del libro": "libro-herramientas", "Book tools": "libro-herramientas",
  "Moneda de vista": "moneda-vista", "View currency": "moneda-vista",
  "Punto de sincronización": "sync", "Sync dot": "sync",
  Deshacer: "deshacer", Undo: "deshacer",
  "Importar movimientos": "importar", "Import transactions": "importar",
  "Bancos y recompensas": "bancos", "Banks and rewards": "bancos",
  "Cuotas en el tiempo": "debo-tiempo", "Dues over time": "debo-tiempo",
  "Tus tarjetas y cuentas": "imp-tarjetas", "Your cards and accounts": "imp-tarjetas",
  "Reglas de comercios": "imp-reglas", "Merchant rules": "imp-reglas",
  // Books
  "Intacto, usado y queda": "bote", "Untouched, used and left": "bote",
  "Reportar lo usado": "reportar-usado", "Report what you used": "reportar-usado",
  Tiendas: "tiendas", Stores: "tiendas",
  "Categorías de compra": "categorias-compra", "Purchase categories": "categorias-compra",
  "Ícono y color": "icono-color", "Icon and colour": "icono-color",
  "Botón de paleta": "icono-color", "Palette button": "icono-color",
  "Color personalizado": "color-propio", "Custom colour": "color-propio",
  "Editor de líneas": "editor", "Line editor": "editor",
  "Escanear": "escanear", "Scan": "escanear",
  "Agregar de la lista": "f-lista", "Add from the list": "f-lista",
  "Biblioteca de íconos": "f-icono-cuota", "Icon library": "f-icono-cuota",
  "Otra frecuencia": "frecuencia-otra", "Other frequency": "frecuencia-otra",
  "Marca de la cuota": "f-icono-cuota", "Payment brand": "f-icono-cuota",
  Recurrente: "f-recurrente", Recurring: "f-recurrente",
  "Saldo que aún debes": "f-saldo-deuda", "Balance still owed": "f-saldo-deuda",
  "Fórmula en el monto": "formula-monto", "Formula in the amount": "formula-monto",
  // Savings
  Ahorros: "ahorros-todas", Savings: "ahorros-todas",
  "Apartado del mes": "apartado-mes", "Set aside this month": "apartado-mes",
  Meta: "meta", Goal: "meta",
  Retiro: "retiro", Retirement: "retiro",
  Emergencia: "emergencia", Emergency: "emergencia",
  // Study
  "El año": "estudio-ano", "The year": "estudio-ano",
  "Cinco chequeos": "pilares", "Five checks": "pilares",
  "Próximos pagos": "proximos-pagos", "Payments ahead": "proximos-pagos",
  "Ahorro y colchón": "colchon", "Savings and cushion": "colchon",
  "Colchón real": "kn-cushion", "Real cushion": "kn-cushion",
  // Exchange desk
  "Tasa de cambio": "tasa", "Exchange rate": "tasa",
  Calculadora: "calculadora", Calculator: "calculadora",
  Guardados: "guardados", Saved: "guardados",
  // Settings
  Tema: "temas", Theme: "temas",
  Estructura: "estructura", Structure: "estructura",
  Plantillas: "plantillas", Templates: "plantillas",
  "Categorías y subconceptos": "arbol", "Categories and subcategories": "arbol",
  "Tiendas y servicios": "catalogo", "Stores and services": "catalogo",
  "Compartir con Faro": "compartir", "Sharing with Faro": "compartir",
  "Cómo te nombra Faro": "nombre", "How Faro names you": "nombre",
  "El libro compartido": "libro-compartido", "The shared book": "libro-compartido",
  "La vista previa": "compartir-previa", "The preview": "compartir-previa",
  "Pagos que se acercan y pago automático": "avisos-pagos", "Upcoming payments and autopay": "avisos-pagos",
  "Seguro de vida": "seguro-vida", "Life insurance": "seguro-vida",
  Reglas: "reglas", Rules: "reglas",
  "Meta de ahorro": "meta-ahorro", "Savings goal": "meta-ahorro",
  "Meses de colchón": "meses-colchon", "Months of cushion": "meses-colchon",
  "Atajos de Central": "atajos-mas-menos", "Central shortcuts": "atajos-mas-menos",
  "Copias de seguridad": "copias", Backups: "copias",
  "Manual de uso": "manual", "User manual": "manual",
  // Estudio + Asesor gestures and wide layout
  "Zoom con dos dedos": "zoom-dedos", "Two-finger zoom": "zoom-dedos",
  "Asesor en pantalla grande": "asesor-ancho", "Advisor on a big screen": "asesor-ancho",
  Ajustes: "ajustes", Settings: "ajustes",
  // 1.3.94: proper names of screens, books, sides and buttons (dotted links in bubbles and the manual)
  Fijos: "fijos", Fixed: "fijos",
  Variables: "variables", Variable: "variables",
  Compras: "compras", Shopping: "compras",
  Subscriptions: "cuotas",
  "Me deben": "deudas", "Owed to me": "deudas",
  Debo: "debo", "I owe": "debo",
  "Préstamos": "prestamos", Loans: "prestamos",
  Abonar: "bono", Payment: "bono",
  Cobros: "cobros", Collections: "cobros",
  Cambio: "mesa-cambio", Exchange: "mesa-cambio",
  Tengo: "tengo", Have: "tengo",
  "Gastaré": "gastare", Spending: "gastare",
  Usado: "usado", Used: "usado",
  Tasa: "tasa-rapida", Rate: "tasa-rapida",
};

/**
 * Where a name goes when that differs from its topic's own `go` (the topic explains the Central shortcut, the name
 * means the place in Libros). The topic id still names the (?) the landing glows when no anchor is on screen.
 */
export const LINK_GO: Record<string, Go> = {
  Debo: { screen: "vault-owe", anchor: "debt-scale", where: ["Libros → Debo", "Books → I owe"] },
  "I owe": { screen: "vault-owe", anchor: "debt-scale", where: ["Libros → Debo", "Books → I owe"] },
  "Préstamos": { screen: "vault-owe", fold: "debt-loans", anchor: "debt-loans", where: ["Libros → Debo → Préstamos", "Books → I owe → Loans"] },
  Loans: { screen: "vault-owe", fold: "debt-loans", anchor: "debt-loans", where: ["Libros → Debo → Préstamos", "Books → I owe → Loans"] },
  Abonar: { screen: "vault-owed", anchor: "debt-owed", where: ["Libros → Me deben", "Books → Owed to me"] },
  Payment: { screen: "vault-owed", anchor: "debt-owed", where: ["Libros → Me deben", "Books → Owed to me"] },
};

/**
 * Feature names that are NOT written as [[links]] but should read as names. Since 1.3.209 they carry
 * the same dotted underline as a link (Brizna's `.name-ref` values, in manual.css `.faro-name`): the
 * name reads apart from its sentence — the pause Oscar asked for — without navigating anywhere.
 * Matched as whole words in bubble and manual text. Every entry must name something that exists
 * (a [[link]] term, a topic title, or a label in the app's strings): nombres.test.ts proves it.
 */
export const NAME_TERMS: string[] = [
  "Tengo", "Gastaré", "Usado", "Tasa", "Cobros", "Me deben", "Debo", "Archivo", "Acumulado", "Promedio",
  "Este periodo", "Desplegar", "Ir allí", "Más en el manual", "Poner en el campo", "Aplicar al plan", "Copiar plan",
  "Guardar copia ahora", "Restaurar", "Entendido", "Fijos", "Variables", "Compras",
  // Folios (2026-11-13): los nombres de los dos cuartos leen como nombres en la prosa.
  "Folios", "Historial",
  // Las fijas del widget (1.3.260): los nombres de sus controles leen como nombres.
  "Fijar en el widget", "Fijada en el widget", "Desfijar", "Fijadas",
  "Have", "Spending", "Used", "Rate", "Collections", "Owed to me", "I owe", "Payment", "Archive", "Accumulated",
  "Average", "This period", "Unfold", "Go there", "More in the manual", "Put in the field", "Apply to the plan", "Copy plan",
  "Save a copy now", "Restore", "Got it", "Fixed", "Variable", "Shopping",
  "History",
  "Pin to the widget", "Pinned to the widget", "Unpin", "Pinned",
];

const TERMS_LONGEST_FIRST = Object.keys(LINKS).sort((a, b) => b.length - a.length);
export function linkTerms(): readonly string[] {
  return TERMS_LONGEST_FIRST;
}

/** Where a [[Term]] goes: its own place (LINK_GO) or the `go` of the topic it names. */
export function linkDest(term: string): { topic: string; go: Go } | null {
  const id = LINKS[term];
  const topic = id ? findTopic(id) : null;
  const go = LINK_GO[term] ?? topic?.go;
  return topic && go ? { topic: topic.id, go } : null;
}

/**
 * Anchor registry: every data-anchor the topics point at, and where Phase 2 adds it.
 * (Documentation + test fixture: the playwright test asserts each one exists on its screen.)
 */
export const ANCHORS: Record<string, { screen: string; where: string }> = {
  "top-brand": { screen: "any", where: "shell.tsx .brand-mini (top-row)" },
  "top-sync": { screen: "any", where: "shell.tsx i.sync-dot" },
  "top-undo": { screen: "any", where: "shell.tsx .hist-nav" },
  "top-export": { screen: "any", where: "export-panel.tsx trigger button" },
  "top-theme": { screen: "any", where: "shell.tsx first .theme-toggle (sun/moon)" },
  "top-view": { screen: "any", where: "shell.tsx .view-anchor" },
  "top-search": { screen: "any", where: "shell.tsx .search-anchor" },
  "top-cal": { screen: "any", where: "shell.tsx .cal-anchor (calendar, inside .desk-grid)" },
  "top-coin": { screen: "any", where: "shell.tsx .currency-bubble" },
  "top-gear": { screen: "any", where: "shell.tsx .phone-gear" },
  "nav-dock": { screen: "any", where: "shell.tsx DockNav <nav.dock> (phone) / .rail (wide)" },
  "nav-folios": { screen: "historial", where: "shell.tsx DockNav Folios citizen (phone) / .rail button (wide)" },
  "hist-totals": { screen: "historial", where: "historial.tsx .hist-totals (the filtered view's totals)" },
  "desk-left": { screen: "desk", where: "screens.tsx .desk-bar > span:nth-child(1)" },
  "desk-used": { screen: "desk", where: "screens.tsx .desk-bar > span:nth-child(2)" },
  "desk-rate": { screen: "desk", where: "screens.tsx .desk-bar > button" },
  "lens-have": { screen: "desk", where: "screens.tsx .lens.is-have (reuse data-lens)" },
  "lens-spend": { screen: "desk", where: "screens.tsx .lens.is-spend" },
  "lens-debt": { screen: "desk", where: "screens.tsx .lens.is-debt" },
  "desk-plus": { screen: "desk", where: "screens.tsx .lens-corner.is-plus" },
  "desk-minus": { screen: "desk", where: "screens.tsx .lens-corner.is-minus" },
  "desk-semaforo": { screen: "desk", where: "screens.tsx .debt-lamp" },
  "desk-opportunity": { screen: "desk", where: "screens.tsx p.desk-kicker" },
  "desk-list": { screen: "desk", where: "screens.tsx section.card.span-all" },
  "desk-start": { screen: "desk", where: "screens.tsx row with desk.first / desk.copy" },
  "desk-save": { screen: "desk", where: "screens.tsx section.save-band" },
  "desk-pockets": { screen: "desk", where: "screens.tsx .save-segs" },
  "desk-accounts": { screen: "desk", where: "screens.tsx button.bank-tap" },
  "desk-aside": { screen: "desk", where: "screens.tsx block with vault.aside" },
  lever: { screen: "desk|vault", where: "screens.tsx VaultLever root (+ faro-open listener)" },
  cobros: { screen: "cobros", where: "screens.tsx Cobros root section" },
  "cobros-in": { screen: "cobros", where: "screens.tsx Cobros side=in .cobro-swap" },
  "cobros-file": { screen: "cobros", where: "screens.tsx Cobros .cobro-file-head (in)" },
  "cobros-out": { screen: "cobros", where: "screens.tsx DueOwe .cobro-swap" },
  "cobros-out-file": { screen: "cobros", where: "screens.tsx DueOwe .cobro-file-head" },
  "books-tabs": { screen: "books", where: "shell.tsx .seg (Libros tabs)" },
  "book-card": { screen: "books", where: "screens.tsx LinesBlock section.card" },
  "book-filter": { screen: "books", where: "screens.tsx .filter-btn" },
  "book-add": { screen: "books", where: "screens.tsx .plus-mark" },
  "book-span": { screen: "books", where: "screens.tsx SpanCut .span-cut (+ faro-open listener)" },
  "book-pot": { screen: "books", where: "screens.tsx PotReport .pot" },
  "shops-gear": { screen: "shops", where: "screens.tsx .shop-gear (+ faro-open opens it)" },
  "vault-tabs": { screen: "vault", where: "shell.tsx .vault-bar" },
  "debt-scale": { screen: "books", where: "debts.tsx DebtScale .debt-scale (Libros middle row)" },
  "debt-net": { screen: "vault", where: "debts.tsx NetLine" },
  "debt-chart": { screen: "vault", where: "debts.tsx DebtChart" },
  "debt-plan": { screen: "vault", where: "debts.tsx PayoffPlan (faro-open debt-plan picks Préstamos)" },
  "debt-loans": { screen: "vault", where: "debts.tsx OweBook Préstamos tab" },
  "debt-dues": { screen: "vault", where: "debts.tsx OweBook Cuotas tab" },
  "debt-cards": { screen: "vault", where: "cards.tsx CardsGroup (Libros → Debo → Préstamos → Tarjetas)" },
  "cobros-cards": { screen: "cobros", where: "cards.tsx CardsGroup in Central → Pagos → Debo → Préstamos" },
  "debt-owed": { screen: "vault", where: "debts.tsx OwedSide (libros)" },
  "cobros-see-all": { screen: "cobros", where: "debts.tsx SeeAll button" },
  "vault-sort": { screen: "vault", where: "screens.tsx button.vault-lamp" },
  "stats-tools": { screen: "stats", where: "charts.tsx StatFoldProvider top tools row" },
  "kn-*": { screen: "stats", where: "study2.tsx KeyNumbers row per insight id (data-anchor=`kn-${id}`)" },
  "pulse|health|pace|agenda|waffle|where|sankey|rule|plan|movers|time|cushion|owed|numeros": {
    screen: "stats",
    where: "charts.tsx StatFold root: data-anchor={id} data-fold={id}",
  },
  coach: { screen: "advice", where: "panorama.tsx CoachHero section.coach" },
  "coach-steps": { screen: "advice", where: "panorama.tsx ol.coach-steps" },
  "coach-pillars": { screen: "advice", where: "panorama.tsx .coach .pano-pillars" },
  "coach-words": { screen: "advice", where: "panorama.tsx button.coach-words (+ faro-open)" },
  "advice-unfold": { screen: "advice", where: "screens.tsx label.unfold-all" },
  "advice-tower": { screen: "advice", where: "screens.tsx section.advice-hero-2" },
  "advice-tiles": { screen: "advice", where: "screens.tsx .a2-tiles" },
  "advice-findings": { screen: "advice", where: "screens.tsx first finding card" },
  "advice-short": { screen: "advice", where: "screens.tsx article.advice-card.is-short (+ faro-open)" },
  "advice-medium": { screen: "advice", where: "screens.tsx article.advice-card.is-medium (+ faro-open)" },
  "advice-long": { screen: "advice", where: "screens.tsx article.advice-card.is-long (+ faro-open)" },
  "advice-plan": { screen: "advice", where: "screens.tsx section.advice-card.is-start (+ faro-open 'plan')" },
  "advice-sim": { screen: "advice", where: "screens.tsx .advice-sim" },
  "advice-rules": { screen: "advice", where: "advisor2.tsx RulesCard article.advice-card.is-rules (+ faro-open 'rules'); only when a rule has something to say" },
  "tools-rate": { screen: "tools", where: "instruments.tsx section.rate-plate (+ faro-open)" },
  "tools-convert": { screen: "tools", where: "instruments.tsx converter card" },
  "tools-calc": { screen: "tools", where: "instruments.tsx .calc-launch" },
  "tools-slips": { screen: "tools", where: "instruments.tsx slips card" },
  "aj-manual": { screen: "settings", where: "screens.tsx Settings new row 'Manual de uso'" },
  "aj-lang|aj-theme|aj-structure|aj-keys|aj-gestures|aj-backup|aj-account": {
    screen: "settings",
    where: "screens.tsx Settings <Fold id=…> section.card (lang, theme, structure, rate, keys, gestures, backup, account)",
  },
  "aj-tree": { screen: "settings", where: "screens.tsx StructureTree root" },
  "aj-catalog": { screen: "settings", where: "screens.tsx CatalogEditor root" },
  "aj-rules|aj-goal|aj-green|aj-yellow|aj-months|aj-nature|aj-rate": { screen: "settings", where: "screens.tsx Fold 'rate' and each label" },
  "aj-activity": { screen: "settings", where: "screens.tsx h2 Actividad" },
  "aj-lock": { screen: "settings", where: "gates.tsx UserButton lock block" },
  "aj-android": { screen: "settings", where: "screens.tsx Settings row 'Instalar app Android' (Android browsers only, never inside the app)" },
};
