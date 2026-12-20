import { leerCifra } from './lectores/cifras/index.ts';
import { leerFecha } from './lectores/fechas/index.ts';
import { aIso, lunesDeSemana, parsearIso, sumarDias } from './lectores/fechas/calendario.ts';
import { leerRango } from './lectores/rangos/index.ts';
import { leerCantidadRelativa } from './lectores/relativas/index.ts';
import { leerCorreccion } from './lectores/correcciones/index.ts';
import { leerModalidad } from './lectores/modalidad/index.ts';
import { clausulasDe, plegar, tokensDe } from './normalizar.ts';
import type { Idioma, LectorId, OpcionesComponer, SegmentoComposicion } from './tipos.ts';

type Seg = SegmentoComposicion;

function leerCon(lector: LectorId, texto: string, idioma: Idioma, hoy: string): unknown {
  switch (lector) {
    case 'cifras': return leerCifra(texto, idioma);
    case 'fechas': return leerFecha(texto, { hoy, idioma });
    case 'rangos': return leerRango(texto, idioma);
    case 'relativas': return leerCantidadRelativa(texto, idioma);
    case 'correcciones': return leerCorreccion(texto, idioma);
  }
}

const ORDEN: LectorId[] = ['rangos', 'fechas', 'cifras', 'relativas', 'correcciones'];

/** Todas las lecturas enteras de un texto, una por lector que lee. */
function lecturasEnteras(texto: string, idioma: Idioma, hoy: string): Seg[] {
  const segs: Seg[] = [];
  for (const lector of ORDEN) {
    const lectura = leerCon(lector, texto, idioma, hoy);
    if (lectura !== null && lectura !== undefined) segs.push({ lector, fragmento: plegar(texto), lectura });
  }
  return segs;
}

/* ---------- marcas de corrección ---------- */

const MARCAS: string[][] = [
  ['mejor', 'dicho'], ['quiero', 'decir'], ['en', 'realidad'],
  ['no', 'eran'], ['no', 'era'], ['no', 'fueron'], ['no', 'fue'], ['no', 'es'], ['no', 'it', 'was'],
  ['i', 'mean'], ['make', 'that'], ['make', 'it'],
  ['corrijo'], ['correccion'], ['correction'], ['actually'],
  ['eran'], ['era'], ['fueron'], ['fue'],
];

function marcasEn(t: string[]): { i: number; len: number }[] {
  const marcas: { i: number; len: number }[] = [];
  let i = 0;
  while (i < t.length) {
    let mejor: number = 0;
    for (const m of MARCAS) {
      if (m.length > mejor && i + m.length <= t.length && m.every((w, k) => t[i + k] === w)) mejor = m.length;
    }
    if (mejor > 0) {
      marcas.push({ i, len: mejor });
      i += mejor;
    } else {
      i++;
    }
  }
  return marcas;
}

/** La carga de una sustitución trae otra marca: hay segunda corrección dentro. */
function cargaConSegundaMarca(seg: Seg): boolean {
  if (seg.lector !== 'correcciones') return false;
  const l = seg.lectura as { tipo?: string; nuevo?: string };
  if (l.tipo !== 'sustitucion' || typeof l.nuevo !== 'string') return false;
  return marcasEn(tokensDe(l.nuevo)).some((m) => m.i >= 1);
}

/* ---------- patrones de fragmento (cruzan cláusulas) ---------- */

function tokensEnteros(frase: string): string[] {
  return tokensDe(clausulasDe(frase).join(' '));
}

function fragmentoEntero(frase: string): string {
  return clausulasDe(frase).join(', ');
}

/** «it was not X, it was Y»: la corrección inglesa con negación. */
function patronEraNoEra(frase: string, idioma: Idioma): Seg | null {
  if (idioma !== 'en') return null;
  const t = tokensEnteros(frase);
  for (let i = 0; i + 2 < t.length; i++) {
    if (t[i] === 'it' && t[i + 1] === 'was' && t[i + 2] === 'not') {
      for (let j = i + 3; j + 1 < t.length; j++) {
        if (t[j] === 'it' && t[j + 1] === 'was') {
          const rechazado = t.slice(i + 3, j).join(' ');
          const nuevo = t.slice(j + 2).join(' ');
          if (nuevo.length > 0 && leerCifra(rechazado, idioma) !== null) {
            return { lector: 'correcciones', fragmento: fragmentoEntero(frase), lectura: { tipo: 'sustitucion', nuevo } };
          }
        }
      }
    }
  }
  return null;
}

/** «…, no wait, Y» / «…, no, espera, Y»: la corrección con pausa. */
function patronPausa(frase: string, idioma: Idioma): Seg | null {
  const t = tokensEnteros(frase);
  for (let i = 0; i + 1 < t.length; i++) {
    const esPausa = (t[i] === 'no' && t[i + 1] === 'wait') || (t[i] === 'no' && t[i + 1] === 'espera');
    if (!esPausa) continue;
    const nuevo = t.slice(i + 2).join(' ');
    if (nuevo.length === 0 || leerCifra(nuevo, idioma) === null) continue;
    const antes = t.slice(0, i).some((tok) => leerCifra(tok, idioma) !== null);
    if (!antes) continue;
    return { lector: 'correcciones', fragmento: fragmentoEntero(frase), lectura: { tipo: 'sustitucion', nuevo } };
  }
  return null;
}

/* ---------- período de días de semana ---------- */

const DIAS_ES: Record<string, number> = {
  lunes: 0, martes: 1, miercoles: 2, jueves: 3, viernes: 4, sabado: 5, domingo: 6,
};
const DIAS_EN: Record<string, number> = {
  monday: 0, tuesday: 1, wednesday: 2, thursday: 3, friday: 4, saturday: 5, sunday: 6,
};

function periodoSemana(t: string[], idioma: Idioma, hoy: string): { desde: string; hasta: string } | null {
  const dias = idioma === 'es' ? DIAS_ES : DIAS_EN;
  let a: number | undefined;
  let b: number | undefined;
  if (idioma === 'es' && t.length === 4 && t[0] === 'de' && t[2] === 'a') {
    a = dias[t[1]!]; b = dias[t[3]!];
  } else if (idioma === 'es' && t.length === 3 && t[1] === 'a') {
    a = dias[t[0]!]; b = dias[t[2]!];
  } else if (idioma === 'en' && t.length === 3 && t[1] === 'to') {
    a = dias[t[0]!]; b = dias[t[2]!];
  }
  if (a === undefined || b === undefined || b < a) return null;
  const hoyCivil = parsearIso(hoy);
  if (hoyCivil === null) return null;
  const lunes = lunesDeSemana(hoyCivil);
  if (lunes === null) return null;
  const desde = sumarDias(lunes, a);
  const hasta = sumarDias(lunes, b);
  if (desde === null || hasta === null) return null;
  return { desde: aIso(desde), hasta: aIso(hasta) };
}

/* ---------- relativas anidadas ---------- */

function reducir(n: number, d: number): { numerador: number; denominador: number } {
  let a = Math.abs(n);
  let b = Math.abs(d);
  while (b !== 0) { const r = a % b; a = b; b = r; }
  const g = a === 0 ? 1 : a;
  return { numerador: n / g, denominador: d / g };
}

function relativasAnidadas(t: string[], idioma: Idioma, texto: string): Seg | null {
  for (let j = 1; j + 1 < t.length; j++) {
    if (t[j] !== 'de') continue;
    const izq = leerCantidadRelativa(t.slice(0, j).join(' '), idioma);
    const der = leerCantidadRelativa(t.slice(j + 1).join(' '), idioma);
    if (izq !== null && der !== null) {
      const prod = reducir(izq.numerador * der.numerador, izq.denominador * der.denominador);
      return { lector: 'relativas', fragmento: texto, lectura: prod };
    }
  }
  return null;
}

/* ---------- segmentación por marcas de corrección ---------- */

function leerPiezaCorreccion(tokens: string[], idioma: Idioma): unknown {
  const texto = tokens.join(' ');
  const directa = leerCorreccion(texto, idioma);
  if (directa !== null) return directa;
  // «fueron 300» / «fue el martes»: el verbo de ser lejano no
  // es marca del lector de correcciones, pero como pieza de
  // una segmentación sí abre sustitución.
  if ((tokens[0] === 'fueron' || tokens[0] === 'fue') && tokens.length >= 2) {
    return { tipo: 'sustitucion', nuevo: tokens.slice(1).join(' ') };
  }
  return null;
}

function segmentarCorrecciones(t: string[], idioma: Idioma, texto: string): Seg[] | null {
  const marcas = marcasEn(t);
  if (marcas.length === 0) return null;
  if (marcas[0]!.i !== 0) return null; // la cabeza se compone por tramos, no aquí
  const segs: Seg[] = [];
  for (let k = 0; k < marcas.length; k++) {
    const desde = marcas[k]!.i;
    const hasta = k + 1 < marcas.length ? marcas[k + 1]!.i : t.length;
    let pieza = t.slice(desde, hasta);
    // La «y» que cuelga al final de una pieza es del corte, no de la carga.
    if (pieza.length >= 2 && (pieza[pieza.length - 1] === 'y' || pieza[pieza.length - 1] === 'and')) {
      pieza = pieza.slice(0, -1);
    }
    const lectura = leerPiezaCorreccion(pieza, idioma);
    if (lectura === null) return null;
    segs.push({ lector: 'correcciones', fragmento: pieza.join(' '), lectura });
  }
  void texto;
  return segs;
}

/** Colapso de ranura: sustituciones seguidas con carga de cifra son la misma ranura; manda la última. */
function colapsarRanura(segs: Seg[], fragmento: string, idioma: Idioma): Seg[] {
  if (segs.length < 2) return segs;
  const todasCifra = segs.every((s) => {
    const l = s.lectura as { tipo?: string; nuevo?: string };
    return s.lector === 'correcciones' && l.tipo === 'sustitucion' &&
      typeof l.nuevo === 'string' && leerCifra(l.nuevo, idioma) !== null;
  });
  if (!todasCifra) return segs;
  const ultima = segs[segs.length - 1]!;
  return [{ lector: 'correcciones', fragmento, lectura: ultima.lectura }];
}

/* ---------- extracción de tramos ---------- */

const PELIGRO = new Set(['entre', 'between']);
const MONEDAS_PALABRA = new Set([
  'dolares', 'dolar', 'dollars', 'dollar', 'pesos', 'peso', 'euros', 'euro',
  'libras', 'libra', 'cordobas', 'usd', 'eur',
]);
const ESCALAS = new Set(['mil', 'millon', 'millones', 'thousand', 'million', 'millions']);

/**
 * Una ventana de cifras que se parte en dos números con
 * escala («mil y dos mil») no es una cifra: es el corte de
 * dos movimientos que el lector de cifras, sobre su
 * fragmento, no puede ver. La ventana se rechaza y la
 * extracción toma las dos cifras por separado.
 */
function ventanaCifrasPartida(ventana: string[], siguiente: string | undefined, idioma: Idioma): boolean {
  for (let j = 1; j + 1 < ventana.length; j++) {
    if (ventana[j] !== 'y' && ventana[j] !== 'and') continue;
    const izq = ventana.slice(0, j).join(' ');
    const der = ventana.slice(j + 1);
    // La derecha trae su escala, o la escala viene pegada
    // tras la ventana («mil y dos | mil»: el «dos» es de la
    // segunda cifra, no de la primera).
    const conEscala = der.some((tok) => ESCALAS.has(tok)) ||
      (siguiente !== undefined && ESCALAS.has(siguiente));
    if (!conEscala) continue;
    if (leerCifra(izq, idioma) !== null && leerCifra(der.join(' '), idioma) !== null) return true;
  }
  return false;
}

interface Tramos {
  segs: Seg[];
  residuo: string[];
}

function tramosDe(t: string[], idioma: Idioma, hoy: string): Tramos {
  const segs: Seg[] = [];
  const residuo: string[] = [];
  let i = 0;
  while (i < t.length) {
    let hallado: Seg | null = null;
    let largo = 0;
    for (let len = t.length - i; len >= 1 && hallado === null; len--) {
      const ventanaToks = t.slice(i, i + len);
      const ventana = ventanaToks.join(' ');
      for (const lector of ORDEN) {
        if (lector === 'correcciones') continue;
        let lectura = leerCon(lector, ventana, idioma, hoy);
        if (lectura === null || lectura === undefined) continue;
        // Los períodos de fechas no cortan cláusulas de
        // asiento: «esta semana» dentro de un dictado es
        // residuo, no segmento. El período compone entero
        // (periodoSemana) o no compone.
        if (lector === 'fechas' && typeof lectura === 'object' && 'desde' in (lectura as object)) continue;
        if (lector === 'cifras') {
          if (ventanaCifrasPartida(ventanaToks, t[i + len], idioma)) continue;
          // La palabra de moneda que cierra la ventana es del
          // asiento, no de la cifra, cuando la cifra lee
          // entera sin ella y con el mismo valor.
          const ultimo = ventanaToks[ventanaToks.length - 1]!;
          if (ventanaToks.length >= 2 && MONEDAS_PALABRA.has(ultimo)) {
            const corta = ventanaToks.slice(0, -1).join(' ');
            const lecturaCorta = leerCifra(corta, idioma) as { valor?: number } | null;
            const conMoneda = lectura as { valor?: number };
            if (lecturaCorta !== null && lecturaCorta.valor === conMoneda.valor) {
              lectura = lecturaCorta;
              hallado = { lector, fragmento: corta, lectura };
              largo = len - 1;
              break;
            }
          }
        }
        hallado = { lector, fragmento: ventana, lectura };
        largo = len;
        break;
      }
    }
    if (hallado !== null) {
      segs.push(hallado);
      i += largo;
    } else {
      residuo.push(t[i]!);
      i++;
    }
  }
  return { segs, residuo };
}

function residuoLimpio(residuo: string[]): boolean {
  if (residuo.some((tok) => PELIGRO.has(tok))) return false;
  if (marcasEn(residuo).length > 0) return false;
  return true;
}

function extraerTramos(t: string[], idioma: Idioma, hoy: string, textoClausula: string, fraseOriginal: string): Seg[] | null {
  const { segs, residuo } = tramosDe(t, idioma, hoy);
  if (!residuoLimpio(residuo)) return null;
  if (segs.length === 0) {
    // Una cláusula que pregunta y no trae dato se cae de la
    // composición: la pregunta la contesta quien compone.
    if (leerModalidad(fraseOriginal, idioma) === 'pregunta' || leerModalidad(textoClausula, idioma) === 'pregunta') return [];
    return null;
  }
  return segs;
}

/* ---------- composición de una cláusula ---------- */

function componerClausula(textoCrudo: string, idioma: Idioma, hoy: string, fraseOriginal: string): Seg[] | null {
  let t = tokensDe(textoCrudo);
  if (t.length === 0) return [];
  // La conjunción que abre la cláusula es residuo del corte
  // por la coma («…, y era en efectivo»): se aparta.
  if (t[0] === 'y' || t[0] === 'and') t = t.slice(1);
  if (t.length === 0) return [];
  const texto = t.join(' ');
  // Golpes sueltos que no componen nada: el «no» de la
  // corrección en dos respiros y la cortesía que quedó sola.
  if (t.length === 1 && (t[0] === 'no' || t[0] === 'perdon' || t[0] === 'sorry')) return [];

  const periodo = periodoSemana(t, idioma, hoy);
  if (periodo !== null) return [{ lector: 'fechas', fragmento: texto, lectura: periodo }];

  const enteras = lecturasEnteras(texto, idioma, hoy);
  if (enteras.length === 1 && !cargaConSegundaMarca(enteras[0]!)) return enteras;
  if (enteras.length > 1) return null;

  // Una cláusula que abre con rango lee su rango al frente y
  // exige que el resto sea residuo limpio sin segmentos: un
  // número colgando tras el rango («entre 100 y 200 y 300»)
  // no es otro asiento, es ambigüedad, y la cláusula calla.
  if (t[0] === 'entre' || t[0] === 'between') {
    for (let len = t.length; len >= 2; len--) {
      const ventana = t.slice(0, len).join(' ');
      const lectura = leerRango(ventana, idioma);
      if (lectura !== null) {
        const resto = tramosDe(t.slice(len), idioma, hoy);
        if (resto.segs.length === 0 && residuoLimpio(resto.residuo)) {
          return [{ lector: 'rangos', fragmento: ventana, lectura }];
        }
        return null;
      }
    }
    return null;
  }

  const segCorr = segmentarCorrecciones(t, idioma, texto);
  if (segCorr !== null) return colapsarRanura(segCorr, texto, idioma);

  const anidadas = relativasAnidadas(t, idioma, texto);
  if (anidadas !== null) return [anidadas];

  return extraerTramos(t, idioma, hoy, texto, fraseOriginal);
}

/* ---------- la boca ---------- */

const VERBOS_ASIENTO = new Set(['anota', 'anotar', 'log', 'pon', 'put']);

export function leerComposicion(
  frase: string,
  idioma: Idioma,
  opciones: OpcionesComponer,
): SegmentoComposicion[] | null {
  if (idioma !== 'es' && idioma !== 'en') return null;
  if (typeof frase !== 'string' || typeof opciones?.hoy !== 'string') return null;
  const hoy = opciones.hoy;
  if (tokensEnteros(frase).length === 0) return null;

  const p1 = patronEraNoEra(frase, idioma);
  if (p1 !== null) return [p1];
  const p2 = patronPausa(frase, idioma);
  if (p2 !== null) return [p2];

  // El paso entero solo manda en fragmentos de una cláusula:
  // con comas de pausa, la lectura entera de un lector puede
  // tragar la cláusula siguiente en su carga o su objetivo.
  if (clausulasDe(frase).length === 1) {
    const enteras = lecturasEnteras(frase, idioma, hoy);
    if (enteras.length === 1 && !cargaConSegundaMarca(enteras[0]!)) return enteras;
    if (enteras.length > 1) return null;
  }

  // Cláusulas por la coma; la cortesía sola se pega a la siguiente.
  const crudas = clausulasDe(frase);
  const textos: string[] = [];
  for (let k = 0; k < crudas.length; k++) {
    const tk = tokensDe(crudas[k]!);
    if (tk.length === 1 && (tk[0] === 'perdon' || tk[0] === 'sorry') && k + 1 < crudas.length) {
      crudas[k + 1] = crudas[k] + ', ' + crudas[k + 1];
      continue;
    }
    textos.push(crudas[k]!);
  }

  const porClausula: { primera: string; segs: Seg[] }[] = [];
  for (const texto of textos) {
    const segs = componerClausula(texto, idioma, hoy, frase);
    if (segs === null) return null;
    const primera = tokensDe(texto)[0] ?? '';
    porClausula.push({ primera, segs });
  }

  // Colapso de asientos duplicados: el mismo verbo de asiento
  // con una sola cifra, repetido, es el mismo asiento dicho
  // dos veces; manda el último (T-06).
  const ultimaPorVerbo = new Map<string, number>();
  porClausula.forEach((c, idx) => {
    if (c.segs.length === 1 && c.segs[0]!.lector === 'cifras' && VERBOS_ASIENTO.has(c.primera)) {
      ultimaPorVerbo.set(c.primera, idx);
    }
  });
  const vivas = porClausula.filter((c, idx) => {
    if (c.segs.length === 1 && c.segs[0]!.lector === 'cifras' && VERBOS_ASIENTO.has(c.primera)) {
      return ultimaPorVerbo.get(c.primera) === idx;
    }
    return true;
  });

  const todos = vivas.flatMap((c) => c.segs);

  // Anulación: una sustitución seguida de su confirmación
  // («200 está bien») deja el dato original en pie: ningún
  // acto neto sale (MC-07).
  const clausulaFinal = textos.length > 0 ? tokensDe(textos[textos.length - 1]!) : [];
  if (clausulaFinal.length >= 3) {
    const cola = clausulaFinal.slice(-2).join(' ');
    if (cola === 'esta bien' || cola === 'is fine' || cola === 'is ok') {
      const confirmado = clausulaFinal.slice(0, -2).join(' ');
      const haySustitucion = todos.some((s) => {
        const l = s.lectura as { tipo?: string; nuevo?: string };
        return s.lector === 'correcciones' && l.tipo === 'sustitucion' && l.nuevo === confirmado;
      });
      if (haySustitucion) return null;
    }
  }

  if (todos.length === 0) return null;

  // Colapso de ranura entre cláusulas (T-01).
  return colapsarRanura(todos, fragmentoEntero(frase), idioma);
}
