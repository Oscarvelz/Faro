/**
 * La cuenta de consistencia del banco adverso del lector de metas.
 *
 * Comprueba que cada esperado fijado a mano es consistente con las
 * identidades de la especificacion cerrada del lector: los conteos
 * cuadran con el libro, cada meta esperada es una meta medible (con
 * su nombre recortado, su objetivo valido y su plazo posterior a su
 * inicio), ninguna identidad se repite, cada falta cae en una linea
 * del libro con un dato del lector, y ningun apartado aplicado pasa
 * de los ahorros nombrados que el libro trae. No corre el modulo:
 * eso es la medicion, y corre tras el sello en el asiento declarado.
 */
import type { CasoAdverso, DatoFaltanteAdverso } from './tipos.ts';

const DATOS: readonly DatoFaltanteAdverso[] = [
  'nombre', 'fecha', 'plazo', 'monto', 'meta_duplicada', 'meta', 'tasa',
];

function normalizarTexto(s: string): string {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function identidadMeta(nombre: string): string {
  return normalizarTexto(nombre).trim().replace(/\s+/g, ' ');
}

function normalizarTipo(tipo: string): string {
  return normalizarTexto(tipo).replace(/[\s-]+/g, '_').replace(/^_+|_+$/g, '');
}

function esFechaReal(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

export function verificarCaso(caso: CasoAdverso): string[] {
  const errores: string[] = [];
  const e = caso.esperado;

  if (e.conteos.lineasLibro !== caso.libro.length) {
    errores.push(`conteos.lineasLibro: fijado ${e.conteos.lineasLibro}, el libro trae ${caso.libro.length}`);
  }
  if (e.conteos.metas !== e.metas.length) {
    errores.push(`conteos.metas: fijado ${e.conteos.metas}, la salida trae ${e.metas.length} metas`);
  }

  const identidades = new Set<string>();
  for (const m of e.metas) {
    if (m.nombre !== m.nombre.trim() || m.nombre === '') {
      errores.push(`la meta esperada «${m.nombre}» no trae su nombre recortado`);
    }
    if (!Number.isFinite(m.objetivo) || m.objetivo <= 0) {
      errores.push(`la meta «${m.nombre}» trae un objetivo que no es medible: ${m.objetivo}`);
    }
    if (!Number.isFinite(m.apartado) || m.apartado < 0) {
      errores.push(`la meta «${m.nombre}» trae un apartado invalido: ${m.apartado}`);
    }
    if (!esFechaReal(m.inicio) || !esFechaReal(m.plazo) || m.plazo <= m.inicio) {
      errores.push(`la meta «${m.nombre}» no es medible: inicio ${m.inicio}, plazo ${m.plazo}`);
    }
    const id = identidadMeta(m.nombre);
    if (identidades.has(id)) errores.push(`la identidad «${id}» se repite entre las metas esperadas`);
    identidades.add(id);
  }

  for (const f of e.faltas) {
    if (!DATOS.includes(f.dato)) errores.push(`la falta «${f.dato}» no es un dato del lector`);
    if (!Number.isInteger(f.linea) || f.linea < 0 || f.linea >= caso.libro.length) {
      errores.push(`la falta «${f.dato}» cae en la linea ${f.linea}, fuera del libro`);
    }
  }

  const ahorrosNombrados = caso.libro.filter(
    (l) => normalizarTipo(l.tipo) === 'ahorro' && typeof l.meta === 'string' && l.meta.trim() !== '',
  ).length;
  if (e.conteos.apartadosAplicados > ahorrosNombrados) {
    errores.push(
      `conteos.apartadosAplicados: fijado ${e.conteos.apartadosAplicados}, el libro trae ${ahorrosNombrados} ahorros nombrados`,
    );
  }

  return errores;
}
