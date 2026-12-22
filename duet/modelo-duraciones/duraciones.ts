import type {
  CosaDuracion,
  Falta,
  LineaLibro,
  ResultadoDuraciones,
} from './tipos.ts';

/**
 * El lector del modelo propuesto del tramo declarado: un modelo
 * ejecutable en papel, no la pieza de la app. Lee las lineas de
 * tipo 'duracion' como declaraciones del tramo de una cosa, con
 * su inicio en la fecha y su fin en el campo de plazo.
 *
 * El fin debe ser posterior al inicio, la misma ley que el banco
 * de consejos declara para la meta. La duplicada de la misma cosa
 * vale la primera y la segunda se nombra: el tramo se edita, no
 * se apila. Ningun lector le inventa un fin a una cosa desde su
 * cadencia: un ritmo no es un tramo. No lee el reloj, no muta su
 * entrada y la misma entrada da la misma salida.
 */

function identidadCuenta(nombre: string): string {
  return nombre.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function conForma(fecha: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha);
}

function esReal(fecha: string): boolean {
  if (!conForma(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const diasMes = [31, (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= diasMes[mes - 1];
}

/** Los dias de una fecha real a otra, la segunda menos la primera. */
function diasEntre(desde: string, hasta: string): number {
  const a = Date.UTC(Number(desde.slice(0, 4)), Number(desde.slice(5, 7)) - 1, Number(desde.slice(8, 10)));
  const b = Date.UTC(Number(hasta.slice(0, 4)), Number(hasta.slice(5, 7)) - 1, Number(hasta.slice(8, 10)));
  return Math.round((b - a) / 86_400_000);
}

export function leerDuraciones(
  libro: readonly LineaLibro[],
  opciones: { hoy: string },
): ResultadoDuraciones {
  const hoy = opciones.hoy;
  const faltas: Falta[] = [];
  const nombres = new Map<string, string>();
  for (const linea of libro) {
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') continue;
    const identidad = identidadCuenta(linea.cuenta);
    if (!nombres.has(identidad)) nombres.set(identidad, linea.cuenta.trim());
  }

  const declaradas = new Set<string>();
  const duraciones: CosaDuracion[] = [];
  let declaracionesAplicadas = 0;

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'duracion') return;
    if (linea.cuenta === undefined || linea.cuenta.trim() === '') {
      faltas.push({ dato: 'cuenta', linea: indice, detalle: `La declaracion de la linea ${indice} no nombra su cosa y no entro.` });
      return;
    }
    if (!esReal(linea.fecha) || linea.plazo === undefined || !esReal(linea.plazo)) {
      if (conForma(linea.fecha) || (linea.plazo !== undefined && conForma(linea.plazo))) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `El inicio o el fin de la declaracion de la linea ${indice} no es un dia real y la declaracion no entro.` });
      }
      return;
    }
    if (linea.plazo <= linea.fecha) {
      faltas.push({ dato: 'plazo', linea: indice, detalle: `El fin de la declaracion de la linea ${indice} no es posterior a su inicio y la declaracion no entro.` });
      return;
    }
    const identidad = identidadCuenta(linea.cuenta);
    if (declaradas.has(identidad)) {
      faltas.push({ dato: 'duracion_duplicada', linea: indice, detalle: `Esa cosa ya trae su tramo declarado; vale el primero y esta declaracion no entro.` });
      return;
    }
    declaradas.add(identidad);
    declaracionesAplicadas += 1;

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
      cuenta: nombres.get(identidad)!,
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
    conteos: { lineasLibro: libro.length, cosas: duraciones.length, declaracionesAplicadas },
  };
}
