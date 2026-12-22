import type { AccountSnap, LedgerState } from "./types.ts";

/* EL SALDO DECLARADO EN EL LIBRO (Paso 3, corte SALDOS, 2026-12-22):
 * la escritura y la lectura cruda de las lecturas de saldo de cuenta,
 * en la forma real del libro. Las lecturas se guardan todas, en el
 * orden en que se escriben, como las de tarjeta: la tendencia y la
 * corrección quedan en el libro. Nada de esto toca months: una
 * lectura no es un movimiento y ningún total la lee. El juicio de
 * las lecturas (la vigente, la diferencia, el ancla) es del lector
 * de saldos (saldos/), nunca de esta pieza. */

/** Las lecturas guardadas de una cuenta, en su orden. Sin lecturas, la lista vacía. */
export function lecturasDeCuenta(state: LedgerState, cuentaId: string): AccountSnap[] {
  return state.accountSnaps?.[cuentaId] ?? [];
}

/** Anota una lectura de saldo en su cuenta y devuelve el libro nuevo; el de entrada no se toca. */
export function anotarSaldo(state: LedgerState, cuentaId: string, snap: AccountSnap): LedgerState {
  const previas = state.accountSnaps?.[cuentaId] ?? [];
  return {
    ...state,
    accountSnaps: { ...(state.accountSnaps ?? {}), [cuentaId]: [...previas, snap] },
  };
}
