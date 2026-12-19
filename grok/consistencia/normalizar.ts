/** Texto observado en `detalle`, siempre entre comillas angulares si es cadena. */
export function textoObservado(valor: unknown): string {
  if (typeof valor === 'string') return `«${valor}»`;
  if (valor === undefined) return '«undefined»';
  if (valor === null) return '«null»';
  if (typeof valor === 'number') {
    if (Number.isNaN(valor)) return 'NaN';
    if (valor === Infinity) return 'Infinity';
    if (valor === -Infinity) return '-Infinity';
    return String(valor);
  }
  try {
    const json = JSON.stringify(valor);
    return json === undefined ? String(valor) : json;
  } catch {
    return String(valor);
  }
}

export function listaIndices(indices: readonly number[]): string {
  return indices.join(', ');
}

function comoCadena(valor: unknown): string {
  return typeof valor === 'string' ? valor : '';
}

/** Cuenta ausente o `undefined` se trata como `""` en duplicados. */
export function cuentaParaDuplicado(cuenta: unknown): string {
  if (cuenta === undefined || cuenta === null) return '';
  return typeof cuenta === 'string' ? cuenta : String(cuenta);
}

/** Clave cruda de nota: `undefined` y `""` quedan distintos. */
export function claveNotaCruda(nota: unknown): string {
  if (nota === undefined) return 'ausente';
  if (typeof nota !== 'string') return `otro:${textoObservado(nota)}`;
  return `texto:${nota}`;
}

export function notaComoCadena(nota: unknown): string {
  if (nota === undefined || nota === null) return '';
  return typeof nota === 'string' ? nota : String(nota);
}

/**
 * Tipo: recorte, minúsculas, sin acentos, `_` como espacio, espacios colapsados.
 * `remesa_enviada` y `Remesa Enviada` coinciden.
 */
export function normalizarTipo(tipo: unknown): string {
  return comoCadena(tipo)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Nota para `duplicada_cercana`: ignora mayúsculas, acentos, puntuación
 * y espacios (recorte + colapso interno).
 */
export function normalizarNotaCercana(nota: unknown): string {
  return notaComoCadena(nota)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\p{P}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cuentaRecortada(cuenta: unknown): string {
  return comoCadena(cuenta).trim();
}

export function notaRecortada(nota: unknown): string {
  return notaComoCadena(nota).trim();
}

/** Moneda no vacía, recortada y en mayúsculas. Vacía si no hay texto. */
export function monedaNormalizada(moneda: unknown): string {
  return comoCadena(moneda).trim().toUpperCase();
}

export function montoEsFinito(monto: unknown): monto is number {
  return typeof monto === 'number' && Number.isFinite(monto);
}

export function montoEstaRoto(monto: unknown): boolean {
  return typeof monto !== 'number' || !Number.isFinite(monto) || monto <= 0;
}

/**
 * Clave de entidad o cuenta: recorte, minúsculas, sin acentos, espacios colapsados.
 * `Visa` y `vísa` coinciden.
 */
export function claveNormalizada(valor: unknown): string {
  return comoCadena(valor)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * `a` es estrictamente mayor que `b` más allá del ruido IEEE-754.
 * `20.3` frente a `10.1 + 10.2` no cuenta como exceso.
 */
export function mayorQueConHolgura(a: number, b: number): boolean {
  if (!(a > b)) return false;
  const escala = Math.max(1, Math.abs(a), Math.abs(b));
  return a - b > 1e-9 * escala;
}

/**
 * Igualdad de montos con la misma holgura IEEE-754 de v2 (`1e-9` relativo a la escala).
 */
export function montosIgualesConHolgura(a: number, b: number): boolean {
  if (a === b) return true;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return !mayorQueConHolgura(a, b) && !mayorQueConHolgura(b, a);
}
