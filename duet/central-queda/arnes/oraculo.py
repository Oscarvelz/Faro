# oraculo.py ESTADOS FOTO [-v] — qué debe decir Central, sacado del libro crudo y de las leyes, sin usar el motor de Faro.
# Lo que toma de la foto (sin juzgar): el mínimo de las tarjetas (H7) y la reserva de presupuestos (hueco), porque no tienen ley.
import json,sys,re,calendar,collections
E,F=sys.argv[1:3]; V="-v" in sys.argv
def conv(m,a,b,r):
    if a==b: return m
    n,d=(m*r,10000) if a=="USD" else (m*10000,r)
    q=(2*abs(n)+d)//(2*d); return q if n>=0 else -q
def hw(x): return int(abs(x)+.5)*(1 if x>=0 else -1)
TOT=collections.Counter(); MAL=collections.Counter(); CAUSA=collections.Counter(); filas=[]; fuera=set()
for f in json.load(open(F)):
    d=json.load(open(f"{E}/{f['id']}.json")); s=d["state"]; k=f["key"]; hoy=d["today"]; D=s["settings"]["display"]; R=s["settings"]["rateE4"]
    todas=[l for m in s["months"].values() for l in m["lines"]]
    if any(l["kind"] in("bill","transfer") for l in todas): fuera.add(f["id"]); continue   # clases que la app no conoce
    sav={c["id"] for c in s["structure"]["categories"] if c.get("role")=="savings"}; cta={x["id"] for c in s["structure"]["categories"] for x in c["subs"] if str(x.get("icon","")).startswith("vault") or x["id"].endswith(".retiro")}; deu={c["id"] for c in s["structure"]["categories"] if c.get("role")=="debt"}
    vivo=lambda l:l["active"] and not l.get("rest") and not l.get("archived"); ent=lambda l:l["kind"].startswith("income"); v=lambda l:conv(l["amountMinor"],l["currency"],D,R)
    L=[l for l in s["months"][k]["lines"] if vivo(l)]; cuenta=[l for l in L if not l.get("xfer")]
    saca=lambda l:ent(l) and l["categoryId"] in sav and l["concept"].strip().lower() in("traslado","transfer")
    entro=sum(v(l) for l in cuenta if ent(l) and not saca(l)); sale=sum(v(l) for l in cuenta if not ent(l)); aparta=sum(v(l) for l in cuenta if not ent(l) and l["categoryId"] in sav)
    sacado=sum(v(l) for l in cuenta if saca(l)); gasto=sale-aparta
    # pagos con fecha de este mes que el mes aún no trae anotados
    fin=f"{k}-{calendar.monthrange(int(k[:4]),int(k[5:]))[1]:02d}"; series={l.get("seriesId") or l["id"] for l in L}; faltan={}
    if f["actual"]:
        pag={(l.get("seriesId") or l["id"])+"@"+(l.get("bookedOn")or"")[:10] for l in todas if l["active"] and l["id"].startswith("auto-")}
        for kk,m in s["months"].items():
            if kk>=k: continue
            for l in m["lines"]:
                n=(l.get("nextDue")or"")[:10]; sid=l.get("seriesId") or l["id"]
                if not vivo(l) or l.get("xfer") or ent(l) or l["categoryId"] in sav or l.get("loanId") or l.get("cardId") or l.get("lentId"): continue
                if not(f"{k}-01"<=n<=fin) or sid in series or f"{sid}@{n}" in pag: continue
                faltan[f"{sid}@{n}"]=v(l)
    doble=0
    if f["actual"]:
        for l in cuenta:
            n=(l.get("nextDue")or"")[:10]
            if not ent(l) and l["categoryId"] not in sav and not(l.get("loanId") or l.get("cardId") or l.get("lentId")) and hoy<=n<=fin: doble+=v(l)
    cuotas=0
    for p in s.get("loans")or[]:
        nom=p["lender"].lower(); esp=lambda l:l.get("loanId")==p["id"] or (not l.get("loanId") and not ent(l) and re.match(r"(cuota|pago|abono|payment|installment)\b",l["concept"].lower()) and len(nom)>=3 and nom in l["concept"].lower())
        P=sorted(((l.get("bookedOn") or kk+"-01",kk,conv(l["amountMinor"],l["currency"],p["currency"],R)) for kk,m in s["months"].items() for l in m["lines"] if l["active"] and not l.get("rest") and esp(l)))
        if not P or p.get("archived") or not p.get("dueDay") or p["takenOn"][:7]>=k or any(x[1]==k for x in P): continue
        queda=p["amountMinor"]-sum(x[2] for x in P)
        if queda>0: cuotas+=conv(min(queda,P[-1][2]),p["currency"],D,R)
    base=entro-gasto; Q=base-sum(faltan.values())-f["tarjetas"]-f["reserva"]-cuotas
    dias=max(1,int(fin[8:])-int(hoy[8:])+1)
    debe={"Tengo":(f["tengo"],entro),"Gastaré":(f["gastare"],sale),"Queda":(f["queda"],Q),"Lo que va del mes":(f["base"],base),"Usado":(f["usado"] and round(f["usado"],6),round(gasto/entro*100,6) if entro>0 else None),
      "Pagos":(f["pagos"],sum(v(l) for l in cuenta if (l["kind"]=="expense-fixed" and l["categoryId"] in deu) or (l.get("loanId") and l["kind"] in("expense-fixed","expense-variable")))),
      "Meta de ahorro":(f["meta"],hw(entro*s["settings"]["savingsGoalPct"]/100))}
    debe["Pagos, % del semáforo"]=(f["pagosPct"] and round(f["pagosPct"],6), round(debe["Pagos"][1]/entro*100,6) if entro>0 else None)
    if f["actual"]:
        debe["Puedes gastar hoy"]=(f["hoy"],hw(Q/dias)); debe["Vencimientos"]=(f["duesRest"],sum(faltan.values())+f["tarjetas"])
        w=f["w"]; debe["Widget: Queda"]=(w["left"],Q); debe["Widget: Tengo"]=(w["have"],entro); debe["Widget: Gastaré"]=(w["spend"],sale); debe["Widget: hoy"]=(w["hoy"],hw(Q/dias)); debe["Widget: gasto"]=(w["spent"],gasto)
    # Lo guardado: último saldo de la serie + depósitos posteriores − lo sacado, hasta el mes
    ser=collections.defaultdict(list)
    for kk,m in s["months"].items():
        if kk<=k:
            for l in m["lines"]:
                if l["active"] and not l.get("rest") and l["categoryId"] in sav: ser[l.get("seriesId") or l["id"]].append((kk,(l.get("bookedOn")or"") if (l.get("bookedOn")or"").startswith(kk) else "",l["id"],l))
    G=0
    for xs in ser.values():
        xs.sort(key=lambda x:x[:3]); sn=[x for x in xs if isinstance(x[3].get("balanceMinor"),(int,float))]; u=sn[-1] if sn else None; det=u or xs[-1]; g=0
        if u: g+=conv(u[3]["balanceMinor"],u[3].get("balanceCurrency") or u[3]["currency"],D,R)
        for x in xs:
            if isinstance(x[3].get("balanceMinor"),(int,float)): continue
            if u and not(x[0]>u[0] or (x[0]==u[0] and x[1] and u[1] and x[1]>u[1])): continue
            g+=(-1 if saca(x[3]) else 1)*v(x[3])
        if det[3].get("fund")!="saldo" or det[3]["subId"] in cta: G+=g   # lo comprometido sobre una cuenta ya está dentro de ella
    debe["Ahorros, total"]=(f["guardado"],G)
    for n,(a,b) in debe.items():
        TOT[n]+=1
        if a!=b and not(a is not None and b is not None and abs(a-b)<=(1 if isinstance(a,int) else 1e-4)): MAL[n]+=1; filas.append((f["id"],k,n,a,b))
    if f["queda"]!=Q:
        for n,x in (("lo apartado restado (ley 43)",aparta),("lo sacado contado como entrada (ley 9)",sacado),("un pago ya anotado, restado otra vez (ley 12)",doble),("cuota de préstamo sin pagar, callada (ley 12)",cuotas),("pago vencido del mes, callado (ley 12)",sum(x for y,x in faltan.items() if y[-10:]<hoy))):
            if x: CAUSA[n]+=1
print("libros fuera (clases que la app no conoce):",len(fuera),sorted(fuera))
for n in TOT: print(f"{n:28} {MAL[n]:4} mal de {TOT[n]}")
print("causas de la Queda mal (una fila puede traer varias):"); [print("  ",n,c) for n,c in CAUSA.most_common()]
if V: [print(*x,sep=" | ") for x in filas]
