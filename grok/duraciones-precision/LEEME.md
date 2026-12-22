# Banco de precisión del modelo de duraciones · `grok/duraciones-precision`

La quinta y última pieza de los destinos ausentes del frente de ontología, tras las de saldos, cambio, intereses y horas: sellado el modelo de duraciones de Duet como propuesta (`duet/modelo-duraciones`, con su lector `leerDuraciones`), este banco fija la precisión de lo que ese lector sirve, contra el lector sellado y contra el mapa sellado de la ontología (su hueco 2.5: ninguna cosa guarda su tramo, desde cuándo hasta cuándo dura).

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas. La suerte del modelo la decide el censo del paso 2 del plan, no este banco: si el censo no le da sus 10 filas, el modelo se archiva y este banco muere en papel con él, que es un resultado del frente.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, el 2026-12-21. Lo sella el Juez · Círculo ❄️ contra el lector sellado.

## Lo que el banco fija

La entrada de cada fila es un libro nuevo en la forma plana del modelo y su hoy. La salida fijada es la del lector: por cada cosa con tramo declarado, su **inicio** y su **fin**, los **días del tramo**, los **transcurridos** a hoy, los **restantes** y su **estado**; las **faltas** nombradas por dato y línea; y los conteos. El universo servido: el fin, citado a su declaración por el inicio; y los tres conteos de días, citados al tramo por sus dos días y su estado. No hay figura de duración guardada: la duración sale de los dos días, y eso es lo que el banco protege.

Las decisiones que el banco declara, todas desde la especificación del modelo sellado:

1. **Dos días declarados, ninguna tercera cifra.** La duración es el fin menos el inicio; no se guarda ni se sirve otra cifra del mismo tramo (ni el conteo con los dos bordes, ni un «un mes» suelto) que pueda pelear con ellos.
2. **Un ritmo no es un tramo.** A una cosa que solo trae su cadencia no se le inventa un fin (ni el próximo cobro, ni un año de ritmo): sin declaración no aparece, y a la declaración sin fin tampoco se le completa uno.
3. **El fin debe ser posterior al inicio, la ley de la meta.** El fin igual o anterior sale por su falta `plazo`; la declaración no entra, y no se voltea ni se sirve en negativo.
4. **Los transcurridos y los restantes salen de los mismos días.** Con sus topes: cero antes de empezar, el tramo entero al vencer; los dos suman siempre el tramo, y el estado (por empezar, en curso, vencida) se lee de esos días sin otra regla: el día del inicio ya está en curso, y el día del fin ya venció.
5. **El tramo se edita, no se apila.** La duplicada de la misma cosa vale la primera y la segunda sale por su falta `duracion_duplicada`; el nombre que se muestra es el de la primera escritura del libro entero.
6. **Las cercas de la declaración, en su orden.** Sin cosa, falta `cuenta`; inicio o fin que no es día real, falta `fecha` cuando alguno de los dos trae forma, y silencio cuando ninguno la trae; y este lector no compone totales entre cosas: cada tramo es de su cosa.

## El censo

18 filas con libros nuevos: **6 de cifra, 3 de cita, 9 de cerca**, en español e inglés.

- **Cifra.** El tramo en curso con sus tres conteos; el vencido con sus topes; el que no ha empezado; el día del inicio en curso con cero idos; el día del fin ya vencido; y el tramo corto contado por la resta de sus días.
- **Cita.** La primera escritura del libro mandando el nombre; el fin declarado contra el que su ritmo sugiere; y el estado leído de los días contra la impresión del tramo largo.
- **Cerca.** El fin igual y el fin anterior al inicio, por su falta de plazo; la declaración sin fin, sin que la cadencia se lo invente; el día imposible nombrado y el sin forma en los dos días callado; la duplicada que no se apila; la cosa con solo cadencia que no aparece; la tercera cifra que pelea con los dos días; la declaración sin cosa; y las dos cosas sin total entre ellas.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/duraciones-precision/tipos.ts` | Las formas del libro plano y de la salida del lector según el modelo sellado, y las formas del banco. |
| `grok/duraciones-precision/banco.ts` | Las 18 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/duraciones-precision/verificar.ts` | La recomputación de la salida desde la especificación, sin leer el código del lector, y la verificación del universo servido. |
| `grok/duraciones-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca de los conteos y el estado. |
| `grok/duraciones-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/duraciones-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/duraciones-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y el cruce en casa contra el lector sellado, con su copia de referencia: **18 de 18 exactas** (cosas enteras, faltas por dato y línea, conteos). El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco sellado, los cinco destinos ausentes del frente quedan modelados y con su banco: saldos, cambio, intereses, horas y duraciones. Cada modelo sigue pendiente de sus puertas: el censo del paso 2 decide cuáles tienen las 10 filas que su criterio de muerte pide, y la casa revisa antes de construir. Lo demás de esta línea lo declara el comandante.
