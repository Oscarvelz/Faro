"""Quita del examen toda frase que esté en el material o, igual, en un examen anterior de la rama. Se corrió antes de sellar y sin ningún oído. python -I limpia.py"""
import glob,json,os,re,unicodedata
A=os.path.dirname(os.path.abspath(__file__)); L=lambda s:re.sub(r'[^a-z0-9 ]','',"".join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn')).strip()
T=re.compile(r'\b(?:en |in |de |el |for |during )*(?:enero|diciembre|january|december|mes pasado|este mes|last month|this month)\b'); m=lambda s:T.sub('t',L(s)); M=set()
for p in('../pesos/limpia/frases.jsonl','../../oido-3/pesos/frases.jsonl'):
    for x in open(f'{A}/{p}'): q=json.loads(x)[1]; M|={L(q),m(q)}
for f in glob.glob(A+'/../../*/examen/*.jsonl'):
    if '/lista-limpia/' in os.path.abspath(f): continue
    for l in open(f):
        o=json.loads(l)
        for q in [o.get('q')]+[t if isinstance(t,str) else t.get('q') for t in o.get('turnos') or []]:
            if q: M.add(L(q))
for n in('dentro-es','dentro-en','fuera-es','fuera-en'):
    X=open(f'{A}/{n}.txt').read().split('\n'); Y=[]; k=set()
    for l in X:
        q=l.split('|')[0].strip()
        if q and q[0] not in '#=' and (L(q) in M or m(q) in M or L(q) in k): print('fuera del examen:',n,q); continue
        if q and q[0] not in '#=': k.add(L(q))
        Y.append(l)
    open(f'{A}/{n}.txt','w').write('\n'.join(Y))
