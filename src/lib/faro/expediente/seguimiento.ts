// Seguimientos sobre la tarjeta viva (grupo 5 del acta).
// Con una tarjeta de expediente viva en la conversación, un seguimiento
// tiene dos dueños posibles: el expediente (si habla de alcance: período,
// concepto, exclusión, forma) o el Asesor (si pide una cifra). Sin tarjeta
// viva, todo seguimiento es del Asesor, como siempre.

import { doblar, resolverPalabra } from "./diccionario.ts";
import { detectarAlcance } from "./mapa-entrega.ts";

export interface TarjetaViva {
  territorios: string[];
  periodo: string | null;
  forma: string | null;
}

export interface Ajuste {
  tipo: "periodo" | "forma" | "exclusion" | "solo" | "nuevo-territorio";
  detalle: string;
}

export interface AnalisisSeguimiento {
  destino: "expediente" | "asesor";
  ajuste: Ajuste | null;
}

export function analizarSeguimiento(frase: string, tarjeta: TarjetaViva | null): AnalisisSeguimiento {
  const f = doblar(frase);
  if (!tarjeta) return { destino: "asesor", ajuste: null };

  // Una orden de entrega completa y nueva no ajusta esta tarjeta:
  // abre la suya. Se reconoce por su verbo fuerte.
  if (/\b(exporta|exportar|descarga|descargar|compart|esporta)\b/.test(f)) {
    const terr: string[] = [];
    for (const t of f.split(" ")) {
      const r = resolverPalabra(t);
      if (r && ["gastos", "deudas", "ingresos", "ahorros", "cuentas", "movimientos", "presupuestos", "tarjetas"].includes(r.concepto)) terr.push(r.concepto);
    }
    return { destino: "expediente", ajuste: { tipo: "nuevo-territorio", detalle: terr.join(",") } };
  }

  // Si pide una cifra, contesta el Asesor contra el libro vivo.
  if (/^(cuanto|cuanta|cuantos|cuantas)\b/.test(f)) return { destino: "asesor", ajuste: null };

  const alcance = detectarAlcance(f, tarjeta.territorios);
  // La exclusión exige que lo excluido exista: una palabra que resuelve
  // a un concepto, o un nombre con su artículo («sin los intereses»).
  // «Sin nada» no excluye nada: no es un ajuste. Ola de desconfianza 16.
  const excl = f.match(/\bsin\s+(la\s+|el\s+|los\s+|las\s+|mis\s+)?([a-zñ]+)/);
  if (excl) {
    const r = resolverPalabra(excl[2]);
    if (r) return { destino: "expediente", ajuste: { tipo: "exclusion", detalle: r.concepto } };
    if (excl[1]) return { destino: "expediente", ajuste: { tipo: "exclusion", detalle: excl[2] } };
  }
  if (alcance.solo) return { destino: "expediente", ajuste: { tipo: "solo", detalle: alcance.solo } };
  if (alcance.periodo && alcance.periodo !== tarjeta.periodo) {
    return { destino: "expediente", ajuste: { tipo: "periodo", detalle: alcance.periodo } };
  }
  // «¿Y sin el PDF?» no pide el PDF: lo quita. La exclusión de forma se
  // lee antes que el ajuste de forma. Segunda desconfianza.
  const sinForma = f.match(/\bsin\s+(?:el\s+|la\s+)?(excel|pdf|archivo|documento|tabla)\b/);
  if (sinForma) return { destino: "expediente", ajuste: { tipo: "exclusion", detalle: sinForma[1] } };
  const formaM = f.match(/\b(excel|pdf|archivo|documento|tabla)\b/);
  if (formaM) return { destino: "expediente", ajuste: { tipo: "forma", detalle: formaM[1] } };
  const esFragmento = /^y\b/.test(f) || /^mejor\b/.test(f) || /^en cambio\b/.test(f);
  if (esFragmento) {
    // Fragmento anafórico sin eje reconocible: no se adivina; el Asesor
    // pregunta, que es su tercera salida legítima.
    return { destino: "asesor", ajuste: null };
  }
  return { destino: "asesor", ajuste: null };
}
