import type {
  CategoriaResultado,
  EstadoCategoria,
  Falta,
  Linea,
  Opciones,
  Presupuesto,
  ResultadoPresupuesto,
} from './tipos.ts';

/**
 * Presupuesto por categoria: dado el libro de movimientos, los topes por
 * categoria de un periodo y una moneda de reporte, dice por categoria
 * cuanto se gasto, cuanto queda y en que estado esta el tope, y nombra
 * todo lo que no se pudo contar.
 *
 * Cumple la especificacion del banco cerrado duet/presupuesto-banco en
 * su v1.2, cerca por cerca; los 18 casos de ese banco son la bateria de
 * este modulo (casos-banco.ts) y pasan exactos. Las decisiones firmadas
 * por el comandante al cerrar el banco viven aqui tal como quedaron:
 * el umbral de cerca_del_tope es 80 sobre el porcentaje ya redondeado,
 * y el ingreso no resta gasto en esta version. La v1.2 trae vivas las
 * cercas de los tres fallos firmados del banco adverso: el monto no
 * finito no entra y se nombra (cerca 12), la identidad de cuenta es la
 * forma normalizada de la casa (cerca 13) y la tabla del tipo trae las
 * dos escrituras del codigo de credito (cerca 14).
 *
 * La funcion es pura: no lee el reloj, no muta sus entradas y la misma
 * entrada da la misma salida.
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

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Una fecha con la forma AAAA-MM-DD que ademas existe en el calendario (cerca 11). */
function esFechaReal(fecha: string): boolean {
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  const dia = Number(fecha.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1) return false;
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  const dias = [31, bisiesto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= dias[mes - 1];
}

/** Los tipos que cuentan como gasto de categoria (cercas 1 y 14: la tabla alineada, con las dos escrituras del codigo de credito). */
const TIPOS_GASTO = new Set(['gasto', 'compra_credito', 'compra_a_credito']);

/** El umbral de 'cerca_del_tope', en porcentaje, sobre el porcentaje ya redondeado (cerca 6). */
const UMBRAL_CERCA = 80;

function estadoDe(tope: number, gastado: number, porcentaje: number | null): EstadoCategoria {
  if (gastado > tope) return 'pasado';
  if (porcentaje === null) return 'en_rango';
  if (porcentaje === 100) return 'en_el_tope';
  if (porcentaje >= UMBRAL_CERCA) return 'cerca_del_tope';
  return 'en_rango';
}

export function presupuestoPorCategoria(
  libro: readonly Linea[],
  presupuestos: readonly Presupuesto[],
  opciones: Opciones,
): ResultadoPresupuesto {
  const reporte = codigoMoneda(opciones.moneda);
  const faltas: Falta[] = [];

  // Presupuestos vigentes: moneda de reporte, tope valido, sin duplicados (cercas 7, 8 y 9).
  const vigentes = new Map<string, Presupuesto>();
  for (const p of presupuestos) {
    const categoria = String(p.categoria ?? '').trim();
    if (codigoMoneda(p.moneda) !== reporte) {
      faltas.push({
        dato: 'moneda_presupuesto',
        detalle: `El presupuesto de ${categoria} esta en ${codigoMoneda(p.moneda)} y el reporte es en ${reporte}; no entro.`,
      });
      continue;
    }
    if (typeof p.tope !== 'number' || !Number.isFinite(p.tope) || p.tope < 0) {
      faltas.push({
        dato: 'tope_invalido',
        detalle: `El tope de ${categoria} es ${String(p.tope)}; no entro.`,
      });
      continue;
    }
    const clave = normalizarTexto(categoria);
    if (vigentes.has(clave)) {
      faltas.push({
        dato: 'presupuesto_duplicado',
        detalle: `Hay dos presupuestos para ${categoria}; vale el primero y este no entro.`,
      });
      continue;
    }
    vigentes.set(clave, { categoria, tope: p.tope, moneda: reporte });
  }

  // Gasto por categoria, dentro del periodo y con fecha real (cercas 1, 2, 3, 4 y 11).
  const gastoPorCategoria = new Map<string, { nombre: string; total: number }>();
  let enPeriodo = 0;
  let aplicadas = 0;
  let noAplican = 0;

  libro.forEach((linea, indice) => {
    const fecha = String(linea.fecha ?? '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return;
    if (!esFechaReal(fecha)) {
      faltas.push({
        dato: 'fecha',
        linea: indice,
        detalle: `La fecha ${fecha} de la linea ${indice} no es una fecha real del calendario; la linea no entro.`,
      });
      return;
    }
    if (fecha < opciones.desde || fecha > opciones.hasta) return;
    enPeriodo++;
    if (typeof linea.monto !== 'number' || !Number.isFinite(linea.monto)) {
      faltas.push({
        dato: 'monto',
        linea: indice,
        detalle: `El monto de la linea ${indice} no es un numero finito; la linea no entro.`,
      });
      return;
    }
    if (!TIPOS_GASTO.has(normalizarTipo(linea.tipo))) {
      noAplican++;
      return;
    }
    let valor: number;
    if (codigoMoneda(linea.moneda) === reporte) {
      valor = Math.abs(linea.monto);
    } else {
      const tasa = (linea.tasas ?? []).find(
        (t) => codigoMoneda(t.de) === codigoMoneda(linea.moneda) && codigoMoneda(t.a) === reporte
          && Number.isFinite(t.tasa) && t.tasa > 0,
      );
      if (!tasa) {
        faltas.push({
          dato: 'tasa',
          linea: indice,
          detalle: `Falta la tasa de ${codigoMoneda(linea.moneda)} a ${reporte} para la linea ${indice}; ese gasto no entro.`,
        });
        return;
      }
      valor = Math.abs(linea.monto) * tasa.tasa;
    }
    const nombre = String(linea.categoria ?? '').trim() || '(sin categoría)';
    const clave = normalizarTexto(nombre);
    const previo = gastoPorCategoria.get(clave);
    gastoPorCategoria.set(clave, { nombre: previo?.nombre ?? nombre, total: (previo?.total ?? 0) + valor });
    aplicadas++;
  });

  // Salida por categoria, en el orden de los presupuestos recibidos (cerca 5 y 6).
  const porCategoria: CategoriaResultado[] = [];
  let topeTotal = 0;
  let gastadoTotal = 0;
  for (const p of vigentes.values()) {
    const gastado = redondear2(gastoPorCategoria.get(normalizarTexto(p.categoria))?.total ?? 0);
    const porcentaje = p.tope > 0 ? redondear2((gastado / p.tope) * 100) : null;
    porCategoria.push({
      categoria: p.categoria,
      tope: redondear2(p.tope),
      gastado,
      restante: redondear2(p.tope - gastado),
      porcentaje,
      estado: estadoDe(p.tope, gastado, porcentaje),
    });
    topeTotal += p.tope;
    gastadoTotal += gastado;
  }

  // Gasto sin presupuesto vigente, ordenado por nombre de categoria, siempre aparte.
  const sinPresupuesto = [...gastoPorCategoria.entries()]
    .filter(([clave]) => !vigentes.has(clave))
    .map(([, v]) => ({ categoria: v.nombre, gastado: redondear2(v.total) }))
    .sort((a, b) => (a.categoria < b.categoria ? -1 : a.categoria > b.categoria ? 1 : 0));
  const gastadoSinPresupuesto = sinPresupuesto.reduce((s, c) => s + c.gastado, 0);

  return {
    porCategoria,
    sinPresupuesto,
    totales: {
      tope: redondear2(topeTotal),
      gastado: redondear2(gastadoTotal),
      restante: redondear2(topeTotal - gastadoTotal),
      gastadoSinPresupuesto: redondear2(gastadoSinPresupuesto),
    },
    faltas,
    conteos: { enPeriodo, aplicadas, noAplican },
  };
}
