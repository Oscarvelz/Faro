# avisos.py A B grupos... — por turno: cifra que cambia con la tasa y calla; aviso sin cifra que cambie. Cada cifra, no la frase entera.
import json,re,sys,collections
AV=re.compile(r" ?(?:Calculado con todo convertido a \w+|Worked out with everything converted to \w+)\.")
N=re.compile(r"(?:C\$|\$)?\d[\d,]*(?:\.\d+)?%?"); TASA=re.compile(r"(?:C\$\s?)?[\d.]+ (?:córdobas |cordobas )?(?:por dólar|per dollar)")
A,B=sys.argv[1:3]; G=collections.defaultdict(list); T=collections.Counter()
for g in sys.argv[3:]:
    a,b=[[json.loads(l) for l in open(f"{d}/w-{g}/sal.jsonl")] for d in (A,B)]
    for x,y in zip(a,b):
        va,vb=x.get("v") or "",y.get("v") or ""; av=AV.search(va); la,lb=[re.sub(r" ?\((?:C\$ ?)?[\d.]+[^()]*(?:dólar|dollar)\)"," ",AV.sub("",z)) for z in (va,vb)]
        cb=collections.Counter(m.group(0).rstrip(",") for m in N.finditer(TASA.sub("",lb))); mov=[]
        for m in N.finditer(TASA.sub("",la)):
            c=m.group(0).rstrip(",")
            if cb[c]>0: cb[c]-=1
            else: mov.append(c)
        if x.get("fam")=="conversor": T["conversor"]+=1; continue
        if not mov:
            if av: T["AVISO_DE_MAS"]+=1; G[("DE_MAS",x.get("fam"),re.sub(r"[\d.,]+","#",va)[:60])].append((x["q"],va))
            else: T["sin cruce"]+=1
            continue
        if av: T["avisa"]+=1; continue
        calla=[c for c in mov if not re.search(r"(?:onvert\w+[^.$]*|n (?:córdobas|dólares|cordobas|dollars)[^.$]*|(?:con|a) la tasa[^.]*|at your[^.]*)"+re.escape(c),la) and not re.search(re.escape(c)+r"[^;:.]{0,40}(?:onvert|con la tasa|at your)",la)]
        T["CALLA" if (calla:=[c for c in calla if not re.search(r"(?:En|In) \w+, (?:los|your)|La suma va en|The sum is in",la)]) else "nombrada"]+=1
        if calla: G[("CALLA",x.get("fam"),re.sub(r"[\d.,]+","#",va)[:60])].append((x["q"],va,calla))
print(dict(T))
for k,v in sorted(G.items(),key=lambda z:-len(z[1])): print(len(v),k[0],k[1],"|",v[0][0][:60],"→",v[0][1][:420],"|",v[0][2] if len(v[0])>2 else "")
