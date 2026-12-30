#!/bin/bash
# LA CORRIDA de un examen: bash corrida.sh examen/<examen>.jsonl <P>. Cuatro brazos, cada uno en su proceso. No pisa lo que ya hay.
cd "$(dirname "$0")"; export EX=$1; P=$2; H="node --import ../dos-oidos-2/hook.mjs --import ../dos-oidos-2/oidos.mjs --experimental-strip-types --no-warnings"
(LLANA=1 OIDO2=mudo OIDO3=mudo OIDO5=mudo FRENO=0 VIGIA=0 SAL=corrida/$P-mudos.jsonl $H corre.ts </dev/null) & (OIDO5=mudo SAL=corrida/$P-antes.jsonl $H corre.ts </dev/null) & (VIGIA=0 SAL=corrida/$P-callado.jsonl $H corre.ts </dev/null) & (SAL=corrida/$P-todo.jsonl $H corre.ts </dev/null) & wait
EX=$1 P=$P $H cuenta.ts | tee corrida/$P-veredicto.txt
