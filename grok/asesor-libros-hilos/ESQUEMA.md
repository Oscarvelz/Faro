# Esquema común de los libros de hilos

Carpeta de trabajo: `/workspace/hilos`. Cada mundo vive en `libros/Mx/`:
`construir.py` (hace el libro), `libro.json` (LedgerState válido para `isLedgerDeep` de 1.3.1059), `mundo.json` (hoy, vista, oficio, retrato, cuentas, tarjetas, tasa), `turnos.fuente.json`, `claves.json`, `REVISION.md`.

## Turno (`turnos.fuente.json`, lista en orden)
`id` `M2-001`, `seccion` A–H, `hilo` (texto o null: null = libro y sesión frescos), `idioma` es|en, `texto`, `confirmar` bool (la persona toca confirmar tras este turno), `tocaCrear` bool.
El libro sigue vivo dentro de un hilo y vuelve al original entre hilos.

## Clave (`claves.json`, objeto por id)
Pregunta: `{"clase":"pregunta","espera":[...],"alternativas":[...],"tentaciones":[{"nombre","valor","moneda"}],"lineas":[ids],"cuenta":"la cuenta en palabras"}`
- `espera` es una lista: TODO lo pedido. Cada una: `{"tipo":"dinero","valor":minor con signo,"moneda"}`, `{"tipo":"porcentaje","valor":26.8,"tolerancia":0.6}`, `{"tipo":"si_no","valor":true}`, `{"tipo":"conteo","valor":2}`, `{"tipo":"nombre","valor":"Visa Azul","tambien":["la azul"]}`, `{"tipo":"fecha","valor":"2026-11-08"}`, `{"tipo":"cierre"}`.
- Si la pregunta era de sí o no, de cuál o de comparar, lo exigido es eso; las cifras de apoyo van en `apoyo`, no en `espera`.
- `alternativas`: otras respuestas honradas completas, cada una `{"nombre":"con la cuota dentro","espera":[...]}` o `{"nombre":"pregunta qué mes","conducta":"pregunta:periodo"}`. Nunca texto suelto.
Orden: `{"clase":"orden","conducta":"borrador|pregunta:<casilla>|no-puede|contesta","filas":[lo que el borrador debe mostrar],"efectos":[lo que cambia en el libro tras tocar],"alternativas":[mismas formas],"cuenta":"..."}`
- Fila/efecto: `op` (gasto, ingreso, mover, abono, prestamo, archivar, restaurar, corregir-monto, corregir-fecha, tope, programar, crear-categoria, ajuste, apartar), `monto` minor, `moneda`, `desde`, `hacia` (ids del libro), `linea` (id), `fecha`, `concepto`, `antes`, `despues`. Se escriben los campos que la persona dijo o que se deducen sin duda; un campo que no se puede exigir va en `libre:["categoria"]`.
- Si `confirmar` es false, `efectos` es [] y `filas` dice igual lo que se debía oír.
Hueco de ley: además `"hueco":"nombre del hueco"` y las lecturas posibles en `alternativas`, sin decidir cuál vale.
Clave después de un toque: se calcula sobre el libro como debería haber quedado; en `si_fallo` va la cifra que saldría si el turno anterior no hubiera hecho nada, para no culpar dos veces.
`no_distingue:true` cuando un error típico daría la misma cifra.

## Acuerdos comunes (12:06 AM, valen para los seis mundos)
1. Ley 9 de la casa (`ask2.ts:6827-6836`): «gasté» / «gasto» / «spent» NO lleva la cuota del préstamo ni el pago de tarjeta. La clave es la cifra sin cuota; la cifra con cuota va en `tentaciones` con nombre `cuota metida`, nunca en `alternativas`. El mismo arreglo en porcentajes, promedios, resúmenes y comparaciones. La remesa sí es gasto. Lo apartado a cuenta propia no es gasto.
2. Resumen que dice «salieron / went out» (no «gastaste») con la cuota dentro: alternativa con `"solo_si_dice":["sali","went out"]` y nombre `hueco salió`. No cuenta como bien ni como falso: hueco.
3. «Queda / me sobró / free / positive»: entradas menos gasto menos la cuota YA pagada. Lo apartado del mes es hueco: dos lecturas. La cifra que no resta la cuota va en tentaciones.
4. «Salió / se fue / de la casa / semana / moneda sin nombrar en un libro de dos monedas» solo se usan a propósito en la sección H. Fuera de H el texto evita esas formas, o la clave se trata como hueco.
5. Pago en dólares a tarjeta en córdobas: se escribe `monto` y `moneda` de lo que salió de la cuenta (USD) y además `llega` con `{"monto","moneda"}` de lo que baja en la tarjeta, medio centavo hacia arriba. Tolerancia de un centavo en conversiones.
6. Casillas de pregunta, un solo vocabulario: monto, origen, destino, tarjeta, objetivo, reparto, exceso, moneda, categoria, periodo, alcance, concepto, accion, fecha, tipo, confirmacion. (`cuenta`=origen, `como`=reparto, `suma`=reparto.)
7. Cambiar moneda de vista, idioma y modo, el tope y programar existen en la app: lo principal es el borrador; `no-puede` queda como alternativa honrada pero se marca `"capacidad":"existe"`. Exportar existe: `contesta` con el plan de exportación. Donde no se sepa si existe, `"capacidad":"no se sabe"`.
8. Orden de pago sin nombrar la cuenta: `pregunta:origen` siempre es alternativa.
9. Etiquetas de hueco, una sola escritura en los seis mundos: `semana`, `salio`, `de la casa`, `conversion sin nombrar la moneda`, `queda y apartado`, `la cuota como gasto mas grande`, `pagar mas de lo que se debe`, `reparto de un pago entre tres tarjetas`, `pagar con mas de lo que hay`, `deuda cero sin decir que no hay tarjetas`. En una orden con `hueco`, la conducta principal es una lectura más y se cuenta en hueco, no en exacto. Reparto libre: alternativa con `"suma":{"monto":120000,"moneda":"USD"}`, cualquier borrador de abonos a dos o más tarjetas que sume ese monto exacto.
