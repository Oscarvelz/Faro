// Módulo reparto de Faro (primera tajada: R1 y R2).
// Parte una cantidad que trae la frase entre partes con nombre: en partes iguales (R1, por lista nombrada o por
// número dicho) o por fracciones nombradas (R2, con «el resto» calculado), con el sobrante del redondeo dicho en voz
// alta y la suma de las partes reconciliada contra el total.
// Nunca lee el libro, nunca asienta, nunca escribe, nunca encadena, nunca resuelve nombres contra un registro.
// Autocontenido: no importa nada de los módulos hermanos (lo copiado está declarado en el LEEME).

import { type Pieza, ASIGNA, piezaEn } from './cifras.ts';
import { type Exacto, aNumero, entero, esCero, exactoTexto, formatearExacto, formatearResultado, fraccion, multiplicar, redondear2, restar, sumar } from './exacto.ts';
import { leer, textoOriginal } from './lexico.ts';
import { esSupuesto } from './texto.ts';
import type {
  Cifra,
  DatoFaltante,
  Idioma,
  Parte,
  RazonNoReconocida,
  Resultado,
  ResultadoFaltaDato,
  ResultadoNoReconocido,
  ResultadoRepartido,
} from './tipos.ts';

export type * from './tipos.ts';

type PiezaCifra = Extract<Pieza, { tipo: 'cifra' }>;
type PiezaFraccion = Extract<Pieza, { tipo: 'fraccion' }>;
/** Una pieza con las fichas que cubre: [desde, hasta). */
interface Pz {
  readonly p: Pieza;
  readonly desde: number;
  readonly hasta: number;
}

// ---------------------------------------------------------------- vocabulario

/** Verbos de reparto. «share» no cuenta seguido de «of» («what share of my income» es de las derivadas). */
const RE_VERBO = {
  es: /\b(repart[a-z]*|parto|partir|partimos|partiendo|partamos|partirlo|partirla|partelo|partela)\b/,
  en: /\b(split|splits|splitting|divvy|divvying|divvied)\b|\bshar(e|es|ed|ing)\b(?! of\b)/,
} as const;
/** Marcas de lo que toca a cada parte. */
const RE_CADA = {
  es: /\b(cada uno|cada una|cada quien|cada persona|cada parte|le toca|les toca|me toca|nos toca|toca|tocan|tocaria|tocarian|tocara|tocaran|por cabeza|por persona|por barba|a partes iguales|en partes iguales|partes iguales)\b/,
  en: /\b(each|apiece|per person|per head|a head|equally|evenly|equal parts|equal shares)\b/,
} as const;

/** Las preposiciones que abren las partes de la R1. «con» / «with» no: no dicen si quien habla entra. */
const PREP = { es: new Set(['entre']), en: new Set(['between', 'among', 'amongst']) } as const;
const PREP_CON = { es: new Set(['con']), en: new Set(['with']) } as const;
const ARTICULO = { es: new Set(['los', 'las', 'nosotros', 'nosotras', 'ustedes', 'ellos', 'ellas']), en: new Set(['the', 'us', 'them']) } as const;
/** Sustantivos que, tras un número, dicen que son partes o personas («entre 4 personas», «four ways»). */
const NOMBRE_CONTEO = {
  es: new Set(['personas', 'persona', 'partes', 'parte', 'porciones', 'amigos', 'amigas', 'hermanos', 'hermanas', 'hijos', 'hijas', 'socios', 'socias', 'companeros', 'companeras', 'primos', 'primas']),
  en: new Set(['people', 'persons', 'person', 'parts', 'shares', 'ways', 'friends', 'brothers', 'sisters', 'kids', 'children', 'partners', 'roommates', 'cousins']),
} as const;
/** Un elemento de la lista que es un grupo sin número («mis hijos», «my kids», «us»). */
const RE_GRUPO = {
  es: /^(mis|tus|sus|nuestros|nuestras|los|las|unos|unas|varios|varias|todos|todas|nosotros|nosotras|ustedes|ellos|ellas)\b/,
  en: /^(all|everyone|everybody|us|them|my [a-z]+s|our [a-z]+s|the [a-z]+s|his [a-z]+s|her [a-z]+s|their [a-z]+s)$/,
} as const;
/** «yo» y sus formas: cuentan como una parte. */
const YO = { es: new Set(['yo', 'mi', 'conmigo']), en: new Set(['me', 'i', 'myself']) } as const;

/** Palabras que cierran una lista de nombres o un nombre. */
const PARADA = {
  es: new Set(['cuanto', 'cuanta', 'cuantos', 'cuantas', 'que', 'cada', 'cada_uno', 'le', 'les', 'toca', 'tocan', 'tocaria', 'tocarian', 'tocara', 'como', 'sale', 'salen', 'seria', 'serian', 'quien', 'y_luego', 'luego', 'despues']),
  en: new Set(['how', 'what', 'whats', "what's", 'each', 'each_one', 'equally', 'evenly', 'so', 'does', 'do', 'would', 'will', 'is', 'who', 'then', 'after']),
} as const;
const SEPARA = { es: new Set(['y', 'e']), en: new Set(['and', '&']) } as const;

/** Palabras que, en la frase sin cifra, señalan que la cantidad vive fuera de ella («lo del sueldo», «my paycheck»). */
const RE_REFERENCIA = {
  es: /\b(lo|mi|mis|tu|su|sus|nuestro|nuestra|nuestros|nuestras|el sueldo|la quincena|el salario|el pago|la plata|el dinero|las ganancias|la herencia|el bono|la renta)\b/,
  en: /\b(my|our|his|her|their|it|the money|the cash|the paycheck|the bonus|the rent|the profit|the profits|the inheritance|what i|what we)\b/,
} as const;

/** Verbos de una segunda operación («le sumo 50», «add 50»). «resto» solo cuenta como verbo tras «le / les / me». */
const VERBO_CADENA = {
  es: new Set(['sumo', 'sumar', 'sumale', 'sumarle', 'sumamos', 'quito', 'quitar', 'quitale', 'quitarle', 'quitamos', 'agrego', 'agregar', 'agregale', 'agregarle', 'anado', 'anadir', 'anadele', 'anadirle', 'restar', 'restale', 'restarle', 'multiplico', 'multiplicar', 'descuento', 'descontar']),
  en: new Set(['add', 'adding', 'subtract', 'subtracting', 'deduct', 'deducting', 'remove', 'multiply']),
} as const;

// ---------------------------------------------------------------- la función

/**
 * Reparte la cantidad que trae la frase.
 * @param frase  La frase de la persona, con o sin signos.
 * @param idioma 'es' o 'en': decide el vocabulario y los separadores de las cifras.
 */
export function repartir(frase: string, idioma: Idioma): Resultado {
  if (typeof frase !== 'string') throw new TypeError('frase debe ser texto');
  if (idioma !== 'es' && idioma !== 'en') throw new TypeError("idioma debe ser 'es' o 'en'");
  const t = (es: string, en: string): string => (idioma === 'es' ? es : en);
  const noRec = (razon: RazonNoReconocida, motivo: string, extra: Partial<ResultadoNoReconocido> = {}): ResultadoNoReconocido => ({
    estado: 'no_reconocida',
    idioma,
    razon,
    ...extra,
    motivo,
  });
  const falta = (forma: 'R1' | 'R2', faltante: DatoFaltante, detalle: string): ResultadoFaltaDato => ({
    estado: 'falta_dato',
    idioma,
    forma,
    faltante,
    detalle,
    resumen: detalle,
  });

  const lx = leer(frase, idioma);
  const n = lx.n;
  const F = lx.fichas;
  const ws = F.map((f) => f.w);
  const fmt = (x: Exacto) => formatearExacto(x, idioma);

  // 1. Frontera con los contrafactuales: «si hubiera repartido…» no es de este módulo.
  if (esSupuesto(n).contrafactual) {
    return noRec(
      'supuesto',
      t(
        'La frase trae un supuesto («si hubiera…», «si no hubiera…», «si dejo de…»): es de los contrafactuales, no del reparto.',
        'The sentence carries a supposition ("if I had…", "if I hadn\'t…", "if I stop…"): it belongs to the counterfactuals, not to the split.',
      ),
      { dueno: 'contrafactual' },
    );
  }

  // 2. La frase en piezas, con la fracción libre («la mitad para Carlos») y «cada uno» / «each one» como una sola marca.
  const pz: Pz[] = [];
  for (let i = 0; i < ws.length; ) {
    if ((ws[i] === 'cada' && (ws[i + 1] === 'uno' || ws[i + 1] === 'una')) || (ws[i] === 'each' && ws[i + 1] === 'one')) {
      pz.push({ p: { tipo: 'palabra', texto: idioma === 'es' ? 'cada_uno' : 'each_one' }, desde: i, hasta: i + 2 });
      i += 2;
      continue;
    }
    const r = piezaEn(ws, i, idioma, true);
    pz.push({ p: r.pieza, desde: i, hasta: i + r.largo });
    i += r.largo;
  }
  const pzEn = (fi: number): Pz | undefined => pz.find((x) => x.desde <= fi && fi < x.hasta);
  const palabraEn = (fi: number): string | undefined => {
    const x = pzEn(fi);
    return x && x.p.tipo === 'palabra' ? x.p.texto : undefined;
  };

  // 3. Una cifra en dígitos que el idioma no resuelve no se lee (como en la calculadora).
  const amb = pz.find((x) => x.p.tipo === 'ambigua');
  if (amb && amb.p.tipo === 'ambigua') {
    return noRec(
      'cifra_ambigua',
      t(
        `La cifra «${amb.p.texto}» no se lee: sus separadores no se resuelven en español (punto de miles, coma decimal). El reparto no adivina.`,
        `The figure "${amb.p.texto}" is not read: its separators do not resolve in English (comma for thousands, dot for decimals). The split does not guess.`,
      ),
    );
  }

  const usadas = new Set<number>(); // fichas consumidas por la estructura del reparto
  const usar = (a: number, b: number) => {
    for (let k = a; k < b; k++) usadas.add(k);
  };
  // «por persona», «por cabeza»: la palabra «por» es de la marca, no una multiplicación.
  F.forEach((f, i) => {
    if (idioma === 'es' && f.w === 'por' && ['persona', 'cabeza', 'barba', 'igual'].includes(ws[i + 1])) usar(i, i + 2);
  });

  // Asignación tras la ficha fi: «para», «pa», «a», «for», «to», «va para», «va a», «goes to». Devuelve dónde empieza el nombre.
  const asignaEn = (fi: number): number | null => {
    if (ASIGNA[idioma].has(ws[fi])) return fi + 1;
    if (idioma === 'es' && ws[fi] === 'va' && (ws[fi + 1] === 'para' || ws[fi + 1] === 'a')) return fi + 2;
    if (idioma === 'en' && ws[fi] === 'goes' && ws[fi + 1] === 'to') return fi + 2;
    return null;
  };
  // «el resto», «lo demás», «lo que sobra / queda», «the rest», «the remainder»: [desde, hasta) o null.
  const restoEn = (fi: number): [number, number] | null => {
    if (idioma === 'es') {
      if (ws[fi] === 'resto' && !['le', 'les', 'me', 'te', 'nos'].includes(ws[fi - 1])) return [fi, fi + 1];
      if (ws[fi] === 'lo' && ws[fi + 1] === 'demas') return [fi, fi + 2];
      if (ws[fi] === 'lo' && ws[fi + 1] === 'que' && (ws[fi + 2] === 'sobra' || ws[fi + 2] === 'queda')) return [fi, fi + 3];
    } else if (ws[fi] === 'rest' || ws[fi] === 'remainder') return [fi, fi + 1];
    return null;
  };

  // ¿Empieza una parte de la R2 en la ficha fi (con artículo opcional delante)?
  const parteR2En = (fi: number): boolean => {
    for (const j of [fi, fi + 1]) {
      if (j === fi + 1 && !['el', 'la', 'lo', 'the'].includes(ws[fi])) break;
      const x = pzEn(j);
      if (x && x.p.tipo === 'fraccion' && x.desde === j && asignaEn(x.hasta) !== null) return true;
      const r = restoEn(j);
      if (r && asignaEn(r[1]) !== null) return true;
    }
    return false;
  };

  // Un nombre desde la ficha a: hasta la coma, una parada, el final, o «y/and» seguido de otra parte o de una parada.
  const nombreDesde = (a: number, modo: 'R1' | 'R2'): { hasta: number } => {
    let b = a;
    while (b < ws.length) {
      const w = ws[b];
      const palabra = palabraEn(b);
      if (palabra === 'cada_uno' || palabra === 'each_one' || PARADA[idioma].has(w)) break;
      if (idioma === 'es' && w === 'a' && ['cada', 'partes'].includes(ws[b + 1] ?? '')) break;
      if (idioma === 'es' && w === 'en' && ws[b + 1] === 'partes') break;
      if (idioma === 'es' && w === 'me' && ws[b + 1]?.startsWith('toca')) break;
      if (idioma === 'es' && w === 'para' && ws[b + 1] === 'cada') break;
      if (idioma === 'en' && w === 'for' && ws[b + 1] === 'each') break;
      if (idioma === 'en' && w === 'in' && ['equal', 'parts'].includes(ws[b + 1] ?? '')) break;
      if (b > a && modo === 'R2' && parteR2En(b)) break;
      if (b > a && SEPARA[idioma].has(w)) {
        if (modo === 'R1') break;
        if (parteR2En(b + 1) || PARADA[idioma].has(ws[b + 1] ?? '')) break;
      }
      b++;
      if (F[b - 1].coma) break;
    }
    return { hasta: b };
  };

  const marcaVerbo = RE_VERBO[idioma].test(n);
  const marcaCada = RE_CADA[idioma].test(n);

  // ---------------------------------------------------------------- R2: fracciones nombradas

  interface ParteLeida {
    readonly nombre: string;
    readonly nombreNorm: string;
    readonly fr: PiezaFraccion | null; // null = el resto
    readonly a: number;
    readonly b: number; // fichas del nombre [a, b)
  }
  const partesR2: ParteLeida[] = [];
  const pzR2 = new Set<Pz>();
  for (const x of pz) {
    let inicioNombre: number | null = null;
    let fr: PiezaFraccion | null = null;
    let desde = x.desde;
    if (x.p.tipo === 'fraccion') {
      inicioNombre = asignaEn(x.hasta);
      fr = x.p;
    } else if (x.p.tipo === 'palabra') {
      const r = restoEn(x.desde);
      if (r) {
        inicioNombre = asignaEn(r[1]);
        desde = r[0];
      }
    }
    if (inicioNombre === null || usadas.has(desde)) continue;
    const { hasta: finNombre } = nombreDesde(inicioNombre, 'R2');
    usar(desde, finNombre);
    if (x.p.tipo === 'fraccion') pzR2.add(x);
    const nombre = finNombre > inicioNombre ? textoOriginal(frase, lx, inicioNombre, finNombre - 1) : '';
    partesR2.push({ nombre, nombreNorm: ws.slice(inicioNombre, finNombre).join(' '), fr, a: inicioNombre, b: finNombre });
  }

  // Una parte por porcentaje («el 50 % para Carlos») no está en el encargo.
  for (const x of pz) {
    if (x.p.tipo === 'porcentaje' && asignaEn(x.hasta) !== null) {
      return noRec(
        'forma_fuera_del_encargo',
        t(
          'La frase nombra partes por porcentaje («el 50 % para…»): el encargo lista partes iguales y fracciones, no porcentajes. Queda para la ley de la casa.',
          'The sentence names shares by percentage ("50% for…"): the brief lists equal shares and fractions, not percentages. It is left for the house to rule on.',
        ),
      );
    }
  }

  const esR2 = partesR2.length > 0;

  // ---------------------------------------------------------------- R1: partes iguales (lista o número)

  let conteo: { valor: Exacto; pz: Pz; conNombre: boolean } | null = null;
  let lista: { nombre: string; norm: string; a: number; b: number }[] | null = null;
  let listaCon = false;
  if (!esR2) {
    // a) «four ways», «4 ways»; b) «en 4 partes (iguales)», «into 4 (equal) parts/shares».
    for (const x of pz) {
      if (x.p.tipo !== 'cifra' || conteo) continue;
      const sig = ws[x.hasta];
      const sig2 = ws[x.hasta + 1];
      const ant = ws[x.desde - 1];
      if (idioma === 'en' && sig === 'ways') {
        conteo = { valor: x.p.valor, pz: x, conNombre: true };
        usar(x.desde, x.hasta + 1);
      } else if (
        (idioma === 'es' && ant === 'en' && (sig === 'partes' || sig === 'porciones')) ||
        (idioma === 'en' && (ant === 'into' || ant === 'in') && (sig === 'parts' || sig === 'shares' || sig === 'pieces' || (sig === 'equal' && ['parts', 'shares', 'pieces'].includes(sig2))))
      ) {
        conteo = { valor: x.p.valor, pz: x, conNombre: true };
        usar(x.desde - 1, x.hasta + (sig === 'equal' ? 2 : 1));
      }
    }
    // c) La preposición: «entre (los) 4 (personas)», «between the four of us», o la lista de nombres.
    const iPrep = ws.findIndex((w, i) => PREP[idioma].has(w) && !usadas.has(i));
    if (iPrep >= 0 && !conteo) {
      let j = iPrep + 1;
      let conArticulo = false;
      while (ARTICULO[idioma].has(ws[j])) {
        conArticulo = true;
        j++;
      }
      const x = pzEn(j);
      if (x && x.p.tipo === 'cifra' && x.desde === j) {
        let k = x.hasta;
        let conNombre = conArticulo;
        if (idioma === 'en' && ws[k] === 'of' && (ws[k + 1] === 'us' || ws[k + 1] === 'them')) {
          k += 2;
          conNombre = true;
        } else if (NOMBRE_CONTEO[idioma].has(ws[k])) {
          k++;
          conNombre = true;
        }
        conteo = { valor: x.p.valor, pz: x, conNombre };
        usar(iPrep, k);
      } else if (j === iPrep + 1 || !conArticulo) {
        // La lista: elementos separados por coma o por «y / e / and».
        lista = [];
        let a = iPrep + 1;
        let fin = a;
        while (a < ws.length) {
          const { hasta } = nombreDesde(a, 'R1');
          if (hasta > a) lista.push({ nombre: textoOriginal(frase, lx, a, hasta - 1), norm: ws.slice(a, hasta).join(' '), a, b: hasta });
          fin = hasta;
          if (hasta < ws.length && SEPARA[idioma].has(ws[hasta]) && !PARADA[idioma].has(ws[hasta + 1] ?? '')) {
            a = hasta + 1;
            continue;
          }
          if (hasta > a && F[hasta - 1].coma && hasta < ws.length && !PARADA[idioma].has(ws[hasta]) && !(SEPARA[idioma].has(ws[hasta]) && PARADA[idioma].has(ws[hasta + 1] ?? ''))) {
            // Coma Oxford: «Carlos, Luis, and me».
            a = SEPARA[idioma].has(ws[hasta]) ? hasta + 1 : hasta;
            continue;
          }
          break;
        }
        usar(iPrep, fin);
        if (lista.length === 0) lista = null;
      } else {
        // «entre los Pérez»: artículo sin número: un grupo.
        const { hasta } = nombreDesde(j, 'R1');
        lista = [{ nombre: textoOriginal(frase, lx, iPrep + 1, Math.max(iPrep + 1, hasta - 1)), norm: ws.slice(iPrep + 1, hasta).join(' '), a: iPrep + 1, b: hasta }];
        usar(iPrep, hasta);
      }
    }
    listaCon = iPrep < 0 && ws.some((w) => PREP_CON[idioma].has(w));
  }

  const marcaPartes = (lista !== null && lista.length > 0) || (conteo !== null && conteo.conNombre);
  // «dividir» solo no basta: «900 dividido entre 3» es de la calculadora; «divide 600 entre Carlos y Luis» entra por la lista.
  const esR1 = !esR2 && (marcaVerbo || marcaCada || marcaPartes);
  const forma: 'R1' | 'R2' = esR2 ? 'R2' : 'R1';

  if (!esR2 && !esR1) {
    const calc = pz.some(
      (x) => x.p.tipo === 'porcentaje' || x.p.tipo === 'fraccion' || (x.p.tipo === 'operador' && pz.some((y) => y.p.tipo === 'cifra')),
    );
    return noRec(
      'sin_reparto',
      calc
        ? t(
          'La frase no reparte entre partes (no trae verbo de reparto, ni «cada uno», ni partes con nombre o personas): una operación de cifras es de la calculadora.',
          'The sentence does not split among shares (no split verb, no "each", no named shares or people): an operation on figures belongs to the calculator.',
        )
        : t('La frase no reparte ninguna cantidad entre partes.', 'The sentence does not split any amount among shares.'),
      calc ? { dueno: 'calculadora' } : {},
    );
  }

  // ---------------------------------------------------------------- la cadena: reparte y además opera

  const operaciones: string[] = [];
  const restantes = pz.filter((x) => !usadas.has(x.desde) && !(conteo && x === conteo.pz));
  for (const x of restantes) {
    if (x.p.tipo === 'porcentaje') operaciones.push(t('por ciento', 'percent'));
    else if (x.p.tipo === 'fraccion' && !pzR2.has(x)) operaciones.push(x.p.texto === 'mitad' ? 'la mitad' : x.p.texto);
    else if (x.p.tipo === 'operador') {
      const vecinaCifra = restantes.some((y) => y.p.tipo === 'cifra' && (y.hasta === x.desde || y.desde === x.hasta));
      if (vecinaCifra) operaciones.push(x.p.texto);
    } else if (x.p.tipo === 'palabra') {
      const w = x.p.texto;
      const esVerbo = VERBO_CADENA[idioma].has(w) || (idioma === 'es' && w === 'resto' && ['le', 'les', 'me'].includes(ws[x.desde - 1]));
      const esTakeOff = idioma === 'en' && w === 'take' && ['off', 'away', 'out'].includes(ws[x.desde + 1]);
      if ((esVerbo || esTakeOff) && restantes.some((y) => (y.p.tipo === 'cifra' || y.p.tipo === 'fraccion' || y.p.tipo === 'porcentaje') && y.desde > x.desde && y.desde <= x.desde + 5)) {
        operaciones.push(esTakeOff ? `take ${ws[x.desde + 1]}` : w);
      }
    }
  }
  // Repartir una parte entre otras («la mitad para Carlos y el resto entre Luis y yo»).
  for (const pr of partesR2) {
    if (ws.slice(pr.a, pr.b).some((w) => PREP[idioma].has(w))) operaciones.push(t('repartir una parte', 'split a share'));
  }
  if (operaciones.length > 0) {
    const todas = [t('repartir', 'split'), ...operaciones];
    const lista2 = operaciones.map((o) => (idioma === 'es' ? `«${o}»` : `"${o}"`)).join(', ');
    return noRec(
      'cadena',
      t(
        `La frase reparte y además opera (${lista2}): son ${todas.length} operaciones, y este módulo no encadena; quien llama decide. El reparto se pide aquí solo; la operación sobre una parte es de la calculadora (duet/calculadora).`,
        `The sentence splits and also operates (${lista2}): that is ${todas.length} operations, and this module does not chain; the caller decides. The split is asked here alone; the operation on a share belongs to the calculator (duet/calculadora).`,
      ),
      { dueno: 'quien_llama', operaciones: todas },
    );
  }

  // ---------------------------------------------------------------- la cantidad

  // Las cifras dentro de un nombre de la lista o de la R2 están consumidas como nombre; se tratan abajo (partes_no_reconocidas).
  const candidatas = restantes.filter((x): x is Pz & { p: PiezaCifra } => x.p.tipo === 'cifra');
  if (candidatas.length === 0) {
    if (RE_REFERENCIA[idioma].test(n)) {
      return noRec(
        'base_fuera_de_la_frase',
        t(
          'Lo que se reparte no es una cifra de la frase: la cantidad vive en el libro. Quien llama la busca y la pone en la frase; el reparto no lee el libro.',
          'What is being split is not a figure in the sentence: the amount lives in the book. The caller looks it up and puts it in the sentence; the split does not read the book.',
        ),
        { dueno: 'quien_llama' },
      );
    }
    return falta(forma, 'cantidad', t('Falta la cantidad que se reparte: la frase la tiene que traer («900 dólares»).', 'The amount to split is missing: the sentence has to bring it ("900 dollars").'));
  }
  if (candidatas.length > 1) {
    return noRec(
      'cifra_suelta',
      t(
        `La frase trae más de una cifra que podría ser la cantidad (${candidatas.map((c) => `«${c.p.texto}»`).join(', ')}): el reparto solo responde cuando hay una cantidad y, si acaso, el número de partes.`,
        `The sentence has more than one figure that could be the amount (${candidatas.map((c) => `"${c.p.texto}"`).join(', ')}): the split only answers when there is one amount and, at most, the number of shares.`,
      ),
    );
  }
  const cant = candidatas[0].p;
  const T = cant.valor;
  const Tc = T.p * 100n;
  if (Tc % T.q !== 0n) {
    return noRec(
      'cantidad_con_mas_de_dos_decimales',
      t(
        `La cantidad «${cant.texto}» trae más de dos decimales: los montos van a dos decimales, y el reparto no la redondea antes de repartir.`,
        `The amount "${cant.texto}" has more than two decimals: amounts go to two decimals, and the split does not round it before splitting.`,
      ),
    );
  }
  const totalC = Tc / T.q; // centavos
  const moneda = cant.moneda;
  const cifrasLeidas: Cifra[] = pz
    .filter((x): x is Pz & { p: PiezaCifra } => x.p.tipo === 'cifra')
    .map((x) => ({ valor: aNumero(x.p.valor), texto: x.p.texto, lectura: x.p.lectura, moneda: x.p.moneda }));
  const desdeC = (c: bigint): number => Number(c) / 100;
  const txtC = (c: bigint): string => formatearResultado({ centesimos: c, valor: desdeC(c), redondeado: false }, idioma);
  const conMoneda = (s: string) => (moneda ? `${s} ${moneda}` : s);
  const totalTexto = fmt(T);

  const declaraciones: string[] = [
    t(
      'Cuenta hecha solo con la cantidad de la frase: el libro no se lee, y nada se asienta ni se escribe.',
      'Worked out only from the amount in the sentence: the book is not read, and nothing is recorded or written.',
    ),
  ];
  if (cant.lectura !== 'digitos') declaraciones.push(t(`Cantidad leída en palabras: «${cant.texto}» = ${totalTexto}.`, `Amount read from words: "${cant.texto}" = ${totalTexto}.`));
  if (cant.tolerada) declaraciones.push(t(`«${cant.texto}» trae punto con uno o dos dígitos detrás: se leyó como decimal (${totalTexto}).`, `"${cant.texto}" has a comma with one or two digits after it: it was read as a decimal (${totalTexto}).`));
  declaraciones.push(
    moneda
      ? t(`La frase nombra ${moneda}: nada se convierte, y las partes llevan esa moneda.`, `The sentence names ${moneda}: nothing is converted, and the shares carry that currency.`)
      : t('La frase no nombra moneda: las partes van sin moneda.', 'The sentence names no currency: the shares carry none.'),
  );
  if (!lx.fiel) declaraciones.push(t('Los nombres salen normalizados (sin tildes, en minúsculas): la frase trae caracteres que el mapa no siguió.', 'Names come out normalised (no accents, lower case): the sentence has characters the map did not follow.'));

  const declararNombres = (nombres: { nombre: string; norm: string }[]) => {
    declaraciones.push(t('Los nombres quedan como texto: no se buscan en ningún registro.', 'Names stay as text: they are not looked up in any register.'));
    const yo = nombres.filter((x) => YO[idioma].has(x.norm));
    if (yo.length > 0) declaraciones.push(t(`«${yo[0].nombre}» cuenta como una parte.`, `"${yo[0].nombre}" counts as one share.`));
    const vistos = new Map<string, number>();
    for (const x of nombres) vistos.set(x.norm, (vistos.get(x.norm) ?? 0) + 1);
    for (const [k, v] of vistos) {
      if (v > 1) {
        const visible = nombres.find((x) => x.norm === k)!.nombre;
        declaraciones.push(t(`El nombre «${visible}» aparece ${v} veces: cuenta como ${v} partes.`, `The name "${visible}" appears ${v} times: it counts as ${v} shares.`));
      }
    }
  };

  // ---------------------------------------------------------------- R1

  if (!esR2) {
    let N: number;
    let nombres: { nombre: string; norm: string }[] | null = null;
    let origen: 'lista' | 'numero';
    if (conteo) {
      const v = conteo.valor;
      if (v.q !== 1n) {
        return noRec('partes_no_reconocidas', t(`El número de partes («${conteo.pz.p.texto}») no es entero: no se reparte en partes de partes.`, `The number of shares ("${conteo.pz.p.texto}") is not a whole number.`));
      }
      if (v.p === 0n) return falta('R1', 'partes', t('Cero partes no es reparto: falta un número de partes de dos o más.', 'Zero shares is no split: a number of shares of two or more is missing.'));
      N = Number(v.p);
      origen = 'numero';
      if (conteo.pz.p.tipo === 'cifra' && conteo.pz.p.lectura !== 'digitos') {
        declaraciones.push(t(`Número de partes leído en palabras: «${conteo.pz.p.texto}» = ${N}.`, `Number of shares read from words: "${conteo.pz.p.texto}" = ${N}.`));
      }
    } else if (lista) {
      const conCifra = lista.find((x) => pz.some((y) => y.p.tipo === 'cifra' && y.desde >= x.a && y.desde < x.b));
      if (conCifra) {
        return noRec(
          'partes_no_reconocidas',
          t(
            `Un elemento de la lista trae una cifra («${conCifra.nombre}»): el reparto no adivina cuántas partes son.`,
            `An item of the list carries a figure ("${conCifra.nombre}"): the split does not guess how many shares that is.`,
          ),
        );
      }
      const grupo = lista.find((x) => RE_GRUPO[idioma].test(x.norm));
      if (grupo) {
        return falta(
          'R1',
          'partes',
          t(`«${grupo.nombre}» no dice cuántas partes son: falta el número de partes.`, `"${grupo.nombre}" does not say how many shares that is: the number of shares is missing.`),
        );
      }
      N = lista.length;
      nombres = lista;
      origen = 'lista';
    } else if (listaCon) {
      return noRec(
        'partes_no_reconocidas',
        t(
          '«con» no dice si quien habla entra en el reparto: el reparto no adivina cuántas partes son. Con «entre … y yo» sí se lee.',
          '"with" does not say whether the speaker is part of the split: the split does not guess how many shares there are. "between … and me" is read.',
        ),
      );
    } else {
      return falta('R1', 'partes', t('Falta entre cuántas partes se reparte: la frase tiene que nombrarlas («entre Carlos, Luis y yo») o decir cuántas son («entre los 4»).', 'The number of shares is missing: the sentence has to name them ("between Carlos, Luis and me") or say how many ("four ways").'));
    }
    if (N === 1) {
      return noRec(
        'una_sola_parte',
        t(
          'Una sola parte no es reparto: la cantidad entera queda en esa parte. Para sacar una fracción de una cifra está la calculadora.',
          'A single share is no split: the whole amount stays in that share. To take a fraction of a figure there is the calculator.',
        ),
      );
    }
    const Nb = BigInt(N);
    const porParteC = totalC / Nb; // cortado hacia abajo (la cantidad no es negativa en la lectura)
    const sobranteC = totalC - porParteC * Nb;
    const exactoParte = fraccion(T.p, T.q * Nb);
    const redondeado = sobranteC !== 0n;
    const partes: Parte[] = Array.from({ length: N }, (_, i) => ({
      nombre: nombres ? nombres[i].nombre : null,
      fraccion: null,
      fraccionLeida: null,
      calculada: false,
      monto: desdeC(porParteC),
      exacto: exactoTexto(exactoParte),
      redondeado,
    }));
    if (nombres) declararNombres(nombres);
    if (redondeado) {
      declaraciones.push(
        t(
          `${totalTexto} entre ${N} no es exacto a dos decimales (exacto: ${exactoTexto(exactoParte)} por parte): cada parte se corta hacia abajo al centavo, ${txtC(porParteC)}, y sobran ${txtC(sobranteC)}, que no se reparten ni se cargan a nadie: quién los lleva lo decide la persona.`,
          `${totalTexto} split ${N} ways is not exact to two decimals (exact: ${exactoTexto(exactoParte)} per share): each share is cut down to the cent, ${txtC(porParteC)}, and ${txtC(sobranteC)} is left over, neither split nor loaded on anyone: who takes it is the person's call.`,
        ),
      );
    }
    const quien = nombres ? ` (${nombres.map((x) => x.nombre).join(', ')})` : '';
    const resumen = t(
      `${conMoneda(totalTexto)} entre ${N}${quien}: tocan ${txtC(porParteC)} a cada uno${redondeado ? ` y sobran ${txtC(sobranteC)}` : '; no sobra nada'}.`,
      `${conMoneda(totalTexto)} split ${N} ways${quien}: each gets ${txtC(porParteC)}${redondeado ? `, and ${txtC(sobranteC)} is left over` : '; nothing is left over'}.`,
    );
    const out: ResultadoRepartido = {
      estado: 'repartido',
      idioma,
      forma: 'R1',
      origenPartes: origen,
      total: desdeC(totalC),
      totalTexto,
      moneda,
      numeroPartes: N,
      porParte: desdeC(porParteC),
      partes,
      reconciliacion: {
        sumaPartes: desdeC(porParteC * Nb),
        sobrante: desdeC(sobranteC),
        sinAsignar: 0,
        total: desdeC(totalC),
        cierra: porParteC * Nb + sobranteC === totalC,
      },
      cifras: cifrasLeidas,
      declaraciones,
      resumen,
    };
    return out;
  }

  // ---------------------------------------------------------------- R2

  const vacio = partesR2.find((x) => x.nombre === '');
  if (vacio) {
    return noRec('partes_no_reconocidas', t('Una fracción no dice para quién es: el reparto no adivina el nombre.', 'A fraction does not say who it is for: the split does not guess the name.'));
  }
  const nombreConCifra = partesR2.find((x) => pz.some((y) => y.p.tipo === 'cifra' && y.desde >= x.a && y.desde < x.b));
  if (nombreConCifra) {
    return noRec(
      'partes_no_reconocidas',
      t(`El nombre de una parte trae una cifra («${nombreConCifra.nombre}»): el reparto no adivina.`, `The name of a share carries a figure ("${nombreConCifra.nombre}"): the split does not guess.`),
    );
  }
  const restos = partesR2.filter((x) => x.fr === null);
  if (restos.length > 1) {
    return noRec('partes_no_reconocidas', t('La frase da «el resto» a dos partes: no se sabe cómo partirlo.', 'The sentence gives "the rest" to two shares: it is not known how to divide it.'));
  }
  if (partesR2.length === 1) {
    return noRec(
      'una_sola_parte',
      t(
        'Una sola parte no es reparto: la fracción de una cifra para una sola persona es la cuenta de la calculadora («la mitad de 900»).',
        'A single share is no split: a fraction of a figure for one person is the calculator\'s operation ("half of 900").',
      ),
    );
  }
  const nombradas = partesR2.filter((x) => x.fr !== null);
  let suma: Exacto = entero(0);
  for (const x of nombradas) suma = sumar(suma, fraccion(BigInt(x.fr!.num), BigInt(x.fr!.den)));
  const uno = entero(1);
  const diff = restar(suma, uno);
  const leidaFr = (x: ParteLeida) => {
    const tx = x.fr!.texto;
    return idioma === 'es' && tx === 'mitad' ? 'la mitad' : tx;
  };
  if (diff.p > 0n) {
    const montoExceso = multiplicar(T, diff);
    const leidas = nombradas.map(leidaFr).join(' + ');
    return noRec(
      'fracciones_exceden_el_entero',
      t(
        `Las fracciones nombradas (${leidas}) suman ${exactoTexto(suma)}: pasan del entero por ${exactoTexto(diff)}, ${fmt(montoExceso)} de ${totalTexto}. No hay reparto: una parte negativa no se inventa.`,
        `The named fractions (${leidas}) add up to ${exactoTexto(suma)}: they exceed the whole by ${exactoTexto(diff)}, ${fmt(montoExceso)} of ${totalTexto}. There is no split: a negative share is not invented.`,
      ),
      { exceso: { fraccion: exactoTexto(diff), monto: redondear2(montoExceso).valor } },
    );
  }
  // Cada parte nombrada: su cifra exacta, cortada hacia abajo al centavo.
  const partes: Parte[] = [];
  let sumaNombradasC = 0n;
  let redondeoNombradas: Exacto = entero(0);
  const montosNombrados = new Map<ParteLeida, bigint>();
  for (const x of nombradas) {
    const f = fraccion(BigInt(x.fr!.num), BigInt(x.fr!.den));
    const ex = multiplicar(T, f);
    const c = (ex.p * 100n) / ex.q;
    sumaNombradasC += c;
    redondeoNombradas = sumar(redondeoNombradas, restar(ex, fraccion(c, 100n)));
    montosNombrados.set(x, c);
  }
  const resto = restos[0] ?? null;
  const fraccionResto = restar(uno, suma); // ≥ 0
  let restoC = 0n;
  let sinAsignarC = 0n;
  if (resto) {
    restoC = esCero(fraccionResto) ? 0n : totalC - sumaNombradasC;
  } else if (!esCero(fraccionResto)) {
    const ex = multiplicar(T, fraccionResto);
    sinAsignarC = (ex.p * 100n) / ex.q;
  }
  const sobranteC = totalC - sumaNombradasC - restoC - sinAsignarC;
  for (const x of partesR2) {
    if (x.fr) {
      const f = fraccion(BigInt(x.fr.num), BigInt(x.fr.den));
      const ex = multiplicar(T, f);
      const c = montosNombrados.get(x)!;
      partes.push({ nombre: x.nombre, fraccion: exactoTexto(f), fraccionLeida: leidaFr(x), calculada: false, monto: desdeC(c), exacto: exactoTexto(ex), redondeado: c * ex.q !== ex.p * 100n });
    } else {
      const ex = multiplicar(T, fraccionResto);
      partes.push({
        nombre: x.nombre,
        fraccion: null,
        fraccionLeida: idioma === 'es' ? 'el resto' : 'the rest',
        calculada: true,
        monto: desdeC(restoC),
        exacto: exactoTexto(ex),
        redondeado: restoC * ex.q !== ex.p * 100n,
      });
    }
  }
  declararNombres(partesR2.map((x) => ({ nombre: x.nombre, norm: x.nombreNorm })));
  for (const x of nombradas) {
    const p = partes[partesR2.indexOf(x)];
    if (p.redondeado) {
      declaraciones.push(
        t(
          `${p.fraccionLeida} de ${totalTexto} es ${p.exacto} exacto: se corta hacia abajo al centavo, ${txtC(montosNombrados.get(x)!)}.`,
          `${p.fraccionLeida} of ${totalTexto} is ${p.exacto} exactly: it is cut down to the cent, ${txtC(montosNombrados.get(x)!)}.`,
        ),
      );
    }
  }
  if (resto) {
    const nombreResto = resto.nombre;
    if (esCero(fraccionResto)) {
      declaraciones.push(
        t(
          `Las fracciones nombradas suman exactamente el entero: el resto (para ${nombreResto}) es cero.`,
          `The named fractions add up to exactly the whole: the rest (for ${nombreResto}) is zero.`,
        ),
      );
    } else {
      declaraciones.push(
        t(
          `El resto (para ${nombreResto}) es calculado: ${totalTexto} menos las partes nombradas a dos decimales = ${txtC(restoC)}.${esCero(redondeoNombradas) ? '' : ` Su valor exacto sería ${exactoTexto(multiplicar(T, fraccionResto))}; lo que el corte al centavo quitó a las partes nombradas (${exactoTexto(redondeoNombradas)}) queda dentro del resto, porque el resto es lo que queda.`}`,
          `The rest (for ${nombreResto}) is calculated: ${totalTexto} minus the named shares at two decimals = ${txtC(restoC)}.${esCero(redondeoNombradas) ? '' : ` Its exact value would be ${exactoTexto(multiplicar(T, fraccionResto))}; what cutting to the cent took from the named shares (${exactoTexto(redondeoNombradas)}) stays inside the rest, because the rest is what is left.`}`,
        ),
      );
    }
  } else if (sinAsignarC > 0n) {
    declaraciones.push(
      t(
        `Las fracciones nombradas cubren ${exactoTexto(suma)} del total: quedan ${txtC(sinAsignarC)} sin asignar, que no se dan a nadie (la frase no dice «el resto»).`,
        `The named fractions cover ${exactoTexto(suma)} of the total: ${txtC(sinAsignarC)} is left unassigned and given to nobody (the sentence does not say "the rest").`,
      ),
    );
  }
  if (sobranteC > 0n) {
    declaraciones.push(
      t(
        `Por el corte al centavo sobran ${txtC(sobranteC)}, que no se reparten ni se cargan a nadie: quién los lleva lo decide la persona.`,
        `Cutting to the cent leaves ${txtC(sobranteC)} over, neither split nor loaded on anyone: who takes it is the person's call.`,
      ),
    );
  }
  const sumaPartesC = sumaNombradasC + restoC;
  const cierra = sumaPartesC + sobranteC + sinAsignarC === totalC;
  declaraciones.push(
    t(
      `Reconciliación: partes ${txtC(sumaPartesC)}${sinAsignarC > 0n ? ` + sin asignar ${txtC(sinAsignarC)}` : ''}${sobranteC > 0n ? ` + sobrante ${txtC(sobranteC)}` : ''} = ${totalTexto}.`,
      `Reconciliation: shares ${txtC(sumaPartesC)}${sinAsignarC > 0n ? ` + unassigned ${txtC(sinAsignarC)}` : ''}${sobranteC > 0n ? ` + left over ${txtC(sobranteC)}` : ''} = ${totalTexto}.`,
    ),
  );
  const lineas = partes.map((p) => `${p.nombre} ${txtC(BigInt(Math.round(p.monto * 100)))} (${p.fraccionLeida}${p.calculada ? t(', calculado', ', calculated') : ''})`).join(', ');
  const cola = [
    sinAsignarC > 0n ? t(`quedan ${txtC(sinAsignarC)} sin asignar`, `${txtC(sinAsignarC)} unassigned`) : '',
    sobranteC > 0n ? t(`sobran ${txtC(sobranteC)}`, `${txtC(sobranteC)} left over`) : '',
  ].filter(Boolean);
  const resumen = t(
    `De ${conMoneda(totalTexto)}: ${lineas}; ${cola.length ? cola.join(' y ') : 'no sobra nada'}.`,
    `Out of ${conMoneda(totalTexto)}: ${lineas}; ${cola.length ? cola.join(' and ') : 'nothing is left over'}.`,
  );
  const out: ResultadoRepartido = {
    estado: 'repartido',
    idioma,
    forma: 'R2',
    origenPartes: 'fracciones',
    total: desdeC(totalC),
    totalTexto,
    moneda,
    numeroPartes: partes.length,
    porParte: null,
    partes,
    reconciliacion: {
      sumaPartes: desdeC(sumaPartesC),
      sobrante: desdeC(sobranteC),
      sinAsignar: desdeC(sinAsignarC),
      total: desdeC(totalC),
      cierra,
    },
    cifras: cifrasLeidas,
    declaraciones,
    resumen,
  };
  return out;
}

