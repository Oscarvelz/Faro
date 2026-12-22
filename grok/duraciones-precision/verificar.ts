import type {
  CosaDuracion,
  EntradaDuraciones,
  FiguraServida,
  FilaPrecision,
  SalidaDuraciones,
} from './tipos.ts';

/**
 * La verificación del banco, en dos mitades.
 *
 * `recomputar` vuelve a derivar la salida desde el libro
 * con la especificación del modelo sellado, sin leer el
 * esperado de la fila ni el código del lector: las
 * declaraciones entran por sus cercas en orden (sin
 * cosa, falta; inicio o fin que no es día real, falta si
 * alguno trae forma y silencio si ninguno la trae; fin
 * no posterior al inicio, falta de plazo; duplicada de
 * la misma cosa, falta y vale la primera), los días del
 * tramo son el fin menos el inicio, los transcurridos se
 * leen a hoy con sus dos topes, los restantes son la
 * diferencia, y el estado sale de los mismos días sin
 * otra regla. Las faltas se fijan por dato y línea.
 *
 * `verificarFila` exige además que el universo servido
 * sea exactamente el del esperado: el fin y los tres
 * conteos de días de cada cosa, cada figura con su cita
 * verdadera.
 */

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

function diasEntre(desde: string, hasta: string): number {
  const a = Date.UTC(Number(desde.slice(0, 4)), Number(desde.slice(5, 7)) - 1, Number(desde.slice(8, 10)));
  const b = Date.UTC(Number(hasta.slice(0, 4)), Number(hasta.slice(5, 7)) - 1, Number(hasta.slice(8, 10)));
  return Math.round((b - a) / 86_400_000);
}

export function recomputar(entrada: EntradaDuraciones): SalidaDuraciones {
  const { libro, hoy } = entrada;
  const faltas: SalidaDuraciones['faltas'][number][] = [];
  const nombres = new Map<string, string>();
  for (const linea of libro) {
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') continue;
    const id = identidad(linea.cuenta);
    if (!nombres.has(id)) nombres.set(id, linea.cuenta.trim());
  }
  const declaradas = new Set<string>();
  const duraciones: CosaDuracion[] = [];
  let aplicadas = 0;

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'duracion') return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice });
      return;
    }
    if (!esReal(linea.fecha) || linea.plazo === undefined || !esReal(linea.plazo)) {
      if (conForma(linea.fecha) || (linea.plazo !== undefined && conForma(linea.plazo))) {
        faltas.push({ dato: 'fecha', linea: indice });
      }
      return;
    }
    if (linea.plazo <= linea.fecha) {
      faltas.push({ dato: 'plazo', linea: indice });
      return;
    }
    const id = identidad(linea.cuenta);
    if (declaradas.has(id)) {
      faltas.push({ dato: 'duracion_duplicada', linea: indice });
      return;
    }
    declaradas.add(id);
    aplicadas += 1;
    const totales = diasEntre(linea.fecha, linea.plazo);
    let transcurridos: number;
    let estado: CosaDuracion['estado'];
    if (hoy < linea.fecha) {
      transcurridos = 0;
      estado = 'por_empezar';
    } else if (hoy >= linea.plazo) {
      transcurridos = totales;
      estado = 'vencida';
    } else {
      transcurridos = diasEntre(linea.fecha, hoy);
      estado = 'en_curso';
    }
    duraciones.push({
      cuenta: nombres.get(id)!,
      inicio: linea.fecha,
      fin: linea.plazo,
      diasTotales: totales,
      diasTranscurridos: transcurridos,
      diasRestantes: totales - transcurridos,
      estado,
    });
  });
  duraciones.sort((a, b) => (a.cuenta < b.cuenta ? -1 : a.cuenta > b.cuenta ? 1 : 0));
  return {
    duraciones,
    faltas,
    conteos: { lineasLibro: libro.length, cosas: duraciones.length, declaracionesAplicadas: aplicadas },
  };
}

// ——— El universo servido que un esperado manda ———

function figurasDe(indice: number, cosa: CosaDuracion): FiguraServida[] {
  const citaTramo = {
    fuente: 'duraciones' as const, sujeto: cosa.cuenta,
    detalle: `tramo del ${cosa.inicio} al ${cosa.fin} · estado ${cosa.estado}`,
  };
  return [
    {
      posicion: indice, campo: 'fin', valor: cosa.fin,
      cita: { fuente: 'duraciones', sujeto: cosa.cuenta, detalle: `fin del tramo iniciado el ${cosa.inicio}` },
    },
    { posicion: indice, campo: 'diasTotales', valor: cosa.diasTotales, cita: citaTramo },
    { posicion: indice, campo: 'diasTranscurridos', valor: cosa.diasTranscurridos, cita: citaTramo },
    { posicion: indice, campo: 'diasRestantes', valor: cosa.diasRestantes, cita: citaTramo },
  ];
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
  fila.esperado.duraciones.forEach((cosa, indice) => {
    for (const figura of figurasDe(indice, cosa)) mandadas.set(claveFigura(figura), figura);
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
