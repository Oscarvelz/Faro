# `conjunto6`: todo lo propuesto junto, con las llanas y dos arreglos

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa la puerta en los dos idiomas. Desde aquí, lo que propongo junto es `conjunto6/junto.ts`** (`junto10`, `Charla10`), en lugar de `../vuelta-5/junto.ts`.

| De 36 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 0 | 10 | 4 | 5 |
| Lo de antes (`vuelta-5`) | 13 | 2 | 16 | 1 |
| **`conjunto6`** | **31** | 1 | **32** | 1 |

- **Lo que tocan los cambios, bien: 35 de 35.** De las 88 preguntas que debían quedar como estaban, no cambió ninguna.
- Los dos falsos que quedan son del motor solo, donde ninguna pieza habla.

## Qué cambia
1. **Entra `../llanas-2`**: diez preguntas corrientes que nadie contestaba.
2. **Con el freno que le faltaba.** «¿Quién me ha mandado más?» ya no recibe a quién le mandas tú.
3. **El ingreso al mes sale por mes.** «Mi ingreso promedio mensual» recibía «Ganas unos C$553.91 por día»; ahora recibe el promedio del mes, con la misma cifra que iba entre paréntesis.

## En lo ya visto
| | antes | ahora |
|---|---|---|
| `ciego`, de 170: español · inglés | 117 · 111 | 142 · 131 |
| `llanas`, de 80 | 26 · 24 | 72 · 71 |
| `llanas-2`, de 80 | 25 · 18 | 48 · 47 |

**Estas cifras no valen como medida a ciegas:** las llanas nacieron de leer `ciego`.
- 14,104 filas: cambian 100. Once figuran como «bien → otra pregunta»: son de ingreso al mes, con la misma cifra; el juez de `promedio` pide «por día». En `ciego` pasa lo mismo con dos.
- 6,224 turnos de charla: no cambia nada.

## Lo que falla
- **El motor vuelve al revés las remesas recibidas**: «who sends me the most remittances?» recibe «Your biggest remittance goes to Cordelia». Pasa en 10 de las 32 preguntas de dinero que me mandan (una por `veto-remesas`, mía). La ley 23 lo prohíbe. Es la veta siguiente.
- «My average monthly pay» y «el promedio de mis entradas mensuales» reciben el promedio de **gasto**: es del motor.
- No entiende «destinatario» ni «recipient».

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: antes · ahora | 12 · 32 | 13 · 31 |
| Inglés: antes · ahora | 12 · 31 | 16 · 32 |
| Falsos en lo que cambia | 0 | 0 |
| Cambios que no debían darse: español · inglés | 0 · 1 | 0 · 0 |

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; FILAS=1 REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts; $N visto-ciego.ts
```
