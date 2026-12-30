#!/bin/bash
# PARA LA CASA:  bash examina.sh <archivo> <nombre>.  Corre un examen sellado con el oído de aquí y da solo números. Se corre una vez.
# El archivo: líneas «idioma | clase | frase» (como los pedidos; «fuera» para lo que no es del libro), o un examen .jsonl ya armado, con id, sec, lang, libro, clase, q y clave.
set -e; F=$(realpath "$1"); P=$2; cd "$(dirname "$0")"; [ -n "$P" ] || { echo "falta el nombre"; exit 2; }; [ -e "corrida/$P-todo.jsonl" ] && { echo "ya está corrido"; exit 1; }; mkdir -p corrida
H="node --import ../dos-oidos-2/hook.mjs --import ../dos-oidos-2/oidos.mjs --experimental-strip-types --no-warnings"
node -e 'const fs=require("fs"),n=(q)=>q.normalize("NFD").replace(/\p{Mn}/gu,"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim(),V=new Set(fs.readFileSync("material/ensena.jsonl","utf8").trim().split("\n").map((l)=>n(JSON.parse(l)[1]))),T=fs.readFileSync(process.argv[1],"utf8").trim().split(/\r?\n/),j=T[0][0]==="{",L=T.filter((l)=>j||/^(es|en) *\|[^|]+\|/.test(l)),O=L.filter((l)=>!V.has(n(j?JSON.parse(l).q:l.split("|").slice(2).join("|"))));fs.writeFileSync("examen/"+process.argv[2]+(j?".jsonl":".txt"),O.join("\n")+"\n");console.log(L.length,"frases; quitadas porque el oído ya las aprendió:",L.length-O.length)' "$F" "$P"
[ -e "examen/$P.txt" ] && DE=examen/$P.txt SAL=examen/$P.jsonl P=$P $H examen/armar.ts
bash corrida.sh "examen/$P.jsonl" "$P"
