# juez de las frases selladas. No mira el motor: compara la misma respuesta con dos tasas (×1 y ×0.91; el motor usa ×1.13).
# CALLA = cifra que cambia con la tasa, en una frase sin «convertido» ni la tasa, y sin aviso después. AVISO_DE_MAS = aviso y ninguna cifra cambia.
import json,re,sys,collections
O=sys.argv[1]; ver=len(sys.argv)>2; Q=json.load(open(O+"/q.json"))
AV=re.compile(r" ?(?:Calculado con todo convertido a \w+|Worked out with everything converted to \w+)\.")
N=re.compile(r"(?:C\$|\$)?\d[\d,]*(?:\.\d+)?%?"); TASA=re.compile(r"[\d.]+ (?:córdobas |cordobas )?(?:por dólar|per dollar)")
T=collections.Counter(); F=collections.defaultdict(collections.Counter); R=[]
L=lambda f:[json.loads(l) for l in open(f)]
for x in ("1NIO","1USD","2NIO","2USD"):
    a,b,u=[L(f"{O}/s-{x}{t}.jsonl") for t in "abu"]
    for (k,q,l),p,r,s in zip(Q,a,b,u):
        va,vb,vu=[(z.get("v") or "") for z in (p,r,s)]
        av=bool(AV.search(va)); la,lb=[re.sub(r" ?\((?:C\$ ?)?[\d.]+[^()]*(?:dólar|dollar)\)"," ",AV.sub("",z)) for z in (va,vb)]
        fa=[m.group(0) for m in N.finditer(TASA.sub("",la))]; fb=collections.Counter(m.group(0) for m in N.finditer(TASA.sub("",lb)))
        mov=[]
        for c in fa:
            if fb[c]>0: fb[c]-=1
            else: mov.append(c)
        if not re.search(r"\d",va): c="SIN_CIFRA" if va else "MUDO"
        elif not mov: c="AVISO_DE_MAS" if av else "SIN_CRUCE"
        else:
            # cada cifra que cambia: o va en un tramo que nombra la conversión, o hay aviso
            calla=[m for m in mov if not av and not re.search(r"(?:onvert\w+[^.$]*|n (?:córdobas|dólares|cordobas|dollars)[^.$]*|tasa de[^.]*|rate[^.]*)"+re.escape(m).replace("C\\$","C?\\$"),la)]
            c="CALLA" if calla else ("AVISA" if av else "YA_NOMBRADA")
        T[c]+=1; F[k][c]+=1; R.append((x,k,q,c,va))
        if AV.search(vu): T["una moneda: aviso"]+=1; R.append((x+"u",k,q,"UNA",vu))
print(dict(T)); 
for k in F: print(" ",k,dict(F[k]))
json.dump(R,open(O+"/jui.json","w"),ensure_ascii=False)
if ver:
    for r in R:
        if r[3] in ("CALLA","AVISO_DE_MAS","UNA"): print(r)
