import type {
  EntradaTasas,
  FiguraServida,
  FilaPrecision,
  LecturaTasa,
  SalidaTasas,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida desde el libro
 * con la especificación del modelo sellado, sin leer el
 * esperado de la fila ni el código del lector: las
 * lecturas del par entran por sus cercas en orden (sin
 * par entero, falta; otro par, silencio; fecha con forma
 * y no real, falta; fecha sin forma o futura, no entra y
 * no es falta; tasa no finita o no positiva, falta;
 * duplicada del mismo día y origen, falta y vale la
 * primera), el día lo manda la precedencia de origen
 * (manual, operación, pública), la serie es una lectura
 * por día hasta hoy, la vigente es su última, y la
 * variación es la última menos la primera, a seis
 * decimales, y solo con dos o más días. Las faltas se
 * fijan por dato y línea.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: la tasa vigente y su
 * fecha, y las tres cifras de la variación cuando la
 * hay, cada figura con su cita verdadera.
 */

const PRECEDENCIA: Record<string, number> = { manual: 0, operacion: 1, publica: 2 };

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

const redondear6 = (valor: number): number => Math.round((valor + Number.EPSILON) * 1_000_000) / 1_000_000;

export function recomputar(entrada: EntradaTasas): SalidaTasas {
  const { libro, hoy, de, a } = entrada;
  const faltas: SalidaTasas['faltas'][number][] = [];
  const porDia = new Map<string, LecturaTasa[]>();
  const vistas = new Set<string>();

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'tasa') return;
    if (linea.de === undefined || linea.a === undefined || linea.de === '' || linea.a === '') {
      faltas.push({ dato: 'par', linea: indice });
      return;
    }
    if (linea.de !== de || linea.a !== a) return;
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.tasa !== 'number' || !Number.isFinite(linea.tasa) || linea.tasa <= 0) {
      faltas.push({ dato: 'tasa', linea: indice });
      return;
    }
    const origen = linea.origen ?? 'publica';
    const clave = `${linea.fecha}|${origen}`;
    if (vistas.has(clave)) {
      faltas.push({ dato: 'tasa_duplicada', linea: indice });
      return;
    }
    vistas.add(clave);
    if (!porDia.has(linea.fecha)) porDia.set(linea.fecha, []);
    porDia.get(linea.fecha)!.push({ fecha: linea.fecha, tasa: linea.tasa, origen });
  });

  const serie: LecturaTasa[] = [];
  for (const fecha of [...porDia.keys()].sort()) {
    const delDia = [...porDia.get(fecha)!].sort((x, y) => PRECEDENCIA[x.origen] - PRECEDENCIA[y.origen]);
    serie.push(delDia[0]);
  }
  const vigente = serie.length > 0 ? serie[serie.length - 1] : null;
  const variacion = serie.length >= 2
    ? {
        desde: serie[0].tasa,
        hasta: serie[serie.length - 1].tasa,
        diferencia: redondear6(serie[serie.length - 1].tasa - serie[0].tasa),
      }
    : null;
  return {
    de,
    a,
    vigente,
    serie,
    variacion,
    faltas,
    conteos: { lineasLibro: libro.length, lecturasAplicadas: serie.length },
  };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(esperado: SalidaTasas, hoy: string): FiguraServida[] {
  const par = `${esperado.de}→${esperado.a}`;
  const figuras: FiguraServida[] = [];
  if (esperado.vigente) {
    const cita = {
      fuente: 'cambio' as const, sujeto: par,
      detalle: `lectura del ${esperado.vigente.fecha} · origen ${esperado.vigente.origen}`,
    };
    figuras.push({ campo: 'tasa', valor: esperado.vigente.tasa, cita });
    figuras.push({ campo: 'fecha', valor: esperado.vigente.fecha, cita });
  }
  if (esperado.variacion) {
    const cita = { fuente: 'cambio' as const, sujeto: par, detalle: `variación de la serie al ${hoy}` };
    figuras.push({ campo: 'desde', valor: esperado.variacion.desde, cita });
    figuras.push({ campo: 'hasta', valor: esperado.variacion.hasta, cita });
    figuras.push({ campo: 'diferencia', valor: esperado.variacion.diferencia, cita });
  }
  return figuras;
}

const claveFigura = (f: FiguraServida): string => f.campo;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = recomputar(fila.entrada);
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que el libro recomputado manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  for (const figura of figurasDe(fila.esperado, fila.entrada.hoy)) mandadas.set(claveFigura(figura), figura);
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || servida.cita.detalle !== mandada.cita.detalle) {
      problemas.push(`la figura ${mandada.campo} va servida con otra cita`);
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
