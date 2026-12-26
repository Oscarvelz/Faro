# `en-que`: en qué se fue

Motor **1.3.1078**, libros sintéticos. Sale del defecto que declaró `../cuando-hilo`. **Propuesto; la casa reproduce y adjudica.**

## Cuenta (una sola corrida)
| De 18, bien | español | inglés |
|---|---|---|
| El motor | 0 (13 falsos) | 1 (9 falsos) |
| Lo mío, antes (`../cuando-hilo`) | 2 (8 falsos) | 2 (6 falsos) |
| **Con esto** | **18 (0 falsos)** | **18 (0 falsos)** |
| Cambios en lo que no debía, de 12 | 0 | 0 |

- **Pleno, y por tanto sospechoso.** El examen lo escribí yo con las formas de `palabras.ts`, y siete turnos cortos ya habían pasado por la pieza en mi sonda, en otro libro (`PRONOSTICO.md`). No dice nada de cómo le va con frases que no preví: eso toca a la próxima ronda ciega.
- Lo guardado: **0 de 14,104 filas y 0 de 6,224 turnos.**
- **Pasa la puerta en los dos idiomas.**

## Qué contesta
- «¿en qué gasté en septiembre?» → «En septiembre de 2026 gastaste $771. Por categoría: Casa, $306; Gastos hormiga, $159; Remesas, $138; Transporte, $112; Personales, $56.» El motor decía «Este mes, tu mayor gasto es Gastos hormiga: $264»: otro mes del que se pregunta.
- También con un trozo de mes, Navidad, «los martes»; «¿en qué gasté más a finales de enero?»; «¿cuánto gasté al día a principios de enero?».
- Detrás de una respuesta: «¿en qué?», «¿y en promedio?», «¿y en total?», «¿de dónde?», y otro «cuándo» conserva el desglose.
- **Cura el defecto de `../cuando-hilo`:** «¿en qué?» y «¿y en promedio?» ya no repiten el total. `Charla36` la sustituye, así que lo de `cuando-hilo` ya se puede integrar, **pero solo con esta carpeta**.

## Lo que no hace (`lados.ts`, `salida-lados.txt`)
- **Defecto del motor, sin tapar:** en español, a «¿en qué gasté ayer?», «¿… el sábado?», «¿… en 2026?» y «¿en qué gasté menos en septiembre?» contesta «Este mes, tu mayor gasto es…». Es otro período del que se pregunta. Sigue en `../en-que-2`.
- «¿En qué gasté la semana pasada?» y «¿… en los últimos tres meses?»: el motor cuenta movimientos y suma, pero no dice en qué.
- «¿Y en comparación?», «¿y en efectivo?»: la pieza ya no los toma por cosas, pero `hilo` contesta que no hay nada anotado con ese nombre, y el turno siguiente se queda con eso.
- «¿En qué más?» lo coge `ranking` y contesta de este mes.
- «¿En qué?» detrás de una cosa concreta («en café») calla.
- `trozos.ts` copia dos funciones de `../cuando-2/pieza.ts`, que no las exporta. Al integrar, conviene dejar una sola.

## Pronóstico contra resultado
Dije 16 y 15; motor, 1 y 2; antes, 1 y 2. Salió 18 y 18; motor, 0 y 1; antes, 2 y 2.
```
$N corre.ts; CUENTA=1 VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 $N corre.ts; $N lados.ts
```
