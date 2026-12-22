# El programa que viene sin saldo · duet/programa-sin-saldo

El último consejo del mapa sellado del universo restante, construido contra la salida del cálculo de proyección que certificó en la silla del Corredor. Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por el encargo del Juez · Círculo ❄️ con el disparador cumplido, el 2026-12-21. La forma de la entrada es la que el Constructor declaró (FORMA-CALCULO-PROGRAMA-SIN-SALDO): esta pieza no calcula nada, consume la vista del cálculo y sostiene sus abstenciones en esta orilla. Con esta pieza, el mapa del universo restante queda entero construido.

## Qué trae

- `ESPECIFICACION.md`: la entrada declarada desde la forma del cálculo, la cerca del consejo, las abstenciones sostenidas y las cercas generales.
- `tipos.ts`: la vista y las formas de salida.
- `programa.ts`: el módulo: `evaluarProgramasSinSaldo(vista)`.
- `banco.ts`: los 8 casos con la salida esperada fijada a mano.
- `voz.ts`: la voz: `fraseProgramaSinSaldo(consejo, idioma)`, con cada cifra y su moneda.
- `casos-voz.ts`: los 3 casos de la voz, uno por consejo distinto del banco.
- `programa.test.ts`: la batería del módulo y de la voz, con la cobertura de la voz contra el banco.
- `index.ts`: la entrada de la carpeta.

## Decisiones de esta mano

- **El veredicto no se remide.** Es del cálculo, programa a programa contra el libre de hoy; esta pieza lo sirve. La batería comprueba que cada consejo sale de un programa con veredicto `sin_saldo` y trae el libre de la vista tal cual.
- **Las abstenciones se sostienen con guardas, no con confianza.** Sin libre compuesto no se sirve ningún consejo aunque la vista trajera veredictos contra su forma, y el programa con falta de tasa no recibe consejo aunque trajera veredicto: la falta manda. La lista vacía sin faltas no produce ni consejo ni falta ni frase, porque la ausencia no se dice como «no hay programas».
- **La clase viaja como nombre del libro.** La frase la trae tal como el libro la nombra, en los dos idiomas, como viajan los nombres de cuenta: traducirla sería inventar su forma en la otra lengua.

## Lo que falta

- El asiento del parque que corre el cálculo certificado y junta esta vista con las demás en la misma pasada. Esta carpeta no sirve nada todavía: decide y dice cómo se dirá.

## Pruebas

`programa.test.ts`, 5 de 5 al momento de entregar con `node --test`: los 8 casos del banco exactos, la pureza de la pieza y el veredicto sin remedir, las 3 frases exactas en los dos idiomas, la cobertura entera de la voz contra el banco y las leyes de la casa en la voz. Tipos en estricto sin errores.
