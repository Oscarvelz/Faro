// Las cercas del encargo: una moneda = trivial y válida; ninguna tasa de fuera del libro; ninguna tasa se inventa
// para un par no cotizado ni se encadenan dos; la tasa propia se aplica en el sentido del reporte, dividiendo
// contra el sentido de la cotización; sin estado; autocontenido. Material sintético.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { reconciliar } from './reconciliacion.ts';
import { LIBRO_A_MANO, LIBRO_UNA_MONEDA, OPCIONES_A_MANO, OPCIONES_UNA_MONEDA } from './libro-prueba.ts';
import type { Linea } from './tipos.ts';

const NOV = { desde: '2026-11-01', hasta: '2026-11-30' } as const;

describe('una sola moneda: trivial y válida', () => {
  /*
   * A MANO (NIO): Caja Sauce abre 3.000,00; +2.500,00 traspaso; −640,75 → neto 1.859,25, cierra 4.859,25.
   * Banco Tordo abre 0; +12.000,00; −2.500,00 traspaso; −3.900,00; +1.200,00 remesa recibida → neto 6.800,00.
   * Total neto 8.659,25 (= 12.000,00 − 640,75 − 3.900,00 + 1.200,00); efecto 0; valor 3.000,00 → 11.659,25.
   */
  const r = reconciliar(LIBRO_UNA_MONEDA, OPCIONES_UNA_MONEDA);

  it('efecto cambiario cero, sin faltas, sin tasas', () => {
    assert.equal(r.bimoneda, false);
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.total.efectoCambiario, { monto: 0, moneda: 'NIO' });
    for (const c of r.cuentas) assert.deepEqual(c.efectoCambiario, { monto: 0, moneda: 'NIO' });
  });

  it('el neto real es el neto del libro: 8.659,25 NIO, por cuenta 1.859,25 y 6.800,00', () => {
    assert.deepEqual(r.total.netoReal, { monto: 8659.25, moneda: 'NIO' });
    assert.deepEqual(r.cuentas.map((c) => [c.cuenta, c.netoReal.monto]), [
      ['Caja Sauce', 1859.25],
      ['Banco Tordo', 6800],
    ]);
    assert.deepEqual(r.total.valorInicial, { monto: 3000, moneda: 'NIO' });
    assert.deepEqual(r.total.valorFinal, { monto: 11659.25, moneda: 'NIO' });
    assert.deepEqual(r.total.traspasos, { monto: 0, moneda: 'NIO' });
  });

  it('lo declara como trivial y válida', () => {
    assert.ok(r.declaraciones.some((d) => /trivial y válida, con efecto cambiario cero/.test(d)));
  });

  it('el libro de una moneda reportado en otra no es trivial: pide tasas', () => {
    const r2 = reconciliar(LIBRO_UNA_MONEDA, { ...OPCIONES_UNA_MONEDA, moneda: 'USD' });
    assert.equal(r2.bimoneda, true);
    assert.ok(r2.faltas.length > 0);
    assert.ok(r2.faltas.every((f) => f.par === null || f.par.startsWith('NIO→USD')));
  });

  it('un libro vacío da todo cero, sin faltas', () => {
    const r3 = reconciliar([], OPCIONES_UNA_MONEDA);
    assert.deepEqual(r3.cuentas, []);
    assert.deepEqual(r3.faltas, []);
    assert.deepEqual(r3.total.netoReal, { monto: 0, moneda: 'NIO' });
    assert.deepEqual(r3.total.efectoCambiario, { monto: 0, moneda: 'NIO' });
  });
});

describe('ninguna tasa sale de fuera del libro', () => {
  const gastoUSD = (tasas?: Linea['tasas']): Linea => ({ fecha: '2026-11-05', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Cuenta Garza', tasas });

  it('la tasa de cierre de la entrada no reemplaza la tasa propia que falta', () => {
    const r = reconciliar([gastoUSD()], { moneda: 'NIO', ...NOV, tasasCierre: [{ de: 'USD', a: 'NIO', tasa: 36.8 }] });
    assert.equal(r.faltas.length, 1);
    assert.equal(r.faltas[0].dato, 'tasa');
    assert.equal(r.faltas[0].par, 'USD→NIO');
    assert.deepEqual(r.total.salidas, { monto: 0, moneda: 'NIO' });
  });

  it('una tasa guardada al revés se aplica dividiendo: es la tasa misma del libro (fallo del comandante, 2026-12-20)', () => {
    // La línea cotiza NIO→USD a 0,0273 y el reporte es en NIO: 100,00 USD ÷ 0,0273 = 3.663,00 NIO, al centavo.
    // El cierre va aparte, como opción explícita: a 36,80, el saldo de −100,00 USD vale −3.680,00 y el efecto es −17,00.
    const r = reconciliar([gastoUSD([{ de: 'NIO', a: 'USD', tasa: 0.0273 }])], { moneda: 'NIO', ...NOV, tasasCierre: [{ de: 'USD', a: 'NIO', tasa: 36.8 }] });
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.total.salidas, { monto: 3663, moneda: 'NIO' });
    assert.deepEqual(r.total.efectoCambiario, { monto: -17, moneda: 'NIO' });
  });

  it('dos tasas no se encadenan (EUR→USD y USD→NIO no dan EUR→NIO)', () => {
    const r = reconciliar(
      [{ fecha: '2026-11-05', monto: 50, moneda: 'EUR', tipo: 'gasto', cuenta: 'Cuenta Ostra', tasas: [{ de: 'EUR', a: 'USD', tasa: 1.08 }, { de: 'USD', a: 'NIO', tasa: 36.6 }] }],
      { moneda: 'NIO', ...NOV },
    );
    assert.equal(r.faltas.length, 1);
    assert.equal(r.faltas[0].par, 'EUR→NIO');
  });

  it('«pesos» nunca se convierte por sí solo: pide su tasa PESOS→NIO', () => {
    const r = reconciliar([{ fecha: '2026-11-05', monto: 500, moneda: 'pesos', tipo: 'gasto', cuenta: 'Monedero Coral' }], { moneda: 'NIO', ...NOV });
    assert.equal(r.faltas.length, 1);
    assert.equal(r.faltas[0].par, 'PESOS→NIO');
  });

  it('la tasa de cierre al revés se aplica dividiendo entre la cotización misma (fallo del comandante, 2026-12-20)', () => {
    // A mano: Garza cierra con 1.150,20 USD; ÷ 0,0272 = 42.286,76 NIO. Efecto: 42.286,76 − 36.500,00 − 5.552,34 = 234,42.
    const r = reconciliar(LIBRO_A_MANO, { ...OPCIONES_A_MANO, tasasCierre: [{ de: 'NIO', a: 'USD', tasa: 0.0272 }] });
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.total.netoReal, { monto: 7161.84, moneda: 'NIO' });
    assert.deepEqual(r.total.efectoCambiario, { monto: 234.42, moneda: 'NIO' });
    const garza = r.cuentas.find((c) => c.cuenta === 'Cuenta Garza')!.posiciones[0];
    assert.deepEqual(garza.valorFinal, { monto: 42286.76, moneda: 'NIO' });
    assert.equal(garza.tasaCierre, 0.0272);
  });

  it('el módulo no lee el reloj ni guarda una tasa de hoy', () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts') && !x.endsWith('.test.ts') && x !== 'libro-prueba.ts')) {
      const src = readFileSync(join(dir, f), 'utf8');
      assert.doesNotMatch(src, /Date\.now|new Date\(\)/, f);
    }
  });
});

describe('sin estado', () => {
  it('no toca la entrada y da lo mismo dos veces', () => {
    const copia = JSON.parse(JSON.stringify(LIBRO_A_MANO));
    const opc = JSON.parse(JSON.stringify(OPCIONES_A_MANO));
    const a = reconciliar(LIBRO_A_MANO, OPCIONES_A_MANO);
    const b = reconciliar(LIBRO_A_MANO, OPCIONES_A_MANO);
    assert.deepEqual(a, b);
    assert.deepEqual(JSON.parse(JSON.stringify(LIBRO_A_MANO)), copia);
    assert.deepEqual(JSON.parse(JSON.stringify(OPCIONES_A_MANO)), opc);
  });

  it('las líneas posteriores al período no se leen, aunque estén rotas', () => {
    const r = reconciliar([...LIBRO_A_MANO, { fecha: '2027-01-02', monto: Number.NaN, moneda: '', tipo: 'gasto' }], OPCIONES_A_MANO);
    assert.deepEqual(r.faltas, []);
    assert.equal(r.lineas.posteriores, 2);
  });

  it('deuda y compra a crédito no entran en el saldo, y se cuentan', () => {
    const r = reconciliar(
      [...LIBRO_UNA_MONEDA, { fecha: '2026-11-09', monto: 700, moneda: 'NIO', tipo: 'compra_credito', cuenta: 'Tarjeta Mirlo' }],
      OPCIONES_UNA_MONEDA,
    );
    assert.equal(r.lineas.fueraDelSaldo, 1);
    assert.deepEqual(r.total.netoReal, { monto: 8659.25, moneda: 'NIO' });
    assert.equal(r.cuentas.some((c) => c.cuenta === 'Tarjeta Mirlo'), false);
  });
});

describe('la entrada se valida', () => {
  it('sin moneda de reporte, sin fechas o con fechas al revés: TypeError', () => {
    assert.throws(() => reconciliar(LIBRO_A_MANO, { ...OPCIONES_A_MANO, moneda: '' }), TypeError);
    assert.throws(() => reconciliar(LIBRO_A_MANO, { ...OPCIONES_A_MANO, desde: '2026-11' }), TypeError);
    assert.throws(() => reconciliar(LIBRO_A_MANO, { ...OPCIONES_A_MANO, desde: '2026-12-01' }), TypeError);
    assert.throws(() => reconciliar(LIBRO_A_MANO, { ...OPCIONES_A_MANO, hasta: '2026-02-30' }), TypeError);
    assert.throws(() => reconciliar('libro' as unknown as Linea[], OPCIONES_A_MANO), TypeError);
    assert.throws(() => reconciliar(LIBRO_A_MANO, { ...OPCIONES_A_MANO, tasasCierre: 36.8 as unknown as [] }), TypeError);
  });
});

describe('autocontenido', () => {
  const dir = dirname(fileURLToPath(import.meta.url));

  it('solo importa de su carpeta y de node:', () => {
    let imports = 0;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts'))) {
      for (const linea of readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => /^import\b/.test(l) || /^\} from /.test(l))) {
        const m = /from '([^']+)'/.exec(linea);
        if (!m) continue;
        imports++;
        assert.ok(m[1].startsWith('./') || m[1].startsWith('node:'), `${f}: ${linea}`);
      }
    }
    assert.ok(imports > 15, `solo ${imports} imports leídos`);
  });

  it('ninguna fuente del módulo (fuera de las pruebas) toca el disco ni la red', () => {
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts') && !x.endsWith('.test.ts') && x !== 'libro-prueba.ts')) {
      const src = readFileSync(join(dir, f), 'utf8');
      assert.doesNotMatch(src, /node:fs|node:http|fetch\(|writeFile|localStorage|indexedDB/, f);
    }
  });

  it('no importa nada de horizonte ni de derivadas (no proyecta)', () => {
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts'))) {
      const src = readFileSync(join(dir, f), 'utf8');
      assert.doesNotMatch(src, /from '\.\.\//, f);
    }
  });
});

describe('la división contra el sentido de la cotización (la cura de la centésima)', () => {
  it('el ancla: 56.575,00 NIO a 36,5 por dólar, reportado en USD, da 1.550,00 exacto', () => {
    // El libro cotiza 36,5 NIO por dólar (USD→NIO). Reportar en USD divide entre 36,5,
    // la tasa misma del libro: 56.575 ÷ 36,5 = 1.550 exacto. Con un recíproco redondeado
    // a seis decimales (0,027397) daría 1.549,99: esa centésima era el defecto.
    const libro: Linea[] = [
      { fecha: '2026-11-05', monto: 56575, moneda: 'NIO', tipo: 'ingreso', cuenta: 'Banco Zulu', tasas: [{ de: 'USD', a: 'NIO', tasa: 36.5 }] },
    ];
    const r = reconciliar(libro, { moneda: 'USD', ...NOV, tasasCierre: [{ de: 'USD', a: 'NIO', tasa: 36.5 }] });
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.total.netoReal, { monto: 1550, moneda: 'USD' });
    assert.deepEqual(r.total.valorFinal, { monto: 1550, moneda: 'USD' });
    assert.deepEqual(r.total.efectoCambiario, { monto: 0, moneda: 'USD' });
  });

  it('la tasa directa manda sobre la inversa cuando el libro guarda las dos', () => {
    const libro: Linea[] = [
      {
        fecha: '2026-11-05', monto: 3650, moneda: 'NIO', tipo: 'ingreso', cuenta: 'Banco Zulu',
        tasas: [{ de: 'USD', a: 'NIO', tasa: 36.5 }, { de: 'NIO', a: 'USD', tasa: 0.0274 }],
      },
    ];
    const r = reconciliar(libro, { moneda: 'USD', ...NOV });
    // Con la directa: 3.650 × 0,0274 = 100,01. Dividiendo daría 100,00: vale la directa guardada.
    assert.deepEqual(r.total.netoReal, { monto: 100.01, moneda: 'USD' });
  });
});
