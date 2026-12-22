import type {
  EntradaPrograma,
  FiguraServida,
  FilaPrecision,
  ProgramaVista,
  SalidaPrograma,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida desde la vista
 * con la regla de cobertura de la forma, sin leer el
 * esperado de la fila: sin libre compuesto no hay
 * veredictos y la falta va nombrada; con libre, los
 * programas sin saldo son los de veredicto `sin_saldo`,
 * en el orden que este banco declara para la capa (por
 * fecha y, en empate, por nombre), y las faltas de la
 * vista viajan tal cual. La regla misma se audita contra
 * la vista: un veredicto que contradice la regla (un
 * programa mayor que el libre marcado cubierto, o al
 * revés) hace la vista inválida y la fila cae.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: el monto y la fecha
 * de cada programa sin saldo, y el libre una sola vez,
 * cada figura con su cita verdadera.
 */

export function recomputar(entrada: EntradaPrograma): SalidaPrograma & { vistaValida: boolean } {
  const vista = entrada.vista;
  if (!vista) return { sinSaldo: [], faltas: [], libreFalta: false, vistaValida: true };
  if (vista.libre === null) {
    // Sin libre no hay veredictos: la vista no puede traer programas juzgados.
    return {
      sinSaldo: [],
      faltas: [...vista.faltas],
      libreFalta: true,
      vistaValida: vista.programas.length === 0,
    };
  }
  const libre = vista.libre.monto;
  let vistaValida = true;
  for (const programa of vista.programas) {
    const esperado = programa.monto > libre ? 'sin_saldo' : 'cubierto';
    if (programa.veredicto !== esperado) vistaValida = false;
  }
  const sinSaldo = vista.programas
    .filter((p) => p.veredicto === 'sin_saldo')
    .sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1
      : a.nombre < b.nombre ? -1 : a.nombre > b.nombre ? 1 : 0));
  return { sinSaldo, faltas: [...vista.faltas], libreFalta: false, vistaValida };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(
  indice: number,
  programa: ProgramaVista,
): FiguraServida[] {
  return [
    {
      programa: indice, campo: 'monto', valor: programa.monto,
      cita: { fuente: 'proyeccion', sujeto: programa.nombre, detalle: `programa del ${programa.fecha} · ${programa.moneda}` },
    },
    {
      programa: indice, campo: 'fecha', valor: programa.fecha,
      cita: { fuente: 'proyeccion', sujeto: programa.nombre, detalle: `programa del ${programa.fecha} · ${programa.moneda}` },
    },
  ];
}

const claveFigura = (f: FiguraServida): string => `${f.programa}|${f.campo}`;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const { vistaValida, ...recomputado } = recomputar(fila.entrada);
  if (!vistaValida) {
    problemas.push('la vista contradice la regla de cobertura o trae veredictos sin libre');
  }
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que la vista recomputada manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  fila.esperado.sinSaldo.forEach((programa, indice) => {
    for (const figura of figurasDe(indice, programa)) mandadas.set(claveFigura(figura), figura);
  });
  const vista = fila.entrada.vista;
  if (vista && vista.libre !== null && fila.esperado.sinSaldo.length > 0) {
    mandadas.set('-1|libre', {
      programa: -1, campo: 'libre', valor: vista.libre.monto,
      cita: { fuente: 'proyeccion', sujeto: 'libre', detalle: `libre de hoy · ${fila.entrada.hoy} · ${vista.libre.moneda}` },
    });
  }
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} del programa ${figura.programa} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} del programa ${mandada.programa} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} del programa ${mandada.programa} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || servida.cita.detalle !== mandada.cita.detalle) {
      problemas.push(`la figura ${mandada.campo} del programa ${mandada.programa} va servida con otra cita`);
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
