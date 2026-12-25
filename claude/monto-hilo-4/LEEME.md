# `monto-hilo-4`: seguir la cuenta, con los números de un solo idioma

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa: 4 falsos por idioma y 2 de 24 de fuera por idioma.** El arreglo de «at once» sirvió —en el examen anterior los dos falsos pasan a bien— pero las frases nuevas sacaron otro defecto.

| Turnos que siguen | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Todo junto, sin seguir la cuenta | 0 de 48 | 2 | 0 de 48 | 4 |
| **Con `monto-hilo-4`** | **40** | **4** | **40** | **4** |
| En `../monto-hilo` · `-2` · `-3`, vistos | 50 · 42 · 50 | 0 | 50 · 42 · 48 | 0 |

**Los ocho falsos son uno solo:** «tres abrigos de C$420» → «¿y si le **bajo a dos**?» → «3 por C$**2** son C$6. Sí, puedes». Tomó «bajar a dos» por el precio, y el turno siguiente arrastró el error: cuatro falsos salen de dos lecturas.

**De fuera se mete en cuatro:** «¿y si **entran** 200?», «¿y el **banco me da** 10%?», «and on **January** 5?», «and 200 for **power** on the side?». Todas tienen una palabra que no conoce, y yo le dejaba pasar dos. Para los turnos de fuera, eso es adivinar.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Aciertos (es · en), de 48 | 37 · 36 | 40 · 40 |
| Falsos en lo que toca | 2 | 8 |
| Fuera | 2 · 2 | 2 · 2 |
| Turnos viejos que cambian | 8 | 8, los mismos |

Los falsos los temía en «la mitad» y en la propina: ahí no hubo ninguno.

## Lo que sigue: `../monto-hilo-5`
1. **Palabra desconocida solo antes del cambio** («híjole», «la verdad»), nunca después de «y si…». 
2. Un entero chico sin moneda no es precio si el de antes era diez veces mayor.

```
$N corre.ts; EX=primera $N corre.ts; EX=segunda $N corre.ts; EX=tercera $N corre.ts; CUENTA=1 $N corre.ts; VIEJAS=1 $N corre.ts; REPITE=1 $N corre.ts
```
