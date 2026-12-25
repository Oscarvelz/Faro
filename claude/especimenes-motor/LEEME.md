# `especimenes-motor`: defectos del motor solo, medidos

Motor de main **1.3.1060**, sin ninguna pieza mía delante. Ocho libros sintéticos, cuatro por idioma, con pagos programados y sin cuentas declaradas. **No curo nada:** son para los frentes del motor de la casa.

| Espécimen | Qué rompe | español | inglés |
|---|---|---|---|
| `el-si-que-esconde` | Ley 22: dice que sí a un gasto que no cabe cuando salga lo programado | 12 de 12 | 9 de 9 |
| `no-resta-lo-programado` | Ley 22: «¿puedo gastar X?» no resta ni nombra lo programado | 48 de 48 | 36 de 48 |
| `cierra-sin-contar-el-gasto` | «Si gasto X, ¿quedo en rojo?» da el cierre sin X | 16 de 16 | 16 de 16 |
| `cierra-sin-devolver-el-pago` | «…si no pago X» da el cierre con X todavía restado | 9 de 9 | 9 de 9 |
| `libre-sin-lo-que-hay` | Ley 13: dice «no hay dinero libre» y pone en negativo lo programado | 4 de 4 | 3 de 4 |
| `gusto-que-no-alcanza` | La misma cuenta, en «¿me puedo dar un gusto?» | 8 de 8 | 6 de 8 |
| `cero-que-cubre` | «Con lo guardado, $0, sí se cubre» | 4 de 4 | 4 de 4 |
| `suma-el-un` | «Un gasto de $105» se calcula con $106 | 18 de 24 | no pasa |
| `ahorro-que-cuesta-cero` | «¿Cuánto gasto en ahorro al mes?» → «costo medido $0.00» | 4 de 4 | no probado |
| `pago-mensual-repartido` | Un pago mensual de C$640 rinde «C$42.67 al mes» si se deja | 13 de 13 | 13 de 13 |

**El último es dudoso.** Mis libros anotan cada pago programado en un solo mes, octubre, y el motor reparte ese único pago entre los quince. Con la ley 5 en la mano, puede ser lo correcto para un gasto que solo ocurrió una vez. Lo raro es que el pago está marcado como mensual.

**Las preguntas las elegí yo sabiendo que fallaban.** Las cuentas dicen que el defecto se repite en todos los libros, no con qué frecuencia le pasa a una persona.

**La limpieza que parte los decimales no es del motor:** es mía, está en `../taller/comun.ts`, y convierte «$300.00» en «$300 00». `ley-uno` y `rojo` la esquivan. Revisé las piezas entregadas con `../repaso-jueces/decimales.ts`: ninguna pierde los centavos. Donde la cifra cambia es porque suma dos, y suma bien.

```
REPITE=1 $R especimenes.ts   # repite y compara con salida.txt
VER=1 $R especimenes.ts      # cada respuesta
```
