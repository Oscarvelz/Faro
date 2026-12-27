# `regresos-2`: lo mismo que `regresos`, sin perder lo que ya estaba bien

Motor **1.3.1085**, libros sintéticos, sobre `../ritmo-2` (incluye y corrige `../regresos`, que no pasó).

## Veredicto
**Pasa la puerta en los dos idiomas. PROPUESTO:** la casa reproduce y adjudica.

| De 14 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../ritmo-2` · **esto** | 3 · 11 · **14** | 1 · 11 · **14** |
| Falsos: motor · `../ritmo-2` · **esto** | 9 · 3 · **0** | 10 · 3 · **0** |
| Trampas que cambian, de 14 | **0** | **0** |

- **El pleno es sospechoso.** Las formas salen de ocho fallos que yo ya había visto, con frases nuevas; mide que esos fallos están arreglados, no que no haya otros.
- He leído las 56 respuestas, no solo el veredicto: no he visto ningún falso que el juez tape.
- **La mejora propia es pequeña:** `../ritmo-2` ya tenía 11 de 14. Lo que esta carpeta aporta de verdad está en el cruce.

**El cruce,** todos los exámenes de la rama vueltos a pasar **antes** del sello B (`salida-1.3.1085-cruce.txt`): no se pierde ninguna pregunta que `../ritmo-2` tuviera bien. De las que las piezas nuevas estropeaban a las viejas (37 fuera de los `huecos`), quedan 6. Las demás pérdidas de esa salida, 524, son de los exámenes `huecos`: sus piezas nunca pasaron y no están en el conjunto.

**Lo guardado:** cambian 5 de 14,104 filas, las mismas que en `../regresos` («¿por qué gasté tanto?», de fuera antes y después), y 0 de 6,224 turnos.

## Qué hace, además de lo de `../regresos`
| Pregunta | Con esto |
|---|---|
| «en enero, ¿cuánto gasté en fruta y cuánto en parqueo?» | las dos cifras, de enero |
| «¿cuánto gasté en enero y cuánto gasto en fruta por semana?» | enero solo para la primera |
| «con 80, ¿para cuántas libras de queso a 9 me alcanza?» | «unos 8.89 libras; enteros, 8, y sobran $8» |
| «what's still left to pay this month?» | los pagos que faltan, no lo que queda para gastar |
| «¿cuánto gasté entre el 3 y el 14 de diciembre?» | del 3 al 14 de diciembre |

## Lo que hay que saber
- **La pieza cambió después del primer cruce.** Ese cruce enseñó dos fallos más («¿cuánto en ropa en enero y cuánto en total?» y «¿cuánto me entró entre el 5 y el 16?»). Los arreglé y repetí el cruce, las filas y las charlas con la pieza final. Los dos salen de exámenes ya corridos.
- «¿Cuánto me entró entre el 8 y el 22 de enero?» lo contesta el motor con la fecha escrita «Del 8 al 22 de 2027-01». La cifra es buena; la fecha se lee mal.
- «Unos 8.89 libras» falla en el género.
- **Quedan 6 preguntas** de exámenes viejos que una pieza nueva sigue tapando; «¿cuál fue el mes que más gasté y en qué?», que tapa `../dobles-2`; cuatro de compras, donde `../compra-2` hace la cuenta o pide el precio que falta en vez de preguntar; y «it'd be 18 in total», que ahora calla.

## Contra el pronóstico
Dije 13 y 13, sin falsos, y `../ritmo-2` en 6 y 6. Salen 14 y 14, sin falsos, y `../ritmo-2` en 11 y 11: ahí me equivoqué por mucho.


## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
Lo propuesto, junto: `junto.ts` (`junto81`, `Charla81`), con `../lineas-2/hook.mjs`.
