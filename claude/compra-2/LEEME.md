# `compra-2`: tallas, personas, ida y vuelta, rebajas y entradas

Motor **1.3.1085**, libros sintéticos, sobre `../cortesia`.

## Veredicto
**Gana de largo en los dos idiomas, pero ninguno cumple la letra de la puerta:** pedía 0 falsos, y quedan 1 en español y 2 en inglés.

**El juez que sellé estaba mal, a mi favor.** Con él salían 27 y 28 de 28, sin falsos. Al leer las respuestas vi que da por bueno cualquier texto donde aparezca el importe pedido, aunque la cuenta se haga con otro: «15 por C$38 son C$570» pasaba por buena. `juez-2.ts`, escrito **después** de correr, mira el importe con el que se comprueba si cabe. Solo puede quitar aciertos. **Estas son las cuentas que valen:**

| De 28 por idioma, con `juez-2.ts` | español | inglés |
|---|---|---|
| Bien: motor · `../cortesia` · **esto** | 1 · 4 · **26** | 1 · 7 · **26** |
| Falsos: motor · `../cortesia` · **esto** | 17 · 12 · **1** | 3 · 5 · **2** |
| Trampas que cambian, de 24 | **0** | **0** |

Con el juez sellado: 1 · 5 · 27 bien y 17 · 10 · 0 falsos en español; 1 · 9 · 28 y 3 · 3 · 0 en inglés.

**¿Pasaba lo mismo en otras vetas?** `repaso.ts` vuelve a mirar las 482 respuestas guardadas de 19 vetas que comprueban un gasto de una vez. Fuera de estas tres no hay ninguna. En las siete de `huecos` la clave es el cierre del mes y no el importe, así que ahí no dice nada.

## Los tres falsos
| Pregunta | Dice | Es |
|---|---|---|
| «quiero un pastel para 15 personas de 38, ¿puedo?» | 15 por C$38 son C$570 | C$38 |
| «I want a cake for 15 people at 38, can I?» | 15 times $38 is $570 | $38 |
| «can I do a 2 day trip that costs 95?» | 2 a $95 son $190 | $95 |

**Ya estaban antes:** los dan `../monto` y `../compra`. Esta pieza no tocaba lo que tuviera delante una cuenta ya hecha con esas cifras, y no vio que la cuenta estaba mal. Se arregla en `../regresos`.

## Qué hace
| Pregunta | Antes | Con esto |
|---|---|---|
| «una silla de 130 con 25 de descuento» | $130 y $25 **más**: $155 | menos $25: $105 |
| «un sofá de 540 con 140 de prima» | C$680 | C$540; de eso, C$140 ahora y C$400 después |
| «somos 6 y el almuerzo cuesta 8 por cabeza» | pregunta | C$48 |
| «quiero 3 cuadernos a 5 y unos lápices» | $15, sí puedes | $15, falta el precio de los lápices y no dice si alcanza |

**Lo guardado:** cambian 3 de 14,104 filas («… a head for six people», las tres correctas), ninguna a peor, y 0 de 6,224 turnos. El examen de `../compra` conserva 56 de 56 (`compra-1.ts`).

## Lo que sale mal
- «¿Me da para un ropero de 3 puertas en 210?» entiende tres puertas y pide el precio del ropero.
- Con un día en la frase, con flete además del porcentaje o con «cada uno» de cosas en cajas, calla.
- Una fracción («tres cuartos de libra») calla. Antes la leía como 3; se corrigió antes de correr.
- `../ciego-12`, K3-056, «20% off»: ahora aplica el descuento, y aquel juez lo cuenta como otra pregunta.

## Lo que hay que saber
- **La pieza cambió tres veces después de sellar el examen y antes de correr,** tras cruzarla con exámenes viejos: las fracciones, los «60 por 3 noches» y «it'd be 18 in total», que sigue siendo la misma compra.
- Una trampa del examen repite el primer turno de una charla de `../ciego-12`.
- Las compras de una sola cosa, sin nada más, no se tocan.

## Contra el pronóstico
Dije 22 y 20, con 1 falso en cada uno. Son 26 y 26, con 1 y 2. Una trampa: ninguna.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto78`, `Charla78`), con `../lineas-2/hook.mjs`.
