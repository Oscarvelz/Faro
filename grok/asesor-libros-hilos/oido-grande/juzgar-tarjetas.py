#!/usr/bin/env python3
"""Rejuzga las respuestas de cada tarjeta con la firma real de juez.py.
hilos.mjs sellado llamaba al juez con una firma vieja, el juez fallaba y toda
tarjeta quedaba sin adjudicar. Las respuestas guardadas no cambian; solo se juzgan.
Uso: python3 oido-grande/juzgar-tarjetas.py  (escribe oido-grande/tarjetas-juicio.json)
"""
import json, sys, collections
from pathlib import Path
B=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(B/'arnes'))
import juez
out={};tot=collections.Counter()
for m in range(1,7):
    M=f'M{m}'
    d=json.load(open(B/f'oido-grande/{M}.json'));K=json.load(open(B/f'libros/{M}/claves.json'))
    F={t['id']:t for t in json.load(open(B/f'libros/{M}/turnos.fuente.json'))}
    for grupo in ('llamados','siSeHubieraPreguntado'):
        for f in d[grupo]['turnos']:
            k=K[f['id']];t={**F[f['id']],'confirmar':False};js=[]
            for c in f['tarjetas']:
                r={**c['respuesta'],'id':f['id'],'diffLibro':[],'pieces':c['respuesta'].get('pieces') or []}
                z=(juez.juzgar_orden if k['clase']=='orden' else juez.juzgar_pregunta)(t,k,r)
                js.append({'familia':c['familia'],'pregunta':c['pregunta'],'kind':r['kind'],'juicio':z.get('veredicto') or z.get('oido'),'verdict':(r.get('verdict') or r.get('question') or '')[:300]})
            out.setdefault(grupo,{})[f['id']]={'seccion':F[f['id']]['seccion'],'clase':k['clase'],'texto':f['texto'],'modo':f['modo'],'tarjetas':js}
json.dump(out,open(B/'oido-grande/tarjetas-juicio.json','w'),ensure_ascii=False,indent=1)
for g,x in out.items():
    c=collections.Counter()
    for f in x.values():
        c[f['clase'],f['modo']]+=1
        if any(t['juicio'] in('bien','exacto','alternativa') for t in f['tarjetas']): c['con acierto',f['clase']]+=1
        if any(t['juicio']=='hueco' for t in f['tarjetas']): c['con hueco',f['clase']]+=1
    print(g,len(x),dict(c))
