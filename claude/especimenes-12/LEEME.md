# `especimenes-12`: la cifra de otra pregunta

Motor **1.3.1085**, libros sintéticos. Son defectos del motor: **aquí se miden, no se curan.** Preguntas de cada día que el motor contesta con una cifra cierta que responde a otra cosa, sin avisar.

| Fallan, de 4 libros por idioma (español · inglés) | motor | con lo mío delante | El motor da |
|---|---|---|---|
| «¿Cuánto fue lo último que pagué de café?» | **4 · 4** | 0 · 0 | lo del mes en café |
| «Mis últimos 3 gastos» | **4** · 0 | 0 · 0 | solo el último; en inglés calla |
| «¿Cuánto gasté en mi hijo?» | **4 · 4** | 0 · 0 | todo lo gastado en el mes |
| «¿Cuánto gasté en mi carro?» | **4 · 4** | 0 · 0 | todo lo gastado en el mes |
| «¿Cuánto es la mitad de lo que gasté en enero?» | **4 · 4** | 0 · 0 | el total |
| «¿Cuánto es el 10% de lo que gané en enero?» | **4 · 4** | 0 · 0 | el total |
| «¿Cuánto gasto en café a la semana?» | **4 · 4** | 0 · 0 | lo de esta semana |
| «En promedio, ¿cuánto gasto en café por semana?» | **4 · 4** | 0 · 0 | el promedio al mes |
| «¿Hace cuánto no compro café?» | **4** · 0 | 0 · 0 | lo del mes en café; en inglés calla |
| «¿Cuánto voy a gastar este mes si sigo así?» | **4 · 4** | 0 · 0 | la cifra bien, y la llama «el mes que viene» |
| «¿Cuánto gasté en enero descontando el alquiler?» | **4 · 4** | 0 · 0 | **solo el alquiler** |
| «¿Cuál fue mi segundo gasto más grande de enero?» | **4 · 4** | 0 · 0 | el de este mes |
| «¿Cuánto he gastado por culpa de mi hermano?» | **4 · 4** | 0 · 0 | todo lo gastado en el mes |
| «¿Puedo comprar 3 libras de queso a 95 la libra y una mesa de 70?» | **4** · 0 | 0 · 0 | «Sí», con 168: **suma los tres números** en vez de 355 |
| «¿Cuánto debo, cuánto me deben?» | 3 · 3 | 0 · 0 | «no tienes una deuda así», y nombra la que hay |
| «¿Cuánto me va a quedar a fin de mes?» | **4** · 1 | 0 · 0 | lo que se gastará |

- **Los más graves son cuatro:** el total por «mi hijo», el total por «culpa de mi hermano», el alquiler a quien pide quitarlo, y el «sí» a una compra de 355 mirada como si fuera de 168.
- **La raíz parece ser una:** lo que el motor no entiende de la frase se pierde sin decirlo. Es mi lectura de las respuestas; no he abierto su código.
- «Con lo mío delante» es `../compra/junto.ts`. Dos de sus piezas, `../el-todo` y `../compra`, están sin medir en este momento. Las preguntas de esta lista son de las que se usaron para construirlas: **el 0 no dice cuánto aciertan con otras.**
```
$N especimenes.ts; VER=1 $N especimenes.ts; JUNTO=1 node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings especimenes.ts
```
