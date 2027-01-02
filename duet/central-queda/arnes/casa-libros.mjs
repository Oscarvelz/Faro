// vuelca los libros de las familias de la casa
import { readdirSync, writeFileSync } from "node:fs";
const T=process.argv[2],O=process.argv[3]; let n=0,mal=[];
for(const f of readdirSync(T+"/regla50-familias").filter(f=>/^libro-.*\.mjs$/.test(f))){ try{ const m=await import("file://"+T+"/regla50-familias/"+f); if(!m.fixture||!m.TODAY){mal.push(f);continue;} writeFileSync(`${O}/casa-${f.slice(6,-4)}.json`,JSON.stringify({id:"casa-"+f.slice(6,-4),today:m.TODAY,state:m.fixture()})); n++;}catch(e){mal.push(f)} }
console.log(n,mal.length,mal.join(" "));
