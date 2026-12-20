import type { CasoAdverso } from './tipos.ts';

/**
 * La verificacion interna del banco: comprueba que cada salida esperada
 * es consistente consigo misma y con las identidades que la
 * especificacion cerrada de cada modulo manda (restante como tope menos
 * gastado, libre como saldo menos comprometido, totales como sumas).
 * NO corre los modulos: este banco lo sella el Juez · Circulo ❄️ antes
 * de que corra contra ellos, y la corrida es un acto posterior, en el
 * asiento que el juez declare. Su unico oficio aqui es que el banco no
 * se contradiga a si mismo.
 */

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

const FALTAS_PRESUPUESTO = new Set(['tasa', 'presupuesto_duplicado', 'tope_invalido', 'moneda_presupuesto', 'fecha']);
const FALTAS_LIQUIDEZ = new Set(['tasa', 'cuenta', 'direccion', 'fecha']);

export function verificarCaso(caso: CasoAdverso): readonly string[] {
  const fallos: string[] = [];
  const mal = (mensaje: string) => fallos.push(`${caso.id}: ${mensaje}`);

  if (caso.modulo === 'presupuesto') {
    const e = caso.esperado;
    let tope = 0;
    let gastado = 0;
    for (const c of e.porCategoria) {
      if (redondear2(c.tope - c.gastado) !== c.restante) mal(`restante de ${c.categoria} no es tope menos gastado`);
      const porcentaje = c.tope > 0 ? redondear2((c.gastado / c.tope) * 100) : null;
      if (porcentaje !== c.porcentaje) mal(`porcentaje de ${c.categoria} no cuadra con tope y gastado`);
      const estado = c.gastado > c.tope ? 'pasado'
        : porcentaje === null ? 'en_rango'
        : porcentaje === 100 ? 'en_el_tope'
        : porcentaje >= 80 ? 'cerca_del_tope' : 'en_rango';
      if (estado !== c.estado) mal(`estado de ${c.categoria} no es el que su porcentaje manda`);
      tope += c.tope;
      gastado += c.gastado;
    }
    if (redondear2(tope) !== e.totales.tope) mal('el tope total no es la suma de las categorias');
    if (redondear2(gastado) !== e.totales.gastado) mal('el gastado total no es la suma de las categorias');
    const sinP = e.sinPresupuesto.reduce((s, c) => s + c.gastado, 0);
    if (redondear2(sinP) !== e.totales.gastadoSinPresupuesto) mal('el gasto sin presupuesto no es la suma de su lista');
    if (e.conteos.aplicadas + e.conteos.noAplican > e.conteos.enPeriodo) mal('aplicadas y noAplican pasan a enPeriodo');
    for (const f of e.faltas) if (!FALTAS_PRESUPUESTO.has(f.dato)) mal(`falta desconocida para el modulo: ${f.dato}`);
  } else {
    const e = caso.esperado;
    let saldo = 0;
    let comprometido = 0;
    for (const c of e.porCuenta) {
      if (redondear2(c.saldo - c.comprometido) !== c.libre) mal(`libre de ${c.cuenta} no es saldo menos comprometido`);
      if ((c.libre < 0) !== (c.estado === 'descubierta')) mal(`estado de ${c.cuenta} no es el que su libre manda`);
      const suma = c.compromisos.reduce((s, x) => s + x.monto, 0);
      if (redondear2(suma) !== c.comprometido) mal(`comprometido de ${c.cuenta} no es la suma de su lista`);
      for (const comp of c.compromisos) {
        if (comp.vencido !== (comp.fecha < caso.entrada.opciones.hoy)) mal(`vencido de la linea ${comp.linea} no es el que su fecha manda`);
      }
      saldo += c.saldo;
      comprometido += c.comprometido;
    }
    if (redondear2(saldo) !== e.totales.saldo) mal('el saldo total no es la suma de las cuentas');
    if (redondear2(comprometido) !== e.totales.comprometido) mal('el comprometido total no es la suma de las cuentas');
    if (e.conteos.lineasLibro !== caso.entrada.libro.length) mal('lineasLibro no es el largo del libro');
    for (const f of e.faltas) if (!FALTAS_LIQUIDEZ.has(f.dato)) mal(`falta desconocida para el modulo: ${f.dato}`);
  }
  return fallos;
}

export function verificarBanco(casos: readonly CasoAdverso[]): { caso: string; fallos: readonly string[] }[] {
  return casos
    .map((caso) => ({ caso: caso.id, fallos: verificarCaso(caso) }))
    .filter((r) => r.fallos.length > 0);
}
