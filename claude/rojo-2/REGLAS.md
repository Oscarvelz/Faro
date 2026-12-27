# Reglas · `rojo-2`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**De dónde sale:** el cruce de todos los exámenes. De 493 preguntas viejas con «rojo», hoy se contestan bien 51, se callan 278 (muchas, porque deben) y **161 se contestan mal:** «una chaqueta de 900, ¿me deja en rojo?» → «sí, con lo programado terminas en negativo», sin contar la chaqueta. `../rojo` solo entiende frases contadas, y `../huecos-7` entendía casi todo pero no pasó: aceptaba cualquier palabra como cosa, y ahí cabían «la renta de 900» y «a 900 advance».

1. **Qué se contesta:** una compra propia, de una vez, de este mes, con una sola cifra, y si con ella se cae en rojo. Se pregunta al motor como en `../rojo`: cuánto quedaría a fin de mes, con lo programado dicho (ley 22). La respuesta no empieza por sí ni por no.
2. **Leer la idea** es lo de `../huecos-6`, con sus frenos: otra persona, cuotas, el mes que viene, lo ya comprado, vender, cobrar, ahorrar.
3. **Todas las palabras tienen que ser conocidas,** como en `../huecos-7`, y **lo que se compra tiene que ser algo que se compra:** está en la lista de cosas de `palabras.ts`. Una cosa que no está en la lista vale solo si la frase dice «comprar» o «buy» y va detrás de su artículo.
4. **Vetado siempre,** diga lo que diga el resto: renta, recibos, seguros, suscripciones, impuestos, deudas, adelantos, premios, trabajos, ahorros, y «¿quién?». La renta puede estar ya en lo programado y se restaría dos veces.
5. «Sobregirado», «bajo cero», «overdrawn», «sin caer en rojo» y «pero no sé si quedo en rojo» se cambian por la manera llana antes de leer.
6. Con dos cifras, con una cantidad («dos sillas de 90») o con «cada uno», calla.
7. No se toca lo que hoy ya se contesta contando la compra.

**De qué se construye:** de las frases ya gastadas de `../huecos` … `../huecos-7`. **Ninguna sirve para juzgar esta pieza.** Las palabras de `palabras.ts` se sellan con estas reglas, antes que el examen.

**Examen,** frases mías después de este sello: 40 con clave y 50 de fuera por idioma, con los libros N1a–N4a y S1a–S4a de `../nada`.

**Puerta, por idioma:** al menos 28 de 40 y más que `../a-ese-dia`; 0 falsos donde habla; de fuera, cambia 1 de 50 como mucho; ninguna fila guardada a peor; 0 turnos a peor; el cruce no pierde ninguna y no pone falsos nuevos.
