import type {
  EntradaHoras,
  FiguraServida,
  FilaPrecision,
  SalidaHoras,
  TrabajoHoras,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida desde el libro
 * con la especificación del modelo sellado, sin leer el
 * esperado de la fila ni el código del lector: los
 * asientos entran por sus cercas en orden (sin trabajo,
 * falta; fecha con forma y no real, falta; fecha sin
 * forma o futura, no entra y no es falta; horas no
 * finitas o no positivas, falta), los del mismo día se
 * suman como dos ratos y el día se cuenta una vez, y el
 * por hora se compone solo del ingreso del mismo
 * trabajo en la misma ventana (la ley de ingresos de la
 * casa sin el ahorro), en una sola moneda, y en nulo en
 * cualquier otro caso. Las faltas se fijan por dato y
 * línea.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: las horas y los días
 * de cada trabajo, y el por hora solo cuando el esperado
 * lo trae, cada figura con su cita verdadera.
 */

const INGRESO_DIRECTO = new Set(['ingreso', 'venta', 'remesa_recibida']);
const POR_DIRECCION = new Set(['prestamo', 'préstamo', 'remesa']);

const identidad = (nombre: string): string =>
  nombre.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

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

const redondear2 = (valor: number): number => Math.round((valor + Number.EPSILON) * 100) / 100;

export function recomputar(entrada: EntradaHoras): SalidaHoras {
  const { libro, hoy, desde, hasta } = entrada;
  const faltas: SalidaHoras['faltas'][number][] = [];
  const nombres = new Map<string, string>();
  for (const linea of libro) {
    for (const nombre of [linea.cuenta, linea.hacia]) {
      if (nombre === undefined || nombre.trim() === '') continue;
      const id = identidad(nombre);
      if (!nombres.has(id)) nombres.set(id, nombre.trim());
    }
  }
  const trabajos = new Map<string, { horas: number; dias: Set<string>; asientos: number }>();
  let aplicadas = 0;

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'horas') return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice });
      return;
    }
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto) || linea.monto <= 0) {
      faltas.push({ dato: 'horas', linea: indice });
      return;
    }
    if (linea.fecha < desde || linea.fecha > hasta) return;
    const id = identidad(linea.cuenta);
    if (!trabajos.has(id)) trabajos.set(id, { horas: 0, dias: new Set(), asientos: 0 });
    const t = trabajos.get(id)!;
    t.horas += linea.monto;
    t.dias.add(linea.fecha);
    t.asientos += 1;
    aplicadas += 1;
  });

  const porTrabajo: TrabajoHoras[] = [];
  for (const [id, t] of trabajos) {
    let ingreso = 0;
    const monedas = new Set<string>();
    for (const linea of libro) {
      if (linea.tipo === 'horas') continue;
      if (!esReal(linea.fecha) || linea.fecha > hoy) continue;
      if (linea.fecha < desde || linea.fecha > hasta) continue;
      if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) continue;
      const esIngreso = INGRESO_DIRECTO.has(linea.tipo)
        || (POR_DIRECCION.has(linea.tipo) && linea.direccion !== 'enviado');
      if (!esIngreso) continue;
      if (linea.cuenta === undefined || identidad(linea.cuenta) !== id) continue;
      ingreso += Math.abs(linea.monto);
      monedas.add(linea.moneda);
    }
    const horas = redondear2(t.horas);
    const moneda = monedas.size === 1 ? [...monedas][0] : null;
    porTrabajo.push({
      cuenta: nombres.get(id)!,
      horas,
      dias: t.dias.size,
      asientos: t.asientos,
      moneda,
      porHora: moneda !== null && ingreso > 0 ? redondear2(ingreso / horas) : null,
    });
  }
  porTrabajo.sort((a, b) => (a.cuenta < b.cuenta ? -1 : a.cuenta > b.cuenta ? 1 : 0));
  return {
    porTrabajo,
    faltas,
    conteos: { lineasLibro: libro.length, trabajos: porTrabajo.length, asientosAplicados: aplicadas },
  };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(indice: number, trabajo: TrabajoHoras, entrada: EntradaHoras): FiguraServida[] {
  const citaAsientos = {
    fuente: 'horas' as const, sujeto: trabajo.cuenta,
    detalle: `asientos del ${entrada.desde} a ${entrada.hasta}`,
  };
  const figuras: FiguraServida[] = [
    { posicion: indice, campo: 'horas', valor: trabajo.horas, cita: citaAsientos },
    { posicion: indice, campo: 'dias', valor: trabajo.dias, cita: citaAsientos },
  ];
  if (trabajo.porHora !== null) {
    figuras.push({
      posicion: indice, campo: 'porHora', valor: trabajo.porHora,
      cita: {
        fuente: 'horas', sujeto: trabajo.cuenta,
        detalle: `ingreso por hora del ${entrada.desde} a ${entrada.hasta} en ${trabajo.moneda}`,
      },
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
  fila.esperado.porTrabajo.forEach((trabajo, indice) => {
    for (const figura of figurasDe(indice, trabajo, fila.entrada)) mandadas.set(claveFigura(figura), figura);
  });
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} del trabajo ${figura.posicion} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} del trabajo ${mandada.posicion} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} del trabajo ${mandada.posicion} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || servida.cita.detalle !== mandada.cita.detalle) {
      problemas.push(`la figura ${mandada.campo} del trabajo ${mandada.posicion} va servida con otra cita`);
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
