// Aritmética de fechas en días enteros UTC. Ninguna función lee el reloj.
// Copia sin cambios de duet/horizonte/fechas.ts (rama duet/horizonte-v1, b8a2a10), que a su vez es copia de
// duet/contrafactual/fechas.ts; ver LEEME. Este módulo usa solo `fechaISO`.

const RE_FECHA = /^(\d{4})-(\d{2})-(\d{2})/;

/** Devuelve 'AAAA-MM-DD' o null si la cadena no empieza por una fecha válida. */
export function fechaISO(s: unknown): string | null {
  if (typeof s !== 'string') return null;
  const m = RE_FECHA.exec(s);
  if (!m) return null;
  const a = Number(m[1]);
  const me = Number(m[2]);
  const d = Number(m[3]);
  if (me < 1 || me > 12 || d < 1 || d > diasDelMes(a, me)) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

export function diasDelMes(anio: number, mes: number): number {
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate();
}

function partes(iso: string): [number, number, number] {
  return [Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), Number(iso.slice(8, 10))];
}

function armar(anio: number, mes: number, dia: number): string {
  const f = new Date(Date.UTC(anio, mes - 1, dia));
  return f.toISOString().slice(0, 10);
}

export function sumarDias(iso: string, n: number): string {
  const [a, m, d] = partes(iso);
  return armar(a, m, d + n);
}

/** Suma meses; si el día no existe en el mes destino, toma el último día de ese mes. */
export function sumarMeses(iso: string, n: number): string {
  const [a, m, d] = partes(iso);
  const total = a * 12 + (m - 1) + n;
  const na = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return armar(na, nm, Math.min(d, diasDelMes(na, nm)));
}

export function inicioDeMes(iso: string): string {
  return iso.slice(0, 8) + '01';
}

export function finDeMes(iso: string): string {
  const [a, m] = partes(iso);
  return armar(a, m, diasDelMes(a, m));
}

/** Lunes de la semana de `iso` (la semana va de lunes a domingo). */
export function lunesDe(iso: string): string {
  const [a, m, d] = partes(iso);
  const dow = new Date(Date.UTC(a, m - 1, d)).getUTCDay(); // 0 = domingo
  const atras = (dow + 6) % 7;
  return sumarDias(iso, -atras);
}

export function diferenciaDias(desde: string, hasta: string): number {
  const [a1, m1, d1] = partes(desde);
  const [a2, m2, d2] = partes(hasta);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86_400_000);
}
