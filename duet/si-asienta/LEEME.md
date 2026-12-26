# El «sí» que no escribía · rama duet/si-asienta-v1

**Veredicto:** el fallo seguía en la 1.3.1083 (fuente bd989b2, main 99f61db8). Sobre las 3,160 órdenes del libro ×10, 304 caen en la confirmación de la libreta y en **304 de 304** el «sí» responde «asentado» sin escribir el libro (0 filas nuevas). En libros de córdobas el eco dice «$»: 220 de esas 304.
Hallazgo nuevo: con la tarjeta del relato en pantalla, un «sí» **escrito** apaga la tarjeta y cae en el acuse; no se asienta nada. Afecta toda orden que muestra tarjeta con borradores: 1,790 de 3,160 (1,464 tarjeta directa + 326 tarjeta desnuda).

## Causa
1. «pagué la luz, 650» trae un borrador de la puerta desnuda (con la moneda correcta). La caja lo guarda y deja responder a la cascada primero (cura V2). La cascada responde con el «¿Lo asiento?» de la libreta, que no escribe el libro (libreta.ts, cabecera). El borrador nunca se muestra.
2. En `ask()`, `setRelato(null)` corre antes que la cascada: el «sí» escrito borra la tarjeta viva y `acuseSolo("sí")` lo despacha.

## La cura (ley 17: un «sí» escrito asienta igual que el toque cuando hay confirmación pendiente; sin nada pendiente, nada)
- `src/lib/faro/si-escrito.ts` (nuevo): dos decisiones puras.
- `src/components/faro/ask-box.tsx`: (a) con tarjeta de borradores viva, el «sí» escrito llama a `confirmRelato()`, la misma costura del toque; (b) si la cascada solo trae la confirmación de la libreta para el mismo dictado y hay borrador desnudo guardado, se presenta la tarjeta; el acto entra en la sesión con `registrarActoDeTarjeta`, como toda tarjeta.
- Prueba: `src/lib/faro/si-escrito.test.ts`, 7/7, libro de prueba de la casa en dólares y en córdobas; la fila se escribe por `settleRelatoDrafts` y lleva la moneda del libro.

## Conteo con la cura (sonda `contar.ts`, mismas 3,160 órdenes)
- 147 de 304 pasan a tarjeta; en 147 el «sí» escribe 1 fila; 147 de 147 en la moneda del libro.
- 157 de 304 siguen diciendo «asentado» sin escribir: 137 sin borrador ni pregunta del relato, 20 con pregunta desnuda del relato guardada («me depositaron 3000»). Hueco de ley, abajo.
- Sin nada pendiente, «sí» → acuse, 0 filas (base y cura).

## Lo que la cura deja ver y que no es suyo
- 53 de los 147 (forma O22, «mi roommate me pagó su mitad de la renta, 800») traen borrador de **ingreso** en Renta. El fallo 10 dice que eso nunca es ingreso. Antes nada se escribía; con la cura, la tarjeta lo muestra y el «sí» o el toque lo asentarían como ingreso.
- 4 de los 147 («recibí la remesa, 2500») traen ingreso con subcategoría de envíos.

## Huecos de ley abiertos (no rellenados)
- H1. ¿Qué responde el «sí» a la confirmación de la libreta cuando no hay borrador que asentar (157 filas)? Hoy dice «asentado» y no escribe.
- H2. Moneda del eco de la libreta sin marca de moneda: hoy USD salvo «pesos». ¿Moneda del libro?
- H3. ¿El «sí» escrito confirma también la tarjeta del programa y la de la orden? La cura solo toca la del relato.
- H4. ¿Las formas de devolución (O22) entran en la cura o quedan fuera hasta curar su borrador?

## Suites
Las 37 pruebas que leen ask-box.tsx más libreta, sucesor2 y sucesor3: 420 pruebas, 418 pasan, 2 fallan (modos-ola12, modos-ola19), el mismo conjunto en base y en cura. Sin node_modules (no instalé dependencias). La suite completa no la corrí.

## Lo que NO verifiqué
- La app publicada en pantalla: no la abrí. Todo es código y sonda en Node que copia la ruta de `ask()`.
- La mente ONNX del oído no corre aquí.
- El constructor no certifica su obra: la casa verifica.

## Volver a correr
Desde la raíz de la fuente, con `cabeza-*/pesos.json` de main en una carpeta:
`node --import ./tools/ts-hook.mjs --experimental-strip-types duet/si-asienta/contar.ts <carpeta-pesos>/ salida.json`
`node --import ./tools/ts-hook.mjs --experimental-strip-types --test src/lib/faro/si-escrito.test.ts`
Libros y turnos: sintéticos, del libro ×10 (rama duet/asesor-libro-cortas-x10-v1).
