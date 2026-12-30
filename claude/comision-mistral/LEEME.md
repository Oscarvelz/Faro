# El pedido 1 de Mistral: no alcanza para entrenar
Llegaron 5.440 frases, hechas con Vibe (Mistral Large 4). Las cuentas y el formato están bien. **Las frases, no:** salen de plantillas, no escritas una a una.

| Revisión (`revisa.py`) | Grok | Mistral |
|---|---|---|
| Moldes distintos | 69 % | 30 % |
| Empiezan con muletilla | 5 % | 70 % |
| Frases rotas | 0,2 % | 10,2 % |

Ejemplos: «cual fue mi ingreso de durante febrero», «is the the rent handled?». Y en `repetido` vienen pagos de cada mes, no cobros duplicados: eso enseñaría mal.

## Cuánto enseña
El mismo oído, entrenado de cuatro maneras. Aciertos en mis cinco exámenes gastados:

| Se entrena con | Español, de 646 | Inglés, de 639 | Se mete en lo de fuera |
|---|---|---|---|
| Solo mis frases | 463 | 418 | 6 de 744 y 1 de 747 |
| Más las de Mistral, tal cual | 475 | 431 | 11 y 2 |
| Más las de Mistral, limpias de repeticiones y frases rotas | 479 | 428 | 10 y 5 |
| Más las de Grok (`../oido-5`) | 487 | 451 | 7 y 2 |

Es una medida de taller, sobre exámenes ya usados para ajustar: vale para comparar, no como veredicto. En las 955 frases apartadas de Grok la distancia es mucho mayor, pero ahí el oído de Grok juega en casa. Las cuatro clases nuevas se dejaron fuera de esta prueba (480 frases). **No sellé ningún oído con esto.**

## Qué sigue
1. **Una prueba de 200 frases** con `PRUEBA.md`. Si pasa `revisa.py` y se leen bien, se pide el resto igual, por tandas.
2. **El pedido 2, en la casa:** `python3 -I revisa.py <archivo>` da solo números. Si dice que son plantillas, ese examen no vale y se pide de nuevo.

**Licencia.** Large 4 no es Apache 2.0, como pedía el encargo. Lo hecho con Vibe va por las condiciones de Mistral, y no encontré en ellas límite para el texto. No pude leerlas en la fuente.
