# compara dos corridas que difieren solo en la tasa: toda cifra que cambia es convertida
import json,re,sys,collections
A,B=sys.argv[1:3]; tot=0
NUM=re.compile(r"(US\$|C\$|\$)?\d[\d,]*(?:\.\d+)?%?")
NOM=re.compile(r"convert|conversi|En (?:córdobas|dólares)|In (?:cordobas|dollars)|con la tasa|at your book|los de tu libro|equival|a la tasa",re.I)
G=collections.defaultdict(list)
for L in sys.argv[3:]:
    a=[json.loads(l) for l in open(f"{A}/w-{L}/sal.jsonl")]; b=[json.loads(l) for l in open(f"{B}/w-{L}/sal.jsonl")]
    for x,y in zip(a,b):
        for campo in ("v","note"):
            s,t=x.get(campo) or "",y.get(campo) or ""
            if s==t: continue
            ns,nt=[m.group(0) for m in NUM.finditer(s)],[m.group(0) for m in NUM.finditer(t)]
            if campo=="note" and (x.get("v")!=y.get("v")): continue
            if len(ns)==len(nt): dif=[i for i,(p,q) in enumerate(zip(ns,nt)) if p!=q]
            else: dif=None
            k=re.sub(NUM,"#",s); k=re.sub(r"«[^»]*»|\"[^\"]*\"","«»",k)[:60]
            G[(x.get("fam"),bool(NOM.search(s)),k)].append((L,x["q"],s,dif,campo,[ns[i] for i in dif] if dif else None)); tot+=1
print("turnos con cifra que depende de la tasa:",tot,"formas:",len(G))
for k,v in sorted(G.items(),key=lambda z:(z[0][1],-len(z[1]))):
    l=collections.Counter(z[0] for z in v)
    print(len(v),dict(l),k[0],"NOMBRADA" if k[1] else "-","|",v[0][1][:60],"→",v[0][2][:300],"|",v[0][5])
