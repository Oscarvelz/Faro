import type {
  FiguraServida,
  FilaPrecision,
  Linea,
  ResultadoExtendido,
} from './tipos.ts';

/**
 * La verificación de esta pieza, en dos mitades.
 *
 * `calcularMetasExtendidas` es la cuenta de referencia:
 * recomputa la salida extendida desde la especificación del
 * lector cerrado y la regla de la extensión, sin leer el
 * esperado de la fila. `verificarFila` exige que el esperado
 * fijado a mano sea ese, y que el universo servido de la
 * fila sea exactamente el de su esperado: cada figura de
 * cada meta, con su valor y su cita verdadera.
 */

function codigoMoneda(moneda: string): string {
  return String(moneda ?? '').trim().toUpperCase();
}

function normalizarTexto(texto: string): string {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function normalizarTipo(tipo: string): string {
  return normalizarTexto(tipo).replace(/[\s-]+/g, '_').replace(/^_+|_+$/g, '');
}

function identidad(nombre: string | undefined): string {
  return normalizarTexto(String(nombre ?? '').trim().replace(/\s+/g, ' '));
}

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

function esFechaReal(fecha: string): boolean {
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

const FORMA_FECHA = /^\d{4}-\d{2}-\d{2}$/;

export function calcularMetasExtendidas(libro: readonly Linea[]): ResultadoExtendido {
  const faltas: { dato: ResultadoExtendido['faltas'][number]['dato']; linea: number }[] = [];
  const declaradas = new Map<string, {
    nombre: string; objetivo: number; apartado: number; inicio: string; plazo: string; moneda: string;
    aplicados: { fecha: string; linea: number }[];
  }>();
  const orden: string[] = [];

  libro.forEach((linea, indice) => {
    if (normalizarTipo(linea.tipo) !== 'meta') return;
    const nombre = String(linea.meta ?? '').trim();
    if (nombre === '') { faltas.push({ dato: 'nombre', linea: indice }); return; }
    const inicio = String(linea.fecha ?? '').slice(0, 10);
    if (!FORMA_FECHA.test(inicio) || !esFechaReal(inicio)) { faltas.push({ dato: 'fecha', linea: indice }); return; }
    const plazo = String(linea.plazo ?? '').slice(0, 10);
    if (!FORMA_FECHA.test(plazo) || !esFechaReal(plazo) || plazo <= inicio) { faltas.push({ dato: 'plazo', linea: indice }); return; }
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto) || linea.monto <= 0) {
      faltas.push({ dato: 'monto', linea: indice });
      return;
    }
    const clave = identidad(nombre);
    if (declaradas.has(clave)) { faltas.push({ dato: 'meta_duplicada', linea: indice }); return; }
    declaradas.set(clave, {
      nombre, objetivo: linea.monto, apartado: 0, inicio, plazo,
      moneda: codigoMoneda(linea.moneda), aplicados: [],
    });
    orden.push(clave);
  });

  let apartadosAplicados = 0;
  libro.forEach((linea, indice) => {
    if (normalizarTipo(linea.tipo) !== 'ahorro') return;
    if (String(linea.meta ?? '').trim() === '') return;
    const meta = declaradas.get(identidad(linea.meta));
    if (!meta) { faltas.push({ dato: 'meta', linea: indice }); return; }
    const fecha = String(linea.fecha ?? '').slice(0, 10);
    if (!FORMA_FECHA.test(fecha)) return;
    if (!esFechaReal(fecha)) { faltas.push({ dato: 'fecha', linea: indice }); return; }
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) {
      faltas.push({ dato: 'monto', linea: indice });
      return;
    }
    let valor: number;
    if (codigoMoneda(linea.moneda) === meta.moneda) {
      valor = Math.abs(linea.monto);
    } else {
      const tasa = (linea.tasas ?? []).find(
        (t) => codigoMoneda(t.de) === codigoMoneda(linea.moneda) && codigoMoneda(t.a) === meta.moneda
          && Number.isFinite(t.tasa) && t.tasa > 0,
      );
      if (!tasa) { faltas.push({ dato: 'tasa', linea: indice }); return; }
      valor = Math.abs(linea.monto) * tasa.tasa;
    }
    meta.apartado += valor;
    apartadosAplicados++;
    meta.aplicados.push({ fecha, linea: indice });
  });

  const metas = orden.map((clave) => {
    const m = declaradas.get(clave)!;
    // El último apartado: la mayor fecha; en empate, la línea mayor.
    let ultimo: { fecha: string; linea: number } | null = null;
    for (const aplicado of m.aplicados) {
      if (ultimo === null || aplicado.fecha > ultimo.fecha
        || (aplicado.fecha === ultimo.fecha && aplicado.linea > ultimo.linea)) {
        ultimo = aplicado;
      }
    }
    return {
      nombre: m.nombre,
      objetivo: redondear2(m.objetivo),
      apartado: redondear2(m.apartado),
      inicio: m.inicio,
      plazo: m.plazo,
      moneda: m.moneda,
      ultimoApartado: ultimo?.fecha ?? null,
      lineaUltimoApartado: ultimo?.linea ?? null,
    };
  });

  return {
    metas,
    faltas,
    conteos: { lineasLibro: libro.length, metas: metas.length, apartadosAplicados },
  };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(indice: number, meta: ResultadoExtendido['metas'][number]): FiguraServida[] {
  const figuras: FiguraServida[] = [
    { meta: indice, campo: 'objetivo', valor: meta.objetivo, cita: { fuente: 'metas', sujeto: meta.nombre } },
    { meta: indice, campo: 'apartado', valor: meta.apartado, cita: { fuente: 'metas', sujeto: meta.nombre } },
  ];
  if (meta.ultimoApartado === null) {
    figuras.push({
      meta: indice, campo: 'ultimoApartado', valor: null,
      cita: { fuente: 'metas', sujeto: meta.nombre },
    });
  } else {
    figuras.push({
      meta: indice, campo: 'ultimoApartado', valor: meta.ultimoApartado,
      cita: { fuente: 'libro', sujeto: `línea ${meta.lineaUltimoApartado}` },
    });
  }
  return figuras;
}

const claveFigura = (f: FiguraServida): string => `${f.meta}|${f.campo}`;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = calcularMetasExtendidas(fila.libro);
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que la especificación recomputada manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  fila.esperado.metas.forEach((meta, indice) => {
    for (const figura of figurasDe(indice, meta)) mandadas.set(claveFigura(figura), figura);
  });
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} de la meta ${figura.meta} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} de la meta ${mandada.meta} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} de la meta ${mandada.meta} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto) {
      problemas.push(`la figura ${mandada.campo} de la meta ${mandada.meta} va servida con otra cita`);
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
