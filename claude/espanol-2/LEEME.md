# `espanol-2`: la segunda pasada de español

Medido contra main **1.3.1060**, con libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**`bocas2` no pasa mi puerta, por un falso.** Yo pedía cero y añade uno. Lo demás lo cumple. El contrato pide «falsos cero o declarados», y este queda declarado: si con eso basta, lo decide la casa.

| Aciertos, de 92 por boca | motor solo | la fila, como está | con `bocas2` detrás |
|---|---|---|---|
| Corta | 16 | 50 | **71** |
| Calle | 12 | 34 | **68** |
| Dictado | 30 | 62 | **83** |
| **Todas, de 276** | **58** | **146** | **222** |
| Falsos | 18 | 10 | 3, uno de `bocas2` |

## Puerta, punto por punto
| Lo que pedía | Salió | |
|---|---|---|
| Añade aciertos en las tres bocas | +21, +34, +21 | sí |
| No añade ningún falso | añade 1 | **no** |
| Fuera, 2 de 120 como mucho | 0 | sí |
| Viejas de dentro: no estropea ninguna buena | ninguna | sí |
| Viejas de fuera, 23 de 1,157 como mucho | 10; `bocas` se metía en 356 | sí |

**El falso.** Dictado: «cinco mil novecientos setenta y nueve córdobas con cincuenta y tres mil seiscientos sesenta y cuatro córdobas». Son C$5,979.50 y C$3,664, y la pieza resta 5,979 y 53,664. Lo dictado admite las dos lecturas, así que tenía que callar.

**Otro falso, en las filas viejas:** «¿cuál fue el mes en que gasté más este año?» recibe el mes de todo el libro. Se perdió «este año» porque a esa familia no le puse el control del periodo. El motor ahí también contestaba mal.

## Qué cambió
`bocas2` lee igual que `bocas`, pero al final repasa la frase: si queda una palabra, una cifra o un periodo sin explicar, calla. Eso baja las metidas de 356 a 10. Cuesta aciertos: en el examen de `../espanol`, ya visto, da 444 de 552 y `bocas` daba 492.

**Las 10 metidas viejas,** leídas una por una:
- 4 contestan bien, y son de otra familia: «¿cuánto gano el mes pasado?» y «¿cuándo me pagan el sueldo?», dos veces cada una.
- **6 no valen:** «si pago **la mitad de** 300» y su gemela en rojo restan el entero; «¿**qué** puedo comprar con 462?», dos veces, recibe un sí o no; «¿cuánto tengo para **el 30**?» lee la fecha como dinero; «¿cuánto me queda **por pagar** de C$690?» lo resta como gasto.

## Contra la grande y el silencio
En las 69 filas de dentro donde callan la fila y el motor:

| | bien | mudo | otra pregunta | falso |
|---|---|---|---|---|
| La grande | 5 | 61 | 1 | 2 |
| `bocas2` | **37** | 32 | 0 | 0 |

En el examen de `../espanol`, sobre 112 filas así: la grande, 4 bien y 4 falsas; `bocas2`, 75 bien y ninguna falsa. De fuera no se mete ninguna de las dos.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Motor | 24 % | 21 % |
| Fila | 46 % | 53 % |
| Con `bocas2` | 70 % | 80 % |
| Falsos que añade | 1 | 1 |
| Fuera, de 120: la fila / `bocas2` | 4 / 2 | 0 / 0 |
| Viejas de fuera | 30 | 10 |
| Viejas de dentro: toma / arregla / estropea | 100 / 60 / 0 | 28 / 21 / 0 |
| En el examen de `../espanol` | 440 | 444 |

## Lo que salió mal
- **Sellé con una prueba en rojo.** «¿Qué pagos me tocan el lunes?» estaba en mi material y la pieza la calla, porque no conoce «tocan». Lo vi en la misma orden que selló. No lo cambié: la prueba lo nombra.
- **Rompí una regla mía.** Una frase del material, «en que pantalla veo las remesas», está también en el examen de `../espanol`. No está en el de aquí, y solo toca la cuenta ya vista.
- **Las 0 metidas de 120 son un pleno, así que son sospechosas:** esas frases y la pieza son de la misma mano, y las viejas de fuera ya las había leído antes de escribirla. Que las viejas den 10 dice que el cero no es la verdad.
- `faro-mismo` dicho corto («libro en PDF») y `no-pago` en la calle siguen casi enteros en silencio.

## Lo no probado
Español de otra mano o de voz real. Lo oído por la grande está guardado; el modelo no, porque es privado.

## Preguntas aparcadas
Ninguna.

## Lo que sigue
Dos arreglos con examen propio: callar cuando un monto dictado admite dos lecturas, y no perder «este año» en el mes de más gasto. Con ellos, callar también ante «la mitad de» y «qué puedo comprar con».

## Reproducir
Desde `claude/espanol-2`, con `N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"`:
```
for q in examen primera ajenas; do for p in 0 1 2 3; do QUE=$q PARTE=$p PARTES=4 $N corre.ts & done; wait; QUE=$q PARTES=4 REPITE=1 $N corre.ts; QUE=$q CUENTA=1 $N corre.ts; done
$N grande.ts; QUE=primera $N grande.ts
$N --test espanol-2.test.ts
```
