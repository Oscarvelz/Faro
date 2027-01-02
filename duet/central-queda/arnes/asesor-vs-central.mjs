import { readFileSync, readdirSync, writeFileSync } from "node:fs"; import { makeNamer } from "./src/lib/faro/defaults.ts"; import { answerBankQuestion } from "./src/lib/faro/ask2.ts";
const o={};for(const f of readdirSync("/home/user/cen/est")){const {id,today,state:L}=JSON.parse(readFileSync("/home/user/cen/est/"+f,"utf8"));const k=today.slice(0,7);if(!L.months[k])continue;const g=(q)=>answerBankQuestion(L,k,"es",makeNamer(L.structure,"es"),q,{ledger:L,lang:"es",today,display:L.settings.display,makeId:()=>"q",now:today+"T12:00:00.000Z"},today);
const a=g("¿cuánto me queda este mes?"),h=g("¿me alcanza para gastar 5 más?");o[id]={q:a.pieces?.at(-1)?.minor,v:a.verdict,h:h.verdict};}
writeFileSync(process.argv[2],JSON.stringify(o));
