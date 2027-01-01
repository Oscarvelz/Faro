// Diccionario de variantes del Expediente (capa previa, grupo 8 del acta).
// Cada concepto guarda sus formas buenas en español e inglés juntas, en el
// mismo nudo. Debajo de cada forma buena viven sus formas rotas: deslice de
// dedo (vecinas de teclado de cada idioma), sonido, acento que falta, letras
// movidas, comidas o repetidas. La variante apunta a su canónica con menos
// peso que la forma buena. Regla de cerca: la forma exacta de cualquier
// familia gana a la variante de cualquier familia; por eso la resolución
// comprueba primero TODAS las formas exactas y solo después las variantes.

export interface Concepto {
  id: string;
  canonicas: string[];
}

export const CONCEPTOS: Concepto[] = [
  { id: "exportar", canonicas: ["exportar", "exporta", "export", "exportear", "exportame", "exportamelo", "exportarme", "exportalo", "exportala", "exportalos"] },
  { id: "descargar", canonicas: ["descargar", "descarga", "download", "bajar", "baja", "descargame", "imprimir", "imprime", "print"] },
  { id: "compartir", canonicas: ["compartir", "comparte", "share", "compartido"] },
  { id: "enviar", canonicas: ["enviar", "envia", "send", "mandar", "manda", "mandame", "mandamelo", "mandarmelo", "enviame", "enviamelo", "pasar", "pasa", "tirame", "tira", "shoot", "transferir", "transfiere", "remitir", "remita", "remitirme", "remitame"] },
  { id: "dar", canonicas: ["dame", "pasame", "pasamelo", "pasarmelo", "quiero", "necesito", "give", "sirvase"] },
  { id: "guardar", canonicas: ["guardar", "guarda", "guardame", "guardalo"] },
  { id: "archivo", canonicas: ["archivo", "file", "archivos", "files", "fichero", "ficheros"] },
  { id: "documento", canonicas: ["documento", "document", "documents", "doc"] },
  { id: "excel", canonicas: ["excel", "spreadsheet"] },
  { id: "pdf", canonicas: ["pdf"] },
  { id: "registro", canonicas: ["registro", "registros", "record", "records"] },
  { id: "historial", canonicas: ["historial", "history"] },
  { id: "lista", canonicas: ["lista", "list", "lists", "listado"] },
  { id: "copia", canonicas: ["copia", "copy"] },
  { id: "tabla", canonicas: ["tabla", "table", "tables"] },
  { id: "extracto", canonicas: ["extracto", "statement", "statements"] },
  { id: "reporte", canonicas: ["reporte", "report", "reports", "informe"] },
  { id: "analizar", canonicas: ["analizar", "analiza", "analisis", "analyze", "analysis"] },
  { id: "ia", canonicas: ["ia", "chatgpt", "gemini", "gpt"] },
  { id: "computadora", canonicas: ["computadora", "computer", "pc", "ordenador"] },
  { id: "correo", canonicas: ["correo", "email", "mail"] },
  { id: "gastos", canonicas: ["gastos", "gasto", "expenses", "expense"] },
  { id: "deudas", canonicas: ["deudas", "deuda", "debts", "debt"] },
  { id: "ingresos", canonicas: ["ingresos", "ingreso", "income"] },
  { id: "ahorros", canonicas: ["ahorros", "ahorro", "savings"] },
  { id: "cuentas", canonicas: ["cuentas", "cuenta", "accounts", "account", "saldo", "saldos", "balance"] },
  { id: "csv", canonicas: ["csv"] },
  { id: "movimientos", canonicas: ["movimientos", "movimiento", "transactions"] },
  { id: "presupuestos", canonicas: ["presupuestos", "presupuesto", "budgets", "budget", "topes", "tope"] },
  { id: "tarjetas", canonicas: ["tarjetas", "tarjeta", "cards", "card"] },
  { id: "nombres", canonicas: ["nombres", "nombre", "names", "name"] },
  { id: "persona", canonicas: ["persona", "person"] },
  { id: "datos", canonicas: ["datos", "numeros", "data", "numbers"] },
  // Coloquialismos de dinero, de toda Latinoamérica y del mundo
  // hispanohablante y angloparlante. Son materia del oído del Asesor:
  // el diccionario los reconoce, la voz de Faro nunca los usa para hablar.
  { id: "dinero", canonicas: ["dinero", "money", "plata", "lana", "feria", "guita", "pasta", "billete", "billetes", "cuartos", "mangos", "mango", "lucas", "luca", "bucks", "buck", "dough", "cash", "reales"] },
];

export function doblar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zñ0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Vecinas de teclado: filas de los dos teclados (con y sin ñ).
const FILAS = ["qwertyuiop", "asdfghjklñ", "asdfghjkl", "zxcvbnm"];
const VECINAS = new Map<string, Set<string>>();
for (const fila of FILAS) {
  for (let i = 0; i < fila.length; i++) {
    const c = fila[i];
    if (!VECINAS.has(c)) VECINAS.set(c, new Set());
    if (i > 0) VECINAS.get(c)!.add(fila[i - 1]);
    if (i < fila.length - 1) VECINAS.get(c)!.add(fila[i + 1]);
  }
}

// Sustituciones de sonido frecuentes (español e inglés), ya dobladas.
const SONIDO: Record<string, string[]> = {
  v: ["b"], b: ["v"], c: ["s", "z", "x"], s: ["c", "z"], z: ["s", "c"],
  g: ["j"], j: ["g"], x: ["c", "s"], h: [""], y: ["i"], i: ["y"],
};

function variantesDe(palabra: string): Set<string> {
  const out = new Set<string>();
  const w = doblar(palabra);
  out.add(w); // la forma sin acento ya es variante válida de la canónica
  // Una canónica de dos letras o menos no genera variantes: es demasiado
  // corta para romperse sin volverse otra palabra. «ia» generaba «ya»,
  // y cada frase terminada en «ya» puntuaba como si nombrara a una IA.
  // Lo destapó la ola de usuarios (el apurado dice «ya» en cada frase).
  if (w.length <= 2) return out;
  for (let i = 0; i < w.length; i++) {
    const c = w[i];
    for (const v of VECINAS.get(c) ?? []) out.add(w.slice(0, i) + v + w.slice(i + 1)); // deslice
    for (const v of SONIDO[c] ?? []) out.add(w.slice(0, i) + v + w.slice(i + 1)); // sonido
    // En palabras cortas (4 o menos), la letra comida o repetida produce
    // fragmentos, no errores reales: «oc» de «doc», «ame» de «dame».
    // Segunda desconfianza: esas variantes no se generan.
    if (w.length > 4) {
      out.add(w.slice(0, i) + w.slice(i + 1)); // letra comida
      out.add(w.slice(0, i) + c + w.slice(i)); // letra repetida
    }
    if (i + 1 < w.length) out.add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); // movidas
  }
  return out;
}

// Índice: forma exacta -> concepto; variante -> concepto.
const EXACTAS = new Map<string, string>();
const VARIANTES = new Map<string, string>();
for (const con of CONCEPTOS) {
  for (const can of con.canonicas) EXACTAS.set(doblar(can), con.id);
}
const DISPUTADAS = new Set<string>();
for (const con of CONCEPTOS) {
  for (const can of con.canonicas) {
    for (const v of variantesDe(can)) {
      // Una variante que es la forma exacta de otro concepto NO se registra:
      // la exacta manda y la variante jamás la roba.
      if (EXACTAS.has(v) && EXACTAS.get(v) !== con.id) continue;
      if (VARIANTES.has(v) && VARIANTES.get(v) !== con.id) DISPUTADAS.add(v);
      if (!VARIANTES.has(v)) VARIANTES.set(v, con.id);
    }
  }
}

// Auditoría del diccionario (segunda desconfianza): qué formas canónicas
// comparten dos conceptos, y qué variantes quedaron disputadas entre
// conceptos. Las disputadas resuelven a favor del primer concepto que las
// generó; el dato queda visible para revisarlas a mano, no escondido.
export function auditarDiccionario(): { canonicasCompartidas: string[]; variantesDisputadas: string[] } {
  const porForma = new Map<string, Set<string>>();
  for (const con of CONCEPTOS) {
    for (const can of con.canonicas) {
      const f = doblar(can);
      if (!porForma.has(f)) porForma.set(f, new Set());
      porForma.get(f)!.add(con.id);
    }
  }
  const compartidas = [...porForma.entries()].filter(([, s]) => s.size > 1).map(([f]) => f);
  return { canonicasCompartidas: compartidas, variantesDisputadas: [...DISPUTADAS].sort() };
}

export interface Resolucion {
  concepto: string;
  via: "exacta" | "variante";
}

// Palabras de verdad que una variante podría robar: «gatos» es la forma de
// letra comida de «gastos» y también es un animal. La lista es corta a
// propósito y crece solo con colisiones reales encontradas en las sondas;
// al integrar se contrasta contra el vocabulario completo de la casa.
// «dos» es el número dos y también la variante de sonido de «doc» (la c
// suena s): con esa forma falsa (documento, peso 3) y «necesito», que es
// canónica de dar, la construcción de dar del mapa de entrega mandaba la
// pregunta a la tarjeta: «necesito saber cuánto debo entre las dos
// tarjetas» nunca llegaba al banco. Lo destapó el libro adversario de
// moneda de Claude (los dos desvíos de la familia A2, 2026-12-31).
const EXCLUIDAS = new Set(["gatos", "gato", "casa", "caza", "peso", "peca", "ya", "is", "ja", "dos"]);

export function resolverPalabra(token: string): Resolucion | null {
  const t = doblar(token);
  if (!t || t.includes(" ")) return null;
  const exacta = EXACTAS.get(t);
  if (exacta) return { concepto: exacta, via: "exacta" };
  if (EXCLUIDAS.has(t)) return null; // palabra de verdad: jamás variante
  const variante = VARIANTES.get(t);
  if (variante) return { concepto: variante, via: "variante" };
  return null;
}
