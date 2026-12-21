# La pieza de los consejos · duet/consejos

El módulo de los cinco consejos deterministas del Asesor, construido contra su banco cerrado (`duet/consejos-banco`, v1.1) y contra su banco adverso sellado (`duet/consejos-banco-adverso`, SHA 53750530). Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️) cuando se cumplió el disparador que el comandante había nombrado: el paquete de integridad, el auditor de consistencia, vive en la app desde la 1.3.963. La pieza nace pensada para su asiento: terminado es cuando vive en la app, y su asiento es el parque de los consejos, donde el Constructor la integra con las demás piezas de esta línea.

## Qué trae

- `tipos.ts`: las formas de entrada y de salida, las de la especificación cerrada del banco.
- `consejos.ts`: el módulo: `evaluarConsejos(entrada)`, con las cinco cercas y el orden canónico.
- `casos-banco.ts`: copia palabra por palabra de los 21 casos del banco cerrado v1.1.
- `casos-adverso.ts`: copia palabra por palabra de los 10 casos del banco adverso sellado, con el nombre de la constante cambiado para convivir con el banco.
- `consejos.test.ts`: la batería: los 21 casos del banco y los 10 del adverso, exactos, con los invariantes de la pieza.
- `index.ts`: la entrada de la carpeta.

## Decisiones de esta mano

- **La lectura del cruce, la fallada.** El saldo ya negativo con compromisos trae el cruce en el primer compromiso y `yaNegativo` verdadero a la vez: la cláusula del cruce nulo lleva su condición escrita, sin compromisos, y con compromisos manda la definición general de la cerca. La lectura la falló el Juez · Círculo ❄️ y la firmó el comandante al sellar el banco adverso, y el módulo la trae construida así, medida por el caso adverso que la fija.
- **La ventana es deber del parque.** El consejo del saldo se llama «antes de fin de mes» solo si la liquidez se corrió con la ventana hasta el fin de mes del día de la pregunta, como la especificación cerrada declara. Esta pieza lee la ventana que recibe y no la juzga: correrla bien es del asiento.
- **Las fuentes, en su forma.** El lector de metas (duet/metas) y el lector de corte (duet/corte) producen las metas y las tarjetas que esta pieza consume; sus salidas traen los nombres de su propia especificación (`apartado`, `inicio`, `plazo` en las metas) y las vistas de esta pieza traen los del banco de consejos (`ahorrado`, `fechaInicio`, `fechaLimite`). La adaptación de nombres es del asiento que las junta, no de esta pieza: aquí la entrada es la forma declarada del banco, y la batería la fija.

## Lo que falta

- El asiento del parque: esta pieza decide disparos sobre salidas ya calculadas; juntarla con el presupuesto, la liquidez, el auditor que ya vive en la app y los dos lectores, y darle la voz del Asesor a cada consejo, es el trabajo del asiento de integración. Nada de eso se inventa en esta carpeta.
- Los textos de las faltas los pone esta pieza, como el banco manda; la redacción es de la casa y puede cambiar sin tocar una cifra.

## Pruebas

`consejos.test.ts`, 5 de 5 al momento de entregar con `node --test`: la batería del banco cerrado, los 21 casos exactos; la del banco adverso sellado, los 10 exactos; y los invariantes, los conteos que cuadran, el orden canónico y la pureza. Tipos en estricto sin errores.
