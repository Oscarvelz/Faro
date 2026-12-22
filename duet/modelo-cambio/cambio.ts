import type {
  Falta,
  LecturaTasa,
  LineaLibro,
  ResultadoTasas,
} from './tipos.ts';

/**
 * El lector del modelo propuesto del registro de tasas: un modelo
 * ejecutable en papel, no la pieza de la app. Lee las lineas de
 * tipo 'tasa' como lecturas de un registro que guarda la historia,
 * con la disciplina del ajuste de la casa: cada lectura trae su
 * dia y su origen, y la manual manda sobre la publica de su dia.
 *
 * El lector entrega el par tal como se declaro: no invierte tasas
 * ni las encadena, que es la ley de la casa para toda conversion.
 * La duplicada del mismo dia, par y origen vale la primera y la
 * segunda se nombra. No lee el reloj, no muta su entrada y la
 * misma entrada da la misma salida.
 */

const PRECEDENCIA: Record<string, number> = { manual: 0, operacion: 1, publica: 2 };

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

function redondear6(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 1_000_000) / 1_000_000;
}

export function leerTasas(
  libro: readonly LineaLibro[],
  opciones: { hoy: string; de: string; a: string },
): ResultadoTasas {
  const { hoy, de, a } = opciones;
  const faltas: Falta[] = [];
  const porDia = new Map<string, LecturaTasa[]>();
  const vistas = new Set<string>();
  let lecturasAplicadas = 0;

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'tasa') return;
    if (linea.de === undefined || linea.a === undefined || linea.de === '' || linea.a === '') {
      faltas.push({ dato: 'par', linea: indice, detalle: `La lectura de la linea ${indice} no nombra su par entero y no entro en el registro.` });
      return;
    }
    if (linea.de !== de || linea.a !== a) return;
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha de la lectura de la linea ${indice} no es un dia real y la lectura no entro.` });
      }
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.tasa !== 'number' || !Number.isFinite(linea.tasa) || linea.tasa <= 0) {
      faltas.push({ dato: 'tasa', linea: indice, detalle: `La tasa de la lectura de la linea ${indice} no es una cifra finita y positiva y la lectura no entro.` });
      return;
    }
    const origen = linea.origen ?? 'publica';
    const claveVista = `${linea.fecha}|${origen}`;
    if (vistas.has(claveVista)) {
      faltas.push({ dato: 'tasa_duplicada', linea: indice, detalle: `Ya hay una lectura de ese dia y ese origen para este par; vale la primera y esta no entro.` });
      return;
    }
    vistas.add(claveVista);
    if (!porDia.has(linea.fecha)) porDia.set(linea.fecha, []);
    porDia.get(linea.fecha)!.push({ fecha: linea.fecha, tasa: linea.tasa, origen });
  });

  const serie: LecturaTasa[] = [];
  for (const fecha of [...porDia.keys()].sort()) {
    const delDia = porDia.get(fecha)!;
    delDia.sort((x, y) => PRECEDENCIA[x.origen] - PRECEDENCIA[y.origen]);
    serie.push(delDia[0]);
    lecturasAplicadas += 1;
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
    conteos: { lineasLibro: libro.length, lecturasAplicadas },
  };
}
