# `especimenes-4`: defectos del motor, cuarta tanda

Motor **1.3.1075** solo. Diez libros sintéticos, los de `../me-mandan`. **No curo nada:** son para los frentes del motor de la casa. No certifico mi trabajo.

Casi todos son lo mismo: **una respuesta segura a otra pregunta.** Fallan en todos los libros en que se pueden preguntar, salvo donde digo cuántos.

| Espécimen | Qué rompe | Español | Inglés | Lo tapan mis piezas |
|---|---|---|---|---|
| `paga-que-es-gasto` | «what's my average monthly pay?» → «You **spend** $901.93 a month» | sí | sí | no |
| `ganar-que-es-ahorrar` | «¿cuánto me falta para ganar 3000 este mes?» → «llevas **guardado** C$0». En inglés, lo que hace falta para «ir bien» | sí | sí | no |
| `antes-que-es-el-día` | «¿cuánto gasté antes del 10 de enero?» → lo del día 10 | sí | sí | no |
| `un-día-que-es-un-año` | «¿qué gasté hoy hace un año?» → «139 movimientos… C$80,278» | sí | sí | no |
| `mando-que-es-deben` | «¿a cuántas personas les mando dinero?» → «**Te deben** 2 personas» | sí | sí | no |
| `pagado-de-deudas-que-es-gasto` | «¿cuánto llevo pagado de mis deudas?» → todo el gasto del mes. En inglés, «I don't find it paid» | sí | sí | no |
| `año-y-medio-que-es-mitad` | «how much is 100 a month for a year and a half?» → «Half of $100 is $50». En español cuenta 12 meses, y con el libro en córdobas **toma los 100 por dólares** | sí | sí | no |
| `dos-medias` | Dejar el alquiler «juntaría $124 al mes»; el alquiler «te cuesta $310 al mes en promedio» | sí | sí | no |
| `categorías-que-son-gastos` | «¿cuántas categorías de gasto tengo?» → «11 gastos anotados» | sí | no | no |
| `hoy-que-es-el-mes` | «¿cuánto llevo gastado en lo que va del día?» → lo del mes | sí | no | no |
| `alquiler-que-es-ingreso` | «¿a quién le pago el alquiler?» → «no tienes nada anotado… ningún ingreso lo nombra» | sí | no | no |
| `entró-que-es-this` | «how much has come in this month?» → «I have nothing recorded as "this"» | no | sí | no |
| `internet-que-es-deuda` | «¿desde cuándo tengo el internet?» → la antigüedad de las deudas | 2 de 3 | no | no |
| `remesa-al-revés` | «who sends me the most remittances?» → «Your biggest remittance **goes to** Cordelia» | sí | sí | sí |
| `desde-que-es-solo` | «¿cuánto gasté en café desde octubre?» → solo octubre | sí | sí | sí |
| `enero-pagado-que-no` | «¿ya pagué el alquiler de enero?» → «**Todavía no**», con enero pagado | 4 de 5 | 4 de 5 | sí |
| `día-sin-mes` | «¿qué día gasté más en diciembre?» → un día de agosto | sí | sí | sí |
| `31-de-abril` | «ese día no salió nada» de un día que no existe | sí | sí | sí |
| `solo-lo-primero` | «¿qué vence este mes?» → nombra un pago de dos | sí | sí | sí |
| `deuda-negada` | «add up what I owe» → «You don't have a debt like that» | no | sí | sí |

**De 20, mis piezas (`../dias/junto.ts`) tapan 7.** Los otros 13 son mi próxima veta.

`dos-medias` no dice cuál de las dos está bien: es una contradicción del motor consigo mismo. La ley 5 apoya dividir entre todos los meses del libro.

**Cómo leer las cuentas.** Elegí las preguntas sabiendo que fallaban: dicen que el defecto se repite, no cada cuánto le pasa a alguien. Una comprobación la arreglé después de ver respuestas: en inglés dejaba pasar «1 person owes you».
```
REPITE=1 $N especimenes.ts; JUNTO=1 REPITE=1 $N especimenes.ts; VER=1 $N especimenes.ts
```
