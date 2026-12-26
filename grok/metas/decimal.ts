import type { Decimal } from './tipos.ts';

export function decimalEntero(n: bigint | number): Decimal {
  const v = typeof n === 'bigint' ? n : BigInt(n);
  return { scaled: v < 0n ? -v : v, scale: 0 };
}

export function decimalDesdePartes(entera: bigint, fracDigitos: string): Decimal {
  const frac = fracDigitos.replace(/0+$/u, '');
  if (frac.length === 0) return decimalEntero(entera);
  const scaled = entera * 10n ** BigInt(frac.length) + BigInt(frac);
  return { scaled, scale: frac.length };
}

export function esNoNegativo(d: Decimal): boolean {
  return d.scaled >= 0n;
}

export function aNumero(d: Decimal): number {
  if (d.scaled === 0n) return 0;
  const cuerpo = d.scaled.toString();
  let texto: string;
  if (d.scale === 0) {
    texto = cuerpo;
  } else {
    const padded = cuerpo.padStart(d.scale + 1, '0');
    texto = `${padded.slice(0, -d.scale)}.${padded.slice(-d.scale)}`;
  }
  const valor = Number(texto);
  return Object.is(valor, -0) ? 0 : valor;
}
