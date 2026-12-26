import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { auditarLibro } from './index.ts';
import type { ClaseHallazgo, Hallazgo, LineaLibro } from './index.ts';
import { sumarDiasIso } from './fecha.ts';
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

function libroDoceClases(): LineaLibro[] {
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
    L({ fecha: '2026-12-01', tipo: 'programa', monto: 7, moneda: 'CRC', cuenta: 'meta', nota: 'viaje' }),
  ];
}

describe('v3 · calendario civil de la ventana', () => {
  test('sumarDiasIso cruza mes, año y bisiesto sin Date', () => {
    assert.equal(sumarDiasIso('2026-01-25', 10), '2026-02-04');
    assert.equal(sumarDiasIso('2026-01-22', 10), '2026-02-01');
    assert.equal(sumarDiasIso('2025-12-25', 10), '2026-01-04');
    assert.equal(sumarDiasIso('2024-02-25', 10), '2024-03-06');
    assert.equal(sumarDiasIso('2026-12-01', 0), '2026-12-01');
    assert.equal(sumarDiasIso('2026-12-01', 10), '2026-12-11');
  });
});

describe('12 · programa_vencido_sin_hecho', () => {
  test('programa cumplido en su fecha exacta no emite hallazgo ni duplicada_exacta', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'programa', monto: 25, moneda: 'CRC', cuenta: 'caja', nota: 'viaje' }),
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 25, moneda: 'CRC', cuenta: 'caja', nota: 'pasaje' }),
    ]);
    assert.deepEqual(out, []);
    assert.equal(deClase(out, 'duplicada_exacta').length, 0);
    assert.equal(deClase(out, 'duplicada_cercana').length, 0);
    assert.equal(deClase(out, 'programa_vencido_sin_hecho').length, 0);
  });

  test('cumplido el día +10, incluido cruce de mes y de año; el día +11 sí emite', () => {
    const mes = auditar([
      L({ fecha: '2026-01-25', tipo: 'programa', monto: 12, moneda: 'CRC', cuenta: 'meta', nota: 'curso' }),
      L({ fecha: '2026-02-04', tipo: 'gasto', monto: 12, moneda: 'crc', cuenta: 'meta', nota: 'pago curso' }),
    ]);
    assert.equal(deClase(mes, 'programa_vencido_sin_hecho').length, 0);

    const anio = auditar([
      L({ fecha: '2025-12-25', tipo: 'programa', monto: 8, moneda: 'USD', cuenta: 'ahorro', nota: 'meta' }),
      L({ fecha: '2026-01-04', tipo: 'ahorro', monto: 8, moneda: 'USD', cuenta: 'ahorro', nota: 'depósito' }),
    ]);
    assert.equal(deClase(anio, 'programa_vencido_sin_hecho').length, 0);

    const tarde = auditar([
      L({ fecha: '2026-01-25', tipo: 'programa', monto: 12, moneda: 'CRC', cuenta: 'meta', nota: 'curso' }),
      L({ fecha: '2026-02-05', tipo: 'gasto', monto: 12, moneda: 'CRC', cuenta: 'meta', nota: 'pago curso' }),
    ]);
    const h = deClase(tarde, 'programa_vencido_sin_hecho');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0]);
    assertNeutral(h);
  });

  test('programa vencido sin hecho por cuenta declara fecha, monto, moneda y cuenta', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'programa', monto: 40, moneda: 'USD', cuenta: 'meta', nota: 'viaje' }),
    ]);
    const h = deClase(out, 'programa_vencido_sin_hecho');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0]);
    assert.match(h[0].detalle, /2026-12-01/);
    assert.match(h[0].detalle, /40/);
    assert.match(h[0].detalle, /USD/);
    assert.match(h[0].detalle, /meta/);
    assertNeutral(h);
  });

  test('programa vencido sin cuenta se cumple si la nota del hecho contiene la nota del programa', () => {
    const cumplido = auditar([
      L({ fecha: '2026-12-01', tipo: 'programa', monto: 15, moneda: 'CRC', nota: 'Viaje' }),
      L({ fecha: '2026-12-03', tipo: 'gasto', monto: 15, moneda: 'CRC', cuenta: 'caja', nota: 'pago viaje norte' }),
    ]);
    assert.equal(deClase(cumplido, 'programa_vencido_sin_hecho').length, 0);

    const sinHecho = auditar([
      L({ fecha: '2026-12-01', tipo: 'programa', monto: 15, moneda: 'CRC', nota: 'viaje' }),
      L({ fecha: '2026-12-03', tipo: 'gasto', monto: 15, moneda: 'CRC', cuenta: 'caja', nota: 'bus' }),
    ]);
    const h = deClase(sinHecho, 'programa_vencido_sin_hecho');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0]);
    assert.match(h[0].detalle, /2026-12-01/);
    assert.match(h[0].detalle, /15/);
    assert.match(h[0].detalle, /CRC/);
    assert.match(h[0].detalle, /viaje/);
    assertNeutral(h);
  });

  test('programa en hoy y programa futuro no emiten hallazgo', () => {
    const out = auditar([
      L({ fecha: HOY, tipo: 'programa', monto: 9, moneda: 'CRC', cuenta: 'meta', nota: 'hoy' }),
      L({ fecha: '2026-12-25', tipo: 'programa', monto: 11, moneda: 'CRC', cuenta: 'meta', nota: 'navidad' }),
    ]);
    assert.equal(deClase(out, 'programa_vencido_sin_hecho').length, 0);
    assert.equal(deClase(out, 'fecha_futura').length, 0);
    assert.deepEqual(out, []);
  });

  test('un movimiento estrictamente anterior a la fecha del programa no lo cumple', () => {
    const out = auditar([
      L({ fecha: '2026-12-05', tipo: 'programa', monto: 20, moneda: 'CRC', cuenta: 'caja', nota: 'renta' }),
      L({ fecha: '2026-12-04', tipo: 'gasto', monto: 20, moneda: 'CRC', cuenta: 'caja', nota: 'adelanto' }),
    ]);
    const h = deClase(out, 'programa_vencido_sin_hecho');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, [0]);
    assertNeutral(h);
  });

  test('un solo movimiento que calza con dos programas vencidos cumple solo el más temprano', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'programa', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'uno' }),
      L({ fecha: '2026-12-05', tipo: 'programa', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'dos' }),
      L({ fecha: '2026-12-06', tipo: 'gasto', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'pago' }),
    ]);
    const h = deClase(out, 'programa_vencido_sin_hecho');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, [1]);
    assert.match(h[0].detalle, /2026-12-05/);
    assertNeutral(h);
  });

  test('fecha inválida o monto roto no entran a la clase 12', () => {
    const out = auditar([
      L({ fecha: '2026-02-30', tipo: 'programa', monto: 5, moneda: 'CRC', cuenta: 'meta', nota: 'a' }),
      L({ fecha: '2026-12-01', tipo: 'programa', monto: 0, moneda: 'CRC', cuenta: 'meta', nota: 'b' }),
    ]);
    assert.equal(deClase(out, 'fecha_invalida').length, 1);
    assert.equal(deClase(out, 'monto_roto').length, 1);
    assert.equal(deClase(out, 'programa_vencido_sin_hecho').length, 0);
  });

  test('programa sin cuenta ni nota no puede emparejarse y emite la sospecha', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'programa', monto: 6, moneda: 'CRC' }),
      L({ fecha: '2026-12-01', tipo: 'gasto', monto: 6, moneda: 'CRC', cuenta: 'caja', nota: 'x' }),
    ]);
    const h = deClase(out, 'programa_vencido_sin_hecho');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, [0]);
    assert.match(h[0].detalle, /2026-12-01/);
    assert.match(h[0].detalle, /6/);
    assert.match(h[0].detalle, /CRC/);
    assertNeutral(h);
  });
});

describe('v3 · orden de las 12 clases y redacción', () => {
  test('un hallazgo de cada clase 1..12 en orden canónico', () => {
    const out = auditar(libroDoceClases());
    assert.equal(out.length, 12);
    assert.deepEqual(
      out.map((h) => h.clase),
      // Tajada 4: ORDEN_CLASES grew to 14 classes with classes 13 and 14 (saldo_dicho_contra_libro, deuda_dicha_contra_libro).
      [...ORDEN_CLASES.slice(0, 12)],
    );
    // Tajada 4: ORDEN_CLASES grew to 14; this suite still exercises the first 12.
    assert.equal(ORDEN_CLASES.slice(0, 12).length, 12);
    assert.equal(ORDEN_CLASES[11], 'programa_vencido_sin_hecho');
    assertOrdenCanonico(out);
    assertNeutral(out);

    assert.equal(out[11].clase, 'programa_vencido_sin_hecho');
    assert.equal(out[11].severidad, 'sospecha');
    assert.deepEqual(out[11].lineas, [15]);
    assert.match(out[11].detalle, /2026-12-01/);
    assert.match(out[11].detalle, /7/);
    assert.match(out[11].detalle, /CRC/);
    assert.match(out[11].detalle, /meta/);
  });

  test('el orden no depende de invertir el libro', () => {
    const invertido = libroDoceClases().slice().reverse();
    const out = auditar(invertido);
    assert.equal(out.length, 12);
    assert.deepEqual(
      out.map((h) => h.clase),
      // Tajada 4: ORDEN_CLASES grew to 14 classes with classes 13 and 14 (saldo_dicho_contra_libro, deuda_dicha_contra_libro).
      [...ORDEN_CLASES.slice(0, 12)],
    );
    assertOrdenCanonico(out);
    assert.deepEqual(out[11].lineas, [0]);
    assertNeutral(out);
  });
});
