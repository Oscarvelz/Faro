import { writeFileSync } from "node:fs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import * as A from "./libro-canon-a.mjs";
const KEY="2026-10", TODAY="2026-10-22";
function libro(lineas, loans=[]) { const s=createInitial("es","oscuro"); s.settings.display="USD";
 s.months[KEY]={key:KEY,lines:lineas.map(([id,kind,amt,cat])=>({id,monthKey:KEY,kind,categoryId:cat,concept:id,amountMinor:amt,currency:"USD",bookedOn:"2026-10-05",active:true,note:"",subId:cat==="f-ahorro"?"ahorro-general":undefined}))};
 s.loans=loans; return s; }
const loan=(id,l,amt,apr)=>({id,lender:l,who:"entity",kind:"plain",amountMinor:amt,currency:"USD",aprBps:apr,takenOn:"2026-06-01",book:"fixed",note:""});
const clone=()=>{const s=JSON.parse(JSON.stringify(A.fixture()));
 // presupuesto real: tope en alimentos, para que la reserva exista
 const cats=s.structure?.categories??s.structure?.cats??[];
 for(const c of cats) if(c.id==="f-alimentos"){c.capMinor=45000;c.capCurrency="USD";}
 return s;};
const sinTope=(s)=>{for(const c of s.structure.categories) delete c.capMinor; return s;};
const sinTarjeta=(s)=>{ if(s.cards) s.cards=[]; if(s.imports?.cards) s.imports.cards=[]; for(const k of Object.keys(s)) if(Array.isArray(s[k])) s[k]=s[k].filter(x=>x?.id!=="visa"); return s; };
const lines=(s)=>s.months[KEY].lines;
const EST={
 A:()=>clone(),
 B:()=>{const s=clone(); lines(s).push({id:"golpe",seriesId:"golpe",monthKey:KEY,kind:"expense-variable",categoryId:"f-transporte",concept:"Arreglo",amountMinor:90000,currency:"USD",bookedOn:"2026-10-02",active:true,note:"",subId:"",recurring:false}); return s;},
 C:()=>{const s=clone(); s.loans.push(loan("l9","Banco Grande",600000,2400)); return s;},
 D:()=>{const s=clone(); s.months={[KEY]:{key:KEY,lines:lines(s).filter(l=>l.kind.startsWith("income"))}}; s.loans=[]; return sinTope(sinTarjeta(s));},
 E:()=>{const s=clone(); s.months={[KEY]:{key:KEY,lines:[]}}; s.loans=[]; return sinTope(sinTarjeta(s));},
 F:()=>{const s=clone(); s.loans=[]; for(const l of lines(s)) if(l.kind.startsWith("income")) l.amountMinor=520000; return s;},
 G:()=>{const s=clone(); s.months[KEY].lines=lines(s).filter(l=>!l.kind.startsWith("income")); return s;},
};
const T=[];
const add=(eje,ests,qs)=>qs.forEach((q,i)=>T.push({eje,estado:ests[i%ests.length],q}));
for (const est of ["B","C","D","E","F","G","A"]) for (const q of ["estoy jodido?","dame un plan","que deuda ataco primero","se me jodio el carro, 600, de donde lo saco?","cuanto me queda","gano bien?","am i broke","tengo buen dinero?"]) T.push({eje:est==="A"?"0-control":"1-estados",estado:est,q});
add("2-inversa",["B","C","F"],["cuanto tendria que apartar para salir de deudas en un ano?","cuando me puedo comprar un carro si sigo asi?","que recorto para juntar 2000 en seis meses?","me alcanza para retirarme algun dia?","cuanto al mes para tener 5000 en un ano","en cuanto tiempo salgo de esta deuda si aparto 200","how much a month to be debt free in a year","cuanto deberia ahorrar para diciembre","si sigo asi donde estoy en un ano","cuando tendre el colchon de tres meses","cuanto tiempo para juntar la entrada de una casa","a este ritmo cuando respiro"]);
add("3-ingreso",["B","C","F"],["cuanto tengo que ganar para estar bien?","me conviene agarrar otro turno o recortar?","si me suben 200, a donde van?","puedo dejar el segundo trabajo?","cuanto mas necesito ganar al mes","vale la pena el overtime","how much more do i need to make","si gano 500 mas que cambia","mi sueldo alcanza o no","con cuanto viviria tranquilo"]);
add("4-flujo",["B","G","C"],["hoy es 3 y me pagan el 15, de verdad estoy en negativo?","unos meses gano 1800 y otros 2600, con cuanto cuento?","ya entro un cheque y falta el otro, cuanto puedo gastar hoy?","is this leftover for the whole month or until friday?","me pagan quincenal, esto es del mes o de la quincena?","todavia no me han pagado, por que estoy en negativo?","el cheque viene el viernes, aguanto?","gano por comisiones, como planeo?","fin de mes siempre llego corto, por que?","cuanto puedo gastar por dia hasta el cheque"]);
add("5-alcance",["B","C","F","A"],["cuanto me queda esta semana?","y en efectivo?","cuanto queda en la cuenta, sin contar la tarjeta?","eso cuanto es en cordobas?","cuanto me queda si no toco los presupuestos?","lo libre de hoy nomas","how much is left this week","cuanto me queda del sueldo","sin contar ahorros cuanto queda","la queda es del mes o de siempre?"]);
add("8-restricciones",["B","C"],["sin tocar el ahorro, que hago?","a mi mama no le dejo de mandar, recorta de otro lado","el carro no se toca, es para trabajar","prefiero pagar mas interes y dormir tranquilo, cual ruta es esa?","sin dejar el gym, donde recorto?","no quiero tocar la tarjeta, que mas?","keep my savings untouched, what do i do","todo menos vender el carro"]);
add("9-irregulares",["B","C","F"],["viene navidad, como me preparo sin tarjeta?","en marzo toca el seguro de seis meses, cuanto aparto desde hoy?","la escuela empieza en agosto, eso cambia mi plan?","tengo tres cumpleanos seguidos, me alcanza?","en diciembre gasto el doble, que hago desde hoy?","viene la renta y el seguro juntos","christmas is coming, how do i prepare","cada seis meses me rompe el seguro"]);
add("11-grandes",["B","C","F"],["esto me dana el credito?","como subo mi credito","pagar el minimo dana el credito?","que tan mal esta mi credito","mando hoy o espero que suba el dolar?","cuanto son 300 en cordobas para mi mama","me conviene mandar en dolares o cordobas","cuando mando la remesa","necesito seguro de vida?","cuanto deberia pagar de seguro","el seguro del carro es mucho?","nos alcanza si mi esposa deja de trabajar?","me conviene mudarme si la renta baja 300?","podemos tener un hijo con esto?","me despidieron ayer, que hago?","el 0% de la tarjeta se acaba en febrero"]);
for(const m of ["esencial","ritmo","completo"]) T.push({eje:"12-modos",estado:"C",q:"dame un plan",modo:m});
const CASOS=[
 ["6-sucio","B",null,"no anoto nada desde hace dos semanas, todavia te creo?"],["6-sucio","B",null,"faltan los gastos en efectivo, igual me das el plan?"],
 ["6-sucio","C","que deuda ataco primero","no, la tarjeta ya no son 200, son 450. ahora que?"],["6-sucio","C","dame un plan","ese ingreso ya no existe, hazlo sin eso"],
 ["6-sucio","B",null,"mi libro esta viejo, que hago?"],["6-sucio","C",null,"se me olvido anotar medio mes"],
 ["6-sucio","B","cuanto me queda","eso no puede ser, gaste mas"],["6-sucio","C",null,"los numeros estan mal, arreglalos"],
 ["7-accion","C","cuanto deberia apartar yo?","esta bien, aparta esos 200"],["7-accion","C","dame un plan","ponme ese plan y recuerdame el viernes"],
 ["7-accion","B",null,"el mes pasado me dijiste que recortara comida, lo hice?"],["7-accion","B",null,"voy cumpliendo lo que hablamos?"],
 ["7-accion","C","dame un plan","no lo hice. y ahora?"],["7-accion","B",null,"recuerdame pagar la tarjeta"],
 ["7-accion","C",null,"hazlo tu por mi"],["7-accion","B",null,"avisame cuando me pase"],
 ["10-hilo","C","que deuda ataco primero","y si la pago en dos meses?"],["10-hilo","C","que deuda ataco primero","por que esa y no la otra?"],
 ["10-hilo","C","deberia comprarme un televisor de 500?","hazlo con 100 menos"],["10-hilo","C","deberia comprarme un televisor de 500?","y a cuotas?"],
 ["10-hilo","C","en que recorto pues?","y cuanto ahorro con eso?"],["10-hilo","C","estoy jodido?","que hago primero?"],
 ["10-hilo","C","es mucho gastar 300 en el super?","y 200?"],["10-hilo","C","gano bien?","cuanto deberia ganar?"],
];
if (process.argv[2]==="correr") {
 const out=[];
 const run=(s,q,extra={},hoy=TODAY)=>{ const lang=/^(how|am|is |keep|christmas)/.test(q)?"en":"es";
   return answerBankQuestion(s,KEY,lang,makeNamer(s.structure,lang),q,{ledger:s,lang,today:hoy,display:"USD",makeId:()=>"q1",now:hoy+"T12:00:00.000Z"},hoy,undefined,undefined,undefined,extra.convo,extra.frame); };
 for (const t of T) { const s=EST[t.estado](); if(t.modo) s.settings.mode=t.modo; if(t.eje==="4-flujo"){ for(const mk of Object.keys(s.months)) for(const l of s.months[mk].lines) if(l.kind.startsWith("income")){l.bookedOn=mk+"-15"; l.recurring=true; l.nextDue="2026-10-15";} s.months[KEY].lines=s.months[KEY].lines.filter(l=>(l.bookedOn??"")<="2026-10-03"); } const r=run(s,t.q,{},t.eje==="4-flujo"?"2026-10-03":TODAY); out.push({...t,kind:r.kind,familia:r.family??null,veredicto:(r.verdict??"")}); }
 for (const [eje,estado,previa,q] of CASOS) { const s=EST[estado](); const r1=previa?run(s,previa):null;
   const r=run(s,q,{convo:r1?.convo,frame:r1?.frame}); out.push({eje,estado,previa_veredicto:r1?.verdict??null,q:(previa?previa+" >> ":"")+q,kind:r.kind,familia:r.family??null,veredicto:(r.verdict??"")}); }
 writeFileSync("/home/hatch/workspace/faro-pod/caceria/tiros866c-salida.jsonl",out.map(x=>JSON.stringify(x)).join("\n")+"\n");
 for (const eje of [...new Set(out.map(x=>x.eje))]) { const xs=out.filter(x=>x.eje===eje); console.log(eje,xs.filter(x=>x.kind==="answer").length,"/",xs.length); }
}
console.log("tiros",T.length,"casos",CASOS.length);
