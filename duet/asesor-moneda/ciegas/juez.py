# juez de las ciegas: BIEN = todas las partes, en su moneda; CONVERTIDA = solo la vista convertida; A_MEDIAS = una parte; MUDO; PIDE; OTRA
import json,re,sys,collections
O=sys.argv[1]; ver=len(sys.argv)>2
Q=json.load(open("/home/user/ciegas/preguntas.json"))
N=re.compile(r"(US\$|C\$|\$)\s?(-?\d[\d,]*(?:\.\d+)?)")
def cif(t): return [(abs(float(m[2].replace(",","").rstrip("."))),"NIO" if m[1]=="C$" else "USD") for m in N.finditer(t or "")]
res=[]
for x in ("1NIO","1USD","2NIO","2USD"):
    for l in open(f"{O}/s-{x}.jsonl"):
        o=json.loads(l); q=Q[int(o["hilo"])]; t=" ".join(z for z in (o.get("v"),o.get("note")) if z); cs=cif(t)
        K=q["clave"]; r=q["tasa"]; d=q["display"]
        ok=[any(abs(a-v)<=.02 and c==m for a,c in cs) for v,m in K]
        cv=lambda v,m: v if m==d else (v*r if d=="NIO" else v/r)
        grupos=[K] if q["intent"]!="comb" else None
        tot=sum(cv(v,m) for v,m in K)
        if o.get("kind") in ("drafts","ask","order","schedules") or o.get("drafts"): c="PIDE"
        elif o.get("kind")in(None,"unknown"): c="MUDO"
        elif all(ok): c="BIEN"
        elif any(abs(a-tot)<=.06 and m==d for a,m in cs) or any(m!=d and any(abs(a-cv(v,m))<=.06 and c2==d for a,c2 in cs) for v,m in K): c="CONVERTIDA"
        elif any(ok): c="A_MEDIAS"
        else: c="OTRA"
        res.append(dict(x=x,intent=q["intent"],q=q["q"],c=c,v=t,i=int(o["hilo"]),mix=any(m!=d for _,m in K)))
json.dump(res,open(f"{O}/jui.json","w"),ensure_ascii=False)
C=collections.Counter(r["c"] for r in res); print(len(res),dict(C))
print("con cifra en la otra moneda:",dict(collections.Counter(r["c"] for r in res if r["mix"])),"· sin ella:",dict(collections.Counter(r["c"] for r in res if not r["mix"])))
T=collections.defaultdict(collections.Counter)
for r in res: T[r["intent"]][r["c"]]+=1
for k,v in T.items(): print(k,dict(v))
if ver:
    for r in res:
        if r["c"]!="BIEN": print(r["x"],r["intent"],r["c"],"|",r["q"],"→",r["v"][:260])
