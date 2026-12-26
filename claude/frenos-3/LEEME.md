# `frenos-3`: varios gastos con fecha, si alcanza para un pago, y siete frenos

Motor **1.3.1077**, libros y frases sintéticos. Recoge lo que enseñó `../ciego-5`. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto26`, `Charla26`).

| De 18 por idioma (10 de `varios`, 8 de `alcanza`) | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 1 | 12 | 0 | 8 |
| `../porvenir-3/junto.ts` | 2 | 13 | 0 | 9 |
| **Con `frenos-3`** | **18** | 0 | **18** | 0 |

- **Trampas, de 21 por idioma:** la pieza frenada hablaba en 3 y 3; ahora en 0 y 0.
- De las 24 que no deben cambiar, 0 cambios por idioma.
- **Pleno en los dos idiomas: sospechoso.** Reglas, vocabulario y frases son de la misma mano. Lo que vale es la próxima ronda ciega.

## Qué contesta
- **`varios`:** «si gasto 80 el 20 y 60 el 25, ¿cuánto me queda?» → «Alcanza: son $140 en total ($80 el 20 de febrero de 2027 y $60 el 25 de febrero de 2027), y febrero cerraría con $128», y nombra lo programado ya descontado (ley 22). El motor suma también los días y dice $185.
- **`alcanza`:** «¿cuánto me falta para pagar el alquiler?» → si alcanza, cuándo sale y con cuánto cierra el mes. Lo contesta `../con-fecha`.
- **Los frenos** callan a una pieza mía cuando preguntan por una subida, si se puede, lo que me deben, las deudas, lo que hay que juntar, «más que en enero» o «¿y el 25 qué?».

## Lo guardado
Respecto a `../porvenir-3`, en la 1.3.1077: de 14,104 filas cambian 0; de 6,224 turnos, 0.

## Lo que salió mal
- **Un fallo en mi examen.** «If I buy 3 things for 40» puede ser 40 por las tres, y mi clave dice 120. Pasa en 3 frases inglesas. La pieza da las dos cuentas y el juez la da por buena porque una es la suya. Sin esas tres, el inglés queda en 15 de 15.
- **Dos frases se me colaron de `../ciego-5`**, contra mis reglas: «¿cuánto me falta para pagar el alquiler?», en `alcanza`, y «¿puedo pagar un alquiler de 600?», entre las que no cambian. Sin la primera, `alcanza` queda en 7 de 7 en español.
- La primera versión pisaba a `../monto` en 6 filas viejas («dos boletos a 1050»). Ahora le cede.
- Contestaba a «gasté 80 el 20 y 60 el 25», que es un apunte. Lo vi con un libro piloto, antes de sellar.

## Lo que no hace
- **Callar no arregla al motor.** «Si gasto 50 menos que en diciembre» recibe igual una cuenta con los 50 a secas; «can I pay the rent with what I'm owed?» y otras, también suyas.
- Un gasto con fecha junto a un pago («80 el 20 y pago el alquiler el 25»), o una fecha de marzo entre varias: sigue el fallo de sumar los días, en `hipotetico` y en el motor.
- «¿Puedo pagar un alquiler de 600?» sigue tratándose como gasto de una vez. Es la veta siguiente, `../cada-mes`.

## Pronóstico contra resultado
`varios`: dije 9 y 9, salió 10 y 10. `alcanza`: 7 y 6, salió 8 y 8. Trampas de antes: dije 7 y 6, eran 3 y 3.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
