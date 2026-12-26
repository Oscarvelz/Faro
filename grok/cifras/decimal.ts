import type { DecimalExacto } from './tipos.ts';

export function entero(n: bigint | number, signo: 1 | -1 = 1): DecimalExacto {
  const v = typeof n === 'bigint' ? n : BigInt(n);
  if (v === 0n) return { signo: 1, scaled: 0n, scale: 0 };
  return { signo, scaled: v < 0n ? -v : v, scale: 0 };
}

export function desdePartes(entera: bigint, fracDigitos: string, signo: 1 | -1 = 1): DecimalExacto {
  const frac = fracDigitos.replace(/0+$/u, '');
  if (frac.length === 0) return entero(entera, signo);
  const scaled = entera * 10n ** BigInt(frac.length) + BigInt(frac);
  if (scaled === 0n) return { signo: 1, scaled: 0n, scale: 0 };
  return { signo, scaled, scale: frac.length };
}

export function conCentavos(entera: bigint, centavos: number, signo: 1 | -1 = 1): DecimalExacto {
  if (!Number.isInteger(centavos) || centavos < 0 || centavos > 99) {
    throw new Error('centavos fuera de 0..99');
  }
  return desdePartes(entera, centavos.toString().padStart(2, '0'), signo);
}

export function negar(d: DecimalExacto): DecimalExacto {
  if (d.scaled === 0n) return { signo: 1, scaled: 0n, scale: 0 };
  return { signo: d.signo === 1 ? -1 : 1, scaled: d.scaled, scale: d.scale };
}

export function mismoValor(a: DecimalExacto, b: DecimalExacto): boolean {
  const aa = alinear(a);
  const bb = alinear(b);
  return aa.signo === bb.signo && aa.scaled === bb.scaled && aa.scale === bb.scale;
}

function alinear(d: DecimalExacto): DecimalExacto {
  if (d.scaled === 0n) return { signo: 1, scaled: 0n, scale: 0 };
  let scaled = d.scaled;
  let scale = d.scale;
  while (scale > 0 && scaled % 10n === 0n) {
    scaled /= 10n;
    scale -= 1;
  }
  return { signo: d.signo, scaled, scale };
}

/** Convierte a `number` IEEE solo al final, vía la cadena decimal exacta. */
export function aNumero(d: DecimalExacto): number {
  const n = alinear(d);
  if (n.scaled === 0n) return 0;
  const cuerpo = n.scaled.toString();
  let texto: string;
  if (n.scale === 0) {
    texto = cuerpo;
  } else {
    const padded = cuerpo.padStart(n.scale + 1, '0');
    texto = `${padded.slice(0, -n.scale)}.${padded.slice(-n.scale)}`;
  }
  const valor = Number(n.signo < 0 ? `-${texto}` : texto);
  return Object.is(valor, -0) ? 0 : valor;
}

export function esCero(d: DecimalExacto): boolean {
  return d.scaled === 0n;
}
