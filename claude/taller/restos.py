"""Lo que quedó mal con las manos delante, y por qué. restos.py <veta> [examen] [pieza]"""
import json,gzip,sys,collections
v=sys.argv[1]; e=sys.argv[2] if len(sys.argv)>2 else 'examen'; p=sys.argv[3] if len(sys.argv)>3 else 'manos'
F={f['id']:f for f in map(json.loads,open(f'../{v}/examen/{e}.jsonl'))}; R={r['id']:r for r in map(json.loads,gzip.open(f'../{v}/corrida/{e}.jsonl.gz','rt'))}; c=collections.Counter()
for l in open(f'../{v}/corrida/{e}-juicio.jsonl'):
  j=json.loads(l); f=F[j['id']]; r=R[j['id']]['piezas'][p]; k=j[p]['delante']
  if k in('bien','deja pasar'): continue
  por=r.get('calla') or 'REESCRIBE '+r['pregunta']+' · '+str(j[p].get('por')); c[(f['lang'],k,por.split(':')[0] if r.get('calla') else 'reescribe')]+=1; print(f['lang'],k,'|',f['q'],'|',por,'|',str(R[j['id']]['motor'].get('v'))[:90])
for k,n in c.most_common(): print(n,*k)
