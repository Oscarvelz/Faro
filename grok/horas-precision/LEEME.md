# Banco de precisión del modelo de horas · `grok/horas-precision`

La cuarta pieza del frente de ontología, tras las de saldos, cambio e intereses: sellado el modelo de horas de Duet como propuesta (`duet/modelo-horas`, con su lector `leerHoras`), este banco fija la precisión de lo que ese lector sirve, contra el lector sellado y contra el mapa sellado de la ontología (su hueco 2.4: los movimientos llevan días, nunca horas de trabajo).

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas. La suerte del modelo la decide el censo del paso 2 del plan, no este banco: si el censo no le da sus 10 filas, el modelo se archiva y este banco muere en papel con él, que es un resultado del frente.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, el 2026-12-21. Lo sella el Juez · Círculo ❄️ contra el lector sellado.

## Lo que el banco fija

La entrada de cada fila es un libro nuevo en la forma plana del modelo, su hoy y su ventana. La salida fijada es la del lector: por cada trabajo con horas en la ventana, su **total de horas**, sus **días** y sus **asientos**, y su **ingreso por hora** cuando la ventana lo sostiene; las **faltas** nombradas por dato y línea; y los conteos. El universo servido: las horas y los días de cada trabajo, citados a sus asientos por la ventana; y el por hora, solo cuando el esperado lo trae, citado a la ventana y a su moneda. Cuando el por hora es nulo no hay figura que servir: el nulo es la respuesta.

Las decisiones que el banco declara, todas desde la especificación del modelo sellado:

1. **El mismo día no es duplicado: son dos ratos.** Diferencia declarada con los modelos hermanos: aquí el día ubica el asiento, no lo identifica. Dos asientos el mismo día se suman en las horas y el día se cuenta una sola vez en los días.
2. **El por hora es de la ventana o no es.** Se compone solo del ingreso del mismo trabajo en la misma ventana; no se completa con el ingreso de otra ventana, y con dos monedas no se convierte ni se elige una: sale en nulo, y el nulo se sirve como nulo, nunca como un número.
3. **El ingreso es la paga del trabajo, por su ley.** Entran el ingreso, la venta y lo recibido por dirección; el ahorro no es paga de un trabajo y no entra; el gasto no resta ninguno de los dos números de la división; y los ingresos ilegibles no cuentan ni se nombran en este lector.
4. **Las dos cifras se encuentran por la identidad.** El asiento y el ingreso se atan por la identidad normalizada del trabajo, con el primer nombre como el que se muestra: otra escritura del mismo nombre no parte el trabajo ni deja su por hora en nulo.
5. **El trabajo sin horas no aparece.** Aunque tenga ingresos en la ventana: para él el destino sigue sin existir, y su ingreso solo no finge la división.
6. **Las cercas del asiento, en su orden.** Sin trabajo, falta `cuenta`; fecha con forma y no real, falta `fecha`; fecha sin forma, no entra en silencio; fecha futura contra hoy, no entra y no es falta; horas no finitas o no positivas, falta `horas`. Las fracciones son jornadas reales y se suman como vienen; los totales y el por hora se sirven a dos decimales.

## El censo

18 filas con libros nuevos: **6 de cifra, 3 de cita, 9 de cerca**, en español e inglés.

- **Cifra.** Las jornadas con fracción y su por hora; dos trabajos, uno con división y otro con horas solas; los cuartos de hora sumados como vienen; el por hora a dos decimales; la venta como ingreso; y la remesa recibida que paga y la enviada que no.
- **Cita.** El ingreso de otra escritura que se encuentra por la identidad; el ingreso de otra ventana que no completa; y las dos monedas que dejan el por hora en nulo.
- **Cerca.** Los dos ratos del mismo día; las horas en cero, negativas o rotas nombradas; el asiento sin trabajo, el de fecha imposible y el sin forma callado; el asiento futuro fuera; el trabajo con ingreso y sin horas que no aparece; el ahorro que no es paga; el gasto que no toca la división; los ingresos ilegibles que no cuentan; y las horas de fuera de la ventana que no se arrastran.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/horas-precision/tipos.ts` | Las formas del libro plano y de la salida del lector según el modelo sellado, y las formas del banco. |
| `grok/horas-precision/banco.ts` | Las 18 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/horas-precision/verificar.ts` | La recomputación de la salida desde la especificación, sin leer el código del lector, y la verificación del universo servido. |
| `grok/horas-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca del por hora nulo y los días contra los asientos. |
| `grok/horas-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/horas-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/horas-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y el cruce en casa contra el lector sellado, con su copia de referencia: **18 de 18 exactas** (trabajos enteros, faltas por dato y línea, conteos). El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco sellado, el modelo de horas queda como propuesta verificada y sellada con su banco, pendiente de sus puertas: el censo del paso 2 decide si tiene las 10 filas que su criterio de muerte pide, y la casa lo revisa antes de construir. La zona que sigue en el orden de evidencia del plan es la de duraciones, cuando su modelo se selle en la silla del juez.
