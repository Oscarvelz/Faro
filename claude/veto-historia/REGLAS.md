# Reglas · `veto-historia`: «¿ya pagué X?» y «retiro, ¿cuánto?»
Escritas antes de la pieza y de correr. Motor: 1.3.1071, la viva; al lado, 1.3.1060.

- **Por qué:** en `../conjunto2` la fila completa estropeó 12 respuestas buenas del motor, y 7 fueron de `historia`: contesta cuánto se gastó cuando se pregunta si algo ya está pagado, o cuánto hay en un bolsillo de ahorro.
- **La pieza** va justo donde está `historia`: mira solo lo que `historia` iba a tomar y lo que nadie toma. Si se pregunta si un pago fijo **del libro** ya salió este mes, le hace al motor «¿Ya pagué X?». Si se pregunta cuánto hay en retiro, emergencia o la meta, «¿Cuánto tengo en…?». En lo demás no toca nada.
- **La base** es la fila entera con `bocas2` detrás en español (`../espanol-2`), sin las retiradas.
- **Examen, por idioma:** 14 frases de pago y 8 de bolsillo, en dos libros (44 filas); 8 de gasto, en dos libros (16), que `historia` ya contesta y han de seguir igual; y 12 de fuera.
- **Verdad:** de las líneas del libro. **Juez:** 24 respuestas del piloto con mi clase a mano.
- **Declarado:** «¿pagué X en diciembre?» va a fuera: la pieza solo sabe de este mes.

## Puerta, en los dos idiomas
1. De las 44 de pago y bolsillo: al menos 30 bien, y al menos 10 más que la base.
2. Ningún falso suyo.
3. Las 16 de gasto salen igual que con la base, fila a fila.
4. No toma ninguna de las 12 de fuera.
5. En los exámenes viejos: menos del 2 % de las de fuera, y ninguna buena estropeada.

Una corrida por versión. Si no pasa, no se propone.
