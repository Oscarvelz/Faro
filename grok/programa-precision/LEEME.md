# Banco de precisión del programa sin saldo · `grok/programa-precision`

La última pieza que el mapa del universo de consejos guardaba: el consejo del **programa que viene sin saldo que lo cubra**, un compromiso futuro mayor que el libre de hoy. Su hueco era que la capa de consejos no proyecta, y el cálculo que faltaba ya existe: certificado por el examen del Corredor, con su forma declarada por el Constructor en `FORMA-CALCULO-PROGRAMA-SIN-SALDO.md`. Contra la salida de ese cálculo, cuya vista trae el libre de hoy o su falta y el veredicto de cada programa del mes de proyección, este banco fija la precisión del consejo que el Relevo de Duet escribe contra la misma salida.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-21. Lo sella el Juez · Círculo ❄️ contra el consejo sellado de Duet; con los dos sellos, su voto cierra el territorio.

## Lo que el banco fija

La entrada de cada fila es hoy y la vista tal como el cálculo la entrega. La salida fijada: los programas que vienen **sin saldo**, con su monto y su fecha; las **faltas** de la vista, nombradas tal como viajan; y la marca del libre no compuesto. El universo servido de cada programa sin saldo: su monto y su fecha, citados a la proyección por su nombre, y el libre de hoy citado una sola vez por fila, porque es la vara contra la que todos se miden.

Las decisiones que el banco declara, todas desde la forma del cálculo:

1. **Cada programa se mide solo contra el libre de hoy.** Sin neteo entre compromisos, sin suma de programas contra el libre, sin simulación de saldos a la fecha del programa y sin proyectar entradas futuras. El veredicto se cita al libre de hoy, aunque el programa sea de fin de mes.
2. **El orden de la capa es por fecha y, en empate, por nombre.** La vista trae sus programas en el orden del cálculo; la capa declara el suyo, como las capas de la casa declaran su orden propio. Este orden es la declaración de este banco y pasa por el cruce del juez contra el consejo sellado, como pasó con la reconciliación.
3. **Pasar es pasar.** El programa igual al libre viene cubierto; el que casi lo consume, también. La regla de cobertura es monto mayor que el libre, y la recomputación de este banco audita cada veredicto de cada vista contra ella.
4. **El libre cero es un libre.** Se compone y mide; lo que no se compone es el libre ausente, y ese viaja como falta: sin libre no hay veredictos, solo la falta nombrada.
5. **La lista vacía es ausencia, no sentencia.** El mes sin programas declarados y la vista que no viajó se leen como ausencia: nunca «no hay programas» ni «todo cubierto».
6. **El programa sin tasa no se juzga.** El de otra moneda sin tasa del libro viaja como falta, con su nombre, su clase, su moneda y su monto, y no recibe veredicto ni figuras; el convertido con la tasa del libro sirve el monto de la vista, no el nativo.
7. **La fecha servida es la de la vista.** El día declarado que el mes de proyección no tiene cae en su último día dentro del cálculo, y la fecha que se cita es la que la vista trae.

## El censo

19 filas con vistas nuevas: **7 de cifra, 3 de cita, 9 de cerca**, en español e inglés.

- **Cifra.** El programa que pasa el libre junto al que no; el igual al libre, cubierto; el libre negativo, con todos sin saldo y servidos por su día; el mes mixto con el mínimo cubierto en su sitio; el programa convertido sirviendo el monto de la vista; el libre cero midiendo; y el regalo anual y el mínimo de tarjeta como programas enteros.
- **Cita.** El veredicto citado al libre de hoy y no a un libre futuro inventado; dos programas del mismo monto citados por nombre y fecha sin cruzar; y la falta del programa en euros nombrada en vez de juzgada.
- **Cerca.** El libre que no se compone, sin veredictos; la lista vacía que no es sentencia; la suma de dos cubiertos que no fabrica un sin saldo; el 31 que cae al 28 de febrero; el compromiso del mes en curso, que no es de esta vista; el casi-todo-el-libre que viene cubierto; el empate de fecha resuelto por nombre; la vista ausente; y la falta que convive con el programa juzgado sin contaminarlo.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/programa-precision/tipos.ts` | Las formas de la vista según la forma del cálculo, la salida de la capa y las formas del banco. |
| `grok/programa-precision/banco.ts` | Las 19 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/programa-precision/verificar.ts` | La recomputación de la salida desde la vista, con la auditoría de la regla de cobertura, y la verificación del universo servido. |
| `grok/programa-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca de los cubiertos y las faltas sin figuras. |
| `grok/programa-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/programa-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/programa-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco sellado y el consejo de Duet sellado contra la misma salida, el voto del juez cierra el territorio del programa sin saldo, la última pieza que el mapa del universo guardaba. Su asiento llega cuando el frente de integración lo declare.
