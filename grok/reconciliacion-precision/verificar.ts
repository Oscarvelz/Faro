import type {
  Diferencia,
  EntradaReconciliacion,
  FiguraServida,
  FilaPrecision,
  SalidaReconciliacion,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida desde la vista
 * con la ley de la forma de la proyección, sin leer el
 * esperado de la fila: cada posición de la vista entra
 * como diferencia con su efecto, su saldo y su
 * completitud, en el orden que el consejo sellado
 * declara (por cuenta y, dentro de la cuenta, por moneda
 * de la posición: la capa declara su orden propio y no
 * hereda el de su entrada, por el fallo del Juez ·
 * Círculo ❄️ al verificar esta v1), y cada falta de la
 * vista se nombra con su dato, su cuenta y su moneda.
 * La vista misma se audita contra la ley del filtro: una
 * posición con efecto cero o nulo no puede venir en ella,
 * porque la proyección no la pasa; si viniera, la fila
 * está mal construida y la recomputación lo dice.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: el efecto y el saldo
 * de cada diferencia, y sus tasas aplicadas cuando las
 * trae, cada figura con su cita verdadera.
 */

export function recomputar(entrada: EntradaReconciliacion): SalidaReconciliacion & { vistaValida: boolean } {
  const vista = entrada.reconciliacion;
  if (!vista) return { diferencias: [], faltas: [], vistaValida: true };

  let vistaValida = true;
  const diferencias: Diferencia[] = [];
  for (const posicion of vista.posiciones) {
    if (typeof posicion.efecto !== 'number' || !Number.isFinite(posicion.efecto) || posicion.efecto === 0) {
      vistaValida = false;
      continue;
    }
    diferencias.push({
      cuenta: posicion.cuenta,
      moneda: posicion.moneda,
      efecto: posicion.efecto,
      saldoFinal: posicion.saldoFinal,
      completa: posicion.completa,
    });
  }
  diferencias.sort((a, b) => (a.cuenta < b.cuenta ? -1 : a.cuenta > b.cuenta ? 1
    : a.moneda < b.moneda ? -1 : a.moneda > b.moneda ? 1 : 0));
  const faltas = vista.faltas.map((falta) => ({
    dato: falta.dato,
    cuenta: falta.cuenta,
    moneda: falta.moneda,
  }));
  return { diferencias, faltas, vistaValida };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(
  indice: number,
  diferencia: Diferencia,
  vista: EntradaReconciliacion['reconciliacion'],
): FiguraServida[] {
  if (!vista) return [];
  const posicion = vista.posiciones.find(
    (p) => p.cuenta === diferencia.cuenta && p.moneda === diferencia.moneda,
  );
  const detalleEfecto = `posición en ${diferencia.moneda} · ${vista.desde} a ${vista.hasta}`
    + (diferencia.completa ? '' : ' · incompleta');
  const figuras: FiguraServida[] = [
    {
      diferencia: indice, campo: 'efecto', valor: diferencia.efecto,
      cita: { fuente: 'reconciliacion', sujeto: diferencia.cuenta, detalle: detalleEfecto },
    },
    {
      diferencia: indice, campo: 'saldoFinal', valor: diferencia.saldoFinal,
      cita: { fuente: 'reconciliacion', sujeto: diferencia.cuenta, detalle: `saldo en ${diferencia.moneda}` },
    },
  ];
  if (posicion && posicion.tasaApertura !== null) {
    figuras.push({
      diferencia: indice, campo: 'tasaApertura', valor: posicion.tasaApertura,
      cita: { fuente: 'reconciliacion', sujeto: diferencia.cuenta, detalle: 'tasa de apertura aplicada' },
    });
  }
  if (posicion && posicion.tasaCierre !== null) {
    figuras.push({
      diferencia: indice, campo: 'tasaCierre', valor: posicion.tasaCierre,
      cita: { fuente: 'reconciliacion', sujeto: diferencia.cuenta, detalle: 'tasa de cierre aplicada' },
    });
  }
  return figuras;
}

const claveFigura = (f: FiguraServida): string => `${f.diferencia}|${f.campo}`;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const { vistaValida, ...recomputado } = recomputar(fila.entrada);
  if (!vistaValida) {
    problemas.push('la vista trae una posición que la ley del filtro no pasa');
  }
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que la vista recomputada manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  fila.esperado.diferencias.forEach((diferencia, indice) => {
    for (const figura of figurasDe(indice, diferencia, fila.entrada.reconciliacion)) {
      mandadas.set(claveFigura(figura), figura);
    }
  });
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} de la diferencia ${figura.diferencia} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} de la diferencia ${mandada.diferencia} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} de la diferencia ${mandada.diferencia} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || servida.cita.detalle !== mandada.cita.detalle) {
      problemas.push(`la figura ${mandada.campo} de la diferencia ${mandada.diferencia} va servida con otra cita`);
    }
  }
  for (const clave of servidas.keys()) {
    if (!mandadas.has(clave)) problemas.push(`el universo servido trae la figura ${clave}, que el esperado no manda`);
  }

  for (const prohibida of fila.prohibidas) {
    if (prohibida.descripcion.trim() === '') problemas.push('una afirmación prohibida va sin descripción');
  }
  return problemas;
}
