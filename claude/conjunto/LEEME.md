# Mirada de conjunto: todas las piezas en una sola fila

Cada pieza se midió sola. Aquí van juntas: ¿se pisan?, ¿en qué orden van? **Casi no se pisan.** Con el orden de abajo, de las 2,071 preguntas de dentro de todos los exámenes ninguna le llega cambiada a su dueña. Con el orden al revés, 14.

Esto compara la pregunta que sale de la fila, no la respuesta. No es una corrida nueva del motor ni sustituye la del banco de la casa. El orden queda **propuesto**.

## Orden propuesto
Delante del motor, y habla la primera que tenga algo que decir:

1. factibilidad (con el fallo de lo programado)
2. faro-mismo
3. seguro
4. calendario
5. estacionalidad
6. extremos
7. ranking
8. frecuencia
9. simulador
10. hipotético
11. reparto
12. contrafactual
13. ahorros
14. promedio
15. identidad y cargo
16. remesas, con su veto
17. agenda

Detrás del motor, solo si calló: historia, gastos y «me deben» de `mina-oido`.

**Lo que no se puede mover:**

| Va antes | Que | Porque si no |
|---|---|---|
| seguro y estacionalidad | promedio | «¿qué día suelo gastar más?» sale como «¿Cuánto gasto por día?» |
| factibilidad | cargo | «¿tengo con qué pagar C$4,900?» sale como «¿qué es este cargo?» |
| calendario | agenda | «¿pasado mañana qué cae?» sale como «¿Qué vence pasado mañana?» |
| faro-mismo | remesas | «where do remittances show up?» sale como «How much did I send this month?» |

El resto del orden lo elegí yo y se puede cambiar.

## Lo que el orden no arregla
En 136 filas de «fuera» habla otra pieza. Las leí todas: 123 son territorio de la que habla. **Las otras 13, y 1 de dentro, son errores:**

| Pregunta | La toma | Qué pasa | Filas |
|---|---|---|---|
| «¿cuánto ahorro al mes en promedio?» | promedio | pregunta por el gasto en ahorro. **El motor solo la contestaba bien: es la única que empeora lo que ya había** | 2 |
| «¿qué pasa si no pago alquiler?» | contrafactual | contesta cuánto se ahorra, como si dejar de pagar no tuviera más consecuencia | 4 |
| «¿qué día del mes me pagan?» | agenda | pregunta qué se cobra este mes | 2 |
| «¿cuánto pago al mes de deudas?» | agenda | pregunta por todos los pagos del mes | 2 |
| «who did I send the most money to?» | remesas | pierde «the most» | 2 |
| «¿tengo de dónde pagar 8450?», «what about 27500?» | cargo | busca un cobro de ese monto | 2 |

No las corregí. Salen de exámenes sellados, y arreglar las manos mirándolas sería entrenar con lo sellado. Son trabajo de las versiones 2, con material nuevo.

**Un agujero nuevo, detrás del motor:** el veto calla las remesas recibidas, el motor también, y entonces `historia` las recoge. «Remesas a mi favor este año» sale como «¿Cuánto gasté en remesas este año?». Son 4 filas que voltean la dirección. **El veto de remesas tiene que ir también delante de `historia` y `gastos`:** reconoce las 4. A cambio callaría también «remittances from my son last week», que `historia` sí toma bien. No está construido así todavía.

De lo demás que calla la fila, `historia` y `gastos` toman mal otras 3: «ya pagué alquiler» (2) y «¿qué parte de mis gastos es luz?» (1).

## No probado
- El efecto en la respuesta de poner toda la fila junta. Donde la pregunta que sale es la misma, la respuesta es la ya medida en cada veta; en los cruces no está medida.
- El arrastre de una conversación entera, con varias piezas hablando por turnos.
- `tajadas-oido` (conversión y entradas) no está en la fila.
- La app viva, el teléfono y el tiempo que tarda la fila completa.
- Frases que no escribí yo. Todos los exámenes tienen el mismo autor, y eso hace que las piezas se pisen menos de lo que se pisarán en la calle.

## Aparcado para la casa
> **Pregunta 1.** ¿Se adopta este orden, con los cuatro «va antes» como obligatorios?

> **Pregunta 2.** ¿El veto de remesas se pone delante de toda la fila de detrás, o solo de `historia` y `gastos`?

> **Pregunta 3.** «¿Qué pasa si no pago el alquiler?» ¿debe callar, o Faro tiene algo que decir?

## Reproducción
```
$R conjunto.ts                 # la tabla con el orden propuesto
ORDEN=alreves $R conjunto.ts   # al revés
VER=1 $R conjunto.ts           # cada cruce, con la pregunta que sale
VER=1 $R detras.ts             # mina-oido contra las demás
```
`$R` es el de [`../taller/repro.md`](../taller/repro.md), desde esta carpeta. Las salidas guardadas están en `salida/`.
