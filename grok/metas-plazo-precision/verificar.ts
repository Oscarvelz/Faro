import type {
  EntradaMetasPlazo,
  FiguraServida,
  FilaPrecision,
  MetaConPlazo,
  SalidaMetasPlazo,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida desde el libro
 * con la especificación del modelo sellado, sin leer el
 * esperado de la fila ni el código del lector: la
 * declaración entra por sus cercas en el orden de la
 * cadena de metas (sin nombre, falta; inicio con forma y
 * no real, falta; blanco no finito o no positivo, falta;
 * sin plazo, no entra en silencio; plazo con forma y no
 * real, falta; plazo no posterior al inicio, falta de
 * plazo; duplicada del mismo nombre recortado, falta y
 * vale la primera), el apartado suma los ahorros que
 * nombran la meta declarada con su nombre exacto, con
 * fecha real y en o antes de hoy, y de ahí salen el
 * restante con su tope en cero, los días que quedan con
 * su tope en cero, el estado y el ritmo, que es nulo en
 * la vencida sin cumplir. Las faltas se fijan por dato y
 * línea.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: el apartado, el
 * restante, los días y el plazo de cada meta, y el ritmo
 * solo cuando el esperado lo trae, cada figura con su
 * cita verdadera.
 */

const conForma = (fecha: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(fecha);

function esReal(fecha: string): boolean {
  if (!conForma(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const dias = [31, (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

function diasEntre(desde: string, hasta: string): number {
  const a = Date.UTC(Number(desde.slice(0, 4)), Number(desde.slice(5, 7)) - 1, Number(desde.slice(8, 10)));
  const b = Date.UTC(Number(hasta.slice(0, 4)), Number(hasta.slice(5, 7)) - 1, Number(hasta.slice(8, 10)));
  return Math.round((b - a) / 86_400_000);
}

const redondear2 = (valor: number): number => Math.round((valor + Number.EPSILON) * 100) / 100;

export function recomputar(entrada: EntradaMetasPlazo): SalidaMetasPlazo {
  const { libro, hoy } = entrada;
  const faltas: SalidaMetasPlazo['faltas'][number][] = [];
  const declaradas = new Map<string, { nombre: string; moneda: string; blanco: number; inicio: string; plazo: string }>();

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'meta') return;
    if (linea.meta === undefined || linea.meta.trim() === '') {
      faltas.push({ dato: 'meta', linea: indice });
      return;
    }
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto) || linea.monto <= 0) {
      faltas.push({ dato: 'monto', linea: indice });
      return;
    }
    if (linea.plazo === undefined) return;
    if (!esReal(linea.plazo)) {
      if (conForma(linea.plazo)) faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    if (linea.plazo <= linea.fecha) {
      faltas.push({ dato: 'plazo', linea: indice });
      return;
    }
    const nombre = linea.meta.trim();
    if (declaradas.has(nombre)) {
      faltas.push({ dato: 'meta_duplicada', linea: indice });
      return;
    }
    declaradas.set(nombre, { nombre, moneda: linea.moneda, blanco: linea.monto, inicio: linea.fecha, plazo: linea.plazo });
  });

  const apartados = new Map<string, number>();
  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'ahorro' || linea.hacia === undefined) return;
    if (!declaradas.has(linea.hacia)) return;
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) return;
    apartados.set(linea.hacia, (apartados.get(linea.hacia) ?? 0) + Math.abs(linea.monto));
  });

  const metas: MetaConPlazo[] = [];
  for (const d of declaradas.values()) {
    const apartado = redondear2(apartados.get(d.nombre) ?? 0);
    const restante = redondear2(Math.max(0, d.blanco - apartado));
    const diasRestantes = Math.max(0, diasEntre(hoy, d.plazo));
    const cumplida = apartado >= d.blanco;
    const vencida = !cumplida && hoy >= d.plazo;
    metas.push({
      nombre: d.nombre,
      moneda: d.moneda,
      blanco: d.blanco,
      apartado,
      restante,
      inicio: d.inicio,
      plazo: d.plazo,
      diasRestantes,
      ritmoDiarioNecesario: vencida ? null : diasRestantes > 0 ? redondear2(restante / diasRestantes) : 0,
      estado: cumplida ? 'cumplida' : vencida ? 'vencida' : 'en_curso',
    });
  }
  metas.sort((a, b) => (a.nombre < b.nombre ? -1 : a.nombre > b.nombre ? 1 : 0));
  return {
    metas,
    faltas,
    conteos: { lineasLibro: libro.length, metas: metas.length, declaracionesAplicadas: declaradas.size },
  };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(indice: number, meta: MetaConPlazo, hoy: string): FiguraServida[] {
  const citaLinea = {
    fuente: 'metas-plazo' as const, sujeto: meta.nombre,
    detalle: `meta del ${meta.inicio} al ${meta.plazo} en ${meta.moneda}`,
  };
  const figuras: FiguraServida[] = [
    {
      posicion: indice, campo: 'plazo', valor: meta.plazo,
      cita: { fuente: 'metas-plazo', sujeto: meta.nombre, detalle: `plazo declarado junto al blanco del ${meta.inicio}` },
    },
    { posicion: indice, campo: 'apartado', valor: meta.apartado, cita: citaLinea },
    { posicion: indice, campo: 'restante', valor: meta.restante, cita: citaLinea },
    { posicion: indice, campo: 'diasRestantes', valor: meta.diasRestantes, cita: citaLinea },
  ];
  if (meta.ritmoDiarioNecesario !== null) {
    figuras.push({
      posicion: indice, campo: 'ritmo', valor: meta.ritmoDiarioNecesario,
      cita: { fuente: 'metas-plazo', sujeto: meta.nombre, detalle: `ritmo al ${hoy} en ${meta.moneda}` },
    });
  }
  return figuras;
}

const claveFigura = (f: FiguraServida): string => `${f.posicion}|${f.campo}`;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = recomputar(fila.entrada);
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que el libro recomputado manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  fila.esperado.metas.forEach((meta, indice) => {
    for (const figura of figurasDe(indice, meta, fila.entrada.hoy)) mandadas.set(claveFigura(figura), figura);
  });
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} de la meta ${figura.posicion} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} de la meta ${mandada.posicion} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} de la meta ${mandada.posicion} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || servida.cita.detalle !== mandada.cita.detalle) {
      problemas.push(`la figura ${mandada.campo} de la meta ${mandada.posicion} va servida con otra cita`);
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
