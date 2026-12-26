# `especimenes-8`: «¿puedo gastar X?» con algo más en la frase

Motor solo, **1.3.1079 y 1.3.1080**, ocho libros sintéticos (cuatro por idioma), hoy miércoles 17 de febrero de 2027. **No cura nada**: son especímenes para la casa. Ley 22: lo programado por salir este mes se resta siempre.

| Frase | español 1079 | **español 1080** | inglés 1079 | **inglés 1080** | con lo mío delante |
|---|---|---|---|---|---|
| ¿puedo gastar 90? | 4 falla | **4 bien** | 4 falla | **4 bien** | bien |
| … mañana | 4 falla | **4 bien** | 4 calla | 4 calla | bien |
| … el viernes | 4 calla | 4 calla | 4 falla | **4 bien** | bien |
| … después de pagar el alquiler | 4 bien | 4 bien | 4 bien | 4 bien | bien |
| **… el 22** | 4 calla | **4 falla** | 4 falla | 4 falla | bien |
| … el 26 | 4 calla | 3 bien, 1 falla | 4 falla | 4 falla | bien |
| … el 22 de febrero | 4 calla | 4 calla | 4 falla | 4 falla | bien |
| **… hoy** | 4 falla | **4 falla** | 4 falla | **4 falla** | bien |
| cuatro cojines de 90 | 4 falla | 4 falla | 4 falla | 4 falla | bien |
| … antes del 22 | 4 calla | 4 calla | 4 falla | 4 falla | **sin cubrir** |
| ¿cuánto puedo gastar hasta el 28? | 3 bien, 1 falla | igual | 4 falla | 4 falla | **sin cubrir** |
| … por persona | 4 falla | 4 falla | 4 calla | 4 calla | **sin cubrir** |
| … entre 90 y 120 | 4 falla | 4 falla | 4 falla | 4 falla | **sin cubrir** |

## Los que importan
1. **«¿Puedo gastar 90 el 22?», nuevo en la 1.3.1080:** «Sí. Después de ese gasto te quedan C$12,480 **del mes**»; quedan C$7,680. La cifra sale de restar solo lo que toca hasta el 22, y el alquiler, que sale el 24, desaparece. Antes preguntaba.
2. **«¿Puedo gastar 90 hoy?»** no se curó: «del mes te quedan C$13,200», sin restar lo programado. En la misma versión, sin «hoy», dice C$7,680.
3. **«Cuatro cojines de 90»** suma 4 y 90: «con el gasto de una vez (C$94)».
4. En inglés, un día («on the 22nd») se contesta como si se preguntara por lo gastado ese día: «nothing is recorded for that day».
5. «How much can I spend until the 28th?» da la cifra diaria buena ($106.16, que sale de $1,274) y la explica con otra: «what's left of your month ($2,019) spread over the 12 days».

El fallo en español de «hasta el 28» es discutible: es un mes en rojo, y dice que no hay margen, contando $131 y no $191.

```
[JUNTO=1] [VER=1] $N especimenes.ts
```
