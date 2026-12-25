# `espanol`: la pasada de español

Medido contra main **1.3.1060**, con libros y frases sintéticos. Es el punto 8 del contrato. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**`bocas` no pasa su puerta y no se propone.** En su examen gana mucho, pero habla donde no debe: en las frases de fuera de los exámenes viejos se mete en **356 de 1,157 (31 %)**, y el tope es 2 %.

Lo que sí queda medido es el tamaño del hueco: dicho corto, en la calle o dictado, **la fila entera acierta la mitad**.

| Aciertos, de 184 por boca | motor solo | la fila, como está | con `bocas` detrás |
|---|---|---|---|
| Corta | 47 | 86 | 159 |
| Calle | 28 | **59** | 162 |
| Dictado | 69 | 128 | 171 |
| **Todas, de 552** | **144** | **273** | **492** |
| Falsos | 34 | 26 | 4 |

La columna de `bocas` está inflada: conozco las frases del examen, y su jerga y la de la pieza son de la misma mano.

## Puerta, punto por punto
| Lo que pedía | Salió | |
|---|---|---|
| Añade aciertos en las tres bocas | +73, +103, +43 | sí |
| No añade ningún falso | añade 3 según el juez sellado; 1 de verdad | **no** |
| Se mete en 1 de 60 de fuera, como mucho | 1 | sí |
| No estropea nada en los exámenes viejos | de dentro, ninguna buena; de fuera, 356 metidas | **no** |

**Los tres falsos.** «¿En qué mes hice más plata?» recibe el mes de más gasto: es falso de verdad. Los otros dos son «¿cuánto me falta por pagar este mes?», contestada con «2 pagos por $104 en total», que es la verdad del libro. El juez de `agenda` no sabe leer esa forma. No lo toco; lo declaro.

**El cuarto falso** no es de `bocas`: «remesas, ¿de quién?» recibe a quién le envié. Lo dice `veto-remesas`.

## Por qué se mete
`bocas` busca palabras clave y no mira lo que sobra. Por eso contesta sobre mi libro a preguntas de otra cosa:
- de otra persona: «¿a mi hermana le alcanza para C$1850?»;
- de otro asunto: «¿mandé el recibo de la luz ayer?», «¿puedo cobrar 3350 por una torta?»;
- con una condición que se pierde: «¿aguanto 5750 **diarios**?», «¿cuánto gasté **sin contar** juguetes?», «¿**por qué** gasté más en agosto?».

No todas las 356 son malas respuestas: algunas son de otra familia y quedan bien contestadas («¿qué gasté esta semana?»). No las he releído una por una, así que no doy una cifra menor.

**El examen propio no lo vio.** Sus 60 de fuera eran demasiado fáciles: 1 metida ahí, 356 en las viejas. Es la lección de esta carpeta.

En las filas viejas de dentro, `bocas` toma 143 de 1,840: arregla 82, deja bien 28 que el motor ya acertaba y no estropea ninguna, pero hace falsas 4 que no lo eran.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Motor, todas | 21 % | 26 % |
| Fila, todas | 42 % | 49 % |
| Con `bocas`, todas | 75 % | 89 % |
| Falsos de `bocas` | 3 | 3 (1 de verdad) |
| Fuera, `bocas` | 1 | 1 |
| Filas ajenas que toma | 300 | 499 (143 de dentro, 356 de fuera) |
| Filas ajenas que arregla | 200 | 82 |
| Filas ajenas que estropea | 5 | 0 de dentro; 356 metidas de fuera |

Con las filas ajenas fallé por mucho.

## Lo que salió mal, además
- «¿Cuánto me ahorro si duplico el pago?» acaba en «¿cuánto tengo ahorrado?», y «¿en qué mes me dejó más la pensión?» acaba en gasto.
- «El finde» se lee como la semana pasada. Lo hace `historia`, no `bocas`.

## Lo no probado
- Español de otra mano, o de voz real. El inglés no se midió aquí.
- La cabeza grande en estas filas: sus respuestas están oídas, pero no las he contado.

## Preguntas aparcadas
Ninguna.

## Lo que sigue
Una segunda versión en `espanol-2/`, con otra regla: **si sobra una palabra que no entiende, calla**. Llevará examen nuevo, y sus frases de fuera serán de las difíciles.

## Reproducir
Desde `claude/espanol`, con `N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"`:
```
for q in examen ajenas; do for p in 0 1 2 3; do QUE=$q PARTE=$p PARTES=4 $N corre.ts & done; wait; QUE=$q PARTES=4 REPITE=1 $N corre.ts; QUE=$q CUENTA=1 $N corre.ts; done
$N --test espanol.test.ts
```
