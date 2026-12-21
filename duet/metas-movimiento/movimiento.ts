import type {
  ConsejoMetaSinMovimiento,
  Falta,
  MetaMovimientoVista,
  Opciones,
  Resultado,
} from './tipos.ts';

/**
 * La meta sin movimiento: el consejo del mapa del universo restante
 * que esperaba su entrada, la fecha del ultimo apartado en la salida
 * del lector de metas. Esa fecha se produce en casa, en la linea de
 * metas de este circulo, y esta pieza la consume: una meta abierta,
 * no cumplida y no vencida, cuyo ultimo movimiento (su ultimo
 * apartado, o su inicio si nunca recibio uno) queda al tramo
 * declarado o mas lejos de hoy.
 *
 * El tramo es una variable declarada de la pieza, no una ley
 * escondida: lo fija quien la corre. La pieza no lee el reloj, no
 * muta sus entradas y la misma entrada da la misma salida. La meta
 * injuzgable calla aqui: su falta es del parque de los cinco. La voz
 * del consejo va en voz.ts y cita su fuente exacta.
 */

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Una fecha real del calendario con la forma AAAA-MM-DD. */
function esFechaReal(fecha: unknown): fecha is string {
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

/** Dias del calendario de una fecha a otra (b menos a). */
function diasEntre(a: string, b: string): number {
  const ua = Date.UTC(Number(a.slice(0, 4)), Number(a.slice(5, 7)) - 1, Number(a.slice(8, 10)));
  const ub = Date.UTC(Number(b.slice(0, 4)), Number(b.slice(5, 7)) - 1, Number(b.slice(8, 10)));
  return Math.round((ub - ua) / 86400000);
}

export function evaluarMetasSinMovimiento(
  metas: readonly MetaMovimientoVista[],
  opciones: Opciones,
): Resultado {
  const { hoy, diasTramo } = opciones;
  const consejos: ConsejoMetaSinMovimiento[] = [];
  const faltas: Falta[] = [];

  metas.forEach((meta, indice) => {
    const juzgable = typeof meta.objetivo === 'number' && Number.isFinite(meta.objetivo) && meta.objetivo > 0
      && typeof meta.ahorrado === 'number' && Number.isFinite(meta.ahorrado);
    if (!juzgable) return;
    if (meta.ahorrado >= meta.objetivo) return;
    if (!esFechaReal(meta.fechaLimite) || meta.fechaLimite < hoy) return;
    if (meta.ultimoApartado !== null) {
      if (!esFechaReal(meta.ultimoApartado) || meta.ultimoApartado > hoy) {
        faltas.push({
          dato: 'ultimo_apartado',
          indice,
          detalle: `La fecha del ultimo apartado de la meta ${indice} no es una fecha real pasada; su tramo no se midio.`,
        });
        return;
      }
    }
    const desde = meta.ultimoApartado ?? meta.fechaInicio;
    if (!esFechaReal(desde)) return;
    const dias = diasEntre(desde, hoy);
    if (dias < diasTramo) return;
    consejos.push({
      tipo: 'meta_sin_movimiento',
      nombre: meta.nombre,
      objetivo: redondear2(meta.objetivo),
      ahorrado: redondear2(meta.ahorrado),
      ultimoApartado: meta.ultimoApartado,
      desde,
      diasSinMovimiento: dias,
    });
  });

  consejos.sort((a, b) => (a.nombre < b.nombre ? -1 : a.nombre > b.nombre ? 1 : 0));
  return { consejos, faltas, conteos: { disparados: consejos.length } };
}
