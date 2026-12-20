import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditarLibro } from './index.ts';
import type { ClaseHallazgo, Dicho, Hallazgo, LineaLibro } from './index.ts';
import { ORDEN_CLASES } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const HOY = '2026-12-19';

const ACUSATORIO =
  /anotaste|olvidaste|duplicaste|debiste|error del usuario|tu culpa|mal anotad|miente|incorrecto|equivocad/i;

function L(parcial: Partial<LineaLibro> & Pick<LineaLibro, 'fecha' | 'tipo' | 'monto' | 'moneda'>): LineaLibro {
  return { ...parcial };
}

function S(parcial: Partial<Dicho> & Pick<Extract<Dicho, { clase: 'saldo' }>, 'nombre' | 'cantidad' | 'moneda'>): Dicho {
  /* ENMIENDA DE CANON (1.3.963): molde de tipado solamente;
   * el objeto construido es el mismo que midió el asiento. */
  return { clase: 'saldo', fecha: null, ...parcial } as Dicho;
}

function D(
  parcial: Partial<Extract<Dicho, { clase: 'deuda' }>> &
    Pick<Extract<Dicho, { clase: 'deuda' }>, 'direccion' | 'nombre' | 'cantidad' | 'moneda'>,
): Dicho {
  return { clase: 'deuda', fecha: null, ...parcial };
}

function auditar(lineas: readonly LineaLibro[], dichos?: readonly Dicho[], hoy = HOY): Hallazgo[] {
  return dichos === undefined ? auditarLibro(lineas, { hoy }) : auditarLibro(lineas, { hoy, dichos });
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

function libroCaja(): LineaLibro[] {
  return [
    L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 100, moneda: 'CRC', cuenta: 'caja', nota: 'sueldo' }),
    L({ fecha: '2026-12-02', tipo: 'venta', monto: 20, moneda: 'CRC', cuenta: 'caja', nota: 'pan' }),
    L({ fecha: '2026-12-03', tipo: 'remesa recibida', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'Ana' }),
    L({ fecha: '2026-12-04', tipo: 'ahorro', monto: 5, moneda: 'CRC', cuenta: 'caja', nota: 'meta' }),
    L({ fecha: '2026-12-05', tipo: 'gasto', monto: 15, moneda: 'CRC', cuenta: 'caja', nota: 'bus' }),
    L({ fecha: '2026-12-06', tipo: 'remesa enviada', monto: 8, moneda: 'CRC', cuenta: 'caja', nota: 'Luis' }),
    L({ fecha: '2026-12-07', tipo: 'mover', monto: 7, moneda: 'CRC', cuenta: 'caja', nota: 'a banco' }),
    L({ fecha: '2026-12-07', tipo: 'mover', monto: 7, moneda: 'CRC', cuenta: 'banco', nota: 'de caja' }),
    L({ fecha: '2026-12-08', tipo: 'mover', monto: 4, moneda: 'CRC', cuenta: 'caja', nota: 'de sobre' }),
    L({ fecha: '2026-12-08', tipo: 'mover', monto: 4, moneda: 'CRC', cuenta: 'sobre', nota: 'a caja' }),
    L({ fecha: '2026-12-09', tipo: 'programa', monto: 99, moneda: 'CRC', cuenta: 'caja', nota: 'viaje' }),
    L({ fecha: '2026-12-20', tipo: 'ingreso', monto: 50, moneda: 'CRC', cuenta: 'caja', nota: 'después' }),
    L({ fecha: '2026-12-10', tipo: 'ingreso', monto: 3, moneda: 'CRC', cuenta: 'Cája', nota: 'acento' }),
  ];
}

/** 100+20+10+5-15-8-7+4+3 = 112. El programa y la línea posterior al corte no entran. */
const SALDO_CAJA = 112;

function libroCatorceClases(): LineaLibro[] {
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
    L({ fecha: '2026-12-15', tipo: 'ingreso', monto: 40, moneda: 'CRC', cuenta: 'ahorro', nota: 'base' }),
    L({ fecha: '2026-12-16', tipo: 'prestamo', monto: 80, moneda: 'CRC', cuenta: 'pedro', nota: 'presté' }),
  ];
}

describe('v4 · compatibilidad con la tajada 3', () => {
  test('sin dichos, con dichos undefined y con dichos [] la salida es idéntica', () => {
    const libro = libroCatorceClases();
    const sin = auditarLibro(libro, { hoy: HOY });
    const undef = auditarLibro(libro, { hoy: HOY, dichos: undefined });
    const vacio = auditarLibro(libro, { hoy: HOY, dichos: [] });
    assert.deepEqual(undef, sin);
    assert.deepEqual(vacio, sin);
    assert.equal(deClase(sin, 'saldo_dicho_contra_libro').length, 0);
    assert.equal(deClase(sin, 'deuda_dicha_contra_libro').length, 0);
    assert.equal(sin.length, 12);
  });

  test('hoy inválido se detiene igual aunque vengan dichos', () => {
    const out = auditarLibro(libroCaja(), {
      hoy: '2025-02-29',
      dichos: [S({ nombre: 'caja', cantidad: 1, moneda: 'CRC' })],
    });
    assert.equal(out.length, 1);
    assert.equal(out[0].clase, 'fecha_invalida');
    assert.deepEqual(out[0].lineas, []);
  });
});

describe('13 · saldo_dicho_contra_libro', () => {
  test('saldo dicho igual al computado, con signos, sin programa y sin líneas posteriores', () => {
    const out = auditar(libroCaja(), [S({ nombre: 'caja', cantidad: SALDO_CAJA, moneda: 'CRC', fecha: HOY })]);
    assert.equal(deClase(out, 'saldo_dicho_contra_libro').length, 0);
    assertNeutral(out);
  });

  test('prestamo, deuda y abono entran al saldo con signo −, + y −', () => {
    const libro = [
      L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 50, moneda: 'CRC', cuenta: 'caja', nota: 'base' }),
      L({ fecha: '2026-12-02', tipo: 'deuda', monto: 30, moneda: 'CRC', cuenta: 'caja', nota: 'entrada' }),
      L({ fecha: '2026-12-03', tipo: 'abono', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'pago' }),
      L({ fecha: '2026-12-04', tipo: 'prestamo', monto: 6, moneda: 'CRC', cuenta: 'caja', nota: 'salida' }),
    ];
    const igual = auditar(libro, [S({ nombre: 'caja', cantidad: 64, moneda: 'crc' })]);
    assert.equal(deClase(igual, 'saldo_dicho_contra_libro').length, 0);

    const distinto = auditar(libro, [S({ nombre: 'caja', cantidad: 50, moneda: 'CRC' })]);
    const h = deClase(distinto, 'saldo_dicho_contra_libro');
    assert.equal(h.length, 1);
    assert.match(h[0].detalle, /50/);
    assert.match(h[0].detalle, /64/);
  });

  test('saldo dicho distinto emite sospecha neutra con cuenta, fecha y ambas cifras', () => {
    const out = auditar(libroCaja(), [S({ nombre: 'caja', cantidad: 90, moneda: 'CRC', fecha: '2026-12-19' })]);
    const h = deClase(out, 'saldo_dicho_contra_libro');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0, 1, 2, 3, 4, 5, 6, 8, 12]);
    assert.match(h[0].detalle, /caja/);
    assert.match(h[0].detalle, /2026-12-19/);
    assert.match(h[0].detalle, /90/);
    assert.match(h[0].detalle, /112/);
    assert.match(h[0].detalle, /CRC/);
    assertNeutral(h);
  });

  test('fecha null usa opciones.hoy como corte', () => {
    const libro = [
      L({ fecha: '2026-12-19', tipo: 'ingreso', monto: 40, moneda: 'CRC', cuenta: 'caja', nota: 'hoy' }),
      L({ fecha: '2026-12-20', tipo: 'ingreso', monto: 9, moneda: 'CRC', cuenta: 'caja', nota: 'futuro' }),
    ];
    const ok = auditar(libro, [S({ nombre: 'caja', cantidad: 40, moneda: 'CRC', fecha: null })]);
    assert.equal(deClase(ok, 'saldo_dicho_contra_libro').length, 0);

    const corte = auditar(libro, [S({ nombre: 'caja', cantidad: 40, moneda: 'CRC', fecha: '2026-12-18' })]);
    const h = deClase(corte, 'saldo_dicho_contra_libro');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, []);
    assert.match(h[0].detalle, /2026-12-18/);
  });

  test('cuenta desconocida emite hallazgo aunque el saldo dicho sea 0', () => {
    const out = auditar(libroCaja(), [S({ nombre: 'nueva', cantidad: 0, moneda: 'CRC' })]);
    const h = deClase(out, 'saldo_dicho_contra_libro');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, []);
    assert.match(h[0].detalle, /nueva/);
    assert.match(h[0].detalle, /0/);
    assert.match(h[0].detalle, /CRC/);
    assert.match(h[0].detalle, /no tiene movimientos registrados/);
    assertNeutral(h);
  });

  test('solo un programa en esa cuenta cuenta como cuenta desconocida', () => {
    const out = auditar(
      [L({ fecha: '2026-12-01', tipo: 'programa', monto: 10, moneda: 'CRC', cuenta: 'meta', nota: 'viaje' })],
      [S({ nombre: 'meta', cantidad: 10, moneda: 'CRC' })],
    );
    const h = deClase(out, 'saldo_dicho_contra_libro');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, []);
    assert.match(h[0].detalle, /meta/);
  });

  test('desajuste de moneda nombra ambas monedas y no convierte', () => {
    const libro = [
      L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 100, moneda: 'NIO', cuenta: 'caja', nota: 'base' }),
    ];
    const out = auditar(libro, [S({ nombre: 'caja', cantidad: 100, moneda: 'USD' })]);
    const h = deClase(out, 'saldo_dicho_contra_libro');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0]);
    assert.match(h[0].detalle, /USD/);
    assert.match(h[0].detalle, /NIO/);
    assert.match(h[0].detalle, /caja/);
    assertNeutral(h);
  });

  test('tolerancia de un centavo: ±0.01 no dispara; ±0.02 y ±0.011 sí', () => {
    const libro = [L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 100, moneda: 'CRC', cuenta: 'caja', nota: 'base' })];
    for (const cantidad of [100.01, 99.99]) {
      const out = auditar(libro, [S({ nombre: 'caja', cantidad, moneda: 'CRC' })]);
      assert.equal(deClase(out, 'saldo_dicho_contra_libro').length, 0, `no debía disparar ${cantidad}`);
    }
    for (const cantidad of [100.02, 99.98, 100.011, 99.989]) {
      const out = auditar(libro, [S({ nombre: 'caja', cantidad, moneda: 'CRC' })]);
      const h = deClase(out, 'saldo_dicho_contra_libro');
      assert.equal(h.length, 1, `debía disparar ${cantidad}`);
      assert.equal(h[0].severidad, 'sospecha');
      assertNeutral(h);
    }
  });

  test('fecha de dicho inválida emite fecha_invalida y no concilia ese dicho', () => {
    const out = auditar(libroCaja(), [S({ nombre: 'caja', cantidad: 1, moneda: 'CRC', fecha: '2026-02-30' })]);
    const f = deClase(out, 'fecha_invalida');
    assert.equal(f.length, 1);
    assert.deepEqual(f[0].lineas, []);
    assert.match(f[0].detalle, /2026-02-30/);
    assert.equal(deClase(out, 'saldo_dicho_contra_libro').length, 0);
  });
});

describe('14 · deuda_dicha_contra_libro', () => {
  test('debo igual a deuda menos abono no emite; distinto sí, con dirección', () => {
    const libro = [
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 100, moneda: 'CRC', cuenta: 'visa', nota: 'corte' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 40, moneda: 'CRC', cuenta: 'visa', nota: 'pago' }),
      L({ fecha: '2026-12-20', tipo: 'deuda', monto: 9, moneda: 'CRC', cuenta: 'visa', nota: 'después' }),
    ];
    const igual = auditar(libro, [D({ direccion: 'debo', nombre: 'Visa', cantidad: 60, moneda: 'crc' })]);
    assert.equal(deClase(igual, 'deuda_dicha_contra_libro').length, 0);

    const distinto = auditar(libro, [D({ direccion: 'debo', nombre: 'visa', cantidad: 80, moneda: 'CRC' })]);
    const h = deClase(distinto, 'deuda_dicha_contra_libro');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'sospecha');
    assert.deepEqual(h[0].lineas, [0, 1]);
    assert.match(h[0].detalle, /debo/);
    assert.match(h[0].detalle, /visa/);
    assert.match(h[0].detalle, /80/);
    assert.match(h[0].detalle, /60/);
    assert.match(h[0].detalle, /CRC/);
    assertNeutral(h);
  });

  test('me_deben igual a prestamo menos abono no emite; distinto sí', () => {
    const libro = [
      L({ fecha: '2026-12-01', tipo: 'prestamo', monto: 90, moneda: 'USD', cuenta: 'pedro', nota: 'presté' }),
      L({ fecha: '2026-12-03', tipo: 'abono', monto: 20, moneda: 'USD', cuenta: 'pedro', nota: 'cobro' }),
    ];
    const igual = auditar(libro, [D({ direccion: 'me_deben', nombre: 'Pedro', cantidad: 70, moneda: 'USD' })]);
    assert.equal(deClase(igual, 'deuda_dicha_contra_libro').length, 0);

    const distinto = auditar(libro, [D({ direccion: 'me_deben', nombre: 'pedro', cantidad: 90, moneda: 'USD' })]);
    const h = deClase(distinto, 'deuda_dicha_contra_libro');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, [0, 1]);
    assert.match(h[0].detalle, /me deben/);
    assert.match(h[0].detalle, /pedro/);
    assert.match(h[0].detalle, /90/);
    assert.match(h[0].detalle, /70/);
    assertNeutral(h);
  });

  test('un prestamo no satisface un debo, y una deuda no satisface un me_deben', () => {
    const libro = [
      L({ fecha: '2026-12-01', tipo: 'prestamo', monto: 50, moneda: 'CRC', cuenta: 'luis', nota: 'presté' }),
      L({ fecha: '2026-12-02', tipo: 'deuda', monto: 70, moneda: 'CRC', cuenta: 'ana', nota: 'debo' }),
    ];
    const debo = auditar(libro, [D({ direccion: 'debo', nombre: 'luis', cantidad: 50, moneda: 'CRC' })]);
    const hDebo = deClase(debo, 'deuda_dicha_contra_libro');
    assert.equal(hDebo.length, 1);
    assert.deepEqual(hDebo[0].lineas, []);
    assert.match(hDebo[0].detalle, /debo/);
    assert.match(hDebo[0].detalle, /computa 0/);

    const meDeben = auditar(libro, [D({ direccion: 'me_deben', nombre: 'ana', cantidad: 70, moneda: 'CRC' })]);
    const hMe = deClase(meDeben, 'deuda_dicha_contra_libro');
    assert.equal(hMe.length, 1);
    assert.deepEqual(hMe[0].lineas, []);
    assert.match(hMe[0].detalle, /me deben/);
    assert.match(hMe[0].detalle, /computa 0/);
  });

  test('sujeto desconocido con cantidad > 0.01 emite computado 0; <= 0.01 no emite', () => {
    const libro = [L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 10, moneda: 'CRC', cuenta: 'caja', nota: 'x' })];
    const fuego = auditar(libro, [D({ direccion: 'debo', nombre: 'nadie', cantidad: 25, moneda: 'CRC' })]);
    const h = deClase(fuego, 'deuda_dicha_contra_libro');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, []);
    assert.match(h[0].detalle, /nadie/);
    assert.match(h[0].detalle, /25/);
    assert.match(h[0].detalle, /computa 0/);
    assertNeutral(h);

    const cero = auditar(libro, [D({ direccion: 'me_deben', nombre: 'nadie', cantidad: 0.01, moneda: 'CRC' })]);
    assert.equal(deClase(cero, 'deuda_dicha_contra_libro').length, 0);
  });

  test('desajuste de moneda nombra ambas monedas y no convierte', () => {
    const libro = [
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 40, moneda: 'NIO', cuenta: 'visa', nota: 'corte' }),
    ];
    const out = auditar(libro, [D({ direccion: 'debo', nombre: 'visa', cantidad: 40, moneda: 'USD' })]);
    const h = deClase(out, 'deuda_dicha_contra_libro');
    assert.equal(h.length, 1);
    assert.deepEqual(h[0].lineas, [0]);
    assert.match(h[0].detalle, /USD/);
    assert.match(h[0].detalle, /NIO/);
    assertNeutral(h);
  });

  test('tolerancia de un centavo en ambos sentidos', () => {
    const libro = [
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 100, moneda: 'CRC', cuenta: 'visa', nota: 'corte' }),
    ];
    for (const cantidad of [100.01, 99.99]) {
      const out = auditar(libro, [D({ direccion: 'debo', nombre: 'visa', cantidad, moneda: 'CRC' })]);
      assert.equal(deClase(out, 'deuda_dicha_contra_libro').length, 0, `no debía disparar ${cantidad}`);
    }
    for (const cantidad of [100.02, 99.98, 100.011, 99.989]) {
      const out = auditar(libro, [D({ direccion: 'debo', nombre: 'visa', cantidad, moneda: 'CRC' })]);
      assert.equal(deClase(out, 'deuda_dicha_contra_libro').length, 1, `debía disparar ${cantidad}`);
    }
  });

  test('compra a credito cuenta como debo; el sujeto puede vivir en la nota', () => {
    const libro = [
      L({ fecha: '2026-12-01', tipo: 'compra_credito', monto: 25, moneda: 'CRC', nota: 'Luis' }),
      L({ fecha: '2026-12-02', tipo: 'abono', monto: 5, moneda: 'CRC', nota: 'luis' }),
    ];
    const igual = auditar(libro, [D({ direccion: 'debo', nombre: 'luis', cantidad: 20, moneda: 'CRC' })]);
    assert.equal(deClase(igual, 'deuda_dicha_contra_libro').length, 0);
  });

  test('fecha null usa hoy; línea posterior al corte no entra', () => {
    const libro = [
      L({ fecha: '2026-12-19', tipo: 'deuda', monto: 30, moneda: 'CRC', cuenta: 'visa', nota: 'hoy' }),
      L({ fecha: '2026-12-20', tipo: 'deuda', monto: 12, moneda: 'CRC', cuenta: 'visa', nota: 'luego' }),
    ];
    const ok = auditar(libro, [D({ direccion: 'debo', nombre: 'visa', cantidad: 30, moneda: 'CRC', fecha: null })]);
    assert.equal(deClase(ok, 'deuda_dicha_contra_libro').length, 0);
  });
});

describe('v4 · toque a la clase 11 · abono_que_pasa con prestamo', () => {
  test('devolución parcial de un préstamo no dispara abono_que_pasa', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'prestamo', monto: 300, moneda: 'CRC', cuenta: 'Carlos', nota: 'presté' }),
      L({ fecha: '2026-12-05', tipo: 'abono', monto: 100, moneda: 'CRC', cuenta: 'Carlos', nota: 'devolvió' }),
    ]);
    assert.equal(deClase(out, 'abono_que_pasa').length, 0);
    assert.deepEqual(out, []);
  });

  test('devolución que iguala el préstamo no dispara abono_que_pasa', () => {
    const out = auditar([
      L({ fecha: '2026-12-01', tipo: 'préstamo', monto: 300, moneda: 'CRC', cuenta: 'Carlos', nota: 'presté' }),
      L({ fecha: '2026-12-05', tipo: 'abono', monto: 300, moneda: 'CRC', cuenta: 'carlos', nota: 'saldó' }),
    ]);
    assert.equal(deClase(out, 'abono_que_pasa').length, 0);
    assert.deepEqual(out, []);
  });

  test('abono que supera deuda más prestamo dispara con la base combinada', () => {
    const combinado = auditar([
      L({ fecha: '2026-12-01', tipo: 'deuda', monto: 80, moneda: 'CRC', cuenta: 'Carlos', nota: 'corte' }),
      L({ fecha: '2026-12-02', tipo: 'prestamo', monto: 50, moneda: 'CRC', cuenta: 'Carlos', nota: 'presté' }),
      L({ fecha: '2026-12-03', tipo: 'abono', monto: 140, moneda: 'CRC', cuenta: 'Carlos', nota: 'pago' }),
    ]);
    const h = deClase(combinado, 'abono_que_pasa');
    assert.equal(h.length, 1);
    assert.equal(h[0].severidad, 'hecho');
    assert.deepEqual(h[0].lineas, [0, 1, 2]);
    assert.match(h[0].detalle, /abonado es 140/);
    assert.match(h[0].detalle, /registrado es 130/);
    assert.match(h[0].detalle, /Carlos/);
    assert.match(h[0].detalle, /CRC/);
    assertNeutral(h);

    const soloPrestamo = auditar([
      L({ fecha: '2026-12-01', tipo: 'prestamo', monto: 300, moneda: 'USD', cuenta: 'Carlos', nota: 'presté' }),
      L({ fecha: '2026-12-04', tipo: 'abono', monto: 310, moneda: 'USD', cuenta: 'Carlos', nota: 'de más' }),
    ]);
    const exceso = deClase(soloPrestamo, 'abono_que_pasa');
    assert.equal(exceso.length, 1);
    assert.equal(exceso[0].severidad, 'hecho');
    assert.deepEqual(exceso[0].lineas, [0, 1]);
    assert.match(exceso[0].detalle, /abonado es 310/);
    assert.match(exceso[0].detalle, /registrado es 300/);
    assertNeutral(exceso);
  });
});

describe('v4 · orden de las 14 clases, inmutabilidad y pureza', () => {
  test('un hallazgo de cada clase 1..14 en orden canónico', () => {
    const dichos: Dicho[] = [
      S({ nombre: 'ahorro', cantidad: 1, moneda: 'CRC' }),
      D({ direccion: 'me_deben', nombre: 'pedro', cantidad: 10, moneda: 'CRC' }),
    ];
    const out = auditar(libroCatorceClases(), dichos);
    // Tajada 5: ORDEN_CLASES grew to 15 classes with class 15 (programa_recurrente_sin_hecho).
    assert.equal(ORDEN_CLASES.slice(0, 14).length, 14);
    assert.equal(ORDEN_CLASES[12], 'saldo_dicho_contra_libro');
    assert.equal(ORDEN_CLASES[13], 'deuda_dicha_contra_libro');
    assert.equal(out.length, 14);
    assert.deepEqual(
      out.map((h) => h.clase),
      // Tajada 5: ORDEN_CLASES grew to 15 classes with class 15 (programa_recurrente_sin_hecho).
      [...ORDEN_CLASES.slice(0, 14)],
    );
    assertOrdenCanonico(out);
    assertNeutral(out);
    assert.equal(out[12].severidad, 'sospecha');
    assert.equal(out[13].severidad, 'sospecha');
    assert.match(out[12].detalle, /ahorro/);
    assert.match(out[13].detalle, /pedro/);
    assert.match(out[13].detalle, /me deben/);
  });

  test('dos hallazgos con lineas [] se desempatan por el orden de dichos', () => {
    const out = auditar(
      [L({ fecha: '2026-12-01', tipo: 'ingreso', monto: 5, moneda: 'CRC', cuenta: 'caja', nota: 'x' })],
      [
        S({ nombre: 'zeta', cantidad: 1, moneda: 'CRC' }),
        S({ nombre: 'alfa', cantidad: 2, moneda: 'CRC' }),
      ],
    );
    const h = deClase(out, 'saldo_dicho_contra_libro');
    assert.equal(h.length, 2);
    assert.deepEqual(h[0].lineas, []);
    assert.deepEqual(h[1].lineas, []);
    assert.match(h[0].detalle, /zeta/);
    assert.match(h[1].detalle, /alfa/);
  });

  test('no muta lineas ni dichos; la misma entrada produce la misma salida', () => {
    const lineas = libroCaja().map((l) => Object.freeze({ ...l }));
    const dichos = [
      Object.freeze(S({ nombre: 'caja', cantidad: 1, moneda: 'CRC' })),
      Object.freeze(D({ direccion: 'debo', nombre: 'visa', cantidad: 8, moneda: 'CRC' })),
    ];
    const copiaLineas = lineas.map((l) => ({ ...l }));
    const copiaDichos = dichos.map((d) => ({ ...d }));
    Object.freeze(lineas);
    Object.freeze(dichos);
    const a = auditarLibro(lineas, { hoy: HOY, dichos });
    const b = auditarLibro(lineas, { hoy: HOY, dichos });
    assert.deepEqual(lineas, copiaLineas);
    assert.deepEqual(dichos, copiaDichos);
    assert.deepEqual(a, b);
  });

  test('los fuentes no usan Date, Intl, Temporal, performance, Math.random ni escrituras', () => {
    const archivos = readdirSync(DIR).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'));
    for (const nombre of archivos) {
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\.now\s*\(/.test(src), false, `${nombre} llama Date.now`);
      assert.equal(/\bnew Date\s*\(/.test(src), false, `${nombre} llama new Date`);
      assert.equal(/\bIntl\b/.test(src), false, `${nombre} usa Intl`);
      assert.equal(/\bTemporal\b/.test(src), false, `${nombre} usa Temporal`);
      assert.equal(/\bperformance\b/.test(src), false, `${nombre} usa performance`);
      assert.equal(/\bMath\.random\s*\(/.test(src), false, `${nombre} llama Math.random`);
      assert.equal(/\bwriteFile/.test(src), false, `${nombre} escribe archivos`);
    }
  });
});
