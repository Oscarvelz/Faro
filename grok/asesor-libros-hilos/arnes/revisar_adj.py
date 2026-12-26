#!/usr/bin/env python3
import json,sys,collections
m=sys.argv[1];D=f'/workspace/hilos/libros/{m}/'
t=json.load(open(D+'turnos.fuente.json'));k=json.load(open(D+'claves.json'));a=json.load(open(D+'adjudicacion.json'))
P={'bien','a_medias','falso','otra_pregunta','pide_dato','mudo','hueco','arrastre','clave_mala','sin_adjudicar'}
O={'exacto','parcial','mal_borrador','pregunta_otra','otra_cosa','mudo','hueco','clave_mala','sin_adjudicar'}
L={'exacto','intacto','sin_cambio','danado','parcial'}
e=[]
if [x['id'] for x in a]!=[x['id'] for x in t]: e.append('ids u orden no cuadran')
A={x['id']:x for x in a};c=[collections.Counter() for _ in range(4)]
for x in t:
    r=A.get(x['id'])
    if not r: continue
    if k[x['id']]['clase']=='orden':
        if r.get('oido') not in O: e.append(x['id']+' oido')
        if x['confirmar'] and r.get('libro') not in L: e.append(x['id']+' libro')
        if not x['confirmar'] and r.get('libro'): e.append(x['id']+' libro sobra')
        c[1][r.get('oido')]+=1;c[2][r.get('libro')]+=1;bueno=r.get('oido') in('exacto','hueco')
    else:
        if r.get('categoria') not in P: e.append(x['id']+' categoria')
        c[0][r.get('categoria')]+=1;bueno=r.get('categoria') in('bien','hueco')
    if not bueno and not r.get('clase'): e.append(x['id']+' sin clase')
    if not bueno: c[3][r.get('clase')]+=1
for n,q in zip(('preguntas','oido','libro','clases'),c): print(n,dict(q.most_common()))
print('ERRORES',e); sys.exit(bool(e))
