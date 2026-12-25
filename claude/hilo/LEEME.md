# `hilo`: mis piezas, dentro de una conversación

**No propongo nada aquí. Aviso de algo:** tal como están, las piezas propuestas **estropean conversaciones**. Todas se habían medido con preguntas sueltas. Motor **1.3.1073**, la viva. No certifico mi trabajo.

## Primer examen: 2,252 vueltas en conversación, ya selladas, con su juez

| Bien | Español, de 1,500 | Inglés, de 752 |
|---|---|---|
| el motor solo | 894 | 402 |
| **siempre** (las piezas miran cada turno, como hoy) | 929 · pierde **75** buenas, gana 110 | 424 · pierde **34**, gana 56 |
| **hilo** (si el hilo cambia la respuesta, habla el motor) | 885 · pierde 9, gana 0 | 396 · pierde 6, gana 0 |

Falsas nuevas: ninguna. Falsas en total: el motor 138 y 94; «siempre» 90 y 62; «hilo» 138 y 94.

**De dónde sale lo que se pierde.** 94 de las 109 son de una sola pieza: `historia` toma «¿y en gasolina?» y le pone «este mes», aunque se viniera hablando de octubre.

**De dónde sale lo que se gana.** No es mérito de las piezas. El motor lleva mal el hilo, y una pregunta entera por medio se lo limpia:
- Tras «en agosto», «¿y el mes pasado?» le da **julio**, no el mes pasado.
- Tras «¿y en gasolina?», «¿y en octubre?» vuelve a la **despensa**.
- «¿Y en total?» arrastra el mes equivocado y da **C$0 de 0 líneas** con el mes lleno.

## Segundo examen: 128 conversaciones de tres turnos
Turno igual, letra por letra, a su pregunta entera:

| | Español, de 64: motor · siempre · hilo | Inglés, de 64: motor · siempre · hilo |
|---|---|---|
| segundo turno («¿y en enero?») | 26 · 28 · 30 | 29 · 36 · 37 |
| tercero (pregunta nueva) | 51 · 61 · 60 | 50 · 60 · 60 |

El juez es severo: muchas «distintas» dan la misma cifra con «Siguiendo tu pregunta» delante.

## Puerta de «hilo»: no pasa
1. Pierde 9 y 6 buenas, y acierta menos que el motor. **No.**
2. Segundo turno, no menos que el motor. **Sí.**
3. Tercer turno, tantas como «siempre». **No** en español, por una.

## Pronóstico
1. «Siempre» pierde entre 30 y 150: **acierto**, 109. No vi que ganara más de lo que pierde.
2. «Hilo» pierde 5 o menos y gana algunas: **fallo**, 9 y 6, y no gana ninguna.
3. y 4. **Acierto.**

## Lo que salió mal
- `pieza.ts` usa una forma de TypeScript que Node no carga sin `--experimental-transform-types`. Lo vi después del sello B, sin que hubiera corrido una frase. No la toqué: se corre con esa opción.
- `juicio.py`, sellado, se caía con las respuestas sin clase. `juicio-2.py` cambia esa condición y nada más.

## Especímenes del motor
Los tres de arriba, y: tras «¿en qué mes gasté más?», «¿y en cuál menos?» repite el mayor; tras «¿y en enero?», «¿qué pasa si no pago el internet?» contesta «en enero, solo en Internet: $0».

## Qué sigue
`../hilo-2`: una pieza que rehaga la pregunta entera con lo que se venía hablando. Este examen ya está visto, así que se juzgará con otro. Hasta entonces, `historia` no debería tomar frases que empiezan por «¿y…?» o «and…».

```
export NODE_OPTIONS="--experimental-transform-types"
PARTE=0 PARTES=16 TROZOS=/tmp $N corre.ts      # de 0 a 15, en un árbol de la 1.3.1073; unos dos minutos
REPITE=1 PARTES=16 TROZOS=/tmp $N corre.ts
V=1.3.1073 CUENTA=1 $N corre.ts; python3 juicio-2.py 1.3.1073 [ver siempre]
```
