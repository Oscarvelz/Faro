import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { auditarLibro } from './index.ts';
import type { ClaseHallazgo, Hallazgo, LineaLibro } from './index.ts';
import { ORDEN_CLASES } from './tipos.ts';

const HOY = '2026-12-19';

const ACUSATORIO =
  /anotaste|olvidaste|duplicaste|debiste|error del usuario|tu culpa|mal anotad/i;

function L(parcial: Partial<LineaLibro> & Pick<LineaLibro, 'fecha' | 'tipo' | 'monto' | 'moneda'>): LineaLibro {
  return { ...parcial };
}

function auditar(lineas: readonly LineaLibro[], hoy = HOY): Hallazgo[] {
  return auditarLibro(lineas, { hoy });
}

function deClase(hallazgos: Hallazgo[], clase: ClaseHallazgo): Hallazgo[] {
  return hallazgos.filter((h) => h.clase === clase);
}

function assertOrdenCanonico(hallazgos: Hallazgo[]): void {
  for (let i = 1; i < hallazgos.length; i++) {
    const prev = hallazgos[i - 1];
    const cur = hallazgos[i];
    const ip = ORDEN_CLASES.indexOf(prev.clase);
    const ic = ORDEN_CLASES.indexOf(cur.clase);
    assert.ok(ip <= ic, `clase ${prev.clase} no puede ir después de ${cur.clase}`);
    if (ip === ic) {
      const a = prev.lineas;
      const b = cur.lineas;
      let cmp = 0;
      const n = Math.max(a.length, b.length);
      for (let k = 0; k < n; k++) {
        const av = a[k];
        const bv = b[k];
        if (av === undefined) {
          cmp = -1;
          break;
        }
        if (bv === undefined) {
          cmp = 1;
          break;
        }
        if (av !== bv) {
          cmp = av - bv;
          break;
        }
      }
      assert.ok(cmp <= 0, `dentro de ${cur.clase} el orden de lineas no es determinista`);
    }
  }
}

function assertNeutral(hallazgos: Hallazgo[]): void {
  for (const h of hallazgos) {
    assert.equal(ACUSATORIO.test(h.detalle), false, `detalle acusatorio: ${h.detalle}`);
    assert.ok(h.detalle.length > 0);
    const copia = h.lineas.slice().sort((a, b) => a - b);
    assert.deepEqual(h.lineas, copia, 'lineas debe ir ordenado ascendente');
  }
}

function libroOnceClases(): LineaLibro[] {
  return [
    L({ fecha: '2026-12-01', tipo: 'gasto', monto: 25, moneda: 'CRC', cuenta: 'caja', nota: 'panadería' }),
    L({ fecha: '2026-12-01', tipo: 'gasto', monto: 25, moneda: 'CRC', cuenta: 'caja', nota: 'panadería' }),
    L({ fecha: '2026-12-01', tipo: 'gasto', monto: 25, moneda: 'CRC', cuenta: 'caja', nota: 'Panaderia' }),
    L({ fecha: '2026-02-30', tipo: 'ingreso', monto: 10, moneda: 'CRC', cuenta: 'banco', nota: 'sueldo' }),
    L({ fecha: '2026-12-25', tipo: 'venta', monto: 40, moneda: 'CRC', cuenta: 'tienda', nota: 'pedido' }),
    L({ fecha: '2026-12-10', tipo: 'gasto', monto: 0, moneda: 'CRC', cuenta: 'efectivo', nota: 'cero' }),
    L({ fecha: '2026-12-11', tipo: 'remesa', monto: 50, moneda: 'USD', cuenta: 'western', nota: 'familia' }),
    L({ fecha: '2026-12-12', tipo: 'ingreso', monto: 100, moneda: 'USD', cuenta: 'mixta', nota: 'usd' }),
    L({ fecha: '2026-12-13', tipo: 'ingreso', monto: 200, moneda: 'CRC', cuenta: 'mixta', nota: 'crc' }),
    L({ fecha: '2026-12-14', tipo: 'préstamo', monto: 300, moneda: 'CRC' }),
    L({ fecha: '2026-12-05', tipo: 'mover', monto: 15, moneda: 'CRC', cuenta: 'origen', nota: 'suelto' }),
    L({ fecha: '2026-12-06', tipo: 'mover', monto: 80, moneda: 'CRC', cuenta: 'sobre', nota: 'a cartera' }),
    L({ fecha: '2026-12-06', tipo: 'mover', monto: 70, moneda: 'CRC', cuenta: 'cartera', nota: 'de sobre' }),
    L({ fecha: '2026-12-07', tipo: 'deuda', monto: 100, moneda: 'CRC', cuenta: 'visa', nota: 'corte' }),
    L({ fecha: '2026-12-08', tipo: 'abono', monto: 150, moneda: 'CRC', cuenta: 'visa', nota: 'pago' }),
  ];
}

describe('v2 · libro limpio con pares y abonos exactos', () => {
  test('par mover completo y abono igual a la deuda → []', () => {
    const limpio: LineaLibro[] = [
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 40, moneda: 'CRC', cuenta: 'caja', nota: 'a banco' }),
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 40, moneda: 'CRC', cuenta: 'banco', nota: 'de caja' }),
      L({ fecha: '2026-12-02', tipo: 'deuda', monto: 90, moneda: 'CRC', cuenta: 'visa', nota: 'corte' }),
      L({ fecha: '2026-12-03', tipo: 'abono', monto: 90, moneda: 'CRC', cuenta: 'visa', nota: 'pago' }),
    ];
    assert.deepEqual(auditar(limpio), []);
  });
});

describe('9 · mover_sin_pareja', () => {
  test('par completo misma fecha, mismo monto y dos cuentas no emite hallazgo ni duplicada_exacta', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 25, moneda: 'CRC', cuenta: 'caja', nota: 'a banco' }),
      L({ fecha: '2026-12-01', tipo: 'MOVER', monto: 25, moneda: 'crc', cuenta: 'banco', nota: 'desde caja' }),
    ]);
    assert.deepEqual(out, []);
    assert.equal(deClase(out, 'duplicada_exacta').length, 0);
    assert.equal(deClase(out, 'mover_sin_pareja').length, 0);
    assert.equal(deClase(out, 'piernas_con_monto_distinto').length, 0);
  });

  test('mover sin pierna pareja emite hecho con fecha, cuenta, monto y moneda', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 18, moneda: 'USD', cuenta: 'caja', nota: 'solo' }),
    ]);
    const h = deClase(out, 'mover_sin_pareja');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'hecho');
    assert.deepEqual(h[0].lineas, [0]);
    assert.match(h[0].detalle, /2026-12-01/);
    assert.match(h[0].detalle, /caja/);
    assert.match(h[0].detalle, /18/);
    assert.match(h[0].detalle, /USD/);
    assertNeutral(h);
  });

  test('mover sin cuenta no puede formar par de dos cuentas', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 12, moneda: 'CRC', nota: 'a banco' }),
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 12, moneda: 'CRC', cuenta: '  ', nota: 'hacia caja' }),
    ]);
    const h = deClase(out, 'mover_sin_pareja');
    assert.equal(h.length, 2);
    assert.deepEqual(h[0].lineas, [0]);
    assert.deepEqual(h[1].lineas, [1]);
    assert.match(h[0].detalle, /sin cuenta observada/);
    assert.equal(deClase(out, 'piernas_con_monto_distinto').length, 0);
    assertNeutral(h);
  });

  test('fecha inválida o monto roto no entran al emparejamiento', () => {
    const out = auditar([
      L({ fecha: '2026-02-30', tipo: 'mover', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'a banco' }),
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 0, moneda: 'CRC', cuenta: 'banco', nota: 'de caja' }),
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'ok' }),
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 10, moneda: 'CRC', cuenta: 'banco', nota: 'ok' }),
    ]);
    assert.equal(deClase(out, 'fecha_invalida').length, 1);
    assert.equal(deClase(out, 'monto_roto').length, 1);
    assert.equal(deClase(out, 'mover_sin_pareja').length, 0);
    assert.equal(deClase(out, 'piernas_con_monto_distinto').length, 0);
  });

  test('la nota prioriza la pareja nombrada frente al orden de índices', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 30, moneda: 'CRC', cuenta: 'caja', nota: 'a ahorro' }),
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 30, moneda: 'CRC', cuenta: 'banco', nota: 'otro' }),
      L({ fecha: '2026-12-01', tipo: 'mover', monto: 30, moneda: 'CRC', cuenta: 'ahorro', nota: 'de caja' }),
    ]);
    const h = deClase(out, 'mover_sin_pareja');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, [1]);
    assert.equal(deClase(out, 'piernas_con_monto_distinto').length, 0);
  });
});

describe('10 · piernas_con_monto_distinto', () => {
  test('par con montos distintos declara ambos montos y ambas cuentas', () => {
    const out = auditar([
      L({ fecha: '2026-12-04', tipo: 'mover', monto: 50, moneda: 'CRC', cuenta: 'caja', nota: 'a banco' }),
      L({ fecha: '2026-12-04', tipo: 'mover', monto: 40, moneda: 'CRC', cuenta: 'banco', nota: 'de caja' }),
    ]);
    const h = deClase(out, 'piernas_con_monto_distinto');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0, 1]);
    assert.match(h[0].detalle, /50/);
    assert.match(h[0].detalle, /40/);
    assert.match(h[0].detalle, /caja/);
    assert.match(h[0].detalle, /banco/);
    assert.equal(deClase(out, 'mover_sin_pareja').length, 0);
    assertNeutral(h);
  });

  test('exactamente dos movers restantes sin nota conflictiva también se emparejan', () => {
    const out = auditar([
      L({ fecha: '2026-12-04', tipo: 'mover', monto: 9, moneda: 'USD', cuenta: 'sobre', nota: '' }),
      L({ fecha: '2026-12-04', tipo: 'mover', monto: 8, moneda: 'usd', cuenta: 'cartera', nota: '' }),
    ]);
    const h = deClase(out, 'piernas_con_monto_distinto');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, [0, 1]);
    assert.match(h[0].detalle, /9/);
    assert.match(h[0].detalle, /8/);
  });

  test('tres movers sueltos el mismo día no se fuerzan a un par', () => {
    const out = auditar([
      L({ fecha: '2026-12-04', tipo: 'mover', monto: 1, moneda: 'CRC', cuenta: 'a1', nota: '' }),
      L({ fecha: '2026-12-04', tipo: 'mover', monto: 2, moneda: 'CRC', cuenta: 'a2', nota: '' }),
      L({ fecha: '2026-12-04', tipo: 'mover', monto: 3, moneda: 'CRC', cuenta: 'a3', nota: '' }),
    ]);
    assert.equal(deClase(out, 'piernas_con_monto_distinto').length, 0);
    assert.equal(deClase(out, 'mover_sin_pareja').length, 3);
  });
});

describe('11 · abono_que_pasa', () => {
  test('abono mayor que la deuda declara ambas cifras, entidad y moneda', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 100, moneda: 'CRC', cuenta: 'visa', nota: 'corte' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 40, moneda: 'CRC', cuenta: 'visa', nota: 'p1' }),
      L({ fecha: '2026-12-03', tipo: 'abono', monto: 70, moneda: 'CRC', cuenta: 'visa', nota: 'p2' }),
    ]);
    const h = deClase(out, 'abono_que_pasa');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'hecho');
    assert.deepEqual(h[0].lineas, [0, 1, 2]);
    assert.match(h[0].detalle, /abonado es 110/);
    assert.match(h[0].detalle, /registrado es 100/);
    assert.match(h[0].detalle, /visa/);
    assert.match(h[0].detalle, /CRC/);
    assertNeutral(h);
  });

  test('no mezcla tarjetas ni monedas distintas', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 50, moneda: 'CRC', cuenta: 'visa', nota: '' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 80, moneda: 'CRC', cuenta: 'visa', nota: '' }),
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 200, moneda: 'CRC', cuenta: 'master', nota: '' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 10, moneda: 'CRC', cuenta: 'master', nota: '' }),
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 30, moneda: 'USD', cuenta: 'visa', nota: '' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 30, moneda: 'USD', cuenta: 'visa', nota: '' }),
    ]);
    const h = deClase(out, 'abono_que_pasa');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, [0, 1]);
    assert.match(h[0].detalle, /visa/);
    assert.match(h[0].detalle, /CRC/);
    assert.equal(h[0].detalle.includes('master'), false);
    assert.equal(h[0].detalle.includes('USD'), false);
  });

  test('abono exacto, incluido 100.1 + 100.2 frente a 200.3, no emite hallazgo', () => {
    const exacto = auditar([
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 200.3, moneda: 'CRC', cuenta: 'visa', nota: '' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 100.1, moneda: 'CRC', cuenta: 'visa', nota: '' }),
      L({ fecha: '2026-12-03', tipo: 'abono', monto: 100.2, moneda: 'CRC', cuenta: 'visa', nota: '' }),
    ]);
    assert.equal(deClase(exacto, 'abono_que_pasa').length, 0);

    const ruido = auditar([
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 10.1, moneda: 'CRC', cuenta: 'mc', nota: '' }),
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 10.2, moneda: 'CRC', cuenta: 'mc', nota: '' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 20.3, moneda: 'CRC', cuenta: 'mc', nota: '' }),
    ]);
    assert.equal(deClase(ruido, 'abono_que_pasa').length, 0);

    const menor = auditar([
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 80, moneda: 'CRC', cuenta: 'visa', nota: '' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 20, moneda: 'CRC', cuenta: 'visa', nota: '' }),
    ]);
    assert.equal(deClase(menor, 'abono_que_pasa').length, 0);
  });

  test('agrupa por nota si no hay cuenta; compra a credito cuenta como deuda', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'compra_credito', monto: 25, moneda: 'CRC', nota: 'Luis' }),
      L({ fecha: '2026-12-02', tipo: 'compra a credito', monto: 10, moneda: 'CRC', nota: 'luis' }),
      L({ fecha: '2026-12-03', tipo: 'abono', monto: 40, moneda: 'CRC', nota: 'Luis' }),
    ]);
    const h = deClase(out, 'abono_que_pasa');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, [0, 1, 2]);
    assert.match(h[0].detalle, /abonado es 40/);
    assert.match(h[0].detalle, /registrado es 35/);
  });

  test('líneas sin cuenta ni nota no forman un cubo anónimo', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 10, moneda: 'CRC' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 50, moneda: 'CRC' }),
    ]);
    assert.equal(deClase(out, 'abono_que_pasa').length, 0);
    assert.equal(deClase(out, 'prestamo_sin_nombre').length, 1);
  });
});

describe('v2 · orden de las 11 clases y redacción', () => {
  test('un hallazgo de cada clase 1..11 en orden canónico', () => {
    const out = auditar(libroOnceClases());
    assert.equal(out.length, 11);
    assert.deepEqual(
      out.map((h) => h.clase),
      // Tajada 3: ORDEN_CLASES grew to 12 classes with class 12 (programa_vencido_sin_hecho).
      [...ORDEN_CLASES.slice(0, 11)],
    );
    assertOrdenCanonico(out);
    assertNeutral(out);

    assert.equal(out[8].clase, 'mover_sin_pareja');
    assert.equal(out[8].severidad, 'hecho');
    assert.deepEqual(out[8].lineas, [10]);

    assert.equal(out[9].clase, 'piernas_con_monto_distinto');
    assert.equal(out[9].severidad, 'sospecha');
    assert.deepEqual(out[9].lineas, [11, 12]);
    assert.match(out[9].detalle, /80/);
    assert.match(out[9].detalle, /70/);

    assert.equal(out[10].clase, 'abono_que_pasa');
    assert.equal(out[10].severidad, 'hecho');
    assert.deepEqual(out[10].lineas, [13, 14]);
    assert.match(out[10].detalle, /abonado es 150/);
    assert.match(out[10].detalle, /registrado es 100/);
  });

  test('el orden no depende de invertir el libro', () => {
    const invertido = libroOnceClases().slice().reverse();
    const out = auditar(invertido);
    assert.equal(out.length, 11);
    assert.deepEqual(
      out.map((h) => h.clase),
      // Tajada 3: ORDEN_CLASES grew to 12 classes with class 12 (programa_vencido_sin_hecho).
      [...ORDEN_CLASES.slice(0, 11)],
    );
    assertOrdenCanonico(out);
    assert.deepEqual(out[8].lineas, [4]);
    assert.deepEqual(out[9].lineas, [2, 3]);
    assert.deepEqual(out[10].lineas, [0, 1]);
  });
});
