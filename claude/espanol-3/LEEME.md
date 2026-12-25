# `espanol-3`: `bocas2` con frenos

Motor **1.3.1073**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**`bocas3` no pasa mi puerta, y no la propongo.** Se mete en 2 de las 60 de fuera y mi tope era 1; y el juez le cuenta un falso, que leído a mano no lo es.

| De 138 | motor | todo lo propuesto junto | + `bocas2` | + `bocas3` |
|---|---|---|---|---|
| Aciertos | 31 | 67 | 88 | **88** |
| Falsos | 10 | 4 | 1 | 1 |
| Se mete, de 60 de fuera | — | 5 | 13 más | **2 más** |

| Punto | Salió | |
|---|---|---|
| Suma en las tres bocas | corta +7, calle +9, dictado +5 | sí |
| Ningún falso nuevo | 1, del juez | **no** |
| Fuera, 1 de 60 | 2 | **no** |
| Exámenes ya vistos: ningún falso, 9 de 10 aciertos | aciertos, todos; falsos, 0 en uno y 2 en otro, los dos del juez | **no** |
| Filas viejas: ninguna buena estropeada, 23 de fuera | ninguna; 4 | sí |

**Las dos metidas:** «tengo 800 guardados, ¿o no?» y «cuotas de 90, ¿puedo?». La primera la quise frenar y no frené: `llana` cambia ese «¿o no?» por «puedo», y mi freno mira la frase ya cambiada. La segunda pide pagar cada mes y contesta como un gasto de una vez.

**Los tres falsos son del juez.** «¿Cuánta plata me falta soltar en pagos este mes?» → «te tocan 2 pagos por C$5,840 en total: … «Alquiler», C$5,200». La clave es C$5,840: está bien. El juez de `agenda` coge el último monto de la frase, porque se hizo para otra manera de decirlo. No lo toco: cuenta como falso en mi puerta. Lo mismo en las dos filas de `../espanol`.

## Lo que importa más que la pieza
**Lo que ya está propuesto contesta mal «la mitad de» y «el doble de».** Sin `bocas` de por medio, `factibilidad` se mete en 4 de las 60, y en las cuatro usa el monto entero:
- «un cuarto de 1200, ¿me alcanza?» → «No… con el gasto de una vez ($1,200)…». Preguntaba por 300.
- «puedo gastar el doble de trescientos» → contesta por 300.

La respuesta nombra el monto que usó, así que se puede notar. Pero el sí o el no puede ser el contrario. La quinta es «¿en qué me gasto 200?», que pide ideas y `cargo` toma por un cobro.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Base | 55 % | 49 % |
| Con `bocas3` | 78 % | 64 % |
| Falsos nuevos | 0 | 1 |
| Fuera: `bocas3` / `bocas2` | 1 / 6 | 2 / 13 |
| Conserva de `bocas2`, en lo ya visto | 97 % | 100 % |
| Viejas de fuera | 5 | 4 |

Me quedé largo en aciertos: `bocas2` daba 80 % en su examen y aquí 64 %. Es la caída de siempre en lo escrito como lista de palabras.

## Reservas
- **Conservar el 100 % es un pleno, y sospechoso:** en esos exámenes casi no hay frases que toquen los frenos.
- Las 60 de fuera las pensé contra los frenos, y soy quien los escribió.
- Dos respuestas de «mes de menos ingresos» cuentan como otra pregunta: el juez da por bueno el mes en curso, y la respuesta lo deja aparte por ir a medias.

## Lo que sigue
Una pieza que haga la cuenta de «la mitad de», «el doble de» y parecidas antes que ninguna otra, en los dos idiomas. `bocas3` puede volver con sus dos frenos arreglados y otro examen.

## Reproducir
```
for q in examen segunda primera ajenas; do for p in $(seq 0 15); do QUE=$q PARTE=$p $N corre.ts & done; wait; QUE=$q REPITE=1 $N corre.ts; QUE=$q CUENTA=1 $N corre.ts; done
```
