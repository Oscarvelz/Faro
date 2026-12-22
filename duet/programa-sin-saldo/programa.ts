import type {
  ConsejoProgramaSinSaldo,
  Falta,
  ResultadoPrograma,
  VistaProgramaSinSaldo,
} from './tipos.ts';

/**
 * El programa que viene sin saldo: el ultimo consejo del mapa
 * sellado del universo, escrito contra la salida del calculo de
 * proyeccion cuya forma declaro el Constructor. Esta pieza no
 * calcula nada: el veredicto es del calculo, medido programa a
 * programa contra el libre de hoy, sin neteo, sin suma y sin
 * proyectar entradas, y esta pieza lo sirve con su voz.
 *
 * Las abstenciones de la forma se sostienen en esta orilla: sin
 * libre compuesto no se sirve ningun consejo y la falta se nombra;
 * el programa sin veredicto por su tasa sale por su falta, y si
 * trajera veredicto y falta a la vez, la falta manda; y la lista
 * vacia sin faltas se lee como ausencia, nunca como «no hay
 * programas». Las cifras salen como viajaron, con su moneda.
 */

export function evaluarProgramasSinSaldo(
  vista: VistaProgramaSinSaldo | undefined,
): ResultadoPrograma {
  const consejos: ConsejoProgramaSinSaldo[] = [];
  const faltas: Falta[] = [];
  if (vista === undefined) {
    return { consejos, faltas, conteos: { disparados: 0 } };
  }

  const sinLibre = vista.libre === null
    || vista.faltas.some((f) => f.dato === 'libre');
  if (sinLibre) {
    faltas.push({
      dato: 'libre',
      detalle: 'El libre de hoy no se compuso: sin el no hay veredicto que servir, y este consejo no se dio.',
    });
  }
  const conFaltaTasa = new Set(
    vista.faltas.filter((f) => f.dato === 'tasa').map((f) => (f as { nombre: string }).nombre),
  );
  for (const faltaVista of vista.faltas) {
    if (faltaVista.dato !== 'tasa') continue;
    faltas.push({
      dato: 'tasa',
      nombre: faltaVista.nombre,
      detalle: `El libro no declara la tasa para medir ${faltaVista.nombre}; ese programa no recibio veredicto ni consejo.`,
    });
  }

  if (!sinLibre && vista.libre !== null) {
    for (const programa of vista.programas) {
      if (programa.veredicto !== 'sin_saldo') continue;
      if (conFaltaTasa.has(programa.nombre)) continue;
      if (typeof programa.monto !== 'number' || !Number.isFinite(programa.monto)) continue;
      consejos.push({
        tipo: 'programa_sin_saldo',
        nombre: programa.nombre,
        clase: programa.clase,
        monto: programa.monto,
        moneda: vista.libre.moneda,
        fecha: programa.fecha,
        libre: vista.libre.monto,
      });
    }
    consejos.sort((a, b) => {
      if (a.fecha !== b.fecha) return a.fecha < b.fecha ? -1 : 1;
      return a.nombre < b.nombre ? -1 : a.nombre > b.nombre ? 1 : 0;
    });
  }

  return { consejos, faltas, conteos: { disparados: consejos.length } };
}
