// Módulo de derivadas del libro de Faro (tajada 1: formas D1, D2, D3; tajada 2: D4 proyección, D5 meta).
// Computa ritmos, partes de un total y diferencias entre periodos desde las líneas
// asentadas. Nunca asienta, nunca borra, nunca modifica la entrada, nunca enruta,
// nunca lee el reloj, nunca inventa una cifra, una ventana ni una tasa: lo que falta se nombra.
// Autocontenido: no importa nada de duet/contrafactual/ (lo copiado está declarado en el LEEME).

import { fechaISO } from './fechas.ts';
import { leerLibro } from './libro.ts';
import { type Contexto } from './comun.ts';
import { RE_DIFERENCIA, RE_PARTE, RE_PROMEDIO, esSupuesto, leerIdioma, leerUnidades, normalizar } from './texto.ts';
import { ritmo } from './ritmo.ts';
import { parte } from './parte.ts';
import { diferencia } from './diferencia.ts';
import { RE_FUTURO, RE_META, RE_PROYECCION } from './horizonte.ts';
import { proyeccion } from './proyeccion.ts';
import { meta } from './meta.ts';
import type { Linea, Opciones, Resultado } from './tipos.ts';

export type * from './tipos.ts';
export { DIAS_UNIDAD } from './ritmo.ts';

/**
 * Responde una pregunta de cantidad derivada sobre el libro.
 * @param libro    Las líneas del libro (no se modifican).
 * @param pregunta La frase de la persona, en español o inglés, con o sin signos.
 * @param opciones `hoy` ('AAAA-MM-DD', obligatorio) y `tasas` dadas.
 */
export function responderDerivada(libro: readonly Linea[], pregunta: string, opciones: Opciones): Resultado {
  if (!Array.isArray(libro)) throw new TypeError('libro debe ser una lista de líneas');
  if (typeof pregunta !== 'string') throw new TypeError('pregunta debe ser texto');
  const hoy = typeof opciones?.hoy === 'string' && opciones.hoy.length === 10 ? fechaISO(opciones.hoy) : null;
  if (!hoy) throw new TypeError("opciones.hoy debe ser una fecha 'AAAA-MM-DD'");

  const n = normalizar(pregunta);
  const idioma = leerIdioma(n);
  const t = (es: string, en: string): string => (idioma === 'es' ? es : en);

  const sup = esSupuesto(n);
  if (sup.contrafactual) {
    return {
      estado: 'no_reconocida',
      idioma,
      razon: 'supuesto',
      motivo: t(
        'La frase trae un supuesto («si hubiera…», «si no hubiera…», «si dejo de…»): es de los contrafactuales, no de este módulo.',
        'The sentence carries a supposition ("if I had…", "if I hadn\'t…", "if I stop…"): it belongs to the counterfactuals, not to this module.',
      ),
    };
  }
  // Tajada 2: el ritmo sin supuesto («a este ritmo», «si sigo así», futuro) y la meta van antes de la puerta
  // de los otros supuestos, porque «si sigo así» empieza con «si». El supuesto de los contrafactuales ya salió arriba.
  const ctx: Contexto = { n, hoy, idioma, t, libro: leerLibro(libro), tasas: opciones.tasas };
  if (RE_META.test(n)) return meta(ctx);
  if (RE_PROYECCION.test(n) || RE_FUTURO.test(n)) return proyeccion(ctx);

  if (sup.otro) {
    return {
      estado: 'no_reconocida',
      idioma,
      razon: 'supuesto',
      motivo: t(
        'La frase trae un supuesto o un condicional («si…», «tendría», «what if», «would»): no es una cantidad del libro.',
        'The sentence carries a supposition or a conditional ("si…", "tendría", "what if", "would"): it is not a quantity from the book.',
      ),
    };
  }

  if (RE_DIFERENCIA.test(n)) return diferencia(ctx);
  if (RE_PARTE.test(n)) return parte(ctx);
  if (leerUnidades(n).length > 0 || RE_PROMEDIO.test(n)) return ritmo(ctx);

  return {
    estado: 'no_reconocida',
    idioma,
    razon: 'sin_forma',
    motivo: t(
      'No casa con ninguna de las cinco formas (ritmo por unidad, parte de un total, diferencia entre dos periodos, proyección, alcance de una meta).',
      'It matches none of the five forms (rate per unit, share of a total, difference between two periods, projection, reaching a goal).',
    ),
  };
}
