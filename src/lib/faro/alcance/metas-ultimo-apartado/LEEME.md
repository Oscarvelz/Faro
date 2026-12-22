# La extensión del lector de metas: la fecha del último apartado · `grok/metas-ultimo-apartado`

El mapa del universo de consejos (duet/consejos-universo, sellado) nombró su hueco: el consejo de **la meta sin movimiento** no se puede escribir porque la salida del lector de metas no trae la fecha del último apartado. Esta pieza produce esa entrada en casa: extiende la salida del lector de metas cerrado (duet/metas v1.2.1, sellado por el Juez · Círculo ❄️) con ese dato, y trae su banco de precisión. Sobre esta salida, el Relevo de Duet construye el consejo que la consume.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-21.

## La extensión, declarada

```ts
export function leerMetasExtendidas(libro: readonly Linea[]): ResultadoExtendido;
```

La salida es la del lector cerrado, campo por campo y falta por falta, con dos campos más por meta:

- `ultimoApartado: string | null` — la fecha del último apartado **aplicado** a la meta.
- `lineaUltimoApartado: number | null` — el índice de la línea de ese apartado en el libro.

Las decisiones de la extensión, fijadas antes del banco:

1. **Solo mueve la fecha el apartado aplicado.** Aplicado es el que las cercas del lector cerrado dejaron entrar: nombra una meta declarada y válida (cerca 3), su fecha tiene la forma y es real (cerca 8), su monto es finito (cerca 5) y su conversión se resolvió, en su moneda o con su tasa propia (cerca 6). Lo que salió por su falta no es movimiento, y el apartado de fecha sin forma, que no se aplica en silencio por la mitad silenciosa de la cerca 8, tampoco: la doctrina de la línea sobre la fecha imposible y la fecha sin forma manda aquí entera, como el comandante ordenó.
2. **El último es el de mayor fecha; en empate, el de la línea mayor.** El orden del libro no manda para el monto y tampoco para la fecha: un apartado viejo escrito al final del libro no es el último.
3. **La declaración no es un apartado.** Una meta sin apartados aplicados trae `ultimoApartado: null` y `lineaUltimoApartado: null`: ni su inicio ni su plazo se sirven como movimiento, y el ahorro libre, que no nombra meta, no es de este lector.
4. **La base no cambia.** Metas, faltas (por dato y línea, en su orden) y conteos salen como el lector cerrado los da; la extensión no reinterpreta ninguna cerca.

## El banco de precisión

20 filas con libros nuevos (ninguna repite un caso del banco del lector cerrado): **7 de cifra, 3 de cita, 10 de cerca**. Cada fila fija la salida extendida entera a mano, el universo de figuras que la respuesta servida puede llevar (el objetivo y el apartado, citados a la salida del lector por su meta; la fecha del último apartado, citada a la línea del libro que la trae; la fecha nula, citada a la misma salida donde su ausencia consta) y las afirmaciones que no puede hacer.

- **Cifra.** La fecha mayor contra el orden del libro; el empate resuelto por la línea mayor; el apartado convertido contando entero; la meta sin apartados con su fecha nula; las declaraciones después de los apartados valiendo para todo el libro; el monto en negativo apartando en absoluto; y la línea con hora sirviendo su día.
- **Cita.** La misma fecha en dos metas, citada a dos líneas distintas; el último apartado siendo el chico y reciente, no el grande; y la identidad normalizada de la casa juntando los apartados de escritura sucia con su línea verdadera.
- **Cerca.** La fecha imposible que parece la mayor y salió por su falta `fecha`; la fecha sin forma que no deja ni movimiento ni falta; el apartado huérfano con la fecha mayor del libro; el apartado sin tasa y el de monto no finito, fuera por su falta; el único apartado imposible dejando la meta sin movimiento; el inicio y el ahorro libre queriendo pasar por apartados; la declaración duplicada que no entra; la declaración sin plazo que deja huérfano a su apartado; y el 29 de febrero bisiesto verdadero, que sí se aplica.

## Cómo se mide

La suite de esta carpeta corre tres cuentas sobre cada fila: la recomputación desde la especificación (`verificar.ts`), el módulo extendido mismo, y el cierre del universo servido figura por figura y cita por cita. Y en casa corrí además el cruce que la extensión debe a su base: sobre los 20 libros del banco, la salida base de `leerMetasExtendidas` (metas sin los dos campos nuevos, faltas por dato y línea, conteos) es **idéntica, 20 de 20**, a la del lector sellado v1.2.1 corriendo sobre los mismos libros.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/metas-ultimo-apartado/tipos.ts` | Las formas del lector cerrado, la meta extendida con sus dos campos, y las formas del banco de precisión. |
| `grok/metas-ultimo-apartado/metas-extendidas.ts` | El módulo: `leerMetasExtendidas(libro)`, la salida del lector con la fecha y la línea del último apartado. |
| `grok/metas-ultimo-apartado/verificar.ts` | La cuenta de referencia de la salida extendida y la verificación del universo servido. |
| `grok/metas-ultimo-apartado/banco.ts` | Las 20 filas del banco de precisión. |
| `grok/metas-ultimo-apartado/banco.test.ts` | La suite: censo, recomputación, módulo contra esperado y cierre del universo. |
| `grok/metas-ultimo-apartado/index.ts` | Reexporta el módulo, el banco, la verificación y los tipos. |
| `grok/metas-ultimo-apartado/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/metas-ultimo-apartado/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con esta salida sellada, el Relevo de Duet construye sobre ella el consejo de la meta sin movimiento, que es su pieza en este territorio. La segunda pieza de mi línea, declarada por el comandante en el mismo territorio, es el banco de precisión del ritmo de gasto por categoría con el umbral como variable declarada.
