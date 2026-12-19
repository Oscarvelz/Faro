// Módulo de comparaciones del libro de Faro (tajada 1: formas C1, C2, C3; tajada 2: forma C4).
// Compara dos frentes en un periodo, dos ciudadanos, dos cuentas, o un frente contra su costumbre, con las dos cifras siempre declaradas.
// Nunca asienta, nunca borra, nunca modifica la entrada, nunca enruta, nunca lee el reloj, nunca inventa una
// cifra, una ventana ni una tasa: lo que falta se nombra, lado por lado.
// Autocontenido: no importa nada de duet/contrafactual/ ni de duet/derivadas/ (lo copiado está declarado en el LEEME).

import { type Contexto, type LadoFrase, falta, leerPeriodo } from './comun.ts';
import { ciudadanos } from './ciudadanos.ts';
import { costumbre } from './costumbre.ts';
import { cuentas } from './cuentas.ts';
import { fechaISO } from './fechas.ts';
import { frentes } from './frentes.ts';
import { leerLibro } from './libro.ts';
import { RE_COMPARATIVO, RE_COSTUMBRE, esSupuesto, leerFrenteCostumbre, leerForma, leerIdioma, leerLados, leerMonedaFrase, leerSentido, normalizar } from './texto.ts';
import type { Clase, Linea, Opciones, Resultado } from './tipos.ts';

export type * from './tipos.ts';

/**
 * Responde una pregunta que compara dos lados del libro.
 * @param libro    Las líneas del libro (no se modifican).
 * @param pregunta La frase de la persona, en español o inglés, con o sin signos.
 * @param opciones `hoy` ('AAAA-MM-DD', obligatorio) y `tasas` dadas.
 */
export function responderComparacion(libro: readonly Linea[], pregunta: string, opciones: Opciones): Resultado {
  if (!Array.isArray(libro)) throw new TypeError('libro debe ser una lista de líneas');
  if (typeof pregunta !== 'string') throw new TypeError('pregunta debe ser texto');
  const hoy = typeof opciones?.hoy === 'string' && opciones.hoy.length === 10 ? fechaISO(opciones.hoy) : null;
  if (!hoy) throw new TypeError("opciones.hoy debe ser una fecha 'AAAA-MM-DD'");

  const n = normalizar(pregunta);
  const idioma = leerIdioma(n);
  const t = (es: string, en: string): string => (idioma === 'es' ? es : en);

  // Frontera con los contrafactuales: un supuesto no es de este módulo.
  const sup = esSupuesto(n);
  if (sup.contrafactual || sup.otro) {
    return {
      estado: 'no_reconocida',
      idioma,
      razon: 'supuesto',
      ...(sup.contrafactual ? { modulo: 'contrafactual' as const } : {}),
      motivo: sup.contrafactual
        ? t(
          'La frase trae un supuesto («si hubiera…», «si no hubiera…», «si dejo de…»): es de los contrafactuales, no de este módulo.',
          'The sentence carries a supposition ("if I had…", "if I hadn\'t…", "if I stop…"): it belongs to the counterfactuals, not to this module.',
        )
        : t(
          'La frase trae un supuesto o un condicional («si…», «tendría», «what if», «would»): no compara cifras del libro.',
          'The sentence carries a supposition or a conditional ("si…", "tendría", "what if", "would"): it does not compare figures from the book.',
        ),
    };
  }
  if (!RE_COMPARATIVO.test(n)) {
    return {
      estado: 'no_reconocida',
      idioma,
      razon: 'sin_forma',
      motivo: t('La frase no compara: no trae «más» ni «menos».', 'The sentence does not compare: it has no "more" or "less".'),
    };
  }

  const moneda = leerMonedaFrase(n);
  const ctx: Contexto = {
    n, hoy, idioma, t, libro: leerLibro(libro), tasas: opciones.tasas, monedaFrase: moneda?.moneda ?? null, sentido: leerSentido(n),
  };
  const per = leerPeriodo(ctx);

  // Tajada 2 · la forma C4: la marca de la costumbre manda («de costumbre», «que lo normal», «than usual»…).
  if (RE_COSTUMBRE.test(n)) {
    const sup: Record<string, string | number> = { forma: 'costumbre', sentido: ctx.sentido };
    if (moneda) sup.moneda_frase = moneda.moneda;
    return costumbre(ctx, per, leerFrenteCostumbre(n, [...per.textos, moneda?.texto ?? '']), sup);
  }

  const lados = leerLados(n, [...per.textos, moneda?.texto ?? '']);
  if (!lados) {
    return {
      estado: 'no_reconocida',
      idioma,
      razon: 'sin_forma',
      motivo: t('La frase no nombra dos lados para comparar («X o Y», «X que Y»).', 'The sentence does not name two sides to compare ("X or Y", "X than Y").'),
    };
  }

  // Frontera con las derivadas: un lado que solo era un periodo → un mismo frente en dos periodos (forma D3).
  const soloPeriodo = (crudo: string, marcas: readonly string[]) => marcas.length === 0 && per.textos.some((p) => p && crudo.includes(p.trim()));
  if (soloPeriodo(lados.crudoA, lados.marcasA) || soloPeriodo(lados.crudoB, lados.marcasB)) {
    return {
      estado: 'no_reconocida',
      idioma,
      razon: 'derivadas',
      modulo: 'derivadas',
      motivo: t(
        'La frase compara un mismo frente en dos periodos: es la forma D3 de las derivadas (diferencia entre periodos), no de este módulo.',
        'The sentence compares one front across two periods: it is form D3 of the derivatives (difference between periods), not this module.',
      ),
    };
  }

  const supuesto: Record<string, string | number> = { lado_a: lados.marcasA.join(' '), lado_b: lados.marcasB.join(' '), sentido: ctx.sentido };
  if (moneda) supuesto.moneda_frase = moneda.moneda;
  if (per.periodo) supuesto.periodo = per.periodo.texto;

  const vacios: ('a' | 'b')[] = [];
  if (lados.marcasA.length === 0) vacios.push('a');
  if (lados.marcasB.length === 0) vacios.push('b');
  if (vacios.length) {
    return falta(ctx, null, vacios.map((l) => ({
      dato: 'lado' as const,
      lado: l,
      detalle: t(
        `La frase no dice cuál es el ${l === 'a' ? 'primer' : 'segundo'} lado de la comparación.`,
        `The sentence doesn't say what the ${l === 'a' ? 'first' : 'second'} side of the comparison is.`,
      ),
    })), supuesto);
  }

  const par: [LadoFrase, LadoFrase] = [
    { nombre: lados.marcasA.join(' '), marcas: lados.marcasA },
    { nombre: lados.marcasB.join(' '), marcas: lados.marcasB },
  ];
  const forma = leerForma(n, lados.crudoA);
  supuesto.forma = forma.forma;
  if (forma.forma === 'ciudadanos') return ciudadanos(ctx, par, forma.medida, per, supuesto);
  if (forma.forma === 'cuentas') return cuentas(ctx, par, forma.medida ?? 'saldo', per, supuesto);
  return frentes(ctx, par, (forma.medida ?? 'gasto') as Clase, forma.claseOmision ?? false, per, supuesto);
}
