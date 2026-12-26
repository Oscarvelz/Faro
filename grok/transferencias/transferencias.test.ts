import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerTransferencia } from './index.ts';
import type { TransferenciaLeida } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(
  frase: string,
  idioma: 'es' | 'en',
  esperado: TransferenciaLeida,
): void {
  const out = leerTransferencia(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal(Number.isFinite(out!.cantidad) && out!.cantidad > 0, true, `cantidad inválida en «${frase}»`);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
  assert.notEqual(out!.origen, out!.destino);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerTransferencia(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

const tx = (
  cantidad: number,
  moneda: string,
  origen: string,
  destino: string,
): TransferenciaLeida => ({ cantidad, moneda, origen, destino });

describe('formas puras · español', () => {
  test('orden canónico de / a, del / al, desde / hacia', () => {
    ok('pasé 200 dólares de la Chase a Banpro', 'es', tx(200, 'USD', 'chase', 'banpro'));
    ok('Pasé 200 dólares de la Chase a Banpro.', 'es', tx(200, 'USD', 'chase', 'banpro'));
    ok('Yo pasé 200 dólares de la Chase a Banpro', 'es', tx(200, 'USD', 'chase', 'banpro'));
    ok('moví 1.200,50 dólares desde Chase hacia Banpro', 'es', tx(1200.5, 'USD', 'chase', 'banpro'));
    ok('transferí 500 córdobas del Banpro al BAC', 'es', tx(500, 'NIO', 'banpro', 'bac'));
    ok('mandé 150 euros de la cuenta Chase a la tarjeta Visa', 'es', tx(150, 'EUR', 'cuenta chase', 'tarjeta visa'));
    ok('envié USD 200 de Chase a Banpro', 'es', tx(200, 'USD', 'chase', 'banpro'));
    ok('traspasé US$ 200 de Chase a Banpro', 'es', tx(200, 'USD', 'chase', 'banpro'));
    ok('giré C$ 500 de Banpro a Lafise', 'es', tx(500, 'NIO', 'banpro', 'lafise'));
    ok('pasé € 100 de Chase a Banpro', 'es', tx(100, 'EUR', 'chase', 'banpro'));
    ok('pasé 150 euros de Chase a Banpro', 'es', tx(150, 'EUR', 'chase', 'banpro'));
    ok('pasé 200 pesos mexicanos de Chase a Banpro', 'es', tx(200, 'MXN', 'chase', 'banpro'));
  });

  test('todos los verbos declarados, con y sin tilde', () => {
    const verbos = [
      'pasé', 'pase', 'moví', 'movi', 'transferí', 'transferi',
      'mandé', 'mande', 'envié', 'envie', 'traspasé', 'traspase', 'giré', 'gire',
    ];
    for (const v of verbos) {
      ok(`${v} 100 dólares de Chase a Banpro`, 'es', tx(100, 'USD', 'chase', 'banpro'));
    }
  });

  test('verbo presente, origen antes que destino, monto al final', () => {
    ok('pasé de la Chase a Banpro 200 dólares', 'es', tx(200, 'USD', 'chase', 'banpro'));
    ok('moví desde Chase hacia Banpro USD 80', 'es', tx(80, 'USD', 'chase', 'banpro'));
  });

  test('conserva prefijo genérico y recorta artículos', () => {
    ok(
      'pasé 200 dólares de la cuenta Chase a la tarjeta Visa',
      'es',
      tx(200, 'USD', 'cuenta chase', 'tarjeta visa'),
    );
    ok('pasé 200 dólares de mi Chase a tu Banpro', 'es', tx(200, 'USD', 'chase', 'banpro'));
    ok('pasé 200 dólares de nuestra Chase a su Banpro', 'es', tx(200, 'USD', 'chase', 'banpro'));
  });
});

describe('formas puras · inglés', () => {
  test('from / to / into, moneda antes y después, miles y decimales', () => {
    ok('I moved 100 USD from Chase to Banpro', 'en', tx(100, 'USD', 'chase', 'banpro'));
    ok('moved 100 dollars from Chase to Banpro', 'en', tx(100, 'USD', 'chase', 'banpro'));
    ok('I transferred 1,200.50 dollars from Chase into Banpro', 'en', tx(1200.5, 'USD', 'chase', 'banpro'));
    ok('I sent USD 200 from Chase to Banpro', 'en', tx(200, 'USD', 'chase', 'banpro'));
    ok('I wired US$ 200 from Chase to Banpro', 'en', tx(200, 'USD', 'chase', 'banpro'));
    ok('I shifted C$ 500 from Banpro to Lafise', 'en', tx(500, 'NIO', 'banpro', 'lafise'));
    ok('I moved € 100 from Chase to Banpro', 'en', tx(100, 'EUR', 'chase', 'banpro'));
    ok('I moved 150 euros from Chase to Banpro', 'en', tx(150, 'EUR', 'chase', 'banpro'));
    ok('I moved 850 córdobas from Banpro to Lafise', 'en', tx(850, 'NIO', 'banpro', 'lafise'));
    ok('I moved 200 Mexican pesos from Chase to Banpro', 'en', tx(200, 'MXN', 'chase', 'banpro'));
  });

  test('todos los verbos declarados', () => {
    for (const v of ['moved', 'transferred', 'sent', 'wired', 'shifted']) {
      ok(`I ${v} 100 USD from Chase to Banpro`, 'en', tx(100, 'USD', 'chase', 'banpro'));
      ok(`${v} 100 USD from Chase to Banpro`, 'en', tx(100, 'USD', 'chase', 'banpro'));
    }
  });

  test('verbo presente, origen antes que destino, monto al final', () => {
    ok('I moved from Chase to Banpro 100 USD', 'en', tx(100, 'USD', 'chase', 'banpro'));
  });

  test('conserva prefijo genérico y recorta artículos', () => {
    ok(
      'I moved 100 USD from the Chase account to the Visa card',
      'en',
      tx(100, 'USD', 'chase account', 'visa card'),
    );
    ok('I moved 100 USD from my Chase to your Banpro', 'en', tx(100, 'USD', 'chase', 'banpro'));
    ok('I moved 100 USD from Chase to a Banpro account', 'en', tx(100, 'USD', 'chase', 'banpro account'));
  });
});

describe('cercas · origen o destino ausente', () => {
  test('solo destino o solo origen → null', () => {
    nulo('moví 100 dólares a Banpro', 'es');
    nulo('moví 100 dólares de Banpro', 'es');
    nulo('I moved 100 USD to Banpro', 'en');
    nulo('I moved 100 USD from Banpro', 'en');
  });
});

describe('cercas · fronteras de otros lectores', () => {
  test('abono / pago → null', () => {
    nulo('aboné 200 dólares a la Visa', 'es');
    nulo('pagué 200 dólares a la Visa', 'es');
    nulo('aboné 200 dólares de Banpro a la Visa', 'es');
    nulo('I paid 200 USD to Visa', 'en');
  });

  test('gasto con lugar → null', () => {
    nulo('gasté 100 dólares en Banpro', 'es');
    nulo('compré 50 dólares en Amazon', 'es');
    nulo('I spent 100 USD at Target', 'en');
  });

  test('cambio de moneda → null', () => {
    nulo('cambié 100 dólares a 3600 córdobas', 'es');
    nulo('I exchanged 100 USD to 90 EUR', 'en');
  });

  test('metas, futuros y programas → null', () => {
    nulo('quiero pasar 200 dólares de Chase a Banpro', 'es');
    nulo('voy a mover 100 dólares de Chase a Banpro', 'es');
    nulo('cada mes paso 100 dólares de Chase a Banpro', 'es');
    nulo('I want to move 100 USD from Chase to Banpro', 'en');
  });

  test('saldos y deudas → null', () => {
    nulo('tengo 200 dólares en Chase', 'es');
    nulo('le debo 100 dólares a Carlos', 'es');
  });
});

describe('cercas · mismo nombre, marcas cruzadas, sin verbo', () => {
  test('mismo nombre en ambos extremos → null', () => {
    nulo('pasé 200 dólares de la Chase a la Chase', 'es');
    nulo('pasé 200 dólares del Banpro al Banpro', 'es');
    nulo('I moved 100 USD from Chase to the Chase', 'en');
    nulo('I moved 100 USD from Chase to the chase', 'en');
  });

  test('marcas cruzadas o sin verbo → null', () => {
    nulo('a Banpro de la Chase', 'es');
    nulo('moví 100 dólares a Banpro de la Chase', 'es');
    nulo('I moved 100 USD to Banpro from Chase', 'en');
    nulo('200 dólares de Chase a Banpro', 'es');
  });
});

describe('cercas · cantidades, monedas y extremos', () => {
  test('dos cantidades o dos monedas → null', () => {
    nulo('pasé 100 dólares y 50 dólares de Chase a Banpro', 'es');
    nulo('pasé 100 dólares o 90 euros de Chase a Banpro', 'es');
    nulo('pasé entre 100 y 200 dólares de Chase a Banpro', 'es');
  });

  test('aproximaciones, cero y negativos → null', () => {
    nulo('pasé como 100 dólares de Chase a Banpro', 'es');
    nulo('pasé unos 100 dólares de Chase a Banpro', 'es');
    nulo('I moved about 100 USD from Chase to Banpro', 'en');
    nulo('pasé 0 dólares de Chase a Banpro', 'es');
    nulo('pasé -100 dólares de Chase a Banpro', 'es');
  });

  test('moneda ausente, $ desnudo o pesos sin país → null', () => {
    nulo('pasé 200 de la Chase a Banpro', 'es');
    nulo('pasé $200 de la Chase a Banpro', 'es');
    nulo('pasé 200 $ de la Chase a Banpro', 'es');
    nulo('pasé 200 pesos de la Chase a Banpro', 'es');
  });

  test('extremos genéricos o vacíos → null', () => {
    nulo('pasé 200 dólares de la cuenta a Banpro', 'es');
    nulo('pasé 200 dólares de Chase a la tarjeta', 'es');
    nulo('pasé 200 dólares de mi cuenta a Banpro', 'es');
    nulo('I moved 100 USD from the account to Banpro', 'en');
    nulo('pasé 200 dólares de el a Banpro', 'es');
  });

  test('múltiples destinos o encadenamiento → null', () => {
    nulo('pasé 100 dólares de Chase a Banpro a Visa', 'es');
    nulo('pasé 100 dólares de Chase a Banpro y Visa', 'es');
    nulo('I moved 100 USD from Chase to Banpro and Visa', 'en');
  });

  test('residuo, fecha o segunda cifra suelta → null', () => {
    nulo('pasé 200 dólares de Chase a Banpro ayer', 'es');
    nulo('pasé 100 dólares de Chase a Banpro 200', 'es');
    nulo('pasé 100 dólares de Chase a Visa 1234', 'es');
  });
});

describe('idioma estricto, vacío y bordes', () => {
  test('no mezcla verbos ni marcas del otro idioma', () => {
    nulo('I moved 100 USD from Chase to Banpro', 'es');
    nulo('pasé 200 dólares de la Chase a Banpro', 'en');
    nulo('pasé 200 dollars de Chase a Banpro', 'es');
    nulo('I moved 100 dólares from Chase to Banpro', 'en');
  });

  test('vacío, idioma inválido y separador cruzado → null', () => {
    nulo('', 'es');
    nulo('   ', 'es');
    nulo('pasé 200 dólares de la Chase a Banpro', 'fr');
    nulo('pasé 1,200 dólares de Chase a Banpro', 'es');
    nulo('I moved 1.200 USD from Chase to Banpro', 'en');
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa Date, Intl, Temporal, performance, Math.random ni escrituras', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    assert.ok(files.length > 0, 'no hay archivos de lectura');
    const prohibido = /\bDate\b|\bIntl\b|\bTemporal\b|\bperformance\b|Math\.random|writeFile|appendFile|createWriteStream/;
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(prohibido.test(src), false, `${f} usa reloj, azar o escritura`);
      assert.equal(/\bDate\b/.test(src), false, `${f} usa Date`);
      assert.equal(/\bIntl\b/.test(src), false, `${f} usa Intl`);
      assert.equal(/\bTemporal\b/.test(src), false, `${f} usa Temporal`);
      assert.equal(/\bperformance\b/.test(src), false, `${f} usa performance`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    const a = leerTransferencia('pasé 200 dólares de la Chase a Banpro', 'es');
    const b = leerTransferencia('pasé 200 dólares de la Chase a Banpro', 'es');
    assert.deepEqual(a, b);
    assert.deepEqual(a, tx(200, 'USD', 'chase', 'banpro'));
  });
});
