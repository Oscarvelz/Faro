import type { ConsejoSobreRitmo, Idioma } from './tipos.ts';

/**
 * La voz de la categoria sobre su ritmo, bajo las mismas leyes que
 * las voces del parque: abre con mayuscula, no inventa totales ni
 * datos que el consejo no trae y cita su fuente verdadera. Aqui la
 * frase declara ademas el umbral aplicado, con su numero: el umbral
 * es la variable que la firma de la ley fija, y la frase lo trae
 * declarado para que quien la oiga sepa con que margen se midio.
 * Ninguna frase nombra una moneda: la salida del presupuesto no la
 * trae a esta capa.
 */

/** La cifra como la dice la casa: entera sin centavos colgando, con centavos a dos decimales, miles con coma. */
function cifra(valor: number): string {
  const signo = valor < 0 ? '-' : '';
  const absoluto = Math.abs(valor);
  const entero = Math.floor(absoluto);
  const centavos = Math.round((absoluto - entero) * 100);
  const enteroTexto = String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (centavos === 0) return `${signo}${enteroTexto}`;
  return `${signo}${enteroTexto}.${String(centavos).padStart(2, '0')}`;
}

export function fraseSobreRitmo(consejo: ConsejoSobreRitmo, idioma: Idioma): string {
  const es = idioma === 'es';
  const esperado = cifra(consejo.esperado);
  const gastado = cifra(consejo.gastado);
  const exceso = cifra(consejo.exceso);
  const umbralPct = cifra(consejo.umbral * 100);
  return es
    ? `${consejo.categoria} va por encima del ritmo de su presupuesto: el ritmo de hoy pide ${esperado} y llevas ${gastado}, ${exceso} por encima; el umbral declarado es el ${umbralPct} por ciento del tope.`
    : `${consejo.categoria} is running above its budget pace: today's pace calls for ${esperado} and you are at ${gastado}, ${exceso} above the pace; the declared threshold is ${umbralPct} percent of the cap.`;
}
