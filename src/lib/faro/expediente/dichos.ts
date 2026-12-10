// Diccionario de frases y dichos populares (capa previa, junto al
// diccionario de palabras pero separado de él, por orden de Oscar).
// Una frase hecha no significa lo que sus palabras dicen por separado:
// su sentido es de la frase entera, admite la persona y el tiempo movidos,
// y trae una trampa propia: sus palabras sueltas no deben puntuar en el
// mapa. Por eso esta capa corre ANTES que el mapa de palabras y enmascara
// el tramo que consume. Cada dicho apunta a la familia o al estado que
// declara, no a las familias de sus palabras.

export interface Dicho {
  id: string;
  familia: string; // lo que la frase declara, en lenguaje de la casa
  patrones: RegExp[]; // sobre la frase ya doblada (sin acentos)
}

export const DICHOS: Dicho[] = [
  {
    id: "pelado",
    familia: "estado-saldo-bajo",
    patrones: [
      /\bestoy pelado\b/, /\bestoy en cero\b/, /\bestoy quebrado\b/,
      /\bno tengo ni un peso\b/, /\bno tengo ni uno\b/, /\bestoy sin un peso\b/,
      /\bim broke\b/,
    ],
  },
  {
    id: "no-alcanza",
    familia: "alcance",
    patrones: [
      /\bno me alcanza\b/, /\bno llego a fin de mes\b/, /\bvivo al dia\b/,
      /\bvivo de cheque en cheque\b/, /\bliving paycheck to paycheck\b/,
      /\bpaycheck to paycheck\b/,
    ],
  },
  {
    id: "hacer-rendir",
    familia: "alcance",
    patrones: [
      /\bhacer rendir\b/, /\bestirar el dinero\b/, /\bestirar la plata\b/,
      /\bestirar el sueldo\b/, /\bmake ends meet\b/,
    ],
  },
  {
    id: "deuda-pesada",
    familia: "carga-de-deuda",
    patrones: [
      /\bme esta comiendo la deuda\b/, /\bme estan comiendo las deudas\b/,
      /\bestoy hasta el cuello\b/, /\bdrowning in debt\b/,
      /\bin over my head\b/, /\bno puedo con las deudas\b/,
    ],
  },
  {
    id: "apretar-cinturon",
    familia: "ajuste-de-gasto",
    patrones: [/\bapretarse el cinturon\b/, /\bapretarme el cinturon\b/, /\btighten my belt\b/, /\btighten the belt\b/],
  },
  {
    id: "cuesta-un-ojo",
    familia: "precio-alto",
    patrones: [/\bcosto un ojo de la cara\b/, /\bcuesta un ojo de la cara\b/, /\bcost an arm and a leg\b/],
  },
  {
    id: "tirar-la-casa",
    familia: "gasto-grande",
    // Trampa mayor del diccionario de palabras: «tirar» aquí no entrega nada.
    patrones: [/\btirar la casa por la ventana\b/, /\btire la casa por la ventana\b/],
  },
  {
    id: "en-rojo",
    familia: "estado-saldo-negativo",
    patrones: [/\bestoy en rojo\b/, /\bin the red\b/, /\bquede en rojo\b/],
  },
  {
    id: "corto",
    familia: "estado-saldo-bajo",
    // «Ando corto» y «estoy corto» declaran lo mismo que «pelado». La
    // guarda es el verbo de estado: «un corto» eléctrico no entra aquí.
    patrones: [/\bando corto\b/, /\bestoy corto\b/, /\bandamos cortos\b/, /\bi am short\b/],
  },
  {
    id: "ahogado",
    familia: "carga-de-deuda",
    // «Estoy ahogado» con o sin «en deudas». La guarda es el verbo de
    // estado; ahogarse en otro sitio no declara una deuda.
    patrones: [/\bestoy ahogado\b/, /\bando ahogado\b/, /\bme siento ahogado\b/],
  },
];

export interface DichoDetectado {
  id: string;
  familia: string;
  desde: number;
  hasta: number;
}

// Detecta los dichos presentes y devuelve sus tramos, para enmascararlos
// antes de que el mapa de palabras puntúe. Gana el tramo más largo.
export function detectarDichos(fraseDoblada: string): DichoDetectado[] {
  const hallados: DichoDetectado[] = [];
  for (const d of DICHOS) {
    for (const p of d.patrones) {
      const m = fraseDoblada.match(p);
      if (m && m.index !== undefined) {
        hallados.push({ id: d.id, familia: d.familia, desde: m.index, hasta: m.index + m[0].length });
      }
    }
  }
  // Si dos tramos se cruzan, se queda el más largo.
  hallados.sort((a, b) => (b.hasta - b.desde) - (a.hasta - a.desde));
  const elegidos: DichoDetectado[] = [];
  for (const h of hallados) {
    if (!elegidos.some((e) => h.desde < e.hasta && e.desde < h.hasta)) elegidos.push(h);
  }
  return elegidos.sort((a, b) => a.desde - b.desde);
}

// Sustituye los tramos de los dichos por espacios: sus palabras ya no
// puntúan en ningún mapa de palabras.
export function enmascararDichos(fraseDoblada: string, dichos: DichoDetectado[]): string {
  let out = fraseDoblada;
  for (const d of [...dichos].sort((a, b) => b.desde - a.desde)) {
    out = out.slice(0, d.desde) + " ".repeat(d.hasta - d.desde) + out.slice(d.hasta);
  }
  return out.replace(/\s+/g, " ").trim();
}
