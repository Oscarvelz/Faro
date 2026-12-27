# `compra-3`: diez maneras de decir un precio

Motor **1.3.1085**, libros sintéticos, sobre `../regresos-2`.

## Veredicto
**Pasa la puerta en los dos idiomas, con pleno en los dos. Un pleno es sospechoso, y aquí hay motivo** (abajo).

| De 30 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../regresos-2` · **esto** | 5 · 10 · **30** | 4 · 7 · **30** |
| Falsos: motor · `../regresos-2` · **esto** | 17 · 9 · **0** | 9 · 6 · **0** |
| Trampas que cambian, de 24 | **0** | **0** |

Leídas las 108 respuestas: no hay ningún falso en las compras.

**Lo guardado:** 0 de 14,104 filas y 0 de 6,224 turnos.
**El cruce, antes de sellar la pieza:** no se pierde ninguna pregunta que `../regresos-2` tuviera bien. `../compra-2` gana 3 y se queda sin falsos.
**`../compra` y `../compra-2`** (`viejas.ts`): 56 y 55 bien, las mismas de antes.

**Por qué desconfiar del pleno:** las diez maneras las saqué de compras que fallaron en `../ciego-14`, y el examen son otras tres frases mías de cada una. Mide que la pieza hace lo que dice, no cuántas compras de verdad entran en esas diez maneras. Eso lo mira `../ciego-15`, sellado antes de esta corrida.

## Qué entiende
| Se dice | Antes | Ahora mira si cabe |
|---|---|---|
| la refri estaba en 480 y está en 415 | 895, la suma | $415 |
| la primera pizza vale 18 y las siguientes 10, quiero 3 | $31, la suma con la cantidad | $38: la primera, $18, y 2 más a $10 |
| 2 perfumes a 36 si el segundo sale a mitad de precio | $72 | $54 |
| 4 shampoos a 9 en 2x1 | *(no lo entiende)* | C$18: de 4 pagas 2 |
| adultos 11, niños 6, vamos 2 adultos y 3 niños | pregunta cuál es el precio | C$40 |
| una moto de 1200 si doy 300 ahora y el resto después | pide «el precio de "ahora"» | C$1,200 enteros, y dice los C$300 y los C$900 |
| 3 cuadros, 12 el marco y 5 el vidrio de cada uno | pregunta cuál es el precio | $51 |
| la bici cuesta 165 e incluye el casco | pide la cantidad | $165 |

## Lo que hay que saber
- **Con una parte ahora y otra después mira el precio entero contra este mes,** y lo dice. Es lo más prudente; la segunda parte puede caer en otro mes.
- **«Una a C$44 y la otra a C$22»** se dice igual aunque sea «un par»: no concuerda con el género.
- **En 9 de las 60 compras contesta el motor,** bien pero sin enseñar la cuenta.
- El pronóstico era 26 y 24. Me quedé corto.

## Lo que salió mal
- **«Un pasaje de adulto 10 y el de niño 5, voy con mis 2 hijas»** no se entendía en la sonda por un fallo de la expresión; se corrigió antes del sello B.

## Lo que no se ha probado
- Dos de estas maneras a la vez («la segunda a mitad de precio y con envío de 5»).
- «50 % en el segundo», «el tercero gratis», «lleva 4 y paga 3».
- Precios con otra moneda, y cantidades en letra por encima de doce.

## Defectos del motor vistos en las trampas (sin curar)
- «Pan, queso y jamón, ¿cuánto llevo?» → solo lo gastado en Pan, sin decirlo.
- «¿Cuánto gastamos 2 adultos y 3 niños al mes?» → «Sí, puedes con ese gasto… ($2)».
- «Debo 640, pago 150 hoy, ¿cuánto falta?» → «te faltan $640: hoy tienes guardado $0». En inglés, lo gastado hoy.
- «I went to 10 classes in January, how much did I pay?» → «No: in January it was $559, not $10».
- «¿Puedo comprar una gorra o una mochila, 14 o 37?» → suma las dos.
- «¿Cuánto bajó mi gasto de 70 a 52?» → «Sí, puedes con ese gasto… (C$122)».

## Lo que sigue
`../las-tres` la junta con `../huecos-8` y `../oido-3`.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
