import type {
  ConsejoDiferencia,
  Falta,
  ReconciliacionVista,
  ResultadoDiferencia,
} from './tipos.ts';

/**
 * La diferencia sin explicar de la reconciliacion: el consejo del
 * mapa sellado del universo, construido contra la forma de la
 * proyeccion que el asiento del parque declaro. Una posicion cuyo
 * efecto cambiario sale distinto de cero trae su consejo, con cada
 * cifra y su moneda; la posicion cuyo efecto no se pudo medir sale
 * por su falta de tasa, nombrada en vez de inventada.
 *
 * La posicion incompleta dispara, marcada: su efecto se midio sobre
 * lo que entro, y callarlo esconderia una diferencia que existe. Las
 * cifras salen como viajaron: esta pieza no convierte, no redondea,
 * no cambia signos y no neta posiciones. No lee el reloj, no muta
 * su entrada y la misma entrada da la misma salida.
 */

export function evaluarDiferencia(
  reconciliacion: ReconciliacionVista | undefined,
): ResultadoDiferencia {
  const consejos: ConsejoDiferencia[] = [];
  const faltas: Falta[] = [];
  if (reconciliacion === undefined) {
    return { consejos, faltas, conteos: { disparados: 0 } };
  }

  for (const posicion of reconciliacion.posiciones) {
    if (typeof posicion.efecto !== 'number' || !Number.isFinite(posicion.efecto)) continue;
    if (posicion.efecto === 0) continue;
    consejos.push({
      tipo: 'diferencia_sin_explicar',
      cuenta: posicion.cuenta,
      moneda: posicion.moneda,
      efecto: posicion.efecto,
      monedaReporte: reconciliacion.moneda,
      saldoFinal: posicion.saldoFinal,
      completa: posicion.completa,
      movimientos: posicion.movimientos,
      desde: reconciliacion.desde,
      hasta: reconciliacion.hasta,
    });
  }
  consejos.sort((a, b) => {
    if (a.cuenta !== b.cuenta) return a.cuenta < b.cuenta ? -1 : 1;
    return a.moneda < b.moneda ? -1 : a.moneda > b.moneda ? 1 : 0;
  });

  for (const faltaVista of reconciliacion.faltas) {
    faltas.push({
      dato: faltaVista.dato,
      cuenta: faltaVista.cuenta,
      moneda: faltaVista.moneda,
      detalle: faltaVista.dato === 'tasa_cierre'
        ? `A la posicion en ${faltaVista.moneda} le falta su tasa de cierre; su efecto no se midio y no se invento.`
        : `A la posicion en ${faltaVista.moneda} le falta su tasa de apertura; su efecto no se midio y no se invento.`,
    });
  }

  return { consejos, faltas, conteos: { disparados: consejos.length } };
}
