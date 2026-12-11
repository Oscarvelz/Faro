import { test } from "node:test";
import { createInitial, makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";
function libro(){const l=createInitial("es","oscuro");l.settings.display="USD";
(l as never as {loans:unknown[]}).loans=[{id:"p1",lender:"Banco",who:"entity",kind:"plain",amountMinor:50000,currency:"USD",aprBps:0,takenOn:"2026-12-05",book:"fixed",note:""}];
const mes=(k:string)=>(l.months[k]??(l.months[k]={lines:[]} as never)) as {lines:unknown[]};
const sav=l.structure.categories.find(c=>c.role==="savings")?.id||"ahorros";
mes("2026-11").lines.push({id:"s11",monthKey:"2026-11",concept:"Salario",kind:"income-fixed",categoryId:"salario",amountMinor:150000,currency:"USD",bookedOn:"2026-11-05",active:true},{id:"a11",monthKey:"2026-11",concept:"Ahorro",kind:"expense-fixed",categoryId:sav,subId:"f-ahorro.general",amountMinor:10000,currency:"USD",bookedOn:"2026-11-10",active:true},{id:"u11",monthKey:"2026-11",concept:"Supermercado",kind:"expense-variable",categoryId:"alimentos",amountMinor:20000,currency:"USD",bookedOn:"2026-11-08",active:true});
mes("2026-12").lines.push({id:"s12",monthKey:"2026-12",concept:"Salario",kind:"income-fixed",categoryId:"salario",amountMinor:150000,currency:"USD",bookedOn:"2026-12-05",active:true},{id:"a12",monthKey:"2026-12",concept:"Ahorro",kind:"expense-fixed",categoryId:sav,subId:"f-ahorro.general",amountMinor:15000,currency:"USD",bookedOn:"2026-12-06",active:true},{id:"u12",monthKey:"2026-12",concept:"Supermercado",kind:"expense-variable",categoryId:"alimentos",amountMinor:30000,currency:"USD",bookedOn:"2026-12-08",active:true});
return l;}
function ask(raw:string,prev?:unknown){const ledger=libro();return answerBankQuestion(ledger,"2026-12","es",makeNamer(ledger.structure,"es"),raw,{ledger,lang:"es",today:"2026-12-10",display:"USD",makeId:()=>"q1",now:"2026-12-10T12:00:00.000Z"} as never,"2026-12-10",prev as never);}
import assert from "node:assert/strict";
const v=(r:ReturnType<typeof ask>)=>("verdict" in r?r.verdict:"");
test("861 · las tres torcidas",()=>{
 assert.ok(v(ask("¿Cuánto voy a gastar el fin de semana que viene?")).includes("fin de semana que viene"));
 assert.ok(!v(ask("¿Cuánto voy a gastar el fin de semana que viene?")).includes("mes que viene gastarías"));
 assert.ok(v(ask("¿Cuál es la cuota mensual de mi préstamo?")).includes("La cuota no vive"));
 assert.ok(v(ask("¿Cuánto aparté este mes contra el pasado?")).includes("$50 más"));
 assert.ok(v(ask("¿Cuánto me queda el mes pasado?")).includes("$1,200"));
 assert.ok(v(ask("¿Cuál fue mi segundo gasto más grande este mes?")).includes("no hay un segundo"));
});
import { answerFollowUp } from "./ask2.ts";
test("cadenas",()=>{
 const ledger=libro(); const names=makeNamer(ledger.structure,"es");
 const ctx={ledger,lang:"es",today:"2026-12-10",display:"USD",makeId:()=>"q1",now:"2026-12-10T12:00:00.000Z"} as never;
 const turno=(st:{frame:unknown;convo:unknown},raw:string)=>{
  const fu=(answerFollowUp as never as (...a:unknown[])=>{kind:string;verdict?:string;frame?:unknown;convo?:unknown}|null)(ledger,"2026-12","es",names,raw,ctx,"2026-12-10",st.frame,"completo");
  const r=fu ?? (answerBankQuestion as never as (...a:unknown[])=>{kind:string;verdict?:string;frame?:unknown;convo?:unknown})(ledger,"2026-12","es",names,raw,ctx,"2026-12-10",undefined,"completo",undefined,st.convo,st.frame);
  if(r.kind==="answer"){st.frame=r.frame??null; st.convo=r.convo??st.convo;}
  return r;};
 const pares:[string,string][]=[
  ["¿Cuánto me queda este mes?","¿Y el mes pasado?"],
  ["¿En qué gasté más este mes?","¿Y el segundo?"],
  ["Dame el resumen del mes","¿Y el mes pasado?"],
  ["¿Cuánto gasté este mes?","¿Por qué tanto?"],
  ["¿Cuánto gasté este mes?","¿Y en noviembre?"],
  ["¿Cuántas veces fui al supermercado?","¿Y el mes pasado?"],
  ["¿Cuánto gasté en alimentos?","¿Y sin el supermercado?"],
  ["¿Cómo voy este mes?","¿Y el pasado?"],
 ];
 for(const [a,b] of pares){const st={frame:null,convo:null}; const r1=turno(st,a); const r2=turno(st,b);
  assert.equal(r2.kind,"answer",a+" | "+b); assert.ok(!(r2.verdict||"").includes("no logro aplicarlo"),a+" | "+b+": "+(r2.verdict||""));}
});
