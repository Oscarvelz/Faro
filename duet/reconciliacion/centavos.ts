// Aritmética en centavos enteros. Nuevo en este módulo.
// Los montos se leen a centavos (a lo sumo dos decimales) y las tasas a millonésimas (a lo sumo seis decimales);
// la conversión multiplica o divide enteros y redondea una sola vez, al centavo, la mitad lejos del cero. Ninguna
// cifra pasa por una suma de números de coma flotante.

/** Monto → centavos enteros; null si trae más de dos decimales o no es finito. */
export function aCentavos(monto: number): number | null {
  if (!Number.isFinite(monto)) return null;
  const c = Math.round(monto * 100);
  if (Math.abs(c - monto * 100) > 1e-6) return null;
  if (!Number.isSafeInteger(c)) return null;
  return c;
}

/** Tasa → millonésimas enteras; null si no es positiva, no es finita o trae más de seis decimales. */
export function aMillonesimas(tasa: number): number | null {
  if (!Number.isFinite(tasa) || tasa <= 0) return null;
  const m = Math.round(tasa * 1e6);
  if (Math.abs(m - tasa * 1e6) > 1e-3) return null;
  if (!Number.isSafeInteger(m) || m <= 0) return null;
  return m;
}

/** centavos × tasa, redondeado al centavo, la mitad lejos del cero. Exacto: enteros grandes. */
export function convertir(centavos: number, millonesimas: number): number {
  const p = BigInt(centavos) * BigInt(millonesimas);
  const neg = p < 0n;
  const a = neg ? -p : p;
  const q = a / 1000000n;
  const r = a % 1000000n;
  const redondeado = r * 2n >= 1000000n ? q + 1n : q;
  return Number(neg ? -redondeado : redondeado);
}

/**
 * centavos ÷ tasa, redondeado al centavo, la mitad lejos del cero. Exacto: enteros grandes.
 * Es la tasa misma del libro aplicada en el sentido que el reporte necesita (fallo del
 * comandante, 2026-12-20): dividir entre la cotización guardada, sin pasar por un
 * recíproco redondeado que el libro nunca declaró.
 */
export function convertirDividiendo(centavos: number, millonesimas: number): number {
  const neg = centavos < 0;
  const a = BigInt(neg ? -centavos : centavos) * 1000000n;
  const d = BigInt(millonesimas);
  const q = a / d;
  const r = a % d;
  const redondeado = r * 2n >= d ? q + 1n : q;
  return Number(neg ? -redondeado : redondeado);
}

/** Centavos → número con dos decimales (para la salida). */
export function aMonto(centavos: number): number {
  return centavos / 100;
}
