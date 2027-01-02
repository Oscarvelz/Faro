# transiciones entre dos corridas: las tres cuentas de la casa y todo bien -> peor con su fila
import json,sys,collections
A,B=sys.argv[1:3]; LS=(sys.argv[3].split(',') if len(sys.argv)>3 else "1n 1v 2 3 4 5 6 7A 7B 8 9".split()); ver=sys.argv[4] if len(sys.argv)>4 else ""
T=collections.Counter()
for L in LS:
    a,b=[json.load(open(f"{d}/w-{L}/jui.json")) for d in (A,B)]
    sa,sb=[[json.loads(l) for l in open(f"{d}/w-{L}/sal.jsonl")] for d in (A,B)]
    tx=sum((x.get("v"),x.get("note"))!=(y.get("v"),y.get("note")) for x,y in zip(sa,sb))
    ca,cb=collections.Counter(x["clase"] for x in a),collections.Counter(x["clase"] for x in b)
    tr=collections.Counter((x["clase"],y["clase"]) for x,y in zip(a,b) if x["clase"]!=y["clase"])
    print(f"{L:3} textos {tx:4}",{k:(ca[k],cb[k]) for k in sorted(set(ca)|set(cb)) if ca[k] or cb[k]}); print("     ",dict(tr)); T.update(tr)
    ix=[{(o["hilo"],o["n"]):o for o in s} for s in (sa,sb)]
    for x,y in zip(a,b):
        assert (x["hilo"],x["n"])==(y["hilo"],y["n"])
        if x["clase"]!=y["clase"] and (x["clase"]=="bien" and ver!="no" or ver==f'{x["clase"]}>{y["clase"]}'):
            o,p=[i[(x["hilo"],x["n"])] for i in ix]
            print("   *",L,x["hilo"],x["n"],x["clase"],"→",y["clase"],"|",x["q"],"\n      antes:",(o.get("v") or "")[:300],"\n      ahora:",(p.get("v") or "")[:420],"\n      porque:",str(y.get("por"))[:200])
print(dict(T))
