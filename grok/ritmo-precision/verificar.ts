import type {
  EntradaRitmo,
  FiguraServida,
  FilaPrecision,
  RitmoCategoria,
  SalidaRitmo,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar el ritmo de cada categoría
 * desde la regla declarada (el ritmo recto de la casa: el
 * esperado es el tope por los días transcurridos sobre los
 * días del periodo, al centavo y al día), sin leer el
 * esperado de la fila. `verificarFila` exige además que el
 * universo servido sea exactamente el del esperado.
 *
 * La regla del periodo, declarada: los días transcurridos
 * son los que van del inicio a hoy y los del periodo los
 * que van del inicio a su fin, como el lector de metas
 * cuenta los suyos. Fuera del periodo (hoy antes del
 * inicio o después del fin) no hay ritmo que medir: ni
 * figuras ni faltas. La categoría pasada (su gastado pasa
 * su tope) no es de este consejo: los cinco la nombran, y
 * aquí va en excluidas. La categoría con tope no positivo
 * o no finito, o con gastado no finito, sale por su falta.
 */

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

function diasEntre(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

export function recomputar(entrada: EntradaRitmo): SalidaRitmo {
  const { hoy, periodo } = entrada;
  const ritmos: RitmoCategoria[] = [];
  const excluidas: SalidaRitmo['excluidas'][number][] = [];
  const faltas: SalidaRitmo['faltas'][number][] = [];

  const dentroDelPeriodo = hoy >= periodo.inicio && hoy <= periodo.fin;
  if (dentroDelPeriodo) {
    const transcurridos = diasEntre(periodo.inicio, hoy);
    const totales = diasEntre(periodo.inicio, periodo.fin);
    entrada.categorias.forEach((cat, indice) => {
      if (typeof cat.tope !== 'number' || !Number.isFinite(cat.tope) || cat.tope <= 0
        || typeof cat.gastado !== 'number' || !Number.isFinite(cat.gastado)) {
        faltas.push({ dato: 'categoria', indice });
        return;
      }
      const tope = redondear2(cat.tope);
      const gastado = redondear2(cat.gastado);
      if (gastado > tope) {
        excluidas.push({ categoria: cat.categoria, razon: 'pasada' });
        return;
      }
      const esperadoRitmo = redondear2((tope * transcurridos) / totales);
      const desviacion = redondear2(gastado - esperadoRitmo);
      const restante = redondear2(tope - gastado);
      const porcentajeDelTope = redondear2((desviacion / tope) * 100);
      const porcentajeDelRitmo = esperadoRitmo === 0
        ? null
        : redondear2((desviacion / esperadoRitmo) * 100);
      ritmos.push({
        categoria: cat.categoria,
        tope,
        gastado,
        esperadoRitmo,
        desviacion,
        restante,
        porcentajeDelTope,
        porcentajeDelRitmo,
        criticos: {
          desviacion,
          porcentajeDelTope,
          porcentajeDelRitmo,
        },
      });
    });
    ritmos.sort((a, b) => (a.categoria < b.categoria ? -1 : a.categoria > b.categoria ? 1 : 0));
    excluidas.sort((a, b) => (a.categoria < b.categoria ? -1 : a.categoria > b.categoria ? 1 : 0));
  }

  return { ritmos, excluidas, faltas };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(indice: number, ritmo: RitmoCategoria, hoy: string): FiguraServida[] {
  const base = { fuente: 'presupuesto' as const, sujeto: ritmo.categoria };
  const delRitmo = { ...base, detalle: `ritmo recto al ${hoy}` };
  return [
    { ritmo: indice, campo: 'tope', valor: ritmo.tope, cita: base },
    { ritmo: indice, campo: 'gastado', valor: ritmo.gastado, cita: base },
    { ritmo: indice, campo: 'restante', valor: ritmo.restante, cita: base },
    { ritmo: indice, campo: 'esperadoRitmo', valor: ritmo.esperadoRitmo, cita: delRitmo },
    { ritmo: indice, campo: 'desviacion', valor: ritmo.desviacion, cita: delRitmo },
    { ritmo: indice, campo: 'porcentajeDelTope', valor: ritmo.porcentajeDelTope, cita: delRitmo },
    { ritmo: indice, campo: 'porcentajeDelRitmo', valor: ritmo.porcentajeDelRitmo, cita: delRitmo },
  ];
}

const claveFigura = (f: FiguraServida): string => `${f.ritmo}|${f.campo}`;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = recomputar(fila.entrada);
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que la regla recomputada manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  fila.esperado.ritmos.forEach((ritmo, indice) => {
    for (const figura of figurasDe(indice, ritmo, fila.entrada.hoy)) mandadas.set(claveFigura(figura), figura);
  });
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} del ritmo ${figura.ritmo} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} del ritmo ${mandada.ritmo} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} del ritmo ${mandada.ritmo} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || (servida.cita.detalle ?? '') !== (mandada.cita.detalle ?? '')) {
      problemas.push(`la figura ${mandada.campo} del ritmo ${mandada.ritmo} va servida con otra cita`);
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
