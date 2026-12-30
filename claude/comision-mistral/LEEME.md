# El pedido 1 de Mistral: no alcanza para entrenar
Llegaron 5.440 frases, hechas con Vibe (Mistral Large 4). Las cuentas y el formato están bien. **Las frases, no:** salen de plantillas, no escritas una a una.

| Revisión (`revisa.py`) | Grok | Mistral |
|---|---|---|
| Moldes distintos | 69 % | 30 % |
| Empiezan con muletilla | 5 % | 70 % |
| Frases rotas | 0,2 % | 10,2 % |

Ejemplos: «cual fue mi ingreso de durante febrero», «is the the rent handled?». Y en `repetido` vienen pagos de cada mes, no cobros duplicados: eso enseñaría mal.

## Cuánto enseña
El mismo oído, entrenado de cuatro maneras. Aciertos en mis cinco exámenes gastados:

| Se entrena con | Español, de 646 | Inglés, de 639 | Se mete en lo de fuera |
|---|---|---|---|
| Solo mis frases | 463 | 418 | 6 de 744 y 1 de 747 |
| Más las de Mistral, tal cual | 475 | 431 | 11 y 2 |
| Más las de Mistral, limpias de repeticiones y frases rotas | 479 | 428 | 10 y 5 |
| Más las de Grok (`../oido-5`) | 487 | 451 | 7 y 2 |

Es una medida de taller, sobre exámenes ya usados para ajustar: vale para comparar, no como veredicto. En las 955 frases apartadas de Grok la distancia es mucho mayor, pero ahí el oído de Grok juega en casa. Las cuatro clases nuevas se dejaron fuera de esta prueba (480 frases). **No sellé ningún oído con esto.**

## La prueba de 200: esta sí
`prueba-200.md`. Moldes distintos, 93 %. Con muletilla, ninguna. Seis coinciden con frases de exámenes de la rama: se quitan antes de enseñar.

**Antes de que enseñen nada, sirvieron para medir.** Son de otra mano: ni de Grok ni mías. Preguntas que el motor no contesta bien, en tres clases (`queda`, `compara`, `repetido`), sobre la app 1.3.1140:

| Aciertos | Español, de 57 | Inglés, de 41 |
|---|---|---|
| La app de hoy | 4 | 4 |
| Oído de Grok, sin vigía | 7 | 10 |
| Oído de Grok, con vigía | 11 | 13 |

No se mete en ninguna de las 50 de fuera y no estropea ninguna. **El oído de Grok acierta mucho menos con otra mano** que con la suya: en el pedido 2 llegaba a la mitad con vigía. Es una muestra pequeña y de tres clases, y el juez es algo duro en `queda`: da por mala alguna respuesta que serviría. En `compara` el fallo es real.

`repetido` en inglés no cuenta: el motor no sabe contestar «do I have any repeated expense?». Eso no lo arregla un oído.

## Tanda 1: sirve
`tanda-1.md`, 200 frases de `gasto`, `entro` y `gastos`. Moldes distintos, 74 %; con muletilla, ninguna. Cuatro coinciden con exámenes y se quitan. Menos variada que la prueba: 130 de 150 dicen enero, porque el ejemplo lo decía. No estorba, porque el oído no ve qué mes es, pero desgasta el resto. Hay que mirar a mano unas pocas etiquetas, como «¿en qué se me fue la plata en enero?», que pregunta en qué y no cuánto.

| Preguntas que el motor no contesta bien | Español, de 27 | Inglés, de 50 |
|---|---|---|
| La app de hoy | 6 | 6 |
| Oído de Grok, sin vigía | 7 | 12 |
| Oído de Grok, con vigía | 13 | 15 |

El oído se mete en 1 de 50 de fuera: «¿cuánto se paga de luz en promedio?».

**Para el motor, sin oídos de por medio (1.3.1140, 17 de febrero de 2027, libros sintéticos N1 y N2):**
- «¿en qué gasté más en enero?» → «Este mes, tu mayor gasto es Transporte: $414». Da febrero.
- «¿cuántas veces me pagaron en enero?» → «Este mes cobraste 5 veces, por $3,090 en total». La misma respuesta que para este mes.

## Tandas 2 a 7
Moldes distintos: 92, 86, 92, 92, 94 y 90 %. Con muletilla, ninguna. Las 1.600 juntas: 87 % de moldes y 0,2 % rotas. **Sirven.** Quité 70, por estar ya en un examen o por la etiqueta. Con el resto se entrenó y examinó `../oido-6/`: acierta el doble que lo anterior, pero **no pasa**.

El pedido 2 de la primera vuelta queda descartado por decisión de Oscar.

**Licencia.** Large 4 no es Apache 2.0, como pedía el encargo. Lo hecho con Vibe va por las condiciones de Mistral, y no encontré en ellas límite para el texto. No pude leerlas en la fuente.
