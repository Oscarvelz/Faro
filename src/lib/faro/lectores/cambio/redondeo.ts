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

export function esPositivo(d: Decimal): boolean {
  return d.scaled > 0n;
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

function potencia10(n: number): bigint {
  return 10n ** BigInt(n);
}

/**
 * Redondeo mitad-lejos-de-cero de `numer / denom` a `decimales` plazas.
 * `numer` y `denom` se tratan en valor absoluto de signo; aquí ambos son ≥ 0
 * porque cantidades y tasas del contrato son estrictamente positivas.
 */
export function redondearMitadLejosDeCero(
  numer: bigint,
  denom: bigint,
  decimales: number,
): Decimal | null {
  if (denom === 0n) return null;
  if (numer < 0n || denom < 0n) return null;
  const escala = potencia10(decimales);
  const scaled = numer * escala;
  const q = scaled / denom;
  const r = scaled % denom;
  const redondeado = r * 2n >= denom ? q + 1n : q;
  return recortarEscala({ scaled: redondeado, scale: decimales });
}

/** `cantidadOrigen * tasa`, aún sin redondear a dinero. */
export function producto(a: Decimal, b: Decimal): { numer: bigint; denom: bigint } {
  return {
    numer: a.scaled * b.scaled,
    denom: potencia10(a.scale + b.scale),
  };
}

/** `cantidadDestino / cantidadOrigen` como fracción exacta. */
export function cociente(dest: Decimal, orig: Decimal): { numer: bigint; denom: bigint } | null {
  if (orig.scaled === 0n) return null;
  return {
    numer: dest.scaled * potencia10(orig.scale),
    denom: orig.scaled * potencia10(dest.scale),
  };
}

function recortarEscala(d: Decimal): Decimal {
  let scaled = d.scaled;
  let scale = d.scale;
  while (scale > 0 && scaled % 10n === 0n) {
    scaled /= 10n;
    scale -= 1;
  }
  return { scaled, scale };
}

export function tasaCalculada(dest: Decimal, orig: Decimal): Decimal | null {
  const c = cociente(dest, orig);
  if (c === null) return null;
  return redondearMitadLejosDeCero(c.numer, c.denom, 4);
}

export function destinoCalculado(orig: Decimal, tasa: Decimal): Decimal | null {
  const p = producto(orig, tasa);
  return redondearMitadLejosDeCero(p.numer, p.denom, 2);
}
