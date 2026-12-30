"""Uso: python -I voz.py <carpeta de granite>. El vocabulario recortado y cómo se trocea: unigrama de XLM-R, palabra a palabra. norma() deja la frase como la ve el oído."""
import json,re,sys,unicodedata
def norma(q): q=unicodedata.normalize('NFD',q.lower().replace('’',"'")); q=''.join(c for c in q if unicodedata.category(c)!='Mn'); return ' '.join(re.sub(r"[^a-z0-9#' ]",' ',q).split())
R={'en':(('#c','food'),('#t','in january'),('#n','100')),'es':(('#c','comida'),('#t','en enero'),('#n','100'))}
def lim(q,l):
    q=norma(q)
    for a,b in R[l]: q=q.replace(a,b)
    return q
def trocea(w,V):
    w='▁'+w; n=len(w); B=[(-1e9,0)]*(n+1); B[0]=(0.,0)
    for j in range(1,n+1):
        for i in range(max(0,j-16),j):
            s=V.get(w[i:j]); s=s if s is not None else (-30. if j-i==1 else None)
            if s is not None and B[i][0]+s>B[j][0]: B[j]=(B[i][0]+s,i)
    o=[]; j=n
    while j: i=B[j][1]; o.append(w[i:j]); j=i
    return o[::-1]
def todo(md):  # pieza → puntuación, id
    J=json.load(open(md+'/tokenizer.json')); return {p:(s,i) for i,(p,s) in enumerate(J['model']['vocab'])}
if __name__=='__main__':
    T=todo(sys.argv[1]); F={p:s for p,(s,i) in T.items() if i>3 and re.fullmatch(r"▁?[a-z0-9']*",p)}; W=set()
    for l in('es','en'):
        P=json.load(open(f'../oido-6/pesos/{l}.json'))['palabras'].split(' '); W|={x for p in P for x in norma(p).split()}
    for x in open('material/ensena.jsonl'): W|=set(json.loads(x)[1].split())
    U=set()
    for w in W: U|=set(trocea(w,F))
    U&=set(F); U|={c for c in "abcdefghijklmnopqrstuvwxyz0123456789'▁" if c in F}|{'▁'+c for c in 'abcdefghijklmnopqrstuvwxyz0123456789' if '▁'+c in F}
    json.dump({p:[round(T[p][0],3),T[p][1]] for p in sorted(U)},open('material/voz.json','w'),ensure_ascii=False); print(len(F),len(W),'palabras',len(U),'trozos')
