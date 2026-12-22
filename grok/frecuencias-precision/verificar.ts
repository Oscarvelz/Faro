import type {
  CosaFrecuencia,
  EntradaFrecuencias,
  FiguraServida,
  FilaPrecision,
  SalidaFrecuencias,
  UnidadFrecuencia,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida desde el libro
 * con la especificación del modelo sellado, sin leer el
 * esperado de la fila ni el código del lector: la
 * declaración entra por sus cercas en orden (sin cosa,
 * falta; ancla con forma y no real, falta; intervalo que
 * no es entero positivo o unidad fuera de las cuatro,
 * falta de frecuencia; duplicada de la misma cosa, falta
 * y vale la primera), y sus fechas se calculan del ancla
 * al leerse, paso a paso desde el ancla y nunca hacia
 * atrás, con el día del ancla ajustado al último día del
 * mes corto en meses y años, calculado en cada paso
 * desde el ancla misma. Las faltas se fijan por dato y
 * línea.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: el intervalo, cada
 * ocurrencia de la ventana, la próxima y las veces de
 * cada cosa, cada figura con su cita verdadera.
 */

const UNIDADES: readonly string[] = ['dias', 'semanas', 'meses', 'anos'];

const identidad = (nombre: string): string =>
  nombre.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const conForma = (fecha: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(fecha);

function ultimoDiaDelMes(anio: number, mes: number): number {
  return [31, (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1];
}

function esReal(fecha: string): boolean {
  if (!conForma(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  return dia <= ultimoDiaDelMes(anio, mes);
}

function sumarDias(fecha: string, dias: number): string {
  const t = new Date(Date.UTC(Number(fecha.slice(0, 4)), Number(fecha.slice(5, 7)) - 1, Number(fecha.slice(8, 10))) + dias * 86_400_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

function sumarMeses(fecha: string, meses: number): string {
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  const total = (anio * 12 + (mes - 1)) + meses;
  const nuevoAnio = Math.floor(total / 12);
  const nuevoMes = (total % 12) + 1;
  const nuevoDia = Math.min(dia, ultimoDiaDelMes(nuevoAnio, nuevoMes));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${nuevoAnio}-${pad(nuevoMes)}-${pad(nuevoDia)}`;
}

function fechaEnPaso(ancla: string, cada: number, unidad: UnidadFrecuencia, k: number): string {
  if (unidad === 'dias') return sumarDias(ancla, k * cada);
  if (unidad === 'semanas') return sumarDias(ancla, k * cada * 7);
  if (unidad === 'meses') return sumarMeses(ancla, k * cada);
  return sumarMeses(ancla, k * cada * 12);
}

export function recomputar(entrada: EntradaFrecuencias): SalidaFrecuencias {
  const { libro, hoy, desde, hasta } = entrada;
  const faltas: SalidaFrecuencias['faltas'][number][] = [];
  const nombres = new Map<string, string>();
  for (const linea of libro) {
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') continue;
    const id = identidad(linea.cuenta);
    if (!nombres.has(id)) nombres.set(id, linea.cuenta.trim());
  }
  const declaradas = new Set<string>();
  const frecuencias: CosaFrecuencia[] = [];
  let aplicadas = 0;

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'programa' || linea.cada === undefined) return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice });
      return;
    }
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    if (
      typeof linea.cada !== 'number' || !Number.isInteger(linea.cada) || linea.cada <= 0
      || linea.unidad === undefined || !UNIDADES.includes(linea.unidad)
    ) {
      faltas.push({ dato: 'frecuencia', linea: indice });
      return;
    }
    const id = identidad(linea.cuenta);
    if (declaradas.has(id)) {
      faltas.push({ dato: 'frecuencia_duplicada', linea: indice });
      return;
    }
    declaradas.add(id);
    aplicadas += 1;
    const unidad = linea.unidad as UnidadFrecuencia;
    const ocurrencias: string[] = [];
    let proxima: string | null = null;
    for (let k = 0; k < 20000; k += 1) {
      const fecha = fechaEnPaso(linea.fecha, linea.cada, unidad, k);
      if (proxima === null && fecha >= hoy) proxima = fecha;
      if (fecha >= desde && fecha <= hasta) ocurrencias.push(fecha);
      if (fecha > hasta && proxima !== null) break;
    }
    frecuencias.push({
      cuenta: nombres.get(id)!,
      cada: linea.cada,
      unidad,
      ocurrencias,
      proxima: proxima ?? linea.fecha,
      veces: ocurrencias.length,
    });
  });
  frecuencias.sort((a, b) => (a.cuenta < b.cuenta ? -1 : a.cuenta > b.cuenta ? 1 : 0));
  return {
    frecuencias,
    faltas,
    conteos: { lineasLibro: libro.length, cosas: frecuencias.length, declaracionesAplicadas: aplicadas },
  };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(indice: number, cosa: CosaFrecuencia, entrada: EntradaFrecuencias): FiguraServida[] {
  const patron = `cada ${cosa.cada} ${cosa.unidad}`;
  const figuras: FiguraServida[] = [
    {
      posicion: indice, campo: 'cada', valor: cosa.cada,
      cita: { fuente: 'frecuencias', sujeto: cosa.cuenta, detalle: `patrón ${patron}` },
    },
  ];
  cosa.ocurrencias.forEach((fecha, i) => {
    figuras.push({
      posicion: indice, campo: 'ocurrencia', ocurrencia: i, valor: fecha,
      cita: { fuente: 'frecuencias', sujeto: cosa.cuenta, detalle: `ocurrencia del patrón ${patron} en la ventana ${entrada.desde} a ${entrada.hasta}` },
    });
  });
  figuras.push({
    posicion: indice, campo: 'proxima', valor: cosa.proxima,
    cita: { fuente: 'frecuencias', sujeto: cosa.cuenta, detalle: `próxima calculada del patrón ${patron} al ${entrada.hoy}` },
  });
  figuras.push({
    posicion: indice, campo: 'veces', valor: cosa.veces,
    cita: { fuente: 'frecuencias', sujeto: cosa.cuenta, detalle: `ocurrencias en la ventana ${entrada.desde} a ${entrada.hasta}` },
  });
  return figuras;
}

const claveFigura = (f: FiguraServida): string => `${f.posicion}|${f.campo}|${f.ocurrencia ?? ''}`;

/** Los problemas de una fila; la lista vacía es la fila íntegra. */
export function verificarFila(fila: FilaPrecision): string[] {
  const problemas: string[] = [];

  const recomputado = recomputar(fila.entrada);
  if (JSON.stringify(recomputado) !== JSON.stringify(fila.esperado)) {
    problemas.push('el esperado no es el que el libro recomputado manda');
  }

  const mandadas = new Map<string, FiguraServida>();
  fila.esperado.frecuencias.forEach((cosa, indice) => {
    for (const figura of figurasDe(indice, cosa, fila.entrada)) mandadas.set(claveFigura(figura), figura);
  });
  const servidas = new Map<string, FiguraServida>();
  for (const figura of fila.servida) {
    if (servidas.has(claveFigura(figura))) {
      problemas.push(`la figura ${figura.campo} de la cosa ${figura.posicion} va servida dos veces`);
    }
    servidas.set(claveFigura(figura), figura);
  }
  for (const [clave, mandada] of mandadas) {
    const servida = servidas.get(clave);
    if (!servida) {
      problemas.push(`falta la figura ${mandada.campo} de la cosa ${mandada.posicion} en el universo servido`);
      continue;
    }
    if (servida.valor !== mandada.valor) {
      problemas.push(`la figura ${mandada.campo} de la cosa ${mandada.posicion} va servida con otro valor`);
    }
    if (servida.cita.fuente !== mandada.cita.fuente || servida.cita.sujeto !== mandada.cita.sujeto
      || servida.cita.detalle !== mandada.cita.detalle) {
      problemas.push(`la figura ${mandada.campo} de la cosa ${mandada.posicion} va servida con otra cita`);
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
