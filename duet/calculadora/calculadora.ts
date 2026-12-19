// Módulo calculadora de Faro (primera tajada).
// La aritmética dictada que no necesita el libro: el porcentaje de una cifra, la fracción de una cifra y las
// operaciones de dos cifras, sobre las cifras que trae la frase misma, con la operación leída y su paso declarados.
// Nunca lee el libro, nunca asienta, nunca escribe, nunca encadena dos operaciones, nunca devuelve infinito.
// Autocontenido: no importa nada de los módulos hermanos (lo copiado está declarado en el LEEME).

import { type Pieza, RELLENO, esArticuloBase, esDe, piezas } from './cifras.ts';
import {
  type Exacto,
  aNumero,
  dividir,
  exactoTexto,
  formatearExacto,
  formatearResultado,
  fraccion,
  multiplicar,
  redondear2,
  restar,
  sumar,
} from './exacto.ts';
import { esSupuesto, normalizar } from './texto.ts';
import type {
  Cifra,
  DatoFaltante,
  Idioma,
  Operacion,
  RazonNoReconocida,
  Resultado,
  ResultadoCalculado,
  ResultadoFaltaDato,
  ResultadoNoReconocido,
} from './tipos.ts';

export type * from './tipos.ts';

type PiezaCifra = Extract<Pieza, { tipo: 'cifra' }>;
type Binaria = Exclude<Operacion, 'porcentaje' | 'fraccion'>;

const PALABRA_OP: Record<Idioma, Record<Binaria, string>> = {
  es: { suma: 'más', resta: 'menos', multiplicacion: 'por', division: 'entre' },
  en: { suma: 'plus', resta: 'minus', multiplicacion: 'times', division: 'divided by' },
};
const SIGNO_OP: Record<Binaria, string> = { suma: '+', resta: '-', multiplicacion: '×', division: '÷' };

const RE_INVERSO = { es: /\bporcentajes?\b/, en: /\bpercentages?\b|\b(what|which) percent\b/ } as const;

/**
 * Calcula la operación que dicta la frase.
 * @param frase  La frase de la persona, con o sin signos de interrogación.
 * @param idioma 'es' o 'en': decide el vocabulario que se lee y los separadores de las cifras.
 */
export function calcular(frase: string, idioma: Idioma): Resultado {
  if (typeof frase !== 'string') throw new TypeError('frase debe ser texto');
  if (idioma !== 'es' && idioma !== 'en') throw new TypeError("idioma debe ser 'es' o 'en'");
  const t = (es: string, en: string): string => (idioma === 'es' ? es : en);
  const n = normalizar(frase);
  const noRec = (razon: RazonNoReconocida, motivo: string, dueno?: ResultadoNoReconocido['dueno']): ResultadoNoReconocido => ({
    estado: 'no_reconocida',
    idioma,
    razon,
    ...(dueno ? { dueno } : {}),
    motivo,
  });

  // 1. Frontera con los contrafactuales: un supuesto no es de este módulo.
  const sup = esSupuesto(n);
  if (sup.contrafactual) {
    return noRec(
      'supuesto',
      t(
        'La frase trae un supuesto («si hubiera…», «si no hubiera…», «si dejo de…»): es de los contrafactuales, no de la calculadora.',
        'The sentence carries a supposition ("if I had…", "if I hadn\'t…", "if I stop…"): it belongs to the counterfactuals, not to the calculator.',
      ),
      'contrafactual',
    );
  }
  // El dueño cuando la cifra que falta vive en el libro: según el verbo (ver LEEME, «Fronteras»).
  const duenoLibro: 'contrafactual' | 'derivadas' = sup.otro ? 'contrafactual' : 'derivadas';
  const nombreDueno = duenoLibro === 'contrafactual' ? t('los contrafactuales', 'the counterfactuals') : t('las derivadas', 'the derived figures');

  const ps = piezas(n, idioma);
  const fmt = (x: Exacto) => formatearExacto(x, idioma);

  // 2. Una cifra en dígitos que el idioma no resuelve no se lee.
  const ambigua = ps.find((p): p is Extract<Pieza, { tipo: 'ambigua' }> => p.tipo === 'ambigua');
  if (ambigua) {
    const det =
      ambigua.motivo === 'otro_idioma'
        ? t('sus separadores no son los del español (punto de miles, coma decimal)', 'its separators are not English ones (comma for thousands, dot for decimals)')
        : t(
          'la coma con tres dígitos detrás puede ser decimal (español) o de miles (al modo inglés)',
          'a dot followed by three digits can be a decimal point (English) or a thousands separator (Spanish style)',
        );
    return noRec(
      'cifra_ambigua',
      t(`La cifra «${ambigua.texto}» no se lee: ${det}. La calculadora no adivina.`, `The figure "${ambigua.texto}" is not read: ${det}. The calculator does not guess.`),
    );
  }

  const cifras = ps.filter((p): p is PiezaCifra => p.tipo === 'cifra');

  // 3. «¿Qué porcentaje es A de B?» (la forma inversa) no está en el encargo; «qué porcentaje de mis ingresos…» es del libro.
  if (RE_INVERSO[idioma].test(n)) {
    if (cifras.length >= 2) {
      return noRec(
        'forma_fuera_del_encargo',
        t(
          'La frase pregunta qué porcentaje es una cifra de otra: esa forma no está en el encargo de la calculadora; queda para la ley de la casa.',
          'The sentence asks what percentage one figure is of another: that form is not in the calculator\'s brief; it is left for the house to rule on.',
        ),
      );
    }
    return noRec(
      'base_fuera_de_la_frase',
      t(
        `La frase pregunta por un porcentaje de algo que no es una cifra de la frase: la base vive en el libro, y la forma es de ${nombreDueno}.`,
        `The sentence asks for a percentage of something that is not a figure in the sentence: the base lives in the book, and the form belongs to ${nombreDueno}.`,
      ),
      duenoLibro,
    );
  }

  // 4. Las operaciones de la frase.
  const esCifra = (i: number) => ps[i]?.tipo === 'cifra';
  const ops: number[] = [];
  ps.forEach((p, i) => {
    if (p.tipo === 'porcentaje' || p.tipo === 'fraccion') ops.push(i);
    else if (p.tipo === 'operador' && (esCifra(i - 1) || esCifra(i + 1))) ops.push(i);
  });
  if (ops.length === 0) {
    return noRec(
      'sin_operacion',
      cifras.length > 0
        ? t('La frase trae cifras pero no dicta ninguna operación de la calculadora (porcentaje, fracción, más, menos, por, entre).', 'The sentence has figures but dictates no calculator operation (percent, fraction, plus, minus, times, divided by).')
        : t('La frase no dicta ninguna operación con cifras.', 'The sentence dictates no operation on figures.'),
    );
  }
  if (ops.length >= 2) {
    const leidas = ops.map((i) => textoPieza(ps[i], idioma)).join(', ');
    return noRec(
      'cadena',
      t(
        `La frase encadena ${ops.length} operaciones (${leidas}): este módulo no encadena; quien llama decide.`,
        `The sentence chains ${ops.length} operations (${leidas}): this module does not chain; the caller decides.`,
      ),
      'quien_llama',
    );
  }

  const k = ops[0];
  const p = ps[k];
  const soloRelleno = (desde: number, hasta: number) => ps.slice(desde, hasta).every((x) => x.tipo === 'palabra' && RELLENO[idioma].has(x.texto));
  const usadas: PiezaCifra[] = [];

  // La base del porcentaje o de la fracción: «de/del/of» + artículo opcional + cifra.
  type Base = { cifra: PiezaCifra } | { falta: true } | { fuera: true };
  const leerBase = (desde: number): Base => {
    let j = desde;
    const conDe = ps[j]?.tipo === 'palabra' && esDe(ps[j].texto, idioma);
    if (conDe) j++;
    while (ps[j]?.tipo === 'palabra' && esArticuloBase(ps[j].texto, idioma)) j++;
    if (ps[j]?.tipo === 'cifra') return { cifra: ps[j] as PiezaCifra };
    if (soloRelleno(j, ps.length)) return { falta: true };
    return { fuera: true };
  };

  let operacion: Operacion;
  let a: PiezaCifra | null = null; // porcentaje, o primera cifra
  let b: PiezaCifra | null = null; // base, o segunda cifra
  let faltante: DatoFaltante | null = null;
  let leidoParcial = '';

  const baseFuera = () =>
    noRec(
      'base_fuera_de_la_frase',
      t(
        `La operación se saca de algo que no es una cifra de la frase: la base vive en el libro, y la forma es de ${nombreDueno}.`,
        `The operation is taken from something that is not a figure in the sentence: the base lives in the book, and the form belongs to ${nombreDueno}.`,
      ),
      duenoLibro,
    );
  const operandoFuera = (palabra: string) =>
    noRec(
      'operando_fuera_de_la_frase',
      t(
        `«${palabra}» está junto a una sola cifra; la otra parte no es una cifra de la frase. La calculadora no lee el libro.`,
        `"${palabra}" stands next to only one figure; the other side is not a figure in the sentence. The calculator does not read the book.`,
      ),
    );

  if (p.tipo === 'porcentaje') {
    operacion = 'porcentaje';
    if (esCifra(k - 1)) a = ps[k - 1] as PiezaCifra;
    else if (!soloRelleno(0, k)) return operandoFuera(t('por ciento', 'percent'));
    const base = leerBase(k + 1);
    if ('fuera' in base) return baseFuera();
    if ('cifra' in base) b = base.cifra;
    if (!a) faltante = 'porcentaje';
    else if (!b) faltante = 'base';
  } else if (p.tipo === 'fraccion') {
    operacion = 'fraccion';
    const base = leerBase(k + 1);
    if ('fuera' in base) return baseFuera();
    if ('cifra' in base) b = base.cifra;
    else faltante = 'base';
  } else if (p.tipo === 'operador') {
    operacion = p.op;
    if (esCifra(k - 1)) a = ps[k - 1] as PiezaCifra;
    if (esCifra(k + 1)) b = ps[k + 1] as PiezaCifra;
    if (a && !b) {
      if (!soloRelleno(k + 1, ps.length)) return operandoFuera(p.texto);
      faltante = 'segundo_operando';
    } else if (b && !a) {
      if (!soloRelleno(0, k)) return operandoFuera(p.texto);
      faltante = 'primer_operando';
    }
  } else {
    throw new Error('pieza inesperada');
  }
  if (a) usadas.push(a);
  if (b) usadas.push(b);

  // 5. Una cifra de la frase que no es operando: la calculadora no la deja fuera en silencio.
  const sueltas = cifras.filter((c) => !usadas.includes(c));
  if (sueltas.length > 0) {
    return noRec(
      'cifra_suelta',
      t(
        `La frase trae ${sueltas.length === 1 ? 'una cifra que no entra' : 'cifras que no entran'} en la operación (${sueltas.map((c) => `«${c.texto}»`).join(', ')}): la calculadora solo responde cuando toda cifra de la frase es operando.`,
        `The sentence has ${sueltas.length === 1 ? 'a figure that is not' : 'figures that are not'} part of the operation (${sueltas.map((c) => `"${c.texto}"`).join(', ')}): the calculator only answers when every figure in the sentence is an operand.`,
      ),
    );
  }

  // 6. Dos monedas distintas: sumar o comparar dólares con córdobas necesita una tasa.
  const monedas = [...new Set(usadas.map((c) => c.moneda).filter((m): m is string => m !== null))];
  if (monedas.length > 1) {
    return noRec(
      'dos_monedas',
      t(
        `Las cifras nombran dos monedas (${monedas.join(' y ')}): la cuenta necesitaría una tasa, y la calculadora no convierte.`,
        `The figures name two currencies (${monedas.join(' and ')}): the operation would need a rate, and the calculator does not convert.`,
      ),
    );
  }
  const moneda = monedas[0] ?? null;

  const cifrasLeidas: Cifra[] = cifras.map((c) => ({ valor: aNumero(c.valor), texto: c.texto, lectura: c.lectura, moneda: c.moneda }));
  const fraccionTexto = p.tipo === 'fraccion' ? textoFraccion(p, idioma) : '';

  // 7. Lo leído, en palabras canónicas.
  const deWord = t('de', 'of');
  const leer = (x: PiezaCifra | null) => (x ? fmt(x.valor) : '…');
  if (operacion === 'porcentaje') leidoParcial = `${leer(a)} ${t('por ciento', 'percent')} ${deWord} ${leer(b)}`;
  else if (operacion === 'fraccion') leidoParcial = `${fraccionTexto} ${deWord} ${leer(b)}`;
  else leidoParcial = `${leer(a)} ${PALABRA_OP[idioma][operacion]} ${leer(b)}`;

  if (faltante) {
    const detalle = {
      porcentaje: t('El porcentaje no trae su cifra.', 'The percentage has no figure.'),
      base: t(
        'Falta la cifra de la que se saca: la frase la tiene que traer («de 2.300»).',
        'The figure it is taken from is missing: the sentence has to bring it ("of 2,300").',
      ),
      primer_operando: t('Falta la primera cifra de la operación.', 'The first figure of the operation is missing.'),
      segundo_operando: t('Falta la segunda cifra de la operación.', 'The second figure of the operation is missing.'),
      divisor_distinto_de_cero: '',
    }[faltante];
    return faltaDato(idioma, operacion, faltante, leidoParcial, cifrasLeidas, detalle);
  }

  // 8. La cuenta, exacta.
  let exacto: Exacto | null;
  let operandos: number[];
  let medio: string;
  if (operacion === 'porcentaje') {
    const factor = multiplicar(a!.valor, fraccion(1n, 100n));
    exacto = multiplicar(factor, b!.valor);
    operandos = [aNumero(a!.valor), aNumero(b!.valor)];
    medio = `${fmt(factor)} × ${fmt(b!.valor)}`;
  } else if (operacion === 'fraccion') {
    const fr = p as Extract<Pieza, { tipo: 'fraccion' }>;
    exacto = multiplicar(b!.valor, fraccion(BigInt(fr.num), BigInt(fr.den)));
    operandos = [fr.num, fr.den, aNumero(b!.valor)];
    medio = `${fmt(b!.valor)} × ${fr.num} ÷ ${fr.den}`;
  } else {
    const x = a!.valor;
    const y = b!.valor;
    exacto = operacion === 'suma' ? sumar(x, y) : operacion === 'resta' ? restar(x, y) : operacion === 'multiplicacion' ? multiplicar(x, y) : dividir(x, y);
    operandos = [aNumero(x), aNumero(y)];
    medio = `${fmt(x)} ${SIGNO_OP[operacion]} ${fmt(y)}`;
  }
  if (exacto === null) {
    return faltaDato(
      idioma,
      operacion,
      'divisor_distinto_de_cero',
      leidoParcial,
      cifrasLeidas,
      t(
        'La división por cero no tiene resultado: falta un divisor distinto de cero. No se da infinito ni cero.',
        'Division by zero has no result: a non-zero divisor is missing. Neither infinity nor zero is given.',
      ),
    );
  }

  const r = redondear2(exacto);
  const textoR = formatearResultado(r, idioma);
  const paso = `${leidoParcial} = ${medio} = ${textoR}${r.redondeado ? t(' (redondeado a dos decimales)', ' (rounded to two decimals)') : ''}`;

  const declaraciones: string[] = [
    t(
      'Cuenta hecha solo con las cifras de la frase: el libro no se lee, y nada se asienta ni se escribe.',
      'Worked out only from the figures in the sentence: the book is not read, and nothing is recorded or written.',
    ),
  ];
  if (r.redondeado) {
    declaraciones.push(
      t(
        `Redondeado a dos decimales, la mitad lejos del cero: el valor exacto es ${exactoTexto(exacto)}.`,
        `Rounded to two decimals, half away from zero: the exact value is ${exactoTexto(exacto)}.`,
      ),
    );
  }
  if (r.centesimos < 0n) declaraciones.push(t('El resultado es negativo y se da tal cual.', 'The result is negative and is given as is.'));
  for (const c of usadas) {
    if (c.lectura !== 'digitos') declaraciones.push(t(`Cifra leída en palabras: «${c.texto}» = ${fmt(c.valor)}.`, `Figure read from words: "${c.texto}" = ${fmt(c.valor)}.`));
    if (c.tolerada) {
      declaraciones.push(
        t(
          `«${c.texto}» trae punto con uno o dos dígitos detrás: no puede ser de miles, y se leyó como decimal (${fmt(c.valor)}).`,
          `"${c.texto}" has a comma followed by one or two digits: it cannot be a thousands separator, so it was read as a decimal (${fmt(c.valor)}).`,
        ),
      );
    }
  }
  if (operacion === 'porcentaje' && idioma === 'es' && /\bpor cien\b/.test(n)) {
    declaraciones.push('«por cien» se leyó como «por ciento».');
  }
  if (moneda) {
    declaraciones.push(
      t(
        `La frase nombra ${moneda}: la cuenta no convierte nada, y el resultado lleva esa moneda tal como se nombró.`,
        `The sentence names ${moneda}: nothing is converted, and the result carries that currency as named.`,
      ),
    );
  }

  const out: ResultadoCalculado = {
    estado: 'calculado',
    idioma,
    operacion,
    operandos,
    leido: leidoParcial,
    resultado: r.valor,
    redondeado: r.redondeado,
    exacto: exactoTexto(exacto),
    moneda,
    paso,
    cifras: cifrasLeidas,
    declaraciones,
    resumen: paso,
  };
  return out;
}

function faltaDato(
  idioma: Idioma,
  operacion: Operacion,
  faltante: DatoFaltante,
  leido: string,
  cifras: Cifra[],
  detalle: string,
): ResultadoFaltaDato {
  return {
    estado: 'falta_dato',
    idioma,
    operacion,
    faltante,
    leido,
    cifras,
    detalle,
    resumen: `${leido}: ${detalle}`,
  };
}

/** La fracción en palabras canónicas: «la mitad», «un tercio», «tres cuartos», «la cuarta parte», «half», «two thirds». */
function textoFraccion(p: Extract<Pieza, { tipo: 'fraccion' }>, idioma: Idioma): string {
  if (idioma === 'es') {
    if (p.texto === 'mitad') return 'la mitad';
    if (/ partes?$/.test(p.texto) && p.num === 1 && p.texto.split(' ').length === 2) return `la ${p.texto}`;
  }
  return p.texto;
}

/** Cómo se nombra una operación en el motivo de la cadena: «por ciento», «más», «la mitad»… */
function textoPieza(p: Pieza, idioma: Idioma): string {
  if (p.tipo === 'porcentaje') return idioma === 'es' ? 'por ciento' : 'percent';
  if (p.tipo === 'operador') return PALABRA_OP[idioma][p.op];
  if (p.tipo === 'fraccion') return textoFraccion(p, idioma);
  return p.texto;
}
