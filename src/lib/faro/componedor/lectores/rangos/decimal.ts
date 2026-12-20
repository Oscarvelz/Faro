import type { Decimal } from './tipos.ts';

/** Entero con signo como decimal exacto. */
export function decimalEntero(n: bigint | number): Decimal {
  const v = typeof n === 'bigint' ? n : BigInt(n);
  return { scaled: v, scale: 0 };
}

/** Magnitud desde parte entera (>= 0) y dígitos de fracción. */
export function decimalDesdePartes(entera: bigint, fracDigitos: string): Decimal {
  const frac = fracDigitos.replace(/0+$/u, '');
  if (frac.length === 0) return decimalEntero(entera);
  const scaled = entera * 10n ** BigInt(frac.length) + BigInt(frac);
  return { scaled, scale: frac.length };
}

/** Cambia el signo de un decimal exacto. */
export function negar(d: Decimal): Decimal {
  return { scaled: -d.scaled, scale: d.scale };
}

export function aNumero(d: Decimal): number {
  if (d.scaled === 0n) return 0;
  const negativo = d.scaled < 0n;
  const cuerpo = (negativo ? -d.scaled : d.scaled).toString();
  let texto: string;
  if (d.scale === 0) {
    texto = cuerpo;
  } else {
    const padded = cuerpo.padStart(d.scale + 1, '0');
    texto = `${padded.slice(0, -d.scale)}.${padded.slice(-d.scale)}`;
  }
  const valor = Number(negativo ? `-${texto}` : texto);
  return Object.is(valor, -0) ? 0 : valor;
}

export function esEntero(d: Decimal): boolean {
  return d.scale === 0;
}

/** Compara dos decimales con signo. Negativo si `a < b`, cero si iguales, positivo si `a > b`. */
export function comparar(a: Decimal, b: Decimal): number {
  const scale = a.scale > b.scale ? a.scale : b.scale;
  const aa = a.scaled * 10n ** BigInt(scale - a.scale);
  const bb = b.scaled * 10n ** BigInt(scale - b.scale);
  if (aa < bb) return -1;
  if (aa > bb) return 1;
  return 0;
}
