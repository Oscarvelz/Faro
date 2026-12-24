// Léxico del reparto: la frase normalizada con su mapa a la frase original, y sus fichas (palabras) con la coma
// que las sigue. Nuevo. Hace falta para dos cosas que la lectura copiada no guarda: dónde acaba un nombre de la
// lista (la coma) y el nombre tal como se escribió («José», «mí»), porque los nombres quedan como texto.
// `fichas(...).map(f => f.w)` da lo mismo que `palabras(n)` de la lectura copiada: la prueba lexico.test.ts lo comprueba.

import { sigueACiento } from './cifras.ts';
import { normalizar } from './texto.ts';
import type { Idioma } from './tipos.ts';

export interface Ficha {
  /** La palabra normalizada, como la da `palabras` («%» para «por ciento», «percent», «%»). */
  readonly w: string;
  /** Dónde empieza y acaba (sin incluir) en la frase original. */
  readonly ini: number;
  readonly fin: number;
  /** true si una coma la sigue en la frase. */
  readonly coma: boolean;
}

export interface Lectura {
  /** La frase normalizada (igual a `normalizar(frase)`). */
  readonly n: string;
  readonly fichas: readonly Ficha[];
  /** true si el mapa reproduce `normalizar(frase)`; si no, los nombres salen normalizados (y se declara). */
  readonly fiel: boolean;
}

interface Car {
  readonly c: string;
  readonly ini: number;
  readonly fin: number;
}

/** La normalización de `normalizar`, carácter a carácter, guardando de qué carácter original sale cada uno. */
function normalizarConMapa(texto: string): Car[] {
  const crudos: Car[] = [];
  let idx = 0;
  for (const ch of texto) {
    const d = ch
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[\u2018\u2019\u00b4`]/g, "'")
      .replace(/[\u201c\u201d«»"]/g, ' ')
      .replace(/[¿?¡!;:]/g, ' ');
    for (const x of d) crudos.push({ c: x, ini: idx, fin: idx + ch.length });
    idx += ch.length;
  }
  const out: Car[] = [];
  for (const k of crudos) {
    if (/\s/.test(k.c)) {
      if (out.length > 0 && out[out.length - 1].c !== ' ') out.push({ c: ' ', ini: k.ini, fin: k.fin });
    } else out.push(k);
  }
  while (out.length > 0 && out[out.length - 1].c === ' ') out.pop();
  return out;
}

const ES_LETRA = /[a-z]/;

/** La frase leída: normalizada, en fichas, con comas y mapa al original. */
export function leer(frase: string, idioma: Idioma): Lectura {
  let cs = normalizarConMapa(frase);
  const n = cs.map((k) => k.c).join('');
  const fiel = n === normalizar(frase);

  // Como `palabras`: «por favor», «porfa», «please» fuera; guion entre letras = espacio; «%» suelto.
  const quitar = /(^|\s)(por favor|porfa|please)(?=\s|$)/g;
  const borrar = new Set<number>();
  for (const m of n.matchAll(quitar)) {
    const desde = m.index! + m[1].length;
    for (let k = desde; k < desde + m[2].length; k++) borrar.add(k);
  }
  const cs2: Car[] = [];
  cs.forEach((k, i) => {
    if (borrar.has(i)) {
      cs2.push({ c: ' ', ini: k.ini, fin: k.fin });
      return;
    }
    if (k.c === '-' && ES_LETRA.test(cs[i - 1]?.c ?? '') && ES_LETRA.test(cs[i + 1]?.c ?? '')) {
      cs2.push({ c: ' ', ini: k.ini, fin: k.fin });
      return;
    }
    if (k.c === '%') {
      cs2.push({ c: ' ', ini: k.ini, fin: k.ini }, k, { c: ' ', ini: k.fin, fin: k.fin });
      return;
    }
    cs2.push(k);
  });
  cs = cs2;

  // Fichas crudas: separadas por espacio; se quitan «(» delante y «.,)» detrás, guardando si había coma.
  const crudas: Ficha[] = [];
  let actual: Car[] = [];
  const cerrar = () => {
    if (actual.length === 0) return;
    let a = 0;
    let b = actual.length;
    while (a < b && actual[a].c === '(') a++;
    let coma = false;
    while (b > a && /[.,)]/.test(actual[b - 1].c)) {
      if (actual[b - 1].c === ',') coma = true;
      b--;
    }
    if (b > a) {
      crudas.push({ w: actual.slice(a, b).map((k) => k.c).join(''), ini: actual[a].ini, fin: actual[b - 1].fin, coma });
    } else if (coma && crudas.length > 0) {
      const u = crudas[crudas.length - 1];
      crudas[crudas.length - 1] = { ...u, coma: true };
    }
    actual = [];
  };
  for (const k of cs) {
    if (k.c === ' ') cerrar();
    else actual.push(k);
  }
  cerrar();

  // Como `palabras`: «porciento», «por ciento», «por cien», «percent», «pct», «per cent» = «%».
  const fichas: Ficha[] = [];
  for (let i = 0; i < crudas.length; i++) {
    const f = crudas[i];
    const sig = crudas[i + 1];
    if (idioma === 'es') {
      if (f.w === 'porciento') {
        fichas.push({ ...f, w: '%' });
        continue;
      }
      if (f.w === 'por' && sig && ['ciento', 'cientos', 'cien'].includes(sig.w) && !sigueACiento(crudas[i + 2]?.w)) {
        fichas.push({ w: '%', ini: f.ini, fin: sig.fin, coma: sig.coma });
        i++;
        continue;
      }
    } else {
      if (f.w === 'percent' || f.w === 'pct') {
        fichas.push({ ...f, w: '%' });
        continue;
      }
      if (f.w === 'per' && sig?.w === 'cent') {
        fichas.push({ w: '%', ini: f.ini, fin: sig.fin, coma: sig.coma });
        i++;
        continue;
      }
    }
    fichas.push(f);
  }
  return { n, fichas, fiel };
}

/** El trozo de la frase original que cubren las fichas a..b (b incluida), sin signos sueltos en los bordes. */
export function textoOriginal(frase: string, lx: Lectura, a: number, b: number): string {
  if (!lx.fiel) return lx.fichas.slice(a, b + 1).map((f) => f.w).join(' ');
  return frase
    .slice(lx.fichas[a].ini, lx.fichas[b].fin)
    .replace(/^[\s¿¡("«]+/, '')
    .replace(/[\s,.;:?!)"»]+$/, '');
}
