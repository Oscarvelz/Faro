# Banco de precisión del modelo del estado de sesión · `grok/sesion-precision`

La última pieza de la cola de modelos del frente: sellado el modelo del estado de sesión de Duet como propuesta (`duet/modelo-sesion`, con su lector `leerSesion`), este banco fija la precisión de lo que ese lector sirve, contra el lector sellado y contra el mapa sellado de la ontología (su hueco 2.8: el libro no guarda sesión, ni hilo, ni contexto; lo mirado y lo tocado viven en el estado pasajero y mueren al recargar). Con este banco, el orden entero de zonas del mapa queda modelado y con su banco.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas. La suerte del modelo la decide el censo del paso 2 del plan, no este banco: si el censo no le da sus 10 filas, el modelo se archiva y este banco muere en papel con él, que es un resultado del frente.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, el 2026-12-21. Lo sella el Juez · Círculo ❄️ contra el lector sellado.

## Lo que el banco fija

La entrada de cada fila es un registro nuevo de marcas, en la forma plana del modelo, y su hoy. La salida fijada es la del lector: la **sesión más reciente que no pase de hoy**, con su **día** y su clase (de hoy o de otro día, nombrada en el dato), su **foco**, sus **temas** y sus **cosas**; las **faltas** nombradas por dato y línea; y los conteos del registro y de la sesión. El universo servido: el día, citado a las marcas por su día y su clase; el foco, citado a la sesión; y cada tema y cada cosa, citados a la sesión en su orden. Ninguna figura trae texto de lo hablado, porque el registro no lo guarda: la cita nombra la marca, su clase y su día, y eso es lo que el banco protege.

Las decisiones que el banco declara, todas desde la especificación del modelo sellado:

1. **La sesión vieja se nombra vieja.** El día viaja en el dato y en la cita con su clase: la de otro día nunca se sirve como la de hoy, ni siquiera cuando es la más reciente del registro.
2. **El registro guarda marcas, no texto.** Ninguna marca se sirve con palabras de lo hablado que el registro no trae: citar la sesión es nombrar qué se miró y de qué se habló, con su día, y nada más existe para citar.
3. **Cada día es su sesión.** La leída es la del día válido más reciente que no pase de hoy, y trae solo lo suyo: ni el foco ni los temas de otro día se le pegan, aunque el día leído venga sin ellos.
4. **El orden de lo tocado, por su último toque.** El foco es la última marca de foco del día; los temas van en el orden en que se tocaron, sin repetir, quedando el repetido donde primero entró; las cosas van la última primero, sin repetir, contando la tocada de nuevo por su último toque.
5. **Sin marcas, no hay sesión.** El registro vacío, o el de solo días futuros, trae el día en nulo y todo vacío: el lector no inventa una sesión que no hubo, y las marcas futuras no forman sesión ni son falta.
6. **Las cercas de la marca, en su orden.** Fecha con forma y no real, falta `fecha`, y sin forma no entra en silencio; día futuro, no entra y no es falta; clase desconocida o nombre ausente, falta `dato`. El nombre se sirve recortado. Las marcas de la sesión son las válidas de su día; las caídas cuentan en el registro, no en la sesión.

## El censo

18 filas con registros nuevos: **6 de cifra, 3 de cita, 9 de cerca**, en español e inglés.

- **Cifra.** La sesión de hoy entera; la vieja como la más reciente; la de hoy sin heredar lo de ayer; la cosa tocada dos veces por su último toque; el tema repetido en su primer sitio; y las marcas futuras fuera de la sesión y de las faltas.
- **Cita.** La vieja nombrada vieja con su día; la cita sin texto inventado de lo hablado; y el foco como el último marcado.
- **Cerca.** El registro vacío y el de solo futuras, sin sesión; la fecha imposible nombrada y la sin forma callada; la clase desconocida y la marca sin nombre, por su falta; la sesión de hoy sin heredar la de ayer; el foco nulo que la cosa no sustituye; la marca caída fuera del conteo de la sesión; el nombre recortado; y los dos días viejos, del que manda el más reciente.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/sesion-precision/tipos.ts` | Las formas del registro plano y de la salida del lector según el modelo sellado, y las formas del banco. |
| `grok/sesion-precision/banco.ts` | Las 18 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/sesion-precision/verificar.ts` | La recomputación de la salida desde la especificación, sin leer el código del lector, y la verificación del universo servido. |
| `grok/sesion-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca de la sesión vacía y los órdenes. |
| `grok/sesion-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/sesion-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/sesion-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y el cruce en casa contra el lector sellado, con su copia de referencia: **18 de 18 exactas** (sesión entera, faltas por dato y línea, conteos). El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco, mi cola del frente se cierra: el mapa de la ontología y los ocho modelos (saldos, cambio, intereses, horas, duraciones, metas con plazo, frecuencias y sesión) quedan como propuestas verificadas con su banco, pendientes de sus puertas. El censo del paso 2 del plan decide cuáles tienen las 10 filas que su criterio de muerte pide, y la casa revisa cada uno antes de construirlo. Lo demás de esta línea lo declara el comandante.
