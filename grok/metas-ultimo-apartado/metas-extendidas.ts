import type { Linea, MetaExtendida, ResultadoExtendido } from './tipos.ts';

/**
 * El lector de metas extendido: la salida del lector cerrado
 * (duet/metas v1.2.1) con la fecha del último apartado de
 * cada meta, la entrada que el mapa del universo nombró para
 * el consejo de la meta sin movimiento.
 *
 * La lectura base cumple la especificación del lector
 * cerrado, cerca por cerca (1 a 8), sin cambiar una sola de
 * sus salidas: mismas metas, mismas faltas en el mismo
 * orden, mismos conteos. La extensión se calcula sobre los
 * apartados APLICADOS, los que las cercas dejaron entrar:
 * un apartado que salió por su falta (su meta no declarada,
 * su fecha con forma y no real, su monto no finito, su tasa
 * ausente) no es movimiento, y el de fecha sin forma, que no
 * se aplica en silencio, tampoco. La fecha del último
 * apartado es la mayor de las de los aplicados; en empate,
 * manda la línea mayor del libro. La declaración no es un
 * apartado: una meta sin apartados aplicados trae la fecha
 * en nulo, y su línea también.
 *
 * La función es pura: no lee el reloj, no muta sus entradas
 * y la misma entrada da la misma salida.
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

interface MetaEnCurso {
  nombre: string;
  objetivo: number;
  apartado: number;
  inicio: string;
  plazo: string;
  moneda: string;
  ultimoApartado: string | null;
  lineaUltimoApartado: number | null;
}

export function leerMetasExtendidas(libro: readonly Linea[]): ResultadoExtendido {
  const faltas: ResultadoExtendido['faltas'][number][] = [];
  const porIdentidad = new Map<string, MetaEnCurso>();
  const orden: MetaEnCurso[] = [];

  // Primera pasada: las declaraciones, como en el lector cerrado.
  libro.forEach((linea, indice) => {
    if (normalizarTipo(linea.tipo) !== 'meta') return;
    const nombre = String(linea.meta ?? '').trim();
    if (nombre === '') {
      faltas.push({ dato: 'nombre', linea: indice });
      return;
    }
    const inicio = String(linea.fecha ?? '').slice(0, 10);
    if (!FORMA_FECHA.test(inicio) || !esFechaReal(inicio)) {
      faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
    const plazo = String(linea.plazo ?? '').slice(0, 10);
    if (!FORMA_FECHA.test(plazo) || !esFechaReal(plazo) || plazo <= inicio) {
      faltas.push({ dato: 'plazo', linea: indice });
      return;
    }
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto) || linea.monto <= 0) {
      faltas.push({ dato: 'monto', linea: indice });
      return;
    }
    const clave = identidad(nombre);
    if (porIdentidad.has(clave)) {
      faltas.push({ dato: 'meta_duplicada', linea: indice });
      return;
    }
    const meta: MetaEnCurso = {
      nombre,
      objetivo: linea.monto,
      apartado: 0,
      inicio,
      plazo,
      moneda: codigoMoneda(linea.moneda),
      ultimoApartado: null,
      lineaUltimoApartado: null,
    };
    porIdentidad.set(clave, meta);
    orden.push(meta);
  });

  // Segunda pasada: los apartados, con la extensión sobre los aplicados.
  let apartadosAplicados = 0;
  libro.forEach((linea, indice) => {
    if (normalizarTipo(linea.tipo) !== 'ahorro') return;
    if (String(linea.meta ?? '').trim() === '') return;
    const meta = porIdentidad.get(identidad(linea.meta));
    if (!meta) {
      faltas.push({ dato: 'meta', linea: indice });
      return;
    }
    const fecha = String(linea.fecha ?? '').slice(0, 10);
    if (!FORMA_FECHA.test(fecha)) return;
    if (!esFechaReal(fecha)) {
      faltas.push({ dato: 'fecha', linea: indice });
      return;
    }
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
      if (!tasa) {
        faltas.push({ dato: 'tasa', linea: indice });
        return;
      }
      valor = Math.abs(linea.monto) * tasa.tasa;
    }
    meta.apartado += valor;
    apartadosAplicados++;
    // La extensión: el apartado aplicado mueve la fecha si la
    // suya es mayor, o si empata con la mayor viniendo después.
    if (
      meta.ultimoApartado === null
      || fecha > meta.ultimoApartado
      || (fecha === meta.ultimoApartado && indice > (meta.lineaUltimoApartado ?? -1))
    ) {
      meta.ultimoApartado = fecha;
      meta.lineaUltimoApartado = indice;
    }
  });

  const metas: MetaExtendida[] = orden.map((m) => ({
    nombre: m.nombre,
    objetivo: redondear2(m.objetivo),
    apartado: redondear2(m.apartado),
    inicio: m.inicio,
    plazo: m.plazo,
    moneda: m.moneda,
    ultimoApartado: m.ultimoApartado,
    lineaUltimoApartado: m.lineaUltimoApartado,
  }));

  return {
    metas,
    faltas,
    conteos: { lineasLibro: libro.length, metas: metas.length, apartadosAplicados },
  };
}
