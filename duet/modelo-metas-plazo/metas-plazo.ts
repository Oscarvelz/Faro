import type {
  Falta,
  LineaLibro,
  MetaConPlazo,
  ResultadoMetasPlazo,
} from './tipos.ts';

/**
 * El lector del modelo propuesto de la meta con plazo: un modelo
 * ejecutable en papel, no la pieza de la app. Lee las metas que
 * declaran su plazo y junta su apartado de las lineas que las
 * nombran, por la ley de signos de la casa.
 *
 * El plazo debe ser posterior al inicio, la ley que la cadena del
 * lector de metas ya cerro. La meta sin plazo no aparece en esta
 * lectura: su ritmo sigue sin existir, declarado. De una meta
 * vencida sin cumplir no se deriva un ritmo: se lee su estado.
 * No lee el reloj, no muta su entrada y la misma entrada da la
 * misma salida.
 */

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

function diasEntre(desde: string, hasta: string): number {
  const a = Date.UTC(Number(desde.slice(0, 4)), Number(desde.slice(5, 7)) - 1, Number(desde.slice(8, 10)));
  const b = Date.UTC(Number(hasta.slice(0, 4)), Number(hasta.slice(5, 7)) - 1, Number(hasta.slice(8, 10)));
  return Math.round((b - a) / 86_400_000);
}

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export function leerMetasConPlazo(
  libro: readonly LineaLibro[],
  opciones: { hoy: string },
): ResultadoMetasPlazo {
  const hoy = opciones.hoy;
  const faltas: Falta[] = [];
  const declaradas = new Map<string, { nombre: string; moneda: string; blanco: number; inicio: string; plazo: string }>();

  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'meta') return;
    if (linea.meta === undefined || linea.meta.trim() === '') {
      faltas.push({ dato: 'meta', linea: indice, detalle: `La declaracion de la linea ${indice} no nombra su meta y no entro en esta lectura.` });
      return;
    }
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha de la declaracion de la linea ${indice} no es un dia real y la meta no entro en esta lectura.` });
      }
      return;
    }
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto) || linea.monto <= 0) {
      faltas.push({ dato: 'monto', linea: indice, detalle: `El blanco de la declaracion de la linea ${indice} no es una cifra finita y positiva y la meta no entro en esta lectura.` });
      return;
    }
    if (linea.plazo === undefined) return;
    if (!esReal(linea.plazo)) {
      if (conForma(linea.plazo)) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `El plazo de la declaracion de la linea ${indice} no es un dia real y la meta no entro en esta lectura.` });
      }
      return;
    }
    if (linea.plazo <= linea.fecha) {
      faltas.push({ dato: 'plazo', linea: indice, detalle: `El plazo de la meta de la linea ${indice} no es posterior a su inicio y la meta no entro en esta lectura.` });
      return;
    }
    const nombre = linea.meta.trim();
    if (declaradas.has(nombre)) {
      faltas.push({ dato: 'meta_duplicada', linea: indice, detalle: `La meta ${nombre} ya estaba declarada; vale la primera y esta no entro.` });
      return;
    }
    declaradas.set(nombre, { nombre, moneda: linea.moneda, blanco: linea.monto, inicio: linea.fecha, plazo: linea.plazo });
  });

  const apartados = new Map<string, number>();
  libro.forEach((linea, indice) => {
    if (linea.tipo !== 'ahorro' || linea.hacia === undefined) return;
    if (!declaradas.has(linea.hacia)) return;
    if (!esReal(linea.fecha)) {
      if (conForma(linea.fecha)) {
        faltas.push({ dato: 'fecha', linea: indice, detalle: `La fecha del apartado de la linea ${indice} no es un dia real y el apartado no entro.` });
      }
      return;
    }
    if (linea.fecha > hoy) return;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) return;
    apartados.set(linea.hacia, (apartados.get(linea.hacia) ?? 0) + Math.abs(linea.monto));
  });

  const metas: MetaConPlazo[] = [];
  for (const declarada of declaradas.values()) {
    const apartado = redondear2(apartados.get(declarada.nombre) ?? 0);
    const restante = redondear2(Math.max(0, declarada.blanco - apartado));
    const diasRestantes = Math.max(0, diasEntre(hoy, declarada.plazo));
    const cumplida = apartado >= declarada.blanco;
    const vencida = !cumplida && hoy >= declarada.plazo;
    metas.push({
      nombre: declarada.nombre,
      moneda: declarada.moneda,
      blanco: declarada.blanco,
      apartado,
      restante,
      inicio: declarada.inicio,
      plazo: declarada.plazo,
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
